import { Welt } from './sim/welt.ts';
import { Szene } from './render/szene.ts';
import { ALLE_TYPEN } from './render/gebaeude.ts';
import { def } from './sim/daten.ts';
import { stelleFertig } from './sim/wirtschaft.ts';
const w = Welt.neu({ art: 'flusstal', saat: 3, voelker: [{ ki: null }, { ki: 1 }] });
const s = new Szene(document.getElementById('bild') as HTMLCanvasElement, w, 0, { schatten: 2048, pixel: 1 });
(window as any).g = { w, s, ALLE_TYPEN, def, stelleFertig, lauf(n: number) { for (let i = 0; i < n; i++) { w.schritt(); s.merke(); w.ereignisse.splice(0).forEach((e) => s.ereignis(e)); } }, bild(n = 30) { for (let i = 0; i < n; i++) s.zeichne(0.05, 1); } };
