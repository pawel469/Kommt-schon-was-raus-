// Alte Bekannte auf dem Festland: In jede eroberte Festung darf eine Gruppe einziehen, die man von unterwegs kennt. Sie hilft dort und in den Provinzen daneben.
// Wie sehr, hängt davon ab, wie sehr man ihr geholfen hat: Jeder erfüllte Wunsch ihrer Insel zählt. Nichts meldet sich von selbst, und eine leere Halle schadet nicht.
import type { Menge, Typ, Ware } from './daten.ts';
import { HEIMAT, PROVINZEN, neben } from './festland.ts';
import { ANREISE, BLEIBT, einladbar, gruppe } from './herberge.ts';
import type { Gruppe } from './herberge.ts';
import type { Antwort, Spiel, Stand } from './regeln.ts';

/** p: Provinz, wer: Insel der Gruppe, ab: Spielzeit der Ankunft, da: angekommen */
export interface Bewohner { p: number; wer: string; ab: number; da: boolean }
export type Beistand = 'alles' | 'ausfall' | 'beute' | 'zug' | 'ruestung' | 'leiter' | 'graben' | 'regel' | 'schmiede' | 'pruefung';
/** je: Prozent bei einfacher Kraft; text: auf der Karte der Festung, in der sie wohnen; kurz: bei der Festung nebenan, der es nützt */
interface Art { was: Beistand; je: number; text: (n: number) => string; kurz?: (n: number) => string }
export const BEISTAND: Record<string, Art> = {
  heim: { was: 'alles', je: 5, text: (n) => `Hier und nebenan schafft alles ${n} % mehr. Es schaut ja jemand zu.` },
  bluete: { was: 'ausfall', je: 20, text: (n) => `Ausfälle nebenan sind ${n} % schwächer. Vor dem Tor stehen überall Schafe.`, kurz: (n) => `Ausfälle ${n} % schwächer` },
  wald: { was: 'beute', je: 40, text: (n) => `Fällt eine Festung nebenan, findet ihr ${n} % mehr Vorräte. Sie wissen, wo man Nüsse versteckt.`, kurz: (n) => `Beute ${n} % größer` },
  moor: { was: 'zug', je: 20, text: (n) => `Rabeas Überfälle und Schanzen hier und nebenan sind ${n} % schwächer. Im Nebel verläuft sie sich.`, kurz: (n) => `Schanzenbau ${n} % schwächer` },
  duenen: { was: 'ruestung', je: 8, text: (n) => `Rüstung für Festungen nebenan kostet ${n} % weniger. Das ist ihr Freundschaftspreis.`, kurz: (n) => `Rüstung ${n} % billiger` },
  nord: { was: 'leiter', je: 20, text: (n) => `Belagerungen nebenan gehen ${n} % schneller. Ihre Leitern sind immer lang genug.`, kurz: (n) => `Belagerung ${n} % schneller` },
  ring: { was: 'graben', je: 12, text: (n) => `Belagerungen nebenan beginnen mit ${n} % Loch in der Mauer. Sie waren schon im Burggraben.`, kurz: (n) => `Mauer schon ${n} % löchrig` },
  stein: { was: 'regel', je: 20, text: (n) => `Was diese Provinz gut kann, kann sie noch ${n} % besser. Mittag machen sie trotzdem.` },
  feuer: { was: 'schmiede', je: 15, text: (n) => `Stahl, Eisen und Glas für Rüstungen nebenan kosten ${n} % weniger. Das schmieden sie nach Feierabend.`, kurz: (n) => `Stahl, Eisen und Glas ${n} % billiger` },
  grotte: { was: 'pruefung', je: 1, text: (n) => `Prüfungen nebenan verlangen ${n} weniger. Im Dunkeln zählt keiner so genau nach.`, kurz: (n) => `Prüfung verlangt ${n} weniger` },
};
/** So viel der Rüstung gegen den Nebelkönig bringt jede Gruppe mit, und so viel, wenn sie wohnt wie zu Hause */
export const BRINGT = 0.02, BRINGT_DAHEIM = 0.04, SCHMIEDEWAREN: Ware[] = ['stahl', 'eisen', 'glas'];
/** Wo man wohnt wie zu Hause, hilft man lieber */
export const DAHEIM = 1.5;

export const halle = (z: Stand): Bewohner[] => z.feld?.halle ?? [];
export const bewohner = (z: Stand, p: number): Bewohner | undefined => halle(z).find((b) => b.p === p);
/** 0 bis 3: erfüllte Wünsche ihrer Insel. Die Verwandtschaft zählt stattdessen, wie vielen Leuten man am Burgtor geholfen hat */
export const dank = (z: Stand, wer: string): number => (wer === 'heim' ? Math.min(3, Math.floor(z.gaeste.length / 4)) : [0, 1, 2].filter((i) => z.sterne.includes(wer + ':' + i)).length);
export const daheim = (p: number, wer: string): boolean => p !== HEIMAT && PROVINZEN[p]!.id === wer;
/** 1 bis 3 */
const kraft = (z: Stand, p: number, wer: string): number => (1 + dank(z, wer) / 3) * (daheim(p, wer) ? DAHEIM : 1);
/** Die Zahl, die auf der Karte steht: Prozent, bei Prüfungen Stück */
export const beistandZahl = (z: Stand, p: number, wer: string): number => { const a = BEISTAND[wer]!; return a.was === 'pruefung' ? (kraft(z, p, wer) >= 2 ? 2 : 1) : Math.round(a.je * kraft(z, p, wer)); };
/** Wer gerade wirklich hilft: angekommen, und Rabea sitzt nicht in ihrer Halle */
export const hilftGerade = (z: Stand, b: Bewohner): boolean => b.da && z.feld?.rabea?.besetzt?.p !== b.p;
/** Wie viel bekommt Provinz p davon ab? selbst: Zählt auch, wer in p wohnt */
function von(z: Stand, was: Beistand, p: number, selbst: boolean): number {
  const l = z.feld?.halle; if (!l) return 0; const b = l.find((q) => BEISTAND[q.wer]!.was === was); if (!b || !hilftGerade(z, b) || !((selbst && b.p === p) || (was !== 'regel' && neben(b.p, p)))) return 0;
  return beistandZahl(z, b.p, b.wer) * (was === 'pruefung' ? 1 : 0.01);
}
/** Hilfe für eine Festung nebenan, als Anteil */
export const beistand = (z: Stand, was: Beistand, p: number): number => von(z, was, p, was === 'zug');
/** Faktor auf alles, was in Provinz p gebaut ist; eigen: Die Regel der Provinz gilt für dieses Gebäude */
export const provinzPlus = (z: Stand, p: number, t: Typ): number => (z.feld?.halle ? (1 + von(z, 'alles', p, true)) * (PROVINZEN[p]!.mal[t] ? 1 + von(z, 'regel', p, true) : 1) : 1);
export const koenigHilfe = (z: Stand): number => halle(z).reduce((n, b) => n + (!hilftGerade(z, b) ? 0 : daheim(b.p, b.wer) ? BRINGT_DAHEIM : BRINGT), 0);
/** Was die Rüstung gegen Festung p noch kostet, wenn nebenan die Richtigen wohnen */
export function ruestungMit(z: Stand, p: number, m: Menge): Menge { const h = beistand(z, 'ruestung', p), e = beistand(z, 'schmiede', p); if (h || e) for (const w in m) m[w as Ware]! *= (1 - h) * (SCHMIEDEWAREN.includes(w as Ware) ? 1 - e : 1); return m; }
/** Wer von nebenan bei Festung p mithilft */
export const helfer = (z: Stand, p: number): Bewohner[] => halle(z).filter((b) => BEISTAND[b.wer]!.kurz && hilftGerade(z, b) && neben(b.p, p));

/** Sekunden, bis eine Gruppe wieder umziehen mag. Unterwegs darf man es sich anders überlegen */
export const auspacken = (z: Stand, b: Bewohner | undefined): number => (b?.da ? Math.max(0, b.ab + BLEIBT - z.zeit) : 0);
export const kandidaten = (z: Stand, p: number): Gruppe[] => einladbar(z).filter((q) => bewohner(z, p)?.wer !== q.id);
/** Leere Hallen, für die noch jemand frei ist */
export const leereHallen = (z: Stand): number => (z.feld ? Math.min(z.feld.frei.filter((p) => p !== HEIMAT && !bewohner(z, p)).length, einladbar(z).length - halle(z).length) : 0);
/** Wohnt die Gruppe schon anderswo, tauscht sie mit den Bewohnern den Platz */
export function ziehEin(s: Spiel, p: number, wer: string): Antwort {
  const z = s.z, f = z.feld, q = kandidaten(z, p).find((g) => g.id === wer); if (!f || p === HEIMAT || !f.frei.includes(p)) return 'Diese Halle gehört dir noch nicht'; if (!q) return 'Die kannst du hier nicht einladen';
  if (auspacken(z, bewohner(z, p)) > 0 || auspacken(z, halle(z).find((b) => b.wer === wer)) > 0) return 'Sie haben gerade erst ausgepackt';
  const alt = bewohner(z, p), wo = halle(z).find((b) => b.wer === wer), ab = z.zeit + ANREISE; f.halle = halle(z).filter((b) => b !== alt && b !== wo); f.halle.push({ p, wer, ab, da: false }); if (alt && wo) f.halle.push({ p: wo.p, wer: alt.wer, ab, da: false }); s.ordne(); s.notiere(`Eingeladen: ${q.name}`); return null;
}
/** Lässt ankommen, wer lange genug unterwegs war. Danach zählt jeder Platz neu */
export function hallenZeit(s: Spiel): void { let neu = false; for (const b of halle(s.z)) if (!b.da && s.z.zeit >= b.ab) b.da = neu = true; if (neu) s.ordne(); }
/** Nach dem Laden: nur eroberte Festungen, jede Gruppe und jede Halle einmal, und nur Leute aus dem Reich */
export function heileHalle(z: Stand): void {
  const f = z.feld; if (!f || f.halle === undefined) return; if (!Array.isArray(f.halle)) { delete f.halle; return; } const wer = new Set(['heim', ...(Array.isArray(z.reich) ? z.reich : [])]), orte = new Set<number>();
  f.halle = f.halle.filter((b) => !!b && typeof b === 'object' && b.p !== HEIMAT && f.frei.includes(b.p) && !orte.has(b.p) && !!gruppe(b.wer) && Number.isFinite(b.ab) && b.ab >= 0 && wer.delete(b.wer) && !!orte.add(b.p));
  for (const b of f.halle) { b.ab = Math.min(b.ab, (z.zeit || 0) + ANREISE); b.da = b.da === true; }
}
