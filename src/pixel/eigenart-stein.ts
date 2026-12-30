// Was das Steinmeer besonders macht: Goldadern laufen quer durch den Fels. Alle Betriebe auf derselben Ader reichen einander die Körbe weiter: Je mehr verschiedene dort stehen, desto mehr schafft jeder.
// Eine Ader hat nur für wenige Häuser Platz. Wer gehört zusammen? Alles entsteht aus der Karte neu, im Spielstand steht nichts davon.
import type { Typ } from './daten.ts';
import { DEF } from './daten.ts';
import { B, BERG, GRAS, STK, ringVon, stueckVon, zufall } from './karte.ts';
import type { Karte } from './karte.ts';
import type { Spiel } from './regeln.ts';

/** felder: der Lauf der Ader, jedes Feld berührt das nächste. arten: welche Betriebe darauf stehen */
export interface Goldader { felder: [number, number][]; arten: Set<Typ> }
export const ADERN = 3, ADER_LANG = 15, ADER_PLUS = 0.25;
const da = new WeakMap<Karte, Goldader[]>(), KEINE: Goldader[] = [];
export const goldadern = (s: Spiel): Goldader[] => da.get(s.karte) ?? KEINE;
/** Auf welcher Ader steht ein Haus mit der Ecke auf x, y? Ein Feld genügt */
export const aderBei = (s: Spiel, x: number, y: number): Goldader | undefined => goldadern(s).find((o) => o.felder.some(([a, b]) => a >= x && a < x + 2 && b >= y && b < y + 2));
export const aufAder = (s: Spiel, x: number, y: number): boolean => goldadern(s).some((o) => o.felder.some(([a, b]) => a === x && b === y));
/** Wie viele verschiedene Betriebe stehen auf der Ader, wenn dieser dazukommt? */
export const artenMit = (o: Goldader, t: Typ): number => o.arten.size + (o.arten.has(t) ? 0 : 1);
export const steinKraft = (s: Spiel, t: Typ, x: number, y: number): number => { const o = DEF[t].raus && aderBei(s, x, y); return o ? 1 + ADER_PLUS * (artenMit(o, t) - 1) : 1; };
/** Der Vorschlag hält die Adern frei, bis jemand anfängt, und bringt dann nur Neues. Entscheiden darf nur, wer spielt */
export const steinZurueck = (s: Spiel, t: Typ, x: number, y: number): number => { const o = aderBei(s, x, y); return !o || (DEF[t].raus && o.arten.size && !o.arten.has(t)) ? 0 : 3; };

/** Von einer Stelle aus ein sanft gewundener Lauf in eine Richtung, null, wenn der Fels nicht reicht */
function lauf(s: Spiel, x: number, y: number, w: number, nr: number): { felder: [number, number][]; fels: number } | null {
  const { boden, fund } = s.karte, felder: [number, number][] = []; let a = x + 0.5, b = y + 0.5, fels = 0;
  for (let i = 0; felder.length < ADER_LANG; i++) {
    const u = Math.floor(a), v = Math.floor(b), l = felder[felder.length - 1];
    if (!l || l[0] !== u || l[1] !== v) { const k = v * B + u, p = stueckVon(u, v); if (u < STK || v < STK || u >= B - STK || v >= B - STK || (boden[k] !== BERG && boden[k] !== GRAS) || s.inBurg(u, v) || s.imHof(u, v) || !ringVon(p) || ringVon(p) > 3 || (fund[p] && Math.abs((u % STK) - 5) < 2 && Math.abs((v % STK) - 5) < 2)) return null; if (boden[k] === BERG) fels++; felder.push([u, v]); }
    const r = w + Math.sin(i * 0.33 + nr) * 0.75; a += Math.cos(r) * 0.7; b += Math.sin(r) * 0.7;
  } return { felder, fels };
}
function suche(s: Spiel): Goldader[] {
  const l: Goldader[] = [], wo: { felder: [number, number][]; q: number }[] = [];
  for (let y = STK; y < B - STK; y++) for (let x = STK; x < B - STK; x++) { const nr = zufall(x, y, s.z.saat + 73); if (nr > 0.4) continue; const o = lauf(s, x, y, nr * 97 % 6.28, nr * 41); if (!o) continue; const m = o.felder[7]!, d = Math.hypot(m[0] - 44.5, m[1] - 44.5); wo.push({ felder: o.felder, q: o.fels / ADER_LANG * 2 - Math.max(0, d - 14) * 0.05 + zufall(x, y, s.z.saat + 74) * 0.3 }); }
  for (const o of wo.sort((a, b) => b.q - a.q)) { if (l.length >= ADERN) break; if (l.every((q) => q.felder.every(([a, b]) => o.felder.every(([u, v]) => Math.hypot(a - u, b - v) > 6)))) l.push({ felder: o.felder, arten: new Set() }); }
  return l;
}
/** Nach jeder Veränderung: Adern finden, wenn es sie noch nicht gibt, und zählen, wer darauf arbeitet */
export function ordneStein(s: Spiel): void {
  const z = s.z; if (z.pruef || z.feld || z.insel !== 'stein') { da.delete(s.karte); return; }
  let l = da.get(s.karte); if (!l) { l = suche(s); da.set(s.karte, l); for (const o of l) for (const [x, y] of o.felder) s.karte.natur[y * B + x] = 0; }
  for (const o of l) o.arten = new Set(z.haeuser.filter((h) => DEF[h.typ].raus && aderBei(s, h.x, h.y) === o).map((h) => h.typ));
}
