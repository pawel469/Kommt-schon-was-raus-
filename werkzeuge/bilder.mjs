// Macht Prüfbilder der Oberfläche in mehreren Bildschirmgrößen: node werkzeuge/bilder.mjs [pc|handy|quer]
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { Welt } from '../src/sim/welt.ts';
import { speichere } from '../src/sim/spielstand.ts';
const { chromium } = createRequire(import.meta.url)('playwright');
mkdirSync('bilder', { recursive: true });
const FORMATE = {
  pc: { viewport: { width: 1280, height: 720 } },
  handy: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
  quer: { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true },
};
const w = Welt.neu({ art: 'flusstal', saat: 21, ziel: 'grenzmal', voelker: [{ ki: 1 }, { ki: 1 }] });
for (let i = 0; i < 4650; i++) w.schritt();
w.voelker[0].ki = null; w.voelker[0].gunst = 45;
{ // Ein fertiges Grenzmal für das Bild
  const g = w.burgVon(0); let best = 0, bd = 1e9;
  for (let k = 0; k < w.n; k++) { const x = k % w.b, y = (k / w.b) | 0, d = Math.hypot(x - g.x, y - g.y); if (d < bd && w.land[k] === 0 && !w.bauplatz('grenzmal', 0, x, y)) { bd = d; best = k; } }
  if (bd < 1e9) { const m = w.stelleHin('grenzmal', 0, best % w.b, (best / w.b) | 0); m.fertig = true; m.eben = 1; for (let i = 0; i < 30; i++) w.schritt(); }
}
{ // Ein Marktplatz mit Straße für das Bild
  const g = w.burgVon(0); let best = 0, bd = 1e9; g.aus[2] += 60;
  for (let k = 0; k < w.n; k++) { const x = k % w.b, y = (k / w.b) | 0, d = Math.hypot(x - g.x, y - g.y); if (d < bd && !w.bauplatz('markt', 0, x, y)) { bd = d; best = k; } }
  const m = w.stelleHin('markt', 0, best % w.b, (best / w.b) | 0); m.fertig = true; m.eben = 1;
  w.befehl(0, { a: 'strasse', von: w.i(g.tx, g.ty), nach: w.i(m.tx, m.ty), weg: false }); w.befehl(0, { a: 'handel', g: m.id, gib: 1, nimm: 11, behalte: 5 }); for (let i = 0; i < 300; i++) w.schritt();
}
 w.lueften();
const stand = speichere(w);
const welche = process.argv[2] ? [process.argv[2]] : Object.keys(FORMATE);
let fehler = 0;
await Promise.all(welche.map(async (f) => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext(FORMATE[f])).newPage();
  p.setDefaultTimeout(8000);
  p.on('console', (m) => { if (m.type() === 'error' || (m.type() === 'warning' && !m.text().includes('GPU stall'))) { fehler++; console.log(f, m.type(), m.text().slice(0, 900)); } });
  p.on('pageerror', (e) => { fehler++; console.log(f, 'FEHLER', e.stack.slice(0, 900)); });
  await p.addInitScript(([s, g]) => { localStorage.setItem('grenzstein.auto', s); localStorage.setItem('grenzstein.einst', JSON.stringify({ guete: g, ton: false, musik: false, hilfe: true })); }, [stand, 'niedrig']);
  await p.goto('file://' + process.cwd() + '/dist/index.html?pruefen');
  const bild = async (n) => { await p.waitForTimeout(500); await p.screenshot({ path: `bilder/${f}-${n}.png` }); };
  // Überlappungen: feste Kästen dürfen sich nicht verdecken
  const pruefe = async (n) => {
    const l = await p.evaluate(() => { const r = {}; for (const i of ['waren', 'zeit', 'karte', 'tafel', 'leiste', 'modus', 'schritt']) { const e = document.getElementById(i); if (!e || e.hidden || !e.offsetWidth) continue; const q = e.getBoundingClientRect(); if (q.width) r[i] = [q.left, q.top, q.right, q.bottom]; }
      const aus = []; const k = Object.keys(r); for (const a of k) { const A = r[a]; if (A[0] < -1 || A[1] < -1 || A[2] > innerWidth + 1 || A[3] > innerHeight + 1) aus.push(a + ' ragt hinaus'); for (const c of k) if (a < c) { const B = r[c]; if (A[0] < B[2] - 1 && B[0] < A[2] - 1 && A[1] < B[3] - 1 && B[1] < A[3] - 1) aus.push(a + ' über ' + c); } } return aus; });
    if (l.length) { fehler++; console.log(f, n, l.join(', ')); }
  };
  await bild('menue');
  await p.click('[data-s="volk:3"]'); await p.evaluate(() => document.querySelector('.voelker').scrollIntoView({ block: 'center' })); await bild('volk');
  await p.click('[data-s=neu]'); await p.waitForFunction(() => window.spiel); await p.waitForTimeout(700);
  await bild('start'); await pruefe('start');
  await p.click('#kbauen'); await bild('bauen'); await pruefe('bauen');
  await p.click('#inhalt [data-a="bau:holzfaeller"]'); await p.waitForTimeout(500);
  await (f === 'pc' ? p.mouse.move(760, 300) : p.touchscreen.tap(FORMATE[f].viewport.width * 0.55, FORMATE[f].viewport.height * 0.42)); await bild('setzen'); await pruefe('setzen');
  await p.reload(); await p.click('[data-s=weiter]'); await p.waitForFunction(() => window.spiel); await p.waitForTimeout(900);
  await bild('dorf'); await pruefe('dorf');
  await p.evaluate(() => { const s = window.spiel, g = [...s.w.gebaeude.values()].find((q) => q.v === 0 && q.typ === 'wachturm' && q.fertig); s.knopf('zeig:' + g.id); }); await bild('turm'); await pruefe('turm');
  for (const t of ['heer', 'betriebe', 'leute', 'wetter', 'ziel']) { await p.evaluate((q) => { window.spiel.knopf('tafel:' + q); if (q === 'heer') window.spiel.knopf('waehle:alle'); }, t); await bild(t); await pruefe(t); }
  await p.evaluate(() => { const s = window.spiel, g = [...s.w.gebaeude.values()].find((q) => q.typ === 'grenzmal'); if (g) s.knopf('zeig:' + g.id); }); await bild('mal'); await pruefe('mal');
  await p.evaluate(() => { const s = window.spiel, g = [...s.w.gebaeude.values()].find((q) => q.typ === 'markt' && q.v === 0); s.knopf('zeig:' + g.id); s.knopf('hwahl:gib'); }); await bild('markt'); await pruefe('markt');
  await p.evaluate(() => { const s = window.spiel; s.knopf('strasse:0'); }); await bild('strasse'); await pruefe('strasse'); await p.click('[data-a=abbruch]');
  await p.click('[data-a=menue]'); await bild('pause');
  await p.click('[data-s=start]'); await p.click('[data-s="gegner:0"]'); await bild('menue2');
  { const s = await p.evaluate(() => { const r = document.querySelector('[data-s=neu]').getBoundingClientRect(); return r.bottom <= innerHeight; }); if (!s) { fehler++; console.log(f, 'Neue Partie nicht sichtbar'); } }
  await b.close();
}));
console.log(fehler ? `${fehler} Auffälligkeiten` : 'Keine Fehler, keine Überlappungen');
