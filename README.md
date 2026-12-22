# Grenzstein

Ein Aufbau-Strategiespiel im Browser, im Geist der klassischen Siedlerspiele, mit eigener Welt und eigenen Regeln. Du setzt Gebäude, deine Siedler erledigen den Rest: planieren, tragen, bauen, ernten, schmieden, kämpfen.

**Das Besondere:** Das Land gehört, wem die Grenzsteine gehören. Und im Winter friert das Wasser zu: Aus dem schützenden Fluss wird eine Straße, für dich und für deine Feinde.

## Starten

```
npm install
npm run build
```

Danach `dist/index.html` im Browser öffnen. Die Datei enthält alles und läuft auch ohne Internet.

## Befehle

| Befehl | Zweck |
|---|---|
| `npm run build` | fertige Einzeldatei bauen |
| `npm run typen` | Typen prüfen |
| `npm test` | Regeln, Spielstände, Anleitung und ganze Partien prüfen |
| `npm run klicken` | echte Klicks und Fingertipps im Browser (braucht Playwright) |
| `npm run bilder` | Prüfbilder für PC, Handy hoch und quer (braucht Playwright) |
| `npm run partien` | Computer gegen Computer, für die Balance |

## Aufbau

- `src/sim` Spielregeln ohne Grafik, bei gleicher Saat immer gleich
- `src/render` Darstellung mit Three.js, liest die Welt nur
- `src/ui` Bedienung, `src/audio` erzeugte Klänge und Musik
- `docs/SPIELKONZEPT.md` was das Spiel sein soll, `docs/ARBEITSPLAN.md` was als Nächstes kommt, `docs/ARBEITSSTAND.md` was fertig ist

Alle Modelle, Klänge und Musik entstehen im Programm selbst.
