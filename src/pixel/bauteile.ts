// Der Baukasten für alle Häuser: Dächer in vielen Formen, gedeckt nach Art des Volkes, dazu Öfen, Schlote, Räder, Kräne, Stapel und Fahnen
import { fenster, haube, mische, schmuck, tuer, wand } from './baustil.ts';
import type { Wand } from './baustil.ts';
import { Feld } from './feld.ts';
import { zufall } from './karte.ts';
import { toene as ton } from './maler.ts';

export const GOLD = '#ffd048', GLANZ = '#fff2a8', BALKEN = '#7d4b2d', LATTE = '#a5703f', HELL = '#d9a066', DUNKEL = '#5f3626', NACHT = '#2a1b26';
export const FELS = ['#d6cfc2', '#a39c98', '#6b6573'] as const, HOCHOFEN = ['#a89ca4', '#6c606c', '#3f3646'] as const, ZIEGEL = ['#e08a66', '#b85c46', '#7a3a34'] as const, LEHM = ['#f2c48e', '#cf9058', '#8e5836'] as const, ERDE = ['#8a6a4e', '#5f4636', '#3a2a28'] as const, STAHL = ['#a9b8d4', '#66738f', '#3b4259'] as const, PUTZ = ['#fff4dc', '#e8d3ae', '#ab8a68'] as const;
type Drei = readonly [string, string, string];
/** giebel: spitz von vorn, sattel: lang von der Seite, walm: Zelt mit breitem First, scheune: geknickt, spitz: hohle Zipfelmütze, kuppel, tonne, links und rechts: Schleppdach, dort hoch, zahn: Fabrikdach */
export type Form = 'giebel' | 'sattel' | 'walm' | 'scheune' | 'spitz' | 'kuppel' | 'tonne' | 'links' | 'rechts' | 'zahn';

/** Der Zug gibt demselben Gebäude ein anderes Dach. Die neue Form deckt stets fast dieselbe Fläche, damit Schlot und Fenster sitzen */
const TAUSCH: Partial<Record<Form, readonly [Form, Form]>> = { giebel: ['scheune', 'walm'], sattel: ['walm', 'sattel'], walm: ['sattel', 'walm'], scheune: ['walm', 'tonne'], spitz: ['giebel', 'spitz'] };
const LAUB = ['#7cc04c', '#4f9a3c', '#357a38'] as const;
export class Bau {
  m: Feld; boden: Feld; rauch: [number, number][] = []; licht: [number, number] = [17, 30];
  farbe: string; w: boolean; ph: number; gr: number; v: number; art: number; /** 0 schlicht, 1 bewachsen, 2 geflickt mit Gaube */ zug: number;
  constructor(farbe: string, winter: boolean, ph: number, gr: number, v: number, h: number, oy: number, art = 0, zug = 0) { this.art = art; this.zug = zug; this.farbe = farbe; this.w = winter; this.ph = ph; this.gr = gr; this.v = v; this.m = new Feld(34, h, oy); this.boden = new Feld(34, h, oy); }
  /** Wert der Wuchsstufe aus einer Liste; die letzte Angabe gilt weiter */
  je(...a: number[]): number { return a[Math.min(this.gr, a.length - 1)]!; }
  get bild(): number { return this.ph & 1; }
  /** Alles in f wird eine eigene Lage mit dunklem Rand */
  lage(f: (m: Feld) => void): void { const m = this.m; m.lage((n) => { this.m = n; f(n); this.m = m; }); }
  wand(x: number, y: number, b: number, h: number, art: Wand): void {
    const { m, zug, w } = this; wand(m, x, y, b, h, art, this.v, ['', '#e8b04a', '#e08a7a'][zug]!); if (b < 9 || h < 8) return;
    if (zug === 1) { const links = (b + h) % 2 === 0, bis = Math.min(h - 1, 8 + this.gr * 3); for (let j = 0; j < bis; j++) { const l = 1 + Math.round((1 - j / bis) * 3 + zufall(j, b, 31) * 2); for (let i = 0; i < l; i++) { const z = zufall(i, j, b + 7); if (z < 0.14) continue; m.p(links ? x + i : x + b - 1 - i, y + h - 1 - j, w ? (z > 0.7 ? '#ffffff' : '#8a7a62') : z > 0.93 ? '#ff9ac0' : LAUB[z > 0.62 ? 0 : z > 0.32 ? 1 : 2]!); } } } // Efeu mit ein paar Blüten
    if (zug === 2) { m.r(x, y + h - 4, b, 4, '#a39c98').r(x, y + h - 4, b, 1, '#d6cfc2').r(x, y + h - 1, b, 1, '#6b6573'); for (let i = 2 + (b % 3); i < b - 1; i += 5) m.r(x + i, y + h - 3, 1, 2, '#6b6573'); } // steinerner Sockel
  }
  tuer(x: number, y: number): void { tuer(this.m, x, y, this.v); }
  fenster(x: number, y: number): void { fenster(this.m, x, y, this.v, this.gr >= 6); }
  schmuck(x: number, y: number): void { schmuck(this.m, x, y, this.v, this.gr >= 6); }
  haube(mx: number, y: number, r: number, f: string): number { return haube(this.m, mx, y, r, f, this.w, this.v, this.gr >= 6); }
  /** Dach in b × h Punkten, y ist oben. Schindeln, Planken, Stroh oder Schiefer je nach Volk, die Form gehört zum Gebäude */
  dach(x: number, y: number, b: number, h: number, form0: Form, f0: string): void {
    const zug = b >= 14 ? this.zug : 0, form = (zug && TAUSCH[form0]?.[zug - 1]) || form0;
    const { m, v, gr, w } = this, dick = form === 'links' || form === 'rechts' ? 7 : 99, saat = b * 3 + h, rund = v === 1 ? 1.75 : v === 2 ? 1.35 : 1;
    let f = this.art ? ton(f0, this.art === 1 ? 1.16 : 0.84) : f0; if (zug) f = zug === 1 ? mische(f, '#3f7a52', 0.34) : mische(f, '#d8924a', 0.42); if (!gr) f = mische(f, '#8a7a62', 0.35); f = v === 2 ? mische('#e8bc58', f, 0.6) : v === 3 ? mische(f, '#4a4660', 0.3) : f;
    const hoch = (t: number): number => { const a = Math.abs(2 * t - 1); switch (form) {
      case 'giebel': return a ** rund; case 'sattel': return Math.max(0, (a - 1 + 5 / b) * (b / 5)) ** (v === 2 ? 2 : 1); case 'walm': return Math.max(0, (a - 0.42) / 0.58) ** (v === 1 ? 1.5 : 1);
      case 'scheune': return a < 0.62 ? (a / 0.62) * 0.42 : 0.42 + ((a - 0.62) / 0.38) * 0.58; case 'spitz': return 1 - (1 - a) ** 1.7; case 'kuppel': return 1 - Math.sqrt(1 - Math.min(1, a) ** 2); case 'tonne': return 1 - Math.sqrt(1 - a ** 3.4);
      case 'links': return t * 0.98; case 'rechts': return (1 - t) * 0.98; case 'zahn': return ((t * Math.max(2, Math.round(b / 11))) % 1) * 0.8; } };
    const oben = Array.from({ length: b }, (_, i) => Math.round(hoch((i + 0.5) / b) * h - (dick < 99 ? (hoch((i + 0.5) / b) * dick) : 0)));
    const reihe = v === 1 || v === 3 ? 4 : 3, zottig = v === 2 ? 2 : 0;
    for (let i = 0; i < b; i++) {
      const o = oben[i]!, li = oben[i - 1] ?? h, re = oben[i + 1] ?? h, bis = Math.min(h, o + dick), schnee = w ? 2 + (((bis - o) * 0.42) | 0) + ((zufall((i / 3) | 0, saat, 8) * 3) | 0) : 0, schatten = form === 'zahn' ? (li > o + 2 ? 1.25 : 1) : re > o && i > b / 2 ? 0.8 : i > b * 0.8 ? 0.86 : i < b * 0.25 ? 1.08 : 1;
      for (let j = o; j < bis + zottig; j++) {
        if (j >= bis - 1 && zottig && zufall(i, saat, j - bis) > 0.6) continue; const k = j - (dick < 99 ? o : 0), rr = (k / reihe) | 0, q = i + rr * 2, z = zufall((q / 3) | 0, rr, saat), t = (j - o) / Math.max(1, bis - o); let c: string;
        if (v === 2) c = zufall(i, (j / 4) | 0, saat) > 0.75 ? ton(f, 0.78) : ton(f, 1.18 - t * 0.3 + (z - 0.5) * 0.12); else c = k % reihe === reihe - 1 ? ton(f, 0.64) : q % (reihe + 1) === reihe ? ton(f, 0.8) : ton(f, (1.28 - t * 0.34) * (0.93 + z * 0.14));
        if (v === 1 && k % reihe === 0) c = ton(f, 1.28); if (!gr && z > 0.86) c = '#c9a878';
        const kante = j - o;
        if (v === 2 && kante < 3) c = (i + j) % 4 < 2 ? ton(this.farbe, 1.2) : ton(this.farbe, 0.85); else if (v === 0 && kante < 2 && li !== re) c = kante ? BALKEN : HELL; else if (v === 1 && (kante < 1 || j === bis - 1)) c = kante ? '#bcd0da' : '#ffffff'; else if (v === 3 && kante < 2) c = kante ? '#6e6884' : '#c4bcd4'; else if (kante < 1) c = ton(f, 1.45);
        if (schatten !== 1) c = ton(c, schatten); if (kante < schnee) c = schatten < 1 ? '#cbdcec' : '#fbfdff';
        if (zug === 1 && !w && kante >= 1 && zufall((i / 3) | 0, (k / 2) | 0, saat + 5) > 0.95 - (1 - t) * 0.1) c = LAUB[(i + j) % 3 ? 1 : 0]!; // Moos
        if (zug === 2 && kante > 2 && kante >= schnee && zufall((q / 5) | 0, (k / (reihe * 2)) | 0, saat + 9) > 0.84) c = k % reihe === reihe - 1 ? '#8a5a34' : i % 2 ? '#c98d52' : '#d9a066'; // geflickt mit frischen Brettern
        if (gr >= 6 && j === bis - 1) c = GOLD; m.p(x + i, y + j, c);
      }
    }
    if (zug === 2 && gr >= 2 && h >= 13 && dick === 99 && (form === 'walm' || form === 'sattel')) { const u = x + (b >> 1) - 4, o = y + (h >> 1) - 2; m.r(u + 1, o + 1, 6, 6, '#7d4b2d').r(u + 2, o + 2, 4, 4, NACHT).r(u + 3, o + 2, 2, 4, '#ffd96a').r(u, o, 8, 2, ton(f, 0.62)).r(u + 1, o - 1, 6, 1, w ? '#ffffff' : ton(f, 1.4)).r(u + 2, o - 2, 4, 1, w ? '#ffffff' : ton(f, 1.4)); } // Gaube
    if (v === 0 && form !== 'zahn' && dick === 99 && b > 13) for (const s of form === 'giebel' || form === 'spitz' ? [x + (b >> 1)] : []) for (let i = 0; i < 3; i++) m.p(s - 1 + i, y - i, HELL).p(s - i, y - i, LATTE);
  }
  /** Runder Körper: r nennt die halbe Breite zwischen oben (0) und unten (1). fuge: alle so viele Reihen eine Mörtelfuge */
  rund(mx: number, y0: number, y1: number, r: (t: number) => number, f: readonly string[], fuge = 4): void {
    const g = this.zug ? f.map((q) => mische(q, this.zug === 1 ? '#a8a08c' : '#f0c890', 0.3)) : f;
    for (let y = y0; y < y1; y++) { const b = r((y - y0) / Math.max(1, y1 - y0 - 1)); for (let x = -Math.round(b); x < Math.round(b); x++) { const naht = fuge && ((y + 80) % fuge === fuge - 1 || (x + 60 + (((y + 80) / fuge) | 0) * 3) % 6 === 0), s = x < -b * 0.4 ? 0 : x < b * 0.42 ? 1 : 2; this.m.p(mx + x, y, naht ? ton(g[s]!, 0.8) : g[s]!); }
      if (this.zug === 1 && y > y1 - 11 - this.gr) for (let i = 0; i < 4; i++) { const z = zufall(i, y + 90, 17); if (z > 0.3 + i * 0.14) this.m.p(mx + Math.round(b) - 1 - i, y, this.w ? (z > 0.7 ? '#ffffff' : '#8a7a62') : LAUB[(z * 9 | 0) % 3]!); } }
  }
  /** Schornstein mit Kranz; oben entsteht Rauch */
  schlot(x: number, y: number, b: number, unten: number, f: readonly string[] = ZIEGEL, raucht = true): void { this.m.r(x, y, b, unten - y, f[1]!).r(x, y, 1, unten - y, f[0]!).r(x + b - 1, y, 1, unten - y, f[2]!); for (let j = y + 3; j < unten; j += 4) this.m.r(x, j, b, 1, f[2]!); this.m.r(x - 1, y, b + 2, 2, this.w ? '#ffffff' : f[0]!).r(x - 1, y + 1, b + 2, 1, f[2]!).r(x + 1, y, b - 2, 1, NACHT); if (raucht) this.rauch.push([x + b / 2, y]); }
  pfosten(x: number, y: number, h: number, b = 2): void { this.m.r(x, y, b, h, BALKEN).r(x, y, 1, h, HELL); }
  balken(x: number, y: number, b: number, h = 2): void { this.m.r(x, y, b, h, BALKEN).r(x, y, b, 1, this.w ? '#ffffff' : HELL); }
  /** Fahne an der Stange, in der höchsten Wuchsstufe ein Banner mit goldenem Saum und zwei Zipfeln */
  fahne(x: number, y: number, h: number, f = this.farbe, links = false): void { const { m, bild } = this, a = links ? x - 7 : x + 1;
    if (this.gr >= 6) { const s = links ? -1 : 1, u = x + s; m.r(x, y, 1, h, BALKEN).r(x - 1, y - 2, 3, 2, GOLD).p(x, y - 3, GLANZ); for (let i = 0; i < 9; i++) { const v = y + (i > 3 ? bild : 0) + (i > 6 ? 1 - bild : 0), q = u + s * i; if (i < 7) m.r(q, v, 1, 7, i > 3 ? ton(f, 0.85) : f); else m.r(q, v, 1, 2, ton(f, 0.75)).r(q, v + 5, 1, 2, ton(f, 0.75)); m.p(q, v, GOLD).p(q, v + 6, GOLD); } m.r(links ? x - 4 : x + 3, y + 3, 2, 2, GLANZ); return; }
    m.r(x, y, 1, h, BALKEN).p(x, y - 1, GOLD).r(a, y + bild, 7, 4, f).r(a, y + bild, 7, 1, ton(f, 1.35)).r(links ? a : a + 5, y + 1 - bild + bild * 2, 2, 3, ton(f, 0.75)); }
  /** Feuerloch mit flackernder Glut */
  glut(x: number, y: number, b: number, h: number, f: readonly string[] = ['#ff7a26', '#ffb03a', '#ffe88a']): void { const { m, bild } = this; m.r(x + 1, y - 1, b - 2, 1, NACHT).r(x, y, b, h, NACHT).r(x + 1, y + 1 + bild, b - 2, h - 1 - bild, f[0]!).r(x + 1 + bild, y + 2 + (h > 5 ? 1 : 0), b - 3, h - 2 - (h > 5 ? 1 : 0), f[1]!).r(x + 2, y + h - 2 - bild, Math.max(1, b - 4), 2 + bild, f[2]!); this.licht = [x + b / 2, y + h / 2]; }
  fass(x: number, y: number): void { this.m.r(x, y, 5, 6, LATTE).r(x, y, 1, 6, '#cf9257').r(x + 4, y, 1, 6, '#6f4229').r(x, y + 1, 5, 1, '#5b6076').r(x, y + 4, 5, 1, '#5b6076'); }
  kiste(x: number, y: number, b = 6, h = 5): void { this.m.r(x, y, b, h, '#c98d52').r(x, y, b, 1, '#ffdf9e').r(x, y + h - 1, b, 1, BALKEN).r(x, y, 1, h, '#e0a95c').r(x + b - 1, y, 1, h, BALKEN).linie(x + 1, y + 1, x + b - 2, y + h - 2, LATTE); }
  sack(x: number, y: number, f: Drei = ['#fff6dc', '#e0c794', '#a98458']): void { this.m.ball(x + 2.5, y + 3.5, 2.6, 3, f).r(x + 1, y, 3, 1, f[2]); }
  /** Stämme von vorn, als Pyramide gestapelt: unten n Stück, k Lagen */
  staemme(x: number, y: number, n: number, k: number): void { for (let j = 0; j < k; j++) for (let i = 0; i < n - j; i++) this.m.ball(x + 2.5 + i * 5 + j * 2.5, y - 2.5 - j * 4, 2.6, 2.6, ['#f6d8a0', '#dba862', '#8a5230']).p(x + 2 + i * 5 + j * 2.5, y - 3 - j * 4, '#a5703f'); }
  /** Bretterstapel */
  bretter(x: number, y: number, b: number, n: number): void { for (let i = 0; i < n; i++) this.m.r(x + (i % 2), y - 2 - i * 2, b - 1, 2, '#d99a50').r(x + (i % 2), y - 2 - i * 2, b - 1, 1, '#ffdf9e'); }
  /** Zugespitzter Pfahl */
  pfahl(x: number, y: number, h: number): void { this.m.r(x, y, 3, h, '#a56a3a').r(x, y, 1, h, HELL).r(x + 2, y, 1, h, DUNKEL).r(x + 1, y - 2, 1, 2, this.w ? '#ffffff' : '#e6bd7c').r(x, y - 1, 3, 1, this.w ? '#ffffff' : '#e6bd7c'); }
  zaun(x: number, y: number, b: number): void { this.m.r(x, y + 1, b, 5, DUNKEL).r(x, y + 3, b, 1, LATTE); for (let i = 0; i < b; i += 3) this.m.r(x + i, y, 2, 6, '#d9a866').r(x + i, y, 1, 6, '#f0cd90').r(x + i, y, 2, 1, this.w ? '#ffffff' : '#ffe6b0'); }
  leiter(x: number, y: number, h: number): void { this.m.r(x, y, 1, h, HELL).r(x + 4, y, 1, h, LATTE); for (let j = y + 2; j < y + h - 1; j += 3) this.m.r(x + 1, j, 3, 1, '#c98d52'); }
  /** Speichenrad */
  rad(mx: number, my: number, r: number, f = LATTE, nabe = '#5b6076'): void { const { m, ph } = this; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y); if (d <= r + 0.3 && d > r - 1.2) m.p(mx + x, my + y, x + y < 0 ? ton(f, 1.25) : ton(f, 0.8)); } for (let k = 0; k < 4; k++) { const a = (ph * Math.PI) / 8 + (k * Math.PI) / 2; m.linie(mx, my, mx + Math.cos(a) * (r - 1), my + Math.sin(a) * (r - 1), f); } m.r(mx, my, 1, 1, nabe); }
  schaf(x: number, y: number, links = false): void { this.m.ball(x + 4, y + 2.5, 3.6, 2.6, ['#ffffff', '#f0e8dc', '#bfb4a8']).r(links ? x - 1 : x + 7, y + 1, 2, 3, '#4a3a38').r(x + 2, y + 5, 1, 1, '#4a3a38').r(x + 5, y + 5, 1, 1, '#4a3a38'); }
  /** Laterne und Blumen, ab der ersten Wuchsstufe */
  laterne(x: number, y = 41): void { this.m.r(x, y - 8, 1, 8, '#4c2b20').r(x - 1, y - 10, 3, 3, '#ffd96a').p(x, y - 10, '#fff5c0').r(x - 1, y - 11, 3, 1, '#4c2b20'); }
  blumen(x: number, y: number, n = 3): void { for (let i = 0; i < n; i++) this.m.p(x + i * 2, y, '#5aa03c').p(x + i * 2, y - 1, this.w ? '#ffffff' : ['#ff7a9a', '#ffe07a', '#ffffff', '#c48aff'][(i + x) % 4]!); }
}
