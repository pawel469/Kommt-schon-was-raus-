// Zeichnet die Welt. Liest den Spielzustand, ändert ihn nie.
import * as THREE from 'three';
import { KLEE } from '../sim/acker.ts';
import { bootsfeld } from '../sim/handel.ts';
import { BERUFE, WAREN, WZAHL, def, istSoldat, JAHR, WINTER_AB, SCHLAG } from '../sim/daten.ts';
import type { Beruf, Typ } from '../sim/daten.ts';
import { BERG, FLACH, GRAS, SAND } from '../sim/karte.ts';
import type { Einheit, Ereignis, Gebaeude } from '../sim/typen.ts';
import type { Welt } from '../sim/welt.ts';
import { maxLp } from '../sim/staemme.ts';
import { BAUZEIT } from '../sim/wirtschaft.ts';
import { Gelaende, NEBEL } from './gelaende.ts';
import { setzeFein } from './bauteile.ts';
import { Himmel } from './himmel.ts';
import { Nachbild } from './nachbild.ts';
import { Kamera } from './kamera.ts';
import { Teilchen } from './teilchen.ts';
import { Schar, setzeSchlicht, stoff, uni } from './stoff.ts';
import { dorfKreis } from '../sim/dorf.ts';
import { lebende } from '../sim/wildnis.ts';
import type { Ort } from '../sim/wildnis.ts';
import { Tiere, reh, vogel } from './tiere.ts';
import { ortsmodell, wolf } from './wildnis.ts';
import { laubstoff } from './stoff.ts';
import { bauplan, fluegel, gebaeudeModell, geruest, hofModell, saegeblatt } from './gebaeude.ts';
import { nassNeben as liegt } from '../sim/boote.ts';
import { STAEMME, truppeVon } from '../sim/staemme.ts';
import { BERUFSFARBE, FRAUEN, TRAEGERFARBEN, figur, warenModell, boot, esel, kahn } from './figuren.ts';
import * as natur from './natur.ts';

const CH = 32; // Kantenlänge eines Naturabschnitts
interface Lage { px: number; py: number; x: number; y: number; w: number; geh: number; tut: number }
const HELM = [0xb9c2c9, 0xc98f4e, 0xf0c63c];
const ERZFARBE = [0, 0x23211f, 0xb0532c, 0xf0c030, 0xe6e0d2];
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), OBEN = new THREE.Vector3(0, 1, 0), QN = new THREE.Quaternion(), C = new THREE.Color(), R3 = new THREE.Color();
const zufallFeld = (k: number, s: number): number => { const t = Math.imul(k + 1, 2654435761) ^ Math.imul(s + 7, 40503); return (((t ^ (t >>> 15)) >>> 0) % 10007) / 10007; };

type Stoff = ReturnType<typeof stoff>;
export interface Guete { schatten: number; pixel: number; gras: number } // gras: Büschel je Kante, 0 = ohne

export class Szene {
  r: THREE.WebGLRenderer; s = new THREE.Scene(); kam: Kamera; gel: Gelaende; teil = new Teilchen();
  w: Welt; ich: number;
  auswahl = new Set<number>(); gewaehlt = 0; // Einheiten, Gebäude
  alpha = 1;
  private canvas: HTMLCanvasElement;
  private sonne = new THREE.DirectionalLight(0xffefd6, 3); private himmel = new THREE.HemisphereLight(0xb4d2f4, 0x8f9670, 1.75);
  private stF: Stoff; private stFig: Stoff; private stB: Stoff; private stN: Stoff;
  private luft = new Himmel(); private truppen: Schar[] = [];
  private figuren = new Map<Beruf, Schar>(); private satz: { figuren: Map<Beruf, Schar>; truppen: Schar[] }[] = []; private waren: Schar[] = [];
  private bauten = new Map<string, Schar>(); private gerueste = new Map<string, Schar>(); private plaene = new Map<string, Schar>();
  private fluegel: Schar; private saege: Schar; private steine: Schar; private schilder: Schar;
  private ringe: Schar; private balkenH: Schar; private balkenV: Schar; private punkte: Schar; private pfeile: Schar;
  private natur: { gruppe: THREE.Group; scharen: Schar[]; summe: number }[] = []; private nx: number;
  private kaehne: Schar; private esel: Schar; private woelfe: Schar; private tiere: Tiere; private wild: Record<'reh' | 'hirsch' | 'vogel', Schar>; private boote: Schar; private anleger = new Map<number, number>(); // Anlegestelle -> wie weit das Boot da ist, 0..1
  private naturGeo: { g: THREE.BufferGeometry; st: 'n' | 'f' }[];
  private lagen = new Map<number, Lage>(); private raeder = new Map<number, number>();
  private flug: { x: number; y: number; z: number; x2: number; y2: number; z2: number; t: number; d: number }[] = [];
  private faellt: { x: number; y: number; t: number; w: number; art: number }[] = []; private fallen: Schar[] = [];
  private feuer: { x: number; y: number; t: number; r: number }[] = [];
  private geist: THREE.Mesh | null = null; private geistTyp = ''; private feld: THREE.InstancedMesh;
  private linie: THREE.LineLoop; private linieSchluessel = '';
  private uhrN = 0; private naturZeiger = 0; private landStand = -1; private eis = 0; private schnee = 0; private uhrR = 0;
  private marke = { x: 0, y: 0, t: 0, f: 0xffffff }; private markeNetz: THREE.Mesh;
  private hinweise: number[] = []; private bildNr = 0; private nach: Nachbild | null = null;

  constructor(canvas: HTMLCanvasElement, w: Welt, ich: number, guete: Guete) {
    this.canvas = canvas; this.w = w; this.ich = ich;
    setzeSchlicht(guete.gras === 0); setzeFein(guete.gras > 0);
    this.stF = stoff('fest'); this.stFig = stoff('figur'); this.stB = stoff('bau'); this.stN = stoff('natur');
    this.r = new THREE.WebGLRenderer({ canvas, antialias: guete.gras === 0, powerPreference: 'high-performance' });
    this.r.setPixelRatio(guete.pixel);
    this.r.shadowMap.enabled = guete.schatten > 0; this.r.shadowMap.type = THREE.PCFShadowMap;
    this.r.toneMapping = THREE.NeutralToneMapping; this.r.toneMappingExposure = 1.24;
    if (guete.gras) this.nach = new Nachbild(4, guete.gras > 200 ? 16 : 9);
    this.s.background = NEBEL;
    this.kam = new Kamera(w.b, w.h);
    this.gel = new Gelaende(w, ich, guete.gras); this.s.add(this.gel.gruppe);
    this.s.add(this.luft.netz);
    this.sonne.castShadow = guete.schatten > 0;
    if (guete.schatten) { this.sonne.shadow.mapSize.set(guete.schatten, guete.schatten); this.sonne.shadow.bias = -0.0006; this.sonne.shadow.normalBias = 0.05; this.sonne.shadow.intensity = 0.85; this.sonne.shadow.radius = 2.5; }
    this.s.add(this.sonne, this.sonne.target, this.himmel, this.teil.punkte);

    WAREN.forEach((n) => this.waren.push(new Schar(this.s, warenModell(n), this.stF)));
    // Hinter den Truppen stehen die Frauen. Zwei Sätze Leute: fein für die Nähe, sparsam für den Blick von weit oben
    for (const f of [guete.gras > 0, false]) {
      setzeFein(f); const leute = (g: THREE.BufferGeometry): Schar => new Schar(this.s, g, this.stFig, { iGlied: 4, iVolk: 3, iBeruf: 3 });
      this.satz.push({ truppen: [...STAEMME.map((q, i) => leute(figur(q.truppe.beruf, i))), ...FRAUEN.map((b) => leute(figur(b, -1, true)))], figuren: new Map((Object.keys(BERUFE) as Beruf[]).map((b) => [b, leute(figur(b))])) });
    }
    setzeFein(guete.gras > 0); this.figuren = this.satz[0]!.figuren; this.truppen = this.satz[0]!.truppen;
    this.fluegel = new Schar(this.s, fluegel(), this.stF); this.saege = new Schar(this.s, saegeblatt(), this.stF);
    this.steine = new Schar(this.s, natur.grenzstein(), this.stFig, { iGlied: 4, iVolk: 3, iBeruf: 3 }, true, 256);
    this.schilder = new Schar(this.s, natur.erzschild(), this.stFig, { iGlied: 4, iVolk: 3, iBeruf: 3 }, false, 64);
    this.esel = new Schar(this.s, esel(), this.stFig, { iGlied: 4, iVolk: 3, iBeruf: 3 });
    this.woelfe = new Schar(this.s, wolf(), this.stFig, { iGlied: 4, iVolk: 3, iBeruf: 3 });
    this.tiere = new Tiere(w); const tier = (g: THREE.BufferGeometry): Schar => new Schar(this.s, g, this.stFig, { iGlied: 4, iVolk: 3, iBeruf: 3 });
    this.wild = { reh: tier(reh(false)), hirsch: tier(reh(true)), vogel: tier(vogel()) };
    this.boote = new Schar(this.s, boot(), this.stF); this.kaehne = new Schar(this.s, kahn(), this.stF);
    this.naturGeo = [natur.tanne(), natur.eiche(), natur.birke(), natur.busch(), natur.felsen(0), natur.felsen(1), natur.korn(1), natur.korn(2), natur.korn(3), natur.korn(4), natur.blume(), natur.schilf(), natur.pflaster(), natur.pflock(), natur.klee(false), natur.klee(true)]
      .map((g) => ({ g, st: 'n' as const }));
    for (let a = 0; a < 3; a++) this.fallen.push(new Schar(this.s, this.naturGeo[a]!.g, this.stN, { iTon: 1 }));
    const flach = (f: number, o = 0.9, tiefe = false): { farbe: THREE.Material; tiefe: THREE.Material } => ({
      farbe: new THREE.MeshBasicMaterial({ color: f, transparent: true, opacity: o, depthWrite: false, depthTest: tiefe, side: THREE.DoubleSide }), tiefe: this.stF.tiefe });
    const ring = new THREE.RingGeometry(0.33, 0.43, 20); ring.rotateX(-Math.PI / 2);
    this.ringe = new Schar(this.s, ring, flach(0xfff2a8, 0.95, true), {}, false);
    const q = new THREE.PlaneGeometry(1, 1);
    this.balkenH = new Schar(this.s, q, flach(0x1a1410, 0.75), {}, false); this.balkenV = new Schar(this.s, q, flach(0x7ed957, 1), {}, false);
    this.balkenH.netz.renderOrder = 8; this.balkenV.netz.renderOrder = 9;
    const pk = new THREE.CircleGeometry(0.21, 10); pk.rotateX(-Math.PI / 2);
    this.punkte = new Schar(this.s, pk, flach(0x9dff7a, 0.75, true), {}, false, 512);
    const pf = new THREE.BoxGeometry(0.03, 0.03, 0.5); pf.deleteAttribute('uv');
    this.pfeile = new Schar(this.s, pf, { farbe: new THREE.MeshBasicMaterial({ color: 0x4a3018 }), tiefe: this.stF.tiefe }, {}, false);
    const kachel = new THREE.PlaneGeometry(0.92, 0.92); kachel.rotateX(-Math.PI / 2);
    this.feld = new THREE.InstancedMesh(kachel, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.45, depthWrite: false }), 40);
    this.feld.count = 0; this.feld.frustumCulled = false; this.feld.renderOrder = 3; this.s.add(this.feld);
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(97 * 3), 3));
    this.linie = new THREE.LineLoop(lg, new THREE.LineBasicMaterial({ color: 0xffe98a, transparent: true, opacity: 0.9 })); this.linie.frustumCulled = false; this.linie.visible = false; this.s.add(this.linie);
    const mg = new THREE.RingGeometry(0.42, 0.55, 24); mg.rotateX(-Math.PI / 2);
    this.markeNetz = new THREE.Mesh(mg, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, depthTest: false })); this.markeNetz.renderOrder = 7; this.markeNetz.visible = false; this.s.add(this.markeNetz);

    this.nx = Math.ceil(w.b / CH);
    for (let i = 0; i < this.nx * Math.ceil(w.h / CH); i++) { const g = new THREE.Group(); this.s.add(g); this.natur.push({ gruppe: g, scharen: [], summe: -1 }); }
    for (let i = 0; i < this.natur.length; i++) this.baueNatur(i);
    const b = [...w.gebaeude.values()].find((g) => g.v === ich && g.typ === 'burg');
    const eins = b ?? [...w.gebaeude.values()].find((g) => g.v === ich);
    this.kam.springe(eins ? eins.tx : w.b / 2, eins ? eins.ty + 1 : w.h / 2);
    this.eis = w.eis ? 1 : 0; this.schnee = w.winter() ? 1 : 0;
    this.merke(); this.merke();
    this.groesse();
  }

  groesse(): void {
    const b = this.canvas.clientWidth || innerWidth, h = this.canvas.clientHeight || innerHeight;
    this.r.setSize(b, h, false); this.kam.k.aspect = b / h; this.kam.k.updateProjectionMatrix();
  }
  grasAus(): void { this.gel.ohneGras(); }
  schattenAus(): void { this.sonne.castShadow = false; }
  weg(): void { this.nach?.weg(); this.r.dispose(); this.r.forceContextLoss(); }
  sieht(x: number, y: number): boolean {
    if (this.gel.allesSehen) return true;
    const k = Math.round(y) * this.w.b + Math.round(x);
    return (this.w.entdeckt[k]! & (1 << this.ich)) !== 0;
  }
  private h(x: number, y: number): number { return Math.max(0.02, this.gel.hoehe(x, y)); }

  // ---------- Bewegung zwischen den Takten ----------
  merke(): void {
    const w = this.w;
    for (const u of w.einheiten.values()) {
      if (u.innen) { this.lagen.delete(u.id); continue; }
      const x = u.x + (u.zx - u.x) * u.t, y = u.y + (u.zy - u.y) * u.t;
      let l = this.lagen.get(u.id);
      if (!l) { l = { px: x, py: y, x, y, w: 0, geh: 0, tut: 0 }; this.lagen.set(u.id, l); }
      l.px = l.x; l.py = l.y; l.x = x; l.y = y;
      if (Math.hypot(l.x - l.px, l.y - l.py) > 2) { l.px = x; l.py = y; }
    }
    if (w.takt % 50 === 0) for (const id of this.lagen.keys()) if (!w.einheiten.has(id)) this.lagen.delete(id);
  }
  ort(u: Einheit): { x: number; y: number } {
    const l = this.lagen.get(u.id);
    return l ? { x: l.px + (l.x - l.px) * this.alpha, y: l.py + (l.y - l.py) * this.alpha } : { x: u.x, y: u.y };
  }

  ereignis(e: Ereignis): void {
    if (e.t === 'frost' || e.t === 'tau' || !this.sieht(e.x, e.y)) return;
    const z = this.h(e.x, e.y), t = this.teil;
    switch (e.t) {
      case 'hacken': t.wolke(3, e.x, z + 0.4, e.y, 0.7, 0xd9b27a, 0.09, 0.6, { hoch: 1.2, fall: 5 }); break;
      case 'picken': t.wolke(3, e.x, z + 0.3, e.y, 0.7, 0xb5aea0, 0.09, 0.6, { hoch: 1.2, fall: 5 }); break;
      case 'schmieden': t.wolke(5, e.x, z + 0.4, e.y - 0.5, 1.2, 0xffb040, 0.07, 0.5, { hoch: 1.8, fall: 6, a: 1 }); break;
      case 'baumfall': this.faellt.push({ x: e.x, y: e.y, t: 0, w: Math.random() * 6.28, art: this.baumArt(Math.round(e.y) * this.w.b + Math.round(e.x)) }); break;
      case 'fertig': t.wolke(16, e.x, z + 0.3, e.y - 1, 1.6, 0xd8c8a0, 0.35, 1, { hoch: 0.8, wuchs: 0.4, a: 0.5 }); break;
      case 'brand': this.feuer.push({ x: e.x, y: e.y, t: 9, r: (e.n ?? 2) / 2 }); break;
      case 'abriss': t.wolke(30, e.x, z + 0.4, e.y, 1.8, 0xb9a888, 0.5, 1.3, { hoch: 1.2, wuchs: 0.5, a: 0.55 }); break;
      case 'pfeil': this.flug.push({ x: e.x, y: z + (e.n ? 2.4 : 0.55), z: e.y, x2: e.x2!, y2: this.h(e.x2!, e.y2!) + 0.45, z2: e.y2!, t: 0, d: 0.12 + Math.hypot(e.x2! - e.x, e.y2! - e.y) * 0.05 }); break;
      case 'schlag': t.wolke(3, e.x, z + 0.5, e.y, 1, 0xfff0b0, 0.06, 0.25, { hoch: 1, a: 1 }); break;
      case 'tod': t.wolke(9, e.x, z + 0.3, e.y, 0.7, 0xe8e4da, 0.28, 1.1, { hoch: 0.9, wuchs: 0.3, a: 0.6 }); break;
      case 'heilung': t.wolke(4, e.x, z + 0.5, e.y, 0.3, 0x8ff0a0, 0.12, 0.9, { hoch: 0.8 }); break;
      case 'gunst': t.wolke(10, e.x, z + 1, e.y - 1.8, 0.6, 0x9be8ff, 0.14, 1.4, { hoch: 1.4 }); break;
      case 'platsch': t.wolke(14, e.x, 0.1, e.y, 1.3, 0xd8f0f8, 0.13, 0.7, { hoch: 2.4, fall: 7 }); break;
      case 'erobert': case 'besetzt': case 'rekrut': t.wolke(8, e.x, z + 0.8, e.y, 1, 0xffe38a, 0.12, 0.9, { hoch: 1.2 }); break;
    }
  }
  zeige(x: number, y: number, farbe: number): void { this.marke = { x, y, t: 0.7, f: farbe }; }

  // ---------- Natur ----------
  private baumArt(k: number): number {
    const z = this.w.hoehe[k]!, q = zufallFeld(k, 3) + (z - 2.2) * 0.22;
    return q > 0.62 ? 0 : q > 0.2 ? 1 : 2;
  }
  private baueNatur(i: number): void {
    const w = this.w, a = this.natur[i]!, x0 = (i % this.nx) * CH, y0 = ((i / this.nx) | 0) * CH;
    let su = 0;
    for (let y = y0; y < Math.min(w.h, y0 + CH); y++) for (let x = x0; x < Math.min(w.b, x0 + CH); x++) {
      const k = y * w.b + x;
      const s = this.sieht(x, y) ? 1 : 0;
      su = (Math.imul(su, 31) + w.baum[k]! * 5 + w.fels[k]! * 67 + w.feld[k]! * 911 + s * 4001 + (w.gebAuf[k] ? 17 : 0) + (w.pfad[k]! > 60 ? 29 : 0) + w.strasse[k]! * 7919) | 0;
    }
    if (su === a.summe) return;
    a.summe = su;
    if (!a.scharen.length) a.scharen = this.naturGeo.map((g, q) => new Schar(a.gruppe, g.g, this.stN, { iTon: 1 }, q < 6, 8));
    const sch = a.scharen;
    for (const s of sch) s.leeren();
    const setz = (q: number, x: number, y: number, g: number, gy: number, dreh: number, ton: number): void => {
      P.set(x, this.gel.hoehe(x, y), y); Q.setFromAxisAngle(OBEN, dreh); S.set(g, gy, g);
      const n = sch[q]!.dazu(M.compose(P, Q, S)); sch[q]!.daten.iTon![n] = ton;
    };
    for (let y = y0; y < Math.min(w.h, y0 + CH); y++) for (let x = x0; x < Math.min(w.b, x0 + CH); x++) {
      const k = y * w.b + x;
      if (!this.sieht(x, y)) continue;
      const z1 = zufallFeld(k, 1), z2 = zufallFeld(k, 2), z3 = zufallFeld(k, 5), jx = x + (z1 - 0.5) * 0.45, jy = y + (z2 - 0.5) * 0.45, ton = 0.82 + z3 * 0.36;
      const ba = w.baum[k]!, bo = w.boden[k]!;
      if (w.strasse[k]) {
        // Pflaster liegt schräg am Hang an
        P.set(x, this.gel.hoehe(x, y), y); R.set(this.gel.hoehe(x - 0.5, y) - this.gel.hoehe(x + 0.5, y), 1, this.gel.hoehe(x, y - 0.5) - this.gel.hoehe(x, y + 0.5)).normalize();
        Q.setFromUnitVectors(OBEN, R).multiply(QD.setFromAxisAngle(OBEN, (z3 * 4 | 0) * 1.5708)); S.set(1, 1, 1);
        const s = sch[w.strasse[k] === 2 ? 12 : 13]!, n = s.dazu(M.compose(P, Q, S)); s.daten.iTon![n] = 0.9 + z3 * 0.2;
        if (w.strasse[k] === 2) continue;
      }
      if (ba) {
        if (ba < 2) setz(3, jx, jy, 0.55, 0.6, z3 * 6, ton);
        else { const g = [0, 0, 0.5, 0.88, 1.32][ba]! * (0.85 + z2 * 0.4); setz(this.baumArt(k), jx, jy, g, g * (0.92 + z1 * 0.25), z3 * 6.28, ton); }
      } else if (w.fels[k]) { const g = 0.6 + w.fels[k]! * 0.055; setz(z1 < 0.5 ? 4 : 5, jx, jy, g, g * (0.85 + z2 * 0.5), z3 * 6.28, ton); }
      else if (w.feld[k]) setz((w.feld[k]! >= KLEE ? 9 : 5) + w.feld[k]!, x, y, 1, 1, 0, ton);
      else if (w.gebAuf[k] || w.pfad[k]! > 60) continue;
      else if (bo === GRAS) { if (z1 < 0.035) setz(10, jx, jy, 0.9 + z2 * 0.5, 1, z3 * 6, ton); else if (z1 > 0.975) setz(3, jx, jy, 0.7 + z2 * 0.5, 0.7 + z2 * 0.4, z3 * 6, ton); else if (z1 > 0.965) setz(4, jx, jy, 0.3, 0.3, z3 * 6, ton); }
      else if (bo === SAND && z1 < 0.09) setz(11, jx, jy, 0.8 + z2 * 0.5, 0.9, z3 * 6, ton);
      else if (bo === BERG && z1 < 0.1) setz(z2 < 0.5 ? 4 : 5, jx, jy, 0.35 + z2 * 0.5, 0.35 + z3 * 0.5, z3 * 6, 0.95);
    }
    for (const s of sch) s.fertig();
  }
  private baueGrenzen(): void {
    const w = this.w;
    this.steine.leeren(); this.schilder.leeren();
    const bit = 1 << this.ich;
    const setz = (sch: Schar, x: number, y: number, g: number, farbe: THREE.ColorRepresentation): void => {
      P.set(x, this.h(x, y), y); Q.setFromAxisAngle(OBEN, zufallFeld(y * w.b + x, 9) * 0.8 - 0.4); S.set(g, g, g);
      const n = sch.dazu(M.compose(P, Q, S)); C.set(farbe);
      sch.daten.iVolk!.set([C.r, C.g, C.b], n * 3); sch.daten.iBeruf!.set([1, 1, 1], n * 3); sch.daten.iGlied!.set([0, 0, 0, 0], n * 4);
    };
    for (let y = 1; y < w.h - 1; y++) for (let x = 1; x < w.b - 1; x++) {
      const k = y * w.b + x, l = w.land[k]!;
      if (!this.sieht(x, y)) continue;
      if (w.erz[k] && w.kundig[k]! & bit && w.boden[k] === BERG && (x + y * 2) % 5 === 0 && !w.gebAuf[k]) setz(this.schilder, x, y, 1, ERZFARBE[w.erz[k]!]!);
      if (l < 0 || ((x + y) & 1 && w.boden[k]! > FLACH) || (x + y) % 4 === 2 && w.boden[k]! <= FLACH) continue;
      if (w.land[k - 1] === l && w.land[k + 1] === l && w.land[k - w.b] === l && w.land[k + w.b] === l) continue;
      if (w.gebAuf[k] || w.tuerAuf[k] || w.boden[k]! <= FLACH) continue;
      setz(this.steine, x, y, 1.05, w.voelker[l]!.farbe);
    }
    this.steine.fertig(); this.schilder.fertig();
  }

  // ---------- Gebäude ----------
  private schar(karte: Map<string, Schar>, k: string, geo: () => THREE.BufferGeometry, st: { farbe: THREE.Material; tiefe: THREE.Material }, extra: Record<string, number> = {}): Schar {
    let s = karte.get(k);
    if (!s) { s = new Schar(this.s, geo(), st, extra, true, 4); karte.set(k, s); }
    return s;
  }
  private gruen = new Map<string, Schar>();
  private gruenzeug(k: string, geo: THREE.BufferGeometry): void { const s = this.schar(this.gruen, k, () => geo, this.stN, { iTon: 1 }), n = s.dazu(M); s.daten.iTon![n] = 1; }
  private ware(w: number, x: number, y: number, z: number, dreh: number, g = 1): void {
    P.set(x, y, z); Q.setFromAxisAngle(OBEN, dreh); S.set(g, g, g);
    this.waren[w]!.dazu(M.compose(P, Q, S));
  }
  private haufen(w: number, n: number, x: number, y: number): void {
    const z = this.h(x, y);
    for (let i = 0; i < n; i++) {
      const lang = w === 0 || w === 1;
      if (lang) this.ware(w, x + (i & 1 ? 0.02 : -0.02), z + ((i / 3) | 0) * 0.13, y - 0.2 + (i % 3) * 0.19, 0);
      else this.ware(w, x - 0.2 + (i & 1) * 0.38, z + (i >> 2) * 0.19, y - 0.18 + ((i >> 1) & 1) * 0.34, (i * 1.3) % 0.7 - 0.3, 0.95);
    }
  }
  private zeichneBauten(dt: number): void {
    const w = this.w;
    for (const m of [this.bauten, this.gerueste, this.plaene, this.gruen]) for (const s of m.values()) s.leeren();
    this.fluegel.leeren(); this.saege.leeren();
    for (const g of w.gebaeude.values()) {
      const d = def(g.typ);
      if (g.v !== this.ich && !this.sieht(g.tx, g.ty)) continue;
      const cx = g.x + (d.b - 1) / 2, cz = g.y + (d.t - 1) / 2, bk = d.b + 'x' + d.t;
      const y = g.eben >= 1 ? Math.max(0, g.zielhoehe) : this.h(cx, cz);
      M.makeTranslation(cx, y, cz);
      const rg = g.rang ?? g.dorf?.stufe ?? 0, mod = gebaeudeModell(g.typ, w.voelker[g.v]!.farbe, rg);
      if (!g.fertig) {
        const teil = g.fort / Math.max(1, (d.brett + d.stein) * BAUZEIT);
        const p = this.schar(this.plaene, bk, () => bauplan(d.b, d.t), this.stF); p.dazu(M);
        if (g.eben >= 1) {
          const ger = this.schar(this.gerueste, bk, () => geruest(d.b, d.t), this.stF); ger.dazu(M);
          if (teil > 0) { const s = this.schar(this.bauten, g.typ + g.v, () => mod.geo, this.stB, { iBau: 1 }); const n = s.dazu(M); s.daten.iBau![n] = 0.05 + teil * mod.hoehe; }
        }
        this.haufen(1, g.ein[1]!, g.tx - 1, g.ty); this.haufen(2, g.ein[2]!, g.tx + 1, g.ty);
        continue;
      }
      if (g.hof) {
        const h = g.hof, hm = hofModell(h.art, d.t), hs = this.schar(this.bauten, 'hof' + h.art + d.t, () => hm.geo, this.stB, { iBau: 1 });
        M.makeRotationY(-Math.PI / 2); M.setPosition(g.x + d.b, y, cz); const q = hs.dazu(M); hs.daten.iBau![q] = h.fertig ? 99 : 0.12;
        if (hm.gruen && h.fertig) this.gruenzeug('hof' + h.art + d.t, hm.gruen);
        M.makeTranslation(cx, y, cz);
      }
      const s = this.schar(this.bauten, g.typ + g.v + 'r' + rg, () => mod.geo, this.stB, { iBau: 1 });
      const n = s.dazu(M); s.daten.iBau![n] = 99;
      if (mod.gruen) this.gruenzeug(g.typ + 'r' + rg, mod.gruen);
      if (g.typ === 'vogtei') {
        // Kisten und Stapel vor dem Haus, links neben der Treppe
        for (let a = 0, q = 0; a < WZAHL && q < 4; a++) if (g.aus[a]) { for (let e = 0; e < Math.min(3, Math.ceil(g.aus[a]! / 8)); e++) this.ware(a, cx - 1.2 + (q & 1) * 0.5, y + 0.09 + e * 0.13, cz + 0.72 + (q >> 1) * 0.42, 0, 0.8); q++; }
      } else if (d.art === 'lager') {
        let q = 0;
        for (let a = 0; a < WZAHL && q < 12; a++) { const m = g.aus[a]!; if (!m) continue; const px = cx - 0.9 + (q % 4) * 0.6, pz = cz - 0.55 + ((q / 4) | 0) * 0.55; for (let e = 0; e < Math.min(5, Math.ceil(m / 4)); e++) this.ware(a, px, y + 0.09 + e * 0.13, pz, 0, 0.8); q++; }
      } else if (d.art !== 'burg' && d.art !== 'turm') {
        for (let a = 0; a < WZAHL; a++) if (g.aus[a]) this.haufen(a, Math.min(8, g.aus[a]!), g.tx + 1, g.ty);
        let q = 0;
        for (let a = 0; a < WZAHL; a++) if (g.ein[a] && q < 2) { this.haufen(a, Math.min(4, g.ein[a]!), g.tx - 1, g.ty + q * 0.0 - q * 0.5 + 0.1); q++; }
      }
      const an = g.laeuft;
      if (mod.rad) {
        const wi = (this.raeder.get(g.id) ?? 0) + (an ? dt * (mod.rad.art === 'fluegel' ? 1.3 : 14) : 0);
        this.raeder.set(g.id, wi);
        if (mod.rad.art === 'fluegel') { M.makeRotationZ(-wi); M.setPosition(cx + mod.rad.x, y + mod.rad.y, cz + mod.rad.z); this.fluegel.dazu(M); }
        else { M.makeTranslation(cx + mod.rad.x, y + mod.rad.y + 0.1 + Math.sin(wi) * 0.12, cz + mod.rad.z); this.saege.dazu(M); }
      }
      if (mod.rauch && Math.random() < dt * (an ? 7 : (d.art === 'haus' || d.art === 'burg') ? (this.schnee > 0.4 ? 3 : 1.2) : 0)) {
        const [rx, ry, rz] = mod.rauch;
        this.teil.dazu(cx + rx, y + ry, cz + rz, 0.18 + Math.random() * 0.12, 0.55, (Math.random() - 0.5) * 0.1, mod.glut ? 0x6f6a66 : 0xc9c6c0, 0.22, 2.8, { wuchs: 0.28, a: 0.42 });
        if (mod.glut && Math.random() < 0.5) this.teil.dazu(cx + rx, y + ry, cz + rz, (Math.random() - 0.5) * 0.4, 1.1, (Math.random() - 0.5) * 0.4, 0xff9a3a, 0.06, 0.8, { a: 1 });
      }
      if (w.takt - g.alarm < 30 && Math.random() < dt * 5) this.teil.dazu(cx, y + mod.hoehe * 0.6, cz + d.t / 2, 0, 0.5, 0.2, 0x55504c, 0.3, 1.4, { wuchs: 0.3, a: 0.5 });
    }
    this.fluegel.fertig(); this.saege.fertig();
  }
  private bautenFertig(): void { for (const m of [this.bauten, this.gerueste, this.plaene, this.gruen]) for (const s of m.values()) s.fertig(); }

  // ---------- Wildnis ----------
  gewaehltOrt = 0;
  private bandenLage = new Map<number, { x: number; y: number; w: number }>();
  ortBei(px: number, py: number): Ort | null {
    let best: Ort | null = null, bd = 1e9; const p = this.punkt(px, py);
    for (const o of this.w.orte) {
      if (o.leer || !this.sieht(o.x, o.y)) continue;
      const b = o.bande, q = b && b.s ? this.bildpunkt(b.x, b.y, 0.4) : null, d = q ? Math.hypot(q.x - px, q.y - py) / 14 : 99;
      const e = p ? Math.hypot(p.x - o.x, p.y - o.y + (o.art === 'fund' ? 0 : 0.6)) : 99, m = Math.min(d < 3 ? d : 99, e < (o.art === 'fund' ? 1.5 : 3.2) ? e : 99);
      if (m < bd && m < 90) { bd = m; best = o; }
    }
    return best;
  }
  private zeichneWildnis(dt: number): void {
    const w = this.w, zeit = (w.takt + this.alpha) / 10; this.woelfe.leeren();
    for (const o of w.orte) {
      if ((o.leer && o.art === 'fund') || !this.sieht(o.x, o.y)) continue;
      const mod = ortsmodell(o.art, o.fund, o.freund >= 0 ? w.voelker[o.freund]!.farbe : ''), k = 'ort' + o.art + (o.art === 'fund' ? o.fund : '') + o.freund, y = this.h(o.x, o.y);
      if (!o.leer) {
        M.makeTranslation(o.x, y, o.y); const s = this.schar(this.bauten, k, () => mod.geo, this.stB, { iBau: 1 }), n = s.dazu(M); s.daten.iBau![n] = 99;
        if (mod.gruen) this.gruenzeug(k, mod.gruen);
        if (mod.feuer) {
          const [fx, fy, fz] = mod.feuer;
          if (Math.random() < dt * 16) this.teil.dazu(o.x + fx + (Math.random() - 0.5) * 0.16, y + fy, o.y + fz + (Math.random() - 0.5) * 0.16, 0, 0.75, 0, Math.random() < 0.5 ? 0xffb03a : 0xff7a2c, 0.13, 0.55, { a: 0.95 });
          if (Math.random() < dt * 2.5) this.teil.dazu(o.x + fx, y + fy + 0.4, o.y + fz, 0.15, 0.6, 0.05, 0xc9c6c0, 0.2, 2.6, { wuchs: 0.28, a: 0.35 });
        }
      }
      if (o.leer) continue;
      if (o.art === 'dorf') for (let i = 0; i < 4; i++) this.wicht('bauer', o.x + [-0.9, 0.95, -1.4, 1.7][i]!, o.y + [1.3, 1.35, 0.3, 0.9][i]!, [2.4, -2.4, 0.6, -0.4][i]! + Math.sin(zeit * 0.3 + i) * 0.4, 0, zeit, i, 0xb9a36a, [0xd8b04c, 0x9c4a2c, 0x4f8f8a, 0xe6c566][i]!);
      if (o.art === 'fund' && o.fund === 2) for (let i = 0; i < 2; i++) this.wicht('traeger', o.x + [1.0, 0.0][i]!, o.y + [0.9, 0.85][i]!, [-2.2, 1.6][i]!, 0, zeit, i, 0x9a8a72, 0x8a6a48);
      const b = o.bande; if (!b) continue;
      const gx = b.x + (b.zx - b.x) * b.t, gy = b.y + (b.zy - b.y) * b.t; if (b.s && !this.sieht(Math.round(gx), Math.round(gy))) continue;
      let l = this.bandenLage.get(o.id); if (!l) { l = { x: gx, y: gy, w: 0 }; this.bandenLage.set(o.id, l); }
      l.x += (gx - l.x) * Math.min(1, dt * 9); l.y += (gy - l.y) * Math.min(1, dt * 9);
      const kampf = w.takt - b.alarm < 25, geht = b.s > 0 && b.t > 0 && !kampf; let ziel = geht ? Math.atan2(b.zx - b.x, b.zy - b.y) : l.w;
      if (kampf) { let nd = 9; for (const u of w.soldatenDraussen) { const d = Math.hypot(u.x - gx, u.y - gy); if (d < nd) { nd = d; ziel = Math.atan2(u.x - gx, u.y - gy); } } }
      l.w += Math.atan2(Math.sin(ziel - l.w), Math.cos(ziel - l.w)) * Math.min(1, dt * 7);
      const n = lebende(o);
      for (let i = 0; i < n; i++) {
        const a = i * 2.4 + 0.5, r = b.s || kampf ? 0.35 + (i % 3) * 0.38 : 1.15 + (i % 2) * 0.35, x = l.x + Math.cos(a) * r, z = l.y + Math.sin(a) * r * 0.8 + (b.s || kampf ? 0 : 0.8), wi = b.s || kampf ? l.w + Math.sin(i * 9) * 0.3 : Math.atan2(l.x - x, l.y + 0.8 - z) + Math.sin(zeit * 0.4 + i) * 0.3;
        if (o.art === 'raeuber') this.wicht('holzfaeller', x, z, wi, geht ? 1 : kampf ? 2 : 0, zeit, i, 0x5a463c, 0x3a3230);
        else {
          const ph = zeit * 11 + i * 1.7, sch = geht ? Math.sin(ph) * 0.7 : 0; P.set(x, this.h(x, z) + (geht ? Math.abs(Math.cos(ph)) * 0.05 : kampf ? Math.max(0, Math.sin(zeit * 9 + i * 2)) * 0.12 : 0), z); Q.setFromAxisAngle(OBEN, wi); S.set(1.05, 1.05, 1.05);
          const q = this.woelfe.dazu(M.compose(P, Q, S)); this.woelfe.daten.iGlied!.set([sch, 0, 0, 0], q * 4); this.woelfe.daten.iVolk!.set([1, 1, 1], q * 3); this.woelfe.daten.iBeruf!.set([1, 1, 1], q * 3);
        }
      }
      if (b.lp < b.max * 0.99) {
        const kq = this.kam.k.quaternion, q = b.lp / b.max, br = 1.3, hy = this.h(l.x, l.y) + 1.55;
        P.set(l.x, hy, l.y); S.set(br + 0.08, 0.15, 1); this.balkenH.dazu(M.compose(P, kq, S)); R.set(-(1 - q) * br * 0.5, 0, 0.01).applyQuaternion(kq); P.add(R); S.set(br * Math.max(0.02, q), 0.09, 1); this.balkenV.dazu(M.compose(P, kq, S));
      }
    }
    this.woelfe.fertig();
  }
  /** Eine Figur, die keine Einheit ist; art 0 steht, 1 geht, 2 kämpft */
  private wicht(b: Beruf, x: number, y: number, w: number, art: number, zeit: number, i: number, kittel: number, hut: number): void {
    const ph = zeit * 9 + i * 1.7, f = this.figuren.get(b)!, q = ((zeit * 1.1 + i * 0.37) % 1 + 1) % 1, bein = art === 1 ? Math.sin(ph) * 0.65 : 0;
    P.set(x, this.h(x, y), y); Q.setFromAxisAngle(OBEN, w); S.set(0.74, 0.87, 0.74); const n = f.dazu(M.compose(P, Q, S));
    f.daten.iGlied!.set([bein, art === 1 ? Math.abs(Math.cos(ph)) * 0.035 : Math.sin(zeit * 2 + i) * 0.006, art === 2 ? (q < 0.6 ? -0.5 - (q / 0.6) * 2.2 : -2.7 + ((q - 0.6) / 0.4) * 2.2) : -bein * 0.8, art === 2 ? -0.7 : bein * 0.8], n * 4);
    C.set(kittel); f.daten.iVolk!.set([C.r, C.g, C.b], n * 3); C.set(hut); f.daten.iBeruf!.set([C.r, C.g, C.b], n * 3);
  }

  // ---------- Leute ----------
  private zeichneLeute(dt: number): void {
    const w = this.w, zeit = (w.takt + this.alpha) / 10;
    for (const f of [...this.figuren.values(), ...this.truppen]) f.leeren();
    const sa = this.satz[this.kam.abstand > 30 ? 1 : 0]!;
    if (sa.figuren !== this.figuren) { for (const f of [...this.figuren.values(), ...this.truppen]) f.fertig(); this.figuren = sa.figuren; this.truppen = sa.truppen; for (const f of [...this.figuren.values(), ...this.truppen]) f.leeren(); }
    this.esel.leeren(); this.boote.leeren(); this.kaehne.leeren();
    const ruft = new Set<number>();
    this.ringe.leeren(); this.balkenH.leeren(); this.balkenV.leeren();
    const kq = this.kam.k.quaternion;
    for (const u of w.einheiten.values()) {
      if (u.innen) continue;
      const l = this.lagen.get(u.id);
      if (!l || (u.v !== this.ich && !this.sieht(u.x, u.y))) continue;
      const x = l.px + (l.x - l.px) * this.alpha, y = l.py + (l.y - l.py) * this.alpha;
      const vx = l.x - l.px, vy = l.y - l.py, tempo = Math.hypot(vx, vy);
      let geht = tempo > 0.004, ziel = l.w, re = 0, li = 0, bein = 0, hub = 0;
      let zx = 0, zy = 0;
      const t = u.tun, soldat = istSoldat(u.beruf), ph = zeit * 9 + u.id * 1.7;
      if (geht) ziel = Math.atan2(vx, vy);
      else if (soldat && u.feind) { const f = w.einheiten.get(u.feind); if (f) { zx = f.x - x; zy = f.y - y; } }
      else if (u.belagert) { const g = w.gebaeude.get(u.belagert); if (g) { zx = g.tx - x; zy = g.ty - 1 - y; } }
      else if (t?.a === 'arbeit' && t.s === 1) { zx = (t.ziel % w.b) - x; zy = ((t.ziel / w.b) | 0) - y; }
      else if (t?.a === 'bauen' && t.s === 1) { const g = w.gebaeude.get(t.zu); if (g) { const d = def(g.typ); zx = g.x + (d.b - 1) / 2 - x; zy = g.y + (d.t - 1) / 2 - y; } }
      if (Math.abs(zx) + Math.abs(zy) > 0.2) ziel = Math.atan2(zx, zy);
      let dw = ziel - l.w; dw = Math.atan2(Math.sin(dw), Math.cos(dw));
      l.w += dw * Math.min(1, dt * 11);
      if (!FR.intersectsSphere(LU.set(R.set(x, 1, y), 3))) continue; // außerhalb des Bildes, samt Schatten
      if (geht) { bein = Math.sin(ph) * 0.65; re = -bein * 0.8; li = bein * 0.8; hub = Math.abs(Math.cos(ph)) * 0.035; }
      else hub = Math.sin(zeit * 2 + u.id) * 0.006;
      const hieb = (z: number, d: number): number => { const q = (((zeit * 10 + z * 3) % d) + d) % d / d; return q < 0.6 ? -0.5 - (q / 0.6) * 2.2 : -2.7 + ((q - 0.6) / 0.4) * 2.2; };
      if (!geht && t?.a === 'arbeit' && t.s === 1) {
        if (u.beruf === 'fischer') { re = -1.15 + Math.sin(zeit * 1.5 + u.id) * 0.08; li = -1.0; }
        else if (u.beruf === 'foerster' || u.beruf === 'wasserholer') { re = -0.7 + Math.sin(zeit * 5) * 0.4; li = -0.7; }
        else if (u.beruf === 'bauer') { re = -0.8 + Math.sin(zeit * 6) * 0.5; li = -0.6; }
        else { re = hieb(0, 14); li = re * 0.8; }
      } else if (!geht && ((t?.a === 'bauen' && !t.leer || t?.a === 'pflastern') && t.s === 1 || (t?.a === 'erkunden' || t?.a === 'abstecken') && t.s === 1)) re = hieb(u.id, 9);
      else if (!geht && soldat && (u.feind || u.belagert)) {
        if (u.beruf === 'bogen') { li = -1.5; re = u.cd > SCHLAG.bogen - 5 ? -0.4 : -1.5; }
        else { const q = 1 - u.cd / 11; re = q < 0.35 ? -0.6 - q * 1.2 : -1 - (q - 0.35) * 2.6; li = -0.75; }
      } else if (soldat && u.beruf !== 'bogen') { li = -0.35 + li * 0.3; re = -0.3 + re * 0.4; }
      const handel = t?.a === 'handeln', faehrt = t?.a === 'rudern' && t.s > 0 && t.s < 4;
      if (u.traegt >= 0 && !handel && !faehrt) { re = li = -2.95; }
      if (faehrt) { bein = -1.45; hub = 0; re = li = t.s === 2 ? -1.1 + Math.sin(zeit * 2.2) * 0.25 : -0.9 + Math.sin(zeit * 5) * 0.5; }
      const g = u.beruf === 'hauptmann' ? 1.02 : soldat ? 0.84 : 0.74, z = faehrt ? 0.03 + Math.sin(zeit * 1.6 + u.id) * 0.025 : this.h(x, y);
      if (faehrt) { P.set(x, z, y); Q.setFromAxisAngle(OBEN, l.w); S.set(1, 1, 1); this.kaehne.dazu(M.compose(P, Q, S)); }
      const eigen = zufallFeld(u.id, 21), gr = soldat ? 1 : 0.95 + eigen * 0.1;
      P.set(x, z, y); Q.setFromAxisAngle(OBEN, l.w); S.set(g * 0.94, g * 1.1 * gr, g * 0.94);
      const fr = zufallFeld(u.id, 22) < 0.5 ? FRAUEN.indexOf(u.beruf) : -1, tr = fr >= 0 ? STAEMME.length + fr : truppeVon(w, u), f = tr >= 0 ? this.truppen[tr]! : this.figuren.get(u.beruf)!, n = f.dazu(M.compose(P, Q, S));
      f.daten.iGlied!.set([bein, hub, re, li], n * 4);
      C.set(w.voelker[u.v]!.farbe); const hell = C.r * 0.3 + C.g * 0.59 + C.b * 0.11; C.lerp(R3.setRGB(hell + 0.05, hell + 0.04, hell + 0.03), 0.3).multiplyScalar(soldat ? 0.8 : 0.72 + eigen * 0.22); f.daten.iVolk!.set([C.r, C.g, C.b], n * 3);
      C.set(soldat ? HELM[u.stufe]! : u.beruf === 'traeger' ? TRAEGERFARBEN[u.id % TRAEGERFARBEN.length]! : BERUFSFARBE[u.beruf] ?? 0xffffff); f.daten.iBeruf!.set([C.r, C.g, C.b], n * 3);
      if (handel) {
        if (t.s < 2) ruft.add(t.ziel);
        // Der Esel trottet hinterher, die Last liegt auf seinem Rücken
        const ex = x - Math.sin(l.w) * 0.85, ey = y - Math.cos(l.w) * 0.85, ez = this.h(ex, ey);
        P.set(ex, ez, ey); Q.setFromAxisAngle(OBEN, l.w); S.set(1, 1, 1);
        const e = this.esel, q = e.dazu(M.compose(P, Q, S)), sch = Math.sin(ph * 0.8) * 0.45;
        e.daten.iGlied!.set([geht ? sch : 0, geht ? Math.abs(Math.cos(ph * 0.8)) * 0.02 : 0, 0, 0], q * 4);
        C.set(w.voelker[u.v]!.farbe); e.daten.iVolk!.set([C.r, C.g, C.b], q * 3); e.daten.iBeruf!.set([1, 1, 1], q * 3);
        if (u.traegt >= 0) for (let i = 0; i < 3; i++) this.ware(u.traegt, ex - Math.sin(l.w) * (i - 1) * 0.17, ez + 0.7 + (i === 1 ? 0.11 : 0), ey - Math.cos(l.w) * (i - 1) * 0.17, l.w, 0.8);
      } else if (faehrt) { if (u.traegt >= 0) this.ware(u.traegt, x + Math.sin(l.w) * 0.38, z + 0.22, y + Math.cos(l.w) * 0.38, l.w, 0.9); }
      else if (u.traegt >= 0) this.ware(u.traegt, x, z + (0.96 + hub) * g, y, l.w, 0.92);
      const aus = this.auswahl.has(u.id);
      if (aus) { P.set(x, z + 0.06, y); S.setScalar(g * 1.25); Q.identity(); this.ringe.dazu(M.compose(P, Q, S)); }
      if (soldat) {
        const q = u.lp / maxLp(w, u);
        if (aus || q < 0.99) {
          const br = 0.62;
          P.set(x, z + g * 1.28, y); S.set(br + 0.06, 0.12, 1); this.balkenH.dazu(M.compose(P, kq, S));
          R.set(-(1 - q) * br * 0.5, 0, 0.01).applyQuaternion(kq); P.add(R); S.set(br * Math.max(0.02, q), 0.07, 1); this.balkenV.dazu(M.compose(P, kq, S));
        }
      }
      if (geht && soldat && this.schnee < 0.3 && Math.random() < dt * 0.7) this.teil.dazu(x, z + 0.05, y, 0, 0.15, 0, 0xcbb890, 0.14, 0.7, { wuchs: 0.25, a: 0.35 });
    }
    for (const q of Object.values(this.wild)) q.leeren();
    this.tiere.zeichne(dt, this.kam.x, this.kam.z, 16 + this.kam.abstand * 1.4, (x, y) => this.sieht(x, y), (x, y) => this.h(x, y), (art, x, h, y, w, neig, bein, gr) => {
      const f = this.wild[art]; P.set(x, h, y); Q.setFromAxisAngle(OBEN, w); if (neig) Q.multiply(QN.setFromAxisAngle(R.set(1, 0, 0), neig)); S.set(gr, gr, gr);
      const n = f.dazu(M.compose(P, Q, S)); f.daten.iGlied!.set([bein, 0, 0, 0], n * 4); f.daten.iVolk!.set([1, 1, 1], n * 3); f.daten.iBeruf!.set([1, 1, 1], n * 3);
    });
    for (const q of Object.values(this.wild)) q.fertig();
    this.zeichneWildnis(dt); this.bautenFertig();
    for (const f of [...this.figuren.values(), ...this.truppen]) f.fertig();
    this.esel.fertig();
    for (const k of ruft) if (!this.anleger.has(k)) this.anleger.set(k, 0);
    for (const [k, da] of this.anleger) {
      // Das Boot segelt heran, solange ein Händler unterwegs zum Ufer ist, und danach wieder fort
      const n = Math.max(0, Math.min(1, da + (ruft.has(k) ? dt : -dt) * 0.16)), q = bootsfeld(w, k), d = q - k;
      if ((n <= 0 && !ruft.has(k)) || q < 0) { this.anleger.delete(k); continue; }
      this.anleger.set(k, n);
      const dx = Math.abs(d) === 1 ? d : 0, dy = dx ? 0 : Math.sign(d), weit = 0.9 + (1 - n) ** 2 * 9;
      const x = (k % w.b) + dx * weit, y = ((k / w.b) | 0) + dy * weit, g = Math.min(1, n * 5);
      if (!this.sieht(k % w.b, (k / w.b) | 0)) continue;
      P.set(x, 0.02 + Math.sin(zeit * 1.4 + k) * 0.03, y); Q.setFromAxisAngle(OBEN, dx ? 0.25 : 1.35); S.set(g, g, g); this.boote.dazu(M.compose(P, Q, S));
    }
    // Kähne am Ufer, solange ihr Fischer an Land ist
    for (const g of w.gebaeude.values()) {
      if (g.steg === undefined || !g.fertig) continue;
      const u = w.einheiten.get(g.arbeiter), q = liegt(w, g.steg);
      if (q < 0 || (u?.tun?.a === 'rudern' && u.tun.s > 0 && u.tun.s < 4) || (g.v !== this.ich && !this.sieht(g.x, g.y))) continue;
      const x = g.steg % w.b, y = (g.steg / w.b) | 0, dx = (q % w.b) - x, dy = ((q / w.b) | 0) - y;
      P.set(x + dx * 1.0, w.eis ? 0.1 : 0.03 + Math.sin(zeit * 1.6 + g.id) * 0.025, y + dy * 1.0); Q.setFromAxisAngle(OBEN, dx ? 0.3 : 1.3); S.set(1, 1, 1); this.kaehne.dazu(M.compose(P, Q, S));
    }
    this.boote.fertig(); this.kaehne.fertig();
    this.ringe.fertig(); this.balkenH.fertig(); this.balkenV.fertig();
  }

  // ---------- Bauvorschau ----------
  private geistKreis: { x: number; y: number; r: number } | null = null;
  setzeGeist(typ: Typ | null, x = 0, y = 0, ok = true): void {
    if (typ !== (this.geistTyp || null)) {
      if (this.geist) { this.s.remove(this.geist); (this.geist.material as THREE.Material).dispose(); this.geist = null; }
      this.geistTyp = typ ?? '';
      if (typ) {
        this.geist = new THREE.Mesh(gebaeudeModell(typ, this.w.voelker[this.ich]!.farbe).geo, new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.78 }));
        this.geist.renderOrder = 4; this.s.add(this.geist);
        const gr = gebaeudeModell(typ, this.w.voelker[this.ich]!.farbe).gruen; if (gr) this.geist.add(new THREE.Mesh(gr, laubstoff()));
      } else this.punkte.leeren(), this.punkte.fertig();
    }
    if (!typ || !this.geist) { this.feld.count = 0; this.geistKreis = null; return; }
    const d = def(typ);
    this.geistKreis = d.art === 'zier' || typ === 'vogtei' ? { x: x + (d.b - 1) / 2, y: y + (d.t - 1) / 2, r: d.radius! } : null;
    let z = 0;
    for (let q = 0; q < d.t; q++) for (let p = 0; p < d.b; p++) z += this.h(x + p, y + q);
    z /= d.b * d.t;
    this.geist.position.set(x + (d.b - 1) / 2, z + 0.03, y + (d.t - 1) / 2);
    (this.geist.material as THREE.MeshLambertMaterial).color.set(ok ? 0xffffff : 0xff7a66);
    let n = 0;
    for (let q = 0; q <= d.t; q++) for (let p = 0; p < d.b; p++) {
      if (q === d.t && p !== d.b >> 1) continue;
      M.makeTranslation(x + p, this.h(x + p, y + q) + 0.09, y + q);
      this.feld.setMatrixAt(n, M); this.feld.setColorAt(n, C.set(!ok ? 0xff4a3a : q === d.t ? 0xffe27a : 0x7dff6a)); n++;
    }
    this.feld.count = n; this.feld.instanceMatrix.needsUpdate = true; if (this.feld.instanceColor) this.feld.instanceColor.needsUpdate = true;
  }
  /** Mögliche Bauplätze als Punkte (linke obere Ecke der Grundfläche) */
  setzeHinweise(typ: Typ, plaetze: number[]): void {
    this.hinweise = plaetze;
    const d = def(typ), w = this.w;
    this.punkte.leeren();
    for (const k of this.hinweise) {
      const x = (k % w.b) + (d.b - 1) / 2, y = ((k / w.b) | 0) + (d.t - 1) / 2;
      M.makeTranslation(x, this.h(x, y) + 0.3, y); this.punkte.dazu(M);
    }
    this.punkte.fertig();
  }
  /** Vorschau einer Straße als Punktreihe */
  setzeVerlauf(l: number[]): void {
    this.punkte.leeren();
    for (const k of l) { const x = k % this.w.b, y = (k / this.w.b) | 0; M.makeTranslation(x, this.h(x, y) + 0.3, y); this.punkte.dazu(M); }
    this.punkte.fertig();
  }
  private pinsel: { x: number; y: number; r: number } | null = null;
  setzePinsel(x: number, y: number, r: number): void { this.pinsel = r > 0 && x >= 0 ? { x, y, r } : null; }
  private kreis(cx: number, cy: number, r: number): void {
    const p = this.linie.geometry.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < 97; i++) { const a = (i / 97) * 6.2832, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; p.setXYZ(i, x, this.h(x, y) + 0.18, y); }
    p.needsUpdate = true;
  }
  private zeichneKreis(): void {
    const v = this.pinsel ?? this.geistKreis;
    if (v) {
      const k = 'p' + v.x + ':' + v.y + ':' + v.r;
      this.linie.visible = true; if (k !== this.linieSchluessel) { this.linieSchluessel = k; this.kreis(v.x, v.y, v.r); }
      return;
    }
    const g = this.gewaehlt ? this.w.gebaeude.get(this.gewaehlt) : undefined;
    if (!g) { this.linie.visible = false; this.linieSchluessel = ''; return; }
    const d = def(g.typ), sammelt = d.art === 'sammeln' && g.v === this.ich;
    const k = g.id + ':' + g.ax + ':' + g.ay + ':' + (g.dorf?.stufe ?? '');
    this.linie.visible = true;
    if (k === this.linieSchluessel) return;
    this.linieSchluessel = k;
    const cx = sammelt ? g.ax : g.x + (d.b - 1) / 2, cy = sammelt ? g.ay : g.y + (d.t - 1) / 2;
    const r = d.art === 'sammeln' || d.art === 'turm' || d.art === 'burg' || d.art === 'heiler' || d.art === 'mine' || d.art === 'zier' ? d.radius ?? 2 : Math.max(d.b, d.t) * 0.8;
    this.kreis(cx, cy, g.dorf ? dorfKreis(g) : r);
  }

  // ---------- Bild ----------
  zeichne(dt: number, alpha: number): void {
    const w = this.w;
    this.alpha = alpha;
    uni.uZeit.value += dt; this.uhrR += dt;
    const j = (w.takt % JAHR) / JAHR, wa = WINTER_AB / JAHR;
    this.eis += ((w.eis ? 1 : 0) - this.eis) * Math.min(1, dt * 0.8);
    this.schnee += ((w.winter() ? 1 : 0) - this.schnee) * Math.min(1, dt * 0.35);
    uni.uSchnee.value = this.schnee;
    // Laub: Frühling hellgrün, Sommer satt, Herbst orange, Winter braun
    const herbst = Math.min(1, Math.max(0, (j - wa * 0.72) / (wa * 0.2)));
    L.setRGB(1, 1, 1).lerp(H1, herbst).lerp(H2, this.schnee);
    if (j < 0.12) L.lerp(H0, 1 - j / 0.12);
    uni.uLaub.value.copy(L);
    this.sonne.color.set(0xffe9c4).lerp(C.set(0xe4ebff), this.schnee * 0.7); this.sonne.intensity = 3.9 - this.schnee * 1.3;
    this.himmel.color.set(0xb4d2f4); this.himmel.intensity = 1.55 - this.schnee * 0.35;

    this.kam.zeichne(dt, (x, z) => this.gel.hoehe(x, z));
    const wt = this.kam.weite, sr = Math.min(60, wt * 0.6 + 12);
    const kx = this.kam.k.position.x, kz = this.kam.k.position.z;
    const zx = this.kam.x * 0.85 + kx * 0.15, zz = this.kam.z * 0.85 + kz * 0.15;
    if (this.sonne.castShadow) {
      const ra = (sr * 2) / this.sonne.shadow.mapSize.x * 4, sx = Math.round(zx / ra) * ra, sz = Math.round(zz / ra) * ra;
      this.sonne.position.set(sx - 34, 56, sz + 24); this.sonne.target.position.set(sx, 0, sz);
      const c = this.sonne.shadow.camera;
      if (Math.abs(c.right - sr) > 0.5) { c.left = -sr; c.right = sr; c.top = sr; c.bottom = -sr; c.near = 5; c.far = 160; c.updateProjectionMatrix(); }
    } else { this.sonne.position.set(zx - 34, 56, zz + 24); this.sonne.target.position.set(zx, 0, zz); }

    this.luft.zeichne(this.kam.k);
    uni.uDunst.value.set(wt * 0.95 + 4, wt * 2.4 + 42);
    this.gel.zeichne(dt, this.eis, this.kam);
    // Abschnitte außerhalb des Bilds nicht zeichnen; der Rand ist großzügig, damit Schatten nicht verschwinden
    FR.setFromProjectionMatrix(M.multiplyMatrices(this.kam.k.projectionMatrix, this.kam.k.matrixWorldInverse));
    for (let i = 0; i < this.natur.length; i++) { KU.center.set((i % this.nx + 0.5) * CH, 2, (((i / this.nx) | 0) + 0.5) * CH); this.natur[i]!.gruppe.visible = FR.intersectsSphere(KU); }
    // Blütenstaub im Sonnenlicht
    if (this.schnee < 0.2 && Math.random() < dt * 7) this.teil.dazu(this.kam.x + (Math.random() - 0.5) * wt, 0.6 + Math.random() * 2.5, this.kam.z + (Math.random() - 0.5) * wt * 0.8, 0.7, 0.12, 0.35, 0xfffbd8, 0.05 + wt * 0.0012, 5, { a: 0.75 });
    this.uhrN += dt;
    if (this.uhrN > 0.06) { this.uhrN = 0; this.baueNatur(this.naturZeiger); this.naturZeiger = (this.naturZeiger + 1) % this.natur.length; }
    if (this.landStand !== w.landNeu || this.uhrR > 2) { this.landStand = w.landNeu; this.uhrR = 0; this.baueGrenzen(); }

    for (const s of this.waren) s.leeren();
    for (const p of w.stapel.values()) if (this.sieht(p.x, p.y)) this.haufen(p.w, p.n, p.x, p.y);
    this.zeichneBauten(dt); this.zeichneLeute(dt);
    for (const s of this.waren) s.fertig();
    this.zeichneKreis();

    this.pfeile.leeren();
    this.flug = this.flug.filter((f) => {
      f.t += dt / f.d;
      if (f.t >= 1) return false;
      const b = (t: number): THREE.Vector3 => new THREE.Vector3(f.x + (f.x2 - f.x) * t, f.y + (f.y2 - f.y) * t + Math.sin(t * Math.PI) * 0.9, f.z + (f.z2 - f.z) * t);
      const a = b(f.t); M.lookAt(b(Math.min(1, f.t + 0.05)), a, OBEN); M.setPosition(a); this.pfeile.dazu(M);
      return true;
    });
    this.pfeile.fertig();
    for (const s of this.fallen) s.leeren();
    this.faellt = this.faellt.filter((f) => {
      f.t += dt;
      if (f.t > 2.2) return false;
      const a = Math.min(1, f.t / 0.9); const wi = a * a * 1.5;
      P.set(f.x, this.h(f.x, f.y) - Math.max(0, f.t - 1.5) * 0.7, f.y); Q.setFromAxisAngle(R.set(Math.cos(f.w), 0, Math.sin(f.w)), wi); S.setScalar(1);
      const s = this.fallen[f.art]!; const n = s.dazu(M.compose(P, Q, S)); s.daten.iTon![n] = 1;
      return true;
    });
    for (const s of this.fallen) s.fertig();
    this.feuer = this.feuer.filter((f) => {
      f.t -= dt;
      const st = Math.min(1, f.t / 4), z = this.h(f.x, f.y);
      for (let i = 0; i < 3; i++) if (Math.random() < dt * 26 * st) {
        const px = f.x + (Math.random() - 0.5) * 2 * f.r, py = f.y + (Math.random() - 0.5) * 2 * f.r;
        this.teil.dazu(px, z + 0.1, py, 0, 1.4, 0, [0xffc04a, 0xff8a2a, 0xe8501c][i]!, 0.45, 0.8, { wuchs: -0.3, a: 0.9 });
        if (Math.random() < 0.4) this.teil.dazu(px, z + 1, py, 0.25, 1.1, 0, 0x3a3634, 0.5, 2.6, { wuchs: 0.5, a: 0.5 });
      }
      return f.t > 0;
    });
    if (this.schnee > 0.3) for (let i = 0; i < 3; i++) if (Math.random() < dt * 60 * this.schnee) {
      this.teil.dazu(this.kam.x + (Math.random() - 0.5) * wt * 1.3, 7 + wt * 0.1, this.kam.z + (Math.random() - 0.5) * wt * 1.1, 0.5, -2.2, 0.2, 0xffffff, 0.05 + wt * 0.0022, 3.6, { a: 0.85 });
    }
    this.markeNetz.visible = this.marke.t > 0;
    if (this.marke.t > 0) { this.marke.t -= dt; this.markeNetz.position.set(this.marke.x, this.h(this.marke.x, this.marke.y) + 0.12, this.marke.y); this.markeNetz.scale.setScalar(0.6 + this.marke.t * 1.6); (this.markeNetz.material as THREE.MeshBasicMaterial).color.set(this.marke.f); }
    const hp = this.canvas.clientHeight * this.r.getPixelRatio();
    this.teil.zeichne(dt, hp / (2 * Math.tan((this.kam.k.fov * Math.PI) / 360)));
    this.r.shadowMap.autoUpdate = false; if (this.sonne.castShadow && (this.bildNr++ & 1) === 0) this.r.shadowMap.needsUpdate = true; // Schatten jedes zweite Bild
    if (this.nach) this.nach.zeichne(this.r, this.s, this.kam.k); else this.r.render(this.s, this.kam.k);
  }

  // ---------- Zeigen und Greifen ----------
  private strahl(px: number, py: number): THREE.Ray {
    const rc = this.canvas.getBoundingClientRect();
    ST.setFromCamera(new THREE.Vector2(((px - rc.left) / rc.width) * 2 - 1, -((py - rc.top) / rc.height) * 2 + 1), this.kam.k);
    return ST.ray;
  }
  /** Bodenpunkt unter dem Zeiger; mitBauten: trifft auch die Körper der Gebäude */
  punkt(px: number, py: number, mitBauten = false): { x: number; y: number; g: number } | null {
    const r = this.strahl(px, py), w = this.w;
    if (r.direction.y >= -0.02) return null;
    let t = Math.max(0, (r.origin.y - 11) / -r.direction.y);
    const p = new THREE.Vector3();
    for (let i = 0; i < 1500; i++, t += 0.08) {
      r.at(t, p);
      if (p.x < -0.5 || p.z < -0.5 || p.x > w.b - 0.5 || p.z > w.h - 0.5) { if (p.y < 0) return null; continue; }
      const k = Math.round(p.z) * w.b + Math.round(p.x);
      if (mitBauten && w.gebAuf[k]! > 0) {
        const g = w.gebaeude.get(w.gebAuf[k]!)!;
        if ((g.v === this.ich || this.sieht(g.tx, g.ty)) && p.y < g.zielhoehe + (g.fertig ? gebaeudeModell(g.typ, w.voelker[g.v]!.farbe, g.rang ?? g.dorf?.stufe).hoehe * (g.hof && p.x > g.x + def(g.typ).b - 0.5 ? 0.3 : 0.8) : 0.4)) return { x: Math.round(p.x), y: Math.round(p.z), g: g.id };
      }
      if (p.y <= this.h(p.x, p.z)) return { x: p.x, y: p.z, g: 0 };
    }
    return null;
  }
  bildpunkt(x: number, y: number, hoch = 0.5): { x: number; y: number; vorn: boolean } {
    const v = new THREE.Vector3(x, this.h(x, y) + hoch, y).project(this.kam.k), rc = this.canvas.getBoundingClientRect();
    return { x: rc.left + ((v.x + 1) / 2) * rc.width, y: rc.top + ((1 - v.y) / 2) * rc.height, vorn: v.z < 1 };
  }
  einheitBei(px: number, py: number, r: number, passt: (u: Einheit) => boolean): Einheit | null {
    let best: Einheit | null = null, bd = r;
    for (const u of this.w.einheiten.values()) {
      if (u.innen || !passt(u) || !this.sieht(u.x, u.y)) continue;
      const o = this.ort(u), b = this.bildpunkt(o.x, o.y, 0.4), d = Math.hypot(b.x - px, b.y - py);
      if (d < bd) { bd = d; best = u; }
    }
    return best;
  }
  einheitenIm(x1: number, y1: number, x2: number, y2: number, passt: (u: Einheit) => boolean): number[] {
    const l: number[] = [];
    for (const u of this.w.einheiten.values()) {
      if (u.innen || !passt(u)) continue;
      const o = this.ort(u), b = this.bildpunkt(o.x, o.y, 0.4);
      if (b.vorn && b.x >= Math.min(x1, x2) && b.x <= Math.max(x1, x2) && b.y >= Math.min(y1, y2) && b.y <= Math.max(y1, y2)) l.push(u.id);
    }
    return l;
  }
  hoeheVon(g: Gebaeude): number { return gebaeudeModell(g.typ, this.w.voelker[g.v]!.farbe, g.rang ?? g.dorf?.stufe).hoehe; }
}
const QD = new THREE.Quaternion();
const LU = new THREE.Sphere(), FR = new THREE.Frustum(), KU = new THREE.Sphere(new THREE.Vector3(), CH * 0.75 + 4);
const R = new THREE.Vector3(), L = new THREE.Color(), H0 = new THREE.Color(1.25, 1.25, 0.8), H1 = new THREE.Color(2.3, 0.9, 0.42), H2 = new THREE.Color(1.0, 0.72, 0.7), ST = new THREE.Raycaster();
