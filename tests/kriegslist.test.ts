// Rabeas Kriegslisten: Sie antwortet auf deine Gewohnheit, und gegen jede List hilft ein einfaches Mittel
import assert from 'node:assert/strict'; import test from 'node:test';
import { GEGNER, neueRivalin } from '../src/pixel/gegner.ts'; import type { Kampf } from '../src/pixel/gegner.ts';
import { HEIMAT, festung, neuerFeldzug, stuecke } from '../src/pixel/festland.ts';
import { HEBT, LISTEN, LIST_ANGRIFFE, planGegen, reihe, schauZu, zugziel } from '../src/pixel/kriegslist.ts'; import type { List } from '../src/pixel/kriegslist.ts';
import { Spiel, lade, neuerStand } from '../src/pixel/regeln.ts';
const nr = (id: string): number => GEGNER.findIndex((g) => g.id === id), R2 = nr('rabea2'), R3 = nr('rabea3');
/** Auf dem Festland, mit Wehr der Stufe st */
function fest(st = 19): Spiel { const z = neuerStand(3); z.insel = 'fest'; z.lauf = 12; z.wegfrei = true; z.lehre = false; z.feld = { ...neuerFeldzug(), rabea: neueRivalin(0) }; z.land = stuecke(HEIMAT); z.unheilAb = z.fallAb = z.kampfAb = 1e15; z.erbe = { klinge: st, turm: st - 1, wall: st }; const s = new Spiel(z); s.ordne(); return s; }
const beginn = (s: Spiel, n: number): Kampf => { s.z.kampf = { nr: n, tobt: false, leben: 1, weg: 0, burg: 1, aus: false, dinge: [], naechst: 6, a: 0 }; assert.equal(s.stelleDich(), null); return s.z.kampf!; };
const kampf = (n: number, m: Partial<Kampf>): Kampf => ({ nr: n, tobt: true, leben: 0, weg: 1, burg: 1, aus: false, dinge: [], naechst: 6, a: 0, ...m });
/** Vier Handgriffe je Sekunde. klug: kennt das Gegenmittel */
function spiele(s: Spiel, klug: boolean): boolean { for (let t = 0; t < 1600; t++) { s.schritt(0.25); const k = s.z.kampf; if (!k) return true; if (k.aus) return false; const a = GEGNER[k.nr]!.angriffe, d = (klug ? k.dinge.find((q) => a[q.a]!.list) : undefined) ?? k.dinge[0]; if (d) s.triff(d); else if (!klug || !s.schild()) s.schlage(); } return false; }

test('Beim ersten Kampf schaut Rabea nur zu, danach antwortet sie auf die stärkste Gewohnheit', () => {
  for (const [m, list] of [[{ hand: 90, bogen: 10, burg: 80 }, 'schild'], [{ hand: 10, bogen: 90, burg: 80 }, 'dach'], [{ hand: 30, bogen: 30, burg: 5 }, 'leiter']] as [Partial<Kampf>, List][]) {
    const r = neueRivalin(0); assert.equal(planGegen(r, nr('rabea1'), 'rabea1'), undefined); assert.equal(planGegen(r, nr('vogel'), 'vogel'), undefined); schauZu(r, kampf(nr('rabea1'), m), 100, 100); assert.equal(planGegen(r, R2, 'rabea2'), list);
    r.schau = { hand: 0, bogen: 0, mauer: 0 }; assert.equal(planGegen(r, R2, 'rabea2'), list, 'bis zum Sieg bleibt sie dabei'); schauZu(r, kampf(R2, { ...m, aus: true }), 100, 100); assert.equal(r.plan!.fehl, 1); assert.notEqual(planGegen(r, R3, 'rabea3'), list, 'dann kommt etwas Neues'); assert.equal(r.plan!.fehl, 0);
  }
  const s = fest(); assert.equal(beginn(s, nr('rabea1')).list, undefined); assert.ok(s.z.feld!.rabea); assert.ok(beginn(s, R2).list);
});
test('Der Schild wirft Schläge auf die Burg zurück, aber nur solange er oben ist', () => {
  const s = fest(); s.z.feld!.rabea!.schau = { hand: 1, bogen: 0, mauer: 0 }; const k = beginn(s, R2); assert.equal(k.list, 'schild'); k.leben = 1e30; k.a = 1; k.naechst = 0.1; s.schritt(0.2); assert.ok(k.schild); assert.equal(k.dinge.length, 0);
  let l = k.leben = s.hieb() * 100; s.schlage(); assert.ok(k.leben < l, 'solange sie ihn hebt, zählt der Schlag'); s.schritt(HEBT); assert.ok(s.schild()); l = k.leben; const b = k.burg; s.schlage(); assert.equal(k.leben, l); assert.ok(k.burg < b); assert.equal(k.prall, 1); k.leben = 1e30; k.naechst = 99; for (let i = 0; i < 40; i++) s.schritt(0.25); assert.ok(!s.schild()); l = k.leben = 1e9; s.schlage(); assert.ok(k.leben < l);
});
test('Gegen jede List hilft ihr Gegenmittel deutlich, und niemand sitzt fest', () => {
  for (const a of LIST_ANGRIFFE) { assert.ok(LISTEN[a.list!].rat); if (!a.prallt) assert.ok(a.zahl * a.schlaege < 4 * a.dauer, a.bild); } for (const g of GEGNER) for (const l of ['schild', 'dach', 'leiter', undefined] as const) assert.equal(reihe(g.angriffe, l).filter((a) => a.list).length, l && /^rabea[23]$/.test(g.id) ? 1 : 0);
  for (const n of [R2, R3]) for (const list of ['schild', 'dach', 'leiter'] as List[]) { const mit = (st: number, klug: boolean): boolean => { const s = fest(st); s.z.feld!.rabea!.plan = { nr: n, list, fehl: 0 }; beginn(s, n); return spiele(s, klug); }; assert.ok(mit(20, true), `${GEGNER[n]!.id} ${list}`); assert.ok(mit(24, false), 'mit genug Wehr geht es auch ohne Einsicht'); }
});
test('Ihre Züge richten sich nach dir: dort, wo du baust, und vor der Festung, die du als Nächste angreifen kannst', () => {
  const s = fest(), f = s.z.feld!; f.frei = [HEIMAT, 1, 3]; s.z.land = f.frei.flatMap(stuecke); s.ordne(); const o = festung(3); s.z.haeuser.push({ id: 1, typ: 'haus', x: o.x - 5, y: o.y - 5, st: 1 } as Spiel['z']['haeuser'][number]); for (let i = 0; i < 20; i++) assert.equal(zugziel(s, 'ueberfall', [1, 3]), 3);
  s.z.hier.auftrag = 99; const l = [0, 2, 8]; for (let i = 0; i < 20; i++) assert.equal(zugziel(s, 'schanze', l), 8);
  s.z.haeuser = []; const r = s.rivalin()!; let alt = ''; for (let i = 0; i < 30; i++) { r.ab = 0; r.zug = null; s.sekunde(); assert.ok(r.zug); assert.notEqual((r.zug as { art: string }).art, alt, 'nicht zweimal dasselbe'); alt = (r.zug as { art: string }).art; }
});
test('List und Beobachtung überstehen Speichern, Unsinn fällt heraus', () => {
  const s = fest(); s.z.feld!.rabea!.schau = { hand: 0.8, bogen: 0.2, mauer: 0.4 }; beginn(s, R2); const t = lade(s.speichere())!; assert.equal(t.z.kampf!.list, 'schild'); assert.deepEqual(t.z.feld!.rabea!.plan, s.z.feld!.rabea!.plan); assert.deepEqual(t.z.feld!.rabea!.schau, s.z.feld!.rabea!.schau);
  const q = JSON.parse(s.speichere()); q.kampf.list = 'quatsch'; q.kampf.schild = { ab: 'x' }; q.kampf.prall = null; q.feld.rabea.plan = { nr: 1 }; q.feld.rabea.schau = [3]; const u = lade(JSON.stringify(q))!; assert.equal(u.z.kampf!.list, undefined); assert.equal(u.z.feld!.rabea!.plan, undefined); assert.equal(u.z.feld!.rabea!.schau, undefined); for (let i = 0; i < 40; i++) { u.schritt(0.5); u.schlage(); } assert.ok(!u.z.kampf || Number.isFinite(u.z.kampf.leben));
});
