// Der Alltag der Leute, die durchs Dorf laufen: morgens zur Arbeit, mittags auf den Platz, abends heim, nachts nur die Wache mit ihrer Laterne.
// Alles nur fürs Auge und nie im Spielstand. Wer geht, geht auf dem Wegenetz und um Häuser, Bäume, Beete und Wasser herum. Bilder in alltagsbild.ts, Worte in dorfworte.ts
import { BERUFE, DEF, tagzeit } from './daten.ts';
import type { Typ, Ware } from './daten.ts';
import { ADER, B, BERG, BLUME, EICHE, FELS, FLACH, GRAS, REIHE, SAND, TANNE, stueckVon, zufall } from './karte.ts';
import { opt } from './optionen.ts';
import type { Haus, Spiel } from './regeln.ts';
import { ARMBRUST, BRUNNEN } from './schutzbild.ts';
import type { Glied } from './wege.ts';

const F = 16;
export type Art = 'mann' | 'frau' | 'kind' | 'alt';
export type Stunde = 'arbeit' | 'mittag' | 'nachmittag' | 'abend' | 'nacht';
type Wohin = 'heim' | 'arbeit' | 'treff' | 'spiel' | 'gang' | 'staunen' | 'runde' | 'hut';
/** ort: im Haus, unterwegs oder angekommen. weg: Punkte in Weltpixeln, x und y im Wechsel; n: fester Zufall dieser Person; platz: das Feld, das sie gerade belegt */
export interface Figur {
  x: number; y: number; haus: Haus; art: Art; n: number; hut: string; form: number; ort: 'drin' | 'weg' | 'dort'; wohin: Wohin; weg: number[]; i: number; ruhe: number; platz: number;
  was: Ware | null; ding: string; ph: number; links: boolean; da: number; eil: boolean; mit: Figur | null; redet: number; wache: boolean; hutlos: boolean; hund: Hund | null; regen: boolean; laterne: boolean;
}
interface Hund { x: number; y: number; spur: number[]; ph: number; links: boolean; farbe: number; sitzt: boolean }
/** Wer bei Regen einen Schirm dabei hat. Er geht in Ruhe heim, die anderen laufen */
export const mitSchirm = (f: Figur): boolean => (f.art === 'mann' || f.art === 'frau' || f.art === 'alt') && !f.wache && (f.n % 5 === 0 || f.n % 3 === 1);
export interface Lage { finster: number; nass: number; angst: boolean; winter: boolean; wind: number; x0: number; y0: number; lb: number; lh: number }
/** Was man in der Hand hat, wenn man zur Arbeit geht */
export const WERKZEUG: Partial<Record<Typ, string>> = { holzfaeller: 'axt', saegewerk: 'axt', koehler: 'axt', steinbruch: 'hacke', kohlemine: 'hacke', erzmine: 'hacke', goldmine: 'hacke', kristallhuette: 'hacke', lehmgrube: 'schaufel', glashuette: 'schaufel', hof: 'sense', windmuehle: 'sense', schaeferei: 'stab', fischer: 'angel', taucher: 'eimer', badehaus: 'eimer', leuchtturm: 'angel', jagdhuette: 'bogen', kaserne: 'speer', schmelze: 'hammer', stahlwerk: 'hammer', runenschmiede: 'hammer', backhaus: 'korb', weberei: 'korb' };
/** tagzeit läuft von 0 bis 120, ab 78 dämmert es, ab 110 wird es hell */
export const stunde = (t: number): Stunde => (t < 40 || t >= 112 ? 'arbeit' : t < 56 ? 'mittag' : t < 73 ? 'nachmittag' : t < 86 ? 'abend' : 'nacht');

// ---------- Wo man gehen kann ----------
/** her: das nächste Feld auf dem Weg zum Burgtor, tief: wie viele Felder bis dorthin (0: unerreichbar), pfad: liegt auf einem sichtbaren Weg, wald: hier steht ein Baum, man geht am Stamm vorbei, bleibt aber nie stehen, teil: Dorfteile, zwischen denen kein Weg führt */
export interface Netz { her: Int32Array; tief: Uint16Array; pfad: Uint8Array; wald: Uint8Array; teil: Uint8Array; px: Float32Array; py: Float32Array; treff: number[] }
const klemme = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
/** Kürzeste Wege vom Burgtor zu jedem freien Feld. Nur wo es sein muss, führt einer durch den Wald, und dann seitlich am Stamm vorbei. Läuft in Häppchen und nur, wenn sich das Dorf ändert */
export function* gehnetz(s: Spiel, glieder: readonly Glied[], belegt: (k: number) => boolean): Generator<void, Netz> {
  const { boden, natur } = s.karte, mein = new Uint8Array(REIHE * REIHE), N = B * B, zu = new Uint8Array(N), her = new Int32Array(N).fill(-1), tief = new Uint16Array(N), pfad = new Uint8Array(N), wald = new Uint8Array(N), teil = new Uint8Array(N), px = new Float32Array(N), py = new Float32Array(N), weit = new Int32Array(N).fill(1e9);
  for (const p of s.z.land) mein[p] = 1; const hof = (x: number, y: number): boolean => x > 40 && x < 50 && y > 45 && y < 49;
  const nah = new Set<number>(), dinge: [number, number][] = [[45, 47]]; /* dort steht der Besuch */ for (const q of [...s.z.zier.da, ...s.z.besuch.da]) if (q.x >= 0) for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) if (v) nah.add((q.y + v) * B + q.x + u); else dinge.push([q.x + u, q.y]); // neben einer Zierde wird es eng, davor und dahinter ist Platz
  if (s.schutz('brand')) for (const [x, y] of BRUNNEN) dinge.push([x | 0, y | 0]); if (s.z.freunde.da.some((f) => f.ort === 'schiff')) dinge.push([44, 47]); if (s.schutz('drache')) dinge.push([ARMBRUST[0] | 0, ARMBRUST[1] | 0], [(ARMBRUST[0] | 0) - 1, ARMBRUST[1] | 0]);
  yield; for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) { const k = y * B + x, n = natur[k]!; px[k] = x * F + 8; py[k] = y * F + 10; if (!mein[stueckVon(x, y)] || x < 1 || y < 1 || x >= B - 1 || y >= B - 1 || boden[k]! <= FLACH || (n > TANNE && n !== BLUME) || s.inBurg(x, y) || (belegt(k) && !hof(x, y) && !nah.has(k))) zu[k] = 1; else if (n === EICHE || n === TANNE) wald[k] = 1; }
  for (const h of s.z.haeuser) for (let v = 0; v < 2; v++) for (let u = 0; u < 2; u++) zu[(h.y + v) * B + h.x + u] = 1; for (const [x, y] of dinge) zu[y * B + x] = 1;
  yield; for (const [ax, ay, bx, by] of glieder) for (const [x, y] of [[ax, ay], [bx, by], [(ax + bx) / 2, (ay + by) / 2]] as const) { const a = Math.floor(x / F), b = Math.floor(y / F), k = b * B + a; if (a < 0 || b < 0 || a >= B || b >= B || zu[k]) continue; pfad[k] = 1; if (wald[k]) continue; px[k] = klemme(x, a * F + 5, a * F + 11); py[k] = klemme(y, b * F + 6, b * F + 13); }
  const treff: number[] = [], tor = [46 * B + 44, 46 * B + 45].find((k) => !zu[k]); 
  const quellen = tor === undefined ? [] : [tor]; for (const h of s.z.haeuser) quellen.push((h.y + 2) * B + h.x, (h.y + 2) * B + h.x + 1, (h.y + 1) * B + h.x - 1, (h.y + 1) * B + h.x + 2); let nr = 0; // vom Burgtor aus, danach von jeder Tür, die noch keiner erreicht hat
  for (const q0 of quellen) { if (zu[q0] || tief[q0] || nr > 250) continue; nr++; const fach: number[][] = [[q0]]; weit[q0] = 0; tief[q0] = 1; teil[q0] = nr;
    for (let d = 0; d < fach.length; d++) { if (d % 12 === 0) yield; for (const k of fach[d] ?? []) { if (weit[k] !== d) continue; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const q = k + v * B + u; if ((!u && !v) || zu[q] || (u && v && (zu[k + u] || zu[k + v * B]))) continue; const w = d + (pfad[q] ? (u && v ? 6 : 4) : (u && v ? 17 : 12) + ((zufall(q, 5, 73) * 5) | 0)) + (boden[q] === BERG ? 6 : 0) + (wald[q] ? 24 : 0); if (w < weit[q]!) { weit[q] = w; her[q] = k; tief[q] = tief[k]! + 1; teil[q] = nr; (fach[w] ??= []).push(q); } } } } }
  yield; // Wo man sich trifft: vor der Burg, am Markt, am Brunnen und an der Bank, aber nie auf dem Weg, hinter einem Haus oder dicht bei denen, die dort immer stehen
  const orte = new Set<number>(), nimm = (x: number, y: number): void => { const k = y * B + x; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) if (belegt(k + v * B + u) && !nah.has(k + v * B + u)) return; if (tief[k] && !pfad[k] && !wald[k] && !s.hausAuf(x, y + 1) && !s.hausAuf(x, y + 2) && natur[k + B] !== EICHE && natur[k + B] !== TANNE) orte.add(k); };
  for (let y = 50; y < 53; y++) for (let x = 39; x < 52; x++) nimm(x, y); for (const h of s.z.haeuser) if (h.typ === 'markt') for (let v = 2; v < 4; v++) for (let u = -1; u < 3; u++) nimm(h.x + u, h.y + v);
  for (const q of s.z.zier.da) if (q.x >= 0 && ['brunnen', 'bank', 'baum'].includes(q.id)) for (let u = -1; u < 2; u++) nimm(q.x + u, q.y + 1); treff.push(...orte); return { her, tief, pfad, wald, teil, px, py, treff };
}
/** Geht man auf gerader Linie, ohne mit den Füßen an etwas zu stoßen? baum: am Stamm vorbei zählt auch */
export function frei(n: Netz, ax: number, ay: number, bx: number, by: number, baum = false): boolean { const w = baum ? 0 : 4, ok = (k: number): boolean => !!n.tief[k] && (baum || !n.wald[k]); const l = Math.ceil(Math.hypot(bx - ax, by - ay)); for (let i = 0; i <= l; i++) { const x = ax + ((bx - ax) * i) / (l || 1), y = Math.floor((ay + ((by - ay) * i) / (l || 1)) / F) * B; if (!ok(y + Math.floor((x - w) / F)) || !ok(y + Math.floor((x + w) / F))) return false; } return true; }
/** Führt diese Strecke auf einem Baumfeld quer durch den Stamm? */
const stamm = (k: number, ax: number, ay: number, bx: number, by: number): boolean => { const X = (k % B) * F + 8, Y = ((k / B) | 0) * F; for (let i = 0; i <= 16; i++) { const x = ax + ((bx - ax) * i) / 16, y = ay + ((by - ay) * i) / 16; if (Math.abs(x - X) < 3 && y > Y + 10 && y < Y + 16) return true; } return false; };
/** Wo man an diesem Baum vorbeikommt: dahinter oder seitlich, je nachdem, was kürzer ist */
const vorbei = (k: number, ax: number, ay: number, bx: number, by: number): [number, number] => { const X = (k % B) * F, Y = ((k / B) | 0) * F; let g = 1e9, p: [number, number] = [X + 8, Y + 5]; for (const [u, v] of [[8, 5], [1, 13], [15, 13]] as const) { const x = X + u, y = Y + v, w = Math.hypot(x - ax, y - ay) + Math.hypot(bx - x, by - y) + (stamm(k, ax, ay, x, y) || stamm(k, x, y, bx, by) ? 1e3 : 0); if (w < g) { g = w; p = [x, y]; } } return p; };
/** Das erste Baumfeld, durch dessen Stamm diese Strecke führt, sonst -1. Schaut jeden Schritt an, nicht nur Anfang und Ende */
const stammAuf = (n: Netz, ax: number, ay: number, bx: number, by: number): number => { const l = Math.ceil(Math.hypot(bx - ax, by - ay)); for (let i = 0; i <= l; i++) { const x = ax + ((bx - ax) * i) / (l || 1), y = ay + ((by - ay) * i) / (l || 1), k = Math.floor(y / F) * B + Math.floor(x / F); if (n.wald[k] && Math.abs(x - (k % B) * F - 8) < 3 && y - ((k / B) | 0) * F > 10) return k; } return -1; };
/** Um diesen Stamm herum, mit einem Punkt oder zweien: Von einer Seite zur anderen reicht einer nicht immer. Gibt auch zurück, ob es ganz gelungen ist */
function herum(n: Netz, k: number, ax: number, ay: number, bx: number, by: number): [number[], boolean] {
  const X = (k % B) * F, Y = ((k / B) | 0) * F, hinten = [X + 8, Y + 5], links = [X + 1, Y + 13], rechts = [X + 15, Y + 13]; let g = 1e9, best: number[] = hinten;
  for (const p of [hinten, links, rechts, [...links, ...hinten], [...rechts, ...hinten], [...hinten, ...links], [...hinten, ...rechts]]) { let w = 0, x = ax, y = ay; for (let i = 0; i <= p.length; i += 2) { const u = p[i] ?? bx, v = p[i + 1] ?? by; w += Math.hypot(u - x, v - y) + (stammAuf(n, x, y, u, v) >= 0 ? 1e4 : 0) + (frei(n, x, y, u, v, true) ? 0 : 1e3); x = u; y = v; } if (w < g) { g = w; best = p; } }
  return [best, g < 1e4];
}
/** Letzter Blick auf den fertigen Weg: Wo eine Strecke noch einen Stamm streift, geht es außen herum */
function umStaemme(n: Netz, w: number[], x: number, y: number): number[] {
  for (let i = 0, rest = 30; i < w.length; i += 2) { const k = rest > 0 ? stammAuf(n, x, y, w[i]!, w[i + 1]!) : -1; if (k >= 0) { rest--; const [p, gut] = herum(n, k, x, y, w[i]!, w[i + 1]!); w.splice(i, 0, ...p); if (gut) i += p.length; } x = w[i]!; y = w[i + 1]!; } return w;
}
/** Der Weg von Feld zu Feld als Punkte. Man geht rechts, damit sich Entgegenkommende nicht ineinander schieben; abseits der Wege wird abgekürzt */
export function route(n: Netz, von: number, nach: number, x: number, y: number, spur = 2): number[] | null {
  if (!n.tief[von] || !n.tief[nach] || n.teil[von] !== n.teil[nach]) return null; const a = [von], b = [nach]; while (a[a.length - 1] !== b[b.length - 1]) { const p = a[a.length - 1]!, q = b[b.length - 1]!; if (n.tief[p]! >= n.tief[q]!) a.push(n.her[p]!); else b.push(n.her[q]!); }
  b.pop(); const l = a.concat(b.reverse()), aus: number[] = [], X = n.px[nach]!, Y = n.py[nach]!; if (Math.hypot(X - x, Y - y) < 7 * F && l.length > 3 && !l.some((k) => n.pfad[k]) && frei(n, x, y, X, Y)) return [X, Y];
  if (l.length < 2) return [X, Y]; let vx = x, vy = y;
  for (let i = 1; i < l.length; i++) {
    const k = l[i]!; if (i < l.length - 1 && !n.pfad[k]) { let j = Math.min(l.length - 1, i + 6); while (j > i && (l.slice(i, j).some((q) => n.pfad[q]) || !frei(n, vx, vy, n.px[l[j]!]!, n.py[l[j]!]!))) j--; i = j; }
    const q = l[i]!, u = n.px[q]!, v = n.py[q]!, m = l[Math.min(l.length - 1, i + 1)]!, dx = n.px[m]! - vx, dy = n.py[m]! - vy, d = Math.hypot(dx, dy) || 1, A = (q % B) * F, E = ((q / B) | 0) * F;
    if (n.wald[q]) { [vx, vy] = vorbei(q, vx, vy, n.px[m]!, n.py[m]!); aus.push(vx, vy); continue; }
    const r = klemme(u - (dy / d) * spur, A + 4, A + 12), t = klemme(v + (dx / d) * spur, E + 5, E + 14), ja = i < l.length - 1 && frei(n, vx, vy, r, t); vx = ja ? r : u; vy = ja ? t : v; aus.push(vx, vy);
  }
  if (!n.wald[von] && !frei(n, x, y, aus[0]!, aus[1]!, true)) aus.unshift(n.px[von]!, n.py[von]!); return umStaemme(n, aus, x, y); // von der Ecke des Feldes erst in die Mitte
}

// ---------- Die Leute ----------
const MITTAGS = 0.8, WEIT = 44, WINKEL = 12, DURCH = 9; // Anteil, der mittags ausgeht; längster Weg in Feldern; kleinere Flecken sind nur ein Winkel; so weit darf das Haus mit dem Ausgang weg sein
export class Alltag {
  leute: Figur[] = []; /** Wer gerade zu sehen ist */ sichtbar: Figur[] = []; netz: Netz | null = null; private s!: Spiel; private bau: Generator<void, Netz> | null = null; private nr = -1; private vergeben = new Map<number, Figur>(); private besetzt = ''; private L!: Lage; private zeiger = 0; private std: Stunde = 'arbeit';
  /** Höchstens eine Blase zugleich */ blase: { f: Figur; was: string; bis: number } | null = null; private blaseAb = 3; t = 0; /** Späne und Tropfen von der Arbeit, holt sich das Bild ab */ splitter: [number, number, string[]][] = [];
  /** Ein Hut fliegt davon */ hut: { f: Figur; ax: number; ay: number; x: number; y: number; zx: number; zy: number; t: number } | null = null; private hutAb = 45;
  /** Wer angetippt wurde, sagt kurz etwas */ spruch: { o: { x: number; y: number }; name: string; satz: string; ab: number } | null = null;
  vergiss(): void { this.leute = []; this.sichtbar = []; this.netz = this.bau = null; this.nr = -1; this.vergeben.clear(); this.besetzt = ''; this.blase = this.hut = this.spruch = null; }

  /** Je Haus so viele wie immer, im großen Dorf nur aus jedem zweiten, im ganz großen aus jedem dritten. Wer jemand ist, folgt fest aus Haus und Saat */
  private besetze(): void {
    const z = this.s.z, zahl = z.haeuser.length, k = zahl + '.' + z.nr + '.' + z.saat; if (k === this.besetzt) return; this.besetzt = k; const da = new Map<number, Figur[]>(); for (const f of this.leute) { const l = da.get(f.haus.id); if (l) l.push(f); else da.set(f.haus.id, [f]); }
    const alle: Figur[] = [], neu: Figur[] = []; for (const h of z.haeuser) {
      const n = h.typ === 'steinkreis' ? 0 : zahl > 90 ? +(h.id % 3 === 0) : zahl > 40 ? h.id % 2 : zahl > 24 || h.typ === 'haus' ? 1 : 2, l = da.get(h.id) ?? []; for (const f of l) f.haus = h;
      while (l.length < n) { const q = zufall(h.id, l.length, z.saat % 9973), r = zufall(h.id, l.length + 7, z.saat % 9973), art: Art = h.typ === 'haus' && r < 0.34 ? 'kind' : h.typ === 'haus' && r > 0.76 ? 'alt' : q < 0.5 ? 'frau' : 'mann', f: Figur = { x: (h.x + 1) * F, y: (h.y + 2) * F + 4, haus: h, art, n: Math.floor(q * 9973), hut: BERUFE[h.typ][(r * BERUFE[h.typ].length) | 0]!, form: h.id % 4, ort: 'drin', wohin: 'heim', weg: [], i: 0, ruhe: r * 9, platz: -1, was: null, ding: '', ph: q * 9, links: false, da: 0, eil: false, mit: null, redet: 0, wache: false, hutlos: false, hund: null, regen: false, laterne: false }; l.push(f); neu.push(f); }
      for (const f of l.splice(n)) this.raeume(f); alle.push(...l);
    }
    this.leute = alle; const gross = alle.filter((f) => f.art === 'mann' || f.art === 'frau').sort((a, b) => rang(a) - rang(b)), w = zahl < 3 ? 0 : Math.min(3, 1 + Math.floor(zahl / 45)); alle.forEach((f) => { f.wache = gross.indexOf(f) >= 0 && gross.indexOf(f) < w; }); // die Nachtwache kommt aus der Kaserne, sonst aus der Nähe der Burg
    const hunde = alle.filter((f) => f.hund).length; if (!hunde && zahl > 4) { const f = gross.find((q) => !q.wache && q.n % 3 === 0) ?? alle.find((q) => q.art === 'kind'); if (f) f.hund = { x: f.x, y: f.y, spur: [], ph: 0, links: false, farbe: f.n % 3, sitzt: true }; }
    if (this.netz && neu.length === alle.length) this.verteile();
  }
  /** Beim ersten Bild sind alle schon mitten in ihrem Tag */
  private verteile(): void { for (const f of this.leute) { if (zufall(f.n, 3, 9) < 0.3) continue; f.ruhe = 0; this.entscheide(f); if (f.ort !== 'weg') continue; f.da = 1; const j = Math.floor(zufall(f.n, 4, 9) * (f.weg.length / 2)); if (j) { f.x = f.weg[j * 2 - 2]!; f.y = f.weg[j * 2 - 1]!; f.i = j * 2; } if (f.hund) { f.hund.x = f.x; f.hund.y = f.y; f.hund.spur.length = 0; } } }
  private raeume(f: Figur): void { if (f.platz >= 0 && this.vergeben.get(f.platz) === f) this.vergeben.delete(f.platz); f.platz = -1; if (f.mit) { f.mit.mit = null; f.mit = null; } if (this.blase?.f === f) this.blase = null; if (this.hut?.f === f) { this.hut = null; f.hutlos = false; } }
  private feld(f: Figur): number { return Math.floor(f.y / F) * B + Math.floor(f.x / F); }
  /** Das Feld vor der Tür. Ist dort kein Platz, geht es seitlich hinaus */
  private tuer(h: Haus): number { return this.eigeneTuer(this.durch(h)); }
  /** Ist ein Haus ringsum eingebaut oder führt seine Tür nur in einen Winkel, gehen die Leute durch das nächste Haus, das einen richtigen Ausgang hat */
  private durch(h: Haus): Haus {
    if (this.ausNetz !== this.netz) { this.ausNetz = this.netz; this.aus.clear(); this.gross.clear(); for (const t of this.netz!.teil) if (t) this.gross.set(t, (this.gross.get(t) ?? 0) + 1); } const da = this.aus.get(h.id); if (da) return da;
    const gut = (q: Haus): boolean => { const k = this.eigeneTuer(q); return k >= 0 && this.gross.get(this.netz!.teil[k]!)! >= WINKEL; }; let best = h, g = DURCH; if (!gut(h)) for (const q of this.s.z.haeuser) { const w = Math.hypot(q.x - h.x, q.y - h.y); if (q !== h && w < g && gut(q)) { g = w; best = q; } } this.aus.set(h.id, best); return best;
  }
  private aus = new Map<number, Haus>(); private gross = new Map<number, number>(); private ausNetz: Netz | null = null;
  private eigeneTuer(h: Haus): number { const n = this.netz!; let z = -1; for (const k of [(h.y + 2) * B + h.x, (h.y + 2) * B + h.x + 1, (h.y + 1) * B + h.x - 1, (h.y + 1) * B + h.x + 2]) if (n.tief[k]) { if (!n.wald[k]) return k; if (z < 0) z = k; } return z; }

  // ---------- Entscheidungen ----------
  /** Schickt jemanden los; false, wenn es dorthin keinen brauchbaren Weg gibt */
  private geh(f: Figur, k: number, wohin: Wohin, ding = '', was: Ware | null = null, eil = false): boolean {
    const n = this.netz!; if (f.ort === 'drin' && f.da < 0.05) { [f.x, f.y] = this.schwelle(f.haus); if (f.hund) { f.hund.x = f.x; f.hund.y = f.y; f.hund.spur.length = 0; } } let von = f.ort === 'drin' ? this.tuer(f.haus) : this.feld(f); if (von < 0 || k < 0) return false; if (!n.tief[von]) { const q = [1, -1, B, -B, B + 1, B - 1, 1 - B, -1 - B].find((d) => n.tief[von + d]); if (!q) return false; von += q; }
    const w = route(n, von, k, f.x, f.y, 1.5 + (f.n % 3) * 0.7); if (!w || (wohin !== 'heim' && w.length > WEIT * 2)) return false; if (wohin === 'heim') { if (n.wald[k]) w.length -= 2; w.push(...this.schwelle(f.haus)); umStaemme(n, w, f.x, f.y); } this.raeume(f); if (wohin !== 'heim' && wohin !== 'runde' && wohin !== 'hut') { this.vergeben.set(k, f); f.platz = k; }
    f.weg = w; f.i = 0; f.wohin = wohin; f.ort = 'weg'; f.ding = ding; f.was = was; f.eil = eil && !opt.ruhig; return true;
  }
  private heim(f: Figur, eil = false): void { if (f.ort === 'drin' || (f.ort === 'weg' && f.wohin === 'heim')) { f.eil = f.eil || (eil && !opt.ruhig); return; } const d = f.haus.typ, was = f.wohin === 'arbeit' && DEF[d].lage && DEF[d].raus ? (Object.keys(DEF[d].raus!)[0] as Ware) : f.wohin === 'gang' && DEF[d].rein ? (Object.keys(DEF[d].rein!)[0] as Ware) : null; if (!this.geh(f, this.tuer(f.haus), 'heim', was ? '' : f.ding, was, eil)) this.verschwinde(f); }
  private verschwinde(f: Figur): void { this.raeume(f); f.ort = 'drin'; f.da = 0; f.ruhe = 3; [f.x, f.y] = this.schwelle(f.haus); f.weg.length = 0; f.was = null; f.ding = ''; }
  private schwelle(h0: Haus): [number, number] { const h = this.netz ? this.durch(h0) : h0, k = this.netz ? this.eigeneTuer(h) : -1, a = k % B, w = k >= 0 && this.netz!.wald[k] ? 1 : 5; return k >= 0 && a < h.x ? [h.x * F - w, (h.y + 2) * F - 3] : k >= 0 && a > h.x + 1 ? [(h.x + 2) * F + w, (h.y + 2) * F - 3] : [(h.x + 1) * F + (k >= 0 && !this.netz!.tief[k + 1] && a === h.x ? -5 : k >= 0 && a > h.x ? 5 : 0), (h.y + 2) * F + 4]; }
  private leer(k: number): boolean { const n = this.netz!; return !!n.tief[k] && !n.wald[k] && !this.vergeben.has(k); }
  /** Zu zweit ist es ein Schwatz, zu fünft ein Gedränge */
  private voll(k: number): boolean { let n = 0; for (let v = -2; v < 3; v++) for (let u = -3; u < 4; u++) if (this.vergeben.has(k + v * B + u)) { n++; if (v && Math.abs(v) < 2 && Math.abs(u) < 2) return true; } return n > 1; }
  /** Ein Platz zum Beisammenstehen, am liebsten neben jemandem */
  private treffpunkt(f: Figur): number { const l = this.netz!.treff, teil = this.netz!.teil[f.ort === 'drin' ? this.tuer(f.haus) : this.feld(f)]; let best = -1, g = 1e9; for (let v = 0; v < 14 && l.length; v++) { const k = l[(Math.random() * l.length) | 0]!; if (!this.leer(k) || this.netz!.teil[k] !== teil || this.voll(k)) continue; const nb = this.vergeben.get(k - 1) ?? this.vergeben.get(k + 1), w = Math.hypot((k % B) * F - f.x, ((k / B) | 0) * F - f.y) / F + (nb && !nb.mit && nb.wohin === 'treff' ? -9 : nb ? 6 : 0) + Math.random() * 4; if (w < g) { g = w; best = k; } } return best; }
  /** Ein freies Feld im Umkreis; passt prüft, ob es dort etwas zu tun gibt */
  private nahe(x: number, y: number, r: number, passt: (k: number) => boolean, v = 26): number { for (; v > 0; v--) { const a = Math.floor(x + (Math.random() * 2 - 1) * r), b = Math.floor(y + (Math.random() * 2 - 1) * r); if (a < 1 || b < 1 || a >= B - 1 || b >= B - 1) continue; const k = b * B + a; if (this.leer(k) && !this.netz!.pfad[k] && passt(k)) return k; } return -1; }
  /** Gibt es neben diesem Feld, was dieses Haus braucht? Gibt zurück, auf welcher Seite: -1 links, 1 rechts, 0 nichts */
  seite(k: number, lage: string | null | undefined): number { const { natur, boden } = this.s.karte, ja = (q: number): boolean => { const n = natur[q]!; return lage === 'wald' ? (n === EICHE || n === TANNE) && !this.s.leerBis(q % B, (q / B) | 0) : lage === 'fels' ? n === FELS : lage === 'ader' ? n === ADER : lage === 'wasser' ? boden[q]! <= FLACH : lage === 'sand' ? boden[q] === SAND : boden[q] === GRAS && !natur[k]; }; return ja(k + 1) ? 1 : ja(k - 1) ? -1 : 0; }
  private entscheide(f: Figur): void {
    const h = f.haus, d = DEF[h.typ], L = this.L, tor = this.std, werkzeug = WERKZEUG[h.typ] ?? '', stein = 2 + Math.random() * 3; f.ruhe = stein; if (L.angst || this.tuer(h) < 0) return;
    if (tor === 'nacht' || (f.wache && tor === 'abend')) { if (!f.wache) return; const l = this.s.z.haeuser; for (let v = 0; v < 8; v++) { const q = l[(Math.random() * l.length) | 0]!, k = this.tuer(q); if (k >= 0 && Math.hypot(q.x - 45, q.y - 45) < 16 && this.geh(f, k, 'runde', 'speer')) return; } return; }
    if (tor === 'abend' || (L.nass > 0.4 && !(f.n % 5 === 0 && d.lage && f.art !== 'kind'))) return; if (L.winter && Math.random() < 0.4) { f.ruhe += 6; return; }
    if (tor === 'mittag' && f.n % 10 < MITTAGS * 10) { if (this.geh(f, this.treffpunkt(f), 'treff', f.art === 'frau' ? 'korb' : f.art === 'alt' ? 'krueckstock' : '')) return; }
    if (f.art === 'kind') { const k = this.nahe(f.x / F, f.y / F, 7, (q) => !this.s.hausAuf(q % B, ((q / B) | 0) + 1)); this.geh(f, k, 'spiel', f.n % 2 ? (L.winter ? 'schlitten' : 'reifen') : '', null, true); return; }
    if (f.art === 'alt') { this.geh(f, Math.random() < 0.5 ? this.treffpunkt(f) : this.nahe(f.x / F, f.y / F + 1, 4, (q) => !this.s.hausAuf(q % B, ((q / B) | 0) + 1)), 'treff', 'krueckstock'); return; }
    if (d.lage) { const a = this.durch(h), k = this.nahe(a.x + 1, a.y + 1, 6, (q) => this.seite(q, d.lage) !== 0 && !this.s.hausAuf(q % B, ((q / B) | 0) + 1), 60); if (this.geh(f, k, 'arbeit', werkzeug)) return; }
    if (h.typ === 'kaserne') { const k = this.nahe(f.x / F, f.y / F, 10, () => true); if (this.geh(f, k, 'gang', 'speer')) return; }
    if (d.raus && Math.random() < 0.7) { if (this.geh(f, this.treffpunkt(f), 'gang', '', Object.keys(d.raus)[0] as Ware)) return; }
    // Besuch bei den Nachbarn, Träger bringen dabei etwas mit
    const l = this.s.z.haeuser; for (let v = 0; v < 6; v++) { const q = l[(Math.random() * l.length) | 0]!; if (q === h || Math.hypot(q.x - h.x, q.y - h.y) > 11) continue; let k = this.nahe(q.x + 1, q.y + 3, 2, (u) => !this.s.hausAuf(u % B, ((u / B) | 0) + 1), 8); if (k < 0) k = this.tuer(q); if (k < 0 || !this.leer(k)) continue; const w = Object.keys(DEF[q.typ].raus ?? {})[0] as Ware | undefined; if (this.geh(f, k, 'gang', h.typ === 'traeger' ? '' : f.art === 'frau' ? (f.n % 4 < 2 ? 'korb' : 'eimer') : '', h.typ === 'traeger' ? w ?? null : null)) return; }
  }
  /** Angekommen */
  private ankunft(f: Figur): void {
    if (f.wohin === 'heim') { f.ort = 'drin'; f.was = null; f.ding = ''; f.eil = false; f.ruhe = f.art === 'alt' ? 8 + Math.random() * 10 : f.art === 'kind' ? 4 + Math.random() * 9 : 3 + Math.random() * 7; return; }
    if (f.wohin === 'hut') { this.hut = null; f.hutlos = false; this.sprich(f, 'herz'); this.geh(f, this.tuer(f.haus), 'heim'); return; }
    f.ort = 'dort'; f.eil = false; f.ruhe = { arbeit: 7 + Math.random() * 7, treff: 8 + Math.random() * 9, spiel: 1.5 + Math.random() * 2.5, gang: 2.5 + Math.random() * 3, staunen: 5 + Math.random() * 3, runde: 3 + Math.random() * 3 }[f.wohin as Exclude<Wohin, 'heim' | 'hut'>];
    if (f.wohin === 'arbeit') { f.links = this.seite(f.platz, DEF[f.haus.typ].lage) < 0; return; } if (f.wohin === 'gang') f.was = null;
    if (f.wohin === 'treff') { const q = this.vergeben.get(f.platz - 1), r = this.vergeben.get(f.platz + 1), m = q?.ort === 'dort' && !q.mit && q.wohin === 'treff' ? q : r?.ort === 'dort' && !r.mit && r.wohin === 'treff' ? r : null; f.links = Math.random() < 0.5; if (m) { f.mit = m; m.mit = f; f.links = m.x < f.x; m.links = !f.links; m.ruhe = f.ruhe = Math.max(8, m.ruhe); } }
    if (f.wohin === 'staunen' && this.neubau) f.links = (this.neubau.x + 1) * F < f.x;
  }
  /** Fertig mit dem, was man dort tat */
  private weiter(f: Figur): void { if (f.wohin === 'runde' && (this.std === 'nacht' || this.std === 'abend') && !this.L.angst) { this.entscheide(f); if (f.ort === 'weg') return; } if (f.wohin === 'spiel' && Math.random() < 0.6 && this.std !== 'abend') { this.entscheide(f); if (f.ort === 'weg') return; } if (this.std === 'mittag' && f.wohin !== 'treff' && f.n % 10 < MITTAGS * 10 && this.geh(f, this.treffpunkt(f), 'treff', f.ding)) return; this.heim(f); }
  private neubau: Haus | null = null;
  /** Ein neues Haus: Wer in der Nähe ist, geht hin und staunt. Wer genau dort stand, ist schon drinnen */
  gebaut(h: Haus): void {
    for (const f of this.leute) if (f.x > h.x * F - 4 && f.x < (h.x + 2) * F + 4 && f.y > h.y * F && f.y < (h.y + 2) * F + 2) this.verschwinde(f); this.staunt = { h, ab: this.t + 1 };
  }
  private staunt: { h: Haus; ab: number } | null = null;
  private staune(h: Haus): void { this.neubau = h; const l = this.leute.filter((f) => f.ort !== 'drin' && !f.eil && !f.wache && f.wohin !== 'hut' && f.haus !== h).map((f) => [Math.hypot(f.x - (h.x + 1) * F, f.y - (h.y + 2) * F), f] as const).filter(([w]) => w < 14 * F).sort((a, b) => a[0] - b[0]); let n = 0; for (const [, f] of l) { if (n >= 3) break; const k = [B * 3 - 1, B * 3 + 2, B * 3, B * 3 + 1, B * 2 - 1, B * 2 + 2].map((d) => h.y * B + h.x + d).find((q) => this.leer(q) && !this.netz!.pfad[q] && !this.s.hausAuf(q % B, ((q / B) | 0) + 1)); if (k === undefined) return; if (this.geh(f, k, 'staunen', f.ding)) n++; } }
  sprich(f: Figur, was: string, lang = 1.7): void { this.blase = { f, was, bis: this.t + lang }; }

  // ---------- Zeitlauf ----------
  schritt(s: Spiel, dt: number, glieder: readonly Glied[], belegt: (k: number) => boolean, stand: number, L: Lage): void {
    if (s !== this.s) { this.vergiss(); this.s = s; } this.t += dt; this.L = L; const uhr = tagzeit(s.z.zeit);
    if (stand !== this.nr) { this.nr = stand; this.bau = gehnetz(s, glieder, belegt); } if (this.bau) { const erst = !this.netz, bis = performance.now() + 0.8; do { const r = this.bau.next(); if (r.done) { this.bau = null; this.netz = r.value; this.richte(); if (erst) { this.std = this.stundeJetzt(uhr); this.besetzt = ''; this.leute = []; } break; } } while (performance.now() < bis); }
    if (!this.netz) return; this.std = this.stundeJetzt(uhr); this.besetze(); if (this.staunt && this.t > this.staunt.ab && !this.bau) { const h = this.staunt.h; this.staunt = null; if (s.z.haeuser.includes(h) && !L.angst && this.std !== 'nacht') this.staune(h); }
    const v = dt * (s.z.zeit < s.z.segenBis ? 2 : 1), schirm = this.leute.length; this.zeiger = (this.zeiger + 1) % 24; this.sichtbar.length = 0;
    for (let i = 0; i < schirm; i++) {
      const f = this.leute[i]!; if (i % 24 === this.zeiger) this.pruefe(f, i); f.da = klemme(f.da + (f.ort === 'drin' ? -dt : dt) * 4, 0, 1);
      if (f.ort === 'weg') this.laufe(f, v, dt); else if ((f.ruhe -= dt) <= 0) { if (f.ort === 'drin') this.entscheide(f); else this.weiter(f); }
      if (f.hund) this.folge(f.hund, f, dt); if (f.da > 0.02) this.sichtbar.push(f);
    }
    this.regle(dt);
  }
  /** Ohne Nacht auf der Karte geht auch niemand schlafen */
  private stundeJetzt(uhr: number): Stunde { const u = stunde(uhr); return u === 'nacht' && this.L.finster < 0.05 ? 'nachmittag' : u; }
  /** Nach einer Änderung im Dorf: Führt der Weg noch durch? */
  private richte(): void { const n = this.netz!; for (const f of this.leute) { if (f.ort === 'drin') continue; if (!n.tief[this.feld(f)]) { this.verschwinde(f); continue; } if (f.ort !== 'weg') continue; let ax = f.x, ay = f.y; for (let i = f.i; i < f.weg.length; i += 2) { const x = f.weg[i]!, y = f.weg[i + 1]!; if (!frei(n, ax, ay, x, y, true)) { const heim = f.wohin === 'heim'; f.wohin = 'gang'; if (heim) { if (!this.geh(f, this.tuer(f.haus), 'heim', f.ding, f.was)) this.verschwinde(f); } else this.heim(f); break; } ax = x; ay = y; } } if (this.hut) { this.hut.f.hutlos = false; this.hut = null; } }
  /** Schaut reihum bei jedem nach, ein paarmal je Sekunde: Ist es Zeit heimzugehen? Kommt jemand entgegen? */
  private pruefe(f: Figur, i: number): void {
    const L = this.L, S = this.std; f.regen = L.nass > 0.3 && f.ort !== 'drin'; f.laterne = L.finster > 0.45 && f.art !== 'kind' && (f.wache || f.n % 2 === 0); if (f.ort === 'drin') return; const hart = f.n % 5 === 0 && f.wohin === 'arbeit';
    if (L.angst || (L.nass > 0.4 && !hart)) { const eilt = L.angst || !mitSchirm(f); if (f.wohin !== 'heim') this.heim(f, eilt); else if (!opt.ruhig && eilt) f.eil = true; return; }
    if (!f.wache && f.wohin !== 'heim' && (S === 'nacht' || (S === 'abend' && zufall(f.n, 8, 1) * 13 < tagzeit(this.s.z.zeit) - 73))) { this.heim(f); return; }
    if (f.ort !== 'weg' || f.eil || f.redet !== 0 || f.wohin === 'hut' || f.art === 'kind') return;
    for (let j = 0; j < this.leute.length; j++) { const q = this.leute[j]!; if (j === i || q.ort !== 'weg' || q.eil || q.art === 'kind' || q.redet !== 0 || q.wohin === 'hut' || Math.abs(q.y - f.y) > 6) continue; const a = Math.abs(q.x - f.x); if (a < 11 || a > 19) continue;
      if (this.leute.some((u) => u.redet > 0) || zufall(f.n + q.n, Math.floor(this.t / 9), 5) > 0.45) continue; f.redet = q.redet = 4 + Math.random() * 3; f.links = q.x < f.x; q.links = !f.links; this.sprich(Math.random() < 0.5 ? f : q, this.thema()); return; } // ein Schwatz am Wegrand, immer nur einer im Dorf
  }
  private thema(): string { const L = this.L, l = [L.nass > 0.3 ? 'tropfen' : L.winter ? 'flocke' : 'sonne', 'punkte', 'note', 'brot', 'huhn', 'herz']; return l[(Math.random() * l.length) | 0]!; }
  private laufe(f: Figur, v: number, dt: number): void {
    if (f.redet > 0) { f.redet -= dt; if (f.redet <= 0) f.redet = -8; return; } if (f.redet < 0) f.redet = Math.min(0, f.redet + dt); let r = v * (f.art === 'alt' ? 11 : f.wohin === 'runde' ? 13 : f.art === 'kind' && f.eil ? 17 : 18 + (f.n % 5)) * (f.eil ? 1.75 : 1);
    while (r > 0 && f.i < f.weg.length) { const x = f.weg[f.i]!, y = f.weg[f.i + 1]!, dx = x - f.x, dy = y - f.y, l = Math.hypot(dx, dy); if (Math.abs(dx) > 0.6) f.links = dx < 0; if (l <= r) { f.x = x; f.y = y; f.i += 2; r -= l; } else { f.x += (dx / l) * r; f.y += (dy / l) * r; r = 0; } }
    f.ph += dt * (f.eil ? 11 : f.art === 'alt' ? 4.5 : 7); if (f.i >= f.weg.length) this.ankunft(f);
  }
  /** Der Hund läuft genau der Spur seines Menschen nach, also auch nirgends hindurch */
  private folge(h: Hund, f: Figur, dt: number): void {
    const s = h.spur, n = s.length; if (!n || Math.hypot(s[n - 2]! - f.x, s[n - 1]! - f.y) > 3) s.push(f.x, f.y); if (f.ort === 'drin' && f.da < 0.05) { h.x = f.x; h.y = f.y; s.length = 0; return; }
    let r = dt * (f.eil ? 48 : 30); h.sitzt = s.length <= 12; if (h.sitzt) return; while (r > 0 && s.length > 12) { const dx = s[0]! - h.x, dy = s[1]! - h.y, l = Math.hypot(dx, dy); if (Math.abs(dx) > 0.6) h.links = dx < 0; if (l <= r) { h.x = s.shift()!; h.y = s.shift()!; r -= l; } else { h.x += (dx / l) * r; h.y += (dy / l) * r; r = 0; } } h.ph += dt * 9;
  }
  /** Blasen, der Hut im Wind und Späne von der Arbeit */
  private regle(dt: number): void {
    const L = this.L, nah = (f: Figur): boolean => f.x > L.x0 + 20 && f.x < L.x0 + L.lb - 20 && f.y > L.y0 + 30 && f.y < L.y0 + L.lh - 10;
    if (this.blase && this.t > this.blase.bis) { this.blase = null; this.blaseAb = 1.5 + Math.random() * 3; } if (!this.blase && (this.blaseAb -= dt) < 0) { this.blaseAb = 1; const l = this.sichtbar.filter((f) => nah(f) && ((f.ort === 'dort' && (f.mit || f.wohin === 'staunen')) || (f.redet > 0 && !f.hutlos))), f = l[(Math.random() * l.length) | 0]; if (f) this.sprich(f, f.wohin === 'staunen' ? ['ruf', 'herz', 'stern'][(Math.random() * 3) | 0]! : this.thema()); }
    for (const f of this.sichtbar) if (f.ort === 'dort' && f.wohin === 'arbeit' && !opt.ruhig) { const p = (this.t * 0.75 + f.ph) % 1, lage = DEF[f.haus.typ].lage; if (p >= 0.5 && p - dt * 0.75 < 0.5 && lage !== 'wasser' && nah(f)) this.splitter.push([f.x + (f.links ? -11 : 11), f.y - 4, lage === 'wald' ? ['#c98d52', '#eec98a'] : lage === 'wiese' ? ['#ffd95c', '#8ad45a'] : ['#dcd8cc', '#8f8790']]); }
    const h = this.hut; if (h) { h.t += dt; if (h.t < 1.5) { const a = h.t / 1.5; h.x = h.ax + (h.zx - h.ax) * a; h.y = h.ay + (h.zy - h.ay) * a; } else { h.x = h.zx; h.y = h.zy; } if (h.t > 25 || h.f.wohin !== 'hut') { h.f.hutlos = false; this.hut = null; } return; }
    if (opt.ruhig || L.nass > 0.2 || L.angst || this.std === 'nacht' || (this.hutAb -= dt * (L.wind > 9 ? 2 : 0.6)) > 0) return; this.hutAb = 1; const n = this.netz!, l = this.sichtbar.filter((f) => f.ort === 'weg' && f.redet <= 0 && !f.eil && f.wohin === 'heim' && !f.was && f.i < f.weg.length - 4 && (f.art === 'mann' || f.art === 'frau') && nah(f)), f = l[(Math.random() * l.length) | 0]; if (!f) return; const a = Math.floor(f.x / F), b = Math.floor(f.y / F); // der Wind weht nach rechts
    for (let v = 0; v < 10; v++) { const k = (b + ((Math.random() * 3) | 0) - 1) * B + a + 3 + ((Math.random() * 3) | 0); if (!this.leer(k) || !frei(n, f.x, f.y, n.px[k]!, n.py[k]!)) continue; if (!this.geh(f, k, 'hut', '', null, true)) continue; f.weg = [n.px[k]! - 3, n.py[k]!]; f.i = 0; f.hutlos = true; f.redet = 1; this.hut = { f, ax: f.x, ay: f.y, x: f.x, y: f.y, zx: n.px[k]! + 5, zy: n.py[k]!, t: 0 }; this.sprich(f, 'ruf', 1.2); this.hutAb = 70 + Math.random() * 60; return; }
  }
  /** Wer steht unter diesem Punkt? */
  bei(x: number, y: number): Figur | undefined { return this.sichtbar.find((f) => f.da > 0.5 && Math.abs(f.x - x) < 8 && y < f.y + 3 && y > f.y - 18); }
}
const rang = (f: Figur): number => (f.haus.typ === 'kaserne' ? 0 : 100) + Math.hypot(f.haus.x - 45, f.haus.y - 45);
