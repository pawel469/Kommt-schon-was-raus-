// Wildnis: Funde, freie Dörfer, Räuber, Wölfe und Kundschafter
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Welt } from '../src/sim/welt.ts';
import { W, istSoldat } from '../src/sim/daten.ts';
import { KARTEN } from '../src/sim/karte.ts';
import { BANDE, GABENZEIT, TREUE, lebende } from '../src/sim/wildnis.ts';
import type { Ort, Ortsart } from '../src/sim/wildnis.ts';
import { lade, speichere } from '../src/sim/spielstand.ts';
import { stelleFertig } from '../src/sim/wirtschaft.ts';

const neu = (saat = 3, art: 'flusstal' | 'seenland' | 'hochland' = 'seenland'): Welt => Welt.neu({ art, saat, ziel: 'endlos', voelker: [{ ki: null, stamm: 0 }] });
const lauf = (w: Welt, n: number): void => { for (let i = 0; i < n; i++) w.schritt(); };
const ort = (w: Welt, art: Ortsart): Ort => { const s = w.starts[0]!, l = w.orte.filter((o) => o.art === art).sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y)); assert.ok(l[0], art); return l[0]!; };
const hin = (w: Welt, id: number, o: { x: number; y: number }, r = 2): void => { const u = w.einheiten.get(id)!, p = w.freiesFeldNahe(o.x, o.y + r, 1); u.x = u.zx = p % w.b; u.y = u.zy = (p / w.b) | 0; u.t = 0; u.weg = []; u.tun = null; };

test('Auf jeder Karte gibt es alles, gerecht verteilt', () => {
  for (const k of KARTEN) for (const n of [2, 4]) for (let saat = 1; saat <= 4; saat++) {
    const w = Welt.neu({ art: k.id, saat, voelker: Array.from({ length: n }, () => ({ ki: 0 })) }), je = (a: Ortsart): number => w.orte.filter((o) => o.art === a).length;
    const wo = `${k.id} ${n} ${saat}: ${je('fund')} ${je('dorf')} ${je('raeuber')} ${je('wolf')}`;
    assert.ok(je('fund') >= n && je('dorf') === n && je('raeuber') === n, wo);
    for (const a of ['fund', 'dorf', 'raeuber', 'wolf'] as const) assert.equal(je(a) % n, 0, wo);
  }
  assert.equal(Welt.neu({ art: 'flusstal', saat: 1, kapitel: 0, voelker: [{ ki: null }] }).orte.length, 0);
});
test('Wer einen Fund erreicht, bekommt ihn, und zwar nur einmal', () => {
  const w = neu(), o = ort(w, 'fund'), b = w.burgVon(0)!; o.fund = 1;
  const u = [...w.einheiten.values()].find((q) => q.beruf === 'kundschafter')!, vor = b.aus[W.gold]!;
  assert.equal(w.befehl(0, { a: 'schicke', ids: [u.id], x: o.x, y: o.y, frei: false }), '');
  lauf(w, 1200); assert.ok(o.leer); assert.equal(b.aus[W.gold], vor + 4);
  assert.ok(o.gesehen & 1);
});
test('Der Kundschafter sucht nach der Ankunft selbst weiter und kommt heim', () => {
  const w = neu(5), u = [...w.einheiten.values()].find((q) => q.beruf === 'kundschafter')!, z = (): number => w.entdeckt.reduce((s, q) => s + (q & 1), 0), vor = z(), b = w.burgVon(0)!;
  w.befehl(0, { a: 'schicke', ids: [u.id], x: b.tx + 12, y: b.ty + 6, frei: false }); lauf(w, 6000);
  assert.ok(z() > vor * 1.8, `${vor} ${z()}`); assert.equal(u.tun, null);
});
test('Drei erfüllte Wünsche machen ein freies Dorf zum Verbündeten', () => {
  const w = neu(), o = ort(w, 'dorf'), b = w.burgVon(0)!; o.gesehen = 1;
  const leute = w.zaehleLeute(0).gesamt;
  for (const m of [W.brett, W.stein, W.fisch, W.brot, W.fleisch, W.kohle, W.bier]) b.aus[m] = 40;
  for (let i = 0; i < 40 && o.freund < 0; i++) { w.befehl(0, { a: 'schenken', o: o.id }); lauf(w, 300); }
  assert.equal(o.treue[0], TREUE); assert.equal(o.freund, 0); assert.ok(w.zaehleLeute(0).gesamt >= leute + 8);
  assert.equal(w.land[w.i(o.x, o.y)], 0); assert.ok(b.resv.every((r) => r >= 0));
  o.kann = W.eisen; const vor = b.aus[W.eisen]!; lauf(w, GABENZEIT + 10); assert.ok(b.aus[W.eisen]! > vor);
});
test('Neun Soldaten besiegen ein Räuberlager und bekommen die Beute', () => {
  const w = neu(), o = ort(w, 'raeuber'), b = w.burgVon(0)!, gold = b.aus[W.gold]!;
  for (let i = 0; i < 4; i++) w.neueEinheit('schwert', 0, b.tx, b.ty + 2);
  const l = [...w.einheiten.values()].filter((u) => istSoldat(u.beruf) && !u.innen); assert.equal(lebende(o), BANDE.raeuber.leute);
  for (const u of l) hin(w, u.id, o, 4);
  assert.equal(w.befehl(0, { a: 'jagen', ids: l.map((u) => u.id), o: o.id }), ''); lauf(w, 900);
  const uebrig = l.filter((u) => w.einheiten.has(u.id)).length;
  assert.ok(o.leer, `Rest ${o.bande!.lp}`); assert.ok(uebrig >= 5 && uebrig <= l.length, `${uebrig} von ${l.length}`); assert.ok(b.aus[W.gold]! >= gold + 4);
  assert.equal(w.gebAuf[w.i(o.x, o.y - 2)], 0); assert.ok(l.every((u) => !u.jagd));
});
test('Räuber plündern ungeschützte Betriebe, ein bewachter Turm hält sie fern', () => {
  const bau = (turm: boolean): { w: Welt; o: Ort; n: number } => {
    const w = neu(), o = ort(w, 'raeuber'); let platz: [number, number] | null = null;
    for (const p of w.orte) if (p !== o) { p.leer = true; }
    for (let k = 0; k < w.n; k++) if (Math.hypot(k % w.b - o.x, ((k / w.b) | 0) - o.y) < 25) { w.gesteckt[k] = 1; w.baum[k] = 0; w.fels[k] = 0; } w.rechneGebiet(); w.wege.zonenAlt = true;
    for (let r = 10; r < 22 && !platz; r++) for (let a = 0; a < 40 && !platz; a++) { const x = Math.round(o.x + Math.cos(a) * r), y = Math.round(o.y + Math.sin(a) * r), s = w.starts[0]!; if (Math.hypot(x - s.x, y - s.y) > 16 && !w.bauplatz('lager', 0, x, y) && (!turm || !w.bauplatz('wachturm', 0, x + 4, y))) platz = [x, y]; }
    assert.ok(platz); const g = w.stelleHin('lager', 0, ...platz!); stelleFertig(w, g); g.aus[W.brot] = 9;
    if (turm) { const t = w.stelleHin('wachturm', 0, platz![0] + 4, platz![1]); stelleFertig(w, t); const u = [...w.einheiten.values()].find((q) => q.beruf === 'schwert' && !q.innen)!; u.innen = t.id; t.besatzung.push(u.id); }
    o.bande!.raub = 10; let n = 0; for (let i = 0; i < 900; i++) { w.ereignisse.length = 0; w.schritt(); n += w.ereignisse.filter((e) => e.t === 'geraubt').length; }
    return { w, o, n };
  };
  const a = bau(false); assert.equal(a.n, 1); assert.ok(a.o.bande!.beute.some(([m, n]) => m === W.brot && n === 5)); lauf(a.w, 400); assert.equal(a.o.bande!.s, 0);
  assert.equal(bau(true).n, 0);
});
test('Gespeicherte Wildnis läuft genau gleich weiter, alte Stände kennen keine', () => {
  const w = Welt.neu({ art: 'flusstal', saat: 9, voelker: [{ ki: 1 }, { ki: 1 }] }); lauf(w, 5000);
  const v = lade(speichere(w)); lauf(w, 1500); lauf(v, 1500); assert.equal(v.summe(), w.summe()); assert.deepEqual(v.orte, w.orte);
  const o = JSON.parse(speichere(w)); delete o.orte; assert.deepEqual(lade(JSON.stringify(o)).orte, []);
});
