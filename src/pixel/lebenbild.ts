// Kleinkram, Dorfleute und Tiere, die das Dorf bewohnt aussehen lassen. Jedes Bild wird einmal gemalt und dann gemerkt
import { Maler, leinwand, ton } from './bilder.ts';
import type { Zeit } from './bilder.ts';
import { vorrat } from './maler.ts';
import { zufall } from './karte.ts';
import { erdton } from './wege.ts';

type M = Maler; type Bild = HTMLCanvasElement;
const H = '#c98a4a', B = '#94603f', D = '#5f3626', HH = '#e6b878', ST = ['#e4e0d4', '#b0aaa4', '#77727e'], SCHNEE = '#ffffff';
const da = new Map<string, Bild>(); const merke = (k: string, f: () => Bild): Bild => { let c = da.get(k); if (!c) da.set(k, (c = f())); return c; };
const leute = vorrat(700);
const spiegle = (b: Bild): Bild => { const c = leinwand(b.width, b.height), q = c.getContext('2d')!; q.translate(b.width, 0); q.scale(-1, 1); q.drawImage(b, 0, 0); return c; };
const strich = (m: M, x: number, y: number, u: number, v: number, f: string): void => { const n = Math.max(Math.abs(u - x), Math.abs(v - y)) || 1; for (let i = 0; i <= n; i++) m.p(Math.round(x + ((u - x) * i) / n), Math.round(y + ((v - y) * i) / n), f); };
/** Schatten unten, dann das Bild; im Winter liegt auf jeder Spalte etwas Schnee */
function fertig(m: M, winter: boolean, breit = 0.45): Bild {
  m.rand().zu(); if (winter) { const d = m.g.getImageData(0, 0, m.b, m.h).data; for (let x = 1; x < m.b - 1; x++) for (let y = 1; y < m.h * 0.8; y++) if (d[(y * m.b + x) * 4 + 3]! > 100) { m.r(x, y, 1, 1 + (zufall(x, m.b) > 0.45 ? 1 : 0), SCHNEE); break; } }
  const c = leinwand(m.b, m.h + 2), g = c.getContext('2d')!, r = Math.round(m.b * breit), x = m.b >> 1; g.fillStyle = '#1a203040'; g.fillRect(x - r + 1, m.h - 3, r * 2 - 1, 4); g.fillRect(x - r, m.h - 2, r * 2 + 1, 2); g.drawImage(m.c, 0, 0); return c;
}
const haufen = (f: string[]) => (m: M): void => { for (const [x, y, r] of [[3.5, 10, 2.8], [8, 10.4, 3], [12.5, 10, 2.8], [5.6, 6.8, 2.8], [10.2, 6.8, 2.8], [8, 3.8, 2.6]] as const) m.ball(x, y, r, r, [f[2]!, f[2]!, f[2]!]).ball(x - 0.4, y - 0.5, r - 0.7, r - 0.8, f, 0.5, x | 0); };
const fass = (m: M, x: number, y: number): void => { m.r(x, y + 1, 8, 7, '#a5683a').r(x + 1, y, 6, 9, '#a5683a').r(x + 1, y, 2, 9, '#cf9257').r(x + 6, y + 1, 1, 7, '#6f4229').r(x, y + 2, 8, 1, '#5b6076').r(x, y + 6, 8, 1, '#5b6076').r(x + 1, y, 6, 1, '#7a4a28'); };
const kiste = (m: M, x: number, y: number): void => { m.r(x, y, 9, 8, H).r(x, y, 9, 1, HH).r(x, y + 3, 9, 1, B).r(x, y + 7, 9, 1, D).r(x + 1, y + 1, 1, 6, D).r(x + 7, y + 1, 1, 6, D); };
const sack = (m: M, x: number, y: number, f = '#e8d8b0'): void => { m.ball(x + 4, y + 6, 4, 4, [ton(f, 1.4), f, ton(f, 0.7)]).r(x + 2, y, 4, 2, f).r(x + 2, y + 2, 4, 1, D); };
/** b breit, h hoch, der Fuß steht unten in der Mitte */
const KRAM: Record<string, [number, number, (m: M, zeit: Zeit) => void]> = {
  fass: [10, 11, (m) => fass(m, 1, 1)], kiste: [11, 10, (m) => kiste(m, 1, 1)], kisten: [14, 18, (m) => { kiste(m, 1, 9); kiste(m, 4, 9); kiste(m, 2, 1); }],
  sack: [10, 12, (m) => sack(m, 1, 1)], saecke: [17, 15, (m) => { sack(m, 5, 1); sack(m, 1, 4); sack(m, 8, 4, '#f4ead0'); m.r(11, 9, 3, 1, '#c8a870').r(4, 9, 2, 1, '#c8a870'); }],
  stapel: [17, 14, (m) => { for (const [x, y] of [[1, 9], [6, 9], [11, 9], [3, 5], [8, 5], [6, 1]] as const) m.r(x, y, 5, 4, '#5f3626').r(x + 1, y, 3, 4, '#d8a864').r(x, y + 1, 5, 2, '#d8a864').r(x + 1, y + 1, 2, 1, '#f2d49a').r(x + 2, y + 2, 1, 1, '#a87038').p(x, y, '#a5683a'); }],
  klotz: [12, 13, (m) => { m.r(2, 6, 8, 6, '#8a5230').r(2, 6, 2, 6, '#b0743f').r(1, 5, 10, 3, '#eec98a').r(4, 6, 4, 1, '#c99350'); }],
  spaene: [18, 6, (m) => { for (let i = 0; i < 16; i++) m.r(1 + zufall(i, 1) * 15, 1 + zufall(i, 2) * 4, 2, 1, i % 2 ? '#f2d49a' : '#d8a864'); }],
  bretter: [19, 12, (m) => { for (let i = 0; i < 4; i++) m.r(1 + (i % 2), 9 - i * 2, 16, 2, i % 2 ? '#f0c880' : '#dba75a').r(1 + (i % 2), 10 - i * 2, 16, 1, '#a87038'); m.r(3, 11, 2, 1, D).r(14, 11, 2, 1, D); }],
  quader: [17, 14, (m) => { for (const [x, y] of [[1, 8], [9, 8], [4, 2]] as const) m.r(x, y, 7, 5, ST[1]!).r(x, y, 7, 2, ST[0]!).r(x, y + 4, 7, 1, ST[2]!).r(x + 6, y, 1, 5, ST[2]!); }],
  schubkarre: [18, 13, (m) => { m.r(5, 3, 10, 5, H).r(5, 3, 10, 1, HH).r(6, 7, 8, 1, B).r(1, 6, 5, 1, D).r(6, 8, 1, 4, D).ball(14.5, 10, 2.6, 2.6, ['#8a8f9e', '#5b6076', '#3a3a4a']).ball(10, 3, 4, 2, ST, 0.4, 2); }],
  eimer: [9, 9, (m) => { m.r(1, 3, 7, 5, '#a5683a').r(1, 3, 2, 5, '#cf9257').r(1, 5, 7, 1, '#5b6076').r(2, 3, 5, 1, '#6fc8f0').r(1, 1, 1, 2, '#8a8f9e').r(7, 1, 1, 2, '#8a8f9e').r(2, 0, 5, 1, '#8a8f9e'); }],
  topf: [10, 13, (m, z) => { m.r(2, 8, 6, 4, '#c8643c').r(1, 7, 8, 2, '#e08458').ball(5, 5, 3.6, 3, z === 2 ? ['#e8c050', '#c08030', '#7a4a20'] : ['#a8dc50', '#62ac3c', '#2f6e38']); if (z < 2) m.p(3, 3, '#ff7a9a').p(6, 4, '#ffe05a').p(5, 2, '#ffffff').p(7, 6, '#ff7a9a').p(4, 6, '#ffe05a'); }],
  brennholz: [19, 15, (m) => { m.r(1, 2, 1, 12, D).r(17, 2, 1, 12, D).r(1, 1, 17, 1, B); for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) m.r(2 + i * 3, 3 + j * 4 - (i % 2 ? 0 : 0), 3, 3, '#c99350').p(3 + i * 3, 4 + j * 4, '#f2d49a').p(2 + i * 3, 3 + j * 4, '#8a5230'); }],
  korb: [11, 11, (m, z) => { m.ball(5.5, 7, 4.5, 3.4, ['#e8c080', '#c08a48', '#7a4a28']).r(2, 6, 7, 1, '#7a4a28'); for (const [x, y] of [[2, 4], [5, 3], [7, 4], [4, 5]] as const) m.r(x, y, 2, 2, z === 2 ? '#ff9a3c' : '#f04a4a').p(x, y, '#ffb0a0'); }],
  brote: [14, 12, (m) => { m.r(1, 6, 12, 5, H).r(1, 6, 12, 1, HH).r(1, 10, 12, 1, D); for (let i = 0; i < 3; i++) m.ball(3.5 + i * 3.5, 5, 2.4, 2, ['#f8d48e', '#d48a3e', '#8a5230']); }],
  heu: [17, 14, (m) => { m.ball(8.5, 8, 7, 5.5, ['#ffe58a', '#e5b03c', '#a8762c'], 0.9, 5).r(3, 8, 11, 1, '#b98a30'); strich(m, 13, 1, 10, 9, B); }],
  kanne: [9, 12, (m) => { m.r(2, 4, 5, 7, '#b8c4d4').r(2, 4, 1, 7, '#f0f6fc').r(6, 4, 1, 7, '#7c8aa0').r(3, 2, 3, 2, '#b8c4d4').r(2, 1, 5, 1, '#e0e8f0'); }],
  trog: [18, 9, (m, z) => { m.r(1, 3, 16, 5, B).r(1, 3, 16, 1, HH).r(1, 7, 16, 1, D).r(2, 4, 14, 1, z === 3 ? '#d4ecf8' : '#6fc8f0').p(5, 4, '#ffffff'); }],
  netz: [21, 17, (m) => { m.r(1, 1, 1, 15, B).r(19, 1, 1, 15, B).r(1, 2, 19, 1, H); for (let y = 0; y < 9; y++) for (let x = 0; x < 17; x++) if ((x + y) % 4 === 0 || (x - y + 40) % 4 === 0) if (y < 8 - Math.abs(x - 8) * 0.35) m.p(2 + x, 3 + y, '#f0e4c4'); m.r(6, 10, 2, 2, '#e8503a').r(12, 9, 2, 2, '#e8503a'); }],
  fische: [13, 11, (m) => { kiste(m, 2, 3); for (let i = 0; i < 3; i++) m.r(3 + i * 2, 1 + (i % 2), 3, 2, '#8fc4dc').p(3 + i * 2, 1 + (i % 2), '#ffffff'); }],
  kohle: [17, 15, haufen(['#7a7a96', '#3c3c50', '#20202e'])], erz: [17, 15, haufen(['#ffc07a', '#c4743c', '#7a4028'])], gold: [17, 15, haufen(['#fff1a0', '#ffc62e', '#b0701a'])], lehm: [17, 15, haufen(['#e8a478', '#b8704a', '#7a4428'])],
  amboss: [15, 14, (m) => { m.r(3, 8, 8, 5, '#8a5230').r(3, 8, 2, 5, '#b0743f').r(2, 3, 11, 3, '#8a96ac').r(2, 3, 11, 1, '#dce6f2').r(12, 3, 2, 1, '#dce6f2').r(5, 6, 5, 2, '#5b6076'); }],
  ziegel: [17, 13, (m) => { for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) m.r(1 + i * 5 + (j % 2), 9 - j * 3, 4, 3, '#d0583a').r(1 + i * 5 + (j % 2), 9 - j * 3, 4, 1, '#f59a70'); }],
  waffen: [18, 19, (m) => { m.r(1, 8, 16, 1, B).r(1, 15, 16, 1, D).r(1, 8, 1, 10, D).r(16, 8, 1, 10, D); for (const x of [4, 8]) m.r(x, 3, 1, 14, HH).r(x - 1, 1, 3, 3, '#dce6f2'); m.ball(13, 12, 3, 3.6, ['#ff8a70', '#c8402f', '#7a2020']).p(13, 12, '#ffd048'); }],
  puppe: [15, 21, (m) => { m.r(7, 10, 2, 10, B).r(1, 9, 13, 2, H).ball(7.5, 11, 4, 4.5, ['#ffe58a', '#e0b050', '#a8762c'], 0.6, 2).ball(7.5, 4.5, 3, 3, ['#fff0c0', '#e8c878', '#b08840']).r(4, 10, 7, 1, '#c8402f'); }],
  wolle: [13, 11, (m) => { m.ball(6.5, 7, 5, 3, ['#e8c080', '#c08a48', '#7a4a28']).ball(4, 4, 2.6, 2.4, ['#ffffff', '#f0e8dc', '#c8bcb0']).ball(8, 4, 2.8, 2.6, ['#ffffff', '#f0e8dc', '#c8bcb0']); }],
  tuch: [17, 14, (m) => { [['#d9487a', 1], ['#f6be35', 6], ['#3f8fc8', 11]].forEach(([f, x], i) => m.r(+x!, 3 + (i % 2) * 2, 5, 9 - (i % 2) * 2, f as string).r(+x!, 3 + (i % 2) * 2, 1, 9 - (i % 2) * 2, ton(f as string, 1.4)).r(+x! + 1, 2 + (i % 2) * 2, 3, 2, ton(f as string, 0.7))); }],
  flaschen: [14, 11, (m) => { m.r(1, 7, 12, 3, H).r(1, 9, 12, 1, D); for (const [x, f] of [[2, '#8fe0e0'], [6, '#ff9fc0'], [10, '#c8ee74']] as const) m.r(x, 3, 3, 5, f).r(x + 1, 1, 1, 2, f).p(x, 3, '#ffffff'); }],
  kristall: [13, 15, (m) => { for (const [x, y, h] of [[2, 6, 8], [5, 2, 12], [9, 7, 7]] as const) m.r(x, y, 3, h, '#a87af0').r(x, y, 1, h, '#ecd8ff').r(x + 2, y + 1, 1, h - 1, '#5a34a0').p(x + 1, y - 1, '#ffffff'); }],
  fell: [19, 18, (m) => { m.r(1, 1, 1, 16, B).r(17, 1, 1, 16, B).r(1, 2, 17, 1, H).r(4, 4, 11, 9, '#b87a4a').r(5, 3, 9, 11, '#b87a4a').r(6, 5, 7, 7, '#e0b078'); }],
  seil: [13, 9, (m) => { m.ball(6.5, 5, 5, 3, ['#f0dcb0', '#c8a468', '#8a6a3c']).ball(6.5, 4.5, 2.6, 1.3, [D, D, D]).r(2, 6, 9, 1, '#8a6a3c'); }],
  bank: [21, 12, (m) => { m.r(1, 2, 19, 2, HH).r(1, 4, 19, 1, B).r(1, 6, 19, 2, H).r(1, 8, 19, 1, D).r(3, 9, 2, 2, D).r(16, 9, 2, 2, D); }],
  kuerbis: [14, 10, (m) => { m.ball(5, 6, 4, 3.2, ['#ffb858', '#f0852c', '#a84c18']).ball(10, 7, 3, 2.4, ['#ffc870', '#f0983c', '#a85a18']).r(5, 1, 1, 2, '#4f8a34').r(10, 4, 1, 1, '#4f8a34').r(4, 4, 1, 4, '#d06a20'); }],
  schneemann: [16, 22, (m) => { const w = ['#ffffff', '#eef4fb', '#b8cce0']; m.ball(8, 16, 6, 5, w).ball(8, 9, 4.4, 4, w).r(4, 5, 8, 1, '#33222a').r(5, 1, 6, 4, '#33222a').r(5, 4, 6, 1, '#d8432f').p(6, 8, '#2a1b26').p(9, 8, '#2a1b26').r(8, 9, 4, 1, '#ff8a2f').p(8, 14, '#2a1b26').p(8, 17, '#2a1b26'); strich(m, 2, 10, 4, 14, D); strich(m, 14, 10, 12, 14, D); m.r(4, 12, 8, 1, '#d8432f').r(10, 12, 2, 4, '#d8432f'); }],
  laterne: [11, 27, (m) => { m.r(5, 9, 1, 16, '#6f4229').r(4, 9, 1, 16, H).r(3, 24, 5, 1, D).r(2, 3, 7, 7, '#4a4a5e').r(3, 4, 5, 5, '#ffd95c').r(4, 5, 2, 2, '#fffbe0').r(3, 1, 5, 2, '#4a4a5e').p(5, 0, '#7a7a92'); }],
  ei: [7, 8, (m) => { m.ball(3.5, 4, 2.4, 3, ['#ffffff', '#ffe49a', '#d8a030']); }],
};
/** Ein kleines Ding, im Winter verschneit */
export const kram = (id: string, zeit: Zeit): Bild => merke('k' + id + zeit, () => { const [b, h, f] = KRAM[id]!, m = new Maler(b, h); f(m, zeit); if (id === 'spaene') return m.c; return fertig(m, zeit === 3 && id !== 'schneemann' && id !== 'ei'); });

// ---------- Größere Ecken ----------
const zaun = (m: M, x: number, y: number, b: number): void => { m.r(x, y + 3, b, 1, H).r(x, y + 6, b, 1, B); for (let i = 0; i < b; i += 5) m.r(x + i, y + 1, 2, 8, H).r(x + i, y + 1, 1, 8, HH).p(x + i + 1, y + 1, B); };
const pfosten = (m: M, x: number, y: number, h: number): void => { m.r(x, y, 1, h, H); for (let j = 4; j < h; j += 6) m.r(x, y + j - 4, 2, 5, B).r(x, y + j - 4, 1, 5, HH); };
/** Gemüsebeet hinter niedrigem Zaun: im Frühling Keime, im Sommer Kohl und Rüben, im Herbst Kürbisse, im Winter Schnee */
const beet = (m: M, z: Zeit, saat: number): void => {
  m.r(3, 6, 44, 24, '#7a5236'); for (let j = 0; j < 3; j++) { m.r(4, 9 + j * 7, 42, 5, '#5f3e2a').r(4, 9 + j * 7, 42, 1, '#8f6444');
    for (let i = 0; i < 6; i++) { const x = 6 + i * 7, y = 8 + j * 7, a = (j + saat) % 3; if (z === 3) { if ((i + j) % 3) m.r(x, y + 2, 4, 2, SCHNEE); } else if (z === 0) m.r(x + 1, y, 1, 3, '#7ac84a').p(x, y, '#a8e060').p(x + 2, y, '#a8e060'); else if (z === 2 && a === 0) m.ball(x + 2, y + 2, 2.6, 2, ['#ffb858', '#f0852c', '#a84c18']); else if (a === 1) m.r(x + 1, y - 3, 1, 5, '#4f9a3a').p(x, y - 2, '#8ad45a').p(x + 2, y - 3, '#8ad45a').r(x, y + 1, 3, 2, z === 2 ? '#c8a040' : '#ff8a3c'); else m.ball(x + 2, y + 1, 2.8, 2.4, a ? ['#e8a0d8', '#a85ab0', '#5f3070'] : ['#d4f088', '#8ac84a', '#4f8a34']); } }
  if (z === 3) for (let i = 0; i < 40; i++) m.r(3 + zufall(i, 4) * 42, 6 + zufall(i, 5) * 23, 3, 1, '#eef4fb'); zaun(m, 1, 0, 48); pfosten(m, 1, 4, 24); pfosten(m, 47, 4, 24); zaun(m, 1, 25, 15); zaun(m, 31, 25, 18);
};
const huehner = (m: M): void => { m.r(3, 11, 1, 10, D).r(18, 11, 1, 10, D).r(2, 8, 18, 9, '#b87a45').r(2, 8, 18, 1, HH).r(2, 12, 18, 1, B).r(2, 16, 18, 1, D).r(6, 10, 5, 6, '#2a1b26').r(14, 10, 3, 3, '#ffe9a8'); for (let i = 0; i < 6; i++) m.r(9 - i * 1.7, 1 + i, 4 + i * 3.4, 1, i % 2 ? '#c24a34' : '#e06a4c'); m.r(0, 7, 22, 1, '#8a2a28'); strich(m, 8, 16, 3, 21, HH); strich(m, 9, 16, 4, 21, B); };
const stand = (m: M, z: Zeit, saat: number): void => {
  const f = ['#d8483a', '#3f8fc8', '#4f9e3a', '#e09a2a'][saat % 4]!; m.r(2, 4, 1, 29, D).r(29, 4, 1, 29, D).r(3, 24, 26, 9, B).r(3, 24, 26, 2, HH).r(3, 28, 26, 1, D).r(3, 32, 26, 1, D);
  for (let i = 0; i < 7; i++) { const c = i % 2 ? '#fff3dc' : f; m.r(2 + i * 4, 2, 4, 9, c).r(2 + i * 4, 11, 4, 1, ton(c, 0.75)).r(3 + i * 4, 12, 2, 1, ton(c, 0.8)); } m.r(2, 2, 28, 1, '#ffffff');
  const w = z === 2 ? ['#f0852c', '#c8402f', '#e8c050'] : z === 0 ? ['#ff9fc0', '#ffe05a', '#ffffff'] : ['#f04a4a', '#ffd048', '#8ac84a']; for (let i = 0; i < 9; i++) m.r(4 + i * 3 - (i % 3 === 2 ? 1 : 0), 22 + (i % 2), 2, 2, w[(i / 3) | 0]!).p(4 + i * 3 - (i % 3 === 2 ? 1 : 0), 22 + (i % 2), '#ffffff');
};
const karren = (m: M, z: Zeit, saat: number): void => { strich(m, 1, 17, 8, 12, D); strich(m, 1, 18, 8, 13, H); if (z !== 3 && saat % 2) m.ball(17, 8, 9, 5.5, ['#ffe58a', '#e5b03c', '#a8762c'], 0.9, 5); else { fass(m, 10, 2); fass(m, 18, 2); } m.r(7, 10, 21, 5, H).r(7, 10, 21, 1, HH).r(7, 12, 21, 1, B).r(7, 14, 21, 1, D).ball(13, 17, 4.4, 4.4, [HH, B, D]).ball(13, 17, 2.4, 2.4, ['#7a5236', '#7a5236', '#5f3e2a']).ball(23, 17, 4.4, 4.4, [HH, B, D]).ball(23, 17, 2.4, 2.4, ['#7a5236', '#7a5236', '#5f3e2a']).r(13, 13, 1, 8, HH).r(9, 17, 8, 1, HH).r(23, 13, 1, 8, HH).r(19, 17, 8, 1, HH); };
const feuer = (m: M): void => { m.ball(16.5, 10.5, 12, 6, ['#4a3a3a', '#33222a', '#33222a']); for (let i = 0; i < 12; i++) { const w = (i / 12) * 6.283, x = 15 + Math.cos(w) * 12.5, y = 9 + Math.sin(w) * 6.4; m.r(x, y, 4, 3, ST[1]!).r(x, y, 4, 1, ST[0]!).r(x, y + 2, 4, 1, ST[2]!); } for (const d of [0, 1]) { strich(m, 10, 14 - d, 22, 8 - d, d ? HH : B); strich(m, 10, 9 - d, 22, 14 - d, d ? H : D); } };
const stamm = (m: M): void => { m.r(1, 2, 14, 5, '#8a5230').r(1, 2, 14, 2, '#b0743f').r(1, 2, 3, 5, '#eec98a').r(2, 3, 1, 3, '#b98448').r(1, 6, 14, 1, D); };
const pferch = (m: M, z: Zeit): void => { m.ball(24, 18, 17, 9, z === 3 ? ['#e0d8d0', '#c4b6aa', '#a89a90'] : ['#a87850', '#8a5c3c', '#6b4430'], 0.4, 2).ball(17, 21, 7, 3.4, z === 3 ? ['#e8f6fc', '#c4e4f2', '#acd6ea'] : ['#7a4e34', '#6a4230', '#5a3626']); zaun(m, 1, 0, 48); pfosten(m, 1, 4, 24); pfosten(m, 47, 4, 24); zaun(m, 1, 25, 48); };
/** Wäsche in drei Bildern: 0 und 1 wehen, 2 ist bei Regen abgenommen */
const waesche = (m: M, t: number, saat: number): void => {
  m.r(1, 2, 2, 20, B).r(1, 2, 1, 20, HH).r(43, 2, 2, 20, B).r(43, 2, 1, 20, HH); for (let x = 3; x < 43; x++) m.p(x, 4 + Math.round(Math.sin(((x - 3) / 40) * 3.14) * 1.4), '#fff2d0'); if (t === 2) return;
  const F = ['#7ab8e8', '#f4ead8', '#e8705a', '#f6c84a', '#8ac07a', '#ffffff', '#c88ad8']; let x = 5; for (let i = 0; x < 38; i++) { const f = F[(i * 3 + saat) % 7]!, a = (i + saat) % 3, u = (t + i) % 2; if (a === 0) { m.r(x, 5, 9, 8 + u, f).r(x + 6 + u, 5, 2, 8 + u, ton(f, 0.8)); x += 11; } else if (a === 1) { m.r(x, 5, 7, 3, f).r(x + 1, 8, 5, 3 + u, f).r(x + 5, 6, 1, 5 + u, ton(f, 0.75)); x += 9; } else { m.r(x, 5, 5, 2, f).r(x, 7, 2, 6 - u, f).r(x + 3, 7, 2, 5 + u, ton(f, 0.8)); x += 7; } m.p(x - 3, 4, D); }
};
const pferdchen = (m: M): void => { m.r(3, 14, 14, 1, D).r(2, 13, 2, 1, D).r(16, 13, 2, 1, D).r(5, 9, 9, 3, H).r(5, 9, 9, 1, HH).r(12, 4, 3, 6, H).r(13, 4, 5, 3, H).p(16, 5, '#2a1b26').r(11, 3, 2, 5, '#c8402f').r(6, 12, 1, 2, B).r(12, 12, 1, 2, B).r(3, 8, 2, 4, '#c8402f'); };
const ECKE: Record<string, [number, number, (m: M, z: Zeit, n: number) => void]> = { beet: [50, 36, beet], huehner: [23, 24, huehner], stand: [32, 35, stand], karren: [30, 24, karren], feuer: [33, 20, feuer], stamm: [17, 9, stamm], pferch: [50, 36, pferch], waesche: [46, 24, (m, _, n) => waesche(m, n % 3, (n / 3) | 0)], pferdchen: [20, 16, pferdchen] };
export const ecke = (id: string, zeit: Zeit, n = 0): Bild => merke('e' + id + zeit + '.' + n, () => { const [b, h, f] = ECKE[id]!, m = new Maler(b, h); f(m, zeit, n); return fertig(m, zeit === 3 && id !== 'beet' && id !== 'feuer', id === 'beet' || id === 'pferch' ? 0.48 : 0.42); });
/** Festgetretene Erde, damit die Dinge nicht auf dem Rasen schweben. Der Rand zerfällt in Körner */
export const erde = (b: number, h: number, winter: boolean, art: number, insel = ''): Bild => merke('erde' + b + '.' + h + winter + art + insel, () => {
  const [rand, dunkel, mittel, hell] = erdton(insel, winter) as [string, string, string, string];
  const m = new Maler(b, h); for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) { const q = Math.hypot((x + 0.5 - b / 2) / (b / 2), (y + 0.5 - h / 2) / (h / 2)) + (zufall(x >> 1, y >> 1, art) - 0.5) * 0.45 + (zufall(x, y, art + 9) - 0.5) * 0.25; if (q > 0.86) continue; const z = zufall(x, y, art + 3); m.p(x, y, q > 0.72 ? rand : winter ? (z > 0.8 ? hell : mittel) : z > 0.9 ? dunkel : z < 0.12 ? hell : mittel); } return m.c;
});

// ---------- Leute ----------
/** kopf: 0 Haar, 1 Kopftuch, 2 Strohhut, 3 Mütze, 4 Glatze mit Bart, 5 Zöpfe */
export interface Aussehen { kleid: string; tuch: string; kopf: number; haar: string; haut: string; rock: boolean; kind: boolean }
const KLEID = ['#4f7fb8', '#5f9e4a', '#d8a03c', '#8a5aa8', '#3f9a94', '#c8643c', '#e0d0a8', '#a84a5a'], TUCH = ['#f4ead8', '#ffd95c', '#e8705a', '#8ac0e0', '#c8ee94'], HAAR = ['#7a4a28', '#c98a3c', '#3a2828', '#a5442c', '#d8d0c8'], HAUT = ['#f4c79a', '#e8b48a', '#c08458', '#8f5f40'];
export const aussehen = (n: number, kind = false): Aussehen => { const z = (i: number): number => zufall(n, i, 611), rock = z(1) < 0.5; return { kleid: KLEID[(z(2) * 8) | 0]!, tuch: TUCH[(z(3) * 5) | 0]!, kopf: kind ? (rock ? 5 : 0) : rock ? [1, 0, 1, 2][(z(4) * 4) | 0]! : [0, 2, 3, 4, 3][(z(4) * 5) | 0]!, haar: HAAR[(z(5) * (kind ? 4 : 5)) | 0]!, haut: HAUT[(z(6) * 4) | 0]!, rock, kind }; };
export type Haltung = 'steh' | 'geh' | 'geh2' | 'hoch' | 'runter' | 'sitz' | 'wink' | 'feg' | 'feg2' | 'reck';
const kopf = (m: M, a: Aussehen, x: number, y: number): void => {
  const s = ton(a.haut, 0.82); m.r(x, y, 6, 4, a.haut).r(x, y, 1, 4, s).p(x + 3, y + 2, '#33222a').p(x + 5, y + 2, '#33222a').p(x + 4, y + 3, ton(a.haut, 0.9)).p(x + 2, y + 3, '#e8907a');
  if (a.kopf === 0 || a.kopf === 5) { m.r(x, y - 2, 6, 2, a.haar).r(x, y - 2, 5, 1, ton(a.haar, 1.25)).r(x, y, 1, 2, a.haar).p(x + 5, y, a.haar); if (a.kopf === 5) m.r(x - 2, y, 2, 3, a.haar).p(x - 2, y + 2, a.tuch); else if (a.rock) m.r(x - 1, y, 2, 5, a.haar); }
  else if (a.kopf === 1) m.r(x, y - 2, 6, 2, a.tuch).r(x, y - 2, 5, 1, ton(a.tuch, 1.4)).r(x - 1, y - 1, 2, 4, a.tuch).r(x - 2, y + 2, 2, 1, ton(a.tuch, 0.8)).p(x + 4, y, a.haar);
  else if (a.kopf === 2) m.r(x + 1, y - 3, 4, 2, '#f0c860').r(x + 1, y - 2, 4, 1, a.kleid).r(x - 2, y - 1, 10, 1, '#ffe08a').r(x - 1, y, 8, 1, '#c8943c');
  else if (a.kopf === 3) m.r(x, y - 2, 6, 2, a.tuch).r(x + 1, y - 3, 3, 1, ton(a.tuch, 1.2)).r(x, y - 1, 7, 1, ton(a.tuch, 0.7)).r(x, y, 1, 2, a.haar);
  else m.r(x, y - 1, 5, 1, a.haut).r(x + 1, y + 3, 5, 2, a.haar).p(x + 5, y + 2, '#33222a').r(x, y, 1, 3, a.haar);
};
/** Ein Mensch, 24 breit und 24 hoch, der Fuß steht bei (11, 22). ding: was er in den Händen hat */
export const mensch = (a: Aussehen, schluessel: string, h: Haltung, ding: string, links: boolean): Bild => leute('m' + schluessel + h + ding + links, () => {
  const m = new Maler(24, 24), k = a.kleid, d = ton(k, 0.72), e = ton(k, 1.3), s = '#4c2b20', X = 8, sitzt = h === 'sitz', kl = a.kind ? 3 : 0, Y = 12 + kl + (sitzt ? 2 : 0) - (h === 'hoch' || h === 'reck' ? 0 : h === 'runter' ? -1 : 0), v = h === 'runter' ? 2 : h === 'feg' || h === 'feg2' ? 1 : 0;
  const L = 22 - (Y + 5) - 1, u = h === 'geh' ? 1 : h === 'geh2' ? 2 : 0; // Beine
  if (sitzt) m.r(X + 1, Y + 5, 7, 2, a.rock ? d : '#5a4636').r(X + 6, Y + 6, 2, 3, a.rock ? d : '#5a4636').r(X + 6, Y + 8, 3, 1, s);
  else if (a.rock) m.r(X - (kl ? 0 : 1), Y + 4, 8 - (kl ? 2 : 0), Math.max(1, L), k).r(X - (kl ? 0 : 1), Y + 4, 1, Math.max(1, L), e).r(X - (kl ? 0 : 1), Y + 3 + Math.max(1, L), 8 - (kl ? 2 : 0), 1, d).p(X + 1 + (u === 1 ? 1 : 0), 21, s).p(X + 4 - (u === 2 ? 1 : 0), 21, s);
  else m.r(X + 1 - (u === 1 ? 1 : 0), Y + 5, 2, L + (u ? 0 : 1), '#5a4636').r(X + 4 + (u === 1 ? 1 : u === 2 ? -1 : 0), Y + 5, 2, L + (u === 2 ? 0 : 1), '#4a382c').r(X + 1 - (u === 1 ? 1 : 0), 21 - (u === 2 ? 1 : 0), 2, 1, s).r(X + 4 + (u === 1 ? 1 : 0), 21 - (u === 1 ? 1 : 0), 3, 1, s);
  m.r(X + v, Y, 6, 5, k).r(X + v, Y, 1, 5, e).r(X + 5 + v, Y, 1, 5, d); if (a.rock && !a.kind) m.r(X + 2 + v, Y + 2, 3, 3, a.tuch); else m.r(X + v, Y + 4, 6, 1, s);
  // Werkzeug liegt hinter den Händen
  const hand = (x: number, y: number): void => { m.r(x, y, 2, 2, a.haut); }, arm = (x: number, y: number, p: number, q: number): void => { strich(m, x, y, p, q, d); strich(m, x, y + 1, p, q + 1, d); hand(p, q); };
  if (h === 'hoch') { if (ding === 'axt') { strich(m, X + 1, Y - 5, X - 4, Y - 9, HH); m.r(X - 6, Y - 11, 3, 4, '#dce6f2').r(X - 6, Y - 11, 1, 4, '#ffffff'); } if (ding === 'hammer') { strich(m, X + 1, Y - 5, X - 2, Y - 9, HH); m.r(X - 5, Y - 11, 5, 3, '#8a96ac'); } if (ding === 'schwert') { strich(m, X + 1, Y - 5, X - 3, Y - 11, '#ffffff'); strich(m, X + 2, Y - 5, X - 2, Y - 11, '#a9bbd0'); } if (ding === 'hacke') { strich(m, X + 1, Y - 5, X - 4, Y - 8, HH); m.r(X - 5, Y - 8, 2, 4, '#8a96ac'); } arm(X + 4, Y, X + 1, Y - 5); }
  else if (h === 'runter') { if (ding === 'axt') { strich(m, X + 8, Y + 3, X + 13, Y + 4, HH); m.r(X + 12, Y + 2, 3, 5, '#dce6f2').r(X + 12, Y + 6, 3, 1, '#ffffff'); } if (ding === 'hammer') { strich(m, X + 8, Y + 2, X + 12, Y + 1, HH); m.r(X + 11, Y, 3, 4, '#8a96ac'); } if (ding === 'schwert') { strich(m, X + 8, Y + 1, X + 15, Y, '#ffffff'); strich(m, X + 8, Y + 2, X + 15, Y + 1, '#a9bbd0'); } if (ding === 'hacke') { strich(m, X + 8, Y + 2, X + 13, Y + 6, HH); m.r(X + 12, Y + 6, 2, 3, '#8a96ac'); } arm(X + 5, Y + 1, X + 8, Y + 2); }
  else if (h === 'feg' || h === 'feg2') { const w = h === 'feg' ? 0 : 4; strich(m, X + 5, Y - 2, X + 7 + w, Y + 7, HH); m.r(X + 5 + w, Y + 7, 5, 3 - kl, '#e5b03c').r(X + 5 + w, Y + 7, 5, 1, '#c8402f'); arm(X + 5, Y + 1, X + 6 + (w >> 1), Y + 2); }
  else if (h === 'reck') { arm(X + 5, Y + 1, X + 9, Y); if (ding === 'korn') m.p(X + 12, Y + 1, '#ffe05a').p(X + 13, Y + 4, '#ffe05a').p(X + 11, Y + 6, '#ffe05a').p(X + 14, Y + 8, '#ffe05a'); m.r(X, Y + 2, 4, 3, H).r(X, Y + 2, 4, 1, HH); }
  else if (h === 'wink') { m.r(X - 1, Y + 1, 1, 3, d).p(X - 1, Y + 4, a.haut); arm(X + 5, Y, X + 7, Y - 5); }
  else if (sitzt && ding === 'angel') { strich(m, X + 7, Y + 2, X + 15, Y - 7, HH); arm(X + 5, Y + 1, X + 7, Y + 2); }
  else if (sitzt && ding === 'krug') { arm(X + 5, Y + 1, X + 7, Y); m.r(X + 8, Y - 1, 3, 3, H).r(X + 8, Y - 2, 3, 1, '#fff8e0'); }
  else m.r(X - 1, Y + 1, 1, 3, d).p(X - 1, Y + 4, a.haut).r(X + 6, Y + 1, 1, 3, d).p(X + 6, Y + 4, a.haut);
  kopf(m, a, X + v, Y - 4); m.rand(); return links ? spiegle(m.c) : m.c;
});

// ---------- Tiere ----------
/** 0 Huhn, 1 Küken, 2 Hund, 3 Katze, 4 Schwein, 5 Spatz. schritt: 0 steht, 1 läuft, 2 pickt oder schläft, 3 flattert */
export const tierbild = (art: number, farbe: number, schritt: number, links: boolean): Bild => merke('t' + art + farbe + schritt + links, () => {
  const f = schritt === 2 ? 2 : 0, u = schritt === 1 ? 1 : 0; let m: M;
  if (art === 0) { const q = [['#ffffff', '#f4e4c8', '#c9a878'], ['#e8a05a', '#b8683a', '#7a4028'], ['#6a6078', '#3f3a4e', '#26222f']][farbe % 3]!; m = new Maler(13, 13); m.ball(5.5, 8, 3.4, 2.8, q).r(7, 4 + f, 3, 4 - (f >> 1), q[1]!).r(7, 4 + f, 1, 3, q[0]!).r(8, 2 + f, 2, 2, '#e8402f').r(10, 5 + f, 2, 1, '#f6a52a').p(9, 5 + f, '#33222a').p(9, 7 + f, '#e8402f').r(1, 5, 2, 3, q[1]!).p(1, 4, q[2]!); if (schritt === 3) m.r(3, 3, 4, 4, q[0]!).r(2, 2, 3, 2, q[0]!); m.p(4 + u, 11, '#e08a2a').p(7 - u, 11, '#e08a2a'); }
  else if (art === 1) { m = new Maler(8, 8); m.ball(3.5, 4.5, 2, 1.9, ['#fff2a0', '#ffd848', '#d8a030']).r(4, 1 + (f >> 1), 2, 2, '#ffe470').p(6, 2 + (f >> 1), '#f08a2a').p(5, 1 + (f >> 1), '#33222a').p(3 + u, 6, '#e08a2a'); }
  else if (art === 2) { const q = [['#d89a5c', '#a5683a', '#6f4229'], ['#ffffff', '#e0d4c4', '#a09488'], ['#7a6a68', '#4a3f44', '#2f2830']][farbe % 3]!; m = new Maler(19, 14);
    if (schritt === 2) m.ball(8, 9, 6, 3.4, q).r(12, 7, 5, 4, q[1]!).r(12, 6, 2, 3, q[2]!).p(15, 9, '#33222a').p(17, 9, '#2a1b26'); else { m.r(3, 5, 10, 4, q[1]!).r(3, 5, 10, 1, q[0]!).r(3, 8, 10, 1, q[2]!).r(12, 2, 4, 5, q[1]!).r(15, 4, 3, 2, q[0]!).p(17, 4, '#2a1b26').p(14, 3, '#2a1b26').r(11, 2, 2, 4, q[2]!).r(12, 7, 2, 1, '#d8432f').r(1, schritt === 3 ? 1 : 3, 2, 3, q[1]!); for (const x of [4 + u, 6 - u, 10 + u, 12 - u]) m.r(x, 9, 1, 4, q[2]!); if (farbe % 3 === 1) m.r(5, 5, 4, 2, '#8a5230'); } }
  else if (art === 3) { const q = [['#8a8496', '#5f586c', '#3a3444'], ['#ffc078', '#e08a3a', '#a85a20'], ['#ffffff', '#ece4dc', '#b0a4a0']][farbe % 3]!; m = new Maler(16, 12);
    if (schritt === 2) m.ball(8, 8, 6, 3, q).r(11, 5, 4, 4, q[1]!).p(11, 4, q[1]!).p(14, 4, q[1]!).p(12, 7, '#33222a').p(14, 7, '#33222a').r(3, 9, 6, 1, q[2]!); else { m.r(3, 5, 8, 4, q[1]!).r(3, 5, 8, 1, q[0]!).r(10, 3, 5, 4, q[1]!).p(10, 2, q[1]!).p(14, 2, q[1]!).p(12, 4, '#c8ff6a').p(14, 4, '#c8ff6a').p(13, 5, '#ff9fb8').r(1, 2 + u, 1, 5, q[1]!).p(2, 6, q[1]!).p(2, 1 + u, q[1]!).r(6, 5, 1, 2, q[2]!); for (const x of [3 + u, 5 - u, 8 + u, 10 - u]) m.r(x, 9, 1, 2, q[2]!); } }
  else if (art === 4) { m = new Maler(20, 14); const q = ['#ffd0c4', '#f0a094', '#b86a68']; m.ball(8, 7, 6.5, 4, q).r(13, 4 + f, 4, 5, q[1]!).r(16, 6 + f, 3, 2, '#ffb8ac').p(18, 6 + f, '#8a4048').p(15, 5 + f, '#33222a').r(12, 2 + f, 2, 2, q[2]!).p(1, 5, q[1]!).p(0, 4, q[1]!); if (farbe % 2) m.r(5, 4, 4, 3, '#7a5a5a'); for (const x of [4 + u, 6 - u, 10 + u, 12 - u]) m.r(x, 10, 2, 3, q[2]!); }
  else { m = new Maler(9, 8); const q = farbe % 2 ? ['#d89a6a', '#9a6240', '#5f3a28'] : ['#a8c8e8', '#5a8ab8', '#3a5a80']; if (schritt === 3 || schritt === 1) m.r(3, 3, 3, 2, q[1]!).p(6, 3, '#f6a52a').r(1, schritt === 3 ? 1 : 5, 3, 1, q[0]!).r(5, schritt === 3 ? 1 : 5, 3, 1, q[0]!).r(3, schritt === 3 ? 2 : 4, 1, 1, q[2]!); else m.r(2, 3, 4, 3, q[1]!).r(3, 5, 2, 1, '#fff2dc').r(5, 2 + (f >> 1), 2, 2, q[0]!).p(7, 3 + (f >> 1), '#f6a52a').p(1, 3, q[2]!).p(6, 2 + (f >> 1), '#33222a').p(3, 6, '#7a4a28'); }
  m.rand(); return links ? spiegle(m.c) : m.c;
});

// ---------- Luft und Licht ----------
/** Kleine Blase mit einem Bild darin, ganz ohne Text */
export const blase = (was: string): Bild => merke('b' + was, () => {
  const m = new Maler(17, 17); m.r(3, 1, 11, 11, '#fffaf0').r(2, 2, 13, 9, '#fffaf0').r(5, 12, 4, 1, '#fffaf0').r(5, 13, 2, 1, '#fffaf0').r(3, 11, 11, 1, '#e8dcc8').rand();
  const Z: Record<string, [string[], Record<string, string>]> = {
    herz: [['.rr.rr.', 'rwrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'], { r: '#f04a5a', w: '#ffc0c8' }], note: [['..nnnn', '..n..n', '..n..n', '..n..n', 'nnn.nn', 'nn..nn'], { n: '#4a4a8a' }], sonne: [['g..g..g', '..ggg..', '.ghhhg.', 'gghhhgg', '.ghhhg.', '..ggg..', 'g..g..g'], { g: '#f6a52a', h: '#ffe05a' }],
    flocke: [['b..b..b', '.b.b.b.', '..bbb..', 'bbbwbbb', '..bbb..', '.b.b.b.', 'b..b..b'], { b: '#5aa8e0', w: '#ffffff' }], tropfen: [['...b...', '..bbb..', '..bbb..', '.bwbbb.', '.bbbbb.', '..bbb..'], { b: '#4a98d8', w: '#d8f4ff' }], fisch: [['...bb...', 'b.bbbbb.', 'bbbbbwkb', 'bbbbbbbb', 'b.bbbbb.', '...bb...'], { b: '#5a9ac0', w: '#ffffff', k: '#2a1b26' }],
    brot: [['..ooooo.', '.ohoohoo', 'ohoohooo', 'oooooood', '.dddddd.'], { o: '#d48a3e', h: '#f8d48e', d: '#8a5230' }], huhn: [['....r..', 'w..www.', 'ww.wkwo', 'wwwwww.', '.wwwww.', '..o.o..'], { w: '#e8c890', r: '#e8402f', o: '#f0902a', k: '#2a1b26' }], punkte: [['.......', '.......', 'kk.kk.kk', 'kk.kk.kk'], { k: '#7a6a70' }], blatt: [['....oo.', '..oooo.', '.ooroo.', 'ooroo..', 'oroo...', 'r......'], { o: '#e8842c', r: '#a84c18' }],
    stern: [['...g...', '..ggg..', 'ggghggg', '.ghhhg.', '.gg.gg.', 'g.....g'], { g: '#f6b52a', h: '#fff2a0' }], ruf: [['.oo.', '.oo.', '.oo.', '.oo.', '....', '.oo.', '.oo.'], { o: '#e8602a' }], zzz: [['kkkk...', '..k....', '.k..kkk', 'kkkk.k.', '....kkk'], { k: '#6a7ab8' }], pfote: [['.k.k.k.', '.k.k.k.', '.......', '..kkk..', '.kkkkk.', '.kk.kk.'], { k: '#8a5a3a' }],
  }; const [z, f] = Z[was]!; m.karte(8 - (z[0]!.length >> 1) + (z[0]!.length % 2 ? 0 : 1), 7 - (z.length >> 1), z, f); return m.c;
});
/** Rauchwölkchen in vier Größen, von links oben beschienen */
export const rauchball = (n: number, art: number): Bild => merke('r' + n + art, () => { const r = 1.2 + n * 0.9, q = Math.ceil(r * 2) + 1, m = new Maler(q, q); return m.ball(q / 2, q / 2, r, r, art === 1 ? ['#a49cb0', '#7a7288', '#5c556c'] : art === 2 ? ['#e8d4b0', '#d0b484', '#b09468'] : ['#ffffff', '#ece8f0', '#ccc6d6']).c; });
/** Wolkenschatten mit gekörntem Rand */
export const wolke = (n: number): Bild => merke('w' + n, () => {
  const b = 250, h = 140, c = leinwand(b, h), g = c.getContext('2d')!, d = g.createImageData(b, h), k = Array.from({ length: 9 }, (_, i): [number, number, number] => [50 + zufall(i, n, 1) * 150, 42 + zufall(i, n, 2) * 56, 20 + zufall(i, n, 3) * 20]);
  for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) { let q = 0; for (const [u, v, r] of k) q = Math.max(q, 1 - Math.hypot(x - u, (y - v) * 1.25) / (r * 1.25)); q = Math.min(1, q * 3.2); const s = Math.floor(q * 3 + ((x + y) % 2) * 0.5) / 3, i = (y * b + x) * 4; d.data[i] = 22; d.data[i + 1] = 34; d.data[i + 2] = 84; d.data[i + 3] = 255 * Math.min(1, s); } g.putImageData(d, 0, 0); return c;
});
/** Warmes Licht von der Seite: 0 Morgen von links, 1 Abend von rechts. Wird weich über das ganze Bild gezogen */
export const sonnenlicht = (abend: boolean): Bild => merke('s' + abend, () => {
  const b = 96, h = 64, c = leinwand(b, h), g = c.getContext('2d')!, d = g.createImageData(b, h); for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) { const u = abend ? 1 - x / b : x / b, q = Math.max(0, 1 - Math.hypot(u * 0.85, (y / h) * 0.75)), s = Math.max(0, Math.sin((u * 1.3 + (y / h) * 0.6) * 15)) * 0.22 * q, i = (y * b + x) * 4; d.data[i] = 255; d.data[i + 1] = abend ? 150 : 206; d.data[i + 2] = abend ? 70 : 120; d.data[i + 3] = 255 * Math.min(1, q * 0.75 + s); } g.putImageData(d, 0, 0); return c;
});
/** Lichtpfütze auf dem Boden, flach und warm */
export const pfuetze = (b: number, h: number, f = [255, 168, 72]): Bild => merke('p' + b + '.' + h + f, () => { const c = leinwand(b, h), g = c.getContext('2d')!, d = g.createImageData(b, h); for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) { const q = 1 - Math.hypot((x + 0.5 - b / 2) / (b / 2), (y + 0.5 - h / 2) / (h / 2)) + ((x + y) % 2) * 0.05, k = q <= 0 ? 0 : Math.ceil(q * 5) / 5, i = (y * b + x) * 4; d.data[i] = f[0]!; d.data[i + 1] = f[1]!; d.data[i + 2] = f[2]!; d.data[i + 3] = 255 * k * 0.8; } g.putImageData(d, 0, 0); return c; });
