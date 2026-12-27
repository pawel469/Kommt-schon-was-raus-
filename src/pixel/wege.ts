// Trampelpfade: ein zusammenhängendes Netz von jeder Haustür zum Burgtor, um Häuser und Wasser herum
import { B, BERG, BLUME, FLACH, REIHE, SAND, STK, rausch, stueckVon, zufall } from './karte.ts';
import { HEIMAT, PROVINZEN, provinzBei } from './festland.ts';
import { bodenbei } from './bodenrand.ts';
import type { Spiel } from './regeln.ts';

const F = 16, CP = STK * F;
/** Ein Wegstück von a nach b in Weltpixeln; n: wie viele Häuser es benutzen */
export type Glied = readonly [ax: number, ay: number, bx: number, by: number, n: number];
const mitte = (k: number): [number, number] => { const x = k % B, y = (k / B) | 0; return (y === 46 && (x === 44 || x === 45)) ? [45 * F, 46 * F + 4] : [x * F + 8 + Math.round((zufall(x, y, 71) - 0.5) * 7), y * F + 8 + Math.round((zufall(x, y, 72) - 0.5) * 7)]; };

/** Kürzeste Wege vom Burgtor aus (Dijkstra mit Fächern je Weglänge), Wiese vor Wald vor Berg. Läuft nur, wenn sich das Dorf ändert */
export function* wegenetz(s: Spiel): Generator<void, Glied[]> {
  const mein = new Uint8Array(REIHE * REIHE); for (const p of s.z.land) mein[p] = 1; const { boden, natur } = s.karte, zu = new Uint8Array(B * B), zier = new Set([...s.z.zier.da, ...s.z.besuch.da].map((q) => q.y * B + q.x));
  for (const h of s.z.haeuser) for (let v = 0; v < 2; v++) for (let u = 0; u < 2; u++) zu[(h.y + v) * B + h.x + u] = 1;
  const geht = new Uint8Array(B * B), /* je Feld einmal nachgesehen, 1: ja, 2: nein */ frei = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < B && y < B && (geht[y * B + x] ||= !zu[y * B + x] && mein[stueckVon(x, y)] === 1 && boden[y * B + x]! > FLACH && !s.inBurg(x, y) ? 1 : 2) === 1;
  const weit = new Int32Array(B * B).fill(1e9), her = new Int32Array(B * B).fill(-1), fach: number[][] = [[]]; for (const x of [44, 45]) if (frei(x, 46)) { weit[46 * B + x] = 0; fach[0]!.push(46 * B + x); }
  for (let d = 0; d < fach.length; d++) { if (d % 6 === 0) yield; for (const k of fach[d] ?? []) { if (weit[k] !== d) continue; const x = k % B, y = (k / B) | 0;
    for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { if ((!u && !v) || !frei(x + u, y + v) || (u && v && !(frei(x + u, y) && frei(x, y + v)))) continue; const q = (y + v) * B + x + u, n = natur[q]!, w = d + (u && v ? 14 : 10) + (n && n !== BLUME ? 26 : 0) + (boden[q] === BERG ? 9 : 0) + (zier.has(q) ? 30 : 0) + ((zufall(x + u, y + v, 73) * 7) | 0); if (w < weit[q]!) { weit[q] = w; her[q] = k; (fach[w] ??= []).push(q); } } } }
  const oft = new Uint16Array(B * B), kind = new Int32Array(B * B).fill(-1), l: Glied[] = [], tueren: [Glied[0], Glied[1], number][] = [];
  for (const h of s.z.haeuser) { if (h.typ === 'steinkreis') continue; const a = (h.y + 2) * B + h.x, k = [a, a + 1].filter((q) => h.y + 2 < B && weit[q]! < 1e9).sort((p, q) => weit[p]! - weit[q]!)[0]; if (k === undefined) continue; for (let q = k; q >= 0; q = her[q]!) oft[q]!++; tueren.push([(h.x + 1) * F, (h.y + 2) * F, k]); }
  for (let k = 0; k < B * B; k++) if (oft[k] && her[k]! >= 0 && (kind[her[k]!]! < 0 || oft[kind[her[k]!]!]! < oft[k]!)) kind[her[k]!] = k;
  // Zweimal glätten: Jeder Punkt rückt zwischen seinen Vorgänger und den Hauptweg, so werden aus Zacken Bögen
  yield;
  let ort = new Map<number, [number, number]>(); for (let k = 0; k < B * B; k++) if (oft[k]) ort.set(k, mitte(k));
  for (let i = 0; i < 2; i++) { const neu = new Map<number, [number, number]>(); yield; for (const [k, q] of ort) { const a = ort.get(her[k]!), b = ort.get(kind[k]!); neu.set(k, a && b ? [(a[0] + q[0] * 2 + b[0]) / 4, (a[1] + q[1] * 2 + b[1]) / 4] : q); } ort = neu; }
  for (const [x, y, k] of tueren) l.push([x, y, ...ort.get(k)!, 1]); for (const [k, q] of ort) if (her[k]! >= 0) l.push([...q, ...ort.get(her[k]!)!, oft[k]!]); return l;
}
/** Rand, dunkel, mittel, hell, Pflaster */
const ERDE = ['#a8854e', '#b98f58', '#cfa76c', '#e0bd84', '#b8b0a4'], TON: Record<string, string[]> = { winter: ['#c9d2dc', '#b4a498', '#c4b6aa', '#d9cdbf', '#dfe4ea'], feuer: ['#6a5450', '#7a6058', '#8f7266', '#a88a78', '#8a7c80'], grotte: ['#5c5a88', '#7470a0', '#8a86b4', '#a4a0c8', '#b0b4d4'], moor: ['#6e6238', '#7c6c46', '#94805a', '#a8946a', '#9a9684'], stein: ['#94846a', '#a4947a', '#b8a88c', '#ccbc9e', '#b4b8bc'], duenen: ['#b88444', '#c49450', '#d8ac66', '#ecc884', '#c8a078'] };
/** Derselbe Weg über Fels: abgetreten, in der Farbe des Gesteins */
const FELSTON: Record<string, string[]> = { winter: ['#b4bccb', '#a8a4ae', '#bcb8c0', '#d2d0d6'], feuer: ['#54464a', '#665558', '#7a686a', '#8f7c7a'], grotte: ['#4a3a68', '#6a588c', '#8272a4', '#a090c0'], duenen: ['#8a4c3c', '#a86a50', '#c88a66', '#e0ac80'], herz: ['#8f7850', '#ab9468', '#c4ae7e', '#dccb9c'], stein: ['#70768a', '#8e94a4', '#a8aebc', '#c6cad2'] }, FELS0 = ['#7a6a68', '#93857c', '#aa9c8c', '#c2b49e'];
/** Festgetretene Erde einer Insel: Rand, dunkel, mittel, hell */
export const erdton = (insel: string, winter: boolean): readonly string[] => (winter ? TON['winter'] : TON[insel]) ?? ERDE;
/** Malt alle Wegstücke eines Landstücks; null, wenn keines hindurchführt */
export function* wegbild(l: readonly Glied[], p: number, s: Spiel, winter: boolean, zahl: (f: string) => number, leinwand: (b: number, h: number) => HTMLCanvasElement): Generator<void, HTMLCanvasElement | null> {
  const ox = (p % REIHE) * CP, oy = ((p / REIHE) | 0) * CP, bo = s.karte.boden, tief = new Float32Array(CP * CP).fill(9), pflaster = new Uint8Array(CP * CP), sa = s.z.saat, fest = !!s.z.feld, toene = (id: string, w: boolean): number[][] => [(w ? TON['winter']! : TON[id] ?? ERDE).map(zahl), ((w ? FELSTON['winter'] : FELSTON[id]) ?? FELS0).map(zahl)], land = fest ? PROVINZEN.map((q, i) => (i === HEIMAT ? toene('', winter) : toene(q.id, winter || q.id === 'nord'))) : [toene(s.z.insel, winter)], kante = zahl('#8d857c');
  for (const [ax, ay, bx, by, n] of l) {
    yield;
    const r = 2.9 + Math.min(2.4, Math.log2(n) * 0.75), x0 = Math.max(0, Math.floor(Math.min(ax, bx) - r - 3 - ox)), x1 = Math.min(CP - 1, Math.ceil(Math.max(ax, bx) + r + 3 - ox)), y0 = Math.max(0, Math.floor(Math.min(ay, by) - r - 3 - oy)), y1 = Math.min(CP - 1, Math.ceil(Math.max(ay, by) + r + 3 - oy)), dx = bx - ax, dy = by - ay, q = dx * dx + dy * dy || 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const u = x + ox + 0.5 - ax, v = y + oy + 0.5 - ay, t = Math.max(0, Math.min(1, (u * dx + v * dy) / q)), d = Math.hypot(u - t * dx, (v - t * dy) * 1.15) - r, i = y * CP + x; if (d < tief[i]!) tief[i] = d; if (n > 6) pflaster[i] = 1; }
  }
  let c: HTMLCanvasElement | null = null, g: CanvasRenderingContext2D | null = null, d: ImageData | null = null, bunt = new Uint32Array(0);
  for (let y = 0; y < CP; y++) { if (y % 4 === 0) yield; for (let x = 0; x < CP; x++) {
    let t = tief[y * CP + x]!; if (t > 3) continue; const wx = x + ox, wy = y + oy; t += (rausch(wx / 7, wy / 7, 9) - 0.5) * 3.4 + (zufall(wx, wy, 9) - 0.5) * 0.9; if (t > 0.6) continue; const roh = bo[Math.floor(wy / F) * B + Math.floor(wx / F)]!, da = bodenbei(bo, wx, wy, sa), n = da > FLACH ? da : roh; // dieselben Ränder wie der gemalte Boden if (n < SAND || (n === SAND && t > -0.6)) continue;
    if (!c) { c = leinwand(CP, CP); g = c.getContext('2d')!; d = g.createImageData(CP, CP); bunt = new Uint32Array(d.data.buffer); }
    const z = zufall(wx, wy, 12), reihe = (wy / 4) | 0, sx = wx + (reihe % 2) * 3, stein = pflaster[y * CP + x] && t < -1.2 && zufall((sx / 6) | 0, reihe, 13) < 0.42 && !s.z.feld; // viel begangen: hier und da ein Pflasterstein
    const [farben, fels] = (fest ? land[provinzBei(wx / F + (zufall(wx >> 1, wy >> 1, 8) - 0.5) * 2, wy / F + (zufall(wx >> 1, wy >> 1, 9) - 0.5) * 2)]! : land[0]!) as [number[], number[]], E = n === BERG ? fels : farben; bunt[y * CP + x] = stein && wy % 4 < 3 && sx % 6 < 5 ? (wy % 4 === 2 ? kante : farben[4]!) : t > -0.7 ? (n === SAND ? E[1]! : E[0]!) : rausch(wx / 5, wy / 3, 14) > 0.66 || z > 0.94 ? E[1]! : z < 0.1 || rausch(wx / 6, wy / 4, 15) > 0.72 ? E[3]! : E[2]!;
  } }
  if (c) g!.putImageData(d!, 0, 0); return c;
}
