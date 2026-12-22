// Die vier Völker: Verteilung, eigene Gebäude, Stärken und alte Spielstände
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Welt } from '../src/sim/welt.ts';
import { W, def } from '../src/sim/daten.ts';
import type { Typ } from '../src/sim/daten.ts';
import { STAEMME, maxLp, stammNr, verteileStaemme } from '../src/sim/staemme.ts';
import { lade, speichere } from '../src/sim/spielstand.ts';

const allein = (stamm: number): Welt => Welt.neu({ art: 'flusstal', saat: 4, ziel: 'endlos', voelker: [{ ki: null, stamm }] });
function stelle(w: Welt, typ: Typ): number {
  const b = w.burgVon(0)!; let best = -1, bd = 1e9;
  for (let k = 0; k < w.n; k++) { const x = k % w.b, y = (k / w.b) | 0, d = Math.hypot(x - b.x, y - b.y); if (d < bd && w.bauplatz(typ, 0, x, y) === '') { bd = d; best = k; } }
  return best;
}
function fertig(w: Welt, typ: Typ): void { const k = stelle(w, typ); assert.ok(k >= 0, `${typ} passt hin`); const g = w.stelleHin(typ, 0, k % w.b, (k / w.b) | 0); g.fertig = true; g.eben = 1; }

test('Jedes Volk kommt nur einmal vor, Wünsche gelten', () => {
  assert.deepEqual(verteileStaemme([2, undefined, undefined]), [2, 0, 1]);
  assert.deepEqual(verteileStaemme([undefined, undefined, 0]), [1, 2, 0]);
  assert.deepEqual([...verteileStaemme([3, 3, 1, 1])].sort(), [0, 1, 2, 3]);
  const w = Welt.neu({ art: 'flusstal', saat: 1, voelker: [{ ki: null, stamm: 3 }, { ki: 0 }] });
  assert.deepEqual(w.voelker.map((v) => [v.name, v.farbe]), [['Heidekraut', STAEMME[3]!.farbe], ['Rotbuchen', STAEMME[0]!.farbe]]);
});
test('Eigene Gebäude baut nur das eigene Volk', () => {
  for (let i = 0; i < 4; i++) { const w = allein(i); for (const s of STAEMME) assert.equal(stelle(w, s.bau) >= 0, def(s.bau).nur === i, `${s.bau} bei ${i}`); }
});
test('Köhlerei, Fischteich und Steinkreis arbeiten, der Gutshof bringt Siedler', () => {
  let w = allein(0); fertig(w, 'koehlerei'); w.burgVon(0)!.aus[W.stamm] = 20; for (let i = 0; i < 1500; i++) w.schritt();
  assert.ok(w.voelker[0]!.erzeugt[W.kohle]! >= 3);
  w = allein(1); fertig(w, 'teich'); w.burgVon(0)!.aus[W.korn] = 10; w.burgVon(0)!.aus[W.wasser] = 10; for (let i = 0; i < 1500; i++) w.schritt();
  assert.ok(w.voelker[0]!.erzeugt[W.fisch]! >= 6);
  w = allein(3); fertig(w, 'steinkreis'); for (let i = 0; i < 1500; i++) w.schritt();
  assert.ok(w.voelker[0]!.gunst >= 15);
  w = allein(2); const vor = w.zaehleLeute(0).gesamt; fertig(w, 'gutshof'); for (let i = 0; i < 6000; i++) w.schritt();
  assert.ok(w.zaehleLeute(0).gesamt >= vor + 60, `${vor} -> ${w.zaehleLeute(0).gesamt}`);
});
test('Schnelle Säger schaffen mehr als langsame', () => {
  const bretter = (s: number): number => { const w = allein(s); fertig(w, 'saegewerk'); w.burgVon(0)!.aus[W.stamm] = 40; for (let i = 0; i < 3000; i++) w.schritt(); return w.voelker[0]!.erzeugt[W.brett]!; };
  assert.ok(bretter(0) > bretter(3) * 1.15);
});
test('Lebenskraft je Volk gilt ab der Ausbildung', () => {
  const lp = (s: number): number => { const w = allein(s), b = w.burgVon(0)!, u = w.neueEinheit('schwert', 0, b.tx, b.ty); assert.equal(u.lp, maxLp(w, u)); return u.lp; };
  assert.ok(lp(3) > lp(0) && lp(0) > lp(2));
});
test('Spielstände behalten das Volk; ohne Volk zählt die Reihenfolge', () => {
  let w = lade(speichere(allein(2))); assert.equal(stammNr(w.voelker[0]!), 2);
  w = Welt.neu({ art: 'flusstal', saat: 1, voelker: [{ ki: null }, { ki: 0 }] }); for (const v of w.voelker) delete v.stamm;
  w = lade(speichere(w)); assert.deepEqual(w.voelker.map(stammNr), [0, 1]); for (let i = 0; i < 50; i++) w.schritt();
});
