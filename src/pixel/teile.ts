// Kleine Bausteine, die alle Tafeln brauchen: Bilder, Preise, Zeiten
import { WNAME } from './daten.ts';
import type { Menge, Ware } from './daten.ts';
import { perlbild, url, zeichen } from './bilder.ts';
import { siegelbild, sternbild } from './fernbilder.ts';
import { kurz } from './regeln.ts';
import type { Spiel } from './regeln.ts';

export const bild = (w: Parameters<typeof zeichen>[0]): string => `<img src="${url(zeichen(w))}" alt="${w in WNAME ? WNAME[w as Ware] : ''}">`;
export const perle = (): string => `<img src="${url(perlbild())}" alt="Perlen">`;
export const siegel = (): string => `<img src="${url(siegelbild())}" alt="Siegel">`;
export const stern = (da: boolean): string => `<img src="${url(sternbild(da))}" alt="${da ? 'Stern' : 'Noch kein Stern'}">`;
export const preis = (s: Spiel, m: Menge): string => Object.entries(m).map(([w, n]) => `<span class="preis${s.z.w[w as Ware] >= n ? '' : ' fehlt'}">${bild(w as Ware)}${kurz(n)}</span>`).join('');
export const balken = (v: number): string => `<div class="balken"><i style="width:${Math.floor(Math.min(1, v) * 100)}%"></i></div>`;
export const uhr = (n: number): string => { const m = Math.floor(n / 60), h = Math.floor(m / 60), q = (k: number): string => String(k).padStart(2, '0'); return h ? `${h}:${q(m % 60)}:${q(Math.floor(n % 60))}` : `${m}:${q(Math.floor(n % 60))}`; };
export const dauer = (s: number): string => s >= 3600 ? `${Math.floor(s / 3600)} Std. ${Math.floor((s % 3600) / 60)} Min.` : s >= 60 ? `${Math.floor(s / 60)} Min.` : `${Math.floor(s)} Sek.`;
