// Was einzelne Inseln besonders macht, liegt sichtbar auf ihrer Karte: feste Hügel im Nebelmoor, Fischschwärme im Korallenring, neun Inselsteine im Herz der See. Riesenwald und Dünen: eigenart-land.ts, Nordkap: eigenart-nord.ts, Steinmeer: eigenart-stein.ts.
// Alles entsteht aus der Karte neu, im Spielstand steht nichts davon. In Prüfungen und Fahrten vom Kartentisch gilt es nicht.
import type { Typ } from './daten.ts';
import { DEF } from './daten.ts';
import { B, BERG, FELS, FLACH, GRAS, MITTE, REIHE, SAND, STK, TANNE, ringVon, zufall } from './karte.ts';
import type { Karte } from './karte.ts';
import type { Spiel } from './regeln.ts';
import { aufRuine } from './ruine.ts';
import { aufQuelle, nordKraft, nordZurueck, ordneNord } from './eigenart-nord.ts';
import { aufAder, ordneStein, steinKraft, steinZurueck } from './eigenart-stein.ts';
import { aufLandort, landkraft, landorte, landruhe } from './eigenart-land.ts';

/** x, y: beim Hügel die linke obere Ecke, sonst das Feld selbst. id: Insel des Steins. trueb: Eine Lehmgrube hat den Schwarm vertrieben */
export interface Ort { art: 'huegel' | 'schwarm' | 'stein' | 'urbaum' | 'oase'; x: number; y: number; id: string; trueb: boolean; /** Betriebe an der Oase */ arten?: Typ[] }
export const HUEGEL = 5, HUEGEL_B = 3, HUEGEL_MAL = 3, SCHWAERME = 7, SCHWARM_WEIT = 4, SCHWARM_MAL = 10, STEIN_WEIT = 4, STEIN_MAL = 4;
/** Jeder Stein hilft dem Handwerk seiner Insel. Die Reihenfolge ist die der Reise */
export const STEINE: { id: string; hilft: Typ[] }[] = [
  { id: 'bluete', hilft: ['schaeferei', 'weberei', 'hof'] }, { id: 'wald', hilft: ['holzfaeller', 'koehler', 'saegewerk'] }, { id: 'moor', hilft: ['lehmgrube', 'ziegelei'] }, { id: 'duenen', hilft: ['glashuette', 'markt'] }, { id: 'nord', hilft: ['backhaus', 'kaserne'] },
  { id: 'ring', hilft: ['fischer'] }, { id: 'stein', hilft: ['goldmine', 'goldschmied', 'steinbruch'] }, { id: 'feuer', hilft: ['stahlwerk', 'schmelze'] }, { id: 'grotte', hilft: ['kristallhuette'] },
];
const da = new WeakMap<Karte, Ort[]>(), KEINE: Ort[] = [];
export const orte = (s: Spiel): Ort[] => da.get(s.karte) ?? KEINE;
/** Vom Haus aus gemessen, dessen linke obere Ecke auf x, y liegt */
const nah = (o: Ort, x: number, y: number, weit: number): boolean => Math.hypot(o.x + 0.5 - x - 1, o.y + 0.5 - y - 1) <= weit;
export const aufStein = (s: Spiel, x: number, y: number): boolean => aufQuelle(s, x, y) || orte(s).some((o) => (o.art === 'stein' && o.x === x && o.y === y) || aufLandort(o, x, y));
/** Was für immer auf der Karte steht: Ruine, Hügel und Inselsteine. Der Boden darunter bekommt kein eigenes Bild */
export const ortsfest = (s: Spiel, x: number, y: number): boolean => aufRuine(s.z, x, y) || aufQuelle(s, x, y) || aufAder(s, x, y) || orte(s).some((o) => (o.art === 'huegel' ? x >= o.x && x < o.x + HUEGEL_B && y >= o.y && y < o.y + HUEGEL_B : (o.art === 'stein' && o.x === x && o.y === y) || aufLandort(o, x, y)));
/** Steht ein Haus ganz auf einem festen Hügel? Es passt immer nur eines darauf */
export const aufHuegel = (s: Spiel, x: number, y: number): boolean => orte(s).some((o) => o.art === 'huegel' && x >= o.x && x + 2 <= o.x + HUEGEL_B && y >= o.y && y + 2 <= o.y + HUEGEL_B);
const streift = (s: Spiel, x: number, y: number): boolean => orte(s).some((o) => o.art === 'huegel' && x + 2 >= o.x && x <= o.x + HUEGEL_B && y + 2 >= o.y && y <= o.y + HUEGEL_B);
/** Wie viel mehr ein Haus an diesem Platz schafft */
export function ortsKraft(s: Spiel, t: Typ, x: number, y: number): number {
  let k = (DEF[t].raus && aufHuegel(s, x, y) ? HUEGEL_MAL : landkraft(s, orte(s), t, x, y)) * nordKraft(s, t, x, y) * steinKraft(s, t, x, y); for (const o of orte(s)) if (o.art === 'schwarm') { if (t === 'fischer' && !o.trueb && nah(o, x, y, SCHWARM_WEIT)) return SCHWARM_MAL; } else if (o.art === 'stein' && nah(o, x, y, STEIN_WEIT) && STEINE.find((q) => q.id === o.id)!.hilft.includes(t)) k *= STEIN_MAL;
  return k;
}
/** Würde diese Lehmgrube einen Schwarm vertreiben? */
export const vertreibt = (s: Spiel, t: Typ, x: number, y: number): boolean => t === 'lehmgrube' && orte(s).some((o) => o.art === 'schwarm' && !o.trueb && nah(o, x, y, SCHWARM_WEIT));
/** Welche Orte gehen dieses Gebäude etwas an, und wie weit reichen sie? Fürs Bild beim Bauen */
export const betrifft = (s: Spiel, t: Typ): [Ort, number][] => orte(s).flatMap((o): [Ort, number][] => (o.art === 'schwarm' ? (!o.trueb && (t === 'fischer' || t === 'lehmgrube') ? [[o, SCHWARM_WEIT]] : []) : o.art === 'stein' && STEINE.find((q) => q.id === o.id)!.hilft.includes(t) ? [[o, STEIN_WEIT]] : []));
/** Abzug beim Suchen nach dem besten Platz: Der Vorschlag vertreibt keinen Schwarm und lässt die Hügel frei. Entscheiden darf nur, wer spielt */
export const zurueckhaltung = (s: Spiel, t: Typ, x: number, y: number): number => (vertreibt(s, t, x, y) ? 0.6 : streift(s, x, y) ? 0.6 : landruhe(orte(s), x, y)) + nordZurueck(s, x, y) + steinZurueck(s, t, x, y);

// ---------- Wo liegen sie? ----------
/** Wie viele Stellen im Umkreis tragen ein Haus? Ein Ort ohne Bauplatz nützt niemandem */
function stellen(s: Spiel, X: number, Y: number, weit: number): number {
  let n = 0; for (let y = Y - 5; y <= Y + 4; y++) for (let x = X - 5; x <= X + 4; x++) { if (x < 0 || y < 0 || x > B - 2 || y > B - 2 || Math.hypot(X - 0.5 - x, Y - 0.5 - y) > weit) continue; let gut = true; for (let d = 0; d < 4 && gut; d++) { const a = x + (d & 1), b = y + (d >> 1), k = s.karte.boden[b * B + a]!; if ((k !== GRAS && k !== SAND) || s.inBurg(a, b) || s.imHof(a, b) || (a === X && b === Y)) gut = false; } if (gut) n++; } return n;
}
function sucheHuegel(s: Spiel): Ort[] {
  const { boden, natur, fund } = s.karte, l: Ort[] = [], stelle = (p: number): Ort | null => {
    let best: Ort | null = null, q = 9; for (let y = 1; y < STK - HUEGEL_B; y++) for (let x = 1; x < STK - HUEGEL_B; x++) {
      const X = (p % REIHE) * STK + x, Y = ((p / REIHE) | 0) * STK + y; let n = zufall(X, Y, s.z.saat + 63), ok = true; for (let v = 0; v < HUEGEL_B; v++) for (let u = 0; u < HUEGEL_B; u++) { const k = (Y + v) * B + X + u; if (boden[k] !== GRAS || s.inBurg(X + u, Y + v) || aufRuine(s.z, X + u, Y + v)) ok = false; else if (natur[k]) n += 0.15; }
      if (ok && !(fund[p] && Math.abs(X + 1 - (p % REIHE) * STK - 5) < 3 && Math.abs(Y + 1 - ((p / REIHE) | 0) * STK - 5) < 3) && n < q) { q = n; best = { art: 'huegel', x: X, y: Y, id: '', trueb: false }; }
    } return best;
  };
  for (const [ring, bis] of [[1, 2], [2, HUEGEL], [3, HUEGEL]] as const) for (const p of Array.from({ length: REIHE * REIHE }, (_, i) => i).filter((i) => ringVon(i) === ring).sort((a, b) => zufall(a, 64, s.z.saat) - zufall(b, 64, s.z.saat))) { if (l.length >= bis) break; const o = stelle(p); if (o && l.every((q) => Math.hypot(q.x - o.x, q.y - o.y) > 9)) l.push(o); }
  return l;
}
function sucheSchwaerme(s: Spiel): Ort[] {
  const { boden } = s.karte, l: Ort[] = [], frei: { x: number; y: number; q: number }[] = []; for (let y = 2; y < B - 2; y++) for (let x = 2; x < B - 2; x++) {
    let nass = true, ufer = 0; for (let v = -1; v <= 1 && nass; v++) for (let u = -1; u <= 1; u++) if (boden[(y + v) * B + x + u]! > FLACH) nass = false; if (!nass) continue; for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) { const n = boden[(y + v) * B + x + u] ?? 0; if (n === GRAS || n === SAND) ufer++; } const weit = Math.hypot(x - 44.5, y - 44.5); if (ufer > 6 && weit < 34) frei.push({ x, y, q: weit * 0.5 + zufall(x, y, s.z.saat + 65) * 8 });
  }
  for (const o of frei.sort((a, b) => a.q - b.q)) { if (l.length >= SCHWAERME) break; if (l.every((q) => Math.hypot(q.x - o.x, q.y - o.y) > 9) && stellen(s, o.x, o.y, SCHWARM_WEIT) > 5) l.push({ art: 'schwarm', x: o.x, y: o.y, id: '', trueb: false }); }
  return l;
}
/** Jeder Stein steht auf einem eigenen Stück Land, dort, wo sein Handwerk auch ohne ihn hinpasst */
function sucheSteine(s: Spiel): Ort[] {
  const { boden, natur, fund } = s.karte, voll = new Set<number>([MITTE]), l: Ort[] = [], bei = (x: number, y: number, t: Typ): number => { let n = 0; const w = DEF[t].lage; if (!w) return 0; for (let v = -4; v <= 4; v++) for (let u = -4; u <= 4; u++) { const k = (y + v) * B + x + u, na = natur[k], bo = boden[k]!; if (w === 'wald' ? na && na <= TANNE : w === 'fels' ? na === FELS : w === 'ader' ? bo === BERG : w === 'wasser' ? bo <= FLACH : w === 'sand' ? bo === SAND : bo === GRAS && !na) n++; } return Math.min(1, n / (w === 'fels' ? 8 : 24)); };
  for (const q of ['stein', 'ring', 'grotte', 'moor', 'wald', 'bluete', 'duenen', 'feuer', 'nord'].map((id) => STEINE.find((o) => o.id === id)!)) { // wer Berg, Ufer oder Felsen braucht, sucht zuerst
    let best: Ort | null = null, g = -Infinity, wo = -1; for (let p = 0; p < REIHE * REIHE; p++) { const ring = ringVon(p); if (voll.has(p) || ring > 2) continue; for (let y = 1; y < STK - 1; y++) for (let x = 1; x < STK - 1; x++) {
      const X = (p % REIHE) * STK + x, Y = ((p / REIHE) | 0) * STK + y, k = Y * B + X; if (boden[k] !== GRAS && boden[k] !== SAND || s.hausAuf(X, Y) || s.inBurg(X, Y) || s.imHof(X, Y) || (fund[p] && Math.abs(x - 5) < 3 && Math.abs(y - 5) < 3)) continue; let land = 0; for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) if (boden[k + v * B + u]! >= SAND) land++;
      const n = bei(X, Y, q.hilft[0]!) * 1.5 + land / 25 - (ring === 2 ? 0.35 : 0) + zufall(p, 66, s.z.saat + q.id.length * 7) * 0.8 + zufall(X, Y, s.z.saat + 67) * 0.1; if (n > g && stellen(s, X, Y, STEIN_WEIT) > 11) { g = n; best = { art: 'stein', x: X, y: Y, id: q.id, trueb: false }; wo = p; }
    } } if (best) { l.push(best); voll.add(wo); }
  }
  return l;
}
/** Nach jeder Veränderung: Orte finden, wenn es sie noch nicht gibt, und nachsehen, wo das Wasser trüb ist */
export function ordneOrte(s: Spiel): void {
  ordneNord(s); ordneStein(s);
  const z = s.z, land = z.pruef || z.feld ? null : landorte(s); if (land) { da.set(s.karte, land); return; } if (z.pruef || z.feld || !['moor', 'ring', 'herz'].includes(z.insel)) { da.delete(s.karte); return; } let l = da.get(s.karte);
  if (!l || l.some((o) => o.art === 'stein' && (s.hausAuf(o.x, o.y) || aufRuine(z, o.x, o.y)))) { // ein Haus aus einem alten Spielstand bleibt stehen, der Stein rückt
    da.delete(s.karte); l = z.insel === 'moor' ? sucheHuegel(s) : z.insel === 'ring' ? sucheSchwaerme(s) : sucheSteine(s); da.set(s.karte, l);
    for (const o of l) if (o.art === 'stein') s.karte.natur[o.y * B + o.x] = s.karte.natur[(o.y + 1) * B + o.x] = 0; else if (o.art === 'huegel') for (let v = 0; v <= HUEGEL_B; v++) for (let u = 0; u < HUEGEL_B; u++) s.karte.natur[(o.y + v) * B + o.x + u] = 0;
  }
  for (const o of l) if (o.art === 'schwarm') o.trueb = z.haeuser.some((h) => h.typ === 'lehmgrube' && nah(o, h.x, h.y, SCHWARM_WEIT));
}
