# Grenzstein

Ein Incremental-Spiel von oben mit Pixelgrafik. Du klickst Bäume, baust ein Dorf, wertest es auf, kaufst Land und fängst auf neuen Inseln stärker wieder an. Deine Leute arbeiten weiter, auch wenn das Spiel zu ist.

**Das Besondere:** Der Platz zählt. Wo ein Gebäude steht, entscheidet, wie viel es schafft.

## Starten

```
npm install
npm run build
```

Danach `dist/index.html` im Browser öffnen. Die Datei enthält alles und läuft auch ohne Internet. Die frühere 3D-Fassung, ein Aufbau-Strategiespiel in Echtzeit, liegt daneben als `dist/3d.html`.

## Befehle

| Befehl | Zweck |
|---|---|
| `npm run build` | beide Einzeldateien bauen |
| `npm run typen` | Typen prüfen |
| `npm run pruefen` | alles auf einmal: Typen, Bau, alle Tests, alle Browserprüfungen (braucht Playwright); `-- herberge` prüft nur Teile mit diesem Namen |
| `npm test` | Regeln, Spielstände, Anleitung und ganze Partien prüfen |
| `npm run klicken` | echte Klicks und Fingertipps im Browser (braucht Playwright) |
| `npm run bilder` | Prüfbilder der 3D-Fassung für PC, Handy hoch und quer (braucht Playwright) |
| `npm run tempo` | ein Testspieler misst, wie schnell es vorangeht |
| `npm run reise -- 1 5` | ein Testspieler macht die ganze Reise (Saat, Sekunden je Zug) |
| `npm run partien` | 3D-Fassung: Computer gegen Computer |

## Aufbau

- `src/pixel` das Spiel: `daten.ts` Zahlen, `regeln.ts` Regeln, `karte.ts` Insel, `festland.ts` letzter Durchlauf, `bilder.ts` Pixelbilder, `zeichnen.ts` Darstellung, `oberflaeche.ts` Bedienung
- `src/audio` erzeugte Klänge und Musik, für beide Fassungen
- `src/sim`, `src/render`, `src/ui` die 3D-Fassung
- `docs/SPIELKONZEPT.md` was das Spiel sein soll, `docs/ARBEITSPLAN.md` was als Nächstes kommt, `docs/ARBEITSSTAND.md` was fertig ist

Alle Bilder, Klänge und Musik entstehen im Programm selbst. Schrift im Pixelspiel: Jersey 15 (SIL Open Font License 1.1).
