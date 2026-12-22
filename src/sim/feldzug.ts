// Der kleine Feldzug: fünf Kapitel mit eigener Geschichte. Reine Daten und Regeln, keine Oberfläche.
import { JAHR, NAHRUNG, W, WINTER_AB } from './daten.ts';
import type { Kartenart } from './karte.ts';
import type { Einheit } from './typen.ts';
import type { Einstellung, Welt } from './welt.ts';
import type { Teil, Ziel } from './ziele.ts';

interface Aufgabe { name: string; bild: string; soll: number; ist: (w: Welt) => number }
export interface Kapitel {
  titel: string; art: Kartenart; saat: number; ziel: Ziel;
  gegner: { ki: number; stamm: number; name: string }[];
  vorher: string[]; nachher: string; auftrag: string;
  aufgaben: Aufgabe[];
  frist?: { takt: number; text: string }; // wer dann nicht fertig ist, hat verloren
  rufe?: { takt: number; text: string }[]; // Wenke meldet sich unterwegs
  beginn?: (w: Welt) => void;
}

const nahrung = (w: Welt): number => { const s = w.zaehleWaren(0); return NAHRUNG.reduce((a, q) => a + s[W[q]]!, 0); };
const tuerme = (w: Welt): number => { let n = 0; for (const g of w.gebaeude.values()) if (g.v === 0 && g.typ !== 'burg' && w.istWehr(g) && g.fertig && g.besatzung.length) n++; return n; };
const gib = (w: Welt, o: Partial<Record<keyof typeof W, number>>): void => { const b = w.burgVon(0)!; for (const [k, n] of Object.entries(o)) b.aus[W[k as keyof typeof W]]! += n!; };
const verstaerke = (w: Welt, beruf: Einheit['beruf'], n: number, stufe: number): void => {
  const b = w.burgVon(0)!;
  for (let i = 0; i < n; i++) { const p = w.freiesFeldNahe(b.tx, b.ty + 3, 8); w.neueEinheit(beruf, 0, p % w.b, (p / w.b) | 0, stufe); }
};

export const KAPITEL: Kapitel[] = [
  {
    titel: 'Der leere Sockel', art: 'flusstal', saat: 21, ziel: 'auftrag', gegner: [],
    vorher: [
      'Seit hundert Jahren stand der Urstein auf dem Hügel über dem Tal. Wo er stand, da begann das Land der Rotbuchen. Heute Morgen ist der Sockel leer.',
      '„Wer den Urstein hat, darf alle anderen Steine setzen“, sagt Wenke, die alte Grenzgängerin. „Zieh ins Tal, bau ein Dorf und stell Türme auf. Sonst gehört uns bald gar nichts mehr.“',
    ],
    nachher: 'Das Dorf steht, die Grenzen halten. Und Wenke hat am Fluss etwas gefunden: tiefe Schleifspuren, die nach Osten ins Seenland führen. Der Stein ist schwer. Weit können sie nicht sein.',
    auftrag: 'Baue ein Dorf und sichere das Tal mit Türmen.',
    aufgaben: [
      { name: 'Bretter gesägt', bild: 'w:brett', soll: 40, ist: (w) => w.voelker[0]!.erzeugt[W.brett]! },
      { name: 'Besetzte Türme', bild: 'g:wachturm', soll: 3, ist: tuerme },
      { name: 'Siedler', bild: 'f:traeger', soll: 75, ist: (w) => w.zaehleLeute(0).gesamt },
    ],
    rufe: [{ takt: 60, text: 'Wenke: Fang mit Holzfällern und einem Sägewerk an. Ohne Bretter kein Dorf.' }, { takt: 1500, text: 'Wenke: Türme gehören an den Rand. Erst wenn ein Soldat einzieht, wächst dein Land.' }],
  },
  {
    titel: 'Brot für den Winter', art: 'seenland', saat: 2, ziel: 'auftrag', gegner: [],
    vorher: [
      'Im Seenland verlieren sich die Spuren am Ufer. „Sie haben den Stein über das Eis gezogen“, sagt Wenke. „Letzten Winter schon. Das war lange geplant.“',
      'Bis das Wasser wieder trägt, musst du warten. Und ein Dorf, das wartet, muss essen. Fülle die Speicher, bevor der zweite Winter kommt.',
    ],
    nachher: 'Die Speicher sind voll, das Eis trägt. Drüben am anderen Ufer steckt ein zerbrochenes Wagenrad im Schnee, mit dem Zeichen der Fuhrleute aus dem Hochland. „Na also“, sagt Wenke.',
    auftrag: 'Lagere genug Nahrung ein, bevor der zweite Winter beginnt.',
    aufgaben: [
      { name: 'Nahrung im Lager', bild: 'w:brot', soll: 60, ist: nahrung },
      { name: 'Brote gebacken', bild: 'w:brot', soll: 20, ist: (w) => w.voelker[0]!.erzeugt[W.brot]! },
    ],
    frist: { takt: JAHR + WINTER_AB, text: 'Der zweite Winter ist da, und die Speicher sind zu leer.' },
    rufe: [{ takt: 60, text: 'Wenke: Fisch geht schnell, Brot hält lange. Brot braucht Korn, Mehl und Wasser.' }, { takt: WINTER_AB, text: 'Wenke: Im Winter wächst kein Korn und kein Fischer fängt etwas. Danach hast du noch einen Sommer.' }, { takt: JAHR + WINTER_AB - 1800, text: 'Wenke: Noch drei Minuten bis zum Frost!' }],
    beginn: (w) => gib(w, { brett: 14, stein: 10, sense: 2, angel: 2 }),
  },
  {
    titel: 'Der Weg zum Meer', art: 'hochland', saat: 5, ziel: 'auftrag', gegner: [{ ki: 0, stamm: 2, name: 'Goldähren' }],
    vorher: [
      'Die Fuhrleute reden nur mit Kaufleuten, nicht mit Soldaten. „Dann werden wir eben Kaufleute“, sagt Wenke und grinst.',
      'Baue Straßen und einen Marktplatz. Wenn genug Boote deine Waren kennen, erzählt dir einer der Schiffer, wer einen Stein so groß wie ein Ochse verschifft hat. Aber Vorsicht: Die Goldähren teilen das Hochland ungern.',
    ],
    nachher: '„Ein Stein? Ja, den hab ich gefahren“, sagt der Schiffer und zählt seine Münzen. „Für Vogt Harm vom Heidekraut. Ins große Flusstal. Bezahlt hat er schlecht.“',
    auftrag: 'Pflastere Straßen und schicke deinen Händler mit dem Esel zur Küste.',
    aufgaben: [
      { name: 'Felder Straße', bild: 'w:stein', soll: 40, ist: (w) => { let n = 0; for (let k = 0; k < w.n; k++) if (w.strasse[k] === 2 && w.land[k] === 0) n++; return n; } },
      { name: 'Handelsreisen', bild: 'g:markt', soll: 6, ist: (w) => w.voelker[0]!.gehandelt ?? 0 },
    ],
    rufe: [{ takt: 60, text: 'Wenke: Unter „Bauen“ findest du die Straßen, unter „Dorf“ den Marktplatz.' }, { takt: 6000, text: 'Wenke: Lass den Esel nicht allein. Soldaten der Goldähren nehmen, was sie kriegen.' }],
    beginn: (w) => gib(w, { brett: 16, stein: 24 }),
  },
  {
    titel: 'Die Nacht des Eises', art: 'flusstal', saat: 33, ziel: 'auftrag', gegner: [{ ki: 1, stamm: 3, name: 'Vogt Harm' }],
    vorher: [
      'Vogt Harm sitzt auf der anderen Seite des Flusses, und der Fluss ist tief. Seine Türme bewachen jede Furt. Doch er rechnet nicht mit dem Winter.',
      '„Das Wasser war immer seine Mauer“, sagt Wenke. „Wenn es friert, hat er keine mehr. Du aber auch nicht.“',
    ],
    nachher: 'In Harms Turm steht kein Urstein. Nur ein Zettel vom Schiffer, der auch ihn betrogen hat: Der Stein ist zerbrochen. Man kann ihn nicht zurückholen. Man kann nur einen neuen setzen.',
    auftrag: 'Erobere drei Türme oder die Burg von Vogt Harm. Der Winter baut dir die Brücke.',
    aufgaben: [{ name: 'Eroberte Festungen', bild: 'g:wehrturm', soll: 3, ist: (w) => w.voelker[0]!.erobert ?? 0 }],
    rufe: [{ takt: 60, text: 'Wenke: Du hast erfahrene Leute dabei. Baue zuerst Waffenschmiede und Kaserne auf.' }, { takt: WINTER_AB + 100, text: 'Wenke: Das Eis trägt! Aber sei zurück, bevor es taut.' }],
    beginn: (w) => { gib(w, { brett: 14, stein: 10, eisen: 8, kohle: 12, brot: 8 }); verstaerke(w, 'schwert', 7, 1); verstaerke(w, 'bogen', 5, 1); },
  },
  {
    titel: 'Ein neuer Stein', art: 'flusstal', saat: 4, ziel: 'grenzmal', gegner: [{ ki: 1, stamm: 3, name: 'Vogt Harm' }],
    vorher: [
      'Kein Stein gehört einem Volk für immer. Wer zuerst ein Grenzmal baut und es hält, dem glauben die anderen.',
      'Harm weiß das auch. „Er wird kommen, sobald dein Mal steht“, sagt Wenke. „Also bau es nicht an den Rand. Und bau nicht nur das Mal, sondern auch etwas, das es beschützt.“',
    ],
    nachher: 'Das Grenzmal steht. Vogt Harm legt den Helm ab und fragt, ob er seinen Namen dazuschreiben darf. Wenke gibt ihm den Meißel. „Aber klein“, sagt sie. „Und ganz unten.“',
    auftrag: 'Baue das Grenzmal und halte es fünf Minuten.',
    aufgaben: [],
    rufe: [{ takt: 60, text: 'Wenke: 30 Bretter und 40 Steine braucht das Mal. Sorge früh für Steine.' }, { takt: 9000, text: 'Wenke: Harm baut auch. Wenn sein Mal steht, musst du es ihm nehmen.' }],
    beginn: (w) => { gib(w, { brett: 14, stein: 16 }); verstaerke(w, 'schwert', 3, 1); verstaerke(w, 'bogen', 2, 1); },
  },
];

/** Die Einstellung für ein Kapitel; der Spieler führt immer die Rotbuchen */
export function kapitelEinstellung(nr: number): Einstellung {
  const k = KAPITEL[nr]!;
  return { art: k.art, saat: k.saat, ziel: k.ziel, kapitel: nr, voelker: [{ ki: null, stamm: 0 }, ...k.gegner] };
}
export const kapitelVon = (w: Welt): Kapitel | undefined => (w.einst.kapitel === undefined ? undefined : KAPITEL[w.einst.kapitel]);
export const aufgabenStand = (w: Welt): Teil[] => (kapitelVon(w)?.aufgaben ?? []).map((a) => ({ name: a.name, bild: a.bild, ist: a.ist(w), soll: a.soll }));

/** Alle 25 Takte: Zwischenrufe, Sieg und Frist. Gibt 0 zurück, wenn der Auftrag erfüllt ist */
export function pruefeAuftrag(w: Welt): number {
  const k = kapitelVon(w), v = w.voelker[0]!;
  if (!k) return -1;
  for (const r of k.rufe ?? []) if (r.takt > w.takt - 25 && r.takt <= w.takt) w.melde({ t: 'ruf', x: 0, y: 0, v: 0, text: r.text });
  if (k.ziel !== 'auftrag' || v.besiegt) return -1;
  if (aufgabenStand(w).every((t) => t.ist >= t.soll)) return 0;
  if (k.frist && w.takt >= k.frist.takt) v.besiegt = true;
  return -1;
}
