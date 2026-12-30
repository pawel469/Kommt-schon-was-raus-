// Lohnt sich der Bauplatz auf den Inseln mit besonderen Orten? Spielt die Reise einmal bis dorthin und dann jede Insel mehrmals, jedes Mal mit anderer Karte.
// node tests/pixel-orte.ts [Saat] [Karten je Insel] [Inseln, etwa wald,duenen]
// Riesenwald und Dünen: klug kauft das Land am nächsten Urbaum oder an der nächsten Oase zuerst, stellt nichts in den Schatten und mischt die Betriebe an der Oase
// Nordkap und Steinmeer: klug sucht für jedes Badehaus eine Quelle und lässt nur ins Warme, was das Wahrzeichen braucht, oder stellt auf jede Ader von allem eines. ohne spielt dieselbe Karte ganz ohne Quellen und Adern
// Sonst: klug kauft Land mit Steinen zuerst, hält die Plätze dort für das frei, was die Krone verlangt, und baut Fischer an jeden Schwarm. gewohnt folgt immer dem Vorschlag. achtlos sieht die Orte nicht und vertreibt auch Fische
import { DEF, ERBE } from '../src/pixel/daten.ts'; import type { Typ } from '../src/pixel/daten.ts';
import { orte, ortsKraft, zurueckhaltung } from '../src/pixel/eigenart.ts'; import { oeffnet, quellen } from '../src/pixel/eigenart-nord.ts'; import { aderBei, goldadern } from '../src/pixel/eigenart-stein.ts'; import { ARTEN, einzelne, landort, landruhe, mitte } from '../src/pixel/eigenart-land.ts'; import { versperrt } from '../src/pixel/huerden.ts'; import { stueckVon } from '../src/pixel/karte.ts'; import { Spiel, lade } from '../src/pixel/regeln.ts'; import { INSELN } from '../src/pixel/reich.ts';
import { reise } from './pixel-reich.ts'; import { meide, wehre, zug } from './pixel-tempo.ts';

const saat = +(process.argv[2] ?? 1), karten = +(process.argv[3] ?? 4), welche = (process.argv[4] ?? 'wald,duenen,ring,herz,nord,stein').split(','), davor: Record<string, string> = {}, neben: Typ[] = ['steinbruch', 'markt', 'schmelze', 'kaserne', 'hof', 'koehler', 'schaeferei'];
const kalt: Typ[] = ['holzfaeller', 'koehler', 'kaserne', 'markt', 'lehmgrube', 'ziegelei', 'glashuette'], ader: Typ[] = ['goldmine', 'goldschmied', 'glashuette', 'erzmine', 'schmelze', 'kohlemine'];
let n = 0; Math.random = () => { n = (n + 0x6d2b79f5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const auf = Spiel.prototype.neuanfang; n = saat * 7919; Spiel.prototype.neuanfang = function (...a) { if (welche.includes(a[3]!)) davor[a[3]!] = this.speichere(); return welche.every((id) => davor[id]) ? 'bis hier' : auf.apply(this, a); };
try { reise(saat, 5, undefined, false); } catch (e) { if (!welche.every((id) => davor[id])) throw e; } Spiel.prototype.neuanfang = auf;

function spiele(insel: string, art: string, karte: number): number {
  n = saat * 7919 + karte * 31; const s = lade(davor[insel]!)!, q = INSELN.find((i) => i.id === insel)!, g = s.neuanfang(insel === 'nord' || insel === 'stein' ? 3 : insel === 'duenen' ? 2 : 0, saat + q.x + karte * 100, '', insel); if (g) throw new Error(g);
  for (let ok = true; ok; ) { ok = false; for (const id of ['klinge', 'turm', 'wall']) if (s.erbePreis(id) * 3 < s.z.steine && !s.kaufeErbe(id)) ok = true; for (const id of ['bau', 'vorrat', 'segen', 'segen', 'karte', 'leute', 'segen']) if (ERBE.some((e) => e.id === id) && !s.kaufeErbe(id)) ok = true; }
  if (art === 'ohne') { quellen(s).length = goldadern(s).length = 0; s.ordne(); } meide.delete('badehaus'); if (art === 'klug' && insel === 'nord') meide.add('badehaus');
  const lage = s.lage.bind(s), platz = s.besterPlatz.bind(s); let such = false; s.besterPlatz = (t, nur) => { such = true; try { return platz(t, nur); } finally { such = false; } };
  const land = insel === 'wald' || insel === 'duenen';
  if (land && art === 'klug') s.besterPlatz = (t, nur) => { // Holz an den Urbaum, an jede Oase erst vier einzelne, dann mehr von dem, was das Wahrzeichen braucht
    let best: { x: number; y: number; g: number } | null = null; if (!nur) for (const p of s.z.land) for (let k = 0; k < 100; k++) { const x = (p % 9) * 10 + (k % 10), y = ((p / 9) | 0) * 10 + ((k / 10) | 0), o = landort(orte(s), t, x, y); if (!o || s.baubar(t, x, y) || (o.arten?.includes(t) && !(['markt', 'glashuette', 'steinbruch'].includes(t) && einzelne(o, t) >= ARTEN))) continue; const g = s.lage(t, x, y) * (1 + s.traegerBei(x, y)) - landruhe(orte(s).filter((q) => q !== o), x, y); if (g > (best?.g ?? 0)) best = { x, y, g }; } return best ?? platz(t, nur);
  }; else if (land && art === 'achtlos') s.besterPlatz = (t, nur) => { such = true; try { return platz(t, (x, y) => (weg = landruhe(orte(s), x, y), nur?.(x, y) ?? true)); } finally { such = false; } };
  let weg = 0; if (land && art === 'achtlos') s.lage = (t, x, y, m) => (such ? lage(t, x, y, m) / ortsKraft(s, t, x, y) + weg / (1 + s.traegerBei(x, y)) : lage(t, x, y, m)); else if (!land) s.lage = (t, x, y, m) => { const v = lage(t, x, y, m), k = such ? ortsKraft(s, t, x, y) : 1; return !such || art === 'gewohnt' ? v : art === 'achtlos' ? v / k + zurueckhaltung(s, t, x, y) : art === 'klug' && k > 1 && ((insel === 'herz' && neben.includes(t)) || (insel === 'nord' && kalt.includes(t))) ? v / k - 1 : v; };
  let t = 0; for (; s.malPreis() && t < 14400; t++) {
    if (s.z.kampf?.tobt) wehre(s, 4);
    if (t % 5 === 0) {
      if (art === 'klug' && insel === 'herz') for (const id of ['feuer', 'grotte', 'stein', 'moor', 'duenen', 'bluete']) { const o = orte(s).find((r) => r.id === id)!, p = stueckVon(o.x, o.y); if (s.kaufbar(p)) s.kaufeLand(p); }
      if (art === 'klug' && insel === 'ring' && s.offen('fischer') && s.zahl('fischer') < 10 && s.arbeiter() < s.leute() && s.reicht(s.preis('fischer'))) { const o = s.besterPlatz('fischer'); if (o && ortsKraft(s, 'fischer', o.x, o.y) > 1) s.baue('fischer', o.x, o.y); }
      if (art === 'klug' && insel === 'nord' && s.zahl('badehaus') < 3) {
        for (const o of quellen(s)) { const p = stueckVon(o.x, o.y); if (s.kaufbar(p) && s.z.land.length > 1) s.kaufeLand(p); }
        if (s.offen('badehaus') && s.reicht(s.preis('badehaus')) && s.arbeiter() < s.leute()) hin: for (const p of s.z.land) for (let k = 0; k < 100; k++) { const x = (p % 9) * 10 + k % 10, y = ((p / 9) | 0) * 10 + ((k / 10) | 0); if (oeffnet(s, 'badehaus', x, y) && !s.baubar('badehaus', x, y)) { s.baue('badehaus', x, y); break hin; } }
      }
      if (art === 'klug' && insel === 'stein') for (const o of goldadern(s)) {
        for (const [x, y] of o.felder) if (o.arten.size < 5 && s.kaufbar(stueckVon(x, y))) s.kaufeLand(stueckVon(x, y));
        for (const typ of ader) if (!o.arten.has(typ) && s.offen(typ) && s.reicht(s.preis(typ)) && s.arbeiter() + DEF[typ].leute <= s.leute()) { let b: [number, number] | null = null, g = 0; for (const [u, v] of o.felder) for (const [x, y] of [[u, v], [u - 1, v], [u, v - 1], [u - 1, v - 1]] as const) if (!s.baubar(typ, x, y) && aderBei(s, x, y) === o) { const l = s.lage(typ, x, y); if (l > g) { g = l; b = [x, y]; } } if (b) s.baue(typ, ...b); }
      }
      if (art === 'klug' && land) { const o = orte(s)[0]!, [X, Y] = mitte(o), weit = (p: number): number => Math.hypot(X - (p % 9) * 10 - 5, Y - ((p / 9) | 0) * 10 - 5); const p = Array.from({ length: 81 }, (_, i) => i).filter((i) => s.kaufbar(i) && !versperrt(s, i) && weit(i) < 9).sort((a, b) => weit(a) - weit(b))[0]; if (p !== undefined) s.kaufeLand(p); }
      zug(s, t < 600 ? 3 : t % 2);
    }
    s.schritt(0.5); s.schritt(0.5); s.sekunde();
  } return t / 60;
}
for (const insel of welche) for (const art of ['klug', 'gewohnt', insel === 'nord' || insel === 'stein' ? 'ohne' : 'achtlos']) { const l = Array.from({ length: karten }, (_, k) => spiele(insel, art, k)); console.log(insel, art.padEnd(8), 'Mittel', (l.reduce((a, b) => a + b, 0) / karten).toFixed(1), 'min:', l.map((m) => m.toFixed(1)).join(' ')); }
