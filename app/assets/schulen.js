// Hundeschulen-Verzeichnis (Community, Reiter „Schulen“). Erzeugt von scripts/verzeichnis-bauen.mjs aus OpenStreetMap, nicht von Hand.
// Ein Eintrag zählt nur mit allen fünf Feldern, sonst zeigt ihn die App nicht:
//   { name: "…", stadt: "muenchen", ort: "Stadtteil (nur wenn in OSM eingetragen)", web: "https://…",
//     quelle: "OpenStreetMap-Mitwirkende (ODbL)", geprueft: "JJJJ-MM-TT" }
// Nur öffentliche Geschäftsdaten: der Name, unter dem die Schule öffentlich auftritt, Ort und Webseite. Keine Telefonnummern,
// keine Öffnungszeiten, keine Fotos, keine Bewertung, keine Wörter wie „beste“ oder „empfohlen“. Aufgenommen wird nur,
// wessen Webseite am Prüftag über https antwortet. Felix am 25.10.2026: Nennung ohne Einwilligung, mit Opt-out; die App
// sagt unter jeder Liste, wie ein Betrieb herauskommt, und ein Widerspruch steht in data/verzeichnis-raus.json.
// Stand 2026-11-23: 15 Städte aus OpenStreetMap, zuletzt Berlin, je Eintrag eine erreichbare https-Webseite (scripts/verzeichnis-bauen.mjs).
window.SCHULEN = {
 "eintraege": [
  {
   "name": "Hundezentrum, Easylearning",
   "stadt": "augsburg",
   "web": "https://hundeschule-easylearning.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Lechpfoten",
   "stadt": "augsburg",
   "web": "https://www.lechpfoten.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "HSV Plänterwald-Berlin e.V.",
   "stadt": "berlin",
   "web": "https://hsv-plaenterwald.jimdofree.com/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Hundeschule GREH",
   "stadt": "berlin",
   "ort": "Tempelhof",
   "web": "https://www.greh.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Soul Bits",
   "stadt": "berlin",
   "ort": "Friedenau",
   "web": "https://www.soul-bits.dog/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "DogsAid",
   "stadt": "bochum",
   "web": "https://dogsaid.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "PottDogs, Hundeschule Bochum, Hundetraining tief im Westen",
   "stadt": "bochum",
   "web": "https://www.pottdogs.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Bremer Wolf",
   "stadt": "bremen",
   "web": "https://bremer-wolf.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Hundeplatz Meinert-Löffler-Straße",
   "stadt": "bremen",
   "web": "https://hundeschule-viacanis.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Hundeschule Teamtraining",
   "stadt": "bremen",
   "web": "https://teamtraining-bremen.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Die Räuberhunde",
   "stadt": "dortmund",
   "web": "https://www.raeuberhunde.com/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Hundefreunde Waldesruh",
   "stadt": "dortmund",
   "web": "https://hundefreunde-waldesruh.com/Blog/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Hundesportverein Dresden-Neustadt",
   "stadt": "dresden",
   "web": "https://www.dresden-hundesport.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Der Hundetyp, Hundeschule Hamburg",
   "stadt": "hamburg",
   "web": "https://www.der-hundetyp.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Elbrudel",
   "stadt": "hamburg",
   "web": "https://elbrudel.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Retrievertreff-Flughunde",
   "stadt": "hamburg",
   "web": "https://retrievertreff-flughunde.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "TherapiePfoten",
   "stadt": "hamburg",
   "web": "https://www.therapiepfoten.de/home",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Verein für Deutsche Schäferhunde, Ortsgruppe Hamburg-Walddörfer",
   "stadt": "hamburg",
   "web": "https://www.schaeferhunde.de/ortsgruppen/og-hamburg-walddoerfer-e-v_34",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Erster Deutscher Polizei-Hunde-Verein e.V. (PHV)",
   "stadt": "karlsruhe",
   "web": "https://phv-karlsruhe.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Frei Schnauze",
   "stadt": "karlsruhe",
   "web": "https://freischnauze-seminarium.jimdoweb.com/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Hunderanch Leinenlos",
   "stadt": "karlsruhe",
   "web": "https://hunderanch-leinenlos.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Vivipet",
   "stadt": "koeln",
   "web": "https://hundeschule-koeln.com/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Hundeschule Yumeico",
   "stadt": "leipzig",
   "web": "https://www.hundeschule-yumeico.de/start.php",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Hund und Sport Mannheim 2011 e. V.",
   "stadt": "mannheim",
   "web": "https://www.hundundsport.com/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Verein für Hundesport Mannheim-Seckenheim",
   "stadt": "mannheim",
   "web": "https://vfh-seckenheim.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Hunde Club Hardt e.V.",
   "stadt": "moenchengladbach",
   "web": "https://hunde-club-hardt.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Hundeschule DogHarmony",
   "stadt": "moenchengladbach",
   "web": "https://dogharmony.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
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
  },
  {
   "name": "DOGS Training",
   "stadt": "nuernberg",
   "web": "https://www.dogs-training.eu/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Agility-Platz",
   "stadt": "stuttgart",
   "web": "https://www.stuttgarter-hundeverein.de/home.html",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Boxer-Klub e.V. Gruppe Stuttgart",
   "stadt": "stuttgart",
   "web": "https://www.bk-stuttgart.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Die Hundeversteher",
   "stadt": "stuttgart",
   "web": "https://diehundeversteher.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Hundeschule Stuttgart",
   "stadt": "stuttgart",
   "web": "https://hundeschule-stuttgart.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  }
 ]
};
