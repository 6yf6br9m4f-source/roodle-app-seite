// Tierärzte-Verzeichnis (Community, Reiter „Anlaufstellen“, unter den Tierheimen). Erzeugt von scripts/verzeichnis-bauen.mjs aus OpenStreetMap, nicht von Hand.
// Ein Eintrag zählt nur mit allen fünf Feldern, sonst zeigt ihn die App nicht:
//   { name: "…", stadt: "muenchen", ort: "Stadtteil (nur wenn in OSM eingetragen)", web: "https://…",
//     quelle: "OpenStreetMap-Mitwirkende (ODbL)", geprueft: "JJJJ-MM-TT" }
// Nur öffentliche Geschäftsdaten: der Name, unter dem die Praxis öffentlich auftritt, Ort und Webseite. Keine Telefonnummern,
// keine Öffnungszeiten, keine Fotos, keine Bewertung, keine Wörter wie „beste“ oder „empfohlen“. Aufgenommen wird nur,
// wessen Webseite am Prüftag über https antwortet. Felix am 25.10.2026: Nennung ohne Einwilligung, mit Opt-out; die App
// sagt unter jeder Liste, wie ein Betrieb herauskommt, und ein Widerspruch steht in data/verzeichnis-raus.json.
// Praxen, die den Namen einer Person tragen (Titel oder data/verzeichnis-personen.json), stehen nicht darin.
// Stand 2026-10-25: München aus OpenStreetMap, je Eintrag eine erreichbare https-Webseite (scripts/verzeichnis-bauen.mjs).
window.TIERAERZTE = {
 "eintraege": [
  {
   "name": "fellow",
   "stadt": "muenchen",
   "web": "https://www.fellow.vet/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-10-25"
  },
  {
   "name": "filu Tierarzt Theresienwiese",
   "stadt": "muenchen",
   "web": "https://www.filu.vet/standorte/theresienwiese",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-10-25"
  },
  {
   "name": "filu Veterinary",
   "stadt": "muenchen",
   "web": "https://www.filu.vet/standorte/schwabing",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-10-25"
  },
  {
   "name": "MediVet",
   "stadt": "muenchen",
   "web": "https://www.medivetgroup.com/de-de/tierarzt/muenchen-westkreuz/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-10-25"
  },
  {
   "name": "Praxis für Kleintiere",
   "stadt": "muenchen",
   "web": "https://tierarztpraxis-schwabing.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-10-25"
  },
  {
   "name": "Tierärztliche Gemeinschaftspraxis",
   "stadt": "muenchen",
   "web": "https://www.pasinger-tierarztpraxis.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-10-25"
  },
  {
   "name": "Tierarztpraxis am Durchblick",
   "stadt": "muenchen",
   "web": "https://tierarztpraxis-am-durchblick.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-10-25"
  },
  {
   "name": "Tierarztpraxis Hadern",
   "stadt": "muenchen",
   "web": "https://www.tierarzt-hadern.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-10-25"
  },
  {
   "name": "Tierarztpraxis Moosach",
   "stadt": "muenchen",
   "web": "https://tierarzt-muenchen-moosach.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-10-25"
  },
  {
   "name": "Tierarztpraxis Solln",
   "stadt": "muenchen",
   "web": "https://www.tierarztpraxis-solln.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-10-25"
  },
  {
   "name": "Tiergesundheitszentrum München",
   "stadt": "muenchen",
   "web": "https://www.tgz-muenchen.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-10-25"
  },
  {
   "name": "Tierrettung",
   "stadt": "muenchen",
   "web": "https://www.tierrettungmuenchen.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-10-25"
  },
  {
   "name": "Tierzahn Zentrum",
   "stadt": "muenchen",
   "web": "https://tierzahnzentrum.com/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-10-25"
  },
  {
   "name": "Zentrum für Kleintiermedizin München",
   "stadt": "muenchen",
   "web": "https://www.zk-muc.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-10-25"
  }
 ]
};
