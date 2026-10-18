// Hundeschulen-Verzeichnis (Community, Reiter „Schulen“). Von Hand gepflegt, nicht erzeugt.
// Ein Eintrag zählt nur mit allen fünf Feldern, sonst zeigt ihn die App nicht:
//   { name: "…", stadt: "muenchen", ort: "Viertel (optional)", web: "https://…",
//     quelle: "Webseite der Schule", geprueft: "JJJJ-MM-TT" }
// Nur öffentliche Geschäftsdaten: Name, Ort, Webseite. Keine Personennamen, keine Fotos, keine
// Bewertung, keine Wörter wie „beste“ oder „empfohlen“. Aufnahme nur nach Prüfung der Webseite;
// ob die Nennung ohne Einwilligung der Schule zulässig ist, klärt Felix vor dem ersten Eintrag.
// Stand 18.10.2026: noch kein Eintrag geprüft, die App zeigt ehrlich den Leerzustand.
window.SCHULEN = { eintraege: [] };
