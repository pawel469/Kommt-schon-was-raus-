// Der Reiter Schatz: Sockel, Trophäen und die Paare, die man selbst entdecken muss
import { GEGNER } from './gegner.ts';
import type { Spiel } from './regeln.ts';
import { url } from './bilder.ts';
import { sockelbild, trophaeenbild } from './trophaeenbild.ts';
import { fehlendeTrophaeen, leerkarte, schrank } from './vitrine.ts';
import { PAARE, SOCKEL_AB, TROPHAEEN, paarDa, sockel, steht, trophaee } from './trophaeen.ts';

const img = (id: string): string => `<img src="${url(trophaeenbild(id))}" alt="">`;
const fest = (t: string): string => t.replace(/ %/g, '&nbsp;%'); // Zahl und Prozent bleiben beisammen
export function schatzkammer(s: Spiel): string {
  const z = s.z, hat = TROPHAEEN.filter((t) => z.wesen.includes(t.id)), n = sockel(hat.length), auf = z.schatz.auf, voll = auf.length >= n, kampf = !!z.kampf?.tobt, naechster = SOCKEL_AB[n];
  let h = `${hat.length > 3 ? '' : '<h2 class="kopf">Schatzkammer</h2><p class="klein">Jeder bezwungene Gegner lässt dir etwas da, für immer. Es wirkt aber nur, was auf einem Sockel steht. Tauschen kostet nichts und geht jederzeit, nur nicht mitten im Kampf.</p>'}`;
  h += `<div class="sockelreihe">${SOCKEL_AB.map((ab, i) => { const zu = i >= n, id = auf[i] ?? '', t = trophaee(id); return `<button class="sockel" ${t ? `data-ab="${id}"` : ''} ${t && !kampf ? '' : 'disabled'} title="${zu ? `Ab ${ab} Trophäen` : t ? `${t.name}: ${t.text}. Anklicken zum Herunternehmen` : 'Hier ist noch Platz'}" aria-label="${zu ? 'Verschlossener Sockel' : t ? t.name + ' herunternehmen' : 'Leerer Sockel'}"><img src="${url(sockelbild(id, zu, i))}" alt=""></button>`; }).join('')}</div>`;
  // Was auf den Sockeln steht, in Worten. Warum es gerade nicht weitergeht, steht einmal über dem Schrank
  const wirkt = auf.map((id) => trophaee(id)!).map((t) => `<li>${img(t.id)}<span>${fest(t.text)}</span></li>`).join('');
  const lage = [kampf ? '<b>Mitten im Kampf bleibt alles stehen.</b>' : voll && hat.length > n ? 'Alle Sockel sind voll. Nimm erst etwas herunter.' : '', naechster ? `Der ${n + 1}. Sockel öffnet sich mit ${naechster} Trophäen.` : ''].filter(Boolean).join('<br>');
  if (wirkt) h += `<div class="karte schmal wirkt"><ul>${wirkt}</ul></div>`;
  const bildVon = (id: string): string => url(trophaeenbild(id)), leer = new Map(fehlendeTrophaeen(s, bildVon).map((q) => [q.id.slice(6), q]));
  h += `<h2 class="kopf">Trophäen: ${hat.length} von ${TROPHAEEN.length}</h2>${lage ? `<p class="klein">${lage}</p>` : ''}` + schrank('schatz', TROPHAEEN.map((t) => { const q = leer.get(t.id), da = steht(z, t.id); if (q) return { id: t.id, bild: q.bild, name: 'Leerer Platz', da: false, karte: () => leerkarte('Noch nicht errungen', q) };
    return { id: t.id, bild: bildVon(t.id), name: t.name, da: true, an: da, karte: () => `<div class="karte klein-bild${da ? ' fertig' : ''}" title="Von: ${GEGNER.find((g) => g.id === t.id)!.name}">${img(t.id)}<h3>${t.name}</h3><p>${fest(t.text)}</p><div class="knopfe">${da ? `<button class="knopf zwei breit" data-ab="${t.id}" ${kampf ? 'disabled' : ''}>Herunternehmen</button>` : `<button class="knopf breit" data-stell="${t.id}" ${voll || kampf ? 'disabled' : ''}>Aufstellen</button>`}</div></div>` }; }), (hat.find((t) => !steht(z, t.id)) ?? hat[0])?.id);
  h += `<h2 class="kopf">Paare: ${z.schatz.paare.length} von ${PAARE.length}</h2><div class="karte schmal paare">${z.schatz.paare.length > 1 ? '' : '<p class="klein">Manche Trophäen mögen sich. Stehen beide auf einem Sockel, gibt es noch etwas dazu.</p>'}<ul>${PAARE.map((p) => z.schatz.paare.includes(p.id) ? `<li class="${paarDa(z, p.id) ? 'da' : ''}">${img(p.a)}${img(p.b)}<span><b>${p.name}</b>${fest(p.text)}</span></li>` : `<li class="zu"><i>?</i><i>?</i><span>${p.tipp}</span></li>`).join('')}</ul></div>`;
  return h;
}
