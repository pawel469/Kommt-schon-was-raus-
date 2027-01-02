// Zeichnet die Insel von oben: Boden, Wege, Häuser, Leute, Tiere und kleine Effekte
import { hindernis } from './huerden.ts';
import { freierWeg } from './tierweg.ts';
import { huerdenbild } from './huerdenbild.ts';
import { mische } from './baustil.ts';
import { sage } from './sprache.ts';
import { festlichter, legeFeldzug, maleKoenig } from './festbild.ts';
import { HEIMAT, PROVINZEN, festung, provinzBei, stuecke } from './festland.ts';
import { legeSchutz, maleDeiche, schutzlichter } from './schutzbild.ts';
import { maleRabea, maleWesen } from './gegnerbild.ts';
import { kaputtbild, maleUnheil } from './unheilbild.ts';
import { DEF, JAHR, STAEMME, WAREN, WINTER, nacht, wuchs } from './daten.ts';
import type { Typ } from './daten.ts';
import { ADER, B, BERG, BLUME, EICHE, FELS, FLACH, GRAS, REIHE, SAND, STK, TANNE, TIEF, rausch, stueckVon, zufall } from './karte.ts';
import { traegerWeit } from './pruefungen.ts';
import type { Haus, Spiel } from './regeln.ts';
import { OHNE_WINTER, kurz } from './regeln.ts';
import { FARBEN, wahrzeichen } from './fernbilder.ts';
import { Pfuetzen, Wandel, maleNebel } from './wetterbild.ts';
import { ballen, fernrand, schattenfleck, streue, wolkendecke } from './bodenbild.ts';
import { bodenton, grund, legeFunde } from './bodenfund.ts';
import { RAND } from './bodenrand.ts';
import { ortsfest } from './eigenart.ts';
import { legeOrte, ortfelder } from './orte.ts';
import { FERN, fernbild, male, naturbild, pfahlbild, raeumeNatur, raeumeStufen } from './naturbild.ts';
import type { Fleck } from './naturbild.ts';
import { wegbild, wegenetz } from './wege.ts';
import type { Glied } from './wege.ts';
import { Alltag } from './alltag.ts';
import { legeAlltag, maleSpruch } from './alltagsbild.ts';
import { gruesse } from './dorfgruss.ts';
import { legeFreunde } from './gefaehrtenbild.ts';
import { Leben } from './leben.ts';
import { legeZierden, zierlichter } from './zierdenbild.ts';
import { stueckBei, stueckSpricht } from './vitrine.ts';
import { legeVitrine } from './vitrinenbild.ts';
import { besuchBei, besuchSpricht, besuchslichter, legeBesuch } from './besuchsbild.ts';
import { legeRuine, ruinenlicht } from './ruinenbild.ts';
import { faehrteBei, faehrteSpricht, maleFaehrten } from './faehrtenbild.ts';
import { legePuppe, maleSpuren, puppeBei, puppeSpricht } from './spurenbild.ts';
import { taut } from './eigenart-nord.ts';
import { legeTau } from './eigenart-nordbild.ts';
import { maleAdern } from './eigenart-steinbild.ts';
import { legeOrte as legeEigenart, ortswort, zeigeReichweite } from './eigenartbild.ts';
import { legeBekannte } from './bekanntenbild.ts';
import { legeHerberge } from './herbergenbild.ts';
import { gastVon } from './gast.ts';
import { dran, duckt, enge, grossdorf, matt, mattbild } from './dichte.ts';
import { SANFT } from './blende.ts';
import { arbeitet, regung } from './hausarbeit.ts';
import { TAKT, hausstellen, variante } from './hausbilder.ts';
import { landschild } from './landschild.ts';
import type { Feld } from './landschild.ts';
import * as Bi from './bilder.ts';
import { opt } from './optionen.ts';
import { tierbild } from './tierbild.ts';
import type { Zeit } from './bilder.ts';

const F = 16, CP = STK * F; // Feld in Pixeln, Landstück in Pixeln
interface Boot { x: number; y: number; k: number; w: number; links: boolean }
interface Vieh { x: number; y: number; zx: number; zy: number; ruhe: number; art: number; hof: Haus; links: boolean; ph: number }
interface Funke { x: number; y: number; vx: number; vy: number; t: number; f: string; schwer: boolean }
interface Schrift { x: number; y: number; t: number; text: string; bild?: HTMLCanvasElement; f: string; gross: boolean }
/** Was auf einem Feld wächst: X Mitte, Y Fuß in Weltpixeln; bilder merkt sich die fertigen Bilder je Zustand */
interface Pflanze { k: number; x: number; y: number; n: number; leer: boolean; X: number; Y: number; p: number; klein: 0 | 1 | 2; matt: number; gras: boolean; zeit: Zeit; insel: string; bilder: Fleck[]; /** Bilder der letzten Jahreszeit, solange der Übergang läuft */ vor?: Fleck[] | undefined; /** Wird es kleiner, größer oder rückt es beiseite, blendet das alte Bild aus */ alt?: { b: Fleck; X: number; Y: number; ab: number } | undefined }
const BODEN: Record<Zeit, { gras: string[]; tupf: string[] }> = {
  0: { gras: ['#7cc850', '#8ad45a', '#70ba48'], tupf: ['#a9e86e', '#5da63e'] }, 1: { gras: ['#6cb544', '#79c24c', '#61a63f'], tupf: ['#96d85a', '#4f9136'] },
  2: { gras: ['#a8ad48', '#b5b850', '#9a9e42'], tupf: ['#d0c860', '#8a7f36'] }, 3: { gras: ['#e6eff8', '#f1f7fc', '#dbe7f3'], tupf: ['#ffffff', '#c3d5e8'] },
};

/** Arbeit in Häppchen */
type Arbeit = Generator<void, void>;
/** Arbeitet, bis die Zeit um ist; true, wenn alles fertig ist */
const drehe = (a: Arbeit, bis = Infinity): boolean => { while (!a.next().done) if (performance.now() >= bis) return false; return true; };
/** Feste Zufallswerte je Feld, damit nicht jedes Bild sie neu würfelt: Versatz und Glitzern */
const JX = new Int8Array(B * B), JY = new Int8Array(B * B), GLITZER = new Float64Array(B * B); for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) { const k = y * B + x; JX[k] = Math.round((zufall(x, y, 81) - 0.5) * 5); JY[k] = Math.round((zufall(x, y, 82) - 0.5) * 4); GLITZER[k] = zufall(x, y, 70); }
/** Gleiche Werte wie rausch(x / tx, y / ty, saat) für ein Rechteck ganzer Pixel, die Gitterpunkte stehen schon in einer Tabelle */
function gitter(x0: number, y0: number, x1: number, y1: number, tx: number, ty: number, saat: number): (x: number, y: number) => number {
  const a0 = Math.floor(x0 / tx), b0 = Math.floor(y0 / ty), n = Math.floor(x1 / tx) - a0 + 2, m = Math.floor(y1 / ty) - b0 + 2, T = new Float64Array(n * m); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) T[j * n + i] = zufall(a0 + i, b0 + j, saat);
  const tafel = (l0: number, l1: number, w: number, c0: number): [Int32Array, Float64Array] => { const I = new Int32Array(l1 - l0 + 1), S = new Float64Array(l1 - l0 + 1); for (let i = 0; i < I.length; i++) { const x = (l0 + i) / w, c = Math.floor(x), u = x - c; I[i] = c - c0; S[i] = u * u * (3 - 2 * u); } return [I, S]; }, [Ix, Sx] = tafel(x0, x1, tx, a0), [Iy, Sy] = tafel(y0, y1, ty, b0); // nur ganze Pixel von x0 bis x1 und y0 bis y1
  return (px, py) => { const x = px - x0, y = py - y0, s = Sx[x]!, t = Sy[y]!, i = Iy[y]! * n + Ix[x]!, p = T[i]!, q = T[i + 1]!, r = T[i + n]!, w = T[i + n + 1]!; return (p + (q - p) * s) * (1 - t) + (r + (w - r) * s) * t; };
}
/** Farbe als Zahl, wie sie im Bildspeicher steht */
const farbzahl = new Map<string, number>(); const zahlVon = (f: string): number => { let n = farbzahl.get(f); if (n === undefined) { const q = parseInt(f.slice(1), 16); farbzahl.set(f, (n = (0xff000000 | ((q & 255) << 16) | (q & 0xff00) | (q >> 16)) >>> 0)); } return n; };
/** Die goldenen Marken an der Haustür, je Wuchs eine */
const QUALM = new Set<string>(['schmelze', 'stahlwerk', 'koehler']), MITTE: [number, number] = [17, 14]; // wo es dick raucht; Platz des Lichts, solange ein Haus noch kein Bild hat
const markenbilder: HTMLCanvasElement[] = []; const marken = (n: number): HTMLCanvasElement => { let c = markenbilder[n]; if (!c) { c = markenbilder[n] = Bi.leinwand(n * 5, 4); const g = c.getContext('2d')!; for (let i = 0; i < n; i++) { g.fillStyle = '#7a4a14'; g.fillRect(i * 5, 0, 5, 4); g.fillStyle = '#ffd048'; g.fillRect(1 + i * 5, 1, 3, 2); } } return c; };

export class Bildwelt {
  s: Spiel; c: HTMLCanvasElement; o: HTMLCanvasElement; zoom = 3; x = 45 * F; y = 45 * F; // Kameramitte in Weltpixeln
  bau: Typ | null = null; maus = { x: 0, y: 0, da: false }; /** Am Finger: der angetippte Bauplatz */ fest: { x: number; y: number } | null = null; wahl: Haus | null = null; ruine = false; land = -1;
  private go: CanvasRenderingContext2D; /** Das Bild selbst, ein Punkt je Weltpixel. Es hängt in der Seite, das Vergrößern macht der Browser */ private klein = Bi.leinwand(8, 8); private g = this.klein.getContext('2d', { alpha: false })!; private wo = ''; private pfeilbild = Bi.leinwand(8, 8); private pfeilWo = ''; private grund = new Map<string, HTMLCanvasElement>(); private wege = new Map<number, HTMLCanvasElement | null>();
  readonly alltag = new Alltag(); private funken: Funke[] = []; private schrift: Schrift[] = []; t = 0; burgAb = -9; private stand = ''; private uhr = 0; private wackel = new Map<number, number>(); private neu = new Map<number, number>();
  treffer = 0; /** Zeigt an allem käuflichen Land die Preise. Sonst steht nur am Stück unter der Maus ein Schild und dort, wohin der Pfeil weist */ schilder = false; /** Wo Tafeln über der Karte liegen, in Bildpunkten: Dort stehen keine Schilder */ sperren: Feld[] = [];
  schau = false; nachtAn = true; pfeil: [number, number] | null = null; private platz = { k: '', o: null as { x: number; y: number; g: number } | null }; private dunkel = Bi.leinwand(8, 8);
  private segler: { x: number; y: number; vx: number; t: number; heim: boolean }[] = [];
  private boote: Boot[] = []; private see = new Set<number>(); private vieh: Vieh[] = []; private schwarm: { x: number; y: number; vx: number; vy: number; n: number } | null = null; private schwarmUhr = 6;
  constructor(s: Spiel, c: HTMLCanvasElement, o: HTMLCanvasElement) {
    this.s = s; this.c = c; this.o = o; this.go = o.getContext('2d')!; for (const q of [this.klein, this.pfeilbild]) { q.setAttribute('aria-hidden', 'true'); q.style.cssText = 'right:auto;bottom:auto;pointer-events:none'; } c.after(this.klein); o.after(this.pfeilbild); this.merkeInsel(); // #welt fängt nur die Finger und die Maus
  }
  /** Woraus der Boden entsteht und wie das Dorf darauf steht. Bleibt es gleich, etwa vom Startmenü ins eigene Dorf, dann bleiben auch die gemalten Stücke */
  private insel = ''; private dorf = '';
  private merkeDorf(): void { const z = this.s.z; this.dorf = [z.stamm, z.feld?.frei.join('.'), z.burg, z.land.join('.'), ...z.haeuser.map((h) => h.id + h.typ + h.x + '.' + h.y), ...[...z.zier.da, ...z.besuch.da].map((q) => q.x + '.' + q.y)].join(); }
  private merkeInsel(): void { const z = this.s.z; this.insel = [z.saat, z.insel, !!z.feld, z.ruine?.x, z.ruine?.y].join(); }
  wechsle(s: Spiel): void {
    const insel = this.insel, dorf = this.dorf; this.s = s; this.merkeInsel(); this.merkeDorf(); const weg = (l: Map<unknown, HTMLCanvasElement | null>): void => { for (const q of l.values()) if (q) q.width = q.height = 0; l.clear(); }; this.halb = null; this.umbau = null; if (insel !== this.insel) weg(this.grund);
    if (insel !== this.insel || dorf !== this.dorf) { weg(this.wege); weg(this.auflagen); this.faul.clear(); this.netz = []; this.wegmarken.clear(); this.pflanzen = new Map(); this.druck = new Map(); raeumeNatur([]); }
    this.landStand = ''; this.natur = []; this.beet = new Map(); this.hain = []; this.pfosten = []; this.libellen = []; this.gewachsen = ''; this.vorratAb = ''; this.bald = 0; this.wandel.vergiss(); this.pfuetzen.stand = 0; this.flocken = 0; this.alltag.vergiss(); this.boote = []; this.vieh = []; this.stand = ''; this.funken = []; this.schrift = []; this.x = this.y = 45 * F; this.wahl = null; this.neu.clear(); this.faellt.clear(); this.waechst.clear(); this.truemmer = []; this.federn.clear(); this.wach = { p: -1, ab: -9 };
  }
  /** Sekunden, bis die Karte ihre Farben wechselt. Das Jahr ist kein Vielfaches der Jahreszeit, darum erst den Tag im Jahr bestimmen */
  bisWechsel(): number { const z = this.s.z, q = z.zeit % JAHR; return OHNE_WINTER.includes(z.insel) || this.s.winter() !== q >= WINTER ? Infinity : q < WINTER ? WINTER / 3 - (q % (WINTER / 3)) : JAHR - q; }
  zeit(): Zeit { if (OHNE_WINTER.includes(this.s.z.insel)) return this.s.z.insel === 'bluete' ? 0 : 1; const q = this.s.z.zeit % JAHR; return this.s.winter() ? 3 : (Math.min(2, Math.floor(q / (WINTER / 3))) as Zeit); }
  /** Bildschirmpunkt (CSS) → Weltpixel und umgekehrt */
  welt(px: number, py: number): { x: number; y: number } { const d = devicePixelRatio || 1; return { x: this.x + ((px - this.c.clientWidth / 2) * d) / this.zoom, y: this.y + ((py - this.c.clientHeight / 2) * d) / this.zoom }; }
  schirm(x: number, y: number): { x: number; y: number } { return { x: (Math.round(x) - this.raste(this.x)) * this.zoom + this.o.width / 2, y: (Math.round(y) - this.raste(this.y)) * this.zoom + this.o.height / 2 }; }
  /** Die Kamera steht auf ganzen Bildschirmpunkten, nicht auf ganzen Weltpixeln: So gleitet die Karte, statt zu springen */
  private raste(v: number): number { return Math.round(v * this.zoom) / this.zoom; }
  private mitte = [0, 0]; private schwebt = '';
  /** Rückt das fertige Bild um den Rest zurecht. Kostet fast nichts und darf deshalb auch zwischen zwei gemalten Bildern laufen */
  schwebe(): void { const k = this.zoom / (devicePixelRatio || 1), t = `translate(${(this.mitte[0]! - this.raste(this.x)) * k}px,${(this.mitte[1]! - this.raste(this.y)) * k}px)`; if (t !== this.schwebt) { this.schwebt = t; this.klein.style.transform = t; } }

  // ---------- Boden ----------
  /** Was gerade in Häppchen entsteht: eine Bodenkachel oder die Auflage darüber */
  private halb: { k: string; a: Arbeit } | null = null;
  private *bodenbau(px: number, py: number, zeit: Zeit, k: string): Arbeit {
    const drin = px >= 0 && py >= 0 && px < REIHE && py < REIHE;
    const c = Bi.leinwand(CP, CP), g = c.getContext('2d', { alpha: false })!, d = g.createImageData(CP, CP), bunt = new Uint32Array(d.data.buffer), ox = px * CP, oy = py * CP, R = 8, M = CP + R * 2, roh = new Uint8Array(M * M), sa = this.s.z.saat, bo = this.s.karte.boden;
    const netz = (tx: number, ty: number, n: number): ((x: number, y: number) => number) => gitter(ox - 9, oy - 9, ox + CP + 9, oy + CP + 9, tx, ty, sa + n), [[m0, a0, b0, w0], [m1, a1, b1, w1], [m2, a2, b2, w2]] = RAND, k0 = netz(m0, m0, a0), k1 = netz(m0, m0, b0), k2 = netz(m1, m1, a1), k3 = netz(m1, m1, b1), g3 = netz(m2, m2, a2), g4 = netz(m2, m2, b2), g7a = netz(14, 14, 7), g7b = netz(6, 4, 7), g7c = netz(13, 7, 7), g8 = netz(11, 11, 8), g9 = netz(6, 6, 9), g13 = netz(13, 13, 13), g14 = netz(5, 5, 14), g15 = netz(19, 19, 15), g16 = netz(7, 7, 16);
    // Verwackelte Grenzen zwischen den Bodenarten, damit nichts eckig aussieht
    const feld = (x: number, y: number): number => (x < 0 || y < 0 || x >= B || y >= B ? TIEF : bo[y * B + x]!), N = STK + 2, eins = new Int8Array(N * N).fill(-1), X0 = px * STK - 1, Y0 = py * STK - 1; // die Verwacklung reicht nie über ein Feld: Wo ringsum alles gleich ist, braucht es sie nicht
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const b = feld(X0 + x, Y0 + y); let gleich = true; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) if (feld(X0 + x + u, Y0 + y + v) !== b) gleich = false; if (gleich) eins[y * N + x] = b; }
    yield; for (let y = 0; y < M; y++) { for (let x = 0; x < M; x++) {
      const e = eins[(((y - R) >> 4) + 1) * N + ((x - R) >> 4) + 1]!; if (e >= 0) { roh[y * M + x] = e; continue; }
      const wx = ox + x - R, wy = oy + y - R, jx = wx + (k0(wx, wy) - 0.5) * w0 + (k2(wx, wy) - 0.5) * w1 + (g3(wx, wy) - 0.5) * w2, jy = wy + (k1(wx, wy) - 0.5) * w0 + (k3(wx, wy) - 0.5) * w1 + (g4(wx, wy) - 0.5) * w2;
      const tx = Math.floor(jx / F), ty = Math.floor(jy / F); roh[y * M + x] = feld(tx, ty);
    } yield; }
    // Einzelne Pixel und dünne Fetzen gehen an die Nachbarn: Es gilt, was im Umkreis überwiegt
    const a = roh.slice(), stimmen = [0, 0, 0, 0, 0]; for (let y = 1; y < M - 1; y++) { if (y % 4 === 0) yield; for (let x = 1; x < M - 1; x++) { const i = y * M + x, q = roh[i]!; if (roh[i - 1] === q && roh[i + 1] === q && roh[i - M] === q && roh[i + M] === q) continue; stimmen.fill(0); for (let v = -M; v <= M; v += M) for (let u = -1; u <= 1; u++) stimmen[roh[i + v + u]!]!++; let b = q; for (let n = 0; n < 5; n++) if (stimmen[n]! > stimmen[b]!) b = n; a[i] = b; } }
    const at = (x: number, y: number): number => a[(y + R) * M + x + R]!, fest = !!this.s.z.feld, palette = (id: string, w: boolean) => { const Fa = w ? undefined : FARBEN[id]; const Wa = Fa?.wasser ?? ['#e6fbff', '#2f78b4', '#7fd8e6', '#6fd0e2', '#56bfdc', '#3c92cc', '#3484c0']; return { winter: w, P: Fa ?? BODEN[w ? 3 : zeit], Wa, Saum: mische(Wa[4]!, Wa[5]!, 0.5), Tiefe: mische(Wa[6]!, Wa[1]!, 0.3), Sa: Fa?.sand ?? ['#c9a566', '#f2dc9c', '#e8cd88'], Be: Fa?.berg ?? ['#4c4150', '#6f6270', '#5f5362', '#7b6d78', '#e0d8c8', '#d0c7b8', '#b4aaa2', '#a0969a', '#857a86'] }; }, art = (i: number): string => (!fest ? this.s.z.insel : i === HEIMAT ? '' : PROVINZEN[i]!.id), G = grund(netz, this.s.karte, ox, oy), alle = (fest ? PROVINZEN : [0]).map((_, i) => { const q = palette(art(i) || 'heim', zeit === 3 || (fest && art(i) === 'nord')); return { ...q, T: bodenton(art(i), zeit, q, G, at) }; }); let { winter, P, Wa, Saum, Tiefe, Sa, Be, T } = alle[0]!, weit = 0;
    /** Wo auf dem Festland zwei Länder im Wasser aneinanderstoßen: Farben laufen in Stufen über, zwischen Lava und Wasser liegt erkaltetes Gestein */
    const naht = (f: string, land: number, u: number, v: number, z: number): string => {
      for (const [i, d] of [0.3, 0.7, 1.2].entries()) for (const [p, q] of [[d, 0], [-d, 0], [0, d], [0, -d]] as const) { const n = provinzBei(u + p, v + q); if (n === land) continue; const heiss = art(land) === 'feuer', N = alle[n]!; if (heiss === (art(n) === 'feuer')) return mische(f, N.winter ? '#acd6ea' : N.Wa[6]!, [0.42, 0.26, 0.12][i]!); if (!i) return z > 0.8 ? '#6a5a60' : z < 0.3 ? '#33272e' : '#463840'; return i > 1 ? f : heiss ? '#8f2c1c' : z > 0.75 ? '#e6f4f4' : mische(f, '#463840', 0.45); } return f;
    };
    for (let y = 0; y < CP; y++) { for (let x = 0; x < CP; x++) {
      let land = 0, lu = 0, lv = 0; if (fest) { const X = ox + x, Y = oy + y, u = X / F, v = Y / F; if (at(x, y) <= FLACH) { lu = u + (rausch(u / 5, v / 5, sa + 91) - 0.5) * 5 + (g9(X, Y) - 0.5) * 1.2; lv = v + (rausch(u / 5, v / 5, sa + 92) - 0.5) * 5 + (g16(X, Y) - 0.5) * 1.2; ({ winter, P, Wa, Saum, Tiefe, Sa, Be, T } = alle[(land = provinzBei(lu, lv))]!); } else ({ winter, P, Wa, Saum, Tiefe, Sa, Be, T } = alle[provinzBei(u + (rausch(u / 5, v / 5, sa + 91) - 0.5) * 5 + (g3(X, Y) - 0.5) * 2.4 + (zufall(X >> 1, Y >> 1, 8) - 0.5) * 1.3, v + (rausch(u / 5, v / 5, sa + 92) - 0.5) * 5 + (g4(X, Y) - 0.5) * 2.4 + (zufall(X >> 1, Y >> 1, 9) - 0.5) * 1.3)]!); } // die Länder laufen fleckig ineinander
      const wx = ox + x, wy = oy + y, b = at(x, y), z = zufall(wx, wy, 5); let f: string;
      if (b <= FLACH) {
        const nah = at(x, y - 5) > FLACH ? 2 : at(x, y - 2) > FLACH || at(x - 3, y) > FLACH || at(x + 3, y) > FLACH || at(x, y + 3) > FLACH ? 1 : 0;
        if (at(x, y - 1) > FLACH || at(x - 1, y) > FLACH || at(x + 1, y) > FLACH || at(x, y + 1) > FLACH) f = winter ? '#ffffff' : Wa[0]!;
        else if (winter) { const r = g7a(wx, wy) * 0.62 + g9(wx, wy) * 0.26 + g3(wx, wy) * 0.12; f = b === FLACH || r > 0.47 ? (Math.abs(g8(wx, wy) * 0.8 + g3(wx, wy) * 0.2 - 0.5) < 0.016 ? '#ffffff' : r > 0.6 ? '#c4e4f2' : '#acd6ea') : '#4f94c4'; }
        else f = nah === 2 ? Wa[1]! : nah ? Wa[2]! : b === FLACH && (at(x + 2, y) === TIEF || at(x - 2, y) === TIEF || at(x, y + 2) === TIEF || at(x, y - 2) === TIEF) ? Saum : b === FLACH ? T.flach(x, y, wx, wy, g7b(wx, wy) > 0.62 ? Wa[3]! : Wa[4]!) : (weit = G.weit(wx, wy)) * 0.3 + g7c(wx, wy) * 0.9 > 0.69 ? Wa[5]! : weit < 0.35 ? Tiefe : Wa[6]!; // weit draußen wechseln ruhige, dunkle Flächen mit bewegten
        if (fest) f = naht(f, land, lu, lv, z);
      } else if (b === SAND) f = T.sand(x, y, wx, wy, z, winter ? (z > 0.5 ? '#eef3f6' : '#e2eaf0') : z > 0.97 ? Sa[0]! : g9(wx, wy) > 0.55 ? Sa[1]! : Sa[2]!);
      else if (b === BERG) {
        const h = (u: number, v: number): number => g13(u, v) * 0.65 + g14(u, v) * 0.35, l = h(wx, wy) - h(wx - 2, wy - 3);
        const tief = at(x, y + 6) !== BERG ? 2 : at(x, y + 3) !== BERG ? 1 : 0; const o = at(x, y - 1) !== BERG || at(x - 1, y) !== BERG;
        if (at(x, y + 1) !== BERG || at(x + 1, y) !== BERG) f = Be[0]!; else if (tief) f = z > 0.75 ? Be[1]! : (wx + (z * 2 | 0)) % 6 < 2 ? Be[2]! : Be[3]!;
        else if (o) f = winter ? '#ffffff' : Be[4]!; else f = T.fels(wx, wy, z, l);
      } else {
        const gr = g15(wx, wy), r = gr * 0.6 + g16(wx, wy) * 0.4 + (z - 0.5) * 0.06; f = r > 0.6 ? P.gras[1]! : r < 0.38 ? P.gras[2]! : P.gras[0]!;
        const tu = zufall((wx / 5) | 0, (wy / 4) | 0, 6); if (tu > 1.08 - gr * 0.42) { const u = wx % 5, v = wy % 4; if ((v === 0 && (u === 1 || u === 3)) || (v === 1 && u === 2)) f = P.tupf[0]!; if (v === 2 && u === 2) f = P.tupf[1]!; }
        if (at(x, y - 3) === BERG) f = P.tupf[1]!; else if (at(x, y + 1) <= SAND || at(x + 1, y) <= SAND) f = P.tupf[1]!; else f = T.gras(x, y, wx, wy, z, f);
      }
      bunt[y * CP + x] = zahlVon(f);
    } yield; }
    g.putImageData(d, 0, 0); yield;
    // Blumen, Halme, Pilze und Steinchen gehören zum Boden und kosten später nichts mehr
    if (drin) {
      maleAdern(g, this.s, ox, oy, zeit === 3); const q = fest ? provinzBei((px + 0.5) * STK, (py + 0.5) * STK) : 0, f = alle[q]!, sicht = (x: number, y: number): number => (x < ox - R || y < oy - R || x >= ox + CP + R || y >= oy + CP + R ? -1 : at(x - ox, y - oy));
      const insel = this.s.z.insel === 'heim' ? '' : this.s.z.insel; const zu = (x: number, y: number): boolean => ortsfest(this.s, x, y); yield* legeOrte(g, this.s.karte, ox, oy, sa, insel, fest, zu, (x, y) => alle[fest ? provinzBei(x, y) : 0]!, sicht, CP); yield* legeFunde(g, this.s.karte, ox, oy, sa, ortfelder(this.s.karte, sa, insel, fest, zu), (x, y) => { const i = fest ? provinzBei(x, y) : 0; return { id: art(i), q: alle[i]! }; }, sicht); yield* streue(g, this.s.karte, ox, oy, sa, ortfelder(this.s.karte, sa, insel, fest, zu), zeit, art(q), f.P.tupf[0]!, f.P.tupf[1]!, f.winter, f.Be, sicht);
    }
    this.grund.set(k, c);
  }
  private netz: Glied[] = []; private wegmarken = new Map<number, string>();
  /** Nur Landstücke, in denen sich ein Weg ändert, werden neu gemalt */
  private *legeWege(): Arbeit {
    const netz = yield* wegenetz(this.s), neu = new Map<number, string>();
    for (const q of netz) { const l = new Set<number>(); for (const [x, y] of [[q[0], q[1]], [q[2], q[3]]] as const) for (const v of [-8, 8]) for (const u of [-8, 8]) l.add(Math.floor((y + v) / CP) * REIHE + Math.floor((x + u) / CP)); for (const p of l) neu.set(p, (neu.get(p) ?? '') + q.join() + ';'); }
    this.netz = netz; for (const p of new Set([...neu.keys(), ...this.wegmarken.keys()])) if (neu.get(p) !== this.wegmarken.get(p)) { this.wirf(this.wege, p); this.wirf(this.wege, p + 100); this.veralte(p); } this.wegmarken = neu;
  }
  private *weg(p: number, winter: boolean): Generator<void, HTMLCanvasElement | null> {
    if (!this.wegmarken.has(p)) return null; const k = winter ? p + 100 : p, da = this.wege.get(k); if (da !== undefined) return da; const netz = this.netz, ox = (p % REIHE) * CP - 9, oy = ((p / REIHE) | 0) * CP - 9, w = CP + 18;
    const c = yield* wegbild(netz.filter(([a, b, u, v]) => Math.max(a, u) > ox && Math.max(b, v) > oy && Math.min(a, u) < ox + w && Math.min(b, v) < oy + w), p, this.s, winter, zahlVon, Bi.leinwand); if (netz === this.netz) this.wege.set(k, c); return c;
  }
  /** Gibt den Speicher einer Leinwand sofort zurück, Safari wartet sonst zu lange */
  private wirf<K>(l: Map<K, HTMLCanvasElement | null>, k: K): void { const c = l.get(k); if (c) c.width = c.height = 0; l.delete(k); }
  // ---------- Bewuchs ----------
  private pflanzen = new Map<number, Pflanze>(); /** je Landstück */ private beet = new Map<number, Pflanze[]>(); /** je Bildreihe, nach dem Fuß geordnet */ private hain: Pflanze[][] = []; private druck = new Map<number, number>();
  private auflagen = new Map<number, HTMLCanvasElement>(); private faul = new Set<number>(); private tuch = Bi.leinwand(CP, CP); /** Umbau nach einer Änderung im Dorf, läuft in Häppchen */ private umbau: Arbeit | null = null;
  /** Die Auflagen hier und nebenan stimmen nicht mehr. Bis neue da sind, bleiben die alten liegen */
  private veralte(p: number): void { for (let v = -REIHE; v <= REIHE; v += REIHE) for (let u = -1; u <= 1; u++) for (const k of [p + v + u, p + v + u + 100]) if (this.auflagen.has(k)) this.faul.add(k); if (this.halb?.k[0] === 'a') this.halb = null; }
  /** Weg und alle festen Schatten eines Landstücks in einem Bild. Die Schatten liegen erst deckend auf einem Tuch und kommen in einem Zug darauf: Nichts wird doppelt dunkel, und keiner fällt auf ein Dach oder eine Krone. Häuser bringen ihren Schatten selbst mit */
  private *auflagebau(p: number, winter: boolean): Arbeit {
    const k = winter ? p + 100 : p, w = yield* this.weg(p, winter), ox = (p % REIHE) * CP, oy = ((p / REIHE) | 0) * CP, l: [number, number, number][] = [], nah = (x: number, y: number): boolean => x > ox - 16 && y > oy - 8 && x < ox + CP + 16 && y < oy + CP + 8;
    for (let v = -REIHE; v <= REIHE; v += REIHE) for (let u = -1; u <= 1; u++) for (const q of this.beet.get(p + v + u) ?? []) if (nah(q.X, q.Y)) { l.push([q.X, q.Y - 2, this.pflanzbild(q, q.leer, this.meins.has(q.p) ? 0 : 1, false).r]); yield; }
    for (const q of this.pfosten) if (nah(q.x, q.y)) l.push([q.x, q.y, 4]);
    const c = Bi.leinwand(CP, CP), g = c.getContext('2d')!, t = this.tuch.getContext('2d')!; if (w) g.drawImage(w, 0, 0); t.setTransform(1, 0, 0, 1, 0, 0); t.clearRect(0, 0, CP, CP); t.translate(-ox, -oy); t.fillStyle = '#1a2030'; for (const [x, y, r] of l) schattenfleck(t, x, y, r);
    t.fillRect(43 * F + 4, 46 * F - 4, 66, 7); t.fillRect(47 * F + 4, 48 * F - 3, 34, 5); g.globalAlpha = 0.27; g.drawImage(this.tuch, 0, 0); this.wirf(this.auflagen, k); this.auflagen.set(k, c); this.faul.delete(k);
  }
  private natur: Pflanze[] = []; private pfosten: { x: number; y: number; v: number; gras: boolean }[] = []; private libellen: [number, number][] = []; private gewachsen = '';
  /** Ordnet einmal je Änderung, was wo wächst und wie viel Platz es hat: Vor Häusern stehen kleine Bäume, neben Häusern rücken sie ab, unter Hindernissen und Lagern wächst nichts */
  private *ordneNatur(meins: Set<number>, rand1: Set<number>, zeit: Zeit, vorab: boolean): Arbeit {
    const s = this.s, z = s.z, { natur, boden, fund } = s.karte, bau = (x: number, y: number): boolean => !!s.hausAuf(x, y) || s.inBurg(x, y), zier = new Set([...z.zier.da, ...z.besuch.da].map((q) => q.y * B + q.x)), da = new Map<number, Pflanze>(), beet = new Map<number, Pflanze[]>(), hain: Pflanze[][] = [], pfosten: typeof this.pfosten = [], libellen: typeof this.libellen = [], druck = new Map<number, number>(), kahl = new Set<number>(), merke = (p: number, ...l: number[]): void => { let h = druck.get(p) ?? 7; for (const q of l) h = (h * 31 + q) | 0; druck.set(p, h); };
    for (let p = 0; p < REIHE * REIHE; p++) {
      const fern = !meins.has(p); if (fern && !rand1.has(p)) continue; yield; const im = fern && !!hindernis(s, p), fu = fern ? fund[p]! : 0;
      /** Belegte Spalten und Zeilen in der Mitte eines Stücks; gleich darunter bleibt es niedrig */
      const sperre: [number, number, number, number][] = []; if (im) sperre.push([2, 7, 2, 4]); if (fu === 1) sperre.push([4, 5, 4, 5]); else if (fu === 2) sperre.push([2, 7, 3, 5]); else if (fu === 3) sperre.push([3, 6, 3, 5]);
      for (let j = 0; j < STK; j++) for (let i = 0; i < STK; i++) {
        const x = (p % REIHE) * STK + i, y = ((p / REIHE) | 0) * STK + j, k = y * B + x, n = natur[k]!; if (!n || n === BLUME || bau(x, y) || sperre.some(([a, b, c, d]) => i >= a && i <= b && j >= c && j <= d)) continue;
        const l = bau(x - 1, y) || bau(x - 1, y - 1), r = bau(x + 1, y) || bau(x + 1, y - 1), klein = bau(x, y - 1) || (z.insel === 'wald' && bau(x, y - 2)) || zier.has(k - B) || zier.has(k - B - 1) || zier.has(k - B + 1) || sperre.some(([a, b, , d]) => i >= a && i <= b && j === d + 1);
        const id = z.feld ? this.provinz(x, y) : z.insel; let jx = l && r ? 0 : l ? 3 : r ? -3 : JX[k]!; if (n === FELS || n === ADER) { if (natur[k + 1] === FELS || natur[k + 1] === ADER) jx = Math.min(jx, -1); if (natur[k - 1] === FELS || natur[k - 1] === ADER) jx = Math.max(jx, 1); }
        const hoch = !klein && !l && !r && (n === FELS || n === ADER) && !natur[k - B] && !bau(x, y - 1) && JX[k]! > 0 ? 4 : 0, /* Steine sollen nicht in Reihen liegen */ still = matt(s, x, y), eng = klein || (still && ((bau(x, y - 2) && duckt(s, x, y, false)) || ((l || r) && duckt(s, x, y, true)))) ? 2 : bau(x, y - 2) || bau(x + 1, y - 2) || bau(x - 1, y - 2) ? 1 : 0, art = z.feld && id === 'nord' ? 3 : taut(s, x, y) ? 0 : zeit, inselchen = id === 'heim' ? '' : id, war = this.pflanzen.get(k), q: Pflanze = { k, x, y, n, leer: s.leerBis(x, y), X: x * F + 8 + jx, Y: y * F + 16 + (klein ? 1 : JY[k]!) - hoch, p, klein: eng, matt: still, gras: boden[k] === GRAS, zeit: art, insel: inselchen, bilder: war?.klein === eng && war.matt === still && war.zeit === art && war.insel === inselchen ? war.bilder : [], vor: war?.klein === eng && war.insel === inselchen ? (war.zeit !== art ? war.bilder : war.vor) : undefined }; da.set(k, q); if (war && war.leer !== q.leer) kahl.add(p); merke(p, k, q.X, q.Y, eng); const reihe = beet.get(p); if (reihe) reihe.push(q); else beet.set(p, [q]); (hain[Math.floor((q.Y - 1) / F)] ??= []).push(q);
      }
    }
    // Grenzpfähle: jeder nur einmal, und wo ein Baum davorstünde, rückt der Pfahl an der Grenze entlang
    const frei = (x: number, y: number): boolean => { const a = Math.floor(x / F), b = Math.floor((y - 1) / F); if (a < 0 || b < 0 || a >= B || b >= B || boden[b * B + a]! <= FLACH) return false; for (let v = -1; v <= 2; v++) for (let u = -1; u <= 1; u++) { const q = da.get((b + v) * B + a + u), h = s.hausAuf(a + u, b + v); if (q && Math.abs(q.X - x) < (q.klein > 1 || q.n > TANNE ? 11 : 13) && q.Y > y - 7 && q.Y - (q.klein > 1 || q.n > TANNE ? 17 : 32) < y) return false; if (h && x > h.x * F - 6 && x < (h.x + 2) * F + 6 && y > h.y * F - 12 && y < (h.y + 2) * F + 4) return false; } return true; };
    const schon = new Set<string>(); for (const p of z.land) { yield; const X = (p % REIHE) * CP, Y = ((p / REIHE) | 0) * CP; for (const [n, ux, uy, lx, ly] of [[p - REIHE, 0, 0, 1, 0], [p + REIHE, 0, 1, 1, 0], [p - 1, 0, 0, 0, 1], [p + 1, 1, 0, 0, 1]] as const) { if (meins.has(n)) continue; for (let i = 0; i <= 4; i++) {
      const gx = X + ux * CP + lx * i * 40, gy = Y + uy * CP + ly * i * 40; if (schon.has(gx + ',' + gy)) continue; schon.add(gx + ',' + gy); const r = (i % 4 ? [0, 6, -6, 12, -12, 18, -18] : i ? [0, -6, -12, -18] : [0, 6, 12, 18]).find((q) => frei(gx + lx * q, gy + ly * q)); if (r === undefined) continue;
      const x = gx + lx * r, y = gy + ly * r, w = zufall(gx, gy, z.saat + 7); merke(p, x, y); pfosten.push({ x, y, v: w < 0.42 ? 0 : 1 + Math.floor((w - 0.42) / 0.58 * 5), gras: boden[Math.floor((y - 1) / F) * B + Math.floor(x / F)] === GRAS }); } } }
    if (!['feuer', 'grotte', 'duenen'].includes(z.insel) && !z.feld) for (const p of [...meins]) { yield; for (let i = 0; i < STK * STK; i++) { const x = (p % REIHE) * STK + (i % STK), y = ((p / REIHE) | 0) * STK + ((i / STK) | 0), k = y * B + x; if (boden[k] === FLACH && zufall(x, y, z.saat + 77) < 0.07 && (boden[k + 1]! > FLACH || boden[k - 1]! > FLACH || (boden[k - B] ?? 0) > FLACH)) libellen.push([x * F + 8, y * F + 6]); } }
    if (vorab) for (const q of da.values()) { this.pflanzbild(q, q.leer, meins.has(q.p) ? 0 : 1, false); yield; } // erst alle Bilder, dann der Wechsel in einem Zug
    for (const l of hain) l?.sort((a, b) => a.Y - b.Y); for (const p of new Set([...druck.keys(), ...this.druck.keys()])) if (druck.get(p) !== this.druck.get(p) || kahl.has(p)) this.veralte(p); for (const q of da.values()) { const war = this.pflanzen.get(q.k); if (!war || war.zeit !== q.zeit || war.leer !== q.leer) continue; const b = war.klein !== q.klein || war.X !== q.X || war.Y !== q.Y ? war.bilder[(war.leer ? 6 : 0) + (this.meins.has(q.p) ? 0 : 2)] : undefined; q.alt = b ? { b, X: war.X, Y: war.Y, ab: this.t } : war.alt; }
    this.natur = [...da.values()]; this.pflanzen = da; this.beet = beet; this.hain = hain; this.pfosten = pfosten; this.libellen = libellen; this.druck = druck; raeumeStufen(new Set(this.natur.map((q) => q.matt)));
  }
  private provinz(x: number, y: number): string { const p = provinzBei(x, y); return p === HEIMAT ? 'heim' : PROVINZEN[p]!.id; }
  /** Das Bild einer Pflanze in ihrem jetzigen Zustand */
  private pflanzbild(q: Pflanze, leer: boolean, fern: number, wind: boolean): Fleck { const i = (leer ? 6 : 0) + fern * 2 + (wind ? 1 : 0); return (q.bilder[i] ??= naturbild(q.insel, q.n, q.x, q.y, this.s.z.saat, q.zeit, { klein: q.klein, gras: q.gras, leer, fern, wind, matt: q.matt })); }
  private vorratAb = ''; private bald = 0; private frei = 0;
  /** Arbeitet an einem Stück weiter; true, wenn es fertig ist und noch Zeit bleibt */
  private tue(k: string, neu: () => Arbeit, bis: number): boolean { if (this.halb?.k !== k) this.halb = { k, a: neu() }; if (!drehe(this.halb.a, bis)) return false; this.halb = null; return performance.now() < bis; }
  /** Bodenkachel und Auflage eines Landstücks; true, wenn beides steht und noch Zeit bleibt */
  private fuelle(p: number, q: number, u: Zeit, drin: boolean, bis: number): boolean {
    const b = u + ':' + p + ':' + q, n = q * REIHE + p, a = u === 3 ? n + 100 : n; if (!this.grund.has(b) && !this.tue(b, () => this.bodenbau(p, q, u, b), bis)) return false;
    return !drin || (!this.faul.has(a) && this.auflagen.has(a)) || this.tue('a' + a, () => this.auflagebau(n, u === 3), bis);
  }
  private offen = new Set<number>(); /** Wann der Boden zuletzt an der Reihe war und wie lange er brauchte */ private malAb = 0; private malDauer = 0;
  /** Vergangene Jahreszeiten und weit entfernte Stücke geben ihren Speicher her, Safari hat nur begrenzt davon */
  private raeume(zeit: Zeit, naechste: Zeit | -1, pa: number, pe: number, qa: number, qe: number): void {
    const max = Math.max(72, (pe - pa + 3) * (qe - qa + 3)), weit = (p: number, q: number): number => Math.max(Math.abs(p - (pa + pe) / 2), Math.abs(q - (qa + qe) / 2));
    for (const k of this.grund.keys()) if (+k[0]! !== zeit && +k[0]! !== naechste) this.wirf(this.grund, k); const weiss = (k: number): boolean => k >= 100;
    for (const l of [this.auflagen, this.wege] as Map<number, HTMLCanvasElement | null>[]) for (const k of l.keys()) if (weiss(k) !== (zeit === 3) && (naechste < 0 || weiss(k) !== (naechste === 3))) { this.wirf(l, k); if (l === this.auflagen) this.faul.delete(k); }
    if (this.grund.size > max) { const l = [...this.grund.keys()].map((k) => { const [, p, q] = k.split(':'); return [weit(+p!, +q!), k] as const; }).sort((a, b) => b[0] - a[0]); for (const [, k] of l.slice(0, this.grund.size - max)) this.wirf(this.grund, k); }
    if (this.auflagen.size > max) { const l = [...this.auflagen.keys()].sort((a, b) => weit((b % 100) % REIHE, ((b % 100) / REIHE) | 0) - weit((a % 100) % REIHE, ((a % 100) / REIHE) | 0)); for (const k of l.slice(0, this.auflagen.size - max)) { this.wirf(this.auflagen, k); this.wirf(this.wege, k); this.faul.delete(k); } }
    if (!this.umbau) raeumeNatur(this.s.z.feld ? [zeit, naechste, 3] : this.s.z.insel === 'nord' ? [zeit, naechste, 0] : [zeit, naechste]);
  }
  /** Malt voraus, was gleich gebraucht wird: erst was sich im Dorf geändert hat, dann die Kacheln am Bildrand, vor dem Wechsel der Jahreszeit auch die neuen und dazu Bäume und Häuser. Höchstens zwei Millisekunden je Bild, damit nichts ruckelt */
  private bevorrate(zeit: Zeit, pa: number, pe: number, qa: number, qe: number, klar: (p: number, q: number) => boolean): void {
    const bis = performance.now() + 1.8;
    const z = this.s.z, bald = this.bisWechsel() < 40, naechste = ((zeit + 1) % 4) as Zeit, k = [zeit, pa, pe, qa, qe, this.gewachsen, this.faul.size, bald].join(); if (k === this.vorratAb) return;
    const drin = (p: number, q: number): boolean => p >= 0 && q >= 0 && p < REIHE && q < REIHE;
    const male = (u: Zeit, w: number): boolean => { for (let q = qa - w; q <= qe + w; q++) for (let p = pa - w; p <= pe + w; p++) if (klar(p, q)) { if (!this.fuelle(p, q, u, drin(p, q), bis)) return false; } return true; };
    if (!male(zeit, 0) || !male(zeit, 1)) return; if (bald) { if (!male(naechste, 0)) return; const l = z.haeuser, farbe = STAEMME[z.stamm]!.farbe, weiss = naechste === 3, w = this.natur.length;
      while (this.bald < w) { const q = this.natur[this.bald++]!; naturbild(q.insel, q.n, q.x, q.y, z.saat, q.zeit === zeit ? naechste : q.zeit, { klein: q.klein, gras: q.gras, leer: false, fern: this.meins.has(q.p) ? 0 : 1, wind: false, matt: q.matt }); if (performance.now() >= bis) return; }
      const j = this.bald++ - w; if (j === 0) { for (const q of [0, 1]) Bi.burgbild(farbe, weiss, q, z.burg); Bi.malbild(z.mal, farbe, weiss); return; }
      if (weiss !== (zeit === 3) && j <= l.length) { const h = l[j - 1]!; for (let i = 0; i < (TAKT[h.typ]?.[0] ?? 1); i++) Bi.hausbild(h.typ, farbe, weiss, i, wuchs(h.st), variante(h.typ, h.id)); return; }
    } if (this.wandel.an) return; /* die alten Bilder werden noch gebraucht */ this.bald = 0; this.vorratAb = k; this.raeume(zeit, bald ? naechste : -1, pa, pe, qa, qe);
  }

  // ---------- Effekte ----------
  spritz(x: number, y: number, f: string[], n = 8, kraft = 1): void { if (opt.ruhig || this.funken.length > 400) return; for (let i = 0; i < n; i++) this.funken.push({ x, y, vx: (Math.random() - 0.5) * 60 * kraft, vy: (-30 - Math.random() * 50) * kraft, t: 0.5 + Math.random() * 0.4, f: f[(Math.random() * f.length) | 0]!, schwer: true }); }
  sage(x: number, y: number, text: string, bild?: HTMLCanvasElement, f = '#fff6da', gross = false): void { if (this.schau || (!opt.zahlen && !gross)) return; if (this.schrift.length > 60) this.schrift.shift(); this.schrift.push({ x, y, t: 0, text, bild, f, gross }); }
  /** Alle Leute hüpfen */ jubel = false; private wumms = 0;
  stoss(k: number): void { if (!opt.ruhig) this.wumms = Math.max(this.wumms, k); }
  /** Eine Rakete platzt zur Kugel */
  rakete(x: number, y: number, f: string[]): void { if (opt.ruhig || this.funken.length > 700) return; for (let i = 0; i < 66; i++) { const a = (i / 22) * 6.283 + (i % 3) * 0.1, k = 14 + Math.floor(i / 22) * 17; this.funken.push({ x, y, vx: Math.cos(a) * k, vy: Math.sin(a) * k - 12, t: 0.9 + Math.random() * 0.5, f: f[i % f.length]!, schwer: false }); } }
  /** Kleine Auftritte, jeder mit seiner Anfangszeit: Baum fällt, Baum wächst nach, Haus stürzt ein, Haus federt unter dem Klick, Land wacht auf */
  private faellt = new Map<number, { b: Fleck; ab: number; ab2?: boolean }>(); private waechst = new Map<number, number>(); private truemmer: { b: HTMLCanvasElement; x: number; y: number; ab: number }[] = []; private federn = new Map<number, number>(); private wach = { p: -1, ab: -9 };
  stuerze(h: Haus): void { if (opt.ruhig) return; const b = Bi.hausbild(h.typ, STAEMME[this.s.z.stamm]!.farbe, this.zeit() === 3, 0, wuchs(h.st), variante(h.typ, h.id)); this.truemmer.push({ b, x: h.x, y: h.y, ab: this.t }); }
  federe(h: Haus): void { if (!opt.ruhig) this.federn.set(h.id, this.t); }
  wecke(p: number): void { if (!opt.ruhig) this.wach = { p, ab: this.t }; }
  ruettle(feld: number): void { if (!opt.ruhig) this.wackel.set(feld, this.t); }
  gebaut(h: Haus): void { this.alltag.gebaut(h); if (!opt.ruhig) this.neu.set(h.id, this.t); this.spritz((h.x + 1) * F, (h.y + 2) * F, ['#e8d5a8', '#c9a878', '#ffffff'], 16); }

  // ---------- Boote und Vieh ----------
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

  // ---------- Bild ----------
  private landStand = ''; private land_ = { meins: new Set<number>(), rand1: new Set<number>(), kauf: new Set<number>() }; private reihen: { y: number; f: () => void }[][] = []; private folieAb = -9; private folieWo = ''; private schildAb = -9; private schildWo = '';
  /** Eigenes, sichtbares und kaufbares Land. Wird nur neu bestimmt, wenn Land oder Feldzug sich ändern, sonst viermal je Sekunde nachgesehen */
  private grenzen(): { meins: Set<number>; rand1: Set<number>; kauf: Set<number> } {
    const s = this.s, z = s.z, k = Math.floor(this.t * 4) + '.' + z.land.length + '.' + z.nr + '.' + (z.feld ? z.feld.frei.length : ''); if (k === this.landStand) return this.land_; this.landStand = k;
    const meins = new Set(z.land), kauf = new Set<number>(); for (let p = 0; p < REIHE * REIHE; p++) if (s.kaufbar(p)) kauf.add(p); const rand1 = new Set(kauf); if (z.feld) for (let p = 0; p < 9; p++) if (s.angreifbar(p)) for (const q of stuecke(p)) rand1.add(q);
    return (this.land_ = { meins, rand1, kauf });
  }
  /** Was im Sucher liegt, im Verhältnis 8 zu 5: Breite und Höhe in Weltpunkten */
  sucher(): [number, number] { const b = Math.floor(Math.min(288, this.o.width / this.zoom - 24, ((this.o.height / this.zoom - 70) * 8) / 5) / 8) * 8; return [Math.max(80, b), (Math.max(80, b) * 5) / 8]; }
  aufnahme(): string { const [b, h] = this.sucher(), k = Bi.leinwand(b, h); this.zeichne(0); k.getContext('2d')!.drawImage(this.klein, (this.klein.width - b) >> 1, (this.klein.height - h) >> 1, b, h, 0, 0, b, h); return k.toDataURL(); }
  /** Ansichtskarte: das Dorf bei Tag rund um die Burg, ein Punkt je Weltpixel */
  ansicht(b = 240, h = 150): string {
    const vor = [this.x, this.y, this.zoom, this.nachtAn] as const, k = Bi.leinwand(b, h); this.x = 45 * F; this.y = 44.5 * F; this.zoom = 2; this.nachtAn = false; this.stand = '';
    for (let i = 0; i < 40; i++) { this.zeichne(0); if (!this.offen.size && !this.umbau) break; }
    k.getContext('2d')!.drawImage(this.klein, (this.klein.width - b) >> 1, (this.klein.height - h) >> 1, b, h, 0, 0, b, h); [this.x, this.y, this.zoom, this.nachtAn] = vor; this.zeichne(0); return k.toDataURL();
  }
  zeichne(dt: number): void {
    this.t += dt; if (opt.ruhig) this.funken.length = 0; if (!opt.wetter) this.nass = this.wehe.length = 0; const s = this.s, z = s.z, d = devicePixelRatio || 1, W = Math.round(this.c.clientWidth * d), H = Math.round(this.c.clientHeight * d); if (!W || !H) return;
    const lb = Math.ceil(W / this.zoom / 2) * 2 + 4, lh = Math.ceil(H / this.zoom / 2) * 2 + 4; /* zwei Punkte Rand zum Schweben */ if (this.klein.width !== lb || this.klein.height !== lh) { this.klein.width = lb; this.klein.height = lh; }
    if (this.o.width !== W || this.o.height !== H) { this.o.width = W; this.o.height = H; this.schildAb = -9; }
    { const wo = `left:${Math.round(W / 2 - (lb / 2) * this.zoom) / d}px;top:${Math.round(H / 2 - (lh / 2) * this.zoom) / d}px;width:${(lb * this.zoom) / d}px;height:${(lh * this.zoom) / d}px`; if (wo !== this.wo) { this.wo = wo; this.schwebt = ''; this.klein.style.cssText = 'right:auto;bottom:auto;pointer-events:none;will-change:transform;' + wo; } }
    const rand = 20; this.x = Math.max(-rand, Math.min(B * F + rand, this.x)); this.y = Math.max(-rand, Math.min(B * F + rand, this.y)); this.mitte = [Math.round(this.x), Math.round(this.y)]; this.schwebe();
    const zeit = this.zeit(), winter = zeit === 3, farbe = STAEMME[z.stamm]!.farbe, neu = z.haeuser.length + ':' + z.nr + ':' + z.land.length + ':' + winter;
    if (neu !== this.stand) { this.stand = neu; this.belebe(new Set(z.land)); }
    const g = this.g, x0 = Math.round(this.x) - lb / 2 + (this.wumms > 0.4 ? Math.round(Math.sin(this.t * 70) * this.wumms) : 0), y0 = Math.round(this.y) - lh / 2 + (this.wumms > 0.4 ? Math.round(Math.cos(this.t * 83) * this.wumms) : 0); this.wumms *= 0.86; g.setTransform(1, 0, 0, 1, 0, 0); const insel = z.insel, fa = winter ? undefined : FARBEN[insel], bebt = s.beben() === 1; g.fillStyle = winter ? '#4f94c4' : fa?.wasser[6] ?? '#3484c0'; g.fillRect(0, 0, lb, lh); if (bebt && !opt.ruhig) g.translate(Math.round(Math.sin(this.t * 47) * 1.6), Math.round(Math.cos(this.t * 39) * 1.6)); g.translate(-x0, -y0);
    const pa = Math.floor(x0 / CP), pe = Math.floor((x0 + lb) / CP), qa = Math.floor(y0 / CP), qe = Math.floor((y0 + lh) / CP);
    const { meins, rand1, kauf } = this.grenzen(); this.meins = meins;
    { const wuchsstand = [z.haeuser.length, z.nr, z.zier.da.length, z.hafen.funde.length > 0, z.besuch.da.reduce((n, q) => n + q.x * B + q.y + 1, 0), z.land.length, rand1.size, zeit, z.burg, z.feld ? z.feld.frei.join('.') : ''].join(); if (wuchsstand !== this.gewachsen) { const erst = !this.gewachsen, bau = this.umbau, um = this; this.gewachsen = wuchsstand; this.umbau = (function* (): Arbeit { yield* um.ordneNatur(meins, rand1, zeit, !erst); yield* um.legeWege(); um.merkeDorf(); })(); bau?.return(); if (erst) { drehe(this.umbau); this.umbau = null; } } }
    const baut = !!this.umbau; if (this.umbau && drehe(this.umbau, performance.now() + 1.8)) this.umbau = null; this.frei = 3;
    const drinnen = (p: number, q: number): boolean => p >= 0 && q >= 0 && p < REIHE && q < REIHE, bekannt = (p: number, q: number): boolean => drinnen(p, q) && (meins.has(q * REIHE + p) || rand1.has(q * REIHE + p));
    /** Ohne Wolken: eigenes und kaufbares Land und das Meer gleich daneben */
    const klar = (p: number, q: number): boolean => { if (drinnen(p, q)) return bekannt(p, q); for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) if (bekannt(p + u, q + v)) return true; return false; };
    // Was noch nicht fertig gemalt ist, bleibt einen Augenblick unter Wolken; die Mitte klart zuerst auf. So hängt weder das erste Bild noch ein schneller Schwenk
    const offen = this.offen; offen.clear(); { const l: [number, number, number][] = [], ab = performance.now(), pause = ab - this.malAb, ruhig = pause - this.malDauer; let alle = 0; for (let q = qa; q <= qe; q++) for (let p = pa; p <= pe; p++) if (klar(p, q) && ++alle && (!this.grund.has(zeit + ':' + p + ':' + q) || (drinnen(p, q) && !this.auflagen.has(q * REIHE + p + (winter ? 100 : 0))))) l.push([Math.hypot((p + 0.5) * CP - this.x, (q + 0.5) * CP - this.y), p, q]);
      const bis = ab + (this.grund.size ? (pause < 40 ? 8 : Math.max(8, Math.min(45, ruhig * Math.min(1, (l.length / alle) * 3)))) : 45); // Dauert ein Bild ohnehin lang, bekommt der fehlende Boden ebenso viel Zeit wie der Rest, sonst bliebe die Karte sekundenlang zu
      let geht = true; for (const [, p, q] of l.sort((a, b) => a[0] - b[0])) { if (geht) geht = this.fuelle(p, q, zeit, drinnen(p, q), bis); if (!geht && !(this.grund.has(zeit + ':' + p + ':' + q) && (!drinnen(p, q) || this.auflagen.has(q * REIHE + p + (winter ? 100 : 0))))) offen.add(q * 100 + p); } this.malAb = ab; this.malDauer = performance.now() - ab; }
    const heiter = (p: number, q: number): boolean => klar(p, q) && !offen.has(q * 100 + p);
    for (let q = qa; q <= qe; q++) for (let p = pa; p <= pe; p++) { if (!heiter(p, q)) continue; const gr = this.grund.get(zeit + ':' + p + ':' + q)!; g.drawImage(gr, p * CP, q * CP); legeTau(g, s, p, q, gr); if (drinnen(p, q)) g.drawImage(this.auflagen.get(q * REIHE + p + (winter ? 100 : 0))!, p * CP, q * CP); }
    const wa = this.wandel, weiss = (x: number, y: number): boolean => !taut(s, x, y) && (wa.noch(x * F, y * F) ? wa.vor === 3 : winter); wa.schritt(zeit, dt, !offen.size); if (wa.an) for (let q = qa; q <= qe; q++) for (let p = pa; p <= pe; p++) if (heiter(p, q)) wa.male(g, p, q, this.grund.get(wa.vor + ':' + p + ':' + q), drinnen(p, q) ? this.auflagen.get(q * REIHE + p + (wa.vor === 3 ? 100 : 0)) : null);
    const fern = (p: number): number => (meins.has(p) ? 0 : p === this.land ? 2 : 1), fernbei = (x: number, y: number): number => { const p = Math.floor(x / CP), q = Math.floor(y / CP); return drinnen(p, q) && rand1.has(q * REIHE + p) ? fern(q * REIHE + p) : 0; };
    const ax = Math.max(0, Math.floor(x0 / F) - 1), ex = Math.min(B - 1, Math.floor((x0 + lb) / F) + 1), ay = Math.max(0, Math.floor(y0 / F) - 1), ey = Math.min(B - 1, Math.floor((y0 + lh) / F) + 3);
    // Glitzern auf dem Wasser
    if (!winter) for (let y = ay; y <= ey; y++) for (let x = ax; x <= ex; x++) if (s.karte.boden[y * B + x]! <= FLACH) { const q = GLITZER[y * B + x]!, t = (this.t * 0.35 + q * 5) % 5; if (t < 1 && q > 0.3) { const l = 2 + Math.round(Math.sin(t * 3.14) * 5), u = x * F + 4 + ((q * 97) % 8), v = y * F + 3 + ((q * 53) % 10); g.fillStyle = fa ? fa.glanz : s.karte.boden[y * B + x] === TIEF ? '#6fb8e0' : '#c4f4fa'; g.fillRect(u - (l >> 1), v | 0, l, 1); } else if (q < 0.05 && !opt.ruhig && insel !== 'feuer') { const r = Math.floor(((this.t * 0.4 + q * 200) % 9) * 3); if (r > 0 && r < 6) { const u = x * F + 8, v = y * F + 8, h = r >> 1; g.fillStyle = fa ? fa.glanz : '#c4f4fa'; g.fillRect(u - r + 1, v - h, r * 2 - 1, 1); g.fillRect(u - r + 1, v + h, r * 2 - 1, 1); if (h) { g.fillRect(u - r, v - h + 1, 1, h * 2 - 1); g.fillRect(u + r, v - h + 1, 1, h * 2 - 1); } } } } // hier sprang ein Fisch
    const le = this.leben; le.schritt(s, dt, this.t, zeit, this.netz, s.dunkel() ? 0.72 : this.nachtAn ? nacht(z.zeit) : 0, this.nass, this.maus.da ? this.welt(this.maus.x, this.maus.y) : null, !!this.bau); le.boden(g, winter, x0, y0, lb, lh); this.pfuetzen.male(g, s, this.netz, dt, this.t, this.nass, winter, x0, y0, lb, lh);
    maleSpuren(g, s, winter, x0, y0, lb, lh); maleFaehrten(g, s, winter, x0, y0, lb, lh); maleDeiche(g, s, winter, x0, y0, lb, lh);
    // Fremdes Land liegt im Schatten, der zum eigenen hin ausfranst; was darauf steht, wird gleich dunkler gemalt
    for (let q = Math.max(0, qa); q <= Math.min(REIHE - 1, qe); q++) for (let p = Math.max(0, pa); p <= Math.min(REIHE - 1, pe); p++) { const n = q * REIHE + p; if (meins.has(n) || !rand1.has(n)) continue; g.globalAlpha = FERN[fern(n)]!; g.drawImage(fernrand((meins.has(n - REIHE) ? 1 : 0) | (p < REIHE - 1 && meins.has(n + 1) ? 2 : 0) | (meins.has(n + REIHE) ? 4 : 0) | (p && meins.has(n - 1) ? 8 : 0)), p * CP, q * CP); } g.globalAlpha = 1;
    g.imageSmoothingEnabled = false;
    { const a = (this.t - this.wach.ab) / 0.9; if (a < 1) { const u = (this.wach.p % REIHE) * CP, v = ((this.wach.p / REIHE) | 0) * CP, r = Math.round(a * CP * 0.72); g.fillStyle = '#16283c'; g.globalAlpha = 0.34 * (1 - a); g.fillRect(u, v, CP, CP); g.globalAlpha = (1 - a) * 0.9; g.save(); g.beginPath(); g.rect(u, v, CP, CP); g.clip(); g.strokeStyle = '#fff2a8'; g.lineWidth = 2; g.beginPath(); g.arc(u + CP / 2, v + CP / 2, r, 0, 7); g.stroke(); g.restore(); g.globalAlpha = 1; g.lineWidth = 1; } } // gekauftes Land wacht auf
    // alles Aufrechte nach Reihen ordnen, in der Reihe nach dem Fuß. Ganze Zahlen meinen den unteren Rand der Reihe
    const reihen = this.reihen; while (reihen.length < ey - ay + 4) reihen.push([]); reihen.length = ey - ay + 4; for (const r of reihen) r.length = 0; const leg = (y: number, f: () => void): void => { const r = Math.floor(y); reihen[Math.max(0, Math.min(reihen.length - 1, r - ay))]!.push({ y: y === r ? y + 0.97 : y, f }); };
    const bild = Math.floor(this.t * 3) % 2;
    const wacht = this.t - this.wach.ab;
    const pflanze = (q: Pflanze): void => {
      if ((this.umbau && s.hausAuf(q.x, q.y)) || (offen.size && offen.has(((q.p / REIHE) | 0) * 100 + (q.p % REIHE)))) return; const leer = s.leerBis(q.x, q.y); if (leer !== q.leer) { if (!opt.ruhig) { if (leer) { this.waechst.delete(q.k); if (q.n <= TANNE) this.faellt.set(q.k, { b: this.pflanzbild(q, false, 0, false), ab: this.t }); } else this.waechst.set(q.k, this.t); } q.leer = leer; this.veralte(q.p); }
      const w = this.wackel.get(q.k); let dx = 0; if (w !== undefined) { if (this.t - w < 0.25) dx = Math.round(Math.sin((this.t - w) * 50) * 2); else this.wackel.delete(q.k); }
      const wind = !leer && !opt.ruhig && q.n <= TANNE && Math.sin(this.t * 0.9 - q.x * 0.35 - q.y * 0.14) + Math.sin(this.t * 2.3 + q.k) * 0.12 > 0.8, fe = fern(q.p), selten = (wind || fe === 2) && !q.bilder[(leer ? 6 : 0) + fe * 2 + (wind ? 1 : 0)], b = selten && this.frei-- <= 0 ? this.pflanzbild(q, leer, fe && 1, false) : (wa.an && q.vor && q.zeit === zeit && wa.noch(q.X, q.Y) && q.vor[(leer ? 6 : 0) + (fe && 1) * 2]) || this.pflanzbild(q, leer, fe, wind); // höchstens drei neue Bilder auf einmal; eine Böe läuft über das Land
      const seit = this.waechst.get(q.k); if (seit !== undefined) { const a = (this.t - seit) / 0.55; if (a < 1) { const k = 0.25 + Math.sin(Math.min(1, a) * 2.05) * 0.85, w = Math.round(b.b * k), h = Math.round(b.h * k); g.drawImage(b.c, b.x, b.y, b.b, b.h, q.X - (w >> 1), q.Y - h, w, h); return; } this.waechst.delete(q.k); }
      let hub = 0; if (wacht < 1.3 && q.p === this.wach.p) { const a = wacht * 2.2 - Math.hypot(q.X - ((q.p % REIHE) + 0.5) * CP, q.Y - (((q.p / REIHE) | 0) + 0.5) * CP) / 80; if (a > 0 && a < 0.6) hub = Math.round(Math.sin((a / 0.6) * Math.PI) * 5); } // Welle von der Mitte her
      const alt = q.alt, a = alt ? (this.t - alt.ab) / SANFT : 1; if (!alt || a >= 1 || !alt.b.c.width) { if (alt) q.alt = undefined; male(g, b, q.X - (b.b >> 1) + dx, q.Y - b.h - hub); }
      else { const neu = (): void => male(g, b, q.X - (b.b >> 1) + dx, q.Y - b.h - hub), vorher = (): void => male(g, alt.b, alt.X - (alt.b.b >> 1) + dx, alt.Y - alt.b.h - hub); if (b.h > alt.b.h) { vorher(); g.globalAlpha = a; neu(); } else { neu(); g.globalAlpha = 1 - a; vorher(); } g.globalAlpha = 1; } // das größere Bild blendet, das kleinere steht fest dahinter
      const fall = this.faellt.get(q.k); if (fall) { const a = (this.t - fall.ab) / 0.75; if (a >= 1) this.faellt.delete(q.k); else { const f = fall.b, r = q.k % 2 ? 1 : -1; g.save(); g.translate(q.X, q.Y - 3); g.rotate(r * 1.5 * Math.min(1, a * 1.35) ** 2.4); g.globalAlpha = a > 0.75 ? (1 - a) * 4 : 1; male(g, f, -(f.b >> 1), 3 - f.h); g.restore(); if (a > 0.7 && !fall.ab2) { fall.ab2 = true; this.spritz(q.X + r * 14, q.Y, ['#7cc850', '#c98d52', '#e8d5a8'], 8, 0.8); } } }
    };
    for (const q of this.pfosten) if (q.x > x0 - 9 && q.x < x0 + lb + 9 && q.y > y0 && q.y < y0 + lh + 20) { { const wp = this.wach.p, u = (wp % REIHE) * CP, v = ((wp / REIHE) | 0) * CP, neu = wacht < 0.9 && q.x > u - 8 && q.x < u + CP + 8 && q.y > v - 8 && q.y < v + CP + 8, a = wacht / 0.45 - ((q.x + q.y) % 7) / 7, ho = neu ? Math.round(Math.max(0, 1 - Math.max(0, a)) ** 2 * 26) : 0; leg((q.y - 1) / F, () => g.drawImage(pfahlbild(farbe, wa.noch(q.x, q.y) ? wa.vor : zeit, q.v, q.gras, insel), q.x - 7, q.y - 18 - ho)); } }
    leg(45, () => { const b = Bi.burgbild(farbe, weiss(45, 46), bild, z.burg), q = (this.t - this.burgAb) / 0.5, k = q < 1 ? 0.75 + Math.sin(q * 2.2) * 0.31 : 1, h = Math.round(b.height * k); g.drawImage(b, 43 * F - 2, 46 * F + 2 - h, b.width, h); });
    leg(47, () => { if (insel) g.drawImage(wahrzeichen(insel, z.mal, s.malStufen(), farbe), 48 * F - 22, 48 * F - 75); else g.drawImage(Bi.malbild(z.mal, farbe, weiss(48, 48)), 47 * F - 2, 48 * F - 62); const fy = insel ? 73 : 51;
      if (z.feuer) { const h = 9 + Math.min(12, z.feuer) * 1.3; for (const [f, k] of [['#d8432f', 1], ['#ff8a2f', 0.78], ['#ffd048', 0.52], ['#fffbe0', 0.26]] as const) { g.fillStyle = f; for (let y = 0; y < h * k; y++) { const q = y / (h * k), b = Math.max(1, Math.round((1 - q) * (4 + Math.min(12, z.feuer) * 0.35) * k * (0.8 + Math.sin(q * 3.1) * 0.6))), o = Math.round(Math.sin(this.t * 7 + y * 0.6) * q * 2); g.fillRect(48 * F - b + o, 48 * F - fy - y, b * 2, 1); } } }
    });
    for (const h of z.haeuser) {
      if (h.x > ex || h.x + 2 < ax || h.y > ey || h.y + 2 < ay) continue; const b = Bi.hausbild(h.typ, farbe, weiss(h.x + 1, h.y + 2), regung(s, h, this.t), wuchs(h.st), variante(h.typ, h.id)), hb = b.height, a = this.t - (this.neu.get(h.id) ?? -9);
      leg(h.y + 1, () => {
        const X = h.x * F - 1, Y = (h.y + 2) * F + 1 - hb; // Schatten und Trampelpfad stecken schon im Bild
        if (a < 0.35) { const q = a / 0.35, k = q < 0.6 ? 0.4 + q * 1.2 : 1.12 - (q - 0.6) * 0.3; g.drawImage(b, X + 17 - 17 * (2 - k), Y + hb - hb * k, 34 * (2 - k), hb * k); } else { const an = this.t - (this.federn.get(h.id) ?? -9); if (an < 0.26) { const k = 1 - Math.sin((an / 0.26) * Math.PI * 1.5) * 0.09, w = Math.round(34 * (2 - k)), hh = Math.round(hb * k); g.drawImage(b, X + 17 - (w >> 1), Y + hb - hh, w, hh); } else g.drawImage(z.kaputt[h.id] ? kaputtbild(b) : b, X, Y); }
        if (h.typ !== 'steinkreis') { const n = wuchs(h.st); if (n) g.drawImage(mattbild(marken(n), matt(s, h.x + 1, h.y + 1)), X + 14 - n * 2, Y + hb - 3); }
        if (this.wahl === h) { g.strokeStyle = bild ? '#ffffff' : '#ffe07a'; g.strokeRect(h.x * F - 0.5, h.y * F - 0.5, 33, 33); }
      });
    }
    this.truemmer = this.truemmer.filter((q) => this.t - q.ab < 0.6); for (const q of this.truemmer) leg(q.y + 1, () => { const a = (this.t - q.ab) / 0.6, b = q.b, h = Math.round(b.height * (1 - a * a)); if (h > 0) g.drawImage(b, 0, 0, b.width, h, q.x * F - 1 + (Math.floor(this.t * 30) % 2 ? 1 : -1), (q.y + 2) * F + 1 - h, b.width, h); if (Math.random() < dt * 40) this.spritz((q.x + Math.random() * 2) * F, (q.y + 2) * F, ['#e8d5a8', '#c9a878', '#8f8790'], 3, 0.8); });
    legeFeldzug(g, leg, s, this.t, farbe, x0, y0, lb, lh); legeSchutz(g, leg, s, this.t, winter, farbe, x0, y0, lb, lh);
    // Leute laufen, siehe alltag.ts
    this.alltag.schritt(s, dt, this.netz, le.belegt, le.nr, { finster: s.dunkel() ? 0.72 : this.nachtAn ? nacht(z.zeit) : 0, nass: this.nass, angst: !!z.kampf?.tobt || s.tobt(), winter, wind: le.wind(), x0, y0, lb, lh });
    legeAlltag(g, leg, this.alltag, farbe, winter, (f) => (this.jubel ? Math.round(Math.abs(Math.sin(this.t * 6 + f.ph)) * 5) : le.sprung(f)), x0, y0, lb, lh); for (const [x, y, f] of this.alltag.splitter.splice(0)) this.spritz(x, y, f, 3, 0.5);
    // Besuch wartet im Burghof, eine Fundsache liegt irgendwo und funkelt ab und zu
    const gast = z.gast, gq = gast && gastVon(gast.id); if (gast && gq) {
      const gx = 45.5 * F + 2, gy = 48 * F; this.schatten(gx, gy, 4); leg(48, () => { g.drawImage(Bi.leutebild(gq.sieht[2], gq.sieht[4], gq.sieht[5].includes('l'), 0, false, false), gx - 6, gy - 16); const ay = gy - 27 + (Math.floor(this.t * 3) % 2); g.fillStyle = '#2a1b26'; g.fillRect(gx - 2, ay - 1, 5, 10); g.fillStyle = '#ffd048'; g.fillRect(gx - 1, ay, 3, 5); g.fillRect(gx - 1, ay + 6, 3, 2); });
      if (gq.bitte.a === 'such') { const was = gq.bitte.was, fx = gast.x * F + 8, fy = gast.y * F + 13, vieh = was === 'schaf' || was === 'huhn'; if (vieh) this.schatten(fx, fy, 5); leg(gast.y, () => { if (vieh) { const b = Bi.viehbild(was === 'schaf' ? 0 : 2, Math.floor(this.t * 2) % 2, Math.sin(this.t * 0.4) < 0); g.drawImage(b, Math.round(fx - b.width / 2), Math.round(fy - b.height + 2)); } else { const b = was === 'rolle' ? Bi.rolle() : Bi.ring(); g.drawImage(b, Math.round(fx - b.width / 2), Math.round(fy - b.height)); } }); if (Math.random() < dt * (z.zeit - gast.ab > 25 ? 6 : 1.5)) this.funken.push({ x: fx + (Math.random() - 0.5) * 14, y: fy - Math.random() * 12, vx: 0, vy: -7, t: 0.8, f: '#fff2a8', schwer: false }); }
    }
    legeEigenart(g, leg, s, this.t, opt.ruhig, winter, x0, y0, lb, lh, (b, p) => (meins.has(p) ? b : rand1.has(p) ? fernbild(b, fern(p)) : null));
    if (z.ruine) { const p = stueckVon(z.ruine.x, z.ruine.y); legeRuine(g, leg, s, this.t, opt.ruhig, winter, this.ruine, meins.has(p) ? (b) => b : rand1.has(p) ? (b) => fernbild(b, fern(p)) : null); }
    legeVitrine(g, leg, s, winter); legePuppe(g, leg, s); legeHerberge(g, leg, s, this.t, opt.ruhig); legeBekannte(g, leg, s, this.t, opt.ruhig, x0, y0, lb, lh); legeFreunde(g, leg, s, this.t, farbe, winter, x0, y0, lb, lh); legeZierden(g, leg, s, this.t, opt.ruhig, x0, y0, lb, lh); legeBesuch(g, leg, s, this.t, opt.ruhig, x0, y0, lb, lh);
    // Ein seltenes Tier steht still, dreht sich ab und zu um und macht einen kleinen Satz
    if (z.tier) { const q = z.tier, u = this.t + q.x * 3.7, links = Math.floor(u / 5) % 2 === 1, satz = u % 5 < 0.35 ? Math.round(Math.sin((u % 5) / 0.35 * Math.PI) * 4) : 0, X = q.x * F + 8, Y = q.y * F + 14; this.schatten(X, Y, 6); leg(q.y, () => g.drawImage(tierbild(q.id, u % 2.4 < 0.5 ? 1 : 0, links), X - 11, Y - 18 - satz)); }
    if (z.hirsch) { const h = z.hirsch, hx = h.x * F + 8 + Math.round(Math.sin(this.t * 0.9) * 9), hy = h.y * F + 14; this.schatten(hx, hy, 8); leg(h.y, () => { g.drawImage(Bi.hirschbild(true, Math.floor(this.t * 4) % 2, Math.cos(this.t * 0.9) < 0), hx - 11, hy - 18); }); if (Math.random() < dt * 14) this.funken.push({ x: hx + (Math.random() - 0.5) * 22, y: hy - Math.random() * 20, vx: 0, vy: -9, t: 0.7, f: Math.random() < 0.5 ? '#fff2a8' : '#ffd048', schwer: false }); }
    for (const b of this.boote) {
      if (!winter) { const zx = (b.k % B) * F + 8, zy = ((b.k / B) | 0) * F + 8, dx = zx - b.x, dy = zy - b.y, l = Math.hypot(dx, dy); if (l < 1) { let best = b.k, q = -9; for (const [u, w] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]] as const) { const k = b.k + w * B + u; if (!this.see.has(k)) continue; const g = Math.cos(Math.atan2(w, u) - b.w) + Math.random() * 0.8; if (g > q) { q = g; best = k; } } if (best !== b.k) { b.w = Math.atan2(((best / B) | 0) - ((b.k / B) | 0), (best % B) - (b.k % B)); b.k = best; } else b.w += 1; } else { b.x += (dx / l) * dt * 9; b.y += (dy / l) * dt * 9; if (Math.abs(dx) > 1) b.links = dx < 0; } }
      const y = Math.round(b.y + (winter ? 0 : Math.sin(this.t * 1.8 + b.k) * 1.2)), x = Math.round(b.x); leg(b.y / F, () => { g.fillStyle = winter ? '#1a203040' : '#c4f4fa90'; g.fillRect(x - 12, Math.round(b.y) + 8, 24, 2); if (!winter) g.fillRect(x - 9, Math.round(b.y) + 11, 18, 1); g.drawImage(fernbild(Bi.bootbild(farbe, winter, b.links, bild), fernbei(b.x, b.y)), x - 13, y - 18); });
    }
    this.segler = this.segler.filter((q) => q.t < 9);
    for (const q of this.segler) { q.t += dt; q.x += q.vx * dt; const a = Math.min(1, q.t / 2, (9 - q.t) / 2), y = Math.round(q.y + Math.sin(this.t * 1.5) * 1.5), x = Math.round(q.x); leg(q.y / F, () => { g.globalAlpha = Math.max(0, a); g.fillStyle = '#c4f4fa90'; g.fillRect(x - 21, y + 12, 42, 2); g.fillRect(x - (q.vx > 0 ? 34 : -20), y + 15, 14, 1); g.drawImage(Bi.schiffbild(farbe, q.vx < 0, bild), x - 23, y - 29); g.globalAlpha = 1; }); }
    if (!winter) for (const q of this.vieh) { // Vieh grast, im Winter steht es im Stall
      if (q.ruhe > 0) { q.ruhe -= dt; if (q.ruhe <= 0) for (let i = 0; i < 30; i++) { const x = q.hof.x - 2 + ((Math.random() * 6) | 0), y = q.hof.y - 1 + ((Math.random() * 6) | 0), k = y * B + x; if (x > 0 && y > 0 && x < B && y < B && s.karte.boden[k] === GRAS && (!s.karte.natur[k] || s.karte.natur[k] === BLUME) && !s.hausAuf(x, y) && !s.inBurg(x, y) && s.mein(x, y) && freierWeg((u, v) => { const o = v * B + u; return u > 0 && v > 0 && u < B && v < B && s.karte.boden[o]! > FLACH && s.karte.natur[o] !== FELS && !s.hausAuf(u, v) && !s.inBurg(u, v); }, q.x, q.y, x * F + 8, y * F + 12, 6)) { q.zx = x * F + 8; q.zy = y * F + 12; break; } } }
      else { const dx = q.zx - q.x, dy = q.zy - q.y, l = Math.hypot(dx, dy); if (l < 1) q.ruhe = 2 + Math.random() * 6; else { q.x += (dx / l) * dt * 9; q.y += (dy / l) * dt * 9; q.links = dx < 0; q.ph += dt * 5; } }
      const steht = q.ruhe > 0, b = Bi.viehbild(q.art, steht ? (Math.sin(this.t * 0.7 + q.ph * 2) > 0 ? 2 : 0) : Math.floor(q.ph) % 2, q.links); this.schatten(q.x, q.y, b.width * 0.35); leg(q.y / F, () => { g.drawImage(b, Math.round(q.x) - (b.width >> 1), Math.round(q.y) - b.height + 1); });
    }
    // Funde und Hindernisse
    for (const p of rand1) {
      const x = (p % REIHE) * CP + CP / 2, y = ((p / REIHE) | 0) * CP + CP / 2; if (x < x0 - 60 || x > x0 + lb + 60 || y < y0 - 40 || y > y0 + lh + 70) continue; const im = hindernis(s, p), f = s.karte.fund[p], e = fern(p), setz = (b: HTMLCanvasElement, u: number, v: number, fuss: number): void => leg((y + fuss) / F, () => g.drawImage(fernbild(b, e), x + u, y + v));
      if (im) setz(huerdenbild(im.q.id, (zufall(p, 93, z.saat) * 3) | 0, winter, insel === 'feuer' || insel === 'grotte'), -40, -56, -8); if (f === 1) { this.schatten(x, y + 2, 8); setz(Bi.truhe(), -8, -12, 1); } if (f === 2) { this.schatten(x - 14, y + 9, 17); this.schatten(x + 22, y + 15, 17); const b = Bi.dorfbild(winter); setz(b, -34, 10 - b.height, 9); setz(b, 2, 16 - b.height, 15); } if (f === 3) { this.schatten(x - 13, y + 3, 13); this.schatten(x + 15, y + 9, 13); setz(Bi.zelt(), -26, -20, 3); setz(Bi.zelt(), 2, -14, 9); }
    }
    le.lege(g, leg, x0, y0, lb, lh); le.gruesse(g, leg, this.alltag.sichtbar, winter ? [] : this.vieh, farbe); for (const [x, y, f] of le.splitter.splice(0)) this.spritz(x, y, f, 4, 0.6);
    // Zeile für Zeile, darin nach dem Fuß: Gewächse sind schon geordnet und laufen mit den übrigen Dingen zusammen
    for (let i = 0; i < reihen.length; i++) { const r = reihen[i]!; let j = 0; if (r.length > 1) r.sort((a, b) => a.y - b.y); for (const q of this.hain[ay + i] ?? []) if (q.x >= ax && q.x <= ex) { while (j < r.length && r[j]!.y <= (q.Y - 1) / F) r[j++]!.f(); pflanze(q); } while (j < r.length) r[j++]!.f(); }
    // Rauch
    for (const h of z.haeuser) if (z.kaputt[h.id] && Math.random() < dt * 2.5) this.funken.push({ x: h.x * F + 8 + Math.random() * 16, y: h.y * F + 6, vx: 4, vy: -11, t: 2, f: Math.random() < 0.5 ? '#4a4250' : '#7a7282', schwer: false });
    for (const h of z.haeuser) { const q = Math.random(); if (q > dt * 3 || !dran(s, h, this.t) || !arbeitet(s, h)) continue; const o = hausstellen(h.typ, farbe, wuchs(h.st), variante(h.typ, h.id))?.rauch; if (!o?.length) continue; const viel = QUALM.has(h.typ); if (!viel && q > dt * 1.2) continue; const [x, u] = o[(Math.random() * o.length) | 0]!; this.funken.push({ x: h.x * F - 1 + x, y: (h.y + 2) * F + 1 - u, vx: 3 + Math.random() * 3, vy: -9, t: 1.8, f: viel ? '#8a8096' : h.typ === 'badehaus' ? '#ffffff' : '#e8e4ec', schwer: false }); }
    le.fange(this.funken, x0, y0, lb, lh);
    for (const f of this.funken) { f.t -= dt; f.x += f.vx * dt; f.y += f.vy * dt; if (f.schwer) f.vy += 170 * dt; g.fillStyle = f.f; const q = f.schwer ? 1 + (f.t > 0.4 ? 1 : 0) : f.t > 1.2 ? 2 : f.t > 0.5 ? 3 : 2; g.globalAlpha = f.schwer ? 1 : Math.min(0.75, f.t); g.fillRect(Math.round(f.x), Math.round(f.y), q, q); } g.globalAlpha = 1; this.funken = this.funken.filter((f) => f.t > 0);
    const finster = s.dunkel() ? 0.72 : this.nachtAn ? nacht(z.zeit) : 0; if (!winter && !['duenen', 'feuer'].includes(insel) && zeit < 2 && !s.regen() && finster < 0.3) for (let i = 0; i < 14; i++) { // Schmetterlinge flattern über eigenem Land
      const p = z.land[i % z.land.length]!, x = (p % REIHE) * CP + 20 + zufall(i, 3, 5) * 120 + Math.sin(this.t * 0.5 + i) * 18, y = ((p / REIHE) | 0) * CP + 20 + zufall(i, 4, 5) * 120 + Math.sin(this.t * 0.8 + i * 2) * 12; g.fillStyle = ['#fff6da', '#ffd048', '#ff9fc4', '#9fd0ff'][i % 4]!; const o = Math.floor(this.t * 9 + i) % 2; g.fillRect(Math.round(x) - 1 - o, Math.round(y), 1 + o, 2); g.fillRect(Math.round(x) + 1, Math.round(y), 1 + o, 2); g.fillStyle = '#2a1b26'; g.fillRect(Math.round(x), Math.round(y), 1, 2);
    }
    le.oben(g, x0, y0, lb, lh, !!insel); if (opt.wetter && this.nachtAn && !s.dunkel()) maleNebel(g, s, zeit, this.t, this.nass, x0, y0, lb, lh);
    if (!opt.ruhig) this.lebe(g, x0, y0, lb, lh, zeit, !finster && !s.regen());
    // Vogelschwarm mit Schatten am Boden
    this.schwarmUhr -= dt; if (this.schwarmUhr < 0 && !this.schwarm && !finster) { const l = Math.random() < 0.5; this.schwarm = { x: l ? x0 - 40 : x0 + lb + 40, y: y0 + lh * (0.2 + Math.random() * 0.6), vx: l ? 46 : -46, vy: (Math.random() - 0.5) * 14, n: 3 + ((Math.random() * 5) | 0) }; }
    const sw = this.schwarm; if (sw) { sw.x += sw.vx * dt; sw.y += sw.vy * dt; if (sw.x < x0 - 90 || sw.x > x0 + lb + 90) { this.schwarm = null; this.schwarmUhr = 14 + Math.random() * 22; } const r = sw.vx > 0 ? -1 : 1; for (let i = 0; i < sw.n; i++) { const x = Math.round(sw.x + r * Math.ceil(i / 2) * 11), y = Math.round(sw.y + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 8), o = Math.floor(this.t * 6 + i * 0.7) % 3; g.fillStyle = '#1a203038'; g.fillRect(x - 3, y + 34, 7, 2); g.fillStyle = '#2a1b26'; g.fillRect(x - 5, y - 1 + (o === 0 ? -2 : o === 2 ? 1 : 0), 4, 3); g.fillRect(x + 2, y - 1 + (o === 0 ? -2 : o === 2 ? 1 : 0), 4, 3); g.fillRect(x - 2, y - 1, 5, 4); g.fillStyle = '#ffffff'; g.fillRect(x - 4, y + (o === 0 ? -2 : o === 2 ? 1 : 0), 3, 1); g.fillRect(x + 2, y + (o === 0 ? -2 : o === 2 ? 1 : 0), 3, 1); g.fillRect(x - 1, y, 3, 2); } }
    // Der Rest liegt unter Wolken
    for (let q = qa - 1; q <= qe + 1; q++) for (let p = pa - 1; p <= pe + 1; p++) {
      const n = q * REIHE + p; if (drinnen(p, q) && meins.has(n) && !offen.has(q * 100 + p)) continue;
      if (drinnen(p, q) && rand1.has(n) && !offen.has(q * 100 + p)) { if (this.land === n) { g.strokeStyle = '#fff2a8'; g.setLineDash([6, 4]); g.lineDashOffset = -this.t * 12; g.strokeRect(p * CP + 2.5, q * CP + 2.5, CP - 5, CP - 5); g.setLineDash([]); } }
      else if (!heiter(p, q) && p >= pa && p <= pe && q >= qa && q <= qe) { const r = opt.ruhig ? 0 : Math.floor(this.t * 4) % CP, c = wolkendecke(); g.drawImage(c, 0, 0, CP - r, CP, p * CP + r, q * CP, CP - r, CP); if (r) g.drawImage(c, CP - r, 0, r, CP, p * CP, q * CP, r, CP); }
    }
    // Am Rand der Wolkendecke liegen Ballen, je weiter unten, desto weiter vorn
    for (let q = qa - 1; q <= qe + 1; q++) for (let p = pa - 1; p <= pe + 1; p++) if (heiter(p, q)) for (const [u0, v0, ux, uy, lx, ly] of [[0, -1, 0, 0, 1, 0], [-1, 0, 0, 0, 0, 1], [1, 0, 1, 0, 0, 1], [0, 1, 0, 1, 1, 0]] as const) {
      if (heiter(p + u0, q + v0)) continue;
      for (let i = 0; i <= 8; i++) { const a = zufall(p + 20, i, q * 4 + u0 + v0 * 2 + 90) , b = zufall(p + 20, i, q * 4 + u0 + v0 * 2 + 190), h = opt.ruhig ? 0 : Math.round(Math.sin(this.t * 0.5 + i * 1.7) * 1.4), weit = i % 2 ? 2 + a * 4 : (lx ? 7 : 12) + a * 5, x = (p + ux) * CP + lx * i * 20 + u0 * weit, y = (q + uy) * CP + ly * i * 20 + v0 * weit; if (x < x0 - 26 || x > x0 + lb + 26 || y < y0 - 20 || y > y0 + lh + 20) continue; g.drawImage(ballen((b * 5) | 0, 1), Math.round(x) - 23 + h * ly, Math.round(y) - 16 + h * lx); }
    }
    if (finster) this.nachts(g, finster, x0, y0, lb, lh, zeit); this.stimmung(g, z.feld ? this.provinz(this.x / F, this.y / F) : insel, dt, x0, y0, lb, lh, bebt, s.beben() === 2);
    le.leuchte(g, x0, y0, lb, lh); le.licht(g, x0, y0, lb, lh, this.nachtAn);
    this.flocken += ((opt.wetter && (winter || (zeit === 2 && this.bisWechsel() < 12)) ? 1 : 0) - this.flocken) * Math.min(1, dt * 0.25); const mod = (a: number, b: number): number => ((a % b) + b) % b; // Schnee und Regen hängen an der Welt, nicht am Bildschirm
    if (this.flocken > 0.03) { g.fillStyle = '#ffffff'; for (let i = 0; i < 90 * this.flocken; i++) { const q = zufall(i, 1, 90), w = zufall(i, 2, 90), u = mod(q * 997 + this.t * (6 + q * 8) + Math.sin(this.t + i) * 5 - x0, lb), y = mod(w * 991 + this.t * (18 + w * 16) - y0, lh); g.fillRect(x0 + (u | 0), y0 + (y | 0), i % 4 ? 1 : 2, i % 4 ? 1 : 2); } }
    this.nass += ((s.regen() && opt.wetter ? 1 : 0) - this.nass) * Math.min(1, dt * 0.8); if (this.nass > 0.03) { // Regen zieht langsam auf und ab
      g.globalAlpha = this.nass; g.fillStyle = '#28407030'; g.fillRect(x0, y0, lb, lh); g.fillStyle = '#d4ecff'; const n = Math.round((lb * lh) / 900);
      for (let i = 0; i < n; i++) { const q = zufall(i, 5, 90), w = zufall(i, 6, 90), f = 190 + w * 90, y = mod(w * 991 + this.t * f - y0, lh + 20), x = mod(q * 997 - this.t * f * 0.25 - x0, lb); g.globalAlpha = this.nass * (0.35 + q * 0.4); g.fillRect(x0 + (x | 0), y0 + (y | 0) - 10, 1, 4); g.fillRect(x0 + (x | 0) - 1, y0 + (y | 0) - 6, 1, 3); if (i % 3 === 0) { const t = (this.t * 2.5 + q * 7) % 1, r = Math.round(t * 3), u = Math.floor(zufall(i, Math.floor(this.t * 2.5 + q * 7), 91) * lb), v = Math.floor(zufall(i, Math.floor(this.t * 2.5 + q * 7), 92) * lh); g.fillRect(x0 + u - r, y0 + v, 1, 1); g.fillRect(x0 + u + r, y0 + v, 1, 1); } } g.globalAlpha = 1;
    }
    if (z.zeit < z.segenBis) { g.fillStyle = '#ffe07a18'; g.fillRect(x0, y0, lb, lh); if (Math.random() < dt * 30) this.funken.push({ x: x0 + Math.random() * lb, y: y0 + Math.random() * lh, vx: 0, vy: -14, t: 1, f: '#a8f4ff', schwer: false }); }
    maleRabea(g, s, this.t); maleWesen(g, s, this.t, this.treffer -= dt); maleKoenig(g, s, this.t, x0, y0, lb, lh); maleUnheil(g, s, this.t, x0, y0, lb, lh);
    // Bauvorschau
    if (this.bau) { // der beste freie Platz ist umrandet
      const k = this.bau + z.haeuser.length + '.' + z.land.length; if (this.platz.k !== k) this.platz = { k, o: s.besterPlatz(this.bau) }; const o = this.platz.o;
      if (o) { g.fillStyle = '#ffe07a40'; g.fillRect(o.x * F, o.y * F, 32, 32); g.strokeStyle = '#ffe07a'; g.setLineDash([5, 3]); g.lineDashOffset = -this.t * 10; g.strokeRect(o.x * F + 0.5, o.y * F + 0.5, 31, 31); g.setLineDash([]); }
    }
    if (this.bau) zeigeReichweite(g, s, this.bau, (p) => meins.has(p) || rand1.has(p));
    if (this.bau && (this.fest || this.maus.da)) {
      const m = this.welt(this.maus.x, this.maus.y), bx = this.fest?.x ?? Math.floor(m.x / F - 0.5), by = this.fest?.y ?? Math.floor(m.y / F - 0.5), nein = s.baubar(this.bau, bx, by), b = Bi.hausbild(this.bau, farbe, winter, 0, wuchs(s.startStufe(this.bau)), variante(this.bau, s.z.nr + 1)); g.globalAlpha = 0.8; g.drawImage(b, bx * F - 1, (by + 2) * F + 1 - b.height); g.globalAlpha = 1; g.fillStyle = nein ? '#ff3a3a50' : '#7cff6a40'; g.fillRect(bx * F, by * F, 32, 32); g.strokeStyle = nein ? '#ff6a5a' : '#d8ffb0'; g.strokeRect(bx * F + 0.5, by * F + 0.5, 31, 31);
      if (nein === 'Der Burghof bleibt frei') { g.fillStyle = '#ff3a3a38'; for (let y = by - 9; y < by + 9; y++) for (let x = bx - 9; x < bx + 9; x++) if (s.imHof(x, y)) g.fillRect(x * F, y * F, F, F); } // zeigt, wie weit der Hof reicht
      if (this.bau === 'traeger') { g.strokeStyle = '#fff2a8'; g.setLineDash([4, 3]); g.beginPath(); g.ellipse((bx + 1) * F, (by + 1) * F, traegerWeit(s.z) * F, traegerWeit(s.z) * F, 0, 0, 7); g.stroke(); g.setLineDash([]); }
    }
    this.schreibe(dt, kauf, d); if (!offen.size && !baut) this.bevorrate(zeit, pa, pe, qa, qe, klar);
  }
  /** Legt die Nacht als dunkle Folie über das Bild, Lichter brennen Löcher hinein. Im großen Dorf sind das Hunderte, dort flackern sie nur jedes dritte Bild */
  private nachts(g: CanvasRenderingContext2D, k: number, x0: number, y0: number, lb: number, lh: number, zeit: Zeit): void {
    const s = this.s, volksfarbe = STAEMME[s.z.stamm]!.farbe, c = this.dunkel, d = c.getContext('2d')!, wo = x0 + '.' + y0 + '.' + lb + '.' + lh, alt = wo === this.folieWo && this.t - this.folieAb < (grossdorf(s) > 0.4 ? 0.09 : 0.03) && this.t > this.folieAb; if (!alt) { this.folieWo = wo; this.folieAb = this.t; } if (c.width !== lb || c.height !== lh) { c.width = lb; c.height = lh; }
    const mix = (a: number, b: number, t: number): number => Math.round(a + (b - a) * t), tief = zeit === 3 ? [84, 100, 168] : [66, 78, 146], abend = [255, 190, 150], q = k < 0.4 ? k / 0.4 : (k - 0.4) / 0.6, f = k < 0.4 ? [mix(255, abend[0]!, q), mix(255, abend[1]!, q), mix(255, abend[2]!, q)] : [mix(abend[0]!, tief[0]!, q), mix(abend[1]!, tief[1]!, q), mix(abend[2]!, tief[2]!, q)];
    if (!alt) { d.setTransform(1, 0, 0, 1, 0, 0); d.globalCompositeOperation = 'source-over'; d.globalAlpha = 1; d.fillStyle = `rgb(${f.join()})`; d.fillRect(0, 0, lb, lh); d.globalCompositeOperation = 'lighter'; }
    const an = Math.max(0, (k - 0.35) / 0.65), licht = (x: number, y: number, r: number, farbe: string, hell = 1): void => { if (x < x0 - r || y < y0 - r || x > x0 + lb + r || y > y0 + lh + r) return; d.globalAlpha = Math.min(1, an * hell * (0.93 + Math.sin(this.t * 5 + x) * 0.07)); d.drawImage(Bi.schein(r, farbe), Math.round(x - x0 - r), Math.round(y - y0 - r)); };
    if (an && !alt) {
      for (const h of s.z.haeuser) { const w = wuchs(h.st), [lx, lu] = hausstellen(h.typ, volksfarbe, w, variante(h.typ, h.id))?.licht ?? MITTE, x = h.x * F - 1 + lx, y = (h.y + 2) * F + 1 - lu; if (h.typ === 'steinkreis') licht(x, y, 34, '#5fd4f0'); else if (h.typ === 'leuchtturm') licht(x, y, 54, '#ffe9a0'); else if (h.typ === 'kristallhuette' || h.typ === 'runenschmiede') licht(x, y, 34, '#b07aff'); else if (QUALM.has(h.typ) || h.typ === 'ziegelei') licht(x, y, 36, '#ff9a4a'); else licht(x, y, 24 + w * 3, '#ffc46a', h.typ === 'haus' || h.typ === 'backhaus' ? 1 : 0.8); if (w >= 2) licht(x, y - 15 - (w > 3 ? 8 : 0), 18, '#ffc46a', 0.8); }
      if (s.z.insel === 'grotte' || s.z.insel === 'feuer' || s.z.feld) { // Kristalle und Lava leuchten von selbst
        const mein = new Set(s.z.land); for (let y = Math.max(0, Math.floor(y0 / F) - 1); y < Math.min(B, (y0 + lh) / F + 1); y++) for (let x = Math.max(0, Math.floor(x0 / F) - 1); x < Math.min(B, (x0 + lb) / F + 1); x++) { const lava = s.gegend('feuer', x, y); if (!lava && !s.gegend('grotte', x, y)) continue; const i = y * B + x, n = s.karte.natur[i]!, p = stueckVon(x, y); if (zufall(x, y, 33) > (lava ? 0.25 : 0.7) || !(mein.has(p) || s.kaufbar(p))) continue; if (lava ? s.karte.boden[i]! <= FLACH : n && n !== BLUME && !s.hausAuf(x, y) && !s.leerBis(x, y)) licht(x * F + 8, y * F + 4, lava ? 30 : 17, lava ? '#ff8a3a' : n === EICHE ? '#a87af0' : n === TANNE ? '#4fd0e0' : '#e080d0', 0.75); }
      }
      for (const [x, y, r, f] of festlichter(s)) licht(x, y, r, f);
      for (const [x, y, da] of schutzlichter(s, this.t)) licht(x, y, 26, '#ff9a4a', da);
      for (const [x, y] of zierlichter(s)) licht(x, y, 40, '#ffd070'); for (const [x, y] of besuchslichter(s)) licht(x, y, 26, '#7fe8e0');
      for (const [x, y, f] of ruinenlicht(s)) licht(x, y, 40, f);
      for (const [x, y, r, f, da] of this.leben.lichter()) licht(x, y, r, f, da);
      licht(45 * F, 44 * F, 58, '#ffc46a'); licht(45 * F, 46 * F, 26, '#ffc46a', 0.7); if (s.z.mal >= s.malStufen()) licht(48 * F, 45 * F - 6, 46 + Math.min(12, s.z.feuer) * 6, '#ffe08a'); for (const q of this.segler) licht(q.x, q.y, 34, '#ffc46a', Math.min(1, q.t / 2, (9 - q.t) / 2));
      for (const p of this.alltag.sichtbar) if (p.laterne) licht(p.x + (p.links ? -6 : 6), p.y - 4, 24, '#ffc870', 0.9 * p.da); for (const b of this.boote) licht(b.x, b.y - 2, 20, '#ffc46a', 0.9); if (s.z.hirsch) licht(s.z.hirsch.x * F + 8, s.z.hirsch.y * F + 6, 30, '#ffe27a');
    }
    g.globalCompositeOperation = 'multiply'; g.drawImage(c, x0, y0);
    if (an) { g.globalCompositeOperation = 'lighter'; const b = Bi.schein(20, '#ff9a3c'); for (const h of s.z.haeuser) { const [lx, lu] = hausstellen(h.typ, volksfarbe, wuchs(h.st), variante(h.typ, h.id))?.licht ?? MITTE, x = h.x * F - 21 + lx, y = (h.y + 2) * F - 19 - lu; if (h.typ === 'steinkreis' || x < x0 - 40 || y < y0 - 40 || x > x0 + lb || y > y0 + lh) continue; g.globalAlpha = an * (0.24 + Math.sin(this.t * 4 + h.id * 2) * 0.03) * (1 - enge(s, h.x + 1, h.y + 1) * 0.55); g.drawImage(b, x, y); } }
    g.globalCompositeOperation = 'source-over';
    if (an && zeit < 2 && !s.regen()) for (let i = 0; i < 40; i++) { // Glühwürmchen
      const p = s.z.land[i % s.z.land.length]!, h = Math.sin(this.t * 1.7 + i * 2.3); if (h < 0) continue; const x = (p % REIHE) * CP + zufall(i, 7, 5) * CP + Math.sin(this.t * 0.4 + i) * 14, y = ((p / REIHE) | 0) * CP + zufall(i, 8, 5) * CP + Math.cos(this.t * 0.55 + i * 3) * 10;
      g.globalAlpha = h * an * 0.35; g.fillStyle = '#c8ff6a'; g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3); g.globalAlpha = h * an; g.fillStyle = '#f4ffb0'; g.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
    g.globalAlpha = 1;
  }
  private meins = new Set<number>();
  /** Fallende Blätter und Blüten, Libellen am Ufer */
  private lebe(g: CanvasRenderingContext2D, x0: number, y0: number, lb: number, lh: number, zeit: Zeit, hell: boolean): void {
    if (zeit < 2 && hell) this.libellen.forEach(([a, b], i) => { if (a < x0 - 40 || a > x0 + lb + 40 || b < y0 - 40 || b > y0 + lh + 40) return; const r = this.t * 0.45 + i * 0.7, n = Math.floor(r), k = Math.min(1, (r - n) * 5), o = (m: number, q: number): number => (zufall(m, i, q) - 0.5) * 34, x = Math.round(a + o(n, 5) + (o(n + 1, 5) - o(n, 5)) * k), y = Math.round(b + (o(n, 6) + (o(n + 1, 6) - o(n, 6)) * k) * 0.6 + Math.sin(this.t * 3) * 1); // steht still, dann ein Satz
      g.fillStyle = '#1a203038'; g.fillRect(x - 2, y + 9, 5, 1); g.fillStyle = '#dff8ff'; if (Math.floor(this.t * 14) % 2) { g.fillRect(x - 1, y - 2, 1, 2); g.fillRect(x + 1, y - 2, 1, 2); g.fillRect(x - 1, y + 1, 1, 2); g.fillRect(x + 1, y + 1, 1, 2); } else { g.fillRect(x - 1, y - 1, 3, 1); g.fillRect(x - 1, y + 1, 3, 1); } g.fillStyle = i % 2 ? '#2fa0c8' : '#d8584a'; g.fillRect(x - 3, y, 6, 1); g.fillStyle = '#2a1b26'; g.fillRect(x + 3, y, 1, 1); });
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
  private nass = 0; /** Wie dicht es schneit */ private flocken = 0; private wandel = new Wandel(); private pfuetzen = new Pfuetzen();
  readonly leben = new Leben();
  /** Antippen: Tier oder Mensch hüpft; gibt das Geräusch dazu zurück */
  tippe(px: number, py: number): [string, number, number] | null { const m = this.welt(px, py); const le = this.leben; le.gruss = null; const stueck = stueckBei(this.s, m.x, m.y); if (stueck) { stueckSpricht(this.s, this.alltag, stueck); return null; } if (puppeBei(this.s, m.x, m.y)) { puppeSpricht(this.s, this.alltag); return null; } const spur = faehrteBei(this.s, m.x, m.y); if (spur) { faehrteSpricht(this.s, this.alltag, spur); return null; } const besuch = besuchBei(this.s, m.x, m.y); if (besuch) { besuchSpricht(this.s, this.alltag, besuch); return null; } const r = le.tippe(m.x, m.y, this.alltag.sichtbar, this.zeit() === 3 ? [] : this.vieh); if (!this.s.hausAuf(Math.floor(m.x / F), Math.floor(m.y / F))) gruesse(this.s, this.alltag, le.gruss, m.x, m.y, this.nass, this.zeit() === 3); return r; }
  private schatten(x: number, y: number, r: number): void { const g = this.g; g.fillStyle = '#1a203044'; schattenfleck(g, Math.round(x), Math.round(y), Math.round(r)); }
  private beschrieben = true; // steht noch etwas auf der Schriftebene?
  private text(t: string, x: number, y: number, f: string, gr: number): void { t = sage(t); const g = this.go; this.beschrieben = true; g.font = `${gr}px Pixel, monospace`; g.lineWidth = Math.max(3, gr * 0.22); g.strokeStyle = '#2a1b26'; g.lineJoin = 'round'; g.strokeText(t, x, y); g.fillStyle = f; g.fillText(t, x, y); }
  /** Schrift in voller Auflösung über dem Pixelbild */
  private schreibe(dt: number, rand1: Set<number>, d: number): void {
    const g = this.go, s = this.s, gr = Math.round(20 * d); this.zeigePfeil(d);
    // Stehen nur Schilder da und ruht die Karte, reicht viermal je Sekunde
    const wo = this.raste(this.x) + '.' + this.raste(this.y) + '.' + this.zoom + '.' + this.land + this.schilder + this.pfeil + '.' + this.schau + !!s.z.kampf + rand1.size + '.' + s.z.land.length, still = !this.schrift.length && !this.alltag.spruch && !this.bau && wo === this.schildWo && this.t - this.schildAb < 0.25; if (still) { this.erzaehle(dt, d); return; } this.schildWo = wo; this.schildAb = this.schrift.length || this.alltag.spruch || this.bau ? -9 : this.t;
    if (this.beschrieben) { g.clearRect(0, 0, this.o.width, this.o.height); this.beschrieben = false; } g.imageSmoothingEnabled = false; g.textBaseline = 'middle';
    const pf = this.pfeil, zeigt = pf ? Math.floor(pf[1] * F / CP) * REIHE + Math.floor(pf[0] * F / CP) : -1; if (!this.schau && !s.z.kampf) { const l = CP * this.zoom, zu = 14 * this.zoom, leinen = { g, d, text: (t: string, x: number, y: number, f: string, gr: number) => this.text(t, x, y, f, gr) }; for (const p of [...rand1].filter((q) => this.schilder || q === this.land || q === zeigt).sort((a, b) => +(a === this.land) - +(b === this.land))) {
      const sp = (p % REIHE) * CP, ze = ((p / REIHE) | 0) * CP, a = this.schirm(sp, ze); if (a.x > this.o.width || a.y > this.o.height || a.x + l < 0 || a.y + l < 0) continue; this.beschrieben = true;
      landschild(s, p, true, this.schirm(sp + CP / 2, ze + CP / 2 + (s.karte.fund[p] ? 38 : hindernis(s, p) ? 34 : 10)), { l: Math.max(6 * d, a.x - zu), o: Math.max(16 * d, a.y - zu), r: Math.min(this.o.width - 6 * d, a.x + l + zu), u: Math.min(this.o.height - 6 * d, a.y + l + zu) }, this.sperren, leinen); g.textAlign = 'left';
    } }
    if (s.z.feld) for (let p = 0; p < 9; p++) if (p !== HEIMAT && (s.frei(p) || s.angreifbar(p))) { const o = festung(p), m = this.schirm(o.x * F, (o.y + 1) * F - 112), q = PROVINZEN[p]!, frei = s.frei(p); if (m.x < -200 || m.y < -40 || m.x > this.o.width + 200 || m.y > this.o.height + 40) continue; g.textAlign = 'center'; this.text(q.burg, m.x, m.y, frei ? '#c8ff9a' : '#ffe9a8', gr * 1.2); if (!frei) this.text(s.z.feld.krieg?.p === p ? 'Wird belagert' : s.bestanden(p) ? s.reicht(s.kriegPreis(p)) ? 'Bereit zum Angriff' : 'Prüfung bestanden' : `Prüfung: ${Math.min(q.ziel, q.wert(s))} von ${q.ziel}`, m.x, m.y + gr * 1.2, s.bestanden(p) ? '#ffd048' : '#d8ccff', gr); }
    if (this.bau && (this.fest || this.maus.da)) { const m = this.welt(this.maus.x, this.maus.y), bx = this.fest?.x ?? Math.floor(m.x / F - 0.5), by = this.fest?.y ?? Math.floor(m.y / F - 0.5), nein = s.baubar(this.bau, bx, by), q = this.schirm((bx + 1) * F, by * F - 16); g.textAlign = 'center'; const k = s.lage(this.bau, bx, by) * (1 + s.traegerBei(bx, by)); this.text(nein ?? (DEF[this.bau].raus ? `${Math.round(k * 100)} %` : 'Hier bauen'), q.x, q.y, nein ? '#ff9a8a' : k >= 1.2 ? '#c8ff9a' : k >= 0.8 ? '#fff2a8' : '#ffc07a', gr * 1.25); const wort = nein ? null : ortswort(s, this.bau, bx, by); if (wort) this.text(wort.text, q.x, q.y - gr * 1.4, wort.gut ? '#c8ff9a' : '#ff9a8a', gr); }
    g.textAlign = 'left';
    for (const q of this.schrift) { q.t += dt; const m = this.schirm(q.x, q.y - q.t * 22), gg = gr * (q.gross ? 1.6 : 1.1) * (q.t < 0.1 ? 0.7 + q.t * 4 : 1); g.globalAlpha = Math.min(1, (q.gross ? 2.2 : 1.1) - q.t) ; if (g.globalAlpha <= 0) continue; g.font = `${gg}px Pixel, monospace`; const b = g.measureText(q.text).width + (q.bild ? gg * 1.3 : 0); this.text(q.text, m.x - b / 2, m.y, q.f, gg); if (q.bild) { const e = q.bild.width * Math.max(1, Math.round((gg * 1.25) / q.bild.width)); g.drawImage(q.bild, Math.round(m.x + b / 2 - gg * 1.1), Math.round(m.y - e / 2), e, e); } }
    g.globalAlpha = 1; if (maleSpruch(g, this.alltag, (x, y) => this.schirm(x, y), gr, this.zoom, this.o.width, this.o.height, this.sperren)) this.beschrieben = true; this.schrift = this.schrift.filter((q) => q.t < (q.gross ? 2.2 : 1.1));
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
    const s = this.s; this.uhr -= dt; if (this.uhr < 0 && s.z.haeuser.length) { this.uhr = Math.max(0.6 + grossdorf(s) * 0.8, 1.8 / Math.sqrt(s.z.haeuser.length)); const h = s.z.haeuser[(Math.random() * s.z.haeuser.length) | 0]!, r = DEF[h.typ].raus; if (r && this.zoom >= 2 * d) { const w = WAREN.find((q) => r[q])!, n = r[w]! * s.kraft(h) * (s.last.get(h.id) ?? 1) * 2; if (n > 0.05) this.sage((h.x + 1) * F, h.y * F - 8, '+' + kurz(n), Bi.zeichen(w)); } }
  }
}
