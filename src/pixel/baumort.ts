// Der Ort der beiden Bäume: öffnen, malen, leuchten lassen und wieder schließen. Rechnet nichts, das macht regeln.ts
import { BB, BH, baumbild, baumleben, saftweg } from './baumbild.ts';
import type { Baumart } from './baumbild.ts';
import { laubdichte } from './baumtafel.ts';
import type { Spiel } from './regeln.ts';

export const ort: { art: Baumart | null; zeigt: string } = { art: null, zeigt: '' };
let gemalt = '', saft: { id: string; t: number } | null = null, blende = 0;
const e = (id: string): HTMLElement => document.getElementById(id)!;
export const baumOffen = (): boolean => !!ort.art;
export function oeffneBaum(art: Baumart): void { ort.art = art; ort.zeigt = ''; gemalt = ''; saft = null; blende = 0; e('baum').className = 'auf ' + art; }
export function schliesseBaum(): void { ort.art = null; e('baum').className = ''; }
/** Ein Lichtstrom läuft vom Fuß des Baums bis zu diesem Zweig, erst dann treibt er aus */
export function treibe(id: string): void { saft = { id, t: 0 }; }
/** Jedes Bild: malt neu, wenn etwas gewachsen ist, und lässt es leben */
export function maleBaum(s: Spiel, t: number, dt: number, ruhig: boolean): void {
  const art = ort.art; if (!art) return; const d = laubdichte(s, art), wartet = saft && saft.t < 0.7 ? saft.id : '', wie = (id: string): number => (id === wartet && d(id) < 0.62 && (s.z.erbe[id] ?? 0) < 2 ? 0 : d(id));
  const k = art + s.z.forsch.length + '.' + Object.values(s.z.erbe).join() + '.' + wartet + s.z.lauf, g = (e('baumbild') as HTMLCanvasElement).getContext('2d')!; if (k !== gemalt) { gemalt = k; g.drawImage(baumbild(art, wie, s.z.steine), 0, 0); }
  const l = (e('baumleben') as HTMLCanvasElement).getContext('2d')!; baumleben(l, art, ruhig ? 0 : t, wie, s.z.lauf - 1);
  if (saft) { saft.t += dt * 1.1; if (saft.t > 1.3) saft = null; else saftweg(l, art, saft.id, saft.t); } blende = Math.min(1, blende + dt * 2);
  const h = e('baum'), q = Math.min(h.clientWidth / BB, h.clientHeight / BH), b = e('baumblatt').style; b.width = Math.round(BB * q) + 'px'; b.height = Math.round(BH * q) + 'px'; b.fontSize = Math.max(16, Math.min(30, 10 * q)) + 'px'; h.style.setProperty('--k', String(q)); b.opacity = ruhig ? '1' : String(blende);
}
