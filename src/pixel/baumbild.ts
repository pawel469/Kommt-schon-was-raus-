// Die beiden großen Bäume, 640 × 360 Punkte. Der Baum des Wissens steht bei Tag auf dem Hügel, der Erinnerungsbaum nachts auf einer stillen Insel.
// Ein Zweig ist kahl, bis man ihn gelernt hat. Dann treibt er Blätter, am Erinnerungsbaum leuchten sie
import { zufall } from './karte.ts';
import { ERINNERUNG, WISSENSBAUM } from './baumplan.ts';
import type { Zweig } from './baumplan.ts';

export type Baumart = 'wissen' | 'erbe';
export const BB = 640, BH = 360;
type G = CanvasRenderingContext2D;
const leinwand = (b: number, h: number): [HTMLCanvasElement, G] => { const c = document.createElement('canvas'); c.width = b; c.height = h; return [c, c.getContext('2d')!]; };
const r = (g: G, f: string, x: number, y: number, b: number, h: number): void => { g.fillStyle = f; g.fillRect(x | 0, y | 0, b | 0, h | 0); };
const rund = (g: G, f: string, x: number, y: number, q: number, hoch = 1): void => { g.fillStyle = f; const h = q * hoch; for (let j = -Math.floor(h); j <= h; j++) { const b = Math.sqrt(Math.max(0, 1 - (j / (h + 0.4)) ** 2)) * q; g.fillRect(Math.round(x - b), Math.round(y + j), Math.max(1, Math.round(b * 2)), 1); } };
export const planVon = (art: Baumart): Record<string, Zweig> => (art === 'wissen' ? WISSENSBAUM : ERINNERUNG);

/** Himmel in Streifen, an den Grenzen gerastert wie auf alten Bildschirmen */
function himmel(g: G, farben: string[], bis: number): void { const h = bis / farben.length; farben.forEach((f, i) => { r(g, f, 0, i * h, BB, h + 1); if (i) for (let x = 0; x < BB; x += 2) { r(g, farben[i - 1]!, x, i * h, 1, 1); r(g, farben[i - 1]!, x + 1, i * h + 1, 1, 1); if (x % 4 === 0) r(g, farben[i - 1]!, x, i * h + 3, 1, 1); } }); }
/** Ein Büschel Blätter: rund, von links oben beleuchtet, mit ausgefranstem Rand */
const BUESCHEL = new Map<string, HTMLCanvasElement>();
function bueschel(p: readonly string[], q: number, saat: number): HTMLCanvasElement {
  const k = p.join() + q + '.' + (saat % 5); let c = BUESCHEL.get(k); if (c) return c; const [d, g] = leinwand(q * 2 + 6, q * 2 + 6), m = q + 3; c = d;
  for (let i = 0; i < 9; i++) { const w = i * 0.7 + saat, a = q * 0.62; rund(g, p[3]!, m + Math.cos(w) * a, m + Math.sin(w) * a * 0.85, q * 0.42 + 1); }
  for (let i = 0; i < 9; i++) { const w = i * 0.7 + saat, a = q * 0.62; rund(g, p[2]!, m + Math.cos(w) * a, m + Math.sin(w) * a * 0.85, q * 0.42); } rund(g, p[2]!, m, m, q * 0.7);
  for (let i = 0; i < 7; i++) { const a = q * 0.5; rund(g, p[1]!, m - 1 + (zufall(i, saat, 4) - 0.6) * a * 1.8, m - 1 + (zufall(i, saat, 5) - 0.65) * a * 1.7, q * 0.3); }
  for (let i = 0; i < q * 2.4; i++) { const w = zufall(i, saat, 6) * 6.28, a = zufall(i, saat, 7) * q * 0.85, x = m + Math.cos(w) * a, y = m + Math.sin(w) * a * 0.85; r(g, y < m ? p[0]! : i % 2 ? p[1]! : p[3]!, x, y, 2, 1); }
  BUESCHEL.set(k, c); return c;
}
const GRUEN = ['#d4f078', '#86c84a', '#4a9440', '#1f4a38'], MOOS = ['#c4e88a', '#6cb45c', '#36804e', '#1a4440'], ROSA = ['#ffe4ee', '#ffa8c4', '#e0709c', '#6a2c54'], GOLD = ['#fff4a8', '#f8c848', '#d08a2c', '#6a3a24'], ROT = ['#ffd49a', '#f0905a', '#c0503c', '#5a2430'], BLAU = ['#d8fbff', '#7ad4ec', '#3a8cc0', '#1c3a6e'], LILA = ['#f4dcff', '#c090f0', '#7c58c0', '#34246a'];
/** Jeder große Ast hat seine eigene Farbe */
const LAUB: Record<string, readonly string[]> = { axt: GRUEN, keil: ROT, hand1: MOOS, gatter: GOLD, pflug: GRUEN, karren: GRUEN, drill: ROT, schur: ROSA, rohr: ROSA, klinge: ROT, wall: GOLD, hand: BLAU, vorrat: MOOS, leute: GOLD, schlaf: LILA, wissen: BLAU, segen: GOLD };
function laubVon(plan: Record<string, Zweig>, id: string): readonly string[] { let k = id; while (k && !LAUB[k]) k = plan[k]!.an; return LAUB[k] ?? GRUEN; }
/** Punkte auf dem gebogenen Zweig vom Ansatz bis zur Spitze */
function* bogen(plan: Record<string, Zweig>, q: Zweig, id: string): Generator<[number, number, number]> {
  const a = plan[q.an]; if (!a) return; const l = Math.hypot(q.x - a.x, q.y - a.y), n = Math.ceil(l), stamm = id[0] === '_', kx = a.x + (q.x - a.x) * (stamm ? 0.5 : 0.55) + (stamm ? 4 : 0), ky = stamm ? (a.y + q.y) / 2 : a.y + (q.y - a.y) * 0.12 + 4, kind = stamm ? q.dick * 0.74 : Math.max(1.6, q.dick * 0.5);
  for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; yield [u * u * a.x + 2 * u * t * kx + t * t * q.x, u * u * a.y + 2 * u * t * ky + t * t * q.y, (q.dick * u + kind * t) / 2]; }
}
function* holz(g: G, plan: Record<string, Zweig>, p: readonly string[], fuss: number): Generator<void, void> {
  const alle = Object.entries(plan).filter(([, q]) => q.an), f = plan._fuss!;
  for (const [i, dx, dy] of [[0, -46, 10], [1, -24, 15], [2, 26, 15], [3, 50, 9], [4, 4, 14]] as const) for (let k = 0; k <= 20; k++) { const t = k / 20, w = 7 * (1 - t) + 1.5; rund(g, p[3]!, f.x + dx * t, f.y - 22 + (22 + dy) * Math.sqrt(t) + i % 2, w + 1); }
  for (const [id, q] of alle) { for (const [x, y, d] of bogen(plan, q, id)) rund(g, p[3]!, x, y, d + 1.3); yield; }
  for (const [dx, dy] of [[-46, 10], [-24, 15], [26, 15], [50, 9], [4, 14]] as const) for (let k = 0; k <= 20; k++) { const t = k / 20, w = 7 * (1 - t) + 1.5; rund(g, dx > 0 ? p[2]! : p[1]!, f.x + dx * t, f.y - 22 + (22 + dy) * Math.sqrt(t), w); }
  for (const [id, q] of alle) { for (const [x, y, d] of bogen(plan, q, id)) rund(g, p[2]!, x, y, d); yield; }
  for (const [id, q] of alle) { for (const [x, y, d] of bogen(plan, q, id)) if (d > 1) rund(g, p[1]!, x - d * 0.28, y - d * 0.2, d * 0.62); yield; }
  for (const [id, q] of alle) { let i = 0; for (const [x, y, d] of bogen(plan, q, id)) { i++; if (d > 2.4 && zufall(i, q.x, 3) < 0.45) { const o = (zufall(i, q.y, 8) - 0.6) * d * 1.3; r(g, o < 0 ? p[0]! : p[3]!, x + o, y, id[0] === '_' ? 1 : 3, id[0] === '_' ? 3 : 1); } } }
  if (fuss) { rund(g, p[3]!, f.x + 3, f.y - 46, 7, 1.3); rund(g, '#1a1020', f.x + 4, f.y - 45, 5, 1.3); } // ein Astloch, darin wohnt jemand
}
/** wie: 0 kahl, 1 voll belaubt */
function* laub(g: G, plan: Record<string, Zweig>, wie: (id: string) => number, leuchtet: boolean): Generator<void, void> {
  const alle = Object.entries(plan).filter(([id]) => id[0] !== '_').sort((a, b) => a[1].y - b[1].y);
  for (const [id, q] of alle) {
    yield; const w = wie(id), p = laubVon(plan, id); let i = 0;
    if (w <= 0) { for (const [x, y] of bogen(plan, q, id)) { i++; if (i > 14 && i % 11 === 0) { const s = zufall(i, q.x, 9) < 0.5 ? -1 : 1; r(g, plan === ERINNERUNG ? '#4a4080' : '#6b4630', x, y - 3 * s, 1, 3); r(g, p[1]!, x, y - 4 * s, 2, 2); } } continue; }
    if (leuchtet) { g.globalAlpha = 0.1 + 0.08 * w; for (const k of [34, 26, 19]) rund(g, p[1]!, q.x, q.y, k); g.globalAlpha = 1; }
    for (const [x, y] of bogen(plan, q, id)) { i++; if (i > 12 && i % 13 === 0) { const c = bueschel(p, 7, i + q.x); g.drawImage(c, Math.round(x - c.width / 2), Math.round(y - c.height / 2 - 3)); } }
    const n = 5 + Math.round(w * 4); for (let k = 0; k < n; k++) { const a = (k / n) * 6.283 + zufall(k, q.x, 2), c = bueschel(p, 9 + Math.round(zufall(k, q.y, 1) * 3 + w * 2), k + q.x + q.y); g.drawImage(c, Math.round(q.x + Math.cos(a) * 15 - c.width / 2), Math.round(q.y + Math.sin(a) * 11 - c.height / 2)); }
  }
}
function wolke(g: G, x: number, y: number, b: number): void { for (const [f, o] of [['#a8cce8', 2], ['#ffffff', 0]] as const) for (let i = 0; i < 5; i++) rund(g, f, x + (i - 2) * b * 0.22, y + o - Math.sin((i / 4) * 3.14) * b * 0.12, b * (0.11 + Math.sin((i / 4) * 3.14) * 0.09)); r(g, '#ffffff', x - b * 0.5, y + b * 0.05, b, 3); }
function tag(g: G): void {
  himmel(g, ['#5cb4ec', '#74c2f0', '#90d0f4', '#acdef6', '#c8eaf4', '#e4f4e8'], 290); wolke(g, 70, 60, 70); wolke(g, 580, 44, 60); wolke(g, 560, 150, 46); wolke(g, 34, 150, 40);
  for (let x = 0; x < BB; x++) { const a = 262 - Math.sin(x * 0.011 + 1) * 16 - Math.sin(x * 0.031) * 5, b = 286 - Math.sin(x * 0.014 + 4) * 12 - Math.sin(x * 0.05) * 3; r(g, '#9cc8c4', x, a, 1, BH); if (x % 7 < 4 && zufall(x >> 3, 1, 2) < 0.5) r(g, '#88b8b8', x, a - 4 + (x % 3), 1, 5); r(g, '#7cb890', x, b, 1, BH); if (zufall(x >> 2, 3, 2) < 0.5) r(g, '#5c9c7c', x, b - 5 + (x % 4), 1, 6); }
  for (let x = 0; x < BB; x++) { const y = 322 - Math.exp(-(((x - 320) / 190) ** 2)) * 18 + Math.sin(x * 0.08) * 1.4; r(g, '#2f6e38', x, y - 1, 1, 2); r(g, '#8ed45a', x, y + 1, 1, 6); r(g, '#6cbc48', x, y + 7, 1, BH); if (zufall(x, 1, 1) < 0.35) r(g, '#a8e46c', x, y - 2, 1, 3); if (zufall(x, 2, 1) < 0.25) r(g, '#56a43e', x, y + 10 + zufall(x, 3, 1) * 26, 3, 1); if (zufall(x, 4, 1) < 0.07) { const f = ['#ffd048', '#ff9fc8', '#ffffff', '#e8604c'][x % 4]!, h = y + 6 + zufall(x, 5, 1) * 26; r(g, f, x, h, 3, 3); r(g, '#fff6c0', x + 1, h + 1, 1, 1); } }
}
function lesestelle(g: G): void { // Bücher, Schriftrollen und eine Brille im Gras
  rund(g, '#2a4a2c60', 424, 340, 34, 0.18); [['#b8392f', '#e8705a', 40], ['#3a6ea8', '#6fa8d8', 34], ['#c08a2c', '#f0c050', 37]].forEach(([d, h, b], i) => { const y = 332 - i * 8, x = 404 + (i % 2) * 4, w = b as number; r(g, '#2a1b26', x - 1, y - 1, w + 2, 9); r(g, d as string, x, y, w, 7); r(g, h as string, x, y, w, 2); r(g, '#fff2d0', x + w - 6, y + 2, 6, 4); r(g, '#ffd95c', x + 5, y, 2, 7); });
  r(g, '#2a1b26', 408, 304, 30, 12); r(g, '#fff6e0', 409, 305, 13, 10); r(g, '#f0dcb8', 424, 305, 13, 10); for (const x of [411, 426]) for (const y of [307, 309, 311]) r(g, '#a88a70', x, y, 9, 1);
  r(g, '#2a1b26', 226, 332, 34, 9); r(g, '#fff2d0', 227, 333, 32, 7); r(g, '#d8b880', 227, 338, 32, 2); r(g, '#b8392f', 241, 332, 4, 9); r(g, '#fffaf0', 225, 333, 3, 6);
}
function nachtbild(g: G): void {
  himmel(g, ['#0c1034', '#121844', '#1a2258', '#262c6c', '#383680', '#544490', '#785698'], 268);
  for (let i = 0; i < 170; i++) { const x = zufall(i, 1, 1) * BB, y = zufall(i, 2, 1) * 220; r(g, i % 9 ? '#8a94d0' : '#fffbe0', x, y, i % 23 ? 1 : 2, i % 23 ? 1 : 2); if (i % 23 === 0) { r(g, '#fffbe080', x - 2, y, 6, 1); r(g, '#fffbe080', x, y - 2, 1, 6); } }
  g.save(); g.translate(464, -6); g.globalAlpha = 0.12; for (const k of [58, 46, 36]) rund(g, '#fff4c8', 92, 74, k); g.globalAlpha = 1; rund(g, '#fff6d8', 92, 74, 26); rund(g, '#e8d8a8', 100, 78, 17); rund(g, '#fff6d8', 97, 74, 17); for (const [x, y, k] of [[80, 66, 4], [88, 86, 5], [104, 62, 3], [74, 80, 2]] as const) rund(g, '#e8d8a8', x, y, k); g.restore();
  for (const [x, y, b] of [[60, 110, 90], [180, 236, 80], [560, 226, 110], [30, 214, 70]] as const) { g.globalAlpha = 0.35; for (let i = 0; i < 4; i++) r(g, '#8a78c0', x - b / 2 + i * 7, y + i * 3, b - i * 14 + (i % 2) * 9, 2); g.globalAlpha = 1; }
  for (let y = 266; y < BH; y++) { const t = (y - 266) / 94; r(g, t < 0.12 ? '#6a5a9c' : t < 0.35 ? '#3a4484' : t < 0.68 ? '#28346c' : '#1a2454', 0, y, BB, 1); for (let i = 0; i < 9; i++) { const x = zufall(i, y, 3) * BB; if (y % 3 === 0) r(g, t < 0.4 ? '#7a72b4' : '#3c4c8c', x, y, 6 + zufall(i, y, 4) * 18, 1); } if (y % 2 === 0) { const b = 8 + t * 44 * zufall(y, 2, 2); r(g, '#f4e4b8', 556 - b / 2, y, b * (1 - t * 0.5), 1); } }
  for (let x = 0; x < BB; x++) { const h = Math.max(0, Math.sin(x * 0.02 + 2.2) * 9 - 3) + Math.max(0, Math.sin(x * 0.047) * 4 - 1); if (h > 0) r(g, '#2c2a62', x, 267 - h, 1, h); }
  rund(g, '#141a44', 320, 324, 176, 0.17); rund(g, '#c8b48c', 320, 319, 170, 0.155); rund(g, '#8a7a78', 320, 322, 168, 0.13); rund(g, '#22485a', 320, 314, 152, 0.16); rund(g, '#3a7464', 320, 311, 150, 0.15); rund(g, '#58987a', 320, 306, 118, 0.1);
  for (let i = 0; i < 150; i++) { const w = zufall(i, 7, 1) * 6.28, a = Math.sqrt(zufall(i, 8, 1)), x = 320 + Math.cos(w) * a * 144, y = 311 + Math.sin(w) * a * 20; r(g, i % 3 ? '#7cc090' : '#2a5c5c', x, y - 2, 1, 3); if (i % 11 === 0) { r(g, '#fff4c0', x, y - 3, 2, 2); r(g, '#c090f0', x + 5, y - 2, 2, 2); } }
}
/** Ein Grenzstein, klein und bemalt */
function stein(g: G, x: number, y: number, h: number): void { r(g, '#1a1a3c', x - 4, y - h - 1, 9, h + 2); r(g, '#b8b4d0', x - 3, y - h, 7, h); r(g, '#e8e4f4', x - 3, y - h, 2, h); r(g, '#c8484a', x - 3, y - h + 3, 7, 2); r(g, '#e8e4f4', x - 2, y - h - 1, 5, 1); }
function boot(g: G): void { g.save(); g.translate(300, 8); r(g, '#101640', 168, 330, 44, 3); for (let i = 0; i < 9; i++) r(g, i ? '#7a5048' : '#c08a68', 167 + i * 1.2, 320 + i, 46 - i * 2.4, 1); r(g, '#3a2440', 166, 319, 48, 1); r(g, '#5a3c48', 189, 288, 2, 32); for (let i = 0; i < 22; i++) r(g, i % 6 ? '#d8d0e8' : '#a8a0c8', 192, 290 + i, 2 + i * 0.8, 1); r(g, '#ffd95c', 211, 311, 4, 5); r(g, '#3a2440', 210, 309, 6, 2); g.globalAlpha = 0.2; rund(g, '#ffd95c', 213, 313, 13); g.globalAlpha = 1; g.restore(); }

/** Das ruhende Bild. steine: so viele Grenzsteine stehen um den Erinnerungsbaum, höchstens zwölf */
export function baumbild(art: Baumart, wie: (id: string) => number, steine = 0): HTMLCanvasElement { return ende(baumbau(art, wie, steine)); }
const ende = <T>(a: Generator<void, T>): T => { for (;;) { const q = a.next(); if (q.done) return q.value; } };
/** Ort und Stamm ohne Laub, sie bleiben gleich, wenn ein Zweig austreibt */
const kahl = new Map<Baumart, { steine: number; c: HTMLCanvasElement }>();
function* baumbau(art: Baumart, wie: (id: string) => number, steine: number): Generator<void, HTMLCanvasElement> {
  let q = kahl.get(art); if (q?.steine !== Math.min(12, steine)) { q = { steine: Math.min(12, steine), c: yield* stammbau(art, steine) }; kahl.set(art, q); } yield;
  const [c, g] = leinwand(BB, BH); g.drawImage(q!.c, 0, 0); yield* laub(g, planVon(art), wie, art === 'erbe'); return c;
}
function* stammbau(art: Baumart, steine: number): Generator<void, HTMLCanvasElement> {
  const [c, g] = leinwand(BB, BH), plan = planVon(art);
  if (art === 'wissen') { tag(g); yield; yield* holz(g, plan, ['#d8a068', '#a86c40', '#7c4a30', '#3a2028'], 1); lesestelle(g); }
  else { nachtbild(g); yield; boot(g); for (let i = 0; i < Math.min(6, steine); i++) stein(g, 236 + i * 11 - (i % 2) * 3, 312 + (i % 3) * 4, 12 + (i % 2) * 3); yield* holz(g, plan, ['#b8a8e0', '#7a68b0', '#50427e', '#1c1840'], 1); for (let i = 6; i < Math.min(12, steine); i++) stein(g, 350 + (i - 6) * 11, 314 + (i % 3) * 4, 12 + (i % 2) * 3); }
  return c;
}
/** Himmel über und Boden unter dem Bild. Im Hochformat reicht der Schirm weiter als das Bild, dort geht das Land einfach weiter */
export const RAND = 250;
export function umland(art: Baumart): HTMLCanvasElement {
  const H = BH + RAND * 2, u = RAND + BH, [c, g] = leinwand(BB, H), tags = art === 'wissen'; r(g, tags ? '#5cb4ec' : '#0c1034', 0, 0, BB, H);
  if (tags) {
    r(g, '#4aa4e4', 0, 0, BB, 90); for (let x = 0; x < BB; x += 2) { r(g, '#5cb4ec', x, 88, 1, 1); r(g, '#4aa4e4', x + 1, 91, 1, 1); if (x % 4 === 0) r(g, '#4aa4e4', x, 94, 1, 1); }
    for (const [x, y, b] of [[214, 92, 58], [418, 128, 78], [250, 196, 66], [120, 150, 60], [540, 70, 64], [372, 40, 50]] as const) wolke(g, x, y, b);
    for (let i = 0; i < 6; i++) { const x = 296 + i * 13, y = 168 - Math.abs(i - 2) * 5; r(g, '#3a5a80', x, y, 3, 1); r(g, '#3a5a80', x + 3, y + 1, 2, 1); r(g, '#3a5a80', x + 5, y, 3, 1); } // Vögel ziehen vorbei
    r(g, '#6cbc48', 0, u - 40, BB, H); for (let y = u; y < H; y++) if (y > u + 60 + zufall(y, 9, 1) * 60) r(g, '#62b042', 0, y, BB, 1);
    for (let i = 0; i < 2200; i++) { const x = zufall(i, 1, 6) * BB, y = u - 6 + zufall(i, 2, 6) * (RAND + 6), k = i % 7; if (k < 4) r(g, '#56a43e', x, y, 3, 1); else if (k < 6) { r(g, '#8ed45a', x, y, 1, 3); r(g, '#8ed45a', x + 2, y + 1, 1, 2); } else if (i % 3 === 0) { r(g, ['#ffd048', '#ff9fc8', '#ffffff', '#e8604c'][(x | 0) % 4]!, x, y, 3, 3); r(g, '#fff6c0', x + 1, y + 1, 1, 1); } }
    for (const [x, y, q] of [[236, u + 34, 13], [420, u + 62, 17], [286, u + 104, 11], [386, u + 128, 14], [150, u + 58, 16], [510, u + 30, 12]] as const) { rund(g, '#4a943880', x + 2, y + q * 0.6, q + 5, 0.3); g.drawImage(bueschel(GRUEN, q, x), x - q - 3, y - q - 3); } // Büsche
    for (const [x, y] of [[262, u + 44], [352, u + 46], [440, u + 98], [318, u + 134]] as const) { r(g, '#2a4a2c60', x - 6, y + 4, 14, 2); rund(g, '#6a5a68', x, y, 5, 0.8); rund(g, '#a89aa4', x - 1, y - 1, 4, 0.7); }
  } else {
    for (let i = 0; i < 150; i++) { const x = zufall(i, 1, 7) * BB, y = zufall(i, 2, 7) * RAND, k = i % 19 ? 1 : 2; r(g, i % 9 ? '#8a94d0' : '#fffbe0', x, y, k, k); if (k > 1) { r(g, '#fffbe080', x - 2, y, 6, 1); r(g, '#fffbe080', x, y - 2, 1, 6); } }
    r(g, '#1a2454', 0, u - 20, BB, H); for (let y = u; y < H; y++) { if (y > u + 90 + zufall(y, 9, 1) * 40) r(g, '#141c46', 0, y, BB, 1); if (y % 3 === 0) for (let i = 0; i < 7; i++) r(g, (y - u) % 2 ? '#2a3874' : '#3c4c8c', zufall(i, y, 3) * BB, y, 8 + zufall(i, y, 4) * 22, 1); }
  }
  const plan = planVon(art); g.save(); g.translate(0, RAND); holz(g, plan, tags ? ['#d8a068', '#a86c40', '#7c4a30', '#3a2028'] : ['#b8a8e0', '#7a68b0', '#50427e', '#1c1840'], 1); g.restore(); // damit die Wurzeln nicht am Bildrand enden
  return c;
}
/** Kleiner Ausschnitt für den Knopf im Menü */
const tore = new Map<Baumart, HTMLCanvasElement>();
export const baumtor = (art: Baumart): HTMLCanvasElement => ende(torbau(art));
/** Dasselbe in kleinen Schritten, zum Vormalen */
export function* torbau(art: Baumart): Generator<void, HTMLCanvasElement> { let c = tore.get(art); if (c) return c; const q = yield* baumbau(art, () => 0.7, 0); let g: G; [c, g] = leinwand(150, 48); g.drawImage(q, 95, 20, 450, 144, 0, 0, 150, 48); tore.set(art, c); return c; }
/** Was sich bewegt: Blätter und Schmetterlinge am Tag, Glühwürmchen, Funkeln und Lichter auf dem Wasser bei Nacht */
export function saftweg(g: G, art: Baumart, id: string, t: number): void {
  const plan = planVon(art), kette: string[] = []; for (let k = id; k && plan[k]!.an; k = plan[k]!.an) kette.unshift(k); const p = kette.flatMap((k) => [...bogen(plan, plan[k]!, k)]), n = Math.min(1, t / 0.7) * p.length;
  for (let i = Math.max(0, Math.floor(n - 46)); i < n; i++) { const [x, y, d] = p[i]!, k = 1 - (n - i) / 46; g.globalAlpha = k * (t > 0.7 ? Math.max(0, 1 - (t - 0.7) * 3) : 1); rund(g, '#ffe88a', x, y, Math.max(1, d * 0.7)); rund(g, '#ffffff', x, y, Math.max(0.6, d * 0.3)); }
  if (t > 0.7) { const q = plan[id]!, u = (t - 0.7) / 0.6; g.globalAlpha = 1 - u; for (let i = 0; i < 18; i++) { const a = i * 0.35 + 0.1; r(g, i % 2 ? '#fff6c0' : laubVon(plan, id)[1]!, q.x + Math.cos(a) * (12 + u * 40), q.y + Math.sin(a) * (10 + u * 32) + u * u * 14, 3, 3); } }
  g.globalAlpha = 1;
}
export function baumleben(g: G, art: Baumart, t: number, wie: (id: string) => number, laeufe = 0): void {
  g.clearRect(0, 0, BB, BH); const plan = planVon(art), da = Object.entries(plan).filter(([id]) => id[0] !== '_' && wie(id) > 0);
  if (art === 'wissen') {
    da.slice(0, 26).forEach(([id, q], i) => { const u = (t * 0.05 + zufall(i, 3, 3)) % 1, p = laubVon(plan, id); if (u < 0.6) r(g, p[1]!, q.x + Math.sin(u * 30 + i) * 12 + u * 40, q.y + u * 260, 2, 2); });
    for (let i = 0; i < 4; i++) { const x = 320 + Math.sin(t * 0.21 + i * 2) * 250, y = 296 + Math.sin(t * 0.9 + i) * 18, f = ['#ffd048', '#ff9fc8', '#ffffff', '#7ad4ec'][i]!; if (Math.floor(t * 8 + i) % 2) { r(g, f, x - 2, y - 1, 2, 3); r(g, f, x + 1, y - 1, 2, 3); } else r(g, f, x - 1, y - 2, 3, 3); r(g, '#2a1b26', x, y - 1, 1, 3); }
    return;
  }
  // Für jede verlassene Insel treibt ein Licht auf dem Meer
  for (let i = 0; i < Math.min(30, laeufe); i++) { const y = 276 + zufall(i, 11, 5) * 74, k = 0.5 + ((y - 276) / 74) * 0.9, w = zufall(i, 12, 5), seite = i % 2 ? 30 + w * 110 : 515 + w * 100, x = seite + Math.sin(t * 0.13 + i * 1.7) * 9, h = Math.sin(t * 1.1 + i) * 1; g.globalAlpha = 0.16; rund(g, '#ffc860', x, y + h - 2, 9 * k); g.globalAlpha = 0.35; r(g, '#ffd890', x - 3 * k, y + 3 + h, 7 * k, 1); r(g, '#ffd890', x - 2 * k, y + 6, 4 * k, 1); g.globalAlpha = 1; r(g, '#7a4a40', x - 3 * k, y + h + 1, 6 * k + 1, 2); r(g, '#ffb040', x - 2 * k, y + h - 4 * k, 4 * k + 1, 4 * k + 1); r(g, '#fff4c0', x - 1, y + h - 2 * k, 2, 2 * k); }
  for (let i = 0; i < 26 + da.length * 2; i++) { const a = zufall(i, 4, 4) * 6.28, x = 320 + Math.sin(t * (0.05 + zufall(i, 5, 4) * 0.08) + a) * (60 + zufall(i, 6, 4) * 210), y = 170 + Math.cos(t * 0.07 + a * 3) * 130, k = 0.5 + 0.5 * Math.sin(t * 1.7 + i * 1.9); if (k < 0.25) continue; g.globalAlpha = k * 0.25; rund(g, '#fff0a0', x, y, 3); g.globalAlpha = k; r(g, '#fffbd0', x, y, 1, 1); }
  da.forEach(([id, q], i) => { const p = laubVon(plan, id), k = (t * 0.6 + i * 0.37) % 2; if (k < 0.5) { const a = i * 2.4 + Math.floor(t * 0.3), x = q.x + Math.cos(a) * 18, y = q.y + Math.sin(a) * 13, s = k < 0.25 ? 3 : 2; g.globalAlpha = 1; r(g, p[0]!, x - s, y, s * 2 + 1, 1); r(g, p[0]!, x, y - s, 1, s * 2 + 1); } g.globalAlpha = 0.3 + 0.2 * Math.sin(t * 1.3 + i); const wx = q.x + Math.sin(t + i) * 2; r(g, p[1]!, wx - 4, 344 + (i % 5) * 3, 9, 1); });
  g.globalAlpha = 1;
}
