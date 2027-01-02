// Sprachen: Im Code stehen die Texte deutsch. Erst am Ausgang (Seitenleiste, Dialoge, Meldungen, Leinwand) werden sie übersetzt.
// Die Tafeln in texte/ ordnen jedem deutschen Satz seine Übersetzung zu, {0}, {1} … sind Zahlen, Namen oder andere Teile.
import { EINS, EINZELN, einzahl, istEins } from './einzahl.ts';
import { tafelFuer } from './tafeln.ts';

export type Sprache = 'de' | 'en' | 'es' | 'fr';
export const SPRACHEN: [Sprache, string][] = [['de', 'Deutsch'], ['en', 'English'], ['es', 'Español'], ['fr', 'Français']];
const KURZ = ['Tsd.', 'Mio.', 'Mrd.', 'Bio.', 'Brd.', 'Trio.', 'Trd.', 'Quad.', 'Quadrd.', 'Quint.'];
const EINHEIT: Record<Exclude<Sprache, 'de'>, string[]> = {
  en: ['K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No'], es: [' mil', ' M', ' mil M', ' B', ' mil B', ' T', ' mil T', ' C', ' mil C', ' Q'], fr: [' k', ' M', ' Md', ' Bn', ' Bd', ' Tn', ' Td', ' Qn', ' Qd', ' Qt'],
};
const ZAHL = /\d{1,3}(?:\.\d{3})+(?!\d)|\d{1,3}(?: \d{3})+(?!\d)|\d+(?:,\d+)?(?: (?:Tsd|Mio|Mrd|Bio|Brd|Trio|Trd|Quadrd|Quad|Quint)\.)?/g, MARKE = 0xe000;
/** Satzgrenzen: nach . ! ? … vor einem neuen Satz. Ohne Rückschau im Muster, daran scheitert Safari vor iPadOS 16.4 schon beim Lesen des Programms */
export const saetze = (t: string): string[] => t.replace(/([.!?…][“"]?) +(?=[A-ZÄÖÜ„{(+\ue000-\ue0ff])/g, '$1\0').split('\0');
/** Dasselbe, die Lücken bleiben als eigene Stücke stehen */
const mitLuecken = (t: string): string[] => t.replace(/([.!?…][“"]?)( +)(?=[A-ZÄÖÜ„(+\ue000-\ue0ff])/g, '$1\0$2\0').split('\0');

interface Muster { re: RegExp; ziel: string; fest: number }
let jetzt: Sprache = 'de', tafel: Record<string, string> = {}, muster: Muster[] = []; const merk = new Map<string, string>();
/** Sätze ohne Übersetzung, für die Prüfung */
export const fehlt = new Set<string>();
export const sprache = (): Sprache => jetzt;
const flucht = (t: string): string => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export function setzeTafel(t: Record<string, string>): void {
  tafel = t; muster = []; merk.clear(); fehlt.clear();
  for (const k in t) if (k.includes('{')) { const nr: number[] = [], re = k.split(/(\{\d+\})/).map((q) => { const m = /^\{(\d+)\}$/.exec(q); if (!m) return flucht(q); nr.push(+m[1]!); return '(.*?)'; }).join(''); const o = new Map(nr.map((n, i) => [n, i])); muster.push({ re: new RegExp(`^${re}$`), ziel: t[k]!.replace(/\{(\d+)\}/g, (_, n: string) => `{${o.get(+n) ?? 0}}`), fest: k.replace(/\{\d+\}/g, '').length }); }
  muster.sort((a, b) => b.fest - a.fest);
}
export function stelleSprache(s: Sprache): void { jetzt = s; setzeTafel(s === 'de' ? {} : tafelFuer(s)); }
/** Die Sprache des Browsers, wenn es sie gibt */
export const wunschSprache = (l = typeof navigator === 'undefined' ? 'de' : navigator.language): Sprache => { const k = l.slice(0, 2).toLowerCase(); return SPRACHEN.find(([q]) => q === k)?.[0] ?? 'en'; };

/** Zahl im Schreibstil der Sprache */
function zahl(t: string): string {
  if (/^\d+\.\d/.test(t)) return jetzt === 'en' ? t.replace(/\./g, ',') : jetzt === 'fr' ? t.replace(/\./g, '\u00a0') : t;
  const [n, e] = [t.replace(/ \D.*$/, ''), / (\D+)$/.exec(t)?.[1]], q = jetzt === 'de' ? n : jetzt === 'en' ? n.replace(/ /g, ',').replace(/(,)(\d+)$/, (g, _, z: string) => (n.includes(',') ? '.' + z : g)) : n; if (!e) return q;
  return q + (jetzt === 'de' ? ' ' + e : EINHEIT[jetzt][KURZ.indexOf(e)]!);
}
const LEER = /^(?:[^A-Za-zÄÖÜäöüß]*(?:\/s)?|[IVX]+)$/;
/** Ein Satz oder Satzteil; null, wenn etwas darin unbekannt ist */
function satz(t: string, tief = 0): string | null {
  if (LEER.test(t)) return t; const rand = /^(\s*)([^]*?)(\s*)$/.exec(t)!, k = rand[2]!; if (k !== t) { const r = satz(k, tief); return r === null ? null : rand[1] + r + rand[3]; }
  const fest = tafel[k]; if (fest !== undefined && !k.includes('{')) return fest; if (tief > 4) return null;
  for (const m of muster) { if (m.fest > k.length) continue; const g = m.re.exec(k); if (!g) continue; const teil: string[] = []; let gut = true; for (let i = 1; i < g.length; i++) { const r = g[i] === k ? null : teile(g[i]!, tief + 1); if (r === null) { gut = false; break; } teil.push(r); } if (gut) return m.ziel.replace(/\{(\d+)\}/g, (_, n: string) => teil[+n]!); }
  return null;
}
/** Allgemeine Baumuster: „Name: Rest“ und „Rest (Zusatz)“ (1), Zahl oder Zeichen davor (2), Satzzeichen oder Stufe dahinter (3) */
const FORMEN: [RegExp, 1 | 2 | 3][] = [[/^([^:]{2,60}:) (.+)$/, 1], [/^(.+) (\([^()]+\))$/, 1], [/^([(„»«+−×#\ue000-\ue0ff/ ]+)(.+)$/, 2], [/^(.+[.!?…])(“)$/, 3], [/^(.+?)([.:!?…,)“ ]+)$/, 3], [/^(.+)( [IVX]+)$/, 3]];
const GAENSE: Record<Sprache, [string, string]> = { de: ['„', '“'], en: ['“', '”'], es: ['«', '»'], fr: ['«\u00a0', '\u00a0»'] };
/** Anführungszeichen, die außen um einen Satz stehen, im Stil der Sprache. Im Französischen steht vor : ! ? ein geschütztes Leerzeichen */
const gaense = (t: string): string => t.replace(/[„“]/g, (c) => GAENSE[jetzt][c === '„' ? 0 : 1]).replace(/^[:!?]/, jetzt === 'fr' ? '\u00a0$&' : '$&');
/** Mehrere Sätze, Aufzählungen und Satzteile hintereinander */
function teile(t: string, tief: number): string | null {
  const ganz = satz(t, tief); if (ganz !== null) return ganz;
  if (tief < 6) for (const [re, bau] of FORMEN) { const g = re.exec(t); if (!g) continue; const [x, y] = [g[1]!, g[2]!], r = bau === 1 ? teile(x, tief + 1) : gaense(x), q = bau === 2 || bau === 1 ? teile(y, tief + 1) : y; if (bau === 3) { const v = teile(x, tief + 1); if (v !== null) return v + gaense(y); continue; } if (r !== null && q !== null) return r + (bau === 1 ? ' ' : '') + q; }
  for (const l of [mitLuecken(t), t.split(/(, | und | oder |: | \()/)]) { if (l.length < 2) continue; const r = l.map((x, i) => (i % 2 ? (tafel[x.trim()] ? x.replace(x.trim(), tafel[x.trim()]!) : x) : satz(x, tief + 1) ?? (/^[+−]/.test(x) ? teile(x, tief + 1) : null))); if (r.every((x) => x !== null)) return r.join(''); }
  return null;
}
const hatEins = (t: string): boolean => /(?:^|[^\d.,])1[ \u00a0]/.test(t);
/** Übersetzt einen fertigen deutschen Text. Auf Deutsch wird nur die Einzahl nachgebessert */
export function sage(text: string): string {
  if (jetzt === 'de' && !muster.length) return hatEins(text) ? einzahl(text.replace(EINZELN, '$1' + EINS), 'de') : text;
  if (LEER.test(text)) return jetzt === 'de' ? text : jetzt === 'en' ? text.replace(ZAHL, zahl).replace(/(\d) %/g, '$1%') : text.replace(ZAHL, zahl); const zahlen: string[] = [], k = text.replace(/\u00a0/g, ' ').replace(ZAHL, (z) => { zahlen.push(z); return String.fromCharCode(MARKE + zahlen.length - 1); }); if (zahlen.length > 250) return text;
  let r = merk.get(k); if (r === undefined) { r = teile(k, 0) ?? saetze(k).map((q) => teile(q, 0) ?? (fehlt.add(q.replace(/[\ue000-\ue0ff]/g, '#')), q)).join(' '); if (merk.size > 6000) merk.clear(); merk.set(k, r); }
  if (jetzt !== 'de') r = r.replace(/([\ue000-\ue0ff]) %/g, jetzt === 'en' ? '$1%' : '$1\u00a0%'); // das Prozentzeichen rutscht nie allein in die nächste Zeile
  for (const e of new Set(zahlen)) if (istEins(e, jetzt)) r = einzahl(r.replace(/[\ue000-\ue0ff]/g, (c) => (zahlen[c.charCodeAt(0) - MARKE] === e ? EINS : c)), jetzt, e);
  return r.replace(/[\ue000-\ue0ff]/g, (c) => zahl(zahlen[c.charCodeAt(0) - MARKE]!));
}
const MERKMALE = ['title', 'aria-label', 'placeholder', 'alt'];
/** Übersetzt alle Texte unter einem Knoten, was data-roh trägt, bleibt */
export function uebersetze(w: ParentNode & Node): void {
  if (jetzt === 'de' && !muster.length && !hatEins(w.textContent ?? '') && !w.querySelector(MERKMALE.map((a) => `[${a}*="1 "]`).join())) return;
  const geh = (n: Node): void => { if (n.nodeType === 3) { const v = n.nodeValue!, vor = /^ \p{L}/u.test(v) ? n.previousSibling?.textContent?.trim().replace(/^\+/, '') : ''; let r = sage(v); if (istEins(vor, jetzt)) r = einzahl(EINS + r, jetzt, ''); if (r !== v) n.nodeValue = r; return; } if (n.nodeType === 1) { const e = n as Element; if (e.nodeName === 'TEXTAREA' || e.hasAttribute('data-roh')) return; for (const a of MERKMALE) { const v = e.getAttribute(a); if (v) e.setAttribute(a, sage(v)); } } for (let c = n.firstChild; c; c = c.nextSibling) geh(c); };
  geh(w);
}
