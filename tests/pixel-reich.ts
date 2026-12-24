// Spielt die ganze Reise: vom ersten Baum bis zur Krone der See. Misst, wie lange das dauert und wie lange nichts Neues kommt.
// node tests/pixel-reich.ts [Saat] [Zug alle n Sekunden] [ausführlich]
// GABEN=1 schenkt alle Ränge der Prüfungen von Anfang an, GABEN=3 erst, sobald drei Inseln zum Reich gehören und die Prüfungen offen sind. Zusätzlich NUR=frost,land beschränkt sie auf diese
import { ERBE } from '../src/pixel/daten.ts'; import { Spiel, kurz, neuerStand } from '../src/pixel/regeln.ts'; import { INSELN } from '../src/pixel/reich.ts'; import { kaempfe, merkeSiege, wehre, zug } from './pixel-tempo.ts';
import { PRUEFUNGEN, RAENGE } from '../src/pixel/pruefungen.ts';
const beschenkt = (s: Spiel): void => { const g = process.env.GABEN; if (!g || (g === '3' && s.z.reich.length < 3)) return; const nur = process.env.NUR?.split(','); for (const p of PRUEFUNGEN) if (!nur || nur.includes(p.id)) s.z.pruefungen[p.id] = RAENGE; };
export interface Abschnitt { ort: string; min: number; flaute: number }
/** alle: der Spieler handelt nur alle so viele Sekunden */
/** Der letzte Durchlauf */
export function festland(s: Spiel, saat: number, erbe: () => void, spiele: (fertig: () => boolean) => void): void { const g = s.neuanfang(0, saat + 77, '', 'fest'); if (g) throw new Error(g); erbe(); spiele(() => s.z.mal >= 9); }
export function reise(saat: number, alle: number, sag: (t: string) => void = () => {}, fest = true): { teile: Abschnitt[]; s: Spiel; min: number } {
  const s = new Spiel(neuerStand(saat)), teile: Abschnitt[] = []; let gesamt = 0; merkeSiege(s); beschenkt(s);
  const erbe = (): void => { let ok = true; while (ok) { ok = false; for (const id of ['klinge', 'turm', 'wall']) if (s.erbePreis(id) * 3 < s.z.steine && !s.kaufeErbe(id)) ok = true; for (const id of ['bau', 'vorrat', 'segen', 'segen', 'karte', 'leute', 'segen']) if (ERBE.some((e) => e.id === id) && !s.kaufeErbe(id)) ok = true; } };
  const spiele = (ort: string, fertig: () => boolean, hoechstens: number): void => {
    let t = 0, neu = 0, flaute = 0, wann = 0, marke = ''; const an = gesamt;
    while (!fertig() && t < hoechstens) {
      if (s.z.kampf?.tobt) wehre(s, 4); if (t % alle === 0) zug(s, t < 600 ? 3 : t % 2); for (let i = 0; i < 2; i++) s.schritt(0.5); s.sekunde(); t++; gesamt++;
      const m = [s.z.ziel, s.z.mal, s.z.land.length, s.z.forsch.length, s.z.sterne.length, s.z.zaehl.auftrag, s.z.zaehl.fall, s.z.erfolge.length].join(); if (m !== marke) { marke = m; if (t - neu > flaute) { flaute = t - neu; wann = neu; } neu = t; }
    }
    teile.push({ ort, min: (gesamt - an) / 60, flaute }); sag(`${(gesamt / 60).toFixed(0).padStart(4)} min  ${ort.padEnd(15)} ${((gesamt - an) / 60).toFixed(0).padStart(3)} min  Abschnitte ${s.z.mal}/${s.malStufen()}  Wünsche ${[0, 1, 2].filter((i) => s.wunschDa(i)).length}  Land ${s.z.land.length} Häuser ${s.z.haeuser.length} Stufe ${Math.max(...s.z.haeuser.map((h) => h.st))}  Kraft ${kurz(s.global())}  Steine +${s.ertrag()}  Siegel ${s.z.siegelJe}  Unheil ${s.siegeAlle()} von ${s.z.zaehl.unheil ?? 0} (${Object.values(s.z.schutz).join('')})  Rest ${kurz(s.z.steine)}  Meister ${["holzfaeller","haus","hof","markt","weberei"].map((t) => s.meister(t as never)).join("/")}  Flaute ${flaute} s ab ${(wann / 60).toFixed(0)}` + (fertig() ? '' : '  NICHT GESCHAFFT ' + JSON.stringify(s.malPreis()) + ' ' + JSON.stringify(s.z.w)));
  };
  spiele('Erste Insel', () => s.wegFrei() && s.ertrag() >= 8, 14400); sag('  Kämpfe: ' + kaempfe.splice(0).join(', ')); s.neuanfang(1, saat + 1); erbe();
  for (const q of INSELN) { beschenkt(s); const g = s.neuanfang(['bluete', 'duenen'].includes(q.id) ? 2 : ['nord', 'stein', 'feuer'].includes(q.id) ? 3 : 0, saat + q.x, '', q.id); if (g) throw new Error(q.id + ': ' + g); erbe(); const vor = ['klinge', 'turm', 'wall'].map((id) => s.z.erbe[id]).join('/') + ' Rest ' + s.z.steine; spiele(q.name, () => !s.malPreis(), 7200); sag('  Wehr ' + vor + ': ' + kaempfe.splice(0).join(', ')); if (s.malPreis()) break; }
  beschenkt(s); if (s.z.krone && fest) festland(s, saat, erbe, (fertig) => spiele('Festland', fertig, 14400)), sag('  Wehr ' + ['klinge', 'turm', 'wall'].map((id) => s.z.erbe[id]).join('/') + ': ' + kaempfe.join(', ') + ` | Rabea abgewehrt ${s.z.zaehl.rabea ?? 0}`);
  return { teile, s, min: gesamt / 60 };
}
if (process.argv[1]?.endsWith('pixel-reich.ts')) { const t = Date.now(), e = reise(+(process.argv[2] ?? 1), +(process.argv[3] ?? 1), console.log); console.log(`Zusammen ${(e.min / 60).toFixed(1)} Stunden, ${e.s.z.erfolge.length} Erfolge, Erbe ${JSON.stringify(e.s.z.erbe)}, Kontor ${JSON.stringify(e.s.z.kontor)}, Perlen ${kurz(e.s.z.hafen.perlenJe)}  (gerechnet in ${((Date.now() - t) / 1000).toFixed(0)} s)`); }
