// Misst, wie lange der Testspieler für jede besondere Insel braucht: node tests/pixel-inseln.ts [Saat]
import { AUFGABEN } from '../src/pixel/daten.ts'; import { Spiel, neuerStand } from '../src/pixel/regeln.ts'; import { zug } from './pixel-tempo.ts';
const saat = +(process.argv[2] ?? 1);
for (const id of ['', ...AUFGABEN.map((a) => a.id)]) {
  const s = new Spiel(neuerStand(saat)); s.z.aufgabe = id; s.z.stamm = saat % 4; s.z.lauf = 2; s.z.erbe = { segen: 3, vorrat: 1 }; s.z.w.holz = 200; s.z.w.stein = 100;
  let t = 0; while (s.z.mal < 2 && t < 7200) { t++; zug(s, t < 600 ? 3 : t % 2); for (let i = 0; i < 4; i++) s.schritt(0.25); s.sekunde(); }
  console.log(`Saat ${saat}  ${(id || 'ruhig').padEnd(7)} ${s.z.mal >= 2 ? (t / 60).toFixed(0) + ' min' : 'nicht geschafft, Abschnitt ' + s.z.mal}, Land ${s.z.land.length}, Erfolge ${s.z.erfolge.length}`);
}
