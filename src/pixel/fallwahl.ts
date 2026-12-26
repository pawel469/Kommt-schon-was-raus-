// Welche Begebenheit als Nächstes kommt, was von einer Antwort bleibt und wer im Kontor einen Auftrag aufhängt. Wie oft etwas kommt, steht in regeln.ts
import { nacht } from './daten.ts';
import { GRUND, INSELKUNDEN, NOCHMAL } from './kundschaft.ts';
import { FAELLE, KUNDEN } from './reich.ts';
import type { Auftrag, Fall, Folge, Umstand, Wahl } from './reich.ts';
import type { Ware } from './daten.ts';
import type { Spiel, Stand } from './regeln.ts';

/** So viele Sekunden vergehen mindestens, bis jemand wieder auftaucht */
export const WIEDER_AB = 600;
const WIEDER = 0.35, HIER = 0.65; // Chance auf ein Wiedersehen, sonst auf etwas von dieser Insel
export const uhr = (z: Stand): number => z.dauer + z.zeit;
/** Gilt der Umstand gerade? */
export const gilt = (s: Spiel, u: Umstand): boolean => (u === 'winter' ? s.winter() : u === 'regen' ? s.regen() : u === 'nacht' ? s.dunkel() || nacht(s.z.zeit) > 0.5 : u === 'hunger' ? !s.satt : s.zahl('kaserne') > 0);
/** Wie es ausgeht: erst der Umstand, dann das Glück */
export const ausgang = (s: Spiel, w: Wahl): Folge => (w.bei && gilt(s, w.bei.wann) ? w.bei.dann : w.glueck !== undefined && Math.random() >= w.glueck ? w.pech! : w);
const perlig = (w: Wahl): boolean => !!(w.perlen || w.pech?.perlen || w.bei?.dann.perlen);
/** Wann wurde das entschieden, worauf dieser Fall folgt? */
const vorher = (z: Stand, nach: string): number | undefined => z.erinnert[nach] ?? (nach.includes(':') ? undefined : z.erinnert[nach + ':a'] ?? z.erinnert[nach + ':b']);
export function passt(s: Spiel, f: Fall): boolean {
  const z = s.z; if (f.nur && f.nur !== (z.insel || 'heim') && !(z.feld && f.nur !== 'heim' && (f.nur !== 'nord' || s.winter()))) return false; if (f.braucht && !s.zahl(f.braucht)) return false; if (f.fern && f.fern === z.insel) return false;
  if (f.nach) { const t = vorher(z, f.nach); if (t === undefined || uhr(z) - t < WIEDER_AB) return false; } return (!perlig(f.a) && !perlig(f.b)) || s.hafenOffen();
}
const eins = <T>(l: readonly T[]): T => l[(Math.random() * l.length) | 0]!;
/** Erst was man noch nie sah, dann was am längsten her ist. z.faelle steht in der Reihenfolge, in der es geschah */
export function naechsterFall(s: Spiel): Fall | null {
  const z = s.z, da = FAELLE.filter((f) => passt(s, f)); if (!da.length) return null; let l = da.filter((f) => !z.faelle.includes(f.id) || f.nach); if (!l.length) l = da.sort((a, b) => z.faelle.indexOf(a.id) - z.faelle.indexOf(b.id)).slice(0, 5);
  const wieder = l.filter((f) => f.nach), hier = l.filter((f) => f.nur === (z.insel || 'heim')), rest = l.filter((f) => !f.nach); const f = wieder.length && (!rest.length || Math.random() < WIEDER) ? eins(wieder) : hier.length && Math.random() < HIER ? eins(hier) : eins(rest.length ? rest : l);
  z.faelle = [...z.faelle.filter((id) => id !== f.id), f.id]; if (f.nach) for (const q of [f.nach, f.nach + ':a', f.nach + ':b']) delete z.erinnert[q]; return f; // jedes Wiedersehen gibt es nur einmal je Entscheidung
}
/** Merkt sich, was man geantwortet hat, falls darauf noch etwas folgt */
export function merkeWahl(z: Stand, f: Fall, b: boolean): void { delete z.erinnert[f.id + ':a']; delete z.erinnert[f.id + ':b']; const k = f.id + (b ? ':b' : ':a'); if (FAELLE.some((q) => q.nach === k || q.nach === f.id)) z.erinnert[k] = uhr(z); }

// ---------- Kontor ----------
/** Beliefert man jemanden zum dritten Mal, kennt man sich */
const STAMM = 2; let neulich: string[] = [];
/** Eins, das nicht gerade erst dran war und nicht schon aushängt */
function frisch(l: readonly string[], haengt: string[]): string { const n = l.filter((t) => !haengt.includes(t)), m = n.filter((t) => !neulich.includes(t)), t = eins(m.length ? m : n.length ? n : l); neulich.push(t); if (neulich.length > 60) neulich = neulich.slice(-60); return t; }
export function besteller(z: Stand, w: Ware): Pick<Auftrag, 'wer' | 'grund'> {
  const da = z.auftraege.map((a) => a.wer), insel = (INSELKUNDEN[z.insel] ?? []).filter((k) => !da.includes(k)), wer = frisch(insel.length && Math.random() < 0.4 ? insel : KUNDEN, da), kennt = (z.erinnert['kunde ' + wer] ?? 0) >= STAMM;
  return { wer, grund: frisch(kennt && Math.random() < 0.3 ? NOCHMAL : GRUND[w] ?? NOCHMAL, z.auftraege.map((a) => a.grund ?? '')) };
}
export function merkeKunde(z: Stand, wer: string): void { const k = 'kunde ' + wer; z.erinnert[k] = (z.erinnert[k] ?? 0) + 1; }
