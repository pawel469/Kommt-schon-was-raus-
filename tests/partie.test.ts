// Ganze Partien: laufen ohne Fehler durch, und wer nichts tut, verliert.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Welt } from '../src/sim/welt.ts';
import { WZAHL } from '../src/sim/daten.ts';
import type { Kartenart } from '../src/sim/karte.ts';

function pruefe(w: Welt): void {
  for (const g of w.gebaeude.values()) for (let a = 0; a < WZAHL; a++) {
    assert.ok(g.aus[a]! >= 0 && g.ein[a]! >= 0 && g.resv[a]! >= 0 && g.kommt[a]! >= 0, `negativer Bestand in ${g.typ}`);
  }
  for (const u of w.einheiten.values()) assert.ok(w.drin(u.x, u.y) && Number.isFinite(u.lp));
}
function laufe(w: Welt, bis: number): void {
  while (w.takt < bis && w.sieger < 0) { w.schritt(); if (w.takt % 500 === 0) { w.ereignisse.length = 0; pruefe(w); } }
}

for (const art of ['flusstal', 'seenland', 'hochland'] as Kartenart[]) {
  test(`Wer nichts tut, verliert: ${art}`, () => {
    const w = Welt.neu({ art, saat: 11, voelker: [{ ki: null }, { ki: 1 }] });
    laufe(w, 40000);
    assert.equal(w.sieger, 1);
  });
}
test('Vier Völker spielen eine Stunde ohne Fehler', () => {
  const w = Welt.neu({ art: 'flusstal', saat: 4, voelker: [{ ki: 2 }, { ki: 1 }, { ki: 1 }, { ki: 0 }] });
  laufe(w, 36000);
  assert.ok(w.voelker.some((v) => v.besiegt), 'nach einer Stunde sollte mindestens ein Volk besiegt sein');
});
