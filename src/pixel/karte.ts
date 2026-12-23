// Die Insel: 9 × 9 Landstücke zu je 10 × 10 Feldern, bei gleicher Saat immer gleich
export const STK = 10, REIHE = 9, B = STK * REIHE, MITTE = 40; // Landstück 40 liegt in der Mitte
export const TIEF = 0, FLACH = 1, SAND = 2, GRAS = 3, BERG = 4;
export const EICHE = 1, TANNE = 2, FELS = 3, BUSCH = 4, ADER = 5, BLUME = 6;
export interface Karte { boden: Uint8Array; natur: Uint8Array; fund: Uint8Array } // fund je Landstück: 0 nichts, 1 Truhe, 2 Dorf, 3 Wache

export function zufall(a: number, b = 0, c = 0): number {
  let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x7f4a7c15, 0xc2b2ae35) ^ Math.imul(c + 0x165667b1, 0x27d4eb2f);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d); h = Math.imul(h ^ (h >>> 12), 0x297a2d39); return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}
/** Weiches Rauschen 0..1 */
export function rausch(x: number, y: number, saat: number): number {
  const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v);
  const p = zufall(a, b, saat), q = zufall(a + 1, b, saat), r = zufall(a, b + 1, saat), w = zufall(a + 1, b + 1, saat);
  return (p + (q - p) * s) * (1 - t) + (r + (w - r) * s) * t;
}
export const stueckVon = (x: number, y: number): number => ((y / STK) | 0) * REIHE + ((x / STK) | 0);
export const ringVon = (p: number): number => Math.max(Math.abs((p % REIHE) - 4), Math.abs(((p / REIHE) | 0) - 4));
export const nachbarn = (p: number): number[] => { const x = p % REIHE, y = (p / REIHE) | 0, l: number[] = []; if (x) l.push(p - 1); if (x < REIHE - 1) l.push(p + 1); if (y) l.push(p - REIHE); if (y < REIHE - 1) l.push(p + REIHE); return l; };

export function baueKarte(saat: number): Karte {
  const boden = new Uint8Array(B * B), natur = new Uint8Array(B * B), fund = new Uint8Array(REIHE * REIHE);
  // Rings um die Mitte liegt immer alles Nötige: Wald, Berg, Wasser und Wiese, nur die Richtung wechselt
  const dreh = (zufall(saat, 1) * 4) | 0, kern = (x: number, y: number, r: number): number => { const w = (r + dreh) * Math.PI / 2, mx = 44.5 + Math.cos(w) * 11, my = 44.5 + Math.sin(w) * 11; return Math.max(0, 1 - Math.hypot(x - mx, y - my) / 7.5); };
  for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) {
    const k = y * B + x, m = Math.hypot(x - 44.5, y - 44.5);
    const rand = m / 45 + (rausch(x / 11, y / 11, saat + 5) - 0.5) * 0.42;
    const nass = rausch(x / 10, y / 10, saat + 11) * 0.7 + rausch(x / 4, y / 4, saat + 12) * 0.3 + kern(x, y, 0) * 0.75 - (m < 8 ? 1 : 0) - kern(x, y, 1) - kern(x, y, 2);
    const berg = rausch(x / 11, y / 11, saat + 21) * 0.7 + rausch(x / 4, y / 4, saat + 22) * 0.3 + kern(x, y, 1) * 0.7 - (m < 8 ? 1 : 0) - kern(x, y, 0);
    let b = GRAS;
    if (rand > 0.98) b = TIEF; else if (rand > 0.91) b = FLACH; else if (rand > 0.86) b = SAND;
    else if (nass > 0.8) b = TIEF; else if (nass > 0.73) b = FLACH; else if (nass > 0.695) b = SAND;
    else if (berg > 0.665) b = BERG;
    boden[k] = b;
    const z = zufall(x, y, saat + 31), wald = rausch(x / 7, y / 7, saat + 41) + kern(x, y, 2) * 0.6;
    if (b === GRAS && m > 4.5) {
      if (wald > 0.6 ? z < 0.62 : wald > 0.48 ? z < 0.18 : z < 0.035) natur[k] = rausch(x / 9, y / 9, saat + 51) > 0.52 ? TANNE : EICHE;
      else if (z > 0.975) natur[k] = FELS; else if (z > 0.95) natur[k] = BUSCH; else if (z > 0.9) natur[k] = BLUME;
      else if (z > 0.8 && rausch(x / 6, y / 6, saat + 61) > 0.7) natur[k] = FELS;
    } else if (b === BERG) { if (z < 0.13) natur[k] = ADER; else if (z < 0.24) natur[k] = FELS; }
  }
  // Startstück: ein Hain links, ein paar Felsen rechts, damit die ersten Klicks gelingen
  for (const [x, y, a] of [[40, 41, 1], [41, 40, 2], [40, 43, 1], [41, 42, 1], [40, 46, 2], [41, 48, 1], [43, 40, 1], [49, 41, 3], [48, 40, 3], [49, 43, 3], [48, 49, 4], [40, 49, 1], [45, 49, 6], [49, 47, 6]] as const) { boden[y * B + x] = GRAS; natur[y * B + x] = a; }
  for (let p = 0; p < fund.length; p++) { const r = ringVon(p), z = zufall(p, 77, saat); if (r === 1) fund[p] = z < 0.4 ? 1 : 0; else if (r > 1) fund[p] = z < 0.26 ? 1 : z < 0.38 ? 2 : z < 0.38 + 0.1 * r ? 3 : 0; }
  return { boden, natur, fund };
}
