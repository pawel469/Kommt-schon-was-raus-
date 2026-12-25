# Arbeitsstand

Stand: 24.12.2026

## Fertig

- Spielregeln ohne Bild und Ton in `src/pixel/regeln.ts`, alle Zahlen in `src/pixel/daten.ts`
- Insel aus einer Saat: Wälder, Berge mit Erzadern, Seen, Strände, 81 Stücke Land mit Funden
- Alle Pixelbilder, Boden mit weichen Grenzen, Trampelpfade, laufende Leute mit Waren, vier Jahreszeiten
- Kartentisch nach dem Weltreich (`kartentisch.ts`, `kartentischbild.ts`, `kartentischtafel.ts`): 34 Kärtchen, zwölf Rätselorte. Testspieler (`tests/pixel-kartentisch.ts`): alle 891 möglichen Mischungen in 60 Minuten geschafft, Mitte 11,4 Minuten, 10 davon über 30, alles gesammelt nach 3,6 bis 3,9 Stunden
- Alte Ruinen (`ruine.ts`, `ruinenbild.ts`, `ruinentafel.ts`), ruhige Ansicht mit Sucher (Taste F), Bäume hochkant schirmfüllend
- Boden je Insel: Dünen, Felsstufen, Blumenflecken, Glut- und Kristallrisse, rund 30 Bodenfunde (`bodenfund.ts`)
- Umgebungsklang und Tonleiter je Insel (`klang.ts`, `musik.ts`), nur gerechnet, noch von niemandem gehört. Beschädigte Spielstände heilt `heile.ts`, ungewöhnliche Wege prüft `node tests/pixel-wege.mjs`
- Chronik der letzten 40 Meldungen, Album mit Ansichtskarten (`album.ts`), Abzeichenregal, flache Kaufkarten
- 82 Erfolge, Naturbuch mit 20 Tierarten (`tierbuch.ts`, `tierbild.ts`), acht Prüfungen, acht Gefährten, sechs besondere Inseln, Regen; Boote auf dem Wasser, Schafe, Kühe und Hühner bei den Höfen, Vogelschwärme, Schmetterlinge
- Gebäude wachsen auf Stufe 10, 25, 50 und 100; Nacht mit Fensterlicht, Laternen und Glühwürmchen (abschaltbar)
- Nach dem Grenzmal: Leuchtfeuer ohne Ende, Hafen mit Fahrten, Perlen, Werft und zwölf Fundstücken (`src/pixel/hafen.ts`), sechs weitere Ziele
- Startmenü mit drei Plätzen für Spielstände (`src/pixel/titel.ts`)
- Lehrzeit auf der ersten Insel mit Marthe, sechs Kapiteln und Zwischenrufen (`src/pixel/lehre.ts`)
- Vier Naturwesen auf der ersten Insel mit Niederlage, Neubeginn und Wehr (`src/pixel/gegner.ts`, `src/pixel/gegnerbild.ts`)
- Eigene Angriffe für jeden Gegner, je ein Naturwesen auf allen zehn Inseln, auf dem Festland der Donnervogel und Rabea als Gegenspielerin, dazu das Wesenbuch (`src/pixel/wesenbild.ts`). In drei gerechneten Reisen sind alle zu bezwingen, zusammen 6,3 bis 6,6 Stunden
- Zwölf Gäste am Burgtor mit Bitten und Gästebuch gegen Leerlauf (`src/pixel/gast.ts`)
- Geführter Anfang mit Pfeil, leuchtendem Knopf und umrandetem bestem Bauplatz (`src/pixel/hilfe.ts`); `node tests/pixel-anfang.ts Saat Minuten` misst Ziele und Wartezeiten
- Inselreich mit zehn Inseln, Kontor und Begebenheiten (`src/pixel/reich.ts`, Bilder in `fernbilder.ts`, Tafeln in `reichtafel.ts`)
- Mindestabstand zwischen Gebäuden, freier Burghof, weniger Schilder und Leute auf der Karte
- Bewohnte Menüs mit acht Szenen, Gesichtern und Sprüchen (`src/pixel/szenen.ts`)
- Sechs Arten Unheil mit 28 Stufen und dauerhaftem Schutz (`src/pixel/unheil.ts`, Bilder in `unheilbild.ts`, Tafeln in `unheiltafel.ts`)
- Meisterschaft je Gebäudeart und sichtbare Schutzbauten (`src/pixel/schutzbild.ts`)
- Festland als letzter Durchlauf: neun Provinzen, acht Festungen mit Prüfung und Belagerung, Nebelkönig, Weltreich, Wiederholung (Zahlen in `src/pixel/festland.ts`, Bilder in `festbild.ts`, Tafeln in `festtafel.ts`)
- Vorratsleiste mit Gruppen: genaue Mengen klappen unter der Maus auf
- Bedienung mit Maus und Tastatur, Ziele, Dialoge, Spielstand auch als Text zum Mitnehmen
- Eigene Musik (`src/pixel/musik.ts`, nur Noten) und eigenes Klangwerk (`src/pixel/klang.ts`), drei Regler und Taste M; die 3D-Fassung behält `src/audio/klang.ts`
- Übersetzung am Ausgang (`src/pixel/sprache.ts`, Tafeln in `src/pixel/texte/`): Texte stehen weiter deutsch im Code. `node werkzeuge/texte.mjs liste.json` nennt fehlende Sätze, `node werkzeuge/tafeln.mjs en liste.json` fügt fertige Übersetzungen ein. Sätze, die erst im Spiel aus Teilen entstehen, stehen in `zusatz.json`
- Optionen (`optionen.ts`, `optionstafel.ts`), Fensterschutz (`fenster.ts`), Mengenwahl und Engpässe (`komfort.ts`)
- Gefährten (`gefaehrten.ts`, `gefaehrtenbild.ts`, `gefaehrtentafel.ts`), Prüfungen (`pruefungen.ts`, `pruefungstafel.ts`, `pruefungsbild.ts`)
- Hürden im Land, Burg als Höchstmaß für Häuser und Grenzmal, drei freie Ziele, ein Feld Abstand (`src/pixel/huerden.ts`)
- Wissensbaum und Erinnerungsbaum (`baumort.ts`, `baumplan.ts`), Dorffest (`fest.ts`, `festwahl.ts`), Dorfwünsche (`zierde.ts`), Bericht nach einer Pause (`bericht.ts`)
- 30 Gebäude mit eigenem Umriss und Spielarten (`hausbilder.ts`, `bauteile.ts`), neue Warenzeichen (`warenbild.ts`), schlanke Leiste und einklappbares Menü
- Bewegte Menüs (`menueleben.ts`): schaut den Tafeln zu und bewegt, was sich ändert
- Drei bis neun Spielarten je Gebäude, Landpreise nur auf Wunsch (Fahnenknopf, Taste L), kleine Auftritte auf der Karte (`faellt`, `waechst`, `truemmer`, `wecke` in `zeichnen.ts`)
- Dorfleben mit Kleinkram, Tieren und Tageslicht (`leben.ts`), neue Tafeln, Fähnchen und Schilder (`tafelbild.ts`, `faehnchen.ts`, `landschild.ts`, `regung.ts`), Klicktest `node tests/pixel-neues.mjs`
- Naturvarianten, Wegenetz und weiche Ränder (`naturbild.ts`, `wege.ts`, `bodenbild.ts`), Boden entsteht in kleinen Häppchen; Leinwände brauchen 21 bis 30 MB
- Fingerbedienung für das iPad und schnelleres Zeichnen (`finger.ts`), Test `node tests/pixel-finger.mjs`

## Geprüft

- Regeltests für Spielregeln und Pixelfassung, dazu ein Durchlauf mit echter Maus im Browser (`npm run klicken`)
- Lehrzeit mit einem gemütlichen Testspieler (vier Saaten): fünftes Ziel nach 3, zehntes nach 9 bis 13, zwanzigstes nach 19 bis 29 Minuten. Die erste Insel dauert mit einem Zug alle fünf Sekunden und vier Schlägen je Sekunde im Kampf 62 bis 72 Minuten bei vier bis fünf Niederlagen, die ganze Reise mit Festland 6,8 bis 7,1 Stunden (drei Saaten)
- Vor der Lehrzeit gemessen: Tempo mit einem Testspieler, der jede Sekunde das Beste tut (`node tests/pixel-tempo.ts Saat Minuten Läufe`): erster Grenzstein nach rund 10 Minuten, acht nach rund 35 Minuten. Das Grenzmal steht im dritten Lauf nach weiteren 50 bis 70 Minuten. Menschen brauchen länger
- Besondere Inseln mit drei Stufen Alter Segen (`node tests/pixel-inseln.ts Saat`, drei Saaten): 11 bis 25 Minuten. „Handarbeit“ dauerte 31 bis 63 Minuten und wurde danach von einem Viertel auf ein Drittel gemildert
- Ganze Reise bis zur Krone der See (`npm run reise -- Saat Sekunden`, Testspieler mit einem Zug alle fünf Sekunden, drei Saaten): 6,4 bis 7,4 Stunden, 23 bis 27 von 28 Stufen Unheil bezwungen, die ersten auf der dritten Insel, längste Strecke ohne Kauf unter fünf Minuten
- Festland mit dem Testspieler: etwa 65 bis 90 Minuten, die ganze Reise bis dahin etwa 6 bis 7 Stunden
- Nach dem Grenzmal (Testspieler, zwei Saaten, zwei Stunden): sieben bis acht Feuerstufen, 14 Perlen nach 20 Minuten, rund 140 nach zwei Stunden, fünf Fundstücke

## Offen

- Die Übersetzungen hat noch niemand mit der jeweiligen Muttersprache gelesen. Bei Zahl 1 kann eine Mehrzahl stehen
- Prüfungen dauern je Rang meist 5 bis 8, 10 bis 14 und 14 bis 22 Minuten; „Drei Dächer“ ist für Rotbuchen etwa doppelt so schnell. Mit allen Gaben dauert die Hauptreise etwa ein Zehntel kürzer
- Safari und ein echtes iPad sind ungeprüft, der Fingertest läuft in Chromium
- Mit Gefährten und Prüfungen (drei Saaten): 5,3 bis 5,5 Stunden, vier Niederlagen auf der ersten Insel. Längste Strecke ohne neues Ziel: vier bis zehn Minuten auf der ersten Insel, danach unter drei
- Mit Ruinen, zweitem Steinbruch als Ziel und weniger Meldungen (`node tests/pixel-reich.ts Saat 5`, drei Saaten): 4,9 bis 5,5 Stunden, erste Insel 43 bis 50 Minuten, keine Sackgasse. Längste Strecke ohne neues Ziel: 195 bis 335 Sekunden auf der ersten Insel, danach höchstens 180. Ohne die 5 zieht der Testspieler schneller und braucht nur rund 3,3 Stunden, das ist nicht vergleichbar
- Mit Etappen (`ETAPPEN` in `lehre.ts`, 24 Saaten, `pixel-anfang`): längste Strecke ohne Neues in der Mitte 100 statt 204 Sekunden, höchstens 280 statt 452. Die Meilensteine kommen auf die Sekunde gleich. `pixel-reich` zählt Etappen nicht mit
- Ganze Reise mit Herberge und Alltag (`pixel-reich <Saat> 5`): 5,0, 5,4 und 5,3 Stunden (nach dem Ausgleich der Ruinen). Die Herberge macht den Testspieler nicht schneller; die Taucher sind die stärkste Gruppe
- Ruinen: Bei elf von zwölf Inseln liegen beide Wahlen höchstens 5 % auseinander. Im Steinmeer bleiben 9,6 % (±7,4), dort helfen beide klar
- Festland mit Alten Bekannten und flacherer Rüstung (Faktor 3,8 statt 5, je neun Läufe): im Mittel 43 statt 44 Minuten, längste Pause zwischen zwei Festungen im Mittel 9,3 statt 10,8 Minuten, höchstens 13,5 statt 17
- Meldungen mit dem Testspieler: 16 bis 20 statt 70 bis 75 je zehn Minuten
- Mit längeren Jahreszeiten und selteneren Festen, Besuchen und Begebenheiten: 4,8 bis 5,5 Stunden (fünf Saaten), erste Insel 36 bis 57 Minuten, keine Sackgasse
- Mit seltenerem Unheil und kleiner Beute am Anfang (drei Saaten): 5,1 bis 5,4 Stunden, erste Insel 50 bis 53 Minuten, keine Sackgasse. Längste Strecke ohne neues Ziel: 185 bis 320 Sekunden auf der ersten Insel, danach höchstens 265. Die Hilfe schweigt höchstens gut zwei Minuten (zwölf Saaten)
- Mit Hürden, Burgmaß und Dorffest (drei Saaten): 4,8 Stunden, erste Insel 38 bis 48 Minuten, keine Sackgasse
- Früher gemessen, mit Burgausbau, Volksgaben und Trophäen (drei Saaten): 5,5 bis 6,1 Stunden, vier Niederlagen gegen die ersten Naturwesen, höchstens 80 Sekunden Leerlauf am Stück auf dem Festland
- Im Kampf liegen bei allen 18 Gegnern alle Ziele frei, gemessen bei drei Fenstergrößen, auch mit der höchsten Burg
- Noch von keinem Menschen durchgespielt, das Tempo ist nur am Testspieler gemessen
- Die Tempozahlen für den ersten Grenzstein, die besonderen Inseln und die Zeit nach dem Grenzmal stammen von vor dem Mindestabstand
- Nach dem Weltreich, wenn alle Wünsche erfüllt sind, bleiben nur noch endlose Stufen und die Wiederholung des Festlands
