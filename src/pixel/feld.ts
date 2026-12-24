// Schneller Maler ohne Leinwand: malt in einen Zahlenspeicher und legt das Ergebnis erst am Ende auf ein Bild. So kosten auch Häuser aus vielen Lagen wenig
import { mische } from './baustil.ts';
import { zufall } from './karte.ts';
import { Maler, leinwand } from './maler.ts';

const DICHT = 200, farben = new Map<string, number>();
/** Farbe als Zahl in der Reihenfolge des Bildspeichers: Deckkraft, Blau, Grün, Rot */
const zahl = (f: string): number => { let n = farben.get(f); if (n === undefined) { const q = f.length === 4 ? '#' + f[1] + f[1] + f[2] + f[2] + f[3] + f[3] : f, a = q.length > 7 ? parseInt(q.slice(7, 9), 16) : 255; n = ((a << 24) | (parseInt(q.slice(5, 7), 16) << 16) | (parseInt(q.slice(3, 5), 16) << 8) | parseInt(q.slice(1, 3), 16)) >>> 0; farben.set(f, n); } return n; };

export class Feld extends Maler {
  d: Uint32Array; oy: number;
  /** oy schiebt alles nach unten: y = 0 liegt oy Punkte unter dem oberen Bildrand */
  constructor(b: number, h: number, oy = 0) { super(b, h, true); this.d = new Uint32Array(b * h); this.oy = oy; }
  private setze(i: number, n: number): void {
    const a = n >>> 24; if (a === 255) { this.d[i] = n; return; } const u = this.d[i]!, ua = u >>> 24, o = a + ua * (1 - a / 255); if (!o) return;
    const k = (s: number): number => Math.round((((n >>> s) & 255) * a + ((u >>> s) & 255) * ua * (1 - a / 255)) / o); this.d[i] = ((Math.round(o) << 24) | (k(16) << 16) | (k(8) << 8) | k(0)) >>> 0;
  }
  override p(x: number, y: number, f: string): this { x = Math.floor(x); y = Math.floor(y) + this.oy; if (x >= 0 && y >= 0 && x < this.b && y < this.h) this.setze(y * this.b + x, zahl(f)); return this; }
  override r(x: number, y: number, b: number, h: number, f: string): this { x = Math.floor(x); y = Math.floor(y) + this.oy; const n = zahl(f), xe = Math.min(this.b, x + (b | 0)), ye = Math.min(this.h, y + (h | 0)); for (let j = Math.max(0, y); j < ye; j++) for (let i = Math.max(0, x); i < xe; i++) this.setze(j * this.b + i, n); return this; }
  /** Strich von Punkt zu Punkt, dick Punkte breit */
  linie(x0: number, y0: number, x1: number, y1: number, f: string, dick = 1): this { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) this.r(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), dick, dick, f); return this; }
  override rand(f = '#2a1b26'): this {
    const { b, h, d } = this, n = zahl(f), neu: number[] = [], voll = (i: number): boolean => d[i]! >>> 24 > DICHT;
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < b; x++, i++) if (!voll(i) && ((x > 0 && voll(i - 1)) || (x < b - 1 && voll(i + 1)) || (y > 0 && voll(i - b)) || (y < h - 1 && voll(i + b)))) neu.push(i);
    for (const i of neu) d[i] = n; for (let i = 0; i < b * h; i += b) { if (voll(i)) d[i] = n; if (voll(i + b - 1)) d[i + b - 1] = n; } return this; // auch der Bildrand schließt sauber ab
  }
  /** Eine Lage für sich malen, mit dunklem Rand umgeben und auflegen: So hebt sich Vorderes von Hinterem ab */
  lage(f: (m: Feld) => void, rand = '#3a2530'): this { const m = new Feld(this.b, this.h, this.oy); f(m); m.rand(rand); for (let i = 0; i < m.d.length; i++) if (m.d[i]) this.setze(i, m.d[i]!); return this; }
  /** Schatten, der nach rechts auf den Boden fällt, unter allem Gemalten ab Zeile von */
  schatten(boden: Feld, von: number): this { const { b, h, d } = this, n = zahl('#1a203050'); for (let y = von + this.oy; y < h; y++) for (let x = 0; x < b; x++) { const i = y * b + x; if (d[i]! >>> 24 > DICHT) continue; if ((x > 1 && y > 0 && d[i - b - 2]! >>> 24 > DICHT) || (x > 2 && d[i - 3]! >>> 24 > DICHT) || (y > 1 && d[i - 2 * b]! >>> 24 > DICHT)) boden.setze(i, n); } return this; }
  /** Links und rechts vertauschen */
  spiegle(): this { for (let y = 0; y < this.h; y++) this.d.subarray(y * this.b, (y + 1) * this.b).reverse(); return this; }
  bild(): HTMLCanvasElement { const c = leinwand(this.b, this.h), g = c.getContext('2d')!, q = g.createImageData(this.b, this.h); new Uint32Array(q.data.buffer).set(this.d); g.putImageData(q, 0, 0); return c; }
  /** Unterlage unter das Gemalte schieben */
  unter(u: Feld): this { const o = this.d.slice(); this.d.set(u.d); for (let i = 0; i < o.length; i++) if (o[i]) this.setze(i, o[i]!); return this; }
}
/** Trampelpfad: ein ausgefranster, halb durchsichtiger Fleck, dunkler in der Mitte. weg 0 Erde, 1 Kies, 2 Pflaster */
export function trampelpfad(m: Feld, mx: number, my: number, rx: number, ry: number, weg: number, winter: boolean, f?: string): void {
  const erde = f ?? (winter ? '#8f8590' : '#8a5c30'), stein = winter ? '#d5dfea' : '#c8bda8';
  for (let y = Math.floor(my - ry); y <= my + ry; y++) for (let x = Math.floor(mx - rx); x <= mx + rx; x++) {
    const u = (x + 0.5 - mx) / rx, v = (y + 0.5 - my) / ry, q = u * u + v * v + (zufall(x, y, 77) - 0.5) * 0.5; if (q > 1) continue; const fest = q < 0.6, z = zufall(x, y, 78);
    const st = weg === 2 ? (y % 3 !== 2 && (x + (y % 6 < 3 ? 0 : 2)) % 4 !== 3) : weg === 1 && z > 0.6; m.p(x, y, (st ? mische(stein, erde, z * 0.3) : erde) + (fest ? 'a0' : '58'));
  }
}
