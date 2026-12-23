// Eine laufende Partie: Takt, Eingabe, Tafeln
import { JAHR, WINTER_AB, def, istSoldat, BERUFE } from '../sim/daten.ts';
import type { Beruf, Rubrik, Typ } from '../sim/daten.ts';
import type { Befehl, Einheit, Ereignis } from '../sim/typen.ts';
import type { Welt } from '../sim/welt.ts';
import { FLACH } from '../sim/karte.ts';
import { zielVon } from '../sim/ziele.ts';
import { speichere } from '../sim/spielstand.ts';
import { Szene } from '../render/szene.ts';
import { geraeusch, klangLage, pausiereTon, stimmung } from '../audio/klang.ts';
import { bild } from './bildchen.ts';
import * as T from './tafeln.ts';
import { RANGNAME, viertelFelder } from '../sim/viertel.ts';
import { neueFelder, strassenPreis, strassenVerlauf, kuestenStueck, tausch } from '../sim/handel.ts';
import { aufgabenStand, kapitelVon } from '../sim/feldzug.ts';
import { gueteName, gueteUm } from '../sim/acker.ts';
import { SCHRITTE, stand } from './einfuehrung.ts';

type Tafel = '' | 'bauen' | 'leute' | 'betriebe' | 'heer' | 'wetter' | 'ziel' | 'gebaeude' | 'ort';
type Modus = null | { a: 'bau'; typ: Typ; x: number; y: number; grund: string; fest: boolean } | { a: 'ort'; g: number } | { a: 'sende'; beruf: Beruf } | { a: 'rahmen' } | { a: 'viertel'; weg: boolean; r: number } | { a: 'strasse'; weg: boolean; von: number; nach: number; fest: boolean; text: string; ok: boolean };
/** Bringt den Inhalt auf den neuen Stand und lässt Unverändertes stehen: So geht kein Klick verloren, während sich Zahlen ändern */
function gleiche(ziel: Element, html: string): void {
  const neu = document.createElement('template'); neu.innerHTML = html;
  const gleichArt = (a: Node, b: Node): boolean => a.nodeName === b.nodeName && (!(a instanceof Element) || a.getAttribute('data-a') === (b as Element).getAttribute('data-a'));
  const kinder = (a: Node, b: Node): void => {
    const alt = [...a.childNodes], soll = [...b.childNodes];
    soll.forEach((n, i) => {
      const q = alt[i];
      if (!q) a.appendChild(n);
      else if (!gleichArt(q, n)) a.replaceChild(n, q);
      else if (q instanceof Element) {
        const m = n as Element;
        for (const t of [...q.attributes]) if (!m.hasAttribute(t.name)) q.removeAttribute(t.name);
        for (const t of [...m.attributes]) if (q.getAttribute(t.name) !== t.value) q.setAttribute(t.name, t.value);
        kinder(q, m);
      } else if (q.nodeValue !== n.nodeValue) q.nodeValue = n.nodeValue;
    });
    for (const q of alt.slice(soll.length)) a.removeChild(q);
  };
  kinder(ziel, neu.content);
}
export interface Einst { ton: boolean; musik: boolean; guete: 'hoch' | 'mittel' | 'niedrig'; hilfe: boolean }
const TITEL: Record<Tafel, string> = { '': '', bauen: 'Bauen', leute: 'Siedler', betriebe: 'Waren und Werkzeug', heer: 'Heer', wetter: 'Wetter', ziel: 'Ziel der Partie', gebaeude: '', ort: '' };
const $ = <E extends HTMLElement>(id: string): E => document.getElementById(id) as E;
const KLEIN = (): boolean => innerWidth <= 640 || innerHeight <= 520;
export const istTouch = (): boolean => matchMedia('(pointer: coarse)').matches;
const zeitText = (takte: number): string => { const s = Math.max(0, Math.round(takte / 10)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

export class Spiel {
  w: Welt; ich = 0; szene: Szene; tempo = 1; pause = false; menueOffen = false;
  private tafel: Tafel = ''; private rubrik: Rubrik = 'holz'; private modus: Modus = null; private hinw: number[] = [];
  private rest = 0; private letzt = 0; private lebt = true; private uhrUi = 0; private uhrHinw = 0; private uhrKarte = 9; private uhrSich = 0;
  private halten = false; private html = new Map<string, string>(); private touch = istTouch();
  private alarmBis = 0; private warnung = 0; private endeGezeigt = false; private schrittWeg = false;
  private tasten = new Set<string>(); private kbild: ImageData | null = null; private maus = { x: 0, y: 0, da: false };
  private bildZeit = 0; private bildN = 0; private stufe = 0;
  private einst: Einst; private nachAussen: { menue: () => void; ende: (sieg: boolean) => void };
  private abbruch = new AbortController();
  private markt: T.Marktwahl & { g: number } = { g: 0, offen: '', gib: -1, nimm: -1, behalte: 20 };

  constructor(w: Welt, einst: Einst, nachAussen: { menue: () => void; ende: (sieg: boolean) => void }) {
    this.w = w; this.einst = einst; this.nachAussen = nachAussen;
    const alt = $('bild'), c = document.createElement('canvas'); c.id = 'bild'; c.tabIndex = 0; alt.replaceWith(c);
    const dpr = devicePixelRatio || 1, g = einst.guete;
    this.szene = new Szene(c, w, this.ich, { schatten: g === 'niedrig' ? 0 : g === 'mittel' ? 2048 : 4096, pixel: g === 'hoch' ? Math.min(2, Math.max(1.5, dpr)) : Math.min(dpr, g === 'mittel' ? 1.5 : 1), gras: g === 'niedrig' ? 0 : g === 'mittel' ? 130 : 240 });
    if (this.touch && innerWidth < 700) this.szene.kam.abstand = 40;
    $('ui').innerHTML = `
<div id="schilder"></div><div id="kopf"><div id="waren" class="kiste"></div><div id="zeit" class="kiste"><span id="jahr"></span><button data-a="pause0" id="kpause" aria-label="Pause">II</button><button data-a="tempo" id="ktempo" aria-label="Tempo">1×</button><button data-a="menue" aria-label="Menü">☰</button></div></div>
<div id="meld"></div><div id="schritt" class="kiste" hidden></div>
<div id="karte" class="kiste"><canvas></canvas></div>
<section id="tafel" class="kiste" hidden><header><h2 id="ttitel"></h2><button data-a="tafel:" aria-label="Schließen">×</button></header><div id="inhalt"></div></section>
<nav id="leiste" class="kiste">${([['bauen', 'w:hammer', 'Bauen'], ['leute', 'f:traeger', 'Siedler'], ['betriebe', 'w:korn', 'Waren'], ['heer', 'f:schwert', 'Heer'], ['wetter', 'g:schrein', 'Wetter'], ['ziel', 'g:grenzmal', 'Ziel']] as const).map(([a, b, t]) => `<button data-a="tafel:${a}" id="k${a}">${bild(b)}<span>${t}</span></button>`).join('')}</nav>
<div id="modus" class="kiste" hidden></div><div id="rahmen" hidden></div>`;
    this.eingabe(c);
    this.letzt = performance.now();
    requestAnimationFrame(this.bild);
    this.anzeige(true);
  }
  beende(): void { this.lebt = false; this.abbruch.abort(); this.szene.weg(); $('ui').innerHTML = '';
    const c = document.createElement('canvas'); c.id = 'bild'; $('bild').replaceWith(c); }

  // ---------- Takt ----------
  private bild = (jetzt: number): void => {
    if (!this.lebt) return;
    requestAnimationFrame(this.bild);
    const roh = (jetzt - this.letzt) / 1000, dt = Math.min(0.1, roh); this.letzt = jetzt;
    if (!this.pause && !this.menueOffen) {
      this.rest += dt * 10 * this.tempo;
      let n = 0;
      while (this.rest >= 1 && n < 12) { this.rest--; n++; this.takt(); }
      if (n >= 12) this.rest = 0;
    }
    this.tastatur(dt);
    if (this.modus?.a === 'bau') { this.uhrHinw -= dt; if (this.uhrHinw <= 0) this.rechneHinweise(); }
    this.szene.zeichne(dt, Math.min(1, this.rest));
    this.zeigeSchilder();
    this.uhrUi += dt; this.uhrKarte += dt; this.uhrSich += dt;
    if (this.uhrUi > 0.3) { this.uhrUi = 0; this.anzeige(); stimmung(this.w.winter() ? 1 : 0, this.szene.kam.weite, this.hoerweite()); }
    if (this.uhrKarte > 0.7) { this.uhrKarte = 0; this.maleKarte(); }
    if (this.uhrSich > 60) { this.uhrSich = 0; this.sichere(); }
    // Läuft es zäh, wird die Grafik schrittweise einfacher
    if (!document.hidden) { this.bildZeit += Math.min(roh, 0.5); this.bildN++; }
    if (this.bildN >= 90 || (this.bildZeit > 4 && this.bildN >= 8)) {
      const mittel = this.bildZeit / this.bildN; this.bildN = this.bildZeit = 0;
      if (mittel > 0.04 && this.stufe < 5) {
        this.stufe++;
        const grob = Math.min(1, devicePixelRatio || 1);
        if (this.stufe === 1 && this.szene.r.getPixelRatio() > grob) { this.szene.r.setPixelRatio(grob); this.szene.groesse(); } // zuerst nur die Auflösung
        else if (this.stufe <= 2) this.szene.grasAus();
        else if (this.stufe === 3) this.szene.schattenAus();
        else { this.szene.r.setPixelRatio(Math.max(0.7, this.szene.r.getPixelRatio() * 0.72)); this.szene.groesse(); }
      }
    }
  };
  private takt(): void {
    const w = this.w;
    w.schritt(); this.szene.merke();
    for (const e of w.ereignisse.splice(0)) { this.szene.ereignis(e); this.hoere(e); this.berichte(e); }
    const j = w.takt % JAHR;
    if (j === WINTER_AB - 600) this.melde('In einer Minute friert das Wasser zu', 'kalt');
    if (j === JAHR - 450) this.melde('Bald taut es: Runter vom Eis!', 'kalt');
    if (this.w.takt % 20 === 0) for (const id of this.szene.auswahl) { const u = w.einheiten.get(id); if (!u || u.innen) this.szene.auswahl.delete(id); }
    klangLage.winter = w.winter(); klangLage.kampf = w.takt < this.alarmBis;
    if (!this.endeGezeigt && (w.sieger >= 0 || w.voelker[this.ich]!.besiegt)) { this.endeGezeigt = true; const s = w.sieger === this.ich; geraeusch(s ? 'sieg' : 'ende'); this.sichere(); setTimeout(() => { if (this.lebt) this.nachAussen.ende(s); }, 1600); }
  }
  sichere(): boolean {
    try { localStorage.setItem('grenzstein.auto', speichere(this.w)); return true; } catch { return false; }
  }

  /** Was die Kamera gerade hören kann: Schweinehöfe, Wolfsbaue und das Ufer */
  private hoerweite(): { schwein: number; wolf: number; meer: number } {
    const w = this.w, k = this.szene.kam, fern = Math.min(1, 26 / k.weite), laut = (x: number, y: number, r: number): number => this.szene.sieht(Math.round(x), Math.round(y)) ? Math.max(0, 1 - Math.hypot(x - k.x, y - k.z) / r) * fern : 0;
    let schwein = 0, wolf = 0, nass = 0, n = 0;
    for (const g of w.gebaeude.values()) if (g.typ === 'schweinehof' && g.fertig) schwein = Math.max(schwein, laut(g.x, g.y, 14));
    for (const o of w.orte) if (o.art === 'wolf' && !o.leer) wolf = Math.max(wolf, laut(o.x, o.y, 24));
    for (let dy = -9; dy <= 9; dy += 3) for (let dx = -9; dx <= 9; dx += 3) {
      const x = Math.round(k.x + dx), y = Math.round(k.z + dy); n++;
      if (w.drin(x, y) && this.szene.sieht(x, y) && w.boden[w.i(x, y)]! <= FLACH) nass++;
    }
    return { schwein, wolf, meer: nass / n > 0.12 ? Math.min(0.9, (nass / n) * 1.6) * fern : 0 };
  }
  private hoere(e: Ereignis): void {
    if (e.t === 'frost' || e.t === 'tau' || e.t === 'wunder') { geraeusch(e.t); return; }
    if (e.x === 0 && e.y === 0 || e.t === 'ueberfall') return;
    const k = this.szene.kam, d = Math.hypot(e.x - k.x, e.y - k.z);
    if (d > k.weite * 0.9 + 6 || !this.szene.sieht(e.x, e.y)) return;
    if (e.t === 'fertig') { if (e.v === this.ich) geraeusch('fertig', 0.8); return; }
    geraeusch(e.t, Math.max(0, 1 - d / (k.weite * 0.9 + 6)) * Math.min(1, 26 / k.weite));
  }
  private berichte(e: Ereignis): void {
    const w = this.w, mein = e.v === this.ich;
    const alarm = (x: number, y: number): void => {
      if (w.takt > this.alarmBis) { this.melde('Wir werden angegriffen!', 'schlecht', x, y); geraeusch('alarm'); }
      this.alarmBis = w.takt + 250;
    };
    switch (e.t) {
      case 'fertig': if (mein && e.text === def('vogtei').name) this.melde('Neuer Ort gegründet. Wähle einen Vogt!', 'ruf', e.x, e.y); else if (mein) this.melde(`${e.text} fertig`, 'gut', e.x, e.y); break;
      case 'besetzt': if (mein) { this.melde(`${e.text} besetzt, dein Land wächst`, 'gut', e.x, e.y); geraeusch('gewinn'); } break;
      case 'erobert':
        if (mein) { this.melde(`${e.text} erobert!`, 'gut', e.x, e.y); geraeusch('gewinn'); }
        else if (e.n === this.ich) this.melde(`${e.text} verloren!`, 'schlecht', e.x, e.y);
        break;
      case 'brand': if (mein) this.melde('Ein Gebäude ist verloren', 'schlecht', e.x, e.y); break;
      case 'schlag': case 'pfeil': { const x = Math.round(e.x2 ?? e.x), y = Math.round(e.y2 ?? e.y); if (!mein && e.v >= 0 && w.land[w.i(x, y)] === this.ich) alarm(x, y); break; }
      case 'erkundet': if (mein) this.melde('Der Geologe ist hier fertig', '', e.x, e.y); break;
      case 'erkundschaftet': if (mein) this.melde('Der Kundschafter ist auf dem Heimweg', '', e.x, e.y); break;
      case 'entdeckt': if (mein) { this.melde(`Entdeckt: ${e.text}`, 'ruf', e.x, e.y); geraeusch('fertig'); } break;
      case 'fund': case 'dank': case 'lagerweg': if (mein) { this.melde(e.text!, 'gut', e.x, e.y); geraeusch('gewinn'); } break;
      case 'gabe': if (mein) this.melde(e.text!, 'gut', e.x, e.y); break;
      case 'bund': if (mein) { this.melde(`${e.text} ist jetzt dein Verbündeter!`, 'gut', e.x, e.y); geraeusch('gewinn'); } else if (w.entdeckt[w.i(e.x, e.y)]! & (1 << this.ich)) this.melde(`${e.text} hält jetzt zu ${w.voelker[e.v]!.name}`, 'schlecht', e.x, e.y); break;
      case 'raubzug': if (mein) { this.melde(e.text!, 'schlecht', e.x, e.y); geraeusch('alarm'); } break;
      case 'geraubt': if (mein) this.melde(e.text!, 'schlecht', e.x, e.y); break;
      case 'abgesteckt': if (mein) this.melde('Hier gibt es nichts mehr abzustecken', '', e.x, e.y); break;
      case 'vogt': case 'ort': if (mein) { this.melde(e.text!, 'gut', e.x, e.y); geraeusch('gewinn'); } break;
      case 'vogtwahl': if (mein) this.melde(`${e.text}: Neue Leute wollen Vogt werden`, 'ruf', e.x, e.y); break;
      case 'ausbau': if (mein) { this.melde(`${e.text} ist jetzt ${RANGNAME[e.n!]!.toLowerCase()}`, 'gut', e.x, e.y); geraeusch('fertig'); } break;
      case 'ueberfall': if (mein) { this.melde('Dein Händler wurde ausgeraubt!', 'schlecht', e.x, e.y); geraeusch('alarm'); } else if (e.n === this.ich) this.melde('Deine Soldaten haben einen Händler ausgeraubt', 'gut', e.x, e.y); break;
      case 'frost': this.melde('Das Wasser ist gefroren, das Eis trägt', 'kalt'); break;
      case 'tau': this.melde('Das Eis ist gebrochen', 'kalt'); break;
      case 'wunder': this.melde(`${w.voelker[e.v]!.name}: ${e.text}`, mein ? 'gut' : 'schlecht'); break;
      case 'marke': if (mein) { this.melde(`Meilenstein: ${e.text}`, 'gut'); geraeusch('gewinn'); } break;
      case 'zielda': case 'zielbald': {
        const mal = zielVon(w) === 'grenzmal', name = w.voelker[e.v]!.name, min = e.t === 'zielbald' ? 'einer Minute' : mal ? 'fünf Minuten' : 'zwei Minuten';
        this.melde(mein ? `${mal ? 'Dein Grenzmal steht' : 'Dein Volk lebt im Wohlstand'}. Sieg in ${min}!` : `${name}: ${mal ? 'Grenzmal steht' : 'Wohlstand erreicht'}. In ${min} ist die Partie verloren!`, mein ? 'gut' : 'schlecht', mal ? e.x : undefined, e.y);
        geraeusch(mein ? 'gewinn' : 'alarm'); break;
      }
      case 'ruf': this.melde(e.text!, 'ruf'); break;
      case 'zielweg': this.melde(mein ? 'Du hältst das Ziel nicht mehr' : `${w.voelker[e.v]!.name}: Ziel wieder verloren`, mein ? 'schlecht' : 'gut'); break;
      case 'besiegt': if (!mein) this.melde(`${e.text} ist besiegt!`, 'gut'); break;
    }
  }
  melde(t: string, art = '', x?: number, y?: number): void {
    const m = $('meld'); if (!m) return;
    for (const c of [...m.children]) if (c.textContent === t) c.remove();
    const b = document.createElement('button'); b.className = art; b.textContent = t;
    b.onclick = () => { if (x !== undefined) this.szene.kam.springe(x, y!, Math.min(this.szene.kam.abstand, 34)); b.remove(); };
    m.prepend(b);
    while (m.children.length > (innerHeight < 520 ? 2 : 4)) m.lastElementChild!.remove();
    setTimeout(() => b.remove(), art === 'ruf' ? 16000 : art === 'schlecht' ? 12000 : 7000);
  }
  befehl(b: Befehl, klang = 'klick'): boolean {
    const r = this.w.befehl(this.ich, b);
    if (r) { this.melde(r, 'schlecht'); geraeusch('nein'); } else geraeusch(klang);
    this.uhrUi = 1;
    return !r;
  }

  // ---------- Anzeige ----------
  private setze(id: string, h: string): void {
    if (this.html.get(id) === h) return;
    this.html.set(id, h);
    gleiche($(id), h);
  }
  private anzeige(sofort = false): void {
    if (this.halten && !sofort) return;
    const w = this.w, j = w.takt % JAHR;
    this.setze('waren', T.kopfWaren(w, this.ich));
    const f = j / JAHR, wa = WINTER_AB / JAHR, U = 2 * Math.PI * 15;
    this.setze('jahr', `<svg viewBox="0 0 38 38" width="38" height="38"><title>${this.jahresText()}</title><g fill="none" stroke-width="5" transform="rotate(-90 19 19)"><circle cx="19" cy="19" r="15" stroke="#7fae48" stroke-dasharray="${U * wa * 0.72} ${U}"/><circle cx="19" cy="19" r="15" stroke="#d9903a" stroke-dasharray="${U * wa * 0.28} ${U}" stroke-dashoffset="${-U * wa * 0.72}"/><circle cx="19" cy="19" r="15" stroke="#8fd0e6" stroke-dasharray="${U * (1 - wa)} ${U}" stroke-dashoffset="${-U * wa}"/></g><g transform="rotate(${Math.round(f * 360)} 19 19)"><path d="M19 1.5 L22.5 12 L19 10 L15.5 12Z" fill="#fff"/></g></svg>`);
    $('ktempo').textContent = this.tempo + '×'; $('kpause').classList.toggle('an', this.pause);
    document.body.classList.toggle('offen', !!this.tafel); document.body.classList.toggle('bautnun', !!this.modus);
    for (const t of ['bauen', 'leute', 'betriebe', 'heer', 'wetter', 'ziel']) $('k' + t).classList.toggle('an', this.tafel === t);
    const ta = $('tafel');
    ta.hidden = !this.tafel || !!this.modus && KLEIN();
    if (this.tafel) {
      let h = '', titel = TITEL[this.tafel];
      switch (this.tafel) {
        case 'bauen': { const s = this.schritt(); h = T.bauen(w, this.ich, this.rubrik, s?.st.naechst ?? ''); break; }
        case 'leute': h = T.leute(w, this.ich); break;
        case 'betriebe': h = T.betriebe(w, this.ich); break;
        case 'heer': h = T.heer(w, this.ich, this.szene.auswahl, this.modus?.a === 'rahmen', this.touch); break;
        case 'wetter': h = T.wetter(w, this.ich, this.jahresText()); break;
        case 'ziel': h = T.ziel(w, this.ich); break;
        case 'ort': { const o = w.orte.find((q) => q.id === this.szene.gewaehltOrt); if (!o || o.leer) { this.oeffne(''); return; } h = T.wildnis(w, this.ich, o, this.szene.auswahl.size); titel = o.name; break; }
        case 'gebaeude': { const g = w.gebaeude.get(this.szene.gewaehlt); if (!g) { this.oeffne(''); return; } h = T.gebaeude(w, this.ich, g, this.szene.auswahl.size, this.marktwahl(g)); titel = def(g.typ).name; break; }
      }
      this.setze('ttitel', titel); this.setze('inhalt', h);
    }
    const hof = this.tafel === 'gebaeude' ? w.gebaeude.get(this.szene.gewaehlt) : undefined;
    this.szene.gel.bodenSicht = (this.modus?.a === 'bau' && this.modus.typ === 'hof') || (hof?.typ === 'hof' && hof.v === this.ich);
    // Viertel zeigen, wenn es um Häuser oder Schmuck geht
    const um = this.modus?.a === 'bau' ? def(this.modus.typ).art : this.tafel === 'gebaeude' && hof?.v === this.ich ? def(hof.typ).art : '';
    this.szene.gel.viertelSicht = this.modus?.a === 'viertel' || um === 'haus' || um === 'zier' ? this.ich + 1 : 0;
    this.zeigeSchritt();
    this.zeigeModus();
  }
  /** Der Entwurf des Tauschauftrags zum gewählten Marktplatz */
  private marktwahl(g: { id: number; handel?: { gib: number; nimm: number; behalte: number } }): T.Marktwahl {
    if (this.markt.g !== g.id) this.markt = { g: g.id, offen: '', ...(g.handel ?? { gib: -1, nimm: -1, behalte: 20 }) };
    return this.markt;
  }
  private setzeMarkt(): void {
    const m = this.markt;
    if (tausch(m.gib, m.nimm)) this.befehl({ a: 'handel', g: m.g, gib: m.gib, nimm: m.nimm, behalte: m.behalte });
    else { geraeusch('klick'); this.w.befehl(this.ich, { a: 'handel', g: m.g, gib: -1, nimm: -1, behalte: 0 }); }
    this.anzeige(true);
  }
  private jahresText(): string {
    const w = this.w, j = w.takt % JAHR;
    if (w.takt < w.tauBis) return `Tauwetter noch ${zeitText(w.tauBis - w.takt)}`;
    if (!w.winter() && w.takt < w.frostBis) return `Frost noch ${zeitText(w.frostBis - w.takt)}`;
    return w.winter() ? `Winter. Tauwetter in ${zeitText(JAHR - j)}` : `${j > WINTER_AB * 0.72 ? 'Herbst' : 'Sommer'}. Winter in ${zeitText(WINTER_AB - j)}`;
  }
  private schrittNr = 0;
  private schritt(): { nr: number; s: (typeof SCHRITTE)[number]; st: ReturnType<typeof stand> } | null {
    while (this.schrittNr < SCHRITTE.length) {
      const s = SCHRITTE[this.schrittNr]!, st = stand(this.w, this.ich, s);
      if (!st.fertig) return this.einst.hilfe && !this.schrittWeg ? { nr: this.schrittNr, s, st } : null;
      this.schrittNr++;
    }
    return null;
  }
  private zeigeSchritt(): void {
    const e = $('schritt'), q = this.schritt(), k = kapitelVon(this.w);
    if (k) {
      // Im Feldzug steht hier der Auftrag, dazu der nächste kleine Schritt
      e.hidden = this.schrittWeg || this.w.sieger >= 0; if (e.hidden) return;
      const l = aufgabenStand(this.w), rest = k.frist ? k.frist.takt - this.w.takt : 0;
      const tipp = this.w.einst.kapitel === 0 && q?.st.naechst ? `<button class="haupt" data-a="bau:${q.st.naechst}">${def(q.st.naechst).name} setzen</button>` : '';
      this.setze('schritt', `<h3>${k.titel}<button data-a="schrittweg" aria-label="Auftrag ausblenden">×</button></h3>${l.length ? `<ul>${l.map((t) => `<li class="${t.ist >= t.soll ? 'gutt' : ''}"><span>${t.name}</span><b>${Math.min(t.ist, t.soll)} / ${t.soll}</b></li>`).join('')}</ul>` : `<p>${k.auftrag}</p>`}${rest > 0 ? `<p class="${rest < 1800 ? 'warn' : 'leise'}">Noch ${zeitText(rest)} Zeit</p>` : ''}${tipp}`);
      return;
    }
    e.hidden = !q;
    if (!q) return;
    const { s, st, nr } = q;
    this.setze('schritt', `<h3>${nr + 1}/${SCHRITTE.length} ${s.titel}<button data-a="schrittweg" aria-label="Erste Schritte ausblenden">×</button></h3><p>${s.text}</p>${st.imBau ? '<p class="gutt" style="margin:0">Wird gebaut …</p>' : st.naechst ? `<button class="haupt" data-a="bau:${st.naechst}">${def(st.naechst).name} setzen</button>` : `<button class="haupt" data-a="${s.aktion}">${s.knopf}</button>`}`);
  }
  private zeigeModus(): void {
    const m = this.modus, e = $('modus');
    e.hidden = !m;
    if (!m) return;
    const weg = '<button data-a="abbruch">Abbrechen</button>';
    if (m.a === 'bau') this.setze('modus', `<span class="${m.fest && m.grund ? 'warn' : ''}">${m.fest && m.grund ? m.grund : def(m.typ).name + (this.touch ? ': Platz antippen' : ': Platz anklicken')}${m.typ === 'hof' && m.fest && !m.grund ? `. Boden: ${gueteName(gueteUm(this.w, m.x + 1, m.y + 1))}` : ''}</span>${this.touch && m.fest && !m.grund ? '<button class="haupt" data-a="setzen">Bauen</button>' : ''}${weg}`);
    else if (m.a === 'strasse') this.setze('modus', `<span class="${m.ok ? '' : 'warn'}">${m.text}</span>${this.touch && m.fest && m.ok ? `<button class="haupt" data-a="setzen">${m.weg ? 'Entfernen' : 'Bauen'}</button>` : ''}${weg}`);
    else if (m.a === 'viertel') { const n = viertelFelder(this.w, this.ich); this.setze('modus', `<span>${m.weg ? 'Über das Viertel wischen, um es zu löschen' : 'Wohnviertel malen: Maus gedrückt halten'}. ${n} Felder</span><button data-a="pinsel:-1" aria-label="Pinsel kleiner">−</button><button data-a="pinsel:1" aria-label="Pinsel größer">+</button><button class="haupt" data-a="abbruch">Fertig</button>`); }
    else if (m.a === 'ort') this.setze('modus', `<span>Neues Arbeitsgebiet zeigen</span>${weg}`);
    else if (m.a === 'sende') this.setze('modus', `<span>${m.beruf === 'geologe' ? 'Wo im Gebirge soll der Geologe suchen?' : m.beruf === 'kundschafter' ? 'Wohin soll der Kundschafter gehen?' : 'Wo soll der Grenzgänger abstecken?'}</span>${weg}`);
    else this.setze('modus', `<span>Mit dem Finger um die Soldaten ziehen</span>${weg}`);
  }
  private oeffne(t: Tafel): void {
    if (t !== 'gebaeude') this.szene.gewaehlt = 0;
    if (this.tafel !== t) { this.html.delete('inhalt'); $('inhalt').scrollTop = 0; }
    this.tafel = t; this.anzeige(true);
  }

  /** Ortsnamen über den Vogteien */
  private schilder = new Map<number, HTMLElement>();
  private zeigeSchilder(): void {
    const w = this.w, box = $('schilder'), da = new Set<number>();
    for (const g of w.gebaeude.values()) {
      if (!g.dorf || (g.v !== this.ich && !this.szene.sieht(g.tx, g.ty))) continue;
      const p = this.szene.bildpunkt(g.x + 1, g.y + 1, this.szene.hoeheVon(g) + 0.1);
      if (!p.vorn || p.x < -90 || p.y < -30 || p.x > innerWidth + 90 || p.y > innerHeight + 30) continue;
      da.add(g.id);
      let e = this.schilder.get(g.id);
      if (!e) { e = document.createElement('div'); this.schilder.set(g.id, e); box.append(e); e.style.setProperty('--f', w.voelker[g.v]!.farbe); }
      const t = `${g.dorf.name}${g.v === this.ich && !g.dorf.vogt && g.dorf.wahl.length ? ' (Vogt wählen)' : ''}`;
      if (e.textContent !== t) e.textContent = t;
      e.style.transform = `translate(${Math.round(p.x)}px,${Math.round(p.y)}px) translate(-50%,-100%)`;
    }
    for (const o of w.orte) {
      if (o.leer || o.art !== 'dorf' || !this.szene.sieht(o.x, o.y)) continue;
      const p = this.szene.bildpunkt(o.x, o.y - 1, 2.2); if (!p.vorn || p.x < -90 || p.y < -30 || p.x > innerWidth + 90 || p.y > innerHeight + 30) continue;
      da.add(-o.id); let e = this.schilder.get(-o.id);
      if (!e) { e = document.createElement('div'); this.schilder.set(-o.id, e); box.append(e); e.textContent = o.name; }
      e.style.setProperty('--f', o.freund >= 0 ? w.voelker[o.freund]!.farbe : '#d9c9a2');
      e.style.transform = `translate(${Math.round(p.x)}px,${Math.round(p.y)}px) translate(-50%,-100%)`;
    }
    for (const [id, e] of this.schilder) if (!da.has(id)) { e.remove(); this.schilder.delete(id); }
  }

  // ---------- Bauen ----------
  private beginneBau(typ: Typ): void {
    this.modus = { a: 'bau', typ, x: 0, y: 0, grund: '', fest: false };
    this.rubrik = def(typ).rubrik; this.rechneHinweise();
    if (this.maus.da) this.zieheBau(this.maus.x, this.maus.y);
    if (!this.hinw.length) this.melde(def(typ).art === 'mine' ? 'Dafür brauchst du Gebirge in deinem Land' : 'Dafür ist in deinem Land gerade kein Platz', 'schlecht');
    this.anzeige(true);
  }
  private rechneHinweise(): void {
    if (this.modus?.a !== 'bau') return;
    this.uhrHinw = 1.2;
    const w = this.w, l: number[] = [];
    for (let k = 0; k < w.n; k++) if (w.land[k] === this.ich && !w.bauplatz(this.modus.typ, this.ich, k % w.b, (k / w.b) | 0)) l.push(k);
    this.hinw = l;
    this.szene.setzeHinweise(this.modus.typ, l);
  }
  private zieheBau(px: number, py: number): void {
    const m = this.modus;
    if (m?.a !== 'bau') return;
    const p = this.szene.punkt(px, py);
    if (!p) return;
    const d = def(m.typ), w = this.w, fx = p.x - (d.b - 1) / 2, fy = p.y - (d.t - 1) / 2;
    let best = -1, bd = this.touch ? 3.2 : 1.7;
    for (const k of this.hinw) { const q = Math.hypot((k % w.b) - fx, ((k / w.b) | 0) - fy); if (q < bd) { bd = q; best = k; } }
    if (best >= 0) { m.x = best % w.b; m.y = (best / w.b) | 0; } else { m.x = Math.round(fx); m.y = Math.round(fy); }
    m.grund = w.bauplatz(m.typ, this.ich, m.x, m.y); m.fest = true;
    this.szene.setzeGeist(m.typ, m.x, m.y, !m.grund);
    this.zeigeModus();
  }
  private setzeBau(weiter: boolean): void {
    const m = this.modus;
    if (m?.a !== 'bau' || !m.fest) return;
    if (!this.befehl({ a: 'bauen', typ: m.typ, x: m.x, y: m.y }, 'setzen')) return;
    if (weiter) { m.fest = false; this.szene.setzeGeist(null); this.rechneHinweise(); } else this.brichAb();
  }
  private beginneStrasse(weg: boolean): void {
    this.modus = { a: 'strasse', weg, von: -1, nach: -1, fest: false, ok: true, text: weg ? 'Wo beginnt das Stück?' : 'Wo beginnt die Straße?' };
    this.szene.setzeGeist(null); this.szene.setzeVerlauf([]); this.anzeige(true);
  }
  /** Feld unter dem Zeiger; auf Gebäuden zählt ihr Eingang */
  private strassenfeld(px: number, py: number): number {
    const p = this.szene.punkt(px, py, true), g = p?.g ? this.w.gebaeude.get(p.g) : null;
    return !p ? -1 : g ? this.w.i(g.tx, g.ty) : this.w.i(Math.max(0, Math.min(this.w.b - 1, Math.round(p.x))), Math.max(0, Math.min(this.w.h - 1, Math.round(p.y))));
  }
  private zieheStrasse(px: number, py: number): void {
    const m = this.modus;
    if (m?.a !== 'strasse' || m.von < 0) return;
    const k = this.strassenfeld(px, py);
    if (k < 0 || k === m.nach) return;
    const w = this.w, l = strassenVerlauf(w, this.ich, m.von, k, m.weg);
    m.nach = k; m.fest = true;
    this.szene.setzeVerlauf(l ?? [m.von]);
    if (!l) { m.ok = false; m.text = m.weg ? 'Hier liegt keine zusammenhängende Straße' : 'Hier geht keine Straße entlang'; }
    else if (m.weg) { m.ok = true; m.text = `${l.length} Felder`; }
    else { const n = neueFelder(w, l).length; m.ok = n > 0; m.text = n ? `${n} Felder, ${strassenPreis(n)} Stein${strassenPreis(n) === 1 ? '' : 'e'}` : 'Hier liegt schon eine Straße'; }
    this.zeigeModus();
  }
  private setzeStrasse(): void {
    const m = this.modus;
    if (m?.a !== 'strasse' || !m.fest) return;
    if (!m.ok) { this.melde(m.text, 'schlecht'); geraeusch('nein'); return; }
    if (!this.befehl({ a: 'strasse', von: m.von, nach: m.nach, weg: m.weg }, 'setzen')) return;
    // Weiter vom Ende aus, so entsteht ein Netz ohne neue Anwahl
    if (m.weg) this.beginneStrasse(true);
    else { m.von = m.nach; m.nach = -1; m.fest = false; m.text = 'Weiter bis wohin?'; this.szene.setzeVerlauf([m.von]); this.zeigeModus(); }
  }
  private tippeStrasse(px: number, py: number, touch: boolean): void {
    const m = this.modus, k = this.strassenfeld(px, py);
    if (m?.a !== 'strasse' || k < 0) return;
    if (m.von < 0) {
      if (!strassenVerlauf(this.w, this.ich, k, k, m.weg)) { this.melde(m.weg ? 'Hier liegt keine Straße von dir' : 'Hier geht keine Straße', 'schlecht'); geraeusch('nein'); return; }
      m.von = k; m.text = 'Und bis wohin?'; this.szene.setzeVerlauf([k]); geraeusch('klick'); this.zeigeModus(); return;
    }
    const alt = m.nach;
    this.zieheStrasse(px, py);
    if (!touch || alt === k) this.setzeStrasse(); else geraeusch(m.ok ? 'klick' : 'nein');
  }
  private beginneViertel(weg: boolean): void {
    this.modus = { a: 'viertel', weg, r: 2 };
    this.szene.setzeGeist(null); if (this.maus.da) this.zeigePinsel(this.maus.x, this.maus.y); this.anzeige(true);
  }
  private zeigePinsel(px: number, py: number): { x: number; y: number } | null {
    const m = this.modus, p = m?.a === 'viertel' ? this.szene.punkt(px, py) : null;
    this.szene.setzePinsel(p ? Math.round(p.x) : -1, p ? Math.round(p.y) : -1, m?.a === 'viertel' ? m.r + 0.5 : 0);
    return p;
  }
  /** Ein Tupfer; beim Ziehen folgt einer dem anderen */
  private male(px: number, py: number, laut: boolean): void {
    const m = this.modus, p = this.zeigePinsel(px, py);
    if (m?.a !== 'viertel' || !p) return;
    const r = this.w.befehl(this.ich, { a: 'viertel', x: Math.round(p.x), y: Math.round(p.y), r: m.r, weg: m.weg });
    if (laut) { if (r) { this.melde(r, 'schlecht'); geraeusch('nein'); } else geraeusch('setzen'); }
    this.zeigeModus();
  }
  private brichAb(): void {
    this.modus = null; this.szene.setzePinsel(-1, -1, 0); this.szene.setzeGeist(null); $('rahmen').hidden = true;
    this.szene.setzeHinweise('holzfaeller', []); this.anzeige(true);
  }

  // ---------- Knöpfe ----------
  private knopf(a: string): void {
    const t = a.split(':'), id = Number(t[1]), w = this.w, sz = this.szene;
    switch (t[0]) {
      case 'tafel': geraeusch('klick'); if (this.modus) this.brichAb(); this.oeffne(this.tafel === t[1] ? '' : t[1] as Tafel); break;
      case 'rubrik': geraeusch('klick'); this.rubrik = t[1] as Rubrik; this.anzeige(true); break;
      case 'bau': geraeusch('klick'); if (KLEIN()) this.tafel = ''; this.beginneBau(t[1] as Typ); break;
      case 'setzen': if (this.modus?.a === 'strasse') this.setzeStrasse(); else this.setzeBau(false); break;
      case 'strasse': geraeusch('klick'); if (KLEIN()) this.tafel = ''; this.beginneStrasse(id === 1); break;
      case 'viertel': geraeusch('klick'); if (KLEIN()) this.tafel = ''; this.beginneViertel(id === 1); break;
      case 'pinsel': if (this.modus?.a === 'viertel') { geraeusch('klick'); this.modus.r = Math.max(1, Math.min(4, this.modus.r + id)); } break;
      case 'vogt': this.befehl({ a: 'vogt', g: id, i: Number(t[2]) }, 'gewinn'); break;
      case 'hof': this.befehl({ a: 'hof', g: id, art: Number(t[2]) }, 'setzen'); break;
      case 'hwahl': geraeusch('klick'); this.markt.offen = this.markt.offen === t[1] ? '' : t[1] as 'gib' | 'nimm'; this.anzeige(true); break;
      case 'hware': {
        const m = this.markt; if (!m.offen) break;
        m[m.offen] = id;
        if (m.offen === 'gib' && !tausch(m.gib, m.nimm)) m.nimm = -1;
        m.offen = m.nimm < 0 ? 'nimm' : m.gib < 0 ? 'gib' : '';
        this.setzeMarkt(); break;
      }
      case 'hbehalte': this.markt.behalte = Math.max(0, Math.min(200, this.markt.behalte + id)); this.setzeMarkt(); break;
      case 'anbau': this.befehl({ a: 'anbau', g: id, art: Number(t[2]) }); break;
      case 'geleit': { const g = w.gebaeude.get(id); if (g) this.befehl({ a: 'geleit', g: id, n: (g.geleit ?? 0) + Number(t[2]) }); break; }
      case 'kueste': { const g = w.gebaeude.get(id), k = g ? kuestenStueck(w, g) : -1; if (g && k >= 0 && this.befehl({ a: 'strasse', von: w.i(g.tx, g.ty), nach: k, weg: false }, 'setzen')) this.melde('Die Straße zur Küste ist geplant', 'gut'); break; }
      case 'haus': this.markt.gib = this.markt.nimm = -1; this.markt.offen = ''; this.setzeMarkt(); break;
      case 'abbruch': this.brichAb(); break;
      case 'pause0': this.pause = !this.pause; this.anzeige(true); break;
      case 'tempo': this.tempo = this.tempo >= 4 ? 1 : this.tempo * 2; this.anzeige(true); break;
      case 'menue': this.nachAussen.menue(); break;
      case 'schrittweg': this.schrittWeg = true; this.anzeige(true); break;
      case 'vorrang': this.befehl({ a: 'vorrang', g: id }); break;
      case 'pause': this.befehl({ a: 'pause', g: id }); break;
      case 'abriss': if (this.befehl({ a: 'abreissen', g: id }, 'abriss')) this.oeffne(''); break;
      case 'ort': this.modus = { a: 'ort', g: id }; this.anzeige(true); break;
      case 'besatzung': this.befehl({ a: 'besatzung', g: id, s: Number(t[2]), b: Number(t[3]) }); break;
      case 'ausbildung': this.befehl({ a: 'ausbildung', stufe: id }); break;
      case 'auto': this.befehl({ a: 'auto', an: !w.voelker[this.ich]!.auto }); break;
      case 'werkzeug': this.befehl({ a: 'werkzeug', w: id, n: Number(t[2]) }); break;
      case 'spez': this.befehl({ a: 'spezialist', beruf: t[1] as Beruf, n: Number(t[2]) as 1 | -1 }); break;
      case 'sende': {
        if (![...w.einheiten.values()].some((u) => u.v === this.ich && u.beruf === t[1])) { this.melde(`Du hast keinen ${BERUFE[t[1] as Beruf].name}. Bilde unter Siedler einen aus.`, 'schlecht'); break; }
        if (KLEIN()) this.tafel = '';
        this.modus = { a: 'sende', beruf: t[1] as Beruf }; this.anzeige(true); break;
      }
      case 'hin': {
        const o = w.orte.find((q) => q.id === id), l = [...w.einheiten.values()].filter((u) => u.v === this.ich && u.beruf === 'kundschafter');
        if (!l.length) { this.melde('Du hast keinen Kundschafter. Bilde unter Siedler einen aus.', 'schlecht'); break; }
        if (o && this.befehl({ a: 'schicke', ids: [l[0]!.id], x: o.x, y: o.y, frei: false }, 'befehl')) sz.zeige(o.x, o.y, 0xffe27a);
        break;
      }
      case 'schenken': if (this.befehl({ a: 'schenken', o: id }, 'befehl')) this.melde('Träger sind unterwegs', 'gut'); break;
      case 'jagen': this.jage(id); break;
      case 'zeig': { const g = w.gebaeude.get(id); if (g) { sz.kam.springe(g.tx, g.ty, Math.min(sz.kam.abstand, 30)); sz.gewaehlt = id; this.oeffne('gebaeude'); } break; }
      case 'waehle': {
        geraeusch('klick');
        const s = (u: Einheit): boolean => u.v === this.ich && istSoldat(u.beruf) && !u.innen;
        sz.auswahl.clear();
        if (t[1] === 'sicht') sz.einheitenIm(0, 0, innerWidth, innerHeight, s).forEach((i) => sz.auswahl.add(i));
        else if (t[1] !== 'keine') for (const u of w.einheiten.values()) if (s(u) && (t[1] === 'alle' || u.beruf === t[1])) sz.auswahl.add(u.id);
        if (t[1] !== 'keine' && !sz.auswahl.size) this.melde('Gerade ist kein Soldat im Feld');
        this.anzeige(true); break;
      }
      case 'rahmen': this.modus = this.modus?.a === 'rahmen' ? null : { a: 'rahmen' }; this.anzeige(true); break;
      case 'halt': this.befehl({ a: 'halt', ids: [...sz.auswahl] }); break;
      case 'angriff': {
        let ids = [...sz.auswahl];
        if (!ids.length) ids = [...w.einheiten.values()].filter((u) => u.v === this.ich && istSoldat(u.beruf) && !u.innen).map((u) => u.id);
        const g = w.gebaeude.get(id);
        if (g && this.befehl({ a: 'angreifen', ids, g: id }, 'befehl')) { sz.zeige(g.tx, g.ty, 0xff5a3a); this.melde(`${ids.length} Soldaten rücken aus`, 'gut'); }
        break;
      }
      case 'hauptmann': this.befehl({ a: 'hauptmann' }, 'gewinn'); break;
      case 'wunder': this.befehl({ a: 'wunder', id: t[1]! }); break;
    }
  }

  /** Schickt die Auswahl gegen eine Bande, ohne Auswahl die nächsten freien Soldaten */
  private jage(id: number): void {
    const sz = this.szene, w = this.w, o = w.orte.find((q) => q.id === id); if (!o) return;
    let ids = [...sz.auswahl];
    if (!ids.length) ids = [...w.einheiten.values()].filter((u) => u.v === this.ich && istSoldat(u.beruf) && !u.innen && !u.tun && !u.feind && !u.geleit).sort((a, b) => Math.hypot(a.x - o.x, a.y - o.y) - Math.hypot(b.x - o.x, b.y - o.y)).slice(0, 14).map((u) => u.id);
    if (this.befehl({ a: 'jagen', ids, o: id }, 'befehl')) { sz.zeige(o.x, o.y, 0xff5a3a); this.melde(`${ids.length} Soldaten ziehen los`, 'gut', o.x, o.y); }
  }

  // ---------- Zeiger und Tasten ----------
  private schickeZu(px: number, py: number): void {
    const sz = this.szene, w = this.w, ids = [...sz.auswahl];
    const f = sz.einheitBei(px, py, 20, (u) => u.v !== this.ich), p = sz.punkt(px, py, true);
    if (!p) return;
    const g = p.g ? w.gebaeude.get(p.g) : undefined, wild = g ? null : sz.ortBei(px, py);
    if (wild?.bande) { this.jage(wild.id); return; }
    if (g && g.v !== this.ich && w.istWehr(g) && g.fertig) { if (this.befehl({ a: 'angreifen', ids, g: g.id }, 'befehl')) sz.zeige(g.tx, g.ty, 0xff5a3a); return; }
    const x = Math.round(f ? f.x : g ? g.tx : p.x), y = Math.round(f ? f.y : g ? g.ty : p.y);
    if (this.befehl({ a: 'schicke', ids, x, y, frei: true }, 'befehl')) sz.zeige(x, y, f ? 0xff5a3a : 0xa8ff8a);
  }
  private tippe(px: number, py: number, touch: boolean, dazu: boolean): void {
    const sz = this.szene, w = this.w, m = this.modus;
    if (m?.a === 'bau') {
      const alt = m.fest ? m.x + ':' + m.y : '';
      this.zieheBau(px, py);
      if (!touch || (alt === m.x + ':' + m.y && !m.grund)) this.setzeBau(dazu); else geraeusch(m.grund ? 'nein' : 'klick');
      return;
    }
    if (m?.a === 'strasse') { this.tippeStrasse(px, py, touch); return; }
    if (m?.a === 'viertel') { this.male(px, py, true); return; }
    if (m && m.a !== 'rahmen') {
      const p = sz.punkt(px, py);
      if (!p) return;
      const x = Math.round(p.x), y = Math.round(p.y);
      if (m.a === 'ort') this.befehl({ a: 'arbeitsort', g: m.g, x, y }, 'befehl');
      else {
        const l = [...w.einheiten.values()].filter((u) => u.v === this.ich && u.beruf === m.beruf), u = l.find((q) => !q.tun) ?? l[0];
        if (u) this.befehl({ a: 'schicke', ids: [u.id], x, y, frei: false }, 'befehl');
      }
      sz.zeige(x, y, 0xffe27a); this.brichAb();
      return;
    }
    const u = sz.einheitBei(px, py, touch ? 26 : 18, (q) => q.v === this.ich && istSoldat(q.beruf));
    if (u) {
      if (!dazu && !touch) sz.auswahl.clear();
      if (sz.auswahl.has(u.id)) { if (touch) for (const q of w.einheiten.values()) if (q.v === this.ich && istSoldat(q.beruf) && !q.innen && Math.hypot(q.x - u.x, q.y - u.y) < 7) sz.auswahl.add(q.id); } else sz.auswahl.add(u.id);
      geraeusch('klick'); this.oeffne('heer');
      return;
    }
    if (touch && sz.auswahl.size) {
      const p = sz.punkt(px, py, true), g = p?.g ? w.gebaeude.get(p.g) : null;
      if (!g || g.v !== this.ich) { this.schickeZu(px, py); return; }
    }
    const p = sz.punkt(px, py, true);
    if (p?.g) { geraeusch('klick'); sz.gewaehlt = p.g; this.html.delete('inhalt'); this.oeffne('gebaeude'); return; }
    const o = sz.ortBei(px, py);
    if (o) { geraeusch('klick'); sz.gewaehltOrt = o.id; this.html.delete('inhalt'); this.oeffne('ort'); return; }
    if (!dazu) sz.auswahl.clear();
    if (this.tafel === 'gebaeude' || this.tafel === 'ort' || this.tafel === 'heer' || KLEIN()) this.oeffne(''); else this.anzeige(true);
  }

  private eingabe(c: HTMLCanvasElement): void {
    const o = { signal: this.abbruch.signal }, ui = $('ui'), kam = this.szene.kam;
    ui.addEventListener('pointerdown', () => { this.halten = true; }, { ...o, capture: true });
    for (const t of ['pointerup', 'pointercancel']) window.addEventListener(t, () => setTimeout(() => { this.halten = false; }, 60), { ...o, capture: true });
    ui.addEventListener('click', (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-a]'); if (b && !this.menueOffen) { this.halten = false; this.knopf(b.dataset.a!); b.blur(); } }, o);
    ui.addEventListener('input', (e) => { const r = e.target as HTMLInputElement; if (r.dataset.r === 'waffen') this.w.befehl(this.ich, { a: 'waffen', anteil: 1 - Number(r.value) / 100 }); }, o);

    const zeiger = new Map<number, { x: number; y: number; x0: number; y0: number; t: number; art: 'schieben' | 'rahmen' | 'knopf' | 'malen'; b: number; weit: boolean }>();
    let zwei: { d: number; w: number } | null = null;
    c.addEventListener('contextmenu', (e) => e.preventDefault(), o);
    c.addEventListener('pointerdown', (e) => {
      c.setPointerCapture(e.pointerId); c.focus({ preventScroll: true });
      this.touch = e.pointerType === 'touch';
      const malt = this.modus?.a === 'viertel' && e.button === 0;
      const rahmen = this.modus?.a === 'rahmen' || (!this.touch && e.button === 0 && !this.modus);
      zeiger.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), art: malt ? 'malen' : rahmen ? 'rahmen' : 'schieben', b: e.button, weit: false });
      if (zeiger.size === 2) { const [a, b] = [...zeiger.values()]; zwei = { d: Math.hypot(a!.x - b!.x, a!.y - b!.y), w: Math.atan2(a!.y - b!.y, a!.x - b!.x) }; for (const q of zeiger.values()) { q.weit = true; q.art = 'schieben'; } $('rahmen').hidden = true; }
    }, o);
    c.addEventListener('pointermove', (e) => {
      this.maus = { x: e.clientX, y: e.clientY, da: e.pointerType !== 'touch' };
      const z = zeiger.get(e.pointerId);
      if (!z) { if (this.modus?.a === 'bau') this.zieheBau(e.clientX, e.clientY); else if (this.modus?.a === 'strasse') this.zieheStrasse(e.clientX, e.clientY); else if (this.modus?.a === 'viertel') this.zeigePinsel(e.clientX, e.clientY); return; }
      const dx = e.clientX - z.x, dy = e.clientY - z.y;
      z.x = e.clientX; z.y = e.clientY;
      if (!z.weit && Math.hypot(z.x - z.x0, z.y - z.y0) > (this.touch ? 10 : 5)) z.weit = true;
      if (!z.weit) return;
      if (zeiger.size >= 2 && zwei) {
        const [a, b] = [...zeiger.values()], d = Math.hypot(a!.x - b!.x, a!.y - b!.y), w = Math.atan2(a!.y - b!.y, a!.x - b!.x);
        kam.zoome(zwei.d / Math.max(20, d));
        let dw = w - zwei.w; dw = Math.atan2(Math.sin(dw), Math.cos(dw)); kam.dreh += dw;
        zwei = { d, w };
        const p = kam.proPunkt(c.clientHeight) / 2; kam.schiebe(-dx * p, -dy * p * 1.25);
      } else if (z.art === 'malen') this.male(z.x, z.y, false);
      else if (z.art === 'rahmen') {
        const r = $('rahmen'); r.hidden = false;
        Object.assign(r.style, { left: Math.min(z.x0, z.x) + 'px', top: Math.min(z.y0, z.y) + 'px', width: Math.abs(z.x - z.x0) + 'px', height: Math.abs(z.y - z.y0) + 'px' });
      } else { const p = kam.proPunkt(c.clientHeight); kam.schiebe(-dx * p, -dy * p * 1.25); }
    }, o);
    const los = (e: PointerEvent): void => {
      const z = zeiger.get(e.pointerId);
      if (!z) return;
      zeiger.delete(e.pointerId); if (zeiger.size < 2) zwei = null;
      $('rahmen').hidden = true;
      if (e.type === 'pointercancel') return;
      if (z.art === 'rahmen' && z.weit) {
        const l = this.szene.einheitenIm(z.x0, z.y0, z.x, z.y, (u) => u.v === this.ich && istSoldat(u.beruf));
        if (!e.shiftKey) this.szene.auswahl.clear();
        l.forEach((i) => this.szene.auswahl.add(i));
        if (this.modus) this.modus = null;
        if (l.length) { geraeusch('klick'); this.oeffne('heer'); } else this.anzeige(true);
        return;
      }
      if (z.weit) return;
      if (z.b === 2) { if (this.modus) this.brichAb(); else if (this.szene.auswahl.size) this.schickeZu(z.x, z.y); return; }
      if (z.b === 0) this.tippe(z.x, z.y, this.touch, e.shiftKey);
    };
    c.addEventListener('pointerup', los, o); c.addEventListener('pointercancel', los, o);
    c.addEventListener('wheel', (e) => { e.preventDefault(); kam.zoome(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 0.0028)); }, { ...o, passive: false });
    window.addEventListener('keydown', (e) => {
      if (this.menueOffen || (e.target as HTMLElement).tagName === 'INPUT') return;
      const k = e.key.toLowerCase(); this.tasten.add(k);
      if (k === ' ') { e.preventDefault(); if (!e.repeat) this.knopf('pause0'); }
      if (k === 'b') this.knopf('tafel:bauen');
      if (k === 'v') { if (this.modus) this.brichAb(); this.knopf('viertel:0'); }
      if (k === 'r') { if (this.modus) this.brichAb(); this.knopf('strasse:0'); }
      if (k === 'escape') { if (this.modus) this.brichAb(); else { this.szene.auswahl.clear(); this.oeffne(''); } }
      if (k === '1' || k === '2' || k === '3') { this.tempo = [1, 2, 4][Number(k) - 1]!; this.anzeige(true); }
      if (k.startsWith('arrow')) e.preventDefault();
    }, o);
    window.addEventListener('keyup', (e) => this.tasten.delete(e.key.toLowerCase()), o);
    window.addEventListener('blur', () => this.tasten.clear(), o);
    window.addEventListener('resize', () => this.szene.groesse(), o);
    document.addEventListener('visibilitychange', () => { pausiereTon(document.hidden); if (document.hidden) this.sichere(); this.letzt = performance.now(); }, o);
    const mk = $('karte').querySelector('canvas')!; mk.width = this.w.b; mk.height = this.w.h;
    const spring = (e: PointerEvent): void => { const r = mk.getBoundingClientRect(); kam.x = ((e.clientX - r.left) / r.width) * this.w.b; kam.z = ((e.clientY - r.top) / r.height) * this.w.h; };
    mk.addEventListener('pointerdown', (e) => { mk.setPointerCapture(e.pointerId); if (e.button === 0) spring(e); }, o);
    mk.addEventListener('pointermove', (e) => { if (e.buttons & 1) spring(e); }, o);
  }
  private tastatur(dt: number): void {
    const t = this.tasten, k = this.szene.kam, v = k.weite * dt * 0.9;
    const an = (...l: string[]): number => (l.some((q) => t.has(q)) ? 1 : 0);
    const x = an('d', 'arrowright') - an('a', 'arrowleft'), y = an('s', 'arrowdown') - an('w', 'arrowup');
    if (x || y) k.schiebe(x * v, y * v);
    k.dreh += (an('q') - an('e')) * dt * 1.6;
    if (t.has('+')) k.zoome(1 - dt); if (t.has('-')) k.zoome(1 + dt);
  }

  // ---------- Übersichtskarte ----------
  private maleKarte(): void {
    const w = this.w, c = $('karte').querySelector('canvas')!, x = c.getContext('2d')!, bit = 1 << this.ich;
    this.kbild ??= x.createImageData(w.b, w.h);
    const d = this.kbild.data, f = [0, 0, 0, 0], vf = w.voelker.map((v) => [parseInt(v.farbe.slice(1, 3), 16), parseInt(v.farbe.slice(3, 5), 16), parseInt(v.farbe.slice(5, 7), 16)]), kalt = w.winter();
    for (let k = 0; k < w.n; k++) {
      let r: number, g: number, b: number;
      if (!(w.entdeckt[k]! & bit) && !this.szene.gel.allesSehen) { r = 24; g = 36; b = 43; }
      else {
        const bo = w.boden[k]!;
        if (bo <= 1) { if (w.eis && bo === 1) { r = 196; g = 220; b = 230; } else { r = bo ? 62 : 38; g = bo ? 122 : 88; b = bo ? 140 : 116; } }
        else {
          this.szene.gel.farbeVon(k, f); r = f[0]!; g = f[1]!; b = f[2]!;
          if (kalt) { r += (225 - r) * 0.6; g += (232 - g) * 0.6; b += (240 - b) * 0.6; }
          if (w.baum[k]) { r *= 0.62; g *= 0.74; b *= 0.62; }
        }
        const l = w.land[k]!;
        if (l >= 0) { const rand = w.land[k - 1] !== l || w.land[k + 1] !== l || w.land[k - w.b] !== l || w.land[k + w.b] !== l, m = w.gebAuf[k] ? 0.95 : rand ? 0.85 : 0.2; r += (vf[l]![0]! - r) * m; g += (vf[l]![1]! - g) * m; b += (vf[l]![2]! - b) * m; }
      }
      d[k * 4] = r; d[k * 4 + 1] = g; d[k * 4 + 2] = b; d[k * 4 + 3] = 255;
    }
    x.putImageData(this.kbild, 0, 0);
    for (const u of w.soldatenDraussen) if (this.szene.sieht(u.x, u.y)) { x.fillStyle = '#fff'; x.fillRect(u.x - 1, u.y - 1, 3, 3); x.fillStyle = w.voelker[u.v]!.farbe; x.fillRect(u.x - 0.5, u.y - 0.5, 2, 2); }
    for (const o of w.orte) { if (o.leer || !this.szene.sieht(o.x, o.y)) continue; x.fillStyle = '#1b1712'; x.fillRect(o.x - 2.5, o.y - 2.5, 5, 5); x.fillStyle = o.art === 'fund' ? '#ffd84a' : o.art === 'dorf' ? '#8ef0a0' : '#ff5a3a'; x.fillRect(o.x - 1.5, o.y - 1.5, 3, 3); }
    if (w.takt < this.alarmBis) { this.warnung ^= 1; }
    const k = this.szene.kam, hh = k.weite * 0.3, bb = hh * k.k.aspect;
    x.save(); x.translate(k.x, k.z); x.rotate(-k.dreh); x.strokeStyle = w.takt < this.alarmBis && this.warnung ? '#ff6a4a' : '#fff'; x.lineWidth = 1.3; x.strokeRect(-bb, -hh, bb * 2, hh * 2); x.restore();
  }
}
