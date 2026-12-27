// Ein einfacher Spieler, der immer das kauft, was sich am schnellsten lohnt. Misst, wie schnell das Spiel vorangeht.
// node tests/pixel-tempo.ts [Saat] [Minuten] [Läufe]
import { dran, hochwasser, loesung, packHaus, packRaeuber, packWahl, raeuber, wahlen } from '../src/pixel/gegenmittel.ts';
import { GEGNER } from '../src/pixel/gegner.ts';
import { UNHEIL } from '../src/pixel/unheil.ts';
import { DEF, FORSCHUNG, TYPEN, WERT, ZIELE } from '../src/pixel/daten.ts';
import type { Menge, Typ, Ware } from '../src/pixel/daten.ts';
import { BEISTAND, SCHMIEDEWAREN, bewohner, daheim, halle, ziehEin } from '../src/pixel/bekannte.ts';
import { HEIMAT, PROVINZEN, neben } from '../src/pixel/festland.ts';
import { OHNE_WINTER, Spiel, kurz, neuerStand } from '../src/pixel/regeln.ts';
import { nimmAb, sockel, stelleAuf } from '../src/pixel/trophaeen.ts';
import { erhoere, wunschWeit } from '../src/pixel/gefaehrten.ts';
import { waehleGeschenk } from '../src/pixel/fest.ts';
import { schenkeDorf } from '../src/pixel/zierde.ts';
import { ruinenort, setzeInstand, waehleWirkung } from '../src/pixel/ruine.ts';
import { bleiben, einladbar, ladeEin } from '../src/pixel/herberge.ts';
import { REISEN } from '../src/pixel/hafen.ts';
import { rufeGabe } from '../src/pixel/volksgabe.ts';
import { B, stueckVon } from '../src/pixel/karte.ts';
import { orte } from '../src/pixel/eigenart.ts';
import { malBurg, versperrt } from '../src/pixel/huerden.ts';
import { verbot } from '../src/pixel/pruefungen.ts';

const wert = (m: Menge): number => { let s = 0; for (const w in m) s += m[w as Ware]! * WERT[w as Ware]; return s; };
/** Stellt auf, was hier am meisten bringt. OHNE_SCHATZ=1 lässt die Sockel leer, zum Vergleichen */
export function schmuecke(s: Spiel): void {
  const z = s.z; if (!z.wesen.length || z.kampf?.tobt || process.env.OHNE_SCHATZ) return; const kalt = !OHNE_WINTER.includes(z.insel);
  const will = [...(z.feld ? ['rabea1'] : []), 'rabea3', ...(kalt && z.wesen.includes('baer') ? ['baer', 'woelfe'] : []), 'hummel', ...(s.zahl('steinkreis') ? ['vogel'] : []), 'wal', 'molch', 'spinne', 'riese', 'schlange', 'hain', 'dornen', 'woelfe', 'keiler'].filter((id, i, l) => z.wesen.includes(id) && l.indexOf(id) === i).slice(0, sockel(z.wesen.length));
  for (const id of [...z.schatz.auf]) if (!will.includes(id)) nimmAb(s, id); for (const id of will) if (!z.schatz.auf.includes(id)) stelleAuf(s, id);
}
/** Was der Spieler nicht bauen soll, etwa bei der Prüfung Drei Dächer */
export const meide = new Set<Typ>();
/** Erfüllt Bitten der Gefährten. OHNE_FREUNDE=1 lässt sie fort, zum Vergleichen */
export function befreunde(s: Spiel): void { if (process.env.OHNE_FREUNDE) { s.z.freunde.ab = Infinity; return; } const v = s.z.freunde; for (const f of [...(v.neu ? [v.neu] : []), ...v.da]) if (f.bitte && wunschWeit(s, f.id) >= 1) erhoere(s, f.id); }
/** Richtet die alte Ruine her, sobald es reicht. RUINE=1 wählt die zweite Wirkung, OHNE_RUINE=1 lässt sie liegen, zum Vergleichen */
export function richteHer(s: Spiel): void { if (process.env.OHNE_RUINE || !s.z.ruine) return; setzeInstand(s); if (s.z.ruine.st > 2 && !s.z.ruine.wahl) waehleWirkung(s, ruinenort(s.z.insel).wahl[process.env.RUINE === '1' ? 1 : 0]); }
/** Lädt Gäste ein. GAST=nord nimmt immer dieselben, OHNE_HERBERGE=1 baut gar keine. Sonst: erst breit bauen, dann was der knappsten Ware des Wahrzeichens hilft */
export function bewirte(s: Spiel): void {
  const z = s.z; if (process.env.OHNE_HERBERGE) { meide.add('herberge'); return; } if (!s.zahl('herberge') || bleiben(z) > 0) return; const l = einladbar(z), m = s.malPreis(); let id = process.env.GAST ?? '';
  if (!id) { let knapp: Ware | '' = '', q = 0; for (const w in m) { const n = (m[w as Ware]! - z.w[w as Ware]) / Math.max(0.01, s.rate[w as Ware]); if (n > q) { q = n; knapp = w as Ware; } } const wer = { muenze: 'duenen', tuch: 'bluete', brot: 'ring', eisen: 'feuer', stahl: 'feuer', glas: 'feuer', ziegel: 'feuer' }[knapp as string]; id = [z.zeit < 240 ? 'moor' : '', z.mal >= s.malStufen() - 1 ? 'stein' : '', wer ?? '', 'nord', 'stein', 'heim'].find((k) => k && l.some((g) => g.id === k)) ?? ''; }
  if (id !== z.quartier.wer && l.some((g) => g.id === id)) ladeEin(s, id);
}
/** Verteilt alte Bekannte auf die eroberten Festungen: erst wer der nächsten Festung nützt. Wer nebenan nichts mehr zu tun hat, zieht um. OHNE_BEKANNTE=1 lässt die Hallen leer, zum Vergleichen */
export function beziehe(s: Spiel): void {
  const z = s.z; if (!z.feld || process.env.OHNE_BEKANNTE) return; const zuTun = (p: number, wer = ''): number => [0, 1, 2, 3, 5, 6, 7, 8].filter((q) => neben(p, q) && !s.frei(q) && (wer !== 'feuer' || SCHMIEDEWAREN.some((w) => PROVINZEN[q]!.waren.includes(w)))).length, orte = z.feld.frei.filter((p) => p !== HEIMAT).sort((a, b) => zuTun(b) - zuTun(a));
  if (orte.length > 7) { if (!z.feld.geruestet) for (const p of orte) if (!daheim(p, bewohner(z, p)?.wer ?? '')) ziehEin(s, p, PROVINZEN[p]!.id); return; }
  for (const wer of ['feuer', 'duenen', 'grotte', 'wald', 'nord', 'ring', 'bluete', 'heim', 'stein', 'moor']) { const hier = halle(z).find((b) => b.wer === wer), front = !!BEISTAND[wer]!.kurz && wer !== 'moor'; if (hier && (!front || zuTun(hier.p, wer))) continue; const p = orte.find((q) => !bewohner(z, q) && (!front || zuTun(q, wer))); if (p !== undefined) ziehEin(s, p, wer); }
}
/** Nimmt vom Dorffest das wertvollste Geschenk, sonst das erste */
export function feste(s: Spiel): void { const w = s.z.fest.wahl; if (w.length) waehleGeschenk(s, ['drache', 'wunder', 'zuenfte', 'spenden', 'saegen', 'meissel'].find((id) => w.includes(id)) ?? w[0]!); }
/** Ein Zug; klicks: Handgriffe je Sekunde */
export function zug(s: Spiel, klicks: number): void {
  schmuecke(s); befreunde(s); schenkeDorf(s); feste(s); richteHer(s); bewirte(s); beziehe(s);
  if (klicks) { const f: [number, number][] = []; for (let k = 0; k < B * B && f.length < 40; k++) { const x = k % B, y = (k / B) | 0, n = s.karte.natur[k]; if (n && n < 4 && s.mein(x, y) && !s.leerBis(x, y) && !s.hausAuf(x, y)) f.push([x, y]); } for (let i = 0; i < klicks && f.length; i++) { const stein = s.z.w.stein < s.z.w.holz * 0.6; const q = f.find(([x, y]) => (s.karte.natur[y * B + x] === 3) === stein) ?? f[0]!; s.sammle(...q); } if (s.z.hirsch) s.fangeHirsch(); s.rufeSegen(); rufeGabe(s); }
  for (const f of FORSCHUNG) if (s.forschbar(f.id) && s.reicht(s.ideenPreis(f.id))) s.erforsche(f.id);
  if (s.malPreis()) s.baueMal(); else s.schuereFeuer();
  { const p = s.burgPreis(); if (p && s.burgReif() && Object.entries(p).every(([w, n]) => s.z.w[w as Ware] > n * (s.z.burg < malBurg(s) || s.z.haeuser.some((h) => h.st >= s.hoechstStufe()) ? 1 : 1.5))) s.baueBurg(); }
  if (s.hafenOffen()) { for (let i = REISEN.length - 1; i >= 0; i--) if (i < 3) s.schicke(i); for (const id of ['schiff', 'lotse', 'glanz', 'segel', 'kran', 'stein', 'buch', 'fracht']) if (s.ausbauPreis(id) < 60 || s.z.hafen.perlen > 200) s.kaufeAusbau(id); }
  if (s.kontorOffen()) { s.z.auftraege.forEach((a, i) => { if (Object.entries(a.will).every(([w, n]) => s.z.w[w as Ware] > n * 1.6)) s.erfuelle(i); }); for (const id of ['tafel', 'zunft', 'marsch', 'bote', 'ruf', 'schreiber']) if (s.kontorPreis(id) <= 8 || s.z.siegel > s.kontorPreis(id) * 1.5) s.kaufeKontor(id); }
  if (s.schutzDa()) { for (const u of UNHEIL) if (s.schutz(u.id) < s.unheilStufe(u.id)) s.kaufeSchutz(u.id); if (!s.z.unheil) for (const u of UNHEIL) if (s.besiegt(u.id) < u.stufen && !s.fordere(u.id)) break; for (let i = 0; i < 8; i++) s.helfe(); packeAn(s); if (s.schaeden()) s.flicke(); }
  if (!s.z.kampf?.tobt) wehre(s); s.wehreAb(8); if (s.fall() && s.waehle(false)) s.waehle(true); if (s.z.gast) { s.beschenke(); const g = s.z.gast; if (g && s.z.zeit - g.ab > 20) s.finde(); }
  if (s.z.feld) for (let p = 0; p < 9; p++) if (s.angreifbar(p) && s.bestanden(p)) s.belagere(p);
  if (s.z.feld) { for (let i = 0; i < 8; i++) s.stuerme(); for (const u of UNHEIL) if (s.schutz(u.id) < u.stufen) s.kaufeSchutz(u.id); s.ruesteKoenig(); }
  // was braucht das Wahrzeichen am längsten? Auf dem Festland: die nächste Festung oder der König
  const dran = s.z.feld && !s.z.feld.krieg ? [0, 1, 2, 3, 5, 6, 7, 8].filter((p) => s.angreifbar(p)).sort((a, b) => +s.bestanden(b) - +s.bestanden(a))[0] : undefined, preis = s.z.feld ? (dran !== undefined ? s.kriegPreis(dran) : s.z.feld.frei.length > 8 && !s.z.feld.geruestet ? s.koenigPreis() : null) : s.z.burg < malBurg(s) ? s.burgPreis() : s.malPreis(), fehlt = new Set<Ware>(); if (preis) { let w: Ware | null = null, q = 0; for (const [k, n] of Object.entries(preis) as [Ware, number][]) { const z = (n - s.z.w[k]) / Math.max(0.01, s.rate[k]); if (n > s.z.w[k] && z > q) { q = z; w = k; } } if (w) { fehlt.add(w); for (const t of TYPEN) if (s.offen(t) && DEF[t].raus?.[w]) for (const k in DEF[t].rein ?? {}) if (s.rate[k as Ware] < 0 || s.z.w[k as Ware] < 60 * s.rate[k as Ware]) fehlt.add(k as Ware); } }
  // fehlende Glieder der Kette zuerst
  const knapp = s.arbeiter() + 3 > s.leute(), will: Typ[] = [];
  if ((knapp || !s.zahl('haus')) && s.offen('haus')) will.push('haus');
  for (const t of TYPEN) if (s.offen(t) && !meide.has(t) && !verbot(s, t) && !s.zahl(t) && (t !== 'haus')) will.push(t);
  for (const t of will) if (s.reicht(s.preis(t)) && (t === 'haus' || s.arbeiter() + DEF[t].leute <= s.leute())) { let p = s.besterPlatz(t); if (!p && t !== 'haus' && DEF[t].lage !== 'wasser' && !DEF[t].boden) { const h = s.z.haeuser.filter((h) => s.zahl(h.typ) > 2 && h.typ !== 'haus').sort((a, b) => a.st - b.st)[0]; if (h) { s.reisseAb(h); p = s.besterPlatz(t); } } if (p) s.baue(t, p.x, p.y); }
  // feste Hügel im Moor: Darauf kommt, was die knappste Ware des Wahrzeichens macht, danach die übrigen starken Betriebe. OHNE_HUEGEL=1 lässt sie leer
  if (!process.env.OHNE_HUEGEL && s.zahl('ziegelei')) for (const o of orte(s)) if (o.art === 'huegel' && s.z.land.includes(stueckVon(o.x, o.y)) && !s.z.haeuser.some((h) => Math.abs(h.x - o.x) < 3 && Math.abs(h.y - o.y) < 3)) { const hoch = (t: Typ): number => s.z.haeuser.filter((h) => h.typ === t && orte(s).some((q) => q.art === 'huegel' && Math.abs(h.x - q.x) < 2 && Math.abs(h.y - q.y) < 2)).length, t = (['ziegelei', 'lehmgrube', 'ziegelei', 'saegewerk', 'markt'] as Typ[]).filter((q, i, l) => hoch(q) < l.slice(0, i + 1).filter((r) => r === q).length && !s.baubar(q, o.x, o.y))[0]; if (t && s.arbeiter() + DEF[t].leute <= s.leute()) s.baue(t, o.x, o.y); }
  // was fehlt gerade am meisten?
  const eng = (t: Typ): number => { const d = DEF[t]; if (!d.raus) return 0.6; const m = Object.keys(d.raus).some((w) => fehlt.has(w as Ware)) ? 5 : 1; return m * eng1(t); }, eng1 = (t: Typ): number => { const d = DEF[t]; if (!d.raus) return 0.6; let k = 1; for (const w in d.raus) { const n = s.z.w[w as Ware], r = s.rate[w as Ware]; k = n < 60 * Math.max(0.2, Math.abs(r)) ? 2 : 1; if (n > 5000 && r > 0 && n > 900 * r) k = 0.4; } for (const h of s.z.haeuser) if (h.typ === t && (s.last.get(h.id) ?? 1) < 0.6) return k * 0.15; return k; };
  type K = { q: number; f: () => boolean }; const l: K[] = [];
  for (const h of s.z.haeuser) { if (h.typ === 'steinkreis' || h.st >= s.hoechstStufe(h)) continue; const p = s.stufenPreis(h); if (!s.reicht(p)) continue; const g = DEF[h.typ].raus ? wert(DEF[h.typ].raus!) * s.kraft(h) / h.st : 0.4 * s.global(); l.push({ q: g * eng(h.typ) / wert(p), f: () => !s.werteAuf(h) }); }
  for (const t of TYPEN) { if (!s.offen(t) || meide.has(t) || verbot(s, t) || t === 'steinkreis' || t === 'haus' || (DEF[t].hoechstens && s.zahl(t) >= DEF[t].hoechstens!) || (t === 'traeger' && s.zahl(t) > 3) || (!s.zahl('markt') && s.zahl(t) > 2)) continue; const p = s.preis(t); if (!s.reicht(p) || s.arbeiter() + DEF[t].leute > s.leute()) continue; const g = (DEF[t].raus ? wert(DEF[t].raus!) : 1) * s.typKraft(t) * s.global(); l.push({ q: g * eng(t) / wert(p), f: () => { const o = s.besterPlatz(t); return !!o && !s.baue(t, o.x, o.y); } }); }
  l.sort((a, b) => b.q - a.q); for (let i = 0, n = 0; i < l.length && n < 3; i++) if (l[i]!.f()) n++; // was keinen Platz findet, hält den Rest nicht auf
  // neues Land, wenn es höchstens die Hälfte der Vorräte kostet oder wenn Berg fehlt
  let erz: boolean | undefined; const ohneErz = (): boolean => !(erz ??= !!s.besterPlatz('erzmine')); // die Suche ist teuer, einmal je Zug genügt
  let best = -1, bp = Infinity; for (let p = 0; p < 81; p++) if (s.kaufbar(p) && !versperrt(s, p)) { const m = s.landPreis(p); if ((m.staerke ?? 0) > s.z.w.staerke) continue; /* bewachtes Land lockt erst, wenn die Stärke da ist */ let berg = 0; for (let k = 0; k < 100; k++) if (s.karte.boden[(((p / 9) | 0) * 10 + ((k / 10) | 0)) * B + (p % 9) * 10 + (k % 10)] === 4) berg++; const r = s.z.ruine, g = wert(m) * (berg > 12 && ohneErz() ? 0.3 : 1) * (r && ((r.y / 10) | 0) * 9 + ((r.x / 10) | 0) === p ? 0.6 : 1); if (g < bp) { bp = g; best = p; } }
  if (best >= 0) { const m = s.landPreis(best); let a = 0; for (const w in m) a = Math.max(a, m[w as Ware]! / Math.max(1, s.z.w[w as Ware])); if (a < 0.6 || (a < 1 && ohneErz())) s.kaufeLand(best); }
}
/** Packt gegen jedes Unheil richtig an, wie ein aufmerksamer Mensch: höchstens ein Griff je Zug */
export function packeAn(s: Spiel): void { const d = dran(s), u = s.z.unheil; if (!d || !u || OHNE_GRIFF) return; const i = raeuber(s).findIndex((q) => q.sack); if (i >= 0) packRaeuber(s, i); else if (wahlen(s).length) packWahl(s, loesung(s)); else if (d.haeuser[0] && !(u.id === 'flut' && hochwasser(u, s.z.zeit))) packHaus(s, d.haeuser[0].id); }
const OHNE_GRIFF = !!process.env.OHNE_GRIFF;
/** Kämpft mit 20 Schlägen je Zug, das sind vier je Sekunde bei einem Zug alle fünf Sekunden. Wartet lieber kurz, wenn es aussichtslos ist */
export const kaempfe: string[] = [];
/** Schreibt jeden Sieg mit, auch die der Bogenschützen */
export const merkeSiege = (s: Spiel): void => { s.ereignis = (a, d) => { if (a === 'kampfsieg' || a === 'wegfrei' || a === 'freundin') kaempfe.push(`${Math.round((s.z.dauer + s.z.zeit) / 60)}: besiegt ${GEGNER.find((g) => d?.text?.startsWith(g.sieg))?.id ?? 'rabea3'}`); if (a === 'rabeasieg') kaempfe.push('Rabeas Zug gelingt'); }; };
export function wehre(s: Spiel, klicks = 20): void {
  const k = s.z.kampf; if (!k) return; const uhr = Math.round((s.z.dauer + s.z.zeit) / 60);
  if (k.aus) { kaempfe.push(`${uhr}: verliert gegen ${GEGNER[k.nr]!.id}${k.list ? ' ' + k.list : ''} (${Math.round((1 - k.leben / s.wesenLeben(k.nr)) * 100)} %)`); s.nochmal(); for (let i = 0; i < 40; i++) { const l = ['klinge', 'turm', 'wall', 'segen'].filter((id) => s.erbePreis(id) <= s.z.steine).sort((a, b) => s.erbePreis(a) - s.erbePreis(b)); if (!l.length || s.kaufeErbe(l[0]!)) break; } return; }
  // Rabeas Kriegslist: Erst nach einer Niederlage kennt er das Gegenmittel. KLUG=1 kennt es sofort, STUR=1 lernt es nie
  const kennt = !process.env.STUR && (!!process.env.KLUG || (s.z.feld?.rabea?.plan?.nr === k.nr && s.z.feld.rabea.plan.fehl > 0)), a = GEGNER[k.nr]!.angriffe, ziel = () => (kennt ? k.dinge.find((d) => a[d.a]!.list) : undefined) ?? k.dinge[0]!;
  if (k.tobt) for (let i = 0; i < 20 && k.dinge.length; i++, klicks--) s.triff(ziel());
  if (!k.tobt) { s.stelleDich(); return; } if (kennt && s.schild()) return; s.schlage(Math.max(0, klicks));
}
if (process.argv[1]?.endsWith('pixel-tempo.ts')) {
  const saat = +(process.argv[2] ?? 1), minuten = +(process.argv[3] ?? 60), laeufe = +(process.argv[4] ?? 1), s = new Spiel(neuerStand(saat)); let gesamt = 0;
  for (let l = 0; l < laeufe; l++) {
    let ziel = -1, mal = 0, steine = 0; console.log(`--- Lauf ${l + 1}, Erbe ${JSON.stringify(s.z.erbe)}`);
    for (let t = 0; t < minuten * 60; t++) {
      if (s.z.kampf?.tobt) wehre(s, 4); zug(s, t < 600 ? 3 : 0.5 > Math.random() ? 1 : 0); for (let i = 0; i < 4; i++) s.schritt(0.25); s.sekunde(); gesamt++;
      if (s.z.ziel !== ziel) { ziel = s.z.ziel; console.log(`${(t / 60).toFixed(1).padStart(6)} min  Ziel ${ziel}: ${ZIELE[ziel]?.text ?? 'alle fertig'}`); }
      if (s.z.mal !== mal) { mal = s.z.mal; console.log(`${(t / 60).toFixed(1).padStart(6)} min  Grenzmal ${mal}, brächte ${s.ertrag()} Grenzsteine`); }
      if (t % 600 === 599) console.log(`${((t + 1) / 60).toFixed(0).padStart(6)} min  Ruhm ${kurz(s.z.ruhm)} → ${s.ertrag()} Steine | Land ${s.z.land.length} Häuser ${s.z.haeuser.length} Leute ${s.arbeiter()}/${s.leute()} Forschung ${s.z.forsch.length} | ${Object.entries(s.z.w).map(([w, n]) => w + ' ' + kurz(n) + ' (' + kurz(s.rate[w as Ware]) + ')').join(' ')}`);
      if (l < laeufe - 1 && s.ertrag() >= Math.max(8, s.z.steineJe) && s.ertrag() > steine) break;
      steine = 0;
    }
    if (l < laeufe - 1) { console.log(`Neuanfang bringt ${s.ertrag()}, insgesamt ${(gesamt / 60).toFixed(0)} min`); s.neuanfang(l % 4, saat + l + 1); let ok = true; while (ok) { ok = false; for (const id of ['bau', 'vorrat', 'segen', 'segen', 'karte', 'leute', 'segen']) if (!s.kaufeErbe(id)) ok = true; } }
  }
}
