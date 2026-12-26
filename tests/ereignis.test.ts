// Begebenheiten, die wiederkehren, Umstände, Kundschaft, Dorfsätze und Chronik
import { test } from 'node:test'; import assert from 'node:assert/strict';
import { erzaehle } from '../src/pixel/chronikworte.ts'; import { DEF, WAREN } from '../src/pixel/daten.ts'; import { satz } from '../src/pixel/dorfworte.ts';
import { WIEDER_AB, ausgang, besteller, merkeKunde, merkeWahl, naechsterFall, passt, uhr } from '../src/pixel/fallwahl.ts'; import { ERINNERUNG, INSELWORTE, MEHR_BERUF } from '../src/pixel/inselworte.ts';
import { GRUND, INSELKUNDEN, NOCHMAL } from '../src/pixel/kundschaft.ts'; import { Spiel, lade, neuerStand } from '../src/pixel/regeln.ts'; import { FAELLE, INSELN, KUNDEN } from '../src/pixel/reich.ts'; import type { Fall, Wahl } from '../src/pixel/reich.ts';

const spiel = (insel = ''): Spiel => { const s = new Spiel(neuerStand(5)); s.z.insel = insel; return s; }, fall = (id: string): Fall => FAELLE.find((f) => f.id === id)!;
const ORTE = ['heim', 'fest', ...INSELN.map((i) => i.id)];

test('jede Insel hat eigene Begebenheiten, Kunden und Sätze, und jede Folge greift etwas Vorhandenes auf', () => {
  for (const o of ORTE) { assert.ok(FAELLE.filter((f) => f.nur === o).length >= 3, o); assert.ok(INSELWORTE[o]!.length >= 4, o); if (o !== 'heim') assert.ok(INSELKUNDEN[o]!.length >= 3, o); }
  for (const f of FAELLE) { if (f.nur) assert.ok(ORTE.includes(f.nur), f.id); if (f.fern) assert.ok(ORTE.includes(f.fern), f.id); if (f.nach) assert.ok(fall(f.nach.split(':')[0]!), f.id); if (f.braucht) assert.ok(DEF[f.braucht], f.id); }
  for (const k in ERINNERUNG) assert.ok(FAELLE.some((f) => f.nach === k || f.nach === k.split(':')[0]), k); for (const w of WAREN) if (w !== 'staerke') assert.ok(GRUND[w]!.length >= 3, w);
});
test('kein Text ist zu lang oder hat Gedankenstriche', () => {
  const l = [...FAELLE.flatMap((f) => [f.text, ...[f.a, f.b].flatMap((w) => [w.knopf, w.sagt, w.pech?.sagt ?? '', w.bei?.dann.sagt ?? ''])]), ...Object.values(GRUND).flat(), ...NOCHMAL, ...Object.values(INSELWORTE).flat(), ...Object.values(MEHR_BERUF).flat(), ...Object.values(ERINNERUNG).flat()];
  for (const t of l) assert.ok(!/[–—]/.test(t) && t.length < 125, t); for (const t of [...Object.values(INSELWORTE), ...Object.values(MEHR_BERUF), ...Object.values(ERINNERUNG)].flat()) assert.ok(t.length < 60, t); for (const f of FAELLE) for (const w of [f.a, f.b]) assert.ok(w.knopf.length <= 24, w.knopf);
});
// Ein Schub für ein Haus zählt nach dessen Anteil am Ertrag, auf drei Reisen gemessen: Holz im Riesenwald und Märkte viel, der Rest fast nichts
test('keine Antwort ist ohne Grund die klar bessere', () => {
  const f = (e?: Partial<Wahl>): number => (e ? (e.gib ?? 0) + (e.schub ? (e.schub[1] - 1) * e.schub[2] * (e.schub[0] === 'alles' ? 1 : e.schub[0] === 'holzfaeller' ? 0.8 : e.schub[0] === 'markt' ? 0.5 : 0.03) : 0) + ((e.siegel ?? 0) + (e.perlen ?? 0)) * 25 + (e.leute ?? 0) * 15 : 0);
  const n = (w: Wahl, u: boolean): number => (u && w.bei ? f(w.bei.dann) : (w.glueck ?? 1) * f(w) + (1 - (w.glueck ?? 1)) * f(w.pech)) - (w.nimm?.[1] ?? 0) * 0.1; let aBesser = 0;
  for (const q of FAELLE) { const a = n(q.a, false), b = n(q.b, false), kippt = a > b !== n(q.a, true) > n(q.b, true); if (a > b) aBesser++; assert.ok(kippt || Math.abs(a - b) <= 65, `${q.id} ${a.toFixed(0)} ${b.toFixed(0)}`); } assert.ok(aBesser > FAELLE.length * 0.35 && aBesser < FAELLE.length * 0.65, String(aBesser));
});
test('wem man half, der taucht später genau einmal wieder auf', () => {
  const s = spiel(), z = s.z, h = fall('haendler'), q = fall('quietschen'); assert.ok(!passt(s, h)); merkeWahl(z, fall('karren'), false); assert.ok(!passt(s, h)); z.zeit += WIEDER_AB + 1; assert.ok(passt(s, h)); assert.ok(!passt(s, q));
  merkeWahl(z, fall('karren'), true); assert.ok(!('karren:a' in z.erinnert)); z.zeit += WIEDER_AB + 1; assert.ok(passt(s, q) && !passt(s, h));
  let kam = 0; for (let i = 0; i < 400; i++) if (naechsterFall(s)?.id === 'quietschen') kam++; assert.equal(kam, 1); assert.ok(!('karren:b' in z.erinnert));
});
test('Besuch von einer Insel kommt nicht auf dieser Insel und überlebt die Überfahrt', () => {
  const s = spiel('bluete'); merkeWahl(s.z, fall('lamm'), false); s.z.zeit += WIEDER_AB + 1; assert.ok(!passt(s, fall('schafbesuch'))); const a = spiel('wald'); a.z.erinnert = s.z.erinnert; a.z.dauer = uhr(s.z); assert.ok(passt(a, fall('schafbesuch')));
});
test('bevor sich etwas wiederholt, kommt alles andere dran, danach das älteste zuerst', () => {
  const s = spiel(), alle = FAELLE.filter((f) => passt(s, f)).length, l = Array.from({ length: alle }, () => naechsterFall(s)!.id); assert.equal(new Set(l).size, alle); for (let i = 0; i < 50; i++) { const vor = [...s.z.faelle], n = naechsterFall(s)!.id; assert.ok(vor.indexOf(n) < 5, n); }
});
test('Umstände ändern den Ausgang', () => {
  const s = spiel(), b = fall('baeren').b; assert.equal(ausgang(s, b), b); s.z.haeuser.push({ typ: 'kaserne', stufe: 1 } as never); const t = ausgang(s, b); assert.ok(t === b || t === b.bei!.dann);
  const r = fall('leine').a; Object.defineProperty(s, 'regen', { value: () => true, configurable: true }); assert.equal(ausgang(s, r), r.bei!.dann); Object.defineProperty(s, 'regen', { value: () => false }); assert.equal(ausgang(s, r), r);
});
test('Kunden hängen nicht doppelt aus, und wen man oft beliefert, der erinnert sich', () => {
  const s = spiel('moor'), z = s.z; for (let i = 0; i < 60; i++) { z.auftraege = []; for (let k = 0; k < 5; k++) { const b = besteller(z, 'holz'); assert.ok(b.grund); z.auftraege.push({ ...b, will: { holz: 1 }, lohn: { stein: 1 }, siegel: 1 }); } assert.equal(new Set(z.auftraege.map((a) => a.wer)).size, 5); }
  for (const k of [...KUNDEN, ...INSELKUNDEN.moor!]) { merkeKunde(z, k); merkeKunde(z, k); } z.auftraege = []; assert.ok(Array.from({ length: 80 }, () => besteller(z, 'holz').grund!).some((g) => NOCHMAL.includes(g)));
});
test('alte Stände bekommen das Gedächtnis, kaputte werden heil', () => {
  const z = JSON.parse(JSON.stringify(neuerStand(3))); delete z.erinnert; assert.deepEqual(lade(JSON.stringify(z))!.z.erinnert, {}); z.erinnert = { 'karren:a': 'x', 'katze:b': 40 }; z.auftraege = [{ wer: 'Die Müllerin', will: { holz: 5 }, lohn: { stein: 5 }, siegel: 1, grund: 7 }]; const s = lade(JSON.stringify(z))!; assert.deepEqual(s.z.erinnert, { 'katze:b': 40 }); assert.equal(s.z.auftraege[0]!.grund, undefined);
});
test('im Dorf hört man lange nichts doppelt, und man erinnert sich', () => {
  const s = spiel('nord'), q = { art: 'mann', typ: 'fischer', std: 'mittag', nass: false, winter: false, wache: false, wohin: '' } as const; const l = Array.from({ length: 14 }, () => satz(q, s)); assert.equal(new Set(l).size, 14); s.z.erinnert['karren:a'] = 1; assert.ok(Array.from({ length: 60 }, () => satz(q, s)).includes(ERINNERUNG['karren:a']![0]!));
});
test('die Chronik erzählt dasselbe mit anderen Worten', () => {
  const s = spiel(), n = new Set<string>(); for (let i = 0; i < 8; i++) { s.notiere('Etwas anderes ' + i); const t = erzaehle(s.z, 'truhe', 'Schatztruhe gefunden!'); assert.ok(!n.has(t), t); n.add(t); s.notiere(t); } const oben = s.z.chronik[0]![1]; assert.equal(erzaehle(s.z, 'truhe', 'Schatztruhe gefunden!'), oben);
  assert.match(erzaehle(s.z, 'dorf', 'Ein Dorf schließt sich an: alles 10 % schneller'), /10 % schneller$/); assert.match(erzaehle(s.z, 'heimkehr', 'Schiff zurück von: Muschelbucht. 3 Perlen'), /^Schiff zurück von: Muschelbucht\. 3 Perlen\. /); assert.equal(erzaehle(s.z, 'gast', 'Hallo'), 'Hallo');
});
