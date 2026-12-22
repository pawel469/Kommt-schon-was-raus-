// Lässt je zwei Völker mit vertauschten Seiten gegeneinander spielen und zählt Siege.
// Aufruf: node tests/balance.ts [art] [stufe] [saaten ab] [saaten bis] [minuten]  (VOLK=3 davor: nur Partien mit diesem Volk)
import { Welt } from '../src/sim/welt.ts';
import type { Kartenart } from '../src/sim/karte.ts';
const [art = 'flusstal', stufe = '1', ab = '1', bis = '2', minuten = '40'] = process.argv.slice(2);
for (let saat = +ab; saat <= +bis; saat++) for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) {
  if (a === b || (process.env.VOLK && a !== +process.env.VOLK && b !== +process.env.VOLK)) continue;
  const w = Welt.neu({ art: art as Kartenart, saat, voelker: [{ ki: +stufe, stamm: a }, { ki: +stufe, stamm: b }] });
  while (w.sieger < 0 && w.takt < +minuten * 600) { w.schritt(); w.ereignisse.length = 0; }
  console.log(JSON.stringify({ art, stufe, saat, a, b, s: w.sieger < 0 ? -1 : w.sieger === 0 ? a : b, seite: w.sieger, min: Math.round(w.takt / 600) }));
}
