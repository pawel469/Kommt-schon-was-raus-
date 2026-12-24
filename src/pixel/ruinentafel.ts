// Die Tafel zur alten Ruine, am selben Platz wie die eines Hauses, und ihr Eintrag auf der Seite Erfolge
import { url } from './bilder.ts';
import type { Spiel } from './regeln.ts';
import { RUINEN, RUINE_PLUS, SCHRITTE, WIRKUNGEN, ruineOffen, ruinenort } from './ruine.ts';
import { ruinenkarte } from './ruinenbild.ts';
import { preis } from './teile.ts';

/** Gewählt wird in zwei Griffen, denn es gilt für den ganzen Lauf */
let gemerkt = '';
export const merkeWirkung = (w: string): void => { gemerkt = gemerkt === w ? '' : w; };
export const gemerkteWirkung = (): string => gemerkt;
const TUN = ['Schutt räumen und Mauern richten', 'Mauern hochziehen und Dach zimmern', 'Dach decken und einrichten'];
export function ruinentafel(s: Spiel): string {
  const r = s.z.ruine; if (!r) return ''; const q = ruinenort(s.z.insel), steht = r.st >= SCHRITTE, kopf = `<h2><span>${q.name}</span><small></small><button class="zu-x" data-tu="zu" aria-label="Schließen">×</button></h2>`; let t: string;
  if (r.wahl) t = `<p>${q.steht}</p><p class="ruinwahl fest"><b>${WIRKUNGEN[r.wahl].name}</b><span>${WIRKUNGEN[r.wahl].text}</span></p>`;
  else if (steht) t = `<p>${q.steht}</p><p class="klein">Was soll hier entstehen? Du wählst einmal. Es gilt bis zum Ende dieses Laufs.</p>${q.wahl.map((w) => `<button class="ruinwahl" data-ruinwahl="${w}" aria-pressed="${gemerkt === w}"><b>${WIRKUNGEN[w].name}</b><span>${WIRKUNGEN[w].text}</span></button>`).join('')}<div class="knopfe"><button class="knopf breit" data-tu="ruinefest" ${q.wahl.some((w) => w === gemerkt) ? '' : 'disabled'}>So machen wir es</button></div>`;
  else if (!ruineOffen(s)) t = `<p>${q.was}</p><p class="klein">Wenn ein Markt steht, findet sich jemand, der mit anpackt.</p>`;
  else t = `${r.st ? '' : `<p>${q.was}</p>`}<p class="klein">Schritt ${r.st + 1} von ${SCHRITTE}: ${TUN[r.st]}</p>${r.preis ? `<div class="knopfe"><button class="knopf breit" data-tu="ruine" ${s.reicht(r.preis) ? '' : 'disabled'}>Herrichten</button></div><div class="naechste">${preis(s, r.preis)}</div>` : ''}`;
  return `<div class="tafel ruine">${kopf}${t}</div>`;
}
/** Erscheint erst, wenn die erste wieder steht */
export function ruinenbuch(s: Spiel): string {
  const l = s.z.ruinen; if (!l.length) return ''; return `<h2 class="kopf">Alte Ruinen: ${l.length} von ${RUINEN.length}</h2><p class="klein">Was wieder steht, hilft für immer. Jede macht alles ${Math.round(RUINE_PLUS * 100)} % schneller. Zusammen: +${Math.round(l.length * RUINE_PLUS * 100)} %.</p><div class="wesenbuch ruinenbuch">${RUINEN.filter((q) => l.includes(q.id)).map((q) => `<div><img class="wesen" src="${url(ruinenkarte(q.id))}" alt=""><span>${q.name}</span></div>`).join('')}</div>`;
}
