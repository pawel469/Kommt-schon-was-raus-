// Jedes Unheil hat ein eigenes Gegenmittel statt schnellem Tippen (src/pixel/gegenmittel.ts)
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FRIST, HAND, dran, drachenziel, griffBei, gruppe, hochwasser, kern, loesung, packHaus, packRaeuber, packWahl, raeuber, reihe, wahlen } from '../src/pixel/gegenmittel.ts';
import type { Mittel } from '../src/pixel/gegenmittel.ts';
import { Spiel, lade, neuerStand } from '../src/pixel/regeln.ts';
import { DAUER } from '../src/pixel/unheil.ts';

const ARTEN: Mittel[] = ['brand', 'flut', 'raub', 'plage', 'eis', 'drache'];
/** Zwanzig Holzfäller in Reihen, zehn davon stehen auf der Liste */
function dorf(id: string, warnung = 20, n = 10): Spiel {
  const s = new Spiel(neuerStand(4)), z = s.z; z.lauf = 2; z.unheilAb = z.kampfAb = z.fallAb = 1e15; z.wegfrei = true;
  for (let i = 0; i < 20; i++) z.haeuser.push({ id: ++z.nr, typ: 'holzfaeller', x: 38 + (i % 5) * 3, y: 38 + ((i / 5) | 0) * 3, st: 1 } as never); s.ordne();
  z.unheil = { id, stufe: 1, ab: z.zeit + warnung, bis: z.zeit + warnung + DAUER, kraft: 1, hilf: 0, ziele: z.haeuser.slice(0, n).map((h) => h.id) }; return s;
}
const warte = (s: Spiel, sek: number): void => { for (let t = 0; t < sek && s.z.unheil; t += 0.25) s.schritt(0.25); };
const richtig = (s: Spiel): boolean => { const d = dran(s), i = raeuber(s).findIndex((q) => q.sack); if (!d?.haeuser.length) return false; if (s.z.unheil!.id === 'flut' && hochwasser(s.z.unheil!, s.z.zeit)) return false; return (wahlen(s).length ? packWahl(s, loesung(s)) : i >= 0 ? packRaeuber(s, i) : packHaus(s, d.haeuser[0]!.id)) === 'gut'; };

test('schnelles Tippen auf den Knopf bringt nichts, richtiges Zupacken halbiert den Schaden', () => {
  for (const id of ARTEN) {
    const a = dorf(id, 0); a.schritt(0.25); for (let i = 0; i < 500; i++) a.helfe(); assert.equal(a.z.unheil!.hilf, 0, id); warte(a, 60); assert.equal(a.schaeden(), 10, id);
    const b = dorf(id, 0); let griffe = 0; for (let t = 0; t < 60 && b.z.unheil; t++) { if (richtig(b)) griffe++; warte(b, 1); } assert.equal(griffe, 5, id); assert.equal(b.schaeden(), 5, id); assert.equal(b.z.unheil, null);
  }
});
test('ein bedrohtes Haus lässt sich nicht abreißen, die anderen schon', () => {
  const s = dorf('brand', 0), bedroht = s.z.haeuser[0]!, andere = s.z.haeuser[15]!; assert.equal(typeof s.reisseAb(bedroht), 'string'); assert.ok(s.z.haeuser.includes(bedroht)); assert.equal(s.reisseAb(andere), null); s.z.unheil = null; assert.equal(s.reisseAb(bedroht), null);
});
test('was gerettet wurde, bleibt heil, und die Warnzeit reicht für zwei Runden', () => {
  for (const id of ARTEN) {
    const s = dorf(id), u = s.z.unheil!, gut = [...gruppe(u, 0), ...gruppe(u, 1)]; assert.ok(richtig(s)); assert.equal(dran(s), null); warte(s, HAND); assert.ok(richtig(s)); warte(s, HAND); assert.equal(dran(s), null, 'mehr geht vorher nicht'); assert.deepEqual(reihe(u).slice(-gut.length).sort(), [...gut].sort());
    warte(s, 70); assert.equal(s.z.unheil, null); assert.equal(s.schaeden(), 8); for (const h of gut) assert.ok(!s.z.kaputt[h], id);
  }
});
test('jedes verlangt etwas anderes: den Ort, die Zeit, den Richtigen', () => {
  const b = dorf('brand', 0); b.schritt(0.25); assert.equal(packHaus(b, kern(b.z.unheil!)[0]!), 'falsch'); assert.equal(packHaus(b, dran(b)!.haeuser[0]!.id), 'warte'); warte(b, HAND); assert.equal(packHaus(b, dran(b)!.haeuser[0]!.id), 'gut');
  const f = dorf('flut', 0); f.schritt(0.25); assert.ok(hochwasser(f.z.unheil!, f.z.zeit)); assert.equal(packHaus(f, dran(f)!.haeuser[0]!.id), 'falsch'); warte(f, 5); assert.equal(packHaus(f, dran(f)!.haeuser[0]!.id), 'gut');
  const r = dorf('raub', 0); r.schritt(0.25); const l = raeuber(r), i = l.findIndex((q) => q.sack); assert.equal(l.filter((q) => q.sack).length, 1); assert.equal(packRaeuber(r, (i + 1) % l.length), 'falsch'); warte(r, HAND); const q = raeuber(r)[i]!; assert.equal(griffBei(r, q.x, q.y - 9)!.tu(), 'gut'); assert.equal(raeuber(r).length, 0);
});
test('Heuschrecken, Eissturm und Drache fragen: woher, wie viel, was', () => {
  for (const [id, n] of [['plage', 4], ['eis', 3], ['drache', 3]] as const) for (const vor of [0, 20]) {
    const s = dorf(id, vor); s.schritt(0.25); assert.equal(wahlen(s).length, n); const r = loesung(s), f = (r + 1) % n; assert.equal(packHaus(s, dran(s)!.haeuser[0]!.id), null, 'das Haus selbst ist keine Antwort');
    assert.equal(packWahl(s, f), id !== 'eis' ? 'falsch' : f < r ? 'wenig' : 'viel'); assert.equal(loesung(s), r, 'die Frage bleibt'); assert.equal(packWahl(s, r), 'warte'); warte(s, HAND); const q = wahlen(s)[r]!; assert.equal(griffBei(s, q.x, q.y)!.tu(), 'gut'); assert.equal(wahlen(s).length, 0); assert.equal(s.z.unheil!.hilf, 0.2);
  }
  for (const id of ['plage', 'eis', 'drache']) { const s = dorf(id, 0), l = new Set<number>(); s.schritt(0.25); for (let i = 0; i < 5; i++) { l.add(loesung(s)); if (id === 'drache') assert.ok(drachenziel(s)); warte(s, FRIST); } assert.ok(l.size >= 2, id); }
});
test('mit genug Schutz siegt man auch so, wer mithilft und vorbereitet ist, siegt früher', () => {
  const dauer = (id: string, hilf: number): number => { const s = dorf(id); s.z.schutz[id] = 1; for (let t = 0; t < 20; t++) { if (hilf > 1) richtig(s); warte(s, 1); } const ab = s.z.zeit; while (s.z.unheil) { if (hilf) richtig(s); s.schritt(0.25); } assert.equal(s.besiegt(id), 1, id); assert.equal(s.schaeden(), 0); return s.z.zeit - ab; };
  for (const id of ARTEN) { const [a, b, c] = [dauer(id, 0), dauer(id, 1), dauer(id, 2)]; assert.ok(c < b && b < a - 10, `${id} ${a} ${b} ${c}`); }
});
test('kleine Dörfer, abgerissene Häuser, verpasste Runden und kaputte Spielstände machen nichts kaputt', () => {
  for (const id of ARTEN) for (const n of [1, 2, 3, 4, 7]) { const s = dorf(id, 0, n); s.schritt(0.25); assert.ok(dran(s)!.haeuser.length); s.z.haeuser = s.z.haeuser.filter((h) => !gruppe(s.z.unheil!, 1).includes(h.id)); s.ordne(); for (let t = 0; t < 60; t++) { richtig(s); warte(s, 1); } assert.equal(s.z.unheil, null); }
  const s = dorf('flut', 0); warte(s, FRIST * 2 + 5); assert.equal(dran(s)!.nr, 2); assert.ok(richtig(s)); const q = lade(s.speichere())!; assert.deepEqual(q.z.unheil!.runden, s.z.unheil!.runden);
  for (const kaputt of [null, 5, { nr: 'x' }, { nr: 0, seit: 0, frei: 0, gut: [9] }]) { const z = JSON.parse(s.speichere()); z.unheil.runden = kaputt; const w = lade(JSON.stringify(z))!; assert.ok(w); warte(w, 60); assert.equal(w.z.unheil, null); }
});
test('das Unheil geht von einer Stelle aus: Es trifft Nachbarn, so viele wie früher', () => {
  const s = dorf('flut'); Object.assign(s.z, { unheil: null }); s.z.schutz.brand = 1; assert.equal(s.fordere('brand'), null); const u = s.z.unheil!, o = u.ziele.map((id) => s.z.haeuser.find((h) => h.id === id)!), weit = Math.max(...o.map((h) => Math.hypot(h.x - o[0]!.x, h.y - o[0]!.y))); assert.equal(u.ziele.length, 12); assert.equal(new Set(u.ziele).size, 12); for (const h of s.z.haeuser) if (!u.ziele.includes(h.id)) assert.ok(Math.hypot(h.x - o[0]!.x, h.y - o[0]!.y) >= weit - 1e-9);
});
test('beschädigte Häuser heilen von allein, auch solange ein Naturwesen im Weg steht', () => {
  const s = dorf('brand', 0); s.z.unheil = null; s.z.kaputt = { [s.z.haeuser[0]!.id]: s.z.zeit + 10 }; s.z.kampf = { nr: 1, tobt: false, leben: 400, weg: 0, burg: 100, aus: false, dinge: [], naechst: 6, a: 0 } as never;
  s.schritt(5); s.sekunde(); assert.equal(s.schaeden(), 1); s.schritt(6); s.sekunde(); assert.equal(s.schaeden(), 0); assert.ok(s.z.kampf, 'das Wesen wartet weiter');
});
