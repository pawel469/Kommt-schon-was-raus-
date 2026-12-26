// Was die Leute je nach Insel und Beruf noch sagen, und woran sie sich erinnern. Ausgesucht wird in dorfworte.ts
import type { Typ } from './daten.ts';

export const INSELWORTE: Record<string, readonly string[]> = {
  heim: ['Von hier sind alle losgezogen. Ich hatte zu tun.', 'Marthe sagt, wir machen das gut. Meistens.', 'Drüben überm Wasser soll es Inseln geben. Na ja.', 'Unsere Burg ist klein, aber sie zieht nicht.'],
  bluete: ['Hatschi! Das ist hier die Begrüßung.', 'Winter? Kenne ich nur vom Hörensagen.', 'Ich habe Blüten im Schuh. In beiden.', 'Die Schafe suchen sich hier die Farbe aus.'],
  wald: ['Der Schatten hier ist älter als mein Opa.', 'Wir wohnen im vierten Ast links.', 'Leise. Der Baum denkt nach.', 'Runter geht es schneller. Aber nur einmal.'],
  moor: ['Mein Haus war letzte Woche noch höher.', 'Bleib auf den Brettern. Wirklich.', 'Das Blubbern ist normal. Das andere nicht.', 'Im Nebel sehen alle gut aus.'],
  duenen: ['Sand im Brot schärft die Zähne.', 'Gestern war die Düne noch dort drüben.', 'Schatten ist hier die beste Ware.', 'Das Kamel und ich reden gerade nicht.'],
  nord: ['Komm rein. Oder raus. Aber Tür zu!', 'Mein Bart ist im Frühling wieder zu haben.', 'Wir grüßen kurz. Es zieht sonst im Hals.', 'Unter der Mütze trage ich noch eine Mütze.'],
  ring: ['Ich war heute schon dreimal nass.', 'Der Krake schuldet mir noch ein Netz.', 'Ebbe ist, wenn das Meer Pause macht.', 'Barfuß. Seit elf Jahren.'],
  stein: ['Hier wächst alles. Außer Pflanzen.', 'Der Riese hat mir zugenickt. Glaube ich.', 'Weiches Bett? Was ist das?', 'Ruf mal was. Es ruft zurück.'],
  feuer: ['Kochen geht hier ohne Herd.', 'Wenn es wackelt, halt den Eintopf fest.', 'Meine Sohlen sind schon wieder durch.', 'Der Berg schnarcht nur. Hoffen wir.'],
  grotte: ['Guten Morgen. Oder Abend. Wer weiß das schon.', 'Pst. Die Kristalle wachsen gerade.', 'Sonne? Die blendet doch bloß.', 'Ich erkenne dich am Echo.'],
  herz: ['Hier trifft sich alles. Auch mein Schwager.', 'Neun Inseln, und jede kocht anders.', 'Der Sockel wackelt nicht. Ich habe geschoben.', 'Auf der Karte ist hier ein Fleck. Ich mag ihn.'],
  fest: ['So viel Land, und nirgends ein Strand.', 'Der Nebel war früher dichter.', 'Neun Provinzen, und jede will zuerst.', 'Rabeas Rabe hat mein Brot geklaut.'],
};
export const MEHR_BERUF: Partial<Record<Typ, readonly string[]>> = {
  holzfaeller: ['Ich kenne jeden Baum. Kannte.', 'Achtung, er fällt! Später.'], steinbruch: ['Klein wird er von allein. Dauert nur.', 'Mein Hammer heißt Hartmut.'], hof: ['Die Rübe da ist mein ganzer Stolz.', 'Aufstehen, bevor der Hahn es verlangt.'], fischer: ['Geduld habe ich. Fisch noch nicht.', 'Pst. Der Wurm arbeitet.'],
  saegewerk: ['Zehn Finger. Ich zähle jeden Abend nach.', 'Sägemehl ist auch eine Haarfarbe.'], backhaus: ['Ich stehe auf, wenn du dich umdrehst.', 'Kruste ist kein Fehler.'], traeger: ['Links oder rechts herum? Egal, es ist schwer.', 'Der Rücken fragt schon nach Sonntag.'], markt: ['Anfassen ist erlaubt. Kaufen auch.', 'Rabatt ist ein Wort aus der Fremde.'],
  kohlemine: ['Hier unten sieht mich wenigstens keiner.'], erzmine: ['Oben scheint die Sonne? Erzähl.'], goldmine: ['Ich huste schon Glitzer.'], goldschmied: ['Nicht atmen. So. Jetzt wieder.', 'Meine Brille ist wertvoller als der Ring.'], schmelze: ['Heiß ist nur der Anfang.'], kaserne: ['Stillstehen kann ich im Schlaf.', 'Links, zwei, drei. Wie ging es weiter?'],
  schaeferei: ['Das schwarze da hört auf gar nichts.'], weberei: ['Wer hier niest, fängt von vorn an.'], koehler: ['Weiß war das Hemd nur im Laden.'], lehmgrube: ['Sauber werde ich im Herbst.'], ziegelei: ['Rot, eckig, fertig.'], glashuette: ['Scherben bringen Glück. Uns sehr viel.'], stahlwerk: ['Funken sind nur Sterne mit Eile.'], kristallhuette: ['Er klingt in G. Oder in blau.', 'Handschuhe an. Der beißt.'],
  badehaus: ['Die Ente gehört dem Bürgermeister.'], taucher: ['Ich halte die Luft an. Du redest.'], jagdhuette: ['Ich pirsche. Tu so, als wäre ich weg.'], leuchtturm: ['Einmal rundherum. Und noch einmal.'], windmuehle: ['Mir ist nur ein bisschen schwindlig.'], runenschmiede: ['Die Rune heißt Glück. Oder Gurke.', 'Was da steht? Das steht da.'], herberge: ['Zimmer drei schnarcht.', 'Frühstück gibt es, solange es welches gibt.'],
};
/** Wer sich an etwas erinnert: Nach dieser Entscheidung spricht man im Dorf davon, bis die Geschichte weitergeht */
export const ERINNERUNG: Record<string, readonly string[]> = {
  'karren:a': ['Der Händler im Schlamm fragt noch nach dir.'], 'karren:b': ['Euer Karren quietscht in drei Tonarten.'], 'baer:a': ['Seit dem Honig grüßt mich der Bär.'], 'baer:b': ['Ich trommle noch im Schlaf. Wegen des Bären.'], 'wanderer:a': ['Die neue Familie backt besser als wir alle.'], 'wanderer:b': ['Ob die Familie wohl angekommen ist?'],
  'katze:a': ['Leise! Die Katze schläft vielleicht noch.'], 'katze:b': ['Die rote Katze guckt mich nicht mehr an.'], 'schatzkarte:a': ['Hast du noch die Schatzkarte? Schöner Rahmen.'], 'erfinder:a': ['Bei der Erfinderin dampft es wieder.'], 'fass:a': ['Auf dem Fass stand es doch!'], 'streit:a': ['Der Apfelkuchen der Nachbarn war gut.'], 'streit:b': ['Der Apfelbaum gehört sich jetzt selbst. Richtig so.'],
  'gaukler:a': ['Ich kann jetzt mit drei Eiern. Fast.'], 'lamm:a': ['Wie geht es dem Lamm? Niest es noch?'], 'kamel:a': ['Man hört, du bürstest Kamele.'], 'krake:a': ['Du bist doch die Sache mit dem Kraken.'], 'schneemann:a': ['Der Hut steht dir. Dem Schneemann auch.'], 'salamander:a': ['Ein Salamander als Heizer! Mir sagt ja keiner was.'],
};
