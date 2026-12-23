// Erfolge: Jeder macht für immer alles ein wenig schneller
import type { Spiel } from './regeln.ts';
import type { Ware } from './daten.ts';

export const ERFOLG_PLUS = 0.03;
export interface Erfolg { id: string; name: string; text: string; bild: Ware | 'leute' | 'grenzstein' | 'land'; n: number; wert: (s: Spiel) => number }
const zaehl = (k: string) => (s: Spiel): number => s.z.zaehl[k] ?? 0, ware = (w: Ware) => (s: Spiel): number => s.z.w[w], stufe = (s: Spiel): number => s.z.haeuser.reduce((m, h) => Math.max(m, h.st), 0), haeuser = (s: Spiel): number => s.z.haeuser.length, land = (s: Spiel): number => s.z.land.length;
export const ERFOLGE: Erfolg[] = [
  { id: 'hand1', name: 'Schwielen', text: 'Sammle 100-mal von Hand', bild: 'holz', n: 100, wert: zaehl('hand') },
  { id: 'hand2', name: 'Fleißige Finger', text: 'Sammle 1000-mal von Hand', bild: 'holz', n: 1000, wert: zaehl('hand') },
  { id: 'hand3', name: 'Unermüdlich', text: 'Sammle 10 000-mal von Hand', bild: 'holz', n: 10000, wert: zaehl('hand') },
  { id: 'hirsch1', name: 'Goldenes Geweih', text: 'Fange einen goldenen Hirsch', bild: 'muenze', n: 1, wert: zaehl('hirsch') },
  { id: 'hirsch2', name: 'Fährtenleser', text: 'Fange 10 goldene Hirsche', bild: 'muenze', n: 10, wert: zaehl('hirsch') },
  { id: 'hirsch3', name: 'Freund des Waldes', text: 'Fange 50 goldene Hirsche', bild: 'muenze', n: 50, wert: zaehl('hirsch') },
  { id: 'platz', name: 'Bester Platz', text: 'Baue an einem Platz mit 200 %', bild: 'land', n: 200, wert: (s) => s.besteLage() * 100 },
  { id: 'stufe1', name: 'Meisterwerk', text: 'Bringe ein Gebäude auf Stufe 25', bild: 'brett', n: 25, wert: stufe },
  { id: 'stufe2', name: 'Weithin bekannt', text: 'Bringe ein Gebäude auf Stufe 75', bild: 'brett', n: 75, wert: stufe },
  { id: 'stufe3', name: 'Legende', text: 'Bringe ein Gebäude auf Stufe 150', bild: 'brett', n: 150, wert: stufe },
  { id: 'haus1', name: 'Dorf', text: 'Besitze 25 Gebäude zugleich', bild: 'stein', n: 25, wert: haeuser },
  { id: 'haus2', name: 'Stadt', text: 'Besitze 75 Gebäude zugleich', bild: 'stein', n: 75, wert: haeuser },
  { id: 'haus3', name: 'Großstadt', text: 'Besitze 150 Gebäude zugleich', bild: 'stein', n: 150, wert: haeuser },
  { id: 'leute1', name: 'Volles Haus', text: 'Habe Platz für 50 Leute', bild: 'leute', n: 50, wert: (s) => s.leute() },
  { id: 'leute2', name: 'Gedränge', text: 'Habe Platz für 250 Leute', bild: 'leute', n: 250, wert: (s) => s.leute() },
  { id: 'land1', name: 'Weiter Blick', text: 'Besitze 10 Stücke Land', bild: 'land', n: 10, wert: land },
  { id: 'land2', name: 'Halbe Insel', text: 'Besitze 25 Stücke Land', bild: 'land', n: 25, wert: land },
  { id: 'raub1', name: 'Furchtlos', text: 'Erobere ein Räuberlager', bild: 'staerke', n: 1, wert: zaehl('raub') },
  { id: 'raub2', name: 'Schrecken der Räuber', text: 'Erobere 10 Räuberlager', bild: 'staerke', n: 10, wert: zaehl('raub') },
  { id: 'segen', name: 'Steinflüsterer', text: 'Rufe 10-mal den Segen', bild: 'erz', n: 10, wert: zaehl('segen') },
  { id: 'reich1', name: 'Erste Million', text: 'Besitze 1 Mio. Holz', bild: 'holz', n: 1e6, wert: ware('holz') },
  { id: 'reich2', name: 'Volle Truhen', text: 'Besitze 1 Mio. Münzen', bild: 'muenze', n: 1e6, wert: ware('muenze') },
  { id: 'reich3', name: 'Eisenzeit', text: 'Besitze 1 Mio. Eisen', bild: 'eisen', n: 1e6, wert: ware('eisen') },
  { id: 'wissen', name: 'Alles gelernt', text: 'Erforsche alles auf einer Insel', bild: 'korn', n: 22, wert: (s) => s.z.forsch.length },
  { id: 'mal', name: 'Es steht!', text: 'Vollende ein Grenzmal', bild: 'grenzstein', n: 1, wert: (s) => s.z.siege },
  { id: 'mal2', name: 'Drei Male', text: 'Vollende drei Grenzmale', bild: 'grenzstein', n: 3, wert: (s) => s.z.siege },
  { id: 'feuer1', name: 'Weithin zu sehen', text: 'Bringe das Leuchtfeuer auf Stufe 3', bild: 'kohle', n: 3, wert: (s) => s.z.feuer },
  { id: 'feuer2', name: 'Zweite Sonne', text: 'Bringe das Leuchtfeuer auf Stufe 8', bild: 'kohle', n: 8, wert: (s) => s.z.feuer },
  { id: 'fahrt1', name: 'Leinen los', text: 'Lass ein Schiff heimkehren', bild: 'brett', n: 1, wert: zaehl('fahrt') },
  { id: 'fahrt2', name: 'Alte Seebären', text: 'Lass 50 Schiffe heimkehren', bild: 'brett', n: 50, wert: zaehl('fahrt') },
  { id: 'fund1', name: 'Strandgut', text: 'Finde 4 Fundstücke', bild: 'muenze', n: 4, wert: (s) => s.z.hafen.funde.length },
  { id: 'fund2', name: 'Kuriositätenkabinett', text: 'Finde alle 12 Fundstücke', bild: 'muenze', n: 12, wert: (s) => s.z.hafen.funde.length },
  { id: 'lauf1', name: 'Neue Ufer', text: 'Zieh auf eine zweite Insel', bild: 'grenzstein', n: 2, wert: (s) => s.z.lauf },
  { id: 'lauf2', name: 'Inselkette', text: 'Zieh auf deine zehnte Insel', bild: 'grenzstein', n: 10, wert: (s) => s.z.lauf },
  { id: 'auf1', name: 'Mutprobe', text: 'Schaffe eine besondere Insel', bild: 'staerke', n: 1, wert: (s) => s.z.geschafft.length },
  { id: 'auf2', name: 'Alles gemeistert', text: 'Schaffe alle sechs besonderen Inseln', bild: 'staerke', n: 6, wert: (s) => s.z.geschafft.length },
];
