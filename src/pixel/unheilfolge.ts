// Wandert das Unheil weiter, nachdem man „Hinsehen“ gewählt hat, geht der Blick mit. Aber nur, solange niemand die Karte selbst bewegt, erst nach einem ruhigen Augenblick und nur, wenn der neue Ort verdeckt ist
import { rueckeFrei, schauplatz } from './blickfeld.ts';
import { runden } from './gegenmittel.ts';
import type { Feld } from './landschild.ts';
import type { Spiel } from './regeln.ts';

export interface Blick { x: number; y: number; zoom: number }
/** Was man vom Bild gerade weiß: Größe und Tafeln in Bildpunkten, kleinster Zoom, ob jemand die Karte festhält, und die Uhr in Sekunden */
export interface Bild { b: number; h: number; sperren: Feld[]; kleinst: number; belegt: boolean; ruhig: boolean; jetzt: number }
export const STILL = 1.2;
const gleich = (a: Blick, b: Blick): boolean => Math.abs(a.x - b.x) < 0.5 && Math.abs(a.y - b.y) < 0.5 && Math.abs(a.zoom - b.zoom) < 0.01, nimm = (w: Blick): Blick => ({ x: w.x, y: w.y, zoom: w.zoom });
/** Liegt etwas davon unter einer Tafel oder außerhalb? */
export function verdeckt(w: Blick, q: Bild, f: Feld): boolean {
  const l = (f.l - w.x) * w.zoom + q.b / 2, r = (f.r - w.x) * w.zoom + q.b / 2, o = (f.o - w.y) * w.zoom + q.h / 2, u = (f.u - w.y) * w.zoom + q.h / 2;
  return l < 0 || o < 0 || r > q.b || u > q.h || q.sperren.some((t) => l < t.r && r > t.l && o < t.u && u > t.o);
}
export class Unheilfolge {
  private lauf: unknown = null; private runde = ''; private hier: Blick | null = null; private ziel: Blick | null = null; private vorher = 0; private ruhe = 0;
  /** Jemand berührt die Karte, rollt oder drückt eine Taste: Ein laufender Schwenk bleibt sofort stehen und kommt nicht wieder */
  stoere(w: Blick, jetzt: number): void { this.ruhe = jetzt + STILL; if (this.ziel) this.halte(w); }
  private halte(w: Blick): void { w.zoom = Math.max(1, Math.round(w.zoom)); this.vergiss(); }
  /** Die Maus wandert nur über die Karte: warten, mehr nicht */
  warte(jetzt: number): void { this.ruhe = jetzt + STILL; }
  vergiss(): void { this.lauf = this.hier = this.ziel = null; }
  /** „Hinsehen“ wurde gewählt und die Karte schon gerückt. zoom: so nah war sie davor */
  beginne(s: Spiel, w: Blick, zoom: number): void { if (!this.hier) this.vorher = zoom; this.lauf = s.z.unheil; this.runde = this.stand(s); this.hier = nimm(w); this.ziel = null; }
  private stand(s: Spiel): string { const u = s.z.unheil; return u ? `${runden(u).nr}${s.tobt()}` : ''; }
  /** Jedes Bild einmal */
  schritt(s: Spiel, w: Blick, q: Bild, dt: number): void {
    if (!this.hier) return; if (!gleich(w, this.hier)) { this.vergiss(); return; } // jemand hat die Karte selbst bewegt, ab da gehört sie ihm
    if (this.ziel) { const z = this.ziel, k = q.ruhig ? 1 : 1 - Math.exp(-dt * 5); if (q.belegt) { this.halte(w); return; } w.x += (z.x - w.x) * k; w.y += (z.y - w.y) * k; w.zoom += (z.zoom - w.zoom) * k; if (Math.hypot(z.x - w.x, z.y - w.y) < 0.6 && Math.abs(z.zoom - w.zoom) < 0.03) { Object.assign(w, z); this.ziel = null; } this.hier = nimm(w); if (!this.ziel && !this.lauf) this.vergiss(); return; }
    if (q.belegt || q.jetzt < this.ruhe) return;
    if (s.z.unheil !== this.lauf || !s.z.unheil) { if (this.vorher <= w.zoom) { this.vergiss(); return; } this.lauf = null; this.ziel = { x: w.x, y: w.y, zoom: this.vorher }; return; } // vorbei: wieder so nah wie zuvor
    const r = this.stand(s); if (r === this.runde) return; this.runde = r; const f = schauplatz(s); if (!f || !verdeckt(w, q, f)) return;
    const neu = nimm(w); rueckeFrei(neu, q.b, q.h, q.sperren, f, Math.min(q.kleinst, w.zoom)); this.ziel = neu;
  }
}
