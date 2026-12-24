// Gefährten: acht Leute, die man unterwegs trifft und die für immer bleiben. Jeder hilft dort, wo man ihn hinstellt
import { DEF, JAHR, WAREN, WNAME } from './daten.ts';
import type { Typ, Ware } from './daten.ts';
import type { Antwort, Haus, Spiel, Stand } from './regeln.ts';

/** gib: Waren schenken, mindestens n oder was in sek Sekunden entsteht. dienst: Sekunden an einem Arbeitsplatz. aus: Ausbaustufen insgesamt */
export type Wunsch = { a: 'gib'; w: readonly Ware[]; n: number; sek: number } | { a: 'hand' | 'hirsch' | 'fahrt' | 'auftrag' | 'dienst' | 'aus'; n: number };
export interface Kapitel { titel: string; bitte: string; wunsch: Wunsch; text: string }
export interface Gefaehrte {
  id: string; name: string; beruf: string; /** Haut, Haar, Kleid, Hut, Hutfarbe, dazu b: Bart, l: lange Haare, c: Brille */ sieht: readonly [string, string, string, '' | 'tuch' | 'kappe' | 'krempe' | 'kapuze' | 'schiffer' | 'feder' | 'haube', string, string];
  gern: readonly Typ[]; heim: '' | 'burg' | 'schiff'; ortText: string; hallo: string; wunsch: Wunsch; dank: string; kapitel: readonly [Kapitel, Kapitel, Kapitel]; gabe: string; gabeText: string;
  /** Der Anlass, zu dem sie oder er auftaucht */ wann: (s: Spiel) => boolean;
}
const war = (s: Spiel, id: string): boolean => s.z.insel === id || s.z.reich.includes(id);
export const uhrzeit = (z: Stand): number => z.dauer + z.zeit;
export const GEFAEHRTEN: readonly Gefaehrte[] = [
  { id: 'alwin', name: 'Alwin', beruf: 'Waldläufer', sieht: ['#d89c6c', '#6a4a2a', '#4f7a3a', 'kapuze', '#3a5a2e', 'b'], gern: ['holzfaeller', 'saegewerk'], heim: '', ortText: 'Am liebsten arbeitet er beim Holzfäller oder im Sägewerk.',
    wann: (s) => uhrzeit(s.z) > 1500 && uhrzeit(s.z) > JAHR && !s.winter(), hallo: 'Der Winter war lang, und mein Dach ist dahin. Hast du etwas Holz für mich?', wunsch: { a: 'gib', w: ['holz'], n: 60, sek: 30 }, dank: 'Danke! Hier riecht es nach Harz und Suppe. Ich bleibe.',
    kapitel: [
      { titel: 'Die alte Fährte', bitte: 'Sammle 40-mal von Hand, damit ich sehe, wie du mit dem Wald umgehst.', wunsch: { a: 'hand', n: 40 }, text: 'Alwin nickt zufrieden. „Du nimmst nur, was nachwächst. Mein Großvater hat es auch so gemacht. Er kannte jeden Baum beim Namen.“' },
      { titel: 'Spuren im Moos', bitte: 'Fange zwei goldene Hirsche, dann zeige ich dir ihre Wege.', wunsch: { a: 'hirsch', n: 2 }, text: 'Alwin kniet im Moos und zeigt auf einen goldenen Abdruck. „Als Kind bin ich so einem Hirsch gefolgt und habe mich verlaufen. Er hat gewartet, bis ich wieder heimfand.“' },
      { titel: 'Der Baum mit dem Namen', bitte: 'Lass mich fünf Minuten in Ruhe arbeiten, ich schnitze etwas.', wunsch: { a: 'dienst', n: 300 }, text: 'In der ältesten Eiche steht jetzt dein Name, gleich neben dem seines Großvaters. „So findest du immer heim“, sagt Alwin. Am Abend äsen die Hirsche dicht am Dorf.' }],
    gabe: 'Goldene Fährte', gabeText: 'Goldene Hirsche bleiben doppelt so lange stehen.' },
  { id: 'brida', name: 'Brida', beruf: 'Baumeisterin', sieht: ['#e0a878', '#a5442c', '#b8703a', 'tuch', '#e8c04a', 'l'], gern: ['steinbruch', 'ziegelei', 'saegewerk'], heim: '', ortText: 'Am liebsten arbeitet sie im Steinbruch, in der Ziegelei oder im Sägewerk.',
    wann: (s) => uhrzeit(s.z) > 2700 && ((s.z.zaehl.raub ?? 0) > 0 || s.z.reich.length > 0), hallo: 'Du hast den Räubern Beine gemacht? Dann sind meine Pläne hier sicher. Mir fehlt nur Stein für ein Fundament.', wunsch: { a: 'gib', w: ['stein'], n: 80, sek: 40 }, dank: 'Gerade gemauert ist halb gewonnen. Ich packe gleich mit an!',
    kapitel: [
      { titel: 'Das schiefe Haus', bitte: 'Baue deine Häuser um 30 Stufen aus, ich sehe zu und lerne.', wunsch: { a: 'aus', n: 30 }, text: 'Brida lacht. „Mein erstes Haus war so schief, dass die Suppe aus dem Teller lief. Meine Mutter hat trotzdem darin gewohnt. Mit einem Keil unter dem Tisch.“' },
      { titel: 'Ein Plan aus Papier', bitte: 'Schenk mir Bretter für ein Modell.', wunsch: { a: 'gib', w: ['brett', 'holz'], n: 100, sek: 60 }, text: 'Auf dem Tisch steht deine Burg, so klein wie ein Brot. Sogar die Fahne weht. „Die Räuber haben mein erstes Modell verbrannt“, sagt Brida. „Dieses hier wird größer.“' },
      { titel: 'Der letzte Stein', bitte: 'Baue deine Häuser noch einmal um 120 Stufen aus.', wunsch: { a: 'aus', n: 120 }, text: 'Brida setzt einen Stein in die Burgmauer und schreibt nichts darauf. „Gute Mauern brauchen keinen Namen“, sagt sie. Dann wischt sie sich schnell über die Augen. „Nur Staub.“' }],
    gabe: 'Kluge Pläne', gabeText: 'Der Ausbau der Burg kostet ein Viertel weniger.' },
  { id: 'hinnerk', name: 'Hinnerk', beruf: 'Alter Fischer', sieht: ['#d08a60', '#e8e2d8', '#2f5a8a', 'schiffer', '#24405f', 'b'], gern: ['fischer'], heim: 'schiff', ortText: 'Am liebsten ist er auf dem Schiff. Beim Fischer gefällt es ihm auch.',
    wann: (s) => (s.z.zaehl.fahrt ?? 0) > 0, hallo: 'Ich habe dein Schiff heimkommen sehen. Früher war ich selbst da draußen. Hast du ein Brot für einen alten Mann?', wunsch: { a: 'gib', w: ['brot', 'holz'], n: 100, sek: 40 }, dank: 'Das schmeckt nach Zuhause. Sag, brauchst du noch einen Steuermann?',
    kapitel: [
      { titel: 'Salz im Bart', bitte: 'Lass drei Schiffe heimkehren, ich halte so lange Ausschau.', wunsch: { a: 'fahrt', n: 3 }, text: 'Hinnerk sitzt am Wasser und zählt die Segel. „Fünfzig Jahre bin ich gefahren, und immer hat jemand am Ufer gewartet. Jetzt bin ich einmal dran.“' },
      { titel: 'Das Lied der Möwen', bitte: 'Schenk mir etwas Holz, mein altes Boot hat ein Loch.', wunsch: { a: 'gib', w: ['brett', 'holz'], n: 200, sek: 60 }, text: 'Das Boot schwimmt wieder. Hinnerk hat es nach seiner Frau benannt: Die gute Grete. „Sie konnte lauter pfeifen als jeder Sturm“, sagt er und pfeift leise vor sich hin.' },
      { titel: 'Der stille Grund', bitte: 'Lass noch sechs Schiffe heimkehren, dann verrate ich dir etwas.', wunsch: { a: 'fahrt', n: 6 }, text: 'Hinnerk malt ein Kreuz auf deine Seekarte. „Da gibt es Fisch, so viel du willst. Ich habe es nie jemandem gezeigt.“ Er zwinkert. „Nur Grete. Und die konnte schweigen wie ein Hecht.“' }],
    gabe: 'Der stille Grund', gabeText: 'Der Proviant für deine Schiffe kostet nur noch die Hälfte.' },
  { id: 'mechthild', name: 'Mechthild', beruf: 'Kräuterkundige', sieht: ['#c08458', '#4a3428', '#7a5a9a', 'haube', '#ffffff', 'lc'], gern: ['hof', 'backhaus'], heim: '', ortText: 'Am liebsten arbeitet sie auf dem Hof oder im Backhaus.',
    wann: (s) => war(s, 'moor'), hallo: 'Vorsicht, nicht auf das Kraut treten! Das hilft gegen Husten. Teilst du dein Brot mit mir?', wunsch: { a: 'gib', w: ['brot', 'holz'], n: 200, sek: 45 }, dank: 'Lieb von dir. Dafür bekommst du Tee. Er schmeckt scheußlich und hilft immer.',
    kapitel: [
      { titel: 'Bitterer Tee', bitte: 'Sammle 60-mal von Hand, zwischen den Wurzeln wächst mein Kraut.', wunsch: { a: 'hand', n: 60 }, text: 'Mechthild sortiert Blätter nach Geruch. „Im Moor habe ich gelernt, still zu sein. Dann hört man, was wächst.“ Sie hält dir eine Tasse hin. Du trinkst tapfer.' },
      { titel: 'Das blaue Licht', bitte: 'Lass mich fünf Minuten in Ruhe arbeiten, der Sud muss ziehen.', wunsch: { a: 'dienst', n: 300 }, text: '„Einmal ging im Nebel ein blaues Licht vor mir her“, erzählt sie. „Alle sagten, folge ihm nicht. Ich bin ihm gefolgt. Es führte mich zu einem kranken Kind.“' },
      { titel: 'Garten für alle', bitte: 'Baue deine Häuser um 150 Stufen aus, dann wird Platz für Beete.', wunsch: { a: 'aus', n: 150 }, text: 'Zwischen den Häusern blühen jetzt kleine Beete, und jeder darf pflücken. Das Kind von damals hat ihr geschrieben. Es ist heute selbst Heilerin.' }],
    gabe: 'Grüner Daumen', gabeText: 'Bäume, Felsen und Büsche erholen sich doppelt so schnell.' },
  { id: 'jorinde', name: 'Jorinde', beruf: 'Kartenzeichnerin', sieht: ['#8a5638', '#2f2430', '#c98a3c', 'feder', '#3a6a8a', 'l'], gern: ['markt', 'weberei'], heim: '', ortText: 'Am liebsten arbeitet sie auf dem Markt oder in der Weberei.',
    wann: (s) => war(s, 'duenen'), hallo: 'Die Goldenen Dünen wandern jede Nacht! Meine Karte stimmt schon wieder nicht. Mit etwas Geld könnte ich neues Papier kaufen.', wunsch: { a: 'gib', w: ['muenze', 'holz'], n: 200, sek: 45 }, dank: 'Wunderbar! Auf meiner Karte bekommt dein Dorf den schönsten Platz.',
    kapitel: [
      { titel: 'Der weiße Fleck', bitte: 'Erfülle vier Aufträge, dann höre ich, was die Händler erzählen.', wunsch: { a: 'auftrag', n: 4 }, text: 'Jorinde tippt auf eine leere Stelle. „Hier wusste niemand etwas. Also bin ich hingegangen. Es war nur ein Hügel. Aber es war mein Hügel.“' },
      { titel: 'Tinte und Regen', bitte: 'Schenk mir Bretter für einen trockenen Kartenschrank.', wunsch: { a: 'gib', w: ['brett', 'holz'], n: 300, sek: 90 }, text: '„Einmal hat der Regen alle meine Karten verwischt“, sagt sie. „Ich habe geweint. Dann habe ich gesehen, wie schön die Farben ineinander liefen.“ Das Bild hängt nun am Markt.' },
      { titel: 'Die ganze Welt', bitte: 'Erfülle noch acht Aufträge, dann ist die große Karte fertig.', wunsch: { a: 'auftrag', n: 8 }, text: 'Die große Karte füllt eine ganze Wand. Ganz unten steht klein: Für alle, die sich verlaufen. In der Mitte ist kein Schloss, sondern euer Dorf.' }],
    gabe: 'Genaue Grenzen', gabeText: 'Neues Land kostet ein Zehntel weniger.' },
  { id: 'eira', name: 'Eira', beruf: 'Köhlerin aus dem Norden', sieht: ['#f0c8a4', '#e8dcb8', '#5a7a9a', 'kapuze', '#c8d8e4', 'l'], gern: ['kohlemine', 'koehler', 'schmelze'], heim: '', ortText: 'Am liebsten arbeitet sie in der Kohlenmine, beim Köhler oder in der Schmelze.',
    wann: (s) => war(s, 'nord'), hallo: 'Am Nordkap friert man, bis man lacht. Setz dich ans Feuer! Nur mein Holz geht bald zu Ende.', wunsch: { a: 'gib', w: ['holz'], n: 300, sek: 60 }, dank: 'Jetzt brennt es bis zum Morgen. Wer Feuer teilt, gehört zusammen.',
    kapitel: [
      { titel: 'Glut unter Asche', bitte: 'Lass mich sechs Minuten in Ruhe arbeiten, die Glut darf nicht ausgehen.', wunsch: { a: 'dienst', n: 360 }, text: 'Eira pustet sanft in die Asche, und es glimmt wieder. „Diese Glut ist älter als ich. Meine Familie trägt sie von Ort zu Ort. Sie war noch nie aus.“' },
      { titel: 'Nordlicht', bitte: 'Schenk mir Brot für die lange Nacht.', wunsch: { a: 'gib', w: ['brot', 'holz'], n: 400, sek: 90 }, text: 'Ihr sitzt draußen und schaut in den grünen Himmel. „Mein Bruder sagt, das sind alte Köhler, die oben weiterheizen“, sagt Eira. „Ich glaube, er hat recht.“' },
      { titel: 'Ein neuer Herd', bitte: 'Baue deine Häuser um 200 Stufen aus, dann hat jede Stube einen Herd.', wunsch: { a: 'aus', n: 200 }, text: 'Eira trägt die Glut von Haus zu Haus. Nun brennt in jeder Stube ein Stück vom alten Feuer. „Jetzt muss ich nicht mehr weiterziehen“, sagt sie leise.' }],
    gabe: 'Warme Stuben', gabeText: 'Im Winter arbeiten alle fünf Prozent schneller.' },
  { id: 'ingrun', name: 'Ingrun', beruf: 'Schmiedin', sieht: ['#b87a50', '#2f2430', '#7a3a34', 'tuch', '#d8483a', ''], gern: ['schmelze', 'stahlwerk', 'erzmine'], heim: '', ortText: 'Am liebsten arbeitet sie in der Schmelze, im Stahlwerk oder in der Erzmine.',
    wann: (s) => war(s, 'feuer'), hallo: 'Der Feuerberg ist die beste Esse der Welt! Leider hat er meine Werkstatt verschluckt. Hilfst du mir mit Stein aus?', wunsch: { a: 'gib', w: ['stein', 'holz'], n: 400, sek: 60 }, dank: 'Starke Sache! Mein Amboss zieht bei dir ein. Halt dir die Ohren zu.',
    kapitel: [
      { titel: 'Der krumme Nagel', bitte: 'Lass mich sechs Minuten in Ruhe arbeiten, der Amboss muss warm werden.', wunsch: { a: 'dienst', n: 360 }, text: 'Ingrun trägt einen krummen Nagel um den Hals. „Mein erster. Mein Lehrmeister wollte ihn wegwerfen. Da habe ich ihn schnell eingesteckt.“' },
      { titel: 'Hammer und Lied', bitte: 'Fange drei goldene Hirsche, ich brauche etwas Glanz für den Griff.', wunsch: { a: 'hirsch', n: 3 }, text: 'Beim Schmieden singt Ingrun, laut und ziemlich falsch. „So höre ich, ob das Eisen passt“, sagt sie. Inzwischen summt das ganze Dorf mit.' },
      { titel: 'Ein Hammer für dich', bitte: 'Baue deine Häuser um 250 Stufen aus, dann ist mein Meisterstück fertig.', wunsch: { a: 'aus', n: 250 }, text: 'Sie legt dir einen Hammer in die Hand. Im Griff steckt der krumme Nagel. „Er hat mir Glück gebracht. Jetzt soll er auf dich aufpassen.“' }],
    gabe: 'Ingruns Hammer', gabeText: 'Deine Schläge im Kampf sind ein Zehntel stärker.' },
  { id: 'lorenz', name: 'Lorenz', beruf: 'Torwächter vom Festland', sieht: ['#e0a878', '#8a8078', '#4a5a7a', 'kappe', '#8a3a4a', 'b'], gern: ['kaserne'], heim: 'burg', ortText: 'Am liebsten ist er in der Burg. In der Kaserne gefällt es ihm auch.',
    wann: (s) => !!s.z.feld || s.z.weltreich > 0, hallo: 'Dreißig Jahre habe ich ein Tor bewacht, durch das niemand kam. Und dann kamst du! Hast du etwas Brot für unterwegs?', wunsch: { a: 'gib', w: ['brot', 'holz'], n: 500, sek: 60 }, dank: 'Ein Tor, das offen steht, bewache ich viel lieber.',
    kapitel: [
      { titel: 'Der große Schlüssel', bitte: 'Lass mich fünf Minuten in Ruhe Wache stehen.', wunsch: { a: 'dienst', n: 300 }, text: 'Lorenz zeigt dir einen Schlüssel, so lang wie sein Arm. „Er hat nie gepasst“, gibt er zu. „Aber das wusste nur ich. Und jetzt du.“' },
      { titel: 'Post für niemanden', bitte: 'Erfülle fünf Aufträge, vielleicht ist ein Brief für mich dabei.', wunsch: { a: 'auftrag', n: 5 }, text: 'Es war wirklich ein Brief dabei! Seine Schwester lebt und backt immer noch den besten Kuchen. Lorenz liest ihn dreimal vor, jedes Mal etwas lauter.' },
      { titel: 'Das offene Tor', bitte: 'Baue deine Häuser um 150 Stufen aus, dann hat meine Schwester es hier schön.', wunsch: { a: 'aus', n: 150 }, text: 'Seine Schwester steht im Burghof, mit einem Kuchen und roten Wangen. Lorenz schließt das Tor auf und wirft den Schlüssel in den Brunnen. „Den brauchen wir nicht mehr.“' }],
    gabe: 'Wache am Tor', gabeText: 'Die Burg hält ein Fünftel mehr aus.' },
];
export const gefaehrteVon = (id: string): Gefaehrte | undefined => GEFAEHRTEN.find((q) => q.id === id);

/** n: so viel ist verlangt, hat: schon geschenkt oder abgeleistet, von: Zählerstand am Anfang. w fehlt außer beim Schenken */
export interface Bitte { w?: Ware; n: number; hat: number; von: number; lauf: number }
/** kap: gelesene Kapitel. ort: leer, 'burg', 'schiff' oder die Nummer des Hauses. selbst: der Spieler hat den Platz gewählt. ab: vorher kommt keine neue Bitte */
export interface Freund { id: string; kap: number; ort: string; selbst: boolean; bitte: Bitte | null; ab: number }
export interface Freunde { da: Freund[]; neu: { id: string; bitte: Bitte } | null; ab: number }
export const neueFreunde = (): Freunde => ({ da: [], neu: null, ab: 0 });
const PAUSE_NEU = 300, PAUSE_KAPITEL = 480, HAUS = [0.1, 0.125, 0.15, 0.2], BURG = [0.01, 0.0125, 0.015, 0.02], SCHIFF = [0.03, 0.04, 0.05, 0.07];

// ---------- Bitten ----------
const zaehler = (s: Spiel, a: Wunsch['a']): number => (a === 'aus' ? Object.values(s.z.meister).reduce((n, v) => n + v, 0) : a === 'gib' || a === 'dienst' ? 0 : s.z.zaehl[a] ?? 0);
const rund = (n: number): number => { const k = 10 ** Math.max(0, Math.floor(Math.log10(n)) - 1); return Math.ceil(n / k) * k; };
/** Stellt eine Bitte, die sich hier auch erfüllen lässt. Geht das noch nicht, kommt null */
function stelle(s: Spiel, w: Wunsch): Bitte | null {
  const b = { n: w.n, hat: 0, von: zaehler(s, w.a), lauf: s.z.lauf }; if (w.a !== 'gib') return b;
  const was = w.w.find((q) => s.brutto(q) > 0); return was ? { ...b, w: was, n: rund(Math.max(w.n, s.brutto(was) * w.sek)) } : null;
}
export const kapitelVon = (f: Freund): Kapitel | undefined => gefaehrteVon(f.id)?.kapitel[f.kap];
export const wunschVon = (s: Spiel, id: string): { w: Wunsch; b: Bitte } | null => { const q = gefaehrteVon(id), n = s.z.freunde.neu; if (!q) return null; if (n?.id === id) return { w: q.wunsch, b: n.bitte }; const f = s.z.freunde.da.find((g) => g.id === id), w = q.kapitel[f?.kap ?? 3]?.wunsch; return f?.bitte && w ? { w, b: f.bitte } : null; };
const hat = (s: Spiel, w: Wunsch, b: Bitte): number => (w.a === 'gib' || w.a === 'dienst' ? b.hat : zaehler(s, w.a) - b.von);
/** Wie weit ist die Bitte? 0..1, beim Schenken zählt, was schon im Lager liegt */
export function wunschWeit(s: Spiel, id: string): number { const q = wunschVon(s, id); return q ? Math.max(0, Math.min(1, (hat(s, q.w, q.b) + (q.b.w ? s.z.w[q.b.w] : 0)) / q.b.n)) : 0; }
export const wunschStand = (s: Spiel, id: string): [number, number] => { const q = wunschVon(s, id); return q ? [Math.max(0, Math.min(q.b.n, Math.floor(hat(s, q.w, q.b)))), q.b.n] : [0, 0]; };
/** So viele Bitten sind gerade erfüllbar */
export const freundZahl = (s: Spiel): number => [...(s.z.freunde.neu ? [s.z.freunde.neu] : []), ...s.z.freunde.da].filter((f) => f.bitte && wunschWeit(s, f.id) >= 1).length;
/** Erfüllt die Bitte. Reicht die Ware noch nicht, nimmt sie eine Anzahlung: so ist jede Bitte zu schaffen, auch wenn die Ware ständig gebraucht wird */
export function erhoere(s: Spiel, id: string): Antwort {
  const q = wunschVon(s, id), v = s.z.freunde; if (!q) return 'Gerade gibt es keine Bitte'; const { w, b } = q;
  if (b.w) { const rest = b.n - b.hat, lager = s.z.w[b.w], m = lager >= rest ? rest : Math.floor(lager / 2); if (m < 1) return `Dir fehlt ${WNAME[b.w]}`; s.z.w[b.w] -= m; b.hat += m; }
  if (hat(s, w, b) < b.n) return b.w ? null : 'Das ist noch nicht geschafft';
  const uhr = uhrzeit(s.z);
  if (v.neu?.id === id) { v.neu = null; v.ab = uhr + PAUSE_NEU; v.da.push({ id, kap: 0, ort: '', selbst: false, bitte: null, ab: uhr + PAUSE_KAPITEL / 2 }); setzeVonSelbst(s); s.ereignis('freundneu', { text: id }); return null; }
  const f = v.da.find((g) => g.id === id)!; f.kap++; f.bitte = null; f.ab = uhr + PAUSE_KAPITEL; s.ordne(); s.ereignis('freundkapitel', { text: id }); return null;
}
/** Läuft einmal je Sekunde */
export function freundeZeit(s: Spiel): void {
  const z = s.z, v = z.freunde, uhr = uhrzeit(z);
  if (v.neu) { const b = v.neu.bitte, alt = b.w && (b.lauf !== z.lauf || !s.brutto(b.w)); if (alt) { const n = stelle(s, gefaehrteVon(v.neu.id)!.wunsch); if (n) v.neu.bitte = n; } }
  else if (uhr >= v.ab && z.haeuser.length > 2 && !z.gast && !z.fall && !z.unheil && !z.kampf) { const q = GEFAEHRTEN.find((g) => !v.da.some((f) => f.id === g.id) && g.wann(s)), b = q && stelle(s, q.wunsch); if (q && b) { v.neu = { id: q.id, bitte: b }; s.ereignis('freundda', { text: `${q.name} wartet im Burghof auf dich` }); } }
  for (const f of v.da) {
    const w = kapitelVon(f)?.wunsch; if (!w) continue; if (f.bitte?.w && (f.bitte.lauf !== z.lauf || !s.brutto(f.bitte.w))) f.bitte = null;
    if (!f.bitte) { if (uhr >= f.ab && z.haeuser.length > 2) f.bitte = stelle(s, w); } else if (w.a === 'dienst' && f.ort) f.bitte.hat++;
  }
  if (v.da.some((f) => !f.ort) || (v.da.length && Math.floor(z.zeit) % 60 === 0)) setzeVonSelbst(s);
}

// ---------- Arbeitsplätze ----------
/** Helfen kann man nur, wo etwas entsteht */
export const kannHelfen = (h: Haus): boolean => !!DEF[h.typ].raus;
export const freundIn = (s: Spiel, ort: string): Freund | undefined => s.z.freunde.da.find((f) => f.ort === ort);
export const magOrt = (s: Spiel, id: string, ort: string): boolean => { const q = gefaehrteVon(id); if (!q || !ort) return false; if (ort === 'burg' || ort === 'schiff') return q.heim === ort; const h = s.z.haeuser.find((g) => g.id === +ort); return !!h && q.gern.includes(h.typ); };
/** Um wie viel er an diesem Ort hilft, als Anteil. Am Lieblingsort doppelt */
export const hilfe = (s: Spiel, f: Freund, ort = f.ort): number => (!ort ? 0 : (ort === 'burg' ? BURG : ort === 'schiff' ? SCHIFF : HAUS)[f.kap]! * (magOrt(s, f.id, ort) ? 2 : 1));
/** Wer schon dort war, sucht sich von selbst einen neuen Platz */
export function weiseZu(s: Spiel, id: string, ort: string): Antwort {
  const f = s.z.freunde.da.find((g) => g.id === id); if (!f) return 'Den kennst du noch nicht'; if (ort === 'schiff' && !s.hafenOffen()) return 'Dafür brauchst du erst einen Hafen';
  if (ort !== 'burg' && ort !== 'schiff') { const h = s.z.haeuser.find((g) => g.id === +ort); if (!h || !kannHelfen(h)) return 'Hier gibt es nichts zu helfen'; }
  const alt = freundIn(s, ort); if (alt && alt !== f) { alt.ort = ''; alt.selbst = false; } f.ort = ort; f.selbst = true; setzeVonSelbst(s); s.ordne(); return null;
}
/** Alle ohne festen Platz gehen ins beste passende Haus. Den Platz, den der Spieler gewählt hat, verlässt niemand */
function setzeVonSelbst(s: Spiel): void {
  const v = s.z.freunde; let neu = false; for (const f of v.da) if (f.ort && f.ort !== 'burg' && f.ort !== 'schiff' && !s.z.haeuser.some((h) => h.id === +f.ort)) { f.ort = ''; f.selbst = false; neu = true; }
  for (const f of v.da) {
    if (f.selbst && f.ort) continue; const q = gefaehrteVon(f.id)!, frei = (o: string): boolean => !v.da.some((g) => g !== f && g.ort === o); let best = '';
    if (q.heim && frei(q.heim) && (q.heim === 'burg' || s.hafenOffen())) best = q.heim; else { let k = 0; for (const h of s.z.haeuser) { if (!kannHelfen(h) || !frei(String(h.id))) continue; const w = h.st * (q.gern.includes(h.typ) ? 1e6 : 1) + (f.ort === String(h.id) ? 0.5 : 0); if (w > k) { k = w; best = String(h.id); } } }
    if (best !== f.ort) { f.ort = best; neu = true; }
  }
  if (neu) s.ordne();
}
/** Nach dem Neuanfang: Häuser gibt es noch keine, Burg und Schiff bleiben */
export const freundeZiehenUm = (v: Freunde): Freunde => { for (const f of v.da) if (f.ort !== 'burg' && f.ort !== 'schiff') { f.ort = ''; f.selbst = false; } return v; };

// ---------- Wirkung ----------
export const hausHilfe = (s: Spiel, h: Haus): number => { const f = s.z.freunde.da.length ? freundIn(s, String(h.id)) : undefined; return f ? 1 + hilfe(s, f) : 1; };
export const burgHilfe = (s: Spiel): number => { const f = freundIn(s, 'burg'); return f ? 1 + hilfe(s, f) : 1; };
export const schiffHilfe = (s: Spiel): number => { const f = freundIn(s, 'schiff'); return f ? 1 - hilfe(s, f) : 1; };
/** Das Besondere nach dem dritten Kapitel gilt überall und für immer */
export const gabeVonFreund = (z: Stand, id: string): boolean => z.freunde.da.some((f) => f.id === id && f.kap >= 3);

/** Bringt fremde oder alte Spielstände in Ordnung */
export function heileFreunde(q: unknown, z: Stand): Freunde {
  const v = neueFreunde(), a = q as Partial<Freunde> | null; if (!a || typeof a !== 'object') return v; const zahl = (n: unknown, sonst = 0): number => (typeof n === 'number' && Number.isFinite(n) ? n : sonst), uhr = uhrzeit(z);
  const bitte = (b: unknown, w?: Wunsch): Bitte | null => { const c = b as Bitte | null; if (!c || typeof c !== 'object' || !w || !(zahl(c.n) > 0) || (w.a === 'gib') !== !!c.w || (c.w && !WAREN.includes(c.w))) return null; return { ...(c.w ? { w: c.w } : {}), n: c.n, hat: zahl(c.hat), von: zahl(c.von), lauf: zahl(c.lauf) }; };
  for (const f of Array.isArray(a.da) ? a.da : []) { const g = f && gefaehrteVon(f.id); if (!g || v.da.some((o) => o.id === g.id)) continue; const kap = Math.max(0, Math.min(3, Math.floor(zahl(f.kap)))), ort = f.ort === 'burg' || f.ort === 'schiff' || z.haeuser.some((h) => String(h.id) === f.ort && kannHelfen(h)) ? f.ort : ''; v.da.push({ id: g.id, kap, ort: v.da.some((o) => o.ort === ort) ? '' : ort, selbst: !!f.selbst && !!ort, bitte: bitte(f.bitte, g.kapitel[kap]?.wunsch), ab: Math.min(zahl(f.ab), uhr + PAUSE_KAPITEL) }); }
  const g = a.neu && gefaehrteVon(a.neu.id), b = g && bitte(a.neu!.bitte, g.wunsch); if (g && b && !v.da.some((o) => o.id === g.id)) v.neu = { id: g.id, bitte: b }; v.ab = Math.min(zahl(a.ab), uhr + PAUSE_NEU); return v;
}
