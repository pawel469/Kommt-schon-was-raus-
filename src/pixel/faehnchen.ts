// Ordnung über der Karte: Neben dem Ziel ist höchstens ein Anliegen als Tafel offen. Alles andere hängt als Fähnchen am Rand, bis man es anklickt
import { url } from './bilder.ts';
import { wimpel } from './tafelbild.ts';

/** rang: was wichtiger ist, geht zuerst auf; eilt: öffnet sich sofort; wo: an welcher Stelle die Tafel steht; rest: Zeit, die noch bleibt, 1 bis 0 */
export interface Anliegen { id: string; rang: number; wo: 'unheil' | 'fall' | 'ziel'; titel: string; bild: HTMLCanvasElement; farbe: string; html: string; eilt?: boolean; rest?: number }
/** So lange (Millisekunden) bleibt eine Tafel stehen, die von allein aufging. Danach hängt sie als Fähnchen am Rand */
export const LESEZEIT = 20000;
let offen = '', selbst = false, seit = 0, zuletzt = ''; const kennt = new Map<string, number>(), gesehen = new Set<string>();
/** Neues geht von allein auf, wenn nichts offen ist oder es wichtiger ist. Was der Spieler selbst geöffnet hat, weicht nur, wenn es eilt */
export function waehleOffen(l: Anliegen[]): Anliegen | null {
  const da = new Set(l.map((q) => q.id)), hoechst = (r: Anliegen[]): Anliegen | undefined => r.reduce<Anliegen | undefined>((a, b) => (a && a.rang >= b.rang ? a : b), undefined), neu = hoechst(l.filter((q) => !kennt.has(q.id)));
  for (const k of [...kennt.keys()]) if (!da.has(k)) { kennt.delete(k); gesehen.delete(k); } for (const q of l) if (!kennt.has(q.id)) kennt.set(q.id, performance.now());
  let jetzt = l.find((q) => q.id === offen), weg = false; if (!jetzt && offen) { offen = ''; selbst = false; weg = true; }
  if (neu && (!jetzt || (neu.rang > jetzt.rang && (!selbst || neu.eilt)))) { jetzt = neu; offen = neu.id; selbst = false; }
  if (!jetzt && weg && (jetzt = hoechst(l.filter((q) => q.rang >= 60 && !gesehen.has(q.id))))) offen = jetzt.id; // ist etwas erledigt, rückt nach, was noch niemand gelesen hat
  const n = performance.now(); if (offen !== zuletzt || (typeof document !== 'undefined' && document.querySelector('.tafel:hover'))) { zuletzt = offen; seit = n; }
  if (jetzt) gesehen.add(jetzt.id); if (jetzt && !selbst && !jetzt.eilt && jetzt.wo !== 'ziel' && n - seit > LESEZEIT) { offen = zuletzt = ''; return null; }
  return jetzt ?? null;
}
export const oeffne = (id: string): void => { offen = id; selbst = true; zuletzt = ''; };
export const falte = (): void => { offen = ''; selbst = false; };
const gelesen = new Map<string, number>();
/** Zahl am Reiter: nur, was seit dem letzten Blick auf die Seite dazugekommen ist. auf: die Seite ist gerade zu sehen */
export function neuesAm(reiter: string, n: number, auf: boolean): number { const alt = auf ? n : Math.min(n, gelesen.get(reiter) ?? 0); gelesen.set(reiter, alt); return n - alt; }
export const vergiss = (): void => { falte(); kennt.clear(); gesehen.clear(); gelesen.clear(); };
/** Der Knopf, der eine Tafel wieder zum Fähnchen macht */
export const faltknopf = '<button class="falte" data-tu="falte" aria-label="Zuklappen" title="Zuklappen"></button>';
/** Neue Fähnchen zeigen ein paar Sekunden lang ihren Namen */
export const fahnen = (l: Anliegen[]): string => l.map((q) => `<button class="fahne${performance.now() - (kennt.get(q.id) ?? 0) < 5000 ? ' neu' : ''}" data-fahne="${q.id}" aria-label="${q.titel}" style="background-image:url(${url(wimpel(q.farbe))})"><img src="${url(q.bild)}" style="width:${q.bild.width * 2}px" alt="">${q.rest === undefined ? '' : `<em style="width:${Math.round(Math.max(0, Math.min(1, q.rest)) * 32)}px"></em>`}<span>${q.titel}</span></button>`).join('');
