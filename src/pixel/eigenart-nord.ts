// Was das Nordkap besonders macht: Unter dem Eis liegen heiße Quellen. Steht ein Badehaus daran, taut ringsum der Boden: Dort heizt niemand, und alle schaffen mehr.
// Drei Badehäuser, sechs Quellen: Welche lohnen sich, und wer darf in die Wärme? Alles entsteht aus der Karte neu, im Spielstand steht nichts davon.
import type { Typ } from './daten.ts';
import { DEF } from './daten.ts';
import { ADER, B, GRAS, SAND, STK, ringVon, stueckVon, zufall } from './karte.ts';
import type { Karte } from './karte.ts';
import type { Spiel } from './regeln.ts';
import { aufRuine } from './ruine.ts';

/** x, y: linke obere Ecke des Beckens, es ist zwei mal zwei Felder groß. offen: Ein Badehaus steht daran. zu: Ein Haus aus einem alten Spielstand steht darauf */
export interface Quelle { x: number; y: number; offen: boolean; zu: boolean }
export const QUELLEN = 6, QUELL_NAH = 3, WARM_WEIT = 5, WARM_MAL = 2, WARM_HOF = 4;
const da = new WeakMap<Karte, Quelle[]>(), KEINE: Quelle[] = [];
export const quellen = (s: Spiel): Quelle[] => da.get(s.karte) ?? KEINE;
/** Haus und Becken sind gleich groß, darum genügen die Ecken */
const weit = (o: Quelle, x: number, y: number): number => Math.hypot(o.x - x, o.y - y);
export const aufQuelle = (s: Spiel, x: number, y: number): boolean => quellen(s).some((o) => !o.zu && x >= o.x && x < o.x + 2 && y >= o.y && y < o.y + 2);
/** Steht ein Haus mit der Ecke auf x, y im Warmen? */
export const imWarmen = (s: Spiel, x: number, y: number): boolean => quellen(s).some((o) => o.offen && weit(o, x, y) <= WARM_WEIT);
/** Ist der Schnee auf diesem Feld getaut? */
export const taut = (s: Spiel, x: number, y: number): boolean => quellen(s).some((o) => o.offen && Math.hypot(o.x + 1 - x - 0.5, o.y + 1 - y - 0.5) <= WARM_WEIT + 0.6);
export const nordKraft = (s: Spiel, t: Typ, x: number, y: number): number => (DEF[t].raus && imWarmen(s, x, y) ? (t === 'hof' ? WARM_HOF : WARM_MAL) : 1);
/** Würde dieses Badehaus eine Quelle öffnen? */
export const oeffnet = (s: Spiel, t: Typ, x: number, y: number): boolean => t === 'badehaus' && quellen(s).some((o) => !o.offen && !o.zu && weit(o, x, y) <= QUELL_NAH);
/** Der Vorschlag lässt geschlossene Quellen frei und öffnet keine. Entscheiden darf nur, wer spielt */
export const nordZurueck = (s: Spiel, x: number, y: number): number => (quellen(s).some((o) => !o.offen && !o.zu && weit(o, x, y) <= QUELL_NAH) ? 0.6 : 0);

/** Wie viele Felder ringsum tragen ein Haus? */
function platz(s: Spiel, X: number, Y: number): number {
  let n = 0; for (let y = Y - 5; y < Y + 7; y++) for (let x = X - 5; x < X + 7; x++) { if (x < 0 || y < 0 || x >= B || y >= B || Math.hypot(x - X - 0.5, y - Y - 0.5) > 5.6) continue; const k = s.karte.boden[y * B + x]!; if ((k === GRAS || k === SAND) && !s.inBurg(x, y) && !s.imHof(x, y)) n++; } return n;
}
function suche(s: Spiel): Quelle[] {
  const { boden, natur, fund } = s.karte, l: Quelle[] = [], wo: { x: number; y: number; q: number; r: number }[] = [];
  for (let y = STK; y < B - STK - 2; y++) for (let x = STK; x < B - STK - 2; x++) {
    let ok = true, n = zufall(x, y, s.z.saat + 71) * 0.5; for (let d = 0; d < 4 && ok; d++) { const a = x + (d & 1), b = y + (d >> 1), k = b * B + a, p = stueckVon(a, b); if (boden[k] !== GRAS || s.inBurg(a, b) || s.imHof(a, b) || p !== stueckVon(x, y) || (fund[p] && Math.abs((a % STK) - 5) < 3 && Math.abs((b % STK) - 5) < 3)) ok = false; else if (natur[k] && natur[k]! <= ADER) n -= 0.08; }
    if (!ok) continue; const r = ringVon(stueckVon(x, y)), f = platz(s, x, y); if (r && r < 4 && f > 58) wo.push({ x, y, r, q: n + f / 60 });
  }
  wo.sort((a, b) => b.q - a.q); for (const [r, bis] of [[1, 2], [2, 5], [3, QUELLEN], [2, QUELLEN], [1, QUELLEN]] as const) for (const o of wo) { if (l.length >= bis) break; if (o.r === r && l.every((q) => Math.hypot(q.x - o.x, q.y - o.y) > 11)) l.push({ x: o.x, y: o.y, offen: false, zu: false }); }
  return l;
}
/** Nach jeder Veränderung: Quellen finden, wenn es sie noch nicht gibt, und nachsehen, wo ein Badehaus steht */
export function ordneNord(s: Spiel): void {
  const z = s.z; if (z.pruef || z.feld || z.insel !== 'nord') { da.delete(s.karte); return; }
  let l = da.get(s.karte); if (!l) { l = suche(s); da.set(s.karte, l); for (const o of l) for (let v = 0; v < 3; v++) for (let u = 0; u < 2; u++) if (!aufRuine(z, o.x + u, o.y + v)) s.karte.natur[(o.y + v) * B + o.x + u] = 0; }
  for (const o of l) { o.zu = [0, 1, 2, 3].some((d) => s.hausAuf(o.x + (d & 1), o.y + (d >> 1))); o.offen = !o.zu && z.haeuser.some((h) => h.typ === 'badehaus' && weit(o, h.x, h.y) <= QUELL_NAH); }
}
