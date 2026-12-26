// Kleine Antworten auf jede Handlung: Knöpfe federn, Waren fliegen in die Leiste, Neues stempelt sich ein, geschaffte Ziele rutschen hinaus.
// Alles läuft über kurze Animationen neben dem Bestand, der Aufbau der Tafeln bleibt unberührt
import type { Menge, Ware } from './daten.ts';
import { url, zeichen } from './bilder.ts';
import { opt } from './optionen.ts';
import { kurz } from './regeln.ts';
import { sage } from './sprache.ts';
import { bild } from './teile.ts';

const still = typeof matchMedia === 'undefined' ? null : matchMedia('(prefers-reduced-motion: reduce)');
export const ruht = (): boolean => opt.ruhig || !!still?.matches;
/** Kurz eindrücken und zurückfedern */
export function federe(e: Element | null | undefined, k = 0.93): void { if (e && !ruht()) e.animate([{ scale: `${k + 0.02} ${k}` }, { scale: `${2.03 - k} ${2.05 - k}`, offset: 0.55 }, { scale: '1' }], { duration: 190, easing: 'ease-out' }); }
if (typeof document !== 'undefined') document.addEventListener('click', (e) => { const b = (e.target as Element).closest('.knopf, #leiste button, .fahne, .mengenwahl button, .zielzeile, .baumtor, .karte button'); if (b && !(b as HTMLButtonElement).disabled) federe(b); }, true);
/** Etwas Neues im Menü: Es fällt wie ein Stempel aufs Papier */
export function stemple(e: Element | null, warte = 0): void { if (e && !ruht()) e.animate([{ scale: '1.35', rotate: '-4deg', opacity: 0 }, { scale: '.95', rotate: '1deg', opacity: 1, offset: 0.6 }, { scale: '1', rotate: '0deg', opacity: 1 }], { duration: 340, delay: warte, easing: 'ease-in', fill: 'backwards' }); }

/** Eine Tafel oder Seite gleitet herein, von dx, dy her */
export function gleite(e: Element | null, dx = 0, dy = 10): void { if (e && !ruht()) e.animate([{ translate: `${dx}px ${dy}px`, opacity: 0.2 }, { translate: '0 0', opacity: 1 }], { duration: 170, easing: 'ease-out' }); }
/** Meldet sich, sobald in einem leeren Bereich etwas erscheint, und lässt es hereingleiten */
export function achteAuf(id: string, dx: number, dy: number): void { const e = document.getElementById(id); if (!e) return; let da = e.childElementCount; new MutationObserver(() => { const n = e.childElementCount; if (n && !da) gleite(e, dx, dy); da = n; }).observe(e, { childList: true }); }

const sichtbar = (e: Element | null): e is HTMLElement => !!e && e.getClientRects().length > 0;
/** Wo in der Leiste liegt die Ware? Steht sie gerade nicht einzeln da, zählt ihre Gruppe */
function platz(w: Ware): HTMLElement | null { const l = [...document.querySelectorAll(`#oben [data-ware=${w}]`)], e = l.find(sichtbar) ?? l[0]?.closest('.gruppe') ?? null; return sichtbar(e) ? e : null; }
let unterwegs = 0;
/** Lässt eine Ware vom Bildschirmpunkt zu ihrem Platz in der Leiste fliegen */
export function fliege(w: Ware, x: number, y: number, warte = 0): void {
  if (ruht() || unterwegs > 9) return; const e = platz(w); if (!e) return; const z = (e.querySelector('img') ?? e).getBoundingClientRect(), b = document.createElement('img'), dx = z.left + z.width / 2 - x, dy = z.top + z.height / 2 - y; unterwegs++;
  b.className = 'flug'; b.alt = ''; b.src = url(zeichen(w)); b.style.left = x - 16 + 'px'; b.style.top = y - 16 + 'px'; document.body.append(b);
  b.animate([{ translate: '0 0', scale: '.6', opacity: 0 }, { translate: `${dx * 0.18}px ${dy * 0.1 - 26}px`, scale: '1.15', opacity: 1, offset: 0.28 }, { translate: `${dx}px ${dy}px`, scale: '.8', opacity: 1 }], { duration: 430 + Math.min(200, Math.hypot(dx, dy) / 5), delay: warte, easing: 'ease-in', fill: 'both' }).onfinish = () => { b.remove(); unterwegs--; federe(e, 0.84); };
}
/** Das geschaffte Ziel: Ein Zettel legt sich über seine Zeile, bekommt den Haken, zeigt den Lohn und rutscht hinaus. Meldet false, wenn gerade keine Zieltafel zu sehen ist */
export function hakeAb(text: string, lohn: Menge): boolean {
  const q = sage(text), e = [...document.querySelectorAll('#ziel .zielzeile, #ziel .tafel > b')].find((n) => n.textContent?.trim() === q) ?? document.querySelector('#ziel .tafel'); if (!sichtbar(e)) return false; const t = e.closest('.tafel')!.getBoundingClientRect(), r = e.getBoundingClientRect(), da = [...document.querySelectorAll('.geschafft')].filter((n, i, l) => i > l.length - 2 || (n.remove(), false)), nr = da.length, frei = Math.max(0, ...da.map((n) => (n as HTMLElement).offsetTop + (n as HTMLElement).offsetHeight + 6));
  const d = document.createElement('div'), waren = Object.entries(lohn) as [Ware, number][]; d.className = 'geschafft'; d.style.left = t.left + 'px'; d.style.top = Math.min(innerHeight - 70, Math.max(r.top - 8, frei)) + 'px'; d.style.width = t.width + 'px';
  d.innerHTML = `<i></i><b></b><span>${waren.map(([w, n]) => `<span class="preis">${bild(w)}${sage(`+${kurz(n)}`)}</span>`).join('')}</span>`; d.querySelector('b')!.textContent = q; document.body.append(d); if (ruht()) { setTimeout(() => d.remove(), 2200); return true; }
  d.animate([{ opacity: 0, scale: '1.06' }, { opacity: 1, scale: '1' }], { duration: 140 }); stemple(d.querySelector('i'), 160); setTimeout(() => waren.forEach(([w], i) => fliege(w, t.left + 60 + i * 60, r.top + 34, i * 90)), 650);
  d.animate([{ translate: '0 0', opacity: 1 }, { translate: '14px 0', opacity: 1, offset: 0.25 }, { translate: `${-t.right - 40}px 0`, opacity: 1 }], { duration: 480, delay: 1500 + nr * 180, easing: 'ease-in', fill: 'forwards' }).onfinish = () => d.remove(); return true;
}
