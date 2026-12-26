// Das Spiel muss auf iPadOS 16 starten: Ein einziger zu neuer regulärer Ausdruck wäre dort ein Syntaxfehler, und nichts ginge mehr
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const WO = new URL('../src/pixel/', import.meta.url), dateien = readdirSync(WO, { recursive: true, encoding: 'utf8' }).filter((d) => /\.(ts|css)$/.test(d));
const ZU_NEU: [string, RegExp][] = [
  ['Rückblick in regulären Ausdrücken (ab 16.4)', /\(\?<[=!]/], ['Schalter v in regulären Ausdrücken (ab 17)', /\/[a-u]*v[a-u]*\.(test|exec)\(/], ['OffscreenCanvas (2D ab 16.4)', /\bOffscreenCanvas\b/], ['Object.groupBy (ab 17.4)', /\b(Object|Map)\.groupBy\b/],
  ['Promise.withResolvers (ab 17.4)', /\bwithResolvers\b/], ['Array.fromAsync (ab 16.4)', /\bfromAsync\b/], ['ctx.filter (Safari ab 18)', /\bg\.filter\s*=/], ['letterSpacing auf der Leinwand (fehlt in Safari)', /\bletterSpacing\s*=/], ['color-mix (ab 16.2)', /color-mix\(/], ['Verschachtelte Regeln (ab 16.5)', /[{;]\s*&[ .:]/], ['Popover (ab 17)', /\bshowPopover\b/],
];
test('Nichts im Spiel ist zu neu für Safari 16', () => {
  assert.ok(dateien.length > 50); const da: string[] = [];
  for (const d of dateien) { const t = readFileSync(new URL(d, WO), 'utf8'); for (const [was, r] of ZU_NEU) if (r.test(t)) da.push(`${d}: ${was}`); }
  assert.deepEqual(da, []);
});
