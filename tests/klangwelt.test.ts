// Klangwelt: Farbe je Insel, Umgebungsklänge und Sparsamkeit. Gerechnet mit einem nachgebauten AudioContext, der nur mitzählt
import assert from 'node:assert/strict'; import test from 'node:test';
import { FARBEN, FORM, STUECKE, noten, weise } from '../src/pixel/musik.ts'; import { Klangwerk, laut, musikLage } from '../src/pixel/klang.ts'; import type { Umgebung } from '../src/pixel/klang.ts';
import { FESTLAND } from '../src/pixel/festland.ts'; import { INSELN } from '../src/pixel/reich.ts';

interface Regler { value: number; befehle: number; soll: number }
function buehne(): { w: Klangwerk; c: { currentTime: number }; toene: { hz: number; art: string }[]; regler: Regler[]; knoten: { n: number } } {
  const toene: { hz: number; art: string }[] = [], regler: Regler[] = [], knoten = { n: 0 };
  const p = (v = 0): Regler => { const q = { value: v, befehle: 0, soll: v, cancelScheduledValues() {}, setTargetAtTime(x: number) { q.befehle++; q.soll = x; }, setValueAtTime(x: number) { q.value = x; }, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} }; regler.push(q); return q; };
  const k = (mehr: object = {}): object => { knoten.n++; return { connect: (z: unknown) => z, start() {}, stop() {}, ...mehr }; };
  const c = { currentTime: 0, sampleRate: 8000, destination: {}, createGain: () => k({ gain: p(1) }), createBiquadFilter: () => k({ frequency: p(), Q: p() }), createStereoPanner: () => k({ pan: p() }), createConvolver: () => k(), createWaveShaper: () => k(), createDynamicsCompressor: () => k({ threshold: p(), ratio: p(), attack: p(), release: p() }),
    createBuffer: (_: number, n: number) => { const d = new Float32Array(n); return { getChannelData: () => d }; }, createBufferSource: () => k({ playbackRate: p(1) }), createOscillator: () => { const o = k({ frequency: p(), detune: p(), type: 'sine', start(this: { frequency: Regler; type: string }) { toene.push({ hz: this.frequency.value, art: this.type }); } }); return o; } };
  return { w: new Klangwerk(c as unknown as BaseAudioContext), c, toene, regler, knoten };
}
const RUHE: Umgebung = { winter: false, nacht: false, regen: false, meer: 0, feuer: 0, ort: '', dorf: 0 };
const hoere = (u: Partial<Umgebung>, sek = 300): ReturnType<typeof buehne> => { const b = buehne(); for (let t = 0; t < sek; t += 0.25) { b.c.currentTime = t; b.w.umgebung({ ...RUHE, ...u }); } return b; };

test('Jede fremde Insel und das Festland haben eine eigene Klangfarbe, alle Töne passen zur Leiter', () => {
  assert.deepEqual(Object.keys(FARBEN).sort(), [...INSELN.map((q) => q.id), FESTLAND.id].sort()); assert.equal(new Set(Object.values(FARBEN).map((f) => JSON.stringify(f))).size, INSELN.length + 1);
  for (const ort of Object.keys(FARBEN)) for (let stueck = 0; stueck < STUECKE; stueck++) for (const winter of [false, true]) {
    const w = weise(9, stueck, winter, ort); assert.ok(Math.abs(w.dauer * FARBEN[ort]!.eile - weise(9, stueck, winter).dauer) < 1e-9);
    for (let t = 0; t < FORM; t++) for (const n of noten({ saat: 9, stueck, winter, nacht: false, schicht: 3, ort }, t)) if (n.hz) { const h = (((Math.log2(n.hz / w.grund) * 12) % 12) + 12) % 12; assert.ok(w.leiter.some((q) => Math.abs(q - h) < 0.01 || Math.abs(q + 12 - h) < 0.01) && n.hz > 50 && n.hz < 2100, `${ort} ${n.stimme} ${n.hz}`); }
  }
  assert.deepEqual(noten({ saat: 9, stueck: 0, winter: false, nacht: false, schicht: 2 }, 12), noten({ saat: 9, stueck: 0, winter: false, nacht: false, schicht: 2, ort: '' }, 12), 'daheim bleibt alles, wie es war');
});
test('Umgebung: Vögel, Grillen, Frösche und Hammer melden sich nur, wo sie hingehören', () => {
  const vogel = (b: ReturnType<typeof buehne>): number => b.toene.filter((q) => q.art === 'sine' && q.hz > 1800 && q.hz < 4000).length, grille = (b: ReturnType<typeof buehne>): number => b.toene.filter((q) => q.hz === 4300).length, frosch = (b: ReturnType<typeof buehne>): number => b.toene.filter((q) => q.art === 'triangle' && q.hz > 185 && q.hz < 530).length;
  assert.ok(vogel(hoere({})) > 20); assert.equal(vogel(hoere({ ort: 'nord' })) + vogel(hoere({ ort: 'feuer' })) + vogel(hoere({ winter: true })) + vogel(hoere({ regen: true })), 0); assert.ok(grille(hoere({ nacht: true })) > 100); assert.equal(grille(hoere({})) + grille(hoere({ nacht: true, ort: 'grotte' })), 0);
  assert.ok(frosch(hoere({ ort: 'moor' })) > 50); assert.equal(frosch(hoere({ ort: 'moor', winter: true })), 0); assert.ok(frosch(hoere({ ort: 'moor', nacht: true })) > frosch(hoere({ ort: 'moor' })));
  const schlaege = (dorf: number, nacht = false): number => hoere({ dorf, nacht, ort: 'nord', winter: true }).toene.filter((q) => q.art === 'triangle').length; assert.equal(schlaege(0) + schlaege(1, true), 0); assert.ok(schlaege(1) > schlaege(0.2) && schlaege(0.2) > 0);
});
test('Klangwerk bleibt sparsam: wenige Befehle, wenige Saiten, bei Stille keine Knoten', () => {
  const b = hoere({ meer: 0.5 }, 600), je = Math.max(...b.regler.map((r) => r.befehle)); assert.ok(je < 2400, `${je} Befehle in 2400 Schritten`); assert.ok(b.regler.filter((r) => r.befehle > 5).length <= 3, 'nur Wind und Pfeifton wandern');
  laut.stumm = true; const still = buehne(), n = still.knoten.n; for (let t = 0; t < 60; t += 0.25) { still.c.currentTime = t; still.w.umgebung({ ...RUHE, feuer: 1, dorf: 1, ort: 'moor', nacht: true }); } assert.equal(still.knoten.n, n); laut.stumm = false;
  const m = buehne(), saiten = (m.w as unknown as { saiten: Map<string, unknown> }).saiten; let t = 0; for (const ort of ['', ...Object.keys(FARBEN)]) { Object.assign(musikLage, { ort, schicht: 3 }); for (let i = 0; i < 400; i++) { t += 0.3; m.c.currentTime = t; m.w.spiele(t + 1.4); } assert.ok(saiten.size <= 64); } Object.assign(musikLage, { ort: '', schicht: 0 });
});
test('Ortswechsel: erst verklingt das alte Stück, dann beginnt das neue', () => {
  Object.assign(musikLage, { saat: 5, ort: '' }); const b = buehne(), w = b.w as unknown as { blende: { gain: Regler }; naechste: number; jetzt: { ort: string } | null }; let t = 0; for (; t < 10; t += 0.3) { b.c.currentTime = t; b.w.spiele(t + 1.4); } assert.equal(w.blende.gain.befehle, 0);
  musikLage.ort = 'moor'; let ab = 0; for (; t < 20 && !ab; t += 0.3) { b.c.currentTime = t; const vor = w.naechste; b.w.spiele(t + 1.4); if (w.blende.gain.befehle) { ab = t; assert.ok(w.naechste > vor); assert.ok(w.naechste > t + 1.8); } } assert.ok(ab > 0 && ab < 14); assert.equal(w.blende.gain.befehle, 2); assert.equal(w.blende.gain.soll, 1); assert.equal(w.jetzt!.ort, 'moor'); musikLage.ort = '';
});
