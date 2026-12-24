import type { Spiel } from './regeln.ts';

export type Reiter = 'bauen' | 'forschung' | 'grenze' | 'see' | 'reich' | 'kontor' | 'schutz' | 'schatz' | 'erfolge' | 'menue';
/** Reiter erscheinen erst, wenn man etwas damit anfangen kann */
export function reiterDa(s: Spiel): Reiter[] {
  if (s.z.pruef) return ['bauen', 'forschung', ...(s.z.pruef.id === 'jagd' || s.z.pruef.tisch?.includes('jagd') ? ['schutz' as const] : []), 'menue'];
  const z = s.z, alt = z.lauf > 1 || z.siege > 0, r: Reiter[] = ['bauen']; if (alt || z.forsch.length || s.zahl('haus')) r.push('forschung'); if (alt || z.mal || s.zahl('markt') || z.steine > 0 || s.ertrag() > 0) r.push('grenze'); if (s.hafenOffen()) r.push('see'); if (s.reichOffen()) r.push('reich'); if (s.kontorOffen()) r.push('kontor'); if (s.schutzDa()) r.push('schutz'); if (z.wesen.length) r.push('schatz'); if (z.erfolge.length || z.freunde.da.length || z.freunde.neu) r.push('erfolge'); r.push('menue'); return r;
}
