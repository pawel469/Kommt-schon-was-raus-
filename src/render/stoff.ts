// Ein gemeinsamer Werkstoff für alle Modelle: Vertexfarben, Schnee, Jahreszeiten, Gliedmaßen und Baufortschritt.
import * as THREE from 'three';
import { MUSTER, blattwerk } from './oberflaeche.ts';

export const uni = {
  uSchnee: { value: 0 },
  uLaub: { value: new THREE.Color(1, 1, 1) },
  uZeit: { value: 0 },
  uDunst: { value: new THREE.Vector2(60, 200) }, // ab hier, bis hier wird die Ferne blass
  uWolken: { value: 1 }, // 0 = ohne Wolkenschatten, für die Bildchen der Oberfläche
  uHauch: { value: new THREE.Color(0xb2bfb8) },
  uNach: { value: 0 }, // 1 = Tonwerte macht das Nachbild
  tBlatt: { value: null as THREE.Texture | null },
};

// ---------- Licht ----------
// Bausteine, die alle Werkstoffe teilen: Rauschen, Windwellen, ziehende Wolkenschatten und weiches Sonnenlicht
export const RAUSCH = `
float hh(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float rr(vec2 p){ vec2 i = floor(p), f = p - i; f = f*f*(3.0-2.0*f);
  return mix(mix(hh(i), hh(i+vec2(1,0)), f.x), mix(hh(i+vec2(0,1)), hh(i+vec2(1,1)), f.x), f.y); }
`;
/** Rauschen für Feinheiten: verschwindet, bevor es feiner als ein Bildpunkt wird, sonst flimmert und pixelt es. Nur im Fragmentteil */
export const FEIN = 'float rx(vec2 p){ return mix(rr(p), 0.5, smoothstep(0.3, 0.8, max(length(dFdx(p)), length(dFdy(p))))); }\n';
export const WIND = `
float windwelle(vec2 p, float t){ float a = rr(vec2(dot(p, vec2(0.87, 0.49)) * 0.22 - t * 0.55, dot(p, vec2(-0.49, 0.87)) * 0.07)); return smoothstep(0.42, 0.9, a); }
uniform float uWolken;
float wolkenlicht(vec2 p, float t){ vec2 q = p * 0.035 - vec2(0.028, 0.014) * t; return mix(1.0 - 0.45 * uWolken, 1.0, smoothstep(0.3, 0.52, rr(q) * 0.7 + rr(q * 2.3 + 5.0) * 0.3)); }
`;
// Für schwache Geräte: kein Wolkenschatten, Wind als einfache Welle, keine Flecken
const SCHLICHT = `
#define SCHLICHT
float windwelle(vec2 p, float t){ return 0.5 + 0.5 * sin(dot(p, vec2(0.3, 0.17)) - t); }
float wolkenlicht(vec2 p, float t){ return 1.0; }
`;
/** Vor dem Bau der Werkstoffe aufrufen */
let schlicht = false;
export function setzeSchlicht(an: boolean): void { schlicht = an; Object.assign(THREE.ShaderChunk as unknown as Record<string, string>, { rauschen: RAUSCH, wind: an ? SCHLICHT : WIND }); }
setzeSchlicht(false);
/** Zum Schluss über alles, wenn kein Nachbild folgt: etwas Luft, kein echtes Schwarz */
export const STIMMUNG = `#include <colorspace_fragment>
if (uNach < 0.5) gl_FragColor.rgb = gl_FragColor.rgb * vec3(0.97, 0.96, 0.92) + vec3(0.03, 0.03, 0.02);`;
/** Sonne, Wolkenschatten und Dunst für alle Werkstoffe. Der Vertexteil muss vWelt liefern */
export function comic(s: { fragmentShader: string }, kante = 0): void {
  s.fragmentShader = s.fragmentShader
    .replace('#include <common>', `#include <common>
varying vec3 vWelt; uniform float uZeit; uniform vec2 uDunst; uniform vec3 uHauch; uniform float uNach;
float gWolke = 1.0, gSonne = 0.0, gWickel = 0.0;
#include <rauschen>
${FEIN}
#include <wind>`)
    .replace('#include <lights_lambert_pars_fragment>', STUFEN)
    .replace('#include <colorspace_fragment>', STIMMUNG)
    .replace('#include <opaque_fragment>', `
${kante ? `{ float rd = 1.0 - saturate(dot(normal, normalize(vViewPosition)));
outgoingLight += (diffuseColor.rgb * 0.7 + vec3(0.16, 0.14, 0.09)) * smoothstep(0.52, 0.74, rd) * gSonne * ${kante.toFixed(2)}; }` : ''}
// Schatten bleiben warm, wie von heller Erde angestrahlt
outgoingLight *= mix(vec3(1.02, 1.0, 0.95), vec3(1.0), smoothstep(0.0, 0.6, gSonne));
outgoingLight = mix(outgoingLight, uHauch, 0.75 * smoothstep(uDunst.x, uDunst.y, vViewPosition.z) + 0.25 * smoothstep(120.0, 250.0, vViewPosition.z));
#include <opaque_fragment>`);
}
const STUFEN = THREE.ShaderChunk.lights_lambert_pars_fragment.replace(/float dotNL = [^;]+;/, `float roh = ( dot( geometryNormal, directLight.direction ) + gWickel ) / ( 1.0 + gWickel );
	float dotNL = ( smoothstep( -0.05, 0.5, roh ) * 0.75 + 0.25 * saturate( roh ) ) * gWolke;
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
attribute float iBau; varying float vBau;
#endif
#ifdef OBER
attribute float art; varying float vArt; varying vec3 vOrt; varying vec3 vNo; varying float vHaus;
#ifndef S_NATUR
attribute float teil;
#endif
varying float vDach; varying float vZiegel;
#endif
#ifdef S_NATUR
attribute float iTon; varying vec2 vKarte;
#endif
`;
const FORM = `
#include <begin_vertex>
float falte = 0.0;
#if defined(S_FIGUR) || defined(S_BAU)
{ // Fahnen wehen: zum freien Ende hin immer stärker
  #ifdef S_FIGUR
  float zug = faerb > 1.001 && faerb < 1.45 ? (faerb - 1.0) * 2.5 : 0.0;
  #else
  float zug = faerb < -1.001 ? -faerb - 1.0 : 0.0;
  #endif
  if (zug > 0.0) {
    float ph = uZeit * 5.5 - zug * 5.2;
    #ifdef USE_INSTANCING
    ph += dot(instanceMatrix[3].xz, vec2(0.7, 1.3));
    #endif
    transformed.z += sin(ph) * 0.09 * zug; transformed.y -= 0.05 * zug * zug; falte = cos(ph) * 0.2 * min(1.0, zug * 2.0);
  }
}
#endif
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
#ifdef USE_INSTANCING
{ // kein Haus steht ganz gerade
  float ph = dot(instanceMatrix[3].xz, vec2(1.7, 2.3)), ho = smoothstep(0.1, 2.5, position.y);
  transformed.xz += ho * 0.05 * vec2(sin(ph + position.z * 1.1), cos(ph * 1.3 + position.x * 0.9)); transformed.y += ho * 0.035 * sin(position.x * 1.7 + ph);
}
#endif
#endif
#ifdef OBER
vOrt = position; vNo = normal; vArt = art; vDach = faerb - 5.0; vHaus = 0.5;
#ifdef USE_INSTANCING
vHaus = fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453);
#endif
#ifndef S_NATUR
vZiegel = teil;
#else
vZiegel = 0.0; vKarte = uv;
#endif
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
  if (sorte !== 'figur') m.defines.OBER = 1;
  if (sorte === 'natur' && !uni.tBlatt.value) uni.tBlatt.value = blattwerk();
  m.customProgramCacheKey = () => sorte + farbig;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uni);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>' + KOPF + '#include <rauschen>\n#include <wind>\n').replace('#include <begin_vertex>', FORM + `
#ifdef FARBIG
  #if defined(S_FIGUR) || defined(S_BAU)
  vColor.rgb *= 1.0 + falte;
  #endif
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
    if (farbig) comic(s, sorte === 'figur' ? 0.35 : 0);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying float vAuf; varying float vLaub; uniform float uSchnee;
#ifdef S_BAU
varying float vBau;
#endif
#ifdef S_NATUR
varying vec2 vKarte; uniform sampler2D tBlatt;
#endif
#ifdef OBER
varying float vArt; varying vec3 vOrt; varying vec3 vNo; varying float vHaus; varying float vDach; varying float vZiegel;
#endif
`).replace('#include <wind>', `#include <wind>
#ifdef OBER
#if defined(FARBIG) && !defined(SCHLICHT)
${MUSTER}
// Neigt die Normale nach einer gedachten Höhe: Ziegel wölben sich, Putz wird uneben
vec3 beule(vec3 n, vec3 p, float h){
  vec3 dx = dFdx(p), dy = dFdy(p), r1 = cross(dy, n), r2 = cross(n, dx); float d = dot(dx, r1);
  vec3 g = sign(d) * (dFdx(h) * r1 + dFdy(h) * r2); return normalize(abs(d) * n - g);
}
#endif
#endif`).replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
#ifdef S_BAU
if (vBau > 0.0) discard;
#endif
#if defined(S_NATUR) && !defined(FARBIG)
if (vArt > 9.5 && vArt < 10.5 && texture2D(tBlatt, vKarte).a < 0.45) discard;
#endif
`).replace('#include <color_fragment>', `#include <color_fragment>
#ifdef FARBIG
gWolke = wolkenlicht(vWelt.xz, uZeit);
#ifdef OBER
#ifndef SCHLICHT
if (vArt < 9.5 || vArt > 10.5) {
  diffuseColor.rgb *= ober(vArt, vOrt, vNo, vZiegel, vDach) * mix(0.93, 1.07, vHaus);
  float ow = vWelt.x + vWelt.z;
  #ifdef S_BAU
  // Moos und Flechten auf dem Dach, Spritzschmutz am Fuß der Wand
  if (vDach > -0.5) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.34, 0.34, 0.14) * (0.7 + 0.6 * rr(vWelt.xz * 17.0)), 0.4 * smoothstep(0.62, 0.8, rr(vWelt.xz * 1.5 + 13.0) * 0.6 + rr(vWelt.xz * 6.0) * 0.4));
  else if (abs(vNo.y) < 0.6) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.45, 0.36, 0.2), 0.4 * smoothstep(0.42, 0.0, vOrt.y + (rr(vec2(ow * 5.0, vOrt.y * 3.0)) - 0.5) * 0.35));
  #endif
  #ifdef S_NATUR
  if (vArt > 8.5) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.3, 0.4, 0.14) * (0.8 + 0.4 * rr(vWelt.xz * 9.0)), 0.6 * smoothstep(0.45, 0.8, vAuf + (rr(vWelt.xz * 3.0) - 0.5) * 0.9));
  #endif
}
#endif
#endif
#ifdef S_NATUR
if (vArt > 9.5 && vArt < 10.5) { // Blattkarte; in der Ferne schließt sich das Laub
  vec4 bl = texture2D(tBlatt, vKarte);
  float nadel = step(0.25, vKarte.x) * step(vKarte.x, 0.5);
  float saum = mix(0.5 - 0.12 * nadel, 0.3 - 0.12 * nadel, smoothstep(14.0, 60.0, vViewPosition.z)) + step(vKarte.x, 0.25) * uSchnee * 0.1, kante = max(fwidth(bl.a), 0.02);
  diffuseColor.a = smoothstep(saum - kante * 0.5, saum + kante * 0.5, bl.a); // weicher Rand, die Mehrfachabtastung glättet ihn
  if (diffuseColor.a < 0.02) discard;
  diffuseColor.rgb *= 0.5 + 0.72 * bl.r; gWickel = 0.45;
  diffuseColor.rgb *= mix(vec3(0.9, 0.95, 0.9), vec3(1.1, 1.04, 0.92), rr(vWelt.xz * 0.9 + vWelt.y));
}
#endif
#endif
#ifndef S_FIGUR
float haube = smoothstep(0.25, 0.6, vAuf) * 0.93;
#ifdef S_NATUR
if (vArt > 9.5 && vArt < 10.5) { // Laub: bereift, oben eine weiche Schneehaube statt einzelner weißer Blätter
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.5, 0.56, 0.52) * (0.7 + 0.3 * vAuf), uSchnee * 0.55);
  haube = smoothstep(-0.35, 0.75, vAuf + (rr(vWelt.xz * 0.8 + vWelt.y * 0.6) - 0.5) * 0.5) * 0.9;
}
#endif
vec3 schneeton = vec3(0.83, 0.88, 0.95);
#if defined(S_BAU) && defined(OBER)
if (vDach > -0.5) { // Dach: geschlossene Decke mit weichen Verwehungen, an manchen Stellen schauen die Ziegel durch
  float weh = rr(vWelt.xz * 0.9 + 5.0) * 0.6 + rr(vWelt.xz * 2.3) * 0.4;
  haube = 0.96 - 0.75 * smoothstep(0.56, 0.74, weh);
  schneeton *= mix(vec3(0.86, 0.92, 1.0), vec3(1.03, 1.02, 1.0), smoothstep(0.2, 0.6, weh));
}
#endif
diffuseColor.rgb = mix(diffuseColor.rgb, schneeton, uSchnee * haube);
#endif
`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
#if defined(OBER) && defined(FARBIG) && !defined(SCHLICHT)
#ifdef S_NATUR
if (vArt > 9.5 && vArt < 10.5) normal = normalize(vNormal); else
#endif
{ float nah = 1.0 - smoothstep(22.0, 60.0, vViewPosition.z); // in der Ferne flimmert es sonst
  if (nah > 0.01 && vArt > 0.5) normal = beule(normal, -vViewPosition, gHoehe * nah * 1.3 * (1.0 - 0.92 * uSchnee * haube)); } // Schnee deckt Fugen zu
#endif
`);
  };
}

export function stoff(sorte: Sorte): { farbe: THREE.Material; tiefe: THREE.Material } {
  const farbe = new THREE.MeshLambertMaterial({ vertexColors: true, side: sorte === 'bau' || sorte === 'natur' ? THREE.DoubleSide : THREE.FrontSide });
  farbe.alphaToCoverage = sorte === 'natur' && !schlicht;
  patch(farbe, sorte, true);
  const tiefe = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: sorte === 'natur' ? THREE.DoubleSide : THREE.FrontSide });
  patch(tiefe, sorte, false);
  return { farbe, tiefe };
}

let laubS: THREE.MeshLambertMaterial | null = null;
/** Einfaches Laub für Bauvorschau und Bildchen, ohne Wind und Jahreszeit */
export function laubstoff(): THREE.MeshLambertMaterial {
  if (!uni.tBlatt.value) uni.tBlatt.value = blattwerk();
  return laubS ??= new THREE.MeshLambertMaterial({ vertexColors: true, map: uni.tBlatt.value, alphaTest: 0.45, side: THREE.DoubleSide });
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
