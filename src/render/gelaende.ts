// Boden und Wasser. Farben kommen aus dem Spielzustand (Wege, Felder, Baugrund) in eine kleine Textur, der Rest entsteht im Shader.
import * as THREE from 'three';
import type { Welt } from '../sim/welt.ts';
import { BERG, FLACH, GIPFEL, GRAS, SAND, TIEF } from '../sim/karte.ts';
import { rauschen } from '../sim/zufall.ts';
import { Gras } from './gras.ts';
import { RAUSCH, STIMMUNG, comic, uni } from './stoff.ts';

export const NEBEL = new THREE.Color(0x86a5b3);
// Unerkundetes Land liegt unter hellen, langsam ziehenden Wolken
const WOLKEN = `vec3 wolkendecke(vec2 p, float t){ vec2 q = p * 0.09 + vec2(t * 0.02, t * 0.008);
  q += 0.5 * vec2(rr(q * 1.7 + 11.0), rr(q * 1.7 + 27.0));
  float a = rr(q) * 0.5 + rr(q * 2.3 + 3.0) * 0.28 + rr(q * 5.1 - t * 0.02) * 0.14 + rr(q * 11.0) * 0.08;
  return mix(vec3(0.26, 0.36, 0.43), vec3(0.55, 0.63, 0.68), smoothstep(0.3, 0.66, a)) + 0.05 * smoothstep(0.52, 0.56, a); }
`;
const ERZTON: [number, number, number][] = [[0, 0, 0], [52, 50, 50], [168, 92, 58], [224, 184, 58], [205, 200, 190]];

export class Gelaende {
  gruppe = new THREE.Group();
  private w: Welt; private ich: number;
  private geo: THREE.BufferGeometry; private farbe: THREE.DataTexture; private hoeheT: THREE.DataTexture; private sichtT: THREE.DataTexture;
  private fd: Uint8Array; private hd: Uint8Array; private sd: Uint8Array; private sicht: Float32Array;
  private ton: Float32Array; // ruhiges Rauschen je Feld
  private zeile = 0; private stand = 0;
  private wasser: THREE.ShaderMaterial;
  private hochT: THREE.DataTexture; private hf: Uint16Array; private wieseT: THREE.DataTexture; private wd: Uint8Array; private gras: Gras | null = null;
  allesSehen = false;

  constructor(w: Welt, ich: number, gras = 0) {
    this.w = w; this.ich = ich;
    const { b, h, n } = w;
    const r = rauschen(w.einst.saat + 77);
    this.ton = new Float32Array(n);
    for (let k = 0; k < n; k++) this.ton[k] = r((k % b) * 0.09, ((k / b) | 0) * 0.09, 3);
    const tex = (d: Uint8Array, f: THREE.PixelFormat): THREE.DataTexture => {
      const t = new THREE.DataTexture(d as Uint8Array<ArrayBuffer>, b, h, f, THREE.UnsignedByteType);
      t.magFilter = t.minFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.unpackAlignment = 1; t.needsUpdate = true;
      return t;
    };
    this.fd = new Uint8Array(n * 4); this.hd = new Uint8Array(n); this.sd = new Uint8Array(n); this.sicht = new Float32Array(n);
    this.farbe = tex(this.fd, THREE.RGBAFormat); this.farbe.colorSpace = THREE.SRGBColorSpace;
    this.hoeheT = tex(this.hd, THREE.RedFormat); this.sichtT = tex(this.sd, THREE.RedFormat);
    this.wd = new Uint8Array(n * 4); this.wieseT = tex(this.wd, THREE.RGBAFormat); // Wiese, Fels, Acker, Erde
    this.hf = new Uint16Array(n); this.hochT = new THREE.DataTexture(this.hf as Uint16Array<ArrayBuffer>, b, h, THREE.RedFormat, THREE.HalfFloatType);
    this.hochT.magFilter = this.hochT.minFilter = THREE.LinearFilter; this.hochT.unpackAlignment = 1;

    this.geo = new THREE.BufferGeometry();
    this.geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    this.geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const idx = new Uint32Array((b - 1) * (h - 1) * 6);
    let q = 0;
    for (let y = 0; y < h - 1; y++) for (let x = 0; x < b - 1; x++) {
      const a = y * b + x;
      if ((x + y) & 1) { idx[q++] = a; idx[q++] = a + b; idx[q++] = a + 1; idx[q++] = a + 1; idx[q++] = a + b; idx[q++] = a + b + 1; }
      else { idx[q++] = a; idx[q++] = a + b; idx[q++] = a + b + 1; idx[q++] = a; idx[q++] = a + b + 1; idx[q++] = a + 1; }
    }
    this.geo.setIndex(new THREE.BufferAttribute(idx, 1));
    const gemein = { tFarbe: { value: this.farbe }, tHoehe: { value: this.hoeheT }, tSicht: { value: this.sichtT }, tHoch: { value: this.hochT }, tWiese: { value: this.wieseT }, uMass: { value: new THREE.Vector2(b, h) }, uNebel: { value: NEBEL } };
    const mat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    mat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, gemein, uni);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec3 vWelt; varying float vAuf;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = vWelt = position; vAuf = normal.y;');
      comic(s);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vW; varying float vAuf; uniform sampler2D tFarbe, tSicht, tWiese; uniform vec2 uMass; uniform float uSchnee; vec3 gFels = vec3(0.0);`)
        .replace('#include <wind>', `#include <wind>
float buckel(vec2 p){ return rr(p * vec2(0.45, 0.95)) * 0.62 + rr(p * vec2(1.1, 2.1) + 9.0) * 0.28 + rr(p * vec2(2.6, 4.4) + 4.0) * 0.1; }`)
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(normal + mat3(viewMatrix) * gFels);')
        .replace('void main() {', WOLKEN + 'void main() {')
        .replace('#include <color_fragment>', `
float n1 = rr(vW.xz * 1.7), n2 = rx(vW.xz * 6.5 + 9.0), n3 = rr(vW.xz * 0.35);
vec2 zitter = (vec2(n1, rr(vW.zx * 1.9 + 31.0)) - 0.5) * 0.9;
vec4 bo = texture2D(tFarbe, (vW.xz + 0.5 + zitter) / uMass);
vec4 wf = texture2D(tWiese, (vW.xz + 0.5 + zitter * 0.6) / uMass); // Gras, Fels, Acker, Erde
float gr0 = wf.x, px = length(fwidth(vW.xz)), fein = 1.0 - smoothstep(0.03, 0.12, px);
vec3 g = bo.rgb;
#ifdef SCHLICHT
g = mix(vec3(dot(g, vec3(0.3, 0.59, 0.11))), g, 0.82) * (0.68 + 0.16 * n1 + 0.2 * (n3 - 0.5));
#else
float n4 = 0.5, n5 = 0.5; if (px < 0.12) { n4 = mix(rr(vW.xz * 17.0 + 3.0), 0.5, smoothstep(0.02, 0.05, px)); n5 = mix(rr(vW.xz * 41.0), 0.5, smoothstep(0.01, 0.025, px)); }
float korn = mix(0.5, n4 * 0.55 + n5 * 0.45, fein);
// Wiese: satte und trockene Stellen, Kräuter, dazwischen blanke Erde
float trocken = smoothstep(0.42, 0.72, n3 * 0.65 + n1 * 0.35);
vec3 wi = g * mix(vec3(0.92, 0.98, 0.9), vec3(1.1, 1.04, 0.92), trocken) * (0.88 + 0.12 * korn + 0.12 * n2);
wi = mix(wi, vec3(0.27, 0.2, 0.12) * (0.7 + 0.6 * korn), 0.18 * smoothstep(0.7, 0.8, rr(vW.xz * 0.8 + 50.0) * 0.6 + n2 * 0.4));
vec3 sa = g * (0.86 + 0.2 * korn + 0.1 * n2);
g = mix(sa, wi, gr0);
float hoch = n2 * 0.06 + n4 * 0.02 * fein;
// Acker: Furchen mit feuchtem Grund
float acker = smoothstep(0.35, 0.65, wf.z + (n2 - 0.5) * 0.3), furche = 0.5 + 0.5 * sin(vW.z * 25.13 + (n1 - 0.5) * 1.2);
if (acker > 0.0) { g = mix(g, mix(vec3(0.2, 0.135, 0.075), vec3(0.38, 0.27, 0.15), furche * 0.75 + korn * 0.25), acker); hoch = mix(hoch, furche * 0.07 + n4 * 0.02, acker); }
// Weg: festgetretene Erde mit Steinchen, Rändern und nassen Mulden
float weg = smoothstep(0.25, 0.7, wf.w + (n2 - 0.5) * 0.35) * (1.0 - acker);
if (weg > 0.0) { float stein = smoothstep(0.74, 0.92, n4) * fein * 0.7, mulde = smoothstep(0.62, 0.74, rr(vW.xz * 1.1 + 70.0) * 0.7 + n2 * 0.3);
vec3 er = mix(vec3(0.36, 0.28, 0.15), vec3(0.52, 0.42, 0.24), n1 * 0.45 + korn * 0.55) * mix(1.0, 0.82, mulde);
er = mix(er, vec3(0.5, 0.46, 0.36) * (0.7 + 0.5 * n5), stein * 0.8);
g = mix(g, er, weg * 0.92); hoch = mix(hoch, n2 * 0.06 + n4 * 0.02 + stein * 0.02 - mulde * 0.05, weg); }
if (fein > 0.01) { vec3 dx = dFdx(vW), dy = dFdy(vW); float hx = dFdx(hoch), hy = dFdy(hoch), de = dx.x * dy.z - dx.z * dy.x;
  if (abs(de) > 1e-8) { gFels = -vec3((hx * dy.z - hy * dx.z) / de, 0.0, (hy * dx.x - hx * dy.x) / de) * fein * (1.0 - uSchnee * 0.7); gFels *= min(1.0, 0.45 / max(length(gFels), 1e-4)); } }
#endif
g = mix(g, g * vec3(1.24, 1.2, 0.95), gr0 * 0.45 * windwelle(vW.xz, uZeit) * (1.0 - uSchnee));
float steil = smoothstep(0.84, 0.7, vAuf + (n1 - 0.5) * 0.12) * step(0.0, vW.y);
if (steil > 0.0) { float lage = rr(vec2(vW.y * 3.2 + n1 * 0.8, (vW.x + vW.z) * 0.22));
vec3 fels = mix(vec3(0.36, 0.31, 0.21), vec3(0.66, 0.58, 0.4), smoothstep(0.38, 0.6, lage)) * (0.9 + 0.2 * n2);
g = mix(g, fels, steil); }
// Fels: vom Wetter rund geschliffen, weiche Buckel und Rinnen, waagerechte Schichten
#ifndef SCHLICHT
if (wf.y > 0.02) {
  vec2 pl = vW.xz + vec2(vW.y * 0.35, -vW.y * 0.25);
  float b0 = buckel(pl), bx = buckel(pl + vec2(0.05, 0.0)), bz = buckel(pl + vec2(0.0, 0.05));
  gFels = vec3(b0 - bx, 0.0, b0 - bz) * 9.0 * smoothstep(0.3, 0.8, wf.y) * (1.0 - uSchnee * 0.6);
  float schicht = rr(vec2(vW.y * 5.0 + n1 * 1.2, dot(vW.xz, vec2(0.2))));
  vec3 pf = mix(vec3(0.42, 0.37, 0.26), vec3(0.78, 0.7, 0.5), smoothstep(0.2, 0.8, b0 * 0.65 + schicht * 0.35));
  pf *= mix(0.78, 1.0, smoothstep(0.28, 0.46, b0)) * (0.92 + 0.16 * korn) * (0.94 + 0.12 * n3);
  pf = mix(pf, vec3(0.27, 0.36, 0.13), smoothstep(0.5, 0.68, rr(vW.xz * 0.6 + 40.0)) * smoothstep(0.86, 0.96, vAuf) * 0.6); // Moospolster in den Mulden
  g = mix(g, pf, smoothstep(0.3, 0.7, wf.y + (n1 - 0.5) * 0.3) * 0.9); }
#endif
gWolke = wolkenlicht(vW.xz, uZeit);
float schnee = max(uSchnee * bo.a, smoothstep(6.4, 7.6, vW.y + n1 * 0.8)) * smoothstep(0.5, 0.78, vAuf + (n2 - 0.5) * 0.2);
schnee *= smoothstep(0.0, 0.3, vW.y + (n1 - 0.5) * 0.3);
g = mix(g, vec3(0.80, 0.86, 0.94) * (0.93 + 0.1 * n2), schnee);
diffuseColor.rgb = g;`)
        .replace('#include <opaque_fragment>', `float si = smoothstep(0.1, 0.9, texture2D(tSicht, (vW.xz + 0.5) / uMass).r);
outgoingLight = mix(mix(wolkendecke(vW.xz, uZeit), uHauch, 0.75 * smoothstep(uDunst.x, uDunst.y, vViewPosition.z) + 0.25 * smoothstep(120.0, 250.0, vViewPosition.z)), outgoingLight, si);
#include <opaque_fragment>`);
    };
    const boden = new THREE.Mesh(this.geo, mat);
    boden.renderOrder = 2; boden.receiveShadow = true; // nach Häusern, Bäumen und Gras: Verdecktes wird gar nicht erst gerechnet
    boden.frustumCulled = false;
    this.gruppe.add(boden);

    this.wasser = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { ...gemein, uZeit: uni.uZeit, uWolken: uni.uWolken, uDunst: uni.uDunst, uHauch: uni.uHauch, uNach: uni.uNach, uEis: { value: 0 }, uSonne: { value: new THREE.Vector3(0.5, 0.75, 0.4).normalize() } },
      vertexShader: 'varying vec3 vW; void main(){ vec4 p = modelMatrix * vec4(position, 1.0); vW = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
      fragmentShader: `varying vec3 vW; uniform sampler2D tHoehe, tSicht; uniform vec2 uMass; uniform vec3 uSonne, uHauch; uniform vec2 uDunst; uniform float uZeit, uEis, uNach;
${RAUSCH}#include <wind>
${WOLKEN}
void main(){
  vec2 uv = (vW.xz + 0.5) / uMass;
  vec2 rand = step(vec2(0.0), uv) * step(uv, vec2(1.0)); float drin = rand.x * rand.y;
  float tief = mix(3.0, 3.0 - texture2D(tHoehe, uv).r * 4.0, drin);
  vec2 p = vW.xz; float t = uZeit;
  float w1 = rr(p * 0.9 + t * vec2(0.35, 0.22)), w2 = rr(p * 2.1 - t * vec2(0.3, 0.42));
  vec3 no = normalize(vec3((w1 - 0.5) * 0.5 + (w2 - 0.5) * 0.35, 1.0, (w2 - w1) * 0.4));
  vec3 blick = normalize(cameraPosition - vW);
  // Farbe in weichen Stufen: türkis am Ufer, tiefblau draußen
  vec3 c = mix(vec3(0.24, 0.42, 0.36), vec3(0.09, 0.26, 0.28), smoothstep(0.15, 0.75, tief + (w1 - 0.5) * 0.2));
  c = mix(c, vec3(0.045, 0.16, 0.21), smoothstep(0.9, 2.2, tief + (w1 - 0.5) * 0.4));
  // helle Netzlinien auf den Wellen
  float netz = abs(rr(p * 1.3 + vec2(t * 0.25, w1)) - rr(p * 1.3 + vec2(w2, -t * 0.2) + 9.0));
  c += vec3(0.05, 0.075, 0.07) * smoothstep(0.05, 0.015, netz) * smoothstep(0.35, 0.7, rr(p * 0.21 + 2.0));
  float glanz = smoothstep(0.975, 0.99, dot(reflect(-uSonne, no), blick)); c += glanz * vec3(0.6, 0.56, 0.45);
  c = mix(c, vec3(0.33, 0.45, 0.5), 0.55 * pow(1.0 - max(blick.y, 0.0), 2.5));
  c *= 0.35 + 0.65 * wolkenlicht(p, t);
  float a = mix(0.5, 0.97, smoothstep(0.0, 0.9, tief));
  // Schaum: fester Saum und eine Linie, die ans Ufer läuft
  float kr = tief + (w2 - 0.5) * 0.14 + (w1 - 0.5) * 0.1, lauf = fract(t * 0.16);
  float saum = smoothstep(0.1, 0.07, kr);
  saum = max(saum, smoothstep(0.035, 0.015, abs(kr - 0.5 * (1.0 - lauf))) * smoothstep(0.0, 0.3, lauf) * smoothstep(0.42, 0.55, rr(p * 0.7 + 3.0) + 0.2));
  c = mix(c, vec3(0.88, 0.95, 0.93), saum * 0.85); a = max(a, saum * 0.85);
  float e1 = rr(vW.xz * 1.1), e2 = rr(vW.xz * 0.5 + 7.0);
  float eis = uEis * smoothstep(1.3, 1.05, tief + (e1 - 0.5) * 0.3);
  float riss = smoothstep(0.03, 0.0, abs(rr(vW.xz * 0.8 + 3.0) - 0.5)) * 0.35 + smoothstep(0.02, 0.0, abs(rr(vW.xz * 1.9) - 0.45)) * 0.2;
  vec3 ec = mix(vec3(0.42, 0.62, 0.72), vec3(0.74, 0.84, 0.90), smoothstep(0.35, 0.7, e2)) - riss * 0.4 + rr(vW.xz * 7.0) * 0.05;
  c = mix(c, ec, eis); a = mix(a, 0.97, eis);
  float si = smoothstep(0.1, 0.9, texture2D(tSicht, uv).r) * drin;
  c = mix(wolkendecke(p, t), c, si);
  c = mix(c, uHauch, 0.75 * smoothstep(uDunst.x, uDunst.y, 1.0 / gl_FragCoord.w) + 0.25 * smoothstep(120.0, 250.0, 1.0 / gl_FragCoord.w)); a = mix(1.0, a, si);
  gl_FragColor = vec4(c, a);
  #include <tonemapping_fragment>
  ${STIMMUNG}
}`,
    });
    const see = new THREE.Mesh(new THREE.PlaneGeometry(b + 500, h + 500), this.wasser);
    see.rotation.x = -Math.PI / 2; see.position.set(b / 2, 0, h / 2); see.renderOrder = 1; see.frustumCulled = false;
    this.gruppe.add(see);
    if (gras) { this.gras = new Gras(gemein, gras, 54); this.gruppe.add(this.gras.netz); }
    this.alles();
  }

  alles(): void { this.zeile = 0; this.teil(this.w.h, 1); this.form(); }

  hoehe(x: number, y: number): number {
    const w = this.w, X = Math.min(w.b - 1.001, Math.max(0, x)), Y = Math.min(w.h - 1.001, Math.max(0, y));
    const xi = X | 0, yi = Y | 0, fx = X - xi, fy = Y - yi, k = yi * w.b + xi, z = w.hoehe;
    return (z[k]! * (1 - fx) + z[k + 1]! * fx) * (1 - fy) + (z[k + w.b]! * (1 - fx) + z[k + w.b + 1]! * fx) * fy;
  }

  private form(): void {
    const w = this.w, { b, h, n } = w, z = w.hoehe;
    const p = (this.geo.getAttribute('position') as THREE.BufferAttribute), no = (this.geo.getAttribute('normal') as THREE.BufferAttribute);
    const pa = p.array as Float32Array, na = no.array as Float32Array;
    for (let k = 0; k < n; k++) {
      const x = k % b, y = (k / b) | 0;
      pa[k * 3] = x; pa[k * 3 + 1] = z[k]!; pa[k * 3 + 2] = y;
      const dx = z[y * b + Math.min(b - 1, x + 1)]! - z[y * b + Math.max(0, x - 1)]!;
      const dy = z[Math.min(h - 1, y + 1) * b + x]! - z[Math.max(0, y - 1) * b + x]!;
      const l = Math.hypot(dx, 2, dy);
      na[k * 3] = -dx / l; na[k * 3 + 1] = 2 / l; na[k * 3 + 2] = -dy / l;
      this.hf[k] = THREE.DataUtils.toHalfFloat(z[k]!);
      this.hd[k] = Math.max(0, Math.min(255, ((z[k]! + 3) / 4) * 255));
    }
    p.needsUpdate = true; no.needsUpdate = true; this.hoeheT.needsUpdate = true; this.hochT.needsUpdate = true;
    this.stand = w.gelaendeNeu;
  }

  /** Grundfarbe eines Feldes in sRGB 0..255, auch für die Übersichtskarte */
  farbeVon(k: number, aus: number[]): void {
    const w = this.w, bo = w.boden[k]!, t = this.ton[k]!, z = w.hoehe[k]!;
    let r: number, g: number, b: number, s = 1;
    if (bo === GRAS) { const q = Math.min(1, Math.max(0, (t - 0.3) * 2.4)); r = 112 + q * 18; g = 160 + q * 10; b = 62 + q * 12; const u = Math.min(1, z / 5); r += u * 14; g += u * 5; b += u * 10; }
    else if (bo === SAND) { r = 214; g = 194; b = 146; s = 0.85; }
    else if (bo === BERG) { const q = t * 26; r = 196 + q; g = 184 + q; b = 150 + q; if (z < 1.6) { r -= 6; g += 8; b -= 14; } }
    else if (bo === GIPFEL) { r = 196; g = 194; b = 184; }
    else if (bo === FLACH) { r = 138; g = 126; b = 92; }
    else { r = 60; g = 80; b = 82; }
    const erz = w.erz[k]!;
    if (erz && bo === BERG && (w.kundig[k]! & (1 << this.ich))) { const e = ERZTON[erz]!, m = 0.3; r += (e[0] - r) * m; g += (e[1] - g) * m; b += (e[2] - b) * m; }
    const f = w.feld[k]!, pf = w.pfad[k]!;
    if (w.strasse[k] === 2) { r = 146; g = 134; b = 114; s = 0; }
    else if (f) { r = 122; g = 88; b = 54; s = 0.9; }
    else if (pf > 30 && bo >= SAND) { const m = Math.min(0.8, (pf - 30) / 150); r += (196 - r) * m; g += (164 - g) * m; b += (112 - b) * m; s = 1 - m * 0.75; }
    if (w.gebAuf[k] || w.tuerAuf[k]) { r += (186 - r) * 0.6; g += (156 - g) * 0.6; b += (108 - b) * 0.6; s = Math.min(s, 0.55); }
    if (this.bodenSicht && bo === GRAS && !w.gebAuf[k]) {
      // von blassem Ocker (karg) nach sattem Dunkelgrün (fett)
      const q = Math.max(0, Math.min(1, (w.guete[k]! - 20) / 65)), m = 0.85;
      r += (222 - q * 190 - r) * m; g += (150 + q * 10 - g) * m; b += (70 - q * 20 - b) * m; s = 0;
    }
    if (this.viertelSicht && w.viertel[k] === this.viertelSicht && !w.gebAuf[k]) {
      // Karomuster, damit einzelne Felder zählbar bleiben
      const m = (k % w.b + ((k / w.b) | 0)) & 1 ? 0.62 : 0.5;
      r += (236 - r) * m; g += (138 - g) * m; b += (84 - b) * m; s = 0;
    }
    aus[0] = r; aus[1] = g; aus[2] = b; aus[3] = s * 255;
  }

  private teil(zeilen: number, zug: number): void {
    const w = this.w, { b, h } = w, c = [0, 0, 0, 0], bit = 1 << this.ich, e = w.entdeckt;
    for (let q = 0; q < zeilen; q++) {
      const y = this.zeile;
      this.zeile = (this.zeile + 1) % h;
      for (let x = 0; x < b; x++) {
        const k = y * b + x;
        this.farbeVon(k, c);
        this.fd[k * 4] = c[0]!; this.fd[k * 4 + 1] = c[1]!; this.fd[k * 4 + 2] = c[2]!; this.fd[k * 4 + 3] = c[3]!;
        this.wd[k * 4 + 2] = w.feld[k] ? 255 : 0;
        const vs = this.viertelSicht > 0 && w.viertel[k] === this.viertelSicht;
        this.wd[k * 4 + 3] = this.bodenSicht || vs || w.strasse[k] === 2 || w.boden[k]! < SAND ? 0 : w.gebAuf[k] || w.tuerAuf[k] ? 190 : Math.max(0, Math.min(255, (w.pfad[k]! - 25) * 2.6));
        this.wd[k * 4 + 1] = w.boden[k] === BERG || w.boden[k] === GIPFEL ? 255 - Math.min(200, w.pfad[k]!) : 0;
        this.wd[k * 4] = !this.bodenSicht && !vs && w.boden[k] === GRAS && !w.feld[k] && !w.strasse[k] && !w.gebAuf[k] && !w.tuerAuf[k] ? Math.max(0, Math.min(255, 255 - (w.pfad[k]! - 35) * 4)) : 0;
        const ziel = this.allesSehen || e[k]! & bit ? 1 : 0;
        const s = this.sicht[k]! + (ziel - this.sicht[k]!) * zug;
        this.sicht[k] = s; this.sd[k] = s * 255;
      }
    }
    this.farbe.needsUpdate = true; this.wieseT.needsUpdate = true; this.sichtT.needsUpdate = true;
  }

  private uhr = 0; bodenSicht = false; viertelSicht = 0;
  ohneGras(): void { if (this.gras) { this.gruppe.remove(this.gras.netz); this.gras = null; } }
  zeichne(dt: number, eis: number, kam: { x: number; z: number; weite: number }): void {
    this.gras?.zeichne(kam.x, kam.z, kam.weite);
    this.teil(Math.ceil(this.w.h / 14), 0.45);
    this.uhr += dt;
    if (this.stand !== this.w.gelaendeNeu && this.uhr > 0.25) { this.uhr = 0; this.form(); }
    this.wasser.uniforms.uEis!.value = eis;
  }
  tief(k: number): boolean { return this.w.boden[k] === TIEF; }
}
