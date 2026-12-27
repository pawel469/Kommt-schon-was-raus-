// Die gepackten Sprachtafeln: Das fertige Spiel muss jede Sprache Text für Text so zeigen, wie sie in src/pixel/texte/ steht
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deflateRawSync, constants } from 'node:zlib';
import { entpacke, tafelAus, type Paket } from '../src/pixel/entpacken.ts';
import { tafelFuer } from '../src/pixel/tafeln.ts';
type Tafel = Record<string, string>;
const { packeTafeln } = await import('../werkzeuge/tafelpaket.mjs' as string) as { packeTafeln: (t: Record<string, Tafel>) => { deutsch: Paket; fremd: Record<string, [Paket, number[]?]> } };

test('Entpacken: alle Blockarten, auch leer, lang und mit weiten Rückgriffen', () => {
  let s = 7; const zufall = Buffer.from(Array.from({ length: 70000 }, () => (s = (s * 1103515245 + 12345) & 0x7fffffff) >> 16 & 255));
  const proben = [Buffer.alloc(0), Buffer.from('a'), Buffer.alloc(100000, 'ab'), zufall, Buffer.concat([zufall.subarray(0, 32000), zufall.subarray(0, 32000)]), Buffer.from('Äpfel „und“ Übermut … '.repeat(999))];
  for (const p of proben) for (const o of [{ level: 0 }, { level: 9 }, { level: 9, strategy: constants.Z_FIXED }, { level: 9, strategy: constants.Z_HUFFMAN_ONLY }, { level: 1 }])
    assert.ok(Buffer.from(entpacke(deflateRawSync(p, o), p.length)).equals(p), `${p.length} ${JSON.stringify(o)}`);
});
test('Sprachtafeln kommen gepackt Text für Text und in gleicher Reihenfolge zurück', () => {
  const alle = { en: tafelFuer('en'), es: tafelFuer('es'), fr: tafelFuer('fr') }, { deutsch, fremd } = packeTafeln(alle);
  for (const [l, t] of Object.entries(alle)) { assert.ok(Object.keys(t).length > 4000); assert.deepEqual(Object.entries(tafelAus(deutsch, ...fremd[l]!)), Object.entries(t), l); }
});
test('Sprachtafeln mit fehlenden Sätzen oder anderer Reihenfolge bleiben ebenfalls heil', () => {
  const alle: Record<string, Tafel> = { en: { Holz: 'wood', Stein: 'stone' }, es: { Stein: 'piedra', Holz: 'madera', Eisen: 'hierro' }, fr: { Eisen: 'fer' } }, { deutsch, fremd } = packeTafeln(alle);
  for (const [l, t] of Object.entries(alle)) assert.deepEqual(Object.entries(tafelAus(deutsch, ...fremd[l]!)), Object.entries(t), l);
  assert.throws(() => packeTafeln({ en: { Holz: 'wo\nod' } }), /Zeilenumbruch/);
});
