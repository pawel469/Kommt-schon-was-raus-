// Prüft alles auf einmal: Typen, Bau, alle Tests, alle Browserprüfungen. Endet nur mit 0, wenn wirklich alles stimmt.
// Aufruf: node werkzeuge/pruefen.mjs [Teile …] [--zugleich=1 bis 4]   Teile sind Stücke von Namen, etwa: typen herberge pixel-neues
import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
process.chdir(new URL('..', import.meta.url).pathname);
const args = process.argv.slice(2), wahl = args.filter((a) => !a.startsWith('--')), GRENZE = 15 * 60e3, UHR = 'dist/pruefzeiten.json';
const zugleich = Math.max(1, Math.min(4, +(args.find((a) => a.startsWith('--zugleich='))?.split('=')[1] ?? Math.min(4, cpus().length)) || 1));
const fremd = args.find((a) => a.startsWith('--') && !/^--zugleich=[1-4]$/.test(a)); if (fremd) { console.log(`Unbekannt: ${fremd}`); process.exit(2); }
let browser = process.env.NODE_PATH; if (!browser) try { browser = execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim(); } catch { /* dann meldet sich die Browserprüfung selbst */ }
const umfeld = { ...process.env, NODE_PATH: browser ?? '', NO_COLOR: '1', FORCE_COLOR: '0' }; delete umfeld.NODE_TEST_CONTEXT;
let zeiten = {}; try { zeiten = JSON.parse(readFileSync(UHR, 'utf8')); } catch { /* beim ersten Mal zählt die Dateigröße */ }

// Was zu tun ist. Neue Dateien in tests/ kommen von selbst dazu
const dateien = readdirSync('tests'), teile = [
  { name: 'typen', art: 'typen', was: ['node_modules/typescript/bin/tsc', '--noEmit'] },
  { name: 'bau', art: 'bau', was: ['werkzeuge/bauen.mjs'] },
  ...dateien.filter((f) => f.endsWith('.test.ts')).map((f) => ({ name: f.slice(0, -3), art: 'test', was: ['--test', '--test-reporter=spec', 'tests/' + f] })),
  ...dateien.filter((f) => f.endsWith('.mjs') && /chromium/.test(readFileSync('tests/' + f, 'utf8'))).map((f) => ({ name: f.slice(0, -4), art: 'browser', was: ['tests/' + f] })),
];
const unklar = wahl.filter((w) => !teile.some((t) => t.name.includes(w))); if (unklar.length) { console.log(`Kein Teil heißt so: ${unklar.join(', ')}`); process.exit(2); }
let offen = wahl.length ? teile.filter((t) => wahl.some((w) => t.name.includes(w))) : teile;
if (offen.some((t) => t.art === 'browser') && !offen.some((t) => t.art === 'bau')) offen.unshift(teile[1]); // der Browser prüft immer den heutigen Stand
const dauer = (t) => zeiten[t.name] ?? statSync(t.was.at(-1).startsWith('tests/') ? t.was.at(-1) : 'package.json').size;
offen = offen.sort((a, b) => (b.art === 'bau') - (a.art === 'bau') || (b.art === 'typen') - (a.art === 'typen') || dauer(b) - dauer(a)); // Langes zuerst, dann wartet am Ende niemand

const laufend = new Set(), rot = [], beginn = Date.now(), alle = offen.length; let gebaut = !offen.some((t) => t.art === 'bau'), fertig = 0;
const beende = (k) => { try { process.kill(-k.pid, 'SIGKILL'); } catch { /* schon weg */ } };
for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => { laufend.forEach(beende); process.exit(1); });
/** Die Zeilen, auf die es ankommt: ohne Innereien von Node, gekürzt */
const wichtig = (t, text) => {
  let z = text.split('\n'); const ab = z.findIndex((q) => /failing tests:/.test(q)); if (t.art === 'test' && ab >= 0) z = z.slice(ab + 1);
  z = z.filter((q) => q.trim() && !/^\s*at .*(node:internal|node_modules)|^\s*ok {2}|^\s*✔|^\s*ℹ|^Node\.js v/.test(q)).map((q) => (q.length > 260 ? q.slice(0, 260) + ' …' : q));
  if (t.art === 'browser') { const o = text.split('\n').filter((q) => /^ok {2}/.test(q)).at(-1); z.unshift(o ? `zuletzt gelungen: ${o.slice(4)}` : 'schon vor dem ersten Schritt gescheitert'); }
  return z.length > 40 ? [...z.slice(0, 40), `… ${z.length - 40} weitere Zeilen`] : z;
};
const zeile = (gut, t, sek, mehr) => console.log(`${gut ? 'ok    ' : 'FEHLER'}  ${t.name.padEnd(20)} ${sek.toFixed(1).padStart(6)} s  ${mehr}`);
function starte(t) {
  const k = spawn(process.execPath, t.was, { env: umfeld, detached: true, stdio: ['ignore', 'pipe', 'pipe'] }), ab = Date.now(); let text = '', zuLang = false; laufend.add(k);
  k.stdout.setEncoding('utf8').on('data', (d) => { text += d; }); k.stderr.setEncoding('utf8').on('data', (d) => { text += d; });
  const uhr = setTimeout(() => { zuLang = true; beende(k); }, GRENZE);
  k.on('close', (code, signal) => {
    clearTimeout(uhr); laufend.delete(k); beende(k); fertig++; const sek = (Date.now() - ab) / 1000, zahl = (w) => +(text.match(new RegExp(`^ℹ ${w} (\\d+)`, 'm'))?.[1] ?? 0);
    let grund = zuLang ? `nach ${GRENZE / 60e3} Minuten abgebrochen` : signal ? `beendet durch ${signal}` : code ? `Ende mit ${code}` : '';
    if (!grund && t.art === 'test') { if (!zahl('pass')) grund = 'kein einziger Test gelaufen'; else if (zahl('skipped') + zahl('todo') + zahl('cancelled')) grund = 'Tests ausgelassen'; }
    const n = t.art === 'test' ? `${zahl('pass')} von ${zahl('tests')} Tests` : t.art === 'browser' ? `${text.match(/^ok {2}/gm)?.length ?? 0} Schritte` : t.art === 'bau' ? text.trim().split('\n').join(', ') : '';
    zeile(!grund, t, sek, grund ? grund : n); if (grund) { rot.push(t.name); for (const q of wichtig(t, text)) console.log('        ' + q); } else zeiten[t.name] = Math.round(sek * 1e5); // Dauer zählt wie eine große Datei
    if (t.art === 'bau') { gebaut = true; if (grund) { const weg = offen.filter((q) => q.art === 'browser'); offen = offen.filter((q) => q.art !== 'browser'); for (const q of weg) { rot.push(q.name); zeile(false, q, 0, 'nicht geprüft, weil der Bau scheitert'); } } }
    weiter();
  });
}
function weiter() {
  while (laufend.size < zugleich) { const i = offen.findIndex((t) => t.art !== 'browser' || gebaut); if (i < 0) break; starte(offen.splice(i, 1)[0]); }
  if (laufend.size || offen.length) return;
  try { mkdirSync('dist', { recursive: true }); writeFileSync(UHR, JSON.stringify(zeiten)); } catch { /* nur für die Reihenfolge beim nächsten Mal */ }
  console.log(`${rot.length ? `NICHT in Ordnung: ${rot.join(', ')}` : `Alles in Ordnung, ${alle} Teile`}  (${((Date.now() - beginn) / 1000).toFixed(0)} s, ${zugleich} zugleich)`); process.exit(rot.length || fertig < alle ? 1 : 0);
}
weiter();
