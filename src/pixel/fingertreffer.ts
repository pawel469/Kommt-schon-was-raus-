// Weit herausgezoomt sind Gäste, Mitbringsel, Fährten, Strohpuppe und Schaukasten schmaler als eine Fingerkuppe. Wer knapp danebentippt, meint trotzdem sie
import { besuchBei } from './besuchsbild.ts';
import { faehrteBei } from './faehrtenbild.ts';
import type { Spiel } from './regeln.ts';
import { puppeBei } from './spurenbild.ts';
import { stueckBei } from './vitrine.ts';

export const erzaehltBei = (s: Spiel, x: number, y: number): boolean => !!stueckBei(s, x, y) || puppeBei(s, x, y) || !!faehrteBei(s, x, y) || !!besuchBei(s, x, y);
/** Der nächste Punkt höchstens mehr Weltpunkte entfernt, an dem etwas zu erzählen hat. Gesucht wird in Ringen von innen nach außen, so gewinnt immer das Nächste */
export function naheBei(s: Spiel, x: number, y: number, mehr: number): { x: number; y: number } | null {
  // Einen Punkt weiter hinein, sonst entscheidet am Rand das Runden
  for (let r = 0; r <= mehr; r += 2) { const n = r ? Math.max(8, Math.ceil(r * 1.6)) : 1; for (let i = 0; i < n; i++) { const w = (i / n) * Math.PI * 2, bei = (r: number): { x: number; y: number } => ({ x: x + Math.cos(w) * r, y: y + Math.sin(w) * r }), q = bei(r), t = bei(r + 1); if (erzaehltBei(s, q.x, q.y)) return r && erzaehltBei(s, t.x, t.y) ? t : q; } } return null;
}
