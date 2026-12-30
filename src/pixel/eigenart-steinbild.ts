// Bilder und Worte zu eigenart-stein.ts: Goldadern im Fels
import { DEF } from './daten.ts';
import type { Typ } from './daten.ts';
import { ADER_PLUS, aderBei, artenMit, goldadern } from './eigenart-stein.ts';
import type { Goldader } from './eigenart-stein.ts';
import { STK, stueckVon, zufall } from './karte.ts';
import type { Spiel } from './regeln.ts';

const F = 16, CP = STK * F, laeufe = new WeakMap<Goldader, [number, number][]>();
/** Der Lauf der Ader Punkt für Punkt, an den Ecken gerundet */
function punkte(o: Goldader): [number, number][] {
  let l = laeufe.get(o); if (l) return l; l = []; const f = o.felder.map(([x, y], i): [number, number] => [x * F + 8 + (zufall(x, y, 97) - 0.5) * 5, y * F + 8 + (zufall(x, y, 98) - 0.5) * 5 + (i % 2 ? 1 : -1)]);
  for (let i = 0; i < f.length - 1; i++) { const a = f[Math.max(0, i - 1)]!, b = f[i]!, c = f[i + 1]!, d = f[Math.min(f.length - 1, i + 2)]!; for (let n = 0; n < 16; n++) { const t = n / 16, k = (j: 0 | 1): number => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3); l.push([k(0), k(1)]); } }
  laeufe.set(o, l); return l;
}
/** Gehört zum Boden der Kachel: erst der dunkle Spalt, dann das Gold, dazu kleine Seitenäste */
export function maleAdern(g: CanvasRenderingContext2D, s: Spiel, ox: number, oy: number, winter: boolean): void {
  for (const o of goldadern(s)) {
    const l = punkte(o); if (!l.some(([x, y]) => x > ox - 16 && y > oy - 16 && x < ox + CP + 16 && y < oy + CP + 16)) continue; const p = (x: number, y: number, b: number, h: number, f: string): void => { g.fillStyle = f; g.fillRect(Math.round(x) - ox, Math.round(y) - oy, b, h); }, dick = (i: number): number => (i < 10 || i > l.length - 11 ? 1 : 2 + (zufall(i >> 3, o.felder[0]![0], 99) > 0.5 ? 1 : 0));
    const ast: [number, number][] = []; for (let i = 20; i < l.length - 16; i += 26) { const [x, y] = l[i]!, w = zufall(i, o.felder[0]![1], 90) * 6.28; for (let n = 0; n < 9; n++) ast.push([x + Math.cos(w + Math.sin(n) * 0.3) * n, y + Math.sin(w + Math.sin(n) * 0.3) * n]); }
    for (const [x, y] of ast) p(x - 1, y - 1, 3, 3, '#5a4a4c'); l.forEach(([x, y], i) => { const d = dick(i); p(x - d, y - d + 1, d * 2 + 1, d * 2, '#5a4a4c'); }); for (const [x, y] of ast) p(x, y, 1, 1, '#e0a030');
    l.forEach(([x, y], i) => { const d = dick(i) - 1; p(x - d, y - d + 1, d * 2 + 1, d * 2 || 1, '#c8821e'); }); l.forEach(([x, y], i) => { const d = dick(i) - 1; p(x - d, y - d + 1, Math.max(1, d * 2), Math.max(1, d), '#f4bc38'); if (i % 7 === 0) p(x - d, y - d + 1, 2, 1, '#fff4b0'); }); if (winter) l.forEach(([x, y], i) => { if (zufall(i >> 2, 5, 89) < 0.3) p(x - 2, y + 2, 3, 1, '#ffffff'); });
  }
}
/** Hier und da blitzt es auf. Arbeiten mehrere Betriebe zusammen, wandern Körbe voll Gold von Haus zu Haus */
export function legeAdernglanz(g: CanvasRenderingContext2D, s: Spiel, t: number, ruhig: boolean, x0: number, y0: number, lb: number, lh: number, sieht: (p: number) => boolean): void {
  if (ruhig) return; goldadern(s).forEach((o, nr) => {
    const l = punkte(o), da = (i: number): [number, number] | null => { const [x, y] = l[i]!, u = Math.floor(x / F), v = Math.floor(y / F); return x < x0 || y < y0 || x > x0 + lb || y > y0 + lh || !sieht(stueckVon(u, v)) || s.hausAuf(u, v) ? null : [Math.round(x), Math.round(y)]; };
    for (let k = 0; k < 3; k++) { const n = t * 0.4 + k / 3 + nr * 0.21, a = n % 1, q = da(zufall(Math.floor(n), k, nr + 88) * l.length | 0); if (!q || a > 0.3) continue; const r = a < 0.08 || a > 0.22 ? 1 : 2; g.fillStyle = '#ffffff'; g.fillRect(q[0] - r, q[1], r * 2 + 1, 1); g.fillRect(q[0], q[1] - r, 1, r * 2 + 1); }
    if (o.arten.size > 1) for (let k = 0; k < Math.min(4, o.arten.size); k++) { const n = (t * 0.02 + k / 4 + nr * 0.13) % 1, q = da(Math.floor((n < 0.5 ? n * 2 : 2 - n * 2) * (l.length - 1))); if (!q) continue; const h = q[1] - (Math.floor(t * 5 + k) % 2); g.fillStyle = '#3a2a2c'; g.fillRect(q[0] - 4, h - 6, 9, 7); g.fillStyle = '#a5703f'; g.fillRect(q[0] - 3, h - 3, 7, 3); g.fillStyle = '#7a4c36'; g.fillRect(q[0] - 3, h - 1, 7, 1); g.fillStyle = '#ffd048'; g.fillRect(q[0] - 3, h - 5, 7, 2); g.fillStyle = '#fff4b0'; g.fillRect(q[0] - 2, h - 5, 2, 1); }
  });
}
/** Beim Bauen: ein gepunkteter Umriss um jede Ader. Ein Haus muss sie berühren */
export function adernumriss(s: Spiel, t: Typ, sieht: (p: number) => boolean, punkt: (x: number, y: number, f: string) => void): void {
  if (!DEF[t].raus) return; for (const o of goldadern(s)) { const l = o.felder.filter(([x, y]) => sieht(stueckVon(x, y))), r = 17, neu = !o.arten.has(t), war = new Set<string>(); for (const [x, y] of l) for (let k = 0; k < 14; k++) { const w = k / 14 * Math.PI * 2, u = x * F + 8 + Math.cos(w) * r, v = y * F + 8 + Math.sin(w) * r, eck = (u / 7 | 0) + ',' + (v / 7 | 0); if (war.has(eck) || l.some(([a, b]) => Math.hypot(a * F + 8 - u, b * F + 8 - v) < r - 0.5)) continue; war.add(eck); punkt(u, v, neu ? '#fff6d0' : '#ffc07a'); } }
}
export function aderwort(s: Spiel, t: Typ, x: number, y: number): { text: string; gut: boolean } | null { const o = DEF[t].raus && aderBei(s, x, y); return !o ? null : o.arten.has(t) ? { text: 'Goldader: Davon steht hier schon einer', gut: false } : { text: o.arten.size ? `Goldader: ${artenMit(o, t)} verschiedene Betriebe` : 'Goldader', gut: true }; }
/** Wer eine Ader antippt, erfährt, was sie kann */
export function aderspruch(s: Spiel, wx: number, wy: number): string | null {
  const u = Math.floor(wx / F), v = Math.floor(wy / F); if (!s.mein(u, v)) return null; const o = goldadern(s).find((q) => q.felder.some(([a, b]) => a === u && b === v)); if (!o) return null; const n = o.arten.size;
  return n > 1 ? `Goldader mit ${n} verschiedenen Betrieben: Jeder schafft ${Math.round((n - 1) * ADER_PLUS * 100)} % mehr` : 'Goldader: Je mehr verschiedene Betriebe darauf stehen, desto mehr schafft jeder';
}
export const aderschild = (s: Spiel, p: number): string | null => (goldadern(s).some((o) => o.felder.filter(([x, y]) => stueckVon(x, y) === p).length > 2) ? 'Goldader' : null);
