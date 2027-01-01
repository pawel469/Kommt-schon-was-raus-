// Bäume, Felsen, Büsche und Grenzpfähle in vielen Gestalten. Welche ein Feld trägt, folgt aus Ort und Saat, nie aus dem Augenblick
import { volk } from './baustil.ts';
import { LAUB, Maler, eiche, grenzbild, leinwand, tanne } from './bilder.ts';
import type { Zeit } from './bilder.ts';
import { STUFEN, beruhige } from './dichte.ts';
import { FARBEN, gewaechs } from './fernbilder.ts';
import { fremdform } from './fremdwuchs.ts';
import { ADER, BUSCH, EICHE, FELS, TANNE, rausch, zufall } from './karte.ts';

type Ball = readonly [x: number, y: number, rx: number, ry: number, ton: 0 | 1 | 2];
/** Ein Bild auf einem Sammelblatt: Hunderte kleine Bilder liegen auf wenigen großen Flächen, das zeichnet sich schneller */
export interface Fleck { c: HTMLCanvasElement; x: number; y: number; b: number; h: number; /** halbe Breite des Schattens */ r: number }
const BLATT = 512;
/** Je Jahreszeit und Mattstufe eigene Blätter, dann lässt sich Vergangenes im Ganzen wegwerfen. Platz im Feld: Jahreszeit + 4 * Stufe */
interface Mappe { da: Map<string, Fleck>; blaetter: HTMLCanvasElement[]; x: number; y: number; zeile: number }
const mappen: (Mappe | undefined)[] = [], mappe = (zeit: Zeit, stufe = 0): Mappe => (mappen[zeit + stufe * 4] ??= { da: new Map(), blaetter: [], x: 0, y: 0, zeile: 0 });
function lege(m: Mappe, b: HTMLCanvasElement, r: number): Fleck { const f = platz(m, b.width, b.height, r); f.c.getContext('2d')!.drawImage(b, f.x, f.y); return f; }
function platz(m: Mappe, b: number, h: number, r: number): Fleck {
  if (m.x + b > BLATT) { m.x = 0; m.y += m.zeile + 1; m.zeile = 0; } let c = m.blaetter.at(-1); if (!c || m.y + h > BLATT) { c = leinwand(BLATT, BLATT); m.blaetter.push(c); m.x = m.y = m.zeile = 0; }
  const f = { c, x: m.x, y: m.y, b, h, r }; m.x += b + 1; m.zeile = Math.max(m.zeile, h); return f;
}
/** Wirft die Bilder aller Jahreszeiten weg, die nicht genannt sind */
export function raeumeNatur(bleibt: readonly number[]): void { mappen.forEach((m, i) => { if (!m || bleibt.includes(i % 4)) return; for (const c of m.blaetter) c.width = c.height = 0; mappen[i] = undefined; }); }
/** Wirft Zwischenstufen weg, die kein Gewächs mehr hat. Die Blätter bleiben heil, solange noch eines davon überblendet */
export function raeumeStufen(da: ReadonlySet<number>): void { mappen.forEach((_, i) => { const n = i >> 2; if (n && n < STUFEN && !da.has(n)) mappen[i] = undefined; }); }
/** Holt ein Bild vom Blatt zurück, um es weiter zu verwandeln */
const hole = (f: Fleck): HTMLCanvasElement => { const c = leinwand(f.b, f.h); male(c.getContext('2d')!, f, 0, 0); return c; };
export const male = (g: CanvasRenderingContext2D, f: Fleck, x: number, y: number): void => g.drawImage(f.c, f.x, f.y, f.b, f.h, x, y, f.b, f.h);

// ---------- Verwandeln: alles in ganzen Pixeln, damit nichts verschwimmt ----------
/** Neigt ein Bild: Der Fuß bleibt stehen, der Wipfel rückt um s Pixel */
function neige(b: HTMLCanvasElement, s: number): HTMLCanvasElement { if (!s) return b; const c = leinwand(b.width, b.height), g = c.getContext('2d')!; for (let y = 0; y < b.height; y++) g.drawImage(b, 0, y, b.width, 1, Math.round(s * Math.max(0, 1 - y / (b.height * 0.72))), y, b.width, 1); return c; }
/** Legt einen Hauch Farbe über alles Gemalte */
function toene(b: HTMLCanvasElement, f: string, a: number): HTMLCanvasElement { const c = leinwand(b.width, b.height), g = c.getContext('2d')!; g.drawImage(b, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = a; g.fillStyle = f; g.fillRect(0, 0, b.width, b.height); return c; }
const mitRand = (b: HTMLCanvasElement, d: number): HTMLCanvasElement => { const c = leinwand(b.width + d * 2, b.height); c.getContext('2d')!.drawImage(b, d, 0); return c; };
/** Ein Schössling nach dem Bild des großen Baums, höchstens h hoch und mit frischem Rand */
function schoessling(b: HTMLCanvasElement, h: number): HTMLCanvasElement {
  const k = h / b.height, m = new Maler(Math.max(12, Math.ceil(b.width * Math.min(1, k * 1.15)) + 4), h), q = b.getContext('2d')!.getImageData(0, 0, b.width, b.height).data, br = Math.floor(b.width * Math.min(1, k * 1.15)); let rand = '';
  for (let y = 0; y < h - 2; y++) for (let x = 0; x < br; x++) { const i = (Math.min(b.height - 2, Math.floor((y + 0.6) / (h - 2) * (b.height - 1))) * b.width + Math.floor((x + 0.5) / br * b.width)) * 4; if (q[i + 3]! < 100) continue; const f = '#' + [0, 1, 2].map((o) => q[i + o]!.toString(16).padStart(2, '0')).join(''); rand ||= f; if (f === rand) continue; m.p(((m.b - br) >> 1) + x, y + 1, f); }
  return m.rand(rand).c;
}
/** Grashalme vor dem Fuß, damit Stamm und Stein im Boden stehen statt darauf zu liegen */
function fuss(b: HTMLCanvasElement, f: readonly string[], v: number, breit: number): HTMLCanvasElement {
  const c = leinwand(b.width, b.height), g = c.getContext('2d')!; g.drawImage(b, 0, 0); const n = 2 + (v % 3), m = b.width / 2;
  for (let i = 0; i < n; i++) { const x = Math.round(m - breit + ((i + zufall(i, v, 21) * 0.8) / n) * breit * 2), h = 2 + ((zufall(i, v, 22) * 2) | 0); g.fillStyle = f[1]!; g.fillRect(x - 1, b.height - 2, 4, 2); g.fillRect(x + 2, b.height - h, 1, h); g.fillStyle = f[0]!; g.fillRect(x, b.height - 1 - h, 1, h); }
  return c;
}

// ---------- Bäume von zu Hause ----------
const DUNKEL = ['#7a4c2c', '#a5703f', '#4f2f22'], BIRKE = ['#e8e0d4', '#ffffff', '#a89c98'];
interface Form { b: number; h: number; stamm: readonly [x: number, y: number, b: number]; laub: readonly Ball[]; r: number; birke?: boolean }
/** Breite Krone, hoher Wipfel, Birke, Zwilling, alter Knorz, Kugel */
const LAUBFORM: readonly Form[] = [
  { b: 32, h: 27, stamm: [14, 18, 4], r: 11, laub: [[8, 13, 6.5, 5, 0], [23, 13, 7, 5.5, 1], [16, 15.5, 8, 4.5, 2], [11, 8, 6.5, 5.5, 0], [19, 7.5, 7, 6, 0]] },
  { b: 22, h: 34, stamm: [9, 25, 4], r: 8, laub: [[11, 21, 6.5, 5, 2], [7.5, 15, 5.5, 5.5, 0], [14.5, 15, 5.5, 6, 1], [11, 8.5, 6.5, 7, 0]] },
  { b: 22, h: 33, stamm: [9, 15, 3], r: 7, birke: true, laub: [[6.5, 15, 4.5, 4, 0], [15, 14, 4.5, 4.5, 1], [11, 19, 5, 3, 2], [10.5, 7.5, 6, 6.2, 0]] },
  { b: 30, h: 29, stamm: [9, 18, 3], r: 11, laub: [[8.5, 11, 7, 7, 0], [20.5, 13, 7, 6, 1], [14, 17, 7, 3.5, 2], [17, 8, 5.5, 5, 0]] },
  { b: 30, h: 30, stamm: [12, 17, 6], r: 11, laub: [[22, 13, 6, 5, 1], [14, 15, 8, 4, 2], [9, 11, 7, 6.5, 0], [17, 7, 6.5, 5, 0]] },
  { b: 24, h: 25, stamm: [10, 18, 4], r: 9, laub: [[12, 10, 9, 8, 0], [14, 15, 7, 3.5, 2]] },
];
function laubbaum(zeit: Zeit, form: number, art: number): HTMLCanvasElement {
  if (form === LAUBFORM.length) return eiche(zeit, art); const q = LAUBFORM[form]!, m = new Maler(q.b, q.h), f = LAUB[zeit]![art]!, [x, y, b] = q.stamm, [s, hell, dunkel] = q.birke ? BIRKE : DUNKEL, u = q.h - 1;
  m.r(x, y, b, u - y, s!).r(x, y, 1, u - y, hell!).r(x + b - 1, y, 1, u - y, dunkel!);
  if (q.birke) for (let i = 0; i < 5; i++) m.r(x + (i % 2 ? 1 : 0), y + 2 + i * 3, 2, 1, '#4a4048'); else m.p(x - 1, u - 1, s!).p(x + b, u - 1, dunkel!);
  if (form === 3) for (let i = 0; i < 9; i++) m.r(x + 3 + i * 0.75, u - 2 - i, 3, 2, i > 6 ? s! : dunkel!); // zweiter Stamm
  if (form === 4) m.r(x - 2, u - 2, 2, 2, s!).r(x + b, u - 3, 2, 3, dunkel!).p(x - 3, u - 1, s!).r(x + 1, y + 5, 3, 4, '#2a1b26').r(x + 1, y + 4, 2, 1, dunkel!).r(x, y + 9, 3, 1, '#7fae4a');
  for (const [mx, my, rx, ry, t] of q.laub) m.ball(mx, my, rx, ry, t === 0 ? f : t === 1 ? [f[1]!, f[1]!, f[2]!] : [f[1]!, f[2]!, f[2]!], 0.55, art + form * 7 + mx);
  for (let i = 0; i < 8; i++) { const l = q.laub[i % q.laub.length]!; if (l[4] === 2) continue; const a = l[0] - l[2] * 0.6 + zufall(i, form, 5) * l[2], c = l[1] - l[3] * 0.6 + zufall(i, form, 6) * l[3]; m.r(a, c, 2, 1, f[0]!).p(a, c + 1, f[2]!); }
  if (zeit === 1 && form === 5 && art === 1) for (let i = 0; i < 6; i++) { const a = 5 + zufall(i, 7, 7) * 13, c = 5 + zufall(i, 8, 7) * 9; m.r(a, c, 2, 2, '#e04a3a').p(a, c, '#ffb09a'); } // Apfelbaum
  return m.rand(zeit === 3 ? '#54647f' : '#1f3a2c').c;
}
/** Stufen, Wuchs, Anfang und Breite der Zweige: schlank, breit, zerzaust, hoch */
const NADELFORM: readonly (readonly [b: number, h: number, stufen: number, schritt: number, an: number, zu: number, r: number])[] = [[16, 33, 5, 5.2, 2, 1.15, 6], [26, 28, 4, 4.6, 3, 2.7, 10], [20, 31, 4, 5.2, 3, 1.9, 8], [22, 37, 6, 5, 2.4, 1.5, 9]];
const nadel = (zeit: Zeit): string[] => (zeit === 3 ? ['#ffffff', '#c4d8ea', '#4f8074'] : zeit === 2 ? ['#6fb06a', '#3a7a58', '#22504a'] : ['#76c468', '#358458', '#1f5648']);
function nadelbaum(zeit: Zeit, form: number, art: number): HTMLCanvasElement {
  if (form === 5) return tanne(zeit, art); const f = nadel(zeit), rand = zeit === 3 ? '#3c5468' : '#142f30';
  if (form === 4) { const m = new Maler(28, 33); m.r(12, 10, 4, 22, '#9a5f38').r(12, 10, 1, 22, '#c98a54').r(15, 10, 1, 22, '#6b3f28').r(8, 18, 5, 1, '#6b3f28').r(16, 15, 4, 1, '#6b3f28').r(12, 21, 2, 1, '#6b3f28').r(13, 26, 2, 1, '#6b3f28'); return m.ball(6.5, 14.5, 5, 3, f, 0.5, art).ball(21, 12.5, 5.5, 3.4, [f[1]!, f[1]!, f[2]!], 0.5, art).ball(14, 11, 7.5, 3.5, [f[1]!, f[2]!, f[2]!], 0.5, art).ball(13.5, 6.5, 9.5, 5, f, 0.6, art + 3).rand(rand).c; } // Kiefer
  const [b, h, st, schritt, an, zu] = NADELFORM[form]!, m = new Maler(b, h), mx = b >> 1; m.r(mx - 2, h - 6, 4, 5, '#6b4128').r(mx - 2, h - 6, 1, 5, '#96643a');
  for (let s = 0; s < st; s++) { const o = 1 + Math.round(s * schritt), w = an + s * zu, l = form === 2 && s === 1 + (art % 2) ? 0.45 : 1; for (let y = 0; y < 8; y++) { const q = Math.round((y / 7) * w) + 1; for (let x = -Math.round(art % 2 ? q : q * l); x < (art % 2 ? q * l : q); x++) { if (y === 7 && (x + art + s) % 3 === 0) continue; const k = -x / q + (zufall(x, y + s * 9, art + form) - 0.5) * 0.7; m.p(mx + x, o + y, y > 5 ? f[2]! : k > 0.3 ? f[0]! : k > -0.45 ? f[1]! : f[2]!); } } }
  return m.rand(rand).c;
}
/** Totholz: kahler Stamm, abgebrochene Spitze, ein paar Pilze am Holz */
function totholz(zeit: Zeit, art: number): HTMLCanvasElement {
  const m = new Maler(22, 28), h = art % 2 ? 5 : 2; m.r(9, h + 3, 4, 24 - h, '#8a7464').r(9, h + 2, 1, 25 - h, '#b8a48c').r(12, h + 5, 1, 22 - h, '#5a463e').p(10, h + 1, '#8a7464').p(11, h + 2, '#8a7464').p(8, 26, '#8a7464').p(13, 26, '#5a463e').r(10, 15, 2, 3, '#33222a');
  for (const [x, y, d, l] of [[8, 13, -1, 6], [13, 10, 1, 6], [8, 8, -1, 3], [13, 17, 1, 3]] as const) for (let i = 0; i < l; i++) { m.r(x + d * i, y - (i >> 1), 1, 2, i > 2 ? '#8a7464' : '#6b564c'); if (zeit === 3) m.p(x + d * i, y - (i >> 1), '#ffffff'); }
  if (zeit === 3) m.r(9, h + 1, 3, 2, '#ffffff'); else if (zeit === 2) m.r(2, 12, 2, 2, '#e58229').r(18, 9, 2, 2, '#ffc04c'); else m.r(17, 9, 3, 2, '#62ac3c').p(18, 8, '#a8dc50'); m.r(12, 20, 4, 1, '#e8b070').r(13, 21, 2, 1, '#a8683c').r(12, 23, 3, 1, '#f0c890'); return m.rand().c;
}
/** 0 frisch, 1 mit Moos, 2 mit Pilzen, 3 mit neuem Trieb */
function stumpf(zeit: Zeit, v: number): HTMLCanvasElement {
  const m = new Maler(16, 13), w = zeit === 3; m.r(4, 6, 8, 5, '#7a4c2c').r(4, 6, 2, 5, '#a5703f').r(11, 6, 1, 5, '#4f2f22').r(3, 10, 2, 2, '#7a4c2c').r(11, 10, 3, 2, '#4f2f22').r(4, 4, 8, 3, w ? '#f4f9ff' : '#e6bd7c').r(6, 5, 4, 1, w ? '#d5e4f2' : '#b98349');
  if (!w && v === 1) m.r(3, 7, 4, 2, '#7fae4a').r(4, 9, 2, 2, '#5c8a38').p(4, 7, '#a8d468'); if (v === 2) m.r(12, 7, 3, 2, w ? '#ffffff' : '#d8432f').p(13, 9, '#fff0dc').r(1, 9, 3, 1, w ? '#ffffff' : '#e8a050').p(2, 10, '#fff0dc'); if (!w && v === 3) m.r(8, 1, 1, 4, '#4f9f3c').r(6, 1, 2, 2, '#93d64c').r(9, 0, 3, 2, '#62ac3c'); return m.rand().c;
}

// ---------- Steine ----------
/** Bälle und die Stellen, an denen Erz sitzen kann. Die ersten vier sind niedrig genug für den Platz vor einem Haus */
const STEINFORM: readonly { b: number; h: number; r: number; l: readonly (readonly [number, number, number, number])[]; erz: readonly (readonly [number, number])[]; riss: readonly (readonly [number, number])[] }[] = [
  { b: 18, h: 16, r: 8, l: [[9, 9, 7.5, 5.5], [5, 11, 4, 3]], erz: [[6, 7], [10, 6], [12, 9], [8, 11]], riss: [[8, 8], [9, 9], [9, 10], [10, 11]] },
  { b: 19, h: 15, r: 8, l: [[8.5, 8.5, 7, 5.3], [14, 10.5, 4, 3]], erz: [[5, 6], [9, 8], [13, 10], [7, 11]], riss: [[10, 5], [10, 6], [11, 7], [11, 8]] },
  { b: 22, h: 13, r: 9, l: [[7, 7.5, 5.5, 4], [14, 7, 6.5, 4.8]], erz: [[5, 6], [12, 4], [16, 7], [9, 8]], riss: [[11, 6], [11, 7], [12, 8]] },
  { b: 21, h: 16, r: 8, l: [[14, 6.5, 5, 4.5], [6, 9.5, 5, 4.5], [14.5, 11.5, 4.5, 3.2]], erz: [[13, 4], [4, 8], [8, 10], [15, 10]], riss: [[5, 9], [6, 10], [15, 6]] },
  { b: 17, h: 21, r: 7, l: [[8, 8.5, 5.5, 7], [8.5, 14.5, 7, 5]], erz: [[6, 5], [10, 9], [5, 13], [11, 15]], riss: [[9, 3], [9, 4], [8, 5], [8, 6], [9, 7]] },
  { b: 21, h: 19, r: 8, l: [[12, 7, 6.5, 5.5], [6.5, 13, 5, 4], [14, 13, 5.5, 4.2]], erz: [[10, 4], [14, 7], [5, 12], [14, 13]], riss: [[13, 6], [12, 7], [12, 8], [11, 9]] },
];
const STEINTON = [['#dcd8cc', '#aaa59f', '#716c78'], ['#d0d6da', '#9aa2ac', '#646a7c'], ['#e2d4bc', '#b4a28e', '#7a6a68']];
function stein(zeit: Zeit, form: number, art: number, ader: boolean, moos: boolean): HTMLCanvasElement {
  const q = STEINFORM[form]!, m = new Maler(q.b, q.h), f = STEINTON[art]!; for (const [x, y, rx, ry] of q.l) m.ball(x, y, rx, ry, f, 0.28, art + form * 3 + x);
  for (const [x, y] of q.riss) m.p(x, y, f[2]!); const [ox, oy, orx, ory] = q.l[0]!, voll = m.g.getImageData(0, 0, q.b, q.h).data, da = (x: number, y: number): boolean => voll[(y * q.b + x) * 4 + 3]! > 100;
  const kappe = (von: number, bis: number, f1: string, f2: string): void => { for (let x = 1; x < q.b - 1; x++) for (let y = 0; y < q.h; y++) if (da(x, y)) { const t = (x - ox) / orx; if (t > von && t < bis && y < oy + ory * 0.3) { const d = 2 + ((zufall(x, form, art) * 2) | 0); for (let j = 0; j < d; j++) if (y + j < q.h && da(x, y + j)) m.p(x, y + j, j === d - 1 ? f2 : f1); } break; } };
  if (zeit === 3) kappe(-1.1, 3, '#ffffff', '#dbe7f3'); else if (moos) kappe(art === 1 ? -0.2 : -0.9, art === 1 ? 0.95 : 0.2, '#8fc04a', '#5c8a38');
  if (ader) for (const [x, y] of q.erz) m.r(x, y, 2, 2, '#e07c36').p(x, y, '#ffcf8e'); return m.rand('#3a2f3e').c;
}
/** Was von einem abgebauten Stein liegen bleibt */
const schotter = (zeit: Zeit, art: number): HTMLCanvasElement => { const m = new Maler(16, 8), f = STEINTON[art]!; for (const [x, y, b] of [[3, 4, 3], [8, 5, 2], [11, 3, 3]] as const) m.r(x, y, b, 2, f[1]!).r(x, y, b - 1, 1, zeit === 3 ? '#ffffff' : f[0]!); return m.rand('#5a4c58').c; };

// ---------- Büsche ----------
const BEEREN = [['#f04a5a', '#ffb0a8'], ['#5a6ae0', '#b8c4ff'], ['#ffb02e', '#fff0a0']];
function strauch(zeit: Zeit, form: number, art: number, leer: boolean): HTMLCanvasElement {
  const f = LAUB[zeit]![form === 2 && zeit < 3 ? 2 : 0]!, m = new Maler(form ? 20 : 16, form === 2 ? 17 : 14), k = [f[1]!, f[1]!, f[2]!];
  if (form === 0) m.ball(5, 8, 4, 4, f, 0.5, art).ball(11, 8, 4, 4, k, 0.5, art).ball(8, 6.5, 4.5, 4.5, f, 0.5, art + 4); else if (form === 1) m.ball(15, 9, 4, 3.5, k, 0.5, art).ball(5, 9, 4, 3.5, f, 0.5, art).ball(10, 7.5, 5.5, 4.5, f, 0.5, art + 2); else m.ball(14, 11.5, 4.5, 3.6, k, 0.5, art).ball(5.5, 11, 4.4, 3.8, f, 0.5, art).ball(9.5, 6, 4.6, 4.8, f, 0.55, art + 1).ball(10, 11, 5, 3.6, k, 0.5, art);
  if (!leer) for (const [x, y] of ([[[5, 7], [9, 5], [11, 9], [7, 10]], [[4, 8], [9, 5], [12, 9], [16, 8], [8, 10]], [[8, 5], [11, 4], [15, 11], [5, 11], [10, 9]]] as const)[form]!) { const [a, b] = zeit === 3 ? ['#a5304a', '#ffb0a8'] : BEEREN[art]!; m.p(x, y, a!).p(x, y - 1, b!); if (art === 2) m.p(x + 1, y, a!); }
  return m.rand(zeit === 3 ? '#54647f' : '#1f3a2c').c;
}

// ---------- Auswahl ----------
export interface Wahl { /** Platz nach hinten: 0 genug, 1 zwei Felder, 2 nur eins, dann die kleine Fassung */ klein: number; /** steht im Gras */ gras: boolean; leer: boolean; /** 0 nah, 1 fremdes Land, 2 fremdes Land unter der Maus */ fern: number; /** Der Wind drückt gerade */ wind: boolean; /** im dichten Dorf zurückgenommen, siehe dichte.ts */ matt?: number }
export const FERN = [0, 0.47, 0.19], FERNTON = '#1c2850', GRASTON: Record<Zeit, string[]> = { 0: ['#8ad45a', '#5da63e'], 1: ['#79c24c', '#4f9136'], 2: ['#b5b850', '#8a7f36'], 3: ['#ffffff', '#c3d5e8'] };
const halme = (insel: string, zeit: Zeit): string[] => { const f = zeit === 3 ? undefined : FARBEN[insel]; return f ? [f.gras[1]!, f.tupf[1]!] : GRASTON[zeit]; };
const wahl = (z: number, l: readonly number[]): number => { let q = z * l.reduce((a, b) => a + b, 0); for (let i = 0; i < l.length; i++) if ((q -= l[i]!) < 0) return i; return 0; };
const baum = (n: number): boolean => n === EICHE || n === TANNE;
/** So viele Gestalten gibt es je Art. Mehr sieht niemand, und jede kostet Speicher */
const GESTALTEN = 30;
/** Das fertige Bild für ein Gewächs auf Feld (x, y) */
export function naturbild(insel: string, n: number, x: number, y: number, saat: number, zeit: Zeit, w: Wahl): Fleck {
  const hain = baum(n) ? Math.min(2, Math.max(0, Math.floor((rausch(x / 6, y / 6, saat + 310) - 0.5) * 5 + 1 + zufall(x, y, saat + 311)))) : -1, g = hain < 0 ? (zufall(x, y, saat + 300) * GESTALTEN) | 0 : hain * 12 + ((zufall(x, y, saat + 300) * 12) | 0), /* Bäume halten in Hainen zusammen: heller, gewöhnlicher, dunkler */ z = (i: number): number => zufall(g, n, 300 + i), art = (z(0) * 3) | 0, v = (z(1) * 4) | 0, winter = zeit === 3, form2 = z(7) < 0.24 ? -1 : (z(8) * 4) | 0, fremd = insel ? gewaechs(insel, n, art) : null, bio = !['feuer', 'grotte'].includes(insel), gras = w.gras && bio;
  let form = 0, neig = 0, tint = 0; const tot = baum(n) && !fremd && w.klein < 2 && g === 7;
  if (n === EICHE) form = wahl(z(3), w.klein ? [3, 0, 0, 2, 1.4, 2, 3] : [3, 2.5, 2, 2, 1.4, 2, 3]); else if (n === TANNE) form = wahl(z(3), w.klein ? [0, 2, 0, 0, 0, 3] : [2.5, 2, 1.5, 2.5, 1.6, 3]); else if (n === BUSCH) form = wahl(z(3), [2, 2, 1.4]); else form = wahl(z(3), w.klein > 1 ? [2, 2, 2, 2] : [2, 2, 2, 2, 1.3, 1.5]);
  if (baum(n) && w.klein < 2) { neig = [-2, -1, 0, 0, 1, 2][(z(4) * 6) | 0]!; tint = z(5) < 0.7 ? [1, 0, 2][hain]! : z(5) < 0.8 ? 3 : 0; } const blaetter = zeit === 0 && n === EICHE && art === 1 && z(6) < 0.35 ? 2 : art; // nicht jede dritte Eiche blüht rosa
  const moos = gras && z(6) < 0.4, kern = [insel, n, winter && fremd ? 'w' : zeit, w.leer ? 'l' + v : fremd ? art + '.' + form2 : tot ? 't' + art : form + '.' + blaetter, w.klein > 1 ? 'k' : neig + '.' + tint, moos ? 'm' : '', gras ? v : '-'].join(), k = kern + w.fern + (w.wind ? 'w' : '') + (w.matt ? 'm' + w.matt : ''), stufe = w.matt ?? 0, blatt = mappe(zeit, stufe), schon = blatt.da.get(k); if (schon) return schon;
  if (stufe) { // eine Zwischenstufe mischt sich aus dem kräftigen und dem ganz matten Bild, beide liegen schon auf Blättern
    const voll = naturbild(insel, n, x, y, saat, zeit, { ...w, matt: 0 }); let f: Fleck; if (stufe === STUFEN) { const b = hole(voll), c = beruhige(b, stufe); f = lege(blatt, c, voll.r); b.width = c.width = 0; }
    else { const ganz = naturbild(insel, n, x, y, saat, zeit, { ...w, matt: STUFEN }); f = platz(blatt, voll.b, voll.h, voll.r); const g = f.c.getContext('2d')!; male(g, voll, f.x, f.y); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = stufe / STUFEN; male(g, ganz, f.x, f.y); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } blatt.da.set(k, f); return f;
  }
  const nackt = blatt.da.get(kern + '0'); let b = nackt && hole(nackt), r = 8, geteilt = false; const breit = (c: HTMLCanvasElement): number => Math.round(c.width * 0.36);
  if (!b) {
    if (w.leer) b = baum(n) ? stumpf(zeit, bio ? v : 0) : n === BUSCH ? (fremd ?? strauch(zeit, form, art, true)) : schotter(zeit, art), geteilt = !!fremd;
    else if (fremd) { const q = form2 < 0 ? null : fremdform(insel, n, art, form2); b = q ?? fremd; geteilt = !q; if (winter) b = verschneit(b, art); if (baum(n) && w.klein > 1) b = schoessling(b, 19); }
    else if (n === EICHE) b = w.klein > 1 ? schoessling(laubbaum(zeit, 5, blaetter), 18) : tot ? totholz(zeit, art) : laubbaum(zeit, form, blaetter), geteilt = form === 6;
    else if (n === TANNE) b = w.klein > 1 ? schoessling(nadelbaum(zeit, form % 2 ? 1 : 5, art), 19) : tot ? totholz(zeit, art) : nadelbaum(zeit, form, art), geteilt = form === 5;
    else b = n === BUSCH ? strauch(zeit, form, art, false) : stein(zeit, form, art, n === ADER, moos);
    if (neig) b = neige(mitRand(b, 2), neig); if (tint && !winter) b = toene(b, ['', '#ffe070', '#0c4048', '#ff9040'][tint]!, tint === 3 ? 0.07 : 0.12);
    if (gras) b = fuss(b, halme(insel, zeit), v + form * 4, w.leer || !baum(n) ? b.width * 0.36 : 5), geteilt = false;
  }
  r = w.leer ? 6 : !fremd && w.klein < 2 && baum(n) && !tot ? (n === EICHE ? LAUBFORM[form]?.r ?? 9 : form === 4 ? 9 : NADELFORM[form]?.[6] ?? 8) : !fremd && (n === FELS || n === ADER) ? STEINFORM[form]!.r : tot ? 6 : insel === 'ring' || insel === 'duenen' || insel === 'herz' ? 8 : Math.min(13, breit(b));
  let c = b; if (w.wind) c = neige(mitRand(b, 1), 1.4); if (w.fern) c = toene(c, FERNTON, FERN[w.fern]!); const f = lege(blatt, c, r); blatt.da.set(k, f); if (c !== b) c.width = 0; if (!geteilt) b.width = 0; return f;
}
/** Schnee liegt obenauf */
export function verschneit(b: HTMLCanvasElement, art: number): HTMLCanvasElement {
  const m = new Maler(b.width, b.height); m.g.drawImage(b, 0, 0); const d = m.g.getImageData(0, 0, b.width, b.height).data;
  for (let x = 0; x < b.width; x++) for (let y = 0; y < b.height * 0.7; y++) if (d[(y * b.width + x) * 4 + 3]! > 100) { const h = 3 + ((zufall(x, art) * 3) | 0); m.r(x, y + 1, 1, h, '#ffffff').p(x, y + 1 + h, '#c9dbec'); break; }
  return m.c;
}
/** Dasselbe Bild im Schatten fremden Landes, für Truhen, Zelte und Hindernisse */
export function fernbild(b: HTMLCanvasElement, fern: number): HTMLCanvasElement { if (!fern) return b; let l = ferne.get(b); if (!l) ferne.set(b, (l = [])); return (l[fern] ??= toene(b, FERNTON, FERN[fern]!)); }
const ferne = new WeakMap<HTMLCanvasElement, HTMLCanvasElement[]>();

const pfaehle = new Map<string, HTMLCanvasElement>();
/** Grenzpfahl: 0 gerade, 1 und 2 schief, 3 bemoost, 4 mit Kranz, 5 mit Vogel; Gras am Fuß */
export function pfahlbild(farbe: string, zeit: Zeit, v: number, gras: boolean, insel = ''): HTMLCanvasElement {
  const k = farbe + zeit + v + gras + insel; let c = pfaehle.get(k); if (c) return c; const w = zeit === 3, b = grenzbild(farbe, w), m = new Maler(15, 20); m.g.drawImage(v === 1 || v === 2 ? neige(mitRand(b, 3), v === 1 ? -2 : 2) : mitRand(b, 3), 0, 6);
  if (v === 3 && !w) m.r(5, 15, 2, 3, '#7fae4a').p(5, 14, '#a8d468').r(6, 17, 3, 1, '#5c8a38'); if (v === 4) { const y = volk(farbe) === 3 ? 16 : 12; m.r(4, y, 7, 2, w ? '#4f8074' : '#4f9f3c').p(5, y, '#ffe05a').p(7, y + 1, '#ff8fb0').p(9, y, '#ffffff'); }
  if (v === 5) m.r(6, 3, 4, 3, '#5a4a52').r(9, 2, 3, 3, '#5a4a52').p(12, 3, '#f0a030').p(10, 3, '#ffffff').r(6, 5, 3, 1, '#d8785a').r(4, 3, 2, 1, '#33222a');
  c = gras ? fuss(m.c, halme(insel, zeit), v, 5) : m.c; pfaehle.set(k, c); return c;
}
