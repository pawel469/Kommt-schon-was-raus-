// Prüfungen: kurze Partien mit einer eigenen Regel. Die Reise daheim wartet solange unverändert im Spielstand, was hier entsteht, bleibt hier
import { ideenWeit } from './ideen.ts';
import { JAHR, STAEMME, WAREN, ZIELE } from './daten.ts';
import type { Bedingung, Menge, Typ } from './daten.ts';
import { SAND, nachbarn } from './karte.ts';
import { OHNE_WINTER, lade, neuerStand } from './regeln.ts';
import type { Antwort, Spiel, Stand } from './regeln.ts';
import { UNHEIL } from './unheil.ts';
import { heileNeu, istMischung, tischSekunde, tischVerbot, tischWeit } from './kartentisch.ts';

export interface Pruefung {
  id: string; name: string; regel: string; tipp: string; saat: number; // Jede Prüfung hat ihre eigene Insel, für alle dieselbe
  ziel: (n: string) => string; wenn: (n: number) => Bedingung | null; stufen: [number, number, number]; // null: gezählt werden Siege über Unheil
  mit?: Menge; // Was alle Völker zu Beginn dabeihaben, sonst MITGIFT
  gabe: string; lohn: (r: number) => string;
}
/** rang: woran man gerade arbeitet (1 bis 3); weg: Sekunden, in denen das Spiel zu war; heim: die ganze Reise, genau wie man sie verließ */
export interface Pruef { id: string; rang: number; fertig: boolean; weg: number; heim: Stand; /** Vom Kartentisch: die vier Kärtchen und was sie brachten */ tisch?: string[]; neu?: string[] }

export const PRUEFUNGEN_AB = 3, RAENGE = 3; // so viele fremde Inseln müssen zum Reich gehören
const MITGIFT: Menge = { holz: 200, stein: 100 };
const ERNTE = [0, 6, 4, 2], SCHMELZE = [0, 60, 120, 180], WEIT = [6.5, 8, 9.5, 11], DACH = [0, 3, 6, 10], FEST = [0, 30, 60, 90];
export const PRUEFUNGEN: Pruefung[] = [
  { id: 'haende', name: 'Ohne Hände', regel: 'Von Hand sammeln geht nicht', tipp: 'Die Bretter sind für deine Forschung. Baue zuerst einen Holzfäller.', saat: 11, ziel: (n) => `Erforsche ${n} Dinge`, wenn: (n) => ({ a: 'forsch', n }), stufen: [10, 13, 15], mit: { holz: 600, stein: 300, brett: 8000 }, gabe: 'Fleißige Lehrlinge', lohn: (r) => `Steht ein Holzfäller, sammelt alle ${ERNTE[r]} Sekunden jemand für dich von Hand` },
  { id: 'frost', name: 'Ewiger Frost', regel: 'Es bleibt immer Winter, Höfe und Fischer schaffen wenig', tipp: 'Viele Höfe und Backhäuser gleichen den Frost aus. Winterkorn hilft. Blauwasser hilft den anderen Völkern: Fischer schaffen dreimal so viel.', saat: 12, ziel: (n) => `Lagere ${n} Nahrung`, wenn: (n) => ({ a: 'ware', w: 'brot', n }), stufen: [40000, 200000, 800000], gabe: 'Schneeschmelze', lohn: (r) => `Kommt der Frühling, arbeitet alles ${SCHMELZE[r]} Sekunden lang doppelt so schnell` },
  { id: 'land', name: 'Kleines Land', regel: 'Höchstens 9 Stücke Land', tipp: 'Wohnhäuser brauchen Platz. Hohe Stufen sparen welchen. Den anderen Völkern helfen die Rotbuchen: Holzfäller und Sägewerke schaffen drei Viertel mehr.', saat: 13, ziel: (n) => `Habe Platz für ${n} Leute`, wenn: (n) => ({ a: 'leute', n }), stufen: [350, 430, 480], gabe: 'Weite Heimat', lohn: (r) => (r === 1 ? 'Jede neue Insel beginnt mit einem Stück Land mehr' : `Jede neue Insel beginnt mit ${r} Stücken Land mehr`) },
  { id: 'daecher', name: 'Drei Dächer', regel: 'Nur drei Gebäudearten zugleich, Wohnhäuser zählen nicht mit', tipp: 'Wer eine Art ganz abreißt, darf eine andere bauen. Den anderen Völkern helfen die Rotbuchen: Holzfäller und Sägewerke schaffen drei Viertel mehr.', saat: 14, ziel: (n) => `Lagere ${n} Bretter`, wenn: (n) => ({ a: 'ware', w: 'brett', n }), stufen: [20000, 60000, 180000], gabe: 'Vorausbau', lohn: (r) => `Jede neue Insel beginnt mit Holzfäller, Steinbruch und Wohnhaus auf Stufe ${DACH[r]}` },
  { id: 'nacht', name: 'Lange Nacht', regel: 'Es wird nie hell. Nur nah an der Burg und bei Trägerhäusern arbeitet man voll, im Dunkeln nur zu einem Viertel', tipp: 'Trägerhäuser bringen Licht. Baue erst eines, dann den Rest darum herum. Den anderen Völkern helfen die Rotbuchen: Holzfäller und Sägewerke schaffen drei Viertel mehr. Dank Blauwasser schaffen Märkte bei allen doppelt so viel.', saat: 15, ziel: (n) => `Besitze ${n} Stücke Land`, wenn: (n) => ({ a: 'land', n }), stufen: [10, 13, 15], gabe: 'Helle Laternen', lohn: (r) => `Trägerhäuser helfen ${String(WEIT[r]).replace('.', ',')} statt 6,5 Felder weit` },
  { id: 'kassen', name: 'Leere Kassen', regel: 'Es gibt keine Märkte und keine Münzen', tipp: 'Baue zuerst aus, was Holz und Stein bringt. Neues Land kostet hier keine Münzen. Den anderen Völkern helfen die Rotbuchen: Holzfäller und Sägewerke schaffen drei Viertel mehr.', saat: 16, ziel: (n) => `Bringe ein Wohnhaus auf Stufe ${n}`, wenn: (n) => ({ a: 'hoch', t: 'haus', n }), stufen: [29, 32, 33], mit: { holz: 400, stein: 200 }, gabe: 'Mehr Schreiber', lohn: (r) => (r === 1 ? 'Im Kontor hängt ein Auftrag mehr aus' : `Im Kontor hängen ${r} Aufträge mehr aus`) },
  { id: 'jagd', name: 'Wilde Jagd', regel: 'Unheil kommt achtmal so oft. Jeder Sieg bringt 25 Grenzsteine, die nur hier gelten', tipp: 'Kaufe unter „Schutz“ nach, was als Nächstes größer wird.', saat: 17, ziel: (n) => `Bezwinge ${n}-mal ein Unheil`, wenn: () => null, stufen: [3, 5, 7], gabe: 'Siegesfest', lohn: (r) => `Nach jedem bezwungenen Unheil arbeitet alles ${FEST[r]} Sekunden lang doppelt so schnell` },
  { id: 'fuenfzehn', name: 'Fünfzehn Stufen', regel: 'Gebäude wachsen höchstens bis Stufe 15', tipp: 'Hier hilft nur Breite: mehr Land, mehr Häuser, mehr Wissen.', saat: 18, ziel: (n) => `Besitze ${n} Gebäude`, wenn: (n) => ({ a: 'haeuser', n }), stufen: [44, 60, 75], gabe: 'Gute Schule', lohn: (r) => `Neue Gebäude beginnen ${r * 2} Stufen höher` },
];
export const pruefungVon = (id: string): Pruefung | undefined => PRUEFUNGEN.find((p) => p.id === id);
/** Bestandener Rang, 0 bis 3 */
export const rang = (z: Stand, id: string): number => z.pruefungen[id] ?? 0;
export const raenge = (z: Stand): number => PRUEFUNGEN.reduce((n, p) => n + rang(z, p.id), 0);
export const pruefungenOffen = (s: Spiel): boolean => !s.z.pruef && s.z.reich.length >= PRUEFUNGEN_AB;
/** Läuft gerade diese Prüfung, oder liegt ihre Regel auf dem Kartentisch? */
export const regelt = (s: Spiel, id: string): boolean => { const q = s.z.pruef; return !!q && (q.id === id || !!q.tisch?.includes(id)); };

// ---------- Beginnen, bestehen, heimkehren ----------
export function trittAn(s: Spiel, id: string, stamm: number): Antwort {
  const a = s.z, p = pruefungVon(id); if (a.pruef) return 'Eine Prüfung nach der anderen'; if (!p || !pruefungenOffen(s)) return 'Dafür ist es noch zu früh'; if (rang(a, id) >= RAENGE) return 'Hier hast du schon alles erreicht';
  if (a.kampf?.tobt || a.kampf?.aus) return 'Erst muss der Kampf entschieden sein'; if (a.unheil || a.feld?.krieg || a.feld?.rabea?.zug || s.koenigDa()) return 'Eins nach dem anderen';
  const z = neuerStand(p.saat); z.lauf = 2; z.stamm = stamm; z.wegfrei = true; z.lehre = false; z.ziel = ZIELE.length; z.erbe = { segen: 3, ...(a.erbe.bau ? { bau: 1 } : {}) }; z.baumeister = a.baumeister; Object.assign(z.w, MITGIFT, p.mit);
  if (id === 'jagd') { z.schutz = Object.fromEntries(UNHEIL.map((u) => [u.id, 1])); z.zaehl.unheil = 1; z.unheilAb = 120; z.steineJe = 1; }
  z.pruef = { id, rang: rang(a, id) + 1, fertig: false, weg: 0, heim: a }; s.betritt(z); return null;
}
/** Wie viel ist geschafft, wie viel braucht es? */
export function pruefStand(s: Spiel): { hat: number; n: number } { const q = s.z.pruef!, p = pruefungVon(q.id)!, n = p.stufen[q.rang - 1]!, w = p.wenn(n); return { hat: w ? s.erfuellt(w) * n : s.z.hier.sieg ?? 0, n }; }
/** Nach dem Bestehen gleich den nächsten Rang versuchen, ohne neu zu beginnen */
export function naechsterRang(s: Spiel): Antwort { const q = s.z.pruef; if (!q?.fertig || q.tisch || q.rang >= RAENGE) return 'Hier geht es nicht weiter'; q.rang++; q.fertig = false; return null; }
/** Zurück zur Reise, ob bestanden oder nicht. Daheim wurde weitergearbeitet wie bei geschlossenem Spiel, und kein Vorrat ist kleiner geworden */
export function kehreZurueck(s: Spiel): Antwort {
  const q = s.z.pruef; if (!q) return 'Du bist in keiner Prüfung'; const weg = q.weg + s.z.zeit, heim = lade(JSON.stringify(q.heim))?.z ?? q.heim; s.betritt(heim);
  const z = s.z, ab = z.zeit, vor = { ...z.w }, schub = z.schub, fall = z.fall, segen = z.segenBis; z.schub = []; z.fall = null; s.holeNach(weg); const d = z.zeit - ab; // was nur kurz wirkt, wartet mit
  z.schub = schub.map((b) => ({ ...b, bis: b.bis + d })); z.fall = fall && { ...fall, bis: fall.bis + d }; if (segen > ab) { z.segenBis = segen + d; z.segenAb += d; } for (const w of WAREN) z.w[w] = Math.max(z.w[w], vor[w]); return null;
}
/** Spielstand aus einem gesicherten Text: Ist die Prüfung unbekannt, geht es daheim weiter. null: nicht zu retten */
export function heilePruefung(z: Stand): Stand | null {
  const q = z.pruef; if (!q) return z; const heim = q.heim && !q.heim.pruef ? lade(JSON.stringify(q.heim))?.z : null; if (!heim) return null; if (q.id === 'tisch' && istMischung(q.tisch)) return { ...z, pruef: { id: 'tisch', rang: 1, fertig: !!q.fertig, weg: +q.weg || 0, heim, tisch: q.tisch, neu: heileNeu(q.neu) } }; if (!pruefungVon(q.id)) return heim;
  return { ...z, pruef: { id: q.id, rang: Math.max(1, Math.min(RAENGE, Math.floor(+q.rang) || 1)), fertig: !!q.fertig, weg: +q.weg || 0, heim } };
}

// ---------- Die Sonderregeln. regeln.ts fragt hier nach ----------
export const DUNKEL = 0.25, SCHEIN = 9, HOCH = 15, OFT = 8, ARTEN = 3;
/** In der Langen Nacht: Steht hier ein Licht? */
export const licht = (s: Spiel, t: Typ, x: number, y: number): number => (!regelt(s, 'nacht') || t === 'traeger' || Math.hypot(x - 44, y - 44) <= SCHEIN || s.traegerBei(x, y) > 0 ? 1 : DUNKEL);
export const arten = (s: Spiel): Set<Typ> => new Set(s.z.haeuser.map((h) => h.typ).filter((t) => t !== 'haus'));
export function verbot(s: Spiel, t: Typ): Antwort { const g = tischVerbot(s); if (g) return g; if (!regelt(s, 'daecher') || t === 'haus') return null; const da = arten(s); return da.size >= ARTEN && !da.has(t) ? 'Nur drei Arten zugleich: Reiße erst eine andere ganz ab' : null; }

// ---------- Was die Gaben bewirken ----------
/** Was ein Volk gut kann, zeigt es in manchen Prüfungen den anderen: So viel schaffen diese Betriebe dort mindestens, das eigene Volk bleibt vorn oder gleichauf */
const HOLZHILFE = { holzfaeller: 1.75, saegewerk: 1.75 }, VOLKSHILFE: Record<string, Partial<Record<Typ, number>>> = { daecher: HOLZHILFE, land: HOLZHILFE, kassen: HOLZHILFE, nacht: { ...HOLZHILFE, markt: 2 }, frost: { fischer: 3 } };
export const volksMal = (s: Spiel, t: Typ): number => Math.max(STAEMME[s.z.stamm]!.mal[t] ?? 1, VOLKSHILFE[s.z.pruef?.id ?? '']?.[t] ?? 1);
export const traegerWeit = (z: Stand): number => WEIT[rang(z, 'nacht')]! * tischWeit(z) * ideenWeit(z) * (z.ruine?.wahl === 'weit' ? 2 : 1), schulStufen = (z: Stand): number => 2 * rang(z, 'fuenfzehn'), mehrAuftraege = (z: Stand): number => rang(z, 'kassen');
export function siegesfest(z: Stand): void { const r = rang(z, 'jagd'); if (r) z.schub.push({ was: 'alles', k: 2, bis: z.zeit + FEST[r]! }); }
/** Beim Neuanfang: mehr Land und die ersten drei Häuser */
export function startgabe(s: Spiel): void {
  const z = s.z, r = rang(z, 'daecher'), boden = (p: number): number => { let n = 0; for (let k = 0; k < 100; k++) if (s.karte.boden[(((p / 9) | 0) * 10 + ((k / 10) | 0)) * 90 + (p % 9) * 10 + (k % 10)]! >= SAND) n++; return n; };
  for (let i = rang(z, 'land'); i > 0; i--) { // Fundstellen bleiben zum Entdecken. Liegt ringsum nichts anderes, gibt es die Truhe gleich dazu
    const p = [...new Set(z.land.flatMap((q) => nachbarn(q)))].filter((q) => !z.land.includes(q) && (s.karte.fund[q] ?? 0) < 2).sort((a, b) => s.karte.fund[a]! - s.karte.fund[b]! || boden(b) - boden(a))[0]; if (p === undefined) break; z.land.push(p); if (s.karte.fund[p]) s.gib(s.lohn(90));
  }
  s.ordne();
  if (r) for (const typ of ['holzfaeller', 'steinbruch', 'haus'] as const) { const o = s.besterPlatz(typ); if (o) { z.haeuser.push({ id: ++z.nr, typ, x: o.x, y: o.y, st: Math.min(s.hoechstStufe(), Math.max(DACH[r]!, s.startStufe(typ))) }); s.ordne(); } }
}
/** Läuft einmal je Sekunde: prüft das Ziel, lässt Lehrlinge sammeln und den Schnee schmelzen */
export function pruefSekunde(s: Spiel): void {
  const z = s.z, q = z.pruef;
  if (q?.tisch) { tischSekunde(s); return; }
  if (q) { if (q.fertig) return; const { hat, n } = pruefStand(s); if (hat < n) return; q.fertig = true; q.heim.pruefungen[q.id] = Math.max(rang(q.heim, q.id), q.rang); s.ereignis('pruefung'); return; }
  const e = ERNTE[rang(z, 'haende')]!, f = SCHMELZE[rang(z, 'frost')]!;
  if (e && Math.floor(z.zeit) % e === 0 && s.zahl('holzfaeller')) { const vor = z.zaehl.hand ?? 0; for (let i = 0; i < 60; i++) { const p = z.land[(Math.random() * z.land.length) | 0]!; if (s.sammle((p % 9) * 10 + ((Math.random() * 10) | 0), ((p / 9) | 0) * 10 + ((Math.random() * 10) | 0))) break; } z.zaehl.hand = vor; } // zählt nicht als eigene Handarbeit
  if (f && z.zeit > JAHR && z.zeit % JAHR < 3 && !s.winter() && !OHNE_WINTER.includes(z.insel)) { const bis = Math.floor(z.zeit / JAHR) * JAHR + f; if (!z.schub.some((b) => b.bis === bis)) z.schub.push({ was: 'alles', k: 2, bis }); }
}
