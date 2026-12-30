import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ortsKraft, ortsfest } from '../src/pixel/eigenart.ts';
import { QUELLEN, QUELL_NAH, WARM_HOF, WARM_MAL, aufQuelle, imWarmen, oeffnet, quellen } from '../src/pixel/eigenart-nord.ts';
import { ADERN, ADER_LANG, ADER_PLUS, aderBei, goldadern } from '../src/pixel/eigenart-stein.ts';
import { aderspruch, aderwort } from '../src/pixel/eigenart-steinbild.ts';
import { quellspruch } from '../src/pixel/eigenart-nordbild.ts';
import { B, BERG, GRAS, ringVon, stueckVon } from '../src/pixel/karte.ts';
import { ortfelder } from '../src/pixel/orte.ts';
import { INSELN } from '../src/pixel/reich.ts';
import { Spiel, lade, neuerStand } from '../src/pixel/regeln.ts';
import type { Typ } from '../src/pixel/daten.ts';

const auf = (insel: string, saat = 5): Spiel => { const z = neuerStand(saat); z.insel = insel; z.burg = 5; z.lauf = 3; z.land = Array.from({ length: 81 }, (_, i) => i); for (const w in z.w) z.w[w as 'holz'] = 1e30; return new Spiel(z); };
const stelle = (s: Spiel, typ: Typ, x: number, y: number, st = 1): Spiel['z']['haeuser'][0] => { const h = { id: ++s.z.nr, typ, x, y, st }; s.z.haeuser.push(h); s.ordne(); return h; };
/** Ein Bauplatz, für den die Bedingung gilt */
const platz = (s: Spiel, t: Typ, gut: (x: number, y: number) => boolean): [number, number] => { for (let y = 0; y < B - 1; y++) for (let x = 0; x < B - 1; x++) if (gut(x, y) && !s.baubar(t, x, y)) return [x, y]; throw new Error('kein Platz für ' + t); };
const lagen = (s: Spiel): unknown => [quellen(s).map((o) => [o.x, o.y]), goldadern(s).map((o) => o.felder)];
const anQuelle = (s: Spiel, nr = 0): [number, number] => { const o = quellen(s)[nr]!; return platz(s, 'badehaus', (x, y) => Math.hypot(x - o.x, y - o.y) <= QUELL_NAH); };

test('Heiße Quellen gibt es nur am Nordkap, Goldadern nur im Steinmeer, auf jeder Saat genug und immer dieselben', () => {
  for (const id of ['', ...INSELN.map((q) => q.id)]) { const s = auf(id); assert.equal(quellen(s).length, id === 'nord' ? QUELLEN : 0, id); assert.equal(goldadern(s).length, id === 'stein' ? ADERN : 0, id); }
  for (let saat = 1; saat <= 40; saat++) {
    const n = auf('nord', saat), s = auf('stein', saat); assert.equal(quellen(n).length, QUELLEN, 'nord ' + saat); assert.equal(goldadern(s).length, ADERN, 'stein ' + saat); assert.deepEqual(lagen(auf('nord', saat)), lagen(n)); assert.deepEqual(lagen(auf('stein', saat)), lagen(s));
    assert.ok(quellen(n).some((o) => ringVon(stueckVon(o.x, o.y)) === 1), 'nah ' + saat); for (const o of quellen(n)) { for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]] as const) { assert.equal(n.karte.boden[(o.y + v) * B + o.x + u], GRAS); assert.equal(n.karte.natur[(o.y + v) * B + o.x + u], 0); } assert.notEqual(n.baubar('haus', o.x, o.y), null); }
    for (const o of goldadern(s)) { assert.equal(o.felder.length, ADER_LANG); assert.ok(o.felder.filter(([x, y]) => s.karte.boden[y * B + x] === BERG).length > ADER_LANG / 2, 'Fels ' + saat); o.felder.slice(1).forEach(([x, y], i) => assert.ok(Math.abs(x - o.felder[i]![0]) <= 1 && Math.abs(y - o.felder[i]![1]) <= 1)); }
  }
});
test('Nordkap: Erst ein Badehaus daneben taut den Boden, dann schafft jeder Betrieb dort das Doppelte und ein Hof das Vierfache', () => {
  const s = auf('nord'), o = quellen(s)[0]!; assert.ok(!imWarmen(s, o.x + 3, o.y)); assert.equal(ortsKraft(s, 'weberei', o.x + 3, o.y), 1); const p = anQuelle(s); assert.ok(oeffnet(s, 'badehaus', ...p)); assert.ok(!oeffnet(s, 'haus', ...p));
  const b = stelle(s, 'badehaus', ...p), [x, y] = platz(s, 'weberei', (a, c) => imWarmen(s, a, c)); assert.ok(o.offen); assert.equal(ortsKraft(s, 'weberei', x, y), WARM_MAL); assert.equal(ortsKraft(s, 'hof', x, y), WARM_HOF); assert.equal(ortsKraft(s, 'haus', x, y), 1);
  const w = stelle(s, 'weberei', x, y), warm = s.kraft(w) / s.global(); s.z.haeuser = s.z.haeuser.filter((h) => h !== b); s.ordne(); assert.ok(!o.offen); assert.ok(Math.abs(warm / (s.kraft(w) / s.global()) - WARM_MAL) < 1e-9); // das Badehaus selbst hebt alles um ein Prozent
});
test('Nordkap: Wer im Warmen steht, verheizt kein Holz', () => {
  const s = auf('nord'); stelle(s, 'badehaus', ...anQuelle(s)); s.z.zeit = 100; s.schritt(1); const holz = (wo: (x: number, y: number) => boolean, da = true): number => { const h = da ? stelle(s, 'weberei', ...platz(s, 'weberei', wo), 20) : null; s.z.w.holz = 1e6; s.schritt(1); s.z.haeuser = s.z.haeuser.filter((q) => q !== h); s.ordne(); return s.z.w.holz; };
  const ohne = holz(() => true, false); assert.ok(Math.abs(holz((x, y) => imWarmen(s, x, y)) - ohne) < 1e-6); assert.ok(holz((x, y) => !imWarmen(s, x, y)) < ohne - 0.1);
});
test('Steinmeer: Auf einer Ader schafft jeder mehr, je mehr verschiedene Betriebe dort stehen. Der zweite gleiche bringt nichts', () => {
  const s = auf('stein'), o = goldadern(s)[0]!, hin = (t: Typ): Spiel['z']['haeuser'][0] => stelle(s, t, ...platz(s, t, (x, y) => aderBei(s, x, y) === o)), a = hin('erzmine'), allein = s.kraft(a); assert.equal(ortsKraft(s, 'erzmine', a.x, a.y), 1);
  const b = hin('schmelze'); assert.equal(ortsKraft(s, 'erzmine', a.x, a.y), 1 + ADER_PLUS); assert.equal(ortsKraft(s, 'schmelze', b.x, b.y), 1 + ADER_PLUS); assert.ok(Math.abs(s.kraft(a) / allein - 1 - ADER_PLUS) < 1e-9); hin('erzmine'); assert.equal(o.arten.size, 2); assert.equal(ortsKraft(s, 'erzmine', a.x, a.y), 1 + ADER_PLUS);
  assert.equal(ortsKraft(s, 'haus', a.x, a.y), 1); for (const q of goldadern(s).slice(1)) assert.equal(q.arten.size, 0); assert.equal(aderwort(s, 'erzmine', a.x, a.y)!.gut, false); assert.equal(aderwort(s, 'glashuette', a.x, a.y)!.gut, true);
});
test('Der Vorschlag lässt Quellen zu und hält Adern frei, bis jemand anfängt. Danach bringt er nur Neues', () => {
  for (const saat of [1, 2, 3]) {
    const n = auf('nord', saat); for (const t of ['badehaus', 'weberei', 'haus', 'hof'] as const) { const p = n.besterPlatz(t)!; assert.ok(!oeffnet(n, 'badehaus', p.x, p.y), t + saat); }
    const s = auf('stein', saat); for (const t of ['erzmine', 'schmelze', 'haus'] as const) { const p = s.besterPlatz(t)!; assert.equal(aderBei(s, p.x, p.y), undefined, t + saat); }
    const o = goldadern(s)[0]!; stelle(s, 'erzmine', ...platz(s, 'erzmine', (x, y) => aderBei(s, x, y) === o)); const p = s.besterPlatz('erzmine')!; assert.equal(aderBei(s, p.x, p.y), undefined, 'noch eine ' + saat);
  }
});
test('Alte Spielstände: Häuser auf Quelle und Ader bleiben stehen, die Lage der Orte ändert sich nicht', () => {
  for (const insel of ['nord', 'stein']) { const s = auf(insel), t = lade(s.speichere())!; assert.deepEqual(lagen(t), lagen(s)); const [x, y] = insel === 'nord' ? [quellen(s)[0]!.x, quellen(s)[0]!.y] : goldadern(s)[0]!.felder[5]!, z = JSON.parse(s.speichere()); z.haeuser.push({ id: 900, typ: 'schmelze', x, y, st: 40 }); const u = lade(JSON.stringify(z))!, h = u.z.haeuser.find((q) => q.id === 900)!; assert.equal(h.st, 40); assert.deepEqual(lagen(u), lagen(s)); if (insel === 'nord') { assert.ok(quellen(u)[0]!.zu); assert.ok(!aufQuelle(u, x, y)); assert.ok(!oeffnet(u, 'badehaus', x + 3, y)); } else assert.ok(goldadern(u)[0]!.arten.has('schmelze')); u.z.haeuser = []; u.ordne(); assert.ok(quellen(u).every((q) => !q.zu)); }
});
test('Weder in Prüfungen noch auf dem Festland gibt es Quellen oder Adern, und Bodenzier liegt nie darauf', () => {
  for (const insel of ['nord', 'stein']) { const p = auf(insel); p.z.pruef = {} as never; p.ordne(); assert.equal(quellen(p).length + goldadern(p).length, 0);
    for (let saat = 1; saat <= 40; saat++) { const s = auf(insel, saat), da = ortfelder(s.karte, saat, insel, false, (x, y) => ortsfest(s, x, y)); let n = 0; for (let k = 0; k < B * B; k++) if (da[k]) { n++; assert.ok(!aufQuelle(s, k % B, (k / B) | 0) && !goldadern(s).some((o) => o.felder.some(([x, y]) => y * B + x === k)), insel + saat); } assert.ok(n > 0); } }
  const f = auf('nord'); f.z.feld = {} as never; try { f.ordne(); } catch { /* ein leeres Festland genügt hier */ } assert.equal(quellen(f).length, 0);
});
test('Ein Tipp erklärt Quelle und Ader, aber nur auf eigenem Land', () => {
  const n = auf('nord'), o = quellen(n)[0]!, wo = [(o.x + 1) * 16, (o.y + 1) * 16] as const; assert.match(quellspruch(n, ...wo)!, /Badehaus/); stelle(n, 'badehaus', ...anQuelle(n)); assert.match(quellspruch(n, ...wo)!, /heizt niemand/); n.z.land = [40]; assert.equal(quellspruch(n, ...wo), null);
  const s = auf('stein'), [x, y] = goldadern(s)[0]!.felder[7]!; assert.match(aderspruch(s, x * 16 + 8, y * 16 + 8)!, /Goldader/); assert.equal(aderspruch(s, 8, 8), null);
});
