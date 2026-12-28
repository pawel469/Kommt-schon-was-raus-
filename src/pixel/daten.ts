// Alle Zahlen des Pixelspiels: Waren, Gebäude, Forschung, Erbe, Völker, Ziele
export const WAREN = ['holz', 'stein', 'korn', 'brot', 'brett', 'kohle', 'erz', 'eisen', 'muenze', 'staerke', 'wolle', 'tuch', 'ton', 'ziegel', 'glas', 'gold', 'schmuck', 'stahl', 'kristall'] as const;
export type Ware = (typeof WAREN)[number];
export type Menge = Partial<Record<Ware, number>>;
export const WNAME: Record<Ware, string> = { holz: 'Holz', stein: 'Stein', korn: 'Korn', brot: 'Nahrung', brett: 'Bretter', kohle: 'Kohle', erz: 'Erz', eisen: 'Eisen', muenze: 'Münzen', staerke: 'Stärke', wolle: 'Wolle', tuch: 'Tuch', ton: 'Ton', ziegel: 'Ziegel', glas: 'Glas', gold: 'Gold', schmuck: 'Schmuck', stahl: 'Stahl', kristall: 'Kristall' };
/** Wie viel eine Einheit zum Ruhm beiträgt */
export const WERT: Record<Ware, number> = { holz: 1, stein: 1.5, korn: 1, brot: 2.5, brett: 4, kohle: 3, erz: 3, eisen: 14, muenze: 12, staerke: 40, wolle: 2.5, tuch: 12, ton: 2, ziegel: 9, glas: 20, gold: 20, schmuck: 90, stahl: 70, kristall: 45 };

export const TYPEN = ['holzfaeller', 'steinbruch', 'haus', 'hof', 'fischer', 'saegewerk', 'backhaus', 'traeger', 'markt', 'kohlemine', 'erzmine', 'schmelze', 'kaserne', 'schaeferei', 'weberei', 'koehler', 'lehmgrube', 'ziegelei', 'glashuette', 'goldmine', 'goldschmied', 'stahlwerk', 'kristallhuette', 'badehaus', 'taucher', 'steinkreis', 'jagdhuette', 'leuchtturm', 'windmuehle', 'runenschmiede', 'herberge'] as const;
export type Typ = (typeof TYPEN)[number];
/** Diese Häuser haben keine Stufen und keine Meisterschaft */
export const OHNE_STUFEN: ReadonlySet<Typ> = new Set<Typ>(['steinkreis', 'herberge']);
export type Lage = 'wald' | 'fels' | 'wiese' | 'wasser' | 'ader' | 'sand' | null;
export interface Def {
  name: string; text: string; kosten: Menge; rein?: Menge; raus?: Menge; leute: number; lage: Lage;
  boden?: 'berg'; nach?: Typ; hoechstens?: number; insel?: string; // insel: erst bekannt, wenn man dort war
  volk?: number; wie?: Typ; // volk: nur dieses Volk kennt es; wie: Wissen und Volksstärke gelten wie für dieses Gebäude
}
export const DEF: Record<Typ, Def> = {
  holzfaeller: { name: 'Holzfäller', text: 'Schlägt Holz. Je mehr Bäume ringsum, desto besser.', kosten: { holz: 12 }, raus: { holz: 0.6 }, leute: 1, lage: 'wald' },
  steinbruch: { name: 'Steinbruch', text: 'Bricht Stein. Braucht Felsen in der Nähe.', kosten: { holz: 25 }, raus: { stein: 0.45 }, leute: 1, lage: 'fels', nach: 'holzfaeller' },
  haus: { name: 'Wohnhaus', text: 'Bringt neue Leute. Jede Stufe schafft einen Platz mehr.', kosten: { holz: 25, stein: 12 }, leute: 0, lage: null, nach: 'steinbruch' },
  hof: { name: 'Bauernhof', text: 'Baut Korn an. Freie Wiese ringsum macht ihn stark, im Winter ruht das Feld.', kosten: { holz: 60, stein: 25 }, raus: { korn: 0.7 }, leute: 1, lage: 'wiese', nach: 'haus' },
  fischer: { name: 'Fischer', text: 'Fängt Fisch, muss am Wasser stehen.', kosten: { holz: 90, stein: 20 }, raus: { brot: 0.25 }, leute: 1, lage: 'wasser', nach: 'haus' },
  saegewerk: { name: 'Sägewerk', text: 'Macht aus Holz Bretter.', kosten: { holz: 140, stein: 60 }, rein: { holz: 0.8 }, raus: { brett: 0.4 }, leute: 1, lage: null, nach: 'haus' },
  backhaus: { name: 'Backhaus', text: 'Backt aus Korn Nahrung. Satte Leute arbeiten schneller.', kosten: { holz: 105, stein: 75 }, rein: { korn: 0.6 }, raus: { brot: 0.45 }, leute: 1, lage: null, nach: 'hof' },
  traeger: { name: 'Trägerhaus', text: 'Alle Gebäude im Umkreis arbeiten schneller. Klug in die Mitte setzen!', kosten: { brett: 45, stein: 60 }, leute: 1, lage: null, nach: 'saegewerk' },
  markt: { name: 'Markt', text: 'Verkauft Bretter und Nahrung für Münzen.', kosten: { brett: 60, stein: 120 }, rein: { brett: 0.2, brot: 0.25 }, raus: { muenze: 0.4 }, leute: 1, lage: null, nach: 'saegewerk' },
  kohlemine: { name: 'Kohlemine', text: 'Fördert Kohle. Nur auf Berg, am besten bei Erzadern.', kosten: { brett: 90, stein: 160 }, raus: { kohle: 0.35 }, leute: 2, lage: 'ader', boden: 'berg', nach: 'markt' },
  erzmine: { name: 'Erzmine', text: 'Fördert Eisenerz. Nur auf Berg, am besten bei Erzadern.', kosten: { brett: 110, stein: 180 }, raus: { erz: 0.35 }, leute: 2, lage: 'ader', boden: 'berg', nach: 'markt' },
  schmelze: { name: 'Schmelze', text: 'Schmilzt Erz mit Kohle zu Eisen.', kosten: { brett: 200, stein: 350, muenze: 60 }, rein: { kohle: 0.3, erz: 0.3 }, raus: { eisen: 0.22 }, leute: 2, lage: null, nach: 'erzmine' },
  kaserne: { name: 'Kaserne', text: 'Bildet Wachen aus. Mit Stärke eroberst du bewachtes Land.', kosten: { brett: 300, stein: 400, eisen: 25 }, rein: { eisen: 0.12, brot: 0.3 }, raus: { staerke: 0.1 }, leute: 2, lage: null, nach: 'schmelze' },
  schaeferei: { name: 'Schäferei', text: 'Hält Schafe für Wolle. Mag freie Wiese ringsum.', kosten: { holz: 150, stein: 60 }, raus: { wolle: 0.5 }, leute: 1, lage: 'wiese', nach: 'hof', insel: 'bluete' },
  weberei: { name: 'Weberei', text: 'Webt aus Wolle feines Tuch.', kosten: { brett: 90, stein: 150 }, rein: { wolle: 0.4 }, raus: { tuch: 0.2 }, leute: 1, lage: null, nach: 'schaeferei', insel: 'bluete' },
  koehler: { name: 'Köhlerei', text: 'Macht aus Holz Kohle, ganz ohne Berg. Steht gern im Wald.', kosten: { holz: 300, stein: 120 }, rein: { holz: 1 }, raus: { kohle: 0.3 }, leute: 1, lage: 'wald', nach: 'saegewerk', insel: 'wald' },
  lehmgrube: { name: 'Lehmgrube', text: 'Sticht Ton am Ufer.', kosten: { holz: 200, brett: 40 }, raus: { ton: 0.5 }, leute: 1, lage: 'wasser', nach: 'saegewerk', insel: 'moor' },
  ziegelei: { name: 'Ziegelei', text: 'Brennt aus Ton und Holz Ziegel.', kosten: { brett: 120, stein: 200 }, rein: { ton: 0.45, holz: 0.4 }, raus: { ziegel: 0.24 }, leute: 1, lage: null, nach: 'lehmgrube', insel: 'moor' },
  glashuette: { name: 'Glashütte', text: 'Schmilzt Stein mit Kohle zu Glas. Je mehr Sand ringsum, desto besser.', kosten: { brett: 200, stein: 350, muenze: 80 }, rein: { stein: 0.5, kohle: 0.2 }, raus: { glas: 0.18 }, leute: 2, lage: 'sand', nach: 'markt', insel: 'duenen' },
  goldmine: { name: 'Goldmine', text: 'Fördert Gold. Nur auf Berg, am besten bei Erzadern.', kosten: { brett: 250, stein: 400, muenze: 150 }, raus: { gold: 0.15 }, leute: 2, lage: 'ader', boden: 'berg', nach: 'markt', insel: 'stein' },
  goldschmied: { name: 'Goldschmied', text: 'Fasst Glas in Gold zu Schmuck.', kosten: { brett: 300, stein: 400, muenze: 300 }, rein: { gold: 0.15, glas: 0.1 }, raus: { schmuck: 0.07 }, leute: 2, lage: null, nach: 'goldmine', insel: 'stein' },
  stahlwerk: { name: 'Stahlwerk', text: 'Härtet Eisen mit viel Kohle zu Stahl.', kosten: { stein: 600, brett: 300, muenze: 300, eisen: 40 }, rein: { eisen: 0.2, kohle: 0.35 }, raus: { stahl: 0.1 }, leute: 2, lage: null, nach: 'schmelze', insel: 'feuer' },
  kristallhuette: { name: 'Kristallhütte', text: 'Schleift Kristall aus Felsen. Braucht viele Felsen ringsum.', kosten: { brett: 300, stein: 500, muenze: 300 }, raus: { kristall: 0.09 }, leute: 2, lage: 'fels', nach: 'markt', insel: 'grotte' },
  badehaus: { name: 'Badehaus', text: 'Wer warm badet, packt besser an: je Stufe arbeitet alles 1 % schneller.', kosten: { brett: 150, stein: 250 }, leute: 1, lage: null, nach: 'saegewerk', insel: 'nord', hoechstens: 3 },
  taucher: { name: 'Taucherhaus', text: 'Holt Perlen aus der Tiefe, je höher die Stufe, desto schneller.', kosten: { brett: 150, muenze: 100 }, leute: 1, lage: 'wasser', nach: 'markt', insel: 'ring', hoechstens: 3 },
  steinkreis: { name: 'Steinkreis', text: 'Ruft den Segen: eine halbe Minute lang dreifache Arbeit.', kosten: { stein: 900, muenze: 250 }, leute: 0, lage: null, nach: 'markt', hoechstens: 1 },
  jagdhuette: { name: 'Jagdhütte', text: 'Bringt Nahrung und Wolle, ganz ohne Zutaten. Je mehr Bäume ringsum, desto besser.', kosten: { holz: 180, brett: 30 }, raus: { brot: 0.3, wolle: 0.15 }, leute: 1, lage: 'wald', nach: 'saegewerk', hoechstens: 3, volk: 0, wie: 'holzfaeller' },
  leuchtturm: { name: 'Leuchtturm', text: 'Weist den Weg: Je Stufe arbeiten alle Fischer und Märkte 1 % schneller, und Schiffe sind früher zurück.', kosten: { stein: 300, brett: 120, muenze: 40 }, leute: 1, lage: 'wasser', nach: 'markt', hoechstens: 3, volk: 1 },
  windmuehle: { name: 'Windmühle', text: 'Mahlt Korn und backt daraus viel mehr Nahrung als ein Backhaus. Braucht freie Wiese für den Wind.', kosten: { stein: 120, brett: 90 }, rein: { korn: 0.6 }, raus: { brot: 0.8 }, leute: 1, lage: 'wiese', nach: 'backhaus', hoechstens: 3, volk: 2, wie: 'backhaus' },
  runenschmiede: { name: 'Runenschmiede', text: 'Schmiedet aus Eisen und Kohle Stärke. Je Stufe arbeiten alle Minen 1 % schneller.', kosten: { stein: 400, brett: 220, eisen: 20 }, rein: { eisen: 0.1, kohle: 0.2 }, raus: { staerke: 0.1 }, leute: 2, lage: null, nach: 'schmelze', hoechstens: 3, volk: 3, wie: 'kaserne' },
  herberge: { name: 'Herberge', text: 'Hier wohnen Gäste von einer Insel deines Reichs. Sie helfen dir und haben ihre Eigenheiten.', kosten: { stein: 900, brett: 400, muenze: 300 }, leute: 1, lage: null, nach: 'markt', hoechstens: 1 },
};
export const LAGETEXT: Record<Exclude<Lage, null>, string> = { wald: 'Bäume', fels: 'Felsen', wiese: 'freie Wiese', wasser: 'Wasser', ader: 'Erzadern', sand: 'Sand' };

export const NEU_WACHS = 1.9, STUFE_WACHS = 1.27, STUFE_ANTEIL = 0.8; // Preis je weiterem Haus, je Stufe, erste Stufe im Verhältnis zum Bau
export const TEMPO = 0.3; // Grundtempo aller Arbeit
export const MARKEN = [10, 20, 30, 40, 50, 75, 100, 150, 200]; // bei diesen Stufen verdoppelt sich die Leistung
export const WUCHS = [3, 8, 15, 25, 40, 60]; // bei diesen Stufen wächst das Gebäude sichtbar
export const wuchs = (st: number): number => WUCHS.filter((n) => st >= n).length;
/** Wie dunkel ist es? 0 heißt Tag, 1 tiefe Nacht. Nur fürs Bild, alle fünf Minuten eine Nacht */
/** Ein Tag samt Nacht in Sekunden. tagzeit läuft darin immer von 0 bis 120, dunkel wird es ab 78 */
export const TAG = 300, tagzeit = (zeit: number): number => (((zeit + 25) % TAG) / TAG) * 120;
export const nacht = (zeit: number): number => { const t = tagzeit(zeit); return t < 78 ? 0 : t < 88 ? (t - 78) / 10 : t < 110 ? 1 : (120 - t) / 10; };
export const JAHR = 1080, WINTER = 900; // Sekunden: dreimal fünf Minuten, danach drei Minuten Winter

export interface Forschung { id: string; name: string; text: string; kosten: Menge; nach?: string; ab?: Typ; mal?: Partial<Record<Typ, number>>; hand?: number; alles?: number;
  /** Weggabelung: Von zwei Ideen mit derselben Gabel kann man je Insel nur eine lernen */ gabel?: number;
  /** Faktoren auf Preise, Leute und Kampf */ neu?: number; stufe?: number; land?: number; idee?: number; leute?: number; hieb?: number; burg?: number }
export const FORSCHUNG: Forschung[] = [
  { id: 'axt', name: 'Scharfe Äxte', text: 'Holzfäller doppelt so schnell', kosten: { holz: 240, stein: 120 }, mal: { holzfaeller: 2 } },
  { id: 'hand1', name: 'Feste Handschuhe', text: 'Von Hand sammelst du das Dreifache', kosten: { holz: 90 }, hand: 3 },
  { id: 'keil', name: 'Eisenkeile', text: 'Steinbrüche doppelt so schnell', kosten: { holz: 600, stein: 360 }, mal: { steinbruch: 2 } },
  { id: 'pflug', name: 'Räderpflug', text: 'Bauernhöfe doppelt so schnell', kosten: { holz: 1900, stein: 940 }, ab: 'hof', mal: { hof: 2 } },
  { id: 'netz', name: 'Feine Netze', text: 'Fischer dreimal so schnell', kosten: { holz: 4400, brett: 380 }, ab: 'fischer', mal: { fischer: 3 } },
  { id: 'ofen', name: 'Steinofen', text: 'Backhäuser doppelt so schnell', kosten: { stein: 5000, brett: 670 }, ab: 'backhaus', mal: { backhaus: 2 } },
  { id: 'gatter', name: 'Gattersäge', text: 'Sägewerke doppelt so schnell', kosten: { stein: 5500, brett: 1300 }, ab: 'saegewerk', mal: { saegewerk: 2 } },
  { id: 'hand2', name: 'Kräftige Schwünge', text: 'Von Hand sammelst du das Fünffache, und ganz selten gelingt ein Volltreffer', kosten: { brett: 2200, muenze: 590 }, nach: 'hand1', hand: 5 },
  { id: 'waage', name: 'Ehrliche Waagen', text: 'Märkte doppelt so einträglich', kosten: { brett: 5900, muenze: 2000 }, ab: 'markt', mal: { markt: 2 } },
  { id: 'karren', name: 'Handkarren', text: 'Alles arbeitet ein Viertel schneller', kosten: { brett: 13000, muenze: 5200 }, ab: 'traeger', alles: 1.25 },
  { id: 'axt2', name: 'Zweimannsägen', text: 'Holzfäller dreimal so schnell', kosten: { brett: 24000, muenze: 10000 }, nach: 'axt', ab: 'markt', mal: { holzfaeller: 3 } },
  { id: 'keil2', name: 'Kräne', text: 'Steinbrüche dreimal so schnell', kosten: { brett: 41000, muenze: 18000 }, nach: 'keil', ab: 'markt', mal: { steinbruch: 3 } },
  { id: 'stollen', name: 'Stützbalken', text: 'Beide Minen doppelt so schnell', kosten: { brett: 74000, muenze: 31000 }, ab: 'erzmine', mal: { kohlemine: 2, erzmine: 2 } },
  { id: 'balg', name: 'Großer Blasebalg', text: 'Schmelzen doppelt so schnell', kosten: { stein: 410000, eisen: 6500 }, ab: 'schmelze', mal: { schmelze: 2 } },
  { id: 'winterkorn', name: 'Winterkorn', text: 'Höfe und Fischer arbeiten im Winter voll. Wo nie Winter ist, schaffen sie doppelt so viel', kosten: { korn: 430000, muenze: 87000 }, ab: 'markt' },
  { id: 'hand3', name: 'Helfende Hände', text: 'Jeder Handgriff bringt zusätzlich eine Sekunde deiner Produktion. Wer lange sammelt, kommt in Schwung', kosten: { muenze: 220000, eisen: 8600 }, nach: 'hand2' },
  { id: 'pflug2', name: 'Dreifelderwirtschaft', text: 'Höfe und Backhäuser dreimal so schnell', kosten: { muenze: 480000, eisen: 29000 }, nach: 'pflug', mal: { hof: 3, backhaus: 3 } },
  { id: 'drill', name: 'Schildwall', text: 'Kasernen dreimal so schnell', kosten: { muenze: 1000000, eisen: 76000 }, ab: 'kaserne', mal: { kaserne: 3 } },
  { id: 'gilde', name: 'Gilden', text: 'Sägewerke und Märkte dreimal so schnell', kosten: { muenze: 2700000, eisen: 170000 }, nach: 'waage', mal: { saegewerk: 3, markt: 3 } },
  { id: 'strassen', name: 'Gepflasterte Wege', text: 'Alles arbeitet anderthalbmal so schnell', kosten: { stein: 27000000, muenze: 5400000 }, nach: 'karren', alles: 1.5 },
  { id: 'stollen2', name: 'Wasserräder', text: 'Minen und Schmelzen dreimal so schnell', kosten: { muenze: 18000000, eisen: 1500000 }, nach: 'stollen', mal: { kohlemine: 3, erzmine: 3, schmelze: 3 } },
  { id: 'krone', name: 'Eigene Krone', text: 'Alles arbeitet doppelt so schnell', kosten: { muenze: 120000000, eisen: 9600000, staerke: 400000 }, nach: 'strassen', alles: 2 },
  { id: 'schur', name: 'Scharfe Scheren', text: 'Schäfereien und Webereien dreimal so schnell', kosten: { brett: 6000, tuch: 500 }, ab: 'weberei', mal: { schaeferei: 3, weberei: 3 } },
  { id: 'maentel', name: 'Warme Mäntel', text: 'Alles arbeitet anderthalbmal so schnell', kosten: { tuch: 9000, muenze: 20000 }, ab: 'weberei', alles: 1.5 },
  { id: 'meiler', name: 'Große Meiler', text: 'Köhlereien viermal so schnell', kosten: { holz: 90000, stein: 40000 }, ab: 'koehler', mal: { koehler: 4 } },
  { id: 'scheibe', name: 'Drehscheiben', text: 'Lehmgruben und Ziegeleien dreimal so schnell', kosten: { brett: 6000, ziegel: 500 }, ab: 'ziegelei', mal: { lehmgrube: 3, ziegelei: 3 } },
  { id: 'daecher', name: 'Ziegeldächer', text: 'Jedes Wohnhaus macht alles 3 % schneller, bis zu zwanzig zählen', kosten: { ziegel: 9000, muenze: 20000 }, ab: 'ziegelei' },
  { id: 'rohr', name: 'Lange Blasrohre', text: 'Glashütten dreimal so schnell', kosten: { muenze: 20000, glas: 600 }, ab: 'glashuette', mal: { glashuette: 3 } },
  { id: 'fenster', name: 'Helle Fenster', text: 'Nachts brennt Licht: Solange es dunkel ist, arbeitet alles zweieinhalbmal so schnell', kosten: { glas: 9000, brett: 200000 }, ab: 'glashuette' },
  { id: 'pfanne', name: 'Goldpfannen', text: 'Goldminen und Goldschmiede dreimal so schnell', kosten: { muenze: 60000, gold: 1500 }, ab: 'goldmine', mal: { goldmine: 3, goldschmied: 3 } },
  { id: 'orden', name: 'Goldene Orden', text: 'Alles arbeitet doppelt so schnell', kosten: { schmuck: 5000, muenze: 1000000 }, ab: 'goldschmied', alles: 2 },
  { id: 'werkzeug', name: 'Stahlwerkzeug', text: 'Alles arbeitet doppelt so schnell', kosten: { stahl: 8000, brett: 3000000 }, ab: 'stahlwerk', alles: 2 },
  { id: 'schliff', name: 'Feiner Schliff', text: 'Kristallhütten dreimal so schnell', kosten: { muenze: 100000, kristall: 700 }, ab: 'kristallhuette', mal: { kristallhuette: 3 } },
  { id: 'linse', name: 'Kristalllinsen', text: 'Alles arbeitet doppelt so schnell', kosten: { kristall: 9000, glas: 50000 }, ab: 'kristallhuette', alles: 2 },
  { id: 'schreibstube', name: 'Schreibstube', text: 'Alle weiteren Ideen kosten ein Sechstel weniger', kosten: { holz: 1500, stein: 700 }, nach: 'hand1', idee: 5 / 6 },
  { id: 'bautrupp', name: 'Bautrupp', text: 'Neue Gebäude kosten ein Viertel weniger', kosten: { holz: 1200, stein: 700 }, nach: 'axt', gabel: 1, neu: 0.75 },
  { id: 'werkbank', name: 'Werkbänke', text: 'Aufwerten kostet ein Achtel weniger', kosten: { holz: 1200, stein: 700 }, nach: 'axt', gabel: 1, stufe: 0.875 },
  { id: 'familien', name: 'Große Familien', text: 'Ein Viertel mehr Leute, und alles arbeitet ein Zehntel schneller', kosten: { brett: 9000, muenze: 3500 }, nach: 'waage', gabel: 2, leute: 1.25, alles: 1.1 },
  { id: 'feldmesser', name: 'Feldmesser', text: 'Neues Land kostet ein Drittel weniger, und auf jedem Stück siedeln drei Leute', kosten: { brett: 9000, muenze: 3500 }, nach: 'waage', gabel: 2, land: 2 / 3 },
  { id: 'ochsen', name: 'Ochsenkarren', text: 'Trägerhäuser helfen anderthalbmal so weit', kosten: { korn: 60000, muenze: 40000 }, nach: 'karren' },
  { id: 'meisterbrief', name: 'Meisterbriefe', text: 'Sägewerke, Backhäuser und Schmelzen doppelt so schnell', kosten: { muenze: 900000, eisen: 60000 }, nach: 'strassen', gabel: 3, mal: { saegewerk: 2, backhaus: 2, schmelze: 2 } },
  { id: 'boeden', name: 'Fette Böden', text: 'Höfe, Fischer, Schäfereien und Webereien doppelt so schnell, und wer satt ist, schafft noch ein Zehntel mehr', kosten: { muenze: 900000, eisen: 60000 }, nach: 'strassen', gabel: 3, mal: { hof: 2, fischer: 2, schaeferei: 2, weberei: 2 } },
  { id: 'jahrmarkt', name: 'Jahrmarkt', text: 'Nach jedem erfüllten Auftrag ist Festtag: Alles arbeitet eine Minute lang anderthalbmal so schnell', kosten: { muenze: 9000000, brett: 20000000 }, nach: 'gilde' },
  { id: 'speere', name: 'Lange Speere', text: 'Räuber geben ihr Land ohne Stärke her, und deine Schläge sind ein Viertel stärker', kosten: { muenze: 3000000, eisen: 200000 }, nach: 'drill', gabel: 4, hieb: 1.25 },
  { id: 'graben', name: 'Tiefe Gräben', text: 'Dahinter arbeitet alles 15 % schneller. Ein Unheil schadet nur ein Viertel so viel, und die Burg hält ein Viertel mehr aus', kosten: { muenze: 3000000, eisen: 200000 }, nach: 'drill', gabel: 4, burg: 1.25 },
];

/** Bauabschnitte des Grenzmals; jeder macht alles anderthalbmal so schnell */
export const GRENZMAL: Menge[] = [
  { stein: 30000, brett: 5000, muenze: 1500 }, { stein: 4e5, brett: 60000, eisen: 3000, muenze: 30000 }, { stein: 5e6, eisen: 60000, muenze: 5e5, staerke: 2000 },
  { stein: 6e7, eisen: 1e6, muenze: 8e6, staerke: 40000 }, { stein: 8e8, eisen: 2e7, muenze: 1.5e8, staerke: 8e5 },
];

/** Ausbau der Burg: Jede Stufe zeigt ein neues Bild, macht alles schneller und die Burg im Kampf zäher */
export const BURG_NAMEN = ['Wehrhof', 'Kleine Burg', 'Feste Burg', 'Ritterburg', 'Große Burg', 'Königsburg'], BURG_PLUS = 0.05;
export const BURG: Menge[] = [
  { holz: 600, stein: 400 }, { stein: 12000, brett: 2500 }, { stein: 2.5e5, brett: 40000, muenze: 12000 }, { stein: 5e6, brett: 8e5, muenze: 5e5 }, { stein: 2e8, brett: 2e7, muenze: 2.5e7 },
];

/** Auf dem fertigen Grenzmal brennt das Leuchtfeuer, seine Stufen enden nie */
export const FEUER_ANTEIL = 0.4, FEUER_WACHS = 5, FEUER_PLUS = 0.25, FEUER_STEIN = 0.1;
/** nach: diese Gabe muss vorher so viele Stufen haben */
export interface Erbe { id: string; name: string; text: string; preis: number; wachs: number; max: number; nach?: [string, number] }
export const ERBE: Erbe[] = [
  { id: 'klinge', name: 'Scharfe Klingen', text: 'Jeder deiner Schläge trifft Naturwesen je Stufe um 60 % härter', preis: 1, wachs: 1.6, max: 40 },
  { id: 'turm', name: 'Bogenschützen', text: 'Schießen von allein auf Naturwesen, je Stufe mehr und besser', preis: 2, wachs: 1.6, max: 40, nach: ['klinge', 1] },
  { id: 'wall', name: 'Dicke Mauern', text: 'Die Burg hält je Stufe um 40 % mehr aus', preis: 1, wachs: 1.6, max: 40 },
  { id: 'segen', name: 'Alter Segen', text: 'Alles arbeitet je Stufe 30 % schneller', preis: 1, wachs: 1.45, max: 99 },
  { id: 'vorrat', name: 'Volle Karren', text: 'Du startest mit Holz und Stein, jede Stufe viermal so viel', preis: 1, wachs: 2, max: 6 },
  { id: 'hand', name: 'Goldene Hände', text: 'Von Hand sammelst du je Stufe das Dreifache', preis: 2, wachs: 2.2, max: 8 },
  { id: 'bau', name: 'Baumeister', text: 'Wertet Gebäude von allein auf (abschaltbar)', preis: 4, wachs: 1, max: 1, nach: ['vorrat', 1] },
  { id: 'karte', name: 'Kartenleser', text: 'Neues Land kostet je Stufe 20 % weniger', preis: 2, wachs: 1.9, max: 5, nach: ['vorrat', 1] },
  { id: 'schlaf', name: 'Nachtwache', text: 'Deine Leute arbeiten je Stufe vier Stunden länger ohne dich', preis: 2, wachs: 1.8, max: 5, nach: ['segen', 1] },
  { id: 'hirsch', name: 'Hirschfährte', text: 'Der goldene Hirsch kommt öfter und bringt mehr', preis: 3, wachs: 2, max: 4, nach: ['hand', 1] },
  { id: 'leute', name: 'Guter Ruf', text: 'Je Stufe ziehen von Beginn an fünf Leute mehr mit', preis: 2, wachs: 1.7, max: 10 },
  { id: 'trost', name: 'Kein Weg umsonst', text: 'Niederlagen bringen je Stufe ein Viertel mehr Grenzsteine, und es wird ein Viertel weniger geplündert', preis: 3, wachs: 2.2, max: 4, nach: ['klinge', 2] },
  { id: 'glut', name: 'Zweiter Atem', text: 'Einmal je Kampf steht die gefallene Burg halb wieder auf', preis: 40, wachs: 1, max: 1, nach: ['wall', 4] },
  { id: 'wissen', name: 'Altes Wissen', text: 'Ideen kosten je Stufe 10 % weniger', preis: 3, wachs: 2.2, max: 5, nach: ['segen', 2] },
  { id: 'gabel', name: 'Beide Wege', text: 'An jeder Weggabelung im Baum des Wissens darfst du beide Seiten lernen', preis: 200, wachs: 1, max: 1, nach: ['wissen', 3] },
  { id: 'haus', name: 'Umzug', text: 'Dein bester Holzfäller zieht mit um und behält die halbe Stufe, dann auch der Steinbruch, dann das Wohnhaus', preis: 4, wachs: 2, max: 3, nach: ['bau', 1] },
  { id: 'preis', name: 'Gute Pläne', text: 'Neue Gebäude kosten je Stufe 10 % weniger', preis: 5, wachs: 2.2, max: 5, nach: ['leute', 1] },
  { id: 'stufe', name: 'Ruhige Hand', text: 'Aufwerten kostet je Stufe 8 % weniger', preis: 8, wachs: 2.4, max: 5, nach: ['preis', 2] },
  { id: 'ruhm', name: 'Weiter Blick', text: 'Ein neuer Anfang bringt je Stufe 6 % mehr Grenzsteine', preis: 10, wachs: 2.2, max: 8, nach: ['karte', 2] },
  { id: 'krone', name: 'Lichterkrone', text: 'Alles arbeitet doppelt so schnell', preis: 12000, wachs: 1, max: 1, nach: ['segen', 15] },
];

export interface Stamm { id: string; name: string; text: string; farbe: string; dunkel: string; mal: Partial<Record<Typ, number>>; hand?: number }
export const STAEMME: Stamm[] = [
  { id: 'rot', name: 'Rotbuchen', text: 'Holzfäller und Sägewerke doppelt', farbe: '#d8432f', dunkel: '#8f2626', mal: { holzfaeller: 2, saegewerk: 2 } },
  { id: 'blau', name: 'Blauwasser', text: 'Fischer vierfach, Märkte doppelt', farbe: '#3f7fd0', dunkel: '#28488f', mal: { fischer: 4, markt: 2 } },
  { id: 'gold', name: 'Goldähren', text: 'Höfe und Backhäuser dreifach', farbe: '#eab12f', dunkel: '#a8691f', mal: { hof: 3, backhaus: 3 } },
  { id: 'heide', name: 'Heidekraut', text: 'Minen, Schmelzen und Kasernen doppelt', farbe: '#9a52b8', dunkel: '#5a2f7d', mal: { kohlemine: 2, erzmine: 2, schmelze: 2, kaserne: 2 } },
];

export type Bedingung = { a: 'ware'; w: Ware; n: number } | { a: 'bau'; t: Typ; n: number } | { a: 'land'; n: number } | { a: 'stufe'; n: number } | { a: 'forsch'; n: number } | { a: 'mal'; n: number } | { a: 'feuer'; n: number } | { a: 'fahrt'; n: number } | { a: 'fund'; n: number } | { a: 'leute' | 'haeuser' | 'auftrag' | 'beben' | 'segen' | 'reich'; n: number } | { a: 'hoch' | 'platz'; t: Typ; n: number };
export interface Ziel { text: string; wenn: Bedingung; lohn: Menge }
export const ZIELE: Ziel[] = [
  { text: 'Klicke auf Bäume oder halte sie gedrückt: 24 Holz', wenn: { a: 'ware', w: 'holz', n: 24 }, lohn: { holz: 4 } },
  { text: 'Baue einen Holzfäller nah an die Bäume', wenn: { a: 'bau', t: 'holzfaeller', n: 1 }, lohn: { holz: 6 } },
  { text: 'Baue einen Steinbruch neben Felsen', wenn: { a: 'bau', t: 'steinbruch', n: 1 }, lohn: { holz: 8, stein: 4 } },
  { text: 'Baue ein Wohnhaus, damit neue Leute kommen', wenn: { a: 'bau', t: 'haus', n: 1 }, lohn: { holz: 12, stein: 6 } },
  { text: 'Klicke ein Gebäude an und bringe es auf Stufe 5', wenn: { a: 'stufe', n: 5 }, lohn: { holz: 25, stein: 12 } },
  { text: 'Kaufe neues Land am Rand', wenn: { a: 'land', n: 2 }, lohn: { holz: 30, stein: 15 } },
  { text: 'Erforsche etwas', wenn: { a: 'forsch', n: 1 }, lohn: { holz: 40, stein: 20 } },
  { text: 'Baue einen Bauernhof auf freier Wiese', wenn: { a: 'bau', t: 'hof', n: 1 }, lohn: { korn: 40, holz: 15, stein: 90 } },
  { text: 'Baue ein Backhaus: Satte Leute arbeiten schneller', wenn: { a: 'bau', t: 'backhaus', n: 1 }, lohn: { brot: 60 } },
  { text: 'Baue einen zweiten Steinbruch, Stein ist jetzt knapp', wenn: { a: 'bau', t: 'steinbruch', n: 2 }, lohn: { holz: 30 } },
  { text: 'Baue ein Sägewerk', wenn: { a: 'bau', t: 'saegewerk', n: 1 }, lohn: { brett: 40 } },
  { text: 'Besitze 4 Stücke Land', wenn: { a: 'land', n: 4 }, lohn: { holz: 200, stein: 100 } },
  { text: 'Setze ein Trägerhaus zwischen deine Gebäude', wenn: { a: 'bau', t: 'traeger', n: 1 }, lohn: { brett: 40 } },
  { text: 'Baue ein zweites Sägewerk, Bretter sind bald knapp', wenn: { a: 'bau', t: 'saegewerk', n: 2 }, lohn: { brett: 60 } },
  { text: 'Baue einen Markt für Münzen', wenn: { a: 'bau', t: 'markt', n: 1 }, lohn: { muenze: 40, brett: 40 } },
  { text: 'Bringe ein Gebäude auf Stufe 10, dann verdoppelt es sich', wenn: { a: 'stufe', n: 10 }, lohn: { holz: 400, stein: 200, muenze: 40 } },
  { text: 'Besitze 6 Stücke Land', wenn: { a: 'land', n: 6 }, lohn: { muenze: 60 } },
  { text: 'Baue eine Kohlemine auf einen Berg', wenn: { a: 'bau', t: 'kohlemine', n: 1 }, lohn: { kohle: 60 } },
  { text: 'Baue eine Erzmine auf einen Berg', wenn: { a: 'bau', t: 'erzmine', n: 1 }, lohn: { erz: 60 } },
  { text: 'Baue eine Schmelze', wenn: { a: 'bau', t: 'schmelze', n: 1 }, lohn: { eisen: 25 } },
  { text: 'Lege den Grundstein des Grenzmals', wenn: { a: 'mal', n: 1 }, lohn: { muenze: 500 } },
  { text: 'Baue eine Kaserne', wenn: { a: 'bau', t: 'kaserne', n: 1 }, lohn: { staerke: 20 } },
  { text: 'Besitze 14 Stücke Land', wenn: { a: 'land', n: 14 }, lohn: { muenze: 3000 } },
  { text: 'Bringe ein Gebäude auf Stufe 50', wenn: { a: 'stufe', n: 50 }, lohn: { muenze: 6000 } },
  { text: 'Vollende das Grenzmal', wenn: { a: 'mal', n: 5 }, lohn: { muenze: 1e6 } },
  { text: 'Entzünde das Leuchtfeuer auf dem Grenzmal', wenn: { a: 'feuer', n: 1 }, lohn: { muenze: 5e7 } },
  { text: 'Lass ein Schiff von einer Fahrt heimkehren', wenn: { a: 'fahrt', n: 1 }, lohn: { muenze: 5e7 } },
  { text: 'Schließe eine fremde Insel an dein Reich an', wenn: { a: 'reich', n: 1 }, lohn: { muenze: 2e8 } },
  { text: 'Bringe das Leuchtfeuer auf Stufe 3', wenn: { a: 'feuer', n: 3 }, lohn: { muenze: 1e9 } },
  { text: 'Lass 10 Fahrten heimkehren', wenn: { a: 'fahrt', n: 10 }, lohn: { eisen: 1e9 } },
  { text: 'Finde 5 Fundstücke auf See', wenn: { a: 'fund', n: 5 }, lohn: { muenze: 5e9 } },
  { text: 'Bringe das Leuchtfeuer auf Stufe 6', wenn: { a: 'feuer', n: 6 }, lohn: { muenze: 5e10 } },
  { text: 'Schließe fünf fremde Inseln an', wenn: { a: 'reich', n: 5 }, lohn: { muenze: 1e11 } },
  { text: 'Errichte die Krone der See im Herz der See', wenn: { a: 'reich', n: 10 }, lohn: { muenze: 1e13 } },
];

/** Mützenfarben der Leute je Gebäude */
export const BERUFE: Record<Typ, string[]> = {
  holzfaeller: ['#4f8f3c', '#8f5a34'], steinbruch: ['#8a8f9e', '#6f7488'], haus: ['#8a6a48', '#c9584a', '#5f7488'], hof: ['#ffd95c', '#e5b03c'], fischer: ['#4f8fb0', '#3a6f90'], saegewerk: ['#d9682f', '#a5683a'], backhaus: ['#ffffff', '#fff0cc'],
  traeger: ['#6b4a3a', '#8a6a48', '#6f7f5a'], markt: ['#9a52b8', '#d8a03f'], kohlemine: ['#4a4a5e', '#f6be35'], erzmine: ['#8a5a3a', '#f6be35'], schmelze: ['#5a4a50', '#a04a34'], kaserne: ['#cfe0ee', '#a9bbd0'], steinkreis: ['#6fe0f2'],
  schaeferei: ['#ffffff', '#c8ee74'], weberei: ['#d96a8f', '#6a8fd9'], koehler: ['#4a4a5e', '#6b3f22'], lehmgrube: ['#b0683c', '#8a5a3a'], ziegelei: ['#d9582f', '#a04a34'], glashuette: ['#8fe0d8', '#4f9f98'], goldmine: ['#f6be35', '#8a5a3a'], goldschmied: ['#ffd95c', '#5a2f7d'], stahlwerk: ['#a9bbd0', '#5a4a50'], kristallhuette: ['#c89aff', '#6fe0f2'], badehaus: ['#ffffff', '#8fc4dc'], taucher: ['#3a6f90', '#ff9f6a'],
  jagdhuette: ['#4f7a34', '#8a5a34'], leuchtturm: ['#ffffff', '#3f7fd0'], windmuehle: ['#ffffff', '#f0dca8'], runenschmiede: ['#c48aff', '#4c465e'], herberge: ['#ffffff', '#c9584a'],
};

/** Besondere Inseln: eine erschwerte Regel, geschafft mit dem zweiten Abschnitt des Grenzmals, Lohn für immer */
export interface Aufgabe { id: string; name: string; regel: string; lohn: string; bild: Ware | 'leute' | 'land' | 'flocke' }
export const AUFGABE_MAL = 2;
export const AUFGABEN: Aufgabe[] = [
  { id: 'winter', name: 'Ewiger Winter', regel: 'Es bleibt immer Winter', lohn: 'Im Winter arbeitet alles doppelt so schnell', bild: 'flocke' },
  { id: 'klein', name: 'Kleine Insel', regel: 'Höchstens 9 Stücke Land', lohn: 'Neues Land kostet die Hälfte', bild: 'land' },
  { id: 'hunger', name: 'Hungerland', regel: 'Niemand wird satt', lohn: 'Satte Leute arbeiten doppelt statt anderthalbmal so schnell', bild: 'brot' },
  { id: 'einsam', name: 'Einsame Insel', regel: 'Nur halb so viele Leute', lohn: 'Ein Viertel mehr Leute', bild: 'leute' },
  { id: 'teuer', name: 'Teurer Grund', regel: 'Jedes weitere Gebäude einer Art kostet das 2,5-Fache', lohn: 'Weitere Gebäude werden langsamer teurer', bild: 'muenze' },
  { id: 'hand', name: 'Handarbeit', regel: 'Gebäude schaffen nur ein Drittel, deine Hände das Zwanzigfache', lohn: 'Von Hand sammelst du das Fünffache', bild: 'holz' },
];

// ---------- Meisterschaft ----------
/** Rang r braucht r mal r mal so viele Stufen, gezählt über alle Inseln */
export const MEISTER_STUFEN = 20, MEISTER_MAX = 20, MEISTER_PLUS = 0.1, MEISTER_LEUTE = 0.02, MEISTER_START = 4;
