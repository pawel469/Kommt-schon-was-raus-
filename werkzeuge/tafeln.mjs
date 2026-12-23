// Macht aus fertigen Listen {deutsch: Übersetzung} die Sprachtafeln. Aufruf: node werkzeuge/tafeln.mjs en liste.json [mehr.json …]
import { readFileSync, writeFileSync } from 'node:fs';
const [l, ...f] = process.argv.slice(2), U = l.toUpperCase(), alt = (await import(`../src/pixel/texte/${l}.ts`))[U], roh = Object.assign({}, alt, ...f.map((q) => JSON.parse(readFileSync(q, 'utf8')))), da = (await import('./texte.mjs')).sammle(), t = Object.fromEntries(Object.entries(roh).filter(([k]) => da.has(k)));
writeFileSync(`src/pixel/texte/${l}.ts`, `// Übersetzungen, erzeugt mit werkzeuge/tafeln.mjs\nexport const ${U}: Record<string, string> = {\n${Object.entries(t).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`).join('\n')}\n};\n`); console.log(l, Object.keys(t).length);
