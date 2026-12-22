// Der Feldzug: Jedes Kapitel lässt sich gewinnen, die Frist zählt, Speichern behält das Kapitel
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Welt } from '../src/sim/welt.ts';
import { W } from '../src/sim/daten.ts';
import { KAPITEL, aufgabenStand, kapitelEinstellung, kapitelVon } from '../src/sim/feldzug.ts';
import { lade, speichere } from '../src/sim/spielstand.ts';

/** Der Computer spielt für den Menschen, dazu handelt er und legt Straßen, wie es das Kapitel verlangt */
function spiele(nr: number, bis: number, stufe: number, wurf = 0): Welt {
  const w = Welt.neu(kapitelEinstellung(nr));
  for (let i = 0; i < wurf; i++) w.zufall.naechste();
  w.voelker[0]!.ki = { stufe, naechst: 20, angriff: 0, welle: 0, ziel: 0, merk: {} };
  while (w.takt < bis && w.sieger < 0 && !w.voelker[0]!.besiegt) {
    w.schritt(); w.ereignisse.length = 0;
    if (nr === 2 && w.takt % 600 === 0) {
      const b = w.burgVon(0)!, m = [...w.gebaeude.values()].find((g) => g.v === 0 && g.typ === 'markt');
      if (!m && w.takt > 1200) { let best = -1, bd = 1e9; for (let k = 0; k < w.n; k++) { const x = k % w.b, y = (k / w.b) | 0, d = Math.hypot(x - b.x, y - b.y); if (d < bd && !w.bauplatz('markt', 0, x, y)) { bd = d; best = k; } } if (best >= 0) w.befehl(0, { a: 'bauen', typ: 'markt', x: best % w.b, y: (best / w.b) | 0 }); }
      else if (m?.fertig) w.befehl(0, { a: 'handel', g: m.id, gib: W.stamm, nimm: W.kohle, behalte: 3 });
      for (const g of w.gebaeude.values()) if (g.v === 0 && g !== b) w.befehl(0, { a: 'strasse', von: w.i(b.tx, b.ty), nach: w.i(g.tx, g.ty), weg: false });
    }
  }
  if (process.env.ZEIG) console.log(nr + 1, KAPITEL[nr]!.titel, 'Sieger', w.sieger, 'Minute', (w.takt / 600).toFixed(1), aufgabenStand(w).map((t) => `${t.name} ${t.ist}/${t.soll}`).join(', '));
  return w;
}
for (let nr = 0; nr < KAPITEL.length; nr++) test(`Kapitel ${nr + 1} ist zu schaffen: ${KAPITEL[nr]!.titel}`, () => {
  // Der Rechner gewinnt nicht bei jedem Würfelverlauf. „Zu schaffen“ heißt: einer von drei Verläufen reicht
  assert.ok([0, 2, 4].some((wurf) => spiele(nr, 40000, 1, wurf).sieger === 0));
});

test('Wer die Frist verpasst, verliert', () => {
  const w = Welt.neu(kapitelEinstellung(1));
  while (w.takt < 10400 && !w.voelker[0]!.besiegt) { w.schritt(); w.ereignisse.length = 0; }
  assert.ok(w.voelker[0]!.besiegt); assert.equal(w.takt, KAPITEL[1]!.frist!.takt); assert.equal(w.sieger, -1);
});
test('Speichern behält das Kapitel, freie Partien kennen keins', () => {
  const w = Welt.neu(kapitelEinstellung(3)); for (let i = 0; i < 100; i++) w.schritt();
  assert.ok(w.ereignisse.some((e) => e.t === 'ruf')); w.ereignisse.length = 0;
  const z = lade(speichere(w)); assert.equal(kapitelVon(z)?.titel, 'Die Nacht des Eises');
  for (let i = 0; i < 200; i++) { w.schritt(); z.schritt(); }
  assert.equal(z.summe(), w.summe());
  assert.equal(kapitelVon(Welt.neu({ art: 'flusstal', saat: 1, voelker: [{ ki: null }, { ki: 0 }] })), undefined);
});
test('Alle Kapitel haben Text und eigene Ziele', () => {
  for (const k of KAPITEL) { assert.ok(k.vorher.length && k.nachher && k.auftrag); assert.ok(k.aufgaben.length || k.ziel === 'grenzmal'); }
});
