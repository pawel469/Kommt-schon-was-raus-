// Gedrückt halten, der schwere Rammbock und die fehlende Ware oben in der Leiste
import assert from 'node:assert/strict';
import test, { mock } from 'node:test';
import { AUSHOLEN, HEIMAT, STOSS, neuerFeldzug } from '../src/pixel/festland.ts';
import { Halter, SCHLAG, WARTE, stufentakt } from '../src/pixel/halten.ts';
import { fehlend, knappZuerst } from '../src/pixel/knapp.ts';
import { Spiel, neuerStand } from '../src/pixel/regeln.ts';
import type { Ware } from '../src/pixel/daten.ts';

test('Halten wiederholt erst nach einer kurzen Weile und hört auf, sobald es nichts mehr gibt', () => {
  mock.timers.enable({ apis: ['setTimeout'] }); let n = 0; const h = new Halter(); h.beginne(() => n < 3 && !!++n, () => SCHLAG); mock.timers.tick(WARTE - 1); assert.equal(n, 0); assert.equal(h.lief, false, 'ein kurzer Klick bleibt ein Klick');
  mock.timers.tick(1); assert.equal(n, 1); assert.ok(h.lief); for (let i = 0; i < 9; i++) mock.timers.tick(SCHLAG); assert.equal(n, 3); assert.equal(h.haelt, false);
  n = 0; h.beginne(() => !!++n, () => SCHLAG, WARTE, { x: 5, y: 5 }); h.rutsche(9, 9); assert.ok(h.haelt); h.rutsche(5, 40); mock.timers.tick(5000); assert.equal(n, 0, 'wer wegrutscht, blättert'); mock.timers.reset(); assert.ok(stufentakt(0) > stufentakt(5) && stufentakt(99) >= 100);
});
test('Der Rammbock stößt selten und kräftig, den Ausfall wirft man weiter Klick für Klick zurück', () => {
  const s = new Spiel(neuerStand(1)); s.z.insel = 'fest'; s.z.feld = neuerFeldzug(); s.z.feld.krieg = { p: 1, rest: 1, naechster: 1e9, ausfall: null }; const k = s.z.feld.krieg; assert.ok(s.z.feld.frei.includes(HEIMAT));
  assert.ok(s.stuerme()); assert.ok(Math.abs(k.rest - (1 - STOSS)) < 1e-9); for (let i = 0; i < 50; i++) assert.equal(s.stuerme(), false); assert.ok(Math.abs(k.rest - (1 - STOSS)) < 1e-9, 'Hämmern bringt nichts'); s.z.zeit += AUSHOLEN; assert.ok(s.stuerme()); assert.ok(Math.abs(k.rest - (1 - 2 * STOSS)) < 1e-9);
  k.ausfall = { bis: s.z.zeit + 12, kraft: 1 }; assert.ok(s.stuerme()); assert.ok(s.stuerme()); assert.ok(Math.abs(k.ausfall.kraft - 0.86) < 1e-9); k.ausfall = null; k.ramme = 1e99; assert.equal(s.ausholen(), AUSHOLEN);
});
test('Was fehlt, steht vorn, und der Platz wechselt nicht gleich', () => {
  const s = new Spiel(neuerStand(1)), bau: Ware[] = ['holz', 'stein', 'brett']; for (const w in s.z.w) s.z.w[w as Ware] = 1e9; for (const t of ['holzfaeller', 'steinbruch', 'haus', 'saegewerk'] as const) { const o = s.besterPlatz(t)!; if (o) s.baue(t, o.x, o.y); }
  s.z.w.brett = 0; assert.ok((fehlend(s).get('brett') ?? 0) >= 2); assert.deepEqual(knappZuerst(s, 'Baustoffe', bau), { waren: ['brett', 'holz', 'stein'], knapp: 'brett' });
  s.z.w.brett = 1e9; s.z.w.holz = 0; s.z.zeit += 2; assert.equal(knappZuerst(s, 'Baustoffe', bau).knapp, 'brett'); s.z.zeit += 13; assert.equal(knappZuerst(s, 'Baustoffe', bau).knapp, 'holz');
  s.z.w.holz = 1e9; s.z.zeit += 2; knappZuerst(s, 'Baustoffe', bau); s.z.zeit += 13; assert.deepEqual(knappZuerst(s, 'Baustoffe', bau), { waren: bau, knapp: '' });
});
