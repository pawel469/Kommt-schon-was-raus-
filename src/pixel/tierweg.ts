// Freier Weg für Tiere: geprüft wird nur, wenn sich ein Tier ein neues Ziel sucht, nicht in jedem Bild
const F = 16;

/** Geht es auf gerader Linie von a nach b, ohne ein gesperrtes Feld zu streifen? breit ist die halbe Breite des Tiers. Wer schon auf einem gesperrten Feld steht, darf erst einmal herunter */
export function freierWeg(geht: (x: number, y: number) => boolean, ax: number, ay: number, bx: number, by: number, breit: number): boolean {
  const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 4)), ok = (x: number, y: number): boolean => { const v = Math.floor(y / F); return geht(Math.floor((x - breit) / F), v) && geht(Math.floor((x + breit) / F), v); };
  let heraus = ok(ax, ay); for (let i = 1; i <= n; i++) { const da = ok(ax + ((bx - ax) * i) / n, ay + ((by - ay) * i) / n); if (da) heraus = true; else if (heraus) return false; }
  return heraus;
}
