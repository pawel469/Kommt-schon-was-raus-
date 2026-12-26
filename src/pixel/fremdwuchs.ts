// Weitere Gestalten für das, was auf fremden Inseln wächst und liegt. Die Grundgestalt steht in fernbilder.ts, hier stehen ihre Geschwister, damit kein Hain wie gestempelt aussieht
import { Maler, ton } from './bilder.ts';
import { ADER, BUSCH, EICHE, FELS, TANNE, zufall } from './karte.ts';

type F3 = readonly string[];
const stamm = (m: Maler, x: number, y: number, b: number, h: number, f: string): void => { m.r(x, y, b, h, f).r(x, y, 1, h, ton(f, 1.3)).r(x + b - 1, y, 1, h, ton(f, 0.65)); };
/** Kahler Baum: Stamm mit Ästen, die sich einmal gabeln */
function kahl(form: number, art: number, f: string, rand: string, extra: (m: Maler, spitzen: [number, number][], oben: number) => void): HTMLCanvasElement {
  const h = [30, 22, 26, 34][form % 4]!, m = new Maler(30, h + 2), dick = form % 4 === 1 ? 5 : form % 4 === 3 ? 3 : 4, oben = form % 4 === 1 ? 8 : 5, n = [4, 2, 3, 5][form % 4]!, x0 = 15 - (dick >> 1), spitzen: [number, number][] = []; stamm(m, x0, oben, dick, h - oben, f); m.p(x0 - 1, h - 1, f).p(x0 + dick, h - 1, ton(f, 0.65));
  if (form % 4 === 1) m.r(x0, oben - 3, 2, 3, f).r(x0 + 3, oben - 1, 1, 1, f); // die Krone ist abgebrochen
  for (let i = 0; i < n; i++) { const d = (i + art) % 2 ? 1 : -1, y = oben + 2 + i * ((h - oben) * 0.55 / n) + zufall(i, art, form) * 2, l = 5 + zufall(i, art, form + 9) * 5 - i * 0.4, s = 0.45 + zufall(i, form, art + 3) * 0.7; let x = d < 0 ? x0 - 1 : x0 + dick - 1, v = y; for (let j = 0; j < l; j++) { x += d; v -= s; m.r(x, v, 2, j < l * 0.5 ? 2 : 1, j % 3 ? f : ton(f, 1.2)); if (j === (l * 0.55 | 0)) for (let q = 1; q < 4; q++) m.r(x + (q > 2 ? d : 0), v - q, 1, 1, f); } spitzen.push([x, v]); }
  extra(m, spitzen, oben); return m.rand(rand).c;
}
/** Ein Prisma mit schräger Spitze, von links beleuchtet; neig kippt es */
function prisma(m: Maler, x: number, unten: number, b: number, h: number, f: F3, neig = 0): void { for (let j = 0; j < h; j++) { const q = Math.min(b, 1 + Math.floor((h - j) * 1.1)), o = (b - q) * (neig < 0 ? 0.2 : neig > 0 ? 0.8 : 0.5), v = neig * j * 0.22; for (let i = 0; i < q; i++) m.p(x + o + i + v, unten - j, i < q * 0.35 ? f[0]! : i < q * 0.7 ? f[1]! : f[2]!); } }
const KRISTALL: readonly F3[] = [['#ffffff', '#c89aff', '#7a4ad0'], ['#ffffff', '#7fe8f0', '#2f98b8'], ['#ffffff', '#ff9fd8', '#b84a98']];
/** Je Gruppe: Prismen von hinten nach vorn (x, Breite, Höhe, Neigung) */
const GRUPPE: readonly (readonly (readonly [number, number, number, number])[])[] = [[[10, 6, 22, 0], [4, 5, 15, -0.6], [17, 5, 17, 0.6], [8, 4, 9, 0]], [[11, 8, 31, 0], [19, 4, 11, 0.4], [6, 5, 12, -0.3]], [[7, 5, 18, -0.7], [14, 6, 20, 0.7], [11, 4, 9, 0]], [[8, 7, 14, 0], [15, 5, 9, 0.5], [3, 5, 8, -0.4]]];
const BLATT: Record<string, readonly (readonly F3[])[]> = {
  bluete: [[['#ffe4ef', '#ff9fc4', '#d0668f'], ['#fff0f6', '#ffbcd8', '#e07fa8'], ['#ffd4e8', '#f484b4', '#b85a88']], [['#ffffff', '#f4e0f0', '#c49fc0'], ['#ecd8ff', '#c49cec', '#8a62b8'], ['#ffffff', '#ffe8c4', '#e0b07a']]], herz: [[], [['#fff8c0', '#ffd048', '#c98a22'], ['#fff2a8', '#f6be35', '#b0741c'], ['#ffffff', '#ffe07a', '#d09a30']]],
};
/** Laubkronen: hoch, breit und schirmförmig, zweistämmig */
function krone(form: number, art: number, f: F3, holz: string, rand: string, tupf: string): HTMLCanvasElement {
  const k = [f[1]!, f[1]!, f[2]!], d = [f[1]!, f[2]!, f[2]!], g = form % 3, m = new Maler(g === 0 ? 22 : 32, g === 0 ? 34 : g === 1 ? 27 : 29);
  if (g === 0) { stamm(m, 9, 23, 4, 10, holz); m.ball(11, 20, 7, 5, d, 0.5, art).ball(7.5, 14, 5.5, 5.5, f, 0.6, art + 1).ball(15, 14, 5, 5.5, k, 0.6, art + 2).ball(11, 8, 6.5, 6.5, f, 0.6, art + 3); }
  else if (g === 1) { stamm(m, 14, 15, 4, 11, holz); m.r(11, 17, 3, 2, holz).r(18, 16, 3, 2, ton(holz, 0.7)).ball(25, 12, 6, 4.5, k, 0.6, art).ball(7.5, 12, 6.5, 5, f, 0.6, art + 1).ball(16, 13.5, 9, 4, d, 0.5, art + 2).ball(15.5, 7.5, 9.5, 6, f, 0.6, art + 3); }
  else { stamm(m, 10, 16, 3, 12, holz); for (let i = 0; i < 9; i++) m.r(14 + i * 0.8, 26 - i, 3, 2, i > 5 ? holz : ton(holz, 0.7)); m.ball(23, 12, 7, 6, k, 0.6, art).ball(15, 16, 7, 4, d, 0.5, art + 1).ball(9.5, 9.5, 7.5, 7, f, 0.6, art + 2).ball(19, 7.5, 5, 4.5, f, 0.6, art + 3); }
  for (let i = 0; i < 26; i++) { const x = 3 + zufall(i, art, 5) * (m.b - 6) | 0, y = 3 + zufall(i, art, 6) * 15 | 0; if (m.g.getImageData(x, y, 1, 1).data[3]! > 100) m.p(x, y, i % 4 ? f[0]! : tupf); } return m.rand(rand).c;
}
/** Palme: Länge, Schwung und Zahl der Wedel wechseln; form 2 ist ein junger Busch von Wedeln */
function palme(form: number, art: number): HTMLCanvasElement {
  const l = (art + form) % 2 ? 1 : -1, h = [29, 18, 11, 24][form % 4]!, zug = [2, 7, 1, 6][form % 4]!, m = new Maler(38, h + 13), u = h + 10, f = ['#a8e05c', '#4fa844', '#2a6e3c'], ort = (t: number): number => 17 + Math.round(l * Math.sin(t * 1.5) * zug); for (let i = 0; i < h; i++) { const x = ort(i / h); m.r(x, u - i, 3, 1, i % 4 === 0 ? '#7a4c2c' : '#b08050').p(x, u - i, '#d8a870'); }
  const cx = ort(1) + 1, cy = 10, w0 = zufall(form, art, 4) * 0.5 - 0.25; for (const [w, r] of [[-0.3, 12], [0.4, 11], [-1.1, 10], [3.45, 12], [2.75, 11], [4.2, 10], [-1.9, 8]] as const) { const q = r - (form % 4 === 2 ? 2 : 0) + (zufall(r, form, art) * 3 | 0); for (let i = 0; i < q; i++) { const x = cx + Math.cos(w + w0) * i, y = cy + Math.sin(w + w0) * i * 0.8 + i * i / 26; m.r(x, y, 2, 2, i > q - 3 ? f[2]! : f[1]!).p(x, y - 1, f[0]!); if (i % 2) m.p(x, y + 2, f[2]!); } }
  if (form % 2) m.ball(cx - 1, 13, 2, 2, ['#b07a4a', '#7a4c2c', '#4f2f22']); return m.rand('#1f3a2c').c;
}
/** Kaktus: ohne Arme, mit einem, als Kugeln, als Gruppe */
function kaktus(form: number, art: number): HTMLCanvasElement {
  const m = new Maler(24, form % 4 === 1 ? 17 : 28), g = '#4f9f4a', h = '#8fd070', d = '#2f6e3c', u = m.h - 2, saeule = (x: number, b: number, a: number): void => { m.r(x, u - a, b, a, g).r(x, u - a + 1, Math.max(1, b >> 2), a - 1, h).r(x + b - 1, u - a + 1, 1, a - 1, d); for (let y = u - a + 3; y < u; y += 4) m.p(x + (b >> 1), y, '#f4ffd8'); };
  if (form % 4 === 1) { for (const [x, y, r] of [[8, 9, 6], [17, 11.5, 4]] as const) { m.ball(x, y, r, r * 0.85, [h, g, d]); for (let i = -r + 2; i < r; i += 2) m.r(x + i, y - r * 0.5, 1, r, i % 4 ? d : h); m.r(x - 1, y - r, 3, 2, art ? '#ff6a9a' : '#ffd048'); } } else if (form % 4 === 0) { saeule(4, 4, 11); saeule(9, 6, 23); saeule(16, 4, 15); } else if (form % 4 === 2) { saeule(9, 5, 17 + art * 2); m.r(14, u - 11, 5, 3, g).r(14, u - 9, 5, 1, d).r(17, u - 17, 3, 8, g).r(17, u - 16, 1, 7, h); if (art) m.r(10, u - 19 - art * 2, 3, 2, '#ff6a9a'); } else { for (const [x, y, a, b] of [[12, 21, 5, 5.5], [8, 12, 4, 5], [17, 13, 4, 4.5], [12, 6, 3, 3.5]] as const) { m.ball(x, y, a, b, [h, g, d]).p(x, y, '#f4ffd8').p(x - 2, y - 2, '#f4ffd8'); } m.r(16, 7, 3, 2, '#ff6a9a').r(7, 6, 2, 2, '#ff6a9a'); }
  return m.rand('#173a24').c;
}
/** Vulkangestein: Säulen, Platte, Zwilling, Brocken. Nicht jeder glüht */
function lava(form: number, art: number, erz: boolean): HTMLCanvasElement {
  const g = [['#7a6a74', '#4a3e4a', '#2c2430'], ['#86706c', '#584444', '#33262a'], ['#6c6470', '#463e4a', '#292430']][art]!, m = new Maler(20, form % 4 === 0 ? 20 : 15), e: [number, number][] = [];
  if (form % 4 === 0) { for (const [x, y, h] of [[8, 1, 13], [3, 6, 10], [13, 5, 11], [6, 9, 9], [11, 11, 7]] as const) m.r(x, y, 5, h, g[1]!).r(x, y + 1, 1, h - 1, g[0]!).r(x + 4, y + 1, 1, h - 1, g[2]!).r(x, y, 5, 2, ton(g[0]!, 1.15)); e.push([9, 5], [4, 10], [12, 14]); } // Basaltsäulen
  else if (form % 4 === 1) { m.ball(10, 9, 8.5, 4, g, 0.25, art).ball(12, 6.5, 5, 2.5, g, 0.3, art + 1); e.push([6, 9], [11, 6], [14, 10]); } else if (form % 4 === 2) { m.ball(14, 9.5, 4.5, 4, g, 0.3, art).ball(6.5, 7.5, 5, 5.5, g, 0.25, art + 1); e.push([5, 6], [8, 10], [14, 9]); } else { m.ball(10, 5.5, 5, 4, g, 0.25, art).ball(5, 10, 4, 3.4, g, 0.3, art + 1).ball(13.5, 10, 5, 3.6, g, 0.25, art + 2); e.push([9, 4], [5, 10], [14, 9]); }
  if ((art + form) % 3 === 0) { const [x, y] = e[1]!; m.p(x, y - 1, '#ff942e').p(x + 1, y, '#ffd048').p(x + 1, y + 1, '#ff641f'); } if (erz) for (const [x, y] of e) m.r(x, y, 2, 2, '#e07c36').p(x, y, '#ffcf8e'); return m.rand('#1a1018').c;
}
/** Das Geschwister Nummer form (ab 0) eines Gewächses; null, wenn es bei der Grundgestalt bleibt */
export function fremdform(insel: string, n: number, art: number, form: number): HTMLCanvasElement | null {
  const baum = n === EICHE || n === TANNE;
  switch (insel) {
    case 'bluete': case 'herz': { const f = BLATT[insel]![n === TANNE ? 1 : 0]![art]; if (baum && f) return krone(form, art, f, insel === 'herz' ? '#e8dcc4' : '#6a4038', insel === 'herz' ? '#5a3a1c' : '#5a2f4a', '#ffe07a'); return baum && art < 2 ? palme(form, art) : null; }
    case 'ring': return baum ? palme(form, art) : null;
    case 'duenen': return n === EICHE ? palme(form, art) : n === TANNE ? kaktus(form, art) : null;
    case 'moor': return n === TANNE ? kahl(form, art, ['#5a4a42', '#665446', '#4c443e'][art]!, '#26301f', (m, l) => { for (const [i, [x, y]] of l.entries()) if (i % 2 === art % 2) m.r(x, y + 1, 2, 4 + i, '#8fa05a').p(x, y + 5 + i, '#6c7c40'); }) : null; // Bartflechten
    case 'feuer': if (baum) return kahl(form, art, ['#3a2c34', '#46343a', '#322a3a'][art]!, '#140c14', (m, _, o) => { if ((form + art) % 2) m.p(14, o + 9, '#ff942e').p(14, o + 11, '#ff641f').p(15, o + 5, '#ffb43a'); }); return n === FELS || n === ADER ? lava(form, art, n === ADER) : null;
    case 'grotte': { if (n === BUSCH) return null; const f = KRISTALL[n === EICHE ? 0 : n === TANNE ? 1 : art]!, g = GRUPPE[form % 4]!, h = baum ? 1 : 0.55, m = new Maler(28, Math.ceil(Math.max(...g.map((q) => q[2])) * h) + 3), u = m.h - 2; for (const [x, b, a, s] of g) prisma(m, x, u, baum ? b : Math.max(3, b - 1), Math.max(5, a * h | 0), f, s); if (n === ADER) m.r(11, u - 3, 2, 2, '#e07c36').r(16, u - 2, 2, 2, '#ffcf8e'); return m.rand('#1a1838').c; }
  } return null;
}
