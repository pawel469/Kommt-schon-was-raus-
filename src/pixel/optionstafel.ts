// Der Dialog „Optionen“: im Startmenü, im Reiter „Mehr“ und mit der Taste O
import { imVollbild } from './finger.ts';
import { sprachwahl } from './titel.ts';
import { laut } from './klang.ts';
import { opt } from './optionen.ts';
import type { Schalter } from './optionen.ts';

const regler = (k: 'gesamt' | 'musik' | 'ton' | 'natur', name: string): string => `<label class="regler${laut.stumm ? ' stumm' : ''}"><span>${name}</span><input type="range" min="0" max="100" step="5" value="${laut[k]}" data-laut="${k}"><b>${laut.stumm || !laut[k] ? 'aus' : laut[k] + ' %'}</b></label>`;
const zeile = (name: string, was: string, an: boolean, unten = '', ja = 'an', nein = 'aus'): string => `<div class="option"><span>${name}${unten ? `<small>${unten}</small>` : ''}</span><button class="knopf ${an ? '' : 'zwei'}" data-w="o:${was}" aria-label="${name}" aria-pressed="${an}">${an ? ja : nein}</button></div>`;
const schalter = (k: Schalter, name: string, unten = '', ja = 'an', nein = 'aus'): string => zeile(name, k, opt[k], unten, ja, nein);
/** Alles unter dem Abschnitt Sprache. tipps und nacht kommen vom laufenden Spiel */
export function optionsText(nacht: boolean, tipps: boolean): string {
  return `<div class="spalten"><section><h2 class="kopf">Klang</h2>${regler('gesamt', 'Gesamt')}${regler('musik', 'Musik')}${regler('ton', 'Geräusche')}${regler('natur', 'Natur und Arbeit')}${zeile('Klang an', 'stumm', !laut.stumm, 'Taste M')}${schalter('still', 'Im Hintergrund still', 'Ton aus, wenn du in einem anderen Fenster bist')}`
    + `<h2 class="kopf">Spiel</h2>${schalter('frage', 'Vor dem Abreißen fragen')}${zeile('Tipps', 'tipps', tipps, 'Marthe erklärt, was neu ist')}${schalter('selten', 'Feste und Besuch', 'Selten: doppelt so lange Pausen', 'selten', 'normal')}</section>`
    + `<section><h2 class="kopf">Bild</h2>${zeile('Vollbild', 'vollbild', imVollbild())}${schalter('gross', 'Schrift', '', 'groß', 'normal')}${schalter('lang', 'Große Zahlen', 'Kurz: 1,20 Mio. Ausgeschrieben: 1.200.000', 'ausgeschrieben', 'kurz')}${schalter('ruhig', 'Weniger Bewegung', 'Kein Wackeln, keine Funken')}${schalter('wetter', 'Wetter', 'Regen, Schnee und Blütenblätter')}${zeile('Tag und Nacht', 'nacht', nacht)}${schalter('zahlen', 'Zahlen über den Häusern', 'Ertrag und Schaden')}</section></div>`;
}
export const optionsRahmen = (inhalt: string): string => `<h1>Optionen</h1><section class="sprache"><h2 class="kopf">Sprache</h2><div id="sprachwahl">${sprachwahl()}</div></section><div id="optionen">${inhalt}</div><div class="mitte"><button class="knopf" data-w="nein">Fertig</button><button class="knopf zwei" data-w="o:zurueck">Auf Anfang zurücksetzen</button></div>`;
