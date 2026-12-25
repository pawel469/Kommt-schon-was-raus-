// Alte Bekannte auf der Karte: vor dem Tor ihrer Festung steht, was sie mitgebracht haben, und jemand passt darauf auf
import { bewohner } from './bekannte.ts';
import { HEIMAT, festung } from './festland.ts';
import { gastmensch, koffer, mitbringsel } from './herbergenbild.ts';
import type { Spiel } from './regeln.ts';

const F = 16;
/** Bleibt auf dem Platz der Festung, damit nichts über Nachbarhäuser ragt */
export function legeBekannte(g: CanvasRenderingContext2D, leg: (y: number, f: () => void) => void, s: Spiel, t: number, ruhig: boolean, x0: number, y0: number, b: number, h: number): void {
  if (!s.z.feld?.halle) return; const takt = ruhig ? 0 : Math.floor(t * 2) % 2;
  for (let p = 0; p < 9; p++) {
    const w = p === HEIMAT ? undefined : bewohner(s.z, p); if (!w) continue; const o = festung(p), X = o.x * F, Y = (o.y + 1) * F; if (X < x0 - 60 || X > x0 + b + 60 || Y < y0 - 10 || Y > y0 + h + 40) continue;
    leg(o.y + 0.99, () => { if (!w.da) { g.drawImage(koffer(), X + 14, Y - 11); return; } g.drawImage(mitbringsel(w.wer, takt), X + 13, Y - 18); g.drawImage(gastmensch(w.wer, !ruhig && Math.floor((t + p) / 4) % 2 === 1), X - 26, Y - 14); });
  }
}
