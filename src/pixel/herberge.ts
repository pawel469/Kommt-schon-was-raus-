// Die Herberge: Sobald zwei Inseln zum Reich gehören, kann man ein Haus für Gäste bauen. Darin wohnen Leute von einer Insel, die schon angeschlossen ist.
// Jede Gruppe hilft auf ihre Art und hat eine Eigenheit, die etwas kostet. Leer lassen ist erlaubt, und nichts meldet sich von selbst.
import type { Typ } from './daten.ts';
import type { Antwort, Spiel, Stand } from './regeln.ts';

/** wer: Insel der Gäste oder leer, ab: Spielzeit ihrer Ankunft */
export interface Quartier { wer: string; ab: number }
type Preis = 'neu' | 'stufe' | 'land' | 'idee' | 'leute' | 'hieb' | 'burg';
/** Alle Zahlen sind Faktoren. ruhe: Pause der Segenssteine, fahrt: Dauer der Schiffsreisen, auftrag: Wartezeit bis zum nächsten, mal: Preis des Wahrzeichens */
export interface Gruppe { id: string; name: string; gabe: string; eigen: string; typ?: Partial<Record<Typ, number>>; preis?: Partial<Record<Preis, number>>; alles?: number; ruhe?: number; fahrt?: number; auftrag?: number; mal?: number; mittag?: boolean }
export const GRUPPEN: Gruppe[] = [
  { id: 'heim', name: 'Verwandtschaft von daheim', gabe: 'Neue Ideen kosten nur die Hälfte. Sie weiß zu allem etwas.', eigen: 'Alles arbeitet 10 % langsamer, weil immer jemand von früher erzählt.', preis: { idee: 0.5 }, alles: 0.9 },
  { id: 'bluete', name: 'Schäfer aus dem Blütental', gabe: 'Höfe und Schäfereien schaffen das Doppelte.', eigen: 'Köhlereien und Ziegeleien schaffen nur die Hälfte. Rauch ist nichts für Blüten.', typ: { hof: 2, schaeferei: 2, koehler: 0.5, ziegelei: 0.5 } },
  { id: 'wald', name: 'Baumleute aus dem Riesenwald', gabe: 'Neues Land kostet nur die Hälfte. Sie kennen immer einen Pfad.', eigen: 'Holzfäller schaffen nur die Hälfte. Sie entschuldigen sich bei jedem Baum.', preis: { land: 0.5 }, typ: { holzfaeller: 0.5 } },
  { id: 'moor', name: 'Fährleute aus dem Nebelmoor', gabe: 'Neue Gebäude kosten nur die Hälfte.', eigen: 'Aufwerten kostet 40 % mehr. Hohen Häusern trauen sie nicht.', preis: { neu: 0.5, stufe: 1.4 } },
  { id: 'duenen', name: 'Händler aus den Dünen', gabe: 'Märkte schaffen das Doppelte, und neue Aufträge kommen doppelt so schnell.', eigen: 'Höfe und Fischer schaffen nur die Hälfte. Es wird um jeden Fisch gefeilscht.', typ: { markt: 2, hof: 0.5, fischer: 0.5 }, auftrag: 0.5 },
  { id: 'nord', name: 'Zimmerleute vom Nordkap', gabe: 'Aufwerten kostet 25 % weniger.', eigen: 'Neue Gebäude kosten das Doppelte. Wer zusammenrückt, muss weniger heizen.', preis: { stufe: 0.75, neu: 2 } },
  { id: 'ring', name: 'Taucher vom Korallenring', gabe: 'Fischer schaffen die Hälfte mehr, und Schiffe sind ein Viertel früher zurück.', eigen: 'Steinbrüche und Minen schaffen nur die Hälfte. So trocken arbeitet hier keiner gern.', typ: { fischer: 1.5, steinbruch: 0.5, kohlemine: 0.5, erzmine: 0.5, goldmine: 0.5 }, fahrt: 0.75 },
  { id: 'stein', name: 'Steinmetze vom Steinmeer', gabe: 'Das Wahrzeichen kostet 25 % weniger.', eigen: 'Jede vierte Minute ist Mittag. Dann schafft alles nur die Hälfte.', mal: 0.75, mittag: true },
  { id: 'feuer', name: 'Schmiede vom Feuerberg', gabe: 'Schmelzen, Stahlwerke, Glashütten und Ziegeleien schaffen das Doppelte.', eigen: 'Höfe und Schäfereien schaffen nur die Hälfte. Es wird sehr viel gegrillt.', typ: { schmelze: 2, stahlwerk: 2, glashuette: 2, ziegelei: 2, hof: 0.5, schaeferei: 0.5 } },
  { id: 'grotte', name: 'Leute aus der Kristallgrotte', gabe: 'Die Steine am Steinkreis ruhen nur halb so lange.', eigen: 'Märkte schaffen nur die Hälfte. Am hellen Tag schlafen die meisten.', ruhe: 0.5, typ: { markt: 0.5 } },
];
/** Erst ab so vielen Inseln gibt es genug Bekannte; so lange reisen sie an, und so lange bleiben sie mindestens */
export const HERBERGE_AB = 2, ANREISE = 60, BLEIBT = 240;
export const neuesQuartier = (): Quartier => ({ wer: '', ab: 0 });
export const gruppe = (id: string): Gruppe | undefined => GRUPPEN.find((q) => q.id === id);
export const herbergeBekannt = (z: Stand): boolean => z.reich.length >= HERBERGE_AB && !z.feld && !z.pruef;
/** Wer gerade da ist und mitredet. Während der Anreise ist das niemand */
export const wohnt = (z: Stand): Gruppe | undefined => (z.quartier.wer && z.zeit >= z.quartier.ab ? gruppe(z.quartier.wer) : undefined);
export const unterwegs = (z: Stand): boolean => !!z.quartier.wer && z.zeit < z.quartier.ab;
/** So viele Sekunden bleiben sie noch wenigstens */
export const bleiben = (z: Stand): number => (wohnt(z) ? Math.max(0, z.quartier.ab + BLEIBT - z.zeit) : 0);
/** Wen man einladen kann: von daheim und von allen Inseln des Reichs, nur nicht von der, auf der man steht */
export const einladbar = (z: Stand): Gruppe[] => GRUPPEN.filter((q) => (q.id === 'heim' || z.reich.includes(q.id)) && q.id !== (z.insel || 'heim'));
export const mittag = (z: Stand): boolean => !!wohnt(z)?.mittag && (z.zeit - z.quartier.ab) % 240 >= 180;

export const gastPreis = (z: Stand, was: Preis): number => wohnt(z)?.preis?.[was] ?? 1;
export const gastTyp = (z: Stand, t: Typ): number => wohnt(z)?.typ?.[t] ?? 1;
export const gastAlles = (z: Stand): number => (wohnt(z)?.alles ?? 1) * (mittag(z) ? 0.5 : 1);
export const gastMal = (z: Stand, was: 'ruhe' | 'fahrt' | 'auftrag' | 'mal'): number => wohnt(z)?.[was] ?? 1;

const zuFrueh = (z: Stand): Antwort => (bleiben(z) > 0 ? 'Sie haben gerade erst ausgepackt' : null);
export function ladeEin(s: Spiel, id: string): Antwort {
  const z = s.z, q = einladbar(z).find((g) => g.id === id); if (!s.zahl('herberge')) return 'Dafür brauchst du eine Herberge'; if (!q) return 'Die kannst du nicht einladen'; if (z.quartier.wer === id) return wohnt(z) ? 'Sie sind schon da' : 'Sie sind schon unterwegs';
  const g = zuFrueh(z); if (g) return g; z.quartier = { wer: id, ab: z.zeit + ANREISE }; s.notiere(`Eingeladen: ${q.name}`); return null;
}
export function verabschiede(s: Spiel): Antwort { const z = s.z; if (!z.quartier.wer) return 'Es ist niemand da'; const g = zuFrueh(z); if (g) return g; z.quartier = neuesQuartier(); return null; }
/** Nach dem Laden: Ohne Haus keine Gäste, und niemand kommt von einer Insel, die nicht zum Reich gehört */
export const heilesQuartier = (q: unknown, z: Stand): Quartier => { const a = q as Partial<Quartier> | null | undefined; if (!a || typeof a !== 'object' || !Number.isFinite(a.ab) || z.pruef || !z.haeuser.some((h) => h.typ === 'herberge') || !einladbar(z).some((g) => g.id === a.wer)) return neuesQuartier(); return { wer: a.wer!, ab: Math.min(Math.max(0, a.ab!), z.zeit + ANREISE) }; };
