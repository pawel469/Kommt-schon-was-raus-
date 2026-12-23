// Unheil sucht die Insel heim. Bezwingen kann es nur, wer dauerhaft Schutz gekauft hat; alles andere mildert bloß den Schaden.
import type { Typ, Ware } from './daten.ts';

export interface Unheil {
  id: string; name: string; text: string; kommt: string; schutz: string; schutzText: string; ort: string; helfen: string;
  stufen: number; preis: number; wachs: number; trifft: Typ[] | 'alle'; raubt: Ware[]; nicht?: string[]; // nicht: Inseln, auf denen es das nicht gibt
}
export const UNHEIL: Unheil[] = [
  { id: 'brand', name: 'Großbrand', text: 'Trifft Werkstätten aus Holz und frisst Holz und Bretter', kommt: 'Es riecht nach Rauch', schutz: 'Löschbrunnen', schutzText: 'Tiefes Wasser und flinke Eimerketten', ort: 'Der Brunnen steht im Burghof', helfen: 'Löschen', stufen: 5, preis: 3, wachs: 4.2, trifft: ['holzfaeller', 'saegewerk', 'backhaus', 'koehler', 'weberei', 'ziegelei'], raubt: ['holz', 'brett', 'kohle', 'tuch'] },
  { id: 'flut', name: 'Sturmflut', text: 'Trifft Höfe und Fischer und spült Korn und Nahrung fort', kommt: 'Das Meer zieht sich weit zurück', schutz: 'Deiche', schutzText: 'Säcke und Steine gegen das Wasser', ort: 'Sie liegen an deinen Ufern', helfen: 'Säcke stapeln', stufen: 5, preis: 3, wachs: 4.2, trifft: ['fischer', 'hof', 'schaeferei', 'lehmgrube', 'taucher', 'glashuette'], raubt: ['korn', 'brot', 'wolle', 'ton'] },
  { id: 'raub', name: 'Räuberheer', text: 'Trifft Märkte und Kasernen und plündert die Schatzkammer', kommt: 'Trommeln hinter den Hügeln', schutz: 'Wehrmauern', schutzText: 'Erst Pfähle, dann Stein, am Ende Türme', ort: 'Sie stehen rings um dein Land', helfen: 'Verteidigen', stufen: 5, preis: 4, wachs: 4.2, trifft: ['markt', 'kaserne', 'goldmine', 'goldschmied', 'kristallhuette'], raubt: ['muenze', 'staerke', 'gold', 'schmuck'] },
  { id: 'plage', name: 'Heuschreckenplage', text: 'Trifft Höfe und Backhäuser und frisst die Speicher leer', kommt: 'Ein Summen liegt in der Luft', schutz: 'Vogelscheuchen', schutzText: 'Strohleute, laute Klappern und dichte Speicher', ort: 'Neben Höfen, Schäfereien und Backhäusern', helfen: 'Verscheuchen', stufen: 5, preis: 3, wachs: 4.2, trifft: ['hof', 'backhaus', 'schaeferei', 'holzfaeller'], raubt: ['korn', 'brot', 'holz', 'tuch'], nicht: ['nord', 'grotte'] },
  { id: 'eis', name: 'Eissturm', text: 'Trifft Bergwerke und Öfen und lässt Vorräte erfrieren', kommt: 'Der Atem gefriert in der Luft', schutz: 'Feuerschalen', schutzText: 'Glut, die auch im Eissturm nicht ausgeht', ort: 'Feuerschalen brennen an Burg und Bergwerken', helfen: 'Feuer schüren', stufen: 5, preis: 4, wachs: 4.2, trifft: ['steinbruch', 'kohlemine', 'erzmine', 'schmelze', 'stahlwerk', 'saegewerk'], raubt: ['kohle', 'eisen', 'stein', 'glas'], nicht: ['feuer', 'duenen'] },
  { id: 'drache', name: 'Der Drache', text: 'Trifft jedes Haus und nimmt von allem', kommt: 'Ein Schatten zieht über die Sonne', schutz: 'Himmelsarmbrust', schutzText: 'Groß genug, um selbst einen Drachen umzustimmen', ort: 'Sie steht links neben der Burg', helfen: 'Spannen!', stufen: 3, preis: 90, wachs: 7, trifft: 'alle', raubt: ['holz', 'stein', 'brot', 'muenze', 'eisen', 'staerke'] },
];
export const VORWARNUNG = 40, DAUER = 45, HEILT = 150, HILFT = 0.5, UNHEIL_PLUS = 0.08;
export const STUFEN_ALLE = UNHEIL.reduce((n, u) => n + u.stufen, 0);
export const unheilVon = (id: string): Unheil => UNHEIL.find((u) => u.id === id)!;
export const roemisch = (n: number): string => ['0', 'I', 'II', 'III', 'IV', 'V'][n] ?? String(n);
