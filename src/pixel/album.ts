// Album: Verlässt man eine Insel, bleibt eine Ansichtskarte des Dorfs zurück. Je Ort eine, die neueste gilt.
import { AUFGABEN } from './daten.ts';
import { inselVon } from './reich.ts';
import type { Spiel } from './regeln.ts';
import { dauer } from './teile.ts';
import { fehlendeKarten, leerregal } from './vitrine.ts';

export interface Ansicht { id: string; ort: string; zeit: number; haeuser: number; bild: string; /** selbst aufgenommen, in diesem Lauf: gilt auch beim Aufbruch noch */ selbst?: number }
export const ALBUM_AB = 5; // Häuser: Ein leerer Strand ist keine Karte wert
const BILD = /^data:image\/png;base64,[A-Za-z0-9+/=]+$/;
/** Name und Kennung des Orts, an dem man gerade ist */
export function ort(s: Spiel, album: Ansicht[]): [string, string] {
  const z = s.z, q = inselVon(z.insel) ?? AUFGABEN.find((a) => a.id === z.aufgabe); return q ? [q.id, q.name] : album.some((k) => k.id === 'erste' && !k.selbst) ? ['ruhig', 'Ruhige Insel'] : ['erste', 'Erste Insel'];
}
/** Die Karte zum Dorf, wie es jetzt ist. null: noch zu klein oder in einer Prüfung */
export function karte(s: Spiel, album: Ansicht[], bild: () => string): Ansicht | null {
  if (s.z.pruef || s.z.haeuser.length < ALBUM_AB) return null; const [id, name] = ort(s, album); const eigen = album.find((k) => k.id === id && k.selbst === s.z.lauf); return { id, ort: name, zeit: s.z.zeit, haeuser: s.z.haeuser.length, bild: eigen?.bild ?? bild() };
}
/** Selbst aufgenommen: gleich ins Album, der Ausschnitt bleibt beim Aufbruch erhalten */
export const aufnahme = (s: Spiel, album: Ansicht[], bild: string): Ansicht => { const [id, name] = ort(s, album); return { id, ort: name, zeit: s.z.zeit, haeuser: s.z.haeuser.length, bild, selbst: s.z.lauf }; };
export const klebeEin = (album: Ansicht[], k: Ansicht): Ansicht[] => [...album.filter((q) => q.id !== k.id), k];
/** Aus dem Speicher: Kaputtes fällt weg */
export function liesAlbum(text: string | null): Ansicht[] {
  try { const l = JSON.parse(text ?? '[]') as Ansicht[]; return Array.isArray(l) ? l.filter((k) => k && typeof k.id === 'string' && typeof k.ort === 'string' && !/[<>&]/.test(k.ort) && Number.isFinite(k.zeit) && Number.isFinite(k.haeuser) && typeof k.bild === 'string' && BILD.test(k.bild)) : []; } catch { return []; }
}
const zeile = (k: Ansicht): string => `${k.haeuser} Gebäude, ${dauer(k.zeit)}`;
let gezeigt: Ansicht[] = [];
/** Das Album des laufenden Spiels, für alle Tafeln */
export const zeigeAlbum = (l: Ansicht[]): void => { gezeigt = l; };
/** Das eigene Dorf von damals, zum Antippen. Leer, wenn es keine Karte gibt */
export const damalsBild = (id: string): Ansicht | null => gezeigt.find((k) => k.id === id) ?? null;
export const damals = (id: string): string => { const i = gezeigt.findIndex((k) => k.id === id); return i < 0 ? '' : `<button class="damals" data-ansicht="${i}" aria-label="Ansichtskarte"><img src="${gezeigt[i]!.bild}" alt=""></button>`; };
export const albumZahl = (): number => gezeigt.length;
export const albumTafel = (album = gezeigt, s?: Spiel): string => (album.length ? `<h2 class="kopf">Album</h2><div class="album">${album.map((k, i) => `<button data-ansicht="${i}"><img src="${k.bild}" alt=""><b>${k.ort}</b></button>`).join('')}</div>` + (s ? leerregal('Leere Seiten', 'Wer mit fünf Gebäuden aufbricht, bekommt eine Karte vom Dorf', fehlendeKarten(s, (id) => album.some((k) => k.id === id)), 'ansichten') : '') : '');
export const ansichtText = (k: Ansicht): string => `<div class="postkarte"><img src="${k.bild}" alt=""><b>${k.ort}</b><small>${zeile(k)}</small></div><div class="knopfe"><button class="knopf breit" data-w="ok">Zurück</button></div>`;
