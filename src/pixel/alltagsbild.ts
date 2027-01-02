// Bilder der Leute, die durchs Dorf laufen: Kinder, Alte, Berufe mit Werkzeug, Schal im Winter, Kapuze bei Regen, Laterne bei Nacht. Jedes Bild entsteht einmal
import type { Alltag, Figur } from './alltag.ts';
import { tracht, volk } from './baustil.ts';
import { mitSchirm } from './alltag.ts';
import { Maler, kleinzeichen, leinwand, leutebild, ton } from './bilder.ts';
import { blase, tierbild } from './lebenbild.ts';
import { rueckeFrei } from './landschild.ts';
import type { Feld } from './landschild.ts';
import { hex } from './maler.ts';
import { opt } from './optionen.ts';
import { sage } from './sprache.ts';

type Bild = HTMLCanvasElement; type G = CanvasRenderingContext2D; const F = 16, B = 26, H = 26, X = 7, Y = 8; // das Bild von leutebild sitzt darin bei X, Y, der Fuß bei (13, 24)
const fach = new Map<string, Bild>(); const merke = (k: string, f: () => Bild): Bild => { let c = fach.get(k); if (!c) fach.set(k, (c = f())); return c; };
const HAUT = [['#f4c79a', '#d99e74'], ['#e8b48a', '#c48c62'], ['#c08458', '#9a6440'], ['#8f5f40', '#6e452e']], HOSE = [['#5a4636', '#a8764e'], ['#46525e', '#6f7f94'], ['#6a5038', '#8a6a9a']], HAAR = ['#7a4a28', '#c98a3c', '#3a2828', '#a5442c'], TUCH = ['#d8584a', '#ffd95c', '#8ac0e0', '#c8ee94', '#f4ead8'], GRAU = '#e4e0dc';
/** Tauscht Farben aus, damit nicht alle dieselbe Haut, Hose und Haarfarbe haben */
function faerbe(c: Bild, l: [string, string][]): Bild {
  const g = c.getContext('2d')!, d = g.getImageData(0, 0, c.width, c.height), m = new Map(l.map(([a, b]) => { const [r, q, s] = hex(a); return [(r << 16) | (q << 8) | s, hex(b)] as const; })); for (let i = 0; i < d.data.length; i += 4) { const f = d.data[i + 3] ? m.get((d.data[i]! << 16) | (d.data[i + 1]! << 8) | d.data[i + 2]!) : undefined; if (f) { d.data[i] = f[0]; d.data[i + 1] = f[1]; d.data[i + 2] = f[2]; } } g.putImageData(d, 0, 0); return c;
}
const kopie = (c: Bild, b = c.width, h = c.height, x = 0, y = 0): Bild => { const n = leinwand(b, h); n.getContext('2d')!.drawImage(c, x, y); return n; };
const linie = (m: Maler, a: number, b: number, x: number, y: number, f: string): void => { const n = Math.max(Math.abs(x - a), Math.abs(y - b)) || 1; for (let i = 0; i <= n; i++) m.p(Math.round(a + ((x - a) * i) / n), Math.round(b + ((y - b) * i) / n), f); };
const HOLZ = '#c98a4a', HELL = '#e6b878', EISEN = '#a9b6c8', BLANK = '#e8f0f8';
/** Getragenes: hinten liegt hinter dem Körper, vorn davor. Der Körper steht bei x 10 bis 15, die Schulter bei y 15 */
const SCHIRM = ['#fe01fe', '#fd01fd'], TRAGE: Record<string, (hinten: Maler, vorn: Maler) => void> = {
  axt: (h) => { linie(h, 17, 19, 7, 12, HELL); h.r(5, 9, 3, 5, EISEN).r(5, 9, 1, 5, BLANK); }, hacke: (h) => { linie(h, 17, 19, 7, 12, HELL); linie(h, 9, 8, 5, 12, EISEN); h.p(4, 14, EISEN).p(5, 13, EISEN).p(8, 9, BLANK); },
  schaufel: (h) => { linie(h, 17, 19, 8, 13, HELL); h.r(4, 9, 4, 4, EISEN).r(4, 9, 1, 4, BLANK); }, sense: (h) => { linie(h, 17, 21, 7, 10, HELL); linie(h, 7, 9, 2, 11, BLANK); linie(h, 6, 10, 2, 12, EISEN); }, angel: (h) => { linie(h, 17, 20, 5, 5, HELL); linie(h, 5, 6, 5, 10, '#dfe8f0'); },
  speer: (h, v) => { v.r(17, 6, 1, 18, HELL).r(17, 2, 1, 4, BLANK).p(16, 5, EISEN).p(18, 5, EISEN).r(16, 17, 2, 2, '#f4c79a'); void h; }, stab: (_, v) => { v.r(17, 9, 1, 15, HOLZ).p(18, 8, HOLZ).p(19, 9, HOLZ).p(19, 10, HOLZ).r(16, 17, 2, 2, '#f4c79a'); }, krueckstock: (_, v) => { v.r(18, 17, 1, 7, HOLZ).r(16, 17, 2, 1, HOLZ).r(16, 18, 1, 1, '#f4c79a'); },
  hammer: (_, v) => { v.r(17, 17, 1, 5, HELL).r(16, 15, 4, 2, '#8a96ac').p(16, 19, '#f4c79a'); }, bogen: (h) => { linie(h, 8, 10, 6, 13, HOLZ); linie(h, 6, 13, 6, 18, HOLZ); linie(h, 6, 18, 8, 21, HOLZ); }, korb: (_, v) => { v.r(16, 19, 6, 3, HOLZ).r(16, 19, 6, 1, HELL).p(17, 18, '#d8584a').p(19, 18, '#8ac050').p(20, 18, '#d8584a').p(16, 18, '#f4c79a'); }, eimer: (_, v) => { v.r(17, 20, 4, 3, HOLZ).r(17, 20, 4, 1, '#8ad8ec').p(17, 19, '#8a96ac').p(20, 19, '#8a96ac').p(18, 18, '#8a96ac').p(16, 18, '#f4c79a'); },
  schirm: (_, v) => { v.r(17, 7, 1, 11, HOLZ).r(16, 17, 2, 2, '#f4c79a').r(11, 1, 7, 1, SCHIRM[0]!).r(9, 2, 11, 1, SCHIRM[0]!).r(8, 3, 13, 2, SCHIRM[0]!).r(7, 5, 15, 1, SCHIRM[0]!).r(7, 6, 2, 1, SCHIRM[1]!).r(11, 6, 3, 1, SCHIRM[1]!).r(16, 6, 2, 1, SCHIRM[1]!).r(20, 6, 2, 1, SCHIRM[1]!).r(11, 2, 1, 4, SCHIRM[1]!).r(17, 2, 1, 4, SCHIRM[1]!).p(14, 0, HOLZ); },
  laterne: (_, v) => { v.p(16, 17, '#f4c79a').r(17, 17, 2, 1, HOLZ).r(17, 18, 4, 5, '#5f3626').r(18, 19, 2, 3, '#ffe88a').p(18, 20, '#ffffff'); },
  reifen: (_, v) => { for (const [x, y] of [[19, 17], [20, 17], [18, 18], [21, 18], [17, 19], [22, 19], [17, 20], [22, 20], [18, 21], [21, 21], [19, 22], [20, 22]] as const) v.p(x, y, HELL); }, schlitten: (h) => { h.r(1, 21, 6, 1, '#d8584a').r(1, 23, 7, 1, HOLZ).p(2, 22, HOLZ).p(6, 22, HOLZ); linie(h, 8, 21, 11, 19, '#e8dcc8'); },
};
/** Bei der Arbeit: Werkzeug oben, Werkzeug unten */
const SCHWUNG: Record<string, (m: Maler, oben: boolean) => void> = {
  angel: (m, o) => { linie(m, 16, 18, 23, 10, HELL); linie(m, 23, 11, 23, o ? 21 : 22, '#dfe8f0'); m.r(22, o ? 21 : 22, 2, 1, '#d8584a').r(15, 17, 2, 2, '#f4c79a'); },
};
const stiel = (m: Maler, oben: boolean, ding: string): void => { const kopf = (x: number, y: number): void => { if (ding === 'axt') m.r(x - 1, y - 2, 3, 4, EISEN).r(x + 1, y - 2, 1, 4, BLANK); else if (ding === 'hammer') m.r(x - 2, y - 1, 4, 3, '#8a96ac'); else if (ding === 'sense') { linie(m, x, y, x - 6, y + 1, BLANK); linie(m, x - 1, y + 1, x - 5, y + 2, EISEN); } else if (ding === 'schaufel') m.r(x - 1, y, 3, 4, EISEN).r(x - 1, y, 1, 4, BLANK); else { linie(m, x - 2, y - 2, x + 1, y + 1, EISEN); m.p(x + 2, y + 2, BLANK).p(x - 3, y - 2, BLANK); } }; if (oben) { linie(m, 15, 15, 19, 7, HELL); kopf(19, 7); m.r(15, 14, 2, 2, '#f4c79a'); } else { linie(m, 15, 17, 21, 19, HELL); kopf(21, 19); m.r(15, 16, 2, 2, '#f4c79a'); } };
export type Pose = 0 | 1 | 2 | 3 | 4; // steht, zwei Schritte, holt aus, schlägt zu
export interface Kleidung { kleid: string; hut: string; art: Figur['art']; frau: boolean; form: number; haut: number; hose: number; haar: number; tuch: number }
export const kleidung = (f: Figur, farbe: string): Kleidung => ({ kleid: farbe, hut: f.hut, art: f.art, frau: f.art === 'frau' || (f.art !== 'mann' && f.n % 2 === 0), form: f.form, haut: [0, 0, 1, 0, 2, 1, 3][f.n % 7]!, hose: (f.n >> 2) % 3, haar: (f.n >> 3) % 4, tuch: (f.n >> 1) % 5 });
const name = (k: Kleidung): string => k.kleid + k.hut + k.art + k.frau + k.form + k.haut + k.hose + k.haar + k.tuch;
/** Ohne die Farbe des Volkes in genau dieser Schreibweise malt leutebild keine Tracht, also auch keinen Hut */
const ohneTracht = (f: string): string => f.toUpperCase();
function leib(k: Kleidung, pose: Pose, traegt: boolean, hutlos: boolean): Bild {
  const alt = k.art === 'alt', haar = alt ? GRAU : HAAR[k.haar]!, schritt = pose > 2 ? 0 : pose, kind = k.art === 'kind', kahl = kind || hutlos || alt, c = kopie(leutebild(kahl ? ohneTracht(kind ? ton(k.kleid, [1.25, 1.5, 0.8][k.hose]!) : k.kleid) : k.kleid, kahl ? haar : k.hut, k.frau, schritt, false, traegt, k.form));
  faerbe(c, [['#f4c79a', HAUT[k.haut]![0]!], ['#d99e74', HAUT[k.haut]![1]!], ['#5a4636', HOSE[k.hose]![0]!], ['#a8764e', HOSE[k.hose]![1]!], ['#a5602c', haar], ['#7a4a28', haar]]); const g = c.getContext('2d')!;
  if (alt && !k.frau) { g.fillStyle = GRAU; g.fillRect(4, 6, 5, 2); g.fillRect(5, 8, 3, 1); g.fillStyle = HAUT[k.haut]![0]!; g.fillRect(6, 6, 1, 1); } // Bart
  if (!kind) return c; const q = leinwand(12, 17), h = q.getContext('2d')!; h.drawImage(c, 0, 0, 12, 9, 0, 3, 12, 9); h.drawImage(c, 0, 12, 12, 5, 0, 12, 12, 5); return q; // Kinder sind um den Bauch kürzer
}
/** Ein Mensch, 26 mal 26, schaut nach rechts oder gespiegelt nach links */
export const mensch = (k: Kleidung, pose: Pose, links: boolean, ding: string, traegt: boolean, winter: boolean, regen: boolean, hutlos: boolean): Bild => merke(name(k) + pose + links + ding + traegt + winter + regen + hutlos, () => {
  const c = leinwand(B, H), g = c.getContext('2d')!, h = new Maler(B, H), v = new Maler(B, H), kind = k.art === 'kind', alt = k.art === 'alt', wippt = pose === 2 ? 1 : 0;
  if (pose > 2) { if (SCHWUNG[ding]) SCHWUNG[ding]!(v, pose === 3); else stiel(v, pose === 3, ding); } else TRAGE[ding]?.(h, v); for (const m of [h, v]) { faerbe(m.c, [['#f4c79a', HAUT[k.haut]![0]!], [SCHIRM[0]!, TUCH[k.tuch]!], [SCHIRM[1]!, ton(TUCH[k.tuch]!, 0.78)]]); m.rand(); }
  g.drawImage(h.c, 0, ding === 'schlitten' ? 0 : -wippt); const l = leib(k, pose, traegt, hutlos); if (alt) { g.drawImage(l, 0, 11, 12, 6, X, Y + 11, 12, 6); g.drawImage(l, 0, 0, 12, 11, X + 1, Y + 1, 12, 11); } else g.drawImage(l, X, Y); // Alte gehen ein wenig gebeugt
  const o = kind ? 3 : alt ? 1 : 0, x = X + (alt ? 1 : 0); if (winter) { const t = TUCH[k.tuch]!; g.fillStyle = t; g.fillRect(x + 3, Y + 7 + o, 6, 1); g.fillRect(x + 3, Y + 8 + o, 1, 3 - (kind ? 1 : 0)); g.fillStyle = ton(t, 0.75); g.fillRect(x + 7, Y + 7 + o, 2, 1); }
  if (regen) { const u = '#7a6a54', m = new Maler(B, H); g.clearRect(x, Y + o - 1, 12, 3); m.r(x + 3, Y + 1 + o, 6, 2, u).r(x + 3, Y + 1 + o, 6, 1, ton(u, 1.25)).r(x + 2, Y + 2 + o, 2, 5, u).r(x + 8, Y + 3 + o, 1, 1, ton(u, 0.7)).r(x + 3, Y + 7 + o, 6, kind ? 2 : 4, u).r(x + 3, Y + 7 + o, 1, kind ? 2 : 4, ton(u, 1.25)).rand(); g.drawImage(m.c, 0, 0); g.drawImage(l, 4, 4 + (kind ? 3 : 0), 5, 3, x + 4, Y + 4 + o, 5, 3); }
  g.drawImage(v.c, 0, ding === 'reifen' ? 0 : -wippt); if (!links) return c; const s = leinwand(B, H), q = s.getContext('2d')!; q.translate(B, 0); q.scale(-1, 1); q.drawImage(c, 0, 0); return s;
});
/** Der Hut allein, wenn ihn der Wind holt */
export const hutbild = (kleid: string, hut: string): Bild => merke('hut' + kleid + hut, () => { const m = new Maler(14, 6), v = volk(kleid); m.g.translate(1, 1); if (v < 0) m.r(3, 1, 6, 2, hut); else { m.g.beginPath(); m.g.rect(0, 0, 12, v === 2 ? 4 : 3); m.g.clip(); tracht(m, v, kleid, hut, true, false); } m.g.setTransform(1, 0, 0, 1, 0, 0); const n = new Maler(14, 6); n.g.drawImage(m.c, 0, 0); return n.rand().c; });

// ---------- Auf der Karte ----------
interface Gemerkt { k: number; b: Bild; art: Kleidung } const zuletzt = new WeakMap<Figur, Gemerkt>(); const nummern = new Map<string, number>(); const nummer = (d: string): number => { let n = nummern.get(d); if (n === undefined) nummern.set(d, (n = nummern.size)); return n; };
export function legeAlltag(g: G, leg: (y: number, f: () => void) => void, a: Alltag, farbe: string, winter: boolean, hoch: (f: Figur) => number, x0: number, y0: number, lb: number, lh: number): void {
  const t = a.t; for (const f of a.sichtbar) {
    if (f.x < x0 - 16 || f.x > x0 + lb + 16 || f.y < y0 - 5 || f.y > y0 + lh + 24) continue; const geht = f.ort === 'weg' && f.redet <= 0, schafft = f.ort === 'dort' && f.wohin === 'arbeit' && !!f.ding && !['korb', 'eimer', 'bogen', 'speer', 'stab'].includes(f.ding), pose: Pose = geht ? ((1 + (Math.floor(f.ph) % 2)) as Pose) : schafft ? ((t * 0.75 + f.ph) % 1 < 0.5 ? 3 : 4) : 0, traegt = !!f.was && geht, unter = f.regen && !schafft && !traegt && !f.eil && mitSchirm(f), ding = unter ? 'schirm' : f.laterne && !schafft ? 'laterne' : f.ding === 'reifen' && !geht ? '' : f.ding;
    let m = zuletzt.get(f); if (!m || m.art.kleid !== farbe) zuletzt.set(f, (m = { k: -1, b: null!, art: kleidung(f, farbe) })); const k = pose + (f.links ? 8 : 0) + (traegt ? 16 : 0) + (winter ? 32 : 0) + (f.regen && !unter ? 64 : 0) + (f.hutlos ? 128 : 0) + nummer(ding) * 256; if (m.k !== k) { m.k = k; m.b = mensch(m.art, pose, f.links, ding, traegt, winter, f.regen && !unter, f.hutlos); }
    const b = m.b, x = Math.round(f.x), y = Math.round(f.y), oben = y - 24 - hoch(f) - (geht && f.ding === 'reifen' && !opt.ruhig ? Math.floor(f.ph) % 2 : 0); leg(f.y / F, () => { if (f.da < 1) g.globalAlpha = f.da; g.fillStyle = '#1a203044'; g.fillRect(x - 3, y - 2, 7, 3); g.fillRect(x - 4, y - 1, 9, 1); g.drawImage(b, x - 13, oben); if (traegt) g.drawImage(kleinzeichen(f.was!), x - 5, oben - 1); if (f.da < 1) g.globalAlpha = 1; });
    const h = f.hund; if (h) { const X2 = Math.round(h.x), Y2 = Math.round(h.y); leg(h.y / F, () => { const b = tierbild(2, h.farbe, h.sitzt ? (opt.ruhig || Math.floor(t * 5) % 2 ? 0 : 3) : Math.floor(h.ph) % 2, h.links); g.globalAlpha = f.da; g.fillStyle = '#1a203040'; g.fillRect(X2 - 6, Y2 - 1, 13, 2); g.drawImage(b, X2 - (b.width >> 1), Y2 - b.height + 2); g.globalAlpha = 1; }); }
  }
  const h = a.hut; if (h) { const flug = Math.min(1, h.t / 1.5), X2 = Math.round(h.x), Y2 = Math.round(h.y), auf = Math.round(Math.sin(flug * Math.PI) * 12 + (1 - flug) * 13); leg(h.y / F, () => { g.fillStyle = '#1a203040'; g.fillRect(X2 - 3, Y2 - 1, 7, 1); g.drawImage(hutbild(farbe, h.f.hut), X2 - 7, Y2 - 5 - auf + (flug < 1 ? Math.floor(h.t * 9) % 2 : 0)); }); }
  const b = a.blase; if (b && b.f.da > 0.6 && a.spruch?.o !== b.f) { const f = b.f; leg(f.y / F, () => g.drawImage(blase(b.was), Math.round(f.x) - 5, Math.round(f.y) - (f.art === 'kind' ? 33 : 36))); }
}
/** Name und Satz über dem Kopf, in voller Auflösung auf der Schriftebene. Rückt am Rand nach innen */
const DAUER = 4.2; const zeilen = new Map<string, string[]>();
export function maleSpruch(g: G, a: Alltag, schirm: (x: number, y: number) => { x: number; y: number }, gr: number, zoom: number, breite: number, hoehe = Infinity, sperren: Feld[] = []): boolean {
  const q = a.spruch; if (!q) return false; const t = a.t - q.ab; if (t > DAUER) { a.spruch = null; return false; } const e = Math.max(2, Math.round(gr / 10)), s = Math.round(gr * 0.95), max = Math.min(gr * 13, breite - gr * 2); g.font = `${s}px Pixel, monospace`;
  const text = sage(q.satz), k = text + max; let l = zeilen.get(k); if (!l) { l = []; let z = ''; for (const w of text.split(' ')) { if (z && g.measureText(z + ' ' + w).width > max) { l.push(z); z = w; } else z = z ? z + ' ' + w : w; } l.push(z); zeilen.clear(); zeilen.set(k, l); }
  const n = sage(q.name), b = Math.ceil(Math.max(g.measureText(n).width, ...l.map((z) => g.measureText(z).width)) / e) * e + e * 8, zh = Math.round(s * 1.1), h = Math.ceil((zh * (l.length + 1) + e * 3) / e) * e, m = schirm(q.o.x, q.o.y - 21), X1 = Math.round(Math.max(e * 2, Math.min(breite - b - e * 2, m.x - b / 2))), tief = m.y - h - e * 4 < e, Y1 = Math.round(tief ? m.y + 25 * zoom : m.y - h - e * 3), frei = hoehe < Infinity ? rueckeFrei(X1 + b / 2, Y1 + h / 2, b / 2 + e, h / 2 + e, { l: 0, o: 20 * (devicePixelRatio || 1), r: breite, u: hoehe }, sperren) : null, X2 = frei ? Math.round(frei[0] - b / 2) : X1, Y2 = frei ? Math.round(frei[1] - h / 2) : Y1, unten = tief || X2 !== X1 || Y2 !== Y1 /* liegt dort eine Tafel, rückt der Spruch ohne Zipfel daneben */, sp = Math.round(Math.max(X2 + e * 4, Math.min(X2 + b - e * 6, m.x - e)));
  g.globalAlpha = Math.min(1, t * 8, (DAUER - t) * 4); const kasten = (x: number, y: number, u: number, v: number, f: string): void => { g.fillStyle = f; g.fillRect(x + e, y, u - e * 2, v); g.fillRect(x, y + e, u, v - e * 2); }; kasten(X2 - e, Y2 - e, b + e * 2, h + e * 2, '#2a1b26'); if (!unten) { g.fillRect(sp - e, Y2 + h, e * 4, e * 2); g.fillRect(sp, Y2 + h + e * 2, e * 2, e); } kasten(X2, Y2, b, h, '#fffaf0'); if (!unten) g.fillRect(sp, Y2 + h - e, e * 2, e * 3);
  g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#a5602c'; g.fillText(n, X2 + e * 4, Y2 + e * 2 + zh / 2); g.fillStyle = '#33222a'; l.forEach((z, i) => g.fillText(z, X2 + e * 4, Y2 + e * 2 + zh * (i + 1.5))); g.globalAlpha = 1; return true;
}
