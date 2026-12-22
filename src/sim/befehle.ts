// Alle Eingriffe von Mensch und Computer laufen durch diese eine Stelle. Rückgabe: '' = ausgeführt, sonst der Grund.
import { BERUFE, W, WUNDER, def, istSoldat } from './daten.ts';
import type { Einheit } from './typen.ts';
import type { Befehl } from './typen.ts';
import type { Welt } from './welt.ts';
import { KLEE, KLEEBLUETE } from './acker.ts';
import { AUSGEWACHSEN } from './karte.ts';
import { planeStrasse, setzeGeleit, setzeHandel } from './handel.ts';
import { ortVonNr, schenke } from './wildnis.ts';
import { waehleVogt } from './dorf.ts';
import { legeHof, maleViertel } from './viertel.ts';
import { brichAb, werbeSpezialist } from './wirtschaft.ts';

export function fuehreAus(w: Welt, v: number, b: Befehl): string {
  const volk = w.voelker[v]!;
  if (volk.besiegt) return 'Besiegt';
  const eigen = (id: number) => { const g = w.gebaeude.get(id); return g && g.v === v ? g : null; };
  const leute = (ids: number[]): Einheit[] => ids.map((i) => w.einheiten.get(i)).filter((u): u is Einheit => !!u && u.v === v && !u.innen);

  switch (b.a) {
    case 'bauen': {
      if (b.typ === 'burg') return 'Nicht baubar';
      const grund = w.bauplatz(b.typ, v, b.x, b.y);
      if (grund) return grund;
      w.stelleHin(b.typ, v, b.x, b.y);
      return '';
    }
    case 'abreissen': {
      const g = eigen(b.g);
      if (!g) return 'Nicht dein Gebäude';
      if (g.typ === 'burg') return 'Die Stammburg bleibt stehen';
      w.entferne(g, false);
      return '';
    }
    case 'pause': { const g = eigen(b.g); if (!g) return 'Nicht dein Gebäude'; g.pause = !g.pause; g.rast = 0; return ''; }
    case 'vorrang': { const g = eigen(b.g); if (!g) return 'Nicht dein Gebäude'; g.vorrang = !g.vorrang; return ''; }
    case 'arbeitsort': {
      const g = eigen(b.g);
      if (!g || def(g.typ).art !== 'sammeln') return 'Kein Arbeitsgebiet';
      const dx = b.x - g.tx, dy = b.y - g.ty, d = Math.hypot(dx, dy), max = 16;
      const f = d > max ? max / d : 1;
      g.ax = Math.round(g.tx + dx * f); g.ay = Math.round(g.ty + dy * f); g.rast = 0;
      return d > max ? 'Weiter weg geht nicht, Arbeitsgebiet an den Rand gesetzt' : '';
    }
    case 'besatzung': {
      const g = eigen(b.g);
      if (!g || !w.istWehr(g)) return 'Kein Wehrbau';
      const max = def(g.typ).besatzung!;
      g.sollS = Math.max(0, Math.min(max, b.s)); g.sollB = Math.max(0, Math.min(max - g.sollS, b.b));
      if (g.sollS + g.sollB === 0) g.sollS = 1;
      return '';
    }
    case 'spezialist': {
      if (b.beruf !== 'bauarbeiter' && b.beruf !== 'geologe' && b.beruf !== 'pionier' && b.beruf !== 'kundschafter') return 'Kein Spezialist';
      if (b.n > 0) return werbeSpezialist(w, v, b.beruf);
      let weg: Einheit | null = null;
      for (const u of w.einheiten.values()) if (u.v === v && u.beruf === b.beruf && (!weg || (weg.tun && !u.tun))) weg = u;
      if (!weg) return `Kein ${BERUFE[b.beruf].name} da`;
      brichAb(w, weg);
      weg.beruf = 'traeger';
      const wz = BERUFE[b.beruf].werkzeug; if (wz) w.legeAb(weg.x, weg.y, W[wz]);
      return '';
    }
    case 'schicke': {
      if (!w.drin(b.x, b.y)) return 'Außerhalb der Karte';
      const l = leute(b.ids);
      const felder = spirale(w, b.x, b.y, l.length);
      if (!stelleAuf(l, felder, w, b.x, b.y)) l.sort((p, q) => Math.hypot(p.x - b.x, p.y - b.y) - Math.hypot(q.x - b.x, q.y - b.y));
      l.forEach((u, k) => {
        const f = felder[k] ?? w.i(b.x, b.y), x = f % w.b, y = (f / w.b) | 0;
        if (istSoldat(u.beruf)) {
          delete u.jagd; delete u.geleit; u.tun = null; u.weg = []; u.feind = 0; u.belagert = 0; u.verteidigt = 0; u.ruhe = 0; u.ordre = { x, y, frei: b.frei };
        } else if (u.beruf === 'kundschafter') {
          brichAb(w, u); u.tun = { a: 'kundschaften', ax: b.x, ay: b.y, s: 0, z: 0 };
        } else if (u.beruf === 'geologe' || u.beruf === 'pionier') {
          brichAb(w, u);
          u.tun = { a: u.beruf === 'geologe' ? 'erkunden' : 'abstecken', ax: b.x, ay: b.y, ziel: -1, s: 0, z: 0 };
        }
      });
      return l.length ? '' : 'Niemand ausgewählt';
    }
    case 'angreifen': {
      const g = w.gebaeude.get(b.g);
      if (!g || g.v === v || !w.istWehr(g) || !g.fertig) return 'Nur fertige feindliche Wehrbauten können erobert werden';
      const l = leute(b.ids).filter((u) => istSoldat(u.beruf));
      for (const u of l) { delete u.jagd; delete u.geleit; u.tun = null; u.weg = []; u.feind = 0; u.ordre = null; u.verteidigt = 0; u.ruhe = 0; u.belagert = g.id; }
      return l.length ? '' : 'Keine Soldaten ausgewählt';
    }
    case 'jagen': {
      const o = ortVonNr(w, b.o);
      if (!o?.bande || o.leer) return 'Hier gibt es nichts zu bekämpfen';
      const l = leute(b.ids).filter((u) => istSoldat(u.beruf));
      for (const u of l) { delete u.geleit; u.tun = null; u.weg = []; u.feind = 0; u.ordre = null; u.belagert = 0; u.verteidigt = 0; u.ruhe = 0; u.jagd = o.id; }
      return l.length ? '' : 'Keine freien Soldaten';
    }
    case 'schenken': { const o = ortVonNr(w, b.o); return o ? schenke(w, v, o) : 'Kein Dorf'; }
    case 'halt':
      for (const u of leute(b.ids)) { if (istSoldat(u.beruf)) { delete u.jagd; delete u.geleit; u.tun = null; u.weg = []; u.ordre = null; u.feind = 0; u.belagert = 0; } else brichAb(w, u); }
      return '';
    case 'werkzeug': volk.auftrag[b.w] = Math.max(0, Math.min(20, volk.auftrag[b.w]! + b.n)); return '';
    case 'auto': volk.auto = b.an; return '';
    case 'waffen': volk.anteilSchwert = Math.max(0, Math.min(1, b.anteil)); return '';
    case 'ausbildung': volk.ausbildung = Math.max(0, Math.min(2, Math.round(b.stufe))); return '';
    case 'hauptmann': {
      for (const u of w.einheiten.values()) if (u.v === v && u.beruf === 'hauptmann') return 'Dein Hauptmann lebt noch';
      let burg = null;
      for (const g of w.gebaeude.values()) if (g.v === v && g.typ === 'burg') burg = g;
      if (!burg) return 'Ohne Stammburg kein Hauptmann';
      if (burg.aus[W.gold]! - burg.resv[W.gold]! < 4) return 'Kostet 4 Gold in der Stammburg';
      burg.aus[W.gold]! -= 4;
      w.neueEinheit('hauptmann', v, burg.tx, burg.ty);
      return '';
    }
    case 'strasse': return b.von >= 0 && b.nach >= 0 && b.von < w.n && b.nach < w.n ? planeStrasse(w, v, b.von, b.nach, b.weg) : 'Außerhalb der Karte';
    case 'handel': { const g = eigen(b.g); return g ? setzeHandel(w, g, b.gib, b.nimm, b.behalte) : 'Nicht dein Gebäude'; }
    case 'anbau': { const g = eigen(b.g); if (!g || def(g.typ).ziel !== 'feld') return 'Kein Kornhof'; g.anbau = Math.max(0, Math.min(2, Math.round(b.art))); return ''; }
    case 'viertel': return w.drin(b.x, b.y) ? maleViertel(w, v, b.x, b.y, b.r, b.weg) : 'Außerhalb der Karte';
    case 'vogt': { const g = eigen(b.g); return g ? waehleVogt(w, g, Math.round(b.i)) : 'Nicht dein Gebäude'; }
    case 'hof': { const g = eigen(b.g); return g ? legeHof(w, g, Math.round(b.art)) : 'Nicht dein Gebäude'; }
    case 'geleit': { const g = eigen(b.g); return g ? setzeGeleit(g, b.n) : 'Nicht dein Gebäude'; }
    case 'wunder': return wirke(w, v, b.id);
  }
}

/** Ab vier Soldaten: Schwerter nach vorn, Hauptmann in die Mitte, Bögen nach hinten. Sortiert Leute und Felder passend zueinander */
function stelleAuf(l: Einheit[], felder: number[], w: Welt, x: number, y: number): boolean {
  if (l.length < 4 || felder.length < l.length || !l.every((u) => istSoldat(u.beruf))) return false;
  let dx = x - l.reduce((s, u) => s + u.x, 0) / l.length, dy = y - l.reduce((s, u) => s + u.y, 0) / l.length;
  const d = Math.hypot(dx, dy);
  if (d < 3) return false; // nur ein Schritt zur Seite: keine neue Richtung
  dx /= d; dy /= d;
  const vor = (px: number, py: number): number => px * dx + py * dy, quer = (px: number, py: number): number => px * dy - py * dx;
  const fv = (k: number): number => vor(k % w.b, (k / w.b) | 0), fq = (k: number): number => quer(k % w.b, (k / w.b) | 0);
  const rang = (u: Einheit): number => (u.beruf === 'schwert' ? 0 : u.beruf === 'hauptmann' ? 1 : 2);
  l.sort((p, q) => rang(p) - rang(q) || quer(p.x, p.y) - quer(q.x, q.y) || p.id - q.id);
  felder.sort((p, q) => fv(q) - fv(p) || p - q);
  // Innerhalb einer Gruppe geht jeder auf seine Seite, dann kreuzen sich die Wege nicht
  for (let a = 0; a < l.length;) {
    let e = a; while (e < l.length && rang(l[e]!) === rang(l[a]!)) e++;
    felder.splice(a, e - a, ...felder.slice(a, e).sort((p, q) => fq(p) - fq(q) || p - q)); a = e;
  }
  return true;
}

/** Freie Felder rund um ein Ziel, von innen nach außen */
export function spirale(w: Welt, x: number, y: number, n: number): number[] {
  const l: number[] = [];
  const zone = w.wege.zoneVon(w.i(x, y));
  for (let r = 0; r < 12 && l.length < n; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) !== r || !w.drin(x + dx, y + dy) || l.length >= n) continue;
    const k = w.i(x + dx, y + dy);
    if (w.begehbar(k) && !w.tuerAuf[k] && w.wege.zoneVon(k) === zone) l.push(k);
  }
  return l;
}

function wirke(w: Welt, v: number, id: string): string {
  const volk = w.voelker[v]!, wu = WUNDER.find((q) => q.id === id);
  if (!wu) return 'Unbekannt';
  if (volk.gunst < wu.gunst) return `Dafür brauchst du ${wu.gunst} Gunst`;
  if (id === 'frost') { if (w.eis) return 'Es ist schon alles gefroren'; w.frostBis = w.takt + 900; w.tauBis = 0; }
  if (id === 'tau') { if (!w.eis) return 'Es liegt kein Eis'; w.tauBis = w.takt + 900; w.frostBis = 0; }
  if (id === 'ernte') {
    for (let k = 0; k < w.n; k++) if (w.land[k] === v) {
      if (w.feld[k]! > 0) w.feld[k] = w.feld[k]! >= KLEE ? KLEEBLUETE : 4;
      if (w.baum[k]! > 0) w.baum[k] = AUSGEWACHSEN;
    }
    w.bewuchsNeu++;
  }
  if (id === 'mut') volk.mutBis = w.takt + 1200;
  volk.gunst -= wu.gunst;
  w.melde({ t: 'wunder', x: 0, y: 0, v, text: wu.name });
  return '';
}
