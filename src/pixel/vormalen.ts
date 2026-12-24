// Was beim ersten Öffnen einer Menüseite oder beim ersten Schwenk über das Festland auf einmal zu malen wäre, entsteht schon vorher, Stück für Stück.
// Gearbeitet wird nur in den Bildern, die das Spiel auslässt, solange niemand etwas tut. Alle Bilder kommen aus denselben Speichern wie sonst auch
import { hausbild, url } from './bilder.ts';
import { torbau } from './baumbild.ts';
import type { Zeit } from './bilder.ts';
import { STAEMME, TYPEN } from './daten.ts';
import { ERFOLGE } from './erfolge.ts';
import { NEBEL, festungsbau } from './festbild.ts';
import { HEIMAT, PROVINZEN } from './festland.ts';
import { bildVon } from './festtafel.ts';
import { inselbild } from './fernbilder.ts';
import { GEGNER } from './gegner.ts';
import { INSELN } from './reich.ts';
import type { Spiel } from './regeln.ts';
import { reiterDa } from './reiter.ts';
import { eigenbild } from './szenen.ts';
import { tierbild } from './tierbild.ts';
import { TIERE } from './tierbuch.ts';
import { wesenbild } from './gegnerbild.ts';

/** weiss: ob die Häuser im Menü gleich verschneit oder wieder grün sind; null, wenn kein Wechsel ansteht */
function* arbeit(s: Spiel, weiss: boolean | null): Generator<void, void> {
  const z = s.z, da = reiterDa(s), farbe = STAEMME[z.stamm]!.farbe;
  if (weiss !== null) for (const t of TYPEN) if (s.offen(t)) { url(hausbild(t, farbe, weiss)); yield; }
  if (z.feld) for (let p = 0; p < 9; p++) if (p !== HEIMAT && (s.frei(p) || s.angreifbar(p))) for (const takt of [0, 1]) { yield* festungsbau(PROVINZEN[p]!.id, s.frei(p) ? farbe : NEBEL, takt); yield; }
  if (da.includes('forschung')) { url(yield* torbau('wissen')); yield; }
  if (da.includes('grenze') && z.lauf > 1) { url(yield* torbau('erbe')); yield; }
  if (da.includes('reich')) {
    if (z.feld) for (let p = 0; p < 9; p++) { if (p !== HEIMAT) yield* festungsbau(PROVINZEN[p]!.id, s.frei(p) ? farbe : NEBEL, 0); yield; bildVon(s, p); yield; }
    url(inselbild('heim', 'da')); for (const q of INSELN) { yield; url(inselbild(q.id, s.angeschlossen(q.id) ? 'da' : s.erreichbar(q) ? 'offen' : 'zu')); }
  }
  if (da.includes('erfolge')) { for (let i = 0; i < GEGNER.length; i++) if (!/^rabea[12]$/.test(GEGNER[i]!.id)) { yield; url(wesenbild(i, 0)); } for (const t of TIERE) { yield; url(tierbild(t.id, 0)); } for (const e of ERFOLGE) { yield; eigenbild('erfolg', e.id, () => ''); } }
}
let stand = '', lauf: Generator<void, void> | null = null, ab = 0;
/** Arbeitet ein paar Millisekunden weiter. Ändert sich, was zu sehen sein wird, geht es von vorn los; was schon da ist, kostet nichts */
export function vormale(s: Spiel, zeit: Zeit, bisWechsel: number, jetzt: number): void {
  const z = s.z, weiss = bisWechsel < 40 && zeit > 1 ? zeit === 2 : null, k = [z.saat, z.stamm, z.insel, z.lauf, z.reich.length, z.feld?.frei.length, weiss, s.schutzDa(), z.wesen.length > 0, z.erfolge.length > 0].join(); if (k !== stand) { stand = k; ab = jetzt + 1500; lauf = arbeit(s, weiss); }
  if (!lauf || jetzt < ab) return; const bis = performance.now() + 3; do if (lauf.next().done) { lauf = null; return; } while (performance.now() < bis);
}
