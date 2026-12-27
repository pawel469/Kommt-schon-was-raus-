// Die Hindernisse auf dem Land, von Hand gesetzt. Je Art drei Bilder (v), der Fuß steht unten in der Mitte
import { Maler } from './bilder.ts';
import { zufall } from './karte.ts';
import { verschneit } from './naturbild.ts';

const FELS = ['#d8d4cc', '#9a969c', '#5c5868'], ERDE = ['#a8744a', '#7a4c30', '#4a2c22'], BLATT = ['#6a9a3c', '#3f6a30', '#24442a'];
const BILD: Record<string, (m: Maler, v: number) => void> = {
  dornen: (m, v) => {
    for (let i = 0; i < 9; i++) m.ball(10 + ((i * 23 + v * 9) % 60), 34 - ((i * 7 + v * 5) % 16), 9, 7, BLATT, 0.5, i + v);
    if (v === 2) m.r(35, 20, 5, 22, '#8a7464').r(35, 20, 1, 22, '#b8a48c').r(39, 22, 1, 20, '#5a463e').r(28, 26, 8, 2, '#8a7464').r(39, 24, 9, 2, '#6b564c').r(27, 22, 2, 5, '#8a7464'); // ein toter Baum, ganz überwuchert
    for (let i = 0; i < 7; i++) { const d = (i + v) % 2 ? -1 : 1; let x = 9 + i * 9.3 + zufall(i, v, 31) * 5 - d * 4, y = 40 - zufall(i, v, 39) * 6; for (let k = 0; k < 30; k++) { x += d * (k < 15 ? 0.55 : -0.7); y -= k < 18 ? 1.5 : -0.5; m.r(x, y, 2, 2, k % 5 ? '#6b3a4a' : '#93586a'); if (k % 5 === 2) m.r(x + (k % 2 ? 2 : -2), y - 1, 2, 1, '#e8c8b8'); } }
    for (let i = 0; i < 5 + v; i++) { const x = 10 + i * (11 - v) + zufall(i, v, 32) * 5, y = 14 + zufall(i, v, 33) * 18; m.r(x, y, 3, 3, v === 1 ? '#f4f0ff' : '#e8506a').p(x + 1, y, v === 1 ? '#ffe05a' : '#ffc0c8'); }
  },
  geroell: (m, v) => { for (const [x, y, r] of [[[22, 22, 15], [52, 20, 14], [38, 14, 13], [12, 34, 10], [66, 34, 11], [40, 34, 14], [27, 38, 6], [56, 39, 5]], [[26, 16, 14], [56, 26, 15], [12, 32, 11], [34, 30, 15], [68, 37, 7], [48, 39, 7], [22, 40, 5]], [[40, 18, 17], [16, 28, 12], [62, 27, 13], [30, 36, 9], [50, 36, 10], [8, 40, 5], [70, 40, 5]]][v]!) { m.ball(x!, y!, r!, r! * 0.8, FELS, 0.4, x!); for (let i = 0; i < r!; i++) m.p(x! - r! * 0.3 + i * 0.5, y! - r! * 0.2 + i * 0.4, '#6f6b78'); }
    if (v) for (let i = 0; i < 26; i++) { const x = v === 1 ? 46 + zufall(i, 1, 34) * 20 : 28 + zufall(i, 1, 34) * 20, y = (v === 1 ? 13 : 3) + zufall(i, 2, 34) * 6; m.r(x, y, 2, 1, i % 3 ? '#7fae4a' : '#5c8a38'); }
    if (v === 2) m.r(56, 6, 2, 12, '#7a4c2c').r(49, 9, 14, 2, '#a5703f').r(52, 4, 9, 2, '#7a4c2c').p(56, 6, '#a5703f'); else if (v === 1) m.r(40, 6, 1, 8, '#4f9f3c').r(38, 6, 2, 2, '#93d64c').r(41, 4, 3, 2, '#62ac3c'); },
  baer: (m, v) => {
    m.ball(38, 24, 32, 20, FELS, 0.4, 3 + v).ball(v === 1 ? 14 : 16, 34, 12, 8, FELS, 0.4, 5).ball(62, v === 2 ? 30 : 34, 12, 8, FELS, 0.4, 6 + v); if (v) for (let i = 0; i < 34; i++) m.r(12 + zufall(i, v, 35) * 50, 7 + Math.abs(zufall(i, v, 35) - 0.5) * 26 + zufall(i, v, 36) * 3, 3, 1, i % 3 ? '#7fae4a' : '#5c8a38'); if (v === 2) for (const [x, y] of [[14, 24], [58, 18], [60, 24]]) m.r(x!, y!, 5, 2, '#d8432f').p(x! + 1, y!, '#fff').r(x! + 2, y! + 2, 1, 2, '#f4e4cc'); m.r(24, 22, 28, 22, '#1c1420').r(27, 18, 22, 5, '#1c1420').r(31, 16, 14, 3, '#1c1420');
    m.ball(38, 36, 10, 8, ['#a87048', '#7a4c30', '#4f3020']).ball(38, 29, 7, 6, ['#a87048', '#7a4c30', '#4f3020']).ball(32, 24, 2.5, 2.5, ERDE).ball(44, 24, 2.5, 2.5, ERDE).ball(38, 32, 4, 2.6, ['#e8c898', '#d0a878', '#a87f58']); if (v === 1) m.r(33, 28, 3, 1, '#1c1420').r(41, 28, 3, 1, '#1c1420'); else m.r(34, 27, 2, 2, '#1c1420').r(41, 27, 2, 2, '#1c1420'); m.r(37, 30, 3, 2, '#1c1420'); if (v === 0) m.r(54, 41, 6, 1, '#f4ead4').r(53, 40, 1, 3, '#f4ead4').r(60, 40, 1, 3, '#f4ead4');
  },
  sumpf: (m, v) => {
    m.ball(38, 30, 36, 14, ['#7a6a44', '#5c5236', '#443c2c']).ball(36, 30, 28, 9, ['#5f7a4c', '#465c40', '#344434']); for (const [x, y] of [[20, 28], [44, 33], [54, 27], [32, 25]]) m.r(x!, y!, 6, 1, '#93ac70').r(x! + 1, y! - 1, 3, 1, '#c8dc98');
    for (const [x, h] of [[8, 20], [11, 26], [15, 17], [62, 24], [66, 19], [58, 15]]) m.r(v === 1 ? 76 - x! : x!, 36 - h!, 1, h!, '#7a9a48').r(v === 1 ? 75 - x! : x! - 1, 33 - h!, 3, 6, '#7a4c30').p(v === 1 ? 76 - x! : x!, 32 - h!, '#c8dc98'); if (v === 0) m.r(40, 12, 3, 18, '#5f4434').r(43, 16, 6, 2, '#5f4434').r(34, 19, 6, 2, '#5f4434'); else if (v === 1) m.r(26, 25, 24, 4, '#6b4e3c').r(26, 25, 24, 1, '#947054').r(50, 24, 2, 5, '#c49a70').r(31, 22, 2, 3, '#6b4e3c').r(38, 24, 6, 1, '#7fae4a'); else { for (const [x, y] of [[26, 30], [40, 27], [48, 33]]) m.r(x!, y!, 7, 3, '#5f9a4a').r(x! + 1, y! - 1, 5, 1, '#94c860').r(x! + 2, y! - 3, 3, 2, '#ffd0e4').p(x! + 3, y! - 3, '#ffe05a'); m.ball(35, 24, 3, 2, ['#a8d468', '#6f9a3c', '#4c7030']).p(33, 22, '#fff').p(36, 22, '#fff'); }
  },
  schlucht: (m, v) => {
    for (let x = 0; x < 76; x++) { const o = 14 + Math.round(Math.sin(x / (9 - v) + v * 2) * 3 + zufall(x >> 1, 4 + v) * 3), h = Math.round(20 * Math.sqrt(Math.max(0, 1 - ((x - 38) / 38) ** 2))) + 2; m.r(x, o, 1, h + 4, '#8a6a50').r(x, o + 3, 1, h, '#4f3a3c').r(x, o + 7, 1, Math.max(0, h - 6), '#221a2c').r(x, o - 1, 1, 1, '#b8e070'); }
    if (v === 2) m.r(24, 30, 12, 1, '#7fd0e8').r(27, 32, 14, 1, '#4f9ac0').r(38, 34, 10, 1, '#7fd0e8'); // ganz unten rauscht ein Bach
    m.r(6, 6, 3, 14, '#6b3f22').r(66, 6, 3, 14, '#6b3f22').r(4, 8, 14, 3, '#c98a4a').r(16, 11, 3, 2, '#c98a4a').r(60, 8, 12, 3, '#c98a4a'); if (v === 1) m.r(18, 12, 2, 9, '#c8b088').r(17, 20, 4, 2, '#c98a4a').r(56, 11, 2, 6, '#c8b088').r(55, 16, 4, 2, '#c98a4a');
  },
};
/** Im Winter ist alles Grün erfroren: graubraun, die hellen Stellen bereift */
function welke(m: Maler): void { const d = m.g.getImageData(0, 0, 80, 50), q = d.data; for (let i = 0; i < q.length; i += 4) { const r = q[i]!, g = q[i + 1]!, b = q[i + 2]!; if (!q[i + 3] || g <= r || g <= b) continue; const h = (r + g + b) / 3; q[i] = h * 0.95 + 14; q[i + 1] = h * 0.98 + 12; q[i + 2] = h * 1.02 + 22; } m.g.putImageData(d, 0, 0); }
const da = new Map<string, HTMLCanvasElement>();
export function huerdenbild(id: string, v = 0, winter = false, kahl = false): HTMLCanvasElement {
  const k = id + v + winter + kahl; let c = da.get(k); if (c) return c; const m = new Maler(80, 50); m.g.translate(2, 2); BILD[id]!(m, v); m.g.setTransform(1, 0, 0, 1, 0, 0); if (winter) welke(m); m.rand().zu();
  if (id !== 'schlucht' && !kahl) for (let i = 0; i < 13; i++) { const x = 6 + i * 5.4 + zufall(i, v, 37) * 3, h = 2 + zufall(i, v, 38) * 4, y = 49 - Math.round(Math.abs(i - 6) * (id === 'sumpf' ? 0.9 : 0.35)); m.r(x, y - h, 1, h, winter ? '#ffffff' : '#8ad45a').r(x + 1, y - h + 1, 1, h - 1, winter ? '#c3d5e8' : '#4f9136'); } // Halme davor
  da.set(k, (c = winter ? verschneit(m.c, v) : m.c)); return c;
}
