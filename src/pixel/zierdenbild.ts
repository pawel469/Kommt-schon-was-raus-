// Die zwölf kleinen Dinge aus den Dorfwünschen, von Hand gesetzt
import { Maler } from './bilder.ts';
import { B } from './karte.ts';
import type { Spiel } from './regeln.ts';

const F = 16, H = '#c98a4a', M = '#94603f', D = '#5f3626', ST = ['#e0ded8', '#a4a0a4', '#6a6474'], BL = ['#a8dc50', '#62ac3c', '#2f6e38'];
/** b breit, h hoch, der Fuß steht unten in der Mitte. t: Bild 0 oder 1 */
const BILD: Record<string, [number, number, (m: Maler, t: number) => void]> = {
  bank: [22, 14, (m) => { m.r(2, 2, 18, 2, H).r(2, 4, 18, 1, M).r(2, 6, 18, 1, H).r(3, 2, 1, 10, D).r(18, 2, 1, 10, D).r(1, 8, 20, 2, H).r(1, 10, 20, 1, D).r(2, 11, 2, 2, D).r(18, 11, 2, 2, D); }],
  vogelhaus: [14, 28, (m, t) => { m.r(6, 13, 2, 14, M).r(6, 13, 1, 14, H).r(3, 6, 8, 7, '#ffe0a8').r(9, 6, 2, 7, '#d8a868').r(6, 8, 2, 3, '#2a1b26').r(6, 12, 3, 1, D); for (let i = 0; i < 5; i++) m.r(6 - i, 1 + i, 2 + i * 2, 1, i < 2 ? '#f07060' : '#c23c30'); if (t) m.r(11, 10, 2, 2, '#5aa8e0').p(12, 9, '#5aa8e0'); }],
  laterne: [14, 30, (m, t) => { m.r(6, 11, 2, 17, '#4a4a5e').r(6, 11, 1, 17, '#7a7a92').r(4, 27, 6, 2, '#4a4a5e').r(3, 3, 8, 8, '#4a4a5e').r(4, 4, 6, 6, t ? '#ffe88a' : '#ffd95c').r(5, 5, 2, 3, '#fffbe0').r(4, 1, 6, 2, '#4a4a5e').r(6, 0, 2, 1, '#7a7a92'); }],
  beet: [24, 14, (m, t) => { m.r(1, 8, 22, 5, '#7a4c36').r(1, 8, 22, 1, H).r(2, 9, 20, 2, '#5a3626'); [['#e8503a', 3], ['#ffd048', 7], ['#ff9fc8', 11], ['#8a7af0', 15], ['#fffbe8', 19]].forEach(([f, x], i) => { const y = 3 + ((i + t) % 2); m.r(+x! + 1, y + 2, 1, 8 - y, BL[2]!).r(+x!, y, 3, 3, f as string).p(+x! + 1, y + 1, i === 1 ? '#a8601c' : '#ffd95c').p(+x! + 2, 8, BL[0]!); }); }],
  leine: [34, 22, (m, t) => { m.r(1, 2, 2, 19, M).r(31, 2, 2, 19, M).r(1, 2, 1, 19, H).r(31, 2, 1, 19, H).r(3, 4, 28, 1, '#fff2d0'); m.r(5, 5, 7, 6 + t, '#7ab8e8').r(4, 5, 1, 3, '#7ab8e8').r(12, 5, 1, 3, '#5a90c0').r(10, 5, 2, 6 + t, '#5a90c0'); m.r(15, 5, 6, 3, '#e8705a').r(15, 8, 2, 5 - t, '#e8705a').r(19, 8, 2, 5 - t, '#c04a3a').p(16, 6, '#fff').p(19, 6, '#fff').p(15, 10, '#fff').p(20, 11 - t, '#fff'); m.r(24, 5, 5, 5 + t, '#fffbe8').r(27, 5, 2, 5 + t, '#d8d0c0'); }],
  brunnen: [24, 28, (m) => { m.r(3, 9, 2, 12, M).r(19, 9, 2, 12, D).r(5, 11, 14, 1, D).r(11, 12, 1, 5, '#fff2d0').r(10, 15, 3, 3, H).ball(12, 21, 10.5, 5.5, ST, 0.5, 3).ball(12, 19, 8, 3, ['#6fc8f0', '#3f8fc8', '#2a5f90']); for (let i = 0; i < 6; i++) m.r(11 - i * 1.9, 2 + i, 2 + i * 3.8, 1, i % 2 ? '#c23c30' : '#e8604c'); m.r(1, 8, 22, 1, '#8a2a28'); }],
  schaukel: [28, 28, (m, t) => { m.r(3, 2, 22, 2, H).r(3, 4, 22, 1, D); for (let i = 0; i < 12; i++) m.r(4 - i * 0.2, 4 + i * 2, 2, 2, M).r(23 + i * 0.2, 4 + i * 2, 2, 2, D); const d = t ? 3 : -2; for (let i = 0; i < 14; i++) m.p(10 + (d * i) / 14, 5 + i, '#fff2d0').p(17 + (d * i) / 14, 5 + i, '#fff2d0'); m.r(9 + d, 19, 10, 2, H).r(9 + d, 21, 10, 1, D); }],
  schild: [22, 26, (m) => { m.r(10, 2, 2, 23, M).r(10, 2, 1, 23, H); m.r(4, 4, 15, 5, H).r(4, 8, 15, 1, D).r(2, 5, 2, 3, H).r(6, 6, 9, 1, D); m.r(3, 11, 14, 5, '#e0b070').r(3, 15, 14, 1, M).r(17, 12, 2, 3, '#e0b070').r(5, 13, 8, 1, D); }],
  katze: [18, 15, (m, t) => { const f = ['#ffb868', '#e08a3a', '#a85a20']; m.ball(8, 10, 5.5, 4, f).ball(13, 6, 3.6, 3.4, f).r(10, 1, 2, 3, f[1]!).r(14, 1, 2, 3, f[1]!).p(12, 6, '#2a1b26').p(15, 6, '#2a1b26').p(14, 7, '#ff9fb8').r(5, 7, 1, 3, f[2]!).r(8, 6, 1, 3, f[2]!).r(10, 12, 2, 2, '#fff2d0').r(13, 12, 2, 2, '#fff2d0'); if (t) m.r(1, 4, 2, 6, f[1]!).r(2, 3, 2, 2, f[1]!); else m.r(1, 8, 3, 2, f[1]!).r(0, 6, 2, 3, f[1]!); }],
  korb: [18, 20, (m, t) => { m.r(2, 15, 14, 2, H).r(2, 17, 14, 1, D).r(3, 17, 2, 2, D).r(13, 17, 2, 2, D); for (let i = 0; i < 6; i++) { const b = [6, 9, 11, 12, 12, 12][i]!; m.r(9 - b / 2, 3 + i * 2, b, 1, '#ffe08a').r(9 - b / 2, 4 + i * 2, b, 1, '#d89a3a'); } m.r(8, 11, 3, 3, '#4a2a1a'); m.p(t ? 3 : 14, t ? 4 : 2, '#ffd048').p(t ? 15 : 2, t ? 8 : 10, '#ffd048'); }],
  vogelscheuche: [22, 28, (m, t) => { m.r(10, 14, 2, 13, M).r(2, 11, 18, 2, H).r(6, 10, 10, 9, '#5a8fc0').r(13, 10, 3, 9, '#3f6a98').r(8, 14, 3, 3, '#e8705a').r(1, 10, 3, 4, '#ffd95c').r(18, 10, 3, 4, '#ffd95c').ball(11, 7, 3.6, 3.4, ['#fff0c0', '#f0d088', '#c09848']).p(10, 7, '#2a1b26').p(12, 7, '#2a1b26').r(6, 4, 10, 1, D).r(8, 1, 6, 3, M).r(8, 3, 6, 1, '#e8503a'); if (t) m.r(18, 7, 3, 3, '#3a3444').p(21, 8, '#f0a030'); }],
  baum: [30, 46, (m, t) => { m.r(14, 8, 2, 37, H).r(15, 8, 1, 37, M).r(11, 43, 8, 2, ST[1]!); m.ball(15, 6, 5, 5, BL); ['#e8503a', '#ffd048', '#5aa8e0', '#ff9fc8'].forEach((f, i) => { const l = i < 2 ? -1 : 1, w = i % 2 ? 0.75 : 0.42; for (let k = 0; k < 22; k++) m.r(15 + l * (k * w * 0.8 + Math.sin(k * 0.5 + t * 2) * 1), 12 + k, 2, 1, f); }); m.r(8, 11, 14, 2, BL[1]!).r(8, 11, 14, 1, BL[0]!); }],
};
const da = new Map<string, HTMLCanvasElement>();
export function zierdenbild(id: string, t = 0): HTMLCanvasElement { const k = id + t; let c = da.get(k); if (!c) { const [b, h, f] = BILD[id]!, m = new Maler(b + 2, h + 2); m.g.translate(1, 1); f(m, t); m.g.translate(-1, -1); c = m.rand().c; da.set(k, c); } return c; }
const TAKT: Record<string, number> = { schaukel: 1.1, leine: 1.4, katze: 0.7, vogelhaus: 0.35, vogelscheuche: 0.25, beet: 0.8, korb: 3, laterne: 2, baum: 1 };
export function legeZierden(g: CanvasRenderingContext2D, leg: (y: number, f: () => void) => void, s: Spiel, t: number, ruhig: boolean, x0: number, y0: number, lb: number, lh: number): void {
  s.z.zier.da.forEach((q, i) => {
    if (q.x < 0 || q.y >= B) return; const x = q.x * F + 8, y = q.y * F + 14; if (x < x0 - 24 || x > x0 + lb + 24 || y < y0 || y > y0 + lh + 48) return;
    leg(y / F, () => { const b = zierdenbild(q.id, ruhig ? 0 : Math.floor(t * (TAKT[q.id] ?? 0) + i * 0.3) % 2); g.fillStyle = '#1a203040'; g.fillRect(x - Math.round(b.width * 0.4), y - 2, Math.round(b.width * 0.8), 3); g.drawImage(b, x - (b.width >> 1), y - b.height + 1); });
  });
}
/** Die Laterne leuchtet nachts */
export const zierlichter = (s: Spiel): [number, number][] => s.z.zier.da.filter((q) => q.id === 'laterne' && q.x >= 0).map((q) => [q.x * F + 8, q.y * F - 6]);
