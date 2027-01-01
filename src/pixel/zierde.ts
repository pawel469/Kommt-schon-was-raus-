// Dorfwünsche: Auf der ersten Insel wünschen sich die Leute nach und nach zwölf kleine Dinge. Jedes steht danach sichtbar im Dorf und zieht mit um.
// So gibt es auch dann etwas zu tun, wenn man auf Stein oder Land spart.
import { WNAME } from './daten.ts';
import type { Menge, Ware } from './daten.ts';
import { B, BLUME, GRAS } from './karte.ts';
import type { Antwort, Spiel, Stand } from './regeln.ts';

/** hand: von Hand sammeln, aus: Stufen ausbauen, gib: Ware schenken (sek: so viele Sekunden Ertrag, mindestens n) */
type Wunsch = { a: 'hand' | 'aus'; n: number } | { a: 'gib'; w: Ware; n: number; sek: number };
export interface Zierde { id: string; name: string; bitte: string; wunsch: Wunsch; dank: string }
export const ZIERDEN: Zierde[] = [
  { id: 'bank', name: 'Eine Bank', bitte: 'Unsere Füße sind müde. Sammle 12-mal von Hand, dann bauen wir uns eine Bank.', wunsch: { a: 'hand', n: 12 }, dank: 'Ah, das tut gut! Setz dich doch dazu.' },
  { id: 'vogelhaus', name: 'Ein Vogelhaus', bitte: 'Die Meisen suchen ein Zuhause. Ein wenig Holz reicht schon.', wunsch: { a: 'gib', w: 'holz', n: 14, sek: 20 }, dank: 'Die Erste ist schon eingezogen und schimpft.' },
  { id: 'laterne', name: 'Eine Laterne', bitte: 'Abends stolpern wir über den Eimer. Baue Häuser um 4 Stufen aus, dann hängen wir ein Licht auf.', wunsch: { a: 'aus', n: 4 }, dank: 'Jetzt sehen wir den Eimer, bevor wir stolpern.' },
  { id: 'beet', name: 'Ein Blumenbeet', bitte: 'Hier fehlt etwas Buntes! Sammle 20-mal von Hand, zwischen den Wurzeln stecken Zwiebeln.', wunsch: { a: 'hand', n: 20 }, dank: 'Rot, gelb und eine, die keiner kennt.' },
  { id: 'leine', name: 'Eine Wäscheleine', bitte: 'Die Hemden trocknen auf dem Amboss. Baue Häuser um 5 Stufen aus, dann ist Platz für eine Leine.', wunsch: { a: 'aus', n: 5 }, dank: 'Wem gehört eigentlich die Hose mit den Punkten?' },
  { id: 'brunnen', name: 'Ein Brunnen', bitte: 'Der Bach ist weit, und der Eimer hat ein Loch. Ein paar Steine für einen Brunnen?', wunsch: { a: 'gib', w: 'stein', n: 12, sek: 20 }, dank: 'Klar und kalt! Der Eimer hat immer noch ein Loch.' },
  { id: 'schaukel', name: 'Eine Schaukel', bitte: 'Die Kinder hängen an der Wäscheleine. Schenk uns etwas Holz für eine Schaukel.', wunsch: { a: 'gib', w: 'holz', n: 60, sek: 25 }, dank: 'Die Kinder dürfen auch mal, wenn die Großen fertig sind.' },
  { id: 'schild', name: 'Ein Wegweiser', bitte: 'Gestern hat sich wieder jemand auf dem Weg zum Holzfäller verlaufen. Baue Häuser um 7 Stufen aus.', wunsch: { a: 'aus', n: 7 }, dank: 'Links geht es heim. Rechts auch, nur später.' },
  { id: 'katze', name: 'Eine Katze', bitte: 'Im Gebüsch maunzt es! Sammle 25-mal von Hand und halte die Augen offen.', wunsch: { a: 'hand', n: 25 }, dank: 'Sie wohnt jetzt hier. Gefragt hat sie nicht.' },
  { id: 'korb', name: 'Ein Bienenkorb', bitte: 'Honig aufs Brot, das wäre fein. Baue Häuser um 9 Stufen aus, die Bienen mögen viel Betrieb.', wunsch: { a: 'aus', n: 9 }, dank: 'Es summt! Bitte nicht wedeln.' },
  { id: 'vogelscheuche', name: 'Eine Vogelscheuche', bitte: 'Die Krähen lachen uns aus. Ein bisschen Holz, und wir bauen jemanden, der zurückschaut.', wunsch: { a: 'gib', w: 'holz', n: 200, sek: 30 }, dank: 'Sie sieht aus wie Onkel Veit. Er ist sehr stolz.' },
  { id: 'baum', name: 'Ein Festbaum', bitte: 'Fast fertig, unser Dorf! Baue Häuser um 12 Stufen aus, dann schmücken wir einen Baum mit Bändern.', wunsch: { a: 'aus', n: 12 }, dank: 'Heute wird getanzt! Morgen fegt dann jemand.' },
];
export const zierdeVon = (id: string): Zierde | undefined => ZIERDEN.find((q) => q.id === id);
/** nr: laufender Wunsch, n: verlangt (0: noch keiner da), von: Zählerstand am Anfang, ab: Sekunden bis zum nächsten */
export interface Zier { da: { id: string; x: number; y: number }[]; n: number; von: number; ab: number; lauf: number }
export const neueZier = (): Zier => ({ da: [], n: 0, von: 0, ab: 12, lauf: 1 });
const PAUSE = 25, ZIEL_AB = 4;

const zaehler = (s: Spiel, a: Wunsch['a']): number => (a === 'hand' ? s.z.zaehl.hand ?? 0 : a === 'aus' ? Object.values(s.z.meister).reduce((n, v) => n + v, 0) : 0);
/** Der laufende Wunsch, falls gerade einer da ist */
export const dorfwunsch = (s: Spiel): Zierde | null => (s.z.zier.n > 0 && !s.z.insel && !s.z.pruef ? ZIERDEN[s.z.zier.da.length] ?? null : null);
export function zierStand(s: Spiel): [number, number] { const q = dorfwunsch(s), v = s.z.zier; if (!q) return [0, 0]; const w = q.wunsch; return [Math.max(0, Math.min(v.n, Math.floor(w.a === 'gib' ? s.z.w[w.w] : zaehler(s, w.a) - v.von))), v.n]; }
const rund = (n: number): number => { const k = 10 ** Math.max(0, Math.floor(Math.log10(n)) - 1); return Math.ceil(n / k) * k; };
/** Der Dank: ein kleiner Vorrat Holz und Stein, damit das Sparen schneller geht */
export const zierLohn = (s: Spiel): Menge => ({ holz: rund(Math.max(24, s.brutto('holz') * 30)), stein: rund(Math.max(12, s.brutto('stein') * 40)) });

function fertig(s: Spiel): void {
  const v = s.z.zier, q = dorfwunsch(s)!, o = platz(s, v.da); s.gib(zierLohn(s)); v.da.push({ id: q.id, x: o?.[0] ?? -1, y: o?.[1] ?? -1 }); v.n = 0; v.ab = PAUSE;
  s.ereignis('zierde', { text: q.id, ...(o ? { x: o[0], y: o[1] } : {}) });
}
export function schenkeDorf(s: Spiel): Antwort { const q = dorfwunsch(s), v = s.z.zier; if (!q || q.wunsch.a !== 'gib') return 'Gerade gibt es keine Bitte'; const w = q.wunsch.w; if (s.z.w[w] < v.n) return `Zu wenig ${WNAME[w]}`; s.z.w[w] -= v.n; fertig(s); return null; }
/** Läuft einmal je Sekunde */
export function zierZeit(s: Spiel): void {
  const z = s.z, v = z.zier; if (z.pruef) return; ordneZier(s); if (z.insel || v.da.length >= ZIERDEN.length || (z.lauf === 1 && z.ziel < ZIEL_AB)) return;
  if (v.lauf !== z.lauf) { v.lauf = z.lauf; v.n = 0; v.ab = PAUSE * 2; }
  if (!v.n) { if (v.ab > 0) v.ab--; else if (z.haeuser.length > 1 && !z.kampf?.tobt && !z.gast) { const w = ZIERDEN[v.da.length]!.wunsch; v.n = w.a === 'gib' ? rund(Math.max(w.n, s.brutto(w.w) * w.sek)) : w.n; v.von = zaehler(s, w.a); } return; }
  if (ZIERDEN[v.da.length]!.wunsch.a !== 'gib' && zierStand(s)[0] >= v.n) fertig(s);
}

// ---------- Wo steht was? ----------
/** Freie Wiese nah an der Burg, nicht hinter einem Haus und nicht im Burghof, wo der Besuch steht */
export function geht(s: Spiel, x: number, y: number): boolean {
  if (x < 1 || y < 1 || x >= B - 1 || y >= B - 1 || !s.mein(x, y) || s.inBurg(x, y) || s.hausAuf(x, y) || s.hausAuf(x, y + 1) || s.hausAuf(x, y + 2) || s.inBurg(x, y + 1) || s.inBurg(x, y + 2)) return false;
  const k = y * B + x, n = s.karte.natur[k]; return s.karte.boden[k] === GRAS && (!n || n === BLUME) && !(x >= 41 && x <= (s.schutz('brand') > 2 ? 50 : 47) && y >= 46 && y <= 48); // am zweiten Brunnen stellt niemand etwas ab
}
/** Die Dinge sind breiter als ein Feld: Daneben soll auch Wiese sein, sonst ragt ein Zaun auf den Fels */
const eben = (s: Spiel, x: number, y: number): boolean => s.karte.boden[y * B + x] === GRAS && !s.hausAuf(x, y);
function platz(s: Spiel, da: Zier['da']): [number, number] | null {
  let best: [number, number] | null = null, k = Infinity;
  for (let y = 34; y < 57; y++) for (let x = 34; x < 57; x++) { if (!geht(s, x, y) || da.some((q) => Math.abs(q.x - x) < 3 && Math.abs(q.y - y) < 2)) continue; const d = Math.hypot(x - 45, (y - 45) * 1.15) + ((x * 7 + y * 13) % 5) * 0.25 + (eben(s, x - 1, y) && eben(s, x + 1, y) ? 0 : 6); if (d < k) { k = d; best = [x, y]; } }
  return best;
}
/** Steht nun ein Haus im Weg oder ist man umgezogen, tragen die Leute das Ding woandershin */
function ordneZier(s: Spiel): void { const v = s.z.zier; for (const q of v.da) if (q.x < 0 || !geht(s, q.x, q.y)) { const o = platz(s, v.da.filter((g) => g !== q)); q.x = o?.[0] ?? -1; q.y = o?.[1] ?? -1; } }

export function heileZier(q: unknown, z: Stand): Zier {
  const v = neueZier(), a = q as Partial<Zier> | null, zahl = (n: unknown): number => (typeof n === 'number' && Number.isFinite(n) ? Math.floor(n) : 0); v.lauf = z.lauf; if (!a || typeof a !== 'object') return v;
  for (const f of Array.isArray(a.da) ? a.da : []) if (f && f.id === ZIERDEN[v.da.length]?.id) v.da.push({ id: f.id, x: zahl(f.x), y: zahl(f.y) });
  v.n = Math.max(0, zahl(a.n)); v.von = zahl(a.von); v.ab = Math.max(0, Math.min(PAUSE * 2, zahl(a.ab))); v.lauf = zahl(a.lauf) || z.lauf; return v;
}
