// Packt die Sprachtafeln fürs fertige Spiel: die deutschen Sätze stehen einmal darin, jede Sprache nur mit ihren eigenen, alles verdichtet.
// Bearbeitet wird weiter src/pixel/texte/*.ts. Der Bau bricht ab, wenn eine Tafel nicht Text für Text und in gleicher Reihenfolge wieder herauskommt.
import { deflateRawSync } from 'node:zlib';
import { tafelAus } from '../src/pixel/entpacken.ts';

const packe = (zeilen) => {
  if (!zeilen.length || zeilen.some((z) => z.includes('\n'))) throw new Error('Sprachtafel leer oder mit Zeilenumbruch, so lässt sie sich nicht packen');
  const b = Buffer.from(zeilen.join('\n')); return [b.length, deflateRawSync(b, { level: 9, memLevel: 9 }).toString('base64')];
};
/** {en: {deutsch: fremd}, …} → gemeinsame Sätze und je Sprache [Paket, Plätze?] */
export function packeTafeln(tafeln) {
  const platz = new Map(); for (const t of Object.values(tafeln)) for (const k in t) if (!platz.has(k)) platz.set(k, platz.size);
  const deutsch = packe([...platz.keys()]), fremd = {};
  for (const [l, t] of Object.entries(tafeln)) {
    const nr = Object.keys(t).map((k) => platz.get(k)), gleich = nr.length === platz.size && nr.every((n, i) => n === i);
    fremd[l] = gleich ? [packe(Object.values(t))] : [packe(Object.values(t)), nr];
    if (JSON.stringify(Object.entries(tafelAus(deutsch, ...fremd[l]))) !== JSON.stringify(Object.entries(t))) throw new Error(`Sprachtafel ${l} kommt nicht unverändert zurück`);
  }
  return { deutsch, fremd };
}
/** Ersetzt beim Bauen src/pixel/tafeln.ts */
export const tafelpaket = {
  name: 'tafelpaket',
  setup(b) {
    b.onLoad({ filter: /[\\/]pixel[\\/]tafeln\.ts$/ }, async () => {
      const [{ EN }, { ES }, { FR }] = await Promise.all(['en', 'es', 'fr'].map((l) => import(`../src/pixel/texte/${l}.ts`))), { deutsch, fremd } = packeTafeln({ en: EN, es: ES, fr: FR });
      return { loader: 'js', contents: `import { tafelAus } from './entpacken.ts';\nconst D = ${JSON.stringify(deutsch)}, F = ${JSON.stringify(fremd)};\nexport const tafelFuer = (s) => tafelAus(D, ...F[s]);` };
    });
  },
};
