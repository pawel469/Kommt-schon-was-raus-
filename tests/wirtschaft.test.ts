import test from 'node:test';
import assert from 'node:assert/strict';
import { Welt } from '../src/sim/welt.ts';
import { W } from '../src/sim/daten.ts';
import type { Typ } from '../src/sim/daten.ts';
import type { Gebaeude } from '../src/sim/typen.ts';

export function platzNahe(w: Welt, typ: Typ, v: number, x: number, y: number, r = 14): [number, number] {
  let best: [number, number] | null = null, bd = 1e9;
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    const d = dx * dx + dy * dy;
    if (d < bd && w.bauplatz(typ, v, x + dx, y + dy) === '') { bd = d; best = [x + dx, y + dy]; }
  }
  assert.ok(best, `kein Platz für ${typ}`);
  return best;
}
const welt = (saat = 3): Welt => Welt.neu({ art: 'flusstal', saat, voelker: [{ ki: null }, { ki: null }] });
const lauf = (w: Welt, n: number): void => { for (let i = 0; i < n; i++) w.schritt(); };
const finde = (w: Welt, typ: Typ): Gebaeude => [...w.gebaeude.values()].find((g) => g.typ === typ && g.v === 0)!;

test('Start: Burg, Land, Leute', () => {
  const w = welt();
  assert.equal(w.gebaeude.size, 2);
  assert.ok([...w.land].filter((v) => v === 0).length > 400);
  assert.equal(w.zaehleLeute(0).traeger, 24);
});

test('Holzkette: Holzfäller und Sägewerk werden gebaut, besetzt und liefern Bretter', () => {
  const w = welt();
  const s = w.starts[0]!;
  for (const t of ['holzfaeller', 'saegewerk', 'steinmetz', 'foerster'] as Typ[]) {
    const [x, y] = platzNahe(w, t, 0, s.x + 5, s.y + 6);
    assert.equal(w.befehl(0, { a: 'bauen', typ: t, x, y }), '');
  }
  lauf(w, 2500);
  for (const t of ['holzfaeller', 'saegewerk', 'steinmetz', 'foerster'] as Typ[]) assert.ok(finde(w, t).fertig, `${t} fertig`);
  assert.ok(finde(w, 'saegewerk').arbeiter > 0);
  lauf(w, 1500);
  console.log('erzeugt', w.voelker[0]!.erzeugt.slice(0, 3));
  assert.ok(w.voelker[0]!.erzeugt[W.stamm]! > 3);
  assert.ok(w.voelker[0]!.erzeugt[W.brett]! > 1);
});

test('Zähler für unterwegs und vergeben bleiben stimmig', () => {
  const w = welt(5);
  const s = w.starts[0]!;
  for (const t of ['holzfaeller', 'saegewerk', 'hausklein', 'steinmetz', 'brunnen'] as Typ[]) {
    const [x, y] = platzNahe(w, t, 0, s.x, s.y + 7);
    w.befehl(0, { a: 'bauen', typ: t, x, y });
  }
  for (let k = 0; k < 40; k++) {
    lauf(w, 100);
    const kommt = new Map<string, number>();
    for (const u of w.einheiten.values()) if (u.tun?.a === 'holen') { const q = `${u.tun.zu}/${u.tun.w}`; kommt.set(q, (kommt.get(q) ?? 0) + 1); }
    for (const g of w.gebaeude.values()) g.kommt.forEach((n, m) => assert.equal(n, kommt.get(`${g.id}/${m}`) ?? 0, `${g.typ} Ware ${m}`));
  }
});

test('Gleiche Saat ergibt die gleiche Partie', () => {
  const a = welt(9), b = welt(9);
  lauf(a, 800); lauf(b, 800);
  assert.equal(a.summe(), b.summe());
});

test('Winter friert Flüsse zu und verbindet die Ufer', () => {
  const w = welt();
  const [a, b] = w.starts as [{ x: number; y: number }, { x: number; y: number }];
  void a; void b;
  w.takt = 4299; w.schritt();
  assert.ok(w.eis);
  assert.ok(w.wege.finde(w.i(a.x, a.y + 4), w.i(b.x, b.y + 4)));
  w.takt = 6000; w.schritt();
  assert.ok(!w.eis);
});
