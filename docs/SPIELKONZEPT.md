# Spielkonzept Grenzstein

Diese Datei nennt die gültigen Regeln. Bei Widersprüchen gilt der Wunsch des Auftraggebers. Alle Zahlen stehen im Code unter `src/pixel`, die meisten in `daten.ts` und `regeln.ts`; wer dort etwas ändert, ändert es auch hier. Was fertig, offen und gemessen ist, steht in `ARBEITSSTAND.md`.

Inhalt: Kern · Geschmack · Wirtschaft · Land und Bauplätze · Burg und Grenzmal · Zeit und Wetter · Neuanfang und was bleibt · Die erste Insel · Naturwesen und Kampf · Unheil und Schutz · Inselreich · Hafen und Kontor · Leute und Ereignisse · Das Festland · Prüfungen · Kartentisch · Bild und Dorfleben · Menüs und Meldungen · Bedienung · Klang · Sprachen und Optionen · Spielstände

## Kern

Ein **Incremental-Spiel von oben mit Pixelgrafik** für PC und iPad. Aus ein paar angeklickten Bäumen wird Schritt für Schritt ein ganzes Land. Sammeln, bauen, aufwerten, forschen, Land kaufen, neu anfangen und dabei dauerhaft stärker werden, aber auf einer echten Karte. Das Spiel arbeitet auch weiter, während es zu ist.

- **Der Platz zählt.** Ein Holzfäller zwischen vielen Bäumen schafft viel mehr als einer auf der Wiese. Trägerhäuser machen alles im Umkreis schneller. Beim Setzen steht der Wert in Prozent dabei.
- **Das Land wächst mit.** Neues Land öffnet Wald, Berg und Ufer, manche Stücke bergen Truhen, Dörfer oder Räuberlager.
- **Die Jahreszeiten ändern die Arbeit.**

## Geschmack

- Ruhig und langsam, der Anfang sehr langsam. Auf der ersten Insel verliert man gewollt ein paarmal.
- Die ganze Reise dauert mindestens vier Stunden: bis zur Krone der See gut vier, mit Festland rund fünf. Nie soll länger als fünf Minuten nichts zu entscheiden sein.
- Keine Fenster oder Meldungen, die stören oder nörgeln. Wer nicht da ist oder nicht antwortet, verliert nichts.
- Menüs klein und handlich, die Karte lebendig, aber nicht zugebaut. Trockener, freundlicher Humor.
- Keine Namen, Figuren, Grafiken, Musik oder Karten aus anderen Spielen.

## Wirtschaft

- **Waren und Gebäude:** 10 Waren und 14 Gebäude kennt man von Anfang an, das Inselreich bringt 9 Waren und 12 Gebäude dazu. Außerdem gibt es die Herberge und je Volk ein eigenes Gebäude.
- **Ketten:** Holz → Bretter, Korn → Nahrung, Kohle und Erz → Eisen, Bretter und Nahrung → Münzen, Eisen und Nahrung → Stärke.
- **Leistung** = Stufe × Platz × Träger × Forschung × alles, was dauerhaft hilft. Auf den Stufen 10, 20, 30, 40, 50, 75, 100, 150 und 200 verdoppelt sie sich.
- **Preise:** Jedes weitere Gebäude einer Art kostet 1,9-mal so viel, jede Stufe 1,27-mal so viel.
- **Nahrung:** Satte Leute arbeiten anderthalbmal so schnell. Hunger nimmt nur diesen Vorteil, er bestraft nicht.
- **Steinkreis:** 30 Sekunden dreifache Arbeit, dreieinhalb Minuten nach dem Ruf wieder bereit.
- **Goldener Hirsch:** Alle fünf bis neun Minuten 22 Sekunden lang da, Anklicken bringt viel. Auf dem Festland kommt er doppelt so oft.
- **Von Hand sammeln:** Nach acht Griffen ist ein Baum oder Felsen leer und wächst nach 25 Sekunden nach. Volltreffer bringen das Achtfache und kommen erst mit der Idee „Kräftige Schwünge“ (1,5 %, mit „Helfende Hände“ 2,5 %, im vollen Schwung 6 %). Schwung gibt es erst mit „Helfende Hände“, er füllt sich langsam.
- **Beute am Anfang:** Beute, Funde und Geschenke zählen in Sekunden Produktion. Im allerersten Lauf beginnen sie bei 30 % und erreichen nach 25 Minuten den vollen Wert, damit kein Glücksfall den langsamen Anfang überspringt. Nach einer Niederlage gilt gleich der volle Wert.
- **Meisterschaft:** Jeder Bau und jede Stufe zählt für die Gebäudeart, über alle Inseln und für immer. Rang r braucht 20 × r × r Stufen, höchstens Rang 20. Je Rang schafft die Art 10 % mehr (Wohnhäuser 2 % mehr Leute), alle vier Ränge beginnen neue Gebäude eine Stufe höher.
- **Abwesenheit:** Ohne Spieler läuft alles bis zu zwei Stunden weiter, mit voller Nachtwache 22, mit der Wüstensanduhr noch vier mehr. Schiffe fahren auch danach weiter. Waren mehr als fünf Minuten nachzuholen, zeigt ein Bericht: Dauer, die sechs wertvollsten Waren, heimgekehrte Schiffe, was gefehlt hat und das nächste Ziel. Er schenkt nichts.

### Wissensbaum

Er zeigt die Ideen des Laufs (Taste B, `baumort.ts`, `baumplan.ts`). Auf reicheren Inseln kosten sie mehr (`TEUER` in `ideen.ts`), damit der Baum über die ganze Insel wächst.

- An vier Weggabelungen geht nur eine Seite, bis „Beide Wege“ im Erinnerungsbaum gekauft ist:
  - **Bautrupp** (neue Gebäude ein Viertel billiger) oder **Werkbänke** (Aufwerten ein Achtel billiger).
  - **Große Familien** (ein Viertel mehr Leute, ein Zehntel Tempo) oder **Feldmesser** (Land ein Drittel billiger, drei Siedler je Stück).
  - **Meisterbriefe** (Sägewerke, Backhäuser, Schmelzen doppelt) oder **Fette Böden** (Höfe, Fischer, Schäfereien, Webereien doppelt, Satte noch ein Zehntel schneller).
  - **Lange Speere** (bewachtes Land ohne Stärke, Schläge ein Viertel stärker) oder **Tiefe Gräben** (alles 15 % schneller, Unheil schadet nur ein Viertel so viel, Burg ein Viertel zäher).
- Einige Ideen ändern eine Regel statt einer Zahl (`ideen.ts`): Helle Fenster wirken nur nachts (×2,5), Ziegeldächer zählen Wohnhäuser (je 3 %, höchstens zwanzig), Ochsenkarren vergrößern den Kreis der Trägerhäuser auf das Anderthalbfache, der Jahrmarkt macht aus jedem Auftrag eine Minute Festtag (×1,5), Winterkorn hebt die Winterruhe auf und verdoppelt Höfe und Fischer dort, wo nie Winter ist.

## Land und Bauplätze

- Die Insel hat 81 Stücke Land zu 10 mal 10 Feldern, man beginnt in der Mitte mit einem.
- **Preis:** Jedes Stück kostet gut doppelt so viel wie das vorige. Das erste gibt es zum halben Preis, das zweite für drei Viertel. Münzen kostet Land erst ab dem fünften Kauf und nur, wenn es einen Markt gibt. Räuberlager kosten zusätzlich Stärke.
- **Funde:** Truhen bringen Waren, ein Dorf schließt sich an und macht alles 10 % schneller, ein Räuberlager bringt reiche Beute.
- **Hürden:** Rund die Hälfte des fremden Landes ist versperrt: Dornendickicht, Steinschlag, Bärenhöhle, Morast oder Tiefe Schlucht. Waren helfen dort nicht. Erst wenn Holzfäller, Steinbrüche, Backhäuser oder Sägewerke zusammen genug Stufen haben (bei der Schlucht: die Burg groß genug ist), kann man das Stück kaufen. Eines der vier ersten Stücke ist immer versperrt, nie zwei. Festland und Prüfungen haben keine Hürden (`huerden.ts`).
- **Luft zwischen den Häusern:** Zwischen zwei Gebäuden bleibt ein Feld frei, schräg dürfen sie sich berühren. Frei bleiben auch der Burghof und ein schmaler Streifen vor dem Grenzmal. Ein Dorf wächst in die Breite, nicht in die Dichte. Ältere Spielstände behalten ihre Häuser.
- **Alte Ruinen:** Neben dem Startland jeder Insel steht ein verfallenes Bauwerk, zwölf verschiedene. Gehört das Land dir und steht ein Markt, richtest du es in drei Schritten mit Waren her. Ein Schritt kostet 7, 12 und 18 Minuten Ertrag, der Preis steht ab Beginn des Schritts fest. Danach wählst du je Lauf einmal zwischen zwei Wirkungen, die eine Regel ändern, etwa „Gebäude dürfen Wand an Wand stehen“ oder „Alle Betriebe brauchen nur noch die Hälfte an Zutaten und schaffen ein Viertel mehr“. Was hergerichtet ist, bleibt im nächsten Lauf auf derselben Insel stehen. Ein fertiges Bauwerk macht für immer alles 1 % schneller. Es meldet sich nie von selbst (`ruine.ts`). Sie steht immer trocken: Stellt ein beschädigter Spielstand sie ins Wasser oder auf die Burg, sucht sie sich einen neuen Platz und behält ihre Schritte.

## Burg und Grenzmal

- **Burgausbau:** Sechs Stufen vom Wehrhof bis zur Königsburg, bezahlt mit Waren unter „Bauen“. Jeder Ausbau macht alles 5 % schneller und die Burg im Kampf 5 % zäher. Auf einer neuen Insel beginnt man wieder mit dem Wehrhof.
- **Burg als Maß:** Häuser wachsen nur bis Stufe 10, 20, 30, 40 und 50, mit der Königsburg ohne Grenze. Die Burg wächst erst, wenn das Dorf 5, 14, 26, 40 und 55 Gebäude hat. So lohnen sich Breite und Höhe im Wechsel.
- **Grenzmal:** Fünf Abschnitte, jeder macht alles anderthalbmal so schnell. Die ersten vier verlangen je eine größere Burg, der letzte wieder die Große Burg. Es zu vollenden ist das große Ziel über mehrere Läufe. Auf fremden Inseln steht dafür das Wahrzeichen, mit denselben Burgstufen.
- **Leuchtfeuer:** Es brennt auf dem fertigen Grenzmal oder Wahrzeichen. Seine Stufen enden nie: je Stufe 25 % schnellere Arbeit und 10 % mehr Grenzsteine, nur auf dieser Insel.

## Zeit und Wetter

- Frühling, Sommer und Herbst dauern je fünf Minuten, der Winter drei. Ein Tag mit Nacht dauert fünf Minuten.
- **Winter:** Höfe schaffen nur ein Viertel, Fischer die Hälfte, Holzfäller und Schmelzen ein Viertel mehr. Der allererste Winter bremst und hilft noch nicht.
- **Regen** kommt in Schauern von gut einer Minute, nie im Winter, und hilft den Höfen (+50 %).
- **Nacht** ist fast nur fürs Bild. Einfluss auf die Arbeit haben allein die Idee „Helle Fenster“ und die Trophäe „Singendes Muschelhorn“. Man kann sie in den Optionen abschalten.

## Neuanfang und was bleibt

Ein Neuanfang bringt Grenzsteine nach erarbeitetem Ruhm, mit fertigem Grenzmal doppelt so viele. Danach öffnet sich der **Erinnerungsbaum** mit 20 dauerhaften Gaben. Er ist nur zwischen zwei Läufen zugänglich, dann heißt es „Aufbrechen“. Das Fenster davor trennt Inseln für das Reich von denen außerhalb und wählt die erste neue Insel vor. Steht das Wahrzeichen der jetzigen Insel noch nicht, sagt es, dass sie so nicht ins Reich kommt und von vorn beginnt. Beispiele: Gute Pläne senkt Baupreise je Stufe um 10 %, Ruhige Hand das Aufwerten um 8 %, der Umzug lässt die besten drei Häuser mit halber Stufe mitkommen, Kein Weg umsonst bringt mehr Trost und mindert die Plünderung nach einer Niederlage.

### Vier Völker

Beim Neuanfang wählt man eines. Jedes hat seine Stärken und ein eigenes Gebäude, das höchstens dreimal steht. Steht es, gibt es einen Knopf (Taste G) für die Gabe, danach vier Minuten Pause (`volksgabe.ts`). Ziele, Wünsche und Aufträge verlangen nie ein Volksgebäude.

| Volk | Stärke | Gebäude | Gabe |
|---|---|---|---|
| Rotbuchen | Holzfäller und Sägewerke doppelt | Jagdhütte: Nahrung und Wolle ohne Zutaten | Ruf des Waldes: alle Bäume auf eigenem Land geben sofort Holz |
| Blauwasser | Fischer vierfach, Märkte doppelt | Leuchtturm: Fischer und Märkte 1 % schneller je Stufe, Schiffe bis zu 25 % früher zurück | Großer Fang: sofort Nahrung und Münzen, mit Hafen eine Perle |
| Goldähren | Höfe und Backhäuser dreifach | Windmühle: viel Brot aus Korn | Erntefest: 60 Sekunden doppelte Arbeit für Höfe, Backhäuser und Windmühlen |
| Heidekraut | Minen, Schmelzen und Kasernen doppelt | Runenschmiede: Stärke aus Eisen und Kohle, Minen 1 % schneller je Stufe | Tiefenschlag: sofort Kohle, Erz und Gold für eine Minute Arbeit |

### Was für immer schneller macht

| Woher | Tempo für alles |
|---|---|
| Jeder der 82 Erfolge | 3 % |
| Jede Stufe Wehr | 5 % |
| Jeder bezwungene Gegner (18) | 3 % |
| Jeder erste Sieg über eine Stufe Unheil (28) | 8 % |
| Jeder Eintrag im Gästebuch (12) | 2 % |
| Jede Art im Naturbuch (20) | 1 % |
| Jede hergerichtete Ruine (12) | 1 % |
| Jede Insel im Reich, auch das Festland | 25 % |
| Jeder erfüllte Inselwunsch (Stern) | 4 % |
| Jedes Fundstück (12) | 10 %, alle zusammen noch einmal doppelt |
| Jedes Andenken vom Kartentisch (12) | 3 % |
| Krone der See und jedes Weltreich | je dreimal so schnell |

### Besondere Inseln

Sechs Inseln mit eigener Regel: ewiger Winter, höchstens neun Stücke Land, Hunger, halb so viele Leute, teure Gebäude, Handarbeit. Man wählt sie beim Neuanfang, sobald der Alte Hain bezwungen ist. Geschafft mit zwei Abschnitten des Grenzmals, der Lohn gilt für immer.

### Album

Wer mit mindestens fünf Gebäuden aufbricht, behält ohne Meldung eine Ansichtskarte des Dorfs, je Ort eine, die neueste gilt. Ein selbst gewähltes Bild (Ruhige Ansicht) bleibt beim Aufbruch erhalten. Die Karten stehen auf der Seite „Erfolge“ und auf der Reichskarte und liegen im Browser neben dem Spielstand, nicht im Text zum Mitnehmen. Orte ohne Karte stehen darunter als leere Seiten.

## Die erste Insel

- **Lehrzeit:** Die erste Insel ist das Tutorial und mit Absicht langsam. Die Leute beginnen mit 22 % Tempo, alles kostet dreimal so viel. Jedes der ersten 21 Ziele macht sie schneller, die Preise sinken vom sechsten bis zum vierzehnten Ziel auf das normale Maß. Das gilt nur im ersten Lauf, darum fühlt sich der erste Neuanfang wie ein Sprung an.
- **Marthe** erklärt in sechs Kapiteln zu jedem Ziel das Warum und das Wie und meldet sich später nur, wenn etwas zum ersten Mal vorkommt. Mit dem Grundstein des Grenzmals gibt es den Gesellenbrief. Wer sich auskennt, spielt ohne Einführung; das Tempo bleibt gleich.
- **Ziele:** 34 Stück, drei stehen gleichzeitig offen, jede Reihenfolge zählt.
- **Etappen:** Unter Zielen, auf die man lange spart, steht eine freiwillige Kleinigkeit („Nebenbei: …“). Sie bringt keinen Lohn und meldet sich nicht. Wer das Ziel vorher schafft, überspringt sie.
- **Hilfe drängt sich nicht auf:** Pfeil und leuchtender Knopf kommen beim allerersten Klick, auf „Zeig es mir“ oder bei den ersten fünf Zielen nach zwanzig Sekunden Stillstand. Fehlt eine Ware, zeigt die Hilfe das Haus, das sie herstellt. Reicht eine Minute Warten, zeigt sie nichts. Lauert ein Naturwesen im Weg, leuchtet erst die Burg, dann „Stell dich!“. Beim Bauen ist der beste Platz umrandet. Reiter erscheinen erst, wenn sie nützen (`hilfe.ts`, `reiter.ts`).
- **Vier Naturwesen** versperren nacheinander neues Land und das Grenzmal: Dornenmaul (ab Ziel 10), Frostwölfe (ab Ziel 16), Steinriese (ab Ziel 21) und der Alte Hain (nach dem ersten Abschnitt des Grenzmals). Geplant sind vier bis fünf Niederlagen. Ist der Alte Hain bezwungen, kommen die vier nie wieder, Inselreich und besondere Inseln stehen offen.
- **Niederlage:** Fällt die Burg, geht es auf derselben Insel von vorn los, mit Grenzsteinen, die umso mehr werden, je weiter man kam.
- **Spuren früherer Anläufe:** Das Wesen, das gewonnen hat, hat eine Seite rund um die Burg verändert: Das Dornenmaul hinterlässt Beerenbüsche, Frostwölfe treten Wald nieder (Wiese für Höfe), der Steinriese lässt Felsen liegen (Steinbruch), der Alte Hain rückt mit Bäumen vor (Holzfäller). Jede Niederlage nimmt eine andere Himmelsrichtung, höchstens vier. Vom letzten Dorf bleiben Grundmauern, im Burghof steht eine Strohpuppe, die auf Antippen einen Rat gibt. Am Erinnerungsbaum nennt Marthe den Zweig der Wehr, der gegen dieses Wesen je Grenzstein am meisten bringt. Nichts davon meldet sich oder gibt Waren (`spuren.ts`).
- **Dorfwünsche:** Die Leute wünschen sich nacheinander zwölf Zierden wie Bank und Brunnen und bezahlen dafür mit Holz und Stein. Die Zierden ziehen mit um. Auf fremden Inseln und in Prüfungen kommt kein Wunsch (`zierde.ts`).

## Naturwesen und Kampf

- **Kein Überfall:** Ein Wesen lauert nur. Der Kampf beginnt mit „Stell dich!“, und die Tafel nennt vorher ehrlich die Aussichten. Stehen sie auf der ersten Insel schlecht, sagt sie auch, was hilft und dass eine Niederlage Grenzsteine bringt. Unter Zielen, denen das Wesen im Weg steht, steht „Besiege zuerst: …“. Wer das Spiel schließt, verliert nichts.
- **Kampf:** Draufklicken oder die Maus halten, Leute und Bogenschützen helfen. Das Wesen läuft zum Tor und zerstört die Burg. Der Steinriese und alle späteren haben harte Haut, beim Hain wachsen die Wunden zu.
- **Wehr:** Klingen, Bogenschützen und Mauern, gekauft mit Grenzsteinen am Erinnerungsbaum. Sie bleibt für immer.
- **Angriffe:** Jeder Gegner greift anders an. Seine Ziele erscheinen mit einem Ring auf der Karte; wer sie anklickt, bevor die Zeit um ist, bleibt verschont. Der erste Angriff kommt nach sechs Sekunden. Klicks auf Ziele fehlen beim Zuschlagen, darum muss man abwägen.
  - Erste Insel: Ranken würgen die Burg (Dornenmaul), ein Wolf springt sie an (Frostwölfe), ein Felswurf will mit drei Schlägen zerlegt werden (Steinriese), Setzlinge heilen (Der Alte Hain).
- **Fremde Inseln:** Auf jeder der zehn lebt ein Wesen. Es kommt nach dem zweiten Abschnitt des Wahrzeichens, im Herz der See nach dem dritten, und versperrt Land und Wahrzeichen. Jedes kommt nur einmal im ganzen Spiel. Verliert man, bleibt die Insel. Ein Viertel der Vorräte ist weg, es gibt Grenzsteine als Trost, und nach 30 Sekunden lauert das Wesen wieder.

| Insel | Naturwesen | Angriff | passt zu Wehr |
|---|---|---|---|
| Blütental | Hummelkönigin | drei Drohnen fangen je 30 % der Schläge ab | 6 |
| Riesenwald | Rindenkeiler | Ansturm, sechs Schläge halten ihn auf | 7 |
| Nebelmoor | Moorkrake | Fangarme legen die Bogenschützen lahm | 8 |
| Goldene Dünen | Dünenwurm | taucht ab, bis alle Sandhügel zerklopft sind | 9 |
| Nordkap | Gletscherbär | vier Eiszapfen fallen auf die Burg | 10 |
| Korallenring | Korallenkrabbe | eine Welle, fünf Schläge brechen sie | 11 |
| Steinmeer | Geröllschlange | Steinhagel, je Brocken zwei Schläge | 12 |
| Feuerberg | Glutmolch | Glut, die immer heißer brennt | 13 |
| Kristallgrotte | Kristallspinne | Netze lähmen Hände und Bogenschützen | 14 |
| Herz der See | Uralter der Tiefe | Strudel, Wellen und Fangarme im Wechsel | 15 |

- **Wesenbuch:** Jeder bezwungene Gegner steht unter „Erfolge“.
- **Schatzkammer:** Jeder der 18 Gegner lässt beim ersten Sieg eine Trophäe da. Mit der ersten erscheint der Reiter „Schatz“. Es wirkt nur, was auf einem Sockel steht: Drei Sockel sind von Anfang an offen, der vierte kommt mit 8, der fünfte mit 14 Trophäen. Tauschen ist frei, nur nicht mitten im Kampf. Jede Trophäe wirkt anders, welche die beste ist, hängt von der Insel ab. Sechs Paare geben zusammen einen Zusatzbonus; bis man sie findet, steht dort „???“ mit einem Tipp. Die ganze Liste steht in `trophaeen.ts`.
  - Leitplanke: Auf der ersten Insel stärkt keine Trophäe den Kampf. Die ganze Reise darf durch die Schatzkammer höchstens 6 % kürzer werden (Vergleich mit `OHNE_SCHATZ=1`).

## Unheil und Schutz

- Großbrand, Sturmflut, Räuberheer, Heuschreckenplage und Eissturm haben je fünf Stufen, der Drache drei. Der Drache kommt erst, wenn alles andere einmal bezwungen ist.
- **Wann:** Erst ab zwölf Gebäuden und einem Markt, im allerersten Lauf frühestens nach 20 Minuten, in jedem späteren nach sieben. Dazwischen liegen im ersten Lauf 17 bis 26 Minuten, danach 11 bis 18. Jedes kündigt sich 40 Sekunden vorher an und tobt höchstens 45 Sekunden. Wer nicht da ist, wird verschont.
- **Schutz** kauft man im Reiter „Schutz“ mit Grenzsteinen, er bleibt für immer. Ist er mindestens so hoch wie die Stufe des Unheils, ist der Sieg sicher und Anpacken macht ihn schneller. Am Anfang fehlen dafür die Grenzsteine.
- **Reicht der Schutz nicht,** ist das Unheil nicht zu bezwingen, und solange es tobt, geht alles halb so schnell. Anpacken und halber Schutz mildern den Schaden: Häuser stehen 2,5 Minuten still und heilen dann von allein, auch solange ein Naturwesen lauert, höchstens ein Viertel einiger Vorräte geht verloren. Reparieren geht sofort gegen Holz und Stein. Kein Haus geht je verloren.
- **Eigene Gegenmittel** (`gegenmittel.ts`): Bei jedem Unheil stellt sich eine andere kleine Frage, schnelles Tippen bringt nichts. Es gibt fünf Runden zu neun Sekunden, je Runde genügt ein richtiger Griff auf der Karte. Nach einem falschen hat das Volk drei Sekunden alle Hände voll. Fünf gute Runden mildern so viel, wie überhaupt zu mildern ist, oder sie beschleunigen den Sieg. Zwei Runden lassen sich schon in der Warnzeit erledigen. Gerettete Häuser trifft es zuletzt.
  - Großbrand fragt nach dem Ort: Funken zeigen, welches Haus als Nächstes brennt, das macht man nass. Was schon brennt, ist nicht zu retten.
  - Sturmflut fragt nach der Zeit: Säcke halten nur bei Ebbe, während der Welle spült es sie weg.
  - Räuberheer fragt nach dem Richtigen: Von vier Räubern trägt einer den Sack. In der Warnzeit versteckt man die Truhen.
  - Heuschrecken fragen woher: Windsack und Schwarm zeigen den Wind, das Stroh auf der Seite, wo er herkommt, zieht Rauch übers Haus.
  - Eissturm fragt wie viel: So viele Scheite nachlegen, wie große Eiszapfen am Haus hängen. Daneben sagt es zu wenig oder zu viel.
  - Drache fragt was: Er schwebt über dem Haus und denkt an Wasser, Futter oder Schlaf. Man bringt ihm Fass, Schinken oder Kissen.
  - Jedes Unheil des Nebelkönigs bleibt beim Anpacken mit jedem Klick.
- **Sieg:** Er weckt die nächste Stufe. Der erste Sieg über eine Stufe bringt Tempo und Grenzsteine. Wer bereit ist, kann das Unheil selbst herausfordern.
- **Schutzbauten** stehen auf jeder Insel sichtbar da und wachsen mit ihrer Stufe: Löschbrunnen, Deiche, Wehrmauern, Vogelscheuchen und Speicher, Feuerschalen, Himmelsarmbrust. Sie belegen keinen Bauplatz und versperren keinen Weg.

## Inselreich

Ist der Alte Hain bezwungen und einmal neu angefangen, zeigt sich die Seekarte mit zehn fremden Inseln. Jede hat eigene Landschaft, eine eigene Regel, neue Gebäude oder Waren, drei Wünsche und ein Wahrzeichen als Aufgabe: fünf Abschnitte, im Herz der See sieben. Eine fertige Insel gehört für immer zum Reich, ihre Gebäude kennt man dann überall. Am Ende steht die Krone der See im Herz der See, danach öffnet sich das Festland.

| Insel | Regel | erreichbar nach |
|---|---|---|
| Blütental | ewiger Frühling, Höfe und Schäfereien doppelt | sofort |
| Riesenwald | Holzfäller doppelt, kein Berg, vier Urbäume | sofort |
| Nebelmoor | Gebäude nur bis Stufe 25, jedes weitere einer Art nur 1,5-mal so teuer | Riesenwald |
| Goldene Dünen | kein Winter, Märkte dreifach, Höfe halb, vier Oasen | Blütental |
| Nordkap | immer Winter, alle Häuser verheizen Holz, ohne Holz nur halbe Arbeit | Blütental |
| Korallenring | kein Winter, Land zum halben Preis, viele kleine Inseln | Nebelmoor |
| Steinmeer | gebaut wird auch auf Fels, Steinbrüche und Minen dreifach | Goldene Dünen |
| Feuerberg | Lava statt Wasser; alle drei Minuten bebt es 20 Sekunden, danach 40 Sekunden dreifache Arbeit | Nordkap und Steinmeer |
| Kristallgrotte | immer dunkel, Höfe halb, der Segen wirkt sechsfach und kommt doppelt so oft | Korallenring und Steinmeer |
| Herz der See | kein Winter, neun Inselsteine | alle neun |

**Eigenart einzelner Inseln:** Sie liegt sichtbar auf der Karte und gilt nicht in Prüfungen oder am Kartentisch (`eigenart.ts`, für Riesenwald und Dünen `eigenart-land.ts`, für Nordkap und Steinmeer `eigenart-nord.ts` und `eigenart-stein.ts`). Beim Bauen zeigen gepunktete Kreise die Reichweite, und über dem Haus steht, ob es dort steht oder Fische vertreibt. Das Schild von neuem Land nennt den Ort, ein Tipp auf einen Stein nennt sein Handwerk. Gemessen (`tests/pixel-orte.ts`, drei Saaten, fünf Karten): Wer die Orte nutzt, braucht für den Korallenring rund 14 statt 18 Minuten, für das Herz der See rund 31 statt 38. Einzelne Karten streuen stark. Der umrandete Vorschlag vertreibt keine Fische und meidet Hügel, Urbäume, Oasen, Quellen und Goldadern, entscheiden muss man selbst. Riesenwald und Dünen (sechs Saaten, zehn Karten): Wer plant, braucht rund 12 statt 14,5 und rund 15,5 statt 18,5 Minuten. Wer dem Vorschlag folgt, braucht so lange wie ohne diese Orte.

- Riesenwald: vier Urbäume, einer nah am Startland. Solange im Schatten eines Urbaums (dreieinhalb Felder) kein Haus steht, schaffen Holzfäller, Köhlereien und Sägewerke am Rand (bis fünfeinhalb Felder) das Dreifache. Ein einziges Haus im Schatten, und er schläft, bis es weg ist. Was bleibt frei, und wer bekommt den Rand?
- Goldene Dünen: vier Oasen, eine nah am Startland. Stehen an einer Oase (fünf Felder) vier Betriebe, die dort die einzigen ihrer Art sind, rastet eine Karawane. Dann schaffen alle Betriebe an dieser Oase das Vierfache und brauchen dafür nicht mehr Zutaten. Sind zwei gleich, zählt keiner von beiden. Mehr vom Gleichen lohnt sich darum erst, wenn vier einzelne übrig bleiben. Welche Mischung kommt ans Wasser?
- Steht in einem alten Spielstand ein Haus mitten auf einem Urbaum oder einer Oase, fehlt dieser Ort, bis das Haus weg ist.
- Nebelmoor: fünf feste Hügel. Auf jeden passt ein Haus, ein Betrieb schafft dort das Dreifache und darf über Stufe 25 wachsen. Wer bekommt den Platz?
- Korallenring: Fischschwärme vor der Küste. Fischer höchstens vier Felder daneben fangen das Zehnfache, sonst nur das Übliche. Eine Lehmgrube so nah trübt das Wasser und vertreibt den Schwarm, bis sie wieder weg ist. Der Leuchtturm, das Wahrzeichen, braucht Nahrung und Ziegel: Welche Bucht wird wofür genutzt?
- Herz der See: neun Steine, einer für jede Insel. Im Umkreis von vier Feldern schafft das Handwerk seiner Heimat das Vierfache und braucht dafür nicht mehr Zutaten. An einen Stein passen nur drei oder vier Häuser. Welches Land zuerst, und was kommt an den knappen Platz am Stein?
- Nordkap: sechs heiße Quellen unter dem Schnee. Steht ein Badehaus höchstens drei Felder daneben, taut der Boden im Umkreis von fünf Feldern: Betriebe dort verheizen kein Holz und schaffen das Doppelte, Höfe das Vierfache. Es gibt nur drei Badehäuser. Welche Quellen, und wer darf in die Wärme? Der Vorschlag öffnet keine Quelle.
- Steinmeer: drei Goldadern im Fels, je 15 Felder lang. Jede weitere Art von Betrieb auf derselben Ader hebt alle dort um ein Viertel, ein zweiter gleicher bringt nichts. Es passen etwa vier bis sechs Häuser darauf. Wer gehört zusammen? Der Vorschlag hält eine Ader frei, bis man selbst anfängt, und rät dann nur zu Neuem.

Gemessen für Nordkap und Steinmeer (drei Saaten, fünf Karten): Mit Plan dauert das Nordkap rund 14 statt 17 Minuten, das Steinmeer rund 17 statt 22. Wer nur dem Vorschlag folgt, braucht so lange wie ohne Quellen und Adern.

**Tempo der Wahrzeichen:** Im Blütental wird jeder Abschnitt 16-mal so teuer wie der vorige, am Feuerberg 28-mal. So dauern beide nicht mehr viel länger als ihre Nachbarn. Die Krone der See wird je Abschnitt 12-mal so teuer.

**Schiffe am Herz der See:** Dort kommt die Ladung schon während der Fahrt an, verteilt auf 20 Boote, und nicht erst mit dem Schiff. Insgesamt ist es gleich viel. Auf einen Schlag brachte ein Schiff dort mehr, als das Dorf in einer halben Stunde schafft, und bezahlte oft allein den letzten Abschnitt. Wechselt man unterwegs die Insel, kommt der Rest wie überall mit dem Schiff.

## Hafen und Kontor

- **Hafen:** Er öffnet sich mit dem ersten vollendeten Grenzmal und bleibt für immer. Schiffe fahren zu fünf Zielen (2 Minuten bis 4 Stunden), auch wenn das Spiel zu ist und über einen Neuanfang hinweg. Sie bringen Waren, Perlen und Fundstücke. Perlen kaufen acht dauerhafte Vorteile. Reines Losglück entscheidet nicht über die Fundstücke: Haben die Fahrten seit dem letzten Fund zusammen die Aussicht auf zwei erreicht, bringt die nächste bestimmt eins (`fundAussicht` in `hafen.ts`), zum Beispiel spätestens die achte zur Nebelbank.
- **Kontor:** Kunden wollen Waren und zahlen mit anderen Waren und Siegeln, drei Aufträge liegen zugleich aus. Siegel kaufen sechs dauerhafte Vorteile. Jeder Auftrag nennt einen kurzen Grund, ein Teil der Kunden gehört zur Insel, Stammkunden erinnern sich.

## Leute und Ereignisse

- **Abstand:** Fest, Besuch und Begebenheit kommen nie zugleich, dazwischen liegen mindestens zweieinhalb Minuten (`ungestoert`, `stoere`). In den Optionen kann man alle Pausen verdoppeln.
- **Dorffest:** Wächst das Dorf, wählt man eines von drei Geschenken. Es gilt bis zum Ende des Laufs. Das erste Fest kommt frühestens nach vier Minuten auf der Insel (auf der ersten Insel erst ab Ziel 5), das zweite und dritte nach je viereinhalb, alle weiteren nach neun (`fest.ts`).
- **Besuch am Tor:** Passiert drei Minuten lang nichts Neues, klopft eine von zwölf Personen an und hat eine kleine Bitte: von Hand sammeln, aufwerten, bauen, Waren schenken oder etwas Verlorenes auf der Karte suchen. Die Bitte läuft nicht ab. Danach gibt es ein kleines Geschenk und einen Eintrag im Gästebuch. Jede Person kommt nur einmal, zwischen zwei Besuchen liegen mindestens 15 Minuten. Auf dem Festland kommt niemand.
- **Begebenheiten:** 75 kleine Vorfälle mit je zwei Antworten, jede Insel hat mindestens drei eigene (`begebenheiten.ts`). Sie kommen ab acht Gebäuden und einem Markt alle 9 bis 15 Minuten und bleiben 90 Sekunden. Keine Antwort ist immer die klar bessere: Regen, Nacht, Winter, Hunger oder eine Kaserne drehen manche um (`bei`). 23 sind ein Wiedersehen (`nach`): Frühestens zehn Minuten nach der Entscheidung taucht auf, wem man half, auch auf einer anderen Insel, je Entscheidung einmal. Erst kommt alles Ungesehene, danach das Älteste (`fallwahl.ts`).
- **Gefährten:** Acht Leute tauchen unterwegs auf, warten im Burghof und bleiben nach einer kleinen Bitte für immer: Alwin (nach dem ersten Winter), Brida (Räuberlager, frühestens nach 45 Minuten), Hinnerk (erste Schiffsfahrt), Mechthild (Nebelmoor), Jorinde (Goldene Dünen), Eira (Nordkap), Ingrun (Feuerberg), Lorenz (Festland).
  - Jeder hilft nur dort, wo er steht, und je Platz nur einer: im Haus 10 bis 20 %, in der Burg 1 bis 2 %, auf dem Schiff 3 bis 7 %, am Lieblingsort doppelt.
  - Drei Kapitel mit je einer Bitte machen die Hilfe stärker, das dritte bringt eine Gabe, die überall gilt. Bitten nutzen nur Zähler, die auf jeder Insel laufen, und Waren, die gerade entstehen. Zugewiesen wird im Hausfenster, nach dem Neuanfang suchen sie sich selbst ein passendes Haus.
- **Herberge:** Gehören zwei fremde Inseln zum Reich und steht ein Markt, kann man ein Haus für Gäste bauen, nur eines und ohne Stufen. Darin wohnen Leute von einer Insel des Reichs oder die Verwandtschaft von daheim. Jede Gruppe hat eine Gabe und eine Eigenheit, zum Beispiel halber Preis für neue Gebäude, dafür teureres Aufwerten. Die Anreise dauert eine Minute, danach bleiben sie wenigstens vier; wer unterwegs ist, darf noch umgelenkt werden. Leer lassen ist erlaubt. Mit der nächsten Insel beginnt alles neu (`herberge.ts`).
- **Naturbuch:** Zwanzig seltene Tiere kommen ohne Meldung auf das eigene Land, je nach Jahreszeit, Wetter, Nacht und Insel. Zehn Arten leben nur auf einer Insel. Anklicken trägt sie ein. Fehlende Arten verraten nur, wo man suchen muss (`tierbuch.ts`).
- **Fährten:** Verpasst man ein Tier, das noch nicht im Buch steht, bleibt seine Spur 25 Minuten liegen und wird blasser, höchstens zwei zugleich. Passen Zeit und Wetter wieder, kommt mit drei Viertel Wahrscheinlichkeit genau dieses Tier an dieselbe Stelle zurück und bleibt 75 statt 45 Sekunden. Antippen verrät, wann es kommt, aber nicht, welches es ist (`faehrten.ts`).
- **Dorfsätze:** Die Leute haben je Insel und Beruf eigene Sätze und erwähnen frühere Entscheidungen. Wer jemanden antippt, liest kurz Name und Satz; das bringt nichts und steht nicht im Spielstand (`dorfworte.ts`).

## Das Festland

Der letzte Durchlauf. Hier kommt jede Mechanik des Spiels noch einmal dran: Die Prüfungen vor den Festungen verlangen Meisterschaft, Schutz, Segen, Begebenheiten, Schiffsreisen, Hirsche und Aufträge, jede Rüstung verlangt andere Waren.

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

**Ziel:** „Bereit zum Angriff“ heißt eine Festung erst, wenn Prüfung und Rüstung da sind. Sonst zeigen Bilder, welche Waren fehlen, und ein Balken, wie weit die knappste ist. Ebenso beim Nebelkönig. Wartet Rabea auf einen Kampf, steht der im Ziel zuerst. Solange der Feldzug läuft, liegt er unter „Reich“ ganz oben, darunter Kartentisch und Prüfungen. Nach dem Sieg ist es umgekehrt. Was der König ruft und der wievielte Angriff es ist, steht in der Tafel des Unheils selbst.

**Belagerung:**

- Angreifen lässt sich nur, was mit einer Seite an eine eigene Provinz grenzt. Die Ecken kommen also erst nach einer Nachbarin dran. Es läuft immer nur eine Belagerung.
- Nötig sind die bestandene Prüfung und die Rüstung. Die erste Festung kostet je Ware einen Wert von 2,4 Billionen, bei Stärke ein Zehntel davon. Jede weitere kostet 3,8-mal so viel wie die vorige, egal in welcher Reihenfolge.
- Die Mauer fällt nach 150 Sekunden von selbst. Jeder Stoß mit dem Rammbock nimmt 6 % der Mauer, danach holt er 9 Sekunden lang aus. Ein Klick auf die Festung stößt genauso. So sind es je Belagerung rund 6 Klicks statt rund 90, bei fast gleicher Dauer.
- Jeder Rang Meisterschaft der Kasernen macht die Belagerung 10 % schneller, der Segen verdoppelt das Tempo, solange er wirkt.
- **Ausfall:** Der erste kommt nach 30 Sekunden, jeder weitere 35 bis 55 Sekunden nach dem Beginn des vorigen. Er dauert höchstens 12 Sekunden, solange ruht die Belagerung. Jeder Klick wirft ihn um 7 % zurück, auf der Festung um 14 %. Gelingt das nicht, wächst die Mauer um 20 % nach.
- Die Wehrmauern gegen Räuber helfen mit: Je Stufe wehren sie in den 12 Sekunden 24 % des Ausfalls ab. Auf Stufe V schaffen sie es allein. Während der Abwesenheit wehren die Leute jeden Ausfall selbst ab.
- Eine Belagerung geht nie verloren, sie dauert nur länger.
- **Lohn je Festung:** alle neun Stücke der Provinz, Waren und Grenzsteine: 500 für die erste, 1000 für die zweite, bis 4000 für die achte.

**Alte Bekannte:** In jede eroberte Festung darf eine Gruppe einziehen, die man von unterwegs kennt, dieselben zehn wie in der Herberge (die es auf dem Festland nicht gibt). Jede hilft anders und fast immer nur bei Festungen direkt nebenan: Schmiede machen Stahl, Eisen und Glas der Rüstung billiger, Händler die ganze Rüstung, Leute aus der Grotte die Prüfung leichter, Zimmerleute die Belagerung schneller und so weiter. Darum zählt, wer wo wohnt und welche Festung als Nächstes dran ist. Jeder erfüllte Wunsch ihrer Insel macht die Hilfe um ein Drittel stärker (bei der Verwandtschaft je vier Besucher am Tor), in der Provinz, die ihrer Insel gleicht, noch einmal um die Hälfte. Anreise und Umzug dauern 60 Sekunden, danach bleiben sie wenigstens vier Minuten. Sitzt Rabea in der Provinz, hilft dort niemand. Vor dem Nebelkönig bringt jede Gruppe 2 % seiner Rüstung mit, wer wie zu Hause wohnt 4 %. Bedient wird alles auf der Feldzugkarte unter „Reich“, eine leere Halle schadet nicht (`bekannte.ts`).

**Rabea von Krähenfels, die Gegenspielerin:** Sie ist die Feldherrin des Nebelkönigs und handelt auf dem Festland selbst, während man baut.

- Ihr erster Zug kommt nach zweieinhalb Minuten, danach kommt alle gut drei bis gut fünf Minuten einer. Jeder ist 40 Sekunden vorher zu sehen. Während einer Belagerung, eines Kampfes oder eines Unheils beginnt sie keinen neuen.
- **Überfall:** Gelingt er, ist eine eroberte Provinz besetzt. Alles dort schafft nur die Hälfte, bis man ihre Leute vertreibt.
- **Schanzen:** Gelingt der Bau, läuft die Belagerung dieser Festung nur mit 60 % Tempo.
- **Korbinian, der Rabe:** Gelingt es ihm, sind 12 % der Vorräte weg.
- Jeder Klick wirft einen Zug um 10 % zurück, gedrückt halten schafft alle 0,6 Sekunden so viel, geübte Kasernen helfen je Rang 0,2 % je Sekunde. Eine Abwehr bringt Waren. Wer nicht da ist, wird verschont.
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

- Er stellt sich erst, wenn alle acht Festungen erobert und alle sechs Arten Schutz auf voller Stufe sind. Dazu kommt eine Rüstung aus Tuch, Ziegeln, Glas, Schmuck, Stahl, Kristall und Stärke, je Ware 50 Billiarden wert, damit nach der letzten Festung nur wenige Minuten Pause bleiben, bei Stärke ein Zehntel davon. Sie wird nur einmal bezahlt.
- Er schickt sechs Phasen in voller Stufe: Großbrand, Sturmflut, Räuberheer, Heuschrecken, Eissturm, Drache. Die erste kommt nach 8 Sekunden, jede weitere nach 6.
- Anders als beim gewöhnlichen Unheil reicht voller Schutz hier nicht: Jede Phase dauert höchstens 45 Sekunden, ohne Hilfe bräuchte der Sieg 80. Jeder Klick nimmt 2 %, geübte Kasernen und der Segen helfen wie bei der Belagerung. Beim ersten Mal hilft Rabea, dann gelingt es schon ab Meisterschaft 2 der Kasernen auch ohne Klicken. Bei jeder Wiederholung braucht es mehr.
- Misslingt eine Phase, gibt es Schäden wie bei jedem Unheil und der König zieht sich zurück. Nach 45 Sekunden darf man ihn wieder fordern, von der ersten Phase an. Wird das Spiel mitten im Kampf geschlossen, beginnt er ebenfalls von vorn.
- Damit niemand ohne Grenzsteine festsitzt: Solange auf dem Festland Schutz fehlt, bringt jedes bezwungene Unheil 100 Grenzsteine je Stufe, ein überstandenes ein Viertel davon.

**Lohn:** Das Weltreich macht alle Arbeit für immer dreimal so schnell, dazu gibt es 100.000 Grenzsteine. Beim ersten Sieg gehört das Festland zum Reich, wie eine Insel. Seine drei Wünsche (60 Gebäude, 12 Aufträge, alle 81 Stücke Land) geben je einen Stern.

**Wiederholung:** Das Festland lässt sich beliebig oft neu erobern, nach dem Sieg auch direkt von dort aus. Mit jedem Weltreich kosten alle Rüstungen 50-mal so viel, und deine Truppen haben es schwerer: Die Wucht wird durch 1 + 0,5 × Zahl der Weltreiche geteilt. Grenzsteine und Weltreich gibt es jedes Mal wieder, das Dreifache kommt jeweils obendrauf.

**Reisebuch:** Nach dem Sieg über den Nebelkönig zeigt das Schlussfenster den Abend am letzten Grenzstein mit allen, die man wirklich getroffen hat. „Zurückblicken“ öffnet das Reisebuch mit drei Seiten: Der Weg (jede Insel mit Zeit, Gebäuden und Postkarte), Die Leute (jeder erinnert sich an etwas mit echten Zahlen) und Was noch wartet (Kartentisch, Prüfungen, offene Wünsche, Naturbuch, Erfolge, das Festland noch einmal; ein Klick führt hin). Später liegt es in der Zieltafel auf dem Festland und oben unter Erfolge, vorher ist davon nichts zu sehen. Jeder Neuanfang schreibt Ort, Zeit und Gebäude still mit. Alte Stände kennen nur die Orte, nicht die Zeiten. An Regeln und Zahlen ändert das Buch nichts.

**Besuchstag:** Nach dem Weltreich kommen auf dem Festland ab und zu zwei Leute von einer bereisten Insel, jede Gruppe in ihrer Tracht (`besuch.ts`, Bilder in `besuchsbild.ts`). Sie legen mit einem Schiff am Meer an; wer schon in einer Festung wohnt, geht von dort zu Fuß. Sie kommen in der Früh, nie im Winter und nie bei Gefahr, bleiben gut zwei Minuten und gehen abends wieder. Dazwischen liegen mindestens zehn Minuten, wenn alle zehn Gruppen da waren, mindestens zwanzig. Beim ersten Besuch bringt jede Gruppe ein Ding von daheim mit, das für immer nahe der Burg steht. Es blockiert nichts: Baut man dort, zieht es ein Stück weiter, und auf ein neues Festland kommt es mit. Antippen: Die Leute sagen einen Satz über die gemeinsame Zeit mit echten Zahlen aus dem Reisebuch, das Ding erzählt, woher es ist. Keine Meldung, kein Fenster, kein Vorteil. Ist das Spiel zu, wartet der Besuch.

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
- Völker helfen einander, damit keine Prüfung nur einem Volk liegt: In Drei Dächer, Kleines Land, Leere Kassen und Lange Nacht schaffen Holzfäller und Sägewerke aller Völker mindestens das 1,75-Fache (Rotbuchen weiter das Doppelte), in der Langen Nacht dazu alle Märkte das Doppelte wie bei Blauwasser, im Ewigen Frost alle Fischer mindestens das Dreifache (Blauwasser weiter das Vierfache). Das gilt nicht am Kartentisch und nicht auf der Reise.
- Dauer: Rang I etwa 3 bis 8 Minuten, II 5 bis 14, III 8 bis 19. Das langsamste Volk braucht im Mittel höchstens etwa anderthalbmal so lang wie das schnellste.

## Kartentisch
Nach dem ersten Weltreich steht im Reiter Reich ein Kartentisch, vorher ist davon nichts zu sehen. Man legt sich die nächste Insel selbst zurecht: je ein Kärtchen für Landschaft, Laune, Bewohner und Lohn, 34 gibt es, mit sieben fängt man an. Jedes hat einen Vorteil und einen Nachteil, und alle vier gelten zugleich. Die Landschaften sind die besonderen Inseln, die Launen und die Nachtwache sind Regeln der Prüfungen und Aufgaben, die Bewohner bringen Gebäude ihrer Insel mit und stellen den Wunsch, der die Fahrt beendet. So trifft zum Beispiel ewiger Winter auf Lava und eine Schneiderzunft.

Mutigere Kärtchen bringen mehr: ab Mut 4 und ab Mut 6 je ein neues Kärtchen zusätzlich, dazu Perlen, Siegel oder Rückenwind für daheim nach Wahl. Auf der Reisekarte liegen zwölf Orte unter Wolken. Zu jedem gehört ein Rätsel, das zwei Kärtchen umschreibt, etwa „Unten glüht es, oben schneit es“. Wer sie zusammen spielt, bringt ein Andenken mit, und jedes Andenken lässt daheim alles 3 % schneller arbeiten.

Anders als Prüfungen gibt es keine Ränge und keine festgelegte Regel, und anders als bei besonderen Inseln verlässt man seine Insel nicht: Sie wartet, Umkehren kostet nichts. Kein Fenster unterbricht das Spiel, der Erfolg steht in der Tafel links oben. Nur Aschenkegel und Maurer schließen sich aus, der Tisch sagt dann, warum. Nimmt ein Kärtchen genau das weg, was der Wunsch braucht, fällt der Wunsch kleiner aus (`klein` in `WUENSCHE`). Der Testspieler braucht für eine Fahrt meist 5 bis 25 Minuten und für die ganze Reisekarte 14 bis 15 Fahrten, etwa dreieinhalb Stunden. Regeln: `kartentisch.ts`, Bilder: `kartentischbild.ts`, Tafeln: `kartentischtafel.ts`.

## Bild und Dorfleben

- **Stil:** Felder zu 16 Pixeln, ganzzahlige Vergrößerung, dunkler Rand um jede Figur, Licht von links oben, vier Jahreszeiten. Jedes Bild entsteht im Programm selbst. Schrift: Jersey 15 (SIL Open Font License 1.1, liegt in `src/pixel/schrift`).
- **Umriss:** Jedes Gebäude ist schon am Schattenriss zu erkennen, ein großes Stück zeigt die Arbeit (Sägeblatt, Kuppelofen, Förderturm, Flaschenofen, Tauchglocke). Kein Bild ist höher als gut vier Felder, damit es das Haus dahinter nicht verdeckt.
- **Wachsen:** Auf Stufe 3, 8, 15, 25, 40 und 60 ändert ein Gebäude sein Bild: erst bunt mit Laterne, dann größer mit neuen Anbauten, zuletzt mit Fahne und Gold.
- **Spielarten:** Drei bis neun je Gebäude: bis zu drei Grundbilder, dazu drei Züge (schlicht, mit Efeu und Moos, geflickt mit Gaube und Steinsockel). Sie hängen fest an der Nummer des Hauses (`hausbilder.ts`, `bauteile.ts`).
- **Völker:** Rotbuchen bauen Blockhäuser mit spitzen Giebeln und Geweihen, Blauwasser weiße Häuser mit Bootsdächern und runden Fenstern, Goldähren Lehmhäuser unter dickem Stroh, Heidekraut dunkle Steinhäuser mit Treppengiebeln und Kristallen. Auch Burg, Kleidung, Hüte und Grenzpfosten sind je Volk eigen (`baustil.ts`).
- **Arbeit:** Häuser bewegen sich nur, wenn darin gearbeitet wird. Wer keine Zutaten hat, kaputt ist oder (Herberge) keine Gäste hat, steht still und raucht nicht (`hausarbeit.ts`).
- **Ruhe in großen Dörfern:** Ab 41 Häusern tritt dort, wo es eng ist, alles zurück, was nicht Haus ist, bei 75 Häusern ganz: weniger Kleinkram, eine Feuerschale oder Vogelscheuche für mehrere Häuser, niedrige und matte Bäume und Felsen, sanfteres Licht, und die Häuser regen sich reihum. Der Wald wird im ganzen Dorf zugleich matter, in kleinen Stufen mit jedem neuen Haus, zwischen den Häusern weich etwas mehr. Was dabei kleiner wird oder verschwindet, blendet über (`blende.ts`). Im Burghof weichen Boot, Strohpuppe und Torschalen aus, sobald dort Größeres steht. In einer Eisnacht oder Plage steht der Schutz wieder an jedem Haus. Regeln und Ernte ändert das nicht (`dichte.ts`).
- **Dorfleben:** Jedes Haus hat passenden Kleinkram neben sich, dazu gibt es Gemüsebeete, Wäscheleinen, Marktstände und Pferche. Hunde, Katzen, Hühner und Schweine laufen frei. Beim Bauen macht alles Platz (`leben.ts`).
- **Wetter im Bild:** Eine neue Jahreszeit breitet sich in neun Sekunden fleckig über das Land aus, vor dem Winter fallen schon ein paar Flocken. Im Regen wachsen Pfützen auf Wegen und Wiesen und trocknen danach in gut einer Minute, manche Leute gehen unter dem Schirm heim. An manchen Morgen liegt Nebel, im Herbst am häufigsten. Alles nur fürs Auge (`wetterbild.ts`).
- **Fundstücke und Trophäen im Dorf:** Mit dem ersten Fundstück steht ein Schaukasten vor dem Grenzmal, auf dem Streifen, der ohnehin frei bleibt. Er hat zwölf Fächer, leere bleiben dunkel. Trophäen vom Sockel stehen auf Steinen an der Burgmauer. Antippen sagt in einem Satz, woher das Stück kommt, bei leeren Fächern gibt es nur einen Wink (`vitrine.ts`, `vitrinenbild.ts`). In den Tafeln liegt alles Fehlende auf einem Regal mit leeren Plätzen: Umriss und Wink, bei unbekannten Inseln nur ein Fragezeichen.
- **Alltag:** Morgens geht es mit Werkzeug zur Arbeit, mittags auf den Platz, an den Markt oder den Brunnen, abends heim, nachts gehen nur ein bis drei Wachen mit Laterne. Bei Regen und Gefahr laufen alle heim. Alle gehen auf einem Wegenetz um Häuser, Wasser und Bäume herum (`alltag.ts`).
- **Natur:** Bäume, Felsen, Büsche und Hürden gibt es in vielen Formen (`naturbild.ts`). Wege verbinden die Häuser (`wege.ts`), Boden, Ufer und Landesgrenzen laufen weich aus (`bodenbild.ts`). Alles Aufrechte wird nach dem Fuß geordnet, damit sich nichts falsch überdeckt.
- **Kleine Auftritte:** Ein abgeernteter Baum kippt um und wächst federnd nach. Gekauftes Land hellt sich von der Mitte her auf. Ein angeklicktes Haus federt, ein abgerissenes sinkt in Staub zusammen.
- **Weniger Bewegung** (Option): Häuser stehen still, niemand rennt, nichts wackelt, funkelt oder gleitet.

## Menüs und Meldungen

- **Tafeln:** Leisten sind aus Holz, Tafeln aus Papier, mit Efeu, Laub oder Schnee je nach Jahreszeit (`tafelbild.ts`). Über jeder Menüseite arbeitet und spricht jemand auf einer kleinen Bühne, die Spielstand, Wetter und Tageszeit zeigt. Bewegungen dauern höchstens eine halbe Sekunde, jeder Knopf reagiert sofort.
- **Die Halle:** Der Reiter Erfolge ist eine Bücherwand (`halle.ts`): Gefährten, Erfolge, Wesen, Tiere, Gäste, Ruinen und Album, jedes mit seinem Stand auf dem Regal. Darunter liegt nur das eine Buch, das aufgeschlagen ist. Gefährten und Gäste hängen als Gesichter an der Wand, das gewählte steht darunter ausführlich. Wartet ein Gefährte mit erfüllter Bitte, trägt sein Buch ein Siegel.
- **Schränke:** Trophäen, Fundstücke und die Ausbauten der Werft stehen in Schränken mit allen Plätzen (`schrank` in `vitrine.ts`), leere als Umriss oder Fragezeichen. Darunter liegt genau eine Karte: die zum gewählten Stück. Fahrten sind im Hafen ein Streifen Meer, auf dem das Schiff hinaus und gewendet wieder heim fährt. Warum etwas gerade nicht geht, steht einmal über der Liste.
- **Eine offene Tafel:** Neben dem Ziel ist höchstens eine Tafel offen, alles andere hängt als Fähnchen am Rand. Ging eine Tafel von allein auf und eilt nicht, wird sie nach 20 Sekunden selbst zum Fähnchen, außer die Maus liegt darauf (`faehnchen.ts`).
- **Meldungen:** Höchstens zwei zugleich. Die letzten 40 stehen als Chronik auf der Seite „Mehr“. Neue Meisterränge, heimkehrende Schiffe, neue Trophäen und wartende Gefährten stehen nur dort, ab der zweiten Insel auch Schatztruhen, Dörfer, geräumte Hürden und das Tauwetter (`ruhe.ts`).
- **Zahl am Reiter:** Sie zählt nur, was seit dem letzten Blick auf die Seite dazugekommen ist und sich dort gleich erledigen lässt. Gaben am Erinnerungsbaum zählen darum nicht mit.
- **Waren** stehen oben in Gruppen (Baustoffe, Essen, Stoffe, Metall, Schätze, Heer, Erbe), am Anfang bis zu vier einzeln. Genaue Menge und Rate klappen auf, ein Klick hält sie offen. Sinkt eine Ware, steht das rot an ihrer Gruppe. Die Ware, an der die meisten Vorhaben hängen, rückt in ihrer Gruppe nach vorn und trägt einen gelben Strich. Der Platz wechselt erst, wenn das zwölf Sekunden so bleibt (`knapp.ts`).
- **Schilder:** Die Karte bleibt frei von Preisen. Ein Holzschild erscheint nur am Stück unter Maus oder Finger und dort, wohin der Hilfspfeil weist. Der Fahnenknopf oder die Taste L zeigt alle auf einmal. Bei Hürden steht auf dem Schild, was fehlt (`landschild.ts`).
- **Gedrückt halten** (`halten.ts`): Aufwerten (1 und 10 Stufen), Rabea zurückdrängen (auch auf der Karte), einen Ausfall zurückwerfen und beim Nebelkönig anpacken geht weiter, solange man hält und etwas zu tun ist. Der Takt ist so schnell wie fleißiges Klicken, nicht schneller. „Alles“ und der Rammbock wiederholen sich nicht.
- **Aufwerten:** Man wählt 1, 10 oder alle Stufen. Sie gehen an die niedrigsten Häuser der Art, die Karte zeigt vorher, was es bringt. „Was gerade bremst“ nennt fehlende Waren und führt zum passenden Haus.
- **Zeichen:** Ideen, Erbe, Werft, Kontor und Erfolge haben eigene Zeichen (`sinnzeichen.ts`). Waren stehen nur dort, wo wirklich Waren gemeint sind.
- **Ruhige Ansicht:** Taste F oder „Dorf in Ruhe ansehen“ blendet alle Menüs aus. Der Sucher in der Mitte zeigt, was als Ansichtskarte ins Album kommt. Ein Angriff holt die Menüs zurück.

## Bedienung

- **Finger:** Tippen, halten, wischen, mit zwei Fingern zoomen. „Bauen“ schlägt den besten Platz im Bild vor, „Hier bauen“ bestätigt, ein Tipp woanders versetzt die Vorschau. Bei Land und Bäumen zeigt der erste Tipp Preis oder Beschreibung, erst der zweite kauft. Hochkant füllen die Bäume den Schirm (`finger.ts`). „Hinsehen“ und „Hinschauen“ rücken die Karte so, dass Haus, Zeitbalken und jede Wahl neben den Tafeln liegen, wenn nötig ein Stück weiter weg (`blickfeld.ts`). Zieht das Unheil danach zu einem verdeckten Haus weiter, geht der Blick nach einem ruhigen Augenblick mit und wird am Ende wieder so nah wie zuvor. Wer die Karte selbst schiebt oder zoomt, behält sie (`unheilfolge.ts`). Gast, Mitbringsel, Fährte, Strohpuppe und Schaukasten gelten auch 14 Punkte daneben, aber nur, wo sonst nichts liegt: Ernte, Haus, Mensch, Stein und Landkauf gehen vor (`fingertreffer.ts`). Auf schmalem Schirm verschwindet die Zieltafel, solange Unheil oder Rabea wartet.
- **Tasten:** B Wissensbaum, F Ruhige Ansicht, G Volksgabe, L Landpreise, M Ton, N nächstes Haus, O Optionen, U Aufwerten, 1 bis 9 bauen, Leertaste Segen, Tab Menü. Umschalt+Tab führt in die Knöpfe. Beim Bauen wählen die Pfeile den Platz, Eingabe baut. Escape schließt immer das Oberste, zuletzt kommt das Startmenü. Hinter einem Dialog ist nichts anzusteuern.
- **iPad:** Das Spiel muss auf iPadOS 16.0 starten (`tests/safari.test.ts`).

## Klang

- Alles entsteht im Browser. Jede Insel hat vier eigene Stücke aus ihrer Saat. Mit der Siedlung kommen Instrumente dazu: erst nur Laute und Bass, ab 6 Häusern Flöte und Streicher, ab 20 Trommel, ab 60 oder mit fertigem Grenzmal Glocken und zweite Stimme. Im Winter klingt es in Moll, nachts spielen Glöckchen. Fanfaren liegen in der Tonart der Musik, die dabei leiser wird.
- Jede fremde Insel und das Festland haben eigene Tonleitern, Tonhöhe, Tempo und ein eigenes Instrument für die Melodie (`FARBEN` in `musik.ts`). Beim Ortswechsel verklingt das alte Stück, erst dann beginnt das neue.
- Man hört, was im Bild ist: Arbeit, Vieh, Meer, Regen, Leuchtfeuer, Singvögel am Tag, Grillen und Eule nachts, dazu Eigenes je Insel wie Frösche im Moor. Gemurmel und Hämmern wachsen mit der Zahl der Häuser im Bild und der Nähe der Kamera.
- `STAERKE` in `klang.ts` gleicht die Geräusche nach Messung an. Große Klänge kurz nacheinander treten zurück. Oft gehörte Geräusche klingen jedes Mal etwas anders.

## Sprachen und Optionen

- Deutsch, Englisch, Spanisch und Französisch. Beim ersten Start gilt die Sprache des Browsers, sonst Englisch. Umschalten geht auch mitten im Spiel. Der Name Grenzstein bleibt überall gleich.
- Sätze stehen im Code in der Mehrzahl. Bei 1 setzt `einzahl.ts` am fertigen Text die Einzahl, im Französischen bei allem unter 2, also auch bei 0. Eingesetzte Namen stehen ohne Artikel und ohne Zeitwort, etwa „Besiege zuerst: Frostwölfe“, damit Geschlecht und Zahl immer passen.
- Optionen (Startmenü, Reiter „Mehr“ oder Taste O) gelten für alle Spielstände: Lautstärke gesamt, Musik, Geräusche, Natur und Arbeit, Ruhe im Hintergrund; Vollbild, Schriftgröße, ausgeschriebene Zahlen, weniger Bewegung, Wetter, Tag und Nacht, Zahlen über den Häusern; Nachfrage beim Abreißen, Marthes Tipps, Feste und Besuch normal oder selten (doppelte Pausen für Feste, Besuch, Hirsche, Begebenheiten und Unheil).

## Spielstände

- Das Startmenü steht vor dem Titelbild über dem eigenen Dorf, beim ersten Mal über einem Schaudorf, und hat drei Plätze. Im Menü ruht das Spiel, die Zeit wird beim Weiterspielen nachgeholt.
- Ein Spielstand lässt sich als Text mitnehmen. Was fehlt oder die falsche Form hat, fällt beim Laden auf die Vorgabe zurück (`heile.ts`). Alte Stände behalten, was sie schon erreicht haben.
- Läuft ein Spielstand in zwei Fenstern, übernimmt das jüngere. Das ältere sichert vorher und hält an.
- Wird der Speicher des Browsers knapp, geht der Spielstand dem Album vor: Eine neue Karte gilt dann nur bis zum Schließen.
