// Naturbuch: Seltene Tiere kommen leise auf das eigene Land, je nach Jahreszeit, Wetter, Nacht und Insel. Wer hinschaut und sie anklickt, trägt sie ein.
// Es gibt keine Meldung, wenn eins kommt: Entdecken soll man selbst
import { faehrtenZeit, platzFrei, trittFaehrte } from './faehrten.ts';
import { JAHR, WINTER, nacht } from './daten.ts';
import type { Menge } from './daten.ts';
import type { Spiel } from './regeln.ts';

export const TIER_PLUS = 0.01; // so viel schneller macht jede eingetragene Art, für immer
export interface Tier { id: string; name: string; wo: string; text: string; wenn: (s: Spiel) => boolean }
/** Welches Tier gerade wo ist und bis wann */
export interface Gesehen { id: string; x: number; y: number; bis: number }
/** Hier leben die Arten, die an keine Insel gebunden sind */
const GRUEN = ['', 'bluete', 'wald', 'moor', 'herz'];
const finster = (s: Spiel): boolean => s.dunkel() || nacht(s.z.zeit) > 0.5, zeit = (s: Spiel, n: number): boolean => !s.winter() && (s.z.insel === 'bluete' ? 0 : s.z.insel === 'herz' ? 1 : Math.floor((s.z.zeit % JAHR) / (WINTER / 3))) === n, daheim = (s: Spiel): boolean => GRUEN.includes(s.z.insel) || !!s.z.feld, frost = (s: Spiel): boolean => s.winter() && (daheim(s) || s.z.insel === 'nord'), insel = (id: string) => (s: Spiel): boolean => s.z.insel === id || !!s.z.feld;
export const TIERE: Tier[] = [
  { id: 'hase', name: 'Feldhase', wo: 'Im Frühling am Tag', text: 'Schläft in einer Mulde statt im Bau.', wenn: (s) => daheim(s) && zeit(s, 0) && !finster(s) },
  { id: 'storch', name: 'Weißstorch', wo: 'Im Frühling und Sommer', text: 'Klappert, weil er kaum eine Stimme hat.', wenn: (s) => daheim(s) && (zeit(s, 0) || zeit(s, 1)) && !finster(s) },
  { id: 'falter', name: 'Segelfalter', wo: 'Im Sommer am Tag', text: 'Schmeckt mit den Füßen.', wenn: (s) => daheim(s) && zeit(s, 1) && !finster(s) && !s.regen() },
  { id: 'eichhorn', name: 'Eichhörnchen', wo: 'Im Herbst am Tag', text: 'Vergisst viele Nüsse, daraus werden Bäume.', wenn: (s) => daheim(s) && zeit(s, 2) && !finster(s) },
  { id: 'fuchs', name: 'Rotfuchs', wo: 'Im Herbst und im Winter', text: 'Hört eine Maus unter dem Schnee.', wenn: (s) => (daheim(s) && zeit(s, 2)) || frost(s) },
  { id: 'schneehase', name: 'Schneehase', wo: 'Nur im Winter', text: 'Trägt im Sommer Braun und im Winter Weiß.', wenn: frost },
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
/** Läuft einmal je Sekunde. Neue Arten kommen dreimal so gern wie schon bekannte, die der Insel noch öfter. Regennächte sind kurz und selten: Solange der Salamander fehlt, wartet dann niemand auf die nächste Runde */
export function tierZeit(s: Spiel): void {
  const z = s.z; faehrtenZeit(s); if (z.tier && (z.zeit > z.tier.bis || s.hausAuf(z.tier.x, z.tier.y))) z.tier = null;
  if (z.tier || z.pruef || z.kampf?.tobt || (z.zeit < (z.hier.tierAb ?? 180) && (z.zeit < 180 || z.natur.salamander || !tierVon('salamander')!.wenn(s) || Math.random() > 0.03))) return; z.hier.tierAb = z.zeit + 100 + Math.random() * 100;
  const topf = TIERE.filter((t) => t.wenn(s)).flatMap((t) => Array<Tier>(z.natur[t.id] ? 1 : t.id === 'salamander' ? 12 : TIERE.indexOf(t) >= 10 ? 6 : 3).fill(t)), spur = z.faehrten.find((f) => tierVon(f.id)!.wenn(s)), t = spur && Math.random() < 0.75 ? tierVon(spur.id)! : topf[Math.floor(Math.random() * topf.length)]; if (!t) return;
  if (spur?.id === t.id) { z.tier = { id: t.id, x: spur.x, y: spur.y, bis: z.zeit + 75 }; trittFaehrte(s, t.id, spur.x, spur.y); return; } // wer die Fährte kennt, weiß, wo er warten muss
  for (let i = 0; i < 40; i++) {
    const p = z.land[Math.floor(Math.random() * z.land.length)]!, x = (p % 9) * 10 + 1 + Math.floor(Math.random() * 8), y = Math.floor(p / 9) * 10 + 1 + Math.floor(Math.random() * 8);
    if (!platzFrei(s, x, y)) continue; z.tier = { id: t.id, x, y, bis: z.zeit + 45 }; if (!z.natur[t.id]) trittFaehrte(s, t.id, x, y); return;
  }
}
/** Trägt das Tier ein. neu: zum ersten Mal gesehen */
export function trageEin(s: Spiel): { tier: Tier; neu: boolean; lohn: Menge } | null {
  const g = s.z.tier, t = g && tierVon(g.id); if (!t) return null; s.z.tier = null; const neu = !s.z.natur[t.id], lohn = s.lohn(neu ? 60 : 20); s.z.natur[t.id] = (s.z.natur[t.id] ?? 0) + 1; s.gib(lohn); faehrtenZeit(s); return { tier: t, neu, lohn };
}
