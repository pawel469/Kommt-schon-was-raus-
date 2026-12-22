// Dörfer: Eine Vogtei macht aus den Gebäuden ringsum einen eigenen Ort. Der Vogt, den man wählt, kann etwas besonders gut und etwas schlecht.
import { LAGERPLATZ, def } from './daten.ts';
import type { Gebaeude } from './typen.ts';
import type { Welt } from './welt.ts';

export type Bereich = 'holz' | 'nahrung' | 'berg' | 'metall' | 'bau' | 'wohnen' | 'steuer';
export const BEREICHE: Bereich[] = ['holz', 'nahrung', 'berg', 'metall', 'bau', 'wohnen', 'steuer'];
export const GUT: Record<Bereich, string> = {
  holz: 'Holz und Stein gehen schneller', nahrung: 'Äcker, Mühlen und Fischer arbeiten schneller', berg: 'Bergleute fördern schneller', metall: 'Schmelzen und Schmieden arbeiten schneller',
  bau: 'Baustellen werden schneller fertig', wohnen: 'Die Leute wohnen gern hier', steuer: 'Stattliche Häuser zahlen öfter Steuern',
};
export const SCHLECHT: Record<Bereich, string> = {
  holz: 'Holz und Stein gehen langsamer', nahrung: 'Äcker, Mühlen und Fischer arbeiten langsamer', berg: 'Bergleute fördern langsamer', metall: 'Schmelzen und Schmieden arbeiten langsamer',
  bau: 'Baustellen dauern länger', wohnen: 'Die Leute wohnen ungern hier', steuer: 'Stattliche Häuser zahlen seltener Steuern',
};
export interface Vogt { name: string; gut: Bereich; schlecht: Bereich }
export interface Dorf { name: string; vogt: Vogt | null; wahl: Vogt[]; stufe: number; leute: number; stattlich: number; neuAb: number }

export const STUFEN = ['Weiler', 'Dorf', 'Stadt'];
export const LEUTE = [0, 60, 150]; // so viele Einwohner braucht die Stufe
export const STADTHAEUSER = 2; // eine Stadt braucht dazu stattliche Häuser
const STAERKE = [25, 35, 45], SCHWAECHE = [15, 15, 0];
export const DORFABSTAND = 16, SPERRE = 1800;

const ORT1 = ['Buchen', 'Erlen', 'Stein', 'Grün', 'Lauter', 'Mühl', 'Hasel', 'Kalten', 'Linden', 'Wiesen', 'Raben', 'Birken', 'Sommer', 'Eichen'];
const ORT2 = ['au', 'bach', 'rode', 'stedt', 'feld', 'brück', 'hain', 'furt', 'dorf', 'tal'];
const RUF = ['Adele', 'Bero', 'Cordula', 'Dietmar', 'Eike', 'Frieda', 'Gerwin', 'Hilde', 'Ivo', 'Jorinde', 'Kuno', 'Luitgard', 'Marbod', 'Notburga', 'Oda', 'Roland'];
const HAUS = ['Falkner', 'Weidenbruch', 'Eberling', 'Sturmhaube', 'Rosskamp', 'Kienholz', 'Silberbach', 'Dornbusch'];

const staerke = (d: Dorf): number => STAERKE[d.stufe]!;
const schwaeche = (d: Dorf): number => SCHWAECHE[d.stufe]!;
export const dorfKreis = (g: Gebaeude): number => def('vogtei').radius! + 2 * (g.dorf?.stufe ?? 0);
export const lagerPlatz = (g: Gebaeude): number => LAGERPLATZ + 60 * (g.dorf?.stufe ?? 0);

function waehlbar(w: Welt): Vogt[] {
  const z = w.zufall, l: Vogt[] = [], frei = [...BEREICHE];
  for (let i = 0; i < 3; i++) {
    const gut = frei.splice(z.ganz(frei.length), 1)[0]!; // drei verschiedene Stärken
    const rest = BEREICHE.filter((b) => b !== gut), schlecht = rest[z.ganz(rest.length)]!;
    let name = ''; do name = `${RUF[z.ganz(RUF.length)]} ${HAUS[z.ganz(HAUS.length)]}`; while (l.some((v) => v.name === name));
    l.push({ name, gut, schlecht });
  }
  return l;
}
/** Eine fertige Vogtei bekommt einen Namen und drei Leute zur Wahl */
export function gruendeDorf(w: Welt, g: Gebaeude): void {
  const z = w.zufall, da = new Set([...w.gebaeude.values()].map((q) => q.dorf?.name));
  let name = ''; do name = ORT1[z.ganz(ORT1.length)]! + ORT2[z.ganz(ORT2.length)]!; while (da.has(name));
  g.dorf = { name, vogt: null, wahl: waehlbar(w), stufe: 0, leute: 0, stattlich: 0, neuAb: 0 };
}
/** Jedes Gebäude gehört zur nächsten Vogtei, in deren Kreis es steht */
export function ordneBezirke(w: Welt, v: number): void {
  const orte = [...w.gebaeude.values()].filter((g) => g.v === v && g.dorf);
  for (const g of w.gebaeude.values()) {
    if (g.v !== v) continue;
    let best = 0, bd = 1e9;
    for (const o of orte) { const d = Math.hypot(o.tx - g.tx, o.ty - g.ty); if (d <= dorfKreis(o) && d < bd) { bd = d; best = o.id; } }
    if (best) g.bezirk = best; else delete g.bezirk;
  }
}
export const dorfVon = (w: Welt, g: Gebaeude): Dorf | undefined => (g.bezirk ? w.gebaeude.get(g.bezirk)?.dorf : undefined);

/** Vorteil in Prozent, negativ = Nachteil */
export function einfluss(w: Welt, g: Gebaeude, b: Bereich): number {
  const d = dorfVon(w, g);
  return !d?.vogt ? 0 : d.vogt.gut === b ? staerke(d) : d.vogt.schlecht === b ? -schwaeche(d) : 0;
}
/** Faktor auf die Arbeitsdauer eines Betriebs */
export function dorfDauer(w: Welt, g: Gebaeude, dauer: number): number {
  if (!g.bezirk) return dauer;
  const r = def(g.typ).rubrik;
  return r === 'dorf' || r === 'wehr' ? dauer : Math.max(1, Math.round(dauer / (1 + einfluss(w, g, r) / 100)));
}

export function waehleVogt(w: Welt, g: Gebaeude, i: number): string {
  const d = g.dorf;
  if (!d) return 'Keine Vogtei';
  if (i < 0) {
    if (!d.vogt) return 'Es gibt noch keinen Vogt';
    d.vogt = null; d.wahl = []; d.neuAb = w.takt + SPERRE;
    return '';
  }
  if (d.vogt) return 'Der Ort hat schon einen Vogt';
  const v = d.wahl[i];
  if (!v) return 'Niemand steht zur Wahl';
  d.vogt = v; d.wahl = [];
  w.melde({ t: 'vogt', x: g.tx, y: g.ty, v: g.v, text: `${v.name} verwaltet jetzt ${d.name}` });
  return '';
}

export function taktDorf(w: Welt, g: Gebaeude): void {
  const d = g.dorf;
  if (!d || (w.takt + g.id) % 50 !== 0) return;
  if (!d.vogt && !d.wahl.length && w.takt >= d.neuAb) { d.wahl = waehlbar(w); w.melde({ t: 'vogtwahl', x: g.tx, y: g.ty, v: g.v, text: d.name }); }
  if (!d.vogt && d.wahl.length && w.voelker[g.v]!.ki) waehleVogt(w, g, 0);
  let leute = 0, stattlich = 0;
  for (const h of w.gebaeude.values()) {
    if (h.bezirk !== g.id || !h.fertig || def(h.typ).art !== 'haus') continue;
    leute += Math.round(def(h.typ).siedler! * (1 + 0.3 * (h.rang ?? 0))) - h.rest;
    if (h.rang === 2) stattlich++;
  }
  d.leute = leute; d.stattlich = stattlich;
  // Ein Ort wächst, schrumpft aber nie zurück
  const n = d.stufe + 1;
  if (n > 2 || leute < LEUTE[n]! || (n === 2 && stattlich < STADTHAEUSER)) return;
  d.stufe = n;
  w.melde({ t: 'ort', x: g.tx, y: g.ty, v: g.v, text: `${d.name} ist jetzt ${n === 1 ? 'ein Dorf' : 'eine Stadt'}` });
  ordneBezirke(w, g.v);
}
