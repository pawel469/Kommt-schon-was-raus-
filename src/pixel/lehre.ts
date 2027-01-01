// Die erste Insel ist die Lehrzeit: Marthe erklärt jeden Schritt, und mit jedem Ziel arbeiten die Leute schneller
import { gabeDa } from './volksgabe.ts';
import type { Bedingung } from './daten.ts';
import type { Spiel } from './regeln.ts';
import { opt } from './optionen.ts';

/** So viele Ziele lang dauert die Lehrzeit: bis zum Grundstein des Grenzmals */
export const LEHRZIELE = 21;
/** Zu Beginn schaffen ungelernte Leute nur einen Bruchteil, mit jedem Ziel etwas mehr */
export const LEHRTEMPO = 0.22;
export const LEHRGELD = 3; // so viel teurer ist am Anfang alles
export const lehrgeld = (ziel: number): number => Math.max(1, LEHRGELD - ((LEHRGELD - 1) * Math.max(0, ziel - 5)) / 9);
export const lehrtempo = (ziel: number): number => (ziel >= LEHRZIELE ? 1 : LEHRTEMPO + (1 - LEHRTEMPO) * (ziel / LEHRZIELE));
export const KAPITEL: { name: string; ab: number }[] = [{ name: 'Die ersten Hütten', ab: 0 }, { name: 'Wachsen', ab: 4 }, { name: 'Satt werden', ab: 7 }, { name: 'Klug planen', ab: 10 }, { name: 'In den Berg', ab: 17 }, { name: 'Der Grundstein', ab: 20 }];
export const kapitel = (ziel: number): number => { let k = 0; KAPITEL.forEach((q, i) => { if (ziel >= q.ab) k = i; }); return k; };
/** Was Marthe zu jedem Ziel sagt: erst das Warum, dann das Wie */
export const LEHREN: string[] = [
  'Schön, dass du da bist! Ich bin Marthe. Alles fängt mit Holz an. Klick auf einen Baum oder halt ihn einfach gedrückt.',
  'Selbst hacken macht müde. Ein Holzfäller arbeitet allein weiter. Noch ist er ungeübt, aber jedes Ziel steigert das Tempo aller Leute. Je mehr Bäume um ihn stehen, desto mehr schafft er.',
  'Fast jedes Haus braucht auch Stein. Ein Steinbruch gehört dicht an die Felsen. Bis er steht, kannst du auf Felsen klicken.',
  'Jedes Gebäude braucht Leute, und die brauchen ein Dach. Ist keiner mehr frei, hilft immer ein Wohnhaus.',
  'Aufwerten ist oft besser als neu bauen: Jede Stufe bringt mehr und braucht keine neuen Leute. Klick dazu ein Haus an.',
  'Es wird eng! Geh an den Rand deines Landes, dann siehst du den Preis. Die Fahne unten links zeigt alle Preise. Zeichen zeigen, wo etwas Besonderes liegt.',
  'Kluge Köpfe sparen Arbeit. Unter „Wissen“ wirkt jede Idee auf alle Häuser einer Art, solange du auf dieser Insel bist.',
  'Jetzt wird für später gesorgt: Ein Bauernhof baut Korn an. Er mag freie Wiese um sich, also stell ihn nicht mitten ins Dorf.',
  'Korn allein macht nicht satt. Das Backhaus braucht Korn und macht Nahrung daraus. Satte Leute arbeiten schneller, überall.',
  'Alle warten auf Stein. Ein zweiter Steinbruch kostet nur Holz und bringt fast doppelt so viel. Stell ihn auch dicht an die Felsen.',
  'Aus Holz werden Bretter. Achte auf die Leiste oben: Steht dort etwas rot, wird mehr verbraucht, als nachkommt.',
  'Mehr Land heißt mehr gute Plätze. Jedes Stück kostet mehr als das vorige, also schau, was darauf liegt.',
  'Träger bringen Waren von Haus zu Haus. Stell sie mitten zwischen möglichst viele Gebäude, dann werden alle ringsum schneller.',
  'Bretter braucht bald jeder. Fehlt eine Ware ständig, bau das Haus, das sie herstellt, ein zweites Mal.',
  'Ein Markt verkauft Bretter und Nahrung für Münzen. Damit bezahlst du bessere Ideen und größere Häuser.',
  'Merk dir die runden Stufen: Auf 10, 20, 30, 40 und 50 verdoppelt sich ein Haus. Spar lieber auf so eine Stufe hin.',
  'Such dir Land mit Bergen und Erz aus, das brauchst du gleich. Du musst nicht danebensitzen: Deine Leute arbeiten auch weiter, wenn das Spiel zu ist.',
  'Kohle gibt es nur im Berg. Hast du noch keinen, kauf Land mit grauem Fels. An dunklen Adern lohnt sich eine Mine am meisten.',
  'Gleich daneben das Erz. Minen brauchen zwei Leute, also denk an die Wohnhäuser.',
  'Die Schmelze macht aus Kohle und Erz Eisen. So hängt am Ende alles zusammen: Stockt eine Ware, stockt die ganze Kette.',
  'Dein großes Ziel ist das Grenzmal vor der Burg. Es hat fünf Abschnitte, und jeder macht alle Arbeit anderthalbmal so schnell. Du findest es unter „Grenze“.',
];
/** Kleine Schritte auf dem Weg zu Zielen, auf die man lange spart. Sie sind freiwillig und bringen keinen Lohn, darum ändern sie am Tempo nichts: Man sieht nur, dass es vorangeht. Der Schlüssel ist die Nummer des Ziels in ZIELE */
export interface Etappe { text: string; wenn: Bedingung }
export const ETAPPEN: Partial<Record<number, Etappe[]>> = {
  2: [{ text: 'Holzfäller auf Stufe 3 bringen', wenn: { a: 'hoch', t: 'holzfaeller', n: 3 } }, { text: '60 Stein aus den Felsen klopfen', wenn: { a: 'ware', w: 'stein', n: 60 } }],
  5: [{ text: 'Wohnhaus auf Stufe 3, dann zankt keiner ums Bett', wenn: { a: 'hoch', t: 'haus', n: 3 } }, { text: '80 Stein zurücklegen', wenn: { a: 'ware', w: 'stein', n: 80 } }],
  7: [{ text: 'Fünf Häuser, dann heißt es offiziell Dorf', wenn: { a: 'haeuser', n: 5 } }, { text: '100 Holz zurücklegen und nicht gleich verbauen', wenn: { a: 'ware', w: 'holz', n: 100 } }],
  8: [{ text: '60 Korn einlagern', wenn: { a: 'ware', w: 'korn', n: 60 } }, { text: 'Bauernhof auf Stufe 3, so ein Ofen ist verfressen', wenn: { a: 'hoch', t: 'hof', n: 3 } }, { text: '120 Korn einlagern, die Mäuse essen mit', wenn: { a: 'ware', w: 'korn', n: 120 } }],
  12: [{ text: 'Sägewerk auf Stufe 2 bringen', wenn: { a: 'hoch', t: 'saegewerk', n: 2 } }, { text: 'Backhaus auf Stufe 2, der Duft lockt Träger an', wenn: { a: 'hoch', t: 'backhaus', n: 2 } }],
  17: [{ text: '45 Bretter zurücklegen', wenn: { a: 'ware', w: 'brett', n: 45 } }, { text: '160 Stein zurücklegen, ein Stollen will Halt', wenn: { a: 'ware', w: 'stein', n: 160 } }],
  18: [{ text: '40 Kohle einlagern, danach Hände waschen', wenn: { a: 'ware', w: 'kohle', n: 40 } }, { text: '110 Bretter zurücklegen', wenn: { a: 'ware', w: 'brett', n: 110 } }],
  19: [{ text: 'Kohlemine auf Stufe 2 bringen', wenn: { a: 'hoch', t: 'kohlemine', n: 2 } }, { text: 'Erzmine auf Stufe 2 bringen', wenn: { a: 'hoch', t: 'erzmine', n: 2 } }, { text: 'Markt auf Stufe 2, die Schmelze kostet Münzen', wenn: { a: 'hoch', t: 'markt', n: 2 } }],
  20: [{ text: 'Platz für 32 Leute, so ein Stein ist schwer', wenn: { a: 'leute', n: 32 } }, { text: '200 Eisen einlagern', wenn: { a: 'ware', w: 'eisen', n: 200 } }, { text: '800 Münzen sparen', wenn: { a: 'ware', w: 'muenze', n: 800 } }],
};
/** Wer schon fremde Inseln kennt, braucht den Trost und die Sätze der ersten Inseln nicht mehr */
const neuling = (s: Spiel): boolean => !s.z.insel && !s.z.reich.length;
/** Zwischenrufe: Beim ersten Mal erklärt Marthe, was da gerade passiert. Jeder kommt nur einmal */
export const RUFE: { id: string; wenn: (s: Spiel) => boolean; text: string }[] = [
  { id: 'gegner', wenn: (s) => !!s.z.kampf && !s.z.kampf.tobt && neuling(s) && !s.z.wesen.length, text: 'Siehst du das da drüben? Solange es dort lauert, kommen wir nicht weiter. Es greift erst an, wenn du dich stellst. Beim ersten reicht es, kräftig draufzuklicken.' },
  { id: 'angriff', wenn: (s) => !!s.z.kampf?.dinge.length, text: 'Es greift an! Klick auf alles, was einen Ring hat, bevor der Ring sich zuzieht. Danach schlägst du weiter zu.' },
  { id: 'fremd', wenn: (s) => !!s.z.kampf && !s.z.kampf.tobt && !!s.z.insel && !s.z.feld, text: 'Auch hier wohnt etwas Großes. Jede Insel hat ihr eigenes Naturwesen, und jedes greift anders an. Lies oben, was es besonders gut kann.' },
  { id: 'rabea', wenn: (s) => !!s.z.feld?.rabea?.zug, text: 'Das ist Rabea, die Feldherrin des Nebelkönigs. Klick auf ihre Leute, bevor die Zeit um ist. Geübte Kasernen helfen dir dabei von allein.' },
  { id: 'verloren', wenn: (s) => (s.z.zaehl.verloren ?? 0) > 0 && !s.z.kampf?.aus && !s.z.mal && neuling(s), text: 'Kopf hoch! Die ersten Male verliert hier jeder. Was du am Erinnerungsbaum wachsen lässt, Klingen, Bogenschützen und Mauern, bleibt dir für immer. Nach jedem Lauf kommst du wieder hin.' },
  { id: 'gesell', wenn: (s) => (s.z.lauf > 1 || s.z.ziel >= LEHRZIELE) && neuling(s), text: 'Deine Lehrzeit ist um! Ab jetzt arbeiten alle mit voller Kraft, und du entscheidest selbst. Ich melde mich nur noch, wenn etwas Neues kommt.' },
  { id: 'voll', wenn: (s) => s.z.haeuser.length > 3 && s.leute() - s.arbeiter() < 1 && neuling(s), text: 'Alle haben zu tun, es ist niemand mehr frei. Bau ein Wohnhaus oder werte eins auf, dann ziehen neue Leute ein.' },
  { id: 'leer', wenn: (s) => s.z.ziel < 9 && Object.values(s.z.ernte).filter((e) => e[1] > s.z.zeit).length > 3, text: 'Was abgeerntet ist, wächst nach einer knappen halben Minute nach. Nimm so lange einfach das daneben.' },
  { id: 'winter', wenn: (s) => s.winter() && s.mild(), text: 'Winter! Dann ruhen Höfe und Fischer. Der erste ist noch mild. Leg für die nächsten einen Vorrat Nahrung an.' },
  { id: 'satt', wenn: (s) => s.satt && s.zahl('backhaus') > 0 && neuling(s), text: 'Alle sind satt, darum geht jetzt alles schneller von der Hand. Pass auf, dass die Nahrung nicht ausgeht.' },
  { id: 'hirsch', wenn: (s) => !!s.z.hirsch && neuling(s), text: 'Da läuft ein goldener Hirsch! Klick ihn an, bevor er weg ist. Er schenkt dir einen Korb voll Waren.' },
  { id: 'erfolg', wenn: (s) => s.z.erfolge.length > 0 && s.z.lauf === 1, text: 'Dein erster Erfolg! Jeder macht alles ein bisschen schneller, und zwar für immer.' },
  { id: 'segen', wenn: (s) => s.zahl('steinkreis') > 0, text: 'Am Steinkreis kannst du den Segen rufen, oben rechts oder mit der Leertaste. Eine Weile geht dann alles viel schneller.' },
  { id: 'gabe', wenn: (s) => gabeDa(s), text: 'Dieses Gebäude kann nur dein Volk! Es weckt eine Gabe. Ruf sie oben rechts oder mit der Taste G, alle vier Minuten geht das wieder.' },
  { id: 'unheil', wenn: (s) => !!s.z.unheil && neuling(s), text: 'Unheil! Auf der ersten Insel lässt es sich noch nicht aufhalten, aber wer richtig anpackt, mildert den Schaden. Oben steht, was hilft. Kein Haus geht je verloren. Echten Schutz gibt es später für Grenzsteine.' },
  { id: 'neu', wenn: (s) => s.z.lauf === 1 && s.ertrag() >= 5, text: 'Geht es nur noch zäh voran? Dann fang unter „Grenze“ neu an. Du lässt die Insel zurück, bekommst aber Grenzsteine für den Erinnerungsbaum, und was dort wächst, bleibt für immer. So wird jede Insel schneller als die letzte.' },
  { id: 'erbe', wenn: (s) => s.z.lauf > 1 && neuling(s), text: 'Eine frische Insel! Alles, was am Erinnerungsbaum gewachsen ist, wirkt schon. Du wirst sehen, wie flott es diesmal geht.' },
  { id: 'schutz', wenn: (s) => s.z.lauf > 1 && s.schutzDa() && !Object.keys(s.z.besiegt).length, text: 'Unter „Schutz“ rüstest du dich für immer gegen Unheil. Reicht die Stufe, kannst du es besiegen und wirst dafür belohnt.' },
  { id: 'hafen', wenn: (s) => s.hafenOffen() && !s.z.zaehl.fahrt, text: 'Der Hafen ist offen! Schick ein Schiff los, es fährt auch weiter, wenn das Spiel zu ist, und bringt Perlen heim.' },
  { id: 'reich', wenn: (s) => s.reichOffen() && neuling(s), text: 'Eine Seekarte! Unter „Reich“ liegen zehn fremde Inseln. Jede hat eigene Regeln und schenkt dir ein neues Gebäude.' },
  { id: 'kontor', wenn: (s) => s.kontorOffen() && !s.z.zaehl.auftrag, text: 'Im Kontor hängen Aufträge aus. Wer liefert, bekommt Siegel, und die kaufen dauerhafte Hilfen.' },
  { id: 'feld', wenn: (s) => !!s.z.feld, text: 'Hier kommt alles zusammen, was du gelernt hast. Auf der Feldzugkarte unter „Reich“ steht, welche Prüfung vor jeder Festung liegt.' },
];
/** Spricht Marthe? Der Spielstand und die Optionen müssen es wollen */
export const tippsAn = (s: Spiel): boolean => opt.tipps && s.z.lehre;
/** Welcher Zwischenruf ist gerade dran? */
export const ruf = (s: Spiel): (typeof RUFE)[number] | null => (tippsAn(s) ? RUFE.find((q) => !s.z.gelernt.includes(q.id) && q.wenn(s)) ?? null : null);
