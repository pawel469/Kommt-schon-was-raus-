// Lohnt sich der Bauplatz auf Korallenring und Herz der See? Spielt die Reise einmal bis dorthin und dann beide Inseln mehrmals, jedes Mal mit anderer Karte.
// node tests/pixel-orte.ts [Saat] [Karten je Insel]
// klug kauft Land mit Steinen zuerst, hält die Plätze dort für das frei, was die Krone verlangt, und baut Fischer an jeden Schwarm. gewohnt folgt immer dem Vorschlag. achtlos sieht die Orte nicht und vertreibt auch Fische
import { ERBE } from '../src/pixel/daten.ts'; import type { Typ } from '../src/pixel/daten.ts';
import { orte, ortsKraft, zurueckhaltung } from '../src/pixel/eigenart.ts'; import { stueckVon } from '../src/pixel/karte.ts'; import { Spiel, lade } from '../src/pixel/regeln.ts'; import { INSELN } from '../src/pixel/reich.ts';
import { reise } from './pixel-reich.ts'; import { wehre, zug } from './pixel-tempo.ts';

const saat = +(process.argv[2] ?? 1), karten = +(process.argv[3] ?? 4), davor: Record<string, string> = {}, neben: Typ[] = ['steinbruch', 'markt', 'schmelze', 'kaserne', 'hof', 'koehler', 'schaeferei'];
let n = 0; Math.random = () => { n = (n + 0x6d2b79f5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const auf = Spiel.prototype.neuanfang; n = saat * 7919; Spiel.prototype.neuanfang = function (...a) { if (a[3] === 'ring' || a[3] === 'herz') davor[a[3]] = this.speichere(); return a[3] === 'herz' ? 'bis hier' : auf.apply(this, a); };
try { reise(saat, 5, undefined, false); } catch (e) { if (!davor.herz) throw e; } Spiel.prototype.neuanfang = auf;

function spiele(insel: string, art: string, karte: number): number {
  n = saat * 7919 + karte * 31; const s = lade(davor[insel]!)!, q = INSELN.find((i) => i.id === insel)!, g = s.neuanfang(0, saat + q.x + karte * 100, '', insel); if (g) throw new Error(g);
  for (let ok = true; ok; ) { ok = false; for (const id of ['klinge', 'turm', 'wall']) if (s.erbePreis(id) * 3 < s.z.steine && !s.kaufeErbe(id)) ok = true; for (const id of ['bau', 'vorrat', 'segen', 'segen', 'karte', 'leute', 'segen']) if (ERBE.some((e) => e.id === id) && !s.kaufeErbe(id)) ok = true; }
  const lage = s.lage.bind(s), platz = s.besterPlatz.bind(s); let such = false; s.besterPlatz = (t, nur) => { such = true; try { return platz(t, nur); } finally { such = false; } };
  s.lage = (t, x, y, m) => { const v = lage(t, x, y, m), k = such ? ortsKraft(s, t, x, y) : 1; return !such || art === 'gewohnt' ? v : art === 'achtlos' ? v / k + zurueckhaltung(s, t, x, y) : k > 1 && insel === 'herz' && neben.includes(t) ? v / k - 1 : v; };
  let t = 0; for (; s.malPreis() && t < 14400; t++) {
    if (s.z.kampf?.tobt) wehre(s, 4);
    if (t % 5 === 0) {
      if (art === 'klug' && insel === 'herz') for (const id of ['feuer', 'grotte', 'stein', 'moor', 'duenen', 'bluete']) { const o = orte(s).find((r) => r.id === id)!, p = stueckVon(o.x, o.y); if (s.kaufbar(p)) s.kaufeLand(p); }
      if (art === 'klug' && insel === 'ring' && s.offen('fischer') && s.zahl('fischer') < 10 && s.arbeiter() < s.leute() && s.reicht(s.preis('fischer'))) { const o = s.besterPlatz('fischer'); if (o && ortsKraft(s, 'fischer', o.x, o.y) > 1) s.baue('fischer', o.x, o.y); }
      zug(s, t < 600 ? 3 : t % 2);
    }
    s.schritt(0.5); s.schritt(0.5); s.sekunde();
  } return t / 60;
}
for (const insel of ['ring', 'herz']) for (const art of ['klug', 'gewohnt', 'achtlos']) { const l = Array.from({ length: karten }, (_, k) => spiele(insel, art, k)); console.log(insel, art.padEnd(8), 'Mittel', (l.reduce((a, b) => a + b, 0) / karten).toFixed(1), 'min:', l.map((m) => m.toFixed(1)).join(' ')); }
