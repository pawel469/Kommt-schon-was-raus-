// Bilder und Worte zu eigenart-land.ts: Urbäume im Riesenwald, Oasen und ihre Karawanen in den Goldenen Dünen
import { Maler } from './bilder.ts';
import { DEF } from './daten.ts';
import type { Typ } from './daten.ts';
import type { Ort } from './eigenart.ts';
import { ARTEN, BAUM_WEIT, OASE_WEIT, SCHATTEN, WALDWERK, aufLandort, einzelne, landort, mitte, vertreibtKarawane, weckt } from './eigenart-land.ts';
import { stueckVon, zufall } from './karte.ts';
import type { Spiel } from './regeln.ts';

type Matt = (b: HTMLCanvasElement, p: number) => HTMLCanvasElement | null;
const F = 16, da = new Map<string, HTMLCanvasElement>(), merke = (k: string, neu: () => HTMLCanvasElement): HTMLCanvasElement => { let c = da.get(k); if (!c) da.set(k, (c = neu())); return c; };
export const rastet = (o: Ort): boolean => o.art === 'oase' && einzelne(o) >= ARTEN;

// ---------- Urbaum ----------
/** So weit reicht sein Schatten: dunkler Waldboden mit ausgefranstem Rand, Farn und Pilzen. Steht ein Haus darin, ist er nur noch ein Hauch */
const schattenbild = (v: number, winter: boolean, wach: boolean): HTMLCanvasElement => merke('w' + v + winter + wach, () => {
  const r = SCHATTEN * F, l = r * 2 + 4, m = new Maler(l, l), f = winter ? '#3a5a8a' : '#0e3524';
  for (let y = 0; y < l; y++) for (let x = 0; x < l; x++) { const d = Math.hypot(x - l / 2 + 0.5, y - l / 2 + 0.5) / r; if (d < 0.8 + zufall(x >> 1, y >> 1, v + 11) * 0.2) m.p(x, y, f + (wach ? (d < 0.6 ? '78' : '5c') : '2c')); }
  if (wach) for (let i = 0; i < 16; i++) { const w = i * 2.4 + v, d = r * (0.5 + zufall(i, v, 12) * 0.38), x = l / 2 + Math.cos(w) * d | 0, y = l / 2 + Math.sin(w) * d | 0; if (i % 3 === 0) m.r(x, y, 2, 3, '#f0e4cc').r(x - 1, y - 1, 4, 2, winter ? '#ffffff' : i % 2 ? '#7ad8d0' : '#d8584a').p(x, y - 1, '#ffffff'); else m.r(x, y, 1, 3, '#2f7a48').r(x - 2, y - 1, 2, 1, '#5fae58').r(x + 1, y - 1, 2, 1, '#5fae58').p(x, y - 2, '#8fd070'); }
  return m.c;
});
const LAUB = { wach: ['#8fd05a', '#3f9048', '#1f5c3e'], muede: ['#b4ac78', '#80804e', '#565a3c'], schnee: ['#ffffff', '#a9c6d8', '#3f7468'] };
/** Breit und uralt, aber nicht höher als nötig: Die Häuser hinter ihm sollen zu sehen sein */
const baumbild = (v: number, winter: boolean, wach: boolean): HTMLCanvasElement => merke('u' + v + winter + wach, () => {
  const m = new Maler(80, 68), f = winter ? LAUB.schnee : wach ? LAUB.wach : LAUB.muede, h = ['#a5703f', '#7a4c2c', '#4f2f22'], u = 66;
  for (let y = 30; y < u; y++) { const t = (y - 30) / (u - 30), b = Math.round(9 + t ** 4 * 9 + (1 - t) ** 3 * 5); for (let x = -b; x < b; x++) { const n = zufall((x + 40 + (y >> 3)) >> 1, y >> 4, v + 21); m.p(40 + x, y, x < -b * 0.55 ? h[0]! : x > b * 0.45 || n < 0.2 ? h[2]! : n > 0.85 ? h[0]! : h[1]!); } }
  for (const [x, d, l] of [[27, -1, 13], [52, 1, 13], [33, -1, 5], [46, 1, 6]] as const) for (let i = 0; i < l; i++) { const y = u - 7 + Math.round(6 * Math.sqrt(i / l)) + (l < 9 ? 1 : 0), k = Math.min(u + 1 - y, 4 - (i * 3 / l | 0)); m.r(x + d * i, y, 1, k, d < 0 ? h[1]! : h[2]!).p(x + d * i, y, h[d < 0 ? 0 : 1]!); } // Wurzeln
  m.r(36, 48, 7, 9, '#24161c').r(37, 46, 5, 2, '#24161c').r(35, 48, 1, 9, h[0]!); if (wach) m.r(38, 51, 1, 2, '#ffe07a').r(41, 51, 1, 2, '#ffe07a'); else m.r(37, 52, 2, 1, h[1]!).r(40, 52, 2, 1, h[1]!); // im Astloch wohnt jemand
  if (!winter) m.r(27, 58, 5, 3, '#6a9a3c').r(28, 57, 3, 1, '#9fcc5a').r(49, 60, 4, 2, '#6a9a3c');
  for (const [x, y, rx, ry, t] of [[40, 33, 25, 9, 2], [15, 26, 13, 10, 0], [65, 27, 13, 10, 1], [28, 29, 14, 9, 1], [53, 30, 14, 9, 1], [24, 16, 15, 12, 0], [56, 17, 16, 12, 1], [40, 12, 17, 11, 0], [34, 25, 11, 7, 0], [50, 26, 10, 6, 0], [17, 21, 8, 6, 0], [64, 21, 8, 6, 0]] as const) m.ball(x, y, rx, ry, t === 2 ? [f[1]!, f[2]!, f[2]!] : t ? [f[1]!, f[1]!, f[2]!] : f, 0.55, v * 7 + x);
  for (let i = 0; i < 26; i++) { const x = 8 + zufall(i, v, 22) * 62 | 0, y = 5 + zufall(i, v, 23) * 28 | 0; if (m.g.getImageData(x, y, 1, 1).data[3]! > 100) m.r(x, y, 3, 1, f[0]!).r(x, y + 1, 3, 1, f[2]!); }
  return m.rand(winter ? '#3c5468' : '#142f30').c;
});

// ---------- Oase ----------
const B_ = 72, H_ = 56;
/** Teich mit grünem Ufer, flach im Sand */
const teichbild = (v: number): HTMLCanvasElement => merke('t' + v, () => {
  const m = new Maler(B_, H_), mx = B_ / 2, my = H_ / 2; const in_ = (x: number, y: number, a: number, b: number): boolean => { const w = Math.atan2(y - my, x - mx), r = 1 + Math.sin(w * 3 + v * 2) * 0.07 + Math.sin(w * 7 + v) * 0.03; return ((x - mx) / (a * r)) ** 2 + ((y - my) / (b * r)) ** 2 < 1; };
  for (let y = 0; y < H_; y++) for (let x = 0; x < B_; x++) { const n = zufall(x >> 1, y >> 1, v + 31); if (in_(x, y, 21, 12)) m.p(x, y, !in_(x, y - 3, 21, 12) ? '#1f7a9a' : in_(x, y, 13, 7) ? '#2f9cc0' : n > 0.9 ? '#a8f0f0' : '#4fc0d0'); else if (in_(x, y, 23, 14)) m.p(x, y, '#f4e2a8'); else if (in_(x, y, 32, 23) && (in_(x, y, 28, 19) || n > 0.4)) m.p(x, y, n > 0.86 ? '#b4e06a' : n < 0.2 ? '#5da63e' : '#7cc850'); }
  for (let i = 0; i < 7; i++) { const w = i * 0.9 + v, x = mx + Math.cos(w) * 23 | 0, y = my + Math.sin(w) * 14 | 0; m.r(x, y - 5, 1, 6, '#3f8a3c').r(x + 2, y - 3, 1, 4, '#5da63e').r(x, y - 7, 1, 3, '#9a5f38'); } for (const [x, y] of [[31, 32], [43, 24]] as const) m.r(x, y, 4, 2, '#5fae58').r(x + 1, y - 1, 2, 1, '#ff9ac0'); return m.c;
});
const palmenbild = (v: number): HTMLCanvasElement => merke('p' + v, () => {
  const h = v ? 22 : 28, l = v ? 1 : -1, m = new Maler(38, h + 14), u = h + 12, x0 = 18, ort = (t: number): number => x0 + Math.round(l * t * t * 6); for (let i = 0; i < h; i++) { const x = ort(i / h); m.r(x, u - i, 3, 1, i % 4 === 0 ? '#7a4c2c' : '#b08050').p(x, u - i, '#d8a870'); }
  const cx = ort(1) + 1; for (const [w, r] of [[-0.3, 12], [0.4, 11], [-1.1, 9], [3.45, 12], [2.75, 11], [4.2, 9]] as const) for (let i = 0; i < r; i++) { const x = cx + Math.cos(w) * i, y = 11 + Math.sin(w) * i * 0.8 + i * i / 24; m.r(x, y, 2, 2, i > r - 3 ? '#2a6e3c' : '#4fa844').p(x, y - 1, '#a8e05c'); if (i % 2) m.p(x, y + 2, '#2a6e3c'); }
  m.r(cx - 2, 13, 2, 2, '#e0a050').r(cx + 1, 14, 2, 2, '#b87038'); return m.rand('#1f3a2c').c;
});
/** Ein Kamel mit bunter Decke und Packtaschen. kopf: es schaut gerade ein wenig höher */
const kamelbild = (decke: number, links: boolean, kopf: number): HTMLCanvasElement => merke('k' + decke + links + kopf, () => {
  const m = new Maler(25, 22), f = ['#f0c890', '#d09a5c', '#9a6a3c'], q = [['#ff8a6a', '#d8432f'], ['#7ad8d0', '#2f8aa0'], ['#ffe07a', '#c88a2a']][decke]!, X = (x: number, b: number): number => (links ? 24 - x - b : x), r = (x: number, y: number, b: number, h: number, c: string): void => { m.r(X(x, b), y, b, h, c); }, k = 3 - kopf;
  for (const [x, c] of [[4, f[2]!], [7, f[1]!], [12, f[2]!], [15, f[1]!]] as const) r(x, 14, 2, 7, c); r(3, 9, 14, 6, f[1]!); r(4, 9, 12, 1, f[0]!); r(3, 14, 14, 1, f[2]!); r(7, 6, 6, 3, f[1]!); r(8, 5, 4, 1, f[0]!); r(2, 10, 1, 4, f[2]!); r(16, 7, 3, 5, f[1]!); r(18, k + 2, 2, 8 - k, f[1]!); r(18, k, 5, 3, f[1]!); r(18, k, 4, 1, f[0]!); r(18, k - 1, 1, 1, f[2]!); r(20, k + 1, 1, 1, '#2a1b26'); r(22, k + 2, 1, 1, f[2]!);
  r(6, 8, 8, 5, q[1]!); r(6, 8, 8, 1, q[0]!); r(6, 12, 8, 1, q[0]!); r(8, 9, 4, 3, '#8a5a34'); r(8, 9, 4, 1, '#c98d52'); return m.rand().c;
});

// ---------- Auf der Karte ----------
/** Schatten und Teich liegen flach, Baum, Palmen und Kamele stehen zwischen den Häusern */
export function legeLandort(g: CanvasRenderingContext2D, leg: (y: number, f: () => void) => void, s: Spiel, o: Ort, i: number, t: number, ruhig: boolean, winter: boolean, matt: Matt): void {
  const [a, c] = mitte(o), X = Math.round(a * F), Y = Math.round(c * F), p = stueckVon(o.x + 1, o.y + 1), v = i % 3;
  if (o.art === 'urbaum') {
    const wach = !o.trueb, sb = matt(schattenbild(v, winter, wach), p), b = matt(baumbild(v, winter, wach), p); if (!b || !sb) return; g.drawImage(sb, X - (sb.width >> 1), Y - (sb.height >> 1));
    leg(o.y + 1, () => { g.drawImage(b, X - 40, Y + F + 1 - b.height); if (!wach || !s.mein(o.x, o.y)) return; for (let n = 0; n < 6; n++) { const u = ruhig ? n * 1.7 : t * 0.25 + n * 1.7, hell = ruhig ? 0.8 : Math.sin(u * 5 + n) * 0.5 + 0.5; g.globalAlpha = hell; g.fillStyle = '#fff2a8'; g.fillRect(Math.round(X + Math.sin(u + n * 2) * 34), Math.round(Y - 14 + Math.cos(u * 1.3 + n) * 26), 2, 2); } g.globalAlpha = 1; }); return;
  }
  const b = matt(teichbild(v), p); if (!b) return; g.drawImage(b, X - B_ / 2, Y - H_ / 2);
  if (!ruhig) { g.fillStyle = '#e4fffa'; for (let n = 0; n < 3; n++) { const k = (t * 0.3 + n / 3) % 1; g.globalAlpha = 0.6 * (1 - k); g.fillRect(X - 13 + n * 9, Y - 5 + n * 4, 2 + Math.round(k * 5), 1); } g.globalAlpha = 1; }
  for (const [n, x] of [[0, -25], [1, 24]] as const) { const q = matt(palmenbild((n + i) % 2), p); if (q) leg(o.y, () => g.drawImage(q, X + x - 19, Y - 5 - q.height + n * 3)); }
  if (rastet(o)) for (const [n, x, y] of [[0, -21, 21], [1, 3, 24], [2, 25, 19]] as const) { const q = matt(kamelbild(n, n === 2, !ruhig && Math.sin(t * 0.7 + n * 2.3 + i) > 0.6 ? 1 : 0), p); if (q) leg(o.y + 2, () => g.drawImage(q, X + x - 12, Y + y - q.height)); }
}
function kreis(g: CanvasRenderingContext2D, o: Ort, weit: number, hell: string): void {
  const n = Math.round(weit * 5) * 2, [a, c] = mitte(o); for (let k = 0; k < n; k++) { const w = k / n * Math.PI * 2, x = Math.round((a + Math.cos(w) * weit) * F / 2) * 2, y = Math.round((c + Math.sin(w) * weit) * F / 2) * 2; g.fillStyle = '#2a2233'; g.fillRect(x - 2, y - 2, 4, 4); g.fillStyle = hell; g.fillRect(x - 1, y - 1, 2, 2); }
}
/** Beim Bauen: der helle Kreis hilft diesem Haus, im roten nähme es dem Urbaum die Ruhe */
export function landkreise(g: CanvasRenderingContext2D, l: Ort[], t: Typ, sieht: (p: number) => boolean): void {
  for (const o of l) { if ((o.art !== 'urbaum' && o.art !== 'oase') || !sieht(stueckVon(o.x + 1, o.y + 1))) continue; if (o.art === 'oase') { if (DEF[t].raus) kreis(g, o, OASE_WEIT, '#fff6d0'); } else if (!o.trueb) { kreis(g, o, SCHATTEN, '#ff9a8a'); if (WALDWERK.includes(t)) kreis(g, o, BAUM_WEIT, '#fff6d0'); } }
}

// ---------- Worte ----------
/** Über dem Haus, das man gerade setzt */
export function landwort(l: Ort[], t: Typ, x: number, y: number): { text: string; gut: boolean } | null {
  if (weckt(l, x, y)) return { text: 'Stört den Urbaum', gut: false }; if (vertreibtKarawane(l, t, x, y)) return { text: 'Vertreibt die Karawane', gut: false }; const o = landort(l, t, x, y); if (!o) return null;
  if (o.art === 'urbaum') return { text: 'Am Urbaum', gut: true }; const n = einzelne(o, t); return n >= ARTEN ? { text: 'Karawane', gut: true } : { text: `Oase: ${n} von ${ARTEN}`, gut: n > einzelne(o) };
}
/** Wer den Ort antippt, erfährt, was er braucht */
export function landspruch(s: Spiel, l: Ort[], wx: number, wy: number): string | null {
  const o = l.find((q) => (q.art === 'urbaum' || q.art === 'oase') && s.mein(q.x, q.y) && (aufLandort(q, Math.floor(wx / F), Math.floor(wy / F)) || (q.art === 'urbaum' && Math.abs(wx - mitte(q)[0] * F) < 26 && wy > q.y * F - 30 && wy < q.y * F))); if (!o) return null;
  if (o.art === 'urbaum') return o.trueb ? 'Der Urbaum schläft, denn in seinem Schatten steht ein Haus' : 'Urbaum: Holzfäller, Köhlereien und Sägewerke am Rand schaffen das Dreifache, solange kein Haus in seinem Schatten steht';
  return rastet(o) ? 'Hier rastet eine Karawane. Alle Betriebe an der Oase schaffen das Vierfache, ohne mehr Zutaten zu brauchen' : `Betriebe, die es an dieser Oase nur einmal gibt: ${einzelne(o)} von ${ARTEN}. Dann rastet hier eine Karawane`;
}
export const landname = (o: Ort): string => (o.art === 'urbaum' ? 'Urbaum' : 'Oase');
