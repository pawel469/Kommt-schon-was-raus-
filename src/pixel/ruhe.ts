// Was nur noch in der Chronik steht, statt aufzuspringen: Ton und Funken bleiben, die Karte bleibt frei
import type { Spiel } from './regeln.ts';

/** Sagt immer schon ein Bild oder eine andere Meldung: das Schiff läuft ein, der Sieg nennt das Wesen, im Burghof steht ein Gast */
const IMMER = ['heimkehr', 'trophaee', 'freundda'];
/** Beim ersten Mal neu und wichtig, auf jeder weiteren Insel Alltag */
const ALLTAG = ['huerde', 'truhe', 'dorf', 'tau'];
/** Reicht die Chronik? */
export const nurNotiz = (s: Spiel, art: string): boolean => IMMER.includes(art) || (s.z.lauf > 1 && ALLTAG.includes(art));
/** Dass ein Haus wächst, sieht man am Haus. Gesagt wird es nur, solange Marthe lehrt */
export const sagtWachsen = (s: Spiel): boolean => s.lehrzeit() < 1;
