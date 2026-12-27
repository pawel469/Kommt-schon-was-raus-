// Besuchstag: erst nach dem Weltreich, selten, auf gangbaren Wegen; Mitbringsel bleiben, und kein Spielstand geht kaputt
import assert from 'node:assert/strict'; import { test } from 'node:test'; import { readFileSync } from 'node:fs';
import { BLEIBEN, bekannte, besuchZeit, brichtAuf, erinnern, ganz, lage, reisewetter, ueberDing, vorBurg, wegDes } from '../src/pixel/besuch.ts';
import { neuerFeldzug } from '../src/pixel/festland.ts'; import { GRUPPEN } from '../src/pixel/herberge.ts'; import { B, FLACH } from '../src/pixel/karte.ts'; import { INSELN } from '../src/pixel/reich.ts'; import { Spiel, lade, neuerStand } from '../src/pixel/regeln.ts';
const fest = (saat = 6, alles = true): Spiel => { const z = neuerStand(saat); z.insel = 'fest'; z.lauf = 12; z.wegfrei = true; z.reich = [...INSELN.map((q) => q.id), 'fest']; z.feld = neuerFeldzug(); if (alles) { z.feld.frei = [4, 0, 1, 2, 3, 5, 6, 7, 8]; z.land = Array.from({ length: 81 }, (_, p) => p); z.mal = 9; } z.weltreich = 1; return new Spiel(z); };
/** Lässt nur den Besuch laufen, Sekunde für Sekunde */
const laufe = (s: Spiel, n: number, schau: () => void = () => {}): void => { for (let i = 0; i < n; i++) { s.z.zeit++; besuchZeit(s); schau(); } };
const morgen = (s: Spiel): void => { while (!reisewetter(s.z.zeit)) s.z.zeit++; };

test('Vor dem Weltreich, auf anderen Inseln und in Prüfungen kommt niemand', () => {
  const s = fest(); s.z.weltreich = 0; laufe(s, 4000); assert.equal(s.z.besuch.gast, null); assert.equal(s.z.besuch.da.length, 0); const t = new Spiel(neuerStand(3)); t.z.weltreich = 1; laufe(t, 4000); assert.equal(t.z.besuch.gast, null); assert.equal(t.z.besuch.da.length, 0);
});
test('Alle Bekannten kommen nacheinander, selten, und jedes Mitbringsel bleibt an einem eigenen freien Platz', () => {
  const s = fest(), ab: number[] = []; let war = false; laufe(s, 14400, () => { const da = !!s.z.besuch.gast; if (da && !war) ab.push(s.z.zeit); war = da; });
  assert.deepEqual(s.z.besuch.da.map((q) => q.id), bekannte(s.z)); assert.equal(bekannte(s.z).length, 10); for (let i = 1; i < ab.length; i++) assert.ok(ab[i]! - ab[i - 1]! > 700, String(ab[i]! - ab[i - 1]!)); assert.ok(ab[0]! < 900, String(ab[0]));
  const l = s.z.besuch.da; for (const q of l) { assert.ok(q.x >= 0, q.id); assert.ok(!s.hausAuf(q.x, q.y) && !s.inBurg(q.x, q.y) && !vorBurg(q.x, q.y)); for (const e of l) assert.ok(e === q || Math.abs(e.x - q.x) >= 4 || Math.abs(e.y - q.y) >= 3); }
});
test('Das Schiff liegt im Wasser, der Weg führt über Land und um Häuser, und sie gehen abends wieder', () => {
  for (const saat of [1, 2, 3, 4, 5, 6, 7, 8]) {
    const s = fest(saat); for (const t of ['haus', 'hof', 'markt', 'haus', 'haus'] as const) { const o = s.besterPlatz(t); if (o) { s.z.haeuser.push({ id: ++s.z.nr, typ: t, x: o.x, y: o.y, st: 1 }); s.ordne(); } }
    morgen(s); assert.ok(brichtAuf(s), String(saat)); const g = s.z.besuch.gast!, w = wegDes(s, g)!; assert.ok(g.schiff, 'Schiff ' + saat); assert.ok(!s.gegend('feuer', ...g.von), 'Holz auf Lava ' + saat); const [a, b] = g.schiff; assert.ok(a < 0 || b < 0 || a >= B || b >= B || s.karte.boden[b * B + a]! <= FLACH); assert.ok(g.weg < 130, String(g.weg));
    for (const k of w.felder) { assert.ok(s.karte.boden[k]! > FLACH); assert.ok(!s.hausAuf(k % B, (k / B) | 0)); }
    let vor: [number, number] | null = null; for (let t = 0; t <= ganz(g); t += 0.25) { const l = lage(s, g, g.ab + t); assert.ok(l.fahrt >= 0 && l.fahrt <= 1); const p = l.leute[0]; if (p && vor) assert.ok(Math.hypot(p.x - vor[0], p.y - vor[1]) < 9, `${saat} springt bei ${t}`); vor = p ? [p.x, p.y] : null; }
    laufe(s, Math.ceil(ganz(g)) + 1); assert.equal(s.z.besuch.gast, null); assert.equal(s.z.besuch.da.length, 1); assert.ok(BLEIBEN > 60);
  }
});
test('Wer schon in einer Festung wohnt, geht zu Fuß, und ohne eigenes Meer kommen sie über die Grenze', () => {
  const s = fest(); s.z.feld!.halle = [{ p: 1, wer: 'heim', ab: 0, da: true }]; assert.ok(brichtAuf(s)); assert.equal(s.z.besuch.gast!.schiff, null); assert.deepEqual(s.z.besuch.gast!.von, [45, 17]);
  const t = fest(6, false); t.z.land = [30, 31, 32, 39, 40, 41, 48, 49, 50]; assert.ok(brichtAuf(t)); assert.equal(t.z.besuch.gast!.schiff, null);
});
test('Ein Haus auf dem Platz: Das Ding zieht weiter, nichts blockiert das Bauen', () => {
  const s = fest(); assert.ok(brichtAuf(s)); laufe(s, 400); const q = s.z.besuch.da[0]!, x = q.x, y = q.y; assert.ok(x > 0); s.z.haeuser.push({ id: ++s.z.nr, typ: 'haus', x, y: y - 1, st: 1 }); s.ordne(); laufe(s, 6); assert.ok(q.x >= 0); assert.ok(q.x !== x || q.y !== y); assert.ok(!s.hausAuf(q.x, q.y));
});
test('Während das Spiel zu ist, wartet der Besuch', () => {
  const s = fest(); assert.ok(brichtAuf(s)); s.z.zeit += 30; const vor = s.z.zeit - s.z.besuch.gast!.ab; s.holeNach(3600); assert.ok(s.z.besuch.gast); assert.ok(Math.abs(s.z.zeit - s.z.besuch.gast.ab - vor) < 2); assert.equal(s.z.besuch.da.length, 0);
});
test('Speichern, alte Stände, kaputte Stände und der Umzug', () => {
  const s = fest(); assert.ok(brichtAuf(s)); laufe(s, 200); const t = lade(s.speichere())!; assert.deepEqual(t.z.besuch, s.z.besuch); const z = JSON.parse(s.speichere()) as Record<string, unknown>;
  delete z.besuch; const alt = lade(JSON.stringify(z))!; assert.deepEqual(alt.z.besuch.da, []); assert.equal(alt.z.besuch.gast, null);
  for (const k of [null, 5, 'x', [], {}, { da: 3, gast: 7 }, { da: [null, { id: 'gibtsnicht', x: 1, y: 1 }, { id: 'moor', x: 'a', y: 3 }, { id: 'moor', x: 3, y: 3 }], gast: { wer: 'moor', ab: 'x' }, ruhe: -4, n: null }, { da: [], gast: { wer: 'heim', ab: 1, weg: 5, x: 40, y: 40, von: [1], schiff: null } }]) { z.besuch = k; const q = lade(JSON.stringify(z)); assert.ok(q, JSON.stringify(k)); assert.equal(q.z.besuch.gast, null); assert.ok(q.z.besuch.da.every((d) => d.id === 'moor' && d.x === -1)); laufe(q, 30); }
  s.z.haeuser = []; s.neuanfang(0, 9, '', 'wald'); assert.equal(s.z.insel, 'wald'); assert.deepEqual(s.z.besuch.da, [{ id: 'heim', x: -1, y: -1 }]); assert.equal(s.z.besuch.gast, null); laufe(s, 50); assert.equal(s.z.besuch.da[0]!.x, -1);
});
test('Sie sagen nur Zahlen, die im Reisebuch stehen, und zu jeder Gruppe gibt es Worte und Tracht', () => {
  const s = fest(); s.z.reise = { moor: { zeit: 1830, haeuser: 23, mal: 1 }, wald: { zeit: 0, haeuser: 0, mal: 1, luecke: 1 } }; const m = erinnern(s.z, 'moor'); assert.equal(m.length, 2); assert.match(m[0]!, /^31 Minuten/); assert.match(m[1]!, /^23 Häuser/); for (const id of ['wald', 'heim']) { const l = erinnern(s.z, id); assert.equal(l.length, 1); assert.ok(!/\d/.test(l[0]!)); }
  const bild = readFileSync(new URL('../src/pixel/besuchsbild.ts', import.meta.url), 'utf8'); for (const g of GRUPPEN) { assert.ok(ueberDing(g.id)); assert.equal(bild.split(`\n  ${g.id}: [`).length, 3, g.id); } for (const f of ['besuch', 'besuchsbild']) assert.ok(!/[–—]/.test(readFileSync(new URL(`../src/pixel/${f}.ts`, import.meta.url), 'utf8')), f);
});
