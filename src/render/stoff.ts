// Ein gemeinsamer Werkstoff für alle Modelle: Vertexfarben, Schnee, Jahreszeiten, Gliedmaßen und Baufortschritt.
import * as THREE from 'three';

export const uni = {
  uSchnee: { value: 0 },
  uLaub: { value: new THREE.Color(1, 1, 1) },
  uZeit: { value: 0 },
};
export type Sorte = 'fest' | 'figur' | 'bau' | 'natur';

const KOPF = `
attribute float faerb;
varying float vAuf;
uniform float uZeit; uniform vec3 uLaub;
#ifdef S_FIGUR
attribute float teil; attribute vec4 iGlied; attribute vec3 iVolk; attribute vec3 iBeruf;
#endif
#ifdef S_BAU
attribute float iBau; varying float vBau;
#endif
#ifdef S_NATUR
attribute float iTon;
#endif
`;
const FORM = `
#include <begin_vertex>
#ifdef S_FIGUR
{
  float w = 0.0; float py = 0.0;
  if (teil > 3.5) { w = iGlied.w; py = 0.63; }
  else if (teil > 2.5) { w = iGlied.z; py = 0.63; }
  else if (teil > 1.5) { w = -iGlied.x; py = 0.33; }
  else if (teil > 0.5) { w = iGlied.x; py = 0.33; }
  float c = cos(w), s = sin(w);
  float yy = transformed.y - py;
  transformed.yz = vec2(yy * c - transformed.z * s + py, yy * s + transformed.z * c);
  transformed.y += iGlied.y;
}
#endif
#ifdef S_BAU
vBau = position.y - iBau;
#endif
#ifdef S_NATUR
{
  vec3 wo = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  float st = max(0.0, position.y - 0.25);
  float wi = sin(uZeit * 1.3 + wo.x * 0.35 + wo.z * 0.27) + 0.5 * sin(uZeit * 2.9 + wo.x);
  transformed.x += wi * st * 0.018; transformed.z += wi * st * 0.01;
}
#endif
`;

export function patch(m: THREE.Material, sorte: Sorte, farbig: boolean): void {
  m.defines = { ...(m.defines ?? {}), ['S_' + sorte.toUpperCase()]: 1 };
  if (farbig) m.defines.FARBIG = 1;
  m.customProgramCacheKey = () => sorte + farbig;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uni);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>' + KOPF).replace('#include <begin_vertex>', FORM + `
#ifdef FARBIG
  #ifdef USE_INSTANCING
  vAuf = normalize(mat3(instanceMatrix) * objectNormal).y;
  #else
  vAuf = normalize(mat3(modelMatrix) * objectNormal).y;
  #endif
  #ifdef S_FIGUR
  if (faerb > 1.5) vColor.rgb *= iBeruf; else if (faerb > 0.5) vColor.rgb *= iVolk;
  #endif
  #ifdef S_NATUR
  if (faerb > 2.5) vColor.rgb *= uLaub;
  vColor.rgb *= iTon;
  #endif
#endif
`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying float vAuf; uniform float uSchnee;
#ifdef S_BAU
varying float vBau;
#endif
`).replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
#ifdef S_BAU
if (vBau > 0.0) discard;
#endif
`).replace('#include <color_fragment>', `#include <color_fragment>
#ifndef S_FIGUR
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.83, 0.88, 0.95), uSchnee * smoothstep(0.25, 0.6, vAuf) * 0.93);
#endif
`);
  };
}

export function stoff(sorte: Sorte): { farbe: THREE.Material; tiefe: THREE.Material } {
  const farbe = new THREE.MeshLambertMaterial({ vertexColors: true, side: sorte === 'bau' ? THREE.DoubleSide : THREE.FrontSide });
  patch(farbe, sorte, true);
  const tiefe = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  patch(tiefe, sorte, false);
  return { farbe, tiefe };
}

const NULLM = new THREE.Matrix4().makeScale(0, 0, 0);
/** Wachsende Instanzliste mit Zusatzdaten je Instanz */
export class Schar {
  netz!: THREE.InstancedMesh;
  n = 0; platz = 0;
  private geo: THREE.BufferGeometry; private st: { farbe: THREE.Material; tiefe: THREE.Material };
  private extra: Record<string, number>; private eltern: THREE.Object3D; private wirft: boolean;
  daten: Record<string, Float32Array> = {};
  constructor(eltern: THREE.Object3D, geo: THREE.BufferGeometry, st: { farbe: THREE.Material; tiefe: THREE.Material }, extra: Record<string, number> = {}, wirft = true, platz = 16) {
    this.eltern = eltern; this.geo = geo.index ? geo.toNonIndexed() : geo; this.st = st; this.extra = extra; this.wirft = wirft;
    this.wachse(platz);
  }
  private wachse(platz: number): void {
    const alt = this.netz, g = new THREE.BufferGeometry();
    for (const [k, a] of Object.entries(this.geo.attributes)) g.setAttribute(k, a);
    const neu = new THREE.InstancedMesh(g, this.st.farbe, platz);
    neu.customDepthMaterial = this.st.tiefe;
    neu.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    if (alt) (neu.instanceMatrix.array as Float32Array).set(alt.instanceMatrix.array as Float32Array);
    for (const [k, z] of Object.entries(this.extra)) {
      const arr = new Float32Array(platz * z);
      if (this.daten[k]) arr.set(this.daten[k]!);
      this.daten[k] = arr;
      const at = new THREE.InstancedBufferAttribute(arr, z); at.setUsage(THREE.DynamicDrawUsage);
      g.setAttribute(k, at);
    }
    neu.frustumCulled = false; neu.castShadow = this.wirft; neu.receiveShadow = true;
    if (alt) { this.eltern.remove(alt); alt.geometry.dispose(); alt.dispose(); }
    this.eltern.add(neu); this.netz = neu; this.platz = platz;
  }
  leeren(): void { this.n = 0; }
  /** liefert den Index der neuen Instanz */
  dazu(m: THREE.Matrix4): number {
    if (this.n >= this.platz) this.wachse(this.platz * 2);
    m.toArray(this.netz.instanceMatrix.array as Float32Array, this.n * 16);
    return this.n++;
  }
  fertig(): void {
    this.netz.count = this.n; this.netz.visible = this.n > 0;
    if (!this.n) return;
    this.netz.instanceMatrix.clearUpdateRanges(); this.netz.instanceMatrix.addUpdateRange(0, this.n * 16);
    this.netz.instanceMatrix.needsUpdate = true;
    for (const [k, z] of Object.entries(this.extra)) {
      const a = this.netz.geometry.getAttribute(k) as THREE.InstancedBufferAttribute;
      a.clearUpdateRanges(); a.addUpdateRange(0, this.n * z); a.needsUpdate = true;
    }
  }
  weg(): void { this.eltern.remove(this.netz); this.netz.geometry.dispose(); this.netz.dispose(); }
}
export { NULLM };
