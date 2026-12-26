// Spieltempo der Mitte: Zwischenziel Steinbruch, Weggabelungen, Preise der Wahrzeichen und ruhige Meldungen
import assert from 'node:assert/strict'; import test from 'node:test'; import { anfang } from './pixel-anfang.ts';
import { ERBE, FORSCHUNG, WAREN, ZIELE } from '../src/pixel/daten.ts'; import { ETAPPEN, LEHREN, LEHRZIELE } from '../src/pixel/lehre.ts'; import { Spiel, lade, neuerStand } from '../src/pixel/regeln.ts'; import { nurNotiz, sagtWachsen } from '../src/pixel/ruhe.ts';
const mit = (...forsch: string[]): Spiel => { const s = new Spiel(neuerStand(3)); s.z.lauf = 2; s.z.forsch.push(...forsch); return s; };

test('zwischen Backhaus und Sägewerk steht der zweite Steinbruch, und zu jedem Ziel der Lehrzeit gehört eine Lehre', () => {
  assert.deepEqual(ZIELE[9]!.wenn, { a: 'bau', t: 'steinbruch', n: 2 }); assert.equal(LEHREN.length, LEHRZIELE); assert.match(LEHREN[9]!, /Steinbruch/); assert.match(LEHREN[15]!, /runden Stufen/);
  const s = new Spiel(neuerStand(1)); s.z.ziel = 8; assert.ok(s.offeneZiele().includes(9)); assert.equal(s.preis('steinbruch').stein, undefined); // hilft gegen Steinmangel und kostet selbst keinen
});
test('ein alter Stand mitten in der Lehrzeit lädt und läuft weiter', () => {
  for (const ziel of [8, 9, 10, 12, 15, 16]) { const z = neuerStand(4); z.ziel = ziel; z.vor = [ziel + 1]; const s = lade(JSON.stringify(z))!; assert.ok(s); for (let i = 0; i < 30; i++) s.sekunde(); assert.ok(s.z.ziel >= ziel); assert.equal(s.offeneZiele().length, 3); }
});
test('Etappen sind freiwillig: Sie zahlen nichts, bleiben abgehakt, und ein alter Stand kennt sie noch nicht', () => {
  for (const n in ETAPPEN) assert.ok(+n < LEHRZIELE && ETAPPEN[n]!.length, n); const s = new Spiel(neuerStand(1)), rufe: string[] = []; s.ereignis = (a) => rufe.push(a); s.z.ziel = 8; s.z.w.korn = 130; const w = { ...s.z.w }; s.schritt(0.1);
  assert.deepEqual(s.z.etappen, ['8.0', '8.2']); assert.equal(rufe.filter((a) => a === 'etappe').length, 1); assert.deepEqual(s.z.w, w); assert.equal(s.z.ziel, 8); s.z.w.korn = 0; s.schritt(0.1); assert.equal(lade(s.speichere())!.z.etappen.length, 2);
  const alt = JSON.parse(s.speichere()); delete alt.etappen; const q = lade(JSON.stringify(alt))!; assert.deepEqual(q.z.etappen, []); q.schritt(0.1); assert.deepEqual(q.z.etappen, []); const l = new Spiel(neuerStand(1)); l.z.insel = 'moor'; l.z.ziel = 8; l.z.w.korn = 130; l.schritt(0.1); assert.deepEqual(l.z.etappen, []);
});
test('der Anfang bleibt langsam, aber zwischen Ziel 8 und 10 geht es stetig voran', () => {
  for (const saat of [1, 3]) { const a = anfang(saat, 13).ziele; assert.ok(a[4]! >= 150 && a[4]! <= 200, `Ziel 5 nach ${a[4]} s`); assert.ok(a[9]! >= 420 && a[9]! <= 720, `Ziel 10 nach ${a[9]} s`); }
});
test('an jeder Weggabelung haben beide Seiten einen eigenen Sinn', () => {
  const g = mit('boeden'), m = mit('meisterbrief'); assert.ok(g.typKraft('weberei') > m.typKraft('weberei') && g.typKraft('schaeferei') > m.typKraft('schaeferei')); assert.ok(m.typKraft('schmelze') > g.typKraft('schmelze'));
  const f = mit('familien'), l = mit('feldmesser'); assert.ok(f.global() > l.global()); assert.ok(l.landPreis(41).holz! < f.landPreis(41).holz!);
  for (const n of [1, 2, 3, 4]) assert.equal(FORSCHUNG.filter((q) => q.gabel === n).length, 2);
});
test('Gute Pläne und Ruhige Hand halten, was ihr Text verspricht', () => {
  const s = mit(), h = { id: 1, typ: 'holzfaeller' as const, x: 46, y: 50, st: 30 }; for (const w of WAREN) s.z.w[w] = 1e9; const p = s.preis('markt').stein!, st = s.stufenPreis(h).holz!; s.z.erbe.preis = 1; s.z.erbe.stufe = 1;
  assert.ok(Math.abs(s.preis('markt').stein! / p - 0.9) < 0.02); assert.ok(Math.abs(s.stufenPreis(h).holz! / st - 0.92) < 0.02); assert.match(ERBE.find((q) => q.id === 'preis')!.text, /10 %/); assert.match(ERBE.find((q) => q.id === 'stufe')!.text, /8 %/);
});
test('Alltag steht nur in der Chronik, Wichtiges springt weiter auf', () => {
  const s = new Spiel(neuerStand(2)); assert.ok(nurNotiz(s, 'heimkehr') && nurNotiz(s, 'trophaee')); assert.ok(!nurNotiz(s, 'truhe') && !nurNotiz(s, 'huerde')); assert.ok(sagtWachsen(s));
  s.z.lauf = 2; for (const a of ['truhe', 'huerde', 'dorf', 'tau']) assert.ok(nurNotiz(s, a), a); for (const a of ['unheil', 'gegner', 'rabea', 'ausfall', 'belagerung', 'stern', 'erfolg', 'fund', 'hirsch', 'sieg']) assert.ok(!nurNotiz(s, a), a); assert.ok(!sagtWachsen(s));
});

test('Ideen, die eine Regel ändern: Licht, Dächer, Festtag, Siedler, Räuber und Gräben', () => {
  const s = mit(), z = s.z, k = (id: string): number => { const vor = s.global(); z.forsch.push(id); const q = s.global() / vor; z.forsch.pop(); return q; }; z.insel = 'moor'; z.zeit = 10; assert.ok(Math.abs(k('fenster') - 1) < 1e-9); z.zeit = 230; assert.ok(Math.abs(k('fenster') - 2.5) < 1e-9);
  z.haeuser = Array.from({ length: 25 }, (_, i) => ({ id: i + 1, typ: 'haus' as const, x: 0, y: 0, st: 1 })); assert.ok(Math.abs(k('daecher') - 1.6) < 1e-9); z.haeuser = [];
  z.forsch = ['jahrmarkt']; z.schub = []; for (let i = 0; i < 3; i++) { z.auftraege = [{ wer: 'x', will: {}, lohn: {}, siegel: 1 }]; assert.equal(s.erfuelle(0), null); z.zeit += 5; } assert.equal(z.schub.length, 1); assert.equal(s.schub('alles'), 1.5);
  z.forsch = []; z.land = [40, 41, 42]; const n = s.leute(); z.forsch = ['feldmesser']; assert.equal(s.leute(), n + 6); s.karte.fund[31] = 3; assert.ok(s.landPreis(31).staerke); z.forsch = ['speere']; assert.equal(s.landPreis(31).staerke, undefined);
  z.unheil = { id: 'brand', stufe: 1, ab: 0, bis: 1e9, kraft: 1, hilf: 0, ziele: [] }; const d = s.schaden(); z.forsch = ['graben']; assert.ok(Math.abs(s.schaden() / d - 0.25) < 1e-9);
});
test('Ideen kosten auf reicheren Inseln mehr, daheim und in Prüfungen nicht', () => {
  const s = mit(), p = s.ideenPreis('axt').holz!; assert.equal(p, 240); s.z.insel = 'bluete'; assert.equal(s.ideenPreis('axt').holz, 240); let vor = 0; for (const i of ['wald', 'moor', 'duenen', 'nord', 'stein', 'feuer', 'grotte', 'herz', 'fest']) { s.z.insel = i; const q = s.ideenPreis('axt').holz!; assert.ok(q > vor, i); vor = q; }
});
test('Umzug: das beste Haus behält die halbe Stufe, ein alter Stand mit Gelerntem lädt unverändert', () => {
  const s = new Spiel(neuerStand(5)); s.z.haeuser = [{ id: 1, typ: 'holzfaeller', x: 46, y: 50, st: 31 }]; s.z.ruhm = 1e9; assert.equal(s.neuanfang(0, 6), null); s.z.erbe.haus = 2; s.brichAuf(); assert.deepEqual(s.z.haeuser.map((h) => h.st), [15, 1]);
  const a = neuerStand(3), ids = FORSCHUNG.map((f) => f.id), erbe = { gabel: 1, krone: 1, haus: 3, trost: 4, segen: 16 }; a.forsch = ids; a.erbe = { ...erbe }; a.steine = 7; const q = lade(JSON.stringify(a))!; assert.deepEqual(q.z.forsch, ids); assert.deepEqual(q.z.erbe, erbe); assert.equal(q.z.steine, 7);
});
