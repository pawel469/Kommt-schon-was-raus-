// Hürden: Dinge, die sich nicht einfach mit Waren wegkaufen lassen. Hindernisse versperren Land, und die Burg gibt vor, wie hoch Häuser wachsen.
import type { Typ } from './daten.ts';
import { MITTE, ringVon, zufall } from './karte.ts';
import type { Spiel } from './regeln.ts';

export interface Hindernis { id: string; name: string; haus: Typ | null; /** Wer hilft */ wer: string; weg: string; teil: number }
/** haus: So viele Stufen müssen alle Häuser dieser Art zusammen haben. Ohne Haus zählt der Ausbau der Burg */
export const HINDERNISSE: Hindernis[] = [
  { id: 'dornen', name: 'Dornendickicht', haus: 'holzfaeller', wer: 'Holzfäller', weg: 'Die Holzfäller haben das Dickicht gerodet', teil: 1 },
  { id: 'geroell', name: 'Steinschlag', haus: 'steinbruch', wer: 'Steinbrüche', weg: 'Die Steinhauer haben den Weg geräumt', teil: 1 },
  { id: 'baer', name: 'Bärenhöhle', haus: 'backhaus', wer: 'Backhäuser', weg: 'Der Bär ist satt und zieht zufrieden weiter', teil: 0.6 },
  { id: 'sumpf', name: 'Morast', haus: 'saegewerk', wer: 'Sägewerke', weg: 'Ein Bohlenweg führt jetzt durch den Morast', teil: 0.6 },
  { id: 'schlucht', name: 'Tiefe Schlucht', haus: null, wer: 'Burg', weg: 'Eine Brücke spannt sich über die Schlucht', teil: 1 },
];
const STUFEN = [0, 15, 60, 130, 220], BRUECKE = [0, 1, 2, 3, 4];
const NACHBARN = [MITTE - 9, MITTE - 1, MITTE + 1, MITTE + 9];
/** Was liegt auf diesem Stück im Weg? hat und braucht zählen Stufen. trotzdem: auch, wenn die Offenen Pfade es längst weggeräumt haben */
export function hindernis(s: Spiel, p: number, trotzdem = false): { q: Hindernis; hat: number; braucht: number } | null {
  const z = s.z; if (z.feld || z.pruef || (z.ruine?.wahl === 'frei' && !trotzdem) || s.karte.fund[p]! > 1 || z.land.includes(p)) return null; const r = Math.min(4, ringVon(p)), i = NACHBARN.indexOf(p);
  if (i >= 0 ? i !== Math.floor(zufall(5, 91, z.saat) * 4) : zufall(p, 91, z.saat) > (r === 1 ? 0.4 : 0.6)) return null; // eines der vier ersten Stücke ist immer versperrt, nie zwei
  const q = HINDERNISSE[Math.floor(zufall(p, 92, z.saat) * (r === 1 ? 2 : HINDERNISSE.length))]!;
  return q.haus ? { q, hat: s.stufenSumme(q.haus), braucht: Math.round(STUFEN[r]! * q.teil) } : { q, hat: z.burg, braucht: BRUECKE[r]! };
}
export const versperrt = (s: Spiel, p: number): boolean => { const h = hindernis(s, p); return !!h && h.hat < h.braucht; };

/** So hoch wachsen Häuser unter jeder Ausbaustufe der Burg */
export const BURG_DACH = [10, 20, 30, 40, 50, Infinity];
/** Diese Burg braucht der nächste Abschnitt des Grenzmals: Wer groß bauen will, muss sein Dorf mitwachsen lassen */
export const malBurg = (s: Spiel): number => (s.z.feld || s.z.pruef ? 0 : Math.min(4, s.z.mal + 1));
/** So viele Gebäude braucht das Dorf, bevor die Burg wachsen darf */
export const BURG_DORF = [5, 14, 26, 40, 55];
