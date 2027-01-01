// Bilder zu den Spuren früherer Anläufe: überwachsene Grundmauern, Fährten des Naturwesens und die Strohpuppe im Burghof
import type { Alltag } from './alltag.ts';
import { Feld } from './feld.ts';
import { B, BLUME, GRAS, zufall } from './karte.ts';
import type { Spiel } from './regeln.ts';
import { RAT, spurorte, uebung } from './spuren.ts';

const F = 16, bilder = new Map<string, HTMLCanvasElement>(), hol = (k: string, f: () => Feld): HTMLCanvasElement => { let c = bilder.get(k); if (!c) bilder.set(k, (c = f().bild())); return c; };
/** Eine niedrige Steinreihe im Viereck, lückig und bemoost; je Haus eine andere Lücke */
const mauer = (v: number, winter: boolean): HTMLCanvasElement => hol(`m${v}${winter}`, () => {
  const m = new Feld(32, 30), grau = winter ? ['#e4ecf6', '#b4bccc', '#7c8494'] : ['#b8b4a4', '#8f8c80', '#64645c'], moos = winter ? '#ffffff' : '#6fae46';
  m.r(4, 6, 24, 20, winter ? '#8a94a830' : '#6b4a2c38'); const stein = (x: number, y: number, i: number): void => { const z = zufall(i, v, 71); if (z < 0.34) return; m.r(x, y, 4, 3, grau[1]!).r(x, y, 4, 1, z > 0.75 ? moos : grau[0]!).r(x, y + 3, 4, 1, grau[2]!); };
  for (let i = 0; i < 6; i++) { stein(4 + i * 4, 4, i); if (i !== 2 && i !== 3) stein(4 + i * 4, 23, i + 10); } for (let i = 1; i < 5; i++) { stein(3, 4 + i * 4, i + 20); stein(25, 4 + i * 4, i + 30); }
  for (let i = 0; i < 9; i++) { const x = 7 + Math.floor(zufall(i, v, 72) * 17), y = 9 + Math.floor(zufall(i, v, 73) * 12); m.r(x, y, 1, 2, moos).p(x + 1, y + 1, moos); } return m;
});
/** Ein Abdruck: Dornenranke, Pfote, Riesenfuß oder Wurzelwerk */
const abdruck = (nr: number, winter: boolean): HTMLCanvasElement => hol(`a${nr}${winter}`, () => {
  const m = new Feld(16, 14), t = winter ? '#7f8ea8b0' : '#4a5a2ea0';
  if (nr === 0) m.linie(1, 10, 6, 7, '#5a7a34').linie(6, 7, 14, 9, '#5a7a34').p(4, 7, '#8a4a5a').p(9, 6, '#8a4a5a').p(12, 10, '#8a4a5a');
  else if (nr === 1) m.r(6, 7, 5, 4, t).r(5, 8, 7, 2, t).r(4, 4, 2, 2, t).r(7, 3, 3, 2, t).r(11, 4, 2, 2, t).r(6, 11, 5, 1, winter ? '#ffffff' : '#d4ecf0a0');
  else if (nr === 2) m.r(4, 5, 7, 6, t).r(3, 6, 1, 4, t).r(11, 6, 1, 4, t).r(2, 2, 2, 3, t).r(5, 1, 2, 3, t).r(8, 1, 2, 3, t).r(11, 2, 2, 3, t).r(3, 11, 9, 1, winter ? '#ffffff' : '#a8c86890');
  else m.linie(2, 11, 8, 6, '#7a5a3c').linie(8, 6, 13, 9, '#7a5a3c').linie(8, 6, 7, 2, '#7a5a3c').r(6, 1, 3, 2, '#7cc04c').p(13, 8, '#7cc04c');
  return m;
});
/** Flach auf dem Boden, unter allem Aufrechten. Nur auf eigenem Land: Kauft man ein Stück dazu, kommt dort zum Vorschein, was früher stand */
export function maleSpuren(g: CanvasRenderingContext2D, s: Spiel, winter: boolean, x0: number, y0: number, lb: number, lh: number): void {
  const q = s.z.spuren; if (!q.nr.length) return; const { natur, boden } = s.karte, sicht = (x: number, y: number): boolean => x * F > x0 - 40 && y * F > y0 - 40 && x * F < x0 + lb && y * F < y0 + lh, frei = (x: number, y: number): boolean => s.mein(x, y) && !s.hausAuf(x, y) && !s.inBurg(x, y) && boden[y * B + x] === GRAS && (!natur[y * B + x] || natur[y * B + x] === BLUME);
  q.mauern.forEach(([x, y], i) => { if (sicht(x, y) && !s.z.zier.da.some((v) => Math.abs(v.x - x - 0.5) < 2 && v.y >= y - 1 && v.y <= y + 2) && frei(x, y) && frei(x + 1, y) && frei(x, y + 1) && frei(x + 1, y + 1)) g.drawImage(mauer(i % 4, winter), x * F, y * F); });
  const orte = (wege.get(s.karte) ?? (wege.set(s.karte, spurorte(s)), wege.get(s.karte)!)); for (const o of orte) for (let i = 0; i < 7; i++) { // die Fährte führt vom Rand bis vor die Burg
    const a = i / 7, seit = i % 2 ? 0.5 : -0.5, dx = 45 - o.x, dy = 45 - o.y, l = Math.hypot(dx, dy), x = o.x + dx * a * 0.8 - (dy / l) * seit, y = o.y + dy * a * 0.8 + (dx / l) * seit, fx = Math.floor(x + 0.5), fy = Math.floor(y + 0.5); if (sicht(fx, fy) && frei(fx, fy)) g.drawImage(abdruck(o.nr, winter), Math.round(x * F), Math.round(y * F)); }
}
const wege = new WeakMap<object, ReturnType<typeof spurorte>>();
/** Steht der Brunnen da, rückt sie nach rechts, sonst steckte sie hinter seinem Dach. Wartet dort Besuch, räumt man sie solange weg */
const steht = (s: Spiel): boolean => uebung(s) >= 0 && !(s.schutz('brand') && s.z.gast);
const puppenort = (s: Spiel): [number, number] => s.schutz('brand') ? [46 * F + 2, 48 * F + 6] : [43 * F + 1, 48 * F + 3];
/** Stroh auf einem Pfahl, das Gesicht passt zum Wesen */
const puppe = (nr: number): HTMLCanvasElement => hol(`p${nr}`, () => {
  const m = new Feld(26, 32), stroh = ['#ffe08a', '#e0ae4c', '#a8742c']; m.r(12, 14, 3, 17, '#8a5a34').r(12, 14, 1, 17, '#b07c4c');
  m.lage((k) => { k.r(2, 15, 22, 3, '#a06c3c').r(2, 15, 22, 1, '#c8925a').ball(13, 20, 7, 6, stroh).r(7, 20, 13, 1, '#8f4a34').r(3, 18, 2, 3, stroh[1]!).r(21, 18, 2, 3, stroh[1]!); });
  if (nr === 0) m.lage((k) => k.ball(13, 8, 8, 6, ['#8fc85a', '#5a9a44', '#356a38']).r(7, 9, 12, 3, '#4a1f30').p(8, 9, '#ffffff').p(11, 9, '#ffffff').p(14, 9, '#ffffff').p(17, 9, '#ffffff').p(10, 11, '#ffffff').p(15, 11, '#ffffff').r(9, 5, 2, 2, '#2a1b26').r(15, 5, 2, 2, '#2a1b26'));
  else if (nr === 1) m.lage((k) => k.r(7, 1, 3, 5, '#a8c0d8').r(16, 1, 3, 5, '#a8c0d8').ball(13, 8, 7, 5, ['#ffffff', '#cfdfee', '#8ea8c6']).ball(13, 11, 3, 2, ['#ffffff', '#ffffff', '#cfdfee']).r(12, 10, 2, 1, '#2a1b26').r(9, 7, 2, 2, '#3f7fd0').r(15, 7, 2, 2, '#3f7fd0'));
  else if (nr === 2) m.lage((k) => k.r(5, 2, 16, 11, '#8f8c98').r(5, 2, 16, 2, '#c0bccc').r(5, 11, 16, 2, '#5c5a6c').r(7, 5, 12, 2, '#5c5a6c').r(8, 7, 2, 2, '#ffb84a').r(16, 7, 2, 2, '#ffb84a').r(17, 1, 4, 2, '#6fae46'));
  else m.lage((k) => k.r(8, 6, 10, 7, '#7a5236').r(8, 6, 1, 7, '#a5703f').ball(13, 4, 9, 4, ['#9ad85c', '#4f9a3c', '#2f6a38']).r(10, 8, 2, 2, '#ffe08a').r(15, 8, 2, 2, '#ffe08a').r(12, 11, 3, 1, '#3a2530'));
  return m.linie(17, 19, 23, 13, '#6b4a3a').r(22, 11, 3, 2, '#d8432f');
});
export function legePuppe(g: CanvasRenderingContext2D, leg: (y: number, f: () => void) => void, s: Spiel): void { const nr = uebung(s); if (!steht(s)) return; const [PX, PY] = puppenort(s); leg(PY / F, () => { g.fillStyle = '#1a203050'; g.fillRect(PX - 7, PY - 2, 16, 4); g.drawImage(puppe(nr), PX - 13, PY - 31); }); }
export const puppeBei = (s: Spiel, x: number, y: number): boolean => { const [px, py] = puppenort(s); return steht(s) && Math.abs(x - px) < 13 && y > py - 32 && y < py + 3; };
/** Antippen: Sie sagt, wie das Wesen kämpft und was hilft */
export function puppeSpricht(s: Spiel, a: Alltag): void { const [x, y] = puppenort(s); a.spruch = { o: { x, y: y - 10 }, name: 'Strohpuppe', satz: RAT[uebung(s)]!, ab: a.t }; }
