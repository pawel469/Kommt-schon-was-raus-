// Siegwege: Grenzmal, Wohlstand, Endlos, ohne Gegner, und alte Spielstände ohne Ziel
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Welt } from '../src/sim/welt.ts';
import type { Einstellung } from '../src/sim/welt.ts';
import { W } from '../src/sim/daten.ts';
import { lade, speichere } from '../src/sim/spielstand.ts';
import { malVon, zielVon } from '../src/sim/ziele.ts';

const neu = (ziel: Einstellung['ziel'], voelker: Einstellung['voelker'] = [{ ki: null }]): Welt => Welt.neu({ art: 'flusstal', saat: 4, ziel, voelker });
function lauf(w: Welt, n: number): string[] { const l: string[] = []; for (let i = 0; i < n && w.sieger < 0; i++) { w.schritt(); for (const e of w.ereignisse.splice(0)) l.push(e.t); } return l; }
function setzeMal(w: Welt): string { let r = 'kein Platz'; for (let k = 0; k < w.n && r; k++) if (w.land[k] === 0) r = w.befehl(0, { a: 'bauen', typ: 'grenzmal', x: k % w.b, y: (k / w.b) | 0 }); return r; }

test('Grenzmal: bauen lassen, halten, siegen', () => {
  const w = neu('grenzmal');
  w.burgVon(0)!.aus[W.brett] = 60; w.burgVon(0)!.aus[W.stein] = 60;
  assert.equal(setzeMal(w), '');
  assert.notEqual(setzeMal(w), '', 'nur eines');
  let n = 0; while (!malVon(w, 0)!.fertig && n++ < 9000) w.schritt();
  assert.ok(malVon(w, 0)!.fertig, 'wird fertig');
  const l = lauf(w, 2900); assert.equal(w.sieger, -1); assert.ok(l.includes('zielda') && l.includes('zielbald'));
  lauf(w, 200); assert.equal(w.sieger, 0);
});
test('Grenzmal abgerissen: Uhr beginnt von vorn', () => {
  const w = neu('grenzmal'); setzeMal(w); const g = malVon(w, 0)!; g.fertig = true; g.eben = 1;
  lauf(w, 1000); w.befehl(0, { a: 'abreissen', g: g.id });
  assert.ok(lauf(w, 100).includes('zielweg')); lauf(w, 3000); assert.equal(w.sieger, -1);
});
test('Wohlstand muss gehalten werden', () => {
  const w = neu('wohlstand'), b = w.burgVon(0)!;
  b.aus[W.fisch] = 130; b.aus[W.gold] = 25;
  for (let i = 0; i < 160; i++) w.neueEinheit('traeger', 0, b.tx, b.ty);
  lauf(w, 600); assert.equal(w.sieger, -1);
  b.aus[W.gold] = 0; assert.ok(lauf(w, 60).includes('zielweg'));
  b.aus[W.gold] = 25; lauf(w, 1300); assert.equal(w.sieger, 0);
});
test('Endlos: kein Sieg, aber Meilensteine; auch nach Speichern nur einmal', () => {
  let w = neu('endlos'); w.voelker[0]!.erzeugt[W.brett] = 100;
  assert.equal(lauf(w, 100).filter((t) => t === 'marke').length, 1);
  w = lade(speichere(w)); assert.equal(zielVon(w), 'endlos');
  assert.ok(!lauf(w, 200).includes('marke')); assert.equal(w.sieger, -1);
  assert.notEqual(setzeMal(w), '', 'Grenzmal nur in seiner Partie');
});
test('Ein Spielstand ohne Ziel gilt als Eroberung', () => { const w = neu(undefined); assert.equal(zielVon(lade(speichere(w))), 'eroberung'); });
