// Gekaufter Schutz steht wirklich da: Brunnen, Deiche, Mauern, Vogelscheuchen, Feuerschalen und die Himmelsarmbrust. Auf jeder Insel wieder.
import { Maler, leinwand, schein, ton } from './bilder.ts';
import { B, FLACH, zufall } from './karte.ts';
import { Blende } from './blende.ts';
import { lichte, mattbild, mattding } from './dichte.ts';
import type { Haus, Spiel } from './regeln.ts';
import { drachenort, flamme } from './unheilbild.ts';

const F = 16; type G = CanvasRenderingContext2D; type Leg = (y: number, f: () => void) => void;
const da = new Map<string, HTMLCanvasElement>(), merke = (k: string, f: () => HTMLCanvasElement): HTMLCanvasElement => { let c = da.get(k); if (!c) { c = f(); da.set(k, c); } return c; };
export const BRUNNEN = [[43.5, 48.7], [49.2, 47.9]] as const, ARMBRUST = [42, 47.4] as const;

const brunnen = (n: number, winter: boolean): HTMLCanvasElement => merke('brunnen' + n + winter, () => {
  const m = new Maler(24, 30), s = n > 3 ? ['#e6e0d0', '#b8b0a4', '#8a8290'] : ['#c8c0b4', '#9a929a', '#6e6672']; m.ball(12, 23, 8, 4.5, s).ball(12, 21, 6, 2.6, ['#6cc8e8', '#3a94c8', '#2f78b4']).r(4, 23, 16, 1, s[2]!).r(8, 25, 1, 2, s[2]!).r(14, 25, 1, 2, s[2]!);
  if (n > 1) { m.r(4, 9, 2, 13, '#8a5230').r(18, 9, 2, 13, '#8a5230'); for (let j = 0; j < 7; j++) m.r(11 - j * 1.4, 3 + j, 2 + j * 2.8, 1, winter && j < 4 ? '#ffffff' : j % 3 === 2 ? '#3a5a8a' : j < 3 ? '#7aa8dc' : '#4f7fb8'); m.r(6, 12, 12, 1, '#c98a4a').r(11, 13, 1, 4, '#e6cb98').r(10, 16, 4, 3, '#a5703f'); }
  if (n > 4) m.r(11, 0, 2, 3, '#ffd048'); return m.rand().c;
});
/** Mauerstück, waagerecht ein Feld breit oder senkrecht ein Feld tief */
const mauer = (n: number, quer: boolean, winter: boolean): HTMLCanvasElement => merke('mauer' + n + quer + winter, () => {
  const h = n < 3 ? 8 : n < 4 ? 9 : 11, b = quer ? 16 : 6, l = quer ? 0 : 16, m = new Maler(b + 2, h + l + 3), oben = winter ? '#ffffff' : '';
  if (n < 3) { if (quer) for (let x = 0; x < 16; x += 4) m.r(x + 1, 3, 3, h - 1, '#a5703f').r(x + 1, 3, 1, h - 1, '#c98a4a').r(x + 2, 2, 1, 1, oben || '#c98a4a').r(x + 1, 3, 3, 1, oben || '#e0a860'); else for (let y = 0; y < 16; y += 4) m.r(2, y + 2, 4, 3 + (y > 11 ? h : 4), '#a5703f').r(2, y + 2, 1, 6, '#c98a4a').r(2, y + 2, 4, 1, oben || '#e0a860'); if (n > 1 && quer) m.r(1, 7, 16, 1, '#6a4028'); return m.rand().c; }
  const s = ['#d0c8bc', '#a8a0a4', '#7a7280']; if (quer) { m.r(0, 3, 18, h - 1, s[1]!).r(0, 3, 18, 2, oben || s[0]!); for (let y = 6; y < h + 2; y += 3) for (let x = (y % 2) * 3; x < 18; x += 6) m.r(x, y, 5, 1, s[0]!).r(x + 5, y - 1, 1, 3, s[2]!); if (n > 3) for (let x = 1; x < 18; x += 6) m.r(x, 1, 3, 3, oben || s[0]!); m.r(0, h + 1, 18, 1, s[2]!); }
  else { m.r(1, 2, 6, 16 + h - 2, s[1]!).r(1, 2, 6, 16, s[0]!).r(6, 2, 1, 16 + h - 2, s[2]!); if (n > 3) for (let y = 2; y < 16; y += 6) m.r(1, y, 6, 3, oben || '#efe9dc').r(1, y + 3, 6, 1, s[2]!); else if (winter) m.r(2, 2, 4, 15, '#ffffff'); }
  return quer ? m.c : m.rand().c;
});
const torturm = (n: number, farbe: string, winter: boolean): HTMLCanvasElement => merke('turm' + n + farbe + winter, () => { const m = new Maler(18, 40), s = ['#dcd4c8', '#b0a8a8', '#7a7280']; m.r(4, 14, 10, 23, s[1]!).r(4, 14, 2, 23, s[0]!).r(12, 14, 2, 23, s[2]!).r(8, 20, 2, 4, '#33222a').r(3, 12, 12, 3, s[0]!); for (const x of [3, 8, 13]) m.r(x, 9, 2, 3, winter ? '#ffffff' : s[0]!); for (let y = 27; y < 36; y += 4) m.r(6, y, 4, 1, s[0]!).r(10, y + 2, 3, 1, s[2]!); if (n > 4) m.r(9, 1, 1, 9, '#5f3626').r(10, 1, 5, 4, farbe).r(10, 1, 5, 1, ton(farbe, 1.35)); return m.rand().c; });
const deich = (n: number, quer: boolean, winter: boolean): HTMLCanvasElement => merke('deich' + n + quer + winter, () => {
  const m = new Maler(quer ? 18 : 9, quer ? 10 : 20), sack = winter ? ['#ffffff', '#dce4ec', '#a8b4c4'] : ['#f0d8a0', '#cfae74', '#94744c'], stein = winter ? ['#ffffff', '#c8d0da', '#8a94a4'] : ['#d8d4cc', '#a49ea4', '#716c78'];
  const f = n < 4 ? sack : stein; for (let i = 0; i < 16; i += 5) if (quer) m.ball(3.5 + i, 6, 2.8, 2.2, f); else m.ball(4, 4.5 + i, 2.6, 2.6, f); if (n > 2) for (let i = 2; i < 14; i += 5) if (quer) m.ball(4 + i, 3.6, 2.6, 2, f); else m.ball(4, 5 + i, 2, 2, f); if (n > 4) m.r(quer ? 8 : 3, 1, 2, quer ? 6 : 4, '#8a5230').r(quer ? 8 : 3, 1, 2, 1, '#ffd048'); return m.rand(n < 4 ? '#5f4630' : '#3a2f3e').c;
});
const ZUG = 8, deichzug = (n: number, quer: boolean, winter: boolean, l: number, matt: number): HTMLCanvasElement => merke('zug' + [n, quer, winter, l, matt].join(), () => { const b = mattbild(deich(n, quer, winter), matt), c = leinwand(b.width + (quer ? (l - 1) * F : 0), b.height + (quer ? 0 : (l - 1) * F)), g = c.getContext('2d')!; for (let i = 0; i < l; i++) g.drawImage(b, quer ? i * F : 0, quer ? 0 : i * F); return c; });
const scheuche = (n: number, winter: boolean, art: number): HTMLCanvasElement => merke('scheuche' + n + winter + art, () => { const m = new Maler(18, 24), f = ['#4a7ab8', '#b8483a', '#5f8a3a'][art]!; m.r(8, 6, 2, 16, '#8a5230').r(2, 10, 14, 1, '#8a5230').r(4, 9, 10, 3, f).r(6, 12, 6, 5, f).r(6, 12, 1, 5, ton(f, 1.3)).r(1, 9, 2, 3, '#ffd95c').r(15, 9, 2, 3, '#ffd95c').ball(9, 6, 3, 2.8, ['#fff0c0', '#f0d090', '#c9a060']).r(7, 5, 1, 1, '#2a1b26').r(10, 5, 1, 1, '#2a1b26').r(4, 3, 10, 1, winter ? '#fff' : '#c9962c').r(6, 1, 6, 2, winter ? '#fff' : '#e0b84a'); if (n > 3) m.r(2, 12, 1, 2, '#c8d0d8').r(15, 12, 1, 2, '#c8d0d8').r(1, 14, 3, 2, '#ffd048').r(14, 14, 3, 2, '#ffd048'); return m.rand().c; });
const silo = (n: number, winter: boolean): HTMLCanvasElement => merke('silo' + n + winter, () => { const m = new Maler(16, 30); m.r(3, 10, 10, 18, '#c98a4a').r(3, 10, 2, 18, '#e6b070').r(11, 10, 2, 18, '#8a5230').r(3, 15, 10, 1, '#6a4028').r(3, 21, 10, 1, '#6a4028').r(6, 23, 4, 5, '#5f3626'); for (let j = 0; j < 7; j++) m.r(8 - j * 0.9 - 1, 3 + j, 2 + j * 1.8, 1, winter ? '#fff' : j < 3 ? '#e0a860' : n > 4 ? '#c94a38' : '#a5703f'); return m.rand().c; });
const schale = (n: number): HTMLCanvasElement => merke('schale' + n, () => { const m = new Maler(16, 14), f = n > 3 ? ['#ffe08a', '#d8a030', '#8a5a1c'] : ['#8a90a0', '#5a6070', '#383a4a']; m.r(3, 3, 10, 2, f[0]!).r(4, 5, 8, 2, f[1]!).r(6, 7, 4, 1, f[2]!).r(7, 8, 2, 3, f[2]!).r(4, 11, 8, 1, f[1]!); return m.rand().c; });
const armbrust = (n: number, links: boolean, winter: boolean): HTMLCanvasElement => merke('armbrust' + n + links + winter, () => {
  const m = new Maler(38, 34), h = n > 1 ? ['#e0e8f0', '#a0acb8', '#647080'] : ['#e0a860', '#a5703f', '#6a4028'], w = (x: number): number => (links ? 37 - x : x); const p = (x: number, y: number, b: number, l: number, f: string): void => { m.r(links ? w(x + b - 1) : x, y, b, l, f); };
  p(10, 27, 18, 3, '#6a4028'); p(12, 24, 14, 3, '#a5703f'); p(17, 17, 4, 8, '#8a5230'); p(9, 28, 4, 4, '#4a3028'); p(25, 28, 4, 4, '#4a3028'); for (let i = 0; i < 22; i++) p(8 + i, 21 - i * 0.6, 2, 3, i % 7 ? '#c98a4a' : '#6a4028');
  for (let i = -9; i <= 9; i++) { const x = 27 - (i * i) / 14 + i * 0.4, y = 11 + i; p(x, y, 3, 1, h[i < -4 ? 0 : i < 5 ? 1 : 2]!); } for (let i = 0; i < 22; i++) p(11 + i, 18 - i * 0.6, 2, 1, '#fff6da'); p(32, 4, 3, 3, n > 2 ? '#ffd048' : '#d0d8e0'); if (n > 2) p(17, 22, 4, 2, '#ffd048'); if (winter) p(12, 23, 14, 1, '#ffffff'); return m.rand().c;
});

interface Plan { k: string; mauern: [number, number, boolean, number][]; tuerme: [number, number][]; deiche: [number, number, boolean][]; /** dieselben Deiche, was in einer Linie liegt, in einem Stück: Fürs große Dorf sind es sonst über 800 Bilder */ zuege: [number, number, boolean, number][] }
let plan: Plan = { k: '', mauern: [], tuerme: [], deiche: [], zuege: [] };
/** Wo Mauern und Deiche verlaufen, hängt nur vom Land ab und wird gemerkt */
export function baueplan(s: Spiel): Plan {
  const r = s.schutz('raub'), f = s.schutz('flut'), k = [s.z.saat, s.z.insel, s.z.land.length, r, f].join(); if (plan.k === k) return plan; const p: Plan = { k, mauern: [], tuerme: [], deiche: [], zuege: [] }, meins = new Set(s.z.land), bo = s.karte.boden, nass = (x: number, y: number): boolean => x < 0 || y < 0 || x >= B || y >= B || bo[y * B + x]! <= FLACH;
  for (const q of s.z.land) { const X = (q % 9) * 10, Y = ((q / 9) | 0) * 10;
    if (r) for (const [n, ax, ay, quer, ux, uy] of [[q - 9, X, Y, true, 0, -1], [q + 9, X, Y + 9, true, 0, 1], [X ? q - 1 : -1, X, Y, false, -1, 0], [X < 80 ? q + 1 : -1, X + 9, Y, false, 1, 0]] as const) { if (meins.has(n)) continue;
      for (let i = 0; i < 10; i++) { const x = ax + (quer ? i : 0), y = ay + (quer ? 0 : i); if (nass(x, y) || nass(x + ux, y + uy)) continue; if (i === 4 || i === 5) continue; if (r < 2 && i !== 0 && i !== 9 && i !== 3 && i !== 6) continue; p.mauern.push([(x + (ux > 0 ? 1 : 0)) * F, (y + (uy < 0 ? 0 : 1)) * F, quer, y]); if (r > 3 && quer && (i === 3 || i === 6)) p.tuerme.push([(x + (i === 3 ? 0.9 : 0.1)) * F, (y + (uy < 0 ? 0 : 1)) * F]); } }
    if (f) for (let i = 0; i < 100; i++) { const x = X + (i % 10), y = Y + ((i / 10) | 0); if (nass(x, y) || (f < 2 && (x + y) % 2)) continue; if (nass(x, y - 1)) p.deiche.push([x * F, y * F, true]); if (nass(x, y + 1)) p.deiche.push([x * F, (y + 1) * F, true]); if (nass(x - 1, y)) p.deiche.push([x * F, y * F, false]); if (nass(x + 1, y)) p.deiche.push([(x + 1) * F, y * F, false]); }
  }
  const da = new Set(p.deiche.map((q) => q.join())); for (const [x, y, quer] of p.deiche) { const u = quer ? F : 0, v = F - u, noch = (i: number): boolean => da.has([x + u * i, y + v * i, quer].join()); if (noch(-1)) continue; let n = 1; while (noch(n)) n++; for (let i = 0; i < n; i += ZUG) p.zuege.push([x + u * i, y + v * i, quer, Math.min(ZUG, n - i)]); }
  return (plan = p);
}
const HOEFE = new Set(['hof', 'schaeferei', 'backhaus']), KALT = new Set(['steinbruch', 'kohlemine', 'erzmine', 'schmelze', 'stahlwerk', 'saegewerk']);
/** Im großen Dorf brennt eine Schale für mehrere Häuser. Kommt die Eisnacht, stehen alle da */
const schalen = (s: Spiel, t: number): [number, number, number][] => { const n = s.schutz('eis'), l = n > 1 ? s.z.haeuser.filter((h) => KALT.has(h.typ)) : []; const tor: [number, number, number][] = []; if (s.z.schatz.auf.length < 5) tor.push([42.7 * F, 46.3 * F, 1]); if (s.z.mal < 2) tor.push([47.2 * F, 46.3 * F, 1]); /* hinter dem Wahrzeichen oder der fünften Trophäe schaute nur noch die Flamme hervor */ return n ? [...tor, ...(n > 1 ? sanft(s, 'eis', s.z.unheil?.id === 'eis' ? l : lichte(s, l, (h) => [h.x + 1, h.y + 1], 11), t) : []).map(([h, da]): [number, number, number] => [(h.x + 2) * F + 5, (h.y + 2) * F, da])] : []; };
/** Lichtet sich die Reihe, weil das Dorf wächst, blendet aus, was geht */
const blenden = new WeakMap<Spiel, Map<string, { ort: string; b: Blende<Haus> }>>();
function sanft(s: Spiel, art: string, l: readonly Haus[], t: number): [Haus, number][] { let m = blenden.get(s); if (!m) blenden.set(s, (m = new Map())); const ort = s.z.saat + s.z.insel; let q = m.get(art); if (q?.ort !== ort) m.set(art, (q = { ort, b: new Blende() })); q.b.stelle(l, (h) => h.id + '', t); return [...q.b.alle(t)]; }
/** Lichter für die Nacht */
export const schutzlichter = (s: Spiel, t: number): [number, number, number][] => schalen(s, t).map(([x, y, da]) => [x, y - 14, da]);

/** Flaches zuerst: Deiche liegen am Ufer auf dem Boden */
export function maleDeiche(g: G, s: Spiel, winter: boolean, x0: number, y0: number, b: number, h: number): void {
  const n = s.schutz('flut'), still = mattding(s); if (!n) return;
  if (still) { for (const [x, y, quer, l] of baueplan(s).zuege) if (x > x0 - 20 - (quer ? l * F : 0) && y > y0 - 20 - (quer ? 0 : l * F) && x < x0 + b + 4 && y < y0 + h + 20) g.drawImage(deichzug(n, quer, winter, l, still), quer ? x - 1 : x - 4, quer ? y - 6 : y - 1); return; }
  for (const [x, y, quer] of baueplan(s).deiche) { if (x < x0 - 20 || y < y0 - 20 || x > x0 + b + 4 || y > y0 + h + 20) continue; g.drawImage(deich(n, quer, winter), quer ? x - 1 : x - 4, quer ? y - 6 : y - 1); }
}
export function legeSchutz(g: G, leg: Leg, s: Spiel, t: number, winter: boolean, farbe: string, x0: number, y0: number, b: number, h: number): void {
  const sicht = (x: number, y: number): boolean => x > x0 - 30 && y > y0 - 10 && x < x0 + b + 30 && y < y0 + h + 45, wehrt = s.tobt() && s.haelt() ? s.z.unheil! : null, ziele = wehrt ? wehrt.ziele.map((id) => s.z.haeuser.find((q) => q.id === id)).filter((q): q is Haus => !!q) : [];
  const r = s.schutz('raub'); if (r) { const p = baueplan(s), still = mattding(s); for (const [x, y, quer, reihe] of p.mauern) if (sicht(x, y)) leg(quer ? (y - 1) / F : reihe, () => { const c = mattbild(mauer(r, quer, winter), still); g.drawImage(c, quer ? x - 1 : x - 4, y + 2 - c.height); }); for (const [x, y] of p.tuerme) if (sicht(x, y)) leg((y - 1) / F, () => g.drawImage(torturm(r, farbe, winter), Math.round(x) - 9, y - 37)); }
  const w = s.schutz('brand'); if (w) BRUNNEN.forEach(([bx, by], i) => { if (i && w < 3) return; const x = Math.round(bx * F), y = Math.round(by * F); leg(by - 0.1, () => { g.fillStyle = '#1a203040'; g.fillRect(x - 10, y - 4, 21, 5); g.drawImage(brunnen(w, winter), x - 12, y - 29); });
    if (wehrt?.id === 'brand') ziele.forEach((q, n) => { if (n % (w < 3 ? 1 : 2) !== (w < 3 ? 0 : i)) return; leg(99, () => { for (let k = 0; k < 12; k++) { const a = (t * 0.9 + k / 12 + n * 0.13) % 1, zx = (q.x + 1) * F, zy = (q.y + 1) * F; g.fillStyle = k % 3 ? '#58b4e0' : '#e8fbff'; g.fillRect(Math.round(x + (zx - x) * a), Math.round(y - 12 + (zy - y + 12) * a - Math.sin(a * 3.14) * 42), 2, 2); } }); }); });
  const v = s.schutz('plage'); if (v) { const l = s.z.haeuser.filter((q) => HOEFE.has(q.typ)), wo = (q: Haus): [number, number] => [q.x + 1, q.y + 1], da = wehrt?.id === 'plage' ? l : lichte(s, l, wo, 8); for (const [q, hell] of sanft(s, 'plage', da, t)) { const x = q.x * F - 7, y = (q.y + 2) * F + 2; if (!sicht(x, y)) continue; const wild = wehrt?.id === 'plage' ? Math.round(Math.sin(t * 18 + q.id) * 2) : Math.round(Math.sin(t * 1.4 + q.id) * 0.8), m = mattding(s); leg(q.y + 1, () => { g.globalAlpha = hell; g.drawImage(mattbild(scheuche(v, winter, q.id % 3), m), x - 9 + wild, y - 23); if (v > 2) g.drawImage(mattbild(silo(v, winter), m), x + 41, y - 30); g.globalAlpha = 1; }); } }
  const e = s.schutz('eis'); for (const [x, y, hell] of schalen(s, t)) if (sicht(x, y)) leg((y - 1) / F, () => { g.globalAlpha = 0.3 * hell; g.drawImage(schein(16, '#ff9a3c'), Math.round(x) - 16, Math.round(y) - 28); g.globalAlpha = hell; g.drawImage(schale(e), Math.round(x) - 8, Math.round(y) - 12); if (hell > 0.5) flamme(g, Math.round(x), Math.round(y) - 8, 7 + e * 1.4 + (wehrt?.id === 'eis' ? 7 : 0), t + x); g.globalAlpha = 1; });
  const a = s.schutz('drache'); if (a) { const x = Math.round(ARMBRUST[0] * F), y = Math.round(ARMBRUST[1] * F), u = s.z.unheil?.id === 'drache' ? drachenort(s, t) : null, links = !u || u.x < x; leg(ARMBRUST[1] - 0.1, () => { g.fillStyle = '#1a203040'; g.fillRect(x - 13, y - 3, 27, 5); g.drawImage(armbrust(a, links, winter), x - 19, y - 32); });
    if (u && wehrt) leg(99, () => { for (let k = 0; k < a; k++) { const q = (t * 1.5 + k / a) % 1, sx = x + (u.x - x) * q, sy = y - 26 + (u.y - y + 26) * q, l = Math.hypot(u.x - x, u.y - y + 26) || 1, dx = (u.x - x) / l, dy = (u.y - y + 26) / l; for (let i = 0; i < 12; i++) { g.fillStyle = i > 9 ? '#ffffff' : i < 3 ? '#d8483a' : '#c98a4a'; g.fillRect(Math.round(sx + dx * i), Math.round(sy + dy * i), 2, 2); } if (q > 0.93) { g.fillStyle = '#fff2a8'; for (let i = 0; i < 9; i++) g.fillRect(Math.round(u.x + (zufall(i, k) - 0.5) * 26), Math.round(u.y + (zufall(i, k + 9) - 0.5) * 22), 2, 2); } } }); }
}
