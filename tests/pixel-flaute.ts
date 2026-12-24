// Zeigt auf der ersten Insel jede Strecke, in der lange nichts Neues kommt, und worauf der Spieler dabei wartet.
// node tests/pixel-flaute.ts [Saat] [ab Sekunden]
import { ZIELE } from '../src/pixel/daten.ts'; import { Spiel, neuerStand } from '../src/pixel/regeln.ts'; import { wehre, zug } from './pixel-tempo.ts';
export interface Luecke { ab: number; dauer: number; ziel: string; kaeufe: number; stand: string }
export function luecken(saat: number, ueber = 120): { l: Luecke[]; min: number } {
  const s = new Spiel(neuerStand(saat)), l: Luecke[] = []; let t = 0, neu = 0, marke = '', kauf = 0, kaeufe = 0;
  while (!(s.wegFrei() && s.ertrag() >= 8) && t < 14400) {
    if (s.z.kampf?.tobt) wehre(s, 4); if (t % 5 === 0) zug(s, t < 600 ? 3 : t % 2); for (let i = 0; i < 2; i++) s.schritt(0.5); s.sekunde(); t++;
    const z = s.z, st = z.haeuser.reduce((a, h) => a + h.st, 0) + z.haeuser.length; if (st !== kauf) { kauf = st; kaeufe++; }
    const m = [z.ziel, z.mal, z.land.length, z.forsch.length, z.zaehl.auftrag, z.zaehl.fall, z.erfolge.length, z.zaehl.gast, z.zier.da.length, z.freunde.da.length, z.freunde.da.map((f) => f.kap).join(''), (z.ruine?.st ?? 0) + (z.ruine?.wahl ? 1 : 0)].join();
    if (m !== marke) { if (t - neu > ueber) l.push({ ab: neu, dauer: t - neu, ziel: `${z.ziel} ${ZIELE[z.ziel]?.text ?? ''}`, kaeufe, stand: `${marke} -> ${m} | Lauf ${z.lauf} Häuser ${z.haeuser.length} Leute ${s.arbeiter()}/${s.leute()} ${Object.entries(z.w).filter(([, n]) => n >= 1).map(([w, n]) => w + ' ' + Math.round(n) + '(' + (s.rate[w as never] as number).toFixed(1) + ')').join(' ')}` }); marke = m; neu = t; kaeufe = 0; }
  }
  return { l, min: t / 60 };
}
if (process.argv[1]?.endsWith('pixel-flaute.ts')) { const e = luecken(+(process.argv[2] ?? 1), +(process.argv[3] ?? 120)); for (const q of e.l) console.log(`${(q.ab / 60).toFixed(1).padStart(5)} min  ${String(q.dauer).padStart(4)} s  ${q.kaeufe} Käufe  Ziel ${q.ziel}\n       ${q.stand}`); console.log(`Saat ${process.argv[2] ?? 1}: ${e.min.toFixed(0)} min, ${e.l.length} Strecken`); }
