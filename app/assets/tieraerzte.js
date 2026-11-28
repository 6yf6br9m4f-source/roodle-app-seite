// Tierärzte-Verzeichnis (Community, Reiter „Anlaufstellen“, unter den Tierheimen). Erzeugt von scripts/verzeichnis-bauen.mjs aus OpenStreetMap, nicht von Hand.
// Ein Eintrag zählt nur mit allen fünf Feldern, sonst zeigt ihn die App nicht:
//   { name: "…", stadt: "muenchen", ort: "Stadtteil (nur wenn in OSM eingetragen)", web: "https://…",
//     quelle: "OpenStreetMap-Mitwirkende (ODbL)", geprueft: "JJJJ-MM-TT" }
// Nur öffentliche Geschäftsdaten: der Name, unter dem die Praxis öffentlich auftritt, Ort und Webseite. Keine Telefonnummern,
// keine Öffnungszeiten, keine Fotos, keine Bewertung, keine Wörter wie „beste“ oder „empfohlen“. Aufgenommen wird nur,
// wessen Webseite am Prüftag über https antwortet. Felix am 25.10.2026: Nennung ohne Einwilligung, mit Opt-out; die App
// sagt unter jeder Liste, wie ein Betrieb herauskommt, und ein Widerspruch steht in data/verzeichnis-raus.json.
// Praxen, die den Namen einer Person tragen (Titel oder data/verzeichnis-personen.json), stehen nicht darin.
// Stand 2026-11-23: 24 Städte aus OpenStreetMap, zuletzt Berlin, je Eintrag eine erreichbare https-Webseite (scripts/verzeichnis-bauen.mjs).
window.TIERAERZTE = {
 "eintraege": [
  {
   "name": "AniCura",
   "stadt": "augsburg",
   "web": "https://www.anicura.de/standorte/kleintierspezialisten-augsburg/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierärztliche Fachpraxis am Klinkerberg",
   "stadt": "augsburg",
   "web": "https://www.anicura.de/standorte/tierarztliche-fachpraxis-am-klinkerberg/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis Bergheim",
   "stadt": "augsburg",
   "ort": "Bergheim",
   "web": "https://www.tierarztpraxis-bergheim.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis Friedberg-Hochzoll",
   "stadt": "augsburg",
   "web": "https://www.tierarztpraxis-friedberg-hochzoll.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "4 Pfoten",
   "stadt": "berlin",
   "web": "https://www.praxis4pfoten.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Am Schlosspark",
   "stadt": "berlin",
   "web": "https://tierarzt-schlosspark.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Berliner Tierarztpraxis",
   "stadt": "berlin",
   "ort": "Wilmersdorf",
   "web": "https://www.berliner-tierarztpraxis.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Das Veterinärmedizinische Zentrum Berlin",
   "stadt": "berlin",
   "web": "https://www.vetzentrum-berlin.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Flidais",
   "stadt": "berlin",
   "web": "https://www.flidais-vet.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Haveldüne",
   "stadt": "berlin",
   "web": "https://www.tierarztpraxis-havelduene.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Klein- und Heimtierklinik",
   "stadt": "berlin",
   "ort": "Zehlendorf",
   "web": "https://www.vetmed.fu-berlin.de/einrichtungen/kliniken/we20/index.html",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Kleintierarztpraxis Berlin Kaulsdorf",
   "stadt": "berlin",
   "ort": "Kaulsdorf",
   "web": "https://tierarzt-kaulsdorf.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Kleintierkardiologie Tempelhof",
   "stadt": "berlin",
   "ort": "Tempelhof",
   "web": "https://www.kardiobewegt.berlin/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Kleintierpraxis Kladow",
   "stadt": "berlin",
   "web": "https://www.kleintierpraxis-kladow.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Medivet Berlin Pankow",
   "stadt": "berlin",
   "ort": "Französisch Buchholz",
   "web": "https://www.medivetgroup.com/de-de/tierarzt/berlin-pankow/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "neko Tiergesundheit",
   "stadt": "berlin",
   "web": "https://www.neko-tiergesundheit.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Praxis für Tierzahnheilkunde",
   "stadt": "berlin",
   "web": "https://rux.vet/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Praxis im Märchenviertel",
   "stadt": "berlin",
   "web": "https://www.tierpraxis-rudelt.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Praxis Tierzuliebe",
   "stadt": "berlin",
   "web": "https://tierarztinberlin.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierärzliche Praxis am Lützowufer",
   "stadt": "berlin",
   "ort": "Tiergarten",
   "web": "https://www.vet-berlin.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarzt Bello & Co.",
   "stadt": "berlin",
   "web": "https://belloundco.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierärztliche Gemeinschaftspraxis",
   "stadt": "berlin",
   "ort": "Wilmersdorf",
   "web": "https://www.tierarztpraxis-berlin.net/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierärztliche Klinik für Kleintiere",
   "stadt": "berlin",
   "ort": "Marzahn",
   "web": "https://www.tierklinik-in-berlin.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis & Katzenbetreuung am Botanischen Garten",
   "stadt": "berlin",
   "web": "https://www.tierarztpraxis-botanischergarten.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis Alt-Buch",
   "stadt": "berlin",
   "web": "https://www.tierarztpraxis-alt-buch.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis am Amalienpark",
   "stadt": "berlin",
   "web": "https://www.tierarztpraxis-amalienpark.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis am Burgerpark",
   "stadt": "berlin",
   "ort": "Pankow",
   "web": "https://tierarzt-pankow.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis am Hermannplatz",
   "stadt": "berlin",
   "web": "https://www.tierarztpraxis-am-hermannplatz.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis am Lietzenseepark",
   "stadt": "berlin",
   "web": "https://tierarztpraxis-am-lietzenseepark.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis am Nollendorfplatz",
   "stadt": "berlin",
   "ort": "Schöneberg",
   "web": "https://hund-katze-vogel.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis am Schlachtensee",
   "stadt": "berlin",
   "ort": "Schlachtensee",
   "web": "https://www.tierarztpraxis-am-schlachtensee.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis am Südkreuz",
   "stadt": "berlin",
   "ort": "Schöneberg",
   "web": "https://www.tierarztpraxis-am-suedkreuz.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis am Urbanhafen",
   "stadt": "berlin",
   "web": "https://www.tierarztpraxis-am-urbanhafen.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis am Velodrom",
   "stadt": "berlin",
   "ort": "Prenzlauer Berg",
   "web": "https://tierarztpraxis-am-velodrom.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis am Wasserturm",
   "stadt": "berlin",
   "web": "https://www.tierarztpraxis-wasserturm.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis Am Westend",
   "stadt": "berlin",
   "web": "https://www.tierarztamwestend.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis am Wildrosengehölz",
   "stadt": "berlin",
   "web": "https://www.tierarztpraxis-mahlsdorf.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis an den Allee-Arcaden",
   "stadt": "berlin",
   "ort": "Prenzlauer Berg",
   "web": "https://www.tierarztpraxis-allee-arcaden.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis Friedrichshain",
   "stadt": "berlin",
   "web": "https://www.tierarztpraxis-friedrichshain.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis Gasteiner Straße",
   "stadt": "berlin",
   "ort": "Wilmersdorf",
   "web": "https://tierarztpraxis-gasteiner-strasse.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis im Komponistenviertel",
   "stadt": "berlin",
   "web": "https://www.tierarztpraxis-peters-weissensee.de/de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis Kaulsdorf-Süd",
   "stadt": "berlin",
   "web": "https://tierarztpraxis-kaulsdorf-sued.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis Lankwitz",
   "stadt": "berlin",
   "web": "https://www.tierarztpraxis-lankwitz.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis Oldenburger Straße",
   "stadt": "berlin",
   "web": "https://www.tierarztpraxis-oldenburger-strasse.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis Sonnenallee",
   "stadt": "berlin",
   "ort": "Neukölln",
   "web": "https://www.tierarztpraxis-sonnenallee.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "TiergesundheitsTeam Berlin",
   "stadt": "berlin",
   "ort": "Tegel",
   "web": "https://www.tieraerztin-berlin.com/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tiergesundheitszentrum Pankow",
   "stadt": "berlin",
   "web": "https://tgz-pankow.vet/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Wolf & Tiger",
   "stadt": "berlin",
   "ort": "Friedenau",
   "web": "https://www.wolfandtiger.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Kleintierpraxis Lechtermanns Hof",
   "stadt": "bielefeld",
   "web": "https://www.kleintierpraxis-lechtermannshof.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Kleintierpraxis Theesen",
   "stadt": "bielefeld",
   "web": "https://www.kleintierpraxis-theesen.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "VetPraxis West",
   "stadt": "bielefeld",
   "web": "https://www.vetpraxis-west.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Felmo",
   "stadt": "bochum",
   "web": "https://felmo.de/tierarzt/bochum",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis Bonn-Lengsdorf",
   "stadt": "bonn",
   "web": "https://www.tierarztpraxis-lengsdorf.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Kleintierklinik Bremen",
   "stadt": "bremen",
   "web": "https://kleintierklinik-bremen.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Kleintierpraxis",
   "stadt": "bremen",
   "web": "https://www.kleintierpraxis7.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Kleintierpraxis Hastedt",
   "stadt": "bremen",
   "web": "https://www.kleintierpraxis-hastedt.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "SmartVet Tierarztpraxis",
   "stadt": "bremen",
   "web": "https://smartvet.de/de/praxisdetail/praxis/TierarztpraxisBremen.html",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis im Steintor",
   "stadt": "bremen",
   "web": "https://www.tierarztpraxis-steintor.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis Schwachhausen",
   "stadt": "bremen",
   "web": "https://tierarztpraxis-schwachhausen.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis Vegesack",
   "stadt": "bremen",
   "web": "https://www.tierarztpraxis-vegesack.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierärztliche Praxis für Kleintiere Scharnhorst GmbH",
   "stadt": "dortmund",
   "web": "https://www.petdoc.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis am Dorney",
   "stadt": "dortmund",
   "web": "https://www.praxis-am-dorney.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Kleintierpraxis Bühlau",
   "stadt": "dresden",
   "web": "https://kleintierpraxis-buehlau.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis Dresden Coschütz",
   "stadt": "dresden",
   "web": "https://www.tierarztpraxis-dresden-coschuetz.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis Dresden Neustadt",
   "stadt": "dresden",
   "web": "https://tierarztpraxis-dresden-neustadt.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis Langebrück",
   "stadt": "dresden",
   "web": "https://www.tierarztpraxis-ehrlich.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "filu",
   "stadt": "duesseldorf",
   "web": "https://www.filu.vet/standorte/dusseldorf",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierärztliche Klinik für Kleintiere",
   "stadt": "duesseldorf",
   "web": "https://tierklinikduesseldorf.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis am Spichernplatz",
   "stadt": "duesseldorf",
   "web": "https://tierarztpraxis-spichernplatz.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis Benrath",
   "stadt": "duesseldorf",
   "web": "https://www.anicura.de/benrath/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis Herzogstraße",
   "stadt": "duesseldorf",
   "web": "https://www.fachtierarztpraxis-duesseldorf.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Kleintier Klinik",
   "stadt": "frankfurt-am-main",
   "web": "https://www.tierklinik-bockenheim.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Mainvet",
   "stadt": "frankfurt-am-main",
   "web": "https://mainvet.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierärztliches Orthopädie Team Frankfurt",
   "stadt": "frankfurt-am-main",
   "web": "https://www.tierorthopaedie-frankfurt.de/de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierklinik Kalbach, Fachklinik für Kleintiere Frankfurt",
   "stadt": "frankfurt-am-main",
   "web": "https://www.tierklinik-kalbach.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "SmartVet Tierarztpraxis",
   "stadt": "gelsenkirchen",
   "web": "https://www.smartvet.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis Hassel",
   "stadt": "gelsenkirchen",
   "web": "https://tierarztpraxis-hassel.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "AniCura Hamburg Niendorf",
   "stadt": "hamburg",
   "ort": "Niendorf",
   "web": "https://www.anicura.de/standorte/hamburg-niendorf/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "AniCura Tierärztliche Spezialisten Hamburg GmbH",
   "stadt": "hamburg",
   "web": "https://www.anicura.de/standorte/tierarztliche-spezialisten-hamburg/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Die Tierärzte Am Grandweg",
   "stadt": "hamburg",
   "web": "https://www.tieraerztegmbh-hamburg.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "filu",
   "stadt": "hamburg",
   "web": "https://www.filu.vet/standorte/hamburg",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Kleintierpraxis Beethovenstraße",
   "stadt": "hamburg",
   "web": "https://www.tierarzt-beethovenstrasse.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Kleintierpraxis Blankenese",
   "stadt": "hamburg",
   "web": "https://kleintierpraxis-blankenese.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Kleintierpraxis Nienstedten",
   "stadt": "hamburg",
   "web": "https://www.kleintierpraxis-nienstedten.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Kleintierpraxis Stellingen",
   "stadt": "hamburg",
   "web": "https://www.kleintierpraxis-stellingen.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Klinikorientierte Tierärztliche Praxis",
   "stadt": "hamburg",
   "web": "https://tierarzthh.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Kompetenzzentrum Kleintiermedizin",
   "stadt": "hamburg",
   "web": "https://www.kompetenzzentrum-kleintiermedizin.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Medivet",
   "stadt": "hamburg",
   "web": "https://www.medivetgroup.com/de-de/tierarzt/stellingen/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "MediVet Tierarztpraxis Bergedorf",
   "stadt": "hamburg",
   "web": "https://www.medivetgroup.com/de-de/tierarzt/bergedorf/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "SmartVet Tierarztpraxis",
   "stadt": "hamburg",
   "ort": "Farmsen-Berne",
   "web": "https://www.smartvet.de/de/praxisdetail/praxis/TierarztpraxisHamburg-Farmsen.html",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarzt am Volkspark",
   "stadt": "hamburg",
   "web": "https://www.tierarzt-am-volkspark.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarzt ins Haus",
   "stadt": "hamburg",
   "web": "https://www.tierarzt-ins-haus.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarzt Langenhorn",
   "stadt": "hamburg",
   "web": "https://www.tierarzt-langenhorn.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierärztliche Gemeinschaftspraxis Altona",
   "stadt": "hamburg",
   "web": "https://www.tierarzt-hh-altona.de/de",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis Am Eichtalpark",
   "stadt": "hamburg",
   "web": "https://www.tierarztpraxis-wandsbek.de/de",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis ElbVet Hamburg",
   "stadt": "hamburg",
   "web": "https://www.elbvet-hamburg.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis Hamburg Berne",
   "stadt": "hamburg",
   "web": "https://www.tierarzt-hamburg-berne.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis Hamburg Horn",
   "stadt": "hamburg",
   "web": "https://www.tierarzt-hamburg-horn.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis U Lutterothstraße",
   "stadt": "hamburg",
   "web": "https://www.tierarzt-stellingen.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierklinik im Alstertal",
   "stadt": "hamburg",
   "web": "https://www.tierklinik-im-alstertal.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "VetZentrum HafenCity",
   "stadt": "hamburg",
   "web": "https://www.tierzahnheilkunde-hamburg.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "AniCura Kleintierklinik Hannover",
   "stadt": "hannover",
   "web": "https://www.anicura.de/standorte/anicura-hannover/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "filu",
   "stadt": "hannover",
   "web": "https://www.filu.vet/standorte/hannover-list",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Kleintierpraxis am Kleinen Hillen",
   "stadt": "hannover",
   "web": "https://www.tierarzt-am-kleinen-hillen.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Kleintierpraxis Am Rotdorn",
   "stadt": "hannover",
   "web": "https://hannover-tieraerzte.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Kleintierpraxis Herrenhausen",
   "stadt": "hannover",
   "web": "https://www.kleintierpraxis-herrenhausen.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "SmartVet Tierarztpraxis",
   "stadt": "hannover",
   "web": "https://www.smartvet.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis Alt-Bemerode",
   "stadt": "hannover",
   "web": "https://www.tierarzt-bemerode.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis Hannover-West",
   "stadt": "hannover",
   "web": "https://www.tierarztpraxis-hannover-west.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tiergesundheitszentrum List",
   "stadt": "hannover",
   "web": "https://tgz-list.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierpraxis im Zooviertel",
   "stadt": "hannover",
   "web": "https://tierpraxis.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Kleintierpraxis Karlsruhe",
   "stadt": "karlsruhe",
   "web": "https://kleintierpraxiskarlsruhe.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Braunsfeldklinik / Tierärztliche Klinik für Kleintiere",
   "stadt": "koeln",
   "web": "https://www.vetzentrum-koeln.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Filu",
   "stadt": "koeln",
   "web": "https://www.filu.vet/standorte/koeln",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierärztliche Gemeinschaftspraxis",
   "stadt": "koeln",
   "web": "https://tierarztpraxis-koeln-dellbrueck.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierärztliche Gemeinschaftspraxis an der Kapelle",
   "stadt": "koeln",
   "web": "https://tieraerztekoeln.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis am Gotenring",
   "stadt": "koeln",
   "web": "https://kleintierpraxiswilms.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis Am Nippeser Tälchen",
   "stadt": "koeln",
   "web": "https://www.vet-nippes.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis an den Poller Wiesen",
   "stadt": "koeln",
   "web": "https://tierarztpraxis-poll.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis Weidenpesch",
   "stadt": "koeln",
   "web": "https://tierarztpraxis-weidenpesch.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Kleintierpraxis Leipzig-Schönefeld",
   "stadt": "leipzig",
   "web": "https://www.tierpraxis-leipzig.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Mitteldeutsches Kompetenzzentrum für Kleintiere",
   "stadt": "leipzig",
   "web": "https://www.mkk-leipzig.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Praxis Yumeico",
   "stadt": "leipzig",
   "web": "https://www.tierarztpraxis-yumeico.de/praxis.php",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierärztliche Gemeinschaftspraxis Kolonnadenviertel",
   "stadt": "leipzig",
   "web": "https://www.tierarztpraxis-kolonnadenviertel.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis am Adler",
   "stadt": "leipzig",
   "web": "https://wp.tierarzt-am-adler.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis am Kirschberg",
   "stadt": "leipzig",
   "web": "https://tierarztpraxis-am-kirschberg.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis Leutzsch",
   "stadt": "leipzig",
   "ort": "Leutzsch",
   "web": "https://tierarztpraxis-leutzsch.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis Reudnitz",
   "stadt": "leipzig",
   "web": "https://www.tierarztpraxis-reudnitz.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis Stötteritz",
   "stadt": "leipzig",
   "web": "https://www.tierarztpraxis-stoetteritz.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tieraztpraxis",
   "stadt": "leipzig",
   "ort": "Grünau",
   "web": "https://tierarzt-leipzig-gruenau.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tiergesundheitszentrum Leipzig-Nord",
   "stadt": "leipzig",
   "web": "https://tgz-leipzig.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "SmartVet Tierarztpraxis",
   "stadt": "mannheim",
   "web": "https://www.smartvet.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierärztliche Gemeinschaftspraxis Mannheim-Schönau",
   "stadt": "mannheim",
   "web": "https://tierarzt-mannheim.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "AniCura Bökelberg",
   "stadt": "moenchengladbach",
   "web": "https://www.anicura.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Kleintierpraxis Giesenkirchen",
   "stadt": "moenchengladbach",
   "web": "https://kleintierpraxis-giesenkirchen.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierärztliche Kleintierklinik Mönchengladbach-Venn",
   "stadt": "moenchengladbach",
   "web": "https://www.anicura.de/moenchengladbach-venn/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis Holt",
   "stadt": "moenchengladbach",
   "web": "https://www.fachtierarztpraxis-holt.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tiergesundheitszentrum Mönchengladbach",
   "stadt": "moenchengladbach",
   "web": "https://www.tierarzt-mg.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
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
  },
  {
   "name": "Smart Vet",
   "stadt": "muenster",
   "web": "https://www.smartvet.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierärztliche Praxis am Wienburgpark",
   "stadt": "muenster",
   "web": "https://www.tierarzt-partale.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierarztpraxis am Waldbach",
   "stadt": "muenster",
   "web": "https://tierarztpraxis-waldbach.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "SmartVet",
   "stadt": "nuernberg",
   "web": "https://www.smartvet.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierärzte am Nordring",
   "stadt": "nuernberg",
   "web": "https://www.tierkliniknuernberg.com/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierärztliche Klinik Nürnberg Hafen",
   "stadt": "nuernberg",
   "web": "https://www.tierklinik-nbg.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierärztliche Praxis",
   "stadt": "nuernberg",
   "web": "https://www.tierarzt-bollwein.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierklink am Stadtpark GmbH",
   "stadt": "nuernberg",
   "web": "https://nuernberger-tierklinik.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "TierStadt",
   "stadt": "nuernberg",
   "web": "https://tierstadt.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Kleintierpraxis am Haigst",
   "stadt": "stuttgart",
   "web": "https://kleintierpraxisamhaigst.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Kleintierpraxis Möhringen",
   "stadt": "stuttgart",
   "web": "https://www.kleintierpraxis-moehringen.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierklinik Stuttgart Plieningen",
   "stadt": "stuttgart",
   "web": "https://www.tierklinik-stuttgart.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "AniCura",
   "stadt": "wiesbaden",
   "web": "https://www.anicura.de/standorte/wiesbaden-schierstein/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "SmartVet Tierarztpraxis",
   "stadt": "wiesbaden",
   "web": "https://smartvet.de/de/praxisdetail/praxis/TierarztpraxisWiesbaden.html",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tiergesundheitszentrum Wiesbaden-Bierstadt",
   "stadt": "wiesbaden",
   "web": "https://www.tiergesundheitszentrum-wiesbaden.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierärztliche Praxis für Kleintiere am Katernberg",
   "stadt": "wuppertal",
   "web": "https://tierarzt-wuppertal.vet/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  },
  {
   "name": "Tierärztliche Praxis Wuppertal UG",
   "stadt": "wuppertal",
   "web": "https://tierarztpraxis-wuppertal-ug.de/",
   "quelle": "OpenStreetMap-Mitwirkende (ODbL)",
   "geprueft": "2026-11-23"
  }
 ]
};
