// Was über den beiden großen Bäumen steht: Knoten, die Karte zum gezeigten Zweig und der Rand mit Zahlen und Knöpfen
import { ERBE, FORSCHUNG } from './daten.ts';
import type { Forschung } from './daten.ts';
import { planVon } from './baumbild.ts';
import type { Baumart } from './baumbild.ts';
import { GEGNER, WEHR, WEHR_PLUS } from './gegner.ts';
import { kurz } from './regeln.ts';
import type { Spiel } from './regeln.ts';
import { eigenbild, ideenbild, marthe, sinnbild } from './szenen.ts';
import { bild, dauer, preis } from './teile.ts';
import { WEHRRAT, bestWehr } from './spuren.ts';

/** So weit ist ein Zweig: fertig gelernt, bezahlbar, noch zu teuer, noch nicht dran, an der Gabel verwehrt oder ganz unbekannt */
export type Zustand = 'fertig' | 'kann' | 'offen' | 'zu' | 'verwehrt' | 'fremd';
export const ideensinn = (f: Forschung): string => eigenbild('idee', f.id, () => ideenbild(f.mal));

export function zustand(s: Spiel, art: Baumart, id: string): Zustand {
  if (art === 'wissen') { if (s.z.forsch.includes(id)) return 'fertig'; if (s.verwehrt(id)) return 'verwehrt'; if (!s.forschDa(id)) return 'fremd'; return !s.forschbar(id) ? 'zu' : s.reicht(s.ideenPreis(id)) ? 'kann' : 'offen'; }
  const e = ERBE.find((q) => q.id === id)!; return (s.z.erbe[id] ?? 0) >= e.max ? 'fertig' : s.erbeFehlt(id) ? 'zu' : s.z.steine >= s.erbePreis(id) ? 'kann' : 'offen';
}
/** Wie dicht ein Zweig belaubt ist, 0 bis 1 */
export const laubdichte = (s: Spiel, art: Baumart) => (id: string): number => { if (art === 'wissen') return s.z.forsch.includes(id) ? 0.6 : 0; const n = s.z.erbe[id] ?? 0, e = ERBE.find((q) => q.id === id); return n && e ? 0.3 + 0.7 * Math.min(1, n / Math.min(10, e.max)) : 0; };
/** Wie viele Ideen man auf dieser Insel höchstens lernen kann: An jeder Weggabelung fällt eine weg */
export const ideenZahl = (s: Spiel): number => FORSCHUNG.filter((f) => s.forschDa(f.id)).length - (s.z.erbe.gabel ? 0 : new Set(FORSCHUNG.filter((f) => f.gabel && s.forschDa(f.id)).map((f) => f.gabel)).size);

const SPRUECHE = [
  'Hier ist es immer still. Jeder Lauf lässt etwas zurück, und der Baum behält es für dich.',
  'Siehst du die Lichter auf dem Wasser? Für jede Insel, die du verlassen hast, treibt eines dort.',
  'Verloren ist nur, was man vergisst. Such dir etwas aus, das bleiben soll.',
  'Je höher der Zweig, desto länger hat er gebraucht. Fang ruhig unten an.',
  'Das Boot wartet, bis du fertig bist. Hier drängt dich niemand.',
];
function rand(s: Spiel, art: Baumart, sehen: boolean): string {
  const z = s.z;
  if (art === 'wissen') return `<header class="baumkopf"><h1>Baum des Wissens</h1><p>${z.forsch.length} von ${ideenZahl(s)} Ideen gelernt</p></header><button class="knopf zwei baumzu" data-tu="baumzu">Zurück zur Insel</button><p class="baumwink"><span class="nurmaus">Fahr über einen Zweig, um ihn zu lesen. Klick, um ihn zu lernen.</span><span class="nurfinger">Tippe auf einen Zweig, um ihn zu lesen, und noch einmal, um ihn zu lernen.</span> Rote Rahmen sind Weggabelungen: Dort gilt je Insel nur eine Seite.</p>`;
  const r = z.rueck, spruch = sehen ? 'Von hier aus siehst du ihn nur in der Ferne. Betreten kannst du ihn beim Neuanfang oder nach einer Niederlage.' : SPRUECHE[(z.lauf - 2 + SPRUECHE.length) % SPRUECHE.length]!;
  return `<header class="baumkopf"><h1>Erinnerungsbaum</h1><p class="steine">${bild('grenzstein')}<b>${kurz(z.steine)}</b> ${z.steine === 1 ? 'Grenzstein' : 'Grenzsteine'}</p></header>${sehen ? '<button class="knopf zwei baumzu" data-tu="baumzu">Zurück zur Insel</button>' : `<button class="knopf baumzu los" data-tu="aufbruch">${z.insel && z.zeit > 1 ? 'Zurück zur Burg' : 'Aufbrechen'}</button>`}<div class="baumwink mitbild">${marthe()}<div>${spruch}${r && !sehen ? `<br><small>${r.gegen >= 0 ? `Dein letzter Lauf endete durch ${GEGNER[r.gegen]!.name}` : 'Dein letzter Lauf'}: ${dauer(r.zeit)}, ${r.haeuser} Gebäude, ${r.ideen} Ideen</small>` : ''}${!sehen && WEHRRAT[bestWehr(s)] ? `<br><small>${WEHRRAT[bestWehr(s)]}</small>` : ''}</div></div>`;
}
function karte(s: Spiel, art: Baumart, id: string, sehen: boolean): string {
  const o = planVon(art)[id]!, q = zustand(s, art, id), huelle = (t: string): string => `<div class="baumkarte${o.x > 320 ? ' rechts' : ''}">${t}${q === 'kann' && !sehen ? '<p class="da nurfinger">Tippe noch einmal, um es zu nehmen</p>' : ''}</div>`;
  if (art === 'wissen') {
    const f = FORSCHUNG.find((e) => e.id === id)!, vor = f.nach ? FORSCHUNG.find((e) => e.id === f.nach)!.name : ''; if (q === 'fremd') return huelle('<h3>Noch eine Knospe</h3><p>Diese Idee kommt erst mit einem Gebäude, das du noch nicht kennst.</p>');
    const wahl = f.gabel ? FORSCHUNG.find((e) => e !== f && e.gabel === f.gabel)! : null, m = s.ideenPreis(id);
    return huelle(`<h3>${f.name}</h3><p>${f.text}</p>${wahl && q !== 'fertig' && !s.z.erbe.gabel ? `<p class="entweder">Weggabelung: ${q === 'verwehrt' ? `Du bist den anderen Weg gegangen, ${wahl.name}` : `entweder das oder ${wahl.name}`}</p>` : ''}${q === 'fertig' ? '<p class="da">Gelernt</p>' : q === 'verwehrt' ? '' : `<p>${preis(s, m)}</p>`}${q === 'zu' ? `<p class="braucht">${f.nach && !s.z.forsch.includes(f.nach) ? `Braucht zuerst: ${vor}` : 'Dafür fehlt noch das passende Gebäude'}</p>` : ''}`);
  }
  const e = ERBE.find((x) => x.id === id)!, n = s.z.erbe[id] ?? 0, fehlt = s.erbeFehlt(id), wehr = WEHR.includes(id);
  return huelle(`<h3>${e.name}</h3><p>${e.text}</p>${wehr ? `<p class="klein">Jede Stufe macht außerdem alles ${Math.round(WEHR_PLUS * 100)} % schneller.</p>` : ''}${e.max > 1 ? `<p>Stufe ${n} von ${e.max}</p>` : ''}${q === 'fertig' ? '<p class="da">Voll ausgewachsen</p>' : `<p><span class="preis${s.z.steine < s.erbePreis(id) ? ' fehlt' : ''}">${bild('grenzstein')}${kurz(s.erbePreis(id))}</span></p>`}${fehlt ? `<p class="braucht">Braucht zuerst: ${ERBE.find((x) => x.id === fehlt[0])!.name}${fehlt[1] > 1 ? `, Stufe ${fehlt[1]}` : ''}</p>` : sehen ? '<p class="braucht">Erst beim Neuanfang oder nach einer Niederlage</p>' : ''}`);
}
/** Alles, was über dem gemalten Baum liegt. sehen: nur ansehen, der Lauf ist noch nicht zu Ende */
/** Gehört der Zweig zu diesem Baum? */
export const imBaum = (art: Baumart, id: string): boolean => (art === 'wissen' ? FORSCHUNG : ERBE).some((f) => f.id === id);
export function baumtext(s: Spiel, art: Baumart, zeigt: string, sehen: boolean): string {
  const plan = planVon(art);
  return rand(s, art, sehen) + (art === 'wissen' ? FORSCHUNG : ERBE).map((f) => { const o = plan[f.id]!, q = zustand(s, art, f.id), n = art === 'erbe' ? (s.z.erbe[f.id] ?? 0) : 0; return `<button class="ast ${q}${'gabel' in f && f.gabel ? ' gabelt' : ''}${zeigt === f.id ? ' an' : ''}" style="left:${o.x / 6.4}%;top:${o.y / 3.6}%" data-ast="${f.id}" aria-label="${f.name}">${q === 'fremd' ? '<i>?</i>' : art === 'wissen' ? ideensinn(f as Forschung) : sinnbild(f.id)}${n ? `<b>${n}</b>` : ''}</button>`; }).join('') + (imBaum(art, zeigt) ? karte(s, art, zeigt, sehen) : '') /* unter dem Zeiger kann noch ein Zweig des anderen Baums liegen */;
}
