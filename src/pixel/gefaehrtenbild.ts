// Gefährten auf der Karte und im Porträt: jeder mit eigenem Kleid, Hut und Werkzeug
import { Maler, bootbild, leutebild, url } from './bilder.ts';
import { gesicht } from './szenen.ts';
import { freundIn, gefaehrteVon, wunschVon, wunschWeit } from './gefaehrten.ts';
import type { Spiel } from './regeln.ts';

const F = 16;
export const freundkopf = (id: string): HTMLCanvasElement => { const q = gefaehrteVon(id)!, [haut, haar, kleid, hut, hutfarbe, x] = q.sieht; return gesicht({ haut, haar, kleid, hut, hutfarbe, bart: x.includes('b'), lang: x.includes('l'), brille: x.includes('c') }); };
export const freundbild = (id: string): string => { const q = gefaehrteVon(id)!; return `<img class="marthe" src="${url(freundkopf(id))}" alt="${q.name}">`; };
/** Was jeder in der Hand hält, 7 breit und 14 hoch */
const DING: Record<string, readonly string[]> = {
  alwin: ['  bbb', ' b  s', 'b   s', 'b   s', 'b   s', ' b  s', '  bbb'], brida: [' ggggg', ' ggggg', '   b', '   b', '   b', '   b', '   b'], hinnerk: ['bsssss', 'b    s', 'b    s', 'b    f', 'b   ff', 'b    f', 'b'],
  mechthild: [' r y ', 'gygrg', ' ggg ', 'bbbbb', 'bobob', ' bbb '], jorinde: ['wwwwww', 'wrgggw', 'wggrbw', 'wgbbrw', 'wwwwww'], eira: ['  y  ', ' yoy ', ' oro ', ' ooo ', '  b  ', '  b  ', '  b  ', '  b  '], ingrun: ['ddddd', 'dgggd', 'ddddd', '  b  ', '  b  ', '  b  ', '  b  '], lorenz: ['  g  ', '  g  ', '  b  ', '  b  ', '  b  ', '  b  ', '  b  ', '  b  ', '  b  ', '  b  '],
};
const FARBE = { b: '#8a5230', s: '#e8e0d0', g: '#a8b8c8', f: '#6fb8e0', r: '#e85a4a', y: '#ffd95c', o: '#ff8a2f', w: '#fff2d0', d: '#5e6472' }, gemalt = new Map<string, HTMLCanvasElement>();
export function freundfigur(id: string, schritt: number): HTMLCanvasElement {
  const da = gemalt.get(id + schritt); if (da) return da; const q = gefaehrteVon(id)!, m = new Maler(20, 19), hand = new Maler(9, 13); hand.karte(1, 1, DING[id]!, id === 'mechthild' ? { ...FARBE, g: '#5f9e3a' } : id === 'jorinde' ? { ...FARBE, g: '#8ac050', b: '#6fb8e0' } : FARBE).rand();
  m.g.drawImage(leutebild(q.sieht[2], q.sieht[4], q.sieht[5].includes('l'), 0, false, false), 0, 2); if (q.sieht[5].includes('b')) m.r(4, 9, 5, 2, q.sieht[1]); m.g.drawImage(hand.c, 10, 5 + schritt); gemalt.set(id + schritt, m.c); return m.c;
}
/** Wo steht wer? Fußpunkt in Pixeln */
export function freundOrt(s: Spiel, ort: string): [number, number] | null { if (ort === 'neu') return [44.5 * F, 47.7 * F]; if (ort === 'burg') return [46.3 * F, 46.8 * F]; if (ort === 'schiff') return s.z.freunde.neu ? [675, 781] : [712, 757]; /* vor dem Tor, sonst stünde er hinter dem Brunnendach. Kommt jemand Neues, macht er Platz */ const h = s.z.haeuser.find((q) => q.id === +ort); return h ? [h.x * F + 6, (h.y + 2) * F + 5] : null; }
const orte = (s: Spiel): { id: string; ort: string }[] => [...(s.z.freunde.neu ? [{ id: s.z.freunde.neu.id, ort: 'neu' }] : []), ...s.z.freunde.da.filter((f) => f.ort)];
/** Wer steht unter der Maus und will etwas? */
export const freundBei = (s: Spiel, x: number, y: number): string | undefined => orte(s).find((q) => { const o = freundOrt(s, q.ort); return o && Math.abs(x - o[0]) < 11 && y > o[1] - 28 && y < o[1] + 3 && (q.ort === 'neu' || q.ort === 'burg' || q.ort === 'schiff' || wunschWeit(s, q.id) >= 1); })?.id;
export function legeFreunde(g: CanvasRenderingContext2D, leg: (y: number, f: () => void) => void, s: Spiel, t: number, farbe: string, winter: boolean, x0: number, y0: number, lb: number, lh: number): void {
  if (freundIn(s, 'schiff') && !s.schutz('drache')) leg(47, () => { g.fillStyle = '#1a203040'; g.fillRect(672, 757, 24, 3); g.drawImage(bootbild(farbe, winter, false, 0), 670, 737); }); // wo später die Armbrust steht, ist für das Boot kein Platz mehr
  for (const { id, ort } of orte(s)) {
    const o = freundOrt(s, ort); if (!o || o[0] < x0 - 20 || o[0] > x0 + lb + 20 || o[1] < y0 - 5 || o[1] > y0 + lh + 30) continue; const [x, y] = [Math.round(o[0]), Math.round(o[1])], ruft = ort === 'neu' || (!!wunschVon(s, id) && wunschWeit(s, id) >= 1);
    leg(ort === 'neu' || ort === 'burg' || ort === 'schiff' ? y / F : y / F - 1, () => {
      g.fillStyle = '#1a203050'; g.fillRect(x - 5, y - 2, 11, 3); g.drawImage(freundfigur(id, Math.floor(t * 2 + x) % 2), x - 6, y - 18);
      if (ruft) { const a = y - 30 + (Math.floor(t * 3) % 2); g.fillStyle = '#2a1b26'; g.fillRect(x - 2, a - 1, 5, 10); g.fillStyle = '#ffd048'; g.fillRect(x - 1, a, 3, 5); g.fillRect(x - 1, a + 6, 3, 2); }
    });
  }
}
