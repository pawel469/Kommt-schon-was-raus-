// Bäume, Felsen, Korn und Kleinkram am Boden
import type * as THREE from 'three';
import { Modell } from './bauteile.ts';

export function tanne(): THREE.BufferGeometry {
  const m = new Modell();
  m.zylinder(0, -0.2, 0, 0.09, 0.55, 0x6a4a30, { n: 5 });
  m.aktFaerb = 4;
  for (const [y, r, h, f] of [[0.22, 0.6, 0.72, 0x56806a], [0.62, 0.49, 0.68, 0x5e8a6c], [1.02, 0.37, 0.62, 0x6a9870], [1.4, 0.24, 0.6, 0x78a676]] as const) {
    m.rund = { x: 0, y: y - 0.1, z: 0, r: 0.8 };
    m.zylinder(0, y, 0, r, h, f, { r2: 0, n: 9, streu: 0.05 });
  }
  return m.geometrie();
}
export function eiche(): THREE.BufferGeometry {
  // breite, flache Krone auf kräftigem, verzweigtem Stamm
  const m = new Modell();
  m.zylinder(0, -0.2, 0, 0.15, 0.75, 0x6f5a45, { r2: 0.085, n: 6 });
  m.balken([0, 0.5, 0], [0.4, 1.0, 0.08], 0.075, 0x6f5a45).balken([0, 0.48, 0], [-0.38, 0.98, -0.1], 0.075, 0x6f5a45).balken([0, 0.5, 0], [0.02, 1.02, 0.3], 0.06, 0x6f5a45);
  m.aktFaerb = 3;
  m.laub(0, 1.28, -0.04, 0.52, 0x9dbd6e, 0.5).laub(0.46, 1.1, 0.1, 0.38, 0x8bab60, 0.55).laub(-0.44, 1.08, -0.1, 0.4, 0x92b366, 0.55).laub(0.02, 1.06, 0.38, 0.34, 0x84a45c, 0.55).laub(0.1, 1.08, -0.42, 0.33, 0x87a75e, 0.55);
  return m.geometrie();
}
export function birke(): THREE.BufferGeometry {
  const m = new Modell();
  m.zylinder(0, -0.2, 0, 0.065, 1.15, 0xf0eadc, { r2: 0.045, n: 6, streu: 0.12 });
  m.aktFaerb = 3;
  m.laub(0, 1.32, 0, 0.36, 0xb3cc7c, 1.2).laub(0.2, 0.98, 0.1, 0.26, 0xa3bf6e, 0.95).laub(-0.17, 1.0, -0.08, 0.25, 0xaac573, 0.95);
  return m.geometrie();
}
export function busch(): THREE.BufferGeometry {
  const m = new Modell();
  m.quader(0, -0.05, 0, 0.05, 0.22, 0.05, 0x6b4a2e);
  m.aktFaerb = 3;
  m.laub(0, 0.3, 0, 0.27, 0x93b364, 0.95).laub(0.17, 0.2, 0.09, 0.18, 0x85a65a, 0.95);
  return m.geometrie();
}
export function felsen(v: number): THREE.BufferGeometry {
  const m = new Modell(), f = [0xd6cab0, 0xc6baa0][v]!;
  m.brocken(0, 0.16, 0, 0.46, f, 0.85).brocken(0.32, 0.05, 0.2, 0.25, f, 0.9);
  if (v) m.brocken(-0.24, 0.12, 0.2, 0.24, f, 1.4);
  return m.geometrie();
}
/** ein Feld Korn; Wuchsstufe 1..4 */
export function korn(stufe: number): THREE.BufferGeometry {
  const m = new Modell(), h = [0.1, 0.24, 0.42, 0.52][stufe - 1]!, f = [0x7fa948, 0x86ad44, 0xa9b04a, 0xe0b640][stufe - 1]!;
  for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) {
    const x = -0.33 + r * 0.33 + ((q * 7 + r * 3) % 5 - 2) * 0.02, z = -0.33 + q * 0.33;
    m.quader(x, -0.04, z, 0.13, h + ((r * 5 + q * 3) % 4) * 0.025, 0.2, f, { oben: stufe > 2 ? 1.35 : 0.5, streu: 0.12 });
  }
  return m.geometrie();
}
/** ein Feld Klee: niedrige Polster, in Blüte mit rosa und weißen Köpfchen */
export function klee(bluete: boolean): THREE.BufferGeometry {
  const m = new Modell();
  for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) {
    const x = -0.32 + r * 0.32 + ((q * 5 + r * 3) % 5 - 2) * 0.025, z = -0.32 + q * 0.32 + ((r * 7 + q) % 5 - 2) * 0.02, g = bluete ? 1 : 0.7;
    m.kugel(x, 0.02, z, 0.17 * g, (r + q) % 2 ? 0x5f9a4c : 0x6faa56, { n: 1, streu: 0.1 });
    if (bluete) m.kugel(x + 0.05, 0.2, z + 0.03, 0.055, (r * 2 + q) % 3 ? 0xd98cb0 : 0xf4ead8, { n: 1, streu: 0.05 }).kugel(x - 0.08, 0.17, z - 0.05, 0.045, 0xe3a3c0, { n: 1, streu: 0.05 });
  }
  return m.geometrie();
}
export function blume(): THREE.BufferGeometry {
  const m = new Modell();
  for (const [x, z, f] of [[0, 0, 0xf0e7d0], [0.2, 0.12, 0xe8c24c], [-0.14, 0.2, 0xd97a6a]] as const) {
    m.quader(x, 0, z, 0.02, 0.12, 0.02, 0x5f8a3f).quader(x, 0.11, z, 0.075, 0.045, 0.075, f);
  }
  return m.geometrie();
}
export function schilf(): THREE.BufferGeometry {
  const m = new Modell();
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
