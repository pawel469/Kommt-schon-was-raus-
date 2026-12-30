import assert from 'node:assert/strict'; import { test } from 'node:test';
import { B, BUSCH, EICHE, FELS, TANNE, MITTE, stueckVon } from '../src/pixel/karte.ts';
import { Spiel, lade, neuerStand } from '../src/pixel/regeln.ts';
import { RAT, bestWehr, heileSpuren, uebung } from '../src/pixel/spuren.ts';
import { GEGNER, WER } from '../src/pixel/gegner.ts';
import { sage, stelleSprache } from '../src/pixel/sprache.ts';

/** Verliert auf der ersten Insel gegen Wesen nr */
const verliere = (s: Spiel, nr: number): void => { s.brichAuf(); s.z.kampf = { nr, tobt: true, leben: 50, weg: 1, burg: 0, aus: true, dinge: [], naechst: 9, a: 0 }; assert.equal(s.nochmal(), null); };
const zaehle = (s: Spiel, ...arten: number[]): number => s.karte.natur.reduce((n, q) => n + (arten.includes(q) ? 1 : 0), 0);
const daheim = (s: Spiel, ...arten: number[]): number => s.karte.natur.reduce((n, q, k) => n + (arten.includes(q) && stueckVon(k % B, (k / B) | 0) === MITTE ? 1 : 0), 0);

test('jedes Naturwesen verändert die Insel auf seine Art, und der Anfang bleibt spielbar', () => {
  for (let saat = 1; saat <= 25; saat++) for (const [nr, arten, mehr] of [[0, [BUSCH], 1], [1, [EICHE, TANNE], -1], [2, [FELS], 1], [3, [EICHE, TANNE], 1]] as const) {
    const s = new Spiel(neuerStand(saat)), boden = s.karte.boden.slice(), vor = zaehle(s, ...arten); verliere(s, nr); assert.ok((zaehle(s, ...arten) - vor) * mehr > 0, `Saat ${saat}, Wesen ${nr}`); assert.deepEqual(s.karte.boden, boden);
    for (let i = 0; i < 4; i++) verliere(s, nr); assert.equal(s.z.spuren.nr.length, 4); assert.ok(daheim(s, EICHE, TANNE) >= 4 && daheim(s, FELS) >= 3, `Saat ${saat}: zu wenig zum Sammeln`);
    assert.ok(s.besterPlatz('holzfaeller') && s.besterPlatz('steinbruch') && s.besterPlatz('haus'));
  }
});
test('Spuren überstehen das Speichern, gelten nur auf derselben ersten Insel, und die Ruine bleibt, wo sie war', () => {
  const s = new Spiel(neuerStand(7)), wo = [s.z.ruine!.x, s.z.ruine!.y]; s.z.ruine!.st = 1; s.z.haeuser.push({ id: 1, typ: 'haus', x: 40, y: 41, st: 1 }); verliere(s, 2); assert.deepEqual([s.z.ruine!.x, s.z.ruine!.y], wo); assert.deepEqual(s.z.spuren.mauern, [[40, 41]]);
  const t = lade(s.speichere())!; assert.deepEqual(t.z.spuren, s.z.spuren); assert.deepEqual(t.karte.natur, s.karte.natur);
  s.brichAuf(); s.z.ruhm = 1e9; assert.equal(s.neuanfang(1, 99), null); assert.deepEqual(s.z.spuren, { nr: [], mauern: [] }); assert.deepEqual(s.karte.natur, new Spiel(neuerStand(99)).karte.natur);
});
test('die Strohpuppe steht, bis ihr Wesen bezwungen ist, und der Baum nennt einen Zweig der Wehr', () => {
  const s = new Spiel(neuerStand(3)); assert.equal(uebung(s), -1); verliere(s, 1); assert.equal(uebung(s), 1); assert.ok(RAT[1]); assert.equal(bestWehr(s), 'klinge'); assert.deepEqual(s.z.erbe, {}); s.z.wacht = 2; assert.equal(uebung(s), -1);
});
test('alte und beschädigte Spielstände werden heil', () => {
  const alt = JSON.parse(new Spiel(neuerStand(5)).speichere()); delete alt.spuren; assert.deepEqual(lade(JSON.stringify(alt))!.z.spuren, { nr: [], mauern: [] });
  assert.deepEqual(heileSpuren({ nr: [1, 'x', 17, -1, 3], mauern: [[1, 2], [3], [999, 1], null] }), { nr: [1, 3], mauern: [[1, 2]] }); assert.deepEqual(lade(JSON.stringify({ ...alt, spuren: 5 }))!.z.spuren.nr, []);
});
test('Auch der Alte Hain pflanzt vor das Grenzmal keinen Baum', () => {
  for (let saat = 1; saat <= 60; saat++) { const z = neuerStand(saat); z.lauf = 2; z.spuren = { nr: [3], mauern: [] }; const s = new Spiel(z); for (let y = 49; y < 51; y++) for (let x = 46; x < 50; x++) assert.ok(![EICHE, TANNE].includes(s.karte.natur[y * B + x]!), `Saat ${saat}: Baum auf ${x}/${y}`); }
});
test('Niederlage: jedes Wesen steht mit Artikel im Satz, in jeder Sprache', () => {
  for (const l of ['de', 'en', 'es', 'fr'] as const) { stelleSprache(l); for (const g of GEGNER) { if (g.id === 'woelfe') continue; const wer = WER[g.id] ?? g.name; assert.match(wer, /^(Der|Die|Das|Rabea) /); const t = sage(`${wer} hat die Burg überrannt.`); if (l !== 'de') assert.ok(!/ hat | überrannt/.test(t), `${l}: ${t}`); } } stelleSprache('de');
});
