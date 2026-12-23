// Alle Pixelbilder entstehen hier im Programm: Gebäude, Bäume, Leute, Tiere, Warenzeichen
import { FACH, HOLZW, STEINW, dach, fenster as fensterV, haube, maleBurg, mische, schmuck, tracht, tuer as tuerV, volk, wand as wandV } from './baustil.ts';
import type { Wand } from './baustil.ts';
import type { Typ, Ware } from './daten.ts';
import { zufall } from './karte.ts';
import { volkshaus } from './volksbild.ts';

const RAND = '#2a1b26';
export const leinwand = (b: number, h: number): HTMLCanvasElement => { const c = document.createElement('canvas'); c.width = b; c.height = h; return c; };
const hex = (f: string): [number, number, number] => [parseInt(f.slice(1, 3), 16), parseInt(f.slice(3, 5), 16), parseInt(f.slice(5, 7), 16)];
export const ton = (f: string, k: number): string => '#' + hex(f).map((v) => Math.max(0, Math.min(255, Math.round(k > 1 ? v + (255 - v) * (k - 1) : v * k))).toString(16).padStart(2, '0')).join('');

/** Kleiner Maler auf einer Pixelfläche */
export class Maler {
  c: HTMLCanvasElement; g: CanvasRenderingContext2D; b: number; h: number;
  constructor(b: number, h: number) { this.b = b; this.h = h; this.c = leinwand(b, h); this.g = this.c.getContext('2d', { willReadFrequently: true })!; }
  p(x: number, y: number, f: string): this { this.g.fillStyle = f; this.g.fillRect(x | 0, y | 0, 1, 1); return this; }
  r(x: number, y: number, b: number, h: number, f: string): this { this.g.fillStyle = f; this.g.fillRect(x | 0, y | 0, b | 0, h | 0); return this; }
  /** Kreis oder Ei, beleuchtet von links oben, mit den drei Tönen f[0] hell, f[1] mittel, f[2] dunkel */
  ball(mx: number, my: number, rx: number, ry: number, f: readonly string[], korn = 0, saat = 0): this {
    for (let y = Math.floor(my - ry); y <= my + ry; y++) for (let x = Math.floor(mx - rx); x <= mx + rx; x++) {
      const u = (x + 0.5 - mx) / rx, v = (y + 0.5 - my) / ry; if (u * u + v * v > 1) continue;
      const l = -u * 0.55 - v * 0.8 + (zufall(x, y, saat) - 0.5) * korn; this.p(x, y, l > 0.35 ? f[0]! : l > -0.3 ? f[1]! : f[2]!);
    }
    return this;
  }
  /** Dunkler Rand um alles Gemalte */
  rand(f = RAND): this {
    const d = this.g.getImageData(0, 0, this.b, this.h), voll = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < this.b && y < this.h && d.data[(y * this.b + x) * 4 + 3]! > 100;
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.b; x++) if (!voll(x, y) && (voll(x - 1, y) || voll(x + 1, y) || voll(x, y - 1) || voll(x, y + 1))) this.p(x, y, f);
    return this;
  }
  karte(x: number, y: number, z: readonly string[], f: Record<string, string>): this { z.forEach((q, j) => [...q].forEach((c, i) => { if (f[c]) this.p(x + i, y + j, f[c]!); })); return this; }
}

// ---------- Warenzeichen, 12 × 12 ----------
const W: Record<Ware | 'leute' | 'grenzstein' | 'land', [readonly string[], Record<string, string>]> = {
  holz: [['            ', '      bbbbb ', '    bbabbbhh', '  bbbabbbhrh', ' bbabbbbbhhh', ' hhbbabbbbb ', 'hrrhbbbabb  ', 'hrrhabbb    ', ' hhbbb      '], { a: '#6b3f22', b: '#9a5f32', h: '#eec98a', r: '#c99350' }],
  stein: [['            ', '    hhhh    ', '  hhmmmmm   ', ' hmmmmmmmd  ', ' hmmmhmmmdd ', 'hmmmmmmmmdd ', 'hmmdmmmmddd ', 'mmmmmmdmddd ', ' ddmmmddddd ', '  ddddddd   '], { h: '#e4e3dc', m: '#b0aeaa', d: '#797682' }],
  korn: [['     gg     ', '  g ghhg g  ', ' ghgghhghg  ', ' ghhghhghhg ', '  ghghhghg  ', ' gg hhhh gg ', '  ghghhghg  ', '   ggssgg   ', '     ss     ', '    ssss    ', '   s ss s   '], { g: '#d9982a', h: '#ffd95c', s: '#a8762c' }],
  brot: [['            ', '            ', '   oooooo   ', '  ohhohhoo  ', ' ohhohhohoo ', 'ohhohhohoood', 'oohooooooodd', 'ooooooooodd ', ' oooooodddd ', '  dddddd    '], { h: '#f8d48e', o: '#d48a3e', d: '#96552a' }],
  brett: [['            ', '      hhhhh ', '    hhooooo ', '  hhooooodd ', ' hoooooddhh ', ' ooooddhhoo ', ' odddhhooood', '  hhhoooodd ', ' hooooodd   ', ' oooodd     ', '  ddd       '], { h: '#ffdf9e', o: '#e0a95c', d: '#a16b35' }],
  kohle: [['            ', '     mm     ', '    mhhm    ', '   mhmmdd   ', '  mmmmmddm  ', ' mhhdmmdmmm ', ' mhmmdddmhm ', 'mmmmmddmmmmd', 'dmmmdddmmmdd', ' dddddddddd '], { h: '#8b8ca6', m: '#4a4a5e', d: '#26263a' }],
  erz: [['            ', '    mmmm    ', '  mmhmmoo   ', ' mhmmmoOod  ', ' mmoommood  ', 'mmoOoommmdd ', 'mmmoommoodd ', 'mmmmmmoOodd ', ' dmmmmmoddd ', '  dddddddd  '], { h: '#c9b8b0', m: '#8f7f80', d: '#5e4f5a', o: '#d9793a', O: '#ffc07a' }],
  eisen: [['            ', '            ', '   hhhhhhh  ', '  hwwwwwhm  ', ' hwwwwwhmm  ', 'hhhhhhhmmd  ', 'mmmmmmmmd   ', 'mmmmmmmd    ', 'dddddddd    '], { w: '#ffffff', h: '#cfe0ee', m: '#8fa4bd', d: '#566783' }],
  muenze: [['            ', '    gggg    ', '  gghhhhgg  ', ' ghhggggogg ', ' ghgghhgoog ', 'ghggh gggoog', 'ghggh gggoog', ' ghgghhgoog ', ' gghggggoog ', '  ggoooogg  ', '    dddd    '], { h: '#fff1a0', g: '#f6be35', o: '#cf8a22', d: '#97591d' }],
  staerke: [[' w        w ', ' hw      wh ', '  hw    wh  ', '   hw  wh   ', '    hwwh    ', '     wh     ', '    whhw    ', ' g wh  hw g ', '  gh    hg  ', '  bg    gb  ', ' b  g  g  b '], { w: '#ffffff', h: '#a9bbd0', g: '#eab12f', b: '#8a5230' }],
  wolle: [['            ', '    wwww    ', '  wwwhwwwg  ', ' wwhwwwwwgg ', ' whwwgwwwwg ', 'wwwwgwwwhwgg', 'wwhwwwwgwwgg', ' wwwwhwwwgg ', ' gwwwwwgggg ', '  gggggggg  '], { w: '#fff8ea', h: '#ffffff', g: '#cbbfae' }],
  tuch: [['            ', '  hhhhhhh   ', ' hrrrrrrrd  ', ' hryrryrrdd ', ' hrrrrrrrdd ', ' hyrryrrydd ', ' hrrrrrrrdd ', ' hryrryrrdd ', ' rrrrrrrrdd ', '  dddddddd  '], { h: '#ff9fc0', r: '#d9487a', d: '#8f2a56', y: '#ffe07a' }],
  ton: [['            ', '            ', '    hhhh    ', '   hmmmmm   ', '  hmmmmmmd  ', ' hmmmmmmmdd ', ' mmmhmmmmdd ', 'hmmmmmmmdddd', 'mmmmmdmmmddd', ' dddddddddd '], { h: '#dc9468', m: '#b0683c', d: '#7a4428' }],
  ziegel: [['            ', '  hhhhhhhh  ', ' hrrrrrrrrd ', ' rrrrrrrrdd ', ' dddddddddd ', 'hhhhh hhhhhh', 'rrrrd rrrrrd', 'rrrrd rrrrrd', 'ddddd dddddd'], { h: '#f59a70', r: '#d0583a', d: '#8a3428' }],
  glas: [['            ', '    hhhh    ', '    gwgg    ', '     wg     ', '    gwgg    ', '   gwgggd   ', '  gwgggggd  ', '  gwggwggd  ', '  ggggwggd  ', '   gggggd   ', '    dddd    '], { h: '#a5703f', g: '#8fe0e0', w: '#ffffff', d: '#4f9fae' }],
  gold: [['            ', '            ', '     hh     ', '    hwgg    ', '   hggggo   ', '    oooo    ', '  hh   hh   ', ' hwgg hwgg  ', 'hggggohgggo ', ' oooo  oooo '], { h: '#fff1a0', w: '#ffffff', g: '#ffc62e', o: '#c0791a' }],
  schmuck: [['   r wr r   ', '   rrwrr    ', '    rRR     ', '   gggg     ', '  gh  go    ', ' gh    go   ', ' g      o   ', ' g      o   ', ' gg    oo   ', '  gg  oo    ', '   gooo     '], { r: '#ff6a9a', w: '#ffffff', R: '#b0305e', g: '#ffd24a', h: '#fff1a0', o: '#c98a22' }],
  stahl: [['            ', '      www   ', '    wwhhm   ', '  wwhhmmmd  ', 'wwhhmmmmdd  ', 'whmmmmddb   ', ' mmmddbbm   ', '  ddbbmmmd  ', '   bmmmddd  ', '    mddd    ', '     d      '], { w: '#ffffff', h: '#c4dcf4', m: '#7f9fc8', d: '#44608c', b: '#2f4470' }],
  kristall: [['      w     ', '     whv    ', '     whv    ', '  w  whv    ', ' whv whvd w ', ' whv whvdwhv', ' whvdwhvdwhv', ' whvdwhvdwhv', '  vvdhvvdvv ', '   ddddddd  '], { w: '#ffffff', h: '#d9b0ff', v: '#9a62e0', d: '#5a34a0' }],
  leute: [['            ', '    kkkk    ', '   kssssk   ', '   sssssk   ', '   sbsbss   ', '   ssssss   ', '    ssss    ', '  rrrrrrrr  ', ' rrrrrrrrrr ', ' srrrrrrrrs ', '  rrrrrrrr  '], { k: '#7a4a28', s: '#f4c79a', b: '#33222a', r: '#d8432f' }],
  grenzstein: [['    hhhh    ', '   hmmmmd   ', '   hmmmmd   ', '   hmmmmd   ', '   rrrrrR   ', '   rrrrrR   ', '   hmmmmd   ', '   hmmmmd   ', '  hhmmmmdd  ', ' gggggggggg ', '  GGGGGGGG  '], { h: '#fffbe8', m: '#e2d8c0', d: '#a89a8c', r: '#e8503a', R: '#a02f2c', g: '#78b83e', G: '#4c8a34' }],
  land: [['  w  www  w ', ' gg gggg gg ', 'gggggggggggg', 'ghggggghgggg', 'gggghggggggg', 'gghgggggghgg', 'gggggghggggg', 'bbbbbbbbbbbb', 'bdbbbbdbbbdb', 'bbbbdbbbbbbb', ' dd bbbb dd '], { w: '#ffffff', g: '#6fb53c', h: '#a4dc58', b: '#9a6238', d: '#70402a' }],
};
const zwischen = new Map<string, HTMLCanvasElement>();
const merke = (k: string, f: () => HTMLCanvasElement): HTMLCanvasElement => { let c = zwischen.get(k); if (!c) zwischen.set(k, (c = f())); return c; };
export const zeichen = (w: keyof typeof W): HTMLCanvasElement => merke('w' + w, () => { const m = new Maler(14, 14); m.karte(1, 1, W[w][0], W[w][1]); return m.rand().c; });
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

// ---------- Gebäude, 32 × 44; Grundfläche sind die unteren 32 × 32 ----------
const kamin = (m: Maler, x: number, y: number, winter: boolean): void => { m.r(x, y, 5, 9, '#a39a94').r(x, y, 1, 9, '#d6cfc4').r(x + 4, y, 1, 9, '#6e6672').r(x, y + 3, 5, 1, '#7c7580').r(x, y + 6, 5, 1, '#7c7580').r(x - 1, y, 7, 2, winter ? '#ffffff' : '#c4bbae').r(x + 1, y, 3, 1, '#2a1b26'); };
const staemme = (m: Maler, x: number, y: number, n = 3): void => { for (let i = 0; i < n; i++) { const a = x + (i % 2) * 2, b = y - i * 3; m.r(a, b, 9, 3, '#9a5f32').r(a, b, 9, 1, '#c08047').r(a, b + 2, 9, 1, '#6b3f22').r(a, b, 2, 3, '#eec98a').p(a, b + 1, '#c99350'); } };
const fass = (m: Maler, x: number, y: number): void => { m.r(x, y, 6, 7, '#a5683a').r(x, y, 1, 7, '#cf9257').r(x + 5, y, 1, 7, '#6f4229').r(x, y + 1, 6, 1, '#5b6076').r(x, y + 5, 6, 1, '#5b6076').r(x + 1, y, 4, 1, '#6f4229'); };
/** Ein Gebäude. gr ist die Wuchsstufe 0 bis 6: 0 schlicht, 1 bunt mit Laterne, 2 Gaube und Firstschmuck, 3 zweites Stockwerk, 4 Türmchen, 5 drittes Stockwerk und Fahne, 6 vergoldet */
export const hausbild = (t: Typ, farbe: string, winter: boolean, phase = 0, gr = 0): HTMLCanvasElement => merke('h' + t + farbe + winter + phase + '.' + gr, () => {
  const v = volk(farbe), bild = phase & 1, wand = (m: Maler, x: number, y: number, b: number, h: number, w: Wand): void => wandV(m, x, y, b, h, w, v), tuer = (m: Maler, x: number, y: number): void => tuerV(m, x, y, v), fenster = (m: Maler, x: number, y: number): void => fensterV(m, x, y, v, gr >= 6);
  const OB = gr ? 38 : 8, e = gr >= 5 ? 18 : gr >= 3 ? 9 : 0, m = new Maler(34, 46 + OB); m.g.translate(0, OB); // e: so viel höher ist das Haus
  /** Dach samt neuem Stockwerk darunter */
  const oben = (m: Maler, x: number, y: number, b: number, h: number, f: string, wi: boolean, sch: number, saat: number, art: Wand): void => {
    const F = gr ? f : mische(f, '#8a7a62', 0.4), mx = x + (b >> 1), first = y - e - [5, 1, 2, 0][v < 0 ? 3 : v]!;
    if (gr >= 4) { const tx = x + b - 8; wand(m, tx - 4, y - e - 7, 8, h + 7, STEINW); m.r(tx - 1, y - e - 4, 2, 3, '#ffd96a'); haube(m, tx, y - e - 6, 5, v < 0 ? farbe : F, wi, v, gr >= 6); }
    if (gr >= 6) { const tx = x + 7; wand(m, tx - 3, y - e - 3, 7, h + 3, STEINW); haube(m, tx, y - e - 2, 4, v < 0 ? farbe : F, wi, v, true); }
    if (e) { wand(m, x + 2, y + h - 1 - e, b - 4, e + 1, art); for (let k = 0; k < e; k += 9) for (let q = x + 5; q < x + b - 8; q += 8) fenster(m, q, y + h + 2 - e + k); m.r(x + 1, y + h + 8 - e, b - 2, 1, ton(farbe, 0.8)); if (e > 9) m.r(x + 1, y + h - 1, b - 2, 1, ton(farbe, 0.8)); }
    dach(m, x, y - e, b, h, F, wi, sch, saat, v);
    if (!gr) for (const [i, j] of [[0.3, 0.55], [0.6, 0.75]] as const) m.r(x + b * i, y + h * j, 4, 3, '#a5835a').r(x + b * i, y + h * j, 4, 1, '#c9a878').p(x + b * i, y + h * j + 1, '#5f3626');
    if (gr >= 2) { const gx = mx - 4, gy = y - e + Math.round(h * 0.42); m.r(gx, gy, 8, 8, '#5f3626').r(gx + 1, gy, 6, 7, v < 0 ? '#ecd3a0' : ['#b87a45', '#ffffff', '#f2cf8e', '#8a849c'][v]!); for (let i = 0; i < 4; i++) m.r(gx - 1 + i, gy - 1 - i, 10 - i * 2, 1, ton(farbe, i ? 1.2 : 0.8)); fenster(m, gx + 2, gy + 1); schmuck(m, mx, first, v, gr >= 6); }
    if (gr >= 5) { const px = x + 5; m.r(px, y - e - 9, 1, 14, '#7d4b2d').r(px - 6, y - e - 9 + bild, 6, 5, farbe).r(px - 6, y - e - 9 + bild, 6, 1, ton(farbe, 1.35)).p(px, y - e - 10, '#ffd048'); }
    if (gr >= 6) m.r(x + 1, y - e + h - 2, b - 2, 2, '#ffd048').r(x + 1, y - e + h - 2, b - 2, 1, '#fff2a8');
  };
  const O = '#d9682f', R = '#c24a34', G = '#8a8f9e', S = '#d9a440';
  const w = winter; // alles sitzt um 1 versetzt, damit der Rand passt
  switch (t) {
    case 'haus': kamin(m, 23, 4 - e, w); wand(m, 5, 27, 24, 14, FACH); oben(m, 3, 10, 28, 18, R, w, 3, 2, FACH); tuer(m, 14, 32); fenster(m, 7, 31); fenster(m, 22, 31); m.r(6, 40, 4, 2, '#5aa03c').p(7, 39, '#ff7a9a').p(9, 39, '#ffe07a'); break;
    case 'holzfaeller': wand(m, 4, 27, 20, 14, HOLZW); oben(m, 2, 13, 24, 15, '#7f9a4a', w, 3, 3, HOLZW); tuer(m, 7, 32); fenster(m, 16, 31); staemme(m, 21, 38, 4); m.r(18, 36, 1, 5, '#e6bd7c').r(17, 35, 3, 2, '#cfe0ee'); break;
    case 'steinbruch': wand(m, 3, 28, 16, 13, STEINW); oben(m, 1, 15, 20, 14, G, w, 2, 4, STEINW); tuer(m, 6, 32); m.r(27, 10, 2, 28, '#7d4b2d').r(17, 10, 13, 2, '#a5703f').r(18, 12, 1, 12, '#e6d9b8').r(15, 24, 7, 5, '#cfc8bb').r(15, 28, 7, 1, '#7c7580'); m.ball(25, 37, 5, 4, ['#e4e0d4', '#b0aaa4', '#77727e'], 0.3, 4).ball(19, 39, 3, 2.6, ['#e4e0d4', '#b0aaa4', '#77727e'], 0.3, 5); break;
    case 'hof': wand(m, 3, 27, 18, 14, HOLZW); oben(m, 1, 11, 22, 17, S, w, 3, 5, HOLZW); m.r(8, 31, 9, 10, '#4c2b20').r(9, 32, 3, 9, '#8a5230').r(13, 32, 3, 9, '#8a5230'); m.ball(26, 35, 5.5, 5.5, ['#ffe07a', '#e5b03c', '#a8762c'], 0.8, 5).r(21, 40, 11, 1, '#a8762c'); m.r(23, 24, 1, 7, '#7d4b2d').r(20, 24, 7, 1, '#7d4b2d').ball(23.5, 22, 2.4, 2.4, ['#f8d48e', '#e5b03c', '#a8762c']).r(21, 19, 6, 1, '#7a4a28').r(22, 17, 4, 2, '#7a4a28'); break;
    case 'fischer': wand(m, 4, 26, 19, 13, HOLZW); oben(m, 2, 12, 23, 15, '#4f8fb0', w, 3, 6, HOLZW); tuer(m, 7, 30); fenster(m, 15, 30); m.r(2, 39, 30, 2, '#b98349').r(2, 41, 30, 1, '#6f4229').r(26, 20, 1, 19, '#7d4b2d'); for (let i = 0; i < 6; i++) m.r(27 + (i % 2), 22 + i * 2, 4 - (i % 2), 1, '#e8e2d0'); m.r(24, 36, 5, 2, '#8fc4dc').p(29, 36, '#5a8fb0').p(24, 36, '#ffffff'); break;
    case 'saegewerk': wand(m, 3, 27, 27, 14, HOLZW); oben(m, 1, 12, 31, 16, O, w, 3, 7, HOLZW); m.r(7, 31, 13, 10, '#3a2028'); m.ball(13.5, 37, 4.6, 4.6, ['#ffffff', '#c9d6e4', '#8c9bb0']).p(13, 37, '#5b6076').r(6, 38, 15, 2, '#e0a95c').r(6, 40, 15, 1, '#a16b35'); if (bild) m.p(10, 34, '#fff').p(16, 40, '#fff'); else m.p(16, 34, '#fff').p(10, 40, '#fff'); for (let i = 0; i < 3; i++) m.r(22, 39 - i * 2, 9, 2, '#e0a95c').r(22, 39 - i * 2, 9, 1, '#ffdf9e'); break;
    case 'backhaus': kamin(m, 4, 3 - e, w); wand(m, 4, 27, 25, 14, FACH); oben(m, 2, 11, 29, 17, '#b8573a', w, 3, 8, FACH); tuer(m, 8, 32); m.r(18, 31, 9, 9, '#8f8790').r(19, 32, 7, 8, '#4a2a26').r(20, 35, 5, 4, bild ? '#ffb03a' : '#ff8a2e').r(21, 36, 3, 3, '#ffe07a'); m.r(17, 24, 6, 4, '#d48a3e').r(17, 24, 6, 1, '#f8d48e'); break;
    case 'traeger': wand(m, 5, 27, 24, 14, FACH); oben(m, 3, 12, 28, 16, farbe, w, 4, 9, FACH); m.r(11, 31, 12, 10, '#4c2b20').r(12, 32, 10, 9, '#6f4229'); m.r(3, 37, 6, 5, '#c98d52').r(3, 37, 6, 1, '#ffdf9e').r(3, 39, 6, 1, '#7d4b2d'); fass(m, 24, 35); if (gr < 2) m.r(16, 3 - e, 1, 10, '#7d4b2d').r(17, 3 - e + bild, 7, 4, farbe).r(17, 3 - e + bild, 7, 1, ton(farbe, 1.35)); break;
    case 'markt': for (const x of [4, 28]) m.r(x, 20, 2, 21, '#7d4b2d'); m.r(5, 31, 24, 10, '#a56a3a').r(5, 31, 24, 2, '#e0a95c').r(5, 36, 24, 1, '#6f4229'); for (let i = 0; i < 7; i++) { const c = i % 2 ? '#fff3dc' : farbe; m.r(2 + i * 4 + (i ? 1 : 0), 11, 4, 13, c).r(2 + i * 4 + (i ? 1 : 0), 24, 4, 1, ton(c, 0.7)).r(3 + i * 4, 25, 2, 1, ton(c, 0.8)); } m.r(2, 11, 30, 2, w ? '#ffffff' : '#ffffff55').r(2, 21, 30, 1, '#00000030'); if (w) m.r(4, 13, 9, 2, '#fff').r(17, 13, 11, 1, '#fff'); m.ball(9, 30, 2.4, 2.2, ['#ffb0a8', '#f04a5a', '#a5304a']).ball(14, 30, 2.4, 2.2, ['#ffe07a', '#e5b03c', '#a8762c']).ball(19, 30, 2.4, 2.2, ['#c8ee74', '#72bd42', '#3f8540']).r(23, 28, 5, 3, '#d48a3e').r(23, 28, 5, 1, '#f8d48e'); if (e) { m.r(6, 12 - e, 22, e, '#7d4b2d'); wand(m, 7, 11 - e, 20, e + 1, FACH); for (let k = 0; k < e; k += 9) for (const x of [9, 15, 21]) fenster(m, x, 14 - e + k); dach(m, 4, 2 - e, 26, 11, farbe, w, 3, 31, v); schmuck(m, 17, (v === 0 ? -4 : 1) - e, v, gr >= 6); } if (gr >= 2) for (const x of [2, 30]) { m.r(x, 5, 1, 8, '#7d4b2d').r(x + 1, 5 + bild, 4, 4, x === 2 ? '#ffd048' : farbe); } if (gr >= 4) { wand(m, 23, -2 - e, 7, 14 + e, STEINW); haube(m, 26, -1 - e, 4, farbe, w, v, gr >= 6); } if (gr === 2) m.r(11, 4, 13, 8, '#7d4b2d').r(12, 5, 11, 6, '#e0a95c').ball(17.5, 8, 2.4, 2.4, ['#fff1a0', '#f6be35', '#cf8a22']); if (gr >= 6) m.r(2, 22, 30, 2, '#ffd048').r(2, 22, 30, 1, '#fff2a8'); break;
    case 'kohlemine': case 'erzmine': case 'goldmine': {
      const g = ['#d6cdbd', '#a39a94', '#6b6472'], c = t === 'kohlemine' ? ['#8b8ca6', '#3c3c50', '#20202e'] : t === 'goldmine' ? ['#fff1a0', '#ffc62e', '#c0791a'] : ['#ffc07a', '#d9793a', '#8a4526'];
      m.ball(16, 28, 14.5, 14, g, 0.35, 6).ball(10, 18, 7, 7, g, 0.35, 7).ball(22, 20, 6, 7, [g[1]!, g[1]!, g[2]!], 0.35, 8); if (w) m.ball(10, 14, 6, 3, ['#ffffff', '#ffffff', '#d5e4f2']).ball(22, 16, 5, 2.6, ['#ffffff', '#f0f6fc', '#d5e4f2']);
      m.r(9, 27, 14, 14, '#2a1b26').r(8, 25, 16, 3, '#a5703f').r(8, 25, 16, 1, '#d39a5c').r(8, 28, 3, 13, '#7d4b2d').r(21, 28, 3, 13, '#7d4b2d'); m.r(11, 39, 10, 1, '#8c8fa0').r(3 + bild, 0, 0, 0, '#000');
      m.r(12 + bild, 34, 8, 5, '#6d7488').r(12 + bild, 34, 8, 1, '#a9b4c8').ball(16 + bild, 33.5, 3.5, 2.5, c).p(14 + bild, 39, '#2a1b26').p(18 + bild, 39, '#2a1b26'); m.ball(27, 38, 4, 3.4, c, 0.4, 3); if (gr >= 2) { for (let y = 0; y < 16 + e; y++) { const q = Math.round(((y + 1) / (16 + e)) * 7); m.r(15 - q, 6 - e + y, 2, 1, '#a5703f').r(16 + q, 6 - e + y, 2, 1, '#6f4229'); } m.r(11, 14, 12, 2, '#a5703f').ball(16.5, 6 - e, 4, 4, ['#cfe0ee', '#8fa4bd', '#566783']).r(16, 5 - e, 2, 2, '#2a1b26'); } if (gr >= 3) { wand(m, 1, 28 - e, 9, 13 + e, HOLZW); fenster(m, 3, 32 - e); dach(m, 0, 20 - e, 11, 9, farbe, w, 1, 33, v); } if (gr >= 4) { wand(m, 24, 20 - e, 8, 21 + e, STEINW); haube(m, 28, 21 - e, 5, farbe, w, v, gr >= 6); fenster(m, 26, 25 - e); } if (gr >= 5) m.r(17, -7 - e, 1, 9, '#7d4b2d').r(18, -7 - e + bild, 6, 4, farbe); if (gr >= 6) m.r(8, 24, 16, 2, '#ffd048').r(8, 24, 16, 1, '#fff2a8'); break;
    }
    case 'schmelze': wand(m, 3, 27, 15, 14, STEINW); oben(m, 1, 14, 19, 14, '#6f5a78', w, 2, 10, STEINW); tuer(m, 6, 32); for (let y = 8 - e; y < 41; y++) { const b = 5 + (Math.max(0, y - 8) / 33) * 3; for (let x = -b; x < b; x++) m.p(24 + x, y, ((y + 40) % 4 === 3) ? '#7a4238' : x < -b * 0.4 ? '#dc8a68' : x < b * 0.45 ? '#b8604a' : '#7a4238'); } m.r(18, 7 - e, 12, 3, w ? '#fff' : '#8f8790').r(20, 7 - e, 8, 1, '#2a1b26').r(20, 31, 8, 9, '#3a2028').r(21, 33, 6, 6, bild ? '#ffb03a' : '#ff7a26').r(22, 35, 4, 4, '#ffe88a'); break;
    case 'kaserne': wand(m, 3, 20, 28, 21, STEINW); if (e) { wand(m, 9, 14 - e, 16, e + 8, STEINW); for (let i = 0; i < 3; i++) m.r(8 + i * 6, 9 - e, 5, 6, '#b3aba0').r(8 + i * 6, 9 - e, 5, 1, w ? '#ffffff' : '#ece6d6').r(12 + i * 6, 9 - e, 1, 6, '#7c7580'); for (let k = 0; k < e; k += 9) fenster(m, 14, 17 - e + k); } for (let i = 0; i < 5; i++) m.r(2 + i * 6, 14, 5, 7, '#b3aba0').r(2 + i * 6, 14, 5, 1, w ? '#ffffff' : '#ece6d6').r(6 + i * 6, 14, 1, 7, '#7c7580'); m.r(13, 30, 8, 11, '#4c2b20').r(14, 31, 6, 10, '#8a5230').r(16, 31, 1, 10, '#5f3626'); for (const x of [6, 23]) m.r(x, 24, 5, 11, farbe).r(x, 24, 1, 11, ton(farbe, 1.3)).r(x + 2, 27, 1, 4, '#ffe9a8').p(x, 35, farbe).p(x + 4, 35, farbe); if (v >= 0) { for (const x of gr >= 4 ? [5, 28] : gr >= 1 ? [28] : []) { wand(m, x - 4, 12 - (gr >= 6 ? 8 : 0), 8, 29, STEINW); haube(m, x, 13 - (gr >= 6 ? 8 : 0), 5, farbe, w, v, gr >= 6); m.r(x - 1, 17, 2, 4, '#ffd96a'); } } if (gr >= 6) m.r(4, 21, 26, 1, '#ffd048'); m.r(17, 2 - e, 1, 13 - (e ? 5 : 0), '#7d4b2d').r(18, 2 - e + bild, 8, 5, farbe).r(18, 2 - e + bild, 8, 1, ton(farbe, 1.35)); break;
    case 'schaeferei': wand(m, 3, 27, 19, 14, HOLZW); oben(m, 1, 13, 23, 15, '#b8904a', w, 3, 11, HOLZW); m.r(8, 31, 9, 10, '#4c2b20').r(9, 35, 7, 6, '#e8d5a0'); for (const x of [23, 28, 32]) m.r(x, 33, 1, 8, '#a5703f'); m.r(22, 34, 11, 1, '#c98d52').r(22, 38, 11, 1, '#c98d52').ball(27, 36, 4, 3, ['#ffffff', '#f4ecdc', '#c4b8a4']).r(24, 34, 2, 3, '#4a3a38').p(26, 40, '#4a3a38').p(29, 40, '#4a3a38'); break;
    case 'weberei': wand(m, 4, 27, 25, 14, FACH); oben(m, 2, 12, 29, 16, '#7a6ab8', w, 3, 12, FACH); tuer(m, 6, 32); m.r(14, 30, 1, 11, '#7d4b2d').r(27, 30, 1, 11, '#7d4b2d').r(13, 30, 16, 1, '#a5703f'); for (const [x, f] of [[15, '#d9487a'], [19, '#f6be35'], [23, '#3f8fc8']] as const) m.r(x, 31, 3, 9 - (bild && x === 19 ? 1 : 0), f).r(x, 31, 1, 9, ton(f, 1.4)); break;
    case 'koehler': wand(m, 2, 28, 13, 13, HOLZW); oben(m, 1, 17, 15, 12, '#5f6a4a', w, 2, 13, HOLZW); tuer(m, 5, 32); m.ball(24, 33, 8.5, 9.5, ['#6b5a4a', '#4a3a34', '#2f2428'], 0.5, 4).r(15, 40, 18, 2, '#2f2428').r(22, 36, 5, 5, bild ? '#ffb03a' : '#ff7a26').r(23, 38, 3, 3, '#ffe88a').r(23, 22, 3, 3, '#8a8096'); if (w) m.ball(23, 26, 5, 2, ['#ffffff', '#ffffff', '#d5e4f2']); break;
    case 'lehmgrube': wand(m, 2, 28, 14, 12, HOLZW); oben(m, 1, 16, 16, 13, '#a87a4a', w, 2, 14, HOLZW); tuer(m, 5, 31); m.ball(24, 35, 9, 6, ['#dc9468', '#b0683c', '#7a4428'], 0.4, 4).ball(24, 36, 6, 3.6, ['#7a4428', '#6a3a24', '#5a3020']).r(28, 22, 1, 13, '#7d4b2d').r(26, 21, 5, 3, '#cfe0ee').r(17, 37, 5, 4, '#a5703f').r(17, 36, 5, 2, '#dc9468'); break;
    case 'ziegelei': wand(m, 3, 28, 17, 13, STEINW); oben(m, 1, 15, 21, 14, '#d0583a', w, 3, 15, STEINW); m.r(7, 32, 8, 9, '#3a2028').r(8, 35, 6, 6, bild ? '#ffb03a' : '#ff7a26').r(10, 38, 3, 3, '#ffe88a'); for (let j = 0; j < 4; j++) for (let i = 0; i < 3 - (j === 3 ? 1 : 0); i++) m.r(21 + i * 4 + (j % 2), 39 - j * 3, 3, 2, '#d0583a').r(21 + i * 4 + (j % 2), 39 - j * 3, 3, 1, '#f59a70'); for (let y = 10 - e; y < 28; y++) m.r(24, y, 5, 1, (y + 40) % 4 === 3 ? '#7a4238' : '#b8604a').p(24, y, '#dc8a68').p(28, y, '#7a4238'); m.r(23, 9 - e, 7, 2, w ? '#ffffff' : '#8f8790'); break;
    case 'glashuette': wand(m, 4, 27, 25, 14, STEINW); oben(m, 2, 13, 29, 15, '#4fb0a8', w, 6, 16, STEINW); m.ball(17, 13 - e, 6, 5, ['#ffffff', '#a8f0ec', '#5fb8c0']).r(12, 15 - e, 10, 2, '#3f8f88'); m.r(6, 31, 8, 10, '#3a2028').r(7, 34, 6, 6, bild ? '#ffb03a' : '#ff7a26').r(9, 37, 3, 3, '#ffe88a'); for (const [x, f] of [[17, '#8fe0e0'], [21, '#ff9fc0'], [25, '#c8ee74']] as const) m.r(x, 36, 3, 4, f).r(x + 1, 34, 1, 2, f).p(x, 36, '#ffffff'); m.r(16, 40, 13, 1, '#a5703f'); break;
    case 'goldschmied': kamin(m, 5, 5 - e, w); wand(m, 4, 27, 25, 14, FACH); oben(m, 2, 12, 29, 16, '#5a3f8a', w, 3, 17, FACH); tuer(m, 7, 32); m.r(16, 30, 11, 8, '#4c2b20').r(17, 31, 9, 6, '#ffe9a8').r(18, 34, 3, 2, '#ffc62e').p(19, 33, '#ff6a9a').r(22, 33, 3, 3, '#ffc62e').p(23, 34, '#5fd4e8').r(16, 38, 11, 2, '#e0a95c'); m.r(20, 21, 7, 6, '#7d4b2d').ball(23.5, 24, 2.5, 2.5, ['#fff1a0', '#f6be35', '#cf8a22']); if (bild) m.p(19, 32, '#ffffff').p(24, 32, '#ffffff'); break;
    case 'stahlwerk': wand(m, 2, 26, 20, 15, STEINW); oben(m, 1, 14, 22, 13, '#4a5a7a', w, 2, 18, STEINW); for (const x of [22, 27]) { for (let y = (x === 22 ? 12 : 6) - e; y < 41; y++) m.r(x, y, 5, 1, (y + 40) % 5 === 4 ? '#3f465c' : '#6d7a98').p(x, y, '#a9b8d4').p(x + 4, y, '#3f465c'); m.r(x - 1, (x === 22 ? 11 : 5) - e, 7, 2, w ? '#ffffff' : '#2f3448').r(x + 1, (x === 22 ? 11 : 5) - e, 3, 1, bild ? '#ff8a2e' : '#2a1b26'); } m.r(5, 30, 13, 11, '#2a1b26').r(6, 36, 11, 4, bild ? '#ffd048' : '#ff8a2e').r(6, 38, 11, 2, '#fff2a8').r(8, 30, 7, 3, '#8fa4bd'); break;
    case 'kristallhuette': wand(m, 4, 28, 20, 13, STEINW); oben(m, 2, 16, 24, 13, '#6a4fb0', w, 3, 19, STEINW); tuer(m, 7, 32); fenster(m, 16, 31); for (const [x, y, h] of [[24, 26, 15], [28, 20, 21], [21, 34, 7]] as const) { m.r(x + 1, y, 2, 2, '#ffffff').r(x, y + 2, 4, h - 2, '#b07aff').r(x, y + 2, 1, h - 2, '#f0dcff').r(x + 3, y + 2, 1, h - 2, '#5a34a0'); if (bild) m.p(x + 1, y + 4, '#ffffff'); } break;
    case 'badehaus': wand(m, 3, 28, 28, 13, STEINW); oben(m, 1, 15, 32, 14, '#8fc4dc', w, 5, 20, STEINW); m.r(12, 31, 11, 10, '#2f6a8a').ball(17.5, 38, 6, 3, ['#d4f8ff', '#6fd0e2', '#3f98c0']).p(14 + bild * 2, 34, '#ffffff').p(19 - bild, 33, '#ffffff').p(17, 31 + bild, '#ffffff'); for (const x of [5, 26]) m.r(x, 32, 4, 8, '#ffffff').r(x, 34, 4, 1, '#e8503a').r(x, 37, 4, 1, '#e8503a'); m.r(14, 9 - e, 7, 7, '#e6dcc4').r(14, 9 - e, 7, 1, '#ffffff').r(16, 11 - e, 3, 3, '#6fd0e2'); break;
    case 'taucher': wand(m, 3, 26, 17, 13, HOLZW); oben(m, 1, 13, 21, 14, '#ff8a5a', w, 3, 21, HOLZW); tuer(m, 6, 30); m.r(2, 39, 30, 2, '#b98349').r(2, 41, 30, 1, '#6f4229').ball(26, 32, 5.5, 5.5, ['#ffe07a', '#d8a03f', '#8a5a24']).ball(26, 32, 3, 3, ['#d4f8ff', '#6fb8d0', '#3a6f90']).r(22, 37, 9, 2, '#b07a30').p(20 + bild, 24, '#c4f4fa').p(24, 22 - bild, '#c4f4fa'); m.ball(14, 38, 2, 1.6, ['#ffffff', '#e4dcf4', '#a99ac8']); break;
    case 'jagdhuette': case 'leuchtturm': case 'windmuehle': case 'runenschmiede': volkshaus(m, t, { farbe, winter, phase, gr, e, v, wand, tuer, fenster, oben }); break;
    case 'steinkreis': m.ball(17, 32, 15, 9, w ? ['#ffffff', '#e4eef8', '#bcd0e4'] : ['#c4b088', '#a8936c', '#7f6b54'], 0.3, 2); for (const [x, y, h] of [[4, 18, 15], [12, 12, 15], [21, 12, 15], [27, 19, 14]] as const) { m.r(x, y, 5, h, '#a9a4a6').r(x, y, 1, h, '#e0dcd0').r(x + 4, y, 1, h, '#6e6876').r(x, y, 5, 1, w ? '#fff' : '#d6cfc4'); m.r(x + 2, y + 4, 1, 5, bild ? '#c8fbff' : '#5fd4e8').p(x + 1, y + 6, '#5fd4e8'); } m.ball(17, 29, 4.4, 5, bild ? ['#ffffff', '#a8f4ff', '#4ab8dc'] : ['#e4fdff', '#6fe0f2', '#2f94bc']); for (const x of [7, 23]) m.r(x, 33, 5, 8, '#b3aba0').r(x, 33, 1, 8, '#e8e4d8').r(x + 4, 33, 1, 8, '#6e6876'); break;
  }
  if (gr >= 1 && t !== 'steinkreis') { // Laterne und Blumen
    m.r(1, 33, 1, 8, '#4c2b20').r(0, 31, 3, 3, '#ffd96a').p(1, 31, '#fff5c0').r(0, 30, 3, 1, '#4c2b20'); for (const [x, f] of [[3, '#ff7a9a'], [5, '#ffe07a'], [30, '#ff7a9a'], [32, '#ffffff']] as const) m.p(x, 41, '#5aa03c').p(x, 40, w ? '#ffffff' : f);
    if (gr >= 3) { m.r(2, 41, 30, 2, '#a9a4a6'); for (let i = 2; i < 32; i += 5) m.r(i, 41, 4, 1, w ? '#ffffff' : '#d6cfc4'); } if (gr >= 4) m.r(33, 32, 1, 9, '#4c2b20').r(31, 30, 3, 3, '#ffd96a').r(31, 29, 3, 1, '#4c2b20');
  }
  m.g.setTransform(1, 0, 0, 1, 0, 0); return m.rand().c;
});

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
export const leutebild = (kleid: string, hut: string, frau: boolean, schritt: number, links: boolean, traegt: boolean): HTMLCanvasElement => merke('l' + kleid + hut + frau + schritt + links + traegt, () => {
  const m = new Maler(12, 17), H = '#f4c79a', u = schritt % 2;
  if (frau) m.r(3, 12, 6, 3, '#a8764e').r(3, 14, 6, 1, '#e2d6bc').p(4 + u, 15, '#4c2b20').p(7 - u, 15, '#4c2b20');
  else if (schritt === 0) m.r(4, 12, 1, 4, '#5a4636').r(7, 12, 1, 4, '#5a4636'); else m.r(3 + (schritt === 1 ? 0 : 1), 12, 2, 2, '#5a4636').r(7 - (schritt === 1 ? 0 : 1), 12, 2, 2, '#5a4636').p(schritt === 1 ? 3 : 5, 14, '#4c2b20').p(schritt === 1 ? 8 : 6, 14, '#4c2b20').p(schritt === 1 ? 3 : 5, 15, '#4c2b20');
  m.r(3, 7, 6, 5, kleid).r(3, 7, 1, 5, ton(kleid, 1.3)).r(8, 7, 1, 5, ton(kleid, 0.7)).r(3, 11, 6, 1, '#5f3626');
  if (traegt) m.r(2, 3, 1, 5, kleid).r(9, 3, 1, 5, ton(kleid, 0.75)).p(2, 2, H).p(9, 2, H); else m.r(2, 8 + (u ? 0 : 0), 1, 3, ton(kleid, 0.85)).r(9, 8, 1, 3, ton(kleid, 0.7)).p(2, 11, H).p(9, 11, H);
  m.r(3, 3, 6, 4, H).p(8, 3, '#d99e74').p(8, 5, '#d99e74').p(links ? 4 : 5, 5, '#33222a').p(links ? 6 : 7, 5, '#33222a');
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

export const perlbild = (): HTMLCanvasElement => merke('perle', () => new Maler(14, 14).ball(7, 7, 4.6, 4.6, ['#ffffff', '#e4dcf4', '#a99ac8']).r(5, 4, 2, 2, '#ffffff').rand().c);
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
