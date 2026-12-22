// Der gesamte Spielzustand und der Takt. Ohne Grafik, reproduzierbar: gleiche Saat + gleiche Befehle = gleiche Partie.
import { STAEMME, stammNr, stammVon, verteileStaemme } from './staemme.ts';
import { DORFABSTAND, ordneBezirke } from './dorf.ts';
import { legeWildnis, ortStoert, taktWildnis } from './wildnis.ts';
import type { Ort } from './wildnis.ts';
import { raeumeHof, taktViertel } from './viertel.ts';
import { kapitelVon, pruefeAuftrag } from './feldzug.ts';
import { erholeKurse } from './handel.ts';
import { KLEE, bodenguete, erhole, wachseKlee } from './acker.ts';
import { liegeplatz } from './boote.ts';
import { malVon, pruefeZiele, zielVon } from './ziele.ts';
import type { Ziel } from './ziele.ts';
import {
  GEB, JAHR, LP, W, WINTER_AB, WZAHL, def, istSoldat,
} from './daten.ts';
import type { Beruf, Typ } from './daten.ts';
import { AUSGEWACHSEN, BERG, FLACH, GRAS, SAND, TIEF, GIPFEL, erzeugeKarte } from './karte.ts';
import type { Karte, Kartenart } from './karte.ts';
import type { Befehl, Einheit, Ereignis, Gebaeude, Stapel, Volk } from './typen.ts';
import { Wege } from './wege.ts';
import { Zufall } from './zufall.ts';
import { taktEinheit, taktGebaeude, verteile, brichAb } from './wirtschaft.ts';
import { taktSoldat, versorgeTuerme } from './kampf.ts';
import { taktGegner } from './gegner.ts';
import { fuehreAus } from './befehle.ts';

export interface Einstellung {
  art: Kartenart;
  saat: number;
  voelker: { ki: number | null; name?: string; stamm?: number }[]; // ki: null = Mensch, sonst Stärke 0..2
  groesse?: number;
  ziel?: Ziel;
  wildnis?: boolean; // Funde, freie Dörfer und Räuber; ohne Angabe überall außer im Feldzug
  kapitel?: number; // Feldzug: Nummer in KAPITEL
}

export class Welt {
  einst: Einstellung;
  b: number; h: number; n: number;
  hoehe: Float32Array; boden: Uint8Array; erz: Uint8Array; erzMenge: Uint8Array;
  baum: Uint8Array; fels: Uint8Array; fisch: Uint8Array;
  feld: Uint8Array; // Kornfeld 0 = keins, 1..4 Korn (4 = reif), 5 Klee, 6 Klee in Blüte
  guete: Uint8Array; // Bodengüte 0..100, siehe acker.ts
  pfad: Uint8Array; // Trampelpfade 0..255
  strasse: Uint8Array; // 0 nichts, 1 geplant, 2 gepflastert
  strassenNeu = 0; planStand = -1; plan: number[] = []; // geplante Felder, bei Bedarf neu gesammelt
  land: Int8Array; // Besitzer, -1 = niemand
  gesteckt: Uint8Array; // von Grenzgängern abgesteckt: Volk + 1
  gebAuf: Int32Array; // Gebäude auf dem Feld
  tuerAuf: Int32Array;
  viertel: Uint8Array; // Wohnviertel: 0 oder Volk + 1
  belegt: Uint8Array; // Arbeitsziel vergeben
  kundig: Uint8Array; // Bodenschätze bekannt, Bit je Volk
  entdeckt: Uint8Array; // Nebel gelüftet, Bit je Volk
  starts: { x: number; y: number }[];

  takt = 0;
  zufall: Zufall;
  naechsteId = 1;
  gebaeude = new Map<number, Gebaeude>();
  einheiten = new Map<number, Einheit>();
  stapel = new Map<number, Stapel>();
  stapelAuf = new Map<number, number>();
  voelker: Volk[] = [];
  eis = false;
  frostBis = 0; tauBis = 0;
  sieger = -1;
  orte: Ort[] = []; // Funde, freie Dörfer, Räuber und Wölfe

  wege: Wege;
  ereignisse: Ereignis[] = [];
  gelaendeNeu = 1; // Zähler: Höhen geändert
  bewuchsNeu = 1; // Zähler: Bäume, Felsen, Felder geändert
  landNeu = 1;
  soldatAuf = new Map<number, number>();
  soldatenDraussen: Einheit[] = []; // je Takt neu gesammelt
  hauptleute: Einheit[] = [];

  constructor(einst: Einstellung, karte?: Karte) {
    this.einst = einst;
    const k = karte ?? erzeugeKarte(einst.art, einst.voelker.length, einst.saat, einst.groesse);
    this.b = k.b; this.h = k.h; this.n = k.b * k.h;
    const n = this.n;
    this.hoehe = k.hoehe; this.boden = k.boden; this.erz = k.erz; this.erzMenge = k.erzMenge;
    this.baum = k.baum; this.fels = k.fels; this.fisch = k.fisch; this.starts = k.starts;
    this.guete = bodenguete(k, einst.saat);
    this.feld = new Uint8Array(n); this.pfad = new Uint8Array(n); this.strasse = new Uint8Array(n);
    this.land = new Int8Array(n).fill(-1); this.gesteckt = new Uint8Array(n);
    this.gebAuf = new Int32Array(n); this.tuerAuf = new Int32Array(n);
    this.viertel = new Uint8Array(n); this.belegt = new Uint8Array(n); this.kundig = new Uint8Array(n); this.entdeckt = new Uint8Array(n);
    this.zufall = new Zufall(einst.saat ^ 0xabcdef);
    this.wege = new Wege(this);
  }

  static neu(einst: Einstellung): Welt {
    const w = new Welt(einst);
    const staemme = verteileStaemme(einst.voelker.map((v) => v.stamm));
    einst.voelker.forEach((v, i) => w.gruendeVolk(i, v.ki, staemme[i]!, v.name));
    w.rechneGebiet();
    if (einst.wildnis ?? einst.kapitel === undefined) legeWildnis(w);
    kapitelVon(w)?.beginn?.(w);
    w.lueften();
    return w;
  }

  private gruendeVolk(i: number, ki: number | null, stamm: number, name?: string): void {
    this.voelker.push({
      id: i, name: name ?? STAEMME[stamm]!.name, farbe: STAEMME[stamm]!.farbe, stamm,
      ki: ki === null ? null : { stufe: ki, naechst: 20 + i * 7, angriff: 0, welle: 0, ziel: 0, merk: {} },
      besiegt: false, gunst: 0, mutBis: 0, auftrag: new Array<number>(WZAHL).fill(0), auto: true,
      anteilSchwert: 0.6, ausbildung: 1, reserve: 6,
      erzeugt: new Array<number>(WZAHL).fill(0), gefallen: 0, besiegte: 0, gebaut: 0, schmiedeZaehler: 0,
    });
    const s = this.starts[i]!;
    const d = GEB.burg;
    const g = this.stelleHin('burg', i, s.x - (d.b >> 1), s.y - (d.t >> 1));
    // Baugrund glätten
    let sum = 0, z = 0;
    for (let y = -1; y <= d.t; y++) for (let x = -1; x <= d.b; x++) { sum += this.hoehe[this.i(g.x + x, g.y + y)]!; z++; }
    for (let y = -1; y <= d.t; y++) for (let x = -1; x <= d.b; x++) {
      const k = this.i(g.x + x, g.y + y);
      this.hoehe[k] = sum / z; this.baum[k] = 0; this.fels[k] = 0;
      if (this.boden[k] !== GRAS) this.boden[k] = GRAS;
    }
    g.fertig = true; g.eben = 1; g.zielhoehe = sum / z; g.sollS = 2; g.sollB = 1;
    const vorrat: Partial<Record<keyof typeof W, number>> = {
      brett: 32, stein: 26, stamm: 4, fisch: 6, brot: 6, fleisch: 4, kohle: 4, eisen: 4,
      axt: 6, saege: 3, picke: 7, hammer: 4, sense: 3, angel: 3, schaufel: 2, schwert: 0, bogen: 0,
    };
    for (const [w, m] of Object.entries(vorrat)) g.aus[W[w as keyof typeof W]] = m;
    const setze = (beruf: Beruf, anz: number): void => {
      for (let k = 0; k < anz; k++) {
        const p = this.freiesFeldNahe(g.tx, g.ty + 1 + (k >> 3), 6);
        this.neueEinheit(beruf, i, p % this.b, (p / this.b) | 0);
      }
    };
    setze('traeger', 24); setze('bauarbeiter', 3); setze('geologe', 1); setze('pionier', 1); setze('kundschafter', 1);
    setze('schwert', 5); setze('bogen', 3); setze('hauptmann', 1);
    let ns = 0, nb = 0;
    for (const u of this.einheiten.values()) {
      if (u.v !== i) continue;
      if ((u.beruf === 'schwert' && ns < 2) || (u.beruf === 'bogen' && nb < 1)) {
        if (u.beruf === 'schwert') ns++; else nb++;
        u.innen = g.id; g.besatzung.push(u.id); u.x = g.tx; u.y = g.ty;
      }
    }
  }

  // ---------- Hilfen ----------
  i(x: number, y: number): number { return y * this.b + x; }
  drin(x: number, y: number): boolean { return x >= 0 && y >= 0 && x < this.b && y < this.h; }
  begehbar(i: number): boolean {
    const bo = this.boden[i]!;
    if (bo === TIEF || bo === GIPFEL || (bo === FLACH && !this.eis)) return false;
    return this.gebAuf[i] === 0;
  }
  istWasser(i: number): boolean { return this.boden[i]! <= FLACH; }
  /** Die erste Stammburg eines Volkes, falls noch eine steht */
  burgVon(v: number): Gebaeude | undefined { for (const g of this.gebaeude.values()) if (g.v === v && g.typ === 'burg') return g; return undefined; }
  winter(): boolean { return this.takt % JAHR >= WINTER_AB; }
  melde(e: Ereignis): void { this.ereignisse.push(e); if (this.ereignisse.length > 400) this.ereignisse.splice(0, 200); }
  neueId(): number { return this.naechsteId++; }

  neueEinheit(beruf: Beruf, v: number, x: number, y: number, stufe = 0): Einheit {
    const u: Einheit = {
      id: this.neueId(), v, beruf, x, y, zx: x, zy: y, t: 0, weg: [], tun: null, traegt: -1, innen: 0, heim: 0,
      lp: istSoldat(beruf) ? LP[beruf as 'schwert'][stufe]! * (stammVon(this.voelker[v]!).leben[beruf] ?? 1) : 40, stufe, cd: 0, feind: 0, belagert: 0, ordre: null,
      verteidigt: 0, ruhe: 0,
    };
    this.einheiten.set(u.id, u);
    return u;
  }

  freiesFeldNahe(x: number, y: number, r: number): number {
    let best = this.i(x, y), bd = 1e9;
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (!this.drin(x + dx, y + dy)) continue;
      const k = this.i(x + dx, y + dy);
      if (!this.begehbar(k) || this.tuerAuf[k]) continue;
      const d = dx * dx + dy * dy + this.zufall.naechste() * 6;
      if (d < bd) { bd = d; best = k; }
    }
    return best;
  }

  // ---------- Stapel am Boden ----------
  legeAb(x: number, y: number, w: number, n = 1): void {
    if (n <= 0) return;
    for (let r = 0; r < 8; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r || !this.drin(x + dx, y + dy)) continue;
      const k = this.i(x + dx, y + dy);
      if (!this.begehbar(k) || this.boden[k] === FLACH) continue;
      const da = this.stapelAuf.get(k);
      if (da !== undefined) {
        const s = this.stapel.get(da)!;
        if (s.w === w && s.n < 8) { const m = Math.min(n, 8 - s.n); s.n += m; n -= m; if (n <= 0) return; }
        continue;
      }
      const m = Math.min(n, 8);
      const s: Stapel = { id: this.neueId(), x: x + dx, y: y + dy, w, n: m, resv: 0 };
      this.stapel.set(s.id, s); this.stapelAuf.set(k, s.id);
      n -= m;
      if (n <= 0) return;
    }
  }
  entferneStapel(s: Stapel): void { this.stapel.delete(s.id); this.stapelAuf.delete(this.i(s.x, s.y)); }

  // ---------- Bauen ----------
  /** Leerer Text = erlaubt, sonst der Grund */
  bauplatz(typ: Typ, v: number, x: number, y: number): string {
    const d = def(typ);
    if (x < 1 || y < 1 || x + d.b >= this.b - 1 || y + d.t >= this.h - 1) return 'Zu nah am Kartenrand';
    const mine = d.art === 'mine';
    if (d.nur !== undefined && d.nur !== stammNr(this.voelker[v]!)) return 'Das baut nur ein anderes Volk';
    if (d.art === 'mal') {
      if (zielVon(this) !== 'grenzmal') return 'Gehört nicht zu dieser Partie';
      if (malVon(this, v)) return 'Es kann nur ein Grenzmal geben';
    }
    const ort = ortStoert(this, x, y, d.b, d.t); if (ort) return ort;
    let min = 1e9, max = -1e9, berg = 0;
    for (let dy = 0; dy < d.t; dy++) for (let dx = 0; dx < d.b; dx++) {
      const k = this.i(x + dx, y + dy);
      if (this.land[k] !== v) return 'Nicht dein Land';
      const bo = this.boden[k]!;
      if (bo === BERG) berg++;
      if (bo <= FLACH) return 'Wasser';
      if (bo === GIPFEL) return 'Zu steil';
      if (this.baum[k]! >= AUSGEWACHSEN) return 'Bäume im Weg';
      if (this.fels[k]) return 'Felsen im Weg';
      if (this.feld[k]) return 'Kornfeld im Weg';
      const z = this.hoehe[k]!;
      if (z < min) min = z;
      if (z > max) max = z;
    }
    if (mine && berg < d.b * d.t) return 'Nur im Gebirge';
    if (!mine && berg > 0) return 'Nicht im Gebirge';
    if (max - min > (mine ? 3.4 : 1.7)) return 'Zu steil';
    // ein Feld Abstand zu anderen Gebäuden, damit immer Wege bleiben
    for (let dy = -1; dy <= d.t; dy++) for (let dx = -1; dx <= d.b; dx++) {
      const k = this.i(x + dx, y + dy);
      if (this.gebAuf[k] || this.tuerAuf[k]) return 'Zu dicht an einem Gebäude';
    }
    const t = this.i(x + (d.b >> 1), y + d.t);
    if (!this.begehbar(t) || this.boden[t] === FLACH) return 'Eingang versperrt';
    if (this.land[t] !== v) return 'Nicht dein Land';
    if (typ === 'vogtei') for (const g of this.gebaeude.values()) if (g.v === v && (g.typ === 'burg' || g.typ === 'vogtei') && Math.hypot(g.tx - x - 1, g.ty - y - 3) < DORFABSTAND) return g.typ === 'burg' ? 'Zu nah an der Burg' : 'Zu nah an einer anderen Vogtei';
    if (d.art === 'boote' && liegeplatz(this, x + (d.b >> 1), y + d.t) < 0) return 'Zu weit vom Wasser';
    if (d.art === 'turm') {
      for (const g of this.gebaeude.values()) {
        const a = def(g.typ).art;
        if (g.v === v && (a === 'turm' || a === 'burg') && Math.hypot(g.x - x, g.y - y) < 6) return 'Zu dicht an einem Turm';
      }
    }
    return '';
  }

  stelleHin(typ: Typ, v: number, x: number, y: number): Gebaeude {
    const d = def(typ);
    const null0 = (): number[] => new Array<number>(WZAHL).fill(0);
    let sum = 0;
    const g: Gebaeude = {
      id: this.neueId(), v, typ, x, y, tx: x + (d.b >> 1), ty: y + d.t, fertig: false, eben: 0, zielhoehe: 0, fort: 0,
      vorrat: 0, verbautB: 0, verbautS: 0, ein: null0(), aus: null0(), kommt: null0(), resv: null0(), arbeiter: 0, z: 0, laeuft: false, rast: 0,
      pause: false, vorrang: false, ax: x + (d.b >> 1), ay: y + (d.t >> 1), rest: d.siedler ?? 0, schichten: 0,
      besatzung: [], sollS: d.art === 'turm' ? 1 : 0, sollB: 0, rekrut: 0, rekrutStufe: 0, rekrutBogen: false,
      auslastung: 0, meldung: '', produkt: -1, alarm: -9999,
    };
    for (let dy = 0; dy < d.t; dy++) for (let dx = 0; dx < d.b; dx++) {
      const k = this.i(x + dx, y + dy);
      this.gebAuf[k] = g.id; this.baum[k] = 0; this.pfad[k] = 0;
      if (this.strasse[k]) { this.strasse[k] = 0; this.strassenNeu++; }
      sum += this.hoehe[k]!;
    }
    const t = this.i(g.tx, g.ty);
    this.tuerAuf[t] = g.id;
    if (this.baum[t]) this.baum[t] = 0;
    if (this.fels[t]) this.fels[t] = 0;
    if (this.feld[t]) this.feld[t] = 0;
    g.zielhoehe = sum / (d.b * d.t);
    this.gebaeude.set(g.id, g);
    this.wege.zonenAlt = true;
    this.bewuchsNeu++;
    // liegende Stapel und Leute beiseite
    for (let dy = 0; dy < d.t; dy++) for (let dx = 0; dx < d.b; dx++) {
      const sid = this.stapelAuf.get(this.i(x + dx, y + dy));
      if (sid === undefined) continue;
      const s = this.stapel.get(sid)!;
      this.entferneStapel(s);
      this.legeAb(g.tx, g.ty + 1, s.w, s.n);
    }
    for (const u of this.einheiten.values()) {
      if (u.innen || u.x < x || u.y < y || u.x >= x + d.b || u.y >= y + d.t) continue;
      if (u.weg.length === 0 && !u.tun) this.geheZu(u, g.tx, g.ty);
    }
    return g;
  }

  /** Setzt den Weg; false, wenn es keinen gibt */
  geheZu(u: Einheit, x: number, y: number, neben = false): boolean {
    const von = u.t > 0 ? this.i(u.zx, u.zy) : this.i(u.x, u.y);
    const weg = this.wege.finde(von, this.i(x, y), neben);
    if (!weg) return false;
    u.weg = weg;
    return true;
  }

  entferne(g: Gebaeude, brand: boolean): void {
    const d = def(g.typ);
    raeumeHof(this, g);
    for (let dy = 0; dy < d.t; dy++) for (let dx = 0; dx < d.b; dx++) this.gebAuf[this.i(g.x + dx, g.y + dy)] = 0;
    this.tuerAuf[this.i(g.tx, g.ty)] = 0;
    this.gebaeude.delete(g.id);
    if (g.dorf) ordneBezirke(this, g.v);
    this.wege.zonenAlt = true;
    this.bewuchsNeu++;
    for (let w = 0; w < WZAHL; w++) {
      const n = g.aus[w]! + g.ein[w]!;
      if (n > 0) this.legeAb(g.x + (d.b >> 1), g.y + (d.t >> 1), w, brand ? Math.ceil(n / 2) : n);
    }
    if (!brand) {
      // Abriss gibt die Hälfte des verbauten Materials zurück
      this.legeAb(g.tx, g.ty, W.brett, (g.fertig ? d.brett : g.verbautB) >> 1);
      this.legeAb(g.tx, g.ty, W.stein, (g.fertig ? d.stein : g.verbautS) >> 1);
    }
    for (const u of this.einheiten.values()) {
      if (u.innen === g.id) {
        u.innen = 0; u.x = u.zx = g.tx; u.y = u.zy = g.ty; u.t = 0; u.weg = [];
        if (u.tun) brichAb(this, u);
      }
      if (u.heim === g.id) { u.heim = 0; if (u.tun) brichAb(this, u); }
    }
    this.melde({ t: brand ? 'brand' : 'abriss', x: g.x + d.b / 2 - 0.5, y: g.y + d.t / 2 - 0.5, v: g.v, n: d.b });
    if (d.art === 'turm' || d.art === 'burg') this.rechneGebiet();
  }

  // ---------- Gebiet ----------
  istWehr(g: Gebaeude): boolean { const a = def(g.typ).art; return a === 'turm' || a === 'burg'; }

  rechneGebiet(): void {
    const nah: (Float32Array | null)[] = this.voelker.map(() => null);
    for (const g of this.gebaeude.values()) {
      if (!g.fertig || !this.istWehr(g) || (g.besatzung.length === 0 && g.typ !== 'burg')) continue;
      const feld = (nah[g.v] ??= new Float32Array(this.n).fill(1e9));
      const r = def(g.typ).radius!, cx = g.x + (def(g.typ).b - 1) / 2, cy = g.y + (def(g.typ).t - 1) / 2;
      for (let y = Math.max(0, Math.floor(cy - r)); y <= Math.min(this.h - 1, cy + r); y++) {
        for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(this.b - 1, cx + r); x++) {
          const dd = Math.hypot(x - cx, y - cy);
          if (dd > r) continue;
          const k = this.i(x, y);
          // unmittelbar am Turm gehört das Land immer dem Turm
          const wert = dd < 3.6 ? -1 : dd;
          if (wert < feld[k]!) feld[k] = wert;
        }
      }
    }
    for (let k = 0; k < this.n; k++) {
      const alt = this.land[k]!;
      let neu = -1, bd = 1e8;
      for (let v = 0; v < nah.length; v++) {
        const f = nah[v];
        if (!f) continue;
        let dd = f[k]!;
        if (dd > 1e8) continue;
        if (v === alt && dd >= 0) dd = 0; // wer es hat, behält es
        if (dd < bd) { bd = dd; neu = v; }
      }
      if (neu < 0 && this.gesteckt[k]) neu = this.gesteckt[k]! - 1;
      if (neu >= 0 && this.gesteckt[k] && this.gesteckt[k] !== neu + 1) this.gesteckt[k] = 0;
      this.land[k] = neu;
      if (this.viertel[k] && this.viertel[k] !== neu + 1) this.viertel[k] = 0;
    }
    this.landNeu++;
    for (const g of [...this.gebaeude.values()]) {
      if (this.istWehr(g) && g.fertig && (g.besatzung.length > 0 || g.typ === 'burg')) continue;
      const d = def(g.typ);
      let fremd = 0;
      for (let dy = 0; dy < d.t; dy++) for (let dx = 0; dx < d.b; dx++) if (this.land[this.i(g.x + dx, g.y + dy)] !== g.v) fremd++;
      if (fremd > (d.b * d.t) / 3) this.entferne(g, true);
    }
  }

  lueften(): void {
    const kreis = (x: number, y: number, r: number, bit: number): void => {
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy > r * r || !this.drin(x + dx, y + dy)) continue;
        const k = this.i(x + dx, y + dy);
        this.entdeckt[k] = this.entdeckt[k]! | bit;
      }
    };
    for (const g of this.gebaeude.values()) {
      if (this.voelker[g.v]!.ki) continue;
      const r = def(g.typ).radius ?? 5;
      kreis(g.tx, g.ty, g.fertig && this.istWehr(g) ? r + 6 : 6, 1 << g.v);
    }
    // Ein Grenzmal ist weithin zu sehen
    if (zielVon(this) === 'grenzmal') for (const v of this.voelker) { const g = malVon(this, v.id); if (g?.fertig) kreis(g.tx, g.ty, 8, (1 << this.voelker.length) - 1); }
    for (const u of this.einheiten.values()) {
      if (this.voelker[u.v]!.ki || u.innen) continue;
      kreis(u.x, u.y, istSoldat(u.beruf) || u.beruf === 'geologe' || u.beruf === 'pionier' ? 9 : u.beruf === 'kundschafter' ? 12 : 5, 1 << u.v);
    }
  }

  // ---------- Auskünfte ----------
  zaehleWaren(v: number): number[] {
    const s = new Array<number>(WZAHL).fill(0);
    for (const g of this.gebaeude.values()) if (g.v === v) for (let w = 0; w < WZAHL; w++) s[w]! += g.aus[w]!;
    for (const p of this.stapel.values()) if (this.land[this.i(p.x, p.y)] === v) s[p.w]! += p.n;
    return s;
  }
  zaehleLeute(v: number): Partial<Record<Beruf, number>> & { frei: number; gesamt: number } {
    const s: Partial<Record<Beruf, number>> & { frei: number; gesamt: number } = { frei: 0, gesamt: 0 };
    for (const u of this.einheiten.values()) {
      if (u.v !== v) continue;
      s[u.beruf] = (s[u.beruf] ?? 0) + 1; s.gesamt++;
      if (u.beruf === 'traeger' && !u.tun) s.frei++;
    }
    return s;
  }

  // ---------- Takt ----------
  befehl(v: number, b: Befehl): string { return fuehreAus(this, v, b); }

  schritt(): void {
    this.takt++;
    const t = this.takt;
    this.wetter();
    this.wachstum();
    erholeKurse(this);
    this.soldatAuf.clear();
    this.soldatenDraussen.length = 0; this.hauptleute.length = 0;
    for (const u of this.einheiten.values()) {
      if (u.innen || !istSoldat(u.beruf)) continue;
      this.soldatenDraussen.push(u);
      if (u.beruf === 'hauptmann') this.hauptleute.push(u);
      if (u.t === 0 && u.weg.length === 0) this.soldatAuf.set(this.i(u.x, u.y), u.id);
    }
    for (const g of [...this.gebaeude.values()]) if (this.gebaeude.has(g.id)) taktGebaeude(this, g);
    for (const u of [...this.einheiten.values()]) {
      if (!this.einheiten.has(u.id)) continue;
      if (istSoldat(u.beruf)) taktSoldat(this, u); else taktEinheit(this, u);
    }
    taktWildnis(this);
    for (const v of this.voelker) {
      if (v.besiegt) continue;
      if ((t + v.id * 2) % 6 === 0) verteile(this, v);
      if ((t + v.id * 3) % 20 === 0) versorgeTuerme(this, v);
      if ((t + v.id * 3) % 50 === 0) taktViertel(this, v);
      if (v.ki) taktGegner(this, v);
    }
    if (t % 20 === 0) this.lueften();
    if (t % 25 === 0) this.pruefeSieg();
  }

  private wetter(): void {
    const t = this.takt;
    const eis = t < this.tauBis ? false : t < this.frostBis || this.winter();
    if (eis === this.eis) return;
    this.eis = eis;
    this.wege.zonenAlt = true;
    this.melde({ t: eis ? 'frost' : 'tau', x: 0, y: 0, v: -1 });
    if (eis) return;
    for (const u of [...this.einheiten.values()]) {
      if (u.innen || (u.tun?.a === 'rudern' && u.tun.s > 0 && u.tun.s < 4)) continue; // sitzt im Boot
      const nass = this.boden[this.i(u.x, u.y)] === FLACH || (u.t > 0 && this.boden[this.i(u.zx, u.zy)] === FLACH);
      if (!nass) { if (u.weg.some((k) => this.boden[k] === FLACH)) u.weg = []; continue; }
      if (u.tun) brichAb(this, u);
      let best = -1, bd = 1e9;
      for (let r = 1; r < 16 && best < 0; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (!this.drin(u.x + dx, u.y + dy)) continue;
        const k = this.i(u.x + dx, u.y + dy);
        const dd = dx * dx + dy * dy;
        if (dd < bd && this.begehbar(k)) { bd = dd; best = k; }
      }
      this.melde({ t: 'platsch', x: u.x, y: u.y, v: u.v });
      if (best < 0) { this.einheiten.delete(u.id); continue; }
      u.x = u.zx = best % this.b; u.y = u.zy = (best / this.b) | 0; u.t = 0; u.weg = [];
      if (istSoldat(u.beruf) && !stammVon(this.voelker[u.v]!).eisfest) { u.lp -= LP[u.beruf as 'schwert'][u.stufe]! * 0.4; if (u.lp <= 0) this.sterben(u); }
    }
  }

  sterben(u: Einheit): void {
    this.einheiten.delete(u.id);
    this.voelker[u.v]!.gefallen++;
    this.melde({ t: 'tod', x: u.x, y: u.y, v: u.v });
  }

  private wachstum(): void {
    const z = this.zufall, kalt = this.winter();
    const m = Math.ceil(this.n / 60);
    let neu = false;
    for (let q = 0; q < m; q++) {
      const k = z.ganz(this.n);
      const ba = this.baum[k]!;
      if (ba > 0 && ba < AUSGEWACHSEN && !kalt && z.naechste() < 0.13) { this.baum[k] = ba + 1; neu = true; }
      const fe = this.feld[k]!;
      if (fe > 0 && fe < 4 && !kalt && z.naechste() < 0.32) { this.feld[k] = fe + 1; neu = true; }
      else if (fe >= KLEE && !kalt && z.naechste() < 0.2) { this.feld[k] = wachseKlee(this, k); neu = true; }
      else if (fe === 0 && z.naechste() < 0.05) erhole(this, k);
      if (this.boden[k]! <= FLACH && this.fisch[k]! > 0 && this.fisch[k]! < 8 && z.naechste() < 0.05) this.fisch[k]!++;
      if (this.pfad[k]! > 0 && !this.strasse[k] && z.naechste() < 0.35) this.pfad[k]! -= Math.min(this.pfad[k]!, 3);
    }
    if (neu) this.bewuchsNeu++;
  }

  private pruefeSieg(): void {
    if (this.sieger >= 0) return;
    for (const v of this.voelker) {
      if (v.besiegt) continue;
      let wehr = false;
      for (const g of this.gebaeude.values()) if (g.v === v.id && g.fertig && this.istWehr(g) && (g.besatzung.length || g.typ === 'burg')) { wehr = true; break; }
      if (wehr) continue;
      v.besiegt = true;
      this.melde({ t: 'besiegt', x: 0, y: 0, v: v.id, text: v.name });
      for (const g of [...this.gebaeude.values()]) if (g.v === v.id && this.gebaeude.has(g.id)) this.entferne(g, true);
      for (const u of [...this.einheiten.values()]) if (u.v === v.id) this.einheiten.delete(u.id);
      for (let k = 0; k < this.n; k++) if (this.gesteckt[k] === v.id + 1) this.gesteckt[k] = 0;
      this.rechneGebiet();
    }
    const leben = this.voelker.filter((v) => !v.besiegt);
    const auftrag = pruefeAuftrag(this);
    if (zielVon(this) === 'endlos') { pruefeZiele(this); return; }
    const durchZiel = auftrag >= 0 ? auftrag : pruefeZiele(this);
    if (durchZiel >= 0 || (leben.length === 1 && this.voelker.length > 1)) { this.sieger = durchZiel >= 0 ? durchZiel : leben[0]!.id; this.melde({ t: 'sieg', x: 0, y: 0, v: this.sieger }); }
  }

  /** Feld liegt am Ufer: begehbar (Land) und Wasser daneben. Gibt das Wasserfeld oder -1 */
  uferWasser(x: number, y: number, mitFisch: boolean): number {
    const k0 = this.i(x, y);
    if (this.boden[k0]! < SAND || !this.begehbar(k0)) return -1;
    for (let r = 1; r <= (mitFisch ? 2 : 1); r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (!this.drin(x + dx, y + dy)) continue;
      const k = this.i(x + dx, y + dy);
      if (this.boden[k]! <= FLACH && (!mitFisch || this.fisch[k]! > 0)) return k;
    }
    return -1;
  }

  /** Prüfsumme für Tests auf Reproduzierbarkeit */
  summe(): number {
    let s = this.takt ^ this.zufall.s;
    for (const u of this.einheiten.values()) s = (Math.imul(s, 31) + u.id * 7 + u.x * 131 + u.y * 1009 + Math.round(u.lp)) | 0;
    for (const g of this.gebaeude.values()) s = (Math.imul(s, 31) + g.id + g.fort + g.aus.reduce((a, q) => a + q, 0)) | 0;
    return s >>> 0;
  }
}
