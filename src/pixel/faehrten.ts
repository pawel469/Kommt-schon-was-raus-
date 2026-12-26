// Fährten: Ein seltenes Tier, das noch nicht im Naturbuch steht, kommt nicht aus dem Nichts. Es hinterlässt eine Spur, und die bleibt liegen, wenn es ungesehen wieder geht.
// Dorthin kehrt es zurück, sobald Jahreszeit und Wetter wieder passen. Nichts davon meldet sich
import { B, SAND, zufall } from './karte.ts';
import type { Spiel } from './regeln.ts';

/** Die Spur endet bei x, y; r: aus welcher der acht Richtungen sie kommt; ab: seit wann sie liegt */
export interface Faehrte { id: string; x: number; y: number; r: number; ab: number }
export const FAEHRTEN = 2, LIEGT = 1500, WEIT = 5; // höchstens so viele zugleich, so lange zu sehen (gut ein Jahr), so viele Felder lang
const RICHTUNG: [number, number][] = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
/** Kann hier ein Tier stehen? */
export const platzFrei = (s: Spiel, x: number, y: number): boolean => { const k = y * B + x; return s.mein(x, y) && s.karte.boden[k]! >= SAND && !s.karte.natur[k] && !s.karte.natur[k + B] && !s.hausAuf(x, y) && !s.hausAuf(x, y + 1) && !s.inBurg(x, y) && !s.imHof(x, y); };
const begehbar = (s: Spiel, x: number, y: number): boolean => s.mein(x, y) && s.karte.boden[y * B + x]! >= SAND && !s.karte.natur[y * B + x] && !s.hausAuf(x, y) && !s.inBurg(x, y) && !s.imHof(x, y);
/** Die Abdrücke in Feldern, vom Tier weg. Sie enden, wo etwas im Weg steht */
export function abdruecke(s: Spiel, f: Pick<Faehrte, 'x' | 'y' | 'r'>): { x: number; y: number; links: boolean }[] {
  const [dx, dy] = RICHTUNG[f.r]!, n = Math.hypot(dx, dy), l: { x: number; y: number; links: boolean }[] = [], bogen = zufall(f.x, f.y, 83) - 0.5;
  for (let i = 1; i <= WEIT / 0.62; i++) { const w = i * 0.62, q = Math.sin(w * 0.8) * bogen * 1.4 + (i % 2 ? 0.16 : -0.16), x = f.x + 0.5 + (dx * w - dy * q) / n, y = f.y + 0.7 + (dy * w + dx * q) / n; if (!begehbar(s, Math.floor(x), Math.floor(y))) break; l.push({ x, y, links: i % 2 === 1 }); }
  return l;
}
/** Die Richtung mit der längsten freien Strecke */
const woher = (s: Spiel, x: number, y: number): number => RICHTUNG.map((_, r) => ({ r, n: abdruecke(s, { x, y, r }).length + zufall(x + r, y, 84) })).sort((a, b) => b.n - a.n)[0]!.r;
/** Ein unbekanntes Tier ist da: Es kommt zu seiner alten Fährte zurück oder tritt eine neue */
export function trittFaehrte(s: Spiel, id: string, x: number, y: number): void { const z = s.z; z.faehrten = [...z.faehrten.filter((f) => f.id !== id), { id, x, y, r: woher(s, x, y), ab: z.zeit }].slice(-FAEHRTEN); }
/** Räumt weg, was verweht, überbaut oder schon eingetragen ist */
export function faehrtenZeit(s: Spiel): void { const z = s.z; if (z.faehrten.some((f) => !liegt(s, f))) z.faehrten = z.faehrten.filter((f) => liegt(s, f)); }
const liegt = (s: Spiel, f: Faehrte): boolean => !s.z.natur[f.id] && s.z.zeit < f.ab + LIEGT && platzFrei(s, f.x, f.y);
export const heileFaehrten = (l: unknown, kennt: (id: unknown) => boolean): Faehrte[] => { const g = (v: unknown, max: number): boolean => Number.isInteger(v) && (v as number) >= 0 && (v as number) < max; return Array.isArray(l) ? (l as Faehrte[]).filter((f) => f && kennt(f.id) && g(f.x, B) && g(f.y, B) && g(f.r, 8) && Number.isFinite(f.ab)).slice(-FAEHRTEN) : []; };
