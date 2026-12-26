// Wer im Kontor Aufträge aushängt und wozu. Der Grund richtet sich nach der Ware, ein paar Kunden gibt es nur auf ihrer Insel. Ausgesucht wird in fallwahl.ts
import type { Ware } from './daten.ts';

export const MEHR_KUNDEN = ['Der Nachtwächter', 'Ein Puppenspieler', 'Die Korbflechterin', 'Ein zerstreuter Magister', 'Eine Tanzlehrerin', 'Der Totengräber', 'Eine Hebamme', 'Ein Drachenforscher', 'Die Seifensiederin', 'Der Scherenschleifer'];
export const INSELKUNDEN: Record<string, readonly string[]> = {
  bluete: ['Die Blumenbinderin', 'Ein verschnupfter Imker', 'Die alte Schäferin'], wald: ['Der Baumhauswirt', 'Die Pilzsammlerin', 'Ein Seilmacher'], moor: ['Der Fährmann', 'Die Torfstecherin', 'Ein Froschkundler'], duenen: ['Der Sandhändler', 'Eine Kamelhirtin', 'Der Brunnenbauer'],
  nord: ['Die Eisfischerin', 'Ein Schlittenbauer', 'Der Mützenmacher'], ring: ['Die Perlentaucherin', 'Ein Krabbenzüchter', 'Der Strandwächter'], stein: ['Die Steinmetzin', 'Ein Echoforscher', 'Der Bergführer'], feuer: ['Die Schmiedin', 'Ein Glutwächter', 'Der Aschenkehrer'],
  grotte: ['Die Kristallstimmerin', 'Ein Fledermauszähler', 'Der Kerzenzieher'], herz: ['Eine Gesandte', 'Der Hofschneider', 'Eine Sternguckerin'], fest: ['Die Marketenderin', 'Ein Koch ohne Burg', 'Der Brückenwärter'],
};
/** Wozu jemand die Ware braucht. Nach Stärke fragt niemand */
export const GRUND: Partial<Record<Ware, readonly string[]>> = {
  holz: ['Der Winter kommt jedes Jahr so plötzlich.', 'Für ein Boot oder einen sehr großen Löffel.', 'Der Ofen frisst mehr als die Kinder.', 'Mein Zaun ist weggelaufen, samt Ziege.'],
  stein: ['Die Mauer soll höher. Der Hund springt besser.', 'Für eine Treppe, hoffentlich nach oben.', 'Ich baue einen Kreis. Frag bitte nicht.', 'Der Kamin steht nur noch aus Gewohnheit.'],
  korn: ['Die Hühner haben abgestimmt.', 'Meine Mühle klappert leer.', 'Die Mäuse waren schneller als ich.', 'Für die Saat und ein bisschen fürs Brot.'],
  brot: ['Es kommen mehr Gäste, als ich Stühle habe.', 'Hunger kann man nicht anschreiben.', 'Die Mannschaft schaut schon die Stiefel an.', 'Für ein Fest oder für Dienstag.'],
  brett: ['Ich brauche ein Regal für meine Regale.', 'Die Brücke hat eine Lücke, genau in der Mitte.', 'Für eine Bühne. Der Vorhang ist schon da.', 'Der Boden knarrt nicht mehr. Er ist weg.'],
  kohle: ['Die Öfen sind kalt, und der Schmied schmollt.', 'Meine Suppe kocht seit gestern fast.', 'Zum Heizen. Mit dem Rest wird gezeichnet.'],
  erz: ['Es ist schwer. Genau das gefällt mir.', 'Für eine Glocke, aber eine leise.', 'Der Schmelzer sagt, er könne mehr.'],
  eisen: ['Vierzig Hufe und kein einziges Hufeisen.', 'Man hat nie genug Nägel.', 'Der Anker war wohl zu leicht.'],
  muenze: ['Ich zahle gern, nur nicht mit Geld.', 'Mein Beutel hatte ein Loch. Ich habe es gefunden.', 'Der Zöllner nimmt keine Rüben mehr.'],
  wolle: ['Zwölf Enkel, vierundzwanzig Füße.', 'Für ein Kissen, in dem man verschwinden kann.', 'Ich stricke und kann nicht aufhören.'],
  tuch: ['Mein Segel hat mehr Himmel als Stoff.', 'Für Vorhänge. Die Nachbarn winken zu viel.', 'Das Zelt ist im Sturm allein weitergereist.'],
  ton: ['Der letzte Krug hat den Streit nicht überlebt.', 'Für Töpfe und diesmal passende Deckel.', 'Ich forme Köpfe. Deiner wäre auch dabei.'],
  ziegel: ['Mein Dach hat eine schöne Aussicht, von innen.', 'Für einen Schornstein, der nicht hustet.', 'Mir fehlt genau einer. Und der ganze Rest.'],
  glas: ['Ein Fenster nach Süden und eins zum Angeben.', 'Für Linsen. Ich will sehen, wer da winkt.', 'Bitte vorsichtig tragen. Ich schaue weg.'],
  gold: ['Für einen Zahn. Er soll auffallen.', 'Der Rahmen ist fertig, das Bild kommt noch.', 'Ich verspreche, nicht hineinzubeißen.'],
  schmuck: ['Ich habe einen Hochzeitstag vergessen. Den dritten.', 'Die Elster ist meine beste Kundin.', 'Leere Truhen sehen so traurig aus.'],
  stahl: ['Mein Messer schneidet nur noch Grimassen.', 'Die Säge hat aufgegeben, der Baum nicht.', 'Ich brauche etwas, das länger hält als ich.'],
  kristall: ['Er soll singen, notfalls summen.', 'Für ein Licht, das nicht tropft.', 'Ich sammle Dinge, die zurückschauen.'],
};
/** Wer schon öfter beliefert wurde */
export const NOCHMAL: readonly string[] = ['Wie beim letzten Mal, bitte. Das war gut.', 'Ich schon wieder. Du lieferst eben.', 'Für dich lasse ich die anderen stehen.', 'Man kennt sich, also ohne viele Worte.', 'Meine Schwester fragt auch schon nach dir.', 'Ich habe allen von dir erzählt. Fast allen.'];
