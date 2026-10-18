// Tierärzte-Verzeichnis (Community, Reiter „Anlaufstellen“, unter den Tierheimen). Von Hand gepflegt, nicht erzeugt.
// Ein Eintrag zählt nur mit allen fünf Feldern, sonst zeigt ihn die App nicht:
//   { name: "…", stadt: "muenchen", ort: "Viertel (optional)", web: "https://…",
//     quelle: "Webseite der Praxis", geprueft: "JJJJ-MM-TT" }
// Nur öffentliche Angaben: Name, Ort, Webseite. Keine Telefonnummern, keine Öffnungszeiten, keine Personennamen,
// keine Fotos, keine Bewertung, keine Wörter wie „beste“ oder „empfohlen“, kein Notdienst- oder Notfall-Versprechen.
// Aufnahme nur nach Prüfung der Webseite.
// Stand 18.10.2026: noch kein Eintrag geprüft, die App zeigt ehrlich den Leerzustand.
window.TIERAERZTE = { eintraege: [] };
