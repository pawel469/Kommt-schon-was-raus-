// Der verwackelte Rand zwischen den Bodenarten, einmal für alle: Boden und Wege müssen dieselbe Kante sehen
import { B, TIEF, rausch } from './karte.ts';

/** Netze der Verwacklung: Maschenweite, Nummer der Saat, Weite in Pixeln. Zusammen bleibt jede Kante unter einem Feld */
export const RAND = [[27, 31, 32, 8], [12, 1, 2, 14], [4, 3, 4, 4]] as const;
/** Bodenart, die an einem Weltpixel zu sehen ist, bis auf einzelne geglättete Pixel. Für wenige Punkte; ganze Kacheln rechnen mit Tabellen */
export function bodenbei(boden: Uint8Array, x: number, y: number, saat: number): number {
  let u = x, v = y; for (const [m, a, b, w] of RAND) { u += (rausch(x / m, y / m, saat + a) - 0.5) * w; v += (rausch(x / m, y / m, saat + b) - 0.5) * w; }
  const p = Math.floor(u / 16), q = Math.floor(v / 16); return p < 0 || q < 0 || p >= B || q >= B ? TIEF : boden[q * B + p]!;
}
