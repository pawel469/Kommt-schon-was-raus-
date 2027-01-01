// Leben im Dorf: Kleinkram an den Häusern, kleine Ecken dazwischen, Leute bei der Arbeit, Tiere, Rauch, Wolkenschatten und warmes Licht.
// Alles nur fürs Auge: Wo etwas steht, folgt fest aus Ort und Saat, es blockiert nichts und weicht, sobald dort gebaut wird.
import { KASTEN, kastenDa } from './vitrine.ts';
import type { Typ } from './daten.ts';
import { JAHR, WINTER, tagzeit, wuchs } from './daten.ts';
import { HEIMAT, festung } from './festland.ts';
import { B, BLUME, EICHE, FLACH, GRAS, SAND, TANNE, zufall } from './karte.ts';
import * as L from './lebenbild.ts';
import type { Aussehen, Haltung } from './lebenbild.ts';
import { leinwand } from './bilder.ts';
import { Blende } from './blende.ts';
import { enge, mattbild, mattding } from './dichte.ts';
import type { Zeit } from './bilder.ts';
import { opt } from './optionen.ts';
import { freierWeg } from './tierweg.ts';
import type { Spiel } from './regeln.ts';

const F = 16; type G = CanvasRenderingContext2D; type Leg = (y: number, f: () => void) => void;
/** Höchstens so viel von allem, damit es auch auf dem Tablet flüssig bleibt */
const MAX = { ecken: 9, laternen: 12, leute: 16, tiere: 26, rauch: 90 };
interface Ding { x: number; y: number; id: string; art: 'kram' | 'ecke'; n: number; matt?: number }
interface Fleck { x: number; y: number; b: number; h: number; art: number }
export type Rolle = 'hacker' | 'schmied' | 'feger' | 'wache' | 'gaertner' | 'futter' | 'haendler' | 'schwatz' | 'angler' | 'sitz' | 'fang';
/** Wer etwas tut. dreh: schaut nach links, ph: eigener Takt, nr: der wievielte in seiner Gruppe */
export interface Mensch { x: number; y: number; rolle: Rolle; dreh: boolean; ph: number; nr: number; a: Aussehen; k: string; blase: string; sx: number; sy: number }
interface Tier { x: number; y: number; zx: number; zy: number; hx: number; hy: number; weit: number; ruhe: number; art: number; farbe: number; links: boolean; ph: number; flucht: number; huepf: number; oft: number }
/** weg: -1 am Boden, sonst Sekunden in der Luft */
interface Vogel { x: number; y: number; vx: number; vy: number; weg: number; ph: number }
interface Wolke { x: number; y: number; vx: number; vy: number; t: number; art: number; f: number }
/** Was neben welchem Haus herumsteht */
const NEBEN: Record<Typ, string[][]> = {
  haus: [['brennholz', 'topf'], ['fass', 'korb', 'topf'], ['bank', 'topf'], ['brennholz', 'eimer', 'topf'], ['kisten', 'topf']], holzfaeller: [['stapel', 'klotz', 'spaene']], steinbruch: [['quader', 'schubkarre']], hof: [['heu', 'kanne', 'trog'], ['heu', 'trog', 'sack']],
  fischer: [['netz', 'fische', 'fass']], saegewerk: [['bretter', 'stapel', 'spaene']], backhaus: [['saecke', 'brote'], ['saecke', 'brote', 'fass']], traeger: [['kisten', 'fass', 'sack']], markt: [['kisten', 'korb', 'saecke']], kohlemine: [['kohle', 'schubkarre']], erzmine: [['erz', 'schubkarre']], goldmine: [['gold', 'schubkarre']],
  schmelze: [['amboss', 'kohle', 'eimer']], stahlwerk: [['amboss', 'kohle', 'erz']], kaserne: [['puppe', 'waffen']], steinkreis: [], schaeferei: [['wolle', 'trog', 'heu']], weberei: [['tuch', 'wolle']], koehler: [['kohle', 'stapel']], lehmgrube: [['lehm', 'eimer']], ziegelei: [['ziegel', 'lehm']], glashuette: [['flaschen', 'kisten']],
  goldschmied: [['kiste', 'topf']], kristallhuette: [['kristall', 'kiste']], badehaus: [['eimer', 'topf', 'bank']], taucher: [['seil', 'fass']], jagdhuette: [['fell', 'stapel']], leuchtturm: [['seil', 'fass']], windmuehle: [['saecke', 'schubkarre']], runenschmiede: [['amboss', 'kristall']], herberge: [],
};
/** Was beim Zuschlagen wegfliegt */
const SPLITTER: Partial<Record<Rolle, string[]>> = { hacker: ['#eec98a', '#c98d52'], schmied: ['#ffe07a', '#ff8a2f'], wache: ['#ffe58a', '#e0b050'], gaertner: ['#8a5c3c', '#6b4430'] };
/** Ecken zwischen den Häusern: Breite und Höhe in Feldern, wie oft */
const ECKEN: [string, number, number, number][] = [['beet', 3, 2, 3], ['huehner', 3, 2, 3], ['waesche', 3, 1, 2], ['spiel', 3, 2, 2.4], ['stand', 2, 2, 1.6], ['karren', 2, 1, 1.6], ['pferch', 3, 2, 1.4], ['plausch', 2, 1, 2], ['feuer', 3, 2, 1.4]];

export class Leben {
  private s!: Spiel; private k = ''; private seit = 0; private t = 0; private dt = 0; private zeit: Zeit = 0; private dinge: Ding[] = []; private flecken: Fleck[] = []; private leute: Mensch[] = []; private tiere: Tier[] = []; private voegel: Vogel[] = []; private vogelUhr = 2; private rauchend: Wolke[] = [];
  private laternen: [number, number][] = []; private feuer: [number, number][] = []; private da = 1; private wach = 1; private finster = 0; private nass = 0; private huepf = new Map<object, number>(); private maus = { x: -1e4, y: -1e4 }; private eier: { x: number; y: number; t: number }[] = []; private zu = new Uint8Array(B * B); private bau = false; /** Wird umgeräumt, blendet alles sanft über */ private sanft = new Blende<Ding>(); private boeden = new Blende<Fleck>(); private lampen = new Blende<{ x: number; y: number; feuer: boolean }>(); private ort = '';
  private wechsle(s: Spiel): void { this.s = s; this.ort = ''; this.k = ''; this.tiere = []; this.voegel = []; this.rauchend = []; this.eier = []; this.huepf.clear(); }
  /** Zählt mit, wie oft umgeräumt wurde */ nr = 0; /** Wer zuletzt angetippt wurde */ gruss: Mensch | null = null;
  /** Steht auf diesem Feld etwas, durch das niemand gehen soll? */ belegt = (k: number): boolean => !!this.zu[k];
  /** Der Wind weht mal stärker, mal schwächer, immer nach rechts */
  wind(): number { return 7 + Math.sin(this.t * 0.13) * 4 + Math.sin(this.t * 0.41) * 2; }

  // ---------- Wo steht was? ----------
  /** Was beim Ordnen je Feld schon nachgesehen ist, 0: noch nicht, 1: ja, 2: nein. Dieselben Felder werden dabei viele Male gefragt */
  private platz = new Uint8Array(B * B); private bebaut = new Uint8Array(B * B);
  private steht(x: number, y: number): boolean { const i = y * B + x; if (x < 0 || y < 0 || x >= B || y >= B) return !!this.s.hausAuf(x, y) || this.s.inBurg(x, y); return (this.bebaut[i] ||= this.s.hausAuf(x, y) || this.s.inBurg(x, y) ? 1 : 2) === 1; }
  private frei(x: number, y: number): boolean {
    if (x < 1 || y < 1 || x >= B - 1 || y >= B - 1) return false; const i = y * B + x, s = this.s, b = s.karte.boden[i]!, n = s.karte.natur[i]!;
    return (this.platz[i] ||= b >= SAND && b <= GRAS && (!n || n === BLUME) && !this.steht(x, y) && s.mein(x, y) ? 1 : 2) === 1 && !this.zu[i];
  }
  /** Nichts darf hinter einem Haus oder der Burg verschwinden */
  private offen(x: number, y: number, weit = 3): boolean { for (let j = 1; j <= weit; j++) if (this.steht(x, y + j)) return false; const n = this.s.karte.natur[(y + 1) * B + x]; return n !== EICHE && n !== TANNE; }
  /** Ein freier Platz für eine Ecke in diesem Kästchen, bei gleicher Saat immer derselbe */
  private suche(X: number, Y: number, e: readonly [string, number, number, number], q: number, pfadfeld: Uint8Array): [number, number] | null {
    let best: [number, number] | null = null, g = 9; for (let v = 0; v < 25; v++) { const x = X + (v % 5), y = Y + ((v / 5) | 0), k = zufall(v, q, this.s.z.saat % 99991); if (k >= g) continue; let ok = true; for (let b = 0; b < e[2] && ok; b++) for (let a = 0; a < e[1] && ok; a++) ok = this.frei(x + a, y + b) && !pfadfeld[(y + b) * B + x + a] && (b < e[2] - 1 || this.offen(x + a, y + b, 2)); if (ok) { g = k; best = [x, y]; } } return best;
  }
  private ordne(weg: readonly (readonly number[])[]): void {
    const s = this.s, z = s.z, sa = z.saat % 99991, alt = this.tiere; this.dinge = []; this.flecken = []; this.leute = []; this.laternen = []; this.feuer = []; this.zu.fill(0); this.platz.fill(0); this.bebaut.fill(0); if (kastenDa(s)) this.platz[KASTEN.y * B + KASTEN.x - 1] = this.platz[KASTEN.y * B + KASTEN.x + KASTEN.b] = 2; for (const h of z.haeuser) if (h.typ === 'herberge') for (let v = 1; v < 4; v++) for (let u = -1; u < 3; u++) if (h.x + u >= 0 && h.x + u < B && h.y + v < B) this.platz[(h.y + v) * B + h.x + u] = 2; /* vor der Herberge steht der Gast, dort stellt niemand etwas hin */ const sperre = (x: number, y: number): void => { this.zu[y * B + x] = 1; }, neu: Tier[] = [];
    for (let y = 46; y < 49; y++) for (let x = 41; x < 50; x++) sperre(x, y); for (const q of [...z.zier.da, ...z.besuch.da]) for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) sperre(q.x + u, q.y + v); // Burghof und Dorfwünsche behalten ihren Platz
    if (z.feld) for (let p = 0; p < 9; p++) if (p !== HEIMAT) { const f = festung(p); for (let v = -6; v < 6; v++) for (let u = -5; u < 5; u++) sperre(f.x + u, f.y + v); }
    const tier = (art: number, x: number, y: number, weit: number, n: number): void => { if (neu.length >= MAX.tiere) return; const da = alt.find((q) => q.art === art && q.hx === x && q.hy === y && !neu.includes(q)); neu.push(da ?? { x: x + (zufall(n, 1, 5) - 0.5) * weit, y: y + (zufall(n, 2, 5) - 0.5) * weit * 0.5, zx: x, zy: y, hx: x, hy: y, weit, ruhe: zufall(n, 3, 5) * 4, art, farbe: (zufall(x | 0, y | 0, n) * 6) | 0, links: n % 2 > 0, ph: n * 1.7, flucht: 0, huepf: 0, oft: 0 }); };
    const wer = (rolle: Rolle, x: number, y: number, dreh: boolean, n: number, blase = '', nr = 0, kind = false): void => { if (this.leute.length < MAX.leute) this.leute.push({ x, y, rolle, dreh, ph: zufall(n, 7, sa) * 9, nr, a: L.aussehen(n + sa, kind), k: n + sa + (kind ? 'k' : ''), blase, sx: x, sy: y }); };
    const pfad: [number, number][] = []; for (const q of weg) if (q.length < 4) pfad.push([q[0]!, q[1]!]); else for (let i = 0; i < 3; i++) pfad.push([(q[0]! + ((q[2]! - q[0]!) * i) / 2) / F, (q[1]! + ((q[3]! - q[1]!) * i) / 2) / F]); // Punkte in Feldern oder Wegstücke von a nach b in Weltpixeln
    const pfadfeld = new Uint8Array(B * B); for (const [x, y] of pfad) pfadfeld[Math.floor(y) * B + Math.floor(x)] = 1;
    // Der Burghof bleibt leer, wird aber zum Dorfplatz: festgetretene Erde, spielende Kinder, ab und zu ein Schwatz
    const n0 = z.haeuser.length; if (n0) this.flecken.push({ x: 44.8 * F, y: 47.4 * F, b: n0 > 5 ? 112 : 78, h: n0 > 5 ? 36 : 26, art: sa % 3 }); if (n0 > 2) { for (let i = 0; i < 3; i++) wer('fang', 44.4 * F, 48.2 * F, false, 900 + i, i ? '' : 'stern', i, true); tier(2, 43 * F, 48.4 * F, 50, 900); } if (n0 > 6) { const leer = (x: number, y: number): boolean => !s.karte.natur[y * B + x] && !s.hausAuf(x, y), o = [48, 42].find((x) => [0, 1].every((u) => leer(x + u, 48) && leer(x + u, 49) && !s.hausAuf(x + u, 50))); if (o) { wer('schwatz', (o + 0.5) * F, 48.7 * F, false, 910, 'note', 0); wer('schwatz', (o + 1.4) * F, 48.8 * F, true, 911, 'herz', 1); } }
    // Die großen Ecken: je Kästchen von 5 × 5 Feldern höchstens eine und nur, wo schon jemand wohnt
    const wohnt = new Uint16Array(324); for (let q = 0; q < 324; q++) if (((q % 18) * 5 - 42.5) ** 2 + (((q / 18) | 0) * 5 - 42.5) ** 2 < 64) wohnt[q] = 1;
    for (const h of z.haeuser) for (let v = Math.max(0, Math.floor((h.y - 8) / 5)); v < 18 && v * 5 < h.y + 5; v++) for (let u = Math.max(0, Math.floor((h.x - 8) / 5)); u < 18 && u * 5 < h.x + 5; u++) if ((h.x - 1.5 - u * 5) ** 2 + (h.y - 1.5 - v * 5) ** 2 < 36) wohnt[v * 18 + u]!++; // jedes Haus zählt in den Kästchen, deren Mitte keine 6 Felder weit weg ist
    const plaetze: { x: number; y: number; w: number; q: number; n: number }[] = [];
    for (let q = 0; q < 324; q++) {
      const X = (q % 18) * 5, Y = ((q / 18) | 0) * 5, rang = zufall(q, sa, 21), n = wohnt[q]!; if (!n || rang > 0.34 + n * 0.12) continue;
      let w = zufall(q, sa, 22) * ECKEN.reduce((a, e) => a + e[3], 0), i = 0; while (w > ECKEN[i]![3] && i < ECKEN.length - 1) w -= ECKEN[i++]![3];
      let best = this.suche(X, Y, ECKEN[i]!, q, pfadfeld); for (let v = 0; v < ECKEN.length && !best; v++) { i = (i + 1) % ECKEN.length; best = this.suche(X, Y, ECKEN[i]!, q, pfadfeld); }
      if (best) plaetze.push({ x: best[0], y: best[1], w: i, q, n: rang * 4 + Math.hypot(best[0] - 45, best[1] - 45) * 0.3 - Math.min(4, n) * 0.6 });
    }
    plaetze.sort((a, b) => a.n - b.n); const schon: number[] = [], orte: { x: number; y: number }[] = [];
    for (const p of plaetze) {
      if (orte.some((o) => Math.abs(o.x - p.x) < 5 && Math.abs(o.y - p.y) < 4)) continue; // Luft dazwischen
      if (schon.length >= Math.min(MAX.ecken, 1 + Math.ceil(z.haeuser.length / 2.5))) break; let w = p.w; while (schon.filter((i) => i === w).length > (schon.length > 5 ? 1 : 0)) { const n = ECKEN.findIndex((e, i) => !schon.includes(i) && e[1] <= ECKEN[p.w]![1] && e[2] <= ECKEN[p.w]![2]); if (n < 0) break; w = n; } // erst alles einmal, dann doppelt
      const [id, b, h] = ECKEN[w]!, x = p.x * F + (b * F) / 2, y = (p.y + h) * F - 2, n = p.q * 31, neck = (u: number, v: number, kind: string, art: Ding['art'], m = 0): void => { this.dinge.push({ x: x + u, y: y + v, id: kind, art, n: m }); }; schon.push(w); orte.push(p);
      for (let v = -1; v < h; v++) for (let u = 0; u < b; u++) sperre(p.x + u, p.y + v);
      if (id === 'beet') { neck(0, 0, 'beet', 'ecke', p.q % 3); wer('gaertner', x - 6, y - 8, p.q % 2 > 0, n); }
      else if (id === 'huehner') { this.flecken.push({ x, y: y - 5, b: 52, h: 24, art: p.q % 3 }); neck(-14, -10, 'huehner', 'ecke'); neck(-3, -12, 'trog', 'kram'); wer('futter', x + 18, y - 6, true, n, 'huhn'); for (let i = 0; i < 4; i++) tier(0, x + 2, y - 2, 46, n + i); tier(1, x - 2, y, 20, n + 5); tier(1, x - 2, y, 20, n + 6); }
      else if (id === 'waesche') { neck(0, 0, 'waesche', 'ecke', p.q % 7); neck(18, 5, 'korb', 'kram'); }
      else if (id === 'spiel') { this.flecken.push({ x, y: y - 6, b: 40, h: 18, art: p.q % 3 }); neck(-16, -9, 'pferdchen', 'ecke'); neck(15, -10, 'schneemann', 'kram'); for (let i = 0; i < 3; i++) wer('fang', x, y - 4, false, n + i, i ? '' : 'stern', i, true); tier(2, x + 14, y, 40, n); }
      else if (id === 'stand') { this.flecken.push({ x, y: y - 1, b: 42, h: 16, art: p.q % 3 }); neck(0, -4, 'stand', 'ecke', p.q % 4); neck(-15, 3, 'saecke', 'kram'); wer('haendler', x + 3, y - 6, false, n, 'brot'); }
      else if (id === 'karren') { this.flecken.push({ x, y: y - 1, b: 40, h: 14, art: p.q % 3 }); neck(0, 0, 'karren', 'ecke', p.q % 2); neck(18, 3, p.q % 2 ? 'sack' : 'kiste', 'kram'); }
      else if (id === 'pferch') { neck(0, 0, 'pferch', 'ecke'); neck(-13, -20, 'trog', 'kram'); for (let i = 0; i < 2; i++) tier(4, x + 2, y - 9, 16, n + i); }
      else if (id === 'plausch') { neck(-9, -7, 'bank', 'kram'); neck(12, -6, 'fass', 'kram'); wer('schwatz', x - 7, y, false, n, 'note', 0); wer('schwatz', x + 6, y + 1, true, n + 1, 'herz', 1); if (p.q % 2) tier(3, x + 12, y + 4, 26, n); }
      else { this.flecken.push({ x, y: y - 7, b: 50, h: 26, art: p.q % 3 }); this.feuer.push([x, y - 8]); neck(0, -4, 'feuer', 'ecke'); neck(-18, -2, 'stamm', 'ecke'); neck(18, -2, 'stamm', 'ecke'); wer('sitz', x - 17, y - 3, false, n, 'note', 0); wer('sitz', x + 17, y - 3, true, n + 1, 'stern', 1); tier(2, x + 6, y + 6, 12, n + 3); }
    }
    // An jedem Haus steht seitlich ein kleines Grüppchen, dazu bei manchem jemand, der zupackt
    for (const h of z.haeuser) {
      const q = h.x * 91 + h.y, n = wuchs(h.st), l = NEBEN[h.typ]; if (!l.length) continue; const liste = l[(zufall(q, sa, 31) * l.length) | 0]!, erst = zufall(q, sa, 32) < 0.5 ? -1 : 1; if (h.typ === 'haus' && z.haeuser.length > 8 && zufall(q, sa, 33) < 0.25) continue; // manche Tür bleibt leer
      const e = enge(s, h.x + 1, h.y + 1); if (zufall(q, sa, 36) < e * 0.7) continue; // im Gedränge die meisten
      for (const [d, seite] of [[erst, true], [-erst, true], [erst, false], [-erst, false]] as const) { // am liebsten seitlich, sonst vorn an der Hausecke
        const x = seite ? (d < 0 ? h.x - 1 : h.x + 2) : d < 0 ? h.x : h.x + 1, y = seite ? h.y + 1 : h.y + 2; if (!this.frei(x, y) || !this.offen(x, y, 2) || (!seite && pfadfeld[y * B + x + d])) continue; sperre(x, y); const mx = seite ? x * F + 8 : d < 0 ? h.x * F + 1 : (h.x + 2) * F - 1, my = seite ? (h.y + 2) * F - 3 : (h.y + 2) * F + 7, zahl = Math.min(seite && n > 0 ? 3 : 2, liste.length, e > 0.5 ? 1 : 3);
        this.flecken.push({ x: mx - d, y: my, b: 26, h: 15, art: q % 3 });
        for (let i = 0; i < zahl; i++) { const id = liste[i]!; if (id === 'spaene') this.dinge.push({ x: mx - 1, y: my + 6, id, art: 'kram', n: 0 }); else this.dinge.push({ x: mx + (i === 0 ? -d * 2 : i === 1 ? d * 2 : -d * 5), y: my + (i === 0 ? -5 : i === 1 ? 3 : 5), id, art: 'kram', n: 0 }); }
        const tut: Rolle | '' = h.typ === 'holzfaeller' ? 'hacker' : ['schmelze', 'stahlwerk', 'runenschmiede'].includes(h.typ) ? 'schmied' : h.typ === 'kaserne' ? 'wache' : ''; if (tut && seite && this.frei(x + d, y)) { wer(tut, mx + d * 13, my + 4, d > 0, q); sperre(x + d, y); } break;
      }
      const vorn = this.frei(h.x, h.y + 2) && this.frei(h.x + 1, h.y + 2); if (vorn && (h.typ === 'haus' || h.typ === 'backhaus' || h.typ === 'markt') && zufall(q, sa, 34) < 0.45) wer('feger', (h.x + 1.5) * F, (h.y + 2) * F + 9, false, q + 7, 'sonne');
      if (h.typ === 'haus' && zufall(q, sa, 35) < 0.22) tier(3, (h.x + 0.4) * F, (h.y + 2) * F + 5, 30, q);
      if (h.typ === 'fischer') { let best = 99, o: [number, number, boolean] | null = null; for (let v = -4; v < 7; v++) for (let u = -5; u < 8; u++) { const x = h.x + u, y = h.y + v, k = Math.hypot(u, v); if (k >= best || !this.frei(x, y)) continue; for (const d of [1, -1]) if (s.karte.boden[y * B + x + d]! <= FLACH && s.karte.boden[y * B + x + d * 2]! <= FLACH) { best = k; o = [x, y, d < 0]; } } if (o) { wer('angler', o[0] * F + (o[2] ? 5 : 11), o[1] * F + 13, o[2], q + 3, 'fisch'); sperre(o[0], o[1]); this.dinge.push({ x: o[0] * F + (o[2] ? 14 : 2), y: o[1] * F + 13, id: 'eimer', art: 'kram', n: 0 }); } }
    }
    // Laternen am Weg, mit Abstand
    const viel = z.haeuser.length < 3 ? 0 : Math.min(MAX.laternen, 1 + Math.ceil(z.haeuser.length / 2)); for (const [x, y] of pfad) { if (this.laternen.length >= viel) break; for (const d of zufall(x * 9 | 0, y * 9 | 0, sa) < 0.5 ? [-1, 1] : [1, -1]) { const a = Math.floor(x) + d, b = Math.floor(y); if (this.laternen.some(([u, v]) => Math.hypot(u - a * F - 8, v - b * F - 14) < 5.5 * F) || pfadfeld[b * B + a] || !this.frei(a, b) || !this.offen(a, b, 2)) continue; sperre(a, b); this.laternen.push([a * F + 8, b * F + 14]); this.dinge.push({ x: a * F + 8, y: b * F + 14, id: 'laterne', art: 'kram', n: 0 }); break; } }
    this.tiere = neu; const still = mattding(s); for (const d of this.dinge) if (d.id !== 'laterne') d.matt = still;
    const ort = z.saat + z.insel; if (ort !== this.ort) { this.ort = ort; this.sanft.vergiss(); this.boeden.vergiss(); this.lampen.vergiss(); } this.sanft.stelle(this.dinge, (d) => d.id + d.x + ',' + d.y + ',' + d.n, this.t); this.boeden.stelle(this.flecken, (f) => [f.x, f.y, f.b, f.art].join(), this.t); this.lampen.stelle([...this.laternen.map(([x, y]) => ({ x, y, feuer: false })), ...this.feuer.map(([x, y]) => ({ x, y, feuer: true }))], (q) => q.x + ',' + q.y, this.t);
  }

  // ---------- Zeitlauf, einmal je Bild vor allem anderen ----------
  schritt(s: Spiel, dt: number, t: number, zeit: Zeit, pfad: readonly (readonly number[])[], finster: number, nass: number, maus: { x: number; y: number } | null, bau: boolean): void {
    if (s !== this.s) this.wechsle(s); const z = s.z; this.t = t; this.dt = dt; this.finster = finster; this.nass = nass; this.maus = maus ?? { x: -1e4, y: -1e4 }; this.bau = bau; this.seit -= dt;
    if (this.seit <= 0 || this.zeit !== zeit || !this.k.startsWith(z.haeuser.length + ':')) { this.seit = 0.7; this.zeit = zeit; let st = 0; for (const h of z.haeuser) st += wuchs(h.st) + h.x * 7 + h.y * 91; let zi = 0; for (const q of [...z.zier.da, ...z.besuch.da]) zi += q.x * 90 + q.y; const k = [z.haeuser.length + ':', z.land.length, st, zi, z.saat, z.insel, z.burg, pfad.length].join(); if (k !== this.k) { this.k = k; this.nr++; this.ordne(pfad); } }
    // Bei Gefahr verschwinden alle im Haus, nachts die meisten, bei Regen die Kinder
    const angst = z.kampf?.tobt || this.s.tobt() ? 0 : 1; this.da += (angst - this.da) * Math.min(1, dt * 2); this.wach = this.da * Math.max(0, Math.min(1, (0.75 - finster) * 4));
    for (const [k, v] of this.huepf) if (t - v > 0.9) this.huepf.delete(k); this.laufe(dt); this.fliege(dt);
    for (const q of this.rauchend) { q.t += dt; q.x += (q.vx + this.wind() * Math.min(1, q.t * 0.5)) * dt; q.y += q.vy * dt; q.vy *= 1 - dt * 0.35; } if (this.rauchend.length && this.rauchend[0]!.t > 4) this.rauchend = this.rauchend.filter((q) => q.t < 3.6); if (opt.ruhig) this.rauchend.length = 0;
    this.eier = this.eier.filter((e) => (e.t -= dt) > 0);
  }
  private laufe(dt: number): void {
    const nacht = this.finster > 0.6; for (const q of this.tiere) {
      const nah = Math.hypot(q.x - this.maus.x, q.y - 4 - this.maus.y); if (q.flucht > 0) q.flucht -= dt; if (nacht && q.art !== 3 && q.flucht <= 0) { q.ruhe = 1; continue; }
      if (q.art === 0 && nah < 9 && q.flucht <= 0) this.scheuche(q, this.maus.x, this.maus.y, 0.7);
      if (q.ruhe > 0) { q.ruhe -= dt; if (q.ruhe > 0) continue; for (let i = 0; i < 6; i++) { const x = q.hx + (Math.random() - 0.5) * q.weit, y = q.hy + (Math.random() - 0.5) * q.weit * 0.55; if (q.art === 1 || q.art === 4 || freierWeg(this.feldfrei, q.x, q.y, x, y, 3)) { q.zx = x; q.zy = y; break; } } }
      const dx = q.zx - q.x, dy = q.zy - q.y, l = Math.hypot(dx, dy), v = (q.flucht > 0 ? 46 : [9, 12, 20, 13, 6][q.art]!) * dt; if (l < v + 0.4) { q.ruhe = q.flucht > 0 ? 0.3 : 1 + Math.random() * [3, 1.5, 6, 9, 6][q.art]!; q.zx = q.x; q.zy = q.y; } else { q.x += (dx / l) * v; q.y += (dy / l) * v; q.links = dx < 0; q.ph += dt * (q.flucht > 0 ? 16 : 7); }
    }
  }
  private feldfrei = (a: number, b: number): boolean => a > 0 && b > 0 && a < B - 1 && b < B - 1 && this.s.karte.boden[b * B + a]! >= SAND && !this.s.hausAuf(a, b) && !this.s.inBurg(a, b);
  private betretbar(x: number, y: number): boolean { return this.feldfrei(Math.floor(x / F), Math.floor(y / F)); }
  private scheuche(q: Tier, x: number, y: number, t: number): void { const w = Math.atan2(q.y - y, q.x - x) + (Math.random() - 0.5); for (const r of [26, 16, 8]) { const u = q.x + Math.cos(w) * r, v = q.y + Math.sin(w) * r * 0.7; if (this.betretbar(u, v) && freierWeg(this.feldfrei, q.x, q.y, u, v, 3)) { q.zx = u; q.zy = v; q.ruhe = 0; q.flucht = t; return; } } }
  /** Spatzen picken am Weg und fliegen auf, wenn man ihnen zu nahe kommt */
  private fliege(dt: number): void {
    const weg = this.finster > 0.35 || this.da < 0.5; this.vogelUhr -= dt; if (!this.voegel.length) { if (this.vogelUhr > 0 || weg || this.zeit === 3 && Math.random() < 0.7) return; this.vogelUhr = 5; const f = this.flecken[(Math.random() * this.flecken.length) | 0]; if (!f || opt.ruhig) return; const x = f.x + (Math.random() - 0.5) * 60, y = f.y + 12 + Math.random() * 20; if (!this.betretbar(x, y)) return; for (let i = 0; i < 5; i++) this.voegel.push({ x: x + (Math.random() - 0.5) * 30, y: y + (Math.random() - 0.5) * 14, vx: 0, vy: 0, weg: -1, ph: i * 1.3 }); return; }
    let auf = false; for (const v of this.voegel) { if (v.weg < 0 && (weg || Math.hypot(v.x - this.maus.x, v.y - this.maus.y) < 20)) auf = true; if (v.weg < 0 && Math.random() < dt * 0.02) auf = true; if (v.weg > 0) { v.weg += dt; v.x += v.vx * dt; v.y += v.vy * dt; v.vy -= 16 * dt; } else if (Math.random() < dt * 0.8) { v.x += (Math.random() - 0.5) * 5; v.ph += 1; } }
    if (auf) this.scheucheVoegel(); if (this.voegel.every((v) => v.weg > 5)) { this.voegel = []; this.vogelUhr = 7 + Math.random() * 12; }
  }
  private scheucheVoegel(): void { const l = Math.random() < 0.5 ? -1 : 1; this.voegel.forEach((v, i) => { if (v.weg > 0) return; v.weg = 0.01; v.vx = l * (34 + i * 7); v.vy = -26 - (i % 3) * 7; }); }
  /** Was aus den Schornsteinen kommt (steigt mit -9, hält 1,8 s), wird zu weichen Wolken, die mit dem Wind ziehen */
  fange(funken: { x: number; y: number; vy: number; t: number; f: string; schwer: boolean }[], x0: number, y0: number, lb: number, lh: number): void {
    for (let i = funken.length - 1; i >= 0; i--) { const q = funken[i]!; if (q.schwer || q.vy !== -9 || q.t !== 1.8) continue; funken.splice(i, 1); if (q.x < x0 - 40 || q.x > x0 + lb || q.y < y0 - 10 || q.y > y0 + lh + 40) continue; const kohle = q.f === '#8a8096' ? 1 : 0; this.rauch(q.x, q.y, kohle); if (Math.random() < 0.6) this.rauch(q.x, q.y + 3, kohle); }
  }
  private rauch(x: number, y: number, art: number): void { if (opt.ruhig || this.rauchend.length >= MAX.rauch) return; this.rauchend.push({ x, y, vx: Math.random() * 2, vy: -12 - Math.random() * 3, t: 0, art, f: Math.random() }); }

  // ---------- Bild ----------
  /** Festgetretene Erde liegt unter allem anderen */
  boden(g: G, winter: boolean, x0: number, y0: number, lb: number, lh: number): void { for (const [f, da] of this.boeden.alle(this.t)) if (f.x > x0 - 30 && f.x < x0 + lb + 30 && f.y > y0 - 20 && f.y < y0 + lh + 20) { g.globalAlpha = 0.85 * da; g.drawImage(L.erde(f.b, f.h, winter, f.art, this.s.z.feld ? '' : this.s.z.insel), Math.round(f.x - f.b / 2), Math.round(f.y - f.h / 2)); } g.globalAlpha = 1; }
  lege(g: G, leg: Leg, x0: number, y0: number, lb: number, lh: number): void {
    const t = this.t, z = this.zeit, kaum = this.bau ? 0.45 : 1, sicht = (x: number, y: number): boolean => x > x0 - 28 && x < x0 + lb + 28 && y > y0 - 4 && y < y0 + lh + 34;
    for (const [d, da] of this.sanft.alle(t)) { if (!sicht(d.x, d.y) || (d.id === 'schneemann' && z !== 3)) continue; const n = d.id === 'waesche' ? d.n * 3 + (this.nass > 0.4 || z === 3 && this.finster > 0.5 ? 2 : opt.ruhig ? 0 : Math.floor(t * (0.8 + this.wind() * 0.1) + d.n) % 2) : d.n; leg(d.y / F, () => { const blass = kaum * da, b = mattbild(d.art === 'ecke' ? L.ecke(d.id, z, n) : L.kram(d.id, z), d.matt ?? 0); if (blass < 1) g.globalAlpha = blass; g.drawImage(b, Math.round(d.x) - (b.width >> 1), Math.round(d.y) - b.height + 3); if (blass < 1) g.globalAlpha = 1; if (d.id === 'feuer') this.flamme(g, Math.round(d.x), Math.round(d.y) - 7); }); }
    for (const e of this.eier) if (sicht(e.x, e.y)) leg(e.y / F, () => { const b = L.kram('ei', 0); g.drawImage(b, Math.round(e.x) - 3, Math.round(e.y) - 7 - Math.round(Math.max(0, Math.sin((20 - e.t) * 8)) * Math.max(0, e.t - 18.8) * 5)); });
    if (this.da > 0.05) for (const m of this.leute) if (Math.abs(m.x - x0 - lb / 2) < lb / 2 + 60 && Math.abs(m.y - y0 - lh / 2) < lh / 2 + 50) this.mensch(g, leg, m);
    const schlaf = this.finster > 0.6; for (const q of this.tiere) {
      if (!sicht(q.x, q.y)) continue; const drin = q.art < 2 || q.art === 4 ? this.wach : this.da; if (drin < 0.05) continue; const steht = q.ruhe > 0, h = q.art === 0 && q.flucht > 0 ? 3 : schlaf && q.art === 2 ? 2 : q.art === 3 ? (steht && (schlaf ? Math.sin(q.ph) > 0 : q.ruhe > 2) ? 2 : steht ? 0 : Math.floor(q.ph) % 2) : q.art === 2 && steht ? (q.ruhe > 3.5 ? 2 : Math.floor(t * 6) % 2 ? 3 : 0) : steht ? (Math.sin(t * 5 + q.ph) > 0.2 ? 2 : 0) : Math.floor(q.ph) % 2;
      const b = L.tierbild(q.art, q.farbe, h, q.links), y = Math.round(q.y) - this.hoch(q, 9); leg(q.y / F, () => { g.globalAlpha = drin; g.fillStyle = '#1a203040'; g.fillRect(Math.round(q.x - b.width * 0.35), Math.round(q.y) - 1, Math.round(b.width * 0.7), 2); g.drawImage(b, Math.round(q.x) - (b.width >> 1), y - b.height + 2); g.globalAlpha = 1; if (this.huepf.has(q)) this.blase(g, q.art === 0 ? 'ruf' : q.art === 3 ? 'herz' : q.art === 2 ? 'pfote' : 'herz', q.x, y - b.height + 1); else if (h === 2 && q.art > 1 && q.art < 4 && (t * 0.3 + q.ph) % 4 < 0.7) this.blase(g, 'zzz', q.x, y - b.height + 2); });
    }
    for (const v of this.voegel) if (v.weg < 0 && sicht(v.x, v.y)) leg(v.y / F, () => { g.fillStyle = '#1a203040'; g.fillRect(Math.round(v.x) - 2, Math.round(v.y), 5, 1); g.drawImage(L.tierbild(5, v.ph | 0, Math.sin(t * 6 + v.ph * 3) > 0.3 ? 2 : 0, (v.ph | 0) % 2 > 0), Math.round(v.x) - 4, Math.round(v.y) - 7); });
  }
  private hoch(o: object, k: number): number { const a = this.huepf.get(o); if (a === undefined) return 0; const q = (this.t - a) / 0.42; return q >= 2 ? 0 : Math.round(Math.abs(Math.sin(q * 3.14)) * k * (q > 1 ? 0.45 : 1)); }
  /** Wie hoch hüpft diese Figur gerade? Gilt auch für die Leute, die durchs Dorf laufen */
  sprung(o: object): number { return this.huepf.size ? this.hoch(o, 9) : 0; }
  /** Winkt sie der Maus zu? */
  private winkt(x: number, y: number): boolean { return Math.abs(x - this.maus.x) < 8 && this.maus.y > y - 22 && this.maus.y < y + 4; }
  /** Erhobener Arm über einer Figur, die sonst keinen eigenen dafür hat */
  private winke(g: G, x: number, y: number, kleid: string): void { const o = Math.floor(this.t * 7) % 2; x = Math.round(x); y = Math.round(y); g.fillStyle = '#2a1b26'; g.fillRect(x + 3, y - 17, 4 + o, 8); g.fillStyle = kleid; g.fillRect(x + 4, y - 14, 1, 5); g.fillStyle = '#f4c79a'; g.fillRect(x + 4 + o, y - 16, 2, 2); }
  /** Wer durchs Dorf läuft, winkt der Maus zu; angetipptes Vieh freut sich */
  gruesse(g: G, leg: Leg, leute: readonly { x: number; y: number; ruhe: number; was: string | null }[], vieh: readonly { x: number; y: number }[], kleid: string): void {
    for (const f of leute) if (this.winkt(f.x, f.y) && (f.ruhe > 0 || !f.was)) leg(f.y / F, () => this.winke(g, f.x, f.y, kleid));
    if (this.huepf.size) for (const v of vieh) if (this.huepf.has(v)) leg(v.y / F, () => this.blase(g, 'herz', v.x, v.y - 14));
  }
  private blase(g: G, was: string, x: number, y: number): void { const b = L.blase(was); g.drawImage(b, Math.round(x) - 5, Math.round(y) - 16 + (Math.floor(this.t * 2.5) % 2)); }
  private flamme(g: G, x: number, y: number): void { const an = this.finster > 0.2 ? 1 : 0.6; for (const [f, k] of [['#d8432f', 1], ['#ff8a2f', 0.76], ['#ffd048', 0.5], ['#fffbe0', 0.24]] as const) { g.fillStyle = f; const h = 11 * an * k; for (let i = 0; i < h; i++) { const q = i / h, b = Math.max(1, Math.round((1 - q) * 5 * k * (0.8 + Math.sin(q * 3.1) * 0.6))), o = opt.ruhig ? 0 : Math.round(Math.sin(this.t * 8 + i * 0.7) * q * 1.6); g.fillRect(x - b + o, y - i, b * 2, 1); } } if (Math.random() < this.dt * 1.4) this.rauch(x, y - 12, 0); }
  private mensch(g: G, leg: Leg, m: Mensch): void {
    const t = this.t + m.ph, naechtlich = m.rolle === 'sitz', da = naechtlich ? this.da : this.wach * (m.rolle === 'fang' || m.rolle === 'feger' ? 1 - this.nass * 0.95 : 1); if (da < 0.05) return; let x = m.x, y = m.y, h: Haltung = 'steh', ding = '', links = m.dreh, was = '', hop = 0; const winter = this.zeit === 3;
    const wetter = this.nass > 0.3 ? 'tropfen' : winter ? 'flocke' : this.zeit === 2 ? 'blatt' : 'sonne';
    switch (m.rolle) {
      case 'hacker': case 'schmied': case 'wache': case 'gaertner': { ding = m.rolle === 'hacker' ? 'axt' : m.rolle === 'schmied' ? 'hammer' : m.rolle === 'wache' ? 'schwert' : 'hacke'; const q = (t * (m.rolle === 'gaertner' ? 0.55 : 0.8)) % 1, pause = Math.sin(t * 0.21) > 0.72; if (m.rolle === 'gaertner') { x += Math.round(Math.sin(t * 0.12) * 2) * 6; if (winter) { ding = ''; h = 'steh'; break; } } if (pause) { was = Math.sin(t * 0.21) > 0.9 ? 'punkte' : ''; ding = ''; break; } h = q < 0.55 ? 'hoch' : 'runter'; if (q > 0.55 && q - this.dt * 0.8 <= 0.55) this.splitter.push([x + (links ? -13 : 13), y - 5, SPLITTER[m.rolle] ?? SPLITTER.gaertner!]); break; }
      case 'feger': { const w = Math.sin(t * 0.35); x += w * 11; links = Math.cos(t * 0.35) < 0; h = Math.floor(t * 3) % 2 ? 'feg' : 'feg2'; if (Math.abs(w) > 0.985) { h = 'steh'; was = wetter; } break; }
      case 'futter': { const q = (t * 0.45) % 1; h = q < 0.45 ? 'reck' : 'steh'; if (h === 'reck' && Math.floor(t * 4) % 2) ding = 'korn'; if ((t * 0.1) % 1 < 0.14) was = m.blase; break; }
      case 'haendler': h = (t * 0.22) % 1 < 0.3 ? 'wink' : 'steh'; links = Math.sin(t * 0.3) > 0; if ((t * 0.09) % 1 < 0.2) was = m.blase; break;
      case 'schwatz': { const u = Math.floor(this.t / 2.6 + m.x * 0.01), dran = u % 2 === m.nr; if (dran && u % 5 !== 4) { was = [m.blase, 'punkte', wetter, 'brot', 'herz', 'huhn'][(u >> 1) % 6]!; if (Math.floor(this.t * 3) % 2) h = 'reck'; ding = ''; if (h === 'reck') h = 'wink'; } else if ((u + m.nr) % 7 === 0) hop = Math.floor(this.t * 6) % 2; break; }
      case 'angler': h = 'sitz'; ding = 'angel'; if ((t * 0.07) % 1 < 0.16) was = (t * 0.07) % 2 < 1 ? 'punkte' : m.blase; break;
      case 'sitz': h = 'sitz'; ding = m.nr ? 'krug' : ''; if (((t * 0.11) + m.nr * 0.5) % 1 < 0.24) was = this.finster > 0.5 ? m.blase : wetter; y += 1; break;
      case 'fang': { const v = opt.ruhig ? 0 : 1, a = (w: number): [number, number] => { const s = w * 1.05 + Math.sin(w * 0.31) * 1.6; return [m.x + Math.cos(s) * 19 + Math.sin(s * 0.43) * 7, m.y + Math.sin(s * 1.13) * 8]; }, w = this.t * v + m.x * 0.1 - m.nr * 0.75, [px, py] = a(w), [qx] = a(w + 0.08), rast = (this.t + m.x) % 26 > 21; if (rast || !v) { x = m.x + (m.nr - 1) * 11; y = m.y + (m.nr % 2) * 3; hop = Math.floor(this.t * 5 + m.nr) % 2 * 2; h = 'wink'; if (!m.nr) was = winter ? 'flocke' : 'stern'; links = m.nr > 1; } else { x = px; y = py; links = qx < px; h = Math.floor(this.t * 8 + m.nr) % 2 ? 'geh' : 'geh2'; hop = Math.floor(this.t * 8 + m.nr) % 2; } break; }
    }
    m.sx = x; m.sy = y;
    if (this.winkt(x, y) && h !== 'sitz') { h = Math.floor(this.t * 6) % 2 ? 'wink' : 'steh'; ding = ''; was = 'herz'; } if (this.huepf.has(m)) { was = 'herz'; hop = 0; }
    const b = L.mensch(m.a, m.k, h, ding, links), Y = Math.round(y) - hop - this.hoch(m, 9), X = Math.round(x);
    leg(m.rolle === 'haendler' ? y / F - 1 : y / F, () => { g.globalAlpha = da; g.fillStyle = '#1a203040'; g.fillRect(X - 4, Math.round(y) - 2, 9, 3); g.drawImage(b, X - (links ? 12 : 11), Y - 23); if (winter && (t * 0.3) % 1 < 0.22) { g.globalAlpha = da * 0.6; g.fillStyle = '#ffffff'; const q = ((t * 0.3) % 1) * 14; g.fillRect(X + (links ? -7 - q : 5 + q), Y - 13 - (q >> 1), 2, 2); } g.globalAlpha = 1; if (was && da > 0.6) this.blase(g, was, x, Y - 20 + (m.a.kind ? 3 : 0)); });
  }
  /** Was beim Hacken und Schmieden wegspritzt, holt sich das Bild ab */
  splitter: [number, number, string[]][] = [];

  /** Rauch, Vögel in der Luft, was die Jahreszeit bringt, Wolkenschatten und das Licht des Tages */
  oben(g: G, x0: number, y0: number, lb: number, lh: number, fern: boolean): void {
    const t = this.t, z = this.zeit; for (const q of this.rauchend) { if (q.x < x0 - 12 || q.x > x0 + lb + 12) continue; const n = Math.min(3, Math.floor(q.t * 0.95 + q.f * 0.8)), b = L.rauchball(n, q.art); g.globalAlpha = Math.max(0, Math.min(0.46, (3.2 - q.t) * 0.17)) * (this.finster > 0.5 ? 0.7 : 1); g.drawImage(b, Math.round(q.x - b.width / 2 + Math.sin(q.t * 2.4 + q.f * 6) * 1.4), Math.round(q.y - b.height / 2)); } g.globalAlpha = 1;
    for (const v of this.voegel) if (v.weg > 0) { const h = Math.floor(t * 14 + v.ph) % 2 ? 3 : 1; g.fillStyle = '#1a203030'; g.fillRect(Math.round(v.x) - 2, Math.round(v.y + v.weg * 30), 5, 1); g.drawImage(L.tierbild(5, v.ph | 0, h, v.vx < 0), Math.round(v.x) - 4, Math.round(v.y) - 7); }
    if (opt.ruhig) return; const w = 9; // fester Zug, sonst springen Blätter und Wolken
    if (opt.wetter && !fern && this.nass < 0.5 && z < 3) { // hängt an der Welt, nicht am Bildschirm
      const n = Math.min(26, Math.round((lb * lh) / 5200)), W = lb + 40, H2 = lh + 40, mod = (a: number, b: number): number => ((a % b) + b) % b;
      for (let i = 0; i < n; i++) { const q = zufall(i, 3, 88), r = zufall(i, 4, 88), schwer = z === 2 ? 1 : z === 0 && i % 2 ? 0.7 : 0, sx = mod(q * 4999 + t * (w * (0.5 + r)) * (schwer ? 1.5 : 0.6) + Math.sin(t * (0.6 + r) + i) * (schwer ? 9 : 5) - x0, W) - 20 + x0, sy = mod(r * 4999 + t * (schwer ? 9 + q * 9 : -2 - q * 3) + Math.sin(t * 0.9 + i * 2) * 4 - y0, H2) - 20 + y0, X = Math.round(sx), Y = Math.round(sy), o = Math.floor(t * 3 + i) % 3;
        if (schwer) { g.globalAlpha = 0.95; g.fillStyle = z === 2 ? ['#e8842c', '#c8481f', '#f0b83c', '#a86a2c'][i % 4]! : ['#ffd0e2', '#ffffff', '#ffb0cc'][i % 3]!; if (z === 2) { g.fillRect(X, Y, o === 1 ? 2 : 3, o === 2 ? 1 : 2); g.fillStyle = '#7a3a18'; g.fillRect(X - 1, Y + 1, 1, 1); } else g.fillRect(X, Y, o === 1 ? 1 : 2, o === 2 ? 1 : 2); }
        else { g.globalAlpha = (0.35 + Math.sin(t * 1.3 + i * 1.9) * 0.35) * (1 - this.finster); if (g.globalAlpha > 0.05) { g.fillStyle = '#fff8c8'; g.fillRect(X, Y, 1, 1); if (i % 3 === 0) { g.fillRect(X, Y - 1, 1, 1); g.fillRect(X + 1, Y, 1, 1); } } } } g.globalAlpha = 1;
    }
    if (this.finster < 0.6 && opt.wetter) { const P = 330, u = t * 7, v = t * 2.4, a = (0.15 - this.finster * 0.2) * (z === 3 ? 0.8 : 1); if (a > 0.02) { g.globalAlpha = a; for (let q = Math.floor((y0 - v - 140) / P); q <= Math.floor((y0 + lh - v) / P); q++) for (let p = Math.floor((x0 - u - 250) / P); p <= Math.floor((x0 + lb - u) / P); p++) { const r = zufall(p, q, 71); if (r < 0.45) continue; g.drawImage(L.wolke((r * 100 | 0) % 3), Math.round(p * P + u + zufall(p, q, 72) * 80), Math.round(q * P + v + zufall(p, q, 73) * 150)); } g.globalAlpha = 1; } }
  }
  private glanz: { k: string; c: HTMLCanvasElement } | null = null;
  /** Goldenes Licht am Morgen und am Abend. Liegt über allem, auch über der Dämmerung */
  licht(g: G, x0: number, y0: number, lb: number, lh: number, nachtAn: boolean): void {
    if (!nachtAn || this.nass > 0.6 || this.s.dunkel()) return; const t = tagzeit(this.s.z.zeit), winter = this.s.z.zeit % JAHR >= WINTER, morgen = t > 112 ? (t - 112) / 8 : t < 14 ? 1 - t / 14 : 0, abend = t > 58 && t < 90 ? Math.min(1, (t - 58) / 14, (90 - t) / 8) : 0, k = Math.max(morgen, abend) * (1 - this.nass); if (k < 0.02) return;
    const n = [lb, lh, abend > morgen].join(); if (this.glanz?.k !== n) { const c = this.glanz?.c ?? leinwand(lb, lh); c.width = lb; c.height = lh; c.getContext('2d')!.drawImage(L.sonnenlicht(abend > morgen), 0, 0, lb, lh); this.glanz = { k: n, c }; } // einmal weich aufgezogen, danach nur noch kopiert
    g.globalAlpha = k * (winter ? 0.2 : 0.3); g.drawImage(this.glanz.c, x0, y0); g.globalAlpha = 1;
  }
  /** Lichter für die dunkle Folie der Nacht: Ort, Größe, Farbe */
  *lichter(): Generator<[number, number, number, string, number]> { for (const [q, da] of this.lampen.alle(this.t)) yield q.feuer ? [q.x, q.y - 6, 62, '#ff9a4a', da] : [q.x, q.y - 14, 40, '#ffd070', da]; }
  /** Was nachts selbst leuchtet: Fenster werfen Licht vor die Tür, Laternen einen Kegel, das Feuer flackert */
  leuchte(g: G, x0: number, y0: number, lb: number, lh: number): void {
    const an = Math.max(0, (this.finster - 0.35) / 0.65) * (this.zeit === 3 ? 0.4 : 1); /* Schnee strahlt von selbst zurück */ if (!an) return; g.globalCompositeOperation = 'lighter'; const male = (b: HTMLCanvasElement, x: number, y: number, a: number): void => { if (x < x0 - 60 || x > x0 + lb + 60 || y < y0 - 40 || y > y0 + lh + 40) return; g.globalAlpha = Math.max(0, an * a); g.drawImage(b, Math.round(x - b.width / 2), Math.round(y - b.height / 2)); };
    for (const h of this.s.z.haeuser) if (h.typ !== 'steinkreis') male(L.pfuetze(34, 12), (h.x + 1) * F, (h.y + 2) * F + 5, 0.34 * (1 - enge(this.s, h.x + 1, h.y + 1) * 0.6));
    for (const [{ x, y, feuer }, da] of this.lampen.alle(this.t)) { if (!feuer) { male(L.pfuetze(38, 16), x, y, 0.42 * da); male(L.pfuetze(16, 16, [255, 214, 120]), x, y - 19, 0.75 * da); continue; } const f = opt.ruhig ? 0 : Math.sin(this.t * 9) * 0.05 + Math.sin(this.t * 13.7) * 0.04; male(L.pfuetze(70, 36, [255, 130, 50]), x, y + 1, (0.4 + f) * da); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  }

  // ---------- Antippen ----------
  /** Wer wurde angetippt? Hüpft und nennt sein Geräusch, blockiert aber nie den Klick auf das, was darunter liegt */
  tippe(x: number, y: number, laeufer: readonly { x: number; y: number }[], vieh: readonly { x: number; y: number; art: number }[]): [string, number, number] | null {
    if (this.voegel.some((v) => v.weg < 0 && Math.hypot(v.x - x, v.y - 3 - y) < 14)) { this.scheucheVoegel(); return ['markt', 1, 0]; }
    const springe = (o: object): void => { if (this.huepf.size < 40) this.huepf.set(o, this.t); };
    if (this.da > 0.5) for (const q of this.tiere) { if (Math.abs(q.x - x) > 9 || y > q.y + 4 || y < q.y - 13 || (this.wach < 0.3 && (q.art < 2 || q.art === 4))) continue; springe(q); q.oft++; if (q.art < 3) this.scheuche(q, x, y, q.art === 2 ? 1.6 : 1); if (q.art === 0 && q.oft % 5 === 0 && this.eier.length < 5) this.eier.push({ x: q.x, y: q.y + 2, t: 20 }); return q.art < 2 ? ['hof', q.art ? 0.6 : 1, 1] : q.art === 2 ? ['jagdhuette', 1, 0] : q.art === 3 ? ['beere', 0.7, 9] : ['lehmgrube', 1, 0]; }
    if (this.da > 0.5) for (const m of this.leute) { if ((m.rolle !== 'sitz' && this.wach < 0.3) || Math.abs(m.sx - x) > 7 || y > m.sy + 3 || y < m.sy - 20) continue; springe(m); this.gruss = m; return ['beere', 0.8, m.a.kind ? 8 : 3]; }
    for (const v of vieh) if (Math.abs(v.x - x) < 10 && y < v.y + 3 && y > v.y - 14) { springe(v); return v.art === 0 ? ['schaeferei', 1, 0] : ['hof', 1, v.art === 2 ? 1 : 2]; }
    for (const f of laeufer) if (Math.abs(f.x - x) < 7 && y < f.y + 3 && y > f.y - 18) { springe(f); return ['beere', 0.8, 4]; }
    for (const [a, b] of this.feuer) if (Math.abs(a - x) < 12 && Math.abs(b - 4 - y) < 12) { for (let i = 0; i < 5; i++) this.rauch(a + (Math.random() - 0.5) * 8, b - 8, 0); for (let i = 0; i < 2; i++) this.splitter.push([a, b - 4, SPLITTER.schmied!]); return ['koehler', 1, 0]; }
    return null;
  }
  /** Nur für Prüfungen von außen */
  zaehle(): { dinge: number; leute: number; tiere: number; laternen: number; feuer: number } { return { dinge: this.dinge.length, leute: this.leute.length, tiere: this.tiere.length, laternen: this.laternen.length, feuer: this.feuer.length }; }
}
