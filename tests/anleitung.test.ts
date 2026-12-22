// Führt die ersten Schritte der Anleitung wirklich bis zum ersten Soldaten? Und kommt ein ausgeblutetes Volk wieder hoch?
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Welt } from '../src/sim/welt.ts';
import { W, def, istSoldat } from '../src/sim/daten.ts';
import type { Typ } from '../src/sim/daten.ts';
import { BERG, KARTEN } from '../src/sim/karte.ts';
import { SCHRITTE, stand } from '../src/ui/einfuehrung.ts';

function umkreis(w: Welt, x: number, y: number, r: number, f: (k: number) => number): number {
  let s = 0;
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (w.drin(x + dx, y + dy)) s += f(w.i(x + dx, y + dy));
  return s;
}
/** Setzt ein Gebäude so, wie es die Anleitung sagt */
function setze(w: Welt, t: Typ, berg: { x: number; y: number }): boolean {
  let best: [number, number] | null = null, bw = -1e9;
  const s = w.starts[0]!;
  for (let k = 0; k < w.n; k++) {
    const x = k % w.b, y = (k / w.b) | 0;
    if (w.land[k] !== 0 || w.bauplatz(t, 0, x, y)) continue;
    let v = -Math.hypot(x - s.x, y - s.y) * 0.3;
    if (t === 'holzfaeller') v += umkreis(w, x, y, 6, (i) => (w.baum[i] ? 1 : 0));
    if (t === 'steinmetz') v += umkreis(w, x, y, 6, (i) => w.fels[i]!);
    if (t === 'fischer') v += umkreis(w, x, y, 6, (i) => w.fisch[i]!);
    if (t === 'wachturm') v = -Math.hypot(x - berg.x, y - berg.y);
    if (t === 'kohlemine' || t === 'eisenmine') v = umkreis(w, x, y, 3, (i) => (w.erz[i] === def(t).erz ? 1 : 0));
    if (v > bw) { bw = v; best = [x, y]; }
  }
  return !!best && w.befehl(0, { a: 'bauen', typ: t, x: best[0], y: best[1] }) === '';
}

for (const karte of KARTEN) test(`Die ersten Schritte führen auf ${karte.name} zu Soldaten`, () => {
  const w = Welt.neu({ art: karte.id, saat: 5, voelker: [{ ki: null }, { ki: 0 }] });
  const s = w.starts[0]!;
  let berg = { x: 0, y: 0 }, bd = 1e9;
  for (let k = 0; k < w.n; k++) if (w.boden[k] === BERG && w.erz[k]) { const d = Math.hypot((k % w.b) - s.x, ((k / w.b) | 0) - s.y); if (d < bd) { bd = d; berg = { x: k % w.b, y: (k / w.b) | 0 }; } }
  let nr = 0;
  const zeiten: string[] = [];
  const mann = (): number => [...w.einheiten.values()].filter((u) => u.v === 0 && istSoldat(u.beruf)).length;
  const anfangs = mann();
  while (w.takt < 15000 && nr < SCHRITTE.length - 1) {
    w.schritt(); w.ereignisse.length = 0;
    if (w.takt % 20) continue;
    const st = SCHRITTE[nr]!, q = stand(w, 0, st);
    if (q.fertig) { zeiten.push(`${st.titel} ${(w.takt / 600).toFixed(1)}`); nr++; continue; }
    if (q.naechst) {
      // Kein Platz im Gebirge oder am Wasser: wie ein Mensch einen weiteren Turm setzen
      if (!setze(w, q.naechst, berg) && ![...w.gebaeude.values()].some((g) => g.v === 0 && !g.fertig && g.typ === 'wachturm')) setze(w, 'wachturm', berg);
    }
    if (st.aktion === 'sende:geologe') { const g = [...w.einheiten.values()].find((u) => u.v === 0 && u.beruf === 'geologe'); if (g && !g.tun) w.befehl(0, { a: 'schicke', ids: [g.id], x: berg.x, y: berg.y, frei: false }); }
  }
  assert.equal(nr, SCHRITTE.length - 1, `hängt bei „${SCHRITTE[nr]?.titel}“ nach: ${zeiten.join(', ')}`);
  for (let i = 0; i < 3000 && mann() <= anfangs; i++) { w.schritt(); w.ereignisse.length = 0; }
  console.log(karte.name, zeiten.join(', '), '| Soldaten', mann(), 'Minute', (w.takt / 600).toFixed(1));
  assert.ok(mann() > anfangs, 'kein neuer Soldat');
});

test('Ein ausgeblutetes Volk kommt wieder hoch', () => {
  const w = Welt.neu({ art: 'flusstal', saat: 3, voelker: [{ ki: null }, { ki: 0 }] });
  const burg = w.burgVon(0)!;
  burg.aus.fill(0);
  for (const s of [...w.stapel.values()]) if (w.land[w.i(s.x, s.y)] === 0) w.stapel.delete(s.id);
  for (const u of [...w.einheiten.values()]) if (u.v === 0 && u.beruf === 'traeger') w.einheiten.delete(u.id);
  for (let i = 0; i < 3000; i++) { w.schritt(); w.ereignisse.length = 0; }
  assert.ok(w.zaehleLeute(0).gesamt >= 12, 'Zulauf');
  assert.ok(w.zaehleWaren(0)[W.brett]! >= 3 && w.zaehleWaren(0)[W.stein]! >= 3, 'Notvorrat');
});
