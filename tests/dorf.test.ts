// Vogteien: Gründung, Wahl des Vogts, Wirkung im Umkreis und Wachstum
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Welt } from '../src/sim/welt.ts';
import { W } from '../src/sim/daten.ts';
import type { Typ } from '../src/sim/daten.ts';
import { GRAS } from '../src/sim/karte.ts';
import { SPERRE, dorfDauer, dorfKreis, einfluss, lagerPlatz } from '../src/sim/dorf.ts';
import { wohnwert } from '../src/sim/viertel.ts';
import { stelleFertig } from '../src/sim/wirtschaft.ts';
import { lade, speichere } from '../src/sim/spielstand.ts';
import type { Gebaeude } from '../src/sim/typen.ts';

function flach(): Welt {
  const w = Welt.neu({ art: 'flusstal', saat: 4, ziel: 'endlos', voelker: [{ ki: null, stamm: 0 }] }), b = w.burgVon(0)!, h = w.hoehe[w.i(b.x, b.y)]!;
  for (let k = 0; k < w.n; k++) if (Math.hypot(k % w.b - b.tx - 8, ((k / w.b) | 0) - b.ty - 8) < 26) { w.boden[k] = GRAS; w.baum[k] = 0; w.fels[k] = 0; w.hoehe[k] = h; w.land[k] = 0; w.gesteckt[k] = 1; }
  w.wege.zonenAlt = true; return w;
}
function baue(w: Welt, typ: Typ, dx: number, dy: number): Gebaeude {
  const b = w.burgVon(0)!; assert.equal(w.bauplatz(typ, 0, b.tx + dx, b.ty + dy), '', typ);
  const g = w.stelleHin(typ, 0, b.tx + dx, b.ty + dy); stelleFertig(w, g); return g;
}
const lauf = (w: Welt, n: number): void => { for (let i = 0; i < n; i++) w.schritt(); };

test('Eine Vogtei braucht Abstand und bietet drei verschiedene Leute an', () => {
  const w = flach(), b = w.burgVon(0)!;
  assert.match(w.bauplatz('vogtei', 0, b.tx + 5, b.ty + 5), /Burg/);
  const g = baue(w, 'vogtei', 14, 14), d = g.dorf!;
  assert.match(w.bauplatz('vogtei', 0, b.tx + 20, b.ty + 14), /Vogtei/);
  assert.equal(new Set(d.wahl.map((v) => v.gut)).size, 3); assert.ok(d.wahl.every((v) => v.gut !== v.schlecht)); assert.ok(d.name.length > 3);
  assert.equal(w.befehl(0, { a: 'vogt', g: g.id, i: 1 }), ''); assert.ok(d.vogt); assert.notEqual(w.befehl(0, { a: 'vogt', g: g.id, i: 0 }), '');
  assert.equal(w.befehl(0, { a: 'vogt', g: g.id, i: -1 }), ''); lauf(w, SPERRE + 60); assert.equal(d.wahl.length, 3);
  const v = lade(speichere(w)); lauf(w, 200); lauf(v, 200); assert.equal(v.summe(), w.summe());
});
test('Der Vogt wirkt nur in seinem Kreis, im Guten wie im Schlechten', () => {
  const w = flach(), g = baue(w, 'vogtei', 14, 14), nah = baue(w, 'saegewerk', 9, 14), fern = baue(w, 'saegewerk', -6, 6), haus = baue(w, 'hausklein', 18, 14), vor = wohnwert(w, haus);
  g.dorf!.vogt = { name: 'Test', gut: 'holz', schlecht: 'wohnen' };
  assert.equal(nah.bezirk, g.id); assert.equal(fern.bezirk, undefined);
  assert.ok(dorfDauer(w, nah, 100) < 90); assert.equal(dorfDauer(w, fern, 100), 100); assert.equal(wohnwert(w, haus), Math.max(0, vor - 1));
  g.dorf!.vogt = { name: 'Test', gut: 'bau', schlecht: 'holz' }; assert.ok(dorfDauer(w, nah, 100) > 110);
  w.entferne(g, false); assert.equal(nah.bezirk, undefined); assert.equal(einfluss(w, nah, 'holz'), 0);
});
test('Baumeister beschleunigt, ein schlechter bremst, fertig wird es immer', () => {
  const dauer = (gut: 'bau' | 'holz', schlecht: 'bau' | 'berg'): number => {
    const w = flach(), g = baue(w, 'vogtei', 14, 14), b = w.burgVon(0)!; g.dorf!.vogt = { name: 'T', gut, schlecht };
    b.aus[W.brett] = 60; b.aus[W.stein] = 60;
    const h = w.stelleHin('hausgross', 0, b.tx + 8, b.ty + 14); h.bezirk = g.id;
    let n = 0; while (!h.fertig && n < 6000) { w.schritt(); n++; } assert.ok(h.fertig); return n;
  };
  const gut = dauer('bau', 'berg'), normal = dauer('holz', 'berg'), schlecht = dauer('holz', 'bau');
  assert.ok(gut < normal && normal < schlecht, `${gut} ${normal} ${schlecht}`);
});
test('Mit Einwohnern wächst der Ort, sein Lager nimmt Waren auf', () => {
  const w = flach(), g = baue(w, 'vogtei', 14, 14), r = dorfKreis(g), p = lagerPlatz(g);
  baue(w, 'hausgross', 7, 14); baue(w, 'hausmittel', 19, 14);
  lauf(w, 1600);
  assert.equal(g.dorf!.stufe, 1); assert.ok(dorfKreis(g) > r && lagerPlatz(g) > p);
  const b = w.burgVon(0)!; w.legeAb(g.tx, g.ty + 3, W.stamm, 6); lauf(w, 300); assert.ok(g.aus[W.stamm]! > 0, 'eingelagert'); void b;
});
