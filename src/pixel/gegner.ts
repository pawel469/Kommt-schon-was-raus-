// Vier Naturwesen versperren die erste Insel. Ohne dauerhafte Wehr verliert man gegen sie, und mit ihnen die Insel
import type { Spiel } from './regeln.ts';

export interface Gegner {
  id: string; name: string; kommt: string; eigenart: string; sieg: string;
  leben: number; haut: number; biss: number; heilt: number; // haut: so viel prallt von jedem Schlag ab, biss: Schaden an der Burg je Sekunde
  lohn: number; trost: number; wenn: (s: Spiel) => boolean;
}
export const GEGNER: Gegner[] = [
  { id: 'dornen', name: 'Dornenmaul', kommt: 'Aus dem Unterholz kriecht etwas mit Zähnen', eigenart: 'Langsam und nicht sehr klug', sieg: 'Das Dornenmaul welkt und kriecht davon', leben: 110, haut: 0, biss: 1.5, heilt: 0, lohn: 1, trost: 3, wenn: (s) => s.z.ziel >= 9 },
  { id: 'woelfe', name: 'Frostwölfe', kommt: 'Geheul aus dem Nebel, und es kommt näher', eigenart: 'Schnell: Sie sind sofort am Tor', sieg: 'Das Rudel zieht weiter', leben: 400, haut: 0, biss: 3, heilt: 0, lohn: 3, trost: 7, wenn: (s) => s.z.ziel >= 15 },
  { id: 'riese', name: 'Steinriese', kommt: 'Ein Berg steht auf und klopft sich den Staub ab', eigenart: 'Harte Haut: Schwache Schläge prallen ab', sieg: 'Der Riese setzt sich wieder hin und schläft ein', leben: 900, haut: 1, biss: 5, heilt: 0, lohn: 8, trost: 14, wenn: (s) => s.z.ziel >= 20 },
  { id: 'hain', name: 'Der Alte Hain', kommt: 'Der ganze Wald steht auf', eigenart: 'Harte Rinde, und seine Wunden wachsen wieder zu', sieg: 'Der Alte Hain verneigt sich und gibt den Weg frei', leben: 3000, haut: 3, biss: 6, heilt: 5, lohn: 20, trost: 24, wenn: (s) => s.z.mal >= 1 },
];
export const ANMARSCH = 25, WEHR_PLUS = 0.05; // Sekunden bis zum Burgtor; so viel schneller macht jede Stufe Wehr alle Arbeit
export const WEHR = ['klinge', 'turm', 'wall'];
/** seit: seit wann es lauert; burg: Leben der Burg; aus: die Burg ist gefallen */
export interface Kampf { nr: number; tobt: boolean; leben: number; weg: number; burg: number; aus: boolean }
export const anmarsch = (nr: number): number => (GEGNER[nr]!.id === 'woelfe' ? 8 : ANMARSCH);
