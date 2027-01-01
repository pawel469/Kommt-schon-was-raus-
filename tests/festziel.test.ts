import { test } from 'node:test';
import assert from 'node:assert/strict';
import { WAREN } from '../src/pixel/daten.ts';
import { HEIMAT, PROVINZEN, stuecke } from '../src/pixel/festland.ts';
import { festTafel, landungText } from '../src/pixel/festtafel.ts';
import { reich } from '../src/pixel/reichtafel.ts';
import { INSELN } from '../src/pixel/reich.ts';
import { Spiel, neuerStand } from '../src/pixel/regeln.ts';
import { UNHEIL } from '../src/pixel/unheil.ts';
import { unheilTafel } from '../src/pixel/unheiltafel.ts';

const stift: unknown = new Proxy(() => undefined, { get: (_, k) => (k === 'data' ? [] : stift), apply: () => stift, set: () => true }); (globalThis as { document?: unknown }).document ??= { createElement: () => ({ width: 1, height: 1, getContext: () => stift, toDataURL: () => '' }) }; // die Tafeln malen kleine Bilder
function dort(frei: number[] = []): Spiel {
  const z = neuerStand(7); z.reich = INSELN.map((q) => q.id); z.siege = 1; z.krone = 1; z.wegfrei = true; const s = new Spiel(z); assert.equal(s.neuanfang(0, 7, '', 'fest'), null);
  s.z.feld!.frei.push(...frei); for (const p of frei) s.z.land.push(...stuecke(p)); s.z.mal = frei.length; s.z.unheilAb = 1e9; s.z.wacht = 99; s.rivalin()!.ab = 1e9; for (const u of UNHEIL) s.z.schutz[u.id] = u.stufen; s.ordne(); return s;
}
const alle = PROVINZEN.map((_, p) => p).filter((p) => p !== HEIMAT), waren = (s: Spiel, n: number): void => { for (const w of WAREN) s.z.w[w] = n; };

test('Ziel auf dem Festland: bereit heißt eine Festung erst, wenn auch die Rüstung da ist', () => {
  const s = dort(), p = alle.find((q) => s.angreifbar(q) && s.bestanden(q)); assert.ok(p !== undefined); waren(s, 0); assert.ok(!festTafel(s).includes('bereit zum Angriff')); assert.ok(festTafel(s).includes('Es fehlt noch'));
  waren(s, 1e40); assert.ok(festTafel(s).includes('bereit zum Angriff')); assert.equal(s.belagere(p), null);
});
test('Ziel auf dem Festland: vor dem König steht, was fehlt, und in seinem Kampf, wie weit man ist', () => {
  const s = dort(alle); waren(s, 0); assert.ok(festTafel(s).includes('class="fehlend"')); waren(s, 1e40); assert.ok(festTafel(s).includes('Alles bereit'));
  const r = reich(s, '<i id="dazu"></i>'); assert.ok(r.indexOf('data-tu="koenig"') > 0 && r.indexOf('data-tu="koenig"') < r.indexOf('id="dazu"')); // solange der Feldzug läuft, kommt er zuerst
  assert.ok(!unheilTafel(s).includes('phasen')); assert.equal(s.ruesteKoenig(), null); assert.ok(festTafel(s).includes('Angriff 1 von 6')); assert.ok(unheilTafel(s).includes('phasen'));
  s.z.feld!.phase = 6; s.z.mal = s.malStufen(); s.z.weltreich = 1; const e = reich(s, '<i id="dazu"></i>'); assert.ok(e.indexOf('id="dazu"') < e.indexOf('feldkarte')); assert.match(landungText(s), /Noch eine Runde/);
});
