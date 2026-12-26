// Womit die Tafeln gebaut sind: gerissenes Papier, Holzrahmen, Knöpfe aus bemaltem Holz, Rinnen, Siegel und der Schmuck der Jahreszeit.
// Alles wird einmal gemalt und als Daten-URL an die Seite gegeben. Ein gemalter Punkt ist immer zwei CSS-Punkte groß
import type { Reiter } from './reiter.ts';
import { zufall } from './karte.ts';
import { Maler, leinwand, ton, url } from './bilder.ts';
import type { Zeit } from './bilder.ts';

const RAND = '#2a1b26', w = (): CSSStyleDeclaration => document.documentElement.style;
const setze = (n: string, m: Maler | HTMLCanvasElement): void => w().setProperty('--' + n, `url(${url(m instanceof Maler ? m.c : m)})`);
/** Ruhige Welle aus ganzen Zahlen von 0 bis max, damit Papierkanten nicht zittern */
const kante = (n: number, max: number, saat: number): number[] => { const l: number[] = []; let v = Math.min(1, max), halt = 0; for (let i = 0; i < n; i++) { if (--halt < 0) { v = Math.max(0, Math.min(max, v + (zufall(i, saat, 41) < 0.5 ? -1 : 1))); halt = 2 + ((zufall(i, saat, 42) * 7) | 0); } l.push(v); } return l; };

/** Gerissener Papierrand. zone: so viele Punkte liegen außerhalb der Papierfläche, darin schwankt die Kante. Der Saum ist farblos genug für jedes Papier */
function zettel(zone: number, saat: number, saum: string, rand = RAND): Maler {
  const N = 72, m = new Maler(N, N), k = [0, 1, 2, 3].map((i) => kante(N, zone - 1, saat * 7 + i)), hell = ton(saum, 1.45);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const d = [y - k[0]![x]!, N - 1 - y - k[1]![x]!, x - k[2]![y]!, N - 1 - x - k[3]![y]!], a = Math.min(...d), tief = Math.min(x, y, N - 1 - x, N - 1 - y), ecke = Math.min(x, N - 1 - x) + Math.min(y, N - 1 - y); if (a < 0 || ecke < 2) { if (a === -1 && (d[1] === -1 || d[3] === -1)) m.p(x, y, '#1a122050'); continue; }
    if (a === 0 || ecke === 2) m.p(x, y, rand); else if (tief < zone || a === 1) m.p(x, y, d[0] === a || d[2] === a ? hell : saum); else if (a < 5 && zufall(x >> 1, y, saat) > 0.55 + a * 0.09) m.p(x, y, saum + '55');
  }
  return m;
}
const BLATT: Record<Zeit, string[]> = { 0: ['#a8dc5c', '#62ac3c', '#357640'], 1: ['#7cc24a', '#4a9040', '#2a6038'], 2: ['#ffc04c', '#d9682f', '#9a3f24'], 3: ['#ffffff', '#dce8f4', '#a8bcd4'] };
/** Ein Efeublatt oder, im Herbst, ein Ahornblatt */
const blatt = (m: Maler, x: number, y: number, f: string[]): void => { m.r(x - 1, y - 1, 4, 3, RAND).r(x, y - 2, 2, 5, RAND).r(x, y - 1, 2, 3, f[1]!).r(x - 1, y, 4, 1, f[1]!).p(x, y - 1, f[0]!).p(x - 1, y, f[0]!).p(x + 1, y + 1, f[2]!); };
const bluete = (m: Maler, x: number, y: number, f: string): void => { m.r(x - 1, y, 3, 1, f).r(x, y - 1, 1, 3, f).p(x, y, '#ffe07a'); };
/** Holzrahmen mit Nägeln. Außen liegen fünf Punkte vor der Tafel, dort sitzen Schnee, Laub und Ranken */
function holz(zeit: Zeit, f: string, reich: boolean): Maler {
  const N = 84, A = 2, D = 5, m = new Maler(N, N), h = ton(f, 1.3), d = ton(f, 0.72), l = BLATT[zeit];
  for (let i = 0; i < D; i++) { const o = A + i, b = N - 2 * o, q = i === 0 || i === D - 1 ? RAND : i === 1 ? h : i === 2 ? f : d; m.r(o, o, b, 1, q).r(o, o, 1, b, i === 2 ? ton(f, 1.08) : q); const u = i === 1 ? d : i === 3 ? ton(f, 0.86) : q; m.r(o, N - 1 - o, b, 1, u).r(N - 1 - o, o, 1, b, u); }
  for (let i = 0; i < 9; i++) { const p = 13 + zufall(i, 1, 51) * (N - 34), g = 4 + zufall(i, 2, 51) * 9, y = A + 2 + (i & 1); m.r(p, y, g, 1, ton(f, 0.86)).r(p, N - 1 - y, g, 1, ton(f, 0.7)).r(y, p, 1, g, ton(f, 0.86)).r(N - 1 - y, p, 1, g, ton(f, 0.7)); }
  m.r(A + D, A + D, N - 2 * (A + D), 1, '#2a1b2640').r(A + D, A + D, 1, N - 2 * (A + D), '#2a1b2624');
  for (const x of [A, N - A - 7]) for (const y of [A, N - A - 7]) m.r(x, y, 7, 7, RAND).r(x + 1, y + 1, 5, 5, f).r(x + 1, y + 1, 5, 1, h).r(x + 1, y + 1, 1, 5, h).r(x + 2, y + 5, 4, 1, d).r(x + 5, y + 2, 1, 4, d).r(x + 3, y + 3, 2, 2, '#d8dce4').p(x + 4, y + 4, '#7c8898').p(x + 3, y + 3, '#ffffff'); // Eckklötze mit Nagel
  if (zeit === 3) { const k = kante(N, 2, 77); for (let x = A; x < N - A; x++) { const t = k[x]!; m.r(x, A - 1, 1, 2 + (t > 1 ? 1 : 0), '#ffffff').p(x, A + 1 + (t > 1 ? 1 : 0), t ? '#c4d6ea' : '#ffffff'); if (x > 13 && x < N - 13 && x % 11 === 0) m.r(x, A + D, 1, 3, '#e4f0fa').p(x, A + D + 3, '#b8d4ec'); } m.r(A, 0, 9, 1, '#ffffff').r(N - A - 8, 0, 7, 1, '#ffffff'); }
  else if (reich || zeit === 2) { for (const [x, y] of [[3, 9], [8, 4], [3, 4]] as const) blatt(m, x, y, l); if (reich) { for (const [x, y] of [[4, 14], [13, 3], [N - 5, N - 10], [N - 10, N - 5]] as const) blatt(m, x, y, l); if (zeit === 0) { bluete(m, 9, 8, '#ff9fc0'); bluete(m, N - 6, N - 6, '#ffffff'); } if (zeit === 1) bluete(m, 9, 8, '#fff6e4'); } }
  else { blatt(m, 4, 4, l); blatt(m, 8, 3, l); if (zeit === 0) bluete(m, 4, 9, '#ff9fc0'); }
  return m;
}
/** Bemaltes Holz mit Kerben. gedrückt: das Licht kommt von unten */
function knopf(f: string, unten: boolean, matt = false): Maler {
  const m = new Maler(48, 14), h = ton(f, matt ? 1.12 : 1.32), d = ton(f, 0.7); m.r(1, 0, 46, 14, RAND).r(0, 1, 48, 12, RAND).r(1, 1, 46, 12, f);
  if (unten) m.r(1, 1, 46, 2, d).r(1, 1, 1, 12, d).r(2, 12, 44, 1, ton(f, 1.12)); else m.r(2, 1, 44, 1, h).r(1, 2, 1, 9, ton(f, 1.14)).r(1, 11, 46, 2, d).r(46, 2, 1, 9, ton(f, 0.84)).p(3, 2, h).p(44, 2, h);
  for (let i = 0; i < 4; i++) { const x = 5 + zufall(i, 3, 61) * 30; m.r(x, 4 + ((i * 2) % 6), 5 + zufall(i, 4, 61) * 7, 1, ton(f, i & 1 ? 0.93 : 1.07)); } return m;
}
/** Vertiefung im Holz für Waren und Balken */
const mulde = (f: string, tief = 1): Maler => { const m = new Maler(16, 10); m.r(1, 0, 14, 10, ton(f, 0.5)).r(0, 1, 16, 8, ton(f, 0.5)).r(1, 1, 14, 8, f).r(1, 1, 14, tief, ton(f, 0.72)).r(1, 9, 14, 1, '#ffffff38'); return m; };
/** Wachssiegel für Zahlen und Neues */
const wachs = (f: string): Maler => { const m = new Maler(13, 12); m.r(2, 0, 9, 12, ton(f, 0.5)).r(0, 2, 13, 8, ton(f, 0.5)).r(1, 1, 11, 10, ton(f, 0.5)).r(2, 1, 9, 10, f).r(1, 2, 11, 7, f).r(2, 1, 6, 1, ton(f, 1.4)).r(1, 2, 1, 4, ton(f, 1.4)).r(4, 10, 7, 1, ton(f, 0.75)).p(12, 5, ton(f, 0.5)).p(0, 1, ton(f, 0.5)); return m; };
/** Der gefüllte Teil einer Rinne: zäher Honig mit Glanz */
const fuellung = (f: string): Maler => { const m = new Maler(24, 6); m.r(0, 0, 24, 6, f).r(0, 0, 24, 1, ton(f, 1.6)).r(0, 4, 24, 2, ton(f, 0.82)); for (let i = 0; i < 4; i++) m.r(i * 6 + (i & 1), 2 + (i & 1), 2, 1, ton(f, 1.35)); return m; };
/** Stoff mit Webkante und Naht */
const stoff = (): Maler => { const m = new Maler(8, 8); for (let y = 0; y < 8; y++) for (let x = (y & 1) * 2; x < 8; x += 4) m.p(x, y, '#ffffff14').p(x + 1, y, '#00000012'); return m; };
/** Unter der Leiste hängt, was die Jahreszeit bringt */
function saum(zeit: Zeit, farbe: string): Maler {
  const N = 160, m = new Maler(N, 12), l = BLATT[zeit];
  if (zeit === 3) { const k = kante(N, 3, 5); for (let x = 0; x < N; x++) { const t = 1 + Math.min(k[x]!, x, N - 1 - x); m.r(x, 0, 1, t, '#ffffff').p(x, t, '#c4d6ea'); if ((x * 7) % 23 < 2) { const e = 2 + ((x * 5) % 4); m.r(x, t, 1, e, '#e4f2fc').p(x, t + e, '#a8c8e4'); } } return m; }
  // eine durchhängende Schnur in der Farbe des Volkes, daran Blätter und Blüten
  const y = (x: number): number => 1 + Math.round(Math.sin(((x % 40) / 40) * Math.PI) * 4); for (let x = 0; x < N; x++) m.r(x, y(x), 1, 1, '#4a3020');
  for (let i = 0; i < N; i += 5) { const q = i + 1, r = zufall(i, zeit, 71), t = y(q) + 1; if (q % 40 < 3 || q > N - 4) { m.r(q - 1, 0, 3, 3, RAND).p(q, 1, '#ffd048'); continue; } if (r < 0.62) blatt(m, q, t + 1, r < 0.2 ? [l[1]!, l[2]!, l[2]!] : l); else if (r < 0.82) m.r(q - 1, t, 4, 1, RAND).r(q, t, 2, 4, farbe).r(q, t, 1, 4, ton(farbe, 1.3)).p(q, t + 4, ton(farbe, 0.7)); else bluete(m, q, t + 1, zeit === 0 ? '#ff9fc0' : zeit === 1 ? '#fff6e4' : '#ffe07a'); }
  return m;
}
/** Die Uhr des Jahres: vier Felder in einem Holzring */
function jahresrad(): Maler {
  const m = new Maler(20, 20), F = [['#8ad45a', '#b4ec84'], ['#f6be35', '#ffe07a'], ['#d9682f', '#f2935a'], ['#a8cbe8', '#ffffff']]; for (let y = 0; y < 20; y++) for (let x = 0; x < 20; x++) { const u = x - 9.5, v = y - 9.5, r = Math.hypot(u, v); if (r > 9.9) continue; const q = u >= 0 ? (v < 0 ? 0 : 1) : v < 0 ? 3 : 2; m.p(x, y, r > 8.9 ? RAND : r > 7 ? (u + v < 0 ? '#c98a4a' : '#7a4c36') : r > 6.2 ? RAND : zufall(x, y, 9) > 0.75 ? F[q]![1]! : F[q]![0]!); }
  return m.r(12, 5, 1, 3, '#ff9fc0').r(11, 6, 3, 1, '#ff9fc0').p(12, 6, '#ffe07a').r(12, 12, 2, 2, '#fff6d0').p(6, 13, '#8a3a20').p(7, 12, '#8a3a20').r(6, 5, 1, 3, '#5a8ab8').r(5, 6, 3, 1, '#5a8ab8');
}
const stoffe = new Map<string, HTMLCanvasElement>();
/** Fähnchen am Rand: Stoff an einer Stange. Je Farbe nur einmal gemalt */
export function wimpel(f: string): HTMLCanvasElement {
  const da = stoffe.get(f); if (da) return da; const m = new Maler(26, 30), h = ton(f, 1.25), d = ton(f, 0.72); m.r(2, 3, 21, 20, f); for (let x = 2; x < 23; x++) { const t = Math.abs(x - 12) >> 1; m.r(x, 22, 1, 1 + t, f).p(x, 22 + t, d); } m.r(2, 3, 1, 23, h).r(22, 3, 1, 23, d).r(2, 5, 21, 1, h).r(4, 7, 1, 14, d + '80').r(20, 7, 1, 14, d + '80'); m.rand(); m.r(0, 1, 26, 3, RAND).r(0, 1, 25, 2, '#a5703f').r(0, 1, 25, 1, '#d8a060'); for (const x of [4, 12, 20]) m.r(x, 1, 1, 4, RAND); stoffe.set(f, m.c); return m.c;
}

// ---------- Jeder Reiter hat seine eigene Stimmung ----------
const GRUND: Record<Reiter, () => HTMLCanvasElement> = {
  bauen: () => werkbank('#8a5c3e'), // Werkbank mit Sägespänen und Bleistiftstrichen
  forschung: () => { const m = new Maler(96, 72).r(0, 0, 96, 72, '#3e2a3a'); for (let r = 0; r < 3; r++) { const u = r * 24 + 20; for (let x = 1; x < 95;) { const b = 3 + ((zufall(x, r, 81) * 4) | 0), h = 11 + ((zufall(x, r, 82) * 7) | 0), f = ton(['#7a3a3a', '#3f587e', '#4c6e42', '#8a6a34', '#664a80', '#94805e'][(zufall(x, r, 83) * 6) | 0]!, 0.86); if (x + b < 95 && zufall(x, r, 84) > 0.12) m.r(x, u - h, b, h, f).r(x, u - h, 1, h, ton(f, 1.25)).r(x + b - 1, u - h, 1, h, ton(f, 0.7)).r(x, u - h + 3, b, 1, ton(f, 1.4)); x += b; } m.r(0, u, 96, 3, '#6a4636').r(0, u, 96, 1, '#8c6246').r(0, u + 3, 96, 1, '#241722'); } return m.c; },
  grenze: () => mauer('#8c7c70', 6), see: () => { const m = new Maler(96, 72).r(0, 0, 96, 72, '#2f74a8'); for (let i = 0; i < 46; i++) { const y = (i * 3) % 72, x = zufall(i, 1, 85) * 90, b = 4 + zufall(i, 2, 85) * 7; m.r(x, y, b, 1, i % 4 ? '#3c86ba' : '#6cb4d8').p(x - 1, y + 1, '#3c86ba').p(x + b, y + 1, '#3c86ba'); } return m.c; },
  reich: () => { const m = new Maler(96, 96).r(0, 0, 96, 96, '#4a8a94'); for (let i = 0; i < 96; i += 24) m.r(i, 0, 1, 96, '#5c9ca4').r(0, i, 96, 1, '#5c9ca4'); for (let i = 0; i < 26; i++) m.p(10 + i * 2.8, 70 - Math.sin(i / 5) * 18, i % 3 ? '#e8d8a0' : '#4a8a94'); m.r(80, 47, 5, 1, '#c8483a').r(82, 45, 1, 5, '#c8483a'); for (let i = 0; i < 9; i++) m.p(24, 14 + i, '#e8d8a0').p(20 + i, 18, '#e8d8a0'); m.r(23, 12, 3, 3, '#c8483a'); m.r(52, 26, 10, 5, '#6aa06a').r(54, 24, 6, 9, '#6aa06a').r(55, 25, 3, 2, '#8abc7a'); return m.c; },
  kontor: () => { const m = new Maler(48, 48).r(0, 0, 48, 48, '#46683c'); for (let i = 0; i < 48; i += 12) m.r(i, 0, 5, 48, '#4e7443').r(0, i, 48, 5, '#ffffff0c'); for (let i = 0; i < 48; i += 12) m.r(i + 5, 0, 1, 48, '#3a5832'); return m.c; }, // grünes Tuch auf dem Zähltisch
  schutz: () => mauer('#5c6a84', 11),
  schatz: () => { const m = new Maler(32, 32).r(0, 0, 32, 32, '#553263'); for (let i = 0; i < 32; i++) m.p(i, i, '#40244c').p(31 - i, i, '#40244c').p(i, (i + 1) % 32, '#6b437a').p(31 - i, (i + 1) % 32, '#6b437a'); return m.r(15, 15, 2, 2, '#e0b040').p(15, 15, '#fff2a8').r(0, 0, 1, 1, '#e0b040').c; }, // gestepptes Samtkissen
  erfolge: () => { const m = new Maler(48, 48).r(0, 0, 48, 48, '#7e3a34'); for (const [x, y] of [[12, 12], [36, 36]] as const) m.r(x - 3, y - 4, 7, 4, '#96483c').r(x - 1, y, 3, 2, '#96483c').r(x - 2, y + 2, 5, 1, '#96483c').r(x - 5, y - 3, 1, 2, '#96483c').r(x + 5, y - 3, 1, 2, '#96483c'); m.r(0, 0, 2, 48, '#6a2e2c').r(24, 0, 2, 48, '#6a2e2c'); return m.c; },
  menue: () => { const m = new Maler(96, 96).r(0, 0, 96, 96, '#28345e'); for (let i = 0; i < 34; i++) { const x = zufall(i, 1, 88) * 94, y = zufall(i, 2, 88) * 94; if (i % 7) m.p(x, y, i % 3 ? '#5a6a9c' : '#c8d4f0'); else m.r(x, y - 1, 1, 3, '#fff2c0').r(x - 1, y, 3, 1, '#fff2c0'); } return m.c; },
};
function werkbank(f: string): HTMLCanvasElement { const m = new Maler(112, 72); for (let i = 0; i < 4; i++) { const y = i * 18, q = ton(f, 0.94 + zufall(i, 5, 91) * 0.1); m.r(0, y, 112, 18, q).r(0, y, 112, 1, ton(q, 1.16)).r(0, y + 17, 112, 1, ton(q, 0.6)); for (let k = 0; k < 9; k++) m.r(zufall(i, k, 92) * 96, y + 3 + ((zufall(i, k, 93) * 12) | 0), 6 + zufall(i, k, 94) * 14, 1, ton(q, k % 3 ? 0.88 : 1.07)); } for (let i = 0; i < 26; i++) m.r(60 + (zufall(i, 6, 95) + zufall(i, 7, 95)) * 22, 40 + zufall(i, 8, 95) * 26, 1 + (i & 1), 1, i % 3 ? '#d8a868' : '#f0cc90'); for (let i = 0; i < 24; i += 4) m.r(12 + i, 26, 1, i % 8 ? 2 : 4, '#4a3428'); m.r(12, 25, 24, 1, '#4a3428'); return m.c; }
function mauer(f: string, saat: number): HTMLCanvasElement { const m = new Maler(80, 64).r(0, 0, 80, 64, ton(f, 0.62)); for (let y = 0; y < 8; y++) for (let x = -1, i = 0; x < 80; i++) { const b = 9 + ((zufall(i, y, saat) * 9) | 0), q = ton(f, 0.86 + zufall(i, y, saat + 1) * 0.2), e = Math.min(b, 80 - x); m.r(x + 1, y * 8 + 1, e - 1, 7, q).r(x + 1, y * 8 + 1, e - 1, 1, ton(q, 1.14)).r(x + 1, y * 8 + 7, e - 1, 1, ton(q, 0.82)); x += b; } return m.c; }
const gemalt = new Set<Reiter>();
/** Malt den Hintergrund eines Reiters, wenn er zum ersten Mal aufgeht */
export function stimmung(r: Reiter): void { if (gemalt.has(r)) return; gemalt.add(r); setze('g-' + r, GRUND[r]()); }

/** Malt alles, was sich nie ändert */
export function baueTafeln(): void {
  for (const [n, z, s, f, r] of [['zettel', 3, 1, '#d8b078'], ['zettel-rot', 3, 2, '#e8705a', '#6a1a1e'], ['zettel-gruen', 3, 3, '#7cb84a', '#28441e'], ['zettel-lila', 3, 4, '#9a80d0', '#33245a'], ['zettel-gold', 3, 5, '#f6be35', '#6a4210'], ['karte1', 2, 6, '#dcbc88'], ['karte2', 2, 7, '#dcbc88'], ['karte3', 2, 8, '#dcbc88'], ['karte-gold', 2, 9, '#ffc838', '#6a4210']] as [string, number, number, string, string?][]) setze(n, zettel(z, s, f, r));
  for (const [n, f] of [['gruen', '#4f8a31'], ['ocker', '#a86a26'], ['rot', '#b8392f'], ['holz', '#e2c08c']] as const) { setze('k-' + n, knopf(f, false)); setze('k-' + n + '2', knopf(f, true)); } setze('k-matt', knopf('#776860', false, true)); setze('k-dunkel', knopf('#5a3630', false));
  setze('mulde', mulde('#3e2430')); setze('rinne', mulde('#4a2c34', 2)); setze('siegel', wachs('#c83a30')); setze('siegel-gold', wachs('#e0a42c')); setze('siegel-gruen', wachs('#4f8a34')); setze('honig', fuellung('#f6be35')); setze('saft', fuellung('#6fb644')); setze('glut', fuellung('#e8603a')); setze('stoff', stoff()); setze('jahresrad', jahresrad());
  setze('nagel', new Maler(6, 6).r(1, 1, 4, 4, '#a8b2c0').r(1, 1, 3, 1, '#ffffff').r(1, 1, 1, 3, '#ffffff').r(2, 4, 3, 1, '#6a7484').r(4, 2, 1, 3, '#6a7484').rand()); setze('seil', new Maler(4, 6).r(0, 0, 4, 6, RAND).r(1, 0, 2, 6, '#d8b078').r(1, 1, 1, 1, '#8a6238').r(2, 2, 1, 1, '#8a6238').r(1, 4, 1, 1, '#8a6238').r(2, 5, 1, 1, '#8a6238'));
  setze('haken', new Maler(14, 13).karte(1, 1, ['..........##', '.........###', '........###.', '.......###..', '##....###...', '###..###....', '.######.....', '..####......', '...##.......'], { '#': '#5fae3a' }).rand());
  setze('kaestchen', new Maler(9, 9).r(0, 0, 9, 9, RAND).r(1, 1, 7, 7, '#fff3d8').r(1, 1, 7, 1, '#c8a878').r(1, 1, 1, 7, '#c8a878')); setze('kaestchen-an', new Maler(9, 9).r(0, 0, 9, 9, RAND).r(1, 1, 7, 7, '#ffd048').r(1, 1, 7, 1, '#c98a2c').r(3, 3, 3, 3, '#b8392f').p(3, 3, '#ff8a6a'));
}
let stand = '';
/** Volksfarbe und Jahreszeit. Malt nur, wenn sich etwas davon geändert hat */
export function schmuecke(farbe: string, zeit: Zeit): void {
  const k = farbe + zeit; if (k === stand) return; stand = k; const tief = farbe === '#eab12f' ? '#a5661a' : ton(farbe, 0.68); w().setProperty('--volk', farbe); w().setProperty('--volk2', tief);
  setze('rahmen', holz(zeit, '#94603f', false)); setze('rahmen-reich', holz(zeit, '#94603f', true)); setze('saum', saum(zeit, farbe));
}
/** Ausschnitt eines Bildes für ein Fähnchen, Punkt für Punkt */
export function ausschnitt(c: HTMLCanvasElement, n = 18, oben = false): HTMLCanvasElement { let q = schnitte.get(c); if (!q) { schnitte.set(c, (q = leinwand(n, n))); q.getContext('2d')!.drawImage(c, -Math.floor((c.width - n) / 2), oben ? -2 : -Math.floor((c.height - n) / 2)); } return q; }
let blase: HTMLCanvasElement | null = null;
/** Sprechblase mit Ausrufezeichen: Da ist etwas zu entscheiden */
export const ausruf = (): HTMLCanvasElement => (blase ??= new Maler(18, 18).r(2, 2, 14, 10, '#fff6e4').r(3, 1, 12, 12, '#fff6e4').r(5, 13, 4, 2, '#fff6e4').r(5, 15, 2, 1, '#fff6e4').r(3, 12, 12, 1, '#dcc8a0').r(8, 3, 2, 5, '#c83a30').r(8, 9, 2, 2, '#c83a30').rand().c);
/** Ausschnitte werden gemerkt, damit jede Tafel dasselbe Bild wiederbekommt */
const schnitte = new WeakMap<HTMLCanvasElement, HTMLCanvasElement>();
