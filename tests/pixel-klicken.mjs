// Spielt das Pixelspiel mit echter Maus: npm run build && node tests/pixel-klicken.mjs
import { createRequire } from 'node:module'; import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1440, height: 860 } }); p.setDefaultTimeout(30000);
const fehler = []; p.on('pageerror', (e) => fehler.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') fehler.push(m.text()); });
const seite = 'file://' + process.cwd() + '/dist/index.html'; await p.goto(seite + '?pruefen');
const z = (f, a) => p.evaluate(f, a), ok = (t) => console.log('ok  ' + t);
/** Bildschirmpunkt zu einem Feld */
const punkt = (x, y) => z(([x, y]) => { const r = document.getElementById('welt').getBoundingClientRect(), d = devicePixelRatio, q = welt.schirm(x * 16, y * 16); return { x: r.left + q.x / d, y: r.top + q.y / d }; }, [x, y]);
await p.click('[data-w=stamm1]'); await p.click('[data-w=los]'); assert.equal(await z(() => spiel.z.stamm), 1); ok('Volk gewählt'); await p.waitForFunction(() => welt.pfeil); assert.equal(await p.locator('#reiter button').count(), 2); ok('Pfeil zeigt auf einen Baum, nur zwei Reiter');

const baum = await z(() => { const fr = []; for (let y = 41; y < 50; y++) for (let x = 41; x < 49; x++) { const n = spiel.karte.natur[y * 90 + x]; if ((n === 1 || n === 2) && !(x > 42 && x < 47 && y > 38 && y < 48)) fr.push([x, y]); } return fr; }); assert.ok(baum.length > 1);
let q = await punkt(baum[0][0] + 0.5, baum[0][1] + 0.6); for (let i = 0; i < 5; i++) await p.mouse.click(q.x, q.y); assert.ok(await z(() => spiel.z.w.holz) >= 4); ok('Baum angeklickt');
q = await punkt(baum[1][0] + 0.5, baum[1][1] + 0.6); await p.mouse.move(q.x, q.y); await p.mouse.down(); await p.waitForFunction(() => spiel.z.w.holz >= 12 || spiel.z.ziel > 0 || Object.keys(spiel.z.ernte).length > 1); await p.mouse.up(); ok('Taste halten sammelt weiter');

await z(() => { spiel.z.w.holz = 400; spiel.z.w.stein = 200; malen(); });
const platz = (t) => z((t) => { const o = spiel.besterPlatz(t); return [o.x + 1, o.y + 1]; }, t);
for (const t of ['holzfaeller', 'steinbruch', 'haus']) { await p.click(`[data-bau=${t}]`); q = await punkt(...await platz(t)); await p.mouse.move(q.x, q.y); await p.mouse.click(q.x, q.y); await p.waitForFunction((t) => spiel.zahl(t) === 1, t); } ok('drei Gebäude gesetzt');
await p.waitForTimeout(400); const h = await z(() => [spiel.z.haeuser[0].x + 1, spiel.z.haeuser[0].y + 1]); q = await punkt(...h); await p.mouse.click(q.x, q.y); await p.click('#haus [data-auf="1"]'); await p.keyboard.press('u'); await p.waitForFunction(() => spiel.z.haeuser[0].st === 3); ok('Haus mit Knopf und Taste aufgewertet');
await p.keyboard.press('Escape'); await p.waitForFunction(() => !document.querySelector('#haus .tafel'));

await z(() => { spiel.z.w.holz = 5000; spiel.z.w.stein = 5000; malen(); }); await p.click('[data-reiter=forschung]'); await p.click('[data-forsch=axt]'); await p.waitForFunction(() => spiel.z.forsch.includes('axt')); ok('geforscht');
q = await punkt(55, 45); const vor = await z(() => spiel.z.land.length); await p.mouse.click(q.x, q.y); await p.waitForFunction((n) => spiel.z.land.length > n, vor); ok('Land gekauft');
const kx = await z(() => welt.x); await p.mouse.move(q.x - 80, q.y + 260); await p.mouse.down({ button: 'right' }); await p.mouse.move(q.x - 280, q.y + 200, { steps: 4 }); await p.mouse.up({ button: 'right' }); assert.ok(await z(() => welt.x) > kx + 20); const zo = await z(() => welt.zoom); await p.mouse.wheel(0, 100); await p.waitForFunction((v) => welt.zoom === v - 1, zo); ok('Karte bewegt und gezoomt');

await z(() => { spiel.z.ruhm = 5e9; malen(); }); await p.click('[data-reiter=grenze]'); await p.click('[data-tu=neu]'); await p.click('#dialog [data-w=stamm2]'); await p.click('#dialog [data-w=inselklein]'); await p.click('#dialog [data-w=los]'); await p.waitForFunction(() => spiel.z.lauf === 2 && spiel.z.steine >= 8 && !spiel.z.haeuser.length);
await p.click('[data-erbe=segen]'); await p.waitForFunction(() => spiel.z.erbe.segen === 1); assert.equal(await z(() => spiel.z.aufgabe), 'klein'); await p.waitForSelector('text=Kleine Insel'); ok('Neuanfang auf besonderer Insel und Erbe'); await p.click('[data-reiter=erfolge]'); await p.waitForFunction(() => document.querySelectorAll('#inhalt .karte').length === 36 && spiel.z.erfolge.includes('lauf1')); ok('Erfolge'); await p.click('[data-reiter=menue]'); await p.click('[data-tu=nacht]'); assert.equal(await z(() => welt.nachtAn), false); await p.waitForSelector('text=Nacht aus'); await p.click('[data-tu=nacht]'); assert.equal(await z(() => welt.nachtAn), true); ok('Nacht aus und an');
assert.equal(await p.locator('[data-reiter=see]').count(), 0); await z(() => { spiel.z.w.stein = spiel.z.w.brett = spiel.z.w.eisen = spiel.z.w.muenze = spiel.z.w.staerke = spiel.z.w.brot = 1e15; spiel.z.mal = 4; malen(); }); await p.click('[data-reiter=grenze]'); await p.click('[data-tu=mal]'); await p.waitForSelector('text=Dein Hafen ist offen!'); await p.click('#dialog [data-w=ok]'); await p.click('[data-tu=feuer]'); assert.equal(await z(() => spiel.z.feuer), 1); ok('Grenzmal vollendet, Feuer entzündet');
await p.click('[data-reiter=see]'); await p.click('[data-fahrt="0"]'); await p.waitForSelector('.karte.fahrt'); await z(() => { spiel.z.hafen.fahrten[0].rest = 0.5; spiel.z.hafen.perlen = 4; }); await p.waitForFunction(() => spiel.z.hafen.perlen === 6); await p.click('[data-werft=glanz]'); assert.equal(await z(() => spiel.z.hafen.ausbau.glanz), 1); ok('Schiff heimgekehrt, Perlen ausgegeben');
await p.click('[data-reiter=menue]'); await p.click('[data-tu=sichern]'); const text = await p.inputValue('#text'); assert.equal(JSON.parse(text).lauf, 2); await p.waitForTimeout(600); assert.equal(await p.inputValue('#text'), text); ok('Spielstand als Text');

// Ton: Regler, Taste M und ein laufendes Klangwerk
await p.click('[data-reiter=menue]'); await p.locator('[data-laut=musik]').fill('25'); await p.waitForFunction(() => /25 %/.test(document.querySelector('.regler b').textContent)); assert.equal(await z(() => JSON.parse(localStorage.getItem('grenzstein-klang')).musik), 25);
await p.locator('[data-laut=musik]').blur(); await p.keyboard.press('m'); await p.waitForSelector('.regler.stumm'); await p.keyboard.press('m'); await p.waitForSelector('.regler:not(.stumm)'); ok('Ton: Regler und Taste M');
// Ohne Prüfmodus: speichert von allein, kommt nach dem Neuladen wieder und rechnet die Pause nach
await p.goto(seite); await p.click('[data-w=los]'); await z(() => localStorage.length); await p.click('[data-reiter=menue]'); await p.fill('#text', JSON.stringify({ ...JSON.parse(text), haeuser: [{ id: 1, typ: 'holzfaeller', x: 47, y: 47, st: 5 }], nr: 1 })); await p.click('[data-tu=laden]');
await z(() => { const jetzt = Date.now; Date.now = () => jetzt() - 3600e3; }); // die Uhr geht eine Stunde nach, so liegt der letzte Besuch beim Neuladen zurück
await p.reload(); await p.waitForSelector('text=Willkommen zurück!'); assert.match(await p.innerText('#dialog'), /1 Std\. 0 Min\./); await p.click('#dialog [data-w=ok]'); ok('gespeichert, neu geladen, Pause nachgeholt');
await b.close(); if (fehler.length) { console.log(fehler); process.exit(1); } console.log('Keine Fehler im Browser');
