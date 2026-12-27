// Der Zufallsspieler: löst jede öffentliche Handlung in beliebiger Reihenfolge aus und prüft nach jedem Zug, ob der Stand noch heil ist.
// Länger suchen: SAATEN=200 ZUEGE=1500 AB=1000 node --test tests/zufallsspieler.test.ts
import assert from 'node:assert/strict'; import test from 'node:test';
import { imBaum } from '../src/pixel/baumtafel.ts'; import { BEISTAND, ziehEin } from '../src/pixel/bekannte.ts';
import { AUFGABEN, ERBE, FORSCHUNG, TYPEN, WAREN } from '../src/pixel/daten.ts';
import { neuerFeldzug } from '../src/pixel/festland.ts'; import { griffBei, packHaus, packRaeuber } from '../src/pixel/gegenmittel.ts'; import { bestWehr, uebung } from '../src/pixel/spuren.ts';
import { buchOffen, halte, offenes } from '../src/pixel/reisebuch.ts';
import { schenkeDorf } from '../src/pixel/zierde.ts'; import { waehleGeschenk } from '../src/pixel/fest.ts';
import { GEFAEHRTEN, erhoere, weiseZu } from '../src/pixel/gefaehrten.ts'; import { GEGNER } from '../src/pixel/gegner.ts';
import { AUSBAU, REISEN } from '../src/pixel/hafen.ts'; import { GRUPPEN, ladeEin, verabschiede } from '../src/pixel/herberge.ts';
import { KAERTCHEN, fahreLos } from '../src/pixel/kartentisch.ts';
import { PRUEFUNGEN, kehreZurueck, naechsterRang, trittAn } from '../src/pixel/pruefungen.ts';
import { INSELN, KONTOR } from '../src/pixel/reich.ts'; import { Spiel, lade, neuerStand } from '../src/pixel/regeln.ts';
import { aufRuine, ruinenort, setzeInstand, waehleWirkung } from '../src/pixel/ruine.ts';
import { trageEin } from '../src/pixel/tierbuch.ts'; import { nimmAb, stelleAuf } from '../src/pixel/trophaeen.ts';
import { UNHEIL } from '../src/pixel/unheil.ts'; import { rufeGabe } from '../src/pixel/volksgabe.ts';

const SAATEN = +(process.env.SAATEN ?? 5), ZUEGE = +(process.env.ZUEGE ?? 180), KAPUTT = +(process.env.KAPUTT ?? 2), AB = +(process.env.AB ?? 1);
/** Kein NaN, kein Infinity, nirgends im ganzen Stand */
function zahlen(v: unknown, weg: string): void { if (typeof v === 'number') assert.ok(Number.isFinite(v), `${weg} = ${v}`); else if (v && typeof v === 'object') for (const k in v) zahlen((v as Record<string, unknown>)[k], weg + '.' + k); }
function heil(s: Spiel, echt = true): void {
  const z = s.z; zahlen(z, 'z'); for (const w of WAREN) assert.ok(z.w[w] >= 0, `${w} ${z.w[w]}`);
  assert.ok(z.steine >= 0 && z.siegel >= 0 && z.hafen.perlen >= 0 && (!echt || z.steine <= z.steineJe * 1.000001), `Steine ${z.steine} von ${z.steineJe}, Siegel ${z.siegel}, Perlen ${z.hafen.perlen}`);
  const feld = new Set<number>(), nr = new Set<number>(); for (const h of z.haeuser) {
    assert.ok(!nr.has(h.id) && h.id <= z.nr, `Hausnummer ${h.id} doppelt`); nr.add(h.id); assert.ok(Number.isInteger(h.st) && h.st >= 1, `Stufe ${h.st}`);
    for (let d = 0; d < 4; d++) { const x = h.x + (d & 1), y = h.y + (d >> 1); assert.ok(!feld.has(y * 90 + x), 'zwei Häuser auf einem Feld'); feld.add(y * 90 + x); assert.ok(!echt || s.mein(x, y), 'Haus auf fremdem Land'); assert.ok(!aufRuine(z, x, y), 'Haus auf der Ruine'); assert.equal(s.hausAuf(x, y), h); }
  }
  assert.equal(new Set(z.land).size, z.land.length, 'Land doppelt'); for (const l of [z.reich, z.sterne, z.wesen, z.erfolge, z.forsch, z.ruinen, z.gaeste, z.geschafft, z.hafen.funde, z.tisch.karten, z.schatz.auf]) assert.equal(new Set<string>(l).size, l.length, 'doppelt: ' + l.join());
  assert.ok(!echt || s.arbeiter() <= s.leute(), `${s.arbeiter()} arbeiten, ${s.leute()} sind da`); assert.ok(!z.quartier.wer || s.zahl('herberge') === 1, 'Gäste ohne Herberge'); if (z.pruef) heil(new Spiel(z.pruef.heim), echt);
}
const teile = (z: unknown): Record<string, unknown> => JSON.parse(JSON.stringify(z)) as Record<string, unknown>;
/** Laden ergibt denselben Stand und dieselbe Leistung */
function rundreise(s: Spiel): Spiel {
  const t = lade(s.speichere()); assert.ok(t, 'lässt sich nicht laden'); const gleich = s.satt && s.warm() === t.warm(); // geheizt und gegessen wird erst mit dem nächsten Schritt
  const a = teile(s.z), b = teile(t.z); delete a.gesehen; (a.schatz as Spiel['z']['schatz']).paare.sort(); (b.schatz as Spiel['z']['schatz']).paare.sort(); for (const f of (a.freunde as Spiel['z']['freunde']).da) if (/\d/.test(f.ort) && !s.z.haeuser.some((h) => String(h.id) === f.ort)) { f.ort = ''; f.selbst = false; } /* sein Haus ist gerade abgerissen, in der nächsten Sekunde sucht er sich selbst ein neues */ for (const k in a) assert.deepEqual(b[k], a[k], `nach dem Laden anders: ${k}`); assert.ok(Math.abs(t.global() - s.global()) <= 1e-9 * s.global() || !gleich, `Tempo ${s.global()} wird ${t.global()}`);
  for (const w of WAREN) if (gleich) assert.ok(Math.abs(t.brutto(w) - s.brutto(w)) <= 1e-9 * s.brutto(w), `${w}: ${s.brutto(w)} wird ${t.brutto(w)}`); for (const q of TYPEN) assert.deepEqual(t.preis(q), s.preis(q)); assert.equal(t.leute(), s.leute()); assert.deepEqual(t.karte.natur, s.karte.natur, 'nach dem Laden wächst anderes'); return t;
}
/** Anfänge aus allen Teilen der Reise */
function anfang(saat: number, wurf: () => number): Spiel {
  const z = neuerStand(saat), art = saat % 5; if (art > 0) { z.lauf = 2; z.wegfrei = true; z.siege = 1; z.wesen = GEGNER.filter((g) => !g.ort).map((g) => g.id); z.steine = z.steineJe = 500; z.lehre = false; }
  if (art > 1) { z.reich = INSELN.slice(0, 4).map((q) => q.id); z.siegel = z.siegelJe = 200; z.hafen.perlen = z.hafen.perlenJe = 300; z.zaehl.fahrt = 30; z.zaehl.unheil = 3; for (const e of ERBE) if (wurf() < 0.4) z.erbe[e.id] = 1 + Math.floor(wurf() * Math.min(3, e.max)); }
  if (art > 2) { z.reich = INSELN.map((q) => q.id); z.krone = 1; z.steine = z.steineJe = 1e6; for (const p of PRUEFUNGEN) z.pruefungen[p.id] = Math.floor(wurf() * 4); z.wesen = GEGNER.filter((g) => g.ort !== 'fest').map((g) => g.id); }
  if (art > 3) { z.weltreich = 1; z.reich.push('fest'); if (saat % 2) { z.insel = 'fest'; z.feld = neuerFeldzug(); } z.tisch.karten = [...new Set([...z.tisch.karten, ...KAERTCHEN.map((k) => k.id)])]; }
  if (saat % 3 === 0) z.freunde.da = GEFAEHRTEN.slice(0, 5).map((g, i) => ({ id: g.id, kap: i % 4, ort: '', selbst: false, bitte: null, ab: 0 })); return new Spiel(z);
}
/** Was wäre alles möglich? Jeder Zug darf abgelehnt werden, aber nichts kaputt machen */
function zuege(wurf: () => number, eins: <T>(l: readonly T[]) => T): Record<string, (s: Spiel) => unknown> {
  const haus = (s: Spiel): Spiel['z']['haeuser'][number] | undefined => eins(s.z.haeuser), irgend = (n: number): number => Math.floor(wurf() * n);
  const baue = (s: Spiel, t = eins(wurf() < 0.9 ? TYPEN.filter((q) => s.offen(q)) : TYPEN)): unknown => { const o = wurf() < 0.8 ? s.besterPlatz(t) : { x: 30 + irgend(30), y: 30 + irgend(30) }; return o && s.baue(t, o.x, o.y); };
  return {
    baue, bauNochmal: baue, bauWieder: baue, bauHaus: (s) => baue(s, 'haus'), herberge: (s) => baue(s, 'herberge'), dorf5: (s) => { for (let i = 0; i < 5; i++) { baue(s, 'haus'); baue(s); } }, reiss: (s) => { const h = haus(s); return h && s.reisseAb(h); }, stufe: (s) => { const h = haus(s); return h && s.werteAuf(h, 1 + irgend(12)); },
    land: (s) => { const l = Array.from({ length: 81 }, (_, p) => p).filter((p) => s.kaufbar(p)); return l.length && s.kaufeLand(eins(l)); }, forsch: (s) => s.erforsche(eins(FORSCHUNG).id), mal: (s) => s.baueMal(), burg: (s) => s.baueBurg(), feuer: (s) => s.schuereFeuer(),
    reich: (s) => { for (const w of WAREN) s.z.w[w] += 10 ** (3 + irgend(9)); s.z.ruhm += 1e9; }, reicher: (s) => { for (const w of WAREN) s.z.w[w] += 1e5 * 10 ** irgend(12); }, arm: (s) => { s.z.w[eins(WAREN)] = 0; }, auftrag: (s) => (wurf() < 0.7 ? s.erfuelle(irgend(5)) : s.lehneAb(irgend(5))), kontor: (s) => s.kaufeKontor(eins(KONTOR).id), fall: (s) => s.waehle(wurf() < 0.5),
    schutz: (s) => s.kaufeSchutz(eins(UNHEIL).id), fordere: (s) => s.fordere(eins(UNHEIL).id), helfe: (s) => { for (let i = 0; i < 20; i++) s.helfe(3); }, flicke: (s) => s.flicke(), stell: (s) => s.stelleDich(), schlage: (s) => { for (let i = 0; i < 30; i++) s.schlage(); for (const d of [...(s.z.kampf?.dinge ?? [])]) s.triff(d); }, nochmal: (s) => s.nochmal(),
    fahrt: (s) => s.schicke(irgend(REISEN.length)), ausbau: (s) => s.kaufeAusbau(eins(AUSBAU).id), segen: (s) => s.rufeSegen(), gabe: (s) => rufeGabe(s), hirsch: (s) => s.fangeHirsch(), tier: (s) => trageEin(s), gast: (s) => (wurf() < 0.5 ? s.beschenke() : s.finde()), sammle: (s) => { for (let i = 0; i < 60; i++) s.sammle(35 + irgend(20), 35 + irgend(20), 1 + irgend(3)); },
    fest: (s) => s.z.fest.wahl.length && waehleGeschenk(s, eins(s.z.fest.wahl)), dorf: (s) => schenkeDorf(s), freund: (s) => erhoere(s, eins(GEFAEHRTEN).id), platz: (s) => weiseZu(s, eins(GEFAEHRTEN).id, eins(['burg', 'schiff', String(haus(s)?.id ?? 7)])), ruine: (s) => setzeInstand(s), wirkung: (s) => waehleWirkung(s, eins(ruinenort(s.z.insel).wahl)),
    einladen: (s) => ladeEin(s, eins(GRUPPEN).id), abschied: (s) => verabschiede(s), trophaee: (s) => (wurf() < 0.7 ? stelleAuf(s, eins(GEGNER).id) : nimmAb(s, eins(GEGNER).id)), erbe: (s) => s.kaufeErbe(eins(ERBE).id), aufbruch: (s) => s.brichAuf(),
    neu: (s) => wurf() < 0.3 && s.neuanfang(irgend(4), irgend(1e6), wurf() < 0.3 ? eins(AUFGABEN).id : ''), insel: (s) => wurf() < 0.4 && s.neuanfang(irgend(4), irgend(1e6), '', eins([...INSELN.map((q) => q.id), 'fest'])), pruef: (s) => wurf() < 0.4 && trittAn(s, eins(PRUEFUNGEN).id, irgend(4)), weiter: (s) => naechsterRang(s),
    tisch: (s) => wurf() < 0.5 && fahreLos(s, [0, 1, 2, 3].map((p) => eins(KAERTCHEN.filter((k) => k.platz === p)).id)), heim: (s) => { if (!s.z.pruef || wurf() < 0.6) return; const vor = { ...s.z.pruef.heim.w }, n = s.z.pruef.heim.haeuser.length; assert.equal(kehreZurueck(s), null); assert.equal(s.z.pruef, null); assert.equal(s.z.haeuser.length, n); for (const w of WAREN) assert.ok(s.z.w[w] >= vor[w]); },
    unheil: (s) => { if (!s.z.kampf) s.z.unheilAb = 0; for (let i = 0; i < 3; i++) s.sekunde(); }, griff: (s) => { for (let i = 0; i < 12 && s.z.unheil; i++) { const id = eins(s.z.unheil.ziele), h = s.z.haeuser.find((q) => q.id === id), a = wurf(); if (a < 0.4) packHaus(s, id); else if (a < 0.6) packRaeuber(s, irgend(5)); else if (h) griffBei(s, (h.x + 1) * 16, (h.y + 1) * 16, 14)?.tu(); s.schritt(1); } },
    rabea: (s) => { if (!s.z.feld || s.z.kampf || s.z.pruef) return; const wer = eins(['rabea2', 'rabea3']), nr = GEGNER.findIndex((g) => g.id === wer); s.z.kampf = { nr, tobt: false, leben: 1, weg: 0, burg: 1, aus: false, dinge: [], naechst: 6, a: 0 }; return s.stelleDich(); }, fechte: (s) => { for (let i = 0; i < 40; i++) { s.schlage(); s.schritt(0.5); } }, verliere: (s) => { if (!s.z.kampf?.tobt) return; s.z.kampf.burg = 0; s.schritt(0.1); uebung(s); const n = s.nochmal(); bestWehr(s); return n; }, buch: (s) => { zahlen(halte(s.z), 'buch'); if (buchOffen(s)) zahlen(offenes(s), 'offen'); },
    halle: (s) => ziehEin(s, irgend(9), eins(Object.keys(BEISTAND))), belagere: (s) => s.belagere(irgend(9)), stuerme: (s) => { for (let i = 0; i < 40; i++) s.stuerme(3); }, koenig: (s) => s.ruesteKoenig(), wehre: (s) => { for (let i = 0; i < 25; i++) s.wehreAb(); }, fort: (s) => s.holeNach([40, 4000, 9e4][irgend(3)]!),
    warte: (s) => { const n = [5, 60, 240][irgend(3)]!; for (let i = 0; i < n; i++) { s.schritt(1); s.sekunde(); } }, warteAuch: (s) => { for (let i = 0; i < 40; i++) { s.schritt(0.5); s.sekunde(); } },
  };
}
/** Zufall aus einer Saat, damit sich jeder Fund wiederholen lässt */
const wuerfel = (saat: number): (() => number) => { let r = saat * 7919 + 13; return () => { r = (r + 0x6d2b79f5) | 0; let t = Math.imul(r ^ (r >>> 15), 1 | r); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const waehler = (wurf: () => number) => <T>(l: readonly T[]): T => l[Math.floor(wurf() * l.length)]!;
/** Spielt mit festem Zufall und sammelt je Fehlerart den ersten Fund */
function sammle(lauf: (fund: (wo: string, e: unknown) => void) => void): string {
  const echt = Math.random, funde = new Map<string, string>(); try { lauf((wo, e) => { const m = String((e as Error).message).slice(0, 900), k = m.replace(/[\d.]+/g, '#').slice(0, 90); if (!funde.has(k)) funde.set(k, `${wo}: ${m}\n${String((e as Error).stack).split('\n').filter((l) => l.includes('/src/')).slice(0, 4).join('\n')}`); }); } finally { Math.random = echt; } return [...funde.values()].join('\n\n');
}
const wo = (s: Spiel): string => `Insel ${s.z.insel || '-'}${s.z.pruef ? ' in ' + (s.z.pruef.tisch?.join('+') ?? s.z.pruef.id) : ''}`;
test(`Zufallsspieler: ${SAATEN} Partien zu ${ZUEGE} Zügen bleiben heil`, () => {
  const gelang = new Map<string, number>(); assert.equal(sammle((fund) => { for (let saat = AB; saat < AB + SAATEN; saat++) {
    const wurf = (Math.random = wuerfel(saat)), eins = waehler(wurf), alle = zuege(wurf, eins), namen = Object.keys(alle); let s = anfang(saat, wurf), letzte: string[] = [];
    for (let i = 0; i < ZUEGE; i++) { const n = eins(namen); letzte = [...letzte.slice(-7), n]; try { if (alle[n]!(s) === null) gelang.set(n, (gelang.get(n) ?? 0) + 1); heil(s); if (i % 5 === 0) s = rundreise(s); } catch (e) { fund(`Saat ${saat}, Zug ${i} (${letzte.join(' ')}), ${wo(s)}`, e); break; } }
  } }), ''); if (process.env.ZEIG) console.log(Object.fromEntries(gelang));
});
test('Bauen und Abreißen in beliebiger Reihenfolge, mit wechselnden Gästen und Festkarten: Nie kommt mehr heraus, als hineinging', () => {
  assert.equal(sammle((fund) => { for (let saat = AB; saat < AB + 40; saat++) {
    const wurf = (Math.random = wuerfel(saat)), eins = waehler(wurf), z = neuerStand(saat); z.insel = 'ring'; z.reich = INSELN.map((q) => q.id).filter((id) => id !== 'ring' && id !== 'herz'); z.lauf = 5; z.siege = 3; z.zeit = 500; z.erbe.preis = saat % 6; z.erbe.leute = 10; const s = new Spiel(z), arten = ['haus', 'markt', 'holzfaeller', 'steinbruch'] as const; for (const w of WAREN) z.w[w] = 1e9;
    for (const q of ['haus', 'markt', 'herberge'] as const) { const o = s.besterPlatz(q)!; z.haeuser.push({ id: ++z.nr, typ: q, x: o.x, y: o.y, st: 5 }); s.ordne(); } const alt = new Set(z.haeuser), vor = { ...z.w }, um = Object.fromEntries(WAREN.map((w) => [w, 0]));
    for (let i = 0; i < 160; i++) { const v = { ...z.w }, a = wurf(), neu = z.haeuser.filter((h) => !alt.has(h)); if (i > 120 || a < 0.35) { if (neu.length) s.reisseAb(eins(neu)); } else if (a < 0.75) { const q = eins(arten), o = s.besterPlatz(q); if (o) s.baue(q, o.x, o.y); } else if (a < 0.95) { z.zeit += 300; verabschiede(s); ladeEin(s, eins(['moor', 'nord', 'wald'])); z.zeit += 60; } else if (!z.fest.hat.richtfest) z.fest.hat.richtfest = 1; else z.forsch = ['bautrupp']; for (const w of WAREN) um[w]! += Math.abs(z.w[w] - v[w]); }
    try { for (const w of WAREN) assert.ok(z.w[w] <= vor[w] + 5 + um[w]! * 0.005, `${w}: ${z.w[w] - vor[w]} mehr, ${um[w]} bewegt`); } catch (e) { fund(`Saat ${saat}`, e); }
  } }), '');
});
// ---------- Angeschlagene Stände ----------
/** Alle Stellen eines Stands, jede als Weg aus Schlüsseln */
function stellen(v: unknown, weg: string[] = [], l: string[][] = []): string[][] { if (weg.length) l.push(weg); if (v && typeof v === 'object') for (const k of Object.keys(v).slice(0, Array.isArray(v) ? 3 : 99)) stellen((v as Record<string, unknown>)[k], [...weg, k], l); return l; }
test('Eine kaputte Stelle irgendwo im Stand: Er lädt und läuft, oder er wird abgelehnt', () => {
  const FALSCH = [undefined, null, -5, 1.5, 1e6, 'x', true, {}, [], [null], [{}]]; assert.equal(sammle((fund) => { for (let saat = AB; saat < AB + KAPUTT; saat++) {
    const wurf = (Math.random = wuerfel(saat)), eins = waehler(wurf), alle = zuege(wurf, eins), namen = Object.keys(alle), s = anfang(saat, wurf); for (let i = 0; i < 90; i++) { if (i === 60) { s.z.w.holz = 1e12; } alle[eins(namen)]!(s); } if (wurf() < 0.4) { if (!s.z.pruef) { s.z.kampf = { nr: Math.floor(wurf() * GEGNER.length), tobt: true, leben: 50, weg: 0.5, burg: 50, aus: false, dinge: [], naechst: 0, a: 0 }; s.schritt(0.1); } } else if (!s.z.unheil && s.z.haeuser.length) s.z.unheil = { id: 'brand', stufe: 1, ab: s.z.zeit + 1, bis: s.z.zeit + 4, kraft: 1, hilf: 0, ziele: [s.z.haeuser[0]!.id] };
    if (s.z.kampf && wurf() < 0.5) Object.assign(s.z.kampf, { nr: GEGNER.findIndex((g) => g.id === 'rabea2'), list: 'schild', schild: { ab: s.z.zeit, bis: s.z.zeit + 600 }, prall: 1, hand: 2, bogen: 3 }); if (s.z.unheil) s.z.unheil.runden ??= { nr: 1, seit: s.z.zeit, frei: 0, gut: [0] };
    const text = s.speichere(), wege = stellen(JSON.parse(text)); for (let i = 0; i < 60; i++) { const z = JSON.parse(text) as Record<string, unknown>, weg = eins(wege), v = eins(FALSCH); let o = z; for (const k of weg.slice(0, -1)) o = o[k] as Record<string, unknown>; o[weg.at(-1)!] = v;
      try { let t = lade(JSON.stringify(z)); if (!t) continue; for (let k = 0; k < 8; k++) { t.schritt(1); t.sekunde(); } for (const q of ['baue', 'reiss', 'auftrag', 'fall', 'fahrt', 'segen', 'stufe', 'land', 'ruine', 'forsch', 'schlage']) alle[q]!(t); t.holeNach(400); t.ertrag(); for (const q of TYPEN) zahlen(t.preis(q), 'preis.' + q); for (const p of [30, 31, 39, 41, 49]) zahlen(t.landPreis(p), 'land'); heil(t, false); if (t.z.pruef) kehreZurueck(t); t = rundreise(t); } catch (e) { fund(`Saat ${saat}, ${weg.join('.')} = ${JSON.stringify(v)}`, e); } }
  } }), '');
});
test('Ein Zweig des anderen Baums bekommt keine Karte, auch wenn er beim Wechsel noch unter dem Zeiger liegt', () => { assert.ok(imBaum('wissen', 'axt') && imBaum('erbe', 'leute')); assert.ok(!imBaum('wissen', 'leute') && !imBaum('erbe', 'axt') && !imBaum('erbe', '')); });
