// Angeschlagene Spielstände: Gesundes bleibt unberührt, Kaputtes fällt auf die Vorgabe zurück, und nichts hängt oder rechnet mit NaN
import assert from 'node:assert/strict'; import test from 'node:test';
import { WAREN } from '../src/pixel/daten.ts'; import { heile } from '../src/pixel/heile.ts'; import { Spiel, lade, neuerStand } from '../src/pixel/regeln.ts'; import type { Stand } from '../src/pixel/regeln.ts';
function dorf(): Spiel { const s = new Spiel(neuerStand(6)); s.z.land = [30, 31, 39, 40, 41, 49]; s.z.lauf = 2; s.z.wegfrei = true; s.ordne(); for (const t of ['holzfaeller', 'steinbruch', 'haus', 'haus', 'hof', 'markt'] as const) { for (const w of WAREN) s.z.w[w] = 1e6; const o = s.besterPlatz(t); if (o) s.baue(t, o.x, o.y); } for (let i = 0; i < 200; i++) { s.schritt(1); s.sekunde(); } return s; }
test('Ein gesunder Spielstand geht unverändert durch', () => { const t = dorf().speichere(); assert.deepEqual(heile(JSON.parse(t) as Stand, neuerStand(1)), JSON.parse(t)); });
test('Jedes Feld darf fehlen oder Unsinn enthalten, das Spiel läuft trotzdem', () => {
  const roh = dorf().speichere(); for (const k of Object.keys(JSON.parse(roh) as object)) for (const v of [undefined, null, 'x', -5, {}, [], [null]]) {
    const z = JSON.parse(roh) as Record<string, unknown>; z[k] = v; const s = lade(JSON.stringify(z)); if (!s) { assert.ok(['v', 'haeuser', 'land', 'pruef'].includes(k), `${k} = ${JSON.stringify(v)} sollte zu retten sein`); continue; }
    for (let i = 0; i < 6; i++) { s.schritt(0.5); s.sekunde(); } s.holeNach(60); for (const w of WAREN) assert.ok(s.z.w[w] >= 0 && Number.isFinite(s.z.w[w]), `${k} = ${JSON.stringify(v)}: ${w}`); assert.ok(Number.isFinite(s.z.zeit) && Number.isFinite(s.ertrag()) && Number.isFinite(s.leute()), k); assert.ok(lade(s.speichere()));
  }
});
test('Häuser ohne Stufe stehen auf Stufe 1, Häuser ohne Ort machen den Stand unlesbar', () => { const z = JSON.parse(dorf().speichere()) as Stand; (z.haeuser[0] as { st?: number }).st = undefined; assert.equal(lade(JSON.stringify(z))!.z.haeuser[0]!.st, 1); (z.haeuser[0] as { x?: number }).x = undefined; assert.equal(lade(JSON.stringify(z)), null); });
