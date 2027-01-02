// Der Bildspeicher mit Obergrenze: Gebrauchtes bleibt, lange Ungenutztes fällt weg, und er wächst auch nach Stunden nicht weiter
import assert from 'node:assert/strict';
import test from 'node:test';
import { vorrat } from '../src/pixel/maler.ts';

test('Gleicher Name, gleiches Bild, nur einmal gemalt', () => {
  let n = 0; const v = vorrat(4), mal = (): HTMLCanvasElement => ({ nr: n++ }) as never, a = v('a', mal); assert.equal(v('a', mal), a); assert.equal(n, 1);
});
test('Was jemand braucht, bleibt auch neben tausend neuen Bildern', () => {
  let n = 0; const v = vorrat(10), mal = (): HTMLCanvasElement => ({ nr: n++ }) as never, a = v('a', mal); for (let i = 0; i < 1000; i++) { v('x' + i, mal); assert.equal(v('a', mal), a); } assert.equal(n, 1001);
});
test('Ungenutztes wird vergessen, höchstens zwei Hälften bleiben', () => {
  let n = 0; const v = vorrat(10), mal = (): HTMLCanvasElement => ({ nr: n++ }) as never; for (let i = 0; i < 100; i++) v('x' + i, mal); n = 0; for (let i = 99; i >= 80; i--) v('x' + i, mal); const da = 20 - n; assert.ok(da >= 10 && da <= 20, `${da} noch da`); n = 0; v('x0', mal); assert.equal(n, 1);
});
test('Ein Bild darf beim Malen andere aus demselben Speicher holen', () => {
  const v = vorrat(2), mal = (): HTMLCanvasElement => ({}) as never; const a = v('a', () => { v('b', mal); v('c', mal); v('d', mal); return mal(); }); assert.equal(v('a', mal), a);
});
