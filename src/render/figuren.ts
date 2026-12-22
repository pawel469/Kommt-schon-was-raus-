// Siedler, Soldaten und Waren
import type * as THREE from 'three';
import type { Beruf, Ware } from '../sim/daten.ts';
import { BALKEN, Modell } from './bauteile.ts';

const HAUT = 0xd9a57e, EISEN = 0xc2cad0, HOLZ = 0x94683c;
/** Farbe von Hut oder Schürze */
export const BERUFSFARBE: Partial<Record<Beruf, number>> = {
  traeger: 0x8a6a48, bauarbeiter: 0xe8b83a, geologe: 0x9a9a9a, pionier: 0x4f8f8a, kundschafter: 0x4f7a3c, holzfaeller: 0x9c4a2c, foerster: 0x4a7a38,
  saeger: 0xc08a50, steinmetz: 0xb8b2a6, fischer: 0x5a86a0, wasserholer: 0x6aa6c8, bauer: 0xe2c25a, mueller: 0xf4eee0, baecker: 0xffffff,
  zuechter: 0xb07a5c, metzger: 0xd86a5a, brauer: 0xb8862c, bergmann: 0x3c3a38, schmelzer: 0x5a4a40, schmied: 0x4a4038, priester: 0x8fdcf0, heiler: 0xf2f2ea, haendler: 0x3f6f8f,
};

export function figur(b: Beruf, truppe = -1): THREE.BufferGeometry {
  const m = new Modell();
  const soldat = b === 'schwert' || b === 'bogen' || b === 'hauptmann';
  // Beine
  m.aktTeil = 1; m.glied(-0.075, 0, 0.01, 0.115, 0.36, 0.125, soldat ? 0x6a5a48 : 0xb9a37c, 1.1, 6).glied(-0.075, 0, 0.035, 0.13, 0.13, 0.2, 0x5a3f2a, 0.8, 6);
  m.aktTeil = 2; m.glied(0.075, 0, 0.01, 0.115, 0.36, 0.125, soldat ? 0x6a5a48 : 0xb9a37c, 1.1, 6).glied(0.075, 0, 0.035, 0.13, 0.13, 0.2, 0x5a3f2a, 0.8, 6);
  m.aktTeil = 0;
  // Rumpf: Kittel in Volksfarbe
  m.aktFaerb = 1;
  m.glied(0, 0.22, 0, 0.35, 0.46, 0.25, 0xf6f6f6, 0.78);
  m.aktFaerb = 0; m.glied(0, 0.63, 0, 0.17, 0.06, 0.16, 0xd9ccb0, 0.8); m.aktFaerb = 1; // Hemdkragen
  if (b === 'priester' || b === 'heiler' || b === 'haendler') m.glied(0, 0.08, 0, 0.44, 0.24, 0.34, 0xf2f2f2, 0.85);
  m.aktFaerb = 0;
  m.glied(0, 0.36, 0, 0.345, 0.045, 0.25, 0x5f4229);
  // Kopf
  m.mass = 0.8; m.oy = 0.66 * 0.2; // kleinerer Kopf samt Hut, sonst wirkt die Figur wie eine Puppe
  m.kugel(0, 0.79, 0, 0.15, HAUT, { n: 1, streu: 0.02, sy: 1.12 });
  for (const s of [-1, 1]) m.kugel(s * 0.054, 0.8, 0.139, 0.016, 0x2c2620, { sy: 1.1, streu: 0 }).kugel(s * 0.148, 0.79, -0.005, 0.035, HAUT, { sy: 1.2, streu: 0 }).balken([s * 0.03, 0.858, 0.142], [s * 0.085, 0.846, 0.13], 0.014, 0x5a3a28); // Augen und Ohren
  m.kugel(0, 0.765, 0.15, 0.022, 0xe2a47e, { streu: 0 });
  if (['holzfaeller', 'schmied', 'bergmann', 'geologe', 'fischer', 'brauer'].includes(b)) m.quader(0, 0.665, 0.085, 0.17, 0.11, 0.1, b === 'geologe' ? 0xd8d4cc : 0x6b4226, { oben: 1.2 });
  if (!soldat) { m.kugel(0, 0.85, -0.042, 0.155, [0x8a5a34, 0xc79a4e, 0x5a3b28, 0xb0683a][b.length % 4]!, { n: 1, streu: 0.03 }); }
  // Kopfbedeckung
  m.aktFaerb = 2;
  if (b === 'haendler') m.zylinder(0, 0.84, 0, 0.27, 0.035, 0xffffff, { n: 9 }).zylinder(0, 0.87, 0, 0.13, 0.17, 0xffffff, { r2: 0.11, n: 8 });
  else if (b === 'kundschafter') m.zylinder(0, 0.83, -0.01, 0.2, 0.16, 0xffffff, { r2: 0.1, n: 9 }).zylinder(0, 0.99, -0.03, 0.1, 0.14, 0xffffff, { r2: 0.01, n: 8 }).balken([0.12, 0.92, -0.04], [0.24, 1.14, -0.16], 0.035, 0xffffff);
  else if (b === 'bauer' || b === 'fischer' || b === 'foerster' || b === 'wasserholer') {
    m.zylinder(0, 0.84, 0, 0.25, 0.035, 0xffffff, { n: 8 }).zylinder(0, 0.87, 0, 0.14, 0.11, 0xffffff, { r2: 0.09, n: 8 });
  } else if (b === 'baecker' || b === 'mueller') m.zylinder(0, 0.86, 0, 0.12, 0.12, 0xffffff, { r2: 0.16, n: 8 });
  else if (b === 'priester') m.zylinder(0, 0.84, 0, 0.16, 0.34, 0xffffff, { r2: 0, n: 7 });
  else if (soldat) {
    if (truppe !== 0 && truppe !== 2) m.zylinder(0, 0.82, 0, 0.165, 0.09, 0xffffff, { r2: 0.15, n: 8 }).zylinder(0, 0.91, 0, 0.15, 0.1, 0xffffff, { r2: 0.03, n: 8 });
    if (truppe < 0 || truppe === 3) m.quader(0, 0.76, 0.14, 0.04, 0.1, 0.03, 0xffffff);
    if (truppe === 0) { m.aktFaerb = 0; m.zylinder(0, 0.83, -0.02, 0.19, 0.27, 0x3c6636, { r2: 0.02, n: 7 }).quader(0, 0.64, -0.1, 0.3, 0.22, 0.12, 0x3c6636).quader(0, 0.2, -0.14, 0.34, 0.5, 0.04, 0x345a30, { oben: 0.7 }).balken([0.1, 0.92, 0], [0.2, 1.12, -0.12], 0.035, 0xf2ead8); }
    if (truppe === 1) { m.aktFaerb = 0; m.balken([0, 0.95, 0], [0, 1.14, -0.1], 0.07, 0xf4f8fa).quader(0, 0.6, 0, 0.36, 0.07, 0.26, 0xdfe8ec); }
    if (truppe === 2) { m.aktFaerb = 0; m.zylinder(0, 0.88, 0, 0.27, 0.035, 0xe6c566, { n: 9 }).zylinder(0, 0.9, 0, 0.16, 0.13, 0xe6c566, { r2: 0.1, n: 8 }); }
    if (truppe === 3) { m.aktFaerb = 0; for (const s of [-1, 1]) m.balken([s * 0.13, 0.9, 0], [s * 0.27, 1.06, 0.02], 0.05, 0xefe6d2); }
    if (b === 'hauptmann') { m.aktFaerb = 1; m.quader(0, 0.98, -0.02, 0.05, 0.16, 0.26, 0xffffff, { oben: 0.8 }); }
  } else m.zylinder(0, 0.84, 0, 0.15, 0.1, 0xffffff, { r2: 0.09, n: 7 });
  m.mass = 1; m.oy = 0;
  if (['schmied', 'schmelzer', 'metzger', 'baecker', 'mueller', 'brauer', 'saeger', 'steinmetz'].includes(b)) { m.aktFaerb = b === 'schmied' || b === 'schmelzer' ? 0 : 2; m.quader(0, 0.24, 0.1, 0.24, 0.36, 0.05, m.aktFaerb ? 0xf0f0f0 : 0x5b3f2a); }
  // Arme
  for (const [t, s] of [[3, 1], [4, -1]] as const) {
    m.aktTeil = t; m.aktFaerb = 1;
    m.glied(s * 0.175, 0.43, 0, 0.095, 0.24, 0.11, 0xdedede, 1.1, 6);
    m.aktFaerb = 0;
    m.glied(s * 0.18, 0.36, 0, 0.078, 0.1, 0.088, 0xd9ccb0, 1.05, 6).glied(s * 0.182, 0.29, 0, 0.062, 0.09, 0.07, HAUT, 1.05, 6);
  }
  // Gerät in der rechten Hand; zeigt bei hängendem Arm nach vorn
  m.aktTeil = 3;
  const x = 0.195, y = 0.35;
  const stiel = (l: number, f = HOLZ): void => { m.balken([x, y, -0.12], [x, y, l], 0.035, f); };
  if (b === 'holzfaeller' || b === 'metzger') { stiel(0.36); m.quader(x, y - 0.14, 0.32, 0.03, 0.17, 0.1, EISEN); }
  else if (b === 'bauarbeiter' || b === 'schmied' || b === 'geologe') { stiel(0.26); m.quader(x, y - 0.08, 0.27, 0.08, 0.17, 0.08, 0x83898e); }
  else if (b === 'steinmetz' || b === 'bergmann') { stiel(0.36); m.balken([x, y - 0.2, 0.28], [x, y, 0.37], 0.045, 0x8b9298).balken([x, y, 0.37], [x, y + 0.2, 0.28], 0.045, 0x8b9298); }
  else if (b === 'kundschafter') m.balken([x, y - 0.32, 0.02], [x, y + 0.62, 0.06], 0.035, HOLZ).kugel(x, y + 0.64, 0.06, 0.045, 0xe8b84a, { streu: 0 });
  else if (b === 'pionier') { stiel(0.42); m.quader(x, y - 0.06, 0.46, 0.14, 0.025, 0.17, 0x9aa2a8); }
  else if (b === 'bauer') { stiel(0.45); m.balken([x, y, 0.45], [x - 0.3, y - 0.05, 0.38], 0.045, EISEN); }
  else if (b === 'fischer') { stiel(0.95, 0xb99a62); m.balken([x, y, 0.95], [x, y - 0.55, 1.0], 0.01, 0xe8e8e8); }
  else if (b === 'saeger') { m.quader(x, y - 0.06, 0.2, 0.02, 0.1, 0.42, EISEN); }
  else if (b === 'foerster') { m.quader(x, y - 0.08, 0.05, 0.16, 0.13, 0.16, 0x7a5230, { oben: 1.2 }).zylinder(x, y + 0.03, 0.05, 0.09, 0.22, 0x4d8038, { r2: 0, n: 5 }); }
  else if (b === 'wasserholer') { m.zylinder(x, y - 0.2, 0.03, 0.07, 0.16, 0x8a6138, { r2: 0.09, n: 7, deckel: 0x4f8fb0 }); }
  else if (b === 'priester') { m.balken([x, y - 0.35, 0.03], [x, y + 0.62, 0.03], 0.04, HOLZ).kugel(x, y + 0.68, 0.03, 0.075, 0x8fdcf0, { n: 0 }); }
  else if (truppe === 1) {
    m.balken([x, y, -0.45], [x, y, 0.95], 0.035, 0xb99a62).quader(x, y - 0.02, 1.02, 0.03, 0.05, 0.24, 0xe6edf2).balken([x, y, 0.95], [x, y - 0.1, 0.84], 0.03, EISEN).balken([x, y, 0.95], [x, y + 0.1, 0.84], 0.03, EISEN);
    m.aktTeil = 4; m.aktFaerb = 1; m.quader(-0.27, 0.3, 0.04, 0.05, 0.24, 0.24, 0xf4f4f4);
  } else if (truppe === 2) {
    m.balken([x, y, -0.3], [x, y, 0.5], 0.045, HOLZ).balken([x, y, 0.5], [x, y - 0.06, 0.58], 0.025, 0x4a4a4a).balken([x, y - 0.06, 0.58], [x, y - 0.3, 0.78], 0.085, 0x6e4a2a).balken([x, y - 0.24, 0.73], [x, y - 0.3, 0.78], 0.1, EISEN);
  } else if (b === 'schwert' || b === 'hauptmann') {
    m.quader(x, y - 0.02, 0.07, 0.05, 0.05, 0.03, 0x8a6a2c).quader(x, y - 0.075, 0.09, 0.03, 0.17, 0.03, 0xb48a36);
    m.quader(x, y - 0.03, b === 'hauptmann' ? 0.36 : 0.32, 0.022, 0.065, b === 'hauptmann' ? 0.54 : 0.44, 0xd9e0e6);
    m.aktTeil = 4; m.aktFaerb = 1;
    if (truppe === 3) m.quader(-0.27, 0.08, 0.06, 0.06, 0.72, 0.46, 0xf4f4f4, { streu: 0.02 }); else m.quader(-0.27, 0.24, 0.04, 0.05, 0.36, 0.3, 0xf4f4f4, { oben: 1.0, streu: 0.02 });
    m.aktFaerb = 0; m.quader(-0.3, 0.38, 0.04, 0.05, 0.09, 0.09, EISEN);
  } else if (b === 'bogen') {
    m.aktTeil = 4;
    m.balken([-0.2, 0.34, 0.02], [-0.2, 0.36, 0.36], 0.03, 0x7a4f28).balken([-0.2, 0.33, -0.3], [-0.2, 0.27, -0.16], 0.035, 0x7a4f28);
    m.balken([-0.2, 0.27, -0.2], [-0.2, 0.27, 0.22], 0.04, 0x7a4f28).balken([-0.2, 0.27, 0.22], [-0.2, 0.36, 0.36], 0.035, 0x7a4f28).balken([-0.2, 0.36, -0.32], [-0.2, 0.36, 0.36], 0.008, 0xf0f0e0);
    m.aktTeil = 0; m.quader(0.05, 0.42, -0.15, 0.11, 0.32, 0.09, 0x7a5230).quader(0.05, 0.74, -0.15, 0.08, 0.06, 0.06, 0xe8e0d0);
  }
  m.aktTeil = 0; m.aktFaerb = 0;
  if (b === 'kundschafter') { m.aktFaerb = 2; m.quader(0, 0.2, -0.145, 0.36, 0.48, 0.04, 0xe8e8e8, { oben: 0.72 }); m.aktFaerb = 0; m.quader(0, 0.4, -0.2, 0.24, 0.2, 0.1, 0x8a5f38).zylinder(0, 0.6, -0.2, 0.05, 0.05, 0xd9ccb0, { n: 8 }); }
  if (b === 'geologe') m.quader(0, 0.36, -0.17, 0.24, 0.27, 0.13, 0x7a5a3a);
  if (b === 'pionier' || b === 'hauptmann') {
    m.balken([-0.08, 0.35, -0.15], [-0.08, 1.32, -0.17], 0.03, BALKEN);
    m.aktFaerb = 1; m.quader(0.07, 1.06, -0.17, 0.28, 0.22, 0.015, 0xffffff, { streu: 0 });
  }
  if (b === 'hauptmann') { m.aktFaerb = 1; m.quader(0, 0.14, -0.145, 0.34, 0.52, 0.035, 0xd8d8d8, { oben: 0.75 }); }
  return m.geometrie();
}

/** Packesel, Blick nach +z; Decke in Volksfarbe */
export function esel(): THREE.BufferGeometry {
  const m = new Modell(), fell = 0x8c8279;
  for (const [t, x, z] of [[1, -0.1, 0.24], [2, 0.1, 0.24], [2, -0.1, -0.26], [1, 0.1, -0.26]] as const) {
    m.aktTeil = t; m.quader(x, 0, z, 0.085, 0.38, 0.1, 0x7a7068).quader(x, 0, z, 0.095, 0.07, 0.11, 0x3a332c);
  }
  m.aktTeil = 0;
  m.quader(0, 0.34, 0, 0.32, 0.32, 0.74, fell, { oben: 0.86, streu: 0.05 });
  m.balken([0, 0.56, 0.3], [0, 0.86, 0.52], 0.17, fell).quader(0, 0.78, 0.6, 0.17, 0.19, 0.24, fell).quader(0, 0.77, 0.74, 0.13, 0.13, 0.14, 0xd8d0c4);
  for (const s of [-1, 1]) m.balken([s * 0.06, 0.95, 0.52], [s * 0.1, 1.2, 0.47], 0.055, 0x6f655d).quader(s * 0.09, 0.87, 0.66, 0.02, 0.04, 0.04, 0x1c1713);
  m.balken([0, 0.62, 0.24], [0, 0.96, 0.46], 0.05, 0x4a423b).balken([0, 0.6, -0.37], [0, 0.26, -0.46], 0.04, 0x4a423b);
  m.aktFaerb = 1; m.quader(0, 0.655, -0.04, 0.33, 0.035, 0.44, 0xffffff).quader(-0.17, 0.44, -0.04, 0.02, 0.24, 0.44, 0xe8e8e8).quader(0.17, 0.44, -0.04, 0.02, 0.24, 0.44, 0xe8e8e8);
  m.aktFaerb = 0;
  for (const s of [-1, 1]) m.quader(s * 0.26, 0.36, -0.04, 0.15, 0.24, 0.32, 0xa9794a, { oben: 1.12, streu: 0.08 });
  return m.geometrie();
}

/** Handelsboot; Segel in Naturton, Wimpel golden */
export function boot(): THREE.BufferGeometry {
  const m = new Modell(), holz = 0x7d5633;
  m.quader(0, -0.12, 0, 0.62, 0.34, 1.7, holz, { oben: 1.25, streu: 0.05 }).quader(0, -0.08, 0.98, 0.34, 0.42, 0.4, holz, { oben: 1.2 }).quader(0, -0.08, -0.98, 0.42, 0.42, 0.36, holz, { oben: 1.2 });
  m.quader(0, 0.2, 0, 0.6, 0.03, 1.5, 0xa9794a).balken([0, 0.2, 0.1], [0, 2.1, 0.1], 0.07, 0x4a3520).balken([-0.75, 1.75, 0.12], [0.75, 1.75, 0.12], 0.05, 0x4a3520);
  for (let i = 0; i < 5; i++) m.quader(-0.56 + i * 0.28, 0.72, 0.15, 0.28, 1.02, 0.03, i & 1 ? 0xc9973f : 0xf1e8d2, { streu: 0.02 });
  m.quader(0.2, 2.0, 0.1, 0.36, 0.14, 0.02, 0xe0b84c).fass(-0.12, 0.22, -0.5, 0.7).quader(0.14, 0.22, -0.55, 0.24, 0.22, 0.24, 0x94683c);
  return m.geometrie();
}

/** Ruderboot der Fischer */
export function kahn(): THREE.BufferGeometry {
  const m = new Modell(), holz = 0x8a5f38;
  m.quader(0, -0.1, 0, 0.5, 0.26, 1.15, holz, { oben: 1.25, streu: 0.05 }).quader(0, -0.06, 0.66, 0.26, 0.3, 0.26, holz, { oben: 1.2 }).quader(0, -0.06, -0.62, 0.36, 0.28, 0.2, holz, { oben: 1.2 });
  m.quader(0, 0.14, 0, 0.5, 0.02, 1.0, 0x5d3f24).quader(0, 0.17, -0.1, 0.54, 0.04, 0.16, 0xb08a58);
  for (const s of [-1, 1]) m.balken([s * 0.24, 0.24, 0.05], [s * 0.72, -0.02, 0.2], 0.035, 0xb99a62).quader(s * 0.74, -0.06, 0.21, 0.16, 0.03, 0.09, 0xb99a62);
  m.quader(0, 0.16, 0.38, 0.3, 0.07, 0.26, 0xa9b3a0, { streu: 0.1 });
  return m.geometrie();
}

const BAUE: Record<Ware, (m: Modell) => void> = {
  stamm: (m) => m.balken([-0.36, 0.08, 0], [0.36, 0.08, 0], 0.13, 0x7d5633).quader(0.365, 0.02, 0, 0.012, 0.12, 0.12, 0xd8ae72).quader(-0.365, 0.02, 0, 0.012, 0.12, 0.12, 0xd8ae72),
  brett: (m) => m.quader(0, 0, 0, 0.62, 0.045, 0.17, 0xdcb47a).quader(0, 0.05, 0.01, 0.6, 0.045, 0.16, 0xcfa468),
  stein: (m) => m.quader(0, 0, 0, 0.27, 0.19, 0.22, 0xbab4a8, { oben: 0.88, streu: 0.1 }),
  fisch: (m) => m.quader(0, 0.02, 0, 0.3, 0.1, 0.06, 0x8fb0c4, { oben: 0.7 }).quader(-0.19, 0.0, 0, 0.09, 0.14, 0.03, 0x6f93aa).quader(0.02, 0.0, 0.08, 0.26, 0.09, 0.05, 0x9fbccd),
  korn: (m) => m.zylinder(0, 0, 0, 0.09, 0.17, 0xd9b44a, { r2: 0.05, n: 6 }).zylinder(0, 0.17, 0, 0.05, 0.16, 0xe6c55a, { r2: 0.13, n: 6 }),
  mehl: (m) => m.quader(0, 0, 0, 0.2, 0.24, 0.17, 0xf0e8d6, { oben: 0.72 }).quader(0, 0.24, 0, 0.09, 0.05, 0.08, 0xd8cdb4),
  brot: (m) => m.kugel(0, 0.08, 0, 0.13, 0xc98a45, { sy: 0.65 }).kugel(0.15, 0.07, 0.05, 0.11, 0xb97a3a, { sy: 0.65 }),
  wasser: (m) => m.zylinder(0, 0, 0, 0.1, 0.2, 0x8a6138, { r2: 0.13, n: 8, deckel: 0x55a0c8 }),
  schwein: (m) => m.quader(0, 0.06, 0, 0.3, 0.17, 0.17, 0xeaa79d).quader(0.19, 0.09, 0, 0.11, 0.12, 0.12, 0xe0968b).quader(-0.09, 0, 0, 0.05, 0.07, 0.15, 0xd98e84).quader(0.09, 0, 0, 0.05, 0.07, 0.15, 0xd98e84),
  fleisch: (m) => m.quader(0, 0.02, 0, 0.23, 0.14, 0.13, 0xb8483a, { oben: 0.75 }).quader(0.16, 0.06, 0, 0.13, 0.04, 0.04, 0xf2ead8),
  bier: (m) => m.fass(0, 0, 0, 0.8),
  kohle: (m) => m.kugel(0, 0.07, 0, 0.1, 0x2b2927).kugel(0.13, 0.06, 0.05, 0.08, 0x34312f).kugel(-0.1, 0.06, 0.07, 0.08, 0x1f1d1c),
  eisenerz: (m) => m.kugel(0, 0.07, 0, 0.11, 0xa8613c, { streu: 0.2 }).kugel(0.13, 0.06, 0.04, 0.08, 0x8a7a70, { streu: 0.2 }).kugel(-0.11, 0.06, 0.05, 0.08, 0xb06a42),
  golderz: (m) => m.kugel(0, 0.07, 0, 0.11, 0x9a8f80, { streu: 0.2 }).kugel(0.13, 0.06, 0.04, 0.08, 0xe2b93a, { streu: 0.2 }).kugel(-0.11, 0.06, 0.05, 0.08, 0xd4a62c),
  eisen: (m) => m.quader(0, 0, 0, 0.3, 0.09, 0.12, 0x9fabb5, { oben: 0.8 }).quader(0.02, 0.09, 0, 0.27, 0.08, 0.1, 0xb4c0c9, { oben: 0.8 }),
  gold: (m) => m.quader(0, 0, 0, 0.3, 0.09, 0.12, 0xe8b730, { oben: 0.8 }).quader(0.02, 0.09, 0, 0.27, 0.08, 0.1, 0xf6cd4c, { oben: 0.8 }),
  axt: (m) => m.balken([-0.2, 0.04, 0], [0.2, 0.04, 0], 0.035, HOLZ).quader(0.16, 0.02, 0.06, 0.1, 0.03, 0.13, EISEN),
  saege: (m) => m.quader(0, 0.02, 0, 0.42, 0.03, 0.1, EISEN).quader(-0.24, 0.0, 0, 0.09, 0.07, 0.12, HOLZ),
  picke: (m) => m.balken([-0.2, 0.04, 0], [0.18, 0.04, 0], 0.035, HOLZ).balken([0.1, 0.05, -0.18], [0.2, 0.05, 0], 0.045, 0x8b9298).balken([0.2, 0.05, 0], [0.1, 0.05, 0.18], 0.045, 0x8b9298),
  hammer: (m) => m.balken([-0.16, 0.04, 0], [0.15, 0.04, 0], 0.035, HOLZ).quader(0.16, 0, 0, 0.09, 0.09, 0.18, 0x83898e),
  sense: (m) => m.balken([-0.28, 0.04, 0], [0.24, 0.04, 0], 0.03, HOLZ).balken([0.24, 0.05, 0], [0.1, 0.05, 0.27], 0.04, EISEN),
  angel: (m) => m.balken([-0.32, 0.03, 0], [0.34, 0.1, 0], 0.025, 0xb99a62).kugel(-0.18, 0.05, 0, 0.05, 0x7a4f28),
  schaufel: (m) => m.balken([-0.26, 0.04, 0], [0.14, 0.04, 0], 0.035, HOLZ).quader(0.24, 0.02, 0, 0.19, 0.03, 0.15, 0x9aa2a8),
  schwert: (m) => m.quader(0.07, 0.03, 0, 0.42, 0.02, 0.06, 0xdfe6ec).quader(-0.15, 0.02, 0, 0.03, 0.04, 0.18, 0xb48a36).quader(-0.22, 0.02, 0, 0.12, 0.04, 0.04, 0x5a3a22),
  bogen: (m) => m.balken([-0.26, 0.04, 0.1], [-0.12, 0.04, 0], 0.03, 0x7a4f28).balken([-0.12, 0.04, 0], [0.12, 0.04, 0], 0.035, 0x7a4f28).balken([0.12, 0.04, 0], [0.26, 0.04, 0.1], 0.03, 0x7a4f28).balken([-0.26, 0.04, 0.1], [0.26, 0.04, 0.1], 0.01, 0xf0f0e0),
};
export function warenModell(w: Ware): THREE.BufferGeometry { const m = new Modell(); BAUE[w](m); return m.geometrie(); }
