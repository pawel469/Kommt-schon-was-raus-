// Was still in der Chronik steht, klingt nicht jedes Mal gleich. Der Inhalt bleibt derselbe
import { HINDERNISSE } from './huerden.ts';
import type { Stand } from './regeln.ts';

const TRUHE = ['Eine Truhe unter Wurzeln. Der Schlüssel steckte noch', 'Beim Graben auf Holz gestoßen. Es war eine Truhe', 'Neues Land, alte Truhe. Sie war nicht leer', 'Jemand hat hier eine Truhe vergessen. Danke', 'Eine Truhe mit Schloss, aber ohne Rückwand', 'Unter dem Moos lag eine volle Truhe', 'Der Hund hat eine Truhe gefunden. Er wollte einen Knochen', 'Eine Truhe, zwei Spinnen, reiche Beute'];
const DORF = ['Das Nachbardorf macht mit', 'Noch ein Dorf gehört jetzt dazu', 'Ein Dorf hat abgestimmt und kommt zu dir', 'Hinter dem Hügel wohnten Leute. Sie packen mit an', 'Ein Weiler mit neun Häusern schließt sich an', 'Ein Dorf bringt seine Leute, Hühner und Meinungen mit'];
const HEIMKEHR = ['Der Smutje bleibt vorerst an Land', 'Alle sind braun gebrannt und reden zu laut', 'Die Möwe an Bord wollte nicht mehr weg', 'Es roch bis zum Markt nach Fisch', 'Der Steuermann schwankt noch', 'Unterwegs gab es Wellen und sehr viel Zwieback', 'Die Segel haben ein Loch mehr als vorher'];
const HUERDE: Record<string, string[]> = {
  dornen: ['Das Dickicht ist weg, drei Handschuhe auch', 'Hinter den Dornen ging es ganz normal weiter'], geroell: ['Der Steinschlag ist jetzt eine ordentliche Mauer', 'Stein für Stein beiseite, der letzte war der größte'], baer: ['Der Bär hat gefrühstückt und ist umgezogen', 'Die Bärenhöhle ist frei. Es riecht noch nach Bär'], sumpf: ['Über den Morast führen Bretter und ein Schild: Nicht springen', 'Der Morast hat nachgegeben, nach dem vierten Brett'], schlucht: ['Die Schlucht hat jetzt eine Brücke und einen Echoplatz', 'Über die Schlucht geht man jetzt, statt zu rufen'],
};
const eins = (l: string[], z: Stand): string => { const da = z.chronik.map((c) => c[1]), n = l.filter((t) => !da.includes(t)), m = n.length ? n : l; return m[(Math.random() * m.length) | 0]!; };
/** Gleich zweimal hintereinander dasselbe bleibt eine Zeile, sonst sucht es sich Worte, die gerade nicht in der Chronik stehen */
export function erzaehle(z: Stand, art: string, text: string): string {
  const huerde = HINDERNISSE.find((h) => h.weg === text), rest = text.split(': ')[1] ?? '', l = art === 'truhe' ? [text, ...TRUHE] : art === 'dorf' ? [text, ...DORF.map((t) => `${t}: ${rest}`)] : art === 'heimkehr' ? HEIMKEHR.map((t) => `${text}. ${t}`) : art === 'huerde' && huerde ? [text, ...HUERDE[huerde.id]!] : [text];
  const oben = z.chronik[0]?.[1]; return oben && l.includes(oben) ? oben : eins(l, z);
}
