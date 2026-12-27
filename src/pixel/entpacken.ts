// Entpackt die Sprachtafeln im fertigen Spiel (Deflate, RFC 1951). Selbst geschrieben, weil Safari DecompressionStream erst ab 16.4 kennt und das Warten darauf den Start aufhielte.

/** Baum aus Codelängen: wie viele Codes es je Länge gibt, dazu die Zeichen in ihrer Reihenfolge */
function baum(laengen: ArrayLike<number>): [Uint16Array, Uint16Array] {
  const zahl = new Uint16Array(16), ab = new Uint16Array(16), zeichen = new Uint16Array(laengen.length);
  for (let i = 0; i < laengen.length; i++) zahl[laengen[i]!]!++;
  zahl[0] = 0; for (let i = 1; i < 16; i++) ab[i] = ab[i - 1]! + zahl[i - 1]!;
  for (let i = 0; i < laengen.length; i++) if (laengen[i]) zeichen[ab[laengen[i]!]!++] = i;
  return [zahl, zeichen];
}
const FOLGE = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];

/** Entpackt rohe Deflate-Daten, deren Länge danach bekannt ist */
export function entpacke(ein: Uint8Array, laenge: number): Uint8Array {
  const aus = new Uint8Array(laenge); let p = 0, a = 0, rest = 0, da = 0, letzter = 0;
  const bits = (n: number): number => { while (da < n) { rest |= ein[p++]! << da; da += 8; } const w = rest & ((1 << n) - 1); rest >>>= n; da -= n; return w; };
  const lies = ([zahl, zeichen]: [Uint16Array, Uint16Array]): number => {
    let code = 0, erster = 0, i = 0;
    for (let l = 1; l < 16; l++) { code |= bits(1); const n = zahl[l]!; if (code - n < erster) return zeichen[i + code - erster]!; i += n; erster = (erster + n) << 1; code <<= 1; }
    throw new Error('deflate');
  };
  while (!letzter) {
    letzter = bits(1); const art = bits(2);
    if (art === 0) { rest = da = 0; const n = ein[p]! | (ein[p + 1]! << 8); p += 4; aus.set(ein.subarray(p, p + n), a); p += n; a += n; continue; }
    let lang = 288, weit = 30; let alle: ArrayLike<number> = Array.from({ length: 318 }, (_, i) => (i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : i < 288 ? 8 : 5));
    if (art === 2) {
      lang = bits(5) + 257; weit = bits(5) + 1; const n = bits(4) + 4, kurz = new Uint8Array(19); for (let i = 0; i < n; i++) kurz[FOLGE[i]!] = bits(3);
      const b = baum(kurz), l = new Uint8Array(lang + weit); let i = 0;
      while (i < l.length) { const z = lies(b); if (z < 16) { l[i++] = z; continue; } const wert = z === 16 ? l[i - 1]! : 0, oft = z === 16 ? 3 + bits(2) : z === 17 ? 3 + bits(3) : 11 + bits(7); l.fill(wert, i, i + oft); i += oft; }
      alle = l;
    }
    const lb = baum(Array.prototype.slice.call(alle, 0, lang)), wb = baum(Array.prototype.slice.call(alle, lang));
    for (;;) {
      const z = lies(lb); if (z < 256) { aus[a++] = z; continue; } if (z === 256) break;
      const e = z < 265 || z === 285 ? 0 : (z - 261) >> 2, n = z === 285 ? 258 : z < 265 ? z - 254 : ((4 + ((z - 265) & 3)) << e) + 3 + bits(e);
      const w = lies(wb), f = w < 4 ? 0 : (w - 2) >> 1, d = w < 4 ? w + 1 : ((2 + (w & 1)) << f) + 1 + bits(f);
      for (let i = 0; i < n; i++, a++) aus[a] = aus[a - d]!;
    }
  }
  if (a !== laenge) throw new Error('deflate'); return aus;
}

/** [Länge in Bytes, Deflate als Base64], darin Zeilen */
export type Paket = [number, string];
const zeilen = ([n, t]: Paket): string[] => { const b = atob(t), e = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) e[i] = b.charCodeAt(i); return new TextDecoder().decode(entpacke(e, n)).split('\n'); };
/** Setzt aus den gemeinsamen deutschen Sätzen und den Sätzen einer Sprache wieder deren Tafel zusammen. nr nennt die Plätze, wenn die Tafel andere Sätze oder eine andere Reihenfolge hat */
export function tafelAus(deutsch: Paket, fremd: Paket, nr?: number[]): Record<string, string> {
  const k = zeilen(deutsch), t: Record<string, string> = {}; zeilen(fremd).forEach((w, i) => { t[k[nr ? nr[i]! : i]!] = w; }); return t;
}
