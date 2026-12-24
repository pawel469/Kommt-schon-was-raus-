// Alle Pixelbilder entstehen hier im Programm: Gebäude, Bäume, Leute, Tiere, Warenzeichen
import { maleBurg, tracht, volk } from './baustil.ts';
import type { Typ } from './daten.ts';
import { TAKT, maleHaus } from './hausbilder.ts';
import { zufall } from './karte.ts';
import { Maler, RAND, hex, leinwand, ton } from './maler.ts';
import { WARENBILD } from './warenbild.ts';
import type { Zeichen } from './warenbild.ts';

export { Maler, leinwand, ton };

// ---------- Warenzeichen, siehe warenbild.ts ----------
const zwischen = new Map<string, HTMLCanvasElement>();
const merke = (k: string, f: () => HTMLCanvasElement): HTMLCanvasElement => { let c = zwischen.get(k); if (!c) zwischen.set(k, (c = f())); return c; };
const warenmaler = (w: Zeichen, klein: boolean): HTMLCanvasElement => { const [rand, farben, gross, mini] = WARENBILD[w], n = klein ? 10 : 16; return new Maler(n, n).karte(1, 1, klein ? mini : gross, farben).rand(rand).c; };
export const zeichen = (w: Zeichen): HTMLCanvasElement => merke('w' + w, () => warenmaler(w, false));
/** Eigene kleine Zeichnung für Träger auf der Karte und das Regal im Kontor */
export const kleinzeichen = (w: Zeichen): HTMLCanvasElement => merke('k' + w, () => warenmaler(w, true));
const quelle = new Map<HTMLCanvasElement, string>();
export const url = (c: HTMLCanvasElement): string => { let u = quelle.get(c); if (!u) quelle.set(c, (u = c.toDataURL())); return u; };

// ---------- Natur ----------
export type Zeit = 0 | 1 | 2 | 3; // Frühling, Sommer, Herbst, Winter
const LAUB: readonly (readonly string[])[][] = [
  [['#b4e65c', '#72bd42', '#3f8540'], ['#ffd3e4', '#f093b8', '#b85a90'], ['#c8ee74', '#84c84a', '#4a9044']],
  [['#93d64c', '#4f9f3c', '#2c6a3c'], ['#a8dc50', '#62ac3c', '#357640'], ['#7fcb52', '#439046', '#285f40']],
  [['#ffc04c', '#e58229', '#a24a24'], ['#ffdf60', '#e0a52c', '#a06a22'], ['#f28a4c', '#c9502f', '#84302e']],
  [['#ffffff', '#d5e4f2', '#94aecb'], ['#ffffff', '#cfdfee', '#8ea8c6'], ['#f6fbff', '#c9dbec', '#89a3c2']],
];
export const eiche = (zeit: Zeit, art: number): HTMLCanvasElement => merke('e' + zeit + art, () => {
  const m = new Maler(24, 28), f = LAUB[zeit]![art % 3]!;
  m.r(10, 19, 4, 8, '#7a4c2c').r(10, 19, 1, 8, '#a5703f').r(13, 19, 1, 8, '#4f2f22').p(9, 26, '#7a4c2c').p(14, 26, '#4f2f22');
  m.ball(7, 14, 5.5, 5, f, 0.5, art).ball(17, 14, 5.5, 5, [f[1]!, f[1]!, f[2]!], 0.5, art + 1).ball(12, 16, 6, 4.5, [f[1]!, f[2]!, f[2]!], 0.5, art + 2).ball(12, 8.5, 7.5, 7, f, 0.55, art + 3);
  for (let i = 0; i < 9; i++) { const x = 4 + zufall(i, art, 5) * 15, y = 4 + zufall(i, art, 6) * 12; m.p(x, y, f[0]!).p(x + 1, y, f[0]!).p(x, y + 1, f[2]!); }
  return m.rand(zeit === 3 ? '#54647f' : '#1f3a2c').c;
});
export const tanne = (zeit: Zeit, art: number): HTMLCanvasElement => merke('t' + zeit + art, () => {
  const m = new Maler(20, 30), f = zeit === 3 ? ['#ffffff', '#c4d8ea', '#4f8074'] : zeit === 2 ? ['#6fb06a', '#3a7a58', '#22504a'] : ['#76c468', '#358458', '#1f5648'];
  m.r(8, 24, 4, 5, '#6b4128').r(8, 24, 1, 5, '#96643a');
  const st = 4; for (let s = 0; s < st; s++) { const o = 1 + s * 5, h = 9, w = 3 + s * 2 + (art & 1 && s === 2 ? 1 : 0); for (let y = 0; y < h; y++) { const b = Math.round((y / (h - 1)) * w) + 1; for (let x = -b; x < b; x++) { const l = -x / b + (zufall(x, y + s * 9, art) - 0.5) * 0.7; if (y === h - 1 && (x + art) % 3 === 0) continue; m.p(10 + x, o + y, y > h - 3 ? f[2]! : l > 0.3 ? f[0]! : l > -0.45 ? f[1]! : f[2]!); } } }
  return m.rand(zeit === 3 ? '#3c5468' : '#142f30').c;
});
export const stumpf = (zeit: Zeit): HTMLCanvasElement => merke('s' + zeit, () => { const m = new Maler(12, 10); m.r(2, 4, 8, 4, '#7a4c2c').r(2, 4, 2, 4, '#a5703f').r(2, 2, 8, 3, zeit === 3 ? '#f4f9ff' : '#e6bd7c').r(4, 3, 4, 1, zeit === 3 ? '#d5e4f2' : '#b98349'); return m.rand().c; });
export const fels = (zeit: Zeit, art: number, ader = false): HTMLCanvasElement => merke('f' + zeit + art + ader, () => {
  const m = new Maler(18, 16), g = ['#dcd8cc', '#aaa59f', '#716c78']; m.ball(9, 9, 7.5, 5.5, g, 0.25, art); if (art % 2) m.ball(13, 11, 4, 3, g, 0.3, art + 1); else m.ball(5, 11, 4, 3, g, 0.3, art + 2);
  m.p(8, 8, g[2]!).p(9, 9, g[2]!).p(9, 10, g[2]!).p(10, 11, g[2]!); if (zeit === 3) m.r(5, 4, 8, 2, '#ffffff').r(4, 5, 5, 1, '#ffffff').p(12, 6, '#eef5ff');
  if (ader) for (const [x, y] of [[6, 7], [10, 6], [12, 9], [8, 11]] as const) m.r(x, y, 2, 2, '#e07c36').p(x, y, '#ffcf8e');
  return m.rand('#3a2f3e').c;
});
export const busch = (zeit: Zeit, art: number): HTMLCanvasElement => merke('b' + zeit + art, () => { const m = new Maler(16, 14), f = LAUB[zeit]![0]!; m.ball(5, 8, 4, 4, f, 0.5, art).ball(11, 8, 4, 4, [f[1]!, f[1]!, f[2]!], 0.5, art).ball(8, 6.5, 4.5, 4.5, f, 0.5, art + 4); for (const [x, y] of [[5, 7], [9, 5], [11, 9], [7, 10]] as const) m.p(x, y, zeit === 3 ? '#a5304a' : '#f04a5a').p(x, y - 1, '#ffb0a8'); return m.rand(zeit === 3 ? '#54647f' : '#1f3a2c').c; });

// ---------- Gebäude ----------
/** Ein Gebäude, 34 breit; Grundfläche sind die unteren 32 × 32. gr ist die Wuchsstufe 0 bis 6, phase das Bild der Bewegung, art die Spielart (variante). Gezeichnet wird in hausbilder.ts */
export const hausbild = (t: Typ, farbe: string, winter: boolean, phase = 0, gr = 0, art = 0): HTMLCanvasElement => { const n = phase % (TAKT[t]?.[0] ?? 1); return merke('h' + t + farbe + winter + n + '.' + gr + '.' + art, () => maleHaus(t, farbe, winter, n, gr, art)); };

/** Die Burg in der Mitte, 68 breit, Grundfläche unten 64 × 48. stufe: 0 bis 5 */
export const BURG_H = [58, 68, 76, 90, 102, 124];
export const burgbild = (farbe: string, winter: boolean, bild: number, stufe = 3): HTMLCanvasElement => merke('burg' + farbe + winter + bild + '.' + stufe, () => { const h = BURG_H[stufe]!, m = new Maler(68, h); maleBurg(m, h, farbe, winter, bild, stufe); return m.rand().c; });
/** Das Grenzmal in fünf Bauabschnitten */
export const malbild = (stufe: number, farbe: string, winter: boolean): HTMLCanvasElement => merke('mal' + stufe + farbe + winter, () => {
  const m = new Maler(36, 64), h = 8 + stufe * 9, o = 62 - h; m.r(3, 54, 30, 8, '#b3aba0').r(3, 54, 30, 1, winter ? '#fff' : '#ece6d6').r(3, 58, 30, 1, '#7c7580');
  if (stufe) { for (let y = o; y < 54; y++) { const b = 7 + ((y - o) / 46) * 3; for (let x = -b; x < b; x++) m.p(18 + x, y, x < -b * 0.55 ? '#fffbe8' : x < b * 0.35 ? '#e6dcc4' : '#a89a8c'); } for (let i = 1; i <= stufe; i++) if (i % 2) m.r(10, 56 - i * 9, 16, 4, farbe).r(10, 56 - i * 9, 16, 1, ton(farbe, 1.3)); }
  if (stufe >= 5) m.ball(18, o - 1, 6, 6, ['#fff6c0', '#ffce4a', '#cf8a22']); else { m.r(5, o - 4, 1, 58 - o, '#a5703f').r(30, o - 4, 1, 58 - o, '#a5703f').r(5, o + 4, 26, 1, '#c98d52'); }
  return m.rand().c;
});

// ---------- Leute und Tiere ----------
export const leutebild = (kleid: string, hut: string, frau: boolean, schritt: number, links: boolean, traegt: boolean, art = 0): HTMLCanvasElement => merke('l' + kleid + hut + frau + schritt + links + traegt + art, () => {
  const m = new Maler(12, 17), H = '#f4c79a', u = schritt % 2;
  if (frau) m.r(3, 12, 6, 3, '#a8764e').r(3, 14, 6, 1, '#e2d6bc').p(4 + u, 15, '#4c2b20').p(7 - u, 15, '#4c2b20');
  else if (schritt === 0) m.r(4, 12, 1, 4, '#5a4636').r(7, 12, 1, 4, '#5a4636'); else m.r(3 + (schritt === 1 ? 0 : 1), 12, 2, 2, '#5a4636').r(7 - (schritt === 1 ? 0 : 1), 12, 2, 2, '#5a4636').p(schritt === 1 ? 3 : 5, 14, '#4c2b20').p(schritt === 1 ? 8 : 6, 14, '#4c2b20').p(schritt === 1 ? 3 : 5, 15, '#4c2b20');
  m.r(3, 7, 6, 5, kleid).r(3, 7, 1, 5, ton(kleid, 1.3)).r(8, 7, 1, 5, ton(kleid, 0.7)).r(3, 11, 6, 1, '#5f3626');
  if (art === 1) m.r(4, 8, 4, 3 + (frau ? 3 : 0), '#f4ead8').r(4, 8, 4, 1, '#d8c8a8'); else if (art === 2) m.r(5, 7, 2, 4, '#f4ead8').p(3, 7, '#6b4a3a').r(3, 8, 1, 3, '#6b4a3a').r(8, 7, 1, 4, '#4c3428').r(4, 7, 1, 4, '#8a6248').r(7, 7, 1, 4, '#8a6248'); else if (art === 3) m.p(3, 7, '#e0b070').p(4, 8, '#e0b070').p(5, 9, '#e0b070').p(6, 10, '#e0b070').r(6, 10, 3, 3, '#a5683a').r(6, 10, 3, 1, '#cf9257'); // Schürze, Weste oder Umhängetasche
  if (traegt) m.r(2, 3, 1, 5, kleid).r(9, 3, 1, 5, ton(kleid, 0.75)).p(2, 2, H).p(9, 2, H); else m.r(2, 8 + (u ? 0 : 0), 1, 3, ton(kleid, 0.85)).r(9, 8, 1, 3, ton(kleid, 0.7)).p(2, 11, H).p(9, 11, H);
  m.r(3, 3, 6, 4, H).p(8, 3, '#d99e74').p(8, 5, '#d99e74').p(links ? 4 : 5, 5, '#33222a').p(links ? 6 : 7, 5, '#33222a').p(links ? 3 : 4, 6, '#e8907a').p(links ? 7 : 8, 6, '#e8907a');
  m.r(3, 1, 6, 2, hut).r(3, 1, 6, 1, ton(hut, 1.25)); if (frau) m.r(links ? 9 : 2, 3, 1, 4, '#a5602c'); else m.p(links ? 8 : 3, 3, '#7a4a28'); const v = volk(kleid); if (v >= 0) { m.g.clearRect(0, 0, 12, 3); if (v !== 2) m.r(3, 3, 6, 1, H); tracht(m, v, kleid, hut, frau, links); }
  return m.rand().c;
});
export const hirschbild = (gold: boolean, schritt: number, links: boolean): HTMLCanvasElement => merke('r' + gold + schritt + links, () => {
  const m = new Maler(22, 20), a = gold ? '#ffd048' : '#b8784a', h = gold ? '#fff2a8' : '#dfa874', d = gold ? '#c98a22' : '#7a4a2c';
  m.r(4, 9, 11, 5, a).r(4, 9, 11, 1, h).r(4, 13, 11, 1, d).r(13, 6, 3, 5, a).r(14, 4, 5, 3, a).r(14, 4, 5, 1, h).p(17, 5, '#2a1b26').p(19, 5, d).p(3, 9, h).p(3, 10, '#fff');
  const l = schritt ? [4, 7, 11, 14] : [5, 6, 12, 13]; l.forEach((x, i) => m.r(x, 14, 1, 4, i % 2 ? d : a)); const g = gold ? '#fff7d0' : '#e9d9b8'; m.r(14, 1, 1, 3, g).r(17, 0, 1, 4, g).p(13, 1, g).p(12, 0, g).p(18, 1, g).p(19, 0, g).p(16, 1, g);
  m.rand(gold ? '#7a4a14' : RAND); if (links) { const c = leinwand(22, 20), q = c.getContext('2d')!; q.translate(22, 0); q.scale(-1, 1); q.drawImage(m.c, 0, 0); return c; } return m.c;
});
export const bootbild = (farbe: string, winter: boolean, links: boolean, bild: number): HTMLCanvasElement => merke('boot' + farbe + winter + links + bild, () => {
  const m = new Maler(26, 30); m.r(12, 2, 1, 20, '#7d4b2d');
  for (let y = 0; y < 15; y++) { const b = Math.round(3 + Math.sin((y / 14) * 3.1) * (5 + bild)); for (let x = 0; x < b; x++) m.p(13 + x, 4 + y, y % 5 === 4 ? farbe : x > b - 3 ? '#d8c8a8' : '#fff6e0'); }
  for (let y = 4; y < 19; y++) for (let x = 0; x < (y - 3) * 0.45; x++) m.p(11 - x, y, '#e6d8b8');
  for (let y = 0; y < 6; y++) { const e = y < 2 ? 0 : y - 1; m.r(2 + e, 20 + y, 22 - e * 2, 1, y === 0 ? '#e0a95c' : y === 2 ? farbe : y > 3 ? '#6f4229' : '#a5683a'); } if (winter) m.r(4, 19, 7, 1, '#fff').r(15, 19, 6, 1, '#fff');
  m.rand(); return links ? spiegle(m.c) : m.c;
});
const spiegle = (b: HTMLCanvasElement): HTMLCanvasElement => { const c = leinwand(b.width, b.height), q = c.getContext('2d')!; q.translate(b.width, 0); q.scale(-1, 1); q.drawImage(b, 0, 0); return c; };
/** Schaf, Kuh oder Huhn; schritt 2 heißt: frisst */
export const viehbild = (art: number, schritt: number, links: boolean): HTMLCanvasElement => merke('v' + art + schritt + links, () => {
  const f = schritt === 2 ? 2 : 0, u = schritt === 1 ? 1 : 0; let m: Maler;
  if (art === 0) { m = new Maler(17, 14); m.ball(7, 6, 5.5, 4, ['#ffffff', '#ece4d8', '#bfb4ae'], 0.7, 3).r(11, 3 + f, 4, 4, '#5a4a50').r(11, 3 + f, 3, 1, '#ffffff').p(13, 4 + f, '#fff'); for (const x of [4 + u, 9 - u]) m.r(x, 9, 1, 3, '#5a4a50'); }
  else if (art === 1) { m = new Maler(22, 17); m.r(3, 4, 12, 7, '#f4ece0').r(3, 4, 12, 1, '#ffffff').r(3, 10, 12, 1, '#c4b4a8').r(5, 4, 4, 4, '#8a5230').r(11, 6, 3, 4, '#8a5230').r(15, 3 + f, 5, 5, '#8a5230').r(18, 6 + f, 2, 2, '#f0b8a8').p(17, 4 + f, '#1a1016').p(15, 2 + f, '#fff2d0').p(18, 2 + f, '#fff2d0').r(2, 5, 1, 5, '#8a5230'); for (const x of [4 + u, 7 - u, 11 + u, 14 - u]) m.r(x, 11, 1, 4, '#c4b4a8'); }
  else { m = new Maler(11, 11); m.ball(4.5, 6, 3, 2.6, ['#ffffff', '#f4e4c8', '#c9a878']).r(6, 3 + f, 2, 3, '#ffffff').p(7, 2 + f, '#e8402f').p(8, 4 + f, '#f6a52a').p(7, 3 + f, '#33222a').p(3 + u, 9, '#e08a2a').p(6 - u, 9, '#e08a2a').p(1, 4, '#ffffff'); }
  m.rand(); return links ? spiegle(m.c) : m.c;
});
export const grenzbild = (farbe: string, winter: boolean): HTMLCanvasElement => merke('g' + farbe + winter, () => { const m = new Maler(9, 14), v = volk(farbe);
  if (v === 0) return m.r(2, 3, 5, 10, '#9a6236').r(2, 3, 1, 10, '#d9a066').r(6, 3, 1, 10, '#5f3823').r(3, 1, 3, 2, winter ? '#ffffff' : '#eec98a').r(2, 6, 5, 3, farbe).r(2, 11, 5, 1, '#5f3823').rand().c;
  if (v === 1) { for (let y = 2; y < 13; y++) m.r(2, y, 5, 1, ((y / 3) | 0) % 2 ? farbe : '#ffffff').p(6, y, '#7f9fb8'); return m.r(3, 1, 3, 2, winter ? '#ffffff' : '#ffe890').rand().c; }
  if (v === 2) return m.r(3, 5, 3, 8, '#a8703c').r(3, 5, 1, 8, '#d9a45c').ball(4.5, 4, 3.4, 3.6, winter ? ['#ffffff', '#ffffff', '#cbdcec'] : ['#ffe9a0', '#e8bc58', '#a8752c']).r(2, 7, 5, 1, '#e8503a').rand().c;
  if (v === 3) { for (let y = 1; y < 13; y++) { const b = y < 4 ? y : 3; m.r(4 - b + (y < 4 ? 1 : 0), y, b, 1, y < 9 ? '#d8b8ff' : '#8a849c').r(4 + (y < 4 ? 1 : 0), y, b, 1, y < 9 ? farbe : '#565068'); } return m.rand().c; }
  m.r(2, 2, 5, 11, '#e6dcc4').r(2, 2, 1, 11, '#fffbe8').r(6, 2, 1, 11, '#a89a8c').r(3, 1, 3, 1, winter ? '#fff' : '#fffbe8').r(2, 5, 5, 3, farbe).r(2, 5, 1, 3, ton(farbe, 1.3)).r(6, 5, 1, 3, ton(farbe, 0.7)); return m.rand().c; });
export const rolle = (): HTMLCanvasElement => merke('rolle', () => new Maler(15, 10).r(2, 3, 11, 5, '#f2e0b4').r(2, 3, 11, 1, '#fff6dc').r(2, 7, 11, 1, '#c8a870').r(1, 2, 2, 7, '#d8b880').r(12, 2, 2, 7, '#d8b880').r(7, 3, 2, 5, '#c8443a').rand().c);
export const ring = (): HTMLCanvasElement => merke('ring', () => new Maler(11, 12).r(3, 5, 5, 1, '#ffd048').r(2, 6, 1, 3, '#ffd048').r(8, 6, 1, 3, '#d89a2c').r(3, 9, 5, 1, '#d89a2c').r(4, 2, 3, 3, '#8fe0f0').p(4, 2, '#ffffff').rand().c);
export const truhe = (): HTMLCanvasElement => merke('truhe', () => { const m = new Maler(16, 14); m.r(2, 3, 12, 9, '#a5683a').r(2, 3, 12, 3, '#cf9257').r(2, 7, 12, 1, '#5f3626').r(7, 6, 2, 3, '#ffe07a').r(4, 3, 1, 9, '#eab12f').r(11, 3, 1, 9, '#eab12f'); return m.rand().c; });
export const zelt = (): HTMLCanvasElement => merke('zelt', () => { const m = new Maler(26, 24); for (let y = 0; y < 17; y++) { const b = Math.round((y / 16) * 11) + 1; for (let x = -b; x < b; x++) m.p(13 + x, 4 + y, x < -b * 0.2 ? '#8a7f86' : x < b * 0.5 ? '#665b68' : '#463c4c'); } m.r(11, 12, 4, 9, '#2a1b26').r(12, 0, 1, 6, '#7d4b2d').r(13, 1, 6, 4, '#33222a').p(15, 2, '#fff').p(17, 2, '#fff'); return m.rand().c; });
const deckung = new WeakMap<HTMLCanvasElement, Uint8ClampedArray>();
/** Ist das Bild an dieser Stelle gemalt oder durchsichtig? */
export function dicht(c: HTMLCanvasElement, x: number, y: number): boolean { if (x < 0 || y < 0 || x >= c.width || y >= c.height) return false; let d = deckung.get(c); if (!d) { d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data; deckung.set(c, d); } return d[(Math.floor(y) * c.width + Math.floor(x)) * 4 + 3]! > 100; }
export const dorfbild = (winter: boolean): HTMLCanvasElement => hausbild('haus', '#c24a34', winter);

/** Lichtkreis in Stufen, wie alles in Pixeln */
export const schein = (r: number, f: string): HTMLCanvasElement => merke('licht' + r + f, () => {
  const c = leinwand(r * 2, r * 2), g = c.getContext('2d')!, d = g.createImageData(r * 2, r * 2), [a, b, e] = hex(f);
  for (let y = 0; y < r * 2; y++) for (let x = 0; x < r * 2; x++) { const q = Math.hypot(x + 0.5 - r, (y + 0.5 - r) * 1.15) / r + ((x + y) % 2) * 0.05, k = q >= 1 ? 0 : Math.ceil((1 - q) * 6) / 6, i = (y * r * 2 + x) * 4; d.data[i] = a; d.data[i + 1] = b; d.data[i + 2] = e; d.data[i + 3] = 255 * k * k; }
  g.putImageData(d, 0, 0); return c;
});

export const perlbild = (): HTMLCanvasElement => merke('perle', () => new Maler(16, 16).ball(8, 8, 6, 6, ['#f8f0ff', '#dcd0f0', '#a896cc']).r(10, 10, 2, 1, '#ffd8e8').p(11, 9, '#ffd8e8').r(5, 4, 3, 2, '#ffffff').p(4, 6, '#ffffff').rand('#3c2c58').c);
/** Großes Schiff für weite Fahrten */
export const schiffbild = (farbe: string, links: boolean, bild: number): HTMLCanvasElement => merke('schiff' + farbe + links + bild, () => {
  const m = new Maler(46, 46); for (const [x, o, h, b] of [[15, 6, 24, 9], [29, 3, 27, 11]] as const) { m.r(x, o, 1, h + 4, '#7d4b2d'); for (const [y, k] of [[o + 2, 0.75], [o + 2 + (h >> 1), 1]] as const) for (let q = 0; q < (h >> 1) - 1; q++) { const w = Math.round((b + bild) * k * (0.75 + Math.sin((q / (h / 2)) * 3.1) * 0.25)); for (let p = -(w >> 1); p < w; p++) m.p(x + p, y + q, q === 4 ? farbe : p > w - 3 ? '#d8c8a8' : '#fff6e0'); } }
  m.r(29, 0, 1, 4, '#7d4b2d').r(23, bild, 6, 4, farbe).r(23, bild, 6, 1, ton(farbe, 1.35));
  for (let y = 0; y < 10; y++) { const e = Math.round(y * y * 0.07); m.r(3 + e, 33 + y, 40 - e * 2, 1, y === 0 ? '#e0a95c' : y === 4 ? farbe : y > 6 ? '#6f4229' : '#a5683a'); } m.r(3, 29, 9, 4, '#a5683a').r(3, 29, 9, 1, '#e0a95c').r(5, 31, 2, 1, '#ffd96a').r(9, 31, 2, 1, '#ffd96a').r(41, 31, 4, 1, '#7d4b2d'); for (let x = 12; x < 36; x += 6) m.r(x, 35, 2, 1, '#2a1b26');
  m.rand(); return links ? spiegle(m.c) : m.c;
});
export const fundbild = (id: string): HTMLCanvasElement => merke('fund' + id, () => {
  const m = new Maler(18, 18), G = '#f6be35', GL = '#fff1a0', GD = '#b8741f';
  switch (id) {
    case 'flasche': m.r(7, 2, 4, 3, '#b07a4a').r(7, 5, 4, 2, '#9fe0c8').r(5, 7, 8, 9, '#6fc4a8').r(5, 7, 2, 9, '#c4f4e4').r(8, 9, 3, 5, '#fff2d0').r(8, 10, 3, 1, '#c9a878'); break;
    case 'kompass': m.ball(9, 9, 6.5, 6.5, [GL, G, GD]).ball(9, 9, 4.5, 4.5, ['#fffbe8', '#fff2d0', '#e6d6b8']).r(9, 5, 1, 4, '#d8432f').r(8, 9, 1, 4, '#3f5f8f'); break;
    case 'muschel': for (let y = 0; y < 11; y++) { const b = Math.round(Math.sin(((y + 2) / 13) * 2.6) * 7); for (let x = -b; x < b; x++) m.p(9 + x, 3 + y, (x + 20) % 3 === 0 ? '#d8809a' : x < 0 ? '#ffd8e0' : '#f4a8bc'); } m.r(7, 14, 4, 2, '#d8809a'); break;
    case 'krone': m.r(3, 8, 12, 6, G).r(3, 8, 12, 1, GL).r(3, 13, 12, 1, GD).r(3, 4, 2, 4, G).r(8, 3, 2, 5, G).r(13, 4, 2, 4, G).r(5, 10, 2, 2, '#3f9fd0').r(8, 10, 2, 2, '#d8432f').r(11, 10, 2, 2, '#3f9fd0'); break;
    case 'anker': m.r(8, 5, 2, 10, '#8fa4bd').r(5, 6, 8, 2, '#8fa4bd').r(7, 2, 4, 3, '#cfe0ee').r(8, 3, 2, 1, '#566783').r(3, 11, 2, 3, '#8fa4bd').r(13, 11, 2, 3, '#566783').r(4, 13, 10, 2, '#566783').r(8, 5, 1, 9, '#cfe0ee'); break;
    case 'glocke': m.r(8, 2, 2, 2, GD).r(6, 4, 6, 3, G).r(5, 7, 8, 5, G).r(3, 12, 12, 2, GD).r(6, 4, 2, 8, GL).r(8, 14, 2, 2, '#7d4b2d').r(11, 7, 2, 5, '#6fa890'); break;
    case 'stern': for (const [y, a, b] of [[2, 8, 2], [3, 8, 2], [4, 7, 4], [5, 7, 4], [6, 2, 14], [7, 3, 12], [8, 4, 10], [9, 5, 8], [10, 5, 8], [11, 4, 10], [12, 4, 4], [12, 10, 4], [13, 3, 3], [13, 12, 3]] as const) m.r(a, y, b, 1, y < 7 ? '#ffffff' : y < 11 ? '#c4f0ff' : '#7fc4f0'); break;
    case 'schluessel': m.ball(6, 6, 3.6, 3.6, ['#e0a070', '#b0683c', '#7a4428']).r(5, 5, 2, 2, '#2a1b26'); for (let i = 0; i < 7; i++) m.r(8 + i, 8 + i, 2, 2, '#b0683c'); m.r(13, 11, 3, 2, '#7a4428').r(10, 13, 2, 2, '#7a4428'); break;
    case 'fernrohr': for (let i = 0; i < 12; i++) { const h = i < 4 ? 3 : i < 8 ? 4 : 6; m.r(3 + i, 12 - i * 0.6 - h / 2, 1, h, i === 4 || i === 8 || i === 11 ? G : i % 2 ? '#8a5230' : '#a5683a'); } break;
    case 'ei': m.ball(9, 9.5, 5, 6.5, ['#ffffff', '#c8ecd8', '#7fb8a0']).r(7, 6, 2, 2, '#4f8a74').r(11, 9, 2, 2, '#4f8a74').r(6, 11, 2, 1, '#4f8a74').r(9, 13, 2, 1, '#4f8a74'); break;
    case 'maske': m.ball(9, 9, 6, 7, ['#fffbe8', '#f0dcb8', '#b89878']).r(5, 6, 3, 2, '#2a1b26').r(10, 6, 3, 2, '#2a1b26').r(5, 11, 8, 1, '#d8432f').r(6, 12, 6, 2, '#8f2626').r(4, 10, 1, 1, '#d8432f').r(13, 10, 1, 1, '#d8432f'); break;
    default: m.r(4, 2, 10, 2, '#a5683a').r(4, 14, 10, 2, '#a5683a'); for (let y = 0; y < 10; y++) { const b = 1 + Math.abs(y - 4.5) * 0.75; m.r(9 - b, 4 + y, b * 2, 1, y < 3 || y === 7 ? G : '#cfeef4'); } m.r(8, 6, 1, 5, GL);
  }
  return m.rand().c;
});
