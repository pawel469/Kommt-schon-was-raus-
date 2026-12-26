// Der Kartentisch: Nach dem Weltreich legt man sich die nächste Insel selbst zusammen, aus Landschaft, Laune, Bewohnern und Lohn. Jedes Kärtchen hilft und stört zugleich.
// Die Fahrt läuft wie eine Prüfung: Daheim wartet alles. Die Regeln der fremden Inseln, der Prüfungen und der besonderen Inseln treffen hier zum ersten Mal aufeinander
import { DEF, ZIELE } from './daten.ts';
import type { Typ } from './daten.ts';
import { zufall } from './karte.ts';
import { neuerStand } from './regeln.ts';
import type { Antwort, Spiel, Stand } from './regeln.ts';
import { UNHEIL } from './unheil.ts';

export type Platz = 0 | 1 | 2 | 3;
export type Idee = 'neu' | 'stufe' | 'land' | 'idee' | 'leute' | 'hieb' | 'burg';
/** plus und minus stehen auf dem Kärtchen. mut: wie schwer es die Fahrt macht. mal und idee: Faktoren, die nur auf dieser Fahrt gelten */
export interface Kaertchen { id: string; platz: Platz; name: string; plus: string; minus: string; mut: number; mal?: Partial<Record<Typ | 'alles', number>>; idee?: Partial<Record<Idee, number>>; /** kennt die Gebäude dieser Insel */ von?: string; /** so heißt die Regel bei den besonderen Inseln */ aufgabe?: string }
export const PLAETZE = ['Landschaft', 'Laune', 'Bewohner', 'Lohn'] as const;
const MINEN = { kohlemine: 0.5, erzmine: 0.5 };
export const KAERTCHEN: Kaertchen[] = [
  { id: 'heim', platz: 0, name: 'Vertraute Küste', plus: 'Neues Land kostet ein Viertel weniger', minus: 'Hier überrascht dich nichts mehr', mut: 0, idee: { land: 0.75 } },
  { id: 'bluete', platz: 0, name: 'Blütenwiesen', plus: 'Höfe und Schäfereien schaffen doppelt so viel', minus: 'Zu viele Bienen: Steinbrüche und Minen schaffen die Hälfte', mut: 2, mal: { ...MINEN, steinbruch: 0.5 } },
  { id: 'wald', platz: 0, name: 'Tiefer Wald', plus: 'Holzfäller schaffen doppelt so viel, Köhlereien gibt es auch', minus: 'Kein Berg, also keine Minen', mut: 1 },
  { id: 'moor', platz: 0, name: 'Weiches Moor', plus: 'Weitere Gebäude werden viel langsamer teurer', minus: 'Nichts wächst über Stufe 25', mut: 2 },
  { id: 'duenen', platz: 0, name: 'Dünenmeer', plus: 'Märkte bringen dreimal so viel', minus: 'Höfe schaffen nur die Hälfte', mut: 1 },
  { id: 'nord', platz: 0, name: 'Eisküste', plus: 'Badehäuser wärmen, und Holzfäller sind flott', minus: 'Alle Häuser verheizen Holz, und es bleibt Winter', mut: 1 },
  { id: 'ring', platz: 0, name: 'Muschelkranz', plus: 'Land kostet die Hälfte, Fischer fangen fünfmal so viel', minus: 'Das meiste davon ist Wasser', mut: 2 },
  { id: 'stein', platz: 0, name: 'Felsenrücken', plus: 'Steinbrüche und Minen schaffen dreimal so viel, gebaut wird auch auf Fels', minus: 'Holzfäller schaffen die Hälfte', mut: 1, mal: { holzfaeller: 0.5 } },
  { id: 'feuer', platz: 0, name: 'Aschenkegel', plus: 'Nach jedem Beben schafft alles eine Minute lang das Dreifache', minus: 'Alle drei Minuten bebt es, und statt Wasser gibt es Lava', mut: 1 },
  { id: 'grotte', platz: 0, name: 'Leuchtende Höhle', plus: 'Der Segen wirkt sechsfach und kommt doppelt so oft', minus: 'Höfe schaffen nur die Hälfte', mut: 1 },

  { id: 'still', platz: 1, name: 'Schönes Wetter', plus: 'Es ist einfach schön', minus: 'Davon wird man nicht mutiger', mut: 0 },
  { id: 'frost', platz: 1, name: 'Dauerfrost', plus: 'Auf Eis rutscht es gut: Trägerhäuser helfen doppelt so weit', minus: 'Immer Winter, Höfe und Fischer schaffen wenig', mut: 1 },
  { id: 'nacht', platz: 1, name: 'Mondschein', plus: 'Nachts denkt es sich besser: Ideen kosten die Hälfte', minus: 'Voll arbeitet man nur nah an der Burg und bei Trägerhäusern', mut: 2, idee: { idee: 0.5 } },
  { id: 'land', platz: 1, name: 'Handtuchgröße', plus: 'Aufwerten kostet ein Drittel weniger', minus: 'Höchstens 9 Stücke Land', mut: 1, idee: { stufe: 2 / 3 } },
  { id: 'fuenfzehn', platz: 1, name: 'Niedrige Wolken', plus: 'Neue Gebäude kosten die Hälfte', minus: 'Gebäude wachsen höchstens bis Stufe 15', mut: 2, idee: { neu: 0.5 } },
  { id: 'haende', platz: 1, name: 'Ewiger Sonntag', plus: 'Alle sind ausgeruht und arbeiten ein Viertel schneller', minus: 'Von Hand sammeln geht nicht', mut: 1, mal: { alles: 1.25 } },
  { id: 'hunger', platz: 1, name: 'Fastenzeit', plus: 'Niemand isst, und Märkte bringen dreimal so viel', minus: 'Niemand wird satt', mut: 1, mal: { markt: 3 }, aufgabe: 'hunger' },
  { id: 'teuer', platz: 1, name: 'Sammelwut', plus: 'Jede Gebäudeart, die du hast, macht alles 5 % schneller', minus: 'Das zweite und jedes weitere Gebäude einer Art wird schneller teuer', mut: 1, aufgabe: 'teuer' },
  { id: 'einsam', platz: 1, name: 'Einsamkeit', plus: 'Man hat seine Ruhe: Alles arbeitet anderthalbmal so schnell', minus: 'Nur halb so viele Leute', mut: 3, mal: { alles: 1.5 }, aufgabe: 'einsam' },

  { id: 'familie', platz: 2, name: 'Die Großfamilie', plus: 'Ein Viertel mehr Leute, alles Cousins', minus: 'Jeder hat eine Meinung: Ideen kosten die Hälfte mehr', mut: 1, idee: { leute: 1.25, idee: 1.5 } },
  { id: 'nomaden', platz: 2, name: 'Die Nomaden', plus: 'Neues Land kostet ein Drittel weniger', minus: 'Sie bleiben ungern: Aufwerten kostet ein Viertel mehr', mut: 1, idee: { land: 2 / 3, stufe: 1.25 } },
  { id: 'schneider', platz: 2, name: 'Die Schneiderzunft', plus: 'Bringt Schäferei und Weberei mit', minus: 'Ruß stört: Köhlereien und Kohleminen schaffen die Hälfte', mut: 2, von: 'bluete', mal: { koehler: 0.5, kohlemine: 0.5 } },
  { id: 'imker', platz: 2, name: 'Die Imkerinnen', plus: 'Höfe und Backhäuser schaffen doppelt so viel', minus: 'Bäume sind ihnen heilig: Holzfäller schaffen die Hälfte', mut: 1, mal: { hof: 2, backhaus: 2, windmuehle: 2, holzfaeller: 0.5 } },
  { id: 'maurer', platz: 2, name: 'Die Maurer', plus: 'Bringen Lehmgrube und Ziegelei mit', minus: 'Mittagspause: Sägewerke schaffen ein Viertel weniger', mut: 2, von: 'moor', mal: { saegewerk: 0.75 } },
  { id: 'glaeser', platz: 2, name: 'Die Glasbläser', plus: 'Bringen die Glashütte mit und dazu den Köhler', minus: 'Sie holen viel Luft: Alles arbeitet ein Zehntel langsamer', mut: 2, von: 'duenen', mal: { alles: 0.9 } },
  { id: 'zirkus', platz: 2, name: 'Der Wanderzirkus', plus: 'Neue Gebäude kosten ein Viertel weniger', minus: 'Jongleure: Aufwerten kostet ein Viertel mehr', mut: 1, von: 'nord', idee: { neu: 0.75, stufe: 1.25 } },
  { id: 'einsiedlerin', platz: 2, name: 'Die Einsiedlerin', plus: 'Gibt gute Ratschläge: Aufwerten kostet ein Viertel weniger', minus: 'Mehr als 14 Gebäude sind ihr zu laut', mut: 2, idee: { stufe: 0.75 } },
  { id: 'jagd', platz: 2, name: 'Die Nachtwache', plus: 'Jedes bezwungene Unheil bringt 25 Grenzsteine für mehr Schutz', minus: 'Unheil kommt achtmal so oft', mut: 1 },
  { id: 'mond', platz: 2, name: 'Der Mondchor', plus: 'Steinbrüche schaffen doppelt so viel, da hallt es schön', minus: 'Es wird viel geprobt: Alles arbeitet ein Zehntel langsamer', mut: 2, mal: { steinbruch: 2, alles: 0.9 } },

  { id: 'fund', platz: 3, name: 'Offene Augen', plus: 'Du findest ein Kärtchen mehr', minus: 'Sonst gibt es nichts', mut: 0 },
  { id: 'doppelt', platz: 3, name: 'Großes Versprechen', plus: 'Du findest zwei Kärtchen mehr', minus: 'Dafür wünschen sie sich ein gutes Stück mehr', mut: 1 },
  { id: 'perlen', platz: 3, name: 'Perlenschnur', plus: 'Je Mut 15 Perlen', minus: 'Der Strand ist beliebt: Neues Land kostet die Hälfte mehr', mut: 1, idee: { land: 1.5 } },
  { id: 'siegel', platz: 3, name: 'Siegelwachs', plus: 'Je Mut 6 Siegel', minus: 'Papierkram: Ideen kosten die Hälfte mehr', mut: 1, idee: { idee: 1.5 } },
  { id: 'wind', platz: 3, name: 'Rückenwind', plus: 'Daheim arbeitet danach alles je Mut drei Minuten lang doppelt so schnell', minus: 'Hier kommt er von vorn: Alles arbeitet ein Zehntel langsamer', mut: 1, mal: { alles: 0.9 } },
];
export const kaertchen = (id: string): Kaertchen | undefined => KAERTCHEN.find((k) => k.id === id);
const ANFANG = ['heim', 'bluete', 'still', 'haende', 'familie', 'nomaden', 'fund'];

/** Was die Bewohner sich wünschen: wie viel, und wie viel beim Großen Versprechen */
export interface Wunschziel { text: (n: string) => string; hat: (s: Spiel) => number; n: number; mehr: number; tipp: string; /** Liegt eines dieser Kärtchen dabei, fällt der Wunsch kleiner aus: Es nimmt genau das weg, was er braucht */ klein?: Record<string, number> }
const LEISE = 14, KUNST = 15;
export const kuenste = (s: Spiel): number => new Set(s.z.haeuser.filter((h) => h.st >= KUNST || h.typ === 'steinkreis').map((h) => h.typ)).size;
export const WUENSCHE: Record<string, Wunschziel> = {
  familie: { text: (n) => `Habe Platz für ${n} Leute`, hat: (s) => s.leute(), n: 350, mehr: 400, tipp: 'Wohnhäuser, und zwar viele.', klein: { fuenfzehn: 0.65, land: 0.85, einsam: 0.6 } },
  nomaden: { text: (n) => `Besitze ${n} Stücke Land`, hat: (s) => s.z.land.length, n: 12, mehr: 13, tipp: 'Ein paar Märkte zahlen für das Land.', klein: { land: 0.67 } },
  schneider: { text: (n) => `Lagere ${n} Tuch`, hat: (s) => s.z.w.tuch, n: 12000, mehr: 25000, tipp: 'Schäfereien mögen freie Wiese ringsum.', klein: { hunger: 0.8, nacht: 0.8 } },
  imker: { text: (n) => `Lagere ${n} Nahrung`, hat: (s) => s.z.w.brot, n: 200000, mehr: 500000, tipp: 'Höfe füttern Backhäuser, Backhäuser füttern Imkerinnen.' },
  maurer: { text: (n) => `Lagere ${n} Ziegel`, hat: (s) => s.z.w.ziegel, n: 15000, mehr: 32000, tipp: 'Lehmgruben gehören ans Ufer.', klein: { hunger: 0.8, land: 0.8 } },
  glaeser: { text: (n) => `Lagere ${n} Glas`, hat: (s) => s.z.w.glas, n: 8000, mehr: 18000, tipp: 'Glashütten lieben Sand und brauchen Kohle.', klein: { hunger: 0.8, nacht: 0.7 } },
  zirkus: { text: (n) => `Bringe ${n} verschiedene Gebäudearten auf Stufe ${KUNST}`, hat: kuenste, n: 10, mehr: 11, tipp: 'Von allem eines reicht. Der Steinkreis zählt sofort.', klein: { hunger: 0.9, fuenfzehn: 0.9 } },
  einsiedlerin: { text: (n) => `Lagere ${n} Bretter`, hat: (s) => s.z.w.brett, n: 30000, mehr: 70000, tipp: 'Wenige Häuser, dafür hohe. Abreißen darfst du auch.', klein: { stein: 0.7 } },
  jagd: { text: (n) => `Bezwinge ${n}-mal ein Unheil`, hat: (s) => s.z.hier.sieg ?? 0, n: 3, mehr: 5, tipp: 'Kaufe unter „Schutz“ nach, was als Nächstes größer wird.' },
  mond: { text: (n) => `Rufe ${n}-mal den Segen`, hat: (s) => s.z.hier.segen ?? 0, n: 3, mehr: 5, tipp: 'Dafür brauchst du einen Steinkreis.' },
};

/** Zwölf Mischungen, von denen es heißt, es gebe sie nicht. Wer eine besucht, bringt ein Andenken mit. x und y: Ort auf der Reisekarte in Prozent */
export interface Andenken { id: string; mit: [string, string]; ort: string; raetsel: string; name: string; text: string; x: number; y: number }
export const ANDENKEN: Andenken[] = [
  { id: 'honig', mit: ['bluete', 'imker'], ort: 'Honigbucht', raetsel: 'Wo alles blüht, wohnen die, die daraus etwas machen.', name: 'Honigtopf', text: 'Leer. Es war eine lange Heimfahrt.', x: 14, y: 72 },
  { id: 'stock', mit: ['heim', 'nomaden'], ort: 'Kap Umweg', raetsel: 'Leute, die nie bleiben, an einer Küste, die du längst kennst.', name: 'Wanderstock', text: 'Er lehnt an der Wand und will weiter.', x: 36, y: 80 },
  { id: 'eule', mit: ['wald', 'einsiedlerin'], ort: 'Insel Bitte Leise', raetsel: 'Viele Bäume, wenige Nachbarn. So hat sie es gern.', name: 'Holzeule', text: 'Sie schaut, als hättest du gerade etwas gesagt.', x: 62, y: 76 },
  { id: 'stiefel', mit: ['moor', 'familie'], ort: 'Tante Emmas Sumpf', raetsel: 'Sehr viele Leute auf sehr weichem Boden.', name: 'Gummistiefel', text: 'Ein linker. Der rechte steckt noch.', x: 87, y: 68 },
  { id: 'kuchen', mit: ['duenen', 'hunger'], ort: 'Krümelbank', raetsel: 'Sand, so weit man schaut, und niemand isst etwas.', name: 'Sandkuchen', text: 'Hübsch gebacken. Bitte nicht probieren.', x: 11, y: 42 },
  { id: 'muetze', mit: ['nord', 'schneider'], ort: 'Zipfelfjord', raetsel: 'Wo es am kältesten ist, wird am fleißigsten genäht.', name: 'Bommelmütze', text: 'Passt über jeden Helm und über jeden Zweifel.', x: 33, y: 17 },
  { id: 'flasche', mit: ['ring', 'land'], ort: 'Eiland Handbreit', raetsel: 'Wenig Land, und das meiste davon ist nass.', name: 'Insel in der Flasche', text: 'Fast maßstabsgetreu.', x: 83, y: 38 },
  { id: 'ziegel', mit: ['stein', 'maurer'], ort: 'Doppelt Gemauert', raetsel: 'Jemand bringt Ziegel dorthin, wo schon alles aus Stein ist.', name: 'Ein Ziegel', text: 'Der eine, der übrig war. Es ist immer einer übrig.', x: 11, y: 15 },
  { id: 'kugel', mit: ['feuer', 'frost'], ort: 'Lauwarme Klippe', raetsel: 'Unten glüht es, oben schneit es.', name: 'Schneekugel', text: 'Beim Schütteln wird sie warm.', x: 36, y: 47 },
  { id: 'kerze', mit: ['grotte', 'nacht'], ort: 'Ganz Dunkel', raetsel: 'Dunkel ist es dort schon. Geh trotzdem nachts hin.', name: 'Kerzenstummel', text: 'Hat alles gesehen. Also fast nichts.', x: 59, y: 14 },
  { id: 'ball', mit: ['teuer', 'zirkus'], ort: 'Manegenriff', raetsel: 'Einer sammelt alles, der andere führt es vor.', name: 'Jonglierball', text: 'Die anderen zwei sind noch in der Luft.', x: 86, y: 13 },
  { id: 'gabel', mit: ['haende', 'mond'], ort: 'Sankt Sonntag', raetsel: 'Keiner rührt einen Finger, aber alle singen.', name: 'Stimmgabel', text: 'Zum Essen ungeeignet. Wurde versucht.', x: 60, y: 46 },
];
export const ANDENKEN_PLUS = 0.03;

/** Was vom Kartentisch bleibt: gefundene Kärtchen, Stempel für jedes, mit dem eine Fahrt gelang, Andenken, gelungene Fahrten und was zuletzt auf dem Tisch lag */
export interface Tisch { karten: string[]; stempel: string[]; andenken: string[]; fahrten: number; liegt: string[] }
export const neuerTisch = (): Tisch => ({ karten: [...ANFANG], stempel: [], andenken: [], fahrten: 0, liegt: ['heim', 'still', 'nomaden', 'fund'] });
export const tischOffen = (s: Spiel): boolean => !s.z.pruef && s.z.weltreich > 0;
/** Eine Mischung sind vier Kärtchen, für jeden Platz eines */
export const istMischung = (m: unknown): m is string[] => Array.isArray(m) && m.length === 4 && m.every((id, i) => typeof id === 'string' && kaertchen(id)?.platz === i);
export const mut = (m: string[]): number => m.reduce((n, id) => n + kaertchen(id)!.mut, 0);
const FRAGT: [string, string, string][] = [['feuer', 'maurer', 'In Lava findet niemand Lehm. Er ist dort schon Ziegel.']];
const streit = (m: string[]): [string, string, string] | undefined => FRAGT.find(([a, b]) => m.includes(a) && m.includes(b));
/** Manches passt einfach nicht zusammen, dann steht hier, warum */
export const passtNicht = (m: string[]): string | null => streit(m)?.[2] ?? null;
/** Die beiden Kärtchen, die sich nicht vertragen */
export const zanken = (m: string[]): string[] => streit(m)?.slice(0, 2) ?? [];
export const zielVon = (m: string[]): { w: Wunschziel; n: number } => { const w = WUENSCHE[m[2]!]!, n = m.reduce((k, id) => k * (w.klein?.[id] ?? 1), m[3] === 'doppelt' ? w.mehr : w.n), k = 10 ** Math.max(0, Math.floor(Math.log10(n)) - 1); return { w, n: Math.round(n / k) * k }; };
/** So viele neue Kärtchen bringt die Mischung, solange es noch welche gibt */
export const fundzahl = (m: string[]): number => { const k = mut(m); return 1 + (k >= 4 ? 1 : 0) + (k >= 6 ? 1 : 0) + (m[3] === 'fund' ? 1 : m[3] === 'doppelt' ? 2 : 0); };
export const fehlendeKarten = (t: Tisch): Kaertchen[] => KAERTCHEN.filter((k) => !t.karten.includes(k.id));
export interface Ausbeute { karten: number; perlen: number; siegel: number; wind: number }
export function ausbeute(t: Tisch, m: string[]): Ausbeute { const k = mut(m), n = fundzahl(m), karten = Math.min(n, fehlendeKarten(t).length); return { karten, perlen: (m[3] === 'perlen' ? 15 * k : 0) + 5 * (n - karten), siegel: m[3] === 'siegel' ? 6 * k : 0, wind: m[3] === 'wind' ? 180 * k : 0 }; } // für jedes Kärtchen, das es nicht mehr gibt, fünf Perlen
/** Diese Andenken brächte die Mischung noch */
export const andenkenIn = (t: Tisch, m: string[]): Andenken[] => ANDENKEN.filter((a) => !t.andenken.includes(a.id) && a.mit.every((id) => m.includes(id)));

// ---------- Die Fahrt ----------
/** Bricht mit den vier Kärtchen auf. Dieselbe Mischung führt immer auf dieselbe Insel */
export function fahreLos(s: Spiel, m: string[]): Antwort {
  const a = s.z; if (a.pruef) return 'Eins nach dem anderen'; if (!tischOffen(s)) return 'Dafür ist es noch zu früh'; if (!istMischung(m) || !m.every((id) => a.tisch.karten.includes(id))) return 'Es fehlt noch ein Kärtchen'; const g = passtNicht(m); if (g) return g;
  if (a.kampf?.tobt || a.kampf?.aus) return 'Erst muss der Kampf entschieden sein'; if (a.unheil || a.feld?.krieg || a.feld?.rabea?.zug || s.koenigDa()) return 'Eins nach dem anderen';
  a.tisch.liegt = [...m]; s.betritt(fahrtStand(m, a)); return null;
}
/** Der Anfang auf der gelegten Insel: für alle gleich stark, wie bei den Prüfungen */
export function fahrtStand(m: string[], heim: Stand): Stand {
  const z = neuerStand(2000 + ((zufall(...(m.slice(0, 3).map((id) => KAERTCHEN.findIndex((k) => k.id === id)) as [number, number, number])) * 1e6) | 0)), k = m.map((id) => kaertchen(id)!);
  z.lauf = 2; z.stamm = heim.stamm; z.wegfrei = true; z.lehre = false; z.ziel = ZIELE.length; z.erbe = { segen: 3, ...(heim.erbe.bau ? { bau: 1 } : {}) }; z.baumeister = heim.baumeister; z.w.holz = 300; z.w.stein = 200; z.insel = m[0] === 'heim' ? '' : m[0]!; z.aufgabe = k[1]!.aufgabe ?? ''; z.reich = [...new Set(k.flatMap((q) => q.von ?? []))]; if (m[2] === 'glaeser') z.reich.push('wald');
  if (m[2] === 'jagd') { z.schutz = Object.fromEntries(UNHEIL.map((u) => [u.id, 1])); z.zaehl.unheil = 1; z.unheilAb = 120; z.steineJe = 1; }
  if (m[1] === 'einsam') z.hier.gaeste = 4; // sonst steht man mit zwei Leuten und zwei Holzfällern fest
  z.pruef = { id: 'tisch', rang: 1, fertig: false, weg: 0, heim, tisch: [...m], neu: [] }; return z;
}
export const fahrtZiel = (s: Spiel): { hat: number; n: number } => { const { w, n } = zielVon(s.z.pruef!.tisch!); return { hat: w.hat(s), n }; };
/** Läuft einmal je Sekunde. Der Lohn liegt daheim, sobald der Wunsch erfüllt ist */
export function tischSekunde(s: Spiel): void {
  const q = s.z.pruef!; if (q.fertig) return; const { hat, n } = fahrtZiel(s); if (hat < n) return; q.fertig = true; q.neu = zahleAus(q.heim, q.tisch!); s.ereignis('fahrt');
}
/** Bucht den Lohn auf den Stand daheim und nennt, was neu ist: Kärtchen und Andenken */
export function zahleAus(z: Stand, m: string[]): string[] {
  const t = z.tisch, a = ausbeute(t, m), neu: string[] = []; t.fahrten++; for (const id of m) if (!t.stempel.includes(id)) t.stempel.push(id);
  for (let i = 0; i < a.karten; i++) { // zuerst dorthin, wo noch am meisten fehlt, damit jede Reihe wächst
    const fehlt = fehlendeKarten(t), voll = (p: Platz): number => fehlt.filter((k) => k.platz === p).length / KAERTCHEN.filter((k) => k.platz === p).length, reihe = ([0, 1, 2, 3] as Platz[]).sort((x, y) => voll(y) - voll(x))[0]!, l = fehlt.filter((k) => k.platz === reihe), k = l[(Math.random() * l.length) | 0]!; t.karten.push(k.id); neu.push(k.id);
  }
  for (const q of andenkenIn(t, m)) { t.andenken.push(q.id); neu.push('a:' + q.id); }
  z.hafen.perlen += a.perlen; z.hafen.perlenJe += a.perlen; z.siegel += a.siegel; z.siegelJe += a.siegel; if (a.wind) z.schub.push({ was: 'alles', k: 2, bis: z.zeit + a.wind }); return neu;
}

// ---------- Was die Kärtchen bewirken. regeln.ts und pruefungen.ts fragen hier nach ----------
const liegen = (z: Stand): string[] | undefined => z.pruef?.tisch;
/** Faktor auf die Arbeit einer Gebäudeart. Daheim zählen die Andenken */
export function tischKraft(s: Spiel, t: Typ): number {
  const l = liegen(s.z); if (!l) return 1 + ANDENKEN_PLUS * s.z.tisch.andenken.length;
  let k = 1; for (const id of l) { const m = kaertchen(id)!.mal; if (m) k *= (m[t] ?? 1) * (m.alles ?? 1); } if (l.includes('teuer')) k *= 1 + 0.05 * new Set(s.z.haeuser.map((h) => h.typ)).size; return k;
}
/** Faktor auf Preise und Leute */
export function tischIdee(z: Stand, was: Idee): number { const l = liegen(z); let k = 1; if (l) for (const id of l) k *= kaertchen(id)!.idee?.[was] ?? 1; return k; }
export const tischWeit = (z: Stand): number => (liegen(z)?.includes('frost') ? 2 : 1);
export const tischVerbot = (s: Spiel): Antwort => (liegen(s.z)?.includes('einsiedlerin') && s.z.haeuser.length >= LEISE ? `Mehr als ${LEISE} Gebäude sind der Einsiedlerin zu laut` : null);
/** Gebäude, die es auf dieser Fahrt neu gibt, für die Tafel am Tisch */
export const bringt = (id: string): string[] => { const k = kaertchen(id)!, von = k.platz === 0 ? k.id : k.von; return von ? (Object.keys(DEF) as Typ[]).filter((t) => DEF[t].insel === von).map((t) => DEF[t].name) : []; };

// ---------- Spielstände ----------
const kenne = (l: unknown, da: (id: string) => boolean): string[] => (Array.isArray(l) ? [...new Set(l.filter((q): q is string => typeof q === 'string' && da(q)))] : []);
export function heileTisch(q: unknown): Tisch {
  const n = neuerTisch(); if (!q || typeof q !== 'object') return n; const t = q as Partial<Tisch>, karten = [...new Set([...n.karten, ...kenne(t.karten, (id) => !!kaertchen(id))])];
  return { karten, stempel: kenne(t.stempel, (id) => !!kaertchen(id)), andenken: kenne(t.andenken, (id) => ANDENKEN.some((a) => a.id === id)), fahrten: Math.max(0, Math.floor(Number(t.fahrten)) || 0), liegt: istMischung(t.liegt) && t.liegt.every((id) => karten.includes(id)) ? [...t.liegt] : n.liegt };
}
export const heileNeu = (l: unknown): string[] => kenne(l, (id) => !!kaertchen(id) || ANDENKEN.some((a) => 'a:' + a.id === id));
