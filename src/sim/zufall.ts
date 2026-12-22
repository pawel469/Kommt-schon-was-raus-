// Reproduzierbarer Zufall (mulberry32). Der Zustand gehört zur Welt und wird mitgespeichert.
export class Zufall {
  s: number;
  constructor(saat: number) { this.s = saat >>> 0; }
  naechste(): number {
    this.s = (this.s + 0x6d2b79f5) >>> 0;
    let t = this.s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  ganz(n: number): number { return Math.floor(this.naechste() * n); }
  zwischen(a: number, b: number): number { return a + (b - a) * this.naechste(); }
}

// Glattes Wertrauschen mit Oktaven, 0..1
export function rauschen(saat: number): (x: number, y: number, okt?: number) => number {
  const h = (x: number, y: number): number => {
    let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(saat, 1274126177);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  };
  const einzel = (x: number, y: number): number => {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h(xi, yi) + (h(xi + 1, yi) - h(xi, yi)) * u;
    const b = h(xi, yi + 1) + (h(xi + 1, yi + 1) - h(xi, yi + 1)) * u;
    return a + (b - a) * v;
  };
  return (x, y, okt = 4) => {
    let s = 0, a = 0.5, n = 0;
    for (let i = 0; i < okt; i++) { s += a * einzel(x, y); n += a; x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; a *= 0.5; }
    return s / n;
  };
}
