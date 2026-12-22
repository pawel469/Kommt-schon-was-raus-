// Die Wildnis zwischen den Völkern: Funde, freie Dörfer, Räuberlager und Wolfsbauten.
// Räuber und Wölfe sind keine Einheiten, sondern je eine Bande mit gemeinsamer Lebenskraft, die auch auf Raubzug geht.
import { BOGENWEITE, W, WARENNAME, def, istLager, istSoldat } from './daten.ts';
import type { Ware } from './daten.ts';
import { FLACH, GRAS } from './karte.ts';
import type { Einheit, Gebaeude } from './typen.ts';
import type { Welt } from './welt.ts';
import { Zufall } from './zufall.ts';
import { bewege, brichAb } from './wirtschaft.ts';
import { treffe } from './kampf.ts';

export type Ortsart = 'fund' | 'dorf' | 'raeuber' | 'wolf';
export interface Bande {
  lp: number; max: number; alarm: number; // Takt des letzten Treffers
  s: 0 | 1 | 2; // daheim, unterwegs zur Beute, auf dem Heimweg
  x: number; y: number; zx: number; zy: number; t: number; weg: number[];
  opfer: number; raub: number; // Gebäude und Takt des nächsten Raubzugs
  beute: [number, number][]; // Ware, Menge: beim Sieg geht alles an den Sieger
}
export interface Ort {
  id: number; art: Ortsart; x: number; y: number; name: string;
  fund: number; // Nummer in FUNDE
  leer: boolean; // gehoben oder besiegt
  gesehen: number; // Bitmaske der Völker
  bande?: Bande;
  wunsch?: { w: number; n: number }; da: number[]; // geliefert je Volk
  treue: number[]; // erfüllte Wünsche je Volk
  freund: number; gabe: number; kann: number; // Verbündeter, Takt der nächsten Gabe, Ware der Gabe
}

type Menge = Partial<Record<Ware, number>>;
export const FUNDE: { name: string; text: string; waren?: Menge; leute?: number; gunst?: number; karte?: boolean }[] = [
  { name: 'Verlassener Karren', text: 'Ein Karren mit gebrochenem Rad, noch voll beladen.', waren: { brett: 8, stein: 6 } },
  { name: 'Alte Truhe', text: 'Halb im Gras versunken und schwer.', waren: { gold: 4 } },
  { name: 'Verirrte Siedler', text: 'Fünf Leute an einem Lagerfeuer. Sie suchen ein Zuhause.', leute: 5 },
  { name: 'Werkzeugkiste', text: 'Gutes Werkzeug, in Öltuch gewickelt.', waren: { hammer: 1, axt: 1, picke: 1, schaufel: 1, sense: 1 } },
  { name: 'Runenstein', text: 'Er summt leise, wenn der Wind dreht.', gunst: 25 },
  { name: 'Hütte des Kartenmachers', text: 'An den Wänden hängen Karten der ganzen Gegend.', karte: true, waren: { brot: 4 } },
];
export const TREUE = 3; // so viele Wünsche bis zum Bündnis
const WUENSCHE: [Ware, number][] = [['brett', 10], ['stein', 10], ['fisch', 8], ['brot', 8], ['fleisch', 6], ['kohle', 6], ['bier', 5]];
const GABEN: Ware[] = ['eisen', 'gold', 'kohle', 'bier', 'fleisch'];
const DANK: Menge = { kohle: 4, eisen: 2 };
const NAMEN = ['Moosheim', 'Quellgrund', 'Ammerried', 'Fernhag', 'Stillwasser', 'Haferbühl', 'Krähenholz', 'Ulmenrast'];
export const GABENZEIT = 1800, LAST = 4, LANDKREIS = 5;

export const BANDE = {
  raeuber: { name: 'Räuberlager', leute: 6, lp: 90, schaden: 8, erst: 4800, pause: 3000, schatz: { gold: 4, eisen: 4, bier: 3 } as Menge, will: ['gold', 'eisen', 'schwert', 'bogen', 'bier', 'fleisch', 'brot', 'fisch', 'brett'] as Ware[] },
  wolf: { name: 'Wolfsbau', leute: 5, lp: 60, schaden: 6, erst: 1200, pause: 1800, schatz: { fleisch: 8 } as Menge, will: ['fleisch', 'schwein', 'fisch'] as Ware[] },
};
const WEITE = 46, SCHUTZ = 9, TRAGEN = 5, SCHRITT = 0.17;
export const wert = (o: Ort): (typeof BANDE)['raeuber'] => BANDE[o.art as 'raeuber'];
export const lebende = (o: Ort): number => (o.bande ? Math.ceil(o.bande.lp / wert(o).lp) : 0);
/** Hütten und Zelte versperren den Weg, die Mitte bleibt frei */
const HUETTEN: Record<Ortsart, [number, number][]> = { fund: [], dorf: [[-2, -1], [0, -2], [2, -1]], raeuber: [[-2, 0], [0, -2], [2, 0]], wolf: [[0, -1], [-1, -1], [1, -1]] };

// ---------- Aufbau ----------
export function legeWildnis(w: Welt): void {
  const z = new Zufall(w.einst.saat ^ 0x7a31c), m = (w.b - 1) / 2, vier = w.b > 128, start = w.starts;
  const drehungen = vier ? 4 : 2, burg = w.burgVon(0)!, daheim = w.i(burg.tx, burg.ty);
  const drehe = (x: number, y: number, k: number): [number, number] => {
    let dx = x - m, dy = y - m;
    for (let i = 0; i < (vier ? k : k * 2); i++) { const t = dx; dx = -dy; dy = t; }
    return [Math.round(m + dx), Math.round(m + dy)];
  };
  const taugt = (x: number, y: number, r: number, nah: number): boolean => {
    if (x < 6 || y < 6 || x > w.b - 7 || y > w.h - 7) return false;
    for (const s of start) if (Math.hypot(s.x - x, s.y - y) < nah) return false;
    for (const o of w.orte) if (Math.hypot(o.x - x, o.y - y) < 10) return false;
    let min = 1e9, max = -1e9;
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      const k = w.i(x + dx, y + dy), h = w.hoehe[k]!;
      if (w.boden[k] !== GRAS || w.land[k] !== -1) return false;
      if (h < min) min = h; if (h > max) max = h;
    }
    return max - min < 2 && w.wege.verbunden(daheim, w.i(x, y));
  };
  const funde = FUNDE.map((_, i) => i);
  const plan: [Ortsart, number, number, number][] = [['dorf', 3, 24, 44], ['raeuber', 3, 27, 48], ['wolf', 2, 26, 48], ['fund', 1, 17, 30], ['fund', 1, 20, 40], ['fund', 1, 24, 60]];
  for (const [art, r, nah, weit] of plan) {
    const fund = art === 'fund' ? funde.splice(z.ganz(funde.length), 1)[0]! : 0, wunsch = z.ganz(WUENSCHE.length), kann = z.ganz(GABEN.length);
    for (let versuch = 0; versuch < 500; versuch++) {
      const x = 6 + z.ganz(w.b - 12), y = 6 + z.ganz(w.h - 12);
      const s0 = start[0]!; if (Math.hypot(s0.x - x, s0.y - y) > weit) continue;
      const alle = Array.from({ length: drehungen }, (_, k) => drehe(x, y, k));
      if (!alle.every(([a, b]) => taugt(a, b, r, nah)) || alle.some(([a, b], i) => alle.some(([c, d], j) => j > i && Math.hypot(a - c, b - d) < 10))) continue;
      for (const [a, b] of alle) {
        const o: Ort = { id: w.orte.length + 1, art, x: a, y: b, name: '', fund, leer: false, gesehen: 0, da: w.voelker.map(() => 0), treue: w.voelker.map(() => 0), freund: -1, gabe: 0, kann: W[GABEN[kann]!] };
        o.name = art === 'fund' ? FUNDE[fund]!.name : art === 'dorf' ? NAMEN[(w.einst.saat + w.orte.length * 3) % NAMEN.length]! : BANDE[art].name;
        if (art === 'dorf') o.wunsch = { w: W[WUENSCHE[wunsch]![0]], n: WUENSCHE[wunsch]![1] };
        if (art === 'raeuber' || art === 'wolf') {
          const q = BANDE[art], max = q.leute * q.lp;
          o.bande = { lp: max, max, alarm: -9999, s: 0, x: a, y: b, zx: a, zy: b, t: 0, weg: [], opfer: 0, raub: q.erst, beute: Object.entries(q.schatz).map(([n, k]) => [W[n as Ware], k]) };
        }
        for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const k = w.i(a + dx, b + dy); w.baum[k] = 0; w.fels[k] = 0; }
        for (const [dx, dy] of HUETTEN[art]) w.gebAuf[w.i(a + dx, b + dy)] = -1;
        w.orte.push(o);
      }
      break;
    }
  }
  w.wege.zonenAlt = true;
}

export const ortVonNr = (w: Welt, id: number): Ort | undefined => w.orte.find((o) => o.id === id);
/** Darf hier gebaut werden? Leer = ja */
export function ortStoert(w: Welt, x: number, y: number, b: number, t: number): string {
  for (const o of w.orte) {
    if (o.leer) continue;
    const r = o.art === 'fund' ? 1 : 3;
    if (o.x + r < x || o.y + r < y || o.x - r >= x + b || o.y - r >= y + t) continue;
    return o.art === 'fund' ? 'Hier liegt noch etwas' : o.art === 'dorf' ? 'Hier wohnt schon jemand' : o.art === 'wolf' ? 'Zu nah am Wolfsbau' : 'Zu nah am Räuberlager';
  }
  return '';
}
function lagerNahe(w: Welt, v: number, x: number, y: number): Gebaeude | undefined {
  let best: Gebaeude | undefined, bd = 1e9;
  for (const g of w.gebaeude.values()) { if (g.v !== v || !g.fertig || !istLager(g.typ)) continue; const d = Math.hypot(g.tx - x, g.ty - y); if (d < bd) { bd = d; best = g; } }
  return best;
}
function gib(w: Welt, v: number, o: Ort, l: [number, number][]): string {
  const g = lagerNahe(w, v, o.x, o.y);
  if (g) for (const [m, n] of l) g.aus[m]! += n;
  return l.filter(([, n]) => n > 0).map(([m, n]) => `${n} ${WARENNAME[Object.keys(W)[m] as Ware]}`).join(', ');
}
const liste = (m: Menge): [number, number][] => Object.entries(m).map(([n, k]) => [W[n as Ware], k!]);
function neueLeute(w: Welt, v: number, o: Ort, n: number): void {
  for (let i = 0; i < n; i++) { const p = w.freiesFeldNahe(o.x, o.y + 1, 3), g = lagerNahe(w, v, o.x, o.y), u = w.neueEinheit('traeger', v, p % w.b, (p / w.b) | 0); if (g) w.geheZu(u, g.tx, g.ty); }
}

// ---------- Funde ----------
function hebe(w: Welt, v: number, o: Ort): void {
  const f = FUNDE[o.fund]!, teile: string[] = [];
  o.leer = true;
  if (f.waren) teile.push(gib(w, v, o, liste(f.waren)));
  if (f.leute) { neueLeute(w, v, o, f.leute); teile.push(`${f.leute} neue Siedler`); }
  if (f.gunst) { const q = w.voelker[v]!; q.gunst = Math.min(150, q.gunst + f.gunst); teile.push(`${f.gunst} Gunst`); }
  if (f.karte) {
    for (const p of w.orte) for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) if (dx * dx + dy * dy <= 16 && w.drin(p.x + dx, p.y + dy)) w.entdeckt[w.i(p.x + dx, p.y + dy)]! |= 1 << v;
    teile.unshift('eine Karte mit allen Orten');
  }
  w.melde({ t: 'fund', x: o.x, y: o.y, v, text: `${f.name}: ${teile.join(', ')}` });
}

// ---------- Freies Dorf ----------
const lieferbar = (g: Gebaeude, m: number): number => g.aus[m]! - g.resv[m]!;
export function unterwegsZu(w: Welt, v: number, o: Ort): number {
  let n = 0; for (const u of w.einheiten.values()) if (u.v === v && u.tun?.a === 'schenken' && u.tun.ort === o.id && u.tun.s < 2) n += u.tun.n;
  return n;
}
/** Träger bringen, was das Dorf sich wünscht */
export function schenke(w: Welt, v: number, o: Ort): string {
  if (o.art !== 'dorf' || !o.wunsch) return 'Hier wünscht sich niemand etwas';
  if (o.freund >= 0) return o.freund === v ? `${o.name} ist schon mit dir verbündet` : `${o.name} hält zu einem anderen Volk`;
  if (!(o.gesehen & (1 << v)) && !w.voelker[v]!.ki) return 'Dieses Dorf kennst du noch nicht';
  const m = o.wunsch.w; let offen = o.wunsch.n - o.da[v]! - unterwegsZu(w, v, o), los = 0;
  if (offen <= 0) return 'Alles ist schon unterwegs';
  const leute = [...w.einheiten.values()].filter((u) => u.v === v && u.beruf === 'traeger' && !u.tun && !u.innen);
  for (const g of w.gebaeude.values()) {
    if (g.v !== v || !g.fertig || def(g.typ).art === 'haus') continue;
    let da = lieferbar(g, m);
    while (offen > 0 && da > 0 && leute.length) {
      leute.sort((a, b) => Math.hypot(b.x - g.tx, b.y - g.ty) - Math.hypot(a.x - g.tx, a.y - g.ty));
      const u = leute.pop()!, n = Math.min(LAST, offen, da);
      if (!w.wege.verbunden(w.i(g.tx, g.ty), w.i(o.x, o.y))) return 'Kein Weg dorthin';
      u.weg = []; u.tun = { a: 'schenken', ort: o.id, w: m, n, g: g.id, s: 0 };
      g.resv[m]! += n; offen -= n; da -= n; los += n;
    }
  }
  return los ? '' : leute.length ? `Keine freien Waren: ${WARENNAME[Object.keys(W)[m] as Ware]}` : 'Kein freier Träger';
}
export function bringe(w: Welt, u: Einheit, t: Extract<Einheit['tun'], { a: 'schenken' }>): void {
  const o = ortVonNr(w, t.ort), g = w.gebaeude.get(t.g);
  if (!bewege(w, u)) return;
  if (t.s === 0) {
    if (!g || g.v !== u.v) { brichAb(w, u); return; }
    if (u.x !== g.tx || u.y !== g.ty) { if (!w.geheZu(u, g.tx, g.ty)) brichAb(w, u); return; }
    g.resv[t.w] = Math.max(0, g.resv[t.w]! - t.n);
    t.n = Math.min(t.n, g.aus[t.w]!); g.aus[t.w]! -= t.n; t.s = 1;
    if (t.n <= 0) { u.tun = null; return; }
    u.traegt = t.w;
  }
  if (t.s === 1 && o) {
    if (u.x !== o.x || u.y !== o.y) { if (!w.geheZu(u, o.x, o.y)) brichAb(w, u); return; }
    u.traegt = -1; t.s = 2;
    nimmAn(w, u.v, o, t.w, t.n);
  }
  u.tun = null;
  const h = lagerNahe(w, u.v, u.x, u.y); if (h) w.geheZu(u, h.tx, h.ty);
}
function nimmAn(w: Welt, v: number, o: Ort, m: number, n: number): void {
  if (!o.wunsch || o.freund >= 0) return;
  // Kommt etwas anderes als gerade gewünscht, freut man sich trotzdem ein wenig
  o.da[v]! += o.wunsch.w === m ? n : 1;
  if (o.da[v]! < o.wunsch.n) return;
  o.da = o.da.map(() => 0); o.treue[v]!++;
  if (o.treue[v]! < TREUE) {
    const alt = o.wunsch.w; let q = WUENSCHE[0]!; do q = WUENSCHE[w.zufall.ganz(WUENSCHE.length)]!; while (W[q[0]] === alt);
    o.wunsch = { w: W[q[0]], n: q[1] };
    w.melde({ t: 'dank', x: o.x, y: o.y, v, text: `${o.name} dankt mit ${gib(w, v, o, liste(DANK))}` });
    return;
  }
  delete o.wunsch; o.freund = v; o.gabe = w.takt + GABENZEIT;
  for (let dy = -LANDKREIS; dy <= LANDKREIS; dy++) for (let dx = -LANDKREIS; dx <= LANDKREIS; dx++) {
    if (dx * dx + dy * dy > LANDKREIS * LANDKREIS || !w.drin(o.x + dx, o.y + dy)) continue;
    const k = w.i(o.x + dx, o.y + dy); if (w.land[k] === -1 && w.boden[k]! > FLACH) w.gesteckt[k] = v + 1;
  }
  neueLeute(w, v, o, 8); w.rechneGebiet();
  w.melde({ t: 'bund', x: o.x, y: o.y, v, text: o.name });
}

// ---------- Kundschafter ----------
export function kundschafte(w: Welt, u: Einheit, t: Extract<Einheit['tun'], { a: 'kundschaften' }>): void {
  if (!bewege(w, u, 0.22)) return;
  if (t.s === 0) {
    if (Math.hypot(u.x - t.ax, u.y - t.ay) <= 1.5 || t.z++ > 3) { t.s = 1; t.z = 0; }
    else {
      if (w.geheZu(u, t.ax, t.ay)) return;
      const p = w.freiesFeldNahe(t.ax, t.ay, 4); if (!w.geheZu(u, p % w.b, (p / w.b) | 0)) t.s = 1;
      return;
    }
  }
  // Danach sucht der Kundschafter selbst weiter, wo die Karte noch weiß ist
  const bit = 1 << u.v; let best = -1, bw = 0;
  if (t.z++ < 14) for (let i = 0; i < 40; i++) {
    const r = i < 26 ? 16 : 34, x = u.x + w.zufall.ganz(2 * r + 1) - r, y = u.y + w.zufall.ganz(2 * r + 1) - r;
    if (x < 3 || y < 3 || x > w.b - 4 || y > w.h - 4) continue;
    const k = w.i(x, y); if (!w.begehbar(k) || w.boden[k]! <= FLACH || (w.land[k]! >= 0 && w.land[k] !== u.v)) continue;
    let neu = 0; for (let dy = -6; dy <= 6; dy += 3) for (let dx = -6; dx <= 6; dx += 3) if (w.drin(x + dx, y + dy) && !(w.entdeckt[w.i(x + dx, y + dy)]! & bit)) neu++;
    const s = neu - Math.hypot(x - u.x, y - u.y) * 0.25; if (neu > 4 && s > bw && w.wege.verbunden(w.i(u.x, u.y), k)) { bw = s; best = k; }
  }
  if (best >= 0 && w.geheZu(u, best % w.b, (best / w.b) | 0)) return;
  u.tun = null; w.melde({ t: 'erkundschaftet', x: u.x, y: u.y, v: u.v });
  const h = lagerNahe(w, u.v, u.x, u.y); if (h) w.geheZu(u, h.tx, h.ty);
}

// ---------- Räuber und Wölfe ----------
function heim(w: Welt, o: Ort): void {
  const b = o.bande!; b.s = 2; b.opfer = 0;
  b.weg = w.wege.finde(b.t > 0 ? w.i(b.zx, b.zy) : w.i(b.x, b.y), w.i(o.x, o.y)) ?? [];
  if (!b.weg.length) { b.x = b.zx = o.x; b.y = b.zy = o.y; b.t = 0; b.s = 0; }
}
function sucheOpfer(w: Welt, o: Ort): Gebaeude | undefined {
  const will = wert(o).will.map((n) => W[n]); let best: Gebaeude | undefined, bd = WEITE;
  const wehr = [...w.gebaeude.values()].filter((g) => g.fertig && w.istWehr(g) && (g.typ === 'burg' || g.besatzung.length > 0));
  for (const g of w.gebaeude.values()) {
    if (!g.fertig || w.istWehr(g)) continue;
    const d = Math.hypot(g.tx - o.x, g.ty - o.y);
    if (d >= bd || will.reduce((s, m) => s + lieferbar(g, m), 0) < 2) continue;
    // Bewachte Türme schrecken ab
    if (wehr.some((t) => t.v === g.v && Math.hypot(t.tx - g.tx, t.ty - g.ty) < SCHUTZ)) continue;
    if (!w.wege.verbunden(w.i(o.x, o.y), w.i(g.tx, g.ty))) continue;
    bd = d; best = g;
  }
  return best;
}
function pluendere(w: Welt, o: Ort, g: Gebaeude): void {
  const b = o.bande!; let n = TRAGEN; const weg: string[] = [];
  for (const q of wert(o).will) {
    const m = W[q], k = Math.min(n, lieferbar(g, m)); if (k <= 0) continue;
    g.aus[m]! -= k; n -= k; weg.push(`${k} ${WARENNAME[q]}`);
    const da = b.beute.find((x) => x[0] === m); if (da) da[1] += k; else b.beute.push([m, k]);
    if (!n) break;
  }
  if (weg.length) w.melde({ t: 'geraubt', x: g.tx, y: g.ty, v: g.v, text: `${o.art === 'wolf' ? 'Wölfe' : 'Räuber'} haben ${weg.join(', ')} geholt` });
}
export function taktWildnis(w: Welt): void {
  const t = w.takt;
  for (const o of w.orte) {
    if ((t + o.id) % 20 === 0) {
      const k = w.i(o.x, o.y);
      for (const v of w.voelker) if (!v.ki && !(o.gesehen & (1 << v.id)) && w.entdeckt[k]! & (1 << v.id)) { o.gesehen |= 1 << v.id; if (!o.leer) w.melde({ t: 'entdeckt', x: o.x, y: o.y, v: v.id, text: o.name }); }
    }
    if (o.leer) continue;
    if (o.art === 'fund' && (t + o.id) % 10 === 0) {
      for (const u of w.einheiten.values()) if (!u.innen && Math.abs(u.x - o.x) <= 2 && Math.abs(u.y - o.y) <= 2 && (istSoldat(u.beruf) || u.beruf === 'kundschafter' || u.beruf === 'geologe' || u.beruf === 'pionier')) { hebe(w, u.v, o); break; }
    }
    if (o.art === 'dorf' && o.freund >= 0 && t >= o.gabe) {
      o.gabe = t + GABENZEIT;
      if (w.voelker[o.freund]!.besiegt) { o.freund = -1; o.treue.fill(0); o.wunsch = { w: W.brot, n: 8 }; continue; }
      w.melde({ t: 'gabe', x: o.x, y: o.y, v: o.freund, text: `${o.name} schickt ${gib(w, o.freund, o, [[o.kann, o.kann === W.gold ? 1 : 2]])}` });
    }
    if (o.bande) taktBande(w, o, o.bande);
  }
}
function taktBande(w: Welt, o: Ort, b: Bande): void {
  const t = w.takt, q = wert(o), kampf = t - b.alarm < 40;
  if (b.s && !(kampf && b.s === 1)) {
    // Schritt für Schritt übers Feld, wie die Einheiten auch
    if (b.t === 0) {
      const k = b.weg.pop();
      if (k === undefined) {
        if (b.s === 1) { const g = w.gebaeude.get(b.opfer); if (g && Math.hypot(g.tx - b.x, g.ty - b.y) < 2) pluendere(w, o, g); heim(w, o); } else if (b.x === o.x && b.y === o.y) b.s = 0; else heim(w, o);
      } else if (!w.begehbar(k)) heim(w, o); else { b.zx = k % w.b; b.zy = (k / w.b) | 0; b.t = 0.001; }
    } else {
      b.t += SCHRITT / (b.x !== b.zx && b.y !== b.zy ? 1.41 : 1) * (kampf ? 0.5 : 1);
      if (b.t >= 1) { b.x = b.zx; b.y = b.zy; b.t = 0; }
    }
    if (b.s === 1 && b.lp < b.max / 2) heim(w, o);
  }
  if ((t + o.id) % 10 === 0) {
    const nah: Einheit[] = [], weit: Einheit[] = [];
    for (const u of w.soldatenDraussen) { const d = Math.hypot(u.x - b.x, u.y - b.y); if (d < 2.6) nah.push(u); else if (u.jagd === o.id && d < BOGENWEITE + 2) weit.push(u); }
    const ziel = nah.length ? nah : o.art === 'raeuber' ? weit : [];
    if (ziel.length) {
      const n = Math.min(lebende(o), 6);
      for (let i = 0; i < n; i++) { const u = ziel[(i + ((t / 10) | 0)) % ziel.length]!; if (w.einheiten.has(u.id)) treffe(w, null, u, q.schaden * (nah.length ? 1 : 0.5) * w.zufall.zwischen(0.8, 1.2)); }
      w.melde({ t: 'schlag', x: b.x, y: b.y, v: -1 });
    }
  }
  if ((t + o.id) % 50 !== 0) return;
  if (t - b.alarm > 600) b.lp = Math.min(b.max, b.lp + q.lp * 0.1);
  if (b.s || t < b.raub || t - b.alarm < 300 || (o.art === 'wolf' && !w.winter())) return;
  const g = sucheOpfer(w, o), weg = g && w.wege.finde(w.i(o.x, o.y), w.i(g.tx, g.ty), true);
  if (!g || !weg?.length) { b.raub = t + 600; return; }
  b.raub = t + q.pause; b.s = 1; b.opfer = g.id; b.weg = weg;
  w.melde({ t: 'raubzug', x: g.tx, y: g.ty, v: g.v, text: o.art === 'wolf' ? 'Wölfe streifen ums Dorf' : 'Räuber sind unterwegs zu dir' });
}

/** Trifft die Bande; beim letzten Schlag fällt das Lager an den Sieger */
export function triffBande(w: Welt, v: number, o: Ort, s: number): void {
  const b = o.bande!; if (o.leer) return;
  b.lp -= s; b.alarm = w.takt;
  if (b.lp > 0) return;
  b.lp = 0; o.leer = true;
  for (const [dx, dy] of HUETTEN[o.art]) w.gebAuf[w.i(o.x + dx, o.y + dy)] = 0;
  w.wege.zonenAlt = true; w.bewuchsNeu++;
  const q = w.voelker[v]!; q.lager = (q.lager ?? 0) + 1;
  w.melde({ t: 'lagerweg', x: o.x, y: o.y, v, text: `${o.name} besiegt! Beute: ${gib(w, v, o, b.beute)}` });
}
/** Bande in Reichweite, um die sich ein müßiger Soldat von selbst kümmert */
export function bandeNahe(w: Welt, u: Einheit, r: number): Ort | undefined {
  let best: Ort | undefined, bd = r;
  for (const o of w.orte) {
    if (o.leer || !o.bande) continue;
    const d = Math.hypot(o.bande.x - u.x, o.bande.y - u.y);
    if (d < (o.bande.s ? bd : Math.min(bd, u.ordre ? 6 : 3))) { bd = d; best = o; }
  }
  return best;
}
/** Kundschafter der Computergegner laufen von Fund zu Fund */
export function kiKundschaft(w: Welt, v: number): void {
  for (const u of w.einheiten.values()) {
    if (u.v !== v || u.beruf !== 'kundschafter' || u.tun || u.innen) continue;
    let best: Ort | undefined, bd = 45;
    for (const o of w.orte) { if (o.leer || o.art !== 'fund') continue; const d = Math.hypot(o.x - u.x, o.y - u.y); if (d < bd && w.wege.verbunden(w.i(u.x, u.y), w.i(o.x, o.y))) { bd = d; best = o; } }
    if (best) w.geheZu(u, best.x, best.y);
    return;
  }
}
