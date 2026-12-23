// Die vier Volksgebäude: Jagdhütte, Leuchtturm, Windmühle und Runenschmiede in sieben Wuchsstufen
import { HOLZW, STEINW, dach, haube, mische, schmuck } from './baustil.ts';
import type { Wand } from './baustil.ts';
import { Maler, ton } from './bilder.ts';
import type { Typ } from './daten.ts';

/** Was hausbild für alle Gebäude bereithält. e: so viel höher ist das Haus, gr: Wuchsstufe, phase: Bild der Bewegung 0 bis 3 */
export interface Werkzeug {
  farbe: string; winter: boolean; phase: number; gr: number; e: number; v: number;
  wand: (m: Maler, x: number, y: number, b: number, h: number, w: Wand) => void; tuer: (m: Maler, x: number, y: number) => void; fenster: (m: Maler, x: number, y: number) => void;
  oben: (m: Maler, x: number, y: number, b: number, h: number, f: string, wi: boolean, sch: number, saat: number, art: Wand) => void;
}
const GOLD = '#ffd048', GLANZ = '#fff2a8', BALKEN = '#7d4b2d';
const fahne = (m: Maler, x: number, y: number, h: number, farbe: string, bild: number): void => { m.r(x, y, 1, h, BALKEN).r(x + 1, y + bild, 6, 4, farbe).r(x + 1, y + bild, 6, 1, ton(farbe, 1.35)).p(x, y - 1, GOLD); };
export function volkshaus(m: Maler, t: Typ, q: Werkzeug): void { (t === 'jagdhuette' ? jagd : t === 'leuchtturm' ? turm : t === 'windmuehle' ? muehle : runen)(m, q); }

/** Blockhaus unter Tannengrün, Geweih am Giebel, daneben ein Gestell mit Fell */
function jagd(m: Maler, { winter: w, gr, wand, tuer, fenster, oben }: Werkzeug): void {
  wand(m, 3, 27, 19, 14, HOLZW); oben(m, 1, 13, 23, 15, '#4f8a4a', w, 3, 41, HOLZW); tuer(m, 5, 32); fenster(m, 14, 31);
  if (gr < 2) { const g = '#fbeed2'; m.r(11, 20, 3, 4, '#5f3823').r(12, 21, 1, 2, '#c98d52').r(7, 20, 4, 1, g).r(14, 20, 4, 1, g).r(7, 17, 1, 3, g).r(17, 17, 1, 3, g).r(9, 18, 1, 2, g).r(15, 18, 1, 2, g); } // Geweih am Giebel, später sitzt es auf dem First
  m.r(23, 24, 2, 17, BALKEN).r(23, 24, 1, 17, '#a5703f').r(32, 24, 1, 17, BALKEN).r(22, 24, 12, 2, '#a5703f').r(22, 24, 12, 1, w ? '#ffffff' : '#c98d52'); // Gestell
  m.r(26, 27, 5, 9, '#b8743c').r(25, 28, 7, 2, '#b8743c').r(25, 34, 7, 2, '#b8743c').r(26, 27, 1, 9, '#dca066').r(28, 28, 2, 7, '#8a5230').p(27, 26, '#e6d9b8').p(30, 26, '#e6d9b8').r(28, 36, 1, 2, '#8a5230');
  if (gr >= 2) m.ball(20, 38, 2.6, 3, ['#ffffff', '#f4ecdc', '#c4b8a4'], 0.3, 3); // ein Sack Wolle
  if (gr >= 4) m.r(27, 14, 1, 10, '#6f4229').r(25, 15, 1, 8, '#c98d52').p(26, 14, '#c98d52').p(26, 23, '#c98d52').r(24, 18, 6, 1, '#e8e2d0').p(30, 18, '#cfe0ee'); // Bogen mit Pfeil
}

/** Runder Turm in den Farben des Volkes auf einem Felsen, oben brennt Licht. Jede Wuchsstufe macht ihn höher */
function turm(m: Maler, { farbe, winter: w, phase, gr, v, wand, tuer, fenster }: Werkzeug): void {
  const bild = phase & 1, hoch = [0, 4, 8, 13, 18, 23, 27][gr]!, o = 13 - hoch, mx = 21, weiss = ['#ffffff', '#eef2ee', '#a9bfcc'], bunt = [ton(farbe, 1.3), farbe, ton(farbe, 0.68)], band = gr >= 3 ? 8 : 7;
  m.ball(mx, 41, 12, 5, ['#d8dcdc', '#9aa4ac', '#5f6a78'], 0.3, 7); if (w) m.r(12, 38, 6, 1, '#ffffff').r(26, 38, 5, 1, '#ffffff');
  for (let y = o; y < 40; y++) { const b = 5.4 + ((y - o) / (40 - o)) * 3, f = (((y - o) / band) | 0) % 2 ? bunt : weiss; for (let x = -Math.round(b); x < Math.round(b); x++) m.p(mx + x, y, f[x < -b * 0.35 ? 0 : x < b * 0.4 ? 1 : 2]!); }
  for (let y = o + band - 3, k = 0; y < 30 && k < 4; y += band * 2, k++) m.r(mx - 1, y - 1, 3, 4, '#38648c').r(mx, y - 1, 1, 3, '#ffe08a');
  // Umgang, Laternenraum und Haube
  const l = gr >= 6 ? GOLD : '#38648c'; m.r(mx - 8, o - 1, 16, 2, l).r(mx - 8, o - 1, 16, 1, gr >= 6 ? GLANZ : '#8fc4dc'); for (let x = -8; x < 8; x += 3) m.r(mx + x, o - 4, 1, 3, l);
  m.r(mx - 4, o - 8, 8, 7, bild ? '#fff6b0' : '#ffe070').r(mx - 2, o - 7, 4, 5, '#ffffff').r(mx - 5, o - 8, 1, 7, '#38648c').r(mx + 4, o - 8, 1, 7, '#38648c').r(mx, o - 8, 1, 2, '#38648c');
  for (let j = 0; j < 4; j++) { const b = [2, 4, 5, 6][j]!; for (let x = -b; x < b; x++) m.p(mx + x, o - 12 + j, w && j < 3 ? (x < 2 ? '#ffffff' : '#cbdcec') : ton(farbe, x < -1 ? 1.3 : x < 2 ? 1 : 0.7)); } m.r(mx - 1, o - 14, 2, 2, GOLD);
  // Haus des Wärters
  const h = gr >= 4 ? 9 : 0; wand(m, 2, 30 - h, 12, 11 + h, HOLZW); dach(m, 0, 23 - h, 16, 9, farbe, w, 2, 42, v); if (h) fenster(m, 5, 25); tuer(m, 4, 32); if (gr >= 2) schmuck(m, 8, 22 - h, v, gr >= 6);
  if (gr >= 3) m.r(mx - 8, o + 14, 16, 1, l).r(mx - 8, o + 11, 1, 3, l).r(mx + 7, o + 11, 1, 3, l).r(mx - 4, o + 11, 1, 3, l).r(mx + 3, o + 11, 1, 3, l);
  if (gr >= 5) fahne(m, 2, 5 - h, 18, farbe, bild); if (gr >= 6) m.r(0, 31 - h, 16, 1, GOLD);
  m.r(29, 36, 4, 5, '#a5683a').r(29, 36, 1, 5, '#cf9257').r(29, 38, 4, 1, '#5b6076');
}

/** Dicker Lehmturm mit Strohhaube und vier Flügeln, die sich in vier Bildern drehen */
function muehle(m: Maler, { farbe, winter: w, phase, gr, v, wand, tuer, fenster }: Werkzeug): void {
  const hoch = [3, 6, 9, 13, 17, 21, 24][gr]!, o = 15 - hoch, mx = 17, bild = phase & 1;
  if (gr >= 4) { wand(m, 1, 28, 9, 13, HOLZW); dach(m, 0, 21, 11, 9, farbe, w, 2, 43, v); fenster(m, 3, 32); } if (gr >= 5) { wand(m, 24, 28, 9, 13, HOLZW); dach(m, 23, 21, 11, 9, farbe, w, 2, 44, v); fenster(m, 26, 32); }
  for (let y = o; y < 41; y++) { const b = 6 + ((y - o) / (41 - o)) * 4; for (let x = -Math.round(b); x < Math.round(b); x++) { const fuge = (y + 60) % 6 === 5 && (x + 40 + (((y + 60) / 6) | 0) * 3) % 7 < 4; m.p(mx + x, y, fuge ? '#c08a4c' : x < -b * 0.4 ? '#ffeab8' : x < b * 0.4 ? '#eec07a' : '#b57c42'); } }
  m.r(mx - 10, 39, 20, 2, '#a5835a'); tuer(m, mx - 3, 32); if (gr >= 1) fenster(m, mx - 2, 25); if (gr >= 5) fenster(m, mx - 2, 16);
  if (gr >= 3) { const y = 23; m.r(mx - 12, y, 24, 2, '#a5703f').r(mx - 12, y, 24, 1, gr >= 6 ? GOLD : '#d9a45c'); for (let x = -12; x < 12; x += 4) m.r(mx + x, y - 3, 1, 3, BALKEN); m.r(mx - 12, y - 4, 24, 1, '#c98d52'); }
  haube(m, mx, o + 2, 7, mische(farbe, '#d8432f', 0.25), w, v, gr >= 6);
  if (gr >= 2) m.ball(29, 38, 3, 3.4, ['#fff6dc', '#ecd3a0', '#b98d62'], 0.3, 5).r(28, 34, 2, 1, '#a8762c'); // Mehlsack
  // Flügel: eigene Fläche, damit ihr dunkler Rand sie vom Turm abhebt
  const f = new Maler(34, 34), r = gr ? 14 : 13; for (let k = 0; k < 4; k++) { const a = (phase * Math.PI) / 8 + (k * Math.PI) / 2 + 0.2, c = Math.cos(a), s = Math.sin(a); for (let i = 4; i < r; i += 0.5) for (let j = 0.5; j < 5; j += 0.5) f.p(17 + c * i - s * j, 17 + s * i + c * j, j > 3.9 ? (gr >= 6 ? GOLD : ton(farbe, 0.8)) : Math.round(i) % 5 === 3 ? '#e0b878' : k % 2 ? '#fffaf0' : ton(farbe, 1.25)); for (let i = 0; i < r; i += 0.5) f.p(17 + c * i, 17 + s * i, '#6b3f22'); }
  f.r(16, 16, 3, 3, gr >= 6 ? GOLD : '#4c2b20').p(16, 16, gr >= 6 ? GLANZ : '#a5703f'); f.rand(); m.g.drawImage(f.c, 0, o - 12);
  if (gr >= 5) fahne(m, 4, 8, 13, farbe, bild);
}

/** Dunkle Halle mit violettem Feuer, Amboss und einem Runenstein, der mit den Jahren wächst */
function runen(m: Maler, { winter: w, phase, gr, e, wand, oben }: Werkzeug): void {
  const bild = phase & 1, rune = bild ? '#f0dcff' : '#c07aff', stein = (x: number, y: number, b: number, h: number, n: number): void => {
    m.r(x, y, b, h, '#6e6884').r(x + 1, y - 1, b - 2, 1, '#9c96ae').r(x, y, 1, h, '#b4aec4').r(x + b - 1, y, 1, h, '#443e56').r(x + 1, y - 1, b - 2, 1, w ? '#ffffff' : '#c4bcd4');
    for (let i = 0; i < n; i++) { const a = x + (b >> 1) - 1, c = y + 3 + i * 6; [[[0, 0], [0, 1], [0, 2], [0, 3], [1, 1], [2, 0]], [[1, 0], [0, 1], [2, 1], [1, 2], [1, 3]], [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2], [1, 3]]][i % 3]!.forEach(([p, r]) => m.p(a + p!, c + r!, rune)); }
  };
  wand(m, 2, 27, 20, 14, STEINW); oben(m, 0, 13, 24, 15, '#5a3f8a', w, 3, 45, STEINW);
  m.r(4, 30, 11, 11, '#c4bcd4').r(5, 31, 9, 10, '#1f1a2c').r(6, 35, 7, 6, '#7a34d0').r(7, 34 + bild, 5, 7 - bild, '#c06aff').r(8, 37 - bild, 3, 4 + bild, '#ffd8ff').p(6 + bild * 5, 33, '#f0b0ff').p(9, 32 + bild, '#ffb0f0'); m.p(4, 30, '#565068').p(14, 30, '#565068');
  const o = 21 - e - (gr >= 2 ? 3 : 0); stein(26, o, 7, 41 - o, Math.min(5, Math.floor((39 - o) / 6))); if (gr >= 6) m.r(26, o + 1, 7, 1, GOLD).r(26, 38, 7, 1, GOLD);
  m.r(17, 35, 9, 2, '#a9b4c8').r(17, 35, 9, 1, '#e4ecf8').p(16, 35, '#a9b4c8').r(20, 37, 3, 2, '#5b6076').r(18, 39, 7, 2, '#3f465c'); m.r(20, 33, 4, 2, '#ff8a2e').r(20, 33, 4, 1, bild ? '#fff2a8' : '#ffc04a'); // Amboss, darauf glüht das Eisen
  if (bild) m.p(18, 31, '#ffd048').p(25, 30, '#ffe88a').p(22, 29, '#ff8a2e');
}
