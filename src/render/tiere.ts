// Lebendige Landschaft: Rehe am Waldrand und Vogelschwärme. Nur Bild, ohne Einfluss auf die Partie.
import * as THREE from 'three';
import type { Welt } from '../sim/welt.ts';
import { Modell } from './bauteile.ts';

/** Schwein, Mitte der Füße bei x/y/z; dreh 0 schaut nach +z */
export function schwein(m: Modell, x: number, y: number, z: number, dreh: number, g = 1): void {
  const alt = [m.ox, m.oy, m.oz, m.dreh, m.mass] as const, c = Math.cos(m.dreh), s = Math.sin(m.dreh), k = m.mass;
  m.ox += (x * c + z * s) * k; m.oy += y * k; m.oz += (-x * s + z * c) * k; m.dreh += dreh; m.mass = k * g;
  const rosa = 0xeaa79d, dunkel = 0xd98e84;
  for (const [a, b] of [[-0.06, 0.11], [0.06, 0.11], [-0.06, -0.11], [0.06, -0.11]] as const) m.form(a, 0, b, [[0, 0.022, 0.026], [0.03, 0.02, 0.024], [0.1, 0.034, 0.04]], dunkel, { n: 7 });
  m.form(0, 0.16, 0, [[-0.225, 0, 0], [-0.21, 0.055, 0.06, 0, 0.005], [-0.14, 0.1, 0.105], [0, 0.112, 0.112, 0, -0.006], [0.12, 0.098, 0.1], [0.2, 0.066, 0.07, 0, 0.004], [0.25, 0.048, 0.05, 0, 0.012], [0.285, 0.036, 0.036, 0, 0.014], [0.288, 0, 0, 0, 0.014]], rosa, { achse: 'z', n: 14 });
  m.form(0, 0.146, 0, [[0.283, 0.034, 0.03], [0.3, 0.033, 0.029], [0.302, 0, 0]], dunkel, { achse: 'z', n: 10 });
  for (const q of [-1, 1]) m.form(q * 0.05, 0.215, 0.165, [[0, 0.026, 0.012], [0.03, 0.026, 0.01, q * 0.006, 0.01], [0.055, 0, 0, q * 0.012, 0.03]], dunkel, { n: 7 }).kugel(q * 0.045, 0.19, 0.222, 0.009, 0x2c2320, { streu: 0 });
  m.balken([0, 0.2, -0.21], [0.02, 0.235, -0.25], 0.015, dunkel);
  [m.ox, m.oy, m.oz, m.dreh, m.mass] = alt;
}

/** Reh, Blick nach +z; mit Geweih = Hirsch */
export function reh(hirsch: boolean): THREE.BufferGeometry {
  const m = new Modell(), fell = 0xb5794a, hell = 0xf0e0c4, bein = 0x95623c;
  for (const [t, x, z] of [[1, -0.07, 0.2], [2, 0.07, 0.2], [2, -0.07, -0.22], [1, 0.07, -0.22]] as const) {
    m.aktTeil = t; m.form(x, 0, z, [[0.04, 0.016, 0.018], [0.18, 0.017, 0.02], [0.22, 0.023, 0.027], [0.34, 0.034, 0.05], [0.44, 0.05, 0.08]], bein, { n: 8 }).form(x, 0, z + 0.004, [[0, 0.02, 0.026], [0.045, 0.017, 0.02], [0.05, 0, 0]], 0x3a2c22, { n: 7 });
  }
  m.aktTeil = 0;
  m.form(0, 0.52, 0, [[-0.35, 0, 0, 0, -0.03], [-0.32, 0.06, 0.07, 0, -0.02], [-0.22, 0.105, 0.125], [0, 0.11, 0.12, 0, 0.01], [0.17, 0.105, 0.13], [0.28, 0.07, 0.09, 0, -0.03], [0.32, 0, 0, 0, -0.04]], fell, { achse: 'z', n: 15 });
  m.form(0, 0.44, 0, [[-0.24, 0.04, 0.04], [0, 0.075, 0.05], [0.2, 0.05, 0.05]], hell, { achse: 'z', n: 10 }).form(0, 0.53, 0, [[-0.36, 0, 0], [-0.345, 0.045, 0.06], [-0.3, 0.07, 0.085]], hell, { achse: 'z', n: 10 });
  m.form(0, 0, 0, [[0.52, 0.066, 0.1, 0, 0.22], [0.64, 0.048, 0.066, 0, 0.29], [0.78, 0.038, 0.05, 0, 0.35], [0.86, 0.034, 0.04, 0, 0.375]], fell, { n: 11 });
  m.form(0, 0.86, 0, [[0.3, 0, 0], [0.32, 0.042, 0.045], [0.39, 0.056, 0.058], [0.46, 0.04, 0.043, 0, 0.012], [0.55, 0.026, 0.027, 0, 0.026], [0.575, 0, 0, 0, 0.028]], fell, { achse: 'z', n: 12 }).kugel(0, 0.835, 0.57, 0.014, 0x2a211c, { streu: 0 });
  for (const s of [-1, 1]) {
    m.form(s * 0.045, 0.895, 0.345, [[0, 0.014, 0.01], [0.05, 0.026, 0.012, s * 0.035], [0.11, 0, 0, s * 0.075]], fell, { n: 7 }).kugel(s * 0.045, 0.868, 0.425, 0.013, 0x221a16, { streu: 0 });
    if (hirsch) m.balken([s * 0.02, 0.91, 0.36], [s * 0.09, 1.06, 0.3], 0.022, 0xd8c6a0).balken([s * 0.09, 1.06, 0.3], [s * 0.13, 1.24, 0.34], 0.018, 0xd8c6a0).balken([s * 0.09, 1.06, 0.3], [s * 0.17, 1.12, 0.24], 0.015, 0xd8c6a0).balken([s * 0.05, 0.98, 0.33], [s * 0.07, 1.06, 0.43], 0.015, 0xd8c6a0);
  }
  return m.geometrie();
}

/** Vogel, fliegt nach +x; die Flügel schlagen wie Beine um die Längsachse, daher liegt der Körper auf Höhe 0,33 */
export function vogel(): THREE.BufferGeometry {
  const m = new Modell(), y = 0.33;
  m.dreh = Math.PI / 2; m.form(0, y, 0, [[-0.16, 0.03, 0.004], [-0.09, 0.016, 0.014], [0, 0.034, 0.034], [0.07, 0.028, 0.028, 0, 0.004], [0.11, 0.02, 0.02, 0, 0.012], [0.135, 0.007, 0.007, 0, 0.01], [0.165, 0, 0, 0, 0.006]], 0xf4f4f0, { achse: 'z', n: 8 }); m.dreh = 0;
  for (const [t, s] of [[1, 1], [2, -1]] as const) {
    m.aktTeil = t; const a: [number, number, number] = [0.05, y, s * 0.02], b: [number, number, number] = [0.045, y + 0.012, s * 0.17], c: [number, number, number] = [-0.04, y, s * 0.33], d: [number, number, number] = [-0.03, y, s * 0.16], e: [number, number, number] = [-0.05, y, s * 0.02];
    const o: [number, number, number][] = [[0, 1, 0], [0, 1, 0], [0, 1, 0]], u: [number, number, number][] = [[0, -1, 0], [0, -1, 0], [0, -1, 0]];
    for (const [p, f] of [[[a, b, e], 0xeceeee], [[b, d, e], 0xeceeee], [[b, c, d], 0x5a6066]] as const) { const v = s > 0 ? [p[0], p[2], p[1]] : [...p]; m.flaeche(v as [number, number, number][], f, 0, o); m.flaeche([...v].reverse() as [number, number, number][], f, 0, u); }
  }
  return m.geometrie();
}

interface Reh { x: number; y: number; zx: number; zy: number; w: number; ruhe: number; ph: number; lauf: number }
interface Rudel { x: number; y: number; scheu: number; tiere: Reh[] }
interface Schwarm { x: number; y: number; h: number; w: number; dreh: number; n: number }
type Malen = (art: 'reh' | 'hirsch' | 'vogel', x: number, h: number, y: number, w: number, neig: number, bein: number, gr: number) => void;

export class Tiere {
  private rudel: Rudel[] = []; private schwaerme: Schwarm[] = []; private uhr = 0; private w: Welt;
  constructor(w: Welt) {
    this.w = w;
    for (let i = 0; i < 9; i++) { const p = this.platz(); if (p) this.rudel.push({ ...p, scheu: 0, tiere: Array.from({ length: 2 + (i % 3) }, () => ({ x: p.x + Math.random() * 2, y: p.y + Math.random() * 2, zx: p.x, zy: p.y, w: Math.random() * 6, ruhe: Math.random() * 5, ph: Math.random() * 6, lauf: 0 })) }); }
    for (let i = 0; i < 4; i++) this.schwaerme.push({ x: Math.random() * w.b, y: Math.random() * w.h, h: 5.5 + Math.random() * 3, w: Math.random() * 6, dreh: 0, n: 4 + i * 2 });
  }
  private frei(x: number, y: number): boolean { const w = this.w, a = Math.round(x), b = Math.round(y); return w.drin(a, b) && w.begehbar(w.i(a, b)); }
  /** Freies Land am Wald, fern von Siedlungen */
  private platz(nahe?: Rudel): { x: number; y: number } | null {
    const w = this.w;
    for (let v = 0; v < 60; v++) {
      const x = nahe ? nahe.x + (Math.random() - 0.5) * 26 : 4 + Math.random() * (w.b - 8), y = nahe ? nahe.y + (Math.random() - 0.5) * 26 : 4 + Math.random() * (w.h - 8);
      if (!this.frei(x, y) || w.land[w.i(Math.round(x), Math.round(y))]! >= 0 || w.orte.some((o) => !o.leer && Math.hypot(o.x - x, o.y - y) < 6) || this.rudel.some((q) => q !== nahe && Math.hypot(q.x - x, q.y - y) < 11)) continue;
      // Lichtung: nah kein Baum, weiter hinten schon
      let nah = 0, fern = 0; for (let dy = -7; dy <= 7; dy++) for (let dx = -7; dx <= 7; dx++) { const a = Math.round(x + dx), c = Math.round(y + dy); if (w.drin(a, c) && w.baum[w.i(a, c)]) { if (Math.abs(dx) < 3 && dy > -3 && dy < 6) nah++; else fern++; } }
      if (nah < 1 + (v >> 5) && fern > 3) return { x, y };
    }
    return null;
  }
  zeichne(dt: number, nahX: number, nahY: number, weite: number, sieht: (x: number, y: number) => boolean, hoehe: (x: number, y: number) => number, male: Malen): void {
    const w = this.w; dt = Math.min(dt, 0.1);
    this.uhr -= dt;
    if (this.uhr < 0) {
      this.uhr = 0.35;
      for (const r of this.rudel) {
        let ex = 0, ey = 0, d = 5.5;
        for (const u of w.einheiten.values()) { const q = Math.abs(u.x - r.x) + Math.abs(u.y - r.y); if (q < d && !u.innen) { d = q; ex = u.x; ey = u.y; } }
        const k = w.i(Math.max(0, Math.min(w.b - 1, Math.round(r.x))), Math.max(0, Math.min(w.h - 1, Math.round(r.y))));
        if (d < 5.5 || w.land[k]! >= 0 || Math.random() < 0.004) {
          let p = this.platz(r); if (d < 5.5 && p && Math.hypot(p.x - ex, p.y - ey) < 6) p = this.platz(r) ?? p;
          if (p) { r.x = p.x; r.y = p.y; if (d < 5.5) r.scheu = 5; for (const t of r.tiere) { t.zx = p.x + (Math.random() - 0.5) * 3; t.zy = p.y + (Math.random() - 0.5) * 3; t.ruhe = Math.random() * 0.4; } }
        }
      }
    }
    for (const r of this.rudel) {
      r.scheu = Math.max(0, r.scheu - dt);
      r.tiere.forEach((t, i) => {
        const dx = t.zx - t.x, dy = t.zy - t.y, l = Math.hypot(dx, dy), v = r.scheu > 0 ? 3.6 : 0.75; let geht = 0;
        if (l < 0.15) { t.ruhe -= dt; if (t.ruhe < 0) { t.ruhe = 3 + Math.random() * 9; t.zx = r.x + (Math.random() - 0.5) * 5; t.zy = r.y + (Math.random() - 0.5) * 5; } }
        else if (t.ruhe > 0 && r.scheu <= 0 && l < 6) t.ruhe -= dt;
        else {
          const nx = t.x + (dx / l) * v * dt, ny = t.y + (dy / l) * v * dt;
          if (this.frei(nx, ny) || !this.frei(t.x, t.y) || l > 5) { t.x = nx; t.y = ny; geht = v; } else { t.zx = t.x; t.zy = t.y; }
          const z = Math.atan2(dx, dy) - t.w; t.w += Math.atan2(Math.sin(z), Math.cos(z)) * Math.min(1, dt * 5);
        }
        t.lauf += (geht - t.lauf) * Math.min(1, dt * 8); t.ph += dt * (t.lauf > 1.5 ? 13 : 7);
        if (Math.hypot(t.x - nahX, t.y - nahY) > weite || !sieht(t.x, t.y)) return;
        const s = Math.min(1, t.lauf / 0.7), sprung = t.lauf > 1.5 ? Math.abs(Math.sin(t.ph * 0.5)) * 0.22 : 0;
        // Äsen: ruhende Tiere neigen sich langsam nach vorn
        male(i === 0 ? 'hirsch' : 'reh', t.x, hoehe(t.x, t.y) + sprung, t.y, t.w, t.lauf > 1.5 ? Math.cos(t.ph * 0.5) * -0.16 : (1 - s) * Math.max(0, Math.sin(t.ph * 0.06 + i * 2)) * 0.2, Math.sin(t.ph) * s * (t.lauf > 1.5 ? 0.85 : 0.45), i === 0 ? 1.12 : i > 2 ? 0.72 : 0.95);
      });
    }
    if (w.winter()) return; // im Winter sind die Vögel im Süden
    for (const s of this.schwaerme) {
      s.dreh += (Math.random() - 0.5) * dt * 1.2 - s.dreh * dt * 0.4;
      const zurueck = Math.atan2(w.b / 2 - s.x, w.h / 2 - s.y) - s.w; if (s.x < 6 || s.y < 6 || s.x > w.b - 6 || s.y > w.h - 6) s.dreh = Math.sin(zurueck) * 0.7 + 0.05;
      s.w += s.dreh * dt; s.x += Math.sin(s.w) * dt * 2.6; s.y += Math.cos(s.w) * dt * 2.6;
      if (Math.hypot(s.x - nahX, s.y - nahY) > weite + 8) continue;
      const t = performance.now() / 1000, bx = Math.sin(s.w), by = Math.cos(s.w);
      for (let i = 0; i < s.n; i++) { // lockerer Keil
        const q = Math.ceil(i / 2) * (i % 2 ? 1 : -1), hi = Math.abs(q) * 0.62 + Math.sin(t * 0.7 + i * 2.1) * 0.2, x = s.x - bx * hi + by * q * 0.6, y = s.y - by * hi - bx * q * 0.6;
        if (!sieht(Math.max(0, Math.min(w.b - 1, x)), Math.max(0, Math.min(w.h - 1, y)))) continue;
        const gleitet = Math.sin(t * 0.5 + i * 0.7 + s.n) > 0.35;
        male('vogel', x, s.h + hoehe(Math.max(0, Math.min(w.b - 1, s.x)), Math.max(0, Math.min(w.h - 1, s.y))) * 0.5 + Math.sin(t * 1.1 + i) * 0.22, y, s.w - Math.PI / 2, 0, gleitet ? -0.12 : Math.sin(t * 9 + i * 1.3) * 0.6 - 0.1, 1.5);
      }
    }
  }
}
