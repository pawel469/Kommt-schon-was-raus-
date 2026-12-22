import * as THREE from 'three';

export class Kamera {
  k = new THREE.PerspectiveCamera(32, 1, 1, 400);
  x = 0; z = 0; // Blickpunkt
  abstand = 34; dreh = 0;
  private sx = 0; private sz = 0; private sa = 34; private sd = 0; private sy = 1;
  private b: number; private h: number;
  constructor(b: number, h: number) { this.b = b; this.h = h; }
  springe(x: number, z: number, abstand = this.abstand): void { this.x = this.sx = x; this.z = this.sz = z; this.abstand = this.sa = abstand; this.sd = this.dreh; }
  schiebe(dx: number, dz: number): void {
    const c = Math.cos(this.dreh), s = Math.sin(this.dreh);
    this.x += dx * c + dz * s; this.z += -dx * s + dz * c;
  }
  zoome(f: number): void { this.abstand *= f; }
  zeichne(dt: number, hoehe: (x: number, z: number) => number): void {
    this.abstand = Math.min(95, Math.max(9, this.abstand));
    this.x = Math.min(this.b - 5, Math.max(4, this.x)); this.z = Math.min(this.h - 5, Math.max(4, this.z));
    const f = 1 - Math.exp(-dt * 16);
    this.sx += (this.x - this.sx) * f; this.sz += (this.z - this.sz) * f; this.sa += (this.abstand - this.sa) * f; this.sd += (this.dreh - this.sd) * f;
    this.sy += (Math.max(0, hoehe(this.sx, this.sz)) * 0.8 - this.sy) * (1 - Math.exp(-dt * 4));
    // Nah am Boden schaut man bis zum Horizont, aus der Höhe von oben auf die Karte
    const nah = Math.min(1, Math.max(0, (this.sa - 9) / 28)), hoch = Math.min(1, Math.max(0, (this.sa - 34) / 40));
    const neig = 0.29 + nah * 0.39 + hoch * 0.36;
    this.k.fov = 46 - nah * 12 - hoch * 2;
    const w = Math.cos(neig) * this.sa;
    this.k.position.set(this.sx + Math.sin(this.sd) * w, this.sy + Math.sin(neig) * this.sa, this.sz + Math.cos(this.sd) * w);
    this.k.position.y = Math.max(this.k.position.y, hoehe(this.k.position.x, this.k.position.z) + 2.4); // nie im Berg
    this.k.lookAt(this.sx, this.sy, this.sz);
    this.k.near = Math.max(0.4, this.sa * 0.1); this.k.far = Math.max(280, this.sa * 4 + 60);
    this.k.updateProjectionMatrix(); this.k.updateMatrixWorld();
  }
  /** Weltlänge eines Bildpunkts am Blickpunkt */
  proPunkt(hoehePx: number): number { return (2 * Math.tan((this.k.fov * Math.PI) / 360) * this.sa) / hoehePx; }
  get weite(): number { return this.sa; }
}
