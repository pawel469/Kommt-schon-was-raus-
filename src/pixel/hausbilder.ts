// Jedes Gebäude hat seinen eigenen Umriss: ein großes Stück, das die Arbeit zeigt, eine eigene Dachform und Farbe und ein eigenes Wachsen in sieben Stufen.
// Wände, Dachdeckung, Türen und Fenster kommen vom Volk (baustil.ts), die Formen aus dem Baukasten (bauteile.ts).
import { FACH, HOLZW, STEINW, volk } from './baustil.ts';
import { BALKEN, Bau, DUNKEL, ERDE, FELS, GLANZ, GOLD, HELL, HOCHOFEN, LATTE, LEHM, NACHT, PUTZ, STAHL, ZIEGEL } from './bauteile.ts';
import type { Typ } from './daten.ts';
import { trampelpfad } from './feld.ts';
import { zufall } from './karte.ts';
import { toene as ton } from './maler.ts';
import { volkshaus } from './volksbild.ts';
import { herbergshaus } from './herbergenbild.ts';

/** Bewegung bei der Arbeit: wie viele Bilder und wie viele je Sekunde. Was hier fehlt, hat ein Bild */
export const TAKT: Partial<Record<Typ, [number, number]>> = {
  holzfaeller: [2, 2.5], steinbruch: [4, 1.6], haus: [2, 2], fischer: [2, 1.5], saegewerk: [4, 12], backhaus: [4, 1.5], traeger: [2, 3], markt: [2, 3], kohlemine: [4, 4], erzmine: [4, 4], goldmine: [4, 5], schmelze: [2, 4], kaserne: [2, 3],
  schaeferei: [2, 1], weberei: [2, 2.5], koehler: [2, 3], ziegelei: [2, 4], glashuette: [2, 4], goldschmied: [2, 2], stahlwerk: [2, 4], kristallhuette: [2, 1.5], badehaus: [2, 2], taucher: [4, 2], steinkreis: [4, 3], hof: [2, 2], leuchtturm: [2, 2], windmuehle: [4, 6], runenschmiede: [2, 4], lehmgrube: [4, 1.5], jagdhuette: [4, 1], herberge: [2, 1],
};
/** Wo es raucht und wo nachts Licht steht, gemessen vom linken unteren Eck des Bildes; bekannt, sobald das Haus einmal gemalt ist */
export interface Stellen { rauch: [number, number][]; licht: [number, number] }
const stellen = new Map<string, Stellen>();
export const hausstellen = (t: Typ, farbe: string, gr: number, art: number): Stellen | undefined => stellen.get(t + farbe + gr + art);
/** Welches Bild der Bewegung gerade dran ist; nr versetzt gleiche Häuser gegeneinander */
export const phase = (t: Typ, zeit: number, nr: number): number => { const q = TAKT[t]; return q ? Math.floor(zeit * q[1] + nr) % q[0] : 0; };

/** So viele Grundbilder hat ein Gebäude: andere Dachtönung, gespiegelt, anderes Beiwerk. Dazu kommen drei Züge aus dem Baukasten: schlicht, bewachsen, geflickt mit Gaube. Zusammen sind es drei bis neun Spielarten */
export const VARIANTEN: Partial<Record<Typ, number>> = {
  haus: 3, holzfaeller: 3, steinbruch: 3, hof: 3, saegewerk: 3, backhaus: 3, markt: 3, traeger: 2, fischer: 2, kohlemine: 2, erzmine: 2, goldmine: 2, schmelze: 2, kaserne: 2, schaeferei: 2, weberei: 2, koehler: 2, lehmgrube: 2, ziegelei: 2, glashuette: 2, goldschmied: 2, stahlwerk: 2, kristallhuette: 2,
};
const ZUEGE = 3;
/** Die Spielart hängt fest an der Nummer des Hauses */
export const variante = (t: Typ, id: number): number => id % ((VARIANTEN[t] ?? 1) * ZUEGE);

export function maleHaus(t: Typ, farbe: string, winter: boolean, ph: number, gr: number, art: number): HTMLCanvasElement {
  const oy = gr ? 38 : 8, h = 46 + oy, n = VARIANTEN[t] ?? 1, k = new Bau(farbe, winter, ph, gr, volk(farbe), h, oy, art % n, (art / n) | 0); MALE[t](k); const um = k.art === 1; if (um) { k.m.spiegle(); k.boden.spiegle(); } k.m.rand().schatten(k.boden, 30); k.m.unter(k.boden);
  const seite = (x: number): number => (um ? 34 - x : x); stellen.set(t + farbe + gr + art, { rauch: k.rauch.map(([x, y]) => [seite(x), 46 - y]), licht: [seite(k.licht[0]), 46 - k.licht[1]] }); return k.m.bild();
}
const pfad = (k: Bau, mx = 17, my = 38, rx = 17, ry = 7, f?: string): void => trampelpfad(k.boden, mx, my, rx, ry, k.gr >= 5 ? 2 : k.gr >= 3 ? 1 : 0, k.w, f);
const schnee = (k: Bau, x: number, y: number, b: number): void => { if (k.w) k.m.r(x, y, b, 1, '#ffffff'); };
/** Goldene Kante für die höchste Wuchsstufe */
const goldkante = (k: Bau, x: number, y: number, b: number): void => { if (k.gr >= 6) k.m.r(x, y, b, 2, GOLD).r(x, y, b, 1, GLANZ); };

const MALE: Record<Typ, (k: Bau) => void> = {
  /** Offener Unterstand, Stammpyramide und Hackklotz, auf dem die Axt arbeitet */
  holzfaeller(k) {
    const { gr, m } = k, F = '#6f9440'; pfad(k, 17, 39, 17, 6, k.w ? undefined : '#a5713a');
    if (gr >= 3) { const h = k.je(0, 0, 0, 14, 14, 22, 22); k.wand(3, 38 - h, 15, h, HOLZW); k.dach(1, 38 - h - 15, 19, 17, 'giebel', F); k.fenster(8, 41 - h); if (gr >= 5) k.fahne(3, 38 - h - 18, 14, k.farbe); }
    if (gr === 2 || gr === 3) for (const [a, b, f] of [[33, 23, BALKEN], [18, 28, '#c98d52'], [26, 25, HELL]] as const) k.lage((m) => m.linie(a, 38, b, 9, f, 2).r(b, 9, 2, 1, '#f6d8a0')); // Stangen, zum Trocknen aneinandergelehnt
    if (gr >= 4) k.lage((m) => { const o = k.je(0, 0, 0, 0, 2, -8, -14); m.linie(24, o, 19, 38, LATTE, 2).linie(25, o, 31, 38, BALKEN, 2).r(21, 22, 9, 2, LATTE).linie(25, o + 1, 25, 14, '#e6d9b8'); m.r(18, 14, 14, 4, '#9a5f32').r(18, 14, 14, 1, '#c98d52').r(18, 17, 14, 1, DUNKEL).ball(19, 16, 2, 2, ['#f6d8a0', '#dba862', '#8a5230']); if (gr >= 6) m.r(18, 14, 14, 1, GOLD).r(23, o - 1, 4, 3, GOLD).r(23, o - 1, 4, 1, GLANZ); });
    k.lage(() => { const li = k.art === 2; k.pfosten(3, li ? 26 : 30, li ? 14 : 10); k.pfosten(15, li ? 30 : 26, li ? 10 : 14); k.dach(0, 17, 20, 18, li ? 'links' : 'rechts', F); });
    k.lage(() => k.staemme(k.je(4, 3), 41, k.je(2, 2, 3, 3), k.je(2, 2, 3, 3)));
    k.lage((m) => { m.r(22, 37, 8, 6, '#8a5230').r(22, 37, 2, 6, '#b8794a').r(28, 37, 2, 6, DUNKEL).r(25, 39, 1, 4, DUNKEL).r(21, 42, 10, 1, '#7d4b2d').r(22, 36, 8, 2, '#f0cd90').r(24, 36, 4, 1, '#cf9c5a'); if (k.bild) m.linie(26, 35, 31, 30, HELL).r(24, 33, 4, 3, '#cfe0ee').r(24, 35, 4, 1, '#8c9bb0'); else m.linie(27, 26, 27, 32, HELL).r(24, 24, 4, 3, '#cfe0ee').r(24, 24, 1, 3, '#ffffff'); });
    if (k.art === 1) k.lage(() => k.bretter(12, 43, 9, gr >= 3 ? 3 : 2)); else if (k.art === 2) k.lage(() => { k.fass(14, 36); if (gr >= 2) k.leiter(1, 22, 20); }); m.p(20, 41, '#f0cd90').p(31, 41, '#f0cd90').p(21, 42, '#dba862'); if (gr >= 1) k.laterne(31, 34); goldkante(k, 2, 33, 14);
  },
  /** Grube in Stufen, darüber der Kran, der einen Block hebt */
  steinbruch(k) {
    const { gr, m, w } = k; pfad(k, 17, 37, 17, 8, w ? undefined : '#8a8078');
    const hoch = k.je(6, 8, 11, 14, 17, 20, 22), o = 30 - hoch; // Felswand
    for (let s = 0; s < 3; s++) { const y = Math.round(o + (s * (36 - o)) / 3), x = 1 + s * 2; for (let i = 0; i < 24 - s * 5; i++) { const z = (zufall((i / 4) | 0, s, 4) * 4) | 0; for (let j = y + z; j < 41; j++) m.p(x + i, j, j === y + z ? (w ? '#ffffff' : '#efe9dc') : k.art === 2 ? ((i + j) % 6 === 0 || j % 5 === 4 ? '#8f7c6c' : s === 1 ? '#ac9a86' : '#c4b29a') : (i + ((j / 4) | 0) * 3) % 7 === 0 || j % 4 === 3 ? '#8a8488' : s === 1 ? '#a39c98' : '#b8b0a8'); } }
    m.ball(15, 38, 10, 5, ['#8a8488', '#6b6573', '#4c4858']).ball(15, 39, 8, 3.4, ['#5f5a68', '#4c4858', '#3a3646']);
    if (gr >= 3) k.lage(() => { k.wand(1, 30, 10, 10, STEINW); k.dach(0, 22, 13, 10, k.art === 2 ? 'giebel' : 'links', '#7f8698'); k.tuer(3, 31); }); if (k.art === 2) k.lage(() => k.leiter(13, o + 4, 34 - o)); else if (k.art === 1) k.lage(() => { k.kiste(12, 37, 6, 5); });
    k.lage((m) => { const a = k.je(4, 2, 0, -2, -4, -6, -7); m.linie(25, 39, 25, a, BALKEN, 2).linie(25, a, 25, 39, HELL).linie(31, 40, 26, a + 12, LATTE).linie(26, a, 11, a + 5, LATTE, 2).linie(26, a + 1, 12, a + 6, DUNKEL).linie(26, a + 14, 17, a + 4, LATTE); k.w && m.linie(26, a - 1, 12, a + 4, '#ffffff');
      const y = a + 13 + [0, 3, 6, 3][k.ph]! + (gr > 2 ? 4 : 0); m.linie(12, a + 6, 12, y, '#efe3c4').r(8, y, 9, 7, '#cfc8bb').r(8, y, 9, 1, '#fffaf0').r(8, y + 6, 9, 1, '#7c7580').r(16, y, 1, 7, '#7c7580').r(12, y, 1, 7, '#e6d9b8'); if (gr >= 4) k.rad(27, a + 24, 6); if (gr >= 5) k.fahne(25, a - 9, 9, k.farbe, true); });
    k.lage(() => { k.m.r(20, 37, 6, 5, '#d8d0c2').r(20, 37, 6, 1, '#ffffff').r(25, 37, 1, 5, '#857d86').r(27, 38, 5, 4, '#b8b0a8').r(27, 38, 5, 1, '#efe9dc').r(20, 41, 12, 1, '#857d86'); if (gr >= 2) k.m.r(22, 33, 6, 4, '#c4bcb0').r(22, 33, 6, 1, '#fffaf0'); });
    if (gr >= 1) k.laterne(2, 42); goldkante(k, 20, 37, 6);
  },
  /** Wohnhaus unter spitzem Giebel in der Farbe des Volkes, mit Garten und Wäscheleine */
  haus(k) {
    const { gr, w, m } = k, F = k.v < 0 ? '#c24a34' : ton(k.farbe, 0.96), h = k.je(10, 12, 14, 21, 21, 29, 29), o = 41 - h, x = gr >= 4 ? 2 : 4, b = 21; pfad(k, 14, 41, 9, 4);
    if (gr >= 4) k.lage(() => { k.wand(20, 41 - h + 8, 12, h - 8, FACH); k.dach(18, 34 - h, 16, 16, 'giebel', '#d98a4a'); for (let y = 52 - h; y < 36; y += 9) k.fenster(24, y); });
    k.lage(() => { k.schlot(k.art === 2 ? x + 3 : x + 15, o - 17, 4, o, k.art === 1 ? ZIEGEL : w || k.art === 2 ? FELS : PUTZ); k.wand(x, o, b, h, FACH); k.dach(x - 3, o - 14, b + 6, 16, k.art === 2 ? 'scheune' : 'giebel', F); });
    k.tuer(x + 8, 32); k.fenster(x + 2, 32); k.fenster(x + 15, 32); for (let y = 23; y > o; y -= 8) for (const i of [2, 8, 15]) k.fenster(x + i, y); if (gr >= 2) k.fenster(x + 8, o - 6); else k.m.r(x + 9, o - 5, 3, 3, DUNKEL); k.licht = [x + 10, 32];
    if (k.art === 1) { for (const i of [2, 15]) m.r(x + i - 1, 37, 7, 1, BALKEN).p(x + i, 36, '#ff7a9a').p(x + i + 2, 36, '#ffe07a').p(x + i + 4, 36, '#ff7a9a').p(x + i + 1, 37, '#5aa03c'); k.lage(() => { k.fass(27, 36); if (gr >= 2) k.sack(23, 36); }); }
    else if (k.art === 2) { for (const i of [2, 15]) m.r(x + i - 1, 32, 1, 5, '#c8503a').r(x + i + 5, 32, 1, 5, '#a03a2a'); k.lage(() => { if (gr < 4) k.leiter(27, 24, 13); k.staemme(gr < 4 ? 24 : 23, 42, 2, gr >= 2 ? 2 : 1); }); }
    else if (gr < 4) k.lage((m) => { k.pfosten(31, 28, 13, 1); m.linie(25, 29, 31, 29, '#efe3c4').r(26, 30, 3, 5 + k.bild, '#ffffff').r(29, 30, 2, 4, '#ff9a8a'); }); if (gr >= 1) { k.zaun(1, 37, 9); k.blumen(12 + x, 42, 1); k.blumen(22, 42, 5); k.laterne(31, 42); } else k.blumen(4, 42, 2);
    if (gr >= 3 && gr < 5) k.schmuck(x + 10, o - 16); if (gr >= 5) k.fahne(x + 10, o - 24, 11); goldkante(k, x, 27, b);
  },
  /** Scheune mit geknicktem Dach, davor ein Kornfeld mit Vogelscheuche, später ein Silo */
  hof(k) {
    const { gr, w } = k, F = '#b8452f', h = k.je(7, 9, 11, 15, 17, 21, 23), u = 33, o = u - h; for (let y = 32; y < 45; y++) for (let x = 1; x < 33; x++) k.boden.p(x, y, w ? '#e4ecf4a0' : (y % 3 ? '#8a5c30b0' : '#6b4424b0'));
    if (gr >= 3) k.lage((m) => { const s = o - k.je(0, 0, 0, 1, 2, 3, 3); k.rund(27, s, u + 1, () => 4.6, k.v === 3 ? STAHL : PUTZ, 5); m.ball(27, s, 5.4, 5, w ? ['#ffffff', '#ffffff', '#cbdcec'] : [ton(k.farbe, 1.3), k.farbe, ton(k.farbe, 0.7)]).r(25, s + 6, 4, 4, NACHT).r(22, u - 7, 10, 1, BALKEN); if (gr >= 5) k.fahne(27, s - 13, 9, k.farbe, true); });
    k.lage((m) => { k.wand(3, o, 20, h, HOLZW); k.dach(0, o - 13, 26, 15, 'scheune', F); m.r(7, u - 9, 12, 9, '#fff0d8').r(8, u - 8, 10, 8, ['#8f3a2a', '#3f7a5a', '#b8781f'][k.art]!).linie(8, u - 8, 17, u - 1, '#fff0d8').linie(17, u - 8, 8, u - 1, '#fff0d8').r(12, u - 8, 1, 8, '#fff0d8'); m.r(10, o - 6, 6, 5, NACHT).r(11, o - 4, 4, 3, '#ffd95c').r(10, o - 7, 6, 1, '#fff0d8'); });
    if (gr >= 4) k.schmuck(13, o - 13); k.licht = [13, 28];
    k.lage((m) => { for (let r = 0; r < 2; r++) for (let x = 1 + r; x < 32; x += 2) { const y = 37 + r * 3, q = (x / 2 + r + k.bild) % 3 < 1 ? 1 : 0; if (w) m.r(x, y + 1, 1, 2, '#c9a878'); else m.r(x, y - 1, 1, 4, r ? '#d9982a' : '#b8781f').r(x + q * (x < 30 ? 1 : 0), y - 3, 1, 3, r ? '#ffe07a' : '#f0b83c'); } });
    if (k.art === 1) k.lage((m) => { for (const [x, y] of gr >= 2 ? [[28, 38], [23, 39], [26, 32]] as const : [[28, 38], [23, 39]] as const) m.ball(x, y, 4, 3.6, ['#ffe49a', '#e5b03c', '#a8762c']).ball(x, y, 1.6, 1.4, ['#c98a2c', '#ffe07a', '#c98a2c']); }); else k.lage((m) => { const x = gr >= 3 ? 24 : 27; m.r(x, 24, 1, 17, BALKEN).r(x - 4, 28, 9, 2, k.farbe).r(x - 1, 28, 3, 6, k.farbe).r(x - 5, 28, 1, 2, '#ffe07a').r(x + 5, 28, 1, 2, '#ffe07a').ball(x + 0.5, 25.5, 2.4, 2.4, ['#fff0cc', '#e8bc78', '#a8762c']).r(x - 3, 23, 7, 1, '#7a4a28').r(x - 1, 21, 3, 2, w ? '#ffffff' : '#a5683a'); });
    if (k.art === 2 && !w) k.lage((m) => { for (const x of [4, 11, 18]) m.ball(x, 41.5, 2.6, 2, ['#ffb85a', '#f08a2a', '#b05a1a']).p(x, 39, '#5aa03c'); }); if (gr >= 1) k.laterne(1, 40); goldkante(k, 3, o + 2, 20);
  },
  /** Pfahlhütte am Steg, ein großes Netz am Gestell und ein Boot */
  fischer(k) {
    const { gr } = k, F = '#3f9f9a', h = k.je(8, 9, 11, 17, 20, 25, 28), u = 34, o = u - h; for (let y = 34; y < 45; y++) for (let x = 1; x < 33; x++) if ((x - 17) ** 2 / 270 + (y - 39) ** 2 / 34 < 1) k.boden.p(x, y, (x + y * 3 + k.bild * 3) % 11 < 3 ? '#a8e4f0a0' : '#3f8fc0b0');
    for (const x of [3, 9, 15]) k.pfosten(x, u, 7);
    k.lage(() => { k.wand(3, o, 14, h, HOLZW); k.dach(0, o - 16, 20, 18, 'spitz', F); k.balken(1, u, 20, 2); }); k.tuer(6, u - 9); for (let y = u - 17; y > o - 1; y -= 8) k.fenster(7, y); k.licht = [9, 30];
    k.lage((m) => { const a = k.je(14, 12, 9, 6, 1, -4, -8); k.pfosten(21, a + 3, 38 - a, 1); k.pfosten(31, a, 41 - a, 1); m.linie(21, a + 3, 31, a, HELL); for (let x = 22; x < 31; x++) { const e = 32 - Math.round(Math.abs(x - 26.5) ** 1.5) + (x > 26 ? k.bild : 0); for (let y = a + 3; y < e; y++) m.p(x, y, (x + y) % 3 === 0 || (x - y + 60) % 3 === 0 ? '#f4ecd4' : '#7fa8b0'); m.p(x, e, '#e8503a'); } if (gr >= 5) k.fahne(31, a - 8, 9, k.farbe, true); });
    k.lage((m) => { const y = 36 + k.bild; for (let j = 0; j < 5; j++) m.r(12 + j, y + j, 20 - j * 2, 1, j === 0 ? '#f0c07a' : j === 1 ? k.farbe : j > 3 ? DUNKEL : LATTE); m.r(17, y - 1, 10, 1, NACHT).r(18, y - 2, 4, 2, '#a8c8d8').p(18, y - 2, '#ffffff').r(23, y - 2, 3, 2, '#7fa8c8').linie(27, y - 3, 31, y + 3, HELL); });
    if (gr >= 4) k.schmuck(10, o - 16); if (gr >= 2) k.lage((m) => { for (const y of gr >= 4 ? [21, 13] : [21]) { m.r(17, y - 1, 7, 1, HELL); for (const x of [18, 21]) m.r(x, y, 2, 5, '#9fc4d4').p(x, y, '#ffffff').p(x, y + 5, '#5a8fb0'); } }); if (gr >= 1) k.laterne(1, 34); schnee(k, 1, u, 19); goldkante(k, 1, u, 19);
  },
  /** Offene Halle, aus der rechts ein riesiges Sägeblatt ragt; davor fährt der Stamm */
  saegewerk(k) {
    const { gr } = k, F = '#e0803a', h = k.je(14, 15, 16, 17, 18, 20, 22), u = 37, o = u - h; pfad(k, 17, 39, 17, 6, k.w ? undefined : '#d9a45c');
    if (gr >= 3) k.lage(() => { const a = k.je(0, 0, 0, 13, 14, 16, 17); k.wand(3, o - a - 4, 15, a + 4, HOLZW); k.dach(0, o - a - 11, 21, 9, 'links', F); for (const x of [5, 11]) for (let y = o - 14; y > o - a - 1; y -= 8) k.fenster(x, y); if (gr >= 5) k.fahne(17, o - a - 14, 14); });
    k.lage((m) => { m.r(2, o, 20, h, '#4a2c22').r(2, o + 5, 20, 1, '#6b4130').r(2, o + 10, 20, 1, '#6b4130'); for (const x of [1, 10, 20]) k.pfosten(x, o - 1, u - o + 4); k.dach(-1, o - 8, 25, 9, k.art === 2 ? 'walm' : 'sattel', F); if (k.art === 2) k.leiter(12, o, h); if (gr >= 1) for (const x of [4, 7]) m.r(x, o + 6, 1, 7, '#cfe0ee').r(x - 1, o + 4, 3, 2, BALKEN); }); k.licht = [12, 29];
    k.lage((m) => { const r = k.je(8, 8.4, 9, 9.6, 10, 10.6), mx = 32 - r, my = 28.5; for (let y = -13; y <= 13; y++) for (let x = -13; x <= 13; x++) { const d = Math.hypot(x, y), a = Math.atan2(y, x) + (k.ph * Math.PI) / 24, z = ((a * 12) / (Math.PI * 2) + 12) % 1; if (d < r + (1 - z) * 2) m.p(mx + x, my + y, d < 1.6 ? NACHT : d < 3 ? '#e8503a' : d > r ? '#8c9bb0' : Math.abs(x + y) < 2 ? '#ffffff' : Math.abs(d - r * 0.7) < 0.5 ? '#a4b4c6' : x + y < 0 ? '#e4ecf4' : '#bccada'); } if (gr >= 6) m.r(mx - 1, my - 1, 3, 3, GOLD); });
    k.lage((m) => { m.r(1, 35, 23, 5, '#9a5f32').r(1, 35, 23, 1, '#d39a5c').r(1, 39, 23, 1, DUNKEL).ball(2.5, 37.5, 2.2, 2.6, ['#f6d8a0', '#dba862', '#8a5230']).p(24, 33 - k.ph, '#ffe9b0').p(26, 35 - k.ph, '#ffe9b0').r(3, 40, 2, 2, NACHT).r(18, 40, 2, 2, NACHT); }); k.lage(() => { if (k.art === 2) k.staemme(22, 43, 2, k.je(1, 2)); else k.bretter(23, 43, 10, k.je(2, 3, 3, 4, 4)); }); if (k.art === 1) k.lage(() => k.fass(2, 28));
    if (gr >= 1) k.laterne(1, 34);
  },
  /** Runder Kuppelofen aus Lehm mit dickem Schornstein, vorn glüht das Loch */
  backhaus(k) {
    const { gr, w, m } = k, r = k.je(10, 11, 12, 13), my = 41, H = k.je(15, 18, 20, 21), F = '#c9603a'; pfad(k, 16, 41, 13, 4);
    if (gr >= 3) k.lage(() => { const h = k.je(0, 0, 0, 24, 26, 33, 35), o = 38 - h; k.wand(13, o, 18, h, FACH); k.dach(11, o - 11, 22, 13, 'walm', F); for (let y = o + 4; y < 24; y += 8) { k.fenster(17, y); k.fenster(24, y); } if (gr >= 5) k.fahne(31, o - 16, 13, k.farbe, true); });
    k.lage(() => k.schlot(gr >= 3 ? 4 : 18, k.je(12, 8, 4, 2, 0, -5, -6), 6, 34, k.art === 2 ? FELS : ZIEGEL)); const L = k.art === 2 ? PUTZ : LEHM;
    k.lage((m) => { const mx = 13; for (let y = 0; y < H; y++) { const t = (y + 1) / H, b = Math.round(r * Math.sqrt(1 - (1 - t) ** 2.3)); for (let x = -b; x < b; x++) { const z = zufall(((x + 40) / 5) | 0, ((y + (x & 4 ? 2 : 0)) / 4) | 0, 9), s = x < -b * 0.35 ? 0 : x < b * 0.45 ? 1 : 2, naht = (y + 3) % 5 === 4 || (x + 40 + ((((y + 3) / 5) | 0) % 2) * 4) % 8 === 0; m.p(mx + x, my - H + y, w && y < 5 - Math.abs(x) / 4 ? '#ffffff' : naht ? ton(L[s]!, 0.82) : z > 0.8 ? ton(L[s]!, 1.15) : L[s]!); } } m.r(mx - r, my - 2, r * 2, 2, '#a39c98').r(mx - r, my - 2, r * 2, 1, '#d6cfc2'); });
    m.ball(13, 34, 6, 6.4, ['#a5563a', '#8a4232', '#6b3028']).r(7, 34, 12, 6, '#8a4232'); k.glut(9, 30, 8, 9); k.licht = [13, 34]; k.balken(6, 39, 14, 2);
    if (k.ph) k.lage((m) => { const x = [0, 15, 11, 15][k.ph]!; m.linie(x + 4, 38, x + 11, 42, HELL).r(x, 37, 5, 1, '#cf9257').ball(x + 2.5, 35.5, 2.4, 1.8, k.ph === 1 ? ['#fff4dc', '#f0d8a8', '#c9a878'] : ['#ffe0a0', '#dc9648', '#96552a']); }); // der Brotschieber: Teig hinein, Brot heraus
    if (k.art === 2) k.lage(() => k.staemme(23, 42, 2, k.je(1, 2))); else if (k.art === 1) k.lage(() => { k.sack(23, 36); k.sack(28, 36); if (gr >= 2) k.sack(25, 31); }); else k.lage((m) => { m.r(23, 35, 10, 2, HELL).r(23, 37, 10, 1, DUNKEL).r(24, 38, 1, 4, BALKEN).r(31, 38, 1, 4, BALKEN).ball(26, 33.5, 2.6, 2, ['#ffe0a0', '#dc9648', '#96552a']).ball(30.5, 33.5, 2.6, 2, ['#ffe0a0', '#dc9648', '#96552a']); if (gr >= 2) m.ball(28, 30.6, 2.6, 2, ['#ffe0a0', '#dc9648', '#96552a']); });
    if (gr >= 1) k.lage((m) => m.r(21, 18, 9, 1, NACHT).r(25, 19, 1, 1, NACHT).ball(25.5, 23, 3.6, 3.4, ['#ffe0a0', '#dc9648', '#96552a']).r(23, 22, 2, 2, '#7a4a2c').r(26, 22, 2, 2, '#7a4a2c').p(25, 25, '#7a4a2c')); goldkante(k, 1, 39, 5);
  },
  /** Speicher auf Stelzen, am Ausleger hängt eine Kiste, unten steht der beladene Karren */
  traeger(k) {
    const { gr } = k, F = k.v < 0 ? k.farbe : ton(k.farbe, 0.85), h = k.je(8, 9, 10, 16, 17, 20, 21), u = 26, o = u - h; pfad(k, 17, 38, 17, 7);
    if (gr >= 4) k.lage((m) => { const y = o - 8; k.wand(2, y, 9, 14, FACH); m.r(5, y + 3, 3, 3, '#ffd96a'); k.haube(7, y + 1, 6, F); });
    k.lage((m) => { m.r(3, u, 20, 13, '#3a2428'); for (const x of [2, 12, 22]) k.pfosten(x, u, 15); m.linie(4, u + 5, 8, u + 1, LATTE).linie(21, u + 5, 17, u + 1, LATTE); k.wand(2, o, 22, h, FACH); k.balken(1, u - 1, 24, 2); });
    k.lage((m) => { k.dach(-1, o - 13, 28, 15, 'giebel', F); m.r(10, o - 5, 6, 6, NACHT).r(11, o - 4, 4, 5, '#ffd96a'); }); for (let y = u - 8, n = 0; y > o - 1; y -= 8, n++) k.lage((m) => { m.r(9, y, 8, 7, NACHT).r(5, y, 4, 7, LATTE).r(17, y, 4, 7, LATTE).r(5, y, 4, 1, HELL).r(17, y, 4, 1, HELL).linie(5, y + 6, 8, y + 1, BALKEN).linie(17, y + 1, 20, y + 6, BALKEN); if (n === 1) { k.sack(9, y + 1); k.sack(12, y + 1); } else { k.kiste(10, y + 2, 5, 5); if (n) m.r(11, y, 4, 2, k.farbe); } }); k.licht = [12, 32]; // offene Ladeluken statt Fenster: Hier wohnt niemand
    k.lage((m) => { const y = k.je(24, 23, 22, 18, 17, 12, 12) + k.bild; k.balken(16, o - 9, 17, 2); m.linie(24, o - 1, 30, o - 8, LATTE).r(29, o - 7, 1, y - o + 7, '#efe3c4'); k.kiste(26, y, 7, 6); });
    k.lage((m) => { m.r(4, 34, 14, 3, LATTE).r(4, 34, 14, 1, HELL).linie(18, 36, 23, 33, BALKEN); k.kiste(5, 29, 6, 5); k.sack(11, 28); }); k.lage(() => k.rad(11, 38, 4, '#c98d52'));
    if (gr >= 5) k.fahne(31, o - 18, 10, k.farbe, true); k.lage(() => { k.kiste(25, 37, 7, 5); if (gr >= 2) k.kiste(26, 32, 6, 5); if (gr >= 3) k.fass(20, 36); }); if (gr >= 1) k.laterne(1, 42); goldkante(k, 1, u - 1, 24);
  },
  /** Drei bunte Stände in Stufen, darüber Wimpel; später eine offene Markthalle mit Uhr */
  markt(k) {
    const { gr, w } = k; pfad(k, 17, 38, 17, 7); if (gr >= 3) for (let y = 31; y < 45; y++) for (let x = 0; x < 34; x++) if ((x + y) % 4 && y % 3) k.boden.p(x, y, w ? '#d5dfeac0' : '#c8bda8c0');
    if (gr >= 3) k.lage((m) => { const o = k.je(0, 0, 0, 13, 12, 9, 8); m.r(5, o + 8, 24, 32 - o, '#5a3a34'); for (const x of [4, 12, 20, 28]) { m.r(x, o + 6, 3, 34 - o, '#d8cbb4').r(x, o + 6, 1, 34 - o, '#fff6e4').r(x + 2, o + 6, 1, 34 - o, '#9c8c80'); } for (const x of [7, 15, 23]) m.r(x, o + 7, 5, 2, '#d8cbb4').p(x, o + 9, '#d8cbb4').p(x + 4, o + 9, '#d8cbb4'); k.dach(1, o - 5, 33, 12, 'walm', '#d8a03f'); if (gr >= 5) for (const x of [7, 15, 23]) m.r(x, o + 16, 5, 1, '#d8cbb4').r(x + 1, o + 10, 3, 4, '#ffd96a'); });
    if (gr >= 4) k.lage((m) => { const y = k.je(0, 0, 0, 0, 1, -2, -3); k.wand(12, y, 10, 14, FACH); m.ball(17, y + 6, 3.6, 3.6, ['#ffffff', '#fff6dc', '#e0c794']).r(17, y + 3, 1, 4, NACHT).r(17, y + 6, 2, 1, NACHT); k.haube(17, y + 1, 6, k.farbe); if (gr >= 5) k.fahne(30, y - 4, 14, k.farbe, true); });
    const stand = (x: number, y: number, b: number, f: string, ware: readonly (readonly string[])[]): void => k.lage((m) => { k.pfosten(x + 1, y + 6, 15, 1); k.pfosten(x + b - 2, y + 6, 15, 1); m.r(x + 2, y + 7, b - 4, 8, '#4a2c22').r(x, y + 14, b, 7, LATTE).r(x, y + 14, b, 1, '#ffdf9e').r(x, y + 17, b, 1, DUNKEL); for (let i = 0; i < b; i++) { const s = ((i / 3) | 0) % 2 ? '#fff6e4' : f, e = Math.round(Math.abs(i - (b - 1) / 2) * 0.35); m.r(x + i, y + e, 1, 8 - e, s).p(x + i, y + e, w ? '#ffffff' : ton(s, 1.3)); if (w) m.r(x + i, y + e, 1, 3, '#ffffff'); if (i % 3 !== 2) m.p(x + i, y + 8, ton(s, 0.75)); m.p(x + i, y + 7, ton(s, 0.85)); } ware.forEach((q, i) => m.ball(x + 3 + i * 4, y + 13, 2.2, 2, q)); });
    const A = ['#ffb0a8', '#f04a5a', '#a5304a'], B = ['#ffe07a', '#e5b03c', '#a8762c'], C = ['#c8ee74', '#72bd42', '#3f8540'], D = ['#f8d48e', '#d48a3e', '#96552a'];
    if (gr < 3) k.lage((m) => { k.pfosten(16, k.je(6, 3, 0), 30, 2); const a = k.je(6, 3, 0); for (const s of [-1, 1]) for (let i = 0; i < 15; i++) { const x = 17 + s * i, y = a + 2 + Math.round(Math.sin((i / 15) * 1.7) * 10); m.p(x, y, '#efe3c4'); if (i % 4 === 2) m.r(x, y + 1, 2, 2 + ((i + k.bild) & 1), [k.farbe, '#ffd048', '#7cc850', '#ffffff'][(i / 4) | 0]!); } if (gr >= 2) k.fahne(16, a - 5, 7); });
    stand(1, 14, 14, ['#e5a52c', '#d8508a', '#4fb0b8'][k.art]!, [[D, B, D], [A, D, A], [B, C, B]][k.art]!); stand(19, 16, 14, ['#4f9f4a', '#e5a52c', '#d9682f'][k.art]!, [[C, A, C], [B, C, D], [D, D, A]][k.art]!); stand(8, 21, 18, k.v < 0 ? '#d8432f' : k.farbe, [A, B, C, D]); k.licht = [17, 33];
    if (gr >= 1) k.lage(() => { if (k.art === 1) { k.sack(1, 36); k.fass(28, 36); } else if (k.art === 2) { k.kiste(1, 37, 6, 5); k.sack(28, 36); } else { k.fass(1, 36); k.kiste(27, 37, 6, 5); } }); goldkante(k, 8, 35, 18);
  },
  kohlemine(k) { mine(k, 0); }, erzmine(k) { mine(k, 1); }, goldmine(k) { mine(k, 2); },
  /** Mächtiger Hochofen, breit am Fuß, mit Schrägaufzug und fließendem Eisen */
  schmelze(k) {
    const { gr, w } = k, o = k.je(10, 6, 3, 0, -3, -6, -8); pfad(k, 17, 39, 17, 6, w ? undefined : '#5f4a48');
    if (gr >= 4) k.lage((m) => { k.rund(27, o + 16, 40, (t) => 3.4 + t * 1.6, HOCHOFEN); m.r(22, o + 14, 10, 3, '#8f8790').r(22, o + 14, 10, 1, w ? '#ffffff' : '#c4bcc8'); k.rauch.push([27, o + 14]); });
    k.lage((m) => { m.linie(1, 38, 13, o + 5, BALKEN, 2).linie(1, 37, 13, o + 4, HELL); for (let i = 0; i < 4; i++) m.r(3 + i * 3, 35 - i * ((33 - o) / 4), 1, 4 + i * ((33 - o) / 4), LATTE); const t = 0.35 + k.bild * 0.14; m.r(1 + 12 * t - 2, 37 - (33 - o) * t - 4, 6, 4, '#5b6076').r(1 + 12 * t - 1, 37 - (33 - o) * t - 5, 4, 1, '#d9793a'); });
    k.lage((m) => { k.rund(18, o + 3, 41, (t) => 6 + (t < 0.55 ? t * 6 : 3.3 + (t - 0.55) * 3.5), HOCHOFEN); for (const y of [o + 9, Math.round((o + 41) / 2)]) m.r(9, y, 18, 2, '#5b6076').r(9, y, 18, 1, '#8c9bb0'); m.r(10, o, 16, 4, '#8f8790').r(10, o, 16, 1, w ? '#ffffff' : '#c4bcc8').r(12, o, 12, 1, k.bild ? '#ffb03a' : '#ff7a26').r(14, o - 2 - k.bild, 7, 2 + k.bild, k.bild ? '#ffd048' : '#ff9a3a').r(16, o - 4 + k.bild, 2, 2, '#ffe88a'); }); k.rauch.push([18, o - 3]);
    k.glut(13, 29, 10, 9); k.licht = [18, 32];
    k.lage((m) => { m.r(14, 38, 8, 4, NACHT).r(15, 38, 6, 4, k.bild ? '#ffd048' : '#ff9a3a').r(17, 38, 2, 4, '#fff2a8').r(6, 40, 9, 2, NACHT).r(6, 40, 9, 1, k.bild ? '#ff9a3a' : '#ffd048'); });
    k.lage((m) => { for (let i = 0; i < k.je(2, 2, 3, 4); i++) m.r(25 + (i % 2), 40 - i * 2, 7, 2, '#8fa4bd').r(25 + (i % 2), 40 - i * 2, 7, 1, '#e4f0fa'); }); if (gr >= 1) k.laterne(3, 42); if (gr >= 5) k.fahne(23, o - 11, 12); goldkante(k, 9, o + 9, 18);
  },
  /** Übungshof hinter spitzen Pfählen: Wachturm links, Zielscheibe rechts */
  kaserne(k) {
    const { gr, w } = k, stein = gr >= 3; pfad(k, 17, 36, 17, 8, w ? undefined : '#c9a06a');
    const zinnen = (x: number, y: number, b: number): void => { for (let i = 0; i < b; i += 5) k.m.r(x + i, y, 3, 4, k.v === 3 ? '#8a849c' : '#d6cfc2').r(x + i, y, 3, 1, w ? '#ffffff' : '#fffaf0'); };
    if (gr >= 5) k.lage(() => { const o = gr >= 6 ? -3 : 0; k.wand(10, o, 17, 36 - o, STEINW); zinnen(9, o - 4, 20); k.fenster(13, o + 6); k.fenster(20, o + 6); k.fahne(18, o - 13, 9); });
    if (stein) k.lage(() => { k.wand(12, 18, 21, 18, STEINW); zinnen(12, 14, 21); }); else for (let x = 12; x < 33; x += 3) k.pfahl(x, 23, 14);
    k.lage((m) => { const o = k.je(14, 12, 10, 6, 4, 1, -2); if (stein) k.wand(2, o, 11, 38 - o, STEINW); else { k.pfosten(2, o + 6, 32 - o); k.pfosten(10, o + 6, 32 - o); m.linie(3, o + 22, 10, o + 12, LATTE).linie(3, o + 12, 10, o + 22, LATTE); k.wand(1, o + 1, 12, 9, HOLZW); m.r(3, o + 3, 8, 3, NACHT); } k.dach(-1, o - 9, 16, 11, k.v === 3 ? 'spitz' : 'walm', k.farbe); if (stein) { m.r(6, o + 5, 2, 5, NACHT); m.r(6, o + 14, 2, 5, NACHT); } });
    k.lage((m) => { m.linie(20, 37, 23, 26, BALKEN, 2).linie(30, 37, 27, 26, BALKEN, 2).ball(25.5, 27.5, 6.6, 6.6, ['#ffffff', '#f4ecdc', '#c4b8a4']).ball(25.5, 27.5, 5, 5, ['#ff7a5a', '#e0402f', '#a02a26']).ball(25.5, 27.5, 3.2, 3.2, ['#ffffff', '#f4ecdc', '#d4c8b4']).ball(25.5, 27.5, 1.6, 1.6, ['#ffe07a', '#ffd048', '#cf8a22']); if (k.bild) m.linie(26, 27, 31, 24, NACHT).p(32, 23, '#ffffff'); else m.linie(23, 29, 28, 32, NACHT).p(29, 33, '#ffffff'); });
    k.lage(() => { for (let x = 1; x < 33; x += 3) if (x < 11 || x > 18) k.pfahl(x, 36, 6); }); k.lage((m) => { m.r(14, 29, 1, 9, LATTE).r(16, 28, 1, 10, LATTE).r(18, 29, 1, 9, LATTE).p(14, 28, '#e4ecf4').p(16, 27, '#e4ecf4').p(18, 28, '#e4ecf4').r(13, 34, 7, 1, DUNKEL); }); k.licht = [8, 24];
    if (gr < 5) k.fahne(6, k.je(14, 12, 10, 6, 4) - 18, 10); if (gr >= 1) k.laterne(12, 42); goldkante(k, 12, 20, stein ? 21 : 0);
  },
  /** Schäferkarren mit rundem Dach auf großen Rädern, Schafe im Pferch */
  schaeferei(k) {
    const { gr } = k, F = '#7fae5a', h = k.je(9, 10, 11, 11), u = 34, o = u - h; pfad(k, 24, 39, 10, 5);
    if (gr >= 3) k.lage(() => { const a = k.je(0, 0, 0, 12, 14, 21, 22); k.wand(15, 33 - a, 17, a, HOLZW); k.dach(12, 33 - a - 9, 22, 11, 'links', '#c98a4a'); k.m.r(20, 25, 8, 8, NACHT).r(21, 28, 6, 5, '#e8d5a0'); if (a > 18) { k.fenster(18, 36 - a); k.fenster(25, 36 - a); } });
    k.lage((m) => { const y = k.je(0, 0, 0, 0, -8, -14, -14); if (y) { k.wand(4, y + 10, 12, 22, HOLZW); k.dach(1, y, 18, 12, 'spitz', '#c98a4a'); m.ball(10, y + 17, 2.6, 2.6, ['#ffffff', '#f4ecdc', '#c4b8a4']); } });
    k.lage((m) => { k.wand(3, o, 17, h, HOLZW); k.dach(1, o - 10, 21, 12, 'tonne', F); m.r(2, u, 19, 2, BALKEN).r(2, u, 19, 1, HELL).linie(20, u + 1, 24, u + 5, LATTE); }); k.fenster(5, o + 3); k.tuer(12, u - 9); k.licht = [8, 28]; if (gr < 3) k.schlot(15, o - 14, 2, o - 6, STAHL);
    k.lage(() => { k.rad(6, 37, 4, '#c98d52'); k.rad(16, 37, 4, '#c98d52'); });
    k.lage(() => { k.schaf(22, 30 + k.bild, true); }); if (gr >= 1) k.lage(() => k.schaf(24, 34, false)); k.lage(() => { k.zaun(20, 37, 13); }); if (gr >= 2) k.lage((m) => m.ball(4, 40, 3, 2.6, ['#ffffff', '#fff8ea', '#cbbfae']).ball(9, 41, 2.4, 2, ['#ffffff', '#fff8ea', '#cbbfae']));
    if (gr >= 5) k.fahne(31, 0, 13, k.farbe, true); if (gr >= 1) k.laterne(1, 34); goldkante(k, 2, u, 19);
  },
  /** Hohe Gestelle mit langen Tuchbahnen, dahinter ein schmales Haus */
  weberei(k) {
    const { gr } = k, F = '#8a6ad0', h = k.je(10, 12, 15, 22, 23, 28, 29), o = 39 - h; pfad(k, 17, 40, 17, 4);
    k.lage(() => { k.wand(2, o, 15, h, FACH); k.dach(0, o - 12, 19, 14, 'scheune', F); }); k.tuer(3, 30); k.fenster(10, 31); for (let y = 21; y > o; y -= 8) { k.fenster(4, y); k.fenster(10, y); } k.licht = [10, 32]; if (gr >= 2) k.lage(() => k.rad(9, o - 5, 3, GOLD));
    const bahn = (x: number, y: number, b: number, e: number, f: string, n: number): void => { for (let i = 0; i < b; i++) for (let j = y; j < e + ((i + n + k.bild * 2) % 4 < 2 ? 1 : 0); j++) k.m.p(x + i, j, (j - y) % 8 === 6 ? ton(f, 1.5) : (i + k.bild * 2 + ((j / 5) | 0)) % 5 === 0 ? ton(f, 0.78) : i === 0 ? ton(f, 1.25) : f); };
    k.lage(() => { const a = k.je(8, 6, 3, 0, -3, -6, -8); k.pfosten(17, a, 42 - a, 1); k.pfosten(32, a, 42 - a, 1); k.balken(16, a + 1, 18, 2); bahn(19, a + 3, 5, 34, '#d9487a', 0); bahn(26, a + 3, 5, 36, k.v < 0 ? '#3f8fc8' : k.farbe, 2); });
    k.lage((m) => { bahn(12, k.je(28, 27, 26, 24), 8, 40, '#f6be35', 1); k.balken(11, k.je(27, 26, 25, 23), 10, 2); k.pfosten(11, k.je(27, 26, 25, 23), 15, 1); k.pfosten(20, k.je(27, 26, 25, 23), 15, 1); if (gr >= 1) for (const [x, f] of [[23, '#d9487a'], [27, '#5fb8a0'], [31, '#f6be35']] as const) m.ball(x, 40, 2, 2, [ton(f, 1.4), f, ton(f, 0.7)]); });
    if (gr >= 4) k.schmuck(9, o - 12); if (gr >= 5) k.fahne(15, -12, 14, k.farbe, true); if (gr >= 1) k.laterne(1, 42); goldkante(k, 2, 28, 15);
  },
  /** Qualmende Erdhügel und eine Hütte, deren Dach bis zum Boden reicht */
  koehler(k) {
    const { gr, w } = k; pfad(k, 17, 39, 17, 6, w ? undefined : '#3a3030');
    const meiler = (mx: number, u: number, r: number, h: number): void => { k.lage((m) => { for (let y = 0; y < h; y++) { const t = (y + 1) / h, b = Math.round(r * t ** 0.75 + 1); for (let x = -b; x < b; x++) { const z = zufall(x + mx, y, 3), s = x < -b * 0.3 ? 0 : x < b * 0.4 ? 1 : 2; m.p(mx + x, u - h + y, w && y < h * 0.35 && z > 0.25 ? '#e8f0f8' : z > 0.86 ? '#6f8a3c' : z > 0.7 ? ton(ERDE[s]!, 1.2) : ERDE[s]!); } } m.r(mx - 2, u - h - 1, 4, 2, NACHT); for (const [x, y] of [[-r * 0.5, h * 0.4], [r * 0.4, h * 0.45]] as const) m.r(mx + x, u - y, 2, 2, k.bild ? '#ffb03a' : '#ff7a26'); }); k.rauch.push([mx, u - h - 2]); };
    if (gr >= 3) meiler(9, 32, 8, k.je(0, 0, 0, 20, 24, 32, 34)); meiler(gr >= 3 ? 23 : 22, 40, k.je(9, 10, 10, 10), k.je(19, 23, 28, 32, 36, 42, 45)); k.glut(gr >= 3 ? 20 : 19, 34, 6, 6);
    k.lage((m) => { const x = 0, o = k.je(24, 23, 22, 21); k.dach(x, o, 15, 42 - o, 'giebel', '#5f7a46'); m.r(5, 34, 5, 8, NACHT).r(6, 35, 3, 7, '#ffb85a40'); }); k.lage((m) => { for (let i = 0; i < 4; i++) m.r(26 + (i % 2) * 3, 38 + (i >> 1) * 2, 4, 2, '#26263a').p(26 + (i % 2) * 3, 38 + (i >> 1) * 2, '#8b8ca6'); }); if (gr >= 2) k.lage(() => k.staemme(13, 43, 2, 1));
    if (gr >= 5) k.fahne(1, 12, 18, k.farbe); if (gr >= 1) k.laterne(31, 38); goldkante(k, 5, 33, 5);
  },
  /** Flache rote Grube in Stufen mit Leiter, dahinter ein rundes Töpferhaus mit Kegeldach */
  lehmgrube(k) {
    const { gr, w } = k, T = ['#e0986a', '#b8683e', '#7e4229'] as const; pfad(k, 17, 37, 17, 8, w ? undefined : '#b8683e');
    k.lage(() => { const h = k.je(8, 9, 12, 17, 18, 22, 23), o = 30 - h; k.rund(9, o, 31, () => 7, k.v === 3 ? STAHL : k.v === 1 ? ['#ffffff', '#eef2ee', '#a9bfcc'] : LEHM, 5); k.dach(-1, o - 13, 20, 15, 'spitz', '#c9803a'); k.tuer(4, 22); for (let y = 14; y > o + 1; y -= 8) k.fenster(7, y); if (gr >= 4) k.schmuck(9, o - 13); if (gr >= 5) k.fahne(16, o - 12, 10); }); k.licht = [9, 26];
    k.lage((m) => { m.ball(19, 36, 14, 6.6, T).ball(20, 36.5, 11.5, 5, ['#7e4229', '#8e4c30', '#c47648']).ball(20, 37, 9, 3.6, ['#6a3422', '#7a3e28', '#a55a38']).ball(20, 38, 6, 2, ['#4a6a80', '#6fa8c0', '#a8d8e4']); if (w) m.r(9, 31, 14, 1, '#ffffff'); });
    if (gr >= 2) { const o = k.je(0, 0, 12, 9, 7, 5, 3), y = 21 + [0, 4, 8, 4][k.ph]!; k.lage((m) => m.linie(23, o, 16, 34, LATTE, 2).linie(23, o, 31, 34, BALKEN, 2).r(22, o - 1, 4, 3, gr >= 6 ? GOLD : DUNKEL)); k.lage((m) => m.r(23, o + 2, 1, y - o - 2, '#efe3c4').r(21, y - 1, 5, 1, k.ph === 2 ? '#a9b8c8' : T[0]).r(20, y, 7, 5, '#66738f').r(20, y, 7, 1, '#a9b8c8').r(26, y + 1, 1, 4, '#3b4259')); } // Dreibein mit Eimer über der Grube, vorher eine Leiter
    else k.lage((m) => { m.linie(24, 39, 28, k.je(22, 21, 20, 18, 16), HELL).linie(28, 39, 32, k.je(22, 21, 20, 18, 16), BALKEN); for (let y = 38, i = 0; y > k.je(24, 23, 22, 20, 18); y -= 3, i++) m.r(25 + ((39 - y) / 17) * 4, y, 5, 1, LATTE); });
    k.lage((m) => { const krug = (x: number, y: number, r: number): void => { m.ball(x, y, r, r + 0.6, T).r(x - 1, y - r - 2, 3, 2, T[1]).r(x - 2, y - r - 2, 4, 1, T[0]); }; krug(4, 38, 3); if (gr >= 1) krug(9.5, 40, 2.4); if (gr >= 2) krug(29, 40, 2.4); if (gr >= 3) krug(4, 32, 2.4); });
    k.lage((m) => { const q = [0, 1, 3, 1][k.ph]!, x = gr >= 2 ? 11 : 14; m.linie(x, 28 + q, x, 35 + q, HELL).r(x - 1, 27 + q, 3, 1, BALKEN).r(x - 2, 35 + q, 5, q > 2 ? 2 : 4, '#a9b8c8').r(x - 2, 35 + q, 5, 1, '#ffffff'); if (q === 1) m.r(x - 1, 38, 3, 1, T[0]); }); // der Spaten sticht if (gr >= 1) k.laterne(1, 31); goldkante(k, 3, 20, 12);
  },
  /** Flaschenofen: unten bauchig, oben ein langer Hals. Daneben Regale voller Ziegel */
  ziegelei(k) {
    const { gr, w } = k, o = k.je(6, 2, -2, -5, -7, -10, -11), R = ['#f0936a', '#cf573a', '#8a3428'] as const; pfad(k, 17, 40, 17, 5, w ? undefined : '#b8603e');
    if (gr >= 4) k.lage((m) => { k.rund(26, o + 14, 38, (t) => t < 0.35 ? 2.6 : 2.6 + Math.sin(Math.min(1, (t - 0.35) / 0.5) * 1.57) * 4, R); m.r(22, o + 13, 7, 2, w ? '#ffffff' : '#d6cfc2'); k.rauch.push([26, o + 13]); });
    k.lage((m) => { k.rund(12, o, 41, (t) => t < 0.3 ? 3.4 + t : 3.7 + Math.sin(Math.min(1, (t - 0.3) / 0.5) * 1.57) * 6.6, R); m.r(7, o - 1, 10, 3, w ? '#ffffff' : '#e8dcc8').r(7, o + 1, 10, 1, '#9c8c80').r(9, o - 1, 6, 1, NACHT); for (const y of [Math.round(o + (41 - o) * 0.45), Math.round(o + (41 - o) * 0.68)]) m.r(4, y, 16, 1, '#7a3428'); if (gr >= 6) m.r(7, o + 1, 10, 1, GOLD); }); k.rauch.push([12, o - 1]);
    k.m.r(6, 29, 12, 12, '#e8dcc8').r(7, 28, 10, 1, '#e8dcc8'); k.glut(8, 31, 8, 10); k.licht = [12, 34];
    k.lage((m) => { const h = k.je(15, 15, 17, 20); k.pfosten(20, 41 - h, h, 1); k.pfosten(32, 41 - h, h, 1); for (let y = 41, i = 0; y > 44 - h; y -= 4, i++) { m.r(21, y - 1, 11, 1, BALKEN); for (let x = 21; x < 31; x += 4) if (!(gr < 2 && i > 1 && x > 25)) m.r(x, y - 4, 3, 3, R[1]).r(x, y - 4, 3, 1, R[0]); } k.dach(18, 41 - h - 5, 16, 11, 'links', '#8f9a4a'); });
    if (gr >= 5) k.fahne(31, 8, 11, k.farbe, true); if (gr >= 1) k.laterne(1, 42); if (gr >= 3) k.lage((m) => { for (let i = 0; i < 3; i++) m.r(17 + i * 4, 40, 3, 2, R[1]).r(17 + i * 4, 40, 3, 1, R[0]); });
  },
  /** Gläserne Spitze wie eine Laterne, oben ruht eine große Kugel; vorn bunte Flaschen */
  glashuette(k) {
    const { gr, w, m } = k, o = k.je(4, 2, 0, -2, -4, -5, -6), u = k.je(29, 29, 28, 25, 24, 20, 20); pfad(k, 17, 40, 17, 5, w ? undefined : '#e0c07a');
    k.lage(() => k.schlot(27, k.je(12, 10, 7, 3, 0, -4, -6), 5, 38, FELS)); k.lage(() => { k.wand(3, u, 26, 40 - u, STEINW); if (gr >= 3) for (let x = 5; x < 26; x += 7) k.fenster(x + 1, u + 3); });
    k.lage((m) => { for (let y = o; y < u + 1; y++) { const t = (y - o) / (u - o), b = Math.round(1 + 14.5 * (0.45 * t + 0.55 * t ** 2.4)); for (let x = -b; x < b; x++) { const q = (x + 20) / Math.max(1.5, b / 2.6), rahmen = x === -b || x === b - 1 || (y - o) % 8 === 7 || Math.abs(q % 1) < 0.16; m.p(16 + x, y, w && x < b * 0.2 && (y - o) % 8 < 2 ? '#ffffff' : rahmen ? (gr >= 6 ? GOLD : '#2f7f86') : (x + y * 0.6 + 40) % 13 < 3 ? '#ffffff' : x < 0 ? '#a8f0ec' : '#5fc4c8'); } } m.ball(16, o - 3, 3.6, 3.6, k.bild ? ['#ffffff', '#ffd0e8', '#e07ab0'] : ['#ffffff', '#ffb8dc', '#c85a98']); if (gr >= 5) k.fahne(3, 1, 22); });
    k.glut(5, 32, 8, 8); m.r(4, 40, 10, 1, '#8f8790'); k.licht = [9, 35];
    k.lage((m) => { k.balken(15, 39, 17, 2); m.r(16, 41, 1, 2, BALKEN).r(30, 41, 1, 2, BALKEN); for (const [x, f, h] of [[16, '#ff8ab4', 6], [20, '#8fe0e0', 8], [24, '#ffd048', 5], [28, '#9ae06a', 7]] as const) m.r(x, 39 - h + 2, 3, h - 2, f).r(x + 1, 39 - h - 1, 1, 3, ton(f, 0.8)).p(x, 39 - h + 3, '#ffffff'); }); if (gr >= 1) k.laterne(1, 41);
  },
  /** Schmales Bürgerhaus mit Stufengiebel; am Ausleger hängt ein riesiger Ring */
  goldschmied(k) {
    const { gr, m, w } = k, F = '#3f5fb0', h = k.je(14, 17, 20, 27, 28, 35, 36), o = 41 - h; pfad(k, 14, 41, 13, 4);
    if (gr >= 4) k.lage(() => { k.wand(19, 23, 13, 18, STEINW); k.dach(17, 15, 17, 10, 'kuppel', '#e0a52c'); k.fenster(23, 26); k.glut(22, 34, 7, 6); });
    k.lage((m) => { k.wand(3, o, 17, h, FACH); const f = [['#e8b878', '#c08a50', '#7d4b2d'], ['#ffffff', '#dfe8ea', '#9fb4c0'], ['#fff0c4', '#e8c488', '#a8783c'], ['#bab4cc', '#8a849c', '#565068']][k.v] ?? ['#fff4dc', '#ecd3a0', '#b98d62']; for (let i = 0; i < 5; i++) { const x = 1 + i * 2, y = o - 1 - i * 3, b = 21 - i * 4; m.r(x, y, b, 4, f[1]!).r(x, y, 2, 4, f[0]!).r(x + b - 2, y, 2, 4, f[2]!).r(x, y, 3, 1, w ? '#ffffff' : gr >= 6 ? GOLD : F).r(x + b - 3, y, 3, 1, w ? '#ffffff' : gr >= 6 ? GOLD : F); } m.r(1, o + 2, 21, 1, F); m.ball(11.5, o - 4, 3, 3, ['#fff1a0', '#ffc62e', '#cf8a22']).r(11, o - 5, 1, 3, '#a8641a'); });
    k.tuer(4, 32); m.r(11, 30, 8, 9, DUNKEL).r(12, 31, 6, 7, '#fff0b0').r(12, 36, 6, 2, '#8a3a5a').r(13, 34, 2, 2, GOLD).p(13, 33, '#ff6a9a').r(16, 34, 1, 2, '#5fd4e8').p(16, 33, '#ffffff').r(10, 29, 10, 1, k.farbe).r(10, 28, 10, 1, ton(k.farbe, 1.3)); for (let y = 21; y > o; y -= 8) { k.fenster(5, y); k.fenster(12, y); } k.licht = [14, 34];
    k.lage((m) => { const y = k.je(14, 13, 11, 5, 2, -4, -5), mx = 26; m.r(19, y - 5, 12, 1, '#8c9bb0').r(mx, y - 4, 1, 2, '#c4cede').p(31, y - 6, '#c4cede'); for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) { const d = Math.hypot(i, j); if (d < 6.2 && d > 3.6) m.p(mx + i, y + 9 + j, i + j < -3 ? '#fff6c0' : i + j < 3 ? '#ffc62e' : '#c98a22'); } m.r(mx - 2, y - 1, 5, 2, '#ffffff').r(mx - 3, y + 1, 7, 2, k.bild ? '#ffb0d0' : '#ff6a9a').r(mx - 2, y + 3, 5, 1, '#d03a70').r(mx - 1, y + 4, 3, 1, '#a02a56'); if (k.bild) m.p(mx + 4, y - 1, '#ffffff'); });
    if (gr < 4) k.lage((m) => { m.r(23, 38, 8, 2, '#8a94a8').r(23, 38, 8, 1, '#dce6f2').r(25, 40, 4, 2, '#5b6076').r(25, 36, 3, 2, GOLD); if (k.bild) m.r(25, 33, 3, 3, '#a9b8c8').r(28, 34, 4, 1, HELL); else m.r(26, 31, 3, 2, '#a9b8c8').linie(29, 32, 32, 34, HELL); }); if (gr >= 5) k.fahne(3, o - 14, 14); if (gr >= 1) { k.laterne(1, 42); k.blumen(22, 42, 5); }
  },
  /** Fabrikhalle mit gezacktem Dach, zwei hohen Schloten und einer Pfanne voll flüssigem Stahl */
  stahlwerk(k) {
    const { gr, w, m } = k, h = k.je(13, 13, 14, 19, 21, 25, 27), o = 39 - h; pfad(k, 17, 40, 17, 5, w ? undefined : '#5a5560');
    k.lage(() => { const a = k.je(2, 0, -3, -5, -7, -10, -12); k.schlot(6, a + 5, 5, o + 2, STAHL); k.schlot(13, a, 5, o + 2, STAHL); if (gr >= 4) k.schlot(20, a + 6, 5, o + 2, STAHL); k.m.r(6, a + 9, 5, 2, k.farbe).r(13, a + 4, 5, 2, k.farbe); });
    k.lage((m) => { k.wand(2, o, 30, h, STEINW); k.dach(1, o - 9, 33, 10, 'zahn', '#56688f'); for (let i = 0; i < 3; i++) m.r(1 + i * 11, o - 7, 3, 6, '#bfeaf4').r(1 + i * 11, o - 7, 1, 6, '#ffffff'); if (gr >= 3) for (const x of [4, 13, 22]) m.r(x, o + 3, 7, 4, NACHT).r(x + 1, o + 4, 5, 2, k.bild ? '#ffb84a' : '#ff9a3a'); });
    m.r(5, 27, 23, 12, NACHT).r(5, 26, 23, 1, '#8c9bb0').r(6, 28, 21, 2, '#3a2a3a'); k.licht = [17, 34];
    k.lage((m) => { m.linie(11, 28, 11, 30, '#c4cede').linie(18, 28, 18, 30, '#c4cede').r(9, 30, 12, 1, '#ffe88a').r(8, 31, 13, 2, '#8c9bb0').r(9, 33, 11, 3, '#66738f').r(10, 36, 9, 1, '#3b4259').r(21, 31, 2, 1, '#ffd048').r(22, 32, 2, 8, k.bild ? '#fff2a8' : '#ffd048').r(24, 33, 1, 7, '#ff8a2e'); });
    k.lage((m) => { m.r(18, 39, 13, 3, '#3b4259').r(19, 39, 11, 1, k.bild ? '#ffd048' : '#fff2a8').r(19, 40, 11, 1, '#ff8a2e'); if (gr >= 2) for (let i = 0; i < 3; i++) m.r(3 + i, 40 - i * 2, 10 - i * 2, 2, '#8fb0d8').r(3 + i, 40 - i * 2, 10 - i * 2, 1, '#ffffff'); }); if (k.bild) m.p(20, 36, '#ffe88a').p(27, 35, '#ffd048').p(26, 30, '#ff8a2e'); if (gr >= 5) k.fahne(31, o - 16, 10, k.farbe, true); if (gr >= 1) k.laterne(31, 38); goldkante(k, 2, o, 30);
  },
  /** Große Kristalle brechen aus dem Fels, dazwischen duckt sich die Hütte */
  kristallhuette(k) {
    const { gr, w } = k; pfad(k, 17, 40, 17, 5, w ? undefined : '#7a6a98');
    const kristall = (x: number, u: number, h: number, b: number, neig: number, f: readonly string[]): void => k.lage((m) => { for (let j = 0; j < h; j++) { const q = Math.min(b, 1 + j * 0.8), c = x + neig * (h - j); for (let i = -q; i < q; i++) m.p(c + i, u - h + j, i < -q * 0.4 ? f[0]! : i < q * 0.25 ? ((j + k.ph * 9) % 23 < 2 ? '#ffffff' : f[1]!) : f[2]!); } if (w) m.r(x + neig * h - 1, u - h, 2, 1, '#ffffff'); });
    const V = ['#ecd4ff', '#b070f8', '#6a36b8'], T = ['#d4fcff', '#5fd0ec', '#2f86b8'], R = ['#ffd8f0', '#f07ac0', '#a83a80'], s = k.je(0, 2, 5, 9, 13, 17, 20);
    kristall(8, 36, 22 + s, 4, -0.12, V); kristall(25, 36, 27 + s, 4.6, 0.08, T); if (gr >= 2) kristall(17, 34, 24 + s, 4, 0, R); if (gr >= 4) kristall(30, 38, 20 + s * 0.6, 3, 0.05, V); 
    k.lage(() => { const h = k.je(8, 8, 9, 14, 14, 20, 20), o = 40 - h; k.wand(8, o, 17, h, STEINW); k.dach(5, o - 9, 23, 11, 'kuppel', '#5a4a9a'); }); k.tuer(10, 31); k.fenster(18, 32); if (gr >= 3) { k.fenster(11, 27 - (gr >= 5 ? 6 : 0) + (gr < 5 ? -1 : 0)); k.fenster(18, 27 - (gr >= 5 ? 6 : 0) + (gr < 5 ? -1 : 0)); } k.licht = [17, 28];
    k.lage((m) => m.ball(4, 40, 4, 3, FELS, 0.3, 3).ball(29, 40, 4, 3, FELS, 0.3, 5)); kristall(4, 40, 9, 2, -0.1, T); kristall(30, 40, 11, 2.4, 0.1, R); if (gr >= 1) kristall(26, 42, 7, 2, 0, V); if (gr >= 5) k.fahne(16, 0, 12); goldkante(k, 8, 39, 17);
  },
  /** Zwei geschwungene Dächer übereinander, Säulen, und davor das dampfende Becken */
  badehaus(k) {
    const { gr, w, m } = k, F = '#d8735a', h = k.je(10, 10, 11, 12, 13), u = 33, o = u - h; pfad(k, 17, 39, 17, 6, w ? undefined : '#c8bda8');
    k.lage(() => { const a = k.je(6, 7, 8, 5, 6, 8, 9), n = k.je(1, 1, 1, 2); for (let i = n; i > 0; i--) { const y = o - 7 - i * (a + 5), b = 20 - i * 2; k.wand(17 - b / 2, y + 7, b, a + 1, FACH); for (let x = 17 - b / 2 + 2; x < 17 + b / 2 - 6; x += 6) k.fenster(x + 1, y + 9); k.dach(17 - b / 2 - 4, y - 1, b + 8, 9, 'spitz', F); } });
    k.lage((m) => { m.r(3, o, 28, h, '#7a4a48'); for (const x of [3, 10, 21, 28]) m.r(x, o, 3, h, '#eee6da').r(x, o, 1, h, '#ffffff').r(x + 2, o, 1, h, '#b0a49c'); k.wand(12, o, 9, h, FACH); k.dach(0, o - 9, 34, 10, 'walm', F); m.r(13, u - 8, 7, 8, k.farbe).r(13, u - 8, 1, 8, ton(k.farbe, 1.3)).r(16, u - 8, 1, 8, ton(k.farbe, 0.7)); }); k.licht = [17, 30];
    k.lage((m) => { m.ball(17, 38, 15, 4.6, ['#fffaf0', '#d6cfc2', '#8f8790']).ball(17, 37.6, 12.6, 3.2, ['#b8f4fa', '#6fd4e4', '#48acd0']); for (let i = 0; i < 4; i++) m.r(8 + i * 5 + k.bild * 2, 36 + (i % 2) * 2, 3, 1, '#ffffff'); m.ball(24, 36, 1.6, 1.6, ['#ffe0c0', '#f4c79a', '#c89068']).p(23, 34, '#7a4a28').p(24, 34, '#7a4a28'); });
    for (const [x, y] of [[9, 31], [19, 29], [27, 32]] as const) for (let i = 0; i < 4; i++) m.p(x + ((i + k.ph) & 1), y - i * 2, '#ffffffc0'); k.rauch.push([17, 30]); if (gr >= 1) { k.lage((m) => m.r(1, 38, 4, 4, '#ffffff').r(1, 39, 4, 1, '#ff7a6a').r(30, 38, 3, 4, '#ffffff').r(30, 39, 3, 1, '#5fb8e0')); } if (gr >= 5) k.fahne(3, o - 22, 15); goldkante(k, 0, o, 34);
  },
  /** Tauchglocke am Galgen über dem Steg, daneben eine Hütte wie ein Fass */
  taucher(k) {
    const { gr, w } = k, u = 36, h = k.je(9, 10, 11, 17, 18, 25, 25), o = u - h; for (let y = 33; y < 45; y++) for (let x = 1; x < 33; x++) if ((x - 20) ** 2 / 180 + (y - 39) ** 2 / 34 < 1) k.boden.p(x, y, (x * 2 + y * 3 + k.ph * 2) % 13 < 3 ? '#9adcf0b0' : '#2f74acc0');
    k.lage(() => { k.wand(1, o, 14, h, HOLZW); k.dach(-1, o - 10, 18, 12, 'tonne', '#ff8a5a'); }); k.tuer(3, u - 9); k.m.ball(11.5, u - 5.5, 2.8, 2.8, ['#d4f8ff', '#6fb8d0', '#3a6f90']); for (let y = u - 17; y > o; y -= 8) { k.fenster(3, y); k.fenster(9, y); } k.licht = [8, 32]; k.balken(1, u, 19, 2); for (const x of [3, 10, 16]) k.pfosten(x, u + 2, 5);
    if (gr >= 2) k.lage((m) => { const y = o - 13; for (let i = -5; i <= 5; i++) { const q = Math.round(Math.sqrt(30 - i * i)); for (let j = -q; j < 3; j++) m.p(7 + i, y + j + 2, i % 3 === 0 ? '#e07a90' : i < 0 ? '#ffe4e8' : '#ffb8c4'); } });
    k.lage((m) => { const a = k.je(4, 2, 0, -2, -3, -4, -5); k.pfosten(17, a, 38 - a); m.linie(18, a, 30, a + 1, HELL, 2).linie(18, a + 9, 26, a + 1, LATTE); if (w) m.r(18, a - 1, 12, 1, '#ffffff'); if (gr >= 5) k.fahne(17, a - 9, 9);
      const y = a + 9 + (gr >= 3 ? 7 : 0) + (gr >= 5 ? 6 : 0) + [0, 2, 4, 2][k.ph]!; m.linie(26, a + 2, 26, y, '#efe3c4'); for (let j = 0; j < 16; j++) { const b = Math.round(j < 5 ? 2.4 + j : j > 13 ? 7.4 : 6.6); m.r(26 - b, y + j, b * 2, 1, '#d8a03f').r(26 - b, y + j, 2, 1, '#ffe49a').r(26 + b - 3, y + j, 3, 1, '#8a5a24'); } m.r(19, y + 13, 14, 1, '#7a4c20').ball(26, y + 8, 3.6, 3.6, ['#7a4c20', '#7a4c20', '#5f3a18']).ball(26, y + 8, 2.6, 2.6, ['#e4fcff', '#7fd0e4', '#3a7fa0']).r(25, y - 2, 3, 2, gr >= 6 ? GOLD : '#5b6076'); });
    k.m.p(20, 38 - k.ph, '#dffaff').p(30, 40 - k.ph, '#dffaff'); if (gr >= 1) k.lage((m) => m.ball(13, 40, 3, 2, ['#ffd8e0', '#f0a0b0', '#b86a80']).p(13, 39, '#ffffff').p(14, 39, '#ffffff')); goldkante(k, 1, u, 19);
  },
  /** Mächtige Steintore im Kreis, in der Mitte schwebt der Kristall */
  herberge: herbergshaus,
  steinkreis(k) {
    const { w, m, ph } = k; for (let y = 24; y < 46; y++) for (let x = 0; x < 34; x++) { const d = Math.hypot((x - 16.5) / 16.5, (y - 34) / 10.5); if (d < 1) k.boden.p(x, y, d > 0.88 ? '#e8e0c8b0' : Math.abs(d - 0.55) < 0.06 ? '#7fe4f4b0' : w ? '#dfe8f2b0' : '#8a9a6ab0'); }
    const s = (x: number, y: number, b: number, h: number): void => { const v3 = k.v === 3, g = v3 ? ['#b4aec4', '#7f7994', '#4c465e'] : ['#ece6da', '#b0a8a4', '#746d78']; k.m.r(x, y, b, h, g[1]!).r(x, y, 1, h, g[0]!).r(x + b - 1, y, 1, h, g[2]!).r(x, y, b, 1, w ? '#ffffff' : g[0]!).p(x + 1, y + 5, g[2]!).p(x + 2, y + h - 4, g[2]!); };
    k.lage(() => { s(9, 8, 4, 20); s(21, 8, 4, 20); s(7, 4, 20, 4); k.m.r(12, 5, 2, 1, '#5fd4e8').r(16, 5, 2, 2, '#5fd4e8').r(20, 5, 2, 1, '#5fd4e8'); }); for (const [x, y, h] of [[1, 17, 15], [28, 15, 17]] as const) { k.lage(() => { s(x, y, 5, h); s(x + 1, y - 2, 3, 2); }); m.r(x + 2, y + 5, 1, 6, ph & 1 ? '#dffcff' : '#5fd4e8').p(x + 1, y + 7, '#5fd4e8').p(x + 3, y + 9, '#5fd4e8'); }
    k.lage((m) => { const y = 13 + [0, 1, 2, 1][ph]!; for (let j = 0; j < 16; j++) { const b = j < 6 ? j * 0.8 + 1 : Math.round(5.6 - (j - 6) * 0.55); m.r(17 - b, y + j, b, 1, '#d4fbff').r(17, y + j, b, 1, j % 5 ? '#6fe0f2' : '#a8f4ff').r(17 + b - 1, y + j, 1, 1, '#2f94bc'); } }); k.lage(() => { s(3, 34, 5, 8); }); k.lage(() => { s(26, 35, 5, 7); }); m.r(12, 38, 10, 1, '#5fd4e8').r(14, 37, 6, 3, ph & 1 ? '#c8fbff' : '#8feaf8').r(15, 36, 4, 5, '#5fd4e8').r(16, 37, 2, 3, '#ffffff'); k.licht = [17, 20];
  },
  jagdhuette(k) { volkshaus(k, 'jagdhuette'); }, leuchtturm(k) { volkshaus(k, 'leuchtturm'); }, windmuehle(k) { volkshaus(k, 'windmuehle'); }, runenschmiede(k) { volkshaus(k, 'runenschmiede'); },
};

/** Drei Minen, drei Berge. 0 Kohle: runder dunkler Hügel mit Förderturm. 1 Erz: steile rote Spitze mit Holzgerüst und Rutsche. 2 Gold: helles Felsentor mit Waschrinne und Wasserrad */
function mine(k: Bau, art: 0 | 1 | 2): void {
  const { gr, w, m } = k, g = [['#8a8898', '#5f5c6e', '#3c3a4a'], ['#e0a284', '#a8604c', '#6b3838'], ['#f4e6c0', '#cbb488', '#8c7454']][art]!, c = [['#9a9bb4', '#3c3c50', '#20202e'], ['#ffc890', '#e07a36', '#8a4526'], ['#fff6b8', '#ffc62e', '#c0791a']][art]!, s = k.je(0, 3, 4, 6, 9, 13, 15); pfad(k, 17, 39, 17, 6, w ? undefined : g[1]);
  const berg = (f: (x: number) => number): void => k.lage((m) => { for (let x = 1; x < 33; x++) { const o = Math.round(f(x)), hang = f(x + 1) - f(x - 1); for (let y = o; y < 41; y++) { const z = zufall((x + y) >> 2, (y - x + 80) >> 2, 11 + art), q = zufall(x, y, 5); let h = g[hang < -0.4 ? 0 : hang > 0.8 ? 2 : 1]!; if (z > 0.7) h = ton(h, 1.16); else if (z < 0.25) h = ton(h, 0.84); if (y - o < 1) h = ton(g[0]!, 1.3); if (w && y - o < 5 + q * 3) h = hang > 0.8 ? '#cbdcec' : '#ffffff'; m.p(x, y, h); } } });
  const ader = (l: readonly (readonly [number, number])[]): void => { for (const [x, y] of l) m.r(x, y, 3, 2, c[1]!).r(x, y, 2, 1, c[0]!).p(x + 2, y + 2, c[1]!); };
  const wagen = (x: number, y: number): void => k.lage((m) => { const a = x + [0, 1, 2, 1][k.ph]!; m.ball(a + 4.5, y, 4, 2.6, c).r(a, y + 1, 9, 5, '#6d7a98').r(a, y + 1, 9, 1, '#b4c2d8').r(a + 8, y + 1, 1, 5, '#3f465c').r(a + 1, y + 6, 2, 2, NACHT).r(a + 6, y + 6, 2, 2, NACHT); });
  const stollen = (x: number, y: number): void => { m.r(x, y, 13, 41 - y, NACHT).r(x + 3, y + 4, 2, 2, '#ffd96a'); k.balken(x - 2, y - 2, 17, 3); k.pfosten(x - 1, y + 1, 40 - y); k.pfosten(x + 12, y + 1, 40 - y); k.licht = [x + 6, y + 5]; };
  if (art === 0) { const t = 8 - s * 0.7; // Förderturm hinter dem Hügel
    k.lage((m) => { m.linie(17, t, 9, 34, LATTE, 2).linie(23, t, 31, 34, BALKEN, 2); for (let i = 1; i < 4; i++) { const y = t + (34 - t) * i * 0.24, b = 3 + i * 2; m.r(20 - b, y, b * 2 + 1, 1, HELL); } m.r(15, t - 1, 12, 2, DUNKEL); k.rad(20, Math.round(t) - 5, 5, gr >= 6 ? GOLD : '#5b6076', '#e8503a'); if (gr >= 5) k.fahne(14, t - 11, 12, k.farbe, true); });
    berg((x) => 22 - s * 0.3 + ((x - 15) / 17) ** 2 * 15 + zufall(x >> 2, 1, 3) * 2); if (gr >= 2) k.lage(() => { const h = k.je(0, 0, 10, 16, 18, 24, 26); k.wand(23, 40 - h, 9, h, HOLZW); k.dach(20, 34 - h, 14, 9, 'links', '#4f5668'); if (gr >= 3) k.fenster(25, 45 - h); if (h > 20) k.fenster(25, 54 - h); });
    stollen(7, 27); m.r(2, 41, 24, 1, '#8c8fa0'); wagen(8, 34); k.lage((m) => m.ball(28, 39, 5, 3.6, c, 0.5, 3)); ader([[4, 32]]);
  } else if (art === 1) { berg((x) => { const a = 6 - s * 1.4; return Math.min(a + Math.abs(x - 20) * (x < 20 ? 1.9 : 2.5 + s * 0.05), 24 + Math.abs(x - 7) * 1.1) + zufall(x >> 1, 2, 3) * 2; }); ader([[19, 14], [22, 20], [15, 20], [18, 8 - s]]);
    k.lage((m) => { const y = 21 - s * 0.7; m.linie(21, y, 32, 37, BALKEN, 3).linie(21, y, 32, 37, HELL); for (let i = 0; i < 3; i++) m.r(23 + i * 4 - (k.ph & 1), y + 2 + i * 5, 2, 2, c[i % 2]!); m.r(24, y + 6, 1, 34 - y, LATTE).r(29, y + 12, 1, 28 - y, LATTE); k.wand(17, y - 9, 8, 9, HOLZW); k.dach(14, y - 15, 14, 8, 'rechts', '#c0603a'); if (gr >= 5) k.fahne(24, y - 22, 9); });
    if (gr >= 2) k.lage(() => { const h = k.je(0, 0, 9, 14, 18, 22, 24); k.wand(1, 40 - h, 7, h, HOLZW); k.dach(-1, 31 - h, 11, 10, 'giebel', '#c0603a'); if (gr >= 3) k.fenster(2, 44 - h); }); stollen(9, 28); m.r(7, 41, 17, 1, '#8c8fa0'); wagen(10, 35); k.lage((m) => m.ball(29, 39, 4.4, 3.4, c, 0.5, 4));
  } else { berg((x) => { const a = 10 - s; return Math.min(a + ((x - 8) / 6) ** 2 * 6, a + 5 + ((x - 26) / 5) ** 2 * 6, 20 - s * 0.4) + zufall(x >> 1, 3, 3) * 1.5; }); ader([[6, 14 - (s >> 1)], [25, 18], [12, 23], [4, 24], [28, 27], [20, 22]]);
    if (gr >= 2) k.lage(() => { const h = k.je(0, 0, 6, 12, 14, 18, 20); k.wand(11, 24 - h, 12, h, HOLZW); k.dach(8, 16 - h, 18, 10, 'kuppel', '#e0a52c'); if (gr >= 3) k.fenster(14, 28 - h); if (gr >= 5) k.fahne(17, 6 - h, 11); }); stollen(5, 28); wagen(6, 35);
    k.lage((m) => { m.linie(32, 27, 19, 38, BALKEN, 3).linie(32, 27, 19, 38, '#6fd4f0', 2); for (let i = 0; i < 4; i++) { const q = ((i * 4 + k.ph) % 13) / 13; m.p(32 - q * 13, 27 + q * 11, i % 2 ? '#ffffff' : GOLD); } m.r(30, 30, 1, 11, LATTE).r(23, 36, 1, 5, LATTE); }); k.lage(() => k.rad(28, k.je(24, 24, 23, 21), k.je(5, 5, 6, 6), '#a5703f')); k.lage((m) => { m.ball(20, 40, 4.4, 2.2, ['#a9b8c8', '#7a879c', '#4c566c']).ball(20, 39.5, 3, 1.2, c); m.ball(29, 40, 3.4, 2.6, c, 0.4, 5); }); }
  if (gr >= 1) k.laterne(1, 41); goldkante(k, art === 0 ? 5 : art === 1 ? 7 : 3, art === 0 ? 25 : 26, 17);
}
