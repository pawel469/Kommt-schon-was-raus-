// Wohnviertel, Wohnwert, Ausbau und Höfe
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Welt } from '../src/sim/welt.ts';
import { W, def } from '../src/sim/daten.ts';
import type { Typ } from '../src/sim/daten.ts';
import { GRAS } from '../src/sim/karte.ts';
import { HOFZEIT, SCHWELLE, hofPlatz, viertelFelder, wohnteile, wohnwert } from '../src/sim/viertel.ts';
import { lade, speichere } from '../src/sim/spielstand.ts';
import type { Gebaeude } from '../src/sim/typen.ts';

/** Ebenes, leeres Land rund um die Burg, damit der Platz nie fehlt */
function flach(): Welt {
  const w = Welt.neu({ art: 'flusstal', saat: 4, ziel: 'endlos', voelker: [{ ki: null, stamm: 0 }] }), b = w.burgVon(0)!;
  const h = w.hoehe[w.i(b.x, b.y)]!;
  for (let k = 0; k < w.n; k++) if (Math.hypot(k % w.b - b.tx, ((k / w.b) | 0) - b.ty) < 13) { w.boden[k] = GRAS; w.baum[k] = 0; w.fels[k] = 0; w.hoehe[k] = h; w.land[k] = 0; w.gesteckt[k] = 1; }
  w.wege.zonenAlt = true;
  return w;
}
function baue(w: Welt, typ: Typ, dx: number, dy: number): Gebaeude {
  const b = w.burgVon(0)!; assert.equal(w.bauplatz(typ, 0, b.tx + dx, b.ty + dy), '', typ);
  const g = w.stelleHin(typ, 0, b.tx + dx, b.ty + dy); g.fertig = true; g.eben = 1; g.rest = 0; return g;
}
const lauf = (w: Welt, n: number): void => { for (let i = 0; i < n; i++) w.schritt(); };

test('Schmuck hebt den Wohnwert, Qualm senkt ihn, der dritte gleiche bringt nichts', () => {
  const w = flach(), g = baue(w, 'hausklein', 0, 5), null0 = wohnwert(w, g);
  baue(w, 'dorfplatz', 3, 5); assert.equal(wohnwert(w, g), null0 + 3);
  baue(w, 'linde', -2, 5); baue(w, 'linde', -4, 5); assert.equal(wohnwert(w, g), null0 + 5);
  baue(w, 'linde', -6, 5); assert.equal(wohnwert(w, g), null0 + 5);
  baue(w, 'schweinehof', 6, 5); assert.equal(wohnwert(w, g), null0 + 2);
  assert.ok(wohnteile(w, g).some((t) => t.wert < 0));
});
test('Ein beliebtes Haus wird mit Waren ausgebaut, bringt Siedler und zahlt Steuern', () => {
  const w = flach(), b = w.burgVon(0)!, g = baue(w, 'hausklein', 0, 5);
  b.aus[W.bier] = 5; b.aus[W.fisch] = 40; b.aus[W.brett] = 40; b.aus[W.stein] = 40;
  const vorher = w.zaehleLeute(0).gesamt;
  lauf(w, 400); assert.equal(g.rang ?? 0, 0, 'ohne Wohnwert kein Ausbau');
  baue(w, 'dorfplatz', 3, 5); baue(w, 'garten', -4, 5); baue(w, 'garten', 3, 9); baue(w, 'linde', -2, 9);
  assert.ok(wohnwert(w, g) >= SCHWELLE[1]!);
  lauf(w, 2500);
  assert.equal(g.rang, 2); assert.equal(w.zaehleLeute(0).gesamt, vorher + 2 * Math.round(def('hausklein').siedler! * 0.3));
  lauf(w, 2200); assert.ok(w.voelker[0]!.erzeugt[W.gold]! >= 1, 'Steuern');
  baue(w, 'schweinehof', 6, 7); baue(w, 'eisenschmelze', -9, 6);
  const gold = w.voelker[0]!.erzeugt[W.gold]!; lauf(w, 60); lauf(w, 2500);
  assert.ok(w.voelker[0]!.erzeugt[W.gold]! <= gold + 0, 'bei Gestank keine Steuern'); assert.equal(g.rang, 2);
});
test('Siedler bauen im gemalten Viertel selbst, Förster und Bauern halten es frei', () => {
  const w = flach(), b = w.burgVon(0)!;
  assert.notEqual(w.befehl(0, { a: 'viertel', x: 1, y: 1, r: 2, weg: false }), '');
  for (const dx of [-3, 0, 3]) assert.equal(w.befehl(0, { a: 'viertel', x: b.tx + dx, y: b.ty + 7, r: 3, weg: false }), '');
  const n = viertelFelder(w, 0); assert.ok(n > 40);
  b.aus[W.brett] = 60; b.aus[W.stein] = 60;
  lauf(w, 3000);
  const zahl = (): number => [...w.gebaeude.values()].filter((g) => def(g.typ).art === 'haus').length;
  assert.equal(zahl(), 1, 'genug freie Leute: erst einmal nur ein Haus');
  let weg = 30; for (const u of [...w.einheiten.values()]) if (u.beruf === 'traeger' && !u.tun && weg-- > 0) w.einheiten.delete(u.id);
  lauf(w, 3000);
  const h = [...w.gebaeude.values()].filter((g) => def(g.typ).art === 'haus');
  assert.ok(h.length >= 2, `${h.length} Häuser`);
  for (const g of h) assert.equal(w.viertel[w.i(g.x, g.y)], 1);
  w.befehl(0, { a: 'viertel', x: b.tx, y: b.ty + 7, r: 5, weg: true }); assert.ok(viertelFelder(w, 0) < n);
});
test('Der Hof braucht Platz, kostet Bretter, liefert Waren und verschwindet mit dem Haus', () => {
  const w = flach(), b = w.burgVon(0)!, g = baue(w, 'hausklein', 0, 5), k = w.i(g.x + 2, g.y);
  const eng = baue(w, 'hausklein', -3, 5); assert.notEqual(hofPlatz(w, eng), '');
  assert.notEqual(w.befehl(0, { a: 'hof', g: eng.id, art: 0 }), '');
  assert.equal(w.befehl(0, { a: 'hof', g: g.id, art: 0 }), ''); assert.equal(w.gebAuf[k], g.id);
  b.aus[W.brett] = 20; lauf(w, 600); assert.equal(g.hof!.fertig, true);
  const f = w.voelker[0]!.erzeugt[W.fleisch]!; lauf(w, HOFZEIT + 20); assert.equal(w.voelker[0]!.erzeugt[W.fleisch], f + 1);
  const v = lade(speichere(w)); lauf(w, 300); lauf(v, 300); assert.equal(v.summe(), w.summe());
  w.befehl(0, { a: 'abreissen', g: g.id }); assert.equal(w.gebAuf[k], 0);
});
test('Alte Spielstände ohne Viertel lassen sich laden', () => {
  const w = flach(), o = JSON.parse(speichere(w)); delete o.viertel;
  const v = lade(JSON.stringify(o)); assert.equal(viertelFelder(v, 0), 0); lauf(v, 60);
});
