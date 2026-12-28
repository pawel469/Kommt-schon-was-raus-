// Weit herausgezoomt: Strohpuppe und Schaukasten knapp daneben. Und der Blick, der dem Unheil nachgeht
import assert from 'node:assert/strict';
import test from 'node:test';
import { naheBei } from '../src/pixel/fingertreffer.ts';
import { runden } from '../src/pixel/gegenmittel.ts';
import { Spiel, neuerStand } from '../src/pixel/regeln.ts';
import { puppeBei } from '../src/pixel/spurenbild.ts';
import { Unheilfolge } from '../src/pixel/unheilfolge.ts';
import type { Bild } from '../src/pixel/unheilfolge.ts';
import { KASTEN, stueckBei } from '../src/pixel/vitrine.ts';

test('Strohpuppe und Schaukasten: der Zuschlag gilt, aber nicht weiter', () => {
  const s = new Spiel(neuerStand(7)); assert.equal(naheBei(s, 689, 760, 28), null); s.z.spuren.nr = [s.z.wacht];
  assert.ok(puppeBei(s, 689, 760)); assert.ok(!puppeBei(s, 665, 760)); assert.equal(naheBei(s, 665, 760, 6), null); const q = naheBei(s, 665, 760, 28)!; assert.ok(puppeBei(s, q.x, q.y)); assert.equal(naheBei(s, 640, 760, 28), null);
  s.z.spuren.nr = []; s.z.siege = 1; s.z.hafen.funde = ['anker']; const x = KASTEN.links + 45, y = KASTEN.oben + 10, k = naheBei(s, x, y, 28)!; assert.equal(stueckBei(s, x, y), undefined); assert.ok(stueckBei(s, k.x, k.y)); assert.equal(naheBei(s, x + 20, y, 28), null);
});
test('Der Blick folgt dem Unheil nur in Ruhe und nur zum verdeckten Haus', () => {
  const s = new Spiel(neuerStand(7)); s.z.haeuser = [[30, 30], [60, 60]].map(([x, y], i) => ({ id: i + 1, typ: 'haus', x: x!, y: y!, st: 1 })) as Spiel['z']['haeuser']; s.z.nr = 2; s.ordne();
  const start = (): { f: Unheilfolge; w: { x: number; y: number; zoom: number } } => { s.z.unheil = { id: 'brand', stufe: 1, ab: s.z.zeit + 60, bis: s.z.zeit + 105, kraft: 1, hilf: 0, ziele: [1, 2, 1, 2] }; runden(s.z.unheil); const w = { x: 496, y: 500, zoom: 3 }, f = new Unheilfolge(); f.beginne(s, w, 5); return { f, w }; };
  const bild = (jetzt: number, belegt = false): Bild => ({ b: 1000, h: 1000, sperren: [], kleinst: 3, belegt, ruhig: false, jetzt }), lauf = (f: Unheilfolge, w: { x: number; y: number; zoom: number }, ab: number, belegt = false): void => { for (let i = 0; i < 120; i++) f.schritt(s, w, bild(ab + i / 30, belegt), 1 / 30); };
  { const { f, w } = start(); lauf(f, w, 0); assert.deepEqual(w, { x: 496, y: 500, zoom: 3 }); s.z.unheil!.runden!.nr = 1; lauf(f, w, 10, true); assert.equal(w.x, 496, 'jemand hält die Karte'); f.warte(20); f.schritt(s, w, bild(20.5), 1 / 30); assert.equal(w.x, 496, 'noch nicht ruhig'); lauf(f, w, 30); assert.ok(Math.abs(w.x - 976) < 60); s.z.unheil = null; lauf(f, w, 40); assert.equal(w.zoom, 5); }
  { const { f, w } = start(); w.x += 30; f.schritt(s, w, bild(0), 1 / 30); s.z.unheil!.runden!.nr = 1; lauf(f, w, 10); assert.equal(w.x, 526, 'selbst geschoben'); s.z.unheil = null; lauf(f, w, 20); assert.equal(w.zoom, 3); }
  { const { f, w } = start(); s.z.unheil!.runden!.nr = 1; for (let i = 0; i < 4; i++) f.schritt(s, w, bild(10), 1 / 30); assert.ok(w.x > 500); f.stoere(w, 10); const hier = { ...w }; lauf(f, w, 20); assert.deepEqual(w, hier, 'eine Berührung hält den Schwenk an'); }
  { const { f, w } = start(); s.z.haeuser[1]!.x = 31; s.z.haeuser[1]!.y = 31; s.ordne(); s.z.unheil!.runden!.nr = 1; lauf(f, w, 10); assert.deepEqual(w, { x: 496, y: 500, zoom: 3 }, 'schon zu sehen'); }
});
