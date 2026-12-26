// Was jede Insel am Boden unverwechselbar macht: Dünen, Felsstufen, Waldboden und nasser Sand als Flächen, Blumenwiesen in Gruppen und kleine Fundstücke.
// Alles kommt einmal in die Bodenkachel und kostet danach nichts mehr. Nichts davon ist anklickbar: matte Farben, kein dunkler Rand, kein Funkeln.
import { mische } from './baustil.ts';
import { B, BERG, EICHE, FLACH, GRAS, SAND, STK, TANNE, rausch, zufall } from './karte.ts';
import type { Karte } from './karte.ts';

const F = 16;
/** Bodenfarben einer Landschaft, siehe FARBEN in fernbilder.ts */
export interface Palette { winter: boolean; P: { gras: string[]; tupf: string[] }; Wa: string[]; Sa: string[]; Be: string[] }
type Netz = (x: number, y: number) => number;
type At = (x: number, y: number) => number;

// ---------- Flächen ----------
/** Rauschnetze einer Kachel und wie dicht der Wald auf jedem Feld steht; alle Landschaften einer Kachel teilen sie sich */
export interface Grund { duene: Netz; stufe: Netz; ader: Netz; fleck: Netz; fein: Netz; weit: Netz; hoehe: Netz; glut: Netz; wald: Uint8Array; /** 1, wo im Umkreis eines Feldes Wald steht */ nah: Uint8Array; X: number; Y: number }
export function grund(netz: (tx: number, ty: number, n: number) => Netz, k: Karte, ox: number, oy: number): Grund {
  const X = ox / F - 1, Y = oy / F - 1, n = STK + 2, wald = new Uint8Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const a = X + x + u, b = Y + y + v; if (a < 0 || b < 0 || a >= B || b >= B) continue; const q = k.natur[b * B + a]; if (q === EICHE || q === TANNE) wald[y * n + x]!++; }
  const nah = new Uint8Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) if (x + u >= 0 && y + v >= 0 && x + u < n && y + v < n && wald[(y + v) * n + x + u]! > 2) nah[y * n + x] = 1;
  const duene = netz(46, 30, 21), stufe = netz(34, 24, 22), ader = netz(17, 13, 23), fein = netz(5, 4, 25), W = STK * F + 8, merke = (f: Netz): Netz => { let T: Float32Array | null = null; return (x, y) => { T ??= new Float32Array(W * W).fill(-1); const i = (y - oy + 4) * W + x - ox + 4, t = T[i]!; return t >= 0 ? t : (T[i] = Math.fround(f(x, y))); }; }; // jeder Wert wird mehrmals gebraucht
  return { duene, stufe, ader, fleck: netz(30, 26, 24), fein, weit: netz(54, 44, 26), hoehe: merke((x, y) => stufe(x, y) * 0.62 + duene(x, y) * 0.2 + ader(x, y) * 0.12 + fein(x, y) * 0.06), glut: merke((x, y) => (stufe(x, y) * 0.75 + ader(x, y) * 0.15 + fein(x, y) * 0.1 > 0.5 ? 1 : 0)), wald, nah, X, Y };
}
/** Farbe einer Bodenart an einem Weltpixel; x und y zählen in der Kachel, z ist der Würfel des Pixels */
export interface Ton { sand: (x: number, y: number, wx: number, wy: number, z: number, f: string) => string; fels: (wx: number, wy: number, z: number, l: number) => string; gras: (x: number, y: number, wx: number, wy: number, z: number, f: string) => string; flach: (x: number, y: number, wx: number, wy: number, f: string) => string }
/** Was unter den Bäumen liegt: Grundton, Anteil, Krümel */
const LAUB: Record<string, [string, number, string[]]> = { bluete: ['#b0d878', 0.4, ['#ffd8e8', '#ffb4d0', '#fff4f8']], wald: ['#3a4a2c', 0.34, ['#7a6a3c', '#2f5a34', '#8fa050']], moor: ['#4a4430', 0.3, ['#6a5a38', '#a0a460', '#3c4a2c']], duenen: ['#c8a860', 0.2, ['#7a9a3c', '#e0c880']], ring: ['#c8b070', 0.2, ['#4fa048', '#e8d8a0']], stein: ['#5c5a44', 0.24, ['#7a6a4c', '#a8a878']], herz: ['#d8a840', 0.22, ['#ffd860', '#e0a030', '#fff0a8']] }, LAUB0: [string, number, string[]] = ['#6a6a34', 0.24, ['#9a7a44', '#4c8a34', '#b8a860']], HERBST: [string, number, string[]] = ['#a8682c', 0.32, ['#e0852c', '#c9502f', '#f0b840']];
export function bodenton(insel: string, zeit: number, q: Palette, G: Grund, at: At): Ton {
  const { winter, P, Wa, Sa, Be } = q, lava = insel === 'feuer', hoehle = insel === 'grotte', n = STK + 2, m = mische;
  const glut = lava ? ['#e87030', '#8a3424'] : hoehle ? ['#4fb8c0', '#3a5a94'] : null;
  const nass = lava ? '#6e3a30' : m(Sa[2]!, m(Sa[0]!, Wa[4]!, 0.12), 0.55), saum = lava ? '#8a4830' : m(Sa[2]!, Sa[0]!, 0.3), kamm = m(Sa[1]!, '#ffffff', 0.3), lee = m(Sa[2]!, Sa[0]!, 0.5), leicht = m(Sa[2]!, Sa[0]!, 0.22), bank = m(Wa[4]!, Sa[1]!, 0.3), bank2 = m(Wa[3]!, Sa[1]!, 0.42);
  const riss = (G: Grund, wx: number, wy: number): string | null => { if (!glut || G.fleck(wx, wy) < 0.6) return null; const v = G.glut, a = v(wx, wy); return a !== v(wx + 1, wy) || a !== v(wx, wy + 1) ? glut[0]! : a !== v(wx - 1, wy) || a !== v(wx, wy - 1) || a !== v(wx + 2, wy) || a !== v(wx, wy + 2) ? glut[1]! : null; }, /* Glut oder Kristall in den Ritzen */ satt = P.gras.map((f) => m(f, P.tupf[1]!, 0.22)), hell = insel === 'bluete' ? '#d4f0a0' : P.tupf[0]!, licht = P.gras.map((f) => m(f, hell, lava || hoehle ? 0.1 : 0.2)), [lf, la, kr] = zeit === 2 && !lava && !hoehle ? HERBST : LAUB[insel] ?? LAUB0, wald = P.gras.map((f) => m(f, lf, la)), wald2 = P.gras.map((f) => m(f, lf, la * 0.5)), welle = insel === 'duenen' ? 1 : 0.55;
  const platt = m(Be[5]!, Be[6]!, 0.5), kante = m(Be[4]!, Be[5]!, 0.35), schnee = ['#e4ebf4', '#d6e0ec', '#f4f8fc', '#bac8da', '#9caec4'];
  return {
    sand: (x, y, wx, wy, z, f) => {
      if (at(x, y - 1) === GRAS || at(x, y - 2) === GRAS || at(x, y - 3) === GRAS) { const l = zufall(wx, (wy / 12) | 0, 27) * 4.4; if (l > 2.2 && at(x, y - (l | 0)) === GRAS) return winter ? '#dbe7f3' : P.tupf[1]!; } // Halme greifen in den Sand
      if (winter) return at(x, y + 3) <= FLACH || at(x, y - 3) <= FLACH || at(x + 3, y) <= FLACH || at(x - 3, y) <= FLACH ? '#cfdfea' : f;
      const w = 3 + G.fein(wx, wy) * 3 | 0; if (at(x, y + w) <= FLACH || at(x, y - w) <= FLACH || at(x + w, y) <= FLACH || at(x - w, y) <= FLACH) return z > 0.96 ? Sa[0]! : nass; // nass vom letzten Wasser
      if (at(x, y + w + 1) <= FLACH || at(x + w + 1, y) <= FLACH || at(x - w - 1, y) <= FLACH) return z > 0.35 ? saum : f; // Spülsaum
      if (lava || hoehle || insel === 'moor' || insel === 'stein') return f;
      const d = G.duene(wx, wy), a = G.fleck(wx, wy); if (a > welle) return f;
      const h = insel === 'duenen' ? 30 : 13, p = (((wy + wx * 0.22 + d * 74 + G.ader(wx, wy) * 7) / h) % 1 + 1) % 1; // eine Düne: heller Kamm, Schatten dahinter, langer Hang
      if (insel !== 'duenen') return p < 0.11 && a < welle - 0.06 + z * 0.06 ? leicht : f;
      const s = a * 0.05; return p < 0.05 ? kamm : p < 0.15 - s ? lee : p < 0.22 - s ? (z > 0.5 ? lee : leicht) : p < 0.42 ? (z > 0.92 ? Sa[0]! : Sa[2]!) : f === Sa[0] ? f : p > 0.62 || z > 0.5 ? Sa[1]! : Sa[2]!;
    },
    fels: (wx, wy, z, l) => {
      const t = G.hoehe(wx, wy), o = G.hoehe(wx, wy - 3); let hoch = 0;
      for (const g of [0.4, 0.57]) { if (t > g) hoch++; if (o > g && t <= g) return winter ? (z > 0.7 ? '#8d8696' : '#a7a4b4') : z > 0.72 ? Be[3]! : Be[2]!; if (o <= g && t > g && G.fleck(wx, wy) > 0.5) return winter ? '#ffffff' : kante; } // Stufenkante: oben Licht, darunter Wand
      const e = riss(G, wx, wy); if (e) return e;
      if (winter) { l *= hoch === 1 ? 1 : 0.5; return l > 0.01 ? schnee[hoch ? 2 : 0]! : l > -0.035 ? schnee[hoch ? 0 : 1]! : l > -0.09 ? schnee[1]! : l > -0.13 ? schnee[3]! : schnee[4]!; }
      l *= hoch === 1 ? 0.75 : 0.42; l += hoch === 2 ? 0.035 : hoch ? 0 : -0.035; // oben glatt und hell, in der Senke ruhig und dunkler
      return l > 0.07 ? Be[5]! : l > 0.02 ? platt : l > -0.03 ? Be[6]! : l > -0.09 ? Be[7]! : Be[8]!;
    },
    gras: (x, y, wx, wy, z, f) => {
      const i = P.gras.indexOf(f);
      if (winter) { for (let q = 1; q <= 6; q++) if (at(x, y - q) === BERG) { const l = zufall(wx, 0, 28) * 9 - 2; return q <= l ? (q > l - 1.5 ? '#ffffff' : wx % 2 ? '#bfdcee' : '#d8eefa') : f; } // Eiszapfen am Fels
        if (i < 0 || G.fleck(wx, wy) > 0.66) return f; const p = (((wy - wx * 0.15 + G.duene(wx, wy) * 80 + G.ader(wx, wy) * 8) / 38) % 1 + 1) % 1; return p < 0.035 ? '#ffffff' : p < 0.085 ? '#cddcec' : p < 0.14 && z > 0.5 ? '#d9e5f1' : f; } // Schneewehen
      if (at(x, y - 6) === BERG && z > 0.9) return z > 0.95 ? Be[6]! : Be[8]!; // Geröll am Hang
      const e = riss(G, wx, wy); if (e) return e;
      if (i < 0) return f; if (!lava && !hoehle && G.nah[((y >> 4) + 1) * n + (x >> 4) + 1]) { const a = Math.floor((wx + (G.fein(wx, wy) - 0.5) * 16 + (G.ader(wx, wy) - 0.5) * 14) / F) - G.X, b = Math.floor((wy + (G.duene(wx, wy) - 0.5) * 12 + (G.fleck(wx, wy) - 0.5) * 16) / F) - G.Y, d = a < 0 || b < 0 || a >= n || b >= n ? 0 : G.wald[b * n + a]!; if (d > 3) return z > 0.955 ? kr[(zufall(wx, wy, 29) * kr.length) | 0]! : wald[i]!; if (d === 3) return z > 0.985 ? kr[0]! : wald2[i]!; }
      const w = G.weit(wx, wy) + (z - 0.5) * 0.05; return w > 0.64 ? licht[i]! : w < 0.36 ? satt[i]! : f;
    },
    flach: (x, y, wx, wy, f) => { if (lava || winter || at(x, y - 5) > FLACH) return f; const w = 4 + G.fein(wx, wy) * 4 + G.fleck(wx, wy) * 4 | 0; return at(x, Math.min(y + w, y + 8)) === SAND || at(x + Math.min(8, w), y) === SAND || at(x - Math.min(8, w), y) === SAND ? (G.fein(wx, wy) > 0.55 ? bank2 : bank) : f; }, // der Sand läuft unter Wasser weiter
  };
}

// ---------- Blumenwiesen ----------
/** Was wo blüht: Blumenart (0 bis 5, siehe blume in bodenbild.ts), Blütenfarbe, Mitte */
type Blume = readonly [number, string, string];
const BLUMEN: Record<string, readonly Blume[]> = {
  '': [[5, '#ffffff', '#ffe05a'], [2, '#f0604c', '#4a2430'], [0, '#8ab8ff', '#ffffff'], [4, '#ffe05a', '#e8a030'], [3, '#b48af0', '#ffe05a']],
  bluete: [[1, '#ff9fc4', '#fff0a0'], [5, '#fff4f8', '#ffc85a'], [0, '#d0a8ff', '#ffffff'], [1, '#fff0a8', '#f0b040'], [3, '#ff86ac', '#ffffff']], wald: [[4, '#e8f0d8', '#c8d870'], [3, '#8a9cf0', '#ffffff'], [3, '#e8ecf8', '#ffffff'], [4, '#e8d870', '#ffffff']],
  moor: [[4, '#a878a8', '#ffffff'], [3, '#c4a0c0', '#ffffff'], [3, '#d8d4c0', '#ffffff']], duenen: [[4, '#ff8ab0', '#ffffff'], [0, '#ffd048', '#c87828'], [4, '#fff0c0', '#ffffff']], ring: [[2, '#ff7a6a', '#ffe07a'], [5, '#ffffff', '#ffc040'], [2, '#ff9fd0', '#fff0a0']],
  stein: [[5, '#eceee8', '#d8c870'], [3, '#6a86d8', '#ffffff'], [4, '#d8a0d0', '#ffffff']], feuer: [[4, '#c0603c', '#ffffff'], [4, '#8a5a52', '#ffffff']], grotte: [[4, '#5fc8d0', '#ffffff'], [3, '#9a7ae0', '#ffffff'], [4, '#7fd8b8', '#ffffff']], herz: [[5, '#fff8e0', '#ffb830'], [1, '#ffd048', '#fff4c0'], [4, '#fff4c8', '#ffd048']],
};
const WIESE: Record<string, number> = { '': 0.69, bluete: 0.58, wald: 0.72, moor: 0.7, duenen: 0.72, ring: 0.74, stein: 0.71, feuer: 0.78, grotte: 0.72, herz: 0.66 };
/** Wie viele Blumen auf einem Feld stehen und welche. Sie wachsen in Flecken von einer Sorte, dazwischen bleibt die Wiese ruhig */
export function wiese(insel: string, x: number, y: number, saat: number, blumenfeld: boolean): { b: Blume; b2: Blume; zahl: number } | null {
  const l = BLUMEN[insel] ?? BLUMEN['']!, d = rausch(x / 4.5, y / 4.5, saat + 602), ab = WIESE[insel] ?? 0.69; if (!blumenfeld && d < ab) return null;
  const i = Math.min(l.length - 1, Math.max(0, Math.floor((rausch(x / 8, y / 8, saat + 603) - 0.18) * 1.55 * l.length))), z = zufall(x, y, saat + 604); return { b: l[i]!, b2: l[(i + 1) % l.length]!, zahl: d >= ab ? 2 + Math.round((d - ab) * 14 + z * 2) : z < 0.5 ? 0 : 3 };
}

// ---------- Fundstücke ----------
type Setz = (x: number, y: number, f: string) => void;
type R = (x: number, y: number, b: number, h: number, f: string) => void;
/** Untergrund, auf dem etwas liegen darf */
type Ort = 'gras' | 'hain' | 'sand' | 'ufer' | 'fels' | 'flach';
interface Stift { p: Setz; r: R; oval: (rx: number, ry: number, f: string, u?: number, v?: number) => void; w: (n: number) => number; q: Palette; id: string }
const strich = (p: Setz, a: number, b: number, c: number, d: number, f: string): void => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(c - a), Math.abs(d - b)))); for (let i = 0; i <= n; i++) p(a + ((c - a) * i) / n, b + ((d - b) * i) / n, f); };
const FUND: Record<string, (s: Stift) => void> = {
  treibholz: ({ p, r, w, q }) => { const a = w(1) * 6, l = 20 + w(2) * 8 | 0, y = (i: number): number => Math.round(Math.sin(i * 0.13 + a) * 1.8); for (let i = 0; i < l; i++) { const x = i - (l >> 1), t = i > l - 5 ? 1 : 0; r(x, y(i) + 2, 2, 1, mische(q.Sa[2]!, '#6a5038', 0.4)); r(x, y(i) - 1 + t, 1, 3 - t, '#b09674'); p(x, y(i) - 1 + t, '#dccaa8'); if (i % 7 === 3) r(x, y(i), 3, 1, '#8c7354'); } strich(p, -4, y(8) - 1, -8, y(8) - 6, '#c4ac88'); strich(p, -3, y(8) - 1, -7, y(8) - 6, '#8c7354'); strich(p, 5, y(16) + 2, 9, y(16) + 5, '#a08662'); },
  muscheln: ({ p, r, w, q }) => { for (let i = 0; i < 9; i++) { const x = i * 4 - 18 + w(i) * 3, y = Math.sin(i * 0.8 + w(20) * 6) * 2 + w(i + 10) * 2; if (i % 3 === 1) r(x, y, 2, 1, mische(q.Sa[1]!, '#ffffff', 0.55)); else if (i % 3 === 2) { p(x, y, '#d8a898'); p(x + 1, y, '#f0ccb8'); } else r(x, y, 3, 1, mische(q.Sa[0]!, '#4f6a3c', 0.5)); } },
  tang: ({ r, w, q }) => { const f = mische(q.Sa[0]!, '#3f5c34', 0.6); for (let i = 0; i < 11; i++) r(i * 3 - 16 + w(i) * 2, Math.sin(i * 0.6 + w(20) * 6) * 2.5 + w(i + 10), 2 + w(i) * 2, 1, i % 4 ? f : mische(f, '#ffffff', 0.2)); },
  wrack: ({ p, r, w, q }) => { const s = mische(q.Sa[2]!, '#5a4030', 0.35), halb = (i: number): number => 9 * Math.sin(Math.PI * Math.min(1, (i + 3) / 40)); for (let i = 0; i < 36; i++) { const x = i - 18; r(x, 1, 2, 1, s); r(x, -1, 1, 2, '#7c5c40'); p(x, -1, '#a88460'); } for (let i = 3; i < 34; i += 5) for (const v of [-1, 1]) { const h = halb(i) * (w(i + v) < 0.25 ? 0.5 : 1), x = i - 18; for (let j = 2; j < h; j++) { const u = x + Math.round((j / 9) ** 2 * 2); p(u + 1, v * j + 1, s); p(u, v * j, j > h - 2 ? '#b89470' : '#8a6848'); } } for (const [a, b, v] of [[6, 21, -1], [15, 31, 1]] as const) for (let i = a; i < b; i++) { const y = v * Math.round(halb(i) * 0.72); p(i - 18, y, '#96724e'); p(i - 18, y + 1, '#5e4430'); } }, // ein Boot, halb im Sand
  spur: ({ r, w, q }) => { const f = mische(q.Sa[2]!, q.Sa[0]!, 0.6), d = w(1) * 6; for (let i = 0; i < 11; i++) { const x = i * 4 - 22, y = Math.sin(i * 0.35 + d) * 5; r(x, y - 3, 2, 1, f); r(x + 1, y + 3, 2, 1, f); if (i % 2) r(x, y, 2, 1, f); } }, // eine Schildkröte zog zum Meer
  hufe: ({ r, w, q }) => { const f = mische(q.Sa[2]!, q.Sa[0]!, 0.7), d = w(1) * 6; for (let i = 0; i < 9; i++) r(i * 5 - 22, Math.sin(i * 0.4 + d) * 5 + (i % 2) * 3, 2, 2, f); },
  rippen: ({ p, r, oval, q }) => { const h = mische('#fff8e4', q.Sa[1]!, 0.15), m = '#d8c096', s = mische(q.Sa[0]!, '#7a5434', 0.3), y = (i: number): number => -Math.round(Math.sin((i / 28) * Math.PI) * 2); for (let i = 0; i < 28; i++) { r(i - 16, y(i) + 1, 2, 1, s); p(i - 16, y(i), i % 2 ? h : m); } for (let i = 3; i < 25; i += 4) for (const v of [-1, 1]) { const l = 3 + Math.sin((i / 28) * Math.PI) * 5; for (let j = 1; j < l; j++) { const x = i - 16 - Math.round((j / 8) ** 2 * 4), t = y(i) + v * j; p(x + 1, t + 1, s); p(x, t, j > l - 2 ? m : h); } } oval(4.4, 3.2, s, 16, 1); oval(4, 2.8, h, 15.5, 0); oval(1.6, 1.4, m, 19, 1); p(16, -1, s); p(16, 1, s); }, // hier zog einmal eine Karawane
  risse: ({ p, w, q }) => { const f = mische(q.Sa[0]!, '#8a6238', 0.25); for (let i = 0; i < 6; i++) { let a = i * 1.047 + w(i) * 0.7, x = 0, y = 0; for (let n = 0; n < 4; n++) { const l = 3 + w(i * 5 + n + 10) * 4, u = x + Math.cos(a) * l * 1.5, v = y + Math.sin(a) * l * 0.85; strich(p, x, y, u, v, f); if (n === 1) strich(p, u, v, u + Math.cos(a + 1.3) * 6, v + Math.sin(a + 1.3) * 3.4, f); x = u; y = v; a += (w(i * 5 + n + 40) - 0.5) * 1.3; } } }, // ausgetrockneter Boden
  pilzkreis: ({ p, r, w, q, id }) => { const h = id === 'grotte', k = h ? '#6fe0d8' : id === 'moor' ? '#c0a878' : id === 'wald' ? '#d8b088' : '#f0e0c4', s = h ? '#2f8a94' : '#a08460', d = mische(q.P.gras[2]!, q.P.tupf[1]!, 0.6); for (let i = 0; i < 26; i++) { const a = i * 0.2417; r(Math.cos(a) * 11, Math.sin(a) * 7 + 1, 2, 1, d); } for (let i = 0; i < 11; i++) { const a = i * 0.571 + w(i) * 0.25, x = Math.round(Math.cos(a) * 11), y = Math.round(Math.sin(a) * 7); r(x - 1, y - 1, 3, 1, k); p(x, y, s); if (i % 3 === 0) p(x, y - 2, k); } },
  wegsteine: ({ r, w, q, id }) => { const f = id === 'herz' ? '#e0d2ac' : mische('#a8a49c', q.P.gras[0]!, 0.16), d = q.P.tupf[1]!, k = w(9) - 0.5; for (let i = 0; i < 11; i++) { if (w(i) < 0.12) continue; const x = i * 5 - 28 | 0, y = Math.sin(i * 0.4 + w(8) * 6) * 4 + (i % 2 ? 4 : -1) + (i - 5) * k * 2 | 0, b = 5 + w(i + 20) * 3 | 0; r(x, y - 1, b, 4, f); r(x + 1, y - 2, b - 2, 1, mische(f, '#ffffff', 0.32)); r(x, y - 1, b - 2, 1, mische(f, '#ffffff', 0.16)); r(x + 1, y + 3, b - 2, 1, d); r(x, y + 2, b, 1, mische(f, '#4a4a44', 0.35)); if (w(i + 30) > 0.4) r(x + b - 3, y, 3, 2, mische(f, d, 0.6)); } }, // alter Plattenweg, halb eingewachsen
  huegel: ({ oval, r, w, q }) => { for (let i = 0; i < 3; i++) { const x = i * 11 - 12 + w(i) * 4 | 0, y = w(i + 5) * 10 - 5 | 0; oval(4.6, 2, q.P.tupf[1]!, x, y + 2); oval(4, 2.6, '#6a4a34', x, y); oval(2.8, 1.7, '#86603e', x - 0.6, y - 0.8); r(x - 2, y - 2, 2, 1, '#a47c54'); } }, // Maulwurf
  farne: ({ r, w, q }) => { const h = q.P.tupf[0]!, d = q.P.tupf[1]!; for (let i = 0; i < 5; i++) { const x = i * 7 - 16 + w(i) * 3 | 0, y = w(i + 6) * 9 - 4 | 0; for (let u = -3; u <= 3; u++) r(x + u, y - 4 + Math.abs(u), 1, 3, (u + i) % 2 ? mische(d, h, 0.35) : d); r(x, y - 4, 1, 4, mische(h, d, 0.3)); } },
  petalen: ({ p, w, id }) => { const f = id === 'herz' ? ['#ffd860', '#e8b038', '#fff0a8'] : ['#ffc4dc', '#ffe4ef', '#ff9fc4']; for (let i = 0; i < 46; i++) { const a = w(i) * 6.28, d = Math.sqrt(w(i + 50)); p(Math.cos(a) * d * 17, Math.sin(a) * d * 7 + Math.cos(a) * 2, f[i % 3]!); if (i % 4 === 0) p(Math.cos(a) * d * 17 + 1, Math.sin(a) * d * 7 + Math.cos(a) * 2, f[i % 3]!); } }, // vom Wind zusammengeweht
  pfuetze: ({ oval, r, q }) => { oval(10, 4.6, q.P.tupf[1]!); oval(9, 3.6, q.Wa[4]!); oval(6, 2, q.Wa[5]!, 1, 1); r(-5, -2, 5, 1, q.Wa[0]!); r(2, 0, 3, 1, q.Wa[2]!); },
  bohlen: ({ r, w }) => { for (let i = 0; i < 8; i++) { if (i > 1 && w(i) < 0.18) continue; const x = i * 4 - 16, y = Math.round(w(i + 10) * 2 + Math.sin(i * 0.5) * 2) - 5; r(x, y, 3, 9, '#7c6444'); r(x, y, 1, 9, '#96805a'); r(x, y + 9, 3, 1, '#3c4a2c'); r(x + 1, y + 2 + w(i) * 4, 2, 2, '#66743c'); } }, // Knüppeldamm
  wollgras: ({ p, r, w, q }) => { for (let i = 0; i < 12; i++) { const x = i * 3 - 17 + w(i) * 2 | 0, y = w(i + 12) * 9 - 4 | 0, h = 4 + w(i + 24) * 3 | 0; r(x, y - h, 1, h, q.P.tupf[1]!); r(x - 1, y - h - 1, 2, 2, '#e8e8d8'); p(x, y - h + 1, '#c4c4ac'); } },
  rad: ({ p, r, q }) => { const m = '#7a6244', h = '#a48c66', d = q.P.tupf[1]!; for (let i = 0; i < 60; i++) { const a = i * 0.1047; p(Math.cos(a) * 8, Math.sin(a) * 6.5 + 1, d); p(Math.cos(a) * 8, Math.sin(a) * 6.5, m); p(Math.cos(a) * 7.2, Math.sin(a) * 5.7, i > 30 ? h : m); } for (let i = 0; i < 4; i++) { const a = i * 0.785 + 0.3; strich(p, Math.cos(a) * 6.5, Math.sin(a) * 5, -Math.cos(a) * 6.5, -Math.sin(a) * 5, m); } r(-1, -1, 3, 3, h); r(-1, 1, 3, 1, m); for (let i = -7; i < 8; i++) r(i, 5 - (i % 3 === 0 ? 2 : i % 2 ? 1 : 0), 1, 4, i % 2 ? d : q.P.gras[0]!); }, // Wagenrad, halb versunken
  schlitten: ({ r, w }) => { const d = w(1) * 6; for (let i = 0; i < 44; i++) { const y = Math.sin(i * 0.07 + d) * 7; r(i - 22, y - 3, 1, 1, '#c4d4e6'); r(i - 22, y + 2, 1, 1, '#c4d4e6'); if (i % 3 === 0) r(i - 22, y - 2, 1, 1, '#ffffff'); } },
  hase: ({ r, w }) => { const d = w(1) * 6; for (let i = 0; i < 6; i++) { const x = i * 8 - 22, y = Math.sin(i * 0.5 + d) * 5; r(x, y - 1, 2, 1, '#bccde0'); r(x, y + 2, 2, 1, '#bccde0'); r(x + 4, y, 1, 1, '#bccde0'); } },
  eisspiegel: ({ oval, r }) => { oval(11, 5, '#ffffff'); oval(10, 4, '#bcdcee'); oval(7, 2.4, '#a4cce4', 1, 1); r(-6, -2, 6, 1, '#f0faff'); r(-3, 0, 3, 1, '#e0f2fc'); r(3, 1, 4, 1, '#d0eaf6'); },
  eisplatten: ({ r, w }) => { for (let i = 0; i < 4; i++) { const x = i * 8 - 15 + w(i) * 3, y = w(i + 4) * 6 - 3; r(x, y, 6, 3, '#d4ecf8'); r(x + 1, y - 1, 4, 1, '#ffffff'); r(x, y + 3, 6, 1, '#8fb8d4'); } },
  korallen: ({ r, p, w }) => { const F0 = [['#e88a9c', '#f4b0b4'], ['#eca070', '#f8c898'], ['#b89ae0', '#d4c0f0']]; for (let i = 0; i < 4; i++) { const [d, h] = F0[(w(i) * 3) | 0]!, x = i * 8 - 14 + w(i + 5) * 4 | 0, y = w(i + 9) * 11 - 5 | 0; r(x - 2, y + 2, 7, 1, '#3cb0c4'); r(x, y - 2, 1, 4, d!); r(x + 2, y - 3, 1, 5, d!); r(x - 2, y - 1, 1, 2, d!); r(x + 4, y - 1, 1, 2, d!); r(x - 2, y + 1, 7, 1, d!); p(x, y - 3, h!); p(x + 2, y - 4, h!); p(x - 2, y - 2, h!); p(x + 4, y - 2, h!); } },
  seegras: ({ r, w, q }) => { const f = mische(q.Wa[5]!, '#2f7a5a', 0.35), h = mische(q.Wa[4]!, '#3f9a6a', 0.3); for (let i = 0; i < 13; i++) { const x = i * 2.6 - 17, y = w(i) * 11 - 5; r(x, y - 3, 1, 5, i % 2 ? f : h); r(x + 1, y - 1, 1, 3, i % 2 ? f : h); } },
  klippen: ({ oval, r, w, q }) => { for (let i = 0; i < 4; i++) { const x = i * 9 - 14 + w(i) * 4 | 0, y = w(i + 4) * 14 - 7 | 0, b = 2.5 + w(i + 8) * 3; oval(b + 1.6, 2, q.Wa[2]!, x, y + 2); oval(b, 2.6, q.Be[1]!, x, y); oval(b - 0.6, 1.8, q.Be[7]!, x, y - 1); r(x - b * 0.6, y - 3, b, 1, q.Be[5]!); } },
  ammonit: ({ p, oval, q }) => { const h = q.Be[4]!, d = q.Be[1]!; oval(7.5, 6, q.Be[8]!, 0, 0.5); oval(6.5, 5.2, q.Be[6]!); for (let i = 0; i < 90; i++) { const a = i * 0.17, l = 0.4 + i * 0.066, x = Math.cos(a) * l * 1.1, y = Math.sin(a) * l * 0.88; p(x, y + 1, d); p(x, y, h); } },
  moos: ({ oval, p, w, q, id }) => { const g = id === 'duenen' ? '#b8a058' : id === 'feuer' ? '#8a7a3c' : id === 'grotte' ? '#4f9a94' : q.winter ? '#8fa8a0' : '#8a9c62', a = mische(g, q.Be[6]!, 0.4), h = mische(g, '#ffffff', 0.25); oval(8, 3.4, a); oval(4.5, 2.5, a, 8, 2); oval(5, 2, g, -1, -1); oval(2.5, 1.2, g, 8, 1); for (let i = 0; i < 9; i++) p(w(i) * 16 - 7, w(i + 10) * 5 - 2, h); },
  spalte: ({ r, w, q, id }) => { let y = -4; const f = q.winter ? '#8898b0' : q.Be[1]!, h = q.winter ? '#ffffff' : q.Be[4]!; for (let i = 0; i < 26; i++) { if (w(i) > 0.62) y += w(i + 30) > 0.3 ? 1 : -1; r(i - 13, y, 1, i > 4 && i < 21 ? 2 : 1, f); r(i - 13, y + (i > 4 && i < 21 ? 2 : 1), 1, 1, h); if (id === 'feuer' && i > 7 && i < 18) r(i - 13, y, 1, 1, '#e8702c'); } },
  geroell: ({ r, w, q }) => { for (let i = 0; i < 12; i++) { const x = w(i) * 26 - 13, y = w(i + 12) * 12 - 6, b = 1 + w(i + 24) * 3 | 0; r(x, y, b + 1, b, q.winter ? '#c4d0de' : q.Be[5]!); r(x, y + b, b + 1, 1, q.winter ? '#8f9cb4' : q.Be[1]!); } },
  ritzbild: ({ r, q }) => { const f = q.Be[1]!, h = q.Be[4]!; for (const [x, y, b, a] of [[-9, 0, 7, 1], [-9, 1, 1, 3], [-7, 1, 1, 3], [-4, 1, 1, 3], [-3, -2, 1, 2], [-2, -3, 1, 2], [-4, -3, 1, 2], [4, -3, 5, 1], [3, -2, 1, 4], [4, 2, 5, 1], [9, -2, 1, 3], [6, -1, 2, 1], [6, 0, 1, 1]] as const) { r(x, y, b, a, f); r(x, y + a, b, 1, h); } }, // ein Hirsch und eine Sonne, uralt
  obsidian: ({ r, p, w }) => { for (let i = 0; i < 5; i++) { const x = i * 6 - 14 + w(i) * 3 | 0, y = w(i + 5) * 9 - 4 | 0, h = 2 + w(i + 9) * 3 | 0; r(x, y - h, 1, h + 1, '#7a6a8c'); r(x + 1, y - h + 1, 2, h, '#241c2e'); p(x + 3, y, '#241c2e'); } },
  asche: ({ oval, p, w }) => { oval(9, 3.6, '#74666c'); oval(6, 2.2, '#8c7e80', -1, -1); for (let i = 0; i < 10; i++) p(w(i) * 26 - 13, w(i + 10) * 9 - 4, i % 3 ? '#8c7e80' : '#c85a34'); },
  schwefel: ({ oval, p, w }) => { oval(9, 4, '#6e6440'); oval(6.5, 2.8, '#948444'); oval(3, 1.6, '#241c22'); for (let i = 0; i < 12; i++) p(w(i) * 20 - 10, w(i + 12) * 9 - 4, '#b8a850'); },
  splitter: ({ r, w }) => { for (let i = 0; i < 7; i++) { const x = i * 4 - 14 + w(i) * 3 | 0, y = w(i + 7) * 10 - 5 | 0, f = [['#8a78c8', '#b0a0e0'], ['#4a94a8', '#80c4cc'], ['#a06a9c', '#c898c0']][(w(i + 14) * 3) | 0]!; r(x, y, 3, 1, f[0]!); r(x + 1, y - 1, 2, 1, f[1]!); } },
};
/** Was auf welcher Insel liegt: Name, Untergrund, Häufigkeit */
const LISTE: Record<string, readonly (readonly [string, Ort, number])[]> = {
  '': [['wegsteine', 'gras', 3], ['pilzkreis', 'gras', 2], ['huegel', 'gras', 2], ['farne', 'hain', 3], ['treibholz', 'ufer', 3], ['muscheln', 'ufer', 3], ['tang', 'ufer', 2], ['klippen', 'flach', 2], ['seegras', 'flach', 3], ['moos', 'fels', 3], ['spalte', 'fels', 2], ['geroell', 'fels', 2]],
  bluete: [['petalen', 'gras', 5], ['petalen', 'hain', 3], ['huegel', 'gras', 1], ['pilzkreis', 'gras', 1], ['muscheln', 'ufer', 3], ['tang', 'ufer', 1], ['seegras', 'flach', 3], ['moos', 'fels', 3], ['spalte', 'fels', 1]],
  wald: [['farne', 'hain', 5], ['farne', 'gras', 3], ['pilzkreis', 'gras', 4], ['wegsteine', 'gras', 2], ['treibholz', 'ufer', 4], ['tang', 'ufer', 2], ['klippen', 'flach', 3], ['seegras', 'flach', 2]],
  moor: [['pfuetze', 'gras', 5], ['wollgras', 'gras', 5], ['bohlen', 'gras', 3], ['rad', 'gras', 1], ['pilzkreis', 'hain', 1], ['treibholz', 'ufer', 3], ['tang', 'ufer', 2], ['seegras', 'flach', 3], ['moos', 'fels', 4], ['spalte', 'fels', 1]],
  duenen: [['rippen', 'sand', 3], ['risse', 'sand', 3], ['hufe', 'sand', 4], ['treibholz', 'sand', 1], ['muscheln', 'ufer', 3], ['klippen', 'flach', 2], ['seegras', 'flach', 1], ['ammonit', 'fels', 2], ['spalte', 'fels', 3], ['geroell', 'fels', 2]],
  nord: [['schlitten', 'gras', 3], ['hase', 'gras', 4], ['eisspiegel', 'gras', 3], ['eisplatten', 'ufer', 4], ['spalte', 'fels', 3], ['geroell', 'fels', 2]],
  ring: [['korallen', 'flach', 7], ['seegras', 'flach', 2], ['wrack', 'ufer', 2], ['wrack', 'sand', 2], ['spur', 'ufer', 3], ['muscheln', 'ufer', 4], ['spur', 'sand', 1], ['treibholz', 'sand', 2], ['muscheln', 'sand', 1], ['moos', 'fels', 3], ['ammonit', 'fels', 1]],
  stein: [['moos', 'fels', 5], ['ammonit', 'fels', 2], ['ritzbild', 'fels', 1], ['spalte', 'fels', 4], ['geroell', 'fels', 2], ['wegsteine', 'gras', 2], ['klippen', 'flach', 3], ['tang', 'ufer', 1], ['geroell', 'ufer', 2]],
  feuer: [['obsidian', 'gras', 3], ['obsidian', 'fels', 2], ['asche', 'gras', 4], ['schwefel', 'fels', 2], ['schwefel', 'gras', 1], ['spalte', 'fels', 4], ['spalte', 'gras', 1], ['asche', 'sand', 2]],
  grotte: [['pilzkreis', 'gras', 4], ['splitter', 'gras', 4], ['splitter', 'fels', 3], ['ammonit', 'fels', 2], ['moos', 'fels', 3], ['spalte', 'fels', 1], ['splitter', 'sand', 2], ['muscheln', 'ufer', 1]],
  herz: [['petalen', 'hain', 4], ['petalen', 'gras', 2], ['wegsteine', 'gras', 3], ['muscheln', 'ufer', 4], ['spur', 'ufer', 1], ['treibholz', 'ufer', 1], ['hufe', 'sand', 1], ['korallen', 'flach', 2], ['seegras', 'flach', 2], ['ammonit', 'fels', 3], ['moos', 'fels', 2], ['spalte', 'fels', 2]],
};
const WEISS: readonly (readonly [string, Ort, number])[] = LISTE['nord']!, K = 5; // je Kästchen von 5 × 5 Feldern liegt höchstens eines
const BODENART: Record<Ort, number> = { gras: GRAS, hain: GRAS, sand: SAND, ufer: SAND, fels: BERG, flach: FLACH };
/** Legt die Fundstücke einer Kachel; was über den Rand ragt, malt die Nachbarkachel genauso */
export function* legeFunde(g: CanvasRenderingContext2D, k: Karte, ox: number, oy: number, saat: number, voll: Uint8Array, heim: (x: number, y: number) => { id: string; q: Palette }, at: At): Generator<void, void> {
  const feld = (x: number, y: number): number => (x < 0 || y < 0 || x >= B || y >= B ? -1 : k.boden[y * B + x]!), bei = (x: number, y: number): number => (x < 0 || y < 0 || x >= B || y >= B ? 0 : k.natur[y * B + x]!), baum = (x: number, y: number): boolean => { const q = bei(x, y); return q === EICHE || q === TANNE; };
  const passt = (o: Ort, x: number, y: number): boolean => {
    const b = BODENART[o]; if (feld(x, y) !== b || Math.hypot(x - 45, y - 45) < 6 || voll[y * B + x]) return false; let wasser = 0, land = 0, baeume = 0;
    for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const q = feld(x + u, y + v); if (q < 0) return false; if (q <= FLACH) wasser++; else land++; if (baum(x + u, y + v)) baeume++; if (!v && q !== b && !(o === 'flach' && q <= FLACH)) return false; if (!v && bei(x + u, y) && !(o === 'hain' && u)) return false; }
    if (baum(x, y + 1) || baum(x, y + 2)) return false; // sonst steht eine Krone davor
    return o === 'ufer' ? wasser > 0 : o === 'flach' ? land === 0 && [-3, -2, 2, 3].some((u) => feld(x + u, y) >= SAND || feld(x, y + u) >= SAND) : o === 'hain' ? baeume > 1 : o === 'gras' ? baeume < 2 && !wasser : o === 'sand' ? !wasser : feld(x, y + 1) === b;
  };
  for (let Y = oy / F / K - 1; Y <= oy / F / K + STK / K; Y++) for (let X = ox / F / K - 1; X <= ox / F / K + STK / K; X++) {
    yield; if (X < 0 || Y < 0 || X >= B / K || Y >= B / K || zufall(X, Y, saat + 701) > 0.62) continue; const { id, q } = heim(X * K + 2, Y * K + 2), l = q.winter ? WEISS : (id !== 'nord' && LISTE[id]) || LISTE['']!; // im Sommer liegt auch im Norden kein Eis
    for (let v = 0; v < 9; v++) { // würfelt Stück und Platz, bis beides zusammenpasst
      let w = zufall(X * 9 + v, Y, saat + 702) * l.reduce((a, e) => a + e[2], 0), i = 0; while (i < l.length - 1 && w > l[i]![2]) w -= l[i++]![2]; const [was, ort] = l[i]!, x = X * K + ((zufall(X * 9 + v, Y, saat + 703) * K) | 0), y = Y * K + ((zufall(X * 9 + v, Y, saat + 704) * K) | 0); if (!passt(ort, x, y)) continue;
      const cx = x * F + 8, cy = y * F + 9, art = BODENART[ort], p: Setz = (u, t, f) => { const a = Math.round(cx + u), b = Math.round(cy + t), o = at(a, b); if (o === art || (art === FLACH && o >= 0 && o < FLACH)) { g.fillStyle = f; g.fillRect(a - ox, b - oy, 1, 1); } }; // nie über die Kante des Bodens hinaus
      const r: R = (u, t, b, h, f) => { u = Math.round(u); t = Math.round(t); b |= 0; h |= 0; for (let n = 0; n < h; n++) for (let m = 0; m < b; m++) p(u + m, t + n, f); };
      FUND[was]!({ p, r, q, id, w: (n) => zufall(X * 131 + n, Y, saat + 705), oval: (rx, ry, f, u = 0, t = 0) => { for (let n = -Math.ceil(ry); n <= ry; n++) for (let m = -Math.ceil(rx); m <= rx; m++) if ((m / rx) ** 2 + (n / ry) ** 2 <= 1) p(u + m, t + n, f); } }); break;
    }
  }
}
