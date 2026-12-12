/* roodle - Sprachwechsel, Wörterbuch Teil 5 (22.10.2026): Platz für Nachträge, die die Prüfung auf stehengebliebene
 * deutsche Texte findet. index.html lädt die Datei, damit ein Nachtrag keine Änderung am Gerüst braucht. */
(window.ROODLE_EN_TEILE = window.ROODLE_EN_TEILE || []).push({
  exakt: {
    // Ende des Tagesvorrats in Entdecken (29.11.2026, TAGESENDE_SATZ; seit 30.11.2026 ohne Hinweis aufs Wiederkommen)
    "Für heute reicht es.": "That's enough for today.",
    // Filter der Rundenliste ohne Treffer (02.12.2026, FILTER_LEER_SATZ in app.js)
    "Keine Runde passt zu diesen Filtern.": "No walk matches these filters.",
    "Filter zurücksetzen": "Reset filters",
    // Leinenquelle an den Runden außerhalb Münchens (02.12.2026, leineHerkunftBlock in app.js)
    "Leinenregel:": "Leash rule:",
    "Quelle belegt": "source confirmed",
    "Quelle unbekannt, bitte vor Ort auf Schilder achten": "source unknown, please check the signs on site",
    // Ungeklärte Regel für Hunde an einer Anlage der Runde (05.12.2026, hundeverbotHinweisBlock in app.js)
    "Ob Hunde hier erlaubt sind, ist nicht geklärt, bitte die Schilder am Eingang beachten.": "It is not clear whether dogs are allowed here, please follow the signs at the entrance.",
    // Abgewiesenes Speichern auf dem Gerät (07.12.2026, SPEICHERN_ABGEWIESEN_PROFIL und _FOTO in app.js)
    "Nicht gespeichert, dein Gerät nimmt die Änderung gerade nicht an. Dein bisheriges Profil ist unverändert.": "Not saved, your device is not accepting this change right now. Your previous profile is unchanged.",
    "Nicht gespeichert, dein Gerät nimmt das Foto gerade nicht an. Dein bisheriges Hundefoto ist unverändert.": "Not saved, your device is not accepting this photo right now. Your previous dog photo is unchanged.",
    // Fehler an einer Runde melden (05.12.2026, rundeMeldenBlock in app.js)
    "Stimmt hier etwas nicht?": "Something wrong here?",
    // Eigene Tagesgrenze im Profil mit Konto (30.11.2026)
    "Vorschläge am Tag": "Suggestions per day",
    "Wie viele Hunde du unter Entdecken am Tag siehst. Die Wahl bleibt auf diesem Gerät.": "How many dogs you see under Discover each day. Your choice stays on this device.",
    // Deine Hunde (14.11.2026)
    "Hund hinzufügen": "Add dog", "Weiteren Hund hinzufügen": "Add another dog", "Deine Hunde": "Your dogs",
    "Bearbeiten": "Edit", "Entfernen": "Remove", "Behalten": "Keep", "Rasse": "Breed", "Alter in Jahren": "Age in years", "Eigenheiten": "Quirks",
    // Fertig-Bild 14.11.2026, Autobau: Kurzstart, Profil ohne Hund, Willkommen der schlanken Fassung
    "Wo geht ihr Gassi?": "Where do you go for walks?",
    "Wähl deine Stadt, dann siehst du sofort ihre Runden. Ein Hundeprofil kannst du später im Profil anlegen, wenn du magst.":
      "Choose your city and you will see its walks right away. You can create a dog profile later in your profile, if you like.",
    "(freiwillig, hilft bei der Runde des Tages)": "(optional, helps with the walk of the day)",
    "Runden zeigen": "Show walks",
    "noch keine Runden": "no walks yet",
    "Alles bleibt auf diesem Gerät: kein Konto, kein Standort. roodle ist ab 18.": "Everything stays on this device: no account, no location. roodle is for ages 18 and up.",
    "Alles bleibt auf diesem Gerät: kein Konto, kein Standort.": "Everything stays on this device: no account, no location.",
    "Noch kein Hundeprofil.": "No dog profile yet.",
    "Für die Runden brauchst du keins. Mit Hundeprofil sucht roodle die Runde des Tages nach eurem Tempo aus. Es bleibt auf diesem Gerät.":
      "You don't need one for the walks. With a dog profile, roodle picks the walk of the day to suit your pace. It stays on this device.",
    "Hundeprofil anlegen": "Create dog profile",
    "Kein Hundeprofil angelegt. Deine Runden bleiben, wie sie sind.": "No dog profile created. Your walks stay as they are.",
    "Ohne Konto, ohne Standort: alles bleibt auf deinem Gerät.": "No account, no location: everything stays on your device.",
    "Andere Menschen und Hunde zeigt roodle nicht, und es erfindet keine.": "roodle does not show other people and dogs, and it does not invent any.",
    // Vorschau auf dem Willkommen (Tester, 23.11.2026)
    "Was dich erwartet": "What to expect",
    "Runden nach der Zeit, die ihr habt": "Walks that fit the time you have",
    "Gassi starten, danach eine Rückschau": "Start a walk, then look back on it",
    "Hundeprofil freiwillig, ohne Konto": "Dog profile optional, no account",
    "Gassirunden in deiner Stadt mit Karte": "Dog walks in your city, with a map",
    "Passung nach Größe, Energie, Spielweise": "Matched by size, energy and play style",
    "Spieltreffs mit deinen Matches im Chat": "Playdates with your matches in the chat",
    // Schritte und Ausblick auf dem Willkommen (Tester, 29.11.2026)
    "Wähl eine Runde, die zu eurer Zeit passt.": "Pick a walk that fits your time.",
    // Das geschützte Leerzeichen vor dem letzten Wort ( ) hält es mit dem vorletzten zusammen (START_SCHRITTE_KLAR, Tester 01.12.2026).
    "Starte die Runde, am Ende siehst du Zeit und ungefähre Strecke.": "Start the walk, at the end you’ll see the time and rough distance.",
    // Strecke ehrlich als geschätzt (Tester, 02.12.2026, START_STRECKE_GESCHAETZT): die Strecke kommt aus der Zeit, nicht aus einer Ortung
    "Starte die Runde, am Ende siehst du die Zeit und eine daraus geschätzte Strecke.": "Start the walk; at the end you see the time and a distance estimated from it.",
    "Leg ein Hundeprofil an, wenn du magst, ohne Konto.":"Add a dog profile if you like, no account needed.",
    // Der Kern einmal (Tester, 29.11.2026, START_EIN_SATZ): der erste Schritt fragt nach der Zeit
    "Sag, wie viel Zeit ihr habt, und sieh passende Runden.": "Tell us how much time you have and see walks that fit.",
    "Sag, wie viel Zeit ihr habt, und sieh passende Runden": "Tell us how much time you have and see walks that fit",
    // Schritte klar und freiwillig (Tester, 01.12.2026, START_SCHRITTE_KLAR);   hält die letzten zwei Wörter zusammen
    "Wähl eine Gassirunde, die zu eurer Zeit passt.": "Pick a dog walk that fits your time.",
    "Ein Hundeprofil ist freiwillig und bleibt auf deinem Gerät.": "A dog profile is optional and stays on your device.",
    "Ein Hundeprofil ist freiwillig.": "A dog profile is optional.",
    // Unterzeile nennt den Nutzen (Tester, 30.11.2026, START_NUTZEN)
    "Neue Wege für euch beide, direkt in deiner Stadt.": "New walks for you both, right in your city.",
    // Untertitel nennt, was heute geht (Tester, 04.12.2026, START_UNTERZEILE_HEUTE)
    "Gassirunden für euch beide, direkt in deiner Stadt.": "Dog walks for you both, right in your city.",
    "Wähl eine Gassirunde in deiner Stadt, mit Karte.": "Pick a dog walk in your city, with a map.",
    "Entdecke Hunde mit Passung nach Größe, Energie und Spielweise.": "Discover dogs matched by size, energy and play style.",
    "Verabrede mit deinen Matches im Chat einen Spieltreff.": "Arrange a playdate with your matches in the chat.",
    "Zuerst wählst du deine Stadt, dann siehst du die Runden dort.": "First pick your city, then you’ll see its walks.",
    // Ablauf nach dem Knopf (Tester, 07.12.2026, START_PROFIL_KNOPF): ohne Anmeldung mit dem Satz zum Konto, dazu die Schaltfläche zum Profil
    "Zuerst wählst du deine Stadt, dann siehst du die Runden dort, ganz ohne Konto.": "First pick your city, then you’ll see its walks, no account needed.",
    "Hundeprofil ansehen": "View dog profile",
    // Ausblick unter den Schritten (Tester, 02.12.2026, START_AUSBLICK): ohne Datum, nur mit der Bedingung
    "Passende Hunde und Spieltreffs kommen dazu, sobald Nachbarn in deiner Stadt dabei sind.": "Matching dogs and playdates join in once neighbors in your city are on board.",
    // Ausblick einladend (Tester, 07.12.2026, START_AUSBLICK_EINLADEND): dieselbe Bedingung, beginnt mit den Nachbarn
    "Mit Nachbarn aus deiner Stadt findest du hier auch Hunde, die zu deinem passen, und Spieltreffs.": "With neighbors from your city, you will also find dogs that suit yours and playdates here.",
    // Knopf des Willkommens (Tester, 24.11.2026)
    "Runden entdecken": "Explore walks",
    // Match-Fenster auf das Nötige (19.11.2026)
    "Größe": "Size", "Energie": "Energy", "Spielt gern": "Likes to play", "Verträglich": "Gets along", "unter einem Jahr": "under a year",
    // Leinenregel mit Quelle an den Münchner Runden (22.11.2026)
    "Leinenregel:": "Leash rule:", "amtlich belegt": "officially confirmed",
    "nicht amtlich belegt, Empfehlung Leine": "not officially confirmed, leash recommended",
    "Eine eigene Leinenregel für diesen Park fanden wir nicht. Es gilt die allgemeine Hundeverordnung der Stadt.":
      "We found no leash rule of its own for this park. The city's general dog ordinance applies.",
    "Hundeverordnung der Landeshauptstadt München": "Dog ordinance of the City of Munich",
    // Nachgefüllte Runden der dünnen Städte (Vorgang 2026-11-22-0656)
    "OpenStreetMap, Fläche der Runde": "OpenStreetMap, area of the walk",
    "Eine amtliche Leinenregel für diese Fläche haben wir nicht nachgeschlagen. Vor Ort gelten die Schilder und die Regeln der Stadt.":
      "We have not looked up an official leash rule for this area. Signs on site and the city's rules apply.",
    "muenchen.travel, Hinweis auf Leinenpflicht in den südlichen Isarauen": "muenchen.travel, note on leash rules in the southern Isar meadows",
    "Bayerische Schlösserverwaltung, Faltblatt Englischer Garten": "Bavarian Palace Department, Englischer Garten leaflet",
    "muenchen.de, Hirschgarten mit Wildgehege (ohne Angabe zu Hunden)": "muenchen.de, Hirschgarten with deer enclosure (no information on dogs)",
    "Abendzeitung München, ältere Meldung vom 13.05.2013": "Abendzeitung München, older report from 13.05.2013",
    "Bayerische Schlösserverwaltung, Anlagenvorschrift Maximiliansanlagen, Nr. 7 und 8": "Bavarian Palace Department, park rules Maximiliansanlagen, no. 7 and 8",
    "muenchen.de, Wälder": "muenchen.de, forests",
    "LfU, Liste der Landschaftsschutzgebiete Oberbayern": "LfU, list of landscape protection areas in Upper Bavaria",
    "risi.muenchen.de, Vorlage 4747045": "risi.muenchen.de, council paper 4747045",
    "risi.muenchen.de, Vorlage 4856657": "risi.muenchen.de, council paper 4856657",
    "Freianlagenordnung Olympiapark, Stand 07.25": "Olympiapark grounds rules, as of 07.25",
    "Bayerische Schlösserverwaltung, Anlagenvorschrift Nymphenburg, Nr. 1, 7 und 8": "Bavarian Palace Department, park rules Nymphenburg, no. 1, 7 and 8",
    // Vier neue Münchner Runden (22.11.2026, Sitzung roodle-muenchen-6): Namen, Charakter, Boden, Hinweis, Quellen
    "Südliche Fröttmaninger Heide": "Southern Fröttmaninger Heide", "Panzerwiese und Hartelholz": "Panzerwiese and Hartelholz",
    "Truderinger Wald": "Trudering Forest",
    "Naturschutzgebiet mit Landschaftssee, still und grün.": "Nature reserve with a lake, quiet and green.",
    "Offene Heide mit weitem Himmel, früh am Morgen am schönsten.": "Open heath under a wide sky, best early in the morning.",
    "Weite Wiese und Wald, wenig los am Abend.": "Wide meadow and woods, few people in the evening.",
    "Stiller Forst am östlichen Stadtrand.": "Quiet forest on the eastern edge of the city.",
    "Heidewege": "Heath paths", "Feldwege und Waldwege": "Field and forest paths", "Forststraßen und Waldwege": "Forest roads and forest paths",
    "Naturschutzgebiet: Hunde dürfen nicht frei laufen, die Wege nicht verlassen, im Landschaftssee wird nicht gebadet.":
      "Nature reserve: dogs must not run free or leave the paths, and there is no swimming in the lake.",
    "Leinenpflicht in allen Zonen, kurze Leine bis 2 m. Wegen Munitionsresten nur auf den mit Holzpfosten markierten Wegen bleiben. Die Linie folgt Wegen aus OpenStreetMap; ob sie markiert sind, ist nicht geprüft.":
      "Leash required in all zones, short leash up to 2 m. Because of old munitions, stay on the paths marked with wooden posts. The line follows paths from OpenStreetMap; whether they are the marked ones has not been checked.",
    "Naturschutzgebiet: Hunde dürfen nicht frei laufen, auch nicht auf der weiten Wiese.":
      "Nature reserve: dogs must not run free, not even on the wide meadow.",
    "Auf den Rad- und Waldstraßen wird es schnell: dort die Leine kurz nehmen (Empfehlung, keine amtliche Regel gefunden).":
      "Bikes move fast on the cycle and forest roads: keep the leash short there (recommendation, no official rule found).",
    "Verordnung über das Naturschutzgebiet Allacher Lohe, Stadtrecht München A11": "Ordinance on the Allacher Lohe nature reserve, Munich city law A11",
    "Verordnung über das Naturschutzgebiet Panzerwiese und Hartelholz, Stadtrecht München A13": "Ordinance on the Panzerwiese and Hartelholz nature reserve, Munich city law A13",
    "muenchenwiki, Truderinger Wald": "muenchenwiki, Trudering Forest",
    "stadt.muenchen.de, Fröttmaninger Heide": "stadt.muenchen.de, page on the Fröttmaninger Heide",
    // Viertel ohne eigene Runde (22.11.2026)
    "Runden in der Nähe": "Walks nearby",
    // Englisch für München vollständig (22.11.2026): was die Prüfung in der Münchner Rundenansicht noch deutsch fand
    "Start: Hier beginnt die Runde.": "Start: this is where the walk begins.",
    "Heute empfohlen:": "Recommended today:",
    "© OpenStreetMap-Mitwirkende": "© OpenStreetMap contributors",
    "© OpenStreetMap-Mitwirkende (ODbL)": "© OpenStreetMap contributors (ODbL)",
    "Vorschlag": "Suggestion",
    "am Start": "at the start", "am Ende der Route": "at the end of the route", "im ersten Drittel": "in the first third",
    "auf halber Strecke": "halfway along", "im letzten Drittel": "in the last third",
    "Einfache Strecke, kein Rundweg: zurück geht es denselben Weg.": "Single route, not a loop: you come back the same way.",
    // Satz „Warum es passt“ auf der Vorschlagskarte (30.11.2026, WARUM_* in app.js): jeder Baustein, der Rahmen steht unter muster
    "gleich groß": "the same size", "fast gleich groß": "almost the same size",
    "gleich viel Energie": "the same energy", "ähnlich viel Energie": "similar energy",
    "beide mögen Apportieren": "both like fetching", "beide mögen Nachjagen": "both like chasing", "beide mögen Zerrspiele": "both like tug games",
    "beide mögen Raufen": "both like rough play", "beide mögen Schnüffeln": "both like sniffing", "beide lieber für sich": "both prefer their own space",
    "beide mögen ruhige Begegnungen": "both like calm meetings", "beide mögen andere Hunde": "both like other dogs",
    "beide mögen neue Menschen": "both like new people", "beide sind kinderfreundlich": "both are good with children",
    "beide vertragen Katzen": "both get along with cats", "beide sind zuverlässig im Freilauf": "both are reliable off the lead",
    "Wenig gemeinsam bei Größe, Energie und Spielweise.": "Little in common in size, energy and play style.",
    // Hinweis zur Passung im Profil (01.12.2026, PASSUNG_HINWEIS in app.js)
    "Wenn roodle Hunde zusammenbringt, rechnet die Passung vor allem mit Größe, Energie, Spielweise und Verträglichkeit. Rasse, Geschlecht und Foto zählen nie.":
      "When roodle brings dogs together, the match score mainly uses size, energy, play style and compatibility. Breed, sex and photo never count.",
    // Restzahl im Kopf von Entdecken (03.12.2026): die Einzahl beim letzten Vorschlag, die Mehrzahl und der Titel stehen unter muster
    "noch 1 Wischer": "1 swipe left",
    // Dünne Stadt in der Rundenliste (05.12.2026, duennSatz in app.js): die Einzahl hier, die Mehrzahl unter muster
    "Hier liegt bisher 1 Runde.": "So far there is 1 walk here.",
    // Runde vom Vortag, die nie beendet wurde (07.12.2026, gassiLiegengeblieben in app.js); der Name steht unter muster
    "Diese Runde lief schon an einem früheren Tag.": "This walk was started on an earlier day.",
    // Runde, die seit über vier Stunden läuft (07.12.2026, gassiZuLang in app.js)
    "Diese Runde läuft schon seit über vier Stunden.": "This walk has been running for more than four hours.",
    "Beenden zählt sie mit ihrer üblichen Dauer als geschätzt, Verwerfen zählt nichts.": "Ending counts it with its usual length as an estimate, discarding counts nothing.",
    "Runde gezählt, die Dauer ist geschätzt.": "Walk counted, the length is estimated.",
    "Runde verworfen, sie zählt nicht mit.": "Walk discarded, it does not count.",
  },
  muster: [
    // Gesprochene Beschriftung jeder Runde in Rundenliste, Karte und Rundendetail (06.12.2026, rundeSprechText in app.js)
    ["Heute empfohlen: {0}, {n0} Kilometer einfache Strecke, etwa {n1} Minuten je Richtung", "Recommended today: {0}, {n0} kilometers one way, about {n1} minutes each way"],
    ["Heute empfohlen: {0}, {n0} Kilometer, etwa {n1} Minuten", "Recommended today: {0}, {n0} kilometers, about {n1} minutes"],
    ["{0}, {n0} Kilometer einfache Strecke, etwa {n1} Minuten je Richtung", "{0}, {n0} kilometers one way, about {n1} minutes each way"],
    ["{0}, {n0} Kilometer, etwa {n1} Minuten", "{0}, {n0} kilometers, about {n1} minutes"],
    ["{0} ist dazugekommen.", "{0} has been added."], ["{0} ist gespeichert.", "{0} is saved."], ["{0} ist entfernt.", "{0} has been removed."],
    // Fertig-Bild 14.11.2026, Autobau: Zahl der Runden neben jeder Stadt im Kurzstart, Ansage nach der Wahl, Überschrift bei höchstens vier Runden
    ["{n0} Runden", "{n0} walks"], ["{n0} Runde", "{n0} walk"],
    ["{0} gewählt, {n1} Runden.", "{0} selected, {n1} walks."], ["{0} gewählt, {n1} Runde.", "{0} selected, {n1} walk."],
    ["{0} gewählt, noch keine Runden.", "{0} selected, no walks yet."],
    ["{n0} Runden in {1}.", "{n0} walks in {1}."], ["{n0} Runde in {1}.", "{n0} walk in {1}."],
    // Match-Fenster auf das Nötige (19.11.2026)
    ["Mehr zu {0}", "More about {0}"],
    // Leinenregel mit Quelle (22.11.2026): Abrufdatum hinter jeder Quelle
    ["(amtlich, abgerufen {0})", "(official, retrieved {0})"], ["(nicht amtlich, abgerufen {0})", "(not official, retrieved {0})"],
    // Viertel ohne eigene Runde (22.11.2026): Satz über den nächsten Runden und der Grund an der Empfehlung
    ["In {0} gibt es noch keine eigene Runde. Die nächsten liegen in Nachbarvierteln:", "There is no walk in {0} itself yet. The nearest are in neighboring neighborhoods:"],
    ["In {0} gibt es noch keine eigene Runde. Die nächsten liegen im Nachbarviertel {1}:", "There is no walk in {0} itself yet. The nearest are in neighboring {1}:"],
    ["In {0} gibt es noch keine eigene Runde. Die nächste liegt im Nachbarviertel {1}:", "There is no walk in {0} itself yet. The nearest is in neighboring {1}:"],
    ["im Nachbarviertel {0}", "in neighboring {0}"],
    // Englisch für München vollständig (22.11.2026): Lage eines Highlights, Quellenzeile, Vorlesename des Links
    ["direkt an der Route, {0}", "right on the route, {0}"],
    ["etwa {n0} m neben der Route, {1}", "about {n0} m from the route, {1}"],
    ["Quelle: {0}, geprüft am {1}.", "Source: {0}, checked on {1}."],
    ["OpenStreetMap zu {0}", "OpenStreetMap entry for {0}"],
    // Die einfache Strecke, die hin und zurück länger dauert als zwei Stunden, mit Viertel dahinter (Isarufer-Weg, 140 Min):
    // Die Zeile zerfällt am Mittelpunkt und am Satzende in diese Stücke.
    ["Hin und zurück ca. {n0} Min", "There and back approx. {n0} min"],
    ["länger als die {n0} Stunden, nach denen die Runde von selbst endet", "longer than the {n0} hours after which the walk ends by itself"],
    // Satz „Warum es passt“ (30.11.2026): ein oder zwei Bausteine aus dem Teil exakt im Rahmen
    ["Warum es passt: {0} und {1}.", "Why it fits: {0} and {1}."], ["Warum es passt: {0}.", "Why it fits: {0}."],
    // Restzahl im Kopf von Entdecken und ihr Titel (03.12.2026); an der Tagesgrenze steht dort nichts
    ["noch {n0} Wischer", "{n0} swipes left"],
    ["{n0} von {n1} Wischern heute übrig", "{n0} of {n1} swipes left today"],
    // Erklärung der Tagesgrenze in den Einstellungen mit Konto (05.12.2026), die Zahl aus TAGES_WISCHER
    ["roodle zeigt dir höchstens {n0} Vorschläge am Tag, damit die Suche kurz bleibt und mehr Zeit für deinen Hund draußen bleibt.", "roodle shows you at most {n0} suggestions a day, so the search stays short and there is more time outside with your dog."],
    // Dünne Stadt in der Rundenliste (05.12.2026)
    ["Hier liegen bisher {n0} Runden.", "So far there are {n0} walks here."],
    // Runde vom Vortag, die nie beendet wurde (07.12.2026)
    ["Nicht beendet: {0}", "Not ended: {0}"],
  ],
  regeln: [],
});
