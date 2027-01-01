// Tafeln der Gefährten: wer im Burghof wartet, der Abschnitt unter „Erfolge“, die Zeile im Hausfenster und die Geschichten
import { DEF } from './daten.ts';
import { freundbild } from './gefaehrtenbild.ts';
import { GEFAEHRTEN, freundIn, gefaehrteVon, hilfe, kannHelfen, kapitelVon, magOrt, wunschStand, wunschVon, wunschWeit } from './gefaehrten.ts';
import type { Freund } from './gefaehrten.ts';
import { kurz } from './regeln.ts';
import type { Haus, Spiel } from './regeln.ts';
import { gewaehlt, koepfe } from './halle.ts';
import { balken, bild } from './teile.ts';

const prozent = (n: number): string => (Math.round(n * 1000) / 10).toString().replace('.', ',');
function bitteText(s: Spiel, id: string, knopf: string): string {
  const q = wunschVon(s, id); if (!q) return ''; const [hat, n] = wunschStand(s, id), voll = wunschWeit(s, id) >= 1, w = q.b.w;
  const statt = w === 'holz' && q.w.a === 'gib' && q.w.w[0] !== 'holz' ? '<p class="klein">Holz geht auch.</p>' : ''; // die gewünschte Ware gibt es hier gerade nicht
  if (w) return `${statt}<div class="knopfe"><button class="knopf breit" data-freund="${id}" ${voll || s.z.w[w] >= 2 ? '' : 'disabled'}><span>${voll ? 'Schenken' : 'Anzahlen'}</span><span class="preis">${bild(w)}${kurz(n - hat)}</span></button></div>`;
  return voll ? `<div class="knopfe"><button class="knopf breit" data-freund="${id}">${knopf}</button></div>` : `${balken(hat / n)}<p class="klein">${q.w.a === 'dienst' ? `Noch ${Math.ceil((n - hat) / 60)} Min.` : `${hat} von ${n}`}</p>`;
}
/** Steht unten rechts, solange jemand Neues wartet */
export function wartetTafel(s: Spiel): string {
  const n = s.z.freunde.neu, q = n && gefaehrteVon(n.id); if (!q) return '';
  return `<div class="tafel gast freund"><small>${q.name}, ${q.beruf}</small><div class="rede">${freundbild(q.id)}<p>„${q.hallo}“</p></div>${bitteText(s, q.id, 'Willkommen heißen')}</div>`;
}
const ortName = (s: Spiel, f: Freund): string => { if (!f.ort) return 'Sucht noch einen Platz.'; const p = prozent(hilfe(s, f)); if (f.ort === 'burg') return `In der Burg: Alle arbeiten ${p} % schneller.`; if (f.ort === 'schiff') return `Auf dem Schiff: Fahrten dauern ${p} % kürzer.`; const h = s.z.haeuser.find((g) => g.id === +f.ort); return h ? `${DEF[h.typ].name}, Stufe ${h.st}: Das Haus schafft ${p} % mehr.` : ''; };
const ortKurz = (s: Spiel, f: Freund): string => { if (f.ort === 'burg') return 'Burg'; if (f.ort === 'schiff') return 'Schiff'; const h = s.z.haeuser.find((g) => g.id === +f.ort); return h ? DEF[h.typ].name : 'Ohne Platz'; };
/** Das Buch der Gefährten in der Halle: alle Gesichter mit ihrem Platz, darunter das gewählte ausführlich. Ohne Wahl steht vorn, wessen Bitte erfüllt ist */
export function gefaehrten(s: Spiel): string {
  const v = s.z.freunde; if (!v.da.length && !v.neu) return ''; const neu = v.neu && gefaehrteVon(v.neu.id), reif = (f: Freund): boolean => !!f.bitte && wunschWeit(s, f.id) >= 1;
  const wahl = gewaehlt('freunde', v.da.map((f) => f.id), (v.da.find(reif) ?? v.da.find((f) => f.bitte) ?? v.da[0])?.id);
  return `<h2 class="kopf">Gefährten: ${v.da.length} von ${GEFAEHRTEN.length}</h2>${v.da.length < 4 ? '<p class="klein">Gefährten bleiben für immer bei dir. Jeder hilft dort, wo er steht. Klicke ein Haus an, um dort jemanden arbeiten zu lassen.</p>' : ''}`
    + (neu ? `<div class="karte freund ruft">${freundbild(neu.id)}<h3>${neu.name}</h3><p>„${neu.hallo}“</p>${bitteText(s, neu.id, 'Willkommen heißen')}</div>` : '')
    + (v.da.length > 1 ? koepfe('freunde', v.da.map((f) => ({ id: f.id, bild: freundbild(f.id), name: gefaehrteVon(f.id)!.name, unten: ortKurz(s, f), ruft: reif(f) })), wahl) : '')
    + v.da.filter((f) => f.id === wahl).map((f) => {
      const q = gefaehrteVon(f.id)!, k = kapitelVon(f), platz = (o: string, text: string): string => (f.ort === o ? '' : `<button class="knopf zwei" data-freundort="${f.id}:${o}">${text}</button>`);
      return `<div class="karte freund">${freundbild(f.id)}<h3><span>${q.name}</span><span class="herzen" title="${f.kap} von 3 Kapiteln">${[0, 1, 2].map((i) => `<i class="${i < f.kap ? 'an' : ''}"></i>`).join('')}</span></h3><p class="klein">${q.beruf}</p><p>${ortName(s, f)}</p><p class="klein">${q.ortText}</p>${k ? (f.bitte ? `<p>„${k.bitte}“</p>${bitteText(s, f.id, 'Geschichte hören')}` : `<p class="klein">Bald hat ${q.name} eine neue Bitte.</p>`) : `<p><b>${q.gabe}</b></p><p>${q.gabeText}</p>`}<div class="knopfe">${platz('burg', 'In die Burg')}${s.hafenOffen() ? platz('schiff', 'Aufs Schiff') : ''}${f.kap ? `<button class="knopf zwei" data-freundbuch="${f.id}">Nachlesen</button>` : ''}</div></div>`;
    }).join('');
}
/** Zeile im Hausfenster: wer hier hilft und wer hier helfen könnte */
export function helferzeile(s: Spiel, h: Haus): string {
  const v = s.z.freunde.da; if (!v.length || !kannHelfen(h)) return ''; const ort = String(h.id), da = freundIn(s, ort), q = da && gefaehrteVon(da.id);
  return `<div class="helfer"><span class="klein">${da && q ? `${q.name} hilft hier: +${prozent(hilfe(s, da))} %` : 'Wer soll hier helfen?'}</span><div>${v.map((f) => { const g = gefaehrteVon(f.id)!, mag = magOrt(s, f.id, ort); return `<button data-freundort="${f.id}:${ort}" class="${f === da ? 'an' : mag ? 'mag' : ''}" title="${g.name}: +${prozent(hilfe(s, f, ort))} %">${freundbild(f.id)}</button>`; }).join('')}</div></div>`;
}
const knopf = '<div class="mitte"><button class="knopf" data-w="ok">Weiter</button></div>';
export function einzugText(id: string): string { const q = gefaehrteVon(id)!; return `<h2>${q.name} bleibt bei dir!</h2><div class="brief">${freundbild(id)}<p>„${q.dank}“</p></div><p>${q.ortText} ${q.name} hilft dort doppelt so gut. Klicke ein Haus an, um den Platz zu wechseln.</p>${knopf}`; }
export function kapitelText(s: Spiel, id: string): string { const q = gefaehrteVon(id)!, f = s.z.freunde.da.find((g) => g.id === id)!, k = q.kapitel[f.kap - 1]!; return `<h2>${k.titel}</h2><div class="brief">${freundbild(id)}<p>${k.text}</p></div>${f.kap === 3 ? `<p><b>${q.gabe}</b></p><p>${q.gabeText}</p>` : `<p>${q.name} hilft jetzt noch besser.</p>`}${knopf}`; }
export function buchText(s: Spiel, id: string): string { const q = gefaehrteVon(id)!, f = s.z.freunde.da.find((g) => g.id === id)!; return `<h2>${q.name}</h2>${q.kapitel.slice(0, f.kap).map((k) => `<h3>${k.titel}</h3><p>${k.text}</p>`).join('')}${knopf}`; }
