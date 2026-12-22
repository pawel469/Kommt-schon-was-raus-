// Spielwerte: Waren, Berufe, Gebäude. Zeiten in Takten (10 Takte = 1 Sekunde bei einfachem Tempo).

export const WAREN = [
  'stamm', 'brett', 'stein', 'fisch', 'korn', 'mehl', 'brot', 'wasser', 'schwein', 'fleisch', 'bier',
  'kohle', 'eisenerz', 'golderz', 'eisen', 'gold',
  'axt', 'saege', 'picke', 'hammer', 'sense', 'angel', 'schaufel',
  'schwert', 'bogen',
] as const;
export type Ware = (typeof WAREN)[number];
export const WZAHL = WAREN.length;
export const W = Object.fromEntries(WAREN.map((n, i) => [n, i])) as Record<Ware, number>;

export const WARENNAME: Record<Ware, string> = {
  stamm: 'Stämme', brett: 'Bretter', stein: 'Steine', fisch: 'Fisch', korn: 'Korn', mehl: 'Mehl', brot: 'Brot',
  wasser: 'Wasser', schwein: 'Schweine', fleisch: 'Fleisch', bier: 'Bier', kohle: 'Kohle', eisenerz: 'Eisenerz',
  golderz: 'Golderz', eisen: 'Eisen', gold: 'Gold', axt: 'Äxte', saege: 'Sägen', picke: 'Spitzhacken',
  hammer: 'Hämmer', sense: 'Sensen', angel: 'Angeln', schaufel: 'Schaufeln', schwert: 'Schwerter', bogen: 'Bögen',
};
export const WERKZEUGE: Ware[] = ['axt', 'saege', 'picke', 'hammer', 'sense', 'angel', 'schaufel'];
export const NAHRUNG: Ware[] = ['fisch', 'brot', 'fleisch'];

export type Beruf =
  | 'traeger' | 'bauarbeiter' | 'geologe' | 'pionier' | 'kundschafter'
  | 'holzfaeller' | 'foerster' | 'saeger' | 'steinmetz' | 'fischer' | 'wasserholer' | 'bauer' | 'mueller'
  | 'baecker' | 'zuechter' | 'metzger' | 'brauer' | 'bergmann' | 'schmelzer' | 'schmied' | 'priester' | 'heiler' | 'haendler'
  | 'schwert' | 'bogen' | 'hauptmann';

export interface BerufDef { name: string; werkzeug?: Ware }
export const BERUFE: Record<Beruf, BerufDef> = {
  traeger: { name: 'Träger' },
  bauarbeiter: { name: 'Bauarbeiter', werkzeug: 'hammer' },
  geologe: { name: 'Geologe', werkzeug: 'hammer' },
  pionier: { name: 'Grenzgänger', werkzeug: 'schaufel' },
  kundschafter: { name: 'Kundschafter' },
  holzfaeller: { name: 'Holzfäller', werkzeug: 'axt' },
  foerster: { name: 'Förster' },
  saeger: { name: 'Säger', werkzeug: 'saege' },
  steinmetz: { name: 'Steinmetz', werkzeug: 'picke' },
  fischer: { name: 'Fischer', werkzeug: 'angel' },
  wasserholer: { name: 'Wasserholer' },
  bauer: { name: 'Bauer', werkzeug: 'sense' },
  mueller: { name: 'Müller' },
  baecker: { name: 'Bäcker' },
  zuechter: { name: 'Schweinehirt' },
  metzger: { name: 'Metzger', werkzeug: 'axt' },
  brauer: { name: 'Brauer' },
  bergmann: { name: 'Bergmann', werkzeug: 'picke' },
  schmelzer: { name: 'Schmelzer' },
  schmied: { name: 'Schmied', werkzeug: 'hammer' },
  priester: { name: 'Priester' },
  heiler: { name: 'Heilerin' },
  haendler: { name: 'Händler' },
  schwert: { name: 'Schwertkämpfer' },
  bogen: { name: 'Bogenschütze' },
  hauptmann: { name: 'Hauptmann' },
};
export const SOLDATEN: Beruf[] = ['schwert', 'bogen', 'hauptmann'];
/** Hier dürfen Waren eingelagert und wieder abgeholt werden */
export const istLager = (t: Typ): boolean => t === 'burg' || t === 'lager' || t === 'vogtei';
export const istSoldat = (b: Beruf): boolean => b === 'schwert' || b === 'bogen' || b === 'hauptmann';

export type Art =
  | 'burg' | 'turm' | 'sammeln' | 'werkstatt' | 'mine' | 'haus' | 'lager' | 'kaserne' | 'schrein' | 'heiler' | 'mal' | 'markt' | 'boote' | 'zier';
export type Sammelziel = 'baum' | 'pflanzen' | 'fels' | 'fisch' | 'wasser' | 'feld';
export type Rubrik = 'holz' | 'nahrung' | 'berg' | 'metall' | 'dorf' | 'wehr';

export const RUBRIKEN: { id: Rubrik; name: string }[] = [
  { id: 'holz', name: 'Baustoffe' },
  { id: 'nahrung', name: 'Nahrung' },
  { id: 'berg', name: 'Bergbau' },
  { id: 'metall', name: 'Metall' },
  { id: 'dorf', name: 'Dorf' },
  { id: 'wehr', name: 'Wehr' },
];

export interface GebDef {
  name: string;
  art: Art;
  rubrik: Rubrik;
  b: number; // Breite in Feldern
  t: number; // Tiefe in Feldern
  brett: number;
  stein: number;
  beruf?: Beruf;
  ein?: Partial<Record<Ware, number>>; // je Durchgang verbraucht
  aus?: Partial<Record<Ware, number>>; // je Durchgang erzeugt
  dauer?: number;
  ziel?: Sammelziel;
  radius?: number; // Arbeitsradius oder Gebietsradius
  siedler?: number; // Wohnhäuser
  besatzung?: number; // höchste Besatzung
  erz?: number; // Minen: 1 Kohle, 2 Eisen, 3 Gold, 4 Granit
  liebling?: Ware; // Minen: Lieblingsspeise gibt doppelt so viele Schichten
  nur?: number; // nur dieses Volk darf es bauen
  text: string;
}

export const GEB = {
  burg: {
    name: 'Stammburg', art: 'burg', rubrik: 'wehr', b: 5, t: 4, brett: 0, stein: 0, radius: 15, besatzung: 12,
    text: 'Herz deines Volkes: Lager, Wohnung und Festung. Geht sie verloren, wird es eng.',
  },
  holzfaeller: {
    name: 'Holzfäller', art: 'sammeln', rubrik: 'holz', b: 2, t: 2, brett: 2, stein: 1, beruf: 'holzfaeller',
    ziel: 'baum', aus: { stamm: 1 }, dauer: 60, radius: 9, text: 'Fällt ausgewachsene Bäume in der Umgebung.',
  },
  foerster: {
    name: 'Förster', art: 'sammeln', rubrik: 'holz', b: 2, t: 2, brett: 2, stein: 1, beruf: 'foerster',
    ziel: 'pflanzen', dauer: 35, radius: 7, text: 'Pflanzt junge Bäume, damit der Wald nicht ausgeht.',
  },
  saegewerk: {
    name: 'Sägewerk', art: 'werkstatt', rubrik: 'holz', b: 3, t: 3, brett: 3, stein: 2, beruf: 'saeger',
    ein: { stamm: 1 }, aus: { brett: 1 }, dauer: 85, text: 'Sägt Stämme zu Brettern. Ohne Bretter wird nichts gebaut.',
  },
  steinmetz: {
    name: 'Steinmetz', art: 'sammeln', rubrik: 'holz', b: 2, t: 2, brett: 2, stein: 1, beruf: 'steinmetz',
    ziel: 'fels', aus: { stein: 1 }, dauer: 70, radius: 9, text: 'Schlägt Bausteine aus Felsen in der Umgebung.',
  },
  lager: {
    name: 'Lagerplatz', art: 'lager', rubrik: 'holz', b: 3, t: 3, brett: 3, stein: 1,
    text: 'Nimmt überzählige Waren auf und verkürzt die Wege.',
  },
  fischer: {
    name: 'Fischerhütte', art: 'sammeln', rubrik: 'nahrung', b: 2, t: 2, brett: 2, stein: 1, beruf: 'fischer',
    ziel: 'fisch', aus: { fisch: 1 }, dauer: 80, radius: 9, text: 'Fängt Fisch am Ufer. Im Winter hackt er Löcher ins Eis und fängt halb so schnell.',
  },
  bootshaus: {
    name: 'Bootshaus', art: 'boote', rubrik: 'nahrung', b: 3, t: 2, brett: 4, stein: 2, beruf: 'fischer', aus: { fisch: 1 }, dauer: 90,
    text: 'Muss nah am Ufer stehen. Der Fischer rudert zu fernen Fischgründen und bringt bis zu vier Fische mit. Sobald das Wasser friert, liegt das Boot fest.',
  },
  brunnen: {
    name: 'Wasserholer', art: 'sammeln', rubrik: 'nahrung', b: 2, t: 2, brett: 2, stein: 1, beruf: 'wasserholer',
    ziel: 'wasser', aus: { wasser: 1 }, dauer: 25, radius: 9, text: 'Schöpft Wasser für Bäcker, Brauer und Schweinehirt.',
  },
  hof: {
    name: 'Kornhof', art: 'sammeln', rubrik: 'nahrung', b: 3, t: 3, brett: 4, stein: 2, beruf: 'bauer',
    ziel: 'feld', aus: { korn: 1 }, dauer: 28, radius: 6, text: 'Sät und erntet Korn. Fetter Boden bringt mehr. Korn laugt ihn aus, Klee und Mist vom Schweinehof machen ihn wieder gut. Im Winter ruhen die Felder.',
  },
  muehle: {
    name: 'Mühle', art: 'werkstatt', rubrik: 'nahrung', b: 2, t: 2, brett: 3, stein: 2, beruf: 'mueller',
    ein: { korn: 1 }, aus: { mehl: 1 }, dauer: 55, text: 'Mahlt Korn zu Mehl.',
  },
  baeckerei: {
    name: 'Bäckerei', art: 'werkstatt', rubrik: 'nahrung', b: 2, t: 2, brett: 3, stein: 2, beruf: 'baecker',
    ein: { mehl: 1, wasser: 1 }, aus: { brot: 1 }, dauer: 60, text: 'Backt Brot aus Mehl und Wasser. Kohlekumpel lieben es.',
  },
  schweinehof: {
    name: 'Schweinehof', art: 'werkstatt', rubrik: 'nahrung', b: 3, t: 3, brett: 3, stein: 1, beruf: 'zuechter',
    ein: { korn: 1, wasser: 1 }, aus: { schwein: 1 }, dauer: 110, text: 'Mästet Schweine mit Korn und Wasser. Ihr Mist düngt Kornfelder in der Nähe.',
  },
  metzgerei: {
    name: 'Metzgerei', art: 'werkstatt', rubrik: 'nahrung', b: 2, t: 2, brett: 3, stein: 2, beruf: 'metzger',
    ein: { schwein: 1 }, aus: { fleisch: 2 }, dauer: 70, text: 'Macht aus einem Schwein zweimal Fleisch. Eisenkumpel lieben es.',
  },
  kohlemine: {
    name: 'Kohlemine', art: 'mine', rubrik: 'berg', b: 2, t: 2, brett: 4, stein: 1, beruf: 'bergmann', erz: 1,
    aus: { kohle: 1 }, dauer: 80, radius: 3, liebling: 'brot', text: 'Muss im Gebirge stehen. Lieblingsspeise: Brot.',
  },
  eisenmine: {
    name: 'Eisenmine', art: 'mine', rubrik: 'berg', b: 2, t: 2, brett: 4, stein: 1, beruf: 'bergmann', erz: 2,
    aus: { eisenerz: 1 }, dauer: 80, radius: 3, liebling: 'fleisch', text: 'Muss im Gebirge stehen. Lieblingsspeise: Fleisch.',
  },
  goldmine: {
    name: 'Goldmine', art: 'mine', rubrik: 'berg', b: 2, t: 2, brett: 4, stein: 1, beruf: 'bergmann', erz: 3,
    aus: { golderz: 1 }, dauer: 95, radius: 3, liebling: 'fisch', text: 'Muss im Gebirge stehen. Lieblingsspeise: Fisch.',
  },
  steinmine: {
    name: 'Steinbruch', art: 'mine', rubrik: 'berg', b: 2, t: 2, brett: 4, stein: 0, beruf: 'bergmann', erz: 4,
    aus: { stein: 1 }, dauer: 70, radius: 3, liebling: 'brot', text: 'Bricht Bausteine im Gebirge, wenn die Felsen im Tal verbraucht sind.',
  },
  eisenschmelze: {
    name: 'Eisenschmelze', art: 'werkstatt', rubrik: 'metall', b: 3, t: 2, brett: 3, stein: 4, beruf: 'schmelzer',
    ein: { eisenerz: 1, kohle: 1 }, aus: { eisen: 1 }, dauer: 85, text: 'Schmilzt Eisenerz mit Kohle zu Eisen.',
  },
  goldschmelze: {
    name: 'Goldschmelze', art: 'werkstatt', rubrik: 'metall', b: 3, t: 2, brett: 3, stein: 4, beruf: 'schmelzer',
    ein: { golderz: 1, kohle: 1 }, aus: { gold: 1 }, dauer: 85, text: 'Schmilzt Golderz mit Kohle. Gold bezahlt bessere Soldaten.',
  },
  werkzeugschmiede: {
    name: 'Werkzeugschmiede', art: 'werkstatt', rubrik: 'metall', b: 2, t: 2, brett: 3, stein: 3, beruf: 'schmied',
    ein: { eisen: 1, kohle: 1 }, dauer: 100, text: 'Schmiedet Werkzeug nach Auftrag oder nach Bedarf. Jeder Handwerker braucht eins.',
  },
  waffenschmiede: {
    name: 'Waffenschmiede', art: 'werkstatt', rubrik: 'metall', b: 2, t: 2, brett: 3, stein: 3, beruf: 'schmied',
    ein: { eisen: 1, kohle: 1 }, dauer: 105, text: 'Schmiedet Schwerter und Bögen für die Kaserne.',
  },
  hausklein: {
    name: 'Kate', art: 'haus', rubrik: 'dorf', b: 2, t: 2, brett: 2, stein: 1, siedler: 10,
    text: 'Bringt 10 neue Siedler hervor.',
  },
  hausmittel: {
    name: 'Fachwerkhaus', art: 'haus', rubrik: 'dorf', b: 3, t: 3, brett: 5, stein: 3, siedler: 24,
    text: 'Bringt 24 neue Siedler hervor.',
  },
  hausgross: {
    name: 'Langhaus', art: 'haus', rubrik: 'dorf', b: 4, t: 3, brett: 9, stein: 7, siedler: 50,
    text: 'Bringt 50 neue Siedler hervor.',
  },
  markt: {
    name: 'Marktplatz', art: 'markt', rubrik: 'dorf', b: 3, t: 3, brett: 4, stein: 3, beruf: 'haendler',
    text: 'Ein Händler zieht mit seinem Esel zur Küste. Dort legt ein Boot an und tauscht, was du übrig hast, gegen andere Waren.',
  },
  brauerei: {
    name: 'Brauerei', art: 'werkstatt', rubrik: 'dorf', b: 3, t: 2, brett: 3, stein: 2, beruf: 'brauer',
    ein: { korn: 1, wasser: 1 }, aus: { bier: 1 }, dauer: 90, text: 'Braut Bier, das dem Wettergeist geopfert wird.',
  },
  schrein: {
    name: 'Wetterschrein', art: 'schrein', rubrik: 'dorf', b: 3, t: 3, brett: 4, stein: 6, beruf: 'priester',
    ein: { bier: 1 }, dauer: 70, text: 'Opfert Bier und sammelt Gunst für Wunder: Frost, Tauwetter, Ernte, Mut.',
  },
  koehlerei: {
    name: 'Köhlerei', art: 'werkstatt', rubrik: 'berg', b: 2, t: 2, brett: 3, stein: 1, beruf: 'schmelzer', nur: 0,
    ein: { stamm: 2 }, aus: { kohle: 1 }, dauer: 150, text: 'Nur bei den Rotbuchen. Brennt Holz zu Kohle, ganz ohne Mine und Brot.',
  },
  teich: {
    name: 'Fischteich', art: 'werkstatt', rubrik: 'nahrung', b: 3, t: 3, brett: 2, stein: 4, beruf: 'fischer', nur: 1,
    ein: { korn: 1, wasser: 1 }, aus: { fisch: 3 }, dauer: 100, text: 'Nur bei den Blauwassern. Züchtet Fische mit Korn und frischem Wasser, Sommer wie Winter.',
  },
  gutshof: {
    name: 'Gutshof', art: 'haus', rubrik: 'dorf', b: 4, t: 3, brett: 10, stein: 7, siedler: 70, nur: 2,
    text: 'Nur bei den Goldähren. Bringt 70 neue Siedler hervor.',
  },
  steinkreis: {
    name: 'Steinkreis', art: 'schrein', rubrik: 'dorf', b: 3, t: 3, brett: 2, stein: 12, beruf: 'priester', nur: 3,
    ein: {}, dauer: 340, text: 'Nur beim Heidekraut. Sammelt langsam Gunst, ganz ohne Bier.',
  },
  vogtei: {
    name: 'Vogtei', art: 'lager', rubrik: 'dorf', b: 3, t: 3, brett: 6, stein: 6, radius: 11,
    text: 'Gründet einen eigenen Ort mit Namen, Lager und Vogt. Du wählst, wer ihn verwaltet. Muss weit weg von der Burg stehen.',
  },
  linde: {
    name: 'Dorflinde', art: 'zier', rubrik: 'dorf', b: 1, t: 1, brett: 1, stein: 0, radius: 7,
    text: 'Eine Linde mit Rundbank. Hebt den Wohnwert der Häuser ringsum um 1.',
  },
  garten: {
    name: 'Blumengarten', art: 'zier', rubrik: 'dorf', b: 2, t: 2, brett: 2, stein: 0, radius: 7,
    text: 'Beete, Kieswege und Rosenbögen. Hebt den Wohnwert der Häuser ringsum um 2.',
  },
  dorfplatz: {
    name: 'Dorfplatz', art: 'zier', rubrik: 'dorf', b: 2, t: 2, brett: 1, stein: 4, radius: 7,
    text: 'Gepflasterter Platz mit Brunnen. Hebt den Wohnwert der Häuser ringsum um 3.',
  },
  grenzmal: {
    name: 'Grenzmal', art: 'mal', rubrik: 'dorf', b: 4, t: 4, brett: 30, stein: 40,
    text: 'Das große Denkmal. Steht es fünf Minuten auf deinem Land, hast du gewonnen. Alle sehen es und werden kommen.',
  },
  wachturm: {
    name: 'Wachturm', art: 'turm', rubrik: 'wehr', b: 2, t: 2, brett: 2, stein: 3, radius: 10, besatzung: 3,
    text: 'Erweitert dein Land, sobald ein Soldat einzieht.',
  },
  wehrturm: {
    name: 'Wehrturm', art: 'turm', rubrik: 'wehr', b: 3, t: 3, brett: 4, stein: 7, radius: 13, besatzung: 6,
    text: 'Großes Gebiet, starke Besatzung, Bogenschützen schießen von oben.',
  },
  kaserne: {
    name: 'Kaserne', art: 'kaserne', rubrik: 'wehr', b: 3, t: 3, brett: 4, stein: 4, dauer: 40,
    text: 'Macht Träger mit Schwert oder Bogen zu Soldaten. Mit Gold werden sie besser ausgebildet.',
  },
  heiler: {
    name: 'Heilerhaus', art: 'heiler', rubrik: 'wehr', b: 2, t: 2, brett: 3, stein: 2, beruf: 'heiler', radius: 8,
    text: 'Heilt verwundete Soldaten in der Nähe.',
  },
} as const satisfies Record<string, GebDef>;

export type Typ = keyof typeof GEB;
export const TYPEN = Object.keys(GEB) as Typ[];
export const def = (t: Typ): GebDef => GEB[t];

export const EINLAGER = 6; // so viele Einheiten je Eingangsware hält eine Werkstatt vor
export const AUSLAGER = 8; // bei so vielen fertigen Waren pausiert der Betrieb
export const LAGERPLATZ = 80; // Gesamtmenge je Lagerplatz

// Jahreslauf
export const JAHR = 6000; // 10 Minuten bei einfachem Tempo
export const WINTER_AB = 4300; // danach friert das Wasser zu
export const FROST_WUNDER = 900;

// Kampf
export const LP = { schwert: [100, 135, 180], bogen: [70, 95, 125], hauptmann: [320, 320, 320] };
export const SCHADEN = { schwert: [9, 12, 16], bogen: [7, 9.5, 12.5], hauptmann: [20, 20, 20] };
export const SCHLAG = { schwert: 10, bogen: 18, hauptmann: 11 };
export const BOGENWEITE = 6.5;

export interface Wunder { id: 'frost' | 'tau' | 'ernte' | 'mut'; name: string; gunst: number; text: string }
export const WUNDER: Wunder[] = [
  { id: 'frost', name: 'Frost', gunst: 30, text: 'Alles flache Wasser friert für anderthalb Minuten zu.' },
  { id: 'tau', name: 'Tauwetter', gunst: 25, text: 'Das Eis bricht sofort. Wer darauf steht, wird verletzt.' },
  { id: 'ernte', name: 'Erntesegen', gunst: 15, text: 'Alle Felder und jungen Bäume in deinem Land reifen sofort.' },
  { id: 'mut', name: 'Mut', gunst: 20, text: 'Deine Soldaten schlagen zwei Minuten lang ein Drittel härter zu.' },
];

export const FARBEN = ['#c8412f', '#2f6fc8', '#d9a520', '#7a3fa8'];
export const VOLKSNAMEN = ['Rotbuchen', 'Blauwasser', 'Goldähren', 'Heidekraut'];
