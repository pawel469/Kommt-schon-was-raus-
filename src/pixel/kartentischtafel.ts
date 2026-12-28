// Was man vom Kartentisch sieht: eine Karte im Reiter Reich, der Tisch zum Legen, die Reisekarte mit den Andenken und während der Fahrt die Tafel unter dem Ziel
import { url } from './bilder.ts';
import { ANDENKEN, ANDENKEN_PLUS, KAERTCHEN, PLAETZE, ausbeute, bringt, fahrtZiel, fehlendeKarten, kaertchen, mut, passtNicht, tischOffen, zanken, zielVon } from './kartentisch.ts';
import type { Andenken, Tisch } from './kartentisch.ts';
import { andenkenbild, inselchen, kartenbild, rueckseite, seegrund, tischbild } from './kartentischbild.ts';
import { kurz } from './regeln.ts';
import type { Spiel } from './regeln.ts';
import { balken, perle, siegel, zielkopf } from './teile.ts';

const img = (id: string): string => `<img src="${url(kartenbild(id))}" alt="">`, stueck = (a: Andenken, offen = false): string => `<img class="andenken" src="${url(andenkenbild(a.id, offen))}" alt="">`;
const gutschlecht = (id: string): string => { const k = kaertchen(id)!; return `<span class="gut">${k.plus}</span><span class="schlecht">${k.minus}</span>`; };
/** Oben im Reiter Reich, erst nach dem Weltreich */
export function tischHinweis(s: Spiel): string {
  if (!tischOffen(s)) return ''; const t = s.z.tisch;
  return `<div class="karte pruefkarte tischkarte"><img src="${url(tischbild())}" alt=""><h3>Kartentisch<span>${t.andenken.length} von ${ANDENKEN.length}</span></h3><p>${t.andenken.length === ANDENKEN.length ? 'Die Reisekarte ist voll. Der Tisch bleibt trotzdem stehen.' : t.fahrten ? 'Leg dir die nächste Insel selbst zurecht.' : 'Die Welt gehört dir, und die Seekarte hat noch Platz. Leg dir die nächste Insel selbst zurecht.'}</p><div class="knopfe"><button class="knopf breit" data-tisch="wahl">An den Tisch setzen</button></div></div>`;
}

// ---------- Während der Fahrt ----------
let gezeigt = -1;
export const zeigeKaertchen = (i: number): void => { gezeigt = gezeigt === i ? -1 : i; };
/** Steht während der Fahrt anstelle des Ziels. Ein Klick auf ein Kärtchen zeigt, was es tut */
export function tischTafel(s: Spiel): string {
  const q = s.z.pruef!, m = q.tisch!, { w, n } = zielVon(m), { hat } = fahrtZiel(s), k = gezeigt >= 0 ? kaertchen(m[gezeigt]!) : null, neu = q.neu ?? [];
  const funde = neu.map((id) => { const a = ANDENKEN.find((x) => 'a:' + x.id === id); return a ? `<li>${stueck(a)}<span><b>${a.name}</b><em>${a.ort}</em></span></li>` : `<li>${img(id)}<span><b>${kaertchen(id)!.name}</b></span></li>`; }).join('');
  return `<div class="tafel aufgabe pruefung tischfahrt">${zielkopf('Vom Kartentisch', q.fertig ? 'Geschafft!' : `${kurz(Math.min(hat, n))} von ${kurz(n)}`)}<b><span>${kaertchen(m[2]!)!.name}</span>: <span>${w.text(kurz(n))}</span></b>${balken(q.fertig ? 1 : hat / n)}`
    + (q.fertig ? `<span class="klein">${funde ? 'Das liegt daheim auf dem Tisch:' : 'Dein Lohn liegt daheim.'}</span>${funde ? `<ul class="funde">${funde}</ul>` : ''}` : `<div class="gelegt">${m.map((id, i) => `<button data-tisch="k${i}" class="${i === gezeigt ? 'an' : ''}" aria-label="${kaertchen(id)!.name}">${img(id)}</button>`).join('')}</div>${k ? `<div class="wirkt"><b>${k.name}</b>${gutschlecht(k.id)}</div>` : `<span class="klein">${w.tipp}</span>`}`)
    + `<div class="knopfe"><button class="knopf ${q.fertig ? '' : 'zwei '}breit" data-tisch="heim">${q.fertig ? 'Heimkehren' : 'Umkehren'}</button></div></div>`;
}

// ---------- Am Tisch ----------
/** Mut als kleine Fähnchen auf der Karte */
const mutzeichen = (n: number): string => (n ? `<span class="mutig" aria-label="Mut ${n}">${'<s></s>'.repeat(n)}</span>` : '');
let platz = 0, mischung: string[] | null = null, ort = '';
type Zeig = (html: string | null, klick?: (w: string) => void) => void;
/** Was die Mischung einbringt, in einer Zeile */
function lohnzeile(t: Tisch, m: string[]): string {
  const a = ausbeute(t, m), teile = [a.karten ? `<span>${a.karten === 1 ? 'Ein neues Kärtchen' : `${a.karten} neue Kärtchen`}</span>` : '', a.perlen ? `<span>${perle()}${a.perlen}</span>` : '', a.siegel ? `<span>${siegel()}${a.siegel}</span>` : '', a.wind ? `<span>Daheim ${a.wind / 60} Minuten doppelt so schnell</span>` : ''];
  return teile.filter(Boolean).join('');
}
export function tischWahl(s: Spiel, dialog: Zeig, los: (m: string[]) => void): void {
  const t = s.z.tisch, m = mischung && mischung.every((id) => t.karten.includes(id)) ? mischung : [...t.liegt]; mischung = m;
  const zeig = (): void => {
    const nein = passtNicht(m), zank = zanken(m), { w, n } = zielVon(m), hand = KAERTCHEN.filter((k) => k.platz === platz && t.karten.includes(k.id)), fehlt = fehlendeKarten(t).filter((k) => k.platz === platz).length, mit = [...new Set(m.flatMap(bringt))], mehr = ausbeute(t, m).karten < fehlendeKarten(t).length ? [4, 6].find((q) => mut(m) < q) : 0;
    dialog(`<h2>Kartentisch<span class="zahl">${t.karten.length} von ${KAERTCHEN.length} Kärtchen</span></h2><div class="tischplatte"><div class="ausgelegt">${m.map((id, i) => `<button data-w="p${i}" class="${i === platz ? 'an' : ''}${zank.includes(id) ? ' zankt' : ''}"><i>${PLAETZE[i]}</i>${img(id)}${mutzeichen(kaertchen(id)!.mut)}<b>${kaertchen(id)!.name}</b>${gutschlecht(id)}</button>`).join('')}</div></div>`
      + `<div class="hand${hand.length > 6 ? ' viele' : ''}">${hand.map((k) => `<button data-w="k:${k.id}" class="${m[platz] === k.id ? 'an' : ''}${t.stempel.includes(k.id) ? ' gestempelt' : ''}" title="${t.stempel.includes(k.id) ? 'Damit ist schon eine Fahrt gelungen' : ''}">${img(k.id)}<b>${k.name}</b></button>`).join('')}${fehlt ? `<div class="zu"><img src="${url(rueckseite())}" alt=""><b>${fehlt === 1 ? 'Eines fehlt noch' : `${fehlt} fehlen noch`}</b></div>` : ''}</div>`
      + `<div class="pruefdetail fahrtzettel">${nein ? `<p class="passtnicht"><b>${kaertchen(zank[0]!)!.name} und ${kaertchen(zank[1]!)!.name} passen nicht zusammen.</b></p><p>${nein}</p><p class="klein">Tausche eines der beiden aus, dann geht es los.</p>` : `<p><b>Wunsch:</b> ${w.text(kurz(n))}</p><p class="lohn"><b>Mut ${mut(m)} bringt</b>${lohnzeile(t, m)}</p>${mehr ? `<p class="klein">Ab Mut ${mehr} wäre es ein Kärtchen mehr.</p>` : ''}${mit.length ? `<p class="klein"><span>Dort gibt es auch:</span> ${mit.map((q) => `<span>${q}</span>`).join(', ')}</p>` : ''}`}${t.stempel.includes(m[platz]!) ? `<p class="klein stempelsatz"><b>${kaertchen(m[platz]!)!.name}:</b> <span>Damit ist schon eine Fahrt gelungen</span></p>` : ''}</div>`
      + `<div class="mitte"><button class="knopf" data-w="los"${nein ? ' disabled' : ''}>Aufbrechen</button><button class="knopf zwei" data-w="karte">Reisekarte</button><button class="knopf zwei" data-w="nein">Zurück</button></div>`,
    (q) => { if (q === 'nein') dialog(null); else if (q === 'karte') reisekarte(s, dialog, zeig); else if (q === 'los') { if (!passtNicht(m)) { dialog(null); gezeigt = -1; los([...m]); } } else { if (q[0] === 'p') platz = +q[1]!; else m[platz] = q.slice(2); zeig(); } });
  }; zeig();
}
/** Die Seekarte mit zwölf Orten. Unter Wolken liegt, was noch niemand besucht hat, dazu ein Rätsel */
function reisekarte(s: Spiel, dialog: Zeig, zurueck: () => void): void {
  const t = s.z.tisch, voll = t.andenken.length === ANDENKEN.length, zeig = (): void => {
    const a = ANDENKEN.find((q) => q.id === ort) ?? ANDENKEN.find((q) => !t.andenken.includes(q.id)) ?? ANDENKEN[0]!, da = t.andenken.includes(a.id), fehlt = a.mit.filter((id) => !t.karten.includes(id)).length;
    dialog(`<h2>Reisekarte<span class="zahl">${t.andenken.length} von ${ANDENKEN.length} Andenken</span></h2><p class="klein">Man erzählt sich von zwölf Inseln. Wer die richtigen Kärtchen zusammenlegt, landet dort. Jedes Andenken lässt daheim alles ${Math.round(ANDENKEN_PLUS * 100)} % schneller arbeiten.</p><div class="reisekarte${voll ? ' voll' : ''}" style="background-image:url(${url(seegrund())})">${ANDENKEN.map((q, i) => { const hier = t.andenken.includes(q.id); return `<button data-w="o:${q.id}" class="${q === a ? 'an' : ''}${hier ? '' : ' wolke'}" style="left:${q.x}%;top:${q.y}%" aria-label="${hier ? q.ort : 'Unbekannte Insel'}"><img src="${url(inselchen(i, !hier))}" alt="">${hier ? stueck(q) : ''}</button>`; }).join('')}</div>`
      + `<div class="pruefdetail ortzettel">${da ? `${stueck(a)}<div><b>${a.name}</b><em>${a.ort}</em><p>${a.text}</p></div>` : `${stueck(a, true)}<div><b>Unbekannte Insel</b><p>${a.raetsel}</p>${fehlt ? `<p class="klein">${fehlt === 2 ? 'Beide Kärtchen dafür fehlen dir noch.' : 'Ein Kärtchen dafür fehlt dir noch.'}</p>` : ''}</div>`}</div><div class="mitte"><button class="knopf zwei" data-w="nein">Zum Tisch</button></div>`,
    (q) => { if (q === 'nein') zurueck(); else { ort = q.slice(2); zeig(); } });
  }; zeig();
}
