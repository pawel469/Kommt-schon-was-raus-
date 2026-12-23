// Baukasten für weich gerundete Modelle aus Vertexfarben. Alles entsteht im Code, es gibt keine Bild- oder Modelldateien.
import * as THREE from 'three';
import { ART, SPALTEN, artVon } from './oberflaeche.ts';

export type V3 = [number, number, number];
const c0 = new THREE.Color();
let fein = true; // gerundete Kanten und mehr Teilungen; bei Grafik „niedrig“ aus, die weiche Schattierung bleibt
export function setzeFein(an: boolean): void { fein = an; }
export const istFein = (): boolean => fein;

export class Modell {
  dachfarben: Record<number, number> = {}; // je Volk andere Dächer
  steil = 1;
  pos: number[] = []; nor: number[] = []; col: number[] = []; teil: number[] = []; faerb: number[] = []; art: number[] = []; uv: number[] = [];
  aktArt = -1; // -1 = Werkstoff aus der Farbe erraten
  private holz: number = ART.holzY; private karte: number[] | null = null;
  aktFaerb = 0; // 1 = Volksfarbe, 2 = Berufsfarbe, 3 = Laub (Jahreszeit)
  rund: { x: number; y: number; z: number; r: number } | null = null; // weiche Schattierung um diesen Mittelpunkt, für Laub und Köpfe
  ziegel: [number, number][] | null = null; // je Ecke Spalte und Höhe in der Ziegelreihe
  aktTeil = 0; // für Figuren: welcher Körperteil bewegt sich
  private ton: number | null = null; // ein Farbton für das ganze Teil, sonst sieht man die Flächen
  private s = 1;
  dreh = 0; ox = 0; oy = 0; oz = 0; mass = 1; // Verschiebung für Unterbaugruppen
  private zuf(): number { this.s = (this.s * 16807) % 2147483647; return this.s / 2147483647; }

  private punkt(p: V3): V3 {
    const c = Math.cos(this.dreh), s = Math.sin(this.dreh), m = this.mass;
    return [this.ox + (p[0] * c + p[2] * s) * m, this.oy + p[1] * m, this.oz + (-p[0] * s + p[2] * c) * m];
  }
  private einTon(streu: number, f: () => void): this { this.ton = 1 + (this.zuf() - 0.5) * 2 * streu; f(); this.ton = null; return this; }
  /** Fläche aus 3 oder 4 Punkten, gegen den Uhrzeigersinn von außen gesehen; nk = weiche Normalen je Ecke */
  flaeche(pk: V3[], farbe: number, streu = 0.05, nk?: V3[]): void {
    const p = pk.map((q) => this.punkt(q));
    const [a, b, c] = p as [V3, V3, V3];
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    c0.set(farbe);
    let art = this.aktArt >= 0 ? this.aktArt : artVon(farbe);
    if (art === ART.holzY) { art = this.holz; if (Math.floor(art) !== ART.holzY && Math.abs(Math.sin(this.dreh)) > 0.7) art += Math.floor(art) === ART.holzX ? 1 : -1; }
    const f = this.ton ?? 1 + (this.zuf() - 0.5) * 2 * streu, dc = Math.cos(this.dreh), ds = Math.sin(this.dreh);
    const reihen = p.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2];
    for (const i of reihen) {
      const q = p[i]!;
      // unten etwas dunkler: billige Umgebungsverdeckung
      let ao = 0.8 + 0.2 * Math.min(1, Math.max(0, q[1] / 0.7)), ax = nx, ay = ny, az = nz;
      const ru = this.rund;
      if (nk) {
        const m = nk[i]!, ml = Math.hypot(m[0], m[1], m[2]) || 1;
        ax = (m[0] * dc + m[2] * ds) / ml; ay = m[1] / ml; az = (-m[0] * ds + m[2] * dc) / ml;
      } else if (ru) {
        const rx = q[0] - ru.x, ry = q[1] - ru.y, rz = q[2] - ru.z, rl = Math.hypot(rx, ry, rz) || 1;
        ax = rx / rl + nx * 0.06; ay = ry / rl + ny * 0.06; az = rz / rl + nz * 0.06; const al = Math.hypot(ax, ay, az) || 1; ax /= al; ay /= al; az /= al;
        ao = 0.86 + 0.2 * Math.max(-1, Math.min(1, ry / ru.r));
      }
      this.art.push(art); this.uv.push(this.karte ? this.karte[i * 2]! : 0, this.karte ? this.karte[i * 2 + 1]! : 0);
      this.pos.push(q[0], q[1], q[2]); this.nor.push(ax, ay, az);
      this.col.push(c0.r * f * ao, c0.g * f * ao, c0.b * f * ao); const zi = this.ziegel; this.teil.push(zi ? zi[i]![0] : this.aktTeil); this.faerb.push(zi ? 5 + zi[i]![1] : this.zug ? this.zug[i]! : this.aktFaerb);
    }
  }
  /** Quader; x,z = Mitte, y = Unterkante */
  quader(x: number, y: number, z: number, b: number, h: number, t: number, farbe: number, o: { dreh?: number; oben?: number; streu?: number } = {}): this {
    const k = o.oben ?? 1, c = Math.cos(o.dreh ?? 0), s = Math.sin(o.dreh ?? 0);
    const e = (sx: number, sy: number, sz: number): V3 => {
      const f = sy ? k : 1, px = (sx * b * f) / 2, pz = (sz * t * f) / 2;
      return [x + px * c + pz * s, y + sy * h, z - px * s + pz * c];
    };
    const st = o.streu ?? 0.05, d = Math.min(b, h, t);
    this.holz = h < 0.2 && Math.max(b, t) > h * 1.4 ? (b >= t ? ART.holzX : ART.holzZ) : ART.holzY;
    if (d < 0.13 && Math.min(Math.max(b, t), h) < 0.2) this.holz += GANZ;
    if (fein && d > 0.045) {
      // Kanten rundum gebrochen, die Normalen laufen weich darüber: wirkt gerundet
      const r = Math.min(0.075, d * 0.32), D = (v: V3): V3 => [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c];
      const ecke = (sx: number, sz: number, ix: number, iz: number, y0: number): V3 => {
        const f = 1 + ((k - 1) * y0) / h, q = D([sx * ((b * f) / 2 - ix * r), 0, sz * ((t * f) / 2 - iz * r)]);
        return [x + q[0], y + y0, z + q[2]];
      };
      const ring: [number, number, number][] = [[-1, 1, 1], [1, 1, 1], [1, 1, 0], [1, -1, 0], [1, -1, 1], [-1, -1, 1], [-1, -1, 0], [-1, 1, 0]]; // Vorzeichen x, z; 1 = liegt auf der z-Seite
      const pu = (i: number, y0: number): V3 => { const q = ring[i % 8]!; return ecke(q[0], q[1], q[2], 1 - q[2], y0); };
      const no = (i: number): V3 => { const q = ring[i % 8]!; return D(q[2] ? [0, 0, q[1]] : [q[0], 0, 0]); };
      const ob = (i: number): V3 => { const q = ring[i % 8]!; return ecke(q[0], q[1], 1, 1, h); };
      const auf: V3 = [0, 1, 0];
      return this.einTon(st, () => {
        for (let i = 0; i < 8; i++) {
          const n1 = no(i), n2 = no(i + 1), a1 = pu(i, h - r), a2 = pu(i + 1, h - r);
          this.flaeche([pu(i, 0), pu(i + 1, 0), a2, a1], farbe, 0, [n1, n2, n2, n1]);
          if (i % 2) this.flaeche([a1, a2, ob(i)], farbe, 0, [n1, n2, auf]); else this.flaeche([a1, a2, ob(i + 1), ob(i)], farbe, 0, [n1, n2, auf, auf]);
        }
        this.flaeche([ob(0), ob(1), ob(3), ob(5)], farbe, 0, [auf, auf, auf, auf]);
      });
    }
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
    this.holz = Math.abs(v.y) > Math.max(Math.abs(v.x), Math.abs(v.z)) ? ART.holzY : Math.abs(v.x) >= Math.abs(v.z) ? ART.holzX : ART.holzZ;
    if (d < 0.19) this.holz += GANZ;
    v.normalize();
    const h = Math.abs(v.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
    const u = new THREE.Vector3().crossVectors(v, h).normalize().multiplyScalar(d / 2);
    const w = new THREE.Vector3().crossVectors(v, u).normalize().multiplyScalar(d / 2);
    const e = (t: number, su: number, sw: number): V3 => [
      a[0] + v.x * l * t + u.x * su + w.x * sw, a[1] + v.y * l * t + u.y * su + w.y * sw, a[2] + v.z * l * t + u.z * su + w.z * sw];
    if (d < 0.19) { // rundes Holz; breite Bahnen wie Marktplanen bleiben flach
      const n = !fein || d < 0.03 ? 4 : d > 0.1 ? 10 : 6;
      const q = (i: number): [number, number] => { const w = (i / n) * Math.PI * 2; return [Math.cos(w) * 1.12, Math.sin(w) * 1.12]; };
      const no = (i: number): V3 => { const [g, k] = q(i); return [u.x * g + w.x * k, u.y * g + w.y * k, u.z * g + w.z * k]; };
      return this.einTon(0.05, () => {
        for (let i = 0; i < n; i++) {
          const p = q(i), o = q(i + 1), n1 = no(i), n2 = no(i + 1);
          this.flaeche([e(0, o[0], o[1]), e(0, p[0], p[1]), e(1, p[0], p[1]), e(1, o[0], o[1])], farbe, 0, [n2, n1, n1, n2]);
          this.flaeche([e(1, o[0], o[1]), e(1, p[0], p[1]), e(1, 0, 0)], farbe, 0); this.flaeche([e(0, p[0], p[1]), e(0, o[0], o[1]), e(0, 0, 0)], farbe, 0);
        }
      });
    }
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
    this.holz = ART.holzY;
    const deckung = ART.ziegel;
    const dach = (o.r2 ?? r) < 0.001 && (farbe in this.dachfarben || Object.values(DACH).includes(farbe) || (y > 1.7 && r >= 0.6));
    farbe = this.dachfarben[farbe] ?? farbe;
    const eckig = (o.n ?? 8) <= 4, n = eckig ? 4 : !fein ? o.n ?? 8 : r > 0.4 ? 24 : r > 0.16 ? 16 : r > 0.06 ? 12 : 8;
    const r2 = o.r2 ?? r, st = o.streu ?? 0.05, sp = Math.max(1, Math.round((r * 6.28) / n / ZIEGEL)), weich = !eckig && !this.rund;
    const nm = (w: number): V3 => [Math.sin(w) * h, r - r2, Math.cos(w) * h];
    if (!dach) this.ton = 1 + (this.zuf() - 0.5) * 2 * st;
    const reihen = dach ? Math.max(3, Math.round(Math.hypot(r, h) / 0.16)) : 1;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2;
      const e = (w: number, q: number, hh: number): V3 => [x + Math.sin(w) * q, y + hh, z + Math.cos(w) * q];
      if (dach) for (let k = 0; k < reihen; k++) {
        const q = k / reihen, q2 = (k + 1) / reihen, ra = r * (1 - q) + 0.035, rb = r * (1 - q2) + 0.004, u = i * sp + k * 64, ho = h * q;
        this.ziegel = [[u, 0], [u + sp, 0], [u + sp, 1], [u, 1]]; this.aktArt = deckung;
        this.flaeche([e(a, ra, ho), e(b, ra, ho), e(b, rb, h * q2), e(a, rb, h * q2)], farbe, 0.02, weich ? [nm(a), nm(b), nm(b), nm(a)] : undefined);
        this.ziegel = null; this.aktArt = 0;
        this.flaeche([e(a, ra - 0.05, ho - 0.012), e(b, ra - 0.05, ho - 0.012), e(b, ra, ho), e(a, ra, ho)], dunkler(farbe, 0.72), 0); this.aktArt = -1;
      } else if (r2 < 0.001) this.flaeche([e(a, r, 0), e(b, r, 0), [x, y + h, z]], farbe, st, weich ? [nm(a), nm(b), nm((a + b) / 2)] : undefined);
      else {
        this.flaeche([e(a, r, 0), e(b, r, 0), e(b, r2, h), e(a, r2, h)], farbe, st, weich ? [nm(a), nm(b), nm(b), nm(a)] : undefined);
        this.flaeche([e(a, r2, h), e(b, r2, h), [x, y + h, z]], o.deckel ?? farbe, st);
      }
    }
    this.ton = null;
    return this;
  }
  /** Satteldach, First entlang x (oder z), mit Giebelflächen */
  dach(x: number, y: number, z: number, b: number, h: number, t: number, farbe: number, o: { achse?: 'x' | 'z'; giebel?: number; ueber?: number; walm?: number } = {}): this {
    const deckung = ART.ziegel;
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
        this.aktArt = deckung; this.flaeche(sz > 0 ? [p1, p2, p3, p4] : [p2, p1, p4, p3], farbe, 0.02);
        this.ziegel = null; this.aktArt = 0;
        // Stufe zur nächsten Reihe schließen
        if (i > 0) { const k1: V3 = [p1[0], p1[1] - 0.03, p1[2]], k2: V3 = [p2[0], p2[1] - 0.03, p2[2]]; const nd: V3 = [0, T, sz * h]; this.flaeche(sz > 0 ? [k1, k2, p2, p1] : [k2, k1, p1, p2], dunkler(farbe, 0.66), 0, [nd, nd, nd, nd]); }
        // Traufkante
        if (i === 0) {
          const u1: V3 = [p1[0], p1[1] - dk - 0.03, p1[2]], u2: V3 = [p2[0], p2[1] - dk - 0.03, p2[2]];
          this.flaeche(sz > 0 ? [u1, u2, p2, p1] : [u2, u1, p1, p2], dunkler(farbe, 0.6), 0.04);
        }
      }
      this.aktArt = -1;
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
        const xg = xx + sx * 0.004, p: V3 = [xg, 0, tt / 2], q: V3 = [xg, 0, -tt / 2], s: V3 = [xg, h, 0], pu: V3 = [xg, -0.08, tt / 2 - 0.07], qu: V3 = [xg, -0.08, -tt / 2 + 0.07];
        this.flaeche(sx > 0 ? [p, q, s] : [q, p, s], g, 0); this.flaeche(sx > 0 ? [pu, qu, q, p] : [qu, pu, p, q], g, 0);
        // Ortgang
        this.balken([sx * B, d + 0.03, T], [sx * B, h + 0.05, 0], 0.06, BALKEN);
        this.balken([sx * B, d + 0.03, -T], [sx * B, h + 0.05, 0], 0.06, BALKEN);
      }
    }
    this.aktArt = 0; this.balken([f1[0], h + dk + 0.02, 0], [f2[0], h + dk + 0.02, 0], 0.085, dunkler(farbe, 0.92)); this.aktArt = -1;
    this.dreh = alt; this.ox = ax; this.oy = ay; this.oz = az;
    return this;
  }
  kugel(x: number, y: number, z: number, r: number, farbe: number, o: { sy?: number; n?: number; streu?: number } = {}): this {
    const g = new THREE.IcosahedronGeometry(1, r < (fein ? 0.02 : 0.07) ? 0 : fein && r > 0.12 ? 3 : fein ? 1 : o.n ?? 1).getAttribute('position');
    const sy = o.sy ?? 1, weich = !this.rund, merkArt = this.aktArt;
    if (merkArt < 0) this.aktArt = artVon(farbe) === ART.mauer && r > 0.2 ? ART.fels : ART.glatt;
    const fertig = this.einTon(o.streu ?? 0.08, () => {
      for (let i = 0; i < g.count; i += 3) {
        const d = [0, 1, 2].map((k): V3 => [g.getX(i + k), g.getY(i + k), g.getZ(i + k)]);
        this.flaeche(d.map((q): V3 => [x + q[0] * r, y + q[1] * r * sy, z + q[2] * r]), farbe, 0, weich ? d.map((q): V3 => [q[0], q[1] / sy, q[2]]) : undefined);
      }
    });
    this.aktArt = merkArt; return fertig;
  }
  /** Rundlicher Stein: beulige Kugel mit weichen Übergängen */
  brocken(x: number, y: number, z: number, r: number, farbe: number, sy = 1): this {
    const g = new THREE.IcosahedronGeometry(1, fein ? 4 : 1).getAttribute('position');
    const f = (a: number, b: number, c: number): number => 1 + 0.13 * Math.sin(a * 2.7 + b * 1.9 + x * 9 + 1) + 0.09 * Math.sin(c * 3.6 - b * 2.8 + z * 7) + 0.05 * Math.sin(a * 6 + c * 5);
    const P = (a: number, b: number, c: number): V3 => { const l = Math.hypot(a, b, c), q = (r * f(a / l, b / l, c / l)) / l; return [a * q, b * q * sy, c * q]; };
    this.aktArt = ART.fels;
    const fertig = this.einTon(0.06, () => {
      for (let i = 0; i < g.count; i += 3) {
        const p: V3[] = [], n: V3[] = [];
        for (let k = 0; k < 3; k++) {
          const a = g.getX(i + k), b = g.getY(i + k), c = g.getZ(i + k), m = P(a, b, c);
          // Normale aus zwei kleinen Schritten entlang der Oberfläche
          const h: V3 = Math.abs(b) > 0.9 ? [1, 0, 0] : [0, 1, 0], t: V3 = [b * h[2] - c * h[1], c * h[0] - a * h[2], a * h[1] - b * h[0]], w: V3 = [b * t[2] - c * t[1], c * t[0] - a * t[2], a * t[1] - b * t[0]];
          const A = P(a + t[0] * 0.05, b + t[1] * 0.05, c + t[2] * 0.05), B = P(a + w[0] * 0.05, b + w[1] * 0.05, c + w[2] * 0.05);
          const u: V3 = [A[0] - m[0], A[1] - m[1], A[2] - m[2]], v: V3 = [B[0] - m[0], B[1] - m[1], B[2] - m[2]];
          p.push([x + m[0], y + m[1], z + m[2]]); n.push([u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]);
        }
        this.flaeche(p, farbe, 0, n);
      }
    });
    this.aktArt = -1; return fertig;
  }
  /** Runder Rumpf- oder Gliedteil mit ovalem Querschnitt; oben = Verjüngung */
  glied(x: number, y: number, z: number, b: number, h: number, t: number, farbe: number, oben = 1, n = 8): this {
    const alt = this.rund, m = fein ? Math.max(n, 10) : n; this.rund = null;
    // Höhe, Breite und Neigung der Normalen je Ring: oben und unten abgerundet
    const ringe: [number, number, number][] = fein ? [[0, 0.78, -0.6], [0.14, 1, -0.05], [0.82, 1, 0.12], [1, 0.66, 1.1]] : [[0, 0.95, -0.2], [1, 0.9, 0.5]];
    const P = (i: number, q: [number, number, number]): V3 => { const a = (i / m) * Math.PI * 2, f = (1 + (oben - 1) * q[0]) * q[1]; return [x + (Math.sin(a) * b * f) / 2, y + q[0] * h, z + (Math.cos(a) * t * f) / 2]; };
    const N = (i: number, q: [number, number, number]): V3 => { const a = (i / m) * Math.PI * 2, u = Math.sin(a) / b, v = Math.cos(a) / t, l = Math.hypot(u, v); return [u / l, q[2], v / l]; };
    this.einTon(0.01, () => {
      for (let i = 0; i < m; i++) {
        for (let k = 0; k + 1 < ringe.length; k++) { const q = ringe[k]!, w = ringe[k + 1]!; this.flaeche([P(i, q), P(i + 1, q), P(i + 1, w), P(i, w)], farbe, 0, [N(i, q), N(i + 1, q), N(i + 1, w), N(i, w)]); }
        const w = ringe[ringe.length - 1]!; this.flaeche([P(i, w), P(i + 1, w), [x, y + h * 1.04, z]], farbe, 0, [N(i, w), N(i + 1, w), [0, 1, 0]]);
      }
    });
    this.rund = alt;
    return this;
  }
  /** Weich gedrehte Form aus Ringen [t, rx, rz, dx, dz]; t läuft nach oben (oder mit achse z nach vorn), bogen = nur ein Ausschnitt [von, bis] im Bogenmaß, 0 zeigt nach vorn */
  form(x: number, y: number, z: number, ringe: (readonly [number, number, number, number?, number?])[], farbe: number, o: { achse?: 'y' | 'z'; n?: number; bogen?: [number, number]; streu?: number } = {}): this {
    const alt = this.rund; this.rund = null;
    const laengs = o.achse === 'z', bo = o.bogen, [a0, a1] = bo ?? [0, Math.PI * 2], n = fein ? o.n ?? 12 : Math.min(7, o.n ?? 7), R = ringe;
    const um = (a: number, b: number, c: number): V3 => laengs ? [a, -c, b] : [a, b, c];
    const P = (i: number, k: number): V3 => { const q = R[k]!, a = a0 + ((a1 - a0) * i) / n, p = um((q[3] ?? 0) + Math.sin(a) * q[1], q[0], (q[4] ?? 0) + Math.cos(a) * q[2]); return [x + p[0], y + p[1], z + p[2]]; };
    const N = (i: number, k: number, s: number): V3 => {
      const v = R[Math.max(0, k - 1)]!, w = R[Math.min(R.length - 1, k + 1)]!, q = R[k]!, a = a0 + ((a1 - a0) * i) / n;
      if (q[1] < 0.002) return um(0, k ? s : -s, 0);
      const dt = w[0] - v[0], dr = (w[1] + w[2] - v[1] - v[2]) / 2, e = Math.sin(a) / q[1], f = Math.cos(a) / q[2], l = Math.hypot(e, f), m = Math.hypot(dt, dr) || 1;
      return um((s * e * dt) / l / m, (-s * dr) / m, (s * f * dt) / l / m);
    };
    this.einTon(o.streu ?? 0.02, () => {
      for (let k = 0; k + 1 < R.length; k++) for (let i = 0; i < n; i++) {
        const p = [P(i, k), P(i + 1, k), P(i + 1, k + 1), P(i, k + 1)], m = [N(i, k, 1), N(i + 1, k, 1), N(i + 1, k + 1, 1), N(i, k + 1, 1)];
        this.flaeche(p, farbe, 0, m);
        if (bo) this.flaeche([...p].reverse(), dunkler(farbe, 0.8), 0, [N(i, k + 1, -1), N(i + 1, k + 1, -1), N(i + 1, k, -1), N(i, k, -1)]);
      }
    });
    this.rund = alt;
    return this;
  }
  private zug: number[] | null = null;
  /** Fahnentuch, das vom Mast (x) nach +x weht; spitz = Wimpel. Mit volk zählt die Volksfarbe der Figur */
  tuch(x: number, y: number, z: number, l: number, h: number, farbe: number, o: { spitz?: boolean; volk?: boolean } = {}): this {
    const n = 7, hoehe = (q: number): number => (o.spitz ? (h / 2) * (1 - q) : h / 2) + 0.004, wert = (q: number): number => o.volk ? 1 + q * 0.4 : -1 - q, fa = this.aktFaerb;
    this.aktArt = 0;
    for (let i = 0; i < n; i++) {
      const a = i / n, b = (i + 1) / n, p: V3[] = [[x + a * l, y - hoehe(a), z], [x + b * l, y - hoehe(b), z], [x + b * l, y + hoehe(b), z], [x + a * l, y + hoehe(a), z]], w = [wert(a), wert(b), wert(b), wert(a)];
      this.zug = w; this.flaeche(p, farbe, 0); this.zug = [...w].reverse(); this.flaeche([...p].reverse(), farbe, 0);
    }
    this.zug = null; this.aktArt = -1; this.aktFaerb = fa;
    return this;
  }
  /** Gewölbter Schild, Blick nach -x; schmal = wie spitz er unten zuläuft, 0 = oval */
  schild(x: number, y: number, z: number, hoch: number, breit: number, farbe: number, rand: number, schmal = 0): this {
    const n = fein ? 20 : 10, alt = this.rund, fa = this.aktFaerb; this.rund = null;
    const P = (i: number, q: number, dx = 0): V3 => { const a = (i / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), f = c < 0 ? 1 + schmal * c * 0.75 : 1 - schmal * 0.0; return [x - 0.055 * (1 - q * q) + dx, y + c * hoch * 0.5 * q, z + s * breit * 0.5 * q * f]; };
    const N = (i: number, q: number): V3 => { const a = (i / n) * Math.PI * 2; return [-1, Math.cos(a) * q * 0.5, Math.sin(a) * q * 0.5]; };
    this.einTon(0.02, () => {
      for (let i = 0; i < n; i++) {
        this.aktFaerb = fa; this.flaeche([P(0, 0), P(i, 0.5), P(i + 1, 0.5)], farbe, 0, [N(0, 0), N(i, 0.5), N(i + 1, 0.5)]);
        this.flaeche([P(i, 0.5), P(i, 0.88), P(i + 1, 0.88), P(i + 1, 0.5)], farbe, 0, [N(i, 0.5), N(i, 0.88), N(i + 1, 0.88), N(i + 1, 0.5)]);
        this.aktFaerb = 0; this.flaeche([P(i, 0.88, -0.008), P(i, 1, -0.004), P(i + 1, 1, -0.004), P(i + 1, 0.88, -0.008)], rand, 0, [N(i, 0.8), N(i, 1.6), N(i + 1, 1.6), N(i + 1, 0.8)]);
        this.flaeche([P(i, 1, 0.02), P(0, 0, 0.07), P(i + 1, 1, 0.02)], 0x6e4d30, 0); this.flaeche([P(i, 1, -0.004), P(i, 1, 0.02), P(i + 1, 1, 0.02), P(i + 1, 1, -0.004)], rand, 0);
      }
    });
    this.aktFaerb = fa; this.rund = alt;
    return this;
  }
  /** Karte mit einem Feld aus dem Blattwerk; p ab unten links gegen den Uhrzeigersinn, n = Normale je Ecke */
  blatt(p: V3[], spalte: number, farbe: number, n: V3[], v0 = 1, v1 = 0): this {
    const a = (spalte + 0.03) / SPALTEN, b = (spalte + 0.97) / SPALTEN;
    this.karte = [a, v0, b, v0, b, v1, a, v1]; this.aktArt = ART.karte;
    this.flaeche(p, farbe, 0, n);
    this.karte = null; this.aktArt = -1;
    return this;
  }
  /** Laubkrone: Büschel aus Blattkarten rund um einen dunklen Kern; die Normalen zeigen von der Mitte weg, so wirkt die Krone rund */
  krone(x: number, y: number, z: number, r: number, farbe: number, sy = 1, n = 34): this {
    if (!fein) { n = Math.round(n * 0.45); r *= 1.08; }
    const zf = (i: number): number => { const q = Math.sin(i * 127.1 + x * 311.7 + z * 74.7) * 43758.5453; return q - Math.floor(q); };
    for (let i = 0; i < n; i++) {
      const h = 1 - ((i + 0.5) / n) * 1.72, w = i * 2.39996 + x * 5, q = Math.sqrt(Math.max(0, 1 - h * h)), tief = 0.6 + 0.3 * zf(i);
      const d = new THREE.Vector3(Math.cos(w) * q, h, Math.sin(w) * q), m = new THREE.Vector3(x + d.x * r * tief, y + d.y * r * tief * sy, z + d.z * r * tief);
      const no = new THREE.Vector3(d.x + (zf(i + 50) - 0.5) * 1.1, d.y * 0.8 + 0.35 + (zf(i + 90) - 0.5) * 0.7, d.z + (zf(i + 130) - 0.5) * 1.1).normalize();
      const t = new THREE.Vector3(-no.z, 0.02, no.x).normalize().applyAxisAngle(no, zf(i + 170) * 6.28), b = new THREE.Vector3().crossVectors(no, t), g = r * (0.62 + 0.24 * zf(i + 210));
      const p = ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([a, c]): V3 => [m.x + (t.x * a + b.x * c) * g, m.y + (t.y * a + b.y * c) * g, m.z + (t.z * a + b.z * c) * g]);
      this.blatt(p, 0, dunkler(farbe, 0.74 + 0.3 * (h * 0.5 + 0.5) + 0.14 * zf(i + 9)), p.map((e): V3 => [e[0] - x, (e[1] - y) / sy + r * 0.5, e[2] - z]));
    }
    return this;
  }
  /** Laubballen: beulige Kugel mit weicher Schattierung */
  laub(x: number, y: number, z: number, r: number, farbe: number, sy = 1): this {
    const g = new THREE.IcosahedronGeometry(1, fein ? 2 : 1).getAttribute('position'), alt = this.rund;
    this.rund = { x, y: y - r * 0.15, z, r };
    const e = (i: number): V3 => {
      const a = g.getX(i), b = g.getY(i), c = g.getZ(i), f = r * (1 + 0.09 * Math.sin(a * 5 + b * 7 + x * 9) + 0.07 * Math.sin(c * 8 - a * 4 + z * 7));
      return [x + a * f, y + b * f * sy, z + c * f];
    };
    for (let i = 0; i < g.count; i += 3) this.flaeche([e(i), e(i + 1), e(i + 2)], farbe, 0);
    this.rund = alt;
    return this;
  }
  /** Bruchsteinsockel: leicht versetzte Blöcke rundum */
  sockel(x: number, z: number, b: number, h: number, t: number, farbe = STEIN): this {
    this.aktArt = ART.mauer; this.quader(x, -0.7, z, b, 0.7 + h, t, farbe, { streu: 0.03 }); this.aktArt = -1;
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
  /** Verputzte Wand mit Balkenlage unter dem Dach und Bruchstein an den Ecken */
  fachwerk(x: number, y: number, z: number, b: number, h: number, t: number, putz = PUTZ, holz = BALKEN): this {
    this.quader(x, y, z, b, h, t, putz, { streu: 0.02 });
    const d = 0.06, B = b / 2, T = t / 2;
    for (const sz of [-1, 1]) this.balken([x - B - 0.05, y + h - d / 2, z + sz * T], [x + B + 0.05, y + h - d / 2, z + sz * T], d, holz);
    // herausstehende Balkenköpfe
    const n = Math.max(2, Math.round(b / 0.5));
    for (let i = 0; i < n; i++) for (const sz of [-1, 1]) this.quader(x - B + ((i + 0.5) * b) / n, y + h - 0.13, z + sz * (T + 0.05), 0.06, 0.07, 0.14, holz);
    if (y < 0.3) for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let i = 0; i < 3; i++) if (this.zuf() < 0.7) this.quader(x + sx * (B - 0.06), y + i * h * 0.27, z + sz * (T - 0.05), 0.17 + this.zuf() * 0.08, 0.13, 0.15, STEIN, { streu: 0.08 });
    return this;
  }
  /** Blockbohlenwand */
  bohlen(x: number, y: number, z: number, b: number, h: number, t: number, farbe = BOHLE): this {
    // unten verputzt, oben ein Streifen Bretter in der Holzfarbe
    const o = h * 0.34;
    this.quader(x, y, z, b, h - o, t, PUTZ, { streu: 0.02 }).quader(x, y + h - o, z, b + 0.05, Math.max(0.21, o), t + 0.05, farbe, { streu: 0.04 });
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
    this.quader(x + (quer ? (seite === 1 ? 0.015 : -0.015) : 0), y, z + (quer ? 0 : seite === 0 ? 0.015 : -0.015), quer ? 0.05 : b, h, quer ? b : 0.05, 0x4d4a42, { streu: 0.02 });
    // Sprossen und Fensterbank
    const v = quer ? (seite === 1 ? 0.05 : -0.05) : seite === 0 ? 0.05 : -0.05;
    this.quader(x + (quer ? v : 0), y, z + (quer ? 0 : v), quer ? 0.02 : 0.025, h, quer ? 0.025 : 0.02, BALKEN).quader(x + (quer ? v : 0), y + h * 0.5, z + (quer ? 0 : v), quer ? 0.02 : b, 0.025, quer ? b : 0.02, BALKEN);
    this.quader(x + (quer ? v : 0), y - 0.05, z + (quer ? 0 : v), quer ? 0.09 : b + 0.14, 0.035, quer ? b + 0.14 : 0.09, BALKEN);
    if (b > 0.18) for (const q of [-1, 1]) this.quader(x + (quer ? v * 0.7 : q * (b * 0.5 + 0.1)), y - 0.01, z + (quer ? q * (b * 0.5 + 0.1) : v * 0.7), quer ? 0.03 : 0.12, h + 0.02, quer ? 0.12 : 0.03, 0x8d6c4c); // Läden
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
  /** Trennt die Blattkarten vom Rest: Sie brauchen den Werkstoff der Bäume */
  geteilt(): { geo: THREE.BufferGeometry; gruen?: THREE.BufferGeometry } {
    const alles = this.geometrie(), art = alles.getAttribute('art'), l: [number[], number[]] = [[], []];
    for (let i = 0; i < art.count; i++) l[art.getX(i) === ART.karte ? 1 : 0].push(i);
    if (!l[1].length) return { geo: alles };
    const teil = (idx: number[]): THREE.BufferGeometry => {
      const g = new THREE.BufferGeometry();
      for (const [n, a] of Object.entries(alles.attributes)) {
        const z = a.itemSize, q = a.array, d = new Float32Array(idx.length * z);
        idx.forEach((i, k) => { for (let c = 0; c < z; c++) d[k * z + c] = q[i * z + c]!; });
        g.setAttribute(n, new THREE.BufferAttribute(d, z));
      }
      return g;
    };
    return { geo: teil(l[0]), gruen: teil(l[1]) };
  }
  geometrie(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute('teil', new THREE.Float32BufferAttribute(this.teil, 1));
    g.setAttribute('faerb', new THREE.Float32BufferAttribute(this.faerb, 1));
    g.setAttribute('art', new THREE.Float32BufferAttribute(this.art, 1));
    if (this.uv.some((q) => q > 0)) g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    return g;
  }
}

export function dunkler(f: number, m: number): number {
  const r = Math.min(255, ((f >> 16) & 255) * m), g = Math.min(255, ((f >> 8) & 255) * m), b = Math.min(255, (f & 255) * m);
  return (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b);
}

const ZIEGEL = 0.135; // Breite eines Dachziegels
export const STEIN = 0xd9c9a2, PUTZ = 0xf5dfae, BALKEN = 0x7f6245, BOHLE = 0xa8835a;
export const DACH = { moos: 0xb5744a, reet: 0xc98a58, ziegel: 0xc26b43, schiefer: 0xa66c55, schindel: 0xae7752 };
const GANZ = 0.3; // Zuschlag für Balken aus einem Stück
