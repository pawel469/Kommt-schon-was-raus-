// Prüft, was das Wetter auf der Karte hinterlässt, soweit es ohne Bild geht. node --test tests/wetter.test.ts
import { test } from 'node:test'; import assert from 'node:assert/strict';
import { Wandel, ankunft, nebel } from '../src/pixel/wetterbild.ts';
import { Spiel, neuerStand } from '../src/pixel/regeln.ts';
import type { Zeit } from '../src/pixel/bilder.ts';

test('Jahreszeiten wechseln weich, aber nur im gewöhnlichen Lauf', () => {
  const w = new Wandel(); w.schritt(1, 0.1, true); assert.equal(w.an, false, 'nach dem Laden sofort richtig'); w.schritt(2, 0.1, true); assert.equal(w.an, true); assert.equal(w.vor, 1);
  const orte = Array.from({ length: 400 }, (_, i) => [(i % 20) * 37, Math.floor(i / 20) * 41] as const), alt = (): number => orte.filter(([x, y]) => w.noch(x, y)).length; let davor = alt(); assert.equal(davor, 400);
  for (let i = 0; i < 9; i++) { w.schritt(2, 1, true); const n = alt(); assert.ok(n <= davor); davor = n; } assert.equal(davor, 0); assert.equal(w.an, false);
  w.schritt(0, 0.1, true); assert.equal(w.an, false, 'Sprünge bleiben hart'); w.schritt(1, 0.1, true); w.vergiss(); assert.equal(w.an, false); for (const [x, y] of orte) assert.ok(ankunft(x, y) >= 0 && ankunft(x, y) <= 1);
});
test('Nebel liegt nur morgens und nicht jeden Morgen', () => {
  const s = new Spiel(neuerStand(5)); let mit = 0; for (let tag = 1; tag < 200; tag++) { s.z.zeit = tag * 300 - 25; const a = nebel(s, 1); assert.ok(a === 0 || a === 1); if (a) mit++; s.z.zeit += 120; assert.equal(nebel(s, 1), 0); s.z.zeit = tag * 300 - 27; assert.equal(nebel(s, 1) > 0, a > 0, 'kein Sprung um Mitternacht'); }
  assert.ok(mit > 50 && mit < 110, `${mit}`); s.z.insel = 'duenen'; for (let t = 0; t < 3000; t += 10) { s.z.zeit = t; assert.equal(nebel(s, 2 as Zeit), 0); }
});
