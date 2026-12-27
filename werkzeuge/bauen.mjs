// Baut zwei HTML-Dateien, die ohne Internet laufen: dist/index.html (das Pixelspiel) und dist/3d.html (die frühere 3D-Fassung).
// Mit --dev: ohne Verkleinern und mit lesbaren Sprachtafeln.
import { build, transform } from 'esbuild';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { tafelpaket } from './tafelpaket.mjs';
const dev = process.argv.includes('--dev'), lies = (p) => readFileSync(p, 'utf8');
mkdirSync('dist', { recursive: true });
async function baue(ziel, start, seite, stil) {
  const r = await build({
    entryPoints: [start], bundle: true, write: false, format: 'iife', target: ['es2022', 'safari16'], minify: !dev, charset: 'utf8',
    loader: { '.css': 'text' }, legalComments: 'none', logLevel: 'warning', plugins: dev ? [] : [tafelpaket],
  });
  const js = r.outputFiles[0].text.replaceAll('</script', '<\\/script');
  // Beim Stil fallen nur Leerraum und Kommentare weg, die Regeln bleiben, wie sie sind
  const css = dev ? stil : (await transform(stil, { loader: 'css', charset: 'utf8', target: 'safari16', minifyWhitespace: true })).code.trim();
  const html = lies(seite).replace('/*STIL*/', () => css).replace('/*SPIEL*/', () => js);
  writeFileSync(ziel, html);
  console.log(`${ziel} ${(Buffer.byteLength(html) / 1024).toFixed(0)} KB, gepackt ${(gzipSync(html).length / 1024).toFixed(0)} KB`);
}
const schrift = 'data:font/woff2;base64,' + readFileSync('src/pixel/schrift/jersey-15-latin-400-normal.woff2').toString('base64');
await baue('dist/index.html', 'src/pixel/start.ts', 'src/pixel/seite.html', lies('src/pixel/stil.css').replace('/*SCHRIFT*/', schrift));
await baue('dist/3d.html', 'src/start.ts', 'src/seite.html', lies('src/ui/stil.css'));
