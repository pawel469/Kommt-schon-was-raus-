// Bilder zur Herberge: das Haus mit Laube und das, was die Gäste davorstellen. Jede Insel bringt etwas Eigenes mit und hisst ihre Farbe
import { FACH } from './baustil.ts';
import { BALKEN, DUNKEL, GOLD, HELL, LATTE } from './bauteile.ts';
import type { Bau } from './bauteile.ts';
import { Maler, leutebild } from './bilder.ts';
import { trampelpfad } from './feld.ts';
import { mittag, unterwegs, wohnt } from './herberge.ts';
import { ton } from './maler.ts';
import type { Spiel } from './regeln.ts';

const F = 16;
/** Zwei Stockwerke mit Umgang, rechts eine offene Laube. Dort ist Platz für das Mitbringsel */
export function herbergshaus(k: Bau): void {
  k.gr = Math.max(k.gr, 2); const { w } = k, DACH = '#3f8f8a'; trampelpfad(k.boden, 17, 40, 17, 5, 1, w);
  k.lage(() => { k.schlot(17, 0, 4, 12); k.wand(2, 13, 20, 28, FACH); k.dach(-1, 0, 26, 15, 'walm', DACH); });
  k.fenster(5, 16); k.fenster(14, 16); k.lage((m) => { m.r(1, 25, 22, 2, LATTE).r(1, 25, 22, 1, w ? '#ffffff' : HELL); for (let x = 1; x < 23; x += 3) m.r(x, 22, 1, 3, BALKEN); m.r(1, 21, 22, 1, HELL); });
  k.tuer(5, 32); k.fenster(14, 31); k.licht = [15, 33];
  k.lage(() => { k.pfosten(31, 27, 15); k.dach(21, 19, 13, 9, 'links', DACH); });
  k.lage((m) => { const b = k.bild; m.r(11, 27, 1, 2, BALKEN).r(9 + b, 29, 5, 4, '#fff0c8').r(9 + b, 29, 5, 1, HELL).p(10 + b, 31, '#5f7488').r(11 + b, 31, 2, 1, '#c9584a').r(10 + b, 32, 3, 1, DUNKEL); }); // ein Schild mit einem Bett
  k.blumen(2, 42, 2);
}

type Art = [string, string, boolean, (m: Maler, bild: number) => void];
const FELSEN = ['#d6cfc2', '#a39c98', '#6b6573'];
/** Farbe der Fahne und der Kleider, Hut, Frau, und was in der Laube steht: 14 breit, 18 hoch */
const MIT: Record<string, Art> = {
  heim: ['#c9584a', '#8a6a48', true, (m, b) => { m.r(1, 10, 12, 2, '#cf9257').r(1, 11, 12, 1, '#7d4b2d').r(3, 12, 1, 5, '#7d4b2d').r(10, 12, 1, 5, '#7d4b2d').r(2, 5, 4, 5, '#f4f0e8').r(2, 5, 1, 5, '#ffffff').r(6, 6, 1, 2, '#c8c0b4').r(3, 4, 2, 1, '#c9584a').r(8, 8, 4, 2, '#c98d52').r(8, 7, 4, 1, '#fff0d8').p(10, 6, '#f04a4a').p(3 + b, 1, '#ffffffb0').p(4 - b, 2, '#ffffffb0'); }],
  bluete: ['#ff8fb8', '#ffe07a', true, (m) => { m.r(2, 12, 10, 5, '#c8643c').r(1, 11, 12, 2, '#e08458').ball(7, 7, 6, 4.6, ['#a8dc50', '#62ac3c', '#2f6e38']); for (const [x, y, f] of [[3, 6, '#ff7a9a'], [6, 3, '#ffffff'], [9, 5, '#ffe05a'], [6, 8, '#ff9ac0'], [10, 8, '#ffffff'], [3, 9, '#ffe05a']] as const) m.r(x, y, 2, 2, f).p(x, y, '#ffffff'); }],
  wald: ['#4f8a4a', '#8a5a34', false, (m) => { m.r(6, 9, 2, 8, '#8a5230').r(6, 9, 1, 8, '#b8794a').r(3, 4, 8, 6, '#d9a066').r(3, 4, 1, 6, '#f0cd90').r(10, 4, 1, 6, '#a5703f').ball(7, 7, 1.6, 1.6, ['#2a1b26', '#2a1b26', '#2a1b26']).r(5, 1, 4, 1, '#8fc458').r(3, 2, 8, 1, '#62ac3c').r(2, 3, 10, 1, '#357a38').p(10, 0, '#e0503c').r(9, 1, 2, 1, '#e0503c').r(4, 16, 6, 1, '#62ac3c'); }],
  moor: ['#5f8f7a', '#4a5a4a', false, (m, b) => { m.r(6, 1, 2, 2, '#4c4a5e').r(3, 3, 8, 1, '#4c4a5e').r(3, 4, 8, 7, b ? '#c8f0a0' : '#b4e48c').r(5, 5, 4, 5, '#f4ffd0').r(3, 4, 1, 7, '#4c4a5e').r(10, 4, 1, 7, '#4c4a5e').r(3, 11, 8, 1, '#4c4a5e').r(6, 12, 2, 5, '#7d4b2d'); for (const x of [2, 11]) m.r(x, 10, 1, 7, '#7fae5a').r(x, 8, 1, 3, '#8a5230'); }],
  duenen: ['#e8a83a', '#ffffff', false, (m) => { m.r(7, 5, 1, 12, '#a5703f'); for (let x = 1; x < 13; x++) { const h = Math.round(5 * Math.sqrt(1 - ((x - 6.5) / 6.4) ** 2)); m.r(x, 7 - h, 1, h, Math.floor((x - 1) / 3) % 2 ? '#fff6dc' : x < 7 ? '#f0903c' : '#c8642c'); } m.r(1, 14, 5, 2, '#5fb8d8').r(1, 14, 5, 1, '#bdf0fa').r(9, 13, 4, 4, '#d9a066').r(9, 13, 4, 1, '#f0cd90'); }],
  nord: ['#7fb4e0', '#5a6f9a', false, (m) => { const w = ['#ffffff', '#eef4fb', '#b8cce0']; m.ball(7, 13, 5, 4, w).ball(7, 7.6, 3.4, 3.2, w).r(4, 3, 6, 1, '#33222a').r(5, 0, 4, 3, '#33222a').r(5, 2, 4, 1, '#d8432f').p(6, 6, '#2a1b26').p(8, 6, '#2a1b26').r(7, 7, 3, 1, '#ff8a2f').r(4, 10, 6, 1, '#d8432f').r(8, 10, 2, 3, '#d8432f').p(7, 13, '#2a1b26'); }],
  ring: ['#ff8a6a', '#3a6f90', true, (m, b) => { for (let x = 1; x < 13; x++) { const h = Math.round(9 * Math.sqrt(1 - ((x - 6.5) / 6.4) ** 2)); m.r(x, 11 - h, 1, h, x % 3 === 0 ? '#d87a8c' : x < 7 ? '#ffd4d8' : '#f4a8b4'); } m.ball(7, 13.4, 6, 3, ['#ffd4d8', '#f0a0b0', '#b86a80']).r(3, 11, 8, 2, '#7a3a50').ball(7, 11.4, 2, 2, ['#ffffff', b ? '#ffffff' : '#f4f0ff', '#c8c4e0']); }],
  stein: ['#9a94a4', '#6f7488', false, (m) => { m.r(3, 2, 8, 9, FELSEN[1]!).r(3, 2, 8, 1, '#efe9dc').r(3, 2, 2, 9, FELSEN[0]!).r(10, 3, 1, 8, FELSEN[2]!).r(4, 5, 6, 1, FELSEN[2]!).p(5, 6, '#2a1b26').p(8, 6, '#2a1b26').r(6, 6, 2, 3, FELSEN[0]!).r(5, 10, 4, 1, FELSEN[2]!).r(1, 11, 12, 6, FELSEN[1]!).r(1, 11, 12, 1, '#efe9dc').r(1, 12, 2, 5, FELSEN[0]!).r(12, 12, 1, 5, FELSEN[2]!).r(4, 12, 6, 1, GOLD).p(7, 13, GOLD); }],
  feuer: ['#d8502c', '#5a4a50', false, (m, b) => { m.r(3, 12, 1, 3, '#3a3a4a').r(2, 14, 1, 3, '#3a3a4a').r(10, 12, 1, 3, '#3a3a4a').r(11, 14, 1, 3, '#3a3a4a').ball(7, 11, 5.6, 3, ['#6f7488', '#4a4a5e', '#33334a']).r(1, 9, 12, 1, '#a9b4c8').r(3, 7, 3, 2, '#c8643c').r(3, 7, 3, 1, '#f0a070').r(8, 7, 3, 2, '#c8643c').r(8, 7, 3, 1, '#f0a070').p(3 + b, 4, '#ff8a2e').p(3 + b, 5, '#ffd048').p(9 - b, 3, '#ff8a2e').p(9 - b, 4, '#ffd048').p(7, 5 - b, '#ffd048'); }],
  grotte: ['#a87af0', '#6fe0f2', true, (m, b) => { for (const [x, y, h, f] of [[2, 8, 8, '#4fd0e0'], [6, 2, 14, '#a87af0'], [10, 7, 9, '#e080d0']] as const) m.r(x, y, 3, h, f).r(x, y, 1, h, ton(f, 1.6)).r(x + 2, y + 1, 1, h - 1, ton(f, 0.6)).p(x + 1, y - 1, '#ffffff'); m.r(1, 15, 12, 2, FELSEN[2]!).r(1, 15, 12, 1, FELSEN[1]!); if (b) m.p(7, 5, '#ffffff').p(3, 10, '#ffffff'); }],
};
const gemalt = new Map<string, HTMLCanvasElement>(), male = (k: string, f: () => Maler): HTMLCanvasElement => { let c = gemalt.get(k); if (!c) gemalt.set(k, (c = f().rand().c)); return c; };
/** 16 breit, 20 hoch, der Fuß steht unten */
export const mitbringsel = (id: string, bild = 0): HTMLCanvasElement => male(id + bild, () => { const m = new Maler(16, 20); m.g.translate(1, 1); MIT[id]![3](m, bild); m.g.setTransform(1, 0, 0, 1, 0, 0); return m; });
export const koffer = (): HTMLCanvasElement => male('koffer', () => new Maler(14, 13).r(1, 6, 12, 6, '#a5683a').r(1, 6, 12, 1, '#dba25c').r(3, 6, 1, 6, '#6f4229').r(10, 6, 1, 6, '#6f4229').r(3, 1, 8, 5, '#5f8f9a').r(3, 1, 8, 1, '#9fd0d8').r(6, 3, 2, 1, GOLD).r(6, 8, 2, 1, GOLD));
const fahne = (f: string, bild: number): HTMLCanvasElement => male('fahne' + f + bild, () => new Maler(12, 14).r(1, 2, 1, 11, '#7d4b2d').p(1, 1, GOLD).r(2, 2 + bild, 4, 5, f).r(2, 2 + bild, 4, 1, ton(f, 1.4)).r(6, 3 - bild, 4, 5, ton(f, 0.86)).r(6, 3 - bild, 4, 1, ton(f, 1.25)));

/** Einer von ihnen in den Farben der Insel */
export const gastmensch = (id: string, links: boolean): HTMLCanvasElement => { const [farbe, hut, frau] = MIT[id]!; return leutebild(farbe, hut, frau, 0, links, false, 1); };
/** Legt Fahne, Mitbringsel und einen der Gäste an das Haus. Liegt immer vor der Herberge und ragt seitlich nicht über sie hinaus */
export function legeHerberge(g: CanvasRenderingContext2D, leg: (y: number, f: () => void) => void, s: Spiel, t: number, ruhig: boolean): void {
  const z = s.z; if (!z.quartier.wer) return; const h = z.haeuser.find((q) => q.typ === 'herberge'); if (!h) return; const X = h.x * F, Y = (h.y + 2) * F, takt = ruhig ? 0 : Math.floor(t * 2) % 2;
  if (unterwegs(z)) { leg(h.y + 1.98, () => g.drawImage(koffer(), X + 19, Y - 14)); return; } // das Gepäck ist schon da
  const q = wohnt(z); if (!q) return; const [farbe, hut, frau] = MIT[q.id]!, ruht = mittag(z), links = !ruhig && Math.floor(t / 4) % 2 === 1;
  leg(h.y + 1.98, () => {
    g.drawImage(fahne(farbe, takt), X + 20, Y - 45); g.drawImage(mitbringsel(q.id, takt), X + 16, Y - 20);
    g.drawImage(leutebild(farbe, hut, frau, 0, links, false, 1), X - 1, Y - 15 + (ruht ? 1 : 0)); if (ruht) { const a = ruhig ? 1 : Math.floor(t * 1.5) % 3; g.fillStyle = '#2a1b26'; for (const [u, v] of [[9, -16], [12, -20]].slice(0, a) as [number, number][]) { g.fillRect(X + u, Y + v, 3, 1); g.fillRect(X + u + 1, Y + v + 1, 1, 1); g.fillRect(X + u, Y + v + 2, 3, 1); } }
  });
}
