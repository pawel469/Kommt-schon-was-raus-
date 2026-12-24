// Optionen gelten für alle Spielstände und bleiben im Browser. Hier stehen nur die Werte, damit Regeln und Bild sie ohne Seite lesen können
export const VORGABE = { gross: false, ruhig: false, wetter: true, zahlen: true, lang: false, frage: true, tipps: true, still: true, selten: false };
/** So viel länger werden alle Pausen zwischen Festen, Besuch, Hirschen und Begebenheiten */
export const gemach = (): number => (opt.selten ? 2 : 1);
export type Schalter = keyof typeof VORGABE;
/** menge: wie viele Stufen ein Klick im Reiter Bauen bringt, 0 heißt alles; schmal: nur die Reiterleiste ist da; zielzu: von der Zieltafel bleibt nur das Nötigste */
export const opt: Record<Schalter, boolean> & { menge: number; schmal: boolean; zielzu: boolean } = { ...VORGABE, menge: 1, schmal: false, zielzu: false };
export function liesOptionen(text: string | null): void {
  try { const w = JSON.parse(text ?? '{}') as Record<string, unknown>; for (const k of [...(Object.keys(VORGABE) as Schalter[]), 'schmal', 'zielzu'] as const) if (typeof w[k] === 'boolean') opt[k] = w[k]; if ([0, 1, 10].includes(w.menge as number)) opt.menge = w.menge as number; } catch { /* dann eben die Vorgaben */ }
}
