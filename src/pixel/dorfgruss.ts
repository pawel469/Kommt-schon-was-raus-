// Wer angetippt wird, nennt seinen Namen und sagt einen Satz. Das ist freiwillig, bringt nichts und verschwindet von selbst
import type { Alltag } from './alltag.ts';
import { stunde } from './alltag.ts';
import { tagzeit } from './daten.ts';
import type { Typ } from './daten.ts';
import { namen, satz } from './dorfworte.ts';
import type { Mensch, Rolle } from './leben.ts';
import type { Spiel } from './regeln.ts';

const BERUFSROLLE: Partial<Record<Rolle, Typ>> = { hacker: 'holzfaeller', schmied: 'schmelze', wache: 'kaserne', haendler: 'markt', angler: 'fischer', gaertner: 'hof' };
/** steht: jemand mit festem Platz aus leben.ts; sonst zählt, wer an diesem Punkt vorbeiläuft */
export function gruesse(s: Spiel, a: Alltag, steht: Mensch | null, x: number, y: number, nass: number, winter: boolean): void {
  const std = stunde(tagzeit(s.z.zeit)), lage = { std, nass: nass > 0.4, winter };
  if (steht) { const typ = BERUFSROLLE[steht.rolle] ?? '', n = Math.floor(steht.ph * 1000); a.spruch = { o: { get x() { return steht.sx; }, get y() { return steht.sy; } }, name: namen(n, steht.a.rock), satz: satz({ ...lage, art: steht.a.kind ? 'kind' : 'mann', typ, wache: steht.rolle === 'wache', wohin: typ ? 'arbeit' : '' }, s), ab: a.t }; return; }
  const f = a.bei(x, y); if (f) a.spruch = { o: f, name: namen(f.n, f.art === 'frau' || (f.art !== 'mann' && f.n % 2 === 0)), satz: satz({ ...lage, art: f.art, typ: f.haus.typ === 'haus' ? '' : f.haus.typ, wache: f.wache, wohin: f.wohin }, s), ab: a.t };
}
