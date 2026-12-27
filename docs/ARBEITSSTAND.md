# Arbeitsstand

Stand: 27.12.2026. Die Regeln stehen in `SPIELKONZEPT.md`. Hier steht, was fertig, entschieden, offen und gemessen ist. Frühere Messreihen und Zwischenstände zeigt `git log -p docs/ARBEITSSTAND.md`.

## Heutiger Stand

Das Spiel ist vom ersten Baum bis zum Weltreich spielbar: erste Insel mit Lehrzeit, zehn fremde Inseln, Festland mit Nebelkönig, danach Wiederholung, Prüfungen und Kartentisch. Es läuft im Browser auf PC und iPad, auf Deutsch, Englisch, Spanisch und Französisch.

Aufbau unter `src/pixel`:

- **Regeln** ohne Bild und Ton: `regeln.ts`, die Grundzahlen in `daten.ts`. Größere Themen haben eigene Dateien, etwa `festland.ts`, `gegner.ts`, `reich.ts`, `unheil.ts`. Sie laufen ohne Browser, darum können Tests und Testspieler sie direkt benutzen.
- **Bilder** heißen `…bild.ts`, **Tafeln** `…tafel.ts`. Die Karte malt `zeichnen.ts`, die Menüs baut `oberflaeche.ts`, alles verbindet `start.ts`.
- **Klang:** `musik.ts` (nur Noten) und `klang.ts`.
- **Übersetzung:** Texte stehen deutsch im Code und werden erst bei der Ausgabe übersetzt (`sprache.ts`, Tafeln in `texte/`). `node werkzeuge/texte.mjs liste.json` nennt fehlende Sätze, `node werkzeuge/tafeln.mjs en liste.json` fügt fertige ein. Sätze, die erst im Spiel aus Teilen entstehen, stehen in `zusatz.json`.

Die ältere 3D-Fassung liegt daneben, siehe `KONZEPT-3D.md` und `ARBEITSSTAND-3D.md`.

## Messung

Testspieler mit einem Zug alle fünf Sekunden, `node tests/pixel-reich.ts <Saat> 5`:

| | Saat 1 | Saat 2 | Saat 3 |
|---|---|---|---|
| Ganze Reise mit Festland | 4,9 Stunden | 4,9 Stunden | 5,0 Stunden |
| davon erste Insel | 53 min | 52 min | 51 min |
| davon Festland | 36 min | 38 min | 36 min |

Ziel sind mindestens vier Stunden. Ohne die 5 zieht der Testspieler jede Sekunde und ist viel schneller, das ist nicht vergleichbar.

## Wichtige Entscheidungen

- **Langsamer Anfang:** Die Lehrzeit bremst Tempo und Preise, aber nur im allerersten Lauf. So lernt man in Ruhe, und schon der erste Neuanfang fühlt sich wie ein Sprung an.
- **Beute beginnt klein:** Sonst überspringt ein glücklicher Fund den langsamen Anfang.
- **Niederlagen gehören dazu:** Auf der ersten Insel sind vier bis fünf geplant. Grenzsteine, Spuren und Grundmauern sorgen dafür, dass kein Anlauf umsonst war. Kein Wesen greift von selbst an.
- **Lange Pausen zwischen Ereignissen:** Feste, Besuche, Begebenheiten, Unheil und Jahreszeiten kamen früher häufiger und störten das ruhige Bauen.
- **Eine offene Tafel, höchstens zwei Meldungen:** Alles andere wird Fähnchen oder Chronik, damit die Karte frei bleibt. Aus demselben Grund stehen Landpreise nur auf Wunsch da.
- **Ein Feld Abstand zwischen Häusern:** Das Dorf bleibt lesbar, und der Platz bleibt eine Entscheidung.
- **Burg als Maß und Hürden im Land:** Sie lassen Breite und Höhe abwechselnd lohnen, statt dass ein Haus alles trägt.
- **Festungen kosten je 3,8-mal so viel wie die vorige**, früher fünfmal: Zwischen den letzten Festungen waren die Pausen zu lang.
- **Die besondere Insel „Handarbeit“ bremst auf ein Drittel**, früher auf ein Viertel: Sie dauerte bis zu dreimal so lang wie die anderen.
- **Taucher in der Herberge abgeschwächt:** Sie waren mit Abstand die beste Gruppe, die Wahl war keine mehr.
- **Schatzkammer mit Leitplanke:** Trophäen dürfen die Reise höchstens 6 % kürzen und stärken auf der ersten Insel keinen Kampf.
- **Gegenmittel statt schnellem Tippen:** Jedes Unheil stellt eine andere kleine Frage: wohin, wann, wen, woher, wie viel, was. Das ist auch mit dem Finger gut zu schaffen.

## Offen

- Herz der See streut je nach Karte stark, und zwischen zwei Neuigkeiten können dort gut acht Minuten liegen. Eine Schiffsladung Stahl verdeckt manchmal gute Planung.
- **Wackliger Test:** „Ein neues Haus wird bestaunt“ in `alltag.test.ts` fällt in etwa jedem zwanzigsten Lauf durch, weil er den Zufall nicht festhält.
- Noch kein Mensch hat das Spiel ganz durchgespielt. Tempo und Schwierigkeit sind nur mit Testspielern gemessen.
- Safari und ein echtes iPad sind ungeprüft. Der Fingertest läuft in Chromium, `tests/safari.test.ts` sucht nur nach zu neuen Befehlen.
- Die Übersetzungen hat noch niemand mit der jeweiligen Muttersprache gelesen. Bei Zahl 1 kann eine Mehrzahl stehen.
- Musik und Geräusche sind gerechnet und gemessen, aber noch von niemandem nach Gehör beurteilt.
- Prüfung „Drei Dächer“: Rotbuchen sind etwa doppelt so schnell wie die anderen Völker.
- Ruine im Steinmeer: Eine Wahl ist knapp 10 % besser als die andere, auf den übrigen Inseln sind es höchstens 5 %.
- Nach dem Weltreich und allen Wünschen bleiben Kartentisch, Prüfungen, Naturbuch, endlose Stufen und die Wiederholung des Festlands. Mehr ist nicht geplant.

## Prüfen

- **Alles auf einmal:** `npm run pruefen` (Typen, Bau, Tests, Browserprüfungen). Einzelne Teile nach Namen: `node werkzeuge/pruefen.mjs typen pixel`. `--zugleich=1` schont den Rechner.
- **Einzeln:** `npx tsc --noEmit`, `node werkzeuge/bauen.mjs`, `node --test tests/pixel.test.ts`, `npm run klicken`. Die Browserprüfungen brauchen Playwright mit Chromium, global installiert: `NODE_PATH=$(npm root -g)` davor setzen.
- **Von Hand:** `dist/index.html?pruefen` öffnet das Spiel mit einem Spielstand nur im Arbeitsspeicher.

Messen, immer wenn sich Regeln oder Zahlen ändern:

| Was | Befehl |
|---|---|
| Ganze Reise | `node tests/pixel-reich.ts <Saat> 5`, Saaten 1, 2, 3 |
| Die ersten Minuten | `node tests/pixel-anfang.ts <Saat> <Minuten>` |
| Korallenring und Herz der See, achtsam gegen achtlos | `node tests/pixel-orte.ts` |
| Abgeschnittene Bilder | `node tests/pixel-raender.mjs` |
| Besondere Inseln | `node tests/pixel-inseln.ts <Saat>` |
| Prüfungen, alle Völker | `node tests/pixel-pruefungen.ts tafel 2 45` |
| Kartentisch, ganze Reisekarte | `node tests/pixel-kartentisch.ts reise 1` |

Was ein Teil des Spiels ausmacht, zeigt der Vergleich mit einem Schalter vor `node tests/pixel-reich.ts`: `OHNE_SCHATZ=1`, `OHNE_FREUNDE=1` (Gefährten), `OHNE_RUINE=1`, `OHNE_HERBERGE=1`, `OHNE_BEKANNTE=1`. `GABEN=1` schenkt alle Gaben der Prüfungen von Anfang an, `GABEN=3` ab drei Inseln.
