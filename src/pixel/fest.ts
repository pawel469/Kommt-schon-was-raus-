// Dorffeste: Wächst das Dorf, wird gefeiert, und man wählt eins von drei Geschenken. Sie gelten nur für diesen Lauf, so wird jeder anders.
// Dazu der Schwung beim Sammeln von Hand und die Volltreffer
import { gemach } from './optionen.ts';
import { zufall } from './karte.ts';
import type { Typ } from './daten.ts';
import type { Spiel, Stand } from './regeln.ts';

type Faktor = 'alles' | 'hand' | 'neu' | 'stufe' | 'land' | 'idee' | 'leute' | 'hieb' | 'burg';
/** rang: 0 häufig, 1 selten, 2 golden. oft: so oft darf man das Geschenk in einem Lauf bekommen */
export interface Karte { id: string; name: string; text: string; bild: string; rang: 0 | 1 | 2; oft: number; mal?: [Typ[], number]; k?: Partial<Record<Faktor, number>>; sofort?: number; schub?: [number, number]; glueck?: number; nur?: Typ; nurKampf?: boolean; /** erst mit dieser Idee */ idee?: string }
export const KARTEN: Karte[] = [
  { id: 'saegen', name: 'Neue Sägen', text: 'Holzfäller und Sägewerke arbeiten doppelt so schnell', bild: 'holz', rang: 0, oft: 3, mal: [['holzfaeller', 'saegewerk'], 2] },
  { id: 'meissel', name: 'Harte Meißel', text: 'Steinbrüche und Minen arbeiten doppelt so schnell', bild: 'stein', rang: 0, oft: 3, mal: [['steinbruch', 'kohlemine', 'erzmine', 'goldmine'], 2] },
  { id: 'saat', name: 'Beste Saat', text: 'Höfe und Backhäuser arbeiten doppelt so schnell', bild: 'korn', rang: 0, oft: 3, mal: [['hof', 'backhaus'], 2], nur: 'hof' },
  { id: 'buden', name: 'Bunte Buden', text: 'Märkte sind doppelt so einträglich', bild: 'muenze', rang: 0, oft: 3, mal: [['markt'], 2], nur: 'markt' },
  { id: 'glut', name: 'Heiße Glut', text: 'Schmelzen, Köhler und Stahlwerke arbeiten doppelt so schnell', bild: 'kohle', rang: 0, oft: 3, mal: [['schmelze', 'koehler', 'stahlwerk'], 2], nur: 'schmelze' },
  { id: 'arme', name: 'Starke Arme', text: 'Von Hand sammelst du doppelt so viel', bild: 'hand', rang: 0, oft: 4, k: { hand: 2 } },
  { id: 'karren', name: 'Ein voller Karren', text: 'Sofort so viel, wie dein Dorf in acht Minuten schafft', bild: 'vorrat', rang: 0, oft: 9, sofort: 480 },
  { id: 'gaeste', name: 'Sie bleiben gleich da', text: 'Ein Zehntel mehr Leute', bild: 'leute', rang: 0, oft: 3, k: { leute: 1.1 } },
  { id: 'nachbarn', name: 'Gute Nachbarn', text: 'Neues Land kostet ein Fünftel weniger', bild: 'karte', rang: 0, oft: 2, k: { land: 0.8 } },
  { id: 'klee', name: 'Vierblättriges Kleeblatt', text: 'Volltreffer beim Sammeln kommen doppelt so oft', bild: 'land', rang: 0, oft: 2, glueck: 2, idee: 'hand2' },
  { id: 'faehnlein', name: 'Mutige Freiwillige', text: 'Schläge und Burg sind im Kampf ein Fünftel stärker', bild: 'turm', rang: 0, oft: 2, k: { hieb: 1.2, burg: 1.2 }, nurKampf: true },
  { id: 'zuenfte', name: 'Fest der Zünfte', text: 'Alles arbeitet ein Drittel schneller', bild: 'zunft', rang: 1, oft: 3, k: { alles: 1.33 } },
  { id: 'spenden', name: 'Spendierfreudig', text: 'Aufwerten kostet ein Zehntel weniger', bild: 'klinge', rang: 1, oft: 2, k: { stufe: 0.9 } },
  { id: 'richtfest', name: 'Richtfest', text: 'Neue Gebäude kosten ein Viertel weniger', bild: 'bau', rang: 1, oft: 2, k: { neu: 0.75 } },
  { id: 'erzaehler', name: 'Alte Erzählerin', text: 'Ideen kosten ein Viertel weniger', bild: 'buch', rang: 1, oft: 1, k: { idee: 0.75 } },
  { id: 'tanz', name: 'Tanz bis zum Morgen', text: 'Fünf Minuten lang arbeitet alles doppelt so schnell', bild: 'segen', rang: 1, oft: 9, schub: [2, 300] },
  { id: 'drache', name: 'Goldener Festumzug', text: 'Alles arbeitet doppelt so schnell', bild: 'hirsch', rang: 2, oft: 1, k: { alles: 2 } },
  { id: 'wunder', name: 'Wundertüte', text: 'Zwei andere Geschenke, blind gezogen', bild: 'krone', rang: 2, oft: 2 },
];
export const RANGNAME = ['Geschenk', 'Selten', 'Golden'] as const;
/** n: so viele Feste waren schon. wahl: diese Geschenke liegen gerade bereit */
export interface Fest { n: number; ab: number; wahl: string[]; hat: Record<string, number> }
export const neuesFest = (): Fest => ({ n: 0, ab: 240, wahl: [], hat: {} }); // am Anfang eines Laufs erst einmal bauen
const karteVon = (id: string): Karte | undefined => KARTEN.find((k) => k.id === id);
export { karteVon };
/** So viele Stufen müssen alle Gebäude zusammen haben, damit das nächste Fest kommt */
export const festGrenze = (n: number): number => Math.round(14 * 2.2 ** n);
export const FEST_PAUSE = 540; // so viele Sekunden liegen mindestens zwischen zwei Festen
const stufen = (z: Stand): number => { let n = 0; for (const h of z.haeuser) n += h.st; return n; };

export function festKraft(z: Stand, was: Faktor): number { const h = z.fest.hat; let k = 1; for (const id in h) { const f = karteVon(id)?.k?.[was]; if (f) k *= f ** h[id]!; } return k; }
export function festTyp(z: Stand, t: Typ): number { const h = z.fest.hat; let k = 1; for (const id in h) { const m = karteVon(id)?.mal; if (m && m[0].includes(t)) k *= m[1] ** h[id]!; } return k; }

function ziehe(s: Spiel, n: number, topf = 0): string[] {
  const z = s.z, aus: string[] = [], geht = KARTEN.filter((k) => (z.fest.hat[k.id] ?? 0) < k.oft && (!k.nur || s.zahl(k.nur) > 0) && (!k.idee || z.forsch.includes(k.idee)) && (!k.nurKampf || !z.wegfrei || !!z.insel) && !(topf && k.id === 'wunder'));
  for (let i = 0; i < 40 && aus.length < n; i++) { const w = zufall(z.saat + z.fest.n * 31, i + topf, 77), rang = w > 0.93 ? 2 : w > 0.66 ? 1 : 0, l = geht.filter((k) => k.rang === rang && !aus.includes(k.id)); if (l.length) aus.push(l[Math.floor(zufall(z.saat + z.fest.n * 17, i + topf, 78) * l.length)]!.id); }
  return aus;
}
/** Jede Sekunde: Ist das Dorf groß genug für das nächste Fest? */
export function festZeit(s: Spiel): void {
  const z = s.z, f = z.fest; if (z.pruef || f.wahl.length || z.zeit < f.ab || !s.ungestoert() || z.kampf?.tobt || (!z.insel && z.lauf === 1 && z.ziel < 5)) return;
  if (stufen(z) >= festGrenze(f.n)) { f.wahl = ziehe(s, 3); if (f.wahl.length) { s.stoere(); s.ereignis('fest'); } }
}
/** Was man bekommen hat, auch das aus der Wundertüte. null: so ein Geschenk liegt nicht da */
export function waehleGeschenk(s: Spiel, id: string): Karte[] | null {
  const f = s.z.fest; if (!f.wahl.includes(id)) return null; const ids = id === 'wunder' ? [id, ...ziehe(s, 2, 50)] : [id]; f.wahl = []; f.n++; f.ab = s.z.zeit + (f.n < 3 ? FEST_PAUSE / 2 : FEST_PAUSE) * gemach(); s.plus1('fest');
  for (const q of ids) { const k = karteVon(q)!; f.hat[q] = (f.hat[q] ?? 0) + 1; if (k.sofort) s.gib(s.lohn(k.sofort)); if (k.schub) s.z.schub.push({ was: 'alles', k: k.schub[0], bis: s.z.zeit + k.schub[1] }); }
  s.z.schub.push({ was: 'alles', k: 1.5, bis: s.z.zeit + 30 }); return ids.map((q) => karteVon(q)!);
}

// ---------- Schwung und Volltreffer ----------
/** Nur im Augenblick wichtig, wird nicht gespeichert. voll: so lange dauert der Rausch noch */
export interface Schwung { v: number; ruhe: number; voll: number }
export const neuerSchwung = (): Schwung => ({ v: 0, ruhe: 0, voll: 0 });
export const schwungMal = (w: Schwung): number => (w.voll > 0 ? 3 : w.v >= 66 ? 2 : w.v >= 33 ? 1.5 : 1);
export const RAUSCH = 8;
/** Ein Griff von Hand. Volltreffer gibt es erst mit Kräftigen Schwüngen, Schwung erst mit Helfenden Händen. Liefert, wie viel mehr er bringt, ob er ein Volltreffer ist und ob gerade der Rausch beginnt */
export function schwinge(s: Spiel, w: Schwung, wurf = Math.random()): { mal: number; voll: boolean; rausch: boolean } {
  let rausch = false; const f = s.z.forsch, kann = f.includes('hand3'); w.ruhe = 1.6; if (kann && w.voll <= 0) { w.v += 0.7; if (w.v >= 100) { w.v = 0; w.voll = RAUSCH; rausch = true; s.plus1('rausch'); s.z.schub.push({ was: 'alles', k: 1.5, bis: s.z.zeit + RAUSCH }); } }
  let g = !f.includes('hand2') ? 0 : w.voll > 0 ? 0.06 : kann ? 0.025 : 0.015; g *= 2 ** (s.z.fest.hat.klee ?? 0); const voll = wurf < g; if (voll) s.plus1('volltreffer'); return { mal: schwungMal(w) * (voll ? 8 : 1), voll, rausch };
}
export function schwungZeit(w: Schwung, dt: number): void { if (w.voll > 0) { w.voll -= dt; return; } w.ruhe -= dt; if (w.ruhe < 0) w.v = Math.max(0, w.v - dt * 14); }
