// Ruhe in großen Dörfern: Wo viele Häuser beisammenstehen, tritt alles zurück, was nicht Haus ist. Dort liegt weniger Kleinkram, es brennen weniger Feuerschalen,
// Bäume und Felsen bleiben niedrig und matt, und die Häuser regen sich reihum. Kleine Dörfer bleiben, wie sie sind. Alles nur fürs Auge, nichts davon steht im Spielstand
import { leinwand } from './bilder.ts';
import { B } from './karte.ts';
import type { Haus, Spiel } from './regeln.ts';

/** Bis zu so vielen Häusern bleibt alles beim Alten, ab VOLL gilt die Ruhe ganz */
const AB = 40, VOLL = 75, WEIT = 6;
interface Karte { stand: string; ganz: number; feld: Float32Array | null }
const karten = new WeakMap<Spiel, Karte>(); const klemme = (v: number): number => Math.max(0, Math.min(1, v));
function karte(s: Spiel): Karte {
  const l = s.z.haeuser, stand = l.length + '.' + s.z.nr, da = karten.get(s); if (da?.stand === stand) return da; const ganz = klemme((l.length - AB) / (VOLL - AB)), k: Karte = { stand, ganz, feld: null }; karten.set(s, k); if (!ganz) return k;
  const n = new Float32Array(B * B); for (const h of l) for (let v = -WEIT; v <= WEIT + 1; v++) for (let u = -WEIT; u <= WEIT + 1; u++) { const x = h.x + u, y = h.y + v, w = Math.hypot(u - 0.5, v - 0.5); if (x >= 0 && y >= 0 && x < B && y < B && w < WEIT) n[y * B + x]! += Math.min(1, (WEIT - w) / 2); } // zum Rand hin läuft es aus
  for (let i = 0; i < n.length; i++) n[i] = ganz * klemme((n[i]! - 2.5) / 4); k.feld = n; return k;
}
/** Wie dicht es im ganzen Dorf und an diesem Ort steht, 0 bis 1 */
export const grossdorf = (s: Spiel): number => karte(s).ganz;
export function enge(s: Spiel, x: number, y: number): number { const f = karte(s).feld; return f && x >= 0 && y >= 0 && x < B && y < B ? f[(y | 0) * B + (x | 0)]! : 0; }
/** Wie matt etwas hier gemalt wird: 0 gar nicht, 1 ein wenig, 2 deutlich. Im großen Dorf gilt auf dem ganzen eigenen Land wenigstens 1, sonst wird der Wald scheckig */
export const matt = (s: Spiel, x: number, y: number): 0 | 1 | 2 => { const e = enge(s, x, y); return e >= 0.6 ? 2 : e >= 0.2 || (grossdorf(s) > 0.5 && s.mein(x | 0, y | 0)) ? 1 : 0; };
/** Für alles Gebaute: höchstens ein wenig, sonst sieht es verwaschen aus */
export const mattding = (s: Spiel, x: number, y: number): 0 | 1 => (matt(s, x, y) ? 1 : 0);

/** Lichtet aus: Wer zuerst dastand, bleibt; wo es eng ist, hält der Nächste Abstand (in Feldern) */
export function lichte<T>(s: Spiel, l: readonly T[], ort: (q: T) => readonly [number, number], abstand: number): T[] {
  if (!karte(s).feld) return [...l]; const bleibt: T[] = [], orte: (readonly [number, number])[] = []; for (const q of l) { const [x, y] = ort(q), r = abstand * enge(s, x, y); if (r > 1 && orte.some(([a, b]) => Math.hypot(a - x, b - y) < r)) continue; bleibt.push(q); orte.push([x, y]); } return bleibt;
}
/** Im Gedränge arbeiten nicht alle Häuser zugleich sichtbar: Jedes regt sich eine Weile, dann ruht es eine Weile */
const SCHICHT = 9;
export function dran(s: Spiel, h: Haus, t: number): boolean { const e = enge(s, h.x + 1, h.y + 1); return e < 0.2 || (t / SCHICHT + h.id * 0.618) % 1 < 1 - e * 0.65; }

/** Nimmt einem Bild die harten Gegensätze: Jeder Punkt rückt zur mittleren Farbe hin und wird etwas grauer. Die Umrisse bleiben, sie schreien nur nicht mehr */
const ZU = [0, 0.25, 0.4], GRAU = [0, 0.14, 0.24];
let pult: CanvasRenderingContext2D | null = null; // gelesen wird nur auf diesem einen Blatt, denn woraus man Punkte gelesen hat, das zeichnet der Browser später langsamer
export function beruhige(b: HTMLCanvasElement, stufe: 0 | 1 | 2): HTMLCanvasElement {
  if (!stufe) return b; const l = b.width, h = b.height, c = leinwand(l, h); pult ??= leinwand(8, 8).getContext('2d', { willReadFrequently: true })!; pult.canvas.width = l; pult.canvas.height = h; pult.drawImage(b, 0, 0);
  const d = pult.getImageData(0, 0, l, h), p = d.data, m = [0, 0, 0]; let n = 0; for (let i = 0; i < p.length; i += 4) if (p[i + 3]! > 100) { n++; for (let k = 0; k < 3; k++) m[k]! += p[i + k]!; } if (!n) { c.getContext('2d')!.drawImage(b, 0, 0); return c; }
  const mitte = m.map((v) => v / n), zu = ZU[stufe]!, grau = GRAU[stufe]!; for (let i = 0; i < p.length; i += 4) { if (!p[i + 3]) continue; const q = p[i]! * 0.3 + p[i + 1]! * 0.59 + p[i + 2]! * 0.11; for (let k = 0; k < 3; k++) { const v = p[i + k]! + (q - p[i + k]!) * grau; p[i + k] = v + (mitte[k]! - v) * zu; } }
  c.getContext('2d')!.putImageData(d, 0, 0); return c;
}
const matte = new WeakMap<HTMLCanvasElement, HTMLCanvasElement[]>();
/** Dasselbe, gemerkt je Bild */
export function mattbild(b: HTMLCanvasElement, stufe: 0 | 1 | 2): HTMLCanvasElement { if (!stufe) return b; let l = matte.get(b); if (!l) matte.set(b, (l = [])); return (l[stufe] ??= beruhige(b, stufe)); }
