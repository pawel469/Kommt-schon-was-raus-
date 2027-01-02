// Lädt Zwischenstände einer ganzen Reise und sucht auf jeder Seite nach Anzeigefehlern: rohe Kommazahlen, NaN, leere Sätze, fehlende Übersetzungen, abgeschnittener Text, Tafeln übereinander, verdeckte Knöpfe.
// npm run build && node tests/pixel-staende.mjs        Kurz: fünf Stände aus tests/staende.json (Minute der Reise: gepackter Stand), jede Größe, die Sprachen reihum
// node tests/pixel-staende.mjs <Ordner> [Namen] [gross]  Gründlich: jeder Stand st-*.txt im Ordner in allen Sprachen und Größen, auf Wunsch mit großer Schrift
import { createRequire } from 'node:module'; import assert from 'node:assert/strict'; import { readFileSync, readdirSync } from 'node:fs'; import { gunzipSync } from 'node:zlib';
import { liste, werkzeug } from './anzeigesuche.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const ordner = process.argv[2], teil = process.argv[3] ?? '', gross = process.argv[4] === 'gross', SPRACHEN = ['de', 'en', 'es', 'fr'], GROESSEN = [[1180, 820], [820, 1180], [694, 820], [507, 820]];
const staende = ordner ? readdirSync(ordner).filter((f) => /^st-.*\.txt$/.test(f) && new RegExp(`^st-(${teil || '.*'})\\.txt$`).test(f)).map((f) => [f.slice(3, -4), readFileSync(`${ordner}/${f}`, 'utf8')]) : Object.entries(JSON.parse(readFileSync(new URL('staende.json', import.meta.url), 'utf8'))).map(([n, t]) => [n, gunzipSync(Buffer.from(t, 'base64')).toString()]);

const b = await chromium.launch(), funde = new Map(), beginn = Date.now();
const merke = (l) => { for (const f of l) { const [wo, ...was] = f.split(' | '), k = was.join(' | '); const e = funde.get(k) ?? []; e.push(wo); funde.set(k, e); } };
/** Ein Stand wird über „Text laden“ geöffnet, danach einmal als Rückkehr nach acht Stunden */
async function seite() { const p = await (await b.newContext({ locale: 'de-DE', reducedMotion: 'reduce', viewport: { width: 1180, height: 820 } })).newPage(); p.setDefaultTimeout(20000); p.on('pageerror', (e) => merke([`Seite | Absturz: ${e.message}`])); await p.addInitScript(() => { localStorage.clear?.(); }); await p.goto('file://' + process.cwd() + '/dist/index.html?pruefen'); await p.evaluate(werkzeug, liste); return p; }
const schlange = ordner ? staende.flatMap(([n, t]) => SPRACHEN.map((sp) => [n, t, GROESSEN.map((g) => [sp, ...g])])) : staende.map(([n, t], i) => [n, t, GROESSEN.map((g, j) => [SPRACHEN[(i + j + 2) % 4], ...g])]).reverse(); let i = 0;
await Promise.all(Array.from({ length: 2 }, async () => { for (;;) { const a = schlange[i++]; if (!a) return; const [n, t, wege] = a, sp = wege.at(-1)[0], p = await seite();
  await p.click('[data-m=neu]'); await p.click('[data-w=los]'); await p.click('[data-reiter=menue]'); await p.fill('#text', t); await p.click('[data-tu=laden]'); await p.waitForTimeout(100); if (gross) await p.evaluate(() => schrift(true));
  for (const [sp, w, h] of wege) { await p.setViewportSize({ width: w, height: h }); merke(await p.evaluate(([a, sp]) => suche(a, sp), [`${n} ${sp} ${w}`, sp])); }
  // Zurück nach acht Stunden: über das Startmenü, mit vorgestellter Uhr
  await p.evaluate(() => { document.querySelector('[data-reiter=menue]').click(); zeige(); document.querySelector('[data-tu=titel]').click(); const jetzt = Date.now; Date.now = () => jetzt() + 8 * 3600e3; });
  for (const wo of ['Startmenü', 'Rückkehr']) { if (wo === 'Rückkehr') { await p.evaluate(() => document.querySelector('[data-m=weiter]').click()); await p.waitForFunction(() => document.getElementById('dialog').className === 'auf'); } for (const [, w, h] of wege) { await p.setViewportSize({ width: w, height: h }); merke(await p.evaluate(([a, sp]) => sucheVorn(a, sp), [`${n} ${sp} ${w} ${wo}`, sp])); } }
  console.log(`${funde.size ? '    ' : 'ok  '}Minute ${n}: ${wege.map(([l, w]) => `${l} ${w}`).join(', ')}, nach ${((Date.now() - beginn) / 1000).toFixed(0)} s${funde.size ? `, bisher ${funde.size} Funde` : ''}`); await p.context().close(); } }));
const zeige = () => { for (const [k, l] of [...funde].sort()) console.log(`${k}   [${l.length}: ${l.slice(0, 3).join('; ')}]`); }; await b.close(); zeige(); assert.equal(funde.size, 0, `${funde.size} Anzeigefehler`); console.log('Zwischenstände in Ordnung');
