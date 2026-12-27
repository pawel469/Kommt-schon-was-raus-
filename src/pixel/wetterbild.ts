// Was das Wetter auf der Karte hinterlässt: Die neue Jahreszeit breitet sich fleckig aus, nach dem Regen stehen Pfützen, an manchen Morgen liegt Nebel.
// Alles nur fürs Auge. Wo etwas liegt, folgt fest aus Ort und Saat, und alles hängt an der Welt, nicht am Bildschirm
import type { Zeit } from './bilder.ts';
import { leinwand } from './bilder.ts';
import { tagzeit } from './daten.ts';
import { B, FLACH, REIHE, SAND, STK, rausch, zufall } from './karte.ts';
import { opt } from './optionen.ts';
import type { Spiel } from './regeln.ts';

type G = CanvasRenderingContext2D; type Bild = HTMLCanvasElement; const F = 16, CP = STK * F, TROCKEN = ['duenen', 'feuer', 'grotte'];
const fach = new Map<string, Bild>(), merke = (k: string, f: () => Bild): Bild => { let c = fach.get(k); if (!c) fach.set(k, (c = f())); return c; };

// ---------- Übergang zwischen den Jahreszeiten ----------
const DAUER = 9, STUFEN = 30, BX = 2, BY = 2; // Sekunden, Schritte, Größe der Flicken
/** Wann die neue Jahreszeit hier ankommt, von 0 bis 1. Bäume und Häuser fragen an ihrem Fuß und wechseln mit dem Boden darunter */
export const ankunft = (x: number, y: number): number => Math.max(0, Math.min(1, (rausch(x / 58, y / 58, 641) - 0.5) * 1.1 + 0.5 + (((x >> 1) + (y >> 1)) % 2 ? 0.02 : -0.02) + (zufall(x >> 2, y >> 1, 642) - 0.5) * 0.07));
interface Rest { c: Bild; stufe: number; l: number[][] }
export class Wandel {
  vor: Zeit = 0; an = false; private seit = 0; private jetzt = -1; private reste = new Map<number, Rest>(); private neu = 0;
  /** Einmal je Bild. Nur der gewöhnliche Lauf des Jahres geht weich, nach dem Laden steht alles gleich richtig da */
  schritt(zeit: Zeit, dt: number, bereit: boolean): void {
    if (zeit !== this.jetzt) { const weich = this.jetzt >= 0 && zeit === (this.jetzt + 1) % 4; this.ende(); if (weich) { this.an = true; this.vor = this.jetzt as Zeit; } this.jetzt = zeit; }
    this.neu = 1; if (this.an && bereit && (this.seit += dt) >= DAUER) this.ende();
  }
  ende(): void { for (const r of this.reste.values()) r.c.width = r.c.height = 0; this.reste.clear(); this.an = false; this.seit = 0; }
  vergiss(): void { this.ende(); this.jetzt = -1; }
  /** Steht hier noch die alte Jahreszeit? */
  noch(x: number, y: number): boolean { return this.an && ankunft(x, y) * STUFEN >= Math.floor((this.seit / DAUER) * STUFEN); }
  /** Legt den alten Boden über den neuen und nimmt ihn Flicken für Flicken weg. Höchstens ein neues Stück je Bild */
  male(g: G, p: number, q: number, grund: Bild | undefined, auflage: Bild | null | undefined): void {
    if (!grund?.width) return; const k = (q + 50) * 200 + p, n = Math.floor((this.seit / DAUER) * STUFEN); let r = this.reste.get(k);
    if (!r) { if (this.neu-- <= 0) { if (n < 6) { g.drawImage(grund, p * CP, q * CP); if (auflage?.width) g.drawImage(auflage, p * CP, q * CP); } return; }
      const c = leinwand(CP, CP), h = c.getContext('2d')!, l: number[][] = Array.from({ length: STUFEN + 1 }, () => []); h.drawImage(grund, 0, 0); if (auflage?.width) h.drawImage(auflage, 0, 0);
      for (let y = 0; y < CP; y += BY) for (let x = 0; x < CP; x += BX) l[Math.floor(ankunft(p * CP + x, q * CP + y) * STUFEN)]!.push(x, y); this.reste.set(k, (r = { c, stufe: 0, l })); }
    if (r.stufe < n) { const h = r.c.getContext('2d')!; for (; r.stufe < n; r.stufe++) { const l = r.l[r.stufe]!; for (let i = 0; i < l.length; i += 2) h.clearRect(l[i]!, l[i + 1]!, BX, BY); l.length = 0; } }
    g.drawImage(r.c, p * CP, q * CP);
  }
}

// ---------- Pfützen ----------
/** art: drei Umrisse, gr: 1 bis 4, wächst mit dem Regen */
const pfuetze = (art: number, gr: number): Bild => merke('p' + art + gr, () => {
  const c = leinwand(30, 14), g = c.getContext('2d')!, d = g.createImageData(30, 14), k = 0.4 + gr * 0.15, drin = (x: number, y: number, m: number): boolean => { let a = 9; for (const [u, v, r, s] of [[[14, 7, 12, 4], [19, 9, 8, 3]], [[11, 6, 9, 4], [19, 8, 9, 4]], [[15, 7, 9, 5], [8, 9, 6, 2.5]]][art]!) a = Math.min(a, ((x - 15 - (u! - 15) * k) / (r! * k + m)) ** 2 + ((y - 7 - (v! - 7) * k) / (s! * k + m)) ** 2); return a < 1; };
  for (let y = 0; y < 14; y++) for (let x = 0; x < 30; x++) { let f: number[] | null = null; if (drin(x, y, 0)) f = !drin(x, y - 1, 0) ? [58, 82, 96, 215] : !drin(x, y + 1, 0) ? [186, 222, 234, 220] : (y * 3 + x + art * 5) % 17 < 4 && y % 3 === 1 ? [206, 234, 242, 225] : [112, 158, 184, 215]; else if (drin(x, y, 1.3)) f = [58, 50, 34, 70]; if (f) d.data.set(f, (y * 30 + x) * 4); }
  g.putImageData(d, 0, 0); return c;
});
interface Pfuetze { x: number; y: number; art: number; spaet: number }
export class Pfuetzen {
  /** Wie viel Wasser steht, 0 bis 1 */ stand = 0; private l: Pfuetze[] = []; private k: unknown[] = [];
  /** Auf den Wegen, wo die Erde festgetreten ist, und ein paar auf freier Wiese */
  private ordne(s: Spiel, netz: readonly (readonly number[])[]): void {
    this.l = []; const { boden, natur } = s.karte, sa = s.z.saat % 997, setze = (x: number, y: number, i: number): void => { const art = boden[Math.floor(y / F) * B + Math.floor(x / F)]; // nie über eine Bodenkante
      for (const dx of [-13, 0, 13]) { const a = Math.floor((x + dx) / F), b = Math.floor(y / F), k = b * B + a; if (a < 1 || b < 1 || a >= B - 1 || b >= B - 1 || boden[k]! < SAND || boden[k] !== art || (natur[k] && !s.leerBis(a, b)) || s.hausAuf(a, b) || s.inBurg(a, b)) return; }
      if (this.l.some((q) => Math.abs(q.x - x) < 46 && Math.abs(q.y - y) < 30)) return; this.l.push({ x: Math.round(x), y: Math.round(y), art: i % 3, spaet: zufall(i, 3, sa) });
    };
    netz.forEach(([a, b, u, v], i) => { if (this.l.length < 60 && zufall(i, 1, sa) < 0.3) setze((a! + u!) / 2 + (zufall(i, 2, sa) - 0.5) * 8, (b! + v!) / 2, i); });
    for (const p of s.z.land) for (let i = 0; i < 4; i++) if (this.l.length < 90) setze((p % REIHE) * CP + 16 + zufall(p, i, sa + 1) * 128, Math.floor(p / REIHE) * CP + 12 + zufall(p, i, sa + 2) * 136, p + i);
  }
  male(g: G, s: Spiel, netz: readonly (readonly number[])[], dt: number, t: number, nass: number, winter: boolean, x0: number, y0: number, lb: number, lh: number): void {
    if (!opt.wetter || winter) { this.stand = 0; return; } this.stand = Math.max(0, Math.min(1, this.stand + (nass > 0.4 ? dt / 28 : -dt / 75))); if (!this.stand) return;
    const k = [s, netz, s.z.haeuser.length, s.z.land.length]; if (k.some((q, i) => q !== this.k[i])) { this.k = k; this.ordne(s, netz); }
    for (const q of this.l) {
      if (q.x < x0 - 16 || q.x > x0 + lb + 16 || q.y < y0 - 8 || q.y > y0 + lh + 8) continue; const gr = Math.min(4, Math.ceil((this.stand * 1.6 - q.spaet * 0.6) * 4)); if (gr < 1) continue; g.drawImage(pfuetze(q.art, gr), q.x - 15, q.y - 7); if (opt.ruhig || gr < 3) continue;
      if (nass > 0.3) for (let i = 0; i < 2; i++) { const u = t * 1.6 + q.spaet * 9 + i * 0.5, n = Math.floor(u), r = Math.floor((u - n) * 4), x = q.x - 5 + Math.floor(zufall(n, i, q.x) * 10), y = q.y - 1 + Math.floor(zufall(n, i, q.y + 5) * 2); g.fillStyle = '#e4f6fc'; if (!r) g.fillRect(x, y, 1, 1); else { g.fillRect(x - r - 1, y, 1, 1); g.fillRect(x + r + 1, y, 1, 1); if (r < 3) { g.fillRect(x - r, y - 1, r * 2 + 1, 1); g.fillRect(x - r, y + 1, r * 2 + 1, 1); } } }
      else { const a = (t * 0.3 + q.spaet * 7) % 3; if (a < 0.5) { const x = q.x - 4 + Math.floor(q.spaet * 8), l = a > 0.12 && a < 0.38 ? 2 : 1; g.fillStyle = '#ffffff'; g.fillRect(x - l, q.y, l * 2 + 1, 1); } } // die Sonne blinkt darin
    }
  }
}

// ---------- Morgennebel ----------
const bank = (art: number): Bild => merke('n' + art, () => {
  const w = 132, h = 40, c = leinwand(w, h), g = c.getContext('2d')!, d = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = (x - w / 2) / (w / 2), v = (y - h * 0.55) / (h * 0.45), n = (1 - u * u - v * v) * 0.9 + (rausch(x / 17, y / 5, 71 + art) - 0.5) * 0.9 + ((x + y) % 2 ? 0.035 : -0.035), a = n > 0.72 ? 150 : n > 0.46 ? 108 : n > 0.24 ? 66 : n > 0.08 ? 30 : 0; if (a) d.data.set([238, 243, 246, a], (y * w + x) * 4); }
  g.putImageData(d, 0, 0); return c;
});
const OFT = [0.6, 0.4, 0.85, 0.35];
/** Wie dicht der Nebel gerade liegt, 0 bis 1. Nicht jeden Morgen, im Herbst am häufigsten */
export function nebel(s: Spiel, zeit: Zeit): number {
  const z = s.z; if (z.feld || [...TROCKEN, 'moor'].includes(z.insel)) return 0; const t = tagzeit(z.zeit), tag = Math.floor((z.zeit + 25 + 60) / 300); // der Tag wechselt hier vor der Dämmerung
  const k = t > 108 ? Math.min(1, (t - 108) / 9) : t < 4 ? 1 : t < 19 ? (19 - t) / 15 : 0; return k && zufall(tag, z.saat % 9973, 64) < OFT[zeit]! ? k : 0;
}
/** Bänke über Wasser und Wiese, sie ziehen kaum merklich */
export function maleNebel(g: G, s: Spiel, zeit: Zeit, t: number, nass: number, x0: number, y0: number, lb: number, lh: number): void {
  const k = nebel(s, zeit) * (1 - nass * 0.7); if (k < 0.02) return; const X = 104, Y = 58, sa = s.z.saat % 9973;
  for (let q = Math.floor((y0 - 50) / Y); q <= Math.floor((y0 + lh) / Y); q++) for (let p = Math.floor((x0 - 170) / X); p <= Math.floor((x0 + lb + 20) / X); p++) {
    const r = zufall(p, q, sa + 65), a = Math.floor((p * X + 66) / F), b = Math.floor((q * Y + 22) / F), wasser = a >= 0 && b >= 0 && a < B && b < B && s.karte.boden[b * B + a]! <= FLACH; if (r > (wasser ? 0.85 : 0.5)) continue;
    const x = p * X + zufall(p, q, 66) * 40 + (opt.ruhig ? 0 : Math.sin(t * 0.07 + r * 30) * 16), y = q * Y + zufall(p, q, 67) * 18; g.globalAlpha = Math.max(0, Math.min(1, k * 1.5 - r * 0.5)) * 0.8; g.drawImage(bank((r * 97 | 0) % 3), Math.round(x), Math.round(y));
  } g.globalAlpha = 1;
}
