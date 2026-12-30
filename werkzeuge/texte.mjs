// Sammelt alle deutschen Texte aus src/pixel ein. Aufruf: node werkzeuge/texte.mjs [liste.json]
// Zeigt, was in den Sprachtafeln fehlt, und schreibt auf Wunsch die Liste der fehlenden Texte.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { saetze } from '../src/pixel/sprache.ts';
const ZAHL = /\d{1,3}(?: \d{3})+(?!\d)|\d+(?:,\d+)?(?: (?:Tsd|Mio|Mrd|Bio|Brd|Trio|Trd|Quadrd|Quad|Quint)\.)?/g;
/** Alle Zeichenketten eines Quelltexts, Lücken in Vorlagen als Marke */
export function ketten(q) {
  const aus = []; let i = 0;
  const code = (ende) => { // liest Programmtext bis zur schließenden Klammer einer Vorlage
    let tiefe = 0, letztes = '';
    while (i < q.length) {
      const c = q[i];
      if (c === '/' && q[i + 1] === '/') { while (i < q.length && q[i] !== '\n') i++; continue; }
      if (c === '/' && q[i + 1] === '*') { i = q.indexOf('*/', i) + 2; continue; }
      if (c === "'" || c === '"') { let t = ''; i++; while (q[i] !== c) { if (q[i] === '\\') { t += q[i + 1] === 'n' ? '\n' : q[i + 1] === 'u' ? '' : q[i + 1]; i += 2; } else t += q[i++]; } i++; const vor = q.slice(Math.max(0, i - t.length - 12), i - t.length - 2); if (!/from\s*$/.test(vor)) aus.push([t, false]); letztes = 'x'; continue; }
      if (c === '`') { i++; vorlage(); letztes = 'x'; continue; }
      if (c === '!' && /[\w)\]]/.test(letztes) && q[i + 1] !== '=') { i++; continue; } // „x[i]! / 2“: Das ! gehört zum Wert davor, danach wird geteilt
      if (c === '/' && !/[\w)\]]/.test(letztes)) { i++; let k = false; while (q[i] !== '/' || k) { if (i >= q.length) throw new Error('Suchmuster ohne Ende'); if (q[i] === '\\') i++; else if (q[i] === '[') k = true; else if (q[i] === ']') k = false; i++; } i++; while (/[a-z]/.test(q[i])) i++; letztes = 'x'; continue; }
      if (c === '{') tiefe++; else if (c === '}') { if (!tiefe && ende) { i++; return; } tiefe--; }
      if (!/\s/.test(c)) letztes = c; i++;
    }
  };
  const vorlage = () => { let t = ''; while (q[i] !== '`') { if (q[i] === '\\') { t += q[i + 1]; i += 2; } else if (q[i] === '$' && q[i + 1] === '{') { i += 2; code(true); t += '\u0001'; } else t += q[i++]; } i++; aus.push([t, false]); };
  code(false); return aus;
}
export function sammle() {
  const alle = new Map();
  const nimm = (roh, datei, sicher) => {
    for (const s of saetze(roh.replace(/\s+/g, ' ').trim())) {
      let k = s.trim(), n = 0; k = k.replace(ZAHL, '\u0001'); k = k.replace(/\u0001/g, () => `{${n++}}`).trim(); const wort = k.replace(/\{\d+\}/g, '');
      if (!/[A-Za-zÄÖÜäöüß]{2}/.test(wort) || /[<>=;#_\\\[\]$]|\w\(|^[.\/]|https?:|\w\.\w|[a-z][A-Z]/.test(wort)) continue;
      if (!sicher && !/[A-ZÄÖÜ]/.test(wort) && (!/ /.test(wort.trim()) || !/[a-zäöüß]{4}/.test(wort))) continue;
      if (/^(?:Pixel|monospace|Arrow\w+|Key\w|Space|Escape|Digit|Enter|Shift|TEXTAREA|INPUT)\b/.test(wort) || /\d*px\b|\bvar\(|deg\b/.test(wort)) continue;
      if (!alle.has(k)) alle.set(k, datei);
    }
  };
  const zerlege = (t, datei, html) => { for (const m of t.matchAll(/(?:title|aria-label|placeholder)="([^"]*)"/g)) nimm(m[1], datei, true); if (html || /<[a-z\/]/.test(t)) { for (const q of t.replace(/<!--.*?-->/g, '').replace(/^[^<]*>/, (g) => (/[="]/.test(g) ? '\u0002' : g)).split(/<[^<>]*(?:>|$)/)) nimm(q, datei, true); } else nimm(t, datei, false); };
  for (const f of readdirSync('src/pixel').filter((q) => q.endsWith('.ts') && !['sprache.ts', 'musik.ts', 'baustil.ts', 'vitrinenbild.ts'].includes(q)).sort()) {
    for (const [text, html] of ketten(readFileSync('src/pixel/' + f, 'utf8'))) zerlege(text, f, html);
  }
  // Sätze, die erst im Spiel aus Teilen entstehen
  for (const k of Object.values(JSON.parse(readFileSync('src/pixel/texte/zusatz.json', 'utf8'))).flat()) if (!alle.has(k)) alle.set(k, 'zusatz');
  return alle;
}
if (process.argv[1]?.endsWith('texte.mjs')) {
  const alle = sammle();
  console.log(`${alle.size} Texte, ${[...alle.keys()].join('').length} Zeichen`); const fehlt = {};
  for (const l of ['en', 'es', 'fr']) { const t = (await import(`../src/pixel/texte/${l}.ts`))[l.toUpperCase()], o = [...alle.keys()].filter((k) => !(k in t)); console.log(`${l}: ${o.length} fehlen, ${Object.keys(t).filter((k) => !alle.has(k)).length} überflüssig`); for (const k of o) fehlt[k] = alle.get(k); }
  if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(fehlt, null, 1));
}
