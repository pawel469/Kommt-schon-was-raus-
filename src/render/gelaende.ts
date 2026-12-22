// Boden und Wasser. Farben kommen aus dem Spielzustand (Wege, Felder, Baugrund) in eine kleine Textur, der Rest entsteht im Shader.
import * as THREE from 'three';
import type { Welt } from '../sim/welt.ts';
import { BERG, FLACH, GIPFEL, GRAS, SAND, TIEF } from '../sim/karte.ts';
import { rauschen } from '../sim/zufall.ts';
import { uni } from './stoff.ts';

export const NEBEL = new THREE.Color(0x1b2830);
const RAUSCH = `
float hh(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float rr(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(hh(i), hh(i+vec2(1,0)), f.x), mix(hh(i+vec2(0,1)), hh(i+vec2(1,1)), f.x), f.y); }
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
  allesSehen = false;

  constructor(w: Welt, ich: number) {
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
    const gemein = { tFarbe: { value: this.farbe }, tHoehe: { value: this.hoeheT }, tSicht: { value: this.sichtT }, uMass: { value: new THREE.Vector2(b, h) }, uNebel: { value: NEBEL } };
    const mat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    mat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, gemein, uni);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying float vAuf;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = position; vAuf = normal.y;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vW; varying float vAuf; uniform sampler2D tFarbe, tSicht; uniform vec2 uMass; uniform vec3 uNebel; uniform float uSchnee;
${RAUSCH}`)
        .replace('#include <color_fragment>', `
float n1 = rr(vW.xz * 1.7), n2 = rr(vW.xz * 6.5 + 9.0), n3 = rr(vW.xz * 0.35);
vec2 zitter = (vec2(n1, rr(vW.zx * 1.9 + 31.0)) - 0.5) * 0.9;
vec4 bo = texture2D(tFarbe, (vW.xz + 0.5 + zitter) / uMass);
vec3 g = bo.rgb * (0.86 + 0.2 * n2 + 0.12 * (n3 - 0.5));
float steil = smoothstep(0.82, 0.62, vAuf + (n1 - 0.5) * 0.12);
g = mix(g, vec3(0.25, 0.225, 0.19) * (0.75 + 0.5 * n2), steil * step(0.0, vW.y));
float schnee = max(uSchnee * bo.a, smoothstep(6.4, 7.6, vW.y + n1 * 0.8)) * smoothstep(0.5, 0.78, vAuf + (n2 - 0.5) * 0.2);
schnee *= smoothstep(0.0, 0.3, vW.y + (n1 - 0.5) * 0.3);
g = mix(g, vec3(0.80, 0.86, 0.94) * (0.93 + 0.1 * n2), schnee);
diffuseColor.rgb = g;`)
        .replace('#include <opaque_fragment>', `float si = smoothstep(0.1, 0.9, texture2D(tSicht, (vW.xz + 0.5) / uMass).r);
outgoingLight = mix(uNebel, outgoingLight, si);
#include <opaque_fragment>`);
    };
    const boden = new THREE.Mesh(this.geo, mat);
    boden.receiveShadow = true; boden.frustumCulled = false;
    this.gruppe.add(boden);

    this.wasser = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { ...gemein, uZeit: uni.uZeit, uEis: { value: 0 }, uSonne: { value: new THREE.Vector3(0.5, 0.75, 0.4).normalize() } },
      vertexShader: 'varying vec3 vW; void main(){ vec4 p = modelMatrix * vec4(position, 1.0); vW = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
      fragmentShader: `varying vec3 vW; uniform sampler2D tHoehe, tSicht; uniform vec2 uMass; uniform vec3 uNebel, uSonne; uniform float uZeit, uEis;
${RAUSCH}
void main(){
  vec2 uv = (vW.xz + 0.5) / uMass;
  vec2 rand = step(vec2(0.0), uv) * step(uv, vec2(1.0)); float drin = rand.x * rand.y;
  float tief = mix(3.0, 3.0 - texture2D(tHoehe, uv).r * 4.0, drin);
  float w1 = rr(vW.xz * 0.9 + uZeit * vec2(0.35, 0.22)), w2 = rr(vW.xz * 2.1 - uZeit * vec2(0.3, 0.42));
  vec3 no = normalize(vec3((w1 - 0.5) * 0.5 + (w2 - 0.5) * 0.35, 1.0, (w2 - w1) * 0.4));
  vec3 blick = normalize(cameraPosition - vW);
  float glanz = pow(max(dot(reflect(-uSonne, no), blick), 0.0), 60.0) * 0.5;
  vec3 c = mix(vec3(0.10, 0.36, 0.38), vec3(0.018, 0.11, 0.19), smoothstep(0.1, 1.6, tief));
  c += (w1 * w2 - 0.25) * 0.05 + glanz;
  float a = mix(0.42, 0.96, smoothstep(0.0, 1.0, tief));
  float saum = smoothstep(0.2, 0.02, tief + (w2 - 0.5) * 0.16 + sin(uZeit * 0.9 + w1 * 5.0) * 0.03);
  c = mix(c, vec3(0.8, 0.9, 0.9), saum * 0.75); a = max(a, saum * 0.7);
  float e1 = rr(vW.xz * 1.1), e2 = rr(vW.xz * 0.5 + 7.0);
  float eis = uEis * smoothstep(1.3, 1.05, tief + (e1 - 0.5) * 0.3);
  float riss = smoothstep(0.03, 0.0, abs(rr(vW.xz * 0.8 + 3.0) - 0.5)) * 0.35 + smoothstep(0.02, 0.0, abs(rr(vW.xz * 1.9) - 0.45)) * 0.2;
  vec3 ec = mix(vec3(0.42, 0.62, 0.72), vec3(0.74, 0.84, 0.90), smoothstep(0.35, 0.7, e2)) - riss * 0.4 + rr(vW.xz * 7.0) * 0.05;
  c = mix(c, ec, eis); a = mix(a, 0.97, eis);
  float si = smoothstep(0.1, 0.9, texture2D(tSicht, uv).r) * drin;
  c = mix(uNebel, c, si); a = mix(1.0, a, si);
  gl_FragColor = vec4(c, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
    });
    const see = new THREE.Mesh(new THREE.PlaneGeometry(b + 500, h + 500), this.wasser);
    see.rotation.x = -Math.PI / 2; see.position.set(b / 2, 0, h / 2); see.renderOrder = 1; see.frustumCulled = false;
    this.gruppe.add(see);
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
      this.hd[k] = Math.max(0, Math.min(255, ((z[k]! + 3) / 4) * 255));
    }
    p.needsUpdate = true; no.needsUpdate = true; this.hoeheT.needsUpdate = true;
    this.stand = w.gelaendeNeu;
  }

  /** Grundfarbe eines Feldes in sRGB 0..255, auch für die Übersichtskarte */
  farbeVon(k: number, aus: number[]): void {
    const w = this.w, bo = w.boden[k]!, t = this.ton[k]!, z = w.hoehe[k]!;
    let r: number, g: number, b: number, s = 1;
    if (bo === GRAS) { const q = Math.min(1, Math.max(0, (t - 0.3) * 2.4)); r = 98 + q * 40; g = 126 + q * 18; b = 70 + q * 12; const u = Math.min(1, z / 5); r += u * 14; g += u * 5; b += u * 10; }
    else if (bo === SAND) { r = 206; g = 184; b = 130; s = 0.85; }
    else if (bo === BERG) { const q = t * 26; r = 118 + q; g = 109 + q; b = 96 + q; if (z < 1.6) { r -= 6; g += 8; b -= 14; } }
    else if (bo === GIPFEL) { r = 158; g = 156; b = 154; }
    else if (bo === FLACH) { r = 150; g = 142; b = 104; }
    else { r = 60; g = 80; b = 82; }
    const erz = w.erz[k]!;
    if (erz && bo === BERG && (w.kundig[k]! & (1 << this.ich))) { const e = ERZTON[erz]!, m = 0.3; r += (e[0] - r) * m; g += (e[1] - g) * m; b += (e[2] - b) * m; }
    const f = w.feld[k]!, pf = w.pfad[k]!;
    if (w.strasse[k] === 2) { r = 146; g = 134; b = 114; s = 0; }
    else if (f) { r = 122; g = 88; b = 54; s = 0.9; }
    else if (pf > 12 && bo >= SAND) { const m = Math.min(0.85, pf / 170); r += (164 - r) * m; g += (130 - g) * m; b += (86 - b) * m; s = 1 - m * 0.75; }
    if (w.gebAuf[k] || w.tuerAuf[k]) { r += (150 - r) * 0.65; g += (122 - g) * 0.65; b += (84 - b) * 0.65; s = Math.min(s, 0.55); }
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
        const ziel = this.allesSehen || e[k]! & bit ? 1 : 0;
        const s = this.sicht[k]! + (ziel - this.sicht[k]!) * zug;
        this.sicht[k] = s; this.sd[k] = s * 255;
      }
    }
    this.farbe.needsUpdate = true; this.sichtT.needsUpdate = true;
  }

  private uhr = 0;
  zeichne(dt: number, eis: number): void {
    this.teil(Math.ceil(this.w.h / 14), 0.45);
    this.uhr += dt;
    if (this.stand !== this.w.gelaendeNeu && this.uhr > 0.25) { this.uhr = 0; this.form(); }
    this.wasser.uniforms.uEis!.value = eis;
  }
  tief(k: number): boolean { return this.w.boden[k] === TIEF; }
}
