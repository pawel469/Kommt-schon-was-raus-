// Modelle der Wildnis: Funde, freie Dörfer, Räuberlager, Wolfsbau und Wölfe. Mitte = Feldmitte des Ortes.
import type * as THREE from 'three';
import { BALKEN, DACH, Modell, STEIN } from './bauteile.ts';
import { ART } from './oberflaeche.ts';

export interface Ortsmodell { geo: THREE.BufferGeometry; gruen?: THREE.BufferGeometry; feuer?: [number, number, number]; hoehe: number }
const HOLZ = 0x94683c, FELS = 0xb9b2a2, LEDER = 0xb08a62, PLANE = 0xe2d3ae;

function lagerfeuer(m: Modell, x: number, z: number): void {
  for (let i = 0; i < 8; i++) { const a = i * 0.785; m.brocken(x + Math.cos(a) * 0.27, 0.03, z + Math.sin(a) * 0.27, 0.075, FELS, 0.8); }
  for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.4; m.balken([x + Math.cos(a) * 0.2, 0.03, z + Math.sin(a) * 0.2], [x - Math.cos(a) * 0.03, 0.24, z - Math.sin(a) * 0.03], 0.06, 0x4c3524); }
  m.kugel(x, 0.1, z, 0.09, 0xffa23c, { streu: 0 });
}
/** Rundhütte mit tiefem Strohdach */
function rundhuette(m: Modell, x: number, z: number, r: number): void {
  m.zylinder(x, -0.4, z, r, 0.98, 0xf0dfb4, { n: 18, streu: 0.03 }).zylinder(x, -0.4, z, r + 0.05, 0.52, STEIN, { n: 18, streu: 0.08 });
  for (let i = 0; i < 9; i++) { const a = i * 0.698 + 0.35; m.balken([x + Math.cos(a) * r, 0.1, z + Math.sin(a) * r], [x + Math.cos(a) * r, 0.62, z + Math.sin(a) * r], 0.07, BALKEN); }
  m.zylinder(x, 0.5, z, r + 0.3, 0.42, DACH.reet, { r2: r * 0.66, n: 20, streu: 0.05 }).zylinder(x, 0.92, z, r * 0.68, 0.5, 0xd29a63, { r2: 0.07, n: 18, streu: 0.05 }).zylinder(x, 1.36, z, 0.1, 0.14, 0x8f6c46, { r2: 0.05, n: 8 });
  m.quader(x, -0.05, z + r - 0.03, 0.34, 0.58, 0.1, 0x5a3a22).quader(x, 0.52, z + r - 0.01, 0.46, 0.07, 0.14, BALKEN);
  m.kugel(x - 0.32, 0.3, z + r - 0.1, 0.07, 0x3d3024, { streu: 0 });
}
/** Zelt aus zwei schrägen Bahnen, vorn offen */
function zelt(m: Modell, x: number, z: number, b: number, h: number, l: number, farbe: number): void {
  const v = z + l / 2, r = z - l / 2;
  m.flaeche([[x - b, 0, v], [x, h, v], [x, h, r], [x - b, 0, r]].reverse() as [number, number, number][], farbe, 0.04); m.flaeche([[x + b, 0, v], [x, h, v], [x, h, r], [x + b, 0, r]], farbe, 0.04);
  m.flaeche([[x - b * 0.96, 0, v], [x, h * 0.97, v], [x, h * 0.97, r], [x - b * 0.96, 0, r]], 0x5e4c39, 0.02); m.flaeche([[x + b * 0.96, 0, v], [x, h * 0.97, v], [x, h * 0.97, r], [x + b * 0.96, 0, r]].reverse() as [number, number, number][], 0x5e4c39, 0.02);
  m.flaeche([[x - b, 0, r + 0.03], [x, h, r + 0.03], [x + b, 0, r + 0.03]], 0x6a563f, 0.02); m.flaeche([[x + b, 0, r], [x, h, r], [x - b, 0, r]], farbe, 0.03);
  m.balken([x - b * 1.05, -0.05, v + 0.02], [x + b * 0.14, h * 1.12, v + 0.02], 0.055, HOLZ).balken([x + b * 1.05, -0.05, v + 0.02], [x - b * 0.14, h * 1.12, v + 0.02], 0.055, HOLZ).balken([x, h, r - 0.1], [x, h, v + 0.12], 0.05, HOLZ);
}
function truhe(m: Modell, x: number, z: number, dreh = 0): void {
  m.quader(x, 0, z, 0.56, 0.3, 0.36, 0x8a5a30, { dreh }).quader(x, 0.3, z, 0.58, 0.13, 0.38, 0x9c6a3a, { dreh, oben: 0.82 }).quader(x, 0.25, z, 0.6, 0.05, 0.4, 0xd9a840, { dreh, streu: 0 }).quader(x + Math.sin(dreh) * 0.19, 0.18, z + Math.cos(dreh) * 0.19, 0.1, 0.14, 0.04, 0xe8b84a, { dreh, streu: 0 });
}

const FUNDBAU: ((m: Modell) => void)[] = [
  (m) => { // Karren mit gebrochenem Rad
    m.quader(0, 0.32, 0, 1.25, 0.08, 0.7, HOLZ, { dreh: 0.2 });
    for (const s of [-1, 1]) m.quader(s * 0.07, 0.4, s * 0.33, 1.25, 0.22, 0.05, 0xa9794a, { dreh: 0.2 });
    m.balken([0.55, 0.36, -0.1], [1.25, 0.06, -0.28], 0.07, HOLZ).balken([0.5, 0.36, 0.22], [1.3, 0.06, 0.1], 0.07, HOLZ);
    for (let i = 0; i < 10; i++) { const a = i * 0.628, b = a + 0.628; m.balken([-0.2 + Math.cos(a) * 0.3, 0.3 + Math.sin(a) * 0.3, 0.5], [-0.2 + Math.cos(b) * 0.3, 0.3 + Math.sin(b) * 0.3, 0.5], 0.07, 0x6b4a2c); if (i % 2 === 0) m.balken([-0.2, 0.3, 0.5], [-0.2 + Math.cos(a) * 0.28, 0.3 + Math.sin(a) * 0.28, 0.5], 0.04, HOLZ); }
    for (let i = 0; i < 7; i++) { const a = i * 0.8; m.balken([-0.75 + Math.cos(a) * 0.28, 0.05, 0.85 + Math.sin(a) * 0.28], [-0.75 + Math.cos(a + 0.8) * 0.28, 0.05, 0.85 + Math.sin(a + 0.8) * 0.28], 0.07, 0x6b4a2c); }
    for (let i = 0; i < 4; i++) m.quader(-0.15, 0.4 + i * 0.07, -0.1 + (i & 1) * 0.06, 0.8, 0.06, 0.26, 0xdcb47a, { dreh: 0.2 + i * 0.05 });
    m.brocken(0.42, 0.5, 0.05, 0.15, FELS).brocken(0.3, 0.5, -0.2, 0.13, FELS).brocken(0.65, 0.08, 0.62, 0.15, FELS);
  },
  (m) => { truhe(m, 0, 0, 0.35); m.brocken(-0.55, 0.05, -0.2, 0.26, FELS, 0.7).brocken(0.55, 0.04, -0.3, 0.2, FELS, 0.7); for (let i = 0; i < 6; i++) m.zylinder(0.15 + Math.cos(i * 2.1) * 0.24, 0, 0.38 + Math.sin(i * 2.1) * 0.1, 0.045, 0.02, 0xf0c250, { n: 10, streu: 0 }); },
  (m) => { zelt(m, -0.55, -0.45, 0.5, 0.85, 0.95, PLANE); lagerfeuer(m, 0.45, 0.35); m.stammholz(0.5, 0.09, 0.95, 0.8, 0.09).stammholz(1.05, 0.09, 0.35, 0.7, 0.09, 1.57).quader(-0.2, 0, 0.6, 0.26, 0.24, 0.22, 0xb9824c, { dreh: 0.4 }); },
  (m) => { m.quader(0, 0, 0, 0.75, 0.3, 0.42, 0xa57a48, { dreh: -0.3 }).quader(0, 0.02, 0, 0.62, 0.3, 0.32, 0x4b3625, { dreh: -0.3 }); m.quader(-0.3, 0, -0.42, 0.75, 0.05, 0.42, 0xb58850, { dreh: -0.3 });
    m.balken([-0.15, 0.2, 0], [-0.3, 0.72, 0.1], 0.045, HOLZ).quader(-0.3, 0.66, 0.1, 0.24, 0.1, 0.1, 0xaab3ba).balken([0.1, 0.2, 0], [0.28, 0.75, -0.05], 0.045, HOLZ).quader(0.32, 0.66, -0.05, 0.05, 0.18, 0.16, 0xc2cad0).balken([0.55, 0.03, 0.5], [0.1, 0.03, 0.75], 0.045, HOLZ).quader(0.02, 0, 0.8, 0.2, 0.03, 0.18, 0xaab3ba, { dreh: 0.5 }); },
  (m) => { m.aktArt = ART.fels; m.quader(0, -0.3, 0, 0.62, 1.95, 0.4, 0xb4b0a4, { oben: 0.62, dreh: 0.15 }); m.aktArt = -1;
    for (let i = 0; i < 4; i++) m.quader(0.02 + (i & 1 ? 0.05 : -0.05), 0.35 + i * 0.27, 0.19 - i * 0.012, 0.16, 0.05, 0.05, 0x7ff0e6, { streu: 0 }).quader(0.02, 0.29 + i * 0.27, 0.19 - i * 0.012, 0.045, 0.18, 0.05, 0x7ff0e6, { streu: 0 });
    for (let i = 0; i < 7; i++) { const a = i * 0.9; m.brocken(Math.cos(a) * 0.95, 0.03, Math.sin(a) * 0.8, 0.13 + (i % 3) * 0.05, FELS, 0.8); } },
  (m) => { m.bohlen(-0.1, 0, -0.25, 1.15, 0.72, 0.85, 0x9b7a55); m.dach(-0.1, 0.72, -0.25, 1.15, 0.55, 0.85, DACH.reet, { giebel: 0x8b6b48 }); m.tuer(-0.25, 0.19, 0.5, 0.3).fenster(0.22, 0.3, 0.18);
    m.quader(0.85, 0.3, 0.35, 0.6, 0.05, 0.4, HOLZ).quader(0.62, 0, 0.35, 0.06, 0.3, 0.34, HOLZ).quader(1.08, 0, 0.35, 0.06, 0.3, 0.34, HOLZ).quader(0.85, 0.355, 0.35, 0.44, 0.012, 0.28, 0xf6ebcb, { dreh: 0.1, streu: 0 }).balken([0.72, 0.37, 0.3], [0.95, 0.37, 0.4], 0.02, 0xb4503a); },
];

const speicher = new Map<string, Ortsmodell>();
export function ortsmodell(art: string, fund: number, farbe: string): Ortsmodell {
  const k = art + (art === 'fund' ? fund : '') + farbe, da = speicher.get(k); if (da) return da;
  const m = new Modell(); let feuer: [number, number, number] | undefined;
  if (art === 'fund') { FUNDBAU[fund]!(m); if (fund === 2) feuer = [0.45, 0.2, 0.35]; }
  else if (art === 'dorf') {
    rundhuette(m, -2, -1, 0.72); rundhuette(m, 0, -2.05, 0.85); rundhuette(m, 2, -1, 0.66); lagerfeuer(m, 0.1, 0.75); feuer = [0.1, 0.2, 0.75];
    m.zaun(-3, 0.2, -3, 2).zaun(-3, 2, -1.2, 2.6).zaun(3, 0.2, 3, 2).zaun(3, 2, 1.2, 2.6);
    m.stammholz(0.1, 0.09, 1.4, 0.9, 0.1).stammholz(-0.75, 0.09, 0.8, 0.7, 0.1, 1.5).fass(2.2, 0, 0.15).fass(2.5, 0, 0.3, 0.8).quader(-1.9, 0, 0.35, 0.34, 0.28, 0.3, HOLZ, { dreh: 0.3 });
    m.aktFaerb = 3; for (const [x, z, r] of [[-2.7, -0.2, 0.28], [2.75, -0.35, 0.24], [-1.15, -2.3, 0.3], [1.2, -2.4, 0.26]] as const) m.krone(x, r * 0.8, z, r, 0x7ba04c, 0.95, 18); m.aktFaerb = 0;
    m.balken([-1.15, 0, 1.0], [-1.15, 1.75, 1.0], 0.07, HOLZ); if (farbe) m.quader(-0.88, 1.28, 1.0, 0.5, 0.36, 0.02, parseInt(farbe.slice(1), 16), { streu: 0 }); else m.quader(-0.88, 1.28, 1.0, 0.5, 0.36, 0.02, 0xf1e8d2, { streu: 0 });
  } else if (art === 'raeuber') {
    zelt(m, -2, 0, 0.72, 1.15, 1.35, 0x9a7f62); zelt(m, 0, -2, 0.85, 1.35, 1.5, 0x8a5b4a); zelt(m, 2, 0, 0.7, 1.1, 1.3, LEDER); lagerfeuer(m, 0, 0.8); feuer = [0, 0.2, 0.8];
    // Spitze Pfähle rundum, vorn offen
    for (let i = 0; i < 34; i++) { const a = -0.55 - (i / 33) * 4.15 + 0.98, x = Math.cos(a) * 3.35, z = -Math.sin(a) * -3.1 - 0.2; if (z > 1.9) continue; const h = 0.85 + ((i * 37) % 11) * 0.03; m.zylinder(x, -0.3, z, 0.1, h + 0.3, 0x8d6b48, { n: 7 }).zylinder(x, h, z, 0.1, 0.24, 0xc49a66, { r2: 0.01, n: 7 }); }
    truhe(m, 1.05, 1.15, -0.5); m.fass(-1.1, 0, 1.3).fass(-1.4, 0, 1.1, 0.9).stammholz(0, 0.09, 1.55, 0.9, 0.1);
    m.balken([-0.95, 0, -0.9], [-0.95, 2.1, -0.9], 0.07, 0x5d4530).quader(-0.65, 1.5, -0.9, 0.58, 0.46, 0.02, 0x3a3634, { streu: 0 }).kugel(-0.65, 1.76, -0.88, 0.09, 0xf0e8d6, { streu: 0 }).balken([-0.8, 1.56, -0.88], [-0.5, 1.7, -0.88], 0.035, 0xf0e8d6).balken([-0.8, 1.7, -0.88], [-0.5, 1.56, -0.88], 0.035, 0xf0e8d6);
  } else {
    // Höhle unter Felsblöcken
    m.brocken(-1.15, 0.35, -1.0, 0.95, FELS, 1).brocken(1.1, 0.35, -1.05, 0.9, 0xb0a998, 1).brocken(0, 1.25, -1.15, 1.05, 0xbfb8a6, 0.6).brocken(0, 0.5, -1.9, 1.1, FELS, 0.9).brocken(-1.95, 0.1, -0.4, 0.45, FELS, 0.8).brocken(1.9, 0.1, -0.35, 0.5, FELS, 0.8);
    m.aktArt = 0; m.kugel(0, 0.25, -0.82, 0.56, 0x231d1a, { streu: 0, sy: 1.05 }); m.aktArt = -1;
    for (const [x, z, a] of [[0.7, 0.6, 0.4], [-0.6, 0.8, 1.9], [0.1, 1.15, 2.7]] as const) m.balken([x, 0.04, z], [x + Math.cos(a) * 0.34, 0.04, z + Math.sin(a) * 0.34], 0.05, 0xf2ead8).kugel(x, 0.045, z, 0.05, 0xf2ead8, { streu: 0 }).kugel(x + Math.cos(a) * 0.34, 0.045, z + Math.sin(a) * 0.34, 0.05, 0xf2ead8, { streu: 0 });
    m.aktFaerb = 3; for (const [x, z, r] of [[-1.75, -1.5, 0.45], [1.85, -1.55, 0.4], [0.5, -2.7, 0.45]] as const) m.krone(x, r * 0.8, z, r, 0x66894a, 0.95, 22); m.aktFaerb = 0;
  }
  let h = 0; for (let i = 1; i < m.pos.length; i += 3) h = Math.max(h, m.pos[i]!);
  const g: Ortsmodell = { ...m.geteilt(), hoehe: h }; if (feuer) g.feuer = feuer;
  speicher.set(k, g); return g;
}

/** Wolf, Blick nach +z; Beine wie bei den Leuten bewegt */
export function wolf(): THREE.BufferGeometry {
  const m = new Modell(), fell = 0x9a958c, hell = 0xd6d0c2, dunkel = 0x6d675f;
  for (const [t, x, z] of [[1, -0.075, 0.2], [2, 0.075, 0.2], [2, -0.075, -0.24], [1, 0.075, -0.24]] as const) {
    m.aktTeil = t; m.form(x, 0, z, [[0.03, 0.022, 0.025], [0.13, 0.02, 0.024, 0, z < 0 ? -0.02 : 0], [0.24, 0.038, 0.05], [0.36, 0.05, 0.075]], fell, { n: 9 }).form(x, 0, z + 0.015, [[0, 0.028, 0.042], [0.02, 0.032, 0.046], [0.045, 0.02, 0.025], [0.05, 0, 0]], hell, { n: 8 });
  }
  m.aktTeil = 0;
  m.form(0, 0.42, 0, [[-0.35, 0, 0, 0, -0.03], [-0.32, 0.06, 0.07, 0, -0.03], [-0.24, 0.1, 0.12, 0, -0.01], [-0.06, 0.1, 0.115, 0, 0.02], [0.12, 0.125, 0.155], [0.24, 0.115, 0.145, 0, -0.03], [0.32, 0.07, 0.08, 0, -0.08], [0.34, 0, 0, 0, -0.1]], fell, { achse: 'z', n: 16 });
  m.form(0, 0.39, 0, [[0.02, 0.06, 0.08, 0, 0.05], [0.16, 0.1, 0.12, 0, 0.022], [0.27, 0.085, 0.11, 0, -0.02], [0.33, 0.04, 0.05, 0, -0.05], [0.345, 0, 0, 0, -0.06]], hell, { achse: 'z', n: 12 }); // heller Kragen
  m.form(0, 0.47, 0, [[-0.28, 0.03, 0.03, 0, 0.0], [-0.1, 0.07, 0.06, 0, 0.012], [0.12, 0.095, 0.1, 0, -0.016], [0.22, 0.07, 0.09, 0, -0.045]], dunkel, { achse: 'z', n: 12 }); // Rückenfell
  m.form(0, 0.6, 0, [[0.2, 0, 0, 0, 0.03], [0.23, 0.08, 0.09, 0, 0.015], [0.31, 0.1, 0.1], [0.38, 0.082, 0.08, 0, 0.008], [0.42, 0.05, 0.052, 0, 0.022], [0.5, 0.036, 0.036, 0, 0.032], [0.535, 0.02, 0.022, 0, 0.032], [0.545, 0, 0, 0, 0.03]], fell, { achse: 'z', n: 14 });
  m.form(0, 0.575, 0, [[0.36, 0.05, 0.03], [0.44, 0.042, 0.03, 0, 0.004], [0.52, 0.03, 0.022, 0, 0.006], [0.53, 0, 0]], hell, { achse: 'z', n: 10 }).kugel(0, 0.583, 0.545, 0.017, 0x25201d, { streu: 0 });
  for (const s of [-1, 1]) m.form(s * 0.058, 0.67, 0.27, [[0, 0.036, 0.022], [0.06, 0.028, 0.016, s * 0.006], [0.12, 0, 0, s * 0.012]], dunkel, { n: 8 }).kugel(s * 0.052, 0.618, 0.392, 0.013, 0xf0c040, { streu: 0 });
  m.form(0, 0.4, 0, [[-0.66, 0, 0, 0, 0.17], [-0.63, 0.022, 0.024, 0, 0.155], [-0.53, 0.05, 0.055, 0, 0.1], [-0.42, 0.045, 0.048, 0, 0.03], [-0.3, 0.025, 0.03, 0, -0.02]], fell, { achse: 'z', n: 10 }).form(0, 0.4, 0, [[-0.665, 0, 0, 0, 0.172], [-0.635, 0.026, 0.028, 0, 0.157], [-0.57, 0.045, 0.049, 0, 0.122]], dunkel, { achse: 'z', n: 10 });
  return m.geometrie();
}
