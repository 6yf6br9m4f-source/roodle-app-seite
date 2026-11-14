# Herkunft der Beispiel-Hundefotos - erledigt: die Fotos sind seit 17.10.2026 entfernt

**Stand 31.10.2026: Die Beispielfotos liegen nicht mehr im Bundle und blockieren nichts mehr.**
Der Befund unten ist der Stand vom 17.08.2026 und bleibt als Zeitzeugnis stehen.

## Was wir wissen

Die 30 Fotos in diesem Verzeichnis stammen aus der **Dog CEO API** (`dog.ceo`).
Nachweis in der Quelle des Mutterprojekts: `personal-dashboard/lib/rudel-fotos.ts`
(„seedCandidatesIfEmpty() holte die Fotos zur Laufzeit einzeln von dog.ceo") und
`scripts/roodle-fotos-schreiben.mjs`. Kuratiert wurden sie nach einer inhaltlichen
Regel (genau ein Hund pro Bild, alle Bilder eines Eintrags derselbe Hund) -
**nicht nach Lizenz**.

Die Dog CEO API bezieht ihre Bilder aus dem **Stanford Dogs Dataset**, das
wiederum auf **ImageNet** aufsetzt. ImageNet ist eine Forschungssammlung aus dem
offenen Web: die Urheberrechte liegen bei den ursprünglichen Fotografen, es gibt
**keine einheitliche Lizenz** und ausdrücklich keine allgemeine Erlaubnis zur
kommerziellen Nutzung. Für jedes einzelne Bild ist unbekannt, wer es gemacht hat.

## Warum das ein Blocker ist

1. **Die Fotos liegen im App-Binary** und werden bildschirmfüllend gezeigt.
2. **Einer der Store-Screenshots zeigt eines davon** - er geht mit der Einreichung
   an Apple und wird öffentlich im Store angezeigt.
3. Sie werden mit **erfundenen Personen** beschriftet („Frieda (3) & Mira (38)").
   Selbst bei geklärter Bildlizenz wäre das bei einem erkennbaren fremden Hund mit
   einer erfundenen Halterin heikel.

Zum Vergleich: Für die Schrift (SIL OFL 1.1, Lizenztext liegt bei) und die
Kartendaten (ODbL, Attribution steht auf der Karte) ist die Lage sauber belegt.
Genau dieser Sorgfalt hält die Foto-Frage nicht stand.

## Was passieren muss, bevor eingereicht wird

Eine der drei Optionen - **Felix entscheidet**:

1. **Ersetzen durch eigene Fotos.** Der sauberste Weg: 30 Bilder von Hunden aus
   dem eigenen Umfeld, mit Einverständnis der Halter. Nebeneffekt: echte Münchner
   Hunde passen besser zu einer Münchner Nachbarschafts-App.
2. **Ersetzen durch nachweislich frei lizenzierte Fotos** (z. B. Unsplash- oder
   Pexels-Lizenz, CC0) - mit Quelle und Lizenz je Datei in dieser Datei belegt.
3. **Ohne Fotos ausliefern.** Die App kann das seit 21.08. wirklich - vorher
   stimmte dieser Satz nicht: „Foto folgt" griff nur bei einem LEEREN Feld, ein
   Bild das nicht lud zeigte das kaputte Bild-Symbol mit dem alt-Text daneben.
   Niemand hatte den Ausweg je gemessen. Jetzt fängt die App den Ausfall ab, der
   Kartenkopf wechselt auf hellen Grund mit dunklem Text (Kontrast 11,96:1) und
   der Wächter prüft es mit blockierten Bildanfragen.
   Umsetzung seit 22.08. ein Befehl statt Handarbeit:

   ```bash
   npm run ohne-fotos              # zeigt nur, was passieren würde
   npm run ohne-fotos -- --tun     # tut es
   ```

   Löscht die Dateien in diesem Verzeichnis (dieses Blatt bleibt) und leert die
   `foto`-Felder in `www/assets/hunde.json`. Danach `npm test`,
   `npm run screenshots`, `npx cap sync ios`. Rückgängig mit
   `git checkout -- www/assets/dogs www/assets/hunde.json`, solange nichts
   committet ist. Es ist ehrlich, kostet aber genau den visuellen Reiz, der die
   Vorschau trägt.

Bis eine davon umgesetzt ist, gilt: **nicht einreichen.** Es ist der billigste
Grund, an dem eine Einreichung scheitert - und der einzige, der auch nach einer
erfolgreichen Freigabe noch teuer werden kann.

## Entscheidung 17.10.2026

Felix: „die kommen raus natürlich vor upload“. Option 3 gewählt: `npm run ohne-fotos -- --tun` am 17.10.2026 auf dem Release-Zweig ausgeführt, 30 Bilder gelöscht, alle `foto`-Felder in `hunde.json` geleert. Eigene, lizenzierte Fotos können später je Profil nachgetragen werden.
