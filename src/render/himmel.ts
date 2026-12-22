// Himmel mit Wolken und fernen Bergketten. Nur zu sehen, wenn die Kamera nah am Boden ist.
import * as THREE from 'three';
import { RAUSCH, uni } from './stoff.ts';

export class Himmel {
  netz: THREE.Mesh;
  private u = { uZeit: uni.uZeit, uSchnee: uni.uSchnee, uNach: uni.uNach, uInv: { value: new THREE.Matrix4() }, uWelt: { value: new THREE.Matrix4() } };
  constructor() {
    this.netz = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      depthTest: false, depthWrite: false, uniforms: this.u,
      vertexShader: 'varying vec3 vR; uniform mat4 uInv, uWelt; void main(){ vec4 q = uInv * vec4(position.xy, 1.0, 1.0); vR = mat3(uWelt) * (q.xyz / q.w); gl_Position = vec4(position.xy, 1.0, 1.0); }',
      fragmentShader: `varying vec3 vR; uniform float uZeit, uSchnee, uNach;
${RAUSCH}
float grat(vec2 a, float k){ return rr(a * k + 7.0) * 0.55 + rr(a * k * 2.3 + 1.7) * 0.27 + rr(a * k * 5.1) * 0.13 + rr(a * k * 13.0) * 0.05; }
void main(){
  vec3 d = normalize(vR); float e = d.y; vec2 a = normalize(d.xz);
  vec3 c = mix(vec3(0.80, 0.89, 0.92), vec3(0.36, 0.63, 0.89), smoothstep(0.02, 0.3, e));
  vec2 p = d.xz / (max(e, 0.0) + 0.16) + vec2(uZeit * 0.006, 0.0);
  float w = rr(p * 1.1) * 0.5 + rr(p * 2.4 + 3.0) * 0.3 + rr(p * 5.5) * 0.2;
  c = mix(c, vec3(0.97, 0.97, 0.93), smoothstep(0.52, 0.72, w) * 0.85);
  // drei Bergketten, je weiter weg desto blasser
  for (int i = 0; i < 3; i++) {
    float t = float(i), h = (0.5 - 0.13 * t) * pow(grat(a, 2.2 + t * 1.3), 1.4) + 0.012;
    // Rinnen und Grate laufen schräg den Hang hinab
    float dr = e * (0.7 - 0.5 * t); vec2 b = vec2(a.x * cos(dr) - a.y * sin(dr), a.x * sin(dr) + a.y * cos(dr)) * (1.0 + e * 0.5);
    float falte = (1.0 - abs(rr(b * (11.0 + 3.0 * t) + vec2(e * 14.0, -e * 9.0)) * 2.0 - 1.0)) * 0.6 + rr(b * (27.0 + 7.0 * t) - vec2(e * 25.0, e * 31.0)) * 0.4;
    vec3 berg = mix(vec3(0.44, 0.53, 0.62), vec3(0.40, 0.49, 0.47), t * 0.5) + (smoothstep(0.35, 0.85, falte) - 0.5) * vec3(0.13, 0.12, 0.09) * (0.5 + 0.35 * t);
    berg = mix(berg, vec3(0.90, 0.93, 0.95), max(uSchnee * 0.75, smoothstep(0.1, 0.16, e)) * smoothstep(0.45, 0.8, falte));
    berg = mix(berg, vec3(0.76, 0.84, 0.84), 0.85 - 0.85 * smoothstep(-0.02, 0.02 + h * 0.5, e));
    c = mix(c, berg, smoothstep(0.0015, -0.0015, e - h));
  }
  if (uNach > 0.5) c = pow(c, vec3(2.1)) * 1.25; // das Nachbild rechnet in Lichtwerten
  gl_FragColor = vec4(c, 1.0);
}`,
    }));
    this.netz.frustumCulled = false; this.netz.renderOrder = -10;
  }
  zeichne(k: THREE.PerspectiveCamera): void {
    // Schaut die Kamera steil nach unten, ist kein Himmel im Bild: dann gar nicht erst rechnen
    const m = k.matrixWorld.elements; this.netz.visible = Math.asin(Math.min(1, m[9]!)) - (k.fov * Math.PI) / 360 < 0.04; if (!this.netz.visible) return;
    this.u.uInv.value.copy(k.projectionMatrixInverse); this.u.uWelt.value.copy(k.matrixWorld);
  }
}
