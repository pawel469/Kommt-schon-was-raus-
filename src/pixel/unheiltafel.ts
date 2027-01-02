// Tafeln zum Unheil: Warnung und Abwehr über der Karte, Schutz im eigenen Reiter
import { url } from './bilder.ts';
import { koenigZeile } from './festtafel.ts';
import { kurz } from './regeln.ts';
import type { Spiel } from './regeln.ts';
import { RUNDEN, blick, mittel, rat, runden } from './gegenmittel.ts';
import { balken, bild, preis, uhr } from './teile.ts';
import { HEILT, STUFEN_ALLE, UNHEIL, UNHEIL_PLUS, roemisch, unheilVon } from './unheil.ts';
import type { Unheil } from './unheil.ts';
import { unheilzeichen } from './unheilbild.ts';

const wappen = (id: string): string => `<img class="wappen" src="${url(unheilzeichen(id))}" alt="">`;
export const schutzZahl = (s: Spiel): number => UNHEIL.filter((u) => s.unheilOffen(u.id) && s.schutz(u.id) < s.unheilStufe(u.id) && s.z.steine >= s.schutzPreis(u.id)).length;
/** Steht oben in der Mitte, solange etwas droht oder etwas kaputt ist */
export function unheilTafel(s: Spiel): string {
  const u = s.z.unheil, z = s.z; if (!u) { const n = s.schaeden(); if (!n) return ''; const p = s.flickPreis(), rest = Math.max(...Object.values(z.kaputt)) - z.zeit; return `<div class="tafel schaden"><b>${n === 1 ? 'Ein Haus ist' : n + ' Häuser sind'} beschädigt</b><div class="knopfe"><button class="knopf breit" data-tu="flicke" ${s.reicht(p) ? '' : 'disabled'}>Reparieren ${preis(s, p)}</button></div><span class="klein">Sonst heilt alles von allein in ${uhr(Math.max(0, rest))}</span>${balken(1 - rest / HEILT)}</div>`; }
  const d = unheilVon(u.id), hat = s.schutz(u.id), haelt = s.haelt(), kopf = `<b>${wappen(u.id)}${d.name}<!-- getrennt, damit der Name übersetzt wird --> ${roemisch(u.stufe)}<em>${uhr(Math.max(0, (s.tobt() ? u.bis : u.ab) - z.zeit))}</em></b>`, wehr = hat ? `${d.schutz} ${roemisch(hat)}` : `keine Abwehr (${d.schutz})`;
  const eigen = mittel(s), r = eigen && runden(u), rate = r ? `<span class="rat">${rat(s)}</span><span class="punkte">${Array.from({ length: RUNDEN }, (_, i) => `<i class="${r.gut.includes(i) ? 'da' : i < r.nr ? 'weg' : ''}"></i>`).join('')}</span>` : '', hin = r && blick(s) ? '<div class="knopfe"><button class="knopf breit" data-tu="hinsehen">Hinsehen</button></div>' : '';
  if (!s.tobt()) return `<div class="tafel droht${haelt ? ' gut' : ''}">${kopf}${koenigZeile(s) || `<span>${d.kommt} …</span>`}<span class="klein">${haelt ? `Dein Schutz reicht: ${wehr}` : `Dein Schutz reicht nicht: ${wehr}, nötig ist Stufe ${roemisch(u.stufe)}`}</span>${rate}${hin}</div>`;
  return `<div class="tafel tobt${haelt ? ' gut' : ''}">${kopf}${koenigZeile(s)}${rate}<span${r ? ' class="klein"' : ''}>${haelt ? (r ? 'Der Schutz hält! Mit deiner Hilfe geht es schneller' : 'Der Schutz hält! Jeder Handgriff hilft') : `Zu stark für euch! Schaden gemindert: ${Math.round(u.hilf * 50)} %`}</span>${r ? (haelt ? balken(1 - u.kraft) : '') + hin : `${balken(haelt ? 1 - u.kraft : u.hilf)}<div class="knopfe"><button class="knopf breit" data-tu="helfe">${d.helfen}</button></div><span class="klein">Du kannst auch gedrückt halten</span>`}</div>`;
}
function karte(s: Spiel, u: Unheil): string {
  if (!s.unheilOffen(u.id)) return `<div class="karte klein-bild zu"><img src="${url(unheilzeichen('zu'))}" alt=""><h3>???</h3><p>Etwas Großes schläft noch. Es erwacht, wenn du jedes andere Unheil einmal bezwungen hast.</p></div>`;
  const hat = s.schutz(u.id), sieg = s.besiegt(u.id), st = s.unheilStufe(u.id), voll = hat >= u.stufen, fertig = sieg >= u.stufen, p = s.schutzPreis(u.id), bereit = hat >= st;
  return `<div class="karte klein-bild kauf schutz${fertig ? ' fertig' : ''}" title="${u.schutzText}${hat ? '. ' + u.ort : ''}"><img src="${url(unheilzeichen(u.id))}" alt=""><h3>${u.name}<span class="punkte" title="Bezwungene Stufen">${Array.from({ length: u.stufen }, (_, i) => `<i class="${i < sieg ? 'da' : i < hat ? 'bereit' : ''}"></i>`).join('')}</span></h3><p>${u.text}.</p><p><b>${u.schutz}${hat ? ' ' + roemisch(hat) : ''}:</b> ${fertig ? 'Alle Stufen bezwungen!' : bereit ? `Hält Stufe ${roemisch(st)} stand.` : `Für Stufe ${roemisch(st)} zu schwach.`}</p>${voll ? '' : `<div class="knopfe"><button class="knopf breit" data-schutz="${u.id}" ${s.z.steine >= p ? '' : 'disabled'}><i class="wort">${hat ? 'Verstärken' : 'Errichten'}</i> <span class="preis">${bild('grenzstein')}${kurz(p)}</span></button></div>`}${bereit && !fertig ? `<div class="knopfe unten"><button class="knopf zwei breit" data-fordere="${u.id}" ${s.z.unheil ? 'disabled' : ''} title="Das Unheil kommt sofort">Herausfordern</button></div>` : ''}</div>`;
}
export function schutz(s: Spiel): string {
  const n = s.siegeAlle(); return `<h2 class="kopf">Unheil: ${n} von ${STUFEN_ALLE} bezwungen</h2><p class="klein">Unheil lässt sich nur mit Schutz bezwingen, der für immer bleibt. Bezahlt wird mit Grenzsteinen${s.z.lauf > 1 ? ', die auch der Erinnerungsbaum braucht' : ', und die bringt der Neuanfang unter „Grenze“'}. Du hast ${bild('grenzstein')}<b>${kurz(s.z.steine)}</b> übrig. Jede bezwungene Stufe macht alles ${Math.round(UNHEIL_PLUS * 100)} % schneller${n ? `, bisher <b>+${Math.round(n * UNHEIL_PLUS * 100)} %</b>` : ''}.</p>` + UNHEIL.map((u) => karte(s, u)).join('');
}
