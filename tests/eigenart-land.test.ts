import { test } from 'node:test';
import assert from 'node:assert/strict';
import { orte, ortsKraft, ortsfest } from '../src/pixel/eigenart.ts';
import { ARTEN, BAEUME, BAUM_MAL, OASEN, OASE_MAL, SCHATTEN, aufLandort, einzelne, landort, landruhe, mitte } from '../src/pixel/eigenart-land.ts';
import { landspruch, landwort } from '../src/pixel/eigenartbild-land.ts';
import { ortsschild } from '../src/pixel/eigenartbild.ts';
import { B, FLACH, stueckVon } from '../src/pixel/karte.ts';
import { ortfelder } from '../src/pixel/orte.ts';
import { Spiel, lade, neuerStand } from '../src/pixel/regeln.ts';
import type { Ort } from '../src/pixel/eigenart.ts';
import type { Typ } from '../src/pixel/daten.ts';

const auf = (insel: string, saat = 5): Spiel => { const z = neuerStand(saat); z.insel = insel; z.burg = 5; z.lauf = 3; z.land = Array.from({ length: 81 }, (_, i) => i); for (const w in z.w) z.w[w as 'holz'] = 1e30; return new Spiel(z); };
const stelle = (s: Spiel, typ: Typ, x: number, y: number, st = 1): Spiel['z']['haeuser'][0] => { const h = { id: ++s.z.nr, typ, x, y, st }; s.z.haeuser.push(h); s.ordne(); return h; };
const weit = (o: Ort, x: number, y: number): number => Math.hypot(mitte(o)[0] - x - 1, mitte(o)[1] - y - 1);
const platz = (s: Spiel, t: Typ, gut: (x: number, y: number) => boolean): [number, number] => { for (let y = 0; y < B - 1; y++) for (let x = 0; x < B - 1; x++) if (gut(x, y) && !s.baubar(t, x, y)) return [x, y]; throw new Error('kein Platz für ' + t); };
/** Stellt einen Betrieb an diese Oase */
const an = (s: Spiel, o: Ort, t: Typ): Spiel['z']['haeuser'][0] => stelle(s, t, ...platz(s, t, (x, y) => landort([o], t, x, y) === o));

test('Riesenwald und Dünen: auf jeder Saat vier Orte, trocken, einer nah am Start, immer dieselben', () => {
  for (const [insel, zahl] of [['wald', BAEUME], ['duenen', OASEN]] as const) for (let saat = 1; saat <= 40; saat++) {
    const s = auf(insel, saat), l = orte(s); assert.equal(l.length, zahl, insel + saat); assert.ok(l.some((o) => Math.hypot(mitte(o)[0] - 45, mitte(o)[1] - 45) < 16), 'nah ' + insel + saat); assert.deepEqual(orte(auf(insel, saat)), l);
    for (const o of l) { assert.ok(ortsfest(s, o.x, o.y) && s.karte.boden[o.y * B + o.x]! > FLACH); assert.notEqual(s.baubar('haus', o.x, o.y), null); assert.ok(ortsschild(s, stueckVon(o.x, o.y))); }
    const da = ortfelder(s.karte, saat, insel, false, (x, y) => ortsfest(s, x, y)); for (let k = 0; k < B * B; k++) if (da[k]) assert.ok(!l.some((o) => aufLandort(o, k % B, (k / B) | 0)), insel + saat);
  }
});
test('Urbaum: Holzhandwerk am Rand schafft das Dreifache, bis ein Haus im Schatten steht', () => {
  const s = auf('wald'), o = orte(s)[0]!, rand = (x: number, y: number): boolean => landort([o], 'saegewerk', x, y) === o, [x, y] = platz(s, 'saegewerk', rand), h = stelle(s, 'saegewerk', x, y), vor = s.kraft(h);
  assert.equal(ortsKraft(s, 'saegewerk', x, y), BAUM_MAL); assert.equal(ortsKraft(s, 'markt', x, y), 1); assert.ok(weit(o, x, y) > SCHATTEN); assert.match(landspruch(s, orte(s), mitte(o)[0] * 16, mitte(o)[1] * 16)!, /^Urbaum/);
  const [a, b] = platz(s, 'haus', (u, v) => weit(o, u, v) <= SCHATTEN); assert.equal(landwort(orte(s), 'haus', a, b)!.gut, false); stelle(s, 'haus', a, b); assert.ok(Math.abs(vor / s.kraft(h) - BAUM_MAL) < 1e-9); assert.match(landspruch(s, orte(s), mitte(o)[0] * 16, mitte(o)[1] * 16)!, /schläft/);
  s.z.haeuser.pop(); s.ordne(); assert.equal(s.kraft(h), vor);
});
test('Oase: Vier einzelne Betriebe holen die Karawane, ein doppelter vertreibt sie, der fünfte einzelne macht Platz für ihn', () => {
  const s = auf('duenen'), o = orte(s)[0]!, m = an(s, o, 'markt'), allein = s.kraft(m); an(s, o, 'saegewerk'); an(s, o, 'backhaus'); assert.equal(s.kraft(m), allein); assert.equal(einzelne(o), ARTEN - 1);
  const [x, y] = platz(s, 'schmelze', (a, b) => landort([o], 'schmelze', a, b) === o); assert.equal(landwort(orte(s), 'schmelze', x, y)!.text, 'Karawane'); assert.equal(landwort(orte(s), 'markt', x, y)!.gut, false); stelle(s, 'schmelze', x, y); assert.ok(Math.abs(s.kraft(m) / allein - OASE_MAL) < 1e-9); assert.equal(s.spart(m), OASE_MAL, 'nicht mehr Zutaten');
  const [a, b] = platz(s, 'markt', (u, v) => landort([o], 'markt', u, v) === o); assert.equal(landwort(orte(s), 'markt', a, b)!.text, 'Vertreibt die Karawane'); const n = stelle(s, 'markt', a, b); assert.ok(Math.abs(s.kraft(m) - allein) < 1e-9); assert.equal(s.spart(m), 1);
  an(s, o, 'kaserne'); assert.ok(Math.abs(s.kraft(n) / allein - OASE_MAL) < 1e-9); assert.equal(ortsKraft(s, 'haus', a, b), 1);
});
test('Urbaum und Oase: Der Vorschlag meidet sie, solange anderswo Platz ist', () => {
  for (const insel of ['wald', 'duenen']) for (const t of ['saegewerk', 'holzfaeller', 'haus', 'hof', 'traeger'] as Typ[]) { const s = auf(insel); stelle(s, 'markt', ...platz(s, 'markt', () => true)); const o = s.besterPlatz(t)!; assert.equal(landruhe(orte(s), o.x, o.y), 0, insel + t); }
});
test('Urbaum und Oase: nicht in Prüfungen, nicht auf anderen Inseln, und alte Spielstände behalten jedes Haus', () => {
  for (const insel of ['wald', 'duenen']) {
    { const p = auf(insel); p.z.pruef = {} as never; p.ordne(); assert.equal(orte(p).length, 0); } assert.ok(orte(auf('bluete')).length === 0 && orte(auf('')).length === 0);
    const s = auf(insel), t = lade(s.speichere())!; assert.deepEqual(orte(t), orte(s)); const o = orte(s)[0]!, z = JSON.parse(s.speichere()); z.haeuser.push({ id: 900, typ: 'haus', x: o.x, y: o.y, st: 4 }); const u = lade(JSON.stringify(z))!;
    assert.ok(u.z.haeuser.some((h) => h.id === 900)); assert.equal(orte(u).length, 3); assert.ok(orte(u).every((q) => !u.hausAuf(q.x, q.y))); u.reisseAb(u.z.haeuser.find((h) => h.id === 900)!); assert.deepEqual(orte(u), orte(s), 'danach ist der Ort wieder da');
  }
});
