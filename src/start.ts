// Einstieg: Startbild, Einstellungen, Laden, Ende
import { def } from './sim/daten.ts';
import { STAEMME } from './sim/staemme.ts';
import { KARTEN } from './sim/karte.ts';
import type { Kartenart } from './sim/karte.ts';
import { lade, speichere } from './sim/spielstand.ts';
import { ZIELE, zielVon } from './sim/ziele.ts';
import type { Ziel } from './sim/ziele.ts';
import { Welt } from './sim/welt.ts';
import { geraeusch, stelleTon, ton, weckeTon } from './audio/klang.ts';
import { bild, macheBilder } from './ui/bildchen.ts';
import { Spiel, istTouch } from './ui/spiel.ts';
import type { Einst } from './ui/spiel.ts';
import { esc, hilfe } from './ui/tafeln.ts';

const lies = (k: string): string | null => { try { return localStorage.getItem('grenzstein.' + k); } catch { return null; } };
const merk = (k: string, v: string): boolean => { try { localStorage.setItem('grenzstein.' + k, v); return true; } catch { return false; } };
const einst: Einst = { ton: true, musik: true, guete: istTouch() ? 'mittel' : 'hoch', hilfe: true };
try { Object.assign(einst, JSON.parse(lies('einst') ?? '{}')); } catch { /* Vorgaben bleiben */ }
const wahl = { volk: 0, ziel: 'eroberung' as Ziel, art: 'flusstal' as Kartenart, gegner: 1, staerke: 0 };
try { Object.assign(wahl, JSON.parse(lies('wahl') ?? '{}')); } catch { /* Vorgaben bleiben */ }

let spiel: Spiel | null = null;
const decke = document.createElement('div'); decke.className = 'decke'; document.body.append(decke);
const zu = (): void => { decke.hidden = true; if (spiel) spiel.menueOffen = false; };
const zeige = (h: string): void => { decke.innerHTML = `<div class="fenster kiste">${h}</div>`; decke.hidden = false; if (spiel) spiel.menueOffen = true; };

function uebernehme(): void { ton.an = einst.ton; ton.musik = einst.musik; stelleTon(); merk('einst', JSON.stringify(einst)); }
let gemalt = '';
function male(farbe: string): void { if (farbe !== gemalt) { macheBilder(farbe); gemalt = farbe; } }
function starte(w: Welt): void {
  spiel?.beende(); spiel = null;
  male((w.voelker.find((v) => !v.ki) ?? w.voelker[0]!).farbe);
  zu();
  spiel = new Spiel(w, einst, { menue: pausenbild, ende });
  if (new URLSearchParams(location.search).has('pruefen')) Object.assign(window, { spiel });
}
function neu(): void {
  merk('wahl', JSON.stringify(wahl));
  const saat = (Math.random() * 1e6) | 0;
  const andere = [0, 1, 2, 3].filter((s) => s !== wahl.volk).map((s) => [Math.random(), s] as const).sort((a, b) => a[0] - b[0]).map((p) => p[1]);
  starte(Welt.neu({ art: wahl.art, saat, ziel: wahl.gegner || wahl.ziel !== 'eroberung' ? wahl.ziel : 'endlos', voelker: [{ ki: null, stamm: wahl.volk }, ...andere.slice(0, wahl.gegner).map((stamm) => ({ ki: wahl.staerke, stamm }))] }));
}
function ladeStand(k: string): boolean {
  const t = lies(k);
  if (!t) return false;
  try { starte(lade(t)); return true; } catch { return false; }
}

const knopfreihe = (l: [string, string][], wert: string, feld: string): string => l.map(([v, t]) => `<button data-s="${feld}:${v}" class="${v === wert ? 'an' : ''}">${t}</button>`).join('');
function schalter(): string {
  return `<div class="feld"><b>Ton und Grafik</b><div class="wahl kurz"><button data-s="ton" class="${einst.ton ? 'an' : ''}">Geräusche</button><button data-s="musik" class="${einst.musik ? 'an' : ''}">Musik</button><button data-s="hilfe" class="${einst.hilfe ? 'an' : ''}">Erste Schritte</button>${knopfreihe([['niedrig', 'Einfache Grafik'], ['mittel', 'Mittlere Grafik'], ['hoch', 'Schöne Grafik']], einst.guete, 'guete')}</div></div>`;
}
function startbild(): void {
  if (spiel) { spiel.beende(); spiel = null; }
  zeige(`<div><h1>Grenzstein</h1><p class="leise" style="font-size:16px;margin-top:8px">Baue ein Dorf, versetze deine Grenzen, warte auf das Eis.</p></div>
  ${lies('auto') ? '<button class="haupt" data-s="weiter">Letzte Partie fortsetzen</button>' : ''}
  <div class="feld"><b>Karte</b><div class="wahl">${KARTEN.map((k) => `<button data-s="art:${k.id}" class="${wahl.art === k.id ? 'an' : ''}"><b>${k.name}</b><small>${k.text}</small></button>`).join('')}</div></div>
  <div class="feld"><b>Dein Volk</b><div class="wahl vier voelker">${STAEMME.map((s, i) => `<button data-s="volk:${i}" class="${wahl.volk === i ? 'an' : ''}">${bild('g:' + s.bau)}<b><span class="punkt" style="background:${s.farbe}"></span>${s.name}</b><small>${s.gut}<br>Schwäche: ${s.schlecht}<br>Eigenes Gebäude: ${def(s.bau).name}</small></button>`).join('')}</div></div>
  <div class="feld"><b>Ziel</b><div class="wahl vier">${ZIELE.map((k) => `<button data-s="ziel:${k.id}" class="${wahl.ziel === k.id ? 'an' : ''}" ${k.id === 'eroberung' && !wahl.gegner ? 'disabled' : ''}><b>${k.name}</b><small>${k.text}</small></button>`).join('')}</div></div>
  <div class="feld"><b>Gegner</b><div class="wahl kurz vier">${knopfreihe([['0', 'Keiner'], ['1', 'Einer'], ['2', 'Zwei'], ['3', 'Drei']], String(wahl.gegner), 'gegner')}</div></div>
  ${wahl.gegner ? '' : '<!--'}<div class="feld"><b>Stärke der Gegner</b><div class="wahl kurz">${knopfreihe([['0', 'Gemütlich'], ['1', 'Fordernd'], ['2', 'Hart']], String(wahl.staerke), 'staerke')}</div></div>${wahl.gegner ? '' : '-->'}
  <button class="fest ${lies('auto') ? '' : 'haupt'}" data-s="neu">Neue Partie</button>
  <button data-s="anleitung">Wie spielt man das?</button>${schalter()}`);
}
function pausenbild(): void {
  zeige(`<h2>Pause</h2><button class="haupt" data-s="zu">Weiterspielen</button><div class="wahl kurz"><button data-s="speichern">Speichern</button><button data-s="laden" ${lies('hand') ? '' : 'disabled'}>Laden</button><button data-s="anleitung">Anleitung</button></div>${schalter()}<p class="leise">Eine geänderte Grafikstufe gilt ab der nächsten Partie oder nach dem Laden.</p><button class="rot" data-s="start">Partie verlassen</button><p class="leise" id="notiz">Das Spiel sichert sich jede Minute selbst.</p>`);
}
function ende(sieg: boolean): void {
  const w = spiel!.w, s = Math.round(w.takt / 10), z = zielVon(w), fest = w.voelker.filter((v) => !v.besiegt).length;
  const grund = sieg ? (fest === 1 && w.voelker.length > 1 ? 'Alle Grenzsteine tragen deine Farbe.' : z === 'grenzmal' ? 'Dein Grenzmal steht für alle Zeit.' : 'Dein Volk lebt in Wohlstand.')
    : w.voelker[0]!.besiegt ? 'Deine letzte Festung ist gefallen.' : `${esc(w.voelker[w.sieger]!.name)} waren schneller: ${z === 'grenzmal' ? 'Ihr Grenzmal hat gehalten.' : 'Ihr Volk lebt in Wohlstand.'}`;
  zeige(`<h1>${sieg ? 'Sieg!' : 'Niederlage'}</h1><p>${grund} Die Partie dauerte ${Math.floor(s / 60)} Minuten Spielzeit.</p>
  <table><tr><th>Volk</th><th>Gebaut</th><th>Bretter</th><th>Eisen</th><th>Besiegte</th><th>Gefallene</th></tr>${w.voelker.map((v) => `<tr><td><span class="punkt" style="background:${v.farbe}"></span>${esc(v.name)}</td><td>${v.gebaut}</td><td>${v.erzeugt[1]}</td><td>${v.erzeugt[14]}</td><td>${v.besiegte}</td><td>${v.gefallen}</td></tr>`).join('')}</table>
  <button class="haupt" data-s="start">Neue Partie</button>${w.voelker[0]!.besiegt ? '' : '<button data-s="zu">Weiter umschauen</button>'}`);
  try { localStorage.removeItem('grenzstein.auto'); } catch { /* egal */ }
}

decke.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-s]');
  if (!b) return;
  weckeTon(); geraeusch('klick');
  const [a, v] = b.dataset.s!.split(':');
  const frisch = (): void => { const f = decke.firstElementChild!, y = f.scrollTop; (spiel ? pausenbild : startbild)(); decke.firstElementChild!.scrollTop = y; };
  switch (a) {
    case 'neu': b.textContent = 'Die Karte entsteht …'; setTimeout(neu, 30); break;
    case 'weiter': if (!ladeStand('auto')) { b.textContent = 'Dieser Spielstand lässt sich nicht mehr laden'; try { localStorage.removeItem('grenzstein.auto'); } catch { /* egal */ } } break;
    case 'zu': zu(); break;
    case 'start': if (spiel && !spiel.w.voelker[0]!.besiegt && spiel.w.sieger < 0) spiel.sichere(); startbild(); break;
    case 'anleitung': zeige(`<h2>So geht’s</h2>${hilfe(istTouch())}<button class="haupt" data-s="zurueck">Zurück</button>`); break;
    case 'zurueck': (spiel ? pausenbild : startbild)(); break;
    case 'speichern': document.getElementById('notiz')!.textContent = merk('hand', speichere(spiel!.w)) ? 'Gespeichert.' : 'Speichern klappt in diesem Browser gerade nicht.'; break;
    case 'laden': if (!ladeStand('hand')) document.getElementById('notiz')!.textContent = 'Dieser Spielstand lässt sich nicht laden.'; break;
    case 'art': wahl.art = v as Kartenart; frisch(); break;
    case 'volk': wahl.volk = Number(v); frisch(); break;
    case 'ziel': wahl.ziel = v as Ziel; frisch(); break;
    case 'gegner': wahl.gegner = Number(v); if (!wahl.gegner && wahl.ziel === 'eroberung') wahl.ziel = 'endlos'; frisch(); break;
    case 'staerke': wahl.staerke = Number(v); frisch(); break;
    case 'ton': einst.ton = !einst.ton; uebernehme(); frisch(); break;
    case 'musik': einst.musik = !einst.musik; uebernehme(); frisch(); break;
    case 'hilfe': einst.hilfe = !einst.hilfe; uebernehme(); frisch(); break;
    case 'guete': einst.guete = v as Einst['guete']; uebernehme(); frisch(); break;
  }
});
window.addEventListener('pointerdown', weckeTon);

// Wird die Seite erneuert, geht eine offene Partie an derselben Stelle weiter
interface Heiss { snapshot(f: () => unknown): void; ready?(f: (d: { stand?: string }) => void): void; data?: { stand?: string } }
const heiss = (window as unknown as { claude?: { hot?: Heiss } }).claude?.hot;
heiss?.snapshot(() => (spiel ? { stand: speichere(spiel.w) } : {}));
let begonnen = false;
function beginne(d: { stand?: string }): void {
  if (begonnen) return;
  begonnen = true;
  uebernehme();
  try { male(STAEMME[wahl.volk]!.farbe); } catch { zeige('<h2>Das Spiel braucht 3D-Grafik</h2><p>Dein Browser stellt gerade kein WebGL bereit. Probiere einen aktuellen Chrome, Safari oder Firefox.</p>'); return; }
  if (d.stand) { try { starte(lade(d.stand)); return; } catch { /* dann eben das Startbild */ } }
  startbild();
}
if (heiss?.ready) heiss.ready(beginne); else beginne(heiss?.data ?? {});
