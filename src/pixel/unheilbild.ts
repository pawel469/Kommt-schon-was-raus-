// So sieht Unheil aus: Flammen, Flut, Räuber, Heuschrecken, Eis und ein Drache
import { Maler, leinwand, leutebild, schein, ton } from './bilder.ts';
import { zufall } from './karte.ts';
import type { Haus, Spiel } from './regeln.ts';
import { VORWARNUNG } from './unheil.ts';
import { opt } from './optionen.ts';
import { drachenziel, mittel } from './gegenmittel.ts';
import { getroffen, maleGegenmittel, trift, wasser } from './gegenmittelbild.ts';

const F = 16; type G = CanvasRenderingContext2D;
const da = new Map<string, HTMLCanvasElement>(), merke = (k: string, f: () => HTMLCanvasElement): HTMLCanvasElement => { let c = da.get(k); if (!c) { c = f(); da.set(k, c); } return c; };
const russig = new WeakMap<HTMLCanvasElement, HTMLCanvasElement>(); // hängt am Bild des Hauses und verschwindet mit ihm
/** Dasselbe Haus, aber verrußt und mit Brettern vernagelt */
export const kaputtbild = (b: HTMLCanvasElement): HTMLCanvasElement => { let c = russig.get(b); if (!c) russig.set(b, (c = verrusse(b))); return c; };
const verrusse = (b: HTMLCanvasElement): HTMLCanvasElement => {
  const c = leinwand(b.width, b.height), g = c.getContext('2d')!, h = b.height; g.drawImage(b, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#2a1b2698'; g.fillRect(0, 0, b.width, h); g.fillStyle = '#1a1018'; for (let i = 0; i < 7; i++) g.fillRect((zufall(i, 1, 3) * 24 + 3) | 0, (h - 32 + zufall(i, 2, 3) * 18) | 0, 3 + (i % 3), 2 + (i % 2)); g.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 18; i++) for (const [x, y] of [[8 + i, h - 17 + (i >> 1)], [25 - i, h - 16 + (i >> 1)]] as const) { g.fillStyle = '#2a1b26'; g.fillRect(x, y - 1, 1, 5); g.fillStyle = '#c98a4a'; g.fillRect(x, y, 1, 3); g.fillStyle = '#e6bd7c'; g.fillRect(x, y, 1, 1); } return c;
};
/** Der Drache von der Seite, die Flügel oben, in der Mitte oder unten */
export const drachenbild = (takt: number, links = false): HTMLCanvasElement => merke('drache' + takt + links, () => {
  const m = new Maler(84, 62), leib = ['#e8604a', '#b8323a', '#742038'], bauch = '#f0c070', hoch = [-22, -8, 12][takt]!;
  for (let i = 0; i < 22; i++) m.ball(24 - i, 36 + Math.sin(i / 4) * 3, Math.max(1, 5 - i * 0.2), Math.max(1, 4.5 - i * 0.18), leib); m.r(0, 32, 4, 2, '#ffb03c').r(1, 31, 2, 4, '#ffb03c');
  const fluegel = (dx: number, f: string[]): void => { for (let i = 0; i < 26; i++) { const x = 40 + dx - i, y = 32 + (hoch * i) / 26, l = Math.abs(Math.sin(i / 4.2)) * 5 + (26 - i) * 0.42 + 4; m.r(x, y, 1, l, i % 8 < 1 ? f[2]! : f[1]!).r(x, y, 1, 2, f[0]!); } };
  fluegel(9, ['#8a2a3a', '#6a2036', '#4a1830']); m.ball(34, 36, 14, 8, leib, 0.2, 2); m.r(27, 41, 16, 2, bauch).r(30, 43, 10, 1, bauch);
  for (let i = 0; i < 12; i++) m.ball(46 + i, 33 - i * 0.9, 5 - i * 0.1, 5 - i * 0.1, leib); m.ball(61, 21, 6.5, 5.5, leib).ball(68, 23, 5, 3.2, leib).r(66, 26, 7, 1, '#fff6da').r(62, 19, 3, 3, '#fff2a8').r(64, 19, 1, 3, '#2a1b26').r(71, 21, 1, 1, '#2a1b26');
  m.r(55, 13, 2, 5, '#f0d8a0').r(54, 11, 2, 3, '#f0d8a0').r(59, 12, 2, 5, '#f0d8a0').r(58, 10, 2, 3, '#f0d8a0'); for (let i = 0; i < 8; i++) m.r(18 + i * 5, 27 + Math.abs(i - 4) * 0.7, 2, 3, '#ffb03c'); m.r(28, 43, 3, 6, leib[2]!).r(40, 43, 3, 6, leib[2]!).r(28, 48, 5, 2, '#f0d8a0').r(40, 48, 5, 2, '#f0d8a0');
  fluegel(0, ['#ff9a6a', '#d8483a', '#8a2a3a']); const c = m.rand().zu().c; if (!links) return c; const d = leinwand(84, 62), g = d.getContext('2d')!; g.translate(84, 0); g.scale(-1, 1); g.drawImage(c, 0, 0); return d;
});
export function flamme(g: G, x: number, y: number, h: number, t: number): void { for (const [f, k] of [['#d8432f', 1], ['#ff8a2f', 0.76], ['#ffd048', 0.5], ['#fffbe0', 0.25]] as const) { g.fillStyle = f; for (let i = 0; i < h * k; i++) { const q = i / (h * k), b = Math.max(1, Math.round((1 - q) * h * 0.32 * k * (0.8 + Math.sin(q * 3.1) * 0.6))); g.fillRect(Math.round(x - b + Math.sin(t * 8 + i * 0.6 + x) * q * 2), Math.round(y - i), b * 2, 1); } } }

/** Wo der Drache gerade kreist */
export function drachenort(s: Spiel, t: number): { x: number; y: number; links: boolean } { const u = s.z.unheil!, z = s.z.zeit, w = t * 0.55, ort = drachenziel(s); if (ort) { const r = opt.ruhig ? 0 : 1; return { x: ort.vonX + (ort.x - ort.vonX) * ort.q + Math.cos(w) * 7 * r, y: ort.vonY + (ort.y - ort.vonY) * ort.q + Math.sin(w * 2) * 4 * r, links: ort.q < 1 && ort.x < ort.vonX }; } const weit = z >= u.ab ? 1 : 1 + (1.4 * (u.ab - z)) / VORWARNUNG; return { x: 45 * F + Math.cos(w) * 175 * weit, y: 44 * F + Math.sin(w * 2) * 58 * weit - 8, links: Math.sin(w) > 0 }; }

/** Zeichnet das laufende Unheil über die Karte. x0, y0, b, h: der sichtbare Ausschnitt */
export function maleUnheil(g: G, s: Spiel, t: number, x0: number, y0: number, b: number, h: number): void {
  const u = s.z.unheil; if (!u) return; const z = s.z.zeit, laeuft = z >= u.ab, auf = Math.min(1, laeuft ? 1 : 1 - (u.ab - z) / VORWARNUNG), k = laeuft ? (s.haelt() ? 0.35 + 0.65 * u.kraft : 1) : 0;
  const eigen = !!mittel(s), nass = wasser(s), ziele = eigen ? getroffen(s) : u.ziele.map((id) => s.z.haeuser.find((q) => q.id === id)).filter((q): q is Haus => !!q), hin = (q: Haus): [number, number] => [(q.x + 1) * F, (q.y + 2) * F];
  const farbe = { brand: '#ff6a2020', flut: '#10406038', raub: '#30101828', plage: '#40480028', eis: '#a0d0ff30', drache: '#30081830' }[u.id] ?? '#10182830'; g.globalAlpha = auf; g.fillStyle = farbe; g.fillRect(x0, y0, b, h); g.globalAlpha = 1;
  if (u.id === 'brand') { // Flammen auf den Dächern, Funken im Wind
    if (k) for (const q of ziele) { const [x, y] = hin(q); g.globalAlpha = 0.35 + Math.sin(t * 9 + q.id) * 0.06; g.drawImage(schein(34, '#ff8a2f'), x - 34, y - 52); g.globalAlpha = 1; for (const [dx, dy, n] of [[-9, -12, 15], [8, -9, 13], [-1, -20, 20]] as const) flamme(g, x + dx, y + dy, n * (0.4 + 0.6 * k), t + dx); }
    for (let i = 0; i < 46 * auf; i++) { const v = 14 + zufall(i, 3) * 26; g.fillStyle = i % 3 ? '#ff942e' : '#fff2a8'; g.fillRect(Math.round(x0 + ((zufall(i, 1) * b + t * v) % b)), Math.round(y0 + h - ((zufall(i, 2) * h + t * v * 0.8) % h)), 1 + (i % 2), 1); }
  }
  if (u.id === 'flut') { // Wellenkämme rollen durchs Dorf
    if (k) { for (const q of ziele) { const [x, y] = hin(q); for (let i = -20; i < 20; i++) { const d = nass * (4 + 8 * k + Math.sin(t * 4 + i * 0.4 + q.id) * 1.5) * Math.sqrt(1 - (i / 21) ** 2); g.fillStyle = '#3a94c8d8'; g.fillRect(x + i, Math.round(y + 3 - d), 1, Math.ceil(d)); g.fillStyle = '#e8fbff'; g.fillRect(x + i, Math.round(y + 3 - d), 1, 2); } }
      g.globalAlpha = eigen ? Math.max(0, nass * 1.3 - 0.3) : 1; for (let w = 0; w < 5; w++) { const y = y0 + ((w * h) / 5 + t * 26) % (h + 20) - 10; for (let i = 0; i < b; i += 2) { const d = Math.sin(i * 0.05 + w * 2 + t) * 6 + Math.sin(i * 0.13 + t * 2) * 2; g.fillStyle = '#58b4e070'; g.fillRect(x0 + i, Math.round(y + d - 9), 2, 9); g.fillStyle = '#f0fcffc0'; g.fillRect(x0 + i, Math.round(y + d), 2, 2); } } g.globalAlpha = 1; }
    g.fillStyle = '#cfe8f8'; g.globalAlpha = 0.6; for (let i = 0; i < 160 * auf; i++) { const v = 240 + zufall(i, 3) * 120, y = (zufall(i, 2) * h + t * v) % h, x = (((zufall(i, 1) * b - t * v * 0.5) % b) + b) % b; g.fillRect(Math.round(x0 + x), Math.round(y0 + y), 1, 5); } g.globalAlpha = 1;
  }
  if (u.id === 'raub') for (const [n, q] of ziele.entries()) { // Räuber kommen näher und rütteln an den Türen
    const [x, y] = hin(q); for (let i = 0; i < 3; i++) { const w = zufall(q.id, i, 9) * 6.3, fern = 26 + (1 - auf) * 130, px = x + Math.cos(w + n) * fern, py = y + 5 + Math.sin(w + n) * fern * 0.45, lb = leutebild('#5a2030', i % 2 ? '#2a1b26' : '#7a2a2a', false, laeuft ? Math.floor(t * 6 + i) % 2 : 1 + (Math.floor(t * 7 + i) % 2), px > x, laeuft); g.globalAlpha = Math.min(1, auf * 2) * (0.3 + 0.7 * (laeuft ? k : 1)); g.drawImage(lb, Math.round(px) - 6, Math.round(py) - 16); flamme(g, Math.round(px) + (px > x ? -6 : 6), Math.round(py) - 11, 7, t + i); g.globalAlpha = 1; }
  }
  if (u.id === 'plage') { // Wolken aus kleinen Fressern
    const [wx, wy] = eigen ? trift(s, t) : [t * 60, 0], um = (v: number, m: number): number => ((v % m) + m) % m, n = Math.round(900 * auf * (laeuft ? 0.3 + 0.7 * k : 0.5)); for (let i = 0; i < n; i++) { const q = laeuft && ziele.length && i % 3 ? ziele[i % ziele.length]! : null, w = t * (2 + zufall(i, 1) * 3) + i, r = 12 + zufall(i, 2) * 26, x = q ? (q.x + 1) * F + Math.cos(w) * r : x0 + um(zufall(i, 3) * b + wx + Math.sin(w) * 9, b), y = q ? (q.y + 1) * F - 8 + Math.sin(w * 1.3) * r * 0.7 : y0 + um(zufall(i, 4) * h + wy, h) + Math.cos(w) * 7; g.fillStyle = i % 4 ? '#33360c' : '#b8b034'; g.fillRect(Math.round(x), Math.round(y), 3, i % 3 ? 1 : 2); g.fillStyle = '#e8e8c090'; g.fillRect(Math.round(x), Math.round(y) - 1 - (Math.floor(t * 14 + i) % 2), 1, 1); }
  }
  if (u.id === 'eis') { // Eiszapfen und waagerechter Schnee
    if (k) for (const q of ziele) { const [x, y] = hin(q); g.fillStyle = '#c8ecff90'; g.fillRect(x - 17, y - 28, 34, 30); for (let i = 0; i < 9; i++) { const l = (5 + zufall(q.id, i, 4) * 12) * (0.4 + 0.6 * k); for (let j = 0; j < l; j++) { const d = Math.max(1, Math.round((1 - j / l) * 4)); g.fillStyle = j < 2 ? '#ffffff' : i % 2 ? '#a8dcf8' : '#d8f4ff'; g.fillRect(x - 17 + i * 4, Math.round(y - 28 + j), d, 1); } } g.fillStyle = '#ffffff'; g.fillRect(x - 18, y - 30, 36, 3); }
    for (let i = 0; i < 260 * auf; i++) { const v = 160 + zufall(i, 3) * 190; g.fillStyle = i % 3 ? '#ffffff' : '#c8e8ff'; g.fillRect(Math.round(x0 + ((zufall(i, 1) * b + t * v) % b)), Math.round(y0 + ((zufall(i, 2) * h + t * 46 + Math.sin(t * 2 + i) * 6) % h + h) % h), 2 + (i % 3), 1); }
  }
  if (u.id === 'drache') { // kreist über dem Dorf und speit Feuer auf das nächste Haus
    const { x, y, links } = drachenort(s, t), c = drachenbild([0, 1, 2, 1][Math.floor(t * 5) % 4]!, links); 
    for (const q of k ? ziele : []) { const [px, py] = hin(q); flamme(g, px - 4, py - 12, 16 * k + 4, t + q.id); flamme(g, px + 7, py - 9, 11 * k + 3, t); }
    g.fillStyle = '#1a203050'; g.beginPath(); g.ellipse(Math.round(x), Math.round(y + 96), 30, 9, 0, 0, 7); g.fill(); g.drawImage(c, Math.round(x) - 42, Math.round(y) - 31);
    if (laeuft && !eigen && Math.sin(t * 1.7) > 0) { const r = links ? -1 : 1; for (let i = 0; i < 46; i++) { const q = i / 46; g.fillStyle = q < 0.3 ? '#fffbe0' : q < 0.6 ? '#ffd048' : '#ff7a2f'; g.fillRect(Math.round(x + r * (32 + q * 52)), Math.round(y - 5 + q * 58 + Math.sin(t * 20 + i) * q * 9), 2 + Math.round(q * 4), 2 + Math.round(q * 3)); } }
  }
  if (eigen) maleGegenmittel(g, s, t, u.id === 'drache' && laeuft ? drachenort(s, t) : undefined);
}
/** Wappen für Tafel und Reiter */
export const unheilzeichen = (id: string): HTMLCanvasElement => merke('zeichen' + id, () => {
  const m = new Maler(18, 18), flecken = (f: string, l: number[][]): void => { for (const [x, y, b, h] of l) m.r(x!, y!, b!, h!, f); };
  if (id === 'brand') { flecken('#d8432f', [[5, 8, 8, 8], [6, 4, 3, 5], [11, 5, 2, 4], [4, 10, 10, 4]]); flecken('#ff8a2f', [[6, 10, 6, 5], [7, 7, 3, 4]]); flecken('#fff2a8', [[8, 12, 3, 3]]); }
  if (id === 'flut') { flecken('#2f78b4', [[2, 8, 14, 8], [3, 5, 7, 4], [4, 3, 8, 3]]); flecken('#6cc8e8', [[4, 6, 4, 6], [2, 11, 14, 2]]); flecken('#ffffff', [[4, 3, 8, 1], [11, 4, 3, 2], [13, 6, 2, 1]]); }
  if (id === 'raub') { flecken('#7a2a3a', [[4, 3, 10, 9], [3, 6, 12, 9]]); flecken('#2a1b26', [[6, 6, 6, 5]]); flecken('#ffd048', [[7, 7, 1, 2], [10, 7, 1, 2]]); flecken('#c8d0d8', [[8, 12, 2, 4]]); }
  if (id === 'plage') { m.ball(8, 10, 5, 3, ['#c8c850', '#8a9a30', '#5a6a20']); flecken('#8a9a30', [[12, 7, 3, 3]]); flecken('#5a6a20', [[3, 12, 1, 3], [5, 13, 2, 1], [9, 13, 1, 3], [14, 4, 1, 3]]); flecken('#e8f0c0', [[4, 6, 7, 2]]); flecken('#2a1b26', [[13, 8, 1, 1]]); }
  if (id === 'eis') { flecken('#c8ecff', [[8, 2, 2, 14], [2, 8, 14, 2]]); flecken('#6cc8e8', [[4, 4, 2, 2], [12, 4, 2, 2], [4, 12, 2, 2], [12, 12, 2, 2], [6, 6, 6, 6]]); flecken('#ffffff', [[8, 8, 2, 2]]); }
  if (id === 'drache') { m.ball(8, 9, 6, 5.5, ['#e8604a', '#b8323a', '#742038']).ball(12, 11, 4, 3, ['#e8604a', '#b8323a', '#742038']); flecken('#fff2a8', [[8, 7, 3, 3]]); flecken('#2a1b26', [[10, 7, 1, 3], [14, 10, 1, 1]]); flecken('#f0d8a0', [[4, 1, 2, 4], [8, 1, 2, 3]]); flecken('#ffffff', [[11, 14, 1, 2], [14, 13, 1, 2]]); }
  if (id === 'schild') { m.r(3, 3, 12, 7, '#4a7ab8').r(4, 10, 10, 3, '#4a7ab8').r(6, 13, 6, 2, '#4a7ab8').r(3, 3, 12, 1, ton('#4a7ab8', 1.4)).r(8, 4, 2, 9, '#ffd048').r(5, 6, 8, 2, '#ffd048'); }
  if (id === 'zu') m.r(7, 4, 5, 2, '#c8b8a8').r(10, 6, 2, 3, '#c8b8a8').r(8, 9, 2, 2, '#c8b8a8').r(8, 13, 2, 2, '#c8b8a8');
  return m.rand().c;
});
