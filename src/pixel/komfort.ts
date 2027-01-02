// Weniger Klickerei: mehrere Stufen auf einmal, Vorschau beim Aufwerten, was gerade bremst, von Haus zu Haus springen
import { DEF, MARKEN, OHNE_STUFEN, TYPEN, WNAME } from './daten.ts';
import type { Menge, Typ, Ware } from './daten.ts';
import type { Haus, Spiel } from './regeln.ts';
import { kurz } from './regeln.ts';
import { lotsenlicht, volkskraft } from './volksgabe.ts';
import { bild, preis } from './teile.ts';

/** Die Hilfen kommen erst, wenn es viele Häuser gibt. Am Anfang würden sie nur stören */
export const komfortDa = (s: Spiel): boolean => (s.z.lauf > 1 ? s.z.haeuser.length >= 6 : s.z.ziel >= 11 && s.z.haeuser.length >= 9);

export interface Plan { teile: [Haus, number][]; zahl: number; preis: Menge; geht: boolean }
/** Verteilt k Stufen so, dass immer das niedrigste Haus an der Reihe ist */
function verteile(s: Spiel, hs: Haus[], k: number): Plan {
  let i = 1, w = hs[0]!.st, r = k; while (i < hs.length && (hs[i]!.st - w) * i <= r) { r -= (hs[i]!.st - w) * i; w = hs[i]!.st; i++; }
  const teile: [Haus, number][] = [], p: Menge = {}; for (let j = 0; j < i; j++) { const n = w + Math.floor(r / i) + (j < r % i ? 1 : 0) - hs[j]!.st; if (n > 0) { teile.push([hs[j]!, n]); const q = s.stufenPreis(hs[j]!, n); for (const x in q) p[x as Ware] = (p[x as Ware] ?? 0) + q[x as Ware]!; } }
  return { teile, zahl: k, preis: p, geht: k > 0 && s.reicht(p) };
}
/** Was ein Klick auf „Stufe“ für alle Häuser einer Art tut. menge 0: so viel wie bezahlbar, sonst wenigstens der Preis für eine Stufe */
export function plane(s: Spiel, t: Typ, menge: number): Plan | null {
  if (OHNE_STUFEN.has(t)) return null; const offen = s.z.haeuser.filter((h) => h.typ === t && h.st < s.hoechstStufe(h)), dach = Math.min(...offen.map((h) => s.hoechstStufe(h))), hs = offen.filter((h) => h.st < dach).sort((a, b) => a.st - b.st || a.id - b.id); if (!hs.length) return null; // im Moor sind erst alle auf weichem Boden dran, dann die auf den Hügeln
  const platz = Math.min(2000, hs.reduce((n, h) => n + dach - h.st, 0)); if (platz < 1) return null; if (menge) return verteile(s, hs, Math.min(platz, menge));
  let gut = verteile(s, hs, 1), n = 1, schritt = 1; if (!gut.geht) return gut;
  while (n + schritt <= platz) { const q = verteile(s, hs, n + schritt); if (!q.geht) break; gut = q; n += schritt; schritt *= 2; }
  for (; schritt >= 1; schritt = Math.floor(schritt / 2)) { if (n + schritt > platz) continue; const q = verteile(s, hs, n + schritt); if (q.geht) { gut = q; n += schritt; } } return gut;
}

const zahl = (n: number): string => (Math.abs(n) < 10 ? n.toFixed(2).replace('.', ',') : kurz(n));
const vonAuf = (a: number, b: number, z = zahl): string => (z(a) === z(b) ? z(a) : `${z(a)} auf <b>${z(b)}</b>`), prozent = (n: number): string => `+${Math.round(n)} %`;
/** Welche Zutat ist am knappsten? */
export function knappste(s: Spiel, t: Typ): Ware | null { const r = DEF[t].rein; return r ? (Object.keys(r) as Ware[]).reduce((x, y) => (s.z.w[x] / r[x]! < s.z.w[y] / r[y]! ? x : y)) : null; }
/** Wie sehr die Häuser einer Art ausgelastet sind, 0 bis 1 */
export const auslastung = (s: Spiel, t: Typ): number => { const h = s.z.haeuser.find((q) => q.typ === t && !s.z.kaputt[q.id] && s.last.has(q.id)); return h ? s.last.get(h.id)! : 1; };
/** Rechnet mit den neuen Stufen und stellt danach alles zurück */
function mitStufen<T>(teile: [Haus, number][], f: () => T): T { for (const [h, n] of teile) h.st += n; try { return f(); } finally { for (const [h, n] of teile) h.st -= n; } }
/** Was die Stufen bringen: vorher und nachher, je Sekunde */
export function vorschau(s: Spiel, teile: [Haus, number][]): string {
  const h = teile[0]?.[0]; if (!h) return ''; const t = h.typ, d = DEF[t], alle = s.zahl(t), n = teile.reduce((a, q) => a + q[1], 0), einzeln = teile.length === 1, z: string[] = [], reihe = (icon: string, name: string, wert: string): void => { z.push(`<dt>${icon}${name}</dt><dd>${wert}</dd>`); };
  const messe = <T>(f: () => T): [T, T] => [f(), mitStufen(teile, f)], gruppe = einzeln ? [h] : s.z.haeuser.filter((q) => q.typ === t);
  if (d.raus) {
    const [k0, k1] = messe(() => gruppe.reduce((a, q) => a + s.kraft(q), 0)), a = auslastung(s, t), knapp = a < 0.95, e0 = k0 * a, e1 = knapp ? e0 : k1, [r0, r1] = messe(() => gruppe.reduce((a, q) => a + s.kraft(q) / s.spart(q), 0));
    for (const w in d.raus) reihe(bild(w as Ware), WNAME[w as Ware], vonAuf(d.raus[w as Ware]! * e0, d.raus[w as Ware]! * e1)); for (const w in d.rein) reihe(bild(w as Ware), `braucht ${WNAME[w as Ware]}`, vonAuf(d.rein[w as Ware]! * r0 * s.bedarf(), d.rein[w as Ware]! * r1 * s.bedarf()));
    z.push(knapp ? `<p class="rot">Zu wenig ${WNAME[knappste(s, t)!]}. Mehr Stufen helfen erst, wenn davon genug da ist.</p>` : '');
    const m = MARKEN.find((q) => teile.some(([x, k]) => x.st < q && x.st + k >= q)); if (m) z.push(`<p>Stufe ${m} verdoppelt die Arbeit.</p>`);
  } else if (t === 'haus') { const [a, b] = messe(() => s.leute()); reihe(bild('leute'), 'Leute', vonAuf(a, b, String)); }
  else if (t === 'badehaus' || t === 'traeger') { const [a, b] = messe(() => (t === 'badehaus' ? gruppe.reduce((x, q) => x + q.st, 0) : 25 + h.st) * s.meisterKraft(t)); reihe('', t === 'badehaus' ? 'Alle Arbeit' : 'Häuser im Umkreis', vonAuf(a, b, prozent)); }
  else if (t === 'taucher') { const [a, b] = messe(() => gruppe.reduce((x, q) => x + s.perlenJeMinute(q), 0)); reihe('', 'Perlen je Minute', vonAuf(a, b)); }
  else if (t === 'leuchtturm') { const [a, b] = messe(() => (volkskraft(s, 'markt') - 1) * 100), [u, v] = messe(() => (1 - lotsenlicht(s)) * 100); reihe('', 'Fischer und Märkte', vonAuf(a, b, prozent)); reihe('', 'Schiffe schneller', vonAuf(u, v, prozent)); }
  else if (t === 'runenschmiede') { const [a, b] = messe(() => (volkskraft(s, 'erzmine') - 1) * 100); reihe('', 'Alle Minen', vonAuf(a, b, prozent)); }
  return `<h3>${d.name}: ${n === 1 ? `Stufe ${h.st + 1}` : `+${n} Stufen`}</h3>${einzeln ? '' : `<small>${teile.length === alle ? `Alle ${alle}` : `${teile.length} von ${alle}`} werden aufgewertet</small>`}<dl>${z.filter((q) => q.startsWith('<dt')).join('')}</dl>${d.raus ? `<small>Je Sekunde${!einzeln && alle > 1 ? ', alle zusammen' : ''}</small>` : ''}${z.filter((q) => q.startsWith('<p')).join('')}`;
}

// ---------- Was gerade bremst ----------
export interface Engpass { w: Ware; wem: { t: Typ; a: number }[]; quelle: Typ | null }
interface Merk { a: number; zu: boolean; w: Partial<Record<Ware, number>> }
const gemerkt = new WeakMap<Spiel, Map<Typ, Merk>>();
/** Gemittelt, damit die Liste nicht flackert. Läuft mit jeder Anzeige einmal mit */
export function engpaesse(s: Spiel, traege = 0.06): Engpass[] {
  let m = gemerkt.get(s); if (!m) gemerkt.set(s, (m = new Map())); const nach = new Map<Ware, Engpass>();
  for (const t of TYPEN) {
    const r = DEF[t].rein; if (!r) continue; if (!s.zahl(t)) { m.delete(t); continue; } const a = auslastung(s, t), q = m.get(t) ?? { a, zu: false, w: {} }, jetzt = knappste(s, t)!; m.set(t, q); q.a += (a - q.a) * traege; q.zu = q.a < (q.zu ? 0.95 : 0.85);
    for (const w in r) q.w[w as Ware] = (q.w[w as Ware] ?? 0) * (1 - traege) + (w === jetzt ? traege : 0); if (!q.zu) continue;
    const w = (Object.keys(r) as Ware[]).reduce((x, y) => (q.w[y]! > q.w[x]! ? y : x)), e = nach.get(w) ?? { w, wem: [], quelle: quelle(s, w) }; e.wem.push({ t, a: q.a }); nach.set(w, e);
  }
  const schwere = (e: Engpass): number => e.wem.reduce((n, q) => n + (1 - q.a) * s.zahl(q.t), 0); return [...nach.values()].sort((a, b) => schwere(b) - schwere(a));
}
/** Wer stellt das her? Zuerst, was schon steht, sonst, was man bauen könnte */
function quelle(s: Spiel, w: Ware): Typ | null { const l = TYPEN.filter((t) => DEF[t].raus?.[w] && s.offen(t)); return l.length ? l.reduce((a, b) => (s.zahl(b) > s.zahl(a) ? b : a)) : null; }

const reihenfolge = (s: Spiel, t: Typ): Haus[] => s.z.haeuser.filter((h) => h.typ === t).sort((a, b) => a.y - b.y || a.x - b.x);
/** Das nächste Haus derselben Art, von oben nach unten und wieder von vorn */
export function naechstes(s: Spiel, h: Haus): Haus { const l = reihenfolge(s, h.typ); return l[(l.indexOf(h) + 1) % l.length] ?? h; }
export const stelleVon = (s: Spiel, h: Haus): number => reihenfolge(s, h.typ).indexOf(h) + 1;
/** Wohin ein Klick in der Übersicht führt: zum niedrigsten Haus, und von dort weiter zum nächsten */
export function springZu(s: Spiel, t: Typ, wahl: Haus | null): Haus | null { if (wahl?.typ === t) return naechstes(s, wahl); return reihenfolge(s, t).reduce<Haus | null>((a, h) => (!a || h.st < a.st ? h : a), null); }

// ---------- Tafeln ----------
export function komfortTafel(s: Spiel, menge: number): string {
  if (!komfortDa(s)) return ''; const e = engpaesse(s), l = e.slice(0, 3);
  return `<div class="mengenwahl" role="group" aria-label="Stufen je Klick"><span>Stufen je Klick</span>${([[1, '1'], [10, '10'], [0, 'Alles']] as const).map(([n, name]) => `<button data-menge="${n}" class="${menge === n ? 'an' : ''}" aria-pressed="${menge === n}">${name}</button>`).join('')}</div>`
    + `${l.length ? `<div class="karte bremse"><h3>Was gerade bremst</h3>${l.map((q) => `<div class="stockt">${bild(q.w)}<div><b>Zu wenig ${WNAME[q.w]}</b><span>${q.wem.slice(0, 3).map((x) => `<button data-spring="${x.t}">${DEF[x.t].name} ${Math.round(x.a * 100)} %</button>`).join('')}</span></div>${q.quelle ? `<button class="knopf zwei" data-spring="${q.quelle}">${s.zahl(q.quelle) ? 'Zeigen' : 'Bauen'}: ${DEF[q.quelle].name}</button>` : ''}</div>`).join('')}${e.length > 3 ? `<p>Und ${e.length - 3} weitere Waren.</p>` : ''}</div>` : ''}`;
}
/** Sind alle Häuser dieser Art so hoch, wie es gerade geht? */
export const stufenGrenze = (s: Spiel, t: Typ): boolean => s.zahl(t) > 0 && !OHNE_STUFEN.has(t) && !plane(s, t, 1);
/** Der Knopf zum Aufwerten auf der Karte einer Gebäudeart */
export function stufenKnopf(s: Spiel, t: Typ, menge: number): string {
  if (!s.zahl(t) || OHNE_STUFEN.has(t)) return ''; const p = plane(s, t, komfortDa(s) ? menge : 1); if (!p) return s.burgBremst() ? `<button class="knopf zwei hoch" disabled aria-label="${DEF[t].name}: Höher geht es erst, wenn du die Burg ausbaust">Burg</button>` : `<button class="knopf zwei hoch" disabled aria-label="${DEF[t].name}: Höchste Stufe">Max.</button>`;
  return `<button class="knopf zwei hoch" data-stufe="${t}" aria-label="${DEF[t].name}: ${p.zahl === 1 ? `Stufe ${p.teile[0]![0].st + 1}` : `+${p.zahl} Stufen`}" ${p.geht ? '' : 'disabled'}><i></i>${p.zahl === 1 ? p.teile[0]![0].st + 1 : '+' + kurz(p.zahl)}</button>`;
}
const HALTEN = '<small>Gedrückt halten wertet weiter auf</small>';
/** Was der Knopf zum Aufwerten bringt und kostet */
export function stufenTipp(s: Spiel, t: Typ, menge: number): string { const p = plane(s, t, komfortDa(s) ? menge : 1); return p ? vorschau(s, p.teile) + `<div class="kosten">${preis(s, p.preis)}</div>${menge && p.geht ? HALTEN : ''}` : ''; }
/** Worüber steht die Maus gerade? */
export function tippFuer(s: Spiel, wahl: Haus | null, menge: number): { ort: DOMRect; text: string; links: boolean } | null {
  const b = document.querySelector<HTMLElement>('[data-stufe]:hover, #haus [data-auf]:hover, [data-stufe]:focus-visible, #haus [data-auf]:focus-visible'); if (!b) return null; const t = b.dataset.stufe as Typ | undefined, n = +(b.dataset.auf ?? 0);
  const text = t ? stufenTipp(s, t, menge) : wahl && wahl.st + n <= s.hoechstStufe(wahl) ? vorschau(s, [[wahl, n]]) + `<div class="kosten">${preis(s, s.stufenPreis(wahl, n))}</div>${n === 1 || n === 10 ? HALTEN : ''}` : ''; return text ? { ort: (t ? b : b.closest('.tafel')!).getBoundingClientRect(), text, links: !!t } : null;
}
