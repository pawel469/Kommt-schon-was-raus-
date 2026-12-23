// Alle Geräusche und die Musik entstehen im Browser, es gibt keine Tondateien.
let ctx: AudioContext | null = null, haupt: GainNode, laut: GainNode, musik: GainNode, rausch: AudioBuffer;
export const ton = { an: true, musik: true };

export function weckeTon(): void {
  if (ctx) { if (ctx.state === 'suspended') void ctx.resume(); return; }
  try {
    ctx = new AudioContext();
    haupt = ctx.createGain(); haupt.gain.value = 0.7;
    const k = ctx.createDynamicsCompressor(); haupt.connect(k).connect(ctx.destination);
    laut = ctx.createGain(); laut.connect(haupt); musik = ctx.createGain(); musik.connect(haupt);
    rausch = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = rausch.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    stelleTon(); starteWind(); setInterval(spieleMusik, 400);
  } catch { ctx = null; }
}
export function stelleTon(): void {
  if (!ctx) return;
  laut.gain.setTargetAtTime(ton.an ? 1 : 0, ctx.currentTime, 0.1); musik.gain.setTargetAtTime(ton.musik ? 0.32 : 0, ctx.currentTime, 0.4);
}
export function pausiereTon(p: boolean): void { if (ctx) void (p ? ctx.suspend() : ctx.resume()); }

let windG: GainNode, windF: BiquadFilterNode;
function starteWind(): void {
  const q = ctx!.createBufferSource(); q.buffer = rausch; q.loop = true; q.playbackRate.value = 0.5;
  windF = ctx!.createBiquadFilter(); windF.type = 'lowpass'; windF.frequency.value = 340; windG = ctx!.createGain(); windG.gain.value = 0.03;
  q.connect(windF).connect(windG).connect(laut); q.start();
}
let vogel = 0;
let tierUhr = 0;
/** nah: Tiere und Orte in Hörweite, Lautstärke 0..1 */
export function stimmung(winter: number, weite: number, nah: { schwein: number; wolf: number; meer: number } = { schwein: 0, wolf: 0, meer: 0 }): void {
  if (!ctx) return;
  const t = ctx.currentTime;
  windG.gain.setTargetAtTime(0.018 + winter * 0.05 + weite * 0.0005, t, 1); windF.frequency.setTargetAtTime(300 + winter * 380 + Math.sin(t * 0.3) * 90, t, 1);
  if (t > tierUhr) {
    tierUhr = t + 1.5 + Math.random() * 3.5;
    const wahl = (['schwein', 'wolf', 'meer'] as const).filter((q) => nah[q] > 0.05), q = wahl[(Math.random() * wahl.length) | 0];
    if (q === 'schwein') geraeusch('grunzen', nah.schwein);
    else if (q === 'wolf') { if (Math.random() < 0.3) geraeusch('heulen', nah.wolf); }
    else if (q === 'meer') geraeusch(winter < 0.3 && Math.random() < 0.4 ? 'moewe' : 'welle', nah.meer);
    else if (winter > 0.5 && Math.random() < 0.3) geraeusch('kraehe', 0.6);
  }
  if (winter < 0.3 && t > vogel) {
    vogel = t + 2.5 + Math.random() * 7;
    const f = 2300 + Math.random() * 1700, n = 2 + ((Math.random() * 4) | 0);
    for (let i = 0; i < n; i++) piep(f * (1 + Math.random() * 0.12), f * (0.85 + Math.random() * 0.35), 0.07, 0.018, t + i * 0.11);
  }
}
function piep(f1: number, f2: number, dauer: number, g: number, t: number, art: OscillatorType = 'sine', ziel: AudioNode = laut): void {
  const o = ctx!.createOscillator(), v = ctx!.createGain();
  o.type = art; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dauer);
  v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(g, t + Math.min(0.015, dauer * 0.2)); v.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
  o.connect(v).connect(ziel); o.start(t); o.stop(t + dauer + 0.02);
}
function schlag(f: number, q: number, dauer: number, g: number, t: number, art: BiquadFilterType = 'bandpass'): void {
  const s = ctx!.createBufferSource(), b = ctx!.createBiquadFilter(), v = ctx!.createGain();
  s.buffer = rausch; b.type = art; b.frequency.value = f; b.Q.value = q;
  v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
  s.connect(b).connect(v).connect(laut); s.start(t, Math.random() * 0.8, dauer + 0.05);
}
const zuletzt: Record<string, number> = {};
/** g: Lautstärke 0..1 nach Entfernung */
export function geraeusch(art: string, g = 1): void {
  if (!ctx || !ton.an || g < 0.03) return;
  const t = ctx.currentTime, p = 0.92 + Math.random() * 0.16;
  if (t - (zuletzt[art] ?? -1) < (art === 'schlag' ? 0.07 : 0.05)) return;
  zuletzt[art] = t;
  switch (art) {
    case 'hacken': schlag(900 * p, 3, 0.07, 0.4 * g, t); piep(190 * p, 90, 0.08, 0.14 * g, t, 'triangle'); break;
    case 'picken': schlag(2600 * p, 6, 0.05, 0.3 * g, t); piep(1500 * p, 1300, 0.06, 0.04 * g, t); break;
    case 'arbeit': schlag(500 * p, 1.5, 0.07, 0.12 * g, t); break;
    case 'saegen': schlag(1700 * p, 2, 0.22, 0.09 * g, t); schlag(1300 * p, 2, 0.2, 0.08 * g, t + 0.26); break;
    case 'schmieden': piep(1180 * p, 1150 * p, 0.35, 0.07 * g, t); piep(2730 * p, 2700 * p, 0.22, 0.04 * g, t); schlag(3000, 3, 0.03, 0.2 * g, t); break;
    case 'baumfall': schlag(700, 1, 0.5, 0.2 * g, t); schlag(160, 1, 0.4, 0.7 * g, t + 0.75, 'lowpass'); break;
    case 'pfeil': schlag(2400 * p, 3, 0.13, 0.13 * g, t); break;
    case 'schlag': piep(1900 * p, 1500 * p, 0.16, 0.05 * g, t, 'triangle'); piep(3150 * p, 3000 * p, 0.12, 0.03 * g, t); schlag(4000, 2, 0.04, 0.16 * g, t); break;
    case 'tod': piep(260 * p, 110, 0.28, 0.1 * g, t, 'triangle'); break;
    case 'platsch': schlag(700, 0.8, 0.4, 0.4 * g, t, 'lowpass'); break;
    case 'brand': schlag(300, 0.6, 1.4, 0.7 * g, t, 'lowpass'); schlag(1300, 0.7, 0.9, 0.2 * g, t + 0.1); break;
    case 'abriss': schlag(420, 0.8, 0.6, 0.5 * g, t, 'lowpass'); break;
    case 'grunzen': for (let i = 0; i < 2 + ((Math.random() * 2) | 0); i++) { piep(150 * p, 95 * p, 0.13, 0.05 * g, t + i * 0.19, 'sawtooth'); schlag(420 * p, 2, 0.12, 0.09 * g, t + i * 0.19); } break;
    case 'heulen': piep(300 * p, 520 * p, 0.7, 0.045 * g, t); piep(520 * p, 500 * p, 1.1, 0.045 * g, t + 0.6); piep(500 * p, 330 * p, 0.9, 0.035 * g, t + 1.6); break;
    case 'moewe': for (let i = 0; i < 3; i++) piep(1500 * p, 950 * p, 0.24, 0.022 * g, t + i * 0.3, 'triangle'); break;
    case 'welle': schlag(420 * p, 0.5, 2.2, 0.1 * g, t, 'lowpass'); schlag(900 * p, 0.5, 1.4, 0.035 * g, t + 0.35); break;
    case 'grille': for (let i = 0; i < 5; i++) piep(4300 * p, 4200 * p, 0.035, 0.012 * g, t + i * 0.06 + (i > 2 ? 0.12 : 0)); break;
    case 'eule': piep(400 * p, 370 * p, 0.35, 0.03 * g, t); piep(390 * p, 370 * p, 0.12, 0.025 * g, t + 0.6); piep(410 * p, 340 * p, 0.6, 0.03 * g, t + 0.78); break;
    case 'kraehe': for (let i = 0; i < 2; i++) { piep(620 * p, 470 * p, 0.2, 0.02 * g, t + i * 0.32, 'sawtooth'); schlag(1100 * p, 2, 0.18, 0.05 * g, t + i * 0.32); } break;
    case 'klick': piep(620, 520, 0.05, 0.05, t, 'triangle'); break;
    case 'setzen': schlag(320, 1, 0.12, 0.5, t, 'lowpass'); piep(330, 300, 0.1, 0.08, t, 'triangle'); break;
    case 'nein': piep(210, 160, 0.16, 0.08, t, 'square'); break;
    case 'befehl': piep(440, 440, 0.07, 0.06, t, 'triangle'); piep(587, 587, 0.1, 0.06, t + 0.07, 'triangle'); break;
    case 'fertig': [523, 659, 784].forEach((f, i) => piep(f, f, 0.22, 0.05 * g, t + i * 0.08, 'triangle')); break;
    case 'handel': [1760, 2217, 1976].forEach((f, i) => piep(f * p, f * p, 0.12, 0.03 * g, t + i * 0.07)); break;
    case 'gewinn': [392, 494, 587, 784].forEach((f, i) => piep(f, f, 0.4, 0.07, t + i * 0.11, 'triangle')); break;
    case 'alarm': for (const [f, d] of [[294, 0], [294, 0.24], [440, 0.44]] as const) { piep(f, f, d ? 0.45 : 0.2, 0.07, t + d, 'sawtooth'); } break;
    case 'frost': [1568, 1319, 1175, 988].forEach((f, i) => piep(f, f, 0.9, 0.035, t + i * 0.16)); break;
    case 'tau': [494, 587, 740, 988].forEach((f, i) => piep(f, f, 0.6, 0.045, t + i * 0.14)); break;
    case 'wunder': [523, 698, 880, 1047, 1397].forEach((f, i) => piep(f, f * 1.01, 1.1, 0.045, t + i * 0.09)); break;
    case 'sieg': [392, 523, 659, 784, 659, 784, 1047].forEach((f, i) => piep(f, f, 0.5, 0.08, t + i * 0.17, 'triangle')); break;
    case 'ende': [440, 392, 349, 294].forEach((f, i) => piep(f, f, 0.9, 0.08, t + i * 0.4, 'triangle')); break;
  }
}

// Musik: ruhige Zupfmelodie über wechselnden Quinten, jedes Mal neu erfunden
const DORISCH = [0, 2, 3, 5, 7, 9, 10], BASS = [0, 0, 5, 3, 0, 6, 3, 4];
let naechste = 0, takt8 = 0, lage = 7;
export const klangLage = { winter: false, kampf: false };
function zupfe(f: number, t: number, g: number, lang: number): void {
  const v = ctx!.createGain(), l = ctx!.createBiquadFilter(); l.type = 'lowpass'; l.frequency.setValueAtTime(2600, t); l.frequency.exponentialRampToValueAtTime(500, t + lang);
  v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(g, t + 0.008); v.gain.exponentialRampToValueAtTime(0.0001, t + lang);
  l.connect(v).connect(musik);
  for (const [m, st] of [[1, 0], [2.001, 5]] as const) { const o = ctx!.createOscillator(); o.type = m === 1 ? 'triangle' : 'sine'; o.frequency.value = f * m; o.detune.value = st; o.connect(l); o.start(t); o.stop(t + lang + 0.05); }
}
function spieleMusik(): void {
  if (!ctx || ctx.state !== 'running' || !ton.musik) return;
  const t = ctx.currentTime, a = klangLage.kampf ? 0.21 : klangLage.winter ? 0.36 : 0.3, grund = klangLage.kampf ? 130.8 : klangLage.winter ? 110 : 146.8;
  if (naechste < t) { naechste = t + 0.1; }
  const hz = (s: number): number => grund * 2 ** (Math.floor(s / 7) + DORISCH[((s % 7) + 7) % 7]! / 12);
  while (naechste < t + 0.9) {
    const b = BASS[(takt8 >> 3) % BASS.length]!, q = takt8 % 8, satz = (takt8 >> 6) % 4;
    if (q === 0) { zupfe(hz(b - 7), naechste, 0.24, 1.8); }
    if (q === 4) zupfe(hz(b - 3), naechste, 0.13, 1.2);
    if (klangLage.kampf && (q === 0 || q === 3 || q === 6)) zupfe(grund / 2, naechste, 0.22, 0.25);
    if (satz !== 3 && Math.random() < (q % 2 === 0 ? 0.72 : 0.3)) {
      lage += ((Math.random() * 5) | 0) - 2; if (q === 0) lage = b + 7 + [0, 2, 4][(Math.random() * 3) | 0]!;
      lage = Math.min(15, Math.max(4, lage)); zupfe(hz(lage), naechste, 0.15 + (q === 0 ? 0.05 : 0), 0.9);
    }
    naechste += a; takt8++;
  }
}
