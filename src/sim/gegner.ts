// Computergegner. Er nutzt nur dieselben Befehle wie ein Mensch und bekommt keine geschenkten Waren.
import { kiKundschaft } from './wildnis.ts';
import { TYPEN, W, def, istSoldat } from './daten.ts';
import type { Typ } from './daten.ts';
import { BERG, FLACH, GRAS } from './karte.ts';
import { tausch } from './handel.ts';
import { gueteUm } from './acker.ts';
import { stammNr } from './staemme.ts';
import type { Einheit, Gebaeude, Volk } from './typen.ts';
import type { Welt } from './welt.ts';
import { erzNahe } from './wirtschaft.ts';
import { malVon, zielVon } from './ziele.ts';

interface Lage {
  anz: Record<Typ, number>; fertig: Record<Typ, number>; baustellen: number;
  waren: number[]; traegerFrei: number; traeger: number; bauleute: number;
  burg: Gebaeude | null; eigene: Gebaeude[];
  armee: Einheit[]; feinde: Einheit[]; einbrecher: Einheit[];
  hausRest: number; leute: number;
}

const TAKTUNG = [70, 32, 18];
const ERSTER_ANGRIFF = [9500, 6500, 4300];
const MINDESTHEER = [9, 10, 10];
const MAL_AB = [15000, 11000, 8000]; // so früh beginnt ein Gegner mit dem Grenzmal
const MAX_BAUSTELLEN = [2, 3, 4];

function lage(w: Welt, v: Volk): Lage {
  const anz = Object.fromEntries(TYPEN.map((t) => [t, 0])) as Record<Typ, number>;
  const l: Lage = {
    anz, fertig: { ...anz }, baustellen: 0, waren: w.zaehleWaren(v.id), traegerFrei: 0, traeger: 0, bauleute: 0,
    burg: null, eigene: [], armee: [], feinde: [], einbrecher: [], hausRest: 0, leute: 0,
  };
  for (const g of w.gebaeude.values()) {
    if (g.v !== v.id) continue;
    l.eigene.push(g); l.anz[g.typ]++;
    if (g.fertig) l.fertig[g.typ]++; else l.baustellen++;
    if (g.typ === 'burg') l.burg = g;
    l.hausRest += g.rest;
  }
  for (const u of w.einheiten.values()) {
    if (u.v === v.id) {
      l.leute++;
      if (u.beruf === 'traeger') { l.traeger++; if (!u.tun) l.traegerFrei++; }
      if (u.beruf === 'bauarbeiter') l.bauleute++;
      if (istSoldat(u.beruf) && !u.innen && u.tun?.a !== 'einziehen' && !u.verteidigt) l.armee.push(u);
    } else if (istSoldat(u.beruf) && !u.innen) {
      l.feinde.push(u);
      if (w.land[w.i(u.x, u.y)] === v.id) l.einbrecher.push(u);
    }
  }
  return l;
}

export function taktGegner(w: Welt, v: Volk): void {
  const ki = v.ki!;
  if (w.takt < ki.naechst) return;
  ki.naechst = w.takt + TAKTUNG[ki.stufe]!;
  const l = lage(w, v);
  const nr = Math.floor(w.takt / TAKTUNG[ki.stufe]!);
  wirtschaften(w, v, l);
  kriegfuehren(w, v, l);
  if (nr % 6 === 0) { verwalten(w, v, l); kiKundschaft(w, v.id); }
}

// ---------- Aufbau ----------
/** Die Wunschliste von oben nach unten; das erste Fehlende wird gebaut */
function wunschliste(w: Welt, v: Volk, l: Lage): Typ[] {
  const a = l.anz, ki = v.ki!, nr = stammNr(v), gross: Typ = nr === 2 ? 'gutshof' : 'hausgross';
  const wehr = a.wachturm + a.wehrturm;
  const zivil = l.eigene.length - wehr - 1;
  const liste: Typ[] = [];
  const will = (t: Typ, n: number): void => { if (a[t] < n) liste.push(t); };
  const ausbau = (n: number): void => { if (wehr < n) liste.push(wehr % 3 === 2 && l.waren[W.stein]! > 14 ? 'wehrturm' : 'wachturm'); };

  // Wohnraum richtet sich nach freien Trägern
  if (l.traegerFrei < 6 && l.hausRest === 0 && l.fertig.saegewerk > 0) {
    liste.push(l.waren[W.brett]! > 14 && zivil > 22 ? gross : l.waren[W.brett]! > 8 && zivil > 10 ? 'hausmittel' : 'hausklein');
  }
  will('holzfaeller', 1); will('saegewerk', 1); will('steinmetz', 1); will('foerster', 1); will('holzfaeller', 2);
  ausbau(1);
  will('foerster', 2); will('holzfaeller', 3); will('steinmetz', 2); will('fischer', 1);
  ausbau(2);
  will('brunnen', 1); will('hof', 1); will('saegewerk', 2);
  ausbau(3);
  will('muehle', 1); will('baeckerei', 1); will('kohlemine', 1); will('eisenmine', 1); will('hof', 2);
  will('eisenschmelze', 1); will('waffenschmiede', 1); will('kaserne', 1); will('foerster', 3); will('fischer', 2); will('bootshaus', 1);
  ausbau(4);
  if (nr === 0) will('koehlerei', 1);
  if (nr === 1) will('teich', 1);
  will('schweinehof', 1); will('metzgerei', 1); will('kohlemine', 2); will('hof', 3); will('werkzeugschmiede', 1);
  will('brunnen', 2); will('holzfaeller', 4);
  ausbau(5);
  will('goldmine', 1); will('goldschmelze', 1); will('eisenmine', 2); will('heiler', 1); will('baeckerei', 2);
  ausbau(6);
  if (zielVon(w) === 'grenzmal' && w.takt > MAL_AB[ki.stufe]!) will('grenzmal', 1);
  if (zielVon(w) === 'wohlstand' && ki.stufe > 0 && w.takt > MAL_AB[ki.stufe]! && l.hausRest === 0 && l.baustellen < 2 && l.leute < 200) liste.push(zivil > 22 ? gross : 'hausmittel');
  if (ki.stufe > 0) {
    if (nr === 3) will('steinkreis', 1); else { will('brauerei', 1); will('schrein', 1); }
    if (nr === 0) { will('holzfaeller', 5); will('koehlerei', 2); } will('eisenschmelze', 2); will('waffenschmiede', 2); will('hof', 4); will('kohlemine', 3);
    will('fischer', 3); will('lager', 1); will('schweinehof', 2); will('metzgerei', 2);
    ausbau(8);
    will('markt', 1); will('vogtei', 1); will('garten', 2); will('dorfplatz', 1); will('linde', 2);
    will('hof', 5); will('kaserne', 2); will('muehle', 2); will('kohlemine', 4); will('eisenmine', 3); will('goldmine', 2);
    ausbau(12 + ki.stufe * 3);
    will('vogtei', 2);
  }
  // Bausteine gehen aus
  if (l.waren[W.stein]! < 6 && a.steinmine < 1 && a.steinmetz >= 1 && zivil > 8) liste.unshift('steinmine');
  void w;
  return liste;
}

function wirtschaften(w: Welt, v: Volk, l: Lage): void {
  const ki = v.ki!;
  if (!l.burg) return;
  let max = MAX_BAUSTELLEN[ki.stufe]!;
  if (l.waren[W.brett]! > 20) max += 2;
  if (l.baustellen >= max) return;
  // Baustoff für laufende Baustellen zuerst
  let offenB = 0, offenS = 0;
  for (const g of l.eigene) if (!g.fertig) {
    const d = def(g.typ);
    offenB += d.brett - g.verbautB - g.ein[W.brett]!; offenS += d.stein - g.verbautS - g.ein[W.stein]!;
  }
  const brett = l.waren[W.brett]! - offenB, stein = l.waren[W.stein]! - offenS;
  let versuche = 0;
  for (const t of wunschliste(w, v, l)) {
    const sperre = ki.merk[t] ?? 0;
    if (w.takt < sperre) continue;
    const d = def(t);
    if (brett < d.brett - 1 || stein < d.stein - 1) return; // sparen, statt Kleinkram vorzuziehen
    const p = suchePlatz(w, v, l, t);
    if (p) {
      if (w.befehl(v.id, { a: 'bauen', typ: t, x: p.x, y: p.y }) === '') {
        ki.merk.keinplatz = Math.max(0, (ki.merk.keinplatz ?? 0) - 1);
        return;
      }
    }
    ki.merk[t] = w.takt + 500;
    ki.merk.keinplatz = (ki.merk.keinplatz ?? 0) + 1;
    if (d.art === 'mine') ki.merk.sucheErz = d.erz!;
    // kein Platz: Land erweitern
    if (d.art !== 'turm' && (ki.merk.ausdehnen ?? 0) < w.takt && stein >= 2 && brett >= 1) {
      const q = suchePlatz(w, v, l, 'wachturm');
      if (q && l.eigene.filter((g) => !g.fertig && def(g.typ).art === 'turm').length < 2) {
        ki.merk.ausdehnen = w.takt + 450;
        if (w.befehl(v.id, { a: 'bauen', typ: 'wachturm', x: q.x, y: q.y }) === '') return;
      }
    }
    if (++versuche >= 3) return;
  }
}

function zaehle(w: Welt, x: number, y: number, r: number, f: (k: number) => number): number {
  let s = 0;
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    if (dx * dx + dy * dy <= r * r && w.drin(x + dx, y + dy)) s += f(w.i(x + dx, y + dy));
  }
  return s;
}

function suchePlatz(w: Welt, v: Volk, l: Lage, t: Typ): { x: number; y: number } | null {
  const d = def(t), burg = l.burg!, z = w.zufall;
  const platz: number[] = [];
  for (let k = 0; k < w.n; k++) if (w.land[k] === v.id && w.gebAuf[k] === 0 && w.boden[k]! > FLACH) platz.push(k);
  if (platz.length === 0) return null;
  const feind = w.starts.filter((_, i) => i !== v.id && w.voelker[i] && !w.voelker[i]!.besiegt);
  let best: { x: number; y: number } | null = null, bw = -1e9;
  const proben = Math.min(platz.length, d.art === 'mine' ? 2500 : 700);
  const start = z.ganz(platz.length), schritt = Math.max(1, Math.floor(platz.length / proben));
  const hofe = l.eigene.filter((g) => g.typ === 'hof');
  for (let q = 0; q < proben; q++) {
    const k = platz[(start + q * schritt) % platz.length]!;
    const x = k % w.b, y = (k / w.b) | 0;
    if (w.bauplatz(t, v.id, x, y) !== '') continue;
    const db = Math.hypot(x - burg.tx, y - burg.ty);
    let wert = -db * 0.35;
    switch (d.art) {
      case 'turm': {
        const r = d.radius!;
        const erzWahl = v.ki!.merk.sucheErz ?? 0;
        let neu = zaehle(w, x + 1, y + 1, r, (i) => {
          if (w.land[i] !== -1) return 0;
          const bo = w.boden[i]!;
          if (bo <= FLACH) return 0.05;
          if (bo === BERG) return erzWahl && w.erz[i] === erzWahl ? 3 : w.erz[i] ? 1.3 : 0.6;
          return 1;
        });
        if (neu < 30) continue;
        for (const f of feind) neu += Math.max(0, 60 - Math.hypot(f.x - x, f.y - y)) * 0.25;
        wert = neu * 0.3 - db * 0.15 + z.naechste() * 8;
        break;
      }
      case 'mine': {
        const e = erzNahe(w, x, y, d.erz!);
        if (e < 90) continue;
        wert += Math.min(e, 400) * 0.06;
        break;
      }
      case 'sammeln': {
        const mx = x + 1, my = y + 1;
        if (d.ziel === 'baum') { const n = zaehle(w, mx, my, 7, (i) => (w.baum[i]! > 0 ? 1 : 0)); if (n < 6) continue; wert += Math.min(n, 30); }
        if (d.ziel === 'pflanzen') {
          let nah = 99;
          for (const g of l.eigene) if (g.typ === 'holzfaeller') nah = Math.min(nah, Math.hypot(g.x - x, g.y - y));
          const frei = zaehle(w, mx, my, 6, (i) => (w.boden[i] === GRAS && !w.gebAuf[i] && !w.baum[i] ? 1 : 0));
          if (frei < 30) continue;
          wert += frei * 0.05 - nah * 2;
        }
        if (d.ziel === 'fels') { const n = zaehle(w, mx, my, 7, (i) => w.fels[i]!); if (n < 12) continue; wert += Math.min(n, 60) * 0.5; }
        if (d.ziel === 'fisch') { const n = zaehle(w, mx, my, 6, (i) => w.fisch[i]!); if (n < 15) continue; wert += Math.min(n, 90) * 0.2; }
        if (d.ziel === 'wasser') { const n = zaehle(w, mx, my, 5, (i) => (w.boden[i]! <= FLACH ? 1 : 0)); if (n < 2) continue; wert += Math.min(n, 12); }
        if (d.ziel === 'feld') {
          const n = zaehle(w, mx, my, 6, (i) => (w.boden[i] === GRAS && w.land[i] === v.id && !w.gebAuf[i] && !w.baum[i] && !w.fels[i] && !w.feld[i] ? 1 : 0));
          if (n < 45) continue;
          wert += n * 0.3 + (gueteUm(w, mx, my) - 50) * 0.25;
        }
        break;
      }
      case 'lager': {
        // Eine Vogtei lohnt sich, wo schon viel steht
        if (t !== 'vogtei') break;
        let n = 0; for (const g of l.eigene) if (Math.hypot(g.x - x, g.y - y) < d.radius!) n++;
        wert += n * 2; break;
      }
      case 'zier': {
        // dorthin, wo die meisten Häuser etwas davon haben
        const r = d.radius!; let n = 0;
        for (const g of l.eigene) if (def(g.typ).art === 'haus' && Math.hypot(g.x - x, g.y - y) < r - 1) n++;
        for (const g of l.eigene) if (g.typ === t && Math.hypot(g.x - x, g.y - y) < r) n--;
        if (n < 1) continue;
        wert += Math.min(n, 5) * 6; break;
      }
      case 'boote': wert += Math.min(60, zaehle(w, x + 1, y + 1, 11, (i) => Math.max(0, w.fisch[i]! - 1))) * 0.2; break;
      default: {
        // Felder und Ufer frei halten
        for (const h of hofe) { const dh = Math.hypot(h.x - x, h.y - y); if (dh < 6) wert -= (6 - dh) * 2.5; }
        wert -= zaehle(w, x + 1, y + 1, 3, (i) => (w.boden[i]! <= FLACH ? 0.4 : 0));
      }
    }
    if (d.art !== 'turm') for (const f of feind) { const df = Math.hypot(f.x - x, f.y - y); if (df < 40) wert -= (40 - df) * 0.4; }
    wert += z.naechste() * 1.5;
    if (wert > bw) { bw = wert; best = { x, y }; }
  }
  if (best && d.art === 'turm') v.ki!.merk.sucheErz = 0;
  return best;
}

function verwalten(w: Welt, v: Volk, l: Lage): void {
  const ki = v.ki!;
  v.reserve = Math.max(8, Math.round(l.eigene.length * 0.3));
  if (l.bauleute < 3 + ki.stufe && l.waren[W.hammer]! > 1 && l.traegerFrei > 4) w.befehl(v.id, { a: 'spezialist', beruf: 'bauarbeiter', n: 1 });
  v.ausbildung = zielVon(w) === 'wohlstand' && ki.stufe > 0 ? 0 : l.waren[W.gold]! > 6 ? 2 : 1;
  for (const g of l.eigene) {
    if (!g.fertig) continue;
    if (g.meldung.startsWith('Erschöpft') || g.meldung === 'Keine Felsen mehr') { w.befehl(v.id, { a: 'abreissen', g: g.id }); continue; }
    if (g.meldung === 'Keine ausgewachsenen Bäume' && g.auslastung < 0.05 && w.zufall.naechste() < 0.05 && l.anz.holzfaeller > 3) w.befehl(v.id, { a: 'abreissen', g: g.id });
    if (def(g.typ).art === 'turm' || g.typ === 'burg') {
      let nah = 1e9;
      for (const f of w.gebaeude.values()) if (f.v !== v.id && w.istWehr(f)) nah = Math.min(nah, Math.hypot(f.x - g.x, f.y - g.y));
      const reich = l.armee.length > 8;
      const s = g.typ === 'burg' ? (reich ? 3 : 2) : nah < 30 && reich ? 2 : 1, b = g.typ === 'burg' ? 2 : nah < 30 && reich ? 1 : 0;
      if (g.sollS !== s || g.sollB !== b) w.befehl(v.id, { a: 'besatzung', g: g.id, s, b });
    }
  }
  // Straßen von der Burg zu wichtigen Häusern, wenn Steine übrig sind
  if (l.burg && l.waren[W.stein]! > 40 && l.baustellen < 3 && (ki.merk.strasse ?? 0) < w.takt) {
    ki.merk.strasse = w.takt + 500;
    const l2 = l.eigene.filter((g) => g.fertig && g !== l.burg && Math.hypot(g.tx - l.burg!.tx, g.ty - l.burg!.ty) > 6);
    const g = l2.length ? l2[w.zufall.ganz(l2.length)]! : null;
    if (g) w.befehl(v.id, { a: 'strasse', von: w.i(l.burg.tx, l.burg.ty), nach: w.i(g.tx, g.ty), weg: false });
  }
  // Marktplatz: Überfluss gegen das, was am meisten fehlt
  const markt = l.eigene.find((g) => g.typ === 'markt' && g.fertig);
  if (markt && (ki.merk.markt ?? 0) < w.takt) {
    ki.merk.markt = w.takt + 900;
    let gib = -1, viel = 24;
    for (const m of [W.stamm, W.brett, W.stein, W.korn, W.fisch, W.brot, W.fleisch, W.kohle]) if (l.waren[m]! > viel) { viel = l.waren[m]!; gib = m; }
    const nimm = ([[W.stein, 10], [W.kohle, 6], [W.eisen, 5], [W.gold, 6]] as const).find(([m, n]) => m !== gib && l.waren[m]! < n && tausch(gib, m, w, v.id))?.[0] ?? -1;
    w.befehl(v.id, { a: 'handel', g: markt.id, gib: nimm < 0 ? -1 : gib, nimm, behalte: 16 });
    const schutz = ki.stufe > 0 && l.armee.length > 10 ? 2 : 0;
    if ((markt.geleit ?? 0) !== schutz) w.befehl(v.id, { a: 'geleit', g: markt.id, n: schutz });
  }
  if (l.waren[W.gold]! >= (zielVon(w) === 'wohlstand' && ki.stufe > 0 ? 26 : 8) && !w.hauptleute.some((h) => h.v === v.id)) w.befehl(v.id, { a: 'hauptmann' });
  if (v.gunst >= 15 && !w.winter() && ki.stufe > 0 && v.gunst > 90) w.befehl(v.id, { a: 'wunder', id: 'ernte' });
}

// ---------- Krieg ----------
function kriegfuehren(w: Welt, v: Volk, l: Lage): void {
  const ki = v.ki!;
  if (l.armee.length === 0) { ki.angriff = 0; return; }
  const kraft = (u: Einheit): number => (u.beruf === 'hauptmann' ? 3 : 1) * (1 + u.stufe * 0.4);
  const eigene = l.armee.reduce((s, u) => s + kraft(u), 0);

  // Abwehr geht vor
  if (l.einbrecher.length > 0) {
    const e = l.einbrecher[0]!;
    const ids = l.armee.filter((u) => !u.feind && !u.belagert && Math.hypot(u.x - e.x, u.y - e.y) < (ki.angriff ? 25 : 80)).map((u) => u.id);
    if (ids.length > 0 && (ki.merk.abwehr ?? 0) < w.takt) { ki.merk.abwehr = w.takt + 60; w.befehl(v.id, { a: 'schicke', ids, x: e.x, y: e.y, frei: true }); }
    if (!ki.angriff) return;
  }

  if (ki.angriff) {
    const ziel = w.gebaeude.get(ki.ziel);
    if (eigene < ki.angriff * 0.4) { rueckzug(w, v, l); return; }
    if (!ziel || ziel.v === v.id) {
      const neu = waehleZiel(w, v, l);
      if (!neu || eigene < ki.angriff * 0.55) { rueckzug(w, v, l); return; }
      ki.ziel = neu.id;
    }
    const ids = l.armee.filter((u) => !u.feind && u.belagert !== ki.ziel && !u.ordre).map((u) => u.id);
    if (ids.length) w.befehl(v.id, { a: 'angreifen', ids, g: ki.ziel });
    return;
  }

  // Hält ein anderer schon das Ziel, wird nicht mehr lange gewartet
  const eilig = w.voelker.some((q) => q.id !== v.id && !q.besiegt && !!q.haelt);
  if (w.takt < ERSTER_ANGRIFF[ki.stufe]! || (!eilig && w.takt < (ki.merk.pause ?? 0))) return;
  const noetig = MINDESTHEER[ki.stufe]! + ki.welle * (ki.stufe === 0 ? 1 : 2);
  if (eigene < (eilig ? 5 : Math.min(noetig, 30))) return;
  let ziel = waehleZiel(w, v, l);
  if (!ziel) {
    // kein Landweg: auf den Winter warten oder Frost erbitten
    if (!w.eis && v.gunst >= 30 && ki.stufe > 0) { w.befehl(v.id, { a: 'wunder', id: 'frost' }); ziel = waehleZiel(w, v, l); }
    if (!ziel) return;
  }
  // Übers Eis nur, wenn noch genug Winter bleibt oder es auch trocken geht
  ki.angriff = eigene; ki.ziel = ziel.id; ki.welle++;
  if (v.gunst >= 20) w.befehl(v.id, { a: 'wunder', id: 'mut' });
  w.befehl(v.id, { a: 'angreifen', ids: l.armee.map((u) => u.id), g: ziel.id });
}

function rueckzug(w: Welt, v: Volk, l: Lage): void {
  const ki = v.ki!;
  ki.angriff = 0; ki.ziel = 0;
  ki.merk.pause = w.takt + [2200, 1300, 800][ki.stufe]!;
  if (l.burg) w.befehl(v.id, { a: 'schicke', ids: l.armee.map((u) => u.id), x: l.burg.tx, y: l.burg.ty + 4, frei: false });
}

function waehleZiel(w: Welt, v: Volk, l: Lage): Gebaeude | null {
  let mx = 0, my = 0;
  for (const u of l.armee) { mx += u.x; my += u.y; }
  mx /= l.armee.length; my /= l.armee.length;
  const u0 = l.armee[0]!;
  let best: Gebaeude | null = null, bw = 1e9;
  const male = w.voelker.filter((q) => q.id !== v.id && !!q.haelt).map((q) => malVon(w, q.id)).filter((g) => !!g);
  for (const g of w.gebaeude.values()) {
    if (g.v === v.id || !g.fertig || !w.istWehr(g)) continue;
    if (!w.wege.verbunden(w.i(u0.x, u0.y), w.i(g.tx, g.ty))) continue;
    const verteidiger = g.besatzung.length + l.feinde.filter((f) => f.v === g.v && Math.hypot(f.x - g.tx, f.y - g.ty) < 10).length;
    const wert = Math.hypot(g.tx - mx, g.ty - my) + verteidiger * 2.2 - (g.typ === 'burg' ? 6 : 0)
      - (w.voelker[g.v]!.haelt ? 25 : 0) - (male.some((m) => m.v === g.v && Math.hypot(m.tx - g.tx, m.ty - g.ty) < 14) ? 30 : 0);
    if (wert < bw) { bw = wert; best = g; }
  }
  return best;
}

