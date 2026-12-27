// Was die Gegenmittel auf der Karte zeigen: Zeichen am Haus, nasse Dächer, Sandsäcke, davoneilende Räuber, Windsack und Stroh, Eiszapfen, Wünsche eines Drachen
import { Maler, leutebild } from './bilder.ts';
import { HAUFEN, WIND, dran, gruppe, haeuserVon, hochwasser, kern, loesung, mittel, pegel, raeuber, runden, wahlen } from './gegenmittel.ts';
import type { Haus, Spiel } from './regeln.ts';
import { opt } from './optionen.ts';

const F = 16, R = '#2a1b26'; type G = CanvasRenderingContext2D;
const da = new Map<string, HTMLCanvasElement>(), merke = (k: string, f: () => HTMLCanvasElement): HTMLCanvasElement => { let c = da.get(k); if (!c) { c = f(); da.set(k, c); } return c; };
/** Holztäfelchen mit Tropfen, Sack oder Schloss. Grau heißt: gerade geht es nicht */
const zeichenbild = (art: string, grau: boolean): HTMLCanvasElement => merke('z' + art + grau, () => {
  const m = new Maler(23, 28), brett = grau ? '#a89c94' : '#f4dfae', hell = grau ? '#bcb2aa' : '#fff6da', tief = grau ? '#7a7078' : '#b07a44'; m.r(10, 20, 3, 6, tief).r(1, 1, 21, 19, tief).r(2, 2, 19, 16, brett).r(2, 2, 19, 1, hell);
  const f = (c: string, g: string): string => (grau ? g : c);
  if (art === 'brand') m.r(11, 4, 1, 2, f('#4a9ad8', '#7a7484')).r(10, 6, 3, 2, f('#4a9ad8', '#7a7484')).r(9, 8, 5, 2, f('#4a9ad8', '#7a7484')).r(8, 10, 7, 4, f('#3a80c4', '#6e6878')).r(9, 14, 5, 2, f('#2a5f9c', '#5e5868')).r(9, 10, 2, 3, f('#c8ecff', '#a49cac'));
  if (art === 'flut') m.r(5, 8, 13, 8, f('#b48a54', '#8a8280')).r(6, 7, 11, 1, f('#d8b47c', '#a49c98')).r(6, 16, 11, 1, f('#8a6238', '#6a6264')).r(9, 4, 5, 3, f('#d8b47c', '#a49c98')).r(9, 6, 5, 1, f('#a8382c', '#6a6264')).r(6, 9, 3, 2, f('#d8b47c', '#a49c98'));
  if (art === 'raub') m.r(8, 4, 7, 2, f('#8a96a8', '#7a7484')).r(7, 5, 2, 5, f('#8a96a8', '#7a7484')).r(14, 5, 2, 5, f('#8a96a8', '#7a7484')).r(6, 9, 11, 8, f('#e0a030', '#8a8280')).r(6, 9, 11, 1, f('#ffe07a', '#a49c98')).r(11, 11, 2, 4, R);
  return m.rand().c;
});
const sack = (): HTMLCanvasElement => merke('sack', () => new Maler(12, 8).r(1, 2, 10, 5, '#b48a54').r(2, 1, 8, 1, '#d8b47c').r(2, 2, 4, 2, '#d8b47c').r(1, 6, 10, 1, '#8a6238').rand().c);
const beute = (): HTMLCanvasElement => merke('beute', () => { const m = new Maler(17, 18); m.ball(8, 11, 7, 6, ['#e6c48c', '#b48a54', '#8a6238']).r(6, 2, 5, 4, '#d8b47c').r(6, 5, 5, 1, '#a8382c').r(7, 9, 4, 4, '#ffd048').r(8, 10, 2, 2, '#fff2a8'); return m.rand().c; });
/** Täfelchen zur Wahl: ein bis drei Scheite, oder Wasserfass, Schinken und Kissen */
const wahlbild = (art: string, i: number, grau: boolean): HTMLCanvasElement => merke('w' + art + i + grau, () => {
  const m = new Maler(25, 24); m.r(1, 1, 23, 21, grau ? '#7a7078' : '#b07a44').r(2, 2, 21, 18, grau ? '#a89c94' : '#f4dfae').r(2, 2, 21, 1, grau ? '#bcb2aa' : '#fff6da'); if (art === 'eis') for (let k = 0; k <= i; k++) scheit(m, 4, 14 - k * 5 - (i === 0 ? 4 : i === 1 ? 2 : 0), grau); else ding(m, i, 6, 4); return m.rand().c;
});
const scheit = (m: Maler, x: number, y: number, grau: boolean): Maler => m.r(x, y, 17, 4, grau ? '#6e6068' : '#8a5630').r(x, y, 17, 1, grau ? '#8a7c84' : '#b87a44').r(x + 14, y, 3, 4, grau ? '#bcb0ac' : '#f0c890').r(x + 15, y + 1, 1, 2, grau ? '#8a7c84' : '#b87a44').r(x + 4, y + 2, 4, 1, grau ? '#54484e' : '#5e3820');
function ding(m: Maler, i: number, x: number, y: number): void {
  if (i === 0) m.r(x + 1, y + 2, 11, 12, '#a86a3a').r(x, y + 5, 13, 6, '#a86a3a').r(x + 3, y + 2, 1, 12, '#7a4a28').r(x + 8, y + 2, 1, 12, '#7a4a28').r(x, y + 5, 13, 1, '#6a7080').r(x, y + 11, 13, 1, '#6a7080').r(x + 1, y, 11, 3, '#3a80c4').r(x + 3, y, 5, 1, '#c8ecff');
  if (i === 1) m.ball(x + 5, y + 6, 5.5, 5, ['#f0907a', '#c8543e', '#8a3230']).r(x + 9, y + 9, 3, 3, '#fff6da').r(x + 11, y + 11, 2, 3, '#fff6da').r(x + 12, y + 10, 2, 2, '#fff6da').r(x + 3, y + 3, 3, 1, '#ffd0b8');
  if (i === 2) m.r(x, y + 3, 13, 9, '#7a68b0').r(x + 1, y + 2, 11, 9, '#a894dc').r(x + 2, y + 3, 5, 2, '#d8ccf8').r(x - 1, y + 1, 2, 2, '#ffd048').r(x + 12, y + 1, 2, 2, '#ffd048').r(x - 1, y + 11, 2, 2, '#ffd048').r(x + 12, y + 11, 2, 2, '#ffd048');
}
const gabe = (i: number): HTMLCanvasElement => merke('gabe' + i, () => { const m = new Maler(18, 18); ding(m, i, 2, 2); return m.rand().c; });
/** Woran der Drache denkt: Tropfen, blanker Knochen oder Schlaf */
const wunsch = (i: number): HTMLCanvasElement => merke('wunsch' + i, () => {
  const m = new Maler(32, 34), w = '#ffffff'; m.r(5, 1, 22, 22, w).r(2, 4, 28, 16, w).r(3, 2, 26, 20, w).r(12, 25, 6, 4, w).r(10, 30, 3, 2, w);
  if (i === 0) for (const [x, y] of [[8, 6], [20, 6], [14, 11]] as const) m.r(x + 1, y, 2, 2, '#4a9ad8').r(x, y + 2, 4, 4, '#3a80c4').r(x + 1, y + 6, 2, 1, '#2a5f9c').r(x, y + 2, 1, 2, '#c8ecff');
  if (i === 1) m.r(9, 10, 14, 4, '#b8a078').r(6, 7, 5, 5, '#b8a078').r(6, 12, 5, 5, '#b8a078').r(21, 7, 5, 5, '#b8a078').r(21, 12, 5, 5, '#b8a078').r(9, 10, 14, 1, '#e0cca4');
  if (i === 2) for (const [x, y, n] of [[5, 11, 7], [13, 7, 6], [21, 4, 5]] as const) { m.r(x, y, n, 2, '#5a4a9a').r(x, y + n, n, 2, '#5a4a9a'); for (let k = 0; k < n - 1; k++) m.r(x + n - 2 - k, y + 1 + k, 2, 1, '#5a4a9a'); }
  return m.rand().c;
});
const stroh = (an: boolean): HTMLCanvasElement => merke('stroh' + an, () => { const m = new Maler(20, 14); m.r(2, 7, 16, 5, '#b8862c').r(4, 4, 12, 5, '#d8a83c').r(7, 2, 6, 4, '#f0cc60').r(4, 9, 2, 3, '#8a6020').r(9, 6, 1, 5, '#8a6020').r(13, 8, 2, 3, '#8a6020').r(6, 5, 2, 2, '#fff0a0').r(12, 5, 2, 2, '#f0cc60'); if (an) m.r(6, 3, 8, 6, '#ff8a2f').r(8, 2, 4, 6, '#ffd048').r(9, 5, 2, 3, '#fffbe0'); return m.rand().c; });
const zapfen = (): HTMLCanvasElement => merke('zapfen', () => { const m = new Maler(12, 24); for (let i = 0; i < 20; i++) { const n = Math.max(2, Math.round(9 * (1 - i / 21))); m.r(6 - (n >> 1), 2 + i, n, 1, '#a8dcf8').r(6 - (n >> 1), 2 + i, Math.max(1, n >> 2), 1, '#ffffff'); } m.r(1, 1, 10, 3, '#ffffff'); return m.rand('#2c5a8c').c; });
/** Der Windsack auf dem Dach zeigt, wohin der Wind weht */
function windsack(g: G, x: number, y: number, n: number, t: number): void {
  const [dx, dy] = WIND[n]!, ox = x + (dy ? 2 : 0); g.fillStyle = R; g.fillRect(x - 2, y, 4, 24); g.fillStyle = '#c8b8a8'; g.fillRect(x - 1, y + 1, 2, 22); for (const rand of [true, false]) for (let i = 0; i < 5; i++) { const b = 9 - i, w = Math.round(Math.sin(t * 5 - i) * (i / 4)), px = dx ? ox + (dx > 0 ? i * 5 : -(i + 1) * 5) : ox - (b >> 1) + w, py = dy ? y + (dy > 0 ? i * 5 : -(i + 1) * 5) : y + 1 + ((9 - b) >> 1) + w, q = rand ? 1 : 0; g.fillStyle = rand ? R : i % 2 ? '#fff6da' : '#d8432f'; g.fillRect(px - q, py - q, (dx ? 5 : b) + 2 * q, (dy ? 5 : b) + 2 * q); }
}
const luft = { x: 0, y: 0, vx: 0, vy: 0, t: 0 };
/** Der Schwarm treibt mit dem Wind und dreht weich mit ihm */
export function trift(s: Spiel, t: number): [number, number] { const dt = Math.min(0.1, Math.max(0, t - luft.t)), [x, y] = WIND[loesung(s)]!; luft.t = t; if (!opt.ruhig) { luft.vx += (x * 70 - luft.vx) * dt * 2; luft.vy += (y * 70 - luft.vy) * dt * 2; luft.x += luft.vx * dt; luft.y += luft.vy * dt; } return [luft.x, luft.y]; }
const fuss = (h: Haus): [number, number] => [(h.x + 1) * F, (h.y + 2) * F];

/** Welche Häuser es schon erwischt hat: Dort zeichnet unheilbild.ts Feuer, Wasser und Räuber */
export function getroffen(s: Spiel): Haus[] {
  const u = s.z.unheil!, r = runden(u), gut = new Set(r.gut.flatMap((n) => gruppe(u, n))), jetzt = new Set(dran(s)?.haeuser.map((h) => h.id)), l = kern(u); for (let n = 0; n < r.nr; n++) if (!r.gut.includes(n)) l.push(...gruppe(u, n)); return haeuserVon(s, [...new Set(l)].filter((id) => !gut.has(id) && !jetzt.has(id)));
}
/** So hoch steht das Wasser, 1 heißt: wie immer */
export const wasser = (s: Spiel): number => (mittel(s) === 'flut' ? 0.3 + 0.7 * pegel(s.z.unheil!, s.z.zeit) : 1);

export function maleGegenmittel(g: G, s: Spiel, t: number, drache?: { x: number; y: number; links: boolean }): void {
  const art = mittel(s), u = s.z.unheil; if (!art || !u) return; const r = runden(u), d = dran(s), z = s.z.zeit, tobt = s.tobt(), ruhig = opt.ruhig, jetzt = new Set(d?.haeuser.map((h) => h.id)), t1 = ruhig ? 0 : t;
  for (const n of r.gut) for (const h of haeuserVon(s, gruppe(u, n))) if (!jetzt.has(h.id)) { // gerettet
    const [x, y] = fuss(h);
    if (art === 'brand') { g.fillStyle = '#4a9ad860'; g.beginPath(); g.ellipse(x, y + 1, 19, 5, 0, 0, 7); g.fill(); for (let i = 0; i < 6; i++) { const q = ruhig ? (i * 0.17) % 1 : (t * 0.7 + i * 0.37 + h.id * 0.13) % 1; g.fillStyle = i % 2 ? '#c8ecff' : '#6cb8e8'; g.fillRect(x - 13 + i * 5, Math.round(y - 20 + q * 20), 1, 3); } }
    if (art === 'flut') for (const [i, dx, dy] of [[0, -18, 0], [1, -8, 2], [2, 2, 2], [3, 11, 0], [4, -13, -4], [5, -3, -3], [6, 7, -4]] as const) if (i < 7) g.drawImage(sack(), x + dx - 2, y + dy - 4);
    if (art === 'plage') { g.drawImage(stroh(true), x + 9, y - 8); for (let k = 0; k < 10; k++) { const q = ruhig ? k / 10 : (t * 0.22 + k / 10) % 1; g.fillStyle = `rgba(216,210,204,${0.6 * (1 - q)})`; const w = 4 + Math.round(q * 6); g.fillRect(Math.round(x + 17 - q * 38 + Math.sin(q * 7 + k) * 3), Math.round(y - 12 - q * 30), w, w); } }
    if (art === 'eis') { g.fillStyle = `rgba(255,170,70,${ruhig ? 0.24 : 0.22 + Math.sin(t * 6 + h.id) * 0.04})`; g.beginPath(); g.ellipse(x, y - 8, 24, 16, 0, 0, 7); g.fill(); const w = ruhig ? 0 : Math.floor(t * 6 + h.id) % 2; for (const [f, a, b] of [[R, 7, 12], ['#ff8a2f', 6, 11], ['#ffd048', 3, 7]] as const) { g.fillStyle = f; g.fillRect(x + 16 - (a >> 1), y - 2 - b - (f === R ? 0 : w), a, b); } g.fillStyle = R; g.fillRect(x + 8, y - 4, 16, 6); g.fillStyle = '#8a5630'; g.fillRect(x + 9, y - 3, 14, 4); g.fillStyle = '#b87a44'; g.fillRect(x + 9, y - 3, 14, 1); }
    if (art === 'drache') g.drawImage(gabe((h.id + n) % 3), x + 6, y - 15);
    if (art === 'raub') { const c = zeichenbild('raub', false); g.drawImage(c, 2, 2, 19, 16, x + 6, y - 14, 15, 13); }
  }
  if (tobt && art === 'raub') for (const [i, q] of raeuber(s).entries()) { // wer nichts trägt, hat eine Fackel und gute Laune
    const x = Math.round(q.x), y = Math.round(q.y), takt = ruhig ? 1 : 1 + (Math.floor(t * 5 + i) % 2); g.fillStyle = '#1a203050'; g.fillRect(x - 6, y - 2, 12, 3); if (q.sack) for (let k = 1; k < 4; k++) { const m = k * 9 + (ruhig ? 0 : (t * 9) % 9); g.fillStyle = R; g.fillRect(x + (q.links ? m : -m) - 1, y - 3 - (k % 2) * 2, 4, 4); g.fillStyle = '#ffd048'; g.fillRect(x + (q.links ? m : -m), y - 2 - (k % 2) * 2, 2, 2); }
    g.drawImage(leutebild('#5a2030', i % 2 ? R : '#7a2a2a', false, takt, q.links, false), x - 6, y - 16); if (q.sack) g.drawImage(beute(), x + (q.links ? 1 : -18), y - 24 - (takt - 1));
  }
  if (art === 'drache' && drache && d && d.haeuser.length) g.drawImage(wunsch(loesung(s)), Math.round(drache.x) + (drache.links ? -78 : 46), Math.round(drache.y) - 24);
  if (art === 'plage' || art === 'eis' || art === 'drache') { // die Antwort liegt ums Haus oder darüber
    const w = wahlen(s), n = loesung(s), h = d?.haeuser[0]; if (!d || !h) return; const [x, y] = fuss(h), warte = z < r.frei;
    if (art === 'eis') for (const q of d.haeuser) { const [a, b] = fuss(q); for (let k = 0; k <= n; k++) g.drawImage(zapfen(), a - 6 + Math.round((k - n / 2) * 12), b - 32); }
    if (art === 'plage') { for (const [k, q] of w.entries()) { if (!warte) { g.fillStyle = '#fff2a840'; g.beginPath(); g.ellipse(q.x, q.y + 2, 13 + Math.sin(t1 * 3 + k), 7, 0, 0, 7); g.fill(); } g.globalAlpha = warte ? 0.6 : 1; g.drawImage(stroh(false), q.x - 10, q.y - 8); g.globalAlpha = 1; } windsack(g, x + HAUFEN[1][0] + 13, y - 62, n, t1); }
    else for (const [k, q] of w.entries()) g.drawImage(wahlbild(art, k, warte), q.x - 12, Math.round(q.y - 12 + (warte ? 0 : Math.sin(t1 * 3 + k))));
    if (art === 'drache' && !tobt) g.drawImage(wunsch(n), x - 8, y - 102);
    if (tobt) { const oy = art === 'plage' ? y - 76 : y - 73, b = Math.round(29 * (1 - d.weg)); g.fillStyle = R; g.fillRect(x - 16, oy, 31, 5); g.fillStyle = '#6a5a60'; g.fillRect(x - 15, oy + 1, 29, 3); g.fillStyle = art === 'eis' ? '#6cc8e8' : '#ff942e'; g.fillRect(x - 15, oy + 1, b, 3); } return;
  }
  if (!d || (tobt && art === 'raub')) return; const zu = z < r.frei || (art === 'flut' && hochwasser(u, z)), feuer = tobt && art === 'brand' ? getroffen(s) : [];
  for (const [i, h] of d.haeuser.entries()) {
    const [x, y] = fuss(h), nah = feuer.map((q) => fuss(q)).sort((a, b) => Math.hypot(a[0] - x, a[1] - y) - Math.hypot(b[0] - x, b[1] - y))[0];
    if (nah) for (let k = 0; k < 9; k++) { const q = (t1 * 0.45 + k / 9) % 1, px = nah[0] + (x - nah[0]) * q, py = nah[1] - 22 + (y - nah[1]) * q - Math.sin(q * 3.14) * 26; g.fillStyle = k % 3 ? '#ff8a2f' : '#fff2a8'; g.fillRect(Math.round(px), Math.round(py), 3, 2); } // die Funken zeigen, wohin das Feuer will
    if (nah) for (let k = 0; k < 4; k++) { const q = (t1 * 0.4 + k * 0.25) % 1; g.fillStyle = `rgba(70,60,70,${0.5 * (1 - q)})`; g.fillRect(Math.round(x - 8 + k * 5 + Math.sin(q * 5 + k) * 2), Math.round(y - 26 - q * 14), 4, 4); }
    const c = zeichenbild(art, zu), oy = Math.round(y - 62 + (zu ? 0 : Math.sin(t1 * 3 + i) * 2)); g.drawImage(c, x - 12, oy);
    if (tobt) { const b = Math.round(19 * (1 - d.weg)); g.fillStyle = R; g.fillRect(x - 11, oy - 5, 21, 5); g.fillStyle = '#6a5a60'; g.fillRect(x - 10, oy - 4, 19, 3); g.fillStyle = art === 'flut' ? '#6cc8e8' : '#ff942e'; g.fillRect(x - 10, oy - 4, b, 3); } // so viel Zeit bleibt
  }
}
