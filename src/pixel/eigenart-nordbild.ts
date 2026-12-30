// Bilder und Worte zu eigenart-nord.ts: heiße Quellen im Schnee und der getaute Boden ringsum
import { Maler, leinwand } from './bilder.ts';
import { DEF } from './daten.ts';
import type { Typ } from './daten.ts';
import { QUELL_NAH, WARM_WEIT, imWarmen, oeffnet, quellen, taut } from './eigenart-nord.ts';
import { B, GRAS, REIHE, SAND, STK, stueckVon, zufall } from './karte.ts';
import type { Spiel } from './regeln.ts';

const F = 16, CP = STK * F, becken = new Map<boolean, HTMLCanvasElement>(), getaut = new WeakMap<HTMLCanvasElement, { stand: string; c: HTMLCanvasElement | null }>();
/** Ein Becken aus runden Steinen, zwei mal zwei Felder groß. Solange kein Badehaus daran steht, liegt Schnee auf den Steinen */
function beckenbild(offen: boolean): HTMLCanvasElement {
  let c = becken.get(offen); if (c) return c; const m = new Maler(36, 34);
  m.ball(18, 18, 15, 12, offen ? ['#8ff0e6', '#4fcfd0', '#2f9fb4'] : ['#a8e4ec', '#6cc0d4', '#4a94b4'], 0.25, 4); for (const [x, y, b] of [[11, 14, 7], [19, 19, 9], [13, 23, 5], [21, 12, 4]] as const) m.r(x, y, b, 1, '#d8fffa');
  for (let i = 0; i < 15; i++) { const w = i / 15 * Math.PI * 2, x = 18 + Math.cos(w) * 14.5, y = 17.5 + Math.sin(w) * 11.5, r = 2.6 + zufall(i, 3) * 1.1; m.ball(x, y, r, r * 0.85, ['#d4ccc4', '#a49ca4', '#6c6678'], 0.3, i); if (!offen && i % 3) m.r(x - r + 1, y - r + 0.5, r * 2 - 2, 2, '#ffffff'); }
  c = m.rand('#3c4458').c; becken.set(offen, c); return c;
}
/** Schnee wird Gras oder Sand, alles andere bleibt, wie es auf der Kachel steht. Der Rand taut fleckig */
function tauwetter(s: Spiel, p: number, q: number, grund: HTMLCanvasElement): HTMLCanvasElement | null {
  const mx = (p + 0.5) * STK, my = (q + 0.5) * STK, l = quellen(s).filter((o) => o.offen && Math.abs(o.x + 1 - mx) < STK / 2 + WARM_WEIT + 1 && Math.abs(o.y + 1 - my) < STK / 2 + WARM_WEIT + 1), stand = l.map((o) => o.x + ',' + o.y).join(), alt = getaut.get(grund); if (alt?.stand === stand) return alt.c;
  let c: HTMLCanvasElement | null = null; if (l.length) {
    c = leinwand(CP, CP); const g = c.getContext('2d')!, d = grund.getContext('2d')!.getImageData(0, 0, CP, CP), a = d.data, bo = s.karte.boden, ox = p * CP, oy = q * CP, boden = (x: number, y: number): number => { const u = Math.floor(x / F), v = Math.floor(y / F); return u < 0 || v < 0 || u >= B || v >= B ? 0 : bo[v * B + u]!; };
    for (let y = 0; y < CP; y++) for (let x = 0; x < CP; x++) {
      const i = (y * CP + x) * 4, X = ox + x, Y = oy + y; let r = 99; for (const o of l) r = Math.min(r, Math.hypot(X - (o.x + 1) * F, Y - (o.y + 1) * F) / F);
      const w = zufall(X >> 3, Y >> 2, 91) * 0.5 + zufall(X >> 1, Y >> 1, 92) * 0.45, tief = WARM_WEIT + 0.6 - r - w; if (tief < 0 || a[i]! < 185 || a[i + 2]! < a[i]!) { a[i + 3] = 0; continue; } // nur Schnee ist hell und bläulich
      let b = boden(X, Y); if (b !== GRAS && b !== SAND) { b = 0; for (const [u, v] of [[-9, 0], [9, 0], [0, -9], [0, 9]] as const) { const n = boden(X + u, Y + v); if (n === GRAS || n === SAND) b = n; } if (!b || a[i + 1]! > a[i]! + 14) { a[i + 3] = 0; continue; } } // Eis und Fels bleiben
      const hell = a[i]! > 238 ? 2 : a[i]! > 225 ? 1 : 0, f = tief < 0.12 ? [178, 196, 190] : b === SAND ? [[201, 178, 124], [226, 206, 148], [236, 218, 160]][hell]! : tief < 0.7 && zufall(X >> 1, Y >> 1, 93) < 0.55 ? [[124, 158, 92], [138, 170, 100], [150, 182, 110]][hell]! : [[98, 168, 66], [112, 182, 74], [126, 196, 84]][hell]!; a[i] = f[0]!; a[i + 1] = f[1]!; a[i + 2] = f[2]!;
    } g.putImageData(d, 0, 0);
    for (let n = 0; n < 50; n++) { const x = zufall(n, p, 94) * CP | 0, y = zufall(n, q, 95) * CP | 0, u = Math.floor((ox + x) / F), v = Math.floor((oy + y) / F); if (!taut(s, u, v) || bo[v * B + u] !== GRAS || s.hausAuf(u, v) || a[(y * CP + x) * 4 + 3] !== 255 || a[(y * CP + x) * 4 + 1]! < 165) continue; g.fillStyle = ['#ffffff', '#f8d048', '#f093b8'][n % 3]!; g.fillRect(x, y, 2, 2); g.fillStyle = '#4f9136'; g.fillRect(x, y + 2, 1, 2); }
  }
  getaut.set(grund, { stand, c }); return c;
}
/** Kommt gleich nach der Bodenkachel, unter Wege und Schatten */
export function legeTau(g: CanvasRenderingContext2D, s: Spiel, p: number, q: number, grund: HTMLCanvasElement): void { if (!quellen(s).length || p < 0 || q < 0 || p >= REIHE || q >= REIHE) return; const c = tauwetter(s, p, q, grund); if (c) g.drawImage(c, p * CP, q * CP); }
/** Becken und Dampf. matt macht fremdes Land blasser und lässt weg, was man noch nicht sieht */
export function legeQuellen(g: CanvasRenderingContext2D, leg: (y: number, f: () => void) => void, s: Spiel, t: number, ruhig: boolean, x0: number, y0: number, lb: number, lh: number, matt: (b: HTMLCanvasElement, p: number) => HTMLCanvasElement | null): void {
  quellen(s).forEach((o, i) => {
    const x = o.x * F, y = o.y * F; if (o.zu || x < x0 - 60 || y < y0 - 60 || x > x0 + lb + 60 || y > y0 + lh + 60) return; const b = matt(beckenbild(o.offen), stueckVon(o.x, o.y)); if (!b) return; g.drawImage(b, x - 2, y - 1);
    leg(o.y + 1, () => { const n = o.offen ? 6 : 3; for (let k = 0; k < n; k++) { const u = ruhig ? (k + 0.5) / n : (t * 0.22 + k / n + i * 0.37) % 1, r = 2 + Math.round(u * 2), X = Math.round(x + 7 + zufall(k, i, 96) * 18 + Math.sin(u * 5 + k) * 3), Y = Math.round(y + 17 - u * 26); g.globalAlpha = 0.5 * Math.sin(u * Math.PI); g.fillStyle = '#ffffff'; for (let v = -r; v < r; v++) { const w = Math.round(Math.sqrt(r * r - (v + 0.5) ** 2)); g.fillRect(X - w, Y + v, w * 2, 1); } } g.globalAlpha = 1; });
  });
}
/** Beim Bauen: Fürs Badehaus der enge Kreis, in dem es eine Quelle öffnet, und der weite, der dann taut. Für Betriebe, wo es schon warm ist */
export const nordkreise = (s: Spiel, t: Typ): [number, number, number, string][] => quellen(s).flatMap((o): [number, number, number, string][] => { const x = o.x + 1, y = o.y + 1; return o.zu ? [] : t === 'badehaus' ? (o.offen ? [] : [[x, y, QUELL_NAH, '#ffd048'], [x, y, WARM_WEIT, '#fff6d0']]) : DEF[t].raus && o.offen ? [[x, y, WARM_WEIT, '#fff6d0']] : []; });
export const nordwort = (s: Spiel, t: Typ, x: number, y: number): string => (oeffnet(s, t, x, y) ? 'Öffnet die heiße Quelle' : DEF[t].raus && imWarmen(s, x, y) ? 'Warmer Boden' : '');
/** Wer eine Quelle antippt, erfährt, was sie kann */
export function quellspruch(s: Spiel, wx: number, wy: number): string | null {
  const o = quellen(s).find((q) => !q.zu && s.mein(q.x, q.y) && wx > q.x * F && wx < (q.x + 2) * F && wy > q.y * F && wy < (q.y + 2) * F); return !o ? null : o.offen ? 'Heiße Quelle: Ringsum heizt niemand, Betriebe schaffen das Doppelte und Höfe das Vierfache' : 'Heiße Quelle: Ein Badehaus gleich daneben taut den Boden ringsum';
}
export const nordschild = (s: Spiel, p: number): string | null => (quellen(s).some((o) => !o.zu && stueckVon(o.x, o.y) === p) ? 'Heiße Quelle' : null);
