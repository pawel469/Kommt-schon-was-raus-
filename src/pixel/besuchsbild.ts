// Bilder zum Besuchstag: Leute von zehn Inseln, jede in ihrer Tracht, das Schiff, mit dem sie kommen, und was sie dalassen
import type { Alltag } from './alltag.ts';
import { besuchOffen, erinnern, lage, seeseite, ueberDing } from './besuch.ts';
import type { Besucher } from './besuch.ts';
import { Maler, leinwand, schiffbild, ton } from './bilder.ts';
import { gruppe } from './herberge.ts';
import type { Spiel } from './regeln.ts';

const F = 16, HAUT = '#f4c79a', D = '#2a1b26', fertig = new Map<string, HTMLCanvasElement>(), hol = (k: string, f: () => HTMLCanvasElement): HTMLCanvasElement => { let c = fertig.get(k); if (!c) fertig.set(k, (c = f())); return c; };

// ---------- Tracht ----------
/** Kleid, Rock oder Hose, Haar, dazu was darüberkommt: Der Kopf reicht von (3, 3) bis (8, 6), der Leib von (3, 7) bis (8, 11). Über dem Kopf sind drei Zeilen Platz, seitlich drei Spalten */
type Tracht = [kleid: string, unten: string, haar: string, (m: Maler, zweiter: boolean) => void];
const TRACHT: Record<string, Tracht> = {
  // Kopftuch mit Punkten und karierte Schürze
  heim: ['#c9584a', '#7a5a48', '#8a5a34', (m, q) => { const f = q ? '#5f8fc0' : '#d8432f'; m.r(3, 0, 6, 1, f).r(2, 1, 8, 3, f).r(2, 1, 8, 1, ton(f, 1.3)).r(4, 3, 4, 1, HAUT).p(4, 2, '#fff6da').p(7, 1, '#fff6da').r(4, 8, 4, 5, '#fff6da').p(4, 9, '#d88a7a').p(6, 9, '#d88a7a').p(5, 10, '#d88a7a').p(7, 10, '#d88a7a').p(4, 11, '#d88a7a').p(6, 11, '#d88a7a'); }],
  // Blütenkranz und grünes Mieder
  bluete: ['#6fbf5a', '#ff9fc4', '#e8b850', (m) => { m.r(3, 1, 6, 2, '#e8b850').r(2, 3, 1, 5, '#e8b850').r(9, 3, 1, 5, '#c8923a'); for (const [x, y, f] of [[2, 1, '#ff7a9a'], [4, 0, '#ffffff'], [6, 1, '#ffd048'], [8, 0, '#ff7a9a'], [9, 2, '#ffffff'], [3, 2, '#62ac3c'], [5, 2, '#62ac3c'], [7, 2, '#62ac3c']] as const) m.r(x, y, 1, 1, f); m.p(4, 1, '#ff9fc4').p(8, 1, '#ffd048').r(5, 7, 2, 4, '#fffaf0'); }],
  // Spitzhut aus Blättern, gezackter Kragen
  wald: ['#8a5a34', '#5a4028', '#6a3f22', (m) => { m.r(7, -3, 2, 1, '#8fc458').r(5, -2, 3, 1, '#8fc458').r(4, -1, 4, 1, '#62ac3c').r(3, 0, 6, 1, '#62ac3c').r(2, 1, 8, 1, '#4f9a3c').r(1, 2, 10, 1, '#357a38').p(3, 1, '#8fc458').r(3, 7, 6, 1, '#62ac3c').p(3, 8, '#4f9a3c').p(5, 8, '#62ac3c').p(7, 8, '#4f9a3c').p(8, 8, '#4f9a3c'); }],
  // Breiter Schilfhut und Umhang gegen den Nebel
  moor: ['#5f8f7a', '#4a5a4a', '#4a4038', (m) => { m.r(5, -2, 2, 1, '#f0e0a0').r(4, -1, 4, 1, '#e8d088').r(2, 0, 8, 1, '#d8bc68').r(0, 1, 12, 1, '#c8a650').r(-1, 2, 14, 1, '#9a7a38').r(2, 7, 8, 5, '#4f7f6c').r(2, 7, 1, 5, '#7fb09c').r(5, 7, 2, 1, '#ffd96a').r(1, 9, 10, 4, '#4f7f6c').r(1, 9, 1, 4, '#7fb09c').r(5, 9, 1, 4, '#3a6252'); }],
  // Turban mit Stein, langer Mantel mit goldener Borte
  duenen: ['#e8963a', '#c8702c', '#4a2a1a', (m, q) => { const f = q ? '#ffd8a0' : '#ffffff'; m.r(3, -1, 6, 1, f).r(2, 0, 8, 2, f).r(3, 2, 6, 1, ton(f, 0.82)).r(4, 0, 2, 1, ton(f, 0.82)).r(7, 1, 2, 1, ton(f, 0.82)).r(5, 1, 2, 1, '#3fa0d8').p(5, 0, '#ffd048').r(3, 11, 6, 3, '#e8963a').r(3, 11, 1, 3, '#ffc070').r(5, 7, 2, 7, '#ffd96a').r(3, 14, 6, 1, '#ffd96a'); }],
  // Pelzhaube und dicke Handschuhe
  nord: ['#4f88c8', '#4a5470', '#c89860', (m) => { m.r(3, 0, 6, 1, '#4f88c8').r(2, 1, 8, 1, '#ffffff').r(1, 2, 2, 5, '#ffffff').r(9, 2, 2, 5, '#dce8f4').r(3, 2, 6, 1, '#eef4fb').r(2, 7, 8, 1, '#ffffff').r(3, 11, 6, 1, '#ffffff').r(5, 8, 1, 3, '#2f5f98').p(4, 9, '#ffd048').r(1, 11, 2, 2, '#c9584a').r(9, 11, 2, 2, '#c9584a'); }],
  // Ringelhemd, Taucherbrille auf der Stirn, Muschelkette
  ring: ['#fff6ec', '#3a8fa8', '#2f4f5a', (m) => { m.r(3, 0, 6, 1, '#2f4f5a').r(2, 1, 8, 1, '#2f4f5a').r(2, 2, 8, 2, '#c89038').r(3, 2, 2, 2, '#9fe8f8').r(7, 2, 2, 2, '#9fe8f8').p(3, 2, '#ffffff').p(7, 2, '#ffffff').r(3, 8, 6, 1, '#ff7a5a').r(3, 10, 6, 1, '#ff7a5a').p(4, 7, '#ffb0c0').p(6, 7, '#ffb0c0').p(5, 8, '#ffffff'); }],
  // Lederkappe, Bart und staubige Schürze
  stein: ['#7f8aa0', '#565a6c', '#b8b4b0', (m, q) => { m.r(3, 0, 6, 1, '#a88a68').r(2, 1, 8, 2, '#8a6a4c').r(2, 1, 8, 1, '#a88a68').r(8, 2, 3, 1, '#5f4632'); if (q) m.r(2, 3, 1, 5, '#b8b4b0').r(9, 3, 1, 5, '#8f8c8a'); else m.r(3, 6, 6, 1, '#d8d4d0').r(4, 7, 4, 2, '#c8c4c0').r(5, 9, 2, 1, '#a8a4a0').r(5, 6, 2, 1, '#8a5a4a'); m.r(4, 10, 4, 4, '#c8b898').r(4, 10, 1, 4, '#e8dcc0').r(9, 9, 1, 3, '#d8d8e0'); }],
  // Rotes Stirntuch, Lederschürze, Ruß an der Backe
  feuer: ['#d8502c', '#3f3640', '#33222a', (m) => { m.r(3, 0, 6, 1, '#33222a').r(2, 1, 8, 1, '#33222a').r(3, 2, 6, 1, '#ff8a2f').r(1, 2, 2, 1, '#ff8a2f').r(0, 3, 2, 2, '#d8502c').p(4, 6, '#6a4a44').r(4, 7, 4, 7, '#5a4038').r(4, 7, 1, 7, '#806050').r(5, 9, 2, 1, '#ffd048').r(1, 11, 2, 1, '#5a4038').r(9, 11, 2, 1, '#5a4038'); }],
  // Kapuzenmantel mit einem leuchtenden Kristall über der Stirn
  grotte: ['#7a58c8', '#5a3f98', '#e8e0f8', (m) => { m.r(4, -1, 4, 1, '#9a7ae0').r(3, 0, 6, 1, '#9a7ae0').r(2, 1, 8, 2, '#7a58c8').r(1, 3, 2, 5, '#7a58c8').r(9, 3, 2, 5, '#5a3f98').r(1, 3, 1, 5, '#9a7ae0').r(5, 0, 2, 3, '#6fe0f2').p(5, 0, '#ffffff').p(5, -1, '#c8fbff').r(3, 11, 6, 3, '#7a58c8').r(3, 11, 1, 3, '#9a7ae0').r(5, 8, 1, 6, '#5a3f98').p(5, 7, '#6fe0f2').p(6, 7, '#6fe0f2'); }],
};
/** 18 breit, 22 hoch, der Fuß steht unten in der Mitte. zweiter: wer mitkommt, trägt Rock statt Hose oder umgekehrt */
export const trachtbild = (id: string, zweiter: boolean, schritt: number, links: boolean, traegt: boolean): HTMLCanvasElement => hol('t' + id + zweiter + schritt + links + traegt, () => {
  if (links) { const a = trachtbild(id, zweiter, schritt, false, traegt), c = leinwand(a.width, a.height), g = c.getContext('2d')!; g.translate(a.width, 0); g.scale(-1, 1); g.drawImage(a, 0, 0); return c; }
  const m = new Maler(18, 22), [kleid, unten, haar, mehr] = TRACHT[id]!, rock = (id.length % 2 > 0) !== zweiter, u = schritt % 2; m.g.translate(3, 4);
  if (rock) m.r(3, 12, 6, 3, unten).r(3, 14, 6, 1, ton(unten, 1.3)).p(4 + u, 15, '#4c2b20').p(7 - u, 15, '#4c2b20'); else if (!schritt) m.r(4, 12, 2, 3, unten).r(7, 12, 2, 3, ton(unten, 0.8)).r(4, 15, 2, 1, '#4c2b20').r(7, 15, 2, 1, '#4c2b20'); else m.r(4 - u, 12, 2, 3, unten).r(6 + u, 12, 2, 3, ton(unten, 0.8)).p(4 - u, 15, '#4c2b20').p(7 + u, 15, '#4c2b20');
  m.r(3, 7, 6, 5, kleid).r(3, 7, 1, 5, ton(kleid, 1.3)).r(8, 7, 1, 5, ton(kleid, 0.72)).r(3, 3, 6, 4, HAUT).p(8, 3, '#d99e74').p(8, 5, '#d99e74').p(5, 5, '#33222a').p(7, 5, '#33222a').p(4, 6, '#e8907a').p(8, 6, '#e8907a').r(3, 1, 6, 2, haar).p(3, 3, haar);
  mehr(m, zweiter); if (traegt) m.r(1, 3, 1, 6, kleid).r(10, 3, 1, 6, ton(kleid, 0.75)).p(1, 2, HAUT).p(10, 2, HAUT); else if (id !== 'nord' && id !== 'moor') m.r(2, 8, 1, 3, ton(kleid, 0.86)).r(9, 8, 1, 3, ton(kleid, 0.7)).p(2, 11, HAUT).p(9, 11, HAUT);
  m.g.setTransform(1, 0, 0, 1, 0, 0); return m.rand().c;
});

// ---------- Mitbringsel ----------
const ST = ['#e6e2da', '#a8a4a8', '#6e6878'], H = '#c98a4a', M = '#94603f', DU = '#5f3626';
/** breit, hoch, zwei Bilder für alles, was sich bewegt */
const DING: Record<string, [number, number, (m: Maler, t: number) => void]> = {
  heim: [22, 28, (m) => { m.r(10, 16, 3, 10, M).r(10, 16, 1, 10, H).r(6, 25, 11, 2, '#7a4c36').r(6, 25, 11, 1, '#a5683a').r(15, 14, 1, 12, DU).r(12, 19, 4, 1, '#fff2d0').ball(11, 9, 8, 7.4, ['#a8dc50', '#62ac3c', '#2f6e38'], 0.5, 4); for (const [x, y] of [[6, 7], [12, 4], [15, 9], [9, 12]] as const) m.r(x, y, 2, 2, '#e0402f').p(x, y, '#ff9a80'); }],
  bluete: [20, 30, (m, t) => { m.r(9, 11, 2, 18, M).r(9, 11, 1, 18, H).r(6, 27, 2, 2, '#62ac3c').r(12, 27, 3, 2, '#4f9a3c').p(7, 26, '#ff7a9a').p(13, 26, '#ffd048'); const f = ['#ff7a9a', '#ffd048', '#7ac0f0', '#a8dc50'];
    for (let i = 0; i < 4; i++) for (let l = 2; l < 9; l++) { const w = i * Math.PI / 2 + (t ? Math.PI / 4 : 0), b = l < 7 ? 3 : 2; for (let q = 0; q < b; q++) m.p(Math.round(9.5 + Math.cos(w) * l - Math.sin(w) * q), Math.round(9.5 + Math.sin(w) * l + Math.cos(w) * q), q ? f[i]! : ton(f[i]!, 1.35)); } m.r(9, 9, 2, 2, '#fffaf0'); }],
  wald: [20, 26, (m) => { const b = ['#d89a5a', '#a56a38', '#6f4424']; m.r(4, 22, 12, 3, '#8a5a34').r(4, 22, 12, 1, '#e0b070').ball(10, 16.5, 6, 6.5, b).ball(10, 8, 5, 4.6, b).ball(5.8, 4.6, 1.9, 1.9, b).ball(14.2, 4.6, 1.9, 1.9, b).r(8, 9, 4, 3, '#eec98a').r(9, 9, 2, 1, D).p(8, 7, D).p(12, 7, D).r(8, 14, 5, 6, '#e0b070').r(3, 14, 3, 2, b[1]!).r(14, 14, 3, 2, b[2]!).p(9, 16, '#a56a38').p(11, 18, '#a56a38'); }],
  moor: [30, 22, (m, t) => { for (const [x, h] of [[8, 12], [11, 15], [19, 14], [22, 11]] as const) { const y = 15 - h + (t && x > 12 ? 1 : 0); m.r(x, y, 1, h, '#7fae5a').r(x, y, 1, 4, '#8a5230'); } m.r(14, 6, 1, 9, '#5f8f4a').ball(14.5, 5, 2.4, 2, ['#ffffff', '#f0d8f0', '#c8a0c8']); m.r(2, 13, 26, 1, H).r(1, 12, 3, 2, H).r(26, 12, 3, 2, H).r(3, 14, 24, 2, M).r(4, 16, 22, 2, '#7d4b2d').r(7, 18, 16, 2, DU).r(5, 14, 20, 1, '#d8a868').p(9, 16, '#ffd96a').p(20, 16, '#ffd96a'); }],
  duenen: [24, 24, (m) => { m.r(7, 16, 10, 6, '#e0b878').r(7, 16, 2, 6, '#f8dca0').r(15, 16, 2, 6, '#b08848').r(5, 21, 14, 2, '#c89a58').ball(12, 12.5, 10, 4.4, ['#fff0c8', '#f0d090', '#c89a58']).ball(12, 12, 7.6, 3, ['#fffaf0', '#fff0c8', '#f0d090']); for (const [x, y] of [[12, 9], [18, 12], [6, 12], [12, 14]] as const) m.p(x, y, '#a5602c'); for (let i = 0; i < 9; i++) m.r(12, 3 + i, 1 + i * 0.6, 1, i % 3 ? '#e8a83a' : '#ffd96a'); m.r(7, 12, 5, 1, '#a5602c90'); }],
  nord: [24, 28, (m, t) => { const e = ['#ffffff', '#b4e4f8', '#6fb4e0']; m.r(4, 23, 16, 4, '#dcecf8').r(4, 23, 16, 1, '#ffffff').r(4, 26, 16, 1, '#8fb8d8').r(10, 19, 3, 4, '#8fcbea').r(10, 19, 1, 4, '#e8faff').ball(13, 12, 8, 5.4, e).r(1, 7, 3, 3, e[1]!).r(1, 14, 3, 3, e[2]!).r(3, 9, 3, 6, e[1]!).r(3, 9, 1, 6, e[0]!).r(11, 4, 5, 3, e[1]!).r(11, 4, 5, 1, e[0]!).r(18, 10, 2, 2, '#2f5f98').p(18, 10, '#ffffff'); for (const [x, y] of [[8, 11], [11, 13], [14, 11], [11, 10]] as const) m.p(x, y, '#4f94c8'); m.p(t ? 9 : 15, t ? 9 : 8, '#ffffff').p(20, 14, '#4f94c8'); }],
  ring: [20, 24, (m, t) => { const g = ['#ffe9a0', '#d8a03a', '#94601c']; m.r(3, 18, 14, 4, g[1]!).r(3, 18, 14, 1, g[0]!).r(3, 21, 14, 1, g[2]!).ball(10, 10.5, 8, 8.4, g).ball(10, 10.5, 4.6, 4.6, ['#94601c', '#94601c', '#6a4014']).ball(10, 10.5, 3.6, 3.6, ['#c8fbff', '#5fc0d8', '#2f7a98']).r(9, 1, 3, 2, g[0]!).r(1, 9, 2, 4, g[0]!).r(17, 9, 2, 4, g[2]!).p(8, 9, '#ffffff'); for (const x of [5, 9, 14]) m.p(x, 20, '#fff6da'); m.r(t ? 9 : 10, 11, 2, 1, '#ff9a5a').p(t ? 11 : 9, 11, '#ff9a5a').r(3, 22, 3, 1, '#ff8a7a').r(14, 22, 4, 1, '#ff8a7a'); }],
  stein: [20, 30, (m) => { let y = 28; for (const [b, h, x] of [[8, 3, 10], [6.6, 2.6, 9], [7, 2.2, 11], [5, 2.4, 9.5], [5.4, 1.8, 10.5], [3.4, 2, 9.5], [2, 1.6, 10]] as const) { y -= h; m.ball(x, y, b, h, ST); y -= h - 0.7; } m.p(6, 25, '#7fae5a').p(7, 26, '#7fae5a').p(13, 21, '#7fae5a'); }],
  feuer: [24, 28, (m, t) => { m.r(2, 3, 20, 3, M).r(2, 3, 20, 1, H).r(3, 6, 2, 20, H).r(4, 6, 1, 20, M).r(19, 6, 2, 20, M).r(20, 6, 1, 20, DU).r(1, 25, 5, 2, '#6e6878').r(18, 25, 5, 2, '#6e6878').r(1, 2, 2, 1, DU).r(21, 2, 2, 1, DU); const g = ['#ffe9a0', '#e8a83a', '#a5641c'], o = t ? 1 : 0; m.r(11, 6, 2, 2, '#4a4a5e'); for (let i = 0; i < 11; i++) { const b = [2, 3, 4, 4, 4, 4, 5, 5, 5, 6, 7][i]!; m.r(12 - b + (i > 5 ? o : 0), 8 + i, b * 2, 1, g[1]!).r(12 - b + (i > 5 ? o : 0), 8 + i, 2, 1, g[0]!).r(10 + b + (i > 5 ? o : 0), 8 + i, 2, 1, g[2]!); } m.r(8, 15, 8, 1, '#d8502c').r(11 - o, 19, 2, 3, '#4a4a5e'); }],
  grotte: [24, 24, (m, t) => { const h = t ? '#c8fff4' : '#a8f8ec'; for (const [x, y, b, l] of [[12, 7, 6, 14], [5, 13, 4, 8], [19, 12, 4, 9]] as const) { m.r(x - 1, y, 3, l, '#d8d0f0').r(x - 1, y, 1, l, '#ffffff').r(x + 1, y, 1, l, '#a090c8'); for (let i = 0; i < b; i++) { const w = Math.round(b * Math.sqrt(1 - ((b - i - 1) / b) ** 2)); m.r(x - w, y - b + i + 1, w * 2 + 1, 1, i < 2 ? h : '#4fd8d0').p(x + w, y - b + i + 1, '#2f98a8'); } m.r(x - b + 1, y + 1, b * 2 - 1, 1, '#2f98a8').p(x - 2, y - 2, '#ffffff').p(x + 1, y - 1, '#ffffff'); } m.r(2, 21, 20, 2, '#6e6878').r(2, 21, 20, 1, '#a8a4a8'); }],
};
const TAKT: Record<string, number> = { bluete: 3, moor: 0.6, nord: 0.8, ring: 0.7, feuer: 0.9, grotte: 0.7 };
export const dingbild = (id: string, bild: number): HTMLCanvasElement => hol('d' + id + bild, () => { const [b, h, f] = DING[id]!, m = new Maler(b, h); f(m, bild); return m.rand().c; });

// ---------- Auf der Karte ----------
const WEIT = 8, gemeint = (s: Spiel): Besucher | null => (besuchOffen(s.z) && !s.z.kampf?.tobt && !s.tobt() ? s.z.besuch.gast : null); // bei Gefahr sind auch die Gäste im Haus
export function legeBesuch(g: CanvasRenderingContext2D, leg: (y: number, f: () => void) => void, s: Spiel, t: number, ruhig: boolean, x0: number, y0: number, lb: number, lh: number): void {
  if (!s.z.feld) return; const v = s.z.besuch, sicht = (x: number, y: number, r = 24): boolean => x > x0 - r && x < x0 + lb + r && y > y0 - 4 && y < y0 + lh + 48, schatten = (x: number, y: number, b: number): void => { g.fillStyle = '#1a203040'; g.fillRect(x - (b >> 1), y - 2, b, 3); };
  v.da.forEach((q, i) => { const x = q.x * F + 8, y = q.y * F + 14; if (q.x < 0 || !sicht(x, y)) return; leg(y / F, () => { const b = dingbild(q.id, ruhig ? 0 : Math.floor(t * (TAKT[q.id] ?? 0) + i * 0.4) % 2); schatten(x, y, Math.round(b.width * 0.8)); g.drawImage(b, x - (b.width >> 1), y - b.height + 1); }); });
  const q = gemeint(s); if (!q) return; const l = lage(s, q);
  if (q.schiff) {
    const [u, w] = seeseite(q.von[0], q.von[1]), fern = (1 - l.fahrt) ** 1.6 * WEIT * F, heim = l.fahrt < 1 && s.z.zeit - q.ab > q.weg, von = u || -0.7, x = Math.round(q.schiff[0] * F + 8 + von * fern), y = Math.round(q.schiff[1] * F + 2 + w * 0.6 * fern + (ruhig ? 0 : Math.sin(t * 1.5) * 1.2)), faehrt = l.fahrt < 1, links = von > 0 !== heim;
    if (sicht(x, y, 40)) leg(y / F + 0.5, () => { g.globalAlpha = Math.min(1, l.fahrt * 3); g.fillStyle = '#c4f4fa90'; g.fillRect(x - 21, y + 12, 42, 2); if (faehrt) g.fillRect(links ? x + 20 : x - 34, y + 15, 14, 1); g.drawImage(schiffbild(TRACHT[q.wer]![0], links, ruhig ? 0 : Math.floor(t * 2) % 2), x - 23, y - 29); g.globalAlpha = 1; });
  }
  l.leute.forEach((p, i) => { const x = Math.round(p.x), y = Math.round(p.y); if (!sicht(x, y)) return; leg(y / F, () => { const schritt = p.geht ? 1 + (Math.floor(t * 6 + i) % 2) : 0, traegt = l.bringt && !i, wippt = p.geht && !ruhig && schritt === 1 ? 1 : 0; schatten(x, y, 9); g.drawImage(trachtbild(q.wer, i > 0, schritt, p.links, traegt), x - 9, y - 20 - wippt); if (traegt) { const b = dingbild(q.wer, 0); g.drawImage(b, x - (b.width >> 1), y - 16 - wippt - b.height); } }); });
}
export const besuchslichter = (s: Spiel): [number, number][] => (s.z.feld ? s.z.besuch.da.filter((q) => q.id === 'grotte' && q.x >= 0).map((q) => [q.x * F + 8, q.y * F + 4]) : []);

// ---------- Antippen ----------
/** i: der wievielte Gast, -1: das Mitbringsel */
export interface Tipp { id: string; i: number; x: number; y: number }
export function besuchBei(s: Spiel, x: number, y: number): Tipp | null {
  if (!s.z.feld) return null; const q = gemeint(s); if (q && !s.hausAuf(Math.floor(x / F), Math.floor(y / F))) { const l = lage(s, q).leute, i = l.findIndex((p) => Math.abs(p.x - x) < 9 && y < p.y + 4 && y > p.y - 22); if (i >= 0) return { id: q.wer, i, x: l[i]!.x, y: l[i]!.y }; }
  for (const d of s.z.besuch.da) { const [b, h] = DING[d.id]!, X = d.x * F + 8, Y = d.y * F + 14; if (d.x >= 0 && Math.abs(X - x) <= b / 2 + 1 && y < Y + 3 && y > Y - h) return { id: d.id, i: -1, x: X, y: Y - Math.max(0, h - 22) }; } return null;
}
let oft = 0;
/** Wer mehrmals fragt, hört auch das andere */
export function besuchSpricht(s: Spiel, a: Alltag, q: Tipp): void {
  const l = erinnern(s.z, q.id), g = s.z.besuch.gast, i = q.i, o = i < 0 || !g ? q : { get x() { return lage(s, g).leute[i]?.x ?? q.x; }, get y() { return lage(s, g).leute[i]?.y ?? q.y; } }; a.spruch = { o, name: gruppe(q.id)!.name, satz: i < 0 ? ueberDing(q.id) : l[oft++ % l.length]!, ab: a.t };
}
