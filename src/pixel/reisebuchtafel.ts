// Das Schlussfenster und das Reisebuch darin: der Weg, die Leute und was noch wartet. Danach liegt es in der Zieltafel und unter „Erfolge“
import { damalsBild } from './album.ts';
import type { Ansicht } from './album.ts';
import { AUFGABEN, STAEMME } from './daten.ts';
import { url } from './bilder.ts';
import { ERFOLG_PLUS } from './erfolge.ts';
import { inselbild } from './fernbilder.ts';
import { winzling } from './festbild.ts';
import { FESTLAND, WELT_MAL } from './festland.ts';
import { gastVon } from './gast.ts';
import { freundkopf } from './gefaehrtenbild.ts';
import { GEFAEHRTEN } from './gefaehrten.ts';
import { ANDENKEN_PLUS } from './kartentisch.ts';
import { tischbild } from './kartentischbild.ts';
import { pruefungsbild } from './pruefungsbild.ts';
import { inselVon, STERN_PLUS } from './reich.ts';
import { buchbild, schlussbild } from './reisebild.ts';
import { ERSTE_INSEL, RUHIG, halte, halteort, offenes } from './reisebuch.ts';
import type { Halt, Offen } from './reisebuch.ts';
import { kurz } from './regeln.ts';
import type { Spiel } from './regeln.ts';
import { gastkopf, marthekopf, reiterbild } from './szenen.ts';
import { balken, dauer, stern } from './teile.ts';
import { tierbild } from './tierbild.ts';
import { TIER_PLUS } from './tierbuch.ts';
import { rabeakopf } from './wesenbild.ts';

type Zeig = (html: string | null, klick?: (w: string) => void) => void;
export type Hin = Offen['hin'] | 'fest';
const pz = (n: number): string => Math.round(n * 100) + ' %', bleibtRabea = (s: Spiel): boolean => s.z.wesen.includes('rabea3');

// ---------- Der Weg ----------
interface Station { name: string; bild: string; karte: Ansicht | null; h: Halt | undefined; erste: boolean; hier: boolean }
/** Die erste Insel, dann das Reich in der Reihenfolge, in der es gewachsen ist */
function stationen(s: Spiel): Station[] {
  const l = halte(s.z), hier = halteort(s.z); return [ERSTE_INSEL, ...s.z.reich].map((id) => { const k = damalsBild(id); return { name: id === ERSTE_INSEL ? 'Erste Insel' : inselVon(id)!.name, bild: k?.bild ?? url(inselbild(id === ERSTE_INSEL ? 'heim' : id, 'da')), karte: k, h: l[id], erste: id === ERSTE_INSEL, hier: id === hier }; });
}
function wegseite(s: Spiel): string {
  const z = s.z, l = halte(z), t = (n: string, w: string): string => `<div><b>${w}</b>${n}</div>`, extra = Object.entries(l).filter(([id]) => id === RUHIG || AUFGABEN.some((a) => a.id === id)).reduce((n, [, h]) => n + h.mal, 0);
  const unter = (q: Station): string => { const h = q.h, zeit = h && !h.luecke ? h.zeit : q.karte?.zeit, haus = Math.max(h?.haeuser ?? 0, q.karte?.haeuser ?? 0); return `${q.erste && h && !h.luecke && h.mal > 1 ? `<small>${h.mal} Anläufe</small>` : haus ? `<small>${haus} Gebäude</small>` : ''}${zeit ? `<small>${dauer(zeit)}</small>` : ''}`; };
  return `<div class="zahlen">${t('Spielzeit', dauer(z.dauer + z.zeit))}${t('Neuanfänge', String(z.lauf - 1))}${t('Grenzsteine verdient', kurz(z.steineJe))}</div><div class="weg">${stationen(s).map((q, i) => { const innen = `<img class="${q.karte ? 'foto' : ''}" src="${q.bild}" alt=""><b>${q.name}</b><span>${unter(q)}</span>`; return q.karte ? `<button data-w="bild${i}">${innen}</button>` : `<div>${innen}</div>`; }).join('')}</div>`
    + (extra || z.tisch.fahrten ? `<p class="klein">${extra ? `<span>Ruhige und besondere Inseln: ${extra}</span>` : ''}${z.tisch.fahrten ? `<span>Fahrten vom Kartentisch: ${z.tisch.fahrten}</span>` : ''}</p>` : '');
}

// ---------- Die Leute ----------
/** Jeder erinnert sich an etwas, das wirklich so war. Leer: Dazu gibt es nichts zu erzählen */
const SAGT: Record<string, (s: Spiel, n: (k: string) => number) => string> = {
  alwin: (_, n) => (n('hirsch') ? `Den goldenen Hirsch hast du ${kurz(n('hirsch'))}-mal gefangen. Und jedes Mal wieder laufen lassen.` : 'Den goldenen Hirsch hast du nie gefangen. Er lässt trotzdem grüßen.'),
  brida: (s) => `${kurz(s.z.haeuser.length)} Häuser stehen hier. Und in keinem läuft die Suppe aus dem Teller.`,
  hinnerk: (s, n) => `${kurz(n('fahrt'))} Fahrten, ${kurz(s.z.hafen.perlenJe)} Perlen. Grete hätte laut gepfiffen.`,
  mechthild: (s) => `Du hast ${s.siegeAlle()}-mal ein Unheil bezwungen. Mein Tee war schlimmer, und den hast du auch geschafft.`,
  jorinde: (s, n) => `${kurz(n('auftrag'))} Aufträge und ${s.z.reich.length} Länder auf einer Karte. Die Grenzen habe ich weggelassen.`,
  eira: (_, n) => (n('fest') ? `Wir haben ${kurz(n('fest'))}-mal gefeiert. Das Feuer war jedes Mal von mir.` : 'Meine Glut brennt noch. Sie war noch nie aus.'),
  ingrun: (_, n) => (n('verloren') ? `${kurz(n('wesen'))} Kämpfe gewonnen, ${kurz(n('verloren'))} verloren. Gutes Eisen braucht ein paar Schläge.` : `${kurz(n('wesen'))} Kämpfe gewonnen, keinen verloren. Da summt sogar mein Amboss.`),
  lorenz: (_, n) => `${kurz(n('festung'))} Festungen, und jedes Tor steht offen. So mag ich meinen Beruf.`,
};
export function leuteliste(s: Spiel): { name: string; kopf: HTMLCanvasElement; sagt: string }[] {
  const n = (k: string): number => s.z.zaehl[k] ?? 0; return [
    { name: 'Marthe', kopf: marthekopf(), sagt: `Am Anfang waren es ein Beil und ein paar Bäume. Du hast ${kurz(n('hand'))}-mal selbst mit angepackt.` },
    ...GEFAEHRTEN.filter((q) => s.z.freunde.da.some((f) => f.id === q.id)).map((q) => ({ name: q.name, kopf: freundkopf(q.id), sagt: SAGT[q.id]!(s, n) })),
    ...(bleibtRabea(s) ? [{ name: 'Rabea', kopf: rabeakopf(), sagt: n('rabea') ? `Du hast mich ${kurz(n('rabea'))}-mal abgewehrt. Korbinian hat für jedes Mal ein Brot bekommen.` : 'Hinter der Mauer war einfach nur ein Garten. Das hätte man mir sagen können.' }] : []),
    { name: 'Der Nebelkönig', kopf: winzling(), sagt: 'Heute hat mich jemand gegrüßt. Einfach so. Ich habe zurückgegrüßt.' }];
}
function leuteseite(s: Spiel): string {
  const g = s.z.gaeste.filter((id) => gastVon(id)); return `<div class="leute">${leuteliste(s).map((q) => `<div><img src="${url(q.kopf)}" alt=""><p><b>${q.name}</b><span>${q.sagt}</span></p></div>`).join('')}</div>${g.length ? `<div class="besuch"><span>Im Gästebuch stehen</span>${g.map((id) => `<img src="${url(gastkopf(id))}" alt="${gastVon(id)!.name}" title="${gastVon(id)!.name}">`).join('')}</div>` : ''}`;
}

// ---------- Was noch wartet ----------
const WARTET: Record<Offen['hin'], { name: string; text: string; bringt: string; bild: () => string }> = {
  tisch: { name: 'Kartentisch', text: 'Leg dir aus Kärtchen eigene Inseln zurecht und such zwölf verschollene Orte.', bringt: `Jedes Andenken: alles ${pz(ANDENKEN_PLUS)} schneller`, bild: () => `<img src="${url(tischbild())}" alt="">` },
  pruef: { name: 'Prüfungen', text: 'Kurze Partien mit einer eigenen Regel. Danach geht es daheim weiter.', bringt: 'Jeder Rang: eine Gabe, die es sonst nirgends gibt', bild: () => `<img src="${url(pruefungsbild('jagd'))}" alt="">` },
  sterne: { name: 'Offene Wünsche', text: 'Auf manchen Inseln wünscht sich noch jemand etwas von dir.', bringt: `Jeder Stern: alles ${pz(STERN_PLUS)} schneller`, bild: () => stern(true) },
  natur: { name: 'Naturbuch', text: 'Seltene Tiere kommen leise. Klick sie an, wenn du eins entdeckst.', bringt: `Jede Art: alles ${pz(TIER_PLUS)} schneller`, bild: () => `<img src="${url(tierbild('fuchs', 0))}" alt="">` },
  erfolge: { name: 'Erfolge', text: 'Manches Abzeichen fehlt noch im Regal.', bringt: `Jeder Erfolg: alles ${pz(ERFOLG_PLUS)} schneller`, bild: () => reiterbild('erfolge') },
};
function restseite(s: Spiel): string {
  const l = offenes(s), da = l.filter((q) => q.hat >= q.n), zeile = (hin: Hin, b: string, name: string, zahl: string, text: string, bringt: string, unten = ''): string => `<button data-w="hin:${hin}"><i>${b}</i><div><b>${name}<em>${zahl}</em></b><span>${text}</span><span class="bringt">${bringt}</span>${unten}</div></button>`;
  return `${da.length === l.length ? '<p>Das Reisebuch ist voll. Auf die letzte Seite hat Marthe geschrieben: „Und dann sind wir einfach geblieben.“</p>' : '<p>Nichts davon muss sein, und nichts läuft weg. Ein Klick führt dich hin.</p>'}<div class="wartet">${[...l.filter((q) => q.hat < q.n).map((q) => { const w = WARTET[q.hin]; return zeile(q.hin, w.bild(), w.name, `${q.hat} von ${q.n}`, w.text, w.bringt, balken(q.hat / q.n)); }),
    zeile('fest', `<img src="${url(inselbild('fest', 'da'))}" alt="">`, 'Das Festland, noch einmal', `Weltreich ${s.z.weltreich + 1}`, 'Dort sind die Gegner jedes Mal stärker.', `Für immer: alles noch einmal ${WELT_MAL}-mal so schnell`)].join('')}</div>${da.length && da.length < l.length ? `<p class="klein"><span>Schon vollständig:</span> ${da.map((q) => `<span>${WARTET[q.hin].name}</span>`).join(', ')}</p>` : ''}`;
}

// ---------- Fenster ----------
const SEITEN: [string, (s: Spiel) => string][] = [['Der Weg', wegseite], ['Die Leute', leuteseite], ['Was noch wartet', restseite]];
export function reisebuch(s: Spiel, dialog: Zeig, hin: (w: Hin) => void, seite = 0): void {
  const zeig = (): void => { dialog(`<div class="reisebuch"><h2>Reisebuch</h2><nav>${SEITEN.map(([n], i) => `<button data-w="seite${i}" class="${i === seite ? 'an' : ''}" aria-pressed="${i === seite}">${n}</button>`).join('')}</nav>${SEITEN[seite]![1](s)}</div><div class="mitte">${seite + 1 < SEITEN.length ? '<button class="knopf" data-w="weiter">Weiterblättern</button>' : ''}<button class="knopf${seite + 1 < SEITEN.length ? ' zwei' : ''}" data-w="nein">Weiterregieren</button></div>`, klick); const t = document.querySelector('#dialog .tafel'); if (t) t.scrollTop = 0; };
  const klick = (w: string): void => {
    if (w === 'nein') dialog(null); else if (w === 'weiter') { seite++; zeig(); } else if (w.startsWith('seite')) { seite = +w[5]!; zeig(); } else if (w.startsWith('hin:')) { dialog(null); hin(w.slice(4) as Hin); }
    else if (w.startsWith('bild')) { const q = stationen(s)[+w.slice(4)]!; dialog(`<div class="postkarte"><img src="${q.bild}" alt=""><b>${q.name}</b><small>${q.karte!.haeuser} Gebäude, ${dauer(q.karte!.zeit)}</small></div><div class="mitte"><button class="knopf" data-w="zurueck">Zurück</button></div>`, zeig); }
  }; zeig();
}
/** Gleich nach dem Sieg über den Nebelkönig */
export function schluss(s: Spiel, dialog: Zeig, hin: (w: Hin) => void): void {
  const z = s.z, erst = z.weltreich < 2; dialog(`<img class="schlussbild" src="${schlussbild(STAEMME[z.stamm]!.farbe, z.freunde.da.map((f) => f.id), bleibtRabea(s))}" alt=""><h1>Ein Land ohne Grenzen</h1><p>${erst ? `<span>${FESTLAND.ende}</span> „Ich hatte Angst vor Nachbarn“, sagt er. „Dann habe ich so viele Mauern gebaut, dass keiner mehr zu Besuch kam.“ Dein Volk überlegt kurz und stellt ihm einen Stuhl hin. Auf den letzten Grenzstein schreibt niemand mehr, wem das Land gehört. Da steht nur: Kommt herein.` : `„Ihr schon wieder“, sagt der Nebelkönig und rückt seinen Stuhl näher ans Feuer. Es ist dein Weltreich Nummer ${z.weltreich}. Der Nebel hat sich diesmal ganz von allein gehoben.`}</p><p>Für immer arbeitet alles noch einmal ${WELT_MAL}-mal so schnell, und du bekommst ${kurz(FESTLAND.steine)} Grenzsteine.</p>${erst ? '<p>Danke fürs Spielen!</p>' : ''}<div class="mitte"><button class="knopf" data-w="buch">Zurückblicken</button><button class="knopf zwei" data-w="nein">Weiterregieren</button></div>`, (w) => { if (w === 'buch') reisebuch(s, dialog, hin); else dialog(null); });
}
/** Oben unter „Erfolge“, erst nach dem Weltreich */
export const buchkarte = (s: Spiel): string => { const l = offenes(s); return `<div class="karte klein-bild buchkarte"><img src="${url(buchbild())}" alt=""><h3>Reisebuch</h3><p>${l.every((q) => q.hat >= q.n) ? 'Es ist voll bis zur letzten Seite.' : 'Dein Weg, deine Leute und was noch wartet.'}</p><div class="knopfe"><button class="knopf breit" data-tu="reisebuch">Aufschlagen</button></div></div>`; };
