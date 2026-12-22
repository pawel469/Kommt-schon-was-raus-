// Kartenerzeugung. Karten sind drehsymmetrisch, damit alle Völker gleiche Bedingungen haben.
import { Zufall, rauschen } from './zufall.ts';

export const TIEF = 0, FLACH = 1, SAND = 2, GRAS = 3, BERG = 4, GIPFEL = 5;
export const AUSGEWACHSEN = 4;

export type Kartenart = 'flusstal' | 'seenland' | 'hochland';
export const KARTEN: { id: Kartenart; name: string; text: string }[] = [
  { id: 'flusstal', name: 'Flusstal', text: 'Ein breiter Fluss trennt die Völker. Zwei Furten – und im Winter überall Eis.' },
  { id: 'seenland', name: 'Seenland', text: 'Viele kleine Seen, weite Wälder, offene Wege von Anfang an.' },
  { id: 'hochland', name: 'Hochland', text: 'Ein Gebirgszug mit engen Pässen und reichlich Erz.' },
];

export interface Karte {
  b: number; h: number;
  hoehe: Float32Array; boden: Uint8Array;
  erz: Uint8Array; erzMenge: Uint8Array;
  baum: Uint8Array; fels: Uint8Array; fisch: Uint8Array;
  starts: { x: number; y: number }[];
}

interface Fleck { x: number; y: number; r: number; k: number }

const glatt = (a: number, b: number, v: number): number => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export function erzeugeKarte(art: Kartenart, voelker: number, saat: number, groesse?: number): Karte {
  const vier = voelker > 2;
  const b = groesse ?? (vier ? 160 : 128), h = b, n = b * h;
  const zf = new Zufall(saat ^ 0x51ed);
  const r1 = rauschen(saat + 1), r2 = rauschen(saat + 2), r3 = rauschen(saat + 3), r4 = rauschen(saat + 4);
  const m = (b - 1) / 2;
  const nDreh = vier ? 4 : 2;
  const drehe = (x: number, y: number, k: number): [number, number] => {
    let dx = x - m, dy = y - m;
    const schritte = vier ? k : k * 2;
    for (let i = 0; i < schritte; i++) { const t = dx; dx = -dy; dy = t; }
    return [m + dx, m + dy];
  };
  const starts: { x: number; y: number }[] = [];
  const s0 = vier ? { x: b * 0.24, y: b * 0.25 } : { x: b * 0.25, y: b * 0.27 };
  for (let k = 0; k < nDreh; k++) {
    const [x, y] = drehe(s0.x, s0.y, k);
    starts.push({ x: Math.round(x), y: Math.round(y) });
  }

  // Landmarken rund um Volk 0, danach gedreht
  const weg = Math.atan2(s0.y - m, s0.x - m); // zeigt vom Mittelpunkt weg
  const pol = (w: number, d: number): { x: number; y: number } => ({ x: s0.x + Math.cos(w) * d, y: s0.y + Math.sin(w) * d });
  const seite = zf.naechste() < 0.5 ? 1 : -1;
  const berge: Fleck[] = [], seen: Fleck[] = [], waelder: Fleck[] = [], felsen: Fleck[] = [], ebenen: Fleck[] = [];
  const lege = (liste: Fleck[], p: { x: number; y: number }, r: number, art2 = 0): void => {
    for (let k = 0; k < nDreh; k++) { const [x, y] = drehe(p.x, p.y, k); liste.push({ x, y, r, k: art2 }); }
  };
  lege(ebenen, s0, 15);
  lege(berge, pol(weg + seite * (1.45 + zf.zwischen(-0.1, 0.1)), 22), 10.5, 0); // Hausberg: Kohle, Eisen, Granit
  lege(berge, pol(weg + Math.PI + seite * 1.0, vier ? 24 : 27), 8, 1); // Grenzberg: Gold, Kohle, Eisen
  lege(seen, pol(weg - seite * 1.35, 14.5), 4.6);
  lege(seen, pol(weg + Math.PI - seite * 0.55, 23), 3.6);
  lege(waelder, pol(weg + seite * 0.5, 13), 7.5);
  lege(waelder, pol(weg - seite * 2.2, 15), 6.5);
  lege(waelder, pol(weg + Math.PI + seite * 0.3, 19), 6);
  lege(felsen, pol(weg - seite * 0.45, 13), 2.7);
  lege(felsen, pol(weg + Math.PI + seite * 0.55, 13.5), 2.7);
  lege(felsen, pol(weg - seite * 1.9, 24), 2.6);

  const naehe = (liste: Fleck[], x: number, y: number, stoer: number, weite = 1): number => {
    let best = 0;
    for (const f of liste) {
      const d = Math.hypot(x - f.x, y - f.y) / (f.r * weite) + stoer;
      best = Math.max(best, 1 - d);
    }
    return best; // >0 innerhalb, 1 im Zentrum
  };
  const mittel = (f: (x: number, y: number, o?: number) => number, x: number, y: number, s: number, o: number): number => {
    let v = 0;
    for (let k = 0; k < nDreh; k++) { const [dx, dy] = drehe(x, y, k); v += f(dx * s + 50, dy * s + 50, o); }
    v = v / nDreh - 0.5;
    return v * (vier ? 2 : 1.45); // Mitteln dämpft, wieder strecken; etwa -0.5..0.5
  };

  const hoehe = new Float32Array(n), boden = new Uint8Array(n), erz = new Uint8Array(n), erzMenge = new Uint8Array(n);
  const baum = new Uint8Array(n), fels = new Uint8Array(n), fisch = new Uint8Array(n);

  // Flusslauf: Abstand zur Trennlinie; ungerade Funktion hält die Drehsymmetrie
  const achse = vier ? 0 : weg + Math.PI / 2;
  const phase = zf.zwischen(0.055, 0.075);
  const flussAbstand = (x: number, y: number): { d: number; s: number } => {
    let best = { d: 1e9, s: 0 };
    for (let k = 0; k < (vier ? 2 : 1); k++) {
      const a = achse + k * Math.PI / 2;
      const s = (x - m) * Math.cos(a) + (y - m) * Math.sin(a);
      const q = -(x - m) * Math.sin(a) + (y - m) * Math.cos(a);
      const d = Math.abs(q - Math.sin(s * phase) * 5.5 - Math.sin(s * phase * 2.3) * 1.8);
      if (d < best.d) best = { d, s };
    }
    return best;
  };

  for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) {
    const i = y * b + x;
    const grob = mittel(r1, x, y, 0.035, 3), fein = mittel(r2, x, y, 0.11, 3);
    const eben = Math.min(1, naehe(ebenen, x, y, 0) * 2.2);
    let z = 1.5 + (grob * 3.2 + fein * 0.8) * (1 - Math.max(0, eben) * 0.85);
    z = Math.max(0.55, z);
    // Seen
    let see = naehe(seen, x, y, fein * 0.5);
    if (art === 'seenland') see = Math.max(see, (-mittel(r4, x, y, 0.05, 2) - 0.13) * 5 * (1 - Math.max(0, eben)));
    // Berge
    let berg = naehe(berge, x, y, fein * 0.45);
    if (art === 'hochland') {
      const f = flussAbstand(x, y);
      const pass = Math.min(Math.abs(Math.abs(f.s) - b * 0.17), Math.abs(Math.abs(f.s) - b * 0.52));
      const kamm = 1 - f.d / 8 + fein * 0.6;
      berg = Math.max(berg, kamm * glatt(3, 8, pass));
    }
    if (berg > 0) z += glatt(0, 0.95, berg) * (5.4 + fein * 5);
    const hang = naehe(seen, x, y, 0, 2.3); // sanfter Hang zum Ufer
    if (hang > 0) z += (0.6 - z) * glatt(0, 0.52, hang) * (berg > 0 ? 0.5 : 1);
    if (see > 0 && berg <= 0.05) z = z * (1 - glatt(0, 0.25, see)) - glatt(0.05, 0.7, see) * 1.5;
    // Fluss
    if (art === 'flusstal') {
      const f = flussAbstand(x, y);
      const breite = 3.6 + fein * 1.5;
      const furt = Math.abs(Math.abs(f.s) - b * 0.2);
      const t = glatt(breite + 3.5, breite - 0.6, f.d);
      const grund = furt < 2.6 ? 0.16 : -0.75;
      z = z * (1 - t) + grund * t;
      if (t > 0.2) berg = Math.min(berg, 0);
    }
    // Rand: Meer
    const rand = Math.min(x, y, b - 1 - x, h - 1 - y) + fein * 7;
    const kueste = glatt(9, 3, rand);
    if (kueste > 0) { z = z * (1 - kueste) - 2.6 * kueste; if (kueste > 0.3) berg = 0; }
    hoehe[i] = z;
    boden[i] = z < -1.15 ? TIEF : z < 0.02 ? FLACH : z < 0.5 && berg <= 0 ? SAND : berg > 0.16 ? BERG : GRAS;
    if (boden[i] === BERG && z > 7.3) boden[i] = GIPFEL;
  }

  // Bodenschätze, Bäume, Felsen, Fische. Zufall je Feld aus dem kleinsten gedrehten Index, damit es symmetrisch bleibt
  const einzelZufall = (x: number, y: number, salz: number): number => {
    let k0 = 1e9;
    for (let k = 0; k < nDreh; k++) { const [dx, dy] = drehe(x, y, k); k0 = Math.min(k0, Math.round(dy) * b + Math.round(dx)); }
    return new Zufall(Math.imul(k0 + 1, 2654435761) ^ (saat + salz)).naechste();
  };
  for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) {
    const i = y * b + x, bo = boden[i]!;
    const z1 = einzelZufall(x, y, 11), z2 = einzelZufall(x, y, 29);
    if (bo === BERG) {
      let nah: Fleck | null = null, nd = 1e9;
      for (const f of berge) { const d = Math.hypot(x - f.x, y - f.y); if (d < nd) { nd = d; nah = f; } }
      // Sorten in Tortenstücken um die Bergmitte, relativ zur Richtung Kartenmitte
      const zurMitte = Math.atan2(m - nah!.y, m - nah!.x);
      let w = (Math.atan2(y - nah!.y, x - nah!.x) - zurMitte + mittel(r3, x, y, 0.13, 2) * 1.2) / (2 * Math.PI);
      w = ((w % 1) + 1) % 1;
      let sorte = nah!.k === 0
        ? (w < 0.42 ? 1 : w < 0.78 ? 2 : 4)
        : (w < 0.45 ? 3 : w < 0.72 ? 1 : 2);
      if (nd > nah!.r * 1.7) sorte = 1 + Math.floor(((mittel(r4, x, y, 0.07, 2) + 0.5) * 7.9) % 4);
      if (z1 < 0.86) { erz[i] = sorte; erzMenge[i] = 9 + Math.floor(z2 * 12); }
      continue;
    }
    if (bo === TIEF || bo === FLACH) { if (z1 < 0.5) fisch[i] = 3 + Math.floor(z2 * 5); continue; }
    if (bo !== GRAS) continue;
    const nahStart = starts.some((s) => Math.abs(x - s.x) < 6 && Math.abs(y - s.y) < 6);
    if (nahStart) continue;
    const fe = naehe(felsen, x, y, mittel(r3, x, y, 0.3, 2) * 0.5);
    if (fe > 0 && z1 < 0.72) { fels[i] = 5 + Math.floor(z2 * 7); continue; }
    const wald = Math.max(naehe(waelder, x, y, mittel(r3, x, y, 0.16, 2)) * 1.6, (mittel(r3, x, y, 0.06, 3) - 0.1) * 3.2);
    const freiraum = starts.some((s) => Math.hypot(x - s.x, y - s.y) < 9);
    const p = freiraum ? 0 : Math.min(0.62, wald) + 0.012;
    if (z1 < p) baum[i] = z2 < 0.85 ? AUSGEWACHSEN : 1 + Math.floor(z2 * 20) % 3;
  }
  return { b, h, hoehe, boden, erz, erzMenge, baum, fels, fisch, starts: starts.slice(0, Math.max(2, voelker)) };
}
