// Modelle aller Gebäude. Ursprung = Mitte der Grundfläche am Boden, vorn = +z (dort ist die Tür).
import { GEB, def } from '../sim/daten.ts';
import type { Typ } from '../sim/daten.ts';
import { FARBEN } from '../sim/daten.ts';
import { BALKEN, BOHLE, DACH, Modell, PUTZ, STEIN, dunkler, istFein } from './bauteile.ts';
import type * as THREE from 'three';

export interface GebModell { geo: THREE.BufferGeometry; gruen?: THREE.BufferGeometry; hoehe: number; rauch?: [number, number, number]; glut?: boolean; rad?: { x: number; y: number; z: number; art: 'fluegel' | 'saege' } }
type Bau = (m: Modell, f: number, tx: number) => Omit<GebModell, 'geo' | 'gruen' | 'hoehe'> | void;

const flagge = (m: Modell, x: number, y: number, z: number, f: number, g = 1): void => {
  m.quader(x, y, z, 0.05 * g, 0.95 * g, 0.05 * g, 0x4a3520);
  m.flaeche([[x, y + 0.92 * g, z], [x, y + 0.55 * g, z], [x + 0.62 * g, y + 0.7 * g, z + 0.08]], f, 0);
  m.flaeche([[x, y + 0.55 * g, z], [x, y + 0.92 * g, z], [x + 0.62 * g, y + 0.7 * g, z + 0.08]], f, 0);
};
const zinnen = (m: Modell, x: number, y: number, z: number, b: number, t: number, farbe = STEIN): void => {
  const d = 0.2;
  const n = Math.max(2, Math.round(b / 0.42)), k = Math.max(2, Math.round(t / 0.42));
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) m.quader(x - b / 2 + d / 2 + ((b - d) * i) / (n - 1), y, z + s * (t / 2 - d / 2), d, 0.24, d, farbe, { streu: 0.12 });
  for (let i = 1; i < k - 1; i++) for (const s of [-1, 1]) m.quader(x + s * (b / 2 - d / 2), y, z - t / 2 + d / 2 + ((t - d) * i) / (k - 1), d, 0.24, d, farbe, { streu: 0.12 });
};
const wimpel = (m: Modell, x: number, z: number, f: number, y = 0): void => {
  // kleines Banner neben der Tür in Volksfarbe
  m.quader(x, y, z, 0.05, 0.8, 0.05, 0x4a3520);
  m.quader(x + 0.13, y + 0.42, z, 0.24, 0.34, 0.02, f, { streu: 0 });
};

const minenbau = (erzfarbe: number): Bau => (m, f, tx) => {
  m.quader(0, -0.7, -0.35, 1.7, 1.55, 1.1, 0xc2b594, { oben: 0.72, streu: 0.12 });
  m.kugel(-0.55, 0.45, -0.2, 0.55, 0xcbbf9e).kugel(0.62, 0.35, -0.45, 0.5, 0xbcae8d).kugel(0.05, 0.9, -0.55, 0.45, 0xd2c6a6);
  m.quader(tx - 0.1, 0, 0.18, 0.7, 0.72, 0.3, 0x1c1713, { streu: 0 });
  m.quader(tx - 0.48, 0, 0.36, 0.12, 0.78, 0.12, BALKEN).quader(tx + 0.28, 0, 0.36, 0.12, 0.78, 0.12, BALKEN).quader(tx - 0.1, 0.76, 0.36, 1, 0.13, 0.16, BALKEN);
  m.dach(tx - 0.1, 0.88, 0.3, 1, 0.3, 0.55, DACH.schiefer, { giebel: BALKEN, ueber: 0.05 });
  // Lore mit Erz
  m.quader(-0.6, 0.1, 0.62, 0.42, 0.24, 0.3, 0x5b4a3b, { oben: 1.15 });
  for (let i = 0; i < 4; i++) m.kugel(-0.72 + i * 0.09, 0.38, 0.6 + (i % 2) * 0.08, 0.1, erzfarbe);
  m.quader(-0.6, -0.1, 0.62, 0.06, 0.14, 0.5, 0x3a332c);
  wimpel(m, 0.92, 0.7, f);
};

let rang = 0; // Ausbaustufe des Hauses, das gerade entsteht
const BLUETEN = [0xe06a5a, 0xf0e3c8, 0xe8b84a, 0xd883a8];
const blumenkasten = (m: Modell, x: number, y: number, z: number): void => {
  m.quader(x, y, z, 0.34, 0.07, 0.1, 0x8d6c4c);
  for (let i = 0; i < 4; i++) m.kugel(x - 0.12 + i * 0.08, y + 0.1, z + (i % 2) * 0.03, 0.045, i % 2 ? 0x6f9448 : BLUETEN[Math.abs(Math.round(x * 7 + i)) % 4]!, { n: 1 });
};
const haus = (b: number, t: number, h: number, dachH: number, dachF: number, stock: number): Bau => (m, f, tx) => {
  m.sockel(0, 0, b, 0.16, t);
  m.fachwerk(0, 0.16, 0, b, h, t);
  let y = 0.16 + h;
  if (stock > 1) { m.fachwerk(0, y, 0, b + 0.16, h * 0.85, t + 0.16); y += h * 0.85; }
  m.dach(0, y, 0, b + (stock > 1 ? 0.16 : 0), dachH, t + (stock > 1 ? 0.16 : 0), dachF, { giebel: PUTZ });
  m.tuer(tx, t / 2 + 0.02);
  for (let x = -b / 2 + 0.35; x < b / 2 - 0.2; x += 0.55) {
    if (Math.abs(x - tx) > 0.4) m.fenster(x, 0.36, t / 2 + 0.02);
    if (stock > 1) m.fenster(x, 0.16 + h + 0.22, t / 2 + 0.1);
  }
  m.fenster(b / 2 + 0.02, 0.36, 0, 1).fenster(-b / 2 - 0.02, 0.36, 0, 3);
  m.schornstein(-b * 0.28, y + dachH * 0.3, -t * 0.18, dachH * 0.75);
  m.quader(tx + 0.36, 0.42, t / 2 + 0.06, 0.16, 0.3, 0.02, f, { streu: 0 });
  if (rang > 0) {
    // behaglich: Blumenkästen, Vordach, Bank und Ranken an der Hausecke
    for (let x = -b / 2 + 0.35; x < b / 2 - 0.2; x += 0.55) {
      if (Math.abs(x - tx) > 0.4) blumenkasten(m, x, 0.27, t / 2 + 0.1);
      if (stock > 1) blumenkasten(m, x, 0.16 + h + 0.13, t / 2 + 0.18);
    }
    for (const s of [-1, 1]) m.balken([tx + s * 0.3, 0, t / 2 + 0.42], [tx + s * 0.3, 0.72, t / 2 + 0.42], 0.055, BALKEN);
    m.dach(tx, 0.72, t / 2 + 0.24, 0.72, 0.26, 0.46, dachF, { achse: 'z', giebel: BALKEN, ueber: 0.05 });
    const bx = tx > 0 ? -b / 2 + 0.38 : b / 2 - 0.38;
    m.quader(bx, 0.15, t / 2 + 0.24, 0.5, 0.04, 0.16, BOHLE).quader(bx - 0.18, 0, t / 2 + 0.24, 0.05, 0.15, 0.13, BALKEN).quader(bx + 0.18, 0, t / 2 + 0.24, 0.05, 0.15, 0.13, BALKEN);
    m.aktFaerb = 3; m.krone(b / 2, 0.42, -t / 2 + 0.25, 0.26, 0x6a8b48, 1.9, 16).krone(-b / 2, 0.3, -t / 2 + 0.3, 0.2, 0x769850, 1.6, 12); m.aktFaerb = 0;
  }
  if (rang > 1) {
    // stattlich: Erker mit eigenem Giebel, zweiter Kamin, vergoldete Wetterfahne
    const ex = b * 0.24, eb = Math.min(0.72, b * 0.36), ey = y - 0.06;
    m.fachwerk(ex, ey, t * 0.32, eb, 0.36, 0.42);
    m.dach(ex, ey + 0.36, t * 0.32 - 0.12, eb, 0.36, 0.7, dachF, { achse: 'z', giebel: PUTZ, ueber: 0.07 });
    m.fenster(ex, ey + 0.1, t * 0.32 + 0.23, 0, 0.2, 0.2);
    m.schornstein(b * 0.3, y + dachH * 0.35, -t * 0.2, dachH * 0.62, 0.2);
    m.quader(0, y + dachH * 0.95, 0, 0.035, 0.5, 0.035, 0x6b5a3a).quader(0.1, y + dachH * 0.95 + 0.34, 0, 0.3, 0.13, 0.02, 0xe8b84a, { oben: 0.5, streu: 0 }).kugel(0, y + dachH * 0.95 + 0.52, 0, 0.05, 0xf0c65a, { n: 1 });
    for (const s of [-1, 1]) { m.zylinder(tx + s * 0.52, 0, t / 2 + 0.36, 0.1, 0.17, 0xb87a55, { r2: 0.13, n: 8 }); m.aktFaerb = 3; m.krone(tx + s * 0.52, 0.32, t / 2 + 0.36, 0.17, 0x6a8b48, 1.1, 14); m.aktFaerb = 0; }
  }
  return { rauch: [-b * 0.28, y + dachH * 1.1, -t * 0.18] };
};

const BAU: Record<Typ, Bau> = {
  burg: (m, f) => {
    m.quader(0, -0.9, 0, 4.7, 1.15, 3.7, 0xbfb090, { oben: 0.95, streu: 0.05 });
    m.quader(0, 0.2, 0.1, 4.1, 1.1, 3.1, STEIN, { streu: 0.05 });
    zinnen(m, 0, 1.3, 0.1, 4.1, 3.1);
    for (const [x, z] of [[-2, -1.4], [2, -1.4], [-2, 1.5], [2, 1.5]] as const) {
      m.zylinder(x, -0.8, z, 0.58, 2.75, dunkler(STEIN, 0.96), { r2: 0.5, n: 9, streu: 0.09 });
      m.zylinder(x, 1.95, z, 0.62, 0.22, 0xb5a688, { n: 9 });
      m.zylinder(x, 2.17, z, 0.7, 0.95, f, { r2: 0, n: 9, streu: 0.07 });
    }
    // Palas mit Fachwerkaufsatz
    m.quader(0, 1.2, -0.65, 2.3, 1.0, 1.4, dunkler(STEIN, 1.05), { streu: 0.04 });
    m.fachwerk(0, 2.2, -0.65, 2.5, 0.75, 1.6);
    m.dach(0, 2.95, -0.65, 2.5, 1.15, 1.6, DACH.schiefer);
    for (const x of [-0.8, 0, 0.8]) m.fenster(x, 2.42, 0.17).fenster(x, 1.55, 0.07);
    // Torhaus
    m.quader(0, 0, 1.75, 1.35, 1.65, 0.65, dunkler(STEIN, 0.93), { streu: 0.05 });
    zinnen(m, 0, 1.65, 1.75, 1.35, 0.65);
    m.quader(0, 0, 2.06, 0.72, 0.95, 0.06, BALKEN).quader(0, 0, 2.08, 0.58, 0.85, 0.06, 0x3b2716);
    m.quader(-0.48, 0.6, 2.09, 0.2, 0.75, 0.03, f, { streu: 0 }).quader(0.48, 0.6, 2.09, 0.2, 0.75, 0.03, f, { streu: 0 });
    m.quader(0, -0.7, 2.25, 0.95, 0.74, 0.5, STEIN);
    flagge(m, 0, 4.0, -0.65, f, 1.3);
    return { rauch: [0.9, 4.0, -0.9] };
  },
  holzfaeller: (m, f, tx) => {
    m.sockel(-0.1, -0.2, 1.4, 0.1, 1.15);
    m.bohlen(-0.1, 0.1, -0.2, 1.35, 0.68, 1.1);
    m.dach(-0.1, 0.78, -0.2, 1.35, 0.68, 1.1, DACH.moos, { giebel: BOHLE });
    m.tuer(tx - 0.35, 0.38).fenster(-0.5, 0.32, 0.38);
    m.stammholz(0.72, 0, 0.35, 0.85, 0.09, 1.45).stammholz(0.9, 0, 0.35, 0.85, 0.09, 1.5).stammholz(0.81, 0.15, 0.35, 0.85, 0.09, 1.48);
    m.zylinder(-0.7, -0.1, 0.72, 0.16, 0.3, 0x8a6138, { n: 7, deckel: 0xd0a468 });
    m.balken([-0.7, 0.2, 0.72], [-0.48, 0.5, 0.66], 0.045, 0xb98f5e).quader(-0.68, 0.18, 0.72, 0.2, 0.1, 0.04, 0xaab0b5);
    wimpel(m, 0.55, 0.85, f);
    return { rauch: undefined };
  },
  foerster: (m, f, tx) => {
    m.sockel(0, -0.25, 1.35, 0.1, 1.05);
    m.bohlen(0, 0.1, -0.25, 1.3, 0.62, 1.0, 0x7c5c36);
    m.dach(0, 0.72, -0.25, 1.3, 0.85, 1.0, DACH.moos, { achse: 'z', giebel: 0x7c5c36 });
    m.tuer(tx - 0.5, 0.27);
    for (const [x, z, h] of [[-0.75, 0.7, 0.35], [-0.45, 0.82, 0.28], [0.8, 0.45, 0.42]] as const) {
      m.quader(x, -0.1, z, 0.05, 0.22, 0.05, 0x6b4a2b).zylinder(x, 0.08, z, 0.16, h, 0x4d8038, { r2: 0, n: 6, streu: 0.12 });
    }
    m.zaun(-0.95, 0.95, -0.2, 0.95);
    wimpel(m, 0.85, 0.85, f);
  },
  saegewerk: (m, f, tx) => {
    m.sockel(-0.5, -0.35, 1.7, 0.12, 1.9);
    m.bohlen(-0.5, 0.12, -0.35, 1.65, 0.85, 1.85);
    m.dach(-0.5, 0.97, -0.35, 1.65, 0.85, 1.85, DACH.moos, { achse: 'z', giebel: BOHLE });
    m.tuer(tx - 0.3, 0.62).fenster(-0.95, 0.42, 0.6);
    // offene Sägehalle
    for (const [x, z] of [[0.5, 0.5], [1.3, 0.5], [0.5, -1.15], [1.3, -1.15]] as const) m.quader(x, -0.5, z, 0.11, 1.35, 0.11, BALKEN);
    m.dach(0.9, 0.85, -0.33, 0.95, 0.38, 1.75, DACH.schindel, { achse: 'z', giebel: BALKEN, ueber: 0.08 });
    m.quader(0.9, 0.28, -0.33, 0.36, 0.09, 1.5, 0xa67c4c).quader(0.9, -0.3, -0.85, 0.3, 0.6, 0.1, BALKEN).quader(0.9, -0.3, 0.2, 0.3, 0.6, 0.1, BALKEN);
    m.stammholz(0.9, 0.36, -0.35, 1.2, 0.1, Math.PI / 2);
    for (let i = 0; i < 4; i++) m.quader(1.1, i * 0.07, 1.05, 0.5, 0.06, 0.34, 0xd9b076, { dreh: i * 0.04, streu: 0.1 });
    wimpel(m, 0.42, 1.2, f);
    return { rad: { x: 0.9, y: 0.45, z: -0.2, art: 'saege' } };
  },
  steinmetz: (m, f, tx) => {
    m.sockel(-0.15, -0.25, 1.3, 0.7, 1.05, 0xd8c9a6);
    m.dach(-0.15, 0.7, -0.25, 1.3, 0.62, 1.05, DACH.schindel, { giebel: 0xd8c9a6 });
    m.tuer(tx - 0.45, 0.3).fenster(-0.55, 0.32, 0.29);
    for (const [x, y, z, d] of [[0.72, 0, 0.3, 0.1], [0.82, 0, -0.1, 0.4], [0.75, 0.24, 0.15, 0.8], [-0.7, 0, 0.72, 0.3]] as const) m.quader(x, y, z, 0.34, 0.24, 0.26, 0xb9b2a4, { dreh: d, streu: 0.08 });
    wimpel(m, 0.95, 0.8, f);
  },
  lager: (m, f) => {
    m.quader(0, -0.6, 0, 2.8, 0.68, 2.6, 0x8b7350, { streu: 0.04 });
    for (const x of [-1.15, 0, 1.15]) for (const z of [-1.05, 0.55]) m.quader(x, 0.05, z, 0.13, 1.05, 0.13, BALKEN);
    m.dach(0, 1.08, -0.25, 2.5, 0.7, 1.8, DACH.reet, { giebel: 0x8f6c46 });
    m.fass(-1.05, 0.08, 1.0).fass(-0.75, 0.08, 1.08).quader(1.0, 0.08, 1.0, 0.36, 0.3, 0.36, 0xa57a48, { dreh: 0.3 });
    flagge(m, 1.32, 0.05, 1.15, f, 1.1);
  },
  fischer: (m, f, tx) => {
    m.sockel(0, -0.25, 1.3, 0.1, 1.05);
    m.bohlen(0, 0.1, -0.25, 1.25, 0.62, 1.0, 0x8b8272);
    m.dach(0, 0.72, -0.25, 1.25, 0.72, 1.0, DACH.reet, { giebel: 0x8b8272 });
    m.tuer(tx - 0.45, 0.27).fenster(-0.4, 0.32, 0.27);
    m.quader(-0.85, -0.2, 0.75, 0.05, 0.9, 0.05, BALKEN).quader(-0.1, -0.2, 0.85, 0.05, 0.9, 0.05, BALKEN).balken([-0.85, 0.65, 0.75], [-0.1, 0.65, 0.85], 0.04, BALKEN);
    for (let i = 0; i < 4; i++) m.quader(-0.72 + i * 0.17, 0.42, 0.77 + i * 0.022, 0.06, 0.2, 0.03, 0x9fb4c0, { oben: 0.4 });
    m.quader(0.78, 0, 0.1, 0.3, 0.14, 0.85, 0x7a5a3a, { oben: 1.25 });
    wimpel(m, 0.85, 0.85, f);
  },
  bootshaus: (m, f) => {
    m.sockel(-0.35, -0.3, 1.9, 0.1, 1.15);
    m.bohlen(-0.35, 0.1, -0.3, 1.85, 0.72, 1.1, 0x7f7565);
    m.dach(-0.35, 0.82, -0.3, 1.85, 0.8, 1.1, DACH.reet, { giebel: 0x7f7565 });
    m.tuer(0, 0.27).fenster(-0.75, 0.36, 0.27);
    // Bock mit umgedrehtem Kahn, Ruder an der Wand, Netz zum Trocknen
    m.quader(1.1, -0.1, -0.5, 0.5, 0.3, 0.08, BALKEN).quader(1.1, -0.1, 0.25, 0.5, 0.3, 0.08, BALKEN).quader(1.1, 0.2, -0.12, 0.6, 0.24, 1.2, 0x8a5f38, { oben: 0.6, streu: 0.05 });
    m.balken([0.42, 0.1, 0.32], [0.3, 1.0, 0.28], 0.04, 0xb99a62).balken([0.55, 0.1, 0.32], [0.45, 1.0, 0.28], 0.04, 0xb99a62);
    m.quader(-1.1, -0.1, 0.72, 0.05, 0.75, 0.05, BALKEN).quader(-0.4, -0.1, 0.72, 0.05, 0.75, 0.05, BALKEN).quader(-0.75, 0.2, 0.72, 0.66, 0.4, 0.02, 0xa9b3a0, { streu: 0.12 });
    wimpel(m, -1.25, 1.3, f);
  },
  brunnen: (m, f, tx) => {
    m.sockel(-0.35, -0.35, 0.95, 0.1, 0.95);
    m.bohlen(-0.35, 0.1, -0.35, 0.9, 0.6, 0.9);
    m.dach(-0.35, 0.7, -0.35, 0.9, 0.6, 0.9, DACH.reet, { giebel: BOHLE });
    m.tuer(-0.35, 0.12);
    m.zylinder(tx - 0.05, -0.4, 0.15, 0.36, 0.72, STEIN, { n: 9, deckel: 0x3f6f8f, streu: 0.12 });
    m.quader(tx - 0.38, 0.2, 0.15, 0.07, 0.85, 0.07, BALKEN).quader(tx + 0.28, 0.2, 0.15, 0.07, 0.85, 0.07, BALKEN);
    m.dach(tx - 0.05, 0.98, 0.15, 0.75, 0.28, 0.5, DACH.schindel, { giebel: BALKEN, ueber: 0.05 });
    wimpel(m, -0.85, 0.8, f);
  },
  hof: (m, f, tx) => {
    m.sockel(-0.45, -0.5, 1.75, 0.12, 1.35);
    m.fachwerk(-0.45, 0.12, -0.5, 1.7, 0.62, 1.3);
    m.dach(-0.45, 0.74, -0.5, 1.7, 1.05, 1.3, DACH.reet, { giebel: 0x8f6c46, walm: 0 });
    m.tuer(tx - 0.2, 0.17).fenster(-0.85, 0.32, 0.17).fenster(1.0 - 0.58, 0.32, -0.5, 1);
    // Scheune
    m.bohlen(0.95, 0, -0.75, 0.85, 0.75, 1.1, 0x8a5a34);
    m.dach(0.95, 0.75, -0.75, 0.85, 0.5, 1.1, DACH.reet, { achse: 'z', giebel: 0x8a5a34 });
    m.quader(0.95, 0, -0.18, 0.45, 0.55, 0.05, 0x5c3b20);
    for (const [x, z] of [[1.05, 0.55], [0.72, 0.75], [1.2, 0.95]] as const) m.zylinder(x, -0.1, z, 0.2, 0.45, 0xd8b04c, { r2: 0.05, n: 7, streu: 0.1 });
    m.zaun(-1.4, 1.25, -0.4, 1.25).zaun(-1.4, 1.25, -1.4, 0.3);
    wimpel(m, 0.4, 1.15, f);
  },
  muehle: (m, f, tx) => {
    m.zylinder(0, -0.7, -0.1, 0.82, 1.15, STEIN, { r2: 0.74, n: 8, streu: 0.1 });
    m.zylinder(0, 0.45, -0.1, 0.72, 1.35, PUTZ, { r2: 0.5, n: 8, streu: 0.04 });
    m.zylinder(0, 0.42, -0.1, 0.78, 0.08, BALKEN, { n: 8 });
    m.zylinder(0, 1.8, -0.1, 0.62, 0.62, DACH.reet, { r2: 0, n: 8, streu: 0.1 });
    m.tuer(tx - 0.5, 0.68, 0.55).fenster(0, 1.05, 0.55);
    m.balken([0, 1.62, 0.2], [0, 1.62, 0.82], 0.11, BALKEN);
    m.quader(0.78, 0, 0.55, 0.26, 0.3, 0.2, 0xe5dcc4, { oben: 0.7 }).quader(0.6, 0, 0.72, 0.26, 0.28, 0.2, 0xddd2b6, { oben: 0.7, dreh: 0.4 });
    wimpel(m, -0.85, 0.8, f);
    return { rad: { x: 0, y: 1.62, z: 0.84, art: 'fluegel' } };
  },
  baeckerei: (m, f, tx) => {
    m.sockel(-0.15, -0.2, 1.35, 0.14, 1.2);
    m.fachwerk(-0.15, 0.14, -0.2, 1.3, 0.62, 1.15, 0xf0dfb4);
    m.dach(-0.15, 0.76, -0.2, 1.3, 0.8, 1.15, DACH.reet, { achse: 'z', giebel: 0xf0dfb4 });
    m.tuer(tx - 0.35, 0.4).fenster(-0.5, 0.34, 0.4);
    // Backofen
    m.kugel(0.72, 0.15, -0.25, 0.42, 0xb06a4a, { n: 1 }).quader(0.72, 0.1, 0.12, 0.24, 0.2, 0.1, 0x2b1a12);
    m.schornstein(0.72, 0.4, -0.4, 0.75, 0.2);
    m.quader(-0.62, 0.02, 0.72, 0.6, 0.3, 0.26, 0x8f6c46); for (let i = 0; i < 3; i++) m.kugel(-0.8 + i * 0.18, 0.38, 0.72, 0.09, 0xc98a45, { sy: 0.7 });
    wimpel(m, 0.9, 0.8, f);
    return { rauch: [0.72, 1.25, -0.4], glut: true };
  },
  schweinehof: (m, f, tx) => {
    m.sockel(-0.55, -0.65, 1.6, 0.1, 1.1);
    m.bohlen(-0.55, 0.1, -0.65, 1.55, 0.6, 1.05, 0x9c7245);
    m.dach(-0.55, 0.7, -0.65, 1.55, 0.75, 1.05, DACH.reet, { giebel: 0x9c7245 });
    m.tuer(-0.75, -0.1).fenster(-0.2, 0.3, -0.1);
    m.zaun(0.4, -1.2, 1.35, -1.2).zaun(1.35, -1.2, 1.35, 1.0).zaun(1.35, 1.0, 0.45, 1.0).zaun(-0.45, 1.0, -1.35, 1.0).zaun(-1.35, 1.0, -1.35, 0);
    m.quader(0.6, -0.5, 0.1, 1.45, 0.53, 1.6, 0x7a5c3e, { streu: 0.03 });
    for (const [x, z, d] of [[0.75, -0.6, 0.4], [1.0, 0.2, 2.2], [0.3, 0.45, 1.1]] as const) {
      m.quader(x, 0.1, z, 0.36, 0.2, 0.2, 0xe5a39a, { dreh: d }).quader(x + Math.cos(d) * 0.22, 0.14, z - Math.sin(d) * 0.22, 0.13, 0.14, 0.13, 0xdc938a, { dreh: d });
    }
    m.quader(-0.85, 0, 0.45, 0.6, 0.14, 0.24, 0x6b4d30);
    wimpel(m, tx + 0.45, 1.2, f);
  },
  metzgerei: (m, f, tx) => {
    m.sockel(0, -0.2, 1.45, 0.14, 1.15);
    m.fachwerk(0, 0.14, -0.2, 1.4, 0.62, 1.1, 0xe9d3bd);
    m.dach(0, 0.76, -0.2, 1.4, 0.72, 1.1, DACH.reet, { giebel: 0xe9d3bd });
    m.tuer(tx - 0.3, 0.37).fenster(-0.42, 0.34, 0.37);
    m.balken([-0.85, 0.75, 0.62], [-0.15, 0.75, 0.62], 0.05, BALKEN).quader(-0.85, 0, 0.62, 0.06, 0.78, 0.06, BALKEN).quader(-0.15, 0, 0.62, 0.06, 0.78, 0.06, BALKEN);
    for (let i = 0; i < 3; i++) m.quader(-0.7 + i * 0.2, 0.42, 0.62, 0.11, 0.28, 0.08, i % 2 ? 0xb24a3c : 0xc46a50, { oben: 0.5 });
    m.schornstein(0.42, 1.0, -0.45, 0.65);
    wimpel(m, 0.92, 0.75, f);
    return { rauch: [0.42, 1.75, -0.45] };
  },
  kohlemine: minenbau(0x23211f),
  eisenmine: minenbau(0xa4552f),
  goldmine: minenbau(0xe0b32e),
  steinmine: minenbau(0xc2bbac),
  eisenschmelze: (m, f, tx) => {
    m.sockel(-0.55, -0.05, 1.6, 0.85, 1.35, 0xc4b494);
    m.dach(-0.55, 0.85, -0.05, 1.6, 0.6, 1.35, DACH.schiefer, { giebel: 0xc4b494 });
    m.tuer(-0.3, 0.65).fenster(-0.95, 0.36, 0.65);
    m.zylinder(0.85, -0.6, -0.1, 0.62, 1.5, 0xb9a684, { r2: 0.42, n: 9, streu: 0.12 }).zylinder(0.85, 0.9, -0.1, 0.36, 0.95, 0x9c8a70, { r2: 0.27, n: 9, streu: 0.12 });
    m.quader(0.85, 0.06, 0.45, 0.34, 0.32, 0.12, 0xff8a2b, { streu: 0 });
    for (let i = 0; i < 4; i++) m.kugel(0.3 + (i % 2) * 0.16, 0.08, 0.65 + (i >> 1) * 0.14, 0.13, 0x2a2725);
    wimpel(m, tx + 1.2, 0.85, f);
    return { rauch: [0.85, 1.95, -0.1], glut: true };
  },
  goldschmelze: (m, f, tx) => {
    m.sockel(0.4, -0.05, 1.7, 0.85, 1.35, 0xd6c6a2);
    m.dach(0.4, 0.85, -0.05, 1.7, 0.65, 1.35, DACH.schiefer, { giebel: 0xe2c46a });
    m.tuer(0.15, 0.65).fenster(0.85, 0.36, 0.65);
    m.zylinder(-0.95, -0.6, -0.1, 0.52, 1.35, 0x8a7a62, { r2: 0.4, n: 8, streu: 0.12 }).zylinder(-0.95, 0.75, -0.1, 0.42, 0.45, 0xc89b32, { r2: 0.18, n: 8 }).zylinder(-0.95, 1.2, -0.1, 0.16, 0.6, 0x9c8a70, { n: 7 });
    m.quader(-0.95, 0.06, 0.36, 0.3, 0.28, 0.12, 0xffb93b, { streu: 0 });
    wimpel(m, tx - 1.3, 0.85, f);
    return { rauch: [-0.95, 1.9, -0.1], glut: true };
  },
  werkzeugschmiede: (m, f, tx) => {
    m.sockel(-0.2, -0.3, 1.25, 0.75, 1.05, 0xc4b494);
    m.dach(-0.2, 0.75, -0.3, 1.25, 0.65, 1.05, DACH.schiefer, { achse: 'z', giebel: BOHLE });
    m.tuer(-0.35, 0.25);
    m.quader(0.72, -0.4, -0.6, 0.1, 1.15, 0.1, BALKEN).quader(0.88, -0.4, 0.45, 0.1, 1.05, 0.1, BALKEN).quader(0.1, -0.4, 0.55, 0.1, 1.05, 0.1, BALKEN);
    m.schornstein(-0.6, 0.8, -0.55, 0.95, 0.3);
    m.quader(tx + 0.02, 0, 0.35, 0.16, 0.24, 0.16, 0x6b4a2b).quader(tx + 0.02, 0.24, 0.35, 0.36, 0.13, 0.16, 0x3d4248);
    m.balken([0.72, 0.35, -0.1], [0.72, 0.95, -0.25], 0.045, 0xb98f5e).quader(0.72, 0.85, -0.23, 0.24, 0.12, 0.1, 0x7e868c);
    wimpel(m, -0.88, 0.75, f);
    return { rauch: [-0.6, 1.85, -0.55], glut: true };
  },
  waffenschmiede: (m, f, tx) => {
    m.sockel(0, -0.2, 1.5, 0.8, 1.15, 0xb5a68a);
    m.dach(0, 0.8, -0.2, 1.5, 0.7, 1.15, DACH.schiefer, { giebel: 0xb5a68a });
    m.tuer(tx - 0.2, 0.4).fenster(-0.45, 0.34, 0.4);
    m.schornstein(0.48, 1.05, -0.45, 0.9, 0.3);
    // Waffenständer
    m.balken([-0.9, 0.42, 0.72], [-0.2, 0.42, 0.72], 0.05, BALKEN).quader(-0.9, 0, 0.72, 0.06, 0.46, 0.06, BALKEN).quader(-0.2, 0, 0.72, 0.06, 0.46, 0.06, BALKEN);
    for (let i = 0; i < 3; i++) m.balken([-0.75 + i * 0.2, 0, 0.8], [-0.75 + i * 0.2, 0.75, 0.68], 0.05, 0xc4ccd2).quader(-0.75 + i * 0.2, 0.18, 0.77, 0.16, 0.04, 0.05, 0x8a6a2c);
    m.zylinder(-0.02, 0.98, 0.52, 0.2, 0.05, f, { n: 8 });
    wimpel(m, 0.9, 0.78, f);
    return { rauch: [0.48, 2.05, -0.45], glut: true };
  },
  hausklein: haus(1.4, 1.2, 0.62, 0.85, DACH.ziegel, 1),
  hausmittel: haus(2.2, 1.7, 0.66, 1.15, DACH.ziegel, 2),
  hausgross: (m, f, tx) => {
    const r = haus(3.3, 1.9, 0.66, 1.2, DACH.ziegel, 2)(m, f, tx);
    m.fachwerk(-0.85, 0.16, 1.0, 0.95, 1.55, 0.6);
    m.dach(-0.85, 1.71, 0.95, 0.95, 0.65, 0.85, DACH.ziegel, { achse: 'z' });
    m.fenster(-0.85, 0.5, 1.32).fenster(-0.85, 1.15, 1.32);
    return r;
  },
  vogtei: (m, f, tx) => {
    // Steinernes Erdgeschoss mit Bogentür, Fachwerk darüber, dazu ein Turm, der mit dem Ort wächst
    m.sockel(-0.25, -0.35, 2.1, 0.62, 1.5);
    m.fachwerk(-0.25, 0.62, -0.35, 2.22, 0.66, 1.62);
    m.dach(-0.25, 1.28, -0.35, 2.22, 0.95, 1.62, DACH.ziegel, { giebel: PUTZ });
    for (const x of [-1.05, -0.25, 0.35]) m.fenster(x, 0.84, 0.47);
    m.tuer(tx, 0.42, 0.5, 0.4).fenster(-0.9, 0.2, 0.42, 0, 0.18, 0.2);
    // Freitreppe und Laube
    for (let i = 0; i < 3; i++) m.quader(tx, -0.1, 0.62 + i * 0.12, 0.7, 0.24 - i * 0.07, 0.14, STEIN, { streu: 0.08 });
    m.fenster(-1.37, 0.84, -0.35, 3);
    const h = 1.75 + rang * 0.42, x = 0.98, z = 0.12;
    m.aktArt = 5; m.quader(x, -0.7, z, 0.82, 0.7 + h, 0.82, STEIN, { oben: 0.92, streu: 0.03 }); m.aktArt = -1;
    m.fenster(x, 0.75, z + 0.4, 0, 0.16, 0.26);
    if (rang) m.zylinder(x, h - 0.5, z + 0.38, 0.19, 0.02, PUTZ, { n: 14 }).fenster(x, 1.35, z + 0.4, 0, 0.16, 0.22);
    m.quader(x, h, z, 0.9, 0.08, 0.9, 0xc4b189);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) m.quader(x + sx * 0.33, h + 0.08, z + sz * 0.33, 0.09, 0.44, 0.09, BALKEN);
    m.zylinder(x, h + 0.2, z, 0.17, 0.2, 0xc99a3f, { r2: 0.09, n: 9 }).kugel(x, h + 0.2, z, 0.05, 0x6b5230, { n: 1 });
    m.zylinder(x, h + 0.52, z, 0.66, 0.62 + rang * 0.12, DACH.ziegel, { r2: 0, n: 4 });
    m.kugel(x, h + 1.16 + rang * 0.12, z, 0.06, 0xe8b84a, { n: 1 });
    flagge(m, x, h + 1.12 + rang * 0.12, z, f, 0.75);
    if (rang > 0) for (const s of [-1, 1]) { m.zylinder(tx + s * 0.5, 0, 0.72, 0.1, 0.17, 0xb87a55, { r2: 0.13, n: 8 }); m.aktFaerb = 3; m.krone(tx + s * 0.5, 0.33, 0.72, 0.17, 0x6a8b48, 1.1, 14); m.aktFaerb = 0; }
    if (rang > 1) { m.fachwerk(-0.75, 1.24, 0.12, 0.7, 0.42, 0.5); m.dach(-0.75, 1.66, 0, 0.7, 0.42, 0.8, DACH.ziegel, { achse: 'z', giebel: PUTZ, ueber: 0.08 }); m.fenster(-0.75, 1.36, 0.38); }
    m.quader(-0.62, 0.7, 0.5, 0.26, 0.5, 0.02, f, { streu: 0 });
    m.schornstein(-1.0, 1.65, -0.7, 0.75);
    return { rauch: [-1.0, 2.6, -0.7] };
  },
  linde: (m) => {
    m.zylinder(0, -0.3, 0, 0.17, 0.42, 0x7d6751, { r2: 0.11, n: 7 }).zylinder(0, 0.1, 0, 0.115, 0.8, 0x7d6751, { r2: 0.08, n: 7 });
    m.balken([0, 0.7, 0], [0.32, 1.2, 0.1], 0.07, 0x7d6751).balken([0, 0.65, 0], [-0.32, 1.15, -0.08], 0.07, 0x7d6751);
    m.aktFaerb = 3; m.krone(0, 1.62, 0, 0.5, 0x88a94e, 1.1, 34).krone(0.36, 1.25, 0.1, 0.34, 0x7a9c48, 0.9, 22).krone(-0.34, 1.22, -0.1, 0.35, 0x7f9f4c, 0.9, 22).krone(0, 1.2, 0.34, 0.3, 0x759748, 0.85, 18); m.aktFaerb = 0;
    // Rundbank
    for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.2832; m.quader(Math.sin(a) * 0.36, 0.2, Math.cos(a) * 0.36, 0.4, 0.045, 0.15, BOHLE, { dreh: a }).quader(Math.sin(a + 0.52) * 0.39, -0.2, Math.cos(a + 0.52) * 0.39, 0.05, 0.4, 0.05, BALKEN, { dreh: a }); }
  },
  garten: (m, f) => {
    // vier Beete um ein Wegkreuz, in der Mitte eine Vogeltränke, vorn und hinten ein Rosenbogen
    m.quader(0, -0.4, 0, 1.86, 0.42, 1.86, 0xd8c08e, { streu: 0.03 });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const x = sx * 0.52, z = sz * 0.52;
      m.quader(x, -0.2, z, 0.72, 0.3, 0.72, STEIN, { streu: 0.1 }).quader(x, 0, z, 0.62, 0.12, 0.62, 0x6b4d33);
      for (let i = 0; i < 16; i++) { const px = x - 0.24 + (i % 4) * 0.16, pz = z - 0.24 + ((i / 4) | 0) * 0.16, h = 0.18 + ((i * 7) % 5) * 0.016; m.kugel(px, h - 0.03, pz, 0.085, 0x6f9448, { n: 1 }).kugel(px + 0.02, h + 0.055, pz + 0.02, 0.05, BLUETEN[(i + (sx > 0 ? 1 : 0) + (sz > 0 ? 2 : 0) * ((i >> 2) & 1)) % 4]!, { n: 1 }); }
    }
    m.zylinder(0, 0, 0, 0.1, 0.32, STEIN, { r2: 0.07, n: 8 }).zylinder(0, 0.32, 0, 0.13, 0.09, STEIN, { r2: 0.21, n: 10, deckel: 0x6fa9b8 });
    for (const z of [-0.88, 0.88]) {
      for (const s of [-1, 1]) m.balken([s * 0.26, -0.1, z], [s * 0.26, 0.72, z], 0.05, BALKEN);
      m.balken([-0.26, 0.72, z], [0, 0.88, z], 0.05, BALKEN).balken([0.26, 0.72, z], [0, 0.88, z], 0.05, BALKEN);
      m.aktFaerb = 3; m.krone(-0.26, 0.5, z, 0.14, 0x6a8b48, 1.8, 12).krone(0.26, 0.5, z, 0.14, 0x6a8b48, 1.8, 12).krone(0, 0.86, z, 0.17, 0x759748, 0.7, 14); m.aktFaerb = 0;
      for (let i = 0; i < 7; i++) m.kugel(-0.28 + i * 0.093, 0.62 + Math.sin((i / 6) * 3.14) * 0.32, z + 0.07, 0.045, i % 2 ? 0xe0607a : 0xf2d8d0, { n: 1 });
    }
    wimpel(m, 0.88, 0.8, f);
  },
  dorfplatz: (m, f) => {
    m.zylinder(0, -0.4, 0, 1.02, 0.45, 0xcdbd98, { n: 20, r2: 0.98, streu: 0.05 });
    for (let r = 0; r < 3; r++) for (let i = 0, n = 10 + r * 5; i < n; i++) { const a = (i / n) * 6.2832 + r * 0.3, q = 0.58 + r * 0.155; m.quader(Math.sin(a) * q, 0, Math.cos(a) * q, 0.2, 0.075, 0.12, (i + r) % 3 ? 0xd8caa8 : 0xc0ae88, { dreh: a, streu: 0.08 }); }
    m.zylinder(0, 0, 0, 0.44, 0.3, STEIN, { r2: 0.47, n: 12, deckel: 0x5f9fb4, streu: 0.05 });
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.2832; m.quader(Math.sin(a) * 0.45, 0.24, Math.cos(a) * 0.45, 0.24, 0.09, 0.11, dunkler(STEIN, 1.04), { dreh: a, streu: 0.06 }); }
    m.zylinder(0, 0.2, 0, 0.11, 0.62, STEIN, { r2: 0.08, n: 8 }).zylinder(0, 0.8, 0, 0.1, 0.09, STEIN, { r2: 0.24, n: 10, deckel: 0x7fc0d0 }).zylinder(0, 0.88, 0, 0.05, 0.22, STEIN, { r2: 0.03, n: 6 }).kugel(0, 1.13, 0, 0.075, 0xe8b84a, { n: 1 });
    for (let i = 0; i < 4; i++) { const a = i * 1.5708 + 0.785; m.balken([Math.sin(a) * 0.2, 0.84, Math.cos(a) * 0.2], [Math.sin(a) * 0.33, 0.3, Math.cos(a) * 0.33], 0.028, 0xb8dfe8); }
    wimpel(m, 0.82, 0.62, f);
  },
  brauerei: (m, f, tx) => {
    m.sockel(-0.35, -0.1, 1.95, 0.14, 1.4);
    m.fachwerk(-0.35, 0.14, -0.1, 1.9, 0.68, 1.35, 0xe3cfa0);
    m.dach(-0.35, 0.82, -0.1, 1.9, 0.85, 1.35, DACH.reet, { giebel: 0xe3cfa0 });
    m.tuer(tx - 0.2, 0.6).fenster(-0.85, 0.36, 0.6);
    m.zylinder(1.02, -0.4, -0.2, 0.36, 0.95, 0xb87a45, { r2: 0.4, n: 9, deckel: 0xd9b777 }).zylinder(1.02, 0.55, -0.2, 0.42, 0.06, 0x5c4a3a, { n: 9 });
    m.fass(0.7, 0, 0.6).fass(0.98, 0, 0.66).fass(0.84, 0.28, 0.63);
    m.schornstein(-0.85, 1.2, -0.35, 0.7);
    wimpel(m, 1.35, 0.8, f);
    return { rauch: [-0.85, 1.95, -0.35] };
  },
  schrein: (m, f) => {
    m.zylinder(0, -0.7, -0.1, 1.38, 0.85, 0x8f8a80, { r2: 1.3, n: 12, streu: 0.08 });
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + Math.PI / 7 + 0.45;
      const x = Math.sin(a) * 1.05, z = Math.cos(a) * 1.05 - 0.1;
      m.quader(x, 0.1, z, 0.3, 1.05 + (i % 3) * 0.16, 0.24, 0xa19a8c, { dreh: a, oben: 0.75, streu: 0.12 });
      m.quader(Math.sin(a) * 0.93, 0.55, Math.cos(a) * 0.93 - 0.1, 0.08, 0.3, 0.02, 0x7fd0e6, { dreh: a, streu: 0 });
    }
    m.quader(0, 0.1, -0.1, 0.55, 0.42, 0.55, 0x8a8377, { oben: 0.85 }).kugel(0, 0.85, -0.1, 0.27, 0x8fdcf0, { n: 1, streu: 0.1 });
    m.balken([-0.75, -0.2, 1.2], [-0.75, 1.0, 1.2], 0.06, BALKEN).quader(-0.62, 0.55, 1.2, 0.24, 0.36, 0.02, f, { streu: 0 });
    m.balken([0.75, -0.2, 1.2], [0.75, 1.0, 1.2], 0.06, BALKEN).quader(0.88, 0.55, 1.2, 0.24, 0.36, 0.02, f, { streu: 0 });
  },
  koehlerei: (m, f) => {
    // Meiler mit Glutloch, daneben ein Windschirm mit Holzstoß
    m.zylinder(0.3, -0.3, -0.2, 0.78, 0.55, 0x4a4038, { r2: 0.7, n: 10, streu: 0.12 }).zylinder(0.3, 0.25, -0.2, 0.7, 0.75, 0x3b332d, { r2: 0.16, n: 10, streu: 0.14 });
    m.quader(0.3, 0.02, 0.5, 0.24, 0.24, 0.1, 0xf08a2c, { streu: 0 }).zylinder(0.3, 0.98, -0.2, 0.17, 0.05, 0xd9661f, { n: 8 });
    for (let i = 0; i < 6; i++) { const w = (i / 6) * Math.PI * 2; m.balken([0.3 + Math.cos(w) * 0.78, -0.05, -0.2 + Math.sin(w) * 0.78], [0.3 + Math.cos(w) * 0.25, 0.9, -0.2 + Math.sin(w) * 0.25], 0.06, 0x7a5230); }
    for (const x of [-0.95, -0.45]) m.balken([x, -0.2, 0.3], [x, 0.75, 0.3], 0.07, BALKEN);
    m.dach(-0.7, 0.6, -0.1, 0.65, 0.4, 0.95, DACH.moos, { achse: 'z', giebel: BOHLE });
    for (let i = 0; i < 5; i++) m.balken([-0.9 + (i % 3) * 0.18, 0.06 + (i > 2 ? 0.15 : 0), -0.45], [-0.9 + (i % 3) * 0.18, 0.06 + (i > 2 ? 0.15 : 0), 0.25], 0.15, 0x9a6b3f);
    wimpel(m, -0.95, 0.75, f);
    return { rauch: [0.3, 1.15, -0.2], glut: true };
  },
  teich: (m, f, tx) => {
    m.zylinder(-0.25, -0.5, -0.15, 1.12, 0.62, 0x9a9284, { n: 14, streu: 0.12 }).zylinder(-0.25, 0.1, -0.15, 0.97, 0.05, 0x3f8fb8, { n: 14, streu: 0.03 });
    for (const [x, z] of [[-0.7, -0.4], [-0.1, 0.2], [-0.5, 0.35]] as const) m.quader(x, 0.15, z, 0.2, 0.03, 0.07, 0xe59a5a, { dreh: x * 3, streu: 0.1 });
    for (const [x, z] of [[-0.95, 0.3], [-0.85, 0.42], [0.35, -0.75]] as const) m.balken([x, 0.1, z], [x + 0.03, 0.7, z], 0.035, 0x6f8f45).zylinder(x + 0.03, 0.62, z, 0.045, 0.18, 0x6b4526, { n: 5 });
    m.quader(0.45, 0.14, 0.15, 1.0, 0.06, 0.3, BOHLE);
    m.sockel(1.0, -0.55, 0.8, 0.14, 0.95); m.fachwerk(1.0, 0.14, -0.55, 0.75, 0.6, 0.9); m.dach(1.0, 0.74, -0.55, 0.75, 0.6, 0.9, DACH.reet, { achse: 'z', giebel: PUTZ });
    m.tuer(1.0, -0.08, 0.5, 0.3).fass(1.05, 0, 0.75).fass(0.78, 0, 0.95);
    wimpel(m, tx + 0.35, 1.2, f);
  },
  gutshof: (m, f, tx) => {
    const r = haus(2.3, 1.7, 0.66, 1.1, DACH.ziegel, 2)(m, f, tx);
    // Scheune mit Tor, davor Garben und Zaun
    m.sockel(-1.45, -0.15, 0.95, 0.14, 2.1); m.quader(-1.45, 0.14, -0.15, 0.9, 0.85, 2.0, 0x9c6b42, { streu: 0.05 });
    m.dach(-1.45, 0.99, -0.15, 0.9, 0.75, 2.0, DACH.reet, { achse: 'z', giebel: 0x9c6b42 });
    m.quader(-1.45, 0.14, 0.87, 0.55, 0.66, 0.04, 0x5b3f28).quader(-1.45, 1.05, 0.88, 0.24, 0.24, 0.04, f, { streu: 0 });
    for (const [x, z] of [[1.45, 0.4], [1.62, 0.72], [1.4, 1.0]] as const) m.zylinder(x, -0.1, z, 0.2, 0.5, 0xe0b84c, { r2: 0.07, n: 7, streu: 0.1 });
    m.zaun(1.2, 1.3, 1.85, 1.3).zaun(1.85, 1.3, 1.85, -0.8);
    wimpel(m, 1.75, 1.15, f);
    return r;
  },
  steinkreis: (m, f) => {
    m.zylinder(0, -0.7, -0.1, 1.42, 0.8, 0x9fb071, { r2: 1.36, n: 14, streu: 0.08 });
    for (let i = 0; i < 6; i++) {
      const w = (i / 6) * Math.PI * 2 + 0.52, p = (d: number): [number, number] => [Math.sin(w + d) * 1.08, Math.cos(w + d) * 1.08 - 0.1];
      for (const d of [-0.2, 0.2]) { const [x, z] = p(d); m.quader(x, 0.05, z, 0.24, 1.35, 0.24, 0x8f8b86, { dreh: w + d, oben: 0.85, streu: 0.12 }); }
      if (i % 2) { const [x, z] = p(0); m.quader(x, 1.38, z, 0.78, 0.22, 0.3, 0xa09b94, { dreh: w, streu: 0.1 }); }
      const [x, z] = p(0.52); m.kugel(x * 1.05, 0.13, z, 0.13, 0x9a62a8, { streu: 0.25 });
    }
    m.quader(0, 0.05, -0.1, 0.8, 0.26, 0.5, 0x77736e, { streu: 0.08 }).kugel(0, 0.42, -0.1, 0.15, 0xc99be0, { n: 1, streu: 0.1 });
    m.balken([0.95, -0.2, 1.2], [0.95, 1.1, 1.2], 0.06, BALKEN).quader(1.1, 0.6, 1.2, 0.26, 0.42, 0.02, f, { streu: 0 });
  },
  grenzmal: (m, f) => {
    m.quader(0, -0.8, -0.1, 3.7, 1.0, 3.5, 0xbfb090, { streu: 0.05 }).quader(0, 0.2, -0.1, 3.0, 0.25, 2.8, 0xa49c8c, { streu: 0.05 }).quader(0, 0.45, -0.1, 2.2, 0.25, 2.1, 0xb4ab9a, { streu: 0.05 });
    m.quader(0, 0.7, -0.1, 1.15, 3.9, 1.05, STEIN, { oben: 0.66, streu: 0.07 });
    for (const y of [1.3, 2.4, 3.5]) m.quader(0, y, -0.1, 1.22 - y * 0.1, 0.2, 1.12 - y * 0.1, f, { streu: 0.03 });
    m.zylinder(0, 4.6, -0.1, 0.62, 0.75, 0xe0b23c, { r2: 0, n: 4, streu: 0.06 });
    for (const [x, z] of [[-1.5, -1.45], [1.5, -1.45], [-1.5, 1.25], [1.5, 1.25]] as const) {
      m.quader(x, 0.2, z, 0.42, 0.85, 0.42, 0xa19a8c, { oben: 0.85, streu: 0.1 }).quader(x, 0.72, z, 0.46, 0.16, 0.46, f, { streu: 0 });
      m.balken([x * 0.72, 0.2, z * 0.72], [x * 0.72, 2.2, z * 0.72], 0.06, BALKEN).quader(x * 0.72 + 0.17, 1.55, z * 0.72, 0.3, 0.55, 0.03, f, { streu: 0 });
    }
  },
  wachturm: (m, f, tx) => {
    m.quader(0, -0.8, -0.05, 1.3, 1.0, 1.3, 0xbfb090, { oben: 0.92, streu: 0.06 });
    m.quader(0, 0.2, -0.05, 1.14, 1.35, 1.14, STEIN, { oben: 0.93, streu: 0.06 });
    m.fachwerk(0, 1.55, -0.05, 1.35, 0.6, 1.35, 0xcdb98e);
    m.zylinder(0, 2.15, -0.05, 1.08, 0.9, DACH.schindel, { r2: 0, n: 4, streu: 0.08 });
    m.tuer(tx - 0.5, 0.55, 0.58).fenster(0, 1.72, 0.64).fenster(0.68, 1.72, -0.05, 1).fenster(0, 0.9, 0.5, 0, 0.1, 0.26);
    m.quader(-0.42, 1.0, 0.56, 0.2, 0.5, 0.03, f, { streu: 0 }).quader(0.42, 1.0, 0.56, 0.2, 0.5, 0.03, f, { streu: 0 });
    flagge(m, 0, 2.95, -0.05, f, 0.95);
  },
  wehrturm: (m, f) => {
    m.quader(0, -0.8, 0, 2.6, 1.05, 2.5, 0xbfb090, { oben: 0.95, streu: 0.05 });
    m.quader(0, 0.25, 0.05, 2.3, 0.85, 2.2, dunkler(STEIN, 0.95), { streu: 0.05 });
    zinnen(m, 0, 1.1, 0.05, 2.3, 2.2);
    m.zylinder(0, 0.9, -0.25, 0.82, 1.95, STEIN, { r2: 0.74, n: 10, streu: 0.09 });
    m.zylinder(0, 2.85, -0.25, 0.95, 0.4, 0xb8a98a, { n: 10, streu: 0.08 });
    m.zylinder(0, 3.25, -0.25, 1.0, 1.05, f, { r2: 0, n: 10, streu: 0.07 });
    m.quader(0, 0, 1.18, 0.62, 0.8, 0.08, BALKEN).quader(0, 0, 1.2, 0.48, 0.7, 0.08, 0x3b2716).quader(0, -0.7, 1.36, 0.7, 0.73, 0.3, STEIN);
    m.quader(-0.7, 0.3, 1.18, 0.24, 0.65, 0.03, f, { streu: 0 }).quader(0.7, 0.3, 1.18, 0.24, 0.65, 0.03, f, { streu: 0 });
    for (const y of [1.6, 2.3]) m.fenster(0, y, 0.53, 0, 0.11, 0.3);
    flagge(m, 0, 4.2, -0.25, f, 1.05);
  },
  kaserne: (m, f, tx) => {
    m.sockel(-0.25, -0.6, 2.2, 0.75, 1.25, 0xc4b494);
    m.fachwerk(-0.25, 0.75, -0.6, 2.3, 0.6, 1.35);
    m.dach(-0.25, 1.35, -0.6, 2.3, 0.8, 1.35, DACH.schiefer);
    m.tuer(tx - 0.25, 0.05).fenster(-0.95, 0.95, 0.09).fenster(0.4, 0.95, 0.09).fenster(-0.25, 0.95, 0.09);
    m.quader(0, -0.5, 0.65, 2.7, 0.52, 1.2, 0xb19a6d, { streu: 0.03 });
    // Übungspuppe und Zielscheibe
    m.quader(-0.95, 0, 0.75, 0.07, 0.75, 0.07, BALKEN).quader(-0.95, 0.42, 0.75, 0.5, 0.07, 0.07, BALKEN).quader(-0.95, 0.3, 0.75, 0.22, 0.32, 0.18, 0xd0ad5a).kugel(-0.95, 0.78, 0.75, 0.12, 0xd0ad5a);
    m.balken([0.95, 0, 0.6], [0.95, 0.75, 0.48], 0.06, BALKEN).quader(0.95, 0.3, 0.58, 0.46, 0.46, 0.07, 0xe9dfc4).quader(0.95, 0.42, 0.62, 0.22, 0.22, 0.05, f, { streu: 0 });
    m.zaun(-1.35, 1.25, -0.45, 1.25).zaun(0.45, 1.25, 1.35, 1.25);
    flagge(m, 1.25, 0, -0.9, f, 1.7);
  },
  markt: (m, f) => {
    m.quader(0, -0.6, 0, 2.7, 0.64, 2.6, 0xa79d8b, { streu: 0.07 });
    // Zwei Stände mit gestreiften Planen
    for (const [x, z, farbe] of [[-0.75, -0.65, f], [0.72, -0.75, 0xc9973f]] as const) {
      for (const a of [-0.45, 0.45]) for (const b of [-0.32, 0.32]) m.quader(x + a, 0.04, z + b, 0.07, b < 0 ? 0.98 : 0.8, 0.07, BALKEN);
      for (let i = 0; i < 6; i++) m.balken([x - 0.5 + i * 0.2, 1.03, z - 0.42], [x - 0.5 + i * 0.2, 0.8, z + 0.5], 0.2, i & 1 ? 0xf1e8d2 : farbe);
      m.quader(x, 0.04, z + 0.18, 0.95, 0.36, 0.36, 0x8d6238);
      for (let i = 0; i < 4; i++) m.kugel(x - 0.33 + i * 0.22, 0.46, z + 0.18, 0.09, [0xc8452f, 0xe0b84c, 0x7d9c48, 0xc98a45][i]!, { n: 0 });
    }
    m.fass(-1.1, 0.04, 0.35, 1).fass(-0.86, 0.04, 0.5, 0.85);
    m.quader(1.0, 0.04, 0.3, 0.36, 0.3, 0.34, 0xa9794a).quader(0.98, 0.34, 0.3, 0.26, 0.22, 0.26, 0x94683c);
    m.zylinder(0.55, 0.04, 0.3, 0.13, 0.22, 0xe8dcc0, { r2: 0.1, n: 7 });
    // Futtertrog für den Esel
    m.quader(1.05, 0.04, 0.95, 0.4, 0.2, 0.24, 0x6b4d30).quader(1.05, 0.22, 0.95, 0.32, 0.05, 0.17, 0xd9b44a);
    flagge(m, -1.15, 0.04, 1.05, f);
  },
  heiler: (m, f, tx) => {
    m.sockel(-0.1, -0.2, 1.4, 0.14, 1.15);
    m.fachwerk(-0.1, 0.14, -0.2, 1.35, 0.64, 1.1, 0xf1ead6, 0x6f5a42);
    m.dach(-0.1, 0.78, -0.2, 1.35, 0.78, 1.1, 0x86ada2, { giebel: 0xf1ead6 });
    m.tuer(tx - 0.35, 0.37, 0.6, 0.34, 0x4c7a70).fenster(-0.5, 0.36, 0.37);
    for (let i = 0; i < 5; i++) m.quader(-0.85 + i * 0.16, -0.05, 0.75, 0.1, 0.16 + (i % 2) * 0.08, 0.1, [0x5f8a3f, 0x9a6fb0, 0x6f9a4a, 0xd8c04a, 0x5f8a3f][i]!, { streu: 0.1 });
    m.quader(-0.55, -0.4, 0.75, 0.85, 0.42, 0.28, 0x6b4d30);
    wimpel(m, 0.88, 0.75, f);
  },
};

const speicher = new Map<string, GebModell>();
/** Dachfarben und Dachneigung je Volk, nach Volksfarbe */
const DACHART: Record<string, { f: Record<number, number>; steil: number }> = {
  [FARBEN[1]!]: { f: { [DACH.ziegel]: 0x6d97ad, [DACH.reet]: 0x93b0b2, [DACH.schindel]: 0x7f9ba3, [DACH.moos]: 0x7ba09c, [DACH.schiefer]: 0x66859a }, steil: 0.9 },
  [FARBEN[2]!]: { f: { [DACH.ziegel]: 0xdcae58, [DACH.reet]: 0xe6c67c, [DACH.schindel]: 0xc99a5a, [DACH.moos]: 0xbfa45c, [DACH.schiefer]: 0xb98f58 }, steil: 1 },
  [FARBEN[3]!]: { f: { [DACH.ziegel]: 0x9c7599, [DACH.reet]: 0xb59aa6, [DACH.schindel]: 0x8f7a8c, [DACH.moos]: 0x8c8f86, [DACH.schiefer]: 0x7d6c86 }, steil: 1.2 },
};
/** Hof am Haus: ein Streifen von b Feldern Länge und einem Feld Tiefe */
const hoefe = new Map<string, { geo: THREE.BufferGeometry; gruen?: THREE.BufferGeometry }>();
export function hofModell(art: number, b: number): { geo: THREE.BufferGeometry; gruen?: THREE.BufferGeometry } {
  const k = art + ':' + b + istFein(), da = hoefe.get(k); if (da) return da;
  const m = new Modell(), B = b / 2 - 0.08;
  m.quader(0, -0.3, 0, b - 0.1, 0.32, 0.9, art === 1 ? 0x7a593a : 0xa8925c, { streu: 0.04 });
  m.zaun(-B, -0.43, B, -0.43).zaun(-B, -0.43, -B, 0.4).zaun(B, -0.43, B, 0.4);
  if (art === 0) {
    m.bohlen(-B + 0.36, 0.12, -0.08, 0.5, 0.34, 0.42).dach(-B + 0.36, 0.46, -0.08, 0.5, 0.26, 0.42, DACH.schindel, { giebel: BOHLE, ueber: 0.07 }).quader(-B + 0.36, 0.13, 0.14, 0.14, 0.17, 0.02, 0x3c2f24);
    m.balken([-B + 0.36, 0.13, 0.16], [-B + 0.5, 0, 0.36], 0.07, BOHLE);
    for (let i = 0; i < b * 2; i++) { const x = -B + 0.85 + ((i * 0.618) % 1) * (b - 1.1), z = -0.25 + ((i * 0.381) % 1) * 0.55, w = i * 2.1, f = i % 3 ? 0xf2e6d0 : 0xb06a3c; m.kugel(x, 0.1, z, 0.075, f, { n: 1, sy: 0.85 }).kugel(x + Math.sin(w) * 0.07, 0.18, z + Math.cos(w) * 0.07, 0.04, f, { n: 1 }).kugel(x + Math.sin(w) * 0.07, 0.225, z + Math.cos(w) * 0.07, 0.02, 0xd0453a, { n: 1 }); }
  } else if (art === 1) {
    for (let r = 0; r < b * 3 - 1; r++) { const x = -B + 0.22 + r * 0.33; m.quader(x, 0, 0, 0.2, 0.06, 0.72, 0x634428); for (let i = 0; i < 4; i++) { const z = -0.27 + i * 0.18; if (r % 3 === 0) m.kugel(x, 0.1, z, 0.085, 0x8fb45a, { n: 1, sy: 0.8 }); else if (r % 3 === 1) m.kugel(x, 0.09, z, 0.07, 0x5f8a44, { n: 1, sy: 1.4 }).kugel(x + 0.05, 0.09, z, 0.03, 0xe07a3c, { n: 1 }); else m.balken([x, 0, z], [x, 0.36, z], 0.02, BALKEN).kugel(x, 0.24, z, 0.075, 0x6f9448, { n: 1, sy: 1.5 }); } }
  } else for (let i = 0; i < b; i++) {
    const x = -b / 2 + 0.5 + i, z = i % 2 ? 0.05 : -0.08;
    m.zylinder(x, -0.1, z, 0.06, 0.6, 0x7d6751, { r2: 0.045, n: 6 });
    m.aktFaerb = 3; m.krone(x, 0.72, z, 0.36, 0x7a9c50, 0.85, 26); m.aktFaerb = 0;
    for (let q = 0; q < 8; q++) { const a = q * 2.4; m.kugel(x + Math.sin(a) * 0.3, 0.6 + (q % 4) * 0.08, z + Math.cos(a) * 0.3, 0.045, 0xd9503f, { n: 1 }); }
  }
  const g = m.geteilt(); hoefe.set(k, g); return g;
}

export function gebaeudeModell(typ: Typ, farbe: string, stufe = 0): GebModell {
  const k = typ + farbe + istFein() + (GEB[typ].art === 'haus' || typ === 'vogtei' ? stufe : 0);
  let g = speicher.get(k);
  if (!g) {
    const m = new Modell(), d = def(typ);
    const tx = (d.b >> 1) - (d.b - 1) / 2;
    const art = DACHART[farbe]; if (art) { m.dachfarben = art.f; m.steil = art.steil; }
    rang = stufe;
    const extra = BAU[typ](m, parseInt(farbe.slice(1), 16), tx) ?? {};
    let h = 0;
    for (let i = 1; i < m.pos.length; i += 3) h = Math.max(h, m.pos[i]!);
    g = { ...m.geteilt(), hoehe: h, ...extra };
    speicher.set(k, g);
  }
  return g;
}

export function geruest(b: number, t: number): THREE.BufferGeometry {
  const m = new Modell(), B = b / 2 - 0.12, T = t / 2 - 0.12;
  for (const x of [-B, B]) for (const z of [-T, T]) m.quader(x, -0.4, z, 0.08, 1.9, 0.08, 0xb08a58);
  for (const y of [0.55, 1.25]) {
    m.balken([-B, y, -T], [B, y, -T], 0.06, 0xb08a58).balken([-B, y, T], [B, y, T], 0.06, 0xb08a58);
    m.balken([-B, y, -T], [-B, y, T], 0.06, 0xb08a58).balken([B, y, -T], [B, y, T], 0.06, 0xb08a58);
  }
  m.balken([-B, 0.55, T], [B, 1.25, T], 0.05, 0xa57f4e).balken([B, 0.55, -T], [B, 1.25, T], 0.05, 0xa57f4e);
  return m.geometrie();
}
export function bauplan(b: number, t: number): THREE.BufferGeometry {
  const m = new Modell(), B = b / 2 - 0.05, T = t / 2 - 0.05;
  m.quader(0, -0.5, 0, b - 0.1, 0.53, t - 0.1, 0x8d6f49, { streu: 0.02 });
  for (const x of [-B, B]) for (const z of [-T, T]) m.quader(x, -0.2, z, 0.08, 0.55, 0.08, 0xd8c08a);
  for (const z of [-T, T]) m.balken([-B, 0.28, z], [B, 0.28, z], 0.02, 0xeee2c0);
  for (const x of [-B, B]) m.balken([x, 0.28, -T], [x, 0.28, T], 0.02, 0xeee2c0);
  return m.geometrie();
}
export function fluegel(): THREE.BufferGeometry {
  const m = new Modell();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2, c = Math.cos(a), s = Math.sin(a);
    m.balken([0, 0, 0], [c * 1.15, s * 1.15, 0], 0.06, BALKEN);
    const p = (r: number, q: number): [number, number, number] => [c * r - s * q, s * r + c * q, 0.01];
    m.flaeche([p(0.3, 0.03), p(1.13, 0.03), p(1.13, 0.27), p(0.3, 0.27)], 0xf0e6cc, 0.03);
    m.flaeche([p(0.3, 0.27), p(1.13, 0.27), p(1.13, 0.03), p(0.3, 0.03)], 0xd8cdb0, 0.03);
  }
  return m.geometrie();
}
export function saegeblatt(): THREE.BufferGeometry {
  const m = new Modell();
  m.quader(0, -0.35, 0, 0.03, 0.75, 0.14, 0xb9c2c8).quader(0, 0.4, 0, 0.3, 0.06, 0.08, BALKEN).quader(0, -0.38, 0, 0.3, 0.06, 0.08, BALKEN);
  return m.geometrie();
}
export const ALLE_TYPEN = Object.keys(GEB) as Typ[];
