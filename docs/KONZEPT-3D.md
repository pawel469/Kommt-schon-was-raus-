# Konzept der 3D-Fassung

Frühere Fassung, sie wird nicht weiterentwickelt. Maßgeblich ist `SPIELKONZEPT.md`. Bei Widersprüchen gilt: Wunsch des Auftraggebers vor Vorbild vor eigener Entscheidung.

## Kern

Aufbauspiel in Echtzeit, orientiert an den Siedlerspielen der dritten bis fünften Generation. Übernommen ist das Spielgefühl, nicht Namen, Figuren, Grafik, Musik oder Karten.

- **Indirekte Steuerung.** Der Spieler setzt Gebäude und Ziele, Siedler arbeiten selbst.
- **Sichtbare Wirtschaft.** Jede Ware liegt wirklich irgendwo und wird getragen. Träger sind der echte Engpass.
- **Land durch Türme.** Wachtürme versetzen die Grenzsteine, sobald ein Soldat einzieht. Grenzgänger stecken zusätzliches Land ab.
- **Geologen** finden Kohle, Eisen, Gold und Granit.
- **Kampf** mit Schwertkämpfern, Bogenschützen und Hauptmann. Türme und Burgen werden erobert, nicht nur zerstört.

## Eigene Idee: das Jahr

Ein Jahr dauert zehn Minuten. In den letzten knapp drei Minuten ist Winter: Flache Gewässer frieren zu, Felder ruhen, neue Wege öffnen sich. Beim Tauwetter wird schwer verletzt, wer auf dem Eis steht. Am Wetterschrein wird Bier zu Gunst, und mit Gunst lassen sich Frost, Tauwetter, Erntesegen und Mut herbeirufen.

## Warenketten

- Stamm → Brett, Stein aus Felsen oder Steinmine
- Korn → Mehl → Brot, Korn und Wasser → Schwein → Fleisch, Fisch: Essen für Bergleute
- Kohle und Eisenerz → Eisen → Werkzeug und Waffen, Golderz → Gold → bessere Soldaten
- Korn und Wasser → Bier → Gunst

## Fischerboote

Das Bootshaus (4 Bretter, 2 Steine, höchstens 7 Felder vom Ufer) schickt einen Fischer im Ruderboot bis zu 18 Felder weit hinaus. Er bringt bis zu vier Fische mit. Auf jedem Wasserfeld bleibt ein Fisch zurück, damit der Bestand nachwächst. Bei Eis liegt das Boot fest. Fähren gibt es nicht: Der Fluss bleibt im Sommer eine Grenze.

## Eigene Truppen und Aufstellung

Veteranen (2 Gold) mit der passenden Waffe sind die eigene Truppe ihres Volkes. Kein neues Gebäude, keine neue Ware.

| Volk | Truppe | Waffe | Stärke |
|---|---|---|---|
| Rotbuchen | Waldläufer | Bogen | schießen 1,5 Felder weiter |
| Blauwasser | Harpuniere | Schwert | treffen aus zwei Feldern Abstand |
| Goldähren | Drescher | Schwert | treffen einen zweiten Gegner mit rund drei Vierteln der Kraft |
| Heidekraut | Schildwachen | Schwert | ein Viertel weniger Pfeilschaden |

Ab vier Soldaten stellt sich eine Gruppe am Ziel selbst auf: Schwerter vorn, Hauptmann in der Mitte, Bögen hinten.

## Feldzug „Der Urstein“

Fünf Kapitel, der Spieler führt die Rotbuchen, die Grenzgängerin Wenke erzählt und gibt unterwegs Hinweise. Jedes Kapitel führt eine Sache ein: Dorf und Türme, Vorräte unter Zeitdruck, Straßen und Handel, Angriff übers Eis, Grenzmal. Kapitel werden der Reihe nach frei. Texte, Aufgaben und Startvorrat stehen in `src/sim/feldzug.ts`.

## Wohnviertel

Der Spieler malt eine Fläche (`src/sim/viertel.ts`). Dort bauen die Siedler selbst Häuser, am liebsten an Straßen, aber nur, wenn Baustoff übrig ist und freie Hände fehlen. Förster und Bauern lassen die Fläche frei.

- **Wohnwert** kommt aus der Umgebung: Dorflinde +1, Blumengarten +2, Dorfplatz +3 (je höchstens zweimal), Grün, Straße, Markt, Schrein und ein bewachter Turm. Schmelzen, Schmieden, Köhler, Schweine und Minen ziehen ab.
- **Ausbau** ab Wohnwert 4 (behaglich) und 8 (stattlich). Er kostet Nahrung und Bretter, dann Nahrung, Steine und Bier, und bringt jedes Mal 30 % mehr Siedler. Betriebe werden immer zuerst beliefert.
- **Steuern**: Stattliche Häuser zahlen alle drei Minuten ein Gold, solange der Wohnwert hält. Sonst bleibt das Haus stehen und zahlt nur nichts.
- **Hof am Haus**: ein Streifen rechts daneben für Hühner, Beete oder Obst, liefert alle zwei Minuten eine Ware.

## Dörfer mit Vogt

Eine Vogtei (`src/sim/dorf.ts`) steht mindestens 16 Felder von Burg und anderen Vogteien weg. Sie gründet einen Ort mit eigenem Namen und ist zugleich Lager.

- **Vogt**: Drei Leute stehen zur Wahl. Jeder kann einen Bereich gut (+25 %) und einen schlecht (−15 %): Holz und Stein, Nahrung, Bergbau, Metall, Bauen, Wohnen, Steuern. Das gilt nur im Umkreis des Ortes. Entlassen geht immer, dann bleibt das Amt drei Minuten leer.
- **Wachstum**: Ab 60 Einwohnern wird der Weiler zum Dorf, ab 150 mit zwei stattlichen Häusern zur Stadt. Umkreis, Lager und Stärke des Vogts wachsen mit, in der Stadt fällt seine Schwäche weg. Orte schrumpfen nie zurück.

## Wildnis

Zwischen den Völkern liegen Orte, gerecht um die Kartenmitte gedreht (`src/sim/wildnis.ts`). Im Feldzug gibt es sie nicht.

- **Kundschafter**: Jedes Volk hat anfangs einen. Er geht zum gewählten Ziel, sucht danach selbst weiter und kommt dann heim.
- **Funde**: Karren, Truhe, verirrte Siedler, Werkzeugkiste, Runenstein, Kartenmacher. Wer zuerst da ist, bekommt den Inhalt.
- **Freie Dörfer** wünschen sich Waren, Träger bringen sie hin. Nach drei Wünschen sind sie verbündet: acht Siedler, das Land ringsum und alle drei Minuten eine Gabe.
- **Räuber** (ab Minute 8) und **Wölfe** (nur im Winter) holen bis zu fünf Waren aus ungeschützten Betrieben. Ein besetzter Turm im Umkreis von neun Feldern hält sie fern. Siedler verletzen sie nie.
- **Kampf**: Eine Bande hat gemeinsame Lebenskraft. Müßige Soldaten greifen von selbst ein, acht reichen für ein Räuberlager. Der Sieger bekommt die ganze Beute, auch die geraubte.

## Straßen und Handel

- **Straßen** legt der Spieler: Anfang und Ende zeigen, das Spiel sucht den Verlauf. Drei Felder kosten einen Stein, Bauarbeiter pflastern. Auf Pflaster läuft jeder doppelt so schnell wie auf Gras, auch der Feind. Trampelpfade entstehen weiter von selbst und sind etwas schneller als Gras.
- **Marktplatz:** Ein Händler bringt mit seinem Esel eine Ladung an die nächste Meeresküste, dort tauscht er sie an einem Boot. Der Spieler wählt, was er gibt, was er holt und wie viel er mindestens behält. Tauschen bringt nie Gewinn im Kreis, Waffen sind nicht zu kaufen.
- **Überfall:** Feindliche Soldaten in der Nähe rauben den Händler aus, die Ladung bleibt liegen. Der Händler überlebt.
- **Preise:** Jede Reise senkt den Preis der verkauften Ware um 8 % und verteuert die gekaufte um 8 %, höchstens um 40 %. Alle 15 Sekunden erholt sich jeder Preis um 1 %. Eine Ware ist jeweils fünf Minuten lang gesucht und bringt 30 % mehr. Im Kreis tauschen bleibt immer ein Verlust.
- **Geleitschutz:** Bis zu vier Soldaten je Marktplatz begleiten den Händler. Solange einer in der Nähe lebt, gibt es keinen Raub. Ein anderer Befehl löst sie heraus, danach rücken freie Soldaten nach.
- **Straße zur Küste:** Ein Knopf am Marktplatz plant das Stück Handelsweg, das im eigenen Land liegt.

## Grundsätze

- Echte Folgen, aber keine Todesspirale: Die Stammburg gibt einem ausgebluteten Volk langsam neue Siedler und etwas Baustoff.
- Computergegner nutzen dieselben Befehle wie ein Mensch und bekommen keine geschenkten Waren.
- Ein Computerspiel für Maus und Tastatur. Fingerbedienung ist vorhanden, bestimmt aber nicht die Gestaltung.
- Einfaches Deutsch, keine Fachwörter.

## Bildsprache

Helle, dunstige Dorflandschaft mit gemalten Flächen und Comic-Licht, angelehnt an die Stimmung moderner Zelda-Spiele, aber mit ausschließlich eigenen Modellen, Farben und Zeichen.

- Weich verlaufendes Licht, warme Schatten, ziehende Wolkenschatten, blasse Ferne (`src/render/stoff.ts`, `comic`).
- Wogendes Gras rund um den Blickpunkt, Windwellen laufen über Halme, Boden und Bäume (`src/render/gras.ts`). Unter Wolken wächst sichtbar nichts, sonst verriete es unerkundetes Land.
- Farben: luftiges, warmes Licht ohne echtes Schwarz (`src/render/nachbild.ts`), leuchtend grüne Wiesen, sandige Wege, cremefarbener, rund geschliffener Fels.
- Formen: weich und gerundet, keine sichtbaren Vielecke. Runde Balken, gebrochene Hauskanten und fließende Schattierung kommen aus dem Baukasten (`src/render/bauteile.ts`). Maßstab ist der Computer, nicht das Handy.
- Werkstoffe statt glatter Flächen: Kalkputz mit herausschauendem Bruchstein, Mauerwerk, Holzmaserung, gebrochene Tonplatten, Moos, Furchen und Trampelpfade werden im Shader gerechnet (`src/render/oberflaeche.ts`).
- Häuser: heller Putz mit Balkenlage, Fensterläden und leicht schiefen Linien, weite Dächer aus flachen Tonplatten in wechselnden Tönen, helle, nach oben schlanke Kamine mit eigenem Dach. Jedes Volk hat eigene Ziegelfarben.
- Bäume aus vielen Blattkarten mit breiter Krone auf sichtbarem Stamm, im Winter lichter.
- Nichts darf pixelig wirken: weiche Blattränder, Kantenglättung im ganzen Bild, feine Muster verschwinden, bevor sie kleiner als ein Bildpunkt werden.
- Nah am Boden schaut man bis zum Horizont mit Wolken und Bergketten (`src/render/himmel.ts`), aus der Höhe von oben auf die Karte (`src/render/kamera.ts`).
- Unerkundetes Land liegt unter hellen Wolken statt im Dunkeln.
- Oberfläche: dunkles Glas, feine helle Linien, blaues Leuchten für Gewähltes, Creme für die wichtigste Taste.
- Grafik „niedrig“ lässt Gras, Wolkenschatten, Felsstruktur, gerundete Kanten und Flecken weg. Läuft es zäh, sinkt zuerst die Überabtastung, dann gehen Gras und Schatten aus, zuletzt sinkt die Auflösung.

## Völker

Der Spieler wählt sein Volk, die Gegner bekommen zufällig andere. Jedes hat eigene Farben, Dächer und ein eigenes Gebäude. Die Zahlen stehen in `src/sim/staemme.ts`.

| Volk | Stärke | Schwäche | Eigenes Gebäude |
|---|---|---|---|
| Rotbuchen | schnelle Säger und Förster, treffsichere Bogenschützen | langsame Steinmetze | Köhlerei: Holz zu Kohle |
| Blauwasser | schnelle Fischer, auch im Winter; zähe Bogenschützen; brechendes Eis verletzt Soldaten nicht | langsame Bauern | Fischteich: Korn und Wasser zu Fisch |
| Goldähren | schnelle Bauern, Müller, Bäcker; kräftige Schwertkämpfer | langsame Holzfäller | Gutshof: 70 Siedler |
| Heidekraut | schnelle Bergleute | langsame Säger | Steinkreis: Gunst ohne Bier |

## Ziele einer Partie

Wer keine Stammburg und keinen besetzten Turm mehr hat, ist immer besiegt. Bleibt nur ein Volk übrig, gewinnt es (außer im Endlosmodus). Dazu wählt der Spieler vorher ein Ziel:

- **Eroberung:** alle Gegner besiegen.
- **Grenzmal:** ein teures Denkmal (30 Bretter, 40 Steine) bauen und fünf Minuten halten. Alle sehen es, Computergegner greifen es gezielt an. Geht das Land verloren, fällt es.
- **Wohlstand:** zwei Minuten lang 180 Siedler, 120 Nahrung und 20 Gold halten.
- **Endlos:** kein Sieg, dafür vierzehn Meilensteine.

Alle Ziele außer Eroberung gehen auch ohne Gegner.
