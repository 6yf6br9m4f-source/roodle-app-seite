// Highlights der Route (Gassirunden). Von Hand gepflegt, nicht erzeugt, nie aus dem Netz geladen.
// Ein Eintrag zählt nur mit allen Pflichtfeldern, sonst zeigt ihn die App nicht:
//   { stadt: "muenchen", runde: "flaucher", name: "…", art: "aussicht", lat: 48.1, lon: 11.5,
//     web: "https://…", quelle: "Name der Quelle", geprueft: "JJJJ-MM-TT",
//     hund: "optional: ein Satz zu Hunden, nur wenn die Quelle ihn selbst sagt" }
// art: aussicht, wiese, wasser, denkmal, einkehr, natur, bauwerk. runde ist der Schlüssel der Runde (zum Beispiel
// „flaucher“). lat und lon sind die Lage des Ortes; die App rechnet daraus den Abstand zur Linie der Runde und zeigt
// nur Orte bis 60 m Abstand, höchstens fünf je Runde. Quellen sind amtlich oder überprüfbar (Stadt, Schlösserverwaltung,
// Landesämter, OpenStreetMap mit Abfragedatum), keine Blogs ohne Beleg, keine Bewertungsportale, keine Erinnerung.
// Keine Fotos, keine Bewertung, kein „schönster“. Was sich nicht belegen lässt, steht hier nicht.
// Stand 19.10.2026: noch kein Eintrag belegt, die App zeigt dann bei der Runde nichts an.
window.HIGHLIGHTS = { eintraege: [] };
