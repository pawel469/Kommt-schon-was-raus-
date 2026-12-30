// Meldungen und Marthes Zwischenrufe: in jeder Sprache vollständig, ohne rohe Zahlen und nur dort, wo sie zum Stand passen
import { test } from 'node:test'; import assert from 'node:assert/strict';
import { erzaehle } from '../src/pixel/chronikworte.ts'; import { GEGNER } from '../src/pixel/gegner.ts'; import { REISEN } from '../src/pixel/hafen.ts'; import { RUFE, ruf } from '../src/pixel/lehre.ts';
import { Spiel, kurz, neuerStand, siegsatz, wirkung } from '../src/pixel/regeln.ts'; import { FAELLE } from '../src/pixel/reich.ts'; import type { Folge } from '../src/pixel/reich.ts'; import { fehlt, sage, stelleSprache } from '../src/pixel/sprache.ts';

test('zusammengesetzte Meldungen haben in jeder Sprache eine Übersetzung', () => {
  const z = neuerStand(1), t = new Set<string>(), f = (e?: Folge): void => { if (e) t.add(e.sagt + wirkung(e)); };
  for (const g of GEGNER) t.add(siegsatz(g)); for (const q of FAELLE) for (const w of [q.a, q.b]) { f(w); f(w.pech); f(w.bei?.dann); }
  for (let i = 0; i < 80; i++) { t.add(erzaehle(z, 'dorf', 'Ein Dorf schließt sich an: alles 10 % schneller')); for (const r of REISEN) t.add(erzaehle(z, 'heimkehr', `Schiff zurück von: ${r.name}. 13 Perlen`)); }
  t.add('Der Drache: 7 Häuser sind beschädigt. Rechtzeitig geholfen: 5 von 5. +75 Grenzsteine zum Trost. Dagegen hilft nur mehr Schutz: Himmelsarmbrust'); t.add('+60 %, neue ab Stufe 3'); t.add('Rang 6: +60 % Leute, neue ab Stufe 3');
  for (const l of ['en', 'es', 'fr'] as const) { stelleSprache(l); for (const q of t) { sage(q); assert.deepEqual([...fehlt], [], `${l}: ${q}`); } } stelleSprache('de'); assert.equal(sage('Weg. +1 Grenzsteine'), 'Weg. +1 Grenzstein');
});
test('was Marthe erst spät sagen kann, passt dann noch', () => {
  const s = new Spiel(neuerStand(1)), z = s.z; z.lauf = 12; z.mal = 3; z.siege = 9; z.erfolge = ['axt']; z.zaehl = { verloren: 2, fahrt: 5, auftrag: 9, unheil: 3 }; z.wesen = GEGNER.slice(0, 6).map((g) => g.id); z.reich = ['bluete', 'wald', 'ring']; z.kampf = null; z.siegelJe = 40; z.besiegt = { brand: 2 }; z.hirsch = { x: 45, y: 50 } as never; s.satt = true;
  for (const insel of ['', 'ring']) { z.insel = insel; z.gelernt = []; const da: string[] = []; for (let r = ruf(s); r; r = ruf(s)) { da.push(r.id); z.gelernt.push(r.id); } for (const id of ['gegner', 'verloren', 'gesell', 'erbe', 'erfolg', 'winter', 'unheil', 'reich', 'hafen', 'kontor', 'schutz', 'hirsch', 'satt', 'voll']) assert.ok(!da.includes(id) && RUFE.some((q) => q.id === id), `${insel} ${id}`); }
});
test('kurze Zahlen springen an den Grenzen sauber um', () => {
  assert.deepEqual([3.97, 9.97, 0.02, 3.5, 9999, 10000, 999499, 999999, 1e6, 999999999, 1.234e12].map(kurz), ['4', '10', '0', '3,5', '9999', '10,0 Tsd.', '999 Tsd.', '1,00 Mio.', '1,00 Mio.', '1,00 Mrd.', '1,23 Bio.']);
});
