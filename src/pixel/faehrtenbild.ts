// Bilder der Fährten: kleine Abdrücke, die in Laufrichtung zeigen. Wer fliegt oder klettert, lässt etwas anderes fallen
import type { Alltag } from './alltag.ts';
import { LIEGT, abdruecke } from './faehrten.ts';
import type { Faehrte } from './faehrten.ts';
import { B, SAND } from './karte.ts';
import { Maler } from './maler.ts';
import type { Spiel } from './regeln.ts';
import { tierVon } from './tierbuch.ts';

const F = 16, fach = new Map<string, HTMLCanvasElement>();
type Art = 'pfote' | 'hase' | 'huf' | 'kralle' | 'flosse' | 'lurch' | 'staub' | 'feder' | 'span';
const ART: Record<string, Art> = { hase: 'hase', schneehase: 'hase', storch: 'kralle', kranich: 'kralle', pfau: 'kralle', falter: 'staub', hummel: 'staub', eule: 'feder', fledermaus: 'feder', specht: 'span', steinbock: 'huf', robbe: 'flosse', schildkroete: 'flosse', frosch: 'lurch', salamander: 'lurch', echse: 'lurch' };
/** Abdrücke in Punkten, als liefe das Tier nach oben: x, y, Breite, Höhe */
const FORM: Record<'pfote' | 'hase' | 'huf' | 'kralle' | 'flosse' | 'lurch', [number, number, number, number][]> = {
  pfote: [[2, 3, 3, 2], [1, 1, 1, 1], [3, 0, 1, 1], [5, 1, 1, 1]], hase: [[1, 0, 1, 3], [5, 0, 1, 3], [3, 4, 1, 1], [3, 6, 1, 1]], huf: [[1, 1, 2, 4], [4, 1, 2, 4]],
  kralle: [[3, 1, 1, 5], [2, 2, 1, 1], [1, 1, 1, 1], [4, 2, 1, 1], [5, 1, 1, 1]], flosse: [[1, 2, 1, 3], [2, 1, 1, 2], [5, 2, 1, 3], [4, 1, 1, 2]], lurch: [[2, 2, 2, 2], [1, 1, 1, 1], [4, 1, 1, 1], [5, 3, 1, 1]],
};
/** r: Laufrichtung in Achteln wie in faehrten.ts */
function abdruck(id: string, r: number, links: boolean, grund: number): HTMLCanvasElement {
  const art = ART[id] ?? 'pfote', k = [art, r, links, grund].join(); let c = fach.get(k); if (c) return c; const m = new Maler(9, 9), f = ['#4a3a2c', '#9a7440', '#7088b0'][grund]!, hell = ['#a8d878', '#fff0c0', '#ffffff'][grund]!;
  if (art === 'staub') m.p(2, 3, '#ffe07a').p(5, 2, '#fff2a8').p(4, 5, '#ffd048').p(links ? 6 : 1, 6, '#ffe07a');
  else if (art === 'feder') { for (let i = 0; i < 5; i++) m.r(links ? 2 + i : 5 - i, 6 - i, 2, 1, i % 2 ? '#d8c4a0' : '#a88860'); m.p(links ? 1 : 7, 7, '#5a4030'); }
  else if (art === 'span') m.r(1, 3, 3, 1, '#e8c890').r(5, links ? 5 : 2, 2, 1, '#c89858').p(3, 6, '#f0d8a8').p(links ? 6 : 2, 1, '#c89858');
  else { const w = Math.atan2([0, 1, 1, 1, 0, -1, -1, -1][r]!, [1, 1, 0, -1, -1, -1, 0, 1][r]!) + Math.PI / 2, cs = Math.cos(w), sn = Math.sin(w), l: [number, number][] = []; for (const [x, y, b, h] of FORM[art]) for (let v = 0; v < h; v++) for (let u = 0; u < b; u++) { const a = x + u - 3, q = y + v - 3; l.push([Math.round(a * cs - q * sn) + 4, Math.round(a * sn + q * cs) + 4]); }
    for (const [x, y] of l) m.p(x, y + 1, hell); for (const [x, y] of l) m.p(x, y, f); }
  fach.set(k, (c = m.c)); return c;
}
/** Flach auf dem Boden. Weiter weg vom Tier und mit der Zeit werden die Abdrücke blasser */
export function maleFaehrten(g: CanvasRenderingContext2D, s: Spiel, winter: boolean, x0: number, y0: number, lb: number, lh: number): void {
  for (const f of s.z.faehrten) { if (Math.abs(f.x * F - x0 - lb / 2) > lb / 2 + 100 || Math.abs(f.y * F - y0 - lh / 2) > lh / 2 + 100) continue;
    const alt = 1 - 0.45 * Math.min(1, (s.z.zeit - f.ab) / LIEGT); abdruecke(s, f).forEach((q, i) => { g.globalAlpha = alt * (0.95 - i * 0.06); g.drawImage(abdruck(f.id, (f.r + 4) % 8, q.links, winter ? 2 : s.karte.boden[Math.floor(q.y) * B + Math.floor(q.x)] === SAND ? 1 : 0), Math.round(q.x * F) - 4, Math.round(q.y * F) - 4); }); }
  g.globalAlpha = 1;
}
export const faehrteBei = (s: Spiel, x: number, y: number): Faehrte | undefined => s.z.faehrten.find((f) => abdruecke(s, f).some((q) => Math.abs(q.x * F - x) < 9 && Math.abs(q.y * F - y) < 9));
/** Antippen verrät, wann das Tier wiederkommt, aber nicht, welches es ist */
export function faehrteSpricht(s: Spiel, a: Alltag, f: Faehrte): void { const t = tierVon(f.id)!; a.spruch = { o: { x: f.x * F + 8, y: f.y * F + 8 }, name: 'Unbekannte Fährte', satz: s.z.tier?.id === f.id ? 'Ganz frisch!' : t.wenn(s) ? 'Es kommt sicher bald wieder' : t.wo, ab: a.t }; }
