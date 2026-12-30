// Wann ein Haus sich regt: nur wenn darin wirklich gearbeitet wird. Kaputte, stockende und leere Häuser stehen still und rauchen nicht
import { DEF } from './daten.ts';
import { dran } from './dichte.ts';
import { phase } from './hausbilder.ts';
import { wohnt } from './herberge.ts';
import { opt } from './optionen.ts';
import type { Haus, Spiel } from './regeln.ts';

/** Häuser ohne Ware (Wohnhaus, Badehaus, Leuchtturm) arbeiten immer, die Herberge nur mit Gästen. Auf dem Feuerberg legen beim Beben alle die Hände in den Schoß */
export const arbeitet = (s: Spiel, h: Haus): boolean => !s.z.kaputt[h.id] && (h.typ === 'herberge' ? !!wohnt(s.z) : !DEF[h.typ].raus || ((s.last.get(h.id) ?? 1) > 0.05 && s.beben() !== 1));
/** Welches Bild gerade dran ist. In der ruhigen Darstellung immer das erste, im Gedränge eines großen Dorfs geht es reihum */
export const regung = (s: Spiel, h: Haus, t: number): number => (opt.ruhig || !dran(s, h, t) || !arbeitet(s, h) ? 0 : phase(h.typ, t, h.id));
