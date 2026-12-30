// Bilder zu eigenart.ts: feste Hügel, Fischschwärme und die neun Inselsteine
import { Maler } from './bilder.ts';
import { HUEGEL_B, STEINE, aufHuegel, betrifft, orte, ortsKraft, vertreibt } from './eigenart.ts';
import { DEF } from './daten.ts';
import type { Typ } from './daten.ts';
import { stueckVon, zufall } from './karte.ts';
import { INSELN } from './reich.ts';
import type { Spiel } from './regeln.ts';
import { legeQuellen, nordkreise, nordschild, nordwort, quellspruch } from './eigenart-nordbild.ts';
import { adernumriss, aderschild, aderspruch, aderwort, legeAdernglanz } from './eigenart-steinbild.ts';
import { landkreise, landname, landspruch, landwort, legeLandort } from './eigenartbild-land.ts';

const F = 16, da = new Map<string, HTMLCanvasElement>(), merke = (k: string, neu: () => HTMLCanvasElement): HTMLCanvasElement => { let c = da.get(k); if (!c) da.set(k, (c = neu())); return c; };
/** Ein flacher Buckel mit steinernem Rand, darauf trockenes Gras. Im Winter liegt Schnee darauf */
const huegelbild = (v: number, winter: boolean): HTMLCanvasElement => merke('h' + v + winter, () => {
  const b = HUEGEL_B * F + 8, h = HUEGEL_B * F + 12, m = new Maler(b, h), gras = winter ? ['#ffffff', '#e2ecf6', '#b8cce0'] : ['#ece08c', '#d2c468', '#a89a4c'], fels = ['#d8d0c0', '#a39a9c', '#5f586a'], mx = b / 2, my = h / 2 - 3, rx = b / 2 - 1, ry = h / 2 - 5;
  const in_ = (x: number, y: number, k: number): boolean => { const w = Math.atan2(y - my, x - mx), r = 1 + Math.sin(w * 5 + v * 2) * 0.03; return Math.abs((x - mx) / (rx * r * k)) ** 3.4 + Math.abs((y - my) / (ry * r * k)) ** 3.4 < 1; };
  for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) { if (in_(x, y, 0.985)) { const n = zufall(x >> 1, y >> 1, v + 5), l = (mx - x) / rx + (my - y) / ry; m.p(x, y, n > 0.93 ? gras[0]! : n < 0.06 || !in_(x + 2, y + 2, 0.97) ? gras[2]! : l > 1 && n > 0.6 ? gras[0]! : gras[1]!); } else if (in_(x, y - 6, 0.985)) { const s = (x + ((y >> 2) % 2) * 4) % 8; m.p(x, y, s === 0 || y % 4 === 0 ? fels[2]! : s < 3 ? fels[0]! : fels[1]!); } }
  return m.rand('#33402e').c;
});
const FARBE: Record<string, readonly [string, string]> = { bluete: ['#ffb0d0', '#e0628e'], wald: ['#9fdc5a', '#4f9f3c'], moor: ['#ffb27a', '#c8683a'], duenen: ['#ffe88a', '#e0a830'], nord: ['#ffffff', '#9fd0ff'], ring: ['#a8fff0', '#2fb8b0'], stein: ['#ffffff', '#a8a0b0'], feuer: ['#ffc060', '#e8452e'], grotte: ['#e8c8ff', '#a868f0'] };
/** Sieben mal sieben Punkte, das Zeichen der Insel */
const ZEICHEN: Record<string, readonly string[]> = {
  bluete: ['..aaa..', '.abbba.', 'ab.a.ba', 'abaaaba', 'ab.a.ba', '.abbba.', '..aaa..'], wald: ['...a...', '..aab..', '.aaabb.', '..aab..', '.aaabb.', 'aaaabbb', '...b...'], moor: ['aaabaaa', 'aaabaaa', 'bbbbbbb', 'abaaaba', 'abaaaba', 'bbbbbbb', 'aaabaaa'],
  duenen: ['...a...', '.a.a.a.', '..aaa..', 'aaaaaaa', '..aab..', '.a.b.b.', '...b...'], nord: ['...a...', '.a.a.a.', '..aba..', 'aabbbaa', '..aba..', '.a.a.a.', '...a...'], ring: ['.......', '..aaa.a', '.aaaaba', 'aba.bb.', '.aaaabb', '..bbb.b', '.......'],
  stein: ['...a...', '...ab..', '..aab..', '..aabb.', '.aaabb.', '.aaabbb', 'aaaabbb'], feuer: ['...a...', '..aa...', '..aab.a', '.aabbaa', '.abbbba', '.abaabb', '..aabb.'], grotte: ['...a...', '..aab..', '.aaabb.', 'aaaabbb', '.aaabb.', '..aab..', '...b...'],
};
const steinbild = (id: string, winter: boolean): HTMLCanvasElement => merke('s' + id + winter, () => {
  const m = new Maler(22, 34), f = FARBE[id]!, s = ['#efe6d2', '#c4b8a8', '#8c8290', '#5f5870'];
  m.ball(11, 29, 9, 3.5, winter ? ['#ffffff', '#dfeaf4', '#a8bcd4'] : ['#b8b0a4', '#8a828a', '#5a5464'], 0.5, 3); for (let y = 3; y < 29; y++) { const e = y < 6 ? 6 - y : 0; m.r(4 + e, y, 14 - e * 2, 1, s[1]!).r(4 + e, y, 2, 1, s[0]!).r(15 - e, y, 3, 1, s[2]!); } m.r(7, 3, 8, 1, s[0]!).r(4, 26, 14, 1, s[3]!).r(5, 7, 12, 1, s[2]!);
  m.r(6, 11, 10, 10, '#4a4058').karte(8, 13, ZEICHEN[id]!, { a: f[0], b: f[1] }).r(5, 23, 12, 2, f[1]).r(5, 23, 12, 1, f[0]); if (!winter) m.r(3, 25, 2, 4, '#6a9a3c').r(17, 27, 2, 2, '#8fb84c').r(4, 24, 1, 2, '#9fcc5a'); else m.r(6, 2, 10, 2, '#ffffff');
  return m.rand().c;
});
/** Wie der besondere Ort heißt, der diesem Betrieb hier hilft */
export const ortsname = (s: Spiel, t: Typ, x: number, y: number): string => (ortsKraft(s, t, x, y) <= 1 ? '' : s.z.insel === 'nord' ? 'Warmer Boden' : s.z.insel === 'stein' ? 'Goldader' : s.z.insel === 'wald' ? 'Urbaum' : s.z.insel === 'duenen' ? 'Karawane' : aufHuegel(s, x, y) ? 'Fester Hügel' : t === 'fischer' && s.z.insel === 'ring' ? 'Fischschwarm' : 'Inselstein');
/** Beim Bauen steht das unter der Prozentzahl: ob der Platz an einem besonderen Ort liegt oder dort etwas verdirbt */
export const ortswort = (s: Spiel, t: Typ, x: number, y: number): { text: string; gut: boolean } | null => { const w = landwort(orte(s), t, x, y); if (w) return w; if (vertreibt(s, t, x, y)) return { text: 'Vertreibt die Fische', gut: false }; const a = aderwort(s, t, x, y); if (a) return a; const n = nordwort(s, t, x, y) || ortsname(s, t, x, y); return n ? { text: n, gut: true } : null; };
/** Wer einen Inselstein antippt, erfährt, wem er hilft */
export function steinspruch(s: Spiel, wx: number, wy: number): string | null {
  const w = landspruch(s, orte(s), wx, wy); if (w) return w; const o = orte(s).find((q) => q.art === 'stein' && s.mein(q.x, q.y) && Math.abs(wx - q.x * F - 8) < 11 && wy > q.y * F - 18 && wy < q.y * F + 16); if (!o) return quellspruch(s, wx, wy) ?? aderspruch(s, wx, wy);
  return `Stein von: ${INSELN.find((q) => q.id === o.id)!.name}. Er hilft: ${STEINE.find((q) => q.id === o.id)!.hilft.map((t) => DEF[t].name).join(', ')}`;
}
/** Was auf dem Schild von neuem Land steht: Ein Stein oder ein Schwarm lohnt den Kauf */
export function ortsschild(s: Spiel, p: number): string | null { const o = orte(s).find((q) => stueckVon(q.x, q.y) === p); return !o ? nordschild(s, p) ?? aderschild(s, p) : o.art === 'urbaum' || o.art === 'oase' ? landname(o) : o.art === 'stein' ? `Stein für ${DEF[STEINE.find((q) => q.id === o.id)!.hilft[0]!].name}` : o.art === 'schwarm' ? 'Fischschwarm' : 'Fester Hügel'; }
export type Matt = (b: HTMLCanvasElement, p: number) => HTMLCanvasElement | null;
/** Hügel und Schwärme liegen flach, ein Stein steht zwischen den Häusern. matt macht fremdes Land blasser und lässt weg, was man noch nicht sieht */
export function legeOrte(g: CanvasRenderingContext2D, leg: (y: number, f: () => void) => void, s: Spiel, t: number, ruhig: boolean, winter: boolean, x0: number, y0: number, lb: number, lh: number, matt: Matt): void {
  legeQuellen(g, leg, s, t, ruhig, x0, y0, lb, lh, matt); legeAdernglanz(g, s, t, ruhig, x0, y0, lb, lh, (p) => s.z.land.includes(p));
  orte(s).forEach((o, i) => {
    const x = o.x * F, y = o.y * F; if (x < x0 - 80 || y < y0 - 80 || x > x0 + lb + 60 || y > y0 + lh + 60) return; const p = stueckVon(o.x, o.y);
    if (o.art === 'urbaum' || o.art === 'oase') { legeLandort(g, leg, s, o, i, t, ruhig, winter, matt); return; }
    if (o.art === 'huegel') { const b = matt(huegelbild(i % 3, winter), p); if (b) g.drawImage(b, x - 4, y - 3); return; }
    if (o.art === 'stein') { const b = matt(steinbild(o.id, winter), p); if (b) leg(o.y, () => g.drawImage(b, x - 3, y + 15 - b.height)); return; }
    if (!matt(steinbild('ring', false), p)) return; const mx = x + 8, my = y + 8, u = ruhig ? i * 2 : t;
    if (o.trueb) { for (let n = 0; n < 46; n++) { const w = zufall(n, i, 81) * 6.3, r = Math.sqrt(zufall(n, i, 82)) * 25, b = 5 + zufall(n, i, 83) * 10; g.fillStyle = n % 3 ? '#8a6848a0' : '#a8845ca0'; g.fillRect(Math.round(mx + Math.cos(w) * r - b / 2 + Math.sin(u * 0.4 + n) * 1.5), Math.round(my + Math.sin(w) * r * 0.75), Math.round(b), 2); } return; }
    for (let n = 0; n < 9; n++) { // sie ziehen im Kreis, jeder auf seiner Bahn
      const w = u * 0.5 + n * 0.7 + i, r = 9 + zufall(n, i, 84) * 11, a = Math.round(mx + Math.cos(w) * r), b = Math.round(my + Math.sin(w) * r * 0.62), v = Math.sin(w) > 0 ? 1 : -1, hell = Math.sin(u * 1.3 + n * 2.1) > 0.86; g.fillStyle = hell ? '#ffffff' : n % 3 ? '#17566f' : '#e8743a'; g.fillRect(a - 3, b, 6, 2); g.fillRect(a - 2, b - 1, 4, 4); g.fillRect(a - v * 5 - (v < 0 ? 1 : 0), b - 1, 2, 1); g.fillRect(a - v * 4 - (v < 0 ? 1 : 0), b, 2, 2); g.fillRect(a - v * 5 - (v < 0 ? 1 : 0), b + 2, 2, 1);
    }
    g.fillStyle = '#e4fffa'; for (let n = 0; n < 4; n++) { const k = (u * 0.35 + n / 4) % 1; g.globalAlpha = 0.7 * (1 - k); g.fillRect(Math.round(mx - 14 + n * 9), Math.round(my - 13 + zufall(n, i, 85) * 24), 2 + Math.round(k * 5), 1); } g.globalAlpha = 1;
  });
}
/** Beim Bauen: So weit reichen Schwärme und Steine, die dieses Gebäude angehen. Rot heißt, dass eine Lehmgrube dort Fische vertreibt */
export function zeigeReichweite(g: CanvasRenderingContext2D, s: Spiel, t: Typ, sieht: (p: number) => boolean): void {
  const punkt = (x: number, y: number, f: string): void => { x = Math.round(x / 2) * 2; y = Math.round(y / 2) * 2; g.fillStyle = '#2a2233'; g.fillRect(x - 2, y - 2, 4, 4); g.fillStyle = f; g.fillRect(x - 1, y - 1, 2, 2); };
  for (const [x, y, weit, f] of nordkreise(s, t)) if (sieht(stueckVon(x, y))) for (let k = 0, n = Math.round(weit * 5) * 2; k < n; k++) punkt((x + Math.cos(k / n * Math.PI * 2) * weit) * F, (y + Math.sin(k / n * Math.PI * 2) * weit) * F, f); adernumriss(s, t, sieht, punkt);
  landkreise(g, orte(s), t, sieht); for (const [o, weit] of betrifft(s, t)) { if (!sieht(stueckVon(o.x, o.y))) continue; const n = Math.round(weit * 5) * 2, hell = t === 'lehmgrube' && o.art === 'schwarm' ? '#ff9a8a' : '#fff6d0';
    for (let k = 0; k < n; k++) { const w = k / n * Math.PI * 2, x = Math.round((o.x * F + 8 + Math.cos(w) * weit * F) / 2) * 2, y = Math.round((o.y * F + 8 + Math.sin(w) * weit * F) / 2) * 2; g.fillStyle = '#2a2233'; g.fillRect(x - 2, y - 2, 4, 4); g.fillStyle = hell; g.fillRect(x - 1, y - 1, 2, 2); } }
}
