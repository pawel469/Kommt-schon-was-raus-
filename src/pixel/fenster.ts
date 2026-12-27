// Zwei Fenster, ein Spielstand: Nur eines spielt. Wer den Stand zuletzt geöffnet hat, dem gehört er; das andere sichert noch und hält an.
// Auf einem Zettel im Speicher steht die Kennung des Fensters und ein Zeichen: „?“ will übernehmen, „!“ der Stand liegt bereit
export interface Ablage { lies(k: string): string | null; schreib(k: string, v: string | null): boolean }
export type Lage = 'mein' | 'frei' | 'fremd' | 'bittet';
export class Wache {
  ohne = false; // ohne Speicher gibt es nichts zu teilen
  readonly a: Ablage; readonly id: string;
  constructor(a: Ablage, id: string = Math.random().toString(36).slice(2, 10)) { this.a = a; this.id = id; }
  private k(platz: number): string { return 'grenzstein-fenster-' + platz; }
  /** Wie steht es um diesen Platz? */
  lage(platz: number): Lage { if (this.ohne) return 'mein'; const v = this.a.lies(this.k(platz)); return !v ? 'frei' : v.slice(0, -1) === this.id ? 'mein' : v.endsWith('?') ? 'bittet' : 'fremd'; }
  /** Meldet das Fenster an. true: Ein anderes Fenster ist noch da und sollte vorher sichern */
  bitte(platz: number): boolean { const vorher = this.lage(platz); this.schreib(platz, '?'); return !this.ohne && (vorher === 'fremd' || vorher === 'bittet'); }
  /** Hat das andere Fenster seinen Stand hingelegt? */
  bereit(platz: number): boolean { return this.ohne || this.a.lies(this.k(platz)) === this.id + '!'; }
  nimm(platz: number): void { this.schreib(platz, '!'); }
  /** Das ältere Fenster hat gesichert und gibt ab */
  gibAb(platz: number): void { const v = this.a.lies(this.k(platz)); if (v?.endsWith('?')) this.a.schreib(this.k(platz), v.slice(0, -1) + '!'); }
  geh(platz: number): void { if (this.lage(platz) === 'mein') this.a.schreib(this.k(platz), null); }
  private schreib(platz: number, z: string): void { const k = this.k(platz), v = this.id + z; if (!this.a.schreib(k, v) || this.a.lies(k) === null) this.ohne = true; } // steht dort etwas anderes, war ein anderes Fenster schneller: Speicher gibt es also
}
