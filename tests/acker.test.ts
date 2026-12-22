// Bodengüte und Fruchtfolge
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Welt } from '../src/sim/welt.ts';
import { W } from '../src/sim/daten.ts';
import { GRAS } from '../src/sim/karte.ts';
import { KLEE, KLEEGEWINN, ZEHREN, bodenguete, duenge, ernte, gueteUm, saatgut, wachseKlee } from '../src/sim/acker.ts';
import { lade, speichere } from '../src/sim/spielstand.ts';
import type { Gebaeude } from '../src/sim/typen.ts';

const allein = (): Welt => Welt.neu({ art: 'flusstal', saat: 4, ziel: 'endlos', voelker: [{ ki: null, stamm: 0 }] });
function hof(w: Welt): Gebaeude {
  const b = w.burgVon(0)!; let best = -1, bd = 1e9;
  for (let k = 0; k < w.n; k++) { const x = k % w.b, y = (k / w.b) | 0, d = Math.hypot(x - b.x, y - b.y) - gueteUm(w, x, y) * 0.01; if (d < bd && w.bauplatz('hof', 0, x, y) === '') { bd = d; best = k; } }
  const g = w.stelleHin('hof', 0, best % w.b, (best / w.b) | 0); g.fertig = true; g.eben = 1; return g;
}

test('Güte ist je Karte fest, verschieden verteilt und nur auf Gras', () => {
  const w = allein(), g = bodenguete(w, 4);
  assert.deepEqual([...g.slice(0, 500)], [...bodenguete(w, 4).slice(0, 500)]);
  const l = [...g.keys()].filter((k) => w.boden[k] === GRAS).map((k) => g[k]!);
  assert.ok(Math.min(...l) < 45 && Math.max(...l) > 70, `${Math.min(...l)} bis ${Math.max(...l)}`);
  assert.ok([...g.keys()].every((k) => w.boden[k] === GRAS || g[k] === 0));
});
test('Fetter Boden bringt mehr Korn, jede Ernte zehrt, Klee und Mist geben zurück', () => {
  const w = allein(), k = w.i(w.starts[0]!.x, w.starts[0]!.y);
  const ertrag = (q: number): number => { let s = 0; for (let i = 0; i < 2000; i++) { w.guete[k] = q; s += ernte(w, k); } return s / 2000; };
  assert.ok(Math.abs(ertrag(20) - 0.85) < 0.06); assert.ok(Math.abs(ertrag(90) - 1.55) < 0.06);
  w.guete[k] = 50; ernte(w, k); assert.equal(w.guete[k], 50 - ZEHREN);
  w.feld[k] = KLEE; w.feld[k] = wachseKlee(w, k); assert.equal(w.guete[k], 50 - ZEHREN); w.feld[k] = wachseKlee(w, k);
  assert.equal(w.feld[k], 0); assert.equal(w.guete[k], 50 - ZEHREN + KLEEGEWINN);
  const h = hof(w), f = w.i(h.tx + 2, h.ty + 1); w.feld[f] = 1; w.guete[f] = 40; duenge(w, h); assert.equal(w.guete[f], 43);
});
test('Der Bauer wechselt von selbst zu Klee, die anderen Arten gelten', () => {
  const w = allein(), g = hof(w), k = w.i(g.tx, g.ty + 2);
  w.guete[k] = 30; assert.equal(saatgut(w, g, k), KLEE); w.guete[k] = 60; assert.equal(saatgut(w, g, k), 1);
  assert.equal(w.befehl(0, { a: 'anbau', g: g.id, art: 1 }), ''); w.guete[k] = 30; assert.equal(saatgut(w, g, k), 1);
  assert.equal(w.befehl(0, { a: 'anbau', g: g.id, art: 2 }), ''); w.guete[k] = 90; assert.equal(saatgut(w, g, k), KLEE);
  assert.notEqual(w.befehl(0, { a: 'anbau', g: w.burgVon(0)!.id, art: 1 }), '');
});
test('Fruchtwechsel hält den Boden über Jahre, nur Korn laugt ihn aus', () => {
  const lauf = (art: number): { q: number; korn: number[] } => {
    const w = allein(), g = hof(w); w.befehl(0, { a: 'anbau', g: g.id, art });
    const korn: number[] = []; let vor = 0;
    for (let j = 0; j < 4; j++) { for (let i = 0; i < 6000; i++) w.schritt(); korn.push(w.voelker[0]!.erzeugt[W.korn]! - vor); vor = w.voelker[0]!.erzeugt[W.korn]!; }
    let s = 0, n = 0; for (let k = 0; k < w.n; k++) if (w.feld[k]! > 0) { s += w.guete[k]!; n++; }
    return { q: s / Math.max(1, n), korn };
  };
  const wechsel = lauf(0), nur = lauf(1);
  console.log('  Wechsel', wechsel, 'nur Korn', nur);
  assert.ok(wechsel.q > nur.q + 8); assert.ok(nur.korn[3]! < nur.korn[0]!);
});
test('Güte und Anbau überstehen Speichern, alte Spielstände bekommen die Güte der Karte', () => {
  const w = allein(), g = hof(w); g.anbau = 2; w.guete[100] = 77;
  const t = speichere(w), n = lade(t); assert.equal(n.guete[100], 77); assert.equal(n.gebaeude.get(g.id)!.anbau, 2);
  const o = JSON.parse(t); delete o.guete; assert.deepEqual([...lade(JSON.stringify(o)).guete], [...bodenguete(w, 4)]);
});
