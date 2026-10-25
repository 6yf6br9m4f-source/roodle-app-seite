/* staedte.js - das Städte-Register.
 *
 * Synchron eingebunden (vor app.js), weil das Onboarding die Viertel-Liste beim
 * ERSTEN Render braucht. Deshalb steht hier nur, was klein ist: Name, Viertel,
 * Zonen und die Luftlinien-Tabelle. Alles Große - die Gassirunden mit ihrer
 * Geometrie, die Beispiel-Profile, die eingebackene Karte - liegt pro Stadt in
 * eigenen Dateien und wird erst geholt, wenn die Stadt wirklich gewählt ist.
 *
 * viertelXY ist KEIN Koordinatensystem, sondern eine grobe Kilometer-Tabelle
 * relativ zum ersten Viertel der jeweiligen Stadt. Daraus entstehen die „ca. X km"
 * zwischen zwei Vierteln - Luftlinie, nie eine gemessene Strecke.
 *
 * WOHER DIE DATEN KOMMEN:
 *   · München ist von Hand kuratiert (die Viertel, die Menschen hier sagen) und
 *     bleibt es - die generierte Liste kennt Glockenbach und Neuhausen nicht, und
 *     bestehende Profile dürfen ihr Viertel nicht verlieren.
 *   · Alle anderen Städte kommen aus OpenStreetMap (place=suburb), erzeugt von
 *     scripts/stadt-bauen.mjs: die zwölf dem Stadtmittelpunkt nächstgelegenen
 *     Stadtteile, Entfernungen aus den echten Koordinaten GERECHNET.
 *   Nicht generiert werden Ortshinweise zu Gassirunden - die sind recherchiertes
 *   Ortswissen und lassen sich nicht ableiten. Wo keiner belegt ist, steht keiner.
 *
 * NICHT VON HAND ÄNDERN: neu erzeugen mit
 *   node scripts/stadt-bauen.mjs viertel --alle && node scripts/stadt-bauen.mjs schreiben
 */
window.STAEDTE = {
 "muenchen": {
  "name": "München",
  "viertel": [
   "Glockenbach",
   "Isarvorstadt",
   "Maxvorstadt",
   "Schwabing",
   "Haidhausen",
   "Au",
   "Giesing",
   "Sendling",
   "Neuhausen",
   "Bogenhausen",
   "Thalkirchen",
   "Ramersdorf",
   "Messestadt Riem",
   "Pasing",
   "Lochhausen",
   "Nymphenburg",
   "Moosach",
   "Milbertshofen"
  ],
  "zone": {
   "Glockenbach": "zentrum",
   "Isarvorstadt": "zentrum",
   "Sendling": "zentrum",
   "Maxvorstadt": "nord",
   "Schwabing": "nord",
   "Neuhausen": "nord",
   "Haidhausen": "isar-ost",
   "Au": "isar-ost",
   "Giesing": "isar-ost",
   "Bogenhausen": "isar-ost",
   "Thalkirchen": "sued",
   "Ramersdorf": "ost",
   "Messestadt Riem": "ost",
   "Pasing": "west",
   "Lochhausen": "west",
   "Nymphenburg": "west",
   "Moosach": "nord",
   "Milbertshofen": "nord"
  },
  "viertelXY": {
   "Glockenbach": [
    0,
    0
   ],
   "Isarvorstadt": [
    0.2,
    0.3
   ],
   "Maxvorstadt": [
    -0.6,
    2.6
   ],
   "Schwabing": [
    1.4,
    4.6
   ],
   "Haidhausen": [
    2.3,
    0.5
   ],
   "Au": [
    1.1,
    -0.3
   ],
   "Giesing": [
    0.4,
    -1.9
   ],
   "Sendling": [
    -2.3,
    -1.1
   ],
   "Neuhausen": [
    -2.9,
    2.9
   ],
   "Bogenhausen": [
    3.3,
    1.9
   ],
   "Thalkirchen": [
    -1.8,
    -2.9
   ],
   "Ramersdorf": [
    3.3,
    -1.6
   ],
   "Messestadt Riem": [
    8.9,
    0.2
   ],
   "Pasing": [
    -8.2,
    2.2
   ],
   "Lochhausen": [
    -12.2,
    5.8
   ],
   "Nymphenburg": [
    -4.5,
    3.3
   ],
   "Moosach": [
    -4.5,
    5.8
   ],
   "Milbertshofen": [
    0.3,
    6.1
   ]
  },
  "runden": 15
 },
 "passau": {
  "name": "Passau",
  "viertel": [
   "Altstadt",
   "Innstadt",
   "Ilzstadt",
   "Hacklberg",
   "Hals",
   "Grubweg",
   "Lindau",
   "Haidenhof",
   "Maierhof",
   "Auerbach",
   "Kohlbruck",
   "Thann"
  ],
  "zone": {
   "Altstadt": "zentrum",
   "Innstadt": "zentrum",
   "Ilzstadt": "zentrum",
   "Hacklberg": "zentrum",
   "Hals": "zentrum",
   "Grubweg": "ost",
   "Lindau": "ost",
   "Haidenhof": "west",
   "Maierhof": "west",
   "Auerbach": "west",
   "Kohlbruck": "west",
   "Thann": "west"
  },
  "viertelXY": {
   "Altstadt": [
    0,
    0
   ],
   "Innstadt": [
    0.1,
    -0.5
   ],
   "Ilzstadt": [
    0.8,
    0.2
   ],
   "Hacklberg": [
    -1.8,
    0.4
   ],
   "Hals": [
    -0.2,
    1.7
   ],
   "Grubweg": [
    1.3,
    1.2
   ],
   "Lindau": [
    2.4,
    1
   ],
   "Haidenhof": [
    -2.9,
    -1.3
   ],
   "Maierhof": [
    -3.8,
    0.6
   ],
   "Auerbach": [
    -4,
    -1
   ],
   "Kohlbruck": [
    -4,
    -2.3
   ],
   "Thann": [
    -5,
    0.5
   ]
  },
  "mitte": [
   48.5748,
   13.461
  ],
  "runden": 3
 },
 "berlin": {
  "name": "Berlin",
  "viertel": [
   "Mitte",
   "Kreuzberg",
   "Tiergarten",
   "Prenzlauer Berg",
   "Hansaviertel",
   "Friedrichshain",
   "Gesundbrunnen",
   "Moabit",
   "Wedding",
   "Schöneberg",
   "Neukölln",
   "Alt-Treptow"
  ],
  "zone": {
   "Mitte": "zentrum",
   "Kreuzberg": "sued",
   "Tiergarten": "west",
   "Prenzlauer Berg": "ost",
   "Hansaviertel": "west",
   "Friedrichshain": "ost",
   "Gesundbrunnen": "nord",
   "Moabit": "west",
   "Wedding": "west",
   "Schöneberg": "west",
   "Neukölln": "ost",
   "Alt-Treptow": "ost"
  },
  "viertelXY": {
   "Mitte": [
    0,
    0
   ],
   "Kreuzberg": [
    0.5,
    -2.3
   ],
   "Tiergarten": [
    -3.2,
    -0.9
   ],
   "Prenzlauer Berg": [
    1.7,
    2.4
   ],
   "Hansaviertel": [
    -4.2,
    0.1
   ],
   "Friedrichshain": [
    3.1,
    -0.6
   ],
   "Gesundbrunnen": [
    -1.3,
    3.7
   ],
   "Moabit": [
    -4.2,
    1.4
   ],
   "Wedding": [
    -3.8,
    3.5
   ],
   "Schöneberg": [
    -3.3,
    -4
   ],
   "Neukölln": [
    2.1,
    -4.1
   ],
   "Alt-Treptow": [
    3.8,
    -2.8
   ]
  },
  "mitte": [
   52.5174,
   13.3951
  ],
  "runden": 7
 },
 "hamburg": {
  "name": "Hamburg",
  "viertel": [
   "HafenCity",
   "St. Georg",
   "Neustadt",
   "Hammerbrook",
   "Borgfelde",
   "Rotherbaum",
   "Kleiner Grasbrook",
   "Uhlenhorst",
   "St. Pauli",
   "Sternschanze",
   "Rothenburgsort",
   "Steinwerder"
  ],
  "zone": {
   "HafenCity": "zentrum",
   "St. Georg": "zentrum",
   "Neustadt": "west",
   "Hammerbrook": "ost",
   "Borgfelde": "ost",
   "Rotherbaum": "nord",
   "Kleiner Grasbrook": "sued",
   "Uhlenhorst": "nord",
   "St. Pauli": "west",
   "Sternschanze": "west",
   "Rothenburgsort": "ost",
   "Steinwerder": "west"
  },
  "viertelXY": {
   "HafenCity": [
    0,
    0
   ],
   "St. Georg": [
    1.2,
    1.6
   ],
   "Neustadt": [
    -1.1,
    0.8
   ],
   "Hammerbrook": [
    2,
    0.4
   ],
   "Borgfelde": [
    2.5,
    1.3
   ],
   "Rotherbaum": [
    -0.6,
    2.8
   ],
   "Kleiner Grasbrook": [
    0.1,
    -1.6
   ],
   "Uhlenhorst": [
    1.1,
    3.2
   ],
   "St. Pauli": [
    -2.4,
    1.2
   ],
   "Sternschanze": [
    -2.2,
    2.1
   ],
   "Rothenburgsort": [
    2.7,
    -0.9
   ],
   "Steinwerder": [
    -2.3,
    -0.4
   ]
  },
  "mitte": [
   53.5502,
   10.0013
  ],
  "runden": 7
 },
 "koeln": {
  "name": "Köln",
  "viertel": [
   "Deutz",
   "Südstadt",
   "Nippes",
   "Humboldt",
   "Kalk",
   "Ehrenfeld",
   "Riehl",
   "Bayenthal",
   "Sülz",
   "Lindenthal",
   "Neuehrenfeld",
   "Zollstock"
  ],
  "zone": {
   "Deutz": "zentrum",
   "Südstadt": "sued",
   "Nippes": "nord",
   "Humboldt": "ost",
   "Kalk": "ost",
   "Ehrenfeld": "west",
   "Riehl": "nord",
   "Bayenthal": "sued",
   "Sülz": "west",
   "Lindenthal": "west",
   "Neuehrenfeld": "west",
   "Zollstock": "sued"
  },
  "viertelXY": {
   "Deutz": [
    0,
    0
   ],
   "Südstadt": [
    -0.9,
    -2.1
   ],
   "Nippes": [
    -1.3,
    3
   ],
   "Humboldt": [
    1.9,
    -0.7
   ],
   "Kalk": [
    2.1,
    0.3
   ],
   "Ehrenfeld": [
    -3.7,
    1.3
   ],
   "Riehl": [
    0.3,
    3
   ],
   "Bayenthal": [
    -0.3,
    -2.9
   ],
   "Sülz": [
    -3.4,
    -2
   ],
   "Lindenthal": [
    -4.1,
    -0.8
   ],
   "Neuehrenfeld": [
    -3.4,
    2.4
   ],
   "Zollstock": [
    -2.2,
    -3
   ]
  },
  "mitte": [
   50.9384,
   6.96
  ],
  "runden": 7
 },
 "frankfurt-am-main": {
  "name": "Frankfurt am Main",
  "viertel": [
   "Altstadt",
   "Bahnhofsviertel",
   "Sachsenhausen",
   "Ostend",
   "Nordend West",
   "Nordend Ost",
   "Gutleutviertel",
   "Gallus",
   "Bockenheim",
   "Bornheim",
   "Oberrad",
   "Dornbusch"
  ],
  "zone": {
   "Altstadt": "zentrum",
   "Bahnhofsviertel": "zentrum",
   "Sachsenhausen": "sued",
   "Ostend": "ost",
   "Nordend West": "nord",
   "Nordend Ost": "nord",
   "Gutleutviertel": "west",
   "Gallus": "west",
   "Bockenheim": "west",
   "Bornheim": "ost",
   "Oberrad": "ost",
   "Dornbusch": "nord"
  },
  "viertelXY": {
   "Altstadt": [
    0,
    0
   ],
   "Bahnhofsviertel": [
    -1,
    -0.2
   ],
   "Sachsenhausen": [
    0.1,
    -1.1
   ],
   "Ostend": [
    1.3,
    0.2
   ],
   "Nordend West": [
    -0.3,
    1.6
   ],
   "Nordend Ost": [
    0.7,
    1.6
   ],
   "Gutleutviertel": [
    -1.6,
    -1
   ],
   "Gallus": [
    -2.8,
    -0.7
   ],
   "Bockenheim": [
    -2.6,
    1.4
   ],
   "Bornheim": [
    2,
    2.1
   ],
   "Oberrad": [
    2.9,
    -1.2
   ],
   "Dornbusch": [
    -0.5,
    3.2
   ]
  },
  "mitte": [
   50.1106,
   8.6821
  ],
  "runden": 7
 },
 "duesseldorf": {
  "name": "Düsseldorf",
  "viertel": [
   "Altstadt",
   "Stadtmitte",
   "Friedrichstadt",
   "Oberkassel",
   "Pempelfort",
   "Unterbilk",
   "Oberbilk",
   "Niederkassel",
   "Flingern Süd",
   "Derendorf",
   "Bilk",
   "Flingern Nord"
  ],
  "zone": {
   "Altstadt": "zentrum",
   "Stadtmitte": "zentrum",
   "Friedrichstadt": "sued",
   "Oberkassel": "west",
   "Pempelfort": "nord",
   "Unterbilk": "sued",
   "Oberbilk": "ost",
   "Niederkassel": "west",
   "Flingern Süd": "ost",
   "Derendorf": "nord",
   "Bilk": "sued",
   "Flingern Nord": "ost"
  },
  "viertelXY": {
   "Altstadt": [
    0,
    0
   ],
   "Stadtmitte": [
    0.8,
    -0.4
   ],
   "Friedrichstadt": [
    0.6,
    -1.4
   ],
   "Oberkassel": [
    -1.3,
    0.4
   ],
   "Pempelfort": [
    0.4,
    1.5
   ],
   "Unterbilk": [
    -0.5,
    -1.8
   ],
   "Oberbilk": [
    2,
    -1.4
   ],
   "Niederkassel": [
    -1.5,
    1.6
   ],
   "Flingern Süd": [
    2.5,
    -0.5
   ],
   "Derendorf": [
    1.3,
    2.1
   ],
   "Bilk": [
    0.8,
    -2.6
   ],
   "Flingern Nord": [
    2.8,
    0.6
   ]
  },
  "mitte": [
   51.2254,
   6.7763
  ],
  "runden": 7
 },
 "leipzig": {
  "name": "Leipzig",
  "viertel": [
   "Zentrum",
   "Zentrum-Ost",
   "Zentrum-West",
   "Neustadt-Neuschönefeld",
   "Südvorstadt",
   "Reudnitz-Thonberg",
   "Altlindenau",
   "Plagwitz",
   "Gohlis",
   "Anger-Crottendorf",
   "Eutritzsch",
   "Schönefeld-Abtnaundorf"
  ],
  "zone": {
   "Zentrum": "zentrum",
   "Zentrum-Ost": "zentrum",
   "Zentrum-West": "zentrum",
   "Neustadt-Neuschönefeld": "ost",
   "Südvorstadt": "sued",
   "Reudnitz-Thonberg": "ost",
   "Altlindenau": "west",
   "Plagwitz": "west",
   "Gohlis": "nord",
   "Anger-Crottendorf": "ost",
   "Eutritzsch": "nord",
   "Schönefeld-Abtnaundorf": "ost"
  },
  "viertelXY": {
   "Zentrum": [
    0,
    0
   ],
   "Zentrum-Ost": [
    0.7,
    0.6
   ],
   "Zentrum-West": [
    -1.1,
    -0.3
   ],
   "Neustadt-Neuschönefeld": [
    1.6,
    0.5
   ],
   "Südvorstadt": [
    -0.1,
    -2
   ],
   "Reudnitz-Thonberg": [
    2.1,
    -0.9
   ],
   "Altlindenau": [
    -2.9,
    0
   ],
   "Plagwitz": [
    -2.6,
    -1.3
   ],
   "Gohlis": [
    0,
    3
   ],
   "Anger-Crottendorf": [
    3.1,
    -0.7
   ],
   "Eutritzsch": [
    0.8,
    3.4
   ],
   "Schönefeld-Abtnaundorf": [
    2.7,
    2.3
   ]
  },
  "mitte": [
   51.3406,
   12.3747
  ],
  "runden": 7
 },
 "stuttgart": {
  "name": "Stuttgart",
  "viertel": [
   "Mitte",
   "West",
   "Süd",
   "Ost",
   "Nord",
   "Heslach",
   "Berg",
   "Degerloch",
   "Feuerbach",
   "Bad Cannstatt",
   "Botnang",
   "Rohracker"
  ],
  "zone": {
   "Mitte": "zentrum",
   "West": "zentrum",
   "Süd": "sued",
   "Ost": "ost",
   "Nord": "nord",
   "Heslach": "west",
   "Berg": "ost",
   "Degerloch": "sued",
   "Feuerbach": "nord",
   "Bad Cannstatt": "ost",
   "Botnang": "west",
   "Rohracker": "ost"
  },
  "viertelXY": {
   "Mitte": [
    0,
    0
   ],
   "West": [
    -1.2,
    -0.2
   ],
   "Süd": [
    -0.9,
    -1.3
   ],
   "Ost": [
    2.1,
    0.7
   ],
   "Nord": [
    0.9,
    2.4
   ],
   "Heslach": [
    -2.1,
    -1.8
   ],
   "Berg": [
    2.3,
    2.2
   ],
   "Degerloch": [
    -0.7,
    -2.9
   ],
   "Feuerbach": [
    -1.7,
    3.6
   ],
   "Bad Cannstatt": [
    2.6,
    3.2
   ],
   "Botnang": [
    -4,
    0.3
   ],
   "Rohracker": [
    3.7,
    -2.2
   ]
  },
  "mitte": [
   48.7784,
   9.18
  ],
  "runden": 7
 },
 "dortmund": {
  "name": "Dortmund",
  "viertel": [
   "Mitte",
   "Innenstadt Nord",
   "Innenstadt Ost",
   "Körne",
   "Innenstadt West",
   "Dorstfeld",
   "Gartenstadt",
   "Hörde",
   "Eving",
   "Brünninghausen",
   "Huckarde",
   "Wambel"
  ],
  "zone": {
   "Mitte": "zentrum",
   "Innenstadt Nord": "zentrum",
   "Innenstadt Ost": "zentrum",
   "Körne": "ost",
   "Innenstadt West": "west",
   "Dorstfeld": "west",
   "Gartenstadt": "ost",
   "Hörde": "ost",
   "Eving": "nord",
   "Brünninghausen": "sued",
   "Huckarde": "west",
   "Wambel": "ost"
  },
  "viertelXY": {
   "Mitte": [
    0,
    0
   ],
   "Innenstadt Nord": [
    0.2,
    1.7
   ],
   "Innenstadt Ost": [
    1.8,
    -0.6
   ],
   "Körne": [
    2.3,
    0
   ],
   "Innenstadt West": [
    -2.3,
    -0.6
   ],
   "Dorstfeld": [
    -3,
    -0.2
   ],
   "Gartenstadt": [
    3.3,
    -1.1
   ],
   "Hörde": [
    2.5,
    -2.6
   ],
   "Eving": [
    0,
    3.8
   ],
   "Brünninghausen": [
    -0.4,
    -3.8
   ],
   "Huckarde": [
    -3.4,
    2
   ],
   "Wambel": [
    4,
    0.8
   ]
  },
  "mitte": [
   51.5142,
   7.4653
  ],
  "runden": 7
 },
 "dresden": {
  "name": "Dresden",
  "viertel": [
   "Innere Altstadt",
   "Seevorstadt",
   "Pirnaische Vorstadt",
   "Wilsdruffer Vorstadt",
   "Innere Neustadt",
   "Südvorstadt",
   "Friedrichstadt",
   "Johannstadt",
   "Äußere Neustadt",
   "Räcknitz",
   "Leipziger Vorstadt",
   "Löbtau"
  ],
  "zone": {
   "Innere Altstadt": "zentrum",
   "Seevorstadt": "zentrum",
   "Pirnaische Vorstadt": "zentrum",
   "Wilsdruffer Vorstadt": "zentrum",
   "Innere Neustadt": "nord",
   "Südvorstadt": "sued",
   "Friedrichstadt": "west",
   "Johannstadt": "ost",
   "Äußere Neustadt": "nord",
   "Räcknitz": "sued",
   "Leipziger Vorstadt": "nord",
   "Löbtau": "west"
  },
  "viertelXY": {
   "Innere Altstadt": [
    0,
    0
   ],
   "Seevorstadt": [
    -0.2,
    -0.9
   ],
   "Pirnaische Vorstadt": [
    0.9,
    -0.3
   ],
   "Wilsdruffer Vorstadt": [
    -0.8,
    -0.1
   ],
   "Innere Neustadt": [
    0.5,
    0.9
   ],
   "Südvorstadt": [
    -0.5,
    -1.8
   ],
   "Friedrichstadt": [
    -1.6,
    0.8
   ],
   "Johannstadt": [
    2.1,
    -0.1
   ],
   "Äußere Neustadt": [
    1.1,
    1.7
   ],
   "Räcknitz": [
    -0.3,
    -3
   ],
   "Leipziger Vorstadt": [
    0.6,
    2.5
   ],
   "Löbtau": [
    -2.7,
    -1.2
   ]
  },
  "mitte": [
   51.0493,
   13.7381
  ],
  "runden": 7
 },
 "essen": {
  "name": "Essen",
  "viertel": [
   "Huttrop",
   "Stoppenberg",
   "Frillendorf",
   "Rüttenscheid",
   "Altendorf",
   "Holsterhausen",
   "Bergerhausen",
   "Frohnhausen",
   "Altenessen",
   "Margarethenhöhe",
   "Bochold",
   "Stadtwald"
  ],
  "zone": {
   "Huttrop": "ost",
   "Stoppenberg": "ost",
   "Frillendorf": "ost",
   "Rüttenscheid": "sued",
   "Altendorf": "west",
   "Holsterhausen": "west",
   "Bergerhausen": "ost",
   "Frohnhausen": "west",
   "Altenessen": "nord",
   "Margarethenhöhe": "west",
   "Bochold": "west",
   "Stadtwald": "sued"
  },
  "viertelXY": {
   "Huttrop": [
    0,
    0
   ],
   "Stoppenberg": [
    -0.6,
    3.1
   ],
   "Frillendorf": [
    0.4,
    1.7
   ],
   "Rüttenscheid": [
    -2.6,
    -1.3
   ],
   "Altendorf": [
    -4.8,
    1.5
   ],
   "Holsterhausen": [
    -4.1,
    -0.9
   ],
   "Bergerhausen": [
    -0.1,
    -1.3
   ],
   "Frohnhausen": [
    -5,
    -0.1
   ],
   "Altenessen": [
    -2.5,
    4.9
   ],
   "Margarethenhöhe": [
    -4.7,
    -1.7
   ],
   "Bochold": [
    -5.6,
    2.8
   ],
   "Stadtwald": [
    -1.3,
    -3
   ]
  },
  "mitte": [
   51.4582,
   7.0158
  ],
  "runden": 7
 },
 "hannover": {
  "name": "Hannover",
  "viertel": [
   "Mitte",
   "Calenberger Neustadt",
   "Oststadt",
   "Zooviertel",
   "Nordstadt",
   "Linden-Mitte",
   "Südstadt",
   "Linden-Süd",
   "Vahrenwald",
   "Bult",
   "List",
   "Limmer"
  ],
  "zone": {
   "Mitte": "zentrum",
   "Calenberger Neustadt": "zentrum",
   "Oststadt": "zentrum",
   "Zooviertel": "ost",
   "Nordstadt": "west",
   "Linden-Mitte": "west",
   "Südstadt": "ost",
   "Linden-Süd": "west",
   "Vahrenwald": "nord",
   "Bult": "ost",
   "List": "nord",
   "Limmer": "west"
  },
  "viertelXY": {
   "Mitte": [
    0,
    0
   ],
   "Calenberger Neustadt": [
    -0.7,
    -0.4
   ],
   "Oststadt": [
    0.6,
    0.9
   ],
   "Zooviertel": [
    1.6,
    0.3
   ],
   "Nordstadt": [
    -1.2,
    1.2
   ],
   "Linden-Mitte": [
    -1.6,
    -0.7
   ],
   "Südstadt": [
    1.2,
    -1.6
   ],
   "Linden-Süd": [
    -1.2,
    -1.5
   ],
   "Vahrenwald": [
    0.1,
    2.6
   ],
   "Bult": [
    2.4,
    -1.2
   ],
   "List": [
    1.4,
    2.4
   ],
   "Limmer": [
    -3.1,
    0.1
   ]
  },
  "mitte": [
   52.3745,
   9.7386
  ],
  "runden": 7
 },
 "bremen": {
  "name": "Bremen",
  "viertel": [
   "Mitte",
   "Woltmershausen",
   "Walle",
   "Obervieland",
   "Vahr",
   "Huchting",
   "Hemelingen",
   "Horn-Lehe",
   "Häfen",
   "Strom",
   "Blockland",
   "Borgfeld"
  ],
  "zone": {
   "Mitte": "zentrum",
   "Woltmershausen": "zentrum",
   "Walle": "nord",
   "Obervieland": "sued",
   "Vahr": "ost",
   "Huchting": "west",
   "Hemelingen": "ost",
   "Horn-Lehe": "ost",
   "Häfen": "west",
   "Strom": "west",
   "Blockland": "nord",
   "Borgfeld": "ost"
  },
  "viertelXY": {
   "Mitte": [
    0,
    0
   ],
   "Woltmershausen": [
    -2.7,
    0.1
   ],
   "Walle": [
    -1.9,
    2.7
   ],
   "Obervieland": [
    1.8,
    -4.4
   ],
   "Vahr": [
    4.5,
    0
   ],
   "Huchting": [
    -4.6,
    -3
   ],
   "Hemelingen": [
    4.9,
    -2.6
   ],
   "Horn-Lehe": [
    4.7,
    2.8
   ],
   "Häfen": [
    -5.1,
    3.8
   ],
   "Strom": [
    -7.5,
    0.6
   ],
   "Blockland": [
    -0.7,
    7.1
   ],
   "Borgfeld": [
    6.3,
    5.2
   ]
  },
  "mitte": [
   53.0758,
   8.8072
  ],
  "runden": 7
 },
 "nuernberg": {
  "name": "Nürnberg",
  "viertel": [
   "Sebald",
   "Tafelhof",
   "Kleinweidenmühle",
   "Wöhrd",
   "Galgenhof",
   "Gostenhof",
   "Maxfeld",
   "Steinbühl",
   "Sankt Peter",
   "Tullnau",
   "Veilhof",
   "Schoppershof"
  ],
  "zone": {
   "Sebald": "zentrum",
   "Tafelhof": "zentrum",
   "Kleinweidenmühle": "zentrum",
   "Wöhrd": "ost",
   "Galgenhof": "sued",
   "Gostenhof": "west",
   "Maxfeld": "ost",
   "Steinbühl": "sued",
   "Sankt Peter": "ost",
   "Tullnau": "ost",
   "Veilhof": "ost",
   "Schoppershof": "ost"
  },
  "viertelXY": {
   "Sebald": [
    0,
    0
   ],
   "Tafelhof": [
    -0.1,
    -1.2
   ],
   "Kleinweidenmühle": [
    -0.9,
    -0.1
   ],
   "Wöhrd": [
    1.3,
    -0.4
   ],
   "Galgenhof": [
    0.6,
    -1.5
   ],
   "Gostenhof": [
    -1.3,
    -1
   ],
   "Maxfeld": [
    1.1,
    0.9
   ],
   "Steinbühl": [
    -0.6,
    -1.9
   ],
   "Sankt Peter": [
    1.6,
    -1.5
   ],
   "Tullnau": [
    2,
    -0.7
   ],
   "Veilhof": [
    2,
    0.1
   ],
   "Schoppershof": [
    1.8,
    1
   ]
  },
  "mitte": [
   49.4539,
   11.0773
  ],
  "runden": 7
 },
 "duisburg": {
  "name": "Duisburg",
  "viertel": [
   "Altstadt",
   "Kaßlerfeld",
   "Dellviertel",
   "Hochfeld",
   "Ruhrort",
   "Duissern",
   "Neudorf-Süd",
   "Neuenkamp",
   "Neudorf-Nord",
   "Untermeiderich",
   "Wanheimerort",
   "Essenberg"
  ],
  "zone": {
   "Altstadt": "zentrum",
   "Kaßlerfeld": "zentrum",
   "Dellviertel": "zentrum",
   "Hochfeld": "sued",
   "Ruhrort": "nord",
   "Duissern": "ost",
   "Neudorf-Süd": "ost",
   "Neuenkamp": "west",
   "Neudorf-Nord": "ost",
   "Untermeiderich": "nord",
   "Wanheimerort": "sued",
   "Essenberg": "west"
  },
  "viertelXY": {
   "Altstadt": [
    0,
    0
   ],
   "Kaßlerfeld": [
    -0.5,
    0.7
   ],
   "Dellviertel": [
    0.4,
    -1.2
   ],
   "Hochfeld": [
    -0.4,
    -1.8
   ],
   "Ruhrort": [
    -0.9,
    1.7
   ],
   "Duissern": [
    1.8,
    0.5
   ],
   "Neudorf-Süd": [
    1.7,
    -1.5
   ],
   "Neuenkamp": [
    -2.5,
    0
   ],
   "Neudorf-Nord": [
    2.6,
    -0.9
   ],
   "Untermeiderich": [
    0,
    3.4
   ],
   "Wanheimerort": [
    -0.1,
    -3.6
   ],
   "Essenberg": [
    -3.8,
    0.4
   ]
  },
  "mitte": [
   51.435,
   6.7596
  ],
  "runden": 7
 },
 "bochum": {
  "name": "Bochum",
  "viertel": [
   "Innenstadt",
   "Hamme",
   "Altenbochum",
   "Grumme",
   "Wiemelhausen",
   "Hofstede",
   "Riemke",
   "Laer",
   "Weitmar",
   "Bergen",
   "Hordel",
   "Harpen"
  ],
  "zone": {
   "Innenstadt": "zentrum",
   "Hamme": "west",
   "Altenbochum": "ost",
   "Grumme": "nord",
   "Wiemelhausen": "sued",
   "Hofstede": "nord",
   "Riemke": "nord",
   "Laer": "ost",
   "Weitmar": "sued",
   "Bergen": "nord",
   "Hordel": "west",
   "Harpen": "ost"
  },
  "viertelXY": {
   "Innenstadt": [
    0,
    0
   ],
   "Hamme": [
    -1.8,
    1.1
   ],
   "Altenbochum": [
    1.9,
    -1
   ],
   "Grumme": [
    0.9,
    2
   ],
   "Wiemelhausen": [
    0.5,
    -2.6
   ],
   "Hofstede": [
    -1.6,
    2.6
   ],
   "Riemke": [
    -0.5,
    3.3
   ],
   "Laer": [
    3.6,
    -1.4
   ],
   "Weitmar": [
    -1.4,
    -3.6
   ],
   "Bergen": [
    1.4,
    3.8
   ],
   "Hordel": [
    -3.6,
    2
   ],
   "Harpen": [
    4,
    1.3
   ]
  },
  "mitte": [
   51.4818,
   7.2197
  ],
  "runden": 7
 },
 "wuppertal": {
  "name": "Wuppertal",
  "viertel": [
   "Unterbarmen",
   "Barmen",
   "Ostersbaum",
   "Lichtenplatz",
   "Elberfeld",
   "Uellendahl",
   "Heckinghausen",
   "Grifflenberg",
   "Wichlinghausen",
   "Friedrichsberg",
   "Brill",
   "Dönberg"
  ],
  "zone": {
   "Unterbarmen": "zentrum",
   "Barmen": "ost",
   "Ostersbaum": "west",
   "Lichtenplatz": "sued",
   "Elberfeld": "west",
   "Uellendahl": "west",
   "Heckinghausen": "ost",
   "Grifflenberg": "west",
   "Wichlinghausen": "ost",
   "Friedrichsberg": "west",
   "Brill": "west",
   "Dönberg": "nord"
  },
  "viertelXY": {
   "Unterbarmen": [
    0,
    0
   ],
   "Barmen": [
    1.8,
    1.4
   ],
   "Ostersbaum": [
    -1.6,
    0.7
   ],
   "Lichtenplatz": [
    1.2,
    -1.1
   ],
   "Elberfeld": [
    -2,
    -0.2
   ],
   "Uellendahl": [
    -1.3,
    2.4
   ],
   "Heckinghausen": [
    2.8,
    1
   ],
   "Grifflenberg": [
    -1.5,
    -1.6
   ],
   "Wichlinghausen": [
    2.8,
    2.7
   ],
   "Friedrichsberg": [
    -2.5,
    -1.5
   ],
   "Brill": [
    -3.2,
    -0.4
   ],
   "Dönberg": [
    -1,
    4.3
   ]
  },
  "mitte": [
   51.264,
   7.178
  ],
  "runden": 7
 },
 "bonn": {
  "name": "Bonn",
  "viertel": [
   "Zentrum",
   "Beuel-Mitte",
   "Weststadt",
   "Nordstadt",
   "Castell",
   "Vilich-Rheindorf",
   "Poppelsdorf",
   "Endenich",
   "Beuel-Ost",
   "Limperich",
   "Gronau",
   "Kessenich"
  ],
  "zone": {
   "Zentrum": "zentrum",
   "Beuel-Mitte": "ost",
   "Weststadt": "west",
   "Nordstadt": "west",
   "Castell": "nord",
   "Vilich-Rheindorf": "nord",
   "Poppelsdorf": "west",
   "Endenich": "west",
   "Beuel-Ost": "ost",
   "Limperich": "ost",
   "Gronau": "ost",
   "Kessenich": "sued"
  },
  "viertelXY": {
   "Zentrum": [
    0,
    0
   ],
   "Beuel-Mitte": [
    1.4,
    0.5
   ],
   "Weststadt": [
    -1,
    -0.5
   ],
   "Nordstadt": [
    -1.1,
    0.4
   ],
   "Castell": [
    -0.3,
    1.6
   ],
   "Vilich-Rheindorf": [
    1.1,
    1.5
   ],
   "Poppelsdorf": [
    -0.7,
    -1.5
   ],
   "Endenich": [
    -1.8,
    -0.9
   ],
   "Beuel-Ost": [
    2.6,
    0.6
   ],
   "Limperich": [
    2.6,
    -0.6
   ],
   "Gronau": [
    1.7,
    -2
   ],
   "Kessenich": [
    0.6,
    -2.5
   ]
  },
  "mitte": [
   50.7353,
   7.1025
  ],
  "runden": 7
 },
 "bielefeld": {
  "name": "Bielefeld",
  "viertel": [
   "Mitte",
   "Gadderbaum",
   "Brackwede",
   "Stieghorst",
   "Schildesche",
   "Dornberg",
   "Heepen",
   "Senne",
   "Jöllenbeck",
   "Sennestadt"
  ],
  "zone": {
   "Mitte": "zentrum",
   "Gadderbaum": "zentrum",
   "Brackwede": "sued",
   "Stieghorst": "ost",
   "Schildesche": "nord",
   "Dornberg": "west",
   "Heepen": "ost",
   "Senne": "sued",
   "Jöllenbeck": "nord",
   "Sennestadt": "sued"
  },
  "viertelXY": {
   "Mitte": [
    0,
    0
   ],
   "Gadderbaum": [
    -0.6,
    -2
   ],
   "Brackwede": [
    -1,
    -3.7
   ],
   "Stieghorst": [
    3.4,
    -2.5
   ],
   "Schildesche": [
    1.6,
    3.6
   ],
   "Dornberg": [
    -3.6,
    3.4
   ],
   "Heepen": [
    5,
    1.2
   ],
   "Senne": [
    -1.2,
    -6
   ],
   "Jöllenbeck": [
    -1.2,
    8.4
   ],
   "Sennestadt": [
    3.7,
    -8.3
   ]
  },
  "mitte": [
   52.0191,
   8.531
  ],
  "runden": 7
 },
 "muenster": {
  "name": "Münster",
  "viertel": [
   "Martini",
   "Pluggendorf",
   "Mauritzviertel",
   "Sentruper Höhe",
   "Rumphorst",
   "Uppenberg",
   "Geistviertel",
   "Sankt Mauritz",
   "Coerde",
   "Kinderhaus",
   "Gievenbeck",
   "Berg Fidel"
  ],
  "zone": {
   "Martini": "zentrum",
   "Pluggendorf": "zentrum",
   "Mauritzviertel": "ost",
   "Sentruper Höhe": "west",
   "Rumphorst": "nord",
   "Uppenberg": "nord",
   "Geistviertel": "sued",
   "Sankt Mauritz": "ost",
   "Coerde": "nord",
   "Kinderhaus": "nord",
   "Gievenbeck": "west",
   "Berg Fidel": "sued"
  },
  "viertelXY": {
   "Martini": [
    0,
    0
   ],
   "Pluggendorf": [
    -1,
    -1.4
   ],
   "Mauritzviertel": [
    1.6,
    -0.3
   ],
   "Sentruper Höhe": [
    -2.5,
    -0.4
   ],
   "Rumphorst": [
    0.8,
    1.5
   ],
   "Uppenberg": [
    -1.1,
    1.7
   ],
   "Geistviertel": [
    -0.8,
    -2.9
   ],
   "Sankt Mauritz": [
    2.8,
    -1.1
   ],
   "Coerde": [
    1.2,
    3.2
   ],
   "Kinderhaus": [
    -1.9,
    3.2
   ],
   "Gievenbeck": [
    -4.1,
    0.7
   ],
   "Berg Fidel": [
    -0.5,
    -4.6
   ]
  },
  "mitte": [
   51.9625,
   7.6252
  ],
  "runden": 7
 },
 "mannheim": {
  "name": "Mannheim",
  "viertel": [
   "Innenstadt",
   "Jungbusch",
   "Neckarstadt-Ost",
   "Oststadt",
   "Neckarstadt-West",
   "Lindenhof",
   "Wohlgelegen",
   "Fahrlach",
   "Almenhof",
   "Luzenberg",
   "Neuostheim",
   "Neuhermsheim"
  ],
  "zone": {
   "Innenstadt": "zentrum",
   "Jungbusch": "zentrum",
   "Neckarstadt-Ost": "zentrum",
   "Oststadt": "zentrum",
   "Neckarstadt-West": "nord",
   "Lindenhof": "sued",
   "Wohlgelegen": "ost",
   "Fahrlach": "ost",
   "Almenhof": "sued",
   "Luzenberg": "nord",
   "Neuostheim": "ost",
   "Neuhermsheim": "ost"
  },
  "viertelXY": {
   "Innenstadt": [
    0,
    0
   ],
   "Jungbusch": [
    -0.5,
    0.7
   ],
   "Neckarstadt-Ost": [
    0.9,
    1.1
   ],
   "Oststadt": [
    1.3,
    -0.5
   ],
   "Neckarstadt-West": [
    0.2,
    1.6
   ],
   "Lindenhof": [
    0.2,
    -1.6
   ],
   "Wohlgelegen": [
    2.2,
    1.2
   ],
   "Fahrlach": [
    1.9,
    -1.6
   ],
   "Almenhof": [
    1.3,
    -2.8
   ],
   "Luzenberg": [
    0.7,
    3.3
   ],
   "Neuostheim": [
    3.3,
    -1.1
   ],
   "Neuhermsheim": [
    2.8,
    -2.4
   ]
  },
  "mitte": [
   49.4893,
   8.4673
  ],
  "runden": 7
 },
 "augsburg": {
  "name": "Augsburg",
  "viertel": [
   "Innenstadt",
   "Antonsviertel",
   "Lechhausen",
   "Pfersee",
   "Hochfeld",
   "Oberhausen",
   "Spickel-Herrenbach",
   "Kriegshaber",
   "Hammerschmiede",
   "Hochzoll",
   "Göggingen",
   "Universitätsviertel"
  ],
  "zone": {
   "Innenstadt": "zentrum",
   "Antonsviertel": "sued",
   "Lechhausen": "ost",
   "Pfersee": "west",
   "Hochfeld": "sued",
   "Oberhausen": "west",
   "Spickel-Herrenbach": "ost",
   "Kriegshaber": "west",
   "Hammerschmiede": "nord",
   "Hochzoll": "ost",
   "Göggingen": "west",
   "Universitätsviertel": "sued"
  },
  "viertelXY": {
   "Innenstadt": [
    0,
    0
   ],
   "Antonsviertel": [
    -1,
    -1.5
   ],
   "Lechhausen": [
    1.3,
    1.3
   ],
   "Pfersee": [
    -2.2,
    -0.8
   ],
   "Hochfeld": [
    0.1,
    -2.5
   ],
   "Oberhausen": [
    -1.6,
    1.9
   ],
   "Spickel-Herrenbach": [
    1.8,
    -1.9
   ],
   "Kriegshaber": [
    -3.1,
    1.2
   ],
   "Hammerschmiede": [
    1.1,
    3.6
   ],
   "Hochzoll": [
    3.5,
    -1.7
   ],
   "Göggingen": [
    -2.2,
    -3.2
   ],
   "Universitätsviertel": [
    0.2,
    -3.9
   ]
  },
  "mitte": [
   48.369,
   10.898
  ],
  "runden": 7
 },
 "wiesbaden": {
  "name": "Wiesbaden",
  "viertel": [
   "Mitte",
   "Nordost",
   "Rheingauviertel, Hollerborn",
   "Südost",
   "Bierstadt",
   "Sonnenberg",
   "Klarenthal",
   "Dotzheim",
   "Biebrich",
   "Schierstein",
   "Mainz-Amöneburg",
   "Mainz-Kastel"
  ],
  "zone": {
   "Mitte": "zentrum",
   "Nordost": "zentrum",
   "Rheingauviertel, Hollerborn": "zentrum",
   "Südost": "sued",
   "Bierstadt": "ost",
   "Sonnenberg": "ost",
   "Klarenthal": "west",
   "Dotzheim": "west",
   "Biebrich": "sued",
   "Schierstein": "west",
   "Mainz-Amöneburg": "sued",
   "Mainz-Kastel": "sued"
  },
  "viertelXY": {
   "Mitte": [
    0,
    0
   ],
   "Nordost": [
    -0.4,
    1.4
   ],
   "Rheingauviertel, Hollerborn": [
    -1.7,
    -0.4
   ],
   "Südost": [
    1.1,
    -1.8
   ],
   "Bierstadt": [
    2.5,
    0.4
   ],
   "Sonnenberg": [
    1.6,
    2.2
   ],
   "Klarenthal": [
    -3.1,
    1
   ],
   "Dotzheim": [
    -3.4,
    -1.2
   ],
   "Biebrich": [
    -0.6,
    -4.7
   ],
   "Schierstein": [
    -3.3,
    -4.1
   ],
   "Mainz-Amöneburg": [
    1.1,
    -5.5
   ],
   "Mainz-Kastel": [
    3,
    -8.1
   ]
  },
  "mitte": [
   50.082,
   8.2417
  ],
  "runden": 7
 },
 "karlsruhe": {
  "name": "Karlsruhe",
  "viertel": [
   "Innenstadt-Ost",
   "Südweststadt",
   "Oststadt",
   "Weststadt",
   "Nordstadt",
   "Dammerstock",
   "Bulach",
   "Grünwinkel",
   "Nordweststadt",
   "Waldstadt",
   "Neureut",
   "Durlach"
  ],
  "zone": {
   "Innenstadt-Ost": "zentrum",
   "Südweststadt": "zentrum",
   "Oststadt": "ost",
   "Weststadt": "west",
   "Nordstadt": "nord",
   "Dammerstock": "sued",
   "Bulach": "west",
   "Grünwinkel": "west",
   "Nordweststadt": "west",
   "Waldstadt": "ost",
   "Neureut": "nord",
   "Durlach": "ost"
  },
  "viertelXY": {
   "Innenstadt-Ost": [
    0,
    0
   ],
   "Südweststadt": [
    -1.9,
    -1.1
   ],
   "Oststadt": [
    1.2,
    0.3
   ],
   "Weststadt": [
    -2.4,
    0
   ],
   "Nordstadt": [
    -1.6,
    1.9
   ],
   "Dammerstock": [
    -0.8,
    -2.7
   ],
   "Bulach": [
    -2.4,
    -2.5
   ],
   "Grünwinkel": [
    -4,
    -0.8
   ],
   "Nordweststadt": [
    -3,
    2.4
   ],
   "Waldstadt": [
    2.2,
    3
   ],
   "Neureut": [
    -2.3,
    4.1
   ],
   "Durlach": [
    4.4,
    -1.1
   ]
  },
  "mitte": [
   49.0069,
   8.4034
  ],
  "runden": 7
 },
 "gelsenkirchen": {
  "name": "Gelsenkirchen",
  "viertel": [
   "Altstadt",
   "Schalke",
   "Feldmark",
   "Bulmke-Hüllen",
   "Rotthausen",
   "Ückendorf",
   "Heßler",
   "Bismarck",
   "Erle",
   "Horst",
   "Resser Mark",
   "Beckhausen"
  ],
  "zone": {
   "Altstadt": "zentrum",
   "Schalke": "zentrum",
   "Feldmark": "west",
   "Bulmke-Hüllen": "ost",
   "Rotthausen": "sued",
   "Ückendorf": "ost",
   "Heßler": "west",
   "Bismarck": "ost",
   "Erle": "nord",
   "Horst": "west",
   "Resser Mark": "nord",
   "Beckhausen": "west"
  },
  "viertelXY": {
   "Altstadt": [
    0,
    0
   ],
   "Schalke": [
    -0.4,
    1.6
   ],
   "Feldmark": [
    -1.5,
    0
   ],
   "Bulmke-Hüllen": [
    2.1,
    1.2
   ],
   "Rotthausen": [
    -0.6,
    -2
   ],
   "Ückendorf": [
    2.2,
    -1.1
   ],
   "Heßler": [
    -2.4,
    1.3
   ],
   "Bismarck": [
    1.9,
    2.6
   ],
   "Erle": [
    -0.3,
    5.6
   ],
   "Horst": [
    -5,
    2.5
   ],
   "Resser Mark": [
    1.3,
    5.8
   ],
   "Beckhausen": [
    -3.5,
    4.7
   ]
  },
  "mitte": [
   51.511,
   7.096
  ],
  "runden": 7
 },
 "moenchengladbach": {
  "name": "Mönchengladbach",
  "viertel": [
   "Westend",
   "Dahl",
   "Eicken",
   "Hardterbroich-Pesch",
   "Windberg",
   "Holt",
   "Hamern",
   "Schrievers",
   "Rheydt",
   "Venn",
   "Pongs",
   "Neuwerk"
  ],
  "zone": {
   "Westend": "zentrum",
   "Dahl": "zentrum",
   "Eicken": "zentrum",
   "Hardterbroich-Pesch": "zentrum",
   "Windberg": "west",
   "Holt": "west",
   "Hamern": "west",
   "Schrievers": "sued",
   "Rheydt": "sued",
   "Venn": "west",
   "Pongs": "sued",
   "Neuwerk": "ost"
  },
  "viertelXY": {
   "Westend": [
    0,
    0
   ],
   "Dahl": [
    0.9,
    -1
   ],
   "Eicken": [
    1.7,
    1.4
   ],
   "Hardterbroich-Pesch": [
    2.4,
    -0.1
   ],
   "Windberg": [
    -0.2,
    1.7
   ],
   "Holt": [
    -0.9,
    -0.9
   ],
   "Hamern": [
    -1.4,
    1
   ],
   "Schrievers": [
    0.4,
    -2.7
   ],
   "Rheydt": [
    1.7,
    -2.7
   ],
   "Venn": [
    -2.4,
    1.3
   ],
   "Pongs": [
    -0.5,
    -3.1
   ],
   "Neuwerk": [
    3.5,
    3.2
   ]
  },
  "mitte": [
   51.1947,
   6.4354
  ],
  "runden": 7
 },
 "braunschweig": {
  "name": "Braunschweig",
  "viertel": [
   "Innenstadt",
   "Östliches Ringgebiet",
   "Westliches Ringgebiet",
   "Nordstadt",
   "Lehndorf",
   "Ölper",
   "Schwarzer Berg",
   "Riddagshausen",
   "Weststadt",
   "Lindenberg",
   "Gartenstadt",
   "Gliesmarode"
  ],
  "zone": {
   "Innenstadt": "zentrum",
   "Östliches Ringgebiet": "zentrum",
   "Westliches Ringgebiet": "zentrum",
   "Nordstadt": "nord",
   "Lehndorf": "west",
   "Ölper": "west",
   "Schwarzer Berg": "nord",
   "Riddagshausen": "ost",
   "Weststadt": "west",
   "Lindenberg": "ost",
   "Gartenstadt": "sued",
   "Gliesmarode": "ost"
  },
  "viertelXY": {
   "Innenstadt": [
    0,
    0
   ],
   "Östliches Ringgebiet": [
    1.3,
    0.1
   ],
   "Westliches Ringgebiet": [
    -1.3,
    -0.6
   ],
   "Nordstadt": [
    0.7,
    2.1
   ],
   "Lehndorf": [
    -2.4,
    0.8
   ],
   "Ölper": [
    -1.6,
    2
   ],
   "Schwarzer Berg": [
    -0.8,
    2.9
   ],
   "Riddagshausen": [
    3.5,
    0.4
   ],
   "Weststadt": [
    -2.8,
    -2
   ],
   "Lindenberg": [
    2.9,
    -2.3
   ],
   "Gartenstadt": [
    -1.2,
    -3.5
   ],
   "Gliesmarode": [
    3.2,
    1.9
   ]
  },
  "mitte": [
   52.2647,
   10.5236
  ],
  "runden": 7
 },
 "kiel": {
  "name": "Kiel",
  "viertel": [
   "Altstadt",
   "Südfriedhof",
   "Schreventeich",
   "Ellerbek",
   "Blücherplatz",
   "Hassee",
   "Wellingdorf",
   "Hasseldieksdamm",
   "Wik",
   "Wellsee",
   "Elmschenhagen",
   "Russee"
  ],
  "zone": {
   "Altstadt": "zentrum",
   "Südfriedhof": "zentrum",
   "Schreventeich": "zentrum",
   "Ellerbek": "ost",
   "Blücherplatz": "nord",
   "Hassee": "west",
   "Wellingdorf": "ost",
   "Hasseldieksdamm": "west",
   "Wik": "nord",
   "Wellsee": "sued",
   "Elmschenhagen": "ost",
   "Russee": "west"
  },
  "viertelXY": {
   "Altstadt": [
    0,
    0
   ],
   "Südfriedhof": [
    -1.4,
    -0.9
   ],
   "Schreventeich": [
    -1.7,
    0.5
   ],
   "Ellerbek": [
    1.7,
    -0.9
   ],
   "Blücherplatz": [
    -0.1,
    2
   ],
   "Hassee": [
    -2.5,
    -2.1
   ],
   "Wellingdorf": [
    2.9,
    0.2
   ],
   "Hasseldieksdamm": [
    -3.9,
    -0.4
   ],
   "Wik": [
    -0.6,
    3.7
   ],
   "Wellsee": [
    1.5,
    -3.6
   ],
   "Elmschenhagen": [
    2.9,
    -3.3
   ],
   "Russee": [
    -4.7,
    -2.4
   ]
  },
  "mitte": [
   54.3227,
   10.1356
  ],
  "runden": 7
 },
 "magdeburg": {
  "name": "Magdeburg",
  "viertel": [
   "Altstadt",
   "Werder",
   "Stadtfeld Ost",
   "Alte Neustadt",
   "Brückfeld",
   "Cracau",
   "Buckau",
   "Nordwest",
   "Neue Neustadt",
   "Neustädter Feld",
   "Stadtfeld West",
   "Leipziger Straße"
  ],
  "zone": {
   "Altstadt": "zentrum",
   "Werder": "zentrum",
   "Stadtfeld Ost": "west",
   "Alte Neustadt": "nord",
   "Brückfeld": "ost",
   "Cracau": "ost",
   "Buckau": "sued",
   "Nordwest": "west",
   "Neue Neustadt": "nord",
   "Neustädter Feld": "nord",
   "Stadtfeld West": "west",
   "Leipziger Straße": "sued"
  },
  "viertelXY": {
   "Altstadt": [
    0,
    0
   ],
   "Werder": [
    0.9,
    0.1
   ],
   "Stadtfeld Ost": [
    -1.4,
    0.7
   ],
   "Alte Neustadt": [
    0.8,
    1.9
   ],
   "Brückfeld": [
    1.8,
    0.3
   ],
   "Cracau": [
    2.1,
    -0.9
   ],
   "Buckau": [
    0.1,
    -2.1
   ],
   "Nordwest": [
    -2,
    2.2
   ],
   "Neue Neustadt": [
    0,
    3.4
   ],
   "Neustädter Feld": [
    -1.2,
    3.1
   ],
   "Stadtfeld West": [
    -3,
    0.8
   ],
   "Leipziger Straße": [
    -1.3,
    -2.4
   ]
  },
  "mitte": [
   52.1315,
   11.6401
  ],
  "runden": 7
 },
 "chemnitz": {
  "name": "Chemnitz",
  "viertel": [
   "Zentrum",
   "Kaßberg",
   "Kapellenberg",
   "Lutherviertel",
   "Schloßchemnitz",
   "Sonnenberg",
   "Altendorf",
   "Bernsdorf",
   "Kappel",
   "Gablenz",
   "Furth",
   "Hilbersdorf"
  ],
  "zone": {
   "Zentrum": "zentrum",
   "Kaßberg": "zentrum",
   "Kapellenberg": "zentrum",
   "Lutherviertel": "zentrum",
   "Schloßchemnitz": "nord",
   "Sonnenberg": "ost",
   "Altendorf": "west",
   "Bernsdorf": "sued",
   "Kappel": "west",
   "Gablenz": "ost",
   "Furth": "nord",
   "Hilbersdorf": "ost"
  },
  "viertelXY": {
   "Zentrum": [
    0,
    0
   ],
   "Kaßberg": [
    -1.1,
    -0.1
   ],
   "Kapellenberg": [
    -0.8,
    -1.2
   ],
   "Lutherviertel": [
    1.2,
    -0.8
   ],
   "Schloßchemnitz": [
    -0.4,
    1.6
   ],
   "Sonnenberg": [
    1.7,
    0.5
   ],
   "Altendorf": [
    -2.8,
    0.4
   ],
   "Bernsdorf": [
    1.5,
    -2.6
   ],
   "Kappel": [
    -2.3,
    -2.1
   ],
   "Gablenz": [
    2.8,
    -1
   ],
   "Furth": [
    -0.2,
    3.1
   ],
   "Hilbersdorf": [
    2.1,
    2.2
   ]
  },
  "mitte": [
   50.8324,
   12.9189
  ],
  "runden": 7
 },
 "aachen": {
  "name": "Aachen",
  "viertel": [
   "Burtscheid",
   "Soers",
   "Forst",
   "Laurensberg",
   "Haaren",
   "Richterich",
   "Lintert",
   "Eilendorf",
   "Driescher Hof",
   "Preuswald",
   "Verlautenheide",
   "Brand"
  ],
  "zone": {
   "Burtscheid": "zentrum",
   "Soers": "zentrum",
   "Forst": "ost",
   "Laurensberg": "west",
   "Haaren": "ost",
   "Richterich": "nord",
   "Lintert": "ost",
   "Eilendorf": "ost",
   "Driescher Hof": "ost",
   "Preuswald": "west",
   "Verlautenheide": "ost",
   "Brand": "ost"
  },
  "viertelXY": {
   "Burtscheid": [
    0,
    0
   ],
   "Soers": [
    -0.4,
    3.8
   ],
   "Forst": [
    2,
    0.6
   ],
   "Laurensberg": [
    -2.3,
    3.8
   ],
   "Haaren": [
    2.3,
    3.5
   ],
   "Richterich": [
    -1.9,
    5.3
   ],
   "Lintert": [
    2,
    -2
   ],
   "Eilendorf": [
    4.2,
    1.8
   ],
   "Driescher Hof": [
    3.5,
    -1.2
   ],
   "Preuswald": [
    -3.5,
    -2.7
   ],
   "Verlautenheide": [
    4.4,
    3.6
   ],
   "Brand": [
    5,
    -1.9
   ]
  },
  "mitte": [
   50.7764,
   6.0839
  ],
  "runden": 7
 },
 "halle-saale": {
  "name": "Halle (Saale)",
  "viertel": [
   "Altstadt",
   "Nördliche Innenstadt",
   "Südliche Innenstadt",
   "Paulusviertel",
   "Freiimfelde/Kanenaer Weg",
   "Am Wasserturm/Thaerviertel",
   "Lutherplatz/Thüringer Bahnhof",
   "Saaleaue",
   "Giebichenstein",
   "Gesundbrunnen",
   "Landrain",
   "Diemitz"
  ],
  "zone": {
   "Altstadt": "zentrum",
   "Nördliche Innenstadt": "zentrum",
   "Südliche Innenstadt": "zentrum",
   "Paulusviertel": "nord",
   "Freiimfelde/Kanenaer Weg": "ost",
   "Am Wasserturm/Thaerviertel": "ost",
   "Lutherplatz/Thüringer Bahnhof": "sued",
   "Saaleaue": "west",
   "Giebichenstein": "nord",
   "Gesundbrunnen": "sued",
   "Landrain": "nord",
   "Diemitz": "ost"
  },
  "viertelXY": {
   "Altstadt": [
    0,
    0
   ],
   "Nördliche Innenstadt": [
    -0.3,
    0.8
   ],
   "Südliche Innenstadt": [
    0.2,
    -0.9
   ],
   "Paulusviertel": [
    0.2,
    1.5
   ],
   "Freiimfelde/Kanenaer Weg": [
    1.6,
    -0.3
   ],
   "Am Wasserturm/Thaerviertel": [
    1.2,
    1.4
   ],
   "Lutherplatz/Thüringer Bahnhof": [
    0.9,
    -1.6
   ],
   "Saaleaue": [
    -1.7,
    -1.1
   ],
   "Giebichenstein": [
    -0.9,
    2
   ],
   "Gesundbrunnen": [
    -0.6,
    -2.2
   ],
   "Landrain": [
    0.7,
    2.3
   ],
   "Diemitz": [
    2.5,
    1
   ]
  },
  "mitte": [
   51.4824,
   11.9713
  ],
  "runden": 7
 },
 "mainz": {
  "name": "Mainz",
  "viertel": [
   "Altstadt",
   "Oberstadt",
   "Neustadt",
   "Hartenberg-Münchfeld",
   "Weisenau",
   "Bretzenheim",
   "Mombach",
   "Gonsenheim",
   "Hechtsheim"
  ],
  "zone": {
   "Altstadt": "zentrum",
   "Oberstadt": "zentrum",
   "Neustadt": "zentrum",
   "Hartenberg-Münchfeld": "west",
   "Weisenau": "ost",
   "Bretzenheim": "west",
   "Mombach": "west",
   "Gonsenheim": "west",
   "Hechtsheim": "sued"
  },
  "viertelXY": {
   "Altstadt": [
    0,
    0
   ],
   "Oberstadt": [
    0.3,
    -1.1
   ],
   "Neustadt": [
    -0.8,
    1.2
   ],
   "Hartenberg-Münchfeld": [
    -2.4,
    0.4
   ],
   "Weisenau": [
    2.1,
    -2.2
   ],
   "Bretzenheim": [
    -2.1,
    -2.1
   ],
   "Mombach": [
    -3.4,
    2.1
   ],
   "Gonsenheim": [
    -4,
    0.7
   ],
   "Hechtsheim": [
    0.6,
    -4.3
   ]
  },
  "mitte": [
   49.9995,
   8.2736
  ],
  "runden": 6
 },
 "krefeld": {
  "name": "Krefeld",
  "viertel": [
   "Cracau",
   "Dießem",
   "Lindental",
   "Schicksbaum",
   "Inrath",
   "Kliedbruch",
   "Oppum",
   "Fischeln",
   "Verberg",
   "Bockum",
   "Linn",
   "Forstwald"
  ],
  "zone": {
   "Cracau": "zentrum",
   "Dießem": "zentrum",
   "Lindental": "west",
   "Schicksbaum": "west",
   "Inrath": "west",
   "Kliedbruch": "nord",
   "Oppum": "ost",
   "Fischeln": "sued",
   "Verberg": "nord",
   "Bockum": "ost",
   "Linn": "ost",
   "Forstwald": "west"
  },
  "viertelXY": {
   "Cracau": [
    0,
    0
   ],
   "Dießem": [
    0.5,
    -1.9
   ],
   "Lindental": [
    -2.8,
    -2.4
   ],
   "Schicksbaum": [
    -3.6,
    -1.2
   ],
   "Inrath": [
    -2.7,
    1.5
   ],
   "Kliedbruch": [
    -0.6,
    2.1
   ],
   "Oppum": [
    2.5,
    -1.2
   ],
   "Fischeln": [
    0.7,
    -3.9
   ],
   "Verberg": [
    0.5,
    2.6
   ],
   "Bockum": [
    2.7,
    1.1
   ],
   "Linn": [
    4.2,
    -0.5
   ],
   "Forstwald": [
    -4.9,
    -4.5
   ]
  },
  "mitte": [
   51.3331,
   6.5623
  ],
  "runden": 7
 },
 "freiburg-im-breisgau": {
  "name": "Freiburg im Breisgau",
  "viertel": [
   "Altstadt",
   "Stühlinger",
   "Neuburg",
   "Wiehre",
   "Oberau",
   "Herdern",
   "Brühl",
   "Haslach",
   "Waldsee",
   "Betzenhausen",
   "Weingarten",
   "Zähringen"
  ],
  "zone": {
   "Altstadt": "zentrum",
   "Stühlinger": "zentrum",
   "Neuburg": "zentrum",
   "Wiehre": "zentrum",
   "Oberau": "ost",
   "Herdern": "ost",
   "Brühl": "nord",
   "Haslach": "west",
   "Waldsee": "ost",
   "Betzenhausen": "west",
   "Weingarten": "west",
   "Zähringen": "nord"
  },
  "viertelXY": {
   "Altstadt": [
    0,
    0
   ],
   "Stühlinger": [
    -1.1,
    0.4
   ],
   "Neuburg": [
    0.6,
    0.5
   ],
   "Wiehre": [
    -0.3,
    -1.1
   ],
   "Oberau": [
    1.1,
    -0.5
   ],
   "Herdern": [
    0.8,
    1.4
   ],
   "Brühl": [
    -0.7,
    2.4
   ],
   "Haslach": [
    -2.6,
    -0.5
   ],
   "Waldsee": [
    2.4,
    -0.8
   ],
   "Betzenhausen": [
    -2.7,
    1.4
   ],
   "Weingarten": [
    -3.1,
    0.3
   ],
   "Zähringen": [
    0.6,
    3.1
   ]
  },
  "mitte": [
   47.9961,
   7.8494
  ],
  "runden": 7
 },
 "erfurt": {
  "name": "Erfurt",
  "viertel": [
   "Altstadt",
   "Krämpfervorstadt",
   "Löbervorstadt",
   "Andreasvorstadt",
   "Johannesplatz",
   "Daberstedt",
   "Brühlervorstadt",
   "Hochheim",
   "Rieth",
   "Herrenberg",
   "Moskauer Platz",
   "Hohenwinden"
  ],
  "zone": {
   "Altstadt": "zentrum",
   "Krämpfervorstadt": "zentrum",
   "Löbervorstadt": "sued",
   "Andreasvorstadt": "west",
   "Johannesplatz": "nord",
   "Daberstedt": "ost",
   "Brühlervorstadt": "west",
   "Hochheim": "west",
   "Rieth": "nord",
   "Herrenberg": "ost",
   "Moskauer Platz": "nord",
   "Hohenwinden": "nord"
  },
  "viertelXY": {
   "Altstadt": [
    0,
    0
   ],
   "Krämpfervorstadt": [
    1.6,
    0.2
   ],
   "Löbervorstadt": [
    0.2,
    -1.7
   ],
   "Andreasvorstadt": [
    -0.8,
    0.9
   ],
   "Johannesplatz": [
    0.4,
    1.5
   ],
   "Daberstedt": [
    2,
    -1.4
   ],
   "Brühlervorstadt": [
    -1.8,
    -0.9
   ],
   "Hochheim": [
    -1.6,
    -2.6
   ],
   "Rieth": [
    -0.6,
    2.7
   ],
   "Herrenberg": [
    3,
    -2.4
   ],
   "Moskauer Platz": [
    -1.7,
    3.6
   ],
   "Hohenwinden": [
    1,
    4.1
   ]
  },
  "mitte": [
   50.9778,
   11.0287
  ],
  "runden": 7
 },
 "luebeck": {
  "name": "Lübeck",
  "viertel": [
   "Innenstadt",
   "Vorwerk",
   "Buntekuh",
   "Karlshof",
   "Dänischburg",
   "Siems",
   "Kücknitz",
   "Travemünde",
   "Sankt Lorenz Süd",
   "Sankt Jürgen",
   "Sankt Lorenz Nord",
   "Sankt Gertrud"
  ],
  "zone": {
   "Innenstadt": "zentrum",
   "Vorwerk": "nord",
   "Buntekuh": "west",
   "Karlshof": "ost",
   "Dänischburg": "ost",
   "Siems": "ost",
   "Kücknitz": "ost",
   "Travemünde": "ost",
   "Sankt Lorenz Süd": "zentrum",
   "Sankt Jürgen": "zentrum",
   "Sankt Lorenz Nord": "west",
   "Sankt Gertrud": "ost"
  },
  "viertelXY": {
   "Innenstadt": [
    0,
    0
   ],
   "Vorwerk": [
    -0.4,
    2.3
   ],
   "Buntekuh": [
    -2.7,
    -1.6
   ],
   "Karlshof": [
    1.7,
    2.4
   ],
   "Dänischburg": [
    3.5,
    4.9
   ],
   "Siems": [
    5.7,
    4
   ],
   "Kücknitz": [
    7.7,
    4.8
   ],
   "Travemünde": [
    12.3,
    10.4
   ],
   "Sankt Lorenz Süd": [
    -1.3,
    -0.8
   ],
   "Sankt Jürgen": [
    0.3,
    -1.5
   ],
   "Sankt Lorenz Nord": [
    -1.9,
    0.2
   ],
   "Sankt Gertrud": [
    2,
    -0.3
   ]
  },
  "mitte": [
   53.8664,
   10.6847
  ],
  "runden": 7
 },
 "oberhausen": {
  "name": "Oberhausen",
  "viertel": [
   "Lirich",
   "Alstaden",
   "Neue Mitte",
   "Buschhausen",
   "Osterfeld",
   "Borbeck",
   "Sterkrade",
   "Klosterhardt",
   "Alsfeld",
   "Holten",
   "Schmachtendorf",
   "Königshardt"
  ],
  "zone": {
   "Lirich": "zentrum",
   "Alstaden": "zentrum",
   "Neue Mitte": "zentrum",
   "Buschhausen": "nord",
   "Osterfeld": "ost",
   "Borbeck": "ost",
   "Sterkrade": "nord",
   "Klosterhardt": "nord",
   "Alsfeld": "nord",
   "Holten": "west",
   "Schmachtendorf": "nord",
   "Königshardt": "nord"
  },
  "viertelXY": {
   "Lirich": [
    0,
    0
   ],
   "Alstaden": [
    -0.1,
    -2.6
   ],
   "Neue Mitte": [
    3.1,
    1
   ],
   "Buschhausen": [
    0.5,
    1.7
   ],
   "Osterfeld": [
    3.8,
    2.3
   ],
   "Borbeck": [
    5.6,
    1.1
   ],
   "Sterkrade": [
    1.1,
    3.9
   ],
   "Klosterhardt": [
    3.2,
    4.4
   ],
   "Alsfeld": [
    1.1,
    5.5
   ],
   "Holten": [
    -3,
    5
   ],
   "Schmachtendorf": [
    -1,
    6.6
   ],
   "Königshardt": [
    1.6,
    7.4
   ]
  },
  "mitte": [
   51.4696,
   6.8514
  ],
  "runden": 7
 },
 "rostock": {
  "name": "Rostock",
  "viertel": [
   "Stadtmitte",
   "Weißes Kreuz",
   "Kröpeliner-Tor-Vorstadt",
   "Südstadt",
   "Gehlsdorf",
   "Dalwitzhof",
   "Dierkow",
   "Alt Bartelsdorf",
   "Hansaviertel",
   "Brinckmansdorf",
   "Toitenwinkel",
   "Bramow"
  ],
  "zone": {
   "Stadtmitte": "zentrum",
   "Weißes Kreuz": "ost",
   "Kröpeliner-Tor-Vorstadt": "west",
   "Südstadt": "west",
   "Gehlsdorf": "west",
   "Dalwitzhof": "sued",
   "Dierkow": "ost",
   "Alt Bartelsdorf": "ost",
   "Hansaviertel": "west",
   "Brinckmansdorf": "ost",
   "Toitenwinkel": "nord",
   "Bramow": "west"
  },
  "viertelXY": {
   "Stadtmitte": [
    0,
    0
   ],
   "Weißes Kreuz": [
    1.5,
    -0.9
   ],
   "Kröpeliner-Tor-Vorstadt": [
    -1.6,
    0
   ],
   "Südstadt": [
    -1.4,
    -1.7
   ],
   "Gehlsdorf": [
    -1.4,
    1.6
   ],
   "Dalwitzhof": [
    0.8,
    -2.4
   ],
   "Dierkow": [
    2.1,
    1.6
   ],
   "Alt Bartelsdorf": [
    2.8,
    0.8
   ],
   "Hansaviertel": [
    -2.6,
    -0.2
   ],
   "Brinckmansdorf": [
    2.9,
    -1
   ],
   "Toitenwinkel": [
    0.8,
    2.9
   ],
   "Bramow": [
    -2.8,
    1.6
   ]
  },
  "mitte": [
   54.0887,
   12.14
  ],
  "runden": 7
 },
 "kassel": {
  "name": "Kassel",
  "viertel": [
   "Mitte",
   "Südstadt",
   "Wesertor",
   "Nord (Holland)",
   "Rothenditmold",
   "Fasanenhof",
   "Vorderer Westen",
   "Bettenhausen",
   "Wehlheiden",
   "Waldau",
   "Philippinenhof-Warteberg",
   "Wolfsanger-Hasenhecke"
  ],
  "zone": {
   "Mitte": "zentrum",
   "Südstadt": "west",
   "Wesertor": "ost",
   "Nord (Holland)": "nord",
   "Rothenditmold": "west",
   "Fasanenhof": "nord",
   "Vorderer Westen": "west",
   "Bettenhausen": "ost",
   "Wehlheiden": "west",
   "Waldau": "sued",
   "Philippinenhof-Warteberg": "nord",
   "Wolfsanger-Hasenhecke": "ost"
  },
  "viertelXY": {
   "Mitte": [
    0,
    0
   ],
   "Südstadt": [
    -1,
    -1.2
   ],
   "Wesertor": [
    1.3,
    0.9
   ],
   "Nord (Holland)": [
    0.1,
    1.6
   ],
   "Rothenditmold": [
    -1.5,
    1
   ],
   "Fasanenhof": [
    1.1,
    1.9
   ],
   "Vorderer Westen": [
    -2.3,
    0.1
   ],
   "Bettenhausen": [
    2.2,
    -1.1
   ],
   "Wehlheiden": [
    -2.4,
    -1.1
   ],
   "Waldau": [
    1.5,
    -2.8
   ],
   "Philippinenhof-Warteberg": [
    -0.4,
    3.3
   ],
   "Wolfsanger-Hasenhecke": [
    2.9,
    2.3
   ]
  },
  "mitte": [
   51.3158,
   9.4978
  ],
  "runden": 7
 },
 "hagen": {
  "name": "Hagen",
  "viertel": [
   "Oberhagen",
   "Wehringhausen",
   "Ischeland",
   "Eppenhausen",
   "Eilpe",
   "Kuhlerkamp",
   "Emst",
   "Boloh",
   "Boelerheide",
   "Selbecke",
   "Eckesey",
   "Delstern"
  ],
  "zone": {
   "Oberhagen": "zentrum",
   "Wehringhausen": "zentrum",
   "Ischeland": "zentrum",
   "Eppenhausen": "zentrum",
   "Eilpe": "ost",
   "Kuhlerkamp": "west",
   "Emst": "ost",
   "Boloh": "ost",
   "Boelerheide": "nord",
   "Selbecke": "sued",
   "Eckesey": "nord",
   "Delstern": "ost"
  },
  "viertelXY": {
   "Oberhagen": [
    0,
    0
   ],
   "Wehringhausen": [
    -1.3,
    0.1
   ],
   "Ischeland": [
    -0.3,
    1.8
   ],
   "Eppenhausen": [
    1.1,
    0.9
   ],
   "Eilpe": [
    1.2,
    -0.8
   ],
   "Kuhlerkamp": [
    -2.5,
    0.5
   ],
   "Emst": [
    2.1,
    -0.1
   ],
   "Boloh": [
    2.1,
    1.2
   ],
   "Boelerheide": [
    -0.9,
    3.2
   ],
   "Selbecke": [
    -0.3,
    -2.2
   ],
   "Eckesey": [
    -1.6,
    3
   ],
   "Delstern": [
    2.1,
    -1.1
   ]
  },
  "mitte": [
   51.3583,
   7.4733
  ],
  "runden": 5
 },
 "potsdam": {
  "name": "Potsdam",
  "viertel": [
   "Historische Innenstadt",
   "Jägervorstadt",
   "Zentrum Ost und Nuthepark",
   "Auf dem Kiewitt",
   "Nauener Vorstadt",
   "Berliner Vorstadt",
   "Teltower Vorstadt",
   "Templiner Vorstadt",
   "Bornstedt",
   "Bornstedter Feld",
   "Potsdam West",
   "Babelsberg Nord"
  ],
  "zone": {
   "Historische Innenstadt": "zentrum",
   "Jägervorstadt": "zentrum",
   "Zentrum Ost und Nuthepark": "ost",
   "Auf dem Kiewitt": "west",
   "Nauener Vorstadt": "nord",
   "Berliner Vorstadt": "ost",
   "Teltower Vorstadt": "sued",
   "Templiner Vorstadt": "sued",
   "Bornstedt": "west",
   "Bornstedter Feld": "nord",
   "Potsdam West": "west",
   "Babelsberg Nord": "ost"
  },
  "viertelXY": {
   "Historische Innenstadt": [
    0,
    0
   ],
   "Jägervorstadt": [
    -0.6,
    0.7
   ],
   "Zentrum Ost und Nuthepark": [
    1.2,
    -0.6
   ],
   "Auf dem Kiewitt": [
    -1.1,
    -0.5
   ],
   "Nauener Vorstadt": [
    0.4,
    1.7
   ],
   "Berliner Vorstadt": [
    1.5,
    1.4
   ],
   "Teltower Vorstadt": [
    1.1,
    -1.6
   ],
   "Templiner Vorstadt": [
    -0.6,
    -1.7
   ],
   "Bornstedt": [
    -1.8,
    1.1
   ],
   "Bornstedter Feld": [
    -1,
    2.4
   ],
   "Potsdam West": [
    -2.2,
    -1.3
   ],
   "Babelsberg Nord": [
    3.1,
    -0.3
   ]
  },
  "mitte": [
   52.4009,
   13.0591
  ],
  "runden": 7
 },
 "saarbruecken": {
  "name": "Saarbrücken",
  "viertel": [
   "St. Johann",
   "Alt-Saarbrücken",
   "Malstatt",
   "St. Arnual",
   "Eschberg",
   "Burbach",
   "Brebach",
   "Güdingen",
   "Scheidt",
   "Gersweiler",
   "Bischmisheim",
   "Dudweiler"
  ],
  "zone": {
   "St. Johann": "zentrum",
   "Alt-Saarbrücken": "zentrum",
   "Malstatt": "zentrum",
   "St. Arnual": "ost",
   "Eschberg": "ost",
   "Burbach": "west",
   "Brebach": "ost",
   "Güdingen": "ost",
   "Scheidt": "ost",
   "Gersweiler": "west",
   "Bischmisheim": "ost",
   "Dudweiler": "nord"
  },
  "viertelXY": {
   "St. Johann": [
    0,
    0
   ],
   "Alt-Saarbrücken": [
    -1.3,
    -0.3
   ],
   "Malstatt": [
    -1.9,
    1.2
   ],
   "St. Arnual": [
    1.3,
    -1.9
   ],
   "Eschberg": [
    3.3,
    0
   ],
   "Burbach": [
    -3.7,
    0.8
   ],
   "Brebach": [
    2.9,
    -2.4
   ],
   "Güdingen": [
    2.5,
    -3.4
   ],
   "Scheidt": [
    4.4,
    1.5
   ],
   "Gersweiler": [
    -4.9,
    0.2
   ],
   "Bischmisheim": [
    5,
    -1.4
   ],
   "Dudweiler": [
    2.7,
    4.8
   ]
  },
  "mitte": [
   49.2344,
   6.9964
  ],
  "runden": 7
 },
 "hamm": {
  "name": "Hamm",
  "viertel": [
   "Mark",
   "Westen",
   "Heessen",
   "Lohauserholz",
   "Berge",
   "Braam-Ostwennemar",
   "Hövel",
   "Westtünnen",
   "Werries",
   "Rhynern",
   "Wiescherhöfen",
   "Selmigerheide"
  ],
  "zone": {
   "Mark": "zentrum",
   "Westen": "west",
   "Heessen": "nord",
   "Lohauserholz": "sued",
   "Berge": "sued",
   "Braam-Ostwennemar": "ost",
   "Hövel": "west",
   "Westtünnen": "ost",
   "Werries": "ost",
   "Rhynern": "sued",
   "Wiescherhöfen": "west",
   "Selmigerheide": "sued"
  },
  "viertelXY": {
   "Mark": [
    0,
    0
   ],
   "Westen": [
    -5,
    -1.6
   ],
   "Heessen": [
    -1.5,
    2.5
   ],
   "Lohauserholz": [
    -3.8,
    -3.5
   ],
   "Berge": [
    -1.6,
    -3.7
   ],
   "Braam-Ostwennemar": [
    1.1,
    -1
   ],
   "Hövel": [
    -6.5,
    2.1
   ],
   "Westtünnen": [
    1.1,
    -3.4
   ],
   "Werries": [
    2.5,
    0.5
   ],
   "Rhynern": [
    0.1,
    -5.1
   ],
   "Wiescherhöfen": [
    -6.5,
    -4.1
   ],
   "Selmigerheide": [
    -5.4,
    -5.2
   ]
  },
  "mitte": [
   51.6813,
   7.8191
  ],
  "runden": 7
 },
 "osnabrueck": {
  "name": "Osnabrück",
  "viertel": [
   "Innenstadt",
   "Gartlage",
   "Wüste",
   "Kalkhügel",
   "Schölerberg",
   "Weststadt",
   "Schinkel",
   "Westerberg",
   "Fledder",
   "Sonnenhügel",
   "Hafen",
   "Nahne"
  ],
  "zone": {
   "Innenstadt": "zentrum",
   "Gartlage": "zentrum",
   "Wüste": "west",
   "Kalkhügel": "sued",
   "Schölerberg": "ost",
   "Weststadt": "west",
   "Schinkel": "ost",
   "Westerberg": "west",
   "Fledder": "ost",
   "Sonnenhügel": "nord",
   "Hafen": "nord",
   "Nahne": "sued"
  },
  "viertelXY": {
   "Innenstadt": [
    0,
    0
   ],
   "Gartlage": [
    0.7,
    0.8
   ],
   "Wüste": [
    -1.4,
    -0.8
   ],
   "Kalkhügel": [
    -0.3,
    -1.7
   ],
   "Schölerberg": [
    1,
    -1.9
   ],
   "Weststadt": [
    -2.3,
    -0.2
   ],
   "Schinkel": [
    2,
    0.7
   ],
   "Westerberg": [
    -2,
    0.9
   ],
   "Fledder": [
    1.9,
    -1.3
   ],
   "Sonnenhügel": [
    0.3,
    2.2
   ],
   "Hafen": [
    -1.5,
    2.5
   ],
   "Nahne": [
    1.2,
    -3
   ]
  },
  "mitte": [
   52.272,
   8.0476
  ],
  "runden": 7
 },
 "muelheim-an-der-ruhr": {
  "name": "Mülheim an der Ruhr",
  "viertel": [
   "Eppinghofen",
   "Broich",
   "Mellinghofen",
   "Holthausen",
   "Saarn",
   "Menden",
   "Speldorf",
   "Heißen",
   "Winkhausen",
   "Styrum",
   "Dümpten",
   "Heimaterde"
  ],
  "zone": {
   "Eppinghofen": "zentrum",
   "Broich": "zentrum",
   "Mellinghofen": "nord",
   "Holthausen": "ost",
   "Saarn": "sued",
   "Menden": "sued",
   "Speldorf": "west",
   "Heißen": "ost",
   "Winkhausen": "ost",
   "Styrum": "west",
   "Dümpten": "nord",
   "Heimaterde": "ost"
  },
  "viertelXY": {
   "Eppinghofen": [
    0,
    0
   ],
   "Broich": [
    -1.5,
    -1.1
   ],
   "Mellinghofen": [
    -0.1,
    1
   ],
   "Holthausen": [
    1.3,
    -2
   ],
   "Saarn": [
    -0.8,
    -3.5
   ],
   "Menden": [
    0.8,
    -3.4
   ],
   "Speldorf": [
    -3.1,
    -0.7
   ],
   "Heißen": [
    2.5,
    -0.2
   ],
   "Winkhausen": [
    1.8,
    1.2
   ],
   "Styrum": [
    -2.2,
    1.8
   ],
   "Dümpten": [
    0.3,
    3.1
   ],
   "Heimaterde": [
    4.1,
    -0.9
   ]
  },
  "mitte": [
   51.4273,
   6.8829
  ],
  "runden": 7
 },
 "solingen": {
  "name": "Solingen",
  "viertel": [
   "Mitte",
   "Central",
   "Höhscheid",
   "Wald",
   "Gräfrath",
   "Merscheid",
   "Aufderhöhe",
   "Ohligs-Mitte",
   "Burg"
  ],
  "zone": {
   "Mitte": "zentrum",
   "Central": "zentrum",
   "Höhscheid": "west",
   "Wald": "west",
   "Gräfrath": "nord",
   "Merscheid": "west",
   "Aufderhöhe": "west",
   "Ohligs-Mitte": "west",
   "Burg": "ost"
  },
  "viertelXY": {
   "Mitte": [
    0,
    0
   ],
   "Central": [
    -0.7,
    2.3
   ],
   "Höhscheid": [
    -1.6,
    -2.2
   ],
   "Wald": [
    -3,
    1.3
   ],
   "Gräfrath": [
    -0.9,
    4.1
   ],
   "Merscheid": [
    -4.2,
    -0.8
   ],
   "Aufderhöhe": [
    -4.9,
    -3.4
   ],
   "Ohligs-Mitte": [
    -5.9,
    -1.2
   ],
   "Burg": [
    4.7,
    -3.8
   ]
  },
  "mitte": [
   51.1722,
   7.0846
  ],
  "runden": 6
 },
 "oldenburg": {
  "name": "Oldenburg",
  "viertel": [
   "Innenstadt",
   "Dobbenviertel",
   "Osternburg",
   "Ziegelhof",
   "Bürgeresch",
   "Drielake",
   "Haarentor",
   "Donnerschwee",
   "Eversten",
   "Drielaker-Moor",
   "Wechloy",
   "Nadorst"
  ],
  "zone": {
   "Innenstadt": "zentrum",
   "Dobbenviertel": "zentrum",
   "Osternburg": "zentrum",
   "Ziegelhof": "nord",
   "Bürgeresch": "nord",
   "Drielake": "ost",
   "Haarentor": "west",
   "Donnerschwee": "ost",
   "Eversten": "west",
   "Drielaker-Moor": "ost",
   "Wechloy": "west",
   "Nadorst": "nord"
  },
  "viertelXY": {
   "Innenstadt": [
    0,
    0
   ],
   "Dobbenviertel": [
    -0.9,
    0.1
   ],
   "Osternburg": [
    1,
    -0.8
   ],
   "Ziegelhof": [
    -0.3,
    1.3
   ],
   "Bürgeresch": [
    0.6,
    1.3
   ],
   "Drielake": [
    1.9,
    -0.3
   ],
   "Haarentor": [
    -1.7,
    0.6
   ],
   "Donnerschwee": [
    1.5,
    1.3
   ],
   "Eversten": [
    -2,
    -0.8
   ],
   "Drielaker-Moor": [
    2.4,
    -1.5
   ],
   "Wechloy": [
    -2.7,
    1.2
   ],
   "Nadorst": [
    0.9,
    2.9
   ]
  },
  "mitte": [
   53.139,
   8.2146
  ],
  "runden": 7
 },
 "ludwigshafen-am-rhein": {
  "name": "Ludwigshafen am Rhein",
  "viertel": [
   "Südliche Innenstadt",
   "Mundenheim",
   "West",
   "Nord-Hemshof",
   "Gartenstadt",
   "Rheingönheim",
   "Friesenheim",
   "Maudach",
   "Oggersheim",
   "Oppau",
   "Edigheim",
   "Ruchheim"
  ],
  "zone": {
   "Südliche Innenstadt": "zentrum",
   "Mundenheim": "zentrum",
   "West": "zentrum",
   "Nord-Hemshof": "nord",
   "Gartenstadt": "west",
   "Rheingönheim": "sued",
   "Friesenheim": "nord",
   "Maudach": "west",
   "Oggersheim": "west",
   "Oppau": "nord",
   "Edigheim": "nord",
   "Ruchheim": "west"
  },
  "viertelXY": {
   "Südliche Innenstadt": [
    0,
    0
   ],
   "Mundenheim": [
    -1.4,
    -1.5
   ],
   "West": [
    -1.9,
    0.6
   ],
   "Nord-Hemshof": [
    -0.9,
    1.6
   ],
   "Gartenstadt": [
    -2.9,
    -1.4
   ],
   "Rheingönheim": [
    -2,
    -3.4
   ],
   "Friesenheim": [
    -2.1,
    2.5
   ],
   "Maudach": [
    -4.9,
    -2.3
   ],
   "Oggersheim": [
    -5.2,
    2.2
   ],
   "Oppau": [
    -3,
    5.2
   ],
   "Edigheim": [
    -3.9,
    6.1
   ],
   "Ruchheim": [
    -8.4,
    -0.2
   ]
  },
  "mitte": [
   49.4704,
   8.4382
  ],
  "runden": 5
 },
 "leverkusen": {
  "name": "Leverkusen",
  "viertel": [
   "Wiesdorf",
   "Küppersteg",
   "Bürrig",
   "Manfort",
   "Fixheide",
   "Alkenrath",
   "Rheindorf",
   "Opladen",
   "Schlebusch",
   "Quettingen",
   "Hitdorf",
   "Bergisch Neukirchen"
  ],
  "zone": {
   "Wiesdorf": "zentrum",
   "Küppersteg": "zentrum",
   "Bürrig": "zentrum",
   "Manfort": "zentrum",
   "Fixheide": "ost",
   "Alkenrath": "ost",
   "Rheindorf": "west",
   "Opladen": "nord",
   "Schlebusch": "ost",
   "Quettingen": "ost",
   "Hitdorf": "west",
   "Bergisch Neukirchen": "ost"
  },
  "viertelXY": {
   "Wiesdorf": [
    0,
    0
   ],
   "Küppersteg": [
    1.2,
    1.6
   ],
   "Bürrig": [
    0.1,
    2.1
   ],
   "Manfort": [
    2.8,
    0.1
   ],
   "Fixheide": [
    2.7,
    2.4
   ],
   "Alkenrath": [
    3.7,
    1.3
   ],
   "Rheindorf": [
    -2,
    2.4
   ],
   "Opladen": [
    1.8,
    3.9
   ],
   "Schlebusch": [
    4.9,
    0.4
   ],
   "Quettingen": [
    3.6,
    3.3
   ],
   "Hitdorf": [
    -4.1,
    3.3
   ],
   "Bergisch Neukirchen": [
    3.9,
    5.1
   ]
  },
  "mitte": [
   51.0325,
   6.9881
  ],
  "runden": 7
 },
 "darmstadt": {
  "name": "Darmstadt",
  "viertel": [
   "Mitte",
   "Nord",
   "Ost",
   "Bessungen",
   "West",
   "Kranichstein",
   "Arheilgen",
   "Eberstadt"
  ],
  "zone": {
   "Mitte": "zentrum",
   "Nord": "nord",
   "Ost": "ost",
   "Bessungen": "sued",
   "West": "west",
   "Kranichstein": "ost",
   "Arheilgen": "nord",
   "Eberstadt": "sued"
  },
  "viertelXY": {
   "Mitte": [
    0,
    0
   ],
   "Nord": [
    0,
    1.2
   ],
   "Ost": [
    1.5,
    0.1
   ],
   "Bessungen": [
    0.2,
    -1.6
   ],
   "West": [
    -1,
    -1.5
   ],
   "Kranichstein": [
    2.4,
    2.6
   ],
   "Arheilgen": [
    0.2,
    4.3
   ],
   "Eberstadt": [
    -0.5,
    -6.2
   ]
  },
  "mitte": [
   49.8728,
   8.6512
  ],
  "runden": 7
 },
 "neuss": {
  "name": "Neuss",
  "viertel": [
   "Innenstadt",
   "Dreikönigenviertel",
   "Hammfeld",
   "Furth-Süd",
   "Hafen",
   "Stadionviertel",
   "Furth-Mitte",
   "Gnadental",
   "Morgensternsheide",
   "Reuschenberg",
   "Vogelsang",
   "Löveling"
  ],
  "zone": {
   "Innenstadt": "zentrum",
   "Dreikönigenviertel": "zentrum",
   "Hammfeld": "zentrum",
   "Furth-Süd": "zentrum",
   "Hafen": "nord",
   "Stadionviertel": "west",
   "Furth-Mitte": "west",
   "Gnadental": "ost",
   "Morgensternsheide": "west",
   "Reuschenberg": "sued",
   "Vogelsang": "west",
   "Löveling": "west"
  },
  "viertelXY": {
   "Innenstadt": [
    0,
    0
   ],
   "Dreikönigenviertel": [
    0.1,
    -1.1
   ],
   "Hammfeld": [
    1.6,
    -0.5
   ],
   "Furth-Süd": [
    -0.6,
    1
   ],
   "Hafen": [
    1,
    1.3
   ],
   "Stadionviertel": [
    -1.2,
    -0.6
   ],
   "Furth-Mitte": [
    -1.5,
    1.5
   ],
   "Gnadental": [
    1.9,
    -2.1
   ],
   "Morgensternsheide": [
    -2.4,
    1.1
   ],
   "Reuschenberg": [
    -0.2,
    -3.4
   ],
   "Vogelsang": [
    -1.8,
    2.8
   ],
   "Löveling": [
    -1.9,
    -3.5
   ]
  },
  "mitte": [
   51.1982,
   6.6916
  ],
  "runden": 7
 },
 "herne": {
  "name": "Herne",
  "viertel": [
   "Altenhöfen",
   "Holsterhausen",
   "Baukau",
   "Sodingen",
   "Börnig",
   "Eickel",
   "Holthausen",
   "Wanne",
   "Röhlinghausen",
   "Wanne-Bickern"
  ],
  "zone": {
   "Altenhöfen": "zentrum",
   "Holsterhausen": "zentrum",
   "Baukau": "zentrum",
   "Sodingen": "ost",
   "Börnig": "ost",
   "Eickel": "west",
   "Holthausen": "ost",
   "Wanne": "west",
   "Röhlinghausen": "west",
   "Wanne-Bickern": "west"
  },
  "viertelXY": {
   "Altenhöfen": [
    0,
    0
   ],
   "Holsterhausen": [
    -2.2,
    0.6
   ],
   "Baukau": [
    -1.6,
    2.8
   ],
   "Sodingen": [
    2,
    1.4
   ],
   "Börnig": [
    2.3,
    2.6
   ],
   "Eickel": [
    -3.6,
    -1.6
   ],
   "Holthausen": [
    3.4,
    2.4
   ],
   "Wanne": [
    -4.9,
    1.2
   ],
   "Röhlinghausen": [
    -5,
    -1.3
   ],
   "Wanne-Bickern": [
    -6,
    0
   ]
  },
  "mitte": [
   51.538,
   7.22
  ],
  "runden": 7
 },
 "heidelberg": {
  "name": "Heidelberg",
  "viertel": [
   "Altstadt",
   "Weststadt",
   "Neuenheim",
   "Bergheim",
   "Bahnstadt",
   "Südstadt",
   "Handschuhsheim",
   "Rohrbach",
   "Wieblingen",
   "Schlierbach",
   "Pfaffengrund",
   "Boxberg"
  ],
  "zone": {
   "Altstadt": "zentrum",
   "Weststadt": "zentrum",
   "Neuenheim": "zentrum",
   "Bergheim": "zentrum",
   "Bahnstadt": "west",
   "Südstadt": "sued",
   "Handschuhsheim": "nord",
   "Rohrbach": "sued",
   "Wieblingen": "west",
   "Schlierbach": "ost",
   "Pfaffengrund": "west",
   "Boxberg": "sued"
  },
  "viertelXY": {
   "Altstadt": [
    0,
    0
   ],
   "Weststadt": [
    -1.2,
    -1
   ],
   "Neuenheim": [
    -1.2,
    0.8
   ],
   "Bergheim": [
    -1.8,
    -0.5
   ],
   "Bahnstadt": [
    -2.6,
    -0.9
   ],
   "Südstadt": [
    -0.9,
    -2.4
   ],
   "Handschuhsheim": [
    -1.4,
    2.2
   ],
   "Rohrbach": [
    -1.1,
    -3.4
   ],
   "Wieblingen": [
    -3.9,
    1.4
   ],
   "Schlierbach": [
    3.2,
    0.3
   ],
   "Pfaffengrund": [
    -4.1,
    -1.5
   ],
   "Boxberg": [
    0.1,
    -4.1
   ]
  },
  "mitte": [
   49.4094,
   8.6947
  ],
  "runden": 7
 },
 "paderborn": {
  "name": "Paderborn",
  "viertel": [
   "Mastbruch",
   "Elsen",
   "Marienloh"
  ],
  "zone": {
   "Mastbruch": "nord",
   "Elsen": "west",
   "Marienloh": "nord"
  },
  "viertelXY": {
   "Mastbruch": [
    0,
    0
   ],
   "Elsen": [
    -3.1,
    -2.2
   ],
   "Marienloh": [
    3.9,
    1.1
   ]
  },
  "mitte": [
   51.7177,
   8.7527
  ],
  "runden": 7
 },
 "regensburg": {
  "name": "Regensburg",
  "viertel": [
   "Stadtamhof",
   "Weichs",
   "Reinhausen",
   "Pfaffenstein",
   "Kumpfmühl",
   "Kasernenviertel",
   "Galgenberg",
   "Königswiesen",
   "Sallern",
   "Ostenviertel",
   "Ganghofersiedlung",
   "Konradsiedlung"
  ],
  "zone": {
   "Stadtamhof": "zentrum",
   "Weichs": "ost",
   "Reinhausen": "nord",
   "Pfaffenstein": "west",
   "Kumpfmühl": "sued",
   "Kasernenviertel": "sued",
   "Galgenberg": "sued",
   "Königswiesen": "west",
   "Sallern": "nord",
   "Ostenviertel": "ost",
   "Ganghofersiedlung": "sued",
   "Konradsiedlung": "ost"
  },
  "viertelXY": {
   "Stadtamhof": [
    0,
    0
   ],
   "Weichs": [
    1.2,
    0
   ],
   "Reinhausen": [
    0.7,
    0.6
   ],
   "Pfaffenstein": [
    -0.6,
    0.4
   ],
   "Kumpfmühl": [
    -0.6,
    -1.9
   ],
   "Kasernenviertel": [
    1.1,
    -2.1
   ],
   "Galgenberg": [
    0.4,
    -2.6
   ],
   "Königswiesen": [
    -1.9,
    -1.9
   ],
   "Sallern": [
    0.5,
    1.9
   ],
   "Ostenviertel": [
    2.6,
    -1.3
   ],
   "Ganghofersiedlung": [
    -1.2,
    -2.9
   ],
   "Konradsiedlung": [
    1.8,
    1.8
   ]
  },
  "mitte": [
   49.0195,
   12.0975
  ],
  "runden": 7
 },
 "offenbach-am-main": {
  "name": "Offenbach am Main",
  "viertel": [
   "Bürgel",
   "Waldheim",
   "Bieber",
   "Rumpenheim",
   "Waldhof"
  ],
  "zone": {
   "Bürgel": "zentrum",
   "Waldheim": "ost",
   "Bieber": "ost",
   "Rumpenheim": "ost",
   "Waldhof": "ost"
  },
  "viertelXY": {
   "Bürgel": [
    0,
    0
   ],
   "Waldheim": [
    1.6,
    -0.2
   ],
   "Bieber": [
    1.6,
    -3.3
   ],
   "Rumpenheim": [
    1.1,
    1.5
   ],
   "Waldhof": [
    2.9,
    -3.5
   ]
  },
  "mitte": [
   50.1055,
   8.7611
  ],
  "runden": 4
 },
 "goettingen": {
  "name": "Göttingen",
  "viertel": [
   "Innenstadt",
   "Ostviertel",
   "Nordstadt",
   "Weststadt",
   "Grone",
   "Geismar",
   "Weende",
   "Herberhausen",
   "Holtensen",
   "Nikolausberg",
   "Elliehausen",
   "Groß Ellershausen"
  ],
  "zone": {
   "Innenstadt": "zentrum",
   "Ostviertel": "zentrum",
   "Nordstadt": "zentrum",
   "Weststadt": "west",
   "Grone": "west",
   "Geismar": "sued",
   "Weende": "nord",
   "Herberhausen": "ost",
   "Holtensen": "west",
   "Nikolausberg": "ost",
   "Elliehausen": "west",
   "Groß Ellershausen": "west"
  },
  "viertelXY": {
   "Innenstadt": [
    0,
    0
   ],
   "Ostviertel": [
    1.4,
    0.8
   ],
   "Nordstadt": [
    0,
    1.7
   ],
   "Weststadt": [
    -1.7,
    1.3
   ],
   "Grone": [
    -2.9,
    0.3
   ],
   "Geismar": [
    1.4,
    -2.4
   ],
   "Weende": [
    0,
    3.4
   ],
   "Herberhausen": [
    3.5,
    0.9
   ],
   "Holtensen": [
    -3.2,
    3.4
   ],
   "Nikolausberg": [
    3.2,
    3.5
   ],
   "Elliehausen": [
    -4.4,
    2.3
   ],
   "Groß Ellershausen": [
    -4.8,
    -1.2
   ]
  },
  "mitte": [
   51.5328,
   9.9352
  ],
  "runden": 7
 },
 "fuerth": {
  "name": "Fürth",
  "viertel": [
   "Innenstadt",
   "Espan",
   "Schwand",
   "Südstadt",
   "Westvorstadt",
   "Ronhof",
   "Dambach",
   "Hardhöhe",
   "Kronach",
   "Eschenau",
   "Unterfarrnbach",
   "Sack"
  ],
  "zone": {
   "Innenstadt": "zentrum",
   "Espan": "zentrum",
   "Schwand": "west",
   "Südstadt": "sued",
   "Westvorstadt": "west",
   "Ronhof": "nord",
   "Dambach": "west",
   "Hardhöhe": "west",
   "Kronach": "nord",
   "Eschenau": "west",
   "Unterfarrnbach": "west",
   "Sack": "nord"
  },
  "viertelXY": {
   "Innenstadt": [
    0,
    0
   ],
   "Espan": [
    1.3,
    0.3
   ],
   "Schwand": [
    -1.1,
    1.1
   ],
   "Südstadt": [
    0.6,
    -1.3
   ],
   "Westvorstadt": [
    -1.4,
    -0.5
   ],
   "Ronhof": [
    1,
    1.8
   ],
   "Dambach": [
    -1.3,
    -1.4
   ],
   "Hardhöhe": [
    -2.3,
    0.7
   ],
   "Kronach": [
    0.8,
    2.8
   ],
   "Eschenau": [
    -2,
    -1.7
   ],
   "Unterfarrnbach": [
    -2.4,
    1.8
   ],
   "Sack": [
    1.8,
    3.1
   ]
  },
  "mitte": [
   49.4772,
   10.9894
  ],
  "runden": 6
 },
 "heilbronn": {
  "name": "Heilbronn",
  "viertel": [
   "Böckingen",
   "Neckargartach",
   "Sontheim",
   "Frankenbach",
   "Horkheim",
   "Biberach",
   "Kirchhausen",
   "Klingenberg"
  ],
  "zone": {
   "Böckingen": "zentrum",
   "Neckargartach": "nord",
   "Sontheim": "west",
   "Frankenbach": "west",
   "Horkheim": "west",
   "Biberach": "west",
   "Kirchhausen": "west",
   "Klingenberg": "west"
  },
  "viertelXY": {
   "Böckingen": [
    0,
    0
   ],
   "Neckargartach": [
    0.6,
    3.9
   ],
   "Sontheim": [
    -0.4,
    -1.7
   ],
   "Frankenbach": [
    -1.6,
    2.9
   ],
   "Horkheim": [
    -1.9,
    -2
   ],
   "Biberach": [
    -3.7,
    6.7
   ],
   "Kirchhausen": [
    -6,
    5.7
   ],
   "Klingenberg": [
    -2.7,
    -1.6
   ]
  },
  "mitte": [
   49.1423,
   9.2187
  ],
  "runden": 7
 },
 "ingolstadt": {
  "name": "Ingolstadt",
  "viertel": [
   "Altstadt",
   "Brückenkopf",
   "Nordbahnhof",
   "Schlachthofviertel",
   "Antonviertel",
   "Probierlweg",
   "Augustinviertel",
   "Monikaviertel",
   "Herz-Jesu-Viertel",
   "Piusviertel",
   "Konradviertel",
   "Am Wasserwerk"
  ],
  "zone": {
   "Altstadt": "zentrum",
   "Brückenkopf": "zentrum",
   "Nordbahnhof": "nord",
   "Schlachthofviertel": "ost",
   "Antonviertel": "sued",
   "Probierlweg": "west",
   "Augustinviertel": "ost",
   "Monikaviertel": "ost",
   "Herz-Jesu-Viertel": "sued",
   "Piusviertel": "nord",
   "Konradviertel": "ost",
   "Am Wasserwerk": "nord"
  },
  "viertelXY": {
   "Altstadt": [
    0,
    0
   ],
   "Brückenkopf": [
    0.6,
    -0.7
   ],
   "Nordbahnhof": [
    0.6,
    0.8
   ],
   "Schlachthofviertel": [
    1.4,
    0.4
   ],
   "Antonviertel": [
    0.4,
    -1.8
   ],
   "Probierlweg": [
    -1.3,
    -1.1
   ],
   "Augustinviertel": [
    1.3,
    -1.4
   ],
   "Monikaviertel": [
    1.8,
    -0.7
   ],
   "Herz-Jesu-Viertel": [
    -0.3,
    -2.2
   ],
   "Piusviertel": [
    -1,
    1.6
   ],
   "Konradviertel": [
    2.2,
    0.4
   ],
   "Am Wasserwerk": [
    1.2,
    1.8
   ]
  },
  "mitte": [
   48.763,
   11.425
  ],
  "runden": 7
 },
 "wuerzburg": {
  "name": "Würzburg",
  "viertel": [
   "Altstadt",
   "Sanderau",
   "Grombühl",
   "Zellerau",
   "Unterdürrbach",
   "Steinbachtal",
   "Hubland",
   "Lindleinsmühle",
   "Keesburg",
   "Heidingsfeld",
   "Oberdürrbach",
   "Versbach"
  ],
  "zone": {
   "Altstadt": "zentrum",
   "Sanderau": "zentrum",
   "Grombühl": "zentrum",
   "Zellerau": "zentrum",
   "Unterdürrbach": "nord",
   "Steinbachtal": "sued",
   "Hubland": "ost",
   "Lindleinsmühle": "ost",
   "Keesburg": "ost",
   "Heidingsfeld": "sued",
   "Oberdürrbach": "nord",
   "Versbach": "ost"
  },
  "viertelXY": {
   "Altstadt": [
    0,
    0
   ],
   "Sanderau": [
    0.3,
    -1.3
   ],
   "Grombühl": [
    1.1,
    1
   ],
   "Zellerau": [
    -1.4,
    0.5
   ],
   "Unterdürrbach": [
    -0.7,
    2
   ],
   "Steinbachtal": [
    -0.7,
    -2.2
   ],
   "Hubland": [
    2.8,
    -0.4
   ],
   "Lindleinsmühle": [
    2.3,
    1.7
   ],
   "Keesburg": [
    1.9,
    -2.2
   ],
   "Heidingsfeld": [
    1.3,
    -3.2
   ],
   "Oberdürrbach": [
    -0.5,
    3.6
   ],
   "Versbach": [
    2.2,
    3
   ]
  },
  "mitte": [
   49.7934,
   9.931
  ],
  "runden": 7
 },
 "wolfsburg": {
  "name": "Wolfsburg",
  "viertel": [
   "Stadtmitte",
   "Rothenfelde",
   "Köhlerberg",
   "Hohenstein",
   "Hellwinkel",
   "Steimker Berg",
   "Klieversberg",
   "Rabenberg",
   "Wohltberg",
   "Steimker Gärten",
   "Alt-Wolfsburg",
   "Laagberg"
  ],
  "zone": {
   "Stadtmitte": "zentrum",
   "Rothenfelde": "zentrum",
   "Köhlerberg": "zentrum",
   "Hohenstein": "west",
   "Hellwinkel": "ost",
   "Steimker Berg": "ost",
   "Klieversberg": "west",
   "Rabenberg": "sued",
   "Wohltberg": "west",
   "Steimker Gärten": "ost",
   "Alt-Wolfsburg": "nord",
   "Laagberg": "west"
  },
  "viertelXY": {
   "Stadtmitte": [
    0,
    0
   ],
   "Rothenfelde": [
    0.9,
    0.2
   ],
   "Köhlerberg": [
    0.4,
    -1.2
   ],
   "Hohenstein": [
    -0.8,
    -0.2
   ],
   "Hellwinkel": [
    1.7,
    0
   ],
   "Steimker Berg": [
    1.6,
    -1.1
   ],
   "Klieversberg": [
    -0.4,
    -1.6
   ],
   "Rabenberg": [
    0.3,
    -2.3
   ],
   "Wohltberg": [
    -1.6,
    0
   ],
   "Steimker Gärten": [
    2.7,
    -1.1
   ],
   "Alt-Wolfsburg": [
    1.6,
    1.9
   ],
   "Laagberg": [
    -2.1,
    -1.1
   ]
  },
  "mitte": [
   52.4206,
   10.7862
  ],
  "runden": 7
 },
 "ulm": {
  "name": "Ulm",
  "viertel": [
   "Oststadt",
   "Weststadt",
   "Söflingen",
   "Eselsberg",
   "Böfingen",
   "Donautal",
   "Wiblingen"
  ],
  "zone": {
   "Oststadt": "zentrum",
   "Weststadt": "zentrum",
   "Söflingen": "west",
   "Eselsberg": "west",
   "Böfingen": "nord",
   "Donautal": "west",
   "Wiblingen": "sued"
  },
  "viertelXY": {
   "Oststadt": [
    0,
    0
   ],
   "Weststadt": [
    -2.4,
    -1.3
   ],
   "Söflingen": [
    -3.7,
    -1.3
   ],
   "Eselsberg": [
    -4.3,
    0.8
   ],
   "Böfingen": [
    1,
    2.6
   ],
   "Donautal": [
    -4.2,
    -5
   ],
   "Wiblingen": [
    -2.2,
    -6
   ]
  },
  "mitte": [
   48.3985,
   9.9912
  ],
  "runden": 7
 },
 "erlangen": {
  "name": "Erlangen",
  "viertel": [
   "Innenstadt",
   "Burgberg",
   "Am Anger",
   "Alterlangen",
   "Röthelheimpark",
   "Stadtrandsiedlung",
   "Sieglitzhof",
   "Sebaldussiedlung",
   "Buckenhofer Siedlung",
   "Bruck",
   "Schallershof",
   "Büchenbach"
  ],
  "zone": {
   "Innenstadt": "zentrum",
   "Burgberg": "zentrum",
   "Am Anger": "zentrum",
   "Alterlangen": "west",
   "Röthelheimpark": "ost",
   "Stadtrandsiedlung": "west",
   "Sieglitzhof": "ost",
   "Sebaldussiedlung": "sued",
   "Buckenhofer Siedlung": "ost",
   "Bruck": "sued",
   "Schallershof": "west",
   "Büchenbach": "west"
  },
  "viertelXY": {
   "Innenstadt": [
    0,
    0
   ],
   "Burgberg": [
    0.4,
    1.2
   ],
   "Am Anger": [
    -1,
    -1.3
   ],
   "Alterlangen": [
    -2,
    0.7
   ],
   "Röthelheimpark": [
    1.4,
    -0.8
   ],
   "Stadtrandsiedlung": [
    -2.4,
    -0.6
   ],
   "Sieglitzhof": [
    2.2,
    0.4
   ],
   "Sebaldussiedlung": [
    1,
    -2.1
   ],
   "Buckenhofer Siedlung": [
    2.2,
    -0.4
   ],
   "Bruck": [
    -1,
    -2.8
   ],
   "Schallershof": [
    -2.6,
    -2.1
   ],
   "Büchenbach": [
    -3.7,
    -0.3
   ]
  },
  "mitte": [
   49.5977,
   11.0037
  ],
  "runden": 4
 },
 "pforzheim": {
  "name": "Pforzheim",
  "viertel": [
   "Innenstadt",
   "Südoststadt",
   "Nordstadt",
   "Oststadt",
   "Südweststadt",
   "Weststadt",
   "Buckenberg",
   "Brötzingen",
   "Dillweißenstein",
   "Haidach"
  ],
  "zone": {
   "Innenstadt": "zentrum",
   "Südoststadt": "zentrum",
   "Nordstadt": "nord",
   "Oststadt": "ost",
   "Südweststadt": "west",
   "Weststadt": "west",
   "Buckenberg": "ost",
   "Brötzingen": "west",
   "Dillweißenstein": "sued",
   "Haidach": "ost"
  },
  "viertelXY": {
   "Innenstadt": [
    0,
    0
   ],
   "Südoststadt": [
    0.4,
    -0.8
   ],
   "Nordstadt": [
    0.4,
    1
   ],
   "Oststadt": [
    1.1,
    0.5
   ],
   "Südweststadt": [
    -1.2,
    -0.7
   ],
   "Weststadt": [
    -1.7,
    0.2
   ],
   "Buckenberg": [
    1.5,
    -0.8
   ],
   "Brötzingen": [
    -2.6,
    -0.1
   ],
   "Dillweißenstein": [
    -1.4,
    -2.3
   ],
   "Haidach": [
    2.5,
    -0.9
   ]
  },
  "mitte": [
   48.8909,
   8.7026
  ],
  "runden": 3
 },
 "bremerhaven": {
  "name": "Bremerhaven",
  "viertel": [
   "Mitte",
   "Lehe",
   "Geestemünde",
   "Schiffdorferdamm",
   "Fischereihafen",
   "Surheide",
   "Leherheide",
   "Wulsdorf",
   "Weddewarden"
  ],
  "zone": {
   "Mitte": "zentrum",
   "Lehe": "zentrum",
   "Geestemünde": "zentrum",
   "Schiffdorferdamm": "ost",
   "Fischereihafen": "sued",
   "Surheide": "ost",
   "Leherheide": "nord",
   "Wulsdorf": "sued",
   "Weddewarden": "west"
  },
  "viertelXY": {
   "Mitte": [
    0,
    0
   ],
   "Lehe": [
    0.8,
    2.1
   ],
   "Geestemünde": [
    1.4,
    -1.7
   ],
   "Schiffdorferdamm": [
    3.7,
    -1.9
   ],
   "Fischereihafen": [
    0.4,
    -3.5
   ],
   "Surheide": [
    3.9,
    -3
   ],
   "Leherheide": [
    2.8,
    5.1
   ],
   "Wulsdorf": [
    1.6,
    -4.7
   ],
   "Weddewarden": [
    -3,
    6
   ]
  },
  "mitte": [
   53.5505,
   8.5852
  ],
  "runden": 7
 },
 "remscheid": {
  "name": "Remscheid",
  "viertel": [
   "Reinshagen",
   "Lüttringhausen",
   "Lennep"
  ],
  "zone": {
   "Reinshagen": "west",
   "Lüttringhausen": "ost",
   "Lennep": "ost"
  },
  "viertelXY": {
   "Reinshagen": [
    0,
    0
   ],
   "Lüttringhausen": [
    5.3,
    5.7
   ],
   "Lennep": [
    7.2,
    3.5
   ]
  },
  "mitte": [
   51.1799,
   7.1944
  ],
  "runden": 4
 },
 "bottrop": {
  "name": "Bottrop",
  "viertel": [
   "Batenbrock",
   "Vonderort",
   "Fuhlenbrock",
   "Ebel",
   "Eigen",
   "Boy",
   "Holthausen",
   "Overhagen"
  ],
  "zone": {
   "Batenbrock": "zentrum",
   "Vonderort": "west",
   "Fuhlenbrock": "west",
   "Ebel": "ost",
   "Eigen": "nord",
   "Boy": "ost",
   "Holthausen": "nord",
   "Overhagen": "nord"
  },
  "viertelXY": {
   "Batenbrock": [
    0,
    0
   ],
   "Vonderort": [
    -2.9,
    -1.8
   ],
   "Fuhlenbrock": [
    -4,
    0.5
   ],
   "Ebel": [
    -0.4,
    -2
   ],
   "Eigen": [
    -1.2,
    2.8
   ],
   "Boy": [
    1.3,
    1.6
   ],
   "Holthausen": [
    -3.2,
    8.2
   ],
   "Overhagen": [
    -0.2,
    9
   ]
  },
  "mitte": [
   51.5216,
   6.9292
  ],
  "runden": 7
 },
 "recklinghausen": {
  "name": "Recklinghausen",
  "viertel": [
   "Nordviertel",
   "Paulusviertel",
   "Westviertel",
   "Hillen",
   "Ostviertel",
   "Hochlar",
   "Hillerheide",
   "Stuckenbusch",
   "Berghausen",
   "Speckhorn",
   "Essel",
   "Röllinghausen"
  ],
  "zone": {
   "Nordviertel": "zentrum",
   "Paulusviertel": "zentrum",
   "Westviertel": "zentrum",
   "Hillen": "zentrum",
   "Ostviertel": "zentrum",
   "Hochlar": "west",
   "Hillerheide": "sued",
   "Stuckenbusch": "sued",
   "Berghausen": "ost",
   "Speckhorn": "nord",
   "Essel": "ost",
   "Röllinghausen": "ost"
  },
  "viertelXY": {
   "Nordviertel": [
    0,
    0
   ],
   "Paulusviertel": [
    -0.3,
    -1.5
   ],
   "Westviertel": [
    -1.1,
    -0.5
   ],
   "Hillen": [
    0.8,
    -1.3
   ],
   "Ostviertel": [
    1,
    -0.2
   ],
   "Hochlar": [
    -2.1,
    -1.5
   ],
   "Hillerheide": [
    0.7,
    -3.2
   ],
   "Stuckenbusch": [
    -1.6,
    -3.1
   ],
   "Berghausen": [
    3,
    -1.2
   ],
   "Speckhorn": [
    -0.5,
    2.6
   ],
   "Essel": [
    3.6,
    0.2
   ],
   "Röllinghausen": [
    3,
    -3.2
   ]
  },
  "mitte": [
   51.6144,
   7.1979
  ],
  "runden": 7
 },
 "reutlingen": {
  "name": "Reutlingen",
  "viertel": [
   "Betzingen",
   "Sondelfingen",
   "Orschel-Hagen",
   "Industriegebiet West",
   "Ohmenhausen"
  ],
  "zone": {
   "Betzingen": "west",
   "Sondelfingen": "nord",
   "Orschel-Hagen": "nord",
   "Industriegebiet West": "west",
   "Ohmenhausen": "west"
  },
  "viertelXY": {
   "Betzingen": [
    0,
    0
   ],
   "Sondelfingen": [
    3.9,
    1.7
   ],
   "Orschel-Hagen": [
    2.3,
    2.1
   ],
   "Industriegebiet West": [
    -1.5,
    -0.8
   ],
   "Ohmenhausen": [
    -2.9,
    -2.8
   ]
  },
  "mitte": [
   48.492,
   9.2114
  ],
  "runden": 3
 },
 "jena": {
  "name": "Jena",
  "viertel": [
   "Zentrum",
   "Wenigenjena",
   "Kernberge",
   "West",
   "Nord",
   "Süd",
   "Wöllnitz",
   "Löbstedt",
   "Ammerbach",
   "Burgau",
   "Winzerla",
   "Lobeda-Altstadt"
  ],
  "zone": {
   "Zentrum": "zentrum",
   "Wenigenjena": "zentrum",
   "Kernberge": "zentrum",
   "West": "zentrum",
   "Nord": "zentrum",
   "Süd": "west",
   "Wöllnitz": "sued",
   "Löbstedt": "ost",
   "Ammerbach": "west",
   "Burgau": "sued",
   "Winzerla": "sued",
   "Lobeda-Altstadt": "sued"
  },
  "viertelXY": {
   "Zentrum": [
    0,
    0
   ],
   "Wenigenjena": [
    1,
    0
   ],
   "Kernberge": [
    0.8,
    -0.8
   ],
   "West": [
    -1,
    0.4
   ],
   "Nord": [
    0.6,
    1.3
   ],
   "Süd": [
    -1,
    -1
   ],
   "Wöllnitz": [
    0.7,
    -2.7
   ],
   "Löbstedt": [
    2.2,
    2.6
   ],
   "Ammerbach": [
    -1.9,
    -2.7
   ],
   "Burgau": [
    0.7,
    -3.5
   ],
   "Winzerla": [
    0,
    -4.2
   ],
   "Lobeda-Altstadt": [
    1.6,
    -4
   ]
  },
  "mitte": [
   50.9282,
   11.5879
  ],
  "runden": 7
 },
 "koblenz": {
  "name": "Koblenz",
  "viertel": [
   "Südliche Vorstadt",
   "Altstadt",
   "Goldgrube",
   "Pfaffendorf",
   "Rauental",
   "Ehrenbreitstein",
   "Lützel",
   "Asterstein",
   "Oberwerth",
   "Karthause",
   "Pfaffendorfer Höhe",
   "Moselweiß"
  ],
  "zone": {
   "Südliche Vorstadt": "zentrum",
   "Altstadt": "zentrum",
   "Goldgrube": "west",
   "Pfaffendorf": "sued",
   "Rauental": "west",
   "Ehrenbreitstein": "ost",
   "Lützel": "nord",
   "Asterstein": "ost",
   "Oberwerth": "sued",
   "Karthause": "west",
   "Pfaffendorfer Höhe": "ost",
   "Moselweiß": "west"
  },
  "viertelXY": {
   "Südliche Vorstadt": [
    0,
    0
   ],
   "Altstadt": [
    0.6,
    1.6
   ],
   "Goldgrube": [
    -0.8,
    0.9
   ],
   "Pfaffendorf": [
    0.8,
    -0.4
   ],
   "Rauental": [
    -0.9,
    1.8
   ],
   "Ehrenbreitstein": [
    1.6,
    1.4
   ],
   "Lützel": [
    0.3,
    2.4
   ],
   "Asterstein": [
    1.9,
    0.4
   ],
   "Oberwerth": [
    -0.1,
    -1
   ],
   "Karthause": [
    -1.3,
    -0.4
   ],
   "Pfaffendorfer Höhe": [
    1.5,
    -0.9
   ],
   "Moselweiß": [
    -2.3,
    0.6
   ]
  },
  "mitte": [
   50.3533,
   7.5944
  ],
  "runden": 4
 },
 "bergisch-gladbach": {
  "name": "Bergisch Gladbach",
  "viertel": [
   "Hebborn",
   "Gronau",
   "Heidkamp",
   "Rommerscheid",
   "Sand",
   "Paffrath",
   "Hand",
   "Lückerath",
   "Alt-Frankenforst",
   "Bensberg",
   "Refrath",
   "Kippekausen"
  ],
  "zone": {
   "Hebborn": "zentrum",
   "Gronau": "zentrum",
   "Heidkamp": "zentrum",
   "Rommerscheid": "ost",
   "Sand": "ost",
   "Paffrath": "west",
   "Hand": "west",
   "Lückerath": "sued",
   "Alt-Frankenforst": "sued",
   "Bensberg": "ost",
   "Refrath": "sued",
   "Kippekausen": "sued"
  },
  "viertelXY": {
   "Hebborn": [
    0,
    0
   ],
   "Gronau": [
    -0.7,
    -2.1
   ],
   "Heidkamp": [
    0.9,
    -2.1
   ],
   "Rommerscheid": [
    1.8,
    -0.1
   ],
   "Sand": [
    2.1,
    -1.1
   ],
   "Paffrath": [
    -1.8,
    0
   ],
   "Hand": [
    -2.5,
    -1.2
   ],
   "Lückerath": [
    1.5,
    -3.4
   ],
   "Alt-Frankenforst": [
    1,
    -4.4
   ],
   "Bensberg": [
    2.5,
    -3.7
   ],
   "Refrath": [
    -0.9,
    -4.7
   ],
   "Kippekausen": [
    -0.1,
    -4.8
   ]
  },
  "mitte": [
   50.9929,
   7.1277
  ],
  "runden": 3
 },
 "trier": {
  "name": "Trier",
  "viertel": [
   "Altstadt",
   "Nord",
   "Pallien",
   "Petrisberg",
   "Süd",
   "West",
   "Olewig",
   "Biewer",
   "Kürenz",
   "Weismark",
   "Mariahof",
   "Euren"
  ],
  "zone": {
   "Altstadt": "zentrum",
   "Nord": "zentrum",
   "Pallien": "zentrum",
   "Petrisberg": "ost",
   "Süd": "sued",
   "West": "west",
   "Olewig": "ost",
   "Biewer": "nord",
   "Kürenz": "ost",
   "Weismark": "sued",
   "Mariahof": "sued",
   "Euren": "west"
  },
  "viertelXY": {
   "Altstadt": [
    0,
    0
   ],
   "Nord": [
    0.5,
    1
   ],
   "Pallien": [
    -0.9,
    0.8
   ],
   "Petrisberg": [
    1.7,
    -0.5
   ],
   "Süd": [
    -0.5,
    -1.3
   ],
   "West": [
    -1.4,
    -0.5
   ],
   "Olewig": [
    1.6,
    -1.6
   ],
   "Biewer": [
    1.6,
    2.5
   ],
   "Kürenz": [
    3.2,
    -0.5
   ],
   "Weismark": [
    -0.1,
    -3
   ],
   "Mariahof": [
    1.2,
    -2.9
   ],
   "Euren": [
    -2.6,
    -1.9
   ]
  },
  "mitte": [
   49.7596,
   6.6442
  ],
  "runden": 7
 },
 "moers": {
  "name": "Moers",
  "viertel": [
   "Hülsdonk",
   "Hochstraß",
   "Meerbeck",
   "Asberg",
   "Sandfort",
   "Utfort",
   "Scherpenberg",
   "Schwafheim",
   "Hülshorst",
   "Genend",
   "Eick West",
   "Rheinkamp"
  ],
  "zone": {
   "Hülsdonk": "zentrum",
   "Hochstraß": "ost",
   "Meerbeck": "ost",
   "Asberg": "ost",
   "Sandfort": "west",
   "Utfort": "nord",
   "Scherpenberg": "ost",
   "Schwafheim": "sued",
   "Hülshorst": "west",
   "Genend": "west",
   "Eick West": "nord",
   "Rheinkamp": "nord"
  },
  "viertelXY": {
   "Hülsdonk": [
    0,
    0
   ],
   "Hochstraß": [
    3.6,
    -0.2
   ],
   "Meerbeck": [
    3.2,
    1
   ],
   "Asberg": [
    3.8,
    -1.4
   ],
   "Sandfort": [
    -0.4,
    1.5
   ],
   "Utfort": [
    1.3,
    2.4
   ],
   "Scherpenberg": [
    4.7,
    0.3
   ],
   "Schwafheim": [
    3,
    -3.1
   ],
   "Hülshorst": [
    -0.5,
    -2.8
   ],
   "Genend": [
    -0.4,
    2.5
   ],
   "Eick West": [
    1.5,
    3.3
   ],
   "Rheinkamp": [
    0.9,
    4.1
   ]
  },
  "mitte": [
   51.4513,
   6.6284
  ],
  "runden": 7
 },
 "salzgitter": {
  "name": "Salzgitter",
  "viertel": [
   "Hallendorf",
   "Lebenstedt",
   "Salder",
   "Engelnstedt",
   "Watenstedt",
   "Heerte",
   "Fredenberg",
   "Reppner",
   "Bleckenstedt",
   "Gebhardshagen",
   "Lichtenberg",
   "Barum"
  ],
  "zone": {
   "Hallendorf": "zentrum",
   "Lebenstedt": "zentrum",
   "Salder": "zentrum",
   "Engelnstedt": "zentrum",
   "Watenstedt": "ost",
   "Heerte": "ost",
   "Fredenberg": "west",
   "Reppner": "west",
   "Bleckenstedt": "ost",
   "Gebhardshagen": "sued",
   "Lichtenberg": "west",
   "Barum": "ost"
  },
  "viertelXY": {
   "Hallendorf": [
    0,
    0
   ],
   "Lebenstedt": [
    -3.2,
    0
   ],
   "Salder": [
    -2.9,
    -1.8
   ],
   "Engelnstedt": [
    -1.7,
    1.9
   ],
   "Watenstedt": [
    2.2,
    -0.6
   ],
   "Heerte": [
    0.7,
    -3.2
   ],
   "Fredenberg": [
    -5.2,
    -0.8
   ],
   "Reppner": [
    -4.7,
    2.2
   ],
   "Bleckenstedt": [
    2,
    2.7
   ],
   "Gebhardshagen": [
    -1.5,
    -5.1
   ],
   "Lichtenberg": [
    -6,
    -2.8
   ],
   "Barum": [
    3,
    -3.6
   ]
  },
  "mitte": [
   52.1504,
   10.3593
  ],
  "runden": 7
 },
 "guetersloh": {
  "name": "Gütersloh",
  "viertel": [
   "Kattenstroth",
   "Pavenstädt",
   "Sundern",
   "Blankenhagen",
   "Nordhorn",
   "Spexard",
   "Isselhorst",
   "Niehorst",
   "Hollen",
   "Avenwedde",
   "Ebbesloh",
   "Friedrichsdorf"
  ],
  "zone": {
   "Kattenstroth": "zentrum",
   "Pavenstädt": "zentrum",
   "Sundern": "zentrum",
   "Blankenhagen": "zentrum",
   "Nordhorn": "zentrum",
   "Spexard": "ost",
   "Isselhorst": "nord",
   "Niehorst": "nord",
   "Hollen": "nord",
   "Avenwedde": "ost",
   "Ebbesloh": "nord",
   "Friedrichsdorf": "ost"
  },
  "viertelXY": {
   "Kattenstroth": [
    0,
    0
   ],
   "Pavenstädt": [
    -1.6,
    2.2
   ],
   "Sundern": [
    2.2,
    0.2
   ],
   "Blankenhagen": [
    0,
    4.2
   ],
   "Nordhorn": [
    2.7,
    3.3
   ],
   "Spexard": [
    2.5,
    -1
   ],
   "Isselhorst": [
    2.8,
    6
   ],
   "Niehorst": [
    -1.7,
    6.6
   ],
   "Hollen": [
    0.9,
    7.1
   ],
   "Avenwedde": [
    5,
    5.1
   ],
   "Ebbesloh": [
    -1,
    8.7
   ],
   "Friedrichsdorf": [
    7.9,
    5
   ]
  },
  "mitte": [
   51.9064,
   8.3782
  ],
  "runden": 4
 },
 "hanau": {
  "name": "Hanau",
  "viertel": [
   "Innenstadt",
   "Südost",
   "Nordwest",
   "Lamboy",
   "Kesselstadt",
   "Steinheim",
   "Großauheim"
  ],
  "zone": {
   "Innenstadt": "zentrum",
   "Südost": "ost",
   "Nordwest": "west",
   "Lamboy": "ost",
   "Kesselstadt": "west",
   "Steinheim": "sued",
   "Großauheim": "sued"
  },
  "viertelXY": {
   "Innenstadt": [
    0,
    0
   ],
   "Südost": [
    0.8,
    -0.8
   ],
   "Nordwest": [
    -0.8,
    0.8
   ],
   "Lamboy": [
    1.3,
    0.7
   ],
   "Kesselstadt": [
    -1.8,
    -0.4
   ],
   "Steinheim": [
    -0.8,
    -2.5
   ],
   "Großauheim": [
    2,
    -3.5
   ]
  },
  "mitte": [
   50.1329,
   8.917
  ],
  "runden": 7
 },
 "siegen": {
  "name": "Siegen",
  "viertel": [
   "Siegen",
   "Kaan-Marienborn",
   "Weidenau",
   "Bürbach",
   "Birlenbach",
   "Geisweid",
   "Gosenbach",
   "Eiserfeld",
   "Niederschelden",
   "Eisern",
   "Dillnhütten",
   "Sohlbach"
  ],
  "zone": {
   "Siegen": "zentrum",
   "Kaan-Marienborn": "zentrum",
   "Weidenau": "zentrum",
   "Bürbach": "zentrum",
   "Birlenbach": "west",
   "Geisweid": "nord",
   "Gosenbach": "west",
   "Eiserfeld": "sued",
   "Niederschelden": "west",
   "Eisern": "sued",
   "Dillnhütten": "nord",
   "Sohlbach": "nord"
  },
  "viertelXY": {
   "Siegen": [
    0,
    0
   ],
   "Kaan-Marienborn": [
    2.1,
    -0.2
   ],
   "Weidenau": [
    0.1,
    2.4
   ],
   "Bürbach": [
    2.3,
    1.7
   ],
   "Birlenbach": [
    -2.6,
    3.4
   ],
   "Geisweid": [
    -1.2,
    4.4
   ],
   "Gosenbach": [
    -4.6,
    -2.1
   ],
   "Eiserfeld": [
    -2.4,
    -4.3
   ],
   "Niederschelden": [
    -4,
    -3.3
   ],
   "Eisern": [
    0.9,
    -5
   ],
   "Dillnhütten": [
    -1.1,
    5.9
   ],
   "Sohlbach": [
    -2,
    6.5
   ]
  },
  "mitte": [
   50.8751,
   8.0256
  ],
  "runden": 7
 },
 "flensburg": {
  "name": "Flensburg",
  "viertel": [
   "Altstadt",
   "Jürgensby",
   "Sandberg",
   "Neustadt",
   "Westliche Höhe",
   "Friesischer Berg",
   "Südstadt",
   "Fruerlund",
   "Nordstadt",
   "Tarup",
   "Engelsby",
   "Weiche"
  ],
  "zone": {
   "Altstadt": "zentrum",
   "Jürgensby": "zentrum",
   "Sandberg": "ost",
   "Neustadt": "nord",
   "Westliche Höhe": "west",
   "Friesischer Berg": "west",
   "Südstadt": "sued",
   "Fruerlund": "ost",
   "Nordstadt": "nord",
   "Tarup": "ost",
   "Engelsby": "ost",
   "Weiche": "west"
  },
  "viertelXY": {
   "Altstadt": [
    0,
    0
   ],
   "Jürgensby": [
    0.9,
    0.2
   ],
   "Sandberg": [
    1.1,
    -1.1
   ],
   "Neustadt": [
    -0.4,
    0.8
   ],
   "Westliche Höhe": [
    -1.4,
    0.1
   ],
   "Friesischer Berg": [
    -1.5,
    -1.3
   ],
   "Südstadt": [
    0.3,
    -2.5
   ],
   "Fruerlund": [
    1.3,
    1.1
   ],
   "Nordstadt": [
    -0.9,
    2.1
   ],
   "Tarup": [
    2.7,
    -1.1
   ],
   "Engelsby": [
    3.1,
    0.5
   ],
   "Weiche": [
    -2.5,
    -3.2
   ]
  },
  "mitte": [
   54.7833,
   9.4333
  ],
  "runden": 6
 },
 "hildesheim": {
  "name": "Hildesheim",
  "viertel": [
   "Stadtmitte",
   "Neustadt",
   "Galgenberg",
   "Nordstadt",
   "Moritzberg",
   "Stadtfeld",
   "Drispenstedt",
   "Bockfeld",
   "Marienburger Höhe",
   "Ochtersum",
   "Himmelsthür",
   "Bavenstedt"
  ],
  "zone": {
   "Stadtmitte": "zentrum",
   "Neustadt": "zentrum",
   "Galgenberg": "ost",
   "Nordstadt": "nord",
   "Moritzberg": "west",
   "Stadtfeld": "ost",
   "Drispenstedt": "nord",
   "Bockfeld": "west",
   "Marienburger Höhe": "ost",
   "Ochtersum": "sued",
   "Himmelsthür": "west",
   "Bavenstedt": "ost"
  },
  "viertelXY": {
   "Stadtmitte": [
    0,
    0
   ],
   "Neustadt": [
    0.2,
    -0.7
   ],
   "Galgenberg": [
    1,
    -1.1
   ],
   "Nordstadt": [
    -0.4,
    1.4
   ],
   "Moritzberg": [
    -1.9,
    -0.9
   ],
   "Stadtfeld": [
    1.8,
    0.9
   ],
   "Drispenstedt": [
    1,
    2
   ],
   "Bockfeld": [
    -2.6,
    -0.1
   ],
   "Marienburger Höhe": [
    1.2,
    -2.3
   ],
   "Ochtersum": [
    -0.4,
    -2.9
   ],
   "Himmelsthür": [
    -2.8,
    0.9
   ],
   "Bavenstedt": [
    2.7,
    2.2
   ]
  },
  "mitte": [
   52.1527,
   9.9518
  ],
  "runden": 7
 },
 "kaiserslautern": {
  "name": "Kaiserslautern",
  "viertel": [
   "Lämmchesberg",
   "Betzenberg",
   "Kaiserberg",
   "Grübentälchen",
   "Fischerrück",
   "Uni-Wohnstadt",
   "Morlautern",
   "PRE-Park",
   "Bännjerrück",
   "Erzhütten",
   "Gewerbegebiet West",
   "Vogelweh"
  ],
  "zone": {
   "Lämmchesberg": "zentrum",
   "Betzenberg": "zentrum",
   "Kaiserberg": "zentrum",
   "Grübentälchen": "ost",
   "Fischerrück": "west",
   "Uni-Wohnstadt": "west",
   "Morlautern": "nord",
   "PRE-Park": "ost",
   "Bännjerrück": "west",
   "Erzhütten": "west",
   "Gewerbegebiet West": "west",
   "Vogelweh": "west"
  },
  "viertelXY": {
   "Lämmchesberg": [
    0,
    0
   ],
   "Betzenberg": [
    1.4,
    0
   ],
   "Kaiserberg": [
    -0.4,
    2.7
   ],
   "Grübentälchen": [
    2.3,
    2.3
   ],
   "Fischerrück": [
    -1.3,
    1.8
   ],
   "Uni-Wohnstadt": [
    -1.4,
    -0.6
   ],
   "Morlautern": [
    0.4,
    4.4
   ],
   "PRE-Park": [
    3.4,
    2.8
   ],
   "Bännjerrück": [
    -2.2,
    0.3
   ],
   "Erzhütten": [
    -2,
    3.2
   ],
   "Gewerbegebiet West": [
    -2.7,
    1.5
   ],
   "Vogelweh": [
    -3.3,
    0.2
   ]
  },
  "mitte": [
   49.4432,
   7.769
  ],
  "runden": 3
 }
};
