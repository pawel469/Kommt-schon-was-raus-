// Die Eigenart von Riesenwald und Goldenen Dünen, Bilder dazu in eigenartbild-land.ts. Wie bei eigenart.ts entsteht alles aus der Karte neu, im Spielstand steht nichts davon.
// Urbaum: will Leere. Steht in seinem Schatten kein Haus, sind Holzfäller, Köhlerei und Sägewerk am Rand viel stärker. Oase: will Vielfalt. Sind dort vier Betriebe die einzigen ihrer Art, rastet eine Karawane, und alle an der Oase sind viel stärker. Danach darf auch Gleiches dazu, solange vier einzelne bleiben.
import type { Typ } from './daten.ts';
import { DEF } from './daten.ts';
import type { Ort } from './eigenart.ts';
import { B, GRAS, REIHE, SAND, STK, TANNE, stueckVon, zufall } from './karte.ts';
import type { Karte } from './karte.ts';
import type { Spiel } from './regeln.ts';
import { aufRuine } from './ruine.ts';

/** Weiten in Feldern, von der Mitte des Ortes bis zur Mitte des Hauses */
export const BAEUME = 4, SCHATTEN = 3.5, BAUM_WEIT = 5.5, BAUM_MAL = 3, OASEN = 4, OASE_WEIT = 5, OASE_MAL = 4, ARTEN = 4;
export const WALDWERK: Typ[] = ['holzfaeller', 'koehler', 'saegewerk'];
/** So viele Felder belegt der Ort selbst: der Stamm, der Teich mit seinem Ufer */
const MASS = { urbaum: [2, 2], oase: [4, 3] } as const;
type Land = keyof typeof MASS;
const landart = (o: Ort): Land | null => (o.art === 'urbaum' || o.art === 'oase' ? o.art : null);
export const mitte = (o: Ort): [number, number] => { const [b, h] = MASS[landart(o)!]; return [o.x + b / 2, o.y + h / 2]; };
const abstand = (o: Ort, x: number, y: number): number => { const [a, b] = mitte(o); return Math.hypot(a - x - 1, b - y - 1); };
/** Liegt das Feld unter dem Stamm oder im Teich? */
export const aufLandort = (o: Ort, x: number, y: number): boolean => { const a = landart(o); return !!a && x >= o.x && y >= o.y && x < o.x + MASS[a][0] && y < o.y + MASS[a][1]; };
/** Wie viele Betriebe sind hier die einzigen ihrer Art? dazu: ein neues Haus zählt schon beim Aussuchen des Platzes mit */
export const einzelne = (o: Ort, dazu?: Typ): number => { const l = [...(o.arten ?? []), ...(dazu ? [dazu] : [])]; return l.filter((t) => l.indexOf(t) === l.lastIndexOf(t)).length; };
/** Zöge die Karawane weiter, wenn hier noch so ein Betrieb stünde? */
export const vertreibtKarawane = (l: Ort[], t: Typ, x: number, y: number): boolean => { const o = landort(l, t, x, y); return !!o?.arten && einzelne(o) >= ARTEN && einzelne(o, t) < ARTEN; };
/** Der Urbaum, die Oase, zu der dieser Platz gehört */
export const landort = (l: Ort[], t: Typ, x: number, y: number): Ort | undefined => l.find((o) => (o.art === 'urbaum' ? WALDWERK.includes(t) && !o.trueb && abstand(o, x, y) <= BAUM_WEIT && abstand(o, x, y) > SCHATTEN : o.art === 'oase' && !!DEF[t].raus && abstand(o, x, y) <= OASE_WEIT));
export const landkraft = (s: Spiel, l: Ort[], t: Typ, x: number, y: number): number => { const o = landort(l, t, x, y); if (!o) return 1; if (o.art === 'urbaum') return BAUM_MAL; const h = s.hausAuf(x, y), da = h?.typ === t && h.x === x && h.y === y; return einzelne(o, da ? undefined : t) >= ARTEN ? OASE_MAL : 1; };
/** Nähme dieses Haus einem wachen Urbaum die Ruhe? */
export const weckt = (l: Ort[], x: number, y: number): boolean => l.some((o) => o.art === 'urbaum' && !o.trueb && abstand(o, x, y) <= SCHATTEN);
/** Der umrandete Vorschlag meidet diese Plätze, solange es andere gibt. Entscheiden darf nur, wer spielt */
export const landruhe = (l: Ort[], x: number, y: number): number => l.reduce((n, o) => Math.max(n, o.art === 'urbaum' ? (abstand(o, x, y) <= SCHATTEN ? 90 : abstand(o, x, y) <= BAUM_WEIT ? 60 : 0) : o.art === 'oase' && abstand(o, x, y) <= OASE_WEIT ? 60 : 0), 0);

// ---------- Wo liegen sie? ----------
const da = new WeakMap<Karte, Ort[]>();
/** Der erste Ort liegt gleich neben dem Startland, die anderen weiter draußen. Nur die Karte entscheidet, kein Haus: So stehen sie nach jedem Laden am selben Fleck */
function suche(s: Spiel, art: Land): Ort[] {
  const { boden, natur, fund } = s.karte, [b, h] = MASS[art], weit = art === 'urbaum' ? BAUM_WEIT : OASE_WEIT, innen = art === 'urbaum' ? SCHATTEN : 0, saat = s.z.saat, l: Ort[] = [], frei: { o: Ort; m: number; q: number }[] = [];
  const trocken = (x: number, y: number): boolean => { const k = boden[y * B + x]!; return (k === GRAS || k === SAND) && !aufRuine(s.z, x, y) && !s.imHof(x, y); };
  for (let y = 12; y < B - 14; y++) for (let x = 12; x < B - 14; x++) {
    const o: Ort = { art, x, y, id: '', trueb: false }, [X, Y] = mitte(o), m = Math.hypot(X - 45, Y - 45); if (m < 10 || m > 30) continue; let ok = true; for (let v = -1; v <= h && ok; v++) for (let u = -1; u <= b; u++) if (!trocken(x + u, y + v)) { ok = false; break; } if (!ok) continue;
    const p = stueckVon(x + 1, y + 1); if (fund[p] && Math.abs(X - (p % REIHE) * STK - 5.5) < 4 && Math.abs(Y - ((p / REIHE) | 0) * STK - 5.5) < 4) continue;
    let platz = 0, wald = 0, sand = 0; for (let v = -6; v <= 6; v++) for (let u = -6; u <= 6; u++) { const a = Math.floor(X) + u, c = Math.floor(Y) + v, k = c * B + a, r = Math.hypot(a + 1 - X, c + 1 - Y); if (r > weit) continue; if (natur[k]! && natur[k]! <= TANNE) wald++; if (boden[k] === SAND) sand++; if (r > innen && !aufLandort(o, a, c) && trocken(a, c) && trocken(a + 1, c) && trocken(a, c + 1) && trocken(a + 1, c + 1)) platz++; }
    if (platz < 40) continue; frei.push({ o, m, q: platz * 0.02 + (art === 'urbaum' ? Math.min(40, wald) * 0.03 : Math.min(60, sand) * 0.02) + zufall(x, y, saat + 91) * 1.2 });
  }
  frei.sort((p, q) => q.q - p.q); for (const [von, bis, n] of [[10, 16, 1], [13, 24, 3], [10, 30, art === 'urbaum' ? BAEUME : OASEN]] as const) for (const f of frei) { if (l.length >= n) break; if (f.m >= von && f.m < bis && l.every((o) => Math.hypot(o.x - f.o.x, o.y - f.o.y) > weit * 2)) l.push(f.o); }
  return l;
}
/** Die Orte dieser Insel, oder null, wenn sie keine von diesen hat. Steht ein Haus aus einem alten Spielstand mitten darauf, fehlt der Ort, bis es weg ist */
export function landorte(s: Spiel): Ort[] | null {
  const art: Land | null = s.z.insel === 'wald' ? 'urbaum' : s.z.insel === 'duenen' ? 'oase' : null; if (!art) return null; let l = da.get(s.karte);
  if (!l) { da.set(s.karte, (l = suche(s, art))); for (const o of l) for (let v = art === 'urbaum' ? -2 : -1; v <= MASS[art][1]; v++) for (let u = -1; u <= MASS[art][0]; u++) s.karte.natur[(o.y + v) * B + o.x + u] = 0; } // Krone und Palmen brauchen Luft
  const hier = l.filter((o) => { for (let v = 0; v < MASS[art][1]; v++) for (let u = 0; u < MASS[art][0]; u++) if (s.hausAuf(o.x + u, o.y + v) || aufRuine(s.z, o.x + u, o.y + v)) return false; return true; });
  for (const o of hier) if (art === 'urbaum') o.trueb = s.z.haeuser.some((h) => abstand(o, h.x, h.y) <= SCHATTEN); else o.arten = s.z.haeuser.filter((h) => DEF[h.typ].raus && abstand(o, h.x, h.y) <= OASE_WEIT).map((h) => h.typ);
  return hier;
}
