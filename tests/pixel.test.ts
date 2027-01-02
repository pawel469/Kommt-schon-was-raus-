import { gunzipSync } from 'node:zlib';
// Regeln des Pixelspiels
import { ALBUM_AB, albumTafel, aufnahme, karte, klebeEin, liesAlbum } from '../src/pixel/album.ts';
import { CHRONIK } from '../src/pixel/regeln.ts';
import { LESEZEIT, neuesAm, oeffne, vergiss, waehleOffen } from '../src/pixel/faehnchen.ts'; import type { Anliegen } from '../src/pixel/faehnchen.ts';
import { TIERE, artenZahl, tierZeit, trageEin } from '../src/pixel/tierbuch.ts';
import { LIEGT, abdruecke } from '../src/pixel/faehrten.ts';
import { Wache } from '../src/pixel/fenster.ts'; import { plane } from '../src/pixel/komfort.ts'; import { opt } from '../src/pixel/optionen.ts';
import { ERSTE, GEGNER, wesenVon } from '../src/pixel/gegner.ts';
import type { Rivalin, Zug } from '../src/pixel/gegner.ts';
import { test } from 'node:test'; import assert from 'node:assert/strict';
import { fehlt, sage, setzeTafel, stelleSprache, wunschSprache } from '../src/pixel/sprache.ts'; import { EN } from '../src/pixel/texte/en.ts'; import { ES } from '../src/pixel/texte/es.ts'; import { FR } from '../src/pixel/texte/fr.ts';
import { volk } from '../src/pixel/baustil.ts'; import { BURG_NAMEN, WUCHS } from '../src/pixel/daten.ts';
import { ideenZahl } from '../src/pixel/baumtafel.ts'; import { ERINNERUNG, WISSENSBAUM } from '../src/pixel/baumplan.ts'; import { neuerSchwung, schwinge, schwungZeit, waehleGeschenk } from '../src/pixel/fest.ts';
import { AUFGABEN, DEF, ERBE, FORSCHUNG, GRENZMAL, MEISTER_MAX, MEISTER_PLUS, MEISTER_STUFEN, STAEMME, TYPEN, WAREN, ZIELE, nacht, wuchs } from '../src/pixel/daten.ts'; import type { Typ, Ware } from '../src/pixel/daten.ts';
import { ADER, B, BERG, EICHE, FELS, GRAS, MITTE, SAND, TANNE, TIEF, baueKarte } from '../src/pixel/karte.ts';
import { Spiel, kurz, lade, neuerStand } from '../src/pixel/regeln.ts';import type { Haus } from '../src/pixel/regeln.ts';
import { AUSBAU, FUNDE, REISEN } from '../src/pixel/hafen.ts';
import { ERFOLGE } from '../src/pixel/erfolge.ts';
import { GAESTE, richtung } from '../src/pixel/gast.ts'; import type { Besuch } from '../src/pixel/gast.ts'; import { LEHREN, LEHRZIELE, RUFE, ruf } from '../src/pixel/lehre.ts'; import { abbild, schau, schaudorf, titelText } from '../src/pixel/titel.ts';
import { FEST_DAUER, GABEN, GABE_PAUSE, eigenbau, gabeDa, gabeWarten, lotsenlicht, rufeGabe } from '../src/pixel/volksgabe.ts';
import { GEFAEHRTEN, erhoere, freundIn, gabeVonFreund, hilfe, weiseZu, wunschVon } from '../src/pixel/gefaehrten.ts'; import type { Freund } from '../src/pixel/gefaehrten.ts';
import { PAARE, TROPHAEEN, nimmAb, schatzZahl, sockel, stelleAuf } from '../src/pixel/trophaeen.ts'; import { hinweis } from '../src/pixel/hilfe.ts'; import { reiterDa } from '../src/pixel/reiter.ts';
import { holeBericht, naechstes, wichtigste } from '../src/pixel/bericht.ts';
import { PRUEFUNGEN, kehreZurueck, traegerWeit, trittAn, verbot } from '../src/pixel/pruefungen.ts'; import { pruefe } from './pixel-pruefungen.ts';
import { FORM, STUECKE, noten, schichtVon, weise } from '../src/pixel/musik.ts'; import { ARBEIT, Klangwerk } from '../src/pixel/klang.ts'; import { readFileSync } from 'node:fs';
import { baueplan } from '../src/pixel/schutzbild.ts';
import { anfang } from './pixel-anfang.ts';
import { packeAn, wehre, zug } from './pixel-tempo.ts'; import { FAELLE, INSELN, KONTOR } from '../src/pixel/reich.ts'; import { UNHEIL, STUFEN_ALLE } from '../src/pixel/unheil.ts'; import { sprueche } from '../src/pixel/szenen.ts';
import { BURG_DACH, HINDERNISSE, hindernis, malBurg, versperrt } from '../src/pixel/huerden.ts';
import { BESTEN, FESTLAND, HEIMAT, PROVINZEN, festung, provinzVon, stuecke } from '../src/pixel/festland.ts'; import type { Feldzug } from '../src/pixel/festland.ts';

const reich = (saat = 5): Spiel => { const s = new Spiel(neuerStand(saat)); for (const w of WAREN) s.z.w[w] = 1e12; s.z.reich = INSELN.map((q) => q.id); s.z.burg = 5; return s; };
/** Baut am Grenzmal und hebt vorher die Burg, die der Abschnitt verlangt */
const mal = (s: Spiel): string | null => { s.z.burg = Math.max(s.z.burg, malBurg(s)); return s.baueMal(); };
const spiele = (s: Spiel, sek: number): void => { for (let i = 0; i < sek * 4; i++) s.schritt(0.25); };
function mehrLand(s: Spiel, t: Typ): void { s.z.burg = 5; for (let v = 0; v < 40 && !s.besterPlatz(t); v++) { const p = Array.from({ length: 81 }, (_, i) => i).find((i) => s.kaufbar(i) && !versperrt(s, i)) ?? -1; if (p < 0) { s.z.land.push(Array.from({ length: 81 }, (_, i) => i).find((i) => s.kaufbar(i))!); s.ordne(); } else assert.equal(s.kaufeLand(p), null); for (const w of WAREN) s.z.w[w] = 1e15; } }
function pflanze(s: Spiel): void { for (const w of WAREN) s.z.w[w] = 1e15; for (const t of TYPEN.filter((q) => s.bekannt(q))) { while (t !== 'haus' && s.arbeiter() + DEF[t].leute > s.leute()) { mehrLand(s, 'haus'); const o = s.besterPlatz('haus')!; assert.equal(s.baue('haus', o.x, o.y), null); } mehrLand(s, t); const o = s.besterPlatz(t); assert.ok(o, 'Platz für ' + t); assert.equal(s.baue(t, o.x, o.y), null, t); } }

test('jede Insel beginnt mit Bäumen und Felsen und liegt ganz im Meer', () => {
  for (let saat = 1; saat <= 40; saat++) {
    const k = baueKarte(saat); let baum = 0, fels = 0, berg = 0; const mx = (MITTE % 9) * 10, my = ((MITTE / 9) | 0) * 10;
    for (let y = my; y < my + 10; y++) for (let x = mx; x < mx + 10; x++) { const n = k.natur[y * B + x]!; if (n === EICHE || n === TANNE) baum++; if (n === FELS) fels++; }
    assert.ok(baum >= 5 && fels >= 2, `Saat ${saat}: ${baum} Bäume, ${fels} Felsen`);
    for (let i = 0; i < B * B; i++) if (k.boden[i] === BERG) berg++; assert.ok(berg > 100, `Saat ${saat}: Berg ${berg}`); assert.ok(k.natur.includes(ADER)); assert.equal(k.boden[0], TIEF);
  }
});
test('von Hand sammeln, Baum wird leer und wächst nach', () => {
  const s = new Spiel(neuerStand(3)); let f: [number, number] | null = null; for (let y = 40; y < 50 && !f; y++) for (let x = 40; x < 50 && !f; x++) if ([EICHE, TANNE].includes(s.karte.natur[y * B + x]!)) f = [x, y];
  for (let i = 0; i < 8; i++) assert.ok(s.sammle(...f!)); assert.equal(s.z.w.holz, 8); assert.equal(s.sammle(...f!), null); spiele(s, 26); assert.ok(s.sammle(...f!)); assert.equal(s.sammle(5, 5), null);
});
test('alle Gebäude lassen sich bauen und jede Kette liefert', () => {
  const s = reich(); pflanze(s); const vor = { ...s.z.w }; for (const w of WAREN) s.z.w[w] = 1e6; void vor; const ruhm = s.z.ruhm; spiele(s, 5);
  for (const t of TYPEN.filter((q) => s.bekannt(q))) { assert.equal(s.zahl(t) >= 1, true); if (DEF[t].raus) assert.equal(s.last.get(s.z.haeuser.find((h) => h.typ === t)!.id), 1, t); } assert.ok(s.z.ruhm > ruhm);
});
test('ohne Zutaten steht ein Verarbeiter still und nichts wird negativ', () => {
  const s = reich(); pflanze(s); s.z.haeuser = s.z.haeuser.filter((h) => h.typ === 'schmelze' || h.typ === 'haus'); s.ordne(); for (const w of WAREN) s.z.w[w] = 0; spiele(s, 3);
  assert.equal(s.z.w.eisen, 0); assert.equal(s.satt, false); for (const w of WAREN) assert.ok(s.z.w[w] >= 0);
});
test('Aufwerten wird teurer, zehnte Stufe verdoppelt', () => {
  const s = reich(), o = s.besterPlatz('holzfaeller')!; s.baue('holzfaeller', o.x, o.y); const h = s.z.haeuser[0]!, p = s.stufenPreis(h).holz!; s.werteAuf(h, 8); const k9 = s.kraft(h); assert.ok(s.stufenPreis(h).holz! > p); s.werteAuf(h); assert.ok(Math.abs(s.kraft(h) / k9 - (10 / 9) * 2) < 1e-9);
  s.z.w.holz = 0; assert.ok(s.werteAuf(h)); assert.equal(h.st, 10); assert.equal(s.stufenDrin(h), 0);
});
test('Spielstand übersteht Speichern und Laden, Unsinn wird abgewiesen', () => {
  const s = reich(); pflanze(s); spiele(s, 20); const t = lade(s.speichere())!; assert.deepEqual(t.z, s.z); assert.equal(t.global(), s.global()); spiele(s, 5); spiele(t, 5); assert.deepEqual(t.z.w, s.z.w);
  for (const q of ['', '{}', 'null', '{"v":1}', '{"v":1,"land":[40],"haeuser":[{"typ":"schloss"}]}']) assert.equal(lade(q), null);
});
test('Zeit ohne Spieler zählt, aber nur bis zur Grenze', () => {
  const s = new Spiel(neuerStand(5)); s.z.w.holz = 100; const o = s.besterPlatz('holzfaeller')!; s.baue('holzfaeller', o.x, o.y); const r = s.holeNach(3600); assert.equal(r.sek, 3600); assert.ok(r.plus.holz! > 100);
  assert.equal(s.holeNach(1e6).sek, 7200); s.z.erbe.schlaf = 2; assert.equal(s.holeNach(1e6).sek, 36000);
});
test('Neuanfang behält Steine und Erbe, nimmt den Rest', () => {
  const s = reich(); pflanze(s); assert.ok(s.z.ruhm < 1e6 || s.ertrag() > 0); s.z.ruhm = 1e9; const n = s.ertrag(); assert.ok(n >= 5); s.z.mal = GRENZMAL.length; assert.ok(s.ertrag() >= 2 * n); s.z.mal = 0; assert.equal(s.neuanfang(1, 77), null);
  assert.equal(s.z.steine, n); assert.equal(s.z.haeuser.length, 0); assert.equal(s.z.lauf, 2); assert.equal(s.z.stamm, 1); assert.equal(s.kaufeErbe('segen'), null); assert.equal(s.z.steine, n - 1); assert.ok(s.neuanfang(1), 'ohne Ruhm kein zweites Mal');
  s.z.steine = 1e9; s.z.rast = true; for (const e of ERBE) for (let i = 0; i < Math.min(e.max, e.id === 'segen' ? 15 : 12); i++) assert.equal(s.kaufeErbe(e.id), null); s.z.ruhm = 1e9; s.neuanfang(0, 78); assert.ok(s.z.w.holz > 1000 && s.leute() > 5);
});
test('Ziele und Forschung hängen an Dingen, die es gibt', () => {
  const ids = new Set(FORSCHUNG.map((f) => f.id)); assert.equal(ids.size, FORSCHUNG.length); for (const f of FORSCHUNG) if (f.nach) assert.ok(ids.has(f.nach)); for (const z of ZIELE) if (z.wenn.a === 'bau') assert.ok(z.wenn.t in DEF);
  const s = reich(); pflanze(s); let n = 0; while (n < 99) { const f = FORSCHUNG.find((q) => s.forschbar(q.id)); if (!f) break; assert.equal(s.erforsche(f.id), null); for (const w of WAREN) s.z.w[w as Ware] = 1e12; n++; } assert.equal(n, ideenZahl(s)); assert.ok(n < FORSCHUNG.length); s.z.erbe.gabel = 1; while (true) { const f = FORSCHUNG.find((q) => s.forschbar(q.id)); if (!f) break; assert.equal(s.erforsche(f.id), null); for (const w of WAREN) s.z.w[w as Ware] = 1e12; } assert.equal(s.z.forsch.length, FORSCHUNG.length);
});
test('Erfolge zählen einmal, bleiben beim Neuanfang und machen schneller', () => {
  assert.equal(new Set(ERFOLGE.map((e) => e.id)).size, ERFOLGE.length); const s = reich(); pflanze(s); const k = s.global(); for (let i = 0; i < 40; i++) s.sekunde();
  const n = s.z.erfolge.length; assert.ok(n >= 3); assert.equal(new Set(s.z.erfolge).size, n); assert.ok(Math.abs(s.global() / k - (1 + 0.03 * n)) < 1e-9); s.z.ruhm = 1e9; s.neuanfang(0, 9); assert.equal(s.z.erfolge.length, n); assert.equal(lade(s.speichere())!.z.erfolge.length, n);
});
test('besondere Inseln: Regel gilt nur dort, der Lohn für immer', () => {
  const auf = (id: string): Spiel => { const s = reich(); s.z.ruhm = 1e9; assert.equal(s.neuanfang(0, 21, id), null); for (const w of WAREN) s.z.w[w] = 1e12; return s; };
  assert.equal(auf('winter').winter(), true); assert.equal(auf('').winter(), false); assert.equal(auf('einsam').leute(), 2); const h = auf('hunger'); spiele(h, 3); assert.equal(h.satt, false);
  const k = auf('klein'); for (let i = 0; i < 20; i++) { const p = Array.from({ length: 81 }, (_, j) => j).find((j) => k.kaufbar(j) && !versperrt(k, j)); if (p !== undefined) { for (const w of WAREN) k.z.w[w] = 1e15; k.kaufeLand(p); } } assert.equal(k.z.land.length, 9);
  for (const a of AUFGABEN) { const s = auf(a.id); mal(s); assert.equal(s.z.geschafft.length, 0); mal(s); assert.deepEqual(s.z.geschafft, [a.id]); mal(s); assert.equal(s.z.geschafft.length, 1); s.z.ruhm = 1e9; s.neuanfang(0, 22); assert.equal(s.z.aufgabe, ''); assert.deepEqual(s.z.geschafft, [a.id]); }
  const s = auf('einsam'); mal(s); mal(s); s.z.ruhm = 1e9; s.neuanfang(0, 23); assert.equal(s.leute(), 6);
});
test('Regen kommt vor, hilft den Höfen und fällt nie im Winter; alte Spielstände laden weiter', () => {
  const s = reich(); let n = 0; for (s.z.zeit = 0; s.z.zeit < 4800; s.z.zeit += 5) if (s.regen()) { n++; assert.equal(s.winter(), false); assert.equal(s.typKraft('hof') % 1.5, 0); } assert.ok(n > 40 && n < 500, 'Regen ' + n);
  const alt = JSON.parse(s.speichere()); for (const q of ['zaehl', 'erfolge', 'aufgabe', 'geschafft']) delete alt[q]; const t = lade(JSON.stringify(alt))!; assert.ok(t.global() > 0); t.sekunde();
});
test('Nacht kommt und geht weich, Häuser wachsen an sechs Stufen', () => {
  let dunkel = 0; for (let t = 0; t < 960; t++) { const n = nacht(t); assert.ok(n >= 0 && n <= 1); assert.ok(Math.abs(nacht(t + 1) - n) < 0.11, 'Sprung bei ' + t); if (n > 0) dunkel++; }
  assert.ok(dunkel > 240 && dunkel < 400, 'dunkel ' + dunkel); assert.equal(nacht(0), 0); assert.deepEqual([1, 2, 3, 8, 15, 25, 40, 59, 60, 500].map(wuchs), [0, 0, 1, 2, 3, 4, 5, 5, 6, 6]);
});
test('Leuchtfeuer erst nach dem Grenzmal, ohne Ende, und es bleibt auf der Insel', () => {
  const s = reich(); assert.notEqual(s.schuereFeuer(), null); while (s.malPreis()) assert.equal(mal(s), null); s.z.ruhm = 1e12; const g = s.global(), e = s.ertrag();
  for (let i = 1; i <= 9; i++) { for (const w of WAREN) s.z.w[w] = 1e30; assert.equal(s.schuereFeuer(), null); assert.equal(s.z.feuer, i); } assert.ok(Math.abs(s.global() / g - 1.25 ** 9) < 1e-6); assert.ok(s.ertrag() > e * 1.8); s.neuanfang(0, 4); assert.equal(s.z.feuer, 0); assert.equal(s.hafenOffen(), true);
});
test('Herz der See: Die Ladung kommt unterwegs in Booten, sonst erst mit dem Schiff, und nie doppelt', () => {
  const fahrt = (insel: string, wechsel = insel): number[] => {
    const s = reich(); s.z.insel = insel; s.z.hafen.lotse = false; const l: number[] = [], f = { ziel: 2, rest: 1200, ganz: 1200 }, lohn = s.lohn.bind(s); let fracht = false;
    s.lohn = (sek) => { if (fracht) l.push(sek); return lohn(sek); }; s.z.hafen.fahrten = [f]; const segle = (dt: number): void => { fracht = true; (s as unknown as { segle(dt: number): void }).segle(dt); fracht = false; };
    for (let i = 0; i < 1200; i++) { if (i === 600) s.z.insel = wechsel; segle(1); } assert.equal(s.z.hafen.fahrten.length, 0); return l;
  };
  const summe = (l: number[]): number => Math.round(l.reduce((a, b) => a + b, 0));
  assert.equal(fahrt('').length, 1); assert.equal(fahrt('herz').length, 20); assert.ok(Math.max(...fahrt('herz')) <= 400 / 20 + 1e-9);
  for (const [a, b] of [['', ''], ['herz', 'herz'], ['', 'herz'], ['herz', '']] as const) assert.equal(summe(fahrt(a, b)), 400, `${a} nach ${b}`);
  const s = reich(); s.z.insel = 'herz'; s.z.hafen.lotse = false; s.z.hafen.fahrten = [{ ziel: 2, rest: 1200, ganz: 1200 }]; let n = 0; const lohn = s.lohn.bind(s); s.lohn = (sek) => { n += sek; return lohn(sek); }; (s as unknown as { segle(dt: number): void }).segle(9000); assert.equal(Math.round(n), 400, 'lange Pause');
});
test('Hafen: Schiffe fahren, kehren heim, auch über Neuanfang und Pause hinweg', () => {
  const s = reich(); assert.notEqual(s.schicke(0), null); s.z.siege = 1; assert.equal(s.schicke(0), null); assert.notEqual(s.schicke(0), null, 'nur ein Schiff'); spiele(s, 60); assert.equal(s.z.hafen.fahrten.length, 1);
  s.z.ruhm = 1e9; s.neuanfang(1, 8); assert.equal(s.z.hafen.fahrten.length, 1); spiele(s, 61); assert.equal(s.z.hafen.fahrten.length, 0); assert.equal(s.z.hafen.perlen, 2); assert.equal(s.z.zaehl.fahrt, 1); assert.notEqual(s.schicke(1), null, 'noch zu weit');
  s.z.zaehl.fahrt = 25; for (const w of WAREN) s.z.w[w] = 1e12; assert.equal(s.schicke(4), null); const r = s.holeNach(5 * 3600); assert.equal(r.perlen, 100); assert.equal(r.funde, 1); assert.equal(s.z.hafen.fahrten.length, 0); // länger als die zwei Stunden der Leute
  const t = lade(s.speichere())!; assert.deepEqual(t.z.hafen, s.z.hafen); const alt = JSON.parse(s.speichere()); delete alt.hafen; delete alt.feuer; assert.equal(lade(JSON.stringify(alt))!.z.hafen.perlen, 0);
});
test('Lotse fährt weiter, jeder Ausbau wirkt, jedes Fundstück ist zu finden', () => {
  const s = reich(); s.z.siege = 1; s.z.hafen.perlen = 1e6; const k = s.global(), d = s.reiseDauer(0); for (const a of AUSBAU) assert.equal(s.kaufeAusbau(a.id), null, a.id); assert.notEqual(s.kaufeAusbau('lotse'), null);
  assert.ok(Math.abs(s.global() / k - 1.5) < 1e-9); assert.ok(s.reiseDauer(0) < d); assert.equal(s.schiffe(), 2); assert.ok(s.malPreis()!.stein! < GRENZMAL[0]!.stein!);
  s.z.zaehl.fahrt = 25; s.schicke(4); s.schicke(4); for (let i = 0; i < 20; i++) { for (const w of WAREN) s.z.w[w] = 1e12; s.holeNach(4 * 3600); } assert.equal(s.z.hafen.fahrten.length, 2); assert.equal(s.z.hafen.funde.length, FUNDE.length); assert.equal(new Set(s.z.hafen.funde).size, FUNDE.length);
  s.z.hafen.lotse = false; for (const w of WAREN) s.z.w[w] = 1e12; s.holeNach(4 * 3600); assert.equal(s.z.hafen.fahrten.length, 0); s.z.forsch = FORSCHUNG.map((f) => f.id); s.z.ruhm = 1e9; s.neuanfang(0, 3); assert.equal(s.z.forsch.length, 3); assert.ok(REISEN.every((_, i) => s.reiseOffen(i)));
});
test('Hilfe zeigt vom ersten Klick bis zum fünften Ziel den richtigen nächsten Schritt', () => {
  const s = new Spiel(neuerStand(6)); let bau = null as Typ | null, haus = null as Haus | null, n = 0;
  while (s.z.ziel < 5 && n++ < 3000) { // tut nur, was die Hilfe sagt
    const h = hinweis(s, bau, haus); if (!h && Object.values(s.z.ernte).some((e) => e[1] > s.z.zeit)) { s.schritt(0.2); continue; } assert.ok(h, 'kein Hinweis bei Ziel ' + s.z.ziel); // Abgeerntetes wächst erst nach
    if (h.knopf?.startsWith('[data-bau=')) bau = h.knopf.slice(10, -1) as Typ; else if (h.knopf) s.werteAuf(haus!); else if (bau) { const [x, y] = h.feld!; if (h.feld![1] % 1 && s.baue(bau, x - 1, y - 1.25) === null) bau = null; else if (bau) assert.fail('Bauplatz falsch'); }
    else { const [x, y] = h.feld!, a = s.z.haeuser.find((q) => q.x + 1 === x && q.y - 1 === y); if (a) haus = a; else { const e = s.sammle(x - 0.5, Math.round(y + 1)) ?? s.sammle(x - 0.5, Math.round(y + 0.2)); assert.ok(e, `nichts zu holen bei ${x}, ${y}`); } }
    s.schritt(0.2);
  }
  assert.equal(s.z.ziel, 5); s.z.lauf = 2; assert.equal(hinweis(s, null, null), null);
});
test('Hilfe führt allein bis zum Ende der Lehrzeit, ohne etwas Verbotenes zu zeigen', () => {
  for (const saat of [1, 2, 6]) {
    const s = new Spiel(neuerStand(saat)); let bau = null as Typ | null, haus = null as Haus | null, leer = 0, lang = 0, letzte = 0;
    for (let t = 0; t < 4 * 3600 && s.z.ziel < 21; t++) {
      const k = s.z.kampf; if (k?.tobt) { if (k.dinge[0]) s.triff(k.dinge[0]); s.schlage(1); if (s.z.kampf?.aus) { s.z.kampf.aus = false; s.z.kampf.leben = 0.01; } if (s.z.kampf) s.z.kampf.burg = Math.max(1, s.z.kampf.burg); s.schritt(0.25); if (t % 4 === 0) s.sekunde(); continue; } // wer hier verliert, darf für den Test trotzdem weiter
      const h = hinweis(s, bau, haus), wo = `Saat ${saat}, Ziel ${s.z.ziel + 1}: ${JSON.stringify(h)}`; if (!h) { leer++; if (s.z.ziel >= 9) lang = Math.max(lang, leer / 4); } else {
        leer = 0; if (h.knopf) { const m = /data-(\w+)(?:="?(\w*))?/.exec(h.knopf)!; if (m[1] === 'bau') bau = bau === m[2] ? null : m[2] as Typ; else assert.equal(m[1] === 'forsch' ? s.erforsche(FORSCHUNG.find((f) => s.forschbar(f.id) && s.reicht(f.kosten))!.id) : m[1] === 'erbe' ? s.kaufeErbe(m[2]!) : m[1] === 'auf' ? s.werteAuf(haus!) : m[2] === 'burg' ? s.baueBurg() : m[2] === 'mal' ? mal(s) : s.stelleDich(), null, wo); }
        else { const [x, y] = h.feld!, a = s.z.haeuser.find((q) => q.x + 1 === x && q.y - 1 === y); if (h.hier) { assert.equal(s.baue(bau!, x - 1, y - 1.25), null, wo); bau = null; } else if (a) haus = a; else if (x % 10 === 5 && [4.4, 6.2].some((q) => Math.abs((y % 10) - q) < 0.01)) { assert.equal(s.kaufeLand(Math.floor(y / 10) * 9 + Math.floor(x / 10)), null, wo); haus = null; } else assert.ok(s.sammle(x - 0.5, Math.round(y + 0.6)) ?? s.sammle(x - 0.5, Math.round(y + 0.2)), wo); }
      }
      s.schritt(0.25); if (t % 4 === 0) s.sekunde(); if (s.z.ziel > letzte) { letzte = s.z.ziel; bau = haus = null; }
    }
    assert.equal(s.z.ziel, 21, `Saat ${saat} bleibt bei Ziel ${s.z.ziel + 1} stehen`); assert.ok(lang < 180, `Saat ${saat}: ${lang} s ohne Hinweis`);
  }
});
test('Hilfe: Vor einem lauernden Wesen zeigt sie nicht auf Land, und Träger kommen zwischen die Häuser', () => {
  const s = new Spiel(neuerStand(3)); s.z.lehre = true; for (const w of WAREN) s.z.w[w] = 1e5; for (const t of ['holzfaeller', 'steinbruch', 'haus', 'hof', 'saegewerk', 'holzfaeller', 'holzfaeller', 'steinbruch', 'hof'] as Typ[]) { mehrLand(s, t); const o = s.besterPlatz(t)!; assert.equal(s.baue(t, o.x, o.y), null); }
  s.z.ziel = 11; assert.ok(hinweis(s, null, null)!.feld); s.sekunde(); assert.ok(s.z.kampf); assert.match(hinweis(s, null, null)!.knopf!, /stellen|burg/); for (const w of WAREN) s.z.w[w] = 0; s.z.ziel = 15; assert.doesNotMatch(hinweis(s, null, null)?.knopf ?? '', /forsch/);
  const o = s.besterPlatz('traeger')!, n = (x: number, y: number): number => s.z.haeuser.filter((h) => DEF[h.typ].raus && Math.hypot(h.x - x, h.y - y) <= traegerWeit(s.z)).length; let most = 0; for (const p of s.z.land) for (let k = 0; k < 100; k++) { const x = (p % 9) * 10 + (k % 10), y = ((p / 9) | 0) * 10 + ((k / 10) | 0); if (!s.baubar('traeger', x, y)) most = Math.max(most, n(x, y)); } assert.ok(most > 1); assert.equal(n(o.x, o.y), most);
});
test('Rückkehrbericht: sechs Waren, Schiffe, Stockung und das nächste Ziel, ohne etwas zu schenken', () => {
  const plus = Object.fromEntries(WAREN.map((w) => [w, 100])), { oben, rest } = wichtigste(plus); assert.equal(oben.length, 6); assert.equal(rest.length, WAREN.length - 6); assert.ok(oben.includes('schmuck')); assert.equal(wichtigste({ holz: 1, stein: 1, korn: 1, brot: 1, brett: 1, kohle: 1, erz: 1 }).rest.length, 2);
  const neu = (): Spiel => { const s = new Spiel(neuerStand(5)); for (const w of WAREN) s.z.w[w] = 1e4; for (const t of ['holzfaeller', 'steinbruch', 'haus', 'hof', 'backhaus'] as Typ[]) { const o = s.besterPlatz(t)!; assert.equal(s.baue(t, o.x, o.y), null); } for (const w of WAREN) s.z.w[w] = 0; s.z.haeuser.find((h) => h.typ === 'backhaus')!.st = 30; return s; };
  const s = neu(), t = neu(), r = holeBericht(s, 9 * 3600); t.holeNach(9 * 3600); assert.deepEqual(s.z.w, t.z.w); assert.equal(r.weg, 9 * 3600); assert.equal(r.sek, 7200); assert.equal(r.stau[0]!.w, 'korn'); assert.equal(r.stau[0]!.wem[0]!.t, 'backhaus'); assert.ok(r.stau[0]!.wem[0]!.a < 0.7);
  assert.equal(naechstes(s)!.text, ZIELE[s.z.ziel]!.text); s.z.ziel = 11; s.sekunde(); assert.ok(s.z.kampf); assert.equal(naechstes(s)!.wesen, 0); s.z.ziel = 12; assert.equal(naechstes(s)!.wesen, undefined); s.z.insel = 'moor'; s.z.kampf = null; assert.match(naechstes(s)!.text, /^Baue Abschnitt 1 von/); s.z.mal = 99; assert.equal(naechstes(s)!.kopf, 'Ein offener Wunsch');
  const v = reich(); v.z.siege = 1; v.z.zaehl.fahrt = 25; v.z.hafen.lotse = false; assert.equal(v.schicke(0), null); const q = holeBericht(v, 4 * 3600); assert.equal(q.fahrten, 1); assert.ok(q.perlen > 0);
});
test('Einzahl: Bei 1 steht in allen Sprachen die Einzahl, andere Zahlen bleiben, wie sie sind', () => {
  const alle: ['de' | 'en' | 'es' | 'fr', [string, string][]][] = [['de', [['Besitze 1 Stücke Land', 'Besitze 1 Stück Land'], ['Schiffe sind zurück: +1 Perlen', 'Schiffe sind zurück: +1 Perle'], ['+21 Perlen', '+21 Perlen'], ['1,1 Perlen', '1,1 Perlen'], ['vor 1 Tagen', 'vor 1 Tag'], ['Es fehlen noch 1 Inseln in deinem Reich.', 'Es fehlt noch 1 Insel in deinem Reich.'], ['Stufe 1', 'Stufe 1']]],
    ['en', [['Besitze 1 Stücke Land', 'Own 1 plot of land'], ['Besitze 2 Stücke Land', 'Own 2 plots of land'], ['+1 Perlen', '+1 pearl'], ['„Hast du ein Brot für einen alten Mann?“', '“Do you have some bread for an old man?”'], ['+5,5 %', '+5.5%'], ['12,5', '12.5'], ['×2,5', '×2.5'], ['1.234.567', '1,234,567'], [`${GEFAEHRTEN[0]!.name} hilft hier: +5,5 %`, `${GEFAEHRTEN[0]!.name} helps here: +5.5%`]]], ['es', [['vor 1 Tagen', 'hace 1 día'], ['+5,5 %', '+5,5 %']]], ['fr', [['Erfülle 1 Aufträge', 'Remplis 1 commande'], ['+1 Stufen', '+1 niveau']]]];
  for (const [l, q] of alle) { stelleSprache(l); for (const [a, b] of q) assert.equal(sage(a), b); } stelleSprache('de');
});
test('Anfang: langsam, aber nie lange ohne etwas zu tun', () => {
  for (const saat of [1, 2, 3, 6]) { const r = anfang(saat, 25); assert.ok(r.ziele[0]! <= 20 && r.ziele[4]! >= 120 && r.ziele[4]! <= 300, `Saat ${saat}: fünftes Ziel nach ${r.ziele[4]} s`); assert.ok(r.ziele[9]! >= 480 && r.ziele[9]! <= 1200, `Saat ${saat}: zehntes Ziel nach ${r.ziele[9]} s`); assert.ok(r.pausen.every((p) => p.dauer <= 300), `Saat ${saat}: Pause ${JSON.stringify(r.pausen)}`); }
});
test('Reiter kommen nach und nach, der erste Winter ist mild', () => {
  const s = new Spiel(neuerStand(2)); assert.deepEqual(reiterDa(s), ['bauen', 'menue']); s.z.siege = 1; assert.deepEqual(reiterDa(s).includes('see'), true);
  s.z.zeit = 950; assert.equal(s.winter(), true); const k = s.typKraft('hof'); s.z.zeit = 2030; assert.equal(s.winter(), true); assert.ok(s.typKraft('hof') < k);
});
test('Musik: jede Insel hat eigene Stücke, alle Töne passen zueinander', () => {
  const lage = { saat: 5, stueck: 0, winter: false, nacht: false, schicht: 3 }; assert.deepEqual(noten(lage, 12), noten({ ...lage }, 12)); assert.notDeepEqual(weise(5, 0, false).a, weise(6, 0, false).a);
  for (const saat of [1, 2, 3, 77, 4711]) for (let stueck = 0; stueck < STUECKE; stueck++) for (const winter of [false, true]) {
    const w = weise(saat, stueck, winter), dabei = (hz: number): boolean => { const h = (((Math.log2(hz / w.grund) * 12) % 12) + 12) % 12; return w.leiter.some((q) => Math.abs(q - h) < 0.01 || Math.abs(q + 12 - h) < 0.01); };
    assert.equal(w.a.length, 8); assert.equal(w.a[7]![0]!.s % 7, 0, 'A endet auf dem Grundton');
    for (const [m, akk] of [[w.a, w.akkA], [w.b, w.akkB]] as const) m.forEach((takt, i) => { assert.equal(takt.at(-1)!.t + takt.at(-1)!.lang <= w.achtel, true); for (const q of takt) { assert.ok(q.s >= 4 && q.s <= 15); if (q.t === 0 && !(i === 7 && m === w.a)) assert.ok([0, 2, 4].includes((((q.s - akk[i]!) % 7) + 7) % 7), 'betonter Ton neben dem Akkord'); } });
    for (let t = 0; t < FORM; t++) for (const n of noten({ saat, stueck, winter, nacht: false, schicht: 3 }, t)) { assert.ok(n.t >= 0 && n.t < w.achtel && n.lang > 0 && n.g > 0); if (n.hz) assert.ok(dabei(n.hz) && n.hz > 50 && n.hz < 2000, `${n.stimme} ${n.hz}`); }
  }
  const stimmen = (schicht: number, nacht = false): Set<string> => new Set(Array.from({ length: FORM }, (_, t) => noten({ ...lage, schicht, nacht }, t)).flat().map((n) => n.stimme));
  assert.deepEqual([0, 1, 2, 3].map((k) => stimmen(k).size), [2, 4, 6, 7]); assert.ok(!stimmen(3, true).has('trommel')); assert.equal(schichtVon(3, false), 0); assert.equal(schichtVon(3, true), 3); assert.equal(noten(lage, 40).length, 0);
});
test('Saiten sind gestimmt und jedes Geräusch im Spiel gibt es auch', () => {
  const k = Object.create(Klangwerk.prototype) as { saite(hz: number, dumpf: boolean): { b: { d: Float32Array }; rate: number } }; Object.assign(k, { saiten: new Map(), c: { sampleRate: 44100, createBuffer: (_: number, n: number) => { const d = new Float32Array(n); return { d, getChannelData: () => d }; } } });
  for (const hz of [82.4, 146.83, 220, 440, 880]) { const { b, rate } = k.saite(hz, hz < 100), d = b.d, um = (44100 / hz) * rate * 10; let best = 0, q = -Infinity; for (let v = um * 0.97; v < um * 1.03; v += 0.1) { let z = 0; const g = Math.floor(v), f = v - g; for (let i = 4000; i < 8000; i++) z += d[i]! * (d[i + g]! * (1 - f) + d[i + g + 1]! * f); if (z > q) { q = z; best = v; } } const cent = 1200 * Math.log2(um / best); assert.ok(Math.abs(cent) < 5, `${hz} Hz liegt ${cent.toFixed(1)} Cent daneben`); }
  const lies = (p: string): string => readFileSync(new URL('../src/pixel/' + p, import.meta.url), 'utf8'), klang = lies('klang.ts'), start = lies('start.ts'); for (const [zeile] of start.matchAll(/geraeusch\([^)]*\)/g)) for (const [, art] of zeile.matchAll(/'([a-z]+)'/g)) if (!['ton', 'natur', 'musik'].includes(art!)) assert.ok(klang.includes(`case '${art}'`), 'Geräusch fehlt: ' + art);
  for (const t of TYPEN) if (DEF[t].raus || t === 'traeger') assert.ok(ARBEIT.has(t) && klang.includes(`case '${t}'`), 'stumm: ' + t);
});
test('große Zahlen bleiben kurz', () => { assert.equal(kurz(0), '0'); assert.equal(kurz(1.25), '1,3'); assert.equal(kurz(9999), '9999'); assert.equal(kurz(12345), '12,3 Tsd.'); assert.equal(kurz(1.5e6), '1,50 Mio.'); });
test('Tempo: niemand bleibt stecken, und niemand ist in einer Viertelstunde durch', () => {
  for (const saat of [11, 12, 13]) { const s = new Spiel(neuerStand(saat)); let erster = 0; for (let t = 1; t <= 3600; t++) { if (s.z.kampf?.tobt) wehre(s, 4); zug(s, t < 600 ? 3 : t % 2); for (let i = 0; i < 4; i++) s.schritt(0.25); s.sekunde(); if (t === 900) assert.ok(s.z.mal < 4, `Saat ${saat} zu schnell`); if (!erster && s.ertrag() >= 1) erster = t; } assert.ok(s.z.ziel >= 17, `Saat ${saat}: Ziel ${s.z.ziel}`); assert.ok(erster > 300 && erster < 2100, `Saat ${saat}: erster Grenzstein nach ${erster} s`); assert.ok(s.ertrag() >= 4); }
});

// ---------- Inselreich ----------
test('Häuser halten Abstand, Burghof und alte Spielstände bleiben heil', () => {
  const s = reich(3); pflanze(s); const l = s.z.haeuser; for (const a of l) { assert.ok(!s.imHof(a.x, a.y)); for (const b of l) if (a !== b) assert.ok(Math.abs(a.x - b.x) > 1 || Math.abs(a.y - b.y) > 1, `${a.typ} klebt an ${b.typ}`); }
  const q = lade(JSON.stringify({ ...s.z, haeuser: [{ id: 1, typ: 'haus', x: 40, y: 44, st: 1 }, { id: 2, typ: 'haus', x: 42, y: 44, st: 1 }], nr: 2 }))!; assert.equal(q.z.haeuser.length, 2); q.schritt(1);
});
test('Inselreich: jede Insel ist erreichbar, baubar und hat drei erfüllbare Wünsche', () => {
  assert.equal(INSELN.length, 10); const s = reich(4); s.z.reich = []; const offen = new Set(INSELN.map((q) => q.id)); s.z.siege = 1;
  for (let i = 0; i < 12 && offen.size; i++) for (const q of INSELN) if (offen.has(q.id) && s.erreichbar(q)) {
    s.z.ruhm = 1e9; assert.equal(s.neuanfang(0, 7, '', q.id), null, q.id); assert.equal(s.z.insel, q.id); assert.equal(q.wuensche.length, 3);
    const alt = s.global(); for (let k = 0; s.malPreis(); k++) { assert.ok(k < 9); for (const w of WAREN) s.z.w[w] = 1e30; assert.equal(mal(s), null); } assert.ok(s.angeschlossen(q.id)); assert.ok(s.global() > alt); offen.delete(q.id);
    assert.equal(s.z.reich.length, INSELN.length - offen.size);
  }
  assert.equal(offen.size, 0); assert.ok(s.z.krone);
});
test('ohne fremde Insel bleibt die Karte, wie sie war', () => { const a = baueKarte(11), b = baueKarte(11, ''), c = baueKarte(11, 'duenen'); assert.deepEqual(a.boden, b.boden); assert.deepEqual(a.natur, b.natur); assert.notDeepEqual(a.boden, c.boden); });
test('Kontor: Aufträge kommen, werden bezahlt und bringen Siegel, jeder Vorteil ist kaufbar', () => {
  const s = reich(6); pflanze(s); for (let i = 0; i < 400 && !s.z.auftraege.length; i++) { s.schritt(1); s.sekunde(); } const a = s.z.auftraege[0]!; assert.ok(a); for (const w of WAREN) s.z.w[w] = 1e15; const vor = s.z.siegel; assert.equal(s.erfuelle(0), null); assert.equal(s.z.siegel, vor + a.siegel);
  for (const w in a.will) assert.ok(s.z.w[w as Ware] < 1e15 || a.lohn[w as Ware]); for (const k of KONTOR) { s.z.siegel = 1e9; assert.equal(s.kaufeKontor(k.id), null, k.id); assert.equal(s.kontor(k.id), 1); } s.z.siegel = 0; assert.ok(s.kaufeKontor('zunft'));
});
test('Begebenheiten: beide Antworten gehen immer gut aus oder kosten ehrlich', () => {
  assert.equal(new Set(FAELLE.map((f) => f.id)).size, FAELLE.length); for (const f of FAELLE) for (const b of [false, true]) { const s = reich(8); pflanze(s); for (const w of WAREN) s.z.w[w] = 1e15; s.schritt(1); s.z.fall = { id: f.id, bis: s.z.zeit + 60 }; assert.equal(s.waehle(b), null, f.id); assert.equal(s.z.fall, null, f.id); for (const w of WAREN) assert.ok(s.z.w[w] >= 0 && Number.isFinite(s.z.w[w])); }
});
test('alte Spielstände ohne Inselreich laden weiter', () => {
  const z = JSON.parse(JSON.stringify(neuerStand(3))) as Record<string, unknown>; for (const k of ['reich', 'insel', 'sterne', 'krone', 'auftraege', 'auftragAb', 'siegel', 'siegelJe', 'kontor', 'schreiber', 'fall', 'schub']) delete z[k]; const s = lade(JSON.stringify(z))!; assert.ok(s); spiele(s, 5); s.sekunde(); assert.equal(s.z.insel, ''); assert.deepEqual(s.z.reich, []);
});
test('in jedem Reiter hat jemand etwas zu sagen, und es passt in die Sprechblase', () => { const s = reich(5); for (const r of reiterDa(s)) { const l = sprueche(s, r); assert.ok(l.length >= 3, r); for (const t of l) assert.ok(t.length < 52, t); } });

// ---------- Unheil ----------
const rufe = (s: Spiel, id: string): void => { s.z.unheil = null; s.z.kaputt = {}; s.z.unheil = { id, stufe: s.unheilStufe(id), ab: s.z.zeit + 1, bis: s.z.zeit + 46, kraft: 1, hilf: 0, ziele: s.z.haeuser.filter((h) => DEF[h.typ].raus).slice(0, 10).map((h) => h.id) }; };
test('Unheil ist ohne gekauften Schutz nicht zu bezwingen, auch nicht mit noch so viel Klicken', () => {
  for (const u of UNHEIL) { const s = reich(4); pflanze(s); rufe(s, u.id); for (let i = 0; i < 200; i++) { s.schritt(0.25); for (let k = 0; k < 20; k++) s.helfe(); } assert.equal(s.z.unheil, null); assert.equal(s.besiegt(u.id), 0, u.id); assert.ok(s.schaeden() > 0, u.id); }
});
test('mit genug Schutz hält jede Stufe, auch ohne Klicken; danach wird es schwerer', () => {
  const s = reich(4); pflanze(s); s.z.steine = 1e9; assert.ok(s.kaufeSchutz('drache')); for (const u of UNHEIL) for (let st = 1; st <= u.stufen; st++) { assert.equal(s.unheilStufe(u.id), st); assert.equal(s.kaufeSchutz(u.id), null); const g = s.global() / (1 + 0.08 * s.siegeAlle()); rufe(s, u.id); spiele(s, 50); assert.equal(s.besiegt(u.id), st, u.id); assert.equal(s.schaeden(), 0); assert.ok(g > 0); }
  assert.equal(s.siegeAlle(), STUFEN_ALLE); assert.equal(STUFEN_ALLE, 28); for (const u of UNHEIL) assert.ok(s.kaufeSchutz(u.id));
});
test('Der Ertrag aller Waren in einem Gang stimmt mit dem Ertrag jeder einzelnen überein', () => {
  const t = JSON.parse(readFileSync(new URL('staende.json', import.meta.url), 'utf8')) as Record<string, string>, s = lade(gunzipSync(Buffer.from(t['272']!, 'base64')).toString())!; s.z.kaputt[s.z.haeuser[0]!.id] = 9; const alle = (s as unknown as { bruttoAlle(): Partial<Record<Ware, number>> }).bruttoAlle(); let n = 0;
  for (const w of WAREN) { const e = s.brutto(w); if (e) n++; assert.ok(Math.abs((alle[w] ?? 0) - e) <= e * 1e-9, w); } assert.ok(n > 3);
});
test('Richtiges Anpacken und halber Schutz mildern den Schaden, nichts geht für immer verloren', () => {
  const s = reich(4); pflanze(s); s.z.lauf = 2; rufe(s, 'eis'); s.schritt(0.5); s.schritt(0.6); const voll = s.schaden(); for (let i = 0; i < 100; i++) s.helfe(); assert.equal(s.schaden(), voll); for (let i = 0; i < 80; i++) { packeAn(s); s.schritt(0.25); } assert.ok(s.schaden() < voll * 0.6); const n = s.z.haeuser.length, holz = s.z.w.kohle; spiele(s, 50); assert.equal(s.z.haeuser.length, n); assert.ok(s.z.w.kohle >= holz * 0.7);
  const weh = s.z.haeuser.find((h) => s.z.kaputt[h.id])!; assert.equal(s.kraft(weh), 0); for (let i = 0; i < 160; i++) { s.schritt(1); s.sekunde(); if (s.z.unheil) s.z.unheil = null; } assert.equal(s.z.kaputt[weh.id], undefined); assert.ok(s.kraft(weh) > 0); rufe(s, 'flut'); spiele(s, 50); assert.ok(s.schaeden()); assert.equal(s.flicke(), null); assert.equal(s.schaeden(), 0);
});
test('Schutz und Siege überstehen Neuanfang und Speichern, Abwesende werden verschont', () => {
  const s = reich(4); pflanze(s); s.z.steine = 1e6; s.kaufeSchutz('brand'); s.kaufeSchutz('brand'); rufe(s, 'brand'); spiele(s, 50); s.z.ruhm = 1e9; assert.equal(s.neuanfang(1, 9), null); assert.equal(s.schutz('brand'), 2); assert.equal(s.besiegt('brand'), 1); assert.equal(lade(s.speichere())!.schutz('brand'), 2);
  const q = reich(5); pflanze(q); rufe(q, 'flut'); q.holeNach(3600); assert.equal(q.z.unheil, null); assert.equal(q.schaeden(), 0); assert.ok(q.z.unheilAb >= q.z.zeit + 119);
  const alt = JSON.parse(q.speichere()) as Record<string, unknown>; for (const k of ['unheil', 'unheilAb', 'unheilWar', 'kaputt', 'schutz', 'besiegt']) delete alt[k]; const w = lade(JSON.stringify(alt))!; assert.ok(w.z.unheilAb >= w.z.zeit + 299); spiele(w, 5); w.sekunde();
});
test('auf der ersten Insel kommt Unheil spät und lässt sich dort nie bezwingen', () => {
  const s = reich(4); pflanze(s); assert.equal(s.z.steine, 0); for (let i = 0; i < 1190; i++) { s.schritt(1); s.sekunde(); } assert.equal(s.z.unheil, null); for (let i = 0; i < 4000; i++) { s.schritt(1); s.sekunde(); s.helfe(20); for (const u of UNHEIL) assert.ok(s.kaufeSchutz(u.id)); } assert.ok(s.z.zaehl.unheil! > 2); assert.equal(s.siegeAlle(), 0); assert.ok(reiterDa(s).includes('schutz'));
});

// ---------- Meisterschaft und Schutzbauten ----------
test('Meisterschaft wächst mit Bau und Stufen, wirkt und bleibt über Neuanfang und Speichern', () => {
  const s = reich(4); pflanze(s); const h = s.z.haeuser.find((q) => q.typ === 'holzfaeller')!, k = s.kraft(h); s.z.meister = {}; const roh = s.kraft(h); assert.ok(k >= roh); s.z.meister.holzfaeller = MEISTER_STUFEN * 16; assert.equal(s.meister('holzfaeller'), 4); assert.ok(Math.abs(s.kraft(h) / roh - 1 - 4 * MEISTER_PLUS) < 1e-9); assert.equal(s.startStufe('holzfaeller'), 2);
  for (const w of WAREN) s.z.w[w] = 1e30; const vor = s.z.meister.holzfaeller!; assert.equal(s.werteAuf(h, 3), null); assert.equal(s.z.meister.holzfaeller, vor + 3); s.z.ruhm = 1e9; assert.equal(s.neuanfang(1, 9), null); assert.equal(s.meister('holzfaeller'), 4); for (const w of WAREN) s.z.w[w] = 1e30; const o = s.besterPlatz('holzfaeller')!; assert.equal(s.baue('holzfaeller', o.x, o.y), null); assert.equal(s.z.haeuser[0]!.st, 2);
  assert.equal(lade(s.speichere())!.meister('holzfaeller'), 4); s.z.meister.holzfaeller = 1e12; assert.equal(s.meister('holzfaeller'), MEISTER_MAX); assert.equal(s.meisterWeg('holzfaeller'), 1);
  const alt = JSON.parse(s.speichere()) as Record<string, unknown>; delete alt.meister; assert.equal(lade(JSON.stringify(alt))!.z.meister.holzfaeller, 2);
});
test('Schutzbauten verstellen nichts: Mauern lassen Tore, Deiche liegen am Wasser', () => {
  const s = reich(4); pflanze(s); assert.equal(baueplan(s).mauern.length + baueplan(s).deiche.length, 0); s.z.schutz = { raub: 4, flut: 3 }; const p = baueplan(s); assert.ok(p.mauern.length > 10); assert.ok(p.tuerme.length > 1); assert.ok(p.deiche.length > 5); for (const [x, y, quer] of p.mauern) { const i = Math.round((quer ? x : y) / 16) % 10; assert.ok(quer ? i !== 4 && i !== 5 : true, `${x} ${y}`); }
  assert.equal(baueplan(s), p); s.z.land.push(s.z.land[0]! - 9); assert.notEqual(baueplan(s), p);
});

// ---------- Festland ----------
const reichlich = (s: Spiel): void => { for (const w of WAREN) s.z.w[w] = 1e40; };
/** Frisch gelandet, alle Taschen voll, und von allein kommt kein Unheil dazwischen */
const landung = (saat = 7): Spiel => { const s = reich(saat); s.z.siege = 1; assert.equal(s.neuanfang(0, saat, '', 'fest'), null); s.z.unheilAb = 1e9; s.z.wacht = 99; s.rivalin()!.ab = 1e9; reichlich(s); return s; };
/** Besteht alle acht Prüfungen so, wie man es im Spiel tut */
function bestehe(s: Spiel): void {
  for (let i = 0; i < 8; i++) { reichlich(s); assert.equal(s.kaufeLand(stuecke(HEIMAT).find((p) => s.kaufbar(p))!), null); } pflanze(s); reichlich(s); s.z.steine = 1e9; for (const t of TYPEN.slice(0, 5)) s.z.meister[t] = MEISTER_STUFEN * 64; for (const id of ['eis', 'brand']) while (s.schutz(id) < 5) assert.equal(s.kaufeSchutz(id), null);
  for (let i = 0; i < 4; i++) { s.z.segenAb = 0; assert.equal(s.rufeSegen(), null); } s.z.segenBis = 0; for (let i = 0; i < 3; i++) { s.z.fall = { id: FAELLE[0]!.id, bis: s.z.zeit + 60 }; assert.equal(s.waehle(false), null); }
  for (let i = 0; i < 2; i++) { s.z.hirsch = { x: 45, y: 45, bis: s.z.zeit + 9 }; assert.ok(s.fangeHirsch()); } for (let i = 0; i < 5; i++) { s.z.auftraege = [{ wer: 'Die Müllerin', will: { holz: 1 }, lohn: { stein: 1 }, siegel: 1 }]; assert.equal(s.erfuelle(0), null); }
  for (let i = 0; i < 3; i++) { s.z.hafen.fahrten = []; assert.equal(s.schicke(0), null); s.z.hafen.fahrten[0]!.rest = 0.1; s.schritt(0.25); } s.z.schub = []; reichlich(s);
}
/** Belagert und wirft jeden Ausfall zurück, bis die Festung fällt */
function erobere(s: Spiel, p: number): void { reichlich(s); assert.equal(s.belagere(p), null, PROVINZEN[p]!.name); for (let i = 0; i < 1600 && s.z.feld!.krieg; i++) { s.schritt(0.25); if (s.z.feld!.krieg?.ausfall) s.stuerme(5); } assert.ok(s.frei(p), PROVINZEN[p]!.name); }

test('Festland öffnet sich erst mit allen zehn Inseln, Land zu kaufen gibt es nur in der Heimat', () => {
  for (const q of INSELN) { const s = reich(); s.z.siege = 1; s.z.reich = s.z.reich.filter((id) => id !== q.id); assert.equal(s.erreichbar(FESTLAND), false, q.id); assert.ok(s.neuanfang(0, 7, '', 'fest'), q.id); assert.equal(s.z.feld, null); }
  const s = landung(); assert.deepEqual(s.z.feld!.frei, [HEIMAT]); assert.equal(s.z.land.length, 1); assert.equal(s.malPreis(), null); assert.ok(mal(s)); assert.equal(s.z.mal, 0);
  for (let i = 0; i < 81; i++) for (let p = 0; p < 81; p++) if (s.kaufbar(p)) { assert.equal(provinzVon(p), HEIMAT); reichlich(s); assert.equal(s.kaufeLand(p), null); }
  assert.deepEqual([...s.z.land].sort((a, b) => a - b), stuecke(HEIMAT)); for (let p = 0; p < 81; p++) assert.ok(s.kaufeLand(p)); assert.equal(s.z.land.length, 9);
});
test('jede Provinz hat eine Prüfung, und Belagern geht nur mit Prüfung, Waren, Nachbarschaft und einzeln', () => {
  const s = landung(), rand = [0, 1, 2, 3, 5, 6, 7, 8]; for (const p of rand) { const q = PROVINZEN[p]!; assert.ok(q.pruefung && q.hilfe && q.ziel > 0, q.id); assert.equal(s.bestanden(p), false, q.id); } assert.deepEqual(rand.filter((p) => s.angreifbar(p)), [1, 3, 5, 7]);
  for (const p of [1, 3, 5, 7]) assert.match(s.belagere(p)!, /Prüfung/); bestehe(s); for (const p of rand) assert.ok(s.bestanden(p), PROVINZEN[p]!.id);
  for (const p of [0, 2, 6, 8]) assert.match(s.belagere(p)!, /kein Weg/); assert.ok(s.belagere(HEIMAT)); for (const w of WAREN) s.z.w[w] = 0; for (const p of [1, 3, 5, 7]) assert.match(s.belagere(p)!, /reicht noch nicht/); assert.equal(s.z.feld!.krieg, null);
  reichlich(s); const m = s.kriegPreis(1); for (const w of WAREN) s.z.w[w] = m[w] ?? 0; assert.equal(s.belagere(1), null); for (const w of WAREN) assert.ok(s.z.w[w] < 1, w); reichlich(s); assert.match(s.belagere(3)!, /nach der anderen/); assert.equal(s.z.feld!.krieg!.p, 1); assert.ok(new Spiel(neuerStand(1)).belagere(1));
});
test('Belagerung endet mit der Eroberung: neun Stück Land, ein Abschnitt, neue Nachbarn', () => {
  const s = landung(); bestehe(s); const land = s.z.land.length, k = s.global(), teuer = s.kriegPreis(0).staerke!, steine = s.z.steine; const rief: number[] = []; s.ereignis = (a, d) => { if (a === 'erobert') rief.push(+d!.text!); };
  erobere(s, 1); assert.deepEqual(rief, [1]); assert.equal(s.z.land.length, land + 9); assert.ok(stuecke(1).every((p) => s.z.land.includes(p))); assert.equal(s.z.mal, 1); assert.deepEqual(s.z.feld!.frei, [HEIMAT, 1]); assert.equal(s.z.feld!.krieg, null); assert.equal(s.z.zaehl.festung, 1);
  assert.equal(s.z.steine, steine + 500); assert.ok(s.global() > k * 1.4); assert.ok(s.kriegPreis(0).staerke! > teuer * 3.5); assert.ok(s.angreifbar(0) && s.angreifbar(2) && !s.angreifbar(6)); assert.match(s.belagere(1)!, /schon dir/);
  for (const [i, p] of [0, 2, 3, 5, 6, 7, 8].entries()) { erobere(s, p); assert.equal(s.z.mal, i + 2); } assert.equal(new Set(s.z.land).size, s.z.land.length); assert.equal(s.z.mal, 8); assert.equal(s.z.reich.includes('fest'), false); assert.deepEqual(rief, [1, 0, 2, 3, 5, 6, 7, 8]);
});
test('ein Ausfall wirft die Belagerung zurück, wenn ihn niemand abwehrt', () => {
  const ausfall = (): Spiel => { const s = landung(); bestehe(s); assert.equal(s.belagere(1), null); spiele(s, 20); s.z.feld!.krieg!.naechster = s.z.zeit; s.schritt(0.25); assert.ok(s.z.feld!.krieg!.ausfall); return s; };
  const krieg = (s: Spiel): NonNullable<Feldzug['krieg']> => s.z.feld!.krieg!; const a = ausfall(), vor = krieg(a).rest; assert.ok(vor < 0.9); spiele(a, 11); assert.equal(krieg(a).rest, vor); spiele(a, 1.25); assert.equal(krieg(a).ausfall, null); assert.ok(krieg(a).rest > vor + 0.05);
  const b = ausfall(), rest = krieg(b).rest; for (let i = 0; i < 15; i++) b.stuerme(); assert.equal(krieg(b).rest, rest); b.schritt(0.25); assert.equal(krieg(b).ausfall, null); spiele(b, 14); assert.ok(krieg(b).rest < rest); const c = krieg(b).rest; b.stuerme(); assert.ok(krieg(b).rest < c); // danach trifft der Rammbock wieder die Mauer
  const d = ausfall(), r = krieg(d).rest; d.z.schutz.raub = 5; spiele(d, 12.5); assert.equal(krieg(d).ausfall, null); assert.ok(krieg(d).rest <= r); // volle Mauern wehren von allein ab
});
test('Nebelkönig: alle Festungen, voller Schutz, sechs Phasen, dann gehört alles dir', () => {
  const s = landung(); bestehe(s); assert.match(s.ruesteKoenig()!, /8 Festungen/); for (const p of [1, 0, 2, 3, 5, 6, 7, 8]) erobere(s, p); reichlich(s); assert.ok(s.ruesteKoenig()); assert.equal(s.z.feld!.phase, -1);
  for (const u of UNHEIL) s.z.schutz[u.id] = u.stufen; s.z.schutz.drache!--; assert.equal(s.koenigFehlt().length, 1); assert.ok(s.ruesteKoenig()); s.z.schutz.drache!++; assert.deepEqual(s.koenigFehlt(), []); for (const w of WAREN) s.z.w[w] = 0; assert.match(s.ruesteKoenig()!, /reicht noch nicht/); assert.equal(s.z.feld!.geruestet, false);
  reichlich(s); assert.equal(s.ruesteKoenig(), null); assert.ok(s.koenigDa() && s.z.feld!.geruestet); assert.ok(s.ruesteKoenig()); spiele(s, 60); assert.equal(s.koenigDa(), false); assert.equal(s.z.mal, 8); assert.equal(s.z.weltreich, 0); assert.equal(s.z.feld!.geruestet, true); assert.match(s.ruesteKoenig()!, /verschnaufen/); // ohne Hilfe verloren
  spiele(s, 46); for (const w of WAREN) s.z.w[w] = 0; assert.equal(s.ruesteKoenig(), null, 'die Rüstung bleibt'); const kam: string[] = [], steine = s.z.steine, k = s.global(); let ende = 0; s.ereignis = (a) => { if (a === 'weltreich') ende++; };
  for (let i = 0; i < 2000 && s.koenigDa(); i++) { const u = s.z.unheil!; if (kam.at(-1) !== u.id) { kam.push(u.id); assert.equal(s.z.feld!.phase, kam.length - 1); assert.equal(u.stufe, UNHEIL.find((q) => q.id === u.id)!.stufen); } s.helfe(2); s.schritt(0.25); }
  assert.deepEqual(kam, BESTEN); assert.equal(ende, 1); assert.equal(s.z.mal, 9); assert.equal(s.z.weltreich, 1); assert.ok(s.angeschlossen('fest')); assert.equal(s.z.steine, steine + FESTLAND.steine); assert.ok(s.global() > k * 3); assert.equal(s.z.unheil, null); assert.ok(s.ruesteKoenig());
  assert.equal(s.neuanfang(1, 8, '', 'fest'), null); assert.equal(s.z.weltreich, 1); assert.deepEqual(s.z.feld!.frei, [HEIMAT]); assert.equal(s.neuanfang(1, 8, '', 'bluete'), null); assert.equal(s.z.feld, null); assert.equal(s.z.weltreich, 1);
});
test('Speichern mitten in der Belagerung, und alte Spielstände ohne Festland laden weiter', () => {
  const s = landung(); bestehe(s); s.belagere(1); spiele(s, 20); s.z.feld!.krieg!.naechster = s.z.zeit; spiele(s, 2); const t = lade(s.speichere())!; assert.ok(t.z.feld!.krieg!.ausfall); assert.deepEqual(t.z, s.z); assert.deepEqual(t.karte, s.karte); spiele(s, 5); spiele(t, 5); assert.deepEqual(t.z.feld, s.z.feld);
  for (let i = 0; i < 1600 && t.z.feld!.krieg; i++) { t.schritt(0.25); t.stuerme(); } assert.ok(t.frei(1)); s.z.schutz.raub = 5; s.holeNach(3600); assert.ok(s.frei(1), 'auch ohne Spieler'); assert.equal(lade(s.speichere())!.z.land.length, s.z.land.length);
  const alt = JSON.parse(reich().speichere()) as Record<string, unknown>; delete alt.feld; delete alt.weltreich; const q = lade(JSON.stringify(alt))!; assert.equal(q.z.feld, null); assert.equal(q.z.weltreich, 0); spiele(q, 5); q.sekunde(); q.stuerme(); assert.ok(Number.isFinite(q.global()) && q.belagere(1) && q.ruesteKoenig());
});
test('Festland verzeiht: Grenzsteine gehen nie aus, Abwesenheit erobert und meldet es, der König zieht mit Ansage ab', () => {
  const s = landung(); bestehe(s); const ruft = (): void => { rufe(s, 'brand'); s.z.unheil!.stufe = 4; }; s.z.steine = 0; for (const u of UNHEIL) s.z.schutz[u.id] = 0; s.z.besiegt = { brand: 5 }; ruft(); spiele(s, 50); assert.equal(s.z.unheil, null); assert.equal(s.z.steine, 100); // verloren, trotzdem ein Trost
  s.z.schutz.brand = 5; s.z.kaputt = {}; ruft(); spiele(s, 45); assert.equal(s.z.steine, 500); for (const u of UNHEIL) s.z.schutz[u.id] = u.stufen; ruft(); spiele(s, 45); assert.equal(s.z.steine, 500, 'mit vollem Schutz ist Schluss');
  for (let i = 0; i < 12; i++) { const a = landung(); bestehe(a); a.z.schutz.raub = 0; delete a.z.meister.kaserne; assert.equal(a.belagere(1), null); assert.equal(a.holeNach(1800).erobert, 1); assert.equal(a.holeNach(600).erobert, -1); }
  const k = landung(); bestehe(k); for (const p of [1, 0, 2, 3, 5, 6, 7, 8]) erobere(k, p); for (const u of UNHEIL) k.z.schutz[u.id] = u.stufen; reichlich(k); assert.equal(k.ruesteKoenig(), null); const rief: string[] = []; k.ereignis = (a) => rief.push(a); k.holeNach(60); assert.deepEqual(rief, ['koenigweg']); assert.match(k.ruesteKoenig()!, /verschnaufen/); assert.ok(k.z.feld!.geruestet);
});
test('Festland: jede Festung steht frei auf Gras, und jede Provinz hat Bauplätze für das, was sie gut kann', () => {
  for (let saat = 1; saat <= 25; saat++) {
    const s = landung(saat), k = s.karte; s.z.land = Array.from({ length: 81 }, (_, p) => p); s.z.feld!.frei = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    PROVINZEN.forEach((q, i) => { const f = festung(i), wo = `Saat ${saat}, ${q.name}`; if (i !== HEIMAT) for (let y = f.y - 2; y < f.y + 1; y++) for (let x = f.x - 2; x < f.x + 2; x++) { assert.equal(k.boden[y * B + x], GRAS, wo); assert.equal(k.natur[y * B + x], 0, wo); assert.ok(s.inBurg(x, y)); assert.ok(s.baubar('haus', x, y)); }
      for (const t of ['haus', ...Object.keys(q.mal)] as Typ[]) { let n = 0; for (const p of stuecke(i)) for (let j = 0; j < 100; j++) if (!s.baubar(t, (p % 9) * 10 + (j % 10), ((p / 9) | 0) * 10 + ((j / 10) | 0))) n++; assert.ok(n >= 8, `${wo}: ${n} Plätze für ${t}`); } });
  }
});

// ---------- Lehrzeit und Startmenü ----------
test('Lehrzeit: jedes Ziel macht schneller und günstiger, ab der zweiten Insel gilt sie nicht mehr', () => {
  const s = new Spiel(neuerStand(1)); let k = 0, g = Infinity; assert.equal(LEHREN.length, LEHRZIELE);
  for (let i = 0; i <= LEHRZIELE; i++) { s.z.ziel = i; assert.ok(s.lehrzeit() > k && s.lehrgeld() <= g); k = s.lehrzeit(); g = s.lehrgeld(); } assert.equal(k, 1); assert.equal(g, 1); assert.equal(s.preis('holzfaeller').holz, DEF.holzfaeller.kosten.holz);
  s.z.ziel = 0; assert.ok(s.preis('holzfaeller').holz! > DEF.holzfaeller.kosten.holz!); s.z.lauf = 2; assert.equal(s.lehrzeit(), 1); assert.equal(s.lehrgeld(), 1);
});
test('Neues Land geht auch ohne Markt: kein Festfahren in der Lehrzeit', () => { const s = new Spiel(neuerStand(3)); s.z.land = [40, 31, 39, 41, 49]; s.ordne(); const p = Array.from({ length: 81 }, (_, i) => i).find((i) => s.kaufbar(i))!; assert.equal(s.landPreis(p).muenze, undefined); s.z.w.muenze = 5; assert.ok(s.landPreis(p).muenze! > 0); });
test('Zwischenrufe kommen einmal, ohne Einführung nie, und alte Stände werden nicht belehrt', () => {
  const s = new Spiel(neuerStand(1)); assert.equal(ruf(s), null); s.z.hirsch = { x: 45, y: 50 } as never; const r = ruf(s)!; assert.equal(r.id, 'hirsch'); s.z.lehre = false; assert.equal(ruf(s), null); s.z.lehre = true; s.z.gelernt.push('hirsch'); assert.equal(ruf(s), null); assert.equal(new Set(RUFE.map((q) => q.id)).size, RUFE.length);
  const alt = JSON.parse(s.speichere()); delete alt.gelernt; delete alt.lehre; alt.lauf = 3; const q = lade(JSON.stringify(alt))!; assert.ok(q.z.gelernt.includes('gesell') && q.z.gelernt.includes('erbe')); assert.equal(ruf(q), null);
  const v = new Spiel(neuerStand(1)); v.z.zaehl.verloren = 1; assert.equal(ruf(v)?.id, 'verloren'); v.z.mal = 1; assert.notEqual(ruf(v)?.id, 'verloren'); v.z.mal = 0; v.z.reich = ['bluete']; assert.notEqual(ruf(v)?.id, 'verloren'); // der Trost gehört nur zur ersten Insel
});
test('Startmenü: Kurzfassung der Spielstände, Kulisse und Texte', () => {
  const s = schaudorf(); assert.ok(s.z.haeuser.length >= 20); const e = schau(2, s.speichere())!; assert.equal(e.haeuser, s.z.haeuser.length); assert.equal(e.platz, 2); for (const t of [null, '', 'Unsinn', '{}']) assert.equal(schau(1, t), null);
  assert.equal(abbild(new Spiel(neuerStand(1)).speichere()), null); assert.ok(abbild(s.speichere())); assert.match(titelText('start', [null, e, null], 1, ''), /data-m="weiter"/); assert.doesNotMatch(titelText('start', [null, null, null], 1, ''), /weiter|staende/);
});

test('Besuch am Tor: kommt bei Leerlauf, jede Bitte ist erfüllbar, das Gästebuch bleibt für immer', () => {
  const s = new Spiel(neuerStand(1)); for (const w of WAREN) s.z.w[w] = 1e6; s.z.land = [40, 31, 39, 41, 49]; s.ordne(); for (const t of ['holzfaeller', 'steinbruch', 'haus', 'hof', 'backhaus'] as Typ[]) { const o = s.besterPlatz(t)!; assert.equal(s.baue(t, o.x, o.y), null); }
  for (let i = 0; i < 170; i++) s.schritt(1); s.sekunde(); assert.equal(s.z.gast, null, 'erst nach einer ruhigen Weile'); const k = s.global();
  for (let i = 0; i < 20000 && s.z.gaeste.length < GAESTE.length; i++) {
    for (const w of WAREN) s.z.w[w] = 1e6; s.z.hier.gastAb = 0; s.z.fest.ab = 1e9; s.z.fall = s.z.unheil = null; s.z.unheilAb = s.z.fallAb = 1e9; s.schritt(1); s.sekunde(); const g = s.z.gast as Besuch | null; if (!g) continue; const b = GAESTE.find((q) => q.id === g.id)!.bitte;
    if (b.a === 'gib') assert.equal(s.beschenke(), null); else if (b.a === 'such') { assert.ok(s.mein(g.x, g.y) && !s.hausAuf(g.x, g.y)); assert.match(richtung(g.x, g.y), /^(im [NSWO]|gleich)/); assert.equal(s.finde(), null); } else if (b.a === 'stufe') { s.z.burg = 5; s.werteAuf(s.z.haeuser[0]!); } else if (b.a === 'bau') { const o = s.besterPlatz('haus')!; s.baue('haus', o.x, o.y); } else s.z.zaehl.hand = (s.z.zaehl.hand ?? 0) + 5;
  }
  assert.equal(new Set(s.z.gaeste).size, 12); assert.equal(s.beschenke(), 'Gerade wartet niemand'); assert.ok(s.global() > k * 1.2); s.z.ruhm = 1e9; s.z.lehre = false; s.z.gelernt = ['voll']; assert.equal(s.neuanfang(0, 2), null); assert.equal(s.z.gaeste.length, 12); assert.equal(s.z.lehre, false); assert.deepEqual(s.z.gelernt, ['voll']);
  const alt = JSON.parse(s.speichere()); delete alt.gast; delete alt.gaeste; assert.deepEqual(lade(JSON.stringify(alt))!.z.gaeste, []);
});

test('Naturwesen: versperren den Weg, ohne Wehr verliert man die Insel, mit Wehr wird der Weg frei', () => {
  const s = new Spiel(neuerStand(2)); s.z.ziel = 9; s.sekunde(); assert.equal(s.z.kampf!.nr, 0); for (const w of WAREN) s.z.w[w] = 1e6; assert.match(s.kaufeLand(41)!, /^Besiege zuerst: /); assert.match(mal(s)!, /^Besiege zuerst: /);
  for (let i = 0; i < 300; i++) s.schritt(1); assert.equal(s.z.kampf!.tobt, false, 'greift nie von allein an'); assert.equal(s.stelleDich(), null); assert.ok(s.neuanfang(0)); for (let t = 0; t < 70 && s.z.kampf; t++) { s.schritt(1); s.schlage(4); } assert.equal(s.z.wacht, 1); assert.equal(s.z.steine, 1); assert.equal(s.kaufeLand(41), null);
  s.z.ziel = 15; s.sekunde(); assert.equal(s.z.kampf!.nr, 1); assert.ok(s.aussicht() < 0.7); s.stelleDich(); for (let t = 0; t < 200 && !s.z.kampf?.aus; t++) { s.schritt(1); s.schlage(4); } assert.ok(s.z.kampf!.aus); const zeit = s.z.zeit, trost = s.trost(); assert.ok(trost >= 4); s.schritt(5); assert.equal(s.z.zeit, zeit, 'nach dem Fall steht alles still');
  const t = lade(s.speichere())!; assert.ok(t.z.kampf!.aus); assert.equal(t.nochmal(), null); assert.equal(t.z.kampf, null); assert.equal(t.z.wacht, 0); assert.equal(t.z.saat, 2); assert.equal(t.z.steine, 1 + trost); assert.equal(t.z.land.length, 1); assert.equal(t.wegFrei(), false); assert.equal(t.reichOffen(), false);
  t.z.steine = 1e6; t.z.rast = true; const k = t.global(); for (const id of ['klinge', 'turm', 'wall']) for (let i = 0; i < 7; i++) assert.equal(t.kaufeErbe(id), null); assert.ok(t.global() > k * 2); t.z.ziel = 30; t.z.mal = 1; for (let i = 0; i < 4; i++) { t.sekunde(); assert.equal(t.z.kampf!.nr, i); assert.ok(t.aussicht() > 1); t.stelleDich(); for (let j = 0; j < 400 && t.z.kampf; j++) { t.schritt(1); t.schlage(4); } assert.equal(t.z.kampf, null); }
  assert.ok(t.wegFrei()); assert.ok(t.reichOffen()); t.sekunde(); assert.equal(t.z.kampf, null); const alt = JSON.parse(t.speichere()); for (const f of ['kampf', 'wacht', 'wegfrei']) delete alt[f]; assert.ok(lade(JSON.stringify(alt))!.wegFrei(), 'alte Spielstände behalten ihren Fortschritt');
});
/** Spielt einen Kampf mit vier Klicks je Sekunde. abwehr: klickt Angriffe weg; gibt zurück, ob die Burg steht */
const kampf = (s: Spiel, abwehr = true): boolean => { for (let t = 0; t < 400; t++) { for (let i = 0; i < 4; i++) { s.schritt(0.25); const k = s.z.kampf; if (!k) return true; if (k.aus) return false; if (abwehr && k.dinge.length) s.triff(k.dinge[0]!); else s.schlage(); } } return false; };
const stark = (s: Spiel, st: number): void => { s.z.erbe = { ...s.z.erbe, klinge: st, turm: st, wall: st }; };
test('Jede Insel hat ihr eigenes Naturwesen, jeder Angriff ist eigen und lässt sich abwehren', () => {
  const eigen = GEGNER.filter((g) => !g.id.startsWith('rabea') && g.id !== 'wal').map((g) => g.angriffe[0]!.bild); assert.equal(new Set(eigen).size, eigen.length); for (const q of INSELN) assert.equal(wesenVon(q.id).length, 1, q.id); assert.equal(ERSTE, 4); assert.equal(wesenVon('fest').length, 4);
  for (const g of GEGNER) for (const a of g.angriffe.filter((q) => !q.list)) { assert.ok(a.schlag || a.zehrt || a.heilt || a.schirm || a.laehmt, g.id); assert.ok(a.zahl * a.schlaege < 4 * a.dauer, `${g.id}: ${a.bild} ist zu schaffen`); }
  for (const [nr, g] of GEGNER.entries()) for (const a of [0, 1, 2]) { const w = g.angriffe[a]; if (!w || w.list) continue; const s = new Spiel(neuerStand(2)); stark(s, 30); s.z.kampf = { nr, tobt: true, leben: 1e30, weg: 0, burg: s.burgMax(), aus: false, dinge: [], naechst: 0.1, a }; s.schritt(0.2); const k = s.z.kampf; assert.equal(k.dinge.length, w.zahl, g.id); for (let i = 0; i < w.zahl * w.schlaege; i++) assert.ok(s.triff(k.dinge[0]!)); assert.equal(k.dinge.length, 0); assert.equal(s.durch(), 1); }
});
test('Fremde Insel: ohne Wehr fällt die Burg und kostet Vorräte, mit Wehr und Abwehr gewinnt man', () => {
  for (const q of INSELN) { const s = reich(); s.z.wegfrei = true; s.z.siege = 1; assert.equal(s.neuanfang(0, 7, '', q.id), null); s.z.unheilAb = 1e9; s.z.wesen = []; for (const w of WAREN) s.z.w[w] = 1000; s.sekunde(); assert.equal(s.z.kampf, null); s.z.mal = 3; s.sekunde(); const g = GEGNER[s.z.kampf!.nr]!; assert.equal(g.ort, q.id); assert.match(mal(s)!, /^Besiege zuerst: /);
    stark(s, 2); s.stelleDich(); assert.equal(kampf(s), false, g.id); const vor = s.z.w.schmuck, steine = s.z.steine, trost = s.trost(); assert.equal(s.nochmal(), null); assert.equal(s.z.insel, q.id); assert.ok(Math.abs(s.z.w.schmuck - vor * 0.75) < 1); assert.equal(s.z.steine, steine + trost); s.sekunde(); assert.equal(s.z.kampf, null, 'erst eine Pause');
    s.z.zeit += 40; s.sekunde(); stark(s, 17); assert.ok(s.aussicht() > 1, g.id); s.stelleDich(); assert.equal(kampf(s), true, g.id); assert.ok(s.z.wesen.includes(g.id)); s.sekunde(); assert.equal(s.z.kampf, null, 'jedes kommt nur einmal'); }
});
test('Angriffe tun weh, wenn man sie nicht beachtet', () => {
  const bild = (nr: number, abwehr: boolean): Spiel => { const s = new Spiel(neuerStand(2)); s.z.kampf = { nr, tobt: true, leben: GEGNER[nr]!.leben * 0.5, weg: 0, burg: 60, aus: false, dinge: [], naechst: 0.1, a: 0 }; for (let i = 0; i < 24; i++) { s.schritt(0.25); if (abwehr) for (let j = 0; j < 9 && s.z.kampf.dinge.length; j++) s.triff(s.z.kampf.dinge[0]!); } return s; };
  for (const nr of [0, 2]) assert.ok(bild(nr, false).z.kampf!.burg < bild(nr, true).z.kampf!.burg, GEGNER[nr]!.id); assert.ok(bild(3, false).z.kampf!.leben > bild(3, true).z.kampf!.leben); const w = bild(7, false); w.z.kampf!.dinge = [{ a: 0, x: 0, y: 0, n: 1, ab: 0, bis: 1e9 }]; const l = w.z.kampf!.leben; w.schlage(5); assert.equal(w.z.kampf!.leben, l, 'der Wurm ist abgetaucht');
});
test('Rabea zieht gegen dich, lässt sich abwehren und wechselt am Ende die Seite', () => {
  const s = landung(), r = s.rivalin()!, rief: string[] = []; bestehe(s); s.ereignis = (a) => rief.push(a); erobere(s, 1); erobere(s, 3); const arten = new Set<string>();
  for (let i = 0; i < 60; i++) { r.ab = 0; r.zug = null; r.besetzt = null; r.schanzen = []; s.sekunde(); assert.ok(r.zug); arten.add((r.zug as Zug).art); } assert.deepEqual([...arten].sort(), ['rabe', 'schanze', 'ueberfall']);
  delete s.z.meister.kaserne; const zug = (art: Zug['art'], p: number): void => { r.zug = { art, p, bis: s.z.zeit + 40, kraft: 1, x: 45, y: 45 }; }; zug('ueberfall', 1); s.wehreAb(20); assert.equal(r.zug, null); assert.equal(r.besetzt, null); assert.equal(s.z.zaehl.rabea, 1);
  const o = festung(1), voll = s.lage('holzfaeller', o.x, o.y + 6); zug('ueberfall', 1); spiele(s, 42); s.sekunde(); assert.equal((r.besetzt as Rivalin['besetzt'])!.p, 1); assert.ok(s.lage('holzfaeller', o.x, o.y + 6) < voll); s.wehreAb(20); assert.equal(r.besetzt, null); assert.equal(s.lage('holzfaeller', o.x, o.y + 6), voll);
  zug('schanze', 0); spiele(s, 42); s.sekunde(); assert.ok(s.schanzKraft(0) < 1); s.holeNach(1800); assert.equal(s.z.feld!.rabea!.zug, null, 'wer nicht da ist, wird verschont'); s.z.unheilAb = 1e9; r.ab = 1e9;
  s.z.wacht = 0; s.z.kampfAb = 0; stark(s, 24); for (const p of [0, 2, 5, 6, 7, 8]) if (!s.frei(p)) s.z.feld!.frei.push(p); const wer: string[] = []; const wucht = (s.z.segenBis = 0, s.wucht()); for (let i = 0; i < 4; i++) { s.sekunde(); wer.push(GEGNER[s.z.kampf!.nr]!.id); assert.match(s.ruesteKoenig()!, /^Besiege zuerst: /); s.stelleDich(); assert.equal(kampf(s), true); } assert.deepEqual(wer, ['rabea1', 'vogel', 'rabea2', 'rabea3']);
  assert.ok(rief.includes('freundin')); assert.ok(r.freund); assert.equal(s.schanzKraft(0), 1); assert.ok(s.wucht() > wucht * 1.4); r.ab = 0; s.sekunde(); assert.equal(r.zug, null); const t = lade(s.speichere())!; assert.ok(t.z.feld!.rabea!.freund);
  const alt = JSON.parse(s.speichere()); delete alt.feld.rabea; delete alt.wesen; delete alt.kampfAb; delete alt.wegfrei; const q = lade(JSON.stringify(alt))!; q.sekunde(); assert.ok(q.rivalin()); assert.equal(q.z.wesen.length, 4);
});
test('Naturwesen: wer das Spiel schließt, verliert dadurch nichts', () => {
  const s = new Spiel(neuerStand(2)); s.z.ziel = 9; s.sekunde(); s.stelleDich(); s.schritt(5); s.holeNach(4000); assert.equal(s.z.kampf!.tobt, false); assert.equal(s.z.kampf!.aus, false); s.stelleDich(); assert.equal(s.z.kampf!.weg, 0);
});

test('Burg: sechs Ausbaustufen, jede macht schneller und zäher, neu mit jeder Insel', () => {
  const s = new Spiel(neuerStand(4)); assert.equal(s.z.burg, 0); assert.match(s.baueBurg()!, /wachsen/); s.z.haeuser = Array.from({ length: 60 }, (_, i) => ({ id: i + 1, typ: 'haus' as const, x: 30 + 2 * (i % 10), y: 30 + 2 * Math.floor(i / 10), st: 1 })); assert.match(s.baueBurg()!, /reicht/); s.z.kampf = { nr: 0, tobt: false, leben: 9, weg: 0, burg: s.burgMax(), aus: false, dinge: [], naechst: 6, a: 0 };
  for (let i = 1; i < BURG_NAMEN.length; i++) { for (const w of WAREN) s.z.w[w] = 1e12; const g = s.global(), b = s.burgMax(), st = s.z.w.stein; assert.equal(s.baueBurg(), null); assert.equal(s.z.burg, i); assert.ok(s.global() > g && s.burgMax() > b && s.z.w.stein < st); assert.equal(s.z.kampf.burg, s.burgMax()); } assert.equal(s.burgPreis(), null); assert.match(s.baueBurg()!, /Prächtiger/);
  assert.equal(lade(s.speichere())!.z.burg, 5); const alt = JSON.parse(s.speichere()); delete alt.burg; alt.mal = 3; assert.equal(lade(JSON.stringify(alt))!.z.burg, 4); s.z.kampf = null; s.z.ruhm = 1e9; assert.equal(s.neuanfang(1, 5), null); assert.equal(s.z.burg, 0);
});
test('Häuser wachsen sechsmal sichtbar, die Bilder kennen alle Völker', () => { assert.deepEqual(WUCHS.map((n) => wuchs(n)), [1, 2, 3, 4, 5, 6]); assert.equal(wuchs(2), 0); assert.ok(WUCHS.at(-1)! <= 60); assert.deepEqual(STAEMME.map((v) => volk(v.farbe)), [0, 1, 2, 3]); assert.equal(volk('#123456'), -1); });
const mitVolk = (v: number, saat = 5): Spiel => { const s = reich(saat); s.z.stamm = v; pflanze(s); for (const w of WAREN) s.z.w[w] = 1e9; return s; };
test('jedes Volk hat ein eigenes Gebäude, und nur dieses Volk kann es bauen', () => {
  assert.equal(GABEN.length, STAEMME.length); assert.equal(TYPEN.filter((t) => DEF[t].volk !== undefined).length, STAEMME.length);
  for (let v = 0; v < STAEMME.length; v++) {
    const s = mitVolk(v), t = eigenbau(v); assert.equal(s.zahl(t), 1, t); spiele(s, 3); if (DEF[t].raus) assert.equal(s.last.get(s.z.haeuser.find((h) => h.typ === t)!.id), 1, t);
    for (const q of TYPEN) if (DEF[q].volk !== undefined && q !== t) { assert.equal(s.offen(q), false); assert.notEqual(s.baue(q, 1, 1), null); }
    for (let i = 0; i < 2; i++) { while (s.arbeiter() + DEF[t].leute > s.leute()) { mehrLand(s, 'haus'); const o = s.besterPlatz('haus')!; assert.equal(s.baue('haus', o.x, o.y), null); } mehrLand(s, t); const o = s.besterPlatz(t)!; assert.equal(s.baue(t, o.x, o.y), null); } assert.match(s.baue(t, 1, 1)!, /Mehr als 3/);
  }
});
test('kein Ziel, Wunsch oder Nachfolger verlangt ein Volksgebäude', () => {
  const eigen = (t?: string): boolean => !!t && DEF[t as Typ]?.volk !== undefined; for (const q of [...ZIELE.map((z) => z.wenn), ...INSELN.flatMap((i) => i.wuensche.map((w) => w.wenn))]) assert.equal('t' in q && eigen(q.t), false);
  for (const t of TYPEN) assert.equal(eigen(DEF[t].nach), false); for (const f of FORSCHUNG) assert.equal(eigen(f.ab), false); for (const f of FAELLE) assert.equal(eigen(f.braucht) || eigen(f.a.schub?.[0]) || eigen(f.b.schub?.[0]), false);
});
test('Volksgabe: erst mit dem Gebäude, dann mit Pause, bei jedem Volk anders', () => {
  const leer = reich(); assert.equal(gabeDa(leer), false); assert.match(rufeGabe(leer)!, /Dafür brauchst du/); const bringt: string[] = [];
  for (let v = 0; v < 4; v++) {
    const s = mitVolk(v); s.z.siege = 1; const vor = { ...s.z.w }, hof = s.typKraft('hof'), perlen = s.z.hafen.perlen; let orte = 0; assert.equal(rufeGabe(s, (_, o) => { orte = o.length; }), null); assert.ok(orte > 0);
    bringt.push(WAREN.filter((w) => s.z.w[w] > vor[w]).join()); assert.equal(s.z.hafen.perlen - perlen, v === 1 ? 1 : 0); assert.equal(s.typKraft('hof') / hof, v === 2 ? 2 : 1);
    assert.notEqual(rufeGabe(s), null); s.z.zeit += FEST_DAUER + 1; assert.ok(gabeWarten(s) > 0); const h2 = s.typKraft('hof'); s.z.hier.festBis = 0; assert.equal(s.typKraft('hof'), h2); s.z.zeit += GABE_PAUSE; assert.equal(rufeGabe(s), null);
    s.z.ruhm = 1e9; assert.equal(s.neuanfang((v + 1) % 4, 9), null); assert.equal(gabeWarten(s), 0); assert.equal(gabeDa(s), false);
  }
  assert.deepEqual(bringt, ['holz', 'brot,muenze', '', 'kohle,erz,gold']);
});
test('Leuchtturm und Runenschmiede helfen, das Lotsenlicht ist gedeckelt', () => {
  const s = mitVolk(1), h = s.z.haeuser.find((q) => q.typ === 'leuchtturm')!; h.st = 1; const f = s.typKraft('fischer'), d = s.reiseDauer(0); h.st = 21; assert.ok(s.typKraft('fischer') > f * 1.15); assert.ok(s.reiseDauer(0) < d); h.st = 5000; assert.equal(lotsenlicht(s), 0.75);
  const r = mitVolk(3), k = r.typKraft('erzmine'); r.z.haeuser.find((q) => q.typ === 'runenschmiede')!.st += 20; assert.ok(r.typKraft('erzmine') > k * 1.15); const b = r.typKraft('hof'); r.z.stamm = 0; assert.ok(r.typKraft('hof') <= b);
});
test('Volksgebäude in Spielständen: laden, fremde stören nicht, alte Stände ohne Gabe gehen', () => {
  const s = mitVolk(3); rufeGabe(s); const t = lade(s.speichere())!; assert.equal(gabeWarten(t), gabeWarten(s)); t.z.stamm = 0; assert.equal(gabeDa(t), false); spiele(t, 5); t.sekunde(); const h = t.z.haeuser.find((q) => q.typ === 'runenschmiede')!; assert.equal(t.reisseAb(h), null);
  const alt = JSON.parse(s.speichere()); delete alt.hier.gabeAb; assert.equal(gabeWarten(lade(JSON.stringify(alt))!), 0);
});
test('Schatzkammer: jeder Gegner lässt eine Trophäe da, und jede wirkt nur auf dem Sockel', () => {
  assert.deepEqual(TROPHAEEN.map((t) => t.id), GEGNER.map((g) => g.id)); assert.equal(new Set(TROPHAEEN.map((t) => t.text)).size, 18); for (const p of PAARE) for (const id of [p.a, p.b]) assert.ok(TROPHAEEN.some((t) => t.id === id)); assert.deepEqual([0, 4, 7, 8, 13, 14, 18].map(sockel), [3, 3, 3, 4, 4, 5, 5]);
  const s = reich(); pflanze(s); s.satt = true; s.z.wesen = GEGNER.map((g) => g.id); s.z.zaehl.fahrt = 25; const regen = (() => { for (let t = 0; t < 4800; t++) { s.z.zeit = t; if (s.regen()) return t; } return 0; })(); assert.ok(regen);
  s.z.erbe.klinge = 20; const hand = (): number => { s.z.ernte = {}; for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) { const m = s.karte.natur[y * B + x] === EICHE ? s.sammle(x, y) : null; if (m) return m.holz!; } return 0; }, bei = <T>(t: number, f: () => T): T => { const v = s.z.zeit; s.z.zeit = t; const q = f(); s.z.zeit = v; return q; }, WI = 910, SO = 1;
  const mass: Record<string, [() => number, number]> = { dornen: [hand, 2], woelfe: [() => bei(WI + 1080, () => s.typKraft('hof')), 5], riese: [() => s.typKraft('steinbruch'), 1.5], hain: [() => bei(regen, () => s.global()), 1.25], hummel: [() => s.global(), 1.1], krabbe: [() => s.reisePerlen(4), 1.5], schlange: [() => s.typKraft('goldmine'), 1.4], molch: [() => s.typKraft('stahlwerk'), 1.4], baer: [() => bei(WI, () => s.global()), 1.25], spinne: [() => { const h = s.z.haeuser.find((q) => q.typ === 'traeger')!; return s.traegerBei(h.x, h.y); }, 1.5], wal: [() => bei(225, () => s.global()), 1.25], rabea1: [() => s.wucht(), 1.3], rabea2: [() => s.hieb(0), 1.25], vogel: [() => { s.z.segenAb = 0; s.rufeSegen(); const d = s.z.segenBis - s.z.zeit; s.z.segenBis = 0; return d; }, 1.5], wurm: [() => { const v = s.speichere(), t = lade(v)!; return t.holeNach(1e6).sek; }, 3] };
  s.z.zeit = SO; for (const [id, [f, k]] of Object.entries(mass)) { const vor = f(); assert.ok(vor > 0, id); assert.equal(stelleAuf(s, id), null, id); assert.ok(Math.abs(f() / vor - k) < 1e-9, `${id}: ${f() / vor} statt ${k}`); assert.ok(stelleAuf(s, id)); assert.equal(nimmAb(s, id), null); assert.ok(Math.abs(f() - vor) < 1e-9 * vor, id + ' wirkt nicht mehr'); assert.ok(nimmAb(s, id)); }
  const zufall0 = Math.random, ruhe = (): number => { Math.random = () => 0.5; s.z.hirsch = null; s.z.hirschAb = 0; s.sekunde(); Math.random = zufall0; return s.z.hirschAb - s.z.zeit; }, r = ruhe(); stelleAuf(s, 'keiler'); assert.ok(Math.abs(ruhe() / r - 0.5) < 1e-9); nimmAb(s, 'keiler'); s.z.hirsch = null;
  const bote = (): number => { s.z.auftraege = [{ wer: 'x', will: {}, lohn: {}, siegel: 1 }]; s.z.auftragAb = 0; assert.equal(s.lehneAb(0), null); return s.z.auftragAb - s.z.zeit; }, b = bote(); stelleAuf(s, 'krake'); assert.ok(Math.abs(bote() / b - 0.5) < 1e-9); nimmAb(s, 'krake');
  const k = s.global(); for (const id of ['rabea3', 'dornen', 'riese', 'krake', 'wurm']) assert.equal(stelleAuf(s, id), null); assert.ok(Math.abs(s.global() / k - 1.2) < 1e-9); assert.match(stelleAuf(s, 'wal')!, /voll/);
});
test('Schatzkammer: Paare entdeckt man selbst, im Kampf ist zu, und alles bleibt über Neuanfang und Laden', () => {
  const s = reich(); pflanze(s); s.z.wesen = GEGNER.map((g) => g.id); const rief: string[] = []; s.ereignis = (a) => rief.push(a); const wie = (id: string): (() => number) => ({ garten: () => { const i = s.karte.natur.findIndex((n, j) => n === EICHE && !!s.mein(j % B, (j / B) | 0) && !s.hausAuf(j % B, (j / B) | 0) && !s.inBurg(j % B, (j / B) | 0)); s.z.ernte = {}; for (let j = 0; j < 8; j++) s.sammle(i % B, (i / B) | 0); return s.z.ernte[i]![1] - s.z.zeit; }, winter: () => s.global(), fels: () => s.typKraft('steinbruch'), koeder: () => { s.z.hirsch = { x: 0, y: 0, bis: 1e9 }; return s.fangeHirsch()!.holz!; }, see: () => s.reiseDauer(1), himmel: () => { s.z.segenAb = 0; s.rufeSegen(); s.z.segenBis = 0; return s.z.segenAb - s.z.zeit; } })[id]!;
  s.z.zeit = 910; s.satt = false; const soll: Record<string, number> = { garten: 1 / 3, winter: 1.25 * 1.15, fels: 1.5 * 1.25, koeder: 2, see: 0.75, himmel: 0.75 };
  for (const p of PAARE) { const f = wie(p.id), vor = f(); assert.equal(stelleAuf(s, p.a), null); assert.ok(!s.z.schatz.paare.includes(p.id)); assert.equal(stelleAuf(s, p.b), null); assert.ok(s.z.schatz.paare.includes(p.id)); assert.ok(Math.abs(f() / vor - soll[p.id]!) < 1e-6, `${p.id}: ${f() / vor}`); nimmAb(s, p.a); nimmAb(s, p.b); } assert.equal(rief.filter((a) => a === 'paar').length, 6);
  for (const id of ['hain', 'wal', 'baer', 'molch', 'dornen']) stelleAuf(s, id); assert.equal(rief.filter((a) => a === 'paar').length, 6, 'jedes Paar meldet sich einmal'); s.z.kampf = { nr: 0, tobt: true, leben: 9, weg: 0, burg: 9, aus: false, dinge: [], naechst: 9, a: 0 }; assert.match(nimmAb(s, 'wal')!, /Kampf/); s.z.schatz.auf.pop(); assert.match(stelleAuf(s, 'riese')!, /Kampf/); s.z.kampf = null; assert.equal(stelleAuf(s, 'dornen'), null);
  s.z.ruhm = 1e9; const vor = structuredClone(s.z.schatz); assert.equal(s.neuanfang(0, 3), null); assert.deepEqual(s.z.schatz, vor); assert.equal(s.z.wesen.length, 18); assert.deepEqual(lade(s.speichere())!.z, s.z); assert.ok(reiterDa(s).includes('schatz')); assert.ok(reiterDa(s).length <= 10);
  const alt = JSON.parse(s.speichere()); delete alt.schatz; const t = lade(JSON.stringify(alt))!; assert.deepEqual(t.z.schatz, { auf: [], paare: [] }); assert.equal(schatzZahl(t), 5); assert.equal(stelleAuf(t, 'wal'), null);
  for (const q of [null, 7, { auf: 'x' }, { auf: ['wal', 'wal', 'xy', 'hain', 'baer', 'molch', 'krake', 'riese'], paare: ['quatsch', 'see'] }]) { const u = lade(JSON.stringify({ ...alt, schatz: q }))!; assert.ok(u.z.schatz.auf.length <= 5); assert.ok(!u.z.schatz.paare.includes('quatsch')); assert.ok(u.global() > 0); }
  const n = new Spiel(neuerStand(2)), hoert: string[] = []; n.ereignis = (a) => hoert.push(a); assert.ok(!reiterDa(n).includes('schatz')); assert.match(stelleAuf(n, 'dornen')!, /noch nicht/); n.z.ziel = 9; n.sekunde(); n.stelleDich(); n.schlage(1e6); assert.ok(hoert.includes('trophaee')); assert.ok(reiterDa(n).includes('schatz')); assert.equal(schatzZahl(n), 1); assert.equal(stelleAuf(n, 'dornen'), null); assert.equal(schatzZahl(n), 0);
});
test('Sprachen: Sätze, Zahlen, Namen und Bruchstücke werden übersetzt, Unbekanntes bleibt deutsch', () => {
  stelleSprache('en'); setzeTafel({ 'Besitze {0} {1}': 'Own {0} {1}', 'Besitze {0}': 'Own {0}', Eisen: 'iron', 'Erfolg:': 'Achievement:', 'Großer Tag': 'Big day', 'Alles arbeitet {0} % schneller': 'Everything works {0}% faster', 'Von {0} nach {1}': 'To {1} from {0}', 'Ihre Raben fangen deine Schläge ab': 'Her ravens catch your blows', Holz: 'wood' });
  assert.equal(sage('Besitze 1,5 Mio. Eisen'), 'Own 1.5M iron'); assert.equal(sage('Erfolg: Großer Tag (+3 %)'), 'Achievement: Big day (+3%)'); assert.equal(sage('Alles arbeitet 15 % schneller. Ihre Raben fangen deine Schläge ab.'), 'Everything works 15% faster. Her ravens catch your blows.'); assert.equal(sage('Von Holz nach Eisen'), 'To iron from wood'); assert.equal(sage('10 000'), '10,000'); assert.equal(sage('2,45 Tsd.'), '2.45K'); assert.equal(sage(' Holz '), ' wood ');
  assert.equal(fehlt.size, 0); assert.equal(sage('Das kennt keiner'), 'Das kennt keiner'); assert.ok(fehlt.has('Das kennt keiner')); assert.equal(wunschSprache('fr-CA'), 'fr'); assert.equal(wunschSprache('it'), 'en'); stelleSprache('de'); assert.equal(sage('Besitze 1,5 Mio. Eisen'), 'Besitze 1,5 Mio. Eisen');
});
test('Sprachen: jeder Text aus dem Code steht in allen Tafeln, mit denselben Lücken', async () => {
  const { sammle } = await import('../werkzeuge/texte.mjs' as string) as { sammle: () => Map<string, string> }, alle = [...sammle().keys()], luecken = (t: string): string => [...new Set(t.match(/\{\d+\}/g) ?? [])].sort().join();
  for (const t of [EN, ES, FR]) { assert.deepEqual(alle.filter((k) => !(k in t)), []); for (const k in t) { assert.equal(luecken(t[k]!), luecken(k), k); assert.ok(t[k]!.trim(), k); } }
});
test('Zwei Fenster: das jüngere übernimmt, das ältere sichert vorher', () => {
  const m = new Map<string, string>(), ab = { lies: (k: string) => m.get(k) ?? null, schreib: (k: string, v: string | null) => { if (v === null) m.delete(k); else m.set(k, v); return true; } }, a = new Wache(ab, 'a'), b = new Wache(ab, 'b');
  assert.equal(a.lage(1), 'frei'); assert.equal(a.bitte(1), false); a.nimm(1); assert.equal(a.lage(1), 'mein'); assert.equal(b.lage(2), 'frei');
  assert.equal(b.bitte(1), true); assert.equal(a.lage(1), 'bittet'); assert.equal(b.bereit(1), false); a.gibAb(1); assert.equal(b.bereit(1), true); assert.equal(a.lage(1), 'fremd'); a.geh(1); assert.equal(b.lage(1), 'mein'); b.geh(1); assert.equal(a.lage(1), 'frei');
  const c = new Wache({ lies: () => null, schreib: () => false }); assert.equal(c.bitte(1), false); assert.equal(c.lage(1), 'mein'); assert.ok(c.bereit(1)); // ohne Speicher spielt jedes Fenster für sich
  // Das ältere Fenster antwortet, noch bevor das jüngere seinen Zettel nachliest: Es darf den Speicher deshalb nicht für kaputt halten, sonst hielte es nie wieder an
  { const l = new Map<string, string>([['grenzstein-fenster-1', 'a!']]), alt = new Wache({ lies: (k) => l.get(k) ?? null, schreib: (k, v) => { l.set(k, v!); return true; } }, 'a'), neu = new Wache({ lies: (k) => l.get(k) ?? null, schreib: (k, v) => { l.set(k, v!); alt.gibAb(1); return true; } }, 'b'); assert.equal(neu.bitte(1), true); assert.equal(neu.ohne, false); assert.ok(neu.bereit(1)); neu.nimm(1); new Wache({ lies: (k) => l.get(k) ?? null, schreib: (k, v) => { l.set(k, v!); return true; } }, 'c').bitte(1); assert.equal(neu.lage(1), 'bittet'); }
});
test('Mengenwahl: verteilt Stufen auf die niedrigsten Häuser und zahlt genau den gezeigten Preis', () => {
  const s = new Spiel(neuerStand(1)); s.z.lauf = 2; s.z.burg = 5; s.z.haeuser = [5, 1, 3].map((st, i) => ({ id: i + 1, typ: 'saegewerk' as const, x: 40 + i * 2, y: 50, st })); s.ordne();
  for (const w of WAREN) s.z.w[w] = 1e6; const p = plane(s, 'saegewerk', 10)!; assert.deepEqual(p.teile.map(([h, n]) => h.st + n).sort(), [6, 6, 7]);
  const holz = s.z.w.holz; for (const [h, n] of p.teile) assert.equal(s.werteAuf(h, n), null); assert.ok(Math.abs(holz - s.z.w.holz - p.preis.holz!) < 1e-6);
  const q = plane(s, 'saegewerk', 0)!; assert.ok(q.geht && q.zahl > 10); for (const [h, n] of q.teile) assert.equal(s.werteAuf(h, n), null); assert.equal(plane(s, 'saegewerk', 1)!.geht, false); assert.equal(plane(s, 'markt', 1), null);
  s.z.insel = 'moor'; for (const h of s.z.haeuser) h.st = 24; assert.equal(plane(s, 'saegewerk', 10)!.zahl, 3); for (const h of s.z.haeuser) h.st = 25; assert.equal(plane(s, 'saegewerk', 0), null);
});
test('Große Zahlen lassen sich ausschreiben', () => { assert.equal(kurz(1234567), '1,23 Mio.'); opt.lang = true; assert.equal(kurz(1234567), '1.234.567'); opt.lang = false; });
// ---------- Prüfungen ----------
const reisend = (): Spiel => { const s = new Spiel(neuerStand(5)); Object.assign(s.z, { reich: ['bluete', 'wald', 'moor'], steine: 321, steineJe: 900, lauf: 5, siege: 3 }); s.z.w.holz = 777; s.z.erfolge.push(ERFOLGE[0]!.id); return s; };
test('Prüfungen: erst ab drei Inseln im Reich, nie zwei zugleich', () => {
  const s = new Spiel(neuerStand(5)); assert.ok(trittAn(s, 'frost', 0)); assert.equal(s.z.pruef, null); const r = reisend(); assert.equal(trittAn(r, 'frost', 2), null); assert.equal(r.z.stamm, 2); assert.ok(trittAn(r, 'land', 0)); assert.ok(r.neuanfang(0)); assert.equal(r.malPreis(), null);
  assert.equal(new Set(PRUEFUNGEN.map((p) => p.id)).size, 8); for (const p of PRUEFUNGEN) assert.ok(p.stufen[0] < p.stufen[1] && p.stufen[1] < p.stufen[2]);
});
test('Prüfungen: Abbruch verliert nichts, auch mitten drin gesichert und geladen', () => {
  for (const p of PRUEFUNGEN) {
    const s = reisend(), vor = JSON.parse(JSON.stringify(s.z)); assert.equal(trittAn(s, p.id, 1), null); for (let i = 0; i < 90; i++) { s.schritt(1); s.sekunde(); }
    const g = lade(JSON.stringify(s.z))!; assert.ok(g, p.id); assert.equal(g.z.pruef!.id, p.id); assert.equal(g.z.pruef!.heim.steine, 321); assert.equal(kehreZurueck(g), null);
    for (const k of ['steine', 'steineJe', 'lauf', 'siege', 'stamm', 'reich', 'erbe', 'haeuser', 'land', 'saat', 'pruefungen'] as const) assert.deepEqual(g.z[k], vor[k], `${p.id}: ${k}`); for (const e of vor.erfolge) assert.ok(g.z.erfolge.includes(e)); assert.ok(g.z.w.holz >= 777); assert.equal(g.z.pruef, null);
  }
});
test('Prüfungen: alte Stände laden, unbekannte Prüfung führt heim', () => {
  const alt = JSON.parse(JSON.stringify(reisend().z)); delete alt.pruefungen; delete alt.pruef; const a = lade(JSON.stringify(alt))!; assert.deepEqual(a.z.pruefungen, {}); assert.equal(a.z.pruef, null); assert.equal(a.z.steine, 321);
  const s = reisend(); trittAn(s, 'nacht', 0); s.z.pruef!.id = 'gibtsnicht'; const h = lade(JSON.stringify(s.z))!; assert.equal(h.z.pruef, null); assert.equal(h.z.steine, 321);
});
test('Prüfungen: jede ist in allen drei Rängen schaffbar, und der Rang gilt daheim', () => {
  for (const p of PRUEFUNGEN) { const e = pruefe(p.id, 0, 90); assert.equal(e.min.length, 3, `${p.id}: ${e.min}`); assert.equal(e.s.z.pruef!.heim.pruefungen[p.id], 3); assert.equal(kehreZurueck(e.s), null); assert.equal(e.s.z.pruefungen[p.id], 3); assert.ok(trittAn(e.s, p.id, 0)); }
});
test('Prüfungen: Völker helfen einander nur dort, wo es steht, und niemand überholt das Volk, das es am besten kann', () => {
  const kraft = (v: number, id: string, t: Typ): number => { const s = reisend(); assert.equal(trittAn(s, id, v), null); return s.typKraft(t); };
  for (const id of ['daecher', 'land', 'kassen', 'nacht']) for (const t of ['holzfaeller', 'saegewerk'] as Typ[]) for (const v of [1, 2, 3]) { const q = kraft(0, id, t) / kraft(v, id, t); assert.ok(q > 1 && q < 1.3, `${id} ${t} ${v}: ${q}`); assert.equal(kraft(0, 'jagd', t) / kraft(v, 'jagd', t), 2); }
  for (const v of [0, 2, 3]) { assert.equal(kraft(1, 'nacht', 'markt'), kraft(v, 'nacht', 'markt')); assert.equal(kraft(1, 'land', 'markt'), 2 * kraft(v, 'land', 'markt')); const q = kraft(1, 'frost', 'fischer') / kraft(v, 'frost', 'fischer'); assert.ok(q > 1.3 && q < 1.4, `${v}: ${q}`); }
  assert.equal(kraft(1, 'daecher', 'steinbruch'), kraft(0, 'daecher', 'steinbruch'));
  const s = reisend(), t = reisend(); s.z.stamm = 0; t.z.stamm = 1; assert.equal(s.typKraft('holzfaeller') / t.typKraft('holzfaeller'), 2); // auf der Reise gilt nur die eigene Stärke
});
test('Prüfungen: Sonderregeln gelten nur dort', () => {
  const in_ = (id: string): Spiel => { const s = reisend(); assert.equal(trittAn(s, id, 0), null); return s; };
  assert.equal(in_('fuenfzehn').hoechstStufe(), 15); { const s = reisend(); s.z.burg = 5; assert.ok(s.hoechstStufe() > 15); } assert.ok(in_('frost').winter()); assert.equal(in_('kassen').bekannt('markt'), false);
  const s = in_('daecher'); for (const w of ['holz', 'stein', 'brett'] as Ware[]) s.z.w[w] = 1e6; for (const t of ['holzfaeller', 'steinbruch', 'saegewerk'] as Typ[]) s.z.haeuser.push({ id: ++s.z.nr, typ: t, x: 40, y: 40, st: 1 }); assert.ok(verbot(s, 'hof')); assert.equal(verbot(s, 'haus'), null); assert.equal(verbot(s, 'saegewerk'), null);
});
test('Prüfungen: Gaben wirken beim Neuanfang', () => {
  const s = reisend(); Object.assign(s.z.pruefungen, { land: 3, daecher: 2, nacht: 1, fuenfzehn: 1 }); assert.equal(traegerWeit(s.z), 8); s.z.ruhm = 1e15; assert.equal(s.neuanfang(1), null); assert.equal(s.z.pruefungen.land, 3); assert.ok(s.z.land.length >= 4); assert.deepEqual(s.z.haeuser.map((h) => h.typ).sort(), ['haus', 'holzfaeller', 'steinbruch']); assert.ok(s.z.haeuser.every((h) => h.st >= 6));
  for (let saat = 1; saat <= 60; saat++) { const n = new Spiel(neuerStand(saat)); n.z.ruhm = 1e15; n.neuanfang(0, saat); const ohne = n.z.land.length, m = new Spiel(neuerStand(saat)); m.z.ruhm = 1e15; m.z.pruefungen.land = 3; m.neuanfang(0, saat); assert.equal(m.z.land.length, ohne + 3, `Saat ${saat}`); }
});
test('Marthes Pfeil führt vor den Minen zu einem Berg', () => {
  let n = 0; for (let saat = 1; saat <= 6; saat++) { const s = new Spiel(neuerStand(saat)); s.z.lehre = true; s.z.wegfrei = true; s.ordne(); for (const w of WAREN) s.z.w[w] = 1e6; const feld = (z: number): number => { s.z.ziel = z; const f = hinweis(s, null, null)?.feld; return f ? Math.floor(f[1] / 10) * 9 + Math.floor(f[0] / 10) : -1; }, berge = (p: number): number => { let b = 0; for (let k = 0; k < 100; k++) if (s.karte.boden[(((p / 9) | 0) * 10 + ((k / 10) | 0)) * 90 + (p % 9) * 10 + (k % 10)] === 4) b++; return b; };
    const da = [...Array(81).keys()].filter((p) => s.kaufbar(p) && s.karte.fund[p] !== 3 && berge(p) > 12); if (da.length) { n++; assert.ok(berge(feld(16)) > 12); } assert.ok(feld(11) >= 0); }
  assert.ok(n > 0);
});
const freund = (id: string, kap = 0, ort = ''): Freund => ({ id, kap, ort, selbst: !!ort, bitte: null, ab: 1e15 });
test('Gefährten: acht eigene Leute, jede Bitte ist überall zu erfüllen, alle drei Kapitel', () => {
  assert.equal(GEFAEHRTEN.length, 8); assert.equal(new Set(GEFAEHRTEN.map((q) => q.name)).size, 8); assert.equal(new Set(GEFAEHRTEN.flatMap((q) => q.kapitel.map((k) => k.titel))).size, 24);
  for (const q of GEFAEHRTEN) { assert.ok(q.gern.some((t) => !DEF[t].insel), q.id + ' findet auch auf der ersten Insel einen Platz'); for (const t of q.gern) { assert.ok(DEF[t].raus && DEF[t].volk === undefined, t); } for (const w of [q.wunsch, ...q.kapitel.map((k) => k.wunsch)]) if (w.a === 'gib') assert.ok(w.w.includes('holz') || w.w.includes('stein'), q.id); for (const x of [q.hallo, q.dank, q.gabeText, ...q.kapitel.flatMap((k) => [k.bitte, k.text])]) assert.doesNotMatch(x, /[–—]/); }
  const s = reich(); pflanze(s); s.z.lauf = 9; s.z.siege = 1; s.z.zaehl.fahrt = 1; s.z.dauer = 9000; const rief: string[] = []; s.ereignis = (a) => rief.push(a); s.z.weltreich = 1; const g = s.global();
  for (let i = 0; i < 40000 && s.z.freunde.da.filter((f) => f.kap === 3).length < 8; i++) {
    s.z.gast = s.z.fall = s.z.unheil = s.z.kampf = null; s.z.gaeste = GAESTE.map((q) => q.id); s.z.wesen = GEGNER.map((q) => q.id); s.z.unheilAb = s.z.fallAb = 1e9; s.z.zeit = 20 + (i % 30); s.z.dauer += 1; s.sekunde();
    for (const f of [s.z.freunde.neu, ...s.z.freunde.da]) { const q = f && wunschVon(s, f.id); if (!q) continue; const a = q.w.a; if (a === 'gib') s.z.w[q.b.w!] = Math.max(10, q.b.n * 0.3); else if (a === 'aus') s.z.meister.hof = (s.z.meister.hof ?? 0) + 5; else if (a !== 'dienst') s.z.zaehl[a] = (s.z.zaehl[a] ?? 0) + 1; erhoere(s, f!.id); }
  }
  assert.deepEqual(s.z.freunde.da.map((f) => f.kap), Array(8).fill(3)); assert.equal(rief.filter((a) => a === 'freundda').length, 8); assert.equal(rief.filter((a) => a === 'freundkapitel').length, 24); assert.equal(new Set(s.z.freunde.da.map((f) => f.ort)).size, 8, 'jeder hat einen eigenen Platz'); assert.ok(s.global() > g); assert.match(erhoere(s, 'alwin')!, /keine Bitte/);
});
test('Gefährten: helfen nur an ihrem Platz, Umsetzen ist frei, Lieblingsorte zählen doppelt', () => {
  const s = reich(); pflanze(s); s.z.siege = 1; s.z.freunde.ab = 1e15; const h = s.z.haeuser.find((q) => q.typ === 'holzfaeller')!, m = s.z.haeuser.find((q) => q.typ === 'markt')!, w = s.z.haeuser.find((q) => q.typ === 'haus')!, k = s.kraft(h), km = s.kraft(m), dauer = s.reiseDauer(0), g = s.global();
  assert.ok(weiseZu(s, 'alwin', String(h.id))); s.z.freunde.da = [freund('alwin'), freund('hinnerk')]; assert.equal(weiseZu(s, 'alwin', String(h.id)), null); const a = s.z.freunde.da[0]!; assert.ok(Math.abs(s.kraft(h) / k - 1 - hilfe(s, a)) < 1e-9 && hilfe(s, a) > 0.1); assert.equal(s.kraft(m), km); assert.equal(s.z.freunde.da[1]!.ort, 'schiff'); assert.ok(s.reiseDauer(0) < dauer);
  assert.equal(weiseZu(s, 'alwin', String(m.id)), null); assert.equal(s.kraft(h), k); assert.ok(s.kraft(m) > km && s.kraft(m) / km < 1 + hilfe(s, a, String(h.id))); assert.match(weiseZu(s, 'alwin', String(w.id))!, /nichts zu helfen/); const vorher = s.kraft(m); a.kap = 2; s.ordne(); assert.ok(s.kraft(m) > vorher);
  assert.equal(weiseZu(s, 'alwin', 'burg'), null); assert.ok(s.global() > g); assert.equal(weiseZu(s, 'hinnerk', 'burg'), null); assert.equal(freundIn(s, 'burg')!.id, 'hinnerk'); assert.ok(a.ort && a.ort !== 'burg', 'wer weichen muss, findet selbst etwas');
  const o = a.ort, alt = s.z.haeuser.find((q) => q.id === +o)!; s.z.haeuser = s.z.haeuser.filter((q) => q !== alt); s.ordne(); s.sekunde(); assert.notEqual(a.ort, o); assert.ok(a.ort);
});
test('Gefährten: die Gaben nach dem dritten Kapitel wirken', () => {
  const s = reich(); pflanze(s); s.z.siege = 1; s.z.burg = 1; const p = s.z.land.length && Array.from({ length: 81 }, (_, i) => i).find((i) => s.kaufbar(i))!; s.z.zeit = 950;
  const mass: Record<string, [() => number, number]> = { brida: [() => s.burgPreis()!.stein!, 0.75], jorinde: [() => s.landPreis(p).holz!, 0.9], eira: [() => s.global(), 1.05], ingrun: [() => s.hieb(), 1.1], lorenz: [() => s.burgMax(), 1.2] }; s.z.erbe.klinge = 20;
  for (const [id, [f, k]] of Object.entries(mass)) { s.z.freunde.da = []; const vor = f(); s.z.freunde.da = [freund(id, 2)]; assert.equal(f(), vor, id); s.z.freunde.da = [freund(id, 3)]; assert.ok(gabeVonFreund(s.z, id)); assert.ok(Math.abs(f() / vor - k) < 0.02, `${id}: ${f() / vor}`); }
  const hirsch = (): number => { s.z.hirsch = null; while (!s.z.hirsch) { s.z.hirschAb = 0; s.z.unheilAb = s.z.fallAb = 1e9; s.sekunde(); } return (s.z.hirsch as { bis: number }).bis - s.z.zeit; }; s.z.wesen = GEGNER.map((q) => q.id); s.z.wegfrei = true; s.z.freunde.ab = 1e15; s.z.freunde.da = []; assert.equal(hirsch(), 22); s.z.freunde.da = [freund('alwin', 3, 'burg')]; assert.equal(hirsch(), 44);
  s.z.freunde.da = []; const n = s.reisePreis(0).brot!; s.z.freunde.da = [freund('hinnerk', 3)]; assert.ok(Math.abs(s.reisePreis(0).brot! / n - 0.5) < 0.02);
});
test('Gefährten bleiben beim Neuanfang und beim Laden, alte und kaputte Stände gehen', () => {
  const s = reich(); pflanze(s); s.z.freunde.ab = 1e15; s.z.freunde.da = [freund('alwin', 2), freund('lorenz', 3, 'burg')]; s.sekunde(); assert.ok(s.z.freunde.da[0]!.ort); const t = lade(s.speichere())!; assert.deepEqual(t.z.freunde.da.map((f) => [f.id, f.kap, f.ort]), s.z.freunde.da.map((f) => [f.id, f.kap, f.ort])); assert.ok(reiterDa(t).includes('erfolge'));
  s.z.ruhm = 1e9; assert.equal(s.neuanfang(0, 3), null); assert.deepEqual(s.z.freunde.da.map((f) => [f.id, f.kap, f.ort]), [['alwin', 2, ''], ['lorenz', 3, 'burg']]); for (const w of WAREN) s.z.w[w] = 1e9; const o = s.besterPlatz('holzfaeller')!; s.baue('holzfaeller', o.x, o.y); s.sekunde(); assert.equal(s.z.freunde.da[0]!.ort, String(s.z.haeuser[0]!.id), 'geht von selbst ins passende Haus');
  const alt = JSON.parse(s.speichere()); delete alt.freunde; assert.deepEqual(lade(JSON.stringify(alt))!.z.freunde, { da: [], neu: null, ab: 0 });
  for (const q of [null, 7, { da: 'x' }, { da: [null, { id: 'nix' }, { id: 'alwin', kap: 99, ort: '777', bitte: 3 }, { id: 'alwin' }, { id: 'eira', kap: 'x', ort: 'burg' }, { id: 'ingrun', ort: 'burg' }], neu: { id: 'jorinde', bitte: { w: 'quatsch', n: 5 } }, ab: 'x' }]) { const u = lade(JSON.stringify({ ...alt, freunde: q }))!; assert.ok(u.global() > 0); for (let i = 0; i < 5; i++) { u.schritt(1); u.sekunde(); } assert.ok(u.z.freunde.da.every((f) => f.kap >= 0 && f.kap <= 3)); assert.ok(Number.isFinite(u.global())); }
});

test('Erinnerungsbaum: nur zwischen zwei Läufen, Zweige wachsen der Reihe nach', () => {
  const s = new Spiel(neuerStand(5)); s.z.steine = 1e6; assert.ok(s.kaufeErbe('segen')); assert.equal(s.z.erbe.segen, undefined); s.z.ruhm = 1e9; s.z.haeuser = []; assert.equal(s.neuanfang(0, 6), null); assert.ok(s.z.rast); assert.equal(s.z.rueck!.gegen, -1); assert.equal(s.holeNach(9999).sek, 0);
  assert.ok(s.kaufeErbe('turm')); for (const id of ['klinge', 'turm', 'vorrat', 'bau', 'haus', 'haus', 'haus']) assert.equal(s.kaufeErbe(id), null); assert.equal(s.z.w.holz, 0); s.brichAuf(); assert.equal(s.z.rast, false); assert.equal(s.z.w.holz, 200); assert.deepEqual(s.z.haeuser.map((h) => h.typ), ['holzfaeller', 'steinbruch', 'haus']); assert.ok(s.kaufeErbe('segen')); s.brichAuf(); assert.equal(s.z.haeuser.length, 3);
  const a = new Spiel(neuerStand(5)); a.z.rast = true; a.schritt(0.1); assert.equal(a.z.rast, false, 'wer weiterspielt, ist aufgebrochen');
  for (const e of ERBE) { assert.ok(ERINNERUNG[e.id]); if (e.nach) { const v = ERBE.find((q) => q.id === e.nach![0])!; assert.ok(v.max >= e.nach[1]); } let k = e.id; for (let i = 0; k; i++) { assert.ok(i < 30 && ERINNERUNG[k], e.id); k = ERINNERUNG[k]!.an; } } for (const f of FORSCHUNG) assert.ok(WISSENSBAUM[f.id]);
  const g = new Spiel(neuerStand(5)); g.z.ziel = 9; g.sekunde(); assert.equal(g.stelleDich(), null); g.z.erbe.glut = 1; g.z.kampf!.burg = 0; g.schritt(0.1); assert.ok(!g.z.kampf!.aus && g.z.kampf!.burg > 0, 'Zweiter Atem'); g.z.kampf!.burg = 0; g.schritt(0.1); assert.ok(g.z.kampf!.aus);
});
test('Weggabelung: je Insel nur eine Seite', () => {
  const s = new Spiel(neuerStand(5)); s.z.forsch = ['axt']; for (const w of WAREN) s.z.w[w] = 1e9; assert.ok(s.forschbar('bautrupp') && s.forschbar('werkbank')); const p = s.preis('haus').holz!; assert.equal(s.erforsche('bautrupp'), null); assert.ok(s.preis('haus').holz! < p); assert.ok(s.verwehrt('werkbank')); assert.ok(s.erforsche('werkbank')); s.z.erbe.gabel = 1; assert.equal(s.erforsche('werkbank'), null);
});
test('Dorffest: drei verschiedene Geschenke, eins gilt für den Lauf', () => {
  const s = new Spiel(neuerStand(9)); s.z.ziel = 8; s.z.fest.ab = 0; s.z.haeuser.push({ id: 1, typ: 'holzfaeller', x: 46, y: 50, st: 13 }); s.sekunde(); assert.equal(s.z.fest.wahl.length, 0); s.z.haeuser[0]!.st = 14; s.sekunde(); assert.equal(new Set(s.z.fest.wahl).size, 3); assert.equal(lade(s.speichere())!.z.fest.wahl.length, 3); assert.equal(waehleGeschenk(s, 'gibtsnicht'), null);
  s.z.fest.wahl = ['zuenfte', 'saegen', 'wunder']; const k = s.typKraft('holzfaeller'); assert.equal(waehleGeschenk(s, 'saegen')!.length, 1); assert.ok(Math.abs(s.typKraft('holzfaeller') / k - 2) < 1e-9); assert.equal(s.z.fest.n, 1); s.z.haeuser[0]!.st = 99; s.sekunde(); assert.equal(s.z.fest.wahl.length, 0, 'erst eine Pause'); s.z.fest.wahl = ['wunder']; assert.equal(waehleGeschenk(s, 'wunder')!.length, 3); s.z.ruhm = 1e9; s.neuanfang(0, 3); assert.equal(s.z.fest.n, 0);
  for (let n = 0; n < 200; n++) { const q = new Spiel(neuerStand(n)); q.z.ziel = 8; q.z.fest.ab = 0; q.z.fest.n = n % 9; q.z.haeuser.push({ id: 1, typ: 'holzfaeller', x: 46, y: 50, st: 99999 }); q.sekunde(); assert.equal(new Set(q.z.fest.wahl).size, 3); }
});
test('Ruhe: Feste, Besuche und Begebenheiten halten Abstand, das Jahr hat Zeit', () => {
  const s = reich(); pflanze(s); s.z.ziel = 8; s.z.gaeste = []; s.z.unheilAb = s.z.kampfAb = 1e9; const wann: number[] = [], arten: string[] = []; s.ereignis = (a) => { if (['fest', 'gast', 'fall'].includes(a)) { wann.push(s.z.zeit); arten.push(a); } }; let winter = 0, war = false;
  for (let i = 0; i < 4000; i++) { s.schritt(1); s.sekunde(); if (s.z.fest.wahl.length) waehleGeschenk(s, s.z.fest.wahl[0]!); if (s.z.gast && s.z.zeit - s.z.gast.ab > 20) s.z.gast = null; const w = s.winter(); if (w && !war) winter++; war = w; }
  assert.ok(wann.length >= 4 && wann.length <= 14, `Ereignisse ${arten.map((a, i) => a + Math.round(wann[i]!)).join(' ')}`); wann.slice(1).forEach((t, i) => assert.ok(t - wann[i]! >= 145, 'zu dicht: ' + (t - wann[i]!))); assert.equal(winter, 3);
});
test('Naturbuch: jede Art ist zu finden, bleibt für immer und kommt ohne Meldung', () => {
  const s = reich(); s.z.siege = 1; const rief: string[] = [], orte = ['', ...INSELN.map((q) => q.id)]; assert.equal(trageEin(s), null); const k = s.global();
  for (const o of orte) { s.z.insel = o; s.ereignis = (a) => rief.push(a); for (let t = 200; t < 1080 * 25 && TIERE.some((q) => !s.z.natur[q.id] && q.wenn(s) === true || !s.z.natur[q.id] && !o && TIERE.indexOf(q) < 10); t += 7) { s.z.zeit = t; s.z.hier.tierAb = 0; tierZeit(s); if (s.z.tier) { assert.ok(s.mein(s.z.tier.x, s.z.tier.y)); trageEin(s); } } }
  assert.equal(artenZahl(s), 20); assert.deepEqual(rief, []); s.z.insel = ''; s.z.zeit = 200; const da = s.global(); assert.ok(da > k); s.z.ruhm = 1e9; assert.equal(s.neuanfang(0, 2), null); assert.equal(artenZahl(s), 20);
  const alt = JSON.parse(s.speichere()); delete alt.natur; delete alt.tier; assert.deepEqual(lade(JSON.stringify(alt))!.z.natur, {});
});
test('Fährten: ein unbekanntes Tier lässt eine Spur, kehrt dorthin zurück und trägt sich mit ihr aus', () => {
  for (const saat of [1, 2, 3, 4, 5]) { const s = new Spiel(neuerStand(saat)); s.z.insel = 'duenen'; s.z.zeit = 300; tierZeit(s); const q = s.z.tier!; assert.equal(q.id, 'fennek'); const f = s.z.faehrten[0]!; assert.deepEqual([f.id, f.x, f.y], ['fennek', q.x, q.y]);
    for (const a of abdruecke(s, f)) assert.ok(s.mein(Math.floor(a.x), Math.floor(a.y)) && !s.hausAuf(Math.floor(a.x), Math.floor(a.y)) && s.karte.boden[Math.floor(a.y) * B + Math.floor(a.x)]! >= SAND);
    s.z.zeit = q.bis + 1; s.z.hier.tierAb = 1e9; tierZeit(s); assert.equal(s.z.tier, null); assert.equal(s.z.faehrten.length, 1); assert.deepEqual(lade(s.speichere())!.z.faehrten, s.z.faehrten);
    let zurueck = false; for (let i = 0; i < 60 && !zurueck; i++) { s.z.tier = null; s.z.hier.tierAb = 0; tierZeit(s); const t = s.z.tier as { x: number; y: number } | null; zurueck = t?.x === q.x && t.y === q.y; } assert.ok(zurueck); assert.ok(trageEin(s)!.neu); assert.deepEqual(s.z.faehrten, []);
    s.z.tier = null; s.z.hier.tierAb = 0; tierZeit(s); assert.deepEqual(s.z.faehrten, []); } // Bekannte lassen keine Fährte
  const s = new Spiel(neuerStand(1)); s.z.insel = 'duenen'; s.z.zeit = 300; tierZeit(s); s.z.tier = null; s.z.hier.tierAb = 1e9; s.z.zeit += LIEGT + 1; tierZeit(s); assert.deepEqual(s.z.faehrten, []); // verweht
  const alt = JSON.parse(s.speichere()); delete alt.faehrten; assert.deepEqual(lade(JSON.stringify(alt))!.z.faehrten, []); alt.faehrten = [null, { id: 'drache', x: 1, y: 1, r: 0, ab: 0 }, { id: 'igel', x: 1, y: 999, r: 0, ab: 0 }, { id: 'igel', x: 40, y: 41, r: 9, ab: 0 }, { id: 'igel', x: 40, y: 41, r: 3, ab: 5 }]; assert.deepEqual(lade(JSON.stringify(alt))!.z.faehrten, [{ id: 'igel', x: 40, y: 41, r: 3, ab: 5 }]);
});
test('Schwung wächst beim Sammeln, bricht aus und klingt ab', () => {
  const s = new Spiel(neuerStand(3)), w = neuerSchwung(); for (let i = 0; i < 300; i++) assert.deepEqual(schwinge(s, w, 0), { mal: 1, voll: false, rausch: false }); s.z.forsch.push('hand1', 'hand2'); assert.equal(schwinge(s, w, 0.01).mal, 8); assert.equal(w.v, 0); s.z.forsch.push('hand3'); assert.equal(schwinge(s, w, 0.9).mal, 1); for (let i = 0; i < 50; i++) schwinge(s, w, 0.9); assert.equal(schwinge(s, w, 0.9).mal, 1.5); let r = 0; for (let i = 0; i < 95; i++) if (schwinge(s, w, 0.9).rausch) r++; assert.equal(r, 1); assert.equal(schwinge(s, w, 0.9).mal, 3); assert.equal(schwinge(s, w, 0.01).mal, 24); schwungZeit(w, 9); assert.equal(schwinge(s, w, 0.9).mal, 1); for (let i = 0; i < 9; i++) schwungZeit(w, 1); assert.equal(w.v, 0);
});
test('Hindernisse: eines der vier ersten Stücke ist versperrt, die richtigen Häuser räumen es', () => {
  for (let saat = 1; saat <= 20; saat++) {
    const s = new Spiel(neuerStand(saat)), zu = [31, 39, 41, 49].filter((p) => versperrt(s, p)); assert.equal(zu.length, 1, `Saat ${saat}`); const p = zu[0]!, h = hindernis(s, p)!; for (const w of WAREN) s.z.w[w] = 1e9;
    assert.notEqual(s.kaufeLand(p), null); assert.equal(s.z.land.length, 1); assert.ok(h.q.haus && s.bekannt(h.q.haus), 'mit einem Haus vom Anfang zu schaffen');
    s.z.haeuser.push({ id: 1, typ: h.q.haus, x: 40, y: 40, st: h.braucht }); assert.equal(versperrt(s, p), false); assert.equal(s.kaufeLand(p), null); assert.ok(s.z.land.includes(p));
  }
  for (const q of HINDERNISSE) assert.ok(!q.haus || DEF[q.haus]);
});
test('Burg gibt vor, wie hoch Häuser wachsen, und das Grenzmal verlangt eine größere Burg', () => {
  const s = new Spiel(neuerStand(6)); for (const w of WAREN) s.z.w[w] = 1e30; const h = { id: 1, typ: 'haus' as const, x: 40, y: 40, st: 1 }; s.z.haeuser.push(h);
  assert.equal(s.werteAuf(h, BURG_DACH[0]! - 1), null); assert.match(s.werteAuf(h)!, /größeren Burg/); s.z.burg = 1; assert.equal(s.werteAuf(h), null); s.z.burg = 5; assert.equal(s.werteAuf(h, 90), null);
  s.z.burg = 0; assert.match(s.baueMal()!, /Baue vorher deine Burg aus/); assert.equal(s.z.mal, 0); assert.equal(malBurg(s), 1); s.z.burg = 1; assert.equal(s.baueMal(), null);
});
test('Ziele: drei stehen offen, jede Reihenfolge zählt, und jedes nur einmal', () => {
  const s = new Spiel(neuerStand(7)); assert.equal(s.offeneZiele().length, 3); const zwei = s.offeneZiele()[1]!, q = ZIELE[zwei]!; assert.equal(s.zielZahl(), 0);
  for (const w of WAREN) s.z.w[w] = 1e6; { const o = s.besterPlatz('holzfaeller')!; assert.equal(s.baue('holzfaeller', o.x, o.y), null); } assert.ok(s.erfuellt(q.wenn) >= 1); for (let i = 0; i < 9; i++) s.schritt(0.25); assert.ok(s.zielZahl() >= 2); assert.ok(!s.offeneZiele().includes(zwei)); const n = s.zielZahl(); const alt = lade(s.speichere())!; assert.equal(alt.zielZahl(), n); assert.deepEqual(alt.offeneZiele(), s.offeneZiele());
});

test('Option „selten“ verdoppelt die Pausen', () => {
  const s = new Spiel(neuerStand(1)); s.stoere(); const n = s.z.hier.stillBis! - s.z.zeit; opt.selten = true; try { s.stoere(); assert.equal(s.z.hier.stillBis! - s.z.zeit, 2 * n); } finally { opt.selten = false; }
});

test('Tafeln, die von allein aufgehen, machen sich nach der Lesezeit klein', (k) => {
  let jetzt = 1000; k.mock.method(performance, 'now', () => jetzt); vergiss();
  const q = (id: string, mehr = {}): Anliegen => ({ id, rang: 50, wo: 'unheil', titel: id, bild: null as never, farbe: '', html: id, ...mehr }), spaeter = (l: Anliegen[]): Anliegen | null => { waehleOffen(l); jetzt += LESEZEIT + 1; return waehleOffen(l); };
  const l = [q('a')]; assert.equal(waehleOffen(l), l[0]); jetzt += LESEZEIT - 1; assert.equal(waehleOffen(l), l[0]); jetzt += 2; assert.equal(waehleOffen(l), null); assert.equal(waehleOffen(l), null);
  oeffne('a'); assert.equal(spaeter(l), l[0]); vergiss(); const e = [q('b', { eilt: true })]; assert.equal(spaeter(e), e[0]); vergiss(); const m = [q('c', { wo: 'ziel' })]; assert.equal(spaeter(m), m[0]); vergiss();
});

test('Reiterzahl: nur, was seit dem letzten Blick neu ist', () => {
  vergiss(); assert.equal(neuesAm('x', 3, false), 3); assert.equal(neuesAm('x', 3, true), 0); assert.equal(neuesAm('x', 3, false), 0); assert.equal(neuesAm('x', 5, false), 2); assert.equal(neuesAm('x', 1, false), 0); assert.equal(neuesAm('x', 2, false), 1); vergiss();
});

test('Chronik: das Neueste zuerst, nichts doppelt, höchstens vierzig, zieht mit um und übersteht das Speichern', () => {
  const s = reich(); s.z.chronik = []; s.notiere('a'); s.notiere('a'); s.notiere('b'); assert.deepEqual(s.z.chronik.map((q) => q[1]), ['b', 'a']); assert.deepEqual(lade(s.speichere())!.z.chronik, s.z.chronik);
  for (let i = 0; i < 60; i++) s.notiere('n' + i); assert.equal(s.z.chronik.length, CHRONIK); assert.equal(s.z.chronik[0]![1], 'n59');
  const alt = JSON.parse(s.speichere()) as Record<string, unknown>; delete alt.chronik; assert.deepEqual(lade(JSON.stringify(alt))!.z.chronik, []); alt.chronik = [[1, 'x'], 'kaputt', [2]]; assert.deepEqual(lade(JSON.stringify(alt))!.z.chronik, [[1, 'x']]);
});

test('Beute fängt auf der allerersten Insel klein an und wächst auf den vollen Wert', () => {
  const s = new Spiel(neuerStand(4)), voll = (zeit: number, lauf: number): number => { s.z.zeit = zeit; s.z.lauf = lauf; return s.lohn(1e5).holz! / s.brutto('holz') / 1e5; }; s.z.w.holz = 1e6; const o = s.besterPlatz('holzfaeller')!; assert.equal(s.baue('holzfaeller', o.x, o.y), null);
  const nah = (a: number, b: number): void => assert.ok(Math.abs(a - b) < 1e-6, `${a} statt ${b}`); nah(voll(0, 2), 1); nah(voll(0, 1), 0.3); assert.ok(voll(700, 1) > voll(300, 1)); nah(voll(1600, 1), 1);
});

test('Album: eine Karte je Ort, die neueste gilt, Kaputtes fällt beim Laden weg', () => {
  const s = reich(), png = 'data:image/png;base64,AAAA'; assert.equal(karte(s, [], () => png), null); for (let i = 0; i < ALBUM_AB; i++) { const o = s.besterPlatz('holzfaeller')!; assert.equal(s.baue('holzfaeller', o.x, o.y), null); } s.z.insel = ''; s.z.aufgabe = ''; const eins = karte(s, [], () => png)!; assert.equal(eins.id, 'erste'); let l = klebeEin([], eins);
  assert.equal(karte(s, l, () => png)!.id, 'ruhig'); s.z.insel = 'bluete'; l = klebeEin(l, karte(s, l, () => png)!); s.z.zeit += 60; l = klebeEin(l, karte(s, l, () => png)!); assert.deepEqual(l.map((k) => k.ort), ['Erste Insel', 'Blütental']); assert.equal(l[1]!.zeit, s.z.zeit);
  assert.deepEqual(liesAlbum(JSON.stringify(l)), l); assert.deepEqual(liesAlbum(JSON.stringify([...l, null, { id: 'x' }, { ...l[0], bild: 'x" onerror="y' }, { ...l[0], ort: '<b>' }])), l); assert.deepEqual(liesAlbum('kaputt'), []); assert.deepEqual(liesAlbum(null), []); assert.equal(albumTafel([]), '');
  const eigen = 'data:image/png;base64,BBBB', m = klebeEin(l, aufnahme(s, l, eigen)); assert.equal(m.at(-1)!.selbst, s.z.lauf); const heim = karte(s, m, () => png)!; assert.equal(heim.bild, eigen); assert.equal(heim.selbst, undefined); s.z.lauf++; assert.equal(karte(s, m, () => png)!.bild, png); // das eigene Bild gilt nur für seinen Lauf
  s.z.haeuser.length = 2; assert.equal(karte(s, l, () => png), null);
});
test('Sprachen: Zusammengesetzte Meldungen, Namen vor der Rede und Anführungszeichen', () => {
  for (const [l, probe] of [['en', 'Veit: “The cart is rolling again!”'], ['es', 'Veit: «¡El carro vuelve a rodar!»'], ['fr', 'Veit\u00a0: «\u00a0La charrette roule à nouveau\u00a0!\u00a0»']] as const) {
    stelleSprache(l); assert.equal(sage('Veit: „Der Karren rollt wieder!“'), probe);
    for (const g of GAESTE) sage(`${g.name.split(',')[0]}: „${g.dank}“`); for (const u of UNHEIL) { sage(`${u.name} III`); sage(`${u.name} bezwungen!`); sage(`Dein Schutz reicht: ${u.schutz} II`); } for (const a of AUFGABEN) sage(`${a.name} geschafft!`);
    for (const t of ['3 Std. 0 Min. gespielt, 5 Gebäude, 10 Inseln', 'Dornenkranz herunternehmen', 'Alwin hilft dort doppelt so gut.', 'selten', 'Reparieren']) sage(t); assert.deepEqual([...fehlt], [], l);
  } stelleSprache('de');
});
