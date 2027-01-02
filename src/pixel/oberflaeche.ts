// Leisten, Reiter und Dialoge. Alles wird als Text beschrieben und nur dort geändert, wo sich etwas tut
import { TIERE, TIER_PLUS, artenZahl } from './tierbuch.ts';
import { tierbild } from './tierbild.ts';
import { BURG_DACH, BURG_DORF, malBurg } from './huerden.ts';
import { erobertText, feldzugZahl, festlandbild, kriegTafel, rabeaTafel } from './festtafel.ts';
import { PROVINZEN } from './festland.ts';
import { knappZuerst } from './knapp.ts';
import { ZIERDEN, dorfwunsch, zierLohn, zierStand } from './zierde.ts';
import { zierdenbild } from './zierdenbild.ts';
import { ETAPPEN, KAPITEL, LEHREN, LEHRZIELE, kapitel, lehrtempo, ruf, tippsAn } from './lehre.ts';
import { amFinger } from './finger.ts';
import { titelText } from './titel.ts';
import type { Eintrag, Seite } from './titel.ts';
import { lichtAn } from './ideen.ts';
import { AUFGABEN, AUFGABE_MAL, BURG_NAMEN, BURG_PLUS, DEF, FEUER_PLUS, FEUER_STEIN, FORSCHUNG, GRENZMAL, JAHR, LAGETEXT, MARKEN, OHNE_STUFEN, STAEMME, TYPEN, WAREN, WINTER, WNAME, WUCHS, ZIELE, nacht, wuchs } from './daten.ts';
import { OHNE_WINTER } from './regeln.ts';
import type { Menge, Typ, Ware } from './daten.ts';
import { ERFOLGE, ERFOLG_PLUS } from './erfolge.ts';
import type { Erfolg } from './erfolge.ts';
import { eigenText, eigenbau, festRest, gabeDa, gabeVon, gabeWarten, lotsenlicht, volkskraft } from './volksgabe.ts';
import { AUSBAU, FUNDE, FUND_PLUS, REISEN, fundAussicht } from './hafen.ts';
import { reiterDa } from './reiter.ts';
import type { Reiter } from './reiter.ts';
import type { Haus, Spiel } from './regeln.ts';
import { kurz } from './regeln.ts';
import { sage, uebersetze } from './sprache.ts';
import { ortsKraft } from './eigenart.ts';
import { ortsname } from './eigenartbild.ts';
import { opt } from './optionen.ts';
import { optionsRahmen, optionsText } from './optionstafel.ts';
import { komfortDa, komfortTafel, stelleVon, stufenGrenze, stufenKnopf, stufenTipp, tippFuer } from './komfort.ts';
import { burgbild, fundbild, hausbild, malbild, schiffbild, url, zeichen } from './bilder.ts';
import type { Zeit } from './bilder.ts';
import { inselbild } from './fernbilder.ts';
import { inselVon } from './reich.ts';
import { ausruf, ausschnitt, schmuecke, stimmung } from './tafelbild.ts';
import { fahnen, faltknopf, neuesAm, waehleOffen } from './faehnchen.ts';
import type { Anliegen } from './faehnchen.ts';
import { ruht, stemple } from './regung.ts';
import type { Feld } from './landschild.ts';
import { FALL_DAUER } from './reich.ts';
import { roemisch, unheilVon } from './unheil.ts';
import { unheilzeichen } from './unheilbild.ts';
import { gefaehrteVon } from './gefaehrten.ts';
import { berichtText } from './bericht.ts';
import type { Bericht } from './bericht.ts';
import { schutz, schutzZahl, unheilTafel } from './unheiltafel.ts';
import { ankunftText, endeText, fallTafel, finaleText, inselTafel, kontor, kontorZahl, neueInseln, reich, zeichenTafel } from './reichtafel.ts';
import { pruefHinweis, pruefTafel } from './pruefungstafel.ts';
import { tischHinweis, tischTafel } from './kartentischtafel.ts';
import { pruefungenOffen, verbot } from './pruefungen.ts';
import { BEUTE, ERSTE, GEGNER, WESEN_PLUS, WER } from './gegner.ts';
import { wesenbild } from './gegnerbild.ts';
import { freundkopf } from './gefaehrtenbild.ts';
import { gefaehrten, helferzeile, wartetTafel } from './gefaehrtentafel.ts';
import { GEFAEHRTEN, freundZahl } from './gefaehrten.ts';
import { schatzkammer } from './schatztafel.ts';
import { schatzZahl } from './trophaeen.ts';
import { rabeakopf } from './wesenbild.ts';
import { LISTEN } from './kriegslist.ts';
import { GAESTE, GAST_PLUS, gastVon, richtung } from './gast.ts';
import { boden, eigenbild, gastbild, gastkopf, marthe, marthekopf, reiterbild, sinnbild } from './szenen.ts';
import { ideensinn, baumtext, ideenZahl } from './baumtafel.ts';
import { baumOffen, ort } from './baumort.ts';
import { albumTafel, albumZahl } from './album.ts';
import { fehlendeFunde, leerkarte, schrank } from './vitrine.ts';
import { zielbild } from './seewegbild.ts';
import { buchOffen } from './reisebuch.ts';
import { buchkarte } from './reisebuchtafel.ts';
import { RUINEN } from './ruine.ts';
import { baumtor } from './baumbild.ts';
import { festRuf } from './festwahl.ts';
import { halle, koepfe, gewaehlt } from './halle.ts';
import { ruinenbuch, ruinentafel } from './ruinentafel.ts';
import { herbergentafel } from './herbergentafel.ts';
import { bauwerk, balken, bild, dauer, perle, preis, siegel, uhr, zielkopf } from './teile.ts';

export interface Lage { reiter: Reiter; bau: Typ | null; wahl: Haus | null; /** Die Tafel der alten Ruine ist offen */ ruine?: boolean; nacht: boolean; gesehen: Set<string> }
const $ = (id: string): HTMLElement => document.getElementById(id)!;

/** Gleicht den Bestand an den neuen Text an, ohne Knöpfe unter der Maus auszutauschen */
function gleiche(alt: Node, neu: Node): void {
  const a = [...alt.childNodes], n = [...neu.childNodes]; n.forEach((q, i) => passe(alt, a[i], q)); for (let i = n.length; i < a.length; i++) alt.removeChild(a[i]!);
}
function passe(alt: Node, p: Node | undefined, q: Node): void {
  if (!p) { alt.appendChild(q); return; } if (p.isEqualNode(q)) return; // meistens hat sich nichts geändert, das sieht der Browser viel schneller als wir
  if (p.nodeType !== q.nodeType || p.nodeName !== q.nodeName) { alt.replaceChild(q, p); return; }
  if (q.nodeType === 3) { if (p.nodeValue !== q.nodeValue) p.nodeValue = q.nodeValue; return; }
  const e = p as Element, f = q as Element; for (const x of e.getAttributeNames()) if (!f.hasAttribute(x)) e.removeAttribute(x); for (const x of f.getAttributeNames()) { const v = f.getAttribute(x)!; if (e.getAttribute(x) !== v) e.setAttribute(x, v); }
  if (e.nodeName !== 'TEXTAREA') gleiche(e, f);
}
const zuletzt = new Map<string, string>(), stuecke = new Map<string, { html: string; n: number }[]>();
const lies = (html: string): DocumentFragment => { const t = document.createElement('template'); t.innerHTML = html.replace(/(\d) %(?!<\/b>)/g, '$1\u00a0%'); uebersetze(t.content); return t.content; };
/** Lange Listen kommen in Stücken, jedes aus ganzen Elementen. Dann wird nur gelesen und angeglichen, was sich wirklich geändert hat */
function setze(id: string, html: string | string[]): void {
  if (typeof html === 'string') { if (zuletzt.get(id) === html) return; zuletzt.set(id, html); stuecke.delete(id); gleiche($(id), lies(html)); return; }
  const e = $(id), alt = stuecke.get(id); zuletzt.delete(id);
  if (alt?.length === html.length && alt.reduce((n, q) => n + q.n, 0) === e.childNodes.length) {
    let i = 0, gut = true; for (let j = 0; j < html.length && gut; j++) { const q = alt[j]!; if (q.html !== html[j]) { const f = [...lies(html[j]!).childNodes]; if (f.length !== q.n) gut = false; else { f.forEach((x, k) => passe(e, e.childNodes[i + k], x)); q.html = html[j]!; } } i += q.n; } if (gut) return;
  }
  const alles = document.createDocumentFragment(); stuecke.set(id, html.map((h) => { const f = lies(h), n = f.childNodes.length; alles.append(f); return { html: h, n }; })); gleiche(e, alles);
}
/** Nach einem Sprachwechsel wird alles neu geschrieben */
export const neuSprechen = (): void => { zuletzt.clear(); stuecke.clear(); };

const jeSek = (n: number): string => `${n < 0 ? '−' : '+'}${kurz(Math.abs(n))}/s`;

export function sichtbar(s: Spiel): Typ[] { return TYPEN.filter((t) => s.offen(t)); }
/** Was gerade bezahlbar ist, für die Zahlen an den Reitern */
const zahl = (n: number): string => (n ? `<i>${n}</i>` : '');

let winkt: Element | null = null;
/** Lässt den Knopf leuchten, der jetzt weiterhilft, oder den Reiter, hinter dem er steckt */
export function winke(l: Lage, knopf?: string, reiter?: string): void {
  const e = knopf ? document.querySelector(reiter && (l.reiter !== reiter || opt.schmal) ? `[data-reiter=${reiter}]` : knopf) ?? (knopf.includes('stellen') ? document.querySelector('[data-fahne^=wesen]') : null) : null; if (e !== winkt) { winkt?.classList.remove('winkt'); if (e?.closest('#inhalt')) e.scrollIntoView({ block: 'nearest' }); winkt = e; } e?.classList.add('winkt');
}
/** Die Waren liegen in Gruppen. Genaue Mengen klappen auf, wenn man mit der Maus darüberfährt; ein Klick hält sie offen */
const GRUPPEN: [string, Ware[]][] = [['Baustoffe', ['holz', 'stein', 'brett', 'ton', 'ziegel', 'glas']], ['Essen', ['brot', 'korn']], ['Stoffe', ['tuch', 'wolle']], ['Metall', ['eisen', 'stahl', 'kohle', 'erz']], ['Schätze', ['muenze', 'gold', 'schmuck', 'kristall']], ['Heer', ['staerke']]];
export const LOSE = 4; // so viele Waren stehen am Anfang noch einzeln da
let offeneGruppe = '';
export const klappe = (g: string): void => { offeneGruppe = offeneGruppe === g ? '' : g; };
/** Schließt die aufgeklappten Waren: mit Escape und am Finger mit einem Tipp daneben. Am PC bleiben sie offen, solange man will */
export function klappeZu(): boolean { const war = !!offeneGruppe; offeneGruppe = ''; if (war) for (const e of document.querySelectorAll('.gruppe.offen')) e.classList.remove('offen'); return war; }
/** Was die Leiste gerade zeigt. Große Sprünge zählen kurz hoch, statt umzuspringen */
const sicht = new Map<Ware, number>(); let sichtSpiel: Spiel | null = null, zaehlt = false, zaehlUhr = 0;
function zeigt(s: Spiel, w: Ware): number { const n = s.z.w[w]; if (sichtSpiel !== s) { sicht.clear(); sichtSpiel = s; } const v = sicht.get(w); if (v === undefined || ruht() || Math.abs(n - v) <= Math.max(1, n * 0.02)) { sicht.set(w, n); return n; } zaehlt = true; return v; }
/** Läuft mit jedem Bild mit, schreibt aber nur, solange eine Zahl unterwegs ist */
export function zaehle(s: Spiel, dt: number): void { if (!zaehlt || (zaehlUhr += dt) < 0.045) return; zaehlUhr = 0; zaehlt = false; for (const [w, v] of sicht) sicht.set(w, v + (s.z.w[w] - v) * 0.45); setze('oben', vorrat(s)); }
function vorrat(s: Spiel): string[] {
  const z = s.z, da = WAREN.filter((w) => w === 'holz' || w === 'stein' || z.w[w] > 0 || TYPEN.some((t) => DEF[t].raus?.[w] && s.zahl(t))), rate = (w: Ware): string => { const r = s.rate[w]; return `<small class="${Math.abs(r) < 0.05 ? 'null' : r < 0 ? 'minus' : ''}">${Math.abs(r) < 0.05 ? '±0' : jeSek(r)}</small>`; };
  const einzeln = (icon: string, menge: string, unten: string, titel: string, w = ''): string => `<div class="ware" title="${titel}" data-ware="${w}">${icon}<b>${menge}</b>${unten}</div>`, leute = einzeln(bild('leute'), `${s.arbeiter()} / ${s.leute()}`, '<small class="null">Leute</small>', 'Beschäftigte und alle Leute. Wohnhäuser bringen neue');
  const bleibt: [string, string, string][] = [...(z.steineJe ? [[bild('grenzstein'), 'Grenzsteine', kurz(z.steine)] as [string, string, string]] : []), ...(s.hafenOffen() ? [[perle(), 'Perlen', kurz(Math.floor(z.hafen.perlen))] as [string, string, string]] : []), ...(s.kontorOffen() ? [[siegel(), 'Siegel', kurz(z.siegel)] as [string, string, string]] : [])];
  if (da.length <= LOSE) return da.map((w) => einzeln(bild(w), kurz(zeigt(s, w)), `<small class="null">${WNAME[w]}</small>${Math.abs(s.rate[w]) < 0.05 ? '' : rate(w)}`, WNAME[w], w)).concat(leute, bleibt.map(([i, n, m]) => einzeln(i, m, `<small class="null">${n}</small>`, n)));
  // In der Leiste stehen so viele Mengen, wie der Platz erlaubt (stil.css), alle zusammen klappen darunter auf
  const gruppe = (name: string, knopf: string, zeilen: string, sinkt = false): string => `<div class="gruppe${offeneGruppe === name ? ' offen' : ''}${sinkt ? ' sinkt' : ''}"><button class="ware" data-gruppe="${name}" aria-label="${name}" aria-expanded="${offeneGruppe === name}">${knopf}</button><div class="mengen"><h3>${name}</h3>${zeilen}</div></div>`;
  return [...GRUPPEN.map(([name, l]) => { const hat = l.filter((w) => da.includes(w)), { waren: vorn, knapp } = knappZuerst(s, name, hat), weniger = (w: Ware): boolean => s.rate[w] < -0.05; return hat.length ? gruppe(name, vorn.map((w) => `<span class="${weniger(w) ? 'minus' : ''}${w === knapp ? ' knapp' : ''}" data-ware="${w}">${bild(w)}<b>${kurz(zeigt(s, w))}</b></span>`).join(''), hat.map((w) => `<div${w === knapp ? ' class="knapp" title="Daran hängt gerade das meiste"' : ''}>${bild(w)}<span>${WNAME[w]}</span><b>${kurz(z.w[w])}</b>${rate(w)}</div>`).join(''), hat.some(weniger)) : ''; }),
    leute, (bleibt.length ? gruppe('Erbe', bleibt.map(([i, , m]) => `<span>${i}<b>${m}</b></span>`).join(''), bleibt.map(([i, n, m]) => `<div>${i}<span>${n}</span><b>${m}</b></div>`).join('') + `<p>${z.pruef ? 'Gilt nur hier' : 'Bleibt für immer'}</p>`) : '')];
}
export function male(s: Spiel, l: Lage): void {
  const z = s.z, farbe = STAEMME[z.stamm]!.farbe, winter = s.winter(), tobt = !!z.kampf?.tobt; schmuecke(farbe, jahreszeit(s)); stimmung(l.reiter);
  setze('oben', vorrat(s));

  const alle = anliegen(s), offen = waehleOffen(alle), tafel = offen && !((l.wahl || l.ruine) && !offen.eilt && (offen.wo === 'ziel' || (offen.wo === 'fall' && $('buehne').clientWidth < 330 * (document.body.classList.contains('gross') ? 2.3 : 2.05)))) ? offen : null, /* neben dem gewählten Haus ist nicht immer Platz */ an = (wo: Anliegen['wo']): string => (tafel?.wo === wo ? tafel.html : ''), unten = tobt ? rufTafel(s) : an('ziel'); setze('fahnen', fahnen(alle.filter((q) => q !== tafel)));
  const q = ZIELE[z.ziel]; if (z.pruef) setze('ziel', (z.pruef.tisch ? tischTafel(s) : pruefTafel(s)) + unten); else if (z.insel) setze('ziel', inselTafel(s) + unten); else setze('ziel', (q && tippsAn(s) && z.lauf === 1 && z.ziel < LEHRZIELE ? lehrtafel(s) : q ? `<div class="tafel">${zielkopf(`Ziel ${z.ziel + 1} von ${ZIELE.length}`, lohnText(q.lohn))}<b>${q.text}</b>${wegzeile(s, z.ziel)}</div>` : '') + aufgabeTafel(s) + unten);

  const fest = OHNE_WINTER.includes(z.insel) || z.insel === 'nord', t = fest ? 0 : z.zeit % JAHR, name = z.insel === 'bluete' ? 'Ewiger Frühling' : z.insel === 'grotte' ? 'Ewige Nacht' : z.insel === 'nord' || (fest && winter) ? 'Ewiger Winter' : fest ? 'Sommer' : winter ? 'Winter' : ['Frühling', 'Sommer', 'Herbst'][Math.min(2, Math.floor(t / (WINTER / 3)))]!;
  let bl = `<div class="tafel" title="${fest ? 'Hier wechseln die Jahreszeiten nicht' : s.mild() && winter ? 'Der erste Winter ist mild, alle arbeiten weiter' : winter ? 'Höfe und Fischer ruhen, Holzfäller und Schmelzen sind fleißiger' : 'Im Winter ruhen Höfe und Fischer'}">${fest ? '' : `<div class="uhr"><i style="rotate:${Math.round((t < WINTER ? (t / WINTER) * 0.75 : 0.75 + ((t - WINTER) / (JAHR - WINTER)) * 0.25) * 360)}deg"></i></div>`}<div>${name}${!s.dunkel() && l.nacht && nacht(z.zeit) > 0.3 ? ', Nacht' : ''}<br><span class="klein">${s.satt ? `Alle satt: +${Math.round((s.sattKraft() - 1) * 100)} %` : z.aufgabe === 'hunger' ? 'Hier wird niemand satt' : s.zahl('backhaus') + s.zahl('fischer') ? 'Hungrig: es fehlt Nahrung' : 'Mit Nahrung geht es schneller'}</span>${s.regen() ? '<br><span class="klein">Regen: Höfe +50 %</span>' : ''}${lichtAn(z) ? '<br><span class="klein">Licht in den Fenstern: alles ×2,5</span>' : ''}</div></div>`;
  const bebt = s.beben(), rest = 180 - (z.zeit % 180); if (z.insel === 'feuer') bl += `<div class="tafel ${bebt === 1 ? 'rot' : bebt ? 'glut' : ''}">${bebt === 1 ? `Es bebt! Alles ruht noch ${Math.ceil(rest - 40)} s` : bebt ? `Der Berg glüht: ×3, noch ${Math.ceil(rest)} s` : `Nächstes Beben in ${Math.ceil(z.zeit < 120 ? 120 - z.zeit : rest - 60)} s`}</div>`;
  if (!s.warm()) bl += '<div class="tafel rot">Zu kalt! Holz fehlt zum Heizen, alles halb so schnell</div>';
  for (const b of z.schub) if (b.bis > z.zeit) bl += `<div class="tafel ${b.k < 1 ? 'rot' : 'glut'}">${b.was === 'alles' ? 'Alles' : DEF[b.was].name}: ×${String(b.k).replace('.', ',')}, noch ${Math.ceil(b.bis - z.zeit)} s</div>`;
  if (s.zahl('steinkreis')) { const an = z.zeit < z.segenBis, w = Math.ceil(z.segenAb - z.zeit); bl += `<button class="knopf" data-tu="segen" ${w > 0 ? 'disabled' : ''}>${an ? `Segen: ${Math.ceil(z.segenBis - z.zeit)} s` : w > 0 ? `Segen in ${w} s` : `Segen rufen (×${s.segenKraft()})`}</button>`; }
  if (gabeDa(s)) { const g = gabeVon(s), an = Math.ceil(festRest(s)), w = Math.ceil(gabeWarten(s)); bl += `<button class="knopf zwei" data-tu="gabe" title="${g.text}" ${w > 0 ? 'disabled' : ''}><span>${g.name}</span>${an ? `<span>${an} s</span>` : w > 0 ? `<span>in ${w} s</span>` : ''}</button>`; }
  setze('lage', bl); setze('fall', an('fall')); setze('unheil', tobt ? wesenTafel(s) : an('unheil'));

  document.body.classList.toggle('kampf', !!z.kampf?.tobt && !z.kampf.aus);

  // Reiter mit der Zahl der Dinge, die seit dem letzten Blick möglich geworden sind
  const wach = s.arbeiter(), volk = s.leute(), kb = sichtbar(s).filter((y) => !(DEF[y].hoechstens && s.zahl(y) >= DEF[y].hoechstens!) && s.reicht(s.preis(y)) && !verbot(s, y) && wach + DEF[y].leute <= volk).length + (s.burgPreis() && s.reicht(s.burgPreis()!) && !(s.lehrzeit() < 1 && z.ziel < 4) ? 1 : 0), kf = FORSCHUNG.filter((f) => s.forschbar(f.id) && s.reicht(s.ideenPreis(f.id))).length, ke = ((!z.feld || z.mal >= s.malStufen()) && s.reicht(s.malPreis() ?? s.feuerPreis()) ? 1 : 0); // der Erinnerungsbaum zählt nicht mit: Kaufen kann man dort erst nach dem Lauf
  const frei = s.schiffe() - z.hafen.fahrten.length, kh = s.hafenOffen() ? (frei > 0 && REISEN.some((_, i) => s.reiseOffen(i) && s.reicht(s.reisePreis(i))) ? frei : 0) + AUSBAU.filter((a) => s.ausbau(a.id) < a.max && z.hafen.perlen >= s.ausbauPreis(a.id)).length : 0;
  const da = reiterDa(s); setze('reiter', ([['bauen', 'Bauen', kb], ['forschung', 'Wissen', kf], ['grenze', 'Grenze', ke], ...(s.hafenOffen() ? [['see', 'Hafen', kh] as const] : []), ['reich', 'Reich', z.feld ? feldzugZahl(s) : s.insel() && s.malPreis() ? 0 : neueInseln(s).length], ['kontor', 'Kontor', kontorZahl(s)], ['schutz', 'Schutz', schutzZahl(s)], ['schatz', 'Schatz', schatzZahl(s)], ['erfolge', 'Erfolge', freundZahl(s)], ['menue', 'Mehr', 0]] as const).filter(([id]) => da.includes(id)).map(([id, n, k]) => { if (l.reiter === id) setze('reitername', n); return `<button data-reiter="${id}" class="${l.reiter === id ? 'an' : ''}" aria-label="${n}">${reiterbild(id)}<span>${n}</span>${zahl(neuesAm(id, k, l.reiter === id && !opt.schmal))}</button>`; }));
  setze('klapp', `<button data-tu="klapp" aria-expanded="${!opt.schmal}" aria-label="${opt.schmal ? 'Menü aufklappen' : 'Menü einklappen'}"><em></em><span>${opt.schmal ? 'Menü aufklappen' : 'Menü einklappen'} (Tab)</span></button>`); $('ziel').className = opt.zielzu ? 'zu' : '';
  setze('inhalt', l.reiter === 'bauen' ? bauen(s, l, farbe, winter) : l.reiter === 'forschung' ? wissen(s) : l.reiter === 'grenze' ? grenze(s, farbe, winter) : l.reiter === 'see' && s.hafenOffen() ? hafen(s, farbe) : l.reiter === 'reich' ? reich(s, tischHinweis(s) + pruefHinweis(s)) : l.reiter === 'kontor' ? kontor(s) : l.reiter === 'schutz' ? schutz(s) : l.reiter === 'schatz' ? schatzkammer(s) : l.reiter === 'erfolge' ? erfolge(s) : menue(s)); if (l.reiter === 'bauen') stempleNeues(s);
  $('inhalt').className = 'r-' + l.reiter; setze('haus', l.wahl ? haustafel(s, l.wahl) : l.ruine ? ruinentafel(s) : ''); ordneOben(); zeigeTipp(s, l);
}

const jahreszeit = (s: Spiel): Zeit => (s.winter() ? 3 : s.z.insel === 'bluete' ? 0 : OHNE_WINTER.includes(s.z.insel) ? 1 : (Math.min(2, Math.floor((s.z.zeit % JAHR) / (WINTER / 3))) as Zeit));
/** Alles, was gerade etwas vom Spieler will. Höchstens eines davon steht als Tafel da, siehe faehnchen.ts */
function anliegen(s: Spiel): Anliegen[] {
  const z = s.z, l: Anliegen[] = [], dazu = (id: string, rang: number, wo: Anliegen['wo'], titel: string, b: HTMLCanvasElement, farbe: string, html: string, mehr: Partial<Anliegen> = {}): void => { if (html) l.push({ id, rang, wo, titel, bild: b, farbe, html: mehr.eilt ? html : html.replace(/^(<div class="tafel[^>]*>)/, '$1' + faltknopf), ...mehr }); }; if (z.kampf?.tobt) return l;
  if (z.kampf && !z.kampf.aus) dazu('wesen' + z.kampf.nr, 68, 'unheil', GEGNER[z.kampf.nr]!.name, ausschnitt(wesenbild(z.kampf.nr, 0)), '#c8503a', wesenTafel(s));
  const u = z.unheil, f = z.feld, k = f?.krieg, r = f?.rabea, wut = s.tobt(); if (u) dazu('unheil' + (wut ? '!' : ''), wut ? 100 : 82, 'unheil', `${unheilVon(u.id).name} ${roemisch(u.stufe)}`, ausschnitt(unheilzeichen(u.id)), '#8a3a4a', unheilTafel(s), { eilt: wut }); else if (s.schaeden()) dazu('schaden', 35, 'unheil', s.schaeden() === 1 ? 'Ein Haus ist beschädigt' : `${s.schaeden()} Häuser sind beschädigt`, zeichen('holz'), '#8a6a4a', unheilTafel(s));
  if (r?.zug || r?.besetzt) dazu(r.zug ? 'rabeazug' : 'rabea', r.zug ? 95 : 45, 'unheil', 'Rabea', ausschnitt(rabeakopf(), 20, true), '#6a52a8', rabeaTafel(s), { eilt: !!r.zug });
  if (k) dazu(k.ausfall ? 'ausfall' : 'krieg', k.ausfall ? 100 : 75, 'unheil', k.ausfall ? 'Ausfall!' : `Belagerung: ${PROVINZEN[k.p]!.burg}`, zeichen('staerke'), '#a5603a', kriegTafel(s), { eilt: !!k.ausfall });
  const g = z.gast && gastVon(z.gast.id), neu = z.freunde.neu && gefaehrteVon(z.freunde.neu.id), rat = ruf(s), w = dorfwunsch(s); if (z.fall) dazu('fall' + z.fall.id, 80, 'fall', 'Begebenheit', ausruf(), '#c98a3c', fallTafel(s), { rest: (z.fall.bis - z.zeit) / FALL_DAUER });
  if (g) dazu('gast' + g.id, 72, 'fall', `Besuch am Tor: ${g.name}`, ausschnitt(gastkopf(g.id), 20, true), '#5a8a4a', gastTafel(s)); if (neu) dazu('freund' + neu.id, 66, 'fall', `${neu.name}, ${neu.beruf}`, ausschnitt(freundkopf(neu.id), 20, true), '#c86a7a', wartetTafel(s));
  dazu('fest' + z.fest.n, 40, 'fall', 'Dorffest!', zeichen('schmuck'), '#e0a030', festRuf(s)); if (rat) dazu('ruf' + rat.id, 65, 'ziel', 'Marthe', ausschnitt(marthekopf(), 20, true), '#3a7a5a', rufTafel(s)); if (w) dazu('wunsch' + w.id, 10, 'ziel', `Dorfwunsch ${z.zier.da.length + 1} von ${ZIERDEN.length}`, ausschnitt(zierdenbild(w.id)), '#4a8a94', zierTafel(s));
  return l;
}
/** Gebäude, die im Menü neu dazugekommen sind, stempeln sich ein */
let gekannt = new Set<string>(), gekanntVon: Spiel | null = null;
function stempleNeues(s: Spiel): void { const l = [...document.querySelectorAll<HTMLElement>('#inhalt .karte.bau[data-art]')], alt = gekanntVon === s ? gekannt : null; gekanntVon = s; gekannt = new Set(l.map((e) => e.dataset.art!)); if (alt) l.filter((e) => !alt.has(e.dataset.art!)).forEach((e, i) => stemple(e, i * 90)); }

/** Vorschau neben dem Knopf zum Aufwerten, über dem die Maus steht */
function zeigeTipp(s: Spiel, l: Lage): void {
  tippJetzt = () => zeigeTipp(s, l); const q = offenerDialog() ? null : (finger ? null : tippFuer(s, l.wahl, opt.menge)) ?? kartenTipp(s), e = $('tipp'); setze('tipp', q ? q.text : ''); e.className = q ? 'auf' : ''; if (!q) return;
  const w = e.offsetWidth, h = e.offsetHeight; const r = $('rechts').getBoundingClientRect(), unten = r.width > innerWidth * 0.7; // hochkant liegt das Menü unten, dann steht der Tipp darüber
  e.style.left = Math.max(8, Math.min(innerWidth - w - 8, q.links ? (unten ? q.ort.left : r.left - w - 6) : q.ort.right + 10)) + 'px'; e.style.top = Math.max(8, Math.min(innerHeight - h - 8, q.links ? (unten ? r.top - h - 8 : q.ort.top - 6) : q.ort.bottom - h)) + 'px';
}
/** Optionen: Der Rahmen mit der Sprachwahl bleibt stehen, nur der Teil darunter wird nachgezogen */
export function optionen(nachtAn: boolean, tipps: boolean, klick: (was: string) => void): void { zuletzt.delete('optionen'); dialog(optionsRahmen(''), klick); setze('optionen', optionsText(nachtAn, tipps)); document.querySelector('#dialog .tafel')!.classList.add('optionen'); }
export const optionenOffen = (): boolean => !!document.getElementById('optionen');
export function frischeOptionen(nachtAn: boolean, tipps: boolean): void { if (!optionenOffen()) return; setze('optionen', optionsText(nachtAn, tipps)); for (const q of document.querySelectorAll<HTMLInputElement>('#optionen [data-laut]')) { const v = q.getAttribute('value')!; if (q.value !== v) q.value = v; } }
/** Dieses Fenster hält an, weil der Spielstand in einem anderen offen ist */
export function angehalten(hier: () => void, menue: () => void): void { dialog(`<h2 class="mittig">In einem anderen Fenster geöffnet</h2><p>Dieser Spielstand läuft jetzt in einem anderen Fenster. Dieses hier hat angehalten, damit nichts verloren geht.</p><p>Willst du lieber hier weiterspielen? Dann hält das andere Fenster an.</p><div class="mitte"><button class="knopf" data-w="hier">Hier weiterspielen</button><button class="knopf zwei" data-w="nein">Zum Startmenü</button></div>`, (w) => { dialog(null); if (w === 'hier') hier(); else menue(); }); }

/** Die Tafeln am oberen Rand weichen einander aus: Die mittlere rückt neben das Ziel, die Jahreszeit bei Platzmangel darunter */
function ordneOben(): void {
  $('fahnen').className = ''; const f = $('fall'), h = $('haus'), b = $('meldungen'), eng = $('buehne').clientWidth < 1300; b.style.left = eng && h.offsetWidth ? h.offsetWidth + 20 + 'px' : ''; const neben = f.offsetHeight > 0 && $('buehne').clientWidth - f.offsetWidth - h.offsetWidth > 330; b.style.right = eng && neben ? f.offsetWidth + 20 + 'px' : ''; b.style.bottom = eng && f.offsetHeight && !neben ? f.offsetHeight + 24 + 'px' : ''; // Meldungen verdecken weder das gewählte Haus noch eine Begebenheit
  const mal = !document.body.classList.contains('gross') ? 1 : innerWidth < 1500 ? 1.12 : 1.22, u = $('unheil'), l = $('lage'), w = $('buehne').clientWidth, z = $('ziel'), tief = z.offsetWidth > 0 ? w - z.offsetLeft - z.offsetWidth < 300 * mal : w < (mal > 1 ? 760 : 560) && !h.offsetWidth; if (document.body.classList.contains('kampf')) u.style.removeProperty('--platz'); else u.style.setProperty('--platz', Math.floor((tief ? w : w - z.offsetLeft - z.offsetWidth) / mal) - 18 + 'px'); const m = u.offsetWidth, sitz = z.offsetWidth > 0 && z.offsetLeft + z.offsetWidth + l.offsetWidth + 8 > w ? z.offsetTop + z.offsetHeight + 12 + 'px' : ''; /* auf ganz schmalen Schirmen rutscht das Schild unter das Ziel */ const unter = (): void => { $('fahnen').style.top = l.offsetTop + l.offsetHeight + 14 + 'px'; messe(); }; if (!m || document.body.classList.contains('kampf')) { u.style.left = u.style.top = u.style.bottom = ''; l.style.top = sitz; unter(); return; }
  if (tief) { u.style.top = 'auto'; u.style.bottom = '12px'; l.style.top = sitz; const rand = Math.max($('fahnen').offsetWidth, l.offsetTop + l.offsetHeight + 8 > u.offsetTop ? l.offsetWidth : 0) + 16; if (rand > 60) u.style.setProperty('--platz', Math.floor((w - rand - 8) / mal) + 'px'); u.style.left = Math.round(Math.max(8 + u.offsetWidth / 2, Math.min(w / 2, w - rand - u.offsetWidth / 2))) + 'px'; /* was rechts hängt, bleibt frei */ b.style.bottom = u.offsetHeight + 24 + 'px'; unter(); return; } u.style.top = u.style.bottom = ''; // neben dem Ziel ist es zu eng: nach unten
  const links = (z.offsetWidth ? z.offsetLeft + z.offsetWidth : 0) + 8 + m / 2, frei = w - 32 - l.offsetWidth - m / 2, mitte = Math.max(w / 2, Math.min(links, w - 8 - m / 2)), x = frei >= links ? Math.min(mitte, frei) : mitte; const knapp = x + m / 2 + 18 > w - 12 - l.offsetWidth; l.style.top = ''; u.style.left = Math.round(knapp ? w - 8 - m / 2 : x) + 'px'; if (knapp) u.style.top = l.offsetTop + l.offsetHeight + 14 + 'px'; $('fahnen').style.top = (knapp ? u.offsetTop + u.offsetHeight : l.offsetTop + l.offsetHeight) + 14 + 'px'; messe(); // ist es eng, hängt die Tafel unter dem Jahreszeitenschild, das Schild selbst bleibt immer an seinem Platz
}
/** Wo Tafeln stehen, in Bildpunkten der Karte. Dort weichen die Schilder aus */
export const sperren: Feld[] = [];
function messe(): void { const q = $('fahnen'); if (q.offsetTop + q.offsetHeight > $('buehne').clientHeight) q.className = 'quer'; /* reicht die Höhe nicht, hängen die Fahnen nebeneinander */ const v = $('fahnen').getBoundingClientRect(), f = $('fall'); f.style.right = ''; if (v.height && f.offsetHeight && v.bottom > f.getBoundingClientRect().top) f.style.right = v.width + 6 + 'px'; /* hängen viele Fahnen, rückt die Begebenheit zur Seite */ const b = $('buehne').getBoundingClientRect(), d = devicePixelRatio || 1; sperren.length = 0; for (const e of document.querySelectorAll('#ziel > *, #lage > *, #haus > *, #fall > *, #unheil > *, #fahnen > *, #landknopf')) { const r = e.getBoundingClientRect(); if (r.width) sperren.push({ l: (r.left - b.left - 8) * d, o: (r.top - b.top - 8) * d, r: (r.right - b.left + 8) * d, u: (r.bottom - b.top + 8) * d }); } }
/** Was die Meisterschaft dieser Gebäudeart bringt */
const meisterText = (s: Spiel, t: Typ): string => { const m = s.meister(t), p = Math.round((s.meisterKraft(t) - 1) * 100), st = s.startStufe(t); return m ? `+${p} %${t === 'haus' ? ' Leute' : ''}${st > 1 ? `, neue ab Stufe ${st}` : ''}` : 'noch keine'; };
const meisterZeile = (s: Spiel, t: Typ): string => OHNE_STUFEN.has(t) || !s.z.meister[t] ? '' : `<div class="meister" title="Meisterschaft bleibt für immer, auch nach einem Neuanfang. Jeder Bau und jede Stufe zählt."><b>Meister ${s.meister(t)}</b><div class="balken"><i style="width:${Math.floor(s.meisterWeg(t) * 100)}%"></i></div><span>${meisterText(s, t)}</span></div>`;
/** Die Burg ausbauen: eine Zeile wie bei den Gebäuden, mehr dazu im Tipp */
function burgkarte(s: Spiel, farbe: string, winter: boolean): string {
  const n = s.z.burg, p = s.burgPreis(); if (s.lehrzeit() < 1 && s.zielZahl() < 4 && !n) return '';
  return `<div class="karte bau burg" data-art="burg"><img style="background-image:url(${boden(winter)})" src="${url(burgbild(farbe, winter, 0, n))}" alt=""><h3>Burg: ${BURG_NAMEN[n]} <span>${n + 1} von ${BURG_NAMEN.length}</span></h3><div>${!p ? '<span class="klein">Prächtiger geht es nicht.</span>' : s.burgReif() ? preis(s, p) : `<span class="klein rot">Erst ab ${BURG_DORF[n]} Gebäuden</span>`}</div>${p ? `<div class="knopfe"><button class="knopf" data-tu="burg" ${s.reicht(p) && s.burgReif() ? '' : 'disabled'}>Ausbauen</button></div>` : ''}</div>`;
}
/** Am Finger gibt es kein Darüberfahren: Dort öffnet ein Antippen denselben Tipp, das nächste schließt ihn */
let getippt: HTMLElement | null = null, finger = false;
addEventListener('pointerdown', (e) => { finger = e.pointerType !== 'mouse'; if (finger && !(e.target as Element).closest('.gruppe')) klappeZu(); }, true);
document.addEventListener('click', (e) => { const q = finger ? (e.target as Element).closest<HTMLElement>('button, .karte[data-art], [title]') : null, neu = q && !q.matches('button') && q !== getippt ? q : null; if (neu !== getippt) { getippt = neu; if (neu && !neu.closest('#dialog, #titel')) requestAnimationFrame(() => tippJetzt()); } }, true);
let tippJetzt = (): void => {};
/** Beschreibung zu der Zeile im Reiter Bauen, über der die Maus steht oder die angetippt wurde */
function kartenTipp(s: Spiel): { ort: DOMRect; text: string; links: boolean } | null {
  if (getippt && !getippt.isConnected) getippt = null; const k = finger ? getippt : document.querySelector<HTMLElement>('#inhalt .karte[data-art]:hover, #inhalt .karte[data-art]:has(:focus-visible)'); if (!k) return null; const ort = k.getBoundingClientRect(), id = k.dataset.art; if (!id) return k.title ? { ort, links: !!k.closest('#rechts'), text: `<p data-roh>${k.title}</p>` } : null;
  if (id === 'burg') { const n = s.z.burg, farbe = STAEMME[s.z.stamm]!.farbe, weiter = !!s.burgPreis(), plus = (q: number): number => Math.round(q * BURG_PLUS * 100); return { ort, links: true, text: `<div class="burgbild"><img src="${url(burgbild(farbe, s.winter(), 0, n))}" alt="">${weiter ? `<i>&gt;</i><img class="bald" src="${url(burgbild(farbe, s.winter(), 0, n + 1))}" alt="">` : ''}</div><h3>${BURG_NAMEN[n]}</h3>${n ? `<p>Alles arbeitet ${plus(n)} % schneller, und die Burg hält ${plus(n)} % mehr aus.</p>` : ''}${weiter ? `<p>Nächste Stufe: ${BURG_NAMEN[n + 1]} mit ${plus(n + 1)} %.</p>` : ''}${weiter && !s.z.pruef ? `<p>Häuser wachsen jetzt bis Stufe ${BURG_DACH[n]}, danach ${BURG_DACH[n + 1] === Infinity ? 'ohne Grenze' : `bis Stufe ${BURG_DACH[n + 1]}`}.</p>` : ''}${s.burgReif() ? '' : `<p class="rot">Dein Dorf braucht dafür ${BURG_DORF[n]} Gebäude und hat ${s.z.haeuser.length}.</p>`}` }; }
  const t = id as Typ, d = DEF[t], leute = s.arbeiter() + d.leute <= s.leute(); return { ort, links: true, text: `<h3>${d.name}</h3><p>${d.text}${eigenText(t)}</p>${leute ? '' : '<p class="rot">Leute fehlen: Wohnhaus bauen</p>'}${stufenGrenze(s, t) ? `<p class="rot">${s.burgBremst() ? 'Höher geht es erst, wenn du die Burg ausbaust' : `Der Boden trägt nicht mehr als Stufe ${s.hoechstStufe()}`}</p>` : ''}${s.meister(t) ? meisterZeile(s, t) : ''}${finger ? stufenTipp(s, t, opt.menge) : ''}` };
}
/** Eine flache Zeile je Gebäudeart: Bild, Name, Preis und die Knöpfe */
function bauen(s: Spiel, l: Lage, farbe: string, winter: boolean): string[] {
  const da = sichtbar(s), wach = s.arbeiter(), alle = s.leute(), naechste = TYPEN.find((t) => !s.offen(t) && s.bekannt(t)), eigen = eigenbau(s.z.stamm), burg = burgkarte(s, farbe, winter), h = [komfortTafel(s, opt.menge), s.burgPreis() ? burg : ''];
  da.forEach((t) => {
    const d = DEF[t], n = s.zahl(t), p = s.preis(t), voll = !!d.hoechstens && n >= d.hoechstens, leute = wach + d.leute <= alle, nein = verbot(s, t);
    h.push(`<div class="karte bau" data-art="${t}"><img style="background-image:url(${boden(winter, d.lage === 'wasser')})" src="${url(hausbild(t, farbe, winter))}" alt=""><h3>${d.name} <span>${n ? n + '×' : 'neu'}</span></h3><div>${voll ? '<span class="klein">Steht schon</span>' : nein ? `<span class="klein">${nein}</span>` : leute ? preis(s, p) : '<span class="klein rot">Leute fehlen: Wohnhaus bauen</span>'}</div>`
      + `<div class="knopfe">${voll ? '' : `<button class="knopf" data-bau="${t}" aria-label="${l.bau === t ? 'Abbrechen' : 'Bauen'}: ${d.name}" ${s.reicht(p) && leute && !nein ? '' : 'disabled'}>${l.bau === t ? 'Abbrechen' : 'Bauen'}</button>`}${stufenKnopf(s, t, opt.menge)}</div></div>`);
  });
  const zu = (t: Typ, titel: string): string => `<div class="karte bau zu"><img src="${url(hausbild(t, farbe, false))}" alt=""><h3>${titel}</h3><p>Baue zuerst: ${DEF[DEF[t].nach!].name}</p></div>`;
  if (naechste) h.push(zu(naechste, 'Noch verborgen')); if (eigen !== naechste && !s.offen(eigen) && s.zahl('haus') && s.bekannt(DEF[eigen].nach!)) h.push(zu(eigen, 'Nur für dein Volk'));
  if (!s.burgPreis()) h.push(burg); return h;
}
const tor = (art: 'wissen' | 'erbe', name: string, zeile: string): string => `<button class="baumtor ${art}" data-tu="${art === 'wissen' ? 'baum' : 'erinnerung'}"><img src="${torbild(art)}" alt=""><span><b>${name}</b>${zeile}</span></button>`;
const torbild = (art: 'wissen' | 'erbe'): string => url(baumtor(art));
function wissen(s: Spiel): string {
  const alle = FORSCHUNG.filter((f) => s.forschbar(f.id)), gabel = alle.some((f) => f.gabel && !s.z.erbe.gabel), offen = alle.filter((f) => !f.gabel || s.z.erbe.gabel).sort((a, b) => +s.reicht(s.ideenPreis(b.id)) - +s.reicht(s.ideenPreis(a.id))).slice(0, 5);
  return tor('wissen', 'Baum des Wissens', `${s.z.forsch.length} von ${ideenZahl(s)} gelernt.`) + (gabel ? '<p class="klein entweder">Am Baum wartet eine Weggabelung. Welchen Weg gehst du?</p>' : '')
    + (offen.length ? '<h2 class="kopf">Als Nächstes</h2>' + offen.map((f) => { const m = s.ideenPreis(f.id); return `<div class="karte klein-bild kauf">${ideensinn(f)}<h3>${f.name}</h3><p>${f.text}</p><div class="knopfe"><button class="knopf breit" data-forsch="${f.id}" ${s.reicht(m) ? '' : 'disabled'}><i class="wort">Erforschen</i> ${preis(s, m)}</button></div></div>`; }).join('') : gabel ? '' : `<p class="klein">${s.z.forsch.length >= ideenZahl(s) ? 'Du weißt alles, was es zu wissen gibt.' : 'Baue weiter, dann kommen neue Ideen.'}</p>`);
}
function grenze(s: Spiel, farbe: string, winter: boolean): string {
  const z = s.z, m = s.malPreis(), e = s.ertrag();
  let h = (z.insel ? zeichenTafel(s) : `<h2 class="kopf">Das Grenzmal</h2><div class="mal">${bauwerk(url(malbild(z.mal, farbe, winter)), url(malbild(GRENZMAL.length, farbe, winter)))}<div><p class="klein">${m ? `Abschnitt ${z.mal + 1} von ${GRENZMAL.length}. Jeder Abschnitt macht alle Arbeit anderthalbmal so schnell. Steht das Grenzmal ganz, bringt der Neuanfang doppelt so viele Grenzsteine.` : `Es steht! Dein Neuanfang bringt jetzt doppelt so viele Grenzsteine. Oben brennt das Leuchtfeuer${z.feuer ? `, Stufe ${z.feuer}` : ', sobald du es entzündest'}. Jede Stufe: alle Arbeit ${Math.round(FEUER_PLUS * 100)} % schneller und ${Math.round(FEUER_STEIN * 100)} % mehr Grenzsteine.`}</p></div></div>`)
    + (m ? `<div class="knopfe" style="margin-bottom:14px"><button class="knopf breit" data-tu="mal" ${s.reicht(m) && z.burg >= malBurg(s) ? '' : 'disabled'}>${!z.mal && !z.insel ? 'Grundstein legen' : 'Weiterbauen'} ${preis(s, m)}</button></div>${z.burg < malBurg(s) ? `<p class="klein rot">Baue vorher deine Burg aus. Nötig: ${BURG_NAMEN[malBurg(s)]}</p>` : ''}` : z.feld && z.mal < s.malStufen() ? '' : `<div class="knopfe" style="margin-bottom:14px"><button class="knopf breit" data-tu="feuer" ${s.reicht(s.feuerPreis()) ? '' : 'disabled'}>${z.feuer ? 'Feuer schüren' : 'Feuer entzünden'} ${preis(s, s.feuerPreis())}</button></div>`);
  h += `<h2 class="kopf">Neuanfang</h2>${z.lauf > 3 && (z.reich.length || !s.wegFrei()) ? '' : '<p class="klein">Zieh auf eine neue Insel. Gebäude, Waren und Wissen bleiben zurück, dafür bekommst du Grenzsteine. Damit lässt du den Erinnerungsbaum wachsen, und was dort wächst, bleibt für immer.</p>'}<div class="knopfe" style="margin-bottom:14px"><button class="knopf zwei breit" data-tu="neu" ${e < 1 ? 'disabled' : ''}>${e < 1 ? `Grenzstein: ${Math.min(99, Math.floor((z.ruhm / 1e6) * 100))} % geschafft` : `Neu anfangen: +${kurz(e)}`} ${bild('grenzstein')}</button></div>${e < 1 ? '<p class="klein">Dafür zählt jede Ware, die deine Leute herstellen.</p>' : ''}`;
  if (z.lauf > 1 && !z.insel && s.wegFrei()) h += `<h2 class="kopf">Besondere Inseln: ${z.geschafft.length} von ${AUFGABEN.length}</h2>${z.geschafft.length ? '' : '<p class="klein">Beim Neuanfang kannst du eine Insel mit eigener Regel wählen. Baue dort zwei Abschnitte des Grenzmals, dann gehört dir der Lohn für immer.</p>'}` + AUFGABEN.map((a) => `<div class="karte klein-bild${z.geschafft.includes(a.id) ? ' fertig' : ''}">${a.bild === 'flocke' ? sinnbild(a.bild) : bild(a.bild)}<h3>${a.name}</h3><p>${z.geschafft.includes(a.id) ? '' : a.regel + '. '}Lohn: ${a.lohn}</p></div>`).join('');
  if (z.lauf > 1) h += `<h2 class="kopf">Was für immer bleibt</h2>` + tor('erbe', 'Erinnerungsbaum', z.steine ? `${kurz(z.steine)} gespart. Ausgeben geht beim Neuanfang oder nach einer Niederlage` : 'Offen beim Neuanfang oder nach einer Niederlage') + (z.erbe.bau ? `<div class="knopfe" style="margin-bottom:14px"><button class="knopf zwei breit" data-tu="baumeister">Baumeister ist ${z.baumeister ? 'an' : 'aus'}</button></div>` : '');
  return h;
}
function hafen(s: Spiel, farbe: string): string {
  const h = s.z.hafen, n = s.schiffe(), frei = n - h.fahrten.length, zu = REISEN.findIndex((_, i) => !s.reiseOffen(i)), fahrten = s.z.zaehl.fahrt ?? 0;
  // Jede Fahrt ist ein Streifen Meer: hinaus bis zum rechten Rand, dann gewendet wieder heim
  const fahrt = (f: (typeof h.fahrten)[number]): string => { const v = 1 - f.rest / f.ganz, heim = v > 0.5; return `<div class="karte fahrt"><h3>${REISEN[f.ziel]!.name}<span>${uhr(Math.max(0, f.rest))}</span></h3><div class="seeweg"><img class="${heim ? 'heim' : ''}" style="left:${Math.round((heim ? 2 - 2 * v : 2 * v) * 100)}%" src="${url(schiffbild(farbe, heim, 0))}" alt=""></div></div>`; };
  let t = `<h2 class="kopf">Schiffe: ${frei} von ${n} frei</h2>` + (h.fahrten.length ? h.fahrten.map(fahrt).join('') : s.z.zaehl.fahrt ? '' : '<p class="klein">Schick ein Schiff los. Es fährt auch weiter, wenn das Spiel zu ist.</p>');
  if (s.ausbau('lotse')) t += `<div class="knopfe" style="margin-bottom:10px"><button class="knopf zwei breit" data-tu="lotse">Lotse ist ${h.lotse ? 'an' : 'aus'}</button></div>`;
  t += `<h2 class="kopf">Wohin?</h2><p class="klein">${frei > 0 ? 'Jede Fahrt bringt Perlen und Waren.' : 'Kein Schiff frei'}</p>` + REISEN.map((r, i) => { if (!s.reiseOffen(i)) return i === zu ? `<div class="karte schmal zu"><h3>Unbekannte Gewässer</h3><p>Nach ${r.ab} Fahrten, bisher ${fahrten}</p></div>` : ''; const p = s.reisePreis(i); return `<div class="karte klein-bild kauf ziel" title="${r.text}"><img src="${url(zielbild(i))}" alt=""><h3>${r.name}</h3><p>${uhr(s.reiseDauer(i))} ${perle()}<b>${s.reisePerlen(i)}</b>${h.funde.length < FUNDE.length ? `<br>${fundAussicht(h, i) < 1 ? `Fundstück ${Math.round(r.fund * 100)} %` : 'Bestimmt ein Fundstück'}` : ''}</p><div class="knopfe"><button class="knopf breit" data-fahrt="${i}" ${frei > 0 && s.reicht(p) ? '' : 'disabled'}><i class="wort">Ablegen</i> ${preis(s, p)}</button></div></div>`; }).join('');
  // Die Werkbank: alle Ausbauten mit Stufe nebeneinander. Was bezahlbar ist, leuchtet
  const kann = (id: string): boolean => s.ausbau(id) < AUSBAU.find((a) => a.id === id)!.max && h.perlen >= s.ausbauPreis(id), zeichenVon = (id: string): string => (id === 'glanz' ? perle() : sinnbild(id));
  t += `<h2 class="kopf">Werft (${kurz(h.perlen)} Perlen)</h2>` + schrank('werft', AUSBAU.map((a) => { const k = s.ausbau(a.id), voll = k >= a.max; return { id: a.id, name: a.name, da: true, an: kann(a.id), inhalt: `${zeichenVon(a.id)}<small>${voll ? '✓' : k || ''}</small>`, karte: () => `<div class="karte klein-bild${voll ? ' fertig' : ' kauf'}">${zeichenVon(a.id)}<h3>${a.name}<span>${k ? (a.max === 1 ? 'da' : 'Stufe ' + k) : ''}</span></h3><p>${a.text}</p>${voll ? '' : `<div class="knopfe"><button class="knopf breit" data-werft="${a.id}" ${kann(a.id) ? '' : 'disabled'}><i class="wort">Kaufen</i> <span class="preis">${perle()}${kurz(s.ausbauPreis(a.id))}</span></button></div>`}</div>` }; }), AUSBAU.find((a) => kann(a.id))?.id);
  const leer = new Map(fehlendeFunde(s, (id) => url(fundbild(id))).map((q) => [q.id.slice(5), q]));
  return t + `<h2 class="kopf">Fundstücke: ${h.funde.length} von ${FUNDE.length}</h2>${leer.size ? `<p class="klein">Jedes macht alles ${Math.round(FUND_PLUS * 100)} % schneller. Hast du alle, arbeitet alles noch einmal doppelt so schnell.</p>` : ''}`
    + schrank('funde', FUNDE.map((f) => { const q = leer.get(f.id); return q ? { id: f.id, bild: q.bild, name: 'Leerer Platz', da: false, karte: () => leerkarte('Noch nicht gefunden', q) } : { id: f.id, bild: url(fundbild(f.id)), name: f.name, da: true, karte: () => `<div class="karte klein-bild fertig"><img src="${url(fundbild(f.id))}" alt=""><h3>${f.name}</h3><p>${f.text}</p></div>` }; }), h.funde.at(-1));
}
const lohnText = (m: Menge): string => Object.entries(m).map(([w, n]) => `<span class="preis">${bild(w as Ware)}+${kurz(n)}</span>`).join(' ');
/** Welches Ziel ist aufgeklappt, und zu welchem zeigt der Pfeil? */
export const zielwahl = { auf: 0, zeig: -1 };
/** Wie weit ist ein Ziel? Beim laufenden Ziel zählen auch die Etappen, darunter steht die nächste offene, aufgeklappt alle */
function wegzeile(s: Spiel, n: number, alle = false): string {
  const e = n === s.z.ziel ? (ETAPPEN[n] ?? []).map((x, i) => ({ ...x, da: s.z.etappen.includes(n + '.' + i) })) : [], a = Math.max(s.erfuellt(ZIELE[n]!.wenn), e.filter((x) => x.da).length / (e.length + 1));
  const k = s.z.kampf, w = ZIELE[n]!.wenn.a, zu = !!k && !k.aus && (w === 'land' || w === 'mal'); // das Wesen versperrt dieses Ziel
  return `<div class="balken"><i style="width:${Math.round(Math.min(1, a) * 100)}%"></i></div>${zu ? `<div class="etappe zu"><span>Besiege zuerst: ${GEGNER[k.nr]!.name}</span></div>` : ''}${(alle ? e : zu ? [] : e.filter((x) => !x.da).slice(0, 1)).map((x) => `<div class="etappe${x.da ? ' da' : ''}"><span>${x.da ? '' : '<i>Nebenbei:</i> '}${x.text}</span><em>${x.da ? '' : `${kurz(Math.floor(Math.min(1, s.erfuellt(x.wenn)) * x.wenn.n + 1e-6))} von ${kurz(x.wenn.n)}`}</em></div>`).join('')}`;
}
/** In der Lehrzeit stehen drei Ziele zur Wahl. Wer eines anklickt, hört Marthes Rat und kann sich den Weg zeigen lassen */
function lehrtafel(s: Spiel): string {
  const z = s.z, k = kapitel(z.ziel);
  return `<div class="tafel lehre">${zielkopf(`Kapitel ${k + 1}: ${KAPITEL[k]!.name}`, `Tempo ${Math.round(s.lehrzeit() * 100)} %`)}${s.offeneZiele().map((n) => {
    const q = ZIELE[n]!, auf = zielwahl.auf === n;
    return `<button class="zielzeile" data-ziel="${n}" aria-expanded="${auf}"><i></i><span>${q.text}</span></button>${wegzeile(s, n, auf)}${auf ? `<div class="rede">${marthe()}<p>${LEHREN[n]!}</p></div><div class="zielfuss"><span>${Object.entries(q.lohn).map(([w, m]) => `<span class="preis">${bild(w as Ware)}+${kurz(m)}</span>`).join(' ')} <span class="klein">Tempo +${Math.round((lehrtempo(1) - lehrtempo(0)) * 100)} %</span></span><button class="knopf zwei" data-tu="zeig">${zielwahl.zeig === n ? 'Schon gut' : 'Zeig es mir'}</button></div>` : ''}`;
  }).join('')}</div>`;
}
/** Der Dorfwunsch unter dem Ziel: klein, damit das Ziel die Hauptsache bleibt */
function zierTafel(s: Spiel): string {
  const q = dorfwunsch(s); if (!q || s.z.kampf?.tobt) return ''; const [hat, n] = zierStand(s), gib = q.wunsch.a === 'gib' ? q.wunsch.w : null;
  return `<div class="tafel dorfwunsch"><span class="ding"><img src="${url(zierdenbild(q.id))}" style="width:${zierdenbild(q.id).width * Math.max(1, Math.min(3, Math.floor(Math.min(56 / zierdenbild(q.id).width, 72 / zierdenbild(q.id).height))))}px" alt=""></span><div><small><span>Dorfwunsch ${s.z.zier.da.length + 1} von ${ZIERDEN.length}</span><span>${Object.entries(zierLohn(s)).map(([w, m]) => `<span class="preis">${bild(w as Ware)}+${kurz(m)}</span>`).join(' ')}</span></small><p>${q.bitte}</p>${gib ? `<button class="knopf gruen" data-tu="dorfgabe" ${hat < n ? 'disabled' : ''}>Schenken <span class="preis">${bild(gib)}${kurz(n)}</span></button>` : `<div class="balken" title="${hat} von ${n}"><i style="width:${Math.round((hat / n) * 100)}%"></i></div>`}</div></div>`;
}
function rufTafel(s: Spiel): string { const r = ruf(s); return r && (!s.z.kampf?.tobt || r.id === 'angriff') ? `<div class="tafel lehre ruf"><div class="rede">${marthe()}<p>${r.text}</p></div><button class="knopf" data-ruf="${r.id}">Verstanden</button></div>` : ''; }
const wesenImg = (nr: number): string => `<img class="wesen" src="${url(wesenbild(nr, 0))}" alt="">`;
/** Naturwesen: erst lauert es, dann kämpft man, bis das Wesen oder die Burg fällt */
function wesenTafel(s: Spiel): string {
  const k = s.z.kampf; if (!k || k.aus) return ''; const g = GEGNER[k.nr]!, a = s.aussicht(), erste = !s.z.insel, list = k.list ? LISTEN[k.list] : null, fehl = k.list ? s.z.feld?.rabea?.plan?.fehl ?? 0 : 0, kopf = `<b>${g.name}${erste ? `<em>${k.nr + 1} von ${ERSTE}</em>` : ''}</b>`;
  if (!k.tobt) return `<div class="tafel droht wesenda">${wesenImg(k.nr)}<div>${kopf}<span>${list ? (fehl ? `<strong>${list.rat}</strong>` : `${list.kommt} ${list.sah}`) : g.eigenart + '.'}</span><span class="klein">${s.z.feld ? (s.z.feld.frei.length > 8 ? 'Vorher zeigt sich der Nebelkönig nicht.' : 'Vorher kannst du keine Festung belagern.') : erste ? 'Versperrt dir neues Land und das Grenzmal.' : 'Versperrt dir neues Land und das Wahrzeichen.'} ${erste ? (a < 0.85 ? 'Fällt die Burg, beginnst du von vorn, aber mit Grenzsteinen für Klingen, Bogenschützen und Mauern.' + (s.burgPreis() ? ' Auch eine größere Burg hilft. Stärke zählt hier nicht.' : '') : 'Fällt die Burg, ist die Insel verloren.') : `Fällt die Burg, kostet das ${Math.round(BEUTE * 100)} % deiner Vorräte.`}</span><span class="klein">Deine Aussichten: <strong class="${a >= 1 ? 'ja' : 'nein'}">${a < 0.45 ? 'kaum zu schaffen' : a < 0.85 ? 'sehr schwer' : a < 1.2 ? 'knapp' : 'gut'}</strong></span><div class="knopfe"><button class="knopf breit" data-tu="stellen" ${s.z.unheil || s.z.feld?.rabea?.zug ? 'disabled' : ''}>Stell dich!</button></div>${s.z.unheil ? '<span class="klein">Erst muss das Unheil vorbei sein.</span>' : ''}</div></div>`;
  const schild = s.schild(), ruft = [...new Set([...(schild ? g.angriffe.filter((q) => q.prallt) : []), ...k.dinge.map((d) => g.angriffe[d.a]!)].map((q) => q.ruf))], n = ruft.length;
  return `<div class="tafel tobt leiste"><div>${kopf}${balken(Math.max(0, k.leben) / s.wesenLeben(k.nr))}</div><div class="burgleben"><b>Deine Burg</b>${balken(k.burg / s.burgMax())}</div><button class="knopf${schild ? ' zwei' : ''}" data-tu="schlagen">${schild ? 'Schild oben!' : 'Schlagen!'}</button><span class="klein angriff${n ? ' an' : ''}">${n ? ruft.join('! ') + '!' : amFinger() ? 'Oder halte den Finger auf den Gegner' : 'Oder halte die Maus auf den Gegner'}</span></div>`;
}
export function verloren(s: Spiel, dann: () => void): void {
  const k = s.z.kampf!, g = GEGNER[k.nr]!, r = Math.ceil((100 * Math.max(0, k.leben)) / s.wesenLeben(k.nr)), fremd = !!s.z.insel, n = s.trost() + (fremd ? 0 : s.ertrag());
  dialog(`<div class="mitte">${wesenImg(k.nr)}</div><h1>${fremd ? 'Die Burg ist gefallen' : 'Die Insel ist verloren'}</h1><p>${g.id === 'woelfe' ? 'Die Frostwölfe haben die Burg überrannt.' : `${WER[g.id] ?? g.name} hat die Burg überrannt.`} ${r <= 20 ? `Nur ${r} % haben noch gefehlt!` : `Es fehlten noch ${r} %.`}</p>${k.list ? `<p><b>Was du daraus lernst:</b> ${k.prall ? `${kurz(Math.round(k.prall))} deiner Schläge sind vom Schild auf die Burg zurückgeprallt. ` : ''}${LISTEN[k.list].rat}</p>` : ''}<p>Alle konnten sich retten. ${fremd ? `${Math.round(BEUTE * 100)} % deiner Vorräte sind weg, aber deine Gebäude stehen noch, und dein Volk baut die Burg wieder auf.` : 'Du beginnst noch einmal von vorn, aber stärker:'} <b>+${kurz(n)} ${n === 1 ? 'Grenzstein' : 'Grenzsteine'}</b> für Klingen, Bogenschützen und Mauern, die für immer bleiben.</p><div class="mitte"><button class="knopf" data-w="ok">Zum Erinnerungsbaum</button></div>`, dann);
}
export function wegfrei(): void { dialog(`<div class="mitte">${wesenImg(3)}</div><h1>Der Weg ist frei!</h1><p>Der Alte Hain verneigt sich vor dir und tritt zur Seite. Auf dieser Insel hast du nun Ruhe. Auf jeder fremden Insel lebt aber ein eigenes Naturwesen, und keines greift so an wie das andere.</p><p>Der Hain lässt dir ein Andenken da. Du findest es unter „Schatz“.</p><p>Bau das Grenzmal fertig oder zieh weiter: Unter „Reich“ warten fremde Inseln.</p><div class="mitte"><button class="knopf" data-w="ok">Weiter</button></div>`, () => dialog(null)); }
export function freundin(): void { dialog(`<div class="mitte"><img class="wesen" src="${url(rabeakopf())}" alt=""></div><h1>Rabea bleibt</h1><p>„Drei Jahre lang habe ich Mauern bewacht“, sagt sie und legt das Schwert hin. „Kein einziges Mal hat jemand gefragt, was dahinter ist.“ Korbinian, ihr Rabe, sitzt schon auf deinem Zaun und frisst Brot.</p><p>Rabea kämpft ab jetzt für dich: <b>Belagerungen gehen anderthalbmal so schnell, und im Kampf gegen den Nebelkönig hilft sie dir genauso.</b> Ihre Schanzen sind abgebaut, und ihr Helm liegt in deiner Schatzkammer.</p><div class="mitte"><button class="knopf" data-w="ok">Willkommen, Rabea!</button></div>`, () => dialog(null)); }
/** Alle Gegner, die schon bezwungen sind. Die anderen bleiben Schatten */

function naturbuch(s: Spiel): string {
  const n = artenZahl(s); return `<h2 class="kopf">Naturbuch: ${n} von ${TIERE.length}</h2><p class="klein">Seltene Tiere kommen leise. Entdeckst du eins auf deinem Land, klick es an. Manche leben nur auf einer Insel, die anderen überall, wo es grün ist. Bleibt eine Fährte liegen, kommt das Tier dort wieder vorbei. Jede Art macht für immer alles ${Math.round(TIER_PLUS * 100)} % schneller.</p><div class="wesenbuch naturbuch">${TIERE.map((t) => { const da = s.z.natur[t.id]; return `<div class="${da ? '' : 'fremd'}" title="${da ? t.text : t.wo}"><img class="wesen" src="${url(tierbild(t.id, 0))}" alt=""><span>${da ? t.name : t.wo}</span></div>`; }).join('')}</div>`;
}
function wesenbuch(s: Spiel): string {
  const l = GEGNER.map((g, i) => ({ g, i })).filter(({ g }) => !/^rabea[12]$/.test(g.id)), n = l.filter(({ g }) => s.z.wesen.includes(g.id)).length;
  return `<h2 class="kopf">Wesenbuch: ${n} von ${l.length}</h2><p class="klein">Jeder bezwungene Gegner macht für immer alles ${Math.round(WESEN_PLUS * 100)} % schneller.</p><div class="wesenbuch">${l.map(({ g, i }) => { const da = s.z.wesen.includes(g.id); return `<div class="${da ? '' : 'fremd'}" title="${da ? g.eigenart : 'Noch nicht bezwungen'}">${wesenImg(i)}<span>${da ? g.name : '???'}</span></div>`; }).join('')}</div>`;
}
/** Wer am Tor steht und was er oder sie braucht */
function gastTafel(s: Spiel): string {
  const g = s.z.gast, q = g && gastVon(g.id); if (!g || !q) return ''; const b = q.bitte, p = s.gastPreis(), v = s.gastWeit();
  const unten = p ? `<div class="knopfe"><button class="knopf breit" data-tu="schenken" ${s.reicht(p) ? '' : 'disabled'}>Schenken <span class="preis">${bild((b as { w: Ware }).w)}${kurz(g.n)}</span></button></div>` : b.a === 'such' ? (s.z.zeit - g.ab > 25 ? `<p class="klein">Marthe meint, ${richtung(g.x, g.y)} funkelt etwas.</p>` : '') : `<div class="balken"><i style="width:${Math.round(v * 100)}%"></i></div>`;
  return `<div class="tafel gast"><small>Besuch am Tor: ${q.name}</small><div class="rede">${gastbild(q.id)}<p>„${q.text}“</p></div><b>${q.tun}</b>${unten}</div>`;
}
function gaestebuch(s: Spiel): string { const n = s.z.gaeste.length, wahl = gewaehlt('gaeste', s.z.gaeste), w = gastVon(wahl), l = s.z.gaeste.flatMap((id) => gastVon(id) ?? []); return `<h2 class="kopf">Gästebuch: ${n} von ${GAESTE.length}</h2><p class="klein">Wer Hilfe bekam, erzählt es weiter. Jeder Eintrag macht für immer alles ${Math.round(GAST_PLUS * 100)} % schneller. Zusammen: +${Math.round(n * GAST_PLUS * 100)} %.</p>` + (w ? koepfe('gaeste', l.map((q) => ({ id: q.id, bild: gastbild(q.id), name: q.name.split(',')[0]! })), wahl) + `<div class="karte klein-bild fertig">${gastbild(w.id)}<h3>${w.name}</h3><p>„${w.dank}“</p></div>` : ''); }
export function gesellenbrief(): void { dialog(`<h1>Der Gesellenbrief</h1><div class="brief">${marthe()}<p>„Der Grundstein liegt, und du brauchst mich nicht mehr bei jedem Schritt. Ab jetzt arbeiten deine Leute mit voller Kraft.“</p></div><p><b>So geht es weiter:</b> Baue das Grenzmal, Abschnitt für Abschnitt. Irgendwann geht es nur noch zäh voran. Das ist kein Fehler, sondern der Moment für einen <b>Neuanfang</b>: Du lässt die Insel zurück und bekommst dafür Grenzsteine. Damit kaufst du Vorteile, die für immer bleiben.</p><p>Jede neue Insel geht schneller als die letzte. Und hinter dem ersten Grenzmal wartet noch viel mehr: ein Hafen, zehn fremde Inseln, Unheil und ein König aus Nebel.</p><div class="mitte"><button class="knopf" data-w="ok">Danke, Marthe!</button></div>`, () => dialog(null)); }
/** Die besondere Insel steht unter dem Ziel */
function aufgabeTafel(s: Spiel): string {
  const a = AUFGABEN.find((q) => q.id === s.z.aufgabe); if (!a) return ''; const da = s.z.geschafft.includes(a.id);
  return `<div class="tafel aufgabe">${zielkopf('Besondere Insel', da ? 'Geschafft!' : `Grenzmal ${Math.min(s.z.mal, AUFGABE_MAL)} von ${AUFGABE_MAL}`)}<b>${a.name}</b><span class="klein">${da ? 'Für immer: ' + a.lohn : a.regel}</span></div>`;
}
let abzeichen = '';
export const zeigeAbzeichen = (id: string): void => { abzeichen = abzeichen === id ? '' : id; };
/** Oben, was am nächsten dran ist, darunter alle Abzeichen als Regal. Ein Klick darauf zeigt die Karte dazu */
function erfolge(s: Spiel): string {
  const n = s.z.erfolge.length, da = (id: string): boolean => s.z.erfolge.includes(id), weit = (e: Erfolg): number => Math.min(1, e.wert(s) / e.n);
  const karte = (e: Erfolg): string => `<div class="karte klein-bild${da(e.id) ? ' fertig' : ''}">${eigenbild('erfolg', e.id, () => bild(e.bild))}<h3>${e.name}</h3><p>${e.text}</p>${da(e.id) ? '<p>Geschafft</p>' : `<div class="balken"><i style="width:${Math.floor(weit(e) * 100)}%"></i></div>`}</div>`;
  const nah = ERFOLGE.filter((e) => !da(e.id)).map((e) => [e, weit(e)] as const).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([e]) => karte(e)).join(''), wahl = ERFOLGE.find((e) => e.id === abzeichen);
  const abz = (): string => `<h2 class="kopf">${n} von ${ERFOLGE.length} Erfolgen</h2><p class="klein">Jeder Erfolg macht für immer alles ${Math.round(ERFOLG_PLUS * 100)} % schneller. Zusammen: +${Math.round(n * ERFOLG_PLUS * 100)} %.</p>`
    + (nah ? '<h2 class="kopf">Fast geschafft</h2>' + nah : '') + `<h2 class="kopf">Alle Abzeichen</h2>${wahl ? '' : '<p class="klein">Klick ein Abzeichen an, um mehr zu erfahren.</p>'}<div class="abzeichen">${wahl ? karte(wahl) : ''}<div class="regal">${ERFOLGE.map((e) => `<button data-erfolg="${e.id}" class="${da(e.id) ? 'da' : ''}${abzeichen === e.id ? ' an' : ''}" aria-label="${e.name}" aria-pressed="${abzeichen === e.id}">${eigenbild('erfolg', e.id, () => bild(e.bild))}</button>`).join('')}</div></div>`, v = s.z.freunde, album = albumZahl(), wesen = GEGNER.filter((g) => !/^rabea[12]$/.test(g.id));
  return (buchOffen(s) ? buchkarte(s) : '') + halle([...(v.da.length || v.neu ? [{ id: 'freunde' as const, name: 'Gefährten', n: v.da.length, m: GEFAEHRTEN.length, ruft: freundZahl(s), seite: () => gefaehrten(s) }] : []), { id: 'erfolge', name: 'Erfolge', n, m: ERFOLGE.length, seite: abz },
    { id: 'wesen', name: 'Wesen', n: wesen.filter((g) => s.z.wesen.includes(g.id)).length, m: wesen.length, seite: () => wesenbuch(s) }, { id: 'natur', name: 'Tiere', n: artenZahl(s), m: TIERE.length, seite: () => naturbuch(s) }, { id: 'gaeste', name: 'Gäste', n: s.z.gaeste.length, m: GAESTE.length, seite: () => gaestebuch(s) },
    ...(s.z.ruinen.length ? [{ id: 'ruinen' as const, name: 'Ruinen', n: s.z.ruinen.length, m: RUINEN.length, seite: () => ruinenbuch(s) }] : []), ...(album ? [{ id: 'album' as const, name: 'Album', n: album, m: Infinity, seite: () => albumTafel(undefined, s) }] : [])]);
}
const tasten = (l: [string, string][]): string => `<dl class="tasten">${l.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`;
/** Nur, was zum Gerät passt: am Finger die Gesten, sonst Maus und Tasten */
const steuerung = (): string => amFinger() ? tasten([['Tippen', 'sammeln und auswählen'], ['Halten', 'weiter sammeln'], ['Wischen', 'Karte bewegen'], ['Zwei Finger', 'näher und weiter'], ['Karte antippen', 'zeigt die Beschreibung'], ['Fahne unten links', 'Preise für neues Land']])
  : tasten([['Klick, halten', 'Holz und Stein sammeln'], ['Ziehen, WASD', 'Karte bewegen'], ['Mausrad', 'näher und weiter'], ['Umschalt', 'beim Bauen gleich noch eins'], ['Pfeile, Eingabe', 'beim Bauen Platz wählen'], ['1–9', 'Gebäude aus der Liste'], ['U', 'gewähltes Haus aufwerten'], ['Leertaste', 'Segen'], ['G', 'Gabe deines Volkes'], ['N, Doppelklick', 'nächstes Haus dieser Art'], ['B', 'Baum des Wissens'], ['L', 'Preise für neues Land'], ['F', 'Dorf ansehen, ohne Menüs'], ['Tab', 'Menü ein- und ausklappen'], ['Umschalt+Tab', 'durch die Knöpfe gehen'], ['O', 'Optionen'], ['M', 'Ton aus und an'], ['Esc', 'abbrechen, dann Startmenü']]);
let ganzeChronik = false;
export const klappeChronik = (): void => { ganzeChronik = !ganzeChronik; };
/** Was zuletzt geschah, zum Nachlesen. Erst die letzten sechs, auf Wunsch alles */
function chronik(s: Spiel): string {
  const l = s.z.chronik, jetzt = s.z.dauer + s.z.zeit; if (!l.length) return '<p class="klein">Hier kannst du später nachlesen, was geschehen ist.</p>';
  return `<dl class="tasten chronik">${l.slice(0, ganzeChronik ? l.length : 6).map(([t, text]) => `<dt>${dauer(Math.max(0, jetzt - t))}</dt><dd>${text.replace(/[&<>]/g, (c) => `&#${c.charCodeAt(0)};`)}</dd>`).join('')}</dl>${l.length > 6 ? `<div class="knopfe" style="margin-bottom:12px"><button class="knopf zwei breit" data-tu="chronik">${ganzeChronik ? 'Weniger zeigen' : 'Alles zeigen'}</button></div>` : ''}`;
}
function menue(s: Spiel): string {
  const z = s.z; return `<div class="knopfe" style="margin-bottom:12px"><button class="knopf breit" data-tu="optionen">Optionen</button><button class="knopf zwei breit" data-tu="titel">Zum Startmenü</button></div><div class="knopfe" style="margin-bottom:12px"><button class="knopf zwei breit" data-tu="ansicht">Dorf in Ruhe ansehen</button></div><h2 class="kopf">Chronik</h2>${chronik(s)}<h2 class="kopf">Steuerung</h2>${steuerung()}`
    + `<h2 class="kopf">Dein Volk</h2><p class="klein">${STAEMME[z.stamm]!.name}: ${STAEMME[z.stamm]!.text}${z.pruef ? z.pruef.tisch ? '<br>Du bist mit vier Kärtchen unterwegs. Deine Reise wartet daheim auf dich.' : '<br>Du bist in einer Prüfung. Deine Reise wartet daheim auf dich.' : `<br>Insel Nummer ${z.lauf}, seit ${dauer(z.zeit)}<br>Ruhm ${kurz(z.ruhm)}, alles arbeitet ${kurz(s.global() / 0.35)}-fach<br>Vollendete Grenzmale: ${z.siege}`}</p>`
    + `<h2 class="kopf">Spielstand</h2><p class="klein">Das Spiel speichert von allein in diesem Browser. Zum Mitnehmen kannst du den Stand als Text sichern.</p><div class="knopfe"><button class="knopf breit" data-tu="sichern">Text zeigen</button><button class="knopf zwei breit" data-tu="laden">Text laden</button></div><textarea id="text" aria-label="Spielstand als Text" spellcheck="false"></textarea><div class="knopfe"><button class="knopf weg breit" data-tu="loeschen">Ganz von vorn</button></div>`;
}
function haustafel(s: Spiel, h: Haus): string {
  if (h.typ === 'herberge') return herbergentafel(s);
  const d = DEF[h.typ], k = s.kraft(h), a = s.last.get(h.id) ?? 1, m = MARKEN.find((q) => q > h.st), vor = [...MARKEN].reverse().find((q) => q <= h.st) ?? 0, drin = s.stufenDrin(h), stufe = (n: number, text: string): string => `<button class="knopf breit" data-auf="${n}" ${h.st + n <= s.hoechstStufe(h) && s.reicht(s.stufenPreis(h, n)) ? '' : 'disabled'}>${text}</button>`;
  const ein = d.rein ? Object.entries(d.rein).map(([w, n]) => `${bild(w as Ware)}${kurz(n * k / s.spart(h) * a * s.bedarf())}/s`).join(' ') : '', aus = d.raus ? Object.entries(d.raus).map(([w, n]) => `${bild(w as Ware)}${kurz(n * k * a)}/s`).join(' ') : '';
  const fehlt = d.rein && a < 0.95 ? (Object.keys(d.rein) as Ware[]).reduce((x, y) => (s.z.w[x] / d.rein![x]! < s.z.w[y] / d.rein![y]! ? x : y)) : null;
  return `<div class="tafel"><h2><span>${d.name}</span>${h.typ === 'steinkreis' ? '' : `<small>Stufe ${h.st}</small>`}<button class="zu-x" data-tu="zu" aria-label="Schließen">×</button></h2><dl>${aus ? `<dt>Bringt</dt><dd>${aus}</dd>` : ''}${ein ? `<dt>Braucht</dt><dd>${ein}</dd>` : ''}${fehlt ? `<dt>Arbeit</dt><dd style="color:var(--rot)">nur ${Math.round(a * 100)} %, zu wenig ${WNAME[fehlt]}</dd>` : ''}${d.lage ? `<dt>Platz</dt><dd>${Math.round(s.lage(h.typ, h.x, h.y) / ortsKraft(s, h.typ, h.x, h.y) * 100)} % durch ${LAGETEXT[d.lage]}</dd>` : ''}${ortsname(s, h.typ, h.x, h.y) ? `<dt>${ortsname(s, h.typ, h.x, h.y)}</dt><dd>${String(ortsKraft(s, h.typ, h.x, h.y)).replace('.', ',')}-mal so viel</dd>` : ''}${d.raus && s.traegerBei(h.x, h.y) ? `<dt>Träger</dt><dd>+${Math.round(s.traegerBei(h.x, h.y) * 100)} %</dd>` : ''}${h.typ === 'haus' ? `<dt>Leute</dt><dd>${Math.floor((3 + h.st) * s.meisterKraft('haus'))}</dd>` : ''}${h.typ === 'traeger' ? `<dt>Hilft</dt><dd>+${Math.round((25 + h.st) * s.meisterKraft('traeger'))} % im Umkreis</dd>` : ''}${h.typ === 'badehaus' ? `<dt>Hilft</dt><dd>alle Arbeit +${Math.round(h.st * s.meisterKraft('badehaus'))} %</dd>` : ''}${h.typ === 'leuchtturm' ? `<dt>Hilft</dt><dd>Fischer und Märkte +${Math.round((volkskraft(s, 'markt') - 1) * 100)} %</dd><dt>Schiffe</dt><dd>${Math.round((1 - lotsenlicht(s)) * 100)} % kürzere Fahrt</dd>` : ''}${h.typ === 'runenschmiede' ? `<dt>Hilft</dt><dd>alle Minen +${Math.round((volkskraft(s, 'erzmine') - 1) * 100)} %</dd>` : ''}${d.wie ? `<dt>Wissen</dt><dd>lernt mit: ${DEF[d.wie].name}</dd>` : ''}${h.typ === 'taucher' ? `<dt>Findet</dt><dd>${perle()}${s.perlenJeMinute(h).toFixed(1).replace('.', ',')} je Minute</dd>` : ''}${h.typ !== 'steinkreis' && s.meister(h.typ) ? `<dt>Meister</dt><dd>Rang ${s.meister(h.typ)}: ${meisterText(s, h.typ)}</dd>` : ''}</dl>`
    + (h.typ === 'steinkreis' ? '' : `${m && d.raus ? `<div class="klein" style="margin:0 0 3px">Verdoppelt sich auf Stufe ${m}${WUCHS[wuchs(h.st)] ? `, wächst auf Stufe ${WUCHS[wuchs(h.st)]}` : ''}</div><div class="balken"><i style="width:${Math.round(((h.st - vor) / (m - vor)) * 100)}%"></i></div>` : ''}<div class="knopfe">${stufe(1, '+1')}${stufe(10, '+10')}${stufe(Math.max(1, drin), `Alles (+${Math.max(1, drin)})`)}</div>${h.st >= s.hoechstStufe(h) ? `<span class="klein">${s.burgBremst(h) ? `Höher geht es erst, wenn du die Burg ausbaust` : `Der Boden trägt nicht mehr als Stufe ${s.hoechstStufe(h)}`}</span>` : ''}<div class="naechste"><span class="klein">Nächste Stufe:</span> ${preis(s, s.stufenPreis(h))}</div>`)
    + helferzeile(s, h) + `<div class="knopfe"><button class="knopf weg" data-tu="weg">Abreißen</button>${komfortDa(s) && s.zahl(h.typ) > 1 ? `<button class="knopf zwei breit" data-tu="naechstes">Nächstes Haus: ${stelleVon(s, h)} von ${s.zahl(h.typ)}</button>` : ''}</div></div>`;
}

/** Meldungen: klein, höchstens zwei auf einmal. Gleiche zählen hoch, der Rest wartet, bis Platz ist */
interface Meldung { text: string; nein: boolean; mal: number; bis: number; e: HTMLElement | null }
let post: Meldung[] = [], postUhr = 0;
export const stille = (): void => { post = []; clearTimeout(postUhr); $('meldungen').innerHTML = ''; };
let merker: (text: string) => void = () => {};
/** Wohin gute Nachrichten zum Nachlesen gehen */
export const setzeMerker = (f: (text: string) => void): void => { merker = f; };
export function melde(text: string, nein = false): void {
  if (!nein) merker(text); text = sage(text); const da = post.find((q) => q.text === text), dauer = (nein ? 1300 : 2600) + text.length * (nein ? 25 : 32);
  if (da) { da.mal++; if (da.e) { da.bis = performance.now() + dauer; da.e.querySelector('i')!.textContent = '×' + da.mal; stemple(da.e.querySelector('i')); } } else { const m = { text, nein, mal: 1, bis: 0, e: null }; if (nein) { for (const q of post) if (q.nein && q.e) q.bis = 0; const voll = post.filter((q) => q.e && !q.nein); if (voll.length > 1) { voll[0]!.e!.remove(); voll[0]!.e = null; } const i = post.findIndex((q) => !q.e); post.splice(i < 0 ? post.length : i, 0, m); } else post.push(m); } // eine Absage gilt der letzten Handlung und wartet nicht
  stelleZu();
}
function stelleZu(): void {
  clearTimeout(postUhr); const jetzt = performance.now(); post = post.filter((q) => { if (q.e && q.bis <= jetzt) { q.e.remove(); return false; } return true; }); let n = post.filter((q) => q.e).length; const wartet = post.length - n;
  for (const q of post) { if (q.e || n > 1) continue; const d = document.createElement('div'); if (q.nein) d.className = 'nein'; d.append(q.text, document.createElement('i')); if (q.mal > 1) d.lastElementChild!.textContent = '×' + q.mal; q.e = d; q.bis = jetzt + ((q.nein ? 1300 : 2600) + q.text.length * (q.nein ? 25 : 32)) * (wartet > 3 ? 0.65 : 1); $('meldungen').append(d); n++; }
  const naechste = Math.min(...post.filter((q) => q.e).map((q) => q.bis)); if (naechste < Infinity) postUhr = window.setTimeout(stelleZu, Math.max(30, naechste - jetzt));
}

let aufWahl = 0, inselWahl = '';
/** Wo der Fokus stand, bevor ein Dialog aufging */
let vorDialog: HTMLElement | null = null;
/** Hinter einem Dialog ist nichts anzusteuern. Danach steht der Fokus wieder, wo er war */
function verriegle(zu: boolean): void {
  const d = $('dialog'), war = d.className === 'auf'; if (zu && !war) vorDialog = document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : null;
  for (const e of document.body.children) if (e !== d && !/^(SCRIPT|STYLE)$/.test(e.tagName)) (e as HTMLElement).inert = zu; if (!zu && war) { if (vorDialog?.isConnected) vorDialog.focus({ preventScroll: true }); vorDialog = null; }
}
export function dialog(html: string | null, klick: (was: string) => void = () => {}): void { verriegle(!!html); const d = $('dialog'), titel = (): string => d.querySelector('h1, h2')?.textContent ?? '', vorher = titel(), stelle = d.querySelector('.tafel')?.scrollTop ?? 0; d.className = html ? 'auf' : ''; d.innerHTML = html ? `<div class="tafel" role="dialog" aria-modal="true">${html}</div>` : ''; uebersetze(d); d.onclick = (e) => { const b = (e.target as Element).closest<HTMLElement>('[data-w]'); if (b) klick(b.dataset.w!); }; d.querySelector<HTMLElement>('.knopf')?.focus({ preventScroll: true }); if (html && titel() === vorher) d.querySelector('.tafel')!.scrollTop = stelle; }
/** Ruhige Ansicht: nur das Dorf, ein Sucher und zwei Knöpfe. zustand: '' zu, 'da' offen, 'klebt' gerade aufgenommen */
export function sucher(zustand: '' | 'da' | 'klebt', foto: boolean): void { document.body.classList.toggle('ansicht', !!zustand); setze('sucher', zustand ? `<div class="rahmen">${zustand === 'klebt' ? '<i></i>' : ''}</div><nav>${foto ? `<button class="knopf" data-tu="foto">${zustand === 'klebt' ? 'Klebt im Album' : 'Als Ansichtskarte behalten'}</button>` : ''}<button class="knopf zwei" data-tu="ansicht">Zurück</button></nav>` : ''); }
export const offenerDialog = (): boolean => $('dialog').className === 'auf' || baumOffen();
/** Knoten und Karte am offenen Baum */
export function maleBaumtafel(s: Spiel): void { if (ort.art) setze('baumtafel', baumtext(s, ort.art, ort.zeigt, ort.art === 'erbe' && !s.z.rast)); }
const staemme = (): string => `<div class="staemme">${STAEMME.map((v, i) => `<button data-w="stamm${i}" class="${aufWahl === i ? 'an' : ''}"><img src="${url(burgbild(v.farbe, false, 0, 4))}" alt=""><b>${v.name}</b>${v.text}<br><em>${DEF[eigenbau(i)].name}</em></button>`).join('')}</div>`;
export function willkommen(start: number, fertig: (stamm: number, lehre: boolean) => void, zurueck: () => void): void {
  aufWahl = start; let lehre = true; const zeig = (): void => dialog(`<h2 class="mittig">Ein neuer Anfang</h2><p style="text-align:center">Eine leere Insel, ein Beil und ein paar Bäume. Welches Volk führst du?</p>${staemme()}<div class="einfuehrung"><button data-w="mit" class="${lehre ? 'an' : ''}">${marthe()}<span><b>Mit Einführung</b>Marthe erklärt die erste Insel Schritt für Schritt</span></button><button data-w="ohne" class="${lehre ? '' : 'an'}"><span><b>Ohne Einführung</b>Du kennst dich aus und findest alles selbst</span></button></div><div class="mitte"><button class="knopf" data-w="los">Los geht’s</button><button class="knopf zwei" data-w="nein">Zurück</button></div>`, (w) => { if (w === 'los') { dialog(null); fertig(aufWahl, lehre); return; } if (w === 'nein') { dialog(null); zurueck(); return; } if (w === 'mit' || w === 'ohne') lehre = w === 'mit'; else aufWahl = +w.slice(5); zeig(); }); zeig();
}
export function titel(seite: Seite | null, staende: (Eintrag | null)[] = [], letzter = 1): void { document.body.classList.toggle('titel', !!seite); const h = seite ? titelText(seite, staende, letzter, steuerung()) : ''; setze('titel', h); }
/** Aufbruch: mit welchem Volk, auf welche Insel? wohin: vorgewählte fremde Insel */
export function neuanfang(s: Spiel, fertig: (stamm: number, aufgabe: string, insel: string) => void, wohin = '', pruefungen: () => void = () => {}): void {
  const e = s.ertrag(), fern = neueInseln(s).filter((q) => s.reichOffen() && q.id !== s.z.insel), vor = inselVon(wohin); if (vor && !fern.includes(vor)) fern.unshift(vor); aufWahl = s.z.stamm; inselWahl = wohin ? '+' + wohin : fern[0] ? '+' + fern[0].id : '';
  const hier = s.insel(), halb = hier && !s.z.feld && !s.angeschlossen(hier.id) ? `</p><p class="rot">${hier.zeichen}: ${s.z.mal} von ${hier.stufen} Abschnitten. Gehst du jetzt, kommt die Insel ${hier.name} nicht ins Reich und beginnt beim nächsten Besuch von vorn.</p><p>` : '', reich = fern.some((q) => q.id !== 'fest');
  const knopf = (w: string, inhalt: string, art = ''): string => `<button data-w="insel${w}" class="${art}${inselWahl === w ? ' an' : ''}">${inhalt}</button>`;
  const zeig = (): void => dialog(`<h2>${inselWahl === '+fest' ? 'Auf zum Festland' : 'Auf zu einer neuen Insel'}</h2><p>${e ? `Du bekommst <b>${kurz(e)} Grenzsteine</b>. ` : ''}Erinnerungsbaum, Hafen, Kontor und Reich behältst du. Gebäude, Waren, Land und Wissen bleiben hier.${s.z.feld && s.z.mal < s.malStufen() ? ' <b>Auch die eroberten Festungen und die bezahlte Rüstung gehen verloren.</b>' : halb} Mit welchem Volk ziehst du los?</p>${staemme()}<p>Und wohin?${reich ? ' Steht dort das Wahrzeichen, gehört die Insel für immer zu deinem Reich.' : ''}</p><div class="inseln">${fern.map((q) => knopf('+' + q.id, `<img src="${url(q.id === 'fest' ? festlandbild(s) : inselbild(q.id, 'offen'))}" alt=""><b>${q.name}</b>${q.regel}<i>Bringt: ${q.gabe}</i>`, 'fern')).join('')}${e ? (reich ? '</div><p>Oder auf eine Insel außerhalb des Reichs.</p><div class="inseln">' : '') + knopf('', `<img src="${url(inselbild('heim', 'da'))}" alt="">` + (s.wegFrei() ? '<b>Ruhige Insel</b>Alles wie gewohnt' : '<b>Noch einmal von vorn</b>Weiter hinaus geht es erst, wenn der Alte Hain bezwungen ist')) + AUFGABEN.filter((a) => s.wegFrei() && !s.z.geschafft.includes(a.id)).map((a) => knopf(a.id, `<span class="ding">${a.bild === 'flocke' ? sinnbild(a.bild) : bild(a.bild)}</span><b>${a.name}</b>${a.regel}<i>Lohn: ${a.lohn}</i>`)).join('') : ''}</div><div class="mitte"><button class="knopf" data-w="los">Aufbrechen</button><button class="knopf zwei" data-w="nein">Noch bleiben</button>${pruefungenOffen(s) ? '<button class="knopf zwei" data-w="pruef">Lieber eine Prüfung</button>' : ''}</div>`, (w) => { if (w === 'pruef') { dialog(null); pruefungen(); return; } const alt = document.querySelector('#dialog .tafel')!.scrollTop; if (w === 'los') { const f = inselWahl[0] === '+'; dialog(null); fertig(aufWahl, f ? '' : inselWahl, f ? inselWahl.slice(1) : ''); return; } if (w === 'nein') { dialog(null); return; } if (w.startsWith('insel')) inselWahl = w.slice(5); else aufWahl = +w.slice(5); zeig(); document.querySelector('#dialog .tafel')!.scrollTop = alt; }); zeig();
}
export function ankunft(s: Spiel): void { dialog(ankunftText(s, s.insel()!), () => dialog(null)); }
export function angeschlossen(s: Spiel): void { dialog(endeText(s, s.insel()!), () => dialog(null)); }
export function erobert(s: Spiel, p: number): void { dialog(erobertText(s, p), () => dialog(null)); }
export function finale(s: Spiel): void { dialog(finaleText(s), () => dialog(null)); }
export function zurueck(s: Spiel, r: Bericht, danach: () => void = () => dialog(null)): void { dialog(berichtText(s, r), danach); }
export function gewonnen(s: Spiel): void { dialog(`<h1>Es steht!</h1><p>${s.z.insel ? s.insel()!.zeichen : 'Das Grenzmal'} ist vollendet und weithin zu sehen. Du kannst hier weiterbauen, so lange du magst. Ein Neuanfang brächte jetzt <b>${kurz(s.ertrag())} Grenzsteine</b>.</p>${s.z.siege === 1 ? '<p><b>Dein Hafen ist offen!</b> Schick Schiffe aufs Meer: Sie bringen Perlen und Fundstücke heim, und der Hafen bleibt dir auf jeder Insel. Oben auf dem Grenzmal kannst du außerdem ein Leuchtfeuer entzünden.</p><p><b>Und eine Seekarte ist aufgetaucht!</b> Unter „Reich“ findest du zehn fremde Inseln. Jede hat ihre eigene Landschaft und bringt dir neue Gebäude, für immer.</p>' : ''}<div class="mitte"><button class="knopf" data-w="ok">Weiter</button></div>`, () => dialog(null)); }
export function frage(text: string, ja: string, dann: () => void): void { dialog(`<h2>${text}</h2><div class="mitte" style="margin-top:14px"><button class="knopf weg" data-w="ja">${ja}</button><button class="knopf zwei" data-w="nein">Abbrechen</button></div>`, (w) => { dialog(null); if (w === 'ja') dann(); }); }
