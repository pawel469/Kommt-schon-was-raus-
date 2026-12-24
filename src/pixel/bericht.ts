// Rückkehrbericht: Was in der Pause dazukam, was stockte und womit es weitergeht. Nur Anzeige, gerechnet wird in regeln.ts
import { burgbild, schiffbild, url } from './bilder.ts';
import { DEF, STAEMME, TYPEN, WAREN, WERT, WNAME, ZIELE } from './daten.ts';
import type { Menge, Typ, Ware } from './daten.ts';
import { GEGNER } from './gegner.ts';
import { wesenbild } from './gegnerbild.ts';
import { auslastung, knappste } from './komfort.ts';
import { kurz } from './regeln.ts';
import type { Rueckkehr, Spiel } from './regeln.ts';
import { balken, bild, dauer, perle } from './teile.ts';

export const MEISTE = 6; // so viele Waren stehen einzeln da
export interface Stau { w: Ware; wem: { t: Typ; a: number }[] }
export interface Bericht extends Rueckkehr { stau: Stau[] }
/** Rechnet die Pause nach und schaut dabei, welche Werkstätten auf Zutaten warten mussten */
export function holeBericht(s: Spiel, sek: number): Bericht {
  const m = new Map<Typ, { summe: number; w: Partial<Record<Ware, number>> }>(); let n = 0, i = 0;
  const r = s.holeNach(sek, () => { if (i++ % 8) return; n++; for (const t of TYPEN) { if (!DEF[t].rein || !s.zahl(t)) continue; const a = auslastung(s, t), q = m.get(t) ?? { summe: 0, w: {} }, w = knappste(s, t)!; m.set(t, q); q.summe += a; if (a < 0.95) q.w[w] = (q.w[w] ?? 0) + 1 - a; } });
  const nach = new Map<Ware, Stau>(); for (const [t, q] of m) { const a = q.summe / n, l = Object.keys(q.w) as Ware[]; if (a > 0.7 || !l.length) continue; const w = l.reduce((x, y) => (q.w[y]! > q.w[x]! ? y : x)), e = nach.get(w) ?? { w, wem: [] }; e.wem.push({ t, a }); nach.set(w, e); }
  const schwere = (e: Stau): number => e.wem.reduce((k, q) => k + (1 - q.a) * s.zahl(q.t), 0); return { ...r, stau: [...nach.values()].sort((a, b) => schwere(b) - schwere(a)) };
}
/** Die wertvollsten Waren zuerst ausgesucht, gezeigt in der gewohnten Reihenfolge */
export function wichtigste(plus: Menge): { oben: Ware[]; rest: Ware[] } {
  const l = WAREN.filter((w) => (plus[w] ?? 0) > 0.5), wert = (w: Ware): number => plus[w]! * WERT[w], oben = new Set([...l].sort((a, b) => wert(b) - wert(a)).slice(0, l.length === MEISTE + 1 ? MEISTE - 1 : MEISTE)); // „eine weitere Ware“ lohnt keine eigene Zeile, darum dann zwei
  return { oben: l.filter((w) => oben.has(w)), rest: l.filter((w) => !oben.has(w)) };
}
export interface Naechstes { kopf: string; text: string; stand?: number; wesen?: number }
/** Womit es weitergeht: das lauernde Wesen, wenn es im Weg steht, das laufende Ziel oder auf fremden Inseln das Wahrzeichen und die Wünsche */
export function naechstes(s: Spiel): Naechstes | null {
  const z = s.z, k = z.kampf, m = s.malPreis(), a = ZIELE[z.ziel]?.wenn.a; if (k && !k.aus && (z.insel || a === 'land' || a === 'mal')) { const g = GEGNER[k.nr]!; return { kopf: g.name, text: s.aussicht() >= 1 ? 'Du bist stark genug. Stell dich!' : 'Mach die Burg stärker, dann stell dich.', wesen: k.nr }; }
  if (!z.insel) { const q = ZIELE[z.ziel]; return q ? { kopf: 'Dein nächstes Ziel', text: q.text, stand: s.erfuellt(q.wenn) } : null; }
  if (z.feld && z.mal < s.malStufen()) return { kopf: 'Dein nächstes Ziel', text: z.feld.frei.length > 8 ? 'Besiege den Nebelkönig' : z.feld.krieg ? 'Halte die Belagerung durch' : 'Erobere die nächste Festung', stand: (z.feld.frei.length - 1) / 8 };
  if (m) return { kopf: s.insel()!.zeichen, text: `Baue Abschnitt ${z.mal + 1} von ${s.insel()!.stufen}`, stand: Object.entries(m).reduce((n, [w, p]) => Math.min(n, z.w[w as Ware] / p), 1) };
  const w = s.insel()!.wuensche.find((_, i) => !s.wunschDa(i)); return w ? { kopf: 'Ein offener Wunsch', text: w.text, stand: s.erfuellt(w.wenn) } : null;
}
export function berichtText(s: Spiel, r: Bericht): string {
  const { oben, rest } = wichtigste(r.plus), farbe = STAEMME[s.z.stamm]!.farbe, muede = r.weg - r.sek > 60, z = naechstes(s), zeile = (icon: string, titel: string, text: string, mehr = ''): string => `<div class="zeile">${icon}<div><b>${titel}</b><span>${text}</span>${mehr}</div></div>`;
  let h = `<h2>Willkommen zurück!</h2><p>${muede ? `Du warst ${dauer(r.weg)} weg.<br>Deine Leute haben ${dauer(r.sek)} gearbeitet und sich dann ausgeruht.` : `Deine Leute haben ${dauer(r.sek)} ohne dich weitergearbeitet.`}</p>`;
  h += oben.length ? `<div class="ertrag">${oben.map((w) => `<div>${bild(w)}<span>${WNAME[w]}</span><b>+${kurz(r.plus[w]!)}</b></div>`).join('')}</div>` : '<p>Bei den Waren kam nichts dazu.</p>'; if (rest.length) h += `<div class="rest"><span>Dazu ${rest.length} weitere Waren</span>${rest.map((w) => bild(w)).join('')}</div>`;
  if (r.fahrten) h += zeile(`<img src="${url(schiffbild(farbe, false, 0))}" alt="">`, r.fahrten === 1 ? 'Ein Schiff ist heimgekehrt' : `${r.fahrten} Schiffe sind heimgekehrt`, r.funde ? `Dazu kamen ${kurz(r.perlen)} Perlen und ${r.funde} Fundstücke` : `Dazu kamen ${kurz(r.perlen)} Perlen`); else if (r.perlen) h += zeile(perle(), `${kurz(r.perlen)} Perlen`, 'Frisch aus dem Meer');
  for (const q of r.stau.slice(0, r.fahrten || r.perlen ? 1 : 2)) h += zeile(bild(q.w), `Zu wenig ${WNAME[q.w]}`, q.wem.slice(0, 2).map((x) => `${DEF[x.t].name} schaffte nur ${Math.round(x.a * 100)} %`).join(', '));
  if (z) h += `<div class="weiter">${zeile(`<img src="${url(z.wesen === undefined ? burgbild(farbe, false, 0, s.z.burg) : wesenbild(z.wesen, 0))}" alt="">`, z.kopf, z.text, z.stand === undefined ? '' : balken(z.stand))}</div>`;
  return h + '<div class="mitte"><button class="knopf" data-w="ok">Weiter</button></div>';
}
