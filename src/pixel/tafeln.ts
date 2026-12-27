// Die drei Sprachtafeln, so wie sie in texte/ stehen. Beim Bauen ersetzt werkzeuge/tafelpaket.mjs diese Datei durch eine gepackte Fassung mit derselben Funktion.
import { EN } from './texte/en.ts';
import { ES } from './texte/es.ts';
import { FR } from './texte/fr.ts';

export type Fremd = 'en' | 'es' | 'fr';
const TAFELN: Record<Fremd, Record<string, string>> = { en: EN, es: ES, fr: FR };
export const tafelFuer = (s: Fremd): Record<string, string> => TAFELN[s];
