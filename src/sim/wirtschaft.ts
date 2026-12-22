// Träger, Handwerker, Baustellen und Betriebe.
import { duenge, ernte, saatgut } from './acker.ts';
import { rudere, taktBootshaus } from './boote.ts';
import { handle, pflastere, schickePflasterer, taktMarkt, tausch } from './handel.ts';
import { dauerFuer, stammVon } from './staemme.ts';
import { dorfDauer, einfluss, gruendeDorf, lagerPlatz, ordneBezirke, taktDorf } from './dorf.ts';
import { bringe, kundschafte } from './wildnis.ts';
import { hausBedarf, taktHaus } from './viertel.ts';
import {
  AUSLAGER, BERUFE, EINLAGER, NAHRUNG, W, WERKZEUGE, WZAHL, WAREN, def, istLager,
} from './daten.ts';
import type { Beruf, GebDef, Ware } from './daten.ts';
import { AUSGEWACHSEN, BERG, FLACH, GRAS } from './karte.ts';
import type { Einheit, Gebaeude, Quelle, Volk } from './typen.ts';
import type { Welt } from './welt.ts';

const TEMPO = 0.2; // Felder je Takt
export const BAUZEIT = 45; // Arbeitstakte je verbauter Ware

/** Bewegt die Einheit einen Takt. true = sie steht (Weg zu Ende oder versperrt) */
export function bewege(w: Welt, u: Einheit, tempo = TEMPO): boolean {
  if (u.t === 0) {
    const n = u.weg.length;
    if (n === 0) return true;
    const k = u.weg[n - 1]!;
    if (!w.begehbar(k)) { u.weg = []; return true; }
    u.weg.length = n - 1;
    u.zx = k % w.b; u.zy = (k / w.b) | 0;
  }
  const k = w.i(u.zx, u.zy);
  const schraeg = u.zx !== u.x && u.zy !== u.y;
  u.t += tempo / (w.wege.feldkosten(k) * (schraeg ? 1.414 : 1));
  if (u.t >= 1) {
    u.x = u.zx; u.y = u.zy; u.t = 0;
    if (w.boden[k]! > FLACH) w.pfad[k] = Math.min(255, w.pfad[k]! + 5);
    return u.weg.length === 0;
  }
  return false;
}

const steht = (u: Einheit, x: number, y: number): boolean => u.t === 0 && u.x === x && u.y === y;

// ---------- Aufträge abbrechen ----------
function gibQuelleFrei(w: Welt, q: Quelle, ware: number): void {
  if ('g' in q) { const g = w.gebaeude.get(q.g); if (g) g.resv[ware] = Math.max(0, g.resv[ware]! - 1); }
  else { const s = w.stapel.get(q.p); if (s) s.resv = Math.max(0, s.resv - 1); }
}

export function brichAb(w: Welt, u: Einheit): void {
  const t = u.tun;
  u.tun = null; u.weg = [];
  if (!t) return;
  if (t.a === 'holen') {
    if (t.s === 0) gibQuelleFrei(w, t.von, t.w);
    const z = w.gebaeude.get(t.zu);
    if (z) z.kommt[t.w] = Math.max(0, z.kommt[t.w]! - 1);
  } else if (t.a === 'schenken') {
    const g = w.gebaeude.get(t.g);
    if (t.s === 0) { if (g) g.resv[t.w] = Math.max(0, g.resv[t.w]! - t.n); } else if (t.s === 1 && t.n > 1) w.legeAb(u.x, u.y, t.w, t.n - 1);
  } else if (t.a === 'werden') {
    if (t.von) gibQuelleFrei(w, t.von, t.w);
    const z = w.gebaeude.get(t.zu);
    if (z && z.arbeiter === u.id) z.arbeiter = 0;
  } else if (t.a === 'einziehen') {
    const z = w.gebaeude.get(t.zu);
    if (z && z.arbeiter === u.id) z.arbeiter = 0;
    if (z && z.rekrut === u.id) z.rekrut = 0;
    if (u.heim === t.zu) u.heim = 0;
  } else if (t.a === 'arbeit' || t.a === 'pflastern') w.belegt[t.ziel] = 0;
  else if (t.a === 'erkunden' || t.a === 'abstecken') { if (t.ziel >= 0) w.belegt[t.ziel] = 0; }
  else if (t.a === 'rudern') {
    // Niemand bleibt auf dem Wasser zurück
    if (t.s < 3) w.belegt[t.ziel] = 0;
    if (t.s > 0 && t.s < 4) { u.x = u.zx = t.land % w.b; u.y = u.zy = (t.land / w.b) | 0; u.t = 0; }
  }
  if (u.traegt >= 0) { w.legeAb(u.x, u.y, u.traegt, t.a === 'handeln' ? (t.s === 2 ? t.m : t.n) : t.a === 'rudern' ? t.n : 1); u.traegt = -1; }
}

function ortVon(w: Welt, q: Quelle): { x: number; y: number } | null {
  if ('g' in q) { const g = w.gebaeude.get(q.g); return g ? { x: g.tx, y: g.ty } : null; }
  const s = w.stapel.get(q.p);
  return s ? { x: s.x, y: s.y } : null;
}

/** Nimmt eine reservierte Ware aus der Quelle */
function nimm(w: Welt, q: Quelle, ware: number): boolean {
  if ('g' in q) {
    const g = w.gebaeude.get(q.g);
    if (!g || g.aus[ware]! < 1) return false;
    g.aus[ware]!--; g.resv[ware] = Math.max(0, g.resv[ware]! - 1);
    return true;
  }
  const s = w.stapel.get(q.p);
  if (!s || s.n < 1) return false;
  s.n--; s.resv = Math.max(0, s.resv - 1);
  if (s.n === 0) w.entferneStapel(s);
  return true;
}

// ---------- Einheiten (ohne Soldaten) ----------
export function taktEinheit(w: Welt, u: Einheit): void {
  if (u.ruhe > 0) u.ruhe--;
  const t = u.tun;
  if (!t) {
    if (u.innen) return;
    if (!bewege(w, u)) return;
    muessig(w, u);
    return;
  }
  switch (t.a) {
    case 'gehen':
      if (bewege(w, u)) u.tun = null;
      return;

    case 'holen': {
      const zu = w.gebaeude.get(t.zu);
      const ort = t.s === 0 ? ortVon(w, t.von) : zu ? { x: zu.tx, y: zu.ty } : null;
      if (!ort || !zu) { brichAb(w, u); return; }
      if (!bewege(w, u)) return;
      if (!steht(u, ort.x, ort.y)) { if (!w.geheZu(u, ort.x, ort.y)) brichAb(w, u); return; }
      if (t.s === 0) {
        if (!nimm(w, t.von, t.w)) { brichAb(w, u); return; }
        u.traegt = t.w; t.s = 1;
        if (!w.geheZu(u, zu.tx, zu.ty)) brichAb(w, u);
        return;
      }
      zu.kommt[t.w] = Math.max(0, zu.kommt[t.w]! - 1);
      const lager = zu.fertig && (istLager(zu.typ));
      (lager ? zu.aus : zu.ein)[t.w]!++;
      u.traegt = -1; u.tun = null;
      return;
    }

    case 'werden': {
      if (t.von) {
        const ort = ortVon(w, t.von);
        if (!ort) { brichAb(w, u); return; }
        if (!bewege(w, u)) return;
        if (!steht(u, ort.x, ort.y)) { if (!w.geheZu(u, ort.x, ort.y)) brichAb(w, u); return; }
        if (!nimm(w, t.von, t.w)) { brichAb(w, u); return; }
      }
      u.beruf = t.beruf;
      const zu = t.zu;
      u.tun = zu ? { a: 'einziehen', zu } : null;
      if (zu) u.heim = zu;
      return;
    }

    case 'einziehen': {
      const g = w.gebaeude.get(t.zu);
      if (!g) { u.tun = null; u.heim = 0; return; }
      if (!bewege(w, u)) return;
      if (!steht(u, g.tx, g.ty)) { if (!w.geheZu(u, g.tx, g.ty)) brichAb(w, u); return; }
      u.innen = g.id; u.tun = null; u.weg = [];
      g.rast = 10;
      return;
    }

    case 'arbeit': arbeite(w, u, t); return;

    case 'bauen': {
      const g = w.gebaeude.get(t.zu);
      if (!g || g.fertig) { u.tun = null; u.weg = []; return; }
      if (t.s === 0) {
        if (!bewege(w, u)) return;
        const k = w.i(u.x, u.y);
        if (!anGebaeude(w, g, u.x, u.y)) {
          const p = platzAnBaustelle(w, g, u.id);
          if (p < 0 || p === k || !w.geheZu(u, p % w.b, (p / w.b) | 0)) { u.tun = null; u.ruhe = 40; }
          return;
        }
        t.s = 1;
        return;
      }
      if (baue(w, g)) t.leer = 0;
      else if (++t.leer > 120) { u.tun = null; u.ruhe = 30; }
      else if (t.leer === 1 || t.leer % 40 === 0) {
        // ab und zu die Seite wechseln
        const p = platzAnBaustelle(w, g, u.id + w.takt);
        if (p >= 0 && w.geheZu(u, p % w.b, (p / w.b) | 0)) t.s = 0;
      }
      return;
    }

    case 'pflastern': pflastere(w, u, t); return;
    case 'handeln': handle(w, u, t); return;
    case 'rudern': rudere(w, u, t); return;
    case 'erkunden': erkunde(w, u, t); return;
    case 'schenken': bringe(w, u, t); return;
    case 'kundschaften': kundschafte(w, u, t); return;
    case 'abstecken': stecke(w, u, t); return;
  }
}

function muessig(w: Welt, u: Einheit): void {
  const k = w.i(u.x, u.y);
  if (w.gebAuf[k]) {
    const g = w.gebaeude.get(w.gebAuf[k]!);
    if (g && w.geheZu(u, g.tx, g.ty)) return;
    const p = w.freiesFeldNahe(u.x, u.y, 6);
    u.x = u.zx = p % w.b; u.y = u.zy = (p / w.b) | 0;
    return;
  }
  const aufTuer = w.tuerAuf[k]! > 0;
  if (!aufTuer && w.zufall.naechste() > 0.004) return;
  const nx = u.x + w.zufall.ganz(5) - 2, ny = u.y + w.zufall.ganz(5) - 2 + (aufTuer ? 1 : 0);
  if (!w.drin(nx, ny)) return;
  const z = w.i(nx, ny);
  if (w.begehbar(z) && !w.tuerAuf[z] && w.boden[z] !== FLACH && w.land[z] === u.v) w.geheZu(u, nx, ny);
}

function anGebaeude(w: Welt, g: Gebaeude, x: number, y: number): boolean {
  const d = def(g.typ);
  return x >= g.x - 1 && y >= g.y - 1 && x <= g.x + d.b && y <= g.y + d.t && w.gebAuf[w.i(x, y)] === 0;
}

function platzAnBaustelle(w: Welt, g: Gebaeude, salz: number): number {
  const d = def(g.typ), felder: number[] = [];
  for (let y = -1; y <= d.t; y++) for (let x = -1; x <= d.b; x++) {
    if (x >= 0 && y >= 0 && x < d.b && y < d.t) continue;
    if (!w.drin(g.x + x, g.y + y)) continue;
    const k = w.i(g.x + x, g.y + y);
    if (w.begehbar(k) && !w.tuerAuf[k] && w.wege.verbunden(k, w.i(g.tx, g.ty))) felder.push(k);
  }
  return felder.length ? felder[(salz * 7) % felder.length]! : w.i(g.tx, g.ty);
}

/** Ein Arbeitstakt an der Baustelle; false = nichts zu tun (Material fehlt) */
function baue(w: Welt, g: Gebaeude): boolean {
  const d = def(g.typ);
  if (g.eben < 1) {
    g.eben = Math.min(1, g.eben + 1 / (d.b * d.t * 11));
    if (w.takt % 5 === 0 || g.eben >= 1) {
      for (let y = 0; y <= d.t; y++) for (let x = 0; x < d.b; x++) {
        if (y === d.t && x !== d.b >> 1) continue;
        const k = w.i(g.x + x, g.y + y);
        w.hoehe[k]! += (g.zielhoehe - w.hoehe[k]!) * (g.eben >= 1 ? 1 : 0.12);
      }
      w.gelaendeNeu++;
    }
    return true;
  }
  if (g.vorrat <= 0) {
    if (g.ein[W.brett]! > 0) { g.ein[W.brett]!--; g.verbautB++; }
    else if (g.ein[W.stein]! > 0) { g.ein[W.stein]!--; g.verbautS++; }
    else return false;
    g.vorrat = BAUZEIT;
  }
  g.vorrat--; g.fort++;
  // Ein guter oder schlechter Vogt am Bau: hin und wieder ein Handgriff mehr oder weniger
  const e = g.bezirk ? einfluss(w, g, 'bau') : 0;
  if (e && w.takt % 20 < Math.abs(e) / 5 && g.vorrat > 0) { const q = e > 0 ? 1 : -1; g.fort += q; g.vorrat -= q; }
  if (g.fort >= (d.brett + d.stein) * BAUZEIT) stelleFertig(w, g);
  return true;
}

export function stelleFertig(w: Welt, g: Gebaeude): void {
  const d = def(g.typ);
  g.fertig = true; g.eben = 1; g.fort = (d.brett + d.stein) * BAUZEIT; g.vorrat = 0;
  for (const m of [W.brett, W.stein]) if (g.ein[m]! > 0) { w.legeAb(g.tx, g.ty, m, g.ein[m]!); g.ein[m] = 0; }
  w.voelker[g.v]!.gebaut++;
  if (g.typ === 'vogtei') gruendeDorf(w, g);
  ordneBezirke(w, g.v);
  w.melde({ t: 'fertig', x: g.tx, y: g.ty, v: g.v, text: d.name });
}

// ---------- Sammler ----------
function arbeite(w: Welt, u: Einheit, t: Extract<Einheit['tun'], { a: 'arbeit' }>): void {
  const g = w.gebaeude.get(u.heim);
  if (!g) { brichAb(w, u); return; }
  const d = def(g.typ);
  if (t.s === 0) {
    if (!bewege(w, u)) return;
    const zx = t.ziel % w.b, zy = (t.ziel / w.b) | 0;
    const nah = d.ziel === 'fels' || d.ziel === 'baum' ? Math.abs(u.x - zx) <= 1 && Math.abs(u.y - zy) <= 1 : steht(u, zx, zy);
    if (!nah) { if (!w.geheZu(u, zx, zy, d.ziel === 'fels' || d.ziel === 'baum')) { t.s = 2; w.belegt[t.ziel] = 0; g.rast = 60; } return; }
    t.s = 1;
    const volk = w.voelker[u.v]!;
    t.z = dorfDauer(w, g, dauerFuer(volk, d.beruf, d.dauer!)) * (w.winter() && !stammVon(volk).eisfest && (d.ziel === 'fisch' || d.ziel === 'wasser') ? 2 : 1);
    return;
  }
  if (t.s === 1) {
    if (t.z % 14 === 0) w.melde({ t: d.ziel === 'baum' ? 'hacken' : d.ziel === 'fels' ? 'picken' : 'arbeit', x: u.x, y: u.y, v: u.v });
    if (--t.z > 0) return;
    const k = t.ziel, x = k % w.b, y = (k / w.b) | 0;
    w.belegt[k] = 0;
    if (d.ziel === 'baum' && w.baum[k]! >= AUSGEWACHSEN) { w.baum[k] = 0; u.traegt = W.stamm; w.bewuchsNeu++; w.melde({ t: 'baumfall', x, y, v: u.v }); }
    else if (d.ziel === 'fels' && w.fels[k]! > 0) { w.fels[k]!--; u.traegt = W.stein; w.bewuchsNeu++; }
    else if (d.ziel === 'pflanzen' && w.baum[k] === 0 && w.gebAuf[k] === 0 && !w.tuerAuf[k]) { w.baum[k] = 1; w.bewuchsNeu++; }
    else if (d.ziel === 'fisch') { const q = w.uferWasser(x, y, true); if (q >= 0) { w.fisch[q]!--; u.traegt = W.fisch; } }
    else if (d.ziel === 'wasser') u.traegt = W.wasser;
    else if (d.ziel === 'feld') {
      if (w.feld[k] === 4) {
        w.feld[k] = 0; w.bewuchsNeu++;
        const n = ernte(w, k);
        if (n > 0) u.traegt = W.korn;
        if (n > 1) { g.aus[W.korn]!++; w.voelker[g.v]!.erzeugt[W.korn]!++; }
      }
      else if (w.feld[k] === 0 && w.baum[k] === 0 && w.gebAuf[k] === 0 && !w.tuerAuf[k]) { w.feld[k] = saatgut(w, g, k); w.bewuchsNeu++; }
    }
    t.s = 2;
    return;
  }
  if (!bewege(w, u)) return;
  if (!steht(u, g.tx, g.ty)) {
    if (!w.geheZu(u, g.tx, g.ty)) { brichAb(w, u); u.heim = 0; g.arbeiter = 0; }
    return;
  }
  if (u.traegt >= 0) { g.aus[u.traegt]!++; w.voelker[g.v]!.erzeugt[u.traegt]!++; u.traegt = -1; }
  u.innen = g.id; u.tun = null; g.rast = d.ziel === 'feld' ? 4 : 14;
}

function sucheZiel(w: Welt, g: Gebaeude, d: GebDef): number {
  const r = d.radius!;
  let best = -1, bw = 1e9, felder = 0;
  const kalt = w.winter();
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    const x = g.ax + dx, y = g.ay + dy;
    if (dx * dx + dy * dy > r * r || !w.drin(x, y)) continue;
    const k = w.i(x, y);
    if (d.ziel === 'feld' && w.feld[k]! > 0) felder++;
    if (w.belegt[k]) continue;
    let wert = Math.hypot(x - g.tx, y - g.ty) + w.zufall.naechste() * 2;
    switch (d.ziel) {
      case 'baum': if (w.baum[k]! < AUSGEWACHSEN) continue; break;
      case 'fels': if (!w.fels[k]) continue; break;
      case 'pflanzen':
        if (kalt || w.boden[k] !== GRAS || w.baum[k] || w.fels[k] || w.feld[k] || w.gebAuf[k] || w.tuerAuf[k] || w.stapelAuf.has(k)) continue;
        if (w.viertel[k] || (x + y * 2) % 3 === 0 || nebenTuer(w, x, y) || w.pfad[k]! > 90) continue;
        wert = w.zufall.naechste() * 12;
        break;
      case 'fisch': if (w.uferWasser(x, y, true) < 0) continue; break;
      case 'wasser': if (w.uferWasser(x, y, false) < 0) continue; break;
      case 'feld':
        if (w.feld[k] === 4) { wert -= 20; break; }
        if (kalt || w.viertel[k] || w.feld[k] || w.boden[k] !== GRAS || w.baum[k] || w.fels[k] || w.gebAuf[k] || w.tuerAuf[k] || w.stapelAuf.has(k)) continue;
        if (nebenTuer(w, x, y) || w.pfad[k]! > 140 || w.land[k] !== g.v) continue;
        wert += 6 - w.guete[k]! * 0.03;
        break;
    }
    if (wert < bw) { bw = wert; best = k; }
  }
  if (d.ziel === 'feld' && best >= 0 && w.feld[best] !== 4 && felder >= 22) return -1;
  if (best >= 0 && !w.wege.verbunden(w.i(g.tx, g.ty), best, d.ziel === 'fels' || d.ziel === 'baum')) return -1;
  return best;
}

function nebenTuer(w: Welt, x: number, y: number): boolean {
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (w.drin(x + dx, y + dy) && w.tuerAuf[w.i(x + dx, y + dy)]) return true;
  return false;
}

// ---------- Geologe und Grenzgänger ----------
function erkunde(w: Welt, u: Einheit, t: Extract<Einheit['tun'], { a: 'erkunden' }>): void {
  const bit = 1 << u.v;
  if (t.ziel < 0) {
    let best = -1, bw = 1e9;
    for (let dy = -8; dy <= 8; dy++) for (let dx = -8; dx <= 8; dx++) {
      if (dx * dx + dy * dy > 64 || !w.drin(t.ax + dx, t.ay + dy)) continue;
      const k = w.i(t.ax + dx, t.ay + dy);
      if (w.boden[k] !== BERG || w.kundig[k]! & bit || w.belegt[k] || !w.begehbar(k)) continue;
      const wert = Math.hypot(t.ax + dx - u.x, t.ay + dy - u.y) + w.zufall.naechste() * 4;
      if (wert < bw) { bw = wert; best = k; }
    }
    if (best < 0 || !w.geheZu(u, best % w.b, (best / w.b) | 0)) { u.tun = null; w.melde({ t: 'erkundet', x: u.x, y: u.y, v: u.v }); return; }
    t.ziel = best; t.s = 0; w.belegt[best] = 1;
    return;
  }
  if (t.s === 0) {
    if (!bewege(w, u)) return;
    if (w.i(u.x, u.y) !== t.ziel) { w.belegt[t.ziel] = 0; t.ziel = -1; if (++t.z > 5) u.tun = null; return; }
    t.s = 1; t.z = 35;
    return;
  }
  if (t.z % 12 === 0) w.melde({ t: 'picken', x: u.x, y: u.y, v: u.v });
  if (--t.z > 0) return;
  w.belegt[t.ziel] = 0; t.ziel = -1; t.z = 0;
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (w.drin(u.x + dx, u.y + dy)) w.kundig[w.i(u.x + dx, u.y + dy)]! |= bit;
  w.landNeu++;
}

function stecke(w: Welt, u: Einheit, t: Extract<Einheit['tun'], { a: 'abstecken' }>): void {
  if (t.ziel < 0) {
    let best = -1, bw = 1e9;
    for (let dy = -8; dy <= 8; dy++) for (let dx = -8; dx <= 8; dx++) {
      const x = t.ax + dx, y = t.ay + dy;
      if (dx * dx + dy * dy > 64 || x < 1 || y < 1 || x >= w.b - 1 || y >= w.h - 1) continue;
      const k = w.i(x, y);
      if (w.land[k] !== -1 || w.belegt[k] || !w.begehbar(k) || w.boden[k]! <= FLACH) continue;
      let grenzt = false;
      for (let q = 0; q < 4 && !grenzt; q++) if (w.land[k + [1, -1, w.b, -w.b][q]!] === u.v) grenzt = true;
      if (!grenzt) continue;
      const wert = Math.hypot(x - u.x, y - u.y) * 0.6 + Math.hypot(dx, dy) * 0.5 + w.zufall.naechste();
      if (wert < bw) { bw = wert; best = k; }
    }
    if (best < 0 || !w.geheZu(u, best % w.b, (best / w.b) | 0)) { u.tun = null; w.melde({ t: 'abgesteckt', x: u.x, y: u.y, v: u.v }); return; }
    t.ziel = best; t.s = 0; w.belegt[best] = 1;
    return;
  }
  if (t.s === 0) {
    if (!bewege(w, u)) return;
    if (w.i(u.x, u.y) !== t.ziel) { w.belegt[t.ziel] = 0; t.ziel = -1; if (++t.z > 5) u.tun = null; return; }
    t.s = 1; t.z = 45;
    return;
  }
  if (t.z % 15 === 0) w.melde({ t: 'arbeit', x: u.x, y: u.y, v: u.v });
  if (--t.z > 0) return;
  w.belegt[t.ziel] = 0; t.ziel = -1; t.z = 0;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    if (!w.drin(u.x + dx, u.y + dy)) continue;
    const k = w.i(u.x + dx, u.y + dy);
    if (w.land[k] === -1) { w.land[k] = u.v; w.gesteckt[k] = u.v + 1; }
  }
  w.landNeu++;
}

// ---------- Gebäude ----------
const summe = (l: number[]): number => { let s = 0; for (const n of l) s += n; return s; };

/** Sicherheitsnetz gegen die Abwärtsspirale: Ein ausgeblutetes Volk bekommt langsam Zulauf und etwas Baustoff */
function notvorrat(w: Welt, g: Gebaeude): void {
  const v = w.voelker[g.v]!;
  if ((w.takt + g.id) % 150 !== 0 || v.besiegt || w.burgVon(g.v) !== g) return;
  let traeger = 0;
  for (const u of w.einheiten.values()) if (u.v === g.v && u.beruf === 'traeger') traeger++;
  if (traeger < 14) w.neueEinheit('traeger', g.v, g.tx, g.ty);
  if ((w.takt + g.id) % 300 !== 0) return;
  const l = w.zaehleWaren(g.v);
  if (l[W.brett]! < 3) g.aus[W.brett]!++;
  if (l[W.stein]! < 3) g.aus[W.stein]!++;
}

export function taktGebaeude(w: Welt, g: Gebaeude): void {
  if (!g.fertig) return;
  const d = def(g.typ);
  switch (d.art) {
    case 'burg': notvorrat(w, g); return;
    case 'lager': taktDorf(w, g); return;
    case 'haus':
      taktHaus(w, g); return;
    case 'sammeln': {
      const u = w.einheiten.get(g.arbeiter);
      if (!u) { g.arbeiter = 0; g.meldung = 'Wartet auf Arbeiter'; g.auslastung *= 0.998; return; }
      const taetig = u.tun?.a === 'arbeit';
      g.auslastung += ((taetig ? 1 : 0) - g.auslastung) * 0.002;
      if (u.innen !== g.id) return;
      if (g.rast > 0) { g.rast--; return; }
      if (g.pause) { g.meldung = 'Pausiert'; g.rast = 20; return; }
      if (summe(g.aus) >= AUSLAGER) { g.meldung = 'Lager voll'; g.rast = 15; return; }
      const z = sucheZiel(w, g, d);
      if (z < 0) {
        g.meldung = w.winter() && (d.ziel === 'feld' || d.ziel === 'pflanzen') ? 'Winterruhe' : d.ziel === 'feld' ? '' : KEINZIEL[d.ziel!]!;
        g.rast = 40;
        return;
      }
      g.meldung = '';
      u.innen = 0; u.x = u.zx = g.tx; u.y = u.zy = g.ty; u.t = 0;
      u.tun = { a: 'arbeit', ziel: z, s: 0, z: 0 };
      w.belegt[z] = 1;
      return;
    }
    case 'werkstatt': case 'mine': case 'schrein': werke(w, g, d); return;
    case 'kaserne': bildeAus(w, g); return;
    case 'markt': taktMarkt(w, g); return;
    case 'boote': taktBootshaus(w, g); return;
    default: return;
  }
}
const KEINZIEL: Record<string, string> = {
  baum: 'Keine ausgewachsenen Bäume', fels: 'Keine Felsen mehr', fisch: 'Keine Fische', wasser: 'Kein Wasser in der Nähe',
  pflanzen: 'Kein Platz für Bäume', feld: 'Kein Platz für Felder',
};

function werke(w: Welt, g: Gebaeude, d: GebDef): void {
  const u = w.einheiten.get(g.arbeiter);
  if (!u) { g.arbeiter = 0; g.meldung = 'Wartet auf Arbeiter'; g.auslastung *= 0.998; return; }
  if (u.innen !== g.id) return;
  g.auslastung += ((g.laeuft ? 1 : 0) - g.auslastung) * 0.002;
  if (g.laeuft) {
    if (g.z % 16 === 0) w.melde({ t: d.art === 'mine' ? 'picken' : d.beruf === 'schmied' ? 'schmieden' : d.beruf === 'saeger' ? 'saegen' : 'arbeit', x: g.tx, y: g.ty, v: g.v });
    if (--g.z > 0) return;
    g.laeuft = false;
    const volk = w.voelker[g.v]!;
    if (d.art === 'schrein') { volk.gunst = Math.min(150, volk.gunst + 5); w.melde({ t: 'gunst', x: g.tx, y: g.ty, v: g.v }); return; }
    if (g.produkt >= 0) { g.aus[g.produkt]!++; volk.erzeugt[g.produkt]!++; g.produkt = -1; return; }
    if (d.art === 'mine' && !foerdere(w, g, d)) return;
    for (const [n, m] of Object.entries(d.aus!)) { g.aus[W[n as Ware]]! += m!; volk.erzeugt[W[n as Ware]]! += m!; }
    if (g.typ === 'schweinehof') duenge(w, g);
    return;
  }
  if (g.rast > 0) { g.rast--; return; }
  if (g.pause) { g.meldung = 'Pausiert'; g.rast = 20; return; }
  if (summe(g.aus) >= AUSLAGER) { g.meldung = 'Lager voll'; g.rast = 10; return; }
  if (d.art === 'schrein' && w.voelker[g.v]!.gunst >= 150) { g.meldung = 'Der Wettergeist ist satt'; g.rast = 40; return; }
  if (d.art === 'mine') {
    if (g.schichten <= 0) {
      const essen = [W[d.liebling!], ...NAHRUNG.map((n) => W[n])].find((k) => g.ein[k]! > 0);
      if (essen === undefined) { g.meldung = 'Braucht Nahrung'; g.rast = 8; return; }
      g.ein[essen]!--; g.schichten = essen === W[d.liebling!] ? 4 : 2;
    }
    g.schichten--;
  } else {
    for (const [n, m] of Object.entries(d.ein!)) if (g.ein[W[n as Ware]]! < m!) { g.meldung = 'Wartet auf Waren'; g.rast = 5; return; }
    if (g.typ === 'werkzeugschmiede') {
      const p = waehleWerkzeug(w, g.v);
      if (p < 0) { g.meldung = 'Kein Werkzeug gebraucht'; g.rast = 30; return; }
      g.produkt = p;
    } else if (g.typ === 'waffenschmiede') {
      const v = w.voelker[g.v]!;
      v.schmiedeZaehler += v.anteilSchwert;
      if (v.schmiedeZaehler >= 1) { v.schmiedeZaehler -= 1; g.produkt = W.schwert; } else g.produkt = W.bogen;
    }
    for (const [n, m] of Object.entries(d.ein!)) g.ein[W[n as Ware]]! -= m!;
  }
  g.meldung = ''; g.laeuft = true; g.z = dorfDauer(w, g, dauerFuer(w.voelker[g.v]!, d.beruf, d.dauer!));
}

function foerdere(w: Welt, g: Gebaeude, d: GebDef): boolean {
  const r = d.radius!, felder: number[] = [];
  for (let dy = -r; dy <= r + 1; dy++) for (let dx = -r; dx <= r + 1; dx++) {
    if (!w.drin(g.x + dx, g.y + dy)) continue;
    const k = w.i(g.x + dx, g.y + dy);
    if (w.erz[k] === d.erz && w.erzMenge[k]! > 0) felder.push(k);
  }
  if (felder.length === 0) { g.meldung = 'Erschöpft: kein Erz mehr'; g.rast = 200; g.schichten++; return false; }
  // dünne Adern liefern manchmal taubes Gestein
  if (w.zufall.naechste() > 0.45 + felder.length * 0.07) { g.meldung = 'Taubes Gestein'; return false; }
  w.erzMenge[felder[w.zufall.ganz(felder.length)]!]!--;
  return true;
}

export function erzNahe(w: Welt, x: number, y: number, sorte: number): number {
  let s = 0;
  for (let dy = -3; dy <= 4; dy++) for (let dx = -3; dx <= 4; dx++) {
    if (!w.drin(x + dx, y + dy)) continue;
    const k = w.i(x + dx, y + dy);
    if (w.erz[k] === sorte) s += w.erzMenge[k]!;
  }
  return s;
}

function waehleWerkzeug(w: Welt, v: number): number {
  const volk = w.voelker[v]!;
  for (const n of WERKZEUGE) if (volk.auftrag[W[n]]! > 0) { volk.auftrag[W[n]]!--; return W[n]; }
  if (!volk.auto) return -1;
  const da = w.zaehleWaren(v);
  const fehlt = new Array<number>(WZAHL).fill(0);
  for (const g of w.gebaeude.values()) {
    if (g.v !== v) continue;
    const d = def(g.typ);
    if (g.typ === 'werkzeugschmiede' && g.produkt >= 0) da[g.produkt]!++;
    const b = d.beruf;
    const wz = b ? BERUFE[b].werkzeug : undefined;
    if (wz && !g.arbeiter) fehlt[W[wz]]!++;
  }
  let best = -1, bw = 0;
  for (const n of WERKZEUGE) {
    const mind = n === 'schaufel' ? 0 : 1; // ein Stück Vorrat
    const f = fehlt[W[n]]! + mind - da[W[n]]!;
    if (f > bw) { bw = f; best = W[n]; }
  }
  return best;
}

// ---------- Kaserne ----------
function bildeAus(w: Welt, g: Gebaeude): void {
  const volk = w.voelker[g.v]!;
  if (g.rekrut) {
    const u = w.einheiten.get(g.rekrut);
    if (!u) { g.rekrut = 0; return; }
    if (u.innen !== g.id) return;
    if (--g.z > 0) return;
    w.einheiten.delete(u.id);
    const s = w.neueEinheit(g.rekrutBogen ? 'bogen' : 'schwert', g.v, g.tx, g.ty, g.rekrutStufe);
    const p = w.freiesFeldNahe(g.tx, g.ty + 2, 3);
    w.geheZu(s, p % w.b, (p / w.b) | 0);
    g.rekrut = 0;
    w.melde({ t: 'rekrut', x: g.tx, y: g.ty, v: g.v });
    return;
  }
  if (g.rast > 0) { g.rast--; return; }
  g.rast = 10;
  if (g.pause) { g.meldung = 'Pausiert'; return; }
  const s = g.ein[W.schwert]!, b = g.ein[W.bogen]!;
  if (s + b === 0) { g.meldung = 'Wartet auf Waffen'; return; }
  const frei: Einheit[] = [];
  let traeger = 0;
  for (const u of w.einheiten.values()) if (u.v === g.v && u.beruf === 'traeger') { traeger++; if (!u.tun && !u.innen) frei.push(u); }
  if (traeger <= volk.reserve || frei.length === 0) { g.meldung = 'Zu wenige Siedler'; return; }
  const u = naechste(w, frei, g.tx, g.ty);
  if (!u) return;
  g.meldung = '';
  const bogen = b > s;
  g.ein[bogen ? W.bogen : W.schwert]!--;
  g.rekrutBogen = bogen;
  g.rekrutStufe = Math.min(volk.ausbildung, g.ein[W.gold]!);
  g.ein[W.gold]! -= g.rekrutStufe;
  g.rekrut = u.id;
  g.z = def(g.typ).dauer!;
  u.tun = { a: 'einziehen', zu: g.id };
}

function naechste(w: Welt, liste: Einheit[], x: number, y: number): Einheit | null {
  let best: Einheit | null = null, bd = 1e9;
  const ziel = w.i(x, y);
  for (const u of liste) {
    const d = (u.x - x) ** 2 + (u.y - y) ** 2;
    if (d < bd && w.wege.verbunden(w.i(u.x, u.y), ziel)) { bd = d; best = u; }
  }
  return best;
}

// ---------- Verteilung ----------
interface Angebot { q: Quelle; x: number; y: number; frei: number; lager: boolean }
interface Bedarf { g: Gebaeude; waren: number[]; rang: number }

export function verteile(w: Welt, volk: Volk): void {
  const v = volk.id;
  const angebot: Angebot[][] = Array.from({ length: WZAHL }, () => []);
  const bedarf: Bedarf[] = [];
  const lager: { g: Gebaeude; platz: number }[] = [];
  let vorrat: number[] | undefined;
  const baustellen: Gebaeude[] = [], ohneArbeiter: Gebaeude[] = [];

  for (const g of w.gebaeude.values()) {
    if (g.v !== v) continue;
    const d = def(g.typ);
    const alsLager = istLager(g.typ);
    if (!g.fertig) {
      baustellen.push(g);
      for (const [m, soll] of [[W.brett, d.brett], [W.stein, d.stein]] as const) {
        const verbaut = m === W.brett ? g.verbautB : g.verbautS;
        const offen = soll - verbaut - g.ein[m]! - g.kommt[m]!;
        for (let k = 0; k < offen; k++) bedarf.push({ g, waren: [m], rang: (g.vorrang ? -50 : d.art === 'haus' ? -5 : 0) + Math.min(1.2, (k + soll - offen) * 0.4) + g.id * 0.0002 });
      }
      continue;
    }
    for (let k = 0; k < WZAHL; k++) {
      const frei = g.aus[k]! - g.resv[k]!;
      if (frei > 0) angebot[k]!.push({ q: { g: g.id }, x: g.tx, y: g.ty, frei, lager: alsLager });
    }
    if (alsLager) {
      lager.push({ g, platz: g.typ === 'burg' ? 1e6 : lagerPlatz(g) - summe(g.aus) - summe(g.kommt) });
    }
    if (d.beruf && !g.arbeiter) ohneArbeiter.push(g);
    if (g.pause) continue;
    const vor = g.vorrang ? -50 : 0;
    if (d.art === 'haus') {
      // Wohnen kommt nach der Arbeit: erst Betriebe, dann der Ausbau
      for (const b of hausBedarf(g)) for (let k = 0; k < b.n; k++) bedarf.push({ g, waren: b.waren, rang: vor + 9 + k });
    } else if (d.art === 'mine') {
      const essen = NAHRUNG.map((n) => W[n]);
      const da = essen.reduce((s, k) => s + g.ein[k]! + g.kommt[k]!, 0);
      const wahl = [W[d.liebling!], ...essen.filter((k) => k !== W[d.liebling!])];
      if (g.arbeiter) for (let k = da; k < 5; k++) bedarf.push({ g, waren: wahl, rang: vor + 1 + k * 1.5 });
    } else if (d.art === 'kaserne') {
      const offen = 4;
      for (const m of [W.schwert, W.bogen]) for (let k = g.ein[m]! + g.kommt[m]!; k < offen; k++) bedarf.push({ g, waren: [m], rang: vor + k });
      if (volk.ausbildung > 0) for (let k = g.ein[W.gold]! + g.kommt[W.gold]!; k < 6; k++) bedarf.push({ g, waren: [W.gold], rang: vor + k });
    } else if (d.art === 'markt') {
      const h = g.handel, n = h && (tausch(h.gib, h.nimm, w, v) ?? tausch(h.gib, h.nimm));
      if (!g.arbeiter || !h || !n) continue;
      vorrat ??= w.zaehleWaren(v);
      const frei = vorrat[h.gib]! - h.behalte;
      for (let k = g.ein[h.gib]! + g.kommt[h.gib]!, q = 0; k < n.gib * 2 && q < frei; k++, q++) bedarf.push({ g, waren: [h.gib], rang: vor + 4 + k * 0.5 });
    } else if (d.ein) {
      if (!g.arbeiter) continue;
      if (g.typ === 'werkzeugschmiede' && g.meldung === 'Kein Werkzeug gebraucht') continue;
      for (const n of Object.keys(d.ein)) {
        const m = W[n as Ware];
        for (let k = g.ein[m]! + g.kommt[m]!; k < EINLAGER; k++) bedarf.push({ g, waren: [m], rang: vor + 1 + k * 1.5 });
      }
    }
  }
  for (const s of w.stapel.values()) {
    if (s.n - s.resv > 0 && w.land[w.i(s.x, s.y)] === v) angebot[s.w]!.push({ q: { p: s.id }, x: s.x, y: s.y, frei: s.n - s.resv, lager: false });
  }

  const traeger: Einheit[] = [], arbeitslos: Einheit[] = [], bauleute: Einheit[] = [];
  for (const u of w.einheiten.values()) {
    if (u.v !== v || u.tun || u.innen) continue;
    if (u.beruf === 'traeger') traeger.push(u);
    else if (u.beruf === 'bauarbeiter') { if (!u.ruhe) bauleute.push(u); }
    else if (!u.heim) arbeitslos.push(u);
  }
  const vergib = (u: Einheit): void => { traeger.splice(traeger.indexOf(u), 1); };

  besetze(w, ohneArbeiter, arbeitslos, traeger, angebot, vergib);
  // Bei genug freien Händen fängt einer sofort mit der Straße an, sonst gehen Häuser vor
  if (bauleute.length > 2) schickePflasterer(w, v, bauleute, 1);
  schickeBauleute(w, baustellen, bauleute);
  schickePflasterer(w, v, bauleute);

  bedarf.sort((a, b) => a.rang - b.rang);
  for (const b of bedarf) {
    if (traeger.length === 0) return;
    for (const m of b.waren) {
      const q = besteQuelle(w, angebot[m]!, b.g.tx, b.g.ty);
      if (!q) continue;
      const u = naechste(w, traeger, q.x, q.y);
      if (!u) break;
      hole(w, u, q, m, b.g); vergib(u);
      break;
    }
  }
  // Überschuss ins Lager, damit die Betriebe weiterarbeiten können
  if (lager.length === 0) return;
  let rest = traeger.length - 2;
  for (let m = 0; m < WZAHL && rest > 0; m++) for (const a of angebot[m]!) {
    while (!a.lager && a.frei > 0 && rest > 0) {
      let ziel: { g: Gebaeude; platz: number } | null = null, bd = 1e9;
      for (const l of lager) {
        if (l.platz <= 0) continue;
        const dd = (l.g.tx - a.x) ** 2 + (l.g.ty - a.y) ** 2;
        if (dd < bd && w.wege.verbunden(w.i(a.x, a.y), w.i(l.g.tx, l.g.ty))) { bd = dd; ziel = l; }
      }
      const u = ziel && naechste(w, traeger, a.x, a.y);
      if (!ziel || !u) break;
      hole(w, u, a, m, ziel.g); vergib(u); ziel.platz--; rest--;
    }
  }
}

function hole(w: Welt, u: Einheit, a: Angebot, m: number, zu: Gebaeude): void {
  a.frei--;
  if ('g' in a.q) w.gebaeude.get(a.q.g)!.resv[m]!++; else w.stapel.get(a.q.p)!.resv++;
  zu.kommt[m]!++;
  u.weg = [];
  u.tun = { a: 'holen', w: m, von: a.q, zu: zu.id, s: 0 };
}

function besteQuelle(w: Welt, liste: Angebot[], x: number, y: number): Angebot | null {
  let best: Angebot | null = null, bd = 1e9;
  const ziel = w.i(x, y);
  for (const a of liste) {
    if (a.frei <= 0) continue;
    const d = Math.hypot(a.x - x, a.y - y) + (a.lager ? 3 : 0);
    if (d < bd && w.wege.verbunden(w.i(a.x, a.y), ziel)) { bd = d; best = a; }
  }
  return best;
}

function besetze(
  w: Welt, leer: Gebaeude[], arbeitslos: Einheit[], traeger: Einheit[], angebot: Angebot[][], vergib: (u: Einheit) => void,
): void {
  leer.sort((a, b) => (b.vorrang ? 1 : 0) - (a.vorrang ? 1 : 0) || a.id - b.id);
  for (const g of leer) {
    const beruf = def(g.typ).beruf!;
    const da = naechste(w, arbeitslos.filter((u) => u.beruf === beruf), g.tx, g.ty);
    if (da) {
      arbeitslos.splice(arbeitslos.indexOf(da), 1);
      da.heim = g.id; g.arbeiter = da.id; da.weg = [];
      da.tun = { a: 'einziehen', zu: g.id };
      continue;
    }
    if (traeger.length === 0) return;
    const wz = BERUFE[beruf].werkzeug;
    let von: Angebot | null = null;
    if (wz) {
      von = besteQuelle(w, angebot[W[wz]]!, g.tx, g.ty);
      if (!von) { g.meldung = `Es fehlt Werkzeug: ${wz === 'axt' ? 'Axt' : wz === 'saege' ? 'Säge' : wz === 'picke' ? 'Spitzhacke' : wz === 'hammer' ? 'Hammer' : wz === 'sense' ? 'Sense' : 'Angel'}`; continue; }
    }
    const u = naechste(w, traeger, von ? von.x : g.tx, von ? von.y : g.ty);
    if (!u) continue;
    macheZu(w, u, beruf, von, g.id);
    g.arbeiter = u.id;
    vergib(u);
  }
}

function macheZu(w: Welt, u: Einheit, beruf: Beruf, von: Angebot | null, zu: number): void {
  const wz = BERUFE[beruf].werkzeug;
  if (von) { von.frei--; if ('g' in von.q) w.gebaeude.get(von.q.g)!.resv[W[wz!]]!++; else w.stapel.get(von.q.p)!.resv++; }
  u.weg = [];
  u.tun = { a: 'werden', beruf, w: wz ? W[wz] : -1, von: von ? von.q : null, zu };
}

/** Spezialist ohne Gebäude (Bauarbeiter, Geologe, Grenzgänger). Gibt den Hinderungsgrund oder '' */
export function werbeSpezialist(w: Welt, v: number, beruf: Beruf): string {
  const traeger: Einheit[] = [];
  for (const u of w.einheiten.values()) if (u.v === v && u.beruf === 'traeger' && !u.tun && !u.innen) traeger.push(u);
  if (traeger.length === 0) return 'Kein freier Träger';
  const wz = BERUFE[beruf].werkzeug;
  if (!wz) { traeger[0]!.weg = []; traeger[0]!.beruf = beruf; return ''; }
  const m = W[wz];
  const liste: Angebot[] = [];
  for (const g of w.gebaeude.values()) if (g.v === v && g.fertig && g.aus[m]! > g.resv[m]!) liste.push({ q: { g: g.id }, x: g.tx, y: g.ty, frei: 1, lager: true });
  for (const s of w.stapel.values()) if (s.w === m && s.n > s.resv && w.land[w.i(s.x, s.y)] === v) liste.push({ q: { p: s.id }, x: s.x, y: s.y, frei: 1, lager: false });
  if (liste.length === 0) return `Es fehlt Werkzeug (${WAREN[m]})`;
  const q = besteQuelle(w, liste, traeger[0]!.x, traeger[0]!.y);
  const u = q && naechste(w, traeger, q.x, q.y);
  if (!q || !u) return 'Kein Weg';
  macheZu(w, u, beruf, q, 0);
  return '';
}

function schickeBauleute(w: Welt, stellen: Gebaeude[], leute: Einheit[]): void {
  if (leute.length === 0 || stellen.length === 0) return;
  const anz = new Map<number, number>();
  for (const u of w.einheiten.values()) if (u.tun?.a === 'bauen') anz.set(u.tun.zu, (anz.get(u.tun.zu) ?? 0) + 1);
  stellen.sort((a, b) => (b.vorrang ? 1 : 0) - (a.vorrang ? 1 : 0) || a.id - b.id);
  for (let runde = 0; runde < 3; runde++) for (const g of stellen) {
    if (leute.length === 0) return;
    const d = def(g.typ);
    if ((anz.get(g.id) ?? 0) > runde || runde >= (d.b * d.t > 6 ? 3 : 2)) continue;
    const arbeit = g.eben < 1 || g.vorrat > 0 || g.ein[W.brett]! + g.ein[W.stein]! + g.kommt[W.brett]! + g.kommt[W.stein]! > 0;
    if (!arbeit) continue;
    const u = naechste(w, leute, g.tx, g.ty);
    if (!u) continue;
    leute.splice(leute.indexOf(u), 1);
    u.weg = []; u.tun = { a: 'bauen', zu: g.id, s: 0, leer: 0 };
    anz.set(g.id, (anz.get(g.id) ?? 0) + 1);
  }
}
