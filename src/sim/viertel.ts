// Wohnviertel: Der Spieler malt eine Fläche, die Siedler bauen dort selbst. Wie gern sie wohnen, bestimmt die Umgebung.
import { NAHRUNG, W, def } from './daten.ts';
import type { Typ, Ware } from './daten.ts';
import { AUSGEWACHSEN, FLACH, GIPFEL } from './karte.ts';
import { einfluss } from './dorf.ts';
import type { Gebaeude, Volk } from './typen.ts';
import type { Welt } from './welt.ts';

export const RANGNAME = ['Einfach', 'Behaglich', 'Stattlich'];
/** So viel Wohnwert braucht der nächste Ausbau */
export const SCHWELLE = [4, 8];
export const WOHNKREIS = 7; // so weit wirkt Schmuck
const QUALMKREIS = 8, ZUWACHS = 0.3, HOCHZEIT = 1800;
export const HOFZEIT = 1200;

const SCHMUCK: Partial<Record<Typ, number>> = { linde: 1, garten: 2, dorfplatz: 3 };
const STOERT: Partial<Record<Typ, number>> = {
  eisenschmelze: 3, goldschmelze: 3, koehlerei: 3, schweinehof: 3, werkzeugschmiede: 2, waffenschmiede: 2, metzgerei: 2, saegewerk: 1,
  kohlemine: 1, eisenmine: 1, goldmine: 1, steinmine: 1,
};
export interface Wohnteil { name: string; wert: number }

/** Alles, was den Wohnwert eines Hauses hebt oder senkt */
export function wohnteile(w: Welt, g: Gebaeude): Wohnteil[] {
  const d = def(g.typ), mx = g.x + (d.b - 1) / 2, my = g.y + (d.t - 1) / 2;
  const zahl = new Map<Typ, number>(), l: Wohnteil[] = [];
  let laerm = 0, markt = false, schrein = false, turm = false;
  for (const o of w.gebaeude.values()) {
    if (!o.fertig || o === g) continue;
    const q = def(o.typ), ab = Math.hypot(o.x + (q.b - 1) / 2 - mx, o.y + (q.t - 1) / 2 - my);
    if (ab > 14) continue;
    if (STOERT[o.typ] && ab <= QUALMKREIS) laerm += STOERT[o.typ]!;
    if (o.v !== g.v) continue;
    if (SCHMUCK[o.typ] && ab <= WOHNKREIS) zahl.set(o.typ, (zahl.get(o.typ) ?? 0) + 1);
    if (q.art === 'markt') markt = true;
    if (q.art === 'schrein') schrein = true;
    if (w.istWehr(o) && o.besatzung.length > 0 && ab <= 10) turm = true;
  }
  // Mehr als zwei gleiche bringen nichts: Abwechslung zählt
  for (const t of ['linde', 'garten', 'dorfplatz'] as const) { const n = Math.min(2, zahl.get(t) ?? 0); if (n) l.push({ name: def(t).name + (n > 1 ? ' (2×)' : ''), wert: SCHMUCK[t]! * n }); }
  let baeume = 0;
  for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
    const x = Math.round(mx) + dx, y = Math.round(my) + dy;
    if (dx * dx + dy * dy <= 25 && w.drin(x, y) && w.baum[w.i(x, y)]! >= AUSGEWACHSEN) baeume++;
  }
  if (baeume >= 4) l.push({ name: 'Grün ringsum', wert: baeume >= 10 ? 2 : 1 });
  if (anStrasse(w, g.tx, g.ty)) l.push({ name: 'Straße vor der Tür', wert: 1 });
  if (markt) l.push({ name: 'Markt in der Nähe', wert: 2 });
  if (schrein) l.push({ name: 'Schrein in der Nähe', wert: 1 });
  if (turm) l.push({ name: 'Bewachter Turm', wert: 1 });
  const vogt = einfluss(w, g, 'wohnen');
  if (vogt) l.push({ name: vogt > 0 ? 'Beliebter Vogt' : 'Unbeliebter Vogt', wert: vogt > 0 ? 2 : -1 });
  if (laerm) l.push({ name: 'Qualm, Lärm und Gestank', wert: -Math.min(7, laerm) });
  return l;
}
export const wohnwert = (w: Welt, g: Gebaeude): number => Math.max(0, wohnteile(w, g).reduce((s, t) => s + t.wert, 0));

function anStrasse(w: Welt, x: number, y: number): boolean {
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (w.drin(x + dx, y + dy) && w.strasse[w.i(x + dx, y + dy)] === 2) return true;
  return false;
}

/** Was der nächste Ausbau kostet; null = kein Ausbau möglich oder die Leute wollen (noch) nicht */
export function ausbauKosten(g: Gebaeude): { nahrung: number; waren: Partial<Record<Ware, number>> } | null {
  const r = g.rang ?? 0, s = def(g.typ).siedler ?? 0;
  if (r >= 2 || g.rest > 0 || (g.wohn ?? 0) < SCHWELLE[r]!) return null;
  const stoff = Math.max(1, Math.round(s / 12));
  return { nahrung: Math.max(2, Math.round(s / 8)), waren: r === 0 ? { brett: stoff } : { stein: stoff, bier: Math.max(1, Math.round(s / 16)) } };
}
const essenDa = (g: Gebaeude): number => NAHRUNG.reduce((s, n) => s + g.ein[W[n]]!, 0);

/** Was ein fertiges Haus gerade geliefert haben möchte: Ware (Liste = eine davon) und Menge */
export function hausBedarf(g: Gebaeude): { waren: number[]; n: number }[] {
  const l: { waren: number[]; n: number }[] = [], k = g.pause ? null : ausbauKosten(g), offen = new Map<number, number>();
  if (k) {
    const essen = NAHRUNG.map((n) => W[n]), da = essen.reduce((s, m) => s + g.ein[m]! + g.kommt[m]!, 0);
    // abwechselnd anfragen, damit alle Speisen wegkommen
    if (da < k.nahrung) l.push({ waren: [...essen.slice(g.id % 3), ...essen.slice(0, g.id % 3)], n: k.nahrung - da });
    for (const [n, m] of Object.entries(k.waren)) offen.set(W[n as Ware], m!);
  }
  if (g.hof && !g.hof.fertig) offen.set(W.brett, (offen.get(W.brett) ?? 0) + HOFBRETT);
  for (const [m, soll] of offen) { const n = soll - g.ein[m]! - g.kommt[m]!; if (n > 0) l.push({ waren: [m], n }); }
  return l;
}

export function taktHaus(w: Welt, g: Gebaeude): void {
  const t = w.takt + g.id;
  if (g.rest > 0) { if (t % 22 === 0) { w.neueEinheit('traeger', g.v, g.tx, g.ty); g.rest--; } return; }
  if (g.hof?.fertig) taktHof(w, g, t);
  if (t % 60 !== 0) return;
  g.wohn = wohnwert(w, g);
  if (g.hof && !g.hof.fertig && g.ein[W.brett]! >= HOFBRETT) { g.ein[W.brett]! -= HOFBRETT; g.hof.fertig = true; w.melde({ t: 'arbeit', x: g.tx, y: g.ty, v: g.v }); }
  const k = ausbauKosten(g);
  if (k && essenDa(g) >= k.nahrung && Object.entries(k.waren).every(([n, m]) => g.ein[W[n as Ware]]! >= m!)) {
    let hunger = k.nahrung;
    for (const n of NAHRUNG) { const m = Math.min(hunger, g.ein[W[n]]!); g.ein[W[n]]! -= m; hunger -= m; }
    for (const [n, m] of Object.entries(k.waren)) g.ein[W[n as Ware]]! -= m!;
    g.rang = (g.rang ?? 0) + 1;
    g.rest = Math.round((def(g.typ).siedler ?? 0) * ZUWACHS);
    w.melde({ t: 'ausbau', x: g.tx, y: g.ty, v: g.v, text: def(g.typ).name, n: g.rang });
  }
  // Stattliche Häuser zahlen Steuern, solange es den Leuten gut geht
  if (g.rang !== 2) return;
  g.meldung = g.wohn < SCHWELLE[1]! ? 'Unzufrieden, zahlt keine Steuern' : '';
  if (g.wohn < SCHWELLE[1]!) return;
  g.steuer = (g.steuer ?? 0) + Math.round(60 * (1 + (2 * einfluss(w, g, 'steuer')) / 100));
  if (g.steuer < HOCHZEIT || g.aus[W.gold]! >= 3) return;
  g.steuer = 0; g.aus[W.gold]!++; w.voelker[g.v]!.erzeugt[W.gold]!++;
}

// ---------- Höfe ----------
export const HOFBRETT = 2;
export const HOEFE: { name: string; ware: Ware; winter: boolean; text: string }[] = [
  { name: 'Hühnerstall', ware: 'fleisch', winter: true, text: 'Alle zwei Minuten etwas Fleisch, auch im Winter.' },
  { name: 'Beete', ware: 'korn', winter: false, text: 'Alle zwei Minuten eine Garbe Korn, im Winter Ruhe.' },
  { name: 'Obstbäume', ware: 'bier', winter: false, text: 'Alle zwei Minuten ein Fass Most. Er zählt als Bier, im Winter Ruhe.' },
];
/** Die Felder des Hofs: ein Streifen rechts neben dem Haus */
const hofFelder = (w: Welt, g: Gebaeude): number[] => { const d = def(g.typ); return Array.from({ length: d.t }, (_, i) => w.i(g.x + d.b, g.y + i)); };
/** Ist neben dem Haus Platz? Leerer Text = ja */
export function hofPlatz(w: Welt, g: Gebaeude): string {
  const d = def(g.typ), x = g.x + d.b, h = w.hoehe[w.i(g.x, g.y)]!;
  if (x >= w.b - 2) return 'Zu nah am Kartenrand';
  for (const k of hofFelder(w, g)) {
    const bo = w.boden[k]!;
    if (w.land[k] !== g.v) return 'Rechts vom Haus ist nicht dein Land';
    if (bo <= FLACH || bo === GIPFEL || Math.abs(w.hoehe[k]! - h) > 1.6) return 'Rechts vom Haus ist es zu steil oder zu nass';
    if (w.strasse[k]) return 'Rechts vom Haus läuft eine Straße';
    if (w.fels[k] || w.baum[k]! >= AUSGEWACHSEN || w.feld[k]) return 'Rechts vom Haus stehen Bäume, Felsen oder Korn';
  }
  // Ringsum muss ein Weg frei bleiben, wie bei jedem Gebäude
  for (let y = g.y - 1; y <= g.y + d.t; y++) for (const xx of [x, x + 1]) { const k = w.i(xx, y); if (w.gebAuf[k] || w.tuerAuf[k]) return 'Rechts vom Haus ist es zu eng'; }
  return '';
}
export function legeHof(w: Welt, g: Gebaeude, art: number): string {
  if (def(g.typ).art !== 'haus' || !g.fertig) return 'Kein fertiges Wohnhaus';
  if (art < 0) { raeumeHof(w, g); return ''; }
  if (!HOEFE[art]) return 'Gibt es nicht';
  if (g.hof) { if (g.hof.art !== art) { g.hof.art = art; g.hof.fertig = false; g.hof.z = 0; } return ''; }
  const grund = hofPlatz(w, g);
  if (grund) return grund;
  g.hof = { art, fertig: false, z: 0 };
  const l = hofFelder(w, g), h = w.hoehe[w.i(g.x, g.y)]!;
  for (const k of l) {
    const s = w.stapelAuf.get(k);
    w.gebAuf[k] = g.id; w.baum[k] = 0; w.pfad[k] = 0; w.hoehe[k] = h;
    if (s !== undefined) { const p = w.stapel.get(s)!; w.entferneStapel(p); w.legeAb(g.tx, g.ty + 1, p.w, p.n); }
  }
  for (const u of w.einheiten.values()) if (!u.innen && l.includes(w.i(u.x, u.y)) && u.weg.length === 0 && !u.tun) w.geheZu(u, g.tx, g.ty);
  w.wege.zonenAlt = true; w.bewuchsNeu++; w.gelaendeNeu++;
  return '';
}
export function raeumeHof(w: Welt, g: Gebaeude): void {
  if (!g.hof) return;
  for (const k of hofFelder(w, g)) w.gebAuf[k] = 0;
  delete g.hof; w.wege.zonenAlt = true; w.bewuchsNeu++;
}
function taktHof(w: Welt, g: Gebaeude, t: number): void {
  const h = g.hof!, a = HOEFE[h.art]!;
  if (t % 10 !== 0 || (!a.winter && w.winter()) || g.aus[W[a.ware]]! >= 4) return;
  h.z += 10;
  if (h.z < HOFZEIT) return;
  h.z = 0; g.aus[W[a.ware]]!++; w.voelker[g.v]!.erzeugt[W[a.ware]]!++;
}

// ---------- Viertel ----------
export function maleViertel(w: Welt, v: number, x: number, y: number, r: number, weg: boolean): string {
  let n = 0;
  r = Math.max(0, Math.min(5, r));
  for (let dy = -Math.ceil(r); dy <= r; dy++) for (let dx = -Math.ceil(r); dx <= r; dx++) {
    if (dx * dx + dy * dy > r * r || !w.drin(x + dx, y + dy)) continue;
    const k = w.i(x + dx, y + dy);
    if (w.land[k] !== v) continue;
    if (weg) { if (w.viertel[k] === v + 1) { w.viertel[k] = 0; n++; } } else { n++; if (w.boden[k]! > FLACH && w.boden[k] !== GIPFEL) w.viertel[k] = v + 1; }
  }
  return n || weg ? '' : 'Nicht dein Land';
}

/** Wo im Viertel passt dieses Haus? Am liebsten an die Straße, sonst dicht an die Nachbarn */
function besterPlatz(w: Welt, v: number, typ: Typ): number {
  const d = def(typ);
  let best = -1, bw = 1e9, hx = 0, hy = 0, n = 0;
  for (let k = 0; k < w.n; k++) if (w.viertel[k] === v + 1) { hx += k % w.b; hy += (k / w.b) | 0; n++; }
  if (!n) return -1;
  hx /= n; hy /= n;
  for (let k = 0; k < w.n; k++) {
    if (w.viertel[k] !== v + 1) continue;
    const x = k % w.b, y = (k / w.b) | 0;
    let drin = x + d.b < w.b && y + d.t < w.h;
    for (let dy = 0; drin && dy < d.t; dy++) for (let dx = 0; dx < d.b; dx++) if (w.viertel[w.i(x + dx, y + dy)] !== v + 1) { drin = false; break; }
    if (!drin || w.bauplatz(typ, v, x, y) !== '') continue;
    const tx = x + (d.b >> 1), ty = y + d.t;
    let str = 6;
    for (let r = 0; r < 4 && str === 6; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (w.drin(tx + dx, ty + dy) && w.strasse[w.i(tx + dx, ty + dy)]) str = r;
    const wert = str * 3 + Math.hypot(x - hx, y - hy) * 0.5;
    if (wert < bw) { bw = wert; best = k; }
  }
  return best;
}
export const viertelFelder = (w: Welt, v: number): number => { let n = 0; for (let k = 0; k < w.n; k++) if (w.viertel[k] === v + 1) n++; return n; };

/** Siedler bauen im Viertel von sich aus, wenn Stoff übrig ist und Hände fehlen. Baustellen des Spielers gehen vor */
export function taktViertel(w: Welt, v: Volk): void {
  if (!viertelFelder(w, v.id)) return;
  let offen = 0, einzug = 0, brett = 0, stein = 0;
  for (const g of w.gebaeude.values()) {
    if (g.v !== v.id) continue;
    const d = def(g.typ);
    einzug += g.rest > 0 && g.fertig ? 1 : 0;
    if (g.fertig) continue;
    if (d.art === 'haus') offen++;
    brett -= d.brett - g.verbautB - g.ein[W.brett]!; stein -= d.stein - g.verbautS - g.ein[W.stein]!;
  }
  if (offen > 0 || einzug > 1 || w.zaehleLeute(v.id).frei >= 25) return;
  const l = w.zaehleWaren(v.id);
  brett += l[W.brett]!; stein += l[W.stein]!;
  for (const [typ, b, s] of [['hausmittel', 16, 9], ['hausklein', 8, 5]] as const) {
    if (brett < b || stein < s) continue;
    const k = besterPlatz(w, v.id, typ);
    if (k >= 0) { w.stelleHin(typ, v.id, k % w.b, (k / w.b) | 0); return; }
  }
}
