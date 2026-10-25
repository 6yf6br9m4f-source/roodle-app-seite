// Hundeparks (Community, Reiter „Runden“, unter den Gassirunden). Von Hand gepflegt, nicht erzeugt.
// Gemeint sind eingezäunte Hundefreilaufflächen und Hundewiesen, die es als solche gibt, nicht jede Grünfläche.
// Ein Eintrag zählt nur mit allen Feldern, sonst zeigt ihn die App nicht (parkGueltig in app.js):
//   { schluessel: "kleinbuchstaben-und-bindestriche", name: "…", stadt: "muenchen", ort: "Viertel (optional)",
//     lat: 48.1, lon: 11.5, leine: "frei" | "pflicht" | "teils", eingezaeunt: true | false,
//     web: "https://…", quelle: "Stadtverwaltung, Seite …", geprueft: "JJJJ-MM-TT",
//     freigabe: ["felix", "laura"] }
// freigabe: die Runden-Abstimmung (Daumen von Felix und Laura, Ablage unter PROJEKTE/roodle/runden/). Ohne beide Namen
// zeigt die App den Eintrag nicht. schluessel ist die Kennung für Einchecken und Gefahrenmeldungen auf dem Server
// („park:<schluessel>“) und darf sich nie wieder ändern.
// Nur belegte Angaben: amtliche Seite der Stadt oder des Parks, oder Kartendaten mit Lizenz und Abfragedatum. Keine Bewertung,
// keine Zahl, keine Wörter wie „beste“. Kein Text und keine Daten aus anderen Apps.
// Stand 25.10.2026: noch kein Park belegt und abgestimmt. Die App zeigt dann nichts (kein leerer Kasten, keine Beispielzahl).
window.PARKS = { eintraege: [] };
