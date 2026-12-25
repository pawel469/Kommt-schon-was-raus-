// Alte Bekannte auf der Feldzugkarte: wer in einer eroberten Festung wohnt, wen man holen kann und wer von nebenan mithilft
import { BEISTAND, auspacken, beistandZahl, bewohner, daheim, dank, halle, helfer, hilftGerade, kandidaten } from './bekannte.ts';
import { url } from './bilder.ts';
import { HEIMAT, PROVINZEN } from './festland.ts';
import { gruppe } from './herberge.ts';
import { mitbringsel } from './herbergenbild.ts';
import type { Spiel } from './regeln.ts';
import { stern } from './teile.ts';

/** Angetippt ist noch nicht eingezogen. offen: In dieser bewohnten Halle sucht man gerade jemand anderen */
let gemerkt = '', offen = -1;
export const merkeBekannten = (id: string): void => { gemerkt = gemerkt === id ? '' : id; };
export const gemerkterBekannter = (): string => gemerkt;
export const tauscheHalle = (p: number): void => { offen = offen === p ? -1 : p; gemerkt = ''; };
export const schliesseHalle = (): void => { offen = -1; gemerkt = ''; };
const sterne = (s: Spiel, wer: string): string => { const n = dank(s.z, wer); return `<span class="dank">${[0, 1, 2].map((i) => stern(i < n)).join('')}</span>`; };
const zeile = (s: Spiel, p: number, wer: string): string => `<b>${gruppe(wer)!.name}</b>${sterne(s, wer)}<p>${BEISTAND[wer]!.text(beistandZahl(s.z, p, wer))}</p>${daheim(p, wer) ? '<p class="klein">Hier sieht es aus wie bei ihnen. Darum helfen sie anderthalbmal so viel.</p>' : ''}`;
/** Kleines Zeichen auf der Feldzugkarte: das Mitbringsel oder ein Plus für eine leere Halle */
export const hallenzeichen = (s: Spiel, p: number): string => { if (p === HEIMAT || !s.frei(p)) return ''; const b = bewohner(s.z, p); return b ? `<img class="wohnt${b.da ? '' : ' fort'}" src="${url(mitbringsel(b.wer))}" alt="${gruppe(b.wer)!.name}">` : '<i class="leer">+</i>'; };
/** Steht auf der Karte einer eroberten Provinz */
export function hallentafel(s: Spiel, p: number): string {
  const z = s.z, b = bewohner(z, p), rest = Math.ceil(auspacken(z, b)); let h = b ? `<div class="gastda"><img src="${url(mitbringsel(b.wer))}" alt=""><div>${zeile(s, p, b.wer)}${!b.da ? `<p class="klein">Sie kommen in ${Math.max(1, Math.ceil(b.ab - z.zeit))} s an.</p>` : hilftGerade(z, b) ? '' : '<p class="klein rot">Rabeas Leute sitzen in der Halle. So lange hilft hier niemand.</p>'}</div></div>` : '<p>Die Halle steht leer. Alte Bekannte ziehen gern ein und helfen dir nebenan.</p>';
  if (b && offen !== p) return h + (rest > 0 ? '' : `<div class="knopfe"><button class="knopf zwei breit" data-tausch="${p}">Jemand anderen holen</button></div>`);
  const l = kandidaten(z, p), wahl = l.find((q) => q.id === gemerkt), wo = halle(z).find((q) => q.wer === wahl?.id), pack = Math.ceil(auspacken(z, wo));
  h += `<div class="gastwahl">${l.map((q) => `<button data-bekannt="${q.id}" class="${halle(z).some((k) => k.wer === q.id) ? 'fort' : ''}" aria-pressed="${wahl === q}" aria-label="${q.name}" title="${q.name}"><img src="${url(mitbringsel(q.id))}" alt=""></button>`).join('')}</div>`;
  return h + (wahl ? `${zeile(s, p, wahl.id)}${wo ? `<p class="klein">Sie wohnen schon woanders: ${PROVINZEN[wo.p]!.name}</p>${pack > 0 ? `<p class="klein">Umziehen geht erst in ${pack} s.</p>` : ''}` : ''}<div class="knopfe"><button class="knopf breit" data-einzug="${p}" ${pack > 0 ? 'disabled' : ''}>${wo ? (b ? 'Plätze tauschen' : 'Umziehen lassen') : 'Einziehen lassen'}</button></div>` : '<p class="klein">Je mehr Wünsche du ihrer Insel erfüllt hast, desto mehr helfen sie.</p>');
}
/** Steht bei einer Festung, die noch zu nehmen ist */
export const helferzeilen = (s: Spiel, p: number): string => helfer(s.z, p).map((b) => `<li><img class="helfer" src="${url(mitbringsel(b.wer))}" alt=""><span>${BEISTAND[b.wer]!.kurz!(beistandZahl(s.z, b.p, b.wer))}</span></li>`).join('');
