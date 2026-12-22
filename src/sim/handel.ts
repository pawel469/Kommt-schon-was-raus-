// Straßen und Fernhandel: Pflaster legen, Händler mit Esel, Tauschwerte
import { W, WAREN, def } from './daten.ts';
import type { Ware } from './daten.ts';
import { FLACH, GIPFEL } from './karte.ts';
import type { Einheit, Gebaeude } from './typen.ts';
import type { Welt } from './welt.ts';
import { bewege, brichAb } from './wirtschaft.ts';

// ---------- Straßen ----------
export const GEPLANT = 1, GEPFLASTERT = 2;
const PFLASTERZEIT = 10; // Takte je Feld
export const strassenPreis = (felder: number): number => Math.ceil(felder / 3);

export function strasseErlaubt(w: Welt, v: number, k: number): boolean {
  return w.land[k] === v && w.boden[k]! > FLACH && w.boden[k] !== GIPFEL && !w.fels[k] && w.begehbar(k);
}
/** Der Verlauf zwischen zwei Feldern; null = geht nicht */
export function strassenVerlauf(w: Welt, v: number, von: number, nach: number, weg: boolean): number[] | null {
  const geht = (k: number): boolean => (weg ? w.strasse[k]! > 0 && w.land[k] === v : strasseErlaubt(w, v, k));
  if (!geht(von) || !geht(nach)) return null;
  const l = w.wege.finde(von, nach, false, 26000, (k) => (!geht(k) ? Infinity : weg ? 1 : w.strasse[k] ? 0.45 : w.wege.feldkosten(k) + (w.feld[k] ? 2 : 0)));
  return l && [...l, von];
}
export const neueFelder = (w: Welt, l: number[]): number[] => l.filter((k) => !w.strasse[k]);

/** Nimmt freie Waren aus fertigen Gebäuden; false = nicht genug da */
export function bezahle(w: Welt, v: number, ware: number, n: number): boolean {
  const l = [...w.gebaeude.values()].filter((g) => g.v === v && g.fertig && g.aus[ware]! > g.resv[ware]!);
  if (l.reduce((s, g) => s + g.aus[ware]! - g.resv[ware]!, 0) < n) return false;
  for (const g of l) { const m = Math.min(n, g.aus[ware]! - g.resv[ware]!); g.aus[ware]! -= m; n -= m; }
  return true;
}

export function planeStrasse(w: Welt, v: number, von: number, nach: number, weg: boolean): string {
  const l = strassenVerlauf(w, v, von, nach, weg);
  if (!l) return weg ? 'Hier liegt keine zusammenhängende Straße' : 'Hier geht keine Straße entlang';
  if (weg) { for (const k of l) w.strasse[k] = 0; w.strassenNeu++; return ''; }
  const neu = neueFelder(w, l);
  if (!neu.length) return 'Hier liegt schon eine Straße';
  const preis = strassenPreis(neu.length);
  if (!bezahle(w, v, W.stein, preis)) return `Kostet ${preis} Steine`;
  for (const k of neu) { w.strasse[k] = GEPLANT; w.pfad[k] = 255; }
  w.strassenNeu++; w.bewuchsNeu++;
  return '';
}

function offeneFelder(w: Welt): number[] {
  if (w.planStand !== w.strassenNeu) { w.planStand = w.strassenNeu; w.plan = []; for (let k = 0; k < w.n; k++) if (w.strasse[k] === GEPLANT) w.plan.push(k); }
  return w.plan;
}
/** Schickt müßige Bauarbeiter pflastern, höchstens zwei zugleich */
export function schickePflasterer(w: Welt, v: number, leute: Einheit[], hoechstens = 2): void {
  const plan = offeneFelder(w);
  if (!plan.length || !leute.length) return;
  let dran = 0;
  for (const u of w.einheiten.values()) if (u.v === v && u.tun?.a === 'pflastern') dran++;
  while (dran < hoechstens && leute.length) {
    const u = leute[leute.length - 1]!, k = naechstesPflaster(w, u);
    if (k < 0) return;
    leute.pop(); dran++;
    w.belegt[k] = 1; u.weg = []; u.tun = { a: 'pflastern', ziel: k, s: 0, z: 0 };
  }
}
function naechstesPflaster(w: Welt, u: Einheit): number {
  let best = -1, bd = 1e9;
  for (const k of offeneFelder(w)) {
    if (w.strasse[k] !== GEPLANT || w.land[k] !== u.v || w.belegt[k] || !w.begehbar(k)) continue;
    const d = ((k % w.b) - u.x) ** 2 + (((k / w.b) | 0) - u.y) ** 2;
    if (d < bd && w.wege.verbunden(w.i(u.x, u.y), k)) { bd = d; best = k; }
  }
  return best;
}
export function pflastere(w: Welt, u: Einheit, t: Extract<Einheit['tun'], { a: 'pflastern' }>): void {
  const x = t.ziel % w.b, y = (t.ziel / w.b) | 0;
  if (w.strasse[t.ziel] !== GEPLANT || w.land[t.ziel] !== u.v) { brichAb(w, u); return; }
  if (t.s === 0) {
    if (!bewege(w, u)) return;
    if (u.x !== x || u.y !== y) { if (!w.geheZu(u, x, y)) { brichAb(w, u); u.ruhe = 50; } return; }
    t.s = 1; t.z = PFLASTERZEIT;
    return;
  }
  if (t.z === 6) w.melde({ t: 'picken', x: u.x, y: u.y, v: u.v });
  if (--t.z > 0) return;
  w.strasse[t.ziel] = GEPFLASTERT; w.baum[t.ziel] = 0; w.feld[t.ziel] = 0; w.belegt[t.ziel] = 0;
  w.strassenNeu++; w.bewuchsNeu++;
  const k = naechstesPflaster(w, u);
  if (k < 0) { u.tun = null; return; }
  w.belegt[k] = 1; t.ziel = k; t.s = 0;
}

// ---------- Handel ----------
const WERT: Record<Ware, number> = {
  stamm: 1.5, brett: 2.2, stein: 3, fisch: 2.5, korn: 2, mehl: 3, brot: 5, wasser: 1, schwein: 4.5, fleisch: 3.3, bier: 4.5,
  kohle: 4, eisenerz: 5, golderz: 8, eisen: 11, gold: 18,
  axt: 10, saege: 10, picke: 10, hammer: 10, sense: 10, angel: 10, schaufel: 10, schwert: 20, bogen: 20,
};
const HINLAST = 12, RUECKLAST = 8;
const ABSCHLAG = 0.65; // der ferne Käufer will auch verdienen
export const KAUFBAR = (m: number): boolean => m !== W.schwert && m !== W.bogen;
// Der Preis lebt: Jede Reise drückt den Preis der verkauften Ware und hebt den der gekauften
const DRUCK = 8, GRENZE = 40, ERHOLUNG = 150, GESUCHT = 1.3, WECHSEL = 3000;
const BEGEHRT: Ware[] = ['brett', 'fisch', 'korn', 'mehl', 'brot', 'fleisch', 'bier', 'stein', 'kohle', 'eisen'];
/** Diese Ware ist gerade gesucht und bringt mehr. Folgt allein aus Karte und Zeit, für alle Völker gleich */
export function gesucht(w: Welt): { ware: number; rest: number } {
  const n = Math.floor(w.takt / WECHSEL);
  // Schrittweite 3 ist teilerfremd zu 10: nie zweimal dieselbe hintereinander
  return { ware: W[BEGEHRT[(Math.abs(w.einst.saat) + n * 3) % BEGEHRT.length]!], rest: WECHSEL - (w.takt % WECHSEL) };
}
/** Preis in Prozent des Üblichen */
export const verkaufsKurs = (w: Welt, v: number, m: number): number => Math.round((100 - (w.voelker[v]!.verkauft?.[m] ?? 0)) * (gesucht(w).ware === m ? GESUCHT : 1));
export const kaufKurs = (w: Welt, v: number, m: number): number => 100 + (w.voelker[v]!.gekauft?.[m] ?? 0);
function bewegeKurs(w: Welt, v: number, gib: number, nimm: number): void {
  const q = w.voelker[v]!;
  q.verkauft ??= WAREN.map(() => 0); q.gekauft ??= WAREN.map(() => 0);
  q.verkauft[gib] = Math.min(GRENZE, q.verkauft[gib]! + DRUCK); q.gekauft[nimm] = Math.min(GRENZE, q.gekauft[nimm]! + DRUCK);
}
export function erholeKurse(w: Welt): void {
  if (w.takt % ERHOLUNG !== 0) return;
  for (const q of w.voelker) for (const l of [q.verkauft, q.gekauft]) if (l) for (let m = 0; m < l.length; m++) if (l[m]! > 0) l[m]!--;
}

/** So viel gibt es für eine Eselladung; null = eine Ladung reicht nicht. Ohne Welt zum üblichen Preis */
export function tausch(gib: number, nimm: number, w?: Welt, v = 0): { gib: number; nimm: number } | null {
  if (gib < 0 || nimm < 0 || gib === nimm || !KAUFBAR(nimm)) return null;
  const a = WERT[WAREN[gib]!] * ABSCHLAG * (w ? verkaufsKurs(w, v, gib) / 100 : 1), b = WERT[WAREN[nimm]!] * (w ? kaufKurs(w, v, nimm) / 100 : 1), m = Math.min(RUECKLAST, Math.floor((HINLAST * a) / b));
  return m < 1 ? null : { gib: Math.ceil((m * b) / a), nimm: m };
}

/** Das Stück des Wegs zur Küste, das durchs eigene Land führt: letztes Feld für eine Straße; -1 = nicht möglich */
export function kuestenStueck(w: Welt, g: Gebaeude): number {
  const ziel = anlegestelle(w, g), von = w.i(g.tx, g.ty);
  if (ziel < 0) return -1;
  const l = w.wege.finde(von, ziel, false);
  let letztes = -1;
  if (l) for (let i = l.length - 1; i >= 0 && strasseErlaubt(w, g.v, l[i]!); i--) letztes = l[i]!;
  return letztes >= 0 && strassenVerlauf(w, g.v, von, letztes, false) ? letztes : -1;
}

/** Nächste Anlegestelle: begehbares Ufer an der Außenküste, das niemand anderem gehört */
function anlegestelle(w: Welt, g: Gebaeude): number {
  const tuer = w.i(g.tx, g.ty);
  let best = -1, bd = 1e9;
  for (let y = 2; y < w.h - 2; y++) for (let x = 2; x < w.b - 2; x++) {
    const d = Math.hypot(x - g.tx, y - g.ty);
    if (d >= bd) continue;
    const k = w.i(x, y), l = w.land[k]!;
    if (w.boden[k]! <= FLACH || !w.begehbar(k) || (l >= 0 && l !== g.v) || bootsfeld(w, k) < 0) continue;
    if (w.wege.verbunden(tuer, k)) { bd = d; best = k; }
  }
  return best;
}
/** Welche Wasserfelder zum Meer gehören; das Gelände unter Wasser ändert sich nie */
const meere = new WeakMap<Uint8Array, Uint8Array>();
function meer(w: Welt): Uint8Array {
  let m = meere.get(w.boden);
  if (m) return m;
  m = new Uint8Array(w.n); m[0] = 1;
  const l = [0];
  while (l.length) {
    const k = l.pop()!, x = k % w.b;
    for (const q of [x > 0 ? k - 1 : -1, x < w.b - 1 ? k + 1 : -1, k - w.b, k + w.b]) if (q >= 0 && q < w.n && !m[q] && w.boden[q]! <= FLACH) { m[q] = 1; l.push(q); }
  }
  meere.set(w.boden, m);
  return m;
}
/** Wasserfeld neben dem Ufer, in dem das Boot liegt; -1 = keins */
export function bootsfeld(w: Welt, k: number): number {
  const m = meer(w);
  for (const d of [-w.b, w.b, -1, 1]) if (m[k + d] && m[k + d * 2]) return k + d;
  return -1;
}

export function taktMarkt(w: Welt, g: Gebaeude): void {
  const u = w.einheiten.get(g.arbeiter);
  if (!u) { g.arbeiter = 0; g.meldung = 'Wartet auf Arbeiter'; return; }
  g.auslastung += ((u.tun?.a === 'handeln' ? 1 : 0) - g.auslastung) * 0.002;
  if ((w.takt + g.id) % 20 === 0) stelleGeleit(w, g);
  if (g.rast > 0) { g.rast--; return; }
  g.rast = 10;
  const h = g.handel;
  // Was nicht zum Auftrag gehört, wandert zurück ins Lager
  for (let m = 0; m < g.ein.length; m++) if (g.ein[m]! > 0 && m !== h?.gib) { g.aus[m]! += g.ein[m]!; g.ein[m] = 0; }
  if (u.innen !== g.id) return;
  if (!h) { g.meldung = 'Wähle, was getauscht werden soll'; return; }
  if (g.pause) { g.meldung = 'Pausiert'; return; }
  const t = tausch(h.gib, h.nimm, w, g.v);
  if (!t) { g.meldung = 'Der Preis ist gerade zu schlecht'; return; }
  if (g.ein[h.gib]! < t.gib) { g.meldung = 'Wartet auf Waren'; return; }
  if (g.aus[h.nimm]! >= 16) { g.meldung = 'Lager voll'; return; }
  const ziel = anlegestelle(w, g);
  if (ziel < 0) { g.meldung = 'Kein freier Weg zur Küste'; g.rast = 60; return; }
  g.meldung = '';
  g.ein[h.gib]! -= t.gib; bewegeKurs(w, g.v, h.gib, h.nimm);
  u.innen = 0; u.x = u.zx = g.tx; u.y = u.zy = g.ty; u.t = 0; u.traegt = h.gib;
  u.tun = { a: 'handeln', ziel, s: 0, z: 0, gib: h.gib, n: t.gib, nimm: h.nimm, m: t.nimm };
}

export function handle(w: Welt, u: Einheit, t: Extract<Einheit['tun'], { a: 'handeln' }>): void {
  const g = w.gebaeude.get(u.heim);
  if (!g) { brichAb(w, u); return; }
  if (u.traegt >= 0 && (w.takt + u.id) % 4 === 0) {
    const f = w.soldatenDraussen.find((q) => q.v !== u.v && Math.hypot(q.x - u.x, q.y - u.y) < 2.3);
    if (f && !w.soldatenDraussen.some((q) => q.geleit === g.id && q.v === u.v && Math.hypot(q.x - u.x, q.y - u.y) < 6)) {
      w.legeAb(u.x, u.y, u.traegt, t.s === 2 ? t.m : t.n);
      u.traegt = -1; t.s = 2; t.m = 0; u.weg = [];
      w.melde({ t: 'ueberfall', x: u.x, y: u.y, v: u.v, n: f.v });
      return;
    }
  }
  if (t.s === 1) { if (--t.z <= 0) { u.traegt = t.nimm; t.s = 2; } return; }
  const x = t.s === 0 ? t.ziel % w.b : g.tx, y = t.s === 0 ? (t.ziel / w.b) | 0 : g.ty;
  if (u.ruhe > 0 || !bewege(w, u)) return;
  if (u.x !== x || u.y !== y) {
    if (w.geheZu(u, x, y)) return;
    // Weg versperrt: mit der eigenen Ware umkehren, sonst warten
    if (t.s === 0) { t.s = 2; t.nimm = t.gib; t.m = t.n; } else u.ruhe = 40;
    return;
  }
  if (t.s === 0) { t.s = 1; t.z = 90; return; }
  if (t.m > 0) {
    g.aus[t.nimm]! += t.m;
    if (t.nimm !== t.gib) { const v = w.voelker[u.v]!; v.gehandelt = (v.gehandelt ?? 0) + 1; w.melde({ t: 'handel', x: g.tx, y: g.ty, v: u.v, n: t.m, text: String(t.nimm) }); }
  }
  u.traegt = -1; u.tun = null; u.weg = []; u.innen = g.id; g.rast = 15;
}

// ---------- Geleitschutz ----------
export const GELEIT = 4; // so viele Soldaten höchstens
function stelleGeleit(w: Welt, g: Gebaeude): void {
  const soll = g.handel && !g.pause ? g.geleit ?? 0 : 0, da: Einheit[] = [], frei: Einheit[] = [];
  for (const u of w.soldatenDraussen) {
    if (u.v !== g.v || u.beruf === 'hauptmann') continue;
    if (u.geleit === g.id) da.push(u);
    else if (!u.geleit && !u.tun && !u.feind && !u.ordre && !u.belagert && !u.verteidigt && w.land[w.i(u.x, u.y)] === g.v) frei.push(u);
  }
  while (da.length > soll) delete da.pop()!.geleit;
  if (da.length >= soll) return;
  const weit = (u: Einheit): number => Math.hypot(u.x - g.tx, u.y - g.ty);
  frei.sort((a, b) => weit(a) - weit(b) || a.id - b.id);
  for (const u of frei) {
    if (da.length >= soll) return;
    if (w.wege.verbunden(w.i(u.x, u.y), w.i(g.tx, g.ty))) { u.geleit = g.id; da.push(u); }
  }
}
/** Bleibt beim Händler oder wartet am Marktplatz */
export function begleite(w: Welt, u: Einheit): void {
  const g = w.gebaeude.get(u.geleit!);
  if (!g || g.v !== u.v) { delete u.geleit; return; }
  const h = w.einheiten.get(g.arbeiter), wen = h && !h.innen ? h : { x: g.tx, y: g.ty };
  if (Math.hypot(wen.x - u.x, wen.y - u.y) <= 2.5) { u.weg = []; return; }
  if ((w.takt + u.id) % 10 === 0) w.geheZu(u, wen.x, wen.y, true);
}
export function setzeGeleit(g: Gebaeude, n: number): string {
  if (def(g.typ).art !== 'markt') return 'Kein Marktplatz';
  g.geleit = Math.max(0, Math.min(GELEIT, Math.round(n)));
  return '';
}

export function setzeHandel(w: Welt, g: Gebaeude, gib: number, nimm: number, behalte: number): string {
  if (def(g.typ).art !== 'markt') return 'Kein Marktplatz';
  if (gib < 0) { delete g.handel; return ''; }
  if (!tausch(gib, nimm)) return 'Das lohnt sich nicht: Eine Eselladung reicht dafür nicht';
  g.handel = { gib, nimm, behalte: Math.max(0, Math.min(200, Math.round(behalte))) }; g.rast = 0;
  return '';
}
