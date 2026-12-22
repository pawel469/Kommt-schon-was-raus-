// Ziele einer Partie: Eroberung, Grenzmal, Wohlstand oder endlos mit Meilensteinen
import { NAHRUNG, W, def, istSoldat } from './daten.ts';
import type { Gebaeude } from './typen.ts';
import type { Welt } from './welt.ts';

export type Ziel = 'eroberung' | 'grenzmal' | 'wohlstand' | 'endlos' | 'auftrag'; // auftrag: Kapitel im Feldzug, siehe feldzug.ts
export const ZIELE: { id: Ziel; name: string; text: string }[] = [
  { id: 'eroberung', name: 'Eroberung', text: 'Nimm allen Gegnern Türme und Burg ab.' },
  { id: 'grenzmal', name: 'Grenzmal', text: 'Baue das große Grenzmal und halte es fünf Minuten.' },
  { id: 'wohlstand', name: 'Wohlstand', text: 'Halte zwei Minuten lang 180 Siedler, 120 Nahrung und 20 Gold.' },
  { id: 'endlos', name: 'Endlos', text: 'Baue, solange du willst. Meilensteine statt Sieg.' },
];
/** So viele Takte muss ein Ziel gehalten werden */
export const HALTEN: Record<Ziel, number> = { eroberung: 0, grenzmal: 3000, wohlstand: 1200, endlos: 0, auftrag: 0 };
export const zielVon = (w: Welt): Ziel => w.einst.ziel ?? 'eroberung';

export interface Teil { name: string; bild: string; ist: number; soll: number }
export function malVon(w: Welt, v: number): Gebaeude | undefined {
  for (const g of w.gebaeude.values()) if (g.v === v && g.typ === 'grenzmal') return g;
  return undefined;
}
/** Wie weit ist ein Volk? Alle Teile erfüllt = das Halten beginnt */
export function fortschritt(w: Welt, v: number): Teil[] {
  const z = zielVon(w);
  if (z === 'grenzmal') {
    const g = malVon(w, v), d = def('grenzmal');
    return [{ name: 'Baustoff verbaut', bild: 'g:grenzmal', ist: !g ? 0 : g.fertig ? d.brett + d.stein : g.verbautB + g.verbautS, soll: d.brett + d.stein }];
  }
  if (z !== 'wohlstand') return [];
  const l = w.zaehleWaren(v);
  return [
    { name: 'Siedler', bild: 'f:traeger', ist: w.zaehleLeute(v).gesamt!, soll: 180 },
    { name: 'Nahrung', bild: 'w:brot', ist: NAHRUNG.reduce((a, q) => a + l[W[q]]!, 0), soll: 120 },
    { name: 'Gold', bild: 'w:gold', ist: l[W.gold]!, soll: 20 },
  ];
}
export function erfuellt(w: Welt, v: number): boolean {
  if (zielVon(w) === 'grenzmal') return !!malVon(w, v)?.fertig;
  const t = fortschritt(w, v);
  return t.length > 0 && t.every((q) => q.ist >= q.soll);
}

export interface Meilenstein { id: string; name: string; ist: (w: Welt, v: number) => number; soll: number }
const erz = (q: keyof typeof W) => (w: Welt, v: number): number => w.voelker[v]!.erzeugt[W[q]]!;
export const MEILENSTEINE: Meilenstein[] = [
  { id: 'brett', name: '100 Bretter gesägt', ist: erz('brett'), soll: 100 },
  { id: 'leute1', name: '100 Siedler', ist: (w, v) => w.zaehleLeute(v).gesamt!, soll: 100 },
  { id: 'brot', name: '50 Brote gebacken', ist: erz('brot'), soll: 50 },
  { id: 'jahr', name: 'Den ersten Winter überstanden', ist: (w) => Math.floor(w.takt / 6000), soll: 1 },
  { id: 'eisen', name: '50 Eisen geschmolzen', ist: erz('eisen'), soll: 50 },
  { id: 'heer', name: '40 Soldaten unter Waffen', ist: (w, v) => { let n = 0; for (const u of w.einheiten.values()) if (u.v === v && istSoldat(u.beruf)) n++; return n; }, soll: 40 },
  { id: 'gold', name: '30 Gold geschmolzen', ist: erz('gold'), soll: 30 },
  { id: 'leute2', name: '250 Siedler', ist: (w, v) => w.zaehleLeute(v).gesamt!, soll: 250 },
  { id: 'gebaut', name: '100 Gebäude errichtet', ist: (w, v) => w.voelker[v]!.gebaut, soll: 100 },
  { id: 'bier', name: '60 Bier gebraut', ist: erz('bier'), soll: 60 },
  { id: 'strasse', name: '150 Felder Straße', ist: (w, v) => { let n = 0; for (let k = 0; k < w.n; k++) if (w.strasse[k] === 2 && w.land[k] === v) n++; return n; }, soll: 150 },
  { id: 'handel', name: '20 Handelsreisen', ist: (w, v) => w.voelker[v]!.gehandelt ?? 0, soll: 20 },
  { id: 'stadt', name: 'Eine Stadt gegründet', ist: (w, v) => { let n = 0; for (const g of w.gebaeude.values()) if (g.v === v && g.dorf?.stufe === 2) n++; return n; }, soll: 1 },
  { id: 'bund', name: 'Ein freies Dorf verbündet', ist: (w, v) => w.orte.filter((o) => o.freund === v).length, soll: 1 },
  { id: 'lager', name: 'Zwei Lager von Räubern oder Wölfen besiegt', ist: (w, v) => w.voelker[v]!.lager ?? 0, soll: 2 },
  { id: 'jahre', name: 'Fünf Jahre regiert', ist: (w) => Math.floor(w.takt / 6000), soll: 5 },
  { id: 'leute3', name: '500 Siedler', ist: (w, v) => w.zaehleLeute(v).gesamt!, soll: 500 },
];

/** Alle zwei Sekunden: Ziele prüfen. Gibt den Sieger zurück oder -1 */
export function pruefeZiele(w: Welt): number {
  const z = zielVon(w), dauer = HALTEN[z];
  for (const v of w.voelker) {
    if (v.besiegt) continue;
    if (z === 'endlos') {
      if (v.ki) continue;
      v.marken ??= [];
      for (const m of MEILENSTEINE) if (!v.marken.includes(m.id) && m.ist(w, v.id) >= m.soll) { v.marken.push(m.id); w.melde({ t: 'marke', x: 0, y: 0, v: v.id, text: m.name }); }
      continue;
    }
    if (!dauer) continue;
    const seit = v.haelt ?? 0, da = erfuellt(w, v.id), g = malVon(w, v.id) ?? w.burgVon(v.id);
    const x = g?.tx ?? 0, y = g?.ty ?? 0;
    if (!da) { if (seit) { v.haelt = 0; w.melde({ t: 'zielweg', x, y, v: v.id }); } continue; }
    if (!seit) { v.haelt = w.takt; w.melde({ t: 'zielda', x, y, v: v.id }); continue; }
    const rest = dauer - (w.takt - seit);
    if (rest <= 0) return v.id;
    if (rest <= 600 && rest > 575) w.melde({ t: 'zielbald', x, y, v: v.id });
  }
  return -1;
}
