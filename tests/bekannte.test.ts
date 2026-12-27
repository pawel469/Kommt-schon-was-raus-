import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BEISTAND, auspacken, beistand, beistandZahl, bewohner, dank, halle, hallenZeit, koenigHilfe, leereHallen, ziehEin } from '../src/pixel/bekannte.ts';
import { WAREN } from '../src/pixel/daten.ts';
import { HEIMAT, PROVINZEN, festung, stuecke } from '../src/pixel/festland.ts';
import { festTafel } from '../src/pixel/festtafel.ts';
import { ANREISE, BLEIBT, GRUPPEN } from '../src/pixel/herberge.ts';
import { INSELN } from '../src/pixel/reich.ts';
import { Spiel, lade, neuerStand } from '../src/pixel/regeln.ts';

/** Auf dem Festland, diese Festungen gehören schon uns */
function dort(frei = [1], sterne: string[] = []): Spiel {
  const z = neuerStand(7); z.reich = INSELN.map((q) => q.id); z.siege = 1; z.krone = 1; z.wegfrei = true; z.sterne = sterne; const s = new Spiel(z); assert.equal(s.neuanfang(0, 7, '', 'fest'), null);
  s.z.feld!.frei.push(...frei); for (const p of frei) s.z.land.push(...stuecke(p)); s.z.mal = frei.length; s.z.unheilAb = 1e9; s.z.wacht = 99; s.rivalin()!.ab = 1e9; for (const w of WAREN) s.z.w[w] = 1e40; s.ordne(); return s;
}
const da = (s: Spiel, p: number, wer: string): void => { assert.equal(ziehEin(s, p, wer), null); s.z.zeit += ANREISE; hallenZeit(s); assert.ok(bewohner(s.z, p)!.da); };
const voll = (id: string): string[] => [0, 1, 2].map((i) => `${id}:${i}`), nah = (a: number, b: number): void => assert.ok(Math.abs(a / b - 1) < 0.012, `${a} statt ${b}`);

test('Bekannte: Jede Gruppe kann etwas anderes, und jede Festung gleicht der Insel von einer', () => {
  assert.deepEqual(Object.keys(BEISTAND).sort(), GRUPPEN.map((q) => q.id).sort()); assert.equal(new Set(Object.values(BEISTAND).map((a) => a.was)).size, GRUPPEN.length);
  for (const [p, q] of PROVINZEN.entries()) if (p !== HEIMAT) assert.ok(BEISTAND[q.id], q.id); for (const a of Object.values(BEISTAND)) assert.match(a.text(3), /3/);
});
test('Bekannte: Einziehen nur in eroberte Festungen, mit Anreise, und umziehen erst nach dem Auspacken', () => {
  const s = dort([1, 3]), z = s.z; assert.equal(leereHallen(z), 2); for (const p of [0, HEIMAT, 5]) assert.ok(ziehEin(s, p, 'moor')); assert.ok(ziehEin(s, 1, 'herz')); assert.ok(ziehEin(s, 1, 'quatsch')); assert.ok(ziehEin(s, 1, '')); assert.equal(z.feld!.halle, undefined);
  assert.equal(ziehEin(s, 1, 'duenen'), null); assert.ok(ziehEin(s, 1, 'duenen')); assert.equal(beistand(z, 'ruestung', 0), 0); assert.equal(leereHallen(z), 1); assert.equal(ziehEin(s, 1, 'nord'), null); assert.equal(halle(z).length, 1); // unterwegs darf man es sich anders überlegen
  z.zeit += ANREISE; s.schritt(0.25); assert.ok(bewohner(z, 1)!.da); assert.match(ziehEin(s, 1, 'moor')!, /ausgepackt/); assert.match(ziehEin(s, 3, 'nord')!, /ausgepackt/); assert.equal(ziehEin(s, 3, 'moor'), null); assert.ok(auspacken(z, bewohner(z, 1)) > 0);
  z.zeit += BLEIBT + ANREISE; hallenZeit(s); z.zeit += BLEIBT; assert.equal(ziehEin(s, 3, 'nord'), null); assert.deepEqual(halle(z).map((b) => b.p + b.wer).sort(), ['1moor', '3nord']); assert.ok(halle(z).every((b) => !b.da)); // sie tauschen
  assert.ok(ziehEin(new Spiel(neuerStand(1)), 1, 'heim')); assert.equal(leereHallen(neuerStand(1)), 0);
});
test('Bekannte: Wünsche und ein Ort wie zu Hause machen die Hilfe stärker', () => {
  const s = dort([1, 3], ['duenen:0']); assert.equal(dank(s.z, 'duenen'), 1); const ein = beistandZahl(s.z, 1, 'duenen'); s.z.sterne = voll('duenen'); assert.ok(beistandZahl(s.z, 1, 'duenen') > ein); assert.equal(beistandZahl(s.z, 1, 'duenen'), 16); assert.equal(beistandZahl(s.z, 3, 'duenen'), 24);
  assert.equal(dank(s.z, 'heim'), 0); s.z.gaeste = Array.from({ length: 12 }, (_, i) => String(i)); assert.equal(dank(s.z, 'heim'), 3); assert.equal(beistandZahl(s.z, 1, 'grotte'), 1); s.z.sterne = voll('grotte'); assert.equal(beistandZahl(s.z, 1, 'grotte'), 2);
});
test('Bekannte: Was sie bewirken, und nur nebenan', () => {
  const teuer = dort().kriegPreis(0), weit = dort().kriegPreis(3); { const s = dort(); da(s, 1, 'duenen'); for (const w in teuer) nah(s.kriegPreis(0)[w as 'eisen']!, teuer[w as 'eisen']! * 0.92); assert.deepEqual(s.kriegPreis(3), weit); }
  { const s = dort(); da(s, 1, 'feuer'); nah(s.kriegPreis(0).eisen!, teuer.eisen! * 0.85); assert.equal(s.kriegPreis(0).stein, teuer.stein); }
  { const s = dort(); assert.equal(s.schanzKraft(0), 1); da(s, 1, 'nord'); nah(s.schanzKraft(0), 1.3); assert.equal(s.schanzKraft(3), 1); assert.equal(s.verschanzt(0), false); }
  { const s = dort(); assert.equal(s.pruefziel(2), 4); da(s, 1, 'grotte'); assert.equal(s.pruefziel(2), 3); s.z.hier.segen = 3; assert.ok(s.bestanden(2)); assert.equal(s.pruefziel(3), 3); }
  { const s = dort(); da(s, 1, 'ring'); s.z.hier.segen = 4; assert.equal(s.belagere(2), null); nah(s.z.feld!.krieg!.rest, 0.88); }
  { const s = dort(); da(s, 1, 'bluete'); s.z.hier.segen = 4; s.belagere(2); s.z.feld!.krieg!.naechster = s.z.zeit; s.schritt(0.25); nah(s.z.feld!.krieg!.ausfall!.kraft, 0.8); }
  { const s = dort(), o = festung(1), x = o.x + 6, y = o.y, h = festung(3), vor = s.lage('holzfaeller', x, y), best = s.lage('haus', x, y), fern = s.lage('haus', h.x + 6, h.y); da(s, 1, 'heim'); nah(s.lage('haus', x, y), best * 1.05); assert.equal(s.lage('haus', h.x + 6, h.y), fern); s.z.zeit += BLEIBT; da(s, 1, 'stein'); nah(s.lage('holzfaeller', x, y), vor * 1.2); assert.equal(s.lage('haus', x, y), best); }
  { const s = dort(); da(s, 1, 'moor'); assert.equal(beistand(s.z, 'zug', 1), 0.2); assert.equal(beistand(s.z, 'zug', 0), 0.2); assert.equal(beistand(s.z, 'zug', 3), 0); }
  { const beute = (wer: string): number => { const s = dort(); if (wer) da(s, 1, wer); s.z.hier.segen = 4; s.belagere(2); s.lohn = (n: number) => ({ holz: n }); s.gib = (m) => { gab = m.holz!; }; let gab = 0; s.z.feld!.krieg!.rest = 0; s.schritt(0.25); return gab; }; nah(beute('wald') / beute(''), 1.4); }
});
test('Bekannte: Sitzt Rabea in ihrer Halle, helfen sie nicht. Vor dem König bringt jeder etwas mit', () => {
  const s = dort(); da(s, 1, 'nord'); s.z.feld!.rabea!.besetzt = { p: 1, kraft: 1 }; assert.equal(s.schanzKraft(0), 1); assert.equal(koenigHilfe(s.z), 0); s.z.feld!.rabea!.besetzt = null; assert.ok(s.schanzKraft(0) > 1);
  const alle = [0, 1, 2, 3, 5, 6, 7, 8], t = dort(alle), voll = t.koenigPreis(); for (const p of alle) assert.equal(ziehEin(t, p, PROVINZEN[p]!.id), null); assert.deepEqual(t.koenigPreis(), voll); t.z.zeit += ANREISE; hallenZeit(t); nah(koenigHilfe(t.z), 0.32); nah(t.koenigPreis().stahl!, voll.stahl! * 0.68); assert.equal(leereHallen(t.z), 0);
});
test('Bekannte: Speichern und Laden, alte Stände ohne Hallen, kaputte Hallen, und beim Neuanfang ziehen alle heim', () => {
  const s = dort([1, 3]); da(s, 1, 'nord'); ziehEin(s, 3, 'heim'); assert.deepEqual(lade(s.speichere())!.z, s.z); const alt = lade(dort([1]).speichere())!; assert.equal(alt.z.feld!.halle, undefined); assert.equal(alt.schanzKraft(0), 1); assert.equal(ziehEin(alt, 1, 'wald'), null);
  const mit = (h: unknown): Spiel => { const z = JSON.parse(s.speichere()); z.feld.halle = h; return lade(JSON.stringify(z))!; }; for (const h of ['x', 3, null, {}]) { const q = mit(h); assert.deepEqual(halle(q.z), []); q.schritt(1); }
  const q = mit([null, 7, { p: 1, wer: 'nord', ab: 1, da: true }, { p: 1, wer: 'moor', ab: 1, da: true }, { p: 3, wer: 'nord', ab: 1, da: true }, { p: 8, wer: 'wald', ab: 1, da: true }, { p: HEIMAT, wer: 'wald', ab: 1, da: true }, { p: 3, wer: 'herz', ab: 1 }, { p: 3, wer: 'ring', ab: null }, { p: 3, wer: 'feuer', ab: 1e12, da: 'ja' }]);
  assert.deepEqual(halle(q.z).map((b) => b.p + b.wer), ['1nord', '3feuer']); assert.equal(halle(q.z)[1]!.da, false); assert.ok(halle(q.z)[1]!.ab <= q.z.zeit + ANREISE); q.schritt(1);
  assert.equal(s.neuanfang(0, 8, '', 'fest'), null); assert.deepEqual(halle(s.z), []); assert.equal(s.neuanfang(0, 8, '', 'ring'), null); assert.equal(s.z.feld, null);
});
test('Hilft jemand bei der Prüfung, nennt der Satz dieselbe Zahl wie der Zähler', () => {
  const s = dort([1, 3], []); PROVINZEN.forEach((q, p) => { if (!q.pruefung) return; assert.equal(s.pruefsatz(p), q.pruefung); if (q.ziel < 3) return; const n = q.ziel - 1; (s as { pruefziel: (p: number) => number }).pruefziel = () => n; const satz = s.pruefsatz(p); assert.notEqual(satz, q.pruefung, q.pruefung); assert.ok(satz.includes(String(n)) || satz.endsWith(' IV'), satz); delete (s as { pruefziel?: unknown }).pruefziel; });
});
test('Auch die kleine Tafel nennt die gesenkte Zahl', () => {
  const stift: unknown = new Proxy(() => undefined, { get: (_, k) => (k === 'data' ? [] : stift), apply: () => stift, set: () => true }); (globalThis as { document?: unknown }).document ??= { createElement: () => ({ width: 1, height: 1, getContext: () => stift, toDataURL: () => '' }) }; // die Tafel malt einen Stern
  const s = dort([7]); da(s, 7, 'grotte'); const h = festTafel(s), l = [6, 8].filter((p) => s.pruefsatz(p) !== PROVINZEN[p]!.pruefung); assert.ok(l.length); for (const p of l) { assert.ok(h.includes(s.pruefsatz(p) + '<'), h); assert.ok(!h.includes(PROVINZEN[p]!.pruefung + '<')); }
});
