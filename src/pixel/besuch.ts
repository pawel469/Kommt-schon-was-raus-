// Besuchstag: Nach dem Weltreich kommen ab und zu Leute von den bereisten Inseln aufs Festland. Sie bringen etwas von daheim mit, bleiben bis zum Abend und gehen wieder.
// Nichts davon meldet sich. Wer sie antippt, hört einen Satz über die gemeinsame Zeit, und das Mitbringsel bleibt für immer stehen. Bilder in besuchsbild.ts
import { JAHR, WINTER, tagzeit } from './daten.ts';
import { festung } from './festland.ts';
import { gruppe } from './herberge.ts';
import { B, BERG, BLUME, FLACH, SAND, stueckVon } from './karte.ts';
import type { Spiel, Stand } from './regeln.ts';
import { ERSTE_INSEL, halte } from './reisebuch.ts';
import { geht } from './zierde.ts';

const F = 16;
/** wer: Insel, ab: Spielzeit des Aufbruchs, weg: Sekunden bis zum Ziel, x und y: Platz des Mitbringsels, von: wo der Fußweg beginnt, schiff: wo es liegt, sonst kommen sie zu Fuß */
export interface Besucher { wer: string; ab: number; weg: number; x: number; y: number; von: [number, number]; schiff: [number, number] | null }
/** da: was schon mitgebracht wurde, x -1: gerade kein Platz; ruhe: Sekunden bis zum nächsten Besuch; n: so viele waren schon da */
export interface Besuche { da: { id: string; x: number; y: number }[]; gast: Besucher | null; ruhe: number; n: number }
const ERST = 200, PAUSE = 600, TEMPO = 17;
/** So lange legt das Schiff an, so lange bleiben sie */
export const ANLEGEN = 9, BLEIBEN = 130;
export const neueBesuche = (): Besuche => ({ da: [], gast: null, ruhe: ERST, n: 0 });
/** Auf einer neuen Karte sucht sich jedes Ding einen neuen Platz, und wer unterwegs war, kommt später */
export const besucheZiehenUm = (v: Besuche): Besuche => ({ ...v, da: v.da.map((q) => ({ id: q.id, x: -1, y: -1 })), gast: null, ruhe: Math.max(v.ruhe, ERST) });
export const besuchOffen = (z: Stand): boolean => z.weltreich > 0 && !!z.feld && !z.pruef;
/** Wen es auf der Reise gab: daheim und jede angeschlossene Insel, auf der jemand wohnt */
export const bekannte = (z: Stand): string[] => ['heim', ...z.reich.filter((id) => !!gruppe(id))];
export const ganz = (g: Besucher): number => g.weg * 2 + BLEIBEN;

// ---------- Wege ----------
/** Kürzeste Wege von einem Feld zu allem eigenen Land. Um Häuser und Wasser herum, durch Wald und über Fels nur, wenn es sein muss. Zehntelfelder */
function karteAb(s: Spiel, x: number, y: number): { d: Int32Array; her: Int32Array } {
  const d = new Int32Array(B * B).fill(-1), her = new Int32Array(B * B).fill(-1), { boden, natur } = s.karte, land = new Set(s.z.land), preis = new Int8Array(B * B).fill(-1);
  const kostet = (k: number): number => { if (preis[k]! >= 0) return preis[k]!; const a = k % B, b = (k / B) | 0; return (preis[k] = !land.has(stueckVon(a, b)) || boden[k]! < SAND || s.hausAuf(a, b) || s.inBurg(a, b) ? 0 : natur[k] && natur[k] !== BLUME ? 5 : boden[k] === BERG ? 3 : 1); };
  const faecher: number[][] = [[y * B + x]], fest = new Uint8Array(B * B); d[y * B + x] = 0;
  for (let w = 0; w < faecher.length; w++) for (const k of faecher[w] ?? []) {
    if (fest[k]) continue; fest[k] = 1; const a = k % B, b = (k / B) | 0;
    for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { if ((!u && !v) || a + u < 0 || b + v < 0 || a + u >= B || b + v >= B) continue; const q = k + v * B + u, p = kostet(q); if (!p || fest[q] || (u && v && (!kostet(k + u) || !kostet(k + v * B)))) continue; const n = w + p * (u && v ? 14 : 10); if (d[q]! < 0 || n < d[q]!) { d[q] = n; her[q] = k; (faecher[n] ??= []).push(q); } }
  }
  return { d, her };
}
/** Punkte in Weltpixeln vom Anfang bis vor das Mitbringsel, dazu die Länge bis zu jedem Punkt */
export interface Weg { p: [number, number][]; l: number[]; felder: number[] }
function wegVon(her: Int32Array, von: number, g: { x: number; y: number }): Weg {
  const felder: number[] = []; for (let k = von; k >= 0; k = her[k]!) felder.push(k); const p: [number, number][] = [];
  felder.forEach((k, i) => { const vor = felder[i - 1], nach = felder[i + 1]; if (vor !== undefined && nach !== undefined && k - vor === nach - k) return; p.push([(k % B) * F + 8, ((k / B) | 0) * F + 13]); }); // gerade Strecken brauchen nur Anfang und Ende
  p[p.length - 1] = [g.x * F - 5, g.y * F + 14]; if (p.length < 2) p.unshift([(von % B) * F + 8, ((von / B) | 0) * F + 13]); const l = [0]; for (let i = 1; i < p.length; i++) l.push(l[i - 1]! + Math.hypot(p[i]![0] - p[i - 1]![0], p[i]![1] - p[i - 1]![1])); return { p, l, felder };
}
const gemerkt = new WeakMap<Besucher, { w: Weg | null; stand: string }>();
/** Der Weg dieses Besuchs. Er bleibt, bis jemand etwas daraufbaut. Ohne Weg stehen sie einfach da */
export function wegDes(s: Spiel, g: Besucher): Weg | null {
  const stand = s.z.nr + '.' + s.z.haeuser.length + '.' + g.x + '.' + g.y, m = gemerkt.get(g); if (m?.stand === stand) return m.w;
  if (m?.w && m.stand.endsWith('.' + g.x + '.' + g.y) && !m.w.felder.some((k) => s.hausAuf(k % B, (k / B) | 0))) { m.stand = stand; return m.w; }
  const q = karteAb(s, g.x - 1, g.y), von = g.von[1] * B + g.von[0], w = (q.d[von] ?? -1) < 0 ? null : wegVon(q.her, von, g); gemerkt.set(g, { w, stand }); return w;
}

/** Wasser oder das Meer jenseits der Karte */
const nass = (s: Spiel, x: number, y: number): boolean => x < 0 || y < 0 || x >= B || y >= B || s.karte.boden[y * B + x]! <= FLACH;
/** Von wo das Schiff kommt: immer vom offenen Meer, also vom nächsten Kartenrand */
export function seeseite(x: number, y: number): [number, number] { const l = [x, B - 1 - x, y, B - 1 - y], i = l.indexOf(Math.min(...l)); return ([[-1, 0], [1, 0], [0, -1], [0, 1]] as const)[i]!.slice() as [number, number]; }
/** Wo vor diesem Uferfeld ein Schiff Platz hat, drei Felder breit und mit freier Fahrt hinaus */
function anleger(s: Spiel, x: number, y: number): [number, number] | null {
  const [u, v] = seeseite(x, y), rand = u ? (u < 0 ? x : B - 1 - x) : v < 0 ? y : B - 1 - y; if (rand > 9 || !nass(s, x + u, y + v)) return null; const ax = x + u * 2, ay = y + v * (v > 0 ? 2 : 1); if (!nass(s, ax, ay)) return null;
  for (let i = 0; i < 9; i++) for (let q = -1; q < 2; q++) if (!nass(s, ax + u * i + q, ay + v * i)) return null; return [ax, ay];
}

// ---------- Plätze ----------
/** Auch links daneben ist Wiese, dort stehen die Gäste */
/** Vor der Burg und rund ums Grenzmal stehen schon Trophäen und Fundstücke, dort bleibt es frei */
export const vorBurg = (x: number, y: number): boolean => x > 39 && x < 52 && y > 37 && y < 53;
const passt = (s: Spiel, x: number, y: number): boolean => !vorBurg(x, y) && geht(s, x, y) && geht(s, x - 1, y) && !s.hausAuf(x + 1, y) && !s.imHof(x, y) && !s.z.zier.da.some((q) => Math.abs(q.x - x) < 3 && Math.abs(q.y - y) < 2);
function platz(s: Spiel, belegt: readonly { x: number; y: number }[]): [number, number] | null {
  let best: [number, number] | null = null, k = Infinity;
  for (let y = 24; y < 67; y++) for (let x = 24; x < 67; x++) { const d = Math.abs(Math.hypot(x - 45, (y - 46) * 1.15) - 8) + ((x * 5 + y * 11) % 7) * 0.4 + (y < 43 ? 2 : 0) + (geht(s, x, y + 1) && geht(s, x - 1, y + 1) ? 0 : 8) + (s.hausAuf(x, y - 1) || s.hausAuf(x - 1, y - 1) || s.hausAuf(x + 1, y - 1) ? 3 : 0); // ein Baum oder Dach davor würde das Ding verdecken
    if (d >= k || !passt(s, x, y) || belegt.some((q) => Math.abs(q.x - x) < 4 && Math.abs(q.y - y) < 3)) continue; k = d; best = [x, y]; }
  return best;
}
/** Steht nun ein Haus im Weg, tragen die Leute das Ding ein Stück weiter */
function ordne(s: Spiel): void {
  const v = s.z.besuch, g = v.gast, fehlt = Math.floor(s.z.zeit) % 5 === 0;
  for (const q of v.da) { if (q.x < 0 ? !fehlt : passt(s, q.x, q.y)) continue; const o = platz(s, [...v.da.filter((e) => e !== q), ...(g && g.wer !== q.id ? [g] : [])]); q.x = o?.[0] ?? -1; q.y = o?.[1] ?? -1; }
  if (!g) return; const da = v.da.find((q) => q.id === g.wer); if (da && da.x >= 0) { g.x = da.x; g.y = da.y; } else if (!passt(s, g.x, g.y)) { const o = platz(s, v.da); if (o) [g.x, g.y] = o; }
}

// ---------- Ablauf ----------
const gefahr = (s: Spiel): boolean => !!(s.z.kampf || s.z.unheil || s.z.feld!.krieg || s.z.feld!.rabea?.zug) || s.koenigDa();
/** Aufbruch in der Früh, damit sie zum Mittag da sind, und nur, wenn das Meer offen bleibt */
export const reisewetter = (zeit: number): boolean => { const t = tagzeit(zeit); return (t > 112 || t < 14) && (zeit % JAHR) + 240 < WINTER; };
/** Erst alle, die noch nie da waren, in der Reihenfolge der Reise, dann reihum */
export const naechster = (z: Stand): string => { const l = bekannte(z); return l.find((id) => !z.besuch.da.some((q) => q.id === id)) ?? l[z.besuch.n % l.length]!; };
/** Schickt den nächsten Besuch los. false: Gerade ist kein Platz oder kein Weg */
export function brichtAuf(s: Spiel): boolean {
  const z = s.z, v = z.besuch, wer = naechster(z), da = v.da.find((q) => q.id === wer), o = da ? (da.x < 0 ? null : [da.x, da.y] as const) : platz(s, v.da); if (!o) return false;
  const [x, y] = o, q = karteAb(s, x - 1, y); let von = -1, schiff: [number, number] | null = null;
  const wohnt = z.feld!.halle?.find((b) => b.da && b.wer === wer); if (wohnt) { const f = festung(wohnt.p), k = (f.y + 2) * B + f.x; if (q.d[k]! >= 0) von = k; } // wer schon auf dem Festland wohnt, geht zu Fuß
  if (von < 0) { let best = Infinity; for (let k = 0; k < B * B; k++) { const d = q.d[k]!; if (d < 0 || d >= best) continue; const a = s.gegend('feuer', k % B, (k / B) | 0) ? null : anleger(s, k % B, (k / B) | 0); if (a) { best = d; von = k; schiff = a; } } }
  if (von < 0) { let best = Infinity; const land = new Set(z.land); for (let k = 0; k < B * B; k++) { const d = q.d[k]!, a = k % B, b = (k / B) | 0; if (d < 80 || d >= best || a < 1 || b < 1 || a >= B - 1 || b >= B - 1) continue; if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([u, w]) => !land.has(stueckVon(a + u!, b + w!)))) { best = d; von = k; } } } // noch kein eigenes Meer: Sie kommen über die Grenze
  if (von < 0) return false; const g: Besucher = { wer, ab: z.zeit, weg: 0, x, y, von: [von % B, (von / B) | 0], schiff }, w = wegVon(q.her, von, g); g.weg = (schiff ? ANLEGEN : 0) + Math.ceil(w.l.at(-1)! / TEMPO); v.gast = g; return true;
}
/** Läuft einmal je Sekunde, aber nicht, während das Spiel zu ist */
export function besuchZeit(s: Spiel): void {
  const z = s.z, v = z.besuch, g = v.gast; if (!besuchOffen(z)) return; ordne(s);
  if (g) { const t = z.zeit - g.ab; if (t >= g.weg && !v.da.some((q) => q.id === g.wer)) v.da.push({ id: g.wer, x: g.x, y: g.y }); if (t >= ganz(g)) { v.gast = null; v.n++; v.ruhe = Math.round(PAUSE * (1 + Math.random() * 0.5) * (v.da.length < bekannte(z).length ? 1 : 2)); } return; }
  if (v.ruhe > 0) { v.ruhe--; return; } if (gefahr(s) || !reisewetter(z.zeit)) return; if (!brichtAuf(s)) v.ruhe = 60;
}
/** Niemand soll kommen und gehen, während keiner zusieht: Nach einer Pause geht der Besuch dort weiter, wo er war */
export const besuchWartet = (z: Stand, sek: number): void => { if (z.besuch.gast) z.besuch.gast.ab += sek; };

/** Wo sie gerade sind. fahrt: 0 weit draußen bis 1 am Ufer; leute: der Erste und wer hinterhergeht; bringt: Das Ding ist noch auf dem Arm */
export interface Lage { fahrt: number; leute: { x: number; y: number; links: boolean; geht: boolean }[]; bringt: boolean }
export function lage(s: Spiel, g: Besucher, zeit = s.z.zeit): Lage {
  const t = Math.max(0, zeit - g.ab), hin = t < g.weg, zurueck = t > g.weg + BLEIBEN, u = hin ? t : zurueck ? Math.max(0, ganz(g) - t) : g.weg, an = g.schiff ? ANLEGEN : 0, fahrt = an ? Math.min(1, u / an) : 1, bringt = hin && !s.z.besuch.da.some((q) => q.id === g.wer), X = g.x * F - 5, Y = g.y * F + 14;
  if (u < an) return { fahrt, leute: [], bringt }; const w = hin || zurueck ? wegDes(s, g) : null, neben = X + 26;
  if (!w) { const k = hin || zurueck ? 1 : Math.min(1, (t - g.weg) / 1.6, (g.weg + BLEIBEN - t) / 1.6), geht = k < 1; const v = wegDes(s, g), a = v ? stelle(v, v.l.at(-1)! - 13) : { x: X, y: Y }; return { fahrt, bringt, leute: [{ x: X, y: Y, links: false, geht: false }, { x: a.x + (neben - a.x) * k, y: a.y + (Y + 1 - a.y) * k, links: !geht, geht }] }; }
  const l = (w.l.at(-1)! * (u - an)) / Math.max(1, g.weg - an), folgt = l - 13, a = stelle(w, l), b = stelle(w, folgt); return { fahrt, bringt, leute: [{ x: a.x, y: a.y, links: a.links !== zurueck, geht: true }, ...(folgt > 0 ? [{ x: b.x, y: b.y, links: b.links !== zurueck, geht: true }] : [])] }; // auf dem Rückweg geht der Zweite voran
}
function stelle(w: Weg, l: number): { x: number; y: number; links: boolean } { let i = 1; while (i < w.l.length - 1 && w.l[i]! < l) i++; const [ax, ay] = w.p[i - 1]!, [bx, by] = w.p[i]!, k = Math.max(0, Math.min(1, (l - w.l[i - 1]!) / Math.max(0.01, w.l[i]! - w.l[i - 1]!))); return { x: ax + (bx - ax) * k, y: ay + (by - ay) * k, links: bx < ax }; }

// ---------- Worte ----------
/** zeit: Minuten auf ihrer Insel, haus: so viele Häuser standen dort, sonst: wenn das Buch nichts Genaues weiß, ding: über das Mitbringsel */
const WORTE: Record<string, { zeit: (n: string) => string; haus: (n: string) => string; sonst: string; ding: string }> = {
  heim: { zeit: (n) => `${n} Minuten hast du bei uns gewohnt. Deine Tasse steht noch am selben Platz.`, haus: (n) => `Von deinen ${n} Häusern daheim ist keins umgefallen. Eins überlegt noch.`, sonst: 'Daheim erzählen alle, sie hätten dir das Bauen beigebracht. Ich auch.', ding: 'Ein Ableger vom alten Apfelbaum. Den Wurm haben wir dagelassen.' },
  bluete: { zeit: (n) => `${n} Minuten warst du im Blütental. Die Schafe fragen immer noch nach dir. Glaube ich.`, haus: (n) => `${n} Häuser hast du ins Blütental gestellt, und auf jedem Dach blüht jetzt etwas.`, sonst: 'Seit du fort bist, schauen die Schafe öfter aufs Meer.', ding: 'Ein Windrad aus dem Blütental. Es dreht sich auch, wenn keiner hinsieht.' },
  wald: { zeit: (n) => `${n} Minuten bist du bei uns im Wald geblieben. Für einen Baum ist das ein kurzes Nicken.`, haus: (n) => `${n} Häuser zwischen unseren Bäumen! In den meisten wohnen inzwischen Eichhörnchen.`, sonst: 'Der Baum, bei dem du dich entschuldigt hast, hat dir verziehen.', ding: 'Ein Bär aus Eichenholz. Er brummt nur bei Ostwind.' },
  moor: { zeit: (n) => `${n} Minuten im Nebel, und du hast wieder herausgefunden. Das schaffen wenige.`, haus: (n) => `${n} Häuser hast du ins Moor gebaut. Zu sehen sind alle, aber nur bei gutem Wetter.`, sonst: 'Im Moor sagt man immer noch: so trocken wie deine Stiefel damals.', ding: 'Unser ältester Kahn. Auf dem Trockenen hält er endlich dicht.' },
  duenen: { zeit: (n) => `${n} Minuten warst du in den Dünen. Einen Teil vom Sand hast du sicher noch im Schuh.`, haus: (n) => `Für deine ${n} Häuser in den Dünen hat man mir schon viel geboten. Ich habe abgelehnt.`, sonst: 'Du hast bei uns nie genug gefeilscht. Wir haben dich trotzdem gern.', ding: 'Eine Sonnenuhr. Nachts geht sie nach.' },
  nord: { zeit: (n) => `${n} Minuten am Nordkap, und du hast nur die ganze Zeit gefroren.`, haus: (n) => `${n} Häuser stehen noch am Nordkap. In allen brennt Licht, und in einem gibt es Suppe.`, sonst: 'Am Nordkap ist es kälter geworden, seit du nicht mehr heizt.', ding: 'Ein Fisch aus Eis. Er schmilzt nicht, er schwitzt nur.' },
  ring: { zeit: (n) => `${n} Minuten warst du am Korallenring. So lange kann hier fast jeder die Luft anhalten.`, haus: (n) => `Deine ${n} Häuser am Korallenring kennt jeder Fisch. Einer wohnt zur Miete.`, sonst: 'Die Fische haben gefragt, ob du inzwischen schwimmen kannst.', ding: 'Ein alter Taucherhelm. Bitte erst nachsehen, ob jemand drin ist.' },
  stein: { zeit: (n) => `${n} Minuten warst du im Steinmeer. Das Mittagessen schon abgezogen.`, haus: (n) => `${n} Häuser auf blankem Fels. Wir haben nachgemessen, zwei stehen sogar gerade.`, sonst: 'Dein Name steht bei uns auf einem Stein. Fast richtig geschrieben.', ding: 'Sieben Steine vom Steinmeer. Wer daran wackelt, stapelt neu.' },
  feuer: { zeit: (n) => `${n} Minuten hast du am Feuerberg ausgehalten. Der Berg spricht mit Achtung von dir.`, haus: (n) => `Deine ${n} Häuser am Feuerberg wackeln alle drei Minuten. Wir nennen das gemütlich.`, sonst: 'Der Berg hat gebebt, als du gefahren bist. Er bebt aber immer.', ding: 'Eine Glocke, bei uns gegossen. Sie läutet, wenn das Essen fertig ist.' },
  grotte: { zeit: (n) => `${n} Minuten warst du in der Grotte. Bei uns ist es immer noch derselbe Abend.`, haus: (n) => `${n} Häuser hast du uns ins Dunkle gebaut. Gefunden haben wir bisher fast alle.`, sonst: 'So hell ist es hier! Wir erzählen daheim davon, aber das glaubt uns keiner.', ding: 'Leuchtpilze aus der Grotte. Bitte nicht gießen, sie mögen es schlecht.' },
};
/** Alles, was sie über die gemeinsame Zeit sagen können. Zahlen nur, wenn sie im Reisebuch stehen */
export function erinnern(z: Stand, wer: string): string[] {
  const w = WORTE[wer]!, h = halte(z)[wer === 'heim' ? ERSTE_INSEL : wer], n = h && !h.luecke ? Math.round(h.zeit / 60) : 0, l: string[] = []; if (n > 1) l.push(w.zeit(String(n))); if (h && !h.luecke && h.haeuser > 1) l.push(w.haus(String(h.haeuser))); if (!l.length) l.push(w.sonst); return l;
}
export const ueberDing = (id: string): string => WORTE[id]!.ding;

// ---------- Alte und beschädigte Spielstände ----------
export function heileBesuche(q: unknown, z: Stand): Besuche {
  const v = neueBesuche(), a = q as Partial<Besuche> | null | undefined, feld = (n: unknown): n is number => Number.isInteger(n) && (n as number) >= 0 && (n as number) < B, zahl = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n) && n >= 0, kennt = bekannte(z); if (!a || typeof a !== 'object') return v;
  for (const f of Array.isArray(a.da) ? a.da : []) if (f && kennt.includes(f.id) && !v.da.some((e) => e.id === f.id)) v.da.push(feld(f.x) && feld(f.y) ? { id: f.id, x: f.x, y: f.y } : { id: f.id, x: -1, y: -1 });
  if (zahl(a.ruhe)) v.ruhe = Math.min(PAUSE * 3, Math.floor(a.ruhe)); if (zahl(a.n)) v.n = Math.floor(a.n); const g = a.gast, paar = (p: unknown): p is [number, number] => Array.isArray(p) && p.length === 2 && p.every((n) => Number.isInteger(n) && n >= -3 && n < B + 3);
  if (g && typeof g === 'object' && besuchOffen(z) && kennt.includes(g.wer) && zahl(g.ab) && g.ab <= z.zeit && zahl(g.weg) && g.weg < 600 && feld(g.x) && g.x > 0 && feld(g.y) && paar(g.von) && g.von.every(feld) && (g.schiff === null || paar(g.schiff))) v.gast = { wer: g.wer, ab: g.ab, weg: g.weg, x: g.x, y: g.y, von: g.von, schiff: g.schiff };
  return v;
}
