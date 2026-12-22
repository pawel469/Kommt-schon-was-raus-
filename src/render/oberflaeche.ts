// Oberflächen aus dem Rechner: Putz, Holz, Mauerwerk, Dachdeckung, Fels, dazu ein Blatt mit Laub, Nadeln, Halmen und Kraut.
import * as THREE from 'three';

/** Woraus eine Fläche ist. Steht je Ecke im Modell und sucht im Shader das Muster aus */
export const ART = { glatt: 0, putz: 1, holzY: 2, holzX: 3, holzZ: 4, mauer: 5, ziegel: 6, schindel: 7, fels: 9, karte: 10, erde: 11 } as const;

const merk = new Map<number, number>();
/** Errät den Werkstoff an der Farbe, damit die Baupläne einfach bleiben: Brauntöne sind Holz, blasse Grautöne Stein, helles Beige ist Putz */
export function artVon(farbe: number): number {
  let a = merk.get(farbe);
  if (a !== undefined) return a;
  const r = ((farbe >> 16) & 255) / 255, g = ((farbe >> 8) & 255) / 255, b = (farbe & 255) / 255, ma = Math.max(r, g, b), mi = Math.min(r, g, b), l = (ma + mi) / 2, d = ma - mi;
  const s = d < 0.001 ? 0 : d / (1 - Math.abs(2 * l - 1)), h = d < 0.001 ? 40 : ma === r ? 60 * ((g - b) / d) : ma === g ? 60 * ((b - r) / d + 2) : 60 * ((r - g) / d + 4);
  if (l > 0.74 && l < 0.96 && s > 0.22 && h > 20 && h < 60) a = ART.putz;
  else if (l < 0.62 && l > 0.16 && s > 0.2 && s < 0.62 && h > 14 && h < 44) a = ART.holzY;
  else if (l > 0.36 && l < 0.82 && s < 0.45 && h > 12 && h < 70) a = ART.mauer;
  else a = ART.glatt;
  merk.set(farbe, a);
  return a;
}

/** Muster je Werkstoff. Rückgabe ist ein Farbfaktor, gHoehe die gedachte Höhe für die Beleuchtung */
export const MUSTER = `
float gHoehe = 0.0;
vec3 mauer(vec2 w, float px){
  float y = w.y / 0.19 + 0.45 * rx(w * 1.4), z = floor(y), x = w.x / 0.34 + hh(vec2(z, 4.0)) * 0.9 + 0.6 * rx(vec2(w.x * 2.1, z * 3.7)), c = floor(x);
  vec2 f = vec2(fract(x), fract(y)); float d = min(min(f.x, 1.0 - f.x) * 1.8, min(f.y, 1.0 - f.y)), ko = rx(w * 14.0), g = hh(vec2(c, z));
  float fuge = smoothstep(0.02, 0.2, d + (ko - 0.5) * 0.12);
  vec3 t = mix(vec3(0.9, 0.88, 0.86), vec3(1.08, 1.06, 1.0), g) * (0.93 + 0.14 * rx(w * 5.0 + g * 40.0));
  gHoehe = smoothstep(0.0, 0.35, d) * 0.012 + ko * 0.004;
  return mix(vec3(0.97), mix(vec3(0.76, 0.71, 0.62), t, fuge), 1.0 - smoothstep(0.04, 0.11, px));
}
vec3 holz(float q, float l, float px, float ganz){
  float b = q / 0.115 + 0.37, i = floor(b), f = fract(b), g = hh(vec2(i, 7.0));
  float spalt = max(ganz, smoothstep(0.0, 0.09, f) * smoothstep(1.0, 0.91, f)), faser = rx(vec2(q * 60.0 + i * 9.0, l * 2.6 + g * 30.0)) * 0.6 + rx(vec2(q * 130.0, l * 6.0)) * 0.4;
  vec3 t = mix(vec3(0.8, 0.78, 0.76), vec3(1.1, 1.07, 1.02), faser) * mix(0.84, 1.12, g);
  t = mix(t, vec3(dot(t, vec3(0.33))) * vec3(1.08, 1.1, 1.14), 0.35 * rx(vec2(q * 3.0, l * 1.2) + 5.0)); // vergraut an manchen Stellen
  gHoehe = spalt * 0.012 + faser * 0.007;
  return mix(vec3(0.9), t * mix(0.6, 1.0, spalt), 1.0 - smoothstep(0.03, 0.08, px));
}
// Heller Kalkputz mit weichen Flecken; unten und an wenigen Stellen schaut Bruchstein heraus
vec3 putz(vec2 w, float px){
  float gross = rx(w * 1.9 + 3.0) * 0.6 + rx(w * 5.0) * 0.4, korn = rx(w * 19.0);
  float wund = smoothstep(0.52, 0.62, rx(w * 1.7 + 21.0) * 0.6 + rx(w * 7.0) * 0.2 + 0.32 * smoothstep(0.55, 0.05, w.y));
  vec3 t = mix(vec3(0.9, 0.86, 0.79), vec3(1.04, 1.04, 1.03), smoothstep(0.25, 0.7, gross)) * (0.97 + 0.05 * korn);
  t *= 1.0 - 0.07 * smoothstep(0.55, 0.8, rx(vec2(w.x * 6.0, w.y * 0.8)));
  vec3 st = mauer(w * 1.5, px) * vec3(0.84, 0.8, 0.74); gHoehe = mix(gross * 0.018 + korn * 0.003, gHoehe * 0.8 - 0.004, wund);
  return mix(t, st, wund * 0.8 * (1.0 - smoothstep(0.05, 0.14, px)));
}
vec3 fels(vec3 p, float px){
  vec2 w = p.xz + vec2(p.y * 0.9, -p.y * 0.7);
  float a = rx(w * 3.1) * 0.55 + rx(w * 8.0 + 3.0) * 0.3 + rx(w * 23.0) * 0.15, r = smoothstep(0.05, 0.0, abs(rx(w * 2.3 + 11.0) - 0.5)), lage = rx(vec2(p.y * 9.0 + a * 2.0, 1.0));
  gHoehe = a * 0.045 - r * 0.012 + lage * 0.006;
  return mix(vec3(0.8, 0.79, 0.78), vec3(1.1, 1.08, 1.03), smoothstep(0.25, 0.75, a * 0.75 + lage * 0.25)) * (1.0 - 0.16 * r);
}
// u zählt die Spalten, v läuft in jeder Reihe von 0 (Traufe) bis 1
// flache, unregelmäßig gebrochene Tonplatten, jede mit eigenem Brand
vec3 ziegel(float u, float v){
  float uu = u * 0.62, i = floor(uu), f = fract(uu), a = hh(vec2(i, 3.0)), b = hh(vec2(i, 9.0)), schlag = rx(vec2(u * 2.4, v * 1.1 + a * 9.0));
  float unten = 0.03 + 0.2 * hh(vec2(i, 6.0)) + 0.07 * rx(vec2(u * 5.0, 1.0)), rand = smoothstep(0.0, 0.07, f) * smoothstep(1.0, 0.93, f);
  vec3 t = mix(vec3(0.8, 0.74, 0.7), vec3(1.14, 1.1, 1.04), a * 0.65 + schlag * 0.35) * mix(vec3(1.0), vec3(1.08, 1.2, 1.24), step(0.84, b)) * mix(vec3(1.0), vec3(0.8, 0.8, 0.8), step(b, 0.12));
  gHoehe = rand * 0.009 - v * 0.012 + schlag * 0.008;
  return t * mix(0.62, 1.0, rand) * mix(0.55, 1.0, smoothstep(unten - 0.05, unten + 0.06, v)) * (0.95 + 0.1 * smoothstep(1.0, 0.2, v));
}
vec3 schindel(float u, float v){
  float i = floor(u), f = fract(u), a = hh(vec2(i, 5.0)), faser = rx(vec2(u * 11.0, v * 1.3 + a * 20.0)), rand = smoothstep(0.0, 0.08, f) * smoothstep(1.0, 0.92, f), unten = 0.05 + 0.16 * hh(vec2(i, 8.0));
  gHoehe = rand * 0.01 + faser * 0.007 - 0.008 * v;
  return mix(vec3(0.7, 0.71, 0.74), vec3(1.2, 1.14, 1.06), a * 0.6 + faser * 0.4) * mix(0.42, 1.0, rand) * mix(0.45, 1.0, smoothstep(unten - 0.04, unten + 0.05, v));
}
vec3 ober(float a, vec3 p, vec3 n, float u, float v){
  vec3 an = abs(n); float px = length(fwidth(p));
  vec2 w = an.y > 0.72 ? p.xz : an.x > an.z ? p.zy : p.xy;
  float ganz = step(0.2, fract(a)); // ein Balken ist ein Stück, eine Wand besteht aus Brettern
  if (a < 0.5) return vec3(1.0);
  if (a < 1.5) return putz(w, px);
  if (a < 2.5) return holz(an.x > an.z ? p.z : p.x, p.y, px, ganz);
  if (a < 3.5) return holz(an.y > 0.72 ? p.z : p.y, p.x, px, ganz);
  if (a < 4.5) return holz(an.y > 0.72 ? p.x : p.y, p.z, px, ganz);
  if (a < 5.5) return mauer(w, px);
  if (a < 6.5) return ziegel(u, v);
  if (a < 7.5) return schindel(u, v);
  if (a < 9.5) return fels(p, px);
  if (a > 10.5) { float e = rx(p.xz * 6.0) * 0.6 + rx(p.xz * 19.0) * 0.4; gHoehe = e * 0.05; return mix(vec3(0.7), vec3(1.15), e); }
  return vec3(1.0);
}
`;

let blatt: THREE.DataTexture | null = null;
export const SPALTEN = 4; // Laub, Nadelzweig, Halme, Kraut
/** Ein Bild mit vier Feldern, gezeichnet beim Start. Grauwerte, die Farbe kommt aus dem Modell */
export function blattwerk(): THREE.DataTexture {
  if (blatt) return blatt;
  const G = 256, B = G * SPALTEN, c = document.createElement('canvas'); c.width = B; c.height = G;
  const x = c.getContext('2d', { willReadFrequently: true })!;
  let s = 7; const z = (): number => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const grau = (h: number): string => { const q = Math.round(Math.max(0, Math.min(1, h)) * 255); return `rgb(${q},${q},${q})`; };
  const feld = (i: number, f: () => void): void => { x.save(); x.beginPath(); x.rect(i * G + 6, 4, G - 12, G - 8); x.clip(); x.translate(i * G, 0); f(); x.restore(); };
  const bl = (px: number, py: number, w: number, l: number, b: number, h: number): void => {
    x.save(); x.translate(px, py); x.rotate(w);
    x.fillStyle = grau(h); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(l * 0.45, -b, l, 0); x.quadraticCurveTo(l * 0.45, b, 0, 0); x.fill();
    x.fillStyle = grau(h * 0.86); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(l * 0.45, b, l, 0); x.closePath(); x.fill();
    x.restore();
  };
  feld(0, () => { // Laubbüschel, hinten dunkel, vorn hell
    for (let i = 0; i < 210; i++) { const w = z() * 6.283, r = Math.sqrt(z()) * 98, h = 0.5 + 0.42 * (i / 210) + z() * 0.1; bl(128 + Math.cos(w) * r, 128 + Math.sin(w) * r, w + (z() - 0.5) * 2.4, 22 + z() * 14, 7 + z() * 4, h); }
  });
  feld(1, () => { // Nadelzweig, Stiel unten
    x.lineCap = 'round';
    const zweig = (px: number, py: number, w: number, l: number, d: number): void => {
      const n = Math.round(l / 4.6);
      for (let i = 0; i < n; i++) {
        const q = i / n, ax = px + Math.cos(w) * l * q, ay = py + Math.sin(w) * l * q;
        for (const e of [-1, 1]) { const nw = w + e * (0.75 + z() * 0.35), nl = (17 + z() * 8) * (1 - q * 0.45) * d; x.strokeStyle = grau(0.5 + 0.45 * z()); x.lineWidth = 2.1; x.beginPath(); x.moveTo(ax, ay); x.lineTo(ax + Math.cos(nw) * nl, ay + Math.sin(nw) * nl); x.stroke(); }
      }
    };
    for (let i = 0; i < 8; i++) { const y = 236 - i * 25, l = 108 - i * 10; for (const e of [-1, 1]) zweig(128, y, -Math.PI / 2 + e * (1.05 - i * 0.03), l, 0.95); }
    zweig(128, 248, -Math.PI / 2, 230, 1);
  });
  feld(2, () => { // Halme mit Ähren
    for (let i = 0; i < 38; i++) {
      const px = 12 + z() * 232, o = 20 + z() * 85, k = px + (z() - 0.5) * 34, h = 0.55 + z() * 0.35;
      x.strokeStyle = grau(h * 0.85); x.lineWidth = 3.4; x.beginPath(); x.moveTo(px, 256); x.quadraticCurveTo(px, 150, k, o); x.stroke();
      for (let j = 0; j < 7; j++) for (const e of [-1, 1]) bl(k + (px - k) * j * 0.02, o + 34 - j * 6, -Math.PI / 2 + e * 0.5, 13, 3.6, h + 0.12);
      if (i % 2) bl(px, 200 - z() * 70, -Math.PI / 2 + (z() - 0.5) * 2, 46, 3.4, h * 0.8);
    }
  });
  feld(3, () => { // niedriges Kraut
    for (let i = 0; i < 64; i++) { const px = 22 + z() * 212, o = 70 + z() * 130 + Math.abs(px - 128) * 0.35, h = 0.5 + z() * 0.45; x.strokeStyle = grau(h * 0.7); x.lineWidth = 2.6; x.beginPath(); x.moveTo(128 + (px - 128) * 0.6, 256); x.quadraticCurveTo(px, 220, px, o); x.stroke(); for (let j = 0; j < 3; j++) bl(px, o, -Math.PI / 2 + (j - 1) * 1.7, 24, 11, h); }
  });
  const d = x.getImageData(0, 0, B, G).data;
  for (let i = 0; i < d.length; i += 4) if (d[i + 3]! < 255) { const a = d[i + 3]! / 255; for (let k = 0; k < 3; k++) d[i + k] = a > 0.05 ? d[i + k]! : 165; }
  blatt = new THREE.DataTexture(new Uint8Array(d.buffer as ArrayBuffer), B, G, THREE.RGBAFormat);
  blatt.flipY = false; blatt.generateMipmaps = true; blatt.minFilter = THREE.LinearMipmapLinearFilter; blatt.magFilter = THREE.LinearFilter; blatt.anisotropy = 4; blatt.needsUpdate = true;
  return blatt;
}
