// Nutzungsbedingungen für das Konto (Entdecken, Matches, Chats). Erste Fassung 21.10.2026, von Felix im Sprint freigegeben
// („kannst du die schlüsselfertig ausarbeiten?“, „big sprint ab ins ziel“); eine anwaltliche Durchsicht steht aus.
// Stand 14.11.2026 (Vorgang „Konto-Texte ehrlich“): Die Frist für Meldungen ist Felix' Zusage vom 14.11.2026 (E5 im Fertig-Bild:
// „Meldungen binnen 24 Stunden, auch am Wochenende: ja“; seit 19.12.2026 72 Stunden, siehe unten). „Sperren“ meint die Kontosperre aus dem Datenbank-Bündel
// (backend/schema-021); die Konto-Fassung wird erst eingereicht, wenn sie live ist. Welche Zusage an welcher Funktion hängt:
// backend/TEXTE-1.1.md, Abschnitt „Welcher Text an welcher Funktion hängt“.
// Apple verlangt bei Inhalten von Nutzern (Richtlinie 1.2), dass man Bedingungen mit null Toleranz für anstößige
// Inhalte annimmt, bevor man andere sieht und schreibt. In App Store Connect gilt Apples Standard-Lizenzvertrag.
// Geladen wird die Datei nur zusammen mit dem Konto (scripts/app-konto.mjs für das iPhone-Paket, seite-veroeffentlichen.mjs für
// die Web-Fassung); konto.js zeigt sie im Anmelden-Dialog. Keine Gedankenstriche, „roodle“ klein.
// Stand 19.12.2026 (Vorgang 2026-12-19-1309, Felix' Wahl (a), Abnahme 15.12.2026 Fund B3): Die Haftung ist ohne „kostenlos“
// und ohne „ohne Gewähr“ neu geschrieben, weil roodle plus ein Abo ist; Felix gibt den Wortlaut frei. Der Absatz „roodle plus“
// trägt als drittes Feld "plus" und steht nur, solange PREMIUM_SICHTBAR an ist (absaetzeJetzt, aufgerufen von konto.js).
// Der neue Stand zeigt die Bedingungen wie zugesagt vor der nächsten Anmeldung zum Annehmen.
// Stand 19.12.2026 (Vorgang 2026-12-19-1310, Entscheidung von Felix und Laura): Die Frist für Meldungen ist 72 statt 24 Stunden,
// weiter auch am Wochenende; Drohung, Gewalt und Gefahr für Kinder vorrangig, bei akuter Gefahr die Polizei. Dieselbe Zahl steht in
// MELDEFRIST_STUNDEN (scripts/moderation-stand.mjs); scripts/moderation.test.mjs („Meldefrist: …“) hält beide gleich. Der Stand
// bleibt 19.12.2026: Die Fassung von heute ist noch nicht ausgeliefert, niemand hat sie schon angenommen.
window.ROODLE_BEDINGUNGEN = {
  stand: "19.12.2026",
  entwurf: false,
  absaetze: [
    ["Worum es geht", "Mit einem Konto findest du Hunde und ihre Menschen aus allen Städten, ihr wufft euch und schreibt euch nach einem Match, um zusammen Gassi zu gehen. Das Konto ist freiwillig; die Gassirunden gehen auch ohne."],
    ["Anbieter", "roodle ist ein Angebot von Felix Grams. Anschrift und Kontakt stehen auf roodle-app.de/anbieter. Diese Bedingungen gelten zwischen dir und dem Anbieter, nicht zwischen dir und Apple."],
    ["Ab 18", "Ein Konto haben nur Menschen ab 18 Jahren. Du machst wahre Angaben über dich und deinen Hund, legst nur ein Konto an und gibst deine Anmeldung an niemanden weiter."],
    ["Keine Toleranz für anstößige Inhalte", "Nicht erlaubt sind Beleidigung, Belästigung, Drohung und Hetze, Nacktheit und sexuelle Inhalte, Gewalt, Werbung und Verkauf, auch nicht von Tieren, falsche Angaben und Fotos von anderen Menschen ohne deren Einverständnis. Das gilt für Profil, Fotos und Nachrichten."],
    ["Deine Inhalte", "Was du ins Konto stellst, bleibt deins. Du erlaubst uns, es anderen angemeldeten Menschen in roodle zu zeigen, solange dein Konto besteht. Du stellst nur Fotos und Texte ein, an denen du die Rechte hast."],
    ["Melden und Blockieren", "Unter jeder Profilkarte und in jedem Chat stehen „Melden“ und „Blockieren“; eine einzelne Nachricht meldest du, indem du sie lange drückst. Blockieren wirkt sofort und in beide Richtungen. Meldungen sieht nur das roodle-Team; wir sehen jede Meldung innerhalb von 72 Stunden an, auch am Wochenende, und entfernen Inhalte, die gegen diese Regeln verstoßen. Meldungen über Drohungen, Gewalt gegen Menschen oder Tiere und Inhalte, die Kinder gefährden, sehen wir vorrangig an. Bist du oder ist jemand in akuter Gefahr, ruf sofort die Polizei unter 110. Was dann mit dem Konto geschieht, steht unter „Sperren und Löschen“."],
    ["Treffen", "Ihr verabredet euch selbst und trefft euch auf eigene Verantwortung. roodle vermittelt nur den Kontakt und prüft niemanden. Trefft euch beim ersten Mal an einem belebten, öffentlichen Ort, und achtet auf eure Hunde."],
    // „sperren“: die Kontosperre aus dem Datenbank-Bündel (schema-021), siehe Kopf.
    ["Sperren und Löschen", "Verstößt ein Konto gegen diese Regeln, dürfen wir Inhalte entfernen und das Konto sperren oder löschen. Du kannst dein Konto jederzeit unter Profil, Konto löschen. Was wir speichern und wie lange, steht in der Datenschutzerklärung auf roodle-app.de/datenschutz."],
    ["roodle plus", "roodle ist ohne Abo nutzbar. roodle plus ist ein freiwilliges Abo, das du über Apple abschließt, verlängerst und kündigst; für den Kauf gelten Apples Bedingungen (Standard-Lizenzvertrag). Was roodle plus enthält und was es kostet, steht vor dem Kauf auf der Seite roodle plus in der App. Kündigen kannst du in der Abo-Verwaltung von Apple; wer sein Konto löscht, kündigt damit das Abo nicht.", "plus"],
    ["Haftung", "Wir stellen roodle mit Sorgfalt bereit, können aber nicht zusagen, dass die App jederzeit fehlerfrei und ohne Unterbrechung läuft. Für Treffen, Runden und Absprachen untereinander seid ihr selbst verantwortlich. Wir haften unbeschränkt bei Vorsatz und grober Fahrlässigkeit sowie bei Schäden an Leben, Körper oder Gesundheit; im Übrigen nur, wenn wir eine wesentliche Pflicht verletzen, und dann begrenzt auf den vorhersehbaren Schaden. Die Haftung nach dem Produkthaftungsgesetz bleibt unberührt."],
    ["Änderungen", "Ändern sich diese Bedingungen, zeigt roodle dir das vor der nächsten Anmeldung, und du nimmst sie neu an. Es gilt deutsches Recht."],
    ["Kontakt", "Fragen und Hinweise an hello@roodle-app.de."],
  ],
  // Die Absätze, die gerade gelten: der Absatz „roodle plus“ nur, wenn plus in der App sichtbar ist.
  absaetzeJetzt(plusSichtbar) {
    return this.absaetze.filter((a) => a[2] !== "plus" || plusSichtbar === true);
  },
};
