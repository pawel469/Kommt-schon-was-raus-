// Ruhe in großen Dörfern: Kleine bleiben unberührt, in großen wird gelichtet, aber nie alles
import assert from 'node:assert/strict'; import { test } from 'node:test';
import { dran, enge, grossdorf, lichte, matt } from '../src/pixel/dichte.ts'; import { Spiel, neuerStand } from '../src/pixel/regeln.ts';
import type { Haus } from '../src/pixel/regeln.ts';

const dorf = (n: number): Spiel => new Spiel({ ...neuerStand(3), nr: n, haeuser: Array.from({ length: n }, (_, i) => ({ id: i + 1, typ: 'saegewerk' as const, x: 30 + 3 * (i % 10), y: 20 + 3 * Math.floor(i / 10), st: 1 })) });
const ort = (h: Haus): [number, number] => [h.x + 1, h.y + 1];
test('Bis 40 Häuser bleibt alles, wie es ist', () => {
  const s = dorf(40); assert.equal(grossdorf(s), 0); assert.equal(lichte(s, s.z.haeuser, ort, 11).length, 40);
  for (const h of s.z.haeuser) { assert.equal(enge(s, h.x, h.y), 0); assert.equal(matt(s, h.x, h.y), 0); for (let t = 0; t < 30; t++) assert.ok(dran(s, h, t)); }
});
test('Im großen Dorf wird es innen ruhiger, draußen nicht', () => {
  const s = dorf(100); assert.equal(grossdorf(s), 1); assert.equal(enge(s, 44, 33), 1); assert.equal(enge(s, 5, 80), 0); assert.equal(enge(s, -1, 5), 0); assert.equal(matt(s, 44, 33), 2);
  const l = lichte(s, s.z.haeuser, ort, 11); assert.ok(l.length >= 3 && l.length < 40, `${l.length}`); assert.equal(l[0], s.z.haeuser[0]);
  for (const h of s.z.haeuser) { let n = 0; for (let t = 0; t < 90; t++) if (dran(s, h, t)) n++; assert.ok(n > 20, 'jedes Haus kommt dran'); }
  assert.ok(s.z.haeuser.some((h) => !dran(s, h, 0)) && s.z.haeuser.some((h) => dran(s, h, 0)));
});
test('Es zählt der jetzige Stand: Wird abgerissen, kommt das Leben zurück', () => { const s = dorf(100); assert.ok(enge(s, 44, 33) > 0); s.z.haeuser.length = 30; assert.equal(enge(s, 44, 33), 0); });
