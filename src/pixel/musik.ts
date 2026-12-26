// Die Musik als reine Noten: Jede Insel hat vier eigene Stücke, die aus ihrer Saat entstehen und immer gleich klingen.
// Fremde Inseln haben dazu eine eigene Farbe: Tonleitern, Tonhöhe, Tempo und das Instrument, das singt (FARBEN).
// Aufbau: Vorspiel, A, A, B, A, Ausklang, Stille. Je größer die Siedlung, desto mehr Instrumente spielen mit.
export type Stimme = 'zupf' | 'bass' | 'floete' | 'horn' | 'rohr' | 'stab' | 'flaeche' | 'trommel' | 'schelle' | 'glocke';
export interface Note { t: number; hz: number; lang: number; stimme: Stimme; g: number } // t und lang in Achteln
export interface Lage { saat: number; stueck: number; winter: boolean; nacht: boolean; schicht: number; ort?: string; tag?: number; jahr?: number; runde?: number } // ort: Kennung der Insel, leer auf ruhigen Inseln; tag: 0 Morgen, 1 Tag, 2 Abend; jahr: 0 Frühling, 1 Sommer, 2 Herbst; runde: wie oft alle vier Stücke schon liefen
interface Ton { t: number; s: number; lang: number }
interface Weise { leiter: number[]; grund: number; achtel: number; dauer: number; akkA: number[]; akkB: number[]; a: Ton[][]; b: Ton[][]; b2: Ton[][] }

export const FORM = 44, STUECKE = 4; // Takte je Durchgang samt Stille am Ende, Stücke je Insel
const TONARTEN = [
  { leiter: [0, 2, 4, 5, 7, 9, 11], grund: 146.83, a: [0, 3, 0, 4, 0, 3, 4, 0], b: [5, 3, 0, 4, 5, 3, 4, 4] },
  { leiter: [0, 2, 3, 5, 7, 9, 10], grund: 146.83, a: [0, 3, 0, 6, 0, 3, 6, 0], b: [2, 6, 3, 0, 2, 6, 3, 6] },
  { leiter: [0, 2, 4, 5, 7, 9, 10], grund: 164.81, a: [0, 6, 3, 0, 0, 6, 3, 0], b: [3, 0, 6, 3, 3, 0, 6, 6] },
  { leiter: [0, 2, 4, 6, 7, 9, 11], grund: 130.81, a: [0, 1, 0, 4, 0, 1, 4, 0], b: [5, 1, 0, 4, 5, 1, 4, 1] },
  { leiter: [0, 1, 4, 5, 7, 8, 10], grund: 146.83, a: [0, 1, 0, 3, 0, 1, 3, 0], b: [3, 6, 1, 0, 3, 6, 1, 1] }, // Wüste
  { leiter: [0, 1, 3, 5, 7, 8, 10], grund: 146.83, a: [0, 1, 0, 6, 0, 1, 6, 0], b: [5, 6, 1, 0, 5, 6, 1, 6] }, // dunkel und schwer
  { leiter: [0, 2, 3, 5, 7, 8, 10], grund: 146.83, a: [0, 5, 0, 3, 0, 5, 6, 0], b: [2, 6, 5, 0, 2, 6, 5, 6] }, // wehmütig
];
/** arten: die vier Stücke als Nummern in TONARTEN; hoch: Halbtöne; eile: Tempo; singt: Melodie; schlag: so viel früher kommt die Trommel dazu */
export interface Farbe { arten: number[]; hoch: number; eile: number; singt: Stimme; schlag: number }
const RUHIG: Farbe = { arten: [], hoch: 0, eile: 1, singt: 'floete', schlag: 0 };
export const FARBEN: Record<string, Farbe> = {
  bluete: { arten: [3, 0, 3, 2], hoch: 2, eile: 1.05, singt: 'floete', schlag: 0 }, wald: { arten: [1, 2, 1, 0], hoch: -1, eile: 0.94, singt: 'horn', schlag: 0 },
  moor: { arten: [6, 1, 6, 1], hoch: -3, eile: 0.86, singt: 'rohr', schlag: 0 }, duenen: { arten: [4, 2, 4, 4], hoch: 0, eile: 1, singt: 'rohr', schlag: 1 },
  nord: { arten: [6, 1, 6, 1], hoch: 3, eile: 0.95, singt: 'glocke', schlag: 0 }, ring: { arten: [2, 0, 2, 3], hoch: 3, eile: 1.08, singt: 'stab', schlag: 1 },
  stein: { arten: [1, 6, 1, 2], hoch: -3, eile: 0.9, singt: 'horn', schlag: 0 }, feuer: { arten: [5, 4, 5, 6], hoch: -2, eile: 1.04, singt: 'horn', schlag: 1 },
  grotte: { arten: [3, 1, 3, 3], hoch: 5, eile: 0.84, singt: 'glocke', schlag: 0 }, herz: { arten: [0, 3, 2, 0], hoch: 1, eile: 1, singt: 'floete', schlag: 1 },
  fest: { arten: [1, 2, 6, 0], hoch: -2, eile: 1.03, singt: 'horn', schlag: 1 },
};
export const farbeVon = (ort = ''): Farbe => FARBEN[ort] ?? RUHIG;
const WINTER = { leiter: [0, 2, 3, 5, 7, 8, 10], a: [0, 5, 2, 6, 0, 5, 6, 0], b: [3, 0, 5, 6, 3, 0, 5, 6] };
const SCHRITT8 = [[[0, 2], [2, 2], [4, 2], [6, 2]], [[0, 3], [3, 1], [4, 4]], [[0, 2], [2, 1], [3, 1], [4, 3], [7, 1]], [[0, 4], [4, 2], [6, 2]], [[0, 1], [1, 1], [2, 2], [4, 4]]];
const SCHRITT6 = [[[0, 2], [2, 2], [4, 2]], [[0, 3], [3, 1], [4, 2]], [[0, 4], [4, 2]], [[0, 1], [1, 1], [2, 2], [4, 2]]];

/** Drei Arten, den Akkord zu zupfen, je Runde eine andere */
const LAUF = [[[0, 4, 7, 9, 7, 4, 7, 4], [0, 4, 9, 7, 4, 7, 9, 7], [0, 7, 4, 7, 9, 7, 4, 7]], [[0, 4, 7, 9, 7, 4], [0, 7, 4, 9, 4, 7], [0, 4, 9, 7, 9, 4]]];

function wuerfel(n: number): () => number { let a = n >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const tonhoehe = (leiter: number[], grund: number, s: number): number => grund * 2 ** (Math.floor(s / 7) + leiter[((s % 7) + 7) % 7]! / 12);

/** Acht Takte Melodie: Frage und Antwort. Betonte Töne gehören zum Akkord, dazwischen geht es in Schritten */
function satz(r: () => number, akk: number[], achtel: number, heim: boolean): Ton[][] {
  const vorrat = achtel === 8 ? SCHRITT8 : SCHRITT6, muster = [vorrat[(r() * vorrat.length) | 0]!, vorrat[(r() * vorrat.length) | 0]!], takte: Ton[][] = []; let s = 7 + [0, 2, 4][(r() * 3) | 0]!, auf = r() < 0.5 ? 1 : -1;
  const akkordton = (a: number, nah: number): number => { let best = 7, q = Infinity; for (let k = 4; k <= 15; k++) if ([0, 2, 4].includes((((k - a) % 7) + 7) % 7)) { const d = Math.abs(k - nah); if (d < q) { q = d; best = k; } } return best; };
  for (let i = 0; i < 8; i++) {
    const a = akk[i]!; if ((i === 4 || i === 5) && akk[i - 4] === a) { takte.push(takte[i - 4]!); s = takte[i - 4]!.at(-1)!.s; continue; }
    if (i === 3 || i === 7) { s = i === 7 && heim ? (s > 10 ? 14 : 7) : akkordton(a, s); takte.push([{ t: 0, s, lang: achtel - 1 }]); continue; }
    const takt: Ton[] = [];
    for (const [t, lang] of muster[i % 2]!) { if (t! % 4 === 0) s = akkordton(a, s + (r() < 0.5 ? auf * 2 : 0)); else { if (r() < 0.25) auf = -auf; s += auf; } if (s > 14) { s = 13; auf = -1; } if (s < 5) { s = 6; auf = 1; } if (t! % 4 === 0) s = akkordton(a, s); takt.push({ t: t!, s, lang: lang! }); }
    takte.push(takt);
  }
  return takte;
}
const fertig = new Map<string, Weise>();
export function weise(saat: number, stueck: number, winter: boolean, ort = ''): Weise {
  const f = farbeVon(ort), k = `${saat}.${stueck}.${winter}.${ort}`, da = fertig.get(k); if (da) return da; if (fertig.size > 40) fertig.clear();
  const r = wuerfel(Math.imul(saat | 0, 7919) + stueck * 104729 + 17), T = TONARTEN[f.arten[stueck] ?? (stueck + (Math.abs(saat | 0) % 4)) % 4]!, h = winter ? WINTER : T, achtel = stueck % 2 ? 6 : 8, dauer = (achtel === 6 ? 0.29 : 0.27) * (0.94 + r() * 0.16) * (winter ? 1.12 : 1) / f.eile, grund = T.grund * 2 ** (f.hoch / 12);
  const w: Weise = { leiter: h.leiter, grund, achtel, dauer, akkA: h.a, akkB: h.b, a: satz(r, h.a, achtel, true), b: satz(r, h.b, achtel, false), b2: satz(r, h.b, achtel, false) }; fertig.set(k, w); return w;
}
/** Abends, nachts und im Herbst geht alles ein wenig langsamer */
export const ruhe = (l: Lage): number => (l.nacht ? 1.05 : l.tag === 2 ? 1.03 : l.tag === 0 ? 1.02 : 1) * (l.jahr === 2 && !l.winter ? 1.03 : 1);
/** Ab der zweiten Runde wird die Melodie leicht umspielt: Lange Töne bekommen einen Nachbarn, kurze fallen mal weg. Betonte Töne bleiben immer, die Weise erkennt man wieder */
function umspielt(m: Ton[], l: Lage, i: number): Ton[] {
  const r = wuerfel(Math.imul(l.saat | 0, 7919) + l.stueck * 104729 + l.runde! * 1299721 + i * 31), aus: Ton[] = [];
  for (const q of m) { const w = r(); if (q.t % 4 && w < 0.22) continue; if (q.lang > 1 && q.lang < 5 && w > 0.72) { const v = q.lang >> 1; aus.push({ ...q, lang: q.lang - v }, { t: q.t + q.lang - v, s: q.s + (q.s > 12 || w < 0.86 ? -1 : 1), lang: v }); } else aus.push(q); }
  return aus;
}
/** Wie viele Instrumente spielen mit? */
export const schichtVon = (haeuser: number, fertigesMal: boolean): number => (fertigesMal ? 3 : haeuser < 6 ? 0 : haeuser < 20 ? 1 : haeuser < 60 ? 2 : 3);

export function noten(l: Lage, takt: number): Note[] {
  const w = weise(l.saat, l.stueck, l.winter, l.ort), f = farbeVon(l.ort), i = takt % FORM, aus: Note[] = [], n = w.achtel; if (i >= 36) return aus;
  const teil = i < 2 ? 'vor' : i < 10 ? 'A1' : i < 18 ? 'A2' : i < 26 ? 'B' : i < 34 ? 'A3' : 'aus', k = teil === 'vor' || teil === 'aus' ? 0 : (i - 2) % 8, akk = teil === 'B' ? w.akkB[k]! : teil === 'vor' || teil === 'aus' ? 0 : w.akkA[k]!;
  const hz = (s: number): number => tonhoehe(w.leiter, w.grund, s), plus = (stimme: Stimme, t: number, s: number, lang: number, g: number): void => { aus.push({ t, hz: stimme === 'trommel' || stimme === 'schelle' ? 0 : hz(s), lang, stimme, g }); };
  if (i === 35) { for (const [j, s] of [0, 4, 7, 9, 14].entries()) plus('zupf', j * 0.35, s, n, 0.5); plus('bass', 0, -7, n, 0.7); return aus; }
  // Begleitung: gebrochene Akkorde, nachts nur halb so viele
  const morgen = !l.nacht && l.tag === 0, abend = !l.nacht && l.tag === 2, runde = l.runde ?? 0, lauf = LAUF[n === 8 ? 0 : 1]![(runde + (teil === 'B' ? runde : 0)) % 3]!; for (let t = 0; t < n; t++) if (!(l.nacht || morgen) || t % 2 === 0) plus('zupf', t, akk + lauf[t]! - (akk > 3 ? 7 : 0), 3, t === 0 ? 0.34 : 0.2);
  const tief = akk - 7; plus('bass', 0, tief, n * 0.7, 0.75); if (n === 8 && !l.nacht && !abend && teil !== 'vor') plus('bass', 4, tief + 4, 3, 0.45);
  if ((l.schicht > 0 || l.nacht) && teil !== 'vor') for (const s of [0, 2, 4]) plus('flaeche', 0, akk + s - (akk > 3 ? 7 : 0), n, 0.3);
  if (teil !== 'vor' && teil !== 'aus') {
    const roh = (teil === 'B' ? (runde % 2 ? w.b2 : w.b) : w.a)[k]!, m = runde && teil !== 'A1' && k % 4 !== 3 ? umspielt(roh, l, i) : roh;
    // Auf ruhigen Inseln singt abends das Horn und im Herbst in der Mitte das Rohr, sonst bleibt jede Insel bei ihrem Instrument
    const eigen: Stimme = f !== RUHIG ? f.singt : abend ? 'horn' : l.jahr === 2 && !l.winter && teil === 'B' ? 'rohr' : f.singt, singt: Stimme = l.nacht ? 'glocke' : (l.schicht > 0 && teil !== 'A1') || (f !== RUHIG && teil === 'B') ? eigen : 'zupf';
    for (const q of m) { plus(singt, q.t, q.s, singt === 'zupf' ? q.lang + 2 : q.lang, singt === 'zupf' ? 0.62 : 0.5); if (l.schicht > 2 && teil === 'A3' && q.t % 4 === 0 && !l.nacht) plus('zupf', q.t, q.s - ((((q.s - akk) % 7) + 7) % 7 ? 2 : 3), q.lang + 1, 0.3); } // zweite Stimme: immer der nächste Akkordton darunter
    if ((l.schicht > 2 || (l.schicht && l.jahr === 0 && !l.winter && teil === 'A3')) && !l.nacht && k % 4 === 3) for (let j = 0; j < 3; j++) plus('glocke', 2 + j, akk + [7, 9, 11][j]!, 4, 0.22);
    if (l.schicht + (l.schicht && f.schlag) > 1 && !l.nacht && !morgen && teil !== 'A1') { plus('trommel', 0, 0, 2, 0.6); if (n === 8) { plus('trommel', 3, 0, 1, 0.25); plus('trommel', 4, 0, 1, 0.4); } else plus('trommel', 4, 0, 1, 0.3); if (!abend) for (let t = 2; t < n; t += n === 8 ? 4 : 2) plus('schelle', t, 0, 1, 0.3); }
  }
  return aus;
}
