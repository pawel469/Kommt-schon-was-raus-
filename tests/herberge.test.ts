import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEF, TYPEN } from '../src/pixel/daten.ts';
import type { Typ } from '../src/pixel/daten.ts';
import { ANREISE, BLEIBT, GRUPPEN, HERBERGE_AB, bleiben, einladbar, gastTyp, ladeEin, mittag, unterwegs, verabschiede, wohnt } from '../src/pixel/herberge.ts';
import { INSELN } from '../src/pixel/reich.ts';
import { Spiel, lade, neuerStand } from '../src/pixel/regeln.ts';

/** Insel im Reich mit Markt, auf Wunsch gleich mit Herberge */
function auf(insel = 'ring', haus = true, reich = INSELN.map((q) => q.id).filter((id) => id !== insel && id !== 'herz')): Spiel {
  const z = neuerStand(5); z.insel = insel; z.reich = reich; z.lauf = 5; z.siege = 3; z.wegfrei = true; z.zeit = 500; const s = new Spiel(z); for (const w in z.w) z.w[w as 'holz'] = 1e9;
  for (const typ of ['haus', 'markt'] as Typ[]) { const o = s.besterPlatz(typ)!; z.haeuser.push({ id: ++z.nr, typ, x: o.x, y: o.y, st: 5 }); s.ordne(); } if (haus) { const o = s.besterPlatz('herberge')!; assert.equal(s.baue('herberge', o.x, o.y), null); } return s;
}
const mit = (id: string, insel = id === 'ring' ? 'herz' : 'ring'): Spiel => { const s = auf(insel); assert.equal(ladeEin(s, id), null); s.z.zeit += ANREISE; assert.equal(wohnt(s.z)!.id, id); return s; };
const menge = (m: object): number => Object.values(m).reduce<number>((a, b) => a + (b as number), 0);

test('Herberge: Erst ab der dritten Insel bekannt, nie auf dem Festland und nie am Anfang', () => {
  const s = new Spiel(neuerStand(1)); assert.equal(s.bekannt('herberge'), false); assert.equal(auf('wald', false, ['bluete']).bekannt('herberge'), false); assert.equal(auf('moor', false, ['bluete', 'wald']).offen('herberge'), true); assert.equal(HERBERGE_AB, 2);
  const t = auf(); assert.notEqual(t.baue('herberge', 1, 1), null); assert.equal(t.zahl('herberge'), 1); const h = t.z.haeuser.find((q) => q.typ === 'herberge')!; assert.equal(h.st, 1); assert.notEqual(t.werteAuf(h), null); assert.equal(t.z.meister.herberge, undefined);
});
test('Herberge: Jede Gruppe hat eine Gabe und eine Eigenheit, und jede Insel außer der letzten schickt eine', () => {
  assert.deepEqual(GRUPPEN.map((q) => q.id).sort(), ['heim', ...INSELN.map((q) => q.id).filter((id) => id !== 'herz')].sort());
  for (const q of GRUPPEN) {
    const gut = Object.values(q.typ ?? {}).some((k) => k > 1) || [...Object.values(q.preis ?? {}), q.ruhe ?? 1, q.fahrt ?? 1, q.auftrag ?? 1, q.mal ?? 1].some((k) => k < 1), schlecht = Object.values(q.typ ?? {}).some((k) => k < 1) || Object.values(q.preis ?? {}).some((k) => k > 1) || (q.alles ?? 1) < 1 || !!q.mittag;
    assert.ok(gut && schlecht, q.id); for (const t in q.typ) assert.ok(TYPEN.includes(t as Typ) && DEF[t as Typ].raus, t);
  }
});
test('Herberge: Einladen, anreisen, bleiben, verabschieden', () => {
  const ohne = auf('ring', false); assert.notEqual(ladeEin(ohne, 'moor'), null); const s = auf(), z = s.z; assert.ok(!einladbar(z).some((q) => q.id === 'ring')); assert.notEqual(ladeEin(s, 'ring'), null); assert.notEqual(ladeEin(s, 'quatsch'), null); assert.notEqual(verabschiede(s), null);
  assert.equal(ladeEin(s, 'moor'), null); assert.ok(unterwegs(z)); assert.equal(wohnt(z), undefined); const neu = menge(s.preis('hof')); assert.equal(ladeEin(s, 'nord'), null); assert.equal(ladeEin(s, 'moor'), null); // unterwegs darf man es sich anders überlegen
  z.zeit += ANREISE; assert.ok(Math.abs(menge(s.preis('hof')) / neu - 0.5) < 0.05); assert.notEqual(ladeEin(s, 'nord'), null); assert.notEqual(verabschiede(s), null); assert.notEqual(s.reisseAb(z.haeuser.find((h) => h.typ === 'herberge')!), null);
  z.zeit += BLEIBT; assert.equal(bleiben(z), 0); assert.equal(verabschiede(s), null); assert.equal(menge(s.preis('hof')), neu); assert.equal(s.reisseAb(z.haeuser.find((h) => h.typ === 'herberge')!), null); assert.equal(s.zahl('herberge'), 0);
});
test('Herberge: Was die Gäste ändern', () => {
  const o = auf(), haus = (s: Spiel) => s.z.haeuser[0]!, rund = (a: number, b: number): void => assert.ok(Math.abs(a - b) <= 3 + b * 0.01, `${a} statt ${b}`), nah = (a: number, b: number): void => assert.ok(Math.abs(a - b) < 1e-9 * b, `${a} statt ${b}`);
  rund(menge(mit('nord').stufenPreis(haus(o))), 0.75 * menge(o.stufenPreis(haus(o)))); rund(menge(mit('nord').preis('hof')), 2 * menge(o.preis('hof'))); rund(menge(mit('moor').stufenPreis(haus(o))), 1.4 * menge(o.stufenPreis(haus(o))));
  rund(menge(mit('heim').ideenPreis('axt')), 0.5 * menge(o.ideenPreis('axt'))); nah(mit('heim').global(), 0.9 * o.global()); rund(menge(mit('wald').landPreis(31)), 0.5 * menge(o.landPreis(31))); rund(menge(mit('stein').malPreis()!), 0.75 * menge(o.malPreis()!));
  for (const q of GRUPPEN) for (const t in q.typ) assert.equal(gastTyp(mit(q.id).z, t as Typ), q.typ[t as Typ]); assert.equal(mit('duenen').typKraft('markt'), 2 * o.typKraft('markt')); const h = auf('herz'); nah(mit('ring').reiseDauer(0), h.reiseDauer(0) * 2 / 3);
  const g = mit('grotte'), a = g.z.haeuser, p = g.besterPlatz('steinkreis')!; a.push({ id: ++g.z.nr, typ: 'steinkreis', x: p.x, y: p.y, st: 1 }); g.rufeSegen(); assert.equal(g.z.segenAb - g.z.zeit, 105);
});
test('Herberge: Bauen und gleich wieder abreißen bringt auch mit allen Nachlässen nichts ein', () => {
  const s = mit('moor'), z = s.z; z.erbe.preis = 5; z.forsch.push('bautrupp'); const vor = { ...z.w }, o = s.besterPlatz('markt')!; assert.ok(menge(s.preis('markt')) < 0.3 * menge(auf().preis('markt'))); assert.equal(s.baue('markt', o.x, o.y), null); const h = z.haeuser.at(-1)!; assert.equal(h.typ, 'markt'); assert.equal(s.reisseAb(h), null); for (const w in DEF.markt.kosten) assert.ok(z.w[w as 'holz'] <= vor[w as 'holz'] + 1, w);
});
test('Herberge: Mit Gästen günstig bauen und nach dem Abschied abreißen bringt nichts ein', () => {
  for (const dann of ['', 'nord']) { const s = mit('moor'), z = s.z, vor = { ...z.w }; z.forsch.push('bautrupp'); const l = [0, 1, 2].map(() => { const o = s.besterPlatz('markt')!; assert.equal(s.baue('markt', o.x, o.y), null); return z.haeuser.at(-1)!; });
    z.zeit += BLEIBT; assert.equal(verabschiede(s), null); if (dann) { assert.equal(ladeEin(s, dann), null); z.zeit += ANREISE; } const t = lade(s.speichere())!; for (const h of l) assert.equal(t.reisseAb(t.z.haeuser.find((q) => q.id === h.id)!), null); for (const w in DEF.markt.kosten) assert.ok(t.z.w[w as 'holz'] <= vor[w as 'holz'] + 1, `${dann} ${w}: ${vor[w as 'holz']} wird ${t.z.w[w as 'holz']}`); }
});
test('Herberge: Mittag ist jede vierte Minute, nur bei den Steinmetzen', () => {
  const s = mit('stein'), z = s.z, k = s.global(), ab = z.zeit; assert.equal(mittag(z), false); z.zeit = ab + 185; assert.equal(mittag(z), true); assert.ok(s.global() < k * 0.6); z.zeit = ab + 241; assert.equal(mittag(z), false); const t = mit('moor'); t.z.zeit += 185; assert.equal(mittag(t.z), false);
});
test('Herberge: Neue Insel, neue Gäste. Alte und beschädigte Spielstände laden', () => {
  const s = mit('moor'), text = JSON.stringify(s.z); assert.deepEqual(lade(text)!.z.quartier, s.z.quartier);
  for (const q of [undefined, null, 7, 'x', [], {}, { wer: 'moor' }, { wer: 'ring', ab: 0 }, { wer: 'quatsch', ab: 1 }, { wer: 5, ab: 1 }, { wer: 'moor', ab: null }]) { const z = JSON.parse(text); z.quartier = q; const t = lade(JSON.stringify(z))!; assert.ok(t); assert.equal(wohnt(t.z)?.id === 'ring', false); assert.ok(Number.isFinite(t.global()) && Number.isFinite(t.z.quartier.ab)); }
  const z = JSON.parse(text); z.haeuser = z.haeuser.filter((h: { typ: string }) => h.typ !== 'herberge'); assert.equal(lade(JSON.stringify(z))!.z.quartier.wer, ''); const f = JSON.parse(text); f.quartier.ab = 1e12; assert.ok(unterwegs(lade(JSON.stringify(f))!.z)); assert.ok(lade(JSON.stringify(f))!.z.quartier.ab <= f.zeit + ANREISE);
  s.z.ruhm = 1e12; assert.equal(s.neuanfang(0, 9, '', 'nord'), null); assert.equal(s.z.quartier.wer, ''); assert.equal(s.zahl('herberge'), 0);
});
