/* roodle - englisches Wörterbuch, Teil 3: Gassirunden-Sektion (Karte, Stapel, Vorschlag, Losgehen, Abschluss).
 * Aufbau: siehe sprache.js und sprache-en-1.js. Begriffe: Runde = walk, Viertel = neighborhood, Leine = leash.
 */
(function () {
  var exakt = {
    "Gassirunden": "Dog walks", "Nicht immer dieselbe Runde.": "Not always the same walk.",
    "Die Karte konnte nicht geladen werden. Die Runden unten funktionieren trotzdem.": "The map could not be loaded. The walks below still work.",
    "Karte wird geladen …": "Loading map …",
    "Nochmal versuchen": "Try again",
    "Eine Runde entsteht hier aus echten Fuß- und Waldwegen in OpenStreetMap: Sie muss als Schleife aufgehen, mindestens 1,2 km lang sein und in einer Grünfläche liegen, die einen Namen trägt.": "A walk is created here from real footpaths and forest paths in OpenStreetMap: it has to close into a loop, be at least 1.2 km long and lie in a named green space.",
    "Länge und Untergrund sind gerechnet, nicht geschätzt, und ein Ortshinweis steht nur da, wo er in den Daten belegt ist.": "Length and surface are calculated, not estimated, and a note about the place only appears where the data backs it up.",
    "Eine Linie ins Blaue wäre schneller und schlechter als keine.": "A line drawn at random would be quicker and worse than none.",
    "Alles andere funktioniert hier schon: Nachbarn entdecken, schreiben, Spieltreffs und die Spontan-Runde.": "Everything else already works here: discovering neighbors, writing, meetups and the spontaneous walk.",
    "Runde der Woche": "Walk of the week",
    "Eine Runde, die man nicht so kennt.": "A walk you may not know yet.", "Jede Woche kommt eine andere.": "A different one comes every week.",
    "Auf der Karte zeigen": "Show on map",
    "Karte bedienen": "Use the map", "Karte vergrößern": "Zoom in", "Karte verkleinern": "Zoom out", "Ganze Stadt zeigen": "Show whole city",
    "Kartenrand erreicht.": "Edge of the map reached.",
    "Tippe auf die Karte für die große Ansicht": "Tap the map for the large view",
    "Die gestrichelte Linie ist nur ein Vorschlag für heute. Du hast noch keine Runde gewählt.": "The dashed line is only a suggestion for today. You have not chosen a walk yet.",
    "Ihr seid unterwegs:": "You are out walking:",
    "Start der Runde": "Start of the walk",
    "Kein Rundweg": "Not a loop",
    "Der Balken zählt hin UND zurück.": "The bar counts the way there AND back.",
    "Gut zu wissen:": "Good to know:", "Untergrund:": "Surface:",
    "Nach 2 Stunden endet die Runde von selbst.": "After 2 hours the walk ends by itself.",
    "roodle nutzt kein GPS und zeichnet keinen Weg auf. Für die Rückschau merkt sich die App nur, welche Runde ihr gewählt habt, wie lange und wann.": "roodle uses no GPS and records no route. For the recap the app only remembers which walk you chose, how long and when.",
    "Runde beenden": "End walk",
    "Wann geht ihr?": "When are you going?", "Tageszeit wählen": "Choose a time of day", "Wie viel Zeit hast du?": "How much time do you have?",
    "Jetzt": "Now", "Später": "Later", "Früh": "Early",
    "Zeit?": "Time?", "egal": "any",
    "Vorgemerkt:": "Saved:", "Verwerfen": "Discard", "Vorgemerkt.": "Saved.", "Vormerkung verworfen.": "Saved plan discarded.",
    "Vorgemerkt. Die Runde wartet hier, bis ihr loszieht.": "Saved. The walk waits here until you set off.",
    "Runde gestartet.": "Walk started.",
    "Vorherige Runde": "Previous walk", "Nächste Runde": "Next walk",
    "Die einzige geprüfte Runde hier": "The only verified walk here",
    "Jetzt losgehen": "Set off now",
    "heute empfohlen": "recommended today", "Heute empfohlen": "Recommended today", "Warum:": "Why:",
    "Min je Richtung": "min each way", "km einfach": "km one way", "Min": "min",
    "Mehr zur Runde": "More about the walk",
    "Ortskenntnis, keine amtliche Auskunft. Schilder vor Ort gelten.": "Local knowledge, not official information. Signs on site apply.",
    "Ein gutes Stück davon denselben Weg zurück": "A good part of it goes back the same way",
    "Highlights an der Route": "Highlights along the route",
    // Losgehen
    "Bevor ihr losgeht": "Before you set off",
    "roodle fragt euren Standort nicht ab und zeigt niemandem, wo ihr seid.": "roodle does not ask for your location and shows no one where you are.",
    "Wenn ihr unterwegs in anderen Apps euren Standort teilt, dann nicht von der Haustür aus.": "If you share your location in other apps while out and about, then not from your front door.",
    "Sonst weiß jeder, wo ihr wohnt.": "Otherwise everyone knows where you live.",
    "Verstanden, losgehen": "Understood, let's go",
    "Zurück, die Runde beginnt nicht.": "Back, the walk does not start.",
    // Abschluss
    "Runde beendet": "Walk ended", "Schön war's.": "That was lovely.",
    "Die Strecke ist aus der Zeit geschätzt. roodle misst euren Weg nicht mit.": "The distance is estimated from the time. roodle does not measure your route.",
    "Letzte 7 Tage:": "Last 7 days:",
    "Kein Ziel, keine Serie, nur damit du es weißt.": "No goal, no streak, just so you know.",
    "Eine Runde lief aus und wurde geschätzt.": "One walk timed out and was estimated.",
    "(Eine Runde lief aus und wurde geschätzt.)": "(One walk timed out and was estimated.)",
    "Passt": "Okay",
    // Stand-Zeile
    "seit": "for",
    "in der Zeit wäre die Strecke einmal zu schaffen": "in that time the route could be done once",
    "in der Zeit wärt ihr einmal hin und zurück": "in that time you could go there and back once",
    "in der Zeit wäre die Runde einmal zu schaffen": "in that time the walk could be done once",
    "am Umkehrpunkt: ab hier geht es denselben Weg zurück": "at the turnaround point: from here you go back the same way"
  };
  // Tageszeiten, wie sie in „Vorschlag für …" stehen
  var zeiten = { "früh": "early morning", "vormittags": "late morning", "mittags": "midday", "nachmittags": "the afternoon", "abends": "the evening", "jetzt": "now" };
  for (var z in zeiten) {
    exakt["Vorschlag für " + z] = "Suggestion for " + zeiten[z];
    exakt["empfohlen " + z] = "recommended for " + zeiten[z];
    exakt["Für " + z + " vormerken"] = "Save for " + zeiten[z];
    exakt["Du planst für " + z + ". Losgehen kannst du natürlich trotzdem jederzeit."] = "You are planning for " + zeiten[z] + ". Of course you can still set off at any time.";
  }

  var muster = [
    ["Karte von {0} mit Gassirunden, deine Runde läuft", "Map of {0} with dog walks, your walk is running"],
    ["Karte von {0} mit Gassirunden", "Map of {0} with dog walks"],
    ["{0} wählen", "Choose {0}"],
    ["Die Runden für {0} konnten nicht geladen werden. Alles andere funktioniert: Nachbarn entdecken, schreiben, Spontan-Runde.", "The walks for {0} could not be loaded. Everything else works: discovering neighbors, writing, spontaneous walk."],
    ["Die Runden für {0} werden geladen …", "The walks for {0} are loading …"],
    ["Für {0} haben wir noch keine.", "We do not have any for {0} yet."],
    ["Für {0} sind wir damit noch nicht durch, in {n1} anderen deutschen Städten schon.", "We are not through with {0} yet, in {n1} other German cities we are."],
    ["Unterwegs: {0}", "Out walking: {0}"],
    ["zurück geht es denselben Weg, ca. {n0} Min pro Richtung. Der Balken zählt hin UND zurück.", "the way back is the same path, approx. {n0} min each way. The bar counts the way there AND back."],
    ["Vorschlag für {0}", "Suggestion for {0}"],
    ["Alle {n0} Runden als Liste", "All {n0} walks as a list"],
    ["bis {n0} Min", "up to {n0} min"],
    ["Runde {n0} von {n1}", "Walk {n0} of {n1}"],
    ["{n0} Runde zur Auswahl", "{n0} walk to choose from"], ["{n0} Runden zur Auswahl", "{n0} walks to choose from"],
    // Zeitbudget ohne Sackgasse (21.11.2026): der Satz über dem Stapel, wenn längere Runden dazukommen
    ["Keine Runde ist so kurz. Das sind die kürzesten, ab {n0} Minuten.", "No walk is that short. These are the shortest, from {n0} minutes."],
    ["Nur eine Runde passt in {n0} Minuten. Dazu die nächstkürzeren.", "Only one walk fits into {n0} minutes. Here are the next shortest as well."],
    ["Nur eine Runde passt in {n0} Minuten. Dazu die nächstkürzere.", "Only one walk fits into {n0} minutes. Here is the next shortest as well."],
    ["Nur {n0} Runden passen in {n1} Minuten. Dazu die nächstkürzeren.", "Only {n0} walks fit into {n1} minutes. Here are the next shortest as well."],
    ["Nur {n0} Runden passen in {n1} Minuten. Dazu die nächstkürzere.", "Only {n0} walks fit into {n1} minutes. Here is the next shortest as well."],
    ["Einfache Strecke, kein Rundweg: zurück geht es denselben Weg. Hin und zurück ca. {n0} Min · länger als die {n1} Stunden, nach denen die Runde von selbst endet", "Single route, not a loop: you come back the same way. There and back approx. {n0} min · longer than the {n1} hours after which the walk ends by itself"],
    ["Einfache Strecke, kein Rundweg: zurück geht es denselben Weg", "Single route, not a loop: you come back the same way"],
    ["{n0} km einfach", "{n0} km one way"], ["{n0} km", "{n0} km"], ["{n0} Min", "{n0} min"],
    ["★ {0}", "★ {0}"],
    ["Gassirunden öffnen, heute empfohlen: {0}", "Open dog walks, recommended today: {0}"],
    // Abschluss und Stand
    ["Runde beendet nach {0} Minuten.", "Walk ended after {0} minutes."],
    ["Runde beendet nach {n0} Minute. Unter 10 Minuten zählt sie nicht mit.", "Walk ended after {n0} minute. Under 10 minutes it does not count."],
    ["Runde beendet nach {n0} Minuten. Unter 10 Minuten zählt sie nicht mit.", "Walk ended after {n0} minutes. Under 10 minutes it does not count."],
    ["{n0} Runden, ca. {n1} Minuten draußen.", "{n0} walks, approx. {n1} minutes outside."],
    ["{n0} Runden, {n1} Minuten draußen.", "{n0} walks, {n1} minutes outside."],
    ["({n0} Runden liefen aus und wurden geschätzt.)", "({n0} walks timed out and were estimated.)"],
    ["{n0} Runden liefen aus und wurden geschätzt.", "{n0} walks timed out and were estimated."],
    ["Letzte 7 Tage: {n0} Runde · {n1} Minuten draußen.", "Last 7 days: {n0} walk · {n1} minutes outside."],
    ["Letzte 7 Tage: {n0} Runde · ca. {n1} Minuten draußen.", "Last 7 days: {n0} walk · approx. {n1} minutes outside."],
    ["Letzte 7 Tage: {n0} Runden · {n1} Minuten draußen.", "Last 7 days: {n0} walks · {n1} minutes outside."],
    ["Letzte 7 Tage: {n0} Runden · ca. {n1} Minuten draußen.", "Last 7 days: {n0} walks · approx. {n1} minutes outside."],
    ["{n0} Gassirunde mit roodle gegangen.", "{n0} dog walk taken with roodle."],
    ["{n0} Gassirunden mit roodle gegangen.", "{n0} dog walks taken with roodle."],
    ["ca. {n0} km geschätzt", "approx. {n0} km (estimated)"],
    ["in der Zeit wäre die Strecke {n0}× zu schaffen", "in that time the route could be done {n0} times"],
    ["in der Zeit wäre die Runde {n0}× zu schaffen", "in that time the walk could be done {n0} times"],
    ["Hinweg, Umkehrpunkt nach ca. {n0} Min", "outbound, turnaround after approx. {n0} min"],
    ["Rückweg seit ca. {n0} Min", "return leg for approx. {n0} min"]
  ];
  (window.ROODLE_EN_TEILE = window.ROODLE_EN_TEILE || []).push({ exakt: exakt, muster: muster, regeln: [] });
})();
