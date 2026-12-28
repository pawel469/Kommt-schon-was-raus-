// Was nur dem eigenen Volk gehört: ein Gebäude und eine Gabe, die man alle vier Minuten rufen darf
import { DEF, STAEMME, TYPEN } from './daten.ts';
import type { Menge, Typ, Ware } from './daten.ts';
import { B, EICHE, TANNE } from './karte.ts';
import type { Antwort, Spiel } from './regeln.ts';

export const GABE_PAUSE = 240, FEST_DAUER = 60; // Sekunden
export interface Gabe { name: string; text: string; sagt: string }
/** In der Reihenfolge der Völker */
export const GABEN: Gabe[] = [
  { name: 'Ruf des Waldes', text: 'Alle Bäume auf deinem Land geben sofort Holz.', sagt: 'Der Wald gibt, was er hat' },
  { name: 'Großer Fang', text: 'Bringt sofort viel Nahrung und Münzen, mit Hafen auch eine Perle.', sagt: 'Die Netze sind zum Bersten voll' },
  { name: 'Erntefest', text: `${FEST_DAUER} Sekunden lang schaffen Höfe, Backhäuser und Windmühlen das Doppelte.`, sagt: 'Alle feiern und packen mit an' },
  { name: 'Tiefenschlag', text: 'Bringt sofort Kohle, Erz und Gold für eine Minute Arbeit.', sagt: 'Der Berg bebt und gibt seine Schätze her' },
];
const FEST: Typ[] = ['hof', 'backhaus', 'windmuehle'];
/** Das Gebäude, das nur dieses Volk kennt */
export const eigenbau = (stamm: number): Typ => TYPEN.find((t) => DEF[t].volk === stamm)!;
export const gabeVon = (s: Spiel): Gabe => GABEN[s.z.stamm]!;
/** Sobald das Volksgebäude steht */
export const gabeDa = (s: Spiel): boolean => s.zahl(eigenbau(s.z.stamm)) > 0;
/** So viele Sekunden ruht die Gabe noch */
export const gabeWarten = (s: Spiel): number => Math.max(0, (s.z.hier.gabeAb ?? 0) - s.z.zeit);
/** So lange wirkt das Erntefest noch */
export const festRest = (s: Spiel): number => Math.max(0, (s.z.hier.festBis ?? 0) - s.z.zeit);

const stufen = (s: Spiel, t: Typ): number => { let n = 0; for (const h of s.z.haeuser) if (h.typ === t) n += h.st; return n * s.meisterKraft(t); };
/** In Prozent: Leuchttürme helfen Fischern und Märkten, Runenschmieden den Minen */
export const HILFT_JE_STUFE = 1;
const hilfeVon = (t: Typ): Typ | null => (t === 'fischer' || t === 'markt' ? 'leuchtturm' : t === 'kohlemine' || t === 'erzmine' || t === 'goldmine' ? 'runenschmiede' : null);
export function volkskraft(s: Spiel, t: Typ): number { const q = hilfeVon(t); return (q ? 1 + (stufen(s, q) * HILFT_JE_STUFE) / 100 : 1) * (FEST.includes(t) && festRest(s) > 0 ? 2 : 1); }
/** Mit Leuchttürmen finden Schiffe schneller heim: je Stufe ein halbes Prozent, höchstens ein Viertel */
export const lotsenlicht = (s: Spiel): number => 1 - Math.min(0.25, stufen(s, 'leuchtturm') * 0.005);

/** Alle Bäume auf eigenem Land, die gerade etwas hergeben */
function baeume(s: Spiel): [number, number][] {
  const l: [number, number][] = []; for (const p of s.z.land) for (let k = 0; k < 100; k++) { const x = (p % 9) * 10 + (k % 10), y = ((p / 9) | 0) * 10 + ((k / 10) | 0), n = s.karte.natur[y * B + x]!; if ((n === EICHE || n === TANNE) && !s.leerBis(x, y) && !s.hausAuf(x, y) && !s.inBurg(x, y)) l.push([x, y]); } return l;
}
const mitten = (s: Spiel, t: readonly Typ[]): [number, number][] => s.z.haeuser.filter((h) => t.includes(h.typ)).map((h) => [h.x + 0.5, h.y]);
/** Ruft die Gabe. fertig bekommt, was es gab und wo es auf der Karte funkelt */
export function rufeGabe(s: Spiel, fertig: (m: Menge, orte: [number, number][]) => void = () => {}): Antwort {
  const v = s.z.stamm, z = s.z, bau = eigenbau(v); if (!gabeDa(s)) return `Dafür brauchst du: ${DEF[bau].name}`; if (gabeWarten(s) > 0) return 'Die Kräfte sammeln sich noch';
  const m: Menge = {}, arbeit = (w: Ware, sek: number, mindestens = 0): void => { const n = Math.max(mindestens, s.brutto(w) * sek); if (n > 0) m[w] = n; }; let orte: [number, number][] = [];
  if (v === 0) { orte = baeume(s); if (!orte.length) return 'Hier steht gerade kein voller Baum'; m.holz = orte.length * s.handkraft() + s.brutto('holz') * Math.min(90, orte.length); }
  else if (v === 1) { arbeit('brot', 90, 60); arbeit('muenze', 30, 20); if (s.hafenOffen()) { z.hafen.perlen++; z.hafen.perlenJe++; } orte = mitten(s, ['fischer', 'leuchtturm']); }
  else if (v === 2) { z.hier.festBis = z.zeit + FEST_DAUER; orte = mitten(s, FEST); }
  else { arbeit('kohle', 60, 40); arbeit('erz', 60, 40); arbeit('gold', 60); orte = mitten(s, ['kohlemine', 'erzmine', 'goldmine', 'runenschmiede']); }
  z.hier.gabeAb = z.zeit + GABE_PAUSE; z.zaehl.gabe = (z.zaehl.gabe ?? 0) + 1; s.gib(m); fertig(m, orte); return null;
}
/** Zusatz im Bauen-Reiter */
export const eigenText = (t: Typ): string => { const v = DEF[t].volk; return v === undefined ? '' : ` <em class="eigen">Nur das Volk ${STAEMME[v]!.name} kann das bauen. Es weckt eine Gabe, ${GABEN[v]!.name}: ${GABEN[v]!.text}</em>`; };
