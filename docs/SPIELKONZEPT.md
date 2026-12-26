# Spielkonzept Grenzstein

Diese Datei ist maßgeblich. Bei Widersprüchen gilt der Wunsch des Auftraggebers.

## Kern

Ein **Incremental-Spiel von oben mit Pixelgrafik** für den PC. Aus ein paar angeklickten Bäumen wird Schritt für Schritt ein ganzes Land. Das Spiel arbeitet auch weiter, während es zu ist.

Der übliche Kreislauf, aber auf einer echten Karte: sammeln, bauen, aufwerten, forschen, Land kaufen, neu anfangen und dabei dauerhaft stärker werden.

## Was es besonders macht

- **Der Platz zählt.** Ein Holzfäller zwischen vielen Bäumen schafft viel mehr als einer auf der Wiese. Trägerhäuser machen alles im Umkreis schneller. Beim Setzen steht der Wert in Prozent dabei.
- **Das Land wächst mit.** Die Insel hat 81 Stücke. Neues Land öffnet Wald, Berg und Ufer, manche Stücke bergen Truhen, Dörfer oder Räuberlager.
- **Jahreszeiten.** Frühling, Sommer und Herbst dauern je fünf Minuten, der Winter drei. Ein Tag dauert fünf Minuten, Regen kommt in Schauern von gut einer Minute. Im Winter ruhen Höfe und Fischer, Holzfäller und Schmelzen sind fleißiger.

## Regeln in Kürze

- 10 Waren und 14 Gebäude auf der Heimatinsel, mit dem Inselreich 19 Waren und 26 Gebäude. Ketten: Holz → Bretter, Korn → Nahrung, Kohle und Erz → Eisen, Bretter und Nahrung → Münzen, Eisen und Nahrung → Stärke.
- Leistung = Stufe × Platz × Träger × Forschung × Segen. Auf den Stufen 10, 20, 30, 40, 50, 75, 100, 150 und 200 verdoppelt sie sich.
- Jedes weitere Gebäude einer Art kostet 1,9-mal so viel, jede Stufe 1,27-mal so viel.
- Satte Leute arbeiten anderthalbmal so schnell. Hunger bremst nur, er bestraft nicht.
- Steinkreis: 30 Sekunden dreifache Arbeit, danach Pause. Goldener Hirsch: alle fünf bis neun Minuten kurz da, Anklicken bringt viel.
- **Volksgebäude und Volksgabe:** Jedes Volk hat ein Gebäude, das nur es selbst bauen kann, höchstens dreimal. Steht es, gibt es einen Knopf (Taste G) für die Gabe, danach vier Minuten Pause. Regeln in `src/pixel/volksgabe.ts`, Bilder in `src/pixel/volksbild.ts`.
  - Rotbuchen: Jagdhütte (Nahrung und Wolle ohne Zutaten). Ruf des Waldes: alle Bäume auf eigenem Land geben sofort Holz.
  - Blauwasser: Leuchtturm (Fischer und Märkte 1 % schneller je Stufe, Schiffe bis zu 25 % früher zurück). Großer Fang: sofort Nahrung und Münzen, mit Hafen eine Perle.
  - Goldähren: Windmühle (viel Brot aus Korn). Erntefest: 60 Sekunden doppelte Arbeit für Höfe, Backhäuser und Windmühlen.
  - Heidekraut: Runenschmiede (Stärke aus Eisen und Kohle, Minen 1 % schneller je Stufe). Tiefenschlag: sofort Kohle, Erz und Gold für eine Minute Arbeit.
  - Ziele, Wünsche und Aufträge verlangen nie ein Volksgebäude.
- Grenzmal in fünf Abschnitten, jeder macht alles anderthalbmal so schnell. Jeder Abschnitt verlangt eine größere Burg. Es zu vollenden ist das große Ziel über mehrere Inseln.
- **Neuanfang:** bringt Grenzsteine nach erarbeitetem Ruhm. Dafür gibt es acht dauerhafte Vorteile und die Wahl aus vier Völkern.
- **Besondere Inseln:** sechs Inseln mit eigener Regel (ewiger Winter, wenig Land, Hunger, wenige Leute, teure Gebäude, Handarbeit). Geschafft mit zwei Abschnitten des Grenzmals, der Lohn gilt für immer.
- **Gefährten:** acht Leute, die unterwegs auftauchen, im Burghof warten und nach einer kleinen Bitte für immer bleiben: Alwin (nach dem ersten Winter, etwa ab Minute 25), Brida (Räuberlager), Hinnerk (erste Schiffsfahrt), Mechthild (Nebelmoor), Jorinde (Goldene Dünen), Eira (Nordkap), Ingrun (Feuerberg), Lorenz (Festland). Jeder hilft nur dort, wo er steht: in einem Haus, in der Burg oder auf dem Schiff, am Lieblingsort doppelt. Ein Platz nimmt immer nur einen auf. Drei Kapitel mit je einer Bitte machen die Hilfe stärker, das dritte bringt eine Gabe, die überall gilt. Bitten nutzen nur Zähler, die auf jeder Insel laufen, und Waren, die gerade entstehen; eine Anzahlung ist immer möglich. Abschnitt oben unter „Erfolge“, Zuweisen im Hausfenster. Nach dem Neuanfang suchen sie sich selbst ein passendes Haus. Vergleichsmessung ohne sie: `OHNE_FREUNDE=1 node tests/pixel-reich.ts 1 5`.
- **Erfolge:** 82 Stück, jeder macht für immer alles 3 % schneller.
- Regen fällt ab und zu außerhalb des Winters und hilft den Höfen (+50 %).
- **Wachsen:** Auf Stufe 10, 25, 50 und 100 wächst jedes Gebäude sichtbar, jedes auf seine Art: neue Anbauten, höhere Türme und Öfen, zuletzt Fahne und Gold.
- **Nacht:** einmal je Tag, nur fürs Bild, ohne Einfluss auf die Arbeit (einzige Ausnahme: die Trophäe Singendes Muschelhorn). Lässt sich unter „Mehr“ abschalten.
- **Nach dem Grenzmal:** Auf dem fertigen Grenzmal brennt das Leuchtfeuer. Seine Stufen enden nie: je Stufe 25 % schnellere Arbeit und 10 % mehr Grenzsteine, gilt nur auf dieser Insel.
- **Hafen:** öffnet sich mit dem ersten vollendeten Grenzmal und bleibt für immer. Schiffe fahren zu fünf Zielen (2 Minuten bis 4 Stunden), auch wenn das Spiel zu ist und über einen Neuanfang hinweg. Sie bringen Waren, Perlen und Fundstücke. Perlen kaufen acht Vorteile, die für immer gelten; zwölf Fundstücke machen je 10 % schneller, alle zusammen noch einmal doppelt.
- **Startmenü:** Vor dem Spiel steht ein Titelbild über dem eigenen Dorf, beim ersten Mal über einem Schaudorf. Es bietet Weiterspielen, Neues Spiel, drei Plätze für Spielstände, Einstellungen und Steuerung. Zurück geht es über „Mehr“ oder Esc. Im Menü ruht das Spiel, die Zeit wird beim Weiterspielen nachgeholt.
- **Lehrzeit:** Die erste Insel ist das Tutorial und mit Absicht langsam. Die Leute beginnen mit 22 % Tempo, alles kostet dreimal so viel. Jedes der ersten 21 Ziele macht sie schneller, die Preise sinken vom sechsten bis zum vierzehnten Ziel auf das normale Maß. Marthe erklärt in sechs Kapiteln zu jedem Ziel das Warum und das Wie und meldet sich später nur, wenn etwas zum ersten Mal vorkommt. Zwischen Bauernhof und Backhaus fehlt Stein, darum ist dort der zweite Steinbruch ein eigenes Ziel. Mit dem Grundstein des Grenzmals gibt es den Gesellenbrief. Ab der zweiten Insel gilt die Lehrzeit nicht mehr, dadurch fühlt sich der erste Neuanfang wie ein Sprung an. Wer sich auskennt, spielt ohne Einführung; das Tempo bleibt gleich.
- **Neues Land:** Jedes Stück kostet gut doppelt so viel wie das vorige. Das erste gibt es zum halben Preis, das zweite für drei Viertel.
- **Naturwesen auf der ersten Insel:** Dornenmaul (ab Ziel 10), Frostwölfe (ab Ziel 16), Steinriese (ab Ziel 21) und der Alte Hain (nach dem ersten Abschnitt des Grenzmals) versperren nacheinander neues Land und das Grenzmal. Sie lauern nur und greifen nie von allein an: Der Kampf beginnt mit „Stell dich!“, und die Tafel nennt vorher ehrlich die Aussichten. Wer das Spiel schließt, verliert dadurch nichts.
  - Kampf: draufklicken oder die Maus halten, Leute und Bogenschützen helfen. Das Wesen läuft zum Tor und zerstört die Burg. Der Riese hat harte Haut, die Wunden des Hains wachsen zu.
  - Fällt die Burg, ist die Insel verloren. Es geht auf derselben Insel von vorn los, mit Grenzsteinen, die umso mehr werden, je weiter man kam. Dafür gibt es die **Wehr**: Klingen, Bogenschützen, Mauern. Sie bleibt für immer, und jede Stufe macht alles 5 % schneller.
  - Geplant sind vier bis fünf Niederlagen. Erst wenn der Alte Hain bezwungen ist, öffnen sich Reich und besondere Inseln, danach kommen diese vier nie wieder. Spielstände, die schon weiter waren, behalten ihren Weg.
- **Spuren früherer Anläufe:** Nach einer Niederlage beginnt man auf derselben Insel, aber sie sieht anders aus. Das Naturwesen, das gewonnen hat, hat eine Seite rund um die Burg verändert: Frostwölfe treten Wald nieder (Wiese für Höfe), der Steinriese lässt Felsen liegen (Steinbruch), der Alte Hain rückt mit Bäumen vor (Holzfäller), das Dornenmaul hinterlässt Beerenbüsche. Jede Niederlage nimmt eine andere Himmelsrichtung, höchstens vier. Fährten führen zur Burg, auf eigenem Land liegen die überwachsenen Grundmauern des letzten Dorfs. Im Burghof steht eine Strohpuppe des Wesens, bis es bezwungen ist; wer sie antippt, hört einen Rat. Am Erinnerungsbaum nennt Marthe den Zweig der Wehr, der gegen dieses Wesen je Grenzstein am meisten bringt. Nichts davon meldet sich oder gibt Waren, die Dauer bleibt gleich. Auf jeder anderen Insel ist alles unberührt (`src/pixel/spuren.ts`, Bilder in `spurenbild.ts`).
- **Angriffe:** Jeder Gegner greift anders an. Seine Ziele erscheinen auf der Karte mit einem Ring, und wer sie anklickt, bevor die Zeit um ist, bleibt verschont. Der erste Angriff kommt nach sechs Sekunden. Klicks auf Ziele fehlen beim Zuschlagen, darum muss man abwägen.
  - Erste Insel: Ranken würgen die Burg (Dornenmaul), ein Wolf springt sie an (Frostwölfe), Felswurf mit drei Schlägen zum Zerlegen (Steinriese), Setzlinge heilen (Der Alte Hain).
- **Schatzkammer:** Jeder der 18 Gegner lässt beim ersten Sieg eine Trophäe da, die für immer bleibt. Mit der ersten erscheint der Reiter „Schatz“. Es wirkt nur, was auf einem Sockel steht: drei Sockel sind von Anfang an offen, der vierte kommt mit 8, der fünfte mit 14 Trophäen. Tauschen ist frei, nur nicht mitten im Kampf. Alte Spielstände bekommen die Trophäen der Gegner, die schon bezwungen sind.
  - Jede Trophäe wirkt anders und passt zum Wesen: Handsammeln doppelt (Dornenmaul), Winter bremst Höfe und Fischer nicht (Frostwölfe), Steinbrüche mal 1,5 (Steinriese), Schwung bei Regen (Alter Hain), im Winter (Gletscherbär) oder nachts (Uralter der Tiefe), mehr Perlen (Korallenkrabbe), längerer Segen (Donnervogel), schnellere Belagerung (Rabea). Die ganze Liste steht in `trophaeen.ts`. Welche die beste ist, hängt von der Insel ab.
  - Sechs Paare geben zusammen einen Zusatzbonus. Bis man sie selbst findet, steht dort „???“ mit einem Tipp.
  - Balance: Auf der ersten Insel stärkt keine Trophäe den Kampf, es bleibt bei vier bis fünf Niederlagen. Die ganze Reise darf durch die Schatzkammer höchstens 6 % kürzer werden. Zum Vergleich ohne Trophäen: `OHNE_SCHATZ=1 node tests/pixel-reich.ts`.
- **Naturwesen der fremden Inseln:** Auf jeder der zehn Inseln lebt eines. Es kommt nach dem zweiten Abschnitt des Wahrzeichens, auf dem Herz der See nach dem dritten, und versperrt Land und Wahrzeichen. Jedes kommt nur einmal im ganzen Spiel.

| Insel | Naturwesen | Angriff | passt zu Wehr |
|---|---|---|---|
| Blütental | Hummelkönigin | Drohnen fangen je 30 % der Schläge ab | 6 |
| Riesenwald | Rindenkeiler | Ansturm, sechs Schläge halten ihn auf | 7 |
| Nebelmoor | Moorkrake | Fangarme legen die Bogenschützen lahm | 8 |
| Goldene Dünen | Dünenwurm | taucht ab, bis alle Sandhügel zerklopft sind | 9 |
| Nordkap | Gletscherbär | vier Eiszapfen fallen auf die Burg | 10 |
| Korallenring | Korallenkrabbe | eine Welle, fünf Schläge brechen sie | 11 |
| Steinmeer | Geröllschlange | Steinhagel, je Brocken zwei Schläge | 12 |
| Feuerberg | Glutmolch | Glut, die immer heißer brennt | 13 |
| Kristallgrotte | Kristallspinne | Netze lähmen Hände und Bogenschützen | 14 |
| Herz der See | Uralter der Tiefe | Strudel, Wellen und Fangarme im Wechsel | 15 |

  - Verliert man hier, bleibt die Insel. Ein Viertel der Vorräte ist weg, es gibt Grenzsteine als Trost, und nach 30 Sekunden lauert das Wesen wieder.
  - Jeder bezwungene Gegner macht für immer alles 3 % schneller und steht im Wesenbuch unter „Erfolge“.
- **Besuch am Tor:** Passiert 75 Sekunden lang nichts Neues, klopft eine von zwölf Personen an und hat eine kleine Bitte: von Hand sammeln, aufwerten, bauen, Waren schenken oder etwas Verlorenes auf der Karte suchen. Niemand drängt, die Bitte läuft nicht ab. Danach gibt es ein kleines Geschenk und einen Eintrag im Gästebuch, der für immer alles 2 % schneller macht. Jede Person kommt nur einmal, auf dem Festland kommt niemand.
- **Anfang:** Drei Ziele stehen gleichzeitig offen, jede Reihenfolge zählt. Hilfe drängt sich nicht auf: Pfeil und leuchtender Knopf kommen beim allerersten Klick, auf „Zeig es mir“ oder bei den ersten fünf Zielen nach zwanzig Sekunden Stillstand, und nur auf der ersten Insel. Verdeckt eine Tafel das Ziel des Pfeils, rückt die Karte nach. Land kostet erst Münzen, wenn es einen Markt gibt. Beim Bauen ist der beste Platz umrandet. Reiter erscheinen erst, wenn sie nützen. Der erste Winter bremst noch nicht.
- **Später in der Lehrzeit:** Fehlt eine Ware, zeigt die Hilfe das Haus, das sie herstellt: bauen, aufwerten oder dort weitermachen, wo es selbst stockt. Reicht kurzes Warten, zeigt sie nichts. Lauert ein Naturwesen im Weg, leuchten erst Wehr und Burg, dann „Stell dich!“. Träger werden dort vorgeschlagen, wo sie den meisten Häusern helfen. Ein Test spielt nur nach der Hilfe bis zum Grundstein.
- **Rückkehrbericht:** Nach mehr als fünf Minuten Pause steht da, wie lange man weg war und wie lange die Leute gearbeitet haben, die sechs wertvollsten Waren, heimgekehrte Schiffe, was gefehlt hat und das nächste Ziel. Er zeigt nur an und schenkt nichts.
- **Klang:** Alles entsteht im Browser. Jede Insel hat vier eigene Stücke aus ihrer Saat. Mit der Siedlung kommen Instrumente dazu: erst nur Laute und Bass, ab 6 Häusern Flöte und Streicher, ab 20 Trommel, ab 60 oder mit fertigem Grenzmal Glocken und zweite Stimme. Im Winter klingt es in Moll, nachts spielen Glöckchen. Man hört, was im Bild ist: Arbeit, Vieh, Meer, Regen, Leuchtfeuer. Fanfaren liegen in der Tonart der Musik, die dabei leiser wird.
  - **Farbe je Insel:** Jede fremde Insel und das Festland haben eigene Tonleitern, Tonhöhe, ein eigenes Tempo und ein eigenes Instrument für die Melodie (`FARBEN` in `musik.ts`). Beim Ortswechsel verklingt das alte Stück, erst dann beginnt das neue.
  - **Umgebung:** Meer am Ufer, Singvögel am Tag (je Insel verschieden viele), Grillen und Eule nachts, pfeifender Wind auf dem Nordkap, Frösche im Moor, Tropfen in der Grotte, Knistern auf dem Feuerberg. Im Winter klingt alles gedämpft. Gemurmel und Hämmern wachsen mit der Zahl der Häuser im Bild und der Nähe der Kamera. Auf dem Festland zählt die Provinz in der Bildmitte. Alles hängt am Regler „Natur und Arbeit“.
  - **Tages- und Jahreszeit:** Morgens spielt weniger Begleitung und keine Trommel, abends wird es langsamer und dunkler und auf ruhigen Inseln singt das Horn, im Herbst in der Mitte das Rohr, im Frühling klingen Glöckchen mit. Ab der zweiten Runde durch die vier Stücke wird die Melodie leicht umspielt, die erste Strophe bleibt immer gleich. Dazu kommen selten leise Kleinigkeiten: Laub, Specht, Biene, Amsel am Abend, Sand, Steinchen, Eis.
  - **Lautheit:** `STAERKE` in `klang.ts` gleicht die Geräusche nach Messung an. Große Klänge kurz nacheinander treten zurück. Oft gehörte Geräusche klingen jedes Mal etwas anders.
- **Angeschlagene Spielstände:** Was fehlt oder die falsche Form hat, fällt beim Laden auf die Vorgabe zurück (`heile.ts`).
- **Luft zwischen den Häusern:** Zwischen zwei Gebäuden bleibt immer mindestens ein Feld frei, der Burghof ganz, dazu ein schmaler Streifen vor dem Grenzmal, damit sein Fuß zu sehen ist (dort wächst auch kein Baum). Ein Dorf wächst in die Breite, nicht in die Dichte. Ältere Spielstände behalten ihre Häuser.
- **Inselreich:** Nach dem ersten Grenzmal öffnet sich eine Seekarte mit zehn fremden Inseln. Jede hat eigene Landschaft, eine eigene Regel, neue Gebäude oder Waren, ein Wahrzeichen als Aufgabe und drei Wünsche. Eine fertige Insel gehört für immer zum Reich (alles 25 % schneller), jeder Wunsch gibt einen Stern. Am Ende steht die Krone der See im Herz der See. Danach öffnet sich das Festland, siehe unten.
- **Eigenart dreier Inseln:** Was sie besonders macht, liegt sichtbar auf der Karte und gilt nur dort, nicht in Prüfungen oder am Kartentisch (`eigenart.ts`, Bilder in `eigenartbild.ts`). Im Spielstand steht nichts davon. Beim Bauen zeigen gepunktete Kreise die Reichweite. Der umrandete Vorschlag vertreibt keine Fische und lässt die Hügel frei, entscheiden muss man selbst.
  - Nebelmoor: fünf feste Hügel. Auf jeden passt ein Haus, ein Betrieb schafft dort das Dreifache und darf über Stufe 25 wachsen. Wer bekommt den Platz?
  - Korallenring: Fischschwärme vor der Küste. Fischer höchstens sechs Felder daneben fangen das Fünffache, sonst nur das Übliche. Eine Lehmgrube so nah trübt das Wasser und vertreibt den Schwarm, bis sie wieder weg ist. Der Leuchtturm braucht Nahrung und Ziegel etwa gleich dringend: Welche Bucht wird wofür genutzt?
  - Herz der See: neun Steine, einer für jede Insel. Jeder verdoppelt im Umkreis von fünfeinhalb Feldern das Handwerk seiner Heimat. Die Krone verlangt alle Ketten: Welches Land zuerst, und was kommt an den knappen Platz am Stein?
- **Kontor:** Kunden wollen Waren und zahlen mit anderen Waren und Siegeln. Siegel kaufen sechs dauerhafte Vorteile. Jeder Auftrag nennt einen kurzen Grund, ein Teil der Kunden gehört zur Insel, Stammkunden erinnern sich.
- **Begebenheiten:** 75 kleine Vorfälle mit je zwei Antworten, jede Insel hat mindestens drei eigene (`begebenheiten.ts`). Wer nicht antwortet, verliert nichts. Keine Antwort ist immer die klar bessere: Regen, Nacht, Winter, Hunger oder eine Kaserne drehen manche um (`bei`). 23 sind ein Wiedersehen (`nach`): Frühestens zehn Minuten nach der Entscheidung taucht auf, wem man half, auch auf einer anderen Insel, je Entscheidung einmal. Erst kommt alles Ungesehene, danach das Älteste. Auswahl in `fallwahl.ts`, das Gedächtnis (`erinnert`) reist mit.
- **Dorfsätze und Chronik:** Die Leute haben je Insel und Beruf eigene Sätze und erwähnen frühere Entscheidungen. Stille Einträge der Chronik (Truhe, Dorf, Heimkehr, Hürde) wechseln den Wortlaut.
- **Unheil:** Großbrand, Sturmflut, Räuberheer, Heuschrecken und Eissturm mit je fünf Stufen, der Drache mit drei. Er kommt erst, wenn alles andere einmal bezwungen ist.
  - Bezwingen kann es nur, wer im Reiter „Schutz“ genug dauerhaften Schutz gekauft hat, bezahlt mit Grenzsteinen. Stufe des Schutzes mindestens gleich Stufe des Unheils: Der Sieg ist sicher, Klicken macht ihn schneller.
  - Reicht der Schutz nicht, ist der Kampf nicht zu gewinnen. Klicken und halber Schutz mildern nur den Schaden: Häuser stehen 2,5 Minuten still, höchstens ein Viertel einiger Vorräte geht verloren. Reparieren geht sofort gegen Holz und Stein. Kein Haus geht je verloren.
  - **Drei eigene Gegenmittel** (`src/pixel/gegenmittel.ts`, Bilder in `gegenmittelbild.ts`): Bei Großbrand, Sturmflut und Räuberheer bringt schnelles Tippen nichts. Es gibt fünf Runden zu neun Sekunden, je Runde genügt ein richtiger Griff auf der Karte, danach hat das Volk drei Sekunden alle Hände voll. Fünf gute Runden mildern so viel wie früher 40 Klicks, oder sie beschleunigen den Sieg. Zwei Runden lassen sich schon in der Warnzeit erledigen. Gerettete Häuser trifft es zuletzt.
    - Großbrand fragt nach dem Ort: Funken zeigen, welches Haus als Nächstes brennt, das macht man nass. Was schon brennt, ist nicht zu retten.
    - Sturmflut fragt nach der Zeit: Säcke halten nur bei Ebbe, während der Welle spült es sie weg.
    - Räuberheer fragt nach dem Richtigen: Von vier Räubern trägt einer den Sack. In der Warnzeit versteckt man die Truhen.
    - Heuschrecken, Eissturm, Drache und jedes Unheil des Nebelkönigs bleiben beim Anpacken mit jedem Klick.
  - Jeder Sieg weckt die nächste Stufe und macht alles für immer 8 % schneller. Wer bereit ist, kann das Unheil selbst herausfordern.
  - Auf der ersten Insel kommt es frühestens nach 20 Minuten und ist dort nie zu bezwingen. Zwischen zweien liegen dort 17 bis 26 Minuten, später 11 bis 18. Wer nicht da ist, wird verschont.
- **Meisterschaft:** Jeder Bau und jede Stufe zählt für die Gebäudeart, über alle Inseln und für immer. Rang r braucht 20 × r × r Stufen, höchstens Rang 20. Je Rang schafft die Art 10 % mehr (Wohnhäuser 2 % mehr Leute), alle vier Ränge beginnen neue Gebäude eine Stufe höher.
- **Völker sehen verschieden aus:** Rotbuchen bauen Blockhäuser mit spitzen Giebeln und Geweihen, Blauwasser weiße Häuser mit Bootsdächern, runden Fenstern und Leuchttürmen, Goldähren Lehmhäuser unter dickem Stroh, Heidekraut dunkle Steinhäuser mit Treppengiebeln und Kristallen. Auch Burg, Kleidung, Hüte und Grenzpfosten sind je Volk eigen (`src/pixel/baustil.ts`).
- **Wachsende Häuser:** Auf Stufe 3, 8, 15, 25, 40 und 60 ändert ein Gebäude sein Bild: erst bunt mit Laterne, dann größer mit neuen Anbauten, zuletzt mit Fahne und Gold.
- **Eigener Umriss:** Jedes Gebäude ist schon am Schattenriss zu erkennen, ein großes Stück zeigt die Arbeit (Sägeblatt, Kuppelofen, Förderturm, Flaschenofen, Tauchglocke). Wände und Dachdeckung zeigen das Volk. Jedes Gebäude hat drei bis neun Spielarten: bis zu drei Grundbilder, dazu drei Züge (schlicht, mit Efeu und Moos, geflickt mit Gaube und Steinsockel) mit eigener Dachform, Dachfarbe und Wandfarbe. Sie hängen fest an der Nummer des Hauses. Kein Bild ist höher als gut vier Felder, damit es das Haus dahinter nicht verdeckt. Zeichnungen in `src/pixel/hausbilder.ts`, Baukasten in `src/pixel/bauteile.ts`. Häuser bewegen sich nur, wenn darin gearbeitet wird: Wer keine Zutaten hat, kaputt ist oder (Herberge) keine Gäste hat, steht still und raucht nicht. In der ruhigen Darstellung stehen alle still (`src/pixel/hausarbeit.ts`).
- **Burgausbau:** Sechs Stufen vom Wehrhof bis zur Königsburg, bezahlt mit Waren unter „Bauen“. Jede macht alles 5 % schneller und die Burg im Kampf 5 % zäher. Auf einer neuen Insel beginnt man wieder mit dem Wehrhof.
- **Hürden:** Rund die Hälfte des fremden Landes ist versperrt: Dornendickicht, Steinschlag, Bärenhöhle, Morast oder tiefe Schlucht. Waren helfen dort nicht. Erst wenn die passenden Gebäude zusammen genug Stufen haben (bei der Schlucht: die Burg), gehört das Stück zum Kaufbaren. Eines der vier ersten Stücke ist immer versperrt, nie zwei. Festland und Prüfungen haben keine Hürden (`src/pixel/huerden.ts`).
- **Burg als Maß:** Häuser wachsen nur so hoch, wie die Burg es erlaubt: 10, 20, 30, 40, 50, dann ohne Grenze. Die Burg wächst erst, wenn das Dorf 5, 14, 26, 40 und 55 Gebäude hat. So lohnt sich Breite und Höhe im Wechsel.
- **Abstand:** Zwischen zwei Gebäuden bleibt ein Feld frei, schräg dürfen sie sich berühren.
- **Zwei Bäume:** Der Wissensbaum zeigt die Forschung des Laufs (Taste B). Der Erinnerungsbaum mit den Steinen für immer öffnet sich nur zwischen zwei Läufen, danach heißt es „Aufbrechen“ (`src/pixel/baumort.ts`, `src/pixel/baumplan.ts`). An jeder Weggabelung haben beide Seiten einen eigenen Sinn: Meisterbriefe helfen Brettern, Nahrung und Eisen, Fette Böden helfen Nahrung und Tuch und machen Satte noch ein Zehntel schneller; Große Familien bringen Leute und ein Zehntel Tempo, Feldmesser billigeres Land und drei Siedler je Stück; Lange Speere öffnen bewachtes Land ohne Stärke, hinter Tiefen Gräben arbeitet alles 15 % schneller und Unheil schadet nur ein Viertel. Einige Ideen ändern eine Regel statt einer Zahl (`src/pixel/ideen.ts`): Helle Fenster wirken nur nachts (×2,5), Ziegeldächer zählen Wohnhäuser, Ochsenkarren vergrößern den Kreis der Trägerhäuser, der Jahrmarkt macht aus jedem Auftrag einen Festtag, Winterkorn hilft auch auf Inseln ohne Winter. Ideen kosten auf reicheren Inseln mehr (`TEUER`), damit der Baum über die ganze Insel wächst und nicht in der ersten Minute leer gekauft ist. Am Erinnerungsbaum lässt der Umzug die besten drei Häuser mit halber Stufe mitkommen, und Kein Weg umsonst mindert auch die Plünderung. Gute Pläne senkt Baupreise je Stufe um 10 %, Ruhige Hand das Aufwerten um 8 %.
- **Dorffest:** Wächst das Dorf, darf man aus drei Geschenken eines wählen. Es gilt bis zum Ende des Laufs (`src/pixel/fest.ts`).
- **Dorfwünsche:** Die Leute wünschen sich nacheinander Zierden wie Bank und Brunnen und bezahlen dafür. Das füllt ruhige Strecken der ersten Insel (`src/pixel/zierde.ts`).
- **Alte Ruinen:** Neben dem Startland jeder Insel steht ein verfallenes Bauwerk, überall ein anderes. Gehört das Land dir und steht ein Markt, richtest du es in drei Schritten mit Waren her. Ein Schritt kostet 7, 12 und 18 Minuten Ertrag, der Preis steht ab Beginn des Schritts fest. Danach wählst du je Lauf einmal zwischen zwei Wirkungen, die eine Regel ändern, etwa „Gebäude dürfen Wand an Wand stehen“ oder „Alle Betriebe brauchen nur noch die Hälfte an Zutaten und schaffen ein Viertel mehr“. „Offene Pfade“ im Herz der See räumt alle Hindernisse fort und halbiert den Preis für neues Land. Was hergerichtet ist, bleibt im nächsten Lauf auf derselben Insel stehen. Ein fertiges Bauwerk macht für immer alles 1 % schneller und steht auf der Seite Erfolge. Es meldet sich nie von selbst (`src/pixel/ruine.ts`, Bilder in `ruinenbild.ts`, Tafel in `ruinentafel.ts`).
- **Die Herberge:** Ab der dritten Insel kann man ein Haus für Gäste bauen, nur eines und ohne Stufen. Darin wohnen Leute von einer Insel, die schon zum Reich gehört, oder die Verwandtschaft von daheim. Jede Gruppe hat eine Gabe und eine Eigenheit, zum Beispiel halber Preis für neue Gebäude, dafür teureres Aufwerten. Die Taucher vom Korallenring lassen Fischer die Hälfte mehr schaffen und Schiffe ein Viertel früher zurückkehren (vorher das Doppelte und ein Drittel). Die Anreise dauert eine Minute, danach bleiben sie wenigstens vier; wer unterwegs ist, darf noch umgelenkt werden. Leer lassen ist erlaubt, und es meldet sich nichts von selbst. Fahne, Mitbringsel und ein Gast vor der Tür zeigen, wer da ist. Mit der nächsten Insel beginnt alles neu. Regeln in `herberge.ts`, Bild in `herbergenbild.ts`, Tafel in `herbergentafel.ts`.
- **Dorfleben:** Jedes Haus hat passenden Kleinkram neben sich, dazu gibt es Gemüsebeete, Wäscheleinen, Marktstände und Pferche. Leute hacken, angeln, fegen, füttern und schwatzen, Hunde, Katzen, Hühner und Schweine laufen frei. Beim Bauen macht alles Platz (`src/pixel/leben.ts`, Bilder in `lebenbild.ts`). Wolkenschatten, Morgen- und Abendlicht und Wind geben jeder Stunde ihre Stimmung.
- **Alltag:** Wer durchs Dorf läuft, hat einen Tag: morgens mit Werkzeug zur Arbeit, mittags auf den Platz, an den Markt oder den Brunnen, abends heim, nachts gehen nur ein bis drei Wachen mit Laterne. Dazu kommen Kinder, Alte, ein Hund, der seinem Menschen folgt, ein Schwatz und ab und zu ein Hut im Wind. Ein neues Haus wird bestaunt, bei Regen und Gefahr laufen alle heim. Alle gehen auf einem eigenen Wegenetz um Häuser, Wasser und Bäume herum. Wer in einem ringsum eingebauten Haus wohnt, geht durch das nächste Haus mit Ausgang hinaus. Es sind nie mehr Leute zugleich unterwegs als früher. Wer jemanden antippt, liest kurz Name und Satz; das bringt nichts und steht nicht im Spielstand. In der ruhigen Darstellung rennt niemand und kein Hut fliegt (`src/pixel/alltag.ts`, Bilder in `alltagsbild.ts`, Sätze in `dorfworte.ts`).
- **Natur:** Bäume, Felsen, Büsche und Hürden gibt es in vielen Formen (`src/pixel/naturbild.ts`). Wege verbinden die Häuser zu einem Netz (`wege.ts`), Boden, Ufer und Grenzen des Landes laufen weich aus (`bodenbild.ts`). Alles Aufrechte wird nach dem Fuß geordnet, damit sich nichts falsch überdeckt.
- **Tafeln:** Papier mit gerissenem Rand, Holzrahmen mit Efeu, Laub oder Schnee je nach Jahreszeit (`src/pixel/tafelbild.ts`). Neben dem Ziel ist höchstens eine Tafel offen, alles andere hängt als Fähnchen am Rand (`faehnchen.ts`). Ging eine Tafel von allein auf und eilt nicht, wird sie nach 20 Sekunden selbst zum Fähnchen, außer die Maus liegt darauf. Die Zahl an einem Reiter zählt nur, was seit dem letzten Blick auf die Seite dazugekommen ist. Es gibt höchstens zwei Meldungen zugleich. Die letzten 40 stehen als Chronik auf der Seite „Mehr“ zum Nachlesen; neue Meisterränge, heimkehrende Schiffe, neue Trophäen und wartende Gefährten stehen nur dort, ab der zweiten Insel auch Schatztruhen, Dörfer, geräumte Hürden und das Tauwetter. Dass ein Haus wächst, wird nur in der Lehrzeit gesagt (`ruhe.ts`). Erklärtexte auf den Seiten Kontor, Hafen und Grenze verschwinden, sobald man die Sache kennt. Kaufkarten sind flach: links das Bild, in der Mitte der Text, rechts der Preis als Knopf. Die Erfolge liegen als Regal aus Abzeichen, darüber die vier, die am nächsten sind. Knöpfe federn, Waren fliegen in die Leiste, geschaffte Ziele bekommen einen Haken (`regung.ts`). „Weniger Bewegung“ schaltet das ab.
- **Ruhe zwischen Ereignissen:** Fest, Besuch und Begebenheit kommen nie zugleich, dazwischen liegen mindestens zweieinhalb Minuten (`ungestoert`, `stoere`). Feste: frühestens alle neun Minuten (die ersten drei alle viereinhalb, das erste nach vier Minuten auf der Insel), Besucher: frühestens 15 Minuten nach dem letzten, Begebenheiten: alle 9 bis 15 Minuten. Dafür sind die Geschenke der Feste stärker.
- **Schwung und Volltreffer verdient man sich:** Volltreffer gibt es erst mit der Idee „Kräftige Schwünge“ (1,5 %, später 2,5 %, im vollen Schwung 6 %), Schwung erst mit „Helfende Hände“, und er füllt sich langsam.
- **Beute am Anfang:** Beute, Funde und Geschenke zählen in Sekunden Produktion. Auf der allerersten Insel beginnen sie bei 30 % und erreichen nach 25 Minuten den vollen Wert, damit kein Glücksfall den langsamen Anfang überspringt. Nach einer Niederlage gilt gleich der volle Wert.
- **Etappen:** Unter Zielen, auf die man lange spart, steht eine freiwillige Kleinigkeit („Nebenbei: …“). Sie bringt keinen Lohn und meldet sich nicht, zeigt aber, dass es vorangeht. Wer das Ziel vorher schafft, überspringt sie.
- **Ruhige Ansicht:** Taste F oder „Dorf in Ruhe ansehen“ auf der Seite „Mehr“ blendet alle Menüs aus. Der Sucher in der Mitte zeigt, was als Ansichtskarte ins Album kommt. Ein selbst gewähltes Bild bleibt beim Aufbruch erhalten. Ein Angriff holt die Menüs zurück.
- **Bäume auf dem iPad:** Hochkant füllen beide Bäume den Schirm. Mit dem Finger liest der erste Tipp auf einen Zweig, erst der zweite kauft.
- **Album:** Wer mit mindestens fünf Gebäuden aufbricht, behält ohne Meldung eine Ansichtskarte des Dorfs, je Ort eine, die neueste gilt. Sie stehen auf der Seite „Erfolge“ und auf der Reichskarte bei ihrer Insel und liegen im Browser neben dem Spielstand (rund 50 KB je Karte), nicht im Text zum Mitnehmen.
- **Naturbuch:** Zwanzig seltene Tiere kommen ohne Meldung auf das eigene Land, je nach Jahreszeit, Wetter, Nacht und Insel. Anklicken trägt sie ein, jede Art bringt für immer 1 %. Fehlende Arten verraten nur, wo man suchen muss. Zehn Arten leben nur auf einer Insel, die übrigen auf der ersten und jeder ruhigen Insel, im Blütental, Riesenwald, Nebelmoor, Herz der See und auf dem Festland, Rotfuchs und Schneehase auch am Nordkap. Im Blütental ist dabei immer Frühling, im Herz der See immer Sommer.
- **Fährten:** Ein Tier, das noch nicht im Naturbuch steht, hinterlässt eine kurze Spur auf dem Boden (`faehrten.ts`, `faehrtenbild.ts`). Verpasst man es, bleibt die Spur 25 Minuten liegen und wird blasser, höchstens zwei zugleich. Passen Zeit und Wetter wieder, kommt meist genau dieses Tier an dieselbe Stelle zurück und bleibt etwas länger. Antippen verrät, wann es kommt, aber nicht, welches es ist. Keine Meldung.
- **Gleitende Kamera:** Gemalt wird in ganzen Spielpixeln, das fertige Bild wird aber um den Rest verschoben (`welt.schwebe`). Fahrt und Schieben laufen dadurch in einzelnen Bildschirmpunkten.
- **Eigene Zeichen:** Ideen, Erbe, Werft, Kontor und Erfolge haben eigene Zeichen (`sinnzeichen.ts`). Waren stehen nur dort, wo wirklich Waren gemeint sind.
- **Leben in den Menüs:** Beim Seitenwechsel blättern sich die Karten nacheinander auf und die Balken füllen sich. Zahlen hüpfen, wenn eine Stufe dazukommt, ein Knopf leuchtet auf, sobald man ihn sich leisten kann, Geschafftes und Neues hebt sich hervor. Fenster, Startmenü und Warenliste öffnen sich mit einer kurzen Bewegung. Nichts dauert länger als eine halbe Sekunde, und jeder Knopf reagiert sofort.
- **Kleine Auftritte:** Ein abgeernteter Baum kippt um, später wächst er federnd nach. Gekauftes Land hellt sich von der Mitte her auf, Bäume wippen, neue Grenzpfähle fallen in den Boden. Ein angeklicktes Haus federt, ein abgerissenes sinkt in Staub zusammen. Tafeln und Menüseiten gleiten herein. Wer in den Optionen weniger Bewegung wählt, sieht nichts davon.
- **Schilder:** Die Karte bleibt frei von Preisen. Ein Holzschild erscheint nur am Stück unter Maus oder Finger und dort, wohin der Hilfspfeil weist. Der Fahnenknopf unten links oder die Taste L zeigt alle auf einmal. Bei Hürden steht auf dem Schild, was fehlt. Am Finger zeigt der erste Tipp den Preis, der zweite kauft (`landschild.ts`).
- **Bedienung am Finger:** Tippen, halten, wischen, mit zwei Fingern zoomen. „Bauen“ schlägt gleich den besten Platz im Bild vor, „Hier bauen“ bestätigt; ist dort keiner frei, gleitet die Karte zum besten. Ein Tipp woanders versetzt die Vorschau. Beim Landkauf zeigt der erste Tipp den Preis, der zweite kauft (`src/pixel/finger.ts`). Ein Tipp auf eine Karte zeigt die Beschreibung.
- **Bedienung mit Tasten:** Umschalt+Tab führt in die Knöpfe. Beim Bauen wählen die Pfeile den Platz, Eingabe baut. Escape schließt immer das Oberste, zuletzt kommt das Startmenü. Hinter einem Dialog ist nichts anzusteuern.
- **Safari:** Das Spiel muss ab iPadOS 16.0 starten, `tests/safari.test.ts` wacht darüber.
- **Schutzbauten:** Gekaufter Schutz steht auf jeder Insel sichtbar da und wächst mit seiner Stufe: Brunnen, Deiche, Mauern mit Türmen, Vogelscheuchen und Speicher, Feuerschalen, Himmelsarmbrust. Sie belegen keinen Bauplatz und versperren keinen Weg.
- **Umfang:** Bis zur Krone sind es rund vier Stunden aktives Spiel, mit Festland knapp fünf. Nie soll länger als fünf Minuten nichts zu entscheiden sein.
- Pause: ohne Spieler läuft alles bis zu zwei Stunden weiter, mit Nachtwache bis zu 22.

## Das Festland

Der letzte Durchlauf. Hier kommt jede Mechanik des Spiels noch einmal dran.

**Öffnen:** Das Festland zeigt sich, sobald alle zehn Inseln zum Reich gehören, auch das Herz der See. Aufbrechen heißt neu anfangen, wie bei jeder Insel.

**Karte:** Neun Provinzen zu je neun Stück Land. In der Mitte liegt die Heimat, in jeder anderen steht eine Festung. Jede Provinz hat Landschaft und Regel einer bekannten Insel.

| Lage | Provinz | Regel | Festung | Prüfung | Rüstung (dazu immer Stärke) |
|---|---|---|---|---|---|
| oben links | Graue Zinnen | Steinbrüche und alle Minen dreifach, gebaut wird auch auf Fels | Zinnenfeste | 5 Gebäudearten auf Meisterschaft 8 | Stein, Eisen, Schmuck |
| oben | Weißes Hochland | Holzfäller und Webereien dreifach | Frostfeste | Feuerschalen auf Stufe V | Tuch, Bretter, Eisen |
| oben rechts | Funkelnde Tiefen | Kristallhütten und Goldschmiede dreifach | Kristallfeste | 4-mal den Segen rufen | Kristall, Schmuck, Ziegel |
| links | Sonnige Steppe | Märkte und Glashütten dreifach | Sandfeste | 3 Begebenheiten entscheiden | Münzen, Glas, Nahrung |
| Mitte | Heimatwiesen | Höfe und Schäfereien doppelt | keine | keine | keine |
| rechts | Glutmark | Schmelzen und Stahlwerke dreifach, Lava statt Wasser | Aschenfeste | Löschbrunnen auf Stufe V | Stahl, Eisen, Glas |
| unten links | Türkisküste | Fischer fünffach | Muschelfeste | 3 Schiffsreisen abschließen | Nahrung, Bretter, Ziegel |
| unten | Tiefer Forst | Holzfäller, Köhlereien und Sägewerke dreifach | Wurzelfeste | 2 goldene Hirsche fangen | Holz, Bretter, Kohle |
| unten rechts | Dunstmoor | Lehmgruben und Ziegeleien dreifach | Schilffeste | 5 Aufträge erfüllen | Stein, Ziegel, Münzen |

Meisterschaft und Schutz bringt man mit. Segen, Begebenheiten, Schiffsreisen, Hirsche und Aufträge zählen nur, wenn sie auf dem Festland geschehen.

**Land:** Kaufen lässt es sich nur in der Heimat. Alles andere wird erobert.

**Belagerung:**

- Angreifen lässt sich nur, was mit einer Seite an eine eigene Provinz grenzt. Die Ecken kommen also erst nach einer Nachbarin dran. Es läuft immer nur eine Belagerung.
- Nötig sind die bestandene Prüfung und die Rüstung. Die erste Festung kostet je Ware einen Wert von 600 Milliarden, bei Stärke ein Zehntel davon. Jede weitere kostet fünfmal so viel wie die vorige, egal in welcher Reihenfolge.
- Die Mauer fällt nach 150 Sekunden von selbst. Jeder Rammstoß nimmt 0,4 % der Mauer, ein Klick auf die Festung zählt doppelt.
- Jeder Rang Meisterschaft der Kasernen macht die Belagerung 10 % schneller, der Segen verdoppelt das Tempo, solange er wirkt.
- **Ausfall:** Der erste kommt nach 30 Sekunden, jeder weitere 35 bis 55 Sekunden nach dem Beginn des vorigen. Er dauert höchstens 12 Sekunden, solange ruht die Belagerung. Jeder Klick wirft ihn um 7 % zurück. Gelingt das nicht, wächst die Mauer um 20 % nach.
- Die Wehrmauern gegen Räuber helfen mit: Je Stufe wehren sie in den 12 Sekunden 24 % des Ausfalls ab. Auf Stufe V schaffen sie es allein. Während der Abwesenheit wehren die Leute jeden Ausfall selbst ab.
- Eine Belagerung geht nie verloren, sie dauert nur länger.
- **Lohn je Festung:** alle neun Stücke der Provinz, Waren und Grenzsteine: 500 für die erste, 1000 für die zweite, bis 4000 für die achte.

**Alte Bekannte:** In jede eroberte Festung darf eine Gruppe einziehen, die man von unterwegs kennt, dieselben zehn wie in der Herberge (die es auf dem Festland nicht gibt). Jede hilft anders und fast immer nur bei Festungen direkt nebenan: Schmiede machen Stahl, Eisen und Glas der Rüstung billiger, Händler die ganze Rüstung, Leute aus der Grotte die Prüfung leichter, Zimmerleute die Belagerung schneller und so weiter. Darum zählt, wer wo wohnt und welche Festung als Nächstes dran ist. Jeder erfüllte Wunsch ihrer Insel macht die Hilfe um ein Drittel stärker (bei der Verwandtschaft je vier Besucher am Tor), in der Provinz, die ihrer Insel gleicht, noch einmal um die Hälfte. Anreise und Umzug dauern 60 Sekunden, danach bleiben sie wenigstens vier Minuten. Sitzt Rabea in der Provinz, hilft dort niemand. Vor dem Nebelkönig bringt jede Gruppe 2 % seiner Rüstung mit, wer wie zu Hause wohnt 4 %. Bedient wird alles auf der Feldzugkarte unter „Reich“, eine leere Halle schadet nicht. Regeln in `bekannte.ts`.

**Rabea von Krähenfels, die Gegenspielerin:** Sie ist die Feldherrin des Nebelkönigs und handelt auf dem Festland selbst, während man baut.

- Ihr erster Zug kommt nach zweieinhalb Minuten, danach alle drei bis fünf. Jeder ist 40 Sekunden vorher zu sehen. Während einer Belagerung, eines Kampfes oder eines Unheils beginnt sie keinen neuen.
- **Überfall:** Gelingt er, ist eine eroberte Provinz besetzt. Alles dort schafft nur die Hälfte, bis man ihre Leute vertreibt.
- **Schanzen:** Gelingt der Bau, läuft die Belagerung dieser Festung nur mit 60 % Tempo.
- **Korbinian, der Rabe:** Gelingt es ihm, sind 12 % der Vorräte weg.
- Jeder Klick wirft einen Zug um 5 % zurück, geübte Kasernen helfen je Rang 0,2 % je Sekunde. Eine Abwehr bringt Waren. Wer nicht da ist, wird verschont.
- Dreimal fordert sie zum Kampf, nach der dritten, sechsten und achten Festung, jedes Mal mit einem Angriff mehr: Raben, Brandpfeile, Sturmangriff. Nach der fünften kommt der **Donnervogel**, das Naturwesen des Festlands, mit Blitzen. Solange einer lauert, ruht der Feldzug.
- **Kriegslisten:** Beim ersten Kampf und beim Donnervogel schaut Rabea nur zu. In ihrem zweiten und dritten Kampf bringt sie je eine List mit, die auf deine stärkste Gewohnheit antwortet, im dritten immer eine neue. Vor dem Kampf steht da, was sie gesehen hat und was sie mitbringt, nach einer Niederlage auch das Gegenmittel. Bis du gewinnst, bleibt die List dieselbe. Regeln in `kriegslist.ts`.
  - Viel von Hand geschlagen: Sie hebt für sechs Sekunden einen Schild. Jeder Schlag darauf kostet die eigene Burg 4 %. Mittel: warten, bis er sinkt.
  - Viel den Bogenschützen überlassen: Schutzdächer halten die Pfeile ab. Mittel: zuerst zerschlagen.
  - Viel auf die Mauer verlassen: Sturmleitern zehren immer schneller an der Burg. Mittel: zuerst umstoßen.
- Auch ihre Züge richten sich nach dir: Sie überfällt die Provinz mit den meisten Gebäuden, schanzt am liebsten vor einer Festung, deren Prüfung bestanden ist, und versucht möglichst nicht zweimal hintereinander dasselbe. Nach ihrer ersten Niederlage sagt sie auch, warum. Häufiger kommt sie dadurch nicht.
- Gewollt sind ein bis zwei Niederlagen gegen sie je Durchgang.
- Nach dem dritten Sieg wechselt sie die Seite: Belagerungen und der Kampf gegen den Nebelkönig gehen anderthalbmal so schnell, ihre Schanzen verschwinden, und sie steht vor der Burg.
- Mit jedem Weltreich haben alle vier dreimal so viel Leben. Dann kommt sie auch wieder als Gegnerin.

**Der letzte Grenzstein:** Er hat neun Abschnitte und lässt sich nicht kaufen. Jede Festung bringt einen, der Sieg über den Nebelkönig den neunten. Jeder Abschnitt macht alles anderthalbmal so schnell.

**Der Nebelkönig:**

- Er stellt sich erst, wenn alle acht Festungen erobert und alle sechs Arten Schutz auf voller Stufe sind. Dazu kommt eine Rüstung aus Tuch, Ziegeln, Glas, Schmuck, Stahl, Kristall und Stärke, je Ware 200 Billiarden wert, bei Stärke ein Zehntel davon. Sie wird nur einmal bezahlt.
- Er schickt sechs Phasen in voller Stufe: Großbrand, Sturmflut, Räuberheer, Heuschrecken, Eissturm, Drache. Die erste kommt nach 8 Sekunden, jede weitere nach 6.
- Anders als beim gewöhnlichen Unheil reicht voller Schutz hier nicht: Jede Phase dauert höchstens 45 Sekunden, ohne Hilfe bräuchte der Sieg 80. Jeder Klick nimmt 2 %, geübte Kasernen und der Segen helfen wie bei der Belagerung. Ab Meisterschaft 8 der Kasernen gelingt es auch ohne Klicken.
- Misslingt eine Phase, gibt es Schäden wie bei jedem Unheil und der König zieht sich zurück. Nach 45 Sekunden darf man ihn wieder fordern, von der ersten Phase an. Wird das Spiel mitten im Kampf geschlossen, beginnt er ebenfalls von vorn.
- Damit niemand ohne Grenzsteine festsitzt: Solange auf dem Festland Schutz fehlt, bringt jedes bezwungene Unheil 100 Grenzsteine je Stufe, ein überstandenes ein Viertel davon.

**Lohn:** Das Weltreich macht alle Arbeit für immer dreimal so schnell, dazu gibt es 100.000 Grenzsteine. Beim ersten Sieg gehört das Festland zum Reich, wie eine Insel. Seine drei Wünsche (60 Gebäude, 12 Aufträge, alle 81 Stücke Land) geben je einen Stern.

**Wiederholung:** Das Festland lässt sich beliebig oft neu erobern, nach dem Sieg auch direkt von dort aus. Mit jedem Weltreich kosten alle Rüstungen 50-mal so viel, und deine Truppen haben es schwerer: Die Wucht wird durch 1 + 0,5 × Zahl der Weltreiche geteilt. Grenzsteine und Weltreich gibt es jedes Mal wieder, das Dreifache kommt jeweils obendrauf.

**Reisebuch:** Nach dem Sieg über den Nebelkönig zeigt das Schlussfenster den Abend am letzten Grenzstein mit allen, die man wirklich getroffen hat. „Zurückblicken“ öffnet das Reisebuch mit drei Seiten: Der Weg (jede Insel mit Zeit, Gebäuden und Postkarte), Die Leute (jeder erinnert sich an etwas mit echten Zahlen) und Was noch wartet (Kartentisch, Prüfungen, offene Wünsche, Naturbuch, Erfolge, das Festland noch einmal; ein Klick führt hin). Später liegt es in der Zieltafel auf dem Festland und oben unter Erfolge, vorher ist davon nichts zu sehen. Jeder Neuanfang schreibt Ort, Zeit und Gebäude still mit. Alte Stände kennen nur die Orte, nicht die Zeiten. An Regeln und Zahlen ändert das Buch nichts.

**Was hier zusammenkommt:**

- **Platz:** Jede Provinz macht andere Gebäude stark, darum entscheidet der Ort noch mehr als auf den Inseln.
- **Warenketten:** Jede Rüstung verlangt andere Waren, also müssen alle Ketten laufen.
- **Land:** Gekauft wird nur in der Heimat, der große Rest kommt durch Eroberung.
- **Meisterschaft:** Sie öffnet die Zinnenfeste, und geübte Kasernen beschleunigen jede Belagerung.
- **Schutz:** Er öffnet Frostfeste und Aschenfeste, wehrt Ausfälle ab und ist Bedingung für den König.
- **Segen:** Er öffnet die Kristallfeste und verdoppelt die Wucht im Kampf.
- **Begebenheiten:** Sie öffnen die Sandfeste.
- **Hafen:** Schiffsreisen öffnen die Muschelfeste.
- **Goldener Hirsch:** Er öffnet die Wurzelfeste.
- **Kontor:** Aufträge öffnen die Schilffeste.
- **Unheil:** Alle sechs Arten kehren als Phasen des Nebelkönigs zurück.
- **Wahrzeichen:** Der letzte Grenzstein wächst durch Siege statt durch Waren.

## Prüfungen
Ab drei Inseln im Reich gibt es im Reiter Reich und beim Neuanfang acht Prüfungen: kurze Partien mit einer eigenen Regel und je drei Rängen. Jeder Rang bringt eine Gabe, die es sonst nirgends gibt.

| Prüfung | Regel | Ziel je Rang | Gabe je Rang |
|---|---|---|---|
| Ohne Hände | kein Sammeln von Hand | 10, 13, 15 Dinge erforschen | Lehrlinge sammeln alle 6, 4, 2 s |
| Ewiger Frost | immer Winter | 40.000, 200.000, 800.000 Nahrung | Frühling beginnt mit 60, 120, 180 s doppeltem Tempo |
| Kleines Land | höchstens 9 Stücke Land | Platz für 350, 430, 480 Leute | 1, 2, 3 Stücke Land mehr am Start |
| Drei Dächer | nur drei Gebäudearten | 20.000, 60.000, 180.000 Bretter | drei Häuser am Start auf Stufe 3, 6, 10 |
| Lange Nacht | voll arbeitet man nur im Licht | 10, 13, 15 Stücke Land | Trägerhäuser reichen 8, 9,5, 11 Felder |
| Leere Kassen | keine Märkte, keine Münzen | Wohnhaus auf Stufe 29, 32, 33 | 1, 2, 3 Aufträge mehr |
| Wilde Jagd | Unheil achtmal so oft | 3, 5, 7 Siege | nach jedem Sieg 30, 60, 90 s doppeltes Tempo |
| Fünfzehn Stufen | Gebäude nur bis Stufe 15 | 44, 60, 75 Gebäude | neue Gebäude 2, 4, 6 Stufen höher |

- Die Reise wird beim Antreten ganz weggelegt (`pruef.heim`) und beim Heimkehren wieder hervorgeholt. Daheim wird solange weitergearbeitet wie bei geschlossenem Spiel, kein Vorrat wird kleiner. Abbrechen kostet nichts.
- Alle beginnen gleich stark, auf einer festen Insel je Prüfung. Kampf, Gäste, Aufträge, Erfolge und Neuanfang ruhen.
- Ein bestandener Rang gilt sofort. Wer mag, spielt in derselben Partie für den nächsten weiter.
- Dauer: Rang I etwa 5 bis 10 Minuten, II 8 bis 16, III 14 bis 25, je Volk höchstens etwa doppelt so lang wie beim schnellsten. Messen: `node tests/pixel-pruefungen.ts tafel 2 45` (alle Prüfungen und Völker; Saaten, Minuten) oder `alle 0 40` (Prüfung, Volk, Minuten).
- Wie stark alle Gaben die Reise kürzen: `GABEN=3 node tests/pixel-reich.ts` (ab drei Inseln) oder `GABEN=1` (von Anfang an).

## Kartentisch
Nach dem Weltreich steht im Reiter Reich ein Kartentisch, vorher ist davon nichts zu sehen. Man legt sich die nächste Insel selbst zurecht: je ein Kärtchen für Landschaft, Laune, Bewohner und Lohn, 34 gibt es, mit sieben fängt man an. Jedes hat einen Vorteil und einen Nachteil, und alle vier gelten zugleich. Die Landschaften sind die besonderen Inseln, die Launen und die Nachtwache sind Regeln der Prüfungen und Aufgaben, die Bewohner bringen Gebäude ihrer Insel mit und stellen den Wunsch, der die Fahrt beendet. So trifft zum Beispiel ewiger Winter auf Lava und eine Schneiderzunft.

Mutigere Kärtchen bringen mehr: ab Mut 4 und ab Mut 6 je ein neues Kärtchen zusätzlich, dazu Perlen, Siegel oder Rückenwind für daheim nach Wahl. Auf der Reisekarte liegen zwölf Orte unter Wolken. Zu jedem gehört ein Rätsel, das zwei Kärtchen umschreibt, etwa „Unten glüht es, oben schneit es“. Wer sie zusammen spielt, bringt ein Andenken mit, und jedes Andenken lässt daheim alles 3 % schneller arbeiten.

Anders als Prüfungen gibt es keine Ränge und keine festgelegte Regel, und anders als bei besonderen Inseln verlässt man seine Insel nicht: Sie wartet, Umkehren kostet nichts. Kein Fenster unterbricht das Spiel, der Erfolg steht in der Tafel links oben. Nur Aschenkegel und Maurer schließen sich aus, der Tisch sagt dann, warum. Nimmt ein Kärtchen genau das weg, was der Wunsch braucht, fällt der Wunsch kleiner aus (`klein` in `WUENSCHE`). Der Testspieler braucht für eine Fahrt meist 5 bis 25 Minuten und für die ganze Reisekarte 14 bis 15 Fahrten, etwa dreieinhalb Stunden (`node tests/pixel-kartentisch.ts reise 1`). Regeln: `kartentisch.ts`, Bilder: `kartentischbild.ts`, Tafeln: `kartentischtafel.ts`.

## Sprachen, Optionen und Komfort

- Das Spiel gibt es auf Deutsch, Englisch, Spanisch und Französisch. Beim ersten Start gilt die Sprache des Browsers, sonst Englisch. Umschalten geht im Startmenü und in den Optionen, auch mitten im Spiel. Der Name Grenzstein bleibt überall gleich.
- Optionen (Startmenü, Reiter „Mehr“ oder Taste O) gelten für alle Spielstände: Lautstärke gesamt, Musik, Geräusche, Natur und Arbeit, Ruhe im Hintergrund; Vollbild, Schriftgröße, weniger Bewegung, Wetter, Tag und Nacht, Zahlen über den Häusern; ausgeschriebene Zahlen, Nachfrage beim Abreißen, Marthes Tipps; Feste und Besuch normal oder selten (doppelte Pausen für Feste, Besuch, Hirsche, Begebenheiten und Unheil).
- Läuft ein Spielstand in zwei Fenstern, übernimmt das jüngere. Das ältere sichert vorher und hält an.
- Beim Aufwerten wählt man 1, 10 oder alle Stufen. Die Stufen gehen an die niedrigsten Häuser der Art, die Karte zeigt vorher, was es bringt. „Was gerade bremst“ nennt fehlende Waren und führt zum passenden Haus.

## Gestaltung

Felder zu 16 Pixeln, ganzzahlige Vergrößerung, dunkler Rand um jede Figur, Licht von links oben, vier Jahreszeiten. Jedes Bild entsteht im Programm selbst. Die Menüs sind bewohnt: Über jeder Tafel arbeitet und spricht jemand auf einer kleinen Bühne, die Spielstand, Wetter und Tageszeit zeigt. Leisten sind aus Holz, Tafeln aus Papier. Die Waren stehen oben in Gruppen (Baustoffe, Essen, Stoffe, Metall, Schätze, Heer, Erbe). Genaue Menge und Rate klappen auf, wenn die Maus darüberfährt, ein Klick hält sie offen. Sinkt eine Ware, steht das rot an ihrer Gruppe. Bis zu vier Waren stehen am Anfang noch einzeln da. Landpreise erscheinen erst unter der Maus, damit die Karte ruhig bleibt. Schrift: Jersey 15 (SIL Open Font License 1.1, liegt in `src/pixel/schrift`).

Keine Namen, Figuren, Grafiken, Musik oder Karten aus anderen Spielen.
