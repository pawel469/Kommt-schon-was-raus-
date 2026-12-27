// Schaukasten und Mauerplätze: kosten keinen Bauplatz, sagen woher ein Stück kommt, verraten nicht zu viel. Dazu die Hilfe gegen Pech auf See
import assert from 'node:assert/strict';
import test from 'node:test';
import { DEF, WAREN } from '../src/pixel/daten.ts';
import type { Typ } from '../src/pixel/daten.ts';
import { FUNDE, REISEN, fundAussicht, neuerHafen } from '../src/pixel/hafen.ts';
import { B } from '../src/pixel/karte.ts';
import { Spiel, lade, neuerStand } from '../src/pixel/regeln.ts';
import { TROPHAEEN } from '../src/pixel/trophaeen.ts';
import { KASTEN, MAUERPLATZ, fehlendeFunde, fehlendeKarten, fehlendeTrophaeen, kastenDa, leerregal, stueckBei, stueckName, stueckSatz, zeigeWink } from '../src/pixel/vitrine.ts';

const F = 16, neu = (): Spiel => { const s = new Spiel(neuerStand(7)); s.z.siege = 1; s.z.burg = 3; s.z.kampfAb = 1e9; for (const w of WAREN) s.z.w[w] = 1e12; return s; };
const wuerfle = <T>(n: number, f: () => T): T => { const alt = Math.random; Math.random = () => n; try { return f(); } finally { Math.random = alt; } };

test('Pech auf See hat ein Ende', () => {
  for (const [i, r] of REISEN.entries()) {
    const s = neu(); s.z.zaehl.fahrt = 25; s.z.hafen.lotse = false; let n = 0;
    while (!s.z.hafen.funde.length) { assert.ok(++n < 30); s.z.hafen.fahrten = [{ ziel: i, rest: 0.1, ganz: 1 }]; for (const w of WAREN) s.z.w[w] = 1e12; wuerfle(0.9999, () => s.schritt(0.25)); }
    assert.equal(n, Math.ceil(2 / r.fund - 1e-9) - (r.fund === 1 ? 1 : 0), r.name); assert.equal(s.z.hafen.pech, 0); assert.equal(s.z.hafen.woher[s.z.hafen.funde[0]!], i);
  }
  const h = neuerHafen(); assert.equal(fundAussicht(h, 1), 0.25); h.pech = 1.75; assert.equal(fundAussicht(h, 1), 1); h.funde = FUNDE.map((f) => f.id); assert.equal(fundAussicht(h, 1), 0);
});
test('Alte und kaputte Spielstände bekommen die neuen Felder heil', () => {
  const s = neu(); s.z.hafen.funde = ['ei', 'uhr']; s.z.hafen.woher = { ei: 1 }; const z = JSON.parse(s.speichere()); z.hafen.woher.uhr = 77; assert.deepEqual(lade(JSON.stringify(z))!.z.hafen.woher, { ei: 1 });
  z.hafen.pech = 'x'; z.hafen.woher = 3; const k = lade(JSON.stringify(z))!.z.hafen; assert.equal(k.pech, 0); assert.deepEqual(k.woher, {}); delete z.hafen.pech; delete z.hafen.woher; const a = lade(JSON.stringify(z))!; assert.equal(a.z.hafen.pech, 0); assert.match(stueckSatz(a, { art: 'fund', id: 'uhr', da: true }), /übers Meer/);
});
test('Der Kasten kostet keinen Bauplatz und keine Lage', () => {
  for (const insel of ['', 'bluete', 'duenen', 'stein']) {
    const z = neuerStand(11); z.insel = insel; z.siege = 1; z.land.push(31, 39, 41, 49); const s = new Spiel(z), schau = (): string => { const l: string[] = []; for (let y = 36; y < 56; y++) for (let x = 36; x < 56; x++) for (const t of ['hof', 'haus'] as Typ[]) l.push(DEF[t].name + (s.baubar(t, x, y) === null) + s.lage(t, x, y)); return l.join(); };
    const vor = schau(); assert.equal(kastenDa(s), false); s.z.hafen.funde = ['ei']; s.ordne(); assert.equal(kastenDa(s), true); assert.ok(s.inBurg(KASTEN.x, KASTEN.y)); assert.equal(schau(), vor, insel);
  }
  const s = neu(); s.z.hafen.funde = ['ei']; s.z.haeuser.push({ id: 99, typ: 'haus', x: 47, y: 48, st: 1 } as never); s.ordne(); assert.equal(kastenDa(s), false, 'steht dort noch ein altes Haus, bleibt es');
});
test('Antippen: jedes Stück hat seinen Satz, leere Fächer nur einen Wink', () => {
  const s = neu(); s.z.hafen.funde = FUNDE.slice(0, 6).map((f) => f.id); const saetze = new Set<string>();
  FUNDE.forEach((f, i) => { const q = stueckBei(s, KASTEN.links + 4 + (i % 4) * 7, KASTEN.oben + 3 + ((i / 4) | 0) * 7)!; assert.equal(q.id, f.id); assert.equal(q.da, i < 6); if (i > 5) { assert.ok(!stueckName(q).includes(f.name) && !f.name.split(' ').some((w) => w.length > 4 && stueckSatz(s, q).includes(w)), f.name); saetze.add(stueckSatz(s, q)); } }); assert.equal(saetze.size, 6);
  s.z.wesen = TROPHAEEN.map((t) => t.id); for (const t of TROPHAEEN) { s.z.schatz.auf = [t.id]; const q = stueckBei(s, MAUERPLATZ[0][0], MAUERPLATZ[0][1] - 6)!; assert.equal(q.id, t.id); assert.ok(stueckSatz(s, q).length > 12); } assert.equal(stueckBei(s, 100, 100), undefined); assert.equal(KASTEN.y * F, 784); assert.ok(B > 50);
});
test('Leere Plätze: Umriss nur, wo man die Insel kennt', () => {
  const s = neu(), b = (id: string): string => 'bild-' + id; assert.equal(fehlendeFunde(s, b).length, 12); const l = fehlendeTrophaeen(s, b); assert.equal(l.length, 18); assert.ok(l[0]!.bild); assert.equal(l.at(-1)!.bild, undefined); assert.ok(!l.some((q) => /Rabea|Nordkap/.test(q.wink)));
  s.z.reich = ['bluete']; assert.match(fehlendeTrophaeen(s, b).find((q) => q.id === 'troph-baer')!.wink, /Nordkap/); assert.equal(fehlendeKarten(s, (id) => id === 'wald').length, 10); zeigeWink('fund-ei'); assert.match(leerregal('K', 'Rat', fehlendeFunde(s, b)), /Bitte warm halten/); zeigeWink('fund-ei'); assert.match(leerregal('K', 'Rat', fehlendeFunde(s, b)), /Rat/); assert.equal(leerregal('K', 'Rat', []), '');
});
