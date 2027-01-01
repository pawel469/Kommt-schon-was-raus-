// Was im Dorf dazukommt oder verschwindet, weil sich ringsum etwas ändert, blendet sanft ein und aus, statt umzuspringen
/** Sekunden für einen Übergang */
export const SANFT = 1.6;
interface Platz<T> { q: T; ab: number; weg: number }
export class Blende<T> {
  private da = new Map<string, Platz<T>>(); private l: readonly T[] | null = null;
  /** Was ab jetzt dasteht. Beim ersten Mal steht alles gleich da */
  stelle(l: readonly T[], name: (q: T) => string, t: number): void {
    const erst = !this.l, neu = new Map<string, Platz<T>>(); this.l = l; for (const q of l) { const k = name(q), war = this.da.get(k); neu.set(k, { q, ab: !war ? (erst ? -1e9 : t) : war.weg < 1e9 ? t - SANFT * Math.max(0, 1 - (t - war.weg) / SANFT) : war.ab, weg: 1e9 }); }
    if (!erst) for (const [k, p] of this.da) if (!neu.has(k) && t - p.weg < SANFT) { if (p.weg === 1e9) p.weg = t - SANFT * Math.max(0, 1 - (t - p.ab) / SANFT); neu.set(k, p); } this.da = neu;
  }
  /** Alles Sichtbare und wie deutlich, 0 bis 1 */
  *alle(t: number): Generator<[T, number]> { for (const [k, p] of this.da) { const a = Math.min(1, (t - p.ab) / SANFT, p.weg === 1e9 ? 1 : 1 - (t - p.weg) / SANFT); if (a > 0.02) yield [p.q, a]; else if (p.weg < 1e9 && t > p.weg + SANFT) this.da.delete(k); } }
  vergiss(): void { this.da.clear(); this.l = null; }
}
