// Speichern und Laden. Nach dem Laden läuft die Partie genau so weiter wie ohne Unterbrechung.
import { Welt } from './welt.ts';
import type { Karte } from './karte.ts';

const FELDER = ['hoehe', 'boden', 'erz', 'erzMenge', 'baum', 'fels', 'fisch', 'feld', 'guete', 'pfad', 'strasse', 'viertel', 'land', 'gesteckt', 'gebAuf', 'tuerAuf', 'belegt', 'kundig', 'entdeckt'] as const;
const EINFACH = ['takt', 'naechsteId', 'eis', 'frostBis', 'tauBis', 'sieger', 'voelker', 'starts', 'orte'] as const;
export const FASSUNG = 1;

function zuText(a: ArrayBufferView): string {
  const b = new Uint8Array(a.buffer, a.byteOffset, a.byteLength);
  let s = '';
  for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192));
  return btoa(s);
}
function ausText(t: string): ArrayBuffer {
  const s = atob(t), b = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
  return b.buffer;
}

export function speichere(w: Welt): string {
  const o: Record<string, unknown> = { fassung: FASSUNG, einst: w.einst, b: w.b, h: w.h, zufall: w.zufall.s };
  for (const f of FELDER) o[f] = zuText(w[f]);
  for (const f of EINFACH) o[f] = w[f];
  o.gebaeude = [...w.gebaeude.values()]; o.einheiten = [...w.einheiten.values()]; o.stapel = [...w.stapel.values()];
  return JSON.stringify(o);
}

export function lade(text: string): Welt {
  const o = JSON.parse(text) as Record<string, any>;
  if (o.fassung !== FASSUNG) throw new Error('Spielstand aus einer anderen Fassung');
  const n = o.b * o.h;
  const u8 = (f: string): Uint8Array => new Uint8Array(ausText(o[f]));
  const karte: Karte = {
    b: o.b, h: o.h, hoehe: new Float32Array(ausText(o.hoehe)), boden: u8('boden'), erz: u8('erz'), erzMenge: u8('erzMenge'),
    baum: u8('baum'), fels: u8('fels'), fisch: u8('fisch'), starts: o.starts,
  };
  if (karte.hoehe.length !== n || karte.boden.length !== n) throw new Error('Spielstand beschädigt');
  const w = new Welt(o.einst, karte);
  w.feld = u8('feld'); w.pfad = u8('pfad'); w.gesteckt = u8('gesteckt'); w.belegt = u8('belegt'); w.kundig = u8('kundig'); w.entdeckt = u8('entdeckt');
  if (o.guete) w.guete = u8('guete'); // ältere Spielstände bekommen die Güte der Karte
  if (o.strasse) w.strasse = u8('strasse'); // ältere Spielstände kennen keine Straßen
  if (o.viertel) w.viertel = u8('viertel');
  if (w.strasse.some((s) => s > 0)) w.strassenNeu = 1;
  w.land = new Int8Array(ausText(o.land)); w.gebAuf = new Int32Array(ausText(o.gebAuf)); w.tuerAuf = new Int32Array(ausText(o.tuerAuf));
  w.zufall.s = o.zufall; w.takt = o.takt; w.naechsteId = o.naechsteId; w.eis = o.eis; w.frostBis = o.frostBis; w.tauBis = o.tauBis; w.sieger = o.sieger; w.voelker = o.voelker; w.orte = o.orte ?? [];
  for (const g of o.gebaeude) w.gebaeude.set(g.id, g);
  for (const u of o.einheiten) w.einheiten.set(u.id, u);
  for (const s of o.stapel) { w.stapel.set(s.id, s); w.stapelAuf.set(w.i(s.x, s.y), s.id); }
  w.wege.zonenAlt = true;
  return w;
}
