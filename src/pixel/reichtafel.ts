// Seekarte, Kontor, Begebenheiten und die Texte bei Ankunft, Anschluss und Finale
import { festBanner, festTafel, feldzug, landungText } from './festtafel.ts';
import { FESTLAND, WELT_MAL } from './festland.ts';
import { STAEMME } from './daten.ts';
import { ERFOLGE } from './erfolge.ts';
import { inselbild, wahrzeichen } from './fernbilder.ts';
import { FALL_DAUER, INSELN, KONTOR, KRONE_MAL, REICH_PLUS, STERN_PLUS, inselVon } from './reich.ts';
import type { Insel, Wahl } from './reich.ts';
import { damals } from './album.ts';
import { kurz } from './regeln.ts';
import type { Spiel } from './regeln.ts';
import { bauwerk, balken, bild, dauer, perle, preis, siegel, stern, uhr, zielkopf } from './teile.ts';
import { kundenbild, sinnbild } from './szenen.ts';
import { url } from './bilder.ts';
import { GEGNER, wesenVon } from './gegner.ts';

const HEIM = { x: 50, y: 89 }, pz = (n: number): string => Math.round(n * 100) + ' %', liste = (l: string[]): string => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' und ' + l[l.length - 1];
const sterne = (s: Spiel, q: Insel): number => q.wuensche.filter((_, i) => s.z.sterne.includes(q.id + ':' + i)).length;
let gewaehlt = '';
export const waehleInsel = (id: string): void => { gewaehlt = id; };
/** Ohne eigene Wahl zeigt die Karte die Insel, auf der man steht, sonst die nächste neue */
const dieInsel = (s: Spiel): Insel => inselVon(gewaehlt) ?? s.insel() ?? INSELN.find((q) => !s.angeschlossen(q.id) && s.erreichbar(q)) ?? INSELN[INSELN.length - 1]!, STERNE = (INSELN.length + 1) * 3;
export const neueInseln = (s: Spiel): Insel[] => [...INSELN, FESTLAND].filter((q) => !s.angeschlossen(q.id) && s.erreichbar(q));

/** dazu: Kartentisch und Prüfungen. Solange der Feldzug läuft, steht er darüber */
export function reich(s: Spiel, dazu = ''): string {
  const z = s.z, w0 = dieInsel(s), w = w0.id === 'fest' ? INSELN[INSELN.length - 1]! : w0, da = z.reich.length, inseln = INSELN.filter((q) => s.angeschlossen(q.id)).length; let linien = '';
  for (const q of INSELN) if (q.id !== 'herz' || s.erreichbar(q)) for (const v of q.id === 'herz' ? ['ring', 'nord', 'moor', 'duenen'] : q.nach.length ? q.nach : ['']) { const a = inselVon(v) ?? HEIM; linien += `<line x1="${a.x}" y1="${a.y}" x2="${q.x}" y2="${q.y}" class="${s.erreichbar(q) ? 'frei' : ''}"/>`; }
  const zug = z.feld ? feldzug(s) : ''; let h = `${z.feld && z.mal < s.malStufen() ? zug + dazu : dazu + zug}${festBanner(s)}<h2 class="kopf">Dein Reich: ${inseln} von ${INSELN.length} Inseln</h2><div class="seekarte"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${linien}</svg><span class="ort" style="left:${HEIM.x}%;top:${HEIM.y}%"><img src="${url(inselbild('heim', 'da'))}" alt="">Heimat</span>`
    + INSELN.map((q) => { const offen = s.erreichbar(q), dort = z.insel === q.id; return `<button class="ort${offen ? '' : ' wolke'}${w.id === q.id ? ' an' : ''}${dort ? ' hier' : ''}" data-insel="${q.id}" style="left:clamp(38px,${q.x}%,calc(100% - 38px));top:${q.y}%"><img src="${url(inselbild(q.id, s.angeschlossen(q.id) ? 'da' : offen ? 'offen' : 'zu'))}" alt="">${offen ? q.name : '???'}</button>`; }).join('') + '</div>';
  h += karte(s, w);
  const k = (s.z.krone ? KRONE_MAL : 1) * WELT_MAL ** z.weltreich; h += `<p class="klein">Jede Insel im Reich: alles ${pz(REICH_PLUS)} schneller. Jeder erfüllte Wunsch: ein Stern, alles ${pz(STERN_PLUS)} schneller. Bisher ${z.sterne.length} von ${STERNE} Sternen.${da || z.sterne.length ? ` Zusammen arbeitet alles <b>${kurz((1 + REICH_PLUS) ** da * (1 + STERN_PLUS * z.sterne.length) * k)}-mal</b> so schnell.` : ''}</p>`;
  return h;
}
function karte(s: Spiel, q: Insel): string {
  const z = s.z, dort = z.insel === q.id, da = s.angeschlossen(q.id);
  if (!s.erreichbar(q)) { const fehlt = q.nach.filter((id) => !s.angeschlossen(id)); return `<div class="karte schmal zu"><h3>Unbekannte Insel</h3><p>${q.id === 'herz' ? `Diese Stelle ist auf allen Karten verschmiert. Es fehlen noch ${fehlt.length} Inseln in deinem Reich.` : `Den Weg kennt man auf: ${liste(fehlt.map((id) => (s.erreichbar(inselVon(id)!) ? inselVon(id)!.name : 'einer anderen unbekannten Insel')))}`}</p></div>`; }
  return `<div class="karte schmal${da ? ' fertig' : ''}"><h3>${q.name}<span>${dort ? 'Hier bist du' : da ? 'Im Reich' : 'Neu'}</span></h3>${damals(q.id)}<p>${q.regel}.</p><p><b>${da ? 'Brachte' : 'Bringt'}:</b> ${q.gabe}${da ? '' : `, ${q.steine} Grenzsteine`}</p><p><b>Aufgabe:</b> ${q.zeichen}${da ? '' : '. Damit kommt die Insel in dein Reich.'}</p>${wesenVon(q.id).map((i) => `<p><b>Naturwesen:</b> ${z.wesen.includes(GEGNER[i]!.id) ? GEGNER[i]!.name + ', bezwungen' : dort && z.kampf ? GEGNER[i]!.name + ', lauert' : 'noch unbekannt'}</p>`).join('')}`
    + `<ul class="wuensche">${q.wuensche.map((w, i) => `<li>${stern(z.sterne.includes(q.id + ':' + i))}<span>${w.text}</span></li>`).join('')}</ul>${dort ? '' : `<div class="knopfe"><button class="knopf ${da ? 'zwei ' : ''}breit" data-tu="fahr" data-ziel="${q.id}">${da ? 'Noch einmal besuchen' : 'Dorthin aufbrechen'}</button></div>`}</div>`;
}
/** Auf einer fremden Insel ersetzt diese Tafel das nächste Ziel */
export function inselTafel(s: Spiel): string {
  if (s.z.feld) return festTafel(s);
  const q = s.insel()!, z = s.z; return `<div class="tafel aufgabe">${zielkopf(s.angeschlossen(q.id) ? 'Insel im Reich' : 'Fremde Insel', `${q.zeichen.replace(/^Der (\S+e) /, 'Der $1r ').replace(/^(Der|Die|Das) (.)/, (_, a, b: string) => b.toUpperCase())}: ${Math.min(z.mal, q.stufen)} von ${q.stufen}`)}<b>${q.name}</b><span class="klein">${q.regel}</span><ul class="wuensche">${q.wuensche.map((w, i) => { const da = s.wunschDa(i); return `<li>${stern(da)}<span>${w.text}${da ? '' : balken(s.erfuellt(w.wenn))}</span></li>`; }).join('')}</ul>${festlandWinkt(s) ? '<span class="klein">Das Festland ist in Sicht. Unter „Reich“ legst du ab.</span>' : ''}</div>`;
}
/** Die Krone der See steht, und das Festland wartet noch */
const festlandWinkt = (s: Spiel): boolean => s.z.insel === 'herz' && s.erreichbar(FESTLAND) && !s.angeschlossen('fest');
export function zeichenTafel(s: Spiel): string {
  if (s.z.feld && s.z.mal < s.malStufen()) return `<h2 class="kopf">${FESTLAND.zeichen}</h2><div class="mal">${bauwerk(...[s.z.mal, 9].map((n) => url(wahrzeichen('fest', n, 9, STAEMME[s.z.stamm]!.farbe))) as [string, string])}<p class="klein">${s.z.mal} von 9 Abschnitten. Er wächst mit jeder eroberten Festung, das letzte Stück fehlt bis zum Sieg über den Nebelkönig. Jeder Abschnitt macht alle Arbeit anderthalbmal so schnell.</p></div>`;
  const q = s.insel()!, z = s.z, m = s.malPreis(), neu = !s.angeschlossen(q.id);
  return `<h2 class="kopf">${q.zeichen}</h2><div class="mal">${bauwerk(...[z.mal, q.stufen].map((n) => url(wahrzeichen(q.id, n, q.stufen, STAEMME[z.stamm]!.farbe))) as [string, string])}<p class="klein">${m ? `Abschnitt ${z.mal + 1} von ${q.stufen}. Jeder macht alle Arbeit anderthalbmal so schnell. ${neu ? `Steht alles, gehört die Insel ${q.name} zu deinem Reich. Lohn: ${q.gabe}, ${q.steine} Grenzsteine und alles ${pz(REICH_PLUS)} schneller, für immer.` : 'Steht alles, bringt der Aufbruch doppelt so viele Grenzsteine.'}` : (festlandWinkt(s) ? 'Es steht! Unter „Reich“ kannst du zum Festland aufbrechen.' : 'Es steht! Du kannst zur nächsten Insel aufbrechen oder noch Wünsche erfüllen.') + ` Das Leuchtfeuer macht jede Stufe alle Arbeit schneller${z.feuer ? `, jetzt Stufe ${z.feuer}` : ''}.`}</p></div>`;
}

// ---------- Kontor ----------
export function kontor(s: Spiel): string {
  const z = s.z, w = z.auftragAb - z.zeit; let h = `<h2 class="kopf">Aufträge</h2>${z.zaehl.auftrag ? '' : '<p class="klein">Liefere, was gefragt ist. Dafür bekommst du Waren und Siegel.</p>'}`;
  h += z.auftraege.map((a, i) => `<div class="karte auftrag">${kundenbild(a.wer)}<h3>${a.wer}<span>${siegel()}+${a.siegel}</span></h3>${a.grund ? `<p class="klein grund">${a.grund.replace(/[&<>]/g, '')}</p>` : ''}<div><small>möchte</small>${preis(s, a.will)}</div><div><small>gibt</small>${Object.entries(a.lohn).map(([q, n]) => `<span class="preis">${bild(q as never)}+${kurz(n)}</span>`).join('')}</div><div class="knopfe"><button class="knopf breit" data-liefer="${i}" ${s.reicht(a.will) ? '' : 'disabled'}>Liefern</button><button class="knopf zwei" data-ablehnen="${i}" title="Dann kommt bald ein anderer">Ablehnen</button></div></div>`).join('');
  if (z.auftraege.length < s.auftragZahl()) h += `<p class="klein">${s.zahl('markt') ? `Nächster Auftrag ${w > 1 ? 'in ' + uhr(w) : 'gleich'}` : 'Aufträge kommen, sobald ein Markt steht.'}</p>`;
  return h + `<h2 class="kopf">Siegel ausgeben (${kurz(z.siegel)})</h2>` + KONTOR.map((k) => { const n = s.kontor(k.id), p = s.kontorPreis(k.id), voll = n >= k.max; return `<div class="karte klein-bild${voll ? ' fertig' : ' kauf'}">${sinnbild(k.id)}<h3>${k.name}<span>${n ? (k.max === 1 ? 'da' : 'Stufe ' + n) : ''}</span></h3><p>${k.text}</p>${voll ? (k.id === 'schreiber' ? `<div class="knopfe"><button class="knopf zwei breit" data-tu="schreiber">Schreiber ist ${z.schreiber ? 'an' : 'aus'}</button></div>` : '') : `<div class="knopfe"><button class="knopf breit" data-kontor="${k.id}" ${z.siegel >= p ? '' : 'disabled'}><i class="wort">Kaufen</i> <span class="preis">${siegel()}${p}</span></button></div>`}</div>`; }).join('');
}
export const kontorZahl = (s: Spiel): number => s.z.auftraege.filter((a) => s.reicht(a.will)).length + KONTOR.filter((k) => s.kontor(k.id) < k.max && s.z.siegel >= s.kontorPreis(k.id)).length;

// ---------- Begebenheiten ----------
export function fallTafel(s: Spiel): string {
  const f = s.fall(); if (!f) return ''; const knopf = (w: Wahl, b: number): string => { const p = s.fallPreis(w); return `<button class="knopf ${b ? 'zwei ' : ''}breit" data-fall="${b}" ${p && !s.reicht(p) ? 'disabled' : ''}>${w.knopf}${p ? preis(s, p) : ''}${w.glueck !== undefined ? '<em>gewagt</em>' : ''}</button>`; };
  return `<div class="tafel"><b>${f.text}</b><div class="knopfe">${knopf(f.a, 0)}${knopf(f.b, 1)}</div>${balken((s.z.fall!.bis - s.z.zeit) / FALL_DAUER)}</div>`;
}

// ---------- Dialoge ----------
const kopf = (q: Insel, art: 'offen' | 'da'): string => `<img class="gross" src="${url(inselbild(q.id, art))}" alt="">`;
export function ankunftText(s: Spiel, q: Insel): string {
  if (s.z.feld) return landungText(s);
  return `${kopf(q, 'offen')}<h2 class="mittig">${q.name}</h2><p>${q.ankunft}</p><p><b>Hier gilt:</b> ${q.regel}.</p><p><b>Deine Aufgabe:</b> ${q.zeichen}. Unter „Grenze“ baust du daran. Links oben stehen drei Wünsche, jeder bringt einen Stern für immer.</p><div class="mitte"><button class="knopf" data-w="ok">An Land gehen</button></div>`;
}
export function endeText(s: Spiel, q: Insel): string {
  const frei = INSELN.filter((o) => o.nach.includes(q.id) && s.erreichbar(o)), n = sterne(s, q);
  return `${kopf(q, 'da')}<h2 class="mittig">${q.zeichen} steht!</h2><p>${q.ende}</p><p><b>Für immer:</b> ${q.gabe}, alles ${pz(REICH_PLUS)} schneller und ${q.steine} Grenzsteine.${frei.length ? ` <b>Neuer Kurs:</b> ${liste(frei.map((o) => o.name))}.` : ''}</p><p>${n === 3 ? 'Alle drei Sterne hast du auch schon.' : `Dir ${n === 2 ? 'fehlt noch ein Stern' : `fehlen noch ${3 - n} Sterne`} auf dieser Insel.`} Unter „Reich“ geht es weiter, sobald du magst.</p><div class="mitte"><button class="knopf" data-w="ok">Weiter</button></div>`;
}
export function finaleText(s: Spiel): string {
  const z = s.z, t = (n: string, w: string): string => `<div><b>${w}</b>${n}</div>`;
  return `<h1>Die Krone der See</h1><p>${inselVon('herz')!.ende} Als er sitzt, wird es kurz ganz still, dann antworten die Lichter: die Windmühle, der Wohnbaum, der Laternenturm, der Sonnenturm, der Eispalast, der Leuchtturm, der Riese, die Esse und die singende Nadel. Alles begann mit einem Beil und ein paar Bäumen.</p><div class="zahlen">${t('Spielzeit', dauer(z.dauer + z.zeit))}${t('Inseln besiedelt', String(z.lauf))}${t('Sterne', `${z.sterne.length} von ${STERNE}`)}${t('Erfolge', `${z.erfolge.length} von ${ERFOLGE.length}`)}${t('Aufträge', String(z.zaehl.auftrag ?? 0))}${t('Perlen', `${kurz(z.hafen.perlenJe)} ${perle()}`)}</div><p>Für immer arbeitet jetzt alles dreimal so schnell. Du darfst weiterspielen: Auf jeder Insel warten noch Wünsche, und das Leuchtfeuer kennt keine Grenze.${s.erreichbar(FESTLAND) ? ' <b>Und hinter dem Horizont reißt der Nebel auf: Da liegt ein ganzes Festland!</b>' : ''}</p><div class="mitte"><button class="knopf" data-w="ok">Weiterregieren</button></div>`;
}
