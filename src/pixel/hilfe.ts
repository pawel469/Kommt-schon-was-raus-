// Führt durch die Lehrzeit: Wohin zeigt der Pfeil, welcher Knopf leuchtet?
import { DEF, FORSCHUNG, OHNE_STUFEN, TYPEN, ZIELE } from './daten.ts';
import type { Menge, Typ, Ware } from './daten.ts';
import { malBurg, versperrt } from './huerden.ts';
import { auslastung, knappste } from './komfort.ts';
import { LEHRZIELE, tippsAn } from './lehre.ts';
import { B, BERG, EICHE, FELS, TANNE } from './karte.ts';
import type { Haus, Spiel } from './regeln.ts';

export const HILFE_BIS = LEHRZIELE; // so viele Ziele lang
const HAND_BIS = 9, GRIFFE = 40, GEDULD = 60; // ab diesem Ziel lohnt sich Sammeln nur noch für ein paar Griffe; so viele Sekunden wartet man gern
export interface Hinweis { /* hier: auf dem Bauplatz */ hier?: true; feld?: [number, number]; knopf?: string; reiter?: string }
/** Was der Spieler gerade in der Hand oder im Blick hat */
interface Blick { bau: Typ | null; haus: Haus | null }
/** Nächster Baum oder Fels an der Burg, der gerade etwas hergibt */
function sammeln(s: Spiel, stein: boolean): Hinweis | null {
  let best: [number, number] | null = null, q = Infinity;
  for (const p of s.z.land) for (let k = 0; k < 100; k++) { const x = (p % 9) * 10 + (k % 10), y = ((p / 9) | 0) * 10 + ((k / 10) | 0), n = s.karte.natur[y * B + x]!; if (stein ? n !== FELS : n !== EICHE && n !== TANNE) continue; if (s.hausAuf(x, y) || s.inBurg(x, y) || s.leerBis(x, y)) continue; const d = Math.hypot(x - 45, y - 46); if (d < q) { q = d; best = [x, y]; } }
  return best ? { feld: [best[0] + 0.5, best[1] - (stein ? 0.2 : 0.6)] } : null;
}
/** Wie lange man auf diese Ware noch warten muss, in Sekunden */
const warte = (s: Spiel, w: Ware, n: number): number => { const f = n - s.z.w[w]; return f <= 0 ? 0 : s.rate[w] > 0 ? f / s.rate[w] : Infinity; };
/** Wie lange, bis alles davon da ist */
const fern = (s: Spiel, m: Menge): number => Object.entries(m).reduce((n, [w, p]) => Math.max(n, warte(s, w as Ware, p)), 0);
const aufwerten = (h: Haus, b: Blick): Hinweis => (b.haus === h ? { knopf: '#haus [data-auf="1"]' } : { feld: [h.x + 1, h.y - 1] });
/** Es fehlt etwas: von Hand holen, solange das hilft, kurz warten oder dafür sorgen, dass mehr davon entsteht */
function fehlt(s: Spiel, m: Menge, b: Blick): Hinweis | null {
  if (s.z.ziel < HAND_BIS) return s.z.w.holz < (m.holz ?? 0) ? sammeln(s, false) : s.z.w.stein < (m.stein ?? 0) ? sammeln(s, true) : null;
  let w: Ware | null = null, lang = 0; for (const q in m) { const n = warte(s, q as Ware, m[q as Ware]!); if (n > lang) { lang = n; w = q as Ware; } } if (!w) return null; const rest = m[w]! - s.z.w[w];
  if ((w === 'holz' || w === 'stein') && lang > 5 && rest <= s.handkraft() * GRIFFE) return sammeln(s, w === 'stein'); return lang > GEDULD ? mehr(s, w, m, b) : null;
}
/** Wer stellt das her? Dieses Haus bauen oder aufwerten. Fehlt ihm selbst etwas, geht es dort weiter. spar: worauf gerade gespart wird */
function mehr(s: Spiel, w: Ware, spar: Menge, b: Blick, tief = 0): Hinweis | null {
  const l = TYPEN.filter((t) => DEF[t].raus?.[w] && s.bekannt(t)); if (!l.length || tief > 4) return null; const t = l.reduce((x, y) => (s.zahl(y) > s.zahl(x) ? y : x));
  if (!s.zahl(t)) return bau(s, t, b, tief + 1); if (auslastung(s, t) < 0.9) return mehr(s, knappste(s, t)!, spar, b, tief + 1);
  const h = s.z.haeuser.reduce<Haus | null>((x, y) => (y.typ === t && (!x || y.st < x.st) ? y : x), null)!, kraft = s.kraft(h), jetzt = fern(s, spar);
  const lohnt = (p: Menge, dazu: number): boolean => s.reicht(p) && (Object.entries(p).every(([q, n]) => !spar[q as Ware] || n <= Math.max(spar[q as Ware]! / 3, s.z.w[q as Ware] - spar[q as Ware]!)) || (!tief && Object.entries(spar).every(([q, n]) => { const f = n + (p[q as Ware] ?? 0) - s.z.w[q as Ware]; return f <= 0 || f / Math.max(1e-9, s.rate[q as Ware] + (q === w ? dazu : 0)) < jetzt * 0.95; }))); // entweder bleibt das Ersparte fast ganz liegen, oder man ist trotz der Ausgabe früher am Ziel
  h.st++; const mehrKraft = s.kraft(h) - kraft; h.st--; const je = DEF[t].raus![w]!;
  if (h.st < s.hoechstStufe(h) && lohnt(s.stufenPreis(h), je * mehrKraft)) return aufwerten(h, b);
  if (w === 'holz' || w === 'stein') for (const p of [...(h.st < s.hoechstStufe(h) ? [s.stufenPreis(h)] : []), ...(s.besterPlatz(t) && s.arbeiter() + DEF[t].leute <= s.leute() ? [s.preis(t)] : [])]) { const f = (p[w] ?? 0) - s.z.w[w]; if (f > 0 && f <= s.handkraft() * GRIFFE && s.reicht({ ...p, [w]: 0 })) return sammeln(s, w === 'stein'); } // die Quelle selbst ist trocken: das Letzte dafür von Hand holen
  if (!lohnt(s.preis(t), 0) || !s.besterPlatz(t)) { const p = h.st < s.hoechstStufe(h) ? s.stufenPreis(h) : s.preis(t), q = (Object.keys(p) as Ware[]).find((x) => x !== w && s.z.w[x] < p[x]!); return q ? mehr(s, q, spar, b, tief + 1) : null; } // es fehlt schon an dem, woraus man die Quelle ausbaut
  if (s.arbeiter() + DEF[t].leute <= s.leute()) return bau(s, t, b, tief + 1);
  if (lohnt(s.preis('haus'), 0)) return bau(s, 'haus', b, tief + 1); // alle haben schon Arbeit: erst Platz für neue Leute
  const enge = s.z.haeuser.filter((q) => q.typ === 'haus' && q.st < s.hoechstStufe(q) && lohnt(s.stufenPreis(q), 0)).sort((x, y) => x.st - y.st)[0]; return enge ? aufwerten(enge, b) : null;
}
/** Ein Naturwesen lauert und versperrt den Weg: erst die Burg stärken, soweit das bald geht, dann stell dich. Auch eine Niederlage bringt mehr als ewiges Warten */
function wesen(s: Spiel, b: Blick): Hinweis | null {
  const stell = { knopf: '[data-tu=stellen]:not(:disabled)' }, a = s.aussicht(); if (a >= 1.2) return stell;
  const p = s.burgReif() ? s.burgPreis() : null; if (p && s.reicht(p)) return { knopf: '[data-tu=burg]', reiter: 'bauen' }; return p && a < 1 && fern(s, p) < 900 ? fehlt(s, p, b) : stell;
}
/** Die Burg bremst: ausbauen, und wenn das Dorf dafür noch zu klein ist, erst ein Wohnhaus */
function hof(s: Spiel, b: Blick): Hinweis | null { const p = s.burgPreis(); return !p ? null : !s.burgReif() ? bau(s, 'haus', b) : s.reicht(p) ? { knopf: '[data-tu=burg]', reiter: 'bauen' } : fehlt(s, p, b); }
const lauert = (s: Spiel): boolean => !!s.z.kampf && !s.z.kampf.aus;
function land(s: Spiel, berg: boolean, b: Blick): Hinweis | null {
  if (lauert(s)) return wesen(s, b); const fels = [...Array(81).keys()].filter((p) => { let n = 0; for (let k = 0; k < 100; k++) if (s.karte.boden[(((p / 9) | 0) * 10 + ((k / 10) | 0)) * B + (p % 9) * 10 + (k % 10)] === BERG) n++; return n > 12; });
  const weg = (p: number, q: number): number => Math.hypot((p % 9) - (q % 9), ((p / 9) | 0) - ((q / 9) | 0)), nah = (p: number): number => fels.reduce((n, q) => (s.karte.fund[q] === 3 ? n : Math.min(n, weg(p, q))), 9); // liegt kein Berg am Rand, geht es auf den nächsten zu
  let best = -1, q = Infinity; for (let p = 0; p < 81; p++) if (s.kaufbar(p) && s.karte.fund[p] !== 3 && !versperrt(s, p)) { const d = weg(p, 40) - (s.karte.fund[p] ? 0.5 : 0) + (berg ? nah(p) * 9 : 0); if (d < q) { q = d; best = p; } }
  if (best < 0) return null; const m = s.landPreis(best); return s.reicht(m) ? { feld: [(best % 9) * 10 + 5, ((best / 9) | 0) * 10 + (s.karte.fund[best] ? 6.2 : 4.4)] } : fehlt(s, m, b);
}
function bau(s: Spiel, t: Typ, b: Blick, tief = 0): Hinweis | null {
  if (tief > 6) return null; if (!s.offen(t)) return bau(s, DEF[t].nach!, b, tief + 1); if (t !== 'haus' && s.arbeiter() + DEF[t].leute > s.leute()) return platz(s, b, tief + 1);
  const p = s.preis(t); if (!s.reicht(p)) return fehlt(s, p, b); const o = s.besterPlatz(t); if (!o) return land(s, DEF[t].boden === 'berg', b);
  return b.bau === t ? { hier: true, feld: [o.x + 1, o.y + 1.25] } : { knopf: `[data-bau=${t}]`, reiter: 'bauen' };
}
/** Es fehlen Leute: ein Wohnhaus bauen, oder eines aufwerten, wenn das früher geht */
function platz(s: Spiel, b: Blick, tief: number): Hinweis | null {
  if (s.z.ziel >= HAND_BIS && b.bau !== 'haus') { const h = s.z.haeuser.filter((q) => q.typ === 'haus' && q.st < s.hoechstStufe(q)).sort((x, y) => x.st - y.st)[0]; if (h && s.reicht(s.stufenPreis(h)) && !s.reicht(s.preis('haus'))) return aufwerten(h, b); }
  return bau(s, 'haus', b, tief);
}
/** Der nächste Handgriff zum laufenden Ziel. Hat man ein Gebäude in der Hand, zeigt der Pfeil später nur noch auf dessen Bauplatz, denn jeder andere Klick würde bauen. Hilft es gerade nicht weiter, leuchtet sein Knopf: noch ein Klick legt es weg */
export function hinweis(s: Spiel, gewaehlt: Typ | null, haus: Haus | null, ziel = s.z.ziel): Hinweis | null { const h = rat(s, gewaehlt, haus, ziel); return gewaehlt && s.z.ziel >= HAND_BIS && h?.feld && !h.hier ? { knopf: `[data-bau=${gewaehlt}]`, reiter: 'bauen' } : h; }
function rat(s: Spiel, gewaehlt: Typ | null, haus: Haus | null, ziel: number): Hinweis | null {
  if (!tippsAn(s) || s.z.lauf > 1 || ziel >= HILFE_BIS) return null; const w = ZIELE[ziel]!.wenn, b = { bau: gewaehlt, haus };
  if (w.a === 'ware') return sammeln(s, false); if (w.a === 'bau') return bau(s, w.t, b); if (w.a === 'land') return land(s, ziel >= 16, b); // danach braucht man einen Berg für die Minen
  if (w.a === 'forsch') { const l = FORSCHUNG.filter((f) => s.forschbar(f.id)), f = l.find((q) => s.reicht(s.ideenPreis(q.id))); if (f) return { knopf: '[data-forsch]:not(:disabled)', reiter: 'forschung' }; const n = l.sort((x, y) => fern(s, s.ideenPreis(x.id)) - fern(s, s.ideenPreis(y.id)))[0]; return n ? fehlt(s, s.ideenPreis(n.id), b) : null; }
  if (w.a === 'stufe') { let h: Haus | null = null; for (const q of s.z.haeuser) if (!OHNE_STUFEN.has(q.typ) && (!h || q.st > h.st)) h = q; if (!h) return null; if (h.st >= s.hoechstStufe(h)) return hof(s, b); const p = s.stufenPreis(h); return s.reicht(p) ? aufwerten(h, b) : fehlt(s, p, b); }
  if (w.a === 'mal') { if (lauert(s)) return wesen(s, b); if (s.z.burg < malBurg(s)) return hof(s, b); const p = s.malPreis(); return !p ? null : s.reicht(p) ? { knopf: '[data-tu=mal]', reiter: 'grenze' } : fehlt(s, p, b); }
  return null;
}
