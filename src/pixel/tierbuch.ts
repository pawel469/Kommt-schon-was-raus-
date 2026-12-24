// Naturbuch: Seltene Tiere kommen leise auf das eigene Land, je nach Jahreszeit, Wetter, Nacht und Insel. Wer hinschaut und sie anklickt, trägt sie ein.
// Es gibt keine Meldung, wenn eins kommt: Entdecken soll man selbst
import { B, SAND } from './karte.ts';
import { JAHR, WINTER, nacht } from './daten.ts';
import type { Menge } from './daten.ts';
import type { Spiel } from './regeln.ts';

export const TIER_PLUS = 0.01; // so viel schneller macht jede eingetragene Art, für immer
export interface Tier { id: string; name: string; wo: string; text: string; wenn: (s: Spiel) => boolean }
/** Welches Tier gerade wo ist und bis wann */
export interface Gesehen { id: string; x: number; y: number; bis: number }
const finster = (s: Spiel): boolean => s.dunkel() || nacht(s.z.zeit) > 0.5, zeit = (s: Spiel, n: number): boolean => !s.winter() && Math.floor((s.z.zeit % JAHR) / (WINTER / 3)) === n, daheim = (s: Spiel): boolean => !s.z.insel || !!s.z.feld, insel = (id: string) => (s: Spiel): boolean => s.z.insel === id || !!s.z.feld;
export const TIERE: Tier[] = [
  { id: 'hase', name: 'Feldhase', wo: 'Im Frühling am Tag', text: 'Schläft in einer Mulde statt im Bau.', wenn: (s) => daheim(s) && zeit(s, 0) && !finster(s) },
  { id: 'storch', name: 'Weißstorch', wo: 'Im Frühling und Sommer', text: 'Klappert, weil er kaum eine Stimme hat.', wenn: (s) => daheim(s) && (zeit(s, 0) || zeit(s, 1)) && !finster(s) },
  { id: 'falter', name: 'Segelfalter', wo: 'Im Sommer am Tag', text: 'Schmeckt mit den Füßen.', wenn: (s) => daheim(s) && zeit(s, 1) && !finster(s) && !s.regen() },
  { id: 'eichhorn', name: 'Eichhörnchen', wo: 'Im Herbst am Tag', text: 'Vergisst viele Nüsse, daraus werden Bäume.', wenn: (s) => daheim(s) && zeit(s, 2) && !finster(s) },
  { id: 'fuchs', name: 'Rotfuchs', wo: 'Im Herbst und im Winter', text: 'Hört eine Maus unter dem Schnee.', wenn: (s) => daheim(s) && (zeit(s, 2) || s.winter()) },
  { id: 'schneehase', name: 'Schneehase', wo: 'Nur im Winter', text: 'Trägt im Sommer Braun und im Winter Weiß.', wenn: (s) => daheim(s) && s.winter() },
  { id: 'igel', name: 'Igel', wo: 'Nachts, aber nicht im Winter', text: 'Hat mehrere tausend Stacheln.', wenn: (s) => daheim(s) && finster(s) && !s.winter() },
  { id: 'eule', name: 'Waldkauz', wo: 'In jeder Nacht', text: 'Kann den Kopf fast ganz nach hinten drehen.', wenn: (s) => daheim(s) && finster(s) },
  { id: 'frosch', name: 'Laubfrosch', wo: 'Wenn es regnet', text: 'Klettert dank Haftscheiben an den Zehen.', wenn: (s) => daheim(s) && s.regen() },
  { id: 'salamander', name: 'Feuersalamander', wo: 'Wenn es nachts regnet', text: 'Sein Muster gibt es kein zweites Mal.', wenn: (s) => daheim(s) && s.regen() && finster(s) },
  { id: 'hummel', name: 'Erdhummel', wo: 'Im Blütental', text: 'Fliegt schon, wenn es Bienen noch zu kalt ist.', wenn: insel('bluete') },
  { id: 'specht', name: 'Buntspecht', wo: 'Im Riesenwald', text: 'Trommelt, um sein Revier zu zeigen.', wenn: insel('wald') },
  { id: 'kranich', name: 'Kranich', wo: 'Im Nebelmoor', text: 'Tanzt, wenn er sich freut.', wenn: insel('moor') },
  { id: 'fennek', name: 'Wüstenfuchs', wo: 'Auf den Goldenen Dünen', text: 'Kühlt sich über die riesigen Ohren.', wenn: insel('duenen') },
  { id: 'robbe', name: 'Kegelrobbe', wo: 'Am Nordkap', text: 'Junge Robben kommen mit weißem Fell zur Welt.', wenn: insel('nord') },
  { id: 'schildkroete', name: 'Seeschildkröte', wo: 'Auf dem Korallenring', text: 'Findet zum Strand ihrer Geburt zurück.', wenn: insel('ring') },
  { id: 'steinbock', name: 'Steinbock', wo: 'Im Steinmeer', text: 'Klettert steile Felswände hinauf.', wenn: insel('stein') },
  { id: 'echse', name: 'Glutechse', wo: 'Am Feuerberg', text: 'Gibt es nur hier. Niest kleine Funken.', wenn: insel('feuer') },
  { id: 'fledermaus', name: 'Langohr', wo: 'In der Kristallgrotte', text: 'Sieht mit den Ohren.', wenn: insel('grotte') },
  { id: 'pfau', name: 'Weißer Pfau', wo: 'Im Herzen der See', text: 'Schlägt ein Rad aus Schnee.', wenn: insel('herz') },
];
export const tierVon = (id: string): Tier | undefined => TIERE.find((t) => t.id === id);
export const artenZahl = (s: Spiel): number => { let n = 0; for (const t of TIERE) if (s.z.natur[t.id]) n++; return n; };
/** Läuft einmal je Sekunde. Neue Arten kommen dreimal so gern wie schon bekannte, der Salamander in seinen seltenen Regennächten noch öfter */
export function tierZeit(s: Spiel): void {
  const z = s.z; if (z.tier && (z.zeit > z.tier.bis || s.hausAuf(z.tier.x, z.tier.y))) z.tier = null;
  if (z.tier || z.pruef || z.kampf?.tobt || z.zeit < (z.hier.tierAb ?? 180)) return; z.hier.tierAb = z.zeit + 100 + Math.random() * 100;
  const topf = TIERE.filter((t) => t.wenn(s)).flatMap((t) => Array<Tier>(z.natur[t.id] ? 1 : t.id === 'salamander' ? 12 : 3).fill(t)), t = topf[Math.floor(Math.random() * topf.length)]; if (!t) return;
  for (let i = 0; i < 40; i++) {
    const p = z.land[Math.floor(Math.random() * z.land.length)]!, x = (p % 9) * 10 + 1 + Math.floor(Math.random() * 8), y = Math.floor(p / 9) * 10 + 1 + Math.floor(Math.random() * 8), k = y * B + x;
    if (s.karte.boden[k]! < SAND || s.karte.natur[k] || s.karte.natur[k + B] || s.hausAuf(x, y) || s.hausAuf(x, y + 1) || s.inBurg(x, y) || s.imHof(x, y)) continue; z.tier = { id: t.id, x, y, bis: z.zeit + 45 }; return;
  }
}
/** Trägt das Tier ein. neu: zum ersten Mal gesehen */
export function trageEin(s: Spiel): { tier: Tier; neu: boolean; lohn: Menge } | null {
  const g = s.z.tier, t = g && tierVon(g.id); if (!t) return null; s.z.tier = null; const neu = !s.z.natur[t.id], lohn = s.lohn(neu ? 60 : 20); s.z.natur[t.id] = (s.z.natur[t.id] ?? 0) + 1; s.gib(lohn); return { tier: t, neu, lohn };
}
