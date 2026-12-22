// Bäume, Felsen, Korn und Kleinkram am Boden
import type * as THREE from 'three';
import { Modell } from './bauteile.ts';

export function tanne(): THREE.BufferGeometry {
  const m = new Modell();
  m.zylinder(0, -0.2, 0, 0.09, 0.55, 0x6a4a30, { n: 5 });
  m.aktFaerb = 4;
  for (const [y, r, h, f] of [[0.22, 0.6, 0.72, 0x2f6b4a], [0.62, 0.49, 0.68, 0x37784f], [1.02, 0.37, 0.62, 0x428755], [1.4, 0.24, 0.6, 0x52965a]] as const) {
    m.rund = { x: 0, y: y - 0.1, z: 0, r: 0.8 };
    m.zylinder(0, y, 0, r, h, f, { r2: 0, n: 9, streu: 0.05 });
  }
  return m.geometrie();
}
export function eiche(): THREE.BufferGeometry {
  const m = new Modell();
  m.zylinder(0, -0.2, 0, 0.13, 0.9, 0x7a5636, { r2: 0.08, n: 6 }).balken([0, 0.45, 0], [0.26, 0.85, 0.05], 0.07, 0x7a5636);
  m.aktFaerb = 3;
  m.laub(0, 1.2, 0, 0.5, 0x7fae3e, 0.82).laub(0.36, 0.95, 0.14, 0.36, 0x6d9f38, 0.85).laub(-0.32, 0.98, -0.12, 0.37, 0x74a63a, 0.85).laub(-0.06, 0.9, 0.36, 0.29, 0x669836, 0.85);
  return m.geometrie();
}
export function birke(): THREE.BufferGeometry {
  const m = new Modell();
  m.zylinder(0, -0.2, 0, 0.065, 1.15, 0xf0eadc, { r2: 0.045, n: 6, streu: 0.12 });
  m.aktFaerb = 3;
  m.laub(0, 1.32, 0, 0.36, 0xa9c24a, 1.2).laub(0.2, 0.98, 0.1, 0.26, 0x9ab743, 0.95).laub(-0.17, 1.0, -0.08, 0.25, 0xa0bc46, 0.95);
  return m.geometrie();
}
export function busch(): THREE.BufferGeometry {
  const m = new Modell();
  m.quader(0, -0.05, 0, 0.05, 0.22, 0.05, 0x6b4a2e);
  m.aktFaerb = 3;
  m.laub(0, 0.3, 0, 0.27, 0x83ac40, 0.95).laub(0.17, 0.2, 0.09, 0.18, 0x74a03a, 0.95);
  return m.geometrie();
}
export function felsen(v: number): THREE.BufferGeometry {
  const m = new Modell(), f = [0xa7a196, 0x9a948a][v]!;
  m.kugel(0, 0.18, 0, 0.46, f, { sy: 0.85, streu: 0.13 }).kugel(0.3, 0.06, 0.2, 0.27, f, { streu: 0.13 });
  if (v) m.kugel(-0.24, 0.12, 0.2, 0.25, f, { sy: 1.5, streu: 0.13 });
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
  m.quader(0, -0.25, 0, 0.26, 0.62, 0.2, 0xbdb5a6, { oben: 0.82, streu: 0.08 });
  m.aktFaerb = 1;
  m.quader(0, 0.37, 0, 0.23, 0.13, 0.18, 0xffffff, { oben: 0.55, streu: 0.03 });
  m.quader(0, 0.12, 0, 0.27, 0.1, 0.21, 0xffffff, { streu: 0 });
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
