// Soldaten, Belagerung, Türme und Heilung.
import { BOGENWEITE, SCHADEN, SCHLAG, def } from './daten.ts';
import { maxLp, stammVon, truppeVon } from './staemme.ts';
import type { Einheit, Gebaeude, Volk } from './typen.ts';
import type { Welt } from './welt.ts';
import { bandeNahe, ortVonNr, triffBande } from './wildnis.ts';
import { begleite } from './handel.ts';
import { bewege } from './wirtschaft.ts';

const SICHT = 8;
const MARSCH = 0.21;
// Eigene Truppen der Völker
const WEITER = 1.5, SPEER = 2, FLEGEL = 0.72, SCHILD = 0.75;

const abstand = (a: { x: number; y: number }, b: { x: number; y: number }): number => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));

function schaden(w: Welt, u: Einheit): number {
  let s = SCHADEN[u.beruf as 'schwert'][u.stufe]! * (stammVon(w.voelker[u.v]!).schaden[u.beruf] ?? 1);
  if (w.voelker[u.v]!.mutBis > w.takt) s *= 1.33;
  if (u.beruf !== 'hauptmann' && hauptmannNahe(w, u)) s *= 1.2;
  if (w.land[w.i(u.x, u.y)] === u.v) s *= 1.1; // Heimvorteil
  return s * w.zufall.zwischen(0.8, 1.2);
}

function hauptmannNahe(w: Welt, u: Einheit): boolean {
  for (const h of w.hauptleute) if (h.v === u.v && !h.innen && Math.hypot(h.x - u.x, h.y - u.y) < 7) return true;
  return false;
}

export function treffe(w: Welt, von: Einheit | null, ziel: Einheit, s: number, pfeil = false): void {
  ziel.lp -= pfeil && truppeVon(w, ziel) === 3 ? s * SCHILD : s;
  if (von && !ziel.feind && !(ziel.ordre && !ziel.ordre.frei)) ziel.feind = von.id;
  if (ziel.lp <= 0 && w.einheiten.has(ziel.id)) {
    if (von) w.voelker[von.v]!.besiegte++;
    w.sterben(ziel);
  }
}

export function taktSoldat(w: Welt, u: Einheit): void {
  if (u.cd > 0) u.cd--;
  if (u.ruhe > 0) u.ruhe--;
  if (u.innen) { if ((w.takt + u.id) % 40 === 0 && u.lp < maxLp(w, u)) u.lp = Math.min(maxLp(w, u), u.lp + 1.5); return; }

  if (u.tun) {
    if (u.tun.a !== 'einziehen') { u.tun = null; return; }
    const g = w.gebaeude.get(u.tun.zu);
    if (!g || g.v !== u.v) { u.tun = null; return; }
    if (!bewege(w, u, MARSCH)) return;
    if (u.x === g.tx && u.y === g.ty) { zieheEin(w, u, g); return; }
    if (!w.geheZu(u, g.tx, g.ty)) u.tun = null;
    return;
  }

  // Ziel suchen
  if ((w.takt + u.id) % 5 === 0) sucheFeind(w, u);
  const feind = u.feind ? w.einheiten.get(u.feind) : undefined;
  if (u.feind && (!feind || feind.innen || feind.v === u.v)) u.feind = 0;
  if (feind && u.feind) { kaempfe(w, u, feind); return; }

  if (u.verteidigt) {
    // Ausfall beendet: zurück in den Turm
    const g = w.gebaeude.get(u.verteidigt);
    u.verteidigt = 0;
    if (g && g.v === u.v && g.besatzung.length < def(g.typ).besatzung!) { u.tun = { a: 'einziehen', zu: g.id }; u.weg = []; return; }
  }

  if (!u.jagd && !u.belagert && !u.geleit && (!u.ordre || u.ordre.frei) && (w.takt + u.id) % 10 === 0) { const o = bandeNahe(w, u, 9); if (o) u.jagd = o.id; }
  if (u.jagd) { jage(w, u); return; }
  if (u.belagert) { belagere(w, u); return; }

  if (u.geleit && !u.ordre) begleite(w, u);
  const steht = bewege(w, u, MARSCH);
  if (u.ordre) {
    if (!steht) return;
    if (abstand(u, u.ordre) === 0 || u.ruhe > 0) { if (abstand(u, u.ordre) <= 2) u.ordre = null; return; }
    if (!w.geheZu(u, u.ordre.x, u.ordre.y)) {
      const p = w.drin(u.ordre.x, u.ordre.y) ? w.freiesFeldNahe(u.ordre.x, u.ordre.y, 3) : -1;
      if (p < 0 || p === w.i(u.ordre.x, u.ordre.y) || !w.geheZu(u, p % w.b, (p / w.b) | 0)) u.ordre = null;
      else { u.ordre.x = p % w.b; u.ordre.y = (p / w.b) | 0; }
    }
    return;
  }
  if (steht) {
    // nicht zu zweit auf einem Feld und nicht auf Türen stehen
    const k = w.i(u.x, u.y);
    const anderer = w.soldatAuf.get(k);
    if ((anderer !== undefined && anderer !== u.id) || w.tuerAuf[k] || w.gebAuf[k]) {
      const p = w.freiesFeldNahe(u.x, u.y, 2);
      if (!w.soldatAuf.has(p)) w.geheZu(u, p % w.b, (p / w.b) | 0);
    }
  }
}

function sucheFeind(w: Welt, u: Einheit): void {
  if (u.ordre && !u.ordre.frei) { u.feind = 0; return; }
  const alt = u.feind ? w.einheiten.get(u.feind) : undefined;
  if (alt && abstand(alt, u) <= 1) return;
  let best = 0, bd = u.verteidigt ? 5 : SICHT + 0.5;
  for (const f of w.soldatenDraussen) {
    if (f.v === u.v || f.lp <= 0) continue;
    const d = Math.hypot(f.x - u.x, f.y - u.y);
    if (d < bd) { bd = d; best = f.id; }
  }
  u.feind = best;
  if (best || u.belagert || u.verteidigt || u.geleit) return;
  // feindliche Wehrbauten in der Nähe angreifen, wenn auf dem Marsch oder im Feindesland
  const fremd = w.land[w.i(u.x, u.y)] !== u.v;
  if (!fremd && !u.ordre) return;
  let gd = 9;
  for (const g of w.gebaeude.values()) {
    if (g.v === u.v || !g.fertig || !w.istWehr(g)) continue;
    const d = Math.hypot(g.tx - u.x, g.ty - u.y);
    if (d < gd) { gd = d; u.belagert = g.id; }
  }
}

function kaempfe(w: Welt, u: Einheit, f: Einheit): void {
  const d = Math.hypot(f.x - u.x, f.y - u.y);
  const truppe = truppeVon(w, u);
  if (u.beruf === 'bogen' && d <= BOGENWEITE + (truppe === 0 ? WEITER : 0) && d > 1.5) {
    if (u.t > 0) { bewege(w, u, MARSCH); return; }
    u.weg = [];
    if (u.cd === 0) {
      u.cd = SCHLAG.bogen;
      w.melde({ t: 'pfeil', x: u.x, y: u.y, x2: f.x, y2: f.y, v: u.v });
      if (w.zufall.naechste() < 0.82) treffe(w, u, f, schaden(w, u), true);
    }
    return;
  }
  if (abstand(u, f) <= (truppe === 1 ? SPEER : 1)) {
    if (u.t > 0) { bewege(w, u, MARSCH); return; }
    u.weg = [];
    if (u.cd === 0) {
      u.cd = SCHLAG[u.beruf as 'schwert'];
      w.melde({ t: 'schlag', x: (u.x + f.x) / 2, y: (u.y + f.y) / 2, v: u.v });
      const s = schaden(w, u) * (u.beruf === 'bogen' ? 0.6 : 1);
      if (truppe === 2) for (const z of w.soldatenDraussen) if (z !== f && z.v !== u.v && z.lp > 0 && abstand(u, z) <= 1) { treffe(w, u, z, s * FLEGEL); break; }
      treffe(w, u, f, s);
    }
    return;
  }
  const steht = bewege(w, u, MARSCH);
  if (u.ruhe > 0) return;
  if (steht || (w.takt + u.id) % 10 === 0) {
    if (!w.geheZu(u, f.x, f.y, true)) { u.feind = 0; u.weg = []; u.ruhe = 15; } else u.ruhe = 4;
  }
}

/** Auf Räuber oder Wölfe losgehen, wo immer sie gerade sind */
function jage(w: Welt, u: Einheit): void {
  const o = ortVonNr(w, u.jagd!), b = o?.bande;
  if (!o || !b || o.leer) { delete u.jagd; u.weg = []; return; }
  if (!bewege(w, u, MARSCH)) return;
  const d = Math.hypot(b.x - u.x, b.y - u.y), weit = u.beruf === 'bogen' ? BOGENWEITE + (truppeVon(w, u) === 0 ? WEITER : 0) : truppeVon(w, u) === 1 ? SPEER + 0.5 : 1.9;
  if (d <= weit) {
    if (u.cd > 0) return;
    u.cd = SCHLAG[u.beruf as 'schwert'];
    const nah = u.beruf !== 'bogen' || d < 1.9;
    w.melde(nah ? { t: 'schlag', x: (u.x + b.x) / 2, y: (u.y + b.y) / 2, v: u.v } : { t: 'pfeil', x: u.x, y: u.y, x2: b.x, y2: b.y, v: u.v });
    if (nah || w.zufall.naechste() < 0.82) triffBande(w, u.v, o, schaden(w, u) * (nah && u.beruf === 'bogen' ? 0.6 : 1));
    return;
  }
  if (u.ruhe > 0) return;
  u.ruhe = 8;
  // Im Kreis um die Bande verteilen
  const a = u.id * 2.4, r = u.beruf === 'bogen' ? 4 : 1, x = b.x + Math.round(Math.cos(a) * r), y = b.y + Math.round(Math.sin(a) * r);
  if ((w.drin(x, y) && w.begehbar(w.i(x, y)) && w.geheZu(u, x, y)) || w.geheZu(u, b.x, b.y, true)) { if (b.s && u.weg.length > 5) u.weg = u.weg.slice(-5); return; }
  delete u.jagd;
}

function belagere(w: Welt, u: Einheit): void {
  const g = w.gebaeude.get(u.belagert);
  if (!g || g.v === u.v || !g.fertig || !w.istWehr(g)) { u.belagert = 0; return; }
  if (!bewege(w, u, MARSCH)) return;
  const d = Math.hypot(u.x - g.tx, u.y - g.ty);
  if (u.beruf === 'bogen' ? d > 4 : d > 1.5) {
    if (u.ruhe > 0) return;
    if (u.beruf === 'bogen' || !w.geheZu(u, g.tx, g.ty, true)) {
      const p = w.freiesFeldNahe(g.tx, g.ty + 1, 3);
      if (!w.geheZu(u, p % w.b, (p / w.b) | 0)) u.belagert = 0;
    }
    u.ruhe = 12;
    return;
  }
  g.alarm = w.takt;
  if (u.cd > 0) return;
  // jemand verteidigt draußen? Dann kümmert sich sucheFeind darum
  if (g.besatzung.length > 0) {
    for (const f of w.soldatenDraussen) if (f.verteidigt === g.id && f.v === g.v) return;
    const raus = g.besatzung.find((id) => w.einheiten.get(id)?.beruf !== 'bogen') ?? g.besatzung[0]!;
    g.besatzung = g.besatzung.filter((id) => id !== raus);
    const f = w.einheiten.get(raus);
    if (f) { f.innen = 0; f.x = f.zx = g.tx; f.y = f.zy = g.ty; f.t = 0; f.weg = []; f.feind = u.id; f.verteidigt = g.id; f.cd = 6; }
    u.cd = 8;
    return;
  }
  for (const f of w.soldatenDraussen) if (f.verteidigt === g.id && f.v === g.v) return;
  if (d > 1.5) { w.geheZu(u, g.tx, g.ty, true); return; }
  erobere(w, u, g);
}

function erobere(w: Welt, u: Einheit, g: Gebaeude): void {
  const alt = g.v;
  g.v = u.v;
  g.kommt.fill(0); g.resv.fill(0);
  g.sollS = 1; g.sollB = 0;
  u.belagert = 0; u.ordre = null;
  for (const s of w.einheiten.values()) if (s.belagert === g.id) s.belagert = 0;
  u.tun = null;
  zieheEin(w, u, g);
  { const s = w.voelker[u.v]!; s.erobert = (s.erobert ?? 0) + 1; }
  w.melde({ t: 'erobert', x: g.tx, y: g.ty, v: u.v, n: alt, text: def(g.typ).name });
  w.rechneGebiet();
}

function zieheEin(w: Welt, u: Einheit, g: Gebaeude): void {
  u.tun = null; u.weg = []; u.t = 0; u.ordre = null; u.feind = 0; u.belagert = 0; u.verteidigt = 0;
  if (g.besatzung.length >= def(g.typ).besatzung!) return;
  u.innen = g.id; u.x = u.zx = g.tx; u.y = u.zy = g.ty;
  const leer = g.besatzung.length === 0;
  g.besatzung.push(u.id);
  if (leer && g.typ !== 'burg') { w.rechneGebiet(); w.melde({ t: 'besetzt', x: g.tx, y: g.ty, v: g.v, text: def(g.typ).name }); }
}

/** Besatzung anfordern oder entlassen, Bogenschützen schießen, Heiler heilen */
export function versorgeTuerme(w: Welt, volk: Volk): void {
  const v = volk.id;
  const frei: Einheit[] = [];
  const kommt = new Map<number, { s: number; b: number }>();
  for (const u of w.einheiten.values()) {
    if (u.v !== v || u.innen) continue;
    if (u.beruf !== 'schwert' && u.beruf !== 'bogen') continue;
    if (u.tun?.a === 'einziehen' || u.verteidigt) {
      const id = u.tun?.a === 'einziehen' ? u.tun.zu : u.verteidigt;
      const q = kommt.get(id) ?? { s: 0, b: 0 };
      if (u.beruf === 'schwert') q.s++; else q.b++;
      kommt.set(id, q);
    } else if (!u.tun && !u.feind && !u.ordre && !u.belagert && !u.geleit && !u.jagd && w.land[w.i(u.x, u.y)] === v) frei.push(u);
  }
  for (const g of w.gebaeude.values()) {
    if (g.v !== v || !g.fertig) continue;
    if (g.typ === 'heiler') { heile(w, g); continue; }
    if (!w.istWehr(g)) continue;
    let s = 0, b = 0;
    for (const id of g.besatzung) { const u = w.einheiten.get(id); if (u?.beruf === 'bogen') b++; else s++; }
    if (b > 0) schiesse(w, g, b);
    const q = kommt.get(g.id) ?? { s: 0, b: 0 };
    if (w.takt - g.alarm < 100) continue;
    // zu viele: einen entlassen, aber nie den letzten
    if (s > g.sollS && s + b > 1) { entlasse(w, g, 'schwert'); s--; } else if (b > g.sollB && s + b > 1) { entlasse(w, g, 'bogen'); b--; }
    for (const [beruf, fehlt] of [['schwert', g.sollS - s - q.s], ['bogen', g.sollB - b - q.b]] as const) {
      for (let k = 0; k < fehlt; k++) {
        let best: Einheit | null = null, bd = 1e9;
        for (const u of frei) {
          // notfalls besetzt auch ein Bogenschütze einen leeren Turm
          if (u.beruf !== beruf && !(s + b + q.s + q.b === 0)) continue;
          const d = Math.hypot(u.x - g.tx, u.y - g.ty) + (u.beruf === beruf ? 0 : 30) + u.stufe * 6;
          if (d < bd && w.wege.verbunden(w.i(u.x, u.y), w.i(g.tx, g.ty))) { bd = d; best = u; }
        }
        if (!best) break;
        frei.splice(frei.indexOf(best), 1);
        best.weg = []; best.tun = { a: 'einziehen', zu: g.id };
        if (beruf === 'schwert') q.s++; else q.b++;
      }
    }
  }
}

function entlasse(w: Welt, g: Gebaeude, beruf: string): void {
  const id = g.besatzung.find((q) => (w.einheiten.get(q)?.beruf === 'bogen') === (beruf === 'bogen'));
  if (id === undefined) return;
  g.besatzung = g.besatzung.filter((q) => q !== id);
  const u = w.einheiten.get(id);
  if (!u) return;
  u.innen = 0; u.x = u.zx = g.tx; u.y = u.zy = g.ty; u.t = 0;
  const p = w.freiesFeldNahe(g.tx, g.ty + 2, 3);
  w.geheZu(u, p % w.b, (p / w.b) | 0);
}

function schiesse(w: Welt, g: Gebaeude, n: number): void {
  const ziele: { f: Einheit; d: number }[] = [];
  for (const f of w.soldatenDraussen) {
    if (f.v === g.v) continue;
    const d = Math.hypot(f.x - g.tx, f.y - g.ty);
    if (d < BOGENWEITE + 2.5) ziele.push({ f, d });
  }
  if (!ziele.length) {
    const o = w.orte.find((q) => !q.leer && q.bande && Math.hypot(q.bande.x - g.tx, q.bande.y - g.ty) < BOGENWEITE + 2.5);
    if (o) { w.melde({ t: 'pfeil', x: g.tx, y: g.ty - 1, x2: o.bande!.x, y2: o.bande!.y, v: g.v, n: 3 }); triffBande(w, g.v, o, SCHADEN.bogen[1]! * n); }
    return;
  }
  ziele.sort((a, b) => a.d - b.d);
  for (let k = 0; k < n && ziele.length > 0; k++) {
    const { f } = ziele[k % Math.min(ziele.length, 3)]!;
    if (!w.einheiten.has(f.id)) continue;
    w.melde({ t: 'pfeil', x: g.tx, y: g.ty - 1, x2: f.x, y2: f.y, v: g.v, n: 3 });
    treffe(w, null, f, SCHADEN.bogen[1]! * w.zufall.zwischen(0.8, 1.2), true);
  }
}

function heile(w: Welt, g: Gebaeude): void {
  const h = w.einheiten.get(g.arbeiter);
  if (!h || h.innen !== g.id || g.pause) return;
  let n = 0;
  for (const u of w.einheiten.values()) {
    if (u.v !== g.v || u.innen) continue;
    if (u.beruf !== 'schwert' && u.beruf !== 'bogen' && u.beruf !== 'hauptmann') continue;
    if (u.lp >= maxLp(w, u) || Math.hypot(u.x - g.tx, u.y - g.ty) > def(g.typ).radius!) continue;
    u.lp = Math.min(maxLp(w, u), u.lp + 8);
    w.melde({ t: 'heilung', x: u.x, y: u.y, v: u.v });
    if (++n >= 4) break;
  }
  g.meldung = n ? '' : 'Niemand verwundet';
}
