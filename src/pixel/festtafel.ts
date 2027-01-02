// Tafeln zum Festland: Feldzugkarte, Belagerung, Nebelkönig und die Texte dazu
import { koenigHilfe, leereHallen } from './bekannte.ts';
import { hallentafel, hallenzeichen, helferzeilen } from './bekanntentafel.ts';
import { burgbild, url } from './bilder.ts';
import { STAEMME } from './daten.ts';
import type { Menge, Ware } from './daten.ts';
import { NEBEL, festungsbild, koenigskopf, provinzbild } from './festbild.ts';
import { BESTEN, FESTLAND, HEIMAT, PROVINZEN, SPRUECHE } from './festland.ts';
import { inselbild } from './fernbilder.ts';
import { INSELN } from './reich.ts';
import type { Spiel } from './regeln.ts';
import { rabeakopf } from './wesenbild.ts';
import { balken, bild, preis, stern, uhr, zielkopf } from './teile.ts';

let gewaehlt = -1;
export const waehleProvinz = (p: number): void => { gewaehlt = p; };
const farbe = (s: Spiel): string => STAEMME[s.z.stamm]!.farbe, bereit = (s: Spiel, p: number): boolean => s.angreifbar(p) && s.bestanden(p);
export const vorschlag = (s: Spiel): number => { const l = [0, 1, 2, 3, 5, 6, 7, 8]; return s.z.feld?.krieg?.p ?? l.find((p) => bereit(s, p)) ?? l.find((p) => s.angreifbar(p)) ?? HEIMAT; };
export const bildVon = (s: Spiel, p: number): string => url(provinzbild(p, p === HEIMAT || s.frei(p) ? 'da' : s.angreifbar(p) ? 'offen' : 'zu', farbe(s), p === HEIMAT ? burgbild(farbe(s), false, 0, 4) : festungsbild(PROVINZEN[p]!.id, s.frei(p) ? farbe(s) : NEBEL, 0)));
export const feldzugZahl = (s: Spiel): number => { const f = s.z.feld; return !f ? 0 : leereHallen(s.z) + (f.krieg ? 0 : PROVINZEN.filter((_, p) => bereit(s, p) && s.reicht(s.kriegPreis(p))).length + (!s.koenigDa() && s.z.mal < s.malStufen() && !s.koenigFehlt().length && (f.geruestet || s.reicht(s.koenigPreis())) ? 1 : 0)); };

/** Was für eine Rüstung noch fehlt, als Bilder, darunter ein Balken für die Ware, die am weitesten zurückliegt. Leer, wenn alles da ist */
const ruestung = (s: Spiel, m: Menge): string => { const w = Object.entries(m) as [Ware, number][], f = w.filter(([q, n]) => s.z.w[q] < n); return f.length ? `Es fehlt noch: <span class="fehlend">${f.map(([q]) => bild(q)).join('')}</span>${balken(Math.min(...f.map(([q, n]) => s.z.w[q] / n)))}` : ''; };
export function feldzug(s: Spiel): string {
  const f = s.z.feld!, w = gewaehlt >= 0 ? gewaehlt : vorschlag(s), n = f.frei.length - 1;
  return `<h2 class="kopf">Feldzug: ${n} von 8 Festungen</h2><div class="feldkarte">${PROVINZEN.map((q, p) => `<button data-prov="${p}" class="${w === p ? 'an' : ''}${s.frei(p) ? ' mein' : s.angreifbar(p) ? bereit(s, p) ? ' bereit' : '' : ' fern'}"><img src="${bildVon(s, p)}" alt="">${hallenzeichen(s, p)}<span>${q.name}</span></button>`).join('')}</div>${n === 8 && s.z.mal < s.malStufen() ? koenig(s) + provinz(s, w) : provinz(s, w) + koenig(s)}`;
}
function provinz(s: Spiel, p: number): string {
  const q = PROVINZEN[p]!, f = s.z.feld!, k = f.krieg; if (p === HEIMAT) return `<div class="karte schmal fertig"><h3>${q.name}<span>Deine Heimat</span></h3><p>${q.regel}. Nur hier kaufst du Land wie gewohnt. Alles andere musst du erobern.</p></div>`;
  const frei = s.frei(p), ziel = s.pruefziel(p), da = Math.min(ziel, q.wert(s)), ok = s.bestanden(p), nah = s.angreifbar(p), m = s.kriegPreis(p); let h = `<div class="karte schmal${frei ? ' fertig' : nah ? '' : ' zu'}"><h3>${q.name}<span>${frei ? 'Erobert' : q.burg}</span></h3><p>${q.regel}.</p>`; if (frei) return h + hallentafel(s, p) + '</div>';
  h += `<ul class="wuensche"><li>${stern(ok)}<span><b>Prüfung:</b> ${s.pruefsatz(p)} (${da} von ${ziel})${ok ? '' : balken(da / ziel) + q.hilfe}</span></li>${helferzeilen(s, p)}</ul>`; if (!nah) return h + '<p>Erobere zuerst eine Provinz daneben.</p></div>';
  return h + (k?.p === p ? `<p>Die Belagerung läuft.</p>${balken(1 - k.rest)}` : `${s.verschanzt(p) ? '<p><b>Rabea hat hier Schanzen gebaut.</b> Die Belagerung dauert länger.</p>' : ''}<p>Eroberst du sie, bekommst du 9 Stück Land, ${500 * f.frei.length} Grenzsteine und einen Abschnitt am letzten Grenzstein.</p><div class="knopfe"><button class="knopf breit" data-belagere="${p}" ${ok && !k && s.reicht(m) ? '' : 'disabled'}>${k ? 'Erst die andere Belagerung' : ok ? 'Belagern' : 'Prüfung fehlt noch'} ${k ? '' : preis(s, m)}</button></div>`) + '</div>';
}
function koenig(s: Spiel): string {
  const f = s.z.feld!, l = s.koenigFehlt(), da = s.koenigDa(), w = f.ab - s.z.zeit; if (s.z.mal >= s.malStufen()) return `<div class="karte klein-bild fertig"><img src="${url(koenigskopf())}" alt=""><h3>Der Nebelkönig<span>Besiegt</span></h3><p>Er wohnt jetzt bei dir im Burghof und grüßt sehr freundlich.</p></div>`;
  return `<div class="karte klein-bild${l.length ? ' zu' : ''}"><img src="${url(koenigskopf())}" alt=""><h3>Der Nebelkönig</h3><p>${l.length ? `Er zeigt sich erst, wenn alle Festungen dir gehören. Er schickt jedes Unheil in voller Stärke, eins nach dem anderen. Es fehlt noch: ${l.join(', ')}.` : 'Sechsmal Unheil in voller Stärke, dazwischen kaum Luft. Pack kräftig mit an, sonst zieht er sich zurück und du fängst von vorn an!'}</p>${f.frei.length > 8 && !f.geruestet ? `<p>Wer in deinen Festungen wohnt, bringt etwas mit: Die Rüstung kostet ${Math.round(koenigHilfe(s.z) * 100)} % weniger. Am meisten bringt, wer wohnt wie zu Hause.</p>` : ''}${l.length || da ? '' : `<div class="knopfe"><button class="knopf breit" data-tu="koenig" ${w > 0 || s.z.unheil || !(f.geruestet || s.reicht(s.koenigPreis())) ? 'disabled' : ''}>${w > 0 ? `Verschnaufen: ${uhr(w)}` : f.geruestet ? 'Noch einmal herausfordern' : `Rüsten und herausfordern ${preis(s, s.koenigPreis())}`}</button></div>`}</div>`;
}
/** Was der Nebelkönig ruft und wie weit du bist. Steht in der Tafel des Unheils, das er gerade schickt */
export const koenigZeile = (s: Spiel): string => { const f = s.z.feld; return f && s.koenigDa() ? `<span>${SPRUECHE[f.phase]!}</span><span class="punkte phasen">${BESTEN.map((_, i) => `<i class="${i < f.phase ? 'da' : i === f.phase ? 'bereit' : ''}"></i>`).join('')}</span>` : ''; };
export function kriegTafel(s: Spiel): string {
  const k = s.z.feld?.krieg; if (!k) return ''; return k.ausfall ? `<div class="tafel tobt"><b>Ausfall!<em>${uhr(Math.max(0, k.ausfall.bis - s.z.zeit))}</em></b><span>Die Belagerten stürmen dein Lager</span>${balken(k.ausfall.kraft)}<div class="knopfe"><button class="knopf breit" data-tu="stuerme">Zurückwerfen!</button></div><span class="klein">Du kannst auch gedrückt halten</span></div>` : `<div class="tafel krieg"><b>Belagerung: ${PROVINZEN[k.p]!.burg}<em>${uhr(Math.ceil((k.rest * 150) / (s.wucht() * s.schanzKraft(k.p))))}</em></b>${balken(1 - k.rest)}<div class="knopfe"><button class="knopf breit" data-tu="stuerme" ${s.ausholen() > 0 ? 'disabled' : ''}>${s.ausholen() > 0 ? `Ausholen: ${Math.ceil(s.ausholen())} s` : 'Rammbock!'}</button></div><span class="klein">${s.z.zeit < s.z.segenBis ? 'Der Segen verdoppelt die Wucht' : 'Segen und geübte Kasernen helfen'}</span></div>`;
}
/** Was Rabea gerade treibt und was man dagegen tun kann */
export function rabeaTafel(s: Spiel): string {
  const r = s.z.feld?.rabea; if (!r) return ''; const z = r.zug, b = r.besetzt; if (!z && !b) return ''; const p = PROVINZEN[z ? z.p : b!.p]!;
  const [titel, text] = !z ? [`Besetzt: ${p.name}`, 'Dort schafft alles nur die Hälfte. Vertreib ihre Leute!'] : z.art === 'ueberfall' ? [`Überfall: ${p.name}`, 'Gelingt er, ist die Provinz besetzt und schafft nur die Hälfte.'] : z.art === 'schanze' ? [`Schanzen vor der ${p.burg}`, 'Stehen sie, dauert die Belagerung dort viel länger.'] : ['Korbinian, der Rabe', 'Er schnappt sich gleich ein Achtel deiner Vorräte.'];
  return `<div class="tafel rabea"><img class="wesen" src="${url(rabeakopf())}" alt=""><div><b>${titel}${z ? `<em>${uhr(Math.max(0, z.bis - s.z.zeit))}</em>` : ''}</b><span class="klein">${text}</span>${balken(z ? z.kraft : b!.kraft)}<div class="knopfe"><button class="knopf breit" data-tu="wehreab">${z?.art === 'rabe' ? 'Verscheuchen!' : 'Zurückdrängen!'}</button><button class="knopf zwei" data-tu="rabeahin">Hinschauen</button></div><span class="klein">Du kannst auch gedrückt halten</span></div></div>`;
}
/** Nach der letzten Festung: was bis zum Nebelkönig noch fehlt und wo er wartet */
function koenigZiel(s: Spiel): string {
  const f = s.z.feld!, l = s.koenigFehlt(), r = f.geruestet || l.length ? '' : ruestung(s, s.koenigPreis()); if (s.koenigDa()) return `<span class="klein">Angriff ${f.phase + 1} von ${BESTEN.length}</span>`;
  return `<ul class="wuensche"><li>${stern(!l.length && !r)}<span>${l.length ? `Es fehlt noch: ${l.join(', ')}.` : r || 'Alles bereit. Er wartet unter „Reich“.'}</span></li></ul>`;
}
export function festTafel(s: Spiel): string {
  const f = s.z.feld!, n = f.frei.length - 1, rang = (p: number): number => (s.bestanden(p) ? (f.krieg?.p === p ? 3 : s.reicht(s.kriegPreis(p)) ? 2 : 1) : 0), lauert = !!s.z.kampf && !s.z.kampf.aus, l = [0, 1, 2, 3, 5, 6, 7, 8].filter((p) => s.angreifbar(p)).sort((a, b) => rang(a) - rang(b)), z = s.z;
  return `<div class="tafel aufgabe">${zielkopf('Das Festland', `${n} von 8 Festungen`)}<b>${z.mal >= s.malStufen() ? 'Alles gehört dir' : lauert ? (n === 8 ? 'Erst der Kampf, dann der Nebelkönig' : 'Erst der Kampf, dann die nächste Festung') : s.koenigDa() ? 'Halte dem Nebelkönig stand' : n === 8 ? 'Besiege den Nebelkönig' : f.krieg ? 'Halte die Belagerung durch' : 'Erobere die nächste Festung'}</b>${l.length ? `<ul class="wuensche">${l.slice(-3).reverse().map((p) => { const q = PROVINZEN[p]!, ok = s.bestanden(p); return `<li>${stern(ok)}<span>${q.name}: ${ok ? (f.krieg?.p === p ? 'wird belagert' : ruestung(s, s.kriegPreis(p)) || 'bereit zum Angriff') : `${s.pruefsatz(p)}${balken(q.wert(s) / s.pruefziel(p))}`}</span></li>`; }).join('')}</ul>` : ''}${n === 8 && z.mal < s.malStufen() ? koenigZiel(s) : ''}<span class="klein">${n < 8 ? 'Mehr dazu unter „Reich“' : z.mal < s.malStufen() ? '' : FESTLAND.wuensche.filter((_, i) => !s.wunschDa(i)).map((w) => 'Wunsch: ' + w.text).join('<br>')}</span>${z.mal >= s.malStufen() ? '<div class="knopfe"><button class="knopf zwei breit" data-tu="reisebuch">Reisebuch</button></div>' : ''}</div>`;
}
/** Kasten über der Seekarte */
export function festBanner(s: Spiel): string {
  if (!s.erreichbar(INSELN[INSELN.length - 1]!)) return ''; const offen = s.erreichbar(FESTLAND), da = s.angeschlossen('fest'), dort = s.z.insel === 'fest'; if (dort && s.z.mal < s.malStufen()) return '';
  return `<div class="karte klein-bild festland${offen ? '' : ' zu'}"><img src="${url(offen ? festlandbild(s) : inselbild('fest', 'zu'))}" alt=""><h3>${offen ? FESTLAND.name : 'Hinter dem Horizont'}<span>${da ? 'Erobert' : offen ? 'Neu' : ''}</span></h3><p>${offen ? `${FESTLAND.regel}. ${da ? 'Beim nächsten Mal sind die Gegner stärker, der Lohn ist derselbe.' : ''}` : 'Da ist noch etwas Großes im Nebel. Es zeigt sich, wenn alle zehn Inseln zu deinem Reich gehören.'}</p>${offen ? `<p><b>Bringt:</b> ${FESTLAND.gabe}</p><div class="knopfe"><button class="knopf ${da ? 'zwei ' : ''}breit" data-tu="fahr" data-ziel="fest">${da ? 'Noch einmal erobern' : 'Zum Festland aufbrechen'}</button></div>` : ''}</div>`;
}
/** Das Festland als Bild, für den Kasten und den Aufbruch */
export const festlandbild = (s: Spiel): HTMLCanvasElement => provinzbild(HEIMAT, 'da', farbe(s), burgbild(farbe(s), false, 0, 4));
const weiter = '<div class="mitte"><button class="knopf" data-w="ok">Weiter</button></div>', gross = (c: HTMLCanvasElement): string => `<img class="gross" src="${url(c)}" alt="">`;
export const landungText = (s: Spiel): string => s.z.weltreich ? `${gross(festlandbild(s))}<h2 class="mittig">${FESTLAND.name}</h2><p>„Noch eine Runde?“, fragt der Nebelkönig und setzt seine Krone auf. Rabea sattelt schon. Alle stehen wieder auf ihren Plätzen, und der Nebel gibt sich große Mühe.</p><p>Es geht wie beim letzten Mal: acht Festungen, dann der König. Die Rüstungen kosten viel mehr, und deine Truppen haben es schwerer.</p><div class="mitte"><button class="knopf" data-w="ok">Vorwärts!</button></div>` : `${gross(festlandbild(s))}<h2 class="mittig">${FESTLAND.name}</h2><p>${FESTLAND.ankunft}</p><p><b>So geht es:</b> Unter „Reich“ liegt die Feldzugkarte. Zu jeder Festung gehört eine Prüfung aus allem, was du unterwegs gelernt hast. Ist sie bestanden, kannst du belagern. Acht Festungen, dann kommt der Nebelkönig selbst.</p><p><b>Und pass auf Rabea auf:</b> Die Feldherrin des Nebelkönigs zieht gegen dich, während du baust. Sie überfällt Provinzen, baut Schanzen und schickt ihren Raben. Dreimal fordert sie dich heraus.</p><div class="mitte"><button class="knopf" data-w="ok">Vorwärts!</button></div>`;
export const erobertText = (s: Spiel, p: number): string => { const q = PROVINZEN[p]!, n = 9 - s.z.feld!.frei.length; return `${gross(festungsbild(q.id, farbe(s), 0))}<h2 class="mittig">${q.burg} gehört dir!</h2><p>${q.fall}</p><p><b>${q.name}:</b> ${q.regel}. Der letzte Grenzstein ist gewachsen, alle Arbeit geht anderthalbmal so schnell. Die Halle steht leer: Unter „Reich“ kannst du alte Bekannte einziehen lassen.</p><p>${n ? `Noch ${n} ${n === 1 ? 'Festung' : 'Festungen'}.` : 'Das war die letzte Festung. In der Mitte des Landes wird der Nebel dichter, und irgendwer lacht. <b>Unter „Reich“ wartet der Nebelkönig.</b>'}</p>${weiter}`; };
