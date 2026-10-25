// Hundeschulen-Verzeichnis (Community, Reiter „Schulen“). Erzeugt von scripts/verzeichnis-bauen.mjs aus OpenStreetMap, nicht von Hand.
// Ein Eintrag zählt nur mit allen fünf Feldern, sonst zeigt ihn die App nicht:
//   { name: "…", stadt: "muenchen", ort: "Stadtteil (nur wenn in OSM eingetragen)", web: "https://…",
//     quelle: "OpenStreetMap-Mitwirkende (ODbL)", geprueft: "JJJJ-MM-TT" }
// Nur öffentliche Geschäftsdaten: der Name, unter dem die Schule öffentlich auftritt, Ort und Webseite. Keine Telefonnummern,
// keine Öffnungszeiten, keine Fotos, keine Bewertung, keine Wörter wie „beste“ oder „empfohlen“. Aufgenommen wird nur,
// wessen Webseite am Prüftag über https antwortet. Felix am 25.10.2026: Nennung ohne Einwilligung, mit Opt-out; die App
// sagt unter jeder Liste, wie ein Betrieb herauskommt, und ein Widerspruch steht in data/verzeichnis-raus.json.
// Stand 2026-10-25: München aus OpenStreetMap, je Eintrag eine erreichbare https-Webseite (scripts/verzeichnis-bauen.mjs).
window.SCHULEN = {
 "eintraege": [
  {
   "name": "Hundezentrum Dogges",
   "stadt": "muenchen",
   "web": "https://dogges.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-10-25"
  },
  {
   "name": "HUni",
   "stadt": "muenchen",
   "web": "https://h-uni.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-10-25"
  },
  {
   "name": "Sensitiv Dogwork",
   "stadt": "muenchen",
   "web": "https://www.sensitiv-dogwork.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-10-25"
  },
  {
   "name": "sirius Hundeschule",
   "stadt": "muenchen",
   "web": "https://hundeschule-muenchen.info/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-10-25"
  },
  {
   "name": "So A Hund",
   "stadt": "muenchen",
   "web": "https://soahund.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-10-25"
  },
  {
   "name": "Team Training",
   "stadt": "muenchen",
   "web": "https://www.teamtraining-mensch-und-hund.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-10-25"
  },
  {
   "name": "Verein für deutsche Schäferhunde/SV e.V. Ortsgruppe Hinterbrühl, Solln",
   "stadt": "muenchen",
   "web": "https://www.svhinterbruehl-solln.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-10-25"
  }
 ]
};
