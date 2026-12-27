// Der Reiter Schatz: Sockel, Trophäen und die Paare, die man selbst entdecken muss
import { GEGNER } from './gegner.ts';
import type { Spiel } from './regeln.ts';
import { url } from './bilder.ts';
import { sockelbild, trophaeenbild } from './trophaeenbild.ts';
import { fehlendeTrophaeen, leerregal } from './vitrine.ts';
import { PAARE, SOCKEL_AB, TROPHAEEN, paarDa, sockel, steht, trophaee } from './trophaeen.ts';

const img = (id: string): string => `<img src="${url(trophaeenbild(id))}" alt="">`;
const fest = (t: string): string => t.replace(/ %/g, '&nbsp;%'); // Zahl und Prozent bleiben beisammen
export function schatzkammer(s: Spiel): string {
  const z = s.z, hat = TROPHAEEN.filter((t) => z.wesen.includes(t.id)), n = sockel(hat.length), auf = z.schatz.auf, voll = auf.length >= n, kampf = !!z.kampf?.tobt, naechster = SOCKEL_AB[n], fehlen = TROPHAEEN.length - hat.length;
  let h = `<h2 class="kopf">Schatzkammer</h2><p class="klein">Jeder bezwungene Gegner lässt dir etwas da, für immer. Es wirkt aber nur, was auf einem Sockel steht. Tauschen kostet nichts und geht jederzeit, nur nicht mitten im Kampf.</p>`;
  h += `<div class="sockelreihe">${SOCKEL_AB.map((ab, i) => { const zu = i >= n, id = auf[i] ?? '', t = trophaee(id); return `<button class="sockel" ${t ? `data-ab="${id}"` : ''} ${t && !kampf ? '' : 'disabled'} title="${zu ? `Ab ${ab} Trophäen` : t ? `${t.name}: ${t.text}. Anklicken zum Herunternehmen` : 'Hier ist noch Platz'}" aria-label="${zu ? 'Verschlossener Sockel' : t ? t.name + ' herunternehmen' : 'Leerer Sockel'}"><img src="${url(sockelbild(id, zu, i))}" alt=""></button>`; }).join('')}</div>`;
  h += `<p class="klein">${kampf ? '<b>Mitten im Kampf bleibt alles stehen.</b>' : naechster ? `Der ${n + 1}. Sockel öffnet sich mit ${naechster} Trophäen.` : 'Alle fünf Sockel sind offen.'}</p>`;
  h += `<h2 class="kopf">Trophäen: ${hat.length} von ${TROPHAEEN.length}</h2>` + hat.map((t) => { const da = steht(z, t.id), g = GEGNER.find((q) => q.id === t.id)!; return `<div class="karte klein-bild${da ? ' fertig' : ''}" title="Von: ${g.name}">${img(t.id)}<h3>${t.name}</h3><p>${fest(t.text)}</p><div class="knopfe">${da ? `<button class="knopf zwei breit" data-ab="${t.id}" ${kampf ? 'disabled' : ''}>Herunternehmen</button>` : `<button class="knopf breit" data-stell="${t.id}" ${voll || kampf ? 'disabled' : ''}>${voll ? 'Alle Sockel sind voll' : 'Aufstellen'}</button>`}</div></div>`; }).join('')
    + (fehlen ? `<p class="klein">${fehlen === 1 ? 'Ein Gegner hat' : fehlen + ' Gegner haben'} noch etwas für dich.</p>` + leerregal('Noch nicht errungen', 'Tippe auf einen leeren Platz', fehlendeTrophaeen(s, (id) => url(trophaeenbild(id)))) : '<p class="klein">Mehr gibt es nicht. Alle Gegner haben etwas dagelassen.</p>');
  h += `<h2 class="kopf">Paare: ${z.schatz.paare.length} von ${PAARE.length}</h2><p class="klein">Manche Trophäen mögen sich. Stehen beide auf einem Sockel, gibt es noch etwas dazu.</p>` + PAARE.map((p) => { const kennt = z.schatz.paare.includes(p.id), da = paarDa(z, p.id); return kennt ? `<div class="karte schmal${da ? ' fertig' : ''}"><h3>${p.name}<span class="duo">${img(p.a)}${img(p.b)}</span></h3><p>${fest(p.text)}</p>${da ? '<p><b>Wirkt gerade</b></p>' : ''}</div>` : `<div class="karte schmal zu"><h3>???</h3><p>${p.tipp}</p></div>`; }).join('');
  return h;
}
