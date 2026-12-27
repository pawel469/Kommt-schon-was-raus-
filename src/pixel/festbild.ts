// So sieht der Feldzug aus: Festungen, Belagerung, Ausfälle und der Nebelkönig
import { Maler, leinwand, leutebild, ton, zelt } from './bilder.ts';
import { FARBEN, gewaechs } from './fernbilder.ts';
import { HEIMAT, PROVINZEN, festung } from './festland.ts';
import { EICHE, TANNE, zufall } from './karte.ts';
import type { Spiel } from './regeln.ts';

const F = 16; type G = CanvasRenderingContext2D; type Leg = (y: number, f: () => void) => void;
const da = new Map<string, HTMLCanvasElement>(), merke = (k: string, f: () => HTMLCanvasElement): HTMLCanvasElement => { let c = da.get(k); if (!c) { c = f(); da.set(k, c); } return c; };
export const NEBEL = '#6a52a8';
/** Mauer hell, mittel, dunkel, dann das Dach */
const STIL: Record<string, [string, string, string, string]> = {
  stein: ['#dfe3ea', '#a4aabc', '#666c82', '#4a5a7a'], nord: ['#ffffff', '#b8dcf0', '#6c9cc4', '#3a6a9c'], grotte: ['#c8b0f0', '#7a64b0', '#463a78', '#38b0c0'], duenen: ['#ffe8b4', '#e4b468', '#a87440', '#c05038'],
  feuer: ['#8a7c90', '#544a60', '#2c2636', '#d84a24'], ring: ['#fff6e4', '#f0c8a8', '#c08474', '#1f9cb0'], wald: ['#c89a64', '#8a5c38', '#54341f', '#3a8a44'], moor: ['#c0785a', '#8f4c3c', '#5a2e2c', '#6c7c3c'],
};
/** 104 × 104, der Fuß steht unten in der Mitte. fahne: Farbe der Herrschaft */
export const festungsbild = (id: string, fahne: string, bild: number): HTMLCanvasElement => { const b = festungsbau(id, fahne, bild); for (;;) { const q = b.next(); if (q.done) return q.value; } };
/** Dasselbe in kleinen Schritten, zum Vormalen */
export function* festungsbau(id: string, fahne: string, bild: number): Generator<void, HTMLCanvasElement> {
  const k = 'f' + id + fahne + bild, fertig = da.get(k); if (fertig) return fertig; const m = new Maler(104, 104), [h, n, d, dach] = STIL[id] ?? STIL.stein!, f = (v: number, y: number): string => (y % 5 === 4 ? d : v < 0.28 ? h : v < 0.74 ? n : d);
  const wand = (x: number, y: number, b: number, l: number): void => { for (let j = 0; j < l; j++) for (let i = 0; i < b; i++) m.p(x + i, y + j, (i + ((((y + j) / 5) | 0) % 2) * 4) % 8 === 7 && (y + j) % 5 !== 4 ? ton(f(i / b, 0), 0.86) : f(i / b, y + j)); };
  const zinnen = (x: number, y: number, b: number): void => { m.r(x - 1, y, b + 2, 3, n).r(x - 1, y, b + 2, 1, h).r(x - 1, y + 3, b + 2, 1, d); for (let i = -1; i < b; i += 6) m.r(x + i, y - 4, 4, 4, n).r(x + i, y - 4, 4, 1, h).r(x + i + 3, y - 3, 1, 3, d); };
  const haube = (mx: number, y: number, b: number, l: number): void => { for (let j = 0; j < l; j++) { const q = Math.round(((j + 1) / l) * b); for (let i = -q; i < q; i++) m.p(mx + i, y + j, j % 4 === 3 ? ton(dach, 0.66) : i < -q * 0.25 ? ton(dach, 1.35) : i < q * 0.5 ? dach : ton(dach, 0.76)); } };
  const wimpel = (x: number, y: number, mast: number, g: number): void => { m.r(x, y, 1, 10 + mast, '#5f3626'); for (let i = 0; i < 9 + g; i++) m.r(x + 1 + i, y + 1 + Math.round(Math.sin(i * 0.7 + bild * 1.6)), 1, 5 + (g >> 1) - (i > 7 ? 2 : 0), i % 5 === 0 ? ton(fahne, 1.35) : fahne); };
  wand(38, 24, 28, 50); if (id === 'duenen' || id === 'ring') m.ball(52, 22, 14, 11, [ton(dach, 1.4), dach, ton(dach, 0.7)]).r(38, 24, 28, 2, h); else if (id === 'feuer' || id === 'stein') zinnen(38, 24, 28); else haube(52, 8, 18, 17); wimpel(52, 1, id === 'feuer' || id === 'stein' ? 10 : 4, 4); yield;
  for (const x of [43, 57]) m.r(x, 34, 4, 7, '#2a1b26').r(x + 1, 35, 2, 5, '#ffd96a');
  for (const x of [22, 70]) { wand(x, 38, 12, 40); if (id === 'feuer' || id === 'stein') zinnen(x, 38, 12); else haube(x + 6, 26, 9, 13); m.r(x + 4, 48, 3, 6, '#2a1b26').r(x + 5, 49, 1, 4, '#ffd96a'); }
  yield; wand(12, 64, 80, 34); zinnen(12, 64, 80); yield; for (const x of [2, 84]) { wand(x, 54, 18, 46); if (id === 'feuer' || id === 'stein') zinnen(x, 54, 18); else haube(x + 9, 40, 12, 15); m.r(x + 7, 68, 4, 8, '#2a1b26').r(x + 8, 69, 2, 6, '#ffd96a'); wimpel(x + 8, id === 'feuer' || id === 'stein' ? 40 : 32, 0, 0); }
  m.ball(52, 82, 12, 12, [d, d, d]).r(40, 82, 24, 16, d).ball(52, 82, 9, 9, ['#2a1b26', '#2a1b26', '#2a1b26']).r(43, 82, 18, 18, '#2a1b26'); for (let i = 0; i < 18; i += 4) m.r(44 + i, 78, 2, 20, '#7a5238'); for (const y of [82, 89, 95]) m.r(43, y, 18, 1, '#9a9aa8');
  for (const x of [28, 68]) m.r(x, 72, 8, 18, fahne).r(x, 72, 1, 18, ton(fahne, 1.35)).r(x + 7, 72, 1, 18, ton(fahne, 0.7)).r(x + 3, 77, 2, 7, '#ffe9a8').r(x, 89, 2, 1, d).r(x + 6, 89, 2, 1, d);
  if (id === 'grotte') for (const [x, y] of [[8, 88], [94, 90], [34, 90]] as const) m.r(x, y, 4, 12, '#7fe8f0').r(x, y, 1, 12, '#ffffff').r(x + 3, y + 2, 1, 10, '#2f98b8').p(x + 1, y - 1, '#ffffff');
  if (id === 'wald') for (let i = 0; i < 26; i++) m.ball(4 + zufall(i, 1) * 94, 62 + zufall(i, 2) * 34, 3, 2.4, ['#7cc84a', '#3f9640', '#1f5c38']);
  if (id === 'nord') for (let i = 0; i < 80; i += 3) m.r(12 + i, 68, 1, 2 + zufall(i, 4) * 5, '#ffffff');
  yield; const c = m.rand().zu().c; da.set(k, c); return c;
}
/** Vorschaubild einer Provinz für die Feldzugkarte */
export const provinzbild = (p: number, art: 'zu' | 'offen' | 'da', farbe: string, burg: HTMLCanvasElement): HTMLCanvasElement => merke('p' + p + art + farbe, () => {
  const q = PROVINZEN[p]!, m = new Maler(72, 58), W = FARBEN[q.id], gr = W?.gras ?? ['#e6eff8', '#f1f7fc', '#dbe7f3'], wa = W?.wasser ?? ['#ffffff', '#2f78b4', '#c4e4f2', '#acd6ea', '#acd6ea', '#4f94c4', '#4f94c4']; for (let y = 0; y < 58; y++) for (let x = 0; x < 72; x++) { const r = zufall((x / 3) | 0, (y / 2) | 0, p); m.p(x, y, r > 0.8 ? gr[1]! : r < 0.2 ? gr[2]! : gr[0]!); }
  m.ball(12, 50, 13, 6, [wa[4]!, wa[5]!, wa[5]!]); const g = m.g, setz = (c: HTMLCanvasElement, x: number, y: number, h: number): void => { g.drawImage(c, x - (c.width * h) / c.height / 2, y - h, (c.width * h) / c.height, h); }; g.imageSmoothingEnabled = false;
  if (q.id === 'stein') for (const [x, y] of [[10, 18], [62, 22], [60, 48]] as const) m.ball(x, y, 8, 6, ['#e4e8ec', '#a8aebc', '#6c7286'], 0.3, x); else for (const [x, y, t] of [[9, 24, 0], [63, 26, 1], [60, 54, 0], [30, 14, 1]] as const) { const c = gewaechs(q.id, t ? TANNE : EICHE, t); if (c) setz(c, x, y, 20); else for (let j = 0; j < 16; j++) m.r(x - 1 - (j >> 1), y - 16 + j, 2 + (j & ~1), 1, j % 5 === 4 ? '#4f8074' : '#ffffff'); }
  setz(burg, 37, 52, 44); if (art === 'zu') { g.fillStyle = '#5a6494b0'; g.fillRect(0, 0, 72, 58); for (let i = 0; i < 7; i++) m.ball(zufall(i, p) * 72, zufall(i, p, 2) * 58, 13, 7, ['#a4b4d4', '#8898bf', '#7080a8'], 0.4, i); } return m.c;
});
const schleuder = (takt: number): HTMLCanvasElement => merke('schleuder' + takt, () => { const m = new Maler(30, 32), w = [-0.4, 0.3, 1.15][takt]!; m.r(4, 24, 22, 3, '#8a5230').r(4, 24, 22, 1, '#c98a4a').ball(8, 28, 3.4, 3.4, ['#a5703f', '#6a4028', '#4a2c20']).ball(22, 28, 3.4, 3.4, ['#a5703f', '#6a4028', '#4a2c20']).r(10, 13, 2, 12, '#a5703f').r(18, 13, 2, 12, '#8a5230').r(9, 13, 12, 2, '#c98a4a'); for (let i = -5; i < 15; i++) m.r(15 + Math.cos(w + 3.6) * i, 14 + Math.sin(w + 3.6) * i, 2, 2, '#e0a860'); if (takt === 0) m.ball(15 + Math.cos(w + 3.6) * 15, 13 + Math.sin(w + 3.6) * 15, 3, 3, ['#d8d4cc', '#a49ea4', '#716c78']); return m.rand().c; });
/** Groß, dunstig, gekrönt. Die Augen glühen in der Farbe des Unheils, das er schickt */
const koenigbild = (auge: string, takt: number): HTMLCanvasElement => merke('koenig' + auge + takt, () => {
  const m = new Maler(128, 120), n = ['#c0b8ea', '#8478bc', '#544a8c'], G = ['#fff2a8', '#ffd048', '#b8781c'];
  for (let i = 0; i < 9; i++) m.ball(14 + i * 12.5, 106 + Math.sin(i * 1.7 + takt) * 4, 13, 10, n, 0.3, i); m.ball(64, 84, 40, 32, n, 0.22, 3).ball(28, 80, 15, 19, n, 0.22, 4).ball(100, 80, 15, 19, [n[1]!, n[1]!, n[2]!], 0.22, 5).ball(64, 48, 25, 23, n, 0.18, 6);
  for (const [x, y] of [[18, 92 - takt * 3], [110, 90 + takt * 3]] as const) { m.ball(x, y, 10, 8, n, 0.2, x); for (let i = -1; i < 3; i++) m.ball(x - 5 + i * 5, y + 7, 2.6, 4.5, [n[0]!, n[1]!, n[2]!]); }
  m.r(41, 25, 46, 9, G[1]!).r(41, 25, 46, 2, G[0]!).r(41, 32, 46, 2, G[2]!); for (let i = 0; i < 5; i++) { const x = 41 + i * 10; for (let j = 0; j < 14; j++) m.r(x + 3 - (j >> 2), 11 + j, 1 + (j >> 1), 1, j < 4 ? G[0]! : G[1]!); m.ball(x + 3.5, 10, 2.6, 2.6, ['#ffffff', auge, '#5a3a5a']); }
  for (const x of [50, 70]) m.r(x - 1, 45, 11, 9, '#241c3c').r(x + 1, 47, 7, 5, auge).r(x + 3, 48, 3, 3, '#ffffff'); m.r(48, 42, 12, 2, n[2]!).r(69, 42, 12, 2, n[2]!).r(54, 61, 20, 6, '#241c3c'); for (let i = 0; i < 5; i++) m.r(55 + i * 4, 61, 2, 3, '#ece6ff'); return m.c;
});
const AUGE: Record<string, string> = { brand: '#ff8a2e', flut: '#4fc4f0', raub: '#ff5060', plage: '#b8e048', eis: '#d0f4ff', drache: '#ff50c0' };
/** Der Nebelkönig, wie er wirklich ist */
export const winzling = (): HTMLCanvasElement => merke('winzling', () => { const c = leinwand(12, 21), g = c.getContext('2d')!; g.drawImage(leutebild(NEBEL, '#ffd048', false, 0, false, false), 0, 4); g.fillStyle = '#ffd048'; for (const x of [3, 5, 8]) g.fillRect(x, 2, 1, 3); g.fillStyle = '#ffffff'; g.fillRect(3, 9, 6, 2); return c; });
const sichtbar = (s: Spiel, p: number): boolean => p !== HEIMAT && (s.frei(p) || s.angreifbar(p));

export function legeFeldzug(g: G, leg: Leg, s: Spiel, t: number, farbe: string, x0: number, y0: number, b: number, h: number): void {
  const f = s.z.feld; if (!f) return; const takt = Math.floor(t * 3) % 2;
  for (let p = 0; p < 9; p++) { if (!sichtbar(s, p)) continue; const o = festung(p), X = o.x * F, Y = (o.y + 1) * F, frei = s.frei(p), k = f.krieg?.p === p ? f.krieg : null; if (X < x0 - 130 || Y < y0 - 60 || X > x0 + b + 130 || Y > y0 + h + 130) continue;
    leg(o.y, () => { g.fillStyle = '#1a203048'; for (const [d, y] of [[48, 0], [51, 1], [52, 2], [50, 3], [46, 4], [39, 5], [27, 6]] as const) g.fillRect(X - d + 4, Y - 3 + y, d * 2, 1); /* Schatten läuft unten rund aus */ const w = k && !k.ausfall && Math.sin(t * 9) > 0.93 ? 1 : 0; g.drawImage(festungsbild(PROVINZEN[p]!.id, frei ? farbe : NEBEL, takt), X - 52 + w, Y - 103);
      if (k) { const weg = 1 - k.rest; g.fillStyle = '#2a1b26'; for (let i = 0; i < weg * 26; i++) { const x = X - 44 + zufall(i, p, 7) * 84, y = Y - 34 + zufall(i, p, 8) * 28; g.fillRect(x | 0, y | 0, 3 + (i % 3), 2); g.fillRect((x + 1) | 0, (y - 2) | 0, 1 + (i % 2), 6); } for (let i = 0; i < Math.floor(weg * 5); i++) for (let j = 0; j < 5; j++) { const q = (t * 0.4 + j / 5 + i * 0.3) % 1; g.globalAlpha = (1 - q) * 0.6; g.fillStyle = j % 2 ? '#5a5264' : '#8a8294'; const r = 2 + q * 5; g.fillRect((X - 36 + i * 18 + Math.sin(q * 5 + i) * 4) | 0, (Y - 62 - q * 34) | 0, r | 0, r | 0); } g.globalAlpha = 1; }
      if (!frei) for (let i = 0; i < 7; i++) { const x = X - 60 + ((i * 23 + t * (3 + (i % 3))) % 120); g.fillStyle = '#c0b8ea30'; for (let q = 0; q < 3; q++) g.fillRect((x - 16 + q * 5) | 0, (Y - 8 + (i % 3) * 5 - q * 2) | 0, 34 - q * 10, 3); } });
    if (!k) continue;
    // Lager, Schleudern und Truppen
    for (const [dx, dy] of [[-62, 46], [40, 52]] as const) leg((Y + dy) / F, () => { g.drawImage(zelt(), X + dx, Y + dy - 22); g.fillStyle = farbe; g.fillRect(X + dx + 13, Y + dy - 24, 8, 5); });
    for (const [i, dx] of [-34, 22].entries()) { const q = (t / 2.6 + i * 0.5) % 1, tk = q < 0.72 ? 0 : q < 0.8 ? 1 : 2; leg((Y + 34) / F, () => { g.fillStyle = '#1a203040'; g.fillRect(X + dx + 2, Y + 32, 26, 4); g.drawImage(schleuder(tk), X + dx, Y + 5); });
      const w = q >= 0.8 ? (q - 0.8) / 0.4 : q < 0.2 ? (q + 0.2) / 0.4 : -1; if (w >= 0 && w <= 1) { const zx = X - 24 + i * 40, x = X + dx + 14 + (zx - X - dx - 14) * w, y = Y + 8 + (Y - 40 - Y - 8) * w - Math.sin(w * 3.14) * 36; leg(o.y + 9, () => { g.fillStyle = '#2a1b26'; g.fillRect((x - 3) | 0, (y - 3) | 0, 7, 7); g.fillStyle = '#c8c0b4'; g.fillRect((x - 2) | 0, (y - 2) | 0, 5, 5); if (w > 0.93) { g.fillStyle = '#fff2a8'; g.fillRect((x - 8) | 0, (y - 1) | 0, 17, 3); g.fillRect((x - 1) | 0, (y - 8) | 0, 3, 17); } }); } }
    for (let i = 0; i < 12; i++) { const vor = Math.abs(((t * (0.16 + zufall(i, 3) * 0.12) + zufall(i, 4)) % 1) * 2 - 1), x = X - 44 + i * 8 + Math.sin(t + i) * 2, y = Y + 14 + vor * 40; leg(y / F, () => { g.drawImage(leutebild(farbe, '#c8d0d8', false, 1 + (Math.floor(t * 8 + i) % 2), i % 2 > 0, false), x | 0, (y - 16) | 0); g.fillStyle = '#e8eef4'; g.fillRect((x + 11) | 0, (y - 20) | 0, 1, 13); }); }
    if (k.ausfall) { const n = Math.ceil(2 + k.ausfall.kraft * 9), v = 1 - (k.ausfall.bis - s.z.zeit) / 12; for (let i = 0; i < n; i++) { const x = X - 6 + (i - n / 2) * 11 * Math.min(1, v * 2.4), y = Y + 6 + Math.min(1, v * 1.6 + zufall(i, 9) * 0.2) * 30 + Math.sin(t * 11 + i) * 2; leg(y / F + 0.1, () => { g.drawImage(leutebild(NEBEL, '#3a2a5a', false, 1 + (Math.floor(t * 10 + i) % 2), i % 2 > 0, false), x | 0, (y - 16) | 0); g.fillStyle = '#ffe07a'; if (Math.sin(t * 13 + i * 2) > 0.5) g.fillRect((x + 4) | 0, (y + 2) | 0, 5, 1); }); } }
  }
  if (s.z.mal >= s.malStufen()) { const x = 45.5 * F + Math.sin(t * 0.35) * 26, y = 49.6 * F, hopp = Math.abs(Math.sin(t * 4)) * 2; leg(49.6, () => { g.fillStyle = '#1a203040'; g.fillRect((x + 1) | 0, y - 2, 10, 3); g.drawImage(winzling(), x | 0, (y - 20 - hopp) | 0); }); }
}
/** Der Nebelkönig ragt hinter der Burg auf */
export function maleKoenig(g: G, s: Spiel, t: number, x0: number, y0: number, b: number, h: number): void {
  if (!s.koenigDa()) return; const u = s.z.unheil, X = Math.round(45 * F + Math.sin(t * 0.5) * 10), Y = Math.round(38.4 * F + Math.sin(t * 1.1) * 4); g.fillStyle = '#3a306820'; g.fillRect(x0, y0, b, h); for (let i = 0; i < 22; i++) { const x = x0 + ((zufall(i, 1, 5) * (b + 160) + t * (6 + (i % 5) * 3)) % (b + 160)) - 80, y = y0 + zufall(i, 2, 5) * h; g.fillStyle = '#c0b8ea1c'; for (let q = 0; q < 4; q++) g.fillRect((x - 40 + q * 9) | 0, (y - q * 3) | 0, 80 - q * 16, 4); }
  g.globalAlpha = 0.9; g.drawImage(koenigbild(AUGE[u?.id ?? 'drache']!, Math.floor(t * 1.5) % 2), X - 64, Y - 60); g.globalAlpha = 1;
}
export function festlichter(s: Spiel): [number, number, number, string][] {
  if (!s.z.feld) return []; const l: [number, number, number, string][] = []; for (let p = 0; p < 9; p++) if (sichtbar(s, p)) { const o = festung(p); l.push([o.x * F, o.y * F - 28, 54, s.frei(p) ? '#ffc46a' : '#a88aff']); if (s.z.feld.krieg?.p === p) l.push([o.x * F - 34, o.y * F + 48, 62, '#ffa04a'], [o.x * F + 34, o.y * F + 52, 62, '#ffa04a'], [o.x * F, o.y * F - 10, 70, '#ffb060']); } if (s.koenigDa()) l.push([45 * F, 38 * F, 90, '#a88aff']); return l;
}
/** Kopf des Königs für die Tafeln */
export const koenigskopf = (): HTMLCanvasElement => merke('kopf', () => { const c = leinwand(64, 64), g = c.getContext('2d')!; g.drawImage(koenigbild('#ff50c0', 0), 32, 6, 64, 64, 0, 0, 64, 64); return c; });
