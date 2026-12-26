// Reisebuch: Es merkt sich still jeden Ort, erfindet für alte Stände nichts und öffnet sich erst nach dem Weltreich
import assert from 'node:assert/strict'; import { test } from 'node:test'; import { readFileSync } from 'node:fs';
import { GEFAEHRTEN } from '../src/pixel/gefaehrten.ts'; import { INSELN } from '../src/pixel/reich.ts'; import { ANDENKEN } from '../src/pixel/kartentisch.ts';
import { ERSTE_INSEL, RUHIG, buchOffen, halte, halteort, offenes, ohneStern } from '../src/pixel/reisebuch.ts'; import { Spiel, lade, neuerStand } from '../src/pixel/regeln.ts';
const neu = (): Spiel => { const s = new Spiel(neuerStand(6)); s.ordne(); return s; };
const weiter = (s: Spiel, zeit: number, aufgabe = '', insel = ''): void => { s.z.zeit = zeit; s.z.wegfrei = true; if (s.z.insel) s.z.mal = 9; for (let i = 0; i < 40; i++) s.z.haeuser.push({ ...s.z.haeuser[0]!, id: 900 + i }); const a = s.neuanfang(0, 7, aufgabe, insel); assert.ok(!a, String(a)); };
test('Jeder Ort steht mit Zeit und Häusern im Buch, das Ansehen ändert nichts', () => {
  const s = neu(); assert.equal(halteort(s.z), ERSTE_INSEL); const vor = JSON.stringify(s.z); s.z.zeit = 100; assert.equal(halte(s.z)[ERSTE_INSEL]!.zeit, 100); s.z.zeit = 0; assert.equal(JSON.stringify(s.z), vor);
  s.z.haeuser.push({ ...s.z.haeuser[0] ?? { id: 1, typ: 'haus', x: 40, y: 40, st: 1 } } as never); s.z.siege = 1; const n = s.z.haeuser.length + 40; weiter(s, 1500, '', INSELN[0]!.id); assert.deepEqual(s.z.reise[ERSTE_INSEL], { zeit: 1500, haeuser: n, mal: 1, ende: 1 }); assert.equal(halteort(s.z), INSELN[0]!.id);
  const t = lade(s.speichere())!; assert.deepEqual(t.z.reise, s.z.reise);
});
test('Mehrere Anläufe auf der ersten Insel zählen zusammen, danach heißt sie ruhige Insel', () => {
  const s = neu(); s.z.reise = { [ERSTE_INSEL]: { zeit: 600, haeuser: 9, mal: 1 } }; s.z.zeit = 300; assert.equal(halteort(s.z), ERSTE_INSEL); const h = halte(s.z)[ERSTE_INSEL]!; assert.equal(h.zeit, 900); assert.equal(h.mal, 2); assert.equal(h.haeuser, Math.max(9, s.z.haeuser.length)); assert.equal(h.ende, undefined);
  s.z.reise[ERSTE_INSEL]!.ende = 1; assert.equal(halteort(s.z), RUHIG);
});
test('Ein alter Stand kennt die Orte, aber keine Zeiten, und Kaputtes fällt weg', () => {
  const s = neu(), z = JSON.parse(s.speichere()) as Record<string, unknown>; z.lauf = 4; z.reich = [INSELN[0]!.id]; z.insel = INSELN[1]!.id; delete z.reise; const a = lade(JSON.stringify(z))!; assert.equal(a.z.reise[ERSTE_INSEL]!.luecke, 1); assert.equal(a.z.reise[INSELN[0]!.id]!.luecke, 1); assert.equal(a.z.reise[INSELN[1]!.id], undefined);
  z.reise = { [ERSTE_INSEL]: null, heil: { zeit: 5, haeuser: 2, mal: 1 }, krumm: { zeit: 'x', haeuser: 2, mal: 1 } }; assert.deepEqual(Object.keys(lade(JSON.stringify(z))!.z.reise), ['heil']);
});
test('Das Buch öffnet sich erst nach dem Weltreich und nicht in einer Prüfung', () => {
  const s = neu(); assert.equal(buchOffen(s), false); s.z.weltreich = 1; assert.equal(buchOffen(s), true); const l = offenes(s); assert.deepEqual(l.map((q) => q.hin), ['tisch', 'pruef', 'sterne', 'natur', 'erfolge']); assert.ok(l.every((q) => q.hat < q.n)); assert.equal(ohneStern(s), INSELN[0]!.id); assert.equal(ANDENKEN.length, 12);
});
test('Zu jedem Gefährten gibt es eine Zeile, und kein Text hat einen Gedankenstrich', () => {
  const t = readFileSync(new URL('../src/pixel/reisebuchtafel.ts', import.meta.url), 'utf8'); for (const q of GEFAEHRTEN) assert.ok(t.includes(`  ${q.id}: (`), q.id); for (const f of ['reisebuch', 'reisebuchtafel', 'reisebild']) assert.ok(!/[–—]/.test(readFileSync(new URL(`../src/pixel/${f}.ts`, import.meta.url), 'utf8')), f);
});
