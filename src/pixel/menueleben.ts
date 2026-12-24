// Leben in den Menüs: Karten blättern sich auf, Balken füllen sich, Neues und Geschafftes hüpft. Schaut nur zu, was sich in der Seite ändert, und bewegt es danach.
// Bewegt wird allein über Element.animate, an Text und Aufbau der Tafeln ändert sich nichts
import { gleite, ruht, stemple } from './regung.ts';

type Schritt = Keyframe[];
const los = (e: Element | null | undefined, k: Schritt, duration: number, delay = 0, easing = 'ease-out'): void => { if (e && !ruht()) e.animate(k, { duration, delay, easing, fill: 'backwards' }); };
/** Eine Zahl oder ein Zeichen macht einen kleinen Satz */
const huepfe = (e: Element | null | undefined, hoch = 5): void => los(e, [{ translate: '0 0', scale: '1' }, { translate: `0 -${hoch}px`, scale: '1.16', offset: 0.35 }, { translate: '0 1px', scale: '.96', offset: 0.75 }, { translate: '0 0', scale: '1' }], 320);
/** Ein Knopf leuchtet auf, sobald man ihn sich leisten kann */
const leuchte = (e: Element | null | undefined): void => los(e, [{ filter: 'brightness(1)', scale: '1' }, { filter: 'brightness(1.55)', scale: '1.05', offset: 0.3 }, { filter: 'brightness(1)', scale: '1' }], 460);
const drin = (e: Element, r: DOMRect): boolean => { const q = e.getBoundingClientRect(); return q.height > 0 && q.bottom > r.top && q.top < r.bottom; };
/** Blättert auf, was gerade zu sehen ist: eins nach dem anderen, zusammen höchstens eine knappe halbe Sekunde */
function faechere(l: Element[], r: DOMRect, dx: number, dy: number): void {
  if (ruht()) return; const da = l.filter((e) => drin(e, r)), je = Math.min(30, 240 / Math.max(1, da.length));
  da.forEach((e, i) => { los(e, [{ translate: `${dx}px ${dy}px`, opacity: 0 }, { translate: `${-dx * 0.12}px ${-dy * 0.12}px`, opacity: 1, offset: 0.7 }, { translate: '0 0', opacity: 1 }], 210, i * je); for (const b of e.querySelectorAll('.balken > i')) fuelle(b, i * je + 120); });
}
const fuelle = (e: Element, warte = 0): void => los(e, [{ transform: 'scaleX(0)', transformOrigin: '0 50%' }, { transform: 'scaleX(1)', transformOrigin: '0 50%' }], 420, warte);

const horche = (id: string, tu: (e: HTMLElement) => void): void => { const e = document.getElementById(id); if (!e) return; tu(e); new MutationObserver(() => tu(e)).observe(e, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class', 'disabled'] }); };

interface Stand { zahl: string; fertig: boolean; kann: boolean; hell: number }
let seite = '', karten = new Map<string, Stand>(), frisch = false;
/** Beim Wechsel der Menüseite blättern sich die Karten neu auf */
export function neueSeite(): void { frisch = true; }

function schaueInhalt(e: HTMLElement): void {
  const alt = karten, neu = frisch || seite !== e.className, jetzt = performance.now(), da = new Map<string, Stand>(); if (neu) { if (e.childElementCount && e.className) { frisch = false; seite = e.className; faechere([...e.children], e.getBoundingClientRect(), 22, 0); } }
  for (const k of e.querySelectorAll<HTMLElement>('.karte:not(.zu):not(.fahrt)')) {
    const h = k.querySelector('h3'), zahl = h?.querySelector('span:last-child'), name = k.dataset.art ?? h?.firstChild?.textContent ?? ''; if (!name) continue; let id = name; while (da.has(id)) id += '+';
    const knopf = k.querySelector<HTMLButtonElement>('.knopf'), q: Stand = { zahl: zahl?.textContent ?? '', fertig: k.classList.contains('fertig'), kann: !!knopf && !knopf.disabled, hell: 0 }, v = alt.get(id); da.set(id, q); if (neu) continue;
    if (!v) { if (alt.size && !k.classList.contains('bau')) stemple(k); continue; } q.hell = v.hell; // neue Gebäude stempelt die Bauliste selbst
    if (q.fertig && !v.fertig) { leuchte(k); huepfe(k.querySelector('img'), 9); } else if (q.zahl !== v.zahl && /\d/.test(q.zahl) && !/:/.test(q.zahl)) { huepfe(zahl); huepfe(k.querySelector('img'), 6); }
    if (q.kann && !v.kann && jetzt - v.hell > 6000) { q.hell = jetzt; leuchte(knopf); }
  }
  karten = da;
}

const reiter = new Map<string, number>(); let aktiv = '';
function schaueReiter(e: HTMLElement): void {
  const erst = !reiter.size; for (const b of e.querySelectorAll<HTMLElement>('[data-reiter]')) { const id = b.dataset.reiter!, i = b.querySelector('i'), n = parseInt(i?.textContent ?? '') || 0, v = reiter.get(id); reiter.set(id, n); if (erst) continue; if (v === undefined) stemple(b); else if (n > v) huepfe(i, 4); if (b.classList.contains('an') && aktiv !== id) { if (aktiv) huepfe(b.querySelector('img'), 6); aktiv = id; } }
}

let waren = new Set<string>();
function schaueWaren(e: HTMLElement): void { const l = [...e.querySelectorAll<HTMLElement>('[data-ware]')].filter((q) => q.dataset.ware), neu = l.filter((q) => !waren.has(q.dataset.ware!)); if (waren.size && neu.length < 3) neu.forEach((q) => stemple(q)); waren = new Set(l.map((q) => q.dataset.ware!)); }

let haus = '';
function schaueHaus(e: HTMLElement): void { const n = e.querySelector('small'), t = n?.textContent ?? ''; if (t && haus && t !== haus) { huepfe(n); for (const d of e.querySelectorAll('dd')) huepfe(d, 2); } haus = t; }

let dialog = '';
function schaueDialog(e: HTMLElement): void {
  const t = e.querySelector('.tafel'), n = t ? t.querySelector('h1, h2')?.textContent || '?' : ''; if (n === dialog) return; const offen = !!dialog; dialog = n; if (!t) return;
  if (!offen) los(e, [{ backgroundColor: 'transparent' }, {}], 180); los(t, [{ scale: '.94', translate: '0 14px', opacity: 0 }, { scale: '1.012', translate: '0 -2px', opacity: 1, offset: 0.7 }, { scale: '1', translate: '0 0', opacity: 1 }], 230);
  faechere([...t.querySelectorAll('.staemme > *, .inseln > *, .einfuehrung > *, .zahlen > *')], t.getBoundingClientRect(), 0, 12);
}

let start = '';
function schaueStart(e: HTMLElement): void { const n = e.childElementCount ? (e.querySelector('h2')?.textContent ?? 'start') : ''; if (n === start) return; const auf = !start; start = n; if (!n) return; if (auf) los(e.querySelector('h1'), [{ translate: '0 -40px', opacity: 0 }, { translate: '0 5px', opacity: 1, offset: 0.7 }, { translate: '0 0', opacity: 1 }], 420); const r = e.getBoundingClientRect(), b = e.querySelector('.blatt'); if (b) gleite(b, -18, 0); faechere([...e.querySelectorAll('.wahl > *, .stand')], r, -26, 0); }

let ast = '';
function schaueBaum(e: HTMLElement): void { const k = e.querySelector('.baumkarte'), n = k?.querySelector('h1, h2, h3, b')?.textContent ?? ''; if (n !== ast && n) gleite(k, 0, 8); ast = n; }

export function beginneMenueleben(): void { horche('inhalt', schaueInhalt); horche('reiter', schaueReiter); horche('oben', schaueWaren); horche('haus', schaueHaus); horche('dialog', schaueDialog); horche('titel', schaueStart); horche('baumtafel', schaueBaum); }
