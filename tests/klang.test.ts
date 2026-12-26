import test from 'node:test'; import assert from 'node:assert/strict';
import { FARBEN, FORM, STUECKE, noten, ruhe, weise } from '../src/pixel/musik.ts';
test('Musik: spätere Runden, Tageszeit und Jahreszeit färben, bleiben aber in Takt und Tonart', () => {
  for (const ort of ['', ...Object.keys(FARBEN)]) for (let stueck = 0; stueck < STUECKE; stueck++) { const gehabt = new Set<string>(), w = weise(5, stueck, false, ort);
    for (let runde = 0; runde < 8; runde++) for (const tag of [0, 1, 2]) for (const jahr of [0, 2]) { const l = { saat: 5, stueck, winter: false, nacht: false, schicht: 3, ort, tag, jahr, runde }, n = Array.from({ length: FORM }, (_, t) => noten(l, t)); if (tag === 1 && !jahr) gehabt.add(JSON.stringify(n)); assert.ok(ruhe(l) >= 1 && ruhe(l) < 1.1);
      for (const q of n.flat()) { assert.ok(q.t >= 0 && q.t < w.achtel && q.lang > 0); const h = (((Math.log2((q.hz || w.grund) / w.grund) * 12) % 12) + 12) % 12; assert.ok(w.leiter.some((x) => Math.min(Math.abs(x - h), 12 - Math.abs(x - h)) < 0.01)); } }
    assert.equal(gehabt.size, 8, 'jede Runde klingt anders'); }
  const morgen = Array.from({ length: FORM }, (_, t) => noten({ saat: 5, stueck: 0, winter: false, nacht: false, schicht: 3, tag: 0 }, t)).flat(); assert.ok(!morgen.some((q) => q.stimme === 'trommel'), 'morgens keine Trommel');
});
