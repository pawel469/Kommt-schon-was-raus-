import type { Dorf } from './dorf.ts';
import type { Beruf, Typ } from './daten.ts';

/** Quelle einer Ware: Gebäude (g) oder Stapel am Boden (p) */
export type Quelle = { g: number } | { p: number };

export type Tun =
  | { a: 'holen'; w: number; von: Quelle; zu: number; s: 0 | 1 }
  | { a: 'werden'; beruf: Beruf; w: number; von: Quelle | null; zu: number }
  | { a: 'einziehen'; zu: number }
  | { a: 'arbeit'; ziel: number; s: 0 | 1 | 2; z: number }
  | { a: 'bauen'; zu: number; s: 0 | 1; leer: number }
  | { a: 'gehen' }
  | { a: 'pflastern'; ziel: number; s: 0 | 1; z: number }
  | { a: 'handeln'; ziel: number; s: 0 | 1 | 2; z: number; gib: number; n: number; nimm: number; m: number }
  | { a: 'rudern'; ziel: number; land: number; s: 0 | 1 | 2 | 3 | 4; z: number; n: number } // zum Ufer, hinaus, Netz, zurück, heim
  | { a: 'schenken'; ort: number; w: number; n: number; g: number; s: 0 | 1 | 2 }
  | { a: 'kundschaften'; ax: number; ay: number; s: 0 | 1; z: number }
  | { a: 'erkunden'; ax: number; ay: number; ziel: number; s: 0 | 1; z: number }
  | { a: 'abstecken'; ax: number; ay: number; ziel: number; s: 0 | 1; z: number };

export interface Einheit {
  id: number;
  v: number;
  beruf: Beruf;
  x: number; y: number; // Feld, auf dem sie steht (bzw. von dem sie gerade weggeht)
  zx: number; zy: number; // nächstes Feld
  t: number; // Fortschritt des Schritts 0..1, 0 = steht
  weg: number[]; // restliche Felder, das nächste steht hinten
  tun: Tun | null;
  traegt: number; // Ware oder -1
  innen: number; // Gebäude, in dem sie ist (0 = draußen)
  heim: number; // Arbeitsstätte
  lp: number;
  stufe: number; // Soldaten: 0..2
  cd: number; // Schlagpause
  feind: number; // Einheit, die sie angreift
  belagert: number; // Gebäude, das sie angreift
  ordre: { x: number; y: number; frei: boolean } | null; // Marschbefehl; frei = greift unterwegs an
  verteidigt: number; // aus diesem Turm herausgetreten
  ruhe: number; // Wartezeit bis zum nächsten Versuch
  jagd?: number; // Soldat greift diese Bande an, siehe wildnis.ts
  geleit?: number; // Soldat begleitet den Händler dieses Marktplatzes
}

export interface Gebaeude {
  id: number;
  v: number;
  typ: Typ;
  x: number; y: number; // Feld links oben
  tx: number; ty: number; // Türfeld
  fertig: boolean;
  eben: number; // Planieren 0..1
  zielhoehe: number;
  fort: number; // Baufortschritt in Arbeitstakten
  vorrat: number; // Arbeitstakte aus dem zuletzt verbauten Material
  verbautB: number; verbautS: number; // verbrauchte Bretter und Steine
  ein: number[]; // Eingangslager je Ware
  aus: number[]; // Ausgangslager je Ware (Lager: Bestand)
  kommt: number[]; // unterwegs hierher
  resv: number[]; // im Ausgang vergeben
  arbeiter: number;
  z: number; // Arbeitstakt-Zähler
  laeuft: boolean; // Werkstatt arbeitet gerade
  rast: number;
  pause: boolean;
  vorrang: boolean;
  ax: number; ay: number; // Mittelpunkt des Arbeitsgebiets
  rest: number; // Wohnhaus: noch zu bringende Siedler
  schichten: number; // Mine: bezahlte Schichten aus der letzten Mahlzeit
  besatzung: number[];
  sollS: number; sollB: number;
  rekrut: number; rekrutStufe: number; rekrutBogen: boolean;
  auslastung: number; // gleitender Mittelwert 0..1
  meldung: string;
  produkt: number; // Schmieden: was gerade entsteht
  alarm: number; // Takt des letzten Angriffs
  anbau?: number; // Kornhof: 0 Fruchtwechsel, 1 nur Korn, 2 nur Klee
  geleit?: number; // Marktplatz: so viele Soldaten begleiten den Händler
  rang?: number; // Wohnhaus: 0 einfach, 1 behaglich, 2 stattlich
  wohn?: number; // Wohnhaus: zuletzt ermittelter Wohnwert
  steuer?: number; // Wohnhaus: Takte bis zur nächsten Goldmünze
  hof?: { art: number; fertig: boolean; z: number }; // Wohnhaus: kleiner Hof daneben, siehe viertel.ts
  bezirk?: number; // gehört zu dieser Vogtei
  dorf?: Dorf; // Vogtei: der Ort, siehe dorf.ts
  steg?: number; // Bootshaus: Uferfeld, an dem das Boot liegt
  handel?: { gib: number; nimm: number; behalte: number }; // Marktplatz: Tauschauftrag
}

export interface Stapel { id: number; x: number; y: number; w: number; n: number; resv: number }

export interface Volk {
  id: number;
  name: string;
  farbe: string;
  stamm?: number; // welches der vier Völker, siehe staemme.ts
  ki: null | { stufe: number; naechst: number; angriff: number; welle: number; ziel: number; merk: Record<string, number> };
  besiegt: boolean;
  gunst: number;
  mutBis: number;
  auftrag: number[]; // Werkzeugaufträge je Ware
  auto: boolean; // Werkzeug nach Bedarf
  anteilSchwert: number; // 0..1
  ausbildung: number; // gewünschte Stufe 0..2
  reserve: number; // so viele Träger bleiben mindestens
  erzeugt: number[];
  gefallen: number;
  besiegte: number;
  gebaut: number;
  schmiedeZaehler: number;
  haelt?: number; // Takt, seit dem das Partieziel gehalten wird
  erobert?: number; // eingenommene Türme und Burgen
  gehandelt?: number; // abgeschlossene Handelsreisen
  verkauft?: number[]; // je Ware: um so viel Prozent ist ihr Preis gefallen, erholt sich von selbst
  gekauft?: number[]; // je Ware: um so viel Prozent ist sie teurer geworden
  lager?: number; // besiegte Räuberlager und Wolfsbauten
  marken?: string[]; // erreichte Meilensteine
}

export interface Ereignis { t: string; x: number; y: number; v: number; n?: number; x2?: number; y2?: number; text?: string }

export type Befehl =
  | { a: 'bauen'; typ: Typ; x: number; y: number }
  | { a: 'abreissen'; g: number }
  | { a: 'pause'; g: number }
  | { a: 'vorrang'; g: number }
  | { a: 'arbeitsort'; g: number; x: number; y: number }
  | { a: 'besatzung'; g: number; s: number; b: number }
  | { a: 'spezialist'; beruf: Beruf; n: 1 | -1 }
  | { a: 'schicke'; ids: number[]; x: number; y: number; frei: boolean }
  | { a: 'angreifen'; ids: number[]; g: number }
  | { a: 'halt'; ids: number[] }
  | { a: 'werkzeug'; w: number; n: number }
  | { a: 'auto'; an: boolean }
  | { a: 'waffen'; anteil: number }
  | { a: 'ausbildung'; stufe: number }
  | { a: 'strasse'; von: number; nach: number; weg: boolean }
  | { a: 'handel'; g: number; gib: number; nimm: number; behalte: number }
  | { a: 'anbau'; g: number; art: number }
  | { a: 'viertel'; x: number; y: number; r: number; weg: boolean }
  | { a: 'vogt'; g: number; i: number }
  | { a: 'jagen'; ids: number[]; o: number }
  | { a: 'schenken'; o: number }
  | { a: 'hof'; g: number; art: number }
  | { a: 'geleit'; g: number; n: number }
  | { a: 'hauptmann' }
  | { a: 'wunder'; id: string };
