// Das fertige Bild nachbearbeiten: Schatten in Ecken und Fugen, Tonwerte, Farbstimmung, leichter Randabfall.
import * as THREE from 'three';
import { uni } from './stoff.ts';

const FLAECHE = 'varying vec2 vU; void main(){ vU = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }';
export class Nachbild {
  private bild: THREE.WebGLRenderTarget; private ecke: THREE.WebGLRenderTarget; private farbig: THREE.WebGLRenderTarget; private glatt: THREE.ShaderMaterial;
  private s = new THREE.Scene(); private k = new THREE.Camera(); private netz: THREE.Mesh;
  private ao: THREE.ShaderMaterial; private fertig: THREE.ShaderMaterial;
  constructor(proben: number, taster: number) {
    const tiefe = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
    this.bild = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: proben, depthTexture: tiefe });
    this.ecke = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false });
    this.farbig = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false });
    const inv = { value: new THREE.Matrix4() }, proj = { value: new THREE.Matrix4() }, tTiefe = { value: tiefe }, uPx = { value: new THREE.Vector2() };
    this.ao = new THREE.ShaderMaterial({
      depthTest: false, depthWrite: false, defines: { N: taster }, uniforms: { tTiefe, inv, proj, uPx }, vertexShader: FLAECHE,
      fragmentShader: `varying vec2 vU; uniform highp sampler2D tTiefe; uniform mat4 inv, proj; uniform vec2 uPx;
vec3 ort(vec2 u){ vec4 q = inv * vec4(vec3(u, texture2D(tTiefe, u).r) * 2.0 - 1.0, 1.0); return q.xyz / q.w; }
void main(){
  vec3 p = ort(vU); if (-p.z > 150.0) { gl_FragColor = vec4(1.0); return; }
  vec3 r = ort(vU + vec2(uPx.x, 0.0)) - p, l = p - ort(vU - vec2(uPx.x, 0.0)), o = ort(vU + vec2(0.0, uPx.y)) - p, u = p - ort(vU - vec2(0.0, uPx.y));
  vec3 n = normalize(cross(abs(r.z) < abs(l.z) ? r : l, abs(o.z) < abs(u.z) ? o : u));
  float w0 = 6.2832 * fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(0.06711, 0.00584)))), s = 0.0;
  float weit = clamp(-p.z * 0.035, 0.45, 2.2); // Reichweite in Feldern
  for (int i = 0; i < N; i++) {
    float f = (float(i) + 0.5) / float(N), w = w0 + float(i) * 2.39996, ra = weit * f;
    vec2 d = vec2(cos(w), sin(w)) * ra * vec2(proj[0][0], proj[1][1]) / -p.z * 0.5;
    vec3 v = ort(vU + d) - p; float a = length(v);
    s += max(0.0, dot(v / max(a, 1e-4), n) - 0.12) * smoothstep(weit * 1.6, weit * 0.4, a);
  }
  gl_FragColor = vec4(vec3(1.0 - min(1.0, s * 2.1 / float(N))), 1.0);
}` });
    this.fertig = new THREE.ShaderMaterial({
      depthTest: false, depthWrite: false, uniforms: { tBild: { value: this.bild.texture }, tEcke: { value: this.ecke.texture }, tTiefe, inv, uPx, uHell: { value: 1.2 }, uDunst: uni.uDunst, uSchnee: uni.uSchnee }, vertexShader: FLAECHE,
      fragmentShader: `varying vec2 vU; uniform sampler2D tBild, tEcke; uniform highp sampler2D tTiefe; uniform mat4 inv; uniform vec2 uPx, uDunst; uniform float uHell, uSchnee;
float weg(vec2 u){ vec4 q = inv * vec4(0.0, 0.0, texture2D(tTiefe, u).r * 2.0 - 1.0, 1.0); return -q.z / q.w; }
void main(){
  float z = weg(vU), s = 0.0, g = 0.0;
  for (int y = -2; y < 2; y++) for (int x = -2; x < 2; x++) { vec2 u = vU + (vec2(float(x), float(y)) + 0.5) * uPx * 2.0; float k = 1.0 / (0.02 + abs(weg(u) - z)); s += texture2D(tEcke, u).r * k; g += k; }
  float ao = mix(s / g, 1.0, smoothstep(uDunst.x, uDunst.y, z));
  vec3 c = texture2D(tBild, vU).rgb * uHell * mix(vec3(0.5, 0.46, 0.4), vec3(1.0), ao);
  // weiche Kurve: helle Stellen brennen nicht aus
  c = 1.0 - exp(-c * (1.35 + 0.75 * uSchnee));
  c = pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2));
  float h = dot(c, vec3(0.3, 0.59, 0.11));
  // blass und luftig: kein Schwarz, warme Lichter
  c = mix(vec3(h), c, 1.08) * vec3(0.93, 0.93, 0.91) + vec3(0.065, 0.068, 0.055) + vec3(0.02, 0.01, -0.02) * smoothstep(0.4, 0.9, h) * (1.0 - uSchnee);
  c *= 1.0 - 0.06 * smoothstep(0.35, 0.85, length(vU - 0.5));
  gl_FragColor = vec4(c + (fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(0.06711, 0.00584)))) - 0.5) / 255.0, 1.0);
}` });
    // Kanten suchen und entlang der Kante mitteln (nach dem bekannten FXAA-Verfahren)
    this.glatt = new THREE.ShaderMaterial({
      depthTest: false, depthWrite: false, uniforms: { tBild: { value: this.farbig.texture }, uPx }, vertexShader: FLAECHE,
      fragmentShader: `varying vec2 vU; uniform sampler2D tBild; uniform vec2 uPx;
float he(vec3 c){ return dot(c, vec3(0.299, 0.587, 0.114)); }
void main(){
  vec3 m = texture2D(tBild, vU).rgb;
  float a = he(texture2D(tBild, vU + vec2(-1.0, -1.0) * uPx).rgb), b = he(texture2D(tBild, vU + vec2(1.0, -1.0) * uPx).rgb), c = he(texture2D(tBild, vU + vec2(-1.0, 1.0) * uPx).rgb), d = he(texture2D(tBild, vU + uPx).rgb), e = he(m);
  float mi = min(e, min(min(a, b), min(c, d))), ma = max(e, max(max(a, b), max(c, d)));
  if (ma - mi < max(0.03, ma * 0.08)) { gl_FragColor = vec4(m, 1.0); return; }
  vec2 r = vec2((c + d) - (a + b), (a + c) - (b + d));
  float k = 1.0 / (min(abs(r.x), abs(r.y)) + max((a + b + c + d) * 0.03, 0.008));
  r = clamp(r * k, -8.0, 8.0) * uPx;
  vec3 p = 0.5 * (texture2D(tBild, vU + r * (1.0 / 3.0 - 0.5)).rgb + texture2D(tBild, vU + r * (2.0 / 3.0 - 0.5)).rgb);
  vec3 q = p * 0.5 + 0.25 * (texture2D(tBild, vU - r * 0.5).rgb + texture2D(tBild, vU + r * 0.5).rgb);
  float h = he(q); gl_FragColor = vec4(h < mi || h > ma ? p : q, 1.0);
}` });
    this.netz = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.ao); this.netz.frustumCulled = false; this.s.add(this.netz);
    this.setze = (k) => { inv.value.copy(k.projectionMatrixInverse); proj.value.copy(k.projectionMatrix); };
    this.px = uPx.value;
  }
  private setze: (k: THREE.PerspectiveCamera) => void; private px: THREE.Vector2;
  zeichne(r: THREE.WebGLRenderer, s: THREE.Scene, k: THREE.PerspectiveCamera): void {
    const g = r.getDrawingBufferSize(new THREE.Vector2());
    if (this.bild.width !== g.x || this.bild.height !== g.y) { this.bild.setSize(g.x, g.y); this.farbig.setSize(g.x, g.y); this.ecke.setSize(Math.ceil(g.x / 2), Math.ceil(g.y / 2)); this.px.set(1 / g.x, 1 / g.y); }
    uni.uNach.value = 1; r.setRenderTarget(this.bild); r.render(s, k); uni.uNach.value = 0;
    this.setze(k);
    this.netz.material = this.ao; r.setRenderTarget(this.ecke); r.render(this.s, this.k);
    this.netz.material = this.fertig; r.setRenderTarget(this.farbig); r.render(this.s, this.k);
    this.netz.material = this.glatt; r.setRenderTarget(null); r.render(this.s, this.k);
  }
  weg(): void { this.bild.dispose(); this.ecke.dispose(); this.farbig.dispose(); this.glatt.dispose(); this.ao.dispose(); this.fertig.dispose(); }
}
