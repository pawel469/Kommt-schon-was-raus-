// Bodengüte und Fruchtfolge. Korn laugt den Acker aus, Klee und Mist machen ihn wieder fruchtbar.
import { GRAS, FLACH } from './karte.ts';
import type { Karte } from './karte.ts';
import type { Gebaeude } from './typen.ts';
import type { Welt } from './welt.ts';

export const KLEE = 5, KLEEBLUETE = 6; // Werte in welt.feld nach den vier Kornstufen
export const ZEHREN = 7, KLEEGEWINN = 18, MISTGEWINN = 3, KARG = 8;
export const ANBAU = ['Fruchtwechsel', 'Nur Korn', 'Nur Klee'] as const;
const KLEE_UNTER = 45; // Fruchtwechsel: unter dieser Güte kommt Klee aufs Feld
const RUHEGUETE = 50; // so weit erholt sich brachliegendes Land von allein

/** Güte 0..100 je Feld: weiche Flecken, am Wasser fetter, in der Höhe karger. Hängt nur an der Karte */
export function bodenguete(k: Karte, saat: number): Uint8Array {
  const { b, h } = k, aus = new Uint8Array(b * h), g = 9;
  const zahl = (x: number, y: number): number => { let q = Math.imul(x * 374761 + y * 668265 + saat * 2147, 1274126177); q ^= q >>> 13; q = Math.imul(q, 1103515245); return ((q ^ (q >>> 16)) >>> 0) / 4294967296; };
  for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) {
    const i = y * b + x;
    if (k.boden[i] !== GRAS) continue;
    const gx = Math.floor(x / g), gy = Math.floor(y / g), s = (t: number): number => t * t * (3 - 2 * t), u = s(x / g - gx), v = s(y / g - gy);
    const fleck = (zahl(gx, gy) * (1 - u) + zahl(gx + 1, gy) * u) * (1 - v) + (zahl(gx, gy + 1) * (1 - u) + zahl(gx + 1, gy + 1) * u) * v;
    let nass = 0;
    for (const [dx, dy] of [[3, 0], [-3, 0], [0, 3], [0, -3], [5, 5], [-5, 5], [5, -5], [-5, -5]] as const) {
      const p = x + dx, q = y + dy;
      if (p >= 0 && q >= 0 && p < b && q < h && k.boden[q * b + p]! <= FLACH) nass++;
    }
    aus[i] = Math.max(22, Math.min(95, Math.round(32 + fleck * 56 + Math.min(4, nass) * 4 - Math.max(0, k.hoehe[i]! - 2.5) * 6)));
  }
  return aus;
}
export const gueteName = (n: number): string => (n < 35 ? 'karg' : n < 55 ? 'mittel' : n < 75 ? 'gut' : 'fett');

const aendere = (w: Welt, k: number, n: number): void => { w.guete[k] = Math.max(KARG, Math.min(100, w.guete[k]! + n)); };

/** Was der Bauer auf ein leeres Feld sät */
export function saatgut(w: Welt, g: Gebaeude, k: number): number {
  const a = g.anbau ?? 0;
  return a === 2 || (a === 0 && w.guete[k]! < KLEE_UNTER) ? KLEE : 1;
}
/** Ernte: karger Boden bringt manchmal nichts, fetter manchmal doppelt. Im Mittel 0,65 + Güte/100 */
export function ernte(w: Welt, k: number): number {
  const n = Math.floor(0.65 + w.guete[k]! / 100 + w.zufall.naechste());
  aendere(w, k, -ZEHREN);
  return n;
}
/** Klee wächst, blüht und wird dann untergepflügt. Gibt den neuen Feldwert zurück */
export function wachseKlee(w: Welt, k: number): number {
  if (w.feld[k] === KLEE) return KLEEBLUETE;
  aendere(w, k, KLEEGEWINN);
  return 0;
}
export function erhole(w: Welt, k: number): void { if (w.boden[k] === GRAS && w.guete[k]! < RUHEGUETE) w.guete[k]!++; }

/** Mist vom Schweinehof landet auf den Feldern ringsum */
export function duenge(w: Welt, g: Gebaeude): void {
  for (let dy = -8; dy <= 8; dy++) for (let dx = -8; dx <= 8; dx++) {
    if (dx * dx + dy * dy > 64 || !w.drin(g.tx + dx, g.ty + dy)) continue;
    const k = w.i(g.tx + dx, g.ty + dy);
    if (w.feld[k]! > 0 && w.land[k] === g.v) aendere(w, k, MISTGEWINN);
  }
}
/** Mittlere Güte des Graslands rund um einen Punkt */
export function gueteUm(w: Welt, x: number, y: number, r = 6): number {
  let s = 0, n = 0;
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    if (dx * dx + dy * dy > r * r || !w.drin(x + dx, y + dy)) continue;
    const k = w.i(x + dx, y + dy);
    if (w.boden[k] === GRAS && !w.gebAuf[k]) { s += w.guete[k]!; n++; }
  }
  return n ? Math.round(s / n) : 0;
}
