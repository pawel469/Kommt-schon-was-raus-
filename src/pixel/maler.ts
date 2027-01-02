// Der kleine Maler, mit dem alle Pixelbilder entstehen, und zwei Helfer für Farbe und Leinwand
import { zufall } from './karte.ts';

export const RAND = '#2a1b26';
export const leinwand = (b: number, h: number): HTMLCanvasElement => { const c = document.createElement('canvas'); c.width = b; c.height = h; return c; };
/** Bildspeicher mit Obergrenze für Bilder in sehr vielen Spielarten: Sind halb Bilder neu dazugekommen, fällt weg, was seit dem letzten Mal niemand gebraucht hat. So wächst er auch über Stunden nicht weiter, und was zu sehen ist, bleibt */
export const vorrat = (halb: number): ((k: string, f: () => HTMLCanvasElement) => HTMLCanvasElement) => { let jung = new Map<string, HTMLCanvasElement>(), alt = jung; return (k, f) => { let c = jung.get(k); if (c) return c; c = alt.get(k) ?? f(); if (jung.size >= halb) { alt = jung; jung = new Map(); } jung.set(k, c); return c; }; };
export const hex = (f: string): [number, number, number] => [parseInt(f.slice(1, 3), 16), parseInt(f.slice(3, 5), 16), parseInt(f.slice(5, 7), 16)];
export const ton = (f: string, k: number): string => '#' + hex(f).map((v) => Math.max(0, Math.min(255, Math.round(k > 1 ? v + (255 - v) * (k - 1) : v * k))).toString(16).padStart(2, '0')).join('');

/** Kleiner Maler auf einer Pixelfläche */
export class Maler {
  c: HTMLCanvasElement; g: CanvasRenderingContext2D; b: number; h: number;
  constructor(b: number, h: number, ohne = false) { this.b = b; this.h = h; if (ohne) { this.c = this.g = null!; return; } this.c = leinwand(b, h); this.g = this.c.getContext('2d', { willReadFrequently: true })!; }
  p(x: number, y: number, f: string): this { this.g.fillStyle = f; this.g.fillRect(x | 0, y | 0, 1, 1); return this; }
  r(x: number, y: number, b: number, h: number, f: string): this { this.g.fillStyle = f; this.g.fillRect(x | 0, y | 0, b | 0, h | 0); return this; }
  /** Kreis oder Ei, beleuchtet von links oben, mit den drei Tönen f[0] hell, f[1] mittel, f[2] dunkel */
  ball(mx: number, my: number, rx: number, ry: number, f: readonly string[], korn = 0, saat = 0): this {
    for (let y = Math.floor(my - ry); y <= my + ry; y++) for (let x = Math.floor(mx - rx); x <= mx + rx; x++) {
      const u = (x + 0.5 - mx) / rx, v = (y + 0.5 - my) / ry; if (u * u + v * v > 1) continue;
      const l = -u * 0.55 - v * 0.8 + (zufall(x, y, saat) - 0.5) * korn; this.p(x, y, l > 0.35 ? f[0]! : l > -0.3 ? f[1]! : f[2]!);
    }
    return this;
  }
  /** Dunkler Rand um alles Gemalte */
  rand(f = RAND): this {
    const d = this.g.getImageData(0, 0, this.b, this.h), voll = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < this.b && y < this.h && d.data[(y * this.b + x) * 4 + 3]! > 100;
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.b; x++) if (!voll(x, y) && (voll(x - 1, y) || voll(x + 1, y) || voll(x, y - 1) || voll(x, y + 1))) this.p(x, y, f);
    return this;
  }
  /** Was bis an den Bildrand reicht, bekommt dort die dunkle Linie, statt offen abgeschnitten zu enden. Nach rand() aufrufen */
  zu(f = RAND): this {
    const d = this.g.getImageData(0, 0, this.b, this.h).data, k = (x: number, y: number): void => { if (d[(y * this.b + x) * 4 + 3]! > 100) this.p(x, y, f); };
    for (let x = 0; x < this.b; x++) { k(x, 0); k(x, this.h - 1); } for (let y = 0; y < this.h; y++) { k(0, y); k(this.b - 1, y); } return this;
  }
  /** Dasselbe Bild mit einem freien Punkt links, rechts und oben, damit der dunkle Rand überall Platz hat; die Mitte und der Fuß bleiben, wo sie waren */
  luft(): Maler { const n = new Maler(this.b + 2, this.h + 1); n.g.drawImage(this.c, 1, 1); return n; }
  karte(x: number, y: number, z: readonly string[], f: Record<string, string>): this { z.forEach((q, j) => [...q].forEach((c, i) => { if (f[c]) this.p(x + i, y + j, f[c]!); })); return this; }
}
/** Wie ton, aber in 32 Stufen gerundet und gemerkt: für Flächen, die Punkt für Punkt getönt werden */
const getoent = new Map<string, string[]>();
export const toene = (f: string, k: number): string => { let l = getoent.get(f); if (!l) getoent.set(f, (l = [])); const i = Math.round(k * 32); return (l[i] ??= ton(f, i / 32)); };
