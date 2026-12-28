// Der Alltag der Leute: Wege, Tagesablauf, Zahl der Leute und Worte
import { beforeEach, test } from 'node:test'; import assert from 'node:assert/strict';
import { Alltag, gehnetz, route, stunde } from '../src/pixel/alltag.ts'; import type { Lage, Netz } from '../src/pixel/alltag.ts';
import { DEF, WAREN } from '../src/pixel/daten.ts'; import type { Typ } from '../src/pixel/daten.ts';
import { ABENDS, HUT, KINDER, REGEN, STAUNEN, WACHE, namen, satz, worte } from '../src/pixel/dorfworte.ts'; import type { Fall } from '../src/pixel/dorfworte.ts';
import { B, EICHE, FLACH, TANNE } from '../src/pixel/karte.ts';
import { Spiel, neuerStand } from '../src/pixel/regeln.ts';

// Fester Würfel und feste Uhr: Wen es wohin zieht, wird gewürfelt, und das Wegenetz wächst je Schritt nur so lange, wie die echte Uhr erlaubt. Beides hinge sonst vom Glück und von der Last des Rechners ab
const wuerfel = (n: number) => (): number => { n = (n + 0x6d2b79f5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
beforeEach(() => { Math.random = wuerfel(7); performance.now = () => 0; });

const LAGE: Lage = { finster: 0, nass: 0, angst: false, winter: false, wind: 5, x0: 0, y0: 0, lb: B * 16, lh: B * 16 };
const dorf = (saat: number, runden: number): Spiel => { const s = new Spiel(neuerStand(saat)); s.z.burg = 5; s.z.land = []; for (let y = 2; y < 7; y++) for (let x = 2; x < 7; x++) s.z.land.push(y * 9 + x); s.ordne(); for (let r = 0; r < runden; r++) for (const t of ['haus', 'holzfaeller', 'steinbruch', 'hof', 'backhaus', 'markt', 'fischer', 'haus', 'kaserne', 'traeger'] as Typ[]) { for (const w of WAREN) s.z.w[w] = 1e12; const o = s.besterPlatz(t); if (o) s.baue(t, o.x, o.y); } return s; };
const netz = (s: Spiel, belegt = (_: number): boolean => false): Netz => { const g = gehnetz(s, [], belegt); for (;;) { const r = g.next(); if (r.done) return r.value; } };
/** Lässt die Uhr laufen, ohne dass das Spiel weitergeht */
const lebe = (s: Spiel, a: Alltag, sek: number, l: Partial<Lage> = {}, jedes?: () => void): void => { for (let i = 0; i < sek * 20; i++) { s.z.zeit += 0.05; a.schritt(s, 0.05, [], () => false, 1, { ...LAGE, ...l }); jedes?.(); } };
const uhr = (s: Spiel, u: number): void => { s.z.zeit = 3000 + u * 2.5 - 25; };

test('Der Tag hat fünf Teile, die Nacht liegt in der Dunkelheit', () => { assert.deepEqual([0, 39, 45, 60, 80, 95, 111, 113].map(stunde), ['arbeit', 'arbeit', 'mittag', 'nachmittag', 'abend', 'nacht', 'nacht', 'arbeit']); });
test('Das Wegenetz spart Häuser, Wasser, fremdes Land und Kleinkram aus, und fast jede Tür ist erreichbar', () => {
  for (const saat of [3, 9, 21]) { const s = dorf(saat, 6), n = netz(s); let offen = 0;
    for (let k = 0; k < B * B; k++) if (n.tief[k]) { const x = k % B, y = (k / B) | 0; assert.ok(!s.hausAuf(x, y) && !s.inBurg(x, y) && s.mein(x, y) && s.karte.boden[k]! > FLACH, `${saat}: ${x},${y}`); if (n.her[k]! >= 0) assert.equal(n.teil[n.her[k]!], n.teil[k]); }
    for (const h of s.z.haeuser) if ([0, 1].some((u) => n.tief[(h.y + 2) * B + h.x + u]) || [-1, 2].some((u) => n.tief[(h.y + 1) * B + h.x + u])) offen++; assert.ok(offen > s.z.haeuser.length * 0.9, `${offen} von ${s.z.haeuser.length}`);
    const k = n.treff[0]!; assert.ok(k); assert.ok(!netz(s, (q) => q === 60 * B + 45).tief[60 * B + 45]); }
});
test('Ein Weg führt nur über freie Felder und endet nie im Nichts', () => {
  const s = dorf(9, 6), n = netz(s), l = [...n.tief.keys()].filter((k) => n.tief[k]); let da = 0;
  for (let i = 0; i < 400; i++) { const a = l[(i * 7919) % l.length]!, b = l[(i * 104729 + 13) % l.length]!, w = route(n, a, b, n.px[a]!, n.py[a]!); if (!w) { assert.notEqual(n.teil[a], n.teil[b]); continue; } da++; let x = n.px[a]!, y = n.py[a]!; for (let j = 0; j < w.length; j += 2) { for (let q = 0; q <= 8; q++) { const u: number = x + ((w[j]! - x) * q) / 8, v: number = y + ((w[j + 1]! - y) * q) / 8, k: number = Math.floor(v / 16) * B + Math.floor(u / 16); assert.ok(n.tief[k], `${u},${v}`); } x = w[j]!; y = w[j + 1]!; } }
  assert.ok(da > 300, `${da}`);
});
test('An jedem Stamm geht es außen herum, egal von welcher Seite man kommt', () => {
  const rund = [-1, 1, -B, B, -B - 1, 1 - B, B - 1, B + 1]; let da = 0; const quer: string[] = [];
  for (const saat of [3, 9, 21]) { const n = netz(dorf(saat, 6)); for (let k = 0; k < B * B; k++) if (n.wald[k]) for (const p of rund) for (const q of rund) for (const [u, v] of [[2, 4], [14, 4], [2, 15], [14, 15]] as const) { const von = k + p, x0 = (von % B) * 16 + u, y0 = ((von / B) | 0) * 16 + v; if (p === q || !n.tief[von] || !n.tief[k + q]) continue; const w = route(n, von, k + q, x0, y0); if (!w) continue; da++;
    let x = x0, y = y0; for (let j = 0; j < w.length; j += 2) { const zx: number = w[j]!, zy: number = w[j + 1]!; for (let i = 0; i <= 20; i++) { const a = x + ((zx - x) * i) / 20, b = y + ((zy - y) * i) / 20, f = Math.floor(b / 16) * B + Math.floor(a / 16), h = b - Math.floor(b / 16) * 16; if (n.wald[f] && Math.abs(a - (f % B) * 16 - 8) <= 2 && h >= 11 && h <= 15) { quer.push(`${saat}: ${x0},${y0} nach ${k + q} bei ${a.toFixed(1)},${b.toFixed(1)}`); break; } } x = zx; y = zy; } } }
  assert.ok(da > 1000, `${da}`); assert.equal(quer.length, 0, `${quer.length} von ${da}, zuerst ${quer[0]}`);
});
test('Einen ganzen Tag lang läuft niemand durch Häuser, Burg, Wasser oder einen Stamm, und es sind nie mehr Leute als früher', () => {
  for (const saat of [3, 9, 21]) { const s = dorf(saat, 6), a = new Alltag(); uhr(s, 5); const vorher = JSON.stringify({ ...s.z, zeit: 0 }), z = s.z.haeuser.length, frueher = s.z.haeuser.reduce((q, h) => q + (z > 40 ? h.id % 2 : z > 24 || h.typ === 'haus' ? 1 : 2), 0); let meist = 0;
    lebe(s, a, 300, {}, () => { meist = Math.max(meist, a.sichtbar.length); for (const f of a.sichtbar) for (const p of f.hund ? [f, f.hund] : [f]) { const x = Math.floor(p.x / 16), y = Math.floor(p.y / 16), k = y * B + x, n = s.karte.natur[k]; assert.ok(!s.hausAuf(x, y) && !s.inBurg(x, y) && s.karte.boden[k]! > FLACH, `${saat}: ${f.ort} ${f.wohin} ${f.haus.typ} ${f.haus.x},${f.haus.y} bei ${p.x / 16},${p.y / 16} Boden ${s.karte.boden[k]} Haus ${!!s.hausAuf(x, y)} Hund ${p !== f} Weg ${f.weg.map((q) => (q / 16).toFixed(2))} ${f.i}`); if (n === EICHE || n === TANNE) assert.ok(Math.abs(p.x - x * 16 - 8) > 2 || p.y > y * 16 + 15 || p.y < y * 16 + 11, `Stamm ${p.x / 16},${p.y / 16} Hund ${p !== f} ${f.wohin} ${f.ort} Weg ${f.weg.map((q) => (q / 16).toFixed(2))} ${f.i}`); } });
    assert.ok(meist > 3 && meist <= frueher, `${meist} von ${frueher}`); assert.equal(JSON.stringify({ ...s.z, zeit: 0 }), vorher, 'nichts davon steht im Spielstand'); }
});
test('Nachts ist nur die Wache unterwegs, bei Regen und Gefahr gehen alle hinein', () => {
  const s = dorf(9, 6), a = new Alltag(); uhr(s, 30); lebe(s, a, 20); assert.ok(a.sichtbar.length > 5, `${a.sichtbar.length} von ${a.leute.length}: ` + a.leute.map((f) => f.ort + f.wohin + f.haus.typ + a.netz!.tief[(f.haus.y + 2) * B + f.haus.x]).join()); uhr(s, 78); lebe(s, a, 72, { finster: 0.6 }); assert.ok(a.sichtbar.length <= 3 && a.sichtbar.every((f) => f.wache && f.laterne), a.sichtbar.map((f) => [f.wache, f.laterne, f.ort, f.wohin, f.art, f.da, f.x / 16, f.y / 16, f.haus.x, f.haus.y].join()).join(' | '));
  uhr(s, 20); lebe(s, a, 25); const vor = a.sichtbar.length; lebe(s, a, 3, { nass: 1 }); assert.ok(a.sichtbar.some((f) => f.eil && f.regen), 'sie laufen'); lebe(s, a, 30, { nass: 1 }); assert.ok(a.sichtbar.length < vor / 2, `${a.sichtbar.length} von ${vor}`);
  uhr(s, 20); lebe(s, a, 25); lebe(s, a, 40, { angst: true }); assert.equal(a.sichtbar.length, 0);
});
test('Ein neues Haus wird bestaunt, höchstens von dreien', () => {
  const s = dorf(9, 5), a = new Alltag(); uhr(s, 20); lebe(s, a, 30); for (const w of WAREN) s.z.w[w] = 1e12; const o = s.besterPlatz('haus')!; assert.equal(s.baue('haus', o.x, o.y), null); const h = s.z.haeuser.at(-1)!; a.gebaut(h); let st = 0, da = 0; for (let i = 0; i < 400; i++) { s.z.zeit += 0.05; a.schritt(s, 0.05, [], () => false, 2, LAGE); const l = a.leute.filter((f) => f.wohin === 'staunen'); st = Math.max(st, l.length); da = Math.max(da, l.filter((f) => f.ort === 'dort').length); } assert.ok(st > 0 && st <= 3, `${st}`); assert.ok(da > 0);
});
test('Auch bei anderem Würfelglück kommt immer jemand beim neuen Haus an, und nie mehr als drei', () => {
  for (let wurf = 1; wurf <= 10; wurf++) { Math.random = wuerfel(wurf); const s = dorf(9, 5), a = new Alltag(); uhr(s, 20); lebe(s, a, 30); for (const w of WAREN) s.z.w[w] = 1e12; const o = s.besterPlatz('haus')!; assert.equal(s.baue('haus', o.x, o.y), null); a.gebaut(s.z.haeuser.at(-1)!); let st = 0, da = 0;
    for (let i = 0; i < 800; i++) { s.z.zeit += 0.05; a.schritt(s, 0.05, [], () => false, 2, LAGE); const l = a.leute.filter((f) => f.wohin === 'staunen'); st = Math.max(st, l.length); da = Math.max(da, l.filter((f) => f.ort === 'dort').length); } assert.ok(st > 0 && st <= 3, `Wurf ${wurf}: ${st} unterwegs`); assert.ok(da > 0, `Wurf ${wurf}: keiner kam an`); }
});
test('Worte passen zur Lage, jeder Beruf hat seinen Satz, Gedankenstriche gibt es nicht', () => {
  const q: Fall = { art: 'mann', typ: 'hof', std: 'arbeit', nass: false, winter: false, wache: false, wohin: 'gang' };
  assert.equal(worte({ ...q, wohin: 'hut' }), HUT); assert.equal(worte({ ...q, wohin: 'staunen' }), STAUNEN); assert.equal(worte({ ...q, nass: true }), REGEN); assert.equal(worte({ ...q, art: 'kind' }), KINDER); assert.equal(worte({ ...q, wache: true, std: 'nacht' }), WACHE); assert.ok(ABENDS.every((t) => worte({ ...q, std: 'abend' }).includes(t)));
  for (const typ of Object.keys(DEF) as Typ[]) for (const t of worte({ ...q, typ, winter: true, std: 'mittag' })) assert.ok(!/[–—]/.test(t) && t.length < 60, t); let vor = ''; for (let i = 0; i < 60; i++) { const t = satz(q); assert.notEqual(t, vor); vor = t; } for (let i = 0; i < 99; i++) assert.ok(namen(i, i % 2 === 0));
});
test('Aus einem eingebauten Haus gehen die Leute durch das nächste Haus mit Ausgang', () => {
  const s = dorf(9, 6), a = new Alltag(), innen = s.z.haeuser.find((h) => [[2, 0], [-2, 0], [0, 2], [0, -2], [2, 2], [-2, 2], [2, -2], [-2, -2]].every(([u, v]) => !s.inBurg(h.x + u!, h.y + v!) && !s.inBurg(h.x + u! + 1, h.y + v! + 1)))!;
  s.z.haeuser = s.z.haeuser.filter((h) => h === innen || Math.max(Math.abs(h.x - innen.x), Math.abs(h.y - innen.y)) > 3); for (const v of [-2, 0, 2]) for (const u of [-2, 0, 2]) if (u || v) s.z.haeuser.push({ id: ++s.z.nr, typ: 'haus', x: innen.x + u, y: innen.y + v, st: 1 }); s.ordne();
  uhr(s, 5); lebe(s, a, 2); const p = a as unknown as { netz: Netz; tuer(h: unknown): number; eigeneTuer(h: unknown): number; schwelle(h: unknown): [number, number] }; assert.ok(p.netz); assert.equal(p.eigeneTuer(innen), -1);
  const k = p.tuer(innen); assert.ok(k >= 0, 'kein Ausgang'); assert.ok(p.netz.tief[k]); assert.ok(p.netz.teil.filter((q) => q === p.netz.teil[k]).length >= 12); const [x, y] = p.schwelle(innen); assert.ok(Math.hypot(x / 16 - innen.x, y / 16 - innen.y) < 13);
});
