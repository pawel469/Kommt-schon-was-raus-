// Besondere Orte: je Insel höchstens drei flache Bilder im Boden, an denen man sie wiedererkennt. Reine Zierde, bebaubar wie jedes andere Feld, einmal in die Bodenkachel gemalt
import { mische } from './baustil.ts';
import type { Palette } from './bodenfund.ts';
import { HEIMAT, PROVINZEN, provinzBei } from './festland.ts';
import { B, BLUME, EICHE, GRAS, SAND, TANNE, rausch, zufall } from './karte.ts';
import type { Karte } from './karte.ts';

const F = 16, R = 24;
export interface Ort { /** Mitte in Feldern */ x: number; y: number; id: string }
/** Liegt auf dem Feld schon etwas Festes: Ruine, Hügel oder Inselstein? */
type Belegt = (x: number, y: number) => boolean;
const merk = new WeakMap<Karte, { k: string; l: Ort[]; da: Uint8Array }>();
/** Sucht freie Flecken von 3 × 3 Feldern: einen nahe der Burg, die anderen weiter draußen, auf dem Festland je Provinz einen */
function suche(k: Karte, saat: number, insel: string, fest: boolean, belegt: Belegt): { k: string; l: Ort[]; da: Uint8Array } {
  const s = saat + insel + fest, alt = merk.get(k); if (alt?.k === s) return alt; const kand: { x: number; y: number; m: number; w: number }[] = [];
  for (let y = 3; y < B - 4; y++) for (let x = 3; x < B - 3; x++) { const m = Math.hypot(x - 44.5, y - 44.5), b = k.boden[y * B + x]!; if (m < 9 || (b !== GRAS && (b !== SAND || !['duenen', 'ring'].includes(insel)))) continue; let gut = true; for (let v = -1; v <= 2 && gut; v++) for (let u = -1; u <= 1; u++) { const q = (y + v) * B + x + u, n = k.natur[q]!; if (v < 2 ? k.boden[q] !== b || (n && n !== BLUME) || belegt(x + u, y + v) : n === EICHE || n === TANNE) { gut = false; break; } } if (gut) kand.push({ x, y, m, w: zufall(x, y, saat + 801) }); }
  kand.sort((a, b) => a.w - b.w); const l: Ort[] = [];
  if (fest) PROVINZEN.forEach((p, i) => { if (i === HEIMAT) return; const q = kand.find((c) => provinzBei(c.x, c.y) === i && Math.hypot((c.x % 30) - 15, (c.y % 30) - 15) > 9); if (q) l.push({ x: q.x, y: q.y, id: p.id }); });
  else for (const [von, bis] of [[9, 19], [19, 30], [28, 45]] as const) { const q = kand.find((c) => c.m >= von && c.m < bis && l.every((o) => Math.hypot(o.x - c.x, o.y - c.y) > 14)); if (q) l.push({ x: q.x, y: q.y, id: insel }); }
  const da = new Uint8Array(B * B); for (const o of l) for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) da[(o.y + v) * B + o.x + u] = 1; const e = { k: s, l, da }; merk.set(k, e); return e;
}
/** Felder unter einem besonderen Ort: Dort wächst keine Blume und liegt kein Fundstück */
export const ortfelder = (k: Karte, saat: number, insel: string, fest: boolean, belegt: Belegt): Uint8Array => suche(k, saat, insel, fest, belegt).da;

/** u, v: Abstand von der Mitte, v gestreckt, damit alles schräg von oben gesehen liegt; r Abstand, w Winkel 0 bis 1, z Würfel, t weiches Rauschen */
type Bild = (u: number, v: number, r: number, w: number, z: number, t: number, q: Palette) => string | null;
const zack = (w: number, n: number): number => Math.abs(((w * n) % 1) - 0.5) * 2; // 0 in der Mitte eines Strahls, 1 dazwischen
const BILD: Record<string, Bild> = {
  '': (_, v, r, w, z, t, q) => { const s = (w * 9) % 1; if (r < 4) return z > 0.85 ? '#c8b8a8' : z < 0.25 ? '#2f2a30' : '#5a5254'; if (r > 5 && r < 8.6 && s > 0.14 && s < 0.86) return r > 7.6 && v > 0 ? '#6c6a70' : v < -2 || r < 6 ? '#d0ccc4' : '#a4a09c'; return r < 13 + t * 9 && z > (r - 9) / 14 ? mische('#a98a58', q.P.gras[0]!, 0.25 + t * 0.3) : null; }, // alte Feuerstelle, ringsum festgetreten
  bluete: (_, __, r, w, z, t, q) => { const b = 7 + 13 * (1 - zack(w, 6)); if (r < 4) return z > 0.6 ? '#ffe89a' : '#f0c04c'; if (r > b) return r < b + 1.6 ? q.P.gras[2]! : null; return (z > 0.5 + t * 0.2 ? '#ffa8cc' : z > 0.25 ? '#ffd4e6' : r > b - 2 ? '#ee7fae' : q.P.gras[0]!); }, // ein Beet in Blütenform
  wald: (_, v, r, w, z, t) => { const b = 15 + (1 - zack(w + t * 0.05, 7)) * 5; if (r > b) return null; if (r > b - 2.6) return v < 0 ? '#6b4a30' : '#3f2a20'; if (r > 13) return t > 0.56 ? (z > 0.5 ? '#7fa848' : '#5c8a38') : '#7c5636'; const j = r + t * 3; return zack(w, 3) < 0.05 && r > 3 ? '#7c5636' : j % 3 < 1 ? '#a87c4c' : z > 0.93 ? '#dcb67c' : '#c89a62'; }, // die Scheibe eines uralten Baums
  moor: (_, v, r, w, z, t, q) => { const b = 15 + t * 7; if (r > b) return null; if (r > b - 2.4) return zack(w, 26) < 0.45 ? (z > 0.4 ? '#a0a860' : '#54683a') : '#5a4a34'; if (r < 3 + t * 3) return v < 0 ? q.Wa[5]! : q.Wa[4]!; const j = (r + t * 9) % 6; return z > 0.95 ? '#c8a0b8' : j < 1.2 ? '#6a7a40' : j < 3.6 ? '#94a04e' : '#a8b25c'; }, // Moospolster um eine kleine Pfütze
  duenen: (u, v, r, w, z, t, q) => { if (r > 21 || t > 0.68 || (t > 0.6 && z > 0.45)) return null; const f = r > 18.5 ? '#a8583c' : r > 16.5 ? '#e8d8b0' : r < 12 * (1.15 - zack(w, 8) * 0.55) ? (r < 4 ? '#c87038' : '#3f8a94') : '#dcc088'; return ((u + 64) | 0) % 3 === 0 || ((v + 64) | 0) % 3 === 0 ? mische(f, q.Sa[0]!, 0.35) : f; }, // Mosaikboden, halb verweht
  nord: (u, v, r, w, z, t, q) => { if (!q.winter) return BILD['']!(u, v, r, w, z, t, q);  const s = zack(w, 6), e = zack(w, 12); if (r > 21) return null; if (r < 20 && s * r < 1.5) return '#ffffff'; if (r > 9 && r < 17 && Math.abs(s * r * 0.5 - (r % 5)) < 0.8) return '#ffffff'; if (r > 19 - e * 2) return '#d8ecf8'; return z > 0.95 ? '#e8f6fd' : r < 12 ? '#a4cce4' : '#b8dcee'; }, // Eisblume
  ring: (_, __, r, w, z, ___, q) => { if (r > 21) return null; const s = (r / 5 - w + 9) % 1, i = ((w * 40) | 0) % 4; return s < 0.3 ? (zack(w, r > 12 ? 24 : 12) > 0.75 ? null : i === 1 ? '#f0a898' : i === 2 ? '#ffffff' : '#e8d0c0') : s < 0.42 ? mische(q.Sa[2]!, q.Sa[0]!, 0.5) : z > 0.97 ? '#ffffff' : null; }, // Muschelspirale
  stein: (_, v, r, w, __, ___, q) => { if (r > 21.5) return null; const n = (r / 5) | 0, a = r % 5, offen = Math.abs(((w + n * 0.37) % 1) - 0.5) < 0.06; if (r > 3 && a > 1.2 && a < 3.6 && !offen) { const s = (w * (n * 7 + 5)) % 1; return s < 0.18 ? q.P.tupf[1]! : a > 2.9 && v > 0 ? '#7c8290' : a < 2 ? '#dfe2e6' : '#b0b6c0'; } return r < 2.4 ? '#dfe2e6' : null; }, // Steinlabyrinth
  feuer: (_, v, r, w, z, t) => { const b = 15 + t * 7; if (r > b + 4) return null; if (r > b) return z > 0.6 ? '#7c686c' : null; if (r > b - 3) return v < 0 ? '#3a2c32' : '#8f7a7a'; if (r < 9 && zack(w + t * 0.15, 5) < 0.2 - r * 0.012) return r < 4 ? '#ffb43a' : '#e8702c'; return r < 8 ? '#33262c' : z > 0.8 ? '#4a3a40' : '#40323a'; }, // kleiner Krater
  grotte: (_, __, r, w, z) => { if (r > 21) return null; const s = zack(w, 8), f = 0.9 - r / 24; if (r < 3.5) return '#b8f4f4'; if (s < 0.42 - r * 0.016) return z < f ? '#5fc8d8' : '#3f86a8'; if (Math.abs(r - 12) < 1 || Math.abs(r - 19.5) < 0.9) return '#7a64c0'; return z > 0.95 ? '#9a8ae0' : null; }, // leuchtender Stern im Fels
  herz: (_, v, r, w, z, t, q) => { if (r > 21 || (t > 0.72 && r > 12)) return null; if (r > 19) return v < 0 ? '#e8d4a0' : '#a8803c'; const fuge = r > 6 && (Math.abs(r - 13) < 0.7 || zack(w, 12) < 0.06); if (fuge) return z > 0.5 ? q.P.gras[2]! : '#b08c50'; return r < 6 ? (r > 5 ? '#c08a2c' : '#ffd860') : zack(w, 12) * 14 < 15 - r + 3 ? '#f4c850' : '#ecdcb0'; }, // Sonnenplatz
};
/** Malt die Orte, soweit sie in die Kachel ragen. at sagt, welcher Boden an einem Weltpixel zu sehen ist */
export function* legeOrte(g: CanvasRenderingContext2D, k: Karte, ox: number, oy: number, saat: number, insel: string, fest: boolean, belegt: Belegt, palette: (x: number, y: number) => Palette, at: (x: number, y: number) => number, kachel: number): Generator<void, void> {
  for (const o of suche(k, saat, insel, fest, belegt).l) {
    const cx = o.x * F + 8, cy = o.y * F + 8, f = BILD[o.id] ?? BILD['']!, b = k.boden[o.y * B + o.x]!, x0 = Math.max(ox, cx - R), x1 = Math.min(ox + kachel, cx + R), y0 = Math.max(oy, cy - R + 2), y1 = Math.min(oy + kachel, cy + R - 2); if (x0 >= x1 || y0 >= y1) continue; const q = palette(o.x, o.y);
    for (let y = y0; y < y1; y++) { if (y % 8 === 0) yield; for (let x = x0; x < x1; x++) { if (at(x, y) !== b) continue; const u = x + 0.5 - cx, v = (y + 0.5 - cy) * 1.22; let c = f(u, v, Math.hypot(u, v), (Math.atan2(v, u) / 6.28319 + 1) % 1, zufall(x, y, 811), rausch(x / 6, y / 5, 812), q); if (!c) continue; if (q.winter && o.id !== 'nord') c = mische(c, '#e8f0f8', zufall(x, y, 813) < 0.35 ? 0.95 : 0.6); g.fillStyle = c; g.fillRect(x - ox, y - oy, 1, 1); } }
  }
}
