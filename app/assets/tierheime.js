// Tierheime-Verzeichnis (Community, Reiter „Anlaufstellen“, unter den Hundeschulen). Erzeugt von scripts/verzeichnis-bauen.mjs aus OpenStreetMap, nicht von Hand.
// Ein Eintrag zählt nur mit allen fünf Feldern, sonst zeigt ihn die App nicht:
//   { name: "…", stadt: "muenchen", ort: "Stadtteil (nur wenn in OSM eingetragen)", web: "https://…",
//     quelle: "OpenStreetMap-Mitwirkende (ODbL)", geprueft: "JJJJ-MM-TT" }
// Nur öffentliche Geschäftsdaten: der Name, unter dem das Tierheim öffentlich auftritt, Ort und Webseite. Keine Telefonnummern,
// keine Öffnungszeiten, keine Fotos, keine Bewertung, keine Wörter wie „beste“ oder „empfohlen“. Aufgenommen wird nur,
// wessen Webseite am Prüftag über https antwortet. Felix am 25.10.2026: Nennung ohne Einwilligung, mit Opt-out; die App
// sagt unter jeder Liste, wie ein Betrieb herauskommt, und ein Widerspruch steht in data/verzeichnis-raus.json.
// Stand 2026-10-25: München aus OpenStreetMap, je Eintrag eine erreichbare https-Webseite (scripts/verzeichnis-bauen.mjs).
window.TIERHEIME = {
 "eintraege": [
  {
   "name": "Tierheim München",
   "stadt": "muenchen",
   "web": "https://tierschutzverein-muenchen.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-10-25"
  }
 ]
};
