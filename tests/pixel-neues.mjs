// Klickt durch das Neuere: freie Ziele, Wissensbaum, Dorffest, Dorfwunsch, Hürde, Klappmenü. npm run build && node tests/pixel-neues.mjs
import { createRequire } from 'node:module'; import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch(), p = await (await b.newContext({ locale: 'de-DE', viewport: { width: 1280, height: 720 } })).newPage(); p.setDefaultTimeout(12000);
const fehler = []; p.on('pageerror', (e) => fehler.push(e.message)); const z = (f, a) => p.evaluate(f, a), ok = (t) => console.log('ok  ' + t);
await p.goto('file://' + process.cwd() + '/dist/index.html?pruefen'); await p.click('[data-m=neu]'); await p.click('[data-w=los]');
assert.equal(await p.locator('.zielzeile').count(), 3); await p.click('.zielzeile >> nth=2'); await p.waitForSelector('.lehre [data-tu=zeig]'); await p.click('.lehre [data-tu=zeig]'); await p.waitForFunction(() => /Schon gut/.test(document.querySelector('.lehre').textContent)); ok('Ziel frei gewählt und zeigen lassen');
await p.keyboard.press('Tab'); await p.waitForFunction(() => document.body.classList.contains('schmal')); await p.keyboard.press('Tab'); await p.waitForFunction(() => !document.body.classList.contains('schmal')); ok('Menü ein- und ausgeklappt');
await z(() => { const s = spiel; for (const w in s.z.w) s.z.w[w] = 1e6; for (const t of ['holzfaeller', 'steinbruch', 'haus', 'hof']) { const o = s.besterPlatz(t); s.baue(t, o.x, o.y); } s.z.ziel = 7; s.z.kampfAb = 1e9; s.z.gelernt.push('hier'); malen(); });
await p.keyboard.press('b'); await p.waitForSelector('#baum.auf'); await p.click('[data-ast=axt]'); await p.waitForFunction(() => spiel.z.forsch.includes('axt')); await p.keyboard.press('Escape'); await p.waitForFunction(() => !document.getElementById('baum').className); ok('Im Wissensbaum geforscht');
await z(() => { const s = spiel; s.z.burg = 0; const h = s.z.haeuser[0]; h.st = 10; s.ordne(); malen(); }); assert.match(await z(() => spiel.werteAuf(spiel.z.haeuser[0])), /größeren Burg/); ok('Burg bremst Stufe 11');
await z(() => { const s = spiel; s.z.burg = 4; for (const h of s.z.haeuser) h.st = 25; }); await p.waitForFunction(() => spiel.z.fest.wahl.length === 3, null, { timeout: 12000 }); await p.click('[data-tu=fest]'); await p.click('.festkarte >> nth=0'); await p.waitForFunction(() => Object.keys(spiel.z.fest.hat).length > 0 || spiel.z.fest.n > 0); ok('Dorffest: Geschenk gewählt');
assert.equal(fehler.length, 0, fehler.join()); await b.close(); console.log('Neues in Ordnung');
