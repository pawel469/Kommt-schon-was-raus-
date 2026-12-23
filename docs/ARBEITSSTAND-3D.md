# Letzter Stand der 3D-Fassung

Stand: 22.12.2026

## Fertig

- Drei Karten (Flusstal, Seenland, Hochland), ein bis drei Gegner in drei Stärken
- Alle Warenketten, Träger, Bauarbeiter, Geologen, Grenzgänger, Werkzeug- und Waffenschmiede
- Türme, Eroberung, Heiler, Hauptmann, Ausbildung mit Gold
- Jahreszeiten, tragfähiges Eis, Tauwetter, vier Wetterwunder
- 3D-Darstellung mit Nebel, Tragen, Bauphasen, Schnee, Klangstimmung
- Bedienung für Maus, Tastatur und Finger, Übersichtskarte, zwölf erste Schritte
- Vier Völker mit Stärke, Schwäche, eigenem Gebäude und eigenen Dächern
- Vier Ziele: Eroberung, Grenzmal, Wohlstand, Endlos; Partien ohne Gegner; Übersicht, wie weit alle sind
- Pflasterstraßen, Marktplatz mit Tauschauftrag, Händler mit Esel, Handelsboot an der Küste, Überfälle; auch die Computergegner nutzen das
- Bodengüte und Fruchtfolge: Korn zehrt den Acker aus, Klee und Mist machen ihn wieder fruchtbar; wählbar je Kornhof
- Wohnviertel: Fläche malen, Siedler bauen selbst; Wohnwert aus der Umgebung, drei Hausstufen, Steuern, Höfe; neue Schmuckbauten Dorflinde, Blumengarten, Dorfplatz
- Dörfer: Vogtei gründet einen Ort mit Namen und Lager, drei Leute zur Wahl als Vogt, Weiler wächst zu Dorf und Stadt
- Wildnis: Kundschafter, sechs Arten von Funden, freie Dörfer als Verbündete, Räuberlager und Wolfsbauten mit Raubzügen (im Feldzug aus)
- Gemalter Grafikstil mit echten Werkstoffen, Blattwerk, Schatten in den Ecken und Kantenglättung, weich gerundeten Modellen, dunstigem Licht, Ziegeldächern, Putzhäusern, Bergen am Horizont, wogendem Gras und neuer Oberfläche
- Leute, Tiere, Waren und Boote aus weich gedrehten Formen, wehende Fahnen; Rehe auf Lichtungen, die vor Menschen fliehen, und Vogelschwärme (nur Bild)
- Handel mit schwankenden Preisen, gesuchten Waren und Geleitschutz
- Bootshaus mit Ruderboot, auch der Computer nutzt es (je 72 Computerpartien auf zwei Kartensätzen: Heidekraut 56 %, die anderen je nach Karten 36 bis 56 %)
- Eigene Truppe je Volk und Aufstellung von selbst (108 Computerpartien: Siege 44, 43, 48 und 48 %)
- Feldzug mit fünf Kapiteln, Auftragsanzeige, Hinweisen unterwegs und Frist im zweiten Kapitel
- Automatisches und eigenes Speichern

## Geprüft

- Regeln, Spielstand und ganze Partien durch Tests, darunter: Die ersten Schritte führen auf allen Karten in rund fünf Minuten zu neuen Soldaten
- Echte Klicks und Fingertipps im Browser, Bilder in drei Bildschirmgrößen
- Gleichgewicht der Völker, Stufe „Fordernd“, drei Kartenarten, zwei Kartensätze: Saat 1–8 (202 Partien, vorzeitig beendet) Rotbuchen 46 %, Blauwasser 59 %, Goldähren 50 %, Heidekraut 45 %; Saat 21–26 (216 Partien) 59 %, 36 %, 46 %, 58 %. Zusammen liegen alle Völker nahe 50 %. Die einzelne Karte entscheidet weit mehr als kleine Werte: Blauwassers Bogen mit 1,09 statt 1,13 änderte nichts (beide 36 %). Künftig nur auf gleichen Karten vergleichen
- Straßen und Markt machen Computergegner weder stärker noch schwächer: 96 Partien, 46 Siege mit und 50 ohne
- Jedes Feldzugkapitel gewinnt der Computer an Stelle des Spielers mit mittlerer Stärke
- Computerpartien enden meist nach 10 bis 35 Minuten; zwei gleich starke harte Gegner können sich auch über 40 Minuten festbeißen

## Offen

- Noch von keinem Menschen durchgespielt: Schwierigkeit und Tempo sind nur an Computerpartien gemessen
- Bildrate auf einer echten Grafikkarte noch nicht gemessen. „Hoch“ rechnet deutlich mehr als früher; bei Bedarf stellt das Spiel die Grafik selbst einfacher
- Klang nur auf Fehlerfreiheit geprüft, nicht angehört

## Technisch gut zu wissen

- 10 Takte sind eine Sekunde bei einfachem Tempo. Grafik und Oberfläche ändern die Welt nur über `welt.befehl`.
- Ändert sich der Aufbau der Welt, muss `FASSUNG` in `src/sim/spielstand.ts` hochgezählt werden.
- `?pruefen` an der Adresse macht die laufende Partie als `window.spiel` erreichbar.
