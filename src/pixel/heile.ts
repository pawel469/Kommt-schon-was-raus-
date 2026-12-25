// Spielstände von außen: Was fehlt oder die falsche Form hat, fällt weg, dann greift die Vorgabe aus neuerStand. So bleibt ein angeschlagener Stand spielbar, statt mitten im Bild hängen zu bleiben
import { heileHalle } from './bekannte.ts';
import { FORSCHUNG, STAEMME, ZIELE } from './daten.ts';
import { GEGNER } from './gegner.ts';
import type { Stand } from './regeln.ts';

type Ding = Record<string, unknown>;
const zahl = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v), ding = (v: unknown): v is Ding => !!v && typeof v === 'object' && !Array.isArray(v);
/** Passt der Wert zum Muster? Listen und Tafeln werden dabei von leeren Einträgen befreit */
function passt(v: unknown, m: unknown): boolean {
  if (Array.isArray(m)) return Array.isArray(v); if (typeof m === 'number') return zahl(v) && v >= 0; if (!ding(m)) return typeof v === typeof m; if (!ding(v)) return false;
  for (const k of Object.keys(v)) if (v[k] === null && m[k] !== null) delete v[k]; else if (k in m && m[k] !== null && !passt(v[k], m[k])) delete v[k]; else if (!(k in m) && typeof v[k] === 'number' && !zahl(v[k])) delete v[k]; return true;
}
/** Was es nur manchmal gibt: ohne diese Zahlen ist es nichts wert */
const NUR: Record<string, string[]> = { hirsch: ['x', 'y', 'bis'], tier: ['x', 'y'], unheil: ['stufe', 'ab', 'bis'], fall: ['bis'], gast: ['x', 'y', 'n'], kampf: ['nr', 'leben', 'burg'], rueck: ['zeit', 'haeuser'], feld: ['phase'], pruef: [] };
/** muster: ein frischer Stand. Verändert z und gibt ihn zurück */
export function heile(z: Stand, muster: Stand): Stand {
  const q = z as unknown as Ding, m = muster as unknown as Ding;
  for (const k of Object.keys(m)) { if (!(k in q)) continue; if (k in NUR) { const v = q[k]; if (v !== null && (!ding(v) || !NUR[k]!.every((n) => zahl(v[n])))) delete q[k]; } else if (!passt(q[k], m[k])) delete q[k]; }
  for (const k of Object.keys(m)) { const l = q[k]; if (Array.isArray(l) && k !== 'haeuser') q[k] = l.filter((e) => (k === 'land' ? Number.isInteger(e) && e >= 0 && e < 81 : k === 'vor' ? zahl(e) : k === 'schub' || k === 'auftraege' ? ding(e) : k === 'forsch' ? FORSCHUNG.some((f) => f.id === e) : e !== null)); }
  if (q.stamm !== undefined && !STAEMME[z.stamm]) delete q.stamm; if (z.ziel > ZIELE.length) z.ziel = ZIELE.length; if (z.kampf && !GEGNER[z.kampf.nr]) z.kampf = null; if (z.unheil && !Array.isArray(z.unheil.ziele)) z.unheil = null; if (z.feld && !Array.isArray(z.feld.frei)) z.feld = null; heileHalle(z); if (z.auftraege) z.auftraege = z.auftraege.filter((a) => ding(a.will) && ding(a.lohn));
  if (Array.isArray(z.haeuser)) for (const h of z.haeuser) if (h && !(zahl(h.st) && h.st >= 1)) h.st = 1;
  for (const k of Object.keys(m)) if (ding(m[k]) && ding(q[k])) q[k] = { ...m[k], ...(q[k] as Ding) }; return z; // der Stand daheim in einer Prüfung geht selbst durch lade
}
