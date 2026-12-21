/* roodle - englisches Wörterbuch, Teil 1: Auswahllisten, Stadtsuche, Gassirunden (kuratiert und erzeugt), Passungsgründe.
 * Aufbau und Regeln: siehe sprache.js. Schlüssel sind die deutschen Texte, wie sie im Bildschirm stehen (Leerraum zusammengezogen).
 * Begriffe: Runde = walk, Viertel = neighborhood, Leine = leash. Keine Gedankenstriche (lang oder halblang) in den englischen Texten.
 */
(window.ROODLE_EN_TEILE = window.ROODLE_EN_TEILE || []).push({
  exakt: {
    // Auswahllisten
    "Klein (< 10 kg)": "Small (< 10 kg)", "Mittel (10 bis 25 kg)": "Medium (10 to 25 kg)", "Groß (25 bis 40 kg)": "Large (25 to 40 kg)", "Sehr groß (> 40 kg)": "Very large (> 40 kg)",
    "Ruhig": "Calm", "Mittel": "Medium", "Viel Energie": "Lots of energy", "Hoch": "High",
    "ruhig": "calm", "mittel": "medium", "viel energie": "lots of energy",
    "Apportieren": "Fetch", "Nachjagen": "Chasing", "Zerrspiele": "Tug games", "Raufen": "Rough play", "Schnüffeln": "Sniffing", "Lieber solo": "Prefers solo",
    "Mag andere Hunde": "Likes other dogs", "Kinderfreundlich": "Good with kids", "Verträgt Katzen": "Fine with cats", "Mag neue Menschen": "Likes new people",
    "Zuverlässig im Freilauf": "Reliable off leash", "Braucht Zeit zum Warmwerden": "Needs time to warm up", "Mag ähnlich große Hunde": "Likes similar-sized dogs",
    "Früh (vor 8)": "Early (before 8)", "Vormittags": "Mornings", "Mittags": "Midday", "Nachmittags": "Afternoons", "Abends": "Evenings", "Flexibel": "Flexible",
    "früh (vor 8)": "early (before 8)", "vormittags": "mornings", "mittags": "midday", "nachmittags": "afternoons", "abends": "evenings", "früh": "early",
    "Mo": "Mon", "Di": "Tue", "Mi": "Wed", "Do": "Thu", "Fr": "Fri", "Sa": "Sat", "So": "Sun",
    "Rüde": "Male", "Hündin": "Female", "Ja": "Yes", "Nein": "No",
    "Wasser": "Water", "Viel Schatten": "Plenty of shade", "Freilauf möglich": "Off leash possible", "Hügelig": "Hilly", "Einkehr am Weg": "Cafe or pub on the way", "Abends beleuchtet": "Lit in the evening",
    "temperamentvoll": "lively", "deutlich größer": "much bigger",
    "unter 1": "under 1", "unter 1 Monat": "under 1 month", "1 Monat": "1 month", "1 Jahr": "1 year",

    // Stadtsuche
    "Keine Stadt gefunden.": "No city found.",

    // Gassirunden Gründe (Runde des Tages)
    "in eurem Viertel": "in your neighborhood", "gleich bei eurem Viertel": "right next to your neighborhood", "gleiche Ecke der Stadt": "same part of town",
    "früh am besten": "best early in the day", "vormittags am schönsten": "loveliest in the morning", "mittags schön schattig": "nicely shaded at midday",
    "jetzt schön schattig": "nicely shaded right now", "nachmittags am besten": "best in the afternoon", "abends am schönsten": "loveliest in the evening",
    "lang genug für ein Energiebündel": "long enough for a bundle of energy", "kurz und gemütlich": "short and easygoing",
    "heute mal etwas anderes": "something different today", "die einzige geprüfte Runde hier": "the only verified walk here",

    // Passung
    "Warum ihr passt": "Why you two fit",
    "Gleiche Größenklasse: auf Augenhöhe beim Toben": "Same size class: evenly matched for romping",
    "Gleiche Größenklasse: auf Augenhöhe, ohne Übergewicht auf einer Seite": "Same size class: evenly matched, with neither side outweighing the other",
    "beide gemütlich unterwegs": "both easygoing", "beide im mittleren Gang": "both in a middle gear", "beide voller Energie": "both full of energy", "gleich viel Dampf": "equally energetic",
    "Beide sind lieber für sich, das passt zusammen": "Both prefer their own company, that fits together",
    "Ähnlich groß, genau was du dir wünschst": "Similar size, exactly what you wished for",
    "Beide mögen andere Hunde": "Both like other dogs", "Verträglich mit anderen Hunden": "Good with other dogs",
    "Beide brauchen Zeit zum Warmwerden, kein Druck von beiden Seiten": "Both need time to warm up, no pressure from either side",
    "Ruhiges Gegenüber: gut für einen Hund, der Zeit braucht": "A calm counterpart: good for a dog who needs time",
    "Zwei Welpen, gleiches Lerntempo": "Two puppies, same learning pace", "Beide im gemütlichen Alter": "Both at a comfortable age",
    "Gleiches Viertel: kurzer Weg zur Wiese": "Same neighborhood: a short way to the meadow",
    "Zeitlich flexibel, das findet sich": "Flexible on timing, that will work out",
    "Hinweis: zwei unkastrierte Rüden: erstes Treffen unbedingt an der Leine": "Note: two unneutered males: definitely start the first meeting on the leash",
    "Hinweis: beide unkastriert, Rüde und Hündin: plant das erste Treffen an der Leine und denkt an die Läufigkeit": "Note: both unneutered, male and female: plan the first meeting on the leash and keep the heat cycle in mind",
    "Hinweis: beide unkastrierte Hündinnen: erstes Treffen ruhig an der Leine beginnen": "Note: both unneutered females: start the first meeting calmly on the leash",
    "unkastrierte Hündin": "unneutered female", "unkastrierter Rüde": "unneutered male",

    // Kuratierte Münchner Runden: Namen
    "Flaucher-Schleife": "Flaucher Loop", "Englischer Garten Süd": "English Garden South", "Hirschgarten-Runde": "Hirschgarten Walk",
    "Westpark-Rosengarten": "Westpark Rose Garden", "Isarufer-Weg": "Isar Riverside Path", "Luitpoldpark-Runde": "Luitpoldpark Walk",
    "Aubinger Lohe mit Teufelsberg": "Aubinger Lohe with Teufelsberg", "Ostpark mit Michaeligarten": "Ostpark with Michaeligarten",
    "Riemer Park Süd": "Riemer Park South", "Hinterbrühler See und Isarauen": "Hinterbrühler See and Isarauen",
    "Olympiaberg und Olympiasee": "Olympiaberg and Olympiasee", "Schlosspark Nymphenburg, an der Leine": "Nymphenburg Palace Park, on the leash",
    "Pasinger Stadtpark an der Würm": "Pasing City Park on the Würm",
    // Charakter
    "Kiesbänke, flaches Wasser, Bäume: die Isar-Runde für warme Tage.": "Gravel banks, shallow water, trees: the Isar walk for warm days.",
    "Weite Wiesen, alte Bäume, immer jemand unterwegs: der Klassiker.": "Wide meadows, old trees, always someone around: the classic.",
    "Kurz, flach, gesellig, mit Wiese zum Toben und Biergarten am Rand.": "Short, flat, sociable, with a meadow to romp on and a beer garden at the edge.",
    "Auf und ab zwischen Seen und Gärten: nie zweimal derselbe Blick.": "Up and down between lakes and gardens: never the same view twice.",
    "Die lange Strecke am Fluss, für Hunde, die erst nach einer Stunde warmlaufen.": "The long stretch along the river, for dogs who only warm up after an hour.",
    "Einmal den Hügel hoch, Aussicht mitnehmen, wieder runter. Kurz und wirksam.": "Up the hill once, take in the view, back down. Short and effective.",
    "Schattiger Hang über der Isar: die ruhigste Runde der Liste.": "Shady slope above the Isar: the calmest walk on the list.",
    "Lichter Eichenwald mit kleinem Hügel und Einkehr am Rand.": "Light oak forest with a small hill and a place to stop at the edge.",
    "See, Hügel und Biergarten in einer Runde.": "Lake, hill and beer garden in one walk.",
    "Weite Parklandschaft auf dem alten Flughafen, früh am Tag fast leer.": "Wide parkland on the old airport, almost empty early in the day.",
    "Kleiner See, Auwald und ein Biergarten am Weg.": "Small lake, riverside woodland and a beer garden on the way.",
    "Hügel mit Stadtblick, abends golden.": "Hill with a city view, golden in the evening.",
    "Kleiner Wald im Münchner Nordwesten, ohne Radverkehr.": "Small forest in northwest Munich, without bike traffic.",
    "Kanäle, alte Bäume, Schlossblick, ganz in Ruhe an der kurzen Leine.": "Canals, old trees, a view of the palace, all in peace on the short leash.",
    "Kleiner Park am Flüsschen, mitten im Viertel.": "Small park by the little river, right in the neighborhood.",
    // Untergrund
    "Kies und Naturweg": "Gravel and natural path", "Kieswege und Wiese": "Gravel paths and grass", "Wiese und feste Wege": "Grass and firm paths",
    "Asphaltierte Wege und Wiese": "Paved paths and grass", "Fester Uferweg, teils Kies": "Firm riverside path, partly gravel", "Feste Wege, am Hügel steiler": "Firm paths, steeper on the hill",
    "Naturwege am Hang": "Natural paths on the slope", "Waldwege": "Forest paths", "Asphalt und Wiesenwege": "Asphalt and grass paths", "Asphalt und Wiese": "Asphalt and grass",
    "Naturwege": "Natural paths", "Kieswege": "Gravel paths", "Parkwege": "Park paths",
    // Hinweise
    "In den Isarauen gibt es Vogelschutz- und Leinenbereiche. Die Beschilderung vor Ort gilt. Eine amtliche Leinenregel nur für den Flaucher fanden wir nicht (Empfehlung: im Zweifel anleinen).": "The Isar meadows have bird protection and leash areas. The signs on site apply. We found no official leash rule for the Flaucher itself (recommendation: if in doubt, use the leash).",
    "Im ganzen Englischen Garten gilt Leinenpflicht. Eisbach und Schwabinger Bach führen stellenweise starke Strömung, Hunde nicht hineinlassen.": "Dogs must be on a leash throughout the English Garden. The Eisbach and Schwabinger Bach have strong currents in places, do not let dogs in.",
    "Am Wildgehege bitte anleinen (Empfehlung, keine amtliche Regel gefunden). Das Damwild sieht euren Hund lange vor euch.": "Please leash at the deer enclosure (recommendation, no official rule found). The fallow deer see your dog long before you see them.",
    "Im ganzen Westpark gilt Leinenpflicht für alle Hunde.": "Dogs must be on a leash throughout Westpark.",
    "Auf Höhe der Brücken wird es eng. Dort ist die Leine auch ohne Schild die bessere Idee. Eine amtliche Leinenregel für diesen Weg fanden wir nicht.": "It gets narrow near the bridges. The leash is the better idea there, even without a sign. We found no official leash rule for this path.",
    "Der Hügel ist ein aufgeschütteter Schuttberg, bei Nässe rutschig. Eine amtliche Leinenregel für diesen Park fanden wir nicht (Empfehlung: im Zweifel anleinen).": "The hill is a man-made rubble mound, slippery when wet. We found no official leash rule for this park (recommendation: if in doubt, use the leash).",
    "Hier gilt die kurze Leine (höchstens 2 m), baden dürfen Hunde nicht. Der Hangweg ist schmal, Radler kommen schnell um die Kurve.": "A short leash (2 m at most) applies here, and dogs may not swim. The slope path is narrow and cyclists come around the bend fast.",
    "Die zwei Weiher am Nordrand sind Biotope für Amphibien. Der Hund darf die Biotope nicht betreten. Eine amtliche Leinenregel fanden wir nicht (Empfehlung: im Zweifel anleinen).": "The two ponds on the north edge are habitats for amphibians. The dog must not enter them. We found no official leash rule (recommendation: leash when in doubt).",
    "Wiesen mit grünen Pollern und die Flächen rund um den See sind für Hunde gesperrt. Freilauf nur, wo die Hundeverordnung es erlaubt.": "Meadows with green bollards and the areas around the lake are closed to dogs. Off leash only where the dog ordinance allows it.",
    "Ufer, Liege- und Spielwiesen am Badesee sind für Hunde gesperrt, im Sommer kontrolliert ein Sicherheitsdienst. Freilauf ist nicht amtlich belegt (Empfehlung: im Zweifel an die Leine).": "The shore and the sunbathing and play meadows at the swimming lake are closed to dogs, and security checks in summer. Off leash is not officially confirmed (recommendation: leash when in doubt).",
    "Im See wird nicht gebadet. Freilauf nur in Teilen, in den Isarauen gilt stellenweise Leine. Freilauf ist nicht amtlich belegt (Empfehlung: im Zweifel an die Leine).": "No swimming in the lake. Off leash only in parts, and a leash applies in places in the Isar meadows. Off leash is not officially confirmed (recommendation: leash when in doubt).",
    "Auf Sport- und Spielflächen an die Leine. Was am Seeufer erlaubt ist, steht auf den Schildern dort. Freilauf ist nicht amtlich belegt (Empfehlung: im Zweifel an die Leine).": "Leash on sports and play areas. What is allowed on the lakeshore is on the signs there. Off leash is not officially confirmed (recommendation: leash when in doubt).",
    "Landschaftsschutzgebiet ohne Radverkehr. Auf den Waldwegen gilt laut Karte Leinenpflicht (Empfehlung, keine amtliche Regel gefunden).": "Protected landscape without bike traffic. According to the map, dogs must be on a leash on the forest paths (a recommendation, no official rule found).",
    "Nur an der kurzen Leine und nur auf den Wegen. In Kanäle und Seen darf der Hund nicht.": "Short leash only, and only on the paths. The dog may not go into canals or lakes.",
    "Wiesen mit grünen Pollern sind für Hunde gesperrt.": "Meadows with green bollards are closed to dogs.",
    // Erzeugte Runden (Hinweise, Fallback)
    "Auf einem Abschnitt ist Leinenpflicht eingetragen. Die Beschilderung vor Ort gilt.": "A leash requirement is recorded for one section. The signs on site apply.",
    "Ein angrenzender Bereich ist für Hunde gesperrt. Bitte auf die Beschilderung achten.": "An adjacent area is closed to dogs. Please watch for the signs.",
    "Zu dieser Runde ist in OpenStreetMap nichts Besonderes eingetragen.": "Nothing special is recorded for this walk in OpenStreetMap.",
    // Untergrund (erzeugt)
    "Asphalt": "Asphalt", "befestigt": "Paved", "unbefestigt": "Unpaved", "Kies": "Gravel", "feiner Kies": "Fine gravel", "wassergebundene Decke": "Compacted surface",
    "Naturboden": "Natural ground", "Wiese": "Grass", "Sand": "Sand", "Beton": "Concrete", "Pflaster": "Paving", "Kopfsteinpflaster": "Cobblestones", "Holz": "Wood",
    "Betonplatten": "Concrete slabs", "Betonspur": "Concrete tracks", "Metallrost": "Metal grating", "Fels": "Rock", "Rindenmulch": "Bark mulch", "Rasengitter": "Grass pavers", "Lehm": "Clay"
  },
  muster: [
    // Stadtsuche
    ["{0} und {1} weiteren Städten", "{0} and {1} other cities"],
    ["{0} gibt es als Stadtteil in {1}, und es gibt einen Ort {2}, dem {3} am nächsten liegt ({4} km).", "{0} exists as a district in {1}, and there is a place called {2} whose nearest city is {3} ({4} km)."],
    ["{0} ist ein Stadtteil von {1}, und es gibt einen Ort {2}, dem {3} am nächsten liegt ({4} km).", "{0} is a district of {1}, and there is a place called {2} whose nearest city is {3} ({4} km)."],
    ["{0} gibt es als Stadtteil in {1}, und mehrfach als eigenen Ort in Deutschland.", "{0} exists as a district in {1}, and several times as a place of its own in Germany."],
    ["{0} ist ein Stadtteil von {1}, und mehrfach als eigenen Ort in Deutschland.", "{0} is a district of {1}, and several times as a place of its own in Germany."],
    ["{0} gibt es als Stadtteil in {1}.", "{0} exists as a district in {1}."],
    ["{0} gehört zu {1}.", "{0} belongs to {1}."],
    ["{0} kennt roodle noch nicht. Am nächsten liegt {1}: {n2} km Luftlinie.", "roodle does not cover {0} yet. The nearest city is {1}, {n2} km as the crow flies."],
    ["{0} gibt es in Deutschland mehrfach. Je nachdem liegt {1} am nächsten.", "There is more than one {0} in Germany. Depending on which, {1} is the nearest."],
    ["roodle gibt es in {n0} deutschen Städten.", "roodle is available in {n0} German cities."],
    ["Keine Stadt gefunden. roodle gibt es in {n0} deutschen Städten.", "No city found. roodle is available in {n0} German cities."],
    // Zahlen und Längen
    ["ca. {n0} km", "approx. {n0} km"], ["ca. {n0} Min", "approx. {n0} min"], ["ca. {n0}", "approx. {n0}"],
    ["{n0} Min", "{n0} min"], ["{n0} Monate", "{n0} months"], ["{n0} Jahre", "{n0} years"],
    ["Nur ca. {n0} km auseinander", "Only approx. {n0} km apart"],
    ["· ca. {n0} km", "· approx. {n0} km"],
    // Runden des Tages
    ["passt in {0} Minuten", "fits into {0} minutes"],
    ["{0}, und heute mal etwas anderes", "{0}, and something different today"],
    ["die kürzeste Runde hier, {n0} Minuten", "the shortest walk here, {n0} minutes"],
    // Erzeugte Rundennamen
    ["{0}-Runde", "{0} Walk"],
    // Passung
    ["Gleiches Tempo: {0}", "Same pace: {0}"],
    ["Beide mögen {0} und {1}", "Both like {0} and {1}"], ["Beide mögen {0}", "Both like {0}"],
    ["Gemeinsam: {0} und {1}", "In common: {0} and {1}"], ["Gemeinsam: {0}", "In common: {0}"],
    ["Gleiche Größe ({0})", "Same size ({0})"], ["Beide in {0}", "Both in {0}"],
    ["{0} braucht Zeit zum Warmwerden, euer ruhiges Tempo hilft dabei", "{0} needs time to warm up, your calm pace helps"],
    ["Zur gleichen Zeit unterwegs ({0})", "Out and about at the same time ({0})"],
    ["Hinweis: {0} ist temperamentvoll unterwegs: bei einem Hund, der Zeit braucht, das erste Treffen ruhig und an der Leine beginnen", "Note: {0} is lively: with a dog who needs time, start the first meeting calmly and on the leash"],
    ["Hinweis: {0} braucht Zeit zum Warmwerden: lasst {1} das erste Treffen an der Leine beginnen und gebt {2} Raum", "Note: {0} needs time to warm up: let {1} start the first meeting on the leash and give {2} space"],
    ["Hinweis: sehr unterschiedliches Tempo ({0} und {1}): plant lieber einen ruhigen Spaziergang als eine Tobe-Runde", "Note: very different pace ({0} and {1}): better plan a calm walk than a romp"],
    ["Hinweis: deutlicher Größenunterschied ({0} und {1}): beim ersten Treffen aufeinander aufpassen", "Note: clear size difference ({0} and {1}): look out for each other at the first meeting"],
    ["Hinweis: {0} ist {1} und {2} noch ein Welpe: kurze, ruhige Begegnungen, {3} darf jederzeit raus", "Note: {0} is {1} and {2} is still a puppy: short, calm encounters, {3} can leave at any time"],
    ["Hinweis: {0} ist noch ein Welpe: {1} sollte das erste Treffen an der Leine beginnen", "Note: {0} is still a puppy: {1} should start the first meeting on the leash"],
    ["Hinweis: {0}: erstes Treffen an der Leine anfangen", "Note: {0}: start the first meeting on the leash"]
  ],
  regeln: [
    // Aufzählung aus lauter bekannten Teilen, getrennt durch Komma: „vormittags, abends" oder „der Name, die Rasse"
    // Mehrere Sätze sind keine Aufzählung: „Nicht gespeichert. Dieser Text enthält ein Wort, das …“ teilt sprache.js zuerst in Sätze. Vorher
    // griff die Regel am Komma, und der Satz blieb halb deutsch stehen (Vorgang 2026-12-21-0728, gefunden von fehlersaetze.test.mjs).
    [/^[^,]+(?:, [^,]+)+$/, function (t, kern) {
      if (/[a-zäöüß)]{2}[.!?] +[A-ZÄÖÜ]/.test(t[0])) return null;
      var teile = t[0].split(", "), aus = [];
      for (var i = 0; i < teile.length; i++) { var x = kern(teile[i]); if (x === teile[i]) return null; aus.push(x); }
      return aus.join(", ");
    }],
    // Untergrund aus zwei erzeugten Bezeichnungen: „Asphalt und Naturboden"
    // Auch zweiteilige Bezeichnungen mit großem zweitem Wort („feiner Kies“, „wassergebundene Decke“): Bis 13.12.2026 ließ das
    // Muster nur ein kleines zweites Wort zu, und „Naturboden und wassergebundene Decke“ blieb auf Englisch deutsch stehen
    // (gefunden von der Prüfung „Englisch für die Runden aller Städte“, Vorgang 2026-12-13-1201).
    // „Asphalt“ und „Sand“ heißen englisch gleich: Bis 13.12.2026 galt eine Bezeichnung nur als bekannt, wenn ihre Übersetzung sich
    // unterschied, und „Asphalt und Kies“ blieb deutsch stehen (gleicher Vorgang).
    [/^(.+) und (.+)$/, function (t, kern) {
      var gleich = { "Asphalt": 1, "Sand": 1 };
      var a = kern(t[1]), b = kern(t[2]);
      return (a !== t[1] || gleich[t[1]]) && (b !== t[2] || gleich[t[2]]) && /^[A-ZÄÖÜa-zäöü]+( [A-ZÄÖÜa-zäöü]+)?$/.test(t[1]) && /^[A-ZÄÖÜa-zäöü]+( [A-ZÄÖÜa-zäöü]+)?$/.test(t[2]) ? a + " and " + b.charAt(0).toLowerCase() + b.slice(1) : null;
    }],
    // Rundenbeschreibung aus Bausteinen: „Wasser am Weg, viel Schatten und eine Einkehr unterwegs · laut OpenStreetMap."
    [/^(.+) · laut OpenStreetMap\.$/, function (t) {
      var teile = {
        // Der erste Baustein wird vor dem Nachschlagen kleingeschrieben; „Wasser“ steht darum auch klein da (bis 13.12.2026 blieb jede
        // Beschreibung, die mit „Wasser am Weg“ beginnt, deutsch stehen; gleicher Vorgang).
        "Wasser am Weg": "water along the way", "wasser am Weg": "water along the way", "viel Schatten": "plenty of shade", "eine Hundewiese in der Nähe": "a dog meadow nearby",
        "eine Einkehr unterwegs": "a place to stop on the way", "keine Hauptstraße in der Nähe": "no main road nearby"
      };
      var roh = t[1].replace(/^./, function (c) { return c.toLowerCase(); }).split(/, | und /), aus = [];
      for (var i = 0; i < roh.length; i++) { if (!teile[roh[i]]) return null; aus.push(teile[roh[i]]); }
      var satz = aus.length > 1 ? aus.slice(0, -1).join(", ") + " and " + aus[aus.length - 1] : aus[0];
      return satz.charAt(0).toUpperCase() + satz.slice(1) + " · according to OpenStreetMap.";
    }]
  ]
});
