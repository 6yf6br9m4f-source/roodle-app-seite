/* roodle - Sprachwechsel, Wörterbuch Teil 5 (22.10.2026): Platz für Nachträge, die die Prüfung auf stehengebliebene
 * deutsche Texte findet. index.html lädt die Datei, damit ein Nachtrag keine Änderung am Gerüst braucht. */
(window.ROODLE_EN_TEILE = window.ROODLE_EN_TEILE || []).push({
  exakt: {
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
    // Match-Fenster auf das Nötige (19.11.2026)
    "Größe": "Size", "Energie": "Energy", "Spielt gern": "Likes to play", "Verträglich": "Gets along", "unter einem Jahr": "under a year",
  },
  muster: [
    ["{0} ist dazugekommen.", "{0} has been added."], ["{0} ist gespeichert.", "{0} is saved."], ["{0} ist entfernt.", "{0} has been removed."],
    // Fertig-Bild 14.11.2026, Autobau: Zahl der Runden neben jeder Stadt im Kurzstart, Ansage nach der Wahl, Überschrift bei höchstens vier Runden
    ["{n0} Runden", "{n0} walks"], ["{n0} Runde", "{n0} walk"],
    ["{0} gewählt, {n1} Runden.", "{0} selected, {n1} walks."], ["{0} gewählt, {n1} Runde.", "{0} selected, {n1} walk."],
    ["{0} gewählt, noch keine Runden.", "{0} selected, no walks yet."],
    ["{n0} Runden in {1}.", "{n0} walks in {1}."], ["{n0} Runde in {1}.", "{n0} walk in {1}."],
    // Match-Fenster auf das Nötige (19.11.2026)
    ["Mehr zu {0}", "More about {0}"],
  ],
  regeln: [],
});
