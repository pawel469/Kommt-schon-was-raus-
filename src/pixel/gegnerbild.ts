// So sehen die Naturwesen aus: die vier der ersten Insel, dazu alle Kämpfe, Angriffe und Rabeas Züge auf der Karte
import { Maler, leutebild } from './bilder.ts';
import { BURG_H } from './bilder.ts';
import { ERSTE, GEGNER } from './gegner.ts';
import type { Ding } from './gegner.ts';
import { HEIMAT, festung } from './festland.ts';
import { B, SAND, zufall } from './karte.ts';
import type { Spiel } from './regeln.ts';
import { HEBT } from './kriegslist.ts';
import { dingbild, figur, schildbild } from './wesenbild.ts';

const F = 16, da = new Map<string, HTMLCanvasElement>(), merke = (k: string, f: () => HTMLCanvasElement): HTMLCanvasElement => { let c = da.get(k); if (!c) { c = f(); da.set(k, c); } return c; };
/** Alle schauen nach rechts, zur Burg. takt 0 oder 1 */
export const wesenbild = (nr: number, takt: number): HTMLCanvasElement => nr >= ERSTE ? figur(GEGNER[nr]!.id, takt) : merke(nr + '/' + takt, () => {
  if (nr === 0) { // eine Knolle voller Dornen mit großem Maul
    const m = new Maler(48, 42), g = ['#8fc24a', '#4f8a34', '#2a5a30'], u = takt; for (let i = 0; i < 5; i++) for (let k = 0; k < 9; k++) m.ball(8 + i * 7 + Math.sin(k * 0.7 + i + u) * 3, 38 - k * 0.6, 2.4, 2, ['#7a9a3a', '#4a6a2c', '#2a4424']);
    m.ball(23, 22 + u, 16, 14, g, 0.3, 4); for (const [x, y] of [[8, 12], [15, 6], [24, 5], [32, 8], [6, 21], [12, 17], [21, 11], [10, 30]] as const) m.r(x, y + u, 2, 4, '#f4e4b8').r(x, y + u + 3, 2, 2, '#8a5a34');
    m.r(24, 23 + u, 16, 10 - u * 2, '#4a1428').r(26, 28 + u, 11, 3, '#d8485a'); for (let i = 0; i < 5; i++) m.r(25 + i * 3, 23 + u, 2, 3, '#fff8e0').r(26 + i * 3, 31 - u, 2, 2, '#fff8e0'); m.r(24, 14 + u, 5, 5, '#fff2a8').r(33, 14 + u, 5, 5, '#fff2a8').r(27, 16 + u, 2, 3, '#2a1b26').r(36, 16 + u, 2, 3, '#2a1b26').r(23, 12 + u, 6, 2, '#2a5a30').r(33, 13 + u, 6, 1, '#2a5a30');
    return m.luft().rand().zu().c;
  }
  if (nr === 1) { // ein Wolf mit Reif im Fell
    const m = new Maler(40, 28), f = ['#e8f4ff', '#9ab4d4', '#5a7098'], u = takt * 2; m.ball(16, 14, 11, 6, f, 0.3, 2).ball(9, 13, 6, 5, f, 0.3, 3); for (let i = 0; i < 9; i++) m.r(1 + i * 0.6, 7 + i * 0.8, 3, 3, f[i < 3 ? 0 : 1]!);
    m.r(8 - u, 18, 3, 7, f[2]!).r(13 + u, 18, 3, 7, f[1]!).r(21 - u, 18, 3, 7, f[2]!).r(25 + u, 17, 3, 8, f[1]!); m.ball(28, 9, 6, 5.5, f, 0.2, 5).r(31, 9, 7, 4, f[0]!).r(32, 13, 5, 2, '#4a1428').r(33, 13, 1, 1, '#ffffff').r(35, 13, 1, 1, '#ffffff').r(37, 9, 2, 2, '#2a1b26').r(24, 1, 3, 5, f[1]!).r(29, 1, 3, 5, f[1]!).r(29, 7, 3, 2, '#5ef0ff'); for (let i = 0; i < 5; i++) m.r(9 + i * 4, 7, 2, 2, '#ffffff'); return m.luft().rand().zu().c;
  }
  if (nr === 2) { // aus Felsbrocken, mit Moos auf den Schultern
    const m = new Maler(66, 72), s = ['#c8c4c0', '#8f8b90', '#5a5766'], u = takt * 2; m.ball(22, 59 - u, 8, 10, s, 0.35, 1).ball(42, 59 - 2 + u, 8, 10, s, 0.35, 2).ball(32, 36, 20, 18, s, 0.4, 3).ball(9, 38 + u, 7, 9, s, 0.35, 4).ball(8, 50 + u, 7.5, 7, s, 0.35, 5).ball(56, 36 - u, 7, 9, s, 0.35, 6).ball(57, 48 - u, 7.5, 7, s, 0.35, 7).ball(36, 14, 12, 11, s, 0.35, 8);
    m.ball(18, 21, 9, 4, ['#a8d058', '#6a9a3a', '#3a6a30'], 0.4, 1).ball(50, 22, 7, 3, ['#a8d058', '#6a9a3a', '#3a6a30'], 0.4, 2).ball(33, 4, 8, 3, ['#a8d058', '#6a9a3a', '#3a6a30'], 0.4, 3); m.r(35, 11, 4, 4, '#ffb03c').r(43, 11, 4, 4, '#ffb03c').r(36, 12, 2, 2, '#fff6c8').r(44, 12, 2, 2, '#fff6c8').r(33, 9, 7, 2, '#5a5766').r(42, 9, 6, 2, '#5a5766').r(36, 19, 10, 2, '#3a3444');
    for (const [x, y] of [[26, 32], [28, 35], [27, 38], [30, 41], [40, 28], [42, 31], [41, 34]] as const) m.r(x, y, 2, 3, '#4a4654'); m.r(23, 1, 2, 4, '#6a9a3a').r(22, 0, 4, 2, '#ff9fb8'); return m.luft().rand().zu().c;
  }
  // ein uralter Baum auf Wurzelbeinen
  const m = new Maler(104, 112), r = ['#a8784a', '#74492e', '#472c26'], l = ['#9ad05a', '#4f8f3a', '#265a38'], u = takt * 2;
  for (const [x, d, h] of [[34, -1, u], [44, -0.4, 0], [58, 0.4, u], [66, 1, 0]] as const) for (let i = 0; i < 24; i++) m.ball(x + d * i * 0.8, 84 + i - h * (i / 24), 5 - i * 0.12, 3, r);
  for (let i = 0; i < 26; i++) { m.ball(34 - i, 62 - i * 0.7 + Math.sin(i / 4) * 2 + u, 4.5 - i * 0.1, 4 - i * 0.08, r); m.ball(68 + i, 60 - i * 0.4 - Math.sin(i / 4) * 2 - u, 4.5 - i * 0.1, 4 - i * 0.08, r); } m.ball(51, 68, 19, 24, r, 0.5, 2); for (let i = 0; i < 14; i++) m.r(36 + ((i * 7) % 30), 50 + ((i * 11) % 34), 1, 6, '#472c26');
  for (const [x, y, a, b] of [[22, 30, 17, 13], [80, 30, 17, 13], [50, 20, 26, 18], [34, 38, 14, 8], [68, 38, 14, 8], [8, 42, 8, 6], [95, 47, 8, 6]] as const) m.ball(x, y, a, b, l, 0.55, x); for (let i = 0; i < 26; i++) m.r(10 + zufall(i, 1) * 84, 8 + zufall(i, 2) * 32, 2, 2, i % 3 ? '#c8ec7a' : '#ff9fb8');
  m.r(43, 56, 9, 6, '#2a1b26').r(59, 56, 9, 6, '#2a1b26').r(46, 57, 5, 4, '#ffd048').r(62, 57, 5, 4, '#ffd048').r(48, 58, 2, 2, '#fff6c8').r(64, 58, 2, 2, '#fff6c8').r(41, 52, 12, 3, '#472c26').r(58, 52, 12, 3, '#472c26').r(54, 62, 5, 7, '#a8784a').r(45, 73, 21, 4, '#2a1b26').r(48, 76, 15, 3, '#2a1b26'); for (let i = 0; i < 6; i++) m.r(42 + i * 5, 79 + (i % 2) * 2, 4, 9 + (i % 3) * 3, '#b8c89a'); return m.luft().rand().zu().c;
});
/** Wo das Wesen gerade steht, in Bildpunkten: erst am Westrand deines Landes, dann am Burgtor. Im Kampf beginnt es höchstens neun Felder vor der Burg, damit alles ins Bild passt */
export function wesenort(s: Spiel): { x: number; y: number } {
  const k = s.z.kampf!; let x = 41; while (x > 1 && s.mein(x - 1, 48)) x--; while (x < 40 && s.karte.boden[48 * B + x]! < SAND) x++; const von = Math.max(k.tobt ? 33 * F : 0, (x + 1.5) * F), bis = 42.6 * F - (GEGNER[k.nr]!.gross ? 16 : 0); return { x: von + (bis - von) * k.weg, y: 49.4 * F };
}
/** Wo ein Ziel gerade ist, in Bildpunkten. Was fliegt, kommt vom Wesen zur Burg */
export function dingort(s: Spiel, d: Ding): { x: number; y: number; weg: number } {
  const k = s.z.kampf!, a = GEGNER[k.nr]!.angriffe[d.a]!, o = wesenort(s), h = wesenbild(k.nr, 0).height, weg = Math.min(1, Math.max(0, (s.z.zeit - d.ab) / (d.bis - d.ab)));
  if (a.wo === 'wesen') return { x: o.x + d.x * F, y: o.y - h * 0.5 + d.y * F, weg }; if (a.wo !== 'flug') return { x: d.x * F, y: d.y * F, weg };
  const flach = a.bild === 'welle', y0 = o.y - (flach ? 8 : h * 0.7); return { x: o.x + (d.x * F - o.x) * weg, y: y0 + ((flach ? 48 : d.y) * F - y0) * weg - (flach ? 0 : Math.sin(weg * 3.14) * 52), weg };
}
/** Dieser Ausschnitt der Karte muss im Kampf frei bleiben: das Wesen, die Burg und jeder Ort, an dem ein Ziel auftauchen kann */
export function kampffeld(s: Spiel): { l: number; o: number; r: number; u: number } {
  const o = wesenort(s), w = GEGNER[s.z.kampf!.nr]!, c = wesenbild(s.z.kampf!.nr, 0); return { l: Math.min(o.x - Math.max(c.width / 2, w.angriffe.some((a) => a.wo === 'wesen') ? 60 : 0) - 8, 41 * F), o: Math.min(39.2 * F, 46 * F - 4 - BURG_H[s.z.burg]!, o.y - c.height - (w.fliegt ? 32 : 14)), r: 52.5 * F, u: 51.8 * F };
}
/** Das Ziel unter der Maus, das am dringendsten ist */
export const dingBei = (s: Spiel, x: number, y: number, mehr = 0): Ding | undefined => (s.z.kampf?.dinge ?? []).filter((d) => { const o = dingort(s, d), r = d.n > 4 ? 30 : 19; return Math.hypot(o.x - x, o.y - y) < r + mehr; }).sort((a, b) => a.bis - b.bis)[0];

export function maleWesen(g: CanvasRenderingContext2D, s: Spiel, t: number, treffer: number): void {
  const k = s.z.kampf; if (!k) return; const w = GEGNER[k.nr]!, weg0 = k.dinge.some((d) => w.angriffe[d.a]!.bild === 'huegel'), stuermt = k.dinge.find((d) => w.angriffe[d.a]!.bild === 'ansturm'), { x, y } = wesenort(s), geht = k.tobt && k.weg < 1, beisst = k.tobt && k.weg >= 1 && !k.aus, stoss = stuermt ? Math.sin(t * 26) * 3 - 10 : beisst ? Math.max(0, Math.sin(t * 6)) * 9 : 0, c = wesenbild(k.nr, Math.floor(t * (w.fliegt ? 7 : geht || stuermt ? 6 : 1.6)) % 2), h = c.height, hoch = w.fliegt ? 14 + Math.sin(t * 2.4) * 4 : 0;
  const eins = (dx: number, dy: number): void => { const px = Math.round(x + dx + stoss - (treffer > 0 ? 3 : 0)), py = Math.round(y + dy - hoch); g.fillStyle = '#1a203050'; g.beginPath(); g.ellipse(px, Math.round(y + dy), c.width * 0.42, 4 + c.width * 0.05, 0, 0, 7); g.fill(); g.drawImage(c, px - (c.width >> 1), py - h + 3); if (treffer > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.55; g.drawImage(c, px - (c.width >> 1), py - h + 3); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } };
  if (w.id === 'woelfe') { eins(-16, -9); if (!k.dinge.length) eins(6, 0); eins(-22, 12); } else if (!weg0) eins(0, 0);
  if (k.schild && k.tobt && s.z.zeit < k.schild.bis) { // der Schild kommt von unten hoch, bleibt stehen und sinkt am Ende wieder
    const c = schildbild(), auf = Math.min(1, (s.z.zeit - k.schild.ab) / HEBT, (k.schild.bis - s.z.zeit) / 0.35), H = Math.max(1, Math.round(c.height * auf)); g.drawImage(c, 0, 0, c.width, H, Math.round(x) + 19 - (treffer > 0 ? 2 : 0), Math.round(y) + 4 - H, c.width, H);
  }
  const b = 46, oben = Math.round(y - h - hoch - 8 - (w.id === 'woelfe' ? 6 : 0)), l = Math.round(x) - (b >> 1); if (k.tobt) { g.fillStyle = '#2a1b26'; g.fillRect(l - 1, oben - 1, b + 2, 7); g.fillStyle = '#5a2a34'; g.fillRect(l, oben, b, 5); g.fillStyle = s.durch() < 1 ? '#8a8aa8' : '#e8483a'; g.fillRect(l, oben, Math.ceil((b * Math.max(0, k.leben)) / s.wesenLeben(k.nr)), 5); }
  else { const a = oben - (Math.floor(t * 3) % 2); g.fillStyle = '#2a1b26'; g.fillRect(Math.round(x) - 3, a - 8, 7, 13); g.fillStyle = '#e8483a'; g.fillRect(Math.round(x) - 2, a - 7, 5, 7); g.fillRect(Math.round(x) - 2, a + 1, 5, 3); }
  const turm = s.z.erbe.turm ?? 0, lahm = k.dinge.some((d) => w.angriffe[d.a]!.laehmt); if (k.tobt && !k.aus && turm && !lahm && !weg0) for (let i = 0; i < Math.min(5, turm); i++) { const q = (t * 1.6 + i * 0.37) % 1, vx = 45.5 * F + (i - 2) * 9, vy = 42 * F, px = vx + (x - vx) * q, py = vy + (y - h * 0.5 - vy) * q - Math.sin(q * 3.14) * 24; g.fillStyle = '#2a1b26'; g.fillRect(Math.round(px) - 3, Math.round(py) - 1, 7, 3); g.fillStyle = '#f4e4b8'; g.fillRect(Math.round(px) - 2, Math.round(py), 5, 1); }
  for (const d of k.dinge) { // Ziele: erst der Schatten, dann das Bild, dann ein Ring, der sich zuzieht
    const a = w.angriffe[d.a]!, o = dingort(s, d), wolf = a.bild === 'sprung', q = wolf ? wesenbild(1, 1) : dingbild(a.bild, Math.floor(t * 5 + d.x) % 2), px = Math.round(o.x), py = Math.round(o.y - (a.bild === 'zapfen' ? Math.max(0, 1 - o.weg) * 34 : 0) + (a.wo === 'wesen' ? Math.sin(t * 4 + d.x * 2) * 3 : 0)), eilig = o.weg > 0.6 && Math.sin(t * 18) > 0, r = Math.round(Math.max(q.width, q.height) * 0.55 + (1 - o.weg) * 14);
    if (a.wo === 'flug' || a.bild === 'zapfen') { g.fillStyle = '#1a203050'; g.beginPath(); g.ellipse(Math.round(d.x * F), Math.round(d.y * F + 8), 4 + o.weg * 11, 2 + o.weg * 4, 0, 0, 7); g.fill(); }
    const gr = a.glut ? 0.8 + o.weg * 0.9 : 1; g.drawImage(q, px - Math.round((q.width * gr) / 2), py - Math.round((q.height * gr) / 2), Math.round(q.width * gr), Math.round(q.height * gr));
    for (let i = 0; i < 24; i++) { const v = (i / 24) * 6.2832 + t * 0.7, rx = Math.round(px + Math.cos(v) * r), ry = Math.round(py + Math.sin(v) * r); g.fillStyle = '#2a1b26'; g.fillRect(rx - 2, ry - 2, 4, 4); g.fillStyle = eilig ? '#ff6a4a' : '#ffe04a'; g.fillRect(rx - 1, ry - 1, 2, 2); }
    if (d.n > 1) for (let i = 0; i < d.n; i++) { g.fillStyle = '#2a1b26'; g.fillRect(px - d.n * 2 + i * 4 - 1, py + r + 2, 5, 5); g.fillStyle = '#ffd048'; g.fillRect(px - d.n * 2 + i * 4, py + r + 3, 3, 3); }
  }
}
/** Rabeas Leute auf der Karte: der laufende Zug, eine besetzte Provinz, Schanzen und später sie selbst als Freundin an der Burg */
export function maleRabea(g: CanvasRenderingContext2D, s: Spiel, t: number): void {
  const r = s.z.feld?.rabea; if (!r) return; const takt = Math.floor(t * 4) % 2, V = '#6a52a8';
  const leute = (X: number, Y: number, n: number): void => { for (let i = 0; i < n; i++) g.drawImage(leutebild(V, '#3a2a5a', false, 1 + ((takt + i) % 2), i % 2 > 0, false), Math.round(X - 40 + (i * 80) / n + Math.sin(t * 2 + i) * 3), Math.round(Y - 16 + (i % 2) * 8)); };
  const reiterin = (X: number, Y: number): void => { const c = figur('rabea', takt); g.fillStyle = '#1a203050'; g.fillRect(X - 24, Y - 3, 48, 6); g.drawImage(c, X - (c.width >> 1), Y - c.height + 4); };
  for (const p of r.schanzen) if (!s.frei(p)) { const o = festung(p), X = o.x * F, Y = (o.y + 1.6) * F; for (let i = 0; i < 13; i++) { const x = Math.round(X - 54 + i * 8.4), y = Math.round(Y + Math.sin((i / 12) * 3.14) * 9); g.fillStyle = '#2a1b26'; g.fillRect(x - 1, y - 13, 7, 15); g.fillStyle = '#a5703f'; g.fillRect(x, y - 11, 5, 12); g.fillStyle = '#d8a868'; g.fillRect(x, y - 12, 2, 12); g.fillRect(x + 1, y - 14, 3, 2); } }
  if (r.besetzt) { const o = festung(r.besetzt.p), X = o.x * F, Y = (o.y + 1) * F; g.fillStyle = '#6a52a830'; g.fillRect(X - 15 * F, Y - 16 * F, 30 * F, 30 * F); leute(X, Y + 22, 7); g.fillStyle = '#2a1b26'; g.fillRect(X - 2, Y - 34, 3, 40); for (let i = 0; i < 26; i++) { g.fillStyle = i % 6 ? V : '#8a72c8'; g.fillRect(X + 1 + i, Math.round(Y - 34 + Math.sin(t * 5 + i * 0.4) * 1.6), 1, 16); } g.fillStyle = '#ece6ff'; g.fillRect(X + 10, Y - 30, 7, 7); balkenchen(g, X, Y - 44, r.besetzt.kraft, '#a88aff'); }
  const z = r.zug; if (z) { const X = Math.round(z.x * F), Y = Math.round((z.y + 2.6) * F); if (z.art === 'rabe') { const c = dingbild('rabe', takt), y = Y - 44 + Math.sin(t * 3) * 6; g.fillStyle = '#1a203050'; g.fillRect(X - 14, Y, 28, 4); g.imageSmoothingEnabled = false; g.drawImage(c, X - 30, Math.round(y - 24), c.width * 2, c.height * 2); g.fillStyle = '#ffd048'; g.fillRect(X + 18, Math.round(y + 12 + takt), 6, 6); balkenchen(g, X, Math.round(y - 32), z.kraft, '#a88aff'); } else { leute(X, Y + 6, 6); reiterin(X, Y + 2); balkenchen(g, X, Y - 80, z.kraft, '#a88aff'); } }
  if (r.freund) { const c = figur('rabea', Math.floor(t) % 2); g.fillStyle = '#1a203050'; g.fillRect(41 * F - 24, 49 * F - 3, 48, 6); g.drawImage(c, 41 * F - (c.width >> 1), 49 * F + 4 - c.height); }
}
const balkenchen = (g: CanvasRenderingContext2D, x: number, y: number, v: number, f: string): void => { g.fillStyle = '#2a1b26'; g.fillRect(x - 24, y - 1, 48, 7); g.fillStyle = '#463a68'; g.fillRect(x - 23, y, 46, 5); g.fillStyle = f; g.fillRect(x - 23, y, Math.ceil(46 * Math.max(0, v)), 5); };
/** Klick auf Rabeas Zug oder die besetzte Festung? */
export function rabeaBei(s: Spiel, x: number, y: number): boolean {
  const r = s.z.feld?.rabea, o = r?.zug ?? (r?.besetzt ? festung(r.besetzt.p) : null); return !!o && r?.zug?.p !== undefined && r.zug.p === HEIMAT ? Math.hypot(o.x * F - x, (o.y + 0.5) * F - y) < 44 : !!o && Math.abs(o.x * F - x) < 56 && y > (o.y - 3) * F && y < (o.y + 4) * F;
}
