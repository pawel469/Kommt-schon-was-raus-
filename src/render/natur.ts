// Bäume, Felsen, Korn und Kleinkram am Boden
import type * as THREE from 'three';
import { Modell, dunkler } from './bauteile.ts';
import type { V3 } from './bauteile.ts';

export function tanne(): THREE.BufferGeometry {
  // Quirle aus hängenden Zweigen, nach oben kürzer
  const m = new Modell();
  m.zylinder(0, -0.2, 0, 0.075, 2.05, 0x5f4833, { r2: 0.015, n: 5 });
  m.aktFaerb = 4;
  const E = 10;
  for (let e = 0; e < E; e++) {
    const q = e / (E - 1), y = 0.34 + q * 1.5, l = 0.68 * (1 - q) ** 0.85 + 0.13, n = Math.round(8 - q * 3);
    for (let i = 0; i < n; i++) {
      const w = (i / n) * 6.283 + e * 1.1 + Math.sin(i * 7 + e * 3) * 0.2, c = Math.cos(w), s = Math.sin(w), b = l * 0.46, ll = l * (0.9 + 0.2 * Math.sin(i * 5.3 + e));
      const P = (t: number, quer: number): V3 => [c * ll * t - s * b * quer, y + 0.1 - ll * (0.18 * t + 0.42 * t * t) - Math.abs(quer) * b * 0.16, s * ll * t + c * b * quer];
      const N = (t: number, quer: number): V3 => [c * (0.35 + t) - s * quer * 0.4, 0.75, s * (0.35 + t) + c * quer * 0.4];
      const f = dunkler(0x5a7f5c, 0.78 + 0.3 * q + 0.12 * Math.sin(i * 9.1 + e * 4));
      m.blatt([P(0, -1), P(0, 1), P(0.55, 1), P(0.55, -1)], 1, f, [N(0, -1), N(0, 1), N(0.55, 1), N(0.55, -1)], 1, 0.45);
      m.blatt([P(0.55, -1), P(0.55, 1), P(1, 1), P(1, -1)], 1, dunkler(f, 1.12), [N(0.55, -1), N(0.55, 1), N(1, 1), N(1, -1)], 0.45, 0);
    }
  }
  return m.geometrie();
}
export function eiche(): THREE.BufferGeometry {
  // knorriger Stamm mit Wurzelanlauf, breite Krone aus mehreren Büscheln
  const m = new Modell();
  m.zylinder(0, -0.2, 0, 0.17, 0.32, 0x7d6751, { r2: 0.11, n: 6 }).zylinder(0, 0.1, 0, 0.115, 0.55, 0x7d6751, { r2: 0.08, n: 6 });
  m.balken([0, 0.5, 0], [0.4, 1.05, 0.08], 0.075, 0x7d6751).balken([0, 0.46, 0], [-0.38, 1.0, -0.1], 0.075, 0x7d6751).balken([0, 0.55, 0], [0.02, 1.1, 0.32], 0.06, 0x7d6751).balken([0, 0.6, 0], [0.05, 1.3, -0.15], 0.06, 0x7d6751);
  m.aktFaerb = 3;
  m.krone(0, 1.38, -0.02, 0.56, 0x7d9f55, 0.55, 34).krone(0.54, 1.14, 0.1, 0.42, 0x70914c, 0.55, 26).krone(-0.52, 1.1, -0.1, 0.44, 0x769850, 0.55, 26).krone(0.02, 1.1, 0.42, 0.35, 0x6a8b48, 0.78, 20).krone(0.08, 1.14, -0.44, 0.35, 0x6e8f4a, 0.78, 20);
  return m.geometrie();
}
export function birke(): THREE.BufferGeometry {
  const m = new Modell();
  m.aktArt = 0; m.zylinder(0, -0.2, 0, 0.055, 1.55, 0xe4ddce, { r2: 0.02, n: 6, streu: 0.12 }); // weiße Rinde mit dunklen Ringen
  for (const [y, w] of [[0.15, 0.3], [0.33, 2.6], [0.52, 4.4], [0.68, 1.4]] as const) m.quader(Math.sin(w) * 0.04, y, Math.cos(w) * 0.04, 0.05, 0.022, 0.03, 0x3c3832, { dreh: w });
  m.aktArt = -1; m.aktFaerb = 3;
  m.krone(0, 1.5, 0, 0.32, 0x9dba62, 1.25, 26).krone(0.2, 1.08, 0.1, 0.27, 0x90ae58, 1.1, 18).krone(-0.17, 1.12, -0.1, 0.27, 0x96b45c, 1.1, 18);
  return m.geometrie();
}
export function busch(): THREE.BufferGeometry {
  const m = new Modell();
  m.aktFaerb = 3;
  m.krone(0, 0.22, 0, 0.27, 0x7a9c50, 0.85, 20).krone(0.2, 0.14, 0.1, 0.18, 0x6d8f48, 0.85, 12);
  return m.geometrie();
}
export function felsen(v: number): THREE.BufferGeometry {
  const m = new Modell(), f = [0xd6cab0, 0xc6baa0][v]!;
  m.brocken(0, 0.16, 0, 0.46, f, 0.85).brocken(0.32, 0.05, 0.2, 0.25, f, 0.9);
  if (v) m.brocken(-0.24, 0.12, 0.2, 0.24, f, 1.4);
  return m.geometrie();
}
/** Reihen aus Halm- oder Krautkarten, leicht versetzt und gekippt */
function reihen(m: Modell, spalte: number, h: number, farbe: number, n = 4, breit = 1.12): void {
  for (let r = 0; r < n; r++) for (const s of [-1, 1]) {
    const z = -0.5 + (r + 0.5) / n + s * 0.05, k = s * 0.17 + Math.sin(r * 11 + s) * 0.06, d = Math.sin(r * 5 + s) * 0.05, b = breit / 2, hh = h * (0.93 + 0.14 * Math.abs(Math.sin(r * 3.1 + s)));
    m.blatt([[-b, -0.03, z - k * 0.4], [b, -0.03, z - k * 0.4 + d], [b, hh, z + k + d], [-b, hh, z + k]], spalte, dunkler(farbe, 0.92 + 0.08 * s), [[-0.3, 1, 0.5], [0.3, 1, 0.5], [0.3, 1, 0.4], [-0.3, 1, 0.4]]);
  }
}
/** ein Feld Korn; Wuchsstufe 1..4 */
/** Büschel aus gekreuzten Halmkarten in lockeren Reihen, von oben wie von der Seite dicht */
function bueschel(m: Modell, h: number, breit: number, farbe: number, spalte: number, reihe = 4): void {
  for (let a = 0; a < reihe; a++) for (let b = 0; b < 4; b++) {
    const z01 = (q: number): number => { const v = Math.sin((a * 7 + b * 3 + 1) * 12.99 * q) * 43758.55; return v - Math.floor(v); };
    const x = (b + 0.5) / 4 - 0.5 + (z01(1) - 0.5) * 0.1, z = (a + 0.5) / reihe - 0.5 + (z01(2) - 0.5) * 0.06, g = 0.85 + z01(3) * 0.3, dreh = z01(4) * 3.14, f = dunkler(farbe, 0.88 + z01(5) * 0.24);
    for (let i = 0; i < 2; i++) {
      const w = dreh + i * 1.57, c = Math.cos(w) * breit * g, e = Math.sin(w) * breit * g, kx = -Math.sin(w) * h * 0.22, kz = Math.cos(w) * h * 0.22, o: V3 = [0, 1, 0];
      m.blatt([[x - c, -0.03, z - e], [x + c, -0.03, z + e], [x + c + kx, h * g, z + e + kz], [x - c + kx, h * g, z - e + kz]], spalte, f, [o, o, o, o]);
    }
  }
}
export function korn(stufe: number): THREE.BufferGeometry {
  const m = new Modell();
  if (stufe < 3) bueschel(m, [0.17, 0.32][stufe - 1]!, [0.1, 0.14][stufe - 1]!, [0x7fa046, 0x74963e][stufe - 1]!, 3);
  else { reihen(m, 2, stufe === 3 ? 0.44 : 0.5, stufe === 3 ? 0x8a9148 : 0xd4af62, 5); bueschel(m, stufe === 3 ? 0.4 : 0.44, 0.17, stufe === 3 ? 0x838c44 : 0xcaa458, 2, 3); }
  return m.geometrie();
}
/** ein Feld Klee als niedrige Polster, in Blüte mit rosa und weißen Köpfchen */
export function klee(bluete: boolean): THREE.BufferGeometry {
  const m = new Modell();
  for (let i = 0; i < 9; i++) m.krone((i % 3) / 3 - 0.33 + (i % 2) * 0.05, bluete ? 0.06 : 0.02, ((i / 3) | 0) / 3 - 0.33, bluete ? 0.21 : 0.17, bluete ? 0x5c8a42 : 0x6a9a48, 0.55, 9);
  if (bluete) for (let i = 0; i < 16; i++) { const x = ((i * 0.381) % 1) - 0.5, z = ((i * 0.618) % 1) - 0.5; m.kugel(x, 0.19 + (i % 3) * 0.03, z, 0.032, i % 4 ? 0xcf86a8 : 0xf0e6da, { n: 1, streu: 0.08 }); }
  return m.geometrie();
}
export function blume(): THREE.BufferGeometry {
  const m = new Modell();
  for (let i = 0; i < 2; i++) { const w = i * 1.57, c = Math.cos(w) * 0.24, s = Math.sin(w) * 0.24; m.blatt([[-c, -0.02, -s], [c, -0.02, s], [c, 0.26, s], [-c, 0.26, -s]], 3, 0x7a9c4a, [[0, 1, 0], [0, 1, 0], [0, 1, 0], [0, 1, 0]]); }
  for (const [x, z, f] of [[0, 0.05, 0xf0e7d0], [0.17, 0.1, 0xe3bf4a], [-0.13, 0.14, 0xcf6f62], [0.08, -0.14, 0xf0e7d0], [-0.12, -0.1, 0x8f7fc0]] as const) m.kugel(x, 0.2 + x * 0.2, z, 0.03, f, { n: 1, sy: 0.6 });
  return m.geometrie();
}
export function schilf(): THREE.BufferGeometry {
  const m = new Modell();
  for (let i = 0; i < 3; i++) { const w = i * 1.05, c = Math.cos(w) * 0.3, e = Math.sin(w) * 0.3; m.blatt([[-c, -0.2, -e], [c, -0.2, e], [c, 0.55, e], [-c, 0.55, -e]], 2, 0x8c9a50, [[0, 1, 0], [0, 1, 0], [0, 1, 0], [0, 1, 0]]); }
  for (let i = 0; i < 6; i++) {
    const x = Math.sin(i * 2.4) * 0.22, z = Math.cos(i * 1.7) * 0.2, h = 0.38 + (i % 3) * 0.12;
    m.balken([x, -0.25, z], [x * 1.3, h, z * 1.2], 0.03, 0x8a9a4a);
    if (i % 2) m.quader(x * 1.25, h - 0.13, z * 1.17, 0.055, 0.15, 0.055, 0x6b4527);
  }
  return m.geometrie();
}
export function grenzstein(): THREE.BufferGeometry {
  const m = new Modell();
  // behauener Stein mit gewölbtem Kopf und gemaltem Ring in Volksfarbe
  m.glied(0, -0.25, 0, 0.27, 0.78, 0.23, 0xd8ccb0, 0.8, 14);
  m.aktFaerb = 1;
  m.zylinder(0, 0.22, 0, 0.136, 0.14, 0xffffff, { r2: 0.13, streu: 0 });
  return m.geometrie();
}
/** Schild des Geologen: Farbe zeigt die Sorte */
export function erzschild(): THREE.BufferGeometry {
  const m = new Modell();
  m.quader(0, -0.2, 0, 0.045, 0.62, 0.045, 0x7a5a3a);
  m.aktFaerb = 1;
  m.kugel(0, 0.5, 0, 0.13, 0xffffff, { streu: 0.12 });
  return m.geometrie();
}
/** Pflaster für ein Feld: flache Steine, etwas größer als das Feld, damit auch Schrägen schließen */
export function pflaster(): THREE.BufferGeometry {
  const m = new Modell(), f = [0xb3aa9a, 0xa39a8b, 0xbdb4a2, 0x978f82, 0xaca08c];
  for (let r = 0; r < 4; r++) for (let q = 0; q < 4; q++) {
    const x = -0.45 + r * 0.3 + (q & 1 ? 0.07 : -0.07), z = -0.45 + q * 0.3 + ((r * 5 + q * 3) % 5 - 2) * 0.015;
    if (Math.hypot(x, z) > 0.66) continue;
    m.quader(x, -0.1, z, 0.3 + ((r + q * 3) % 3) * 0.02, 0.13 + ((r * 3 + q) % 4) * 0.008, 0.29, f[(r * 7 + q * 3) % 5]!, { oben: 0.86, streu: 0.08 });
  }
  return m.geometrie();
}
/** Abgesteckter, noch nicht gepflasterter Weg */
export function pflock(): THREE.BufferGeometry {
  const m = new Modell();
  for (const s of [-1, 1]) m.quader(s * 0.36, -0.15, s * 0.1, 0.06, 0.45, 0.06, 0xa97b4a).quader(s * 0.36, 0.24, s * 0.1, 0.075, 0.07, 0.075, 0xf0e2c0);
  m.balken([-0.36, 0.26, -0.1], [0.36, 0.26, 0.1], 0.018, 0xe8dcc0);
  return m.geometrie();
}
