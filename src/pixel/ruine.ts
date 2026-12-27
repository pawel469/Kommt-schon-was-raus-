// Alte Ruinen: Auf jeder Insel steht neben dem Startland ein verfallenes Bauwerk früherer Siedler. In drei Schritten richtet man es mit Waren wieder her.
// Ist es fertig, wählt man einmal, was darin entsteht. Das ändert für diesen Lauf eine Regel. Dass es wieder steht, bleibt für immer, und im nächsten Lauf wählt man neu.
import type { Menge, Ware } from './daten.ts';
import { DEF } from './daten.ts';
import { hindernis } from './huerden.ts';
import { B, BERG, FLACH, GRAS, MITTE, REIHE, STK, ringVon, stueckVon, zufall } from './karte.ts';
import { INSELN } from './reich.ts';
import type { Antwort, Spiel, Stand } from './regeln.ts';

export type Wirkung = 'grund' | 'halb' | 'hand' | 'weit' | 'dicht' | 'lage' | 'frei';
/** Keine bloßen Prozente: Jede Wirkung hebt eine Regel auf, die sonst überall gilt */
export const WIRKUNGEN: Record<Wirkung, { name: string; text: string }> = {
  grund: { name: 'Alte Baupläne', text: 'Jedes neue Gebäude beginnt auf Stufe 10' },
  halb: { name: 'Sparsame Werkstatt', text: 'Alle Betriebe brauchen nur noch die Hälfte an Zutaten und schaffen ein Viertel mehr' },
  hand: { name: 'Geübte Hände', text: 'Bäume und Felsen werden nie leer, und von Hand sammelst du das Fünffache' },
  weit: { name: 'Lange Karren', text: 'Trägerhäuser helfen doppelt so weit' },
  dicht: { name: 'Enge Gassen', text: 'Gebäude dürfen Wand an Wand stehen' },
  lage: { name: 'Guter Boden', text: 'Kein Platz ist schlechter als 150 %' },
  frei: { name: 'Offene Pfade', text: 'Kein Hindernis versperrt mehr neues Land, und es kostet nur die Hälfte' },
};
/** was: So sieht man sie zuerst, steht: der Eintrag, wenn sie fertig ist */
export interface Bauwerk { id: string; name: string; was: string; steht: string; wahl: [Wirkung, Wirkung] }
export const RUINEN: Bauwerk[] = [
  { id: 'heim', name: 'Das alte Zunfthaus', was: 'Moos auf den Balken, und in der Tür wächst ein Strauch. Hier haben schon einmal Leute gelebt.', steht: 'Über der Tür hängt wieder ein Schild. Lesen kann es keiner.', wahl: ['halb', 'hand'] },
  { id: 'bluete', name: 'Der Rosenpavillon', was: 'Unter den Ranken stehen Säulen. Die Rosen haben gewonnen.', steht: 'Die Rosen durften bleiben, jetzt aber außen.', wahl: ['hand', 'weit'] },
  { id: 'wald', name: 'Das vergessene Forsthaus', was: 'Ein Baum ist auf das Haus gefallen. Danach ist er weitergewachsen.', steht: 'Der Baum steht noch. Das Haus jetzt auch.', wahl: ['hand', 'dicht'] },
  { id: 'moor', name: 'Das schiefe Pfahlhaus', was: 'Nur die Pfähle schauen noch heraus. Zwei davon stehen gerade.', steht: 'Es steht wieder. Ein bisschen schief gehört dazu.', wahl: ['dicht', 'lage'] },
  { id: 'duenen', name: 'Die alte Karawanenrast', was: 'Aus dem Sand ragt ein Torbogen. Dahinter war einmal Schatten.', steht: 'Drinnen ist es kühl, und der Tee ist heiß.', wahl: ['weit', 'halb'] },
  { id: 'nord', name: 'Die Halle im Eis', was: 'Schnee liegt auf dem Herd. Hier hat lange niemand gefeiert.', steht: 'Der Herd brennt, und alle wollen am Rand sitzen.', wahl: ['dicht', 'halb'] },
  { id: 'ring', name: 'Der Muscheltempel', was: 'Zwischen den Säulen wohnen Krebse. Sie schauen vorwurfsvoll.', steht: 'Die Krebse haben jetzt einen eigenen Eingang.', wahl: ['weit', 'dicht'] },
  { id: 'stein', name: 'Der geborstene Turm', was: 'Die obere Hälfte liegt neben der unteren.', steht: 'Alle Steine waren noch da. Einer ist übrig.', wahl: ['grund', 'weit'] },
  { id: 'feuer', name: 'Die kalte Schmiede', was: 'Der Ofen ist erloschen, dabei brennt ringsum der Berg.', steht: 'Der Ofen brennt wieder und niemand fragt, womit.', wahl: ['halb', 'lage'] },
  { id: 'grotte', name: 'Die stille Sternwarte', was: 'Jemand hat hier Sterne gesucht, unter einer Decke aus Stein.', steht: 'Man sieht keine Sterne, aber sehr schöne Kristalle.', wahl: ['weit', 'halb'] },
  { id: 'herz', name: 'Das Haus der ersten Siedler', was: 'So alt ist sonst nichts hier. Auf der Schwelle liegt noch ein Schuh.', steht: 'Der Schuh steht jetzt auf dem Kamin.', wahl: ['frei', 'lage'] },
  { id: 'fest', name: 'Die alte Poststation', was: 'Ein leerer Stall und ein Kasten voller Briefe, die niemand geholt hat.', steht: 'Die Briefe sind zugestellt. Ein paar Antworten kamen auch.', wahl: ['weit', 'dicht'] },
];
/** x, y: linke obere Ecke der Standfläche. preis steht fest, sobald der Schritt beginnen kann, damit er beim Sparen nicht davonläuft */
export interface Ruine { x: number; y: number; st: number; wahl: Wirkung | ''; preis: Menge | null }
export const RUINE_B = 3, RUINE_H = 2, SCHRITTE = 3, RUINE_PLUS = 0.01;
/** So viele Sekunden Ertrag kostet ein Schritt */
const SEK = [420, 720, 1080];

export const ruinenort = (insel: string): Bauwerk => RUINEN.find((q) => q.id === (insel || 'heim')) ?? RUINEN[0]!;
export const wirkt = (z: Stand, w: Wirkung): boolean => z.ruine?.wahl === w;
export const aufRuine = (z: Stand, x: number, y: number): boolean => { const r = z.ruine; return !!r && x >= r.x && x < r.x + RUINE_B && y >= r.y && y < r.y + RUINE_H; };
/** Gehört das Land darunter schon dir? */
export const ruineMein = (s: Spiel): boolean => { const r = s.z.ruine; return !!r && s.z.land.includes(stueckVon(r.x, r.y)); };
/** Erst wenn ein Markt steht, hat jemand Zeit für alte Mauern. Davor ist die Ruine nur ein schöner Anblick */
export const ruineOffen = (s: Spiel): boolean => ruineMein(s) && !s.z.pruef && s.zahl('markt') > 0;
/** Was hergerichtet ist, bleibt es auch im nächsten Lauf auf derselben Insel. Gewählt wird jedes Mal neu */
export const erbeRuine = (a: Stand, insel: string): Ruine | null => { const st = a.ruinen.includes(ruinenort(insel).id) ? SCHRITTE : a.insel === insel ? a.ruine?.st ?? 0 : 0; return st ? { x: -1, y: -1, st, wahl: '', preis: null } : null; };

const rund = (n: number): number => { const k = 10 ** Math.max(0, Math.floor(Math.log10(n)) - 1); return Math.ceil(n / k) * k; };
/** Erst Schutt und Mauern, dann das Gebälk, zuletzt, was die Insel Besonderes hat */
function preisFuer(s: Spiel): Menge {
  const st = s.z.ruine!.st, m: Menge = {}, nimm = (w: Ware, min: number, k = 1): void => { m[w] = rund(Math.max(min, s.brutto(w) * SEK[st]! * k)); };
  if (st === 0) { nimm('holz', 400); nimm('stein', 300); } else if (st === 1) { nimm('stein', 700); nimm('brett', 200); } else {
    nimm('brett', 400); nimm('muenze', 120); for (const t of INSELN.find((q) => q.id === s.z.insel)?.bringt ?? []) for (const w in DEF[t].raus) if (s.brutto(w as Ware) > 0) nimm(w as Ware, 1, 0.6);
  }
  return m;
}
/** Läuft einmal je Sekunde. Es meldet sich nichts, die Ruine wartet */
export function ruinenZeit(s: Spiel): void { const r = s.z.ruine; if (r && !r.preis && r.st < SCHRITTE && ruineOffen(s)) r.preis = preisFuer(s); }
export function setzeInstand(s: Spiel): Antwort {
  const z = s.z, r = z.ruine; if (!r || !ruineMein(s)) return 'Das ist nicht dein Land'; if (r.st >= SCHRITTE) return 'Hier ist alles heil'; if (!ruineOffen(s)) return 'Dafür brauchst du erst einen Markt';
  r.preis ??= preisFuer(s); if (!s.reicht(r.preis)) return 'Das reicht noch nicht'; for (const w in r.preis) z.w[w as Ware] = Math.max(0, z.w[w as Ware] - r.preis[w as Ware]!); r.st++; r.preis = null;
  if (r.st === SCHRITTE) { const q = ruinenort(z.insel); if (!z.ruinen.includes(q.id)) z.ruinen.push(q.id); s.notiere(`Wieder hergerichtet: ${q.name}`); }
  ruinenZeit(s); s.ereignis('ruine', { x: r.x + RUINE_B / 2, y: r.y + 1, text: String(r.st) }); return null;
}
/** Einmal je Lauf */
export function waehleWirkung(s: Spiel, w: string): Antwort {
  const r = s.z.ruine; if (!r || r.st < SCHRITTE) return 'Erst muss es wieder stehen'; if (r.wahl) return 'Du hast hier schon gewählt'; const q = ruinenort(s.z.insel).wahl.find((id) => id === w); if (!q) return 'Das geht hier nicht';
  r.wahl = q; s.ordne(); s.notiere(`${ruinenort(s.z.insel).name}: ${WIRKUNGEN[q].name}`); return null;
}

// ---------- Wo steht sie? ----------
/** Wie schlecht passt die Stelle? Infinity: gar nicht */
function mangel(s: Spiel, x: number, y: number): number {
  const { boden, natur, fund } = s.karte, p = stueckVon(x, y); let n = zufall(x, y, s.z.saat + 57) * 0.6 + Math.hypot(x + 1.5 - (p % REIHE) * STK - 5, y + 1 - ((p / REIHE) | 0) * STK - 5) * 0.25;
  for (let v = -1; v <= RUINE_H; v++) for (let u = -1; u <= RUINE_B; u++) {
    const a = x + u, b = y + v, k = b * B + a, drin = u >= 0 && u < RUINE_B && v >= 0 && v < RUINE_H; if (s.hausAuf(a, b)) return Infinity; if (boden[k]! <= FLACH) { if (drin) return Infinity; n += v === RUINE_H ? 1 : 0.3; }
    if (drin) { n += boden[k] === BERG ? 3 : boden[k] !== GRAS && s.z.insel !== 'duenen' ? 0.4 : 0; n += natur[k] ? 0.25 : 0; if (fund[p] && Math.abs(a - (p % REIHE) * STK - 5) < 2 && Math.abs(b - ((p / REIHE) | 0) * STK - 5) < 2) return Infinity; }
  }
  return n;
}
/** Trocken, auf einem einzigen Stück Land und nicht auf dem Startland. Ein beschädigter oder von Hand geänderter Spielstand kann sie sonst in den See stellen */
const stehtGut = (s: Spiel, r: Ruine): boolean => {
  const p = stueckVon(r.x, r.y); if (p === MITTE || stueckVon(r.x + RUINE_B - 1, r.y + RUINE_H - 1) !== p) return false;
  for (let v = 0; v < RUINE_H; v++) for (let u = 0; u < RUINE_B; u++) if (s.karte.boden[(r.y + v) * B + r.x + u]! <= FLACH || s.hausAuf(r.x + u, r.y + v)) return false; return true;
};
/** Sucht einmal je Insel den Platz und räumt ihn frei. Steht sie im Wasser oder auf einem Haus aus einem alten Spielstand, geht sie woandershin */
export function ordneRuine(s: Spiel): void {
  const z = s.z; if (z.pruef) { z.ruine = null; return; } let r = z.ruine; if (r && (r.x < 0 || !stehtGut(s, r))) r = null;
  if (!r) {
    let best = Infinity, X = -1, Y = -1; for (let p = 0; p < REIHE * REIHE; p++) {
      const ring = ringVon(p); if (p === MITTE || ring > 2 || s.karte.fund[p]! > 1 || (z.feld && ring > 1)) continue; const px = p % REIHE, py = (p / REIHE) | 0, im = !!hindernis(s, p), grund = (ring === 2 ? 20 : px !== 4 && py !== 4 ? 4 : 0) + (im ? 9 : 0) + zufall(p, 58, z.saat) * 1.5 + (s.karte.fund[p] ? 0.6 : 0); if (grund >= best) continue;
      for (let y = 2; y < 7; y++) for (let x = 1; x < 7; x++) { const n = grund + mangel(s, px * STK + x, py * STK + y); if (n < best) { best = n; X = px * STK + x; Y = py * STK + y; } }
    }
    if (X < 0) return; r = { x: X, y: Y, st: z.ruine?.st ?? 0, wahl: z.ruine?.wahl ?? '', preis: z.ruine?.preis ?? null }; z.ruine = r;
  }
  for (let v = 0; v < RUINE_H; v++) for (let u = 0; u < RUINE_B; u++) s.karte.natur[(r.y + v) * B + r.x + u] = 0;
}
export const heileRuine = (q: unknown, insel: string): Ruine | null => {
  const a = q as Partial<Ruine> | null | undefined, ganz = (n: unknown, bis: number): n is number => Number.isInteger(n) && (n as number) >= 0 && (n as number) <= bis; if (!a || typeof a !== 'object' || !ganz(a.x, B - RUINE_B) || !ganz(a.y, B - RUINE_H) || !ganz(a.st, SCHRITTE)) return null;
  const m = a.preis, gut = !!m && typeof m === 'object' && Object.values(m).length > 0 && Object.values(m).every((n) => Number.isFinite(n) && n > 0); return { x: a.x, y: a.y, st: a.st, wahl: a.st === SCHRITTE && ruinenort(insel).wahl.includes(a.wahl as Wirkung) ? a.wahl as Wirkung : '', preis: gut ? m : null };
};
export const heileRuinen = (q: unknown): string[] => (Array.isArray(q) ? RUINEN.filter((r) => q.includes(r.id)).map((r) => r.id) : []);
