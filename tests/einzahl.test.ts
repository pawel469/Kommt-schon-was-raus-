// Einzahl und Mehrzahl: Sätze mit eingesetzter Zahl, mit 0, 1 und 2 in allen vier Sprachen
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EINS, einzahl } from '../src/pixel/einzahl.ts';
import { sage, stelleSprache, type Sprache } from '../src/pixel/sprache.ts';
// @ts-expect-error Werkzeug ohne Typen
import { sammle } from '../werkzeuge/texte.mjs';
import { EN } from '../src/pixel/texte/en.ts';
import { ES } from '../src/pixel/texte/es.ts';
import { FR } from '../src/pixel/texte/fr.ts';

const alle = [...(sammle() as Map<string, string>).keys()], TAFEL: Record<Sprache, string[]> = { de: alle, en: Object.values(EN), es: Object.values(ES), fr: Object.values(FR) };
/** Deutscher Satz mit # als Zahl, dazu je Sprache das Ergebnis bei 0, 1 und 2 */
const SAETZE: [string, Record<Sprache, [string, string, string]>][] = [
  ['+# Grenzsteine', { de: ['+0 Grenzsteine', '+1 Grenzstein', '+2 Grenzsteine'], en: ['+0 border stones', '+1 border stone', '+2 border stones'], es: ['+0 mojones', '+1 mojón', '+2 mojones'], fr: ['+0 borne', '+1 borne', '+2 bornes'] }],
  ['# Minuten warst du in der Grotte.', { de: ['0 Minuten warst du in der Grotte.', '1 Minute warst du in der Grotte.', '2 Minuten warst du in der Grotte.'], en: ['You spent 0 minutes in the grotto.', 'You spent 1 minute in the grotto.', 'You spent 2 minutes in the grotto.'], es: ['Estuviste 0 minutos en la gruta.', 'Estuviste 1 minuto en la gruta.', 'Estuviste 2 minutos en la gruta.'], fr: ['Tu as passé 0 minute dans la grotte.', 'Tu as passé 1 minute dans la grotte.', 'Tu as passé 2 minutes dans la grotte.'] }],
  ['Es fehlen noch # Inseln in deinem Reich.', { de: ['Es fehlen noch 0 Inseln in deinem Reich.', 'Es fehlt noch 1 Insel in deinem Reich.', 'Es fehlen noch 2 Inseln in deinem Reich.'], en: ['Your realm is still missing 0 islands.', 'Your realm is still missing 1 island.', 'Your realm is still missing 2 islands.'], es: ['Aún faltan 0 islas en tu reino.', 'Aún falta 1 isla en tu reino.', 'Aún faltan 2 islas en tu reino.'], fr: ['Il manque encore 0 île à ton empire.', 'Il manque encore 1 île à ton empire.', 'Il manque encore 2 îles à ton empire.'] }],
  ['# Kämpfe gewonnen, # verloren.', { de: ['0 Kämpfe gewonnen, 0 verloren.', '1 Kampf gewonnen, 1 verloren.', '2 Kämpfe gewonnen, 2 verloren.'], en: ['0 fights won, 0 lost.', '1 fight won, 1 lost.', '2 fights won, 2 lost.'], es: ['0 combates ganados, 0 perdidos.', '1 combate ganado, 1 perdido.', '2 combates ganados, 2 perdidos.'], fr: ['0 combat gagné, 0 perdu.', '1 combat gagné, 1 perdu.', '2 combats gagnés, 2 perdus.'] }],
  ['# von 12 Kärtchen', { de: ['0 von 12 Kärtchen', '1 von 12 Kärtchen', '2 von 12 Kärtchen'], en: ['0 of 12 cards', '1 of 12 cards', '2 of 12 cards'], es: ['0 de 12 cartas', '1 de 12 cartas', '2 de 12 cartas'], fr: ['0 carte sur 12', '1 carte sur 12', '2 cartes sur 12'] }],
  ['# neue Kärtchen', { de: ['0 neue Kärtchen', '1 neues Kärtchen', '2 neue Kärtchen'], en: ['0 new cards', '1 new card', '2 new cards'], es: ['0 cartas nuevas', '1 carta nueva', '2 cartas nuevas'], fr: ['0 nouvelle carte', '1 nouvelle carte', '2 nouvelles cartes'] }],
  ['Fange # goldene Hirsche', { de: ['Fange 0 goldene Hirsche', 'Fange 1 goldenen Hirsch', 'Fange 2 goldene Hirsche'], en: ['Catch 0 golden stags', 'Catch 1 golden stag', 'Catch 2 golden stags'], es: ['Atrapa 0 ciervos dorados', 'Atrapa 1 ciervo dorado', 'Atrapa 2 ciervos dorados'], fr: ['Attrape 0 cerf d’or', 'Attrape 1 cerf d’or', 'Attrape 2 cerfs d’or'] }],
  ['# deiner Schläge sind vom Schild auf die Burg zurückgeprallt.', { de: ['0 deiner Schläge sind vom Schild auf die Burg zurückgeprallt.', '1 deiner Schläge ist vom Schild auf die Burg zurückgeprallt.', '2 deiner Schläge sind vom Schild auf die Burg zurückgeprallt.'], en: ['0 of your blows bounced off the shield back onto the castle.', '1 of your blows bounced off the shield back onto the castle.', '2 of your blows bounced off the shield back onto the castle.'], es: ['0 de tus golpes rebotaron en el escudo contra el castillo.', '1 de tus golpes rebotó en el escudo contra el castillo.', '2 de tus golpes rebotaron en el escudo contra el castillo.'], fr: ['0 de tes coups a rebondi du bouclier sur le château.', '1 de tes coups a rebondi du bouclier sur le château.', '2 de tes coups ont rebondi du bouclier sur le château.'] }],
];
test('Bei 0, 1 und 2 stehen Einzahl und Mehrzahl in allen Sprachen richtig', () => {
  for (const [satz, soll] of SAETZE) for (const l of ['de', 'en', 'es', 'fr'] as const) { stelleSprache(l); for (const n of [0, 1, 2]) assert.equal(sage(satz.replaceAll('#', String(n))), soll[l][n]); }
  stelleSprache('fr'); assert.equal(sage('1,5 Perlen'), '1,5 perle'); assert.equal(sage('21 Perlen'), '21 perles'); assert.equal(sage('10 Perlen'), '10 perles'); stelleSprache('de'); assert.equal(sage('+1 Perlen, +21 Perlen'), '+1 Perle, +21 Perlen');
});
/** Wörter, die hinter einer 1 so bleiben dürfen: gleich in Einzahl und Mehrzahl, kein Hauptwort oder kein Zählwort */
const BLEIBT: Record<Sprache, RegExp> = {
  de: /^(?:Als|Andenken|Beben|Eisen|Gebäude|Glas|Holz|I+V?|Insel|Kapitel|Kohle|Korn|Kärtchen|Min|Mit|Nahrung|Räuberlager|Sek|Siegel|Std|Stein|Stück|Tuch|Unter|V|Volltreffer|Ziegel)$/,
  en: /^(?:brings|doubles|glass|has|helps|is|less|s|species|takes)$/, es: /^(?:más|menos|s)$/, fr: /^(?:bains|bois|fois|pays|plus|pris|s|sans|sous|succès)$/i,
};
test('Jedes Wort hinter einer eingesetzten Zahl kennt seine Einzahl', () => {
  for (const l of ['de', 'en', 'es', 'fr'] as const) {
    const wort = l === 'de' ? /\{\d+\} ([A-ZÄÖÜ]\p{L}*)((?: \p{L}+){0,2})/gu : /\{\d+\} ([\p{L}’]*[sx])(?![\p{L}’])((?: [\p{L}’]+){0,2})/gu, offen = new Set<string>();
    for (const t of TAFEL[l]) for (const [, w, nach] of t.matchAll(wort)) if (!BLEIBT[l].test(w!) && einzahl(`${EINS} ${w}${nach}`, l) === `1 ${w}${nach}`) offen.add(w!);
    assert.deepEqual([...offen], [], `${l}: in einzahl.ts nachtragen oder als unveränderlich eintragen`);
  }
});
