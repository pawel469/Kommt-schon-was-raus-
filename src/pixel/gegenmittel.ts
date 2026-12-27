// Jedes Unheil hat ein eigenes Gegenmittel, bei dem Hinsehen mehr bringt als schnelles Tippen.
// Großbrand: das nächste Haus nass machen (wo?). Sturmflut: bei Ebbe Säcke stapeln (wann?). Räuberheer: den mit der Beute aufhalten (wer?).
// Heuschrecken: auf der Windseite Rauch machen (woher?). Eissturm: so viele Scheite wie Eiszapfen (wie viel?). Drache: ihm bringen, was ihm fehlt (was?).
// Jedes Unheil hat fünf Runden, je Runde genügt ein richtiger Griff. Zwei davon lassen sich schon in der Warnzeit erledigen.
import type { Haus, Spiel } from './regeln.ts';
import { DAUER } from './unheil.ts';

export type Mittel = 'brand' | 'flut' | 'raub' | Frage;
/** Bei diesen dreien liegt die Antwort neben dem Haus zur Wahl */
export type Frage = 'plage' | 'eis' | 'drache';
/** nr: diese Runde läuft, seit: ab wann, frei: ab dann hat dein Volk wieder die Hände frei, gut: geschaffte Runden */
export interface Runden { nr: number; seit: number; frei: number; gut: number[] }
type Lauf = NonNullable<Spiel['z']['unheil']>;
export type Griff = 'gut' | 'warte' | 'falsch' | 'schon' | 'wenig' | 'viel';
export const RUNDEN = 5, FRIST = DAUER / RUNDEN, HAND = 3, VORAB = 2, HOCH = 0.35, RAEUBER = 4; // HOCH: so lange je Runde steht das Wasser

const F = 16, FRAGEN: Record<Frage, number> = { plage: 4, eis: 3, drache: 3 }, istFrage = (id: string): id is Frage => Object.hasOwn(FRAGEN, id), artVon = (id: string): id is Mittel => id === 'brand' || id === 'flut' || id === 'raub' || istFrage(id);
/** Der Nebelkönig schickt sein Unheil ohne Runden, dort zählt weiter jeder Handgriff */
export const mittel = (s: Spiel): Mittel | null => { const u = s.z.unheil; return u && artVon(u.id) && !s.koenigDa() ? u.id : null; };
export const runden = (u: Lauf): Runden => (u.runden ??= { nr: 0, seit: 0, frei: 0, gut: [] });
export const heileRunden = (q: unknown): boolean => { const r = q as Runden | undefined; return !!r && [r.nr, r.seit, r.frei].every((n) => typeof n === 'number' && Number.isFinite(n)) && Number.isInteger(r.nr) && r.nr >= 0 && Array.isArray(r.gut) && r.gut.every((n) => Number.isInteger(n) && n >= 0 && n < RUNDEN); };
/** Die erste Hälfte trifft es sofort, um die andere Hälfte geht es in den Runden */
export const kern = (u: Lauf): number[] => u.ziele.slice(0, Math.ceil(u.ziele.length / 2));
export function gruppe(u: Lauf, nr: number): number[] {
  const l = u.ziele.length > 1 ? u.ziele.slice(Math.ceil(u.ziele.length / 2)) : u.ziele; if (l.length < RUNDEN) return [l[nr % l.length]!]; return l.slice(Math.floor((nr * l.length) / RUNDEN), Math.floor(((nr + 1) * l.length) / RUNDEN));
}
/** Unheil bricht an einer Stelle los und zieht von dort weiter: Nachbarn stehen in der Liste beieinander */
export function kette(s: Spiel, l: number[], n: number): number[] {
  const o = new Map(s.z.haeuser.map((h) => [h.id, h])), weit = (a: number, b: number): number => { const p = o.get(a)!, q = o.get(b)!; return Math.hypot(p.x - q.x, p.y - q.y); }, nah = [...l].sort((a, b) => weit(l[0]!, a) - weit(l[0]!, b)).slice(0, n), k = Math.ceil(n / 2), aus = nah.slice(0, k), rest = nah.slice(k);
  while (rest.length) { const an = aus[aus.length - 1]!; rest.sort((a, b) => weit(an, a) - weit(an, b)); aus.push(rest.shift()!); } return aus;
}
export const haeuserVon = (s: Spiel, l: number[]): Haus[] => l.map((id) => s.z.haeuser.find((h) => h.id === id)).filter((h): h is Haus => !!h);
/** Was gerade zu tun ist, oder null: in der Warnzeit nur die ersten Runden, danach eine nach der anderen */
export function dran(s: Spiel): { nr: number; haeuser: Haus[]; weg: number } | null {
  const u = s.z.unheil; if (!u || !mittel(s)) return null; const r = runden(u), z = s.z.zeit; if (r.nr >= (s.tobt() ? RUNDEN : VORAB) || z < r.seit) return null;
  return { nr: r.nr, haeuser: haeuserVon(s, gruppe(u, r.nr)), weg: Math.min(1, Math.max(0, (z - Math.max(r.seit, u.ab)) / FRIST)) };
}
/** Wasserstand von 0 bis 1: Am Anfang jeder Runde rollt eine Welle an, danach zieht sich das Meer zurück */
export function pegel(u: Lauf, zeit: number): number { if (zeit < u.ab) return 0; const p = ((zeit - u.ab) % FRIST) / FRIST; return p < 0.07 ? p / 0.07 : p < HOCH ? 1 - (0.85 * (p - 0.07)) / (HOCH - 0.07) : 0.15 * (1 - (p - HOCH) / (1 - HOCH)); }
export const hochwasser = (u: Lauf, zeit: number): boolean => zeit >= u.ab && ((zeit - u.ab) % FRIST) / FRIST < HOCH;
/** Verpasst: Die nächste Runde beginnt */
export function rundenZeit(s: Spiel): void {
  const u = s.z.unheil; if (!u || !mittel(s) || !s.tobt()) return; const r = runden(u); while (r.nr < RUNDEN && s.z.zeit >= Math.max(r.seit, u.ab) + FRIST) { r.seit = Math.max(r.seit, u.ab) + FRIST; r.nr++; }
}
function geschafft(s: Spiel, u: Lauf): Griff {
  const r = runden(u), z = s.z.zeit; r.gut.push(r.nr++); r.frei = z + HAND; r.seit = u.id === 'flut' && z >= u.ab ? u.ab + (Math.floor((z - u.ab) / FRIST) + 1) * FRIST : z + HAND; u.hilf = Math.max(u.hilf, r.gut.length / RUNDEN); if (s.haelt()) u.kraft = Math.max(0, u.kraft - 1 / RUNDEN); return 'gut';
}
const daneben = (s: Spiel, r: Runden): Griff => { r.frei = s.z.zeit + HAND; return 'falsch'; };
/** Ein Griff an ein Haus. null: Damit hat das Unheil nichts zu tun */
export function packHaus(s: Spiel, id: number): Griff | null {
  const u = s.z.unheil, art = mittel(s); if (!u || !art || !u.ziele.includes(id)) return null; const r = runden(u), z = s.z.zeit, d = dran(s); if (!s.tobt() && !d) return null; if (r.gut.some((n) => gruppe(u, n).includes(id)) && !d?.haeuser.some((h) => h.id === id)) return 'schon'; if (istFrage(art)) return null; if (z < r.frei) return 'warte';
  if (art === 'raub' && s.tobt()) return null; if (!d?.haeuser.some((h) => h.id === id)) return s.tobt() ? daneben(s, r) : null; return art === 'flut' && hochwasser(u, z) ? daneben(s, r) : geschafft(s, u);
}
/** Die Räuber dieser Runde, in Bildpunkten. Sie gehen langsam davon, einer trägt den Sack */
export function raeuber(s: Spiel): { x: number; y: number; sack: boolean; links: boolean }[] {
  const d = mittel(s) === 'raub' && s.tobt() ? dran(s) : null, h = d?.haeuser[0]; if (!d || !h) return []; const w0 = ((h.id * 7 + d.nr * 3) % 11) / 7, traegt = (h.id * 5 + d.nr * 3) % RAEUBER;
  return Array.from({ length: RAEUBER }, (_, i) => { const w = w0 + (i * 6.2832) / RAEUBER, r = 30 + d.weg * 86; return { x: (h.x + 1) * F + Math.cos(w) * r, y: (h.y + 1.6) * F + Math.sin(w) * r * 0.62, sack: i === traegt, links: Math.cos(w) < 0 }; });
}
export function packRaeuber(s: Spiel, i: number): Griff { const u = s.z.unheil!, r = runden(u); if (s.z.zeit < r.frei) return 'warte'; return raeuber(s)[i]?.sack ? geschafft(s, u) : daneben(s, r); }
/** Was gerade richtig ist. Plage: woher der Wind weht (Westen, Norden, Osten, Süden). Eis: Zapfen weniger einer. Drache: Durst, Hunger, müde */
export function loesung(s: Spiel): number { const u = s.z.unheil!, nr = Math.min(RUNDEN - 1, runden(u).nr); return ((u.ziele[0] ?? 0) * 7 + (u.id === 'eis' ? nr * nr + nr * 2 : nr * (u.id === 'plage' ? 3 : 2))) % (FRAGEN[u.id as Frage] ?? 1); }
export const WIND = [[1, 0], [0, 1], [-1, 0], [0, -1]] as const, HAUFEN = [[-31, -3], [0, -48], [31, -3], [0, 15]] as const; // Windrichtung und Strohhaufen je Seite, vom Fuß des Hauses aus
/** Was zur Wahl steht, in Bildpunkten: vier Strohhaufen ums Haus oder drei Täfelchen darüber */
export function wahlen(s: Spiel): { x: number; y: number }[] {
  const art = mittel(s), h = art && istFrage(art) ? dran(s)?.haeuser[0] : null; if (!h || !art) return []; const x = (h.x + 1) * F, y = (h.y + 2) * F; return art === 'plage' ? HAUFEN.map(([a, b]) => ({ x: x + a, y: y + b })) : [-26, 0, 26].map((a) => ({ x: x + a, y: y - 52 }));
}
export function packWahl(s: Spiel, i: number): Griff { const u = s.z.unheil!, r = runden(u), z = s.z.zeit; if (z < r.frei) return 'warte'; if (!wahlen(s)[i]) return 'falsch'; const n = loesung(s); if (i === n) return geschafft(s, u); r.frei = z + HAND; return u.id !== 'eis' ? 'falsch' : i < n ? 'wenig' : 'viel'; }
/** Der Drache schwebt über dem Haus, um das es gerade geht. q: wie weit er schon dort ist */
export function drachenziel(s: Spiel): { vonX: number; vonY: number; x: number; y: number; q: number } | null {
  const u = s.z.unheil; if (!u || !s.tobt() || mittel(s) !== 'drache') return null; const r = runden(u), ort = (nr: number): [number, number] | null => { const h = nr < 0 ? null : haeuserVon(s, gruppe(u, nr))[0]; return h ? [(h.x + 1) * F, (h.y + 2) * F - 106] : null; }, mitte: [number, number] = [45 * F, 44 * F - 8], nr = Math.min(RUNDEN - 1, r.nr), b = ort(nr) ?? mitte, a = r.nr >= RUNDEN ? b : ort(nr - 1) ?? mitte, ab = Math.max(r.seit, u.ab) - (nr && r.gut.includes(nr - 1) ? HAND : 0), q = Math.min(1, Math.max(0, (s.z.zeit - ab) / 2.5)); return { vonX: a[0], vonY: a[1], x: b[0], y: b[1], q: q * q * (3 - 2 * q) };
}
/** Was liegt unter der Maus? Nur, was gerade dran ist; mehr: so weit darf man danebenliegen */
export function griffBei(s: Spiel, x: number, y: number, mehr = 0): { x: number; y: number; tu: () => Griff | null } | null {
  const d = dran(s); if (!d) return null; const l = raeuber(s); if (l.length) { const n = l.map((q, i) => ({ q, i, w: Math.hypot(q.x - x, q.y - 9 - y) })).sort((a, b) => a.w - b.w)[0]!; return n.w < 15 + mehr ? { x: n.q.x, y: n.q.y - 16, tu: () => packRaeuber(s, n.i) } : null; }
  const w = wahlen(s); if (w.length) { const n = w.map((q, i) => ({ q, i, w: Math.hypot(q.x - x, q.y - y) })).sort((a, b) => a.w - b.w)[0]!; return n.w < 15 + mehr / 2 ? { x: n.q.x, y: n.q.y - 14, tu: () => packWahl(s, n.i) } : null; }
  const h = d.haeuser.find((q) => Math.abs((q.x + 1) * F - x) < 17 + mehr / 2 && y > (q.y + 2) * F - 60 && y < (q.y + 2) * F + 4 + mehr / 2); return h ? { x: (h.x + 1) * F, y: h.y * F - 8, tu: () => packHaus(s, h.id) } : null;
}
/** Was es am Ende trifft: erst die ungeschützten Häuser, zuletzt die geretteten */
export function reihe(u: Lauf): number[] { const gut = new Set((u.runden?.gut ?? []).flatMap((n) => gruppe(u, n))), k = kern(u); return [...k, ...u.ziele.filter((id) => !k.includes(id) && !gut.has(id)), ...u.ziele.filter((id) => !k.includes(id) && gut.has(id))]; }

// ---------- Worte ----------
const SAG: Record<Mittel, { vor: string; jetzt: string; gut: string; vorgut: string; warte: string; falsch: string; schon: string; wenig?: string; viel?: string }> = {
  brand: { vor: 'Mach die Häuser mit dem Tropfen schon jetzt nass', jetzt: 'Funken fliegen! Mach das Haus mit dem Tropfen nass, bevor es brennt', gut: 'Nass genug!', vorgut: 'Schön nass!', warte: 'Die Eimer sind noch leer', falsch: 'Hier brennt es schon', schon: 'Schon nass' },
  flut: { vor: 'Noch ist Ebbe. Staple Säcke, wo das Sackzeichen steht', jetzt: 'Das Wasser geht zurück. Jetzt Säcke stapeln!', gut: 'Das hält!', vorgut: 'Das wird halten!', warte: 'Die Leute füllen noch Säcke', falsch: 'Weggespült!', schon: 'Hier liegen schon Säcke' },
  raub: { vor: 'Versteck die Truhen, wo das Schloss hängt', jetzt: 'Halte den Räuber mit dem Sack auf. Die anderen haben nichts', gut: 'Sack zurück!', vorgut: 'Gut versteckt!', warte: 'Die Wachen rennen noch', falsch: 'Leere Taschen!', schon: 'Hier ist alles versteckt' },
  plage: { vor: 'Zünde das Stroh an, wo der Wind herkommt. Der Rauch muss übers Haus ziehen', jetzt: 'Der Wind dreht! Zünde das Stroh an, wo er herkommt', gut: 'Das mögen sie nicht!', vorgut: 'Das raucht schön!', warte: 'Die Fackel ist noch aus', falsch: 'Der Rauch zieht am Haus vorbei', schon: 'Hier raucht es schon' },
  eis: { vor: 'Leg so viele Scheite nach, wie Eiszapfen am Haus hängen', jetzt: 'Zähl die Eiszapfen am Haus. So viele Scheite braucht das Feuer', gut: 'Schön warm!', vorgut: 'Schon mal warm!', warte: 'Die Leute holen noch Holz', falsch: 'Zu wenig, es friert weiter', schon: 'Hier ist es schon warm', wenig: 'Zu wenig, es friert weiter', viel: 'Zu viel, das qualmt nur' },
  drache: { vor: 'Er denkt schon an etwas. Leg es ihm bereit', jetzt: 'Schau, woran der Drache denkt. Bring es ihm', gut: 'Er brummt zufrieden', vorgut: 'Das liegt bereit!', warte: 'Alle verstecken sich noch', falsch: 'Das will er jetzt nicht', schon: 'Hier war er schon zufrieden' },
};
/** Eine Zeile für die Tafel: was jetzt hilft */
export function rat(s: Spiel): string {
  const u = s.z.unheil!, art = mittel(s)!, r = runden(u), t = SAG[art]; if (!s.tobt()) return r.nr >= VORAB ? 'Mehr könnt ihr jetzt nicht tun. Gut vorbereitet!' : t.vor; if (r.nr >= RUNDEN) return 'Alles getan. Gleich ist es vorbei'; if (s.z.zeit < r.seit && art !== 'flut') return 'Geschafft! Kurz durchatmen'; return art === 'flut' ? (r.seit > s.z.zeit ? 'Die Säcke liegen. Warte auf die nächste Welle' : hochwasser(u, s.z.zeit) ? 'Eine Welle! Warte, bis das Wasser zurückgeht' : t.jetzt) : t.jetzt;
}
export function antwort(s: Spiel, g: Griff): string { const t = SAG[mittel(s)!], u = s.z.unheil!; return g === 'gut' ? (s.tobt() ? t.gut : t.vorgut) : g === 'falsch' && u.id === 'flut' && !hochwasser(u, s.z.zeit) ? 'Hier steht das Wasser schon' : t[g] ?? t.falsch; }
/** Wo man hinsehen muss, in Bildpunkten. Beim Drachen höher, damit man auch ihn sieht */
export function blick(s: Spiel): { x: number; y: number } | null { const u = s.z.unheil; if (!u || !mittel(s)) return null; const l = haeuserVon(s, gruppe(u, Math.min(RUNDEN - 1, runden(u).nr))); return l.length ? { x: (l.reduce((n, h) => n + h.x, 0) / l.length + 1) * F, y: (l.reduce((n, h) => n + h.y, 0) / l.length + 1) * F - (u.id === 'drache' ? 56 : 0) } : null; }
