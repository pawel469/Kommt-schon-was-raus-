// Reisebuch: Was von der ganzen Reise bleibt. Jeder Ort merkt sich still, wie lange man dort war, gezeigt wird das erst nach dem Weltreich
import { ERFOLGE } from './erfolge.ts';
import { ANDENKEN } from './kartentisch.ts';
import { PRUEFUNGEN, RAENGE, raenge } from './pruefungen.ts';
import { FESTLAND } from './festland.ts';
import { INSELN } from './reich.ts';
import type { Spiel, Stand } from './regeln.ts';
import { TIERE, artenZahl } from './tierbuch.ts';

/** zeit in Sekunden über alle Besuche, haeuser: so viele waren es höchstens, mal: Besuche oder Anläufe. ende: die erste Insel ist geschafft. luecke: Der Stand ist älter als das Buch, die Zeit davor kennt niemand */
export interface Halt { zeit: number; haeuser: number; mal: number; ende?: number; luecke?: number }
export const ERSTE_INSEL = 'erste', RUHIG = 'ruhig';
/** Unter welchem Namen der Ort im Buch steht. Alle Anläufe auf der ersten Insel gehören zusammen */
export const halteort = (z: Stand): string => z.insel || z.aufgabe || (z.reise[ERSTE_INSEL]?.ende || (z.reich.length && z.lauf > 1) ? RUHIG : ERSTE_INSEL);
/** Das Buch, als ginge man jetzt. Der Stand selbst bleibt, wie er ist */
export function halte(z: Stand): Record<string, Halt> {
  const id = halteort(z), v = z.reise[id]; if (!z.zeit) return { ...z.reise }; return { ...z.reise, [id]: { ...v, zeit: (v?.zeit ?? 0) + z.zeit, haeuser: Math.max(v?.haeuser ?? 0, z.haeuser.length), mal: (v?.mal ?? 0) + 1, ...(id === ERSTE_INSEL && z.wegfrei ? { ende: 1 } : {}) } };
}
/** Aus dem Speicher: Kaputtes fällt weg. Ein Stand von früher weiß nur, wo man schon war */
export function heileReise(z: Stand): void {
  const alt = z.reise as unknown, gut = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0; if (alt && typeof alt === 'object' && !Array.isArray(alt)) { for (const [k, h] of Object.entries(z.reise)) if (!h || !gut(h.zeit) || !gut(h.haeuser) || !gut(h.mal)) delete z.reise[k]; return; }
  z.reise = {}; if (z.lauf > 1) for (const id of [ERSTE_INSEL, ...(Array.isArray(z.reich) ? z.reich : [])]) if (id !== z.insel && (id !== ERSTE_INSEL || z.insel || z.aufgabe || z.reich?.length)) z.reise[id] = { zeit: 0, haeuser: 0, mal: 1, luecke: 1, ...(id === ERSTE_INSEL ? { ende: 1 } : {}) };
}
export const buchOffen = (s: Spiel): boolean => !s.z.pruef && s.z.weltreich > 0;

/** Was nach dem Weltreich noch zu tun ist. hin: wohin ein Klick führt */
export interface Offen { hin: 'tisch' | 'pruef' | 'sterne' | 'natur' | 'erfolge'; hat: number; n: number }
export const offenes = (s: Spiel): Offen[] => [
  { hin: 'tisch', hat: s.z.tisch.andenken.length, n: ANDENKEN.length }, { hin: 'pruef', hat: raenge(s.z), n: PRUEFUNGEN.length * RAENGE }, { hin: 'sterne', hat: s.z.sterne.length, n: (INSELN.length + 1) * 3 },
  { hin: 'natur', hat: artenZahl(s), n: TIERE.length }, { hin: 'erfolge', hat: s.z.erfolge.length, n: ERFOLGE.length },
];
/** Die erste Insel im Reich, auf der noch ein Wunsch offen ist */
export const ohneStern = (s: Spiel): string => [...INSELN, FESTLAND].find((q) => q.wuensche.some((_, i) => !s.z.sterne.includes(q.id + ':' + i)))?.id ?? FESTLAND.id;
