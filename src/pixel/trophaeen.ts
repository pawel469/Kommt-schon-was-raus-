// Die Schatzkammer: Jeder bezwungene Gegner lässt etwas da. Nur was auf einem Sockel steht, wirkt, und jede Trophäe wirkt anders
import { DEF, nacht } from './daten.ts';
import type { Typ } from './daten.ts';
import type { Antwort, Spiel, Stand } from './regeln.ts';

/** id ist die des Gegners */
export interface Trophaee { id: string; name: string; text: string }
export const TROPHAEEN: Trophaee[] = [
  { id: 'dornen', name: 'Dornenkranz', text: 'Von Hand sammelst du doppelt so viel' },
  { id: 'woelfe', name: 'Frostzahn', text: 'Der Winter bremst Höfe und Fischer nicht mehr, sie schaffen dann sogar ein Viertel mehr' },
  { id: 'riese', name: 'Steinherz', text: 'Steinbrüche schaffen anderthalbmal so viel' },
  { id: 'hain', name: 'Setzling im Topf', text: 'Wenn es regnet, arbeitet alles 25 % schneller' },
  { id: 'hummel', name: 'Honigtopf', text: 'Satte Leute arbeiten noch einmal 10 % schneller' },
  { id: 'keiler', name: 'Goldpilz', text: 'Goldene Hirsche kommen doppelt so oft' },
  { id: 'krake', name: 'Tintenfass', text: 'Neue Aufträge im Kontor kommen doppelt so schnell' },
  { id: 'wurm', name: 'Wüstensanduhr', text: 'Bist du fort, arbeiten deine Leute vier Stunden länger weiter' },
  { id: 'baer', name: 'Ewige Schneeflocke', text: 'Im Winter arbeitet alles 25 % schneller' },
  { id: 'krabbe', name: 'Perlmuschel', text: 'Schiffe bringen anderthalbmal so viele Perlen heim' },
  { id: 'schlange', name: 'Funkelstein', text: 'Minen für Kohle, Erz und Gold schaffen 40 % mehr' },
  { id: 'molch', name: 'Glutschale', text: 'Alles mit Ofen schafft 40 % mehr: Schmelze, Köhlerei, Ziegelei, Glashütte und Stahlwerk' },
  { id: 'spinne', name: 'Glitzernetz', text: 'Trägerhäuser helfen anderthalbmal so viel' },
  { id: 'wal', name: 'Singendes Muschelhorn', text: 'Nachts arbeitet alles 25 % schneller' },
  { id: 'rabea1', name: 'Rabenfeder', text: 'Belagerungen gehen 30 % schneller' },
  { id: 'vogel', name: 'Blitz im Glas', text: 'Der Segen hält 45 statt 30 Sekunden' },
  { id: 'rabea2', name: 'Letzter Brandpfeil', text: 'Deine Schläge treffen Gegner ein Viertel härter' },
  { id: 'rabea3', name: 'Rabeas Helm', text: 'Zusammen ist man stark: Alles arbeitet 5 % schneller für jede andere Trophäe auf einem Sockel' },
];
/** Zwei, die sich mögen. Der Tipp steht da, solange niemand sie zusammen aufgestellt hat */
export interface Paar { id: string; a: string; b: string; name: string; text: string; tipp: string }
export const PAARE: Paar[] = [
  { id: 'garten', a: 'dornen', b: 'hain', name: 'Wilder Garten', text: 'Abgeerntetes wächst dreimal so schnell nach', tipp: 'Zwei, die Wurzeln schlagen' },
  { id: 'winter', a: 'woelfe', b: 'baer', name: 'Kalte Pfoten', text: 'Im Winter arbeitet alles noch einmal 15 % schneller', tipp: 'Zwei, die nie frieren' },
  { id: 'fels', a: 'riese', b: 'schlange', name: 'Steinreich', text: 'Steinbrüche und Minen schaffen noch einmal 25 % mehr', tipp: 'Zwei mit sehr harter Haut' },
  { id: 'koeder', a: 'hummel', b: 'keiler', name: 'Süßer Köder', text: 'Goldene Hirsche bringen doppelt so viel', tipp: 'Ein Festmahl am Waldrand' },
  { id: 'see', a: 'krabbe', b: 'wal', name: 'Ruf der See', text: 'Schiffe fahren ein Viertel schneller', tipp: 'Zwei, die nach Salz riechen' },
  { id: 'himmel', a: 'molch', b: 'vogel', name: 'Himmelsfeuer', text: 'Der Segen ist ein Viertel früher wieder bereit', tipp: 'Zwei, an denen man sich verbrennt' },
];
/** auf: was auf den Sockeln steht; paare: schon entdeckte Paare. Beides bleibt für immer. Welche Trophäen man hat, sagt Stand.wesen */
export interface Schatz { auf: string[]; paare: string[] }
export const neuerSchatz = (): Schatz => ({ auf: [], paare: [] });
export const trophaee = (id: string): Trophaee | undefined => TROPHAEEN.find((t) => t.id === id);
/** Räumt auf, was aus einem gesicherten Text kommt */
export const heilerSchatz = (q: Partial<Schatz> | null | undefined, wesen: string[]): Schatz => ({ auf: Array.isArray(q?.auf) ? [...new Set(q.auf)].filter((id) => trophaee(id) && wesen.includes(id)).slice(0, sockel(wesen.length)) : [], paare: Array.isArray(q?.paare) ? PAARE.filter((p) => q.paare!.includes(p.id)).map((p) => p.id) : [] });

export const SOCKEL_AB = [0, 0, 0, 8, 14]; // so viele Trophäen braucht der Sockel
export const sockel = (trophaeen: number): number => SOCKEL_AB.filter((n) => trophaeen >= n).length;
export const steht = (z: Stand, id: string): boolean => z.schatz.auf.includes(id);
export const paarDa = (z: Stand, id: string): boolean => { const p = PAARE.find((q) => q.id === id)!; return steht(z, p.a) && steht(z, p.b); };
/** Wie viele könnte man gerade noch aufstellen? Für die Zahl am Reiter */
export const schatzZahl = (s: Spiel): number => Math.min(sockel(s.z.wesen.length), s.z.wesen.length) - s.z.schatz.auf.length;

const IM_KAMPF = 'Mitten im Kampf bleibt alles stehen';
export function stelleAuf(s: Spiel, id: string): Antwort {
  const z = s.z, q = z.schatz; if (!trophaee(id) || !z.wesen.includes(id)) return 'Diese Trophäe hast du noch nicht'; if (steht(z, id)) return 'Sie steht schon da'; if (z.kampf?.tobt) return IM_KAMPF; if (q.auf.length >= sockel(z.wesen.length)) return 'Alle Sockel sind voll. Nimm erst etwas herunter';
  q.auf.push(id); s.ordne(); for (const p of PAARE) if (!q.paare.includes(p.id) && paarDa(z, p.id)) { q.paare.push(p.id); s.ereignis('paar', { text: `Ein Paar entdeckt: ${p.name}! ${p.text}` }); } return null;
}
export function nimmAb(s: Spiel, id: string): Antwort { const z = s.z; if (!steht(z, id)) return 'Sie steht auf keinem Sockel'; if (z.kampf?.tobt) return IM_KAMPF; z.schatz.auf = z.schatz.auf.filter((q) => q !== id); s.ordne(); return null; }

// ---------- Was sie bewirken. Die Regeln fragen hier nach ----------
const OFEN: Typ[] = ['schmelze', 'koehler', 'ziegelei', 'glashuette', 'stahlwerk'];
/** Faktor auf alle Arbeit */
export function schatzAlles(s: Spiel): number {
  const z = s.z; if (!z.schatz.auf.length) return 1; let k = 1;
  if (steht(z, 'hain') && s.regen()) k *= 1.25; if (steht(z, 'hummel') && s.satt) k *= 1.1; if (steht(z, 'wal') && (s.dunkel() || nacht(z.zeit) > 0.3)) k *= 1.25;
  if (s.winter()) { if (steht(z, 'baer')) k *= 1.25; if (paarDa(z, 'winter')) k *= 1.15; } if (steht(z, 'rabea3')) k *= 1 + 0.05 * (z.schatz.auf.length - 1); return k;
}
/** Faktor auf eine Gebäudeart */
export function schatzTyp(s: Spiel, t: Typ): number {
  const z = s.z; if (!z.schatz.auf.length) return 1; const mine = DEF[t].lage === 'ader'; let k = 1;
  if (t === 'steinbruch' && steht(z, 'riese')) k *= 1.5; if (mine && steht(z, 'schlange')) k *= 1.4; if ((mine || t === 'steinbruch') && paarDa(z, 'fels')) k *= 1.25; if (OFEN.includes(t) && steht(z, 'molch')) k *= 1.4;
  if ((t === 'hof' || t === 'fischer') && steht(z, 'woelfe') && s.winter()) k *= 1.25; return k;
}
export const handMal = (z: Stand): number => (steht(z, 'dornen') ? 2 : 1), nachwuchs = (z: Stand): number => (paarDa(z, 'garten') ? 25 / 3 : 25);
export const traegerMal = (z: Stand): number => (steht(z, 'spinne') ? 1.5 : 1), hirschRuhe = (z: Stand): number => (steht(z, 'keiler') ? 0.5 : 1), hirschMal = (z: Stand): number => (paarDa(z, 'koeder') ? 2 : 1);
export const segenDauer = (z: Stand): number => (steht(z, 'vogel') ? 45 : 30), segenRuhe = (z: Stand): number => (paarDa(z, 'himmel') ? 0.75 : 1);
export const perlenMal = (z: Stand): number => (steht(z, 'krabbe') ? 1.5 : 1), fahrtMal = (z: Stand): number => (paarDa(z, 'see') ? 0.75 : 1), auftragRuhe = (z: Stand): number => (steht(z, 'krake') ? 0.5 : 1);
export const wachStunden = (z: Stand): number => (steht(z, 'wurm') ? 4 : 0), wuchtMal = (z: Stand): number => (steht(z, 'rabea1') ? 1.3 : 1), hiebMal = (z: Stand): number => (steht(z, 'rabea2') ? 1.25 : 1);
