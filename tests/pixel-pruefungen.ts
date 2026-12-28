// Misst, wie lange der Testspieler für jeden Rang der Prüfungen braucht: node tests/pixel-pruefungen.ts [Prüfung oder alle] [Volk] [Minuten], oder alle Völker: tafel [Saaten] [Minuten]
import { Spiel, kurz, neuerStand } from '../src/pixel/regeln.ts'; import { DEF, FORSCHUNG } from '../src/pixel/daten.ts'; import type { Menge, Typ, Ware } from '../src/pixel/daten.ts';
import { PRUEFUNGEN, naechsterRang, pruefStand, trittAn } from '../src/pixel/pruefungen.ts'; import { meide, zug } from './pixel-tempo.ts';
/** Was ein Mensch mit diesem Ziel vor Augen täte: Leute holen, Brot backen, auf die nächste Forschung sparen */
function strebe(s: Spiel, id: string): void {
  if (id === 'land' && s.zahl('markt')) { const h = s.z.haeuser.filter((q) => q.typ === 'haus').sort((a, b) => a.st - b.st)[0], o = s.reicht(s.preis('haus')) ? s.besterPlatz('haus') : null; if (o) s.baue('haus', o.x, o.y); else if (h) s.werteAuf(h); }
  if (id === 'land' && s.zahl('markt') && s.zahl('haus') < 16 && s.reicht(s.preis('haus')) && !s.besterPlatz('haus')) { const h = s.z.haeuser.filter((q) => q.typ !== 'haus' && s.zahl(q.typ) > 2).sort((a, b) => a.st - b.st)[0]; if (h) s.reisseAb(h); } // Wohnhäuser brauchen Platz
  if (id === 'frost' && s.zahl('markt')) { const t: Typ = s.rate.korn < 0 || s.z.w.korn < 60 ? 'hof' : 'backhaus', h = s.z.haeuser.filter((q) => q.typ === t || q.typ === 'fischer').sort((a, b) => a.st - b.st)[0], o = s.zahl(t) < 8 && s.arbeiter() < s.leute() && s.reicht(s.preis(t)) ? s.besterPlatz(t) : null; if (o) s.baue(t, o.x, o.y); else if (h) s.werteAuf(h); } // so rät es der Hinweis
  if (id === 'haende' && s.zahl('markt')) { // baut aus, was der nächsten Forschung am längsten fehlt
    const lang = (k: Menge): [number, Ware] => (Object.entries(k) as [Ware, number][]).map(([w, n]): [number, Ware] => [(n - s.z.w[w]) / Math.max(0.01, s.rate[w]), w]).sort((a, b) => b[0] - a[0])[0]!, f = FORSCHUNG.filter((q) => s.forschbar(q.id)).map((q) => lang(q.kosten)).sort((a, b) => a[0] - b[0])[0];
    const h = f && f[0] > 0 ? s.z.haeuser.filter((q) => DEF[q.typ].raus?.[f[1]]).sort((a, b) => a.st - b.st)[0] : null; if (h) s.werteAuf(h);
  }
  if (id === 'kassen' && s.z.zeit > 120) { // das höchste Haus zuerst, sonst den Betrieb, auf dessen Ware es am längsten wartet
    const h = s.z.haeuser.filter((q) => q.typ === 'haus').sort((a, b) => b.st - a.st)[0]; if (h && s.werteAuf(h) && !spart(s, id)) { const w = (Object.entries(s.stufenPreis(h)) as [Ware, number][]).map(([w, n]): [number, Ware] => [(n - s.z.w[w]) / Math.max(0.01, s.rate[w]), w]).sort((a, b) => b[0] - a[0])[0]![1], b = s.z.haeuser.filter((q) => DEF[q.typ].raus?.[w]).sort((a, b) => a.st - b.st)[0]; if (b) s.werteAuf(b); }
  }
}
/** Leere Kassen: Reicht es bei jetzigem Ertrag in gut einer Minute für die nächste Stufe, spart ein Mensch darauf. Sonst entschiede nur der Zufall, wann der goldene Hirsch kommt */
const spart = (s: Spiel, id: string): boolean => { if (id !== 'kassen' || s.z.zeit <= 120) return false; const h = s.z.haeuser.filter((q) => q.typ === 'haus').sort((a, b) => b.st - a.st)[0]; return !!h && (Object.entries(s.stufenPreis(h)) as [Ware, number][]).every(([w, n]) => n - s.z.w[w] <= SPARZEIT * s.rate[w]); };
const SPARZEIT = 60;
/** Spielt eine Prüfung durch alle Ränge. Ergebnis: Minuten bis zu jedem bestandenen Rang */
export function pruefe(id: string, volk: number, minuten: number, sag: (min: number, hat: number) => void = () => {}): { min: number[]; s: Spiel } {
  const s = new Spiel(neuerStand(5)), min: number[] = []; s.z.reich = ['bluete', 'wald', 'moor']; const g = trittAn(s, id, volk); if (g) throw new Error(g);
  meide.clear(); if (id === 'daecher') for (const t of ['hof', 'fischer', 'jagdhuette', 'traeger', 'markt'] as Typ[]) meide.add(t); // hier zählt nur der Weg zu den Brettern
  if (id === 'frost') meide.add('kaserne'); // Soldaten essen das Brot, das hier zählt
  for (let t = 1; t <= minuten * 60 && min.length < 3; t++) {
    strebe(s, id); /* mal schneller, mal langsamer: Im festen Takt spielten alle Saaten fast dasselbe Spiel */ if (Math.random() < 0.5 && !spart(s, id)) zug(s, t < 600 ? 3 : 1); for (let i = 0; i < 2; i++) s.schritt(0.5); s.sekunde(); if (t % 120 === 0) sag(t / 60, pruefStand(s).hat);
    if (s.z.pruef!.fertig) { min.push(Math.round(t / 6) / 10); naechsterRang(s); }
  }
  meide.clear(); return { min, s };
}
/** Fester Zufall, damit sich eine Messung wiederholen lässt. Die Insel jeder Prüfung ist ohnehin für alle dieselbe */
export function mitSaat<T>(saat: number, tu: () => T): T { const alt = Math.random; let a = saat * 7919; Math.random = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; try { return tu(); } finally { Math.random = alt; } }
if (process.argv[1]?.endsWith('pixel-pruefungen.ts')) for (const p of PRUEFUNGEN) if (!process.argv[2] || ['alle', 'tafel', p.id].includes(process.argv[2])) {
  if (process.argv[2] === 'tafel') { // Prüfung mal Volk, je Rang der Mittelwert über mehrere Saaten: node tests/pixel-pruefungen.ts tafel [Saaten] [Minuten]
    const saaten = +(process.argv[3] ?? 2), hoechstens = +(process.argv[4] ?? 60), je = [0, 1, 2, 3].map((v) => { const l = Array.from({ length: saaten }, (_, i) => mitSaat(i + 1, () => pruefe(p.id, v, hoechstens).min)); return [0, 1, 2].map((r) => l.reduce((n, m) => n + (m[r] ?? hoechstens), 0) / saaten); });
    console.log(`${p.id.padEnd(10)} ${je.map((m) => m.map((n) => (n >= hoechstens ? 'nie' : n.toFixed(1)).padStart(5)).join('')).join('  |')}   größter Abstand ${[0, 1, 2].map((r) => (Math.max(...je.map((m) => m[r]!)) / Math.min(...je.map((m) => m[r]!))).toFixed(1)).join(' ')}`); continue;
  }
  const weg: string[] = [], volk = +(process.argv[3] ?? 0), e = pruefe(p.id, volk, +(process.argv[4] ?? 24), (m, h) => weg.push(`${m}:${kurz(h)}`)); console.log(`${p.id.padEnd(10)} Volk ${volk}  Rang I bis III nach ${e.min.join(', ')} min  |  ${weg.join(' ')}`);
}
