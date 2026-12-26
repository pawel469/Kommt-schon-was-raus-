// Rabeas Kriegslisten: Beim ersten Kampf schaut sie nur zu. Danach bringt sie jedes Mal etwas mit, das gegen deine Gewohnheit hilft. Gegen jede List gibt es ein einfaches Mittel
import { provinzBei } from './festland.ts';
import type { Angriff, Kampf, Rivalin } from './gegner.ts';
import type { Spiel } from './regeln.ts';

export type List = 'schild' | 'dach' | 'leiter';
/** Was du in den letzten Kämpfen getan hast, je Anteil: Schaden von Hand, Schaden der Bogenschützen, was die Mauer schlucken musste */
export interface Schau { hand: number; bogen: number; mauer: number }
/** Ihre List gegen dich in Kampf nr. fehl: so oft bist du schon darauf hereingefallen */
export interface Plan { nr: number; list: List; fehl: number }
const GEGEN: Record<keyof Schau, List> = { hand: 'schild', bogen: 'dach', mauer: 'leiter' };
/** kommt: was sie dazu sagt; sah: was ihr aufgefallen ist; rat: das Gegenmittel, steht erst nach einer Niederlage da */
export const LISTEN: Record<List, { kommt: string; sah: string; rat: string }> = {
  schild: { kommt: '„Du haust gern drauf. Dafür habe ich jetzt etwas.“', sah: 'Sie hat dir zugesehen: Du schlägst ohne Pause zu. Dagegen hat sie einen großen Schild dabei.', rat: 'Ist ihr Schild oben, nimm die Hand weg. Sobald er sinkt, schlägst du wieder zu.' },
  dach: { kommt: '„Deine Bogenschützen zielen gut. Meine Zimmerleute auch.“', sah: 'Sie hat dir zugesehen: Deine Bogenschützen nehmen dir viel Arbeit ab. Dagegen bringt sie Schutzdächer mit.', rat: 'Zerschlag zuerst die Schutzdächer. Solange eins steht, trifft kein Pfeil.' },
  leiter: { kommt: '„Schöne Mauer. Ich habe Leitern bestellt.“', sah: 'Sie hat dir zugesehen: Du verlässt dich auf deine Mauer. Dagegen bringt sie Sturmleitern mit.', rat: 'Stoß die Leitern um, bevor du etwas anderes tust. Je länger sie stehen, desto mehr Leute klettern hinauf.' },
};
/** Diese Angriffe kommen nur, wenn sie die List gewählt hat. HEBT: So viele Sekunden braucht der Schild nach oben, da zählt jeder Schlag noch */
export const HEBT = 0.9, LIST_ANGRIFFE: Angriff[] = [
  { list: 'schild', bild: 'schild', ruf: 'Schild oben! Deine Schläge prallen auf die Burg zurück', alle: 9, zahl: 0, schlaege: 0, dauer: 6, wo: 'wesen', prallt: 0.04 },
  { list: 'dach', bild: 'dach', ruf: 'Schutzdächer! Kein Pfeil kommt durch', alle: 9, zahl: 2, schlaege: 4, dauer: 16, wo: 'wesen', laehmt: true, schirm: 0.2 },
  { list: 'leiter', bild: 'leiter', ruf: 'Sturmleitern! Stoß sie um', alle: 9, zahl: 3, schlaege: 2, dauer: 12, wo: 'burg', zehrt: 0.004, glut: true },
];
/** Die Angriffe dieses Kampfes der Reihe nach, die List kommt an zweiter Stelle */
export const reihe = (l: Angriff[], list?: List): Angriff[] => { const n = l.filter((a) => !a.list), x = l.find((a) => a.list && a.list === list); if (x) n.splice(1, 0, x); return n; };
/** Sie wählt, was am besten gegen deine stärkste Gewohnheit hilft, und nimmt keine List zweimal, solange sie noch eine neue weiß. Bis du gewinnst, bleibt sie dabei */
export function planGegen(r: Rivalin, nr: number, id: string): List | undefined {
  if (id !== 'rabea2' && id !== 'rabea3') return undefined; if (r.plan?.nr === nr) return r.plan.list; const s = r.schau ?? { hand: 0, bogen: 0, mauer: 0 }, war = r.plan?.list;
  const k = (Object.keys(GEGEN) as (keyof Schau)[]).filter((q) => GEGEN[q] !== war).sort((a, b) => s[b] - s[a])[0]!; r.plan = { nr, list: GEGEN[k], fehl: 0 }; return r.plan.list;
}
/** Nach jedem Kampf auf dem Festland, auch gegen den Donnervogel: Sie steht auf dem Hügel und schreibt mit. Der letzte Kampf zählt so viel wie alle davor */
export function schauZu(r: Rivalin, k: Kampf, leben: number, burg: number): void {
  const a = r.schau, n: Schau = { hand: Math.min(1, (k.hand ?? 0) / leben), bogen: Math.min(1, (k.bogen ?? 0) / leben), mauer: Math.min(1, Math.max(0, 1 - k.burg / burg)) };
  r.schau = a ? { hand: (a.hand + n.hand) / 2, bogen: (a.bogen + n.bogen) / 2, mauer: (a.mauer + n.mauer) / 2 } : n; if (k.aus && r.plan?.nr === k.nr) r.plan.fehl++;
}
/** Was sie nach ihrer ersten Niederlage sagt. Sie erklärt dabei, warum sie gerade hier auftaucht */
export const SPAETER: Record<'ueberfall' | 'geprueft' | 'rabe' | 'pech' | 'sieg', string[]> = {
  ueberfall: ['„Hier baust du am liebsten. Also komme ich hierher.“', '„So viele Häuser, und keins davon für mich?“'],
  geprueft: ['„Die Prüfung hast du bestanden? Dann grabe ich genau hier.“', '„Ich weiß, wohin du als Nächstes willst. Es steht dir auf der Stirn.“'],
  rabe: ['„Korbinian, das gute Lager. Du kennst den Weg ja.“', '„Er stiehlt nicht. Er leiht aus und vergisst es.“'],
  pech: ['„Gut, das schreibe ich mir auf.“', '„Du machst das jedes Mal gleich. Merkst du das?“', '„Korbinian fand dich heute besser. Ich nicht.“'],
  sieg: ['„Siehst du? Ich übe.“', '„Einer von uns lernt schneller.“'],
};
/** Ist der Schild ganz oben? */
export const schildOben = (k: Kampf | null, zeit: number): boolean => !!k?.schild && zeit >= k.schild.ab + HEBT && zeit < k.schild.bis;
/** Wo sie überfällt und schanzt, hängt auch an dir: dort, wo du am meisten gebaut hast, und vor der Festung, deren Prüfung du schon bestanden hast */
export function zugziel(s: Spiel, art: 'ueberfall' | 'schanze', l: number[]): number {
  const v = l.map((p) => ({ p, w: art === 'schanze' ? +s.bestanden(p) : s.z.haeuser.filter((h) => provinzBei(h.x, h.y) === p).length })), max = Math.max(...v.map((q) => q.w)), b = v.filter((q) => q.w === max); return b[(Math.random() * b.length) | 0]!.p;
}
