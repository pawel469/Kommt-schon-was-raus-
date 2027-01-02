// Die Spielregeln ohne Bild und Ton. Zustand ist reines JSON, die Karte entsteht aus der Saat neu.
import { gemach, opt } from './optionen.ts';
import { beistand, hallenZeit, koenigHilfe, provinzPlus, ruestungMit } from './bekannte.ts';
import { AUSFALL, BELAGERT, AUSHOLEN, BESTEN, FESTLAND, HEIMAT, KOENIG_WERT, KRIEG_WACHS, KRIEG_WERT, PROVINZEN, SPRUECHE, STOSS, WELT_MAL, festung, kriegsPreis, neben, neuerFeldzug, provinzBei, provinzVon, stuecke } from './festland.ts';
import type { Feldzug } from './festland.ts';
import { BEUTE, DIEB, ERSTE, FREUND, GEGNER, RABEA_SAGT, RUHE, SCHANZE, WEHR, WEHR_PLUS, WESEN_PLUS, ZUG_ZEIT, klingeKraft, neueRivalin, turmKraft, wallKraft, wesenVon } from './gegner.ts';
import type { Ding, Gegner, Kampf, Rivalin, Zug } from './gegner.ts';
import { LISTEN, SPAETER, planGegen, reihe, schauZu, schildOben, zugziel } from './kriegslist.ts';
import { GAESTE, GAST_PAUSE, GAST_PLUS, GAST_RUHE, gastVon } from './gast.ts';
import type { Besuch } from './gast.ts';
import { ETAPPEN, LEHRZIELE, RUFE, lehrgeld, lehrtempo } from './lehre.ts';
import { BURG_DACH, BURG_DORF, hindernis, malBurg } from './huerden.ts';
import { BURG_NAMEN, AUFGABE_MAL, BURG, BURG_PLUS, DEF, ERBE, FEUER_ANTEIL, FEUER_PLUS, FEUER_STEIN, FEUER_WACHS, FORSCHUNG, GRENZMAL, JAHR, MARKEN, MEISTER_LEUTE, MEISTER_MAX, MEISTER_PLUS, MEISTER_START, MEISTER_STUFEN, NEU_WACHS, OHNE_STUFEN, STUFE_ANTEIL, STUFE_WACHS, TEMPO, TYPEN, WAREN, WERT, WINTER, ZIELE } from './daten.ts';
import type { Bedingung, Menge, Typ, Ware } from './daten.ts';
import { ADER, B, BERG, BUSCH, EICHE, FELS, FLACH, GRAS, MITTE, SAND, TANNE, baueKarte, nachbarn, ringVon, stueckVon, zufall } from './karte.ts';
import type { Karte } from './karte.ts';
import { AUSBAU, BOOTE, FUNDE, FUND_PLUS, REISEN, fundAussicht, neuerHafen } from './hafen.ts';
import type { Fahrt, Hafen } from './hafen.ts';
import { ERFOLGE, ERFOLG_PLUS } from './erfolge.ts';
import { ausgang, besteller, merkeKunde, merkeWahl, naechsterFall } from './fallwahl.ts';
import { FAELLE, FALL_DAUER, KONTOR, KRONE_MAL, REICH_PLUS, STERN_PLUS, inselVon } from './reich.ts';
import type { Auftrag, Fall, Folge, Insel } from './reich.ts';
import { lotsenlicht, volkskraft } from './volksgabe.ts';
import { heile } from './heile.ts';
import { HOCH, OFT, heilePruefung, licht, mehrAuftraege, pruefSekunde, regelt, schulStufen, siegesfest, startgabe, traegerWeit, verbot, volksMal } from './pruefungen.ts';
import type { Pruef } from './pruefungen.ts';
import { heileTisch, neuerTisch, tischIdee, tischKraft } from './kartentisch.ts';
import type { Tisch } from './kartentisch.ts';
import { burgHilfe, freundeZeit, freundeZiehenUm, gabeVonFreund, hausHilfe, heileFreunde, neueFreunde, schiffHilfe } from './gefaehrten.ts';
import type { Freunde } from './gefaehrten.ts';
import { heileZier, neueZier, zierZeit } from './zierde.ts';
import { besuchWartet, besuchZeit, besucheZiehenUm, heileBesuche, neueBesuche } from './besuch.ts'; import type { Besuche } from './besuch.ts';
import { RUINE_PLUS, aufRuine, erbeRuine, heileRuine, heileRuinen, ordneRuine, ruinenZeit, wirkt } from './ruine.ts';
import type { Ruine } from './ruine.ts';
import { erbeSpuren, heileSpuren, legeSpuren, neueSpuren } from './spuren.ts'; import type { Spuren } from './spuren.ts';
import { imWarmen } from './eigenart-nord.ts';
import { aufHuegel, aufStein, ordneOrte, ortsKraft, zurueckhaltung } from './eigenart.ts';
import { gastAlles, gastMal, gastPreis, gastTyp, heilesQuartier, herbergeBekannt, neuesQuartier } from './herberge.ts';
import type { Quartier } from './herberge.ts';
import { festKraft, festTyp, festZeit, neuesFest } from './fest.ts';
import type { Fest } from './fest.ts';
import { SIEDLER, festtag, freierWeg, grabenSchutz, huettenStufe, ideenAlles, merkeHuetten, siedler, teuerung, winterkorn } from './ideen.ts';
import type { Zier } from './zierde.ts';
import { kette, mittel, reihe as trefferfolge, rundenZeit } from './gegenmittel.ts'; import type { Runden } from './gegenmittel.ts';
import { DAUER, HEILT, HILFT, UNHEIL, UNHEIL_PLUS, VORWARNUNG, roemisch, unheilVon } from './unheil.ts';
import { auftragRuhe, fahrtMal, handMal, heilerSchatz, hiebMal, hirschMal, hirschRuhe, nachwuchs, neuerSchatz, perlenMal, schatzAlles, schatzTyp, segenDauer, segenRuhe, steht, traegerMal, trophaee, wachStunden, wuchtMal } from './trophaeen.ts';
import type { Schatz } from './trophaeen.ts';
import { imKasten } from './vitrine.ts';
import { halte } from './reisebuch.ts';
import type { Halt } from './reisebuch.ts';
import { TIER_PLUS, artenZahl, tierZeit } from './tierbuch.ts';
import type { Faehrte } from './faehrten.ts';
import type { Gesehen } from './tierbuch.ts';

export interface Haus { id: number; typ: Typ; x: number; y: number; st: number; /** Unter dem halben Preis gebaut: Mehr als diesen Anteil gibt es beim Abreißen nicht zurück */ k?: number }
export interface Stand {
  v: 1; saat: number; zeit: number; lauf: number; stamm: number; nr: number;
  w: Record<Ware, number>; haeuser: Haus[]; land: number[]; forsch: string[]; ziel: number; mal: number; burg: number;
  ernte: Record<string, [number, number]>; // Feld: Schläge, Zeitpunkt des Nachwachsens
  ruhm: number; dorf: number; segenBis: number; segenAb: number; hirsch: { x: number; y: number; bis: number } | null; hirschAb: number;
  steine: number; steineJe: number; erbe: Record<string, number>; baumeister: boolean; gesehen: number; siege: number;
  zaehl: Record<string, number>; erfolge: string[]; aufgabe: string; geschafft: string[]; feuer: number; hafen: Hafen; // bleiben über alle Inseln, nur Aufgabe und Leuchtfeuer nicht
  insel: string; reich: string[]; sterne: string[]; krone: number; dauer: number; hier: Record<string, number>; // fremde Insel, angeschlossene Inseln, erfüllte Wünsche als insel:nummer; hier zählt nur auf dieser Insel
  siegel: number; siegelJe: number; kontor: Record<string, number>; auftraege: Auftrag[]; auftragAb: number; schreiber: boolean;
  fall: { id: string; bis: number } | null; fallAb: number; faelle: string[]; /** Antworten, auf die noch etwas folgt, mit der Spielzeit, und wie oft wer beliefert wurde. Bleibt über alle Inseln */ erinnert: Record<string, number>; schub: { was: Typ | 'alles'; k: number; bis: number }[];
  /** Chronik: Spielzeit über alle Inseln und Meldung, das Neueste zuerst */
  chronik: [number, string][];
  /** Reisebuch: wie lange man an jedem Ort war, bleibt für immer */ reise: Record<string, Halt>;
  /** Naturbuch: so oft wurde jede Art gesehen, bleibt für immer */ natur: Record<string, number>; tier: Gesehen | null; faehrten: Faehrte[];
  /** Ziele, die schon vor ihrer Reihe geschafft wurden */ vor: number[]; /** Geschaffte Etappen als ziel.nummer, siehe ETAPPEN */ etappen: string[];
  unheil: { id: string; stufe: number; ab: number; bis: number; kraft: number; hilf: number; ziele: number[]; /** Die fünf Runden, siehe gegenmittel.ts */ runden?: Runden } | null; unheilAb: number; unheilWar: string; kaputt: Record<string, number>; schutz: Record<string, number>; besiegt: Record<string, number>; meister: Record<string, number>; feld: Feldzug | null; weltreich: number; lehre: boolean; gelernt: string[]; gast: Besuch | null; gaeste: string[]; kampf: Kampf | null; wacht: number; wegfrei: boolean; wesen: string[]; kampfAb: number; schatz: Schatz; pruefungen: Record<string, number>; pruef: Pruef | null; /** Der Kartentisch, bleibt für immer */ tisch: Tisch; zier: Zier; /** Besuch nach dem Weltreich und was er mitgebracht hat, bleibt für immer */ besuch: Besuche; /** Die Ruine dieser Insel */ ruine: Ruine | null; /** Alle, die je wieder hergerichtet wurden */ ruinen: string[]; /** Was frühere Anläufe auf der ersten Insel hinterlassen haben */ spuren: Spuren; /** Wer in der Herberge wohnt, nur auf dieser Insel */ quartier: Quartier; fest: Fest; /** Man steht gerade am Erinnerungsbaum, die Insel wartet */ rast: boolean; /** So war der letzte Lauf */ rueck: { zeit: number; haeuser: number; ideen: number; gegen: number } | null; freunde: Freunde; // Schutz und Siege bleiben für immer, Schäden heilen
}
/** Vorschlag, den ein Aufruf zurückgibt: null heißt gelungen, sonst steht da der Grund */
export type Antwort = string | null;

const BESONDERE = FORSCHUNG.filter((f) => f.neu || f.stufe || f.land || f.idee || f.leute || f.hieb || f.burg);
const STUFENKRAFT: number[] = []; // einmal ausgerechnet, gilt für immer
export const OHNE_WINTER = ['bluete', 'duenen', 'ring', 'feuer', 'grotte', 'herz'];
/** Was eine Pause gebracht hat. weg: so lange war man fort, sek: so lange wurde gearbeitet */
export interface Rueckkehr { weg: number; sek: number; plus: Menge; perlen: number; funde: number; fahrten: number; erobert: number }
export const CHRONIK = 40; // so viele Meldungen bleiben stehen
const STILLE = 150; // Sekunden
const imWeg = (nr: number): string => `Besiege zuerst: ${GEGNER[nr]!.name}`;
export class Spiel {
  z: Stand; karte: Karte; rate: Record<Ware, number> = leer(); // Änderung je Sekunde, fürs Anzeigen
  last = new Map<number, number>(); // Auslastung je Haus 0..1
  satt = true; ereignis: (art: string, daten?: { x?: number; y?: number; text?: string }) => void = () => {};
  private lagen = new Map<number, number>(); /** Betriebe am Inselstein brauchen nicht mehr Zutaten als anderswo */ private sparen = new Map<number, number>(); private belegt = new Map<number, Haus>();
  constructor(z?: Stand) { this.z = z ?? neuerStand((Math.random() * 1e9) | 0); this.karte = baueKarte(this.z.saat, this.z.insel); this.ordne(); this.praege(); }
  /** Erst findet die Ruine ihren Platz, dann kommen die Spuren früherer Anläufe auf die Karte */
  private praege(): void { if (this.z.spuren?.nr.length) { legeSpuren(this); this.ordne(); } }

  // ---------- Land und Lage ----------
  mein(x: number, y: number): boolean { return x >= 0 && y >= 0 && x < B && y < B && this.z.land.includes(stueckVon(x, y)); }
  hausAuf(x: number, y: number): Haus | undefined { return this.belegt.get(y * B + x); }
  /** Burg, daneben der Platz für das Grenzmal, und die alte Ruine */
  inBurg(x: number, y: number): boolean { if (aufRuine(this.z, x, y) || aufStein(this, x, y) || imKasten(this, x, y)) return true; if (this.z.feld) { const p = provinzBei(x, y); if (p !== HEIMAT) { const f = festung(p); return x >= f.x - 2 && x < f.x + 2 && y >= f.y - 2 && y < f.y + 1; } } return (x >= 43 && x < 47 && y >= 43 && y < 46) || (x >= 47 && x < 49 && y >= 46 && y < 48); }
  /** Der Burghof bleibt frei, damit man Burg und Wahrzeichen immer sieht */
  imHof(x: number, y: number): boolean { return (x >= 42 && x < 50 && y >= 46 && y < 49) || (x >= 47 && x < 49 && y >= 49 && y < 51); } // der Streifen vor dem Grenzmal bleibt frei, sonst verdeckt ein Haus seinen Fuß
  /** Nach jeder Veränderung: belegte Felder und Lagewerte neu bestimmen */
  ordne(): void {
    this.belegt.clear(); this.lagen.clear(); this.sparen.clear();
    for (const h of this.z.haeuser) for (let d = 0; d < 4; d++) this.belegt.set((h.y + (d >> 1)) * B + h.x + (d & 1), h);
    ordneRuine(this); ordneOrte(this);
    for (const h of this.z.haeuser) this.lagen.set(h.id, this.lage(h.typ, h.x, h.y) * (1 + this.traegerBei(h.x, h.y)) * hausHilfe(this, h)); if (this.da('herz') || this.da('duenen')) for (const h of this.z.haeuser) if (DEF[h.typ].rein) { const k = ortsKraft(this, h.typ, h.x, h.y); if (k > 1) this.sparen.set(h.id, k); }
  }
  traegerBei(x: number, y: number): number { let s = 0; const weit = traegerWeit(this.z); for (const h of this.z.haeuser) if (h.typ === 'traeger' && Math.hypot(h.x - x, h.y - y) <= weit) s += (0.25 + h.st * 0.01) * this.meisterKraft('traeger'); return s * traegerMal(this.z); }
  /** Zählt dieses Feld für die Lage? */
  private zaehlt(l: string, a: number, b: number): boolean {
    const i = b * B + a, zu = this.belegt.has(i), na = zu ? 0 : this.karte.natur[i]!, bo = this.karte.boden[i]!;
    return l === 'wald' ? na === EICHE || na === TANNE : l === 'fels' ? na === FELS : l === 'ader' ? na === ADER : l === 'wasser' ? bo <= FLACH : l === 'sand' ? bo === SAND && !zu : bo === GRAS && (na === 0 || na > ADER) && !zu && (!this.inBurg(a, b) || imKasten(this, a, b));
  }
  /** Wie gut passt der Platz? 1 ist ordentlich. merk: je Feld 1, wenn es zählt, 2, wenn nicht; lohnt sich, wenn viele Plätze auf einmal gefragt sind */
  lage(t: Typ, x: number, y: number, merk?: Uint8Array): number {
    const l = DEF[t].lage, pr = this.z.feld ? provinzBei(x, y) : -1, prov = pr < 0 ? 1 : this.besetzt(pr) ? 0.5 : (PROVINZEN[pr]!.mal[t] ?? 1) * provinzPlus(this.z, pr, t), hell = licht(this, t, x, y) * ortsKraft(this, t, x, y); if (!l) return prov * hell;
    let n = 0; const r = l === 'wiese' ? 3 : 4, be = Math.min(B - 1, y + 1 + r), ae = Math.min(B - 1, x + 1 + r);
    for (let b = Math.max(0, y - r); b <= be; b++) for (let a = Math.max(0, x - r); a <= ae; a++) if (merk ? (merk[b * B + a] ||= this.zaehlt(l, a, b) ? 1 : 2) === 1 : this.zaehlt(l, a, b)) n++;
    const q = l === 'wald' ? 0.4 + n * 0.07 : l === 'fels' ? 0.4 + n * 0.2 : l === 'ader' ? 0.4 + n * 0.17 : l === 'wasser' || l === 'sand' ? 0.4 + n * 0.035 : 0.3 + n * 0.022;
    return Math.max(wirkt(this.z, 'lage') ? 1.5 : 0, Math.min(2, Math.round(q * 100) / 100)) * prov * hell;
  }
  baubar(t: Typ, x: number, y: number): Antwort {
    let nass = false;
    for (let d = 0; d < 4; d++) {
      const a = x + (d & 1), b = y + (d >> 1), i = b * B + a;
      if (!this.mein(a, b)) return 'Das ist nicht dein Land';
      if (this.belegt.has(i) || this.inBurg(a, b)) return 'Hier steht schon etwas';
      const bo = this.karte.boden[i]!;
      if (DEF[t].boden === 'berg' ? bo !== BERG : bo !== GRAS && bo !== SAND && !(bo === BERG && this.gegend('stein', a, b))) return DEF[t].boden === 'berg' ? 'Nur auf Berg' : 'Kein guter Baugrund';
    }
    for (let d = 0; d < 4; d++) if (this.imHof(x + (d & 1), y + (d >> 1))) return 'Der Burghof bleibt frei';
    if (!wirkt(this.z, 'dicht')) for (let b = y - 1; b < y + 3; b++) for (let a = x - 1; a < x + 3; a++) if (!((a < x || a > x + 1) && (b < y || b > y + 1)) && (this.belegt.has(b * B + a) || aufRuine(this.z, a, b))) return 'Zu eng: Lass ein Feld für den Weg'; // ein Feld ringsum, schräg dürfen sie sich berühren
    if (DEF[t].lage === 'wasser') { if (this.gegend('feuer', x, y)) return 'Nicht an Lava'; for (let b = y - 2; b < y + 4; b++) for (let a = x - 2; a < x + 4; a++) if (a >= 0 && b >= 0 && a < B && b < B && this.karte.boden[b * B + a]! <= FLACH) nass = true; if (!nass) return 'Muss ans Wasser'; }
    return null;
  }
  /** Bester freier Platz auf eigenem Land. nur: darf der Platz es sein, etwa weil man ihn gerade sieht? */
  besterPlatz(t: Typ, nur?: (x: number, y: number) => boolean): { x: number; y: number; g: number } | null {
    let best: { x: number; y: number; g: number } | null = null; const weit = traegerWeit(this.z), wem = t === 'traeger' ? this.z.haeuser.filter((h) => DEF[h.typ].raus).map((h) => [h.x, h.y, 1 / (1 + 4 * this.traegerBei(h.x, h.y))] as const) : []; // Träger gehören dorthin, wo sie den meisten helfen
    const merk = new Uint8Array(B * B), kraft = this.meisterKraft('traeger'), mal = traegerMal(this.z), tr = this.z.haeuser.filter((h) => h.typ === 'traeger').map((h) => [h.x, h.y, (0.25 + h.st * 0.01) * kraft] as const), bei = (x: number, y: number): number => { let s = 0; for (const [u, v, k] of tr) if (Math.hypot(u - x, v - y) <= weit) s += k; return s * mal; }; // wie traegerBei, nur nicht für jeden Platz alle Häuser durchgehen
    for (const p of this.z.land) for (let k = 0; k < 100; k++) {
      const x = (p % 9) * 10 + (k % 10), y = ((p / 9) | 0) * 10 + ((k / 10) | 0); if ((nur && !nur(x, y)) || this.baubar(t, x, y)) continue;
      let baum = 0; for (let d = 0; d < 4; d++) { const n = this.karte.natur[(y + (d >> 1)) * B + x + (d & 1)]!; if (n && n <= ADER) baum++; }
      const g = (t === 'traeger' ? wem.reduce((n, [u, v, k]) => (Math.hypot(u - x, v - y) <= weit ? n + k : n), 0) : this.lage(t, x, y, merk) * (1 + bei(x, y))) - Math.hypot(x - 44, y - 44) * 0.002 - baum * 0.06 - zurueckhaltung(this, t, x, y); if (!best || g > best.g) best = { x, y, g }; // lieber nichts zerstören
    }
    return best;
  }

  besteLage(): number { let b = 0; for (const h of this.z.haeuser) if (DEF[h.typ].lage) b = Math.max(b, this.lage(h.typ, h.x, h.y) / ortsKraft(this, h.typ, h.x, h.y) / (this.z.feld ? (PROVINZEN[provinzBei(h.x, h.y)]!.mal[h.typ] ?? 1) * provinzPlus(this.z, provinzBei(h.x, h.y), h.typ) : 1)); return b; }

  // ---------- Das Inselreich ----------
  insel(): Insel | undefined { return inselVon(this.z.insel); }
  private da(id: string): boolean { return this.z.insel === id; }
  /** Steht man hier auf dieser Insel oder in der Provinz, die ihr gleicht? */
  gegend(id: string, x: number, y: number): boolean { return this.z.feld ? PROVINZEN[provinzBei(x, y)]!.id === id : this.z.insel === id; }
  reichOffen(): boolean { return !this.z.pruef && this.wegFrei() && (this.z.lauf > 1 || this.z.siege > 0); }
  angeschlossen(id: string): boolean { return this.z.reich.includes(id); }
  erreichbar(q: Insel): boolean { return q.nach.every((id) => this.angeschlossen(id)); }
  /** Neue Gebäude kennt man dort, wo sie herkommen, und überall, sobald die Insel zum Reich gehört */
  bekannt(t: Typ): boolean { const i = DEF[t].insel, v = DEF[t].volk; if (t === 'markt' && regelt(this, 'kassen')) return false; if (t === 'herberge') return herbergeBekannt(this.z); if (v !== undefined && v !== this.z.stamm) return false; return !i || this.da(i) || this.angeschlossen(i); }
  forschDa(id: string): boolean { const a = FORSCHUNG.find((q) => q.id === id)!.ab; return !a || this.bekannt(a); }
  private boden(h?: Haus): number { return regelt(this, 'fuenfzehn') ? HOCH : this.da('moor') && !(h && aufHuegel(this, h.x, h.y)) ? 25 : Infinity; }
  /** So hoch dürfen Häuser wachsen: Mehr als der Boden trägt, geht nie, und ohne größere Burg traut sich niemand höher hinaus */
  hoechstStufe(h?: Haus): number { return Math.min(this.boden(h), this.z.pruef ? Infinity : BURG_DACH[this.z.burg]!); }
  /** Bremst gerade die Burg und nicht der Boden? */
  burgBremst(h?: Haus): boolean { return this.hoechstStufe(h) < this.boden(h); }
  stufenSumme(t: Typ): number { let n = 0; for (const h of this.z.haeuser) if (h.typ === t) n += h.st; return n; }
  /** Auf dem Feuerberg: 0 ruhig, 1 es bebt, 2 danach glüht alles */
  beben(): 0 | 1 | 2 { if (!this.da('feuer')) return 0; const t = this.z.zeit % 180; return t < 120 || this.z.zeit < 120 ? 0 : t < 140 ? 1 : 2; }
  dunkel(): boolean { return this.da('grotte') || regelt(this, 'nacht'); }
  private fern = false; // während die Abwesenheit nachgeholt wird
  private warmBis = 0; // am Nordkap wird geheizt
  warm(): boolean { return !this.da('nord') || this.z.zeit < this.warmBis; }
  private heize(dt: number): void {
    if (!this.da('nord')) return; let n = 0; for (const h of this.z.haeuser) if (h.typ !== 'holzfaeller' && DEF[h.typ].raus && !imWarmen(this, h.x, h.y)) n += this.stufenKraft(h.st); const brennt = n * 0.05 * this.global() * dt;
    if (this.z.zeit < 90) this.warmBis = 90; else if (this.z.w.holz > brennt) { this.z.w.holz -= brennt; this.warmBis = this.z.zeit + dt * 2; }
  }
  private pruefeWuensche(): void {
    const q = this.insel(); if (!q || this.z.pruef) return;
    q.wuensche.forEach((w, i) => { const k = q.id + ':' + i; if (this.z.hier[k] || this.erfuellt(w.wenn) < 1) return; this.z.hier[k] = 1; const neu = !this.z.sterne.includes(k); if (neu) this.z.sterne.push(k); this.gib(this.lohn(90)); this.ereignis('stern', { text: w.text + (neu ? ` (+${Math.round(STERN_PLUS * 100)} % für immer)` : '') }); });
  }
  wunschDa(i: number): boolean { return !!this.z.hier[this.z.insel + ':' + i]; }

  // ---------- Kontor ----------
  kontorOffen(): boolean { return !this.z.pruef && (this.z.siegelJe > 0 || this.zahl('markt') > 0); }
  kontor(id: string): number { return this.z.kontor[id] ?? 0; }
  kontorPreis(id: string): number { const k = KONTOR.find((q) => q.id === id)!; return Math.ceil(k.preis * k.wachs ** this.kontor(id)); }
  kaufeKontor(id: string): Antwort { const k = KONTOR.find((q) => q.id === id)!, p = this.kontorPreis(id); if (this.kontor(id) >= k.max) return 'Schon voll'; if (this.z.siegel < p) return 'Dir fehlen Siegel'; this.z.siegel -= p; this.z.kontor[id] = this.kontor(id) + 1; return null; }
  auftragZahl(): number { return 3 + this.kontor('tafel') + mehrAuftraege(this.z); }
  private neuerAuftrag(): Auftrag | null {
    const da = WAREN.filter((w) => w !== 'staerke' && this.brutto(w) > 0.05); if (da.length < 3) return null; const wahl = (l: readonly Ware[]): Ware => l[(Math.random() * l.length) | 0]!;
    const sek = 90 + Math.random() * 270, a = wahl(da), b = Math.random() < 0.45 ? wahl(da.filter((w) => w !== a)) : null, will: Menge = {}, wert = (m: Menge): number => { let s = 0; for (const w in m) s += m[w as Ware]! * WERT[w as Ware]; return s; };
    will[a] = Math.max(20, this.brutto(a) * sek * (b ? 0.6 : 1)); if (b) will[b] = Math.max(20, this.brutto(b) * sek * 0.6);
    const g = wahl(da.filter((w) => w !== a && w !== b)), lohn: Menge = { [g]: Math.min(Math.max(10, (wert(will) * 1.6) / WERT[g]), Math.max(10, this.brutto(g) * sek * 3)) * (1 + 0.4 * this.kontor('ruf')) };
    return { ...besteller(this.z, a), will: runde(will), lohn: runde(lohn), siegel: sek < 170 ? 1 : sek < 270 ? 2 : 3 };
  }
  private naechsterAuftrag(): void { this.z.auftragAb = Math.max(this.z.auftragAb, this.z.zeit) + 60 * 0.85 ** this.kontor('bote') * auftragRuhe(this.z) * gastMal(this.z, 'auftrag'); }
  erfuelle(i: number): Antwort { const a = this.z.auftraege[i]; if (!a) return 'Den Auftrag gibt es nicht mehr'; if (!this.reicht(a.will)) return 'Das reicht noch nicht'; this.zahle(a.will); this.gib(a.lohn, false); this.z.siegel += a.siegel; this.z.siegelJe += a.siegel; this.plus1('auftrag'); this.hier1('auftrag'); merkeKunde(this.z, a.wer); festtag(this.z); this.z.auftraege.splice(i, 1); this.naechsterAuftrag(); return null; }
  lehneAb(i: number): Antwort { if (!this.z.auftraege[i]) return 'Den Auftrag gibt es nicht mehr'; this.z.auftraege.splice(i, 1); this.naechsterAuftrag(); return null; }
  private hier1(k: string): void { this.z.hier[k] = (this.z.hier[k] ?? 0) + 1; }

  // ---------- Begebenheiten ----------
  fall(): Fall | null { return this.z.fall ? FAELLE.find((q) => q.id === this.z.fall!.id) ?? null : null; }
  fallPreis(w: Fall['a']): Menge | null { return w.nimm ? runde({ [w.nimm[0]]: Math.max(10, this.brutto(w.nimm[0]) * w.nimm[1]) }) : null; }
  waehle(b: boolean): Antwort {
    const f = this.fall(); if (!f) return 'Das hat sich erledigt'; const w = b ? f.b : f.a, p = this.fallPreis(w); if (p) { if (!this.reicht(p)) return 'Das reicht noch nicht'; this.zahle(p); }
    const e = ausgang(this, w), plus = e.gib ? this.lohn(e.gib) : {}; this.gib(plus); if (e.schub) this.z.schub.push({ was: e.schub[0], k: e.schub[1], bis: this.z.zeit + e.schub[2] });
    if (e.perlen) { this.z.hafen.perlen += e.perlen; this.z.hafen.perlenJe += e.perlen; } if (e.siegel) { this.z.siegel += e.siegel; this.z.siegelJe += e.siegel; } if (e.leute) this.z.hier.gaeste = (this.z.hier.gaeste ?? 0) + e.leute;
    this.plus1('fall'); this.hier1('fall'); merkeWahl(this.z, f, b); this.z.fall = null; this.ereignis('folge', { text: e.sagt + wirkung(e) }); return null;
  }
  // ---------- Naturwesen auf der ersten Insel ----------
  /** Der Alte Hain ist bezwungen, die Welt steht offen */
  wegFrei(): boolean { return this.z.wegfrei || this.z.siege > 0; }
  private wehr(id: string): number { return this.z.erbe[id] ?? 0; }
  wehrStufen(): number { return WEHR.reduce((n, id) => n + this.wehr(id), 0); }
  /** So viel richtet ein Schlag von Hand an */
  hieb(nr = this.z.kampf?.nr ?? 0): number { return Math.max(0.2, klingeKraft(this.wehr('klinge')) - GEGNER[nr]!.haut) * hiebMal(this.z) * this.idee('hieb') * (gabeVonFreund(this.z, 'ingrun') ? 1.1 : 1); }
  /** Schaden je Sekunde ohne dein Zutun: Leute mit Mistgabeln und die Bogenschützen */
  schuetzen(): number { return 0.08 * Math.min(25, this.z.haeuser.length) + turmKraft(this.wehr('turm')); }
  burgMax(): number { return wallKraft(this.wehr('wall')) * this.idee('burg') * (1 + BURG_PLUS * this.z.burg) * (gabeVonFreund(this.z, 'lorenz') ? 1.2 : 1); }
  burgPreis(): Menge | null { const p = BURG[this.z.burg]; return p ? (gabeVonFreund(this.z, 'brida') ? mal(p, 0.75) : p) : null; }
  /** Baut die Burg eine Stufe aus */
  /** Ist das Dorf groß genug für die nächste Burg? */
  burgReif(): boolean { return this.z.haeuser.length >= (BURG_DORF[this.z.burg] ?? 0); }
  baueBurg(): Antwort { const p = this.burgPreis(), k = this.z.kampf; if (!p) return 'Prächtiger geht es nicht'; if (k?.tobt) return 'Erst muss der Kampf entschieden sein'; if (!this.burgReif()) return `Erst muss dein Dorf auf ${BURG_DORF[this.z.burg]} Gebäude wachsen`; if (!this.reicht(p)) return 'Das reicht noch nicht'; this.zahle(p); this.z.burg++; if (k && !k.aus) k.burg = this.burgMax(); return null; }
  /** Mit jedem Weltreich werden die Gegner auf dem Festland zäher */
  wesenLeben(nr: number): number { const g = GEGNER[nr]!; return g.leben * (g.ort === 'fest' ? 3 ** this.z.weltreich : 1); }
  /** Wie es ausginge, wenn man viermal je Sekunde klickt und die Angriffe abwehrt: ab 1 reicht es */
  aussicht(nr = this.z.kampf?.nr ?? 0): number { const g = GEGNER[nr]!, l = reihe(g.angriffe, this.z.kampf?.list), a = l.reduce((n, q) => n + (q.prallt ? 4 * q.dauer : q.zahl * q.schlaege) / q.alle, 0) / l.length; return (Math.max(0, (4 - a) * this.hieb(nr) + this.schuetzen() - g.heilt) * (g.marsch + this.burgMax() / g.biss)) / this.wesenLeben(nr); }
  private losKampf(): void {
    const z = this.z; if (z.kampf || z.aufgabe || z.pruef || z.zeit < z.kampfAb) return; if (!z.insel && this.wegFrei()) return; if (z.feld && (z.unheil || z.feld.krieg || this.koenigDa() || z.mal >= this.malStufen())) return;
    const nr = wesenVon(z.insel)[z.wacht], g = nr === undefined ? undefined : GEGNER[nr]; if (!g?.wenn(this) || (z.insel && !z.feld && (z.wesen.includes(g.id) || !this.malPreis()))) return;
    z.kampf = this.neuerKampf(nr!); this.ereignis('gegner', { text: z.kampf.list ? LISTEN[z.kampf.list].kommt : g.kommt });
  }
  private neuerKampf(nr: number): Kampf { const r = this.rivalin(), list = r ? planGegen(r, nr, GEGNER[nr]!.id) : undefined; return { nr, tobt: false, leben: this.wesenLeben(nr), weg: 0, burg: this.burgMax(), aus: false, dinge: [], naechst: 6, a: 0, ...(list ? { list } : {}) }; }
  /** Es lauert nur, bis du den Kampf beginnst */
  stelleDich(): Antwort { const k = this.z.kampf; if (!k || k.tobt) return 'Hier lauert gerade nichts'; if (this.z.unheil || this.z.feld?.rabea?.zug) return 'Eins nach dem anderen'; this.z.kampf = { ...this.neuerKampf(k.nr), tobt: true }; this.ereignis('kampf'); return null; }
  /** Wie viel von einem Schlag durchkommt: Drohnen, Netze und Sandhügel fangen ihn ab */
  durch(): number { const k = this.z.kampf; if (!k) return 1; const g = GEGNER[k.nr]!; return Math.max(0, 1 - k.dinge.reduce((n, d) => n + (g.angriffe[d.a]!.schirm ?? 0), 0)); }
  /** Hält Rabea gerade ihren Schild hoch? */
  schild(): boolean { return schildOben(this.z.kampf, this.z.zeit); }
  schlage(n = 1): void { const k = this.z.kampf; if (!k?.tobt || k.aus) return; if (n > 0 && this.schild()) { k.prall = (k.prall ?? 0) + n; k.burg -= n * this.burgMax() * GEGNER[k.nr]!.angriffe.find((a) => a.prallt)!.prallt!; return; } const v = this.hieb() * n * this.durch(); k.leben -= v; k.hand = (k.hand ?? 0) + v; if (k.leben <= 0) this.kampfSieg(); }
  /** Ein Ziel auf der Karte anklicken */
  triff(d: Ding): boolean { const k = this.z.kampf; if (!k?.tobt || k.aus || !k.dinge.includes(d)) return false; if (--d.n <= 0) k.dinge = k.dinge.filter((q) => q !== d); return true; }
  private angriff(k: Kampf, g: Gegner): void {
    const l = reihe(g.angriffe, k.list), q = l[k.a % l.length]!, a = g.angriffe.indexOf(q), z = this.z; k.a++; k.naechst = q.alle; if (q.prallt) k.schild = { ab: z.zeit, bis: z.zeit + q.dauer }; const w0 = Math.random() * 6.3;
    for (let i = 0; i < q.zahl; i++) { const w = w0 + (i * 6.3) / q.zahl, u = q.zahl > 1 ? (i + 0.5) / q.zahl : 0.5; const [x, y] = q.wo === 'wesen' ? [q.zahl > 1 ? Math.cos(w) * 2.6 : 0, q.zahl > 1 ? Math.sin(w) * 1.3 : 0] : q.wo === 'feld' ? [43.5 + u * 8, 48.4 + Math.random() * 1.2] : q.wo === 'flug' ? [43.5 + u * 5, 44.5 + Math.random() * 2.5] : [42 + u * 7.5, 43.2 + Math.random() * 4]; k.dinge.push({ a, x, y, n: q.schlaege, ab: z.zeit, bis: z.zeit + q.dauer + (q.wo === 'flug' ? i * 0.5 : 0) }); }
    this.ereignis('angriff', { text: q.ruf });
  }
  private kampfZeit(dt: number): void {
    const k = this.z.kampf; if (!k?.tobt) return; const g = GEGNER[k.nr]!, z = this.z, voll = this.burgMax(), max = this.wesenLeben(k.nr); let lahm = false, heilt = g.heilt;
    for (const d of k.dinge) { const a = g.angriffe[d.a]!; if (a.laehmt) lahm = true; if (a.heilt) heilt += a.heilt * max; if (a.zehrt) k.burg -= a.zehrt * voll * (a.glut ? 1 + (z.zeit - d.ab) / 2 : 1) * dt; if (z.zeit >= d.bis && a.schlag) { k.burg -= a.schlag * voll; this.ereignis('treffer', { x: d.x, y: d.y }); } }
    if (k.dinge.length) k.dinge = k.dinge.filter((d) => z.zeit < d.bis);
    const pfeile = lahm || this.durch() <= 0 ? 0 : this.schuetzen(); k.bogen = (k.bogen ?? 0) + pfeile * dt; k.leben = Math.min(max, k.leben + (heilt - pfeile) * dt); if (k.leben <= 0) { this.kampfSieg(); return; }
    if ((k.naechst -= dt) <= 0) this.angriff(k, g); if (k.weg < 1) k.weg = Math.min(1, k.weg + dt / g.marsch); else k.burg -= g.biss * dt;
    if (k.burg <= 0 && this.z.erbe.glut && !k.glut) { k.glut = true; k.burg = this.burgMax() / 2; this.ereignis('glut'); }
    if (k.burg <= 0) { k.burg = 0; k.dinge = []; k.schild = null; k.aus = true; this.merkeKampf(k); this.plus1('verloren'); this.ereignis('verloren'); }
  }
  private merkeKampf(k: Kampf): void { const r = this.rivalin(); if (r) schauZu(r, k, this.wesenLeben(k.nr), this.burgMax()); }
  private kampfSieg(): void {
    this.merkeKampf(this.z.kampf!); const z = this.z, g = GEGNER[z.kampf!.nr]!; z.kampf = null; z.wacht++; z.steine += g.lohn; z.steineJe += g.lohn; this.plus1('wesen'); if (!z.wesen.includes(g.id)) { z.wesen.push(g.id); this.ereignis('trophaee', { text: trophaee(g.id)!.name }); } this.gib(this.lohn(120)); const letztes = !g.ort && z.wacht >= ERSTE; if (letztes) z.wegfrei = true;
    if (g.id === 'rabea3') { const r = this.rivalin()!; r.freund = true; r.zug = r.besetzt = null; r.schanzen = []; this.ordne(); this.ereignis('freundin'); return; } this.ereignis(letztes ? 'wegfrei' : 'kampfsieg', { text: siegsatz(g) });
  }
  /** Was nach einer Niederlage bleibt: je weiter man kam, desto mehr */
  trost(): number { const k = this.z.kampf; if (!k?.aus) return 0; return Math.ceil(GEGNER[k.nr]!.trost * (1 + 0.25 * (this.z.erbe.trost ?? 0)) * (0.5 + 0.5 * (1 - Math.max(0, k.leben) / this.wesenLeben(k.nr)))); }
  /** Auf der ersten Insel geht es ganz von vorn los. Anderswo baut dein Volk die Burg wieder auf, nur ein Teil der Vorräte ist weg */
  nochmal(): Antwort {
    const z = this.z; if (!z.kampf?.aus) return 'Die Burg steht noch'; if (!z.insel) return this.neuanfang(z.stamm, z.saat);
    const n = this.trost(); z.steine += n; z.steineJe += n; for (const w of WAREN) z.w[w] *= 1 - BEUTE * (1 - 0.25 * (z.erbe.trost ?? 0)); z.kampf = null; z.kampfAb = z.zeit + RUHE; z.rast = true; return null;
  }

  // ---------- Rabea, die Feldherrin des Nebelkönigs ----------
  /** Ihr Plan für den Feldzug, null, solange man nicht auf dem Festland ist */
  rivalin(): Rivalin | null { const f = this.z.feld; return f ? (f.rabea ??= neueRivalin(this.z.zeit)) : null; }
  private besetzt(p: number): boolean { return this.z.feld?.rabea?.besetzt?.p === p; }
  private rabeaZieht(): void {
    const r = this.rivalin(), z = this.z, f = z.feld; if (!r || !f || r.freund || z.mal >= this.malStufen()) return; const u = r.zug;
    if (u) { if (z.zeit < u.bis) return; r.zug = null; r.ab = z.zeit + 200 + Math.random() * 120; if (u.art === 'ueberfall') { r.besetzt = { p: u.p, kraft: 1 }; this.ordne(); } else if (u.art === 'schanze') r.schanzen.push(u.p); else for (const w of WAREN) z.w[w] *= 1 - DIEB; this.rabeaSagt('rabeasieg', 'sieg'); return; }
    if (z.zeit < r.ab || z.kampf?.tobt || z.unheil || f.krieg || this.koenigDa()) return;
    const mein = f.frei.filter((p) => p !== HEIMAT), nah = PROVINZEN.map((_, p) => p).filter((p) => this.angreifbar(p) && !r.schanzen.includes(p)), w: Zug['art'][] = ['rabe']; if (mein.length && !r.besetzt) w.push('ueberfall', 'ueberfall'); if (nah.length) w.push('schanze');
    const neu = w.filter((q) => q !== r.zuletzt), l = neu.length ? neu : w, art = l[(Math.random() * l.length) | 0]!, p = art === 'rabe' ? HEIMAT : zugziel(this, art, art === 'ueberfall' ? mein : nah), o = art === 'rabe' ? { x: 41 + Math.random() * 8, y: 45.5 + Math.random() * 1.5 } : festung(p);
    r.zuletzt = art; r.zug = { art, p, bis: z.zeit + ZUG_ZEIT, kraft: art === 'rabe' ? 1 : 1 - beistand(z, 'zug', p), x: o.x, y: o.y }; this.rabeaSagt('rabea', art);
  }
  private rabeaSagt(ereignis: string, art: keyof typeof RABEA_SAGT): void { const f = this.z.feld, p = f?.rabea?.zug?.p, spaet = !this.z.wacht ? null : art !== 'schanze' ? SPAETER[art] : p !== undefined && this.bestanden(p) ? SPAETER.geprueft : null, l = spaet ?? RABEA_SAGT[art]; this.ereignis(ereignis, { text: 'Rabea: ' + l[(Math.random() * l.length) | 0]! }); }
  /** Gegen ihren Zug oder ihre Besatzung anklicken. Geübte Kasernen helfen von allein */
  wehreAb(n = 1): void { this.gegenRabea(0.1 * n); }
  private gegenRabea(d: number): void {
    const r = this.z.feld?.rabea; if (!r) return;
    if (r.zug) { r.zug.kraft -= d; if (r.zug.kraft > 0) return; r.zug = null; r.ab = this.z.zeit + 200 + Math.random() * 120; r.abgewehrt++; this.plus1('rabea'); this.gib(this.lohn(60)); this.rabeaSagt('rabeaweg', 'pech'); }
    else if (r.besetzt && (r.besetzt.kraft -= d) <= 0) { const p = r.besetzt.p; r.besetzt = null; this.ordne(); this.ereignis('befreit', { ...festung(p), text: `Wieder frei: ${PROVINZEN[p]!.name}` }); }
  }
  // ---------- Besuch am Burgtor ----------
  private neues = ''; private neuAb = 0;
  private gastZaehler(a: string): number { return a === 'hand' ? this.z.zaehl.hand ?? 0 : a === 'bau' ? this.z.nr : this.z.haeuser.reduce((n, h) => n + h.st - 1, 0); }
  /** Wie weit ist die Bitte erfüllt? 0..1 */
  gastWeit(): number { const g = this.z.gast, q = g && gastVon(g.id); if (!g || !q) return 0; const b = q.bitte; return Math.max(0, Math.min(1, b.a === 'such' ? 0 : b.a === 'gib' ? this.z.w[b.w] / g.n : (this.gastZaehler(b.a) - g.von) / g.n)); }
  gastPreis(): Menge | null { const g = this.z.gast, b = g && gastVon(g.id)?.bitte; return g && b && b.a === 'gib' ? { [b.w]: g.n } : null; }
  private versteck(): [number, number] | null {
    const z = this.z; for (let i = 0; i < 80; i++) { const p = z.land[(Math.random() * z.land.length) | 0]!, x = (p % 9) * 10 + 1 + ((Math.random() * 8) | 0), y = ((p / 9) | 0) * 10 + 1 + ((Math.random() * 8) | 0); if (this.karte.boden[y * B + x]! >= SAND && !this.karte.natur[y * B + x] && !this.hausAuf(x, y) && !this.inBurg(x, y) && !this.imHof(x, y)) return [x, y]; }
    return null;
  }
  /** Fest, Besuch und Begebenheit wollen alle etwas von einem. Nach jedem davon ist erst einmal Ruhe */
  ungestoert(): boolean { const z = this.z; return !z.fall && z.zeit >= (z.hier.stillBis ?? 0); }
  stoere(): void { this.z.hier.stillBis = this.z.zeit + STILLE * gemach(); }
  private losGast(): void {
    const z = this.z, m = [z.ziel, z.mal, z.land.length, z.forsch.length, z.reich.length, z.gaeste.length, z.unheil ? 1 : 0].join(); if (m !== this.neues) { this.neues = m; this.neuAb = z.zeit; }
    if (z.gast) { const q = gastVon(z.gast.id); if (!q) z.gast = null; else if (q.bitte.a === 'such') { if (this.hausAuf(z.gast.x, z.gast.y)) { const o = this.versteck(); if (o) [z.gast.x, z.gast.y] = o; } } else if (q.bitte.a !== 'gib' && this.gastWeit() >= 1) this.gastGeht(); return; }
    if (z.zeit - this.neuAb < GAST_RUHE || z.zeit < (z.hier.gastAb ?? 0) || !this.ungestoert() || z.haeuser.length < 2 || z.fall || z.unheil || z.feld) return;
    const q = GAESTE.find((g) => !z.gaeste.includes(g.id) && (g.bitte.a !== 'gib' || this.brutto(g.bitte.w) > 0)); if (!q) return; const b = q.bitte, o = b.a === 'such' ? this.versteck() : [0, 0]; if (!o) return;
    z.gast = { id: q.id, ab: z.zeit, von: this.gastZaehler(b.a), n: b.a === 'such' ? 1 : b.a === 'gib' ? Math.ceil(Math.max(b.n, this.brutto(b.w) * b.sek)) : b.n, x: o[0]!, y: o[1]! }; z.hier.gastAb = z.zeit + GAST_PAUSE * gemach(); this.stoere(); this.ereignis('gast', { text: q.name });
  }
  private gastGeht(): void { const g = this.z.gast!, q = gastVon(g.id)!; this.gib(this.lohn(30)); this.z.gast = null; this.z.hier.gastAb = this.z.zeit + GAST_PAUSE * gemach(); this.stoere(); this.z.gaeste.push(q.id); this.ereignis('gastweg', { text: q.name.split(',')[0] + ': „' + q.dank + '“' }); }
  /** Die Bitte erfüllen: Waren schenken */
  beschenke(): Antwort { const p = this.gastPreis(); if (!p) return 'Gerade wartet niemand'; if (!this.reicht(p)) return 'Das reicht noch nicht'; this.zahle(p); this.gastGeht(); return null; }
  /** Die Fundsache wurde angeklickt */
  finde(): Antwort { const g = this.z.gast; if (!g || gastVon(g.id)?.bitte.a !== 'such') return 'Hier ist nichts verloren'; this.gastGeht(); return null; }
  private losFall(): void {
    const z = this.z; if (z.fall && z.zeit > z.fall.bis) z.fall = null; if (z.fall || z.zeit < z.fallAb || !this.ungestoert()) return; z.fallAb = z.zeit + (540 + Math.random() * 360) * gemach(); if (z.haeuser.length < 8 || !this.zahl('markt')) return;
    const f = naechsterFall(this); if (!f) return; z.fall = { id: f.id, bis: z.zeit + FALL_DAUER }; this.stoere(); this.ereignis('fall', { text: f.text });
  }
  /** Zeitweiliger Schwung aus Begebenheiten und dem Fliegenden Aufbruch */
  schub(was: Typ | 'alles'): number { let k = 1; for (const q of this.z.schub) if (q.was === was && q.bis > this.z.zeit) k *= q.k; return k; }

  // ---------- Meisterschaft ----------
  /** Jede gebaute oder aufgewertete Stufe lehrt etwas, und das bleibt über alle Inseln */
  meister(t: Typ): number { return Math.min(MEISTER_MAX, Math.floor(Math.sqrt((this.z.meister[t] ?? 0) / MEISTER_STUFEN))); }
  /** Weg zum nächsten Rang, 0 bis 1 */
  meisterWeg(t: Typ): number { const r = this.meister(t), a = MEISTER_STUFEN * r * r, b = MEISTER_STUFEN * (r + 1) ** 2; return r >= MEISTER_MAX ? 1 : ((this.z.meister[t] ?? 0) - a) / (b - a); }
  meisterKraft(t: Typ): number { return 1 + (t === 'haus' ? MEISTER_LEUTE : MEISTER_PLUS) * this.meister(t); }
  /** Mit dieser Stufe beginnt ein neues Gebäude */
  startStufe(t: Typ): number { return OHNE_STUFEN.has(t) ? 1 : Math.min(this.boden(), Math.max(wirkt(this.z, 'grund') ? 10 : 1, 1 + Math.floor(this.meister(t) / MEISTER_START) + schulStufen(this.z))); }
  meisterZahl(rang: number): number { return TYPEN.filter((t) => this.meister(t) >= rang).length; }
  private lerne(t: Typ, n: number): void { if (OHNE_STUFEN.has(t) || this.z.pruef) return; const vor = this.meister(t); this.z.meister[t] = (this.z.meister[t] ?? 0) + n; const r = this.meister(t); if (r > vor) { if (t === 'traeger') this.ordne(); this.ereignis('meister', { text: `${DEF[t].name}: Meisterschaft ${r}` + (r % MEISTER_START ? '' : `, neue beginnen auf Stufe ${this.startStufe(t)}`) }); } }

  /** Hält eine Meldung fest. Dieselbe gleich noch einmal zählt nicht */
  notiere(text: string): void { const c = this.z.chronik; if (c[0]?.[1] === text) c.shift(); c.unshift([this.z.dauer + this.z.zeit, text]); if (c.length > CHRONIK) c.length = CHRONIK; }

  // ---------- Unheil ----------
  schutzDa(): boolean { return (this.z.zaehl.unheil ?? 0) > 0; }
  schutz(id: string): number { return this.z.schutz[id] ?? 0; }
  besiegt(id: string): number { return this.z.besiegt[id] ?? 0; }
  siegeAlle(): number { let n = 0; for (const u of UNHEIL) n += this.besiegt(u.id); return n; }
  /** Jeder Sieg weckt etwas Größeres, bis zur letzten Stufe */
  unheilStufe(id: string): number { return Math.min(unheilVon(id).stufen, this.besiegt(id) + 1); }
  /** Der Drache kommt erst, wenn alles andere einmal bezwungen ist */
  unheilOffen(id: string): boolean { return id !== 'drache' || UNHEIL.every((u) => u.id === 'drache' || this.besiegt(u.id) > 0); }
  schutzPreis(id: string): number { const u = unheilVon(id); return Math.ceil(u.preis * u.wachs ** this.schutz(id)); }
  kaufeSchutz(id: string): Antwort { const p = this.schutzPreis(id); if (!this.unheilOffen(id)) return 'Das kennt hier noch niemand'; if (this.schutz(id) >= unheilVon(id).stufen) return 'Schon voll'; if (this.z.steine < p) return 'Dir fehlen Grenzsteine'; this.z.steine -= p; this.z.schutz[id] = this.schutz(id) + 1; return null; }
  /** Reicht der Schutz für das, was gerade kommt? Nur dann lässt es sich bezwingen */
  haelt(): boolean { const u = this.z.unheil; return !!u && this.schutz(u.id) >= u.stufe; }
  tobt(): boolean { return !!this.z.unheil && this.z.zeit >= this.z.unheil.ab; }
  private unheilZiele(id: string): Haus[] { const t = unheilVon(id).trifft; return this.z.haeuser.filter((h) => (t === 'alle' ? !!DEF[h.typ].raus : t.includes(h.typ)) && !this.z.kaputt[h.id]); }
  private kannKommen(id: string): boolean { return this.unheilOffen(id) && !unheilVon(id).nicht?.includes(this.z.insel) && this.unheilZiele(id).length > 1; }
  private weckeUnheil(id: string, warnung: number, stufe = this.unheilStufe(id)): void {
    const z = this.z; let l = this.unheilZiele(id).map((h) => h.id); if (!l.length) l = z.haeuser.map((h) => h.id); for (let i = l.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [l[i], l[j]] = [l[j]!, l[i]!]; }
    z.unheil = { id, stufe, ab: z.zeit + warnung, bis: z.zeit + warnung + DAUER, kraft: 1, hilf: 0, ziele: l.slice(0, Math.min(24, Math.ceil(l.length * 0.6))) }; if (mittel(this)) z.unheil.ziele = kette(this, l, z.unheil.ziele.length); z.unheilWar = id; this.plus1('unheil'); this.ereignis('unheil', { text: unheilVon(id).kommt });
  }
  /** Wer genug Schutz hat, darf das Unheil auch selbst rufen */
  fordere(id: string): Antwort { if (this.z.pruef) return 'Hier kommt es von allein, und zwar bald'; if (this.z.unheil || this.z.kampf?.tobt || this.koenigDa()) return 'Eins nach dem anderen'; if (this.schutz(id) < this.unheilStufe(id)) return 'Dein Schutz reicht dafür nicht'; if (!this.kannKommen(id)) return 'Hier gibt es dafür zu wenig zu holen'; this.weckeUnheil(id, 5); return null; }
  /** Jeder Handgriff zählt, außer dort, wo es ein eigenes Gegenmittel gibt */
  helfe(n = 1): void { const u = this.z.unheil; if (!u || !this.tobt() || mittel(this)) return; if (this.haelt()) u.kraft = Math.max(0, u.kraft - 0.02 * n); else u.hilf = Math.min(1, u.hilf + 0.025 * n); }
  /** Wie schlimm es wird: Schutz, der fast reicht, und fleißige Hände mildern den Schaden */
  schaden(): number { const u = this.z.unheil; return u ? (1 - (0.6 * Math.min(this.schutz(u.id), u.stufe)) / u.stufe) * (1 - HILFT * u.hilf) * grabenSchutz(this.z) : 0; }
  private unheilZeit(dt: number): void {
    const z = this.z, u = z.unheil; if (!u || z.zeit < u.ab) return; rundenZeit(this); if (z.zeit - dt < u.ab) this.ereignis('tobt', { text: unheilVon(u.id).name }); if (this.haelt()) u.kraft = Math.max(0, u.kraft - dt / (this.koenigDa() ? 80 / this.wucht() : 40));
    if (u.kraft > 0 && z.zeit < u.bis) return; const d = unheilVon(u.id), k = this.schaden(), art = mittel(this), folge = art ? trefferfolge(u) : u.ziele; z.unheil = null; z.unheilAb = z.zeit + (672 + Math.random() * 384) * (z.lauf > 1 ? 1 : 1.5) * (z.pruef ? 1 / OFT : gemach()); // gut elf bis knapp achtzehn Minuten
    if (this.koenigDa()) { this.nachPhase(u.kraft <= 0, k); if (u.kraft <= 0) return; }
    if (u.kraft <= 0) {
      siegesfest(z); if (z.pruef) this.hier1('sieg'); const neu = u.stufe > this.besiegt(u.id), steine = z.pruef ? 25 : (neu ? u.stufe * (u.id === 'drache' ? 25 : 2) : 0) + this.notgroschen(u.stufe); if (neu) z.besiegt[u.id] = u.stufe; z.steine += steine; z.steineJe += steine; const l = this.lohn(120); this.gib(l);
      this.ereignis('bezwungen', { text: `${d.name} bezwungen!${z.pruef ? ` +${steine} Grenzsteine für mehr Schutz` : neu ? ` Alles ${Math.round(UNHEIL_PLUS * 100)} % schneller für immer, +${steine} Grenzsteine` : steine ? ` +${steine} Grenzsteine für deinen Schutz` : ' Zum Dank gibt es Waren'}` }); return;
    }
    const trost = Math.floor(this.notgroschen(u.stufe) / 4); z.steine += trost; z.steineJe += trost;
    const weg = Math.max(1, Math.round(u.ziele.length * k)); let n = 0; for (const id of folge.slice(0, weg)) if (z.haeuser.some((h) => h.id === id)) { z.kaputt[id] = z.zeit + HEILT; this.last.set(id, 0); n++; } for (const w of d.raubt) z.w[w] *= 1 - (z.lauf > 1 ? 0.25 : 0.15) * k;
    this.ereignis('getroffen', { text: `${d.name}: ${n === 0 ? 'Kein Haus ist' : n === 1 ? 'Ein Haus ist' : n + ' Häuser sind'} beschädigt. ${art ? `Rechtzeitig geholfen: ${u.runden?.gut.length ?? 0} von 5. ` : ''}${trost ? `+${trost} Grenzsteine zum Trost. ` : ''}${this.unheilOffen(u.id) ? `${this.schutz(u.id) >= u.stufe ? 'Beim nächsten Mal schneller zupacken!' : `Dagegen hilft nur mehr Schutz: ${d.schutz}`}` : ''}` });
  }
  /** Auf dem Festland hängt der Sieg am vollen Schutz. Solange er fehlt, bringt jedes Unheil Grenzsteine, damit niemand festsitzt */
  private notgroschen(stufe: number): number { return this.z.feld && this.z.mal < this.malStufen() && UNHEIL.some((u) => this.schutz(u.id) < u.stufen) ? 100 * stufe : 0; }
  schaeden(): number { return Object.keys(this.z.kaputt).length; }
  flickPreis(): Menge { return runde({ holz: Math.max(30, this.brutto('holz') * 15), stein: Math.max(20, this.brutto('stein') * 15) }); }
  flicke(): Antwort { const p = this.flickPreis(); if (!this.schaeden()) return 'Alles ist heil'; if (!this.reicht(p)) return 'Das reicht noch nicht'; this.zahle(p); this.z.kaputt = {}; return null; }
  /** Was lange genug kaputt war, heilt von allein, auch solange ein Naturwesen im Weg steht */
  private heilt(): void { const z = this.z; for (const id in z.kaputt) if (z.kaputt[id]! <= z.zeit || !z.haeuser.some((h) => h.id === +id)) delete z.kaputt[id]; }
  private losUnheil(): void {
    const z = this.z;
    if (z.unheil || this.koenigDa() || z.zeit < z.unheilAb || (z.pruef ? !regelt(this, 'jagd') || z.haeuser.length < 6 : z.haeuser.length < 12 || !this.zahl('markt'))) return; const l = UNHEIL.filter((u) => u.id !== z.unheilWar && this.kannKommen(u.id)); if (l.length) this.weckeUnheil(l[(Math.random() * l.length) | 0]!.id, VORWARNUNG);
  }

  // ---------- Festland ----------
  frei(p: number): boolean { return !!this.z.feld?.frei.includes(p); }
  /** Angreifen lässt sich nur, was an eigenes Land grenzt */
  angreifbar(p: number): boolean { return !!this.z.feld && !this.frei(p) && this.z.feld.frei.some((q) => neben(p, q)); }
  /** So viel verlangt die Prüfung. Leute aus der Grotte nebenan machen sie leichter */
  pruefziel(p: number): number { return Math.max(1, PROVINZEN[p]!.ziel - beistand(this.z, 'pruefung', p)); }
  /** Der Satz zur Prüfung mit der Zahl, die wirklich gilt: Alte Bekannte nebenan können sie senken */
  pruefsatz(p: number): string { const q = PROVINZEN[p]!, n = this.pruefziel(p); return n === q.ziel ? q.pruefung : q.pruefung.replace(/ V$/, ' ' + roemisch(n)).replace(String(q.ziel), String(n)); }
  bestanden(p: number): boolean { return PROVINZEN[p]!.wert(this) >= this.pruefziel(p); }
  /** Jede Festung kostet mehr als die vorige, egal in welcher Reihenfolge. Wer schon ein Weltreich hat, trifft auf stärkere Gegner */
  kriegPreis(p: number): Menge { const f = this.z.feld!; return runde(ruestungMit(this.z, p, kriegsPreis([...PROVINZEN[p]!.waren, 'staerke'], KRIEG_WERT * KRIEG_WACHS ** (f.frei.length - 1) * 50 ** this.z.weltreich))); }
  /** Womit die Truppe stärker wird: geübte Kasernen und der Segen. Bei jeder Wiederholung hält der Gegner länger stand */
  /** Rabeas Schanzen bremsen die Belagerung, gute Leitern von nebenan beschleunigen sie */
  schanzKraft(p: number): number { return (this.verschanzt(p) ? SCHANZE : 1) * (1 + beistand(this.z, 'leiter', p)); }
  verschanzt(p: number): boolean { return !!this.z.feld?.rabea?.schanzen.includes(p); }
  wucht(): number { return ((1 + 0.1 * this.meister('kaserne')) * (this.z.zeit < this.z.segenBis ? 2 : 1) * (this.z.feld?.rabea?.freund ? FREUND : 1) * wuchtMal(this.z)) / (1 + 0.5 * this.z.weltreich); }
  belagere(p: number): Antwort {
    const f = this.z.feld; if (!f || this.frei(p)) return 'Das gehört schon dir'; if (this.z.kampf) return imWeg(this.z.kampf.nr); if (f.krieg) return 'Eine Belagerung nach der anderen'; if (!this.angreifbar(p)) return 'Dorthin führt noch kein Weg'; if (!this.bestanden(p)) return 'Erst die Prüfung: ' + this.pruefsatz(p);
    const m = this.kriegPreis(p); if (!this.reicht(m)) return 'Das reicht noch nicht'; this.zahle(m); f.krieg = { p, rest: 1 - beistand(this.z, 'graben', p), naechster: this.z.zeit + 30, ausfall: null }; this.ereignis('belagerung', { ...festung(p), text: `Die Belagerung beginnt: ${PROVINZEN[p]!.burg}` }); return null;
  }
  /** Mit anpacken: den Ausfall zurückwerfen, oder ein Stoß mit dem Rammbock. Der ist schwer und muss danach neu ausholen. Falsch: Es ging nicht */
  stuerme(n = 1): boolean { const k = this.z.feld?.krieg; if (!k) return false; if (k.ausfall) k.ausfall.kraft = Math.max(0, k.ausfall.kraft - 0.07 * n); else { if (this.ausholen() > 0) return false; k.rest = Math.max(0, k.rest - STOSS); k.ramme = this.z.zeit + AUSHOLEN; } return true; }
  /** So viele Sekunden, bis der Rammbock wieder zustoßen kann */
  ausholen(): number { return Math.min(AUSHOLEN, Math.max(0, (this.z.feld?.krieg?.ramme ?? 0) - this.z.zeit)); }
  koenigDa(): boolean { return (this.z.feld?.phase ?? -1) >= 0 && this.z.mal < this.malStufen(); }
  koenigPreis(): Menge { return runde(kriegsPreis(['tuch', 'ziegel', 'glas', 'schmuck', 'stahl', 'kristall', 'staerke'], KOENIG_WERT * 50 ** this.z.weltreich * (1 - koenigHilfe(this.z)))); }
  koenigFehlt(): string[] { const l: string[] = [], n = 9 - (this.z.feld?.frei.length ?? 0); if (n) l.push(`${n} ${n === 1 ? 'Festung' : 'Festungen'}`); for (const u of UNHEIL) if (this.schutz(u.id) < u.stufen) l.push(`${u.schutz} auf voller Stufe`); return l; }
  ruesteKoenig(): Antwort {
    const f = this.z.feld; if (!f || this.koenigDa()) return 'Er ist schon da'; if (this.z.kampf) return imWeg(this.z.kampf.nr); if (this.z.mal >= this.malStufen()) return 'Den Nebelkönig gibt es nicht mehr'; if (this.koenigFehlt().length) return 'Es fehlt noch: ' + this.koenigFehlt()[0]; if (this.z.unheil) return 'Eins nach dem anderen'; if (this.z.zeit < f.ab) return 'Deine Leute müssen kurz verschnaufen';
    if (!f.geruestet) { const m = this.koenigPreis(); if (!this.reicht(m)) return 'Das reicht noch nicht'; this.zahle(m); f.geruestet = true; } f.phase = 0; this.phase(8); return null;
  }
  private phase(warnung: number): void { const i = this.z.feld!.phase, id = BESTEN[i]!; this.weckeUnheil(id, warnung, unheilVon(id).stufen); this.ereignis('koenig', { text: 'Der Nebelkönig: ' + SPRUECHE[i]! }); }
  private nachPhase(sieg: boolean, k: number): void {
    const z = this.z, f = z.feld!; if (!sieg) { f.phase = -1; f.ab = z.zeit + 45; if (k > 0) this.ereignis('koenigweg', { text: 'Der Nebelkönig lacht und zieht sich zurück. Deine Rüstung behältst du' }); return; }
    if (++f.phase < BESTEN.length) { this.phase(6); return; } z.mal = this.malStufen(); z.siege++; z.weltreich++; this.plus1('weltreich'); z.steine += FESTLAND.steine; z.steineJe += FESTLAND.steine; if (!this.angeschlossen(FESTLAND.id)) z.reich.push(FESTLAND.id); this.gib(this.lohn(600)); this.ereignis('weltreich');
  }
  private feldzugZeit(dt: number): void {
    hallenZeit(this); const f = this.z.feld!, k = f.krieg, z = this.z; if (!k) return;
    if (k.ausfall) { k.ausfall.kraft -= (dt / AUSFALL) * (this.fern ? 1.1 + this.schutz('raub') : 0.24 * this.schutz('raub')); if (k.ausfall.kraft <= 0) { k.ausfall = null; this.ereignis('ausfallweg', { ...festung(k.p), text: 'Der Ausfall ist abgewehrt!' }); } else if (z.zeit >= k.ausfall.bis) { k.ausfall = null; k.rest = Math.min(1, k.rest + 0.2); this.ereignis('ausfalldurch', { ...festung(k.p), text: 'Die Belagerten haben die Mauer geflickt' }); } }
    else { k.rest -= (dt / BELAGERT) * this.wucht() * this.schanzKraft(k.p); if (k.rest > 0 && z.zeit >= k.naechster) { k.naechster = z.zeit + 35 + Math.random() * 20; k.ausfall = { bis: z.zeit + AUSFALL, kraft: 1 - beistand(z, 'ausfall', k.p) }; this.ereignis('ausfall', { ...festung(k.p), text: 'Ausfall! Werft sie zurück!' }); } }
    if (k.rest > 0) return; const p = k.p; f.krieg = null; f.frei.push(p); this.plus1('festung'); z.land.push(...stuecke(p)); z.mal = f.frei.length - 1; const n = 500 * z.mal; z.steine += n; z.steineJe += n; this.gib(this.lohn(240 * (1 + beistand(z, 'beute', p)))); this.ordne(); this.ereignis('erobert', { ...festung(p), text: String(p) });
  }

  // ---------- Besondere Inseln ----------
  private hier(id: string): boolean { return this.z.aufgabe === id; }
  private kann(id: string): boolean { return this.z.geschafft.includes(id); }
  plus1(k: string): void { this.z.zaehl[k] = (this.z.zaehl[k] ?? 0) + 1; }
  neuWachs(): number { return this.hier('teuer') ? 2.5 : this.da('moor') ? 1.5 : this.kann('teuer') ? 1.8 : NEU_WACHS; }
  sattKraft(): number { return this.kann('hunger') ? 2 : 1.5; }

  // ---------- Preise ----------
  zahl(t: Typ): number { let n = 0; for (const h of this.z.haeuser) if (h.typ === t) n++; return n; }
  offen(t: Typ): boolean { const n = DEF[t].nach; if (!this.bekannt(t)) return false; return !n || this.zahl(n) > 0 || this.zahl(t) > 0; }
  preis(t: Typ): Menge { return mal(DEF[t].kosten, this.neuMal() * this.neuWachs() ** this.zahl(t)); }
  /** Alle Nachlässe auf neue Gebäude zusammen */
  private neuMal(): number { return this.lehrgeld() * this.idee('neu') * 0.9 ** (this.z.erbe.preis ?? 0); }
  /** Preis für n weitere Stufen */
  stufenPreis(h: Haus, n = 1): Menge { let s = 0; for (let i = 0; i < n; i++) s += STUFE_WACHS ** (h.st - 1 + i); return mal(DEF[h.typ].kosten, this.lehrgeld() * this.idee('stufe') * 0.92 ** (this.z.erbe.stufe ?? 0) * STUFE_ANTEIL * s); }
  /** Wie viele Stufen gehen sich aus, höchstens 100 */
  stufenDrin(h: Haus): number { let n = 0; while (n < 100 && h.st + n < this.hoechstStufe(h) && this.reicht(this.stufenPreis(h, n + 1))) n++; return n; }
  landPreis(p: number): Menge {
    const n = (this.z.feld ? this.z.land.filter((q) => provinzVon(q) === HEIMAT).length : this.z.land.length) - 1, k = 0.8 ** (this.z.erbe.karte ?? 0) * this.idee('land') * (this.kann('klein') ? 0.5 : 1) * (this.da('ring') ? 0.5 : 1) * (wirkt(this.z, 'frei') ? 0.5 : 1) * (gabeVonFreund(this.z, 'jorinde') ? 0.9 : 1) * this.lehrgeld(), billig = [0.5, 0.75][n] ?? 1, m: Menge = { holz: 60 * 2.05 ** n * k * billig, stein: 25 * 2.05 ** n * k * billig }; // die ersten beiden Stücke gibt es günstiger
    if (n >= 4 && (this.zahl('markt') || this.z.w.muenze >= 1)) m.muenze = 25 * 2 ** (n - 4) * k;
    if (this.karte.fund[p] === 3 && !freierWeg(this.z)) m.staerke = 40 * 12 ** (ringVon(p) - 2) * k;
    return runde(m);
  }
  reicht(m: Menge): boolean { for (const w in m) if (this.z.w[w as Ware] < m[w as Ware]! - 1e-6) return false; return true; }
  private zahle(m: Menge): void { for (const w in m) this.z.w[w as Ware] = Math.max(0, this.z.w[w as Ware] - m[w as Ware]!); }
  gib(m: Menge, zaehlt = true): void { for (const w in m) { this.z.w[w as Ware] += m[w as Ware]!; if (zaehlt) this.z.ruhm += m[w as Ware]! * WERT[w as Ware]; } }

  // ---------- Leute ----------
  leute(): number { let n = 5 + 5 * (this.z.erbe.leute ?? 0) + this.z.dorf * 2 + (this.z.hier.gaeste ?? 0) + SIEDLER * siedler(this.z); for (const h of this.z.haeuser) if (h.typ === 'haus') n += (3 + h.st) * this.meisterKraft('haus'); return Math.floor(n * this.leuteKraft()); }
  /** Wie viele Leute aus einem Platz werden */
  leuteKraft(): number { return this.idee('leute') * (this.hier('einsam') ? 0.5 : 1) * (this.kann('einsam') ? 1.25 : 1); }
  arbeiter(): number { let n = 0; for (const h of this.z.haeuser) n += DEF[h.typ].leute; return n; }

  // ---------- Handlungen ----------
  baue(t: Typ, x: number, y: number): Antwort {
    const d = DEF[t]; if (!this.offen(t)) return 'Noch nicht freigeschaltet';
    if (d.hoechstens && this.zahl(t) >= d.hoechstens) return d.hoechstens > 1 ? `Mehr als ${d.hoechstens} braucht dein Land nicht` : 'Davon gibt es nur eines';
    const g = verbot(this, t) ?? this.baubar(t, x, y); if (g) return g;
    if (this.arbeiter() + d.leute > this.leute()) return 'Dir fehlen Leute: Baue ein Wohnhaus';
    const p = this.preis(t); if (!this.reicht(p)) return 'Das reicht noch nicht';
    const k = this.neuMal(); this.zahle(p); this.z.haeuser.push({ id: ++this.z.nr, typ: t, x, y, st: this.startStufe(t), ...(k < 0.5 && { k }) }); this.ordne(); this.lerne(t, 1); return null;
  }
  werteAuf(h: Haus, n = 1): Antwort { if (OHNE_STUFEN.has(h.typ)) return 'Mehr geht hier nicht'; if (h.st + n > this.hoechstStufe(h)) return this.burgBremst(h) ? `Höher als Stufe ${this.hoechstStufe(h)} geht es erst mit einer größeren Burg` : `Der Boden trägt nur bis Stufe ${this.hoechstStufe(h)}`; const p = this.stufenPreis(h, n); if (n < 1 || !this.reicht(p)) return 'Das reicht noch nicht'; this.zahle(p); h.st += n; if (h.typ === 'traeger') this.ordne(); this.lerne(h.typ, n); return null; }
  reisseAb(h: Haus): Antwort {
    if (this.z.unheil?.ziele.includes(h.id)) return 'Nicht, solange das Unheil hier wütet'; // sonst wäre eine Runde des Gegenmittels nicht mehr zu schaffen
    if (h.typ === 'herberge' && this.z.quartier.wer) return 'Darin wohnt noch jemand';
    if (h.typ === 'haus' && this.arbeiter() > this.leute() - Math.ceil((3 + h.st) * this.meisterKraft('haus') * this.leuteKraft())) return 'Die Leute werden gebraucht';
    const k = Math.min(0.5, this.neuMal(), ...this.z.haeuser.map((q) => (q.typ === h.typ ? q.k ?? 1 : 1))); // der günstigste der Reihe zählt, sonst lohnte es sich, mit Gästen billig zu bauen und nach dem Abschied abzureißen
    this.gib(mal(DEF[h.typ].kosten, k * this.neuWachs() ** (this.zahl(h.typ) - 1)), false); this.z.haeuser = this.z.haeuser.filter((q) => q !== h); this.ordne(); return null;
  }
  kaufbar(p: number): boolean { return (!this.z.feld || provinzVon(p) === HEIMAT) && !this.z.land.includes(p) && !((this.hier('klein') || regelt(this, 'land')) && this.z.land.length >= 9) && nachbarn(p).some((q) => this.z.land.includes(q)); }
  kaufeLand(p: number): Antwort {
    if (this.z.kampf) return imWeg(this.z.kampf.nr); if (!this.kaufbar(p)) return 'Zu weit weg'; const m = this.landPreis(p), im = hindernis(this, p); if (im && im.hat < im.braucht) return im.q.haus ? `${im.q.name}: Bring deine ${im.q.wer} zusammen auf ${im.braucht} Stufen` : `${im.q.name}: Baue zuerst die Burg aus`;
    if (!this.reicht(m)) return m.staerke && this.z.w.staerke < m.staerke ? 'Das Land ist bewacht, du brauchst mehr Stärke' : 'Das reicht noch nicht';
    const weg = im ?? hindernis(this, p, true); // auch wer Offene Pfade hat, bekommt, was dahinter lag
    this.zahle(m); this.z.land.push(p); this.ordne(); if (weg) { this.gib(this.lohn(60)); this.ereignis('huerde', { x: (p % 9) * 10 + 5, y: ((p / 9) | 0) * 10 + 5, text: weg.q.weg }); }
    const f = this.karte.fund[p], x = (p % 9) * 10 + 5, y = ((p / 9) | 0) * 10 + 5;
    if (f === 1) { const l = this.lohn(90); this.gib(l); this.ereignis('truhe', { x, y, text: 'Schatztruhe gefunden!' }); }
    else if (f === 2) { this.z.dorf++; this.ereignis('dorf', { x, y, text: 'Ein Dorf schließt sich an: alles 10 % schneller' }); }
    else if (f === 3) { this.plus1('raub'); this.gib(this.lohn(240)); this.ereignis('sieg', { x, y, text: 'Räuberlager erobert, reiche Beute!' }); }
    return null;
  }
  /** Auf der allerersten Insel fangen Geschenke klein an, sonst überholt ein Glücksfall das ganze Dorf. Nach 25 Minuten gilt der volle Wert */
  private anlauf(): number { const z = this.z; return z.lauf > 1 || z.pruef || z.insel ? 1 : Math.min(1, 0.3 + z.zeit / 2140); }
  /** Beute im Wert von so vielen Sekunden Produktion, mindestens ein Grundstock */
  lohn(sek: number): Menge {
    sek *= this.anlauf();
    const b = this.bruttoAlle(), m: Menge = { holz: Math.max(30, (b.holz ?? 0) * sek), stein: Math.max(15, (b.stein ?? 0) * sek) };
    for (const w of WAREN) if (w !== 'holz' && w !== 'stein') { const q = (b[w] ?? 0) * sek * 0.6; if (q > 0) m[w] = q; }
    return m;
  }
  /** brutto für alle Waren in einem Gang. Nach langer Abwesenheit löschen Schiffe Hunderte Ladungen, da zählt das */
  private bruttoAlle(): Menge { const m: Menge = {}, tk = new Map<Typ, number>(); let g = -1; for (const h of this.z.haeuser) { const r = DEF[h.typ].raus; if (!r || this.z.kaputt[h.id]) continue; if (g < 0) g = this.global(); let k = tk.get(h.typ); if (k === undefined) tk.set(h.typ, (k = this.typKraft(h.typ))); const q = this.stufenKraft(h.st) * (this.lagen.get(h.id) ?? 1) * k * g; for (const w in r) m[w as Ware] = (m[w as Ware] ?? 0) + r[w as Ware]! * q; } return m; }
  /** Um so viel weniger Zutaten braucht das Haus, gemessen an dem, was es schafft */
  spart(h: Haus): number { return this.sparen.get(h.id) ?? 1; }
  brutto(w: Ware): number { let s = 0, g = -1; const tk = new Map<Typ, number>(); for (const h of this.z.haeuser) { const r = DEF[h.typ].raus?.[w]; if (!r || this.z.kaputt[h.id]) continue; if (g < 0) g = this.global(); let k = tk.get(h.typ); if (k === undefined) tk.set(h.typ, (k = this.typKraft(h.typ))); s += r * (this.stufenKraft(h.st) * (this.lagen.get(h.id) ?? 1) * k * g); } return s; } // wie kraft, aber Gemeinsames nur einmal
  /** Faktor aus allen gelernten Ideen auf Preise, Leute oder Kampf */
  idee(was: 'neu' | 'stufe' | 'land' | 'idee' | 'leute' | 'hieb' | 'burg'): number { let k = festKraft(this.z, was) * tischIdee(this.z, was) * gastPreis(this.z, was); if (this.z.forsch.length) for (const f of BESONDERE) if (f[was] && this.z.forsch.includes(f.id)) k *= f[was]!; return k; }
  ideenPreis(id: string): Menge { const f = FORSCHUNG.find((q) => q.id === id)!; return mal(f.kosten, this.idee('idee') * teuerung(this.z) * 0.9 ** (this.z.erbe.wissen ?? 0)); }
  /** Hat man an der Weggabelung schon die andere Seite gewählt? */
  verwehrt(id: string): boolean { const f = FORSCHUNG.find((q) => q.id === id)!; return !!f.gabel && !this.z.erbe.gabel && !this.z.forsch.includes(id) && FORSCHUNG.some((q) => q !== f && q.gabel === f.gabel && this.z.forsch.includes(q.id)); }
  forschbar(id: string): boolean { const f = FORSCHUNG.find((q) => q.id === id)!; return this.forschDa(id) && !this.z.forsch.includes(id) && !this.verwehrt(id) && (!f.nach || this.z.forsch.includes(f.nach)) && (!f.ab || this.zahl(f.ab) > 0); }
  erforsche(id: string): Antwort { const f = FORSCHUNG.find((q) => q.id === id); if (!f || !this.forschbar(id)) return f && this.verwehrt(id) ? 'Du hast an dieser Weggabelung schon gewählt' : 'Noch nicht möglich'; const m = this.ideenPreis(id); if (!this.reicht(m)) return 'Das reicht noch nicht'; this.zahle(m); this.z.forsch.push(id); if (id === 'ochsen') this.ordne(); return null; }
  malStufen(): number { return this.insel()?.stufen ?? GRENZMAL.length; }
  baueMal(): Antwort {
    const m = this.malPreis(), z = this.z, q = this.insel(); if (z.kampf) return imWeg(z.kampf.nr); if (z.feld && z.mal < this.malStufen()) return 'Der letzte Grenzstein wächst mit jeder Eroberung'; if (!m) return q ? 'Das Wahrzeichen steht' : 'Das Grenzmal steht'; if (z.burg < malBurg(this)) return `Baue vorher deine Burg aus. Nötig: ${BURG_NAMEN[malBurg(this)]}`; if (!this.reicht(m)) return 'Das reicht noch nicht'; this.zahle(m); z.mal++;
    if (z.mal === this.malStufen()) { z.siege++; if (q && !this.angeschlossen(q.id)) { z.reich.push(q.id); z.steine += q.steine; z.steineJe += q.steine; if (q.id === 'herz') { z.krone = 1; this.ereignis('krone'); } else this.ereignis('angeschlossen'); } else this.ereignis('gewonnen'); }
    if (z.aufgabe && z.mal >= AUFGABE_MAL && !this.kann(z.aufgabe)) { z.geschafft.push(z.aufgabe); this.ereignis('aufgabe'); } return null;
  }
  private kran(): number { return (2 / 3) ** this.ausbau('kran') * gastMal(this.z, 'mal'); }
  private malStufe(i: number): Menge | null { const q = this.insel(); return q ? (i < q.stufen ? mal(q.kosten, q.wachs ** i) : null) : GRENZMAL[i] ?? null; }
  /** Preis des nächsten Abschnitts, null, wenn das Grenzmal steht */
  malPreis(): Menge | null { if (this.z.feld || this.z.pruef) return null; const m = this.malStufe(this.z.mal); return m ? mal(m, this.kran()) : null; }
  feuerPreis(): Menge { return mal(this.malStufe(this.malStufen() - 1)!, FEUER_ANTEIL * FEUER_WACHS ** this.z.feuer * this.kran()); }
  schuereFeuer(): Antwort { if (this.z.mal < this.malStufen()) return this.z.insel ? 'Erst muss das Wahrzeichen stehen' : 'Erst muss das Grenzmal stehen'; const p = this.feuerPreis(); if (!this.reicht(p)) return 'Das reicht noch nicht'; this.zahle(p); this.z.feuer++; return null; }

  // ---------- Hafen ----------
  hafenOffen(): boolean { return this.z.siege > 0; }
  ausbau(id: string): number { return this.z.hafen.ausbau[id] ?? 0; }
  schiffe(): number { return 1 + this.ausbau('schiff'); }
  /** Dauer einer Fahrt in Sekunden */
  reiseDauer(i: number): number { return REISEN[i]!.min * 60 * 0.85 ** this.ausbau('segel') * lotsenlicht(this) * fahrtMal(this.z) * schiffHilfe(this) * gastMal(this.z, 'fahrt'); }
  reisePerlen(i: number): number { return Math.round(REISEN[i]!.perlen * (this.z.hafen.funde.length < FUNDE.length ? 1 : 1.5) * perlenMal(this.z)); }
  reiseOffen(i: number): boolean { return (this.z.zaehl.fahrt ?? 0) >= REISEN[i]!.ab; }
  /** Proviant: ein Teil dessen, was in der Zeit entsteht, wenigstens ein Grundstock */
  reisePreis(i: number): Menge { const q = REISEN[i]!, m: Menge = {}; for (const w of q.braucht) m[w] = Math.max((w === 'eisen' || w === 'staerke' ? 5 : 40) * q.min, this.brutto(w) * q.min * 60 * 0.1) * (gabeVonFreund(this.z, 'hinnerk') ? 0.5 : 1); return runde(m); }
  schicke(i: number): Antwort {
    const h = this.z.hafen; if (!this.hafenOffen() || !REISEN[i]) return 'Du hast noch keinen Hafen'; if (!this.reiseOffen(i)) return 'So weit traut sich noch niemand'; if (h.fahrten.length >= this.schiffe()) return 'Alle Schiffe sind unterwegs';
    const p = this.reisePreis(i); if (!this.reicht(p)) return 'Der Proviant reicht noch nicht'; this.zahle(p); const d = this.reiseDauer(i); h.fahrten.push({ ziel: i, rest: d, ganz: d }); return null;
  }
  /** Lässt die Schiffe fahren. Mit Lotse brechen sie sofort wieder auf */
  private segle(dt: number): void {
    const h = this.z.hafen; if (!h.fahrten.length) return;
    for (const f of [...h.fahrten]) { f.rest -= dt; while (f.rest <= 0) {
      this.kehreHeim(f); const p = this.reisePreis(f.ziel);
      if (this.ausbau('lotse') && h.lotse && this.reicht(p)) { this.zahle(p); f.ganz = this.reiseDauer(f.ziel); f.rest += f.ganz; f.boote = 0; this.ereignis('ablegen'); } else { h.fahrten = h.fahrten.filter((q) => q !== f); break; }
    } if (this.da('herz')) this.loesche(f, Math.min(BOOTE, Math.floor((1 - f.rest / f.ganz) * BOOTE))); }
  }
  /** Lädt eine Fahrt aus, bis so viele ihrer Boote da sind. Am Herz der See kommen sie schon unterwegs, sonst alle mit dem Schiff. Auf einen Schlag wäre es dort mehr, als das Dorf in einer halben Stunde schafft */
  private loesche(f: Fahrt, bis: number): void { const n = bis - (f.boote ?? 0); if (n <= 0) return; f.boote = bis; this.gib(this.lohn((REISEN[f.ziel]!.min * 20 * 2 ** this.ausbau('fracht') * n) / BOOTE)); }
  private kehreHeim(f: Fahrt): void {
    const i = f.ziel, h = this.z.hafen, q = REISEN[i]!, offen = FUNDE.filter((f) => !h.funde.includes(f.id)), fund = offen.length && Math.random() < fundAussicht(h, i) ? offen[(Math.random() * offen.length) | 0]! : null, n = this.reisePerlen(i);
    this.plus1('fahrt'); this.hier1('fahrt'); h.perlen += n; h.perlenJe += n; this.loesche(f, BOOTE); if (fund) { h.funde.push(fund.id); h.woher[fund.id] = i; h.pech = 0; } else if (offen.length) h.pech += q.fund;
    this.ereignis('heimkehr', { text: `Schiff zurück von: ${q.name}. ${n} Perlen` }); if (fund) this.ereignis('fund', { text: fund.name });
  }
  ausbauPreis(id: string): number { const a = AUSBAU.find((q) => q.id === id)!; return Math.ceil(a.preis * a.wachs ** this.ausbau(id)); }
  kaufeAusbau(id: string): Antwort { const a = AUSBAU.find((q) => q.id === id)!, h = this.z.hafen, p = this.ausbauPreis(id); if (this.ausbau(id) >= a.max) return 'Schon voll'; if (h.perlen < p) return 'Dir fehlen Perlen'; h.perlen -= p; h.ausbau[id] = this.ausbau(id) + 1; return null; }

  rufeSegen(): Antwort { if (!this.zahl('steinkreis')) return 'Dafür brauchst du einen Steinkreis'; if (this.z.zeit < this.z.segenAb) return 'Die Steine ruhen noch'; this.plus1('segen'); this.hier1('segen'); this.z.segenBis = this.z.zeit + segenDauer(this.z); this.z.segenAb = this.z.zeit + (this.da('grotte') ? 105 : 210) * segenRuhe(this.z) * gastMal(this.z, 'ruhe'); return null; }
  handkraft(): number { let k = 3 ** (this.z.erbe.hand ?? 0) * (this.hier('hand') ? 20 : 1) * (this.kann('hand') ? 5 : 1); for (const f of FORSCHUNG) if (f.hand && this.z.forsch.includes(f.id)) k *= f.hand; return k * festKraft(this.z, 'hand') * (wirkt(this.z, 'hand') ? 5 : 1); }
  /** Von Hand sammeln: liefert, was es gab */
  /** extra: Schwung und Volltreffer */
  sammle(x: number, y: number, extra = 1): Menge | null {
    if (!this.mein(x, y) || this.inBurg(x, y) || regelt(this, 'haende')) return null; const i = y * B + x, n = this.karte.natur[i]!, was: Ware | null = n === EICHE || n === TANNE ? 'holz' : n === FELS ? 'stein' : n === BUSCH ? 'brot' : n === ADER ? 'erz' : null;
    if (!was || this.leerBis(x, y) || (this.hausAuf(x, y))) return null;
    if (was === 'erz' && !this.zahl('markt')) return null;
    const e = this.z.ernte[i] ?? [0, 0], m: Menge = { [was]: (this.handkraft() + (this.z.forsch.includes('hand3') ? this.brutto(was) : 0)) * handMal(this.z) * extra };
    if (!wirkt(this.z, 'hand')) e[0]++; if (e[0] >= 8) { e[0] = 0; e[1] = this.z.zeit + nachwuchs(this.z) / (gabeVonFreund(this.z, 'mechthild') ? 2 : 1); } this.z.ernte[i] = e; this.plus1('hand'); this.gib(m); return m;
  }
  /** Ist hier gerade abgeerntet? */
  leerBis(x: number, y: number): boolean { return (this.z.ernte[y * B + x]?.[1] ?? 0) > this.z.zeit; }
  fangeHirsch(): Menge | null { if (!this.z.hirsch) return null; this.z.hirsch = null; this.plus1('hirsch'); this.hier1('hirsch'); const m = this.lohn(120 * (1 + (this.z.erbe.hirsch ?? 0) * 0.75) * hirschMal(this.z)); this.gib(m); return m; }

  // ---------- Leistung ----------
  segenKraft(): number { return this.da('grotte') ? 6 : 3; }
  winter(): boolean { if (OHNE_WINTER.includes(this.z.insel) && !regelt(this, 'frost')) return false; return this.da('nord') || this.hier('winter') || regelt(this, 'frost') || this.z.zeit % JAHR >= WINTER; }
  /** Der allererste Winter tut noch nicht weh */
  mild(): boolean { return this.z.lauf === 1 && this.z.zeit < JAHR && !this.hier('winter') && !this.da('nord'); }
  /** Es regnet ab und zu, aber nie im Winter. Das hilft den Feldern */
  regen(): boolean { const b = Math.floor(this.z.zeit / 120), t = this.z.zeit % 120; return !this.winter() && !['duenen', 'feuer', 'grotte'].includes(this.z.insel) && t > 20 && t < 100 && zufall(this.z.saat % 9973, b, 77) > 0.68; }
  /** Auf der ersten Insel lernen die Leute noch, jedes Ziel macht sie schneller */
  lehrzeit(): number { return this.z.lauf === 1 && !this.z.siege ? lehrtempo(this.zielZahl()) : 1; }
  /** Beim ersten Mal kostet alles mehr, mit jedem Ziel weniger */
  lehrgeld(): number { return this.z.lauf === 1 && !this.z.siege ? lehrgeld(this.zielZahl()) : 1; }
  global(): number {
    let k = TEMPO * this.lehrzeit() * (1 + 0.3 * (this.z.erbe.segen ?? 0)) * (this.z.erbe.krone ? 2 : 1); k *= 1.5 ** this.z.mal * (1 + 0.1 * this.z.dorf) * (1 + BURG_PLUS * this.z.burg); if (this.satt) k *= this.sattKraft(); k *= (1 + ERFOLG_PLUS * this.z.erfolge.length) * (1 + FEUER_PLUS) ** this.z.feuer * (1 + 0.5 * this.ausbau('glanz')) * (1 + FUND_PLUS * this.z.hafen.funde.length) * (this.z.hafen.funde.length >= FUNDE.length ? 2 : 1); if (this.hier('hand')) k /= 3; if (this.kann('winter') && this.winter()) k *= 2; if (this.z.zeit < this.z.segenBis) k *= this.segenKraft();
    k *= (1 + REICH_PLUS) ** this.z.reich.length * (1 + STERN_PLUS * this.z.sterne.length) * (this.z.krone ? KRONE_MAL : 1) * WELT_MAL ** this.z.weltreich * (1 + 0.15 * this.kontor('zunft')) * this.schub('alles') * festKraft(this.z, 'alles'); let bad = 0; for (const h of this.z.haeuser) if (h.typ === 'badehaus') bad += h.st * this.meisterKraft('badehaus'); k *= 1 + bad * 0.01;
    k *= (1 + UNHEIL_PLUS * this.siegeAlle()) * (1 + GAST_PLUS * this.z.gaeste.length) * (1 + TIER_PLUS * artenZahl(this)) * (1 + RUINE_PLUS * this.z.ruinen.length) * (1 + WEHR_PLUS * this.wehrStufen()) * (1 + WESEN_PLUS * this.z.wesen.length) * schatzAlles(this) * burgHilfe(this) * gastAlles(this.z); if (this.winter() && gabeVonFreund(this.z, 'eira')) k *= 1.05; if (this.tobt() && !this.haelt()) k /= 2;
    if (!this.warm()) k /= 2; const b = this.beben(); if (b) k *= b === 1 ? 0 : 3;
    for (const f of FORSCHUNG) if (f.alles && this.z.forsch.includes(f.id)) k *= f.alles; return k * ideenAlles(this.z, this.satt);
  }
  stufenKraft(st: number): number { const da = STUFENKRAFT[st]; if (da !== undefined) return da; let k = st; for (const m of MARKEN) if (st >= m) k *= 2; if (st < 5000 && Number.isInteger(st)) STUFENKRAFT[st] = k; return k; }
  typKraft(t: Typ): number {
    const w = DEF[t].wie ?? t; let k = volksMal(this, w) * volkskraft(this, t); for (const f of FORSCHUNG) if (f.mal?.[w] && this.z.forsch.includes(f.id)) k *= f.mal[w]!;
    if (t === 'hof' && this.regen()) k *= 1.5; if (t === 'hof' || t === 'fischer') k *= winterkorn(this.z, OHNE_WINTER.includes(this.z.insel)); if (DEF[t].rein && wirkt(this.z, 'halb')) k *= 1.25; k *= this.schub(t) * this.meisterKraft(t) * schatzTyp(this, w) * festTyp(this.z, w) * tischKraft(this, t) * gastTyp(this.z, t);
    switch (this.z.insel) {
      case 'bluete': if (t === 'hof' || t === 'schaeferei') k *= 2; break; case 'wald': if (t === 'holzfaeller') k *= 2; break; case 'duenen': if (t === 'markt') k *= 3; else if (t === 'hof') k /= 2; break;
      case 'ring': if (t === 'fischer' && this.z.pruef) k *= 5; break; case 'stein': if (t === 'steinbruch' || DEF[t].lage === 'ader') k *= 3; break; case 'grotte': if (t === 'hof') k /= 2; break;
    }
    if (this.winter() && !this.mild()) { if ((t === 'hof' || t === 'fischer') && !this.z.forsch.includes('winterkorn') && !steht(this.z, 'woelfe')) k *= t === 'hof' ? 0.25 : 0.5; else if (t === 'holzfaeller' || t === 'schmelze') k *= 1.25; }
    return k;
  }
  /** So viel ihrer Zutaten brauchen die Betriebe wirklich. */
  bedarf(): number { return wirkt(this.z, 'halb') ? 0.5 : 1; }
  /** Gesamtfaktor eines Hauses */
  kraft(h: Haus): number { return this.z.kaputt[h.id] ? 0 : this.stufenKraft(h.st) * (this.lagen.get(h.id) ?? 1) * this.typKraft(h.typ) * this.global(); }

  // ---------- Zeit ----------
  schritt(dt: number): void { if (this.z.rast) this.brichAuf(); if (this.z.kampf?.aus) return;
    const z = this.z, vor = { ...z.w }, bebt = this.beben(); z.zeit += dt; if (bebt !== 1 && this.beben() === 1) { this.hier1('beben'); this.ereignis('beben'); } this.heize(dt);
    const isst = this.arbeiter() * 0.015 * dt; this.satt = z.w.brot > isst && !this.hier('hunger'); if (this.satt) z.w.brot -= isst; // vor der Arbeit wird gegessen
    const g = this.global(), bedarf = this.bedarf(), nach = new Map<Typ, Haus[]>(); for (const h of z.haeuser) { const l = nach.get(h.typ); if (l) l.push(h); else nach.set(h.typ, [h]); }
    for (const t of TYPEN) { // die Reihenfolge der Liste ist die der Verarbeitung
      const d = DEF[t]; if (!d.raus) continue; const hs = nach.get(t); if (!hs) continue; const tk = this.typKraft(t);
      let summe = 0, ein = 0; const ks = hs.map((h) => { if (z.kaputt[h.id]) return 0; const k = this.stufenKraft(h.st) * (this.lagen.get(h.id) ?? 1) * tk * g * dt; summe += k; ein += k / this.spart(h); return k; });
      let a = 1; if (d.rein) for (const w in d.rein) { const will = d.rein[w as Ware]! * ein * bedarf; if (will > 0) a = Math.min(a, z.w[w as Ware] * this.anteil(w as Ware, t) / will); }
      if (d.rein) for (const w in d.rein) z.w[w as Ware] -= d.rein[w as Ware]! * ein * bedarf * a;
      for (const w in d.raus) { const m = d.raus[w as Ware]! * summe * a; z.w[w as Ware] += m; z.ruhm += m * WERT[w as Ware]; }
      hs.forEach((h, i) => { if (ks[i]) this.last.set(h.id, a); });
    }
    for (const w of WAREN) { z.w[w] = Math.max(0, z.w[w]); this.rate[w] += ((z.w[w] - vor[w]) / dt - this.rate[w]) * Math.min(1, dt * 0.8); }
    for (const h of z.haeuser) if (h.typ === 'taucher') { const n = (this.perlenJeMinute(h) * dt) / 60; z.hafen.perlen += n; z.hafen.perlenJe += n; }
    this.kampfZeit(dt); this.unheilZeit(dt); if (z.feld) this.feldzugZeit(dt); this.segle(dt); this.pruefeEtappen(); this.pruefeZiel(); this.pruefeWuensche();
  }
  perlenJeMinute(h: Haus): number { return (0.2 + 0.06 * Math.sqrt(h.st)) * this.meisterKraft('taucher'); }
  /** Verarbeiter dürfen einen Vorrat nie ganz leeren, wenn du etwas ansparst: ein Teil bleibt je Schritt liegen */
  private anteil(w: Ware, t: Typ): number { return w === 'brot' && t !== 'markt' ? 0.8 : w === 'holz' || w === 'brot' || w === 'brett' || (w === 'eisen' && (t === 'stahlwerk' || t === 'runenschmiede')) || (w === 'glas' && t === 'goldschmied') || (w === 'stein' && t === 'glashuette') || (w === 'kohle' && t !== 'schmelze') ? 0.35 : 1; }
  /** Läuft einmal je Sekunde: Hirsch und Baumeister */
  sekunde(): void {
    if (this.z.kampf?.aus) return;
    const z = this.z, e = z.erbe.hirsch ?? 0;
    if (z.hirsch && z.zeit > z.hirsch.bis) z.hirsch = null;
    if (!z.hirsch && z.zeit > z.hirschAb) {
      z.hirschAb = z.zeit + (300 + Math.random() * 240) * gemach() * (z.feld ? 0.5 : 1) * 0.8 ** e * hirschRuhe(z);
      const p = z.land[(Math.random() * z.land.length) | 0]!, x = (p % 9) * 10 + 1 + ((Math.random() * 8) | 0), y = ((p / 9) | 0) * 10 + 1 + ((Math.random() * 8) | 0);
      if (this.karte.boden[y * B + x]! >= SAND && !this.hausAuf(x, y) && !this.inBurg(x, y)) { z.hirsch = { x, y, bis: z.zeit + (gabeVonFreund(z, 'alwin') ? 44 : 22) }; this.ereignis('hirsch', { x, y }); }
    }
    if (z.kampf?.tobt) { if (z.fall) z.fall.bis++; } else if (!z.pruef) { this.losFall(); this.losGast(); } pruefSekunde(this); if (!z.pruef) freundeZeit(this); zierZeit(this); if (!this.fern) besuchZeit(this); ruinenZeit(this); festZeit(this); tierZeit(this); this.heilt(); if (!z.kampf) this.losUnheil(); this.losKampf(); if (z.feld) { this.rabeaZieht(); this.gegenRabea(0.002 * this.meister('kaserne')); } if (z.schub.length) z.schub = z.schub.filter((q) => q.bis > z.zeit);
    if (this.zahl('markt') && !z.pruef && z.auftraege.length < this.auftragZahl() && z.zeit > z.auftragAb) { const a = this.neuerAuftrag(); if (a) { z.auftraege.push(a); z.auftragAb = z.zeit + 20; } }
    if (z.schreiber && this.kontor('schreiber')) { const i = z.auftraege.findIndex((a) => this.reicht(mal(a.will, 2))); if (i >= 0) { this.erfuelle(i); this.ereignis('geliefert'); } }
    const er = z.pruef ? undefined : ERFOLGE.find((q) => !z.erfolge.includes(q.id) && q.wert(this) >= q.n); if (er) { z.erfolge.push(er.id); this.ereignis('erfolg', { text: er.name }); } // einer je Sekunde, damit man jeden sieht
    if (z.baumeister && z.erbe.bau) {
      let best: Haus | null = null, q = Infinity; // nur, was höchstens ein Viertel der Vorräte kostet
      for (const h of z.haeuser) { if (OHNE_STUFEN.has(h.typ) || h.st >= this.hoechstStufe(h)) continue; const p = this.stufenPreis(h); let a = 0; for (const w in p) a = Math.max(a, p[w as Ware]! / Math.max(1e-9, z.w[w as Ware])); if (a < 0.25 && a < q) { q = a; best = h; } }
      if (best) this.werteAuf(best);
    }
  }
  erfuellt(b: Bedingung): number {
    const z = this.z; switch (b.a) {
      case 'ware': return z.w[b.w] / b.n; case 'bau': return this.zahl(b.t) / b.n; case 'land': return z.land.length / b.n;
      case 'stufe': return z.haeuser.reduce((m, h) => Math.max(m, h.st), 0) / b.n; case 'forsch': return z.forsch.length / b.n; case 'mal': return z.mal / b.n;
      case 'feuer': return z.feuer / b.n; case 'fahrt': return (z.zaehl.fahrt ?? 0) / b.n; case 'fund': return z.hafen.funde.length / b.n;
      case 'leute': return this.leute() / b.n; case 'haeuser': return z.haeuser.length / b.n; case 'reich': return z.reich.length / b.n; case 'auftrag': case 'beben': case 'segen': return (z.hier[b.a] ?? 0) / b.n;
      case 'hoch': return z.haeuser.reduce((m, h) => (h.typ === b.t ? Math.max(m, h.st) : m), 0) / b.n; case 'platz': return z.haeuser.reduce((m, h) => (h.typ === b.t ? Math.max(m, this.lage(h.typ, h.x, h.y)) : m), 0) / b.n;
    }
  }
  /** Diese Ziele stehen zur Wahl. Drei auf einmal, die Reihenfolge ist frei */
  offeneZiele(): number[] { const z = this.z, l: number[] = []; if (z.insel) return l; for (let i = z.ziel; i < ZIELE.length && l.length < 3; i++) if (!z.vor.includes(i) && (i < LEHRZIELE || z.ziel >= LEHRZIELE || !l.length)) l.push(i); return l; }
  /** Geschaffte Ziele, auch die vorgezogenen */
  zielZahl(): number { return this.z.ziel + this.z.vor.length; }
  /** Hakt Etappen des laufenden Ziels ab, einmal geschafft bleibt geschafft */
  private pruefeEtappen(): void { const z = this.z; if (z.insel || z.pruef) return; let neu = false; ETAPPEN[z.ziel]?.forEach((e, i) => { const id = z.ziel + '.' + i; if (!z.etappen.includes(id) && this.erfuellt(e.wenn) >= 1) { z.etappen.push(id); neu = true; } }); if (neu) this.ereignis('etappe'); }
  private pruefeZiel(): void {
    const z = this.z, i = this.offeneZiele().find((n) => this.erfuellt(ZIELE[n]!.wenn) >= 1); if (i === undefined) return; const q = ZIELE[i]!;
    if (i > z.ziel) z.vor.push(i); else { z.ziel++; while (z.vor.includes(z.ziel)) { z.vor = z.vor.filter((n) => n !== z.ziel); z.ziel++; } } this.gib(q.lohn); this.ereignis('ziel', { text: q.text });
  }

  // ---------- Neuanfang ----------
  /** So viele Grenzsteine brächte ein Neuanfang jetzt */
  ertrag(): number { return Math.floor((this.z.ruhm / 1e6) ** 0.33 * (1 + 0.06 * (this.z.erbe.ruhm ?? 0)) * (this.z.mal >= this.malStufen() ? 2 : 1) * (1 + FEUER_STEIN * this.z.feuer) * (1 + 0.2 * this.ausbau('stein'))); }
  erbePreis(id: string): number { const e = ERBE.find((q) => q.id === id)!; return Math.ceil(e.preis * e.wachs ** (this.z.erbe[id] ?? 0)); }
  /** Fehlt noch eine andere Gabe, bevor diese wachsen kann? */
  erbeFehlt(id: string): [string, number] | null { const n = ERBE.find((q) => q.id === id)!.nach; return n && !this.z.erbe[id] && (this.z.erbe[n[0]] ?? 0) < n[1] ? n : null; }
  /** Nur am Erinnerungsbaum, also wenn gerade ein Lauf zu Ende ist */
  kaufeErbe(id: string): Antwort { if (!this.z.rast) return 'Den Erinnerungsbaum erreichst du beim Neuanfang oder nach einer Niederlage'; if (this.erbeFehlt(id)) return 'Dieser Zweig wächst noch nicht'; const e = ERBE.find((q) => q.id === id)!, p = this.erbePreis(id); if ((this.z.erbe[id] ?? 0) >= e.max) return 'Schon voll'; if (this.z.steine < p) return 'Dir fehlen Grenzsteine'; this.z.steine -= p; this.z.erbe[id] = (this.z.erbe[id] ?? 0) + 1; if (id === 'bau') this.z.baumeister = true; return null; }
  neuanfang(stamm: number, saat = (Math.random() * 1e9) | 0, aufgabe = '', insel = ''): Antwort {
    const n = this.ertrag() + this.trost(), q = inselVon(insel); if (this.z.pruef) return 'Erst musst du die Prüfung beenden'; if (this.z.kampf?.tobt && !this.z.kampf.aus) return 'Erst muss der Kampf entschieden sein'; if (q && (!this.reichOffen() || !this.erreichbar(q))) return 'Den Weg dorthin kennst du noch nicht'; if (n < 1 && !q) return 'Dein Ruhm reicht noch nicht';
    const a = this.z, z = neuerStand(saat); z.steine = a.steine + n; z.steineJe = a.steineJe + n; z.erbe = a.erbe; z.baumeister = a.baumeister; z.lauf = a.lauf + 1; z.stamm = stamm; merkeHuetten(a, z); z.siege = a.siege; z.zaehl = a.zaehl; z.erfolge = a.erfolge; z.geschafft = a.geschafft; z.aufgabe = aufgabe; z.hafen = a.hafen; z.insel = insel; z.reich = a.reich; z.sterne = a.sterne; z.krone = a.krone; z.dauer = a.dauer + a.zeit; z.siegel = a.siegel; z.siegelJe = a.siegelJe; z.kontor = a.kontor; z.schreiber = a.schreiber; z.faelle = a.faelle; z.erinnert = a.erinnert; z.schutz = a.schutz; z.besiegt = a.besiegt; z.meister = a.meister; z.weltreich = a.weltreich; z.lehre = a.lehre; z.gelernt = a.gelernt; z.gaeste = a.gaeste; z.wegfrei = a.wegfrei; z.wesen = a.wesen; z.schatz = a.schatz; z.pruefungen = a.pruefungen; z.tisch = a.tisch; z.freunde = freundeZiehenUm(a.freunde); z.zier = a.zier; z.besuch = besucheZiehenUm(a.besuch); z.ruinen = a.ruinen; z.ruine = erbeRuine(a, insel); z.spuren = erbeSpuren(a, saat, insel); z.natur = a.natur; z.chronik = a.chronik; z.reise = halte(a); z.rast = true; z.rueck = { zeit: a.zeit, haeuser: a.haeuser.length, ideen: a.forsch.length, gegen: a.kampf?.aus ? a.kampf.nr : -1 }; this.neues = ''; if (insel === FESTLAND.id) z.feld = neuerFeldzug(); z.unheilWar = a.unheilWar; z.unheilAb = 420; const auf = a.kontor.marsch ?? 0; if (auf) z.schub.push({ was: 'alles', k: 2, bis: auf * 180 }); z.forsch = a.forsch.slice(0, 3 * this.ausbau('buch'));
    const v = a.erbe.vorrat ?? 0; if (v) { z.w.holz = 50 * 4 ** v; z.w.stein = 25 * 4 ** v; }
    this.betritt(z); startgabe(this); return null;
  }
  /** Verlässt den Erinnerungsbaum: Was man dort für den Anfang gelernt hat, gilt gleich */
  brichAuf(): void {
    const z = this.z; if (!z.rast) return; z.rast = false; if (z.zeit > 1 || z.haeuser.length) return; const v = z.erbe.vorrat ?? 0; if (v && !z.pruef) { z.w.holz = Math.max(z.w.holz, 50 * 4 ** v); z.w.stein = Math.max(z.w.stein, 25 * 4 ** v); }
    for (const t of (['holzfaeller', 'steinbruch', 'haus'] as Typ[]).slice(0, z.erbe.haus ?? 0)) { const o = verbot(this, t) ? null : this.besterPlatz(t); if (o) { z.haeuser.push({ id: ++z.nr, typ: t, x: o.x, y: o.y, st: Math.min(this.boden(), Math.max(this.startStufe(t), huettenStufe(z, t))) }); this.ordne(); } }
  }
  /** Wechselt auf eine andere Insel oder in eine Prüfung und zurück */
  betritt(z: Stand): void { this.z = z; this.neues = ''; this.warmBis = 0; this.karte = baueKarte(z.saat, z.insel); this.last.clear(); this.rate = leer(); this.ordne(); this.praege(); }
  /** Holt die Zeit nach, in der das Spiel zu war. Liefert, was dazukam */
  holeNach(sek: number, schau: () => void = () => {}): Rueckkehr {
    if (this.z.rast) return { weg: sek, sek: 0, plus: {}, perlen: 0, funde: 0, fahrten: 0, erobert: -1 }; if (this.z.pruef) { this.z.pruef.weg += sek; return { weg: sek, sek: 0, plus: {}, perlen: 0, funde: 0, fahrten: 0, erobert: -1 }; } // eine Prüfung wartet, daheim zählt die Zeit
    const h = this.z.hafen, pv = h.perlenJe, fv = h.funde.length, zv = this.z.zaehl.fahrt ?? 0, ruf = this.ereignis; this.ereignis = () => {}; if (this.z.unheil) { this.z.unheil = null; this.z.unheilAb = this.z.zeit; } if (this.z.kampf && !this.z.kampf.aus) { this.z.kampf.tobt = false; this.z.kampf.dinge = []; } if (this.z.feld?.rabea) { this.z.feld.rabea.zug = null; this.z.feld.rabea.ab = this.z.zeit + sek + 120; } // wer nicht da ist, den verschont das Unheil; die Rückkehr wird im Ganzen gemeldet
    const s = Math.min(sek, (2 + 4 * (this.z.erbe.schlaf ?? 0) + wachStunden(this.z)) * 3600), vor = { ...this.z.w }, dt = Math.max(1, s / 4000); this.z.segenBis = Math.min(this.z.segenBis, this.z.zeit); const f = this.z.feld, koenig = this.koenigDa(), frei = f?.frei.length ?? 0; if (f) f.phase = -1; this.fern = true;
    for (let t = 0; t < s; t += dt) { this.schritt(dt); schau(); } if (sek > s) this.segle(sek - s); // Schiffe fahren auch weiter, wenn die Leute längst schlafen
    this.fern = false; besuchWartet(this.z, s); this.ereignis = ruf; const plus: Menge = {}; for (const w of WAREN) if (this.z.w[w] - vor[w] > 0.5) plus[w] = this.z.w[w] - vor[w]; this.z.hirsch = this.z.tier = null; this.z.unheilAb = Math.max(this.z.unheilAb, this.z.zeit + 120); if (koenig) { f!.ab = this.z.zeit + 45; this.ereignis('koenigweg', { text: 'Du warst fort, da zog der Nebelkönig ab. Deine Rüstung behältst du' }); }
    return { weg: sek, sek: s, fahrten: (this.z.zaehl.fahrt ?? 0) - zv, erobert: f && f.frei.length > frei ? f.frei[f.frei.length - 1]! : -1, plus, perlen: h.perlenJe - pv, funde: h.funde.length - fv };
  }
  speichere(): string { this.z.gesehen = Date.now(); return JSON.stringify(this.z); }
}

/** Was eine Entscheidung brachte, in Klammern */
/** Endet der Satz schon mit einer Rede, kommt kein Punkt mehr dazu */
export const siegsatz = (g: { sieg: string; lohn: number }): string => `${g.sieg}${g.sieg.endsWith('“') ? '' : '.'} ` + `+${g.lohn} Grenzsteine`;
export function wirkung(e: Folge): string {
  const t: string[] = []; if (e.gib) t.push('Waren'); if (e.schub) t.push(`${e.schub[0] === 'alles' ? 'alles' : DEF[e.schub[0]].name} ×${String(e.schub[1]).replace('.', ',')} für ${e.schub[2]} s`); if (e.perlen) t.push(`+${e.perlen} Perlen`); if (e.siegel) t.push(`+${e.siegel} Siegel`); if (e.leute) t.push(`+${e.leute} Leute`); return t.length ? ` (${t.join(', ')})` : '';
}
export function lade(text: string): Spiel | null {
  try { const z = JSON.parse(text) as Stand; if (z?.v !== 1 || !Array.isArray(z.haeuser) || !z.haeuser.every((h) => Object.hasOwn(DEF, h.typ) && Number.isInteger(h.x) && Number.isInteger(h.y)) || !heile(z, neuerStand(1)).land?.length) return null; if (z.pruef) { const q = heilePruefung(z); if (!q) return null; if (!q.pruef) return new Spiel(q); z.pruef = q.pruef; } const s = new Spiel({ ...neuerStand(z.saat), ...z, unheilAb: z.unheilAb ?? z.zeit + 300, chronik: Array.isArray(z.chronik) ? z.chronik.filter((q) => Array.isArray(q) && typeof q[0] === 'number' && typeof q[1] === 'string').slice(0, CHRONIK) : [], burg: z.burg ?? Math.min(5, z.mal + (z.haeuser.length > 8 ? 1 : 0)), wesen: z.wesen ?? (z.wegfrei ?? (z.lauf > 1 || z.mal > 0 || z.ziel >= 20) ? GEGNER.slice(0, ERSTE).map((g) => g.id) : []), kampf: z.kampf ? { ...z.kampf, dinge: z.kampf.dinge ?? [], naechst: z.kampf.naechst ?? 6, a: z.kampf.a ?? 0 } : null, freunde: neueFreunde(), zier: neueZier(), ruine: heileRuine(z.ruine, z.insel ?? ''), ruinen: heileRuinen(z.ruinen), spuren: heileSpuren(z.spuren), wegfrei: z.wegfrei ?? (z.lauf > 1 || z.mal > 0 || z.ziel >= 20), meister: z.meister ?? z.haeuser.reduce<Record<string, number>>((m, h) => { m[h.typ] = (m[h.typ] ?? 0) + h.st; return m; }, {}), w: { ...leer(), ...z.w }, hafen: { ...neuerHafen(), ...z.hafen } }); s.z.tisch = heileTisch(z.tisch); s.z.schatz = heilerSchatz(z.schatz, s.z.wesen); s.z.freunde = heileFreunde(z.freunde, s.z); s.z.zier = heileZier(z.zier, s.z); s.z.besuch = heileBesuche(z.besuch, s.z); s.z.quartier = heilesQuartier(z.quartier, s.z); s.ordne(); if (!z.gelernt) s.z.gelernt = RUFE.filter((q) => q.wenn(s)).map((q) => q.id); return s; } catch { return null; }
}
const leer = (): Record<Ware, number> => Object.fromEntries(WAREN.map((w) => [w, 0])) as Record<Ware, number>;
export const mal = (m: Menge, k: number): Menge => runde(Object.fromEntries(Object.entries(m).map(([w, n]) => [w, n * k])) as Menge);
const runde = (m: Menge): Menge => Object.fromEntries(Object.entries(m).map(([w, n]) => [w, n < 1000 ? Math.ceil(n) : Math.ceil(n / 10 ** (Math.floor(Math.log10(n)) - 2)) * 10 ** (Math.floor(Math.log10(n)) - 2)])) as Menge;
export function neuerStand(saat: number): Stand {
  return { v: 1, saat, zeit: 0, lauf: 1, stamm: (zufall(saat, 3) * 4) | 0, nr: 0, w: leer(), haeuser: [], land: [MITTE], forsch: [], ziel: 0, vor: [], etappen: [], mal: 0, burg: 0, ernte: {}, ruhm: 0, dorf: 0, segenBis: 0, segenAb: 0, hirsch: null, hirschAb: 240, steine: 0, steineJe: 0, erbe: {}, baumeister: false, gesehen: Date.now(), siege: 0, zaehl: {}, erfolge: [], aufgabe: '', geschafft: [], feuer: 0, hafen: neuerHafen(), insel: '', reich: [], sterne: [], krone: 0, dauer: 0, hier: {}, siegel: 0, siegelJe: 0, kontor: {}, auftraege: [], auftragAb: 0, schreiber: true, fall: null, fallAb: 240, faelle: [], erinnert: {}, schub: [], unheil: null, unheilAb: 1200, unheilWar: '', kaputt: {}, schutz: {}, besiegt: {}, meister: {}, feld: null, weltreich: 0, lehre: true, gelernt: [], gast: null, gaeste: [], kampf: null, wacht: 0, wegfrei: false, wesen: [], kampfAb: 0, schatz: neuerSchatz(), pruefungen: {}, pruef: null, tisch: neuerTisch(), freunde: neueFreunde(), zier: neueZier(), besuch: neueBesuche(), ruine: null, ruinen: [], spuren: neueSpuren(), quartier: neuesQuartier(), fest: neuesFest(), rast: false, rueck: null, natur: {}, chronik: [], reise: {}, tier: null, faehrten: [] };
}
/** Große Zahlen kurz: 1,23 Mio. */
const NAMEN = ['', ' Tsd.', ' Mio.', ' Mrd.', ' Bio.', ' Brd.', ' Trio.', ' Trd.', ' Quad.', ' Quadrd.', ' Quint.'];
export function kurz(n: number): string {
  if (!isFinite(n)) return '∞'; const a = Math.abs(n); if (a < 10 && a % 1 > 0.05) return n.toFixed(1).replace('.', ',').replace(',0', ''); if (a < 10000) return String(Math.floor(n)); if (opt.lang && a < 1e12) return Math.floor(n).toLocaleString('de-DE');
  const e = Math.min(NAMEN.length - 1, Math.floor(Math.log10(a * 1.0005) / 3)), q = n / 1000 ** e; return (Math.abs(q) < 10 ? q.toFixed(2) : Math.abs(q) < 100 ? q.toFixed(1) : q.toFixed(0)).replace('.', ',') + NAMEN[e];
}
