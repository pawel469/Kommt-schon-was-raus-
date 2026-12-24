// Die Hindernisse auf dem Land, von Hand gesetzt. Je Art ein Bild, der Fuß steht unten in der Mitte
import { Maler } from './bilder.ts';
import { zufall } from './karte.ts';

const FELS = ['#d8d4cc', '#9a969c', '#5c5868'], ERDE = ['#a8744a', '#7a4c30', '#4a2c22'], BLATT = ['#6a9a3c', '#3f6a30', '#24442a'];
const BILD: Record<string, (m: Maler) => void> = {
  dornen: (m) => {
    for (let i = 0; i < 9; i++) m.ball(10 + ((i * 23) % 60), 34 - ((i * 7) % 16), 9, 7, BLATT, 0.5, i);
    for (let i = 0; i < 7; i++) { let x = 4 + i * 11, y = 40; const d = i % 2 ? -1 : 1; for (let k = 0; k < 30; k++) { x += d * (k < 15 ? 0.55 : -0.7); y -= k < 18 ? 1.5 : -0.5; m.r(x, y, 2, 2, k % 5 ? '#6b3a4a' : '#93586a'); if (k % 5 === 2) m.r(x + (k % 2 ? 2 : -2), y - 1, 2, 1, '#e8c8b8'); } }
    for (const [x, y] of [[14, 22], [34, 14], [52, 24], [66, 18], [26, 32]]) m.r(x!, y!, 3, 3, '#e8506a').p(x! + 1, y!, '#ffc0c8');
  },
  geroell: (m) => { for (const [x, y, r] of [[22, 22, 15], [52, 20, 14], [38, 14, 13], [12, 34, 10], [66, 34, 11], [40, 34, 14], [27, 38, 6], [56, 39, 5]]) { m.ball(x!, y!, r!, r! * 0.8, FELS, 0.4, x!); for (let i = 0; i < r!; i++) m.p(x! - r! * 0.3 + i * 0.5, y! - r! * 0.2 + i * 0.4, '#6f6b78'); } },
  baer: (m) => {
    m.ball(38, 24, 32, 20, FELS, 0.4, 3).ball(16, 34, 12, 8, FELS, 0.4, 5).ball(62, 34, 12, 8, FELS, 0.4, 6); m.r(24, 22, 28, 22, '#1c1420').r(27, 18, 22, 5, '#1c1420').r(31, 16, 14, 3, '#1c1420');
    m.ball(38, 36, 10, 8, ['#a87048', '#7a4c30', '#4f3020']).ball(38, 29, 7, 6, ['#a87048', '#7a4c30', '#4f3020']).ball(32, 24, 2.5, 2.5, ERDE).ball(44, 24, 2.5, 2.5, ERDE).ball(38, 32, 4, 2.6, ['#e8c898', '#d0a878', '#a87f58']); m.r(34, 27, 2, 2, '#1c1420').r(41, 27, 2, 2, '#1c1420').r(37, 30, 3, 2, '#1c1420');
  },
  sumpf: (m) => {
    m.ball(38, 30, 36, 14, ['#7a6a44', '#5c5236', '#443c2c']).ball(36, 30, 28, 9, ['#5f7a4c', '#465c40', '#344434']); for (const [x, y] of [[20, 28], [44, 33], [54, 27], [32, 25]]) m.r(x!, y!, 6, 1, '#93ac70').r(x! + 1, y! - 1, 3, 1, '#c8dc98');
    for (const [x, h] of [[8, 20], [11, 26], [15, 17], [62, 24], [66, 19], [58, 15]]) m.r(x!, 36 - h!, 1, h!, '#7a9a48').r(x! - 1, 33 - h!, 3, 6, '#7a4c30').p(x!, 32 - h!, '#c8dc98'); m.r(40, 12, 3, 18, '#5f4434').r(43, 16, 6, 2, '#5f4434').r(34, 19, 6, 2, '#5f4434');
  },
  schlucht: (m) => {
    for (let x = 0; x < 76; x++) { const o = 14 + Math.round(Math.sin(x / 9) * 3 + zufall(x >> 1, 4) * 3), h = Math.round(20 * Math.sqrt(Math.max(0, 1 - ((x - 38) / 38) ** 2))) + 2; m.r(x, o, 1, h + 4, '#8a6a50').r(x, o + 3, 1, h, '#4f3a3c').r(x, o + 7, 1, Math.max(0, h - 6), '#221a2c').r(x, o - 1, 1, 1, '#b8e070'); }
    m.r(6, 6, 3, 14, '#6b3f22').r(66, 6, 3, 14, '#6b3f22').r(4, 8, 14, 3, '#c98a4a').r(16, 11, 3, 2, '#c98a4a').r(60, 8, 12, 3, '#c98a4a');
  },
};
const da = new Map<string, HTMLCanvasElement>();
export function huerdenbild(id: string): HTMLCanvasElement { let c = da.get(id); if (!c) { const m = new Maler(80, 50); m.g.translate(2, 2); BILD[id]!(m); m.g.setTransform(1, 0, 0, 1, 0, 0); c = m.rand().c; da.set(id, c); } return c; }
