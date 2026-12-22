// Rauch, Funken, Staub, Blut, Schnee: ein einziger Punktevorrat
import * as THREE from 'three';

const N = 1600;
export class Teilchen {
  punkte: THREE.Points;
  private p = new Float32Array(N * 3); private c = new Float32Array(N * 4); private g = new Float32Array(N);
  private v = new Float32Array(N * 3); private leben = new Float32Array(N); private dauer = new Float32Array(N);
  private wuchs = new Float32Array(N); private fall = new Float32Array(N); private al = new Float32Array(N);
  private i = 0; private mat: THREE.ShaderMaterial;
  constructor() {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); geo.setAttribute('farbe', new THREE.BufferAttribute(this.c, 4)); geo.setAttribute('gr', new THREE.BufferAttribute(this.g, 1));
    this.mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { uS: { value: 600 } },
      vertexShader: 'attribute vec4 farbe; attribute float gr; varying vec4 vF; uniform float uS; void main(){ vF = farbe; vec4 m = modelViewMatrix * vec4(position,1.0); gl_Position = projectionMatrix * m; gl_PointSize = farbe.a > 0.0 ? gr * uS / -m.z : 0.0; }',
      fragmentShader: 'varying vec4 vF; void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; gl_FragColor = vec4(vF.rgb, vF.a * smoothstep(0.5, 0.28, d)); \n#include <colorspace_fragment>\n }',
    });
    this.punkte = new THREE.Points(geo, this.mat); this.punkte.frustumCulled = false; this.punkte.renderOrder = 5;
  }
  dazu(x: number, y: number, z: number, vx: number, vy: number, vz: number, farbe: number, gr: number, dauer: number, o: { wuchs?: number; fall?: number; a?: number } = {}): void {
    const i = this.i; this.i = (i + 1) % N;
    this.p.set([x, y, z], i * 3); this.v.set([vx, vy, vz], i * 3);
    F.set(farbe); this.c.set([F.r, F.g, F.b, 0.001], i * 4);
    this.g[i] = gr; this.leben[i] = this.dauer[i] = dauer; this.wuchs[i] = o.wuchs ?? 0; this.fall[i] = o.fall ?? 0; this.al[i] = o.a ?? 0.8;
  }
  wolke(n: number, x: number, y: number, z: number, streu: number, farbe: number, gr: number, dauer: number, o: { hoch?: number; wuchs?: number; fall?: number; a?: number } = {}): void {
    for (let k = 0; k < n; k++) {
      const w = Math.random() * 6.28, r = Math.random() * streu;
      this.dazu(x + Math.cos(w) * r * 0.4, y, z + Math.sin(w) * r * 0.4, Math.cos(w) * r, (o.hoch ?? 1) * (0.5 + Math.random()), Math.sin(w) * r, farbe, gr * (0.7 + Math.random() * 0.6), dauer * (0.6 + Math.random() * 0.6), o);
    }
  }
  zeichne(dt: number, massstab: number): void {
    this.mat.uniforms.uS!.value = massstab;
    for (let i = 0; i < N; i++) {
      if (this.leben[i]! <= 0) continue;
      this.leben[i]! -= dt;
      const q = this.leben[i]! / this.dauer[i]!;
      if (q <= 0) { this.c[i * 4 + 3] = 0; continue; }
      this.v[i * 3 + 1]! -= this.fall[i]! * dt;
      this.p[i * 3]! += this.v[i * 3]! * dt; this.p[i * 3 + 1]! += this.v[i * 3 + 1]! * dt; this.p[i * 3 + 2]! += this.v[i * 3 + 2]! * dt;
      this.g[i]! += this.wuchs[i]! * dt;
      this.c[i * 4 + 3] = this.al[i]! * Math.min(1, q * 1.6, (1 - q) * 8 + 0.1);
    }
    const a = this.punkte.geometry.attributes;
    a.position!.needsUpdate = true; a.farbe!.needsUpdate = true; a.gr!.needsUpdate = true;
  }
}
const F = new THREE.Color();
