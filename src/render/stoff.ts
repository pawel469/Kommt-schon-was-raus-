// Ein gemeinsamer Werkstoff für alle Modelle: Vertexfarben, Schnee, Jahreszeiten, Gliedmaßen und Baufortschritt.
import * as THREE from 'three';

export const uni = {
  uSchnee: { value: 0 },
  uLaub: { value: new THREE.Color(1, 1, 1) },
  uZeit: { value: 0 },
  uDunst: { value: new THREE.Vector2(60, 200) }, // ab hier, bis hier wird die Ferne blass
  uWolken: { value: 1 }, // 0 = ohne Wolkenschatten, für die Bildchen der Oberfläche
  uHauch: { value: new THREE.Color(0x9fc6dc) },
};

// ---------- Comic-Licht ----------
// Bausteine, die alle Werkstoffe teilen: Rauschen, Windwellen, ziehende Wolkenschatten und Licht in klaren Stufen
export const RAUSCH = `
float hh(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float rr(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(hh(i), hh(i+vec2(1,0)), f.x), mix(hh(i+vec2(0,1)), hh(i+vec2(1,1)), f.x), f.y); }
`;
export const WIND = `
float windwelle(vec2 p, float t){ float a = rr(vec2(dot(p, vec2(0.87, 0.49)) * 0.22 - t * 0.55, dot(p, vec2(-0.49, 0.87)) * 0.07)); return smoothstep(0.42, 0.9, a); }
uniform float uWolken;
float wolkenlicht(vec2 p, float t){ vec2 q = p * 0.035 - vec2(0.028, 0.014) * t; return mix(1.0 - 0.42 * uWolken, 1.0, smoothstep(0.3, 0.52, rr(q) * 0.7 + rr(q * 2.3 + 5.0) * 0.3)); }
`;
// Für schwache Geräte: kein Wolkenschatten, Wind als einfache Welle, keine Flecken
const SCHLICHT = `
#define SCHLICHT
float windwelle(vec2 p, float t){ return 0.5 + 0.5 * sin(dot(p, vec2(0.3, 0.17)) - t); }
float wolkenlicht(vec2 p, float t){ return 1.0; }
`;
/** Vor dem Bau der Werkstoffe aufrufen */
export function setzeSchlicht(an: boolean): void { Object.assign(THREE.ShaderChunk as unknown as Record<string, string>, { rauschen: RAUSCH, wind: an ? SCHLICHT : WIND }); }
setzeSchlicht(false);
/** Macht aus dem Lambert-Licht ein Comic-Licht. Der Vertexteil muss vWelt liefern */
export function comic(s: { fragmentShader: string }, kante = 0): void {
  s.fragmentShader = s.fragmentShader
    .replace('#include <common>', `#include <common>
varying vec3 vWelt; uniform float uZeit; uniform vec2 uDunst; uniform vec3 uHauch;
float gWolke = 1.0, gSonne = 0.0;
#include <rauschen>
#include <wind>`)
    .replace('#include <lights_lambert_pars_fragment>', STUFEN)
    .replace('#include <opaque_fragment>', `
${kante ? `{ float rd = 1.0 - saturate(dot(normal, normalize(vViewPosition)));
outgoingLight += (diffuseColor.rgb * 0.7 + vec3(0.16, 0.14, 0.09)) * smoothstep(0.52, 0.74, rd) * gSonne * ${kante.toFixed(2)}; }` : ''}
// Schatten kippen leicht ins Blaue
outgoingLight *= mix(vec3(0.94, 0.99, 1.1), vec3(1.0), smoothstep(0.0, 0.6, gSonne));
outgoingLight = mix(outgoingLight, uHauch, 0.62 * smoothstep(uDunst.x, uDunst.y, vViewPosition.z));
#include <opaque_fragment>`);
}
const STUFEN = THREE.ShaderChunk.lights_lambert_pars_fragment.replace(/float dotNL = [^;]+;/, `float roh = dot( geometryNormal, directLight.direction );
	float dotNL = ( smoothstep( 0.0, 0.16, roh ) * 0.62 + smoothstep( 0.42, 0.62, roh ) * 0.2 + 0.1 * saturate( roh ) ) * gWolke;
	gSonne = dotNL * min( 1.0, directLight.color.g );`);
export type Sorte = 'fest' | 'figur' | 'bau' | 'natur';

const KOPF = `
attribute float faerb;
varying float vAuf; varying vec3 vWelt; varying float vLaub;
uniform float uZeit; uniform vec3 uLaub;
#ifdef S_FIGUR
attribute float teil; attribute vec4 iGlied; attribute vec3 iVolk; attribute vec3 iBeruf;
#endif
#ifdef S_BAU
attribute float iBau; varying float vBau; varying vec3 vOrt; varying float vDach;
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
vBau = position.y - iBau; vOrt = position; vDach = step(4.5, faerb);
#endif
#ifdef S_NATUR
{
  vec3 wo = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  float st = max(0.0, position.y - 0.25);
  float wi = sin(uZeit * 1.3 + wo.x * 0.35 + wo.z * 0.27) + 0.5 * sin(uZeit * 2.9 + wo.x) + 2.5 * windwelle(wo.xz, uZeit);
  transformed.x += wi * st * 0.022; transformed.z += wi * st * 0.012;
}
#endif
`;

export function patch(m: THREE.Material, sorte: Sorte, farbig: boolean): void {
  m.defines = { ...(m.defines ?? {}), ['S_' + sorte.toUpperCase()]: 1 };
  if (farbig) m.defines.FARBIG = 1;
  m.customProgramCacheKey = () => sorte + farbig;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uni);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>' + KOPF + '#include <rauschen>\n#include <wind>\n').replace('#include <begin_vertex>', FORM + `
#ifdef FARBIG
  vLaub = step(2.5, faerb);
  #ifdef USE_INSTANCING
  vWelt = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;
  vAuf = normalize(mat3(instanceMatrix) * objectNormal).y;
  #else
  vWelt = (modelMatrix * vec4(transformed, 1.0)).xyz;
  vAuf = normalize(mat3(modelMatrix) * objectNormal).y;
  #endif
  #ifdef S_FIGUR
  if (faerb > 1.5) vColor.rgb *= iBeruf; else if (faerb > 0.5) vColor.rgb *= iVolk;
  #endif
  #ifdef S_NATUR
  if (faerb > 2.5 && faerb < 3.5) vColor.rgb *= uLaub;
  vColor.rgb *= iTon;
  #endif
#endif
`);
    if (farbig) comic(s, sorte === 'bau' || sorte === 'fest' ? 0 : 1);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying float vAuf; varying float vLaub; uniform float uSchnee;
#ifdef S_BAU
varying float vBau; varying vec3 vOrt; varying float vDach;
#endif
`).replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
#ifdef S_BAU
if (vBau > 0.0) discard;
#endif
`).replace('#include <color_fragment>', `#include <color_fragment>
#ifdef FARBIG
gWolke = wolkenlicht(vWelt.xz, uZeit);
#ifdef S_BAU
{ // gemalte Flächen: Schindeln auf dem Dach, weiche Flecken und nachgedunkelter Fuß an der Wand
  float re = vOrt.y * 6.5, zl = floor(re), sp = (vOrt.x + vOrt.z) * 3.6 + 0.5 * mod(zl, 2.0);
  float schindel = (0.86 + 0.26 * hh(vec2(zl, floor(sp)))) * mix(0.72, 1.0, smoothstep(0.0, 0.16, fract(re))) * mix(0.88, 1.0, smoothstep(0.0, 0.08, fract(sp)));
  #ifdef SCHLICHT
  float fleck = 1.0;
  #else
  float fleck = 0.92 + 0.14 * smoothstep(0.4, 0.6, rr(vec2(vOrt.x + vOrt.z, vOrt.y) * 3.0));
  #endif
  diffuseColor.rgb *= mix(fleck * mix(vec3(0.8, 0.82, 0.88), vec3(1.0), smoothstep(-0.1, 0.55, vOrt.y)), vec3(schindel), vDach);
}
#endif
#ifdef S_NATUR
#ifdef SCHLICHT
float blatt = 0.5;
#else
float blatt = rr(vWelt.xz * 7.0 + vWelt.y * 5.3);
#endif
if (vLaub > 0.5) diffuseColor.rgb *= 0.84 + 0.32 * smoothstep(0.42, 0.58, blatt);
#endif
#endif
#ifndef S_FIGUR
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.83, 0.88, 0.95), uSchnee * smoothstep(0.25, 0.6, vAuf) * 0.93);
#endif
`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
#if defined(S_NATUR) && defined(FARBIG)
// ausgefranster Rand: aus der glatten Kugel wird Laub
if (vLaub > 0.5 && dot(normal, normalize(vViewPosition)) < 0.5 * blatt) discard;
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
