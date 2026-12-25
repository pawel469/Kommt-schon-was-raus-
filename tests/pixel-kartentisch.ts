// Misst, wie lange der Testspieler für eine Mischung vom Kartentisch braucht: node tests/pixel-kartentisch.ts feuer frost schneider perlen [Volk] [Minuten]
// Alle Mischungen aus Landschaft, Laune und Bewohnern: node tests/pixel-kartentisch.ts alle [Teil] [Teile] [Minuten] [Lohn]. Eine ganze Reise bis zum letzten Andenken: reise [Saat]
import { DEF, TYPEN } from '../src/pixel/daten.ts'; import type { Typ, Ware } from '../src/pixel/daten.ts';
import { ANDENKEN, KAERTCHEN, WUENSCHE, andenkenIn, fahreLos, fahrtZiel, fehlendeKarten, fundzahl, mut, passtNicht } from '../src/pixel/kartentisch.ts';
import { kehreZurueck } from '../src/pixel/pruefungen.ts'; import { Spiel, kurz, neuerStand } from '../src/pixel/regeln.ts'; import { mitSaat } from './pixel-pruefungen.ts'; import { meide, zug } from './pixel-tempo.ts';
const ZIEL: Record<string, Ware> = { schneider: 'tuch', imker: 'brot', maurer: 'ziegel', glaeser: 'glas', einsiedlerin: 'brett' };
/** Was ein Mensch mit diesem Wunsch vor Augen täte: die Kette zum Ziel zuerst */
function strebe(s: Spiel, m: string[]): void {
  const w = ZIEL[m[2]!], z = s.z, hebe = (t: Typ): boolean => { const h = z.haeuser.filter((q) => q.typ === t && q.st < s.hoechstStufe()).sort((a, b) => a.st - b.st)[0]; return !!h && !s.werteAuf(h); }, baue = (t: Typ): boolean => { if (!s.offen(t) || !s.reicht(s.preis(t))) return false; const o = s.besterPlatz(t); return !!o && !s.baue(t, o.x, o.y); };
  if (m[1] === 'nacht' && s.zahl('saegewerk') && s.zahl('traeger') < 4) baue('traeger'); // so rät es der Hinweis der Langen Nacht
  if (w && s.zahl('markt') + s.zahl('saegewerk') > 0) for (let i = 0, was = w; i < 4; i++) { // geht die Kette zurück, bis nichts mehr fehlt
    const t = TYPEN.filter((q) => s.zahl(q) && DEF[q].raus?.[was]).sort((a, b) => s.zahl(b) - s.zahl(a))[0]; if (!t) break; const rein = Object.keys(DEF[t].rein ?? {}) as Ware[], knapp = rein.find((q) => z.haeuser.some((h) => h.typ === t && (s.last.get(h.id) ?? 1) < 0.9) && z.w[q] < 30 * Math.max(1, Math.abs(s.rate[q]))); if (knapp) { was = knapp; continue; } if (s.zahl(t) < 5 && s.arbeiter() < s.leute()) baue(t); hebe(t); break;
  }
  if (m[2] === 'familie' && s.zahl('markt')) { if (!baue('haus')) hebe('haus'); }
  if (m[2] === 'zirkus') for (const t of TYPEN) if (s.zahl(t)) { const h = z.haeuser.filter((q) => q.typ === t).sort((a, b) => b.st - a.st)[0]!; if (h.st < 15 && !s.werteAuf(h)) break; }
}
/** Ist kein Platz mehr oder Land der Wunsch, spart ein Mensch auf das nächste Stück. true: bis dahin nichts anderes kaufen */
function spareLand(s: Spiel, m: string[]): boolean {
  if (m[2] === 'einsiedlerin' || !s.zahl('markt') || (m[2] !== 'nomaden' && s.besterPlatz('haus'))) return false; let p = -1, holz = Infinity; for (let q = 0; q < 81; q++) if (s.kaufbar(q)) { const k = s.landPreis(q); if ((k.staerke ?? 0) <= s.z.w.staerke && k.holz! < holz) { holz = k.holz!; p = q; } }
  if (p < 0) return false; if (!s.kaufeLand(p)) return true; return Object.entries(s.landPreis(p)).every(([w, n]) => n - s.z.w[w as Ware] < 120 * s.rate[w as Ware] || n <= s.z.w[w as Ware]);
}
const OHNE: Typ[] = ['kaserne', 'runenschmiede', 'fischer', 'backhaus', 'hof', 'kohlemine', 'erzmine', 'schmelze', 'koehler', 'jagdhuette', 'taucher', 'badehaus', 'windmuehle', 'leuchtturm'];
export function heim(volk: number, saat = 5): Spiel { const s = new Spiel(neuerStand(saat)); s.z.weltreich = 1; s.z.stamm = volk; s.z.lauf = 30; s.z.wegfrei = true; return s; }
/** Fährt los und spielt, bis der Wunsch erfüllt ist. Minuten, oder null */
export function fahre(s: Spiel, m: string[], minuten: number, sag: (min: number, hat: number) => void = () => {}): number | null {
  const g = fahreLos(s, m); if (g) throw new Error(m.join(' ') + ': ' + g); meide.clear(); if (m[2] === 'einsiedlerin') for (const t of OHNE) meide.add(t);
  for (let t = 1, spart = false; t <= minuten * 60; t++) { if (t % 2 === 0) spart = spareLand(s, m); if (!spart) { if (t % 20 < 8) strebe(s, m); if (t % 2) zug(s, t < 600 ? 3 : 1); } for (let i = 0; i < 2; i++) s.schritt(0.5); s.sekunde(); if (t % 120 === 0) sag(t / 60, fahrtZiel(s).hat); if (s.z.pruef!.fertig) { meide.clear(); return Math.round(t / 6) / 10; } }
  meide.clear(); return null;
}
const [was, ...rest] = process.argv.slice(2);
if (process.argv[1]?.endsWith('pixel-kartentisch.ts')) {
  if (was === 'alle') {
    const teil = +(rest[0] ?? 0), teile = +(rest[1] ?? 1), min = +(rest[2] ?? 60), lohn = rest[3] ?? 'fund'; let i = 0; const ids = (p: number): string[] => KAERTCHEN.filter((k) => k.platz === p).map((k) => k.id);
    for (const c of Object.keys(WUENSCHE)) for (const a of ids(0)) for (const b of ids(1)) { const m = [a, b, c, lohn]; if (passtNicht(m) || (i++ * 7919) % teile !== teil) continue; const s = heim(i % 4); s.z.tisch.karten = KAERTCHEN.map((k) => k.id); const t = mitSaat(i, () => fahre(s, m, min)); console.log([...m, i % 4, mut(m), t ?? 'nie', kurz(fahrtZiel(s).hat)].join(' ')); }
  } else if (was === 'reise') {
    mitSaat(+(rest[0] ?? 1), () => { const s = heim(+(rest[0] ?? 1) % 4); let ges = 0, n = 0; while (ANDENKEN.length > s.z.tisch.andenken.length && n < 40) { // ein Andenken, sonst möglichst viele Kärtchen und lauter neue Stempel
        const T = s.z.tisch, ids = (p: number): string[] => KAERTCHEN.filter((k) => k.platz === p && T.karten.includes(k.id)).map((k) => k.id), alle: string[][] = []; for (const a of ids(0)) for (const b of ids(1)) for (const c of ids(2)) for (const d of ids(3)) alle.push([a, b, c, d]); const wert = (m: string[]): number => andenkenIn(T, m).length * 3 + Math.min(fundzahl(m), fehlendeKarten(T).length) + 0.6 * m.filter((id) => !T.stempel.includes(id)).length + Math.random(), l = alle.filter((m) => !passtNicht(m) && mut(m) <= 2 + n / 2).map((m) => [wert(m), m] as const).sort((x, y) => y[0] - x[0]), m = l[0]![1], min = fahre(s, m, 60); n++; ges += min ?? 60; const neu = s.z.pruef!.neu; console.log(`${String(n).padStart(2)} ${m.join(' ').padEnd(38)} Mut ${mut(m)}  ${min ?? 'nie'} min  neu: ${neu?.join(' ')}`); kehreZurueck(s); }
      console.log(`${n} Fahrten, ${(ges / 60).toFixed(1)} Stunden, ${s.z.tisch.karten.length} von ${KAERTCHEN.length} Kärtchen, ${s.z.tisch.andenken.length} Andenken, ${s.z.tisch.stempel.length} Stempel`); });
  } else { const m = [was!, rest[0]!, rest[1]!, rest[2] ?? 'fund'], weg: string[] = [], s = heim(+(rest[3] ?? 0)); s.z.tisch.karten = KAERTCHEN.map((k) => k.id); const t = mitSaat(1, () => fahre(s, m, +(rest[4] ?? 40), (a, b) => weg.push(`${a}:${kurz(b)}`))); console.log(`${m.join(' ')}  Mut ${mut(m)}  ${t ?? 'nicht geschafft'} min von ${kurz(fahrtZiel(s).n)}  |  ${weg.join(' ')}`); console.log(s.z.haeuser.reduce<Record<string, string>>((o, h) => { o[h.typ] = (o[h.typ] ?? '') + ' ' + h.st; return o; }, {}), `Land ${s.z.land.length} Leute ${s.arbeiter()}/${s.leute()}`); }
}
