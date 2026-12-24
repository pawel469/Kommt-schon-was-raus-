// Führt durch die ersten Ziele: Wohin zeigt der Pfeil, welcher Knopf leuchtet?
import { DEF, ZIELE } from './daten.ts';
import type { Menge, Typ } from './daten.ts';
import { versperrt } from './huerden.ts';
import { LEHRZIELE, tippsAn } from './lehre.ts';
import { B, BERG, EICHE, FELS, TANNE } from './karte.ts';
import type { Haus, Spiel } from './regeln.ts';

export const HILFE_BIS = LEHRZIELE; // so viele Ziele lang
export interface Hinweis { feld?: [number, number]; knopf?: string; reiter?: string }
/** Nächster Baum oder Fels an der Burg, der gerade etwas hergibt */
function sammeln(s: Spiel, stein: boolean): Hinweis | null {
  let best: [number, number] | null = null, q = Infinity;
  for (const p of s.z.land) for (let k = 0; k < 100; k++) { const x = (p % 9) * 10 + (k % 10), y = ((p / 9) | 0) * 10 + ((k / 10) | 0), n = s.karte.natur[y * B + x]!; if (stein ? n !== FELS : n !== EICHE && n !== TANNE) continue; if (s.hausAuf(x, y) || s.inBurg(x, y) || s.leerBis(x, y)) continue; const d = Math.hypot(x - 45, y - 46); if (d < q) { q = d; best = [x, y]; } }
  return best ? { feld: [best[0] + 0.5, best[1] - (stein ? 0.2 : 0.6)] } : null;
}
const fehlt = (s: Spiel, m: Menge): Hinweis | null => (s.z.w.holz < (m.holz ?? 0) ? sammeln(s, false) : s.z.w.stein < (m.stein ?? 0) ? sammeln(s, true) : null);
function land(s: Spiel, berg = false): Hinweis | null {
  const fels = (p: number): boolean => { let n = 0; for (let k = 0; k < 100; k++) if (s.karte.boden[(((p / 9) | 0) * 10 + ((k / 10) | 0)) * B + (p % 9) * 10 + (k % 10)] === BERG) n++; return n > 12; };
  let best = -1, q = Infinity; for (let p = 0; p < 81; p++) if (s.kaufbar(p) && s.karte.fund[p] !== 3 && !versperrt(s, p)) { const d = Math.hypot((p % 9) - 4, ((p / 9) | 0) - 4) - (s.karte.fund[p] ? 0.5 : 0) - (berg && fels(p) ? 9 : 0); if (d < q) { q = d; best = p; } }
  if (best < 0) return null; const m = s.landPreis(best); return s.reicht(m) ? { feld: [(best % 9) * 10 + 5, ((best / 9) | 0) * 10 + (s.karte.fund[best] ? 6.2 : 4.4)] } : fehlt(s, m);
}
function bau(s: Spiel, t: Typ, gewaehlt: Typ | null): Hinweis | null {
  if (!s.offen(t)) return bau(s, DEF[t].nach!, gewaehlt); if (t !== 'haus' && s.arbeiter() + DEF[t].leute > s.leute()) return bau(s, 'haus', gewaehlt);
  const p = s.preis(t); if (!s.reicht(p)) return fehlt(s, p); const o = s.besterPlatz(t); if (!o) return land(s, DEF[t].boden === 'berg');
  return gewaehlt === t ? { feld: [o.x + 1, o.y + 1.25] } : { knopf: `[data-bau=${t}]`, reiter: 'bauen' };
}
export function hinweis(s: Spiel, gewaehlt: Typ | null, haus: Haus | null, ziel = s.z.ziel): Hinweis | null {
  if (!tippsAn(s) || s.z.lauf > 1 || ziel >= HILFE_BIS) return null; const w = ZIELE[ziel]!.wenn;
  if (w.a === 'ware') return sammeln(s, false); if (w.a === 'bau') return bau(s, w.t, gewaehlt); if (w.a === 'land') return land(s, ziel >= 16); // danach braucht man einen Berg für die Minen
  if (w.a === 'forsch') return { knopf: '[data-forsch]:not(:disabled)', reiter: 'forschung' };
  if (w.a === 'stufe') { let h: Haus | null = null; for (const q of s.z.haeuser) if (q.typ !== 'steinkreis' && (!h || q.st > h.st)) h = q; if (!h) return null; const p = s.stufenPreis(h); return !s.reicht(p) ? fehlt(s, p) : haus === h ? { knopf: '#haus [data-auf="1"]' } : { feld: [h.x + 1, h.y - 1] }; }
  if (w.a === 'mal') { const p = s.malPreis(); return p && s.reicht(p) ? { knopf: '[data-tu=mal]', reiter: 'grenze' } : null; }
  return null;
}
