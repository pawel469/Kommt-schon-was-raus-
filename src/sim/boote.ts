// Fischerboote: Vom Bootshaus zum Ufer, hinaus zu den Fischgründen und mit vollem Netz zurück.
import { FLACH } from './karte.ts';
import { W, def } from './daten.ts';
import { dorfDauer } from './dorf.ts';
import { dauerFuer } from './staemme.ts';
import type { Einheit, Gebaeude } from './typen.ts';
import type { Welt } from './welt.ts';
import { bewege, brichAb } from './wirtschaft.ts';

type Fahrt = Extract<Einheit['tun'], { a: 'rudern' }>;
const NETZ = 4, UFER = 7, WEITE = 18, RUDER = 0.14;
const NACHBARN = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;

/** Wasserfeld direkt neben einem Uferfeld, sonst -1 */
export function nassNeben(w: Welt, k: number): number {
  const x = k % w.b, y = (k / w.b) | 0;
  for (const [dx, dy] of NACHBARN) if (w.drin(x + dx, y + dy) && w.boden[w.i(x + dx, y + dy)]! <= FLACH) return w.i(x + dx, y + dy);
  return -1;
}
/** Nächster Platz am Ufer, an dem das Boot liegen kann; -1 = zu weit vom Wasser */
export function liegeplatz(w: Welt, tx: number, ty: number): number {
  let best = -1, bd = UFER + 0.5;
  for (let y = ty - UFER; y <= ty + UFER; y++) for (let x = tx - UFER; x <= tx + UFER; x++) {
    if (!w.drin(x, y)) continue;
    const k = w.i(x, y), d = Math.hypot(x - tx, y - ty);
    if (d < bd && w.boden[k]! > FLACH && w.begehbar(k) && nassNeben(w, k) >= 0 && w.wege.verbunden(w.i(tx, ty), k)) { bd = d; best = k; }
  }
  return best;
}
/** Sucht übers Wasser; ziel = -1 sucht den besten Fischgrund. Weg rückwärts wie bei den Fußwegen */
function wasserweg(w: Welt, von: number, ziel: number): { ziel: number; weg: number[] } | null {
  const vor = new Map<number, number>([[von, -1]]), tiefe = new Map<number, number>([[von, 0]]), l = [von];
  let best = -1, bw = 0;
  for (let i = 0; i < l.length; i++) {
    const k = l[i]!, t = tiefe.get(k)!, x = k % w.b, y = (k / w.b) | 0;
    if (k === ziel) { best = k; break; }
    if (ziel < 0) { const wert = w.belegt[k] ? 0 : fischeUm(w, k) - Math.abs(t - 6) * 0.35; if (wert > bw) { bw = wert; best = k; } }
    if (t >= (ziel < 0 ? WEITE : WEITE * 2)) continue;
    for (const [dx, dy] of NACHBARN) {
      if (!w.drin(x + dx, y + dy)) continue;
      const q = w.i(x + dx, y + dy);
      if (w.boden[q]! <= FLACH && !vor.has(q)) { vor.set(q, k); tiefe.set(q, t + 1); l.push(q); }
    }
  }
  if (best < 0) return null;
  const weg: number[] = [];
  for (let k = best; k !== von; k = vor.get(k)!) weg.push(k);
  return { ziel: best, weg };
}
/** Was das Netz rund um ein Feld holen darf; ein Fisch je Feld bleibt immer, damit der Bestand nachwächst */
function fischeUm(w: Welt, k: number): number {
  let n = 0;
  const x = k % w.b, y = (k / w.b) | 0;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (w.drin(x + dx, y + dy)) n += Math.max(0, w.fisch[w.i(x + dx, y + dy)]! - 1);
  return n;
}

export function taktBootshaus(w: Welt, g: Gebaeude): void {
  const u = w.einheiten.get(g.arbeiter);
  if (!u) { g.arbeiter = 0; g.meldung = 'Wartet auf Arbeiter'; g.auslastung *= 0.998; return; }
  g.auslastung += ((u.tun?.a === 'rudern' ? 1 : 0) - g.auslastung) * 0.002;
  if (g.steg === undefined && (w.takt + g.id) % 20 === 0) { const k = liegeplatz(w, g.tx, g.ty); if (k >= 0) g.steg = k; }
  if (u.innen !== g.id) return;
  if (g.rast > 0) { g.rast--; return; }
  g.rast = 20;
  if (g.pause) { g.meldung = 'Pausiert'; return; }
  if (w.eis) { g.meldung = 'Winterruhe: Das Boot liegt fest'; return; }
  if (g.aus[W.fisch]! >= 8) { g.meldung = 'Lager voll'; return; }
  const land = liegeplatz(w, g.tx, g.ty);
  if (land < 0) { g.meldung = 'Kein freies Ufer in der Nähe'; g.rast = 60; return; }
  g.steg = land;
  const z = wasserweg(w, nassNeben(w, land), -1);
  if (!z) { g.meldung = 'Keine Fische'; g.rast = 80; return; }
  g.meldung = '';
  u.innen = 0; u.x = u.zx = g.tx; u.y = u.zy = g.ty; u.t = 0;
  w.belegt[z.ziel] = 1;
  u.tun = { a: 'rudern', ziel: z.ziel, land, s: 0, z: 0, n: 0 };
}

/** Ein Schritt übers Wasser; true = angekommen */
function gleite(w: Welt, u: Einheit): boolean {
  if (u.t === 0) {
    const k = u.weg.pop();
    if (k === undefined) return true;
    u.zx = k % w.b; u.zy = (k / w.b) | 0;
  }
  u.t += RUDER;
  if (u.t < 1) return false;
  u.x = u.zx; u.y = u.zy; u.t = 0;
  return u.weg.length === 0;
}

export function rudere(w: Welt, u: Einheit, t: Fahrt): void {
  const g = w.gebaeude.get(u.heim);
  if (!g) { brichAb(w, u); return; }
  const lx = t.land % w.b, ly = (t.land / w.b) | 0;
  if (t.s === 0) {
    if (!bewege(w, u)) return;
    if (u.x !== lx || u.y !== ly) { if (!w.geheZu(u, lx, ly)) { w.belegt[t.ziel] = 0; t.s = 4; } return; }
    const start = nassNeben(w, t.land), z = wasserweg(w, start, t.ziel);
    if (!z || w.eis) { w.belegt[t.ziel] = 0; t.s = 4; return; }
    u.weg = [...z.weg, start]; t.s = 1;
    return;
  }
  if (t.s === 1) { if (gleite(w, u)) { t.s = 2; t.z = dorfDauer(w, g, dauerFuer(w.voelker[u.v]!, 'fischer', def(g.typ).dauer!)); } return; }
  if (t.s === 2) {
    if (t.z % 25 === 0) w.melde({ t: 'arbeit', x: u.x, y: u.y, v: u.v });
    if (--t.z > 0) return;
    w.belegt[t.ziel] = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!w.drin(u.x + dx, u.y + dy)) continue;
      const k = w.i(u.x + dx, u.y + dy);
      while (t.n < NETZ && w.fisch[k]! > 1) { w.fisch[k]!--; t.n++; }
    }
    if (t.n) u.traegt = W.fisch;
    const z = wasserweg(w, w.i(u.x, u.y), nassNeben(w, t.land));
    u.weg = z ? [t.land, ...z.weg] : [t.land]; t.s = 3;
    return;
  }
  if (t.s === 3) { if (gleite(w, u)) t.s = 4; return; }
  if (!bewege(w, u)) return;
  if (u.x !== g.tx || u.y !== g.ty) { if (!w.geheZu(u, g.tx, g.ty)) { brichAb(w, u); u.heim = 0; g.arbeiter = 0; } return; }
  g.aus[W.fisch]! += t.n; w.voelker[g.v]!.erzeugt[W.fisch]! += t.n;
  u.traegt = -1; u.innen = g.id; u.tun = null; g.rast = 14;
}
