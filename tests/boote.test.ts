// Fischerboote: Bauplatz, Fang, Winterruhe, Abriss und Speichern
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Welt } from '../src/sim/welt.ts';
import { W } from '../src/sim/daten.ts';
import { FLACH } from '../src/sim/karte.ts';
import type { Einheit, Gebaeude } from '../src/sim/typen.ts';
import { lade, speichere } from '../src/sim/spielstand.ts';

function mitBoot(): { w: Welt; g: Gebaeude } {
  const w = Welt.neu({ art: 'seenland', saat: 2, ziel: 'endlos', voelker: [{ ki: null }] }), b = w.burgVon(0)!;
  let best = -1, bd = 1e9;
  for (let k = 0; k < w.n; k++) { const x = k % w.b, y = (k / w.b) | 0, d = Math.hypot(x - b.x, y - b.y); if (d < bd && w.bauplatz('bootshaus', 0, x, y) === '') { bd = d; best = k; } }
  assert.ok(best >= 0, 'Bootshaus passt hin');
  const g = w.stelleHin('bootshaus', 0, best % w.b, (best / w.b) | 0); g.fertig = true; g.eben = 1;
  return { w, g };
}
const faehrt = (u: Einheit | undefined): boolean => u?.tun?.a === 'rudern' && u.tun.s > 0 && u.tun.s < 4;
const bis = (w: Welt, wann: () => boolean, takte = 4000): boolean => { for (let i = 0; i < takte; i++) { if (wann()) return true; w.schritt(); w.ereignisse.length = 0; } return wann(); };

test('Das Bootshaus braucht Wasser in der Nähe', () => {
  const { w, g } = mitBoot(); let weit = 0;
  for (let k = 0; k < w.n; k++) if (w.bauplatz('bootshaus', 0, k % w.b, (k / w.b) | 0) === 'Zu weit vom Wasser') weit++;
  assert.ok(weit > 0); bis(w, () => g.steg !== undefined); assert.ok(w.boden[g.steg!]! > FLACH);
});
test('Der Fischer rudert hinaus und bringt Fisch, auf dem Wasser bleibt immer etwas Bestand', () => {
  const { w, g } = mitBoot(), da = (): Einheit | undefined => w.einheiten.get(g.arbeiter);
  const orte = w.fisch.reduce((s, n) => s + (n > 0 ? 1 : 0), 0);
  assert.ok(bis(w, () => faehrt(da()))); assert.ok(bis(w, () => w.boden[w.i(da()!.x, da()!.y)]! <= FLACH, 60));
  assert.ok(bis(w, () => w.voelker[0]!.erzeugt[W.fisch]! >= 12));
  assert.equal(w.fisch.reduce((s, n) => s + (n > 0 ? 1 : 0), 0), orte);
});
test('Bei Eis bleibt das Boot liegen, und niemand strandet beim Tauen', () => {
  const { w, g } = mitBoot(); bis(w, () => faehrt(w.einheiten.get(g.arbeiter)));
  w.voelker[0]!.gunst = 150; w.befehl(0, { a: 'wunder', id: 'frost' });
  bis(w, () => w.eis && w.einheiten.get(g.arbeiter)!.innen === g.id && g.meldung.startsWith('Winterruhe'), 1500);
  assert.match(g.meldung, /Winterruhe/);
  assert.ok(bis(w, () => !w.eis && faehrt(w.einheiten.get(g.arbeiter)), 8000));
});
test('Abriss während der Fahrt: Der Fischer steht wieder an Land', () => {
  const { w, g } = mitBoot(); bis(w, () => { const u = w.einheiten.get(g.arbeiter); return u?.tun?.a === 'rudern' && u.tun.s === 2; });
  const u = w.einheiten.get(g.arbeiter)!; assert.equal(w.befehl(0, { a: 'abreissen', g: g.id }), '');
  assert.ok(w.begehbar(w.i(u.x, u.y))); assert.equal(w.belegt.reduce((s, n, k) => s + (n && w.boden[k]! <= FLACH ? 1 : 0), 0), 0);
  for (let i = 0; i < 500; i++) w.schritt();
});
test('Speichern mitten in der Fahrt', () => {
  const { w, g } = mitBoot(); bis(w, () => faehrt(w.einheiten.get(g.arbeiter))); w.ereignisse.length = 0;
  const z = lade(speichere(w)); for (let i = 0; i < 600; i++) { w.schritt(); z.schritt(); } assert.equal(z.summe(), w.summe());
});
