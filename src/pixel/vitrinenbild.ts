// Der Schaukasten vor dem Grenzmal und die Trophäen an der Burgmauer, jedes Stück im Kleinen von Hand gesetzt
import { FUNDE } from './hafen.ts';
import { Maler } from './maler.ts';
import type { Spiel } from './regeln.ts';
import { KASTEN, MAUERPLATZ, kastenDa } from './vitrine.ts';

const F = 16, T: Record<string, string> = { G: '#f6be35', L: '#fff1a0', D: '#b8741f', W: '#ffffff', c: '#fff2d0', r: '#d8432f', R: '#ff8a6a', b: '#3f9fd0', g: '#6fc4a8', t: '#c4f4e4', p: '#f4a8bc', q: '#c8648a', s: '#8fa4bd', S: '#d8e8f4', z: '#566783', k: '#2a1b26', h: '#b07a4a', H: '#7a4428', n: '#4f8a74', o: '#ff8a2f', v: '#a86ae0', V: '#e0b8ff', l: '#8ac844', e: '#4f8f3c', i: '#a8e4ff', a: '#a8a4aa', E: '#6a6474', u: '#3c3768', U: '#8a82d0' };
/** 6 × 6 */
const FUND: Record<string, readonly string[]> = {
  flasche: ['  hh  ', '  tt  ', ' tggg ', ' tccg ', ' tccg ', ' gggg '], kompass: [' GGGG ', 'GcrcLG', 'GcrccG', 'GccbcG', 'GccbcD', ' DDDD '], muschel: ['  pp  ', ' cpqp ', 'cpqpqp', 'cpqpqp', ' pqpq ', '  qq  '], krone: ['      ', 'G GG G', 'G GG G', 'GLGGLG', 'GbGrGb', 'DDDDDD'],
  anker: ['  SS  ', '  sz  ', ' ssss ', '  sz  ', 's sz s', ' szzz '], glocke: ['  DD  ', ' LGGn ', ' LGGn ', ' LGGn ', 'LGGGGD', '  HH  '], stern: ['  LL  ', '  LL  ', 'LLWWGG', ' LWGG ', ' GGGG ', 'GD  DG'], schluessel: [' RR   ', 'R  h  ', 'R  h  ', ' hhh  ', '   Hh ', '   HhH'],
  fernrohr: ['    GG', '   hhG', '  Ghh ', ' hhG  ', 'hhH   ', 'GH    '], ei: ['  WW  ', ' WWtt ', ' Wntt ', 'WWttng', 'ttnttg', ' tggg '], maske: [' cccc ', 'ckcckc', 'cccccc', 'crrrrh', ' cRRh ', '  hh  '], uhr: ['HhhhhH', ' SLLS ', '  LL  ', '  LS  ', ' SLGS ', 'HhhhhH'],
};
/** 9 × 8 */
const TROPH: Record<string, readonly string[]> = {
  dornen: ['  l e l  ', ' le   el ', 'le     el', 'e  r    e', 'le     el', ' el   le ', '  l e l  ', '         '], woelfe: ['h       h', ' h     h ', '  hGGGh  ', '   SSs   ', '   WSs   ', '    WSs  ', '     WS  ', '      W  '], riese: [' Saa aaE ', 'SaaaaaaaE', 'SaaRRaaaE', 'aaRooRaaE', ' aaRRaaE ', '  aaaaE  ', '   aaE   ', '    E    '], hain: [' ll   ll ', 'llle elll', ' lle ell ', '    h    ', ' RRRRRRR ', '  RrrrH  ', '  RrrrH  ', '  rrrHH  '],
  hummel: [' hhhhhhh ', '  GGGGG  ', ' LGGGGGD ', ' LGcccGD ', ' LGcGcGD ', ' LGcccGD ', ' GGGGGDD ', '  DDDDD  '], keiler: ['  LLLLL  ', ' LLGGGGG ', 'LGGLGGGDD', 'GGGGGLGGD', '   ccc   ', '   cch   ', '   cch   ', '  ecchl  '], krake: ['     WW  ', '    WW   ', '  UUW    ', '  uuu    ', ' Uuuuu   ', 'UuuuuuU  ', 'Uuuuuuu  ', ' uuuuu   '], wurm: [' hhhhhhh ', '  SLLLS  ', '   SLS   ', '    L    ', '   SLS   ', '  SLLLS  ', '  LLLLL  ', ' hhhhhhh '],
  baer: ['    i    ', ' i  W  i ', '  i W i  ', '   WWW   ', 'iWWWWWWWi', '   WWW   ', '  i W i  ', ' i  i  i '], krabbe: [' p q p q ', 'pp q p qp', 'ppqqpqqpq', ' uuuuuuu ', ' uuWWuuu ', ' ppWSppq ', 'pppppppqq', '  ppqqq  '], schlange: ['    V    ', '  V Vv   ', '  Vv v V ', ' EVv vVv ', 'EaVvvvvaE', 'Saaaaaaa ', 'aaaaaaaEE', ' aaaEEE  '], molch: ['    L    ', '  L oL   ', ' Lo oo L ', ' oorrooo ', 'GGGGGGGGG', ' DGGGGGD ', '   DDD   ', '  GGGGD  '],
  spinne: ['hhhhhhhhh', 'hS  S  Sh', 'h S S S h', 'hSSSVSSSh', 'h S S S h', 'hS  S  Sh', 'h   S   h', 'hhhhhhhhh'], wal: ['     ppp ', '    pqqqp', '    pqqqp', '   cpqqp ', '  chcpp  ', ' chch    ', 'hch      ', 'h        '], rabea1: ['      UU ', '     UuU ', '    UuuU ', '   UuUu  ', '  UuUu   ', '  uUu    ', ' cuu     ', 'c        '], vogel: ['  hhhhh  ', '   SSS   ', '  SuuLS  ', ' SuuLLuS ', ' SuLLLuS ', ' SuuLuuS ', ' SuLuuuS ', '  SSSSS  '],
  rabea2: ['     L o ', '    oLoo ', '    orLo ', '    hor  ', '   h     ', '  h      ', 'rh       ', 'rr       '], rabea3: ['  VVv    ', ' VvSSSs  ', ' vSSssss ', ' vSsssszz', ' SSkkkkz ', ' Ssssskz ', ' Ss   sz ', '  s   z  '],
};
const da = new Map<string, HTMLCanvasElement>(), merke = (k: string, f: () => HTMLCanvasElement): HTMLCanvasElement => { let c = da.get(k); if (!c) { c = f(); da.set(k, c); } return c; };
/** Brettertisch mit drei Fächerreihen und kleinem Dach, 33 × 34. Leere Fächer sind dunkel, nur der Nagel wartet schon */
const kasten = (funde: string[], winter: boolean): HTMLCanvasElement => merke('k' + winter + FUNDE.map((f) => +funde.includes(f.id)).join(''), () => {
  const m = new Maler(33, 34), dach = winter ? ['#ffffff', '#dce8f0', '#b8ccdc'] : ['#d98a5a', '#b8623c', '#8a4030']; m.r(4, 28, 3, 5, T.H!).r(26, 28, 3, 5, T.H!).r(4, 28, 1, 5, T.h!).r(26, 28, 1, 5, T.h!);
  m.r(1, 5, 31, 24, T.h!).r(1, 28, 31, 1, T.H!).r(31, 5, 1, 24, T.H!).r(3, 1, 27, 1, dach[0]!).r(2, 2, 29, 1, dach[1]!).r(1, 3, 31, 1, dach[1]!).r(1, 4, 31, 1, dach[2]!);
  FUNDE.forEach((f, i) => { const x = 3 + (i % KASTEN.spalten) * KASTEN.zelle, y = 6 + ((i / KASTEN.spalten) | 0) * KASTEN.zelle; m.r(x, y, 6, 6, '#3a2c44'); if (funde.includes(f.id)) m.karte(x, y, FUND[f.id]!, T); else m.r(x + 2, y + 2, 2, 1, '#6a5672').p(x + 2, y + 3, '#57455f'); }); return m.rand().c;
});
/** Trophäe auf einem flachen Stein, 13 × 16 */
const stein = (id: string): HTMLCanvasElement => merke('t' + id, () => new Maler(13, 16).karte(2, 1, TROPH[id]!, T).r(2, 10, 9, 1, '#f0ecf0').r(2, 11, 9, 1, '#b4aebc').r(1, 12, 11, 1, '#d8d4dc').r(1, 13, 11, 2, '#8a8494').rand().c);

export function legeVitrine(g: CanvasRenderingContext2D, leg: (y: number, f: () => void) => void, s: Spiel, winter: boolean): void {
  if (kastenDa(s)) { const x = KASTEN.links - 2, y = (KASTEN.y + 1) * F; leg((y - 2) / F, () => { g.fillStyle = '#1a203040'; g.fillRect(x + 2, y - 3, 31, 3); g.drawImage(kasten(s.z.hafen.funde, winter), x, y - 34); }); }
  s.z.schatz.auf.forEach((id, i) => { const q = MAUERPLATZ[i]; if (q) leg(q[1] / F, () => { g.fillStyle = '#1a203040'; g.fillRect(q[0] - 6, q[1] - 2, 13, 3); g.drawImage(stein(id), q[0] - 6, q[1] - 15); }); });
}
