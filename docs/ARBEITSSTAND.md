# Arbeitsstand

Stand: 23.12.2026

## Fertig

- Spielregeln ohne Bild und Ton in `src/pixel/regeln.ts`, alle Zahlen in `src/pixel/daten.ts`
- Insel aus einer Saat: Wälder, Berge mit Erzadern, Seen, Strände, 81 Stücke Land mit Funden
- Alle Pixelbilder, Boden mit weichen Grenzen, Trampelpfade, laufende Leute mit Waren, vier Jahreszeiten
- 36 Erfolge, sechs besondere Inseln, Regen; Boote auf dem Wasser, Schafe, Kühe und Hühner bei den Höfen, Vogelschwärme, Schmetterlinge
- Gebäude wachsen auf Stufe 10, 25, 50 und 100; Nacht mit Fensterlicht, Laternen und Glühwürmchen (abschaltbar)
- Nach dem Grenzmal: Leuchtfeuer ohne Ende, Hafen mit Fahrten, Perlen, Werft und zwölf Fundstücken (`src/pixel/hafen.ts`), sechs weitere Ziele
- Geführter Anfang mit Pfeil, leuchtendem Knopf und umrandetem bestem Bauplatz (`src/pixel/hilfe.ts`); `node tests/pixel-anfang.ts Saat Minuten` misst Ziele und Wartezeiten
- Bedienung mit Maus und Tastatur, Ziele, Dialoge, Spielstand auch als Text zum Mitnehmen
- Eigene Musik (`src/pixel/musik.ts`, nur Noten) und eigenes Klangwerk (`src/pixel/klang.ts`), drei Regler und Taste M; die 3D-Fassung behält `src/audio/klang.ts`

## Geprüft

- 23 Regeltests, dazu ein Durchlauf mit echter Maus im Browser (`npm run klicken`)
- Tempo mit einem Testspieler, der jede Sekunde das Beste tut (`node tests/pixel-tempo.ts Saat Minuten Läufe`): erster Grenzstein nach rund 10 Minuten, acht nach rund 35 Minuten. Das Grenzmal steht im dritten Lauf nach weiteren 50 bis 70 Minuten. Menschen brauchen länger
- Besondere Inseln mit drei Stufen Alter Segen (`node tests/pixel-inseln.ts Saat`, drei Saaten): 11 bis 25 Minuten. „Handarbeit“ dauerte 31 bis 63 Minuten und wurde danach von einem Viertel auf ein Drittel gemildert
- Nach dem Grenzmal (Testspieler, zwei Saaten, zwei Stunden): sieben bis acht Feuerstufen, 14 Perlen nach 20 Minuten, rund 140 nach zwei Stunden, fünf Fundstücke

## Offen

- Noch von keinem Menschen durchgespielt, das Tempo ist nur am Testspieler gemessen
- Wenn alle Fundstücke gefunden und alle besonderen Inseln geschafft sind, bleiben nur noch endlose Stufen
