// Kleine Bausteine, die alle Tafeln brauchen: Bilder, Preise, Zeiten
import { WNAME } from './daten.ts';
import type { Menge, Ware } from './daten.ts';
import { perlbild, url, zeichen } from './bilder.ts';
import { siegelbild, sternbild } from './fernbilder.ts';
import { kurz } from './regeln.ts';
import type { Spiel } from './regeln.ts';
import { opt } from './optionen.ts';

export const bild = (w: Parameters<typeof zeichen>[0]): string => `<img class="zeichen" src="${url(zeichen(w))}" alt="${w in WNAME ? WNAME[w as Ware] : ''}">`;
/** Warenzeichen sind 16 Punkte breit. Damit alle Punkte gleich groß bleiben, rechnet --z1 (klein) und --z2 (groß) auf ganze Bildschirmpunkte je Zeichenpunkt, auch bei Browserzoom und „Große Schrift“ */
export function rasterZeichen(): void {
  const e = document.body, k = (parseFloat(getComputedStyle(e).getPropertyValue('--mal')) || 1) * (devicePixelRatio || 1), setze = (n: string, m: number): void => e.style.setProperty(n, `${(16 * Math.max(1, m)) / k}px`);
  setze('--z1', Math.floor(k + 0.65)); setze('--z2', Math.ceil(2 * k - 0.5));
}
export const perle = (): string => `<img class="zeichen" src="${url(perlbild())}" alt="Perlen">`;
export const siegel = (): string => `<img class="zeichen" src="${url(siegelbild())}" alt="Siegel">`;
export const stern = (da: boolean): string => `<img src="${url(sternbild(da))}" alt="${da ? 'Stern' : 'Noch kein Stern'}">`;
export const preis = (s: Spiel, m: Menge): string => Object.entries(m).map(([w, n]) => `<span class="preis${s.z.w[w as Ware] >= n ? '' : ' fehlt'}">${bild(w as Ware)}${kurz(n)}</span>`).join('');
export const balken = (v: number): string => `<div class="balken"><i style="width:${Math.floor(Math.min(1, v) * 100)}%"></i></div>`;
/** Kopf der Zieltafel, ein Klick klappt sie auf und zu */
export const zielkopf = (links: string, rechts: string): string => `<button class="zielkopf" data-tu="zielklapp" aria-expanded="${!opt.zielzu}" title="${opt.zielzu ? 'Aufklappen' : 'Zuklappen'}"><span>${links}</span><span>${rechts}</span></button>`;
export const uhr = (n: number): string => { const m = Math.floor(n / 60), h = Math.floor(m / 60), q = (k: number): string => String(k).padStart(2, '0'); return h ? `${h}:${q(m % 60)}:${q(Math.floor(n % 60))}` : `${m}:${q(Math.floor(n % 60))}`; };
export const dauer = (s: number): string => s >= 3600 ? `${Math.floor(s / 3600)} Std. ${Math.floor((s % 3600) / 60)} Min.` : s >= 60 ? `${Math.floor(s / 60)} Min.` : `${Math.floor(s)} Sek.`;

/** Ein Bauwerk im Entstehen: Dahinter steht blass, was es einmal wird */
export const bauwerk = (jetzt: string, fertig: string): string => `<span class="bauwerk">${jetzt === fertig ? '' : `<img class="umriss" src="${fertig}" alt="">`}<img src="${jetzt}" alt=""></span>`;
