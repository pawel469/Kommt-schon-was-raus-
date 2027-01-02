// Verbindet Regeln, Bild, Ton und Eingabe
import { trageEin } from './tierbuch.ts';
import { waehleProvinz } from './festtafel.ts';
import { STOSS, HEIMAT, PROVINZEN, festung, provinzBei } from './festland.ts';
import { geraeusch, laut, musikLage, pausiere, stelle, umgebung, wecke } from './klang.ts';
import type { Laut } from './klang.ts';
import { freue, spieleSzene, tapeziere } from './szenen.ts';
import { schichtVon } from './musik.ts';
import { SPRACHEN, fehlt, sage, setzeTafel, uebersetze, sprache, stelleSprache, wunschSprache } from './sprache.ts';
import type { Sprache } from './sprache.ts';
import { AUFGABEN, BURG_NAMEN, DEF, STAEMME, WNAME, ZIELE, nacht, tagzeit, wuchs } from './daten.ts';
import type { Typ, Ware } from './daten.ts';
import { ADER, B, EICHE, FELS, STK, TANNE, stueckVon } from './karte.ts';
import { Spiel, kurz, lade } from './regeln.ts';
import type { Haus } from './regeln.ts';
import { Bildwelt } from './zeichnen.ts';
import { dicht, hausbild, zeichen } from './bilder.ts';
import { rasterZeichen } from './teile.ts';
import { variante } from './hausbilder.ts';
import { bild as sinnbild } from './teile.ts';
import { reiterDa } from './reiter.ts';
import type { Reiter } from './reiter.ts';
import { LEHRZIELE, kapitel, KAPITEL, tippsAn } from './lehre.ts';
import { ansichtText, aufnahme, karte, zeigeAlbum, klebeEin, liesAlbum } from './album.ts'; import type { Ansicht } from './album.ts';
import { PLAETZE, abbild, schau, schaudorf } from './titel.ts';
import type { Seite } from './titel.ts';
import { rundum, rueckeFrei, schauplatz } from './blickfeld.ts'; import type { Feld } from './landschild.ts'; import { Unheilfolge } from './unheilfolge.ts'; import { naheBei } from './fingertreffer.ts';
import { antwort, griffBei, mittel, packHaus } from './gegenmittel.ts'; import type { Griff } from './gegenmittel.ts';
import { dingBei, dingort, kampffeld, rabeaBei, wesenbild, wesenort } from './gegnerbild.ts';
import type { Ding } from './gegner.ts';
import { gastVon } from './gast.ts';
import { baueTafeln } from './tafelbild.ts';
import { vormale } from './vormalen.ts';
import { falte, oeffne, vergiss } from './faehnchen.ts';
import { beginneMenueleben, neueSeite } from './menueleben.ts';
import { achteAuf, fliege, gleite, hakeAb, ruht } from './regung.ts';
import { erzaehle } from './chronikworte.ts';
import { nurNotiz, sagtWachsen } from './ruhe.ts';
import { erhoere, weiseZu } from './gefaehrten.ts';
import { schenkeDorf, zierdeVon } from './zierde.ts';
import { freundBei } from './gefaehrtenbild.ts';
import { schlageAuf, waehle as waehleStueck } from './halle.ts';
import { Halter, SCHLAG, richteHalten, stufentakt } from './halten.ts';
import { ruineMein, setzeInstand, waehleWirkung } from './ruine.ts';
import { ruineBei } from './ruinenbild.ts';
import { steinspruch } from './eigenartbild.ts';
import { puppeBei } from './spurenbild.ts';
import { besuchBei } from './besuchsbild.ts';
import { faehrteBei } from './faehrtenbild.ts';
import { gemerkteWirkung, merkeWirkung } from './ruinentafel.ts';
import { ziehEin } from './bekannte.ts';
import { gemerkterBekannter, merkeBekannten, schliesseHalle, tauscheHalle } from './bekanntentafel.ts';
import { ladeEin, verabschiede } from './herberge.ts';
import { gemerkterGast, merkeGast } from './herbergentafel.ts';
import { buchText, einzugText, kapitelText } from './gefaehrtentafel.ts';
import { hinweis } from './hilfe.ts';
import { gabeDa, gabeVon, rufeGabe } from './volksgabe.ts';
import { baumOffen, maleBaum, oeffneBaum, ort as baumort, schliesseBaum, treibe } from './baumort.ts';
import { RAUSCH, neuerSchwung, schwinge, schwungMal, schwungZeit, waehleGeschenk } from './fest.ts';
import { festText } from './festwahl.ts';
import * as Ui from './oberflaeche.ts';
import { holeBericht } from './bericht.ts';
import { waehleInsel } from './reichtafel.ts';
import { kehreZurueck, naechsterRang, regelt, trittAn, verbot } from './pruefungen.ts';
import { pruefFeier, pruefWahl } from './pruefungstafel.ts';
import { fahreLos } from './kartentisch.ts';
import { ohneStern } from './reisebuch.ts';
import { reisebuch, schluss } from './reisebuchtafel.ts';
import type { Hin } from './reisebuchtafel.ts';
import { tischWahl, zeigeKaertchen } from './kartentischtafel.ts';
import { nimmAb, stelleAuf } from './trophaeen.ts';
import { stueckBei, zeigeWink } from './vitrine.ts';
import { VORGABE, liesOptionen, opt } from './optionen.ts';
import type { Schalter } from './optionen.ts';
import { Wache } from './fenster.ts';
import { Bauleiste, Finger, amFinger, dran, eben, istFinger, richteEin, vollbild } from './finger.ts';
import { komfortDa, naechstes, plane, springZu } from './komfort.ts';

const SCHLUESSEL = 'grenzstein-pixel', pruefen = location.search.includes('pruefen');
const lies = (k: string): string | null => { try { return localStorage.getItem(k); } catch { return null; } }, schreib = (k: string, v: string): boolean => { try { localStorage.setItem(k, v); return true; } catch { return false; /* ohne Speicher spielt man eben so */ } };
const fach = (n: number): string => SCHLUESSEL + (n > 1 ? '-' + n : ''), ablage = new Map<string, string>(); // im Prüfmodus bleibt alles im Arbeitsspeicher
const hol = (n: number): string | null => (pruefen ? ablage.get(fach(n)) ?? null : lies(fach(n))), leg = (n: number, t: string | null): boolean => { if (pruefen) { if (t) ablage.set(fach(n), t); else ablage.delete(fach(n)); } else if (t) return schreib(fach(n), t); else try { localStorage.removeItem(fach(n)); } catch { /* ohne Speicher gibt es nichts zu löschen */ } return true; };
/** Das Album liegt neben dem Spielstand, damit der klein bleibt. Passt es nicht mehr in den Speicher, gilt es nur bis zum Schließen */
let album: Ansicht[] = []; const albumfach = (n: number): string => fach(n) + '-album';
const holAlbum = (n: number): void => { album = liesAlbum(pruefen ? ablage.get(albumfach(n)) ?? null : lies(albumfach(n))); zeigeAlbum(album); };
/** Der Spielstand geht vor: Bliebe neben den Karten kein Platz mehr für ihn, bleibt im Speicher das alte Album */
function klebeFest(k: string, text: string): void { const vor = lies(k); if (schreib(k, text) && schreib('grenzstein-probe', ' '.repeat(60000))) { localStorage.removeItem('grenzstein-probe'); return; } try { if (vor === null) localStorage.removeItem(k); else if (lies(k) !== vor) localStorage.setItem(k, vor); } catch { /* ohne Speicher */ } }
function legeAlbum(l: Ansicht[], n = platz): void { if (n === platz) { album = l; zeigeAlbum(l); } if (pruefen) ablage.set(albumfach(n), JSON.stringify(l)); else if (l.length) klebeFest(albumfach(n), JSON.stringify(l)); else try { localStorage.removeItem(albumfach(n)); } catch { /* ohne Speicher */ } }
const staende = (): ReturnType<typeof schau>[] => Array.from({ length: PLAETZE }, (_, i) => schau(i + 1, hol(i + 1)));
/** Auf welchem Platz gespielt wird, und welche Seite des Startmenüs offen ist (null: es wird gespielt) */
let platz = Math.max(1, Math.min(PLAETZE, +(lies('grenzstein-platz') ?? 1) || 1)), seite: Seite | null = 'start';
const kulisse = (): Spiel => abbild(hol(platz) ?? '') ?? schaudorf();
let s = kulisse();
const c = document.getElementById('welt') as HTMLCanvasElement, welt = new Bildwelt(s, c, document.getElementById('schrift') as HTMLCanvasElement);
const l: Ui.Lage = { reiter: 'bauen', bau: null, wahl: null, nacht: true, gesehen: new Set() };
const F = 16;
function sprich(w: Sprache): void { stelleSprache(w); document.documentElement.lang = w; Ui.neuSprechen(); sprachWechsel(); }
let sprachWechsel = (): void => {};
{ const w = lies('grenzstein-sprache'); sprich(SPRACHEN.find(([k]) => k === w)?.[0] ?? (pruefen ? 'de' : wunschSprache())); }
document.addEventListener('click', (e) => { const w = (e.target as Element).closest<HTMLElement>('[data-sprache]')?.dataset.sprache as Sprache | undefined; if (!w || w === sprache()) return; schreib('grenzstein-sprache', w); sprich(w); male(); if (Ui.optionenOffen()) zeigeOptionen(); });
{ const q = lies('grenzstein-klang'), v = lies('grenzstein-ton'); try { if (q) { const w = JSON.parse(q) as Record<string, unknown>; for (const k of ['gesamt', 'musik', 'ton', 'natur'] as const) if (typeof w[k] === 'number') laut[k] = Math.max(0, Math.min(100, w[k])); laut.stumm = w.stumm === true; l.nacht = welt.nachtAn = w.nacht !== false; } else if (v) { if (v[0] === '0') laut.ton = laut.natur = 0; if (v[1] === '0') laut.musik = 0; l.nacht = welt.nachtAn = v[2] !== '0'; } } catch { /* dann eben die Vorgaben */ } }
const merke = (): void => { stelle(); schreib('grenzstein-klang', JSON.stringify({ ...laut, nacht: l.nacht })); };
liesOptionen(lies('grenzstein-optionen'));
/** Optionen gelten sofort und für alle Spielstände */
const zeigeOpt = (): void => { for (const k of ['gross', 'ruhig', 'schmal'] as const) document.body.classList.toggle(k, opt[k]); }, merkeOpt = (): void => { zeigeOpt(); rasterZeichen(); schreib('grenzstein-optionen', JSON.stringify(opt)); };
zeigeOpt(); rasterZeichen(); addEventListener('resize', rasterZeichen);
/** Öffnet einen Reiter und klappt das Menü dafür auf */
beginneMenueleben(); achteAuf('haus', 0, 26); achteAuf('fall', 0, 26); achteAuf('unheil', 0, -18);
function zeigeReiter(r: Reiter): void { if (r !== l.reiter) neueSeite(); l.reiter = r; if (opt.schmal) klappeMenue(); document.getElementById('inhalt')!.scrollTop = 0; }
let perMaus = true; // zuletzt geklickt und nicht mit Umschalt+Tab durch die Knöpfe gegangen
function klappeMenue(): void { opt.schmal = !opt.schmal; merkeOpt(); if (!opt.schmal) { gleite(document.getElementById('blatt'), 26, 0); neueSeite(); } }
const lautlos = (): void => pausiere(opt.still && (document.hidden || !document.hasFocus())), tipps = (): boolean => (seite ? opt.tipps : tippsAn(s)), frische = (): void => Ui.frischeOptionen(l.nacht, tipps());
const zeigeOptionen = (): void => { geraeusch('klick'); Ui.optionen(l.nacht, tipps(), (w) => { geraeusch('klick'); if (w === 'nein') { Ui.dialog(null); male(); } else if (w.startsWith('o:')) stelleOption(w.slice(2)); }); };
function stelleOption(w: string): void {
  if (w === 'stumm') { laut.stumm = !laut.stumm; wecke(); }
  else if (w === 'nacht') l.nacht = welt.nachtAn = !l.nacht;
  else if (w === 'vollbild') void vollbild().catch(() => nein(amFinger() ? 'Vollbild geht hier nicht. Leg das Spiel auf den Home-Bildschirm' : 'Vollbild geht hier nicht. Versuch es mit F11')).then(frische);
  else if (w === 'tipps') { opt.tipps = !tipps(); if (opt.tipps && !seite) s.z.lehre = true; }
  else if (w === 'zurueck') { Object.assign(opt, VORGABE); Object.assign(laut, { gesamt: 100, musik: 60, ton: 70, natur: 60, stumm: false }); l.nacht = welt.nachtAn = true; }
  else if (w in VORGABE) opt[w as Schalter] = !opt[w as Schalter];
  merke(); merkeOpt(); lautlos(); frische(); male();
}
const stumm = (): void => { laut.stumm = !laut.stumm; wecke(); merke(); Ui.melde(laut.stumm ? 'Ton aus' : 'Ton an'); male(); };
/** Wo im Raum liegt das Feld? Links -1, rechts 1 */
const pan = (x: number): number => (welt.schirm(x * F, 0).x / (c.clientWidth * (devicePixelRatio || 1))) * 2 - 1;
welt.zoom = Math.max(2, Math.min(6, Math.round((innerHeight * (devicePixelRatio || 1)) / 270)));

const nein = (g: string | null): boolean => { if (g) { Ui.melde(g, true); geraeusch('nein'); return true; } return false; };
let gleich = false; const male = (): void => { gleich = true; };
let geschieht = false; // nur was im Dorf geschieht, kommt in die Chronik, nicht „Ton aus“
function verbinde(): void {
  s.ereignis = (art, d) => {
    if (seite) return; // das Dorf hinter dem Startmenü bleibt still
    const sag = (t: string): void => { if (nurNotiz(s, art)) s.notiere(erzaehle(s.z, art, t)); else Ui.melde(t); }; // Alltag steht still in der Chronik
    if (art === 'hirsch') { Ui.melde('Ein goldener Hirsch! Schnell anklicken'); geraeusch('hirsch'); }
    else if (art === 'huerde') { sag(d!.text!); welt.spritz(d!.x! * F, d!.y! * F, ['#c98a4a', '#fff2a8', '#7cc850'], 40, 1.8); geraeusch('fund'); }
    else if (art === 'etappe') { if (s.z.lauf === 1) geraeusch('klick', 0.6); }
    else if (art === 'ziel') { geraeusch('ziel'); const n = s.z.ziel, k = kapitel(n), fertig = ZIELE.findIndex((q) => q.text === d!.text), lernt = tippsAn(s) && s.z.lauf === 1; if (lernt && n === LEHRZIELE) { s.z.gelernt.push('gesell'); Ui.gesellenbrief(); geraeusch('sieg'); } else { const lohn = ZIELE.find((q) => q.text === d!.text)!.lohn, zu = hakeAb(d!.text!, lohn); if (lernt && n < LEHRZIELE && fertig < n && kapitel(fertig) < k) Ui.melde(`Kapitel ${k + 1}: ${KAPITEL[k]!.name}`); else if (!zu) Ui.melde('Geschafft! Lohn: ' + Object.entries(lohn).map(([w, m]) => `+${kurz(m)} ${WNAME[w as Ware]}`).join(', ')); } }
    else if (art === 'erfolg') { Ui.melde('Erfolg: ' + d!.text + ' (+3 %)'); geraeusch('erfolg'); }
    else if (art === 'aufgabe') { const a = AUFGABEN.find((q) => q.id === s.z.aufgabe)!; Ui.melde(`${a.name} geschafft! Für immer: ${a.lohn}`); geraeusch('sieg'); }
    else if (art === 'heimkehr') { sag(d!.text!); geraeusch('heimkehr'); welt.segel(true); }
    else if (art === 'ablegen') welt.segel(false);
    else if (art === 'fund') { Ui.melde('Fundstück: ' + d!.text + '!'); geraeusch('fund'); }
    else if (art === 'stern') { Ui.melde('Wunsch erfüllt: ' + d!.text); geraeusch('stern'); }
    else if (art === 'fall') geraeusch('fall');
    else if (art === 'gegner') { geraeusch('warnung'); s.notiere(d!.text!); } // die Tafel sagt schon alles
    else if (art === 'kampf') { geraeusch('unheil'); waehleBau(null); waehle(null); const o = wesenort(s); welt.x = (o.x + 45 * F) / 2; welt.y = 46 * F; }
    else if (art === 'kampfsieg') { geraeusch('sieg'); Ui.melde(d!.text!); sichere(); }
    else if (art === 'trophaee') sag(`Neue Trophäe: ${d!.text}! Sieh unter „Schatz“ nach`);
    else if (art === 'paar') { geraeusch('fund'); Ui.melde(d!.text!); }
    else if (art === 'angriff') geraeusch('warnung', 0.5);
    else if (art === 'treffer') { geraeusch('getroffen', 0.7); welt.spritz(d!.x! * F, d!.y! * F, ['#ff6a4a', '#ffd048', '#8f8790'], 26, 1.4); }
    else if (art === 'freundin') { geraeusch('sieg'); Ui.freundin(); sichere(); }
    else if (art === 'rabea') { geraeusch('warnung'); Ui.melde(d!.text!, true); }
    else if (art === 'rabeaweg') { geraeusch('ziel'); Ui.melde(d!.text!); }
    else if (art === 'rabeasieg') { geraeusch('getroffen'); Ui.melde(d!.text!, true); }
    else if (art === 'befreit') { geraeusch('sieg'); Ui.melde(d!.text!); welt.spritz(d!.x! * F, d!.y! * F, ['#ffd048', '#fff2a8', '#ffffff'], 40, 1.6); }
    else if (art === 'wegfrei') { geraeusch('sieg'); Ui.wegfrei(); sichere(); }
    else if (art === 'verloren') { geraeusch('getroffen'); schlagen = false; sichere(); }
    else if (art === 'gast') geraeusch('fall'); // Tafel oder Fähnchen sagen, wer da ist
    else if (art === 'gastweg') { geraeusch('erfolg'); Ui.melde(d!.text!); welt.spritz(45.5 * F, 47 * F, ['#ffd048', '#ff9fb8', '#fff2a8'], 26, 1.2); }
    else if (art === 'fest') geraeusch('stern');
    else if (art === 'zierde') { const q = zierdeVon(d!.text!)!; geraeusch('fall'); if (d!.x !== undefined) welt.spritz(d!.x * F + 8, d!.y! * F, ['#ffd048', '#ff9fb8', '#fff2a8'], 24, 1.2); Ui.melde(`${q.name}! „${q.dank}“`); }
    else if (art === 'ruine') { geraeusch(d!.text === '3' ? 'erfolg' : 'bauen'); welt.spritz(d!.x! * F, d!.y! * F, ['#e8d5a8', '#c9a878', '#fff2a8'], d!.text === '3' ? 34 : 20, 1.2); } // man steht davor und sieht es
    else if (art === 'freundda') { geraeusch('fall'); sag(d!.text!); }
    else if (art === 'freundneu') { geraeusch('erfolg'); welt.spritz(44.4 * F, 47.5 * F, ['#ffd048', '#ff9fb8', '#fff2a8'], 30, 1.3); Ui.dialog(einzugText(d!.text!), () => Ui.dialog(null)); }
    else if (art === 'freundkapitel') { geraeusch('erfolg'); Ui.dialog(kapitelText(s, d!.text!), () => Ui.dialog(null)); }
    else if (art === 'folge') { Ui.melde(d!.text!); geraeusch('folge'); }
    else if (art === 'beben') { Ui.melde('Der Berg bebt! Gleich danach geht alles dreimal so schnell'); geraeusch('beben'); }
    else if (art === 'unheil') { s.notiere(d!.text!); geraeusch('warnung'); }
    else if (art === 'tobt') geraeusch('unheil');
    else if (art === 'meister') { s.notiere(d!.text!); } // steht still in der Chronik
    else if (art === 'bezwungen') { Ui.melde(d!.text!); geraeusch('sieg'); welt.spritz(45 * F, 44 * F, ['#ffd048', '#fff2a8', '#ffffff'], 50, 1.8); sichere(); }
    else if (art === 'getroffen') { Ui.melde(d!.text!); geraeusch('getroffen'); sichere(); }
    else if (art === 'belagerung') { Ui.melde(d!.text!); geraeusch('warnung'); zeigeFrei(rundum(d!.x! * F, d!.y! * F, 32, 76, 20)); }
    else if (art === 'ausfall') { Ui.melde(d!.text!); geraeusch('unheil'); }
    else if (art === 'ausfallweg') { Ui.melde(d!.text!); geraeusch('ziel'); }
    else if (art === 'ausfalldurch') { Ui.melde(d!.text!, true); geraeusch('getroffen'); }
    else if (art === 'erobert') { waehleProvinz(-1); geraeusch('sieg'); welt.x = d!.x! * F; welt.y = d!.y! * F; welt.spritz(d!.x! * F, d!.y! * F, ['#ffd048', '#fff2a8', '#ffffff'], 60, 2); Ui.erobert(s, +d!.text!); sichere(); }
    else if (art === 'koenig') { geraeusch('warnung'); if (!s.z.feld?.phase) { welt.x = 45 * F; welt.y = 36.8 * F; } }
    else if (art === 'koenigweg') { Ui.melde(d!.text!, true); geraeusch('getroffen'); }
    else if (art === 'weltreich') { geraeusch('sieg'); welt.x = 46 * F; welt.y = 45 * F; welt.spritz(46 * F, 44 * F, ['#ffd048', '#fff2a8', '#ffffff', '#c0b8ea'], 90, 2.2); const k = karte(s, album, () => welt.ansicht()); if (k) legeAlbum(klebeEin(album, k)); schluss(s, Ui.dialog, geheHin); sichere(); } // das Land am letzten Abend kommt ins Album
    else if (art === 'fahrt') { geraeusch('ziel'); welt.spritz(45 * F, 44 * F, ['#ffd048', '#fff2a8', '#ffffff'], 30, 1.4); sichere(); } // kein Fenster: die Tafel sagt es, und man darf bleiben, solange man will
    else if (art === 'pruefung') { geraeusch('sieg'); welt.x = 45 * F; welt.y = 45 * F; welt.spritz(45 * F, 44 * F, ['#ffd048', '#fff2a8', '#ffffff', '#ff9fb8'], 90, 2.2); Ui.dialog(pruefFeier(s), (w) => { Ui.dialog(null); if (w === 'weiter') pruefWeiter(); else pruefHeim(); }); sichere(); }
    else if (art === 'geliefert') geraeusch('kauf', 0.4);
    else if (art === 'angeschlossen') { geraeusch('sieg'); waehleInsel(''); Ui.angeschlossen(s); }
    else if (art === 'krone') { geraeusch('sieg'); waehleInsel(''); Ui.finale(s); }
    else if (art === 'gewonnen') { geraeusch('sieg'); Ui.gewonnen(s); }
    else { sag(d!.text!); geraeusch(art === 'sieg' ? 'sieg' : 'land'); welt.spritz(d!.x! * F, d!.y! * F, ['#ffd048', '#fff2a8', '#ffffff'], 40, 1.6); }
  };
  const f = s.ereignis; s.ereignis = (art, d) => { const vor = geschieht; geschieht = !seite && art !== 'hirsch'; try { f(art, d); } finally { geschieht = vor; } };
}
Ui.setzeMerker((text) => { if (geschieht) s.notiere(text); }); verbinde();
let da = reiterDa(s), winter = s.winter();
function neuesSpiel(q: Spiel): void { seite = null; welt.schau = false; Ui.titel(null); Ui.stille(); vergiss(); s = q; da = reiterDa(s); winter = s.winter(); verbinde(); l.wahl = l.bau = welt.bau = null; l.ruine = welt.ruine = false; welt.wechsle(s); male(); sichere(); if (pruefen) (window as unknown as Record<string, unknown>).spiel = s; }
let gesperrt = false; let voll = false; const sichere = (): void => { if (seite || gesperrt || pruefen || !wacht()) return; const text = s.speichere(), geht = leg(platz, text); if (geht) letzter = text; if (!geht && !voll) Ui.melde('Der Browser kann nicht speichern. Sichere den Spielstand unter „Mehr“ als Text'); voll = !geht; };

// ---------- Ein Spielstand, ein Fenster ----------
const wache = new Wache({ lies, schreib: (k, v) => { if (v !== null) return schreib(k, v); try { localStorage.removeItem(k); } catch { /* ohne Speicher */ } return true; } }); wache.ohne = pruefen;
let letzter = ''; // was dieses Fenster zuletzt gesichert hat
/** Gehört der Spielstand noch diesem Fenster? Sonst sichert es, wenn das andere darum bittet, und hält an */
function wacht(): boolean {
  if (seite || gesperrt || wache.ohne) return true; const w = wache.lage(platz); if (w === 'mein') return true;
  if (w === 'frei') { const da = hol(platz); if (!da || !letzter || da === letzter) { wache.nimm(platz); return true; } } // der Zettel fehlt, aber niemand hat weitergespielt
  if (w === 'bittet') { leg(platz, s.speichere()); wache.gibAb(platz); } schlagen = halten = false; zieh = null; finger.weg(); tasten.clear(); const n = platz; seite = 'start'; hinter(kulisse()); Ui.stille(); Ui.angehalten(() => { wecke(); spiele(n); }, male); return false;
}
/** Übernimmt einen Platz. Spielt ihn noch ein anderes Fenster, darf es erst sichern */
function uebernimm(n: number, dann: () => void): void {
  if (!wache.bitte(n)) { wache.nimm(n); dann(); return; } const ab = performance.now();
  const warte = (): void => { const w = wache.lage(n); if (w === 'bittet' || w === 'fremd') { nein('Dieser Spielstand ist gerade in einem anderen Fenster offen'); return; } if (wache.bereit(n) || performance.now() - ab > 700) { wache.nimm(n); dann(); } else setTimeout(warte, 30); }; setTimeout(warte, 30);
}
addEventListener('storage', () => wacht()); addEventListener('pageshow', () => wacht());

// ---------- Handlungen ----------
function pruefWeiter(): void { if (!nein(naechsterRang(s))) { geraeusch('ziel'); male(); sichere(); } }
function pruefHeim(): void { if (nein(kehreZurueck(s))) return; neuesSpiel(s); welt.x = welt.y = 45 * F; geraeusch('neu'); l.reiter = 'reich'; Ui.melde('Willkommen daheim! Deine Leute haben fleißig weitergearbeitet'); }
function pruefungen(): void { pruefWahl(s, Ui.dialog, (id, volk) => { if (nein(trittAn(s, id, volk))) return; neuesSpiel(s); welt.x = welt.y = 45 * F; geraeusch('neu'); l.reiter = 'bauen'; Ui.melde('Die Prüfung beginnt!'); }); }
function anTisch(): void { geraeusch('klick'); tischWahl(s, Ui.dialog, (m) => { if (nein(fahreLos(s, m))) return; neuesSpiel(s); welt.x = welt.y = 45 * F; geraeusch('neu'); l.reiter = 'bauen'; }); }
/** Vom Reisebuch dorthin, wo es weitergeht: ein Fenster oder die passende Stelle im Menü */
function geheHin(w: Hin): void {
  if (schautZu) zeigeAnsicht(false); if (w === 'tisch') { anTisch(); return; } if (w === 'pruef') { geraeusch('klick'); pruefungen(); return; }
  geraeusch('klick'); if (opt.schmal) klappeMenue(); l.reiter = w === 'fest' || w === 'sterne' ? 'reich' : 'erfolge'; if (w === 'sterne') waehleInsel(ohneStern(s)); if (w === 'natur' || w === 'erfolge') schlageAuf(w); Ui.male(s, l); document.querySelector('#inhalt ' + { fest: '.festland', sterne: '.seekarte', natur: '.naturbuch', erfolge: '.buchkarte' }[w])?.scrollIntoView({ block: w === 'fest' ? 'center' : 'start' });
}
function waehleBau(t: Typ | null): void {
  l.bau = welt.bau = t; welt.fest = null; if (t) { l.wahl = welt.wahl = null; l.ruine = welt.ruine = false; } c.classList.toggle('baut', !!t); male();
  if (t && (amFinger() || (perTaste && !welt.maus.da))) schlageVor(t); // mit Finger und Tasten steht gleich ein Vorschlag da
  if (t && perTaste) { const e = document.activeElement; if (e instanceof HTMLElement && e !== c) vorKarte = e; c.focus({ preventScroll: true }); } else if (!t && vorKarte) { if (perTaste && vorKarte.isConnected) vorKarte.focus(); vorKarte = null; }
}
/** Zuletzt eine Taste gedrückt und keine Maus bewegt. vorKarte: dorthin kehrt der Fokus nach dem Bauen zurück */
let perTaste = false, vorKarte: HTMLElement | null = null;
/** Der beste Bauplatz, den man gerade ganz sieht: nicht unter Tafeln und mit Luft für die Knöpfe darunter */
function vorschlag(t: Typ): { x: number; y: number } | null {
  const d = devicePixelRatio || 1, w = c.clientWidth * d, h = c.clientHeight * d, o = s.besterPlatz(t, (x, y) => { const a = welt.schirm(x * F, (y - 1) * F), b = welt.schirm((x + 2) * F, (y + 2) * F); return a.x > 8 * d && a.y > 8 * d && b.x < w - 8 * d && b.y < h - 62 * d && !Ui.sperren.some((q) => a.x < q.r && b.x > q.l && a.y < q.u && b.y > q.o); }); return o && { x: o.x, y: o.y };
}
/** Zeigt einen Ort so, dass keine Tafel darauf liegt. fern: Die Karte darf dafür kleiner werden */
function zeigeFrei(f: Feld, fern = false): void { const d = devicePixelRatio || 1; rueckeFrei(welt, c.clientWidth * d, c.clientHeight * d, Ui.sperren, f, fern ? Math.min(welt.zoom, Math.ceil(1.5 * d)) : welt.zoom); }
/** Nach „Hinsehen“ geht der Blick mit dem Unheil weiter, bis jemand die Karte selbst bewegt */
const blickfolge = new Unheilfolge(), sekunde = (): number => performance.now() / 1000;
function folgeUnheil(dt: number): void { const d = devicePixelRatio || 1; blickfolge.schritt(s, welt, { b: c.clientWidth * d, h: c.clientHeight * d, sperren: Ui.sperren, kleinst: Math.ceil(1.5 * d), belegt: !!zieh || finger.aktiv || halten || schlagen || !!l.bau || tasten.size > 0 || !!Ui.offenerDialog(), ruhig: ruht(), jetzt: sekunde() }, dt); }
for (const a of ['pointerdown', 'pointerup', 'wheel', 'keydown', 'resize']) addEventListener(a, () => blickfolge.stoere(welt, sekunde()), true); c.addEventListener('pointermove', () => blickfolge.warte(sekunde()));
/** Ist im Bild kein Platz frei, gleitet die Karte zum besten auf eigenem Land. Eine Berührung hält sie an */
let fahrt: { x: number; y: number } | null = null;
function schlageVor(t: Typ): void { fahrt = null; const v = welt.fest = vorschlag(t); if (v) return; const o = s.besterPlatz(t); if (o) { welt.fest = { x: o.x, y: o.y }; fahrt = { x: (o.x + 1) * F, y: (o.y + 1) * F }; } }
function fahreHin(dt: number): void { if (!fahrt) return; if (!l.bau || !welt.fest || zieh || finger.aktiv || tasten.size) { fahrt = null; return; } const k = ruht() ? 1 : 1 - Math.exp(-dt * 6), dx = fahrt.x - welt.x, dy = fahrt.y - welt.y; welt.x += dx * k; welt.y += dy * k; if (Math.hypot(dx, dy) < 1) fahrt = null; }
addEventListener('resize', () => setTimeout(() => { if (l.bau && welt.fest && amFinger()) schlageVor(l.bau); }, 350)); // nach dem Drehen liegt der Platz oft außerhalb
/** Beim Bauen rücken die Pfeile die Vorschau, die Karte folgt am Rand */
function ruecke(dx: number, dy: number): void {
  const v = welt.fest!; v.x = Math.max(0, Math.min(B - 2, v.x + dx)); v.y = Math.max(0, Math.min(B - 2, v.y + dy)); const d = devicePixelRatio || 1, q = welt.schirm((v.x + 1) * F, (v.y + 1) * F), r = 70 * d; if (q.x < r || q.x > c.clientWidth * d - r) welt.x += dx * F; if (q.y < r || q.y > c.clientHeight * d - r) welt.y += dy * F;
}
function waehle(h: Haus | null): void { if (h && schautZu) return; if (h && h !== l.wahl) welt.federe(h); l.wahl = welt.wahl = h; l.ruine = welt.ruine = false; male(); }
function zeigeRuine(): void { if (schautZu) return; const an = !l.ruine; waehle(null); l.ruine = welt.ruine = an; geraeusch('klick'); male(); }
const ruineHier = (x: number, y: number): boolean => { const m = welt.welt(x, y); return ruineMein(s) && !s.z.kampf?.tobt && ruineBei(s, m.x, m.y); };
function werteAuf(h: Haus, n: number): void { const w = wuchs(h.st); if (nein(s.werteAuf(h, n))) return; const neu = wuchs(h.st) > w; geraeusch(neu ? 'wachsen' : 'stufe', 1, pan(h.x) * 0.5, h.st); if (neu) { if (sagtWachsen(s)) Ui.melde(`${DEF[h.typ].name} ist gewachsen!`); welt.spritz((h.x + 1) * F, h.y * F, ['#ffd048', '#fff2a8', '#ffffff'], 26, 1.3); } welt.gebaut(h); welt.sage((h.x + 1) * F, (h.y - 1) * F, 'Stufe ' + h.st, undefined, '#ffe07a', true); male(); }
function gabe(): void {
  if (nein(rufeGabe(s, (m, orte) => {
    const farbe = STAEMME[s.z.stamm]!.farbe; for (const [x, y] of orte.slice(0, 60)) { welt.ruettle(y * B + x); welt.spritz(x * F + 8, y * F + 4, [farbe, '#ffd048', '#ffffff'], orte.length > 25 ? 5 : 12); }
    const o = orte[(orte.length / 2) | 0] ?? [45, 44]; Object.entries(m).forEach(([w, n], i) => welt.sage(o[0] * F + 8, o[1] * F - 8 - i * 12, '+' + kurz(n), zeichen(w as Ware), '#ffe07a', true));
    Ui.melde(gabeVon(s).sagt + (Object.keys(m).length ? ': ' + Object.entries(m).map(([w, n]) => `+${kurz(n)} ${WNAME[w as Ware]}`).join(', ') : ''));
  }))) return; geraeusch('segen'); male(); sichere();
}
/** Wertet alle Häuser einer Art auf, so viele Stufen, wie gewählt sind */
function werteArtAuf(t: Typ): void {
  const p = plane(s, t, komfortDa(s) ? opt.menge : 1); if (!p) { nein('Mehr geht hier nicht'); return; } if (!p.geht) { nein('Das reicht noch nicht'); return; } if (p.teile.length === 1) { werteAuf(p.teile[0]![0], p.teile[0]![1]); return; }
  let neu = 0; for (const [h, n] of p.teile) { const w = wuchs(h.st); if (s.werteAuf(h, n)) continue; if (wuchs(h.st) > w) neu++; welt.gebaut(h); welt.sage((h.x + 1) * F, (h.y - 1) * F, 'Stufe ' + h.st, undefined, '#ffe07a', true); }
  geraeusch(neu ? 'wachsen' : 'stufe', 1, 0, p.teile[0]![0].st); if (!halter.lief) Ui.melde(`${DEF[t].name}: ${p.zahl} Stufen auf ${p.teile.length} Häuser verteilt`); male();
}
/** Wählt ein Haus und rückt es in die Mitte */
function zeigeHaus(h: Haus): void { waehle(h); welt.x = (h.x + 1) * F; welt.y = (h.y + 1) * F; geraeusch('klick'); }
function segen(): void { if (nein(s.rufeSegen())) return; geraeusch('segen'); Ui.melde('Der Segen wirkt: dreifache Arbeit'); male(); }
let folge = 0, zuletzt = 0; // wer schnell sammelt, hört die Töne steigen
function sammle(x: number, y: number): boolean {
  if (regelt(s, 'haende')) { if (!halten) Ui.melde('In dieser Prüfung wird nicht von Hand gesammelt', true); return false; }
  const n = s.karte.natur[y * B + x]; if (n === ADER && !s.zahl('markt')) { if (!halten) Ui.melde('Erz kannst du sammeln, sobald ein Markt steht', true); return false; }
  const griffe = schwinge(s, schwung), m = s.sammle(x, y, griffe.mal); if (!m) return false; const [w, z] = Object.entries(m)[0] as [Ware, number];
  if (griffe.voll) { welt.sage(x * F + 8, y * F - 20, 'Volltreffer!', undefined, '#ffd048', true); welt.spritz(x * F + 8, y * F, ['#ffd048', '#fff2a8', '#ffffff'], 26, 1.5); welt.stoss(2); geraeusch('fund', 0.7); }
  if (griffe.rausch) { Ui.melde('Voller Schwung! Das ganze Dorf packt mit an'); geraeusch('erfolg'); welt.stoss(3); }
  welt.ruettle(y * B + x); welt.sage(x * F + 8 + (Math.random() - 0.5) * 10, y * F - 8, '+' + kurz(z), zeichen(w), schwung.voll > 0 ? '#ffb040' : schwung.v >= 66 ? '#ffe08a' : undefined);
  const holz = n === EICHE || n === TANNE; welt.spritz(x * F + 8, y * F + 4, holz ? ['#7cc850', '#c98d52', '#4f9f3c'] : n === FELS || n === ADER ? ['#dcd8cc', '#8f8790'] : ['#f04a5a', '#72bd42'], 6); { const q = welt.schirm(x * F + 8, y * F), k = devicePixelRatio || 1, r = c.getBoundingClientRect(); fliege(w, r.left + q.x / k, r.top + q.y / k); }
  const jetzt = performance.now(); folge = jetzt - zuletzt < 500 ? folge + 1 : 0; zuletzt = jetzt; geraeusch(s.leerBis(x, y) && holz ? 'baumfall' : holz ? 'holz' : n === FELS || n === ADER ? 'stein' : 'beere', 0.8, pan(x) * 0.6, folge); return true;
}
const schwung = neuerSchwung(); let schwungText = '';
/** Der Balken unten in der Mitte, solange man fleißig sammelt */
function zeigeSchwung(): void { const e = document.getElementById('schwung')!, an = schwung.v > 6 || schwung.voll > 0, t = an ? (schwung.voll > 0 ? 'Voller Schwung ×3' : `Schwung ×${sprache() === 'en' ? schwungMal(schwung) : String(schwungMal(schwung)).replace('.', ',')}`) : ''; if (t !== schwungText) { schwungText = t; e.className = an ? (schwung.voll > 0 ? 'voll' : 'an') : ''; if (an) { e.querySelector('b')!.textContent = t; uebersetze(e); } } if (an) e.querySelector('i')!.style.width = (schwung.voll > 0 ? (schwung.voll / RAUSCH) * 100 : schwung.v) + '%'; }
/** Welches Feld ist gemeint? Kronen ragen über ihr Feld hinaus */
function feld(px: number, py: number): { x: number; y: number; ernte: boolean } {
  const m = welt.welt(px, py), x = Math.floor(m.x / F), y = Math.floor(m.y / F);
  for (const d of [1, 0]) { const n = y + d < B && y + d >= 0 ? s.karte.natur[(y + d) * B + x]! : 0; if ((d ? n === EICHE || n === TANNE : n > 0 && n <= 5) && s.mein(x, y + d) && !s.inBurg(x, y + d) && !s.hausAuf(x, y + d) && !s.hausAuf(x, y) && !s.leerBis(x, y + d)) return { x, y: y + d, ernte: true }; }
  return { x, y, ernte: false };
}
/** Das vorderste Haus unter der Maus: Es zählt die ganze Figur bis zur Turmspitze, dazu die Standfläche */
function hausBei(px: number, py: number): Haus | undefined {
  const m = welt.welt(px, py), farbe = STAEMME[s.z.stamm]!.farbe, winter = s.winter(); let vorn: Haus | undefined;
  for (const h of s.z.haeuser) { const x = m.x - h.x * F + 1, u = (h.y + 2) * F + 1 - m.y; if (x < 0 || x >= 34 || u <= 0 || u > 90 || (vorn && vorn.y >= h.y)) continue; const b = hausbild(h.typ, farbe, winter, 0, wuchs(h.st), variante(h.typ, h.id)); if ((u <= 33 && x >= 1 && x < 33) || dicht(b, x, b.height - u)) vorn = h; }
  return vorn ?? s.hausAuf(Math.floor(m.x / F), Math.floor(m.y / F) + 1); // knapp darüber gilt auch, dort steht der Pfeil
}

// ---------- Maus ----------
/** In der Lehrzeit geht auch das Sammeln von Hand gemächlicher */
const griff = (): number => (s.lehrzeit() < 1 ? 0.3 : 0.16);
let schlagen = false, schlagZeit = 0, letzterSchlag = 0, halten = false, ernte = 0, zieh: { x: number; y: number; kx: number; ky: number; weit: boolean; taste: number } | null = null;
const ort = (e: PointerEvent | WheelEvent): [number, number] => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
/** Was sofort zählt, sobald man es berührt: Hirsch, Ziele, Gegner, Fundsache. mehr: so viele Weltpunkte darf man danebenliegen */
function greif(x: number, y: number, cx: number, cy: number, mehr = 0): boolean {
  const h = s.z.hirsch, m = welt.welt(x, y);
  if (h && Math.abs(m.x - h.x * F - 8) < 24 + mehr && Math.abs(m.y - h.y * F - 6) < 20 + mehr) { const hx = h.x * F, hy = h.y * F, g = s.fangeHirsch()!; geraeusch('erfolg'); welt.spritz(hx + 8, hy, ['#ffd048', '#fff2a8'], 30, 1.4); Object.entries(g).slice(0, 5).forEach(([w, n], i) => welt.sage(hx + 8, hy - 8 - i * 12, '+' + kurz(n), zeichen(w as Ware), '#ffe07a', true)); male(); return true; }
  const q = s.z.tier; if (q && !l.bau && Math.abs(m.x - q.x * F - 8) < 12 + mehr && Math.abs(m.y - q.y * F - 5) < 12 + mehr) { const r = trageEin(s)!, X = q.x * F + 8, Y = q.y * F; geraeusch(r.neu ? 'erfolg' : 'fund', r.neu ? 1 : 0.8); welt.spritz(X, Y, ['#fff2a8', '#8fdc7a', '#ffffff'], r.neu ? 26 : 12, 1.1); welt.sage(X, Y - 12, r.tier.name, undefined, '#fff2a8', r.neu); if (r.neu) Ui.melde(`Neu im Naturbuch: ${r.tier.name}`); else Object.entries(r.lohn).slice(0, 3).forEach(([w, n], i) => welt.sage(X, Y - 24 - i * 12, '+' + kurz(n), zeichen(w as Ware), '#ffe07a')); male(); return true; }
  const ding = s.z.kampf?.tobt ? dingBei(s, m.x, m.y) ?? (mehr ? dingBei(s, m.x, m.y, mehr) : undefined) : undefined; if (ding) { triff(ding); return true; }
  const griffe = l.bau ? null : griffBei(s, m.x, m.y, mehr); if (griffe) { packe(griffe.x, griffe.y, griffe.tu()); return true; }
  if (!l.bau && rabeaBei(s, m.x, m.y)) { wehreAb(cx, cy); halter.beginne(nochRabea, () => SCHLAG * 2); return true; }
  if (s.z.kampf && !l.bau) { const o = wesenort(s), b = wesenbild(s.z.kampf.nr, 0); if (Math.abs(m.x - o.x) < b.width * 0.5 + 14 + mehr && m.y > o.y - b.height - 8 - mehr && m.y < o.y + 14 + mehr) { if (s.z.kampf.tobt) { schlagen = true; schlage(cx, cy); } else Ui.melde('Es lauert nur. Oben kannst du dich ihm stellen'); return true; } }
  const g = s.z.gast; if (g && gastVon(g.id)?.bitte.a === 'such' && Math.abs(m.x - g.x * F - 8) < 14 + mehr && Math.abs(m.y - g.y * F - 6) < 14 + mehr) { welt.spritz(g.x * F + 8, g.y * F + 4, ['#ffd048', '#ffffff'], 24, 1.2); s.finde(); male(); return true; } return false;
}
/** Beginnt zu sammeln, wenn hier etwas wächst */
function pfluecke(x: number, y: number, weiter: boolean): boolean { const f = feld(x, y), m = welt.welt(x, y); if (l.bau || !f.ernte || hausBei(x, y) || ruineHier(x, y) || besuchBei(s, m.x, m.y)) return false; sammle(f.x, f.y); halten = weiter; ernte = griff(); male(); return true; }

// ---------- Finger und Stift ----------
const rand = (): number => (14 * (devicePixelRatio || 1)) / welt.zoom, seitlich = (x: number, y: number): [number, number] => { const r = c.getBoundingClientRect(); return [x + r.left, y + r.top]; }; // eine Fingerkuppe liegt gern 14 Punkte daneben
const finger = new Finger({
  schlag: (x, y) => !!s.z.kampf?.tobt && greif(x, y, ...seitlich(x, y), rand()),
  halte: (x, y) => { welt.maus = { x, y, da: false }; const m = welt.welt(x, y); if (!l.bau && rabeaBei(s, m.x, m.y) && nochRabea()) { halter.beginne(nochRabea, () => SCHLAG * 2, SCHLAG * 2); return true; } return pfluecke(x, y, true); }, streiche: (x, y) => { welt.maus = { x, y, da: false }; }, los: () => { halten = schlagen = false; halter.los(); },
  kamera: () => welt, welt: (x, y) => welt.welt(x, y), stelle: (wx, wy, x, y, zoom) => { const k = (devicePixelRatio || 1) / zoom; welt.zoom = zoom; welt.x = wx - (x - c.clientWidth / 2) * k; welt.y = wy - (y - c.clientHeight / 2) * k; },
  tipp: (x, y) => {
    const [cx, cy] = seitlich(x, y); if (greif(x, y, cx, cy, l.bau ? 0 : rand())) { schlagen = false; return; }
    if (l.bau) { const m = welt.welt(x, y), bx = Math.floor(m.x / F - 0.5), by = Math.floor(m.y / F - 0.5), v = welt.fest; if (v && Math.abs(v.x - bx) < 2 && Math.abs(v.y - by) < 2) baueHier(v.x, v.y); else { welt.fest = { x: bx, y: by }; geraeusch('klick'); } return; }
    if (pfluecke(x, y, false)) return; const m = welt.welt(x, y), p = m.x >= 0 && m.y >= 0 && m.x < B * F && m.y < B * F ? stueckVon(Math.floor(m.x / F), Math.floor(m.y / F)) : -1;
    if (p >= 0 && s.kaufbar(p) && welt.land !== p && !hausBei(x, y) && !ruineHier(x, y) && !s.z.kampf?.tobt) { welt.land = p; geraeusch('klick'); return; } // erst den Preis zeigen, den man mit der Maus beim Darüberfahren sieht
    welt.land = -1; const n = knappDaneben(x, y); if (n) { welt.tippe(n.x, n.y); geraeusch('klick'); waehle(null); return; } tippe(x, y, cx, cy, false);
  },
});
/** Traf der Finger nichts Bestimmtes, gilt der Tipp dem Gast, dem Mitbringsel oder der Fährte gleich daneben. Haus, Mensch, Stein, Land und Festung gehen vor */
function knappDaneben(x: number, y: number): { x: number; y: number } | null {
  const m = welt.welt(x, y), fx = Math.floor(m.x / F), fy = Math.floor(m.y / F); if (s.z.kampf?.tobt || s.tobt() || hausBei(x, y) || ruineHier(x, y) || freundBei(s, m.x, m.y) || welt.alltag.bei(m.x, m.y) || steinspruch(s, m.x, m.y)) return null;
  if (fx >= 0 && fy >= 0 && fx < B && fy < B && (s.kaufbar(stueckVon(fx, fy)) || (s.z.feld && provinzBei(fx, fy) !== HEIMAT))) return null;
  const q = naheBei(s, m.x, m.y, s.inBurg(fx, fy) ? rand() / 2 : rand()), d = devicePixelRatio || 1; if (!q) return null; return { x: ((q.x - welt.x) * welt.zoom) / d + c.clientWidth / 2, y: ((q.y - welt.y) * welt.zoom) / d + c.clientHeight / 2 };
}
const bauleiste = new Bauleiste(document.getElementById('buehne')!, () => { const v = welt.fest; if (v) baueHier(v.x, v.y); }, () => waehleBau(null), sage);
sprachWechsel = () => { bauleiste.neu(); landknopf(); };
function zeigeBauleiste(): void { const v = welt.fest, d = devicePixelRatio || 1, q = v && welt.schirm((v.x + 1) * F, (v.y + 2) * F + 6); bauleiste.zeige(!!l.bau && !seite && amFinger(), q ? { x: q.x / d, y: q.y / d } : null, !!v && !!l.bau && !s.baubar(l.bau, v.x, v.y)); }
function baueHier(bx: number, by: number, nochEins = false): void { const t = l.bau!; if (nein(s.baue(t, bx, by))) return; geraeusch('bauen', 1, pan(bx) * 0.5); const h = s.z.haeuser[s.z.haeuser.length - 1]!; welt.gebaut(h); if (!nochEins || !s.reicht(s.preis(t)) || DEF[t].hoechstens) waehleBau(null); else if (welt.fest) schlageVor(t); male(); sichere(); }

c.addEventListener('pointerdown', (e) => {
  wecke(); c.focus({ preventScroll: true }); const [x, y] = ort(e); try { c.setPointerCapture(e.pointerId); } catch { /* der Finger ist schon wieder weg */ } if (istFinger(e)) { welt.maus.da = false; finger.runter(e.pointerId, x, y); return; }
  welt.maus = { x, y, da: true }; welt.fest = null; if (e.button === 0 && (greif(x, y, e.clientX, e.clientY) || pfluecke(x, y, true))) return;
  zieh = { x, y, kx: welt.x, ky: welt.y, weit: false, taste: e.button };
});
c.addEventListener('pointermove', (e) => {
  const [x, y] = ort(e); if (istFinger(e)) { finger.zieh(e.pointerId, x, y); return; } welt.maus = { x, y, da: true }; if (!amFinger()) welt.fest = null;
  if (zieh) { const dx = x - zieh.x, dy = y - zieh.y; if (Math.hypot(dx, dy) > 5) zieh.weit = true; if (zieh.weit) { const k = (devicePixelRatio || 1) / welt.zoom; welt.x = zieh.kx - dx * k; welt.y = zieh.ky - dy * k; c.classList.add('zieht'); } }
  const m = welt.welt(x, y), p = m.x >= 0 && m.y >= 0 && m.x < B * F && m.y < B * F ? stueckVon(Math.floor(m.x / F), Math.floor(m.y / F)) : -1; welt.land = !l.bau && p >= 0 && s.kaufbar(p) ? p : -1; c.classList.toggle('hand', !l.bau && (welt.land >= 0 || feld(x, y).ernte || !!hausBei(x, y) || ruineHier(x, y) || puppeBei(s, m.x, m.y) || !!faehrteBei(s, m.x, m.y) || !!besuchBei(s, m.x, m.y)));
});
const los = (e: PointerEvent): void => { if (istFinger(e)) { finger.hoch(e.pointerId, ...ort(e)); return; } schlagen = false;
  halten = false; c.classList.remove('zieht'); const z = zieh; zieh = null; if (!z || z.weit) return; if (z.taste) { waehleBau(null); return; }
  const [x, y] = ort(e); tippe(x, y, e.clientX, e.clientY, e.shiftKey);
};
/** Ein Klick oder Tipp auf die Karte: bauen, Haus wählen, Land kaufen, Burg öffnen */
function tippe(x: number, y: number, cx: number, cy: number, nochEins: boolean): void {
  const m = welt.welt(x, y), fx = Math.floor(m.x / F), fy = Math.floor(m.y / F);
  if (l.bau) { baueHier(Math.floor(m.x / F - 0.5), Math.floor(m.y / F - 0.5), nochEins); return; }
  const gruss = welt.tippe(x, y); if (gruss) geraeusch(gruss[0], gruss[1], pan(fx) * 0.5, gruss[2]);
  if (!s.z.kampf?.tobt && !s.tobt() && freundBei(s, m.x, m.y)) { schlageAuf('freunde', freundBei(s, m.x, m.y)); zeigeReiter('erfolge'); geraeusch('klick'); waehle(null); return; }
  if (stueckBei(s, m.x, m.y)) { geraeusch('klick'); waehle(null); return; } // welt.tippe hat schon gesagt, woher es kommt
  const h = hausBei(x, y); if (h && s.tobt() && s.z.unheil!.ziele.includes(h.id)) { if (!mittel(s)) helfe(cx, cy, 2); else { const g = packHaus(s, h.id); if (g) packe((h.x + 1) * F, h.y * F - 8, g); } return; } if (s.z.kampf?.tobt) return; if (h) { geraeusch('klick'); waehle(l.wahl === h ? null : h); return; }
  if (ruineHier(x, y)) { zeigeRuine(); return; }
  const amStein = welt.welt(x, y), stein = steinspruch(s, amStein.x, amStein.y); if (stein && !hausBei(x, y)) { geraeusch('klick'); Ui.melde(stein); return; }
  if (fx >= 0 && fy >= 0 && fx < B && fy < B) { const p = stueckVon(fx, fy); if (s.kaufbar(p) && !schautZu) { if (nein(s.kaufeLand(p))) return; welt.wecke(p); geraeusch('land'); welt.spritz(((p % 9) + 0.5) * STK * F, (((p / 9) | 0) + 0.5) * STK * F, ['#7cc850', '#fff2a8', '#ffffff'], 40, 1.8); welt.land = -1; male(); sichere(); return; } }
  if (s.z.feld && fx >= 0 && fy >= 0 && fx < B && fy < B) { const q = provinzBei(fx, fy), o = festung(q); if (q !== HEIMAT && (s.frei(q) || s.angreifbar(q)) && Math.abs(m.x / F - o.x) < 3.4 && m.y / F > o.y - 5.6 && m.y / F < o.y + 5) { if (s.z.feld.krieg?.p === q) { stuerme(cx, cy, s.z.feld.krieg.ausfall ? 2 : 1); return; } waehleProvinz(q); zeigeReiter('reich'); geraeusch('klick'); male(); return; } }
  if (!s.z.kampf && m.x / F >= 43 && m.x / F < 47 && m.y / F >= 41 && m.y / F < 46) { zeigeReiter('bauen'); geraeusch('klick'); waehle(null); return; }
  waehle(null);
}
c.addEventListener('pointerup', los); c.addEventListener('pointercancel', (e) => { if (istFinger(e)) { finger.hoch(e.pointerId, 0, 0, true); return; } halten = schlagen = false; zieh = null; }); c.addEventListener('pointerleave', (e) => { if (istFinger(e)) return; welt.maus.da = false; welt.land = -1; }); c.addEventListener('contextmenu', (e) => e.preventDefault());
c.addEventListener('dblclick', (e) => { if (l.bau || seite || s.z.kampf?.tobt) return; const h = hausBei(...ort(e as PointerEvent)); if (h && !s.tobt()) zeigeHaus(naechstes(s, h)); });
let rad = 0; c.addEventListener('wheel', (e) => { e.preventDefault(); rad += e.deltaY; if (Math.abs(rad) < 40) return; const [x, y] = ort(e), v = welt.welt(x, y); welt.zoom = Math.max(1, Math.min(8, welt.zoom - Math.sign(rad))); rad = 0; const n = welt.welt(x, y); welt.x += v.x - n.x; welt.y += v.y - n.y; }, { passive: false });

// ---------- Tasten ----------
const tasten = new Set<string>(), PFEILE: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
addEventListener('keydown', (e) => {
  if (e.code === 'KeyO' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && !(e.target as Element).closest('textarea')) { if (Ui.optionenOffen()) { Ui.dialog(null); return; } if (!Ui.offenerDialog()) { zeigeOptionen(); return; } }
  if (baumOffen() && document.getElementById('dialog')!.className !== 'auf') { if ((e.code === 'Escape' || e.code === 'KeyB') && !s.z.rast) { schliesseBaum(); geraeusch('reiter'); male(); } return; }
  if (e.code === 'Escape' && Ui.offenerDialog()) { const l = document.querySelectorAll<HTMLElement>('#dialog [data-w]'); ([...l].find((b) => b.dataset.w === 'nein') ?? (l.length === 1 ? l[0] : undefined))?.click(); if ([...l].some((b) => b.dataset.w === 'heim')) Ui.dialog(null); return; } if (e.code === 'Escape' && seite && seite !== 'start') { menue('seite:start'); return; }
  if (e.ctrlKey || e.metaKey || e.altKey || (e.target as Element).closest('textarea, input') || Ui.offenerDialog() || seite) return;
  const pfeil = l.bau && welt.fest && PFEILE[e.code]; if (pfeil) { e.preventDefault(); ruecke(...pfeil); return; }
  if (l.bau && welt.fest && /Enter$/.test(e.code) && !(e.target as Element).closest('button')) { e.preventDefault(); if (!e.repeat) baueHier(welt.fest.x, welt.fest.y, e.shiftKey); return; } tasten.add(e.code);
  if (e.code === 'Escape') { if (schautZu) zeigeAnsicht(false); else if (Ui.klappeZu()) male(); else if (l.bau) waehleBau(null); else if (l.wahl || l.ruine) waehle(null); else zeigeTitel(); }
  else if (/^Tab$/.test(e.code) && !e.shiftKey && perMaus) { e.preventDefault(); klappeMenue(); geraeusch('klick'); male(); } // wer mit Umschalt+Tab durch die Knöpfe geht, kommt mit Tab weiter
  else if (/^Tab$/.test(e.code) && e.shiftKey && !(e.target as Element).matches('button')) { e.preventDefault(); document.querySelector<HTMLElement>('#reiter button.an, #reiter button')?.focus(); } // der erste Schritt in die Knöpfe
  else if (e.code === 'KeyM') stumm();
  else if (e.code === 'KeyL') zeigeLand();
  else if (e.code === 'KeyF') zeigeAnsicht(!schautZu);
  else if (e.code === 'KeyB' && da.includes('forschung')) zeigeBaum('wissen');
  else if (e.code === 'KeyN' && l.wahl) zeigeHaus(naechstes(s, l.wahl));
  else if (e.code === 'KeyG' && gabeDa(s)) gabe();
  else if (e.code === 'KeyU' && l.wahl) werteAuf(l.wahl, 1);
  else if (e.code === 'Space' && !(e.target as Element).closest('button') && s.zahl('steinkreis')) { e.preventDefault(); segen(); }
  else if (/^Digit[1-9]$/.test(e.code) && !schautZu) { const t = Ui.sichtbar(s)[+e.code[5]! - 1]; if (t) wunschBau(t); }
});
addEventListener('keyup', (e) => tasten.delete(e.code)); 
/** Im Hintergrund oder beim Drehen hört man Loslassen nicht mehr: Dann gilt alles als losgelassen */
const lassLos = (): void => { tasten.clear(); halten = schlagen = false; zieh = null; c.classList.remove('zieht'); finger.weg(); halter.los(); };
addEventListener('blur', lassLos); document.addEventListener('visibilitychange', () => { if (document.hidden) lassLos(); });
/** Kleine Funken unter der Maus, wenn man etwas kauft */
function spruehe(x: number, y: number): void { if (ruht()) return; for (let i = 0; i < 9; i++) { const f = document.createElement('i'), w = Math.random() * 6.3, k = 24 + Math.random() * 34; f.className = 'funke'; f.style.cssText = `left:${x}px;top:${y}px;background:${['#ffd048', '#fff2a8', '#ffffff', '#7cc24a'][i % 4]};--dx:${Math.cos(w) * k}px;--dy:${Math.sin(w) * k - 14}px`; document.body.append(f); setTimeout(() => f.remove(), 480); } }
/** Ein Schlag gegen das Naturwesen, höchstens zwölf je Sekunde */
function schlage(x: number, y: number): void { const t = performance.now(), k = s.z.kampf; if (!k?.tobt || t - letzterSchlag < 80) return; letzterSchlag = t; schlagZeit = 0.3; const o = wesenort(s), h = s.hieb(); if (s.schild()) { s.schlage(); welt.sage(o.x + 34 + Math.random() * 30 - 15, o.y - 50 - Math.random() * 22, 'prallt ab', undefined, '#a88aff'); geraeusch('getroffen', 0.35); welt.spritz(o.x + 34, o.y - 26, ['#a88aff', '#f2f6fa', '#ffd048'], 5, 0.8); male(); return; } welt.treffer = 0.09; welt.sage(o.x + Math.random() * 30 - 15, o.y - 34, s.durch() > 0 ? '-' + (h * s.durch() < 10 ? (h * s.durch()).toFixed(1).replace('.', ',') : kurz(h * s.durch())) : 'verfehlt', undefined, s.durch() < 1 ? '#c8c8dc' : '#ff9a8a'); s.schlage(); geraeusch('helfen', 0.6); if (x) spruehe(x, y); male(); }
/** Ein Ziel des Angriffs wegklicken */
function triff(d: Ding): void { const o = dingort(s, d); if (!s.triff(d)) return; geraeusch(d.n > 0 ? 'helfen' : 'ziel', 0.6); welt.spritz(o.x, o.y, ['#ffd048', '#fff2a8', '#ffffff'], d.n > 0 ? 8 : 20, 1.1); male(); }
function wehreAb(x: number, y: number): void { s.wehreAb(); geraeusch('helfen', 0.6); if (x) spruehe(x, y); male(); }
/** Mit anpacken, solange Unheil tobt */
function helfe(x: number, y: number, n = 1): void { s.helfe(n); geraeusch('helfen', 0.6); if (x) spruehe(x, y); male(); }
/** Ein überlegter Griff gegen das Unheil. Was daraus wurde, steht kurz an Ort und Stelle */
function packe(x: number, y: number, g: Griff | null): void { if (!g) return; const gut = g === 'gut'; if (gut) geraeusch('ziel', 0.6); else geraeusch('klick', 0.6); welt.sage(x, y, sage(antwort(s, g)), undefined, gut ? '#c8f08a' : '#ffd8b0', true); if (gut) welt.spritz(x, y, ['#fff2a8', '#9adcff', '#ffffff'], 16, 1); male(); }
function stuerme(x: number, y: number, n = 1): void {
  const k = s.z.feld?.krieg, ramme = k && !k.ausfall; if (!s.stuerme(n)) return; geraeusch('helfen', ramme ? 1 : 0.6); if (x) spruehe(x, y);
  if (ramme) { const o = festung(k.p); welt.stoss(2); welt.sage(o.x * F, (o.y - 2) * F, `-${Math.round(STOSS * 100)} %`, undefined, '#ff9a8a', true); welt.spritz(o.x * F, (o.y + 2) * F, ['#dcd8cc', '#8f8790', '#a5683a'], 20, 1.2); } male();
}
/** Gedrückt halten: wertet weiter auf oder packt weiter mit an, bis es nichts mehr zu tun gibt. Der Rammbock gehört nicht dazu, jeder Stoß ist ein eigener Klick */
const halter = new Halter(), darf = (): boolean => !seite && !Ui.offenerDialog(), nochRabea = (): boolean => { const r = s.z.feld?.rabea; if (!darf() || !r?.zug && !r?.besetzt) return false; wehreAb(0, 0); return true; };
richteHalten(halter, (d) => {
  if (d.tu === 'wehreab') return { tu: nochRabea, takt: () => SCHLAG * 2 };
  if (d.tu === 'helfe') return { tu: () => darf() && s.tobt() && !mittel(s) && (helfe(0, 0), true), takt: () => SCHLAG };
  if (d.tu === 'stuerme') { const a = s.z.feld?.krieg?.ausfall; return a ? { tu: () => darf() && s.z.feld?.krieg?.ausfall === a && a.kraft > 0 && (stuerme(0, 0), true), takt: () => SCHLAG } : null; }
  const t = d.stufe as Typ | undefined, h = l.wahl, n = +(d.auf ?? 0); if (t) return opt.menge || !komfortDa(s) ? { tu: () => darf() && !!plane(s, t, komfortDa(s) ? opt.menge : 1)?.geht && (werteArtAuf(t), true), takt: stufentakt } : null;
  return h && n ? { tu: () => darf() && l.wahl === h && h.st + n <= s.hoechstStufe(h) && s.reicht(s.stufenPreis(h, n)) && (werteAuf(h, n), true), takt: stufentakt } : null;
});
function wunschBau(t: Typ): void { if (l.bau === t) { waehleBau(null); return; } if (nein(verbot(s, t))) return; if (s.arbeiter() + DEF[t].leute > s.leute()) { nein('Dir fehlen Leute: Baue ein Wohnhaus'); return; } if (DEF[t].hoechstens && s.zahl(t) >= DEF[t].hoechstens!) { nein(DEF[t].hoechstens! > 1 ? `Mehr als ${DEF[t].hoechstens} braucht dein Land nicht` : 'Davon gibt es nur eines'); return; } if (!s.reicht(s.preis(t))) { nein('Das reicht noch nicht'); return; } geraeusch('klick'); waehleBau(t); if (!s.besterPlatz(t)) Ui.melde(DEF[t].boden === 'berg' ? 'Du hast noch keinen Berg: Kaufe Land mit Fels' : DEF[t].lage === 'wasser' ? 'Du hast noch kein Ufer: Kaufe Land am Wasser' : 'Kein Platz mehr: Kaufe neues Land', true); }

// ---------- Dorffest ----------
let feuerwerk = 0;
function zeigeFest(): void { if (!s.z.fest.wahl.length) return; geraeusch('reiter'); Ui.dialog(festText(s), (w) => { if (w === 'nein') { Ui.dialog(null); return; } const k = waehleGeschenk(s, w.slice(5)); if (!k) return; Ui.dialog(null); geraeusch('sieg'); feuerwerk = 9; for (const q of k) if (q.id !== 'wunder') Ui.melde(`${q.name}: ${q.text}`); welt.x = welt.y = 45 * F; male(); sichere(); }); document.querySelector('#dialog .tafel')!.classList.add('fest'); }
/** Raketen über dem Dorf, und alle hüpfen vor Freude */
function feiere(dt: number): void { if (feuerwerk <= 0) { welt.jubel = false; return; } const vor = Math.floor(feuerwerk * 3); feuerwerk -= dt; welt.jubel = true; if (Math.floor(feuerwerk * 3) !== vor) { const f = [['#ffd048', '#fff2a8'], ['#ff7a8a', '#ffd0d8'], ['#7ad4ec', '#e0f8ff'], ['#c090f0', '#f0dcff'], ['#a8e46c', '#f0ffd0']][(Math.random() * 5) | 0]!; welt.rakete(45 * F + (Math.random() - 0.5) * 220, 42 * F - Math.random() * 90, f); if (vor % 3 === 0) geraeusch('fund', 0.35); } }

// ---------- Die beiden Bäume ----------
/** Ruhige Ansicht: alle Menüs weg. Das Spiel läuft weiter, ein Angriff holt die Menüs zurück */
let schautZu = false, klebtBis = 0; const zeigeAnsicht = (an: boolean): void => { if (an === schautZu) return; if (an) { waehleBau(null); waehle(null); } schautZu = an; Ui.sucher(an ? 'da' : '', !s.z.pruef); geraeusch('reiter'); male(); };
function nimmAuf(): void { if (!schautZu || s.z.pruef) return; legeAlbum(klebeEin(album, aufnahme(s, album, welt.aufnahme()))); klebtBis = performance.now() + 1800; Ui.sucher('klebt', true); geraeusch('klick'); }
function richteSucher(jetzt: number): void { if (!schautZu) return; if (s.z.kampf?.tobt || seite || baumOffen()) { zeigeAnsicht(false); return; } if (klebtBis && jetzt > klebtBis) { klebtBis = 0; Ui.sucher('da', true); } const e = document.querySelector<HTMLElement>('#sucher .rahmen'), k = welt.zoom / (devicePixelRatio || 1), [b, h] = welt.sucher(), w = `${b * k}px`; if (e && e.style.width !== w) { e.style.width = w; e.style.height = `${h * k}px`; } }
/** Die Preise für neues Land bleiben versteckt, bis jemand sie sehen will */
function zeigeLand(): void { welt.schilder = !welt.schilder; geraeusch('klick'); landknopf(); }
function landknopf(): void { const e = document.getElementById('landknopf')!, da = !s.z.kampf && !s.z.feld && s.z.land.length < 81 && !seite; if (!e.firstChild) e.innerHTML = sinnbild('land'); const t = sage('Preise für neues Land (L)'); if (e.title !== t) { e.title = t; e.setAttribute('aria-label', t); } if (e.hidden === da) e.hidden = !da; e.classList.toggle('an', welt.schilder); }
function zeigeBaum(art: 'wissen' | 'erbe'): void { if (s.z.kampf?.tobt) { nein('Erst muss der Kampf entschieden sein'); return; } waehle(null); waehleBau(null); oeffneBaum(art); geraeusch(art === 'wissen' ? 'reiter' : 'neu'); male(); }
function kaufeAst(id: string): void { baumort.zeigt = id; if (baumort.gelesen !== id) { baumort.gelesen = id; if (document.body.classList.contains('finger')) { geraeusch('klick'); male(); return; } } const erbe = baumort.art === 'erbe'; if (nein(erbe ? s.kaufeErbe(id) : s.erforsche(id))) { male(); return; } geraeusch(erbe ? 'erfolg' : 'wissen'); treibe(id); sichere(); male(); }
/** Der neue Lauf beginnt: Das Boot legt ab */
function brichAuf(): void { const neu = s.z.zeit < 1; s.brichAuf(); schliesseBaum(); geraeusch(neu ? 'ablegen' : 'bauen'); welt.wechsle(s); welt.x = welt.y = 45 * F; male(); sichere(); if (neu && s.z.insel) Ui.ankunft(s); Ui.melde(!neu ? 'Die Burg steht wieder. Stell dich dem Gegner noch einmal, wenn du bereit bist' : s.z.insel === 'fest' ? 'Neues Land in Sicht!' : s.z.spuren.nr.length ? 'Dieselbe Insel, und du bist stärker als zuvor' : 'Eine neue Insel, und du bist stärker als zuvor'); }
document.addEventListener('pointerover', (e) => { if (!baumOffen()) return; const id = (e.target as Element).closest<HTMLElement>('[data-ast]')?.dataset.ast ?? ''; if (id !== baumort.zeigt && !(e.target as Element).closest('.baumkarte')) { baumort.zeigt = id; male(); } });
document.addEventListener('focusin', (e) => { const id = (e.target as Element).closest<HTMLElement>('[data-ast]')?.dataset.ast; if (id && baumOffen()) { baumort.zeigt = id; male(); } });

// ---------- Knöpfe ----------
document.addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLButtonElement>('button'); if (!b || b.disabled || b.closest('#dialog')) return; wecke(); const d = b.dataset; if (d.m) { menue(d.m); return; } if (b.matches('#inhalt .knopf')) { freue(); spruehe(e.clientX, e.clientY); }
  if (d.reiter) { zeigeReiter(d.reiter as Reiter); geraeusch('reiter'); }
  else if (d.fahne) { waehle(null); oeffne(d.fahne); geraeusch('reiter'); }
  else if (d.tu === 'falte') { falte(); geraeusch('klick'); }
  else if (d.tu === 'klapp') { klappeMenue(); geraeusch('klick'); }
  else if (d.tu === 'zielklapp') { opt.zielzu = !opt.zielzu; merkeOpt(); geraeusch('klick'); }
  else if (d.ruf) { s.z.gelernt.push(d.ruf); geraeusch('klick'); }
  else if (d.tu === 'titel') zeigeTitel();
  else if (d.ziel && !d.tu) { const n = +d.ziel; Ui.zielwahl.auf = Ui.zielwahl.auf === n ? -1 : n; geraeusch('klick'); }
  else if (d.tu === 'zeig') { const w = Ui.zielwahl; w.zeig = w.zeig === w.auf ? -1 : w.auf; pfeilZiel = ''; geraeusch('klick'); hilf(); }
  else if (d.ast) kaufeAst(d.ast);
  else if (d.tu === 'landpreise') zeigeLand();
  else if (d.tu === 'baum' || d.tu === 'erinnerung') zeigeBaum(d.tu === 'baum' ? 'wissen' : 'erbe');
  else if (d.tu === 'baumzu') { schliesseBaum(); geraeusch('reiter'); }
  else if (d.tu === 'aufbruch') brichAuf();
  else if (d.tu === 'fest') zeigeFest();
  else if (d.tu === 'stellen') { nein(s.stelleDich()); male(); }
  else if (d.tu === 'schlagen') schlage(e.clientX, e.clientY);
  else if (d.tu === 'wehreab') wehreAb(e.clientX, e.clientY);
  else if (d.tu === 'rabeahin') { const r = s.z.feld?.rabea, o = r?.zug ?? (r?.besetzt ? festung(r.besetzt.p) : null); if (o) { zeigeFrei(rundum(o.x * F, o.y * F, 44, 48, 36), true); geraeusch('klick'); } }
  else if (d.tu === 'schenken') nein(s.beschenke());
  else if (d.tu === 'optionen') zeigeOptionen();
  else if (d.tu === 'ansicht') zeigeAnsicht(!schautZu);
  else if (d.tu === 'foto') nimmAuf();
  else if (d.tu === 'naechstes' && l.wahl) zeigeHaus(naechstes(s, l.wahl));
  else if (d.menge) { opt.menge = +d.menge; merkeOpt(); geraeusch('klick'); }
  else if (d.spring) { const t = d.spring as Typ, h = springZu(s, t, l.wahl); if (h) zeigeHaus(h); else { document.querySelector(`[data-bau=${t}]`)?.scrollIntoView({ block: 'center' }); wunschBau(t); } }
  else if (d.wink) { zeigeWink(d.wink); geraeusch('klick'); male(); }
  else if (d.ansicht) { geraeusch('klick'); const k = album[+d.ansicht]; if (k) Ui.dialog(ansichtText(k), () => Ui.dialog(null)); }
  else if (d.buch) { schlageAuf(d.buch); geraeusch('klick'); }
  else if (d.wand) { const [w, id] = d.wand.split(':'); waehleStueck(w!, id!); geraeusch('klick'); }
  else if (d.erfolg) { Ui.zeigeAbzeichen(d.erfolg); geraeusch('klick'); }
  else if (d.tu === 'chronik') { Ui.klappeChronik(); geraeusch('klick'); }
  else if (d.gruppe) { Ui.klappe(d.gruppe); geraeusch('klick'); }
  else if (d.bau) wunschBau(d.bau as Typ);
  else if (d.stufe) werteArtAuf(d.stufe as Typ);
  else if (d.auf && l.wahl) werteAuf(l.wahl, +d.auf);
  else if (d.forsch) { if (!nein(s.erforsche(d.forsch))) geraeusch('wissen'); }
  else if (d.fahrt) { if (!nein(s.schicke(+d.fahrt))) { geraeusch('ablegen'); welt.segel(false); sichere(); } }
  else if (d.werft) { waehleStueck('werft', d.werft); if (!nein(s.kaufeAusbau(d.werft))) { geraeusch('kauf'); sichere(); } }
  else if (d.tu === 'lotse') { s.z.hafen.lotse = !s.z.hafen.lotse; geraeusch('klick'); }
  else if (d.tu === 'feuer') { if (!nein(s.schuereFeuer())) { geraeusch('feuer'); welt.x = 46 * F; welt.y = 45 * F; welt.spritz(48 * F, 44.5 * F, ['#ffd048', '#ff8a2f', '#fffbe0'], 40, 1.5); sichere(); } }
  else if (d.tu === 'burg') { if (!nein(s.baueBurg())) { geraeusch('wachsen', 1, 0, 40); Ui.melde(`Deine Burg ist jetzt eine ${BURG_NAMEN[s.z.burg]}!`); welt.x = 46 * F; welt.y = 43 * F; welt.burgAb = welt.t; for (const x of [43.5, 45, 46.5]) welt.spritz(x * F, 44 * F, ['#ffd048', '#fff2a8', '#ffffff', STAEMME[s.z.stamm]!.farbe], 24, 1.7); male(); sichere(); } }
  else if (d.tu === 'segen') segen();
  else if (d.tu === 'gabe') gabe();
  else if (d.tu === 'zu') waehle(null);
  else if (d.tu === 'weg' && l.wahl) { const h = l.wahl, weg = (): void => { if (s.z.haeuser.includes(h) && !nein(s.reisseAb(h))) { welt.stuerze(h); geraeusch('abriss'); welt.spritz((h.x + 1) * F, (h.y + 1) * F, ['#a5683a', '#e8d5a8', '#8f8790'], 26); waehle(null); } }; if (opt.frage) Ui.frage(`${DEF[h.typ].name} auf Stufe ${h.st} wirklich abreißen?`, 'Abreißen', weg); else weg(); }
  else if (d.tu === 'mal') { if (!nein(s.baueMal())) { geraeusch('mal'); welt.x = 46 * F; welt.y = 45 * F; welt.spritz(48 * F, 47 * F, ['#ffd048', '#ffffff', STAEMME[s.z.stamm]!.farbe], 40, 1.5); male(); sichere(); } }
  else if (d.tu === 'neu' || d.tu === 'fahr') Ui.neuanfang(s, (st, auf, insel) => { const k = karte(s, album, () => welt.ansicht()); if (nein(s.neuanfang(st, undefined, auf, insel))) return; if (k) legeAlbum(klebeEin(album, k)); neuesSpiel(s); waehleInsel(''); geraeusch('neu'); l.reiter = 'bauen'; sichere(); }, d.ziel, pruefungen);
  else if (d.pruef === 'wahl') { geraeusch('klick'); pruefungen(); }
  else if (d.tisch === 'wahl') anTisch();
  else if (d.tu === 'reisebuch') { geraeusch('klick'); reisebuch(s, Ui.dialog, geheHin); }
  else if (d.tisch === 'heim') { if (s.z.pruef?.fertig) pruefHeim(); else Ui.frage('Umkehren? Daheim ist alles noch da, und die Kärtchen behältst du.', 'Umkehren', pruefHeim); }
  else if (d.tisch) { geraeusch('klick'); zeigeKaertchen(+d.tisch.slice(1)); male(); }
  else if (d.pruef === 'weiter') pruefWeiter();
  else if (d.pruef === 'heim') { if (s.z.pruef?.fertig) pruefHeim(); else Ui.frage('Prüfung abbrechen? Daheim ist alles noch da. Diese Prüfung beginnt beim nächsten Mal von vorn.', 'Abbrechen und heim', pruefHeim); }
  else if (d.insel) { waehleInsel(d.insel); geraeusch('klick'); }
  else if (d.liefer) { if (!nein(s.erfuelle(+d.liefer))) { geraeusch('siegel'); sichere(); } }
  else if (d.ablehnen) { if (!nein(s.lehneAb(+d.ablehnen))) geraeusch('klick'); }
  else if (d.kontor) { if (!nein(s.kaufeKontor(d.kontor))) { geraeusch('kauf'); sichere(); } }
  else if (d.tu === 'helfe') helfe(e.clientX, e.clientY);
  else if (d.tu === 'hinsehen') { const o = schauplatz(s); if (o) { const nah = welt.zoom; zeigeFrei(o, true); blickfolge.beginne(s, welt, nah); geraeusch('klick'); male(); } }
  else if (d.tu === 'stuerme') stuerme(e.clientX, e.clientY);
  else if (d.tu === 'koenig') { if (!nein(s.ruesteKoenig())) sichere(); }
  else if (d.belagere) { if (!nein(s.belagere(+d.belagere))) sichere(); }
  else if (d.prov) { const p = +d.prov, o = festung(p); waehleProvinz(p); schliesseHalle(); geraeusch('klick'); if (p === HEIMAT || s.frei(p) || s.angreifbar(p)) zeigeFrei(rundum(o.x * F, o.y * F, 32, 40, 20)); }
  else if (d.tu === 'flicke') { if (!nein(s.flicke())) { geraeusch('bauen'); sichere(); } }
  else if (d.schutz) { if (!nein(s.kaufeSchutz(d.schutz))) { geraeusch('kauf'); sichere(); } }
  else if (d.stell) { waehleStueck('schatz', d.stell); if (!nein(stelleAuf(s, d.stell))) { geraeusch('kauf'); sichere(); } }
  else if (d.ab) { waehleStueck('schatz', d.ab); if (!nein(nimmAb(s, d.ab))) { geraeusch('klick'); sichere(); } }
  else if (d.tu === 'ruine') { if (!nein(setzeInstand(s))) sichere(); }
  else if (d.ruinwahl) { merkeWirkung(d.ruinwahl); geraeusch('klick'); }
  else if (d.tu === 'ruinefest') { if (!nein(waehleWirkung(s, gemerkteWirkung()))) { merkeWirkung(''); geraeusch('stern'); sichere(); } }
  else if (d.bekannt) { merkeBekannten(d.bekannt); geraeusch('klick'); }
  else if (d.tausch) { tauscheHalle(+d.tausch); geraeusch('klick'); }
  else if (d.einzug) { if (!nein(ziehEin(s, +d.einzug, gemerkterBekannter()))) { schliesseHalle(); geraeusch('stern'); sichere(); } }
  else if (d.gast) { merkeGast(d.gast); geraeusch('klick'); }
  else if (d.tu === 'einladen') { if (!nein(ladeEin(s, gemerkterGast()))) { merkeGast(''); geraeusch('stern'); sichere(); } }
  else if (d.tu === 'verabschieden') { if (!nein(verabschiede(s))) { geraeusch('klick'); sichere(); } }
  else if (d.tu === 'dorfgabe') { if (!nein(schenkeDorf(s))) sichere(); }
  else if (d.freund) { if (!nein(erhoere(s, d.freund))) { geraeusch('kauf'); sichere(); } }
  else if (d.freundort) { const [id, o] = d.freundort.split(':'); if (!nein(weiseZu(s, id!, o!))) { geraeusch('kauf'); sichere(); } }
  else if (d.freundbuch) { geraeusch('klick'); Ui.dialog(buchText(s, d.freundbuch), () => Ui.dialog(null)); }
  else if (d.fordere) nein(s.fordere(d.fordere));
  else if (d.fall) nein(s.waehle(d.fall === '1'));
  else if (d.tu === 'schreiber') { s.z.schreiber = !s.z.schreiber; geraeusch('klick'); }
  else if (d.tu === 'baumeister') { s.z.baumeister = !s.z.baumeister; geraeusch('klick'); }
  else if (d.tu === 'sichern') { const t = document.getElementById('text') as HTMLTextAreaElement; t.value = s.speichere(); t.focus(); t.select(); if (amFinger() && navigator.clipboard) navigator.clipboard.writeText(t.value).then(() => Ui.melde('Text ist kopiert'), () => Ui.melde('Markiert: Jetzt kopieren')); else Ui.melde(amFinger() ? 'Markiert: Jetzt kopieren' : 'Markiert: Mit Strg+C kopieren'); }
  else if (d.tu === 'laden') { const q = lade((document.getElementById('text') as HTMLTextAreaElement).value.trim()); if (q) { neuesSpiel(q); Ui.melde('Spielstand geladen'); } else nein('Füge erst einen gesicherten Text ins Feld ein'); }
  else if (d.tu === 'loeschen') Ui.frage('Wirklich alles löschen, auch Grenzsteine und Erbe?', 'Alles löschen', () => { leg(platz, null); legeAlbum([]); wache.geh(platz); beginne(platz); }); // der Platz ist leer, bis das neue Spiel wirklich losgeht
  male();
});
document.addEventListener('input', (e) => { const q = e.target as HTMLInputElement, k = q.dataset.laut as Laut | 'gesamt' | undefined; if (!k) return; laut[k] = +q.value; laut.stumm = false; wecke(); merke(); frische(); });
document.addEventListener('change', (e) => { const q = e.target as HTMLInputElement, k = q.dataset.laut; if (!k) return; geraeusch(k === 'natur' ? 'holzfaeller' : k === 'musik' ? '' : 'ziel'); q.blur(); });
const willkommen = (danach: () => void = zeigeTitel): void => Ui.willkommen(s.z.stamm, (st, lehre) => { s.z.stamm = st; s.z.lehre = lehre; legeAlbum([]); if (lehre && !opt.tipps) { opt.tipps = true; merkeOpt(); } if (gesperrt) { gesperrt = false; wache.nimm(platz); schreib('grenzstein-platz', String(platz)); } wecke(); geraeusch('neu'); male(); sichere(); }, danach);

// ---------- Startmenü ----------
function rahme(): void { welt.schau = true; const d = devicePixelRatio || 1; welt.zoom = Math.max(2, Math.min(6, Math.round((innerHeight * d) / 270))); welt.y = 44 * F; welt.x = 45 * F - (innerWidth * d * 0.17) / welt.zoom; }
/** Die langsame Fahrt hinter dem Startmenü */
function fahre(jetzt: number): void { rahme(); if (opt.ruhig) return; welt.x += Math.sin(jetzt / 9000) * 34; welt.y += Math.sin(jetzt / 13000) * 16; }
function hinter(q: Spiel): void { schliesseBaum(); zoomVorher = 0; blickfolge.vergiss(); s = q; winter = s.winter(); l.wahl = l.bau = welt.bau = null; l.ruine = welt.ruine = false; welt.pfeil = null; welt.land = -1; welt.wechsle(s); rahme(); male(); }
/** Sichert und öffnet das Startmenü. Das Spiel ruht solange, die Zeit wird beim Weiterspielen nachgeholt */
function zeigeTitel(trotzdem = false): void { if (!wacht()) return; if (!seite && s.z.haeuser.length + s.z.zeit > 0.5) { if (!leg(platz, s.speichere()) && !trotzdem) { Ui.frage('Der Browser kann gerade nicht speichern. Trotzdem ins Startmenü? Was du seit dem letzten Speichern geschafft hast, ist dann weg.', 'Trotzdem', () => zeigeTitel(true)); return; } schreib('grenzstein-platz', String(platz)); wache.geh(platz); } seite = 'start'; hinter(kulisse()); }
function spiele(n: number): void { uebernimm(n, () => ladePlatz(n)); }
function ladePlatz(n: number): void {
  const q = lade(hol(n) ?? ''); if (!q) { nein('Dieser Spielstand lässt sich nicht lesen'); return; } const weg = (Date.now() - q.z.gesehen) / 1000;
  platz = n; schreib('grenzstein-platz', String(n)); holAlbum(n); neuesSpiel(q); welt.x = welt.y = 45 * F; geraeusch('neu'); if (weg > 20) nachholen(weg);
}
function beginne(n: number): void { const vorher = platz; platz = n; gesperrt = true; // bis das Spiel wirklich losgeht, bleibt der alte Stand unberührt
  neuesSpiel(new Spiel()); welt.y = 45 * F; welt.x = 45 * F - 110 / Math.max(2, welt.zoom); willkommen(() => { gesperrt = false; platz = vorher; seite = 'start'; hinter(kulisse()); }); }
function menue(was: string): void {
  const [w, n] = was.split(':') as [string, string | undefined], da = staende(); geraeusch('klick');
  if (w === 'seite') seite = n as Seite;
  else if (w === 'weiter') spiele(da[platz - 1] ? platz : da.findIndex((q) => q) + 1);
  else if (w === 'lade') spiele(+n!);
  else if (w === 'neu' && n && da[+n - 1]) Ui.frage(`Platz ${n} wirklich ersetzen? Der alte Spielstand ist dann weg.`, 'Ersetzen', () => beginne(+n));
  else if (w === 'neu') { const frei = n ? +n - 1 : da.findIndex((q) => !q); if (frei < 0) seite = 'neu'; else beginne(frei + 1); }
  else if (w === 'weg') Ui.frage(`Spielstand auf Platz ${n} wirklich löschen?`, 'Löschen', () => { leg(+n!, null); legeAlbum([], +n!); hinter(kulisse()); });
  else if (w === 'optionen') { zeigeOptionen(); return; }
  male();
}

// ---------- Klang der Welt ----------
let arbeit = 0;
/** Was man gerade sieht, das hört man: Meer, Regen, Feuer, das Gemurmel des Dorfs und die Häuser im Bild */
function horche(dt: number): void {
  const w = c.clientWidth, h = c.clientHeight, d = devicePixelRatio || 1, dunkel = s.dunkel() || (l.nacht && nacht(s.z.zeit) > 0.6), wo = s.z.feld ? PROVINZEN[provinzBei(welt.x / F, welt.y / F)]!.id : s.z.insel, lava = wo === 'feuer', uhr = tagzeit(s.z.zeit), tag = !l.nacht ? 1 : uhr < 14 || uhr > 110 ? 0 : uhr > 62 ? 2 : 1, jahr = welt.zeit(), nahe = Math.min(1, welt.zoom / (3.5 * d)); let wasser = 0;
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const m = welt.welt(((i + 0.5) / 6) * w, ((j + 0.5) / 4) * h), x = Math.floor(m.x / F), y = Math.floor(m.y / F); if (x < 0 || y < 0 || x >= B || y >= B || s.karte.boden[y * B + x]! <= 1) wasser++; }
  const fm = welt.schirm(48 * F, 45 * F), fern = Math.hypot(fm.x / d - w / 2, fm.y / d - h / 2) / Math.max(w, h); let dorf = 0; for (const q of s.z.haeuser) { const m = welt.schirm((q.x + 1) * F, (q.y + 1) * F), x = m.x / d / w - 0.5, y = m.y / d / h - 0.5; if (Math.abs(x) < 0.5 && Math.abs(y) < 0.5) dorf += 1 - Math.hypot(x, y) * 0.9; }
  umgebung({ winter: s.winter(), nacht: dunkel, regen: s.regen() && opt.wetter, meer: lava ? 0 : Math.min(1, (wasser / 24) * 1.6), ort: wo, tag, jahr, dorf: Math.min(1, dorf / 24) ** 0.6 * nahe, feuer: lava ? Math.max(0.25, Math.min(1, wasser / 10)) : s.z.feuer ? Math.max(0, 1 - fern * 1.6) * nahe : 0 });
  Object.assign(musikLage, { saat: s.z.saat, ort: s.z.insel, winter: s.winter(), nacht: dunkel, tag, jahr, schicht: schichtVon(s.z.haeuser.length, s.z.feld ? !!s.z.feld.krieg || s.koenigDa() || s.z.mal >= s.malStufen() : !s.malPreis()) });
  arbeit -= dt; if (arbeit > 0 || !s.z.haeuser.length) return; arbeit = 0.3;
  for (let i = 0; i < 5; i++) { // ein paar Häuser losen; je mehr im Bild stehen, desto mehr ist zu hören
    const q = s.z.haeuser[(Math.random() * s.z.haeuser.length) | 0]!, m = welt.schirm((q.x + 1) * F, (q.y + 1) * F), x = m.x / d / w, y = m.y / d / h; if (x < 0 || y < 0 || x > 1 || y > 1 || (s.last.get(q.id) ?? 1) < 0.1 || (q.typ === 'hof' && s.winter())) continue;
    arbeit = (dunkel ? 1.8 : 0.7) + Math.random() * 1.6; geraeusch(q.typ, nahe * (1 - Math.hypot(x - 0.5, y - 0.5) * 0.9), x * 2 - 1); return;
  }
}

// ---------- Lauf ----------
let luecke = 0; /* wann zuletzt ein Bild ausgelassen wurde */ let vorher = performance.now(), rest = 0, sek = 0, uiUhr = 0, sicherUhr = 0, wachUhr = 1;
let tat = '', ruhe = 0;
/** Zeigt den nächsten Schritt: bei den ersten Zielen gleich, später erst, wenn man eine Weile nichts tut */
addEventListener('pointerdown', () => { gleitet = 0; perMaus = true; }, true); addEventListener('keydown', (e) => { perTaste = true; if (/^Tab$/.test(e.code) && e.shiftKey) perMaus = false; }, true); for (const a of ['pointerdown', 'pointermove']) addEventListener(a, () => { perTaste = false; }, true);
/** Zeigt der Pfeil unter eine Tafel oder aus dem Bild, rückt die Karte sanft nach: je neuem Ziel einmal, nach zwanzig Sekunden ohne Fortschritt noch einmal, und nie gegen die Hand des Spielers */
let pfeilZiel = '', gleitet = 0;
function rueckNach(dt: number): void {
  const f = welt.pfeil; if (!f) { pfeilZiel = ''; gleitet = 0; return; } /* ohne Pfeil gibt es nichts zu messen */ const g = document.getElementById('fall')!.getBoundingClientRect(), k = f.join() + (l.bau ?? '') + (g.height > 0); if (k !== pfeilZiel) { pfeilZiel = k; gleitet = 2.5; } if (gleitet <= 0) return; gleitet -= dt; if (zieh || halten || finger.aktiv || tasten.size) { gleitet = 0; return; }
  const d = devicePixelRatio || 1, q = welt.schirm(f[0] * F, f[1] * F), r = document.getElementById('welt')!.getBoundingClientRect(), t = document.getElementById('ziel')!.getBoundingClientRect(), x = q.x / d, y = q.y / d, v = (dt * 520 * d) / welt.zoom, u = t.bottom - r.top + 70, w = t.right - r.left + 50; let dx = 0, dy = 0;
  if (x < w && y < u) { if (w - x < u - y) dx = -1; else dy = -1; } else if (['lage', 'unheil'].some((i) => { const e = document.getElementById(i)?.getBoundingClientRect(); return !!e?.height && x > e.left - r.left - 30 && x < e.right - r.left + 30 && y < e.bottom - r.top + 60; })) dy = -1; else if (g.height && x > g.left - r.left - 40 && y > g.top - r.top - 30) dy = 1; else { if (x < 60) dx = -1; if (x > r.width - 60) dx = 1; if (y < 110) dy = -1; if (y > r.height - 60) dy = 1; }
  if (dx || dy) { welt.x += dx * v; welt.y += dy * v; } else gleitet = 0;
}
function hilf(): void {
  let k = s.z.ziel + '.' + s.z.haeuser.length + '.' + s.z.land.length + '.' + s.z.forsch.length + '.' + s.z.burg + '.' + s.z.mal + '.' + s.z.steine + '.' + (l.bau ?? ''); for (const h of s.z.haeuser) k += h.st; if (k !== tat) { tat = k; ruhe = 0; } else ruhe += 0.25; if (ruhe > 0 && ruhe % 20 === 0) pfeilZiel = '';
  const w = Ui.zielwahl; if (w.zeig >= 0 && !s.offeneZiele().includes(w.zeig)) w.zeig = -1; const dran = w.zeig >= 0 ? w.zeig : s.z.ziel; // nur auf Wunsch, beim allerersten Klick oder wenn am Anfang lange nichts geschieht
  const h = !Ui.offenerDialog() && !s.z.kampf?.tobt && (w.zeig >= 0 || !s.zielZahl() || (s.zielZahl() < 5 && ruhe > 20)) ? hinweis(s, l.bau, l.wahl, dran) : null; welt.pfeil = welt.fest ? null : h?.feld ?? null; Ui.winke(l, h?.knopf, h?.reiter);
  const neu = reiterDa(s); for (const r of neu) if (!da.includes(r) && r !== 'erfolge' && r !== 'schatz' && s.z.lauf === 1) Ui.melde(r === 'forschung' ? 'Neu: Unter „Wissen“ kannst du forschen' : r === 'grenze' ? 'Neu: Unter „Grenze“ wartet das Grenzmal' : r === 'kontor' ? 'Neu: Im Kontor hängen Aufträge aus' : r === 'schutz' ? 'Neu: Unter „Schutz“ rüstest du dich für immer' : r === 'reich' ? 'Neu: Unter „Reich“ liegt eine Seekarte' : 'Neu: Der Hafen ist offen'); da = neu; if (!da.includes(l.reiter)) l.reiter = 'bauen';
}
/** Im Kampf bleibt das ganze Kampffeld neben den Tafeln sichtbar: Der Zoom ist begrenzt, und die Karte lässt sich nur so weit schieben. Danach gilt wieder der alte Zoom */
let zoomVorher = 0;
function kampfblick(): void {
  const k = s.z.kampf; if (!k?.tobt || k.aus) { if (zoomVorher) welt.zoom = zoomVorher; zoomVorher = 0; return; } if (!document.body.classList.contains('kampf')) { gleich = true; return; } zoomVorher ||= welt.zoom; // erst messen, wenn die flache Leiste steht
  const d = devicePixelRatio || 1, q = kampffeld(s), r = c.getBoundingClientRect(), t = document.querySelector('#unheil .tafel')?.getBoundingClientRect(), m = document.querySelector('#ziel .ruf')?.getBoundingClientRect(), oben = Math.max(0, (t?.bottom ?? r.top) - r.top) * d, unten = m?.height ? (r.bottom - m.top) * d : 0, w = r.width * d, h = r.height * d;
  welt.zoom = Math.max(1, Math.min(welt.zoom, Math.floor(Math.min(w / (q.r - q.l), (h - oben - unten) / (q.u - q.o))))); const z = welt.zoom, klemme = (v: number, a: number, b: number): number => (a > b ? (a + b) / 2 : Math.max(a, Math.min(b, v)));
  welt.x = klemme(welt.x, q.r - w / 2 / z, q.l + w / 2 / z); welt.y = klemme(welt.y, q.u - (h / 2 - unten) / z, q.o + (h / 2 - oben) / z);
}
function nachholen(weg: number): void { const r = holeBericht(s, weg), sieg = r.erobert >= 0 ? (): void => { waehleProvinz(-1); Ui.erobert(s, r.erobert); } : undefined; if (r.sek > 300) Ui.zurueck(s, r, sieg); else if (sieg) sieg(); else if (r.fahrten) Ui.melde(`Schiffe sind zurück: +${kurz(r.perlen)} Perlen`); male(); }
let steht = false;
function bild(jetzt: number): void {
  requestAnimationFrame(bild); richteSucher(jetzt); if (seite) { fahre(jetzt); welt.schwebe(); } if (!dran(jetzt, halten || schlagen || !!zieh || finger.aktiv || tasten.size > 0 || gleitet > 0 || !!fahrt || !!s.z.kampf?.tobt)) { luecke = jetzt; if (!seite && !baumOffen()) vormale(s, welt.zeit(), welt.bisWechsel(), jetzt); return; } let dt = (jetzt - vorher) / 1000; vorher = jetzt; wachUhr -= dt; if (wachUhr <= 0) { wachUhr = 1; wacht(); } if (dt > 30) { if (!seite) nachholen(dt); dt = 0; }
  const ruht = s.z.rast || Ui.offenerDialog() && !s.z.haeuser.length && s.z.zeit < 1; if (!ruht) { rest += Math.min(dt, 30); while (rest >= 0.1) { s.schritt(0.1); rest -= 0.1; sek += 0.1; if (sek >= 1) { sek -= 1; s.sekunde(); } } }
  if (schlagen && s.z.kampf?.tobt && (schlagZeit -= dt) <= 0) schlage(0, 0);
  if (s.z.kampf?.aus && !seite && !Ui.offenerDialog()) Ui.verloren(s, () => { Ui.dialog(null); const fremd = !!s.z.insel; if (nein(s.nochmal())) return; if (!fremd) neuesSpiel(s); l.reiter = 'bauen'; male(); sichere(); });
  if (s.z.rast && !seite && !Ui.offenerDialog()) { oeffneBaum('erbe'); waehle(null); geraeusch('neu'); }
  const v = (dt * 420) / welt.zoom * (devicePixelRatio || 1) * 1.6, t = (a: string, b: string): number => (tasten.has(a) || tasten.has(b) ? 1 : 0); welt.x += (t('KeyD', 'ArrowRight') - t('KeyA', 'ArrowLeft')) * v; welt.y += (t('KeyS', 'ArrowDown') - t('KeyW', 'ArrowUp')) * v;
  if (halten) { ernte -= dt; if (ernte <= 0) { ernte = griff(); const f = feld(welt.maus.x, welt.maus.y); if (f.ernte) sammle(f.x, f.y); } }
  if (l.wahl && !s.z.haeuser.includes(l.wahl)) waehle(null); if (!seite) rueckNach(Math.min(dt, 0.1));
  if (seite && !steht) { steht = true; Ui.titel(seite, staende(), platz); return; } // erst das Menü, einen Augenblick später das Dorf dahinter
  if (seite) { zeigeBauleiste(); fahre(jetzt); welt.zeichne(Math.min(dt, 0.1)); uiUhr -= dt; if (uiUhr <= 0 || gleich) { gleich = false; uiUhr = 0.25; Ui.titel(seite, staende(), platz); horche(0.25); } return; }
  if (baumOffen()) { maleBaum(s, jetzt / 1000, Math.min(dt, 0.1), opt.ruhig); uiUhr -= dt; if (uiUhr <= 0 || gleich) { gleich = false; uiUhr = 0.25; Ui.male(s, l); Ui.maleBaumtafel(s); horche(0.25); } sicherUhr += dt; if (sicherUhr > 10) { sicherUhr = 0; sichere(); } return; }
  schwungZeit(schwung, dt); zeigeSchwung(); feiere(Math.min(dt, 0.1)); kampfblick(); Ui.zaehle(s, dt); welt.sperren = Ui.sperren; fahreHin(Math.min(dt, 0.1)); folgeUnheil(Math.min(dt, 0.1)); welt.zeichne(Math.min(dt, 0.1)); spieleSzene(s, l.reiter, l.nacht, jetzt); uiUhr -= dt; if (uiUhr <= 0 || gleich) { gleich = false; uiUhr = 0.25; Ui.male(s, l); hilf(); landknopf(); horche(0.25); } zeigeBauleiste();
  if (s.winter() !== winter) { winter = s.winter(); geraeusch(winter ? 'frost' : 'tau'); if (winter) Ui.melde(s.mild() ? 'Der erste Schnee! Dieser Winter ist noch mild' : 'Der Winter ist da: Höfe und Fischer ruhen'); else if (!nurNotiz(s, 'tau')) Ui.melde('Es taut: Der Frühling kommt'); }
  sicherUhr += dt; if (sicherUhr > 10) { sicherUhr = 0; sichere(); }
  if (jetzt - luecke > 1000 && !eben(jetzt) && !zieh && !halten) vormale(s, welt.zeit(), welt.bisWechsel(), jetzt); // auf langsamen Geräten bleibt kein Bild aus, dann eben hier
}
// Ein Finger gilt dem Browser erst beim Loslassen als Berührung: Nur dann darf der Ton auf dem iPad beginnen oder zurückkommen
for (const a of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(a, wecke, { capture: true, passive: true });
addEventListener('pagehide', () => { sichere(); if (!seite && !gesperrt && !pruefen) wache.geh(platz); }); document.addEventListener('visibilitychange', () => { if (document.hidden) sichere(); lautlos(); }); addEventListener('blur', lautlos); addEventListener('focus', lautlos); for (const a of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(a, frische);
// Auch ein geladenes Spiel klingt nach dem ersten Klick oder Tastendruck
addEventListener('pointerdown', wecke); addEventListener('keydown', wecke); richteEin(wecke);
rahme();
if (pruefen) Object.assign(window as unknown as Record<string, unknown>, { spiel: s, welt, lage: l, malen: male, zeige: () => Ui.male(s, l), sprachen: { stelle: sprich, tafel: setzeTafel, fehlt } });
tapeziere(); baueTafeln(); void document.fonts.load('20px Pixel'); requestAnimationFrame(bild);
