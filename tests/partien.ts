// Lässt den Computer ganze Partien gegen sich selbst spielen und druckt Kennzahlen.
// Aufruf: node tests/partien.ts [art] [stufeA] [stufeB] [saaten] [minuten] [--verlauf]
import { Welt } from '../src/sim/welt.ts';
import { W, WAREN, TYPEN, istSoldat } from '../src/sim/daten.ts';
import type { Kartenart } from '../src/sim/karte.ts';
import type { Ziel } from '../src/sim/ziele.ts';

const [art = 'flusstal', a = '2', b = '2', saaten = '3', minuten = '60'] = process.argv.slice(2).filter((q) => !q.startsWith('--'));
const verlauf = process.argv.includes('--verlauf');
for (let s = 1; s <= +saaten; s++) {
  const w = Welt.neu({ art: art as Kartenart, saat: s, voelker: [{ ki: +a }, { ki: +b }], ziel: (process.argv.find((q) => q.startsWith('--ziel='))?.slice(7) ?? 'eroberung') as Ziel });
  const t0 = performance.now();
  let ersterAngriff = 0;
  const erobert: string[] = [];
  while (w.sieger < 0 && w.takt < +minuten * 600) {
    w.schritt();
    for (const e of w.ereignisse) if (e.t === 'erobert') erobert.push(`${Math.round(w.takt / 600)}:V${e.v}`);
    w.ereignisse.length = 0;
    if (!ersterAngriff && w.voelker.some((v) => v.ki!.angriff)) ersterAngriff = w.takt;
    if (verlauf && w.takt % 1800 === 0) {
      for (const v of w.voelker) {
        const l = w.zaehleLeute(v.id), wa = w.zaehleWaren(v.id);
        const land = w.land.reduce((n, q) => n + (q === v.id ? 1 : 0), 0);
        const geb: Record<string, number> = {}; let bau = 0;
        for (const g of w.gebaeude.values()) if (g.v === v.id) { if (g.fertig) geb[g.typ] = (geb[g.typ] ?? 0) + 1; else bau++; }
        console.log(`  ${w.takt / 600}min V${v.id} Leute ${l.gesamt} frei ${l.frei} Schw ${l.schwert ?? 0} Bog ${l.bogen ?? 0} Land ${land} Bau ${bau} | ${WAREN.map((n) => (wa[W[n]] ? `${n}:${wa[W[n]]}` : '')).filter(Boolean).join(' ')}`);
        console.log(`     ${TYPEN.filter((t) => geb[t]).map((t) => `${t}${geb[t]}`).join(' ')}`);
      }
    }
  }
  const ms = performance.now() - t0;
  const zeile = w.voelker.map((v) => {
    let sol = 0; for (const u of w.einheiten.values()) if (u.v === v.id && istSoldat(u.beruf)) sol++;
    return `V${v.id}: gebaut ${v.gebaut} Soldaten ${sol} besiegte ${v.besiegte} | ${WAREN.map((n) => (v.erzeugt[W[n]] ? `${n}:${v.erzeugt[W[n]]}` : '')).filter(Boolean).join(' ')}`;
  });
  console.log(`${art} Saat ${s}: Sieger ${w.sieger} ${w.voelker.some((v) => v.id !== w.sieger && !v.besiegt) && w.sieger >= 0 ? '(durch Ziel) ' : ''}nach ${(w.takt / 600).toFixed(1)} min, erster Angriff ${(ersterAngriff / 600).toFixed(1)}, Eroberungen ${erobert.length} [${erobert.slice(0, 12).join(' ')}], ${(ms / w.takt).toFixed(3)} ms/Takt`);
  zeile.forEach((z) => console.log('   ' + z));
  if (!w.sieger && verlauf) break;
}
