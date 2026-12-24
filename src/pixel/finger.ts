// Bedienung mit Finger und Stift, Eigenheiten von Safari auf dem iPad und der Bildtakt
import { Maler, burgbild, eiche } from './bilder.ts';

/** Was die Finger auf der Karte bewirken. Alle Orte in CSS-Punkten ab der linken oberen Ecke der Karte */
export interface Griffe {
  /** Trifft der Finger etwas, das sofort zählt (Gegner, Ziele im Kampf)? Dann gehört er nur noch diesem */
  schlag: (x: number, y: number) => boolean;
  tipp: (x: number, y: number) => void;
  /** Liegt der Finger still, sammelt er weiter. Falsch: hier gibt es nichts zu halten */
  halte: (x: number, y: number) => boolean;
  streiche: (x: number, y: number) => void; // beim Halten weitergezogen
  los: () => void; // Halten und Schlagen enden
  kamera: () => { x: number; y: number; zoom: number };
  /** Setzt die Karte so, dass der Weltpunkt (wx, wy) unter (x, y) liegt */
  stelle: (wx: number, wy: number, x: number, y: number, zoom: number) => void;
  welt: (x: number, y: number) => { x: number; y: number };
}
const WEIT = 8, RUHE = 220; // so weit darf ein Tipp wackeln, so lange liegt ein Finger, bis er hält

/** Ein Finger tippt, hält oder wischt; zwei Finger schieben und zoomen. Was ein Finger tut, entscheidet sich erst, wenn es klar ist */
export class Finger {
  private an = new Map<number, { x: number; y: number }>(); private schlaegt = new Set<number>(); private art: '' | 'wartet' | 'haelt' | 'wischt' | 'zwei' = ''; private uhr = 0;
  private ab = { x: 0, y: 0 }; private fest = { x: 0, y: 0 }; private zoom = 1; private weite = 1; private mitte = { x: 0, y: 0 }; private g: Griffe;
  constructor(g: Griffe) { this.g = g; }
  get aktiv(): boolean { return this.an.size + this.schlaegt.size > 0; }
  runter(id: number, x: number, y: number): void {
    if (!this.an.size && this.art !== 'zwei' && this.g.schlag(x, y) || this.an.size < 1 && this.schlaegt.size) { this.schlaegt.add(id); return; }
    if (this.an.size >= 2) return; this.an.set(id, { x, y }); clearTimeout(this.uhr);
    if (this.an.size === 2) { if (this.art === 'haelt') this.g.los(); this.greifZwei(); return; }
    this.art = 'wartet'; this.ab = { x, y }; this.uhr = window.setTimeout(() => { if (this.art === 'wartet' && this.g.halte(this.ab.x, this.ab.y)) this.art = 'haelt'; }, RUHE);
  }
  zieh(id: number, x: number, y: number): void {
    const p = this.an.get(id); if (!p) return; p.x = x; p.y = y;
    if (this.art === 'wartet' && Math.hypot(x - this.ab.x, y - this.ab.y) > WEIT) { clearTimeout(this.uhr); this.greifEinen(this.ab.x, this.ab.y); }
    if (this.art === 'haelt') this.g.streiche(x, y);
    else if (this.art === 'wischt') this.g.stelle(this.fest.x, this.fest.y, x, y, this.g.kamera().zoom);
    else if (this.art === 'zwei') { const [a, b] = [...this.an.values()] as [typeof p, typeof p]; this.mitte = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; this.g.stelle(this.fest.x, this.fest.y, this.mitte.x, this.mitte.y, Math.max(1, Math.min(8, (this.zoom * Math.max(20, Math.hypot(a.x - b.x, a.y - b.y))) / this.weite))); }
  }
  hoch(id: number, x: number, y: number, abbruch = false): void {
    if (this.schlaegt.delete(id)) { if (!this.schlaegt.size) this.g.los(); return; } if (!this.an.delete(id)) return; clearTimeout(this.uhr); const art = this.art;
    if (art === 'zwei') { this.rasteEin(); const q = [...this.an.values()][0]; if (q) this.greifEinen(q.x, q.y); else this.art = ''; return; }
    this.art = ''; if (art === 'haelt') this.g.los(); else if (art === 'wartet' && !abbruch) this.g.tipp(x, y);
  }
  /** Alles loslassen, etwa wenn das Fenster in den Hintergrund geht */
  weg(): void { clearTimeout(this.uhr); if (this.art === 'zwei') this.rasteEin(); this.an.clear(); this.schlaegt.clear(); this.art = ''; this.g.los(); }
  private greifEinen(x: number, y: number): void { this.art = 'wischt'; this.fest = this.g.welt(x, y); }
  private greifZwei(): void { const [a, b] = [...this.an.values()] as [{ x: number; y: number }, { x: number; y: number }]; this.art = 'zwei'; this.mitte = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; this.fest = this.g.welt(this.mitte.x, this.mitte.y); this.zoom = this.g.kamera().zoom; this.weite = Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)); }
  /** Beim Zoomen gleitet die Größe, danach passt wieder genau eine ganze Zahl Bildschirmpunkte auf jeden Bildpunkt */
  private rasteEin(): void { const p = this.g.welt(this.mitte.x, this.mitte.y); this.g.stelle(p.x, p.y, this.mitte.x, this.mitte.y, Math.round(this.g.kamera().zoom)); }
}

// ---------- Finger oder Maus? ----------
let finger = false;
/** Zuletzt mit dem Finger oder Stift bedient? */
export const amFinger = (): boolean => finger;
export const istFinger = (e: Event): boolean => (e as PointerEvent).pointerType === 'touch' || (e as PointerEvent).pointerType === 'pen';
export const STEUERUNG_FINGER = 'Finger: Tippen oder halten sammelt, Wischen bewegt die Karte, zwei Finger zoomen';

/** Knöpfe zum Bauen: Mit dem Finger gibt es kein Darüberfahren, also erst ansehen, dann bestätigen */
export class Bauleiste {
  private e = document.createElement('div'); private stand = ''; private sage: (t: string) => string;
  constructor(buehne: HTMLElement, bauen: () => void, weg: () => void, sage: (t: string) => string) { this.sage = sage; this.e.id = 'bauleiste'; buehne.append(this.e); 
    const tu = (q: Element | null): boolean => { const w = q?.closest<HTMLElement>('#bauleiste [data-b]:not([disabled])')?.dataset.b; if (w === 'ja') bauen(); else if (w === 'nein') weg(); return !!w; }; let zuletzt = -1e9;
    // Kurz nach einem Wischer verschluckt der Browser das click. Am Finger zählt darum schon das Loslassen
    this.e.addEventListener('pointerup', (q) => { if (istFinger(q) && tu(document.elementFromPoint(q.clientX, q.clientY))) zuletzt = q.timeStamp; }); this.e.addEventListener('click', (q) => { if (q.timeStamp - zuletzt > 600) tu(q.target as Element); });
  }
  /** ort: Punkt unter der Vorschau in CSS-Punkten, null: es ist noch kein Platz gewählt */
  zeige(an: boolean, ort: { x: number; y: number } | null, geht: boolean): void {
    const k = an ? (ort ? (geht ? 'ja' : 'zu') : 'offen') : ''; if (k !== this.stand) { this.stand = k; this.e.className = k ? 'an' : ''; const t = this.sage; this.e.innerHTML = !k ? '' : `${ort ? `<button class="knopf" data-b="ja" ${geht ? '' : 'disabled'}>${t('Hier bauen')}</button>` : `<span>${t('Tippe auf einen Platz')}</span>`}<button class="knopf weg" data-b="nein">${t('Abbrechen')}</button>`; }
    if (!k) return; const s = this.e.parentElement!, w = this.e.offsetWidth, h = this.e.offsetHeight, klemme = (v: number, bis: number): number => Math.max(8, Math.min(bis - 8, v)), wo = ort ? `translate(${Math.round(klemme(ort.x - w / 2, s.clientWidth - w))}px,${Math.round(klemme(ort.y, s.clientHeight - h))}px)` : `translate(${Math.round((s.clientWidth - w) / 2)}px,${s.clientHeight - h - 16}px)`; if (this.e.style.transform !== wo) this.e.style.transform = wo;
  }
  /** Nach einem Sprachwechsel */
  neu(): void { this.stand = '-'; }
}

// ---------- Safari ----------
interface Voll { webkitRequestFullscreen?: () => void; webkitFullscreenElement?: Element | null; webkitExitFullscreen?: () => void }
export const imVollbild = (): boolean => !!(document.fullscreenElement ?? (document as Voll).webkitFullscreenElement);
/** Schaltet das Vollbild um. Ältere iPads kennen nur die Fassung mit webkit davor, manche gar keine */
export async function vollbild(): Promise<void> {
  const d = document as Voll, e = document.documentElement as Voll; if (imVollbild()) { if (document.exitFullscreen) await document.exitFullscreen(); else d.webkitExitFullscreen?.(); return; }
  if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen(); else if (e.webkitRequestFullscreen) e.webkitRequestFullscreen(); else throw new Error('vollbild');
}
/** Das Zeichen für den Home-Bildschirm: die Burg auf der Wiese, gemalt aus den Bildern des Spiels */
function symbol(): string {
  const m = new Maler(60, 60), g = m.g; m.r(0, 0, 60, 60, '#8fd0ec').r(0, 34, 60, 26, '#7cc850').r(0, 34, 60, 1, '#a9e86e'); for (let i = 0; i < 26; i++) m.r((i * 23) % 60, 37 + ((i * 11) % 22), 2, 1, i % 2 ? '#a9e86e' : '#5da63e');
  const b = burgbild('#d8483a', false, 0, 1), k = Math.min(1, 52 / b.height, 56 / b.width); g.imageSmoothingEnabled = false; g.drawImage(eiche(0, 1), -10, 26); g.drawImage(b, Math.round(30 - (b.width * k) / 2), Math.round(56 - b.height * k), Math.round(b.width * k), Math.round(b.height * k));
  const c = document.createElement('canvas'); c.width = c.height = 180; const q = c.getContext('2d')!; q.imageSmoothingEnabled = false; q.drawImage(m.c, 0, 0, 180, 180); return c.toDataURL('image/png');
}
/** Einmal beim Start: Gesten von Safari abstellen, Zeichen für den Home-Bildschirm anlegen, merken, womit gespielt wird */
export function richteEin(wecke: () => void): void {
  for (const a of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(a, (e) => e.preventDefault(), { passive: false });
  const merke = (e: Event): void => { const war = finger; finger = istFinger(e); if (finger !== war) document.body.classList.toggle('finger', finger); };
  addEventListener('pointerdown', merke, true); addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') merke(e); }, { capture: true, passive: true });
  // Safari lässt Ton erst zu, wenn der Finger wieder oben ist
  for (const a of ['pointerup', 'touchend', 'click']) addEventListener(a, wecke, { capture: true, passive: true });
  try { const s = symbol(); for (const [rel, zu] of [['icon', ''], ['apple-touch-icon', '180x180']] as const) { const l = document.createElement('link'); l.rel = rel; if (zu) l.setAttribute('sizes', zu); l.href = s; document.head.append(l); } } catch { /* dann eben ohne Zeichen */ }
  // Bittet darum, den Spielstand nicht wegzuräumen. Nur am Finger, andere Browser fragen sonst nach
  const bitte = (e: PointerEvent): void => { if (!istFinger(e)) return; removeEventListener('pointerup', bitte); void navigator.storage?.persist?.().catch(() => false); }; addEventListener('pointerup', bitte);
}

// ---------- Bildtakt ----------
let regeBis = 0, letztes = 0;
for (const a of ['pointerdown', 'pointermove', 'wheel', 'keydown', 'touchmove']) if (typeof addEventListener !== 'undefined') addEventListener(a, () => { regeBis = performance.now() + 3000; }, { capture: true, passive: true });
/** Ist ein neues Bild dran? Höchstens 60 je Sekunde (neue iPads melden sich 120-mal), 30, wenn gerade niemand etwas tut */
export function dran(jetzt: number, rege: boolean): boolean { if (jetzt - letztes < (rege || jetzt < regeBis ? 1000 / 60 : 1000 / 30) - 4 && jetzt >= letztes) return false; letztes = jetzt; return true; }
