// Wogendes Gras rund um den Blickpunkt. Die Büschel liegen in einem festen Raster, das mit der Kamera mitwandert; Höhe und Farbe kommen aus den Bodentexturen.
import * as THREE from 'three';
import { comic, uni } from './stoff.ts';

const HALME = 7;
export class Gras {
  netz: THREE.Mesh;
  private u = { uMitte: { value: new THREE.Vector2() }, uFeld: { value: 1 }, uGross: { value: 1 } };
  constructor(gemein: Record<string, { value: unknown }>, seite: number, breite: number) {
    this.u.uFeld.value = breite;
    const g = new THREE.InstancedBufferGeometry(), pos: number[] = [];
    for (let i = 0; i < HALME; i++) {
      const w = i * 2.4 + 0.5, x = Math.cos(w * 1.7) * 0.09, z = Math.sin(w * 1.7) * 0.09, c = Math.cos(w) * 0.024, s = Math.sin(w) * 0.024, h = 0.75 + (i % 3) * 0.16;
      // geschwungener Halm aus zwei Gliedern
      const kx = Math.cos(w * 3), kz = Math.sin(w * 3), d = 0.55, A = [x - d * c, 0, z - d * s], B = [x + d * c, 0, z + d * s], C = [x - d * c * 0.7 + kx * 0.025, h * 0.55, z - d * s * 0.7 + kz * 0.025], D = [x + d * c * 0.7 + kx * 0.025, h * 0.55, z + d * s * 0.7 + kz * 0.025], E = [x + kx * 0.1, h, z + kz * 0.1];
      pos.push(...A, ...B, ...D, ...A, ...D, ...C, ...C, ...D, ...E);
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
    const p = new Float32Array(seite * seite * 3);
    for (let i = 0; i < seite * seite; i++) {
      p[i * 3] = ((i % seite) + Math.random()) / seite; p[i * 3 + 1] = (((i / seite) | 0) + Math.random()) / seite; p[i * 3 + 2] = Math.random();
    }
    g.setAttribute('platz', new THREE.InstancedBufferAttribute(p, 3)); g.instanceCount = seite * seite;
    const m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, uni, gemein, this.u);
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute vec3 platz; varying vec3 vWelt; varying vec3 vHalm; varying float vSpitze;
uniform sampler2D tFarbe, tHoch, tWiese, tSicht; uniform vec2 uMass, uMitte; uniform float uFeld, uGross, uZeit, uSchnee; uniform vec3 uLaub;
#include <rauschen>
#include <wind>`).replace('#include <begin_vertex>', `
vec2 ort = uMitte + mod(platz.xy * uFeld - uMitte + 0.5 * uFeld, uFeld) - 0.5 * uFeld;
vec2 uv0 = (ort + 0.5) / uMass;
float rand = 1.0 - smoothstep(0.7, 1.0, length(ort - uMitte) / (0.5 * uFeld));
float gross = smoothstep(0.45, 0.95, texture2D(tWiese, uv0).r + (platz.z - 0.5) * 0.5) * rand * uGross * step(0.75, texture2D(tSicht, uv0).r); // nichts verraten, was noch unter Wolken liegt
gross *= (0.13 + 0.11 * platz.z + 0.13 * rr(ort * 0.45)) * (1.0 - uSchnee * 0.55);
float boe = windwelle(ort, uZeit);
vec3 transformed = vec3(position.x * step(0.001, gross), position.y * gross, position.z * step(0.001, gross));
transformed.xz += vec2(0.8, 0.45) * position.y * gross * (boe * 1.1 - 0.15 + 0.18 * sin(uZeit * 3.0 + platz.z * 6.3 + ort.x));
transformed += vec3(ort.x, texture2D(tHoch, uv0).r - 0.02, ort.y);
vec3 grund = texture2D(tFarbe, uv0).rgb;
vec3 spitze = mix(grund * mix(vec3(1.15, 1.18, 0.95), vec3(1.3, 1.22, 0.95), smoothstep(0.35, 0.75, rr(ort * 0.35) + (platz.z - 0.5) * 0.4)), vec3(0.5, 0.62, 0.27), 0.15 + 0.4 * boe) * mix(vec3(1.0), uLaub, 0.35);
vHalm = mix(mix(grund * 0.86, spitze, position.y), vec3(0.8, 0.86, 0.93), uSchnee * (0.45 + 0.4 * position.y));
vSpitze = position.y; vWelt = transformed;`);
      comic(s);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vHalm;')
        .replace('#include <color_fragment>', 'diffuseColor.rgb = vHalm; gWolke = wolkenlicht(vWelt.xz, uZeit);')
        .replace('#include <normal_fragment_maps>', 'normal = normalize(vNormal);');
    };
    this.netz = new THREE.Mesh(g, m); this.netz.frustumCulled = false; this.netz.receiveShadow = true;
  }
  /** Aus großer Höhe sieht man keine Halme mehr, dort trägt der Boden das Bild allein */
  zeichne(x: number, z: number, weite: number): void {
    this.u.uMitte.value.set(x, z);
    const g = 1 - Math.min(1, Math.max(0, (weite - 44) / 18));
    this.u.uGross.value = g; this.netz.visible = g > 0.01;
  }
}
