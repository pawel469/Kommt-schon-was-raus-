// Die vier Volksgebäude: Jagdhütte, Leuchtturm, Windmühle und Runenschmiede in sieben Wuchsstufen
import { HOLZW, STEINW, mische } from './baustil.ts';
import { BALKEN, DUNKEL, GLANZ, GOLD, HELL, LATTE } from './bauteile.ts';
import type { Bau } from './bauteile.ts';
import type { Typ } from './daten.ts';
import { trampelpfad } from './feld.ts';
import { ton } from './maler.ts';

export function volkshaus(k: Bau, t: Typ): void { trampelpfad(k.boden, 17, 40, 17, 5, k.gr >= 5 ? 2 : k.gr >= 3 ? 1 : 0, k.w); (t === 'jagdhuette' ? jagd : t === 'leuchtturm' ? turm : t === 'windmuehle' ? muehle : runen)(k); if (k.gr >= 1) { k.laterne(1, 42); k.blumen(4, 42, 2); } }

/** Hochsitz auf langen Stelzen, daneben das Blockhaus mit Geweih und ein aufgespanntes Fell */
function jagd(k: Bau): void {
  const { gr, w } = k, F = '#4f8a4a', h = k.je(10, 11, 12, 19, 19, 27, 27), u = 40;
  k.lage((m) => { const o = k.je(9, 8, 6, 4, 2, 0, -1); m.linie(23, o + 12, 20, 40, BALKEN, 2).linie(30, o + 12, 32, 40, BALKEN, 2).linie(22, 34, 30, o + 16, LATTE).linie(31, 34, 23, o + 16, LATTE); for (let y = 39; y > o + 12; y -= 3) m.r(25, y, 4, 1, HELL); m.r(25, o + 12, 1, 28 - o, LATTE).r(28, o + 12, 1, 28 - o, LATTE); k.wand(20, o + 3, 13, 10, HOLZW); m.r(22, o + 5, 9, 3, '#2a1b26'); const x = k.ph < 2 ? 23 : 27; m.r(x, o + 6, 3, 2, '#f4c79a').r(x, o + 5, 3, 1, '#4f8a4a').p(k.ph < 2 ? x - 1 : x + 3, o + 5, '#4f8a4a').p(k.ph < 2 ? x : x + 2, o + 6, '#33222a'); if (k.w) m.r(22, o + 8, 9, 1, '#ffffff'); k.dach(18, o - 6, 16, 10, 'rechts', '#7a8f3a'); if (gr >= 5) k.fahne(31, o - 14, 10, k.farbe, true); });
  k.lage((m) => { k.wand(2, u - h, 17, h, HOLZW); k.dach(0, u - h - 13, 21, 15, 'giebel', F); const g = gr >= 6 ? GOLD : '#fbeed2', y = u - h - 4; m.r(9, y, 3, 4, DUNKEL).r(5, y, 4, 1, g).r(12, y, 4, 1, g).r(5, y - 3, 1, 3, g).r(15, y - 3, 1, 3, g).r(7, y - 2, 1, 2, g).r(13, y - 2, 1, 2, g); });
  k.tuer(4, 31); k.fenster(12, 32); for (let y = 23; y > u - h + 1; y -= 8) { k.fenster(4, y); k.fenster(12, y); } k.licht = [13, 33];
  k.lage((m) => { m.r(20, 28, 1, 13, BALKEN).r(32, 28, 1, 13, BALKEN).r(19, 28, 14, 1, w ? '#ffffff' : HELL).r(23, 30, 7, 8, '#b8743c').r(22, 31, 9, 2, '#b8743c').r(22, 36 + k.bild, 9, 2, '#b8743c').r(23, 30, 1, 8, '#dca066').r(26, 31, 2, 6, '#8a5230'); });
  if (gr >= 2) k.lage(() => k.sack(15, 36, ['#ffffff', '#f4ecdc', '#c4b8a4']));
}

/** Runder Turm in den Farben des Volkes auf einem Felsen, oben brennt Licht. Jede Wuchsstufe macht ihn höher */
function turm(k: Bau): void {
  const { m, farbe, w, gr, bild } = k, hoch = [0, 3, 5, 7, 9, 11, 13][gr]!, o = 13 - hoch, mx = 21, weiss = ['#ffffff', '#eef2ee', '#a9bfcc'], bunt = [ton(farbe, 1.3), farbe, ton(farbe, 0.68)], band = gr >= 3 ? 8 : 7;
  m.ball(mx, 41, 12, 5, ['#d8dcdc', '#9aa4ac', '#5f6a78'], 0.3, 7); if (w) m.r(12, 38, 6, 1, '#ffffff').r(26, 38, 5, 1, '#ffffff'); k.licht = [mx, o - 5];
  for (let y = o; y < 40; y++) { const b = 5.4 + ((y - o) / (40 - o)) * 3, f = (((y - o) / band) | 0) % 2 ? bunt : weiss; for (let x = -Math.round(b); x < Math.round(b); x++) m.p(mx + x, y, f[x < -b * 0.35 ? 0 : x < b * 0.4 ? 1 : 2]!); }
  for (let y = o + band - 3, k = 0; y < 30 && k < 4; y += band * 2, k++) m.r(mx - 1, y - 1, 3, 4, '#38648c').r(mx, y - 1, 1, 3, '#ffe08a');
  // Umgang, Laternenraum und Haube
  const l = gr >= 6 ? GOLD : '#38648c'; m.r(mx - 8, o - 1, 16, 2, l).r(mx - 8, o - 1, 16, 1, gr >= 6 ? GLANZ : '#8fc4dc'); for (let x = -8; x < 8; x += 3) m.r(mx + x, o - 4, 1, 3, l);
  m.r(mx - 4, o - 8, 8, 7, bild ? '#fff6b0' : '#ffe070').r(mx - 2, o - 7, 4, 5, '#ffffff').r(mx - 5, o - 8, 1, 7, '#38648c').r(mx + 4, o - 8, 1, 7, '#38648c').r(mx, o - 8, 1, 2, '#38648c');
  for (let j = 0; j < 4; j++) { const b = [2, 4, 5, 6][j]!; for (let x = -b; x < b; x++) m.p(mx + x, o - 12 + j, w && j < 3 ? (x < 2 ? '#ffffff' : '#cbdcec') : ton(farbe, x < -1 ? 1.3 : x < 2 ? 1 : 0.7)); } m.r(mx - 1, o - 14, 2, 2, GOLD);
  // Haus des Wärters
  const h = gr >= 4 ? 9 : 0; k.lage(() => { k.wand(2, 30 - h, 12, 11 + h, HOLZW); k.dach(0, 23 - h, 16, 9, 'tonne', '#d8735a'); if (h) k.fenster(5, 25); k.tuer(4, 32); if (gr >= 2) k.schmuck(8, 23 - h); });
  if (gr >= 3) m.r(mx - 8, o + 14, 16, 1, l).r(mx - 8, o + 11, 1, 3, l).r(mx + 7, o + 11, 1, 3, l).r(mx - 4, o + 11, 1, 3, l).r(mx + 3, o + 11, 1, 3, l);
  if (gr >= 5) k.fahne(2, 5 - h, 18); if (gr >= 6) m.r(0, 31 - h, 16, 1, GOLD);
  k.lage(() => k.fass(28, 36));
}

/** Dicker Lehmturm mit Strohhaube und vier Flügeln, die sich in vier Bildern drehen */
function muehle(k: Bau): void {
  const { m, farbe, gr, ph } = k;
  const hoch = [3, 5, 7, 9, 11, 13, 15][gr]!, o = 15 - hoch, mx = 17;
  if (gr >= 4) { k.wand(1, 28, 9, 13, HOLZW); k.dach(0, 21, 11, 9, 'links', farbe); k.fenster(3, 32); } if (gr >= 5) { k.wand(24, 28, 9, 13, HOLZW); k.dach(23, 21, 11, 9, 'rechts', farbe); k.fenster(26, 32); }
  for (let y = o; y < 41; y++) { const b = 6 + ((y - o) / (41 - o)) * 4; for (let x = -Math.round(b); x < Math.round(b); x++) { const fuge = (y + 60) % 6 === 5 && (x + 40 + (((y + 60) / 6) | 0) * 3) % 7 < 4; m.p(mx + x, y, fuge ? '#c08a4c' : x < -b * 0.4 ? '#ffeab8' : x < b * 0.4 ? '#eec07a' : '#b57c42'); } }
  m.r(mx - 10, 39, 20, 2, '#a5835a'); k.tuer(mx - 3, 32); if (gr >= 1) k.fenster(mx - 2, 25); if (gr >= 5) k.fenster(mx - 2, 16); k.licht = [mx, 27];
  if (gr >= 3) { const y = 23; m.r(mx - 12, y, 24, 2, '#a5703f').r(mx - 12, y, 24, 1, gr >= 6 ? GOLD : '#d9a45c'); for (let x = -12; x < 12; x += 4) m.r(mx + x, y - 3, 1, 3, BALKEN); m.r(mx - 12, y - 4, 24, 1, '#c98d52'); }
  k.haube(mx, o + 2, 7, mische(farbe, '#d8432f', 0.25));
  if (gr >= 2) m.ball(29, 38, 3, 3.4, ['#fff6dc', '#ecd3a0', '#b98d62'], 0.3, 5).r(28, 34, 2, 1, '#a8762c'); // Mehlsack
  // Flügel: eigene Fläche, damit ihr dunkler Rand sie vom Turm abhebt
  const r = gr ? 14 : 13, y0 = o + 5; k.lage((f) => { for (let n = 0; n < 4; n++) { const a = (ph * Math.PI) / 8 + (n * Math.PI) / 2 + 0.2, c = Math.cos(a), s = Math.sin(a); for (let i = 4; i < r; i += 0.5) for (let j = 0.5; j < 5; j += 0.5) f.p(17 + c * i - s * j, y0 + s * i + c * j, j > 3.9 ? (gr >= 6 ? GOLD : ton(farbe, 0.8)) : Math.round(i) % 5 === 3 ? '#e0b878' : n % 2 ? '#fffaf0' : ton(farbe, 1.25)); for (let i = 0; i < r; i += 0.5) f.p(17 + c * i, y0 + s * i, '#6b3f22'); }
  f.r(16, y0 - 1, 3, 3, gr >= 6 ? GOLD : '#4c2b20').p(16, y0 - 1, gr >= 6 ? GLANZ : '#a5703f'); });
  if (gr >= 5) k.fahne(4, 8, 13);
}

/** Zwei Runensteine tragen einen Sturz mit Feuerschale, dazwischen kauert die dunkle Kuppel der Schmiede */
function runen(k: Bau): void {
  const { gr, w, bild } = k, rune = bild ? '#f0dcff' : '#c07aff', o = k.je(12, 11, 9, 7, 5, 3, 2), h = k.je(9, 10, 10, 12, 14, 17, 18);
  const stein = (x: number, y: number, b: number, l: number): void => k.lage((m) => { m.r(x, y, b, l, '#6e6884').r(x + 1, y - 1, b - 2, 1, w ? '#ffffff' : '#c4bcd4').r(x, y, 1, l, '#b4aec4').r(x + b - 1, y, 1, l, '#443e56'); if (l > b) for (let i = 0; y + 4 + i * 7 < y + l - 5; i++) { const a = x + (b >> 1) - 1, c = y + 4 + i * 7; [[[0, 0], [0, 1], [0, 2], [0, 3], [1, 1], [2, 0]], [[1, 0], [0, 1], [2, 1], [1, 2], [1, 3]], [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2], [1, 3]]][(i + x) % 3]!.forEach(([p, r]) => m.p(a + p!, c + r!, rune)); } if (gr >= 6) m.r(x, y + 1, b, 1, GOLD); });
  stein(2, o, 6, 41 - o); stein(26, o, 6, 41 - o); if (gr >= 1) stein(0, o - 4, 34, 5);
  k.lage((m) => { const y = o - (gr >= 1 ? 7 : 3), a = gr >= 1 ? 17 : 5; m.r(a - 4, y, 8, 3, '#3f465c').r(a - 4, y, 8, 1, '#8c9bb0'); for (let j = 0; j < 7; j++) { const b = Math.max(1, 3 - (j >> 1)); m.r(a - b + (j > 3 && bild ? 1 : 0), y - 1 - j, b * 2, 1, j < 2 ? '#ffd8ff' : j < 4 ? '#c06aff' : '#7a34d0'); } });
  k.lage(() => { k.wand(7, 40 - h, 20, h, STEINW); k.dach(5, 40 - h - 10, 24, 12, 'kuppel', '#5a3f8a'); k.schlot(20, 40 - h - 13, 4, 40 - h - 4, ['#a49eb6', '#6e6884', '#443e56']); if (h > 14) { k.fenster(9, 43 - h); k.fenster(19, 43 - h); } });
  k.glut(9, 31, 9, 9, ['#7a34d0', '#c06aff', '#ffd8ff']);
  k.lage((m) => { m.r(18, 35, 11, 3, '#a9b4c8').r(18, 35, 11, 1, '#e4ecf8').r(16, 35, 2, 1, '#a9b4c8').r(21, 38, 5, 2, '#5b6076').r(19, 40, 9, 2, '#3f465c').r(22, 33, 5, 2, '#ff8a2e').r(22, 33, 5, 1, bild ? '#fff2a8' : '#ffc04a'); if (bild) m.r(23, 29, 5, 3, '#8c9bb0').linie(28, 30, 31, 27, HELL); else m.r(24, 24, 5, 3, '#8c9bb0').linie(29, 25, 32, 22, HELL); });
  if (bild) k.m.p(20, 31, '#ffd048').p(29, 32, '#ffe88a').p(21, 28, '#ff8a2e');
}
