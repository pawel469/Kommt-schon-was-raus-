// Wegesuche (A*) auf dem Feldraster mit 8 Richtungen, dazu zusammenhängende Zonen für schnelle Erreichbarkeitsfragen.
import type { Welt } from './welt.ts';
import { BERG, FLACH, SAND } from './karte.ts';

const DX = [1, -1, 0, 0, 1, 1, -1, -1], DY = [0, 0, 1, -1, 1, -1, 1, -1];

export class Wege {
  private kosten: Float32Array; private her: Int32Array; private marke: Uint32Array; private zu: Uint32Array;
  private lauf = 0;
  private hk: Float32Array; private hi: Int32Array; private hn = 0;
  zone: Int32Array;
  zonenAlt = true;
  private stapel: Int32Array;
  welt: Welt;
  constructor(welt: Welt) {
    this.welt = welt;
    const n = welt.n;
    this.kosten = new Float32Array(n); this.her = new Int32Array(n);
    this.marke = new Uint32Array(n); this.zu = new Uint32Array(n);
    this.hk = new Float32Array(n * 4); this.hi = new Int32Array(n * 4);
    this.zone = new Int32Array(n); this.stapel = new Int32Array(n);
  }

  /** Kosten, ein Feld zu betreten */
  feldkosten(i: number): number {
    const w = this.welt;
    if (w.strasse[i] === 2) return 0.5; // Pflaster: doppelt so schnell wie Gras
    let k = 1;
    const bo = w.boden[i];
    if (bo === FLACH) k = 1.25; else if (bo === BERG) k = 1.35; else if (bo === SAND) k = 1.1;
    if (w.baum[i]! >= 3 || w.fels[i]! > 0) k += 1.4;
    if (w.feld[i]! > 0) k += 0.5;
    return k - w.pfad[i]! * 0.0012; // ausgetretene Pfade (0..255) sind bis zu 30 % schneller
  }

  private rein(k: number, i: number): void {
    let p = this.hn++;
    const hk = this.hk, hi = this.hi;
    while (p > 0) {
      const e = (p - 1) >> 1;
      if (hk[e]! <= k) break;
      hk[p] = hk[e]!; hi[p] = hi[e]!; p = e;
    }
    hk[p] = k; hi[p] = i;
  }
  private raus(): number {
    const hk = this.hk, hi = this.hi, oben = hi[0]!;
    const n = --this.hn;
    if (n > 0) {
      const k = hk[n]!, i = hi[n]!;
      let p = 0;
      for (;;) {
        let c = p * 2 + 1;
        if (c >= n) break;
        if (c + 1 < n && hk[c + 1]! < hk[c]!) c++;
        if (hk[c]! >= k) break;
        hk[p] = hk[c]!; hi[p] = hi[c]!; p = c;
      }
      hk[p] = k; hi[p] = i;
    }
    return oben;
  }

  /** Weg als Feldliste, nächstes Feld am Ende. null = kein Weg. neben: ein Nachbarfeld des Ziels genügt */
  finde(von: number, nach: number, neben = false, grenze = 26000, eigen?: (k: number) => number): number[] | null {
    const w = this.welt, b = w.b, h = w.h;
    if (von === nach) return [];
    const zx = nach % b, zy = (nach / b) | 0;
    if (neben && Math.abs((von % b) - zx) <= 1 && Math.abs(((von / b) | 0) - zy) <= 1) return [];
    if (!neben && !w.begehbar(nach)) return null;
    if (!this.verbunden(von, nach, neben)) return null;
    const lauf = ++this.lauf, schaetz = w.strassenNeu > 0 ? 0.6 : 0.72;
    const { kosten, her, marke, zu } = this;
    this.hn = 0;
    kosten[von] = 0; her[von] = -1; marke[von] = lauf;
    this.rein(0, von);
    let schritte = 0;
    while (this.hn > 0) {
      const i = this.raus();
      if (zu[i] === lauf) continue;
      zu[i] = lauf;
      const x = i % b, y = (i / b) | 0;
      if (i === nach || (neben && Math.abs(x - zx) <= 1 && Math.abs(y - zy) <= 1)) {
        const weg: number[] = [];
        let k = i;
        while (k !== von) { weg.push(k); k = her[k]!; }
        return weg;
      }
      if (++schritte > grenze || this.hn > this.hk.length - 16) return null;
      for (let d = 0; d < 8; d++) {
        const nx = x + DX[d]!, ny = y + DY[d]!;
        if (nx < 0 || ny < 0 || nx >= b || ny >= h) continue;
        const ni = ny * b + nx;
        if (zu[ni] === lauf || !w.begehbar(ni)) continue;
        if (d >= 4 && (!w.begehbar(y * b + nx) || !w.begehbar(ny * b + x))) continue;
        const steil = Math.abs(w.hoehe[ni]! - w.hoehe[i]!);
        const g = kosten[i]! + ((eigen ? eigen(ni) : this.feldkosten(ni)) + steil * 0.5) * (d >= 4 ? 1.414 : 1);
        if (g === Infinity) continue;
        if (marke[ni] === lauf && g >= kosten[ni]!) continue;
        marke[ni] = lauf; kosten[ni] = g; her[ni] = i;
        const ax = Math.abs(nx - zx), ay = Math.abs(ny - zy);
        this.rein(g + (Math.max(ax, ay) + 0.414 * Math.min(ax, ay)) * schaetz, ni);
      }
    }
    return null;
  }

  private rechneZonen(): void {
    const w = this.welt, b = w.b, h = w.h, z = this.zone, st = this.stapel;
    z.fill(0);
    let nr = 0;
    for (let s = 0; s < w.n; s++) {
      if (z[s] !== 0 || !w.begehbar(s)) continue;
      nr++;
      let n = 0;
      st[n++] = s; z[s] = nr;
      while (n > 0) {
        const i = st[--n]!, x = i % b, y = (i / b) | 0;
        for (let d = 0; d < 4; d++) {
          const nx = x + DX[d]!, ny = y + DY[d]!;
          if (nx < 0 || ny < 0 || nx >= b || ny >= h) continue;
          const ni = ny * b + nx;
          if (z[ni] === 0 && w.begehbar(ni)) { z[ni] = nr; st[n++] = ni; }
        }
      }
    }
    this.zonenAlt = false;
  }

  zoneVon(i: number): number {
    if (this.zonenAlt) this.rechneZonen();
    const z = this.zone[i]!;
    if (z > 0) return z;
    // auf einem gesperrten Feld (z. B. frischer Bauplatz): Zone eines Nachbarn
    const w = this.welt, x = i % w.b, y = (i / w.b) | 0;
    for (let r = 1; r < 5; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= w.b || ny >= w.h) continue;
      const q = this.zone[ny * w.b + nx]!;
      if (q > 0) return q;
    }
    return -1;
  }

  verbunden(a: number, c: number, neben = false): boolean {
    const za = this.zoneVon(a);
    if (!neben) return za === this.zoneVon(c);
    const w = this.welt, x = c % w.b, y = (c / w.b) | 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= w.b || ny >= w.h) continue;
      if (this.zone[ny * w.b + nx] === za) return true;
    }
    return false;
  }
}
