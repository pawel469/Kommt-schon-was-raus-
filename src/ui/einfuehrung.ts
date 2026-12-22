// Erste Schritte: führt durch die Wirtschaft bis zum ersten Angriff
import { def } from '../sim/daten.ts';
import type { Rubrik, Typ } from '../sim/daten.ts';
import type { Welt } from '../sim/welt.ts';

export interface Schritt { titel: string; text: string; typen?: [Typ, number][]; fertig?: (w: Welt, v: number) => boolean; knopf?: string; aktion?: string }
export const SCHRITTE: Schritt[] = [
  { titel: 'Holz schlagen', text: 'Setze zwei Holzfäller dicht an den Wald. Deine Siedler bauen sie von allein.', typen: [['holzfaeller', 2]] },
  { titel: 'Bretter sägen', text: 'Ein Sägewerk macht aus Stämmen Bretter. Die brauchst du für jedes Gebäude.', typen: [['saegewerk', 1]] },
  { titel: 'Steine brechen', text: 'Der Steinmetz gehört neben die grauen Felsen.', typen: [['steinmetz', 1]] },
  { titel: 'Land gewinnen', text: 'Setze einen Wachturm an den Rand deines Landes, am besten Richtung Gebirge.', typen: [['wachturm', 1]] },
  { titel: 'Wald nachpflanzen', text: 'Ein Förster neben den Holzfällern sorgt dafür, dass das Holz nicht ausgeht.', typen: [['foerster', 1]] },
  { titel: 'Platz für Siedler', text: 'Freie Träger werden knapp. Ein Fachwerkhaus bringt 24 neue Siedler.', typen: [['hausmittel', 1]] },
  { titel: 'Essen für Bergleute', text: 'Baue eine Fischerhütte ans Ufer. Bergleute arbeiten nur mit Essen.', typen: [['fischer', 1]] },
  { titel: 'Erz suchen', text: 'Schicke deinen Geologen ins Gebirge. Er steckt Schilder: schwarz Kohle, rot Eisen, gelb Gold, weiß Granit.', knopf: 'Geologen schicken', aktion: 'sende:geologe',
    fertig: (w, v) => { let n = 0; for (let k = 0; k < w.n; k++) if (w.kundig[k]! & (1 << v)) n++; return n > 40; } },
  { titel: 'Bergwerke', text: 'Setze eine Kohlemine auf schwarze und eine Eisenmine auf rote Schilder.', typen: [['kohlemine', 1], ['eisenmine', 1]] },
  { titel: 'Eisen schmelzen', text: 'Die Eisenschmelze macht aus Erz und Kohle Eisen.', typen: [['eisenschmelze', 1]] },
  { titel: 'Waffen und Soldaten', text: 'Waffenschmiede und Kaserne: Aus Eisen und Kohle werden Schwerter, aus Trägern Soldaten.', typen: [['waffenschmiede', 1], ['kaserne', 1]] },
  { titel: 'Auf in den Kampf', text: 'Sammle rund zehn Soldaten und erobere einen feindlichen Turm. Im Winter kommst du übers Eis.', knopf: 'Zum Heer', aktion: 'tafel:heer', fertig: (w, v) => w.voelker.length < 2 || w.voelker[v]!.besiegte >= 5 },
];
export function stand(w: Welt, v: number, s: Schritt): { fertig: boolean; imBau: boolean; naechst: Typ | null; rubrik: Rubrik | null } {
  if (s.fertig) return { fertig: s.fertig(w, v), imBau: false, naechst: null, rubrik: null };
  let fertig = true, imBau = true, naechst: Typ | null = null;
  for (const [t, n] of s.typen!) {
    let f = 0, a = 0;
    for (const g of w.gebaeude.values()) if (g.v === v && g.typ === t) { a++; if (g.fertig) f++; }
    if (f < n) fertig = false;
    if (a < n) { imBau = false; naechst ??= t; }
  }
  return { fertig, imBau: imBau && !fertig, naechst, rubrik: naechst ? def(naechst).rubrik : null };
}
