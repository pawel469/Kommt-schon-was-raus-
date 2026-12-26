// Baut zwei HTML-Dateien, die ohne Internet laufen: dist/index.html (das Pixelspiel) und dist/3d.html (die frühere 3D-Fassung).
// Mit --dev: ohne Verkleinern.
import { build } from 'esbuild';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const dev = process.argv.includes('--dev'), lies = (p) => readFileSync(p, 'utf8');
mkdirSync('dist', { recursive: true });
async function baue(ziel, start, seite, stil) {
  const r = await build({
    entryPoints: [start], bundle: true, write: false, format: 'iife', target: ['es2022', 'safari16'], minify: !dev, charset: 'utf8',
    loader: { '.css': 'text' }, legalComments: 'none', logLevel: 'warning',
  });
  const js = r.outputFiles[0].text.replaceAll('</script', '<\\/script');
  const html = lies(seite).replace('/*STIL*/', () => stil).replace('/*SPIEL*/', () => js);
  writeFileSync(ziel, html);
  console.log(`${ziel} ${(html.length / 1024).toFixed(0)} KB`);
}
const schrift = 'data:font/woff2;base64,' + readFileSync('src/pixel/schrift/jersey-15-latin-400-normal.woff2').toString('base64');
await baue('dist/index.html', 'src/pixel/start.ts', 'src/pixel/seite.html', lies('src/pixel/stil.css').replace('/*SCHRIFT*/', schrift));
await baue('dist/3d.html', 'src/start.ts', 'src/seite.html', lies('src/ui/stil.css'));
