// Tierheime-Verzeichnis (Community, Reiter „Anlaufstellen“, unter den Hundeschulen). Erzeugt von scripts/verzeichnis-bauen.mjs aus OpenStreetMap, nicht von Hand.
// Ein Eintrag zählt nur mit allen fünf Feldern, sonst zeigt ihn die App nicht:
//   { name: "…", stadt: "muenchen", ort: "Stadtteil (nur wenn in OSM eingetragen)", web: "https://…",
//     quelle: "OpenStreetMap-Mitwirkende (ODbL)", geprueft: "JJJJ-MM-TT" }
// Nur öffentliche Geschäftsdaten: der Name, unter dem das Tierheim öffentlich auftritt, Ort und Webseite. Keine Telefonnummern,
// keine Öffnungszeiten, keine Fotos, keine Bewertung, keine Wörter wie „beste“ oder „empfohlen“. Aufgenommen wird nur,
// wessen Webseite am Prüftag über https antwortet. Felix am 25.10.2026: Nennung ohne Einwilligung, mit Opt-out; die App
// sagt unter jeder Liste, wie ein Betrieb herauskommt, und ein Widerspruch steht in data/verzeichnis-raus.json.
// Stand 2026-11-23: 22 Städte aus OpenStreetMap, zuletzt Berlin, je Eintrag eine erreichbare https-Webseite (scripts/verzeichnis-bauen.mjs).
window.TIERHEIME = {
 "eintraege": [
  {
   "name": "Tierschutzverein Augsburg und Umgebung e. V.",
   "stadt": "augsburg",
   "web": "https://www.tierschutzverein-augsburg.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tiere suchen Freunde e.V.",
   "stadt": "berlin",
   "web": "https://www.tieresuchenfreunde.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierheim Berlin",
   "stadt": "berlin",
   "ort": "Falkenberg",
   "web": "https://tierschutz-berlin.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierheim Bielefeld",
   "stadt": "bielefeld",
   "web": "https://www.tierheim-bielefeld.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Gnadenhof Wattenscheid",
   "stadt": "bochum",
   "web": "https://www.gnadenhof-wattenscheid.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierheim Albert Schweitzer",
   "stadt": "bonn",
   "web": "https://tierheimbonn.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierheim Bremen",
   "stadt": "bremen",
   "web": "https://www.bremer-tierschutzverein.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierschutzzentrum Dortmund",
   "stadt": "dortmund",
   "web": "https://www.dortmund.de/themen/tiere/tierschutzzentrum/index-2.html",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierheim Dresden",
   "stadt": "dresden",
   "web": "https://www.dresden.de/de/rathaus/aemter-und-einrichtungen/unternehmen/tierheim.php",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierschutzverein Dresden 1839 e.V.",
   "stadt": "dresden",
   "web": "https://www.tierschutzverein-dresden-1839.com/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierheim Düsseldorf",
   "stadt": "duesseldorf",
   "web": "https://tierheim-duesseldorf.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierheim Nied",
   "stadt": "frankfurt-am-main",
   "web": "https://tierheim-nied.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierschutzverein Frankfurt am Main",
   "stadt": "frankfurt-am-main",
   "web": "https://tsv-frankfurt.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierheim Gelsenkirchen",
   "stadt": "gelsenkirchen",
   "web": "https://tierheim-gelsenkirchen.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Franziskus-Tierheim",
   "stadt": "hamburg",
   "web": "https://www.franziskustierheim.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierheim Süderstraße",
   "stadt": "hamburg",
   "web": "https://www.hamburger-tierschutzverein.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Heim für Tiere",
   "stadt": "hannover",
   "web": "https://www.gnadenhof-misburg.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Begegnungsstätte Mensch-Hund",
   "stadt": "karlsruhe",
   "web": "https://www.hundeheim-karlsruhe.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierheim Karlsruhe",
   "stadt": "karlsruhe",
   "web": "https://www.tierheim-karlsruhe.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierschutzhof Karlsruhe",
   "stadt": "karlsruhe",
   "web": "https://www.tierschutzhof-karlsruhe.de/TSHKAWP/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Konrad-Adenauer-Tierheim",
   "stadt": "koeln",
   "web": "https://www.tierheim-koeln-zollstock.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierheim Leipzig",
   "stadt": "leipzig",
   "web": "https://www.tierheim-leipzig.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierheim Mannheim",
   "stadt": "mannheim",
   "web": "https://www.tierheim-mannheim.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierheim Mönchengladbach",
   "stadt": "moenchengladbach",
   "web": "https://www.tierschutz-moenchengladbach.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierheim München",
   "stadt": "muenchen",
   "web": "https://tierschutzverein-muenchen.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-10-25"
  },
  {
   "name": "Tierheim der Tierfreunde Münster",
   "stadt": "muenster",
   "web": "https://www.tierfreunde-ms.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierheim Münster",
   "stadt": "muenster",
   "web": "https://www.tierheim-muenster.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierheim Nürnberg",
   "stadt": "nuernberg",
   "web": "https://tierheim-nuernberg.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierheim Wiesbaden",
   "stadt": "wiesbaden",
   "web": "https://www.tierschutzverein-wiesbaden.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  }
 ]
};
