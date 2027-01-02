// Das Festland: neun Provinzen, acht Festungen und am Ende der Nebelkönig. Hier kommt jede Mechanik des Spiels noch einmal dran
import { WERT } from './daten.ts';
import type { Menge, Typ, Ware } from './daten.ts';
import type { Bewohner } from './bekannte.ts';
import type { Rivalin } from './gegner.ts';
import type { Insel } from './reich.ts';
import type { Spiel } from './regeln.ts';

/** Woran sich eine Provinz messen lässt, ehe man ihre Festung belagern darf */
export interface Provinz { id: string; name: string; burg: string; regel: string; mal: Partial<Record<Typ, number>>; waren: Ware[]; pruefung: string; ziel: number; wert: (s: Spiel) => number; hilfe: string; fall: string }
const hier = (k: string) => (s: Spiel): number => s.z.hier[k] ?? 0;
/** Reihenfolge wie auf der Karte: oben links nach unten rechts, in der Mitte die Heimat */
export const PROVINZEN: Provinz[] = [
  { id: 'stein', name: 'Graue Zinnen', burg: 'Zinnenfeste', regel: 'Steinbrüche und alle Minen schaffen dreimal so viel, gebaut wird auch auf Fels', mal: { steinbruch: 3, kohlemine: 3, erzmine: 3, goldmine: 3 }, waren: ['stein', 'eisen', 'schmuck'], pruefung: 'Bringe 5 Gebäudearten auf Meisterschaft 8', ziel: 5, wert: (s) => s.meisterZahl(8), hilfe: 'Jeder Bau und jede Stufe zählt für die Meisterschaft.', fall: 'Die Steinmetze legen ihre Hämmer hin und fragen, wo es etwas Schöneres zu bauen gibt.' },
  { id: 'nord', name: 'Weißes Hochland', burg: 'Frostfeste', regel: 'Holzfäller und Webereien schaffen dreimal so viel', mal: { holzfaeller: 3, weberei: 3 }, waren: ['tuch', 'brett', 'eisen'], pruefung: 'Bringe die Feuerschalen auf Stufe V', ziel: 5, wert: (s) => s.schutz('eis'), hilfe: 'Schutz kaufst du mit Grenzsteinen unter „Schutz“.', fall: 'Zum ersten Mal seit Jahren tropft es von den Zinnen. Drinnen stand noch Suppe auf dem Herd.' },
  { id: 'grotte', name: 'Funkelnde Tiefen', burg: 'Kristallfeste', regel: 'Kristallhütten und Goldschmiede schaffen dreimal so viel', mal: { kristallhuette: 3, goldschmied: 3 }, waren: ['kristall', 'schmuck', 'ziegel'], pruefung: 'Rufe auf dem Festland 4-mal den Segen', ziel: 4, wert: hier('segen'), hilfe: 'Dafür brauchst du einen Steinkreis.', fall: 'Als das Tor aufgeht, singen die Kristalle. Es klingt sehr erleichtert.' },
  { id: 'duenen', name: 'Sonnige Steppe', burg: 'Sandfeste', regel: 'Märkte und Glashütten schaffen dreimal so viel', mal: { markt: 3, glashuette: 3 }, waren: ['muenze', 'glas', 'brot'], pruefung: 'Entscheide 3 Begebenheiten auf dem Festland', ziel: 3, wert: hier('fall'), hilfe: 'Begebenheiten tauchen unten rechts auf, sobald ein Markt steht.', fall: 'Der Burgvogt übergibt den Schlüssel und einen Teppich. Den Teppich zum halben Preis.' },
  { id: 'bluete', name: 'Heimatwiesen', burg: '', regel: 'Höfe und Schäfereien schaffen doppelt so viel', mal: { hof: 2, schaeferei: 2 }, waren: ['korn'], pruefung: '', ziel: 0, wert: () => 0, hilfe: '', fall: '' },
  { id: 'feuer', name: 'Glutmark', burg: 'Aschenfeste', regel: 'Schmelzen und Stahlwerke schaffen dreimal so viel. Lava statt Wasser', mal: { schmelze: 3, stahlwerk: 3 }, waren: ['stahl', 'eisen', 'glas'], pruefung: 'Bringe die Löschbrunnen auf Stufe V', ziel: 5, wert: (s) => s.schutz('brand'), hilfe: 'Schutz kaufst du mit Grenzsteinen unter „Schutz“.', fall: 'Die Schmiede haben das Tor selbst geöffnet. Es klemmte, sagen sie, sonst wären sie früher gekommen.' },
  { id: 'ring', name: 'Türkisküste', burg: 'Muschelfeste', regel: 'Fischer schaffen fünfmal so viel', mal: { fischer: 5 }, waren: ['brot', 'brett', 'ziegel'], pruefung: 'Schließe 3 Schiffsreisen vom Festland aus ab', ziel: 3, wert: hier('fahrt'), hilfe: 'Schiffe schickst du unter „Hafen“ los.', fall: 'Deine Schiffe laufen mit gesetzten Fahnen ein. Die Besatzung winkt, sie kennt die Hälfte der Matrosen.' },
  { id: 'wald', name: 'Tiefer Forst', burg: 'Wurzelfeste', regel: 'Holzfäller, Köhlereien und Sägewerke schaffen dreimal so viel', mal: { holzfaeller: 3, koehler: 3, saegewerk: 3 }, waren: ['holz', 'brett', 'kohle'], pruefung: 'Fange 2 goldene Hirsche auf dem Festland', ziel: 2, wert: hier('hirsch'), hilfe: 'Sie tauchen alle paar Minuten auf deinem Land auf. Schnell anklicken!', fall: 'Ein goldener Hirsch geht voran, und die Wachen treten zur Seite. Gegen den kann man nichts machen.' },
  { id: 'moor', name: 'Dunstmoor', burg: 'Schilffeste', regel: 'Lehmgruben und Ziegeleien schaffen dreimal so viel', mal: { lehmgrube: 3, ziegelei: 3 }, waren: ['stein', 'ziegel', 'muenze'], pruefung: 'Erfülle 5 Aufträge auf dem Festland', ziel: 5, wert: hier('auftrag'), hilfe: 'Aufträge hängen unter „Kontor“ aus.', fall: 'Der Moorvogt liest deinen letzten Lieferschein zweimal. „Pünktlich“, sagt er und macht auf.' },
];
export const HEIMAT = 4;
export const provinzVon = (p: number): number => (((p % 9) / 3) | 0) + (((p / 27) | 0) * 3);
export const provinzBei = (x: number, y: number): number => Math.min(2, Math.max(0, (x / 30) | 0)) + 3 * Math.min(2, Math.max(0, (y / 30) | 0));
export const stuecke = (i: number): number[] => Array.from({ length: 81 }, (_, p) => p).filter((p) => provinzVon(p) === i);
/** Mitte der Festung in Feldern */
export const festung = (i: number): { x: number; y: number } => ({ x: (i % 3) * 30 + 15, y: ((i / 3) | 0) * 30 + 15 });
export const neben = (a: number, b: number): boolean => Math.abs((a % 3) - (b % 3)) + Math.abs(((a / 3) | 0) - ((b / 3) | 0)) === 1;

/** Feldzug dieses Durchlaufs. rest: was von der Mauer noch steht, 1 bis 0; ausfall: die Belagerten machen einen Ausfall */
export interface Feldzug { frei: number[]; krieg: { p: number; rest: number; naechster: number; /** ab wann der Rammbock wieder zustoßen kann */ ramme?: number; ausfall: { bis: number; kraft: number } | null } | null; geruestet: boolean; phase: number; ab: number; rabea?: Rivalin; /** Wer in den eroberten Festungen wohnt */ halle?: Bewohner[] }
export const neuerFeldzug = (): Feldzug => ({ frei: [HEIMAT], krieg: null, geruestet: false, phase: -1, ab: 0 });
export const BELAGERT = 150, AUSFALL = 12, STOSS = 0.06, AUSHOLEN = 9, WELT_MAL = 3, BESTEN = ['brand', 'flut', 'raub', 'plage', 'eis', 'drache'];
export const SPRUECHE = ['„Wer wagt es? Verbrennt!“', '„Dann ertrinkt eben!“', '„Meine Räuber sind nie satt!“', '„Ihr habt noch Korn? Nicht mehr lange!“', '„Friert, bis ihr geht!“', '„Genug! Drache, zu mir!“'];
/** So viel ist die Ausrüstung wert; jede genommene Festung macht die nächste stärker */
export const KRIEG_WERT = 2.4e12, KRIEG_WACHS = 3.8, KOENIG_WERT = 5e16;
export function kriegsPreis(waren: Ware[], wert: number): Menge { const m: Menge = {}; for (const w of waren) m[w] = (wert * (w === 'staerke' ? 0.1 : 1)) / WERT[w]; return m; }

export const FESTLAND: Insel = {
  id: 'fest', name: 'Das Festland', regel: 'Neun Provinzen, jede mit der Regel einer deiner Inseln. Neues Land gibt es nur durch Eroberung', gabe: `das Weltreich: alle Arbeit für immer noch einmal ${WELT_MAL}-mal so schnell`, bringt: [], nach: ['bluete', 'wald', 'moor', 'duenen', 'nord', 'ring', 'stein', 'feuer', 'grotte', 'herz'], x: 50, y: 50,
  zeichen: 'Der letzte Grenzstein', kosten: { tuch: 5e11, glas: 5e11, stahl: 2e11, kristall: 2e11 }, wachs: 6, stufen: 9, steine: 100000,
  wuensche: [{ text: 'Besitze 60 Gebäude auf dem Festland', wenn: { a: 'haeuser', n: 60 } }, { text: 'Erfülle 12 Aufträge', wenn: { a: 'auftrag', n: 12 } }, { text: 'Besitze alle 81 Stücke Land', wenn: { a: 'land', n: 81 } }],
  ankunft: 'Hinter der Krone der See war immer nur Nebel. Jetzt reißt er auf, und da ist kein Ende: Berge, Wälder, Steppe, so weit das Fernrohr reicht. Acht Festungen stehen dort, und über allen sitzt der Nebelkönig. Er mag keine Nachbarn, deshalb hat er überall Grenzen gezogen. „Einen Schritt weiter“, ruft jemand von der Mauer, „und es gibt Ärger!“ Dein Volk schaut dich an. Dann macht es einen Schritt weiter.',
  ende: 'Der Nebel hebt sich, und der König darunter ist viel kleiner, als er aussah.',
};
