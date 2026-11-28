// Highlights der Route (Gassirunden). Von Hand gepflegt, nicht erzeugt, nie aus dem Netz geladen.
// Ein Eintrag zählt nur mit allen Pflichtfeldern, sonst zeigt ihn die App nicht:
//   { stadt: "muenchen", runde: "flaucher", name: "…", art: "aussicht", lat: 48.1, lon: 11.5,
//     web: "https://…", quelle: "Name der Quelle", geprueft: "JJJJ-MM-TT",
//     hund: "optional: ein Satz zu Hunden, nur wenn die Quelle ihn selbst sagt" }
// art: aussicht, wiese, wasser, denkmal, einkehr, natur, bauwerk. runde ist der Schlüssel der Runde (zum Beispiel
// „flaucher“). lat und lon sind die Lage des Ortes; die App rechnet daraus den Abstand zur Linie der Runde und zeigt
// nur Orte bis 60 m Abstand, höchstens fünf je Runde. Quellen sind amtlich oder überprüfbar (Stadt, Schlösserverwaltung,
// Landesämter, OpenStreetMap mit Abfragedatum), keine Blogs ohne Beleg, keine Bewertungsportale, keine Erinnerung.
// Keine Fotos, keine Bewertung, kein „schönster“. Was sich nicht belegen lässt, steht hier nicht.
// Stand 19.10.2026: 32 Einträge an 11 Münchner Runden, alle aus OpenStreetMap, abgefragt am 19.10.2026
// (Overpass, Gebiet aller Münchner Runden; Auswahl mit der Abstandsformel der App, bis 60 m; je Art höchstens zwei,
// Trinkbrunnen einer; keine Cafés in Museen; namenlose Trinkbrunnen, Aussichtspunkte und Naturdenkmal-Bäume tragen ihre Art
// als Namen). „web“ ist der Eintrag in OpenStreetMap, dort lässt sich jeder Punkt nachprüfen. Werkzeug und Rohdaten:
// ~/roodle-inventur-daten/highlights/ (osm-bbox.mjs, waehlen.mjs). Runden ohne Treffer zeigen nichts an.
// Nachtrag 21.11.2026 (Sitzung roodle-muenchen, ohne neuen Download): Für Hirschgarten, Aubinger Lohe, Riemer Park und
// Kapuzinerhölzl gegen die heutigen Linien nachgerechnet, mit den Rohdaten vom 19.10.2026 (Werkzeug jetzt unter
// ~/Archiv/roodle-inventur-daten/highlights/) und dem OSM-Cache vom 28.08.2026 (data/osm-cache/umfeld-muenchen.json,
// dort auch Gaststätten). Bis 60 m liegen nur zwei Orte: der Königliche Hirschgarten (46 m) und Zur Waldhütte am
// Kapuzinerhölzl (knapp 60 m). Aubinger Lohe und Riemer Park haben keinen Treffer (Aussichtspunkte im Riemer Park 66 und
// 70 m, die Weiher der Aubinger Lohe sind Biotope und keine Wasserstelle für Hunde); sie zeigen weiter nichts an.
// Stand jetzt: 34 Einträge an 13 Münchner Runden.
window.HIGHLIGHTS = { eintraege: [
  {"stadt":"muenchen","runde":"flaucher","name":"Trinkbrunnen","art":"wasser","lat":48.101636,"lon":11.552913,"web":"https://www.openstreetmap.org/node/13171515873","quelle":"OpenStreetMap","geprueft":"2026-10-19"},
  {"stadt":"muenchen","runde":"eng-sued","name":"Biergarten am Chinesischen Turm","art":"einkehr","lat":48.152506,"lon":11.592569,"web":"https://www.openstreetmap.org/way/39541244","quelle":"OpenStreetMap","geprueft":"2026-10-19"},
  {"stadt":"muenchen","runde":"eng-sued","name":"Seehaus","art":"einkehr","lat":48.160277,"lon":11.598131,"web":"https://www.openstreetmap.org/way/72272781","quelle":"OpenStreetMap","geprueft":"2026-10-19"},
  {"stadt":"muenchen","runde":"eng-sued","name":"Friedrich Ludwig von Sckell","art":"denkmal","lat":48.159847,"lon":11.597808,"web":"https://www.openstreetmap.org/node/430479538","quelle":"OpenStreetMap","geprueft":"2026-10-19"},
  {"stadt":"muenchen","runde":"eng-sued","name":"Chinesischer Turm","art":"bauwerk","lat":48.15256,"lon":11.592098,"web":"https://www.openstreetmap.org/way/18961351","quelle":"OpenStreetMap","geprueft":"2026-10-19"},
  {"stadt":"muenchen","runde":"eng-sued","name":"Rumfordschlössl","art":"bauwerk","lat":48.153912,"lon":11.591657,"web":"https://www.openstreetmap.org/way/28081694","quelle":"OpenStreetMap","geprueft":"2026-10-19"},
  {"stadt":"muenchen","runde":"westpark","name":"Bayerwaldhaus","art":"bauwerk","lat":48.123002,"lon":11.51664,"web":"https://www.openstreetmap.org/way/144194187","quelle":"OpenStreetMap","geprueft":"2026-10-19"},
  {"stadt":"muenchen","runde":"westpark","name":"Nepal-Pagode","art":"bauwerk","lat":48.123432,"lon":11.513187,"web":"https://www.openstreetmap.org/way/144194176","quelle":"OpenStreetMap","geprueft":"2026-10-19"},
  {"stadt":"muenchen","runde":"isar-ufer","name":"Café Isarlust","art":"einkehr","lat":48.135313,"lon":11.589207,"web":"https://www.openstreetmap.org/node/14015824001","quelle":"OpenStreetMap","geprueft":"2026-10-19"},
  {"stadt":"muenchen","runde":"isar-ufer","name":"Aussichtspunkt","art":"aussicht","lat":48.137635,"lon":11.59318,"web":"https://www.openstreetmap.org/node/5700166389","quelle":"OpenStreetMap","geprueft":"2026-10-19"},
  {"stadt":"muenchen","runde":"isar-ufer","name":"Asmus Bremer","art":"denkmal","lat":48.128982,"lon":11.581651,"web":"https://www.openstreetmap.org/node/4344183816","quelle":"OpenStreetMap","geprueft":"2026-10-19"},
  {"stadt":"muenchen","runde":"isar-ufer","name":"Otto-von-Wittelsbach-Reiterstandbild","art":"denkmal","lat":48.122571,"lon":11.56788,"web":"https://www.openstreetmap.org/node/658959215","quelle":"OpenStreetMap","geprueft":"2026-10-19"},
  {"stadt":"muenchen","runde":"isar-ufer","name":"Seenotrettungskreuzer \"Theodor Heuss\"","art":"bauwerk","lat":48.129056,"lon":11.581724,"web":"https://www.openstreetmap.org/way/52108080","quelle":"OpenStreetMap","geprueft":"2026-10-19"},
  {"stadt":"muenchen","runde":"luitpold","name":"Trinkbrunnen","art":"wasser","lat":48.168858,"lon":11.567506,"web":"https://www.openstreetmap.org/node/666304998","quelle":"OpenStreetMap","geprueft":"2026-10-19"},
  {"stadt":"muenchen","runde":"luitpold","name":"Aussichtspunkt","art":"aussicht","lat":48.17239,"lon":11.571362,"web":"https://www.openstreetmap.org/node/3683390764","quelle":"OpenStreetMap","geprueft":"2026-10-19"},
  {"stadt":"muenchen","runde":"luitpold","name":"Friedensmahnmal","art":"denkmal","lat":48.172431,"lon":11.570897,"web":"https://www.openstreetmap.org/node/5046900823","quelle":"OpenStreetMap","geprueft":"2026-10-19"},
  {"stadt":"muenchen","runde":"luitpold","name":"Obelisk (Luitpoldpark)","art":"denkmal","lat":48.168476,"lon":11.568718,"web":"https://www.openstreetmap.org/node/320389514","quelle":"OpenStreetMap","geprueft":"2026-10-19"},
  {"stadt":"muenchen","runde":"maximilian","name":"Friedensengel","art":"bauwerk","lat":48.141345,"lon":11.596996,"web":"https://www.openstreetmap.org/node/2618685230","quelle":"OpenStreetMap","geprueft":"2026-10-19"},
  {"stadt":"muenchen","runde":"ostpark","name":"Aussichtspunkt","art":"aussicht","lat":48.114761,"lon":11.64049,"web":"https://www.openstreetmap.org/node/2282239177","quelle":"OpenStreetMap","geprueft":"2026-10-19"},
  {"stadt":"muenchen","runde":"hinterbruehl","name":"Seehaus Hinterbrühl","art":"einkehr","lat":48.085201,"lon":11.540872,"web":"https://www.openstreetmap.org/node/2490249236","quelle":"OpenStreetMap","geprueft":"2026-10-19"},
  {"stadt":"muenchen","runde":"hinterbruehl","name":"Biergarten Gasthof Hinterbrühl","art":"einkehr","lat":48.08578,"lon":11.54034,"web":"https://www.openstreetmap.org/way/847576610","quelle":"OpenStreetMap","geprueft":"2026-10-19"},
  {"stadt":"muenchen","runde":"hinterbruehl","name":"Isarsurfer","art":"bauwerk","lat":48.090352,"lon":11.545382,"web":"https://www.openstreetmap.org/node/8360094147","quelle":"OpenStreetMap","geprueft":"2026-10-19"},
  {"stadt":"muenchen","runde":"olympiapark","name":"Trinkbrunnen","art":"wasser","lat":48.172582,"lon":11.554593,"web":"https://www.openstreetmap.org/node/12878569362","quelle":"OpenStreetMap","geprueft":"2026-10-19"},
  {"stadt":"muenchen","runde":"olympiapark","name":"Primo","art":"einkehr","lat":48.174031,"lon":11.551753,"web":"https://www.openstreetmap.org/node/12445437589","quelle":"OpenStreetMap","geprueft":"2026-10-19"},
  {"stadt":"muenchen","runde":"olympiapark","name":"cafe am Olympiasee","art":"einkehr","lat":48.174213,"lon":11.554446,"web":"https://www.openstreetmap.org/node/898001533","quelle":"OpenStreetMap","geprueft":"2026-10-19"},
  {"stadt":"muenchen","runde":"olympiapark","name":"Aussichtspunkt","art":"aussicht","lat":48.172875,"lon":11.556369,"web":"https://www.openstreetmap.org/node/5700167819","quelle":"OpenStreetMap","geprueft":"2026-10-19"},
  {"stadt":"muenchen","runde":"olympiapark","name":"Schuttblume","art":"denkmal","lat":48.170844,"lon":11.556105,"web":"https://www.openstreetmap.org/node/293903566","quelle":"OpenStreetMap","geprueft":"2026-10-19"},
  {"stadt":"muenchen","runde":"nymphenburg","name":"Schlosscafé im Palmenhaus","art":"einkehr","lat":48.159287,"lon":11.499793,"web":"https://www.openstreetmap.org/way/16125284","quelle":"OpenStreetMap","geprueft":"2026-10-19"},
  {"stadt":"muenchen","runde":"nymphenburg","name":"Geschützter Baum","art":"natur","lat":48.157545,"lon":11.499518,"web":"https://www.openstreetmap.org/node/10026919858","quelle":"OpenStreetMap","geprueft":"2026-10-19"},
  {"stadt":"muenchen","runde":"nymphenburg","name":"Amalienburg","art":"bauwerk","lat":48.156112,"lon":11.500378,"web":"https://www.openstreetmap.org/way/8585003","quelle":"OpenStreetMap","geprueft":"2026-10-19"},
  {"stadt":"muenchen","runde":"nymphenburg","name":"Badenburg","art":"bauwerk","lat":48.154325,"lon":11.49356,"web":"https://www.openstreetmap.org/way/8584988","quelle":"OpenStreetMap","geprueft":"2026-10-19"},
  {"stadt":"muenchen","runde":"pasinger-stadtpark","name":"Intermezzo","art":"einkehr","lat":48.141812,"lon":11.451667,"web":"https://www.openstreetmap.org/node/1828406453","quelle":"OpenStreetMap","geprueft":"2026-10-19"},
  {"stadt":"muenchen","runde":"hirschgarten","name":"Königlicher Hirschgarten","art":"einkehr","lat":48.149852,"lon":11.511098,"web":"https://www.openstreetmap.org/node/834202285","quelle":"OpenStreetMap","geprueft":"2026-08-28"},
  {"stadt":"muenchen","runde":"kapuzinerhoelzl","name":"Zur Waldhütte","art":"einkehr","lat":48.168378,"lon":11.498125,"web":"https://www.openstreetmap.org/node/392937917","quelle":"OpenStreetMap","geprueft":"2026-08-28"},
] };
