import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HUEGEL, HUEGEL_B, HUEGEL_MAL, SCHWARM_MAL, STEINE, STEIN_MAL, aufHuegel, betrifft, orte, ortsKraft, ortsfest } from '../src/pixel/eigenart.ts';
import { B, FLACH, GRAS, MITTE, ringVon, stueckVon } from '../src/pixel/karte.ts';
import { ortfelder } from '../src/pixel/orte.ts';
import { plane } from '../src/pixel/komfort.ts';
import { INSELN } from '../src/pixel/reich.ts';
import { Spiel, lade, neuerStand } from '../src/pixel/regeln.ts';
import type { Typ } from '../src/pixel/daten.ts';

const auf = (insel: string, saat = 5): Spiel => { const z = neuerStand(saat); z.insel = insel; z.burg = 5; z.lauf = 3; z.land = Array.from({ length: 81 }, (_, i) => i); for (const w in z.w) z.w[w as 'holz'] = 1e30; return new Spiel(z); };
const stelle = (s: Spiel, typ: Typ, x: number, y: number, st = 1): Spiel['z']['haeuser'][0] => { const h = { id: ++s.z.nr, typ, x, y, st }; s.z.haeuser.push(h); s.ordne(); return h; };
/** Ein Bauplatz, für den die Bedingung gilt */
const platz = (s: Spiel, t: Typ, gut: (x: number, y: number) => boolean): [number, number] => { for (let y = 0; y < B - 1; y++) for (let x = 0; x < B - 1; x++) if (gut(x, y) && !s.baubar(t, x, y)) return [x, y]; throw new Error('kein Platz für ' + t); };

test('Eigenart: Moor, Korallenring und Herz der See haben ihre besonderen Orte, auf jeder Saat genug und immer dieselben', () => {
  for (const q of INSELN) if (!['moor', 'ring', 'herz', 'wald', 'duenen'].includes(q.id)) assert.equal(orte(auf(q.id)).length, 0, q.id); assert.equal(orte(auf('')).length, 0);
  for (let saat = 1; saat <= 40; saat++) {
    const m = orte(auf('moor', saat)), r = orte(auf('ring', saat)), s = auf('herz', saat), h = orte(s); assert.equal(m.length, HUEGEL, 'moor ' + saat); assert.ok(r.length >= 4, 'ring ' + saat + ': ' + r.length); assert.deepEqual(h.map((o) => o.id).sort(), STEINE.map((o) => o.id).sort(), 'herz ' + saat);
    assert.equal(new Set(h.map((o) => stueckVon(o.x, o.y))).size, 9); for (const o of h) { assert.ok(ringVon(stueckVon(o.x, o.y)) <= 2 && stueckVon(o.x, o.y) !== MITTE); assert.ok(s.karte.boden[o.y * B + o.x]! > FLACH); assert.notEqual(s.baubar('haus', o.x, o.y), null); }
    assert.deepEqual(orte(auf('moor', saat)), m); assert.deepEqual(orte(auf('herz', saat)), h); assert.ok(m.filter((o) => ringVon(stueckVon(o.x, o.y)) === 1).length >= 1, 'nah ' + saat);
  }
});
test('Nebelmoor: Auf einem festen Hügel schafft ein Betrieb das Dreifache und wächst über Stufe 25, daneben nicht', () => {
  const s = auf('moor'), o = orte(s)[0]!; for (let v = 0; v < HUEGEL_B; v++) for (let u = 0; u < HUEGEL_B; u++) assert.equal(s.karte.boden[(o.y + v) * B + o.x + u], GRAS);
  assert.ok(aufHuegel(s, o.x, o.y)); assert.ok(aufHuegel(s, o.x + 1, o.y + 1)); assert.ok(!aufHuegel(s, o.x + 2, o.y)); assert.equal(ortsKraft(s, 'ziegelei', o.x, o.y), HUEGEL_MAL); assert.equal(ortsKraft(s, 'haus', o.x, o.y), 1);
  const h = stelle(s, 'ziegelei', o.x, o.y, 25), [x, y] = platz(s, 'ziegelei', (a, b) => !aufHuegel(s, a, b)), n = stelle(s, 'ziegelei', x, y, 25); assert.equal(s.kraft(h) / s.kraft(n), HUEGEL_MAL); assert.notEqual(s.werteAuf(n), null); assert.equal(s.werteAuf(h), null); assert.equal(h.st, 26); assert.ok(s.stufenDrin(h) > 1); assert.equal(s.stufenDrin(n), 0);
  assert.ok([[0, 0], [1, 0], [0, 1], [1, 1]].every(([u, v]) => s.baubar('markt', o.x + u!, o.y + v!) !== null), 'es passt nur eines');
});
test('Nebelmoor: Aufwerten nach Art hebt erst alle auf weichem Boden bis 25, danach die auf den Hügeln', () => {
  const s = auf('moor'), o = orte(s)[0]!, h = stelle(s, 'ziegelei', o.x, o.y, 30), [x, y] = platz(s, 'ziegelei', (a, b) => !aufHuegel(s, a, b)), n = stelle(s, 'ziegelei', x, y, 20);
  let p = plane(s, 'ziegelei', 100)!; assert.equal(p.zahl, 5); assert.deepEqual(p.teile.map(([q]) => q.id), [n.id]); n.st = 25; p = plane(s, 'ziegelei', 10)!; assert.deepEqual(p.teile.map(([q, k]) => [q.id, k]), [[h.id, 10]]);
});
test('Korallenring: Ein Schwarm macht den Fischer nebenan zehnmal so stark, eine Lehmgrube vertreibt ihn, bis sie wieder weg ist', () => {
  const s = auf('ring'), [x, y] = platz(s, 'fischer', (a, b) => ortsKraft(s, 'fischer', a, b) > 1), f = stelle(s, 'fischer', x, y), vor = s.kraft(f), da = betrifft(s, 'fischer').length; assert.equal(ortsKraft(s, 'fischer', x, y), SCHWARM_MAL);
  assert.ok(platz(s, 'fischer', (a, b) => ortsKraft(s, 'fischer', a, b) === 1)); // nicht jedes Ufer hat Fische
  let l: [number, number]; do { l = platz(s, 'lehmgrube', (a, b) => orte(s).some((o) => !o.trueb && Math.hypot(o.x - a, o.y - b) < 3 && Math.hypot(o.x - x, o.y - y) < 7)); stelle(s, 'lehmgrube', ...l); } while (ortsKraft(s, 'fischer', x, y) > 1); // zwei Schwärme können nah sein
  assert.ok(betrifft(s, 'fischer').length < da); assert.ok(Math.abs(vor / s.kraft(f) - SCHWARM_MAL) < 1e-9); s.z.haeuser = [f]; s.ordne(); assert.equal(s.kraft(f), vor);
  const o = s.besterPlatz('lehmgrube')!; stelle(s, 'lehmgrube', o.x, o.y); assert.equal(betrifft(s, 'fischer').length, da, 'der Vorschlag vertreibt keine Fische');
});
test('Herz der See: Jeder Stein hilft nur dem Handwerk seiner Insel, und zu jedem gibt es einen Bauplatz', () => {
  for (const saat of [1, 2, 3, 5, 8]) { const s = auf('herz', saat); for (const q of STEINE) { const t = q.hilft[0]!, [x, y] = platz(s, t, (a, b) => ortsKraft(s, t, a, b) === STEIN_MAL); assert.equal(ortsKraft(s, 'taucher', x, y), 1, q.id); } }
});
test('Herz der See: Am Stein kommt das Vierfache heraus, die Zutaten bleiben dieselben', () => {
  const lauf = (amStein: boolean): [number, number] => { const s = auf('herz', 5); stelle(s, 'weberei', ...platz(s, 'weberei', (a, b) => (ortsKraft(s, 'weberei', a, b) > 1) === amStein)); s.z.w.tuch = 0; s.z.w.wolle = 1e6; s.schritt(1); return [s.z.w.tuch, 1e6 - s.z.w.wolle]; };
  const [t1, w1] = lauf(true), [t0, w0] = lauf(false); assert.ok(w0 > 0); assert.ok(Math.abs(t1 / t0 - STEIN_MAL) < 1e-6); assert.ok(Math.abs(w1 / w0 - 1) < 1e-3);
});
test('Eigenart: Zierorte im Boden liegen auf keinem Stein, keinem Hügel und unter keinem Schwarm', () => {
  for (const insel of ['moor', 'ring', 'herz']) for (let saat = 1; saat <= 40; saat++) { const s = auf(insel, saat), da = ortfelder(s.karte, saat, insel, false, (x, y) => ortsfest(s, x, y)); let n = 0; for (let k = 0; k < B * B; k++) if (da[k]) { n++; const x = k % B, y = (k / B) | 0; assert.ok(!ortsfest(s, x, y), insel + saat); assert.ok(!orte(s).some((o) => o.art === 'schwarm' && Math.abs(o.x - x) < 2 && Math.abs(o.y - y) < 2), insel + saat); } assert.ok(n > 0, insel + saat); }
});
test('Eigenart: In Prüfungen gilt das alles nicht, und ein geladener Stand sieht dieselben Orte', () => {
  { const p = auf('moor'); p.z.pruef = {} as never; p.ordne(); assert.equal(orte(p).length, 0); }
  const s = auf('herz'), t = lade(s.speichere())!; assert.deepEqual(orte(t), orte(s)); const o = orte(s)[0]!, z = JSON.parse(s.speichere()); z.haeuser.push({ id: 900, typ: 'haus', x: o.x, y: o.y, st: 4 }); const u = lade(JSON.stringify(z))!; assert.ok(u.z.haeuser.some((h) => h.id === 900)); assert.equal(orte(u).length, 9); assert.ok(orte(u).every((q) => !u.hausAuf(q.x, q.y)));
});
