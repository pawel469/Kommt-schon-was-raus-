// Die erste Insel erinnert sich: Nach einer Niederlage beginnt man auf derselben Insel, aber das Naturwesen hat sie verändert, und vom alten Dorf stehen noch Grundmauern.
// Nichts davon meldet sich. Es verschiebt nur, wo welches Haus gut steht, und im Burghof zeigt eine Strohpuppe, gegen wen man übt
import { ERSTE, GEGNER, WEHR } from './gegner.ts';
import { B, BLUME, BUSCH, EICHE, FELS, GRAS, MITTE, REIHE, STK, TANNE, stueckVon, vorMal, zufall } from './karte.ts';
import type { Spiel, Stand } from './regeln.ts';

/** nr: gegen wen die Insel verloren ging, der Reihe nach; mauern: Ecken der Häuser des letzten Dorfs */
export interface Spuren { nr: number[]; mauern: [number, number][] }
export const neueSpuren = (): Spuren => ({ nr: [], mauern: [] });
const HOECHSTENS = 4, MAUERN = 40, WEITE = 5.2, HAIN_MIND = 4; // eine Spur je Himmelsrichtung; so viele Bäume und Felsen bleiben auf dem Startstück
const ORTE: [number, number][] = [[39, 43], [51, 43], [45, 39], [45, 51]];

/** Was beim Neuanfang bleibt: nur nach einer Niederlage auf derselben ersten Insel */
export function erbeSpuren(a: Stand, saat: number, insel: string): Spuren {
  if (!a.kampf?.aus || a.insel || insel || a.saat !== saat) return neueSpuren();
  return { nr: [...a.spuren.nr, a.kampf.nr].slice(-HOECHSTENS), mauern: a.haeuser.slice(0, MAUERN).map((h) => [h.x, h.y]) };
}
/** In welche Himmelsrichtung jede Spur fällt: dorthin, wo am meisten Wiese liegt, jede nur einmal */
export function spurorte(s: Spiel): { nr: number; x: number; y: number }[] {
  const frei = ORTE.map(([x, y], i) => { let n = zufall(i, 91, s.z.saat); for (let b = y - 5; b <= y + 5; b++) for (let a = x - 5; a <= x + 5; a++) if (s.karte.boden[b * B + a] === GRAS) n++; return { x, y, n }; }).sort((a, b) => b.n - a.n);
  return s.z.spuren.nr.map((nr, i) => ({ nr, x: frei[i % 4]!.x, y: frei[i % 4]!.y }));
}
/** Verändert die frische Karte. Nur Wiese, nie Burg, Burghof oder Ruine. Wölfe treten den Wald nieder, der Riese lässt Felsen liegen, der Hain Bäume und das Dornenmaul Beerenbüsche */
export function legeSpuren(s: Spiel): void {
  const { boden, natur } = s.karte, daheim = (x: number, y: number): boolean => stueckVon(x, y) === MITTE;
  const uebrig = (stein: boolean): number => { let n = 0; for (let i = 0; i < STK * STK; i++) { const q = natur[(((MITTE / REIHE) | 0) * STK + ((i / STK) | 0)) * B + (MITTE % REIHE) * STK + (i % STK)]!; if (stein ? q === FELS : q === EICHE || q === TANNE) n++; } return n; };
  spurorte(s).forEach(({ nr, x: X, y: Y }, i) => {
    for (let y = Y - 6; y <= Y + 6; y++) for (let x = X - 6; x <= X + 6; x++) {
      const k = y * B + x, z = zufall(x, y, s.z.saat + 401 + i * 7), n = natur[k]!, hier = daheim(x, y); if (boden[k] !== GRAS || s.inBurg(x, y) || s.imHof(x, y) || Math.hypot(x - X, y - Y) + zufall(x, y, 402) * 1.6 > WEITE) continue;
      if (nr === 1) { if (n && n !== BLUME && z < (hier ? 0.6 : 0.92) && !(hier && (n === FELS ? uebrig(true) : n === BUSCH ? 9 : uebrig(false)) <= HAIN_MIND)) natur[k] = z < 0.12 ? BLUME : 0; } else if ((!n || n === BLUME) && z < (hier ? 0.15 : 0.3)) natur[k] = nr === 0 ? BUSCH : nr === 2 ? FELS : vorMal(x, y) ? n : z < 0.09 ? TANNE : EICHE;
    }
  });
}
/** Gegen wen geübt wird: das Wesen, das zuletzt gewonnen hat, solange es in diesem Anlauf noch nicht bezwungen ist */
export const uebung = (s: Spiel): number => { const n = s.z.spuren.nr.at(-1) ?? -1; return n >= s.z.wacht && !s.z.insel && !s.z.wegfrei ? n : -1; };
/** Was die Strohpuppe erzählt, wenn man sie antippt */
export const RAT: string[] = [
  'So sah das Dornenmaul aus. Reiß erst die Ranken ab, dann schlag zu. In einem großen Dorf helfen mehr Leute mit.',
  'So sprangen die Frostwölfe. Triff den Wolf, solange er in der Luft ist. Eine ausgebaute Burg hält länger durch.',
  'Der Steinriese war größer und nicht aus Stroh. Drei Schläge zerlegen seinen Felsen. Gegen harte Haut helfen scharfe Klingen.',
  'So stand der Alte Hain da. Zieh jeden Setzling gleich heraus, sonst heilt er den Hain. Harte Rinde braucht scharfe Klingen.',
];
/** Welcher Zweig der Wehr gegen das Wesen, das zuletzt gewonnen hat, je Grenzstein am meisten bringt. Nur, was schon wachsen kann */
export function bestWehr(s: Spiel): string {
  const nr = s.z.rueck?.gegen ?? -1, e = s.z.erbe; if (nr < 0 || nr >= ERSTE) return ''; const jetzt = s.aussicht(nr); let best = '', q = 0;
  for (const id of WEHR) { if (s.erbeFehlt(id)) continue; const war = e[id]; e[id] = (war ?? 0) + 1; const plus = s.aussicht(nr) - jetzt; if (war === undefined) delete e[id]; else e[id] = war; const w = plus / s.erbePreis(id); if (w > q) { q = w; best = id; } }
  return best;
}
export const WEHRRAT: Record<string, string> = { klinge: 'Gegen dieses Wesen helfen dir jetzt Klingen am meisten.', turm: 'Gegen dieses Wesen helfen dir jetzt Bogenschützen am meisten.', wall: 'Gegen dieses Wesen helfen dir jetzt Mauern am meisten.' };
/** Alte und beschädigte Spielstände */
export function heileSpuren(q: unknown): Spuren {
  const a = q as Partial<Spuren> | null | undefined, ganz = (n: unknown, bis: number): boolean => Number.isInteger(n) && (n as number) >= 0 && (n as number) < bis;
  return { nr: Array.isArray(a?.nr) ? a.nr.filter((n) => ganz(n, ERSTE) && !!GEGNER[n]).slice(-HOECHSTENS) : [], mauern: Array.isArray(a?.mauern) ? a.mauern.filter((m) => Array.isArray(m) && m.length === 2 && ganz(m[0], B - 1) && ganz(m[1], B - 1)).slice(0, MAUERN) : [] };
}
