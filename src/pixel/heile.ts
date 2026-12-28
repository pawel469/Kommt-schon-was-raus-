// Spielstände von außen: Was fehlt oder die falsche Form hat, fällt weg, dann greift die Vorgabe aus neuerStand. So bleibt ein angeschlagener Stand spielbar, statt mitten im Bild hängen zu bleiben
import { heileHalle } from './bekannte.ts';
import { DEF, ERBE, FORSCHUNG, GRENZMAL, STAEMME, WAREN, ZIELE } from './daten.ts';
import { heileFaehrten } from './faehrten.ts';
import { KARTEN } from './fest.ts';
import { BESTEN, FESTLAND, HEIMAT, neuerFeldzug, stuecke } from './festland.ts';
import { GAESTE } from './gast.ts';
import { GEGNER } from './gegner.ts';
import { LISTEN } from './kriegslist.ts';
import { AUSBAU, FUNDE, REISEN } from './hafen.ts';
import { BURG_DACH } from './huerden.ts';
import { B } from './karte.ts';
import { INSELN, KONTOR, inselVon } from './reich.ts';
import { heileReise } from './reisebuch.ts';
import type { Stand } from './regeln.ts';
import { heileRunden } from './gegenmittel.ts';
import { TIERE } from './tierbuch.ts';
import { UNHEIL } from './unheil.ts';

type Ding = Record<string, unknown>;
const zahl = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v), ding = (v: unknown): v is Ding => !!v && typeof v === 'object' && !Array.isArray(v);
/** Passt der Wert zum Muster? Listen und Tafeln werden dabei von leeren Einträgen befreit */
function passt(v: unknown, m: unknown): boolean {
  if (Array.isArray(m)) return Array.isArray(v); if (typeof m === 'number') return zahl(v) && v >= 0; if (!ding(m)) return typeof v === typeof m; if (!ding(v)) return false;
  for (const k of Object.keys(v)) if (v[k] === null && m[k] !== null) delete v[k]; else if (k in m && m[k] !== null && !passt(v[k], m[k])) delete v[k]; else if (!(k in m) && typeof v[k] === 'number' && !(zahl(v[k]) && (v[k] as number) >= 0)) delete v[k]; return true;
}
/** Was es nur manchmal gibt: ohne diese Zahlen ist es nichts wert */
const NUR: Record<string, string[]> = { hirsch: ['x', 'y', 'bis'], tier: ['x', 'y'], unheil: ['stufe', 'ab', 'bis', 'kraft', 'hilf'], fall: ['bis'], gast: ['x', 'y', 'n', 'von'], kampf: ['nr', 'leben', 'burg', 'weg'], rueck: ['zeit', 'haeuser'], feld: ['phase'], pruef: [] };
const PROVINZEN_ALLE = [0, 1, 2, 3, 4, 5, 6, 7, 8], BESTE = BESTEN.length - 1;
/** Diese Tafeln enthalten nur Zahlen, manche mit einer Obergrenze */
const TAFELN = ['erbe', 'zaehl', 'hier', 'kontor', 'kaputt', 'schutz', 'besiegt', 'meister', 'natur', 'pruefungen', 'erinnert'], hoch = (l: readonly { id: string; max?: number; stufen?: number }[]): Record<string, number> => Object.fromEntries(l.map((e) => [e.id, e.max ?? e.stufen!]));
const GRENZEN: Record<string, Record<string, number>> = { erbe: hoch(ERBE), kontor: hoch(KONTOR), schutz: hoch(UNHEIL), besiegt: hoch(UNHEIL) };
/** Aus einer Liste bleibt nur, was es gibt, und jedes nur einmal */
const nur = <T>(l: T[], da: (e: T) => boolean): T[] => [...new Set(l)].filter(da);
const kennt = (l: readonly { id: string }[]) => (id: unknown): boolean => l.some((e) => e.id === id), waren = (m: unknown): boolean => ding(m) && Object.entries(m).every(([w, n]) => (WAREN as readonly string[]).includes(w) && zahl(n) && n >= 0);
function nurZahlen(t: Ding, max: Record<string, number> = {}): void { for (const k of Object.keys(t)) if (!zahl(t[k])) delete t[k]; else if ((t[k] as number) > (max[k] ?? Infinity)) t[k] = max[k]; }
/** Was die richtige Form hat, aber nicht sein kann: Häuser außerhalb der Karte oder aufeinander, unbekannte Inseln, Nummern, die auf nichts zeigen */
function ordneInhalt(z: Stand): void {
  for (const k of TAFELN) { const t = (z as unknown as Ding)[k]; if (ding(t)) nurZahlen(t, GRENZEN[k]); } if (ding(z.zaehl)) for (const k in z.zaehl) z.zaehl[k] = Math.floor(z.zaehl[k]!); if (z.hafen?.ausbau) nurZahlen(z.hafen.ausbau, hoch(AUSBAU));
  if (z.ernte) for (const k of Object.keys(z.ernte)) { const e: unknown = z.ernte[+k]; if (!Array.isArray(e) || e.length !== 2 || !e.every(zahl)) delete z.ernte[+k]; } if (ding(z.fest?.hat)) nurZahlen(z.fest.hat); if (Array.isArray(z.fest?.wahl)) z.fest.wahl = nur(z.fest.wahl, kennt(KARTEN));
  if (Array.isArray(z.haeuser)) { const belegt = new Set<number>(), nummern = new Set<number>(); let n = z.haeuser.reduce((m, h) => Math.max(m, Number.isInteger(h?.id) ? h.id : 0), zahl(z.nr) ? z.nr : 0);
    z.haeuser = z.haeuser.filter((h) => { if (!h || !Number.isInteger(h.x) || !Number.isInteger(h.y)) return true; /* lehnt lade ab */ const l = [0, 1, B, B + 1].map((d) => h.y * B + h.x + d); if (h.x < 0 || h.y < 0 || h.x > B - 2 || h.y > B - 2 || l.some((i) => belegt.has(i))) return false; for (const i of l) belegt.add(i); if (!Number.isInteger(h.id) || h.id < 1 || nummern.has(h.id)) h.id = ++n; nummern.add(h.id); h.st = Math.floor(h.st); if ('k' in h && !(zahl(h.k) && h.k > 0 && h.k < 0.5)) delete h.k; return true; }); z.nr = n; }
  if (z.insel && !inselVon(z.insel)) z.insel = ''; const mal = (z.insel ? inselVon(z.insel)!.stufen : GRENZMAL.length); for (const [k, max] of [['ziel', ZIELE.length], ['mal', mal], ['burg', BURG_DACH.length - 1], ['wacht', 99], ['lauf', Infinity], ['dorf', 81], ['weltreich', 99], ['feuer', 99], ['siege', Infinity]] as const) if (zahl(z[k])) z[k] = Math.min(max, Math.floor(z[k])); if (z.lauf < 1) z.lauf = 1;
  if (z.reich) z.reich = nur(z.reich, (id) => id === FESTLAND.id || kennt(INSELN)(id)); if (z.wesen) z.wesen = nur(z.wesen, kennt(GEGNER)); if (z.gaeste) z.gaeste = nur(z.gaeste, kennt(GAESTE)); if (z.forsch) z.forsch = nur(z.forsch, () => true); if (z.land) z.land = nur(z.land, () => true); if (z.hafen?.funde) z.hafen.funde = nur(z.hafen.funde, kennt(FUNDE)); if (z.hafen?.woher) for (const k of Object.keys(z.hafen.woher)) if (!REISEN[z.hafen.woher[k]!]) delete z.hafen.woher[k];
  if (z.faehrten) z.faehrten = heileFaehrten(z.faehrten, kennt(TIERE));
  for (const k of ['sterne', 'erfolge', 'geschafft', 'gelernt', 'faelle', 'etappen'] as const) if (z[k]) z[k] = nur(z[k], (e) => typeof e === 'string'); if (z.hafen?.fahrten) z.hafen.fahrten = z.hafen.fahrten.filter((f) => ding(f) && !!REISEN[f.ziel] && zahl(f.rest) && zahl(f.ganz) && (f.boote === undefined || zahl(f.boote)));
  if (z.auftraege) z.auftraege = z.auftraege.filter((a) => waren(a.will) && waren(a.lohn) && zahl(a.siegel)); if (z.auftraege) for (const a of z.auftraege) if (a.grund !== undefined && typeof a.grund !== 'string') delete a.grund; if (z.schub) z.schub = z.schub.filter((b) => zahl(b.k) && zahl(b.bis) && (b.was === 'alles' || Object.hasOwn(DEF, b.was)));
  if (z.unheil && (!kennt(UNHEIL)(z.unheil.id) || z.unheil.stufe < 1)) z.unheil = null; if (z.unheil && 'runden' in z.unheil && !heileRunden(z.unheil.runden)) delete z.unheil.runden; if (z.kampf) { const l = GEGNER[z.kampf.nr]?.angriffe ?? []; z.kampf.dinge = Array.isArray(z.kampf.dinge) ? z.kampf.dinge.filter((d) => ding(d) && !!l[d.a] && [d.x, d.y, d.n, d.ab, d.bis].every(zahl)) : []; for (const k of ['naechst', 'a'] as const) if (!zahl(z.kampf[k]) || (k === 'a' && !Number.isInteger(z.kampf.a))) delete (z.kampf as Partial<typeof z.kampf>)[k]; const f = z.kampf; if (f.list && !Object.hasOwn(LISTEN, f.list)) delete f.list; if (f.schild && !(zahl(f.schild.ab) && zahl(f.schild.bis) && l.some((a) => a.prallt))) delete f.schild; for (const k of ['prall', 'hand', 'bogen'] as const) if (k in f && !zahl(f[k])) delete f[k]; }
  // Das Festland gibt es nur mit Feldzug und den Feldzug nur dort
  if (z.insel !== FESTLAND.id) z.feld = null; else { const land = new Set(z.land ?? []), f = (z.feld ??= { ...neuerFeldzug(), frei: PROVINZEN_ALLE.filter((p) => p === HEIMAT || stuecke(p).every((q) => land.has(q))) }), k = f.krieg, r = f.rabea, prov = (p: unknown): p is number => Number.isInteger(p) && (p as number) >= 0 && (p as number) < 9 && p !== HEIMAT;
    f.frei = [HEIMAT, ...nur(f.frei, prov)]; f.phase = Math.max(-1, Math.min(BESTE, Math.floor(f.phase))); if (!zahl(f.ab)) f.ab = 0; if (!ding(k) || !prov(k.p) || !zahl(k.rest) || !zahl(k.naechster)) f.krieg = null; else if (k.ausfall && !(zahl(k.ausfall.bis) && zahl(k.ausfall.kraft))) k.ausfall = null;
    if (r !== undefined && (!ding(r) || !zahl(r.ab) || !Array.isArray(r.schanzen))) delete f.rabea; else if (r) { if (!zahl(r.abgewehrt)) r.abgewehrt = 0; if (r.schau && !(ding(r.schau) && [r.schau.hand, r.schau.bogen, r.schau.mauer].every(zahl))) delete r.schau; if (r.plan && !(ding(r.plan) && zahl(r.plan.nr) && zahl(r.plan.fehl) && Object.hasOwn(LISTEN, r.plan.list))) delete r.plan; r.schanzen = nur(r.schanzen, prov); if (r.zug && !(['ueberfall', 'schanze', 'rabe'].includes(r.zug.art) && zahl(r.zug.p) && zahl(r.zug.bis) && zahl(r.zug.kraft) && zahl(r.zug.x) && zahl(r.zug.y))) r.zug = null; if (r.besetzt && !(prov(r.besetzt.p) && zahl(r.besetzt.kraft))) r.besetzt = null; } }
}
/** muster: ein frischer Stand. Verändert z und gibt ihn zurück */
export function heile(z: Stand, muster: Stand): Stand {
  const q = z as unknown as Ding, m = muster as unknown as Ding;
  for (const k of Object.keys(m)) { if (!(k in q)) continue; if (k in NUR) { const v = q[k]; if (v !== null && (!ding(v) || !NUR[k]!.every((n) => zahl(v[n])))) delete q[k]; } else if (!passt(q[k], m[k])) delete q[k]; }
  for (const k of Object.keys(m)) { const l = q[k]; if (Array.isArray(l) && k !== 'haeuser') q[k] = l.filter((e) => (k === 'land' ? Number.isInteger(e) && e >= 0 && e < 81 : k === 'vor' ? zahl(e) : k === 'schub' || k === 'auftraege' ? ding(e) : k === 'forsch' ? FORSCHUNG.some((f) => f.id === e) : e !== null)); }
  if (q.stamm !== undefined && !STAEMME[z.stamm]) delete q.stamm; if (z.ziel > ZIELE.length) z.ziel = ZIELE.length; if (z.kampf && !GEGNER[z.kampf.nr]) z.kampf = null; if (z.unheil && !Array.isArray(z.unheil.ziele)) z.unheil = null; if (z.feld && !Array.isArray(z.feld.frei)) z.feld = null; if (z.auftraege) z.auftraege = z.auftraege.filter((a) => ding(a.will) && ding(a.lohn));
  if (Array.isArray(z.haeuser)) for (const h of z.haeuser) if (h && !(zahl(h.st) && h.st >= 1)) h.st = 1; ordneInhalt(z); heileHalle(z); heileReise(z);
  for (const k of Object.keys(m)) if (ding(m[k]) && ding(q[k])) q[k] = { ...m[k], ...(q[k] as Ding) }; return z; // der Stand daheim in einer Prüfung geht selbst durch lade
}
