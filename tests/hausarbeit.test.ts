// Häuser regen sich nur, wenn darin gearbeitet wird
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { arbeitet, regung } from '../src/pixel/hausarbeit.ts';
import { TAKT } from '../src/pixel/hausbilder.ts';
import { opt } from '../src/pixel/optionen.ts';
import { Spiel, neuerStand } from '../src/pixel/regeln.ts';
import type { Haus } from '../src/pixel/regeln.ts';

const haus = (id: number, typ: Haus['typ']): Haus => ({ id, typ, x: 1, y: 1, st: 1 });
test('Ohne Zutaten, kaputt oder ohne Gäste steht ein Haus still', () => {
  const s = new Spiel(neuerStand(3)), back = haus(1, 'backhaus'), bad = haus(2, 'badehaus'), gast = haus(3, 'herberge');
  assert.ok(arbeitet(s, back) && arbeitet(s, bad)); assert.ok(!arbeitet(s, gast)); s.last.set(1, 0); assert.ok(!arbeitet(s, back));
  s.last.set(2, 0); assert.ok(arbeitet(s, bad), 'nach dem Reparieren badet man wieder'); s.z.kaputt[2] = 99; assert.ok(!arbeitet(s, bad));
  s.z.quartier.wer = 'heim'; s.z.quartier.ab = 0; assert.ok(arbeitet(s, gast));
});
test('Jede Bewegung hat zwei bis vier Bilder, in der ruhigen Darstellung bleibt das erste', () => {
  for (const q of Object.values(TAKT)) assert.ok(q[0] >= 2 && q[0] <= 4); const s = new Spiel(neuerStand(3)), h = haus(1, 'backhaus');
  assert.equal(new Set([0, 1, 2, 3].map((t) => regung(s, h, t / 1.5 + 0.01))).size, 4); opt.ruhig = true; assert.equal(regung(s, h, 1), 0); opt.ruhig = false;
});
