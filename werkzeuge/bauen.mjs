// Baut alles in eine einzige HTML-Datei: dist/index.html. Mit --dev: ohne Verkleinern.
import { build } from 'esbuild';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const dev = process.argv.includes('--dev');
const r = await build({
  entryPoints: ['src/start.ts'], bundle: true, write: false, format: 'iife', target: 'es2022', minify: !dev, charset: 'utf8',
  loader: { '.css': 'text' }, legalComments: 'none', logLevel: 'warning',
});
const js = r.outputFiles[0].text.replaceAll('</script', '<\\/script');
const html = readFileSync('src/seite.html', 'utf8').replace('/*STIL*/', () => readFileSync('src/ui/stil.css', 'utf8')).replace('/*SPIEL*/', () => js);
mkdirSync('dist', { recursive: true });
writeFileSync('dist/index.html', html);
console.log(`dist/index.html ${(html.length / 1024).toFixed(0)} KB`);
