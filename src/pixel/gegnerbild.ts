// So sehen die Naturwesen aus: Dornenmaul, Frostwölfe, Steinriese und der Alte Hain
import { Maler } from './bilder.ts';
import { GEGNER } from './gegner.ts';
import { B, SAND, zufall } from './karte.ts';
import type { Spiel } from './regeln.ts';

const F = 16, da = new Map<string, HTMLCanvasElement>(), merke = (k: string, f: () => HTMLCanvasElement): HTMLCanvasElement => { let c = da.get(k); if (!c) { c = f(); da.set(k, c); } return c; };
/** Alle schauen nach rechts, zur Burg. takt 0 oder 1 */
export const wesenbild = (nr: number, takt: number): HTMLCanvasElement => merke(nr + '/' + takt, () => {
  if (nr === 0) { // eine Knolle voller Dornen mit großem Maul
    const m = new Maler(48, 42), g = ['#8fc24a', '#4f8a34', '#2a5a30'], u = takt; for (let i = 0; i < 5; i++) for (let k = 0; k < 9; k++) m.ball(8 + i * 7 + Math.sin(k * 0.7 + i + u) * 3, 38 - k * 0.6, 2.4, 2, ['#7a9a3a', '#4a6a2c', '#2a4424']);
    m.ball(23, 22 + u, 16, 14, g, 0.3, 4); for (const [x, y] of [[8, 12], [15, 6], [24, 5], [32, 8], [6, 21], [12, 17], [21, 11], [10, 30]] as const) m.r(x, y + u, 2, 4, '#f4e4b8').r(x, y + u + 3, 2, 2, '#8a5a34');
    m.r(24, 23 + u, 16, 10 - u * 2, '#4a1428').r(26, 28 + u, 11, 3, '#d8485a'); for (let i = 0; i < 5; i++) m.r(25 + i * 3, 23 + u, 2, 3, '#fff8e0').r(26 + i * 3, 31 - u, 2, 2, '#fff8e0'); m.r(24, 14 + u, 5, 5, '#fff2a8').r(33, 14 + u, 5, 5, '#fff2a8').r(27, 16 + u, 2, 3, '#2a1b26').r(36, 16 + u, 2, 3, '#2a1b26').r(23, 12 + u, 6, 2, '#2a5a30').r(33, 13 + u, 6, 1, '#2a5a30');
    return m.rand().c;
  }
  if (nr === 1) { // ein Wolf mit Reif im Fell
    const m = new Maler(40, 28), f = ['#e8f4ff', '#9ab4d4', '#5a7098'], u = takt * 2; m.ball(16, 14, 11, 6, f, 0.3, 2).ball(9, 13, 6, 5, f, 0.3, 3); for (let i = 0; i < 9; i++) m.r(1 + i * 0.6, 7 + i * 0.8, 3, 3, f[i < 3 ? 0 : 1]!);
    m.r(8 - u, 18, 3, 7, f[2]!).r(13 + u, 18, 3, 7, f[1]!).r(21 - u, 18, 3, 7, f[2]!).r(25 + u, 17, 3, 8, f[1]!); m.ball(28, 9, 6, 5.5, f, 0.2, 5).r(31, 9, 7, 4, f[0]!).r(32, 13, 5, 2, '#4a1428').r(33, 13, 1, 1, '#ffffff').r(35, 13, 1, 1, '#ffffff').r(37, 9, 2, 2, '#2a1b26').r(24, 1, 3, 5, f[1]!).r(29, 1, 3, 5, f[1]!).r(29, 7, 3, 2, '#5ef0ff'); for (let i = 0; i < 5; i++) m.r(9 + i * 4, 7, 2, 2, '#ffffff'); return m.rand().c;
  }
  if (nr === 2) { // aus Felsbrocken, mit Moos auf den Schultern
    const m = new Maler(66, 72), s = ['#c8c4c0', '#8f8b90', '#5a5766'], u = takt * 2; m.ball(22, 59 - u, 8, 10, s, 0.35, 1).ball(42, 59 - 2 + u, 8, 10, s, 0.35, 2).ball(32, 36, 20, 18, s, 0.4, 3).ball(9, 38 + u, 7, 9, s, 0.35, 4).ball(8, 50 + u, 7.5, 7, s, 0.35, 5).ball(56, 36 - u, 7, 9, s, 0.35, 6).ball(57, 48 - u, 7.5, 7, s, 0.35, 7).ball(36, 14, 12, 11, s, 0.35, 8);
    m.ball(18, 21, 9, 4, ['#a8d058', '#6a9a3a', '#3a6a30'], 0.4, 1).ball(50, 22, 7, 3, ['#a8d058', '#6a9a3a', '#3a6a30'], 0.4, 2).ball(33, 4, 8, 3, ['#a8d058', '#6a9a3a', '#3a6a30'], 0.4, 3); m.r(35, 11, 4, 4, '#ffb03c').r(43, 11, 4, 4, '#ffb03c').r(36, 12, 2, 2, '#fff6c8').r(44, 12, 2, 2, '#fff6c8').r(33, 9, 7, 2, '#5a5766').r(42, 9, 6, 2, '#5a5766').r(36, 19, 10, 2, '#3a3444');
    for (const [x, y] of [[26, 32], [28, 35], [27, 38], [30, 41], [40, 28], [42, 31], [41, 34]] as const) m.r(x, y, 2, 3, '#4a4654'); m.r(23, 1, 2, 4, '#6a9a3a').r(22, 0, 4, 2, '#ff9fb8'); return m.rand().c;
  }
  // ein uralter Baum auf Wurzelbeinen
  const m = new Maler(104, 112), r = ['#a8784a', '#74492e', '#472c26'], l = ['#9ad05a', '#4f8f3a', '#265a38'], u = takt * 2;
  for (const [x, d, h] of [[34, -1, u], [44, -0.4, 0], [58, 0.4, u], [66, 1, 0]] as const) for (let i = 0; i < 24; i++) m.ball(x + d * i * 0.8, 84 + i - h * (i / 24), 5 - i * 0.12, 3, r);
  for (let i = 0; i < 26; i++) { m.ball(34 - i, 62 - i * 0.7 + Math.sin(i / 4) * 2 + u, 4.5 - i * 0.1, 4 - i * 0.08, r); m.ball(68 + i, 60 - i * 0.4 - Math.sin(i / 4) * 2 - u, 4.5 - i * 0.1, 4 - i * 0.08, r); } m.ball(51, 68, 19, 24, r, 0.5, 2); for (let i = 0; i < 14; i++) m.r(36 + ((i * 7) % 30), 50 + ((i * 11) % 34), 1, 6, '#472c26');
  for (const [x, y, a, b] of [[22, 30, 17, 13], [80, 30, 17, 13], [50, 20, 26, 18], [34, 38, 14, 8], [68, 38, 14, 8], [8, 42, 8, 6], [95, 47, 8, 6]] as const) m.ball(x, y, a, b, l, 0.55, x); for (let i = 0; i < 26; i++) m.r(10 + zufall(i, 1) * 84, 8 + zufall(i, 2) * 32, 2, 2, i % 3 ? '#c8ec7a' : '#ff9fb8');
  m.r(43, 56, 9, 6, '#2a1b26').r(59, 56, 9, 6, '#2a1b26').r(46, 57, 5, 4, '#ffd048').r(62, 57, 5, 4, '#ffd048').r(48, 58, 2, 2, '#fff6c8').r(64, 58, 2, 2, '#fff6c8').r(41, 52, 12, 3, '#472c26').r(58, 52, 12, 3, '#472c26').r(54, 62, 5, 7, '#a8784a').r(45, 73, 21, 4, '#2a1b26').r(48, 76, 15, 3, '#2a1b26'); for (let i = 0; i < 6; i++) m.r(42 + i * 5, 79 + (i % 2) * 2, 4, 9 + (i % 3) * 3, '#b8c89a'); return m.rand().c;
});
/** Wo das Wesen gerade steht, in Bildpunkten: erst am Westrand deines Landes, dann am Burgtor */
export function wesenort(s: Spiel): { x: number; y: number } {
  const k = s.z.kampf!; let x = 41; while (x > 1 && s.mein(x - 1, 48)) x--; while (x < 40 && s.karte.boden[48 * B + x]! < SAND) x++; const von = (x + 1.5) * F, bis = 42.6 * F - (k.nr > 1 ? 14 : 0); return { x: von + (bis - von) * k.weg, y: 49.4 * F };
}
export function maleWesen(g: CanvasRenderingContext2D, s: Spiel, t: number, treffer: number): void {
  const k = s.z.kampf; if (!k) return; const { x, y } = wesenort(s), geht = k.tobt && k.weg < 1, beisst = k.tobt && k.weg >= 1 && !k.aus, stoss = beisst ? Math.max(0, Math.sin(t * 6)) * 9 : 0, c = wesenbild(k.nr, Math.floor(t * (geht ? 5 : 1.6)) % 2), h = c.height;
  const eins = (dx: number, dy: number): void => { const px = Math.round(x + dx + stoss - (treffer > 0 ? 3 : 0)), py = Math.round(y + dy); g.fillStyle = '#1a203050'; g.beginPath(); g.ellipse(px, py, c.width * 0.42, 4 + c.width * 0.05, 0, 0, 7); g.fill(); g.drawImage(c, px - (c.width >> 1), py - h + 3); if (treffer > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.55; g.drawImage(c, px - (c.width >> 1), py - h + 3); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } };
  if (k.nr === 1) { eins(-16, -9); eins(6, 0); eins(-22, 12); } else eins(0, 0);
  const b = 46, oben = Math.round(y - h - 8 - (k.nr === 1 ? 6 : 0)), l = Math.round(x) - (b >> 1); if (k.tobt) { g.fillStyle = '#2a1b26'; g.fillRect(l - 1, oben - 1, b + 2, 7); g.fillStyle = '#5a2a34'; g.fillRect(l, oben, b, 5); g.fillStyle = '#e8483a'; g.fillRect(l, oben, Math.ceil((b * Math.max(0, k.leben)) / GEGNER[k.nr]!.leben), 5); }
  else { const a = oben - (Math.floor(t * 3) % 2); g.fillStyle = '#2a1b26'; g.fillRect(Math.round(x) - 3, a - 8, 7, 13); g.fillStyle = '#e8483a'; g.fillRect(Math.round(x) - 2, a - 7, 5, 7); g.fillRect(Math.round(x) - 2, a + 1, 5, 3); }
  const turm = s.z.erbe.turm ?? 0; if (k.tobt && !k.aus && turm) for (let i = 0; i < Math.min(5, turm); i++) { const q = (t * 1.6 + i * 0.37) % 1, vx = 45.5 * F + (i - 2) * 9, vy = 42 * F, px = vx + (x - vx) * q, py = vy + (y - h * 0.5 - vy) * q - Math.sin(q * 3.14) * 24; g.fillStyle = '#2a1b26'; g.fillRect(Math.round(px) - 3, Math.round(py) - 1, 7, 3); g.fillStyle = '#f4e4b8'; g.fillRect(Math.round(px) - 2, Math.round(py), 5, 1); }
}
