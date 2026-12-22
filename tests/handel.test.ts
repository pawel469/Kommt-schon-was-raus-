// Straßen, Tauschwerte, Händler, Überfall und Speichern
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Welt } from '../src/sim/welt.ts';
import { GEB, W, WZAHL, def } from '../src/sim/daten.ts';
import type { GebDef, Typ, Ware } from '../src/sim/daten.ts';
import { GEPLANT, GEPFLASTERT, KAUFBAR, neueFelder, strassenPreis, strassenVerlauf, tausch, gesucht, kaufKurs, kuestenStueck, verkaufsKurs } from '../src/sim/handel.ts';
import { lade, speichere } from '../src/sim/spielstand.ts';

const neu = (gegner = false): Welt => Welt.neu({ art: 'flusstal', saat: 4, ziel: 'endlos', voelker: gegner ? [{ ki: null }, { ki: null }] : [{ ki: null }] });
const lauf = (w: Welt, n: number): void => { for (let i = 0; i < n; i++) { w.schritt(); w.ereignisse.length = 0; } };
function baue(w: Welt, typ: Typ): ReturnType<Welt['stelleHin']> {
  const b = w.burgVon(0)!; let best = -1, bd = 1e9;
  for (let k = 0; k < w.n; k++) { const x = k % w.b, y = (k / w.b) | 0, d = Math.hypot(x - b.x, y - b.y); if (d < bd && w.bauplatz(typ, 0, x, y) === '') { bd = d; best = k; } }
  assert.ok(best >= 0); const g = w.stelleHin(typ, 0, best % w.b, (best / w.b) | 0); g.fertig = true; g.eben = 1; return g;
}
/** Ein Ziel im eigenen Land, etwa `weit` Felder von der Burg */
function ziel(w: Welt, weit: number): [number, number] {
  const b = w.burgVon(0)!, von = w.i(b.tx, b.ty);
  for (let k = 0; k < w.n; k++) { const d = Math.hypot((k % w.b) - b.tx, ((k / w.b) | 0) - b.ty); if (Math.abs(d - weit) < 1 && strassenVerlauf(w, 0, von, k, false)) return [von, k]; }
  throw new Error('kein Ziel');
}

test('Eine Straße kostet Steine, wird gepflastert und halbiert die Laufzeit', () => {
  const w = neu(), [von, nach] = ziel(w, 8), l = strassenVerlauf(w, 0, von, nach, false)!, burg = w.burgVon(0)!;
  burg.aus[W.stein] = 30;
  const preis = strassenPreis(neueFelder(w, l).length), summe = (): number => l.reduce((s, k) => s + w.wege.feldkosten(k), 0), vor = summe();
  assert.equal(w.befehl(0, { a: 'strasse', von, nach, weg: false }), '');
  assert.equal(burg.aus[W.stein], 30 - preis);
  assert.ok(l.every((k) => w.strasse[k] === GEPLANT));
  assert.notEqual(w.befehl(0, { a: 'strasse', von, nach, weg: false }), '', 'nicht doppelt');
  lauf(w, 2500);
  assert.ok(l.every((k) => w.strasse[k] === GEPFLASTERT), 'alles gepflastert');
  assert.ok(summe() <= vor * 0.62, `${vor} -> ${summe()}`);
  assert.equal(w.befehl(0, { a: 'strasse', von, nach, weg: true }), '');
  assert.ok(l.every((k) => w.strasse[k] === 0));
});
test('Keine Straße ohne Steine, im fremden Land oder unter Häusern', () => {
  const w = neu(), [von, nach] = ziel(w, 8), burg = w.burgVon(0)!;
  burg.aus[W.stein] = 0;
  assert.match(w.befehl(0, { a: 'strasse', von, nach, weg: false }), /Kostet/);
  assert.ok(w.strasse.every((s) => s === 0));
  const frei = w.land.findIndex((l) => l === -1);
  assert.notEqual(w.befehl(0, { a: 'strasse', von, nach: frei, weg: false }), '');
  assert.notEqual(w.befehl(0, { a: 'strasse', von: -1, nach: 1e9, weg: false }), '');
  const g = baue(w, 'holzfaeller');
  for (let dx = 0; dx < def(g.typ).b; dx++) assert.equal(w.strasse[w.i(g.x + dx, g.y)], 0);
  assert.equal(strassenVerlauf(w, 0, von, w.i(g.x, g.y), false), null);
});
test('Im Kreis tauschen bringt nie Gewinn', () => {
  for (let a = 0; a < WZAHL; a++) for (let b = 0; b < WZAHL; b++) {
    const t = tausch(a, b), u = tausch(b, a);
    if (!KAUFBAR(b) || a === b) assert.equal(t, null);
    if (t && u) assert.ok((t.nimm / t.gib) * (u.nimm / u.gib) < 0.6, `${a} ${b}`);
  }
});
test('Hergestelltes verkaufen und Rohstoff kaufen ist kein Goldesel', () => {
  for (const [typ, d] of Object.entries(GEB) as [Typ, GebDef][]) {
    if (!d.ein || !d.aus || d.art === 'mine' || typ === 'teich') continue;
    for (const [aus, n] of Object.entries(d.aus) as [Ware, number][]) for (const [ein, m] of Object.entries(d.ein) as [Ware, number][]) {
      if (Object.keys(d.ein).length > 1) continue;
      const t = tausch(W[aus], W[ein]);
      if (t) assert.ok((n / m) * (t.nimm / t.gib) < 1, typ);
    }
  }
});
test('Der Händler bringt Waren weg und andere zurück, behält aber den Rest', () => {
  const w = neu(), g = baue(w, 'markt'), burg = w.burgVon(0)!, t = tausch(W.brett, W.kohle)!;
  burg.aus[W.brett] = 60; burg.aus[W.kohle] = 0;
  assert.equal(w.befehl(0, { a: 'handel', g: g.id, gib: W.brett, nimm: W.kohle, behalte: 30 }), '');
  lauf(w, 9000);
  const n = w.voelker[0]!.gehandelt ?? 0, s = w.zaehleWaren(0);
  assert.ok(n >= 2, 'Reisen: ' + n);
  assert.ok(s[W.kohle]! > 0 && s[W.kohle]! <= n * (t.nimm + 1), `Kohle ${s[W.kohle]} aus ${n} Reisen`);
  assert.ok(s[W.brett]! + g.ein[W.brett]! >= 30 - t.gib, 'behält: ' + s[W.brett]);
  assert.notEqual(w.befehl(0, { a: 'handel', g: g.id, gib: W.brett, nimm: W.schwert, behalte: 0 }), '');
});
test('Feindliche Soldaten rauben den Händler aus', () => {
  const w = neu(true), g = baue(w, 'markt'), burg = w.burgVon(0)!;
  burg.aus[W.brett] = 60;
  w.befehl(0, { a: 'handel', g: g.id, gib: W.brett, nimm: W.kohle, behalte: 0 });
  let u; for (let i = 0; i < 6000 && !u; i++) { w.schritt(); u = [...w.einheiten.values()].find((q) => q.tun?.a === 'handeln'); }
  assert.ok(u); w.ereignisse.length = 0;
  const feind = w.neueEinheit('schwert', 1, u.x, u.y, 0); assert.ok(feind);
  lauf(w, 0); for (let i = 0; i < 8; i++) w.schritt();
  assert.ok(w.ereignisse.some((e) => e.t === 'ueberfall' && e.v === 0 && e.n === 1));
  assert.equal(u.traegt, -1);
});
test('Straßen und Aufträge überstehen das Speichern, alte Stände laden weiter', () => {
  const w = neu(), [von, nach] = ziel(w, 8), g = baue(w, 'markt');
  w.burgVon(0)!.aus[W.stein] = 30; w.burgVon(0)!.aus[W.brett] = 60;
  w.befehl(0, { a: 'strasse', von, nach, weg: false }); w.befehl(0, { a: 'handel', g: g.id, gib: W.brett, nimm: W.kohle, behalte: 5 });
  lauf(w, 700);
  const text = speichere(w), z = lade(text);
  lauf(w, 1500); lauf(z, 1500);
  assert.equal(speichere(z), speichere(w), 'läuft gleich weiter');
  const alt = JSON.parse(text); delete alt.strasse; for (const q of alt.einheiten ?? []) if ((q[1] ?? q).tun?.a === 'pflastern') (q[1] ?? q).tun = null;
  const y = lade(JSON.stringify(alt)); lauf(y, 50); assert.equal(y.strasse.length, y.n);
});
test('Preise: Verkaufen drückt, Kaufen verteuert, mit der Zeit erholt es sich', () => {
  const w = neu(), g = baue(w, 'markt'); w.burgVon(0)!.aus[W.brett] = 90;
  w.befehl(0, { a: 'handel', g: g.id, gib: W.brett, nimm: W.kohle, behalte: 0 });
  for (let i = 0; i < 5000 && !(w.voelker[0]!.verkauft?.[W.brett]); i++) lauf(w, 1);
  assert.ok(w.voelker[0]!.verkauft![W.brett]! >= 7); assert.ok(kaufKurs(w, 0, W.kohle) >= 107);
  w.befehl(0, { a: 'handel', g: g.id, gib: -1, nimm: -1, behalte: 0 }); lauf(w, 3000);
  assert.equal(kaufKurs(w, 0, W.kohle), 100); assert.equal(w.voelker[0]!.verkauft![W.brett], 0);
});
test('Gesuchte Ware wechselt und bringt mehr, im Kreis bleibt es Verlust', () => {
  const w = neu(), a = gesucht(w); assert.equal(verkaufsKurs(w, 0, a.ware), 130);
  for (let b = 0; b < WZAHL; b++) { const t = tausch(a.ware, b, w, 0), u = tausch(b, a.ware, w, 0); if (t && u) assert.ok((t.nimm / t.gib) * (u.nimm / u.gib) < 0.8); }
  w.takt += a.rest; assert.notEqual(gesucht(w).ware, a.ware);
});
test('Geleitschutz begleitet den Händler und verhindert den Überfall', () => {
  const w = neu(true), g = baue(w, 'markt'), burg = w.burgVon(0)!; burg.aus[W.brett] = 60;
  w.befehl(0, { a: 'handel', g: g.id, gib: W.brett, nimm: W.kohle, behalte: 0 });
  assert.equal(w.befehl(0, { a: 'geleit', g: g.id, n: 3 }), ''); assert.notEqual(w.befehl(1, { a: 'geleit', g: g.id, n: 1 }), '');
  for (let i = 0; i < 3; i++) w.neueEinheit('schwert', 0, burg.tx, burg.ty + 2, 2);
  const haendler = () => w.einheiten.get(g.arbeiter), schutz = () => [...w.einheiten.values()].filter((u) => u.geleit === g.id);
  for (let i = 0; i < 6000 && !(haendler()?.tun?.a === 'handeln' && (haendler()!.tun as { s: number }).s === 1); i++) lauf(w, 1);
  const h = haendler()!; assert.equal(schutz().length, 3); assert.ok(schutz().every((u) => Math.hypot(u.x - h.x, u.y - h.y) < 6), 'alle nah dabei');
  for (let i = 0; i < 300 && (h.tun as { s: number }).s === 1; i++) lauf(w, 1); lauf(w, 40);
  w.ereignisse.length = 0; w.neueEinheit('schwert', 1, h.x, h.y, 0); for (let i = 0; i < 30; i++) w.schritt();
  assert.ok(!w.ereignisse.some((e) => e.t === 'ueberfall')); assert.ok(h.traegt >= 0);
  const u = schutz()[0]!; w.befehl(0, { a: 'halt', ids: [u.id] }); assert.equal(u.geleit, undefined);
  w.befehl(0, { a: 'abreissen', g: g.id }); lauf(w, 400); assert.equal(schutz().length, 0);
});
test('Straße zur Küste bleibt im eigenen Land', () => {
  const w = neu(), g = baue(w, 'markt'), k = kuestenStueck(w, g); assert.ok(k >= 0); w.burgVon(0)!.aus[W.stein] = 60;
  assert.equal(w.befehl(0, { a: 'strasse', von: w.i(g.tx, g.ty), nach: k, weg: false }), ''); assert.ok(w.strasse.every((s, q) => !s || w.land[q] === 0));
});
