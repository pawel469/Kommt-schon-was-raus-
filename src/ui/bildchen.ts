// Kleine Bilder für die Oberfläche, aus denselben 3D-Modellen gerendert wie das Spiel
import * as THREE from 'three';
import { STAEMME } from '../sim/staemme.ts';
import { BERUFE, GEB, WAREN, istSoldat } from '../sim/daten.ts';
import type { Beruf, Typ, Ware } from '../sim/daten.ts';
import { gebaeudeModell } from '../render/gebaeude.ts';
import { BERUFSFARBE, figur, warenModell } from '../render/figuren.ts';

const bilder = new Map<string, string>();
export function macheBilder(farbe: string): void {
  bilder.clear();
  const c = document.createElement('canvas'), r = new THREE.WebGLRenderer({ canvas: c, alpha: true, antialias: true, preserveDrawingBuffer: true });
  r.setPixelRatio(1); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.15;
  const s = new THREE.Scene(), k = new THREE.PerspectiveCamera(24, 1, 0.1, 100);
  const so = new THREE.DirectionalLight(0xfff0d8, 2.6); so.position.set(-3, 6, 5); s.add(so, new THREE.HemisphereLight(0xdfeaf5, 0x8a8068, 1.9));
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  const knips = (name: string, geo: THREE.BufferGeometry, px: number, dreh: number, ab: number, hoch: number): void => {
    r.setSize(px, px, false);
    const m = new THREE.Mesh(geo, mat); m.rotation.y = dreh;
    geo.computeBoundingBox();
    const b = geo.boundingBox!, mi = new THREE.Vector3(); 
    const y0 = Math.max(0, b.min.y), h = b.max.y - y0;
    mi.set((b.min.x + b.max.x) / 2, y0 + h / 2, (b.min.z + b.max.z) / 2);
    const g = Math.hypot(b.max.x - b.min.x, h, b.max.z - b.min.z) / 2;
    m.position.copy(mi).negate().applyAxisAngle(new THREE.Vector3(0, 1, 0), dreh); m.position.y = -mi.y;
    const d = (g / Math.sin((12 * Math.PI) / 180)) * ab;
    k.position.set(0, Math.sin(hoch) * d, Math.cos(hoch) * d); k.lookAt(0, 0, 0);
    s.add(m); r.render(s, k); s.remove(m);
    bilder.set(name, c.toDataURL('image/png'));
  };
  const v = new THREE.Color(farbe), w = new THREE.Color();
  for (const t of Object.keys(GEB) as Typ[]) knips('g:' + t, gebaeudeModell(t, farbe).geo, 128, 0.5, 0.84, 0.5);
  for (const n of WAREN) knips('w:' + n, warenModell(n as Ware), 64, 0.6, 0.95, 0.75);
  const leute: [string, Beruf, number, string][] = (Object.keys(BERUFE) as Beruf[]).map((b) => ['f:' + b, b, -1, farbe]);
  STAEMME.forEach((q, i) => leute.push(['f:truppe' + i, q.truppe.beruf, i, q.farbe]));
  for (const [name, b, truppe, fa] of leute) {
    const g = figur(b, truppe), f = g.getAttribute('faerb'), co = g.getAttribute('color') as THREE.BufferAttribute;
    v.set(fa); w.set(istSoldat(b) ? 0xb9c2c9 : BERUFSFARBE[b] ?? 0xffffff);
    for (let i = 0; i < f.count; i++) { const q = f.getX(i) > 1.5 ? w : f.getX(i) > 0.5 ? v : null; if (q) co.setXYZ(i, co.getX(i) * q.r, co.getY(i) * q.g, co.getZ(i) * q.b); }
    knips(name, g, 96, 0.45, 0.8, 0.3); g.dispose();
  }
  r.dispose(); r.forceContextLoss();
}
export const bild = (n: string, kl = ''): string => `<img class="b ${kl}" src="${bilder.get(n) ?? ''}" alt="" draggable="false">`;
