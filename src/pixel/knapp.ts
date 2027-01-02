// Welche Ware gerade fehlt: Sie rückt in ihrer Gruppe oben nach vorn, damit man sie sieht, ohne die Gruppe aufzuklappen
import { DEF, OHNE_STUFEN, TYPEN } from './daten.ts';
import type { Menge, Ware } from './daten.ts';
import { PROVINZEN } from './festland.ts';
import type { Spiel } from './regeln.ts';

/** Je Gruppe höchstens eine Ware. wer: steht vorn, neu: drängelt seit dieser Spielzeit */
interface Platz { wer: Ware | ''; neu: Ware | ''; seit: number }
interface Merk { ab: number; stimmen: Map<Ware, number>; platz: Map<string, Platz> }
const gemerkt = new WeakMap<Spiel, Merk>();
const RUHIG = 12, GENUG = 2; // so lange muss etwas fehlen, bis es den Platz tauscht, und so viele Vorhaben müssen daran hängen
/** Worauf wartet dieses Vorhaben am längsten? */
function wartetAuf(s: Spiel, m: Menge): Ware | null {
  let wer: Ware | null = null, lang = 0; for (const k in m) { const w = k as Ware, fehlt = m[w]! - s.z.w[w]; if (fehlt <= 0) continue; const t = fehlt / Math.max(1e-3, s.rate[w]); if (t > lang) { lang = t; wer = w; } } return wer;
}
/** Zählt, an welcher Ware die nächsten Stufen und Häuser hängen. Der Ausbau der Burg, das Wahrzeichen und die nächste Rüstung zählen doppelt */
export function fehlend(s: Spiel): Map<Ware, number> {
  const n = new Map<Ware, number>(), zu = (m: Menge | null, k = 1): void => { const w = m && wartetAuf(s, m); if (w) n.set(w, (n.get(w) ?? 0) + k); };
  for (const t of TYPEN) { if (!s.offen(t)) continue; const h = s.z.haeuser.filter((q) => q.typ === t); if (h.length && !OHNE_STUFEN.has(t)) { const q = h.reduce((a, b) => (b.st < a.st ? b : a)); if (q.st < s.hoechstStufe(q)) zu(s.stufenPreis(q)); } if (!(DEF[t].hoechstens && h.length >= DEF[t].hoechstens!)) zu(s.preis(t)); }
  zu(s.burgPreis(), 2); zu(s.malPreis(), 2); if (s.z.feld && !s.z.feld.krieg) { const p = PROVINZEN.findIndex((_, i) => s.angreifbar(i) && s.bestanden(i)); if (p >= 0) zu(s.kriegPreis(p), 2); else if (s.z.feld.frei.length > 8 && !s.z.feld.geruestet) zu(s.koenigPreis(), 2); } return n;
}
/** Die Waren einer Gruppe, die fehlende zuerst. Wechselt nur, was eine Weile so bleibt, sonst wandern die Zahlen hin und her */
export function knappZuerst(s: Spiel, gruppe: string, waren: Ware[]): { waren: Ware[]; knapp: Ware | '' } {
  let m = gemerkt.get(s); if (!m) gemerkt.set(s, (m = { ab: -1, stimmen: new Map(), platz: new Map() })); const jetzt = s.z.zeit; if (jetzt >= m.ab || jetzt < m.ab - 2) { m.stimmen = fehlend(s); m.ab = jetzt + 1; }
  const v = (w: Ware): number => m.stimmen.get(w) ?? 0, oben = waren.reduce<Ware | ''>((a, w) => (v(w) >= GENUG && v(w) > (a ? v(a) : 0) ? w : a), ''), erst = !m.platz.has(gruppe), p = m.platz.get(gruppe) ?? { wer: oben, neu: oben, seit: jetzt }; if (erst) m.platz.set(gruppe, p);
  if (oben !== p.neu) { p.neu = oben; p.seit = jetzt; } if (p.neu !== p.wer && jetzt - p.seit >= RUHIG) p.wer = p.neu;
  const w = p.wer; return w && waren.includes(w) ? { waren: [w, ...waren.filter((q) => q !== w)], knapp: w } : { waren, knapp: '' };
}
