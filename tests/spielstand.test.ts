import test from 'node:test';
import assert from 'node:assert/strict';
import { Welt } from '../src/sim/welt.ts';
import { lade, speichere } from '../src/sim/spielstand.ts';

test('Geladener Stand läuft genau wie das Original weiter', () => {
  const w = Welt.neu({ art: 'seenland', saat: 5, voelker: [{ ki: 2 }, { ki: 1 }] });
  for (let i = 0; i < 5000; i++) w.schritt();
  const k = lade(speichere(w));
  assert.equal(k.summe(), w.summe());
  for (let i = 0; i < 2500; i++) { w.schritt(); k.schritt(); }
  assert.equal(k.summe(), w.summe());
});
