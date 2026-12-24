// Wie jedes Volk baut: Wände, Dächer, Türen, Fenster, Turmhauben, Hüte und die Burg in sechs Ausbaustufen.
// Rotbuchen: Blockhaus mit spitzem Giebel. Blauwasser: weißer Putz unter Bootsdächern. Goldähren: Lehm unter dickem Stroh.
// Heidekraut: dunkler Stein mit Treppengiebeln und Kristallen. Unbekannte Farben bauen neutral mit Fachwerk.
import { STAEMME } from './daten.ts';
import { zufall } from './karte.ts';
import { ton } from './maler.ts';
import type { Maler } from './maler.ts';

export interface Wand { hell: string; mittel: string; dunkel: string; art: 'fach' | 'stein' | 'holz' }
export const FACH: Wand = { hell: '#fff0cc', mittel: '#ecd3a0', dunkel: '#b98d62', art: 'fach' }, STEINW: Wand = { hell: '#dcd5c4', mittel: '#b3aba0', dunkel: '#7c7580', art: 'stein' }, HOLZW: Wand = { hell: '#c98d52', mittel: '#a56a3a', dunkel: '#6f4229', art: 'holz' };
/** 0 Rotbuchen, 1 Blauwasser, 2 Goldähren, 3 Heidekraut, -1 niemand davon */
export const volk = (farbe: string): number => STAEMME.findIndex((v) => v.farbe === farbe);
const zahl = (f: string, i: number): number => parseInt(f.slice(i, i + 2), 16);
export const mische = (a: string, b: string, t: number): string => '#' + [1, 3, 5].map((i) => Math.round(zahl(a, i) * (1 - t) + zahl(b, i) * t).toString(16).padStart(2, '0')).join('');
const GOLD = '#ffd048', GLANZ = '#fff2a8';

const WAENDE: Record<Wand['art'], Wand>[] = [
  { fach: { hell: '#d9a066', mittel: '#b87a45', dunkel: '#74452a', art: 'holz' }, holz: { hell: '#c08850', mittel: '#9a6236', dunkel: '#5f3823', art: 'holz' }, stein: { hell: '#d8c8b4', mittel: '#ad9a8a', dunkel: '#74646a', art: 'stein' } },
  { fach: { hell: '#ffffff', mittel: '#eef2ee', dunkel: '#a9bfcc', art: 'fach' }, holz: { hell: '#b4dcee', mittel: '#86b9d4', dunkel: '#4f86a8', art: 'holz' }, stein: { hell: '#ffffff', mittel: '#dde6ea', dunkel: '#98afbe', art: 'stein' } },
  { fach: { hell: '#ffe2a4', mittel: '#eabd74', dunkel: '#b57c42', art: 'fach' }, holz: { hell: '#f6cf8c', mittel: '#d9a45c', dunkel: '#9a6434', art: 'holz' }, stein: { hell: '#fff0c4', mittel: '#e2c68c', dunkel: '#ab8752', art: 'stein' } },
  { fach: { hell: '#b4aec4', mittel: '#8a849c', dunkel: '#565068', art: 'stein' }, holz: { hell: '#a09ab2', mittel: '#787290', dunkel: '#4c465e', art: 'stein' }, stein: { hell: '#9c96ae', mittel: '#6e6884', dunkel: '#443e56', art: 'stein' } },
];
export function wand(m: Maler, x: number, y: number, b: number, h: number, w0: Wand, v = -1, putz = ''): void {
  let w = v < 0 ? w0 : WAENDE[v]![w0.art]; if (putz) w = { art: w.art, hell: mische(w.hell, putz, 0.3), mittel: mische(w.mittel, putz, 0.3), dunkel: mische(w.dunkel, putz, 0.3) }; m.r(x, y, b, h, w.mittel).r(x, y, b, 2, w.dunkel).r(x + b - 2, y, 2, h, w.dunkel).r(x, y + 2, 1, h - 2, w.hell);
  if (v === 0 && w.art === 'holz') { for (let j = 1; j < h; j += 3) { m.r(x, y + j, b, 1, w.hell).r(x, y + j + 2, b, 1, w.dunkel); const l = (j / 3) % 2 < 1 ? 1 : 0; m.r(x - l, y + j, 2 + l, 2, '#eec98a').p(x, y + j + 1, '#a8713f').r(x + b - 2, y + j, 2 + l, 2, '#c99350').p(x + b - 1, y + j + 1, '#7d4b2d'); } return; }
  if (v === 1 && w.art === 'fach') { m.r(x, y + h - 4, b, 4, '#5a93bc').r(x, y + h - 4, b, 1, '#8fc4dc').r(x, y + h - 1, b, 1, '#38648c').r(x + b - 2, y, 2, h - 4, '#c4d4dc'); return; }
  if (v === 2 && w.art !== 'stein') { for (let i = 0; i < (b * h) / 14; i++) { const p = x + 2 + zufall(i, b, h) * (b - 5), q = y + 2 + zufall(i, h, 3) * (h - 4); m.r(p, q, 2, 1, i % 2 ? w.hell : w.dunkel); } m.r(x, y, 2, h, '#a8703c').r(x + b - 2, y, 2, h, '#7d4b2d').r(x, y + h - 2, b, 2, '#c08a4c'); return; }
  if (v === 3) { for (let j = 0; j < h; j += 4) { m.r(x, y + j + 3, b, 1, w.dunkel); for (let i = (j / 4) % 2 ? 3 : 7; i < b; i += 8) m.r(x + i, y + j, 1, 3, w.dunkel).r(x + i + 1, y + j, 3, 1, w.hell); } m.r(x, y + h - 1, b, 1, '#2f2a40'); return; }
  if (w.art === 'fach') { const k = '#7d4b2d'; m.r(x, y + h - 2, b, 2, k); for (let i = 0; i < b; i += 7) m.r(x + i, y, 2, h, k); m.r(x + b - 2, y, 2, h, '#5f3626').r(x, y + ((h / 2) | 0), b, 1, k); }
  else if (w.art === 'stein') for (let j = 0; j < h; j += 3) { m.r(x, y + j + 2, b, 1, w.dunkel); for (let i = (j / 3) % 2 ? 2 : 5; i < b; i += 6) m.r(x + i, y + j, 1, 2, w.dunkel).p(x + i + 1, y + j, w.hell); }
  else for (let i = 2; i < b; i += 4) m.r(x + i, y, 1, h, w.dunkel).r(x + i + 1, y + 2, 1, h - 3, w.hell);
}
/** Dach des Volkes. Es füllt b × h; Giebel, Stroh und Bootsrücken ragen oben etwas darüber hinaus */
export function dach(m: Maler, x: number, y: number, b: number, h: number, f: string, winter: boolean, schraeg = 3, saat = 1, v = -1): void {
  const mitte = b / 2, schnee = (j: number, i: number, von: number): boolean => winter && j < von - (zufall((i / 3) | 0, saat, 8) * 4 | 0);
  if (v === 0) { // steiler Giebel mit Schindeln, gekreuzte Balken am First
    const o = 6, H = h + o; for (let j = 0; j < H; j++) { const w = 1.5 + ((mitte - 1.5) * (j + 1)) / H, l = Math.round(mitte - w), r = Math.round(mitte + w), reihe = (j / 3) | 0; for (let i = l; i < r; i++) { const rand = i < l + 2 || i >= r - 2, q = i + reihe * 2, z = zufall((q / 3) | 0, reihe, saat); let c = j % 3 === 2 ? ton(f, 0.64) : q % 3 === 2 ? ton(f, 0.8) : ton(f, (1.28 - (j / H) * 0.36) * (0.92 + z * 0.16)); if (i > mitte + w * 0.45) c = ton(c, 0.82); if (rand) c = i < mitte ? '#d9a066' : '#8a5230'; if (schnee(j, i, H - 7)) c = i > mitte + w * 0.4 ? '#cbdcec' : '#fbfdff'; m.p(x + i, y - o + j, c); } }
    const X = Math.round(x + mitte); for (let i = 0; i < 4; i++) m.p(X - 1 + i, y - o - i, '#d9a066').p(X - i, y - o - i, '#a5683a'); return;
  }
  if (v === 1) { // umgedrehtes Boot: runder Rücken, lange Planken, heller Kiel
    const o = 2, H = h + o; for (let j = 0; j < H; j++) { const t = (j + 1) / H, w = j >= H - 2 ? mitte : (mitte - 0.5) * Math.pow(1 - (1 - t) ** 2.4, 0.62), l = Math.round(mitte - w), r = Math.round(mitte + w); for (let i = l; i < r; i++) { let c = j % 4 === 3 ? ton(f, 0.66) : j % 4 === 0 ? ton(f, 1.3 - t * 0.2) : ton(f, 1.08 - t * 0.14); if ((i + ((j / 4) | 0) * 7) % 13 === 0) c = ton(f, 0.72); if (i > mitte + w * 0.55) c = ton(c, 0.8); if (i < l + 1) c = ton(f, 1.45); if (j < 2 || j >= H - 2) c = j === 0 || j === H - 2 ? '#ffffff' : '#bcd0da'; if (schnee(j, i, H - 4)) c = i > mitte + w * 0.4 ? '#cbdcec' : '#fbfdff'; m.p(x + i, y - o + j, c); } }
    return;
  }
  if (v === 2) { // dickes Stroh, rund und zottig, mit farbigem First
    const o = 3, s = mische('#e8bc58', f, 0.2), H = h + o + 1; for (let j = 0; j < H + 2; j++) { const t = Math.min(1, (j + 1) / H), w = mitte * Math.pow(1 - (1 - t) ** 2, 0.5) - (j > H ? 1 : 0), l = Math.round(mitte - w), r = Math.round(mitte + w); for (let i = l; i < r; i++) { if (j >= H - 1 && zufall(i, saat, j) > (j < H ? 0.75 : j === H ? 0.55 : 0.3)) continue; const z = zufall(i, (j / 4) | 0, saat); let c = ton(s, (1.2 - t * 0.3) * (0.82 + z * 0.3)); if (j % 7 === 6 && z > 0.25) c = ton(s, 0.66); if (i > mitte + w * 0.5) c = ton(c, 0.84); if (j < 5) c = j === 4 ? ton(f, 0.55) : (i + j) % 4 < 2 ? ton(f, 1.25) : f; if (schnee(j, i, H - 4)) c = i > mitte + w * 0.4 ? '#cbdcec' : '#fbfdff'; m.p(x + i, y - o + j, c); } }
    return;
  }
  const F = v === 3 ? mische(f, '#4a4660', 0.42) : f, gr = v === 3 ? 4 : 3;
  for (let j = 0; j < h; j++) {
    const e = Math.round(schraeg * (1 - j / h)), reihe = (j / gr) | 0, unten = j % gr === gr - 1;
    for (let i = e; i < b - e; i++) {
      const q = i + reihe * 2, z = zufall((q / 4) | 0, reihe, saat); let c = ton(F, (1.32 - (j / h) * 0.42) * (0.93 + z * 0.14));
      if (unten) c = ton(F, 0.62); else if (q % (gr + 1) === gr) c = ton(F, 0.78);
      if (schnee(j, i, h - 2)) c = unten ? '#cbdcec' : z > 0.8 ? '#e4eef8' : '#fbfdff';
      if (i > b - e - 3) c = ton(c, 0.8);
      m.p(x + i, y + j, c);
    }
  }
  m.r(x + schraeg, y, b - schraeg * 2, 1, winter ? '#ffffff' : ton(F, 1.5));
  if (v === 3) { const st = WAENDE[3]!.fach; for (const [k, a] of [[0, 0.62], [3, 0.26], [6, -0.2]] as const) for (const re of [false, true]) { const p = re ? x + b - k - 3 : x + k, q = Math.round(y + h * a); m.r(p, q, 3, y + h - q, re ? st.mittel : '#a49eb6').r(p, q, 3, 1, winter ? '#ffffff' : '#e4def0').r(p + 2, q + 1, 1, y + h - q - 1, st.dunkel).r(p, y + h - 2, 3, 2, st.dunkel); } }
}
export function tuer(m: Maler, x: number, y: number, v = -1): void {
  if (v === 1) m.r(x, y + 1, 6, 8, '#ffffff').r(x + 1, y, 4, 1, '#ffffff').r(x + 1, y + 2, 4, 7, '#3f7fb8').r(x + 2, y + 1, 2, 1, '#3f7fb8').r(x + 1, y + 2, 1, 7, '#6fb0dc').p(x + 4, y + 5, GOLD);
  else if (v === 2) m.ball(x + 3, y + 5, 4, 4.6, ['#8a5230', '#8a5230', '#5f3626']).ball(x + 3, y + 5, 2.9, 3.6, ['#7cb04a', '#5a9038', '#3f6a2c']).r(x, y + 8, 6, 1, '#5f3626').p(x + 4, y + 5, GOLD);
  else if (v === 3) m.r(x - 1, y, 8, 9, '#2f2a40').r(x, y - 1, 6, 1, '#2f2a40').r(x, y + 1, 6, 8, '#7a4a3a').r(x, y + 1, 1, 8, '#a5684c').r(x + 3, y + 1, 1, 8, '#4a2c28').p(x + 1, y + 2, '#c4cede').p(x + 1, y + 6, '#c4cede').p(x + 5, y + 2, '#c4cede').p(x + 5, y + 6, '#c4cede').p(x + 4, y + 4, '#c8a0ff');
  else { const f = v === 0 ? '#5f8f3c' : '#8a5230'; m.r(x, y, 6, 9, '#4c2b20').r(x + 1, y + 1, 4, 8, f).r(x + 2, y + 1, 1, 8, ton(f, 0.75)).p(x + 4, y + 5, '#f2c14a'); if (v === 0) m.r(x + 1, y - 1, 4, 1, '#4c2b20').r(x + 2, y - 2, 2, 1, '#4c2b20'); }
}
export function fenster(m: Maler, x: number, y: number, v = -1, gold = false): void {
  const r = gold ? GOLD : '#5f3626';
  if (v === 1) m.r(x + 1, y, 3, 5, gold ? GOLD : '#4f86a8').r(x, y + 1, 5, 3, gold ? GOLD : '#4f86a8').r(x + 1, y + 1, 3, 3, '#ffe08a').p(x + 1, y + 1, '#fffbe0');
  else if (v === 2) m.r(x, y + 1, 5, 4, r).r(x + 1, y, 3, 1, r).r(x + 1, y + 1, 3, 3, '#ffd96a').p(x + 1, y + 1, '#fff5c0').r(x, y + 4, 5, 1, '#5aa03c').p(x, y + 4, '#ff7a9a').p(x + 2, y + 4, '#ffffff').p(x + 4, y + 4, '#ff7a9a');
  else if (v === 3) m.r(x, y - 1, 5, 7, gold ? GOLD : '#c4bcd4').r(x + 1, y, 3, 5, '#2f2a40').r(x + 2, y, 1, 5, '#ffb84a').p(x + 2, y + 1, '#fff0b0');
  else { m.r(x, y, 5, 5, r).r(x + 1, y + 1, 3, 3, '#ffd96a').p(x + 1, y + 1, '#fff5c0').r(x + 2, y + 1, 1, 3, '#c98a35'); if (v === 0) m.r(x - 1, y, 1, 5, '#5f8f3c').r(x + 5, y, 1, 5, '#3f6a2c'); }
}
/** Haube auf einem Turm mit halber Breite r, Unterkante y. Liefert die Spitze */
export function haube(m: Maler, mx: number, y: number, r: number, f: string, winter: boolean, v: number, gold = false): number {
  const spitze = (t: number): void => { m.r(mx - 1, t - 2, 2, 3, gold ? GOLD : '#e8dcc0').p(mx - 1, t - 2, GLANZ); };
  if (v === 1) { m.r(mx - r + 1, y - 5, r * 2 - 2, 5, '#ffe890').r(mx - r, y - 1, r * 2, 1, '#ffffff'); for (let i = 1; i < r * 2 - 1; i += 3) m.r(mx - r + i, y - 5, 1, 5, '#4f7f9f'); const h = r + 1; for (let j = 0; j < h; j++) { const b = Math.round(r * Math.sqrt(1 - (1 - (j + 1) / h) ** 2)) + (j === h - 1 ? 1 : 0); for (let i = -b; i < b; i++) m.p(mx + i, y - 5 - h + j, winter && j < h - 2 ? (i < b * 0.3 ? '#ffffff' : '#cbdcec') : ton(f, i < -b * 0.2 ? 1.35 : i < b * 0.4 ? 1 : 0.72)); } spitze(y - 5 - h); return y - 7 - h; }
  if (v === 3) { m.r(mx - r - 1, y - 3, r * 2 + 2, 3, '#8a849c').r(mx - r - 1, y - 1, r * 2 + 2, 1, '#443e56'); for (let i = -r - 1; i < r; i += 4) m.r(mx + i, y - 6, 3, 4, '#a49eb6').r(mx + i, y - 6, 3, 1, winter ? '#ffffff' : '#e4def0'); const h = Math.round(r * 1.7), b = Math.max(2, Math.round(r * 0.45)); for (let j = 0; j < h; j++) { const w = j < b ? j + 1 : b; m.r(mx - w, y - 4 - h + j, w, 1, gold ? '#fff2a8' : '#e8ccff').r(mx, y - 4 - h + j, w, 1, gold ? '#ffc62e' : j % 3 ? '#a868f0' : '#c48aff'); } return y - 4 - h; }
  const h = Math.round(r * (v === 0 ? 2.5 : v === 2 ? 1.7 : 1.6)); for (let j = 0; j < h; j++) { const t = (j + 1) / h, b = Math.max(1, Math.round((r + (v === 2 ? 2 : 1)) * (v === 2 ? t ** 1.5 : t))); for (let i = -b; i < b; i++) { if (v === 2 && j === h - 1 && zufall(i, r, 5) > 0.6) continue; const c = v === 2 ? ton(mische('#e8bc58', f, 0.12), (0.84 + zufall(i, (j / 4) | 0, r) * 0.3) * (i > b * 0.4 ? 0.8 : 1.1)) : j % 3 === 2 ? ton(f, 0.62) : ton(f, i < -b * 0.2 ? 1.25 : i < b * 0.45 ? 1 : 0.75); m.p(mx + i, y - h + j, winter && j < h - 3 ? (i < b * 0.3 ? '#ffffff' : '#cbdcec') : c); } }
  spitze(y - h); return y - h - 2;
}
/** Firstschmuck: Geweih, Wetterfisch, Ährenbund, Kristall oder ein Hahn */
export function schmuck(m: Maler, x: number, y: number, v: number, gold = false): void {
  const a = gold ? GOLD : undefined;
  if (v === 0) { const f = a ?? '#f0e0c0'; m.r(x - 1, y - 2, 2, 2, '#a5683a').r(x - 4, y - 5, 1, 3, f).r(x - 3, y - 3, 2, 1, f).p(x - 5, y - 6, f).p(x - 2, y - 5, f).r(x + 3, y - 5, 1, 3, f).r(x + 1, y - 3, 2, 1, f).p(x + 4, y - 6, f).p(x + 1, y - 5, f); }
  else if (v === 1) { const f = a ?? '#e8f4fa'; m.r(x, y - 3, 1, 3, '#38648c').r(x - 4, y - 6, 7, 2, f).r(x - 3, y - 7, 5, 1, f).r(x - 3, y - 4, 5, 1, a ? '#cf8a22' : '#8fc4dc').p(x + 3, y - 6, f).r(x + 4, y - 7, 1, 4, f).p(x + 5, y - 8, f).p(x + 5, y - 3, f).p(x - 3, y - 6, '#22344a').p(x - 1, y - 8, f); }
  else if (v === 2) { const f = a ?? '#ffdf70'; m.r(x - 1, y - 5, 2, 5, '#c98a2c').r(x - 3, y - 8, 2, 4, f).r(x + 1, y - 8, 2, 4, f).r(x - 1, y - 9, 2, 4, f).r(x - 2, y - 3, 4, 1, '#e8503a').p(x - 1, y - 8, '#c98a2c').p(x - 3, y - 6, '#c98a2c').p(x + 2, y - 6, '#c98a2c'); }
  else if (v === 3) m.r(x - 1, y - 7, 1, 7, a ? GLANZ : '#f0dcff').r(x, y - 7, 1, 7, a ?? '#a868f0').r(x - 3, y - 4, 1, 4, a ?? '#c48aff').r(x + 2, y - 5, 1, 5, a ?? '#7a44c0').p(x - 1, y - 8, '#ffffff');
  else { const f = a ?? '#d0d8e0'; m.r(x, y - 5, 1, 5, '#5b6076').r(x - 2, y - 7, 4, 2, f).p(x - 3, y - 8, f).p(x + 2, y - 8, '#e8503a'); }
}
/** Hut über dem Kopf (Reihen 0 bis 3) und Zeichen auf der Kleidung */
export function tracht(m: Maler, v: number, kleid: string, hut: string, frau: boolean, links: boolean): void {
  if (v === 0) { m.r(3, 2, 6, 1, ton(hut, 0.8)).r(4, 1, 4, 1, hut).r(5, 0, 2, 1, ton(hut, 1.3)).r(links ? 7 : 4, 0, 1, 2, '#ffffff').r(3, 7, 6, 1, '#5f8f3c').r(4, 8, 1, 3, '#7d4b2d').r(7, 8, 1, 3, '#7d4b2d'); }
  else if (v === 1) { m.r(3, 1, 6, 2, '#ffffff').r(2, 2, 8, 1, hut).p(links ? 4 : 7, 1, hut).r(3, 8, 6, 1, '#ffffff').r(3, 10, 6, 1, '#ffffff').r(5, 7, 2, 2, '#e8503a'); }
  else if (v === 2) { m.r(1, 2, 10, 1, '#f0c860').r(1, 3, 10, 1, '#b98634').r(3, 0, 6, 2, '#ffe08a').r(3, 1, 6, 1, hut).r(4, 7, 1, 4, '#a5683a').r(7, 7, 1, 4, '#a5683a').r(4, 9, 4, 1, '#a5683a'); }
  else if (v === 3) { m.r(3, 0, 6, 1, '#c4cede').r(2, 1, 8, 2, '#8a96ac').r(2, 2, 8, 1, hut).p(links ? 4 : 7, 1, '#ffe890').r(3, 10, 6, 1, GOLD); if (!frau) m.r(3, 5, 6, 2, '#b8703a').r(4, 7, 4, 2, '#96562c').p(links ? 4 : 5, 5, '#33222a').p(links ? 6 : 7, 5, '#33222a').p(links ? 5 : 6, 5, '#f4c79a'); else m.p(3, 8, '#c8a0ff'); }
  else void kleid;
}
const DACHFARBE = ['#c24a34', '#3a86c4', '#d8a23c', '#6a5298'];
/** Die Burg: 68 breit, Unterkante am Bildrand. stufe 0 ist ein Wehrhof, 5 eine Königsburg */
export function maleBurg(m: Maler, H: number, farbe: string, winter: boolean, bild: number, stufe: number): void {
  const v = volk(farbe), F = v < 0 ? '#c94a38' : DACHFARBE[v]!, G = H - 2, gold = stufe >= 5, st = v < 0 ? STEINW : WAENDE[v]!.stein;
  const fahne = (x: number, y: number, l = 10): void => { m.r(x, y, 1, l, '#7d4b2d').r(x + 1, y + 1 + bild, 9, 5, farbe).r(x + 1, y + 1 + bild, 9, 1, ton(farbe, 1.35)).r(x + 8, y + 3 + bild, 2, 1, ton(farbe, 0.7)).p(x, y - 1, GOLD); };
  const zinne = (x: number, y: number, b: number): void => { if (v === 0) { for (let i = 0; i < b; i += 4) m.r(x + i, y - 5, 3, 6, '#b87a45').r(x + i, y - 5, 1, 6, '#e0ac70').r(x + i + 1, y - 6, 1, 1, winter ? '#ffffff' : '#e0ac70'); return; } if (v === 2) { m.r(x - 1, y - 2, b + 2, 3, winter ? '#ffffff' : '#e8bc58').r(x - 1, y, b + 2, 1, '#a8752c'); return; } if (v === 1) { m.r(x, y - 2, b, 3, '#ffffff').r(x, y, b, 1, '#5a93bc'); for (let i = 1; i < b; i += 6) m.r(x + i, y - 4, 3, 3, '#ffffff').r(x + i, y - 4, 3, 1, '#8fc4dc'); return; } for (let i = 0; i < b; i += 5) m.r(x + i, y - 4, 3, 5, st.mittel).r(x + i, y - 4, 3, 1, winter ? '#ffffff' : st.hell); };
  const turm = (x: number, hoch: number, b: number): number => { const y = G - hoch; wand(m, x, y, b, hoch, v === 0 && stufe < 3 ? HOLZW : STEINW, v); if (v === 1) for (let j = 8; j < hoch - 4; j += 14) m.r(x, y + j, b, 4, farbe).r(x, y + j, 1, 4, ton(farbe, 1.35)).r(x + b - 2, y + j, 2, 4, ton(farbe, 0.7)); const s = haube(m, x + (b >> 1), y + 1, (b >> 1) + 1, F, winter, v, gold); if (v !== 1) m.r(x + (b >> 1) - 1, y + 5, 3, 5, '#33222a').r(x + (b >> 1) - 1, y + 5, 3, 2, '#ffd96a'); return s; };
  const w = [6, 14, 20, 24, 27, 30][stufe]!, kern = [21, 30, 40, 47, 55, 61][stufe]!, breit = [24, 28, 28, 28, 32, 34][stufe]!, vorn = [0, 21, 28, 31, 37, 42][stufe]!, hinten = [0, 0, 0, 45, 54, 60][stufe]!, X = 34 - (breit >> 1);
  if (stufe >= 5) { const s = turm(25, 84, 18); fahne(34, s - 9); for (const y of [26, 38]) fenster(m, 32, G - 84 + y - 12, v, true); }
  if (hinten) { turm(8, hinten, 13); turm(47, hinten, 13); }
  wand(m, X, G - kern, breit, kern, FACH, v); for (let y = G - kern + 5, k = 0; y < G - w - 7 && k < 2; y += 10, k++) for (let x = X + 4; x < X + breit - 6; x += 8) fenster(m, x, y, v, gold);
  if (stufe < 5) { dach(m, X - 3, G - kern - 17, breit + 6, 19, F, winter, 4, 21, v); schmuck(m, 34, G - kern - (v === 0 ? 24 : v === 2 ? 20 : v === 1 ? 18 : 17), v, stufe >= 4); if (stufe >= 1) fahne(X + breit - 2, G - kern - 22, 14); else fahne(X + breit + 5, G - 30, 28); }
  else dach(m, X - 3, G - kern - 13, breit + 6, 15, F, winter, 4, 21, v);
  if (!stufe) { tuer(m, 31, G - 11, v); fenster(m, X + 2, G - 12, v); fenster(m, X + breit - 7, G - 12, v); for (const [a, b] of [[4, 22], [42, 64]] as const) for (let x = a; x < b; x += 4) m.r(x, G - 9 + (x % 3), 3, 9 - (x % 3), '#a5683a').r(x, G - 9 + (x % 3), 1, 9 - (x % 3), '#d9a066').p(x + 1, G - 10 + (x % 3), winter ? '#ffffff' : '#d9a066'); m.r(4, G - 5, 19, 1, '#6f4229').r(42, G - 5, 22, 1, '#6f4229'); return; }
  wand(m, 6, G - w, 56, w, v === 0 && stufe < 3 ? HOLZW : STEINW, v); zinne(6, G - w, 56); turm(1, vorn, 14); turm(53, vorn, 14);
  const t = Math.min(13, w - 2), T = G - t, stein = v === 0 ? '#74452a' : st.dunkel; m.ball(34, T, 8, stufe > 1 ? 8 : 4, [stein, stein, ton(stein, 0.8)]).r(26, T, 16, t, stein).ball(34, T, 6, stufe > 1 ? 6 : 3, ['#4c2b20', '#4c2b20', '#3a2028']).r(28, T, 12, t, '#4c2b20').r(29, T + 1, 10, t - 1, v === 1 ? '#3f7fb8' : v === 3 ? '#5a4a5a' : '#8a5230').r(33, T - 3, 1, t + 3, '#4c2b20').r(29, T + 4, 10, 1, v === 3 ? '#a9b4c8' : '#4c2b20').p(31, T + 7, '#f2c14a').p(35, T + 7, '#f2c14a');
  if (stufe >= 2) for (const x of [18, 45]) { const y = G - w + 4; m.r(x, y, 6, 13, farbe).r(x, y, 1, 13, ton(farbe, 1.35)).r(x + 5, y, 1, 13, ton(farbe, 0.7)).p(x, y + 13, farbe).p(x + 5, y + 13, farbe); wappen(m, x + 1, y + 4, v); if (stufe >= 4) m.r(x, y, 6, 1, GOLD); }
  if (stufe >= 4) for (const x of [16, 51]) m.r(x, G - 8, 1, 8, '#4c2b20').r(x - 1, G - 11, 3, 3, bild ? '#ffb03a' : '#ff8a2e').p(x, G - 12, '#ffe88a');
  if (gold) m.r(6, G - w + 1, 56, 1, GOLD);
}
/** Kleines Zeichen, 4 × 5: Blatt, Welle, Ähre, Kristall, Punkt */
export function wappen(m: Maler, x: number, y: number, v: number): void {
  const z = [['  # ', ' ## ', '### ', '##  ', '#   '], ['#   ', '## #', ' ###', '#   ', '### '], [' ## ', '# # ', ' ## ', '# # ', ' #  '], [' #  ', '### ', '### ', '### ', ' #  ']][v] ?? ['    ', ' ## ', ' ## ', ' ## ', '    ']; z.forEach((q, j) => [...q].forEach((c, i) => { if (c === '#') m.p(x + i, y + j, '#fff2c8'); }));
}
