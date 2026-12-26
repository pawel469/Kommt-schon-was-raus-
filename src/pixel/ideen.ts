// Was der Baum des Wissens über reine Faktoren hinaus ändert: was Ideen auf fernen Inseln kosten und die Ideen, die eine Regel umstoßen
import { nacht } from './daten.ts';
import type { Typ } from './daten.ts';
import type { Stand } from './regeln.ts';

/** Auf reicheren Inseln kosten Ideen mehr, so wie die Wahrzeichen dort. Sonst wäre der ganze Baum in der ersten Minute leer gekauft */
const TEUER: Record<string, number> = { wald: 2, moor: 8, duenen: 30, nord: 120, ring: 120, stein: 2000, feuer: 6000, grotte: 25000, herz: 60000, fest: 2e6 };
export const teuerung = (z: Stand): number => (z.pruef ? 1 : TEUER[z.insel] ?? 1);
const kennt = (z: Stand, id: string): boolean => z.forsch.includes(id);

export const LICHT = 2.5, FESTTAG = 1.5, FESTTAG_ZEIT = 60, DACH = 0.03, DACH_MAX = 20, WEITER = 1.5, SATT = 1.1, SIEDLER = 3, RUHIG = 1.15;
/** Helle Fenster: Brennt gerade Licht? In der Kristallgrotte immer, dort wird es nie hell */
export const lichtAn = (z: Stand): boolean => kennt(z, 'fenster') && (z.insel === 'grotte' || nacht(z.zeit) > 0.3);
/** Ziegeldächer: So viele Wohnhäuser zählen */
export const daecher = (z: Stand): number => { if (!kennt(z, 'daecher')) return 0; let n = 0; for (const h of z.haeuser) if (h.typ === 'haus') n++; return Math.min(DACH_MAX, n); };
/** Fette Böden: Wer satt ist, schafft mehr. Tiefe Gräben: Dahinter arbeitet es sich ruhig */
export const ideenAlles = (z: Stand, satt: boolean): number => (satt && kennt(z, 'boeden') ? SATT : 1) * (kennt(z, 'graben') ? RUHIG : 1) * (lichtAn(z) ? LICHT : 1) * (1 + DACH * daecher(z));
/** Ochsenkarren: Trägerhäuser helfen weiter */
export const ideenWeit = (z: Stand): number => (kennt(z, 'ochsen') ? WEITER : 1);
/** Jahrmarkt: Nach jedem Auftrag ist Festtag. Er verlängert sich, statt sich zu stapeln */
export function festtag(z: Stand): void {
  if (!kennt(z, 'jahrmarkt')) return; const bis = z.zeit + FESTTAG_ZEIT, da = z.schub.find((q) => q.was === 'alles' && q.k === FESTTAG && q.bis > z.zeit && q.bis <= bis); if (da) da.bis = bis; else z.schub.push({ was: 'alles', k: FESTTAG, bis });
}
/** Winterkorn: hilft im Winter gegen den Frost und dort, wo nie Winter ist, das ganze Jahr */
export const winterkorn = (z: Stand, nie: boolean): number => (nie && kennt(z, 'winterkorn') ? 2 : 1);
/** Lange Speere: Räuber lassen dich ziehen */
export const freierWeg = (z: Stand): boolean => kennt(z, 'speere');
/** Tiefe Gräben: Von allem, was ein Unheil anrichtet, kommt nur wenig an */
export const grabenSchutz = (z: Stand): number => (kennt(z, 'graben') ? 0.25 : 1);
/** Feldmesser: Auf so vielen Stücken Land siedeln Leute. Das erste gehört der Burg, auf dem Festland zählt es genauso */
export const siedler = (z: Stand): number => (kennt(z, 'feldmesser') ? z.land.length - 1 : 0);

// ---------- Umzug, ein Zweig am Erinnerungsbaum ----------
const HUETTEN: Typ[] = ['holzfaeller', 'steinbruch', 'haus'];
/** Merkt sich beim Neuanfang die halbe Stufe der besten Häuser. Der Zweig wird erst danach gekauft, darum immer */
export function merkeHuetten(alt: Stand, neu: Stand): void { for (const t of HUETTEN) { const st = alt.haeuser.reduce((m, h) => (h.typ === t ? Math.max(m, h.st) : m), 0); if (st > 3) neu.hier['umzug.' + t] = Math.floor(st / 2); } }
export const huettenStufe = (z: Stand, t: Typ): number => z.hier['umzug.' + t] ?? 1;
