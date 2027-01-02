// Gedrückt halten statt immer wieder klicken: Knöpfe zum Aufwerten und Anpacken, dazu Ziele auf der Karte
/** Ein weiterer Griff. Falsch: Es gibt nichts mehr zu tun, dann ist Schluss, auch wenn die Hand liegen bleibt */
export type Griff = () => boolean;
export const WARTE = 400, SCHLAG = 300; // ab wann es als Halten gilt, und der Takt beim Anpacken, so schnell wie gegen ein Naturwesen
/** Stufen kommen erst langsam, dann flotter, damit man rechtzeitig loslassen kann */
export const stufentakt = (n: number): number => Math.max(110, 260 - n * 20);

export class Halter {
  private uhr: ReturnType<typeof setTimeout> | undefined; private ort: { x: number; y: number } | null = null;
  /** Seit dem Drücken ist mehr als der erste Griff geschehen: Das Loslassen ist dann kein Klick mehr */
  lief = false;
  /** warte 0: der Finger liegt schon lange genug */
  beginne(tu: Griff, takt: (n: number) => number, warte = WARTE, ort: { x: number; y: number } | null = null): void {
    this.los(); this.lief = false; this.ort = ort; let n = 0;
    const weiter = (): void => { this.uhr = undefined; if (!tu()) return; this.lief = true; this.uhr = setTimeout(weiter, takt(n++)); }; this.uhr = setTimeout(weiter, warte);
  }
  get haelt(): boolean { return this.uhr !== undefined; }
  /** Wer wegrutscht, will schieben oder blättern */
  rutsche(x: number, y: number, weit = 12): void { if (this.ort && Math.hypot(x - this.ort.x, y - this.ort.y) > weit) this.los(); }
  los(): void { clearTimeout(this.uhr); this.uhr = undefined; this.ort = null; }
}
/** Welche Knöpfe man halten kann. „Alles“ kauft schon alles, da gibt es nichts zu wiederholen */
const HALTBAR = '[data-stufe], [data-auf="1"], [data-auf="10"], [data-tu=wehreab], [data-tu=stuerme], [data-tu=helfe]';
/** Verbindet die Knöpfe. griff sagt, was ein weiterer Griff an diesem Knopf tut, null: den kann man gerade nicht halten */
export function richteHalten(h: Halter, griff: (d: DOMStringMap) => { tu: Griff; takt: (n: number) => number } | null): void {
  addEventListener('pointerdown', (e) => {
    h.los(); h.lief = false; if (e.button) return; const b = (e.target as Element).closest<HTMLButtonElement>(HALTBAR); if (!b || b.disabled || b.closest('#dialog')) return; const g = griff(b.dataset); if (g) h.beginne(g.tu, g.takt, WARTE, { x: e.clientX, y: e.clientY });
  }, true);
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && !e.buttons) h.los(); else h.rutsche(e.clientX, e.clientY); }, { capture: true, passive: true });
  for (const a of ['pointerup', 'pointercancel']) addEventListener(a, () => h.los(), true);
  addEventListener('keydown', () => { h.lief = false; }, true);
  addEventListener('click', (e) => { if (!h.lief) return; h.lief = false; if ((e.target as Element).closest?.('button')) { e.stopPropagation(); e.preventDefault(); } }, true); // gehalten ist schon gekauft, nicht noch einmal beim Loslassen
}
