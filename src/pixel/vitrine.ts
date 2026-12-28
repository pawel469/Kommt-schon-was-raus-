// Was man heimgebracht hat, steht im Dorf: Fundstücke im Schaukasten vor dem Grenzmal, Trophäen vom Sockel an der Burgmauer. Hier stehen Orte und Worte
import { FESTLAND } from './festland.ts';
import { GEGNER } from './gegner.ts';
import { FUNDE } from './hafen.ts';
import { gewaehlt } from './halle.ts';
import { INSELN, inselVon } from './reich.ts';
import type { Spiel } from './regeln.ts';
import { TROPHAEEN, trophaee } from './trophaeen.ts';

const F = 16;
/** Der Streifen vor dem Grenzmal ist ohnehin kein Bauplatz (imHof), darum kostet der Kasten nichts */
export const KASTEN = { x: 47, y: 49, b: 2, spalten: 4, zelle: 7, links: 47 * F + 1, oben: 49 * F - 9 } as const;
/** Mit dem ersten Fundstück steht der Kasten da. In alten Spielständen kann dort noch ein Haus stehen, dann nicht */
export const kastenDa = (s: Spiel): boolean => s.z.hafen.funde.length > 0 && !s.hausAuf(KASTEN.x, KASTEN.y) && !s.hausAuf(KASTEN.x + 1, KASTEN.y);
export const imKasten = (s: Spiel, x: number, y: number): boolean => y === KASTEN.y && x >= KASTEN.x && x < KASTEN.x + KASTEN.b && kastenDa(s);
/** Fußpunkte an der Mauer, links und rechts vom Tor */
export const MAUERPLATZ = [[696, 742], [707, 742], [744, 742], [733, 742], [685, 742]] as const;

/** Von welcher Fahrt, in der Reihenfolge von REISEN */
const FAHRT = ['Kam mit einem Schiff von der Sandbank', 'Kam mit einem Schiff von der Nebelbank', 'Kam mit einem Schiff aus der Korallenbucht', 'Kam mit einem Schiff aus der Versunkenen Stadt', 'Kam mit einem Schiff vom Ende der Karte'];
const fundHer = (s: Spiel, id: string): string => FAHRT[s.z.hafen.woher[id] ?? -1] ?? 'Kam mit einem Schiff übers Meer';
const SIEG: Record<string, string> = {
  dornen: 'Den ließ das Dornenmaul beim Welken fallen', woelfe: 'Ein Frostwolf biss in die Mauer, und der Zahn blieb stecken', riese: 'Vom Steinriesen. Er sagt, er hat noch eins', hain: 'Den gab dir der Alte Hain mit, samt Topf',
  hummel: 'Von der Hummelkönigin, als Entschuldigung für den Lärm', keiler: 'Der Rindenkeiler hat ihn ausgegraben und dann vergessen', krake: 'Die Moorkrake hat es gefüllt. Das Fass war deins', wurm: 'Lag im Sand, als der Dünenwurm verschwand',
  baer: 'Fiel dem Gletscherbären aus dem Fell', krabbe: 'Die Korallenkrabbe hat sie verloren, beim Weglaufen zur Seite', schlange: 'Den trug die Geröllschlange auf dem Kopf', molch: 'Der Glutmolch hat geniest, und jemand hielt die Schale hin',
  spinne: 'Von der Kristallspinne, Handarbeit mit acht Beinen', wal: 'Das ließ der Uralte der Tiefe am Strand zurück', rabea1: 'Die verlor ein Rabe bei Rabeas erstem Angriff', vogel: 'Der Donnervogel hat danebengezielt, genau ins Glas',
  rabea2: 'Der blieb von Rabeas zweitem Angriff übrig', rabea3: 'Den hat Rabea abgesetzt und hiergelassen',
};
/** Ein Wink für das, was noch fehlt, ohne es beim Namen zu nennen */
const WINK: Record<string, string> = {
  flasche: 'Da hat dir jemand geschrieben', kompass: 'Er hat Heimweh und zeigt es auch', muschel: 'Das muss man sich ans Ohr halten', krone: 'Der Träger hatte Schuppen', anker: 'Für sehr kleine Schiffe', glocke: 'Unter Wasser hört sie keiner',
  stern: 'Das kam von ganz oben und liegt jetzt ganz unten', schluessel: 'Damit geht etwas auf, nur was?', fernrohr: 'Damit rückt alles näher', ei: 'Bitte warm halten', maske: 'Hat gut lachen', uhr: 'Läuft und läuft und kommt nicht an',
};
/** Kennt man die Insel schon? Dann darf ihr Name fallen */
const kennt = (s: Spiel, id: string): boolean => (id === FESTLAND.id ? !!s.z.krone || !!s.z.feld : s.z.reich.includes(id) || s.z.insel === id || !!inselVon(id)?.nach.every((q) => s.z.reich.includes(q)));

export interface Stueck { art: 'fund' | 'troph'; id: string; da: boolean }
/** Welches Stück liegt unter dem Punkt? Leere Fächer im Kasten zählen mit */
export function stueckBei(s: Spiel, x: number, y: number): Stueck | undefined {
  if (s.z.kampf?.tobt || s.tobt()) return undefined; const i = s.z.schatz.auf.findIndex((_, n) => { const q = MAUERPLATZ[n]; return q && Math.abs(x - q[0]) < 6 && y > q[1] - 16 && y < q[1] + 3; }); if (i >= 0) return { art: 'troph', id: s.z.schatz.auf[i]!, da: true };
  if (!kastenDa(s) || x < KASTEN.links - 1 || x > KASTEN.links + 31 || y < KASTEN.oben - 5 || y > KASTEN.oben + 26) return undefined; const klemme = (v: number, max: number): number => Math.max(0, Math.min(max, Math.floor(v / KASTEN.zelle)));
  const f = FUNDE[klemme(y - KASTEN.oben, 2) * KASTEN.spalten + klemme(x - KASTEN.links - 1, KASTEN.spalten - 1)]!; return { art: 'fund', id: f.id, da: s.z.hafen.funde.includes(f.id) };
}
export const stueckName = (q: Stueck): string => (q.da ? (q.art === 'fund' ? FUNDE.find((f) => f.id === q.id)!.name : trophaee(q.id)!.name) : 'Hier fehlt noch etwas');
export const stueckSatz = (s: Spiel, q: Stueck): string => (q.art === 'fund' ? (q.da ? fundHer(s, q.id) : WINK[q.id]!) : q.da ? SIEG[q.id]! : trophaeenWink(s, q.id));
export function stueckSpricht(s: Spiel, a: { t: number; spruch: { o: { x: number; y: number }; name: string; satz: string; ab: number } | null }, q: Stueck): void {
  const n = s.z.schatz.auf.indexOf(q.id), i = FUNDE.findIndex((f) => f.id === q.id), o = q.art === 'troph' ? { x: MAUERPLATZ[n]![0], y: MAUERPLATZ[n]![1] - 2 } : { x: KASTEN.links + 4 + (i % KASTEN.spalten) * KASTEN.zelle, y: KASTEN.oben + 14 }; a.spruch = { o, name: stueckName(q), satz: stueckSatz(s, q), ab: a.t };
}
function trophaeenWink(s: Spiel, id: string): string {
  const ort = GEGNER.find((g) => g.id === id)!.ort; if (!ort) return 'Das hat jemand, der gleich nebenan wohnt'; if (!kennt(s, ort)) return 'Das hat jemand, den du noch nicht kennst'; return `Das hat jemand an diesem Ort: ${ort === FESTLAND.id ? FESTLAND.name : inselVon(ort)!.name}`;
}

// ---------- Regale in den Tafeln ----------
/** Ein Schrank mit allen Plätzen, vollen wie leeren, darunter genau eine Karte: die zum gewählten Stück. an: leuchtet, steht also auf einem Sockel oder ist bezahlbar */
export interface Platz { id: string; bild?: string; name: string; da: boolean; an?: boolean; /** statt eines Bilds */ inhalt?: string; karte: () => string }
export function schrank(wand: string, l: Platz[], sonst?: string): string {
  const id = gewaehlt(wand, l.map((q) => q.id), sonst), w = l.find((q) => q.id === id);
  return `<div class="schrank ${wand}">${l.map((q) => `<button data-wand="${wand}:${q.id}" class="${q.da ? 'da' : ''}${q.an ? ' oben' : ''}${q === w ? ' an' : ''}" aria-pressed="${q === w}" aria-label="${q.name}" title="${q.name}">${q.inhalt ?? (q.bild ? `<img src="${q.bild}" alt="">` : '<b>?</b>')}</button>`).join('')}</div>${w ? w.karte() : ''}`;
}
/** Die Karte zu einem leeren Platz */
export const leerkarte = (kopf: string, q: Leer): string => `<div class="karte ${q.bild ? 'klein-bild' : 'schmal'} zu">${q.bild ? `<img src="${q.bild}" alt="">` : ''}<h3>${kopf}</h3><p>${q.wink}</p></div>`;
/** Ein leerer Platz: bild fehlt, wenn noch nicht einmal der Umriss verraten wird */
export interface Leer { id: string; bild?: string; wink: string }
let offen = '';
/** Angetippt: Der Wink steht unter dem Regal, noch einmal tippen klappt ihn weg */
export const zeigeWink = (id: string): void => { offen = offen === id ? '' : id; };
export function leerregal(kopf: string, rat: string, l: Leer[], art = ''): string {
  if (!l.length) return ''; const da = l.find((q) => q.id === offen);
  return `<div class="karte fernregal ${art}"><h3>${kopf}</h3><div>${l.map((q) => `<button data-wink="${q.id}" class="${q === da ? 'an' : ''}" aria-label="Leerer Platz">${q.bild ? `<img src="${q.bild}" alt="">` : '<b>?</b>'}</button>`).join('')}</div><p class="klein">${da ? da.wink : rat}</p></div>`;
}
export const fehlendeFunde = (s: Spiel, bild: (id: string) => string): Leer[] => FUNDE.filter((f) => !s.z.hafen.funde.includes(f.id)).map((f) => ({ id: 'fund-' + f.id, bild: bild(f.id), wink: WINK[f.id]! }));
export const fehlendeTrophaeen = (s: Spiel, bild: (id: string) => string): Leer[] => TROPHAEEN.filter((t) => !s.z.wesen.includes(t.id)).map((t) => { const ort = GEGNER.find((g) => g.id === t.id)!.ort; return { id: 'troph-' + t.id, ...(!ort || kennt(s, ort) ? { bild: bild(t.id) } : {}), wink: trophaeenWink(s, t.id) }; });
/** Orte ohne Ansichtskarte. Unbekannte bleiben ein Fragezeichen */
export const fehlendeKarten = (s: Spiel, hat: (id: string) => boolean): Leer[] => [...INSELN, FESTLAND].filter((q) => !hat(q.id)).map((q) => ({ id: 'ort-' + q.id, ...(kennt(s, q.id) ? { bild: LEERE_KARTE } : {}), wink: kennt(s, q.id) ? `Hier fehlt eine Karte von diesem Ort: ${q.name}` : 'Hier war noch niemand von euch' }));
/** Ein leerer Rahmen mit Horizont */
const LEERE_KARTE = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges"><path d="M1 3h14v10H1zM2 4v8h12V4zM3 9h2V8h2V7h2v1h2v1h2v1H3z" fill-rule="evenodd"/></svg>');
