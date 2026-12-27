// Holzschilder auf der Karte: neues Land, Dörfer, Bewachtes und Hindernisse. Sie erscheinen nur auf Wunsch (Fahnenknopf, Taste L), sonst allein am Stück unter Maus oder Finger
import type { Ware } from './daten.ts';
import { Maler, ton, zeichen } from './bilder.ts';
import { ortsschild } from './eigenartbild.ts';
import { hindernis } from './huerden.ts';
import { opt } from './optionen.ts';
import { kurz } from './regeln.ts';
import type { Spiel } from './regeln.ts';
import { sage } from './sprache.ts';

export interface Feld { l: number; o: number; r: number; u: number }
type Art = 'land' | 'kann' | 'halt';
const bretter = new Map<string, HTMLCanvasElement>();
/** Ein Brett auf zwei Pfosten, b × h Punkte ohne Pfosten. nah: heller, mit Goldrand */
function brett(b: number, h: number, art: Art, nah: boolean, schnee: boolean): HTMLCanvasElement {
  const k = [b, h, art, nah, schnee].join(), da = bretter.get(k); if (da) return da; if (bretter.size > 240) bretter.clear();
  const f = art === 'halt' ? '#7d4438' : art === 'kann' ? '#8a6a34' : '#855638', m = new Maler(b + 2, h + 9), g = nah ? ton(f, 1.12) : f, t = 2; for (const x of [5, b - 7]) m.r(x, t + h - 2, 4, 8, '#2a1b26').r(x + 1, t + h - 2, 2, 7, '#7a4c36').r(x + 1, t + h - 2, 1, 7, '#a5703f').r(x - 1, t + h + 5, 6, 1, schnee ? '#ffffff' : '#3f7a34');
  m.r(1, t, b, h, '#2a1b26').r(0, t + 2, b + 2, h - 4, '#2a1b26').r(2, t + 1, b - 2, h - 2, g).r(1, t + 3, b, h - 6, g).r(2, t + 1, b - 2, 1, nah ? '#ffd048' : ton(g, 1.3)).r(2, t + h - 2, b - 2, 1, ton(g, 0.7));
  for (let y = t + 9; y < t + h - 4; y += 9) m.r(1, y, b, 1, ton(g, 0.74)).r(1, y + 1, b, 1, ton(g, 1.1)); for (let i = 0; i < (b * h) / 90; i++) m.r(4 + ((i * 37) % Math.max(1, b - 16)), t + 3 + ((i * 13) % Math.max(1, h - 6)), 4 + (i % 4), 1, ton(g, i & 1 ? 0.9 : 1.08));
  for (const x of [3, b - 3]) m.r(x, t + 3, 2, 2, '#d8dce4').p(x + 1, t + 4, '#6a7484'); if (schnee) for (let x = 2; x < b; x++) m.r(x, t - 1 - ((x >> 2) % 3 === 1 ? 1 : 0), 1, 2 + ((x >> 2) % 3 === 1 ? 1 : 0), '#ffffff').p(x, t + 1, (x >> 1) % 4 ? '#dce8f4' : '#ffffff'); bretter.set(k, m.c); return m.c;
}
/** Schiebt ein Schild (Mitte x, y, halbe Größe b, h) an Tafeln vorbei und hält es in den Grenzen. null: Es findet keinen Platz */
export function rueckeFrei(x: number, y: number, b: number, h: number, g: Feld, sperren: Feld[]): [number, number] | null {
  if (g.r - g.l < b * 2 || g.u - g.o < h * 2) return null; const kl = (v: number, a: number, c: number): number => Math.max(a, Math.min(c, v)), frei = (u: number, v: number): Feld | undefined => sperren.find((s) => u + b > s.l && u - b < s.r && v + h > s.o && v - h < s.u); x = kl(x, g.l + b, g.r - b); y = kl(y, g.o + h, g.u - h);
  const s = frei(x, y); if (!s) return [x, y]; let best: [number, number] | null = null, weit = Infinity; const stellen: [number, number][] = [];
  for (const q of sperren) stellen.push([q.r + b + 1, y], [q.l - b - 1, y], [x, q.u + h + 1], [x, q.o - h - 1], [q.r + b + 1, q.o - h - 1], [q.r + b + 1, q.u + h + 1], [q.l - b - 1, q.u + h + 1], [q.l - b - 1, q.o - h - 1]);
  for (const [u, v] of stellen) { if (u - b < g.l || u + b > g.r || v - h < g.o || v + h > g.u || frei(u, v)) continue; const d = Math.hypot(u - x, v - y); if (d < weit) { weit = d; best = [u, v]; } } return best;
}
interface Leinen { g: CanvasRenderingContext2D; d: number; text: (t: string, x: number, y: number, f: string, gr: number) => void }
/** Malt das Schild für Stück p. m: Wunschort, g: erlaubter Bereich, beides in Bildschirmpunkten */
export function landschild(s: Spiel, p: number, nah: boolean, m: { x: number; y: number }, g: Feld, sperren: Feld[], { g: c, d, text }: Leinen): void {
  const e = Math.max(1, Math.round(2 * d)), gr = Math.round((opt.gross ? 21 : 18) * d), zg = 16 * e, im = hindernis(s, p), zu = im && im.hat < im.braucht ? im : null, fund = s.karte.fund[p]!, preis = zu ? [] : (Object.entries(s.landPreis(p)) as [Ware, number][]), kann = !zu && preis.every(([w, n]) => s.z.w[w] >= n), wenig = s.z.land.length < 4;
  c.font = `${gr}px Pixel, monospace`; const breit = (t: string): number => c.measureText(t).width, name = nah || kann || wenig || fund > 1 ? (zu ? (nah || wenig ? zu.q.name : '') : fund === 3 ? 'Bewacht!' : fund === 2 ? 'Dorf' : ortsschild(s, p) ?? 'Neues Land') : '', l = nah || kann ? preis : [], spalten = l.length > 2 ? 2 : 1, zeilen = Math.ceil(l.length / spalten);
  const hilfe = zu ? `${sage(zu.q.wer)} ` : '', stand = zu ? `${zu.hat}/${zu.braucht}` : '', pfeil = zu ? 9 * e : 0, titel = sage(name), je = l.length ? Math.max(...l.map(([, n]) => breit(kurz(n)))) + zg + 4 * e : 0, zh = Math.round(gr * 1.15), ph = zg + e;
  const innen = Math.max(name ? breit(titel) : 0, zu ? breit(hilfe) + pfeil + breit(stand) : 0, je * spalten + (spalten - 1) * 5 * e, name || zu ? 0 : zg), hoch = (name ? zh : 0) + (zu ? zh : 0) + zeilen * ph + (!name && !zu ? zg : 0), b = Math.ceil(innen / e / 2) * 2 + 12, h = Math.ceil(hoch / e) + 7;
  const o = rueckeFrei(m.x, m.y, (b * e) / 2 + 2 * e, ((h + 9) * e) / 2, g, sperren); if (!o) return; const x = Math.round(o[0]), oben = Math.round(o[1] - ((h + 9) * e) / 2), bb = brett(b, h, zu || fund === 3 ? 'halt' : kann ? 'kann' : 'land', nah, s.winter());
  c.globalAlpha = 1; c.drawImage(bb, x - Math.round((bb.width * e) / 2), oben, bb.width * e, bb.height * e); let y = oben + 5.5 * e;
  if (!name && !zu) { c.drawImage(zeichen('land'), x - zg / 2, y, zg, zg); return; }
  if (name) { text(name, x - breit(titel) / 2, y + zh / 2, zu || fund === 3 ? '#ffb8a4' : kann ? '#d8ff9a' : '#ffefc4', gr); y += zh; }
  if (zu) { const a = x - (breit(hilfe) + pfeil + breit(stand)) / 2, u = a + breit(hilfe); text(zu.q.wer, a, y + zh / 2, '#ffefc4', gr); for (const [f, r] of [['#2a1b26', 1], ['#ffd048', 0]] as const) { c.fillStyle = f; const yy = Math.round(y + zh / 2 - 4 * e); for (let i = 0; i < 4; i++) c.fillRect(Math.round(u) + (3 - i - r) * e, yy + (i - r) * e, (1 + i * 2 + 2 * r) * e, (1 + 2 * r) * e); c.fillRect(Math.round(u) + (2 - r) * e, yy + 4 * e, (3 + 2 * r) * e, (3 + r) * e); } text(stand, u + pfeil, y + zh / 2, '#ffe07a', gr); }
  l.forEach(([w, n], i) => { const sp = i % spalten, a = x - (je * spalten + (spalten - 1) * 5 * e) / 2 + sp * (je + 5 * e), v = y + Math.floor(i / spalten) * ph; c.drawImage(zeichen(w), Math.round(a), Math.round(v), zg, zg); text(kurz(n), a + zg + 3 * e, v + ph / 2, s.z.w[w] >= n ? '#d8ff9a' : '#ffb8a4', gr); });
}
