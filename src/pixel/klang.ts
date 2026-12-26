// Alle Klänge entstehen im Browser, es gibt keine Tondateien. Die Noten kommen aus musik.ts
import { FORM, STUECKE, noten, ruhe, tonhoehe, weise } from './musik.ts';
import type { Lage, Note } from './musik.ts';

export const laut = { gesamt: 100, musik: 60, ton: 70, natur: 60, stumm: false }; // 0 bis 100
export type Laut = 'musik' | 'ton' | 'natur';
export interface Umgebung { winter: boolean; nacht: boolean; regen: boolean; meer: number; feuer: number; ort?: string; dorf?: number; tag?: number; jahr?: number } // tag und jahr wie in musik.ts, ort: Insel oder Provinz im Bild, dorf: 0 bis 1, wie viel Dorf man gerade sieht
export const musikLage: Lage = { saat: 1, stueck: 0, winter: false, nacht: false, schicht: 0, ort: '' };
/** So viele Singvögel gibt es dort, 1 ist die Heimat */
const VOEGEL: Record<string, number> = { bluete: 1.5, wald: 1.6, moor: 0.5, duenen: 0.25, stein: 0.4, ring: 0.6, nord: 0, feuer: 0, grotte: 0 };
const SAITEN = 64; // so viele fertige Saiten bleiben im Speicher, je gut 400 KB
const FANFARE = new Set(['ziel', 'erfolg', 'land', 'wachsen', 'wissen', 'fund', 'hirsch', 'heimkehr', 'mal', 'feuer', 'sieg', 'segen', 'neu', 'frost', 'tau', 'stern', 'fall']);

/** Ausgleich der Geräusche untereinander, nach gemessener Lautheit auf einem kleinen Lautsprecher (Ziel: Bedienung leise, Freude deutlich, nichts sticht heraus). Was hier fehlt, hat 1 */
const STAERKE: Record<string, number> = {
  sieg: 0.63, neu: 0.66, mal: 0.88, feuer: 0.88, wachsen: 0.75, land: 0.74, ziel: 0.75, erfolg: 0.87, nein: 0.35, stern: 0.82, heimkehr: 0.74, warnung: 1.3,
  folge: 0.92, segen: 1.4, siegel: 0.85, fall: 0.94, hirsch: 0.89, unheil: 0.6, fund: 1, stufe: 0.94, wissen: 1, kauf: 0.89, bauen: 1, getroffen: 2,
  beben: 1.6, tau: 1, frost: 1, ablegen: 1.2, baumfall: 1.2, abriss: 4.5, holz: 1.5, beere: 1.4, stein: 1.4, klick: 3.5, reiter: 2.3, helfen: 4.5,
  kristallhuette: 0.35, glashuette: 0.35, leuchtturm: 0.47, stahlwerk: 0.46, runenschmiede: 0.41, schmelze: 0.53, kaserne: 0.53, backhaus: 0.8, ziegelei: 2.2, lehmgrube: 2.3, markt: 0.76, weberei: 1.6,
  holzfaeller: 2.5, goldschmied: 1, badehaus: 1.1, windmuehle: 1.2, schaeferei: 1.1, fischer: 1.3, koehler: 1.6, taucher: 1.2, hof: 1.1, jagdhuette: 1.9, goldmine: 1.4, saegewerk: 1.3,
  steinbruch: 1.9, kohlemine: 2.8, erzmine: 2.8, traeger: 3.5,
};

/** Regler 0 bis 100 in Lautstärke; die drei Gruppen sind so abgestimmt, dass sie bei gleichem Regler zueinander passen */
export const pegel = (k: Laut): number => (laut.stumm ? 0 : ((laut[k] * laut.gesamt) / 1e4) ** 1.6 * { musik: 1.9, ton: 1.7, natur: 3.4 }[k]);

export class Klangwerk {
  readonly c: BaseAudioContext; readonly busse: Record<Laut, GainNode>; private duck: GainNode; private blende: GainNode; private hall: GainNode; private rausch: AudioBuffer; private saiten = new Map<string, AudioBuffer>();
  private wind: [BiquadFilterNode, GainNode]; private regen: GainNode; private meer: GainNode; private glut: GainNode; private pfiff: [BiquadFilterNode, GainNode]; private stimmen: [BiquadFilterNode, GainNode]; private dumpf: BiquadFilterNode; private ziel = new Map<AudioParam, number>(); private zuletzt = new Map<string, number>(); private vogel = 3; private tier = 5; private knack = 0; private hammer = 4; private frosch = 2; private tropfen = 2; private bei = 6; private wechsel = 0; private runde = 0; private gross: number[] = []; private warm: BiquadFilterNode; private ende: GainNode;
  constructor(c: BaseAudioContext) {
    this.c = c; const g = (v: number, z: AudioNode): GainNode => { const q = c.createGain(); q.gain.value = v; q.connect(z); return q; };
    const presse = c.createDynamicsCompressor(); presse.threshold.value = -14; presse.ratio.value = 5; presse.attack.value = 0.004; presse.release.value = 0.2;
    // Sicherung ganz am Ende: bis 0,8 bleibt alles, wie es ist, darüber wird sanft gedrückt, damit auch bei vollen Reglern nichts kratzt
    const sicher = c.createWaveShaper(), kurve = new Float32Array(2001); for (let i = 0; i < 2001; i++) { const x = (i - 1000) / 500, b = Math.abs(x); kurve[i] = b < 0.8 ? x : Math.sign(x) * (0.8 + 0.18 * Math.tanh((b - 0.8) / 0.18)); } sicher.curve = kurve; presse.connect(g(0.5, sicher)); this.ende = g(1, c.destination); sicher.connect(this.ende);
    this.busse = { musik: g(0, presse), ton: g(0, presse), natur: c.createGain() }; this.busse.natur.gain.value = 0; this.warm = c.createBiquadFilter(); this.warm.type = 'lowpass'; this.warm.frequency.value = 14000; this.warm.Q.value = 0.3; this.warm.connect(this.busse.musik); this.blende = g(1, this.warm); this.duck = g(1, this.blende);
    this.dumpf = c.createBiquadFilter(); this.dumpf.type = 'lowpass'; this.dumpf.frequency.value = 16000; this.dumpf.Q.value = 0.3; this.busse.natur.connect(this.dumpf).connect(presse); // Schnee schluckt die hohen Töne
    const sr = c.sampleRate; this.rausch = c.createBuffer(1, sr * 2, sr); { const d = this.rausch.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    // Kleiner Raum: Rauschen, das in zwei Sekunden verklingt
    const raum = c.createBuffer(2, Math.floor(sr * 1.8), sr); for (let k = 0; k < 2; k++) { const d = raum.getChannelData(k); let v = 0; for (let i = 0; i < d.length; i++) { v += (Math.random() * 2 - 1 - v) * 0.35; d[i] = v * (1 - i / d.length) ** 3.2; } }
    const f = c.createConvolver(); f.buffer = raum; this.hall = g(1, f); f.connect(g(0.5, this.duck));
    const dauer = (art: BiquadFilterType, hz: number, q: number, tempo: number): [BiquadFilterNode, GainNode] => { const s = c.createBufferSource(), b = c.createBiquadFilter(), v = g(0, this.busse.natur); s.buffer = this.rausch; s.loop = true; s.playbackRate.value = tempo; b.type = art; b.frequency.value = hz; b.Q.value = q; s.connect(b).connect(v); s.start(); return [b, v]; };
    this.wind = dauer('lowpass', 320, 0.7, 0.5); this.regen = dauer('lowpass', 1500, 0.3, 0.8)[1]; this.glut = dauer('lowpass', 210, 0.7, 0.8)[1];
    const [, m] = dauer('lowpass', 480, 0.5, 0.6); this.meer = m; const lfo = c.createOscillator(), hub = c.createGain(); lfo.frequency.value = 0.13; hub.gain.value = 0; lfo.connect(hub); hub.connect(m.gain); lfo.start(); this.hub = hub; this.pfiff = dauer('bandpass', 620, 7, 0.7); this.stimmen = dauer('bandpass', 420, 1.6, 0.5);
  }
  private hub: GainNode;
  /** Blendet das Ganze kurz aus oder ein, damit beim Fensterwechsel nichts knackt */
  still(p: boolean): void { const q = this.ende.gain; q.cancelScheduledValues(0); q.setTargetAtTime(p ? 0 : 1, this.c.currentTime, 0.025); }
  stelle(): void { const t = this.c.currentTime; for (const k of ['musik', 'ton', 'natur'] as const) this.busse[k].gain.setTargetAtTime(pegel(k), t, 0.08); }

  // ---------- Bausteine ----------
  private seite(z: AudioNode, pan: number): AudioNode { if (Math.abs(pan) < 0.03) return z; const p = this.c.createStereoPanner(); p.pan.value = Math.max(-0.8, Math.min(0.8, pan)); p.connect(z); return p; }
  private piep(f1: number, f2: number, lang: number, g: number, t: number, z: AudioNode, art: OscillatorType = 'sine'): void {
    const o = this.c.createOscillator(), v = this.c.createGain(); o.type = art; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + lang);
    v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(g, t + Math.min(0.012, lang * 0.2)); v.gain.exponentialRampToValueAtTime(0.0001, t + lang); o.connect(v).connect(z); o.start(t); o.stop(t + lang + 0.02);
  }
  private zisch(hz: number, q: number, lang: number, g: number, t: number, z: AudioNode, art: BiquadFilterType = 'bandpass', an = 0.002): void {
    const s = this.c.createBufferSource(), b = this.c.createBiquadFilter(), v = this.c.createGain(); s.buffer = this.rausch; b.type = art; b.frequency.value = hz; b.Q.value = q;
    v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(g, t + an); v.gain.exponentialRampToValueAtTime(0.0001, t + an + lang); s.connect(b).connect(v).connect(z); s.start(t, Math.random() * 1.2, lang + an + 0.05);
  }
  /** Gezupfte Saite: ein Rauschstoß, der in einer Schleife immer weicher wird */
  private saite(hz: number, dumpf: boolean): { b: AudioBuffer; rate: number } {
    const sr = this.c.sampleRate, n = Math.max(8, Math.round(sr / hz + 0.5)), k = n + (dumpf ? 'd' : 'h'); let b = this.saiten.get(k);
    if (!b) {
      b = this.c.createBuffer(1, Math.floor(sr * (dumpf ? 2.4 : 2)), sr); const d = b.getChannelData(0), r = new Float32Array(n); let v = 0, m = 0; for (let i = 0; i < n; i++) { v += (Math.random() * 2 - 1 - v) * (dumpf ? 0.18 : 0.42); r[i] = v; m += v; } let sp = 0; for (let i = 0; i < n; i++) { r[i]! -= m / n; sp = Math.max(sp, Math.abs(r[i]!)); }
      const halt = 0.001 ** (1 / (hz * (dumpf ? 2.6 : 2.2))); for (let i = 0, p = 0; i < d.length; i++) { d[i] = (r[p]! / sp) * Math.min(1, (d.length - i) / 2000); const w = p + 1 === n ? 0 : p + 1; r[p] = (r[p]! + r[w]!) * 0.5 * halt; p = w; }
      if (this.saiten.size >= SAITEN) this.saiten.delete(this.saiten.keys().next().value!); this.saiten.set(k, b);
    }
    return { b, rate: (hz * (n - 0.5)) / sr };
  }
  private zupf(hz: number, t: number, g: number, z: AudioNode, dumpf = false, hall = 0.35): void { const { b, rate } = this.saite(hz, dumpf), s = this.c.createBufferSource(), v = this.c.createGain(); s.buffer = b; s.playbackRate.value = rate; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + 0.002); s.connect(v).connect(z); if (hall && z === this.duck) { const h = this.c.createGain(); h.gain.value = hall; v.connect(h).connect(this.hall); } s.start(t); }
  private glocke(hz: number, t: number, g: number, z: AudioNode): void { for (const [m, a, l] of [[1, 1, 1.8], [2.76, 0.35, 0.9], [5.4, 0.14, 0.4]] as const) if (hz * m < 9000) this.piep(hz * m, hz * m, l, g * a, t, z); }
  private weich(hz: number, t: number, lang: number, g: number, z: AudioNode, art: 'floete' | 'horn' | 'rohr' | 'flaeche'): void {
    const floete = art === 'floete', singt = art !== 'flaeche';
    const c = this.c, v = c.createGain(), f = c.createBiquadFilter(), an = singt ? (art === 'horn' ? 0.1 : 0.06) : Math.min(0.9, lang * 0.4), aus = singt ? (art === 'horn' ? 0.24 : 0.14) : 0.9; f.type = 'lowpass'; f.frequency.value = { floete: 2400, horn: 1100, rohr: 1700, flaeche: 750 }[art];
    v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + an); v.gain.setValueAtTime(g, t + Math.max(an, lang - 0.02)); v.gain.linearRampToValueAtTime(0, t + Math.max(an, lang) + aus); f.connect(v).connect(z); const h = c.createGain(); h.gain.value = singt ? 0.5 : 0.3; v.connect(h).connect(this.hall); const ende = t + Math.max(an, lang) + aus + 0.05;
    for (const [m, a, dt] of { floete: [[1, 1, 0], [2, 0.22, 3], [3, 0.07, 0]], horn: [[1, 0.8, 0], [2, 0.45, 2], [3, 0.24, 0]], rohr: [[1, 0.8, 0], [3, 0.34, 2], [5, 0.12, 0]], flaeche: [[1, 0.5, -6], [1, 0.5, 6]] }[art] as [number, number, number][]) { const o = c.createOscillator(), q = c.createGain(); o.type = singt ? 'sine' : 'triangle'; o.frequency.value = hz * m; o.detune.value = dt; q.gain.value = a; o.connect(q).connect(f); if (singt && lang > 0.45) { const l = c.createOscillator(), x = c.createGain(); l.frequency.value = 5.1; x.gain.setValueAtTime(0, t); x.gain.linearRampToValueAtTime(floete ? 9 : 6, t + 0.5); l.connect(x).connect(o.detune); l.start(t); l.stop(ende); } o.start(t); o.stop(ende); }
    if (floete) this.zisch(hz * 2, 3, 0.09, g * 0.25, t, z);
  }
  note(n: Note, t: number, achtel: number): void {
    const z = this.duck, l = n.lang * achtel;
    if (n.stimme === 'zupf') this.zupf(n.hz, t, n.g * 0.42, z); else if (n.stimme === 'bass') this.zupf(n.hz, t, n.g * 0.55, z, true, 0.15); else if (n.stimme === 'glocke') { this.glocke(n.hz * 2, t, n.g * 0.13, z); this.glocke(n.hz * 2, t, n.g * 0.06, this.hall); }
    else if (n.stimme === 'floete' || n.stimme === 'horn' || n.stimme === 'rohr') this.weich(n.hz, t, l * 0.92, n.g * { floete: 0.26, horn: 0.24, rohr: 0.2 }[n.stimme], z, n.stimme); else if (n.stimme === 'flaeche') this.weich(n.hz, t, l, n.g * 0.15, z, 'flaeche');
    else if (n.stimme === 'stab') { this.piep(n.hz, n.hz, 0.55, n.g * 0.42, t, z); this.piep(n.hz * 4, n.hz * 4, 0.12, n.g * 0.07, t, z); this.piep(n.hz, n.hz, 0.4, n.g * 0.1, t, this.hall); }
    else if (n.stimme === 'trommel') { this.piep(120, 58, 0.22, n.g * 0.5, t, z); this.zisch(420, 0.8, 0.05, n.g * 0.14, t, z, 'lowpass'); } else this.zisch(6500, 1.2, 0.07, n.g * 0.09, t, z);
  }

  // ---------- Musik ----------
  private naechste = 0; private takt = 0; private jetzt: Lage | null = null;
  /** Plant voraus, Takt für Takt. Neue Instrumente und Jahreszeiten setzen erst am Anfang einer Zeile ein. Kommt man an einen anderen Ort, verklingt das alte Stück, erst danach beginnt das neue */
  spiele(bis: number): void {
    const c = this.c.currentTime; if (this.naechste < c) this.naechste = c + 0.15;
    while (this.naechste < bis) {
      if (this.jetzt && (this.jetzt.saat !== musikLage.saat || this.jetzt.ort !== musikLage.ort)) { const b = this.blende.gain; b.cancelScheduledValues(c); b.setTargetAtTime(0, c, 0.45); this.naechste = Math.max(this.naechste, c + 1.8) + 0.5; b.setTargetAtTime(1, this.naechste - 0.05, 0.7); this.jetzt = null; }
      const i = this.takt % FORM; if (!this.jetzt) { this.runde = 0; this.jetzt = { ...musikLage, stueck: 0, runde: 0 }; this.takt = 0; } else if (i === 0 && this.takt) { const n = (this.jetzt.stueck + 1) % STUECKE; if (!n) this.runde++; this.jetzt = { ...musikLage, stueck: n, runde: this.runde }; } else if ((i - 2) % 4 === 0) this.jetzt = { ...musikLage, stueck: this.jetzt.stueck, runde: this.runde };
      const q = this.jetzt, w = weise(q.saat, q.stueck, q.winter, q.ort), d = w.dauer * ruhe(q); this.sanft(this.warm.frequency, q.nacht ? 4200 : q.winter ? 5200 : q.tag === 2 ? 5600 : q.jahr === 2 ? 7500 : 14000, 3); for (const n of noten(q, this.takt)) this.note(n, this.naechste + n.t * d + Math.random() * 0.008, d); this.naechste += w.achtel * d; this.takt++;
    }
  }
  /** Ton aus der Leiter, die gerade erklingt: So passt jede Fanfare zur Musik */
  private hz(s: number): number { const l = this.jetzt ?? musikLage, w = weise(l.saat, l.stueck, l.winter, l.ort); return tonhoehe(w.leiter, w.grund, s); }

  // ---------- Natur ----------
  /** Setzt einen Wert nur, wenn er sich merklich ändert, damit die Liste der Befehle im Browser kurz bleibt */
  private sanft(p: AudioParam, v: number, s = 1.2): void { const w = this.ziel.get(p); if (w !== undefined && Math.abs(w - v) <= Math.abs(w) * 0.02) return; this.ziel.set(p, v); p.setTargetAtTime(v, this.c.currentTime, s); }
  /** Läuft etwa viermal je Sekunde: stellt Wind, Wasser, Feuer und Stimmen nach und lost, welches Tier sich meldet */
  umgebung(u: Umgebung): void {
    const t = this.c.currentTime, n = this.busse.natur, wo = u.ort ?? '', kalt = wo === 'nord', dorf = Math.max(0, Math.min(1, u.dorf ?? 0)), hoehle = wo === 'grotte';
    this.sanft(this.wind[1].gain, hoehle ? 0.02 : kalt ? 0.105 : u.winter ? 0.13 : wo === 'stein' || wo === 'duenen' ? 0.075 : u.nacht ? 0.035 : 0.05); this.sanft(this.wind[0].frequency, (kalt ? 640 : u.winter ? 560 : 300) + Math.sin(t * 0.31) * 110 + Math.sin(t * 0.83) * 60); this.sanft(this.regen.gain, u.regen ? 0.11 : 0); this.sanft(this.meer.gain, u.meer * 0.15); this.sanft(this.hub.gain, u.meer * 0.09); this.sanft(this.glut.gain, u.feuer * 0.16);
    this.sanft(this.pfiff[1].gain, kalt ? 0.03 + 0.027 * Math.sin(t * 0.23) * Math.sin(t * 0.61) : wo === 'stein' ? 0.012 : 0, 0.9); this.sanft(this.pfiff[0].frequency, 610 + Math.sin(t * 0.19) * 150 + Math.sin(t * 0.7) * 50, 0.9); this.sanft(this.dumpf.frequency, u.winter ? 2600 : 16000, 1.6);
    this.sanft(this.stimmen[1].gain, dorf > 0.02 ? dorf * (u.nacht ? 0.025 : 0.09) * (0.35 + Math.random()) : 0, 0.09); if (dorf > 0.02) this.sanft(this.stimmen[0].frequency, 300 + Math.random() * 420, 0.07); // Silben ohne Worte
    if (laut.stumm || !laut.natur) return; const seite = (): AudioNode => this.seite(n, Math.random() * 1.4 - 0.7);
    if (u.feuer > 0.1 && t > this.knack) { this.knack = t + 0.08 + Math.random() * 0.5; this.zisch(1800 + Math.random() * 2500, 2, 0.02, 0.09 * u.feuer, t, n); }
    if (dorf > 0.12 && !u.nacht && t > this.hammer) { // irgendwo wird immer gezimmert
      const z = seite(), f = 520 + Math.random() * 420, g = 0.05 + dorf * 0.09, takt = 0.24 + Math.random() * 0.12, k = 3 + ((Math.random() * 4) | 0); this.hammer = t + 3 + (1 - dorf) * 9 + Math.random() * 9; for (let i = 0; i < k; i++) { this.zisch(f, 2.5, 0.05, g, t + i * takt, z); this.piep(f * 0.32, f * 0.2, 0.06, g * 0.45, t + i * takt, z, 'triangle'); }
    }
    if (wo === 'moor' && !u.winter && t > this.frosch) { // jeder Frosch hat seine Tonlage, nachts und bei Regen antworten viele
      this.frosch = t + (u.nacht || u.regen ? 0.7 : 3) + Math.random() * (u.nacht || u.regen ? 1.8 : 6); const z = seite(), f = 190 + Math.random() * 260, k = 2 + ((Math.random() * 3) | 0), g = 0.02 + Math.random() * 0.02;
      for (let i = 0; i < k; i++) for (let j = 0; j < 4; j++) this.piep(f * (1 + j * 0.05), f * 0.86, 0.034, g, t + i * 0.3 + j * 0.042, z, 'triangle');
    }
    if (hoehle && t > this.tropfen) { this.tropfen = t + 1.2 + Math.random() * 4; const z = seite(), f = 900 + Math.random() * 900; for (const [d, a] of [[0, 0.04], [0.19, 0.016], [0.38, 0.006]] as const) this.piep(f, f * 1.7, 0.06, a, t + d, z); }
    this.beiklang(u, wo, t, n);
    const viele = (VOEGEL[wo] ?? 1) * (u.tag === 0 ? 1.6 : 1) * (u.jahr === 2 ? 0.45 : u.jahr === 0 ? 1.25 : 1);
    if (!u.winter && !u.nacht && !u.regen && viele && t > this.vogel) { // vier Vögel mit eigenem Lied
      this.vogel = t + (2 + Math.random() * 6) / viele; const z = seite(), a = (Math.random() * 4) | 0, f = 2200 + Math.random() * 1300;
      if (a === 0) for (let i = 0; i < 3 + Math.random() * 3; i++) this.piep(f * (1 + i * 0.04), f * 0.85, 0.08, 0.025, t + i * 0.12, z); else if (a === 1) for (let i = 0; i < 9; i++) this.piep(f * 1.3, f * 1.15, 0.03, 0.018, t + i * 0.045, z); else if (a === 2) { this.piep(f, f * 1.4, 0.16, 0.022, t, z); this.piep(f * 1.25, f * 0.9, 0.22, 0.022, t + 0.2, z); } else { this.piep(660, 650, 0.16, 0.03, t, z); this.piep(525, 515, 0.26, 0.03, t + 0.26, z); }
    }
    if (t > this.tier && !hoehle && wo !== 'feuer') {
      this.tier = t + (u.nacht ? 0.9 : 5) + Math.random() * (u.nacht ? 1.6 : 9); const r = Math.random();
      if (u.winter) { if (r < (u.nacht ? 0.08 : 0.4)) { const z = seite(); for (let i = 0; i < 2; i++) { this.piep(610, 460, 0.2, 0.016, t + i * 0.32, z, 'sawtooth'); this.zisch(1100, 2, 0.18, 0.04, t + i * 0.32, z); } } }
      else if (u.nacht && !u.regen) { const z = seite(); if (r < 0.86) for (let i = 0; i < 5; i++) this.piep(4300, 4200, 0.035, 0.014, t + i * 0.06 + (i > 2 ? 0.12 : 0), z); else { this.piep(400, 370, 0.35, 0.05, t, z); this.piep(390, 370, 0.12, 0.04, t + 0.6, z); this.piep(410, 340, 0.6, 0.05, t + 0.78, z); } }
      else if (!u.nacht && u.meer > 0.25 && r < 0.5) { const z = seite(); for (let i = 0; i < 3; i++) this.piep(1500, 950, 0.24, 0.022, t + i * 0.3, z, 'triangle'); }
    }
  }

  /** Alle paar Sekunden eine leise Kleinigkeit, die zu Ort, Tages- und Jahreszeit passt */
  private beiklang(u: Umgebung, wo: string, t: number, n: AudioNode): void {
    if (t < this.bei) return; this.bei = t + 7 + Math.random() * 14; const w: string[] = [], tag = !u.nacht && !u.regen;
    if (wo === 'duenen') w.push('sand', 'sand'); if (wo === 'stein' || wo === 'feuer') w.push('steinchen'); if (wo === 'nord') w.push('eis', 'eis'); if (wo === 'feuer') w.push('blubb', 'blubb'); if (!u.winter && tag && (wo === 'bluete' || (!wo && u.jahr !== 2))) w.push('biene');
    if (!u.winter && tag && (wo === 'wald' || !wo)) w.push('specht'); if (!u.winter && ['', 'wald', 'bluete', 'moor', 'fest'].includes(wo)) { w.push('laub'); if (u.jahr === 2) w.push('laub', 'laub'); if (u.tag === 2 && tag && u.jahr !== 2) w.push('amsel', 'amsel'); }
    const a = w[(Math.random() * w.length) | 0]; if (!a) return; const z = this.seite(n, Math.random() * 1.4 - 0.7), r = Math.random();
    if (a === 'sand') this.zisch(2100 + r * 500, 0.7, 1.6, 0.03, t, z, 'bandpass', 0.9); else if (a === 'laub') for (let i = 0; i < 3; i++) this.zisch(1300 + Math.random() * 900, 0.8, 0.5, 0.028, t + i * (0.35 + r * 0.2), z, 'bandpass', 0.25);
    else if (a === 'steinchen') for (let i = 0; i < 4 + r * 3; i++) this.zisch(1200 + Math.random() * 700, 5, 0.04, 0.09 * 0.75 ** i, t + 0.3 * i ** 0.75, z); else if (a === 'eis') { this.zisch(1500 + r * 500, 6, 0.05, 0.08, t, z); this.piep(900 + r * 300, 420, 0.22, 0.012, t + 0.02, z); }
    else if (a === 'blubb') for (let i = 0; i < 3; i++) this.piep(170 + Math.random() * 90, 330 + r * 90, 0.12, 0.035, t + i * (0.2 + r * 0.15), z); else if (a === 'biene') { this.weich(205 + r * 30, t, 0.8 + r, 0.022, z, 'rohr'); }
    else if (a === 'specht') for (let i = 0; i < 9; i++) this.zisch(1050 + r * 250, 5, 0.025, 0.07 * (1 - i * 0.07), t + i * 0.055, z); else for (const [i, q] of [[0, 14], [1, 16], [2, 15 + ((r * 3) | 0)], [3.4, 18], [4, 16]] as const) { const f = this.hz(q + 7); this.piep(f, f * (i === 3.4 ? 1.06 : 0.98), 0.2, 0.02, t + i * 0.24, z); } // die Amsel kennt die Tonart
  }

  // ---------- Geräusche ----------
  /** g: Lautstärke 0..1, pan: links -1 bis rechts 1, n: Stufe für steigende Töne */
  geraeusch(art: string, g = 1, pan = 0, n = 0): void {
    const t = this.c.currentTime + 0.005; if (t - (this.zuletzt.get(art) ?? -9) < 0.05) return; this.zuletzt.set(art, t);
    // Viele große Klänge kurz nacheinander: Jeder weitere tritt zurück, statt dass es kratzt
    this.gross = this.gross.filter((q) => t - q < 1.6); const dicht = FANFARE.has(art) || SCHWER.has(art) ? 0.72 ** this.gross.push(t) / 0.72 : 1;
    const arbeit = ARBEIT.has(art), z = this.c.createGain(); z.gain.value = g * dicht * (STAERKE[art] ?? 1) * (arbeit || OFT.has(art) ? 0.84 + Math.random() * 0.32 : 1); z.connect(this.seite(arbeit ? this.busse.natur : this.busse.ton, pan)); g = 1; const e = 0.9 + Math.random() * 0.22, m = (Math.random() * 1.6) | 0; // e: Eile, m: manchmal ein Schlag mehr
    const p = 0.93 + Math.random() * 0.14, s = (folge: number[], abst: number, k: number, von = 0): void => folge.forEach((q, i) => this.zupf(this.hz(q), t + von + i * abst, k * g, z)), gl = (folge: number[], abst: number, k: number, von = 0): void => folge.forEach((q, i) => this.glocke(this.hz(q), t + von + i * abst, k * g, z));
    if (FANFARE.has(art)) { const d = this.duck.gain; d.cancelScheduledValues(t); d.setTargetAtTime(0.3, t, 0.05); d.setTargetAtTime(1, t + (art === 'sieg' || art === 'mal' || art === 'neu' ? 3 : 1.3), 0.6); }
    const klopf = (f: number, w: number, von = 0): void => { this.zisch(f, 2.5, 0.05, w * g, t + von, z); this.piep(f * 0.3, f * 0.18, 0.07, w * 0.5 * g, t + von, z, 'triangle'); };
    switch (art) {
      // Bedienung
      case 'klick': klopf([900, 980, 840][this.wechsel++ % 3]! * p, 0.4); break;
      case 'reiter': this.zisch(1900 * p, 0.8, 0.09, 0.2, t, z, 'bandpass', 0.03); klopf(700, 0.25, 0.05); break;
      case 'nein': this.zupf(98, t, 0.4, z, true); this.zupf(92.5, t + 0.09, 0.35, z, true); break;
      case 'holz': klopf([820, 760, 900, 800][this.wechsel++ % 4]! * p, 0.45); if (m) this.zisch(1500 * p, 2, 0.05, 0.08, t + 0.03, z); this.zupf(this.hz(7 + LEITER[n % LEITER.length]!), t, 0.09, z); break;
      case 'baumfall': for (let i = 0; i < 5; i++) this.zisch(1300 - i * 120, 3, 0.03, 0.14, t + i * i * 0.035, z); this.zisch(900, 0.7, 0.5, 0.12, t + 0.25, z, 'bandpass', 0.25); this.zisch(150, 1, 0.35, 0.8, t + 0.75, z, 'lowpass'); this.zisch(560, 0.8, 0.22, 1.1, t + 0.75, z); this.piep(90, 42, 0.25, 0.3, t + 0.75, z); break;
      case 'stein': this.zisch([2200, 2450, 2050][this.wechsel++ % 3]! * p, 4, 0.05, 0.4 * g, t, z); this.piep(1650 * p, 1500 * p, 0.09, 0.05 * g, t, z); this.zupf(this.hz(7 + LEITER[n % LEITER.length]!), t, 0.09, z); break;
      case 'beere': this.piep(500 * p, 900 * p, 0.07, 0.09 * g, t, z); this.zupf(this.hz(7 + LEITER[n % LEITER.length]!), t, 0.09, z); break;
      case 'bauen': this.zisch(170, 1, 0.16, 0.7, t, z, 'lowpass'); this.piep(110, 60, 0.14, 0.25, t, z); klopf(760, 0.3, 0.13); klopf(860, 0.3, 0.25); klopf(980, 0.34, 0.37); s([7, 11], 0.09, 0.2, 0.42); break;
      case 'stufe': klopf(850 * p, 0.2); s([7 + (n % 10), 9 + (n % 10)], 0.07, 0.24); break;
      case 'wachsen': for (let i = 0; i < 4; i++) klopf(700 + i * 90, 0.24, i * 0.09); s([7, 9, 11, 14], 0.08, 0.3, 0.3); gl([14, 18], 0.12, 0.06, 0.62); break;
      case 'abriss': this.zisch(420, 0.8, 0.6, 0.5, t, z, 'lowpass'); for (let i = 0; i < 6; i++) klopf(400 + Math.random() * 700, 0.16, i * 0.07 + Math.random() * 0.04); break;
      // Freude, immer in der Tonart der Musik
      case 'ziel': s([7, 9, 11, 14], 0.09, 0.32); gl([14], 0, 0.06, 0.3); break;
      case 'land': this.zisch(500, 0.5, 0.7, 0.12, t, z, 'bandpass', 0.3); s([4, 7, 11, 14, 16], 0.085, 0.3); break;
      case 'wissen': gl([11, 13, 14, 18], 0.13, 0.08); break;
      case 'erfolg': s([7, 11, 14], 0.1, 0.32); gl([14, 16, 18, 21], 0.1, 0.07, 0.3); break;
      case 'kauf': for (let i = 0; i < 3; i++) this.piep((2300 + i * 350) * p, (2280 + i * 350) * p, 0.16, 0.05, t + i * 0.06, z); s([7, 11], 0.08, 0.22, 0.1); break;
      case 'hirsch': gl([14, 18, 16, 21], 0.14, 0.09); break;
      case 'segen': for (let i = 0; i < 9; i++) this.glocke(this.hz(7 + LEITER[i % 5]! + 7 * ((i / 5) | 0)), t + i * 0.075, 0.05, z); this.weich(this.hz(0), t, 1.4, 0.1, z, 'flaeche'); this.weich(this.hz(4), t, 1.4, 0.1, z, 'flaeche'); break;
      case 'fund': gl([7, 11, 14, 16, 18], 0.12, 0.08); this.zisch(5000, 1, 0.6, 0.03, t + 0.4, z, 'bandpass', 0.3); break;
      case 'ablegen': this.zisch(500, 0.5, 1.4, 0.2, t, z, 'lowpass', 0.4); gl([14, 14], 0.35, 0.09); break;
      case 'heimkehr': gl([14, 14], 0.3, 0.09); s([7, 11, 14], 0.1, 0.28, 0.5); break;
      case 'feuer': this.zisch(700, 0.5, 1.1, 0.5, t, z, 'lowpass', 0.35); s([0, 7, 11, 14, 18], 0.1, 0.3, 0.3); break;
      case 'mal': for (let i = 0; i < 3; i++) { this.zisch(140, 1, 0.3, 0.7, t + i * 0.28, z, 'lowpass'); this.piep(100, 48, 0.25, 0.3, t + i * 0.28, z); } s([0, 7, 11, 14], 0.1, 0.34, 0.85); gl([14, 18, 21], 0.12, 0.07, 1.2); break;
      case 'sieg': case 'neu': { const m = art === 'sieg' ? [7, 7, 11, 14, 13, 14, 18] : [7, 9, 11, 14], a = art === 'sieg' ? 0.2 : 0.16; m.forEach((q, i) => { this.weich(this.hz(q), t + i * a, a * (i === m.length - 1 ? 5 : 0.8), 0.16, z, 'floete'); this.zupf(this.hz(q - 7), t + i * a, 0.28, z); }); gl([14, 16, 18, 21], 0.1, 0.06, m.length * a); break; }
      case 'frost': gl([18, 16, 14, 11], 0.17, 0.07); this.zisch(900, 0.6, 1.6, 0.06, t, z, 'bandpass', 0.6); break;
      case 'stern': gl([14, 16, 18, 21, 25], 0.09, 0.07); s([7, 11, 14], 0.09, 0.26); break;
      case 'fall': gl([16, 18], 0.16, 0.08); s([7, 9], 0.12, 0.2, 0.3); break;
      case 'folge': s([9, 11, 14], 0.08, 0.26); break;
      case 'siegel': klopf(300, 0.5); this.zisch(200, 1, 0.12, 0.5, t, z, 'lowpass'); s([7, 11, 14], 0.07, 0.24, 0.12); break;
      case 'warnung': for (let i = 0; i < 3; i++) { this.glocke(this.hz(7), t + i * 0.55, 0.16, z); this.glocke(this.hz(11), t + i * 0.55 + 0.02, 0.08, z); } break;
      case 'unheil': for (let i = 0; i < 6; i++) this.piep(70 - i * 4, 38, 0.35, 0.3, t + i * 0.16, z); this.zisch(220, 0.6, 0.35, 1.4, t, z, 'lowpass', 0.2); this.weich(this.hz(4), t, 0.7, 0.16, z, 'horn'); this.weich(this.hz(0), t + 0.45, 0.8, 0.2, z, 'horn'); break;
      case 'getroffen': this.zisch(300, 0.7, 0.4, 0.9, t, z, 'lowpass'); this.zisch(620, 1, 0.16, 0.5, t, z); this.glocke(this.hz(9), t + 0.1, 0.09, z); this.glocke(this.hz(7), t + 0.45, 0.09, z); break;
      case 'helfen': this.zisch(1500, 1.4, 0.16, 0.12, t, z); this.piep(180, 120, 0.12, 0.08, t, z); break;
      case 'beben': for (let i = 0; i < 9; i++) { this.zisch(90 + Math.random() * 60, 0.8, 0.45, 0.8, t + i * 0.2, z, 'lowpass', 0.05); this.piep(48 + Math.random() * 14, 34, 0.4, 0.3, t + i * 0.2, z); this.zisch(380 + Math.random() * 350, 1.2, 0.2, 0.8, t + i * 0.2 + Math.random() * 0.1, z, 'bandpass', 0.03); } break;
      case 'tau': gl([11, 14, 16, 18], 0.14, 0.07); for (let i = 0; i < 4; i++) this.piep(900 + i * 130, 1500 + i * 130, 0.05, 0.06, t + 0.2 + i * 0.17, z); break;
      // Arbeit in den Häusern
      case 'holzfaeller': for (let i = 0; i < 2 + m; i++) klopf(800 * p, 0.13, i * e * 0.42); break;
      case 'steinbruch': for (let i = 0; i < 3 + m; i++) this.zisch(2600 * p, 5, 0.04, 0.1 * g, t + i * e * 0.3, z); break;
      case 'saegewerk': for (let i = 0; i < 4 + m; i++) this.zisch((i % 2 ? 1500 : 2000) * p, 2.4, 0.16, 0.06 * g, t + i * e * 0.21, z, 'bandpass', 0.05); break;
      case 'schmelze': case 'kaserne': for (let i = 0; i < 2 + m; i++) { this.piep(1180 * p, 1165 * p, 0.35, 0.03 * g, t + i * e * 0.45, z); this.piep(2730 * p, 2700 * p, 0.2, 0.016 * g, t + i * e * 0.45, z); this.zisch(3000, 3, 0.03, 0.08 * g, t + i * e * 0.45, z); } break;
      case 'kohlemine': case 'erzmine': for (let i = 0; i < 2 + m; i++) { this.zisch(1700 * p, 4, 0.05, 0.09 * g, t + i * e * 0.36, z); this.zisch(1700 * p, 4, 0.05, 0.03 * g, t + i * e * 0.36 + 0.13, z); } break;
      case 'hof': if (n ? n === 2 : Math.random() < 0.5) { this.piep(155 * p, 118 * p, 0.8, 0.05 * g, t, z, 'sawtooth'); this.zisch(480, 3, 0.6, 0.05 * g, t + 0.05, z, 'bandpass', 0.15); } else for (let i = 0; i < 3 + m; i++) this.piep(720 * p, 520 * p, 0.07, 0.03 * g, t + i * e * 0.17, z, 'triangle'); break;
      case 'backhaus': this.zisch(1500, 0.6, 0.4, 0.05 * g, t, z, 'bandpass', 0.15); klopf(420 * p, 0.1, 0.4); break;
      case 'fischer': this.zisch(650, 0.8, 0.35, 0.16 * g, t, z, 'lowpass'); this.piep(420, 900, 0.09, 0.03 * g, t + 0.16, z); break;
      case 'markt': for (let i = 0; i < 3 + m; i++) this.piep((2400 + i * 260) * p, (2380 + i * 260) * p, 0.12, 0.018 * g, t + i * e * 0.08, z); break;
      case 'schaeferei': for (let i = 0; i < 9 + m; i++) this.piep((560 + (i % 2) * 50) * p, (530 + (i % 2) * 50) * p, 0.06, 0.022 * g, t + i * e * 0.055, z, 'sawtooth'); break;
      case 'weberei': for (let i = 0; i < 4 + m; i++) { klopf((i % 2 ? 620 : 780) * p, 0.08, i * e * 0.24); this.zisch(3200, 1.5, 0.1, 0.03 * g, t + i * e * 0.24 + 0.08, z, 'bandpass', 0.03); } break;
      case 'koehler': for (let i = 0; i < 6 + m; i++) this.zisch(1500 + Math.random() * 2200, 2, 0.02, 0.07 * g, t + Math.random() * 0.8, z); this.zisch(260, 0.7, 0.7, 0.1 * g, t, z, 'lowpass', 0.3); break;
      case 'lehmgrube': for (let i = 0; i < 2 + m; i++) { this.zisch(480 * p, 1, 0.16, 0.13 * g, t + i * e * 0.5, z, 'lowpass', 0.04); this.piep(170, 90, 0.1, 0.04 * g, t + i * e * 0.5 + 0.1, z); } break;
      case 'ziegelei': for (let i = 0; i < 3 + m; i++) { klopf(480 * p, 0.12, i * e * 0.28); this.zisch(1100, 1, 0.05, 0.05 * g, t + i * e * 0.28, z); } break;
      case 'glashuette': this.zisch(900, 0.7, 0.6, 0.06 * g, t, z, 'bandpass', 0.25); this.glocke(1568 * p, t + 0.65, 0.02 * g, z); break;
      case 'goldmine': for (let i = 0; i < 2 + m; i++) { this.zisch(1900 * p, 4, 0.05, 0.09 * g, t + i * e * 0.4, z); this.piep(2600 * p, 2560 * p, 0.12, 0.014 * g, t + i * e * 0.4 + 0.03, z); } break;
      case 'goldschmied': for (let i = 0; i < 5 + m; i++) this.piep((2900 + (i % 2) * 140) * p, 2800 * p, 0.07, 0.015 * g, t + i * e * 0.13, z); break;
      case 'stahlwerk': for (let i = 0; i < 2 + m; i++) { this.zisch(150, 1, 0.22, 0.25 * g, t + i * e * 0.7, z, 'lowpass'); this.piep(640 * p, 610 * p, 0.5, 0.035 * g, t + i * e * 0.7, z); this.zisch(2600, 1, 0.3, 0.04 * g, t + i * e * 0.7 + 0.2, z, 'bandpass', 0.1); } break;
      case 'kristallhuette': for (let i = 0; i < 3 + m; i++) this.glocke(this.hz(14 + LEITER[(i * 2) % 5]!) , t + i * e * 0.2, 0.016 * g, z); break;
      case 'badehaus': for (let i = 0; i < 4 + m; i++) this.piep((300 + i * 60) * p, 700, 0.07, 0.025 * g, t + i * e * 0.12, z); break;
      case 'taucher': this.zisch(600, 0.8, 0.35, 0.16 * g, t, z, 'lowpass'); for (let i = 0; i < 4 + m; i++) this.piep(380 + i * 90, 760 + i * 90, 0.06, 0.02 * g, t + 0.3 + i * 0.08, z); break;
      case 'jagdhuette': this.piep(330 * p, 240 * p, 0.1, 0.05 * g, t, z, 'triangle'); this.zisch(2200, 2, 0.12, 0.06 * g, t + 0.06, z, 'bandpass', 0.02); klopf(260 * p, 0.09, 0.42); break;
      case 'leuchtturm': this.glocke(392 * p, t, 0.03 * g, z); this.zisch(500, 0.6, 0.9, 0.1 * g, t + 0.2, z, 'lowpass', 0.4); break;
      case 'windmuehle': for (let i = 0; i < 3 + m; i++) { this.zisch(420 * p, 0.8, 0.3, 0.1 * g, t + i * e * 0.42, z, 'bandpass', 0.14); klopf(300 * p, 0.06, i * e * 0.42 + 0.2); } break;
      case 'runenschmiede': for (let i = 0; i < 2 + m; i++) { this.piep(980 * p, 960 * p, 0.35, 0.03 * g, t + i * e * 0.5, z); this.zisch(3000, 3, 0.03, 0.08 * g, t + i * e * 0.5, z); } this.glocke(this.hz(16), t + 0.9, 0.018 * g, z); break;
      case 'traeger': for (let i = 0; i < 4 + m; i++) this.zisch(320, 1, 0.05, 0.08 * g, t + i * e * 0.19, z, 'lowpass'); break;
    }
  }
}
const SCHWER = new Set(['baumfall', 'beben', 'unheil', 'warnung', 'getroffen', 'siegel', 'abriss', 'kauf', 'folge', 'bauen', 'stufe', 'nein']), OFT = new Set(['klick', 'reiter', 'holz', 'stein', 'beere', 'bauen', 'helfen']);
const LEITER = [0, 1, 2, 4, 5, 7, 5, 4, 2, 1]; // steigt beim schnellen Sammeln an und fällt wieder
export const ARBEIT = new Set(['holzfaeller', 'steinbruch', 'saegewerk', 'schmelze', 'kaserne', 'kohlemine', 'erzmine', 'hof', 'backhaus', 'fischer', 'markt', 'traeger', 'schaeferei', 'weberei', 'koehler', 'lehmgrube', 'ziegelei', 'glashuette', 'goldmine', 'goldschmied', 'stahlwerk', 'kristallhuette', 'badehaus', 'taucher', 'jagdhuette', 'leuchtturm', 'windmuehle', 'runenschmiede']);

// ---------- Das eine Klangwerk des Spiels ----------
let werk: Klangwerk | null = null, live: AudioContext | null = null, ruht = false, uhr: ReturnType<typeof setTimeout>;
/** Browser erlauben Ton erst nach einem Klick oder Tastendruck. Kommt man auf dem iPad aus dem Hintergrund zurück, steht er auf „interrupted“ und braucht den nächsten Tipp */
export function wecke(): void {
  if (live) { if (!document.hidden) { if (ruht) { ruht = false; clearTimeout(uhr); werk!.still(false); } if (live.state !== 'running' && live.state !== 'closed') void live.resume().catch(() => {}); } return; }
  try { live = new AudioContext(); werk = new Klangwerk(live); werk.stelle(); setInterval(() => { if (live!.state === 'running' && !laut.stumm && laut.musik) werk!.spiele(live!.currentTime + 1.4); }, 300); } catch { live = null; werk = null; }
}
export const stelle = (): void => werk?.stelle();
export const pausiere = (p: boolean): void => { if (!live || p === ruht) { if (live && !p && live.state !== 'running') void live.resume().catch(() => {}); return; } ruht = p; clearTimeout(uhr); werk!.still(p); if (p) uhr = setTimeout(() => void live!.suspend().catch(() => {}), 150); else void live.resume().catch(() => {}); };
export function geraeusch(art: string, g = 1, pan = 0, n = 0): void { if (werk && live!.state === 'running' && !laut.stumm && laut[ARBEIT.has(art) ? 'natur' : 'ton'] && g > 0.04) werk.geraeusch(art, g, pan, n); }
export function umgebung(u: Umgebung): void { if (werk && live!.state === 'running') werk.umgebung(u); }
