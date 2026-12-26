// Das Bild zum Schluss: Abend am letzten Grenzstein, und alle, die unterwegs dazukamen, sitzen beisammen
import { Maler, eiche, hausbild, leutebild, schein, tanne } from './bilder.ts';
import { winzling } from './festbild.ts';
import { wahrzeichen } from './fernbilder.ts';
import { freundfigur } from './gefaehrtenbild.ts';
import { zufall } from './karte.ts';

const B = 340, H = 112, BODEN = 78, HIMMEL = ['#5a4a8a', '#7a5492', '#a0608e', '#c87482', '#e8906e', '#f6b46a', '#fcd27c'];
const LINKS = [118, 100, 82, 64], RECHTS = [234, 252, 270, 288]; // Fußpunkte neben dem Stein, die Mitte gehört König und Marthe
let fertig: [string, string] = ['', ''];
/** freunde: wer wirklich dabei ist, rabea: ob sie geblieben ist */
export function schlussbild(farbe: string, freunde: string[], rabea: boolean): string {
  const id = farbe + freunde.join() + rabea; if (fertig[0] === id) return fertig[1]; const m = new Maler(B, H), g = m.g;
  HIMMEL.forEach((f, i) => { m.r(0, i * 12, B, 12, f); if (i) for (let x = i % 2; x < B; x += 2) m.r(x, i * 12 - 1, 1, 1, f); });
  for (let i = 0; i < 26; i++) m.p(zufall(i, 1) * B, zufall(i, 2) * 26, i % 3 ? '#e8d8f0' : '#ffffff'); m.ball(170, 66, 30, 30, ['#fff2b8', '#ffe39a', '#ffd27a']);
  for (let x = 0; x < B; x++) { const a = 66 + Math.sin(x / 31) * 5 + Math.sin(x / 13) * 2, b = 74 + Math.sin(x / 47 + 2) * 3; m.r(x, a, 1, H, '#7a5a86').r(x, b, 1, H, '#5a7a4a').r(x, b, 1, 1, '#8aa85a'); }
  m.r(0, BODEN + 4, B, H, '#6a9a44'); for (let i = 0; i < 150; i++) m.r(zufall(i, 3) * B, BODEN + 5 + zufall(i, 4) * 28, 2, 1, i % 4 ? '#5a8a3c' : '#86b452'); m.ball(172, 101, 70, 9, ['#c89a62', '#c89a62', '#b88a56'], 0.3, 4);
  const stell = (c: HTMLCanvasElement, x: number, y: number): void => { m.r(x - c.width * 0.4, y - 2, c.width * 0.8, 3, '#2a304848'); g.drawImage(c, Math.round(x - c.width / 2), Math.round(y - c.height)); };
  stell(tanne(2, 1), 14, 84); stell(eiche(2, 0), 326, 85); stell(hausbild('haus', farbe, false, 0, 1), 42, 88); stell(hausbild('backhaus', farbe, false, 0, 1), 304, 90); stell(eiche(2, 1), 4, 98); stell(tanne(2, 0), 338, 100);
  stell(wahrzeichen('fest', 9, 9, farbe), 170, 96);
  freunde.slice(0, 8).forEach((q, i) => { const l = i % 2 ? RECHTS : LINKS, n = i >> 1; stell(freundfigur(q, 0), l[n]!, 99 + (n % 2) * 4); });
  if (rabea) stell(leutebild('#6a52a8', '#a5442c', true, 0, true, false), 218, 101); stell(leutebild('#3a7a5a', '#c98a3c', true, 0, false, false), 136, 103);
  m.r(196, 88, 2, 17, '#7a4c36').r(197, 98, 12, 2, '#94603f').r(207, 100, 2, 6, '#7a4c36'); stell(winzling(), 203, 103); // ein Stuhl für den König
  m.r(163, 106, 14, 2, '#5a3630').r(165, 104, 10, 2, '#7a4c36').r(167, 98, 6, 7, '#ff8a2f').r(168, 95, 3, 8, '#ffd048').r(169, 100, 2, 4, '#fff2a8');
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5; const s = schein(46, '#ffb060'); g.drawImage(s, 170 - s.width / 2, 100 - s.height / 2); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; fertig = [id, m.c.toDataURL()]; return fertig[1];
}
/** Das Buch selbst: brauner Einband, Lesezeichen, ein kleiner Grenzstein darauf */
let buch: HTMLCanvasElement | null = null;
export const buchbild = (): HTMLCanvasElement => (buch ??= new Maler(18, 18).r(3, 2, 12, 14, '#8a4a34').r(3, 2, 2, 14, '#6a3428').r(5, 2, 10, 1, '#b86a48').r(4, 14, 11, 2, '#f2e0b4').r(4, 15, 11, 1, '#c8a870').r(8, 5, 4, 6, '#ece6d6').r(9, 4, 2, 1, '#ece6d6').r(11, 5, 1, 6, '#b3aba0').r(7, 11, 6, 1, '#f6be35').r(12, 14, 2, 3, '#d8432f').rand().c);
