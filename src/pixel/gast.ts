// Besuch am Burgtor: Kommt eine Weile nichts Neues, klopft jemand an und hat eine kleine Bitte
import type { Ware } from './daten.ts';

export const GAST_RUHE = 180; // so viele Sekunden ohne etwas Neues, bis jemand kommt
export const GAST_PAUSE = 900; // so viele Sekunden nach einem Besuch klopft niemand mehr an
export const GAST_PLUS = 0.02; // so viel schneller macht jeder Eintrag im Gästebuch, für immer
export type Fundsache = 'schaf' | 'huhn' | 'rolle' | 'ring';
export type Bitte = { a: 'hand' | 'stufe' | 'bau'; n: number } | { a: 'gib'; w: Ware; n: number; sek: number } | { a: 'such'; was: Fundsache };
/** haut, haar, kleid, hut, hutfarbe, dann b(art), l(anges Haar), c (Brille) */
export type Aussehen = [string, string, string, '' | 'tuch' | 'kappe' | 'krempe' | 'kapuze' | 'schiffer' | 'feder' | 'haube', string, string];
export interface Gast { id: string; name: string; sieht: Aussehen; text: string; tun: string; dank: string; bitte: Bitte }
export const GAESTE: Gast[] = [
  { id: 'veit', name: 'Veit, Kesselflicker', sieht: ['#d89c6c', '#5a3420', '#8a5a3a', 'kappe', '#4a5a7a', 'b'], text: 'Mein Karren ist hin. Hast du ein paar Handvoll Holz oder Stein für mich?', tun: 'Sammle 25-mal von Hand', dank: 'Der Karren rollt wieder! Dein Topf ist auch geflickt.', bitte: { a: 'hand', n: 25 } },
  { id: 'runa', name: 'Runa, Schäferin', sieht: ['#f4c79a', '#e0b050', '#5f7a3a', 'tuch', '#3a6a9a', 'l'], text: 'Flöckchen ist weggelaufen! Es muss irgendwo auf deinem Land stehen.', tun: 'Finde das Schaf und klick es an', dank: 'Flöckchen! Du hast ja schon wieder Klee im Gesicht.', bitte: { a: 'such', was: 'schaf' } },
  { id: 'odila', name: 'Odila, Baumeisterin', sieht: ['#8a5638', '#2f2430', '#b8483a', 'kappe', '#c9962c', 'l'], text: 'Schiefe Balken, wohin ich sehe. Zeig mir, dass ihr hier auch ordentlich bauen könnt!', tun: 'Werte Gebäude um 3 Stufen auf', dank: 'Na also, geht doch. Das hält hundert Jahre.', bitte: { a: 'stufe', n: 3 } },
  { id: 'barnabas', name: 'Barnabas, Pilger', sieht: ['#e0a878', '#d8d0c8', '#7a5a3a', 'kapuze', '#6a4a30', 'b'], text: 'Meine Füße sind Eis. Ein wenig Feuerholz, und ich erzähle dir vom Meer.', tun: 'Schenke Barnabas Holz', dank: 'So warm war mir seit dem Sommer nicht.', bitte: { a: 'gib', w: 'holz', n: 40, sek: 30 } },
  { id: 'till', name: 'Till, Kartenzeichner', sieht: ['#f4c79a', '#a5442c', '#4a7ab8', 'feder', '#7a3a5a', 'c'], text: 'Der Wind hat mir die halbe Insel aus der Hand gerissen. Auf Papier, meine ich.', tun: 'Finde die Kartenrolle und klick sie an', dank: 'Da ist ja der Norden! Ich habe dich eingezeichnet, ganz groß.', bitte: { a: 'such', was: 'rolle' } },
  { id: 'jette', name: 'Jette, Tischlerin', sieht: ['#e8b48a', '#c98a3c', '#8a5aa8', 'tuch', '#d9682f', 'l'], text: 'Ich lerne noch. Darf ich zusehen, wenn ihr das nächste Haus baut?', tun: 'Baue ein neues Gebäude', dank: 'Ach so geht das! Erst messen, dann sägen.', bitte: { a: 'bau', n: 1 } },
  { id: 'gunda', name: 'Gunda, Müllerin', sieht: ['#d89c6c', '#8a5a3a', '#e0d4bc', 'haube', '#ffffff', 'l'], text: 'Mein Mühlstein ist gesprungen. Du sitzt doch auf lauter Felsen, oder?', tun: 'Schenke Gunda Stein', dank: 'Prachtvoll. Damit mahlt sich sogar altes Korn.', bitte: { a: 'gib', w: 'stein', n: 25, sek: 30 } },
  { id: 'fips', name: 'Fips, unterwegs', sieht: ['#f4c79a', '#c98a3c', '#c24a34', 'kappe', '#5f9e3a', ''], text: 'Berta ist weg! Sie ist ein Huhn und sehr klug. Meistens.', tun: 'Finde das Huhn und klick es an', dank: 'Berta! Sie sagt danke. Auf Huhn.', bitte: { a: 'such', was: 'huhn' } },
  { id: 'konrad', name: 'Konrad, Wandergeselle', sieht: ['#c08458', '#3a2828', '#2f3440', 'krempe', '#2a2430', 'b'], text: 'Drei Jahre und ein Tag, so lange wandere ich. Gibt es hier Arbeit auf dem Dach?', tun: 'Werte Gebäude um 8 Stufen auf', dank: 'Gute Arbeit, guter Eintopf. Auf Wiedersehen!', bitte: { a: 'stufe', n: 8 } },
  { id: 'walburga', name: 'Walburga, Kräuterfrau', sieht: ['#e0a878', '#e4ddd4', '#3a7a5a', 'kapuze', '#4a6a3a', 'lc'], text: 'Unter Rinde und Steinen wächst das beste Moos. Hilfst du meinen alten Knochen?', tun: 'Sammle 50-mal von Hand', dank: 'Das gibt einen Tee! Nicht dran riechen, nur trinken.', bitte: { a: 'hand', n: 50 } },
  { id: 'elsbeth', name: 'Elsbeth, auf Reisen', sieht: ['#f4c79a', '#d8d0c8', '#6a4a9a', 'haube', '#f2e8d8', 'lc'], text: 'Vor vierzig Jahren habe ich hier meinen Ring verloren. Meine Augen sind nicht mehr die besten.', tun: 'Finde den Ring und klick ihn an', dank: 'Er passt noch! Stell dir das vor.', bitte: { a: 'such', was: 'ring' } },
  { id: 'ansgar', name: 'Ansgar, Schiffskoch', sieht: ['#b87a50', '#a5442c', '#2f5a8a', 'schiffer', '#2a3a5a', 'b'], text: 'Zwanzig hungrige Matrosen und ein leerer Kessel. Du verstehst mein Leid.', tun: 'Schenke Ansgar Nahrung', dank: 'Du hast eine Meuterei verhindert. Mahlzeit!', bitte: { a: 'gib', w: 'brot', n: 30, sek: 40 } },
];
export const gastVon = (id: string): Gast | undefined => GAESTE.find((q) => q.id === id);
/** Wer gerade zu Besuch ist: von merkt sich den Zählerstand bei der Ankunft, n die Menge, x und y den Ort der Fundsache */
export interface Besuch { id: string; ab: number; von: number; n: number; x: number; y: number }
/** Himmelsrichtung von der Burg aus */
export function richtung(x: number, y: number): string { const dx = x - 45.5, dy = y - 44.5; if (Math.abs(dx) < 4 && Math.abs(dy) < 6) return 'gleich bei der Burg'; const s = dy < -3 ? 'Nord' : dy > 3 ? 'Süd' : '', w = dx < -3 ? 'west' : dx > 3 ? 'ost' : ''; return 'im ' + (s + w + 'en').replace(/^./, (c) => c.toUpperCase()); }
