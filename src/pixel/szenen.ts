// Das Leben in den Menüs: über jeder Tafel eine kleine Bühne, auf der jemand wohnt, arbeitet und etwas zu sagen hat
import { sinnzeichen, zeichenFuer } from './sinnzeichen.ts';
import { sage, sprache } from './sprache.ts';
import { DEF, STAEMME, nacht } from './daten.ts';
import type { Typ, Ware } from './daten.ts';
import { INSELN } from './reich.ts';
import { ERFOLGE } from './erfolge.ts';
import { PAARE, schatzZahl } from './trophaeen.ts';
import { zufall } from './karte.ts';
import { Maler, eiche, grenzbild, hausbild, kleinzeichen, leinwand, leutebild, schein, schiffbild, tanne, ton, url, zeichen } from './bilder.ts';
import { inselbild } from './fernbilder.ts';
import { gastVon } from './gast.ts';
import { drachenbild } from './unheilbild.ts';
import type { Reiter } from './reiter.ts';
import type { Spiel } from './regeln.ts';

// ---------- Gesichter ----------
interface Kopf { haut: string; haar: string; kleid: string; hut: '' | 'tuch' | 'kappe' | 'krempe' | 'helm' | 'kapuze' | 'schiffer' | 'feder' | 'haube'; hutfarbe: string; bart?: boolean; lang?: boolean; brille?: boolean }
const gemerkt = new Map<string, HTMLCanvasElement>();
export function gesicht(k: Kopf, zu = false, offen = false): HTMLCanvasElement {
  const id = JSON.stringify(k) + zu + offen, da = gemerkt.get(id); if (da) return da;
  const m = new Maler(30, 34), drei = (f: string): string[] => [ton(f, 1.25), f, ton(f, 0.72)], haut = [ton(k.haut, 1.2), k.haut, ton(k.haut, 0.86)], haar = drei(k.haar), hut = drei(k.hutfarbe), dunkel = '#33222a';
  if (k.lang) m.ball(9, 18, 4, 9, haar, 0.4, 1).ball(21, 18, 4, 9, haar, 0.4, 2);
  if (k.hut === 'kapuze') m.ball(15, 16, 11, 13, hut, 0.2, 3);
  m.ball(15, 35, 13, 9, drei(k.kleid)).r(12, 22, 6, 6, haut[2]!).r(11, 26, 8, 2, ton(k.kleid, 1.4));
  m.ball(15, 15, 7.5, 8.5, haut).r(7, 15, 1, 3, haut[1]!).r(22, 15, 1, 3, haut[2]!);
  if (k.hut !== 'kapuze') m.r(8, 8, 14, 3, k.haar).r(7, 9, 2, 6, k.haar).r(21, 9, 2, 6, haar[2]!); if (!k.hut) m.ball(15, 8, 8, 4, haar, 0.3, 4);
  if (k.bart) m.ball(15, 22, 6.5, 5, haar, 0.5, 5).r(11, 18, 8, 1, k.haar);
  if (zu) m.r(11, 15, 2, 1, haut[2]!).r(17, 15, 2, 1, haut[2]!); else m.r(11, 14, 2, 2, dunkel).r(17, 14, 2, 2, dunkel).p(11, 14, '#ffffff').p(17, 14, '#ffffff');
  m.r(11, 12, 2, 1, haar[2]!).r(17, 12, 2, 1, haar[2]!).r(15, 16, 1, 2, haut[2]!).p(10, 18, ton(k.haut, 0.88)).p(19, 18, ton(k.haut, 0.88)); if (offen) m.r(13, 20, 4, 2, '#7a2a2e').r(13, 20, 4, 1, '#fff2e0'); else m.r(13, 20, 4, 1, '#9a4a40');
  if (k.brille) m.r(10, 13, 4, 1, '#e8c860').r(10, 16, 4, 1, '#e8c860').r(16, 13, 4, 1, '#e8c860').r(16, 16, 4, 1, '#e8c860').r(14, 14, 2, 1, '#e8c860');
  if (k.hut === 'tuch') m.ball(15, 8, 8, 5, hut).r(7, 9, 16, 2, k.hutfarbe).r(22, 10, 3, 4, hut[2]!).p(11, 7, '#ffffff').p(16, 6, '#ffffff').p(19, 8, '#ffffff');
  if (k.hut === 'kappe') m.ball(15, 8, 8, 5, hut).r(7, 10, 16, 1, hut[2]!);
  if (k.hut === 'krempe') m.r(3, 9, 24, 2, k.hutfarbe).r(3, 10, 24, 1, hut[2]!).r(9, 3, 12, 6, k.hutfarbe).r(9, 3, 4, 6, hut[0]!).r(9, 7, 12, 2, '#5f2a26');
  if (k.hut === 'helm') m.ball(15, 8, 8.5, 6, ['#f2f6fa', '#a8b4c0', '#6c7886']).r(6, 9, 18, 2, '#7c8894').r(14, 10, 2, 4, '#7c8894');
  if (k.hut === 'schiffer') m.r(7, 4, 16, 5, '#fff6e4').r(7, 8, 16, 1, '#d8c8a8').r(6, 9, 18, 2, k.hutfarbe).r(14, 5, 2, 3, '#f0bc3c');
  if (k.hut === 'feder') m.ball(14, 8, 9, 4, hut).r(6, 9, 17, 2, hut[2]!).r(21, 1, 2, 8, '#fff6e4').r(23, 0, 2, 6, '#e85a4a');
  if (k.hut === 'haube') m.ball(15, 8, 8.5, 5, ['#ffffff', '#f2e8d8', '#c8b8a0']).r(6, 9, 2, 8, '#f2e8d8').r(22, 9, 2, 8, '#c8b8a0');
  const c = m.rand().c; gemerkt.set(id, c); return c;
}
/** Jeder Name bekommt immer dasselbe Gesicht */
export function kunde(name: string): HTMLCanvasElement {
  let n = 7; for (const c of name) n = (n * 31 + c.charCodeAt(0)) >>> 0; const w = <T>(l: readonly T[], i: number): T => l[(zufall(n, i, 3) * l.length) | 0]!;
  return gesicht({ haut: w(['#f4c79a', '#e0a878', '#b87a50', '#8a5638'], 1), haar: w(['#5a3420', '#c98a3c', '#2f2430', '#d8d0c8', '#a5442c'], 2), kleid: w(['#4a7ab8', '#b8483a', '#5f9e3a', '#8a5aa8', '#c98a3c', '#3a8a88'], 3), hut: w(['', 'tuch', 'kappe', 'krempe', 'feder', 'haube', 'kapuze'], 4), hutfarbe: w(['#b8483a', '#3a6a9a', '#6a8a3a', '#7a4c36', '#8a5aa8'], 5), bart: zufall(n, 6) < 0.3, lang: zufall(n, 7) < 0.45 });
}
const LEUTE: Record<Reiter, Kopf> = {
  bauen: { haut: '#f0b888', haar: '#a5442c', kleid: '#4a7ab8', hut: 'tuch', hutfarbe: '#d8483a', lang: true }, forschung: { haut: '#e8bc94', haar: '#e4ddd4', kleid: '#6a4a9a', hut: '', hutfarbe: '#6a4a9a', bart: true, brille: true },
  grenze: { haut: '#c08458', haar: '#3a2828', kleid: '#8a3a34', hut: 'helm', hutfarbe: '#a8b4c0', bart: true }, see: { haut: '#d89c6c', haar: '#e0b050', kleid: '#2f5a8a', hut: 'schiffer', hutfarbe: '#2a3a5a', lang: true },
  reich: { haut: '#8a5638', haar: '#2f2430', kleid: '#3a8a88', hut: 'feder', hutfarbe: '#7a3a5a' }, kontor: { haut: '#f4c79a', haar: '#c98a3c', kleid: '#5f7a3a', hut: 'haube', hutfarbe: '#ffffff', lang: true },
  schutz: { haut: '#d89c6c', haar: '#7a4a2a', kleid: '#4a5a7a', hut: 'helm', hutfarbe: '#c9962c', lang: true },
  schatz: { haut: '#d89a70', haar: '#e8e0d8', kleid: '#6a3f7a', hut: 'kappe', hutfarbe: '#ffd048', bart: true },
  erfolge: { haut: '#e0a878', haar: '#5a3420', kleid: '#c9962c', hut: 'kappe', hutfarbe: '#b8392f' }, menue: { haut: '#f0b888', haar: '#c98a3c', kleid: '#5f9e3a', hut: 'krempe', hutfarbe: '#4a6a3a', bart: true },
};

/** Marthe führt durch die Lehrzeit */
export const marthekopf = (): HTMLCanvasElement => gesicht({ haut: '#f4c79a', haar: '#a5563a', kleid: '#3a7a5a', hut: 'krempe', hutfarbe: '#c98a3c', lang: true, brille: true });
export const marthe = (): string => `<img class="marthe" src="${url(marthekopf())}" alt="Marthe">`;
export const gastkopf = (id: string): HTMLCanvasElement => { const [haut, haar, kleid, hut, hutfarbe, x] = gastVon(id)!.sieht; return gesicht({ haut, haar, kleid, hut, hutfarbe, bart: x.includes('b'), lang: x.includes('l'), brille: x.includes('c') }); };
export const gastbild = (id: string): string => `<img class="marthe" src="${url(gastkopf(id))}" alt="${gastVon(id)!.name}">`;
// ---------- Was sie sagen ----------
/** Zuerst das, was gerade zählt, danach ein wenig Geplauder */
export function sprueche(s: Spiel, r: Reiter): string[] {
  const z = s.z, l: string[] = [], w = s.winter();
  if (r === 'bauen') { if (s.leute() - s.arbeiter() < 2) l.push('Mir fehlen Leute. Bau ein Wohnhaus!'); if (w) l.push('Mit Handschuhen hämmert es sich schlecht.'); if (s.regen()) l.push('Regen? Das Dach ist doch dicht. Fast.'); if (z.haeuser.length > 5) l.push('Halte den Pfeil gedrückt, dann baue ich weiter.'); l.push('Lass zwischen den Häusern Platz für Wege.', 'Die Nägel hier sind gerade. Meistens.', 'Miss zweimal, säge einmal!'); if (z.haeuser.length > 1) l.push(`${z.haeuser.length} Häuser, und keins steht schief.`); }
  if (r === 'forschung') l.push('Psst! Ich denke gerade.', `${z.forsch.length} Ideen sind fertig, tausend fehlen.`, 'Wo habe ich nur meine Brille?', 'Bücher schimmeln nicht, wenn man sie liest.', 'Das steht alles schon irgendwo hier.');
  if (r === 'grenze') { if (s.ertrag() > 0) l.push('Du könntest neu anfangen. Ich trag die Kiste.'); if (z.feuer) l.push('Das Feuer sieht man bis zum Festland!'); l.push('Bis hierher ist alles deins.', 'Ich zähle die Steine jeden Abend. Zweimal.', 'Hinter dem Hügel wartet noch viel Welt.', 'Der Wind dreht. Ein gutes Zeichen!'); }
  if (r === 'see') { if (z.hafen.fahrten.length < s.schiffe()) l.push('Ein Schiff liegt faul am Kai!'); l.push('Die Möwe da klaut mir jedes Brot.', 'Perlen findet, wer weit genug fährt.', 'Riechst du das? Freiheit. Und Fisch.', 'Ablegen bei Ebbe? Nur einmal gemacht.'); }
  if (r === 'reich' && z.feld) l.push(s.koenigDa() ? 'Der ist ja aus Nebel. Mein Hut!' : z.feld.krieg ? 'Rammbock! Zugleich! Zugleich!' : z.mal >= s.malStufen() ? 'Alles unser! Und jetzt?' : z.feld.frei.length > 8 ? 'Jetzt ist der König dran!' : 'Welche Festung nehmen wir als Nächstes?', 'Das Festland schaukelt gar nicht. Seltsam.');
  if (r === 'reich') l.push(...(INSELN.every((q) => s.angeschlossen(q.id)) ? [] : [`${INSELN.filter((q) => s.angeschlossen(q.id)).length} von ${INSELN.length} Inseln. Weiter so!`]), 'Da vorn! Nein, doch nur eine Wolke.', 'Alle Karten lügen, meine am wenigsten.', 'Immer der Nase nach, dann links.');
  if (r === 'kontor') { if (z.auftraege.some((a) => s.reicht(a.will))) l.push('Da kannst du liefern. Los, los!'); l.push('Ein Siegel ist mehr wert als ein Wort.', 'Die Waage lügt nie. Ich auch nicht.', 'Anschreiben? Bei mir nicht!', 'Wer gut liefert, wird weiterempfohlen.'); }
  if (r === 'schutz') { if (z.unheil) l.push(s.haelt() ? 'Die Wehr steht. Komm nur her!' : 'Oh. Oh nein. Alle Mann in Deckung!'); if (s.schaeden()) l.push('Hast du mal einen Hammer?'); l.push('Ich sehe was, was du nicht siehst.', 'Ruhig heute. Zu ruhig.', 'Grenzsteine machen die beste Mauer.', s.besiegt('drache') ? 'Der Drache schreibt uns jetzt Karten.' : 'Drachen? Gibt es nicht. Hoffe ich.'); }
  if (r === 'schatz') { if (z.kampf?.tobt) l.push('Jetzt nicht wackeln! Da draußen ist Kampf.'); if (schatzZahl(s) > 0) l.push('Da ist noch ein Sockel frei.'); if (z.schatz.paare.length < PAARE.length) l.push('Manche Stücke mögen sich. Probier es aus!'); l.push('Bitte nur gucken. Na gut, du darfst.', 'Ich staube jeden Morgen alles ab.', 'Tauschen kostet nichts. Nur mich Nerven.'); }
  if (r === 'erfolge') l.push(`${z.erfolge.length} von ${ERFOLGE.length}! Ich putze gern noch mehr.`, 'Hört, hört! Also, gleich. Moment.', 'Im Regal ist noch Platz für dich.', 'Jeder Pokal macht alle etwas flinker.');
  if (r === 'menue') l.push('Setz dich ans Feuer, die Arbeit läuft weiter.', 'Dein Dorf wird von allein gesichert.', 'Ich kenne sieben Lieder. Eins davon gut.', 'Mit M wird es still. Schade eigentlich.');
  return l;
}

// ---------- Bühnen ----------
const B = 114, H = 42; type G = CanvasRenderingContext2D;
const r = (g: G, x: number, y: number, b: number, h: number, f: string): void => { g.fillStyle = f; g.fillRect(Math.round(x), Math.round(y), Math.round(b), Math.round(h)); };
const holz = (g: G, y: number, h: number, f: string): void => { for (let i = 0; i < h; i += 6) { r(g, 0, y + i, B, 6, i % 12 ? ton(f, 0.94) : f); r(g, 0, y + i, B, 1, ton(f, 0.78)); for (let k = 0; k < 7; k++) r(g, zufall(i, k, 4) * B, y + i + 2 + zufall(i, k, 5) * 3, 6, 1, ton(f, 0.86)); } };
const wolke = (g: G, x: number, y: number, f: string): void => { r(g, x + 3, y, 9, 2, f); r(g, x, y + 2, 18, 3, f); r(g, x + 8, y - 2, 6, 2, f); };
const wiese = (g: G, y: number, f: string): void => { r(g, 0, y, B, H - y, f); r(g, 0, y, B, 1, ton(f, 1.25)); for (let i = 0; i < 40; i++) r(g, zufall(i, 1, 6) * B, y + 2 + zufall(i, 2, 6) * (H - y), 1, 2, ton(f, i % 2 ? 1.18 : 0.84)); };
function himmel(g: G, s: Spiel, t: number, dunkel: number): void {
  const w = s.winter(), f = dunkel > 0.5 ? ['#1c2850', '#33406e', '#5a5a88'] : dunkel > 0.1 ? ['#6a5a90', '#d8806a', '#f6be7a'] : s.regen() ? ['#7a94a8', '#94aab8', '#aabcc4'] : w ? ['#9ec4e0', '#bcd8ea', '#dcecf4'] : ['#58b0e0', '#86cbea', '#bce6f0'];
  r(g, 0, 0, B, 12, f[0]!); r(g, 0, 12, B, 8, f[1]!); r(g, 0, 20, B, H, f[2]!);
  if (dunkel > 0.5) for (let i = 0; i < 22; i++) r(g, zufall(i, 3, 8) * B, zufall(i, 4, 8) * 22, 1, 1, Math.sin(t * 2 + i * 1.7) > -0.3 ? '#fff6da' : '#7a84b0'); else for (let i = 0; i < 3; i++) wolke(g, ((i * 47 + t * (1.6 + i * 0.7)) % (B + 24)) - 20, 4 + i * 6, s.regen() ? '#c4ced6' : '#ffffff');
}
const niederschlag = (g: G, s: Spiel, t: number): void => { if (s.winter()) for (let i = 0; i < 16; i++) r(g, (zufall(i, 5) * B + Math.sin(t + i) * 4 + B) % B, (zufall(i, 6) * H + t * 9) % H, 1, 1, '#ffffff'); else if (s.regen()) for (let i = 0; i < 18; i++) r(g, zufall(i, 5) * B, (zufall(i, 6) * H + t * 70) % H, 1, 4, '#cfe4f0'); };
const kerze = (g: G, x: number, y: number, t: number): void => { const l = schein(16, '#ffc860'); g.globalAlpha = 0.45 + Math.sin(t * 9 + x) * 0.08; g.drawImage(l, x - 15, y - 20); g.globalAlpha = 1; r(g, x, y - 4, 2, 5, '#f6ecd4'); const k = Math.floor(t * 7 + x) % 3; r(g, x, y - 7 - (k === 1 ? 1 : 0), 2, 3, '#ffb03c'); r(g, x + (k === 2 ? 1 : 0), y - 6, 1, 2, '#fff2a8'); };

const BUEHNE: Record<Reiter, (g: G, s: Spiel, t: number, farbe: string, d: number) => void> = {
  bauen(g, s, t, farbe, d) { // ein Haus wächst Reihe um Reihe, jemand hämmert
    himmel(g, s, t, d); wiese(g, 33, s.winter() ? '#e4eef6' : '#6ab04a'); g.drawImage(eiche(s.winter() ? 3 : 1, 1), 94, 8);
    const typen = s.z.haeuser.length ? s.z.haeuser : [{ typ: 'haus' as Typ }], q = typen[Math.floor(t / 9) % typen.length]!, b = hausbild(q.typ, farbe, s.winter()), h = 37, an = Math.min(1, (t % 9) / 6), n = Math.max(3, Math.round(h * an));
    r(g, 47, 36, 38, 2, '#1a203040'); { const e = n / 37, v = b.height * e; g.drawImage(b, 0, b.height - v, b.width, v, 54, 38 - n, 24, n); }
    if (an < 1) { for (const x of [47, 84]) r(g, x, 10, 1, 28, '#5f3626'); for (const y of [18, 28]) r(g, 46, y, 41, 1, '#a5703f'); }
    const schlag = Math.floor(t * 5) % 2; g.drawImage(leutebild(farbe, '#d8b04a', false, 0, true, false), 86, 22 + (an < 1 ? 0 : -schlag)); if (an < 1) { r(g, 82, schlag ? 31 : 26, 5, 1, '#7a4c2c'); r(g, 81, schlag ? 30 : 24, 2, 3, '#b8c0c8'); if (schlag) { r(g, 79, 29, 1, 1, '#fff2a8'); r(g, 78, 32, 1, 1, '#ffd048'); } }
    r(g, 98, 35, 12, 2, '#c98a4a'); r(g, 100, 33, 10, 2, '#e0a860'); niederschlag(g, s, t);
  },
  forschung(g, s, t) { // Bücherwand, Kerzen, ein Globus, der sich dreht
    r(g, 0, 0, B, H, '#4a3040'); for (const y of [14, 28]) { for (let x = 32; x < B; ) { const b = 2 + Math.floor(zufall(x, y, 1) * 3), h = 7 + Math.floor(zufall(x, y, 2) * 4), f = ['#b8483a', '#4a7ab8', '#5f9e3a', '#c9962c', '#8a5aa8', '#e6cb98'][(zufall(x, y, 3) * 6) | 0]!; if (zufall(x, y, 4) > 0.1) { r(g, x, y - h, b, h, f); r(g, x, y - h, 1, h, ton(f, 1.3)); r(g, x, y - h + 2, b, 1, '#ffe38a'); } x += b; } r(g, 30, y, B, 2, '#94603f'); r(g, 30, y + 2, B, 1, '#2a1b26'); }
    holz(g, 36, 8, '#7a4c36'); r(g, 74, 34, 2, 3, '#c9962c'); for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) if (x * x + y * y < 38) { const u = x + t * 5, land = Math.sin(u * 0.55) + Math.cos(y * 0.8 + 1) > 0.5; r(g, 75 + x, 27 + y, 1, 1, land ? (x > 2 ? '#4a8a3a' : '#6ab04a') : x > 2 ? '#2f78b4' : '#4fb4d8'); }
    kerze(g, 58, 35, t); kerze(g, 100, 35, t); r(g, 86, 34, 9, 2, '#fff3d8'); r(g, 85, 33, 5, 1, '#e6cb98'); r(g, 90, 33, 5, 1, '#fff9ea');
    for (let i = 0; i < 6; i++) r(g, 40 + zufall(i, 1, 9) * 70, (zufall(i, 2, 9) * 40 - t * 2 + 400) % 36, 1, 1, '#ffe9a070');
  },
  grenze(g, s, t, farbe, d) { // der Hügel an der Grenze, die Fahne weht
    himmel(g, s, t, Math.max(d, 0.3)); r(g, 78, 13, 10, 10, '#ffe07a'); r(g, 80, 11, 6, 14, '#ffe07a'); for (let x = 0; x < B; x++) { const h = 9 + Math.sin(x / 17 + 1) * 5; r(g, x, H - 8 - h, 1, h, s.winter() ? '#b8c8dc' : '#7a6a9a'); }
    wiese(g, 32, s.winter() ? '#e4eef6' : '#5a9a48'); for (const x of [40, 70, 100]) g.drawImage(grenzbild(farbe, s.winter()), x, 24); g.drawImage(tanne(s.winter() ? 3 : 1, 0), 84, 3);
    r(g, 56, 8, 1, 28, '#5f3626'); for (let x = 0; x < 14; x++) r(g, 57 + x, 9 + Math.sin(t * 5 - x * 0.7) * (x / 9), 1, 8 - (x > 11 ? 3 : 0), x % 5 ? farbe : ton(farbe, 1.2)); niederschlag(g, s, t);
  },
  see(g, s, t, farbe, d) { // Kai, Schiffe im Wasser, eine freche Möwe
    himmel(g, s, t, d); r(g, 0, 22, B, H, '#2f78b4'); for (let i = 0; i < 26; i++) r(g, (zufall(i, 1, 7) * B + t * (2 + (i % 3))) % B, 23 + zufall(i, 2, 7) * 18, 4 + (i % 4), 1, i % 3 ? '#4fa4d0' : '#a8e0f0');
    const frei = s.schiffe() - s.z.hafen.fahrten.length; for (let i = 0; i < Math.min(2, Math.max(0, frei)); i++) { const c = schiffbild(farbe, i === 1, Math.floor(t * 2) % 2); g.drawImage(c, 40 + i * 34, Math.round(36 - c.height + Math.sin(t * 1.6 + i * 2) * 1.4)); }
    if (!frei) { const c = schiffbild(farbe, false, 0); g.globalAlpha = 0.6; g.drawImage(c, 60 + Math.sin(t * 0.2) * 18, 6, c.width * 0.5, c.height * 0.5); g.globalAlpha = 1; }
    holz(g, 38, 6, '#94603f'); for (const x of [44, 78, 108]) { r(g, x, 33, 3, 7, '#7a4c36'); r(g, x, 33, 3, 1, '#c98a4a'); }
    const pickt = Math.sin(t * 1.3) > 0.7 ? 1 : 0; r(g, 77, 29, 5, 3, '#ffffff'); r(g, 75 - pickt, 27 + pickt * 2, 3, 3, '#ffffff'); r(g, 74 - pickt, 28 + pickt * 3, 1, 1, '#ffb03c'); r(g, 80, 29, 3, 1, '#8a94a4'); r(g, 79, 32, 1, 1, '#ffb03c'); niederschlag(g, s, t);
  },
  reich(g, s, t, farbe, d) { // an Bord: Inseln ziehen vorbei
    himmel(g, s, t, d); r(g, 0, 21, B, H, '#2f78b4'); const l = INSELN.filter((q) => s.erreichbar(q)), n = Math.max(1, l.length), weit = n * 52; l.forEach((q, i) => { const x = ((i * 52 - t * 5) % weit + weit) % weit; if (x < B + 30) g.drawImage(inselbild(q.id, s.angeschlossen(q.id) ? 'da' : 'offen'), x - 20, 7); });
    for (let i = 0; i < 22; i++) r(g, B - ((zufall(i, 1, 7) * B + t * (9 + (i % 4) * 3)) % (B + 8)), 25 + zufall(i, 2, 7) * 9, 5, 1, i % 3 ? '#4fa4d0' : '#a8e0f0');
    const y = 35 + Math.sin(t * 1.4) * 1.2; for (let x = 0; x < B; x++) r(g, x, y, 1, 9, x % 16 ? '#94603f' : '#5f3626'); r(g, 0, y, B, 1, '#c98a4a'); for (let x = 36; x < B; x += 9) r(g, x, y - 5, 1, 5, '#7a4c36'); r(g, 34, y - 6, B, 1, '#c98a4a');
    const w = Math.sin(t * 0.7) * 1.2; for (let i = 0; i < 8; i++) for (let q = 0; q < 8; q++) r(g, 100 + Math.cos(w + i * 0.785) * q, y - 5 + Math.sin(w + i * 0.785) * q, 1, 1, q > 4 && q < 7 ? '#e0a860' : '#5f3626'); r(g, 99, y - 6, 3, 3, farbe);
  },
  kontor(g, s, t) { // Regal voller Waren, die Waage pendelt, Münzen klimpern
    r(g, 0, 0, B, H, '#6a4438'); const da = (Object.keys(s.z.w) as Ware[]).filter((w) => s.z.w[w] > 0); [16, 31].forEach((y, k) => { for (let i = 0; i < 5; i++) { const w = da[(i + k * 5) % Math.max(1, da.length)]; if (w && (k || i > 3 || i < 1)) g.drawImage(kleinzeichen(w), 35 + i * 16, y - 10); } r(g, 30, y, B, 2, '#a5703f'); r(g, 30, y + 2, B, 1, '#2a1b26'); });
    holz(g, 34, 10, '#94603f'); const a = Math.sin(t * 1.5) * 2; r(g, 68, 22, 2, 15, '#c9962c'); r(g, 64, 36, 10, 2, '#a5742c'); for (let x = -10; x <= 10; x++) r(g, 69 + x, 22 + (x / 10) * a, 1, 1, '#ffe38a'); for (const k of [-1, 1]) { const y = 23 + k * a; r(g, 69 + k * 10, y, 1, 5, '#c9962c'); r(g, 65 + k * 10, y + 5, 9, 2, '#f0bc3c'); r(g, 67 + k * 10, y + 2, 5, 3, k > 0 ? '#ffd048' : '#c8c0b8'); }
    const q = (t % 4) / 0.6; for (let i = 0; i < 4; i++) r(g, 98, 35 - i * 2, 7, 2, i % 2 ? '#ffd048' : '#e0a030'); if (q < 1) r(g, 98, 8 + q * 19, 7, 2, '#fff2a8'); kerze(g, 88, 36, t);
  },
  schutz(g, s, t, farbe, d) { // auf dem Wehrgang: Wache, Fackeln, fernes Wetterleuchten
    himmel(g, s, t, Math.max(d, 0.45)); for (let i = 0; i < 5; i++) wolke(g, ((i * 31 + t * 2.5) % (B + 30)) - 22, 2 + (i % 3) * 4, '#4a4a6a'); const w = t % 5.3; if (w < 0.12 || (w > 0.2 && w < 0.28)) { r(g, 0, 0, B, 26, '#ffffff30'); let x = 78 + Math.floor(t / 5.3) % 4 * 7; for (let y = 6; y < 26; y += 2) { r(g, x, y, 2, 2, '#fffbe0'); x += zufall(y, Math.floor(t / 5.3)) > 0.5 ? 1 : -1; } }
    if (s.besiegt('eis') && s.unheilOffen('drache')) { const c = drachenbild([0, 1, 2, 1][Math.floor(t * 5) % 4]!, false); g.globalAlpha = 0.55; g.drawImage(c, ((t * 9) % 190) - 45, 5 + Math.sin(t) * 3, 28, 21); g.globalAlpha = 1; }
    for (let x = 0; x < B; x++) r(g, x, 25 - Math.sin(x / 13) * 3, 1, 9, '#3a4a5a'); r(g, 0, 30, B, 14, '#8a8494'); for (let x = 0; x < B; x += 10) { r(g, x, 26, 6, 5, '#a8a2b0'); r(g, x, 26, 6, 1, '#d0ccd4'); } for (let y = 32; y < H; y += 4) for (let x = (y % 8) * 1.2; x < B; x += 10) { r(g, x, y, 9, 1, '#a8a2b0'); r(g, x + 9, y, 1, 4, '#6a6478'); }
    const gx = 58 + Math.abs(((t * 6) % 72) - 36); g.drawImage(leutebild(farbe, '#c9962c', false, 1 + (Math.floor(t * 5) % 2), (t * 6) % 72 < 36, false), gx, 14); r(g, gx + 11, 10, 1, 18, '#c98a4a'); r(g, gx + 10, 8, 3, 3, '#d0d8e0'); r(g, 0, 30, B, 1, '#d0ccd4');
    for (const x of [44, 106]) { r(g, x, 22, 2, 9, '#5f3626'); g.globalAlpha = 0.5; g.drawImage(schein(14, '#ff9a3c'), x - 13, 6); g.globalAlpha = 1; for (const [f, k] of [['#ff8a2f', 1], ['#ffe07a', 0.55]] as const) for (let y = 0; y < 7 * k; y++) { const q = 1 - y / (7 * k); r(g, x + 1 - q * 2.5 * k + Math.sin(t * 9 + y + x) * (1 - q), 21 - y, Math.max(1, q * 5 * k), 1, f); } } niederschlag(g, s, t);
  },
  schatz(g, s, t) { // Gewölbe mit Truhe und Goldhaufen
    r(g, 0, 0, B, H, '#3a3050'); for (let y = 0; y < 34; y += 6) for (let x = (y % 12) - 6; x < B; x += 12) { r(g, x, y, 11, 5, '#463a5e'); r(g, x, y, 11, 1, '#54476e'); } r(g, 0, 36, B, 8, '#5f3626'); r(g, 0, 36, B, 1, '#a5703f');
    const n = s.z.wesen.length, weit = 18 + n * 1.4, mitte = 74; g.globalAlpha = 0.3 + Math.sin(t * 2) * 0.05; g.drawImage(schein(30, '#ffb84a'), mitte - 30, -4); g.globalAlpha = 1;
    for (let x = -weit; x < weit; x++) { const h = (1 - (x / weit) ** 2) * (5 + n * 0.45) + zufall(x + 50, 3, 9) * 1.6; for (let y = 0; y < h; y++) r(g, mitte + x, 37 - y, 1, 1, y > h - 1.4 ? '#fff2a8' : zufall(x + 50, y, 9) > 0.6 ? '#ffd048' : zufall(x + 50, y, 9) > 0.25 ? '#f0ae34' : '#b87420'); } // mit jeder Trophäe wächst der Haufen
    r(g, 63, 24, 22, 13, '#2a1b26'); r(g, 64, 28, 20, 8, '#94603f'); r(g, 64, 28, 20, 1, '#c98a4a'); r(g, 64, 21, 20, 4, '#7a4c36'); r(g, 64, 21, 20, 1, '#c98a4a'); r(g, 65, 25, 18, 3, '#ffd048'); r(g, 67, 24, 5, 1, '#fff2a8'); r(g, 76, 24, 3, 2, '#5ef0c0'); r(g, 72, 24, 3, 2, '#ff6a8a'); for (const x of [66, 80]) r(g, x, 21, 2, 15, '#c9962c'); r(g, 72, 29, 4, 4, '#f6be35'); r(g, 73, 30, 2, 2, '#2a1b26');
    for (let i = 0; i < 4; i++) if (Math.floor(t * 1.6 + i * 3) % 7 === 0) { const x = mitte - weit * 0.7 + i * weit * 0.45, y = 30 - (i % 3) * 3; r(g, x, y - 2, 1, 5, '#ffffff'); r(g, x - 2, y, 5, 1, '#ffffff'); }
    for (const x of [36, 106]) { r(g, x, 22, 2, 8, '#5f3626'); for (const [f, k] of [['#ff8a2f', 1], ['#ffe07a', 0.55]] as const) for (let y = 0; y < 7 * k; y++) { const q = 1 - y / (7 * k); r(g, x + 1 - q * 2.5 * k + Math.sin(t * 9 + y + x) * (1 - q), 21 - y, Math.max(1, q * 5 * k), 1, f); } }
  },
  erfolge(g, s, t) { // das Regal füllt sich mit jedem Erfolg
    r(g, 0, 0, B, H, '#5a2f3a'); for (let x = 0; x < B; x += 8) r(g, x, 0, 4, H, '#643642'); const n = s.z.erfolge.length;
    for (const [k, y] of [20, 34].entries()) { r(g, 32, y, B, 2, '#a5703f'); r(g, 32, y + 2, B, 1, '#2a1b26'); for (let i = 0; i < 8; i++) { const voll = (i + (1 - k) * 8) * 3 < n, x = 34 + i * 10, f = voll ? (['#ffd048', '#d8e0e8', '#e0985a'] as const)[(i + k) % 3]! : '#46262f'; r(g, x, y - 8, 7, 4, f); r(g, x + 1, y - 4, 5, 1, f); r(g, x + 3, y - 3, 1, 2, f); r(g, x + 1, y - 1, 5, 1, f); if (voll) { r(g, x + 1, y - 7, 1, 2, '#ffffff'); r(g, x + 5, y - 8, 2, 4, ton(f, 0.75)); if (Math.floor(t * 1.5 + i * 5 + k * 3) % 11 === 0) { r(g, x + 3, y - 11, 1, 5, '#ffffff'); r(g, x + 1, y - 9, 5, 1, '#ffffff'); } } } }
    holz(g, 38, 6, '#7a4c36');
  },
  menue(g, s, t) { // Lagerfeuer unter Sternen
    himmel(g, s, t, 1); for (const [x, a] of [[34, 0], [92, 1], [104, 0]] as const) g.drawImage(tanne(s.winter() ? 3 : 1, a), x, 6); g.fillStyle = '#1c285070'; g.fillRect(0, 0, B, 33); wiese(g, 33, s.winter() ? '#a8b8d8' : '#2f5a48');
    g.globalAlpha = 0.6 + Math.sin(t * 8) * 0.08; g.drawImage(schein(26, '#ff9a3c'), 46, 10); g.globalAlpha = 1; r(g, 65, 35, 14, 2, '#5f3626'); r(g, 67, 37, 10, 2, '#7a4c36');
    for (const [f, k] of [['#d8432f', 1], ['#ff8a2f', 0.75], ['#ffd048', 0.5], ['#fffbe0', 0.25]] as const) for (let y = 0; y < 13 * k; y++) { const q = y / (13 * k), b = (1 - q) * 5 * k + 0.6; r(g, 72 - b + Math.sin(t * 9 + y * 0.7) * q * 2, 35 - y, b * 2, 1, f); }
    for (let i = 0; i < 7; i++) { const a = (t * 0.5 + i / 7) % 1; g.globalAlpha = 1 - a; r(g, 72 + Math.sin(t * 2 + i * 4) * 5 * a, 26 - a * 26, 1, 1, '#ffb03c'); } g.globalAlpha = 1;
    const q = (t * 0.4) % 1; g.globalAlpha = 1 - q; const x = 30 + Math.sin(q * 6) * 3, y = 20 - q * 16; r(g, x, y, 1, 5, '#fff2a8'); r(g, x - 2, y + 4, 2, 2, '#fff2a8'); r(g, x, y, 3, 1, '#fff2a8'); g.globalAlpha = 1;
  },
};

let zuletzt = 0, start = 0, wer: Reiter | '' = '', satz = 0, sprichtBis = 0, freut = 0, text = '', zunge = ''; const ruhig = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Freut sich kurz, wenn etwas gelungen ist */
export const freue = (): void => { freut = performance.now() + 700; };
export function spieleSzene(s: Spiel, reiter: Reiter, nachtAn: boolean, jetzt = performance.now()): void {
  const c = document.getElementById('szene') as HTMLCanvasElement | null, p = document.getElementById('spruch'); if (!c || !p) return;
  if (reiter !== wer || zunge !== sprache()) { wer = reiter; zunge = sprache(); start = jetzt; satz = 0; zuletzt = 0; sprichtBis = 0; }
  if (jetzt - zuletzt < 90 || (ruhig && zuletzt)) return; zuletzt = jetzt;
  if (c.width !== B) { c.width = B; c.height = H; } const g = c.getContext('2d')!, t = (jetzt - start) / 1000 + 4; g.imageSmoothingEnabled = false; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  const l = sprueche(s, reiter), nr = Math.floor((t - 4) / 11); if (!sprichtBis || nr !== satz) { satz = nr; text = sage(l[nr % l.length]!); sprichtBis = jetzt + 400 + text.length * 45; if (p.textContent !== text) p.textContent = text; }
  p.className = jetzt > sprichtBis + 3000 && !ruhig ? 'still' : '';
  BUEHNE[reiter](g, s, t, STAEMME[s.z.stamm]!.farbe, s.dunkel() ? 1 : nachtAn ? nacht(s.z.zeit) : 0);
  const spricht = jetzt < sprichtBis && Math.floor(jetzt / 130) % 2 === 0, hoch = jetzt < freut ? Math.abs(Math.sin((freut - jetzt) / 75)) * 4 : Math.sin(t * 1.8) > 0.6 ? 1 : 0;
  g.drawImage(gesicht(LEUTE[reiter], t % 4.3 < 0.18, spricht || jetzt < freut), 1, Math.round(10 - hoch));
}

// ---------- Oberflächen ----------
/** Holz und Papier entstehen beim Start und liegen als Kacheln hinter den Leisten */
export function tapeziere(): void {
  const kachel = (b: number, h: number, f: (g: G) => void): string => { const c = leinwand(b, h); f(c.getContext('2d')!); return `url(${url(c)})`; }, w = document.documentElement.style;
  const bretter = (f: string): string => kachel(96, 48, (g) => { for (let i = 0; i < 4; i++) { const y = i * 12, q = ton(f, 0.94 + zufall(i, 1, 2) * 0.12); r(g, 0, y, 96, 12, q); r(g, 0, y, 96, 1, ton(q, 1.14)); r(g, 0, y + 11, 96, 1, ton(q, 0.68)); for (let k = 0; k < 11; k++) { const l = 5 + zufall(i, k, 3) * 15; r(g, zufall(i, k, 4) * (96 - l), y + 2 + Math.floor(zufall(i, k, 5) * 8), l, 1, ton(q, k % 3 ? 0.88 : 1.08)); } const x = 10 + Math.floor(zufall(i, 7, 7) * 76); r(g, x, y, 1, 12, ton(q, 0.68)); for (const e of [x - 3, x + 3]) { r(g, e, y + 3, 1, 1, ton(q, 0.5)); r(g, e, y + 8, 1, 1, ton(q, 0.5)); } } });
  const papier = (f: string, n: number): string => kachel(64, 64, (g) => { r(g, 0, 0, 64, 64, f); for (let i = 0; i < n; i++) r(g, zufall(i, 1, 8) * 64, zufall(i, 2, 8) * 64, 1 + (i % 3), 1, ton(f, i % 2 ? 0.95 : 1.4)); });
  w.setProperty('--holzbild', bretter('#7a4c36')); w.setProperty('--dunkelholz', bretter('#5a3630')); w.setProperty('--papier', papier('#f0d9a8', 120)); w.setProperty('--karte', papier('#fff3d8', 50));
}
/** Hinter jedem Haus im Baumenü liegt ein Stück Landschaft */
export const boden = (winter: boolean, nass = false): string => { const k = 'boden' + winter + nass; let c = gemerkt.get(k); if (!c) { c = leinwand(38, 50); const g = c.getContext('2d')!; r(g, 0, 0, 38, 30, winter ? '#bcd8ea' : '#8fd0ec'); r(g, 0, 18, 38, 12, winter ? '#dcecf4' : '#bce6f0'); wolke(g, 3, 6, '#ffffff'); wolke(g, 22, 12, '#ffffffb0'); for (let x = 0; x < 38; x++) { const h = 6 + Math.round(Math.sin(x / 6) * 2); r(g, x, 34 - h, 1, h, winter ? '#c8d8e8' : '#8ac46a'); } r(g, 0, 33, 38, 17, winter ? '#eef4fa' : '#6ab04a'); for (let i = 0; i < 24; i++) r(g, zufall(i, 1, 6) * 38, 35 + zufall(i, 2, 6) * 14, 1, 2, winter ? '#cfdcea' : i % 2 ? '#84c860' : '#569a3c'); if (nass) { r(g, 0, 45, 38, 5, '#3a94c8'); r(g, 0, 45, 38, 1, '#a8e0f0'); } else r(g, 9, 46, 20, 4, winter ? '#d4c8ba' : '#cfa76c'); gemerkt.set(k, c); } return url(c); };
/** Zeichen an den Reitern */
export const reiterbild = (id: Reiter): string => { const k = 'reiter' + id; let c = gemerkt.get(k); if (!c) { const m = new Maler(14, 14); 
  if (id === 'bauen') m.r(6, 5, 2, 8, '#a5703f').r(3, 2, 8, 4, '#b8c0c8').r(3, 2, 8, 1, '#ffffff').r(2, 3, 1, 2, '#8a94a0');
  if (id === 'forschung') m.r(2, 3, 5, 8, '#fff6e4').r(7, 3, 5, 8, '#e6d4b0').r(3, 5, 3, 1, '#7a5a4a').r(3, 7, 3, 1, '#7a5a4a').r(8, 5, 3, 1, '#7a5a4a').r(8, 7, 3, 1, '#7a5a4a').r(2, 11, 10, 1, '#4a7ab8');
  if (id === 'grenze') m.r(3, 2, 1, 11, '#c98a4a').r(4, 2, 7, 5, '#d8483a').r(4, 2, 7, 1, '#ff8a6a').r(10, 4, 1, 1, '#5a3630');
  if (id === 'see') m.r(6, 2, 2, 10, '#c8d0d8').r(4, 4, 6, 1, '#c8d0d8').r(2, 8, 2, 2, '#c8d0d8').r(10, 8, 2, 2, '#c8d0d8').r(3, 10, 8, 2, '#a0aab4').r(6, 1, 2, 2, '#ffffff');
  if (id === 'reich') m.ball(7, 7, 5, 5, ['#6cc8e8', '#3a94c8', '#2f78b4']).r(4, 4, 4, 3, '#6ab04a').r(8, 8, 3, 2, '#6ab04a').r(5, 7, 2, 2, '#84c860');
  if (id === 'kontor') m.r(3, 2, 8, 10, '#fff6e4').r(4, 4, 6, 1, '#a58a70').r(4, 6, 6, 1, '#a58a70').ball(9, 10, 2.5, 2.5, ['#ff7a5a', '#d8382f', '#8a2a2a']);
  if (id === 'schutz') m.r(2, 2, 10, 5, '#4a7ab8').r(3, 7, 8, 3, '#4a7ab8').r(5, 10, 4, 2, '#4a7ab8').r(2, 2, 10, 1, '#9cc4ec').r(6, 3, 2, 8, '#ffd048').r(4, 5, 6, 2, '#ffd048');
  if (id === 'schatz') m.r(2, 4, 10, 3, '#a5703f').r(2, 7, 10, 5, '#7a4c36').r(2, 4, 10, 1, '#d8a060').r(4, 6, 6, 1, '#ffd048').r(5, 5, 1, 1, '#fff2a8').r(8, 5, 1, 1, '#8af0d8').r(6, 7, 2, 3, '#ffd048').r(2, 4, 1, 8, '#c9962c').r(11, 4, 1, 8, '#c9962c');
  if (id === 'erfolge') m.r(4, 2, 6, 5, '#ffd048').r(4, 2, 1, 5, '#fff2a8').r(2, 3, 2, 2, '#e0a030').r(10, 3, 2, 2, '#e0a030').r(6, 7, 2, 3, '#e0a030').r(4, 10, 6, 2, '#c9822c');
  if (id === 'menue') m.r(3, 11, 8, 1, '#7a4c36').ball(7, 8, 3.5, 3.5, ['#ffb03c', '#ff7a2f', '#d8432f']).r(6, 3, 2, 4, '#ff8a2f').r(6, 7, 2, 3, '#fff2a8');
  c = m.rand().c; gemerkt.set(k, c); } return `<img src="${url(c)}" alt="">`; };
export const kundenbild = (name: string): string => `<img class="kopf" src="${url(kunde(name))}" alt="">`;
/** Eine Ware steht für das, was gemeint ist */
const SINN: Record<string, Parameters<typeof zeichen>[0]> = { klinge: 'eisen', turm: 'staerke', wall: 'stein', segen: 'kristall', vorrat: 'holz', hand: 'leute', bau: 'ziegel', karte: 'land', schlaf: 'kohle', hirsch: 'gold', leute: 'leute', zunft: 'staerke', ruf: 'muenze', bote: 'leute', marsch: 'land', tafel: 'brett', schreiber: 'tuch', glanz: 'schmuck', schiff: 'brett', segel: 'tuch', lotse: 'leute', fracht: 'ziegel', kran: 'stahl', stein: 'grenzstein', buch: 'tuch', trost: 'grenzstein', glut: 'kohle', wissen: 'glas', gabel: 'land', haus: 'brett', preis: 'muenze', stufe: 'eisen', ruhm: 'grenzstein', krone: 'schmuck', korn: 'korn' };
export const sinnbild = (id: string, ersatz: Parameters<typeof zeichen>[0] = 'grenzstein'): string => { const z = zeichenFuer('erbe', id); return `<img class="zeichen" src="${url(z ? sinnzeichen(z) : zeichen(SINN[id] ?? ersatz))}" alt="">`; };
/** Zeichen einer Idee oder eines Erfolgs, ersatzweise das übergebene Bild */
export const eigenbild = (art: 'idee' | 'erfolg', id: string, sonst: () => string): string => { const z = zeichenFuer(art, id); return z ? `<img class="zeichen" src="${url(sinnzeichen(z))}" alt="">` : sonst(); };
export const ideenbild = (mal?: Partial<Record<Typ, number>>): string => { const t = mal && (Object.keys(mal)[0] as Typ | undefined), w = t && Object.keys(DEF[t].raus ?? {})[0]; return `<img class="zeichen" src="${url(zeichen((w as Ware) ?? 'leute'))}" alt="">`; };
