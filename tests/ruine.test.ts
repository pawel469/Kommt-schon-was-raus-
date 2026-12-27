import { test } from 'node:test';
import assert from 'node:assert/strict';
import { orte, ortsfest } from '../src/pixel/eigenart.ts';
import { hindernis } from '../src/pixel/huerden.ts';
import { B, FLACH, MITTE, baueKarte, ringVon, stueckVon } from '../src/pixel/karte.ts';
import { ortfelder } from '../src/pixel/orte.ts';
import { traegerWeit } from '../src/pixel/pruefungen.ts';
import { INSELN } from '../src/pixel/reich.ts';
import { Spiel, lade, neuerStand } from '../src/pixel/regeln.ts';
import { RUINEN, RUINE_B, RUINE_H, SCHRITTE, WIRKUNGEN, erbeRuine, ruineOffen, ruinenort, ruinenZeit, setzeInstand, waehleWirkung, wirkt } from '../src/pixel/ruine.ts';

/** Insel mit eigenem Ruinenland und einem Markt */
function auf(insel = '', saat = 5): Spiel {
  const z = neuerStand(saat); z.insel = insel; const s = new Spiel(z); z.land.push(stueckVon(z.ruine!.x, z.ruine!.y)); for (const w in z.w) z.w[w as 'holz'] = 1e9; s.ordne();
  const o = s.besterPlatz('markt')!; z.haeuser.push({ id: ++z.nr, typ: 'markt', x: o.x, y: o.y, st: 1 }); s.ordne(); return s;
}
const fertig = (s: Spiel): void => { for (let i = 0; i < SCHRITTE; i++) assert.equal(setzeInstand(s), null); };
const mit = (id: keyof typeof WIRKUNGEN): Spiel => { const q = RUINEN.find((r) => r.wahl.includes(id))!, s = auf(q.id === 'heim' ? '' : q.id); fertig(s); assert.equal(waehleWirkung(s, id), null); return s; };

test('Ruine: Jede Insel hat ein eigenes Bauwerk mit zwei verschiedenen Wirkungen, und jede Wirkung kommt vor', () => {
  assert.deepEqual(RUINEN.map((q) => q.id).sort(), ['heim', 'fest', ...INSELN.map((q) => q.id)].sort()); assert.equal(new Set(RUINEN.map((q) => q.name)).size, RUINEN.length);
  for (const q of RUINEN) assert.notEqual(q.wahl[0], q.wahl[1]); for (const w in WIRKUNGEN) assert.ok(RUINEN.some((q) => q.wahl.includes(w as never)), w);
});
test('Ruine: Sie steht auf trockenem Land direkt neben dem Startland und nichts wird darauf gebaut', () => {
  for (const q of RUINEN) for (const saat of [1, 2, 3, 77]) {
    const z = neuerStand(saat); z.insel = q.id === 'heim' ? '' : q.id; const s = new Spiel(z), r = z.ruine!; assert.ok(r, q.id); const p = stueckVon(r.x, r.y); assert.notEqual(p, MITTE); assert.equal(ringVon(p), 1); assert.equal(hindernis(s, p), null); assert.equal(stueckVon(r.x + RUINE_B - 1, r.y + RUINE_H - 1), p);
    z.land.push(p); for (let v = 0; v < RUINE_H; v++) for (let u = 0; u < RUINE_B; u++) { assert.ok(s.karte.boden[(r.y + v) * B + r.x + u]! > FLACH); assert.equal(s.karte.natur[(r.y + v) * B + r.x + u], 0); assert.ok(s.inBurg(r.x + u, r.y + v)); assert.notEqual(s.baubar('haus', r.x + u, r.y + v), null); }
  }
});
test('Ruine: Aus einem verdorbenen Spielstand steht sie nie im See, auf der Burg oder über zwei Stücken Land', () => {
  for (const q of RUINEN) for (const saat of [1, 9, 40]) {
    const z = neuerStand(saat); z.insel = q.id === 'heim' ? '' : q.id; const { boden } = baueKarte(saat, z.insel), nass: [number, number][] = []; for (let y = 32; y < 58; y++) for (let x = 32; x < 58; x++) if (boden[y * B + x]! <= FLACH) nass.push([x, y]);
    for (const [x, y] of [...nass.filter((_, i) => i % 25 === 0), [44, 44], [48, 38]] as [number, number][]) { z.ruine = { x, y, st: 2, wahl: '', preis: null }; const r = new Spiel(z).z.ruine!; assert.equal(r.st, 2); assert.notDeepEqual([r.x, r.y], [x, y]); assert.notEqual(stueckVon(r.x, r.y), MITTE); for (let v = 0; v < RUINE_H; v++) for (let u = 0; u < RUINE_B; u++) assert.ok(boden[(r.y + v) * B + r.x + u]! > FLACH); }
  }
});
test('Boden: Besondere Orte, Hügel, Steine und Strohpuppe liegen trocken, und kein besonderer Ort liegt unter etwas Festem', () => {
  for (const q of RUINEN) for (let saat = 1; saat < 9; saat++) {
    const z = neuerStand(saat * 7919); z.insel = q.id === 'heim' ? '' : q.id; const s = new Spiel(z), trocken = (x: number, y: number): boolean => s.karte.boden[y * B + x]! > FLACH, da = ortfelder(s.karte, z.saat, z.insel, !!z.feld, (x, y) => ortsfest(s, x, y)); assert.ok(da.some((n) => n)); assert.ok(trocken(42, 48) && trocken(43, 47) && trocken(43, 48));
    da.forEach((n, k) => { if (n) { assert.ok(trocken(k % B, (k / B) | 0)); assert.ok(!ortsfest(s, k % B, (k / B) | 0), `${q.id} ${z.saat}`); } });
    for (const o of orte(s)) if (o.art !== 'schwarm') for (let v = 0; v < (o.art === 'huegel' ? 3 : 1); v++) for (let u = 0; u < (o.art === 'huegel' ? 3 : 1); u++) assert.ok(trocken(o.x + u, o.y + v)); else assert.ok(!trocken(o.x, o.y));
  }
});
test('Ruine: Erst Land und Markt, dann drei Schritte mit festem Preis, dann eine Wahl', () => {
  const z = neuerStand(5), s = new Spiel(z); assert.equal(ruineOffen(s), false); assert.notEqual(setzeInstand(s), null); ruinenZeit(s); assert.equal(z.ruine!.preis, null);
  const t = auf(), r = t.z.ruine!; ruinenZeit(t); const p = { ...r.preis! }; assert.ok(p.holz! >= 400 && p.stein! >= 300); t.z.w.holz = p.holz! - 1; assert.notEqual(setzeInstand(t), null); assert.equal(r.st, 0); t.z.w.holz = p.holz! + 7; assert.equal(setzeInstand(t), null); assert.equal(t.z.w.holz, 7); assert.equal(r.st, 1);
  t.z.w.holz = 1e9; assert.notEqual(waehleWirkung(t, 'halb'), null); assert.equal(setzeInstand(t), null); assert.deepEqual(t.z.ruinen, []); const vor = t.global(); assert.equal(setzeInstand(t), null); assert.deepEqual(t.z.ruinen, ['heim']); assert.ok(Math.abs(t.global() / vor - 1.01) < 1e-9); assert.notEqual(setzeInstand(t), null);
  assert.notEqual(waehleWirkung(t, 'frei'), null); assert.equal(waehleWirkung(t, 'halb'), null); assert.notEqual(waehleWirkung(t, 'hand'), null); assert.equal(r.wahl, 'halb');
});
test('Ruine: Was die Wirkungen tun', () => {
  const g = mit('grund'); g.z.burg = 6; assert.ok(g.startStufe('haus') >= 10); assert.equal(auf().startStufe('haus'), 1);
  const b = mit('halb'), mal = b.typKraft('saegewerk'), roh = b.typKraft('holzfaeller'); assert.equal(b.bedarf(), 0.5); b.z.ruine!.wahl = ''; assert.ok(Math.abs(mal / b.typKraft('saegewerk') - 1.25) < 1e-9); assert.equal(roh, b.typKraft('holzfaeller')); assert.equal(auf().bedarf(), 1);
  const h = mit('hand'), k = h.karte.natur.findIndex((n, i) => n > 0 && n < 4 && h.mein(i % B, (i / B) | 0) && !h.hausAuf(i % B, (i / B) | 0)); assert.ok(k >= 0); for (let i = 0; i < 20; i++) h.sammle(k % B, (k / B) | 0); assert.ok(!h.leerBis(k % B, (k / B) | 0));
  const w = mit('weit'); assert.equal(traegerWeit(w.z), 2 * traegerWeit(neuerStand(1)));
  const l = mit('lage'); for (let i = 0; i < 40; i++) assert.ok(l.lage('holzfaeller', 41 + (i % 8), 41 + (i >> 3)) >= 1.5);
  const f = mit('frei'); f.z.ruine!.wahl = ''; const zu = [31, 39, 41, 49].filter((p) => hindernis(f, p)); assert.ok(zu.length > 0); f.z.ruine!.wahl = 'frei'; for (const p of zu) { assert.equal(hindernis(f, p), null); assert.ok(hindernis(f, p, true)); }
  { const p = zu.find((q) => f.kaufbar(q))!, texte: string[] = []; f.ereignis = ((a: string) => { texte.push(a); }) as typeof f.ereignis; assert.equal(f.kaufeLand(p), null); assert.ok(texte.includes('huerde')); } // was hinter dem Hindernis lag, gibt es trotzdem
  { const summe = (): number => Object.values(f.landPreis(31)).reduce((a, b) => a + b, 0), halb = summe(); f.z.ruine!.wahl = ''; const ganz = summe(); f.z.ruine!.wahl = 'frei'; assert.ok(Math.abs(halb - ganz / 2) <= 3 + ganz * 0.01, `${halb} statt ${ganz / 2}`); } // und es kostet nur die Hälfte
  const d = mit('dicht'), m = d.z.haeuser[0]!, eng = [[2, 0], [-2, 0], [0, 2], [0, -2]].map(([a, b]) => [m.x + a!, m.y + b!] as const), wieviel = (): number => eng.filter(([x, y]) => d.baubar('haus', x, y) === null).length; assert.ok(wieviel() > 0); d.z.ruine!.wahl = ''; assert.equal(wieviel(), 0);
});
test('Ruine: Im nächsten Lauf steht sie noch, gewählt wird neu, und in Prüfungen gibt es keine', () => {
  const s = auf(); setzeInstand(s); assert.equal(erbeRuine(s.z, '')!.st, 1); assert.equal(erbeRuine(s.z, 'ring'), null); setzeInstand(s); setzeInstand(s); assert.equal(waehleWirkung(s, 'hand'), null); s.z.ruhm = 1e12; assert.equal(s.neuanfang(0, 9), null);
  assert.equal(s.z.ruine!.st, SCHRITTE); assert.equal(s.z.ruine!.wahl, ''); assert.ok(s.z.ruine!.x >= 0); assert.deepEqual(s.z.ruinen, ['heim']); assert.equal(wirkt(s.z, 'hand'), false);
});
test('Ruine: Alte und beschädigte Spielstände laden', () => {
  const s = auf(); setzeInstand(s); const neu = lade(JSON.stringify(s.z))!; assert.deepEqual(neu.z.ruine, s.z.ruine);
  const alt = JSON.parse(JSON.stringify(s.z)); delete alt.ruine; delete alt.ruinen; const t = lade(JSON.stringify(alt))!; assert.equal(t.z.ruine!.st, 0); assert.deepEqual(t.z.ruinen, []);
  // Wo die Ruine stünde, hat man schon gebaut: Sie weicht aus
  const h = { id: 999, typ: 'haus', x: t.z.ruine!.x, y: t.z.ruine!.y, st: 1 }, u = lade(JSON.stringify({ ...alt, haeuser: [...alt.haeuser, h] }))!, r = u.z.ruine!; assert.ok(u.z.haeuser.some((q) => q.id === 999)); for (let v = 0; v < RUINE_H; v++) for (let a = 0; a < RUINE_B; a++) assert.equal(u.hausAuf(r.x + a, r.y + v), undefined);
  const k = lade(JSON.stringify({ ...alt, ruine: { x: -4, y: 'a', st: 9 }, ruinen: ['heim', 'heim', 'quatsch'] }))!; assert.equal(k.z.ruine!.st, 0); assert.deepEqual(k.z.ruinen, ['heim']); assert.equal(ruinenort('gibtsnicht').id, 'heim'); assert.ok(baueKarte(1, ''));
});
