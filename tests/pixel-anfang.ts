// Ein gemütlicher Mensch in den ersten Minuten: folgt dem Ziel, eine Entscheidung alle vier Sekunden, sammelt nur, solange er auf etwas wartet.
// node tests/pixel-anfang.ts [Saat] [Minuten]
import { versperrt } from '../src/pixel/huerden.ts';
import { DEF, FORSCHUNG, TYPEN, ZIELE } from '../src/pixel/daten.ts'; import type { Menge, Typ, Ware } from '../src/pixel/daten.ts';
import { schenkeDorf } from '../src/pixel/zierde.ts'; import { schmuecke, wehre } from './pixel-tempo.ts'; import { B } from '../src/pixel/karte.ts'; import { Spiel, neuerStand } from '../src/pixel/regeln.ts';
export function anfang(saat: number, minuten: number): { ziele: number[]; pausen: { von: number; dauer: number; ziel: number }[]; s: Spiel } {
  const s = new Spiel(neuerStand(saat)); const ziele: number[] = [], pausen: { von: number; dauer: number; ziel: number }[] = []; let kauf = 0, spar: Menge = {};
  const bau = (t: Typ): boolean => { const o = s.besterPlatz(t); spar = s.preis(t); return !!o && s.baue(t, o.x, o.y) === null; };
  const land = (): boolean => { let p = -1, n = Infinity; for (let i = 0; i < 81; i++) if (s.kaufbar(i) && s.karte.fund[i] !== 3 && !versperrt(s, i)) { const m = s.landPreis(i); if ((m.holz ?? 0) < n) { n = m.holz ?? 0; p = i; } } if (p < 0) return false; spar = s.landPreis(p); return s.kaufeLand(p) === null; };
  const stufe = (): boolean => { const h = [...s.z.haeuser].filter((q) => q.typ !== 'steinkreis').sort((a, b) => a.st - b.st || a.id - b.id)[0]; if (!h) return false; spar = s.stufenPreis(h); return s.werteAuf(h) === null; };
  const brauche = (t: Typ): boolean => { if (!s.offen(t)) return brauche(DEF[t].nach!); if (s.arbeiter() + DEF[t].leute > s.leute()) return bau('haus'); if (!s.besterPlatz(t)) return land(); return bau(t); };
  const wissen = (): boolean => { const f = FORSCHUNG.filter((q) => s.forschbar(q.id)); const g = f.find((q) => s.reicht(s.ideenPreis(q.id))); return !!g && s.erforsche(g.id) === null; };
  for (let t = 0; t < minuten * 60; t++) {
    schmuecke(s); if (t % 4 === 0 && schenkeDorf(s) === null) kauf = t; if (t % 4 === 0) {
      const q = ZIELE[s.z.ziel]; let ok = false; if (q) { const w = q.wenn; ok = w.a === 'bau' ? brauche(w.t) : w.a === 'land' ? land() : w.a === 'forsch' ? wissen() : w.a === 'stufe' ? (() => { const h = s.z.haeuser.reduce((a, b) => (b.st > a.st ? b : a)); if (h.st >= s.hoechstStufe()) { if (!s.burgReif()) return bau('haus'); spar = s.burgPreis()!; return s.baueBurg() === null; } spar = s.stufenPreis(h); return s.werteAuf(h) === null; })() : false; }
      if (!ok) ok = wissen(); // Nebenher: was höchstens die Hälfte der Vorräte kostet
      if (!ok) { const guenstig = (m: Menge): boolean => Object.entries(m).every(([w, n]) => s.z.w[w as Ware] * 0.5 >= n), l = TYPEN.filter((x) => s.offen(x) && x !== 'steinkreis' && x !== 'traeger' && s.arbeiter() + DEF[x].leute <= s.leute() && guenstig(s.preis(x))); const h = [...s.z.haeuser].filter((x) => x.typ !== 'steinkreis').sort((a, b) => a.st - b.st)[0]; const alt = spar; if (h && guenstig(s.stufenPreis(h))) ok = stufe(); else if (l.length) ok = bau(l[l.length - 1]!); if (!ok) spar = alt; }
      if (ok) { if (t - kauf > 20) pausen.push({ von: kauf, dauer: t - kauf, ziel: s.z.ziel }); kauf = t; }
    }
    if (s.z.kampf?.tobt) { wehre(s, 4); kauf = t; } else if (t % 4 === 0 && s.z.kampf) { wehre(s); kauf = t; }
    if (t % 4 === 0 && s.z.gast && s.z.zeit - s.z.gast.ab > 20 && (s.beschenke() === null || s.finde() === null)) kauf = t; // Besuch zählt als Entscheidung
    if (t - kauf >= 4 || t < 60) for (let i = 0; i < 2; i++) { const stein = (spar.stein ?? 0) > s.z.w.stein && s.z.w.holz >= (spar.holz ?? 0); a: for (let y = 40; y < 50; y++) for (let x = 40; x < 50; x++) { const n = s.karte.natur[y * B + x]!; if ((stein ? n === 3 : n === 1 || n === 2) && s.sammle(x, y)) break a; } }
    for (let i = 0; i < 4; i++) s.schritt(0.25); s.sekunde(); while (ziele.length < s.z.ziel) ziele.push(t + 1);
  }
  return { ziele, pausen, s };
}
if (process.argv[1]?.endsWith('pixel-anfang.ts')) {
  const saat = +(process.argv[2] ?? 1), min = +(process.argv[3] ?? 15), r = anfang(saat, min), u = (n: number): string => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
  console.log(`Saat ${saat}: ` + r.ziele.map((t, i) => `${i + 1}@${u(t)}`).join(' ')); console.log('   Pausen über 20 s: ' + (r.pausen.map((p) => `${u(p.von)} ${p.dauer}s (Ziel ${p.ziel + 1})`).join(', ') || 'keine') + ` | Häuser ${r.s.z.haeuser.length}, Land ${r.s.z.land.length}, Wissen ${r.s.z.forsch.length}`);
}
