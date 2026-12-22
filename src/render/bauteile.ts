// Baukasten für Low-Poly-Modelle aus Vertexfarben. Alles entsteht im Code, es gibt keine Bild- oder Modelldateien.
import * as THREE from 'three';

export type V3 = [number, number, number];
const c0 = new THREE.Color();

export class Modell {
  dachfarben: Record<number, number> = {}; // je Volk andere Dächer
  steil = 1;
  pos: number[] = []; nor: number[] = []; col: number[] = []; teil: number[] = []; faerb: number[] = [];
  aktFaerb = 0; // 1 = Volksfarbe, 2 = Berufsfarbe, 3 = Laub (Jahreszeit)
  rund: { x: number; y: number; z: number; r: number } | null = null; // weiche Schattierung um diesen Mittelpunkt, für Laub und Köpfe
  ziegel: [number, number][] | null = null; // je Ecke Spalte und Höhe in der Ziegelreihe
  aktTeil = 0; // für Figuren: welcher Körperteil bewegt sich
  private s = 1;
  dreh = 0; ox = 0; oy = 0; oz = 0; mass = 1; // Verschiebung für Unterbaugruppen
  private zuf(): number { this.s = (this.s * 16807) % 2147483647; return this.s / 2147483647; }

  private punkt(p: V3): V3 {
    const c = Math.cos(this.dreh), s = Math.sin(this.dreh), m = this.mass;
    return [this.ox + (p[0] * c + p[2] * s) * m, this.oy + p[1] * m, this.oz + (-p[0] * s + p[2] * c) * m];
  }
  /** Fläche aus 3 oder 4 Punkten, gegen den Uhrzeigersinn von außen gesehen */
  flaeche(pk: V3[], farbe: number, streu = 0.05): void {
    const p = pk.map((q) => this.punkt(q));
    const [a, b, c] = p as [V3, V3, V3];
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    c0.set(farbe);
    const f = 1 + (this.zuf() - 0.5) * 2 * streu;
    const reihen = p.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2];
    for (const i of reihen) {
      const q = p[i]!;
      // unten etwas dunkler: billige Umgebungsverdeckung
      let ao = 0.8 + 0.2 * Math.min(1, Math.max(0, q[1] / 0.7)), ax = nx, ay = ny, az = nz;
      const ru = this.rund;
      if (ru) {
        const rx = q[0] - ru.x, ry = q[1] - ru.y, rz = q[2] - ru.z, rl = Math.hypot(rx, ry, rz) || 1;
        ax = rx / rl + nx * 0.06; ay = ry / rl + ny * 0.06; az = rz / rl + nz * 0.06; const al = Math.hypot(ax, ay, az) || 1; ax /= al; ay /= al; az /= al;
        ao = 0.86 + 0.2 * Math.max(-1, Math.min(1, ry / ru.r));
      }
      this.pos.push(q[0], q[1], q[2]); this.nor.push(ax, ay, az);
      this.col.push(c0.r * f * ao, c0.g * f * ao, c0.b * f * ao); const zi = this.ziegel; this.teil.push(zi ? zi[i]![0] : this.aktTeil); this.faerb.push(zi ? 5 + zi[i]![1] : this.aktFaerb);
    }
  }
  /** Quader; x,z = Mitte, y = Unterkante */
  quader(x: number, y: number, z: number, b: number, h: number, t: number, farbe: number, o: { dreh?: number; oben?: number; streu?: number } = {}): this {
    const k = o.oben ?? 1, c = Math.cos(o.dreh ?? 0), s = Math.sin(o.dreh ?? 0);
    const e = (sx: number, sy: number, sz: number): V3 => {
      const f = sy ? k : 1, px = (sx * b * f) / 2, pz = (sz * t * f) / 2;
      return [x + px * c + pz * s, y + sy * h, z - px * s + pz * c];
    };
    const st = o.streu ?? 0.05;
    this.flaeche([e(-1, 0, 1), e(1, 0, 1), e(1, 1, 1), e(-1, 1, 1)], farbe, st);
    this.flaeche([e(1, 0, -1), e(-1, 0, -1), e(-1, 1, -1), e(1, 1, -1)], farbe, st);
    this.flaeche([e(1, 0, 1), e(1, 0, -1), e(1, 1, -1), e(1, 1, 1)], farbe, st);
    this.flaeche([e(-1, 0, -1), e(-1, 0, 1), e(-1, 1, 1), e(-1, 1, -1)], farbe, st);
    this.flaeche([e(-1, 1, 1), e(1, 1, 1), e(1, 1, -1), e(-1, 1, -1)], farbe, st);
    return this;
  }
  /** Balken zwischen zwei Punkten */
  balken(a: V3, b: V3, d: number, farbe: number): this {
    const v = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), l = v.length();
    v.normalize();
    const h = Math.abs(v.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
    const u = new THREE.Vector3().crossVectors(v, h).normalize().multiplyScalar(d / 2);
    const w = new THREE.Vector3().crossVectors(v, u).normalize().multiplyScalar(d / 2);
    const e = (t: number, su: number, sw: number): V3 => [
      a[0] + v.x * l * t + u.x * su + w.x * sw, a[1] + v.y * l * t + u.y * su + w.y * sw, a[2] + v.z * l * t + u.z * su + w.z * sw];
    const r: [number, number][] = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
    for (let i = 0; i < 4; i++) {
      const p = r[i]!, q = r[(i + 1) % 4]!;
      this.flaeche([e(0, q[0], q[1]), e(0, p[0], p[1]), e(1, p[0], p[1]), e(1, q[0], q[1])], farbe);
    }
    this.flaeche([e(1, 1, 1), e(1, -1, 1), e(1, -1, -1), e(1, 1, -1)], farbe);
    this.flaeche([e(0, 1, -1), e(0, -1, -1), e(0, -1, 1), e(0, 1, 1)], farbe);
    return this;
  }
  zylinder(x: number, y: number, z: number, r: number, h: number, farbe: number, o: { r2?: number; n?: number; streu?: number; deckel?: number } = {}): this {
    const dach = (o.r2 ?? r) < 0.001 && (farbe in this.dachfarben || Object.values(DACH).includes(farbe) || (y > 1.7 && r >= 0.6));
    farbe = this.dachfarben[farbe] ?? farbe;
    const n = o.n ?? 8, r2 = o.r2 ?? r, st = o.streu ?? 0.05, sp = Math.max(1, Math.round((r * 6.28) / n / ZIEGEL));
    const reihen = dach ? Math.max(3, Math.round(Math.hypot(r, h) / 0.16)) : 1;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2;
      const e = (w: number, q: number, hh: number): V3 => [x + Math.sin(w) * q, y + hh, z + Math.cos(w) * q];
      if (dach) for (let k = 0; k < reihen; k++) {
        const q = k / reihen, q2 = (k + 1) / reihen, ra = r * (1 - q) + 0.035, rb = r * (1 - q2) + 0.004, u = i * sp + k * 64, ho = h * q;
        this.ziegel = [[u, 0], [u + sp, 0], [u + sp, 1], [u, 1]];
        this.flaeche([e(a, ra, ho), e(b, ra, ho), e(b, rb, h * q2), e(a, rb, h * q2)], farbe, 0.02);
        this.ziegel = null;
        this.flaeche([e(a, ra - 0.05, ho - 0.012), e(b, ra - 0.05, ho - 0.012), e(b, ra, ho), e(a, ra, ho)], dunkler(farbe, 0.55), 0.02);
      } else if (r2 < 0.001) this.flaeche([e(a, r, 0), e(b, r, 0), [x, y + h, z]], farbe, st);
      else {
        this.flaeche([e(a, r, 0), e(b, r, 0), e(b, r2, h), e(a, r2, h)], farbe, st);
        this.flaeche([e(a, r2, h), e(b, r2, h), [x, y + h, z]], o.deckel ?? farbe, st);
      }
    }
    return this;
  }
  /** Satteldach, First entlang x (oder z), mit Giebelflächen */
  dach(x: number, y: number, z: number, b: number, h: number, t: number, farbe: number, o: { achse?: 'x' | 'z'; giebel?: number; ueber?: number; walm?: number } = {}): this {
    farbe = this.dachfarben[farbe] ?? farbe; h *= this.steil * 0.86;
    const alt = this.dreh, ax = this.ox, az = this.oz, ay = this.oy;
    const quer = o.achse === 'z';
    const [bb, tt] = quer ? [t, b] : [b, t];
    const p0 = this.punkt([x, y, z]);
    this.ox = p0[0]; this.oy = p0[1]; this.oz = p0[2]; this.dreh = alt + (quer ? Math.PI / 2 : 0);
    const u = o.ueber ?? 0.2, B = bb / 2 + u, T = tt / 2 + u, w = (o.walm ?? 0) * bb, d = -u * (h / (tt / 2));
    const f1: V3 = [-B + w, h, 0], f2: V3 = [B - w, h, 0];
    const dk = 0.06, spalten = Math.max(2, Math.round((2 * B) / ZIEGEL));
    // Dachflächen in zwei Bahnen, damit Schindelreihen erkennbar sind
    const bahn = (sz: number): void => {
      const reihen = Math.max(3, Math.round(Math.hypot(T, h) / 0.155));
      for (let i = 0; i < reihen; i++) {
        const a = i / reihen, c = (i + 1) / reihen, auf = 0.026;
        const L = (q: number, sx: number): V3 => {
          const xx = sx * (B - w * q);
          return [xx, d + (h - d) * q, sz * T * (1 - q)];
        };
        const p1 = L(a, -1), p2 = L(a, 1), p3 = L(c, 1), p4 = L(c, -1);
        p1[1] += auf + dk; p2[1] += auf + dk; p3[1] += dk; p4[1] += dk;
        const u0 = i * 64, u1 = u0 + spalten;
        this.ziegel = sz > 0 ? [[u0, 0], [u1, 0], [u1, 1], [u0, 1]] : [[u1, 0], [u0, 0], [u0, 1], [u1, 1]];
        this.flaeche(sz > 0 ? [p1, p2, p3, p4] : [p2, p1, p4, p3], farbe, 0.02);
        this.ziegel = null;
        // Stufe zur nächsten Reihe schließen
        if (i > 0) { const k1: V3 = [p1[0], p1[1] - 0.03, p1[2]], k2: V3 = [p2[0], p2[1] - 0.03, p2[2]]; this.flaeche(sz > 0 ? [k1, k2, p2, p1] : [k2, k1, p1, p2], dunkler(farbe, 0.72), 0); }
        // Traufkante
        if (i === 0) {
          const u1: V3 = [p1[0], p1[1] - dk - 0.03, p1[2]], u2: V3 = [p2[0], p2[1] - dk - 0.03, p2[2]];
          this.flaeche(sz > 0 ? [u1, u2, p2, p1] : [u2, u1, p1, p2], dunkler(farbe, 0.6), 0.04);
        }
      }
    };
    bahn(1); bahn(-1);
    if (w > 0) {
      for (const sx of [-1, 1]) {
        const p: V3 = [sx * B, d + dk, T], q: V3 = [sx * B, d + dk, -T], s: V3 = [sx * (B - w), h + dk, 0];
        this.flaeche(sx > 0 ? [p, q, s] : [q, p, s], farbe, 0.09);
      }
    } else {
      const g = o.giebel ?? 0xd9cba8;
      for (const sx of [-1, 1]) {
        const xx = sx * (bb / 2);
        const p: V3 = [xx, 0, tt / 2], q: V3 = [xx, 0, -tt / 2], s: V3 = [xx, h, 0];
        this.flaeche(sx > 0 ? [p, q, s] : [q, p, s], g);
        // Ortgang
        this.balken([sx * B, d + 0.03, T], [sx * B, h + 0.05, 0], 0.06, dunkler(farbe, 0.78));
        this.balken([sx * B, d + 0.03, -T], [sx * B, h + 0.05, 0], 0.06, dunkler(farbe, 0.78));
      }
    }
    this.balken([f1[0], h + dk + 0.02, 0], [f2[0], h + dk + 0.02, 0], 0.085, dunkler(farbe, 0.88));
    this.dreh = alt; this.ox = ax; this.oy = ay; this.oz = az;
    return this;
  }
  kugel(x: number, y: number, z: number, r: number, farbe: number, o: { sy?: number; n?: number; streu?: number } = {}): this {
    const g = new THREE.IcosahedronGeometry(1, o.n ?? 0).getAttribute('position');
    const sy = o.sy ?? 1;
    for (let i = 0; i < g.count; i += 3) {
      const p = [0, 1, 2].map((k): V3 => [x + g.getX(i + k) * r, y + g.getY(i + k) * r * sy, z + g.getZ(i + k) * r]);
      this.flaeche(p, farbe, o.streu ?? 0.08);
    }
    return this;
  }
  /** Runder Rumpf- oder Gliedteil mit ovalem Querschnitt; oben = Verjüngung */
  glied(x: number, y: number, z: number, b: number, h: number, t: number, farbe: number, oben = 1, n = 8): this {
    const alt = this.rund, e = (i: number, o: number): V3 => { const a = ((i + 0.5) / n) * Math.PI * 2, f = o ? oben : 1; return [x + (Math.sin(a) * b * f) / 2, y + o * h, z + (Math.cos(a) * t * f) / 2]; };
    for (let i = 0; i < n; i++) {
      this.rund = { x, y: y + h * 0.45, z, r: Math.max(h, b) };
      this.flaeche([e(i, 0), e(i + 1, 0), e(i + 1, 1), e(i, 1)], farbe, 0.01);
      this.rund = null; this.flaeche([e(i, 1), e(i + 1, 1), [x, y + h * 1.04, z]], farbe, 0.01);
    }
    this.rund = alt;
    return this;
  }
  /** Laubballen: beulige Kugel mit weicher Schattierung */
  laub(x: number, y: number, z: number, r: number, farbe: number, sy = 1): this {
    const g = new THREE.IcosahedronGeometry(1, 1).getAttribute('position'), alt = this.rund;
    this.rund = { x, y: y - r * 0.15, z, r };
    const e = (i: number): V3 => {
      const a = g.getX(i), b = g.getY(i), c = g.getZ(i), f = r * (1 + 0.09 * Math.sin(a * 5 + b * 7 + x * 9) + 0.07 * Math.sin(c * 8 - a * 4 + z * 7));
      return [x + a * f, y + b * f * sy, z + c * f];
    };
    for (let i = 0; i < g.count; i += 3) this.flaeche([e(i), e(i + 1), e(i + 2)], farbe, 0.02);
    this.rund = alt;
    return this;
  }
  /** Bruchsteinsockel: leicht versetzte Blöcke rundum */
  sockel(x: number, z: number, b: number, h: number, t: number, farbe = STEIN): this {
    this.quader(x, -0.7, z, b, 0.7 + h, t, farbe, { streu: 0.03 });
    const n = Math.max(2, Math.round(b / 0.4)), m = Math.max(2, Math.round(t / 0.4));
    for (let i = 0; i < n; i++) for (const s of [-1, 1]) {
      if (this.zuf() < 0.4) continue;
      this.quader(x - b / 2 + ((i + 0.5) * b) / n, 0, z + (s * t) / 2, (b / n) * 0.8, h * (0.5 + this.zuf() * 0.5), 0.05, farbe, { streu: 0.16 });
    }
    for (let i = 0; i < m; i++) for (const s of [-1, 1]) {
      if (this.zuf() < 0.4) continue;
      this.quader(x + (s * b) / 2, 0, z - t / 2 + ((i + 0.5) * t) / m, 0.05, h * (0.5 + this.zuf() * 0.5), (t / m) * 0.8, farbe, { streu: 0.16 });
    }
    return this;
  }
  /** Fachwerkwand: Putzkörper mit Balken */
  fachwerk(x: number, y: number, z: number, b: number, h: number, t: number, putz = PUTZ, holz = BALKEN): this {
    this.quader(x, y, z, b, h, t, putz, { streu: 0.02 });
    const d = 0.07, B = b / 2, T = t / 2;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) this.balken([x + sx * B, y, z + sz * T], [x + sx * B, y + h, z + sz * T], d, holz);
    for (const sz of [-1, 1]) this.balken([x - B, y + h - d / 2, z + sz * T], [x + B, y + h - d / 2, z + sz * T], d, holz);
    for (const sx of [-1, 1]) this.balken([x + sx * B, y + h - d / 2, z - T], [x + sx * B, y + h - d / 2, z + T], d, holz);
    return this;
  }
  /** Blockbohlenwand */
  bohlen(x: number, y: number, z: number, b: number, h: number, t: number, farbe = BOHLE): this {
    // unten verputzt, oben ein Streifen Bretter in der Holzfarbe
    const o = h * 0.34;
    this.quader(x, y, z, b, h - o, t, PUTZ, { streu: 0.02 }).quader(x, y + h - o, z, b + 0.05, o, t + 0.05, farbe, { streu: 0.04 });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) this.quader(x + (sx * b) / 2, y, z + (sz * t) / 2, 0.08, h - o, 0.08, BALKEN);
    return this;
  }
  tuer(x: number, z: number, h = 0.62, b = 0.36, farbe = 0x5a3a22): this {
    this.quader(x, 0, z, b + 0.12, h + 0.07, 0.05, BALKEN);
    this.quader(x, 0, z + 0.02, b, h, 0.05, farbe, { streu: 0.02 });
    this.quader(x, -0.7, z + 0.13, b + 0.2, 0.75, 0.24, STEIN);
    return this;
  }
  /** Fenster; seite: 0 vorn, 1 rechts, 2 hinten, 3 links */
  fenster(x: number, y: number, z: number, seite = 0, b = 0.22, h = 0.26): this {
    const quer = seite % 2 === 1;
    this.quader(x, y - 0.03, z, quer ? 0.05 : b + 0.09, h + 0.08, quer ? b + 0.09 : 0.05, BALKEN);
    this.quader(x + (quer ? (seite === 1 ? 0.015 : -0.015) : 0), y, z + (quer ? 0 : seite === 0 ? 0.015 : -0.015), quer ? 0.05 : b, h, quer ? b : 0.05, 0x6a5a46, { streu: 0.02 });
    return this;
  }
  schornstein(x: number, y: number, z: number, h: number, d = 0.24): this {
    // heller, nach oben schlanker Kamin mit Luftschlitzen und eigenem Ziegeldach
    const u = d * 1.75, o = d * 1.05, k = h * 1.12;
    this.quader(x, y, z, u, k, u, PUTZ, { oben: o / u, streu: 0.02 }).quader(x, y + k, z, o + 0.07, 0.05, o + 0.07, 0xd9c49a);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) this.quader(x + sx * o * 0.38, y + k + 0.05, z + sz * o * 0.38, 0.06, 0.12, 0.06, PUTZ);
    this.quader(x, y + k + 0.05, z, o * 0.6, 0.12, o * 0.6, 0x4a3c30);
    return this.zylinder(x, y + k + 0.17, z, o * 0.95, 0.17, DACH.ziegel, { r2: 0, n: 4 });
  }
  fass(x: number, y: number, z: number, m = 1): this {
    return this.zylinder(x, y, z, 0.12 * m, 0.14 * m, 0x9a6a3a, { r2: 0.145 * m, n: 7 }).zylinder(x, y + 0.14 * m, z, 0.145 * m, 0.14 * m, 0x9a6a3a, { r2: 0.12 * m, n: 7, deckel: 0xb98a52 });
  }
  stammholz(x: number, y: number, z: number, l: number, r = 0.08, dreh = 0): this {
    const c = Math.cos(dreh) * l / 2, s = Math.sin(dreh) * l / 2;
    return this.balken([x - c, y + r, z + s], [x + c, y + r, z - s], r * 1.75, 0x7d5633);
  }
  zaun(x1: number, z1: number, x2: number, z2: number): this {
    const n = Math.max(1, Math.round(Math.hypot(x2 - x1, z2 - z1) / 0.45));
    for (let i = 0; i <= n; i++) {
      const x = x1 + ((x2 - x1) * i) / n, z = z1 + ((z2 - z1) * i) / n;
      this.quader(x, -0.3, z, 0.06, 0.66, 0.06, 0x7a5a3a);
    }
    return this.balken([x1, 0.27, z1], [x2, 0.27, z2], 0.045, 0x8f6c46).balken([x1, 0.13, z1], [x2, 0.13, z2], 0.045, 0x8f6c46);
  }
  geometrie(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute('teil', new THREE.Float32BufferAttribute(this.teil, 1));
    g.setAttribute('faerb', new THREE.Float32BufferAttribute(this.faerb, 1));
    return g;
  }
}

export function dunkler(f: number, m: number): number {
  const r = Math.min(255, ((f >> 16) & 255) * m), g = Math.min(255, ((f >> 8) & 255) * m), b = Math.min(255, (f & 255) * m);
  return (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b);
}

const ZIEGEL = 0.135; // Breite eines Dachziegels
export const STEIN = 0xcdbf9f, PUTZ = 0xf8e0aa, BALKEN = 0x6e5136, BOHLE = 0xa57e52;
export const DACH = { moos: 0xb67a4c, reet: 0xd2945c, ziegel: 0xca6b41, schiefer: 0xa4705c, schindel: 0xb07c54 };
