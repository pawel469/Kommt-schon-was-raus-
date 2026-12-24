// Zeichnet die Insel von oben: Boden, Wege, Häuser, Leute, Tiere und kleine Effekte
import { hindernis } from './huerden.ts';
import { huerdenbild } from './huerdenbild.ts';
import { sage } from './sprache.ts';
import { festlichter, legeFeldzug, maleKoenig } from './festbild.ts';
import { HEIMAT, PROVINZEN, festung, provinzBei, stuecke } from './festland.ts';
import { legeSchutz, maleDeiche, schutzlichter } from './schutzbild.ts';
import { maleRabea, maleWesen } from './gegnerbild.ts';
import { kaputtbild, maleUnheil } from './unheilbild.ts';
import { BERUFE, DEF, JAHR, STAEMME, WAREN, WINTER, nacht, wuchs } from './daten.ts';
import type { Typ, Ware } from './daten.ts';
import { ADER, B, BERG, BLUME, BUSCH, EICHE, FELS, FLACH, GRAS, REIHE, SAND, STK, TANNE, TIEF, rausch, stueckVon, zufall } from './karte.ts';
import { traegerWeit } from './pruefungen.ts';
import type { Haus, Spiel } from './regeln.ts';
import { OHNE_WINTER, kurz } from './regeln.ts';
import { FARBEN, gewaechs, wahrzeichen } from './fernbilder.ts';
import { legeFreunde } from './gefaehrtenbild.ts';
import { legeZierden, zierlichter } from './zierdenbild.ts';
import { gastVon } from './gast.ts';
import { TAKT, hausstellen, phase, variante } from './hausbilder.ts';
import * as Bi from './bilder.ts';
import { opt } from './optionen.ts';
import type { Zeit } from './bilder.ts';

const F = 16, CP = STK * F; // Feld in Pixeln, Landstück in Pixeln
interface Figur { x: number; y: number; zx: number; zy: number; haus: Haus; stufe: number; ruhe: number; was: Ware | null; ph: number; frau: boolean; hut: string; links: boolean }
interface Boot { x: number; y: number; k: number; w: number; links: boolean }
interface Vieh { x: number; y: number; zx: number; zy: number; ruhe: number; art: number; hof: Haus; links: boolean; ph: number }
interface Funke { x: number; y: number; vx: number; vy: number; t: number; f: string; schwer: boolean }
interface Schrift { x: number; y: number; t: number; text: string; bild?: HTMLCanvasElement; f: string; gross: boolean }
const BODEN: Record<Zeit, { gras: string[]; tupf: string[] }> = {
  0: { gras: ['#7cc850', '#8ad45a', '#70ba48'], tupf: ['#a9e86e', '#5da63e'] }, 1: { gras: ['#6cb544', '#79c24c', '#61a63f'], tupf: ['#96d85a', '#4f9136'] },
  2: { gras: ['#a8ad48', '#b5b850', '#9a9e42'], tupf: ['#d0c860', '#8a7f36'] }, 3: { gras: ['#e6eff8', '#f1f7fc', '#dbe7f3'], tupf: ['#ffffff', '#c3d5e8'] },
};

/** Feste Zufallswerte je Feld, damit nicht jedes Bild sie neu würfelt: Art, Versatz und Glitzern */
const ART = new Uint8Array(B * B), JX = new Int8Array(B * B), JY = new Int8Array(B * B), GLITZER = new Float64Array(B * B); for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) { const k = y * B + x; ART[k] = (zufall(x, y, 80) * 3) | 0; JX[k] = Math.round((zufall(x, y, 81) - 0.5) * 5); JY[k] = Math.round((zufall(x, y, 82) - 0.5) * 4); GLITZER[k] = zufall(x, y, 70); }
/** Gleiche Werte wie rausch(x / tx, y / ty, saat) für ein Rechteck ganzer Pixel, die Gitterpunkte stehen schon in einer Tabelle */
function gitter(x0: number, y0: number, x1: number, y1: number, tx: number, ty: number, saat: number): (x: number, y: number) => number {
  const a0 = Math.floor(x0 / tx), b0 = Math.floor(y0 / ty), n = Math.floor(x1 / tx) - a0 + 2, m = Math.floor(y1 / ty) - b0 + 2, T = new Float64Array(n * m); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) T[j * n + i] = zufall(a0 + i, b0 + j, saat);
  return (px, py) => { const x = px / tx, y = py / ty, a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v), i = (b - b0) * n + a - a0, p = T[i]!, q = T[i + 1]!, r = T[i + n]!, w = T[i + n + 1]!; return (p + (q - p) * s) * (1 - t) + (r + (w - r) * s) * t; };
}
/** Abstand von der Mitte eines Trampelpfads */
const TRITT = Float64Array.from({ length: 169 }, (_, i) => Math.hypot((i % 13) - 6, (((i / 13) | 0) - 6) * 1.2));
/** Farbe als Zahl, wie sie im Bildspeicher steht */
const farbzahl = new Map<string, number>(); const zahlVon = (f: string): number => { let n = farbzahl.get(f); if (n === undefined) { const q = parseInt(f.slice(1), 16); farbzahl.set(f, (n = (0xff000000 | ((q & 255) << 16) | (q & 0xff00) | (q >> 16)) >>> 0)); } return n; };
/** Gewächs samt Schatten in einem Bild: links und rechts 3 Pixel Luft */
const beschattet = new Map<HTMLCanvasElement, HTMLCanvasElement>();
function mitSchatten(b: HTMLCanvasElement): HTMLCanvasElement {
  let c = beschattet.get(b); if (c) return c; c = Bi.leinwand(b.width + 6, b.height); const g = c.getContext('2d')!, x = (b.width >> 1) + 3, y = b.height - 2, r = Math.round(b.width * 0.42);
  g.fillStyle = '#1a203040'; g.fillRect(x - r + 1, y - 2, r * 2 - 1, 4); g.fillRect(x - r, y - 1, r * 2 + 1, 2); g.drawImage(b, 3, 0); beschattet.set(b, c); return c;
}
/** Die goldenen Marken an der Haustür, je Wuchs eine */
const QUALM = new Set<string>(['schmelze', 'stahlwerk', 'koehler']), MITTE: [number, number] = [17, 14]; // wo es dick raucht; Platz des Lichts, solange ein Haus noch kein Bild hat
const markenbilder: HTMLCanvasElement[] = []; const marken = (n: number): HTMLCanvasElement => { let c = markenbilder[n]; if (!c) { c = markenbilder[n] = Bi.leinwand(n * 5, 4); const g = c.getContext('2d')!; for (let i = 0; i < n; i++) { g.fillStyle = '#7a4a14'; g.fillRect(i * 5, 0, 5, 4); g.fillStyle = '#ffd048'; g.fillRect(1 + i * 5, 1, 3, 2); } } return c; };

export class Bildwelt {
  s: Spiel; c: HTMLCanvasElement; o: HTMLCanvasElement; zoom = 3; x = 45 * F; y = 45 * F; // Kameramitte in Weltpixeln
  bau: Typ | null = null; maus = { x: 0, y: 0, da: false }; /** Am Finger: der angetippte Bauplatz */ fest: { x: number; y: number } | null = null; wahl: Haus | null = null; land = -1;
  private go: CanvasRenderingContext2D; /** Das Bild selbst, ein Punkt je Weltpixel. Es hängt in der Seite, das Vergrößern macht der Browser */ private klein = Bi.leinwand(8, 8); private g = this.klein.getContext('2d', { alpha: false })!; private wo = ''; private pfeilbild = Bi.leinwand(8, 8); private pfeilWo = ''; private grund = new Map<string, HTMLCanvasElement>(); private wege = new Map<number, HTMLCanvasElement | null>();
  private wegfeld = new Map<number, [number, number]>(); private leute: Figur[] = []; private funken: Funke[] = []; private schrift: Schrift[] = []; t = 0; burgAb = -9; private stand = ''; private uhr = 0; private wackel = new Map<number, number>(); private neu = new Map<number, number>();
  treffer = 0;
  schau = false; nachtAn = true; pfeil: [number, number] | null = null; private platz = { k: '', o: null as { x: number; y: number; g: number } | null }; private dunkel = Bi.leinwand(8, 8);
  private segler: { x: number; y: number; vx: number; t: number; heim: boolean }[] = [];
  private boote: Boot[] = []; private see = new Set<number>(); private vieh: Vieh[] = []; private schwarm: { x: number; y: number; vx: number; vy: number; n: number } | null = null; private schwarmUhr = 6;
  private dunst: HTMLCanvasElement;
  constructor(s: Spiel, c: HTMLCanvasElement, o: HTMLCanvasElement) {
    this.s = s; this.c = c; this.o = o; this.go = o.getContext('2d')!; for (const q of [this.klein, this.pfeilbild]) { q.setAttribute('aria-hidden', 'true'); q.style.cssText = 'right:auto;bottom:auto;pointer-events:none'; } c.after(this.klein); o.after(this.pfeilbild); // #welt fängt nur die Finger und die Maus
    this.dunst = Bi.leinwand(CP, CP); const d = this.dunst.getContext('2d')!; // Wolkendecke über unbekanntem Land
    for (let y = 0; y < CP; y += 2) for (let x = 0; x < CP; x += 2) { const q = this.ringrausch(x, y, 26) * 0.65 + this.ringrausch(x, y, 11) * 0.35, l = q - this.ringrausch(x + 4, y + 5, 26) * 0.65 - this.ringrausch(x + 4, y + 5, 11) * 0.35; d.fillStyle = l > 0.05 ? '#8fa0c4' : l > -0.035 ? '#7887b0' : '#65729c'; d.fillRect(x, y, 2, 2); }
  }
  /** Rauschen, das an den Rändern eines Landstücks nahtlos weitergeht */
  private ringrausch(x: number, y: number, w: number): number { const n = Math.round(CP / w), u = (x / CP) * n, v = (y / CP) * n, a = Math.floor(u), b = Math.floor(v), s = u - a, t = v - b, q = s * s * (3 - 2 * s), r = t * t * (3 - 2 * t), z = (i: number, j: number): number => zufall(((i % n) + n) % n, ((j % n) + n) % n, n); return (z(a, b) * (1 - q) + z(a + 1, b) * q) * (1 - r) + (z(a, b + 1) * (1 - q) + z(a + 1, b + 1) * q) * r; }
  wechsle(s: Spiel): void { this.s = s; for (const q of [...this.grund.values(), ...this.wege.values()]) if (q) q.width = q.height = 0; this.grund.clear(); this.wege.clear(); this.halb = null; this.landStand = ''; this.gewaechse = []; this.gewaechsStand = ''; this.pfad = []; this.vorratAb = ''; this.bald = 0; this.leute = []; this.boote = []; this.vieh = []; this.stand = ''; this.funken = []; this.schrift = []; this.x = this.y = 45 * F; this.wahl = null; this.neu.clear(); }
  zeit(): Zeit { if (OHNE_WINTER.includes(this.s.z.insel)) return this.s.z.insel === 'bluete' ? 0 : 1; const q = this.s.z.zeit % JAHR; return this.s.winter() ? 3 : (Math.min(2, Math.floor(q / (WINTER / 3))) as Zeit); }
  /** Bildschirmpunkt (CSS) → Weltpixel und umgekehrt */
  welt(px: number, py: number): { x: number; y: number } { const d = devicePixelRatio || 1; return { x: this.x + ((px - this.c.clientWidth / 2) * d) / this.zoom, y: this.y + ((py - this.c.clientHeight / 2) * d) / this.zoom }; }
  schirm(x: number, y: number): { x: number; y: number } { return { x: (Math.round(x) - Math.round(this.x)) * this.zoom + this.o.width / 2, y: (Math.round(y) - Math.round(this.y)) * this.zoom + this.o.height / 2 }; }

  // ---------- Boden ----------
  private boden(px: number, py: number, zeit: Zeit): HTMLCanvasElement {
    const k = zeit + ':' + px + ':' + py, da = this.grund.get(k); if (da) return da; this.frisch++; const b = this.halb?.k === k ? this.halb : this.bodenbau(px, py, zeit, k); if (b === this.halb) this.halb = null; while (b.weiter()); return this.grund.get(k)!;
  }
  /** Eine angefangene Kachel, an der bevorrate() Zeile für Zeile weitermalt */
  private halb: { k: string; weiter: () => boolean } | null = null;
  private bodenbau(px: number, py: number, zeit: Zeit, k: string): { k: string; weiter: () => boolean } {
    const p = py * REIHE + px, drin = px >= 0 && py >= 0 && px < REIHE && py < REIHE;
    const c = Bi.leinwand(CP, CP), g = c.getContext('2d', { alpha: false })!, d = g.createImageData(CP, CP), bunt = new Uint32Array(d.data.buffer), ox = px * CP, oy = py * CP, R = 7, M = CP + R * 2, a = new Uint8Array(M * M), sa = this.s.z.saat, bo = this.s.karte.boden;
    const netz = (tx: number, ty: number, n: number): ((x: number, y: number) => number) => gitter(ox - 8, oy - 8, ox + CP + 8, oy + CP + 8, tx, ty, sa + n), g1 = netz(9, 9, 1), g2 = netz(9, 9, 2), g3 = netz(3, 3, 3), g4 = netz(3, 3, 4), g7a = netz(14, 14, 7), g7b = netz(6, 4, 7), g7c = netz(13, 7, 7), g8 = netz(11, 11, 8), g9 = netz(6, 6, 9), g13 = netz(13, 13, 13), g14 = netz(5, 5, 14), g15 = netz(19, 19, 15), g16 = netz(7, 7, 16);
    // Verwackelte Grenzen zwischen den Bodenarten, damit nichts eckig aussieht
    const grenzzeile = (y: number): void => { for (let x = 0; x < M; x++) {
      const wx = ox + x - R, wy = oy + y - R, jx = wx + (g1(wx, wy) - 0.5) * 15 + (g3(wx, wy) - 0.5) * 4, jy = wy + (g2(wx, wy) - 0.5) * 15 + (g4(wx, wy) - 0.5) * 4;
      const tx = Math.floor(jx / F), ty = Math.floor(jy / F); a[y * M + x] = tx < 0 || ty < 0 || tx >= B || ty >= B ? TIEF : bo[ty * B + tx]!;
    } };
    const at = (x: number, y: number): number => a[(y + R) * M + x + R]!, fest = !!this.s.z.feld, palette = (id: string, w: boolean) => { const Fa = w ? undefined : FARBEN[id]; return { winter: w, P: Fa ?? BODEN[w ? 3 : zeit], Wa: Fa?.wasser ?? ['#e6fbff', '#2f78b4', '#7fd8e6', '#6fd0e2', '#56bfdc', '#3c92cc', '#3484c0'], Sa: Fa?.sand ?? ['#c9a566', '#f2dc9c', '#e8cd88'], Be: Fa?.berg ?? ['#4c4150', '#6f6270', '#5f5362', '#7b6d78', '#e0d8c8', '#d0c7b8', '#b4aaa2', '#a0969a', '#857a86'] }; }, alle = fest ? PROVINZEN.map((q, i) => palette(i === HEIMAT ? 'heim' : q.id, zeit === 3 || q.id === 'nord')) : [palette(this.s.z.insel, zeit === 3)]; let { winter, P, Wa, Sa, Be } = alle[0]!;
    const farbzeile = (y: number): void => { for (let x = 0; x < CP; x++) {
      if (fest) { const u = (ox + x) / F, v = (oy + y) / F; ({ winter, P, Wa, Sa, Be } = alle[provinzBei(u + (rausch(u / 5, v / 5, sa + 91) - 0.5) * 5, v + (rausch(u / 5, v / 5, sa + 92) - 0.5) * 5)]!); }
      const wx = ox + x, wy = oy + y, b = at(x, y), z = zufall(wx, wy, 5); let f: string;
      if (b <= FLACH) {
        const nah = at(x, y - 5) > FLACH ? 2 : at(x, y - 2) > FLACH || at(x - 3, y) > FLACH || at(x + 3, y) > FLACH || at(x, y + 3) > FLACH ? 1 : 0;
        if (at(x, y - 1) > FLACH || at(x - 1, y) > FLACH || at(x + 1, y) > FLACH || at(x, y + 1) > FLACH) f = winter ? '#ffffff' : Wa[0]!;
        else if (winter) { const r = g7a(wx, wy); f = b === FLACH || r > 0.45 ? (Math.abs(g8(wx, wy) - 0.5) < 0.018 ? '#ffffff' : r > 0.62 ? '#c4e4f2' : '#acd6ea') : '#4f94c4'; }
        else f = nah === 2 ? Wa[1]! : nah ? Wa[2]! : b === FLACH ? (g7b(wx, wy) > 0.62 ? Wa[3]! : Wa[4]!) : g7c(wx, wy) > 0.6 ? Wa[5]! : Wa[6]!;
      } else if (b === SAND) f = winter ? (z > 0.5 ? '#eef3f6' : '#e2eaf0') : z > 0.95 ? Sa[0]! : g9(wx, wy) > 0.55 ? Sa[1]! : Sa[2]!;
      else if (b === BERG) {
        const h = (u: number, v: number): number => g13(u, v) * 0.65 + g14(u, v) * 0.35, l = h(wx, wy) - h(wx - 2, wy - 3);
        const tief = at(x, y + 6) !== BERG ? 2 : at(x, y + 3) !== BERG ? 1 : 0; const o = at(x, y - 1) !== BERG || at(x - 1, y) !== BERG;
        if (at(x, y + 1) !== BERG || at(x + 1, y) !== BERG) f = Be[0]!; else if (tief) f = z > 0.75 ? Be[1]! : (wx + (z * 2 | 0)) % 6 < 2 ? Be[2]! : Be[3]!;
        else if (o) f = winter ? '#ffffff' : Be[4]!; else f = winter ? (l > 0.03 ? '#ffffff' : l > -0.045 ? '#e2ebf4' : l > -0.1 ? '#b8c6d8' : '#978f9c') : l > 0.07 ? Be[5]! : l > -0.02 ? Be[6]! : l > -0.09 ? Be[7]! : Be[8]!;
      } else {
        const r = g15(wx, wy) * 0.6 + g16(wx, wy) * 0.4 + (z - 0.5) * 0.06; f = r > 0.6 ? P.gras[1]! : r < 0.38 ? P.gras[2]! : P.gras[0]!;
        const tu = zufall((wx / 5) | 0, (wy / 4) | 0, 6); if (tu > 0.86) { const u = wx % 5, v = wy % 4; if ((v === 0 && (u === 1 || u === 3)) || (v === 1 && u === 2)) f = P.tupf[0]!; if (v === 2 && u === 2) f = P.tupf[1]!; }
        if (at(x, y - 3) === BERG) f = P.tupf[1]!; else if (at(x, y + 1) <= SAND || at(x + 1, y) <= SAND) f = P.tupf[1]!;
      }
      bunt[y * CP + x] = zahlVon(f);
    } };
    const fertig = (): void => { g.putImageData(d, 0, 0);
    if (drin) for (let k2 = 0; k2 < STK * STK; k2++) { // Blumen gehören zum Boden
      const x = (p % REIHE) * STK + (k2 % STK), y = ((p / REIHE) | 0) * STK + ((k2 / STK) | 0); if (this.s.karte.natur[y * B + x] !== BLUME || winter) continue;
      for (let i = 0; i < 6; i++) { const u = (k2 % STK) * F + 2 + zufall(x, y, i + 40) * 12, v = ((k2 / STK) | 0) * F + 2 + zufall(x, y, i + 50) * 12, f = ['#ffffff', '#ffe05a', '#ff8fb0', '#b48af0'][(zufall(x, y, 60) * 4) | 0]!; g.fillStyle = f; g.fillRect((u | 0) - 1, v | 0, 3, 1); g.fillRect(u | 0, (v | 0) - 1, 1, 3); g.fillStyle = '#e8a030'; g.fillRect(u | 0, v | 0, 1, 1); }
    }
    // Safari gibt Leinwänden nur begrenzt Speicher: Kacheln vergangener Jahreszeiten fliegen zuerst, dann die ältesten
    if (this.grund.size >= 130) { const jetzt = this.zeit(), alt = [...this.grund.keys()], weg = alt.filter((q) => +q[0]! !== jetzt && +q[0]! !== (jetzt + 1) % 4); for (const q of weg.length ? weg : this.grund.size >= 260 ? alt.slice(0, 1) : []) { const w = this.grund.get(q)!; w.width = w.height = 0; this.grund.delete(q); } }
    this.grund.set(k, c); };
    let y = 0; return { k, weiter: () => { if (y < M) grenzzeile(y); else farbzeile(y - M); if (++y < M + CP) return true; fertig(); return false; } };
  }
  /** Trampelpfade von jedem Haus zur Burg. Nur Landstücke, durch die ein neuer Pfad führt, werden neu gemalt */
  private legeWege(): void {
    const alt = this.pfad; this.pfad = []; this.wegfeld.clear();
    for (const h of this.s.z.haeuser) {
      let x = h.x + 0.5, y = h.y + 2; const zx = 45, zy = 47; let v = [x, y] as [number, number];
      for (let i = 0; i < 90 && Math.hypot(zx - x, zy - y) > 0.7; i++) {
        const w = Math.atan2(zy - y, zx - x) + (rausch(x / 4, y / 4, 3) - 0.5) * 1.6; x += Math.cos(w) * 0.6; y += Math.sin(w) * 0.6;
        const k = Math.floor(y) * B + Math.floor(x); if (this.wegfeld.has(k) && i > 3) break; this.wegfeld.set(k, v); v = [x, y];
        this.pfad.push([x, y]);
      }
    }
    let gleich = 0; while (gleich < alt.length && gleich < this.pfad.length && alt[gleich]![0] === this.pfad[gleich]![0] && alt[gleich]![1] === this.pfad[gleich]![1]) gleich++; if (gleich < alt.length) { this.wege.clear(); return; }
    for (let i = gleich; i < this.pfad.length; i++) { const [x, y] = this.pfad[i]!; for (const v of [-1, 1]) for (const u of [-1, 1]) { const p = Math.floor((y * F + v * 11) / CP) * REIHE + Math.floor((x * F + u * 11) / CP); this.wege.delete(p); this.wege.delete(p + 100); } }
  }
  private pfad: [number, number][] = [];
  private weg(p: number, winter: boolean): HTMLCanvasElement | null {
    const k = winter ? p + 100 : p, da = this.wege.get(k); if (da !== undefined) return da; this.frisch++;
    const ox = (p % REIHE) * CP, oy = ((p / REIHE) | 0) * CP, bo = this.s.karte.boden; let c: HTMLCanvasElement | null = null, g: CanvasRenderingContext2D | null = null, d: ImageData | null = null, bunt = new Uint32Array(0);
    for (const [x, y] of this.pfad) {
      const px = x * F - ox, py = y * F - oy; if (px < -10 || py < -10 || px > CP + 10 || py > CP + 10) continue;
      if (!c) { c = Bi.leinwand(CP, CP); g = c.getContext('2d')!; d = g.createImageData(CP, CP); bunt = new Uint32Array(d.data.buffer); }
      for (let v = -6; v <= 6; v++) for (let u = -6; u <= 6; u++) { const a = Math.round(px) + u, b = Math.round(py) + v; if (a < 0 || b < 0 || a >= CP || b >= CP) continue; const r = TRITT[(v + 6) * 13 + u + 6]! + (zufall(a + ox, b + oy, 9) - 0.5) * 2.4; if (r > 5) continue; const n = bo[Math.floor((b + oy) / F) * B + Math.floor((a + ox) / F)]!; if (n !== GRAS && n !== SAND) continue; const z = zufall(a + ox, b + oy, 12); bunt[b * CP + a] = zahlVon(r > 3.9 ? (winter ? '#c9d2dc' : '#a8854e') : winter ? (z > 0.8 ? '#d9cdbf' : '#c4b6aa') : z > 0.9 ? '#b98f58' : z < 0.12 ? '#e0bd84' : '#cfa76c'); }
    }
    if (c) g!.putImageData(d!, 0, 0); this.wege.set(k, c); return c;
  }
  private frisch = 0; private vorratAb = ''; private bald = 0; private takt = 0;
  /** Malt voraus, was gleich gebraucht wird: erst die Kacheln am Bildrand, vor dem Wechsel der Jahreszeit auch die neuen und dazu Bäume und Häuser. Höchstens zwei Millisekunden je Bild für den Boden, damit nichts ruckelt */
  private bevorrate(zeit: Zeit, pa: number, pe: number, qa: number, qe: number, klar: (p: number, q: number) => boolean): void {
    const z = this.s.z, wechselt = !OHNE_WINTER.includes(z.insel) && z.insel !== 'nord' && z.aufgabe !== 'winter', rest = WINTER / 3 - (z.zeit % (WINTER / 3)), naechste = ((zeit + 1) % 4) as Zeit, k = [zeit, pa, pe, qa, qe, this.stand, wechselt && rest < 40].join(); if (k === this.vorratAb) return;
    const drin = (p: number, q: number): boolean => p >= 0 && q >= 0 && p < REIHE && q < REIHE, vor = this.frisch;
    const male = (u: Zeit, w: number): boolean => { for (let q = qa - w; q <= qe + w; q++) for (let p = pa - w; p <= pe + w; p++) if (klar(p, q)) { const b = u + ':' + p + ':' + q; if (!this.grund.has(b)) { if (this.halb?.k !== b) this.halb = this.bodenbau(p, q, u, b); const ab = performance.now(); let n = 0; while (this.halb.weiter()) if (++n % 8 === 0 && performance.now() - ab > 2) return true; this.halb = null; return true; } if (drin(p, q)) this.weg(q * REIHE + p, u === 3); if (this.frisch > vor) return true; } return false; };
    if (male(zeit, 1)) return; if (wechselt && rest < 40) { if (male(naechste, 0)) return; const l = z.haeuser, farbe = STAEMME[z.stamm]!.farbe, weiss = naechste === 3, j = this.bald++;
      if (j < 15) { const n = [EICHE, TANNE, BUSCH, FELS, ADER][(j / 3) | 0]!, art = j % 3; mitSchatten(this.fremd(z.feld ? 'heim' : z.insel, n, art, weiss) ?? (n === EICHE ? Bi.eiche(naechste, art) : n === TANNE ? Bi.tanne(naechste, art) : n === BUSCH ? Bi.busch(naechste, art) : Bi.fels(naechste, art, n === ADER))); return; }
      if (j === 15) { for (const q of [0, 1]) Bi.burgbild(farbe, weiss, q, z.burg); Bi.malbild(z.mal, farbe, weiss); Bi.grenzbild(farbe, weiss); return; }
      if (weiss !== (zeit === 3) && j - 16 < l.length) { const h = l[j - 16]!; for (let i = 0; i < (TAKT[h.typ]?.[0] ?? 1); i++) Bi.hausbild(h.typ, farbe, weiss, i, wuchs(h.st), variante(h.typ, h.id)); return; }
    } this.bald = 0; this.vorratAb = k;
  }

  // ---------- Effekte ----------
  spritz(x: number, y: number, f: string[], n = 8, kraft = 1): void { if (opt.ruhig || this.funken.length > 400) return; for (let i = 0; i < n; i++) this.funken.push({ x, y, vx: (Math.random() - 0.5) * 60 * kraft, vy: (-30 - Math.random() * 50) * kraft, t: 0.5 + Math.random() * 0.4, f: f[(Math.random() * f.length) | 0]!, schwer: true }); }
  sage(x: number, y: number, text: string, bild?: HTMLCanvasElement, f = '#fff6da', gross = false): void { if (!opt.zahlen && !gross) return; if (this.schrift.length > 60) this.schrift.shift(); this.schrift.push({ x, y, t: 0, text, bild, f, gross }); }
  /** Alle Leute hüpfen */ jubel = false; private wumms = 0;
  stoss(k: number): void { if (!opt.ruhig) this.wumms = Math.max(this.wumms, k); }
  /** Eine Rakete platzt zur Kugel */
  rakete(x: number, y: number, f: string[]): void { if (opt.ruhig || this.funken.length > 700) return; for (let i = 0; i < 66; i++) { const a = (i / 22) * 6.283 + (i % 3) * 0.1, k = 14 + Math.floor(i / 22) * 17; this.funken.push({ x, y, vx: Math.cos(a) * k, vy: Math.sin(a) * k - 12, t: 0.9 + Math.random() * 0.5, f: f[i % f.length]!, schwer: false }); } }
  ruettle(feld: number): void { if (!opt.ruhig) this.wackel.set(feld, this.t); }
  gebaut(h: Haus): void { if (!opt.ruhig) this.neu.set(h.id, this.t); this.spritz((h.x + 1) * F, (h.y + 2) * F, ['#e8d5a8', '#c9a878', '#ffffff'], 16); }

  // ---------- Leute ----------
  private besetze(): void {
    const da = new Map<number, Figur[]>(); for (const f of this.leute) { const l = da.get(f.haus.id); if (l) l.push(f); else da.set(f.haus.id, [f]); }
    const alle: Figur[] = [], zahl = this.s.z.haeuser.length;
    for (const h of this.s.z.haeuser) {
      const n = h.typ === 'steinkreis' ? 0 : zahl > 40 ? (h.id % 2) : zahl > 24 || h.typ === 'haus' ? 1 : 2, l = da.get(h.id) ?? [];
      while (l.length < n) { const q = Math.random(); l.push({ x: (h.x + 1) * F, y: (h.y + 2) * F + 2, zx: (h.x + 1) * F, zy: (h.y + 2) * F + 2, haus: h, stufe: l.length % 2, ruhe: Math.random() * 3, was: null, ph: q * 9, frau: Math.random() < 0.5, hut: BERUFE[h.typ][(Math.random() * BERUFE[h.typ].length) | 0]!, links: false }); }
      alle.push(...l.slice(0, n));
    }
    this.leute = alle;
  }
  /** Boote auf offenem Wasser und Vieh bei den Höfen */
  private belebe(meins: Set<number>): void {
    const bo = this.s.karte.boden, offen = Array.from({ length: REIHE * REIHE }, (_, p) => meins.has(p) || this.s.kaufbar(p)), sicht = (p: number): boolean => offen[p]!; this.see.clear();
    for (let y = 1; y < B - 2; y++) for (let x = 1; x < B - 1; x++) { if (!sicht(stueckVon(x, y))) continue; let n = 0; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) if (bo[(y + v) * B + x + u]! <= FLACH) n++; if (n === 9) this.see.add(y * B + x); }
    if (this.s.z.insel === 'feuer') this.see.clear(); const felder = [...this.see], n = Math.min(6, Math.ceil(felder.length / 30), 1 + this.s.zahl('fischer') + this.s.zahl('markt')); this.boote = this.boote.filter((b) => this.see.has(b.k)).slice(0, n);
    while (this.boote.length < n && felder.length) { const k = felder[(Math.random() * felder.length) | 0]!; this.boote.push({ x: (k % B) * F + 8, y: ((k / B) | 0) * F + 8, k, w: Math.random() * 6.3, links: false }); }
    const hoefe = this.s.z.haeuser.filter((h) => h.typ === 'hof' || h.typ === 'schaeferei').slice(0, 14); this.vieh = this.vieh.filter((v) => hoefe.includes(v.hof));
    for (const h of hoefe) if (!this.vieh.some((v) => v.hof === h)) for (let i = 0; i < (h.id % 3 === 2 ? 4 : 3); i++) this.vieh.push({ x: (h.x + 1) * F, y: (h.y + 2) * F + 4, zx: (h.x + 1) * F, zy: (h.y + 2) * F + 4, ruhe: i, art: h.typ === 'schaeferei' ? 0 : h.id % 3, hof: h, links: false, ph: i });
  }
  /** Ein großes Schiff läuft aus oder kommt heim, möglichst im Blick */
  segel(heim: boolean): void {
    const f = [...this.see].sort((a, b) => Math.hypot((a % B) * F - this.x, ((a / B) | 0) * F - this.y) - Math.hypot((b % B) * F - this.x, ((b / B) | 0) * F - this.y)); if (!f.length) return;
    const k = f[Math.min(f.length - 1, 12 + ((Math.random() * 20) | 0))]!, x = (k % B) * F + 8, vx = (x < (B * F) / 2 ? -1 : 1) * 14; if (this.segler.length < 6) this.segler.push({ x: heim ? x + vx * 9 : x, y: ((k / B) | 0) * F + 8, vx: heim ? -vx : vx, t: 0, heim });
  }
  /** Kommt man trockenen Fußes geradewegs dorthin? */
  private trocken(ax: number, ay: number, bx: number, by: number): boolean {
    const n = Math.ceil(Math.hypot(bx - ax, by - ay) / 6); for (let i = 1; i <= n; i++) { const x = Math.floor((ax + ((bx - ax) * i) / n) / F), y = Math.floor((ay + ((by - ay) * i) / n) / F); if (this.s.karte.boden[y * B + x]! <= FLACH && !this.s.hausAuf(x, y)) return false; } return true;
  }
  private ziel(f: Figur): void {
    const h = f.haus, d = DEF[h.typ]; f.stufe = (f.stufe + 1) % 2; const tuer = (): void => { f.zx = (h.x + 0.5 + Math.random()) * F; f.zy = (h.y + 2) * F + 3; };
    if (f.stufe === 0) { f.was = d.lage && d.raus ? Object.keys(d.raus)[0] as Ware : f.was && h.typ === 'traeger' ? null : d.rein ? Object.keys(d.rein)[0] as Ware : null; tuer(); return; }
    f.was = null; // hinaus: zum Rohstoff, zur Burg oder zu einem Nachbarn
    if (d.lage && Math.random() < 0.7) {
      for (let v = 0; v < 24; v++) { const x = h.x - 4 + ((Math.random() * 10) | 0), y = h.y - 4 + ((Math.random() * 10) | 0); if (x < 1 || y < 1 || x >= B - 1 || y >= B - 1) continue; const n = this.s.karte.natur[y * B + x]!, b = this.s.karte.boden[y * B + x]!;
        const ok = d.lage === 'wald' ? n === EICHE || n === TANNE : d.lage === 'fels' ? n === FELS : d.lage === 'ader' ? n === ADER : d.lage === 'sand' ? b === SAND : d.lage === 'wasser' ? b === SAND || (b === GRAS && this.s.karte.boden[(y + 1) * B + x]! <= FLACH) : b === GRAS && !n && !this.s.hausAuf(x, y);
        if (ok && !this.s.hausAuf(x, y) && this.s.mein(x, y) && this.trocken(f.x, f.y, x * F + 13, y * F + 15)) { f.zx = x * F + 13; f.zy = y * F + 15; return; } }
    }
    if (d.raus) f.was = Object.keys(d.raus)[0] as Ware;
    if (h.typ === 'traeger' && this.s.z.haeuser.length > 1) { const q = this.s.z.haeuser[(Math.random() * this.s.z.haeuser.length) | 0]!; if (Math.hypot(q.x - h.x, q.y - h.y) < 9 && this.trocken(f.x, f.y, (q.x + 1) * F, (q.y + 2) * F + 3)) { f.zx = (q.x + 1) * F; f.zy = (q.y + 2) * F + 3; const w = Object.keys(DEF[q.typ].raus ?? {})[0] as Ware | undefined; f.was = w ?? null; return; } }
    f.zx = 45 * F + (Math.random() - 0.5) * 24; f.zy = 47 * F + Math.random() * 8; if (this.trocken(f.x, f.y, f.zx, f.zy)) return;
    // Wasser liegt dazwischen: lieber in der Nähe bleiben
    for (let v = 0; v < 12; v++) { const x = (h.x - 5 + Math.random() * 12) * F, y = (h.y - 3 + Math.random() * 10) * F, a = Math.floor(x / F), b = Math.floor(y / F); if (this.s.mein(a, b) && !this.s.hausAuf(a, b) && this.trocken(f.x, f.y, x, y)) { f.zx = x; f.zy = y; return; } } tuer();
  }

  // ---------- Bild ----------
  private landStand = ''; private land_ = { meins: new Set<number>(), rand1: new Set<number>(), kauf: new Set<number>() }; private gewaechsStand = ''; private gewaechse: (HTMLCanvasElement | null | undefined)[] = []; private reihen: (() => void)[][] = []; private folieAb = -9; private folieWo = ''; private schildAb = -9; private schildWo = '';
  /** Eigenes, sichtbares und kaufbares Land. Wird nur neu bestimmt, wenn Land oder Feldzug sich ändern, sonst viermal je Sekunde nachgesehen */
  private grenzen(): { meins: Set<number>; rand1: Set<number>; kauf: Set<number> } {
    const s = this.s, z = s.z, k = Math.floor(this.t * 4) + '.' + z.land.length + '.' + z.nr + '.' + (z.feld ? z.feld.frei.length : ''); if (k === this.landStand) return this.land_; this.landStand = k;
    const meins = new Set(z.land), kauf = new Set<number>(); for (let p = 0; p < REIHE * REIHE; p++) if (s.kaufbar(p)) kauf.add(p); const rand1 = new Set(kauf); if (z.feld) for (let p = 0; p < 9; p++) if (s.angreifbar(p)) for (const q of stuecke(p)) rand1.add(q);
    return (this.land_ = { meins, rand1, kauf });
  }
  zeichne(dt: number): void {
    this.t += dt; if (opt.ruhig) this.funken.length = 0; if (!opt.wetter) this.nass = this.wehe.length = 0; const s = this.s, z = s.z, d = devicePixelRatio || 1, W = Math.round(this.c.clientWidth * d), H = Math.round(this.c.clientHeight * d); if (!W || !H) return;
    const lb = Math.ceil(W / this.zoom / 2) * 2, lh = Math.ceil(H / this.zoom / 2) * 2; if (this.klein.width !== lb || this.klein.height !== lh) { this.klein.width = lb; this.klein.height = lh; }
    if (this.o.width !== W || this.o.height !== H) { this.o.width = W; this.o.height = H; this.schildAb = -9; }
    { const wo = `left:${Math.round(W / 2 - (lb / 2) * this.zoom) / d}px;top:${Math.round(H / 2 - (lh / 2) * this.zoom) / d}px;width:${(lb * this.zoom) / d}px;height:${(lh * this.zoom) / d}px`; if (wo !== this.wo) { this.wo = wo; this.klein.style.cssText = 'right:auto;bottom:auto;pointer-events:none;' + wo; } }
    const rand = 20; this.x = Math.max(-rand, Math.min(B * F + rand, this.x)); this.y = Math.max(-rand, Math.min(B * F + rand, this.y));
    const zeit = this.zeit(), winter = zeit === 3, farbe = STAEMME[z.stamm]!.farbe, neu = z.haeuser.length + ':' + z.nr + ':' + z.land.length + ':' + winter;
    if (neu !== this.stand) { this.stand = neu; this.legeWege(); this.besetze(); this.belebe(new Set(z.land)); }
    const g = this.g, x0 = Math.round(this.x) - lb / 2 + (this.wumms > 0.4 ? Math.round(Math.sin(this.t * 70) * this.wumms) : 0), y0 = Math.round(this.y) - lh / 2 + (this.wumms > 0.4 ? Math.round(Math.cos(this.t * 83) * this.wumms) : 0); this.wumms *= 0.86; g.setTransform(1, 0, 0, 1, 0, 0); const insel = z.insel, fa = winter ? undefined : FARBEN[insel], bebt = s.beben() === 1; g.fillStyle = winter ? '#4f94c4' : fa?.wasser[6] ?? '#3484c0'; g.fillRect(0, 0, lb, lh); if (bebt && !opt.ruhig) g.translate(Math.round(Math.sin(this.t * 47) * 1.6), Math.round(Math.cos(this.t * 39) * 1.6)); g.translate(-x0, -y0);
    const pa = Math.floor(x0 / CP), pe = Math.floor((x0 + lb) / CP), qa = Math.floor(y0 / CP), qe = Math.floor((y0 + lh) / CP);
    const { meins, rand1, kauf } = this.grenzen();
    const drinnen = (p: number, q: number): boolean => p >= 0 && q >= 0 && p < REIHE && q < REIHE, bekannt = (p: number, q: number): boolean => drinnen(p, q) && (meins.has(q * REIHE + p) || rand1.has(q * REIHE + p));
    /** Ohne Wolken: eigenes und kaufbares Land und das Meer gleich daneben */
    const klar = (p: number, q: number): boolean => { if (drinnen(p, q)) return bekannt(p, q); for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) if (bekannt(p + u, q + v)) return true; return false; };
    for (let q = qa; q <= qe; q++) for (let p = pa; p <= pe; p++) { const n = q * REIHE + p, drin = drinnen(p, q); if (!klar(p, q)) continue; g.drawImage(this.boden(p, q, zeit), p * CP, q * CP); const w = drin ? this.weg(n, winter) : null; if (w) g.drawImage(w, p * CP, q * CP); }
    const ax = Math.max(0, Math.floor(x0 / F) - 1), ex = Math.min(B - 1, Math.floor((x0 + lb) / F) + 1), ay = Math.max(0, Math.floor(y0 / F) - 1), ey = Math.min(B - 1, Math.floor((y0 + lh) / F) + 3);
    // Glitzern auf dem Wasser
    if (!winter) for (let y = ay; y <= ey; y++) for (let x = ax; x <= ex; x++) if (s.karte.boden[y * B + x]! <= FLACH) { const q = GLITZER[y * B + x]!, t = (this.t * 0.35 + q * 5) % 5; if (t < 1 && q > 0.3) { const l = 2 + Math.round(Math.sin(t * 3.14) * 5), u = x * F + 4 + ((q * 97) % 8), v = y * F + 3 + ((q * 53) % 10); g.fillStyle = fa ? fa.glanz : s.karte.boden[y * B + x] === TIEF ? '#6fb8e0' : '#c4f4fa'; g.fillRect(u - (l >> 1), v | 0, l, 1); } }
    maleDeiche(g, s, winter, x0, y0, lb, lh);
    // alles Aufrechte nach Reihen ordnen
    const reihen = this.reihen; while (reihen.length < ey - ay + 4) reihen.push([]); reihen.length = ey - ay + 4; for (const r of reihen) r.length = 0; const leg = (y: number, f: () => void): void => { reihen[Math.max(0, Math.min(reihen.length - 1, Math.floor(y) - ay))]!.push(f); };
    const bild = Math.floor(this.t * 3) % 2, prov = (x: number, y: number): string => { const p = provinzBei(x, y); return p === HEIMAT ? 'heim' : PROVINZEN[p]!.id; }, zt = (x: number, y: number): Zeit => (z.feld && prov(x, y) === 'nord' ? 3 : zeit);
    { const k = this.stand + '.' + zeit + insel + meins.size + '.' + rand1.size + (z.feld ? z.feld.frei.join() : ''); if (k !== this.gewaechsStand) { this.gewaechsStand = k; this.gewaechse = new Array(B * B).fill(undefined); } }
    /** Welches Gewächs steht hier? Das bleibt gemerkt, bis gebaut, Land gekauft oder die Jahreszeit gewechselt wird */
    const gewaechsVon = (x: number, y: number, k: number): HTMLCanvasElement | null => {
      const n = s.karte.natur[k]!; if (!n || n === BLUME || s.hausAuf(x, y) || s.inBurg(x, y)) return null; const p = stueckVon(x, y); if (!meins.has(p) && !rand1.has(p)) return null; const art = ART[k]!;
      return this.fremd(z.feld ? prov(x, y) : insel, n, art, winter) ?? (n === EICHE ? Bi.eiche(zt(x, y), art) : n === TANNE ? Bi.tanne(zt(x, y), art) : n === BUSCH ? Bi.busch(zt(x, y), art) : Bi.fels(zt(x, y), art, n === ADER));
    };
    const baumreihe = (y: number): void => { for (let x = ax; x <= ex; x++) {
      const k = y * B + x; let b = this.gewaechse[k]; if (b === undefined) b = this.gewaechse[k] = gewaechsVon(x, y, k); if (!b) continue;
      if (s.leerBis(x, y)) { const n = s.karte.natur[k]!; if (n === FELS || n === ADER) continue; b = Bi.stumpf(zeit); }
      const w = this.wackel.get(k), jx = JX[k]!, jy = JY[k]!; let dx = 0; if (w !== undefined) { if (this.t - w < 0.25) dx = Math.round(Math.sin((this.t - w) * 50) * 2); else this.wackel.delete(k); }
      if (!dx) { g.drawImage(mitSchatten(b), x * F + 5 - (b.width >> 1) + jx, y * F + 16 - b.height + jy); continue; }
      this.schatten(g, x * F + 8 + jx, y * F + 14 + jy, b.width * 0.42); g.drawImage(b, x * F + 8 - (b.width >> 1) + dx + jx, y * F + 16 - b.height + jy);
    } };
    leg(45, () => { g.fillStyle = '#1a203040'; g.fillRect(43 * F + 4, 46 * F - 4, 66, 7); const b = Bi.burgbild(farbe, winter, bild, z.burg), q = (this.t - this.burgAb) / 0.5, k = q < 1 ? 0.75 + Math.sin(q * 2.2) * 0.31 : 1, h = Math.round(b.height * k); g.drawImage(b, 43 * F - 2, 46 * F + 2 - h, b.width, h); });
    leg(47, () => { g.fillStyle = '#1a203040'; g.fillRect(47 * F + 4, 48 * F - 3, 34, 5); if (insel) g.drawImage(wahrzeichen(insel, z.mal, s.malStufen(), farbe), 48 * F - 22, 48 * F - 75); else g.drawImage(Bi.malbild(z.mal, farbe, winter), 47 * F - 2, 48 * F - 62); const fy = insel ? 73 : 51;
      if (z.feuer) { const h = 9 + Math.min(12, z.feuer) * 1.3; for (const [f, k] of [['#d8432f', 1], ['#ff8a2f', 0.78], ['#ffd048', 0.52], ['#fffbe0', 0.26]] as const) { g.fillStyle = f; for (let y = 0; y < h * k; y++) { const q = y / (h * k), b = Math.max(1, Math.round((1 - q) * (4 + Math.min(12, z.feuer) * 0.35) * k * (0.8 + Math.sin(q * 3.1) * 0.6))), o = Math.round(Math.sin(this.t * 7 + y * 0.6) * q * 2); g.fillRect(48 * F - b + o, 48 * F - fy - y, b * 2, 1); } } }
    });
    for (const h of z.haeuser) {
      if (h.x > ex || h.x + 2 < ax || h.y > ey || h.y + 2 < ay) continue; const b = Bi.hausbild(h.typ, farbe, winter, (s.last.get(h.id) ?? 1) > 0.05 ? phase(h.typ, this.t, h.id) : 0, wuchs(h.st), variante(h.typ, h.id)), hb = b.height, a = this.t - (this.neu.get(h.id) ?? -9);
      leg(h.y + 1, () => {
        const X = h.x * F - 1, Y = (h.y + 2) * F + 1 - hb; // Schatten und Trampelpfad stecken schon im Bild
        if (a < 0.35) { const q = a / 0.35, k = q < 0.6 ? 0.4 + q * 1.2 : 1.12 - (q - 0.6) * 0.3; g.drawImage(b, X + 17 - 17 * (2 - k), Y + hb - hb * k, 34 * (2 - k), hb * k); } else g.drawImage(z.kaputt[h.id] ? kaputtbild(b) : b, X, Y);
        if (h.typ !== 'steinkreis') { const n = wuchs(h.st); if (n) g.drawImage(marken(n), X + 14 - n * 2, Y + hb - 3); }
        if (this.wahl === h) { g.strokeStyle = bild ? '#ffffff' : '#ffe07a'; g.strokeRect(h.x * F - 0.5, h.y * F - 0.5, 33, 33); }
      });
    }
    legeFeldzug(g, leg, s, this.t, farbe, x0, y0, lb, lh); legeSchutz(g, leg, s, this.t, winter, farbe, x0, y0, lb, lh);
    // Leute laufen
    const v = dt * 20 * (s.z.zeit < s.z.segenBis ? 2 : 1);
    for (const f of this.leute) {
      if (f.ruhe > 0) { f.ruhe -= dt; if (f.ruhe <= 0) this.ziel(f); } else { const dx = f.zx - f.x, dy = f.zy - f.y, l = Math.hypot(dx, dy); if (l < v + 0.5) { f.ruhe = f.stufe ? 1.2 + Math.random() * 2 : 0.5 + Math.random(); if (f.stufe && DEF[f.haus.typ].lage && !f.was && Math.random() < 0.8) this.spritz(f.x, f.y - 6, DEF[f.haus.typ].lage === 'wald' ? ['#c98d52', '#7cc850'] : DEF[f.haus.typ].lage === 'wasser' ? ['#bdf0fa', '#ffffff'] : DEF[f.haus.typ].lage === 'wiese' ? ['#ffd95c', '#a8762c'] : ['#dcd8cc', '#8f8790'], 4, 0.6); } else { f.x += (dx / l) * v; f.y += (dy / l) * v; f.links = dx < 0; f.ph += dt * 7; } }
      if (f.x < x0 - 10 || f.x > x0 + lb + 10 || f.y < y0 - 5 || f.y > y0 + lh + 20) continue;
      const steht = f.ruhe > 0, b = Bi.leutebild(farbe, f.hut, f.frau, steht ? (f.stufe && !f.was ? (Math.floor(this.t * 5 + f.ph) % 2) : 0) : 1 + (Math.floor(f.ph) % 2), f.links, !!f.was && !steht);
      leg(f.y / F, () => { this.schatten(g, f.x, f.y, 4); g.drawImage(b, Math.round(f.x) - 6, Math.round(f.y) - 16 - (this.jubel ? Math.round(Math.abs(Math.sin(this.t * 6 + f.ph)) * 5) : 0)); if (f.was && !steht) g.drawImage(Bi.kleinzeichen(f.was), Math.round(f.x) - 5, Math.round(f.y) - 25); });
    }
    // Besuch wartet im Burghof, eine Fundsache liegt irgendwo und funkelt ab und zu
    const gast = z.gast, gq = gast && gastVon(gast.id); if (gast && gq) {
      const gx = 45.5 * F + 2, gy = 48 * F; leg(48, () => { this.schatten(g, gx, gy, 4); g.drawImage(Bi.leutebild(gq.sieht[2], gq.sieht[4], gq.sieht[5].includes('l'), 0, false, false), gx - 6, gy - 16); const ay = gy - 27 + (Math.floor(this.t * 3) % 2); g.fillStyle = '#2a1b26'; g.fillRect(gx - 2, ay - 1, 5, 10); g.fillStyle = '#ffd048'; g.fillRect(gx - 1, ay, 3, 5); g.fillRect(gx - 1, ay + 6, 3, 2); });
      if (gq.bitte.a === 'such') { const was = gq.bitte.was, fx = gast.x * F + 8, fy = gast.y * F + 13, vieh = was === 'schaf' || was === 'huhn'; leg(gast.y + 4, () => { if (vieh) { const b = Bi.viehbild(was === 'schaf' ? 0 : 2, Math.floor(this.t * 2) % 2, Math.sin(this.t * 0.4) < 0); this.schatten(g, fx, fy, 5); g.drawImage(b, Math.round(fx - b.width / 2), Math.round(fy - b.height + 2)); } else { const b = was === 'rolle' ? Bi.rolle() : Bi.ring(); g.drawImage(b, Math.round(fx - b.width / 2), Math.round(fy - b.height)); } }); if (Math.random() < dt * (z.zeit - gast.ab > 25 ? 6 : 1.5)) this.funken.push({ x: fx + (Math.random() - 0.5) * 14, y: fy - Math.random() * 12, vx: 0, vy: -7, t: 0.8, f: '#fff2a8', schwer: false }); }
    }
    legeFreunde(g, leg, s, this.t, farbe, winter, x0, y0, lb, lh); legeZierden(g, leg, s, this.t, opt.ruhig, x0, y0, lb, lh);
    if (z.hirsch) { const h = z.hirsch, hx = h.x * F + 8 + Math.round(Math.sin(this.t * 0.9) * 9), hy = h.y * F + 14; leg(h.y + 4, () => { this.schatten(g, hx, hy, 8); g.drawImage(Bi.hirschbild(true, Math.floor(this.t * 4) % 2, Math.cos(this.t * 0.9) < 0), hx - 11, hy - 18); }); if (Math.random() < dt * 14) this.funken.push({ x: hx + (Math.random() - 0.5) * 22, y: hy - Math.random() * 20, vx: 0, vy: -9, t: 0.7, f: Math.random() < 0.5 ? '#fff2a8' : '#ffd048', schwer: false }); }
    for (const b of this.boote) {
      if (!winter) { const zx = (b.k % B) * F + 8, zy = ((b.k / B) | 0) * F + 8, dx = zx - b.x, dy = zy - b.y, l = Math.hypot(dx, dy); if (l < 1) { let best = b.k, q = -9; for (const [u, w] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]] as const) { const k = b.k + w * B + u; if (!this.see.has(k)) continue; const g = Math.cos(Math.atan2(w, u) - b.w) + Math.random() * 0.8; if (g > q) { q = g; best = k; } } if (best !== b.k) { b.w = Math.atan2(((best / B) | 0) - ((b.k / B) | 0), (best % B) - (b.k % B)); b.k = best; } else b.w += 1; } else { b.x += (dx / l) * dt * 9; b.y += (dy / l) * dt * 9; if (Math.abs(dx) > 1) b.links = dx < 0; } }
      const y = Math.round(b.y + (winter ? 0 : Math.sin(this.t * 1.8 + b.k) * 1.2)), x = Math.round(b.x); leg(b.y / F, () => { g.fillStyle = winter ? '#1a203040' : '#c4f4fa90'; g.fillRect(x - 12, Math.round(b.y) + 8, 24, 2); if (!winter) g.fillRect(x - 9, Math.round(b.y) + 11, 18, 1); g.drawImage(Bi.bootbild(farbe, winter, b.links, bild), x - 13, y - 18); });
    }
    this.segler = this.segler.filter((q) => q.t < 9);
    for (const q of this.segler) { q.t += dt; q.x += q.vx * dt; const a = Math.min(1, q.t / 2, (9 - q.t) / 2), y = Math.round(q.y + Math.sin(this.t * 1.5) * 1.5), x = Math.round(q.x); leg(q.y / F, () => { g.globalAlpha = Math.max(0, a); g.fillStyle = '#c4f4fa90'; g.fillRect(x - 21, y + 12, 42, 2); g.fillRect(x - (q.vx > 0 ? 34 : -20), y + 15, 14, 1); g.drawImage(Bi.schiffbild(farbe, q.vx < 0, bild), x - 23, y - 29); g.globalAlpha = 1; }); }
    if (!winter) for (const q of this.vieh) { // Vieh grast, im Winter steht es im Stall
      if (q.ruhe > 0) { q.ruhe -= dt; if (q.ruhe <= 0) for (let i = 0; i < 12; i++) { const x = q.hof.x - 2 + ((Math.random() * 6) | 0), y = q.hof.y - 1 + ((Math.random() * 6) | 0), k = y * B + x; if (x > 0 && y > 0 && x < B && y < B && s.karte.boden[k] === GRAS && (!s.karte.natur[k] || s.karte.natur[k] === BLUME) && !s.hausAuf(x, y) && !s.inBurg(x, y) && s.mein(x, y)) { q.zx = x * F + 8; q.zy = y * F + 12; break; } } }
      else { const dx = q.zx - q.x, dy = q.zy - q.y, l = Math.hypot(dx, dy); if (l < 1) q.ruhe = 2 + Math.random() * 6; else { q.x += (dx / l) * dt * 9; q.y += (dy / l) * dt * 9; q.links = dx < 0; q.ph += dt * 5; } }
      const steht = q.ruhe > 0, b = Bi.viehbild(q.art, steht ? (Math.sin(this.t * 0.7 + q.ph * 2) > 0 ? 2 : 0) : Math.floor(q.ph) % 2, q.links); leg(q.y / F, () => { this.schatten(g, q.x, q.y, b.width * 0.35); g.drawImage(b, Math.round(q.x) - (b.width >> 1), Math.round(q.y) - b.height + 1); });
    }
    // Funde und Grenzsteine
    for (const p of rand1) { const im = hindernis(s, p); if (im) { const b = huerdenbild(im.q.id), x = (p % REIHE) * CP + CP / 2, y = ((p / REIHE) | 0) * CP + CP / 2 - 14; leg(y / F, () => g.drawImage(b, x - 40, y - 42)); } }
    for (const p of rand1) { const f = s.karte.fund[p], x = (p % REIHE) * CP + CP / 2, y = ((p / REIHE) | 0) * CP + CP / 2; if (f === 1) leg(y / F, () => g.drawImage(Bi.truhe(), x - 8, y - 12)); if (f === 2) leg(y / F, () => { g.drawImage(Bi.dorfbild(winter), x - 34, y - 36); g.drawImage(Bi.dorfbild(winter), x + 2, y - 30); }); if (f === 3) leg(y / F, () => { g.drawImage(Bi.zelt(), x - 26, y - 20); g.drawImage(Bi.zelt(), x + 2, y - 14); }); }
    for (const p of z.land) { const X = (p % REIHE) * CP, Y = ((p / REIHE) | 0) * CP; for (const [n, ux, uy, lx, ly] of [[p - REIHE, 0, 0, 1, 0], [p + REIHE, 0, 1, 1, 0], [p - 1, 0, 0, 0, 1], [p + 1, 1, 0, 0, 1]] as const) { if (meins.has(n)) continue; for (let i = 0; i <= 4; i++) { const gx = X + ux * CP + lx * i * 40, gy = Y + uy * CP + ly * i * 40, k = Math.floor(Math.max(0, Math.min(B * F - 1, gy - 1)) / F) * B + Math.floor(Math.max(0, Math.min(B * F - 1, gx - 1)) / F); if (s.karte.boden[k]! > FLACH) leg((gy - 1) / F, () => g.drawImage(Bi.grenzbild(farbe, winter), gx - 4, gy - 12)); } } }
    reihen.forEach((r, i) => { if (ay + i <= ey) baumreihe(ay + i); for (const f of r) f(); });
    // Rauch
    for (const h of z.haeuser) if (z.kaputt[h.id] && Math.random() < dt * 2.5) this.funken.push({ x: h.x * F + 8 + Math.random() * 16, y: h.y * F + 6, vx: 4, vy: -11, t: 2, f: Math.random() < 0.5 ? '#4a4250' : '#7a7282', schwer: false });
    for (const h of z.haeuser) { const q = Math.random(); if (q > dt * 3 || (s.last.get(h.id) ?? 1) <= 0.05) continue; const o = hausstellen(h.typ, farbe, wuchs(h.st), variante(h.typ, h.id))?.rauch; if (!o?.length) continue; const viel = QUALM.has(h.typ); if (!viel && q > dt * 1.2) continue; const [x, u] = o[(Math.random() * o.length) | 0]!; this.funken.push({ x: h.x * F - 1 + x, y: (h.y + 2) * F + 1 - u, vx: 3 + Math.random() * 3, vy: -9, t: 1.8, f: viel ? '#8a8096' : h.typ === 'badehaus' ? '#ffffff' : '#e8e4ec', schwer: false }); }
    for (const f of this.funken) { f.t -= dt; f.x += f.vx * dt; f.y += f.vy * dt; if (f.schwer) f.vy += 170 * dt; g.fillStyle = f.f; const q = f.schwer ? 1 + (f.t > 0.4 ? 1 : 0) : f.t > 1.2 ? 2 : f.t > 0.5 ? 3 : 2; g.globalAlpha = f.schwer ? 1 : Math.min(0.75, f.t); g.fillRect(Math.round(f.x), Math.round(f.y), q, q); } g.globalAlpha = 1; this.funken = this.funken.filter((f) => f.t > 0);
    const finster = s.dunkel() ? 0.72 : this.nachtAn ? nacht(z.zeit) : 0; if (!winter && !['duenen', 'feuer'].includes(insel) && zeit < 2 && !s.regen() && finster < 0.3) for (let i = 0; i < 14; i++) { // Schmetterlinge flattern über eigenem Land
      const p = z.land[i % z.land.length]!, x = (p % REIHE) * CP + 20 + zufall(i, 3, 5) * 120 + Math.sin(this.t * 0.5 + i) * 18, y = ((p / REIHE) | 0) * CP + 20 + zufall(i, 4, 5) * 120 + Math.sin(this.t * 0.8 + i * 2) * 12; g.fillStyle = ['#fff6da', '#ffd048', '#ff9fc4', '#9fd0ff'][i % 4]!; const o = Math.floor(this.t * 9 + i) % 2; g.fillRect(Math.round(x) - 1 - o, Math.round(y), 1 + o, 2); g.fillRect(Math.round(x) + 1, Math.round(y), 1 + o, 2); g.fillStyle = '#2a1b26'; g.fillRect(Math.round(x), Math.round(y), 1, 2);
    }
    // Vogelschwarm mit Schatten am Boden
    this.schwarmUhr -= dt; if (this.schwarmUhr < 0 && !this.schwarm && !finster) { const l = Math.random() < 0.5; this.schwarm = { x: l ? x0 - 40 : x0 + lb + 40, y: y0 + lh * (0.2 + Math.random() * 0.6), vx: l ? 46 : -46, vy: (Math.random() - 0.5) * 14, n: 3 + ((Math.random() * 5) | 0) }; }
    const sw = this.schwarm; if (sw) { sw.x += sw.vx * dt; sw.y += sw.vy * dt; if (sw.x < x0 - 90 || sw.x > x0 + lb + 90) { this.schwarm = null; this.schwarmUhr = 14 + Math.random() * 22; } const r = sw.vx > 0 ? -1 : 1; for (let i = 0; i < sw.n; i++) { const x = Math.round(sw.x + r * Math.ceil(i / 2) * 11), y = Math.round(sw.y + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 8), o = Math.floor(this.t * 6 + i * 0.7) % 3; g.fillStyle = '#1a203038'; g.fillRect(x - 3, y + 34, 7, 2); g.fillStyle = '#2a1b26'; g.fillRect(x - 5, y - 1 + (o === 0 ? -2 : o === 2 ? 1 : 0), 4, 3); g.fillRect(x + 2, y - 1 + (o === 0 ? -2 : o === 2 ? 1 : 0), 4, 3); g.fillRect(x - 2, y - 1, 5, 4); g.fillStyle = '#ffffff'; g.fillRect(x - 4, y + (o === 0 ? -2 : o === 2 ? 1 : 0), 3, 1); g.fillRect(x + 2, y + (o === 0 ? -2 : o === 2 ? 1 : 0), 3, 1); g.fillRect(x - 1, y, 3, 2); } }
    // Kaufbares Land liegt im Schatten, der Rest unter Wolken
    for (let q = qa - 1; q <= qe + 1; q++) for (let p = pa - 1; p <= pe + 1; p++) {
      const n = q * REIHE + p; if (drinnen(p, q) && meins.has(n)) continue;
      if (drinnen(p, q) && rand1.has(n)) { g.fillStyle = this.land === n ? '#1c285030' : '#1c285078'; g.fillRect(p * CP, q * CP, CP, CP); if (this.land === n) { g.strokeStyle = '#fff2a8'; g.setLineDash([6, 4]); g.lineDashOffset = -this.t * 12; g.strokeRect(p * CP + 2.5, q * CP + 2.5, CP - 5, CP - 5); g.setLineDash([]); } }
      else if (!klar(p, q)) { const r = Math.floor(this.t * 4) % CP; if (p < pa || p > pe || q < qa || q > qe) continue; g.drawImage(this.dunst, 0, 0, CP - r, CP, p * CP + r, q * CP, CP - r, CP); if (r) g.drawImage(this.dunst, CP - r, 0, r, CP, p * CP, q * CP, r, CP); }
    }
    // Der Rand der Wolkendecke franst weich aus
    for (let q = qa - 1; q <= qe + 1; q++) for (let p = pa - 1; p <= pe + 1; p++) if (klar(p, q)) for (const [u0, v0, ux, uy, lx, ly] of [[0, -1, 0, 0, 1, 0], [0, 1, 0, 1, 1, 0], [-1, 0, 0, 0, 0, 1], [1, 0, 1, 0, 0, 1]] as const) {
      if (klar(p + u0, q + v0)) continue;
      for (let i = 0; i < 12; i++) { const r = 6 + zufall(p + 20, i, q * 4 + u0 + v0 * 2 + 90) * 8 + Math.sin(this.t + i) * 1.5, u = (p + ux) * CP + lx * (i * 14 + 3), w = (q + uy) * CP + ly * (i * 14 + 3); if (u < x0 - 18 || w < y0 - 18 || u > x0 + lb + 18 || w > y0 + lh + 18) continue; g.fillStyle = i % 3 ? '#7887b0' : '#8fa0c4'; g.beginPath(); g.ellipse(Math.round(u), Math.round(w), Math.round(r), Math.round(r * 0.8), 0, 0, 7); g.fill(); }
    }
    if (finster) this.nachts(g, finster, x0, y0, lb, lh, zeit); this.stimmung(g, z.feld ? prov(this.x / F, this.y / F) : insel, dt, x0, y0, lb, lh, bebt, s.beben() === 2);
    if (winter && opt.wetter) { g.fillStyle = '#ffffff'; for (let i = 0; i < 90; i++) { const q = zufall(i, 1, 90), w = zufall(i, 2, 90), u = ((q * 997 + this.t * (6 + q * 8) + Math.sin(this.t + i) * 5) % lb + lb) % lb, y = (w * 991 + this.t * (18 + w * 16)) % lh; g.fillRect(x0 + (u | 0), y0 + (y | 0), i % 4 ? 1 : 2, i % 4 ? 1 : 2); } }
    this.nass += ((s.regen() && opt.wetter ? 1 : 0) - this.nass) * Math.min(1, dt * 0.8); if (this.nass > 0.03) { // Regen zieht langsam auf und ab
      g.globalAlpha = this.nass; g.fillStyle = '#28407030'; g.fillRect(x0, y0, lb, lh); g.fillStyle = '#d4ecff'; const n = Math.round((lb * lh) / 900);
      for (let i = 0; i < n; i++) { const q = zufall(i, 5, 90), w = zufall(i, 6, 90), f = 190 + w * 90, y = (w * 991 + this.t * f) % (lh + 20), x = (((q * 997 - this.t * f * 0.25) % lb) + lb) % lb; g.globalAlpha = this.nass * (0.35 + q * 0.4); g.fillRect(x0 + (x | 0), y0 + (y | 0) - 10, 1, 4); g.fillRect(x0 + (x | 0) - 1, y0 + (y | 0) - 6, 1, 3); if (i % 3 === 0) { const t = (this.t * 2.5 + q * 7) % 1, r = Math.round(t * 3), u = Math.floor(zufall(i, Math.floor(this.t * 2.5 + q * 7), 91) * lb), v = Math.floor(zufall(i, Math.floor(this.t * 2.5 + q * 7), 92) * lh); g.fillRect(x0 + u - r, y0 + v, 1, 1); g.fillRect(x0 + u + r, y0 + v, 1, 1); } } g.globalAlpha = 1;
    }
    if (z.zeit < z.segenBis) { g.fillStyle = '#ffe07a18'; g.fillRect(x0, y0, lb, lh); if (Math.random() < dt * 30) this.funken.push({ x: x0 + Math.random() * lb, y: y0 + Math.random() * lh, vx: 0, vy: -14, t: 1, f: '#a8f4ff', schwer: false }); }
    maleRabea(g, s, this.t); maleWesen(g, s, this.t, this.treffer -= dt); maleKoenig(g, s, this.t, x0, y0, lb, lh); maleUnheil(g, s, this.t, x0, y0, lb, lh);
    // Bauvorschau
    if (this.bau) { // der beste freie Platz ist umrandet
      const k = this.bau + z.haeuser.length + '.' + z.land.length; if (this.platz.k !== k) this.platz = { k, o: s.besterPlatz(this.bau) }; const o = this.platz.o;
      if (o) { g.fillStyle = '#ffe07a40'; g.fillRect(o.x * F, o.y * F, 32, 32); g.strokeStyle = '#ffe07a'; g.setLineDash([5, 3]); g.lineDashOffset = -this.t * 10; g.strokeRect(o.x * F + 0.5, o.y * F + 0.5, 31, 31); g.setLineDash([]); }
    }
    if (this.bau && (this.fest || this.maus.da)) {
      const m = this.welt(this.maus.x, this.maus.y), bx = this.fest?.x ?? Math.floor(m.x / F - 0.5), by = this.fest?.y ?? Math.floor(m.y / F - 0.5), nein = s.baubar(this.bau, bx, by), b = Bi.hausbild(this.bau, farbe, winter, 0, wuchs(s.startStufe(this.bau)), variante(this.bau, s.z.nr + 1)); g.globalAlpha = 0.8; g.drawImage(b, bx * F - 1, (by + 2) * F + 1 - b.height); g.globalAlpha = 1; g.fillStyle = nein ? '#ff3a3a50' : '#7cff6a40'; g.fillRect(bx * F, by * F, 32, 32); g.strokeStyle = nein ? '#ff6a5a' : '#d8ffb0'; g.strokeRect(bx * F + 0.5, by * F + 0.5, 31, 31);
      if (this.bau === 'traeger') { g.strokeStyle = '#fff2a8'; g.setLineDash([4, 3]); g.beginPath(); g.ellipse((bx + 1) * F, (by + 1) * F, traegerWeit(s.z) * F, traegerWeit(s.z) * F, 0, 0, 7); g.stroke(); g.setLineDash([]); }
    }
    this.schreibe(dt, kauf, d); if ((this.takt ^= 1) || this.halb) this.bevorrate(zeit, pa, pe, qa, qe, klar);
  }
  /** Legt die Nacht als dunkle Folie über das Bild, Lichter brennen Löcher hinein */
  private nachts(g: CanvasRenderingContext2D, k: number, x0: number, y0: number, lb: number, lh: number, zeit: Zeit): void {
    const s = this.s, volksfarbe = STAEMME[s.z.stamm]!.farbe, c = this.dunkel, d = c.getContext('2d')!, wo = x0 + '.' + y0 + '.' + lb + '.' + lh, alt = wo === this.folieWo && this.t - this.folieAb < 0.03 && this.t > this.folieAb; if (!alt) { this.folieWo = wo; this.folieAb = this.t; } if (c.width !== lb || c.height !== lh) { c.width = lb; c.height = lh; }
    const mix = (a: number, b: number, t: number): number => Math.round(a + (b - a) * t), tief = zeit === 3 ? [84, 100, 168] : [66, 78, 146], abend = [255, 190, 150], q = k < 0.4 ? k / 0.4 : (k - 0.4) / 0.6, f = k < 0.4 ? [mix(255, abend[0]!, q), mix(255, abend[1]!, q), mix(255, abend[2]!, q)] : [mix(abend[0]!, tief[0]!, q), mix(abend[1]!, tief[1]!, q), mix(abend[2]!, tief[2]!, q)];
    if (!alt) { d.setTransform(1, 0, 0, 1, 0, 0); d.globalCompositeOperation = 'source-over'; d.globalAlpha = 1; d.fillStyle = `rgb(${f.join()})`; d.fillRect(0, 0, lb, lh); d.globalCompositeOperation = 'lighter'; }
    const an = Math.max(0, (k - 0.35) / 0.65), licht = (x: number, y: number, r: number, farbe: string, hell = 1): void => { if (x < x0 - r || y < y0 - r || x > x0 + lb + r || y > y0 + lh + r) return; d.globalAlpha = Math.min(1, an * hell * (0.93 + Math.sin(this.t * 5 + x) * 0.07)); d.drawImage(Bi.schein(r, farbe), Math.round(x - x0 - r), Math.round(y - y0 - r)); };
    if (an && !alt) {
      for (const h of s.z.haeuser) { const w = wuchs(h.st), [lx, lu] = hausstellen(h.typ, volksfarbe, w, variante(h.typ, h.id))?.licht ?? MITTE, x = h.x * F - 1 + lx, y = (h.y + 2) * F + 1 - lu; if (h.typ === 'steinkreis') licht(x, y, 34, '#5fd4f0'); else if (h.typ === 'leuchtturm') licht(x, y, 54, '#ffe9a0'); else if (h.typ === 'kristallhuette' || h.typ === 'runenschmiede') licht(x, y, 34, '#b07aff'); else if (QUALM.has(h.typ) || h.typ === 'ziegelei') licht(x, y, 36, '#ff9a4a'); else licht(x, y, 24 + w * 3, '#ffc46a', h.typ === 'haus' || h.typ === 'backhaus' ? 1 : 0.8); if (w >= 2) licht(x, y - 15 - (w > 3 ? 8 : 0), 18, '#ffc46a', 0.8); }
      if (s.z.insel === 'grotte' || s.z.insel === 'feuer' || s.z.feld) { // Kristalle und Lava leuchten von selbst
        const mein = new Set(s.z.land); for (let y = Math.max(0, Math.floor(y0 / F) - 1); y < Math.min(B, (y0 + lh) / F + 1); y++) for (let x = Math.max(0, Math.floor(x0 / F) - 1); x < Math.min(B, (x0 + lb) / F + 1); x++) { const lava = s.gegend('feuer', x, y); if (!lava && !s.gegend('grotte', x, y)) continue; const i = y * B + x, n = s.karte.natur[i]!, p = stueckVon(x, y); if (zufall(x, y, 33) > (lava ? 0.25 : 0.7) || !(mein.has(p) || s.kaufbar(p))) continue; if (lava ? s.karte.boden[i]! <= FLACH : n && n !== BLUME && !s.hausAuf(x, y) && !s.leerBis(x, y)) licht(x * F + 8, y * F + 4, lava ? 30 : 17, lava ? '#ff8a3a' : n === EICHE ? '#a87af0' : n === TANNE ? '#4fd0e0' : '#e080d0', 0.75); }
      }
      for (const [x, y, r, f] of festlichter(s)) licht(x, y, r, f);
      for (const [x, y] of schutzlichter(s)) licht(x, y, 26, '#ff9a4a');
      for (const [x, y] of zierlichter(s)) licht(x, y, 40, '#ffd070');
      licht(45 * F, 44 * F, 58, '#ffc46a'); licht(45 * F, 46 * F, 26, '#ffc46a', 0.7); if (s.z.mal >= s.malStufen()) licht(48 * F, 45 * F - 6, 46 + Math.min(12, s.z.feuer) * 6, '#ffe08a'); for (const q of this.segler) licht(q.x, q.y, 34, '#ffc46a', Math.min(1, q.t / 2, (9 - q.t) / 2));
      this.leute.forEach((p, i) => { if (i % 2 && !(p.ruhe > 0 && !p.stufe)) licht(p.x, p.y - 7, 13, '#ffb85a', 0.8); }); for (const b of this.boote) licht(b.x, b.y - 2, 20, '#ffc46a', 0.9); if (s.z.hirsch) licht(s.z.hirsch.x * F + 8, s.z.hirsch.y * F + 6, 30, '#ffe27a');
    }
    g.globalCompositeOperation = 'multiply'; g.drawImage(c, x0, y0);
    if (an) { g.globalCompositeOperation = 'lighter'; const b = Bi.schein(20, '#ff9a3c'); for (const h of s.z.haeuser) { const [lx, lu] = hausstellen(h.typ, volksfarbe, wuchs(h.st), variante(h.typ, h.id))?.licht ?? MITTE, x = h.x * F - 21 + lx, y = (h.y + 2) * F - 19 - lu; if (h.typ === 'steinkreis' || x < x0 - 40 || y < y0 - 40 || x > x0 + lb || y > y0 + lh) continue; g.globalAlpha = an * (0.24 + Math.sin(this.t * 4 + h.id * 2) * 0.03); g.drawImage(b, x, y); } }
    g.globalCompositeOperation = 'source-over';
    if (an && zeit < 2 && !s.regen()) for (let i = 0; i < 40; i++) { // Glühwürmchen
      const p = s.z.land[i % s.z.land.length]!, h = Math.sin(this.t * 1.7 + i * 2.3); if (h < 0) continue; const x = (p % REIHE) * CP + zufall(i, 7, 5) * CP + Math.sin(this.t * 0.4 + i) * 14, y = ((p / REIHE) | 0) * CP + zufall(i, 8, 5) * CP + Math.cos(this.t * 0.55 + i * 3) * 10;
      g.globalAlpha = h * an * 0.35; g.fillStyle = '#c8ff6a'; g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3); g.globalAlpha = h * an; g.fillStyle = '#f4ffb0'; g.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
    g.globalAlpha = 1;
  }
  private schnee = new Map<HTMLCanvasElement, HTMLCanvasElement>();
  /** Gewächse fremder Inseln, im Winter mit Schnee obenauf */
  private fremd(insel: string, n: number, art: number, winter: boolean): HTMLCanvasElement | null {
    const b = insel ? gewaechs(insel, n, art) : null; if (!b || !winter) return b; let c = this.schnee.get(b); if (c) return c;
    c = Bi.leinwand(b.width, b.height); const g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(b, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data;
    for (let x = 0; x < c.width; x++) for (let y = 0; y < c.height * 0.7; y++) if (d[(y * c.width + x) * 4 + 3]! > 100) { g.fillStyle = '#ffffff'; g.fillRect(x, y + 1, 1, 3 + (zufall(x, art) * 3 | 0)); g.fillStyle = '#c9dbec'; g.fillRect(x, y + 4 + (zufall(x, art) * 3 | 0), 1, 1); break; }
    this.schnee.set(b, c); return c;
  }
  private wehe: { x: number; y: number; vx: number; vy: number; t: number; f: string; b: number; h: number }[] = [];
  /** Was auf fremden Inseln durch die Luft zieht: Blütenblätter, Nebel, Sand, Glut, Nordlicht */
  private stimmung(g: CanvasRenderingContext2D, insel: string, dt: number, x0: number, y0: number, lb: number, lh: number, bebt: boolean, glut: boolean): void {
    const A: Record<string, [number, string[], number, number, number, number]> = { bluete: [9, ['#ffc4dc', '#ffe4ef', '#ff9fc4'], 16, 12, 2, 1], wald: [3, ['#c8ff8a', '#f4ffb0'], 3, -4, 1, 1], duenen: [16, ['#ffeab8', '#f0c878'], 95, 5, 5, 1], feuer: [bebt || glut ? 50 : 12, ['#ff942e', '#ffd048', '#ff641f'], 5, -22, 1, 1], grotte: [7, ['#a8fff0', '#d9b0ff', '#ffffff'], 1, -7, 1, 1], herz: [9, ['#fff2a8', '#ffd048', '#ffffff'], 4, -8, 1, 1] }, a = A[insel];
    if (a && Math.random() < dt * a[0] * (lb * lh) / 130000 && this.wehe.length < 160) this.wehe.push({ x: x0 + (Math.random() * 1.3 - 0.3) * lb, y: y0 + Math.random() * lh, vx: a[2] * (0.6 + Math.random() * 0.8), vy: a[3] * (0.6 + Math.random() * 0.8), t: 4 + Math.random() * 3, f: a[1][(Math.random() * a[1].length) | 0]!, b: a[4], h: a[5] });
    if (!a) this.wehe = []; for (const q of this.wehe) { q.t -= dt; q.x += q.vx * dt; q.y += q.vy * dt; g.globalAlpha = Math.min(1, q.t) * (insel === 'duenen' ? 0.6 : 0.95); g.fillStyle = q.f; g.fillRect(Math.round(q.x + Math.sin(this.t * 2 + q.y * 0.1) * 2), Math.round(q.y), q.b, q.h); } g.globalAlpha = 1; this.wehe = this.wehe.filter((q) => q.t > 0);
    if (insel === 'moor') for (let i = 0; i < 16; i++) { const w = CP * 9, r = 34 + zufall(i, 1, 44) * 44, x = ((zufall(i, 2, 44) * w + this.t * (3 + zufall(i, 3, 44) * 5)) % (lb + r * 4)) + x0 - r * 2, y = y0 + zufall(i, 4, 44) * lh; g.fillStyle = '#e4ecd80f'; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(Math.round(x), Math.round(y + Math.sin(this.t * 0.4 + i) * 3), r - k * 8, (r - k * 8) * 0.32, 0, 0, 7); g.fill(); } }
    if (insel === 'nord' && this.nachtAn) { const k = nacht(this.s.z.zeit); if (k > 0.4) for (let x = 0; x < lb; x += 3) { const q = Math.sin(x * 0.018 + this.t * 0.25) * 12 + Math.sin(x * 0.041 - this.t * 0.4) * 7, h = 40 + Math.sin(x * 0.06 + this.t) * 14; g.globalAlpha = k * 0.13; g.fillStyle = '#7fffc4'; g.fillRect(x0 + x, y0 + 16 + q, 3, h); g.fillStyle = '#b08aff'; g.fillRect(x0 + x, y0 + q, 3, h * 0.6); } g.globalAlpha = 1; }
    if (bebt) { g.fillStyle = '#ff40201c'; g.fillRect(x0, y0, lb, lh); } else if (glut) { g.fillStyle = '#ffb04012'; g.fillRect(x0, y0, lb, lh); }
  }
  private nass = 0;
  /** Fährt gerade ein Boot im Bild? */
  bootNah(): boolean { return this.boote.some((b) => Math.abs(b.x - this.x) < 220 && Math.abs(b.y - this.y) < 130); }
  private schatten(g: CanvasRenderingContext2D, x: number, y: number, r: number): void { g.fillStyle = '#1a203040'; x = Math.round(x); y = Math.round(y); r = Math.round(r); g.fillRect(x - r + 1, y - 2, r * 2 - 1, 4); g.fillRect(x - r, y - 1, r * 2 + 1, 2); }
  private beschrieben = true; // steht noch etwas auf der Schriftebene?
  private text(t: string, x: number, y: number, f: string, gr: number): void { t = sage(t); const g = this.go; this.beschrieben = true; g.font = `${gr}px Pixel, monospace`; g.lineWidth = Math.max(3, gr * 0.22); g.strokeStyle = '#2a1b26'; g.lineJoin = 'round'; g.strokeText(t, x, y); g.fillStyle = f; g.fillText(t, x, y); }
  /** Schrift in voller Auflösung über dem Pixelbild */
  private schreibe(dt: number, rand1: Set<number>, d: number): void {
    const g = this.go, s = this.s, gr = Math.round(20 * d); this.zeigePfeil(d);
    // Stehen nur Schilder da und ruht die Karte, reicht viermal je Sekunde
    const wo = Math.round(this.x) + '.' + Math.round(this.y) + '.' + this.zoom + '.' + this.land + '.' + this.schau + !!s.z.kampf + rand1.size + '.' + s.z.land.length, still = !this.schrift.length && !this.bau && wo === this.schildWo && this.t - this.schildAb < 0.25; if (still) { this.erzaehle(dt, d); return; } this.schildWo = wo; this.schildAb = this.schrift.length || this.bau ? -9 : this.t;
    if (this.beschrieben) { g.clearRect(0, 0, this.o.width, this.o.height); this.beschrieben = false; } g.imageSmoothingEnabled = false; g.textBaseline = 'middle';
    if (!this.schau && !s.z.kampf) for (const p of rand1) {
      const m = this.schirm((p % REIHE) * CP + CP / 2, ((p / REIHE) | 0) * CP + CP / 2 + (s.karte.fund[p] ? 38 : hindernis(s, p) ? 34 : 10)); { const ol = this.schirm((p % REIHE) * CP, ((p / REIHE) | 0) * CP), l = CP * this.zoom, rx = gr * 3.6, ry = gr * 3.4, kl = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v)); m.x = kl(kl(m.x, rx, this.o.width - rx), ol.x + rx, ol.x + l - rx); m.y = kl(kl(m.y, ry, this.o.height - ry), ol.y + ry, ol.y + l - ry); } if (m.x < -150 || m.y < -90 || m.x > this.o.width + 150 || m.y > this.o.height + 90) continue;
      const nah = this.land === p, im = hindernis(s, p), zu = im && im.hat < im.braucht ? im : null, alle = zu ? [] : Object.entries(s.landPreis(p)) as [Ware, number][], kann = alle.every(([w, n]) => s.z.w[w] >= n), pr = nah || s.z.land.length < 4 ? alle : [], zg = 16 * Math.max(1, Math.round(2 * d)), h = gr * 1.7, hh = pr.length * h + gr * (pr.length ? 1.9 : zu ? 4.9 : 1.7), br = zu ? gr * 4.6 : gr * 3.5; let y = m.y - hh / 2 + gr * 0.9; g.globalAlpha = nah ? 1 : 0.86;
      g.fillStyle = '#2a1b26'; g.fillRect(m.x - br, y - gr * 1.1, br * 2, hh + gr * 0.4); g.fillStyle = nah ? '#6a4a5c' : '#4a3548'; g.fillRect(m.x - br + 3 * d, y - gr * 1.1 + 3 * d, br * 2 - 6 * d, hh + gr * 0.4 - 6 * d); g.globalAlpha = 1;
      g.textAlign = 'center'; this.text(zu ? zu.q.name : s.karte.fund[p] === 3 ? 'Bewacht!' : s.karte.fund[p] === 2 ? 'Dorf' : 'Neues Land', m.x, y, zu || s.karte.fund[p] === 3 ? '#ff9a8a' : pr.length || !kann ? '#ffe9a8' : '#c8ff9a', gr); y += h * 1.05; g.textAlign = 'left';
      if (zu) { g.textAlign = 'center'; this.text(zu.q.wer, m.x, y, '#ffe9a8', gr); this.text(zu.q.haus ? `Stufe ${zu.hat} von ${zu.braucht}` : `Ausbau ${zu.hat} von ${zu.braucht}`, m.x, y + h * 0.95, '#ffe9a8', gr); g.textAlign = 'left'; }
      for (const [w, n] of pr) { g.drawImage(Bi.zeichen(w), Math.round(m.x - gr * 3), Math.round(y - zg / 2), zg, zg); this.text(kurz(n), m.x - gr * 1.2, y, s.z.w[w] >= n ? '#c8ff9a' : '#ff9a8a', gr); y += h; }
    }
    if (s.z.feld) for (let p = 0; p < 9; p++) if (p !== HEIMAT && (s.frei(p) || s.angreifbar(p))) { const o = festung(p), m = this.schirm(o.x * F, (o.y + 1) * F - 112), q = PROVINZEN[p]!, frei = s.frei(p); if (m.x < -200 || m.y < -40 || m.x > this.o.width + 200 || m.y > this.o.height + 40) continue; g.textAlign = 'center'; this.text(q.burg, m.x, m.y, frei ? '#c8ff9a' : '#ffe9a8', gr * 1.2); if (!frei) this.text(s.z.feld.krieg?.p === p ? 'Wird belagert' : s.bestanden(p) ? 'Bereit zum Angriff' : `Prüfung: ${Math.min(q.ziel, q.wert(s))} von ${q.ziel}`, m.x, m.y + gr * 1.2, s.bestanden(p) ? '#ffd048' : '#d8ccff', gr); }
    if (this.bau && (this.fest || this.maus.da)) { const m = this.welt(this.maus.x, this.maus.y), bx = this.fest?.x ?? Math.floor(m.x / F - 0.5), by = this.fest?.y ?? Math.floor(m.y / F - 0.5), nein = s.baubar(this.bau, bx, by), q = this.schirm((bx + 1) * F, by * F - 16); g.textAlign = 'center'; const k = s.lage(this.bau, bx, by) * (1 + s.traegerBei(bx, by)); this.text(nein ?? (DEF[this.bau].raus ? `${Math.round(k * 100)} %` : 'Hier bauen'), q.x, q.y, nein ? '#ff9a8a' : k >= 1.2 ? '#c8ff9a' : k >= 0.8 ? '#fff2a8' : '#ffc07a', gr * 1.25); }
    g.textAlign = 'left';
    for (const q of this.schrift) { q.t += dt; const m = this.schirm(q.x, q.y - q.t * 22), gg = gr * (q.gross ? 1.6 : 1.1) * (q.t < 0.1 ? 0.7 + q.t * 4 : 1); g.globalAlpha = Math.min(1, (q.gross ? 2.2 : 1.1) - q.t) ; if (g.globalAlpha <= 0) continue; g.font = `${gg}px Pixel, monospace`; const b = g.measureText(q.text).width + (q.bild ? gg * 1.3 : 0); this.text(q.text, m.x - b / 2, m.y, q.f, gg); if (q.bild) { const e = q.bild.width * Math.max(1, Math.round((gg * 1.25) / q.bild.width)); g.drawImage(q.bild, Math.round(m.x + b / 2 - gg * 1.1), Math.round(m.y - e / 2), e, e); } }
    g.globalAlpha = 1; this.schrift = this.schrift.filter((q) => q.t < (q.gross ? 2.2 : 1.1));
    if (this.beschrieben !== this.sichtbar) { this.sichtbar = this.beschrieben; this.o.style.visibility = this.beschrieben ? '' : 'hidden'; } this.erzaehle(dt, d); // eine leere Ebene kostet sonst trotzdem
  }
  private sichtbar = true;
  /** Hüpfender Pfeil als eigenes kleines Bild; liegt das Ziel außerhalb, wartet er am Rand */
  private zeigePfeil(d: number): void {
    const c = this.pfeilbild, e = Math.max(2, Math.round(3 * d)); let wo = 'none';
    if (this.pfeil) {
      if (c.width !== 14 * e) { c.width = 14 * e; c.height = 15 * e; c.style.width = c.width / d + 'px'; c.style.height = c.height / d + 'px'; const g = c.getContext('2d')!, x = 7 * e, y = 14 * e; for (const [f, r] of [['#2a1b26', 1], ['#ffd048', 0]] as const) { g.fillStyle = f; g.fillRect(x - (2 + r) * e, y - (13 + r) * e, (4 + 2 * r) * e, (7 + r) * e); for (let i = 0; i < 6; i++) g.fillRect(x - (6 - i + r) * e, y - (6 - i + r) * e, (12 - 2 * i + 2 * r) * e, (1 + 2 * r) * e); } g.fillStyle = '#fff2a8'; g.fillRect(x - 2 * e, y - 13 * e, e, 7 * e); }
      const m = this.schirm(this.pfeil[0] * F, this.pfeil[1] * F), x = Math.round(Math.max(20 * e, Math.min(this.o.width - 20 * e, m.x))), y = Math.round(Math.max(34 * e, Math.min(this.o.height - 14 * e, m.y)) - (4 + Math.abs(Math.sin(this.t * 4)) * 5) * e); wo = `translate(${(x - 7 * e) / d}px,${(y - 14 * e) / d}px)`;
    }
    if (wo !== this.pfeilWo) { this.pfeilWo = wo; c.style.display = wo === 'none' ? 'none' : ''; if (wo !== 'none') c.style.transform = wo; }
  }
  /** Zwischendurch zeigen Häuser, was sie schaffen */
  private erzaehle(dt: number, d: number): void {
    const s = this.s; this.uhr -= dt; if (this.uhr < 0 && s.z.haeuser.length) { this.uhr = Math.max(0.6, 1.8 / Math.sqrt(s.z.haeuser.length)); const h = s.z.haeuser[(Math.random() * s.z.haeuser.length) | 0]!, r = DEF[h.typ].raus; if (r && this.zoom >= 2 * d) { const w = WAREN.find((q) => r[q])!, n = r[w]! * s.kraft(h) * (s.last.get(h.id) ?? 1) * 2; if (n > 0.05) this.sage((h.x + 1) * F, h.y * F - 8, '+' + kurz(n), Bi.zeichen(w)); } }
  }
}
