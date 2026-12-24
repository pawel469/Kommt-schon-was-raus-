// Die alten Ruinen in vier Zuständen: verfallen, Mauern, Gebälk, fertig. Jede Insel hat ihr eigenes Bauwerk.
// Gezeichnet wird nur das fertige Haus aus Mauer, Dach und Beiwerk. Die früheren Zustände entstehen daraus: Mauern brechen ab, Dächer zeigen erst ihre Sparren
import { FACH, HOLZW, STEINW, mische } from './baustil.ts';
import type { Wand } from './baustil.ts';
import { BALKEN, Bau, DUNKEL, ERDE, FELS, GOLD, HELL, LATTE, NACHT, STAHL, ZIEGEL } from './bauteile.ts';
import { Feld, trampelpfad } from './feld.ts';
import { zufall } from './karte.ts';
import { toene as ton } from './maler.ts';
import { RUINE_B, RUINE_H, SCHRITTE, ruinenort } from './ruine.ts';
import type { Spiel } from './regeln.ts';

const F = 16, BB = 52, OY = 40, HH = 46 + OY, FUSS = 41; // zwei Punkte Rand links und rechts der Standfläche
interface Plan { /** Bauart eines Volkes */ v: number; grund?: string; mauer: (k: Bau) => void; dach: (k: Bau) => void; bei: (k: Bau) => void; /** steht auch in der Ruine schon da */ immer?: (k: Bau, st: number) => void; licht: [number, number]; moos?: readonly string[] }
const GRUEN = ['#7cc04c', '#4f9a3c', '#357a38'], ROSEN = ['#ff9fc4', '#e8557f', '#ffd4e4'];
const PUTZSAND: Wand = { hell: '#f6d9a4', mittel: '#e2b878', dunkel: '#b07c4c', art: 'stein' }, SCHWARZ: Wand = { hell: '#8a7a80', mittel: '#645660', dunkel: '#3c3040', art: 'stein' }, KRISTALL: Wand = { hell: '#b8b0dc', mittel: '#8a80b8', dunkel: '#5a4e88', art: 'stein' };
/** Säule mit Fuß und Kopf */
const saeule = (k: Bau, x: number, y: number, h: number, f: readonly string[]): void => { k.m.r(x, y, 5, h, f[1]!).r(x, y, 1, h, f[0]!).r(x + 1, y, 1, h, f[0]!).r(x + 4, y, 1, h, f[2]!).r(x - 1, y, 7, 2, f[0]!).r(x - 1, y + 2, 7, 1, f[2]!).r(x - 1, y + h - 2, 7, 2, f[1]!); };
const bogen = (k: Bau, x: number, y: number, b: number, h: number, f = NACHT): void => { const r = b / 2; for (let j = 0; j < h; j++) { const w = j < r ? Math.round(Math.sqrt(r * r - (r - j) ** 2)) : r; k.m.r(x + r - w, y + j, w * 2, 1, f); } };
/** Ranken an einer Kante hinab */
const ranken = (k: Bau, x: number, y: number, b: number, h: number, bunt?: readonly string[]): void => { for (let i = 0; i < b; i++) { const l = 2 + zufall(i, x, 41) * h; for (let j = 0; j < l; j++) { const z = zufall(i, j, x + 9); if (z > 0.2) k.m.p(x + i, y + j, bunt && z > 0.82 ? bunt[(i + j) % bunt.length]! : k.w ? (z > 0.6 ? '#ffffff' : '#8a7a62') : GRUEN[z > 0.66 ? 0 : z > 0.4 ? 1 : 2]!); } } };

const PLAN: Record<string, Plan> = {
  heim: { v: -1, licht: [26, 36], // Stein unten, Fachwerk oben, langes Dach
    mauer: (k) => { k.wand(6, 21, 40, 11, FACH); k.wand(6, 31, 40, 10, STEINW); k.tuer(23, 32); for (const x of [10, 19, 28, 37]) k.fenster(x, 24); k.fenster(12, 33); k.fenster(35, 33); },
    dach: (k) => k.dach(3, 1, 46, 21, 'walm', '#c0563c'),
    bei: (k) => { k.lage(() => k.schlot(36, -4, 5, 8, ZIEGEL, false)); k.lage((m) => { m.r(29, 29, 7, 1, DUNKEL).r(30, 30, 5, 5, '#ffe0a0').r(30, 34, 5, 1, BALKEN).r(31, 31, 3, 1, '#3f7fd0').r(32, 32, 1, 2, '#28488f'); }); k.fahne(12, -6, 9, '#3f7fd0'); k.blumen(8, 42, 5); k.blumen(34, 42, 5); } },
  bluete: { v: -1, licht: [26, 30], moos: ROSEN, // offener Pavillon mit rosa Kuppel
    mauer: (k) => { k.m.ball(26, 38, 23, 5, ['#fff6ec', '#e8dcd0', '#b8a4a4']); for (const x of [6, 17, 30, 41]) saeule(k, x, 17, 22 - (x === 6 || x === 41 ? 3 : 0), ['#ffffff', '#efe4dc', '#b8a4ac']); k.m.r(4, 14, 44, 4, '#f6ece4').r(4, 14, 44, 1, '#ffffff').r(4, 17, 44, 1, '#c4acb0'); },
    dach: (k) => k.dach(4, -5, 44, 20, 'kuppel', '#f088b0'),
    bei: (k) => { k.lage((m) => m.r(25, -12, 2, 8, GOLD).ball(26, -12, 2.6, 2.6, ['#fff6c0', '#ffce4a', '#cf8a22'])); ranken(k, 5, 18, 7, 16, ROSEN); ranken(k, 41, 18, 7, 14, ROSEN); k.lage((m) => m.r(20, 32, 12, 2, HELL).r(20, 34, 12, 1, BALKEN).r(21, 35, 1, 3, BALKEN).r(30, 35, 1, 3, BALKEN)); k.blumen(12, 43, 4); k.blumen(34, 43, 4); } },
  wald: { v: 0, licht: [15, 34], // Blockhaus am großen Baum
    mauer: (k) => { k.wand(4, 24, 28, 17, HOLZW); k.tuer(20, 32); k.fenster(8, 30); },
    dach: (k) => k.dach(1, 3, 34, 22, 'scheune', '#5f8f4a'),
    immer: (k, st) => k.lage((m) => { m.linie(40, 40, 39, 0, '#7a5236', 5).linie(40, 40, 39, 0, '#a5703f', 1).linie(44, 40, 43, 0, '#4f2f22', 1).r(37, 38, 11, 3, '#6b4230').linie(39, 20, 33, 13, '#7a5236', 2); const f = k.w ? ['#ffffff', '#cfdfee', '#8ea8c6'] : ['#7cc84a', '#3f8a3c', '#1f5636'];
      m.ball(34, -3, 7, 6, f, 0.6, 3).ball(44, -4, 6, 6, [f[1]!, f[1]!, f[2]!], 0.6, 5).ball(39, 1, 8, 5, [f[1]!, f[2]!, f[2]!], 0.5, 2).ball(39, -13, 11, 11, f, 0.6, 4); if (!st) m.ball(32, 12, 5, 4, f, 0.6, 7); }),
    bei: (k) => { k.lage(() => k.staemme(5, 45, 3, 2)); k.lage((m) => m.r(12, 14, 9, 7, FACH.mittel).r(12, 14, 9, 1, BALKEN)); k.fenster(14, 15); k.lage((m) => m.r(13, 11, 1, 2, '#f0e0c0').r(19, 11, 1, 2, '#f0e0c0').r(11, 9, 1, 3, '#f0e0c0').r(21, 9, 1, 3, '#f0e0c0').r(12, 11, 9, 1, '#f0e0c0')); k.blumen(24, 43, 3); } },
  moor: { v: 2, licht: [26, 25], grund: '#4c5a3c', // Hütte auf Pfählen
    immer: (k) => { k.m.ball(26, 41, 24, 5, k.w ? ['#e8f4fa', '#b8d0e0', '#8aa8c0'] : ['#7f9468', '#587452', '#405c46']); for (const [x, h] of [[9, 15], [19, 13], [31, 14], [41, 16]] as const) k.pfahl(x, 42 - h, h); },
    mauer: (k) => { k.m.r(5, 28, 42, 3, LATTE).r(5, 28, 42, 1, HELL).r(5, 30, 42, 1, DUNKEL); k.wand(10, 15, 32, 13, HOLZW); k.tuer(23, 19); k.fenster(14, 19); k.fenster(33, 19); },
    dach: (k) => k.dach(6, -6, 40, 22, 'sattel', '#b89a4a'),
    bei: (k) => { k.lage(() => k.leiter(23, 29, 14)); k.lage((m) => m.r(45, 17, 1, 11, DUNKEL).r(43, 18, 5, 6, DUNKEL).r(44, 19, 3, 4, '#ffd96a')); k.lage(() => { k.fass(7, 22); }); for (let i = 0; i < 6; i++) k.m.r(5 + i * 2, 24 + (i % 2), 1, 4, '#fff2d0'); } },
  duenen: { v: 1, licht: [26, 34], grund: '#d9a860', moos: ['#d8c070', '#b89a50', '#8f7a3c'], // Torbogen mit Kuppeln
    mauer: (k) => { wandRoh(k, 4, 20, 44, 21, PUTZSAND); wandRoh(k, 17, 13, 18, 28, PUTZSAND); bogen(k, 20, 23, 12, 18, '#5a3040'); k.m.r(20, 38, 12, 3, '#7a4a48'); for (const x of [8, 39]) { bogen(k, x, 27, 5, 8, '#7a4030'); } for (let x = 4; x < 48; x += 6) if (x < 15 || x > 34) k.m.r(x, 17, 4, 3, '#f6d9a4').r(x + 3, 17, 1, 3, '#b07c4c'); },
    dach: (k) => { k.dach(16, -2, 20, 15, 'kuppel', '#2f9aa8'); k.dach(5, 8, 10, 9, 'kuppel', '#2f9aa8'); k.dach(37, 8, 10, 9, 'kuppel', '#2f9aa8'); },
    bei: (k) => { k.m.r(25, -7, 2, 5, GOLD); k.lage((m) => { for (let i = 0; i < 14; i++) m.r(33 + i, 27 + (i >> 2), 1, 5, i % 4 < 2 ? '#e8503a' : '#fff2d0'); m.r(46, 30, 1, 11, BALKEN); }); k.lage(() => { k.sack(36, 38); k.kiste(41, 38); }); k.lage((m) => m.ball(9, 40, 3, 3.5, ['#e8a070', '#c06a48', '#8a4030']).r(8, 36, 3, 1, '#8a4030')); } },
  nord: { v: 3, licht: [26, 34], // Langhalle mit Drachenköpfen
    mauer: (k) => { k.wand(5, 27, 42, 14, HOLZW); k.tuer(23, 32); k.fenster(11, 32); k.fenster(36, 32); for (const x of [18, 32]) k.pfosten(x, 27, 14); },
    dach: (k) => k.dach(2, 4, 48, 24, 'sattel', '#6a7f98'),
    bei: (k) => { k.lage((m) => { for (const [x, d] of [[3, -1], [47, 1]] as const) m.linie(x, 10, x + d, -1, LATTE, 2).r(d < 0 ? 0 : x + 1, -3, 4, 3, HELL).p(x + d, -2, NACHT); }); k.lage((m) => { for (const [x, f] of [[14, '#d8432f'], [29, '#3f7fd0'], [33, '#eab12f']] as const) m.ball(x, 30, 2.6, 2.6, [ton(f, 1.3), f, ton(f, 0.7)]).p(x, 30, '#ffffff'); }); k.lage((m) => m.r(24, 1, 4, 3, NACHT)); k.lage((m) => { for (const x of [20, 31]) m.r(x, 33, 1, 8, DUNKEL).r(x - 1, 30 + k.bild, 3, 3, '#ff9a3a').p(x, 30, '#fff0a0'); }); } },
  ring: { v: -1, licht: [26, 30], grund: '#e8c890', moos: ['#ff9f8a', '#e8705a', '#5fc8b8'], // Säulen, Giebel, große Muschel
    mauer: (k) => { k.m.r(3, 38, 46, 4, '#e8dccc').r(3, 38, 46, 1, '#ffffff').r(5, 36, 42, 2, '#fff4e4').r(3, 41, 46, 1, '#b09a98').r(14, 18, 24, 18, '#8a6a78').r(21, 23, 10, 13, '#4a3450'); for (const x of [6, 14, 33, 41]) saeule(k, x, 17, 19, ['#ffffff', '#f4e4d4', '#c49a94']); k.m.r(4, 14, 44, 4, '#fff0e0').r(4, 14, 44, 1, '#ffffff').r(4, 17, 44, 1, '#c49a94'); },
    dach: (k) => k.dach(3, -1, 46, 15, 'giebel', '#46b8b0'),
    bei: (k) => { k.lage((m) => { m.ball(26, 7, 6, 5, ['#fff0e8', '#ffb8a4', '#d87868']); for (const d of [-4, -2, 0, 2, 4]) m.linie(26, 11, 26 + d, 4, '#e88c7c'); m.r(24, 11, 4, 1, '#fff0e8'); }); k.lage((m) => m.ball(26, 33, 3, 3, ['#ffffff', '#e8f0ff', '#a8b8d8']).r(23, 35, 6, 2, '#c49a94')); k.lage((m) => { m.ball(9, 42, 2.6, 2, ['#ff9f7a', '#e8603f', '#a83a2c']).p(6, 40, '#e8603f').p(11, 40, '#e8603f'); }); } },
  stein: { v: -1, licht: [22, 26], // runder Turm
    mauer: (k) => { k.rund(23, -14, 41, (t) => 11 + t * 2, ['#dcdfe6', '#aab0be', '#747a8c'], 4); bogen(k, 19, 31, 8, 10, '#5a3a2c'); k.m.r(20, 34, 6, 7, '#8a5230').r(23, 32, 1, 9, DUNKEL); for (const y of [-6, 8, 20]) k.m.r(21, y, 4, 6, '#4a4458').r(22, y + 1, 2, 4, '#ffd96a'); },
    dach: (k) => { k.m.r(9, -19, 28, 5, '#aab0be').r(9, -19, 28, 1, '#dcdfe6').r(9, -15, 28, 1, '#5c6274'); k.dach(8, -36, 30, 18, 'spitz', '#5a7ab8'); },
    immer: (k, st) => { if (st < 2) k.lage((m) => { m.ball(41, 38, 7, 5, ['#dcdfe6', '#aab0be', '#747a8c']).r(36, 34, 9, 1, '#747a8c').r(39, 38, 8, 1, '#747a8c').r(40, 34, 1, 4, '#747a8c'); }); },
    bei: (k) => { k.fahne(23, -40, 8, '#d8432f'); k.lage(() => { k.wand(35, 31, 13, 10, STEINW); k.dach(34, 23, 15, 9, 'links', '#5a7ab8'); }); k.fenster(39, 34); k.lage((m) => { m.r(5, 38, 4, 4, '#dcdfe6').r(5, 41, 4, 1, '#747a8c'); }); k.blumen(12, 43, 3); } },
  feuer: { v: -1, licht: [16, 36], grund: '#4a3a40', moos: ['#8a6a5c', '#6a4a48', '#453843'], // Schmiede mit großem Schlot
    mauer: (k) => { wandRoh(k, 4, 22, 30, 19, SCHWARZ); wandRoh(k, 33, -6, 13, 47, SCHWARZ); k.m.r(32, -9, 15, 4, '#8a7a80').r(32, -6, 15, 1, '#3c3040').r(35, -9, 9, 1, NACHT); bogen(k, 10, 28, 13, 13, NACHT); k.m.r(26, 27, 5, 5, '#2a1f2a'); },
    dach: (k) => k.dach(2, 7, 33, 16, 'tonne', '#8a4a40'),
    bei: (k) => { k.glut(12, 33, 9, 8); k.lage((m) => m.r(36, 30, 7, 8, NACHT).r(37, 32 + k.bild, 5, 6 - k.bild, '#ff7a26').r(38, 34, 3, 4, '#ffd048')); k.lage((m) => m.r(24, 37, 8, 2, STAHL[0]).r(24, 38, 8, 1, STAHL[2]).r(26, 39, 4, 3, STAHL[1]).r(25, 42, 6, 1, STAHL[2])); k.m.r(27, 28, 3, 3, '#ffb84a'); k.lage((m) => m.r(8, 12, 6, 7, '#ffb84a').r(10, 12, 2, 7, '#8a4a40')); } },
  grotte: { v: -1, licht: [26, 28], grund: '#4a4a80', moos: ['#7fe0e0', '#8a7af0', '#5a60b0'], // Kuppel mit Fernrohr
    mauer: (k) => { wandRoh(k, 8, 20, 36, 21, KRISTALL); wandRoh(k, 5, 33, 42, 8, KRISTALL); k.m.r(8, 18, 36, 3, '#d8d0f4').r(8, 20, 36, 1, '#5a4e88'); bogen(k, 21, 28, 10, 13, '#2f2654'); k.m.r(23, 32, 6, 9, '#6a4a7c').r(26, 31, 1, 10, '#3a2a50'); for (const x of [12, 36]) k.m.r(x, 24, 4, 7, '#2f2654').r(x + 1, 25, 2, 5, '#7fe8e8'); },
    dach: (k) => k.dach(7, -4, 38, 22, 'kuppel', '#5a68c0'),
    bei: (k) => { k.lage((m) => { m.r(27, -3, 6, 17, '#241c3c'); m.linie(29, 8, 41, -8, '#c89a3a', 4).linie(29, 8, 41, -8, '#ffe07a', 1).linie(40, -8, 43, -5, '#fff2a8', 2); }); k.lage((m) => { for (const [x, h] of [[3, 7], [47, 9]] as const) m.r(x - 1, 42 - h, 3, h, '#4fd0e0').r(x - 1, 42 - h, 1, h, '#d8fff8').r(x, 41 - h, 1, 1, '#d8fff8'); }); for (const [x, y] of [[14, 6], [19, 1], [12, 12], [22, 9]] as const) k.m.p(x, y, '#fff2a8'); } },
  herz: { v: -1, licht: [26, 35], // breites Haus mit Vorbau
    mauer: (k) => { k.wand(4, 25, 44, 16, FACH); k.wand(18, 18, 16, 23, FACH); k.tuer(23, 32); k.fenster(8, 31); k.fenster(39, 31); k.fenster(20, 21); k.fenster(27, 21); k.m.r(4, 38, 14, 3, FELS[1]).r(4, 38, 14, 1, FELS[0]).r(34, 38, 14, 3, FELS[1]).r(34, 38, 14, 1, FELS[0]); },
    dach: (k) => { k.dach(1, 7, 50, 19, 'walm', '#d8a83a'); k.lage(() => k.dach(14, 1, 24, 18, 'giebel', '#d8a83a')); },
    bei: (k) => { k.lage(() => k.schlot(40, 1, 5, 10, FELS, false)); k.lage((m) => m.ball(26, 12, 3, 3, ['#fff6c0', '#ffce4a', '#cf8a22'])); k.laterne(14, 42); k.zaun(1, 40, 11); k.zaun(40, 40, 11); k.blumen(34, 43, 3); k.blumen(17, 43, 2); } },
  fest: { v: -1, licht: [14, 35], // Stall und Wohnteil
    mauer: (k) => { k.wand(4, 20, 22, 21, FACH); k.wand(25, 26, 23, 15, STEINW); k.tuer(8, 32); k.fenster(17, 32); k.fenster(8, 23); k.fenster(17, 23); bogen(k, 30, 29, 13, 12, '#4a2f28'); },
    dach: (k) => { k.dach(23, 12, 28, 15, 'walm', '#6f8f4a'); k.lage(() => k.dach(1, -1, 28, 22, 'walm', '#d8a040')); },
    bei: (k) => { k.lage((m) => m.r(30, 36, 13, 5, '#8a5230').r(30, 36, 13, 1, HELL).r(36, 36, 1, 5, DUNKEL)); k.lage(() => k.rad(42, 37, 4)); k.lage((m) => m.ball(25, 26, 4, 4, ['#fff2a8', '#ffc62e', '#c98a22']).ball(25, 26, 2, 2, ['#8a4a20', '#8a4a20', '#8a4a20'])); k.fahne(14, -8, 9, '#eab12f'); k.lage(() => k.kiste(20, 38)); k.blumen(45, 43, 3); } },
};
/** Mauer, die nicht nach Art eines Volkes gestrichen wird */
function wandRoh(k: Bau, x: number, y: number, b: number, h: number, w: Wand): void { const v = k.v; k.v = -1; k.wand(x, y, b, h, w); k.v = v; }

const zahl = (f: string): number => ((255 << 24) | (parseInt(f.slice(5, 7), 16) << 16) | (parseInt(f.slice(3, 5), 16) << 8) | parseInt(f.slice(1, 3), 16)) >>> 0, voll = (n: number | undefined): boolean => (n ?? 0) >>> 24 > 200;
/** Verwittert: grauer, dunkler und mit einem Stich ins Grüne */
const alt = (n: number, z: number): number => { const r = n & 255, g = (n >> 8) & 255, b = (n >> 16) & 255, h = r * 0.35 + g * 0.45 + b * 0.2, k = 0.8 + z * 0.14, m = (a: number, t: number): number => Math.min(255, Math.round((a * 0.45 + h * 0.47 + t * 0.08) * k)); return ((255 << 24) | (m(b, 60) << 16) | (m(g, 130) << 8) | m(r, 80)) >>> 0; };
const lageVon = (k: Bau, f: (k: Bau) => void): Feld => { const m = k.m, n = new Feld(BB, HH, OY); k.m = n; f(k); k.m = m; return n; };
const auf = (ziel: Feld, m: Feld): void => { ziel.lage((n) => { n.d.set(m.d); }); };
/** Oberste und unterste volle Zeile jeder Spalte */
const spalten = (m: Feld): [number, number][] => Array.from({ length: BB }, (_, x) => { let o = -1, u = -1; for (let y = 0; y < HH; y++) if (voll(m.d[y * BB + x])) { if (o < 0) o = y; u = y; } return [o, u]; });

/** Hier wohnt noch niemand: In den Fenstern ist kein Licht */
function loesche(m: Feld): void { const aus = zahl('#4a3a48'); m.d.forEach((n, i) => { const r = n & 255, g = (n >> 8) & 255, b = (n >> 16) & 255; if (r > 235 && g > 175 && r - b > 95) m.d[i] = aus; }); }
/** Mauern brechen ab: hoch an den Ecken, niedrig in der Mitte. Auf den Bruchkanten wächst es */
function verfallen(k: Bau, m: Feld, saat: number, moos: readonly string[]): void {
  const s = spalten(m); let o0 = HH; for (const [o] of s) if (o >= 0) o0 = Math.min(o0, o);
  for (let x = 0; x < BB; x++) {
    const [o, u] = s[x]!; if (o < 0) continue; if (u < OY + 22) { for (let y = o; y <= u; y++) m.d[y * BB + x] = 0; continue; } const q = (x / 4) | 0, ecke = Math.abs(x - 25) / 24, f = 0.3 + ecke * ecke * 0.4 + zufall(q, saat, 3) * 0.4, bis = Math.max(o, u - Math.round((u - o0) * Math.min(0.92, f)) + ((zufall(x, saat, 4) * 3) | 0)); let erst = true;
    for (let y = o; y <= u; y++) { const i = y * BB + x; if (y < bis) { m.d[i] = 0; continue; } if (!voll(m.d[i])) continue; const z = zufall(x, y, saat); m.d[i] = alt(m.d[i]!, z); if (erst || (y < bis + 3 && z > 0.45) || (y > u - 5 && z > 0.72)) { m.d[i] = zahl(k.w ? (z > 0.3 ? '#ffffff' : '#cbdcec') : moos[z > 0.66 ? 0 : z > 0.33 ? 1 : 2]!); erst = false; } }
  }
}
/** Halb fertiges Dach: links schon gedeckt, rechts stehen erst die Sparren */
function gebaelk(m: Feld): void {
  const s = spalten(m); let l = BB, r = 0; s.forEach(([o], x) => { if (o >= 0) { l = Math.min(l, x); r = Math.max(r, x); } }); const bis = l + (r - l) * 0.36, hell = zahl('#e0b070'), mitte = zahl('#b87c44'), dunkel = zahl('#7d4b2d');
  for (let x = 0; x < BB; x++) { const [o, u] = s[x]!; if (o < 0) continue; for (let y = o; y <= u; y++) { const i = y * BB + x; if (!voll(m.d[i]) || x < bis - ((y - o) % 6 < 3 ? 2 : 0)) continue; const sp = (x - l) % 6, kante = y < o + 2 || y > u - 2, latte = (y - o0(s)) % 7 === 5; m.d[i] = kante ? (y === o || y === u - 1 ? hell : dunkel) : sp < 2 ? (sp ? mitte : hell) : latte ? dunkel : 0; } }
}
const o0 = (s: [number, number][]): number => Math.min(...s.filter(([o]) => o >= 0).map(([o]) => o));
/** Gerüst aus Stangen und Brettern vor der Mauer */
function geruest(k: Bau, x: number, b: number, oben: number, lagen: readonly number[]): void { k.lage((m) => { for (const u of [x, x + b - 2]) m.r(u, oben, 2, FUSS + 2 - oben, LATTE).r(u, oben, 1, FUSS + 2 - oben, HELL); for (const y of lagen) m.r(x - 2, y, b + 4, 2, '#d9a050').r(x - 2, y, b + 4, 1, k.w ? '#ffffff' : '#ffdf9e').r(x - 2, y + 2, b + 4, 1, DUNKEL); }); }
/** Lose Steine und Strauch vor der Mauer */
function schutt(k: Bau, saat: number, n: number, moos: readonly string[]): void {
  const f = saat === 8 ? ['#8a7a80', '#645660', '#3c3040'] : saat === 4 ? ['#f6d9a4', '#d8ac70', '#a07048'] : saat === 9 ? ['#b8b0dc', '#8a80b8', '#5a4e88'] : ['#c8c0b4', '#968e8c', '#5f5a68'];
  k.lage((m) => { for (let i = 0; i < n; i++) { const x = 5 + zufall(i, saat, 21) * 42, y = FUSS - 1 + zufall(i, saat, 22) * 3, r = 1.8 + zufall(i, saat, 23) * 1.8; m.ball(x, y - r * 0.5, r + 0.6, r, f); } });
  k.lage((m) => { const g = k.w ? ['#ffffff', '#cfdfee', '#8ea8c6'] : moos; m.ball(18 + (saat % 3) * 7, 38, 4.5, 3.6, g, 0.6, saat).ball(23 + (saat % 3) * 7, 40, 3, 2.6, g, 0.6, saat + 1); });
}
const da = new Map<string, HTMLCanvasElement>();
/** 52 breit, der Fuß steht unten. st: 0 verfallen bis 3 fertig */
export function ruinenbild(insel: string, st: number, winter: boolean, bild = 0): HTMLCanvasElement {
  const id = ruinenort(insel).id, weiss = winter || id === 'nord', s = [id, st, weiss, st === SCHRITTE ? bild : 0].join(); let c = da.get(s); if (c) return c;
  const q = PLAN[id]!, saat = Object.keys(PLAN).indexOf(id), k = new Bau('#d8432f', weiss, bild, 3, q.v, HH, OY), moos = q.moos ?? GRUEN; k.m = new Feld(BB, HH, OY); k.boden = new Feld(BB, HH, OY);
  trampelpfad(k.boden, 26, 40, 25, 7, st < SCHRITTE ? 0 : 1, weiss, weiss ? undefined : q.grund ?? (st ? '#a07040' : '#6f7a48')); if (q.immer) q.immer(k, st);
  const mauer = lageVon(k, q.mauer); if (st < SCHRITTE) loesche(mauer); if (!st) { verfallen(k, mauer, saat, moos); auf(k.m, mauer); k.lage((m) => m.linie(12 + saat, 40, 22 + saat, 25, '#7a5a44', 2).linie(12 + saat, 40, 22 + saat, 25, '#a08468')); schutt(k, saat, 9, moos); }
  else {
    const o = o0(spalten(mauer)); if (st === 1) { const hoch = HH - 5 - o, bis = o + Math.round(hoch * (hoch > 40 ? 0.34 : 0.2)); for (let x = 0; x < BB; x++) { const weg = bis + ((zufall((x / 6) | 0, saat, 31) * 3) | 0) * 3; for (let y = 0; y < weg; y++) mauer.d[y * BB + x] = 0; } auf(k.m, mauer); const y = bis - OY; geruest(k, 31, 16, y - 5, hoch > 40 ? [y + 4, y + 16] : [y + 4]); k.lage(() => k.leiter(26, y + 5, FUSS - y - 3)); schutt2(k, id); }
    else { auf(k.m, mauer); const dach = lageVon(k, q.dach); if (st === 2) { gebaelk(dach); auf(k.m, dach); const y = Math.max(o - OY, -10); geruest(k, 35, 14, y - 2, [y + 7]); k.lage(() => k.bretter(3, 45, 11, 3)); } else { auf(k.m, dach); q.bei(k); } }
  }
  k.m.rand().schatten(k.boden, 30); k.m.unter(k.boden); c = k.m.bild(); da.set(s, c); return c;
}
/** Baustoff auf dem Hof */
function schutt2(k: Bau, id: string): void { k.lage((m) => { const f = id === 'duenen' ? ['#f6d9a4', '#d8ac70', '#a07048'] : id === 'feuer' ? ['#8a7a80', '#645660', '#3c3040'] : FELS; for (const [x, y] of [[4, 40], [10, 40], [7, 36]] as const) m.r(x, y, 6, 4, f[1]!).r(x, y, 6, 1, f[0]!).r(x, y + 3, 6, 1, f[2]!).r(x + 5, y, 1, 4, f[2]!); }); k.lage((m) => m.ball(18, 43, 4, 1.8, [mische(ERDE[0], '#ffffff', 0.3), ERDE[0], ERDE[1]])); }

/** Fertiges Bauwerk ohne den leeren Rand darüber, für die Seite Erfolge */
export function ruinenkarte(id: string): HTMLCanvasElement {
  const b = ruinenbild(id, SCHRITTE, false), d = b.getContext('2d', { willReadFrequently: true })!.getImageData(0, 0, BB, HH).data; let o = 0; while (o < HH - 1 && !d.subarray(o * BB * 4, (o + 1) * BB * 4).some((n) => n > 0)) o++;
  const c = document.createElement('canvas'); c.width = BB; c.height = HH - o; c.getContext('2d')!.drawImage(b, 0, -o); return c;
}
/** Legt die Ruine zwischen Häuser und Bäume. matt macht fremdes Land blasser, wie bei allem anderen */
export function legeRuine(g: CanvasRenderingContext2D, leg: (y: number, f: () => void) => void, s: Spiel, t: number, ruhig: boolean, winter: boolean, gewaehlt: boolean, matt: ((b: HTMLCanvasElement) => HTMLCanvasElement) | null): void {
  const r = s.z.ruine; if (!r || !matt) return; const x = r.x * F, y = (r.y + RUINE_H) * F;
  leg(r.y + RUINE_H - 0.5, () => { const b = matt(ruinenbild(s.z.insel, r.st, winter, ruhig ? 0 : Math.floor(t * 2) % 2)); g.drawImage(b, x - 2, y + 1 - b.height); if (gewaehlt) { g.strokeStyle = '#ffe07a'; g.strokeRect(x - 0.5, y - RUINE_H * F - 0.5, RUINE_B * F + 1, RUINE_H * F + 1); } });
}
/** Trifft der Punkt in Weltpixeln das Bauwerk? */
export function ruineBei(s: Spiel, mx: number, my: number): boolean {
  const r = s.z.ruine; if (!r) return false; const x = Math.floor(mx - r.x * F + 2), u = (r.y + RUINE_H) * F + 1 - my; if (x < 0 || x >= BB || u <= 0 || u > HH) return false; if (u <= 33 && x >= 2 && x < BB - 2) return true;
  const b = ruinenbild(s.z.insel, r.st, s.winter()); return b.getContext('2d', { willReadFrequently: true })!.getImageData(x, Math.floor(HH - u), 1, 1).data[3]! > 200;
}
/** Wieder bewohnt, brennt abends Licht */
export const ruinenlicht = (s: Spiel): [number, number, string][] => { const r = s.z.ruine; if (!r || r.st < SCHRITTE) return []; const id = ruinenort(s.z.insel).id, [x, y] = PLAN[id]!.licht; return [[r.x * F - 2 + x, (r.y + RUINE_H) * F + 1 - 46 + y, id === 'grotte' ? '#7fe8e8' : id === 'feuer' ? '#ff8a3a' : '#ffc46a']]; };
