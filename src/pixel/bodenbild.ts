// Was auf dem Boden liegt und wie Landstücke aneinanderstoßen: Gräser, Pilze, Schilf, Seerosen, der Rand des fremden Landes und die Wolkendecke
import { Maler, leinwand } from './bilder.ts';
import type { Zeit } from './bilder.ts';
import { B, BERG, BLUME, EICHE, FLACH, GRAS, SAND, STK, TANNE, TIEF, zufall } from './karte.ts';
import type { Karte } from './karte.ts';
import { FERNTON } from './naturbild.ts';
import { wiese } from './bodenfund.ts';

const F = 16, CP = STK * F, merk = new Map<string, HTMLCanvasElement>(), merke = (k: string, f: () => HTMLCanvasElement): HTMLCanvasElement => { let c = merk.get(k); if (!c) merk.set(k, (c = f())); return c; };
type R = (x: number, y: number, b: number, h: number, f: string) => void;
/** Sechs Blumenarten: Stern, Tulpe, Mohn, Glöckchen, Polster, Margerite */
function blume(r: R, x: number, y: number, art: number, f: string, k: string, halm: string): void {
  if (art === 0) { r(x - 1, y, 3, 1, f!); r(x, y - 1, 1, 3, f!); r(x, y, 1, 1, k!); } else if (art === 1) { r(x, y, 1, 3, halm); r(x - 1, y - 2, 3, 2, f!); r(x, y - 2, 1, 1, k!); } else if (art === 2) { r(x, y, 1, 3, halm); r(x - 1, y - 2, 3, 3, f!); r(x, y - 1, 1, 1, k!); }
  else if (art === 3) { r(x, y - 3, 1, 6, halm); r(x + 1, y - 3, 1, 2, f!); r(x - 1, y - 1, 1, 2, f!); r(x + 1, y + 1, 1, 1, f!); } else if (art === 4) { r(x - 1, y, 1, 1, f!); r(x + 1, y + 1, 1, 1, f!); r(x, y - 1, 1, 1, f!); } else { r(x - 1, y - 1, 3, 3, f!); r(x, y, 1, 1, k!); r(x, y + 2, 1, 1, halm); }
}
const seen = new WeakMap<Karte, Uint8Array>();
/** Stehendes Süßwasser: Gewässer unter 90 Feldern, die nicht an den Kartenrand reichen. Nur dort schwimmen Seerosen */
function teiche(k: Karte): Uint8Array {
  let t = seen.get(k); if (t) return t; seen.set(k, (t = new Uint8Array(B * B))); const schon = new Uint8Array(B * B);
  for (let s = 0; s < B * B; s++) { if (schon[s] || k.boden[s]! > FLACH) continue; const l = [s]; let meer = false; schon[s] = 1; for (let i = 0; i < l.length; i++) { const q = l[i]!, x = q % B, y = (q / B) | 0; if (!x || !y || x === B - 1 || y === B - 1) { meer = true; } for (const n of [x ? q - 1 : q, x < B - 1 ? q + 1 : q, y ? q - B : q, y < B - 1 ? q + B : q]) if (!schon[n] && k.boden[n]! <= FLACH) { schon[n] = 1; l.push(n); } } if (!meer && l.length < 90) for (const q of l) t[q] = 1; }
  return t;
}
/** Kleinkram je Feld, einmal in die Bodenkachel gemalt. at sagt, welcher Boden an einem Weltpixel wirklich zu sehen ist */
export function* streue(g: CanvasRenderingContext2D, k: Karte, ox: number, oy: number, saat: number, voll: Uint8Array, zeit: Zeit, insel: string, hell: string, dunkel: string, winter: boolean, fels: readonly string[], at: (x: number, y: number) => number): Generator<void, void> {
  const r: R = (x, y, b, h, f) => { g.fillStyle = f; g.fillRect(x - ox, y - oy, b, h); }, fremd = insel === 'feuer' || insel === 'grotte', X = ox / F, Y = oy / F, bei = (x: number, y: number): number => (x < 0 || y < 0 || x >= B || y >= B ? -1 : y * B + x);
  const teich = teiche(k); for (let y = Y - 1; y <= Y + STK; y++) { yield; for (let x = X - 1; x <= X + STK; x++) { // ein Feld über den Rand hinaus, damit nichts an der Kachelkante abreißt
    const i = bei(x, y); if (i < 0 || voll[i]) continue; const b = k.boden[i]!, n = k.natur[i]!, z = (q: number): number => zufall(x, y, saat + 500 + q), w = z(0), px = x * F + 4 + ((z(1) * 8) | 0), py = y * F + 5 + ((z(2) * 8) | 0), v = (z(3) * 4) | 0;
    if (at(px, py) !== b) continue; let nah = 0, land = 0, wasser = 0; for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) { const j = bei(x + p, y + q); if (j < 0) continue; if (k.natur[j] === EICHE || k.natur[j] === TANNE) nah++; if (k.boden[j]! > FLACH) land++; else wasser++; }
    if ((n === BLUME || (!n && b === GRAS && land === 9)) && b !== BERG && !winter && Math.hypot(x - 45, y - 45) > (n ? 0 : 5)) { const q = wiese(insel, x, y, saat, n === BLUME); if (q) { const zahl = zeit === 2 ? Math.ceil(q.zahl / 2) : q.zahl; for (let i = 0; i < zahl; i++) { const [art, f, m] = i % 5 === 4 ? q.b2 : q.b; blume(r, x * F + 1 + ((zufall(x, y, i + 40) * 14) | 0), y * F + 3 + ((zufall(x, y, i + 50) * 12) | 0), art, f, m, dunkel); } continue; } }
    if (b === GRAS && winter) { if (w < 0.05) { r(px - 3, py, 7, 1, '#ffffff'); r(px - 2, py - 1, 4, 1, '#ffffff'); r(px - 3, py + 1, 7, 1, '#b8cadd'); } else if (w < 0.09 && !n) { for (let q = 0; q < 3; q++) { r(px - 4 + q * 4, py - q, 1, 2, '#b8cadd'); r(px - 2 + q * 4, py + 1 - q, 1, 2, '#b8cadd'); } } else if (w < 0.13) { r(px, py - 3, 1, 4, '#8a7464'); r(px + 1, py - 4, 1, 2, '#8a7464'); r(px - 1, py - 2, 1, 1, '#8a7464'); } continue; }
    if (b === GRAS) {
      if (wasser && !fremd && w < 0.4) { for (let q = 0; q < 3 + v; q++) { const u = px - 4 + q * 2, h = 5 + ((zufall(u, y, 61) * 5) | 0); r(u, py - h, 1, h + 1, q % 2 ? dunkel : hell); if (q % 3 === 1) { r(u - 0, py - h - 2, 1, 4, '#7a4c30'); } } continue; }
      if (n) { if (nah > 3 && !fremd && w < 0.3) { r(px - 1, py, 3, 1, zeit === 2 ? '#e0852c' : dunkel); r(px + 3, py + 2, 2, 1, zeit === 2 ? '#c9502f' : dunkel); } continue; }
      if (nah && !fremd && w < 0.16) { // Waldboden
        if (v === 0) { r(px, py - 1, 2, 2, '#f4e4cc'); r(px - 1, py - 3, 4, 2, '#d8432f'); r(px, py - 3, 1, 1, '#ffffff'); r(px + 5, py, 1, 1, '#f4e4cc'); r(px + 4, py - 1, 3, 1, '#d8432f'); } else if (v === 1) { r(px, py - 1, 1, 2, '#e8d0a8'); r(px - 1, py - 2, 3, 1, '#b07a4a'); r(px + 3, py, 1, 1, '#e8d0a8'); r(px + 2, py - 1, 3, 1, '#c98d52'); }
        else if (v === 2) { r(px - 5, py - 2, 11, 1, '#a5703f'); r(px - 5, py - 1, 11, 2, '#7a4c2c'); r(px - 5, py + 1, 11, 1, '#4f2f22'); r(px + 6, py - 2, 2, 3, '#e6bd7c'); r(px + 6, py - 1, 1, 1, '#b98349'); r(px - 3, py - 2, 4, 1, '#7fae4a'); r(px - 6, py - 1, 1, 2, '#4f2f22'); }
        else for (let q = -2; q <= 2; q++) { r(px + q * 2, py - 3 + Math.abs(q), 1, 3, q % 2 ? dunkel : hell); r(px + q, py, 1, 1, dunkel); } // Farn
      } else if (w < 0.07) { for (let q = 0; q < 4; q++) { const h = 3 + ((zufall(px, q, 62) * 4) | 0); r(px - 3 + q * 2, py - h, 1, h, q % 2 ? hell : dunkel); } r(px - 3, py, 7, 1, dunkel); }
      else if (w < 0.1) { r(px, py, 3, 2, '#a9a5a2'); r(px, py, 2, 1, '#dcd8cc'); r(px + 4, py + 2, 2, 1, '#8f8b8c'); r(px, py + 2, 3, 1, dunkel); } else if (w < 0.135 && !fremd) { for (let q = 0; q < 5; q++) r(px - 3 + ((zufall(px, q, 63) * 8) | 0), py - 2 + ((zufall(py, q, 64) * 5) | 0), 2, 1, q % 2 ? hell : dunkel); if (v < 2) r(px, py - 1, 1, 1, '#ffffff'); }
    } else if (b === SAND) {
      if (winter || n || insel === 'feuer') continue; if (wasser && !fremd && w < 0.16) { for (let q = 0; q < 3 + v; q++) { const u = px - 3 + q * 2, h = 5 + ((zufall(u, y, 61) * 6) | 0); r(u, py - h, 1, h + 1, q % 2 ? '#6f9a3e' : '#a8c25a'); if (q % 2) r(u, py - h - 2, 1, 4, '#7a4c30'); } }
      else if (w < 0.2 && w > 0.16) { r(px, py, 3, 2, v % 2 ? '#ffd8e0' : '#fff6e8'); r(px + 1, py - 1, 1, 1, '#ffffff'); r(px, py + 2, 3, 1, '#c9a566'); } else if (w < 0.23 && w > 0.2 && wasser) { r(px - 4, py, 9, 1, '#d8c0a0'); r(px - 4, py + 1, 9, 1, '#a08468'); r(px + 2, py - 2, 1, 2, '#d8c0a0'); }
      else if (w < 0.25 && w > 0.23 && wasser && !fremd) { r(px, py - 1, 1, 4, '#ff8a5a'); r(px - 1, py, 3, 1, '#ff8a5a'); r(px - 2, py + 1, 1, 1, '#e06a40'); r(px + 2, py + 1, 1, 1, '#e06a40'); } else if (w > 0.94) { for (let q = 0; q < 4; q++) { const h = 3 + ((zufall(px, q, 62) * 4) | 0); r(px - 3 + q * 2, py - h, 1, h, q % 2 ? '#c8c878' : '#8f9a4c'); } r(px - 3, py, 7, 1, '#c9a566'); } else if (w > 0.9) { r(px, py, 3, 2, '#b8b0a8'); r(px, py, 2, 1, '#e4e0d8'); r(px, py + 2, 3, 1, '#a88c58'); }
    } else if (b === BERG) { // in den Farben des Felses, damit nichts wie Konfetti aussieht
      if (n) continue; const [, d1, d2, , h1, h2, h3] = fels as string[]; if (w < 0.035) { r(px, py, 1, 2, d1!); r(px + 1, py + 2, 1, 2, d1!); r(px + 2, py + 3, 3, 1, d1!); r(px + 1, py, 1, 2, h1!); } else if (w < 0.09) { r(px, py, 3, 2, h2!); r(px, py, 2, 1, h1!); r(px, py + 2, 3, 1, d2!); r(px + 5, py - 2, 2, 1, h2!); r(px + 5, py - 1, 2, 1, d2!); }
      else if (w < 0.12 && !winter && !fremd) { r(px - 2, py, 6, 1, '#8f9c70'); r(px - 1, py - 1, 3, 1, '#a4b080'); r(px, py + 1, 5, 1, '#7c8a64'); } else if (w < 0.128) { r(px - 3, py - 1, 6, 2, h3!); r(px - 2, py - 3, 4, 2, h2!); r(px - 1, py - 5, 2, 2, h1!); r(px - 3, py + 1, 6, 1, d1!); } // Steinmännchen
    } else if (!winter && b >= TIEF && insel !== 'feuer') { const seicht = b === FLACH && land > 1 && at(px - 5, py - 3) <= FLACH && at(px + 5, py + 4) <= FLACH && at(px + 5, py - 3) <= FLACH && at(px - 5, py + 4) <= FLACH, moor = insel === 'moor';
      if (seicht && (moor || teich[i]) && w < (moor ? 0.45 : 0.3)) { for (const [u, q, m] of ([[-4, 0, 5], [2, 2, 4], [1, -3, 5]] as const).slice(0, 1 + (v % 3))) { r(px + u, py + q, m, 2, '#4f9f4a'); r(px + u + 1, py + q - 1, m - 2, 1, '#8fd060'); r(px + u + 1, py + q + 2, m - 2, 1, '#2a6a6a'); r(px + u + (m >> 1), py + q, 1, 1, '#2f7a40'); } if (v !== 1) { r(px - 3, py - 2, 3, 2, v ? '#ffc4dc' : '#ffffff'); r(px - 2, py - 2, 1, 1, '#ffe05a'); } }
      else if (seicht && w > 0.93) { r(px - 2, py - 1, 6, 3, '#8a868c'); r(px - 1, py - 2, 4, 2, '#c4c0bc'); r(px - 3, py + 2, 8, 1, '#c4f4fa'); } }
  } }
}

/** Der Schatten über fremdem Land als Schablone. An den Seiten zu eigenem Land (Bits: oben, rechts, unten, links) franst er aus */
export const fernrand = (seiten: number): HTMLCanvasElement => merke('fern' + seiten, () => {
  const c = leinwand(CP, CP), g = c.getContext('2d')!; g.fillStyle = FERNTON; g.fillRect(0, 0, CP, CP);
  const tiefe = (q: number, i: number): number => 2 + zufall((i / 9) | 0, q, 95) * 4 + zufall((i / 3) | 0, q, 96) * 3; // wie weit die Sonne hineinreicht
  for (let q = 0; q < 4; q++) if (seiten & (1 << q)) for (let i = 0; i < CP; i++) { const t = tiefe(q, i); for (let j = 0; j < t + 3; j++) { if (j > t && (i + j) % 2) continue; const [x, y] = q === 0 ? [i, j] : q === 1 ? [CP - 1 - j, i] : q === 2 ? [i, CP - 1 - j] : [j, i]; g.clearRect(x!, y!, 1, 1); } } return c;
});
/** Wolkenballen in fünf Gestalten; stufe 0 liegt tief in der Decke, 1 am Rand */
export const ballen = (v: number, stufe: number): HTMLCanvasElement => merke('ballen' + v + '.' + stufe, () => {
  const m = new Maler(46, 32), f = stufe ? ['#a9b7d8', '#8d9dc4', '#7787b2'] : ['#8493be', '#7b8ab6', '#7484b0'], b = 11 + zufall(v, 1, 97) * 4; m.ball(12, 19, 9 + zufall(v, 2, 97) * 2, 8, f, 0.12, v).ball(34, 20, 9, 7.5 + zufall(v, 3, 97), f, 0.12, v + 1).ball(23, 15, b, 11 + zufall(v, 4, 97) * 2, f, 0.12, v + 2).ball(20 + zufall(v, 5, 97) * 8, 22, 12, 7, [f[1]!, f[1]!, f[2]!], 0.12, v + 3); return m.c;
});
/** Nahtlose Wolkendecke über unbekanntem Land */
export const wolkendecke = (): HTMLCanvasElement => merke('decke', () => {
  const c = leinwand(CP, CP), g = c.getContext('2d')!; g.fillStyle = '#7484b0'; g.fillRect(0, 0, CP, CP);
  for (let i = 0; i < 34; i++) { const y = Math.round((i / 34) * CP), x = (zufall(i, 1, 98) * CP) | 0, b = ballen(i % 5, 0); for (const v of [-CP, 0, CP]) for (const u of [-CP, 0, CP]) g.drawImage(b, x + u, y + v); } return c;
});
/** Schatten am Fuß, drei Streifen ohne Überschneidung */
export function schattenfleck(g: CanvasRenderingContext2D, x: number, y: number, r: number): void { g.fillRect(x - r + 1, y - 2, r * 2 - 1, 1); g.fillRect(x - r, y - 1, r * 2 + 1, 2); g.fillRect(x - r + 1, y + 1, r * 2 - 1, 1); }
