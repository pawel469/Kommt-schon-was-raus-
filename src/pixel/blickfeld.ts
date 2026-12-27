// „Hinsehen“ heißt: Man sieht es danach auch. Die Karte rückt so, dass der gesuchte Ort zwischen den Tafeln liegt, nicht darunter
import { gruppe, haeuserVon, mittel, runden, RUNDEN } from './gegenmittel.ts';
import type { Feld } from './landschild.ts';
import type { Spiel } from './regeln.ts';

/** Ausschnitt der Karte rund um einen Punkt, in Weltpunkten */
export const rundum = (x: number, y: number, seite: number, hoch: number, tief: number): Feld => ({ l: x - seite, o: y - hoch, r: x + seite, u: y + tief });
/** Setzt die Kamera so, dass das Feld ganz frei liegt, möglichst in der Mitte. Passt es nirgends hin, geht sie bis kleinst zurück. b, h, sperren in Bildpunkten */
export function rueckeFrei(w: { x: number; y: number; zoom: number }, b: number, h: number, sperren: Feld[], f: Feld, kleinst = w.zoom): void {
  let best = { z: w.zoom, x: 0, y: 0, deckt: Infinity }; const rand = 16;
  for (let z = w.zoom; z >= Math.min(kleinst, w.zoom) && best.deckt > 0; z--) {
    const fb = (f.r - f.l) * z, fh = (f.u - f.o) * z, mx = (b - fb) / 2, my = (h - fh) / 2; let nah = Infinity, hier = { z, x: mx, y: my, deckt: Infinity };
    for (let i = -20; i <= 20; i++) for (let j = -20; j <= 20; j++) {
      const x = mx + (i / 20) * Math.max(0, mx - rand), y = my + (j / 20) * Math.max(0, my - rand), weit = Math.hypot(x - mx, y - my);
      const deckt = sperren.reduce((n, q) => n + Math.max(0, Math.min(x + fb, q.r) - Math.max(x, q.l)) * Math.max(0, Math.min(y + fh, q.u) - Math.max(y, q.o)), Math.max(0, fb - b) * fh + Math.max(0, fh - h) * fb);
      if (deckt < hier.deckt || (deckt === hier.deckt && weit < nah)) { hier = { z, x, y, deckt }; nah = weit; }
    }
    if (hier.deckt / (z * z) < best.deckt / (best.z * best.z)) best = hier;
  }
  w.zoom = best.z; w.x = f.l + (b / 2 - best.x) / best.z; w.y = f.o + (h / 2 - best.y) / best.z;
}
/** Alles, was man beim Gegenmittel sehen muss: das Haus, der Zeitbalken darüber und was zur Wahl steht. Beim Drachen rechts auch, woran er denkt */
export function schauplatz(s: Spiel): Feld | null {
  const u = s.z.unheil, art = mittel(s); if (!u || !art) return null; const l = haeuserVon(s, gruppe(u, Math.min(RUNDEN - 1, runden(u).nr))); if (!l.length) return null;
  const fliegt = art === 'drache' && s.tobt() ? 42 : 0, [seite, hoch, tief] = art === 'plage' ? [48, 80, 32] : art === 'drache' ? [44, s.tobt() ? 138 : 104, 2] : art === 'eis' ? [44, 78, 6] : art === 'raub' && s.tobt() ? [84, 78, 48] : [22, 76, 6], q = l.map((h) => rundum((h.x + 1) * 16, (h.y + 2) * 16, seite!, hoch!, tief!)), nur = art !== 'brand' && art !== 'flut' && (art !== 'raub' || s.tobt()) ? q.slice(0, 1) : q;
  return { l: Math.min(...nur.map((n) => n.l)), o: Math.min(...nur.map((n) => n.o)), r: Math.max(...nur.map((n) => n.r)) + fliegt, u: Math.max(...nur.map((n) => n.u)) };
}
