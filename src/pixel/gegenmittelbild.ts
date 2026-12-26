// Was die drei Gegenmittel auf der Karte zeigen: Zeichen am Haus, nasse Dächer, Sandsäcke, davoneilende Räuber
import { Maler, leutebild } from './bilder.ts';
import { dran, gruppe, haeuserVon, hochwasser, kern, mittel, pegel, raeuber, runden } from './gegenmittel.ts';
import type { Haus, Spiel } from './regeln.ts';
import { opt } from './optionen.ts';

const F = 16, R = '#2a1b26'; type G = CanvasRenderingContext2D;
const da = new Map<string, HTMLCanvasElement>(), merke = (k: string, f: () => HTMLCanvasElement): HTMLCanvasElement => { let c = da.get(k); if (!c) { c = f(); da.set(k, c); } return c; };
/** Holztäfelchen mit Tropfen, Sack oder Schloss. Grau heißt: gerade geht es nicht */
const zeichenbild = (art: string, grau: boolean): HTMLCanvasElement => merke('z' + art + grau, () => {
  const m = new Maler(23, 28), brett = grau ? '#a89c94' : '#f4dfae', hell = grau ? '#bcb2aa' : '#fff6da', tief = grau ? '#7a7078' : '#b07a44'; m.r(10, 20, 3, 6, tief).r(1, 1, 21, 19, tief).r(2, 2, 19, 16, brett).r(2, 2, 19, 1, hell);
  const f = (c: string, g: string): string => (grau ? g : c);
  if (art === 'brand') m.r(11, 4, 1, 2, f('#4a9ad8', '#7a7484')).r(10, 6, 3, 2, f('#4a9ad8', '#7a7484')).r(9, 8, 5, 2, f('#4a9ad8', '#7a7484')).r(8, 10, 7, 4, f('#3a80c4', '#6e6878')).r(9, 14, 5, 2, f('#2a5f9c', '#5e5868')).r(9, 10, 2, 3, f('#c8ecff', '#a49cac'));
  if (art === 'flut') m.r(5, 8, 13, 8, f('#b48a54', '#8a8280')).r(6, 7, 11, 1, f('#d8b47c', '#a49c98')).r(6, 16, 11, 1, f('#8a6238', '#6a6264')).r(9, 4, 5, 3, f('#d8b47c', '#a49c98')).r(9, 6, 5, 1, f('#a8382c', '#6a6264')).r(6, 9, 3, 2, f('#d8b47c', '#a49c98'));
  if (art === 'raub') m.r(8, 4, 7, 2, f('#8a96a8', '#7a7484')).r(7, 5, 2, 5, f('#8a96a8', '#7a7484')).r(14, 5, 2, 5, f('#8a96a8', '#7a7484')).r(6, 9, 11, 8, f('#e0a030', '#8a8280')).r(6, 9, 11, 1, f('#ffe07a', '#a49c98')).r(11, 11, 2, 4, R);
  return m.rand().c;
});
const sack = (): HTMLCanvasElement => merke('sack', () => new Maler(12, 8).r(1, 2, 10, 5, '#b48a54').r(2, 1, 8, 1, '#d8b47c').r(2, 2, 4, 2, '#d8b47c').r(1, 6, 10, 1, '#8a6238').rand().c);
const beute = (): HTMLCanvasElement => merke('beute', () => { const m = new Maler(17, 18); m.ball(8, 11, 7, 6, ['#e6c48c', '#b48a54', '#8a6238']).r(6, 2, 5, 4, '#d8b47c').r(6, 5, 5, 1, '#a8382c').r(7, 9, 4, 4, '#ffd048').r(8, 10, 2, 2, '#fff2a8'); return m.rand().c; });
const fuss = (h: Haus): [number, number] => [(h.x + 1) * F, (h.y + 2) * F];

/** Welche Häuser es schon erwischt hat: Dort zeichnet unheilbild.ts Feuer, Wasser und Räuber */
export function getroffen(s: Spiel): Haus[] {
  const u = s.z.unheil!, r = runden(u), gut = new Set(r.gut.flatMap((n) => gruppe(u, n))), jetzt = new Set(dran(s)?.haeuser.map((h) => h.id)), l = kern(u); for (let n = 0; n < r.nr; n++) if (!r.gut.includes(n)) l.push(...gruppe(u, n)); return haeuserVon(s, [...new Set(l)].filter((id) => !gut.has(id) && !jetzt.has(id)));
}
/** So hoch steht das Wasser, 1 heißt: wie immer */
export const wasser = (s: Spiel): number => (mittel(s) === 'flut' ? 0.3 + 0.7 * pegel(s.z.unheil!, s.z.zeit) : 1);

export function maleGegenmittel(g: G, s: Spiel, t: number): void {
  const art = mittel(s), u = s.z.unheil; if (!art || !u) return; const r = runden(u), d = dran(s), z = s.z.zeit, tobt = s.tobt(), ruhig = opt.ruhig, jetzt = new Set(d?.haeuser.map((h) => h.id)), t1 = ruhig ? 0 : t;
  for (const n of r.gut) for (const h of haeuserVon(s, gruppe(u, n))) if (!jetzt.has(h.id)) { // gerettet
    const [x, y] = fuss(h);
    if (art === 'brand') { g.fillStyle = '#4a9ad860'; g.beginPath(); g.ellipse(x, y + 1, 19, 5, 0, 0, 7); g.fill(); for (let i = 0; i < 6; i++) { const q = ruhig ? (i * 0.17) % 1 : (t * 0.7 + i * 0.37 + h.id * 0.13) % 1; g.fillStyle = i % 2 ? '#c8ecff' : '#6cb8e8'; g.fillRect(x - 13 + i * 5, Math.round(y - 20 + q * 20), 1, 3); } }
    if (art === 'flut') for (const [i, dx, dy] of [[0, -18, 0], [1, -8, 2], [2, 2, 2], [3, 11, 0], [4, -13, -4], [5, -3, -3], [6, 7, -4]] as const) if (i < 7) g.drawImage(sack(), x + dx - 2, y + dy - 4);
    if (art === 'raub') { const c = zeichenbild('raub', false); g.drawImage(c, 2, 2, 19, 16, x + 6, y - 14, 15, 13); }
  }
  if (tobt && art === 'raub') for (const [i, q] of raeuber(s).entries()) { // wer nichts trägt, hat eine Fackel und gute Laune
    const x = Math.round(q.x), y = Math.round(q.y), takt = ruhig ? 1 : 1 + (Math.floor(t * 5 + i) % 2); g.fillStyle = '#1a203050'; g.fillRect(x - 6, y - 2, 12, 3); if (q.sack) for (let k = 1; k < 4; k++) { const m = k * 9 + (ruhig ? 0 : (t * 9) % 9); g.fillStyle = R; g.fillRect(x + (q.links ? m : -m) - 1, y - 3 - (k % 2) * 2, 4, 4); g.fillStyle = '#ffd048'; g.fillRect(x + (q.links ? m : -m), y - 2 - (k % 2) * 2, 2, 2); }
    g.drawImage(leutebild('#5a2030', i % 2 ? R : '#7a2a2a', false, takt, q.links, false), x - 6, y - 16); if (q.sack) g.drawImage(beute(), x + (q.links ? 1 : -18), y - 24 - (takt - 1));
  }
  if (!d || (tobt && art === 'raub')) return; const zu = z < r.frei || (art === 'flut' && hochwasser(u, z)), feuer = tobt && art === 'brand' ? getroffen(s) : [];
  for (const [i, h] of d.haeuser.entries()) {
    const [x, y] = fuss(h), nah = feuer.map((q) => fuss(q)).sort((a, b) => Math.hypot(a[0] - x, a[1] - y) - Math.hypot(b[0] - x, b[1] - y))[0];
    if (nah) for (let k = 0; k < 9; k++) { const q = (t1 * 0.45 + k / 9) % 1, px = nah[0] + (x - nah[0]) * q, py = nah[1] - 22 + (y - nah[1]) * q - Math.sin(q * 3.14) * 26; g.fillStyle = k % 3 ? '#ff8a2f' : '#fff2a8'; g.fillRect(Math.round(px), Math.round(py), 3, 2); } // die Funken zeigen, wohin das Feuer will
    if (nah) for (let k = 0; k < 4; k++) { const q = (t1 * 0.4 + k * 0.25) % 1; g.fillStyle = `rgba(70,60,70,${0.5 * (1 - q)})`; g.fillRect(Math.round(x - 8 + k * 5 + Math.sin(q * 5 + k) * 2), Math.round(y - 26 - q * 14), 4, 4); }
    const c = zeichenbild(art, zu), oy = Math.round(y - 62 + (zu ? 0 : Math.sin(t1 * 3 + i) * 2)); g.drawImage(c, x - 12, oy);
    if (tobt) { const b = Math.round(19 * (1 - d.weg)); g.fillStyle = R; g.fillRect(x - 11, oy - 5, 21, 5); g.fillStyle = '#6a5a60'; g.fillRect(x - 10, oy - 4, 19, 3); g.fillStyle = art === 'flut' ? '#6cc8e8' : '#ff942e'; g.fillRect(x - 10, oy - 4, b, 3); } // so viel Zeit bleibt
  }
}
