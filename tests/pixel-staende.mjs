// Lädt Zwischenstände einer ganzen Reise und sucht auf jeder Seite nach Anzeigefehlern: rohe Kommazahlen, NaN, leere Sätze, fehlende Übersetzungen, abgeschnittener Text, Tafeln übereinander, verdeckte Knöpfe.
// npm run build && node tests/pixel-staende.mjs        Kurz: fünf Stände aus tests/staende.json (Minute der Reise: gepackter Stand), jede Größe, die Sprachen reihum
// node tests/pixel-staende.mjs <Ordner> [Namen]         Gründlich: jeder Stand st-*.txt im Ordner in allen Sprachen und Größen
import { createRequire } from 'node:module'; import assert from 'node:assert/strict'; import { readFileSync, readdirSync } from 'node:fs'; import { gunzipSync } from 'node:zlib';
import { GAESTE } from '../src/pixel/gast.ts'; import { GEGNER } from '../src/pixel/gegner.ts'; import { FAELLE } from '../src/pixel/reich.ts';
const { chromium } = createRequire(import.meta.url)('playwright');
const ordner = process.argv[2], teil = process.argv[3] ?? '', SPRACHEN = ['de', 'en', 'es', 'fr'], GROESSEN = [[1180, 820], [820, 1180], [694, 820], [507, 820]];
const staende = ordner ? readdirSync(ordner).filter((f) => /^st-.*\.txt$/.test(f) && new RegExp(`^st-(${teil || '.*'})\\.txt$`).test(f)).map((f) => [f.slice(3, -4), readFileSync(`${ordner}/${f}`, 'utf8')]) : Object.entries(JSON.parse(readFileSync(new URL('staende.json', import.meta.url), 'utf8'))).map(([n, t]) => [n, gunzipSync(Buffer.from(t, 'base64')).toString()]);

/** Läuft im Browser: legt window.suche an */
function werkzeug(liste) {
  const $ = (q) => [...document.querySelectorAll(q)], TAFELN = '#ziel > *, #lage > *, #haus > *, #fall > *, #unheil > *, #fahnen > *, #landknopf';
  const leinwand = new Set(), malt = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (t, ...r) { leinwand.add(String(t)); return malt.call(this, t, ...r); };
  let funde = [], wo = '', sprache = 'de'; const bekannt = new Set();
  const melde = (art, was, bei = '') => { const k = `${art}: ${was}`; if (!bekannt.has(k + bei + wo.split(' ')[2])) { bekannt.add(k + bei + wo.split(' ')[2]); funde.push(`${wo}${bei && ` „${bei}“`} | ${k}`); } };
  const nenne = (e) => { const l = []; for (let q = e; q && q !== document.body && l.length < 3; q = q.parentElement) l.unshift(q.id ? '#' + q.id : q.localName + (typeof q.className === 'string' && q.className ? '.' + q.className.trim().split(/\s+/).join('.') : '')); return l.join(' '); };
  /** Was in keinem Text stehen darf */
  const lies = (t, e) => {
    const ort = e ? nenne(e) : 'Leinwand', s = t.replace(/\s+/g, ' ').trim(); if (!s) return;
    if (/\d[.,]\d{4,}|\d\.\d{1,2}(?![\d.])|\de[+-]?\d/.test(sprache === 'en' ? s.replace(/(\d)\.(\d{1,2})(?!\d)/g, '$1$2') : s)) melde('rohe Zahl', `${s.slice(0, 90)} (${ort})`);
    if (/\bNaN\b|\bundefined\b|\bnull\b|\[object|Infinity|\{\d*\}|\$\{|\btrue\b|\bfalse\b/.test(s)) melde('Unsinn', `${s.slice(0, 90)} (${ort})`);
    if (sprache !== 'de' && !e?.closest('[data-roh], #sprachwahl, .sprachen, .chronik') && /[äß„]|\b(und|der|die|das|nicht|noch|dein|deine|mit|für|auf|ist|Stufe|von|Häuser|Leute)\b/.test(s.replace('Krähenfels', '').replace(/\bdie\b(?= )/g, sprache === 'en' ? '' : 'die'))) melde('deutsch', `${s.slice(0, 90)} (${ort})`);
  };
  /** Bleibt in einem Satz eine Lücke? Dafür zählt der ganze Absatz, Bilder darin gelten als Wort */
  const luecke = (e) => { const s = [...function* geh(n) { for (const c of n.childNodes) if (c.nodeType === 3) yield c.nodeValue; else if (c.nodeType === 1) { if (/^(IMG|BUTTON|DL|UL)$/.test(c.nodeName)) yield ' # '; else if (c.nodeName === 'BR') yield '\n'; else yield* geh(c); } }(e)].join('').replace(/[ \u00a0]+/g, ' ').trim(); if (/(?<!\.)\.\.(?!\.)|[,;:] ?[.,;:]|\( ?\)|[„“«] ?[”“»]|[:,]$|^[.,;:]|[!?]\.|\b(\p{L}{2,}) \1\b/u.test(s)) melde('Lücke im Satz', `${s.slice(0, 120)} (${nenne(e)})`); };
  const zuSehen = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
  /** Ragt Text aus seinem Kasten, wird er abgeschnitten, liegt er auf anderem Text? */
  const messe = (wurzel) => {
    const lauf = document.createTreeWalker(wurzel, NodeFilter.SHOW_TEXT), alle = [], stil = new Map(), S = (e) => { let q = stil.get(e); if (!q) stil.set(e, q = getComputedStyle(e)); return q; };
    for (let n = lauf.nextNode(); n; n = lauf.nextNode()) {
      const e = n.parentElement; if (!n.nodeValue.trim() || /^(SCRIPT|STYLE|TEXTAREA)$/.test(e.nodeName) || e.closest('.wort, [aria-hidden=true] canvas')) continue; const b = document.createRange(); b.selectNodeContents(n); const rs = [...b.getClientRects()].filter((r) => r.width > 1 && r.height > 1); if (!rs.length || S(e).visibility === 'hidden') continue;
      lies(n.nodeValue, e); const text = n.nodeValue.trim().slice(0, 60); let kasten = false, rollt = false, unsichtbar = false, grund = null;
      for (let a = e; a && a !== document.documentElement; a = a.parentElement) {
        const s = S(a), r = a.getBoundingClientRect(), zuX = s.overflowX !== 'visible', zuY = s.overflowY !== 'visible'; if (s.opacity === '0') { unsichtbar = true; break; }
        const rx = Math.max(...rs.map((q) => Math.max(q.right - r.right, r.left - q.left))), ry = Math.max(...rs.map((q) => Math.max(q.bottom - r.bottom, r.top - q.top)));
        if (a === document.body) { if (!rollt && (Math.max(...rs.map((q) => Math.max(q.right - innerWidth, -q.left))) > 1 || Math.max(...rs.map((q) => Math.max(q.bottom - innerHeight, -q.top))) > 3)) melde('außerhalb', nenne(e), text); break; }
        if (zuX && rx > 1 && !(rollt && a.id === 'inhalt')) melde('abgeschnitten', nenne(e), `${text} ${Math.round(rx)}`); if (zuY && s.overflowY === 'hidden' && ry > 4 && !rollt) melde('abgeschnitten unten', nenne(e), `${text} ${Math.round(ry)}`); if (/auto|scroll/.test(s.overflowY)) rollt = true;
        if (!kasten && (s.borderImageSource !== 'none' || s.backgroundColor !== 'rgba(0, 0, 0, 0)' || s.backgroundImage !== 'none')) { kasten = true; grund = a; if (rx > 1 || (ry > 4 && !/auto|scroll/.test(s.overflowY))) melde('ragt heraus', `${nenne(e)} aus ${nenne(a)}`, `${text} ${Math.round(rx)}/${Math.round(ry)}`); }
        if (s.position === 'fixed') { if (!rollt && Math.max(...rs.map((q) => Math.max(q.right - innerWidth, -q.left, q.bottom - innerHeight, -q.top))) > 3) melde('außerhalb', nenne(e), text); break; }
      }
      if (!unsichtbar) for (const r of rs) alle.push([r, text, e, grund]);
    }
    for (let i = 0; i < alle.length; i++) for (let j = i + 1; j < alle.length; j++) { const [a, t, e, g] = alle[i], [c, u, f, h] = alle[j]; if (e === f || g !== h) continue; const x = Math.min(a.right, c.right) - Math.max(a.left, c.left), y = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top); if (x > 3 && y > 7) melde('Text auf Text', `${nenne(e)} / ${nenne(f)}`, `${t} / ${u}`); }
    for (const e of wurzel.querySelectorAll('p, li, dd, h1, h2, h3')) if (e.getClientRects().length && !e.closest('[data-roh]')) luecke(e);
    for (const e of wurzel.querySelectorAll?.('[title], [aria-label], [alt], [placeholder]') ?? []) for (const a of ['title', 'aria-label', 'alt', 'placeholder']) { const v = e.getAttribute(a); if (v) lies(v, e); }
  };
  /** Kommt man an jeden Knopf heran? */
  const taste = async (wurzel, nochmal = true) => { for (const b of wurzel.querySelectorAll('button, input, textarea')) { if (!zuSehen(b) || b.closest('.mengen')) continue; b.scrollIntoView({ block: 'center', inline: 'nearest' }); const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, q = document.elementFromPoint(x, y); if (!q || (!b.contains(q) && !b.closest('.fahne')?.contains(q))) { if (nochmal) { await new Promise((r) => setTimeout(r, 60)); return taste(wurzel, false); } melde('Knopf verdeckt', `${nenne(b)} durch ${q ? nenne(q.closest('.tafel, .karte, button') ?? q) : 'den Rand'}`, (b.getAttribute('aria-label') ?? b.textContent).trim().slice(0, 40)); } } };
  const tafeln = () => { const l = $(TAFELN).filter(zuSehen).map((e) => [e, e.getBoundingClientRect()]), B = document.getElementById('buehne').getBoundingClientRect(); l.forEach(([e, a], i) => { if (a.left < B.left - 2 || a.right > B.right + 2 || a.top < B.top - 2 || a.bottom > B.bottom + 2) melde('Tafel ragt hinaus', nenne(e), [a.left - B.left, B.right - a.right, a.top - B.top, B.bottom - a.bottom].map(Math.round).join()); for (const [f, c] of l.slice(i + 1)) { const x = Math.min(a.right, c.right) - Math.max(a.left, c.left), y = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top); if (x > 2 && y > 2) melde('Tafeln übereinander', `${nenne(e)} / ${nenne(f)}`, `${Math.round(x)}x${Math.round(y)}`); } }); };
  const fehlend = () => { for (const t of sprachen.fehlt) if (t.length > 1) melde('ohne Übersetzung', t.slice(0, 120)); sprachen.fehlt.clear(); };
  const bild = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  /** Karten bekommen ihre Höhe oft erst vom Bild darin */
  const geladen = () => Promise.all([...document.images].filter((q) => !q.complete).map((q) => new Promise((r) => { q.addEventListener('load', r); q.addEventListener('error', r); setTimeout(r, 500); })));
  const DIALOG = () => document.getElementById('dialog');
  const dialog = async (name, seiten = false) => { if (DIALOG().className !== 'auf') return; const vor = wo; wo += ' > ' + name; await geladen(); messe(DIALOG()); await taste(DIALOG()); if (seiten) for (let i = 0; i < 8; i++) { const b = DIALOG().querySelector(`[data-w=seite${i}]`); if (b) { b.click(); messe(DIALOG()); await taste(DIALOG()); } } wo = vor; const zu = DIALOG().querySelector('[data-w=nein], [data-w=heim]') ?? DIALOG().querySelector('.mitte:last-child [data-w]'); zu?.click(); if (DIALOG().className === 'auf') { DIALOG().className = ''; DIALOG().innerHTML = ''; for (const e of document.body.children) e.inert = false; } };
  const druecke = (q) => { const e = typeof q === 'string' ? document.querySelector(q) : q; if (!e || e.disabled) return false; e.click(); zeige(); return true; };
  const rund = async (r) => { // eine Seite im Menü mit allen Unterseiten
    const I = document.getElementById('inhalt'), schau = async () => { await geladen(); messe(I); await taste(I); fehlend(); }; await schau(); const weg = async (attr) => { for (const v of [...new Set($(`#inhalt [${attr}]`).map((e) => e.getAttribute(attr)))]) { const vor = wo; wo += `/${v}`; if (druecke(`#inhalt [${attr}="${CSS.escape(v).replace(/\\/g, '\\')}"]`)) { await geladen(); messe(I); fehlend(); if (attr === 'data-buch') { await taste(I); for (const a of ['data-wand', 'data-erfolg', 'data-ruinwahl']) await weg(a); for (const b of $('#inhalt [data-freundbuch]').slice(0, 3)) { b.click(); await dialog('Freundbuch'); } } } wo = vor; } };
    for (const a of ['data-buch', 'data-insel', 'data-prov', 'data-tisch', ...(r === 'erfolge' ? [] : ['data-wand']), 'data-menge']) await weg(a); if ($('#inhalt [data-tu=chronik]')[0]) { druecke('#inhalt [data-tu=chronik]'); messe(I); druecke('#inhalt [data-tu=chronik]'); }
    for (const k of $('#inhalt .karte[data-art], #inhalt .karte[title]')) { if (!k.isConnected) continue; const vor = wo; wo += `/Tipp ${k.dataset.art ?? k.title.slice(0, 20)}`; k.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true })); k.click(); zeige(); const t = document.getElementById('tipp'); if (t.className) messe(t); k.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true })); wo = vor; } document.body.click(); zeige();
    for (const tu of ['neu', 'optionen', 'loeschen', 'reisebuch', 'fahr']) for (const b of $(`#inhalt [data-tu=${tu}]:not(:disabled)`).slice(0, 1)) { b.click(); await dialog(tu, true); } for (const b of $('#inhalt [data-pruef]:not(:disabled), #inhalt [data-tu=pruefungen], #inhalt [data-tu=tisch]')) { b.click(); await dialog('Prüfung', true); } fehlend();
  };
  /** Was im geladenen Stand gerade nicht los ist, aber jederzeit kommen kann: Kampf, Unheil, Besuch, Begebenheit, Schaden */
  let runde = 0;
  const lagen = async (kopf) => {
    const s = spiel, z = s.z, vorher = { kampf: z.kampf, unheil: z.unheil, gast: z.gast, fall: z.fall, kaputt: z.kaputt, lehre: z.lehre }, frei = { kampf: null, unheil: null, gast: null, fall: null, kaputt: {}, lehre: false }, B = document.getElementById('buehne'), dreh = (l) => l[runde % l.length];
    const schau = async (was, neu) => { Object.assign(z, frei, neu); wo = `${kopf} Lage ${was}`; zeige(); zeige(); tafeln(); messe(B); await taste(B); fehlend(); };
    const nr = liste.gegner.map((ort, i) => [ort, i]).filter(([ort]) => ort === (z.feld ? 'fest' : z.insel)).map(([, i]) => i), n = nr.length ? dreh(nr) : 0, k = { nr: n, tobt: false, leben: s.wesenLeben(n) * 0.6, weg: 0.5, burg: s.burgMax() * 0.7, aus: false, dinge: [], naechst: 1e9, a: 0 }, ziele = z.haeuser.slice(0, 4).map((h) => h.id), u = (id, vor) => ({ id, stufe: 3, ab: z.zeit + vor, bis: z.zeit + vor + 45, kraft: 1, hilf: 0, ziele });
    if (!z.pruef) { await schau('Wesen lauert', { kampf: k }); await schau('Kampf', { kampf: { ...k, tobt: true } }); if (!z.kampf.aus) await schau('Angriff', { kampf: { ...k, tobt: true, dinge: [{ a: 0, x: 44, y: 45, n: 1, ab: z.zeit, bis: z.zeit + 99 }] } }); }
    const id = dreh(['brand', 'raub', 'flut']); await schau(`${id} droht`, { unheil: u(id, 200) }); await schau(`${id} tobt`, { unheil: u(id, -1) }); await schau('Schaden', { kaputt: Object.fromEntries(ziele.map((q) => [q, z.zeit + 300])) });
    for (const l of [liste.gaeste, [liste.gaeste[0]]]) await schau('Gast ' + dreh(l), { gast: { id: dreh(l), ab: z.zeit, von: 0, n: 12345678, x: 45, y: 45 } }); for (const l of [liste.faelle, [liste.faelle[0]]]) await schau('Fall ' + dreh(l), { fall: { id: dreh(l), bis: z.zeit + 60 } });
    Object.assign(z, vorher); zeige(); runde++;
  };
  /** Startmenü oder ein Dialog, der schon offen ist: der Bericht nach der Rückkehr */
  window.sucheVorn = async (name, sp) => { funde = []; sprache = sp; wo = name; await bild(); const D = DIALOG(); if (D.className === 'auf') { messe(D); await taste(D); } else { const T = document.getElementById('titel'); messe(T); await taste(T); } fehlend(); return funde; };
  window.suche = async (name, sp) => {
    funde = []; sprache = sp; if (document.documentElement.lang !== sp) sprachen.stelle(sp); sprachen.fehlt.clear(); lage.wahl = null; lage.ruine = false; document.getElementById('meldungen').innerHTML = ''; zeige(); const kopf = wo = name; await bild(); malen(); await new Promise((r) => setTimeout(r, 120));
    tafeln(); messe(document.getElementById('buehne')); await taste(document.getElementById('buehne')); messe(document.getElementById('oben'));
    for (const g of $('#oben [data-gruppe]').map((e) => e.dataset.gruppe)) { wo = `${kopf} Waren ${g}`; druecke(`[data-gruppe="${g}"]`); messe(document.getElementById('oben')); druecke(`[data-gruppe="${g}"]`); }
    for (const f of $('#fahnen [data-fahne]').map((e) => e.dataset.fahne)) { wo = `${kopf} Fahne ${f}`; if (druecke(`[data-fahne="${f}"]`)) { zeige(); tafeln(); messe(document.getElementById('buehne')); await taste(document.getElementById('buehne')); } fehlend(); }
    wo = `${kopf} Fest`; if (druecke('[data-tu=fest]')) await dialog('Fest'); fehlend(); await lagen(kopf); leinwand.clear(); // bis hier schwebten noch Zahlen in der vorigen Sprache
   
    for (const h of new Map(spiel.z.haeuser.map((h) => [h.typ, h])).values()) { wo = `${kopf} Haus ${h.typ}`; lage.wahl = h; zeige(); zeige(); tafeln(); messe(document.getElementById('buehne')); await taste(document.getElementById('buehne')); fehlend(); } lage.wahl = null;
    if (spiel.z.ruine) { wo = `${kopf} Ruine`; lage.ruine = true; zeige(); zeige(); tafeln(); messe(document.getElementById('buehne')); await taste(document.getElementById('buehne')); for (const w of $('#haus [data-ruinwahl]').map((e) => e.dataset.ruinwahl)) { druecke(`[data-ruinwahl="${w}"]`); messe(document.getElementById('haus')); } fehlend(); lage.ruine = false; zeige(); }
    for (const r of $('#reiter [data-reiter]').map((e) => e.dataset.reiter)) { wo = `${kopf} ${r}`; druecke(`[data-reiter=${r}]`); await geladen(); messe(document.getElementById('rechts')); await rund(r); await taste(document.getElementById('leiste')); }
    for (const [art, tu] of [['Wissen', 'baum'], ['Erbe', 'erinnerung']]) { druecke(`[data-reiter=${tu === 'baum' ? 'forschung' : 'grenze'}]`); if (!druecke(`#inhalt [data-tu=${tu}]`)) continue; await bild(); const B = document.getElementById('baumtafel'); wo = `${kopf} Baum ${art}`; messe(B); await taste(B); for (const id of $('#baumtafel [data-ast]').map((e) => e.dataset.ast)) { wo = `${kopf} Baum ${art}/${id}`; document.querySelector(`[data-ast="${id}"]`)?.dispatchEvent(new PointerEvent('pointerover', { bubbles: true })); await new Promise((r) => requestAnimationFrame(r)); messe(B); } fehlend(); document.querySelector('[data-tu=baumzu]')?.click(); await bild(); }
    wo = `${kopf} Karte`; const war = welt.schilder; welt.schilder = true; malen(); await bild(); welt.schilder = war; for (const t of leinwand) lies(t); leinwand.clear(); fehlend(); druecke('[data-reiter=bauen]'); return funde;
  };
}
const lang = (l, t) => [...l].sort((a, b) => t(b).length - t(a).length).map((q) => q.id), liste = { gegner: GEGNER.map((g) => g.ort), gaeste: lang(GAESTE, (g) => g.text + g.bitte), faelle: lang(FAELLE, (f) => f.text + f.a.knopf + f.b.knopf) };
const b = await chromium.launch(), funde = new Map(), beginn = Date.now();
const merke = (l) => { for (const f of l) { const [wo, ...was] = f.split(' | '), k = was.join(' | '); const e = funde.get(k) ?? []; e.push(wo); funde.set(k, e); } };
/** Ein Stand wird über „Text laden“ geöffnet, danach einmal als Rückkehr nach acht Stunden */
async function seite() { const p = await (await b.newContext({ locale: 'de-DE', reducedMotion: 'reduce', viewport: { width: 1180, height: 820 } })).newPage(); p.setDefaultTimeout(20000); p.on('pageerror', (e) => merke([`Seite | Absturz: ${e.message}`])); await p.addInitScript(() => { localStorage.clear?.(); }); await p.goto('file://' + process.cwd() + '/dist/index.html?pruefen'); await p.evaluate(werkzeug, liste); return p; }
const schlange = ordner ? staende.flatMap(([n, t]) => SPRACHEN.map((sp) => [n, t, GROESSEN.map((g) => [sp, ...g])])) : staende.map(([n, t], i) => [n, t, GROESSEN.map((g, j) => [SPRACHEN[(i + j + 2) % 4], ...g])]).reverse(); let i = 0;
await Promise.all(Array.from({ length: 2 }, async () => { for (;;) { const a = schlange[i++]; if (!a) return; const [n, t, wege] = a, sp = wege.at(-1)[0], p = await seite();
  await p.click('[data-m=neu]'); await p.click('[data-w=los]'); await p.click('[data-reiter=menue]'); await p.fill('#text', t); await p.click('[data-tu=laden]'); await p.waitForTimeout(100);
  for (const [sp, w, h] of wege) { await p.setViewportSize({ width: w, height: h }); merke(await p.evaluate(([a, sp]) => suche(a, sp), [`${n} ${sp} ${w}`, sp])); }
  // Zurück nach acht Stunden: über das Startmenü, mit vorgestellter Uhr
  await p.evaluate(() => { document.querySelector('[data-reiter=menue]').click(); zeige(); document.querySelector('[data-tu=titel]').click(); const jetzt = Date.now; Date.now = () => jetzt() + 8 * 3600e3; });
  for (const wo of ['Startmenü', 'Rückkehr']) { if (wo === 'Rückkehr') { await p.evaluate(() => document.querySelector('[data-m=weiter]').click()); await p.waitForFunction(() => document.getElementById('dialog').className === 'auf'); } for (const [, w, h] of wege) { await p.setViewportSize({ width: w, height: h }); merke(await p.evaluate(([a, sp]) => sucheVorn(a, sp), [`${n} ${sp} ${w} ${wo}`, sp])); } }
  console.log(`${funde.size ? '    ' : 'ok  '}Minute ${n}: ${wege.map(([l, w]) => `${l} ${w}`).join(', ')}, nach ${((Date.now() - beginn) / 1000).toFixed(0)} s${funde.size ? `, bisher ${funde.size} Funde` : ''}`); await p.context().close(); } }));
const zeige = () => { for (const [k, l] of [...funde].sort()) console.log(`${k}   [${l.length}: ${l.slice(0, 3).join('; ')}]`); }; await b.close(); zeige(); assert.equal(funde.size, 0, `${funde.size} Anzeigefehler`); console.log('Zwischenstände in Ordnung');
