// Startmenü: Titel, Spielstände und Einstellungen vor einem lebendigen Dorf
import { SPRACHEN, sprache } from './sprache.ts';
import { STAEMME, TYPEN, WAREN } from './daten.ts';
import type { Typ } from './daten.ts';
import { burgbild, url } from './bilder.ts';
import { GAESTE } from './gast.ts';
import { neueRivalin } from './gegner.ts';
import { inselVon } from './reich.ts';
import { Spiel, lade, neuerStand } from './regeln.ts';
import { dauer } from './teile.ts';

export const PLAETZE = 3;
export type Seite = 'start' | 'neu' | 'staende' | 'einstellungen' | 'steuerung';
export interface Eintrag { platz: number; ort: string; zeit: number; haeuser: number; inseln: number; stamm: number; gesehen: number; burg: number }
/** Kurz hineinsehen, ohne die Karte zu bauen */
export function schau(platz: number, text: string | null): Eintrag | null {
  try { const z = JSON.parse(text ?? '') as Spiel['z']; if (z?.v !== 1 || !Array.isArray(z.haeuser)) return null; return { platz, ort: inselVon(z.insel ?? '')?.name ?? (z.lauf > 1 && (z.wegfrei ?? true) ? 'Ruhige Insel' : 'Erste Insel'), zeit: (z.dauer ?? 0) + z.zeit, haeuser: z.haeuser.length, inseln: (z.reich ?? []).length, stamm: STAEMME[z.stamm] ? z.stamm : 0, gesehen: z.gesehen ?? 0, burg: Math.min(5, z.burg ?? 1) }; } catch { return null; }
}
/** Ein Dorf zum Anschauen, solange es noch kein eigenes gibt */
export function schaudorf(): Spiel {
  const s = new Spiel(neuerStand(6)), z = s.z; z.land = [30, 31, 32, 39, 40, 41, 48, 49, 50]; z.siege = 1; z.wacht = 99; z.mal = 4; z.burg = 4; z.zeit = 20; z.lauf = 2; s.ordne();
  const plan: Typ[] = ['holzfaeller', 'steinbruch', 'haus', 'haus', 'haus', 'hof', 'backhaus', 'saegewerk', 'haus', 'traeger', 'markt', 'fischer', 'haus', 'mine', 'schmelze', 'hof', 'holzfaeller', 'haus', 'haus', 'markt', 'saegewerk', 'steinkreis', 'haus', 'fischer', 'haus'].filter((t): t is Typ => (TYPEN as readonly string[]).includes(t));
  for (const t of plan) { for (const w of WAREN) z.w[w] = 1e9; const o = s.besterPlatz(t); if (o && !s.baue(t, o.x, o.y)) z.haeuser[z.haeuser.length - 1]!.st = 12 + ((z.haeuser.length * 7) % 40); }
  return friede(s);
}
/** Abbild eines Spielstands als Hintergrund. Es wird nie gespeichert */
export const abbild = (text: string): Spiel | null => { const s = lade(text); return s && s.z.haeuser.length > 5 ? friede(s) : null; };
function friede(s: Spiel): Spiel { const z = s.z; z.unheil = null; z.kampf = null; z.wacht = 99; z.gast = null; z.gaeste = GAESTE.map((q) => q.id); z.kaputt = {}; z.unheilAb = z.hirschAb = z.fallAb = 1e15; z.hirsch = null; z.fall = null; z.schreiber = z.baumeister = false; if (z.feld) { z.feld.krieg = null; z.feld.phase = -1; z.feld.rabea = { ...neueRivalin(0), freund: true }; } return s; }

const knopf = (was: string, text: string, unten = '', art = ''): string => `<button class="knopf ${art}" data-m="${was}"><span>${text}</span>${unten ? `<small>${unten}</small>` : ''}</button>`;
/** Die vier Sprachen als Knöpfe, sie heißen überall gleich */
export const sprachwahl = (): string => `<div class="sprachen" data-roh>${SPRACHEN.map(([k, n]) => `<button data-sprache="${k}" class="${sprache() === k ? 'an' : ''}" lang="${k}">${n}</button>`).join('')}</div>`;
const zurueck = knopf('seite:start', 'Zurück', '', 'zwei');
const wann = (t: number): string => { const m = Math.floor((Date.now() - t) / 60000); return m < 2 ? 'gerade eben' : m < 60 ? `vor ${m} Minuten` : m < 1440 ? `vor ${Math.floor(m / 60)} Std.` : m < 2880 ? 'gestern' : `vor ${Math.floor(m / 1440)} Tagen`; };
export function titelText(seite: Seite, staende: (Eintrag | null)[], letzter: number, regler: string, steuerung: string): string {
  const da = staende.filter((q) => q).length, e = staende[letzter - 1] ?? staende.find((q) => q) ?? null;
  const kopf = `<h1 data-roh aria-label="Grenzstein"><i class="stein"></i>Grenzstein</h1>`;
  const karte = (q: Eintrag | null, i: number, neu: boolean): string => `<div class="stand${q ? '' : ' leer'}">${q ? `<img src="${url(burgbild(STAEMME[q.stamm]!.farbe, false, 0, q.burg))}" alt="">` : '<i></i>'}<div><b>${q ? q.ort : `Platz ${i + 1} ist frei`}</b>${q ? `<small>${dauer(q.zeit)} gespielt, ${q.haeuser} Gebäude${q.inseln ? `, ${q.inseln} ${q.inseln === 1 ? 'Insel' : 'Inseln'}` : ''}<br>Zuletzt ${wann(q.gesehen)}</small>` : ''}</div><div class="tun">${neu ? knopf('neu:' + (i + 1), q ? 'Ersetzen' : 'Hier beginnen', '', q ? 'weg' : '') : q ? knopf('lade:' + (i + 1), 'Spielen') + knopf('weg:' + (i + 1), 'Löschen', '', 'weg') : knopf('neu:' + (i + 1), 'Neues Spiel', '', 'zwei')}</div></div>`;
  if (seite === 'neu') return `${kopf}<div class="blatt breit"><h2>Alle Plätze sind belegt</h2><p>Welchen Spielstand soll das neue Spiel ersetzen?</p>${staende.map((q, i) => karte(q, i, true)).join('')}${zurueck}</div>`;
  if (seite === 'staende') return `${kopf}<div class="blatt breit"><h2>Spielstände</h2>${staende.map((q, i) => karte(q, i, false)).join('')}<p class="klein">Alles bleibt in diesem Browser. Zum Mitnehmen gibt es im Spiel unter „Mehr“ den Spielstand als Text.</p>${zurueck}</div>`;
  if (seite === 'einstellungen') return `${kopf}<div class="blatt"><h2>Einstellungen</h2>${regler}<div class="knopfe">${knopf('vollbild', document.fullscreenElement ? 'Fenster' : 'Vollbild', '', 'breit zwei')}</div>${zurueck}</div>`;
  if (seite === 'steuerung') return `${kopf}<div class="blatt"><h2>Steuerung</h2>${steuerung}${zurueck}</div>`;
  return `${kopf}<p class="spruch">Aus einem Beil und ein paar Bäumen wird ein ganzes Land.</p><nav class="wahl">${e ? knopf('weiter', 'Weiterspielen', `${e.ort}, ${dauer(e.zeit)}`) : ''}${knopf('neu', 'Neues Spiel', da ? '' : 'Mit Einführung', e ? 'zwei' : '')}${da ? knopf('seite:staende', 'Spielstände', `${da} von ${PLAETZE}`, 'zwei') : ''}${knopf('seite:einstellungen', 'Einstellungen', '', 'zwei')}${knopf('seite:steuerung', 'Steuerung', '', 'zwei')}</nav>${sprachwahl()}`;
}
