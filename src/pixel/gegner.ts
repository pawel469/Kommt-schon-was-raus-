// Naturwesen: vier versperren die erste Insel, je eines wartet auf jeder fremden Insel, zwei Gegner auf dem Festland. Jedes greift anders an
import { LIST_ANGRIFFE } from './kriegslist.ts';
import type { List, Plan, Schau } from './kriegslist.ts';
import type { Spiel } from './regeln.ts';

/** Die Wesen mit Artikel, für ganze Sätze (die Frostwölfe stehen als einzige in der Mehrzahl) */
export const WER: Record<string, string> = { dornen: 'Das Dornenmaul', riese: 'Der Steinriese', hummel: 'Die Hummelkönigin', keiler: 'Der Rindenkeiler', krake: 'Die Moorkrake', wurm: 'Der Dünenwurm', baer: 'Der Gletscherbär', krabbe: 'Die Korallenkrabbe', schlange: 'Die Geröllschlange', molch: 'Der Glutmolch', spinne: 'Die Kristallspinne', wal: 'Der Uralte der Tiefe', vogel: 'Der Donnervogel' };
/** Ein Angriff lässt Ziele auf der Karte erscheinen. Wer sie rechtzeitig wegklickt, bleibt verschont */
export interface Angriff {
  bild: string; ruf: string; alle: number; zahl: number; schlaege: number; dauer: number; wo: 'burg' | 'feld' | 'wesen' | 'flug'; // schlaege: Klicks je Ziel; flug: kommt vom Wesen zur Burg geflogen
  schlag?: number; // Anteil der Burg, der fehlt, wenn die Zeit abläuft
  zehrt?: number; // Anteil der Burg je Sekunde, solange das Ziel da ist
  glut?: boolean; // das Zehren wird mit der Zeit schlimmer
  heilt?: number; // Anteil seines Lebens, den das Wesen je Sekunde und Ziel zurückbekommt
  schirm?: number; // so viel weniger richtest du je Ziel an
  laehmt?: boolean; // die Bogenschützen kommen nicht zum Schuss
  list?: List; // kommt nur, wenn Rabea diese List gewählt hat
  prallt?: number; // kein Ziel, sondern ein Schild vor dem Wesen: Jeder Schlag darauf kostet diesen Anteil der Burg
}
export interface Gegner {
  id: string; ort: string; name: string; kommt: string; eigenart: string; sieg: string; fliegt?: boolean; gross?: boolean;
  leben: number; haut: number; biss: number; heilt: number; marsch: number; // haut: so viel prallt von jedem Schlag ab, biss: Schaden an der Burg je Sekunde
  lohn: number; trost: number; wenn: (s: Spiel) => boolean; angriffe: Angriff[];
}
export const ANMARSCH = 25, WEHR_PLUS = 0.05, WESEN_PLUS = 0.03, BEUTE = 0.25, RUHE = 30; // BEUTE: so viel der Vorräte ist weg, wenn außerhalb der ersten Insel die Burg fällt; RUHE: Sekunden, bis das Wesen wieder lauert
export const WEHR = ['klinge', 'turm', 'wall'];
export const klingeKraft = (st: number): number => 1.6 ** st, turmKraft = (st: number): number => 4 * st * 1.3 ** Math.max(0, st - 1), wallKraft = (st: number): number => 60 * 1.4 ** st;
/** Werte für ein Wesen, das zu dieser Stufe Wehr passt */
const passend = (st: number): Pick<Gegner, 'leben' | 'haut' | 'biss' | 'heilt' | 'marsch'> => { const haut = 0.15 * klingeKraft(st); return { haut, biss: wallKraft(st) / 40, heilt: 0, marsch: 20, leben: Math.round((3.2 * (klingeKraft(st) - haut) + turmKraft(st - 1)) * 50) }; };
const ab = (n: number) => (s: Spiel): boolean => s.z.mal >= n, frei = (n: number) => (s: Spiel): boolean => (s.z.feld?.frei.length ?? 0) - 1 >= n;
export const GEGNER: Gegner[] = [
  { id: 'dornen', ort: '', name: 'Dornenmaul', kommt: 'Aus dem Unterholz kriecht etwas mit Zähnen', eigenart: 'Langsam. Seine Ranken würgen die Burg', sieg: 'Das Dornenmaul welkt und kriecht davon', leben: 110, haut: 0, biss: 1.5, heilt: 0, marsch: ANMARSCH, lohn: 1, trost: 3, wenn: (s) => s.z.ziel >= 9,
    angriffe: [{ bild: 'ranke', ruf: 'Ranken! Reiß sie von der Burg', alle: 13, zahl: 2, schlaege: 1, dauer: 12, wo: 'burg', zehrt: 0.006 }] },
  { id: 'woelfe', ort: '', name: 'Frostwölfe', kommt: 'Geheul aus dem Nebel, und es kommt näher', eigenart: 'Schnell. Immer wieder springt einer die Burg an', sieg: 'Das Rudel zieht weiter', leben: 400, haut: 0, biss: 3, heilt: 0, marsch: 8, lohn: 3, trost: 7, wenn: (s) => s.z.ziel >= 15,
    angriffe: [{ bild: 'sprung', ruf: 'Ein Wolf springt! Wirf ihn zurück', alle: 9, zahl: 1, schlaege: 1, dauer: 2.6, wo: 'flug', schlag: 0.1 }] },
  { id: 'riese', ort: '', name: 'Steinriese', kommt: 'Ein Berg steht auf und klopft sich den Staub ab', eigenart: 'Harte Haut. Er wirft mit Felsen', sieg: 'Der Riese setzt sich wieder hin und schläft ein', leben: 900, haut: 1, biss: 5, heilt: 0, marsch: ANMARSCH, gross: true, lohn: 8, trost: 14, wenn: (s) => s.z.ziel >= 20,
    angriffe: [{ bild: 'fels', ruf: 'Felswurf! Zerschlag ihn in der Luft', alle: 12, zahl: 1, schlaege: 3, dauer: 4, wo: 'flug', schlag: 0.15 }] },
  { id: 'hain', ort: '', name: 'Der Alte Hain', kommt: 'Der ganze Wald steht auf', eigenart: 'Harte Rinde. Seine Setzlinge heilen ihn', sieg: 'Der Alte Hain verneigt sich und gibt den Weg frei', leben: 3000, haut: 3, biss: 6, heilt: 3, marsch: ANMARSCH, gross: true, lohn: 20, trost: 24, wenn: ab(1),
    angriffe: [{ bild: 'setzling', ruf: 'Setzlinge! Zieh sie heraus, sie heilen ihn', alle: 14, zahl: 3, schlaege: 1, dauer: 20, wo: 'feld', heilt: 0.004 }] },
  // ---------- je eines auf jeder fremden Insel ----------
  { id: 'hummel', ort: 'bluete', name: 'Hummelkönigin', kommt: 'Die Blüten zittern, und es brummt sehr tief', eigenart: 'Ihre Drohnen fangen deine Schläge ab', sieg: 'Die Hummelkönigin schenkt dir einen Topf Honig und summt davon', fliegt: true, ...passend(6), lohn: 12, trost: 20, wenn: ab(2),
    angriffe: [{ bild: 'drohne', ruf: 'Drohnen schützen sie! Verscheuch sie', alle: 11, zahl: 3, schlaege: 1, dauer: 14, wo: 'wesen', schirm: 0.3 }] },
  { id: 'keiler', ort: 'wald', name: 'Rindenkeiler', kommt: 'Zwischen den Riesenbäumen schnaubt etwas in der Größe eines Hauses', eigenart: 'Er nimmt Anlauf und rammt das Tor', sieg: 'Der Rindenkeiler findet einen Pilz und vergisst, warum er hier war', gross: true, ...passend(7), lohn: 12, trost: 20, wenn: ab(2),
    angriffe: [{ bild: 'ansturm', ruf: 'Ansturm! Halt ihn auf', alle: 13, zahl: 1, schlaege: 6, dauer: 4, wo: 'wesen', schlag: 0.22 }] },
  { id: 'krake', ort: 'moor', name: 'Moorkrake', kommt: 'Das Moor blubbert, und diesmal hat das Blubbern Arme', eigenart: 'Ihre Arme halten die Bogenschützen fest', sieg: 'Die Moorkrake winkt mit allen Armen und versinkt', gross: true, ...passend(8), lohn: 18, trost: 28, wenn: ab(2),
    angriffe: [{ bild: 'arm', ruf: 'Fangarme! Befrei deine Bogenschützen', alle: 14, zahl: 2, schlaege: 3, dauer: 13, wo: 'burg', laehmt: true, zehrt: 0.004 }] },
  { id: 'wurm', ort: 'duenen', name: 'Dünenwurm', kommt: 'Eine Düne wandert gegen den Wind', eigenart: 'Er taucht ab und ist erst wieder zu treffen, wenn alle Sandhügel zerklopft sind', sieg: 'Der Dünenwurm gähnt Sand und gräbt sich ein neues Bett', gross: true, ...passend(9), lohn: 20, trost: 30, wenn: ab(2),
    angriffe: [{ bild: 'huegel', ruf: 'Abgetaucht! Klopf auf die Sandhügel', alle: 15, zahl: 3, schlaege: 1, dauer: 9, wo: 'feld', schirm: 1 }] },
  { id: 'baer', ort: 'nord', name: 'Gletscherbär', kommt: 'Ein Eisberg schüttelt sich und gähnt', eigenart: 'Wenn er brüllt, regnet es Eiszapfen', sieg: 'Der Gletscherbär rollt sich ein. Es ist schließlich Winter', gross: true, ...passend(10), lohn: 25, trost: 36, wenn: ab(2),
    angriffe: [{ bild: 'zapfen', ruf: 'Eiszapfen! Zerschlag sie, bevor sie fallen', alle: 11, zahl: 4, schlaege: 1, dauer: 4.5, wo: 'burg', schlag: 0.05 }] },
  { id: 'krabbe', ort: 'ring', name: 'Korallenkrabbe', kommt: 'Das Riff geht spazieren, und zwar seitwärts', eigenart: 'Sie schlägt Wellen bis ans Burgtor', sieg: 'Die Korallenkrabbe klappert zum Abschied und geht. Seitwärts', gross: true, ...passend(11), lohn: 30, trost: 42, wenn: ab(2),
    angriffe: [{ bild: 'welle', ruf: 'Eine Welle! Brich sie, bevor sie ankommt', alle: 11, zahl: 1, schlaege: 5, dauer: 4.5, wo: 'flug', schlag: 0.2 }] },
  { id: 'schlange', ort: 'stein', name: 'Geröllschlange', kommt: 'Der Kies rieselt bergauf', eigenart: 'Sehr harte Haut, und sie lässt es Steine hageln', sieg: 'Die Geröllschlange rollt sich zusammen und ist wieder ein Hügel', gross: true, ...passend(12), lohn: 36, trost: 50, wenn: ab(2),
    angriffe: [{ bild: 'geroell', ruf: 'Steinhagel! Zerschlag die Brocken', alle: 13, zahl: 3, schlaege: 2, dauer: 6, wo: 'flug', schlag: 0.08 }] },
  { id: 'molch', ort: 'feuer', name: 'Glutmolch', kommt: 'Die Lava macht Platz für jemanden', eigenart: 'Er spuckt Glut, die immer heißer brennt', sieg: 'Der Glutmolch niest eine Funkenwolke und taucht unter', gross: true, ...passend(13), lohn: 50, trost: 70, wenn: ab(2),
    angriffe: [{ bild: 'glut', ruf: 'Glut! Lösch sie, bevor sie groß wird', alle: 10, zahl: 3, schlaege: 1, dauer: 14, wo: 'burg', zehrt: 0.0015, glut: true }] },
  { id: 'spinne', ort: 'grotte', name: 'Kristallspinne', kommt: 'Acht Lichter bewegen sich, und sie gehören zusammen', eigenart: 'Ihre Netze lähmen deine Hände und die Bogenschützen', sieg: 'Die Kristallspinne hängt dir zum Dank ein glitzerndes Netz ans Tor', gross: true, ...passend(14), lohn: 60, trost: 85, wenn: ab(2),
    angriffe: [{ bild: 'netz', ruf: 'Netze! Zerreiß sie', alle: 13, zahl: 3, schlaege: 2, dauer: 12, wo: 'feld', schirm: 0.33, laehmt: true }] },
  { id: 'wal', ort: 'herz', name: 'Uralter der Tiefe', kommt: 'Die See hält den Atem an. Dann atmet etwas anderes', eigenart: 'Er kennt drei Angriffe: Strudel, Wellen und Fangarme', sieg: 'Der Uralte der Tiefe singt ein Lied, das man noch auf allen Inseln hört', gross: true, ...passend(15), lohn: 150, trost: 150, wenn: ab(3),
    angriffe: [{ bild: 'strudel', ruf: 'Strudel! Sie geben ihm Kraft', alle: 12, zahl: 2, schlaege: 2, dauer: 14, wo: 'feld', heilt: 0.006 }, { bild: 'welle', ruf: 'Eine Welle! Brich sie, bevor sie ankommt', alle: 12, zahl: 1, schlaege: 5, dauer: 4.5, wo: 'flug', schlag: 0.2 }, { bild: 'arm', ruf: 'Fangarme! Befrei deine Bogenschützen', alle: 12, zahl: 2, schlaege: 3, dauer: 13, wo: 'burg', laehmt: true, zehrt: 0.004 }] },
  // ---------- Festland: Rabea fordert dreimal, dazwischen kommt der Donnervogel ----------
  { id: 'rabea1', ort: 'fest', name: 'Rabea von Krähenfels', kommt: '„Drei Festungen? Das war Glück. Komm heraus!“', eigenart: 'Die Feldherrin des Nebelkönigs. Ihre Raben fangen deine Schläge ab', sieg: 'Rabea reitet davon: „Das nächste Mal bringe ich mehr Raben mit!“', ...passend(17), lohn: 1500, trost: 700, wenn: frei(3),
    angriffe: [{ bild: 'rabe', ruf: 'Raben! Verscheuch sie', alle: 11, zahl: 3, schlaege: 1, dauer: 12, wo: 'wesen', schirm: 0.3 }] },
  { id: 'vogel', ort: 'fest', name: 'Donnervogel', kommt: 'Die Wolken haben Flügel bekommen', eigenart: 'Das Naturwesen des Festlands. Wo es leuchtet, schlägt gleich der Blitz ein', sieg: 'Der Donnervogel zieht weiter, und der Himmel ist wie frisch gewaschen', fliegt: true, gross: true, ...passend(17), lohn: 2500, trost: 1000, wenn: frei(5),
    angriffe: [{ bild: 'blitz', ruf: 'Gleich blitzt es! Klick auf die hellen Stellen', alle: 9, zahl: 4, schlaege: 1, dauer: 4.5, wo: 'burg', schlag: 0.05 }] },
  { id: 'rabea2', ort: 'fest', name: 'Rabea von Krähenfels', kommt: '„Diesmal habe ich geübt!“', eigenart: 'Raben schützen sie, und Brandpfeile fliegen auf die Burg', sieg: 'Rabea hebt ihren Helm auf: „Warum bauen die Leute bei dir eigentlich freiwillig?“', ...passend(18), lohn: 4000, trost: 1500, wenn: frei(6),
    angriffe: [{ bild: 'rabe', ruf: 'Raben! Verscheuch sie', alle: 10, zahl: 3, schlaege: 1, dauer: 12, wo: 'wesen', schirm: 0.3 }, { bild: 'pfeil', ruf: 'Brandpfeile! Schlag sie herunter', alle: 10, zahl: 4, schlaege: 1, dauer: 4.5, wo: 'flug', schlag: 0.05 }, ...LIST_ANGRIFFE] },
  { id: 'rabea3', ort: 'fest', name: 'Rabea von Krähenfels', kommt: '„Der König hat gesagt, ohne Sieg brauche ich nicht heimzukommen.“', eigenart: 'Ihr letztes Aufgebot: Raben, Brandpfeile und ein Sturmangriff', sieg: 'Rabea legt das Schwert hin', ...passend(19), lohn: 8000, trost: 2500, wenn: frei(8),
    angriffe: [{ bild: 'rabe', ruf: 'Raben! Verscheuch sie', alle: 9, zahl: 3, schlaege: 1, dauer: 12, wo: 'wesen', schirm: 0.3 }, { bild: 'pfeil', ruf: 'Brandpfeile! Schlag sie herunter', alle: 9, zahl: 4, schlaege: 1, dauer: 4.5, wo: 'flug', schlag: 0.05 }, { bild: 'ansturm', ruf: 'Sturmangriff! Halt sie auf', alle: 9, zahl: 1, schlaege: 7, dauer: 4.5, wo: 'wesen', schlag: 0.22 }, ...LIST_ANGRIFFE] },
];
export const ERSTE = GEGNER.filter((g) => !g.ort).length;
/** Die Wesen eines Orts, in der Reihenfolge, in der sie kommen. Alle Nummern gelten für die ganze Liste */
export const wesenVon = (ort: string): number[] => GEGNER.map((_, i) => i).filter((i) => GEGNER[i]!.ort === ort);
/** Ein Ziel auf der Karte, in Feldern; a: welcher Angriff, n: so viele Klicks fehlen noch */
export interface Ding { a: number; x: number; y: number; n: number; ab: number; bis: number }
/** burg: Leben der Burg; aus: die Burg ist gefallen; naechst: Sekunden bis zum nächsten Angriff, a: welcher dann kommt */
export interface Kampf { nr: number; tobt: boolean; leben: number; weg: number; burg: number; aus: boolean; dinge: Ding[]; naechst: number; a: number; /** Der Zweite Atem ist verbraucht */ glut?: boolean; /** Rabeas List in diesem Kampf und ihr Schild; prall: so viele Schläge kamen zurück; hand, bogen: Schaden bisher */ list?: List; schild?: { ab: number; bis: number } | null; prall?: number; hand?: number; bogen?: number }

// ---------- Rabeas Züge auf dem Festland ----------
export interface Zug { art: 'ueberfall' | 'schanze' | 'rabe'; p: number; bis: number; kraft: number; x: number; y: number }
export interface Rivalin { ab: number; zug: Zug | null; besetzt: { p: number; kraft: number } | null; schanzen: number[]; freund: boolean; abgewehrt: number; /** Was sie dir abgeschaut hat, und ihre List für den nächsten Kampf */ schau?: Schau; plan?: Plan; /** Ihr letzter Zug, damit sie nicht zweimal dasselbe versucht */ zuletzt?: Zug['art'] }
export const neueRivalin = (zeit: number): Rivalin => ({ ab: zeit + 150, zug: null, besetzt: null, schanzen: [], freund: false, abgewehrt: 0 });
export const ZUG_ZEIT = 40, SCHANZE = 0.6, FREUND = 1.5, DIEB = 0.12;
export const RABEA_SAGT: Record<Zug['art'] | 'pech' | 'sieg', string[]> = {
  ueberfall: ['„Diese Provinz stand so einsam herum.“', '„Ich hole mir nur zurück, was dem König gehört.“'],
  schanze: ['„Grabt tiefer! Sie kommen bestimmt hier entlang.“', '„Ein Graben mehr hat noch keiner Festung geschadet.“'],
  rabe: ['„Flieg, Korbinian! Und bring etwas Glänzendes mit.“', '„Mein Rabe hat sehr gute Augen für fremde Vorräte.“'],
  pech: ['„Ich wollte sowieso gerade gehen.“', '„Das zählt nicht, die Sonne hat geblendet!“', '„Wer hat denen denn das beigebracht?“'],
  sieg: ['„So macht man das.“', '„Schreib das auf, Korbinian!“', '„Und das war erst der Anfang.“'],
};
