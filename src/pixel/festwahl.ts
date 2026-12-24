// Das Dorffest in Tafeln: der Ruf am Rand und die drei Geschenke zur Wahl
import { KARTEN, RANGNAME, festGrenze, karteVon } from './fest.ts';
import type { Karte } from './fest.ts';
import type { Spiel } from './regeln.ts';
import { sinnbild } from './szenen.ts';
import { bild } from './teile.ts';

const bildVon = (k: Karte): string => (['holz', 'stein', 'korn', 'muenze', 'kohle', 'land'].includes(k.bild) ? bild(k.bild as 'holz') : sinnbild(k.bild));
/** Am Rand der Karte, solange Geschenke bereitliegen */
export const festRuf = (s: Spiel): string => (s.z.fest.wahl.length && !s.z.kampf?.tobt ? `<div class="tafel festruf"><b>Dorffest!</b><p class="klein">Dein Dorf ist gewachsen, und alle wollen feiern. Such ein Geschenk aus.</p><button class="knopf breit" data-tu="fest">Zum Fest</button></div>` : '');
export function festText(s: Spiel): string {
  const f = s.z.fest, hat = KARTEN.filter((k) => f.hat[k.id] && !k.sofort && !k.schub && k.id !== 'wunder');
  return `<h1>Dorffest</h1><p class="mittig">Such dir ein Geschenk aus. Es gilt bis zum Ende dieses Laufs.</p><div class="festkarten">${f.wahl.map((id, i) => { const k = karteVon(id)!; return `<button class="festkarte rang${k.rang}" data-w="karte${id}" style="animation-delay:${i * 0.12}s"><small>${RANGNAME[k.rang]}</small><span class="festbild">${bildVon(k)}</span><b>${k.name}</b><span>${k.text}</span>${f.hat[id] ? `<em>Hast du schon ${f.hat[id]}-mal</em>` : ''}</button>`; }).join('')}</div>${hat.length ? `<p class="festhat">${hat.map((k) => `<span title="${k.name}: ${k.text}">${bildVon(k)}${f.hat[k.id]! > 1 ? '×' + f.hat[k.id] : ''}</span>`).join('')}</p>` : ''}<div class="mitte"><button class="knopf zwei" data-w="nein">Später wählen</button></div>`;
}
export const festFern = (s: Spiel): string => `Nächstes Fest bei ${festGrenze(s.z.fest.n)} Stufen im ganzen Dorf`;
