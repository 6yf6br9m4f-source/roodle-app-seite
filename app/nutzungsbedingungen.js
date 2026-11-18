// Nutzungsbedingungen für das Konto (Entdecken, Matches, Chats). Erste Fassung 21.10.2026, von Felix im Sprint freigegeben
// („kannst du die schlüsselfertig ausarbeiten?“, „big sprint ab ins ziel“); eine anwaltliche Durchsicht steht aus.
// Stand 14.11.2026 (Vorgang „Konto-Texte ehrlich“): Die Frist für Meldungen ist Felix' Zusage vom 14.11.2026 (E5 im Fertig-Bild:
// „Meldungen binnen 24 Stunden, auch am Wochenende: ja“). „Sperren“ meint die Kontosperre aus dem Datenbank-Bündel
// (backend/schema-021); die Konto-Fassung wird erst eingereicht, wenn sie live ist. Welche Zusage an welcher Funktion hängt:
// backend/TEXTE-1.1.md, Abschnitt „Welcher Text an welcher Funktion hängt“.
// Apple verlangt bei Inhalten von Nutzern (Richtlinie 1.2), dass man Bedingungen mit null Toleranz für anstößige
// Inhalte annimmt, bevor man andere sieht und schreibt. In App Store Connect gilt Apples Standard-Lizenzvertrag.
// Geladen wird die Datei nur zusammen mit dem Konto (scripts/app-konto.mjs für das iPhone-Paket, seite-veroeffentlichen.mjs für
// die Web-Fassung); konto.js zeigt sie im Anmelden-Dialog. Keine Gedankenstriche, „roodle“ klein.
window.ROODLE_BEDINGUNGEN = {
  stand: "14.11.2026",
  entwurf: false,
  absaetze: [
    ["Worum es geht", "Mit einem Konto findest du Hunde und ihre Menschen aus deiner Stadt, ihr wufft euch und schreibt euch nach einem Match, um zusammen Gassi zu gehen. Das Konto ist freiwillig und kostenlos; die Gassirunden gehen auch ohne."],
    ["Anbieter", "roodle ist ein Angebot von Felix Grams. Anschrift und Kontakt stehen auf roodle-app.de/anbieter. Diese Bedingungen gelten zwischen dir und dem Anbieter, nicht zwischen dir und Apple."],
    ["Ab 18", "Ein Konto haben nur Menschen ab 18 Jahren. Du machst wahre Angaben über dich und deinen Hund, legst nur ein Konto an und gibst deine Anmeldung an niemanden weiter."],
    ["Keine Toleranz für anstößige Inhalte", "Nicht erlaubt sind Beleidigung, Belästigung, Drohung und Hetze, Nacktheit und sexuelle Inhalte, Gewalt, Werbung und Verkauf, auch nicht von Tieren, falsche Angaben und Fotos von anderen Menschen ohne deren Einverständnis. Das gilt für Profil, Fotos und Nachrichten."],
    ["Deine Inhalte", "Was du ins Konto stellst, bleibt deins. Du erlaubst uns, es anderen Menschen in deiner Stadt in roodle zu zeigen, solange dein Konto besteht. Du stellst nur Fotos und Texte ein, an denen du die Rechte hast."],
    ["Melden und Blockieren", "Unter jeder Profilkarte und in jedem Chat stehen „Melden“ und „Blockieren“; eine einzelne Nachricht meldest du, indem du sie lange drückst. Blockieren wirkt sofort und in beide Richtungen. Meldungen sieht nur das roodle-Team; wir sehen jede Meldung innerhalb von 24 Stunden an, auch am Wochenende, und entfernen Inhalte, die gegen diese Regeln verstoßen. Was dann mit dem Konto geschieht, steht unter „Sperren und Löschen“."],
    ["Treffen", "Ihr verabredet euch selbst und trefft euch auf eigene Verantwortung. roodle vermittelt nur den Kontakt und prüft niemanden. Trefft euch beim ersten Mal an einem belebten, öffentlichen Ort, und achtet auf eure Hunde."],
    // „sperren“: die Kontosperre aus dem Datenbank-Bündel (schema-021), siehe Kopf.
    ["Sperren und Löschen", "Verstößt ein Konto gegen diese Regeln, dürfen wir Inhalte entfernen und das Konto sperren oder löschen. Du kannst dein Konto jederzeit unter Profil, Konto löschen. Was wir speichern und wie lange, steht in der Datenschutzerklärung auf roodle-app.de/datenschutz."],
    ["Haftung", "roodle ist kostenlos und ohne Gewähr. Wir haften für Vorsatz und grobe Fahrlässigkeit sowie bei Verletzung von Leben, Körper und Gesundheit nach dem Gesetz; sonst nicht für das Verhalten anderer Nutzer und nicht dafür, dass roodle jederzeit erreichbar ist."],
    ["Änderungen", "Ändern sich diese Bedingungen, zeigt roodle dir das vor der nächsten Anmeldung, und du nimmst sie neu an. Es gilt deutsches Recht."],
    ["Kontakt", "Fragen und Hinweise an hello@roodle-app.de."],
  ],
};
