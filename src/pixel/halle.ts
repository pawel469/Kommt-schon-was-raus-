// Die Halle: der Reiter Erfolge als Bücherwand. Oben stehen die Bücher, darunter liegt nur das eine, das gerade aufgeschlagen ist
import { Maler, url } from './bilder.ts';

export type Buch = 'freunde' | 'erfolge' | 'gaeste' | 'ruinen' | 'wesen' | 'natur' | 'album';
/** n von m; ruft: so vieles darin wartet auf eine Antwort */
export interface Band { id: Buch; name: string; n: number; m: number; ruft?: number; seite: () => string }
let auf: Buch | '' = ''; const stueck = new Map<string, string>();
/** Schlägt ein Buch auf, auf Wunsch gleich bei einem Eintrag */
export const schlageAuf = (id: string, bei = ''): void => { auf = id as Buch; if (bei) stueck.set(id, bei); };
/** Welcher Eintrag einer Wand gewählt ist. Gibt es den nicht (mehr), gilt sonst */
export const gewaehlt = (wand: string, l: string[], sonst = l[0] ?? ''): string => { const q = stueck.get(wand); return q && l.includes(q) ? q : sonst; };
export const waehle = (wand: string, id: string): void => { stueck.set(wand, id); };

const EINBAND: Record<Buch, string[]> = { freunde: ['#e07a80', '#b03a4a', '#74233a'], erfolge: ['#7c9ae0', '#3f5cae', '#283a78'], gaeste: ['#8cc46a', '#4a8a48', '#2c5a38'], ruinen: ['#b8a4d8', '#7a62a8', '#4c3a74'], wesen: ['#e0a05a', '#a8622c', '#6c3a1e'], natur: ['#6cc4b4', '#2f8a80', '#1c5a58'], album: ['#d8b878', '#9a7440', '#604428'] }, G = '#ffe07a', D = '#c9902c';
const ZEICHEN: Record<Buch, (m: Maler) => void> = {
  freunde: (m) => { m.r(9, 10, 4, 3, G).r(14, 10, 4, 3, G).r(8, 11, 11, 4, G).r(9, 15, 9, 1, G).r(10, 16, 7, 1, D).r(11, 17, 5, 1, D).r(12, 18, 3, 1, D); },
  erfolge: (m) => { m.r(10, 9, 7, 5, G).r(8, 10, 2, 3, D).r(17, 10, 2, 3, D).r(11, 14, 5, 1, D).r(13, 15, 1, 3, G).r(11, 18, 5, 1, D); },
  gaeste: (m) => { m.r(9, 9, 9, 10, D).r(10, 10, 7, 9, G).r(13, 10, 1, 9, D).p(12, 14, D).p(14, 14, D).r(10, 8, 7, 1, D); },
  ruinen: (m) => { m.r(8, 9, 11, 2, G).r(9, 11, 2, 7, G).r(13, 13, 2, 5, G).r(16, 11, 2, 7, D).r(8, 18, 11, 1, D); },
  wesen: (m) => { m.r(8, 9, 2, 3, G).r(17, 9, 2, 3, G).r(9, 11, 9, 6, G).r(10, 13, 2, 2, '#2a1b26').r(15, 13, 2, 2, '#2a1b26').r(10, 17, 1, 2, G).r(13, 17, 1, 2, G).r(16, 17, 1, 2, G); },
  natur: (m) => { m.r(12, 13, 4, 1, G).r(11, 14, 6, 4, G).r(12, 18, 4, 1, D).r(8, 11, 2, 3, G).r(11, 9, 2, 3, G).r(14, 9, 2, 3, G).r(17, 11, 2, 3, G); },
  album: (m) => { m.r(8, 9, 11, 10, '#fff6e4').r(9, 10, 9, 5, '#8ad0f0').r(9, 14, 9, 3, '#62ac3c').r(12, 12, 4, 3, '#d8604a').r(16, 10, 2, 2, G); },
};
const da = new Map<string, HTMLCanvasElement>();
/** 26 × 28, ein Buch von vorn. Ein volles Buch trägt ein goldenes Lesezeichen */
function buchbild(id: Buch, voll: boolean): HTMLCanvasElement {
  const k = id + voll, alt = da.get(k); if (alt) return alt; const m = new Maler(26, 30), [h, f, d] = EINBAND[id] as [string, string, string];
  m.r(3, 25, 20, 3, '#f4e4c0').r(3, 26, 20, 1, '#c8ac7c').r(2, 2, 21, 23, f).r(2, 2, 21, 1, h).r(2, 2, 4, 26, d).r(3, 2, 1, 25, f).r(22, 3, 1, 22, d).r(2, 6, 4, 1, D).r(2, 20, 4, 1, D).r(2, 27, 21, 1, d);
  for (const [x, y] of [[20, 3], [20, 22], [7, 3], [7, 22]] as const) m.r(x, y, 2, 2, D).p(x, y, G); if (voll) m.r(17, 24, 3, 5, G).r(19, 24, 1, 5, D).p(18, 28, d); m.g.translate(1, 0); ZEICHEN[id](m); m.g.translate(-1, 0); const c = m.rand().c; da.set(k, c); return c;
}
export function halle(l: Band[]): string {
  const w = l.find((q) => q.id === auf) ?? l[0]!;
  return `<div class="buecherwand">${l.map((q) => `<button data-buch="${q.id}" class="${q === w ? 'an' : ''}" aria-pressed="${q === w}"><img src="${url(buchbild(q.id, q.n >= q.m))}" alt=""><b>${q.name}</b><small>${q.id === 'album' ? q.n : `${q.n}/${q.m}`}</small>${q.ruft ? `<i>${q.ruft}</i>` : ''}</button>`).join('')}</div>` + w.seite();
}
/** Eine Reihe gerahmter Gesichter, darunter die Karte zum gewählten */
export const koepfe = (wand: string, l: { id: string; bild: string; name: string; unten?: string; ruft?: boolean }[], wahl: string): string => `<div class="koepfe">${l.map((q) => `<button data-wand="${wand}:${q.id}" class="${q.id === wahl ? 'an' : ''}" aria-pressed="${q.id === wahl}">${q.bild}<b>${q.name}</b>${q.unten ? `<small>${q.unten}</small>` : ''}${q.ruft ? '<i>!</i>' : ''}</button>`).join('')}</div>`;
