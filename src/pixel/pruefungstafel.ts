// Was man von den Prüfungen sieht: Hinweis im Reiter Reich, Auswahl, Tafel unter dem Ziel und Feier
import { STAEMME } from './daten.ts';
import { url } from './bilder.ts';
import { PRUEFUNGEN, RAENGE, pruefStand, pruefungVon, pruefungenOffen, raenge, rang, regelt, arten, ARTEN } from './pruefungen.ts';
import type { Pruefung } from './pruefungen.ts';
import { pruefungsbild } from './pruefungsbild.ts';
import { kurz } from './regeln.ts';
import type { Spiel } from './regeln.ts';
import { roemisch } from './unheil.ts';
import { balken, stern } from './teile.ts';

const img = (p: Pruefung): string => `<img src="${url(pruefungsbild(p.id))}" alt="">`, sterne = (n: number): string => `<span class="raenge">${[1, 2, 3].map((r) => stern(r <= n)).join('')}</span>`;
export const alleRaenge = PRUEFUNGEN.length * RAENGE;
/** Oben im Reiter Reich */
export function pruefHinweis(s: Spiel): string {
  if (!pruefungenOffen(s)) return ''; const n = raenge(s.z), p = PRUEFUNGEN.find((q) => rang(s.z, q.id) < RAENGE) ?? PRUEFUNGEN[0]!;
  return `<div class="karte pruefkarte">${img(p)}<h3>Prüfungen<span>${n} von ${alleRaenge}</span></h3><p>${n < alleRaenge ? 'Kurze Partien mit einer eigenen Regel. Jede bringt eine Gabe, die es sonst nirgends gibt.' : 'Du hast alle Prüfungen bestanden. Hier stehen deine Gaben.'}</p><div class="knopfe"><button class="knopf breit" data-pruef="wahl">Prüfungen ansehen</button></div></div>`;
}
/** Während der Prüfung steht das hier anstelle des Ziels */
export function pruefTafel(s: Spiel): string {
  const q = s.z.pruef!, p = pruefungVon(q.id)!, { hat, n } = pruefStand(s), weiter = q.fertig && q.rang < RAENGE;
  return `<div class="tafel aufgabe pruefung"><small><span>Prüfung: Rang ${roemisch(q.rang)}</span><span>${q.fertig ? 'Bestanden!' : `${kurz(Math.min(hat, n))} von ${kurz(n)}`}</span></small><b>${p.name}</b><span class="klein regel">${p.regel}.</span>${regelt(s, 'daecher') ? `<span class="klein">Arten: ${arten(s).size} von ${ARTEN}</span>` : ''}<b>${p.ziel(kurz(n))}</b>${balken(q.fertig ? 1 : hat / n)}<div class="knopfe">${weiter ? `<button class="knopf breit" data-pruef="weiter">Weiter zu Rang ${roemisch(q.rang + 1)}</button>` : ''}<button class="knopf zwei breit" data-pruef="heim">${q.fertig ? 'Heimkehren' : 'Abbrechen'}</button></div></div>`;
}
let gewaehlt = '';
/** Auswahl aller acht, darunter Regel, Ziele und Gaben der gewählten */
export function pruefWahl(s: Spiel, dialog: (html: string | null, klick?: (w: string) => void) => void, fertig: (id: string, volk: number) => void): void {
  let volk = s.z.stamm; const zeig = (): void => {
    const p = pruefungVon(gewaehlt) ?? PRUEFUNGEN.find((q) => rang(s.z, q.id) < RAENGE) ?? PRUEFUNGEN[0]!, r = rang(s.z, p.id);
    dialog(`<h2>Prüfungen<span class="zahl">${raenge(s.z)} von ${alleRaenge} Rängen</span></h2><p class="klein">Deine Insel wartet auf dich. Du kannst jederzeit abbrechen und verlierst nichts.</p><div class="inseln pruefwahl">${PRUEFUNGEN.map((q) => `<button data-w="p:${q.id}" class="${q === p ? 'an' : ''}">${img(q)}<b>${q.name}</b>${sterne(rang(s.z, q.id))}</button>`).join('')}</div>`
      + `<div class="pruefdetail"><b>${p.name}: ${p.regel}.</b><p class="klein">${p.tipp}</p><p class="gabe">Gabe für immer: <b>${p.gabe}</b></p><ul>${p.stufen.map((n, i) => `<li class="${i < r ? 'da' : i === r ? 'dran' : ''}">${stern(i < r)}<span>Rang ${roemisch(i + 1)}</span><span>${p.ziel(kurz(n))}</span><span>${p.lohn(i + 1)}</span></li>`).join('')}</ul></div>`
      + (r < RAENGE ? `<div class="volkwahl">${STAEMME.map((v, i) => `<button data-w="v:${i}" class="${volk === i ? 'an' : ''}" title="${v.text}"><i style="background:${v.farbe}"></i>${v.name}</button>`).join('')}</div>` : '')
      + `<div class="mitte">${r < RAENGE ? '<button class="knopf" data-w="los">Antreten</button>' : ''}<button class="knopf zwei" data-w="nein">Zurück</button></div>`, (w) => { if (w === 'nein') { dialog(null); return; } if (w === 'los') { dialog(null); fertig(p.id, volk); return; } if (w[0] === 'p') gewaehlt = w.slice(2); else volk = +w.slice(2); zeig(); });
  }; zeig();
}
export function pruefFeier(s: Spiel): string {
  const q = s.z.pruef!, p = pruefungVon(q.id)!, weiter = q.rang < RAENGE;
  return `<div class="mitte">${img(p).replace('<img', '<img class="pruefbild"')}</div><h1>Bestanden!</h1><p class="mittig">${p.name}, Rang ${roemisch(q.rang)}</p><div class="mitte gross-sterne">${sterne(q.rang)}</div><p class="mittig">Deine Gabe für immer: <b>${p.gabe}</b><br>${p.lohn(q.rang)}.</p>${weiter ? `<p class="mittig klein">Wenn du magst, geht es hier gleich weiter. Rang ${roemisch(q.rang + 1)}: ${p.ziel(kurz(p.stufen[q.rang]!))}.</p>` : ''}<div class="mitte">${weiter ? `<button class="knopf" data-w="weiter">Weiter zu Rang ${roemisch(q.rang + 1)}</button>` : ''}<button class="knopf ${weiter ? 'zwei' : ''}" data-w="heim">Heimkehren</button></div>`;
}
