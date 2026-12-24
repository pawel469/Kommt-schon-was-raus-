// Wo im Bild welcher Zweig sitzt: für den Baum des Wissens und den Erinnerungsbaum. Alles in einem Bild von 640 × 360 Punkten
/** an: Zweig, aus dem dieser wächst. dick: Stärke am Ansatz */
export interface Zweig { x: number; y: number; an: string; dick: number }
const z = (x: number, y: number, an: string, dick = 3): Zweig => ({ x, y, an, dick });
/** Knoten ohne Knopf beginnen mit „_“: Stamm und große Äste */
export const WISSENSBAUM: Record<string, Zweig> = {
  _fuss: z(320, 344, '', 0), _a: z(318, 262, '_fuss', 22), _b: z(322, 206, '_a', 17), _c: z(318, 158, '_b', 12), _west: z(272, 116, '_c', 7), _ost: z(366, 116, '_c', 7),
  axt: z(262, 246, '_a', 8), bautrupp: z(212, 262, 'axt', 4), werkbank: z(212, 226, 'axt', 4), axt2: z(160, 244, 'axt', 4),
  keil: z(378, 246, '_a', 8), keil2: z(424, 266, 'keil', 4), stollen: z(430, 230, 'keil', 5), balg: z(478, 246, 'stollen', 3), stollen2: z(480, 210, 'stollen', 3),
  hand1: z(268, 200, '_b', 7), schreibstube: z(222, 184, 'hand1', 3), hand2: z(172, 200, 'hand1', 4), hand3: z(124, 206, 'hand2', 3),
  gatter: z(372, 196, '_b', 6), waage: z(420, 188, 'gatter', 6), familien: z(466, 166, 'waage', 3), feldmesser: z(512, 180, 'waage', 3), gilde: z(424, 150, 'waage', 4), jahrmarkt: z(468, 128, 'gilde', 3),
  pflug: z(262, 156, '_c', 6), ofen: z(214, 146, 'pflug', 3), netz: z(168, 162, 'pflug', 3), pflug2: z(122, 168, 'netz', 2), winterkorn: z(76, 176, 'pflug2', 2),
  karren: z(320, 122, '_c', 8), ochsen: z(320, 82, 'karren', 4), strassen: z(280, 72, 'karren', 5), meisterbrief: z(240, 52, 'strassen', 3), boeden: z(248, 88, 'strassen', 3), krone: z(300, 34, 'strassen', 4),
  drill: z(372, 78, '_ost', 5), speere: z(362, 40, 'drill', 3), graben: z(402, 50, 'drill', 3),
  schur: z(200, 106, '_west', 5), maentel: z(196, 70, 'schur', 3), scheibe: z(154, 118, 'schur', 4), daecher: z(150, 82, 'scheibe', 3), meiler: z(108, 128, 'scheibe', 3), werkzeug: z(104, 92, 'meiler', 2),
  rohr: z(444, 90, '_ost', 5), fenster: z(446, 54, 'rohr', 3), pfanne: z(492, 90, 'rohr', 4), orden: z(490, 54, 'pfanne', 3), schliff: z(538, 104, 'pfanne', 3), linse: z(536, 68, 'schliff', 2),
};
export const ERINNERUNG: Record<string, Zweig> = {
  _fuss: z(320, 300, '', 0), _a: z(316, 238, '_fuss', 24), _b: z(322, 190, '_a', 18), _c: z(318, 142, '_b', 12),
  segen: z(320, 212, '_a', 14), wissen: z(320, 126, '_c', 7), gabel: z(286, 88, 'wissen', 4), krone: z(326, 60, 'wissen', 5),
  klinge: z(256, 214, '_a', 9), turm: z(204, 230, 'klinge', 5), trost: z(206, 190, 'klinge', 4), wall: z(262, 164, '_b', 8), glut: z(212, 146, 'wall', 4),
  hand: z(272, 122, '_c', 6), hirsch: z(228, 100, 'hand', 4),
  vorrat: z(384, 214, '_a', 9), bau: z(434, 232, 'vorrat', 5), haus: z(484, 220, 'bau', 3), karte: z(434, 192, 'vorrat', 5), ruhm: z(484, 180, 'karte', 3),
  leute: z(380, 164, '_b', 8), preis: z(428, 148, 'leute', 5), stufe: z(472, 134, 'preis', 3), schlaf: z(370, 116, '_c', 5),
};
