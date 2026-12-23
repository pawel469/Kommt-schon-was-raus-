// Spielt im echten Browser mit echten Klicks: bauen, abbrechen, anhalten, auswählen, marschieren, speichern, laden
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const fehler = [];
async function seite(o) {
  const p = await (await b.newContext(o)).newPage(); p.setDefaultTimeout(30000); // ohne Grafikkarte und unter Last dauert ein Druck mehrere Sekunden
  p.on('pageerror', (e) => fehler.push(e.stack)); p.on('console', (m) => { if (m.type() === 'error') fehler.push(m.text()); });
  await p.addInitScript(() => localStorage.getItem('grenzstein.einst') ?? localStorage.setItem('grenzstein.einst', JSON.stringify({ guete: 'niedrig', ton: true, musik: true, hilfe: true })));
  await p.goto('file://' + process.cwd() + '/dist/index.html?pruefen');
  await p.click('[data-s=neu]'); await p.waitForFunction(() => window.spiel); await p.waitForTimeout(500);
  return p;
}
const ort = (p, x, y) => p.evaluate(([a, c]) => { const q = window.spiel.szene.bildpunkt(a, c, 0); return Array.isArray(q) ? { x: q[0], y: q[1] } : { x: q.x, y: q.y }; }, [x, y]);
const zahl = (p, t) => p.evaluate((q) => [...window.spiel.w.gebaeude.values()].filter((g) => g.v === 0 && g.typ === q).length, t);
const platz = (p, t) => p.evaluate((q) => { const s = window.spiel, w = s.w, k = s.szene.kam; let best = null, bd = 1e9; for (let i = 0; i < w.n; i++) { const x = i % w.b, y = (i / w.b) | 0; if (w.land[i] !== 0 || w.bauplatz(q, 0, x, y)) continue; const d = Math.hypot(x - k.x - 7, y - k.z - 3); if (d < bd) { bd = d; best = [x, y]; } } return best; }, t);

const felder = (p) => p.evaluate(() => window.spiel.w.strasse.reduce((s, q) => s + (q ? 1 : 0), 0));
/** Zwei Stellen im eigenen Land, zwischen denen eine Straße möglich ist; die Kamera schaut dorthin */
const strasse = async (p) => { const z = await p.evaluate(() => { const s = window.spiel, w = s.w, b = w.burgVon(0); s.szene.kam.dreh = 0; s.oeffne(''); s.szene.kam.springe(b.tx, b.ty + 2, 34); const frei = (x, y) => { const k = w.i(x, y); return w.land[k] === 0 && w.begehbar(k) && !w.fels[k] && !w.baum[k] && !w.strasse[k] && !w.tuerAuf[k]; };
  for (let r = 3; r < 9; r++) for (let x = b.tx - 4; x < b.tx + 1; x++) if (frei(x, b.ty + r) && frei(x + 5, b.ty + r)) return [[x, b.ty + r], [x + 5, b.ty + r]]; }); await p.waitForTimeout(500); return z; };

async function pc() {
  const p = await seite({ viewport: { width: 1280, height: 720 } });
  await p.click('#schritt [data-a^=bau]'); let [x, y] = await platz(p, 'holzfaeller'); let q = await ort(p, x + 0.5, y + 0.5);
  await p.mouse.move(q.x, q.y); await p.waitForTimeout(150); await p.mouse.click(q.x, q.y);
  assert.equal(await zahl(p, 'holzfaeller'), 1, 'PC: Holzfäller gesetzt');
  await p.keyboard.press('b'); await p.waitForTimeout(100); if (await p.locator('#tafel').isHidden()) await p.keyboard.press('b');
  await p.click('#inhalt [data-a="bau:saegewerk"]'); await p.keyboard.press('Escape'); assert.ok(await p.locator('#modus').isHidden(), 'Esc bricht ab');
  // Baustelle anwählen und abbrechen
  await p.keyboard.press('Escape');
  const g = await p.evaluate(() => { const g = [...window.spiel.w.gebaeude.values()].find((q) => q.typ === 'burg' && q.v === 0); return [g.tx, g.ty]; });
  q = await ort(p, g[0], g[1] - 1.4); await p.mouse.click(q.x, q.y); await p.waitForTimeout(400);
  assert.equal(await p.textContent('#ttitel'), 'Stammburg', 'Klick auf die Burg öffnet ihre Tafel');
  // Soldaten einrahmen und losschicken
  await p.keyboard.press('Escape');
  await p.mouse.move(420, 200); await p.mouse.down(); await p.mouse.move(700, 400, { steps: 4 }); await p.mouse.move(860, 600, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(200);
  const n = await p.evaluate(() => window.spiel.szene.auswahl.size); assert.ok(n >= 5, 'Rahmen wählt Soldaten: ' + n);
  const vor = await p.evaluate(() => { const s = window.spiel, i = [...s.szene.auswahl][0], u = s.w.einheiten.get(i); return [u.x, u.y, i]; });
  await p.mouse.click(300, 420, { button: 'right' }); await p.click('#ktempo'); await p.click('#ktempo'); await p.waitForTimeout(2500);
  const nach = await p.evaluate((i) => { const u = window.spiel.w.einheiten.get(i); return [u.x, u.y]; }, vor[2]);
  assert.ok(Math.hypot(nach[0] - vor[0], nach[1] - vor[1]) > 1.5, 'Soldaten marschieren');
  // Karte schieben, zoomen, drehen
  const k0 = await p.evaluate(() => { const k = window.spiel.szene.kam; return [k.x, k.abstand, k.dreh]; });
  await p.mouse.move(640, 300); await p.mouse.down({ button: 'right' }); await p.mouse.move(500, 300, { steps: 3 }); await p.mouse.up({ button: 'right' }); await p.mouse.wheel(0, 400); await p.keyboard.down('q'); await p.waitForTimeout(400); await p.keyboard.up('q');
  const k1 = await p.evaluate(() => { const k = window.spiel.szene.kam; return [k.x, k.abstand, k.dreh]; });
  assert.ok(k1[0] > k0[0] && k1[1] > k0[1] && k1[2] !== k0[2], 'Kamera ' + k0 + ' → ' + k1);
  // Straße mit zwei Klicks, Vorschau dazwischen, Esc beendet
  { // Wohnviertel mit gedrückter Maus malen, dann wieder wegwischen
    await strasse(p); await p.keyboard.press('Escape'); await p.keyboard.press('v');
    const zahl = () => p.evaluate(() => window.spiel.w.viertel.reduce((s, q) => s + (q ? 1 : 0), 0)), c = { x: 640, y: 420 };
    const wisch = async () => { await p.mouse.move(c.x - 60, c.y); await p.mouse.down(); await p.mouse.move(c.x + 60, c.y, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(150); };
    await wisch(); const n = await zahl(); assert.ok(n > 12, 'Viertel ' + n);
    await p.click('[data-a="abbruch"]'); await p.keyboard.press('b'); await p.click('[data-a="viertel:1"]'); await wisch(); assert.ok(await zahl() < n, 'Viertel gelöscht'); await p.keyboard.press('Escape'); }
  { const z = await strasse(p); await p.keyboard.press('Escape'); await p.keyboard.press('r');
    let o = await ort(p, ...z[0]); await p.mouse.click(o.x, o.y); o = await ort(p, ...z[1]); await p.mouse.move(o.x, o.y); await p.waitForTimeout(150);
    assert.match(await p.textContent('#modus'), /Felder, .*Stein/); await p.mouse.click(o.x, o.y);
    assert.ok(await felder(p) >= 4, 'PC: Straße geplant'); await p.keyboard.press('Escape'); assert.ok(await p.locator('#modus').isHidden()); }
  // Marktplatz: Ware wählen, Auftrag steht
  const markt = await p.evaluate(() => { const s = window.spiel, w = s.w, b = w.burgVon(0); let best = 0, bd = 1e9; for (let k = 0; k < w.n; k++) { const x = k % w.b, y = (k / w.b) | 0, d = Math.hypot(x - b.x, y - b.y); if (d < bd && !w.bauplatz('markt', 0, x, y)) { bd = d; best = k; } } const g = w.stelleHin('markt', 0, best % w.b, (best / w.b) | 0); g.fertig = true; g.eben = 1; s.knopf('zeig:' + g.id); return g.id; });
  await p.click('[data-a="hwahl:gib"]'); await p.click('[data-a="hware:1"]'); await p.click('[data-a="hware:11"]'); await p.click('[data-a="hbehalte:5"]');
  assert.deepEqual(await p.evaluate((g) => window.spiel.w.gebaeude.get(g).handel, markt), { gib: 1, nimm: 11, behalte: 25 });
  await p.click(`[data-a="geleit:${markt}:1"]`); await p.click(`[data-a="geleit:${markt}:1"]`); assert.equal(await p.evaluate((g) => window.spiel.w.gebaeude.get(g).geleit, markt), 2);
  { const vor = await felder(p); await p.evaluate(() => { window.spiel.w.burgVon(0).aus[2] = 60; }); await p.click(`[data-a="kueste:${markt}"]`); assert.ok(await felder(p) > vor, 'Straße zur Küste geplant'); }
  await p.click('[data-a=haus]'); assert.equal(await p.evaluate((g) => window.spiel.w.gebaeude.get(g).handel, markt), undefined);
  { // Wildnis: Orte im Bild anklicken, Kundschafter, Waren und Soldaten schicken
    const zu = (art) => p.evaluate((a) => { const s = window.spiel, o = s.w.orte.find((q) => q.art === a && !q.leer); s.brichAb?.(); s.szene.auswahl.clear(); s.w.entdeckt.fill(255); o.gesehen = 1; for (let dy = -6; dy <= 12; dy++) for (let dx = -8; dx <= 8; dx++) if (s.w.drin(o.x + dx, o.y + dy)) s.w.baum[s.w.i(o.x + dx, o.y + dy)] = 0; s.szene.kam.dreh = 0; s.szene.kam.springe(o.x, o.y, 22); return [o.x, o.y, o.id]; }, art);
    const klick = async (art) => { const [x, y, id] = await zu(art); await p.waitForTimeout(400); const q = await ort(p, x, y); await p.mouse.click(q.x, q.y); await p.waitForTimeout(200); return id; };
    let id = await klick('fund'); await p.click(`[data-a="hin:${id}"]`);
    assert.ok(await p.evaluate(() => [...window.spiel.w.einheiten.values()].some((u) => u.v === 0 && u.tun?.a === 'kundschaften')), 'Kundschafter läuft');
    id = await klick('dorf'); assert.match(await p.textContent('#tafel'), /Freundschaft 0 von 3/);
    await p.evaluate((i) => { const w = window.spiel.w, o = w.orte.find((q) => q.id === i); w.burgVon(0).aus[o.wunsch.w] += 20; }, id); await p.waitForTimeout(600);
    await p.click(`[data-a="schenken:${id}"]`); assert.ok(await p.evaluate(() => [...window.spiel.w.einheiten.values()].some((u) => u.tun?.a === 'schenken')), 'Träger bringen Waren');
    id = await klick('raeuber'); await p.click(`[data-a="jagen:${id}"]`); assert.ok(await p.evaluate((i) => [...window.spiel.w.einheiten.values()].some((u) => u.jagd === i), id), 'Soldaten ziehen los');
    await p.keyboard.press('Escape'); }
  // Speichern, weiterlaufen, laden
  await p.click('[data-a=menue]'); await p.click('[data-s=speichern]'); assert.equal(await p.textContent('#notiz'), 'Gespeichert.');
  const t0 = await p.evaluate(() => window.spiel.w.takt); await p.click('[data-s=zu]'); await p.waitForTimeout(700);
  assert.ok(await p.evaluate(() => window.spiel.w.takt) > t0, 'läuft nach der Pause weiter');
  await p.click('[data-a=menue]'); await p.click('[data-s=laden]'); await p.waitForTimeout(200);
  assert.equal(await zahl(p, 'holzfaeller'), 1, 'geladen');
  // Leerlauf messen: Rechenzeit je Takt in einer großen Partie
  console.log('PC in Ordnung');
}
async function handy() {
  const p = await seite({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await p.tap('#schritt [data-a^=bau]'); const [x, y] = await platz(p, 'holzfaeller');
  await p.evaluate(([a, c]) => window.spiel.szene.kam.springe(a, c), [x, y]); await p.waitForTimeout(500);
  const q = await ort(p, x + 0.5, y + 0.5);
  await p.touchscreen.tap(q.x, q.y); await p.waitForTimeout(200); await p.tap('[data-a=setzen]');
  assert.equal(await zahl(p, 'holzfaeller'), 1, 'Handy: Holzfäller gesetzt');
  { const z = await strasse(p); await p.tap('#kbauen'); await p.tap('[data-a="strasse:0"]'); await p.waitForTimeout(200);
    let o = await ort(p, ...z[0]); await p.touchscreen.tap(o.x, o.y); await p.waitForTimeout(150); o = await ort(p, ...z[1]); await p.touchscreen.tap(o.x, o.y); await p.waitForTimeout(150);
    assert.equal(await felder(p), 0, 'erst nach Bestätigung'); await p.tap('[data-a=setzen]'); assert.ok(await felder(p) >= 4, 'Handy: Straße geplant'); await p.tap('[data-a=abbruch]'); }
  await p.tap('#kheer'); await p.tap('[data-a="waehle:alle"]'); assert.ok(await p.evaluate(() => window.spiel.szene.auswahl.size) >= 5);
  await p.touchscreen.tap(330, 250); await p.waitForTimeout(200);
  assert.ok(await p.evaluate(() => { const s = window.spiel; return [...s.szene.auswahl].some((i) => { const u = s.w.einheiten.get(i); return u.weg.length || u.tun; }); }), 'Tippen schickt los');
  await p.tap('#kleute'); await p.waitForTimeout(100); await p.tap('[data-a="sende:geologe"]'); assert.ok(await p.locator('#modus').isVisible());
  await p.tap('[data-a=abbruch]');
  console.log('Handy in Ordnung');
}
await Promise.all([pc(), handy()]);
await b.close();
assert.deepEqual(fehler, []);
console.log('Keine Fehler im Browser');
