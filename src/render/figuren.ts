// Siedler, Soldaten und Waren
import type * as THREE from 'three';
import type { Beruf, Ware } from '../sim/daten.ts';
import { schwein } from './tiere.ts';
import { BALKEN, Modell } from './bauteile.ts';

const HAUT = 0xd9a57e, EISEN = 0xc2cad0, HOLZ = 0x94683c;
/** Farbe von Hut oder Schürze */
export const BERUFSFARBE: Partial<Record<Beruf, number>> = {
  traeger: 0x8a6a48, bauarbeiter: 0xe8b83a, geologe: 0x9a9a9a, pionier: 0x4f8f8a, kundschafter: 0x4f7a3c, holzfaeller: 0x9c4a2c, foerster: 0x4a7a38,
  saeger: 0xc08a50, steinmetz: 0xb8b2a6, fischer: 0x5a86a0, wasserholer: 0x6aa6c8, bauer: 0xe2c25a, mueller: 0xf4eee0, baecker: 0xffffff,
  zuechter: 0xb07a5c, metzger: 0xd86a5a, brauer: 0xb8862c, bergmann: 0x3c3a38, schmelzer: 0x5a4a40, schmied: 0x4a4038, priester: 0x8fdcf0, heiler: 0xf2f2ea, haendler: 0x3f6f8f,
};

/** Diese Berufe gibt es auch als Frauen, mit Rock, Zopf und Kopftuch */
export const FRAUEN: Beruf[] = ['traeger', 'bauer', 'baecker', 'foerster', 'wasserholer', 'zuechter', 'mueller', 'bauarbeiter'];
/** Mützen und Tücher der Träger, damit nicht alle gleich aussehen */
export const TRAEGERFARBEN = [0x8a6a48, 0x6f7f5a, 0xb08a50, 0x5f7488, 0xa8604c, 0xd8cbb0];

/** Umhang über den Schultern, unten weit */
const umhang = (m: Modell, unten: number): void => { m.form(0, 0, -0.012, [[unten, 0.225, 0.2, 0, -0.03], [0.35, 0.18, 0.15, 0, -0.01], [0.52, 0.17, 0.122], [0.6, 0.14, 0.1], [0.65, 0.075, 0.07]], 0xe0e0e0, { n: 14, bogen: [1.5, 4.78] }); };

export function figur(b: Beruf, truppe = -1, frau = false): THREE.BufferGeometry {
  const m = new Modell();
  const soldat = b === 'schwert' || b === 'bogen' || b === 'hauptmann', robe = b === 'priester' || b === 'heiler' || b === 'haendler', nr = [...b].reduce((q, c) => q + c.charCodeAt(0), 0);
  const haar = [0x8a5a34, 0xc79a4e, 0x5a3b28, 0xb0683a, 0x6b4a30][(nr + (frau ? 2 : 0)) % 5]!, hose = soldat ? 0x6a5a48 : [0xb9a37c, 0x8d7a5e, 0x77705f][nr % 3]!, leder = 0x5a3f2a;
  // Beine mit Stiefeln
  for (const [t, s] of [[1, -1], [2, 1]] as const) {
    m.aktTeil = t; const x = s * 0.07;
    m.form(x, 0, 0, [[0.1, 0.045, 0.048], [0.2, 0.051, 0.055], [0.36, 0.064, 0.07]], hose, { n: 10 });
    m.form(x, 0, 0, [[0.02, 0.04, 0.045], [0.09, 0.044, 0.048], [0.15, 0.056, 0.06], [0.18, 0.062, 0.066], [0.185, 0.045, 0.05]], leder, { n: 10 });
    m.form(x, 0, 0.03, [[0, 0.046, 0.085], [0.025, 0.052, 0.098], [0.06, 0.044, 0.075], [0.085, 0, 0, 0, -0.02]], leder, { n: 10 });
  }
  m.aktTeil = 0;
  // Kittel in Volksfarbe: Schultern, Taille, schwingender Saum
  m.aktFaerb = 1;
  const saum = robe ? 0.05 : soldat ? 0.2 : frau ? 0.3 : 0.235, sr = robe ? 0.2 : frau ? 0.15 : 0.172;
  if (frau) { m.aktFaerb = 0; m.form(0, 0, 0, [[0.11, 0.165, 0.15], [0.08, 0.196, 0.18], [0.11, 0.194, 0.178], [0.22, 0.168, 0.148], [0.34, 0.124, 0.1]], [0x8f7a5c, 0x6d7468, 0x9a6a52][nr % 3]!, { n: 18 }).form(0, 0, 0, [[0.078, 0.199, 0.183], [0.1, 0.198, 0.182]], 0xe2d6bc, { n: 18 }); m.aktFaerb = 1; }
  m.form(0, 0, 0, [[saum + 0.03, sr - 0.03, sr * 0.8 - 0.03], [saum, sr, sr * 0.82], [saum + 0.035, sr * 0.985, sr * 0.81], [0.36, 0.122, 0.098], [0.42, 0.128, 0.102], [0.52, 0.152, 0.108], [0.575, 0.15, 0.1], [0.615, 0.112, 0.082], [0.645, 0.055, 0.055]], 0xf6f6f6, { n: 16 });
  m.form(0, 0, 0, [[saum - 0.004, sr + 0.004, sr * 0.82 + 0.004], [saum + 0.022, sr + 0.004, sr * 0.82 + 0.003]], soldat ? 0xd8c48c : 0xcfcfcf, { n: 16 });
  m.aktFaerb = 0;
  m.form(0, 0, 0, [[0.61, 0.092, 0.08], [0.635, 0.082, 0.076], [0.655, 0.056, 0.056]], 0xe9dcc0, { n: 12 }); // Hemdkragen
  m.form(0, 0, 0, [[0.338, 0.129, 0.105], [0.345, 0.135, 0.111], [0.382, 0.133, 0.109], [0.388, 0.126, 0.102]], 0x5f4229, { n: 16 }).quader(0, 0.34, 0.108, 0.05, 0.046, 0.012, 0xd9a840, { streu: 0 });
  if (soldat) m.aktFaerb = 0, m.form(0, 0, 0, [[0.52, 0.158, 0.114], [0.575, 0.162, 0.112], [0.618, 0.12, 0.09], [0.65, 0.06, 0.06]], EISEN, { n: 16 }); // Kettenkragen
  else if (!robe) m.form(0.14, 0.27, 0.04, [[0, 0.03, 0.045], [0.02, 0.042, 0.058], [0.07, 0.038, 0.05], [0.085, 0, 0]], 0x8a5f38, { n: 8 }); // Gürteltasche
  // Kopf
  m.mass = 0.86; m.oy = 0.66 * 0.14;
  m.form(0, 0, 0, [[0.6, 0.05, 0.05], [0.68, 0.05, 0.052]], HAUT, { n: 10 });
  m.form(0, 0, 0, [[0.648, 0, 0, 0, 0.03], [0.655, 0.045, 0.045, 0, 0.03], [0.685, 0.082, 0.084, 0, 0.018], [0.73, 0.112, 0.115, 0, 0.006], [0.79, 0.127, 0.13], [0.85, 0.122, 0.126], [0.9, 0.09, 0.095], [0.935, 0, 0]], HAUT, { n: 16, streu: 0.03 });
  for (const s of [-1, 1]) m.kugel(s * 0.047, 0.782, 0.118, 0.0175, 0x2c2620, { sy: 1.35, streu: 0 }).kugel(s * 0.042, 0.79, 0.133, 0.006, 0xffffff, { streu: 0 }).kugel(s * 0.127, 0.775, -0.005, 0.027, HAUT, { sy: 1.4, streu: 0 }).balken([s * 0.026, 0.825, 0.126], [s * 0.074, 0.82, 0.112], 0.012, haar);
  m.form(0, 0.752, 0.123, [[-0.012, 0.018, 0.012], [0.004, 0.017, 0.018], [0.035, 0.007, 0.006], [0.04, 0, 0]], 0xe0a07a, { n: 8 }).balken([-0.022, 0.722, 0.118], [0.022, 0.722, 0.118], 0.008, 0xa8604c);
  // Haar: Kappe hinten tiefer als vorn, dazu Strähnen oder Zopf
  const lang = frau || (nr % 3 === 0 && !soldat);
  m.form(0, 0, -0.012, [[lang ? 0.64 : 0.7, 0.1, 0.1, 0, -0.012], [0.78, 0.138, 0.132, 0, -0.006], [0.85, 0.134, 0.13], [0.9, 0.103, 0.105], [0.94, 0.05, 0.05], [0.952, 0, 0]], haar, { n: 14, bogen: [1.12, 5.16] });
  m.form(0, 0, -0.004, [[0.845, 0.132, 0.138], [0.885, 0.112, 0.12], [0.93, 0.066, 0.07], [0.952, 0, 0]], haar, { n: 12, bogen: [-1.3, 1.3] });
  if (frau) for (const s of [-1, 1]) m.form(0, 0, 0, [[0.5, 0.006, 0.006, s * 0.12, 0.07], [0.53, 0.024, 0.024, s * 0.12, 0.068], [0.6, 0.027, 0.027, s * 0.125, 0.055], [0.68, 0.032, 0.03, s * 0.128, 0.025], [0.76, 0.02, 0.02, s * 0.12, 0]], haar, { n: 8 }).form(0, 0, 0, [[0.535, 0.028, 0.028, s * 0.12, 0.067], [0.55, 0.028, 0.028, s * 0.12, 0.065]], 0xc9584a, { n: 8 });
  else if (nr % 4 === 1 && !soldat) m.form(0, 0, -0.15, [[0.56, 0.008, 0.008], [0.62, 0.03, 0.026], [0.72, 0.038, 0.034, 0, 0.004], [0.8, 0.02, 0.02, 0, 0.02]], haar, { n: 8 });
  if (['holzfaeller', 'schmied', 'bergmann', 'geologe', 'fischer', 'brauer'].includes(b)) {
    const bart = b === 'geologe' ? 0xd8d4cc : haar;
    m.form(0, 0, 0.012, [[0.612, 0, 0, 0, 0.075], [0.622, 0.034, 0.026, 0, 0.068], [0.655, 0.072, 0.06, 0, 0.042], [0.688, 0.094, 0.094, 0, 0.014], [0.708, 0.106, 0.103]], bart, { n: 14, bogen: [-1.5, 1.5] });
    for (const s of [-1, 1]) m.form(0, 0, 0, [[0.69, 0.117, 0.118], [0.76, 0.13, 0.131], [0.8, 0.128, 0.13]], bart, { n: 5, bogen: s > 0 ? [0.72, 1.6] : [-1.6, -0.72] }).balken([s * 0.004, 0.741, 0.129], [s * 0.05, 0.722, 0.113], 0.026, bart);
  }
  // Kopfbedeckung
  m.aktFaerb = 2;
  /** Hut mit Krempe: Radius, Höhe des Kopfteils, wie weit die Krempe hängt */
  const hut = (r: number, h: number, haengt: number, farbe = 0xffffff, spitz = 0.72): void => {
    m.form(0, 0.87, -0.008, [[-0.012, 0.12, 0.12], [-haengt - 0.012, r, r], [-haengt, r + 0.004, r + 0.004], [0.008, 0.142, 0.144], [h * 0.35, 0.13, 0.134], [h * 0.85, 0.13 * spitz, 0.134 * spitz], [h, 0.07 * spitz, 0.07 * spitz], [h * 1.02, 0, 0]], farbe, { n: 18 });
    const f = m.aktFaerb; m.aktFaerb = 0; m.form(0, 0.878, -0.008, [[0, 0.144, 0.146], [0.026, 0.139, 0.142]], 0x6b4a30, { n: 18 }); m.aktFaerb = f;
  };
  /** Rundes Kopftuch, Mütze oder Helm */
  const haube = (r: number, h: number, farbe = 0xffffff): void => { m.form(0, 0.845, -0.008, [[-0.02, r, r], [0.0, r + 0.006, r + 0.006], [h * 0.45, r * 0.94, r * 0.94], [h * 0.8, r * 0.62, r * 0.62], [h, 0.012, 0.012], [h * 1.01, 0, 0]], farbe, { n: 16 }); };
  /** Kapuze: vorn offen, Zipfel nach hinten */
  const kapuze = (farbe: number): void => { m.form(0, 0, -0.01, [[0.6, 0.15, 0.13], [0.66, 0.115, 0.115], [0.74, 0.142, 0.14], [0.85, 0.146, 0.148], [0.92, 0.11, 0.12, 0, -0.01], [0.98, 0.05, 0.06, 0, -0.06], [1.0, 0, 0, 0, -0.1]], farbe, { n: 16, bogen: [0.72, 5.56] }).form(0, 0, -0.004, [[0.86, 0.147, 0.15], [0.92, 0.11, 0.12], [0.98, 0.05, 0.06, 0, -0.06], [1.0, 0, 0, 0, -0.1]], farbe, { n: 8, bogen: [-0.74, 0.74] }); };
  if (frau && b !== 'bauer' && b !== 'baecker' && b !== 'foerster') m.form(0, 0, -0.012, [[0.7, 0.06, 0.04, 0, -0.12], [0.76, 0.12, 0.09, 0, -0.06], [0.84, 0.147, 0.148], [0.9, 0.122, 0.126], [0.945, 0.07, 0.074], [0.97, 0, 0]], 0xffffff, { n: 16, bogen: [1.2, 5.08] }).form(0, 0, -0.004, [[0.862, 0.144, 0.148], [0.9, 0.124, 0.13], [0.945, 0.07, 0.076], [0.968, 0, 0]], 0xffffff, { n: 14, bogen: [-1.4, 1.4] });
  else if (b === 'haendler') hut(0.25, 0.17, 0.0, 0xffffff, 0.95);
  else if (b === 'kundschafter') { kapuze(0xffffff); m.balken([0.13, 0.88, -0.02], [0.25, 1.08, -0.14], 0.025, 0xffffff); }
  else if (b === 'bauer' || b === 'fischer' || b === 'foerster' || b === 'wasserholer') hut(b === 'bauer' ? 0.27 : 0.215, 0.13, b === 'bauer' ? 0.03 : 0.012);
  else if (b === 'baecker' || b === 'mueller') m.form(0, 0.86, 0, [[0, 0.13, 0.13], [0.05, 0.13, 0.13], [0.07, 0.165, 0.165], [0.12, 0.175, 0.175], [0.16, 0.13, 0.13], [0.18, 0, 0]], 0xffffff, { n: 16 });
  else if (b === 'priester') kapuze(0xffffff);
  else if (soldat) {
    if (truppe !== 0 && truppe !== 2) {
      m.form(0, 0, -0.006, [[0.835, 0.146, 0.15], [0.85, 0.15, 0.154], [0.9, 0.138, 0.142], [0.95, 0.1, 0.104], [0.99, 0.045, 0.045], [1.02, 0.008, 0.008], [1.025, 0, 0]], 0xffffff, { n: 18 }).form(0, 0, -0.006, [[0.832, 0.156, 0.16], [0.838, 0.16, 0.164], [0.858, 0.158, 0.162], [0.864, 0.148, 0.152]], 0xe2d2a0, { n: 18 });
      m.form(0, 0, -0.012, [[0.64, 0.15, 0.13], [0.72, 0.138, 0.13], [0.84, 0.143, 0.143]], 0xcfd4d8, { n: 12, bogen: [1.05, 5.23] });
    }
    if (truppe < 0 || truppe === 3) m.quader(0, 0.755, 0.148, 0.026, 0.1, 0.02, 0xffffff);
    m.aktFaerb = 0;
    if (truppe === 0) { kapuze(0x3c6636); m.form(0, 0, -0.03, [[0.16, 0.2, 0.17], [0.4, 0.165, 0.13], [0.6, 0.14, 0.1]], 0x345a30, { n: 10, bogen: [1.75, 4.53] }).balken([0.12, 0.9, 0], [0.22, 1.1, -0.12], 0.025, 0xf2ead8); }
    if (truppe === 1) m.form(0, 0.98, -0.02, [[0, 0.02, 0.09], [0.07, 0.02, 0.12, 0, -0.02], [0.13, 0.008, 0.08, 0, -0.06], [0.14, 0, 0, 0, -0.08]], 0xf4f8fa, { n: 8 }).form(0, 0, 0, [[0.55, 0.165, 0.12], [0.6, 0.165, 0.125], [0.64, 0.1, 0.09]], 0xdfe8ec, { n: 14 });
    if (truppe === 2) hut(0.25, 0.13, 0.03, 0xe6c566);
    if (truppe === 3) for (const s of [-1, 1]) m.form(0, 0.9, 0, [[0, 0.03, 0.03, s * 0.14], [0.04, 0.027, 0.027, s * 0.19], [0.1, 0.018, 0.018, s * 0.225], [0.17, 0, 0, s * 0.215]], 0xefe6d2, { n: 8 });
    if (b === 'hauptmann') { m.aktFaerb = 1; m.form(0, 1.0, -0.02, [[0, 0.014, 0.05], [0.06, 0.024, 0.11, 0, -0.02], [0.12, 0.02, 0.11, 0, -0.05], [0.16, 0, 0, 0, -0.1]], 0xffffff, { n: 8 }); }
  } else if (b === 'heiler') m.form(0, 0, -0.012, [[0.62, 0.14, 0.13], [0.72, 0.14, 0.135], [0.86, 0.143, 0.145], [0.93, 0.09, 0.1], [0.955, 0, 0]], 0xffffff, { n: 14, bogen: [0.95, 5.33] });
  else if (b !== 'geologe' && nr % 2) haube(0.146, 0.15);
  else haube(0.149, 0.128);
  m.mass = 1; m.oy = 0;
  if (['schmied', 'schmelzer', 'metzger', 'baecker', 'mueller', 'brauer', 'saeger', 'steinmetz'].includes(b)) { // Schürze liegt vorn an
    const l = b === 'schmied' || b === 'schmelzer'; m.aktFaerb = l ? 0 : 2;
    m.form(0, 0, 0.004, [[0.2, 0.182, 0.15], [0.27, 0.178, 0.146], [0.36, 0.139, 0.116], [0.42, 0.134, 0.108], [0.54, 0.154, 0.114]], l ? 0x5b3f2a : 0xf0f0f0, { n: 10, bogen: [-0.85, 0.85] });
  }
  // Arme: Ärmel in Volksfarbe, Hemd, Hand
  for (const [t, s] of [[3, 1], [4, -1]] as const) {
    m.aktTeil = t; m.aktFaerb = 1;
    m.form(s * 0.15, 0, 0, [[0.435, 0.045, 0.048, s * 0.034], [0.445, 0.05, 0.053, s * 0.034], [0.52, 0.048, 0.054, s * 0.018], [0.58, 0.046, 0.052, s * 0.002], [0.615, 0.026, 0.034, -s * 0.012], [0.625, 0, 0, -s * 0.02]], 0xe6e6e6, { n: 10 });
    m.aktFaerb = 0;
    m.form(s * 0.15, 0, 0, [[0.355, 0.03, 0.032, s * 0.044], [0.365, 0.035, 0.038, s * 0.044], [0.44, 0.039, 0.043, s * 0.034]], soldat ? 0x7a5a3c : 0xe9dcc0, { n: 9 });
    m.form(s * 0.194, 0, 0.006, [[0.29, 0, 0], [0.3, 0.022, 0.026], [0.33, 0.029, 0.034], [0.365, 0.022, 0.025]], HAUT, { n: 8 });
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
    m.aktTeil = 4; m.aktFaerb = 1; m.schild(-0.265, 0.4, 0.04, 0.3, 0.3, 0xf4f4f4, 0xdfe8ec);
  } else if (truppe === 2) {
    m.balken([x, y, -0.3], [x, y, 0.5], 0.045, HOLZ).balken([x, y, 0.5], [x, y - 0.06, 0.58], 0.025, 0x4a4a4a).balken([x, y - 0.06, 0.58], [x, y - 0.3, 0.78], 0.085, 0x6e4a2a).balken([x, y - 0.24, 0.73], [x, y - 0.3, 0.78], 0.1, EISEN);
  } else if (b === 'schwert' || b === 'hauptmann') {
    m.quader(x, y - 0.02, 0.07, 0.05, 0.05, 0.03, 0x8a6a2c).quader(x, y - 0.075, 0.09, 0.03, 0.17, 0.03, 0xb48a36);
    m.quader(x, y - 0.03, b === 'hauptmann' ? 0.36 : 0.32, 0.022, 0.065, b === 'hauptmann' ? 0.54 : 0.44, 0xd9e0e6);
    m.aktTeil = 4; m.aktFaerb = 1;
    if (truppe === 3) m.schild(-0.27, 0.42, 0.06, 0.76, 0.48, 0xf4f4f4, 0xb9a06a, 0.35); else m.schild(-0.265, 0.4, 0.04, 0.46, 0.36, 0xf4f4f4, 0xb9c0c4, b === 'hauptmann' ? 0.8 : 0);
    m.aktFaerb = 0; m.kugel(-0.325, 0.42, 0.045, 0.042, EISEN, { streu: 0 });
  } else if (b === 'bogen') {
    m.aktTeil = 4;
    m.balken([-0.2, 0.34, 0.02], [-0.2, 0.36, 0.36], 0.03, 0x7a4f28).balken([-0.2, 0.33, -0.3], [-0.2, 0.27, -0.16], 0.035, 0x7a4f28);
    m.balken([-0.2, 0.27, -0.2], [-0.2, 0.27, 0.22], 0.04, 0x7a4f28).balken([-0.2, 0.27, 0.22], [-0.2, 0.36, 0.36], 0.035, 0x7a4f28).balken([-0.2, 0.36, -0.32], [-0.2, 0.36, 0.36], 0.008, 0xf0f0e0);
    m.aktTeil = 0; m.quader(0.05, 0.42, -0.15, 0.11, 0.32, 0.09, 0x7a5230).quader(0.05, 0.74, -0.15, 0.08, 0.06, 0.06, 0xe8e0d0);
  }
  m.aktTeil = 0; m.aktFaerb = 0;
  if (b === 'kundschafter') { m.aktFaerb = 2; umhang(m, 0.17); m.aktFaerb = 0; m.form(0, 0.38, -0.185, [[0, 0.08, 0.04], [0.02, 0.105, 0.055], [0.16, 0.1, 0.055], [0.2, 0.06, 0.03], [0.205, 0, 0]], 0x8a5f38, { n: 10 }).balken([-0.12, 0.61, -0.18], [0.12, 0.61, -0.18], 0.075, 0xd9ccb0); }
  if (b === 'geologe') m.form(0, 0.34, -0.165, [[0, 0.09, 0.045], [0.03, 0.12, 0.065], [0.2, 0.115, 0.065], [0.26, 0.07, 0.04], [0.265, 0, 0]], 0x7a5a3a, { n: 12 });
  if (b === 'pionier' || b === 'hauptmann') {
    m.balken([-0.08, 0.35, -0.15], [-0.08, 1.32, -0.17], 0.03, BALKEN);
    m.tuch(-0.075, 1.19, -0.17, 0.36, 0.22, 0xffffff, { volk: true });
  }
  if (b === 'hauptmann') { m.aktFaerb = 1; umhang(m, 0.08); }
  return m.geometrie();
}

/** Packesel, Blick nach +z; Decke in Volksfarbe */
export function esel(): THREE.BufferGeometry {
  const m = new Modell(), fell = 0x8c8279;
  for (const [t, x, z] of [[1, -0.09, 0.24], [2, 0.09, 0.24], [2, -0.09, -0.26], [1, 0.09, -0.26]] as const) {
    m.aktTeil = t; m.form(x, 0, z, [[0.05, 0.026, 0.03], [0.16, 0.024, 0.028], [0.2, 0.032, 0.036], [0.34, 0.052, 0.062], [0.44, 0.06, 0.075]], 0x7a7068, { n: 9 }).form(x, 0, z + 0.008, [[0, 0.044, 0.052], [0.055, 0.032, 0.036], [0.06, 0, 0]], 0x3a332c, { n: 9 });
  }
  m.aktTeil = 0;
  m.form(0, 0.5, 0, [[-0.42, 0, 0], [-0.4, 0.07, 0.08, 0, -0.03], [-0.32, 0.14, 0.15, 0, -0.01], [-0.12, 0.165, 0.17, 0, 0.015], [0.12, 0.16, 0.165, 0, 0.01], [0.3, 0.13, 0.15, 0, -0.03], [0.4, 0.07, 0.09, 0, -0.06], [0.43, 0, 0, 0, -0.07]], fell, { achse: 'z', n: 16 });
  m.form(0, 0, 0, [[0.52, 0.09, 0.13, 0, 0.3], [0.66, 0.075, 0.1, 0, 0.38], [0.8, 0.065, 0.08, 0, 0.46], [0.9, 0.05, 0.06, 0, 0.52]], fell, { n: 12 });
  m.form(0, 0.88, 0, [[0.44, 0, 0, 0, -0.01], [0.46, 0.06, 0.07, 0, -0.01], [0.55, 0.078, 0.09], [0.66, 0.06, 0.07, 0, 0.02]], fell, { achse: 'z', n: 12 }).form(0, 0.86, 0, [[0.65, 0.061, 0.069, 0, 0.002], [0.74, 0.056, 0.058, 0, 0.012], [0.79, 0.045, 0.045, 0, 0.016], [0.81, 0, 0, 0, 0.018]], 0xd8d0c4, { achse: 'z', n: 12 });
  for (const s of [-1, 1]) m.form(s * 0.05, 0.94, 0.5, [[0, 0.02, 0.018], [0.08, 0.034, 0.02, s * 0.015], [0.18, 0.022, 0.014, s * 0.035], [0.24, 0, 0, s * 0.045]], 0x6f655d, { n: 8 }).kugel(s * 0.07, 0.905, 0.61, 0.016, 0x1c1713, { streu: 0 });
  m.balken([0, 0.68, 0.22], [0, 0.98, 0.42], 0.05, 0x4a423b).balken([0, 0.6, -0.39], [0, 0.26, -0.46], 0.035, 0x4a423b).kugel(0, 0.25, -0.46, 0.04, 0x4a423b, { sy: 1.6 });
  m.aktFaerb = 1; m.form(0, 0.5, 0, [[-0.26, 0.172, 0.182, 0, 0.0], [0.18, 0.17, 0.182, 0, 0.0]], 0xffffff, { achse: 'z', n: 14, bogen: [1.35, 4.93] });
  m.aktFaerb = 0;
  for (const s of [-1, 1]) m.form(s * 0.245, 0.35, -0.04, [[0, 0.055, 0.13], [0.02, 0.075, 0.155], [0.22, 0.09, 0.175], [0.25, 0.085, 0.17], [0.22, 0.07, 0.15], [0.21, 0, 0]], 0xa9794a, { n: 14 });
  return m.geometrie();
}

/** Bootsrumpf mit Bordwand, Boden und hochgezogenem Bug; l = halbe Länge */
function rumpf(m: Modell, l: number, b: number, h: number, holz: number): void {
  const n = 14, k = 6, breite = (q: number): number => b * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(q), q > 0 ? 2.2 : 3.2)), 0.75) + 0.015, bord = (q: number): number => h * (0.62 + (q > 0 ? 0.5 : 0.28) * q * q);
  const P = (i: number, j: number, innen: number): [number, number, number] => { const q = (i / n) * 2 - 1, a = (j / k) * Math.PI - Math.PI / 2, br = breite(q) - innen, o = bord(q), t = h * 0.42 + h * 0.3 * q * q * -1; return [Math.sin(a) * br, o - Math.pow(Math.cos(a), 0.7) * (o + t - innen * 1.6), q * (l - innen)]; };
  const N = (i: number, j: number, s: number): [number, number, number] => { const a = (j / k) * Math.PI - Math.PI / 2, q = (i / n) * 2 - 1; return [s * Math.sin(a), -s * Math.cos(a), s * q * Math.abs(q) * 0.8]; };
  for (let j = 0; j < k; j++) for (let i = 0; i < n; i++) {
    const f = j % 2 ? holz : 0x8b6340, e = [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]] as const;
    m.flaeche([...e].reverse().map(([a, c]) => P(a, c, 0)), f, 0.03, [...e].reverse().map(([a, c]) => N(a, c, 1))); m.flaeche(e.map(([a, c]) => P(a, c, 0.035)), 0xa9794a, 0.03, e.map(([a, c]) => N(a, c, -1)));
  }
  for (const j of [0, k]) for (let i = 0; i < n; i++) { const a = P(i, j, 0.015), c = P(i + 1, j, 0.015); m.balken([a[0], a[1] + 0.01, a[2]], [c[0], c[1] + 0.01, c[2]], 0.05, 0x5d3f24); }
  const v = P(n, 0, 0); m.balken([0, -h * 0.2, l - 0.03], [0, v[1] + 0.16, l + 0.05], 0.06, 0x5d3f24);
}

/** Handelsboot; Segel in Naturton, Wimpel golden */
export function boot(): THREE.BufferGeometry {
  const m = new Modell(), holz = 0x7d5633;
  rumpf(m, 1.18, 0.36, 0.34, holz);
  m.balken([0, 0.12, 0.1], [0, 2.1, 0.1], 0.07, 0x4a3520).balken([-0.72, 1.78, 0.12], [0.72, 1.78, 0.12], 0.05, 0x4a3520).balken([-0.62, 0.68, 0.14], [0.62, 0.68, 0.14], 0.035, 0x4a3520);
  // Segel, vom Wind gebläht
  const sp = 10, re = 6, S = (u: number, v: number): [number, number, number] => [(u - 0.5) * (1.24 + 0.14 * v), 0.7 + v * 1.05, 0.16 + 0.3 * Math.sin(Math.PI * v) * (0.45 + 0.55 * Math.sin(Math.PI * u))];
  const N = (u: number, v: number, s: number): [number, number, number] => { const a = S(u + 0.01, v), b = S(u - 0.01, v), c = S(u, v + 0.01), d = S(u, v - 0.01); return [-s * (a[2] - b[2]) / (a[0] - b[0]), -s * (c[2] - d[2]) / 0.021, s]; };
  m.aktArt = 0;
  for (let i = 0; i < sp; i++) for (let k = 0; k < re; k++) {
    const e: [number, number][] = [[i / sp, k / re], [(i + 1) / sp, k / re], [(i + 1) / sp, (k + 1) / re], [i / sp, (k + 1) / re]], f = (i >> 1) & 1 ? 0xc9973f : 0xf1e8d2;
    m.flaeche(e.map((q) => S(...q)), f, 0, e.map((q) => N(...q, 1))); m.flaeche([...e].reverse().map((q) => S(...q)), f, 0, [...e].reverse().map((q) => N(...q, -1)));
  }
  m.aktArt = -1;
  m.balken([0, 2.0, 0.1], [0, 0.3, 1.1], 0.014, 0xcbb68a).balken([0, 2.0, 0.1], [0, 0.3, -1.05], 0.014, 0xcbb68a).quader(0.2, 2.0, 0.1, 0.36, 0.12, 0.012, 0xe0b84c).fass(-0.12, 0.08, -0.5, 0.7).quader(0.14, 0.08, -0.55, 0.24, 0.22, 0.24, 0x94683c);
  return m.geometrie();
}

/** Ruderboot der Fischer */
export function kahn(): THREE.BufferGeometry {
  const m = new Modell(), holz = 0x8a5f38;
  rumpf(m, 0.8, 0.28, 0.26, holz);
  m.quader(0, 0.13, -0.1, 0.48, 0.035, 0.15, 0xb08a58).quader(0, 0.13, 0.36, 0.38, 0.035, 0.12, 0xb08a58);
  for (const s of [-1, 1]) m.balken([s * 0.24, 0.24, 0.05], [s * 0.72, -0.02, 0.2], 0.035, 0xb99a62).quader(s * 0.74, -0.06, 0.21, 0.16, 0.03, 0.09, 0xb99a62);
  m.form(0, 0.02, -0.42, [[0, 0.13, 0.13], [0.06, 0.12, 0.12], [0.1, 0.05, 0.05], [0.11, 0, 0]], 0xa9b3a0, { n: 12, streu: 0.1 });
  return m.geometrie();
}

const BAUE: Record<Ware, (m: Modell) => void> = {
  // runder Stamm mit hellen Schnittflächen, Jahresring und Aststumpf
  stamm: (m) => {
    const alt = m.dreh; m.dreh += 1.57;
    m.form(0, 0.085, 0, [[-0.36, 0.078, 0.078], [-0.2, 0.083, 0.08], [0.05, 0.079, 0.082], [0.36, 0.07, 0.07]], 0xa67a50, { achse: 'z', n: 14 });
    for (const [e, r] of [[-1, 0.076], [1, 0.068]] as const) {
      m.form(0, 0.085, 0, e < 0 ? [[-0.363, 0, 0], [-0.362, r, r], [-0.355, r, r]] : [[0.355, r, r], [0.362, r, r], [0.363, 0, 0]], 0xe6c48a, { achse: 'z', n: 14, streu: 0 });
      m.form(0, 0.085, 0, e < 0 ? [[-0.366, 0, 0], [-0.365, r * 0.5, r * 0.5], [-0.362, r * 0.5, r * 0.5]] : [[0.362, r * 0.5, r * 0.5], [0.365, r * 0.5, r * 0.5], [0.366, 0, 0]], 0xcfa263, { achse: 'z', n: 12, streu: 0 });
    }
    m.dreh = alt; m.balken([0.12, 0.13, 0], [0.16, 0.2, 0.02], 0.035, 0xa67a50);
  },
  brett: (m) => m.quader(0, 0, 0, 0.62, 0.045, 0.17, 0xdcb47a).quader(0, 0.05, 0.01, 0.6, 0.045, 0.16, 0xcfa468),
  stein: (m) => m.brocken(0, 0.09, 0, 0.13, 0xbab4a8, 0.8).brocken(0.15, 0.05, 0.05, 0.075, 0xaca698, 0.8),
  fisch: (m) => { for (const [x, z, d, f] of [[0, -0.03, 1.5, 0x8fb0c4], [0.03, 0.07, 1.75, 0x9fbccd]] as const) { const alt = [m.ox, m.oz, m.dreh] as const; m.ox += x; m.oz += z; m.dreh += d; m.form(0, 0.05, 0, [[-0.2, 0.05, 0.006], [-0.15, 0.012, 0.018], [-0.05, 0.03, 0.045], [0.06, 0.036, 0.05], [0.14, 0.022, 0.03], [0.17, 0, 0]], f, { achse: 'z', n: 10 }).kugel(0.02, 0.07, 0.12, 0.009, 0x20262a, { streu: 0 }); [m.ox, m.oz, m.dreh] = alt; } },
  korn: (m) => m.form(0, 0, 0, [[0, 0.085, 0.085], [0.1, 0.05, 0.05], [0.16, 0.04, 0.04], [0.24, 0.075, 0.075], [0.33, 0.13, 0.13], [0.345, 0.1, 0.1], [0.36, 0, 0]], 0xe0bb4e, { n: 14 }).form(0, 0, 0, [[0.14, 0.047, 0.047], [0.18, 0.047, 0.047]], 0x9a6f38, { n: 12 }),
  mehl: (m) => m.form(0, 0, 0, [[0, 0.07, 0.06], [0.02, 0.105, 0.09], [0.1, 0.115, 0.098], [0.19, 0.09, 0.075], [0.225, 0.035, 0.035], [0.24, 0.032, 0.032], [0.275, 0.06, 0.055], [0.27, 0, 0]], 0xf0e8d6, { n: 14 }).form(0, 0, 0, [[0.218, 0.04, 0.04], [0.24, 0.038, 0.038]], 0x9a7748, { n: 10 }),
  brot: (m) => { for (const [x, z, f] of [[-0.06, -0.03, 0xc98a45], [0.1, 0.05, 0xb97a3a]] as const) { m.form(x, 0.065, z, [[-0.13, 0, 0], [-0.115, 0.04, 0.035], [-0.05, 0.072, 0.062], [0.05, 0.072, 0.062], [0.115, 0.04, 0.035], [0.13, 0, 0]], f, { achse: 'z', n: 12 }); for (const q of [-0.05, 0, 0.05]) m.balken([x - 0.03, 0.122, z + q - 0.012], [x + 0.03, 0.122, z + q + 0.012], 0.014, 0xecc588); } },
  wasser: (m) => m.zylinder(0, 0, 0, 0.1, 0.2, 0x8a6138, { r2: 0.13, n: 8, deckel: 0x55a0c8 }),
  schwein: (m) => schwein(m, 0, 0, 0, 1.57, 0.8),
  fleisch: (m) => { const alt = m.dreh; m.dreh += 1.57; m.form(0, 0.075, 0, [[-0.15, 0, 0], [-0.13, 0.055, 0.05], [-0.04, 0.09, 0.075], [0.05, 0.07, 0.06], [0.11, 0.03, 0.028], [0.12, 0, 0]], 0xa85444, { achse: 'z', n: 14 }).form(0, 0.075, 0, [[0.1, 0.016, 0.016], [0.19, 0.014, 0.014], [0.2, 0.028, 0.02], [0.22, 0, 0]], 0xf2ead8, { achse: 'z', n: 8 }).form(0, 0.075, 0, [[-0.154, 0, 0], [-0.15, 0.03, 0.026], [-0.138, 0.044, 0.04]], 0xf0d8c4, { achse: 'z', n: 12 }); m.dreh = alt; },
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
