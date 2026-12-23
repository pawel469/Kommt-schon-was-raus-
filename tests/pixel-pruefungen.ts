// Misst, wie lange der Testspieler für jeden Rang der Prüfungen braucht: node tests/pixel-pruefungen.ts [Prüfung oder alle] [Volk] [Minuten]
import { Spiel, kurz, neuerStand } from '../src/pixel/regeln.ts'; import type { Typ } from '../src/pixel/daten.ts';
import { PRUEFUNGEN, naechsterRang, pruefStand, trittAn } from '../src/pixel/pruefungen.ts'; import { meide, zug } from './pixel-tempo.ts';
/** Was ein Mensch mit diesem Ziel vor Augen täte: Leute holen */
function strebe(s: Spiel, id: string): void {
  if (id === 'land' && s.zahl('markt')) { const h = s.z.haeuser.filter((q) => q.typ === 'haus').sort((a, b) => a.st - b.st)[0], o = s.reicht(s.preis('haus')) ? s.besterPlatz('haus') : null; if (o) s.baue('haus', o.x, o.y); else if (h) s.werteAuf(h); }
  if (id === 'kassen' && s.z.zeit > 120) { const h = s.z.haeuser.filter((q) => q.typ === 'haus').sort((a, b) => b.st - a.st)[0]; if (h) s.werteAuf(h); }
}
/** Spielt eine Prüfung durch alle Ränge. Ergebnis: Minuten bis zu jedem bestandenen Rang */
export function pruefe(id: string, volk: number, minuten: number, sag: (min: number, hat: number) => void = () => {}): { min: number[]; s: Spiel } {
  const s = new Spiel(neuerStand(5)), min: number[] = []; s.z.reich = ['bluete', 'wald', 'moor']; const g = trittAn(s, id, volk); if (g) throw new Error(g);
  meide.clear(); if (id === 'daecher') for (const t of ['hof', 'fischer', 'jagdhuette', 'traeger', 'markt'] as Typ[]) meide.add(t); // hier zählt nur der Weg zu den Brettern
  for (let t = 1; t <= minuten * 60 && min.length < 3; t++) {
    strebe(s, id); if (t % 2) zug(s, t < 600 ? 3 : 1); for (let i = 0; i < 2; i++) s.schritt(0.5); s.sekunde(); if (t % 120 === 0) sag(t / 60, pruefStand(s).hat);
    if (s.z.pruef!.fertig) { min.push(Math.round(t / 6) / 10); naechsterRang(s); }
  }
  meide.clear(); return { min, s };
}
if (process.argv[1]?.endsWith('pixel-pruefungen.ts')) for (const p of PRUEFUNGEN) if (!process.argv[2] || process.argv[2] === 'alle' || process.argv[2] === p.id) {
  const weg: string[] = [], volk = +(process.argv[3] ?? 0), e = pruefe(p.id, volk, +(process.argv[4] ?? 24), (m, h) => weg.push(`${m}:${kurz(h)}`)); console.log(`${p.id.padEnd(10)} Volk ${volk}  Rang I bis III nach ${e.min.join(', ')} min  |  ${weg.join(' ')}`);
}
