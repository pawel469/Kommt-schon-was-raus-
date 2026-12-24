// Die Tafel zur Herberge, am selben Platz wie die eines Hauses: wer da ist, und wen man einladen kann
import { url } from './bilder.ts';
import { DEF } from './daten.ts';
import { ANREISE, BLEIBT, bleiben, einladbar, gruppe, mittag, unterwegs, wohnt } from './herberge.ts';
import type { Gruppe } from './herberge.ts';
import { mitbringsel } from './herbergenbild.ts';
import type { Spiel } from './regeln.ts';

/** Angetippt ist noch nicht eingeladen */
let gemerkt = '';
export const merkeGast = (id: string): void => { gemerkt = gemerkt === id ? '' : id; };
export const gemerkterGast = (): string => gemerkt;
const beide = (q: Gruppe): string => `<p class="gabe">${q.gabe}</p><p class="eigen">${q.eigen}</p>`;
export function herbergentafel(s: Spiel): string {
  const z = s.z, da = wohnt(z), weg = unterwegs(z), l = einladbar(z).filter((q) => q.id !== z.quartier.wer), rest = Math.ceil(bleiben(z)), wahl = l.find((q) => q.id === gemerkt);
  const oben = da ? `<div class="gastda"><img src="${url(mitbringsel(da.id))}" alt=""><div><b>${da.name}</b>${beide(da)}</div></div>${mittag(z) ? '<p class="klein">Gerade ist Mittag.</p>' : ''}` : weg ? `<p><b>${gruppe(z.quartier.wer)!.name}</b></p><p class="klein">Das Gepäck ist schon da. Sie selbst kommen in ${Math.ceil(z.quartier.ab - z.zeit)} s.</p>` : '<p>Die Betten sind gemacht. Du kannst Leute von einer deiner Inseln einladen, oder es bleibt ruhig.</p>';
  const unten = rest > 0 ? `<p class="klein">Sie haben gerade erst ausgepackt. Umziehen geht erst in ${rest} s.</p>` : `<div class="gastwahl">${l.map((q) => `<button data-gast="${q.id}" aria-pressed="${wahl === q}" aria-label="${q.name}" title="${q.name}"><img src="${url(mitbringsel(q.id))}" alt=""></button>`).join('')}</div>`
    + (wahl ? `<b>${wahl.name}</b>${beide(wahl)}<div class="knopfe"><button class="knopf breit" data-tu="einladen">Einladen</button></div><p class="klein">Die Anreise dauert ${ANREISE} s. Danach bleiben sie wenigstens ${BLEIBT / 60} Minuten.</p>` : '');
  return `<div class="tafel herberge"><h2><span>${DEF.herberge.name}</span><small></small><button class="zu-x" data-tu="zu" aria-label="Schließen">×</button></h2>${oben}${unten}<div class="knopfe">${z.quartier.wer ? `<button class="knopf zwei breit" data-tu="verabschieden" ${rest > 0 ? 'disabled' : ''}>Verabschieden</button>` : '<button class="knopf weg" data-tu="weg">Abreißen</button>'}</div></div>`;
}
