// Die vier Völker: Stärken, Schwächen, eigenes Gebäude. Alle Zahlen stehen hier.
import { FARBEN, LP, VOLKSNAMEN } from './daten.ts';
import type { Beruf, Typ } from './daten.ts';
import type { Einheit, Volk } from './typen.ts';

export interface Stamm {
  name: string; farbe: string; gut: string; schlecht: string; bau: Typ;
  tempo: Partial<Record<Beruf, number>>; // Arbeitstempo, 1 = gewöhnlich
  leben: Partial<Record<Beruf, number>>; // Lebenskraft der Soldaten
  schaden: Partial<Record<Beruf, number>>;
  truppe: { name: string; beruf: 'schwert' | 'bogen'; text: string }; // so heißen und kämpfen die Veteranen
  eisfest?: boolean; // Tauwetter schadet nicht, Fischer spüren den Winter nicht
}
export const STAEMME: Stamm[] = [
  {
    name: VOLKSNAMEN[0]!, farbe: FARBEN[0]!, bau: 'koehlerei',
    gut: 'Schnelle Säger und Förster, treffsichere Bogenschützen.', schlecht: 'Langsame Steinmetze.',
    tempo: { saeger: 1.12, foerster: 1.2, steinmetz: 0.7 }, leben: {}, schaden: { bogen: 1.08 },
    truppe: { name: 'Waldläufer', beruf: 'bogen', text: 'schießen weiter als alle anderen' },
  },
  {
    name: VOLKSNAMEN[1]!, farbe: FARBEN[1]!, bau: 'teich', eisfest: true,
    gut: 'Schnelle Fischer, auch im Winter. Zähe Bogenschützen. Brechendes Eis schadet den Soldaten nicht.', schlecht: 'Langsame Bauern.',
    tempo: { fischer: 1.35, wasserholer: 1.3, bauer: 0.9 }, leben: { schwert: 1.03, bogen: 1.13 }, schaden: {},
    truppe: { name: 'Harpuniere', beruf: 'schwert', text: 'treffen mit dem langen Speer auch aus der zweiten Reihe' },
  },
  {
    name: VOLKSNAMEN[2]!, farbe: FARBEN[2]!, bau: 'gutshof',
    gut: 'Schnelle Bauern, Müller und Bäcker, viel Nachwuchs.', schlecht: 'Soldaten halten etwas weniger aus.',
    tempo: { bauer: 1.3, mueller: 1.3, baecker: 1.3 }, leben: { schwert: 0.98, bogen: 0.98, hauptmann: 0.98 }, schaden: {},
    truppe: { name: 'Drescher', beruf: 'schwert', text: 'treffen mit dem Flegel zwei Gegner auf einmal' },
  },
  {
    name: VOLKSNAMEN[3]!, farbe: FARBEN[3]!, bau: 'steinkreis',
    gut: 'Schnelle Bergleute, zähe Schwertkämpfer.', schlecht: 'Langsame Säger.',
    tempo: { bergmann: 1.18, saeger: 0.8 }, leben: { schwert: 1.03 }, schaden: {},
    truppe: { name: 'Schildwachen', beruf: 'schwert', text: 'fangen ein Viertel des Pfeilschadens mit dem Schild ab' },
  },
];

/** Alte Spielstände kennen kein Volk; dort zählt die Reihenfolge */
export const stammNr = (v: Volk): number => v.stamm ?? v.id;
export const stammVon = (v: Volk): Stamm => STAEMME[stammNr(v)]!;
export const dauerFuer = (v: Volk, b: Beruf | undefined, dauer: number): number => Math.round(dauer / ((b && stammVon(v).tempo[b]) ?? 1));
export const maxLp = (w: { voelker: Volk[] }, u: Einheit): number => LP[u.beruf as 'schwert'][u.stufe]! * (stammVon(w.voelker[u.v]!).leben[u.beruf] ?? 1);

/** Nummer der eigenen Truppe (0 Waldläufer, 1 Harpuniere, 2 Drescher, 3 Schildwachen) oder -1 */
export function truppeVon(w: { voelker: Volk[] }, u: Einheit): number {
  if (u.stufe < 2) return -1;
  const nr = stammNr(w.voelker[u.v]!);
  return STAEMME[nr]!.truppe.beruf === u.beruf ? nr : -1;
}

/** Gewünschte Völker behalten ihren Platz, der Rest füllt die freien der Reihe nach */
export function verteileStaemme(wunsch: (number | undefined)[]): number[] {
  const frei = STAEMME.map((_, i) => i).filter((i) => !wunsch.includes(i));
  const da = new Set<number>();
  return wunsch.map((s) => { const n = s !== undefined && !da.has(s) ? s : frei.shift()!; da.add(n); return n; });
}
