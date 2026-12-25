import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ANDENKEN, ANDENKEN_PLUS, KAERTCHEN, PLAETZE, WUENSCHE, ausbeute, fahreLos, fahrtZiel, fehlendeKarten, heileTisch, kaertchen, mut, neuerTisch, passtNicht, tischKraft, tischOffen, zielVon } from '../src/pixel/kartentisch.ts';
import { kehreZurueck, naechsterRang, regelt, traegerWeit, verbot } from '../src/pixel/pruefungen.ts';
import { inselVon } from '../src/pixel/reich.ts';
import { reiterDa } from '../src/pixel/reiter.ts';
import { Spiel, lade, neuerStand } from '../src/pixel/regeln.ts';

const daheim = (weltreich = 1): Spiel => { const s = new Spiel(neuerStand(5)); s.z.weltreich = weltreich; s.z.lauf = 12; s.z.wegfrei = true; return s; };
const alles = (s: Spiel): Spiel => { s.z.tisch.karten = KAERTCHEN.map((k) => k.id); return s; };
const fahrt = (...m: string[]): Spiel => { const s = alles(daheim()); assert.equal(fahreLos(s, m), null); return s; };

test('Kartentisch: Jedes Kärtchen hat Platz, Vorteil und Nachteil, jede Landschaft gibt es, jeder Bewohner hat einen Wunsch', () => {
  assert.equal(new Set(KAERTCHEN.map((k) => k.id)).size, KAERTCHEN.length); assert.equal(PLAETZE.length, 4);
  for (const k of KAERTCHEN) { assert.ok(k.plus && k.minus && k.mut >= 0, k.id); if (k.platz === 0 && k.id !== 'heim') assert.ok(inselVon(k.id), k.id); if (k.von) assert.ok(inselVon(k.von), k.id); }
  assert.deepEqual(Object.keys(WUENSCHE).sort(), KAERTCHEN.filter((k) => k.platz === 2).map((k) => k.id).sort()); for (const w of Object.values(WUENSCHE)) assert.ok(w.mehr > w.n);
});
test('Kartentisch: Zwölf Andenken, alle mit zwei Kärtchen von verschiedenen Plätzen, die zusammenpassen', () => {
  assert.equal(ANDENKEN.length, 12); assert.equal(new Set(ANDENKEN.map((a) => a.mit.join())).size, 12);
  for (const a of ANDENKEN) { const [p, q] = a.mit.map((id) => kaertchen(id)!.platz); assert.notEqual(p, q, a.id); assert.equal(passtNicht(a.mit), null, a.id); assert.ok(a.x > 5 && a.x < 95 && a.y > 5 && a.y < 90, a.id); }
});
test('Kartentisch: Erst nach dem Weltreich, und nicht mitten in einer Fahrt', () => {
  const s = daheim(0); assert.equal(tischOffen(s), false); assert.ok(fahreLos(s, s.z.tisch.liegt)); assert.ok(!s.z.pruef);
  s.z.weltreich = 1; assert.equal(tischOffen(s), true); assert.equal(fahreLos(s, s.z.tisch.liegt), null); assert.equal(tischOffen(s), false); assert.ok(fahreLos(s, ['heim', 'still', 'familie', 'fund']));
});
test('Kartentisch: Nur gefundene Kärtchen, für jeden Platz eines, und was sich beißt, bleibt liegen', () => {
  const s = daheim(); assert.ok(fahreLos(s, ['feuer', 'still', 'familie', 'fund'])); assert.ok(fahreLos(s, ['still', 'heim', 'familie', 'fund'])); assert.ok(fahreLos(s, ['heim', 'still', 'familie'])); alles(s);
  for (const m of [['feuer', 'still', 'maurer', 'fund'], ['feuer', 'land', 'maurer', 'doppelt']]) { assert.ok(passtNicht(m)); assert.equal(fahreLos(s, m), passtNicht(m)); } assert.ok(!s.z.pruef);
});
test('Kartentisch: Ein Wunsch fällt kleiner aus, wenn ein Kärtchen genau das wegnimmt, was er braucht', () => {
  const n = (...m: string[]): number => zielVon(m).n; for (const [id, w] of Object.entries(WUENSCHE)) { assert.equal(n('heim', 'still', id, 'fund'), w.n); assert.equal(n('heim', 'still', id, 'doppelt'), w.mehr); }
  for (const a of KAERTCHEN.filter((k) => k.platz === 0)) for (const b of KAERTCHEN.filter((k) => k.platz === 1)) for (const c of Object.keys(WUENSCHE)) { const k = n(a.id, b.id, c, 'fund'), g = n(a.id, b.id, c, 'doppelt'); assert.ok(k > 0 && k <= WUENSCHE[c]!.n && g > k, [a.id, b.id, c].join()); }
  assert.ok(n('heim', 'land', 'nomaden', 'doppelt') <= 9); assert.equal(n('nord', 'fuenfzehn', 'familie', 'fund'), 230); for (const id of ['fuenfzehn', 'land', 'einsam']) assert.equal(passtNicht(['heim', id, 'familie', 'fund']), null);
});
test('Kartentisch: Daheim bleibt alles liegen, Umkehren kostet nichts', () => {
  const s = daheim(); s.z.steine = 321; s.z.w.holz = 77; const karten = [...s.z.tisch.karten]; fahreLos(s, ['heim', 'haende', 'nomaden', 'fund']); assert.equal(s.z.pruef!.id, 'tisch'); assert.equal(s.z.w.holz, 300);
  assert.equal(kehreZurueck(s), null); assert.ok(!s.z.pruef); assert.equal(s.z.steine, 321); assert.equal(s.z.lauf, 12); assert.deepEqual(s.z.tisch.karten, karten); assert.equal(s.z.tisch.fahrten, 0); assert.deepEqual(s.z.tisch.liegt, ['heim', 'haende', 'nomaden', 'fund']);
});
test('Kartentisch: Ist der Wunsch erfüllt, liegen Kärtchen, Stempel und Andenken daheim, und zwar genau einmal', () => {
  const s = daheim(), m = ['heim', 'still', 'nomaden', 'fund'], arten: string[] = []; s.ereignis = ((a: string) => { arten.push(a); }) as typeof s.ereignis; fahreLos(s, m); s.sekunde(); assert.equal(s.z.pruef!.fertig, false);
  s.z.land = Array.from({ length: WUENSCHE.nomaden!.n }, (_, i) => i); assert.ok(fahrtZiel(s).hat >= fahrtZiel(s).n); s.sekunde(); s.sekunde(); assert.equal(s.z.pruef!.fertig, true); assert.equal(arten.filter((a) => a === 'fahrt').length, 1);
  assert.equal(s.z.pruef!.neu!.length, 3); kehreZurueck(s); assert.equal(s.z.tisch.karten.length, neuerTisch().karten.length + 2); assert.deepEqual(s.z.tisch.andenken, ['stock']); assert.deepEqual([...s.z.tisch.stempel].sort(), [...m].sort()); assert.equal(s.z.tisch.fahrten, 1);
  assert.ok(Math.abs(tischKraft(s, 'haus') - 1 - ANDENKEN_PLUS) < 1e-9);
});
test('Kartentisch: Mehr Mut bringt mehr, und ist alles gefunden, gibt es Perlen dafür', () => {
  const t = neuerTisch(), zahm = ['heim', 'still', 'familie', 'fund'], wild = ['moor', 'nacht', 'schneider', 'fund']; assert.ok(mut(wild) > mut(zahm)); assert.ok(ausbeute(t, wild).karten > ausbeute(t, zahm).karten);
  assert.ok(ausbeute(t, ['moor', 'nacht', 'schneider', 'perlen']).perlen > ausbeute(t, ['heim', 'still', 'familie', 'perlen']).perlen); t.karten = KAERTCHEN.map((k) => k.id); assert.equal(fehlendeKarten(t).length, 0); assert.equal(ausbeute(t, wild).karten, 0); assert.ok(ausbeute(t, wild).perlen > 0);
});
test('Kartentisch: Alle vier Kärtchen gelten zugleich', () => {
  const s = fahrt('feuer', 'frost', 'schneider', 'doppelt'); assert.equal(s.z.insel, 'feuer'); assert.ok(regelt(s, 'frost')); assert.ok(s.winter()); assert.equal(traegerWeit(s.z), traegerWeit(neuerStand(1)) * 2); assert.ok(s.z.reich.includes('bluete')); assert.equal(fahrtZiel(s).n, WUENSCHE.schneider!.mehr); assert.equal(tischKraft(s, 'koehler'), 0.5);
  const j = fahrt('ring', 'fuenfzehn', 'jagd', 'perlen'); assert.ok(regelt(j, 'fuenfzehn') && regelt(j, 'jagd')); assert.ok(reiterDa(j).includes('schutz')); assert.ok(!reiterDa(s).includes('schutz')); assert.equal(j.hoechstStufe(), 15);
  assert.equal(fahrt('heim', 'hunger', 'imker', 'wind').z.aufgabe, 'hunger');
});
test('Kartentisch: Der Einsiedlerin wird es nach 14 Gebäuden zu laut', () => {
  const s = fahrt('heim', 'still', 'einsiedlerin', 'fund'); assert.equal(verbot(s, 'haus'), null); for (let i = 0; i < 14; i++) s.z.haeuser.push({ id: ++s.z.nr, typ: 'haus', x: 40 + i, y: 40, st: 1 }); assert.ok(verbot(s, 'haus'));
});
test('Kartentisch: Alte und kaputte Spielstände laden, laufende Fahrten bleiben', () => {
  const alt = JSON.parse(daheim().speichere()); delete alt.tisch; assert.deepEqual(lade(JSON.stringify(alt))!.z.tisch, neuerTisch());
  for (const kaputt of [null, 7, 'x', [], { karten: 'heim', stempel: [1, 'gibtsnicht'], andenken: { a: 1 }, fahrten: 'viele', liegt: ['still'] }]) assert.deepEqual(heileTisch(kaputt), neuerTisch()); assert.deepEqual(heileTisch({ karten: ['feuer', 'feuer', 'quatsch'] }).karten, [...neuerTisch().karten, 'feuer']);
  const s = fahrt('grotte', 'nacht', 'nomaden', 'siegel'), n = lade(s.speichere())!; assert.deepEqual(n.z.pruef!.tisch, ['grotte', 'nacht', 'nomaden', 'siegel']); n.sekunde(); assert.equal(kehreZurueck(n), null); assert.equal(n.z.weltreich, 1); assert.equal(n.z.tisch.karten.length, KAERTCHEN.length);
});
test('Kartentisch: Eine Fahrt hat nur einen Rang', () => {
  const s = fahrt('grotte', 'nacht', 'nomaden', 'siegel'); s.z.pruef!.fertig = true; assert.notEqual(naechsterRang(s), null); assert.deepEqual([s.z.pruef!.rang, s.z.pruef!.fertig], [1, true]);
});
test('Kartentisch: Der Tisch zieht mit auf die nächste Insel', () => {
  const s = daheim(); s.z.tisch.karten.push('feuer'); s.z.tisch.andenken.push('eule'); s.z.mal = 99; s.z.ruhm = 1e30; const g = s.neuanfang(0); assert.equal(g, null); assert.ok(s.z.tisch.karten.includes('feuer')); assert.deepEqual(s.z.tisch.andenken, ['eule']);
});
test('Kartentisch: Kein Text hat einen Gedankenstrich', () => { for (const f of ['kartentisch', 'kartentischtafel']) assert.ok(!/[–—]/.test(readFileSync(new URL(`../src/pixel/${f}.ts`, import.meta.url), 'utf8')), f); });
