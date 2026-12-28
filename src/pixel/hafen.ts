// Der Hafen öffnet sich mit dem ersten vollendeten Grenzmal und bleibt über alle Inseln
import type { Ware } from './daten.ts';

export interface Fahrt { ziel: number; rest: number; ganz: number; /** Boote mit Ladung, die schon da sind */ boote?: number }
export interface Hafen { perlen: number; perlenJe: number; ausbau: Record<string, number>; funde: string[]; fahrten: Fahrt[]; lotse: boolean; /** Aussichten aller Fahrten seit dem letzten Fund, zusammengezählt */ pech: number; /** Von welchem Ziel ein Fundstück kam */ woher: Record<string, number> }
export const neuerHafen = (): Hafen => ({ perlen: 0, perlenJe: 0, ausbau: {}, funde: [], fahrten: [], lotse: true, pech: 0, woher: {} });

/** ab: so viele Fahrten müssen schon heimgekehrt sein; fund: Aussicht auf ein Fundstück */
export interface Reiseziel { name: string; text: string; min: number; perlen: number; fund: number; ab: number; braucht: Ware[] }
export const REISEN: Reiseziel[] = [
  { name: 'Sandbank', text: 'Gleich vor der Küste', min: 2, perlen: 2, fund: 0.08, ab: 0, braucht: ['brot'] },
  { name: 'Nebelbank', text: 'Dort treibt allerlei im Wasser', min: 8, perlen: 6, fund: 0.25, ab: 3, braucht: ['brot', 'brett'] },
  { name: 'Korallenbucht', text: 'Perlen, so weit man taucht', min: 20, perlen: 13, fund: 0.4, ab: 8, braucht: ['brot', 'brett'] },
  { name: 'Versunkene Stadt', text: 'Unter Wasser läuten noch Glocken', min: 60, perlen: 32, fund: 0.8, ab: 15, braucht: ['brot', 'brett', 'eisen'] },
  { name: 'Ende der Karte', text: 'Niemand weiß, was danach kommt', min: 240, perlen: 100, fund: 1, ab: 25, braucht: ['brot', 'brett', 'eisen', 'staerke'] },
];

/** Hilfe gegen Pech: Wer schon Fahrten für zwei Fundstücke hinter sich hat und keins bekam, findet mit der nächsten bestimmt eins */
export const PECH_AB = 2;
export const fundAussicht = (h: Hafen, i: number): number => (h.funde.length >= FUNDE.length ? 0 : h.pech + REISEN[i]!.fund >= PECH_AB - 1e-9 ? 1 : REISEN[i]!.fund);

export interface Ausbau { id: string; name: string; text: string; preis: number; wachs: number; max: number }
export const AUSBAU: Ausbau[] = [
  { id: 'glanz', name: 'Perlenglanz', text: 'Alles arbeitet je Stufe 50 % schneller', preis: 4, wachs: 1.5, max: 99 },
  { id: 'schiff', name: 'Neues Schiff', text: 'Ein Schiff mehr kann auf Fahrt gehen', preis: 10, wachs: 4, max: 3 },
  { id: 'segel', name: 'Große Segel', text: 'Fahrten dauern je Stufe 15 % kürzer', preis: 8, wachs: 2, max: 5 },
  { id: 'lotse', name: 'Lotse', text: 'Heimgekehrte Schiffe fahren von allein wieder los', preis: 20, wachs: 1, max: 1 },
  { id: 'fracht', name: 'Weiter Laderaum', text: 'Schiffe bringen je Stufe doppelt so viele Waren heim', preis: 6, wachs: 2, max: 5 },
  { id: 'stein', name: 'Ferne Grenzen', text: 'Ein Neuanfang bringt je Stufe 20 % mehr Grenzsteine', preis: 12, wachs: 1.6, max: 99 },
  { id: 'buch', name: 'Bücherkiste', text: 'Beim Neuanfang behältst du je Stufe drei Stücke Wissen', preis: 15, wachs: 1.8, max: 7 },
  { id: 'kran', name: 'Hafenkran', text: 'Grenzmal und Leuchtfeuer kosten je Stufe ein Drittel weniger', preis: 18, wachs: 2.2, max: 5 },
];

/** In so viele Boote verteilt sich eine Ladung am Herz der See */
export const BOOTE = 20;
export const FUND_PLUS = 0.1;
export const FUNDE: { id: string; name: string; text: string }[] = [
  { id: 'flasche', name: 'Flaschenpost', text: '„Bitte wenden.“ Auf der Rückseite steht dasselbe.' },
  { id: 'kompass', name: 'Eigensinniger Kompass', text: 'Zeigt immer nach Hause.' },
  { id: 'muschel', name: 'Singende Muschel', text: 'Kennt nur ein Lied, das aber gut.' },
  { id: 'krone', name: 'Krone eines Fischkönigs', text: 'Etwas klein, riecht streng.' },
  { id: 'anker', name: 'Winziger Anker', text: 'Hielt einst ein sehr kleines Schiff.' },
  { id: 'glocke', name: 'Versunkene Glocke', text: 'Läutet, kurz bevor es regnet.' },
  { id: 'stern', name: 'Gefallener Stern', text: 'Noch ein bisschen warm.' },
  { id: 'schluessel', name: 'Rostiger Schlüssel', text: 'Das Schloss dazu suchen wir noch.' },
  { id: 'fernrohr', name: 'Altes Fernrohr', text: 'Man sieht darin das Wetter von gestern.' },
  { id: 'ei', name: 'Geflecktes Ei', text: 'Manchmal klopft es von innen.' },
  { id: 'maske', name: 'Lachende Maske', text: 'Lacht nur, wenn keiner hinsieht.' },
  { id: 'uhr', name: 'Sanduhr aus Glas', text: 'Der Sand fällt nach oben.' },
];
