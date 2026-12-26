// Was die Leute sagen, wenn man sie antippt: ein Name und ein trockener Satz. Bringt nichts, steht nirgends sonst
import type { Figur, Stunde } from './alltag.ts';
import type { Typ } from './daten.ts';

export const FRAUEN = ['Gerda', 'Hedwig', 'Ottilie', 'Wiebke', 'Frauke', 'Adelheid', 'Grete', 'Irmgard', 'Runa', 'Tilda', 'Swantje', 'Walburga'], MAENNER = ['Bertram', 'Eckart', 'Gunther', 'Hartmut', 'Jost', 'Konrad', 'Ludolf', 'Oswin', 'Rufus', 'Siegbert', 'Till', 'Wendelin'];
export const KINDER = ['Ich bin gar nicht müde. Nie.', 'Wer zuerst am Brunnen ist!', 'Der Hund hat angefangen.', 'Ich werde mal König. Oder Bäcker.', 'Hast du meinen Zahn gesehen?'];
export const ALTE = ['Früher war der Weg länger.', 'Ich gehe nicht langsam. Ich gucke gründlich.', 'Mein Knie sagt Regen. Es sagt immer Regen.', 'Den Baum da kannte ich schon als Strauch.', 'Setz dich. Ach nein, das ist meine Bank.'];
export const REGEN = ['Nass ist auch nur eine Meinung.', 'Der Garten freut sich. Ich nicht.', 'Ich bin nicht aus Zucker. Aber aus Wolle.'];
export const WINTERS = ['Die Nase ist noch dran. Ich habe nachgesehen.', 'Schnee ist Regen mit guten Manieren.', 'Im Sommer war es mir auch nicht recht.'];
export const ABENDS = ['Feierabend. Das schönste Handwerk.', 'Wenn das Licht brennt, gibt es Suppe.', 'Morgen ist auch noch Arbeit da.'];
export const WACHE = ['Alles ruhig. So soll es bleiben.', 'Ich habe eine Eule verhört. Sie schweigt.', 'Wer da? Ach, du bist es.'];
export const MITTAGS = ['Ich stehe hier nicht herum. Ich mache Pause.', 'Man hört ja so einiges.', 'Heute gibt es Eintopf. Gestern auch.', 'Weitersagen darf ich es nicht. Also hör zu.'];
export const STAUNEN = ['Gestern war hier noch Wiese.', 'Schön gerade. Fast.', 'Die Tür ist auf der richtigen Seite. Guter Anfang.'];
export const HUT = ['Der Hut will zum Meer.', 'Halt! Der war teuer!'];
export const IMMER = ['Schöner Tag. Man muss ihn nur lassen.', 'Ich wollte etwas holen. Was, fällt mir noch ein.', 'Die Hühner schauen heute so streng.', 'Links am Haus steht ein Eimer. Frag nicht.', 'Man grüßt sich hier. Also: guten Tag.', 'Ich laufe nur. Das ist auch Arbeit.'];
/** Je Beruf ein eigener Satz */
export const BERUF: Partial<Record<Typ, string>> = {
  holzfaeller: 'Der Baum war müde. Ich habe geholfen.', steinbruch: 'Der Stein hat angefangen, hart zu sein.', hof: 'Das Korn wächst auch, wenn man nicht hinsieht.', fischer: 'Der große ist noch da drin.', saegewerk: 'Aus krumm mache ich gerade. Meistens.', backhaus: 'Das Loch im Brot ist umsonst.', traeger: 'Leer ist die Kiste auch nicht leicht.', markt: 'Für dich zum gleichen Preis wie für alle.', kohlemine: 'Ich bin nicht schmutzig. Das ist Kohle.',
  erzmine: 'Unten ist es dunkel. Oben ist es laut.', goldmine: 'Gold gefunden? Ich? Welches Gold?', schmelze: 'Mir ist nie kalt.', kaserne: 'Ich passe auf. Auch auf dich.', schaeferei: 'Ich habe gezählt. Dann bin ich eingeschlafen.', weberei: 'Der Faden ist nicht verloren. Nur verlegt.', koehler: 'Der Rauch zieht immer zu mir.', lehmgrube: 'Der Stiefel steckt noch drin.', ziegelei: 'Einer ist immer schief. Den nehme ich selbst.',
  glashuette: 'Bitte nicht niesen.', stahlwerk: 'Zweimal schlagen, einmal schauen.', badehaus: 'Hinter den Ohren auch.', taucher: 'Unten ist es nass. Oben heute nicht.', jagdhuette: 'Der Hirsch hat mich zuerst gesehen.', leuchtturm: 'Das Licht ist an. Mehr mache ich nicht.', windmuehle: 'Kein Wind, kein Mehl. Kein Mehl, kein Ärger.',
};
/** In welcher Lage man jemanden antrifft */
export interface Fall { art: Figur['art']; typ: Typ | ''; std: Stunde; nass: boolean; winter: boolean; wache: boolean; wohin: string }
/** Welche Sätze jetzt passen, die treffendsten zuerst */
export function worte(q: Fall): string[] {
  if (q.wohin === 'hut') return HUT; if (q.wohin === 'staunen') return STAUNEN; if (q.wache && q.std === 'nacht') return WACHE; if (q.nass) return REGEN; if (q.art === 'kind') return KINDER; if (q.art === 'alt') return ALTE; const b = q.typ ? BERUF[q.typ] : undefined; if (q.wohin === 'arbeit' && b) return [b];
  return [...(b ? [b] : []), ...(q.std === 'abend' || q.std === 'nacht' ? ABENDS : q.std === 'mittag' ? MITTAGS : []), ...(q.winter ? WINTERS : []), ...IMMER];
}
let letzter = '';
/** Einer davon, aber nicht zweimal derselbe hintereinander */
export function satz(q: Fall): string { const l = worte(q), m = l.length > 1 ? l.filter((t) => t !== letzter) : l; return (letzter = m[(Math.random() * m.length) | 0]!); }
export const namen = (n: number, frau: boolean): string => { const l = frau ? FRAUEN : MAENNER; return l[(n >> 1) % l.length]!; };
