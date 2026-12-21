/* Roodle App - eigenständige lokale App.
 *
 * Grundsätze, geerbt aus dem Dashboard-Projekt (MINDSET + HUMANE-TECH):
 * - Ehrlich: alle Gegenüber sind gekennzeichnete Beispiel-Profile. Die App behauptet
 *   nie, jemand Echtes sei da. Match-Verhalten ist deterministisch (Passung >= 55).
 * - Human: Tages-Kontingent 25 Wischer (Mitternacht ORTSZEIT, nie UTC), Sessions
 *   dürfen enden, keine Streaks, keine Scham.
 * - Lokal: alles bleibt auf dem Gerät (localStorage). Kein Netz, kein Tracking.
 * - Fairness: Geschlecht, Foto und Rasse fließen NIE in die Passung ein.
 *
 * WEGWEISER (13.09.2026) - die Datei ist lang, aber sortiert. Wer etwas sucht,
 * springt an die Marke, statt zu lesen. Zeilennummern wandern, die Marken nicht:
 *
 *   Konstanten .............. Marke, Tageslimit, Auswahllisten
 *   Stadt ................... Register, Stadtwahl, Ortssuche, Nachbarstadt
 *   Gassirunden ............. Münchens kuratierte Routen, Geometrie, Tempo, Rückschau
 *   Zustand ................. localStorage, Schema-Heilung, Tages-Rollover
 *   Was zu EINER Stadt gehört  Nachladen je Stadt, Umschalten
 *   Daten ................... Karte und Runden holen (die einzigen zwei fetch)
 *   Passung ................. neun Dimensionen, 132 Punkte - Fairness-Gesetz
 *   Werkzeug ................ Dialoge, Fokus, Ansagen, kleine Helfer
 *   Onboarding .............. Willkommen, Hund, Halter (die längste Funktion)
 *   Entdecken ............... Deck, Wischen, Gruß, Match
 *   Chats ................... Beispiel-Dialog bis zum verabredeten Spieltreff
 *   Gassirunden-Sektion ..... die Karte im Community-Tab
 *   Die Karte anfassen ...... Zoom, Schieben, Beschriftung, Maßstab
 *   Matches / Community / Profil
 *   Rahmen .................. Tab-Router, Seitentitel, Neuaufbau
 *
 * Zum Suchen: `grep -n '^// ----------' www/app.js` zeigt alle Marken mit Zeile.
 * ACHTUNG beim Umbauen: die Sabotage-Probe (scripts/waechter-probe.mjs) verankert
 * sich an EXAKTEN Codezeilen dieser Datei. Wer Zeilen verschiebt, muss die Anker
 * nachziehen - sonst findet die Probe ihre Sabotage nicht mehr und meldet blinde
 * Wächter, wo keine sind. Deshalb wird diese Datei bewusst NICHT in Module zerlegt.
 */
"use strict";

// ---------- Konstanten ----------
const MARKE = "roodle"; // Brand-Sheet: Wortmarke IMMER lowercase, auch im Fließtext
// Pflicht-Stern: sichtbar wie bisher, für Vorlesehilfen ausgeblendet; dafür liest sie „Pflichtfeld“ (Zugänglichkeit Nr. 10).
// Nur diese Konstante darf den Stern schreiben, die Prüfung „Fokusring und Pflichtfelder“ sucht den Rest ab.
const PFLICHT = '<span class="pflicht" aria-hidden="true">*</span><span class="nurlesen"> Pflichtfeld</span>';
// Englisch gewählt (sprache.js). Der Bildschirm wird dort übersetzt; nur was in die Eingaben der Menschen hineinwandert (Satzanfänge für
// die Hunde-Beschreibung) muss schon im Code in der gewählten Sprache stehen, denn eine Eingabe übersetzt niemand nachträglich.
const EN = !!(window.ROODLE_SPRACHE && window.ROODLE_SPRACHE.lang === "en");
const TAGES_WISCHER = 25;
const SPONTAN_MINUTEN = 60;
const GROESSEN = [["klein","Klein (< 10 kg)"],["mittel","Mittel (10 bis 25 kg)"],["gross","Groß (25 bis 40 kg)"],["sehr_gross","Sehr groß (> 40 kg)"]];
const ENERGIEN = [["niedrig","Ruhig"],["mittel","Mittel"],["hoch","Viel Energie"]];
const SPIEL = [["apportieren","Apportieren"],["nachjagen","Nachjagen"],["zerren","Zerrspiele"],["raufen","Raufen"],["schnueffeln","Schnüffeln"],["solo","Lieber solo"]];
const VERTRAEGLICH = [["andere_hunde","Mag andere Hunde"],["kinder","Kinderfreundlich"],["katzen","Verträgt Katzen"],["menschen","Mag neue Menschen"],["freilauf","Zuverlässig im Freilauf"],["vorsichtig","Braucht Zeit zum Warmwerden"],["aehnliche_groesse","Mag ähnlich große Hunde"]];
const ZEITEN = [["frueh","Früh (vor 8)"],["vormittag","Vormittags"],["mittag","Mittags"],["nachmittag","Nachmittags"],["abend","Abends"],["flexibel","Flexibel"]];
const TAGE = [["mo","Mo"],["di","Di"],["mi","Mi"],["do","Do"],["fr","Fr"],["sa","Sa"],["so","So"]];
const HUND_GESCHLECHT =[["ruede","Rüde"],["huendin","Hündin"]];
const KASTRIERT = [["ja","Ja"],["nein","Nein"]];
// Felix, 17.10.2026, vor der Einreichung: „keine Bots“. Version 1.0 hat keine Gegenüber: keine
// Beispiel-Profile, keine automatischen Antworten, keine Beispiel-Treffs. Sichtbar sind nur die
// Reiter Runden und Profil. Entdecken, Matches, Chats, Spontan und Treffs bleiben im Code und kommen
// mit echten Nachbarn zurück (dann GEGENUEBER = true und die Daten je Stadt wieder erzeugen).
const GEGENUEBER = false;
// Laura/Felix, 18.10.2026: Dogwalker ohne Hund. Ein Mensch kann sich ohne Hund als Dogwalker eintragen,
// Hundebesitzer tragen in der Community ein, wann sie jemanden brauchen, und Chats trennt Playmatches von
// Dogwalkern. Ohne Server und ohne echte Nachbarn gibt es niemanden zu zeigen: alles hängt am Schalter des
// Gegenübers und ist in Version 1.0 unsichtbar. Keine Beispiel-Dogwalker, keine Bewertungen.
const DOGWALKER = GEGENUEBER;
// Felix, 18.10.2026: „keine Bots, aber unbedingt die Funktionen da lassen“. REITER_LEER zeigt Entdecken,
// Matches, Chats und in der Community Spontan und Treffs wieder in der Leiste, aber ehrlich leer: ohne
// Profil, Foto, Antwort oder Zähler, mit einem Satz, was dort später steht, und einem Link zur Vormerkung
// auf roodle-app.de. Ein-Zeilen-Rückbau, falls Apple die leeren Bereiche beanstandet: auf false stellen.
const REITER_LEER = true;
// Ratgeber (Felix, 18.10.2026 abends: „das ratgeber kategorie in community raus nehmen - aber behalten, nur nicht in live app - hier soll ein
// KI-Hunde-Chat eingefügt werden perspektivisch“). Der Code und assets/ratgeber.js bleiben vollständig; mit true kehrt der Reiter zurück.
const RATGEBER_SICHTBAR = false;
// Weitere Hunde eines Profils auch im Konto (Roadmap roodle, Felix und Laura; backend/schema-011-weitere-hunde.sql, www/konto.js `hunde`).
// Aus, bis Felix und Laura ihn umlegen: Die Datei muss eingespielt und der Absatz zu gespeicherten Hunden in der Datenschutzseite ergänzt
// sein. Aus verhält sich alles wie vorher, im Speicher des Geräts entsteht nichts Neues. Der erste Hund bleibt im Profil.
const HUNDE_IM_KONTO = false;
// Klar umrandete Felder und Dunkelmodus nach der Systemeinstellung (Roadmap roodle, Funde 6 und 26 der Zugänglichkeit; style.css, Block „Sicht neu“).
// An seit 19.12.2026 (Felix, Entscheidung (a) „einschalten“): init() setzt die Klasse sicht-neu an <html>, und nur dann gilt eine Regel des Blocks.
// Ein Schalter für beides; mit false kehrt die Ansicht von vorher zurück (immer hell, Ränder wie bisher).
const SICHT_NEU = true;
// Markenschrift League Spartan fett (Laura, 14.11.2026; Felix, 15.11.2026: kommt mit dem ersten Update, nicht in 1.0). Lizenz: SCHRIFT-LIZENZ.md.
// Aus, bis das Paket der 1.0 geschnitten ist und assets/fonts/league-spartan-700.woff2 im Bundle liegt: Dann setzt init() die Klasse
// markenschrift an <html>, und nur dann tragen Wortmarke, Überschriften und Knöpfe die Schrift (style.css, Block „Markenschrift“).
const MARKENSCHRIFT = false;
// Ruhigere Wuff-Kachel bei den Matches (Roadmap roodle, Fund 2.1 und 2.2 der Humane-Technik-Prüfung): ohne Zahl, ohne „offen“, ohne Teaser,
// nur der Hinweis, dass Wuffs im Entdecken-Reiter zu sehen sind. Aus, bis Felix und Laura entscheiden: Aus bleibt die Kachel wie bisher.
const WUFF_KACHEL_RUHIG = false;
const WUFF_RUHIG_TEXT = "Wuffs findest du im Entdecken-Reiter. Sende eins, wenn du magst.";
const wuffKachelRuhig = () => `<div class="wuff-kachel wuff-ruhig" role="status"><span class="wuff-text">${WUFF_RUHIG_TEXT}</span></div>`;
// Der Konto-Weg (www/konto.js) liest die ruhige Fassung hier; null heißt: bisherige Kachel.
window.WUFF_RUHIG = WUFF_KACHEL_RUHIG ? wuffKachelRuhig : null;
// Die Wuff-Kachel bei den Matches ganz aus (Felix, Design-Durchgang 15.12.2026: „der Wuff-Kasten kommt raus“). Eine Zahl, wer einen
// gewufft hat, lockt zum Weiterwischen; die Matches stehen für sich. Gilt für beide Wege, ohne und mit Konto (konto.js liest window.*).
const WUFF_KACHEL_SICHTBAR = false;
window.WUFF_KACHEL_SICHTBAR = WUFF_KACHEL_SICHTBAR;
// Mitteilungen aufs Handy, nur zum Einschalten (Roadmap roodle, Entscheidung Felix und Laura). Aus, bis beide ihn umlegen. Vorbereitet sind
// nur der Schalter, die Zustimmung (S.mitteilungen, nie vorbelegt) und der Text; versendet wird nichts, es gibt weder Schlüssel noch Apple-Anbindung.
// Erlaubt sind genau zwei Anlässe: eine Antwort in einem eigenen Chat und eine Antwort auf einen eigenen Treff. Der Text sagt nur, dass etwas
// Neues da ist: kein Name, kein Nachrichteninhalt, keine Zahl am App-Symbol, keine Erinnerung, kein Lockruf.
const MITTEILUNGEN_ERLAUBT = false;
const MITTEILUNG_TEXTE = { "chat-antwort": "Neue Antwort in einem deiner Chats.", "treff-antwort": "Neue Antwort auf deinen Treff." };
/** Text der Mitteilung zu einem Anlass; für jeden anderen Anlass null. */
function mitteilungsText(anlass) { return typeof anlass === "string" && Object.hasOwn(MITTEILUNG_TEXTE, anlass) ? MITTEILUNG_TEXTE[anlass] : null; }
/** Die eine Entscheidungsstelle vor jedem späteren Versand: Text nur mit Schalter UND ausdrücklicher Zustimmung, sonst null (nichts senden). */
function mitteilungFuer(anlass) { return MITTEILUNGEN_ERLAUBT && S.mitteilungen === true ? mitteilungsText(anlass) : null; }
// Eigene Gassirunden speichern (Roadmap roodle; backend/schema-013-eigene-runden.sql, www/konto.js `runden`), seit 14.12.2026 ein Vorteil
// von roodle plus (Vorgang 2026-12-14-0243). Aus, bis Felix und Laura ihn umlegen: schema-013 muss eingespielt sein, und wer ihn umlegt, setzt
// im selben Commit den Absatz aus backend/DATENSCHUTZ-EIGENE-RUNDEN.md in store/datenschutz.html ein (die Prüfung verlangt ihn dann und
// verbietet ihn, solange der Schalter aus ist). Sichtbar wird alles nur, wenn dieser Schalter UND PREMIUM_SICHTBAR an sind (eigeneRundenAn);
// speichern darf dann nur, wer laut Server plus hat (eigeneRundeSpeichernErlaubt, hatPlus in www/premium.js, nur im Arbeitsspeicher).
// Gespeicherte Runden verschwinden nie wegen plus: Ansehen und Löschen gehen ohne plus. Kein Aufzeichnen, kein Standort.
const EIGENE_RUNDEN_SICHTBAR = false;
// Gassi-Karte (Felix, 15.12.2026: „die funktion, dass man drückt und auf der karte angezeigt bekommt, wer gassi geht / jionen kann soll mit rein“):
// angekündigte Runden an öffentlichen Treffpunkten (Start einer Gassirunde oder Hundepark) mit Uhrzeit, Dazukommen und eigenes Ankündigen, nie ein
// Live-Standort. Sichtbar für alle mit Konto in derselben Stadt, Ankündigen frei (Felix im Chat der Sitzung gassi-karte). Server:
// backend/schema-038-gassi-karte.sql, Oberfläche: GASSI in www/konto.js. Ohne Konto-Dateien (1.0) erscheint nichts. Eingeschaltet am 15.12.2026 nach
// Felix' Ja („Ja, live schalten“) und seinem Einspielen von schema-038 (Prüfabfrage 10, 3, true); der Absatz data-gassi-karte in store/datenschutz.html gilt seither.
const GASSI_KARTE_SICHTBAR = true;
// Treffs: sehen, wer kommt (Entscheidung von Felix und Laura am 19.12.2026, Wahl (a), Vorgang 2026-12-19-1311). Mit Konto liegt ein Treff am
// Server: Wer ihn angelegt oder zugesagt hat, sieht die Hunde der anderen Teilnehmenden (Foto, Name, Alter, grobe Eigenschaften) und kurze
// Nachrichten wie eine Absage, die man melden kann; alle anderen derselben Stadt sehen nur Titel, Ort und Zeit. Server:
// backend/schema-042-treff-teilnahme.sql (nach dem Bündel, Felix spielt sie ein), Oberfläche: TREFFS in www/konto.js. Aus wird nichts gelesen
// oder geschrieben, und die Treffs auf dem Gerät bleiben wie sie sind. Umlegen erst nach dem Einspielen und dem Absatz data-treff-teilnahme auf
// der Datenschutzseite; scripts/release-check.mjs verlangt beides, sobald der Schalter an ist.
const TREFF_TEILNAHME_SICHTBAR = false;
const treffTeilnahmeAn = () => TREFF_TEILNAHME_SICHTBAR === true && !!window.ROODLE_KONTO && !!window.ROODLE_KONTO.treffs && window.ROODLE_KONTO.treffs.aktiv();
// roodle plus (Roadmap roodle, Etappe 2, erste Karte; zurückgeholt am 13.12.2026): Abo über Apple, Seite und Weg zur Kauf-Brücke in www/premium.js,
// die Brücke in ios/App/App/RoodleKauf.swift. Aus, bis Felix ihn umlegt (Produkte in App Store Connect, Preise, Vorteile, Datenschutz). Aus steht im
// Profil keine Karte, keine Seite öffnet, und die Kauf-Brücke wird nie gerufen. Die Seite zeigt nur Pflichtangaben, nie Druck (Prüfung „Gelöschte Funktionen …“).
// An allein genügt nicht (Vorgang 2026-12-19-1645): Karte, Seite und Kauf gibt es nur, wo plusKaufbar() in www/premium.js ja sagt (Konto am Ort
// über nachbarnHier und mindestens ein eingeschalteter Vorteil); Käufer behalten überall „roodle plus verwalten“.
const PREMIUM_SICHTBAR = false;
// plus ohne Tagesgrenze (Roadmap roodle, Etappe 2, vierte Karte; Vorgang 2026-12-13-1729; Felix, 13.12.2026: „Ganz aufheben“). Aus, bis Felix ihn
// umlegt. Nur wenn dieser Schalter UND PREMIUM_SICHTBAR an sind UND der Server plus für das angemeldete Konto bestätigt hat (hatPlus in
// www/premium.js, nur im Arbeitsspeicher), entfällt die Tagesgrenze in tagesGrenze(). Kein Wert im Gerätespeicher schaltet sie frei. Der Stapel
// endet auch dann am letzten Nachbarn der Stadt: nichts wird wiederholt, nichts erfunden. Gezählt wird weiter wie bisher (nur auf dem Gerät).
const PLUS_OHNE_TAGESGRENZE = false;
// Der Satz im Block „Vorschläge am Tag“ (konto.js, grenzeZeigen), nur wenn die Grenze mit plus wirklich entfällt.
const PLUS_GRENZE_SATZ = `Mit ${MARKE} plus gibt es unter Entdecken keine Tagesgrenze. Wählst du eine kleinere Zahl, gilt deine Wahl.`;
// Weitere Hunde gehören nicht zu roodle plus (Felix und Laura, 19.12.2026, Vorgang 2026-12-19-1308: „mehrere hunde sind kostenlos, halt
// alle auf 1 profil zugeschnitten“). Jeder legt in jeder Stadt, mit und ohne Konto, bis zu HUNDE_GESAMT Hunde in seinem einen Profil an
// (unter „Deine Hunde“). Den Schalter dafür vom 14.12.2026 gibt es nicht mehr; der Git-Verlauf hält die alte Fassung.
// Kaufverbot bis zur Öffnung der Stadt (Vorgang 2026-12-14-0420, Empfehlung hinter Schalter; Felix entscheidet). Aus, bis Felix ihn umlegt. Nur wenn
// dieser Schalter UND PREMIUM_SICHTBAR an sind, zeigt die plus-Seite den Knopf „Abonnieren“ erst, wenn der Server die Stadt als offen meldet
// (stadt_offen, www/premium.js); bei geschlossener oder unbekannter Stadt steht dort „Kaufen geht, sobald deine Stadt offen ist.“. „Käufe
// wiederherstellen“ und „Abo verwalten“ bleiben in jedem Stand. Den Satz zum Stand der Stadt zeigt die Seite auch mit Schalter aus.
// Entschieden von Felix am 19.12.2026 (Vorgang 2026-12-19-1307): Wahl (b), kaufen geht sofort, auch solange die Stadt zu ist. Der Schalter bleibt
// aus und eine Prüfung hält ihn so (stadtPruefen in scripts/plus-seite.mjs); bei zu steht vor „Abonnieren“ der Hinweis zur Zahl der Profile und
// „Freund einladen“ (kaufHinweisSatz in www/premium.js, freundEinladen unten). Der Weg für „an“ bleibt, damit die Entscheidung umkehrbar ist.
const PLUS_KAUF_ERST_BEI_OFFENER_STADT = false;
// Match beenden im Konto-Chat (Roadmap roodle; backend/schema-018-match-beenden.sql, www/konto.js `matchBeendenDialog`). Aus, bis Felix die Datei
// eingespielt hat. Dann steht im Chatmenü „Match beenden“ mit Rückfrage: das Match verschwindet bei beiden, niemand wird blockiert. Aus ist der
// Eintrag nicht da, und nichts wird gelesen oder geschrieben.
const MATCH_BEENDEN_SICHTBAR = false;
// Brut- und Setzzeit an Runden (Vorgang 2026-12-04-0000, Ziel 2): Eine Runde mit belegter, zeitlich begrenzter Leinenpflicht (Feld `leinenzeit`
// mit Zeitraum, Quelle und Prüfdatum) zeigt in genau diesem Zeitraum auf ihrer Karte einen ruhigen Hinweis. Aus, bis Felix ihn umlegt; aus sieht
// die Rundenkarte aus wie vorher. Abschnitt „Brut- und Setzzeit“ weiter unten.
const LEINENZEIT_HINWEIS = false;
// Fotos vor der Veröffentlichung prüfen (Roadmap roodle, P6; backend/schema-019-foto-pruefung.sql, www/backend.js `fotoWartet`). Aus, bis Felix und
// Laura ihn umlegen (zusammen mit dem Schalter foto_schalter in der Datenbank). An lädt die App neue Fotos unter einem Namen nach ihrem Inhalt hoch,
// ohne zu überschreiben, und die Konto-Karte sagt „Wird geprüft“, solange ein Foto des Profils wartet. Andere sehen es erst nach der Freigabe; das
// erzwingt die Datenbank. Aus bleibt alles wie heute.
// Entschieden am 19.12.2026 (Felix und Laura, Wahl (a), Vorgang 2026-12-19-1307): Fotos prüft niemand vorab, der Schalter bleibt aus. Ein
// gemeldetes Foto verschwindet stattdessen sofort für alle außer der Besitzerin (backend/schema-036-foto-nach-meldung.sql). Der Weg hinter
// diesem Schalter bleibt im Code, damit eine Prüfung vorab (Wahl (b)) später ohne Neubau geht.
const FOTO_PRUEFUNG = false;
// Fertig-Bild 14.11.2026 (Akte ~/cockpit/PROJEKTE/roodle/fertig-bild-2026-11-14.md). Felix hat E1 (zwei Reiter), E2 (Kurzstart) und E9 (keine
// Runde der Woche) am 14.11.2026, 19:36, im Büro mit Ja beantwortet; seitdem an. Auf false ist alles wie vorher. SCHLANK: Die Leiste trägt nur Runden und Profil, und nichts verspricht, was es ohne Konto nicht gibt:
// keine leeren Reiter, kein Spontan und keine Treffs (Notizen nur auf dem Gerät), Anlaufstellen nur in einer Stadt mit Einträgen, keine Runde der
// Woche, keine Community-Zeile, im Willkommen kein „spätere Version“. KURZSTART: Vor der ersten Runde ist nur die Stadt Pflicht (mit der Zahl
// ihrer Runden), das Viertel ist freiwillig; das Hundeprofil legt man im Profil an, wenn man will (Profil mit `kurz: true`, siehe Lesestand).
const SCHLANK = true;
const KURZSTART = true;
// Die schlanke Leiste gilt ohne Konto und mit Konto außerhalb der Startstadt (Roadmap „Bis zur Einreichung“, Vorgang 2026-11-21-1605).
// Nur in STARTSTADT und für die Prüfadresse (Apple, aus backend-konfig.js) braucht man Entdecken, Matches und Chats; dort bleibt es bei
// REITER_LEER. Überall sonst verhält sich die Fassung mit Konto wie 1.0: Runden und Profil, kein leerer Reiter, kein „sobald“, kein Hinweis
// aufs Konto; wer schon angemeldet ist, behält im Profil nur Abmelden und Konto löschen (Apple 5.1.1(v)). Die Regel hängt am Zustand
// (Stadt, Anmeldung): leisteNachStadt() rechnet die Leiste bei jedem Start, Stadtwechsel, An- und Abmelden neu. Eine zweite Stadt kommt
// über diese Konstante, nicht über einen Schalter.
const STARTSTADT = "muenchen";
const SCHLANK_OHNE_KONTO = () => SCHLANK && !nachbarnHier();
const reiterLeerAn = () => REITER_LEER && !SCHLANK_OHNE_KONTO();
// Vorschau auf dem Willkommen (Tester, 23.11.2026: „zeigt nichts von Karte, Matching oder Spieltreffs“): drei kurze Punkte mit Zeichen
// zwischen Kasten und „Los geht’s“. Sie fragen dieselbe Stelle wie die Leiste (nachbarnHier): Passung und Spieltreffs nennen sie nur, wo
// es Nachbarn gibt (Fassung mit Konto, Startstadt oder Prüfadresse); sonst drei wahre Punkte zu den Runden, die in jeder Stadt gelten
// (keine Leinenregel, die gibt es nur in München). Aus heißt: das Willkommen wie vorher.
const START_VORSCHAU = true;
// Knopf des Willkommens (Tester, 24.11.2026): „Runden entdecken“ statt „Los geht’s“, wo der Tipp zu den Runden führt. Aus heißt: überall
// „Los geht’s“ wie vorher.
const START_KNOPF_RUNDEN = true;
// Startknopf nennt die Stadtwahl (Tester, 16.12.2026: „Hauptknopf nennt nächsten Schritt nicht“, Bild 01-handy-start.png): Schritt 1 sagt
// „Wähl deine Stadt.“, der Knopf darunter hieß „Runden entdecken“, obwohl sein Tipp zuerst die Stadtwahl des Kurzstarts öffnet. Wo Schritt 1
// die Stadt nennt (START_SCHRITTE_STADT, Fassung ohne Nachbarn), heißt der Knopf jetzt so. Leer ("") heißt: „Runden entdecken“ wie vorher.
const START_KNOPF_STADT = "Stadt wählen";
// Kasten des Willkommens (Tester, 25.11.2026: „Einstieg nennt Kern der App nicht“): Statt „Das ist echt:“ steht oben ein Satz mit dem Nutzen,
// den es in der gezeigten Fassung gibt. Hunde nach Passung und Treffen nur, wo nachbarnHier ja sagt; sonst die Runden. Darunter ohne Nachbarn
// „Ohne Konto, ohne Standort …“, mit Nachbarn eine Zeile zum Konto (die App liest den Standort nirgends). Aus heißt: der Kasten wie vorher.
const START_KASTEN_NUTZEN = true;
// Schritte und Ausblick auf dem Willkommen (Tester, 29.11.2026: „Leerer Raum, Einstieg unklar“): Die drei Punkte der Vorschau sind
// nummerierte Schritte in ganzen Sätzen, unter „Runden entdecken“ sagt eine Zeile, was nach dem Tipp kommt (die Stadtwahl des Kurzstarts,
// danach die Runden), und der Abstand zwischen Liste und Knopf ist begrenzt (style.css, Block „Startbild“). Die Sätze stehen nur hier.
// Aus heißt: Stichworte und Knopf ohne Zeile wie am 28.11.2026.
const START_SCHRITTE = true;
const START_FOLGT_ALT = "Zuerst wählst du deine Stadt, dann siehst du die Runden dort.";
// Ablauf nach dem Startknopf (Tester, 07.12.2026: „Unklarer Ablauf nach dem Knopf“, Bild 01-handy-start.png): Die Zeile unter „Runden
// entdecken“ war klein und blass, sagte nicht, dass keine Anmeldung folgt, und Schritt 3 (Hundeprofil) hatte keine eigene Handlung. An heißt:
// Die Zeile nennt an der Stelle, wo getippt wird, auch „ganz ohne Konto“ (nur ohne Anmeldung, sonst der alte Satz), steht in 14 px und einem
// dunkleren Grau (style.css, Regel .klein.ob-start-folgt), und darunter steht eine ruhige Schaltfläche „Hundeprofil anlegen“ (#start-profil,
// unterstrichener Text ohne Fläche), die das bestehende Hundeformular öffnet; mit gespeichertem Hund heißt sie „Hundeprofil ansehen“ und öffnet
// den Reiter Profil. Sie steht nur, wo Schritt 3 das Hundeprofil ist (ohne Nachbarn). Aus heißt: Zeile und Startbild wie am 04.12.2026.
const START_PROFIL_KNOPF = true;
const START_FOLGT_KONTOLOS = "Zuerst wählst du deine Stadt, dann siehst du die Runden dort, ganz ohne Konto.";
const START_PROFIL_ANLEGEN = "Hundeprofil anlegen";
const START_PROFIL_ANSEHEN = "Hundeprofil ansehen";
// Fußbereich luftiger (Tester, 16.12.2026: „Fußbereich unter dem Knopf entzerren“, Bild 01-handy-start.png): Unter dem Knopf stapelten sich
// Zusage, „Hundeprofil anlegen“ und der Satz „Ein Hundeprofil ist freiwillig.“ bis an den unteren Rand, und das Schloss hing nur an der ersten
// Zeile der mittigen Zusage. An heißt: „freiwillig“ steht im Link selbst, die eigene Zeile darunter entfällt; der untere Rand der Spalte wird
// größer (style.css, Block „Knopf in Daumenreichweite“ und „Großes Handy“), und Schloss und Zusage stehen als eine Einheit, das Schloss mittig
// zur Höhe des ganzen Textes (zusageEinheit). Aus heißt: Link, Zeile und Schloss wie am 13.12.2026.
const START_PROFIL_FREIWILLIG = true;
const START_PROFIL_ANLEGEN_FREIWILLIG = "Hundeprofil anlegen (freiwillig)";
// Nutzen des Hundeprofils (Tester, 16.12.2026: „Nutzen des Hundeprofils erklären“, Bild 01-handy-start.png): Unter „Hundeprofil anlegen
// (freiwillig)“ stand kein Grund, eines anzulegen. Jetzt steht in der Schaltfläche eine zweite, ruhige Zeile mit dem Nutzen, den 1.0 schon
// einlöst: Die Empfehlung des Tages (gassiTagesRunde) liest die Energie des Hundes. Passende Hunde oder Spieltreffs nennt der Satz nicht, die
// gibt es ohne Nachbarn nicht; die Schaltfläche steht ohnehin nur ohne Nachbarn. Leer ("") heißt: Schaltfläche wie vorher.
const START_PROFIL_NUTZEN = "Dann passt die Empfehlung zur Energie.";
// Hundeprofil als schlichter Link (Tester, 20.12.2026: „Gleichrangige Buttons verwirren den Einstieg“, Bild 01-handy-start.png): Die
// Umriss-Schaltfläche war fast so breit und hoch wie der Hauptknopf, und „(freiwillig)“ stand im Titel; neue Nutzerinnen zögerten, was zuerst
// kommt. An heißt: „Hundeprofil anlegen“ ist ein unterstrichener Textlink ohne Rand, nur so breit wie sein Text (data-link, style.css Block
// „Hundeprofil als schlichter Link“), mit „freiwillig“ als zweiter, ruhiger Zeile; Tippfläche weiter mindestens 44 px, Ziel unverändert.
// Der Hauptknopf bleibt der einzige große Knopf. Aus heißt: Umriss-Schaltfläche mit Nutzen wie am 17.12.2026.
const START_PROFIL_LINK = true;
const START_PROFIL_LINK_ZEILE = "freiwillig";
// Schloss und Zusage als eine Einheit (START_PROFIL_FREIWILLIG): Der Text kommt in ein eigenes Element neben dem Schloss; style.css stellt
// Schloss, Text und rechts einen gleich breiten Leerraum in eine Zeile, damit der Text mittig unter dem Knopf bleibt und das Schloss mittig
// zur Höhe des ganzen Textes steht. Ein umbrochener Text ist in CSS so breit wie der verfügbare Platz, nicht wie seine längste Zeile; dann
// stünde das Schloss weit vor dem Text. Darum setzt diese Funktion die Breite des Textes auf seine längste Zeile, neu bei anderer Breite,
// nach dem Übersetzen und nach dem Laden der Schrift. Der Wortlaut bleibt ein Textknoten, sprache.js übersetzt ihn wie vorher.
function zusageEinheit(h) {
  const knoten = [...h.childNodes].filter((n) => n.nodeType === 3);
  if (!knoten.some((n) => n.textContent.trim())) return;
  const s = document.createElement("span");
  s.className = "zusage-text";
  s.setAttribute("data-zusage-text", "");
  knoten.forEach((n) => s.appendChild(n));
  h.appendChild(s);
  const eng = () => {
    if (!s.isConnected) return;
    s.style.width = "";
    const r = document.createRange();
    r.selectNodeContents(s);
    const b = [...r.getClientRects()].filter((x) => x.width > 0);
    if (!b.length) return;
    const w = Math.max(...b.map((x) => x.right)) - Math.min(...b.map((x) => x.left));
    s.style.width = Math.ceil(w + 1) + "px";
  };
  eng();
  // Neu gerechnet wird nur bei anderer Breite der Zeile oder anderer Schriftgröße (System-Textgröße), nie wegen der eigenen Änderung.
  const stand = () => `${Math.round(h.getBoundingClientRect().width * 2)}|${getComputedStyle(h).fontSize}`;
  let zuletzt = stand();
  if (window.ResizeObserver) new ResizeObserver(() => {
    const neu = stand();
    if (neu !== zuletzt) { zuletzt = neu; eng(); }
  }).observe(h);
  if (window.MutationObserver) new MutationObserver(eng).observe(s, { childList: true, characterData: true, subtree: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(eng, () => {});
}
const startFolgt = () => (START_PROFIL_KNOPF && !kontoAngemeldet() ? START_FOLGT_KONTOLOS : START_FOLGT_ALT);
// Zeichen der Schritte (Tester, 30.11.2026: „Schritt-Symbole passen nicht zum Text“, die Pfote bei „Starte die Runde“ wirkte zufällig, der
// Hund von vorn las sich wie ein Affe): An heißt: Schritt 2 trägt einen Weg mit Start- und Zielpunkt, Schritt 3 einen Hundekopf mit
// Schlappohr von der Seite; alle Zeichen sind eigene Linienbilder, in der Größe an die Schrift gebunden (wachsen mit der Systemschrift) und
// mittig zur ersten Textzeile (style.css, Klasse schritt-zeichen). Aus heißt: Uhr, Pfote und Hund von vorn wie am 29.11.2026.
const SCHRITT_ZEICHEN = true;
// Der Kern einmal (Tester, 29.11.2026: „Text wiederholt sich im Einstieg“): Unter dem Logo, im Kasten und in der ersten Zeile standen drei fast
// gleiche Sätze zu Runden und Zeit. An heißt: Der Satz „Gassirunden für dich und deinen Hund, passend zu eurer Zeit.“ steht nur unter dem Logo
// (alle Fassungen ohne Gegenüber), der Kasten ohne Nachbarn hat keine Kopfzeile und beginnt mit dem Versprechen „Ohne Konto, ohne Standort“,
// mit Nachbarn behält er „Finde Hunde …“ (das sagt etwas anderes), und der erste Schritt fragt nach der Zeit, statt den Satz zu wiederholen.
// Aus heißt: Unterzeile, Kastenkopf und erster Schritt wie am 29.11.2026 vor diesem Bau.
const START_EIN_SATZ = true;
// Unterzeile nennt den Nutzen (Tester, 30.11.2026: „Gassirunden … passend zu eurer Zeit.“ unter dem Logo sagte dasselbe wie der erste Schritt
// „Sag, wie viel Zeit ihr habt, und sieh passende Runden.“). An heißt: unter dem Logo steht in jeder Fassung ohne Gegenüber START_UNTERZEILE,
// ohne Zeit und ohne Nachbarn oder Treffen (die gibt es in 1.0 nicht). Aus heißt: der Satz vom 29.11.2026.
const START_NUTZEN = true;
// Seit 13.12.2026 (Tester „Ersten Satz eindeutig auf Hund beziehen“) nennen beide Untertitel den Hund statt „euch beide“, das sich als zwei
// Menschen und damit als Dating lesen ließ.
const START_UNTERZEILE = "Neue Wege für dich und deinen Hund, direkt in deiner Stadt.";
// Untertitel nennt, was heute geht (Tester, 04.12.2026: „Versprechen und Inhalt passen nicht“): Unter „Finde dein Rudel.“ versprach „Neue Wege
// für euch beide …“ mehr, als die Schritte der Fassung ohne Nachbarn einlösen. An heißt: Ohne Nachbarn (nachbarnHier nein, ohne Gegenüber) steht
// START_UNTERZEILE_HEUTE, das nennt nur die Gassirunden; die Fassung mit Nachbarn behält START_UNTERZEILE, weil ihre Schritte Passung und
// Spieltreffs nennen. Was mit Nachbarn dazukommt, sagt die Zeile START_AUSBLICK_SATZ unter den Schritten. Aus heißt: der Satz vom 30.11.2026.
const START_UNTERZEILE_HEUTE_AN = true;
const START_UNTERZEILE_HEUTE = "Gassirunden für dich und deinen Hund, direkt in deiner Stadt.";
// Schritte klar und freiwillig (Tester, 01.12.2026: „Schritt 3 klingt nach Pflicht“): „Leg ein Hundeprofil an, wenn du magst, ohne Konto.“ las
// sich als Aufforderung, „Konto.“ stand allein in der letzten Zeile, und „Runde“ erklärte sich nicht. An heißt, in der Fassung ohne Nachbarn:
// Schritt 1 nennt die Gassirunde, Schritt 3 sagt, dass das Hundeprofil freiwillig ist und auf dem Gerät bleibt, und in jedem Schritt sind die
// letzten zwei Wörter mit einem geschützten Leerzeichen verbunden (dazu text-wrap in style.css, Liste mit data-klar), damit kein Wort allein in
// der letzten Zeile steht. „bleibt auf deinem Gerät“ gilt nur ohne Anmeldung: Wer angemeldet ist, kann sein Profil ins Konto übernommen haben
// (uebernehmenDialog in konto.js), dort steht nur „freiwillig“. Die Fassung mit Nachbarn behält ihre Sätze. Aus heißt: Wortlaut vom 29.11.2026.
const START_SCHRITTE_KLAR = true;
const START_SCHRITT_RUNDE = "Wähl eine Gassirunde, die zu eurer Zeit passt.";
const START_SCHRITT_PROFIL = "Ein Hundeprofil ist freiwillig und bleibt auf deinem Gerät.";
const START_SCHRITT_PROFIL_KONTO = "Ein Hundeprofil ist freiwillig.";
// Stadt als erster Schritt (Tester, 10.12.2026: „Dritter Schritt ist kein Schritt“, Bild 01-handy-start.png): Schritt 3 „Ein Hundeprofil ist
// freiwillig.“ war ein Hinweis, keine Handlung, und die Stadtwahl, die nach „Runden entdecken“ als Erstes kommt, stand nur klein unter dem
// Knopf. An heißt, in der Fassung ohne Nachbarn: Die Schritte lauten Stadt wählen, Gassirunde wählen, Runde starten (Reihenfolge der App);
// der Profilsatz steht als ruhige Fußnote direkt unter „Hundeprofil anlegen“ (#start-profil-hinweis, aria-describedby der Schaltfläche);
// die Zeile unter dem Knopf entfällt, weil Schritt 1 die Stadtwahl sagt und „ohne Konto“ schon in der Zusage steht. Die Fassung mit Nachbarn
// behält ihre Schritte. Aus heißt: Startbild wie am 07.12.2026.
const START_SCHRITTE_STADT = true;
const START_SCHRITT_STADT = "Wähl deine Stadt.";
// Zusage ruhig (Tester, 04.12.2026: „Datenschutzkasten wirkt wie Knopf“): Der weiße Kasten mit grünem Rand und Schloss vom 30.11.2026 sah aus
// wie ein bedienbares Element, war aber nur Text, und Schritt 3 sagte „bleibt auf deinem Gerät“ ein zweites Mal. An heißt: Die Zusage
// „Ohne Konto, ohne Standort …“ steht als ruhige Textzeile ohne Rahmen und ohne Fläche, dunkel, halbfett, mit dem Schloss links
// (data-zusage="ruhig", style.css Block „Zusage im Startbild“), und Schritt 3 nimmt überall, wo die Zusage steht, die kurze Fassung
// START_SCHRITT_PROFIL_KONTO. Wo die Zusage nicht steht (Fassung mit Nachbarn, Altfassung), bleibt Schritt 3. Aus heißt: Kasten und
// Schritt 3 wie am 30.11. und 01.12.2026.
const ZUSAGE_RUHIG = true;
// Kompaktes Startbild (Tester, 10.12.2026: „Startbildschirm hat zu viel Text“, Bild 02-gross-start.png): Zwischen Logo und Knopf standen
// Untertitel, Zusage, drei Schritte und darunter weitere Zeilen; in der großen Ansicht drängte sich alles bis an den Knopf. An heißt, überall
// wo die Zusage steht (ohne Gegenüber, schlank, ohne Nachbarn): Zwischen Logo und Knopf stehen nur Untertitel und die drei Schritte, die
// Zusage „Ohne Konto, ohne Standort: alles bleibt auf deinem Gerät.“ steht als einziger kurzer Datenschutzsatz direkt unter „Runden
// entdecken“ (derselbe ruhige Kasten mit Schloss, data-start-zusage="unten"), darunter die Schaltfläche zum Hundeprofil. Der Knopf hält
// Abstand zu den Schritten (style.css, Block „Kompaktes Startbild“). Aus heißt: Zusage oben über den Schritten wie am 12.12.2026.
const START_KOMPAKT = true;
// Zusage unter beiden Knöpfen (Tester, 20.12.2026: „Datenschutzhinweis klemmt zwischen Buttons“, Bild 02-gross-start.png): Die Zusage stand
// zwischen „Stadt wählen“ und „Hundeprofil anlegen“, größer als „freiwillig“ im zweiten Knopf, und las sich wie ein dritter Bedienpunkt; der
// Link klebte direkt darunter. An heißt: Der Kasten mit der Zusage steht hinter der Schaltfläche zum Hundeprofil (data-zusage-fuss), die zwei
// Knöpfe stehen mit normalem Knopfabstand untereinander, die Zusage darunter mit eigenem Abstand, seit 21.12.2026 in der Textfarbe und gut
// lesbar groß (style.css, Block „Zusage unter beiden Knöpfen“). Wortlaut und Schloss bleiben. Ohne Schaltfläche zum
// Hundeprofil bleibt die Zusage direkt unter dem Knopf. Aus heißt: Lage und Schrift wie am 19.12.2026.
const START_ZUSAGE_FUSS = true;
// Strecke ehrlich als geschätzt (Tester, 02.12.2026: „Standort-Versprechen widerspricht der Strecke“): Neben „Ohne Konto, ohne Standort“ klang
// „am Ende siehst du Zeit und ungefähre Strecke“ nach Ortung. gassiAbschluss rechnet die Strecke aus der Zeit („Die Strecke ist aus der Zeit
// geschätzt.“), also nennt Schritt 2 genau diese Herkunft. Aus heißt: der Wortlaut vom 29.11.2026.
const START_STRECKE_GESCHAETZT = true;
// Strecken-Schritt kurz (Tester, 13.12.2026: „Schritt drei kürzer formulieren“): „… und eine daraus geschätzte Strecke“ las sich in der ersten
// Minute wie ein Vorbehalt. An heißt: zwei kurze Sätze, die Strecke heißt weiter „geschätzt“ (die Regel „Strecke mit Herkunft“ neben „ohne
// Standort“ bleibt erfüllt); woraus geschätzt wird, sagt die Rückschau am Ende der Runde. Aus heißt: der Wortlaut vom 02.12.2026.
const START_SCHRITT_KURZ = true;
const START_SCHRITT_STRECKE = START_STRECKE_GESCHAETZT && START_SCHRITT_KURZ
  ? "Starte die Runde. Danach siehst du Zeit und geschätzte Strecke."
  : START_STRECKE_GESCHAETZT
  ? "Starte die Runde, am Ende siehst du die Zeit und eine daraus geschätzte Strecke."
  : "Starte die Runde, am Ende siehst du Zeit und ungefähre Strecke.";
// Ausblick unter den Schritten (Tester, 02.12.2026: „Versprechen und Schritte passen nicht“): „Finde dein Rudel.“ verspricht Hunde, die
// zusammenpassen, die drei Schritte der Fassung ohne Nachbarn handeln aber nur von Runden und dem Hundeprofil. Ein vierter Schritt zu Passung
// und Spieltreffs wäre dort unwahr (in 1.0 gibt es weder Entdecken noch Treffs). An heißt: Unter Schritt 3, vor dem Knopf, steht in der
// Fassung ohne Nachbarn (nachbarnHier nein, ohne Gegenüber) eine Zeile ohne Nummer und Zeichen, was mit Nachbarn dazukommt; ohne Datum und ohne
// Zahl, weil es keinen Termin gibt. Die Fassung mit Nachbarn nennt Passung und Spieltreffs schon in ihren Schritten und bekommt die Zeile nicht.
// Aus heißt: das Willkommen ohne Zeile wie am 02.12.2026 vor diesem Bau.
// Seit 12.12.2026 steht die Zeile nur mit GEGENUEBER (Bedingung in zeigeOnboarding): ohne echte Nachbarn kein Versprechen auf sie.
const START_AUSBLICK = true;
// Ausblick einladend (Tester, 07.12.2026: „Matching-Versprechen fehlt im Einstieg“): Der Satz „… kommen dazu, sobald …“ las sich als lose
// Fußnote, dass noch nichts da ist. An heißt: Der Satz beginnt mit dem, was Nachbarn aus der eigenen Stadt mitbringen, und vor ihm steht ein
// Pfotenpaar in der Linienart der Schritte (stumm für Vorleseprogramme, in der Spalte der Schritt-Zeichen, ohne Nummer, nicht antippbar).
// Die Bedingung bleibt im Satz, ohne Datum und ohne Zahl; Passung wird nicht zum Kern von 1.0 erklärt. Aus heißt: Wortlaut und Bild vom 04.12.2026.
const START_AUSBLICK_EINLADEND = true;
const START_AUSBLICK_SATZ = START_AUSBLICK_EINLADEND
  ? "Mit Nachbarn aus deiner Stadt findest du hier auch Hunde, die zu deinem passen, und Spieltreffs."
  : "Passende Hunde und Spieltreffs kommen dazu, sobald Nachbarn in deiner Stadt dabei sind.";
const START_AUSBLICK_ZEICHEN = `<svg class="ob-start-ausblick-zeichen" data-ausblick-zeichen viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="7.5" cy="18" r="2.6"/><circle cx="4.6" cy="14.4" r="1.1"/><circle cx="7.5" cy="13" r="1.1"/><circle cx="10.4" cy="14.4" r="1.1"/><circle cx="16.5" cy="9.5" r="2.6"/><circle cx="13.6" cy="5.9" r="1.1"/><circle cx="16.5" cy="4.5" r="1.1"/><circle cx="19.4" cy="5.9" r="1.1"/></svg>`;
// Ruhiger Umbruch (Tester 03.12.2026, Bild 02-gross-start.png): Schritt 1 brach im Handyrahmen nach „eurer“ um („zu eurer / Zeit passt.“).
// Die Wortgruppen in SCHRITT_GRUPPEN stehen mit geschützten Leerzeichen zusammen, der Umbruch fällt davor. Der Wortlaut bleibt (das Wörterbuch
// in sprache.js zieht Leerraum zusammen). Danach bindet letzteZweiBinden wie bisher die letzten zwei Wörter.
// Schritt 1 bricht ruhig um (Tester 04.12.2026, Bild 02-gross-start.png): Die Viererkette passte im Handyrahmen nicht mehr hinter „die“ und
// rutschte geschlossen in eine kurze zweite Zeile. Seither ist die Liste leer, gebunden werden nur die letzten zwei Wörter („Zeit passt.“).
// „Willkommen …“ in qa-lauf.mjs misst je Schritt frühe Umbrüche Wort für Wort, die Füllung jeder Zeile und die linke Kante (schrittBreiteMessen).
const SCHRITT_GRUPPEN = [];
const schrittBinden = (t) => letzteZweiBinden(SCHRITT_GRUPPEN.reduce((s, g) => s.split(g).join(g.replace(/ /g, " ")), String(t)));
const letzteZweiBinden = (t) => String(t).replace(/ (\S+)$/, " $1");
// Ein Profil aus dem Kurzstart: Stadt (im Zustand) und höchstens ein Viertel, noch kein Hund.
const kurzProfil = () => !!(KURZSTART && S.profil && S.profil.kurz === true);
const kurzProfilLeer = () => ({ kurz: true, hund: "", rasse: "", alter: 0, geburt: null, groesse: "", energie: "", spiel: [], vertraeglich: [],
  hundGeschlecht: null, kastriert: null, hundFotos: [], hundFoto: null, hundBio: "", spielFrei: "", name: "", halterAlter: null, halterGeburt: null,
  alterSichtbar: true, bio: "", halterFotos: [], foto: null, viertel: "", zeiten: [], lieblingsrouten: [] });
const VORMERK_URL =`https://${MARKE}-app.de/#vormerken`; // die Landingpage in site/, Abschnitt „vormerken“
// TABS_ALLE: jeder Reiter, den diese Fassung überhaupt kennen kann (für den Lesestand vor dem ersten Render).
// tabsJetzt(): die Reiter, die gerade in der Leiste stehen; hängt an Stadt und Anmeldung.
const TABS_ALLE = GEGENUEBER ? ["entdecken", "matches", "chats", "community", "profil"] : ["community", "entdecken", "matches", "chats", "profil"];
const tabsJetzt = () => GEGENUEBER ? TABS_ALLE
  : reiterLeerAn() ? ["community", "entdecken", "matches", "chats", "profil"] : ["community", "profil"];
const START_TAB = TABS_ALLE[0];
// Support-Kontakt (§7 der Investoren-Vorgabe): Adresse hängt an der Rechtsträger-
// Entscheidung (#12). Leer = die Über-Zeile sagt ehrlich, dass sie zum Release kommt.
const SUPPORT_KONTAKT = "hello@roodle-app.de";
// Der eine Satz, der in jedem Fehlertext den Ausweg nennt (Rückweg-Vorgang 25.10.2026). konto.js ruft ihn auf.
function kontaktSatz() { return SUPPORT_KONTAKT ? `Hilft das nicht, schreib an ${SUPPORT_KONTAKT}.` : ""; }
// Die Mailadresse bricht nie am Bindestrich um (Design-Durchgang 15.12.2026: ohne Netz stand „hello@roodle-“ am Zeilenende).
// Nimmt schon maskiertes HTML und legt die Adresse in eine Klammer, die nicht umbricht.
function mailGanz(html) {
  if (!SUPPORT_KONTAKT) return html;
  const a = esc(SUPPORT_KONTAKT);
  return String(html).split(a).join(`<span class="mail-ganz">${a}</span>`);
}
// Datenschutz-Seite (Pflichtlink, Guideline 5.1.1). Leer = die Über-Zeile sagt ehrlich, dass sie
// zum Release kommt. scripts/release-check.mjs ist rot, solange eine der beiden Konstanten leer ist.
const DATENSCHUTZ_URL = "https://roodle-app.de/datenschutz/";
// Feedback aus dem Profil: ein Mail-Entwurf an SUPPORT_KONTAKT, sonst nichts. Die App sendet und
// speichert nichts; Betreff und Vorlage tragen nur Version und grobes Gerät, keine Profildaten.
const APP_VERSION = "1.0";
function feedbackMailto() {
  const geraet = /iPhone/.test(navigator.userAgent) ? "iPhone" : /iPad/.test(navigator.userAgent) ? "iPad" : "anderes Gerät";
  const en = window.ROODLE_SPRACHE && window.ROODLE_SPRACHE.lang === "en";
  const text = en ? `Hello,\n\nmy feedback on ${MARKE}:\n\n\n\n---\nApp version ${APP_VERSION}, ${geraet === "anderes Gerät" ? "other device" : geraet}`
    : `Hallo,\n\nmein Feedback zu ${MARKE}:\n\n\n\n---\nApp-Version ${APP_VERSION}, ${geraet}`;
  return `mailto:${SUPPORT_KONTAKT}?subject=${encodeURIComponent(`Feedback zu ${MARKE} ${APP_VERSION}`)}&body=${encodeURIComponent(text)}`;
}
// ---------- Stadt ----------
// Die App war auf München gebaut: Viertel, Zonen und die Luftlinien-Tabelle
// standen als Konstanten hier. Sie kommen jetzt aus dem Register
// (assets/staedte.js) - damit eine zweite Stadt eine EINTRAGUNG ist und kein
// Umbau. Der Schlüssel der Stadt liegt im Zustand (S.stadt); Stände von vor
// diesem Umbau kennen ihn nicht und bekommen München, weil sie darin angelegt
// wurden - ein bestehendes Profil darf durch den Umbau nichts verlieren.
const STAEDTE = (typeof window !== "undefined" && window.STAEDTE) || {};
const STADT_STANDARD = "muenchen";
const stadtKeys = () => Object.keys(STAEDTE);
const stadtDaten = (key) => STAEDTE[key] || STAEDTE[STADT_STANDARD] || { name: "", viertel: [], zone: {}, viertelXY: {} };
// Beim ersten Render steht S noch nicht - dann gilt der Standard.
const stadtJetzt = () => stadtDaten((typeof S !== "undefined" && S && S.stadt) || STADT_STANDARD);
const stadtName = () => stadtJetzt().name;
// Wie viele Städte wirklich Runden haben. Der Leerzustand sagte bis zum
// Deutschland-Umbau „bisher liegen sie für München vor" - das stimmte, solange
// es nur München gab, und wurde mit dem 84-Städte-Bau still zur Falschaussage.
// Eine gezählte Zahl kann nicht veralten.
const stadtMitRunden = () => Object.values(STAEDTE).filter((s) => s && s.runden > 0).length;
// Die Mitte einer Stadt aus dem Register (`mitte`, erzeugt von scripts/stadt-bauen.mjs). München ist dort kuratiert und
// trägt keine; für sie steht der Marienplatz hier von Hand (OpenStreetMap, 48.1374 / 11.5755).
const STADT_MITTE_HAND = { muenchen: [48.1374, 11.5755] };
function stadtMitte(key, reg = STAEDTE) {
  const m = (reg[key] && reg[key].mitte) || STADT_MITTE_HAND[key];
  return Array.isArray(m) && m.length === 2 && Number.isFinite(m[0]) && Number.isFinite(m[1]) ? m : null;
}
// Sonnenauf- und -untergang am Mittelpunkt einer Stadt (Felix, 15.12.2026: „am besten a bei tag und b bei nacht / abends / wenns dunkel ist“).
// Gerechnet aus Datum und Lage der GEWÄHLTEN Stadt (Sonnenstandsgleichung, Genauigkeit wenige Minuten), kein Standort, kein Netz.
// Liefert Zeitpunkte in ms oder null, wenn die Sonne an dem Tag nicht auf- oder untergeht (in Deutschland nie).
function sonnenZeiten(lat, lon, ms) {
  const r = Math.PI / 180;
  const n = Math.ceil(ms / 86400000 + 2440587.5 - 2451545.0 + 0.0008);
  const jStern = n - lon / 360;
  const M = (357.5291 + 0.98560028 * jStern) % 360;
  const C = 1.9148 * Math.sin(M * r) + 0.02 * Math.sin(2 * M * r) + 0.0003 * Math.sin(3 * M * r);
  const lam = (M + C + 180 + 102.9372) % 360;
  const jTransit = 2451545.0 + jStern + 0.0053 * Math.sin(M * r) - 0.0069 * Math.sin(2 * lam * r);
  const sinD = Math.sin(lam * r) * Math.sin(23.4397 * r), cosD = Math.cos(Math.asin(sinD));
  const cosW = (Math.sin(-0.833 * r) - Math.sin(lat * r) * sinD) / (Math.cos(lat * r) * cosD);
  if (!(cosW > -1 && cosW < 1)) return null;
  const w = Math.acos(cosW) / r;
  const zuMs = (j) => (j - 2451545.0) * 86400000 + 946728000000 /* 01.01.2000 12:00 Weltzeit, J2000 */;
  return { auf: zuMs(jTransit - w / 360), unter: zuMs(jTransit + w / 360) };
}
// Dunkel heißt: vor Sonnenaufgang oder nach Sonnenuntergang in der gewählten Stadt. Ohne Mittelpunkt bleibt die Karte im Tag-Design.
function karteIstNacht(stadt, jetztMs) {
  const m = stadtMitte(stadt || S.stadt);
  const z = m ? sonnenZeiten(m[0], m[1], jetztMs || Date.now()) : null;
  if (!z) return false;
  const t = jetztMs || Date.now();
  return t < z.auf || t > z.unter;
}
// Luftlinie in km zwischen zwei Punkten [Breite, Länge]: gerechnet, kein Fahrweg.
function luftlinieKm(a, b) {
  const r = Math.PI / 180, dB = (b[0] - a[0]) * r, dL = (b[1] - a[1]) * r;
  const h = Math.sin(dB / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dL / 2) ** 2;
  return 12742 * Math.asin(Math.min(1, Math.sqrt(h)));
}
// Vorgang 2026-10-31-1329: Für eine Stadt ohne Runden die nächstgelegene größere Stadt mit Runden, rein aus dem
// Register, ohne Netz. „Größer“ heißt: steht im Register weiter vorn, denn es ist nach Einwohnern sortiert (siehe
// STADT_CHIPS; Passau steht dort auf Felix' Wunsch vorn). Ohne eigene Mitte oder ohne größere Stadt mit Runden: null.
function naechsteStadtMitRunden(key, reg = STAEDTE) {
  const keys = Object.keys(reg), i = keys.indexOf(key), hier = stadtMitte(key, reg);
  if (i < 0 || !hier) return null;
  let beste = null;
  for (const k of keys.slice(0, i)) {
    const s = reg[k];
    if (!s || !(s.runden > 0)) continue;
    const dort = stadtMitte(k, reg);
    if (!dort) continue;
    const km = luftlinieKm(hier, dort);
    if (!beste || km < beste.km) beste = { key: k, name: s.name, km };
  }
  return beste ? { key: beste.key, name: beste.name, km: Math.max(1, Math.round(beste.km)) } : null;
}
const VIERTEL_VON = (key) => stadtDaten(key).viertel;
// Welche Städte als Chips gezeigt werden. Bei über 80 Städten (und dem Ziel „ganz
// Deutschland") ist eine vollständige Chip-Wand keine Auswahl mehr, sondern eine
// Suchaufgabe ohne Suchfeld. Deshalb: die gewählte Stadt steht immer vorn, dahinter
// die größten - und wer tippt, filtert. Die Reihenfolge im Register ist nach
// Einwohnern sortiert, also genügt sie als Rangfolge.
const STADT_CHIPS = 8;
// In BEIDE Richtungen normalisieren: „Moenchengladbach" fand nichts, und die App
// antwortete, es gebe die Stadt nicht (Zielnutzer-Fund Ralf, 25.08.). Wer keine
// Umlaute tippt, sucht genauso richtig wie wer welche tippt. Die Orts-Tabelle in
// assets/orte.js ist mit DERSELBEN Funktion gebaut - sonst findet sie nicht, was
// das Suchfeld findet.
// Satzzeichen und Leerraum fallen WEG. Sie fielen bisher nur in der Orts-Tabelle
// weg, nicht in der Stadtnamen-Suche - deshalb sagte die App zu „Bergisch-Gladbach"
// mit Bindestrich „Keine Stadt gefunden", obwohl die Stadt im Register steht.
// Betroffen waren genau die Städte mit den längsten Namen, bei denen man am
// ehesten abkürzt (Zielnutzer-Fund Anke, 30.08.).
const stadtNorm = (x) => String(x).toLowerCase()
  .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
  .replace(/ae/g, "a").replace(/oe/g, "o").replace(/ue/g, "u").replace(/ss/g, "s")
  .replace(/[^a-z0-9]/g, "");
// Wer in Siegen wohnt, tippt „Siegen" und bekam: „Keine Stadt gefunden." Wahr,
// aber eine Sackgasse. Die Tabelle kennt jeden deutschen Ort ab 5.000 Einwohnern
// und die nächstgelegene roodle-Stadt - gerechnete Luftlinie zwischen zwei echten
// Koordinaten. Kein Fahrweg, und die App sagt das auch so.
// Deutsche Aufzählung: Komma, Komma, „oder" - nicht dreimal „oder".
function aufzaehlung(teile, wort) {
  if (teile.length <= 1) return teile[0] || "";
  // Englisch (sprache.js): „and"/„or" statt „und"/„oder"; der Rest des Satzes steht im Wörterbuch.
  if (window.ROODLE_SPRACHE && window.ROODLE_SPRACHE.lang === "en") wort = wort === "und" ? "and" : wort === "oder" ? "or" : wort;
  return teile.slice(0, -1).join(", ") + ` ${wort} ` + teile[teile.length - 1];
}
function nachbarStadt(suche) {
  const tab = (typeof window !== "undefined" && window.ORTE) || null;
  if (!tab) return null;
  const q = stadtNorm(String(suche || "").trim()).replace(/[^a-z0-9]/g, "");
  if (!q) return null;
  const t = tab[q];
  if (!t) return null;
  // Mehrdeutig: „Neustadt" gibt es zweimal, 593 km auseinander. Eine der beiden
  // Entfernungen zu nennen wäre für die andere Hälfte schlicht gelogen.
  // Mehrdeutig: statt einer erfundenen Entfernung die Städte, die für die
  // gleichnamigen Orte in Frage kommen - auch das ist eine Antwort.
  if (!t[1]) {
    const wahl = (Array.isArray(t[2]) ? t[2] : []).filter((k) => STAEDTE[k]);
    return wahl.length ? { ort: t[0], stadt: null, staedte: wahl } : null;
  }
  if (!STAEDTE[t[1]]) return null;
  return { ort: t[0], stadt: t[1], km: t[2] };
}
// Wurde eine Stadt NUR über einen ihrer Stadtteile gefunden, gehört das gesagt -
// sonst steht dort plötzlich „Siegen", weil jemand „Weidenau" getippt hat, und
// niemand weiß warum.
// ALLE Städte, in denen der getippte Name ein Stadtteil ist - nicht die erste.
// „Mitte" führt roodle in elf Städten, „Nordstadt" und „Südstadt" in je sieben;
// 36 Stadtteilnamen kommen mehrfach vor. Die App nahm die erste, die ihr über den
// Weg lief, und sagte es im Indikativ: „Mitte gehört zu Berlin." Für die
// Kasselerin ist das nicht ungenau, sondern falsch (Zielnutzer-Fund Anke, 30.08.).
function stadtteilTreffer(suche) {
  const q = stadtNorm(String(suche || "").trim());
  if (!q) return [];
  const alle = stadtKeys();
  if (alle.some((k) => stadtNorm(STAEDTE[k].name).includes(q))) return [];
  const raus = [];
  for (const k of alle) {
    // Der GANZE Name muss passen, nicht ein Stück: „Nord" darf nicht jedes
    // „Nordstadt" einsammeln, sonst wird aus einer Auskunft eine Wolke.
    const v = (STAEDTE[k].viertel || []).find((x) => stadtNorm(x) === q)
      || (STAEDTE[k].viertel || []).find((x) => stadtNorm(x).startsWith(q));
    if (v) raus.push({ viertel: v, stadt: k });
  }
  return raus;
}
// Was in ANDEREN Städten gespeichert liegt. Der Umzugs-Hinweis war die EINZIGE
// Stelle, an der S.proStadt je erwähnt wurde - ein Band, das fünf Sekunden steht.
// Wer danach auf Matches oder Chats sah, fand leere Seiten und musste glauben,
// der Stadtwechsel habe zwei Menschen und einen verabredeten Spieltreff gelöscht
// (Zielnutzer-Fund Mira, 30.08.). Ein Leerzustand ist nicht flüchtig.
function anderswoGespeichert() {
  const p = (typeof S !== "undefined" && S && S.proStadt) || {};
  const raus = [];
  for (const [key, stand] of Object.entries(p)) {
    if (!STAEDTE[key] || key === S.stadt) continue;
    const n = Object.keys((stand && stand.matches) || {}).length;
    if (n > 0) raus.push({ stadt: STAEDTE[key].name, key, n });
  }
  return raus.sort((a, b) => b.n - a.n);
}
// Der Satz unter den Chips. Er muss vier Lagen auseinanderhalten und darf in
// keiner davon mehr behaupten, als die App weiß.
function stadtAntwortSatz(suche, ausViertel, nachbar) {
  const stadtName2 = (k) => STAEDTE[k].name;
  // Stadtteil UND Ort gleichen Namens: beides sagen. „Birlenbach" ist ein
  // Siegener Stadtteil und ein Dorf bei Koblenz - wer tippt, meint eins von
  // beiden, und die App weiß nicht welches.
  // Wo Stadtteile stehen: bei mehr als dreien nur Kommas und am Ende „und N
  // weiteren" - sonst steht zweimal „und" im selben Satz.
  const teilStaedte = () => {
    const namen = ausViertel.slice(0, 3).map((x) => stadtName2(x.stadt));
    const rest = ausViertel.length - namen.length;
    return rest > 0 ? `${namen.join(", ")} und ${rest} weiteren Städten` : aufzaehlung(namen, "und");
    // (Die englische Fassung von „und {n} weiteren Städten" steht im Wörterbuch: Muster „{0} und {1} weiteren Städten".)
  };
  if (ausViertel.length && nachbar) {
    const wo = ausViertel.length > 1
      ? `${ausViertel[0].viertel} gibt es als Stadtteil in ${teilStaedte()}`
      : `${ausViertel[0].viertel} ist ein Stadtteil von ${stadtName2(ausViertel[0].stadt)}`;
    return nachbar.stadt
      ? `${wo}, und es gibt einen Ort ${nachbar.ort}, dem ${stadtName2(nachbar.stadt)} am nächsten liegt (${nachbar.km} km).`
      : `${wo}, und mehrfach als eigenen Ort in Deutschland.`;
  }
  if (ausViertel.length > 1)
    return `${ausViertel[0].viertel} gibt es als Stadtteil in ${teilStaedte()}.`;
  if (ausViertel.length === 1)
    return `${ausViertel[0].viertel} gehört zu ${stadtName2(ausViertel[0].stadt)}.`;
  if (nachbar && nachbar.stadt)
    return `${nachbar.ort} kennt ${MARKE} noch nicht. Am nächsten liegt ${stadtName2(nachbar.stadt)}: ${nachbar.km} km Luftlinie.`;
  if (nachbar)
    return `${nachbar.ort} gibt es in Deutschland mehrfach. Je nachdem liegt ${
      aufzaehlung(nachbar.staedte.map(stadtName2), "oder")} am nächsten.`;
  return `Keine Stadt gefunden. ${MARKE} gibt es in ${stadtKeys().length} deutschen Städten.`;
}
function stadtAuswahl(gewaehlt, suche) {
  const alle = stadtKeys();
  if (suche && suche.trim()) {
    const q = stadtNorm(suche.trim());
    // NUR nach Stadtnamen. Die Stadtteil-Suche und die Orts-Tabelle sind Auswege
    // und stehen in stadtChipsNeu() - in dieser Reihenfolge: erst der Stadtname,
    // dann der ORT (die Orts-Tabelle kennt ganz Deutschland), zuletzt der Stadtteil.
    // Andersherum verdrängte Hamburgs Stadtteil „Neustadt" die ehrliche Antwort für
    // die gleichnamigen Orte („gibt es mehrfach") - wer „Neustadt" tippt, meint
    // fast immer seinen Wohnort, nicht Hamburg.
    // Die Kappung bei 24 bleibt (eine Chip-Wand ist keine Auswahl), aber sie darf
    // nicht STILL sein: Bei „h" standen 24 Städte da und die Rest-Zeile war leer -
    // niemand konnte wissen, dass mehr da sind. Ein stiller Deckel ist derselbe
    // Fehler wie eine stille Behauptung (Zielnutzer-Fund, 30.08.).
    return alle.filter((k) => stadtNorm(STAEDTE[k].name).includes(q));
  }
  // Ohne Suche: die gewählte zuerst, dann auffüllen - sonst verschwindet die eigene
  // Stadt aus der Liste, sobald sie nicht zu den größten gehört.
  const raus = alle.includes(gewaehlt) ? [gewaehlt] : [];
  for (const k of alle) { if (raus.length >= STADT_CHIPS) break; if (!raus.includes(k)) raus.push(k); }
  return raus;
}
// Die EINE Stadtsuche (Fertig-Bild 14.11., Autobau: Stadtsuche im Kurzstart vereinheitlichen). Der Stadt-Schritt des alten
// Formulars, der Kurzstart und „Stadt ändern“ fragen alle diese Funktion. Vorher kannten Kurzstart und Dialog nur den Stadtnamen
// und sagten zu „Giesing“ oder „Birlenbach“ „Keine Stadt gefunden“, obwohl das alte Formular beide längst richtig zuordnete.
// Erst der Stadtname; findet er nichts, Stadtteil UND Ort zugleich (Begründung bei stadtChipsNeu in zeigeOnboarding), die Städte
// dazu als antippbare Chips (`keys`), darunter der Satz (`satz`, leer heißt: nichts zu sagen). Die Orts-Tabelle holt orteLaden();
// solange sie fehlt, nennt nachbarStadt nichts, und die App sagt nur, was sie weiß.
function stadtSuche(gewaehlt, suche) {
  const q = String(suche || "");
  const alleTreffer = stadtAuswahl(gewaehlt, q);
  const liste = alleTreffer.slice(0, 24);
  if (!q.trim()) {
    const rest = stadtKeys().length - liste.length;
    return { keys: liste, satz: rest > 0 ? `Und ${rest} weitere. Tipp oben den Namen ein.` : "" };
  }
  if (liste.length) {
    const gekappt = alleTreffer.length - liste.length;
    return { keys: liste, satz: gekappt > 0 ? `Und ${gekappt} weitere. Tipp mehr vom Namen.` : "" };
  }
  const nachbar = nachbarStadt(q);
  const ausViertel = stadtteilTreffer(q);
  const keys = [...new Set([...ausViertel.map((x) => x.stadt),
    ...(nachbar ? (nachbar.stadt ? [nachbar.stadt] : nachbar.staedte) : [])])].slice(0, 6);
  return { keys, satz: stadtAntwortSatz(q, ausViertel, nachbar) };
}
// Der Text eines Stadt-Chips mit der Zahl ihrer Runden (Kurzstart und „Stadt ändern“), damit man vorher weiß, was man bekommt.
const stadtChipMitRunden = (k) => `${STAEDTE[k].name} · ${rundenZahlText(k)}`;
const SIZE_RANK = { klein:0, mittel:1, gross:2, sehr_gross:3 };
const ENERGY_RANK = { niedrig:0, mittel:1, hoch:2 };
const L = (liste, wert) => { const t = liste.find((x) => x[0] === wert); return t ? t[1] : wert; };

// Distanz zwischen Vierteln: grobe, ehrliche Luftlinien-Tabelle (deterministisch).
function distanzKm(a, b) {
  const xy = stadtJetzt().viertelXY;
  const p = xy[a], q = xy[b];
  if (!p || !q) return null;
  return Math.round(Math.hypot(p[0] - q[0], p[1] - q[1]) * 10) / 10;
}
// „ca.", weil die Zahl aus einer groben Luftlinien-Tabelle zwischen Viertel-Mitten
// stammt - 100-Meter-Genauigkeit vorzutäuschen wäre gelogen (Flotten-Fund HOCH).
const fmtKm = (n) => (n == null || n <= 0) ? "" : " · ca. " + String(n).replace(".", ",") + " km";

// Deterministischer 32-Bit-Hash (FNV-1a) - für alles "zufällig wirkende", das
// reproduzierbar bleiben muss (Beispiel-Pools, Gassigänger). Kein Math.random.
const hash32 = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };

// ---------- Gassirunden (echte Karte, Felix 16.08.: "die map zum gassigehen") ----------
// Sieben echte Münchner Runden aus OSM-Fußwegen (aus der Wiesen-Demo übernommen,
// dort vom Karten-Generator gegen echte Wege geprüft). [lat, lon]-Wegpunkte.
const GASSI_MAX_MIN = 120; // Runde verfällt nach 2h on-read - kein Dauer-Tracking (HUMANE-TECH)
// Merkmale einer Runde: das, wonach Hundeleute wirklich suchen. Als Chips gezeigt.
const GASSI_MERKMALE = [["wasser","Wasser"],["schatten","Viel Schatten"],["freilauf","Freilauf möglich"],
  ["huegel","Hügelig"],["ruhig","Ruhig"],["einkehr","Einkehr am Weg"],["beleuchtet","Abends beleuchtet"]];
// Die sieben Münchner Runden: echte OSM-Geometrie, und die Ortshinweise sind
// RECHERCHIERT (Eisbach-Strömung, Damwild am Hirschgarten, Vogelschutzzonen in
// den Isarauen). Genau deshalb stehen sie hier und nicht im Generator: solches
// Ortswissen lässt sich nicht ableiten, und ein plausibel klingender Satz ohne
// Beleg wäre eine Behauptung. Eine Stadt ohne geprüfte Runden bekommt KEINE -
// die App sagt das dann, statt fremde Runden auf einer fremden Karte zu zeigen.
// Leinenregeln der vier ältesten Runden ohne Einzelquelle (Flaucher, Hirschgarten, Isarufer-Weg, Luitpoldpark): zweimal am
// 21.11.2026 gesucht (Hundeverordnung der Stadt vom 09.07.2013 nennt nur den Westpark, LSG-Verordnung „Hirschau und Obere
// Isarau“, Seiten der Stadt und der Schlösserverwaltung). Keine amtliche Regel nennt eine der vier Anlagen; ihr Hinweis
// sagt das offen. Rechercheliste: ~/cockpit/PROJEKTE/roodle/store-paket-2026-11-21.md, Abschnitt 4.
// Freilauf nur mit Beleg (Vorgang 2026-11-21-2120): Das Merkmal „freilauf“ trägt eine Münchner Runde nur zusammen mit
// `freilaufQuelle` (eine Quelle, die genau diesen Park nennt, mit https-Adresse und Abrufdatum TT.MM.JJJJ). Die allgemeine
// Hundeverordnung reicht nicht, sie würde jede Runde decken. Geprüft in „Neue Münchner Runden …“ (qa-lauf.mjs).
// Leinenregel mit Quelle (Vorgang 2026-11-22-0213, Roadmap „München zuerst“): Jede Münchner Runde trägt `leine` („amtlich“ oder
// „empfehlung“) und `quellen` (titel, url mit https, abgerufen TT.MM.JJJJ, amtlich ja oder nein; `park` nur, wenn die Quelle eine Regel
// für genau diesen Park nennt). „amtlich“ nur mit einer amtlichen Quelle mit `park`; die Hundeverordnung zählt dafür nur beim Westpark,
// den sie als einzige Anlage nennt. Übernommen aus den Kommentaren hier, aus scripts/muenchen-runden-neu.json und aus der Rechercheliste
// vom 21.11.2026; wo das Repo nur den Herausgeber kennt, führt die Adresse auf dessen Startseite. Gezeigt von `leineBlock` unter
// „Mehr zur Runde“, geprüft in „Neue Münchner Runden …“ (Teil „Leinenregel mit Quelle an jeder Münchner Runde“).
const MUENCHEN_ROUTEN = [
  // 22.11.2026: kein Freilauf mehr. Das Repo kennt für den Flaucher nur die allgemeine Hundeverordnung und einen nicht
  // amtlichen Hinweis auf Leine in den südlichen Isarauen, keine Quelle für genau diese Fläche.
  { key: "flaucher", name: "Flaucher-Schleife", viertel: "Sendling", km: 2.5, minuten: 45,
    charakter: "Kiesbänke, flaches Wasser, Bäume: die Isar-Runde für warme Tage.",
    merkmale: ["wasser", "schatten"], boden: "Kies und Naturweg",
    hinweis: "In den Isarauen gibt es Vogelschutz- und Leinenbereiche. Die Beschilderung vor Ort gilt. Eine amtliche Leinenregel nur für den Flaucher fanden wir nicht (Empfehlung: im Zweifel anleinen).",
    leine: "empfehlung",
    quellen: [
      { titel: "Hundeverordnung der Landeshauptstadt München", url: "https://stadt.muenchen.de/infos/hundeverordnung.html", abgerufen: "21.11.2026", amtlich: true },
      { titel: "muenchen.travel, Hinweis auf Leinenpflicht in den südlichen Isarauen", url: "https://muenchen.travel", abgerufen: "21.11.2026", amtlich: false },
    ],
    beste: "nachmittag",
    punkte: [[48.10663,11.55992],[48.10627,11.56001],[48.10626,11.56007],[48.10615,11.55975],[48.10589,11.55914],[48.10567,11.55884],[48.10551,11.55863],[48.10532,11.55843],[48.10519,11.55827],[48.10502,11.55805],[48.10487,11.5579],[48.10475,11.5578],[48.10465,11.55772],[48.10461,11.55768],[48.10455,11.55762],[48.10444,11.55753],[48.10427,11.55739],[48.1041,11.55723],[48.10377,11.55697],[48.10366,11.55687],[48.10351,11.55672],[48.10345,11.55666],[48.10335,11.5565],[48.10328,11.55626],[48.10322,11.55588],[48.10312,11.55522],[48.10306,11.55482],[48.10292,11.5539],[48.10284,11.5531],[48.10264,11.55277],[48.10241,11.55243],[48.10218,11.55204],[48.10201,11.55179],[48.10095,11.55131],[48.10089,11.55127],[48.101,11.55088],[48.10102,11.55082],[48.10104,11.55063],[48.10104,11.55054],[48.10129,11.55058],[48.10143,11.55071],[48.10161,11.55077],[48.10173,11.55082],[48.10192,11.55099],[48.10195,11.55118],[48.10193,11.55129],[48.102,11.55169],[48.10201,11.55179],[48.10173,11.55276],[48.1016,11.55295],[48.101,11.55225],[48.10101,11.55166],[48.10095,11.55131],[48.10089,11.55127],[48.101,11.55088],[48.10105,11.55089],[48.1012,11.55099],[48.10137,11.55105],[48.10144,11.55108],[48.10162,11.55107],[48.10174,11.5511],[48.10179,11.55119],[48.10187,11.55126],[48.10193,11.55129],[48.10198,11.55132],[48.10202,11.55138],[48.10209,11.55152],[48.10222,11.55167],[48.1023,11.55189],[48.10234,11.55194],[48.10238,11.55197],[48.10247,11.55201],[48.10251,11.55206],[48.10254,11.55213],[48.10261,11.55226],[48.10278,11.55238],[48.10285,11.55262],[48.10287,11.55268],[48.10291,11.55279],[48.10296,11.55294],[48.10298,11.55304],[48.10303,11.55315],[48.10311,11.55325],[48.10318,11.55337],[48.10324,11.5535],[48.10332,11.55369],[48.10338,11.55378],[48.10342,11.55383],[48.10348,11.55388],[48.10355,11.55395],[48.10366,11.55413],[48.10372,11.55424],[48.10377,11.55431],[48.10384,11.55431],[48.10395,11.55442],[48.10413,11.5546],[48.10435,11.55479],[48.1045,11.55535],[48.10468,11.55552],[48.10478,11.55566],[48.10486,11.55583],[48.10492,11.55601],[48.10507,11.55616],[48.10517,11.55631],[48.10534,11.55634],[48.10541,11.55634],[48.10556,11.55633],[48.10569,11.55647],[48.10583,11.55667],[48.10586,11.55673],[48.1059,11.55677],[48.10602,11.55693],[48.10618,11.55712],[48.10629,11.55729],[48.10634,11.55737],[48.10625,11.55752],[48.10621,11.55758],[48.10609,11.5578],[48.10644,11.55854],[48.10644,11.55886],[48.10665,11.5592],[48.10661,11.55961],[48.10663,11.55992],[48.10663,11.55992]] },
  { key: "eng-sued", name: "Englischer Garten Süd", viertel: "Schwabing", km: 2.9, minuten: 40,
    charakter: "Weite Wiesen, alte Bäume, immer jemand unterwegs: der Klassiker.",
    // 16.10.2026: kein Freilauf. Die Schlösserverwaltung verlangt im gesamten Park die Leine
    // (schloesser.bayern.de, Faltblatt Englischer Garten), die Stadt nennt den Park als Ausnahme
    // vom allgemeinen Freilauf (stadt.muenchen.de/infos/hundeverordnung.html).
    merkmale: ["schatten", "einkehr"], boden: "Kieswege und Wiese",
    hinweis: "Im ganzen Englischen Garten gilt Leinenpflicht. Eisbach und Schwabinger Bach führen stellenweise starke Strömung, Hunde nicht hineinlassen.",
    leine: "amtlich",
    quellen: [
      { titel: "Bayerische Schlösserverwaltung, Faltblatt Englischer Garten", url: "https://schloesser.bayern.de", abgerufen: "16.10.2026", amtlich: true, park: "Englischer Garten, gesamter Parkbereich" },
      { titel: "Hundeverordnung der Landeshauptstadt München", url: "https://stadt.muenchen.de/infos/hundeverordnung.html", abgerufen: "16.10.2026", amtlich: true },
    ],
    beste: "vormittag",
    punkte: [[48.16034,11.59856],[48.16013,11.59866],[48.15998,11.59866],[48.1599,11.59866],[48.15974,11.59866],[48.1596,11.5984],[48.15955,11.59831],[48.1594,11.59811],[48.15876,11.59768],[48.15847,11.59743],[48.1583,11.5974],[48.15805,11.59745],[48.15787,11.59756],[48.15769,11.59762],[48.15748,11.59757],[48.1572,11.59731],[48.15688,11.59683],[48.15656,11.59637],[48.15651,11.59625],[48.15647,11.59621],[48.15638,11.5961],[48.15626,11.5959],[48.1562,11.59575],[48.15609,11.59545],[48.15598,11.59512],[48.15593,11.59485],[48.15588,11.5946],[48.15582,11.5942],[48.15578,11.59394],[48.15573,11.59374],[48.15566,11.59353],[48.15555,11.59326],[48.15543,11.59301],[48.15526,11.59274],[48.1551,11.5925],[48.15501,11.5924],[48.15484,11.59221],[48.15467,11.59213],[48.1545,11.59208],[48.15419,11.59204],[48.15402,11.59203],[48.15381,11.59206],[48.15363,11.59201],[48.1535,11.59194],[48.15318,11.5919],[48.1529,11.59187],[48.15276,11.59186],[48.15262,11.59185],[48.15239,11.59183],[48.15209,11.59179],[48.15199,11.59178],[48.15179,11.59176],[48.15168,11.59174],[48.15162,11.59172],[48.15156,11.59171],[48.1515,11.59171],[48.15144,11.59172],[48.15133,11.59175],[48.15118,11.59184],[48.15108,11.59188],[48.15093,11.59195],[48.15087,11.59191],[48.15101,11.59176],[48.15122,11.59165],[48.15137,11.59163],[48.15156,11.59171],[48.15164,11.59154],[48.15171,11.59134],[48.15177,11.59126],[48.15194,11.59113],[48.15231,11.59086],[48.1524,11.5908],[48.15245,11.59078],[48.15268,11.59073],[48.15245,11.59078],[48.1524,11.5908],[48.15231,11.59086],[48.15194,11.59113],[48.15177,11.59126],[48.15171,11.59134],[48.15165,11.59148],[48.15164,11.59154],[48.15163,11.59162],[48.15162,11.59172],[48.15168,11.59174],[48.15173,11.59175],[48.15179,11.59176],[48.15207,11.59216],[48.15236,11.59265],[48.15244,11.59264],[48.15247,11.59282],[48.15254,11.59317],[48.15261,11.59338],[48.15265,11.59336],[48.15292,11.59327],[48.15338,11.59358],[48.15359,11.59371],[48.15388,11.59384],[48.15427,11.59402],[48.15436,11.59406],[48.15471,11.59452],[48.1549,11.59474],[48.15539,11.5953],[48.15557,11.59552],[48.1557,11.59563],[48.15589,11.5958],[48.15608,11.59589],[48.15626,11.5959],[48.15638,11.5961],[48.15647,11.59621],[48.15651,11.59625],[48.15656,11.59637],[48.15665,11.59638],[48.15683,11.59634],[48.15714,11.59624],[48.15752,11.59623],[48.15797,11.59626],[48.15819,11.59633],[48.15831,11.59639],[48.15842,11.59649],[48.15851,11.59661],[48.15866,11.59692],[48.15891,11.5974],[48.15928,11.5978],[48.15936,11.5979],[48.1594,11.598],[48.1594,11.59811],[48.15948,11.59821],[48.15955,11.59831],[48.1596,11.5984],[48.15974,11.59866],[48.1599,11.59866],[48.15998,11.59866],[48.16006,11.59867],[48.16013,11.59866],[48.16024,11.59864],[48.16034,11.59856]] },
  // 22.11.2026: kein Freilauf mehr. Die Recherche (RECHERCHE-RUNDEN-MUENCHEN-2026-10-16.md, Rechercheliste vom 21.11.2026)
  // nennt dafür keinen Beleg („amtlich nicht gedeckt“), und der Hinweis rät am Wildgehege zur Leine.
  { key: "hirschgarten", name: "Hirschgarten-Runde", viertel: "Neuhausen", km: 1.6, minuten: 35,
    charakter: "Kurz, flach, gesellig, mit Wiese zum Toben und Biergarten am Rand.",
    merkmale: ["einkehr", "schatten"], boden: "Wiese und feste Wege",
    hinweis: "Am Wildgehege bitte anleinen (Empfehlung, keine amtliche Regel gefunden). Das Damwild sieht euren Hund lange vor euch.",
    leine: "empfehlung",
    quellen: [
      { titel: "Hundeverordnung der Landeshauptstadt München", url: "https://stadt.muenchen.de/infos/hundeverordnung.html", abgerufen: "21.11.2026", amtlich: true },
      { titel: "muenchen.de, Hirschgarten mit Wildgehege (ohne Angabe zu Hunden)", url: "https://muenchen.de", abgerufen: "21.11.2026", amtlich: true },
    ],
    beste: "nachmittag",
    punkte: [[48.14812,11.51388],[48.14779,11.51417],[48.14746,11.51448],[48.14735,11.51469],[48.14734,11.51481],[48.14736,11.5152],[48.14736,11.51549],[48.14736,11.51581],[48.14731,11.51635],[48.14727,11.5166],[48.14734,11.51672],[48.14749,11.51694],[48.1476,11.51704],[48.14776,11.51709],[48.14787,11.5171],[48.14812,11.51705],[48.1484,11.51704],[48.14867,11.51709],[48.14887,11.51713],[48.14925,11.51691],[48.14959,11.51671],[48.14998,11.51667],[48.15001,11.51565],[48.15004,11.51476],[48.15,11.51382],[48.14996,11.51325],[48.1499,11.51281],[48.1498,11.51171],[48.14919,11.51197],[48.14914,11.51198],[48.1491,11.51197],[48.14909,11.51256],[48.14919,11.51342],[48.14933,11.51419],[48.1494,11.51471],[48.14948,11.5149],[48.1498,11.51529],[48.15001,11.51565],[48.1498,11.51529],[48.14948,11.5149],[48.1494,11.51471],[48.14933,11.51419],[48.14917,11.51344],[48.14893,11.51355],[48.14887,11.51356],[48.14865,11.51361],[48.14845,11.51366],[48.14812,11.51388],[48.14812,11.51388]] },
  { key: "westpark", name: "Westpark-Rosengarten", viertel: "Sendling", km: 2.3, minuten: 30,
    charakter: "Auf und ab zwischen Seen und Gärten: nie zweimal derselbe Blick.",
    merkmale: ["wasser", "huegel", "schatten"], boden: "Asphaltierte Wege und Wiese",
    // 16.10.2026: Die Hundeverordnung der Stadt nennt „Leinenpflicht für alle Hunde: gesamter Westpark“
    // (stadt.muenchen.de/infos/hundeverordnung.html). Vorher stand hier „streckenweise“.
    hinweis: "Im ganzen Westpark gilt Leinenpflicht für alle Hunde.",
    leine: "amtlich",
    quellen: [
      { titel: "Hundeverordnung der Landeshauptstadt München", url: "https://stadt.muenchen.de/infos/hundeverordnung.html", abgerufen: "16.10.2026", amtlich: true, park: "Leinenpflicht für alle Hunde: gesamter Westpark" },
    ],
    beste: "abend",
    punkte: [[48.12278,11.51453],[48.1227,11.51477],[48.12273,11.515],[48.12276,11.51516],[48.12276,11.51533],[48.12283,11.51559],[48.12291,11.51588],[48.12294,11.5161],[48.12296,11.51632],[48.12293,11.51657],[48.12287,11.51679],[48.1229,11.51721],[48.12286,11.51752],[48.12277,11.51785],[48.12267,11.51817],[48.12256,11.5184],[48.12244,11.51865],[48.12261,11.51873],[48.12292,11.51841],[48.12324,11.51785],[48.12334,11.51742],[48.12335,11.51718],[48.12322,11.51658],[48.12321,11.51639],[48.12306,11.51561],[48.12297,11.51531],[48.12289,11.51507],[48.12285,11.51481],[48.12295,11.51469],[48.1231,11.51459],[48.12331,11.51453],[48.12346,11.51449],[48.12357,11.51435],[48.12359,11.51415],[48.12358,11.51396],[48.12353,11.51378],[48.12356,11.51354],[48.12355,11.51332],[48.12361,11.51308],[48.12368,11.5128],[48.12391,11.51228],[48.12401,11.51201],[48.12402,11.51176],[48.12401,11.51161],[48.12384,11.5114],[48.12367,11.51129],[48.12363,11.51129],[48.12336,11.51137],[48.12318,11.51132],[48.12314,11.51131],[48.1231,11.51128],[48.12303,11.51122],[48.12299,11.51119],[48.12291,11.51107],[48.12284,11.51094],[48.12277,11.51079],[48.12271,11.51051],[48.12268,11.51022],[48.12269,11.51007],[48.12263,11.50977],[48.12273,11.50966],[48.12287,11.50952],[48.12299,11.50938],[48.12302,11.50936],[48.12315,11.50933],[48.1234,11.50931],[48.12366,11.50934],[48.12386,11.50937],[48.12409,11.50929],[48.12422,11.50921],[48.1243,11.50917],[48.12444,11.50897],[48.12441,11.50915],[48.12438,11.5093],[48.12434,11.50953],[48.12431,11.50976],[48.12431,11.51009],[48.12431,11.51021],[48.12434,11.51049],[48.12437,11.51075],[48.12439,11.51106],[48.12437,11.5116],[48.12431,11.51194],[48.12428,11.51203],[48.12421,11.51227],[48.12418,11.51235],[48.1241,11.51266],[48.12406,11.51279],[48.12397,11.51296],[48.12389,11.51314],[48.12378,11.51335],[48.12372,11.5136],[48.1237,11.51385],[48.1237,11.5141],[48.12367,11.51435],[48.12351,11.51457],[48.1236,11.51467],[48.12373,11.51484],[48.12391,11.51494],[48.12382,11.51492],[48.12378,11.51489],[48.12373,11.51484],[48.12377,11.51476],[48.12383,11.51467],[48.12387,11.51456],[48.12389,11.51425],[48.12386,11.51403],[48.12383,11.51377],[48.12383,11.51341],[48.12372,11.5136],[48.1237,11.51385],[48.1237,11.514],[48.1237,11.5141],[48.1237,11.51422],[48.12362,11.51446],[48.12351,11.51457],[48.12347,11.51452],[48.12341,11.51451],[48.12331,11.51453],[48.12325,11.51444],[48.12331,11.51453],[48.1232,11.51454],[48.1231,11.51459],[48.12304,11.51452],[48.12293,11.51448],[48.12278,11.51453],[48.12278,11.51453]] },
  // art:"strecke" - offene Polyline, KEIN Rundweg: nach den angegebenen Minuten
  // steht man 4 km vom Start. Ohne die Kennzeichnung war „ca. 70 Min" die halbe
  // Wahrheit (Rückkehr-Fund Kevin/Tobias).
  { key: "isar-ufer", name: "Isarufer-Weg", art: "strecke", viertel: "Isarvorstadt", km: 4.1, minuten: 55,
    charakter: "Die lange Strecke am Fluss, für Hunde, die erst nach einer Stunde warmlaufen.",
    merkmale: ["wasser", "beleuchtet"], boden: "Fester Uferweg, teils Kies",
    hinweis: "Auf Höhe der Brücken wird es eng. Dort ist die Leine auch ohne Schild die bessere Idee. Eine amtliche Leinenregel für diesen Weg fanden wir nicht.",
    leine: "empfehlung",
    quellen: [
      { titel: "Hundeverordnung der Landeshauptstadt München", url: "https://stadt.muenchen.de/infos/hundeverordnung.html", abgerufen: "21.11.2026", amtlich: true },
      { titel: "Abendzeitung München, ältere Meldung vom 13.05.2013", url: "https://www.abendzeitung-muenchen.de", abgerufen: "21.11.2026", amtlich: false },
    ],
    beste: "frueh",
    punkte: [[48.11206,11.56082],[48.11193,11.56074],[48.11191,11.56055],[48.11201,11.56052],[48.11228,11.56052],[48.11247,11.56057],[48.11286,11.56047],[48.11296,11.56038],[48.1131,11.56023],[48.11321,11.56011],[48.11329,11.56007],[48.11343,11.56003],[48.11367,11.56002],[48.11391,11.56003],[48.11424,11.5601],[48.11447,11.56014],[48.11469,11.56015],[48.115,11.56013],[48.11508,11.56016],[48.11558,11.56033],[48.11606,11.56047],[48.11641,11.56044],[48.11673,11.56053],[48.11699,11.56068],[48.11721,11.56087],[48.11737,11.56104],[48.11748,11.56114],[48.11768,11.56138],[48.11782,11.56161],[48.11803,11.56174],[48.1183,11.56197],[48.11837,11.56204],[48.1187,11.5624],[48.11881,11.56252],[48.11906,11.56273],[48.11923,11.56288],[48.11942,11.56306],[48.11957,11.56324],[48.1197,11.56342],[48.1198,11.56359],[48.12001,11.564],[48.12024,11.56441],[48.12051,11.56484],[48.12066,11.56509],[48.12091,11.56557],[48.1212,11.56607],[48.12144,11.56652],[48.12158,11.5668],[48.12217,11.56793],[48.12263,11.56873],[48.12273,11.56892],[48.12281,11.56907],[48.12314,11.56974],[48.12327,11.57016],[48.12344,11.57063],[48.12366,11.57122],[48.12371,11.57135],[48.12374,11.57145],[48.12416,11.57224],[48.12431,11.57248],[48.12446,11.57274],[48.12573,11.57473],[48.12598,11.57493],[48.12945,11.58184],[48.13385,11.58849],[48.13674,11.59117],[48.13855,11.59385]] },
  { key: "luitpold", name: "Luitpoldpark-Runde", viertel: "Schwabing", km: 2.6, minuten: 25,
    charakter: "Einmal den Hügel hoch, Aussicht mitnehmen, wieder runter. Kurz und wirksam.",
    geheimtipp: true,
    merkmale: ["huegel", "ruhig", "beleuchtet"], boden: "Feste Wege, am Hügel steiler",
    hinweis: "Der Hügel ist ein aufgeschütteter Schuttberg, bei Nässe rutschig. Eine amtliche Leinenregel für diesen Park fanden wir nicht (Empfehlung: im Zweifel anleinen).",
    leine: "empfehlung",
    quellen: [
      { titel: "Hundeverordnung der Landeshauptstadt München", url: "https://stadt.muenchen.de/infos/hundeverordnung.html", abgerufen: "21.11.2026", amtlich: true },
    ],
    beste: "abend",
    punkte: [[48.17087,11.57052],[48.1703,11.57042],[48.1699,11.57046],[48.1698,11.57056],[48.16969,11.57065],[48.16959,11.57074],[48.16853,11.57057],[48.16773,11.57044],[48.16761,11.57042],[48.16763,11.5702],[48.16777,11.56859],[48.16793,11.56862],[48.16794,11.56853],[48.16798,11.56844],[48.16802,11.56839],[48.16809,11.56836],[48.16814,11.56837],[48.16818,11.56779],[48.16818,11.56754],[48.16817,11.56724],[48.16813,11.5671],[48.16827,11.56712],[48.16839,11.56714],[48.1686,11.56715],[48.16877,11.56714],[48.16896,11.56715],[48.1691,11.56718],[48.16922,11.56726],[48.16934,11.56732],[48.16948,11.56729],[48.16965,11.56726],[48.16983,11.56725],[48.17002,11.56727],[48.17035,11.56731],[48.17033,11.56759],[48.17032,11.56774],[48.17031,11.56799],[48.17029,11.56824],[48.17033,11.56839],[48.17045,11.56857],[48.17055,11.56864],[48.17067,11.56879],[48.17085,11.56889],[48.17097,11.56891],[48.17114,11.56891],[48.17133,11.56889],[48.17145,11.56884],[48.17163,11.56871],[48.17181,11.56856],[48.17192,11.56845],[48.17205,11.56835],[48.17222,11.5682],[48.17239,11.5681],[48.17259,11.56804],[48.17281,11.56798],[48.17291,11.56795],[48.17304,11.56794],[48.17314,11.56797],[48.17333,11.56809],[48.17339,11.56821],[48.17341,11.56834],[48.17346,11.5686],[48.17353,11.56881],[48.17366,11.56892],[48.17376,11.569],[48.17377,11.56906],[48.17379,11.56922],[48.17378,11.56955],[48.17378,11.56983],[48.17383,11.57016],[48.17392,11.57044],[48.17392,11.57067],[48.17396,11.57088],[48.17413,11.57101],[48.17418,11.57102],[48.17425,11.57106],[48.17431,11.57096],[48.17449,11.57113],[48.17466,11.57128],[48.17487,11.57146],[48.17505,11.57164],[48.17519,11.5719],[48.17503,11.57207],[48.17455,11.57217],[48.17418,11.57223],[48.1741,11.57228],[48.17401,11.57241],[48.17382,11.57233],[48.17374,11.57231],[48.1734,11.57246],[48.17332,11.57251],[48.17313,11.57257],[48.17305,11.57259],[48.17269,11.57267],[48.17256,11.5727],[48.17254,11.57286],[48.17249,11.57286],[48.17227,11.57256],[48.17235,11.57271],[48.17269,11.57267],[48.17305,11.57259],[48.17294,11.5724],[48.17279,11.5724],[48.17267,11.57239],[48.17247,11.57235],[48.17247,11.57206],[48.1722,11.57165],[48.17211,11.57163],[48.17198,11.57158],[48.17192,11.57157],[48.17183,11.57156],[48.17174,11.57155],[48.17174,11.57145],[48.17176,11.57134],[48.17179,11.57125],[48.17193,11.57111],[48.17206,11.57091],[48.17191,11.57063],[48.17176,11.57075],[48.17156,11.57075],[48.17149,11.5707],[48.17134,11.57057],[48.17114,11.57049],[48.17101,11.57049],[48.17087,11.57052]] },
  { key: "maximilian", name: "Maximiliansanlagen", viertel: "Haidhausen", km: 2.6, minuten: 35,
    charakter: "Schattiger Hang über der Isar: die ruhigste Runde der Liste.",
    geheimtipp: true,
    merkmale: ["schatten", "ruhig", "huegel"], boden: "Naturwege am Hang",
    // 16.10.2026: Anlagenvorschrift der Schlösserverwaltung, Nr. 7 und 8: kurze Leine (höchstens 2 m), kein Baden.
    hinweis: "Hier gilt die kurze Leine (höchstens 2 m), baden dürfen Hunde nicht. Der Hangweg ist schmal, Radler kommen schnell um die Kurve.",
    leine: "amtlich",
    quellen: [
      { titel: "Bayerische Schlösserverwaltung, Anlagenvorschrift Maximiliansanlagen, Nr. 7 und 8", url: "https://schloesser.bayern.de", abgerufen: "16.10.2026", amtlich: true, park: "Maximiliansanlagen, kurze Leine höchstens 2 m" },
    ],
    beste: "mittag",
    punkte: [[48.14101,11.59732],[48.14126,11.59714],[48.14125,11.59695],[48.14139,11.5968],[48.14146,11.59676],[48.14156,11.59645],[48.14156,11.59625],[48.14157,11.59619],[48.14152,11.5961],[48.14157,11.59589],[48.1417,11.59585],[48.14186,11.5959],[48.14201,11.59595],[48.14221,11.59602],[48.14242,11.5961],[48.14258,11.59617],[48.14269,11.59622],[48.14282,11.59634],[48.14298,11.59641],[48.14328,11.59655],[48.14352,11.59664],[48.14381,11.59668],[48.14435,11.59675],[48.14539,11.59705],[48.14607,11.5972],[48.14679,11.59741],[48.14758,11.59781],[48.14801,11.59813],[48.14807,11.59818],[48.14854,11.5986],[48.14863,11.59871],[48.14858,11.59866],[48.14849,11.59863],[48.14836,11.59857],[48.14819,11.59844],[48.14801,11.5983],[48.1477,11.5982],[48.14747,11.5981],[48.14719,11.59801],[48.14681,11.59787],[48.14645,11.59769],[48.14622,11.59759],[48.14572,11.59743],[48.14545,11.59732],[48.14511,11.59719],[48.14484,11.59715],[48.14461,11.59707],[48.14424,11.59695],[48.14385,11.59685],[48.14381,11.59668],[48.14385,11.59685],[48.14383,11.59694],[48.14374,11.59702],[48.14366,11.59703],[48.14348,11.59704],[48.14341,11.59701],[48.14324,11.59696],[48.14304,11.59708],[48.14298,11.59714],[48.14285,11.59721],[48.14266,11.59726],[48.14251,11.59738],[48.14232,11.59739],[48.14222,11.59733],[48.14208,11.59731],[48.14173,11.59719],[48.14155,11.59723],[48.14143,11.59739],[48.14139,11.59757],[48.14127,11.5982],[48.14147,11.59822],[48.14174,11.59811],[48.14197,11.59811],[48.14214,11.59809],[48.14242,11.59798],[48.14273,11.59803],[48.14283,11.59802],[48.14319,11.59801],[48.14337,11.59803],[48.14352,11.59808],[48.14388,11.59825],[48.14395,11.59825],[48.14413,11.59825],[48.14426,11.59803],[48.14433,11.59784],[48.1441,11.59769],[48.14375,11.59753],[48.14339,11.5974],[48.14321,11.59739],[48.1431,11.59739],[48.14298,11.59742],[48.14281,11.59752],[48.1426,11.59752],[48.14249,11.59745],[48.14232,11.59739],[48.14227,11.59734],[48.14222,11.59733],[48.14208,11.59731],[48.14173,11.59719],[48.14155,11.59723],[48.14131,11.59733],[48.14101,11.59732]] },
  // 19.10.2026, im Umriss „Aubinger Lohe“ (OSM r6447780) gebaut. Quellen: muenchen.de, Wälder; LfU, Liste der Landschaftsschutzgebiete Oberbayern.
  // Keine amtliche Leinenregel gefunden, der Hinweis sagt das offen.
  { key: "aubinger-lohe", name: "Aubinger Lohe mit Teufelsberg", viertel: "Lochhausen", km: 3.1, minuten: 55,
    charakter: "Lichter Eichenwald mit kleinem Hügel und Einkehr am Rand.",
    merkmale: ["schatten", "huegel", "einkehr", "ruhig"], boden: "Waldwege",
    hinweis: "Die zwei Weiher am Nordrand sind Biotope für Amphibien. Der Hund darf die Biotope nicht betreten. Eine amtliche Leinenregel fanden wir nicht (Empfehlung: im Zweifel anleinen).",
    leine: "empfehlung",
    quellen: [
      { titel: "muenchen.de, Wälder", url: "https://muenchen.de", abgerufen: "16.10.2026", amtlich: true },
      { titel: "LfU, Liste der Landschaftsschutzgebiete Oberbayern", url: "https://www.lfu.bayern.de", abgerufen: "16.10.2026", amtlich: true },
    ],
    beste: "nachmittag",
    punkte: [[48.17389,11.40016],[48.17426,11.40036],[48.17429,11.40108],[48.1743,11.40125],[48.17408,11.4014],[48.17388,11.40156],[48.17369,11.40178],[48.17346,11.40205],[48.17345,11.4021],[48.17316,11.40206],[48.17292,11.40202],[48.17285,11.40204],[48.17278,11.40218],[48.17273,11.40243],[48.17297,11.40277],[48.17296,11.4036],[48.17248,11.40375],[48.17191,11.40302],[48.17182,11.4029],[48.17166,11.40249],[48.17167,11.40225],[48.17161,11.40204],[48.17158,11.40193],[48.17153,11.40185],[48.17146,11.40178],[48.17139,11.40174],[48.17133,11.40173],[48.17127,11.40174],[48.17115,11.40176],[48.17111,11.40176],[48.17084,11.40188],[48.17062,11.4021],[48.17046,11.40229],[48.17038,11.40208],[48.17029,11.40192],[48.17017,11.40184],[48.17002,11.40183],[48.16986,11.40197],[48.1697,11.40207],[48.16952,11.4024],[48.16924,11.40266],[48.16907,11.40273],[48.16889,11.40285],[48.16873,11.40279],[48.1686,11.40287],[48.16852,11.40318],[48.16838,11.40338],[48.16812,11.40373],[48.16792,11.40333],[48.16782,11.40281],[48.16724,11.39973],[48.16715,11.39926],[48.16698,11.39836],[48.16672,11.39695],[48.16655,11.39608],[48.16808,11.39559],[48.16989,11.39504],[48.17219,11.39441],[48.17224,11.39492],[48.17228,11.39529],[48.17222,11.3953],[48.17212,11.39531],[48.17205,11.39531],[48.172,11.39531],[48.17178,11.39531],[48.1715,11.39552],[48.17143,11.39591],[48.17148,11.3963],[48.17135,11.39668],[48.17129,11.39682],[48.17115,11.39717],[48.17119,11.39726],[48.1713,11.39769],[48.17141,11.39792],[48.17144,11.39805],[48.17136,11.39835],[48.17141,11.39841],[48.17143,11.39849],[48.17147,11.39859],[48.17151,11.39875],[48.17154,11.399],[48.17155,11.39916],[48.17158,11.39936],[48.17166,11.39959],[48.17175,11.3998],[48.17186,11.39994],[48.17207,11.40003],[48.17229,11.40011],[48.17263,11.40017],[48.17272,11.40017],[48.1728,11.40015],[48.17293,11.40011],[48.17301,11.40011],[48.17312,11.40015],[48.17328,11.40024],[48.17333,11.40028],[48.17354,11.40036],[48.17361,11.40034],[48.17377,11.40031],[48.17389,11.40016]] },
  // 19.10.2026, im Umriss „Ostpark“ (OSM w4428419) gebaut. Quellen: muenchen.de, Ostpark; stadt.muenchen.de/infos/hundeverordnung.html; mux.de (nicht amtlich).
  // 22.11.2026: kein Freilauf mehr. Die Ostpark-Seite von muenchen.de belegt nur die Sperrflächen, die Hundeverordnung gilt
  // für die ganze Stadt, mux.de ist nicht amtlich: keine Quelle nennt Freilauf für genau diesen Park. Der Hinweis bleibt.
  { key: "ostpark", name: "Ostpark mit Michaeligarten", viertel: "Ramersdorf", km: 3, minuten: 50,
    charakter: "See, Hügel und Biergarten in einer Runde.",
    merkmale: ["wasser", "huegel", "einkehr"], boden: "Asphalt und Wiesenwege",
    hinweis: "Wiesen mit grünen Pollern und die Flächen rund um den See sind für Hunde gesperrt. Freilauf nur, wo die Hundeverordnung es erlaubt.",
    leine: "empfehlung",
    quellen: [
      { titel: "muenchen.de, Ostpark", url: "https://muenchen.de", abgerufen: "16.10.2026", amtlich: true },
      { titel: "Hundeverordnung der Landeshauptstadt München", url: "https://stadt.muenchen.de/infos/hundeverordnung.html", abgerufen: "16.10.2026", amtlich: true },
      { titel: "mux.de", url: "https://mux.de", abgerufen: "16.10.2026", amtlich: false },
    ],
    beste: "vormittag",
    punkte: [[48.11688,11.63752],[48.11684,11.63765],[48.1168,11.63778],[48.11674,11.6379],[48.11666,11.63801],[48.11659,11.63807],[48.11654,11.63808],[48.1165,11.63809],[48.11647,11.63815],[48.11642,11.63823],[48.11636,11.63825],[48.11631,11.63824],[48.11626,11.63826],[48.11619,11.63835],[48.11606,11.63841],[48.11596,11.63846],[48.1159,11.63852],[48.1158,11.63872],[48.11577,11.63889],[48.11572,11.63897],[48.11569,11.63903],[48.11538,11.63973],[48.11515,11.64035],[48.11501,11.64075],[48.11483,11.64126],[48.11471,11.64178],[48.11466,11.64196],[48.11459,11.64204],[48.11449,11.64209],[48.11438,11.6421],[48.11423,11.64209],[48.11406,11.64205],[48.11387,11.64203],[48.11379,11.64203],[48.11376,11.64193],[48.11371,11.64182],[48.11365,11.64173],[48.11358,11.64164],[48.11351,11.6416],[48.11342,11.64158],[48.11332,11.64159],[48.11323,11.64163],[48.11315,11.6417],[48.11306,11.64181],[48.11295,11.64198],[48.11288,11.64216],[48.11279,11.64241],[48.11272,11.64256],[48.11266,11.64264],[48.11261,11.64271],[48.11255,11.64273],[48.11245,11.64276],[48.11236,11.64276],[48.11228,11.64272],[48.1122,11.64265],[48.11205,11.64243],[48.11194,11.64248],[48.11186,11.64254],[48.11179,11.64262],[48.11176,11.6427],[48.11171,11.64283],[48.11168,11.64301],[48.11163,11.64324],[48.1116,11.64333],[48.11157,11.64342],[48.11149,11.64347],[48.11136,11.64351],[48.11125,11.64354],[48.11115,11.64355],[48.11103,11.64355],[48.11087,11.64354],[48.11077,11.64357],[48.1107,11.6436],[48.11058,11.64368],[48.1105,11.64376],[48.11044,11.64387],[48.11044,11.64377],[48.11045,11.64368],[48.11048,11.64354],[48.11053,11.64338],[48.11059,11.64319],[48.11064,11.64297],[48.11063,11.64286],[48.1106,11.64268],[48.11057,11.64248],[48.11054,11.64221],[48.11054,11.64208],[48.11052,11.64175],[48.11051,11.64135],[48.11052,11.6412],[48.11053,11.64106],[48.11054,11.64084],[48.11056,11.64068],[48.1106,11.64056],[48.11065,11.64048],[48.11072,11.6404],[48.11081,11.64036],[48.11093,11.64031],[48.11108,11.64028],[48.11119,11.64025],[48.11126,11.64022],[48.11132,11.64016],[48.11139,11.64006],[48.11145,11.63995],[48.11151,11.63981],[48.11159,11.63963],[48.11162,11.63951],[48.11165,11.63922],[48.11167,11.63893],[48.11172,11.63798],[48.11173,11.63771],[48.11177,11.63751],[48.11184,11.63726],[48.11191,11.63708],[48.11195,11.63691],[48.11196,11.63673],[48.11194,11.63659],[48.11189,11.6364],[48.11188,11.63627],[48.11189,11.63615],[48.11192,11.63605],[48.11215,11.63536],[48.11216,11.63523],[48.11212,11.63501],[48.1121,11.63482],[48.11209,11.63458],[48.11205,11.63444],[48.11194,11.63431],[48.1117,11.63416],[48.11144,11.63401],[48.11137,11.63398],[48.11129,11.63398],[48.11128,11.63389],[48.11128,11.63377],[48.11127,11.63368],[48.11127,11.63362],[48.11141,11.63358],[48.11149,11.63359],[48.11163,11.63362],[48.11175,11.63365],[48.11187,11.63365],[48.11196,11.63362],[48.11203,11.63352],[48.1121,11.63346],[48.11219,11.63338],[48.11227,11.63326],[48.11236,11.6332],[48.11243,11.6331],[48.11252,11.6331],[48.11259,11.63307],[48.11266,11.633],[48.11278,11.63283],[48.11288,11.63268],[48.11293,11.63255],[48.11298,11.63246],[48.11304,11.63231],[48.11306,11.63215],[48.1131,11.63197],[48.11316,11.63182],[48.11326,11.63197],[48.11331,11.6321],[48.11335,11.63231],[48.11342,11.63231],[48.11351,11.63237],[48.11356,11.63238],[48.11366,11.63237],[48.11377,11.63231],[48.11389,11.63222],[48.11401,11.63211],[48.11415,11.63202],[48.11421,11.632],[48.11428,11.63201],[48.11437,11.63207],[48.11443,11.63214],[48.11447,11.63219],[48.11453,11.63226],[48.11464,11.63233],[48.11475,11.63239],[48.11475,11.6325],[48.11475,11.63264],[48.11473,11.63279],[48.11472,11.63291],[48.11473,11.63301],[48.11475,11.63311],[48.11479,11.63325],[48.11483,11.63338],[48.11485,11.63345],[48.11487,11.63354],[48.11491,11.63369],[48.11513,11.63344],[48.11509,11.63433],[48.11532,11.63436],[48.11531,11.63456],[48.11528,11.63461],[48.11526,11.63494],[48.11532,11.63498],[48.11538,11.63505],[48.11545,11.63517],[48.11551,11.63534],[48.11555,11.63553],[48.11557,11.63568],[48.11557,11.63586],[48.11556,11.63606],[48.11553,11.63629],[48.11553,11.63645],[48.11557,11.63658],[48.11562,11.63666],[48.11569,11.63672],[48.11579,11.63677],[48.11596,11.6368],[48.11617,11.63684],[48.1163,11.63688],[48.1164,11.63693],[48.11653,11.63708],[48.11671,11.63733],[48.11688,11.63752]] },
  // 19.10.2026, im Umriss „Riemer Park“ (OSM r13267477) gebaut. Quellen: risi.muenchen.de, Vorlage 4747045; risi.muenchen.de, Vorlage 4856657.
  // Keine amtliche Leinenregel gefunden, der Hinweis sagt das offen.
  { key: "riemer-park", name: "Riemer Park Süd", viertel: "Messestadt Riem", km: 3.8, minuten: 65,
    charakter: "Weite Parklandschaft auf dem alten Flughafen, früh am Tag fast leer.",
    merkmale: ["ruhig"], boden: "Asphalt und Wiese",
    hinweis: "Ufer, Liege- und Spielwiesen am Badesee sind für Hunde gesperrt, im Sommer kontrolliert ein Sicherheitsdienst. Freilauf ist nicht amtlich belegt (Empfehlung: im Zweifel an die Leine).",
    leine: "empfehlung",
    quellen: [
      { titel: "risi.muenchen.de, Vorlage 4747045", url: "https://risi.muenchen.de", abgerufen: "16.10.2026", amtlich: true },
      { titel: "risi.muenchen.de, Vorlage 4856657", url: "https://risi.muenchen.de", abgerufen: "16.10.2026", amtlich: true },
    ],
    beste: "frueh",
    punkte: [[48.13138,11.70879],[48.13167,11.70978],[48.13161,11.70977],[48.12945,11.70911],[48.12925,11.70905],[48.12911,11.70901],[48.12962,11.71],[48.12973,11.71021],[48.12965,11.71043],[48.12958,11.71065],[48.12954,11.71074],[48.12947,11.71084],[48.12944,11.71088],[48.12937,11.71086],[48.12961,11.71122],[48.12767,11.71123],[48.12726,11.71123],[48.12632,11.71125],[48.12593,11.71125],[48.12565,11.71071],[48.1246,11.70864],[48.12458,11.70725],[48.12458,11.70711],[48.12441,11.70685],[48.12425,11.70663],[48.12412,11.70645],[48.12399,11.70628],[48.12386,11.70613],[48.12345,11.70561],[48.1234,11.70555],[48.1238,11.70487],[48.12409,11.70437],[48.12414,11.7043],[48.12426,11.70408],[48.12455,11.7036],[48.12453,11.70172],[48.12454,11.69979],[48.12453,11.69941],[48.12453,11.69808],[48.12453,11.69717],[48.12547,11.69716],[48.1256,11.69716],[48.12593,11.69716],[48.1268,11.69714],[48.12696,11.69714],[48.12707,11.69714],[48.12707,11.6979],[48.12728,11.69826],[48.12731,11.69844],[48.1275,11.69923],[48.12764,11.69983],[48.12782,11.69983],[48.12799,11.69983],[48.12806,11.69982],[48.12806,11.70124],[48.12806,11.70154],[48.12812,11.7017],[48.12752,11.70171],[48.12753,11.703],[48.12753,11.70347],[48.12753,11.7039],[48.12754,11.70481],[48.12754,11.70507],[48.12757,11.70601],[48.12812,11.70709],[48.12857,11.70734],[48.12975,11.70796],[48.12979,11.70798],[48.13117,11.7087],[48.13138,11.70879]] },
  // 19.10.2026, im Umriss „Hinterbrühler Park“ (OSM r117906) gebaut. Quellen: muenchen.de, Hinterbrühler See; Abendzeitung München, 13.05.2013.
  // Keine amtliche Leinenregel gefunden, der Hinweis sagt das offen.
  { key: "hinterbruehl", name: "Hinterbrühler See und Isarauen", viertel: "Thalkirchen", km: 2.2, minuten: 40,
    charakter: "Kleiner See, Auwald und ein Biergarten am Weg.",
    merkmale: ["wasser", "schatten", "einkehr"], boden: "Naturwege",
    hinweis: "Im See wird nicht gebadet. Freilauf nur in Teilen, in den Isarauen gilt stellenweise Leine. Freilauf ist nicht amtlich belegt (Empfehlung: im Zweifel an die Leine).",
    leine: "empfehlung",
    quellen: [
      { titel: "muenchen.de, Hinterbrühler See", url: "https://muenchen.de", abgerufen: "16.10.2026", amtlich: true },
      { titel: "Abendzeitung München, ältere Meldung vom 13.05.2013", url: "https://www.abendzeitung-muenchen.de", abgerufen: "16.10.2026", amtlich: false },
    ],
    beste: "nachmittag",
    punkte: [[48.09024,11.54546],[48.09027,11.54555],[48.09005,11.54612],[48.09015,11.54635],[48.09055,11.54672],[48.09073,11.54688],[48.09095,11.54709],[48.09118,11.54742],[48.09139,11.54797],[48.09127,11.5479],[48.09077,11.54746],[48.09001,11.5467],[48.08996,11.5465],[48.09005,11.54612],[48.08965,11.54569],[48.08946,11.54549],[48.08841,11.54479],[48.08824,11.54487],[48.088,11.54489],[48.08746,11.54463],[48.087,11.54426],[48.08668,11.54399],[48.08605,11.54347],[48.08554,11.54304],[48.08511,11.54268],[48.08468,11.54229],[48.08427,11.54189],[48.08395,11.54158],[48.08375,11.54138],[48.08382,11.54125],[48.0838,11.54095],[48.08387,11.54077],[48.08406,11.54073],[48.08426,11.5407],[48.08457,11.54068],[48.08471,11.54069],[48.08485,11.54069],[48.08521,11.54071],[48.0853,11.54073],[48.08535,11.54079],[48.08553,11.54085],[48.08568,11.54088],[48.08581,11.54092],[48.08592,11.54097],[48.086,11.54111],[48.08603,11.54116],[48.08607,11.54119],[48.08615,11.5412],[48.08622,11.54113],[48.08626,11.54111],[48.08631,11.54111],[48.08686,11.54144],[48.08736,11.54177],[48.08804,11.54236],[48.08861,11.54296],[48.08873,11.5431],[48.0892,11.5437],[48.0896,11.54431],[48.08984,11.54469],[48.09016,11.54525],[48.09024,11.54546]] },
  // 19.10.2026, im Umriss „Olympiapark“ (OSM w10053878) gebaut. Quellen: Freianlagenordnung Olympiapark, Stand 07.25.
  // Keine amtliche Leinenregel gefunden, der Hinweis sagt das offen.
  { key: "olympiapark", name: "Olympiaberg und Olympiasee", viertel: "Milbertshofen", km: 2.9, minuten: 50,
    charakter: "Hügel mit Stadtblick, abends golden.",
    merkmale: ["wasser", "huegel", "einkehr"], boden: "Asphalt und Wiese",
    hinweis: "Auf Sport- und Spielflächen an die Leine. Was am Seeufer erlaubt ist, steht auf den Schildern dort. Freilauf ist nicht amtlich belegt (Empfehlung: im Zweifel an die Leine).",
    leine: "empfehlung",
    quellen: [
      { titel: "Freianlagenordnung Olympiapark, Stand 07.25", url: "https://www.olympiapark.de", abgerufen: "16.10.2026", amtlich: false },
    ],
    beste: "abend",
    punkte: [[48.17398,11.55296],[48.17391,11.55312],[48.17386,11.55338],[48.17385,11.55352],[48.17383,11.55372],[48.17384,11.55386],[48.17387,11.55405],[48.17392,11.55422],[48.17395,11.5544],[48.17396,11.55448],[48.17397,11.55471],[48.17398,11.55484],[48.17399,11.55496],[48.17403,11.55552],[48.17403,11.55571],[48.17395,11.5557],[48.17389,11.55572],[48.17374,11.55575],[48.17368,11.55575],[48.17346,11.55568],[48.17333,11.55558],[48.17322,11.55547],[48.17309,11.5553],[48.17304,11.5552],[48.17284,11.5554],[48.17272,11.55554],[48.17265,11.55573],[48.17263,11.55595],[48.17273,11.55614],[48.17282,11.55629],[48.17289,11.55641],[48.17294,11.55653],[48.173,11.55669],[48.17304,11.55685],[48.17308,11.55707],[48.17312,11.55723],[48.17306,11.55724],[48.17302,11.55724],[48.17294,11.55722],[48.17288,11.55719],[48.1728,11.55716],[48.17274,11.55712],[48.17268,11.55707],[48.17261,11.55699],[48.17244,11.5568],[48.17228,11.55666],[48.17224,11.55664],[48.17222,11.55674],[48.17223,11.55681],[48.17223,11.55694],[48.17223,11.55703],[48.17222,11.55709],[48.17219,11.55713],[48.17211,11.55708],[48.17205,11.55701],[48.17201,11.55694],[48.17196,11.55687],[48.17188,11.55681],[48.17183,11.55684],[48.17163,11.55676],[48.17154,11.55673],[48.1714,11.55672],[48.17103,11.55673],[48.17091,11.55669],[48.17077,11.55661],[48.17048,11.55649],[48.17025,11.55651],[48.17012,11.55645],[48.17005,11.55635],[48.16998,11.55623],[48.16994,11.55611],[48.16994,11.55598],[48.16996,11.5558],[48.16998,11.55557],[48.17001,11.55539],[48.16993,11.55525],[48.16982,11.5549],[48.16977,11.55468],[48.16971,11.55446],[48.16963,11.55431],[48.16966,11.55428],[48.16973,11.55416],[48.16976,11.55406],[48.16977,11.55394],[48.16973,11.55373],[48.16969,11.55355],[48.16968,11.55345],[48.16969,11.55335],[48.16974,11.55317],[48.16978,11.55309],[48.16985,11.55303],[48.16997,11.55298],[48.17011,11.55296],[48.17041,11.55297],[48.17051,11.55302],[48.17064,11.55313],[48.1708,11.55321],[48.17087,11.55322],[48.17094,11.55322],[48.17104,11.55323],[48.17112,11.55324],[48.17117,11.55327],[48.17125,11.55335],[48.17136,11.55348],[48.17143,11.55355],[48.17149,11.55364],[48.17154,11.55372],[48.17162,11.55389],[48.17185,11.554],[48.17202,11.55414],[48.17206,11.5542],[48.17211,11.55428],[48.17219,11.55439],[48.17223,11.55449],[48.17225,11.55428],[48.1723,11.55435],[48.17232,11.55441],[48.17234,11.55447],[48.17235,11.55456],[48.17237,11.55463],[48.17239,11.55467],[48.17242,11.55471],[48.1725,11.55473],[48.1725,11.55457],[48.17249,11.55445],[48.17247,11.55429],[48.17244,11.55412],[48.17241,11.55402],[48.17236,11.55393],[48.17231,11.55387],[48.17223,11.55379],[48.17213,11.55373],[48.17207,11.55371],[48.17192,11.55354],[48.17182,11.55335],[48.17178,11.55319],[48.17176,11.55302],[48.17176,11.55283],[48.17179,11.55276],[48.17181,11.55263],[48.17183,11.5525],[48.17184,11.55236],[48.17184,11.55224],[48.1718,11.5521],[48.17175,11.55198],[48.17166,11.55185],[48.17158,11.55175],[48.17152,11.55171],[48.17139,11.55149],[48.17125,11.55119],[48.17126,11.55111],[48.17123,11.55097],[48.1712,11.55079],[48.17119,11.55062],[48.1712,11.5505],[48.17121,11.55042],[48.17123,11.55033],[48.17127,11.55023],[48.17132,11.55015],[48.17133,11.55009],[48.17134,11.54994],[48.17135,11.54983],[48.17134,11.54971],[48.17133,11.54961],[48.1713,11.54944],[48.17127,11.54931],[48.17123,11.5492],[48.17119,11.54909],[48.17113,11.54895],[48.17089,11.54889],[48.17077,11.54887],[48.1707,11.54886],[48.17062,11.54885],[48.17077,11.54861],[48.17097,11.54825],[48.17109,11.54807],[48.17117,11.54798],[48.17122,11.54792],[48.17132,11.54779],[48.17146,11.54776],[48.17161,11.54778],[48.17178,11.54784],[48.17203,11.5481],[48.17221,11.5484],[48.17239,11.54854],[48.17249,11.54862],[48.17264,11.54871],[48.17275,11.54875],[48.17283,11.54875],[48.17299,11.54875],[48.17311,11.54875],[48.17323,11.5488],[48.17349,11.549],[48.17382,11.54896],[48.17388,11.5493],[48.17392,11.54952],[48.17396,11.54986],[48.17399,11.55011],[48.17405,11.55049],[48.17411,11.55077],[48.17415,11.55092],[48.1742,11.55106],[48.17427,11.55124],[48.17437,11.55139],[48.17427,11.55155],[48.17421,11.55169],[48.17416,11.55191],[48.17415,11.55209],[48.17414,11.55223],[48.17413,11.55241],[48.1741,11.55259],[48.17405,11.5528],[48.17398,11.55296]] },
  // 19.10.2026, im Umriss „Kapuzinerhölzl“ (OSM r8783267) gebaut. Quellen: muenchenwiki, Kapuzinerhölzl; OpenStreetMap, dog=leashed.
  // Keine amtliche Leinenregel gefunden, der Hinweis sagt das offen.
  { key: "kapuzinerhoelzl", name: "Kapuzinerhölzl", viertel: "Moosach", km: 1.4, minuten: 25,
    charakter: "Kleiner Wald im Münchner Nordwesten, ohne Radverkehr.",
    merkmale: ["schatten", "ruhig"], boden: "Waldwege",
    hinweis: "Landschaftsschutzgebiet ohne Radverkehr. Auf den Waldwegen gilt laut Karte Leinenpflicht (Empfehlung, keine amtliche Regel gefunden).",
    leine: "empfehlung",
    quellen: [
      { titel: "muenchenwiki, Kapuzinerhölzl", url: "https://muenchenwiki.de", abgerufen: "16.10.2026", amtlich: false },
      { titel: "OpenStreetMap, dog=leashed", url: "https://www.openstreetmap.org", abgerufen: "16.10.2026", amtlich: false },
    ],
    beste: "mittag",
    punkte: [[48.16862,11.49468],[48.16847,11.49512],[48.16836,11.4956],[48.16828,11.49601],[48.16809,11.49657],[48.16795,11.49684],[48.16794,11.49734],[48.16787,11.49782],[48.16785,11.49794],[48.16774,11.498],[48.16744,11.49802],[48.16709,11.49786],[48.16701,11.49729],[48.16686,11.49675],[48.16653,11.49664],[48.16634,11.49655],[48.1662,11.49645],[48.16591,11.49645],[48.16568,11.49638],[48.16553,11.49672],[48.1656,11.49628],[48.16559,11.49596],[48.16585,11.49528],[48.16592,11.4951],[48.1661,11.49448],[48.16622,11.49423],[48.16632,11.49399],[48.16619,11.49346],[48.16615,11.49316],[48.16628,11.49312],[48.16663,11.49321],[48.167,11.49324],[48.16703,11.49284],[48.16702,11.49274],[48.16722,11.49279],[48.16778,11.49295],[48.1679,11.49301],[48.16796,11.49304],[48.16804,11.49308],[48.16815,11.49314],[48.16834,11.49326],[48.16848,11.49337],[48.16864,11.49352],[48.16879,11.49368],[48.16885,11.49375],[48.1683,11.49426],[48.16862,11.49468]] },
  // 19.10.2026, im Umriss „Schlosspark Nymphenburg“ (OSM r1394363) gebaut. Quellen: Anlagenvorschrift Nymphenburg, Nr. 1, 7 und 8, schloesser.bayern.de.
  { key: "nymphenburg", name: "Schlosspark Nymphenburg, an der Leine", viertel: "Nymphenburg", km: 3.5, minuten: 60,
    charakter: "Kanäle, alte Bäume, Schlossblick, ganz in Ruhe an der kurzen Leine.",
    merkmale: ["wasser", "schatten", "ruhig"], boden: "Kieswege",
    hinweis: "Nur an der kurzen Leine und nur auf den Wegen. In Kanäle und Seen darf der Hund nicht.",
    leine: "amtlich",
    quellen: [
      { titel: "Bayerische Schlösserverwaltung, Anlagenvorschrift Nymphenburg, Nr. 1, 7 und 8", url: "https://schloesser.bayern.de", abgerufen: "16.10.2026", amtlich: true, park: "Schlosspark Nymphenburg, kurze Leine, nur auf den Wegen" },
    ],
    beste: "vormittag",
    punkte: [[48.16111,11.4956],[48.161,11.49561],[48.16088,11.49566],[48.16078,11.49578],[48.16072,11.49609],[48.16061,11.49635],[48.1604,11.49678],[48.16022,11.4971],[48.16004,11.49741],[48.15991,11.49753],[48.15962,11.49764],[48.15949,11.49766],[48.15909,11.49795],[48.1589,11.49817],[48.1588,11.49832],[48.15875,11.49843],[48.1587,11.49858],[48.15867,11.4987],[48.15863,11.49896],[48.15859,11.49913],[48.15859,11.49921],[48.15859,11.49938],[48.15859,11.49946],[48.15867,11.49959],[48.15869,11.49985],[48.15877,11.49984],[48.15884,11.49984],[48.15899,11.49983],[48.15902,11.50008],[48.15902,11.50016],[48.15922,11.50014],[48.15922,11.50006],[48.15921,11.4998],[48.1592,11.49956],[48.1592,11.49945],[48.1592,11.49938],[48.15914,11.49937],[48.15879,11.4994],[48.15871,11.49942],[48.15859,11.49946],[48.15845,11.49947],[48.15819,11.49949],[48.1581,11.4995],[48.15801,11.4995],[48.15775,11.49953],[48.15762,11.49954],[48.15762,11.49964],[48.15758,11.49969],[48.15754,11.49975],[48.15739,11.49994],[48.15717,11.50013],[48.1571,11.50018],[48.15695,11.50008],[48.15679,11.50004],[48.15666,11.50004],[48.15657,11.50004],[48.15633,11.50006],[48.15621,11.50007],[48.1561,11.5001],[48.15603,11.50014],[48.15598,11.50017],[48.15591,11.50025],[48.15583,11.50035],[48.15578,11.5004],[48.15532,11.50046],[48.15527,11.50026],[48.15521,11.50007],[48.15512,11.49981],[48.15499,11.49948],[48.15493,11.49934],[48.15477,11.49894],[48.15457,11.49832],[48.15434,11.498],[48.15404,11.49776],[48.15382,11.49747],[48.15363,11.49717],[48.15342,11.49669],[48.15331,11.49625],[48.1532,11.49558],[48.15325,11.49508],[48.15331,11.49477],[48.15333,11.4946],[48.15343,11.49422],[48.1535,11.49404],[48.15355,11.49393],[48.15362,11.49384],[48.15371,11.49376],[48.1538,11.49369],[48.15399,11.49354],[48.15416,11.49338],[48.15426,11.49315],[48.15432,11.49302],[48.15421,11.49278],[48.15406,11.49245],[48.15394,11.49208],[48.15393,11.49202],[48.15386,11.49175],[48.15382,11.49154],[48.15382,11.49133],[48.15383,11.4909],[48.15387,11.49065],[48.15396,11.49042],[48.15412,11.49007],[48.15421,11.48984],[48.15427,11.48959],[48.15429,11.48915],[48.15429,11.48891],[48.15432,11.48874],[48.15442,11.48842],[48.15447,11.48827],[48.15449,11.48821],[48.15462,11.48819],[48.15472,11.48818],[48.15479,11.48817],[48.15498,11.48806],[48.15521,11.48783],[48.1553,11.48772],[48.15552,11.4874],[48.15579,11.48702],[48.15587,11.48693],[48.15594,11.48686],[48.15601,11.4868],[48.15614,11.48674],[48.1564,11.48669],[48.15695,11.48659],[48.1573,11.48656],[48.15793,11.48651],[48.15828,11.48648],[48.15873,11.48652],[48.15907,11.48664],[48.15912,11.48684],[48.15936,11.48734],[48.1594,11.48752],[48.15939,11.48798],[48.15945,11.48842],[48.15937,11.48887],[48.1594,11.48928],[48.15944,11.48947],[48.15945,11.48969],[48.15944,11.48987],[48.15938,11.49014],[48.1596,11.4905],[48.15972,11.49071],[48.15973,11.49083],[48.15975,11.49089],[48.15977,11.49106],[48.15981,11.49118],[48.15985,11.49124],[48.1599,11.49132],[48.16008,11.4914],[48.16036,11.49153],[48.16046,11.49168],[48.16062,11.49165],[48.16066,11.49181],[48.1607,11.49231],[48.16079,11.49291],[48.16081,11.49301],[48.16085,11.49322],[48.16092,11.49343],[48.16105,11.49365],[48.16129,11.49419],[48.16138,11.49453],[48.16139,11.49474],[48.16134,11.49496],[48.16124,11.49513],[48.16112,11.49547],[48.16111,11.4956]] },
  // 19.10.2026, im Umriss „Pasinger Stadtpark“ (OSM r1466181) gebaut. Quellen: stadt.muenchen.de/infos/hundeverordnung.html; mux.de (nicht amtlich).
  { key: "pasinger-stadtpark", name: "Pasinger Stadtpark an der Würm", viertel: "Pasing", km: 2.4, minuten: 40,
    charakter: "Kleiner Park am Flüsschen, mitten im Viertel.",
    merkmale: ["wasser", "schatten"], boden: "Parkwege",
    hinweis: "Wiesen mit grünen Pollern sind für Hunde gesperrt.",
    leine: "empfehlung",
    quellen: [
      { titel: "Hundeverordnung der Landeshauptstadt München", url: "https://stadt.muenchen.de/infos/hundeverordnung.html", abgerufen: "16.10.2026", amtlich: true },
      { titel: "mux.de", url: "https://mux.de", abgerufen: "16.10.2026", amtlich: false },
    ],
    beste: "nachmittag",
    punkte: [[48.14202,11.45205],[48.14201,11.45214],[48.14199,11.45223],[48.14183,11.45328],[48.14173,11.45331],[48.14166,11.45355],[48.14171,11.45372],[48.14169,11.4538],[48.14167,11.45387],[48.14165,11.454],[48.14163,11.45409],[48.14161,11.45434],[48.14158,11.45448],[48.1415,11.45461],[48.14142,11.45475],[48.1413,11.45503],[48.14119,11.4553],[48.14106,11.45556],[48.14089,11.45599],[48.1408,11.45616],[48.14067,11.45544],[48.14063,11.45515],[48.1406,11.45504],[48.14058,11.45491],[48.14058,11.45482],[48.14058,11.45447],[48.14063,11.45413],[48.14065,11.45401],[48.14067,11.45391],[48.14068,11.45376],[48.14066,11.45367],[48.14053,11.45348],[48.13947,11.45341],[48.13906,11.45338],[48.13887,11.45338],[48.13879,11.45337],[48.13873,11.45339],[48.13866,11.45346],[48.13861,11.4535],[48.13856,11.45352],[48.13851,11.45351],[48.13803,11.45339],[48.13771,11.4533],[48.13735,11.45311],[48.13709,11.45297],[48.13717,11.45283],[48.13722,11.45276],[48.13719,11.45268],[48.13717,11.45263],[48.13713,11.45257],[48.13708,11.45251],[48.13703,11.45239],[48.13697,11.45231],[48.13685,11.45223],[48.13675,11.45216],[48.13665,11.45201],[48.13652,11.4519],[48.13633,11.45175],[48.13613,11.45161],[48.13596,11.45154],[48.13581,11.45155],[48.13575,11.45154],[48.13521,11.45135],[48.13508,11.45124],[48.13495,11.45112],[48.13485,11.45101],[48.13494,11.45092],[48.13522,11.45037],[48.13527,11.45027],[48.13536,11.45012],[48.13544,11.45],[48.13552,11.4499],[48.13559,11.44992],[48.13569,11.44993],[48.13579,11.44991],[48.13597,11.44994],[48.13634,11.45052],[48.13677,11.45111],[48.13701,11.45138],[48.13708,11.45159],[48.13724,11.45183],[48.13744,11.4521],[48.1375,11.45224],[48.13769,11.45242],[48.1378,11.45243],[48.13832,11.45245],[48.13845,11.45216],[48.13873,11.45207],[48.13891,11.45212],[48.13946,11.45241],[48.13976,11.45251],[48.14021,11.45271],[48.14051,11.45292],[48.14058,11.45322],[48.14053,11.45348],[48.14066,11.45367],[48.14076,11.45373],[48.14097,11.45372],[48.14109,11.45372],[48.14142,11.45378],[48.14152,11.4538],[48.14168,11.45383],[48.14171,11.45372],[48.14167,11.45357],[48.14173,11.45331],[48.14169,11.45326],[48.14185,11.45219],[48.14184,11.45209],[48.14186,11.45202],[48.14194,11.45203],[48.14202,11.45205]] },
  // 22.11.2026, im Umriss „Allacher Lohe“ (OSM r13261026) gebaut. Quellen: NSG-Verordnung Allacher Lohe, stadt.muenchen.de Stadtrecht A11.
  { key: "allacher-lohe", name: "Allacher Lohe", viertel: "Allach", km: 3.8, minuten: 65,
    charakter: "Naturschutzgebiet mit Landschaftssee, still und grün.",
    merkmale: ["schatten", "ruhig", "wasser"], boden: "Waldwege",
    hinweis: "Naturschutzgebiet: Hunde dürfen nicht frei laufen, die Wege nicht verlassen, im Landschaftssee wird nicht gebadet.",
    leine: "amtlich",
    quellen: [
      { titel: "Verordnung über das Naturschutzgebiet Allacher Lohe, Stadtrecht München A11", url: "https://stadt.muenchen.de", abgerufen: "16.10.2026", amtlich: true, park: "Naturschutzgebiet Allacher Lohe, Hunde nicht frei laufen lassen, Wege nicht verlassen" },
    ],
    beste: "vormittag",
    punkte: [[48.20583,11.48694],[48.20584,11.48686],[48.20584,11.48673],[48.2059,11.48637],[48.20586,11.486],[48.20583,11.48553],[48.20584,11.48532],[48.20587,11.48506],[48.20587,11.48478],[48.20585,11.48448],[48.20582,11.48419],[48.20578,11.48395],[48.20575,11.48379],[48.20573,11.4837],[48.20551,11.48369],[48.20536,11.48375],[48.20527,11.48381],[48.20516,11.48392],[48.20502,11.48406],[48.20493,11.48412],[48.20484,11.48413],[48.20471,11.48412],[48.20459,11.48409],[48.20447,11.48405],[48.20439,11.48399],[48.20431,11.48389],[48.20424,11.4838],[48.20415,11.4837],[48.20399,11.48359],[48.20375,11.4834],[48.20363,11.48334],[48.2035,11.48332],[48.20326,11.48332],[48.20321,11.4833],[48.20316,11.48321],[48.20315,11.48303],[48.20314,11.4829],[48.20301,11.48291],[48.20295,11.4829],[48.20298,11.48269],[48.20288,11.48263],[48.20275,11.4824],[48.20254,11.48222],[48.2024,11.48213],[48.20223,11.48189],[48.20202,11.48175],[48.20175,11.48166],[48.20161,11.48163],[48.20157,11.48171],[48.2013,11.48396],[48.2013,11.48404],[48.20117,11.48417],[48.20088,11.48453],[48.20029,11.48535],[48.20022,11.48545],[48.2002,11.48574],[48.2002,11.48602],[48.20022,11.48639],[48.20024,11.48668],[48.2003,11.48801],[48.20069,11.4915],[48.20074,11.49169],[48.20069,11.4918],[48.19987,11.49264],[48.19947,11.49294],[48.19943,11.49286],[48.19915,11.49202],[48.19897,11.49117],[48.19889,11.49039],[48.19886,11.48962],[48.19888,11.48899],[48.19892,11.4885],[48.19897,11.48812],[48.19904,11.48769],[48.19913,11.48731],[48.19932,11.48668],[48.19934,11.4866],[48.19936,11.48644],[48.19936,11.4861],[48.19942,11.48568],[48.19958,11.48477],[48.19979,11.48388],[48.19986,11.48345],[48.20015,11.48249],[48.20024,11.48196],[48.20034,11.48176],[48.20079,11.48167],[48.20106,11.48168],[48.20127,11.48167],[48.2014,11.48169],[48.20151,11.48172],[48.20157,11.48171],[48.20161,11.48163],[48.20175,11.48166],[48.20202,11.48175],[48.20223,11.48189],[48.2024,11.48213],[48.20254,11.48222],[48.20275,11.4824],[48.20288,11.48263],[48.20298,11.48269],[48.20295,11.4829],[48.20301,11.48291],[48.20314,11.4829],[48.20319,11.48285],[48.20406,11.48276],[48.2048,11.48273],[48.20638,11.48264],[48.20638,11.48273],[48.20637,11.48284],[48.20643,11.48307],[48.20642,11.48322],[48.20644,11.48353],[48.20642,11.48371],[48.20648,11.48395],[48.20669,11.4842],[48.20697,11.48453],[48.20704,11.48473],[48.20711,11.48486],[48.20711,11.48503],[48.20703,11.4851],[48.20697,11.48518],[48.20691,11.48526],[48.20685,11.48534],[48.20681,11.48545],[48.20682,11.48554],[48.20676,11.48561],[48.20673,11.48565],[48.20669,11.48572],[48.20664,11.4858],[48.20662,11.48585],[48.20657,11.48589],[48.20652,11.48591],[48.20644,11.48603],[48.2063,11.48625],[48.20618,11.48642],[48.20613,11.48652],[48.2061,11.4866],[48.20603,11.48667],[48.20595,11.48675],[48.20583,11.48694]] },
  // 22.11.2026, im Umriss „Südliche Fröttmaninger Heide“ (OSM w285262309) gebaut. Quellen: stadt.muenchen.de/infos/froettmaninger-heide.html.
  { key: "froettmaninger-heide", name: "Südliche Fröttmaninger Heide", viertel: "Freimann", km: 4.6, minuten: 80,
    charakter: "Offene Heide mit weitem Himmel, früh am Morgen am schönsten.",
    merkmale: ["ruhig"], boden: "Heidewege",
    hinweis: "Leinenpflicht in allen Zonen, kurze Leine bis 2 m. Wegen Munitionsresten nur auf den mit Holzpfosten markierten Wegen bleiben. Die Linie folgt Wegen aus OpenStreetMap; ob sie markiert sind, ist nicht geprüft.",
    leine: "amtlich",
    quellen: [
      { titel: "stadt.muenchen.de, Fröttmaninger Heide", url: "https://stadt.muenchen.de/infos/froettmaninger-heide.html", abgerufen: "16.10.2026", amtlich: true, park: "Fröttmaninger Heide, Leinenpflicht in allen Zonen, kurze Leine bis 2 m" },
    ],
    beste: "frueh",
    punkte: [[48.22283,11.60901],[48.223,11.60926],[48.22305,11.60931],[48.22329,11.60955],[48.22318,11.61011],[48.22321,11.6103],[48.22335,11.61072],[48.22336,11.61098],[48.22328,11.6114],[48.22327,11.61153],[48.22328,11.6117],[48.2233,11.61182],[48.22338,11.61228],[48.22339,11.61238],[48.22338,11.61248],[48.22334,11.61265],[48.22328,11.61279],[48.22319,11.6129],[48.22318,11.61308],[48.22331,11.61369],[48.22331,11.61383],[48.22329,11.61392],[48.22257,11.6139],[48.22208,11.61397],[48.22184,11.61407],[48.2205,11.61548],[48.22043,11.61549],[48.21948,11.6156],[48.21864,11.61571],[48.21805,11.61573],[48.21736,11.61573],[48.21695,11.61577],[48.21638,11.61593],[48.21616,11.61566],[48.21595,11.61519],[48.21578,11.61506],[48.2156,11.61492],[48.21531,11.61461],[48.21521,11.61427],[48.21513,11.61393],[48.21513,11.6137],[48.21505,11.61378],[48.21494,11.61385],[48.21456,11.61391],[48.2144,11.61396],[48.21423,11.61404],[48.21389,11.61444],[48.21332,11.61493],[48.21271,11.61538],[48.2127,11.61501],[48.21268,11.61496],[48.21259,11.61481],[48.21254,11.61484],[48.2124,11.61486],[48.21225,11.61485],[48.21221,11.61469],[48.21217,11.61454],[48.21213,11.61444],[48.2121,11.61439],[48.21204,11.6144],[48.21196,11.61447],[48.21191,11.61451],[48.21187,11.6145],[48.21183,11.61444],[48.21182,11.61434],[48.21182,11.61425],[48.21184,11.61398],[48.21172,11.6139],[48.21136,11.61367],[48.21116,11.61348],[48.21105,11.6132],[48.211,11.61311],[48.21094,11.61289],[48.21099,11.61256],[48.21101,11.61244],[48.21107,11.61171],[48.21121,11.61075],[48.21114,11.61063],[48.21109,11.61056],[48.21099,11.61051],[48.21111,11.60947],[48.21138,11.60948],[48.21147,11.6089],[48.2115,11.60872],[48.21126,11.60801],[48.21101,11.60723],[48.21084,11.60667],[48.21076,11.60641],[48.21081,11.60629],[48.21085,11.60622],[48.21102,11.60592],[48.21127,11.60563],[48.21149,11.60536],[48.21201,11.60474],[48.21248,11.60411],[48.21269,11.60405],[48.21284,11.6041],[48.21292,11.60412],[48.21335,11.60426],[48.2136,11.60421],[48.21398,11.60403],[48.21461,11.60394],[48.21521,11.60379],[48.21543,11.60364],[48.21559,11.60353],[48.21577,11.6035],[48.21586,11.60361],[48.21587,11.60345],[48.21675,11.60332],[48.21722,11.60323],[48.21775,11.60316],[48.21839,11.60278],[48.21897,11.60252],[48.21949,11.60258],[48.21991,11.60251],[48.22105,11.60261],[48.22226,11.60186],[48.22263,11.60222],[48.22304,11.60271],[48.2232,11.60325],[48.22325,11.6035],[48.22325,11.60388],[48.22325,11.60431],[48.22325,11.60478],[48.22315,11.60584],[48.22293,11.60732],[48.22286,11.60772],[48.22269,11.60871],[48.22267,11.60887],[48.22283,11.60901]] },
  // 22.11.2026, im Umriss „Panzerwiese und Hartelholz“ (OSM w1115738497) gebaut. Quellen: NSG-Verordnung Panzerwiese und Hartelholz, stadt.muenchen.de Stadtrecht A13.
  { key: "panzerwiese", name: "Panzerwiese und Hartelholz", viertel: "Hasenbergl", km: 3.6, minuten: 60,
    charakter: "Weite Wiese und Wald, wenig los am Abend.",
    merkmale: ["ruhig", "schatten"], boden: "Feldwege und Waldwege",
    hinweis: "Naturschutzgebiet: Hunde dürfen nicht frei laufen, auch nicht auf der weiten Wiese.",
    leine: "amtlich",
    quellen: [
      { titel: "Verordnung über das Naturschutzgebiet Panzerwiese und Hartelholz, Stadtrecht München A13", url: "https://stadt.muenchen.de", abgerufen: "16.10.2026", amtlich: true, park: "Naturschutzgebiet Panzerwiese und Hartelholz, Hunde nicht frei laufen lassen" },
    ],
    beste: "abend",
    punkte: [[48.22162,11.5729],[48.22082,11.57292],[48.22055,11.57292],[48.22056,11.57299],[48.22059,11.57316],[48.22025,11.57401],[48.22021,11.57409],[48.22061,11.57666],[48.22067,11.57749],[48.22064,11.57849],[48.22058,11.58047],[48.22055,11.58079],[48.22045,11.5816],[48.22043,11.58249],[48.22022,11.58249],[48.21996,11.58242],[48.21957,11.5823],[48.21952,11.58229],[48.21927,11.58223],[48.21868,11.5821],[48.21828,11.58201],[48.21799,11.58191],[48.21763,11.58117],[48.21637,11.57843],[48.21584,11.5774],[48.21554,11.5767],[48.21549,11.57659],[48.21511,11.57593],[48.21445,11.57474],[48.21354,11.57482],[48.21325,11.57369],[48.21313,11.57332],[48.21306,11.57314],[48.21305,11.57307],[48.21299,11.57275],[48.2129,11.57237],[48.21284,11.57204],[48.21281,11.57186],[48.21278,11.57168],[48.21277,11.57156],[48.21271,11.57142],[48.21256,11.57099],[48.21256,11.57087],[48.21254,11.5707],[48.21252,11.57061],[48.2125,11.57055],[48.21253,11.5705],[48.21263,11.57022],[48.21276,11.56992],[48.21282,11.56977],[48.21314,11.56891],[48.21344,11.56808],[48.21388,11.56798],[48.21407,11.56798],[48.21446,11.56777],[48.21483,11.56764],[48.21493,11.56761],[48.21522,11.56748],[48.21552,11.56739],[48.21596,11.5673],[48.21619,11.5673],[48.21702,11.5673],[48.21721,11.56729],[48.21755,11.56729],[48.21828,11.56806],[48.21858,11.56838],[48.2189,11.56872],[48.21931,11.56887],[48.21965,11.56902],[48.21985,11.56904],[48.22032,11.56902],[48.2208,11.569],[48.22076,11.56911],[48.22074,11.56926],[48.2207,11.56943],[48.22068,11.56957],[48.22076,11.56977],[48.22117,11.57129],[48.22131,11.57147],[48.22162,11.5729]] },
  // 22.11.2026, im Umriss „Truderinger Wald“ (OSM r19586599) gebaut. Quellen: muenchen.de, Wälder; muenchenwiki, Truderinger Wald.
  // Keine amtliche Leinenregel gefunden, der Hinweis sagt das offen.
  { key: "truderinger-wald", name: "Truderinger Wald", viertel: "Waldperlach", km: 4.4, minuten: 75,
    charakter: "Stiller Forst am östlichen Stadtrand.",
    merkmale: ["schatten", "ruhig"], boden: "Forststraßen und Waldwege",
    hinweis: "Auf den Rad- und Waldstraßen wird es schnell: dort die Leine kurz nehmen (Empfehlung, keine amtliche Regel gefunden).",
    leine: "empfehlung",
    quellen: [
      { titel: "muenchen.de, Wälder", url: "https://muenchen.de", abgerufen: "16.10.2026", amtlich: true },
      { titel: "muenchenwiki, Truderinger Wald", url: "https://muenchenwiki.de", abgerufen: "16.10.2026", amtlich: false },
    ],
    beste: "mittag",
    punkte: [[48.09761,11.67713],[48.09715,11.6771],[48.09702,11.67774],[48.0968,11.67853],[48.09643,11.67998],[48.09607,11.68221],[48.09595,11.68298],[48.0957,11.68399],[48.09577,11.68454],[48.09582,11.6851],[48.09597,11.68568],[48.09614,11.68628],[48.09627,11.68684],[48.09636,11.68748],[48.0965,11.68817],[48.09668,11.68873],[48.09642,11.68881],[48.09619,11.68885],[48.09591,11.68882],[48.09583,11.68882],[48.09539,11.68881],[48.09507,11.68881],[48.095,11.68881],[48.09495,11.68868],[48.09479,11.68822],[48.09462,11.68771],[48.09449,11.68728],[48.09436,11.68692],[48.09414,11.68667],[48.094,11.68662],[48.09392,11.68656],[48.09376,11.68664],[48.0933,11.68706],[48.09314,11.68708],[48.09303,11.68702],[48.09293,11.68691],[48.0929,11.68652],[48.09288,11.68614],[48.09289,11.68534],[48.0929,11.68504],[48.09289,11.68459],[48.09292,11.68413],[48.09295,11.68383],[48.09298,11.68347],[48.09301,11.6831],[48.09296,11.68276],[48.09301,11.68244],[48.09303,11.68203],[48.09307,11.68174],[48.09311,11.68125],[48.09277,11.68144],[48.09274,11.68164],[48.09274,11.68186],[48.09271,11.68211],[48.09263,11.6824],[48.09254,11.68263],[48.09245,11.68283],[48.09242,11.68291],[48.09236,11.68297],[48.09231,11.68299],[48.09224,11.68298],[48.09207,11.68285],[48.09192,11.68284],[48.09166,11.68268],[48.09147,11.68266],[48.09129,11.68263],[48.09118,11.68194],[48.09112,11.68187],[48.09115,11.68134],[48.09116,11.68113],[48.09108,11.68015],[48.09118,11.67902],[48.09132,11.67842],[48.09158,11.67732],[48.09165,11.67689],[48.09179,11.67689],[48.09178,11.67668],[48.09184,11.67622],[48.09191,11.67606],[48.092,11.67568],[48.09203,11.67555],[48.0921,11.67537],[48.09219,11.67491],[48.09219,11.67477],[48.09222,11.67443],[48.0923,11.67407],[48.09237,11.67372],[48.09241,11.67359],[48.09251,11.67331],[48.09275,11.67268],[48.09281,11.67254],[48.09287,11.67245],[48.09295,11.67233],[48.09313,11.67209],[48.0933,11.67184],[48.09341,11.67175],[48.0935,11.67168],[48.09437,11.67103],[48.09473,11.67077],[48.09477,11.67071],[48.09501,11.67042],[48.09534,11.6701],[48.09569,11.66977],[48.09617,11.66935],[48.09678,11.66875],[48.09678,11.66882],[48.09679,11.66908],[48.0968,11.66961],[48.09689,11.66982],[48.09681,11.67015],[48.09662,11.67086],[48.09651,11.67142],[48.09632,11.67194],[48.09626,11.67227],[48.09727,11.67248],[48.09752,11.67284],[48.09784,11.67306],[48.09851,11.67297],[48.09871,11.67281],[48.09846,11.67387],[48.09831,11.67444],[48.09814,11.67493],[48.09804,11.67531],[48.098,11.67556],[48.09794,11.67572],[48.09782,11.67605],[48.09772,11.6764],[48.09761,11.67713]] },
];
// Die Minuten standen als Handwerte in der Tabelle - und widersprachen sich:
// 1,7 km in 35 Min (2,9 km/h) neben 2,3 km in 30 Min (4,6 km/h). Die längere
// Runde dauerte kürzer. Jetzt gilt EIN Tempo für alle: 3,5 km/h - Gassi mit
// Hund, nicht Wandern. Stehenbleiben, Schnüffeln, Leine sortieren sind drin.
// Die Handwerte bleiben als Untergrenze, wo sie länger sind (ein Hügel kostet).
const GASSI_TEMPO_KMH = 3.5;
// Nur Münchens Runden stehen fest im Code - sie sind von Hand kuratiert und ihre
// Ortshinweise recherchiert. Alle anderen Städte laden ihre generierten Runden aus
// assets/stadt/<key>-runden.json nach. Eine Stadt, für die die OSM-Daten keine
// geschlossene Schleife hergeben, bekommt eine leere Liste - und die Oberfläche
// sagt das, statt die Münchner auf einer Karte zu zeigen, die woanders steht.
const STADT_ROUTEN = { muenchen: MUENCHEN_ROUTEN };
// Die erzeugten Rundendateien tragen in `charakter` und `hinweis` noch „ - “ als Satzverbinder (Stand vor dem 22.10.2026).
// Beim Laden wird es zum Mittelpunkt (Angabenzeile) bzw. zum Satzende; neu erzeugte Dateien haben es schon so.
const textOhneStrich = (t, satz) => typeof t === "string"
  ? t.replace(/ - (\S)/g, (_, c) => satz ? ". " + c.toUpperCase() : " · " + c) : t;
const rundeOhneStrich = (r) => {
  const n = { ...r };
  if (typeof n.name === "string") n.name = n.name.replace(/ - (\S)/g, ": $1");
  if (n.charakter !== undefined) n.charakter = textOhneStrich(n.charakter, false);
  if (n.hinweis !== undefined) n.hinweis = textOhneStrich(n.hinweis, true);
  return n;
};
const gassiRouten = () => STADT_ROUTEN[(typeof S !== "undefined" && S && S.stadt) || STADT_STANDARD] || [];
const gassiGibtEs = () => gassiRouten().length > 0;
// Das Register weiß VOR dem Nachladen, ob eine Stadt Runden hat. Ohne diese
// Auskunft müsste die App erst eine Datei holen, um sagen zu können, dass es hier
// nichts gibt - und zeigte in der Zwischenzeit den falschen Zustand.
const gassiVersprochen = () => (stadtJetzt().runden || 0) > 0;
MUENCHEN_ROUTEN.forEach((r) => {
  const ausStrecke = Math.round(r.km / GASSI_TEMPO_KMH * 60 / 5) * 5;
  r.minuten = Math.max(ausStrecke, Number.isFinite(r.minuten) ? r.minuten : 0);
});

const gassiRoute = (key) => gassiRouten().find((r) => r.key === key) || null;

// Runde der Woche (Laura, 16.10.2026; Felix gab frei am 18.10.): jede Kalenderwoche eine Runde, die
// man nicht so kennt. „Nicht so bekannt“ ist eine Kennzeichnung im Datensatz (`geheimtipp: true`),
// keine Messung: die App zählt nichts und weiß nicht, was andere kennen. Gewählt wird nur aus den
// gekennzeichneten Runden der gewählten Stadt, der Reihe nach, Woche für Woche weiter. Kein Zufall,
// kein Server, keine Mitteilung: dieselbe Woche ergibt auf jedem Gerät dieselbe Runde. Eine Stadt
// ohne gekennzeichnete Runde bekommt keine Karte.
// Wochen werden ab Montag 0 Uhr (Gerätezeit) fortlaufend gezählt, auch über den Jahreswechsel hinweg.
// Der 01.01.1970 war ein Donnerstag, daher + 3.
function wochenIndex(datum) {
  const tage = Math.floor(Date.UTC(datum.getFullYear(), datum.getMonth(), datum.getDate()) / 86400000);
  return Math.floor((tage + 3) / 7);
}
function rundeDerWoche(datum = new Date()) {
  const liste = gassiRouten().filter((r) => r.geheimtipp === true);
  return liste.length ? liste[wochenIndex(datum) % liste.length] : null;
}

// Die Kartendaten (assets/karte-daten.js → window.KARTE) sind mit 228 KB der größte
// Brocken der App und werden NUR im Community-Tab gebraucht. Deshalb erst dann
// nachladen: der Erstkontakt (Willkommen → Onboarding → Deck) kommt ohne sie aus.
// Einmalig, mit gemerktem Ergebnis; ein Fehlschlag ist kein Drama - gassiSVG()
// liefert dann null und die Sektion sagt es ehrlich.
let kartePromise = null, karteKaputt = false;
// Für welche Stadt window.KARTE gilt. Ohne diesen Merker zeigte ein Stadtwechsel
// die Karte der vorigen Stadt - dieselbe Falle wie bei den Beispiel-Profilen.
let geladeneKarte = null;
function karteLaden() {
  const stadt = (S && S.stadt) || STADT_STANDARD;
  if (window.KARTE && geladeneKarte === stadt) return Promise.resolve(true);
  if (window.KARTE && geladeneKarte !== stadt) { window.KARTE = null; kartePromise = null; karteKaputt = false; }
  // Gescheitert bleibt gescheitert, bis jemand bewusst neu lädt. Ohne diese
  // Zeile entstand eine stille Endlosschleife: karteLaden setzte karteKaputt
  // zurück, der Fehler rief zeigeCommunity(), das rief karteLaden … gemessene
  // ~2000 Anfragen pro Sekunde, die Akku und Datenvolumen verbrannten, ohne dass
  // die Oberfläche etwas davon zeigte (Flotten-Fund HOCH, von mir gebaut).
  if (karteKaputt) return Promise.resolve(false);
  if (kartePromise) return kartePromise;
  kartePromise = new Promise((fertig) => {
    const s = document.createElement("script");
    // München behält seinen kuratierten Stand; die generierten Städte liegen
    // unter assets/stadt/<key>-karte.js.
    s.src = stadt === "muenchen" ? "assets/karte-daten.js" : `assets/stadt/${stadt}-karte.js`;
    s.onload = () => { geladeneKarte = stadt; fertig(true); };
    // Fehlschlag MERKEN: sonst stand „Karte wird geladen …" für immer da, weil
    // der Platzhalter am Promise hing und nur der Erfolgsfall neu rendern ließ.
    s.onerror = () => { kartePromise = null; karteKaputt = true; fertig(false); };
    document.head.appendChild(s);
  });
  return kartePromise;
}

// Die Orts-Tabelle (assets/orte.js → window.ORTE) beantwortet „meine Stadt ist
// nicht dabei" und wird NUR im Stadt-Schritt des Onboardings gebraucht. Deshalb
// wird sie erst dort geholt - genau wie die Karte. Solange sie fehlt, sagt die
// App den allgemeinen Satz; sie behauptet nie eine Entfernung, die sie nicht hat.
let ortePromise = null, orteKaputt = false;
function orteLaden() {
  if (window.ORTE) return Promise.resolve(true);
  if (orteKaputt) return Promise.resolve(false);
  if (ortePromise) return ortePromise;
  ortePromise = new Promise((fertig) => {
    const s = document.createElement("script");
    s.src = "assets/orte.js";
    s.onload = () => fertig(true);
    s.onerror = () => { ortePromise = null; orteKaputt = true; fertig(false); };
    document.head.appendChild(s);
  });
  return ortePromise;
}

// Projektion identisch zum Karten-Generator (Web-Mercator auf 320×300) - die
// Kartendaten liegen eingebacken in assets/karte-daten.js (window.KARTE).
function lonLatXY(lat, lon) {
  const K = window.KARTE;
  const mercY = (l) => Math.log(Math.tan(Math.PI / 4 + (l * Math.PI / 180) / 2));
  const y0 = mercY(K.bbox.s), y1 = mercY(K.bbox.n);
  return [((lon - K.bbox.w) / (K.bbox.e - K.bbox.w)) * K.size.w,
          K.size.h - ((mercY(lat) - y0) / (y1 - y0)) * K.size.h];
}
// Sichtfenster um alle Runden (+Rand) - ganz München machte die Runden briefmarkengroß.
// Mit `nur` wird auf EINE Runde gezoomt: während ihr unterwegs seid, zählt der
// Überblick über die anderen sechs nicht, sondern wo ihr gerade seid.
function gassiViewBox(pad = 14, nur = null) {
  if (!nur && !gassiGibtEs()) return { x: 0, y: 0, w: 320, h: 300 };
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const r of (nur ? [nur] : gassiRouten())) for (const [la, lo] of r.punkte) {
    const [x, y] = lonLatXY(la, lo);
    x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
  }
  let w = x1 - x0 + pad * 2, h = y1 - y0 + pad * 2;
  // Die Karte ist seit dem 04.09. winkeltreu - und damit richtet sich die Hoehe der
  // Kachel nach der ECHTEN Form dessen, was gerahmt wird. Vorher hat die Verzerrung
  // alles zufaellig aufs 320x300-Feld gequetscht und das verdeckt: Erfurts Runden
  // liegen fast auf einer Nord-Sued-Linie und haetten eine 751 px hohe Kachel
  // ergeben, Herne einen 99-px-Schlitz. Deshalb wird die Ansicht AUFGEZOGEN, bis
  // das Verhaeltnis im Rahmen liegt - nie beschnitten: es bleibt jede Runde im
  // Bild, man sieht nur mehr Umgebung. Der Massstab bleibt richtig, weil in beide
  // Richtungen gleich aufgezogen wird.
  const MIN = 0.7, MAX = 1.1;
  if (h / w > MAX) { const nw = h / MAX; x0 -= (nw - w) / 2; w = nw; }
  else if (h / w < MIN) { const nh = w * MIN; y0 -= (nh - h) / 2; h = nh; }
  return { x: x0 - pad, y: y0 - pad, w, h };
}
// Punkt auf der Runde nach n Minuten: Fortschritt entlang der Polyline (projiziert).
function gassiPunkt(route, minuten, klemmen) {
  const pts = route.punkte.map(([la, lo]) => lonLatXY(la, lo));
  const seg = []; let gesamt = 0;
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0]-pts[i-1][0], pts[i][1]-pts[i-1][1]); seg.push(l); gesamt += l; }
  if (gesamt === 0) return pts[0];
  // `klemmen` nur für den EIGENEN Punkt: nach einer vollen Runde bleibt er am
  // Ziel stehen, weil der Text daneben ausdrücklich keine zweite Runde behauptet
  // (Flotten-Fund). Die Beispiel-Hunde wandern weiter im Kreis - sonst stünden
  // sie alle bewegungslos am selben Endpunkt.
  // Bei einer STRECKE geht es hin UND zurueck denselben Weg. Der eigene Punkt
  // blieb ab dem Wendepunkt fuer 50 Minuten am Ende kleben, waehrend der Balken
  // daneben weiterlief (Zielnutzer-Fund 06.09.) - er laeuft jetzt zurueck, wie
  // der Mensch auch. Dreieckswelle: 0 -> 1 -> 0 ueber die doppelte Zeit.
  const teil = (() => {
    const f = minuten / route.minuten;
    if (!klemmen) return (minuten % route.minuten) / route.minuten;
    if (route.art !== "strecke") return Math.min(1, f);
    return f <= 1 ? f : Math.max(0, 2 - f);
  })();
  let ziel = teil * gesamt;
  for (let i = 0; i < seg.length; i++) {
    if (ziel <= seg[i]) { const f = seg[i] === 0 ? 0 : ziel / seg[i];
      return [pts[i][0] + (pts[i+1][0]-pts[i][0]) * f, pts[i][1] + (pts[i+1][1]-pts[i][1]) * f]; }
    ziel -= seg[i];
  }
  return pts[pts.length - 1];
}
// Beispiel-Gassigänger: deterministisch pro 2h-Fenster (wie der Spontan-Pool),
// nachts leer - ehrlich. Immer als Beispiel gekennzeichnet, zählen nie irgendwo mit.
function gassiBeispiele() {
  const jetzt = new Date(), stunde = jetzt.getHours();
  if (stunde >= 22 || stunde < 7) return [];
  const fenster = `${heuteISO()}W${Math.floor(stunde / 2)}`;
  // Auch hier gilt „beendet": der Kontakt lief sonst weiter über die Gassi-Karte
  // („X ist gerade auf der Flaucher-Schleife") - für den Menschen, der ihn gerade
  // losgeworden ist (Rückkehr-Fund HOCH).
  // Ohne geprüfte Runden gibt es auch niemanden, der auf einer unterwegs ist.
  if (!gassiGibtEs()) return [];
  return HUNDE.filter((h) => !S.beendet.includes(h.id) && hash32(`gassi|${h.id}|${fenster}`) % 100 < 12).slice(0, 3)
    .map((h) => {
      const r = gassiRouten()[hash32(`route|${h.id}|${fenster}`) % gassiRouten().length];
      const seit = 4 + hash32(`seit|${h.id}|${fenster}`) % Math.max(6, r.minuten - 8);
      return { hund: h.hund, route: r, minuten: seit + jetzt.getMinutes() % 3 };
    });
}
// Aktive eigene Runde mit 2h-Verfall on-read - Müll heilt sich selbst (Härtungs-Muster).
function gassiAktiv() {
  const g = S.gassi;
  if (!g || !g.seit || !gassiRoute(g.route)) return null;
  const t = Date.parse(g.seit);
  if (!Number.isFinite(t) || t > Date.now() || Date.now() - t > GASSI_MAX_MIN * 60000) {
    // Lief die Runde schon vor dem heutigen Tag aus, zählt sie nicht still mit: Sie bleibt liegen, bis
    // jemand sie beendet oder verwirft (gassiLiegengeblieben, Vorgang 2026-12-07-1047). Dasselbe gilt für eine Runde, die schon
    // länger als vier Stunden läuft (Vorgang 2026-12-07-1323).
    if (gassiVergessen(t)) return null;
    // Eine vergessene Runde zählt als Runde, aber NICHT mit 120 Minuten: die App
    // weiß nur, dass der Startknopf alt ist - zwei Zeilen weiter sagt sie selbst,
    // dass sie nichts misst. Deshalb die typische Dauer der Route protokollieren,
    // und mit dem tatsächlichen ENDE (seit + 2h) statt dem Moment des Nachlesens:
    // eine vor zehn Tagen vergessene Runde gehört nicht in „Letzte 7 Tage".
    const r = gassiRoute(g.route);
    // Dieselbe 10-Minuten-Schwelle wie beim Beenden: ein Startknopf-Druck ohne
    // einen Schritt wurde sonst zur vollen Runde in der Bilanz (Flotten-Fund).
    if (Number.isFinite(t) && t + 10 * 60000 <= Date.now() && r) {
      S.gassiGesamt += 1;
      // Als geschätzt MARKIEREN: die App weiß nur, dass der Startknopf alt ist.
      // Die Rückschau sagt es danach auch (Flotten-Fund: erfundene Minuten standen
      // ungekennzeichnet als Tatsache in „Letzte 7 Tage").
      gassiLogSchreiben(g.route, r.minuten, new Date(t + GASSI_MAX_MIN * 60000).toISOString(), true);
    }
    S.gassi = { route: g.route && gassiRoute(g.route) ? g.route : null, seit: null };
    sichern(); return null;
  }
  const minuten = Math.floor((Date.now() - t) / 60000);
  const r = gassiRoute(g.route);
  // Zwei verschiedene Groessen, die lange dieselbe waren:
  //  anteil = wie weit die LINIE schon gelaufen ist (das zeichnet die Karte),
  //  weg    = wie weit die ganze TOUR gediehen ist (das zeigt der Balken).
  // Bei einer Strecke ist r.minuten EINE Richtung. Der Balken stand deshalb auf
  // 100 %, sobald jemand am Wendepunkt ankam - mit dem kompletten Rueckweg noch
  // vor sich. Mira las einen vollen Balken und eine durchgezogene Linie als
  // „fertig", war aber 3,8 km von zu Hause weg (Zielnutzer-Fund 05.09.).
  const einfach = r.art === "strecke";
  return { route: r, minuten,
    anteil: Math.min(1, minuten / r.minuten),
    weg: Math.min(1, minuten / (r.minuten * (einfach ? 2 : 1))) };
}
// Laufende Runde übersteht den Neustart (Vorgang 2026-12-07-1047, Felix' Roadmap-Punkt „Laufende Gassirunde übersteht das
// Schließen der App“). Runde und Startzeit liegen als Zeitpunkt in roodle-app (S.gassi), die Minuten rechnet gassiAktiv nach
// jedem Öffnen aus der Uhr neu. Wäre die Runde schon vor dem heutigen Tag von selbst ausgelaufen (Start plus zwei Stunden vor
// Mitternacht), zählt die App sie nicht still als geschätzte Runde, sondern bietet sie ruhig zum Beenden oder Verwerfen an.
// Kein Standort, kein Server, keine Mitteilung; eine Runde, die über Mitternacht läuft, läuft weiter.
function gassiVomVortag(t) {
  return Number.isFinite(t) && t <= Date.now() && t + GASSI_MAX_MIN * 60000 < new Date().setHours(0, 0, 0, 0);
}
// Vergessene Runde ehrlich beenden (Vorgang 2026-12-07-1323, Felix' Roadmap-Punkt „Vergessene Gassirunde ehrlich beenden“):
// Läuft eine Runde beim Öffnen oder Neuzeichnen schon länger als vier Stunden (Uhr des Geräts), zählt sie nicht still als
// geschätzte Runde, sondern steht mit Beenden und Verwerfen da wie eine Runde vom Vortag. Zwischen zwei und vier Stunden läuft
// sie wie bisher still als geschätzte Runde aus (GASSI_MAX_MIN). Eine Startzeit in der Zukunft (Uhr verstellt) fragt nicht.
const GASSI_FRAGE_MIN = 240;
function gassiZuLang(t) {
  return Number.isFinite(t) && t <= Date.now() && Date.now() - t > GASSI_FRAGE_MIN * 60000;
}
function gassiVergessen(t) {
  return gassiVomVortag(t) || gassiZuLang(t);
}
function gassiLiegengeblieben() {
  const g = S.gassi;
  if (!g || !g.seit || !gassiRoute(g.route)) return null;
  const t = Date.parse(g.seit);
  return gassiVergessen(t) ? { route: gassiRoute(g.route), t, vortag: gassiVomVortag(t) } : null;
}

// Der schon gelaufene Teil der Route als eigener Pfad - damit die Karte zeigt,
// wie weit ihr seid, statt nur einen Punkt herumzuschieben.
function gassiTeilPfad(route, anteil) {
  const pts = route.punkte.map(([la, lo]) => lonLatXY(la, lo));
  if (anteil <= 0) return null;
  const seg = []; let gesamt = 0;
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0]-pts[i-1][0], pts[i][1]-pts[i-1][1]); seg.push(l); gesamt += l; }
  if (gesamt === 0) return null;
  let ziel = Math.min(1, anteil) * gesamt;
  const raus = [pts[0]];
  for (let i = 0; i < seg.length; i++) {
    if (ziel <= seg[i]) { const f = seg[i] === 0 ? 0 : ziel / seg[i];
      raus.push([pts[i][0] + (pts[i+1][0]-pts[i][0]) * f, pts[i][1] + (pts[i+1][1]-pts[i][1]) * f]); break; }
    ziel -= seg[i]; raus.push(pts[i + 1]);
  }
  return "M" + raus.map((p) => p.map((n) => Math.round(n * 10) / 10).join(" ")).join("L");
}

// Runde des Tages: deterministisch aus Datum + Viertel - heute dieselbe Empfehlung,
// morgen eine andere. Die Begründung sagt ehrlich, WARUM sie oben steht.
// Für welche Tageszeit gerade geplant wird. null = jetzt.
let gassiPlanZeit = null;
// Wie viel Zeit man HAT. Keine Runde ist kürzer als 35 Minuten - wer vor dem
// Büro 20 hat, bekam bisher nichts. Eine Planungshilfe, kein Ziel und keine Vorgabe (HUMANE-TECH).
// Seit Vorgang 2026-12-13-0203 bleibt die Wahl auf dem Gerät (S.zeitBudget, siehe „Gewähltes Zeitbudget“ unten).
let gassiBudgetMin = null;
const GASSI_BUDGETS = [20, 30, 45];
// Zeitbudget ohne Sackgasse (Vorgang 2026-11-21-1742): Passen weniger als so viele Runden in die gewählte Zeit,
// füllt die Auswahl mit den nächstkürzeren auf. Jede Runde behält ihre Dauer aus den Daten; nichts wird kürzer gerechnet.
const GASSI_ZEIT_PLAETZE = 3;
// Die Auswahl für ein Zeitbudget: erst alle passenden Runden, dann (falls zu wenige) die nächstkürzeren, beides
// aufsteigend nach Dauer. `satz` erklärt einmal über dem Stapel, warum längere dabei sind; ohne Auffüllen ist er leer.
// Gemerkte Runden (Vorgang 2026-12-13-0005): Mit Budget wird zuerst nach Dauer gefiltert, erst danach rücken die gemerkten unter
// den passenden nach vorn, untereinander nach Dauer. Aufgefüllt wird nur nach Dauer aus den Daten: Der Aufrufer gibt mit Budget die
// Runden ungemerkt herein, damit eine gemerkte zu lange Runde auch bei gleicher Dauer nicht in die Auswahl rückt.
function gassiZeitAuswahl(runden, budget) {
  if (!budget) return { liste: runden, passen: runden.length, satz: "" };
  const nachDauer = [...runden].sort((a, b) => a.minuten - b.minuten);
  const passend = gemerktZuerst(nachDauer.filter((r) => r.minuten <= budget));
  if (passend.length >= GASSI_ZEIT_PLAETZE) return { liste: passend, passen: passend.length, satz: "" };
  const laenger = nachDauer.filter((r) => r.minuten > budget).slice(0, GASSI_ZEIT_PLAETZE - passend.length);
  const liste = passend.concat(laenger);
  if (!laenger.length) return { liste, passen: passend.length, satz: "" };
  const satz = !passend.length
    ? `Keine Runde ist so kurz. Das sind die kürzesten, ab ${laenger[0].minuten} Minuten.`
    : passend.length === 1
      ? `Nur eine Runde passt in ${budget} Minuten. Dazu ${laenger.length === 1 ? "die nächstkürzere" : "die nächstkürzeren"}.`
      : `Nur ${passend.length} Runden passen in ${budget} Minuten. Dazu ${laenger.length === 1 ? "die nächstkürzere" : "die nächstkürzeren"}.`;
  return { liste, passen: passend.length, satz };
}
// Filter ohne Treffer (Vorgang 2026-12-02-1327): Liefert ein Filter des Stapels keine Runde, steht statt einer leeren Fläche
// dieser Satz mit einem Knopf, der die Filter zurücksetzt; ohne Zahl, ohne Aufforderung. Heute ist der einzige Filter die Zeit,
// und die füllt mit den kürzesten Runden auf; der Satz ist das Netz für den Fall, dass ein Filter doch einmal leer bleibt.
const FILTER_LEER_SATZ = "Keine Runde passt zu diesen Filtern.";
// Runden nach Merkmal eingrenzen (Vorgang 2026-12-13-1520, Roadmap „Vom Autoflow ergänzt“): genau ein Merkmal oder keines, seit
// Vorgang 2026-12-13-1616 über den Neustart gemerkt (S.merkmal, siehe „Gewähltes Merkmal“ unten). Zur Wahl steht nur, was eine Runde der Stadt trägt, nach
// Häufigkeit in der Stadt, bei Gleichstand in der Reihenfolge von GASSI_MERKMALE. Eingegrenzt wird erst nach Merkmal, dann nach
// Zeit; das Auffüllen des Zeitbudgets greift damit nur unter Runden mit dem Merkmal. Die Daten der Runden bleiben unberührt.
let gassiMerkmal = null;
function gassiMerkmaleDerStadt(runden) {
  const zahl = new Map();
  for (const r of runden) for (const m of new Set(r.merkmale || [])) zahl.set(m, (zahl.get(m) || 0) + 1);
  return GASSI_MERKMALE.map(([k], i) => ({ k, i, n: zahl.get(k) || 0 })).filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n || a.i - b.i).map((x) => x.k);
}
function gassiNachMerkmal(runden, merkmal) {
  return merkmal ? runden.filter((r) => (r.merkmale || []).includes(merkmal)) : runden;
}
// „Später" aufgeklappt, ohne dass schon eine Tageszeit gewählt ist. Wie das Budget nicht gespeichert.
let gassiSpaeterOffen = false;
// Ab so vielen Pixeln seitwärts (und deutlich mehr seitwärts als senkrecht) ist ein Wisch ein Blättern.
const STAPEL_WISCH_PX = 50;
const GASSI_ZEITEN = [["frueh", "früh"], ["vormittag", "vormittags"], ["mittag", "mittags"],
  ["nachmittag", "nachmittags"], ["abend", "abends"]];
const zeitJetzt = () => { const h = new Date().getHours();
  return h < 8 ? "frueh" : h < 12 ? "vormittag" : h < 15 ? "mittag" : h < 18 ? "nachmittag" : "abend"; };

// Viertel ohne eigene Runde (Vorgang 2026-11-22-0256, Roadmap „München zuerst“): Wer ein Viertel der Auswahl wählt, in dem keine
// Runde liegt, bekommt die nächstgelegenen Runden mit dem Satz, dass sie im Nachbarviertel liegen, und nie „in eurem Viertel“.
// „Nächstgelegen“ rechnet mit der Luftlinien-Tabelle zwischen Viertelmitten (viertelXY im Register), dieselbe, aus der überall das
// „ca. X km“ kommt; bei gleichem Abstand gilt die Reihenfolge der Daten. Die Regel kennt keine Viertelnamen. Nur in München: dort
// sind die Viertel von Hand kuratiert und die Tabelle passt zu ihnen; in den erzeugten Städten trägt jede Runde nur das nächste
// Viertel, und dort bleibt alles wie vorher.
const NACHBARVIERTEL_STADT = "muenchen";
const NACHBARVIERTEL_PLAETZE = 3;
function viertelOhneRunde() {
  const v = S.profil ? S.profil.viertel : null;
  if (!v || (S.stadt || STADT_STANDARD) !== NACHBARVIERTEL_STADT || !gassiGibtEs()) return null;
  if (!(stadtJetzt().viertel || []).includes(v)) return null;
  const runden = gassiRouten();
  if (runden.some((r) => r.viertel === v && r.viertelNah !== false)) return null;
  const naechste = runden.map((r, i) => ({ r, i, km: distanzKm(v, r.viertel) }))
    .filter((x) => x.r.viertel && x.r.viertel !== v && x.km != null)
    .sort((a, b) => a.km - b.km || a.i - b.i)
    .slice(0, NACHBARVIERTEL_PLAETZE);
  return naechste.length ? { viertel: v, naechste } : null;
}
// Der Satz über den nächsten Runden. Ein Viertel allein wird genannt, mehrere heißen „Nachbarviertel“.
function nachbarViertelSatz(ohne) {
  const viertel = [...new Set(ohne.naechste.map((x) => x.r.viertel))];
  const kopf = `In ${ohne.viertel} gibt es noch keine eigene Runde.`;
  if (viertel.length > 1) return `${kopf} Die nächsten liegen in Nachbarvierteln:`;
  return ohne.naechste.length === 1 ? `${kopf} Die nächste liegt im Nachbarviertel ${viertel[0]}:`
    : `${kopf} Die nächsten liegen im Nachbarviertel ${viertel[0]}:`;
}
// Der Viertel-Teil der Begründung einer Runde: „in eurem Viertel“ nur, wenn die Runde wirklich im gewählten Viertel liegt.
// r.viertel ist bei fernen Runden nur das nächstgelegene; der Satz stand sonst über einer Runde 8 km weiter (derselbe Fehler
// wie beim „nahe X“ in der Anzeige, 30.08.). `ohne` ist das Ergebnis von viertelOhneRunde() (oder null).
function viertelGrund(r, meins, ohne) {
  if (r.viertel === meins && r.viertelNah !== false) return { punkte: 30, grund: "in eurem Viertel" };
  // Kein eigenes Viertel mit Runde: die nächsten Runden zählen wie die eigenen und sagen, wo sie liegen.
  if (ohne && ohne.naechste.some((x) => x.r.key === r.key)) return { punkte: 30, grund: `im Nachbarviertel ${r.viertel}` };
  // Liegt sie nur in der NÄHE des eigenen Viertels, zählt sie weniger und sagt es auch so.
  if (r.viertel === meins && typeof r.viertelKm === "number" && r.viertelKm <= 1.5) return { punkte: 20, grund: "gleich bei eurem Viertel" };
  // „Gleiche Ecke der Stadt" nur, wenn es auch stimmt: die Zonen sind grob
  // (Nord/Süd/Ost/West), und zwei Viertel derselben Zone lagen 6,5 km
  // auseinander - während zwei näher gelegene keinen Grund bekamen
  // (Zielnutzer-Fund, 25.08.). Deshalb zusätzlich die Luftlinie.
  // Und die Entfernung der RUNDE zu ihrem Viertel zählt mit. Ohne sie stand
  // „gleiche Ecke der Stadt" über der Westhovener Aue - 4,3 km entfernt, auf der
  // anderen Rheinseite, begründet mit „Bayenthal", dessen Namen die App im selben
  // Satz unterdrückt, weil 3,1 km gemessen sind (Zielnutzer-Fund Mira, 30.08.).
  // Der Begründung darf nicht dienen, was der Anzeige nicht reicht.
  if (stadtJetzt().zone[r.viertel] === stadtJetzt().zone[meins]
      && (distanzKm(r.viertel, meins) ?? 99) + (typeof r.viertelKm === "number" ? r.viertelKm : 0) <= 3) {
    return { punkte: 12, grund: "gleiche Ecke der Stadt" };
  }
  return null;
}

// Die Empfehlung richtete sich starr nach der Uhr. Wer abends um halb zehn die App
// aufmacht - der einzige Moment, in dem ein berufstätiger Mensch den Morgen plant -
// bekam eine Abendrunde vorgeschlagen und hatte keinen Weg zu einer für morgen früh.
function gassiTagesRunde(fuerZeit) {
  // Ohne geprüfte Runden gibt es nichts zu empfehlen - und erst recht nichts zu
  // erfinden. Die Aufrufer zeigen dann den ehrlichen Leerzustand.
  if (!gassiGibtEs()) return null;
  const tageszeit = fuerZeit || zeitJetzt();
  const meins = S.profil ? S.profil.viertel : null;
  const ohne = viertelOhneRunde();
  const bewertet = gassiRouten().map((r) => {
    // Rotation MUSS über den Bonus-Schritten liegen (30/22/10), sonst gewinnt immer
    // dieselbe Runde - bei einem Drittel der Profile rotierte gar nichts (Flotten-Fund).
    let punkte = hash32(`tag|${r.key}|${heuteISO()}|${tageszeit}`) % 70;
    const gruende = [];
    // Viertel-Teil: „in eurem Viertel“, „im Nachbarviertel X“, „gleich bei eurem Viertel“ oder „gleiche Ecke der Stadt“ (viertelGrund).
    const vg = viertelGrund(r, meins, ohne);
    if (vg) { punkte += vg.punkte; gruende.push(vg.grund); }
    // „jetzt" nur, wenn es auch jetzt ist. Im Plan-Modus stand über der Runde
    // „VORSCHLAG FÜR MITTAGS" und darunter „jetzt schön schattig" - um neun Uhr
    // morgens (Rückkehr-Fund Tobias, 30.08.). Der Baustein war für den Fall
    // geschrieben, dass gerade Mittag IST, und wurde ungeprüft durchgereicht.
    if (r.beste === tageszeit) { punkte += 22; gruende.push({ frueh: "früh am besten", vormittag: "vormittags am schönsten",
      mittag: fuerZeit ? "mittags schön schattig" : "jetzt schön schattig",
      nachmittag: "nachmittags am besten", abend: "abends am schönsten" }[tageszeit]); }
    if (S.profil && S.profil.energie === "hoch" && r.km >= 3) { punkte += 10; gruende.push("lang genug für ein Energiebündel"); }
    if (S.profil && S.profil.energie === "niedrig" && r.km <= 2) { punkte += 10; gruende.push("kurz und gemütlich"); }
    // Zeit-Budget: was nicht in die Zeit passt, wird nicht empfohlen. Die
    // kürzeste Runde, die noch passt, bekommt den Vorzug - nicht die längste.
    if (gassiBudgetMin) {
      if (r.minuten <= gassiBudgetMin) { punkte += 40; gruende.push(`passt in ${gassiBudgetMin} Minuten`); }
      else { punkte -= 100; }
    }
    return { r, punkte, gruende };
  }).sort((a, b) => b.punkte - a.punkte)[0];
  // Ohne echten Grund lieber ein Merkmal der Runde nennen als sich selbst
  // begründen („eine schöne Runde für heute" sagte gar nichts).
  // Die Labels sind deutsche Substantive und werden NICHT kleingeschrieben. Es
  // stand „heute empfohlen: wasser" - und drei Zeilen tiefer derselbe Begriff als
  // Chip richtig („Wasser"). Der Fehler stand also direkt neben seiner eigenen
  // Korrektur (Zielnutzer-Fund Yasemin, 30.08.). Und aus zwei zusammengeklebten
  // Bausteinen wird ein Satz: „Wasser am Weg - und heute mal etwas anderes."
  // „Heute mal etwas anderes" verspricht Abwechslung. Wo es genau EINE Runde gibt,
  // ist das keine Empfehlung, sondern eine Behauptung über eine Auswahl, die es
  // nicht gibt (Zielnutzer-Fund Tobias in Heidelberg, 30.08.).
  // Fertig-Bild 14.11.2026 (Angriff „Nutzer am dritten Tag“): Der Ersatz war kein Grund. „Einkehr am Weg, und heute mal etwas anderes“
  // wiederholte den Chip darunter und begründete mit der Drehung des Tages, die nur ein Würfel ist; außerhalb Münchens trägt keine Runde
  // `beste`, dort stand fast immer so ein Ersatz. Ohne echten Grund steht jetzt keine Warum-Zeile da.
  const ersatz = "";
  // Passt KEINE Runde ins Budget, wird die kürzeste empfohlen und so begründet - vorher blieb die Empfehlung
  // einfach die 35-Minuten-Runde mit fröhlichem Grund, und die 20/30-Knöpfe
  // wirkten tot (Rückkehr-Fund HOCH). Seit 21.11.2026 sagt der Satz über dem Stapel, dass keine so kurz ist;
  // die Warum-Zeile nennt nur noch die echte Dauer, kein „keine passt“.
  if (gassiBudgetMin && bewertet.r.minuten > gassiBudgetMin) {
    const kuerzeste = [...gassiRouten()].sort((a, b) => a.minuten - b.minuten)[0];
    return { route: kuerzeste, passtNicht: true,
      grund: `die kürzeste Runde hier, ${kuerzeste.minuten} Minuten` };
  }
  return { route: bewertet.r, grund: bewertet.gruende.slice(0, 2).join(" · ") || ersatz };
}

// Zurückgelegte Strecke ist GESCHÄTZT (die App misst nichts - kein GPS, kein
// Tracking). Das steht überall dran, wo eine Zahl auftaucht.
// Bei mehr als einer vollen Runde nicht weiterrechnen - wir wissen nicht, ob eine
// zweite Runde gegangen wurde; die Streckenlänge ist die ehrliche Obergrenze.
// Bei einer STRECKE ist route.minuten EINE Richtung und route.km die einfache
// Laenge. Gedeckelt auf das Einfache stand nach 119 Minuten „ca. 4,1 km" neben
// einem Balken auf 85 % - die Zahl behauptete den halben Weg, der Balken den
// ganzen (drei Zielnutzer, unabhaengig, 06.09.). Wer hin und zurueck laeuft, ist
// die doppelte Strecke gelaufen; der Deckel ist deshalb 2 statt 1.
const gassiKm = (route, minuten) => Math.round(route.km
  * Math.min(route.art === "strecke" ? 2 : 1, minuten / route.minuten) * 10) / 10;

function gassiLogSchreiben(routeKey, minuten, endeISO, geschaetzt) {
  S.gassiLog.push({ route: routeKey, minuten, ende: endeISO || new Date().toISOString(),
    ...(geschaetzt ? { geschaetzt: true } : {}) });
  if (S.gassiLog.length > 30) S.gassiLog = S.gassiLog.slice(-30);
}
// Rückschau der letzten 7 Tage - Zahlen ohne Ziel, ohne Vergleich, ohne Kette.
function gassiWoche() {
  const grenze = Date.now() - 7 * 24 * 3600 * 1000;
  // Nur Einträge zählen, deren Runde es in DIESER Stadt gibt - hier sind die
  // Runden geladen, beim Start waren sie es nicht.
  const drin = S.gassiLog.filter((e) => Date.parse(e.ende) >= grenze && gassiRoute(e.route));
  const min = drin.reduce((s, e) => s + e.minuten, 0);
  const km = drin.reduce((s, e) => { const r = gassiRoute(e.route); return s + (r ? gassiKm(r, e.minuten) : 0); }, 0);
  // Wie VIELE geschaetzt wurden, nicht nur ob. „Eine Runde lief aus" stand da,
  // egal ob eine, zwei oder alle fuenf ausgelaufen waren (Zielnutzer-Fund 06.09.).
  return { runden: drin.length, minuten: min, km: Math.round(km * 10) / 10,
    geschaetzt: drin.filter((e) => e.geschaetzt).length };
}

// ---------- Zustand ----------
// heutigen Tag IMMER in Ortszeit rechnen (UTC kippt nachts auf den Vortag - die
// Falle steht zweimal im Mutter-Projekt dokumentiert und wurde zweimal gebaut).
const heuteISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; };

const LEER = { profil: null, gesehen: [], matches: {}, wischTag: heuteISO(), wischZahl: 0,
  spontanBis: null, rsvp: [], tab: START_TAB, bannerWeg: false,
  gassi: { route: null, seit: null }, gassiGesamt: 0, gassiLog: [], chatEntwurf: {},
  dogwalker: null, dwGesuch: null, dwChats: {} };
let S;
// Beschädigter Gerätespeicher sperrt keine Runden (Vorgang 2026-12-07-1357, Felix' Roadmap-Punkt „Unlesbarer Gerätespeicher sperrt
// die Runden nicht“). Alles liegt in einem Schlüssel; die drei Einträge Profil, Stadt und laufende Runde sind Felder darin. Lässt sich
// der Schlüssel nicht lesen (abgeschnitten, kein JSON, kein Objekt) oder hat einer der drei Einträge eine falsche Form, startet die App
// mit dem Grundzustand dieses Eintrags (Profil ohne Hund, Grundstadt, keine laufende Runde) und zeigt die Runden. Der unlesbare Stand
// bleibt im Gerät liegen: sichern() schreibt an seiner Stelle den rohen Wert zurück, solange die Person den Eintrag nicht selbst ändert
// (speicherSchutz). Über den Runden steht ein ruhiger Satz, was nicht gelesen werden konnte (speicherHinweisHtml).
const SPEICHER_EINTRAEGE = ["profil", "stadt", "gassi"];
const SPEICHER_NAMEN = { profil: "dein Profil", stadt: "deine Stadt", gassi: "deine laufende Runde" };
let speicherGanzRoh = null;          // der ganze rohe Text, wenn der Schlüssel unlesbar war
const speicherRohFeld = {};          // Eintrag -> roher Wert als JSON-Text, wenn nur dieser Eintrag eine falsche Form hatte
const speicherErsatz = {};           // Eintrag -> JSON-Text des Grundzustands, den die App an seine Stelle gesetzt hat
let speicherHinweisWeg = false;      // die Person hat den Satz für diesen Start geschlossen
{
  let roh = null, gelesen;
  try { roh = localStorage.getItem("roodle-app"); } catch { roh = null; }
  try { gelesen = JSON.parse(roh || "{}"); } catch { gelesen = undefined; }
  if (gelesen && typeof gelesen === "object" && !Array.isArray(gelesen)) {
    S = Object.assign({}, LEER, gelesen);
    // Die rohen Werte der drei Einträge festhalten, bevor das Säubern unten sie anfasst (das Profil wird an Ort und Stelle geändert).
    for (const k of SPEICHER_EINTRAEGE) if (k in gelesen) speicherRohFeld[k] = JSON.stringify(gelesen[k]);
  } else {
    S = { ...LEER, gassi: { route: null, seit: null } };
    if (roh) speicherGanzRoh = roh;
    // Auch hier die Runden statt des Willkommens: Zustand ohne Hundeprofil wie nach dem Kurzstart.
    if (roh && KURZSTART) S.profil = kurzProfilLeer();
  }
}
// Ein Eintrag hatte eine falsche Form: Die Stelle, die ihn säubert, meldet ihn hier. Nur ein gemeldeter Eintrag bleibt roh im Gerät.
const speicherDefekt = new Set();
const speicherMelden = (k) => { if (k in speicherRohFeld) speicherDefekt.add(k); };
// Die Person hat den Eintrag selbst gesetzt (Stadt gewählt, Profil angelegt, Sprache gewählt): ab dann gilt ihr neuer Wert, der rohe fällt weg.
// Bei einem ganz unlesbaren Schlüssel ersetzt das erste solche Speichern den ganzen Text.
function speicherFreigeben(k) {
  speicherDefekt.delete(k);
  if (speicherGanzRoh !== null) speicherGanzRoh = null;
}
// Schema-Schutz (Härtung vor Release): localStorage überlebt jedes App-Update. Ein
// State mit falschen Typen (Restore, künftige Migration) darf die App nie töten -
// feldweise normalisieren, kaputtes Profil heißt sauber zurück ins Onboarding.
if (!Array.isArray(S.gesehen)) S.gesehen = [];
// Beendete Kontakte. Es gab in der ganzen App keinen Weg, jemanden loszuwerden -
// der einzige Ausweg war „Alles zurücksetzen", also das eigene Profil wegwerfen.
// Für eine App, die reale Treffen mit Fremden anbahnt, ist das der wichtigste
// fehlende Hebel gewesen.
// Stände von vor dem Städte-Umbau kennen keine Stadt - sie wurden in München
// angelegt, also bekommen sie München. Ein unbekannter Schlüssel (Stadt später
// entfernt) fällt auf den Standard zurück, statt die App leerlaufen zu lassen.
if (typeof S.stadt !== "string" || !STAEDTE[S.stadt]) { if (S.stadt !== undefined) speicherMelden("stadt"); S.stadt = STADT_STANDARD; }
// Sprachwahl (22.10.2026): "en" oder "de". Fehlt sie, hat der Mensch nie gewählt, und sprache.js bleibt bei Deutsch (oder nimmt die
// Wahl der Landingpage unter derselben Adresse). Der Schalter im Kopf ruft speichern() und lädt neu; alles Übersetzen steht in sprache.js.
if (S.sprache !== "en" && S.sprache !== "de") delete S.sprache;
if (window.ROODLE_SPRACHE) window.ROODLE_SPRACHE.speichern = (l) => { S.sprache = l; speicherFreigeben("sprache"); sichern(); };

// ---------- Was zu EINER Stadt gehört ----------
// Die Beispiel-Profile jeder Stadt tragen die IDs 1 bis 30. Ein Match auf id 22
// war in Berlin „Ronja & Britta" und wurde nach einem Stadtwechsel zu „Yuki &
// Lena" in Hamburg - mit demselben Chatverlauf, in dem man eine Fremde beim
// falschen Namen anspricht (Zielnutzer-Fund, 25.08., von drei Personas gefunden).
// Dasselbe galt für gesehene Karten, Zusagen, beendete Kontakte und die
// Gassi-Rückschau.
//
// Deshalb liegt alles Stadtgebundene in S.proStadt[stadt]. Beim Wechsel wird der
// alte Stand beiseitegelegt statt gelöscht - wer zurückwechselt, findet ihn wieder.
const STADT_GEBUNDEN = ["matches", "gesehen", "beendet", "rsvp", "gassi", "gassiGesamt",
  "gassiLog", "gassiPlan", "chatEntwurf", "spontanBis", "eigeneSpontan", "eigeneTreffs"];
// Gemerkte Runden gehören ebenfalls zur Stadt; eigene Zeile, damit die Liste oben wortgleich bleibt (Prüfung „Eigene Einträge“).
// „gemerkt“ fehlt in LEER_JE_STADT mit Absicht: Eine Stadt ohne gemerkte Runde trägt den Eintrag gar nicht (siehe „Gemerkte Runden“ unten).
STADT_GEBUNDEN.push("gemerkt");
const LEER_JE_STADT = () => ({ matches: {}, gesehen: [], beendet: [], rsvp: [],
  gassi: { route: null, seit: null }, gassiGesamt: 0, gassiLog: [], gassiPlan: null,
  chatEntwurf: {}, spontanBis: null, eigeneSpontan: [], eigeneTreffs: [] });
if (!S.proStadt || typeof S.proStadt !== "object" || Array.isArray(S.proStadt)) S.proStadt = {};
/** Den aktuellen Stand beiseitelegen und den der Zielstadt hervorholen. */
function stadtWechseln(neu) {
  if (neu === S.stadt) return false;
  const alt = {};
  for (const k of STADT_GEBUNDEN) alt[k] = S[k];
  S.proStadt[S.stadt] = alt;
  const kommt = S.proStadt[neu] || LEER_JE_STADT();
  for (const k of STADT_GEBUNDEN) S[k] = kommt[k] !== undefined ? kommt[k] : LEER_JE_STADT()[k];
  delete S.proStadt[neu];
  S.stadt = neu;
  speicherFreigeben("stadt");
  return true;
}
if (!Array.isArray(S.beendet)) S.beendet = [];
// Gemerkte Runden (Vorgang 2026-12-12-1905, Felix' Roadmap-Punkt „Runde merken“): In der Rundenkarte lässt sich eine Runde auf dem
// Gerät merken und wieder lösen; gemerkte Runden der gewählten Stadt stehen vorn in der Liste, untereinander in der Reihenfolge der
// Daten. Gespeichert sind nur Kennungen in S.gemerkt (im Schlüssel roodle-app, je Stadt über STADT_GEBUNDEN, weil Kennungen wie
// „stadtpark“ in mehreren Städten vorkommen). Kein Konto, kein Netz, kein Zähler. Den Eintrag gibt es erst, wenn eine Runde gemerkt ist;
// ein fehlender oder kaputter Eintrag heißt „nichts gemerkt“, ein älterer Gerätestand bleibt unverändert lesbar. Eine Kennung, die es in
// den Runden der Stadt nicht mehr gibt, nennt seit Vorgang 2026-12-13-0103 ein ruhiger Satz über den Runden (gemerktFehltEinsetzen).
// „Alles zurücksetzen“ nimmt roodle-app und damit die Merkung mit.
const GEMERKT_MAX = 50;
const gemerktSaeubern = (v) => Array.isArray(v)
  ? [...new Set(v.filter((k) => typeof k === "string" && k && k.length <= 80))].slice(0, GEMERKT_MAX) : [];
if ("gemerkt" in S) { S.gemerkt = gemerktSaeubern(S.gemerkt); if (!S.gemerkt.length) delete S.gemerkt; }
const gemerktKeys = () => gemerktSaeubern(S.gemerkt);
const istGemerkt = (key) => gemerktKeys().includes(key);
// Merkt die Runde oder löst die Merkung; gibt zurück, ob sie danach gemerkt ist. Speichern macht die Stelle, die es aufruft.
function rundeMerkenUmschalten(key) {
  const alt = gemerktKeys();
  const war = alt.includes(key);
  const neu = war ? alt.filter((k) => k !== key) : [...alt, key].slice(-GEMERKT_MAX);
  if (neu.length) S.gemerkt = neu; else delete S.gemerkt;
  return !war;
}
// Gewähltes Zeitbudget (Vorgang 2026-12-13-0203, Felix' Roadmap-Punkt unter „Vom Autoflow ergänzt“): Die Wahl bei den Runden liegt
// in S.zeitBudget im Schlüssel roodle-app und gilt für alle Städte. „egal“ nimmt den Eintrag weg, statt „egal“ zu speichern; einen
// Eintrag gibt es also nur mit einem Budget aus GASSI_BUDGETS. Ein anderer Wert (kaputt oder aus einer späteren Version) fällt beim
// Start still weg, die Ansicht zeigt dann „egal“. „Alles zurücksetzen“ nimmt roodle-app und damit die Wahl mit. Kein Konto, kein Netz.
const zeitBudgetSaeubern = (v) => GASSI_BUDGETS.includes(v) ? v : null;
if ("zeitBudget" in S) { const b = zeitBudgetSaeubern(S.zeitBudget); if (b) S.zeitBudget = b; else delete S.zeitBudget; }
gassiBudgetMin = zeitBudgetSaeubern(S.zeitBudget);
// Setzt die Wahl und hält den Eintrag gleich; speichern macht die Stelle, die es aufruft.
function zeitBudgetSetzen(b) {
  gassiBudgetMin = zeitBudgetSaeubern(b);
  if (gassiBudgetMin) S.zeitBudget = gassiBudgetMin; else delete S.zeitBudget;
}
// Gewähltes Merkmal (Vorgang 2026-12-13-1616, Felix' Roadmap-Punkt „Gewähltes Merkmal bleibt“): wie das Zeitbudget in S.merkmal im
// Schlüssel roodle-app, für alle Städte, gespeichert als Kennung aus GASSI_MERKMALE (sprachunabhängig). Ein Tipp, der die Wahl löst,
// und „Filter zurücksetzen“ nehmen den Eintrag weg; einen Eintrag gibt es also nur mit einem bekannten Merkmal. Ein anderer Wert fällt
// beim Start still weg. Kennt die gewählte Stadt das Merkmal nicht (geprüft erst mit geladenen Runden), fällt die Wahl samt Eintrag
// weg, damit nie eine leere Liste ohne sichtbare Wahl entsteht. „Alles zurücksetzen“ nimmt roodle-app mit. Kein Konto, kein Netz.
const merkmalSaeubern = (v) => typeof v === "string" && GASSI_MERKMALE.some(([k]) => k === v) ? v : null;
if ("merkmal" in S) { const m = merkmalSaeubern(S.merkmal); if (m) S.merkmal = m; else delete S.merkmal; }
gassiMerkmal = merkmalSaeubern(S.merkmal);
// Setzt die Wahl und hält den Eintrag gleich; speichern macht die Stelle, die es aufruft.
function merkmalSetzen(m) {
  gassiMerkmal = merkmalSaeubern(m);
  if (gassiMerkmal) S.merkmal = gassiMerkmal; else delete S.merkmal;
}
// Gemerkte zuerst, sonst unverändert; ohne Merkung dieselbe Liste wie vorher.
function gemerktZuerst(runden) {
  const g = new Set(gemerktKeys());
  if (!g.size) return runden;
  return [...runden.filter((r) => g.has(r.key)), ...runden.filter((r) => !g.has(r.key))];
}
// Weitere Hunde auf dem Gerät (S.weitereHunde, S.aktiverHund; nur mit HUNDE_IM_KONTO abgeglichen). Es entsteht nie ein Schlüssel, der
// nicht schon da ist; Kaputtes fliegt raus, und ein aktiver Hund, den es nicht gibt, heißt wieder der erste Hund.
if ("weitereHunde" in S) {
  S.weitereHunde = Array.isArray(S.weitereHunde)
    ? S.weitereHunde.filter((h) => h && typeof h === "object" && !Array.isArray(h) && typeof h.hund === "string" && h.hund.trim()).slice(0, 10) : [];
}
if ("aktiverHund" in S && !(typeof S.aktiverHund === "string" && (S.weitereHunde || []).some((h) => h.id === S.aktiverHund))) delete S.aktiverHund;
if ("weitereHunde" in S && !S.weitereHunde.length) delete S.weitereHunde;
// Zustimmung zu Mitteilungen: gilt nur als ausdrückliches true, alles andere (auch ein fremder Wert) heißt keine Zustimmung und den Schlüssel gibt es dann nicht.
if ("mitteilungen" in S && S.mitteilungen !== true) delete S.mitteilungen;
// Aufgezeichnete Strecken gibt es nicht mehr (entfernt 15.11.2026, E3): Ein alter Stand mit solchen Strecken verliert sie beim Laden.
delete S.aufnahmen;
// Vorgemerkte Runde („abends für morgen früh planen"). Sie wählt beim nächsten
// Öffnen die Runde vor - mehr nicht: kein Wecker, keine Erinnerung (HUMANE-TECH).
// Auch hier NICHT nach der Route filtern: Der Merker läuft beim START, und da sind
// nur die Münchner Runden da. Der vorgemerkte Plan war deshalb nach jedem Neustart
// weg - in jeder Stadt außer München, und die App hatte beim Vormerken gesagt „Die
// Runde wartet hier, bis ihr loszieht" (Rückkehr-Fund Mira, 30.08.). Ob es die
// Route wirklich gibt, entscheidet die Stelle, die sie benutzt.
if (S.gassiPlan && (typeof S.gassiPlan !== "object" || typeof S.gassiPlan.route !== "string"
  || !Number.isFinite(Date.parse(new Date(S.gassiPlan.seit || 0).toISOString()))
  || Date.now() - (S.gassiPlan.seit || 0) > 36 * 3600 * 1000)) S.gassiPlan = null;
S.beendet = S.beendet.filter((id) => Number.isFinite(Number(id))).map(Number).slice(0, 200);
if (!Array.isArray(S.rsvp)) S.rsvp = [];
if (!S.matches || typeof S.matches !== "object" || Array.isArray(S.matches)) S.matches = {};
// Auch die EINZELNEN Match-Einträge säubern (Flotten-Fund HOCH): matches:{"5":null}
// hieß weiße Chats-Seite + Exception - und weil der Tab persistiert, bootete die
// App dauerhaft in den Crash. Nicht-numerische Keys und kaputte Werte fliegen raus.
for (const key of Object.keys(S.matches)) {
  const eintrag = S.matches[key];
  if (!/^\d+$/.test(key) || !eintrag || typeof eintrag !== "object" || Array.isArray(eintrag)) { delete S.matches[key]; continue; }
  if (!Array.isArray(eintrag.nachrichten)) eintrag.nachrichten = [];
  eintrag.nachrichten = eintrag.nachrichten.filter((n) => n && typeof n === "object" && typeof n.text === "string");
  if (typeof eintrag.treff !== "string") eintrag.treff = null;
  // Ältere Stände kennen `seit` nicht - Reihenfolge dann wie bisher (nach ID).
  if (!Number.isFinite(eintrag.seit)) eintrag.seit = Number(key);
  // `gelesen`: so viele Nachrichten waren beim letzten Öffnen des Gesprächs zu sehen. Ältere Stände
  // kennen es nicht, dann gilt alles als gelesen - niemand bekommt beim Update zwölf Punkte.
  if (!Number.isFinite(eintrag.gelesen)) eintrag.gelesen = eintrag.nachrichten.length;
  eintrag.gelesen = Math.min(eintrag.nachrichten.length, Math.max(0, Math.floor(eintrag.gelesen)));
}
// `matchesGesehen`: Zeitpunkt, an dem der Reiter Matches zuletzt offen war. Das Badge zählt nur, was danach entstanden ist.
// Fehlt er (Stand von vor dem Update, Neuinstallation), gilt der Bestand als gesehen; ein Wert aus der Zukunft ebenso.
if (!Number.isFinite(S.matchesGesehen) || S.matchesGesehen > Date.now()) S.matchesGesehen = Date.now();
// Neueste zuerst - in beiden Listen dieselbe Reihenfolge.
const matchIdsSortiert = () => Object.keys(S.matches).map(Number)
  .sort((a, b) => (S.matches[b].seit || b) - (S.matches[a].seit || a));
// Ungelesen heißt: Antworten des Gegenübers nach dem Stand von `gelesen`. Eigene Nachrichten zählen nie.
const ungelesenZahl = (mt) => {
  if (!mt || !Array.isArray(mt.nachrichten)) return 0;
  const ab = Number.isFinite(mt.gelesen) ? Math.max(0, mt.gelesen) : mt.nachrichten.length;
  return mt.nachrichten.slice(ab).filter((n) => n.von === "ihm").length;
};
if (typeof S.wischZahl !== "number" || !Number.isFinite(S.wischZahl)) S.wischZahl = 0;
S.wischZahl = Math.max(0, Math.floor(S.wischZahl)); // "21.3 von 25" ist kein Zähler
// Laufende Runde: ein Objekt mit Runde (Text oder leer) und Startzeit (lesbarer Zeitpunkt oder leer). Alles andere, auch eine Runde mit
// einer Startzeit, die keine Zeit ist, gilt als beschädigt (Vorgang 2026-12-07-1357): keine laufende Runde, der rohe Wert bleibt im Gerät.
{
  const g = S.gassi;
  const form = g && typeof g === "object" && !Array.isArray(g)
    && (g.route === null || g.route === undefined || typeof g.route === "string")
    && (g.seit === null || g.seit === undefined || (typeof g.seit === "string" && Number.isFinite(Date.parse(g.seit))));
  if (!form) { speicherMelden("gassi"); S.gassi = { route: null, seit: null }; }
}
if (typeof S.gassiGesamt !== "number" || !Number.isFinite(S.gassiGesamt) || S.gassiGesamt < 0) S.gassiGesamt = 0;
S.gassiGesamt = Math.floor(S.gassiGesamt);
// Runden-Rückschau: die letzten 30 Einträge, feldweise gesäubert. Bewusst KEIN
// Streak-Zähler und kein Ziel - Rückschau statt Kette (HUMANE-TECH).
if (!Array.isArray(S.gassiLog)) S.gassiLog = [];
S.gassiLog = S.gassiLog.filter((e) => e && typeof e === "object" && !Array.isArray(e)
  // HIER NICHT nach der Route filtern. Der Normalisierer läuft beim START, und da
  // sind nur die Münchner Runden da - alle anderen 84 Städte laden ihre erst
  // danach nach. Ergebnis: Die Rückschau war nach jedem App-Start leer, in jeder
  // Stadt außer München, und der gelaufene Weg einfach weg (Rückkehr-Fund Mira,
  // 30.08.). Der Flotten-Fund von damals (unbekannte Routen zählten voll mit)
  // bleibt behoben - die Prüfung steht jetzt in gassiWoche(), also dort, wo die
  // Runden der Stadt wirklich geladen sind.
  && typeof e.route === "string"
  && Number.isFinite(Number(e.minuten)) && Number.isFinite(Date.parse(e.ende)))
  // `geschaetzt` MITNEHMEN: der Normalisierer baute den Eintrag neu und warf das
  // Kennzeichen weg - nach einem Neustart standen erfundene Minuten als Tatsache
  // in der Rückschau, obwohl der Code sie zwei Zeilen vorher als Schätzung markiert.
  .map((e) => ({ route: e.route, minuten: Math.min(GASSI_MAX_MIN, Math.max(0, Math.floor(Number(e.minuten)))),
    ende: e.ende, ...(e.geschaetzt ? { geschaetzt: true } : {}) }))
  .slice(-30);
// Ein Reiter, den es in dieser Version nicht gibt (etwa „entdecken" aus einem älteren Stand), fällt auf den ersten zurück.
if (!TABS_ALLE.includes(S.tab)) S.tab = START_TAB; // ob der Reiter in dieser Stadt dasteht, prüft wechsle()
// Der zuletzt gewählte Reiter der Community. Ein kaputter Wert fällt auf „runden" zurück.
const C_REITER = ["runden", "spontan", "treffs", ...(DOGWALKER ? ["dogwalker"] : []), "schulen", ...(RATGEBER_SICHTBAR ? ["ratgeber"] : [])];
if (!C_REITER.includes(S.cReiter)) S.cReiter = "runden";
// Chat-Entwürfe: nur Zeichenketten, und nur zu Matches, die es noch gibt.
if (!S.chatEntwurf || typeof S.chatEntwurf !== "object" || Array.isArray(S.chatEntwurf)) S.chatEntwurf = {};
for (const k2 of Object.keys(S.chatEntwurf)) {
  if (typeof S.chatEntwurf[k2] !== "string" || !S.matches[k2]) delete S.chatEntwurf[k2];
}
// Geburtsdatum statt Alter (Felix, 19.10.2026: „statt alter bitte geburtstag eingeben lassen“, „und auch beim menschen
// das gleiche“). Gespeichert wird das Datum (`geburt` beim Hund, `halterGeburt` beim Menschen, ISO „2023-10-19“), das
// Alter wird daraus beim Laden und Speichern neu gerechnet und steht weiter in `alter` und `halterAlter`. Alles andere
// (Passung, Karte, Backend) liest diese Zahlen wie bisher. Das Datum verlässt das Gerät nicht; sichtbar bleibt das Alter.
// Funktionen statt const, weil der Lesestand direkt darunter sie schon braucht.
const HUND_ALTER_MAX = 25, HALTER_ALTER_MIN = 18, HALTER_ALTER_MAX = 99;
function geburtLesen(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(typeof s === "string" ? s : "");
  if (!m) return null;
  const j = +m[1], mo = +m[2], t = +m[3];
  const d = new Date(Date.UTC(j, mo - 1, t));
  // Ein 31.02. rutscht in den März: nur ein Datum, das es wirklich gibt, zählt.
  if (d.getUTCFullYear() !== j || d.getUTCMonth() !== mo - 1 || d.getUTCDate() !== t) return null;
  return { j, mo, t };
}
// Volle Monate seit der Geburt; null bei Unsinn oder Zukunft. Ein 29.02. wird in Jahren ohne Schalttag am 1. März ein Jahr älter.
function geburtMonate(s, jetzt = new Date()) {
  const g = geburtLesen(s);
  if (!g) return null;
  let mon = (jetzt.getFullYear() - g.j) * 12 + (jetzt.getMonth() + 1 - g.mo);
  if (jetzt.getDate() < g.t) mon--;
  return mon >= 0 ? mon : null;
}
const geburtIso = (j, mo, t) => `${String(j).padStart(4, "0")}-${String(mo).padStart(2, "0")}-${String(t).padStart(2, "0")}`;
const geburtHeute = (jetzt = new Date()) => geburtIso(jetzt.getFullYear(), jetzt.getMonth() + 1, jetzt.getDate());
// Heute vor `jahre` Jahren: Untergrenze der Datumsauswahl. Die Prüfung beim Speichern rechnet selbst und ist die Grenze, die gilt.
const geburtVor = (jahre, jetzt = new Date()) => geburtIso(jetzt.getFullYear() - jahre, jetzt.getMonth() + 1, jetzt.getDate());
// Das Geburtsdatum eines Hundes gilt, wenn es ein echtes Datum ist, nicht in der Zukunft liegt und höchstens 25 Jahre zurück.
const hundGeburtGilt = (s, jetzt = new Date()) => { const mon = geburtMonate(s, jetzt); return mon !== null && mon <= HUND_ALTER_MAX * 12; };
// Das des Menschen: ab 18, bis 99 Jahre und elf Monate.
const halterGeburtGilt = (s, jetzt = new Date()) => { const mon = geburtMonate(s, jetzt); return mon !== null && mon >= HALTER_ALTER_MIN * 12 && mon < (HALTER_ALTER_MAX + 1) * 12; };
// Hundealter in Jahren aus dem Datum, auf zwei Stellen: 11 Monate sind 0,92, ein Welpe bleibt kleiner als 1.
const geburtAlterJahre = (s, jetzt = new Date()) => { const mon = geburtMonate(s, jetzt); return mon === null ? null : Math.round(mon / 12 * 100) / 100; };
// Alter des Menschen in vollen Jahren aus dem Datum; null, solange das Datum fehlt, nicht stimmt oder unter 18 / über 99 liegt.
const halterAlterAus = (s, jetzt = new Date()) => halterGeburtGilt(s, jetzt) ? Math.floor(geburtMonate(s, jetzt) / 12) : null;
// Was am Geburtsdatum des Menschen fehlt oder nicht stimmt, als Eintrag für fehlerZeigen: null heißt in Ordnung.
function halterGeburtProblem(s, jetzt = new Date()) {
  if (!s) return ["dein Geburtsdatum"];
  const mon = geburtMonate(s, jetzt);
  if (mon === null) return ["Das Geburtsdatum ist kein gültiges Datum oder liegt in der Zukunft. Magst du es nochmal prüfen?", "passt"];
  if (mon < HALTER_ALTER_MIN * 12) return [`${MARKE} ist ab 18. Trag bitte dein echtes Geburtsdatum ein.`, "passt"];
  if (mon >= (HALTER_ALTER_MAX + 1) * 12) return [`Beim Alter erwarten wir höchstens ${HALTER_ALTER_MAX} Jahre. Magst du das Geburtsdatum nochmal prüfen?`, "passt"];
  return null;
}
// Wie das Alter eines Hundes mit Geburtsdatum zu lesen ist: unter einem Jahr in Monaten, damit ein Welpe nicht „0 Jahre“ alt ist.
function geburtAlterText(s, jetzt = new Date()) {
  const mon = geburtMonate(s, jetzt);
  if (mon === null) return null;
  if (mon < 1) return "unter 1 Monat";
  if (mon < 12) return mon === 1 ? "1 Monat" : `${mon} Monate`;
  const j = Math.floor(mon / 12);
  return j === 1 ? "1 Jahr" : `${j} Jahre`;
}
const HUND_FOTOS_MAX = 5; // Obergrenze der Hundefotos im Profil (19.10.2026), seit 23.10.2026 auch der Halterfotos
const LIEBLING_MAX = 5;   // Obergrenze der Lieblingsrouten im Profil (23.10.2026)
if (S.profil !== null && S.profil !== undefined) {
  const p = S.profil;
  // Pflichtfelder müssen echte, nicht-leere STRINGS sein (Flotten-Fund: ein Objekt
  // als hund rutschte durch den Truthy-Check und stand als "[object Object]" im UI).
  const str = (v) => typeof v === "string" && v.trim();
  const pflicht = p && typeof p === "object" && !Array.isArray(p) && str(p.hund) && str(p.groesse) && str(p.energie) && str(p.viertel);
  // Kurzstart (Fertig-Bild 14.11.2026): ein Profil ohne Hund, nur mit Stadt (im Zustand) und höchstens einem Viertel. Gilt nur mit dem
  // Schalter; ist er aus, fällt es weg wie jedes unvollständige Profil, und das Willkommen kommt wieder.
  const kurz = KURZSTART && p && typeof p === "object" && !Array.isArray(p) && p.kurz === true && !str(p.hund);
  if (kurz) { S.profil = { ...kurzProfilLeer(), viertel: typeof p.viertel === "string" && VIERTEL_VON(S.stadt).includes(p.viertel) ? p.viertel : "" }; }
  // Ein Profil, das sich nicht lesen lässt, heißt Zustand ohne Hundeprofil mit den Runden (wie nach dem Kurzstart), nicht zurück ins
  // Willkommen (Vorgang 2026-12-07-1357). Ein Kurzstart-Profil bei ausgeschaltetem Schalter ist nicht beschädigt und fällt still weg.
  else if (!pflicht) {
    const kurzOhneSchalter = p && typeof p === "object" && !Array.isArray(p) && p.kurz === true;
    if (!kurzOhneSchalter) speicherMelden("profil");
    S.profil = !kurzOhneSchalter && KURZSTART ? kurzProfilLeer() : null;
  }
  else {
    for (const feld of ["spiel", "vertraeglich", "zeiten"]) if (!Array.isArray(p[feld])) p[feld] = [];
    // Zahlen ZWINGEN statt vertrauen - ein String an dieser Stelle wäre nicht nur
    // "NaN im UI", sondern unescaptes HTML aus localStorage (Injection-Fund).
    p.alter = Number(p.alter); if (!Number.isFinite(p.alter) || p.alter < 0 || p.alter > 25) p.alter = 0;
    p.halterAlter = Number(p.halterAlter); if (!Number.isFinite(p.halterAlter)) p.halterAlter = null;
    // Mit gültigem Geburtsdatum gilt das daraus gerechnete Alter, bei jedem Start neu. Ein Profil aus der Zeit
    // vor dem Datum hat keines und behält sein gespeichertes Alter; gefragt wird erst beim nächsten Bearbeiten.
    if (hundGeburtGilt(p.geburt)) p.alter = geburtAlterJahre(p.geburt); else p.geburt = null;
    if (halterGeburtGilt(p.halterGeburt)) p.halterAlter = Math.floor(geburtMonate(p.halterGeburt) / 12); else p.halterGeburt = null;
    if (typeof p.rasse !== "string") p.rasse = "";
    if (typeof p.name !== "string") p.name = "";
    p.alterSichtbar = true; // seit 16.10.2026 immer sichtbar, auch für Profile, die es früher verborgen hatten
    // „Kurz gesagt: Wer seid ihr?" gibt es seit 23.10.2026 nicht mehr; ein früher eingegebener Text wird verworfen.
    p.bio = "";
    if (typeof p.foto !== "string") p.foto = null;
    // Wie bei den Hundefotos: bis zu 5 Halterfotos, `foto` bleibt das Titelfoto. Ein altes Einzelfoto wird zur Liste.
    p.halterFotos = Array.isArray(p.halterFotos) ? p.halterFotos.filter((f) => typeof f === "string" && f).slice(0, HUND_FOTOS_MAX) : [];
    if (!p.halterFotos.length && p.foto) p.halterFotos = [p.foto];
    p.foto = p.halterFotos[0] || null;
    // Lieblingsrouten: Schlüssel der Gassirunden, höchstens 5, ohne Doppelte.
    p.lieblingsrouten = Array.isArray(p.lieblingsrouten)
      ? [...new Set(p.lieblingsrouten.filter((k) => typeof k === "string" && k && k.length <= 80))].slice(0, LIEBLING_MAX) : [];
    if (typeof p.hundGeschlecht !== "string") p.hundGeschlecht = null;
    if (typeof p.kastriert !== "string") p.kastriert = null;
    if (typeof p.hundFoto !== "string") p.hundFoto = null;
    // Seit 19.10.2026 bis zu 5 Hundefotos. `hundFotos` ist die Liste, `hundFoto` bleibt das Titelfoto
    // (erstes der Liste), damit Deck, Karte und Backend wie bisher nur eines lesen. Ein altes Profil mit
    // einem Einzelfoto wird hier zur Liste mit einem Eintrag.
    p.hundFotos = Array.isArray(p.hundFotos) ? p.hundFotos.filter((f) => typeof f === "string" && f).slice(0, HUND_FOTOS_MAX) : [];
    if (!p.hundFotos.length && p.hundFoto) p.hundFotos = [p.hundFoto];
    p.hundFoto = p.hundFotos[0] || null;
    // Das Viertel muss zur Stadt gehören. Nach einem Stadtwechsel (oder bei einem
    // von Hand verbogenen Stand) stünde sonst ein Viertel auf der Karte, das es
    // in dieser Stadt gar nicht gibt - und alle Entfernungen wären null.
    if (!VIERTEL_VON(S.stadt).includes(p.viertel)) p.viertel = VIERTEL_VON(S.stadt)[0];
    // Der einzige Wert hier ohne Leseschutz. Beim Schreiben wird er gecastet, aber
    // dieser Block schützt gegen Stände, die NICHT aus der App kommen - genau wie
    // bei rasse, name, bio und den Fotos eine Zeile höher.
    if (typeof p.hundBio !== "string") p.hundBio = "";
  }
}
// Dogwalker (nur mit DOGWALKER sichtbar): das Profil ohne Hund, das Gesuch und die Dogwalker-Gespräche.
// Alles feldweise geprüft; ein kaputter Eintrag wird verworfen statt gezeigt. Ungelesen zählt wie bei den
// Playmatches: Antworten des Gegenübers nach dem Stand von `gelesen`.
const dwListe = (v, erlaubt) => Array.isArray(v) ? erlaubt.filter((w) => v.includes(w)) : [];
const TAGE_KEYS = TAGE.map((t) => t[0]), ZEITEN_KEYS = ZEITEN.map((z) => z[0]);
{
  const d = S.dogwalker;
  const str = (v) => typeof v === "string" && v.trim();
  if (d && typeof d === "object" && !Array.isArray(d)) {
    if (halterGeburtGilt(d.halterGeburt)) d.halterAlter = Math.floor(geburtMonate(d.halterGeburt) / 12); else d.halterGeburt = null;
  }
  const alter = d && Number(d.halterAlter);
  if (!d || typeof d !== "object" || Array.isArray(d) || !str(d.name) || !str(d.bio)
      || !Number.isFinite(alter) || alter < 18 || alter > 99) S.dogwalker = null;
  else {
    d.halterAlter = Math.floor(alter);
    d.tage = dwListe(d.tage, TAGE_KEYS); d.zeiten = dwListe(d.zeiten, ZEITEN_KEYS);
    if (typeof d.foto !== "string") d.foto = null;
  }
  const g = S.dwGesuch;
  if (!g || typeof g !== "object" || Array.isArray(g)) S.dwGesuch = null;
  else {
    g.tage = dwListe(g.tage, TAGE_KEYS); g.zeiten = dwListe(g.zeiten, ZEITEN_KEYS);
    if (typeof g.text !== "string") g.text = "";
    g.text = g.text.slice(0, 100);
    if (!g.tage.length || !g.zeiten.length) S.dwGesuch = null;
  }
  if (!S.dwChats || typeof S.dwChats !== "object" || Array.isArray(S.dwChats)) S.dwChats = {};
  for (const key of Object.keys(S.dwChats)) {
    const c = S.dwChats[key];
    if (!/^\d+$/.test(key) || !c || typeof c !== "object" || Array.isArray(c) || !str(c.name)) { delete S.dwChats[key]; continue; }
    c.nachrichten = Array.isArray(c.nachrichten)
      ? c.nachrichten.filter((n) => n && typeof n === "object" && typeof n.text === "string" && (n.von === "ich" || n.von === "ihm")) : [];
    if (typeof c.foto !== "string") c.foto = null;
    if (!Number.isFinite(c.seit)) c.seit = Number(key);
    c.gelesen = Number.isFinite(c.gelesen) ? Math.min(c.nachrichten.length, Math.max(0, Math.floor(c.gelesen))) : c.nachrichten.length;
  }
}
// Wer sich ohne Hund als Dogwalker eingetragen hat, hat kein Hundeprofil. Entdecken und Matches sind dann ohne Sinn.
const nurDogwalker = () => DOGWALKER && !S.profil && !!S.dogwalker;
const dwChatIds = () => Object.keys(S.dwChats).map(Number).sort((a, b) => S.dwChats[b].seit - S.dwChats[a].seit);
// Ein Ausdruck für beide Chat-Arten: Chats mit Ungelesenem, nicht Nachrichten.
const dwUngelesen = () => Object.values(S.dwChats).filter((c) => ungelesenZahl(c) > 0).length;
const playUngelesen = () => Object.values(S.matches).filter((mt) => ungelesenZahl(mt) > 0).length;
// Ein fehlgeschlagenes Speichern darf nicht still sein: sonst „gelingt" das
// Onboarding, und nach dem nächsten Start ist alles weg (Flotten-Fund HOCH -
// reproduziert mit vollem localStorage). Der Nutzer erfährt es sofort.
// Beschädigter Gerätespeicher (Vorgang 2026-12-07-1357): Der Lesestand ist fertig. Für jeden beschädigten Eintrag merkt sich die App den
// Grundzustand, den sie an seine Stelle gesetzt hat; solange S dort noch genau diesen Wert trägt, hat die Person nichts geändert, und
// sichern() schreibt den rohen Wert zurück. Die App öffnet dann bei den Runden.
for (const k of SPEICHER_EINTRAEGE) speicherErsatz[k] = JSON.stringify(S[k]);
if (speicherGanzRoh !== null || speicherDefekt.size) { S.tab = "community"; S.cReiter = "runden"; }
// Der Text, den sichern() ins Gerät schreibt, solange ein beschädigter Eintrag unverändert ist: S, aber an seiner Stelle der rohe Wert
// (bei einem ganz unlesbaren Schlüssel der ganze rohe Text). Ohne geschützten Eintrag null, dann schreibt sichern() S wie immer.
function speicherSchutzText() {
  if (speicherGanzRoh !== null) {
    if (SPEICHER_EINTRAEGE.every((k) => JSON.stringify(S[k]) === speicherErsatz[k])) return speicherGanzRoh;
    speicherGanzRoh = null;
  }
  for (const k of [...speicherDefekt]) if (JSON.stringify(S[k]) !== speicherErsatz[k]) speicherDefekt.delete(k);
  if (!speicherDefekt.size) return null;
  const raus = { ...S };
  for (const k of speicherDefekt) raus[k] = JSON.parse(speicherRohFeld[k]);
  return JSON.stringify(raus);
}
// Der ruhige Satz über den Runden: was nicht gelesen werden konnte. Keine Alarmfarbe, keine Zahl; „Schließen“ nimmt ihn für diesen Start weg.
const SPEICHER_SATZ_GANZ = "Deine gespeicherten Angaben ließen sich nicht lesen.";
const SPEICHER_SATZ_RUNDEN = "Die Runden sind trotzdem da.";
function speicherSatzTeil(namen) {
  const liste = namen.length < 2 ? namen[0] : `${namen.slice(0, -1).join(", ")} und ${namen[namen.length - 1]}`;
  return `Ein Teil deiner gespeicherten Angaben ließ sich nicht lesen: ${liste}.`;
}
function speicherHinweisHtml() {
  if (speicherHinweisWeg) return "";
  const ganz = speicherGanzRoh !== null;
  const keys = ganz ? [] : SPEICHER_EINTRAEGE.filter((k) => speicherDefekt.has(k));
  if (!ganz && !keys.length) return "";
  const satz = ganz ? SPEICHER_SATZ_GANZ : speicherSatzTeil(keys.map((k) => SPEICHER_NAMEN[k]));
  return `<div data-speicher-unlesbar="${ganz ? "ganz" : keys.join(" ")}" role="status" style="margin:0 0 11px">
    <p class="klein" style="margin:0"><span data-speicher-satz>${esc(satz)}</span> <span>${esc(SPEICHER_SATZ_RUNDEN)}</span></p>
    <button type="button" class="btn btn-ghost" data-speicher-zu style="margin-top:6px;min-height:44px">Schließen</button></div>`;
}
function speicherHinweisEinsetzen(sektion) {
  const html = speicherHinweisHtml();
  if (!html || !sektion) return sektion;
  const h = el(html);
  h.querySelector("[data-speicher-zu]").onclick = () => { speicherHinweisWeg = true; h.remove(); };
  const kopf = sektion.querySelector(".caps");
  if (kopf) kopf.after(h); else sektion.prepend(h);
  return sektion;
}
// Update behält den Gerätestand (Vorgang 2026-12-12-1705, Felix' Roadmap-Punkt „Update behält den Gerätestand“): Ein Gerät aus einem
// früheren Paket kann eine laufende Runde gespeichert haben, die es heute nicht mehr gibt (etwa eine der Runden, die wegen Hundeverbot
// herausgenommen wurden). Profil und Stadt bleiben wie gespeichert. Sobald die Runden der Stadt geladen sind und die gespeicherte Runde
// darunter fehlt, endet sie ohne Eintrag (zählt nicht mit, kommt nicht als Anzeige zurück), und über den Runden steht ein ruhiger Satz,
// bis die Person ihn schließt. Nur im Speicher der Seite gemerkt, kein neuer Schlüssel im Gerät.
const RUNDE_ENTFERNT_SATZ = "Die Runde, die du begonnen hattest, gibt es nicht mehr.";
const RUNDE_ENTFERNT_FOLGE = "Sie ist beendet und zählt nicht mit.";
const RUNDE_ENTFERNT_BLEIBT = "Deine Stadt und dein Profil sind geblieben.";
const RUNDE_ENTFERNT_BLEIBT_STADT = "Deine Stadt ist geblieben.";
let rundeEntfernt = false;
function rundeEntferntPruefen() {
  const g = S.gassi;
  if (!gassiGibtEs() || !g || typeof g !== "object" || !g.seit || typeof g.route !== "string" || !g.route || gassiRoute(g.route)) return;
  S.gassi = { route: null, seit: null };
  rundeEntfernt = true;
  sichern();
}
function rundeEntferntEinsetzen(sektion) {
  if (!rundeEntfernt || !sektion) return sektion;
  const mitProfil = !!(S.profil && !kurzProfil() && typeof S.profil.hund === "string" && S.profil.hund.trim());
  const h = el(`<div data-runde-entfernt role="status" style="margin:0 0 11px">
    <p class="klein" style="margin:0"><span data-runde-entfernt-satz>${esc(RUNDE_ENTFERNT_SATZ)}</span> <span>${esc(RUNDE_ENTFERNT_FOLGE)}</span>
    <span data-runde-entfernt-bleibt>${esc(mitProfil ? RUNDE_ENTFERNT_BLEIBT : RUNDE_ENTFERNT_BLEIBT_STADT)}</span></p>
    <button type="button" class="btn btn-ghost" data-runde-entfernt-zu style="margin-top:6px;min-height:44px">Schließen</button></div>`);
  h.querySelector("[data-runde-entfernt-zu]").onclick = () => { rundeEntfernt = false; h.remove(); };
  const kopf = sektion.querySelector(".caps");
  if (kopf) kopf.after(h); else sektion.prepend(h);
  return sektion;
}
// Entfernte gemerkte Runde (Vorgang 2026-12-13-0103, Felix' Roadmap-Punkt unter „Vom Autoflow ergänzt“): Steht eine gemerkte Kennung nach
// einem Update nicht mehr unter den Runden der gewählten Stadt, sagt ein ruhiger Satz über den Runden, dass sie nicht mehr dabei ist, ohne
// Grund (die App kennt keinen) und ohne Namen (der ist mit den Daten weg). Gezählt wird nur, wenn die Runden der Stadt vollständig geladen
// sind (gassiGibtEs), und nur in S.gemerkt, also nur für die gewählte Stadt (die Merkung anderer Städte liegt in S.proStadt). „Verstanden“
// nimmt die verwaisten Kennungen aus der Merkung; damit bleibt der Satz nach einem Neustart weg, ohne eigenen Merker im Gerät.
function gemerktVerwaist() {
  if (!gassiGibtEs()) return [];
  const da = new Set(gassiRouten().map((r) => r.key));
  return gemerktKeys().filter((k) => !da.has(k));
}
const gemerktFehltSatz = (n) => n === 1
  ? "Eine gemerkte Runde ist in dieser Stadt nicht mehr dabei."
  : `${n} gemerkte Runden sind in dieser Stadt nicht mehr dabei.`;
// VoiceOver (Vorgang 2026-12-13-0825): Merken und Weitergeben nennen die Runde, Merken dazu den Zustand (zusätzlich aria-pressed). Der
// sichtbare Text steht vorn in der Beschriftung, damit Sprachsteuerung den Knopf unter seinem sichtbaren Namen findet. Englisch über muster.
const merkenBeschriftung = (name, gemerkt) => gemerkt ? `Merkung lösen: ${name}, gemerkt` : `Runde merken: ${name}`;
const weitergebenBeschriftung = (name) => `Runde weitergeben: ${name}`;
const GEMERKT_FEHLT_OK_LABEL = "Verstanden, Hinweis zu entfernten Runden schließen";
// Der Satz wird beim ersten Erscheinen einmal über den Ansagebereich (melde) vorgelesen: ein Bereich mit role="status", der samt Text neu in
// die Seite kommt, wird von Bildschirmlesern oft nicht angesagt. Jeder Neuaufbau der Runden setzt den Satz neu ein; angesagt wird nur, wenn
// sich der Satz seit der letzten Ansage geändert hat (nur im Speicher der Seite, kein Eintrag im Gerät).
let gemerktFehltGesagt = "";
function gemerktFehltEinsetzen(sektion) {
  const weg = gemerktVerwaist();
  if (!weg.length || !sektion) return sektion;
  const satz = gemerktFehltSatz(weg.length);
  const h = el(`<div data-gemerkt-fehlt="${weg.length}" role="status" aria-live="polite" style="margin:0 0 11px">
    <p class="klein" style="margin:0"><span data-gemerkt-fehlt-satz>${esc(satz)}</span></p>
    <button type="button" class="btn btn-ghost" data-gemerkt-fehlt-ok aria-label="${GEMERKT_FEHLT_OK_LABEL}" style="margin-top:6px;min-height:44px">Verstanden</button></div>`);
  if (gemerktFehltGesagt !== satz) {
    gemerktFehltGesagt = satz;
    // melde() liest den Text aus dem Ansagebereich; englisch übersetzt der Beobachter ihn dort wie jeden anderen Text.
    setTimeout(() => { if (document.contains(h)) melde(satz); }, 300);
  }
  h.querySelector("[data-gemerkt-fehlt-ok]").onclick = () => {
    const bleibt = gemerktKeys().filter((k) => !weg.includes(k));
    if (bleibt.length) S.gemerkt = bleibt; else delete S.gemerkt;
    sichern();
    gemerktFehltGesagt = "";
    h.remove();
  };
  const kopf = sektion.querySelector(".caps");
  if (kopf) kopf.after(h); else sektion.prepend(h);
  return sektion;
}
// Gemerkte Runden anderer Städte (Vorgang 2026-12-13-0955, Felix' Roadmap-Punkt unter „Vom Autoflow ergänzt“): Unter den Runden der
// gewählten Stadt nennt eine ruhige Zeile die anderen Städte, in denen eine Runde gemerkt ist; ein Tipp auf eine Stadt wechselt dorthin.
// Gelesen wird nur, was schon im Gerät liegt (die Merkung anderer Städte in S.proStadt), kein neuer Schlüssel, kein Netz: die Runden
// einer anderen Stadt kommen bei Bedarf aus der Rundendatei im Paket (assets/stadt/), nur im Speicher der Seite gehalten. Eine Stadt
// zählt nur, wenn mindestens eine ihrer gemerkten Kennungen in ihren Runden noch steht; nur verwaiste Kennungen nennt weiter erst der
// Satz in der Stadt selbst. Ohne solche Städte steht nichts da. Reihenfolge nach dem Namen, keine Zahl.
const GEMERKT_ANDERSWO_SATZ = "Gemerkt auch in:";
const gemerktAnderswoLabel = (name) => `Gemerkt auch in ${name}, dorthin wechseln`;
const RUNDEN_KEYS_FREMD = {};
function rundenKeysVon(k) {
  if (STADT_ROUTEN[k]) return new Set(STADT_ROUTEN[k].map((r) => r.key));
  return RUNDEN_KEYS_FREMD[k] || null;
}
async function rundenKeysLaden(k) {
  if (rundenKeysVon(k)) return;
  if (!((STAEDTE[k] && STAEDTE[k].runden) > 0)) { RUNDEN_KEYS_FREMD[k] = new Set(); return; }
  try {
    const rr = await fetch(`assets/stadt/${k}-runden.json`);
    const liste = rr.ok ? await rr.json() : null;
    RUNDEN_KEYS_FREMD[k] = new Set(Array.isArray(liste) ? liste.filter((r) => r && typeof r.key === "string").map((r) => r.key) : []);
  } catch { RUNDEN_KEYS_FREMD[k] = new Set(); }
}
// Städte außer der gewählten, deren gespeicherte Merkung nicht leer ist (noch ohne Abgleich mit den Runden).
function gemerktAnderswoRoh() {
  const p = S.proStadt && typeof S.proStadt === "object" ? S.proStadt : {};
  return Object.keys(p).filter((k) => k !== S.stadt && STAEDTE[k] && p[k] && typeof p[k] === "object" && gemerktSaeubern(p[k].gemerkt).length);
}
// Davon die Städte, in denen eine gemerkte Kennung noch in den Runden steht; Städte mit unbekannten Runden zählen (noch) nicht.
function gemerktAnderswo() {
  const staedte = gemerktAnderswoRoh().filter((k) => { const da = rundenKeysVon(k); return !!da && gemerktSaeubern(S.proStadt[k].gemerkt).some((x) => da.has(x)); });
  return staedte.sort((a, b) => STAEDTE[a].name.localeCompare(STAEDTE[b].name, "de"));
}
function gemerktAnderswoHtml(staedte) {
  if (!staedte.length) return "";
  return `<div data-gemerkt-anderswo="${esc(staedte.join(" "))}" style="margin-top:11px">
    <p class="klein" style="margin:0 0 6px"><span data-gemerkt-anderswo-satz>${esc(GEMERKT_ANDERSWO_SATZ)}</span></p>
    <div role="group" aria-label="Städte mit gemerkten Runden" style="display:flex;gap:6px;flex-wrap:wrap">` +
    staedte.map((k) => `<button type="button" class="chip" data-gemerkt-stadt="${esc(k)}" aria-label="${esc(gemerktAnderswoLabel(STAEDTE[k].name))}" style="margin:0">${esc(STAEDTE[k].name)}</button>`).join("") +
    `</div></div>`;
}
// Derselbe Wechsel wie „Stadt ändern“ im Profil (stadtWechseln, sichern, starteApp, Band nach dem Wechsel). Passt das Viertel nicht zur
// Zielstadt und ist es Pflicht (Hundeprofil), öffnet der gewohnte Dialog mit der Stadt vorgewählt, statt ein Viertel zu raten.
function gemerktStadtWechseln(k) {
  if (!STAEDTE[k] || k === S.stadt || !S.profil) return;
  const v = VIERTEL_VON(k).includes(S.profil.viertel) ? S.profil.viertel : "";
  if (!v && !kurzProfil()) return stadtAendernDialog(k);
  const alteStadtName = stadtName();
  S.profil.viertel = v;
  stadtWechseln(k);
  sichern(); starteApp();
  bandNachWechsel = `Willkommen in ${stadtName()}. Deine ${GEGENUEBER ? "Matches und Runden" : "Runden und deine Rückschau"} aus ${alteStadtName} bleiben gespeichert, sie sind wieder da, wenn du zurückwechselst.`;
}
function gemerktAnderswoEinsetzen(platz) {
  if (!platz || !S.profil) return;
  const roh = gemerktAnderswoRoh();
  if (!roh.length) return;
  const zeichne = () => {
    platz.innerHTML = gemerktAnderswoHtml(gemerktAnderswo());
    platz.querySelectorAll("[data-gemerkt-stadt]").forEach((b) => b.onclick = () => gemerktStadtWechseln(b.dataset.gemerktStadt));
  };
  const fehlen = roh.filter((k) => !rundenKeysVon(k));
  zeichne();
  if (fehlen.length) Promise.all(fehlen.map(rundenKeysLaden)).then(() => { if (document.contains(platz)) zeichne(); });
}
// Lieblingsrunde aus dem Profil öffnen (Vorgang 2026-12-13-1346, Felix' Roadmap-Punkt unter „Vom Autoflow ergänzt“): Ein Tipp auf eine Runde
// unter „Unsere Lieblingsrouten“ öffnet ihre Rundenansicht (dieselbe Karte wie im Runden-Stapel, rundeKarteInnen) als Blatt über dem Profil,
// auch wenn sie in einer anderen Stadt liegt. Die gewählte Stadt bleibt, „Zurück“ schließt das Blatt; gemerkt wird nichts, und die Auswahl
// der Lieblingsrouten ändert sich nicht. Gespeichert ist ein Eintrag seit dem 13.12.2026 als „<stadt>:<kennung>“ im selben Feld wie
// vorher (kein neuer Schlüssel), weil Kennungen wie „stadtpark“ in mehreren Städten vorkommen; ein älterer Eintrag ohne Stadt gilt wie
// bisher für die gewählte Stadt und bleibt still weg, wenn sie ihn nicht kennt. Die Runden einer anderen Stadt kommen aus der Rundendatei
// im Paket (assets/stadt/), nur im Speicher der Seite gehalten, kein Netz nach außen. Steht eine Lieblingsroute nach einem Update nicht
// mehr in den gelesenen Runden ihrer Stadt, sagt der Eintrag ruhig, dass sie nicht mehr dabei ist, ohne Grund und ohne Namen.
const lieblingSchluessel = (stadt, key) => `${stadt}:${key}`;
function lieblingLesen(e) {
  if (typeof e !== "string" || !e) return null;
  const i = e.indexOf(":");
  if (i > 0 && STAEDTE[e.slice(0, i)] && e.length > i + 1) return { stadt: e.slice(0, i), key: e.slice(i + 1), alt: false };
  return { stadt: S.stadt, key: e, alt: true };
}
const RUNDEN_VOLL_FREMD = {};
function rundenVollVon(k) {
  if (STADT_ROUTEN[k]) return STADT_ROUTEN[k];
  return RUNDEN_VOLL_FREMD[k] || null;
}
async function rundenVollLaden(k) {
  if (rundenVollVon(k) || RUNDEN_VOLL_FREMD[k] === false) return;
  if (!((STAEDTE[k] && STAEDTE[k].runden) > 0)) { RUNDEN_VOLL_FREMD[k] = []; return; }
  try {
    const rr = await fetch(`assets/stadt/${k}-runden.json`);
    const liste = rr.ok ? await rr.json() : null;
    // Unlesbar heißt „unbekannt“ (false), nicht „leer“: sonst stünde jede Lieblingsroute dieser Stadt fälschlich als entfernt da.
    RUNDEN_VOLL_FREMD[k] = Array.isArray(liste) ? liste.filter((r) => r && typeof r.key === "string").map(rundeOhneStrich) : false;
  } catch { RUNDEN_VOLL_FREMD[k] = false; }
}
// Jeder Eintrag mit Stand: „da“ (Runde gefunden), „fehlt“ (Stadt gelesen, Runde nicht darunter), „laden“ (Runden der Stadt noch nicht da)
// oder „unbekannt“ (älterer Eintrag ohne Stadt, den die gewählte Stadt nicht kennt, oder unlesbare Rundendatei). Doppelte zählen einmal.
function lieblingEintraege(liste) {
  const gesehen = new Set();
  return (Array.isArray(liste) ? liste : []).map(lieblingLesen).filter((e) => {
    if (!e || gesehen.has(lieblingSchluessel(e.stadt, e.key))) return false;
    gesehen.add(lieblingSchluessel(e.stadt, e.key)); return true;
  }).map((e) => {
    const routen = rundenVollVon(e.stadt);
    if (routen === null) return { ...e, stand: RUNDEN_VOLL_FREMD[e.stadt] === false ? "unbekannt" : "laden" };
    const r = routen.find((x) => x.key === e.key);
    if (r) return { ...e, stand: "da", r };
    return { ...e, stand: e.alt ? "unbekannt" : "fehlt" };
  });
}
const LIEBLINGSRUNDE_KOPF = "Lieblingsroute";
// Der sichtbare Text steht vorn in der Beschriftung (wie bei Merken), damit Sprachsteuerung den Knopf unter seinem Namen findet.
const lieblingBeschriftung = (name, stadt) => `${stadt ? `${name} · ${stadt}` : name}, Rundenansicht öffnen`;
const lieblingFehltSatz = (stadt) => `Eine Lieblingsroute in ${stadt} ist nicht mehr dabei.`;
const lieblingWegBeschriftung = (stadt) => `Entfernen: Lieblingsroute in ${stadt}`;
const lieblingStadtBleibtSatz = (stadt) => `Deine gewählte Stadt bleibt ${stadt}.`;
function lieblingsroutenHtml(p) {
  const zeigen = lieblingEintraege(p && p.lieblingsrouten).filter((e) => e.stand === "da" || e.stand === "fehlt");
  if (!zeigen.length) return "";
  return `<div id="profil-lieblingsrouten"><h3 class="disp" style="font-size:1.0625rem;margin:12px 0 4px">Unsere Lieblingsrouten</h3>
    <ul data-lieblingsrouten-liste style="margin:0;padding:0;list-style:none">${zeigen.map((e) => {
      const sk = lieblingSchluessel(e.stadt, e.key);
      const sn = STAEDTE[e.stadt] ? STAEDTE[e.stadt].name : e.stadt;
      if (e.stand === "fehlt") return `<li data-lieblingsrunde-fehlt="${esc(sk)}" style="margin:6px 0 0;display:flex;flex-wrap:wrap;gap:6px;align-items:center">
        <span class="klein" data-lieblingsrunde-fehlt-satz>${esc(lieblingFehltSatz(sn))}</span>
        <button type="button" class="chip" data-lieblingsrunde-weg="${esc(sk)}" aria-label="${esc(lieblingWegBeschriftung(sn))}" style="margin:0">Entfernen</button></li>`;
      const fremd = e.stadt !== S.stadt;
      return `<li style="margin:6px 0 0"><button type="button" class="chip lieblingsrunde-knopf" data-lieblingsrunde="${esc(sk)}" aria-label="${esc(lieblingBeschriftung(e.r.name, fremd ? sn : ""))}"><span>${esc(e.r.name)}</span>${fremd ? ` · <span data-lieblingsrunde-stadt>${esc(sn)}</span>` : ""}</button></li>`;
    }).join("")}</ul></div>`;
}
// Das Blatt mit der Rundenansicht. Eine Runde einer anderen Stadt bekommt als Kopie _stadt und _stadtName (Hundeverbot-Hinweis, Betreff
// beim Fehler melden); an den Daten und an S ändert sich nichts.
function lieblingsrundeOeffnen(sk) {
  const e = lieblingLesen(sk);
  const routen = e && rundenVollVon(e.stadt);
  const r0 = routen && routen.find((x) => x.key === e.key);
  if (!r0) return null;
  const fremd = e.stadt !== S.stadt;
  const sn = STAEDTE[e.stadt] ? STAEDTE[e.stadt].name : stadtName();
  const r = fremd ? { ...r0, _stadt: e.stadt, _stadtName: sn } : r0;
  const o = el(`<div class="ovl" data-lieblingsrunde-ansicht="${esc(lieblingSchluessel(e.stadt, e.key))}"><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(rundeSprechText(r))}">
    <p class="caps" style="margin:0 0 6px"><span>${esc(LIEBLINGSRUNDE_KOPF)}</span> · <span data-lieblingsrunde-stadtname>${esc(sn)}</span></p>
    <div class="stapel-karte" data-lieblingsrunde-karte data-runde-name="${esc(r.name)}">${rundeKarteInnen(r, { aktionen: false })}</div>
    ${fremd ? `<p class="klein" data-lieblingsrunde-bleibt style="margin:10px 0 0">${esc(lieblingStadtBleibtSatz(stadtName()))}</p>` : ""}
    <div class="aktionen"><button type="button" class="btn btn-ghost" data-lieblingsrunde-zurueck style="width:100%;margin-top:10px;min-height:44px">Zurück</button></div>
  </div></div>`);
  const zu = () => {
    o.remove();
    const k = document.querySelector(`[data-lieblingsrunde="${CSS.escape(lieblingSchluessel(e.stadt, e.key))}"]`);
    if (k) k.focus({ preventScroll: true });
  };
  o.querySelector("[data-lieblingsrunde-zurueck]").onclick = zu;
  o.addEventListener("click", (ev) => { if (ev.target === o) zu(); });
  document.body.appendChild(o); dialogFokus(o);
  escFalle(o, zu);
  return o;
}
// Liste zeichnen, Tipps verdrahten und Runden anderer Städte nachladen; danach wird nur der Platz neu gezeichnet.
function lieblingsroutenEinsetzen(platz, p) {
  if (!platz || !p) return;
  const zeichne = () => {
    platz.innerHTML = lieblingsroutenHtml(p);
    platz.querySelectorAll("[data-lieblingsrunde]").forEach((b) => b.onclick = () => lieblingsrundeOeffnen(b.dataset.lieblingsrunde));
    platz.querySelectorAll("[data-lieblingsrunde-weg]").forEach((b) => b.onclick = () => {
      const weg = b.dataset.lieblingsrundeWeg;
      p.lieblingsrouten = (p.lieblingsrouten || []).filter((x) => { const e = lieblingLesen(x); return !(e && lieblingSchluessel(e.stadt, e.key) === weg); });
      sichern(); zeichne();
      melde("Entfernt.");
    });
  };
  zeichne();
  const laden = [...new Set(lieblingEintraege(p.lieblingsrouten).filter((e) => e.stand === "laden").map((e) => e.stadt))];
  if (laden.length) Promise.all(laden.map(rundenVollLaden)).then(() => { if (document.contains(platz)) zeichne(); });
}
let speicherWarnung = false;
// Abgewiesenes Speichern ehrlich (Vorgang 2026-12-07-1243): sichern() sagt, ob das Gerät den Stand angenommen hat. Mit { pruefen: true }
// liest es ihn danach zurück (ein Speicher, der still nichts annimmt, zählt wie ein voller), mit { still: true } zeigt es kein Band;
// Profil und weiterer Hund melden den Fehlschlag dann selbst im Formular (speichernAbgewiesen) und legen den alten Stand zurück.
const sichern = (opt) => {
  let ok = true;
  // speicherSchutzText(): an der Stelle eines beschädigten, von der Person noch nicht geänderten Eintrags bleibt der rohe Wert
  // (Vorgang 2026-12-07-1357). Ohne beschädigten Eintrag ist er null, und es gilt die gewohnte Zeile darunter.
  const schutz = speicherSchutzText();
  if (schutz !== null) { try { localStorage.setItem("roodle-app", schutz); } catch { ok = false; } }
  else
  try { localStorage.setItem("roodle-app", JSON.stringify(S)); }
  catch { ok = false; }
  if (ok && opt && opt.pruefen) { try { ok = localStorage.getItem("roodle-app") === (schutz !== null ? schutz : JSON.stringify(S)); } catch { ok = false; } }
  if (!ok && !(opt && opt.still)) {
    if (!speicherWarnung) {
      speicherWarnung = true;
      try { statusBand(`Der Speicher dieses Geräts ist voll. ${MARKE} konnte nichts sichern. Schaff etwas Platz, sonst ist alles nach dem Schließen weg.`); } catch { /* zu früh */ }
      setTimeout(() => { speicherWarnung = false; }, 30000);
    }
  }
  // Badge hängt am selben Nerv wie das Speichern - kein Pfad kann es vergessen.
  try { badgeMatches(); } catch { /* Nav noch nicht im DOM */ }
  // Weitere Hunde im Konto: nur mit Schalter und nur, wenn die Konto-Dateien da sind. Still, ohne Anzeige.
  try { if (ok && HUNDE_IM_KONTO && window.ROODLE_KONTO && window.ROODLE_KONTO.hunde) window.ROODLE_KONTO.hunde.geaendert(); } catch { /* nie ein Fehler für Nutzer */ }
  return ok; };
// Die zwei ruhigen Sätze, wenn das Gerät Profil oder Hundefoto nicht annimmt. Englisch in sprache-en-5.js. Kein Alarm, keine Zahl.
const SPEICHERN_ABGEWIESEN_PROFIL = "Nicht gespeichert, dein Gerät nimmt die Änderung gerade nicht an. Dein bisheriges Profil ist unverändert.";
const SPEICHERN_ABGEWIESEN_FOTO = "Nicht gespeichert, dein Gerät nimmt das Foto gerade nicht an. Dein bisheriges Hundefoto ist unverändert.";
// Speichert S nur, wenn das Gerät den neuen Stand bestätigt; sonst liegt S wieder genau so da wie vorher (vorher = JSON von S vor der
// Änderung), der Satz steht im Formular (kasten, Element [data-speichern-abgewiesen]), und es gibt keine Erfolgsmeldung.
function speichernBestaetigt(vorher, kasten, satz) {
  if (sichern({ pruefen: true, still: true })) return true;
  S = JSON.parse(vorher);
  // Der alte Stand liegt meist noch unverändert im Gerät; falls nicht, versucht es ihn einmal zurückzulegen, still.
  sichern({ still: true });
  speichernAbgewiesen(kasten, satz);
  return false;
}
function speichernAbgewiesen(kasten, satz) {
  const p = kasten && kasten.querySelector("[data-speichern-abgewiesen]");
  if (p) { p.textContent = satz; p.hidden = false; }
  else statusBand(satz);
}

// Tages-Kontingent: neuer Tag = frischer Zähler (on-read, kein Timer nötig). Den Kalendertag bildet nur heuteISO (Ortszeit).
// Der Tag des Zählers rückt nur vor (Vorgang 2026-11-23-1812): Liegt heute vor dem spätesten schon gezählten Tag (Uhr
// zurückgestellt, Flug nach Westen), gilt jener Tag mit seinem Zählerstand weiter. Eine vorgestellte Uhr ist ohne Serverzeit
// nicht von einem echten neuen Tag zu unterscheiden; das bleibt eine benannte Grenze. Nichts davon verlässt das Gerät.
const wischTagSpaeter = () => typeof S.wischTag === "string" && /^\d{4}-\d{2}-\d{2}$/.test(S.wischTag) && S.wischTag > heuteISO();
// Eigene Tagesgrenze (Vorgang 2026-11-30-1359): Wer mit Konto Vorschläge bekommt, senkt die Zahl am Tag im Profil auf 10 oder 5. Die Wahl liegt
// nur in S auf dem Gerät. Gelesen wird sie nur hier: alles außer 5 und 10 gilt als 25, und das Ergebnis ist nie größer als TAGES_WISCHER.
// Die Tagesgrenze wird nur über tagesGrenze() gefragt (Vorgang 2026-12-13-1729). Einzige Ausnahme vom Deckel: plus ohne Tagesgrenze
// (plusOhneGrenze, beide Schalter an und plus vom Server bestätigt) und keine eigene Wahl; dann gibt es keine Grenze (Infinity). Eine eigene
// Wahl von 10 oder 5 gilt auch mit plus weiter.
function plusOhneGrenze() { return PLUS_OHNE_TAGESGRENZE === true && PREMIUM_SICHTBAR === true && typeof window !== "undefined" && !!window.ROODLE_PREMIUM && typeof window.ROODLE_PREMIUM.hatPlus === "function" && window.ROODLE_PREMIUM.hatPlus() === true; }
function tagesGrenze() { const w = S.tagesGrenze; if (w !== 5 && w !== 10 && plusOhneGrenze()) return Infinity; return Math.min(TAGES_WISCHER, w === 5 || w === 10 ? w : TAGES_WISCHER); }
function tagesGrenzeSetzen(n) { if (n === 5 || n === 10) S.tagesGrenze = n; else delete S.tagesGrenze; sichern(); }
// plus gilt sofort nach der Anmeldung (Vorgang 2026-12-19-2250): www/premium.js ruft diese Stelle, wenn der Server den Stand von plus
// geändert hat (nach der Anmeldung, bei Rückkehr in den Vordergrund, bei wiederkehrendem Netz, beim Abmelden). Entdecken mit Konto
// zeichnet den Stapel neu, ohne ihn neu zu laden; im Profil wechselt nur die Karte von plus. Kein Dialog wird geschlossen, kein Band entfernt.
function plusNeuZeichnen() {
  if (typeof S === "undefined" || !S) return;
  const nb = window.ROODLE_KONTO && window.ROODLE_KONTO.nachbarn;
  if (S.tab === "entdecken" && nb && typeof nb.plusGeaendert === "function") { nb.plusGeaendert(); return; }
  const P = window.ROODLE_PREMIUM, alt = S.tab === "profil" ? document.getElementById("plus-karte") : null;
  if (!P || !alt) return;
  if (P.karteArt()) alt.replaceWith(P.karte()); else alt.remove();
}
function wischStand() {
  if (S.wischTag !== heuteISO() && !wischTagSpaeter()) { S.wischTag = heuteISO(); S.wischZahl = 0; sichern(); }
  return { benutzt: S.wischZahl, limit: tagesGrenze(), rest: Math.max(0, tagesGrenze() - S.wischZahl) };
}

// Spontan: 60-Minuten-Verfall on-read - der abgelaufene Wert wird GELÖSCHT.
function spontanAktiv() {
  if (!S.spontanBis) return false;
  const t = Date.parse(S.spontanBis);
  // Müll (NaN), Vergangenheit UND implausible Zukunft heilen sich on-read selbst -
  // sonst zeigt ein kaputter Wert für immer "sichtbar noch NaN Min" (Härtungs-Fund).
  if (!Number.isFinite(t) || t <= Date.now() || t > Date.now() + SPONTAN_MINUTEN * 60000) {
    S.spontanBis = null; sichern(); return false;
  }
  return true;
}

// ---------- Eigene Einträge ----------
// Felix, 18.10.2026: Unter Spontan und Treffs soll man selbst etwas eintragen können. Ohne Server und Konto
// liegt so ein Eintrag nur auf diesem Gerät, im bestehenden Speicherschlüssel (S.eigeneSpontan,
// S.eigeneTreffs, je Stadt). Die App sendet nichts, und kein Text darf vermuten lassen, andere sähen ihn.
// Alles Zeitabhängige verfällt beim LESEN: ein Spontan-Eintrag 60 Minuten nach seiner Uhrzeit, ein Treff
// zwei Stunden nach seinem Beginn. Kaputte Einträge aus einem fremden Stand werden verworfen.
const EIGEN_MAX = 10;
const EIGEN_TREFF_DAUER_MIN = 120;
const EIGEN_KEY = { spontan: "eigeneSpontan", treffs: "eigeneTreffs" };
const EIGEN_HINWEIS = `Nur auf diesem Gerät. Andere sehen das erst in einer späteren Version, wenn es echte Nachbarn gibt. ${MARKE} sendet nichts.`;
const eigenText = (v, max) => typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "";
const tagISO = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
// Beginn eines Treffs in Ortszeit, oder NaN. Ein Datum, das es nicht gibt (31.02.), zählt als kaputt.
function treffBeginn(datum, zeit) {
  if (typeof datum !== "string" || typeof zeit !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(datum) || !/^\d{2}:\d{2}$/.test(zeit)) return NaN;
  const d = new Date(`${datum}T${zeit}:00`);
  return Number.isFinite(d.getTime()) && tagISO(d) === datum ? d.getTime() : NaN;
}
function eigenSauber(art, e) {
  if (!e || typeof e !== "object" || Array.isArray(e)) return null;
  const id = eigenText(e.id, 40), ort = eigenText(e.ort, 60), notiz = eigenText(e.notiz, 140);
  if (!id || !ort) return null;
  const jetzt = Date.now();
  if (art === "spontan") {
    const um = Date.parse(e.um), bis = Date.parse(e.bis);
    if (!Number.isFinite(um) || !Number.isFinite(bis) || bis <= jetzt || bis > jetzt + 24 * 3600000) return null;
    return { id, ort, notiz, um: new Date(um).toISOString(), bis: new Date(bis).toISOString() };
  }
  const titel = eigenText(e.titel, 50), beginn = treffBeginn(e.datum, e.zeit);
  if (!titel || !Number.isFinite(beginn) || beginn + EIGEN_TREFF_DAUER_MIN * 60000 <= jetzt) return null;
  return { id, titel, ort, notiz, datum: e.datum, zeit: e.zeit };
}
// Die gültigen Einträge einer Art, älteste Zeit zuerst. Abgelaufenes und Kaputtes wird dabei gelöscht.
function eigeneEintraege(art) {
  const key = EIGEN_KEY[art];
  const roh = Array.isArray(S[key]) ? S[key] : [];
  const sauber = roh.map((e) => eigenSauber(art, e)).filter(Boolean).slice(0, EIGEN_MAX)
    .sort((a, b) => (art === "spontan" ? Date.parse(a.um) - Date.parse(b.um) : treffBeginn(a.datum, a.zeit) - treffBeginn(b.datum, b.zeit)));
  // Ein Wert, der kein Array ist (fremder Stand), wird mitgeheilt; ein fehlender nicht (kein Schreiben beim ersten Start).
  const geaendert = sauber.length !== roh.length || (S[key] !== undefined && !Array.isArray(S[key]));
  S[key] = sauber;
  if (geaendert) sichern();
  return sauber;
}
const uhrDe = (ms) => new Date(ms).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
function eigenWann(art, e) {
  if (art === "spontan") {
    const um = Date.parse(e.um), bis = Date.parse(e.bis);
    return um > Date.now() ? `Heute um ${uhrDe(um)} Uhr`
      : `Jetzt, noch ${Math.max(1, Math.ceil((bis - Date.now()) / 60000))} Min`;
  }
  const d = new Date(treffBeginn(e.datum, e.zeit));
  return `${d.toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit" })} um ${uhrDe(d.getTime())} Uhr`;
}
eigeneEintraege("spontan"); eigeneEintraege("treffs");

// ---------- Daten ----------
let HUNDE = [];
let datenFehler = false; // Beispiel-Profile konnten nicht geladen werden
// Für welche Stadt die Liste in HUNDE gilt - sonst zeigte die App nach einem
// Stadtwechsel die Nachbarn der alten Stadt, mit Vierteln, die es hier nicht gibt.
let geladeneStadt = null;
// Läuft gerade ein Nachladen für eine andere Stadt? Dann ist das Deck nicht leer,
// sondern noch nicht da - und muss das sagen statt „alle gesehen".
let stadtLaedt = false;
// Ist der Abruf der Runden gescheitert? Dann sagt die Sektion das, statt ewig
// „werden geladen" zu zeigen.
let rundenKaputt = false;
async function ladeHunde() {
  geladeneStadt = (S && S.stadt) || STADT_STANDARD;
  // Mit Zeitlimit: ein Funkloch oder ein Captive Portal antwortet nie - ohne das
  // hing die App in einem leeren cremefarbenen Bild fest, ohne Text und ohne
  // Ausweg. 8 Sekunden, dann greift die ehrliche Fehlerkarte.
  // BEWUSST OHNE AbortSignal.timeout(): das gibt es erst ab iOS 16, und die App
  // wird ab iOS 15 ausgeliefert - dort warf die Zeile einen TypeError, der im
  // try/catch von init() still verschwand und die App unbrauchbar machte
  // (Flotten-Fund HOCH, von mir eingebaut). AbortController läuft ab iOS 11.
  const abbruch = new AbortController();
  const uhr = setTimeout(() => abbruch.abort(), 8000);
  // Jede Stadt hat eigene Beispiel-Profile. München behält seine kuratierten
  // (mit Fotos), die generierten Städte liegen unter assets/stadt/. Deshalb ist
  // der Pfad Teil des Zustands - und ein Stadtwechsel muss die Liste neu holen.
  // Die Gassirunden der Stadt kommen im selben Zug wie die Profile: beide gehören
  // zur Stadt, beide werden beim Wechsel neu gebraucht. München trägt seine im
  // Code (kuratiert), alle anderen liegen als Datei daneben.
  if (geladeneStadt !== "muenchen" && !STADT_ROUTEN[geladeneStadt] && gassiVersprochen()) {
    // Die Marke gilt nur für die Stadt, deren Datei fehlte: nach einem Stadtwechsel steht während des Ladens „werden geladen“.
    rundenKaputt = false;
    try {
      const rr = await fetch(`assets/stadt/${geladeneStadt}-runden.json`);
      if (rr.ok) {
        const liste = await rr.json();
        if (Array.isArray(liste) && liste.length) { STADT_ROUTEN[geladeneStadt] = liste.map(rundeOhneStrich); rundenKaputt = false; }
        else rundenKaputt = true;
      } else rundenKaputt = true;
    } catch { rundenKaputt = true; }
  }
  // Ohne Gegenüber gibt es keine Profile zu holen: HUNDE bleibt leer, und die Dateien je Stadt
  // werden nicht ausgeliefert (Felix, 17.10.2026: „keine Bots“).
  if (!GEGENUEBER) { HUNDE = []; clearTimeout(uhr); return; }
  const quelle = geladeneStadt === "muenchen" ? "assets/hunde.json" : `assets/stadt/${geladeneStadt}-hunde.json`;
  let r;
  try { r = await fetch(quelle, { signal: abbruch.signal }); }
  finally { clearTimeout(uhr); }
  if (!r.ok) throw new Error(quelle + ": HTTP " + r.status);
  const roh = await r.json();
  const arr = (j) => { try { const v = JSON.parse(j || "[]"); return Array.isArray(v) ? v : []; } catch { return []; } };
  HUNDE = roh.map((h) => ({
    id: h.id, hund: h.dog_name, rasse: h.dog_breed, alter: Number(h.dog_age),
    groesse: h.dog_size, energie: h.dog_energy, bio: h.dog_bio || "",
    halter: h.owner_name, halterAlter: h.owner_age ? Number(h.owner_age) : null,
    halterBio: h.owner_bio || "", zeiten: arr(h.owner_walk_times),
    viertel: h.neighborhood, vertraeglich: arr(h.dog_compat), spiel: arr(h.dog_play),
    geschlecht: h.dog_gender, kastriert: h.dog_neutered, foto: h.foto,
  }));
}

// ---------- Passung (Fairness-Gesetz: Geschlecht/Foto/Rasse zählen NIE) ----------
function passung(k) {
  const ich = S.profil;
  const gruende = [];
  let p = 0, max = 0;
  // Die Teile des Werts (Felix 15.12.2026: „mit % angabe“, auf Antippen sichtbar, woraus er besteht): nach jeder Zeile der Rechnung hält
  // teil() fest, was sie zu p und max beigetragen hat. Die Rechnung selbst bleibt Zeile für Zeile, wie sie ist (Anker der Wächter-Probe).
  const teile = [];
  let pVor = 0, maxVor = 0;
  const teil = (name) => { teile.push({ name, punkte: Math.round(p - pVor), max: max - maxVor }); pVor = p; maxVor = max; };
  // Früh, weil schon der erste Grund davon abhängt: „auf Augenhöhe beim Toben"
  // ist für einen Hund, der Zeit braucht, genau die Szene, die verhindert werden
  // soll - die Karte verkaufte damit die Gefahr als Grund, warum es passt.
  const ichVorsichtig = (ich.vertraeglich || []).includes("vorsichtig");
  const sd = Math.abs((SIZE_RANK[k.groesse] ?? 1) - (SIZE_RANK[ich.groesse] ?? 1));
  p += (1 - sd / 3) * 22; max += 22;
  teil("Größe");
  // „beim Toben" nur, wenn KEINE Seite Zeit braucht - sonst beschreibt der Grund
  // genau die Szene, die vermieden werden soll (galt zuerst nur für die eigene
  // Seite; der Raufer-Halter las bei einem vorsichtigen Hund weiter vom Toben).
  const keineSeiteVorsichtig = !(ich.vertraeglich || []).includes("vorsichtig") && !(k.vertraeglich || []).includes("vorsichtig");
  if (sd === 0) gruende.push(keineSeiteVorsichtig
    ? "Gleiche Größenklasse: auf Augenhöhe beim Toben"
    : "Gleiche Größenklasse: auf Augenhöhe, ohne Übergewicht auf einer Seite");
  const ed = Math.abs((ENERGY_RANK[k.energie] ?? 1) - (ENERGY_RANK[ich.energie] ?? 1));
  p += (1 - ed / 2) * 22; max += 22;
  teil("Energie");
  // "beide viel energie" war kaputtes Deutsch (Flotten-Fund) - Adjektive statt Label.
  if (ed === 0) gruende.push("Gleiches Tempo: " +({ niedrig: "beide gemütlich unterwegs", mittel: "beide im mittleren Gang", hoch: "beide voller Energie" }[k.energie] || "gleich viel Dampf"));
  const spiel = k.spiel.filter((s) => ich.spiel.includes(s));
  p += (spiel.length ? 1 : ich.spiel.length ? 0.4 : 0.5) * 18; max += 18;
  teil("Spielweise");
  // „Lieber solo" ist keine Spielweise, die man gemeinsam mag - als Aufzählungsglied
  // ergab es „Beide mögen Schnüffeln und Lieber solo" (Flotten-Fund).
  const gemeinsam = spiel.filter((s) => s !== "solo");
  if (gemeinsam.length) gruende.push("Beide mögen " + gemeinsam.slice(0, 2).map((s) => L(SPIEL, s)).join(" und "));
  else if (spiel.includes("solo")) gruende.push("Beide sind lieber für sich, das passt zusammen");
  // Verträglichkeit: ALLE sieben Angaben zählen, nicht nur „Mag andere Hunde".
  //
  // Bis 21.08. fragte die Zeile darunter ausschließlich `andere_hunde` ab. Gemessen
  // über alle 30 Beispielprofile hieß das: sechs der sieben Chips bewegten exakt
  // 0 Punkte - darunter „Braucht Zeit zum Warmwerden", der einzige Weg, die
  // Unsicherheit des eigenen Hundes zu benennen. Über den Chips steht „ehrlich
  // hilft beim Matchen"; wer ehrlich war, bekam dieselben Karten wie jemand ohne
  // Angabe und rutschte gegenüber „mag alle" sogar nach hinten. Ein Angsthund
  // wurde damit systematisch zu den stürmischsten Hunden im Deck sortiert.
  const meineV = ich.vertraeglich || [], seineV = k.vertraeglich || [];
  // „Mag ähnlich große Hunde" und „Braucht Zeit" sind keine Gemeinsamkeiten, die
  // man teilt - sie sagen etwas über den PASSENDEN GEGENÜBER. Als Deckung
  // gezählt wirkten sie rückwärts: wer „ähnlich groß" ankreuzte, verlor bei
  // gleich großen Hunden ohne diesen Chip Punkte (Rückkehr-Fund Miriam, −5 bei
  // Mochi und Rocky). Sie werden deshalb getrennt behandelt - siehe unten.
  const EIGENSCHAFTEN = ["andere_hunde", "kinder", "katzen", "menschen", "freilauf"];
  const meineE = meineV.filter((v) => EIGENSCHAFTEN.includes(v));
  const vertraeglichGemeinsam = meineE.filter((v) => seineV.includes(v));
  const beideHundevertraeglich = seineV.includes("andere_hunde") && meineV.includes("andere_hunde");
  // Anteilig an dem, was ICH angegeben habe. Wer nichts angibt, bekommt den
  // neutralen Wert statt einer Strafe - die App soll niemanden zum Ankreuzen zwingen.
  const vDeckung = meineE.length === 0 ? 0.6 : vertraeglichGemeinsam.length / meineE.length;
  p += (0.4 + 0.6 * vDeckung) * 16; max += 16;
  teil("Verträglichkeit");
  // „Mag ähnlich große Hunde": wirkt auf die GRÖSSE des Gegenübers, nicht auf
  // seine Chips. Immer addiert (auch neutral), damit die Nenner gleich bleiben.
  const willAehnlich = meineV.includes("aehnliche_groesse");
  p += (willAehnlich ? (sd === 0 ? 1 : sd === 1 ? 0.5 : 0) : 0.6) * 8; max += 8;
  teil("Wunsch nach ähnlicher Größe");
  if (willAehnlich && sd === 0) gruende.push("Ähnlich groß, genau was du dir wünschst");
  if (beideHundevertraeglich) gruende.push("Beide mögen andere Hunde");
  else if (vertraeglichGemeinsam.length) gruende.push("Gemeinsam: " + vertraeglichGemeinsam.slice(0, 2).map((v) => L(VERTRAEGLICH, v)).join(" und "));
  else if (seineV.includes("andere_hunde")) gruende.push("Verträglich mit anderen Hunden");

  // Umgangsform: „Braucht Zeit zum Warmwerden" ist ein Schutzsignal, kein Merkmal.
  // Es lenkt die Auswahl, statt nur auf der Karte zu stehen. Der Wert wird IMMER
  // addiert (auch neutral), sonst hätten Karten verschieden große Nenner und die
  // Prozente wären untereinander nicht vergleichbar.
  const erVorsichtig = seineV.includes("vorsichtig");
  // Stürmisch/ruhig für BEIDE Seiten: die Warnung hing nur an MEINEM Chip - der
  // Halter eines Raufers sah bei einem „Braucht Zeit"-Hund keinerlei Hinweis und
  // sogar „auf Augenhöhe beim Toben" (Rückkehr-Fund HOCH: die Warnung existierte
  // nur auf dem Bildschirm dessen, der sie schon kennt).
  const erStuermisch = (ENERGY_RANK[k.energie] ?? 1) >= 2 || (k.spiel || []).includes("raufen");
  const ichStuermisch = (ENERGY_RANK[ich.energie] ?? 1) >= 2 || (ich.spiel || []).includes("raufen");
  const erRuhig = (ENERGY_RANK[k.energie] ?? 1) <= 1 && !(k.spiel || []).includes("raufen");
  const ichRuhig = (ENERGY_RANK[ich.energie] ?? 1) <= 1 && !(ich.spiel || []).includes("raufen");
  // Symmetrisch: es zählt die Paarung. Vorsicht auf einer Seite + Sturm auf der
  // anderen ist der schlechteste Fall - egal, wer von beiden „ich" ist.
  const stuermisch = erStuermisch;   // fürs Deck-Sortieren aus meiner Sicht (bleibt für Hinweise unten)
  const umgang = (ichVorsichtig && erVorsichtig) ? 1
    : (ichVorsichtig && erStuermisch) || (erVorsichtig && ichStuermisch) ? 0
    : (ichVorsichtig && erRuhig) || (erVorsichtig && ichRuhig) ? 0.9
    : (ichVorsichtig || erVorsichtig) ? 0.45
    : 0.75;
  p += umgang * 14; max += 14;
  teil("Umgang beim Kennenlernen");
  if (ichVorsichtig && erVorsichtig) gruende.push("Beide brauchen Zeit zum Warmwerden, kein Druck von beiden Seiten");
  else if (ichVorsichtig && erRuhig) gruende.push("Ruhiges Gegenüber: gut für einen Hund, der Zeit braucht");
  else if (erVorsichtig && ichRuhig) gruende.push(`${k.hund} braucht Zeit zum Warmwerden, euer ruhiges Tempo hilft dabei`);

  // Lebensphase: ein fünf Monate alter Welpe und ein erwachsener Kraftpaket-Rüde
  // sind kein 100-%-Match, egal wie gut Größe und Energie rechnerisch passen.
  // Das Alter stand im Profil, floss aber in keine einzige Zeile der Rechnung ein.
  const phase = (a) => { const z = Number(a); return !Number.isFinite(z) ? "erwachsen" : z < 1 ? "welpe" : z >= 9 ? "senior" : "erwachsen"; };
  const meinePhase = phase(ich.alter), seinePhase = phase(k.alter);
  const phasenWert = meinePhase === seinePhase ? 1
    : (meinePhase === "welpe" || seinePhase === "welpe")
      ? ((meinePhase === "senior" || seinePhase === "senior") ? 0.35 : (stuermisch ? 0.3 : 0.6))
      : 0.7;
  p += phasenWert * 10; max += 10;
  teil("Lebensphase");
  if (meinePhase === seinePhase && meinePhase === "welpe") gruende.push("Zwei Welpen, gleiches Lerntempo");
  else if (meinePhase === seinePhase && meinePhase === "senior") gruende.push("Beide im gemütlichen Alter");
  // Nähe aus der ECHTEN Entfernung statt aus binären Zonen - sonst widersprach der
  // Grund („Gleiche Ecke der Stadt") der km-Zahl auf derselben Karte.
  const km = distanzKm(k.viertel, ich.viertel);
  const naehe = km == null ? 0.5 : Math.max(0, Math.min(1, 1 - km / 4));
  p += naehe * 12; max += 12;
  teil("Nähe");
  if (k.viertel === ich.viertel) gruende.push("Gleiches Viertel: kurzer Weg zur Wiese");
  // „ca." gehört hierher wie an jede andere Viertel-Entfernung: der Wert ist eine
  // Luftlinie zwischen zwei Viertel-Mittelpunkten, keine gemessene Strecke. Der
  // Über-Text verspricht ausdrücklich, dass ÜBERALL „ca." davorsteht - an dieser
  // einen Stelle stimmte das nicht (die Karten-Meta über fmtKm war immer korrekt).
  else if (km != null && km <= 2) gruende.push("Nur ca. " + String(km).replace(".", ",") + " km auseinander");
  // „Flexibel" ist ein Joker, kein Zeitfenster: fünf Beispiel-Profile führen nur
  // diesen Wert und verloren dadurch gegen jeden (Flotten-Fund).
  const flexibel = k.zeiten.includes("flexibel") || (ich.zeiten || []).includes("flexibel");
  const zeiten = k.zeiten.filter((z) => z !== "flexibel" && ich.zeiten.includes(z));
  p += (zeiten.length || flexibel ? 1 : ich.zeiten.length ? 0.5 : 0.5) * 10; max += 10;
  teil("Gassi-Zeiten");
  if (zeiten.length) gruende.push("Zur gleichen Zeit unterwegs (" + zeiten.slice(0, 2).map((z) => L(ZEITEN, z).toLowerCase()).join(", ") + ")");
  else if (flexibel) gruende.push("Zeitlich flexibel, das findet sich");
  // Sicherheits-Hinweis SEPARAT anhängen statt in den Gründen mitzählen - sonst
  // schnitt slice(0,4) ihn genau bei den besten Matches weg (Flotten-Fund: je mehr
  // Gründe, desto eher fehlte ausgerechnet die Leinen-Warnung).
  const ergebnis = gruende.slice(0, 3);

  // Temperament und Größe: die App hatte GENAU EINEN Warn-Kanal (Kastration) und
  // schwieg ausgerechnet bei dem Risiko, das real ist. Schlimmer noch: bei
  // maximalem Energieabstand stand als Grund „Gleiche Größenklasse - auf Augenhöhe
  // beim Toben" auf der Karte. Ein Angsthund bekam die Gefahr als Passungsgrund
  // verkauft. Wenn die App bei „unkastriert" laut wird und hier schweigt, weiß
  // niemand mehr, was ihr Schweigen bedeutet.
  if (ichVorsichtig && erStuermisch)
    ergebnis.push(`Hinweis: ${k.hund} ist temperamentvoll unterwegs: bei einem Hund, der Zeit braucht, das erste Treffen ruhig und an der Leine beginnen`);
  else if (erVorsichtig && ichStuermisch)
    ergebnis.push(`Hinweis: ${k.hund} braucht Zeit zum Warmwerden: lasst ${ich.hund} das erste Treffen an der Leine beginnen und gebt ${k.hund} Raum`);
  else if (ed === 2)
    ergebnis.push(`Hinweis: sehr unterschiedliches Tempo (${L(ENERGIEN, ich.energie).toLowerCase()} und ${L(ENERGIEN, k.energie).toLowerCase()}): plant lieber einen ruhigen Spaziergang als eine Tobe-Runde`);
  if (sd >= 2)
    ergebnis.push(`Hinweis: deutlicher Größenunterschied (${L(GROESSEN, ich.groesse)} und ${L(GROESSEN, k.groesse)}): beim ersten Treffen aufeinander aufpassen`);
  // Nur wo er etwas sagt: auf allen 30 Karten stand derselbe Welpen-Satz - ein
  // Hinweis, der immer da ist, wird überlesen (Rückkehr-Fund: Fix übertreibt).
  // Beim ruhigen, gleich großen Erwachsenen ist ein Welpe kein Risiko.
  if ((meinePhase === "welpe") !== (seinePhase === "welpe")) {
    const drueben = meinePhase === "welpe" ? { stuermisch: erStuermisch, gross: sd >= 2 } : { stuermisch: ichStuermisch, gross: sd >= 2 };
    if (drueben.stuermisch || drueben.gross)
      ergebnis.push(meinePhase === "welpe"
        // Der fremde Hund wurde benannt, der eigene nicht - ausgerechnet in dem
        // Satz, der vor einer Gefahr warnt, und auf einem Schirm, auf dem der Name
        // zwei Zeilen höher steht (Zielnutzer-Fund Sonja, 25.08.).
        ? `Hinweis: ${k.hund} ist ${drueben.stuermisch ? "temperamentvoll" : "deutlich größer"} und ${ich.hund} noch ein Welpe: kurze, ruhige Begegnungen, ${ich.hund} darf jederzeit raus`
        : `Hinweis: ${k.hund} ist noch ein Welpe: ${ich.hund} sollte das erste Treffen an der Leine beginnen`);
  }

  // Der Hinweis hing allein am Geschlecht des Gegenübers - ausgerechnet die
  // Kombination unkastrierter Rüde + unkastrierte Hündin (Läufigkeit!) fiel
  // deshalb durch (Flotten-Fund). Jetzt zählt die Paarung, nicht eine Seite.
  if (k.kastriert === 0) {
    const beideOffen = ich.kastriert === "nein" && ich.hundGeschlecht;
    if (beideOffen && ich.hundGeschlecht === "ruede" && k.geschlecht === "ruede")
      ergebnis.push("Hinweis: zwei unkastrierte Rüden: erstes Treffen unbedingt an der Leine");
    else if (beideOffen && ich.hundGeschlecht !== k.geschlecht)
      ergebnis.push("Hinweis: beide unkastriert, Rüde und Hündin: plant das erste Treffen an der Leine und denkt an die Läufigkeit");
    else if (beideOffen)
      ergebnis.push("Hinweis: beide unkastrierte Hündinnen: erstes Treffen ruhig an der Leine beginnen");
    else
      ergebnis.push(`Hinweis: ${k.geschlecht === "huendin" ? "unkastrierte Hündin" : "unkastrierter Rüde"}: erstes Treffen an der Leine anfangen`);
  }
  return { score: Math.round((p / max) * 100), gruende: ergebnis, teile };
}

// ---------- Werkzeug ----------
const $ = (sel) => document.querySelector(sel);
const el = (h) => { const d = document.createElement("div"); d.innerHTML = h.trim(); return d.firstElementChild; };
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;" }[c]));
// Alters-Anzeige deutsch: 0.5 heißt bei uns 0,5.
// Ein Hundealter ist eine Zahl mit höchstens einer Nachkommastelle. „1e-7" stand
// wörtlich auf der Profilkarte („Balu (1e-7) & Felix (34)"), weil String(a) die
// Eingabe roh durchreichte; auch „0,001" kam durch (das wären acht Stunden).
// Der Skeptiker hat den Fund zu Recht heruntergestuft - die Grenze 0-25 gibt es -,
// aber was die Karte zeigt, muss trotzdem ein Alter sein (30.08.).
// NUR FÜRS ANZEIGEN. Wer sie ins Eingabefeld zurückschreibt, macht aus „0,5" den
// Text „unter 1" - und die Pflichtfeld-Prüfung lehnt ihn ab mit „Es fehlt noch:
// das Alter", obwohl das Feld sichtbar gefüllt ist. Damit konnte niemand mit einem
// Welpen sein Profil je wieder speichern (Rückkehr-Fund, 30.08.).
const fmtAlter = (a) => {
  // Aus dem Konto kommen ganze, abgerundete Jahre (backend.js): 0 heißt dort „unter einem Jahr“, fehlt die Angabe, steht „?“.
  if (a == null || a === "") return "?";
  const z = Number(a);
  if (!Number.isFinite(z)) return "?";
  if (z >= 0 && z < 1) return "unter 1";
  return String(Math.round(z * 10) / 10).replace(".", ",");
};
const paarName = (k) => `${k.hund} (${fmtAlter(k.alter)}) & ${k.halter}${k.halterAlter ? ` (${k.halterAlter})` : ""}`;
// Lange Hundenamen sprengen sonst die Aktions-Buttons (30 Zeichen sind erlaubt).
const kurzName = (n) => (n && n.length > 14) ? n.slice(0, 13) + "…" : n;
// Beispiel-Profile korrekt ansprechen: Hündinnen sind nicht "er" (Flotten-Fund).
const erSie = (k) => k.geschlecht === "huendin" ? "sie" : "er";
// Pfote als Inline-SVG - das DESIGNSHEET verbietet Emojis im UI, und der
// Profil-Avatar war das einzige (🐾), ausgerechnet im Regelfall „kein Foto".
const PFOTE_SVG = `<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="var(--ink2)" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="5.4" cy="10.6" rx="1.9" ry="2.4"/><ellipse cx="9.8" cy="7.4" rx="2" ry="2.5"/><ellipse cx="14.6" cy="7.4" rx="2" ry="2.5"/><ellipse cx="18.9" cy="10.6" rx="1.9" ry="2.4"/><path d="M12.2 11.6c-2.9 0-5.5 2.3-5.5 5 0 1.9 1.5 3.2 3.3 3.2 1 0 1.5-.4 2.2-.4s1.2.4 2.2.4c1.8 0 3.3-1.3 3.3-3.2 0-2.7-2.6-5-5.5-5z"/></svg>`;
let bandTimer = null;
// Das Band liegt bewusst OBEN (unten lag es auf dem iPhone SE genau auf
// „Weiterschnüffeln" und erzeugte damit die Fehltipps, die es heilt). Oben lief es
// aber quer durch die BEISPIEL-Marke und die Passungs-Plakette der Karte: nach
// jedem Weiterschnüffeln, acht Sekunden lang, auf dem meistbenutzten Bildschirm -
// vom Etikett blieb „BEISPI" (Zielnutzer-Fund Kollateralprüfung, 25.08.).
// Deshalb GEMESSEN statt geraten: unter die Kartenkopfzeile, wenn es eine gibt.
// Ein fester Abstand wäre wieder falsch, sobald das Willkommensband oder eine
// größere Systemschrift die Karte verschiebt.
function bandSetzen(b) {
  // GANZ NACH VORN, nicht ans Ende. Das Band steht position:fixed, seine Lage im
  // Dokument aendert am Bild nichts - wohl aber an der Tab-Reihenfolge. Am Ende von
  // body angehaengt war der Rueckweg „Zurueckholen" per Tastatur erst nach der
  // ganzen Seite erreichbar, und er verschwindet nach 8 Sekunden: praktisch also
  // gar nicht (Zielnutzer-Fund 06.09.). Vorn ist er der erste Tab-Stopp.
  document.body.insertBefore(b, document.body.firstChild);
  const karte = document.querySelector(".swipe");
  if (!karte) return;
  // Der Anker sind die beiden Plaketten oben auf dem Foto. Das Foto ist seit dem
  // Ein-Screen-Umbau (16.10.2026) die ganze Karte: als Anker legte das Band sich
  // ans untere Ende, auf Name und Knöpfe. Name und Rasse stehen unten, das Band
  // sitzt direkt unter der Kopfreihe und lässt sie frei.
  const oben = [karte.querySelector(".badge"), karte.querySelector(".beispiel")]
    .filter(Boolean).map((e) => e.getBoundingClientRect().bottom);
  if (!oben.length) return;
  const unten = Math.max(...oben) + 8;
  // Nur nach UNTEN korrigieren: liegt die Kopfzeile ohnehin tiefer als das Band,
  // bleibt der Standardplatz - sonst würde das Band ins Nichts wandern.
  if (unten > b.getBoundingClientRect().top) b.style.top = Math.round(unten) + "px";
}
function statusBand(text) {
  document.querySelectorAll(".status-band").forEach((x) => x.remove());
  const b = el(`<p class="status-band" role="status">${esc(text)}</p>`);
  bandSetzen(b);
  // Ein Tipp nimmt das Band weg (Design-Durchgang 15.12.2026: „Dein Profil liegt jetzt im Konto.“ lag fünf Sekunden über Foto und Logo).
  b.addEventListener("click", () => b.remove());
  if (bandTimer) clearTimeout(bandTimer);
  bandTimer = setTimeout(() => b.remove(), 5000);
}
// Wie statusBand, aber mit einem Weg zurück. Ein Fehltipp beim Wischen war bisher
// endgültig: das Profil war für den Tag weg, ohne Rückfrage und ohne Rückweg.
// Und ein Doppeltipp verwarf sogar ZWEI Profile - der Schutz hing an der Karte,
// die beim Neuaufbau ohnehin ersetzt wird, und konnte deshalb nie greifen
// (gemessen bei 0, 60, 150 und 300 ms Abstand: immer zwei).
// Meldung, die den nächsten Tabwechsel überleben soll (siehe wechsle()).
let bandNachWechsel = null;
function statusBandMitZurueck(text, knopftext, tun) {
  document.querySelectorAll(".status-band").forEach((x) => x.remove());
  const b = el(`<p class="status-band" role="status">${esc(text)}
    <button type="button" class="band-zurueck">${esc(knopftext)}</button></p>`);
  bandSetzen(b);
  const knopf = b.querySelector(".band-zurueck");
  // Auch die BENUTZUNG des Rueckwegs darf nicht auf BODY enden: der Streifen
  // entfernt sich selbst, und mit ihm der Knopf, auf dem der Fokus stand.
  knopf.onclick = () => { b.remove(); tun(); fokusNach("#a-nein"); };
  // Den Fokus HERGEBEN, wenn ihn gerade niemand haelt. Der Browser setzt Tab dort
  // fort, wo zuletzt geklickt wurde - die Lage im Dokument half deshalb nicht: der
  // Rueckweg lag elf Tab-Schritte entfernt und verfaellt nach acht Sekunden, war
  // per Tastatur also praktisch nicht erreichbar (Zielnutzer-Fund 06.09.). Steht
  // der Fokus dagegen auf BODY - nach einem Wisch der Normalfall -, gehoert er
  // hierher. Wer gerade woanders navigiert, wird NICHT unterbrochen.
  const leer = typeof document !== "undefined"
    && (!document.activeElement || document.activeElement === document.body);
  if (leer && knopf.focus) knopf.focus({ preventScroll: true });
  if (bandTimer) clearTimeout(bandTimer);
  // Länger als das stille Band: hier muss man noch reagieren können. Und wenn die
  // Frist ablaeuft, waehrend der Fokus auf dem Knopf steht, faellt er sonst still
  // auf BODY - der Streifen loescht sich selbst unter dem Finger weg
  // (Zielnutzer-Fund 06.09.). Dasselbe Muster wie bei den Zoom-Knoepfen.
  bandTimer = setTimeout(() => {
    const hatte = typeof document !== "undefined" && document.activeElement === knopf;
    b.remove();
    if (hatte) fokusNach("#a-nein");
  }, 8000);
}
// Escape schließt Overlays zuverlässig: der Handler hängt am Dokument und geht
// mit dem Overlay wieder weg (ein Handler am Overlay selbst verpasst jeden
// Tastendruck, sobald der Fokus im body liegt).
function escFalle(overlay, zu) {
  const h = (e) => { if (e.key === "Escape") { document.removeEventListener("keydown", h); zu(); } };
  document.addEventListener("keydown", h);
  new MutationObserver((_, b) => {
    if (!document.body.contains(overlay)) { document.removeEventListener("keydown", h); b.disconnect(); }
  }).observe(document.body, { childList: true });
}
// Jede Chip-Gruppe braucht einen NAMEN. Als role="group" ohne Beschriftung war sie
// im Barrierefreiheits-Baum eine namenlose Gruppe: neun davon im Onboarding, und
// wer hineinspringt, weiss nicht, worum es geht (Zielnutzer-Fund 06.09.).
const CHIP_FRAGE = { groesse: "Größenklasse", energie: "Wie viel Dampf?",
  spiel: "Spielt am liebsten", vertraeglich: "Verträglich mit", zeiten: "Wann unterwegs",
  kastriert: "Kastriert", dwtage: "Tage", dwzeiten: "Zeit", swstadt: "Stadt", swviertel: "Viertel", kstadt: "Stadt", kviertel: "Viertel", gassiroute: "Runde wählen", gassizeit: "Wann?", gassibudget: "Wie viel Zeit?" };
function chipGruppe(name, optionen, gewaehlt, mehrfach) {
  const frage = CHIP_FRAGE[name] || name;
  return `<div data-chips="${name}" role="group" aria-label="${esc(frage)}">` + optionen.map(([w, l]) =>
    `<button type="button" class="chip ${gewaehlt.includes(w) ? "chip-on" : ""}" aria-pressed="${gewaehlt.includes(w)}" data-wert="${w}">${esc(l)}</button>`).join("") + `</div>`;
}
function chipsLesen(wurzel, name) {
  return [...wurzel.querySelectorAll(`[data-chips="${name}"] .chip-on`)].map((c) => c.dataset.wert);
}
// Fehler freundlich UND präzise: erstes Problemfeld markieren + ansteuern. Auch
// Chip-Gruppen (Flotten-Fund: fehlende Größenklasse wurde weder markiert noch
// angesteuert - der Fehlertext stand da, das Feld blieb unsichtbar weiter oben).
// probleme: [selektor, text, art] - art "passt" heißt: der Wert steht da, liegt nur
// außerhalb der Grenze. „Es fehlt noch: dein Alter" schickte den Nutzer sonst auf
// die Suche nach einem leeren Feld, obwohl 17 drinstand (Flotten-Fund).
// Markierung eines Feldes entfernen, sobald der Nutzer es anfasst.
function fehlerRaeumen(el2) {
  const feld = el2 && el2.closest && el2.closest(".feld"); if (!feld) return;
  feld.classList.remove("zeigt-fehler");
  feld.querySelectorAll(".feld-fehler").forEach((x) => x.remove());
  // Auch den roten Sammeltext oben: er zählte weiter Lücken auf, die der Nutzer
  // sichtbar gefüllt hatte. Er verschwindet, sobald kein Feld mehr markiert ist.
  const m2 = $("main"), sammel = $("#f-fehler");
  if (sammel && m2 && !m2.querySelector(".feld.zeigt-fehler")) { sammel.textContent = ""; sammel.style.display = "none"; }
}
function fehlerZeigen(m, probleme) {
  const f = $("#f-fehler"); f.style.display = "";
  const fehlt = probleme.filter((p) => p[2] !== "passt").map((p) => p[1]);
  const passt = probleme.filter((p) => p[2] === "passt").map((p) => p[1]);
  f.textContent = [fehlt.length ? "Fast! Es fehlt noch: " + fehlt.join(", ") + "." : "Fast!",
    passt.length ? passt.join(" ") : ""].filter(Boolean).join(" ");
  m.querySelectorAll(".feld").forEach((x) => x.classList.remove("zeigt-fehler"));
  m.querySelectorAll(".feld-fehler").forEach((x) => x.remove());
  const erstes = probleme.find((p) => p[0]);
  if (!erstes) return;
  const ziel = $(erstes[0]); if (!ziel) return;
  const feld = ziel.closest(".feld"); if (feld) feld.classList.add("zeigt-fehler");
  // Auch an einem Textfeld steht der Grund als roter Satz direkt darunter (Design-Durchgang 15.12.2026: leer abgeschickt sprang nur der
  // Fokus ins erste Feld, ohne sichtbaren Satz). fehlerRaeumen nimmt ihn weg, sobald das Feld angefasst wird.
  if (feld && ziel.matches("input,textarea") && ziel.type !== "file") feld.appendChild(el(`<p class="fehler feld-fehler" style="margin:7px 0 0">Hier fehlt noch ${esc(erstes[1])}.</p>`));
  // Das Datei-Feld ist unsichtbar (der Knopf ist sein Label): Fokus darauf zeigte nichts. Wie bei Chips den Grund daneben schreiben.
  if (ziel.matches("input,textarea") && ziel.type !== "file") { ziel.focus(); return; }
  // Chip-Gruppe: markieren, ansteuern UND den Grund direkt daneben schreiben - der
  // gemeinsame Fehlertext stand beim Scrollen 484 px unter der Falz (Flotten-Fund).
  const chip = ziel.type === "file" ? ziel : ziel.querySelector(".chip"); if (chip) chip.focus();
  if (feld) feld.appendChild(el(`<p class="fehler feld-fehler" style="margin:7px 0 0">Hier fehlt noch ${esc(erstes[1])}.</p>`));
  ziel.scrollIntoView({ block: "center" });
}
function chipsVerdrahten(wurzel, mehrfachNamen, abwaehlbarNamen = []) {
  wurzel.querySelectorAll("[data-chips]").forEach((g) => {
    const mehrfach = mehrfachNamen.includes(g.dataset.chips);
    // Optionale Einfach-Felder (Geschlecht, Kastriert) müssen sich wieder LEEREN
    // lassen - sonst ist ein versehentliches "Ja" für immer im Profil (Flotten-Fund).
    const abwaehlbar = abwaehlbarNamen.includes(g.dataset.chips);
    g.addEventListener("click", (e) => {
      const c = e.target.closest(".chip"); if (!c) return;
      // Die Fehlermarkierung dieses Feldes räumen - sie widersprach sonst der
      // gerade getroffenen Auswahl direkt daneben (Flotten-Fund).
      const feld = g.closest(".feld");
      if (feld) { feld.classList.remove("zeigt-fehler"); feld.querySelectorAll(".feld-fehler").forEach((x) => x.remove()); }
      const warAn = c.classList.contains("chip-on");
      if (!mehrfach) g.querySelectorAll(".chip").forEach((x) => { x.classList.remove("chip-on"); x.setAttribute("aria-pressed", "false"); });
      // Pflichtfelder bleiben gesetzt (ein leeres Feld bringt niemandem etwas),
      // abwählbare gehen bei erneutem Tap aus.
      if (mehrfach) c.classList.toggle("chip-on");
      else if (!(warAn && abwaehlbar)) c.classList.add("chip-on");
      c.setAttribute("aria-pressed", String(c.classList.contains("chip-on")));
    });
  });
}

// ---------- Onboarding ----------
// §3.3 der Investoren-Vorgabe: "jederzeit abbrechbar mit Speicherung". Der Entwurf
// lebt unter eigenem Key und wird bei jeder Eingabe fortgeschrieben; nach dem
// Abschluss (und beim Zurücksetzen) verschwindet er.
const ENTWURF_KEY = "roodle-app-entwurf";
// Zeitstempel mitschreiben: ein angefangenes BEARBEITEN wird beim nächsten Start
// fortgesetzt (§3.3 gilt auch dort), aber nur für einen halben Tag - ein Entwurf
// von letzter Woche soll die App nicht kapern.
const entwurfSichern = (d) => { try { localStorage.setItem(ENTWURF_KEY, JSON.stringify({ ...d, _zeit: Date.now() })); } catch { /* voll */ } };
let obListener = null; // AbortController der aktuell gerenderten Onboarding-Ansicht
const entwurfLaden = () => { try { const d = JSON.parse(localStorage.getItem(ENTWURF_KEY) || "null"); return d && typeof d === "object" ? d : null; } catch { return null; } };
const entwurfLoeschen = () => { try { localStorage.removeItem(ENTWURF_KEY); } catch { /* egal */ } };

// Foto wählen mit ruhiger Rückmeldung (Vorgang „Foto-Upload mit ruhiger Rückmeldung“, 14.11.2026): Bevor eine Datei gelesen wird,
// sagt ein Satz, warum sie nicht geht, statt dass sie still verschwindet oder ein riesiges Bild den Speicher des Geräts sprengt.
// Leer heißt: lesen. Nennt der Browser keinen Typ, wird gelesen; scheitert das, gilt FOTO_NICHT_LESBAR. Das bisherige Foto bleibt immer.
const FOTO_MAX_MB = 25;
const FOTO_NICHT_LESBAR = "Dieses Bild konnten wir nicht öffnen. Probier ein anderes (JPG oder PNG).";
function fotoGrund(datei) {
  if (!datei || !(datei.size > 0)) return "Diese Datei ist leer. Probier ein anderes Foto.";
  if (datei.type && !/^image\//i.test(datei.type)) return "Diese Datei ist kein Bild. Wähl ein Foto (JPG oder PNG).";
  if (datei.size > FOTO_MAX_MB * 1024 * 1024) return "Dieses Bild ist größer als 25 MB. Wähl ein kleineres Foto.";
  return "";
}
// Hundefotos: bis zu 5, mehrere in einem Zug wählbar, jedes einzeln entfernbar (19.10.2026).
// Die Zahl „n von 5" ist eine Auskunft, kein Ziel. Das letzte Foto bleibt: das Hundefoto ist Pflicht.
const fotoLesen = (datei) => new Promise((ok) => {
  const leser = new FileReader();
  leser.onerror = () => ok(null);
  leser.onload = () => {
    const img = new Image();
    img.onerror = () => ok(null);
    img.onload = () => {
      const c = document.createElement("canvas");
      const sk = Math.min(1, 512 / Math.max(img.width, img.height));
      c.width = Math.max(1, Math.round(img.width * sk)); c.height = Math.max(1, Math.round(img.height * sk));
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      ok(c.toDataURL("image/jpeg", 0.8));
    };
    img.src = leser.result;
  };
  leser.readAsDataURL(datei);
});
// Dasselbe Raster für Hund und Halter (23.10.2026). `wer` benennt die Fotos in Beschriftungen; `pflicht` heißt:
// das letzte Foto bleibt (Hund). Beim Halter ist das Foto freiwillig, dort lässt sich auch das letzte entfernen.
// „Als Titelbild" schiebt ein Foto an die erste Stelle; kein Wischen, keine Bewertung.
const hundFotosHtml = (liste, wer = "Hundefoto") => liste.length
  ? `<div style="display:flex;flex-wrap:wrap;gap:10px">${liste.map((f, i) => `<span style="position:relative;display:inline-flex;flex-direction:column;align-items:center;gap:4px">
      <img src="${esc(f)}" alt="${esc(wer)} ${i + 1}" style="width:72px;height:72px;border-radius:14px;object-fit:cover;display:block">
      <button type="button" class="chip foto-weg" data-foto-weg="${i}" aria-label="${esc(wer)} ${i + 1} entfernen" style="position:absolute;top:-8px;right:-8px;min-width:28px;min-height:28px;padding:0;line-height:1">×</button>
      ${i > 0 ? `<button type="button" class="chip" data-foto-titel="${i}" aria-label="${esc(wer)} ${i + 1} als Titelbild setzen" style="min-height:28px;padding:2px 8px;font-size:0.75rem">Titelbild</button>` : `<span class="klein">Titelbild</span>`}</span>`).join("")}</div>
    <p class="klein" style="margin:6px 0 0">${liste.length} von ${HUND_FOTOS_MAX} Fotos${liste.length > 1 ? ", das erste ist das Titelbild" : ""}</p>`
  : "";
function hundFotosFeld(wurzel, start, geaendert, opt = {}) {
  const eingabe = opt.eingabe || "f-hundfoto", pflicht = opt.pflicht !== false, wer = opt.wer || "Hundefoto";
  const inp = $("#" + eingabe); if (!inp) return;
  let liste = (start || []).slice(0, HUND_FOTOS_MAX);
  const knopf = document.querySelector('label[for="' + eingabe + '"].datei-knopf');
  const kasten = $("#" + eingabe + "-vorschau");
  const zeichnen = () => {
    kasten.innerHTML = hundFotosHtml(liste, wer);
    if (knopf) {
      knopf.textContent = liste.length ? "Noch Fotos hinzufügen" : "Fotos auswählen";
      knopf.style.display = liste.length >= HUND_FOTOS_MAX ? "none" : "";
    }
  };
  inp.addEventListener("change", async () => {
    const dateien = [...inp.files]; inp.value = "";
    if (!dateien.length) return;
    const frei = HUND_FOTOS_MAX - liste.length;
    const nehmen = dateien.slice(0, Math.max(0, frei));
    // Der erste Grund, aus dem eine Datei nicht dazukam, steht im Satz; die übrigen Dateien kommen trotzdem dazu.
    let grund = "";
    for (const d of nehmen) {
      const nein = fotoGrund(d);
      const f = nein ? null : await fotoLesen(d);
      if (f) liste.push(f); else grund = grund || nein || FOTO_NICHT_LESBAR;
    }
    zeichnen(); geaendert(liste.slice());
    if (dateien.length > frei) statusBand(`Mehr als ${HUND_FOTOS_MAX} Fotos gehen nicht. ${frei > 0 ? `Es sind nur die ersten ${frei} dazugekommen` : "Entferne erst eines"}.`);
    else if (grund) statusBand(grund);
  });
  kasten.addEventListener("click", (e) => {
    const t = e.target.closest("[data-foto-titel]");
    if (t) {
      const i = Number(t.dataset.fotoTitel);
      if (i > 0 && i < liste.length) { liste.unshift(liste.splice(i, 1)[0]); zeichnen(); geaendert(liste.slice()); }
      return;
    }
    const b = e.target.closest("[data-foto-weg]"); if (!b) return;
    if (pflicht && liste.length <= 1) { statusBand("Ein Foto von deinem Hund bleibt Pflicht. Wähle erst ein neues, dann kannst du dieses entfernen."); return; }
    if (!confirm("Foto entfernen?")) return;
    liste.splice(Number(b.dataset.fotoWeg), 1);
    zeichnen(); geaendert(liste.slice());
  });
  zeichnen();
}

// Foto-Upload: lokal verkleinern (512 px, JPEG 0.8) - ein Muster für Hund UND Mensch.
function fotoFeld(inputSel, vorschauSel, setzen, radius) {
  const inp = $(inputSel); if (!inp) return;
  inp.addEventListener("change", () => {
    const datei = inp.files[0]; if (!datei) return;
    // Leer, kein Bild oder über 25 MB: ein Satz mit Grund, gelesen wird nicht, das bisherige Foto bleibt.
    const nein = fotoGrund(datei);
    if (nein) { inp.value = ""; statusBand(nein); return; }
    const leser = new FileReader();
    // HEIC, RAW, 0-Byte-Dateien: das Bild kam nie an, es passierte aber auch
    // nichts - keine Vorschau, keine Meldung, nur der Dateiname im Feld.
    const schiefgegangen = () => { inp.value = ""; statusBand(FOTO_NICHT_LESBAR); };
    leser.onerror = schiefgegangen;
    leser.onload = () => {
      const img = new Image();
      img.onerror = schiefgegangen;
      img.onload = () => {
        const c = document.createElement("canvas");
        const sk = Math.min(1, 512 / Math.max(img.width, img.height));
        c.width = Math.round(img.width * sk); c.height = Math.round(img.height * sk);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        const d = c.toDataURL("image/jpeg", 0.8);
        setzen(d);
        $(vorschauSel).innerHTML = '<img src="' + d + '" alt="Foto" style="width:56px;height:56px;border-radius:' + (radius || "50%") + ';object-fit:cover">';
        // Der Knopf beschriftet sich mit: über einem schon gewählten Foto stünde
        // sonst weiter „Foto auswählen", und der native Dateiname, der das früher
        // sagte, ist jetzt versteckt.
        const knopf = document.querySelector('label[for="' + inputSel.slice(1) + '"].datei-knopf');
        if (knopf) knopf.textContent = "Anderes Foto wählen";
      };
      img.src = leser.result;
    };
    leser.readAsDataURL(datei);
  });
}

// Vor einem leeren Kasten sitzen die meisten still - das ist der Grund, warum
// Hinge Fragen statt Freitext stellt (alte roodle-Roadmap, Punkt 1: „im
// Hunde-Kontext sogar stärker, über den Hund reden ist sozial risikofrei").
// Hier bleibt es EIN Feld: die Chips schreiben nur den Anfang hinein, den Rest
// tippt der Mensch. Kein zweites Pflichtfeld, keine neue Datenspalte.
// Deutscher Genitiv bei Eigennamen: Namen auf s/ß/x/z bekommen nur den
// Apostroph (Lukas' statt Lukass, Max' statt Maxs). Die Regel stand am 25.08.
// nur in den Bio-Anfängen - eine Seite weiter fragte die App „Wer hält Lukass
// Leine?" (Zielnutzer-Fund Sonja). Jetzt gibt es sie einmal, für alle Stellen.
const gen = (name) => {
  const n = String(name || "").trim();
  return n ? (/[sßxz]$/i.test(n) ? n + "'" : n + (EN ? "'s" : "s")) : "";
};

function bioAnfaenge(name) {
  const n = (name || "").trim();
  if (EN) return n ? [`${/[sßxz]$/i.test(n) ? n + "'" : n + "'s"} biggest vice: `, `${n} warms up as soon as `, "Please don't if ", "Loves "]
    : ["Biggest vice: ", "Warms up as soon as ", "Please don't if ", "Loves "];
  // Ohne Namen KEIN erfundener Ersatz: „Sein größtes Laster" landete wörtlich im
  // Feld, wenn jemand den Chip vor dem Namen tippte - und der eingefügte Text ist
  // danach die Eingabe des Menschen und lebt nicht mehr mit. Namenlose Anfänge
  // altern nicht (Zielnutzer-Fund Timo, 25.08.).
  if (!n) return ["Größtes Laster: ", "Taut auf, sobald ", "Bitte nicht, wenn ", "Am liebsten "];
  return [
    `${gen(n)} größtes Laster: `,
    `${n} taut auf, sobald `,
    `Bitte nicht, wenn `,
    `Am liebsten `,
  ];
}

function zeigeOnboarding(schritt = 0, entwurf = {}) {
  const m = $("main");
  document.body.classList.remove("deck-fest");
  // auf-start: nur das Startbild bekommt ab 768 px Breite größere Schrift und eine breitere Spalte (style.css).
  document.body.classList.toggle("auf-start", schritt === 0);
  document.body.classList.remove("reiter-titel");
  // Die Seitenueberschrift wird nur beim Tabwechsel gesetzt - im Onboarding gibt es
  // keinen, und beim Profil-Bearbeiten stand danach noch „Profil" da. Ergebnis: eine
  // LEERE h1 auf den ersten Bildschirmen (Zielnutzer-Funde 06.09.). Eine leere
  // Ueberschrift ist schlimmer als keine: sie steht in der Gliederung und sagt nichts.
  {
    const t = $("#seitentitel");
    if (t) t.textContent = ["Willkommen", "Dein Hund", "Du", "Fast fertig"][schritt] || "Profil anlegen";
  }
  // Die Entwurf-Sammler hängen an #main, das jeden Render überlebt - ohne Abbruch
  // stapeln sie sich und der Schritt-1-Sammler greift auf Schritt 2 ins Leere
  // (TypeError auf null.value; nach „Fertig" könnte ein Tastendruck im Chat sogar
  // den gelöschten Entwurf wiederbeleben). Pro Render ein frisches Signal.
  if (obListener) obListener.abort();
  obListener = new AbortController();
  const obSignal = obListener.signal;
  // Jeder Schritt beginnt oben. Wer in Schritt 1 bis zum Weiter-Knopf gescrollt
  // hatte (scrollY 749), landete in Schritt 2 mitten im Formular - die Überschrift
  // stand 227 px ÜBER dem Bildrand, die erste Pflichtfrage war nicht zu sehen.
  window.scrollTo({ top: 0, behavior: "instant" });
  $("nav.leiste").style.display = "none";
  $("#kopfrechts").textContent = "";
  const stufen = ["", "Dein Hund", "Du"];
  // Beim BEARBEITEN sieht der Bildschirm aus wie ein Neuanfang: die Tab-Leiste
  // ist weg, oben steht „Erst der Hund. Fangen wir bei ihm an." - und es gab
  // keinen Weg zurück. Wer aus Versehen daraufgetippt hat, muss glauben, sein
  // Profil sei gelöscht (Fund aus dem Zielnutzer-Durchlauf, 68-jährige Nutzerin).
  const bearbeiten = !!entwurf._bearbeiten;
  // Aus dem Kurzstart (Profil ohne Hund) legt man das Hundeprofil freiwillig an; auch dort gibt es den Weg zurück.
  const ergaenzen = !!entwurf._ergaenzen && kurzProfil();
  const abbruch = bearbeiten || ergaenzen
    ? `<button type="button" class="ob-abbruch" id="ob-abbruch">Abbrechen</button>`
    : "";
  const punkte = `<div class="stepper" role="group" aria-label="Schritt ${schritt} von 2">${abbruch}${[1, 2].map((i) =>
    `<span class="stufe ${i < schritt ? "fertig" : i === schritt ? "an" : ""}"${i === schritt ? ' aria-current="step"' : ""}>${stufen[i]}</span>`).join('<span class="steg" aria-hidden="true"></span>')}</div>`;

  // Der Ausweg wird nach jedem Render neu verdrahtet - er steht in `punkte`, das
  // in beiden Schritten ausgegeben wird. Nach dem Setzen von innerHTML, deshalb
  // über einen Sammler am dauerhaften #main statt über getElementById direkt.
  m.addEventListener("click", (e) => {
    if (!e.target.closest("#ob-abbruch")) return;
    entwurfLoeschen();
    $("nav.leiste").style.display = "";
    wechsle("profil");
    statusBand(ergaenzen ? "Kein Hundeprofil angelegt. Deine Runden bleiben, wie sie sind." : "Änderungen verworfen. Dein Profil ist unverändert.");
  }, { signal: obSignal });

  if (schritt === 0) {
    // Vorschau (START_VORSCHAU, Tester 23.11.2026): drei Punkte, je ein Zeichen und eine Zeile Text. Jeder Text steht in einem eigenen
    // Element, damit sprache.js ihn ganz übersetzt. Seit Tester 24.11.2026 („Stichpunkte wirken wie Funktionsliste“) trägt jeder Punkt ein
    // eigenes Zeichen, das zu seinem Text passt (data-zeichen nennt es), im Strich der Leiste, aber keines aus der Leiste: Dort stand das
    // Zeichen für Community neben „Runden nach der Zeit“ und das für Profil neben „Hundeprofil“.
    const vorschau = (() => {
      if (!START_VORSCHAU) return "";
      const svg = (inhalt) => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${inhalt}</svg>`;
      const ZEICHEN = {
        uhr: svg(`<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>`),
        pfote: svg(`<circle cx="7" cy="9" r="1.8"/><circle cx="10.5" cy="5.8" r="1.8"/><circle cx="14.5" cy="5.8" r="1.8"/><circle cx="18" cy="9" r="1.8"/><path d="M12.5 11.5c-3 0-5.5 2.6-5.5 5.2 0 1.8 1.4 3 3.1 3 1 0 1.6-.5 2.4-.5s1.4.5 2.4.5c1.7 0 3.1-1.2 3.1-3 0-2.6-2.5-5.2-5.5-5.2z"/>`),
        // Weg (SCHRITT_ZEICHEN): Startpunkt unten links, eine Strecke in zwei Kehren, Zielpunkt oben rechts.
        weg: svg(`<circle cx="5" cy="18.5" r="2"/><path d="M7 18.5h8a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h8"/><circle cx="19" cy="6.5" r="2"/>`),
        // Ortsmarke (START_SCHRITTE_STADT): eine Nadel mit Kreis, für „Wähl deine Stadt.“
        ort: svg(`<path d="M12 21s-6.5-6.2-6.5-11.2a6.5 6.5 0 0 1 13 0C18.5 14.8 12 21 12 21z"/><circle cx="12" cy="9.8" r="2.4"/>`),
        // Hundekopf von der Seite (SCHRITT_ZEICHEN): Stirn, lange Schnauze mit Nase nach rechts, ein Schlappohr hängt hinten herab. Der Hund
        // von vorn (aus) las sich auf dem Gerät wie ein Affengesicht.
        hund: SCHRITT_ZEICHEN
          ? svg(`<path d="M6.5 20.5V11.5C6.5 7.5 9 5 12.5 5c2.6 0 4.2 1.5 4.9 3.6l.6 1.9h2.2c.9 0 1.5.8 1.3 1.6l-.4 1.5c-.3 1-1.1 1.6-2.1 1.6h-3.5L14 17.5v3"/><path d="M10 6.6C8 7.2 7.6 9.5 7.9 12l.4 3c.1 1 1.2 1.4 2 .8 1-.8 1.6-2 1.6-3.4V8"/><circle cx="15" cy="9.8" r=".6" fill="currentColor"/><circle cx="20.9" cy="11.4" r=".7" fill="currentColor"/>`)
          : svg(`<path d="M8 6.5C6 5 3.5 6 3.5 9c0 2 1 3.5 2.5 4"/><path d="M16 6.5C18 5 20.5 6 20.5 9c0 2-1 3.5-2.5 4"/><path d="M7 9.5C7 7 9.2 5.5 12 5.5S17 7 17 9.5V14c0 3-2.2 5.5-5 5.5S7 17 7 14z"/><circle cx="10" cy="11" r=".5"/><circle cx="14" cy="11" r=".5"/><path d="M11 15h2l-1 1.2z"/>`),
        karte: svg(`<path d="M3.5 6.5l5.5-2 6 2 5.5-2v13l-5.5 2-6-2-5.5 2z"/><path d="M9 4.5v13"/><path d="M15 6.5v13"/>`),
        herz: svg(`<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>`),
        sprechblase: svg(`<path d="M6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 3.5V16A2.5 2.5 0 0 1 4 13.5v-7A2.5 2.5 0 0 1 6.5 4z"/><path d="M8.5 10h.01M12 10h.01M15.5 10h.01"/>`),
      };
      // Seit 29.11.2026 (START_SCHRITTE) drei Schritte in der Reihenfolge, in der man die App benutzt. Der zweite Satz der Fassung ohne
      // Nachbarn sagt, was gassiAbschluss nach der Runde wirklich zeigt (Minuten und die aus der Zeit geschätzte Strecke); die App fragt
      // danach nichts ab. Die Nummer steht in einem eigenen Element, damit das Wörterbuch nur den Satz übersetzt.
      const punkte = nachbarnHier()
        ? (START_SCHRITTE
          ? [["karte", "Wähl eine Gassirunde in deiner Stadt, mit Karte."], ["herz", "Entdecke Hunde mit Passung nach Größe, Energie und Spielweise."], ["sprechblase", "Verabrede mit deinen Matches im Chat einen Spieltreff."]]
          : [["karte", "Gassirunden in deiner Stadt mit Karte"], ["herz", "Passung nach Größe, Energie, Spielweise"], ["sprechblase", "Spieltreffs mit deinen Matches im Chat"]])
        : (START_SCHRITTE && START_SCHRITTE_KLAR && START_SCHRITTE_STADT
          ? [["ort", START_SCHRITT_STADT], ["uhr", START_SCHRITT_RUNDE], [SCHRITT_ZEICHEN ? "weg" : "pfote", START_SCHRITT_STRECKE]]
          : START_SCHRITTE && START_SCHRITTE_KLAR
          ? [["uhr", START_SCHRITT_RUNDE], [SCHRITT_ZEICHEN ? "weg" : "pfote", START_SCHRITT_STRECKE], ["hund", kontoAngemeldet() || (ZUSAGE_RUHIG && !GEGENUEBER && SCHLANK) ? START_SCHRITT_PROFIL_KONTO : START_SCHRITT_PROFIL]]
          : START_SCHRITTE
          ? [["uhr", START_EIN_SATZ ? "Sag, wie viel Zeit ihr habt, und sieh passende Runden." : "Wähl eine Runde, die zu eurer Zeit passt."], [SCHRITT_ZEICHEN ? "weg" : "pfote", START_SCHRITT_STRECKE], ["hund", "Leg ein Hundeprofil an, wenn du magst, ohne Konto."]]
          : [["uhr", START_EIN_SATZ ? "Sag, wie viel Zeit ihr habt, und sieh passende Runden" : "Runden nach der Zeit, die ihr habt"], ["pfote", "Gassi starten, danach eine Rückschau"], ["hund", "Hundeprofil freiwillig, ohne Konto"]]);
      const liste = START_SCHRITTE ? "ol" : "ul";
      const klar = START_SCHRITTE && START_SCHRITTE_KLAR && !nachbarnHier();
      return `<${liste} class="ob-start-vorschau${START_SCHRITTE ? " ob-start-schritte" : ""}" data-start-vorschau="${nachbarnHier() ? "nachbarn" : "runden"}"${klar ? " data-klar" : ""}${START_SCHRITTE ? ' role="list"' : ""} aria-label="Was dich erwartet">${punkte.map(([z, t], i) =>
        `<li data-zeichen="${z}"${START_SCHRITTE ? ` data-schritt="${i + 1}"` : ""}><span class="ob-start-zeichen${SCHRITT_ZEICHEN ? " schritt-zeichen" : ""}">${ZEICHEN[z]}</span>${START_SCHRITTE
          ? `<span class="ob-start-satz"><span class="ob-start-nr">${i + 1}.</span> <span>${klar ? schrittBinden(t) : t}</span></span>`
          : `<span>${t}</span>`}</li>`).join("")}</${liste}>`;
    })();
    // Der Knopf sagt, was nach dem Tipp kommt (Tester 24.11.2026): „Runden entdecken“ nur, wo der Tipp über den Kurzstart (Stadtwahl,
    // danach sofort die Runden) zu den Runden führt und es keine Nachbarn gibt. Mit Nachbarn wartet mehr als die Runden, mit Profil oder
    // ohne Kurzstart führt er ins Hundeformular: dort bleibt „Los geht’s“.
    const losRunden = START_KNOPF_RUNDEN && KURZSTART && !GEGENUEBER && !S.profil && !nachbarnHier();
    // Seit 16.12.2026 (START_KNOPF_STADT): Nennt Schritt 1 die Stadtwahl, nennt der Knopf sie auch.
    const losStadt = losRunden && START_KNOPF_STADT && START_SCHRITTE && START_SCHRITTE_KLAR && START_SCHRITTE_STADT;
    const losText = losStadt ? START_KNOPF_STADT : losRunden ? "Runden entdecken" : "Los geht’s";
    // Die Zeile unter dem Knopf (START_SCHRITTE) steht nur bei „Runden entdecken“: Genau dann öffnet der Tipp den Kurzstart (Stadt wählen,
    // „Runden zeigen“, danach die Runden). Bei „Los geht’s“ steht keine Zeile.
    // Seit 10.12.2026 (START_SCHRITTE_STADT) sagt Schritt 1 die Stadtwahl; in der Fassung ohne Nachbarn entfällt die Zeile dann.
    const folgt = START_SCHRITTE && losRunden && !(START_SCHRITTE_STADT && START_SCHRITTE_KLAR && !nachbarnHier());
    // Darunter stand der Schriftzug noch einmal groß, und das Zeichen nahm am Handy fast die halbe Höhe (Tester, 01.11.2026).
    // Seit 23.11.2026 (Tester) trägt hier nur das große Zeichen die Marke: Die Kopfzeilenmarke blendet style.css auf dem
    // Startbild aus (body.auf-start), das Zeichen nimmt höchstens 18 Prozent der Höhe.
    // Tester 10.12.2026 („App-Name fehlt beim ersten Start“): Herz und Leitspruch allein ließen offen, wo man gelandet ist, und das Herz
    // erinnerte an Dating. Jetzt steht die Wortmarke (MARKE, als Text) einmal unter dem Zeichen und über dem Leitspruch, die Kopfzeilenmarke
    // bleibt ausgeblendet. Vorgelesen wird der Name über die Beschriftung des Zeichens, die Wortmarke ist stumm (aria-hidden).
    // Tester 30.11.2026 („Datenschutzhinweis sieht wie Fehlerfeld aus“): Steht im Kasten das Versprechen der schlanken Fassung, ist er eine
    // Zusage: heller Grund, grüner Rand, dunkle halbfette Schrift und ein Schloss links (style.css, Block „Zusage im Startbild“). Das
    // Schloss ist stumm für Vorleseprogramme, der Satz bleibt Wort für Wort derselbe. „Bedienhilfen“ in qa-lauf.mjs misst es.
    // Seit 04.12.2026 (ZUSAGE_RUHIG) ohne Rahmen und ohne Fläche: data-zusage="ruhig" am Kasten.
    const zusage = !GEGENUEBER && SCHLANK && !nachbarnHier();
    // Kompakt (START_KOMPAKT, Tester 10.12.2026): die Zusage unter dem Knopf statt über den Schritten.
    const kompakt = START_KOMPAKT && zusage && START_VORSCHAU && START_SCHRITTE;
    // Ausblick (START_AUSBLICK): nur unter den Schritten der Fassung ohne Nachbarn, kein Listenpunkt.
    // Seit 12.12.2026 (Tester 10.12.2026, „Nachbarn-Versprechen widerspricht ‚alles bleibt lokal‘“) nur mit Gegenüber: In 1.0
    // (GEGENUEBER aus) gibt es weder Entdecken noch Treffs, der Satz versprach also eine Funktion ohne Mechanismus, direkt unter
    // „Ohne Konto, ohne Standort: alles bleibt auf deinem Gerät.“ Mit dem Schalter kommt er von selbst zurück.
    const ausblick = START_AUSBLICK && GEGENUEBER && START_VORSCHAU && START_SCHRITTE && !nachbarnHier();
    // Schaltfläche zum Hundeprofil (START_PROFIL_KNOPF): nur wo Schritt 3 das Hundeprofil ist, also ohne Nachbarn und ohne Gegenüber.
    const profilKnopf = START_PROFIL_KNOPF && START_VORSCHAU && START_SCHRITTE && !GEGENUEBER && !nachbarnHier();
    const hatHund = !!(S.profil && S.profil.hund && !kurzProfil());
    // Profilhinweis (START_SCHRITTE_STADT): der Satz, der bis 07.12.2026 Schritt 3 war, steht unter „Hundeprofil anlegen“ (nicht bei
    // „ansehen“, dann ist der Hund schon da). Dieselbe Regel wie zuvor im Schritt: „bleibt auf deinem Gerät“ nur, wo die Zusage es nicht
    // schon sagt und niemand angemeldet ist.
    const profilSatz = profilKnopf && !hatHund && START_SCHRITTE_STADT && START_SCHRITTE_KLAR
      ? (kontoAngemeldet() || (ZUSAGE_RUHIG && !GEGENUEBER && SCHLANK) ? START_SCHRITT_PROFIL_KONTO : START_SCHRITT_PROFIL) : "";
    // Seit 16.12.2026 (START_PROFIL_FREIWILLIG): „freiwillig“ steht im Link, die Zeile darunter entfällt.
    const profilImLink = START_PROFIL_FREIWILLIG && !!profilSatz;
    const profilHinweis = profilImLink ? "" : profilSatz;
    // Nutzen (START_PROFIL_NUTZEN): nur beim Anlegen, als zweite Zeile in der Schaltfläche, die Beschriftung steht dann in eigenem span.
    // Seit 20.12.2026 (START_PROFIL_LINK): schlichter Link, „freiwillig“ als zweite Zeile statt im Titel und statt des Nutzens.
    const profilNutzen = START_PROFIL_LINK ? (profilImLink ? START_PROFIL_LINK_ZEILE : "")
      : profilImLink && START_PROFIL_NUTZEN ? START_PROFIL_NUTZEN : "";
    const profilBeschriftung = hatHund ? START_PROFIL_ANSEHEN : profilImLink && !START_PROFIL_LINK ? START_PROFIL_ANLEGEN_FREIWILLIG : START_PROFIL_ANLEGEN;
    const profilInhalt = profilNutzen && !hatHund
      ? `<span data-start-profil-text>${profilBeschriftung}</span><span class="ob-start-profil-nutzen" data-start-profil-nutzen>${profilNutzen}</span>`
      : profilBeschriftung;
    m.innerHTML = "";
    // Die Maße stehen als Klassen in style.css (Abschnitt „Startbild“), damit sie ab 768 px Breite wachsen können
    // (Tester, 01.11.2026: am Rechner stand eine schmale Spalte mit 12-px-Schrift und halbleerer Fläche darunter).
    m.appendChild(el(`<div class="ob-schritt ob-start"${kompakt ? " data-kompakt" : ""}>
      <img src="assets/logo.png" alt="${MARKE}: Zwei Hunde formen ein Herz" class="ob-start-logo">
      <p class="disp ob-start-marke" data-start-marke aria-hidden="true">${MARKE}</p>
      <p class="claim ob-start-claim">Finde dein Rudel<span class="punkt">.</span></p>
      <p class="klein ob-start-unter">${GEGENUEBER ? "Die Community für glückliche Hunde und ihre Menschen. Reale Treffen, reale Runden: dein Rudel in deinem Viertel." : START_NUTZEN ? (START_UNTERZEILE_HEUTE_AN && !nachbarnHier() ? START_UNTERZEILE_HEUTE : START_UNTERZEILE) : START_EIN_SATZ ? "Gassirunden für dich und deinen Hund, passend zu eurer Zeit." : "Gassirunden für glückliche Hunde und ihre Menschen."}</p>
      <div class="banner ob-start-kasten"${zusage ? (ZUSAGE_RUHIG ? ' data-zusage="ruhig"' : " data-zusage") : !GEGENUEBER && START_KASTEN_NUTZEN && nachbarnHier() ? " data-start-ruhig" : ""}>
        ${GEGENUEBER
          ? `<b>Das ist echt:</b> Deine Gassirunden sind echt und sofort da. Die Profile zum Kennenlernen
        sind gekennzeichnete Beispiele${S.profil ? ` aus ${esc(stadtName())}` : ""}, echtes Matching mit
        Nachbarn kommt in einer späteren Version. Alles bleibt auf deinem Gerät.`
          // Tester 01.11.2026: Der Kasten stand als fünfzeiliger Block mit vier Aussagen vor dem Knopf. Jetzt zuerst
          // zwei kurze Zeilen mit dem Nutzen, darunter klein je eine Zeile, was noch nicht geht und wo die Daten bleiben.
          // Tester 25.11.2026 (START_KASTEN_NUTZEN): oben der Nutzen in einem Satz, nur der, den diese Fassung hat (nachbarnHier).
          // Tester 29.11.2026 (START_EIN_SATZ): Ohne Nachbarn steht der Nutzen schon unter dem Logo; der Kasten trägt dann nur das Versprechen.
          : `${START_KASTEN_NUTZEN
            ? (nachbarnHier()
              ? `<b data-kasten-kopf="nachbarn">Finde Hunde, die zu deinem passen, und triff dich zum Gassi.</b>`
              : START_EIN_SATZ ? ""
              : `<b data-kasten-kopf="runden">Gassirunden für dich und deinen Hund, passend zu eurer Zeit.</b>`)
            :`<b>Das ist echt:</b> Gassirunden in ${Object.keys(STAEDTE).length} deutschen Städten.<br>Mit Karte, auch ohne Netz.`}
        <span class="klein banner-hinweis">${nachbarnHier()
          // Mit Konto (App und Web-Fassung mit konto.js, 21.10.2026) gibt es Nachbarn schon: Der Satz „kommt in einer späteren
          // Version“ wäre dann falsch. Ohne Konto bleibt er, wie in 1.0. Seit 21.11.2026 nur in der Startstadt (vor der ersten
          // Wahl gilt der Standard München) und für die Prüfadresse; sonst der Satz der schlanken Fassung.
          // Seit 25.11.2026 (START_KASTEN_NUTZEN) sagt die Fassung mit Nachbarn kein „ohne Konto“ mehr, sondern was mit Konto gilt.
          ? (START_KASTEN_NUTZEN
            ? `Mit Konto, ohne Standort: du entscheidest, was andere sehen.<br>Entdecken, Matches und Chats laufen, sobald genug Nachbarn aus deiner Stadt dabei sind.`
            : `Mit einem freiwilligen Konto laufen Entdecken, Matches und Chats, sobald genug Nachbarn aus deiner Stadt dabei sind.<br>Ohne Konto läuft alles lokal, und alles bleibt auf deinem Gerät.`)
          : SCHLANK ? `Ohne Konto, ohne Standort: alles bleibt auf deinem Gerät.`
          : `Nachbarn finden und Hundetreffen kommen in einer späteren Version.<br>Alles bleibt auf deinem Gerät.`}</span>`}
      </div>
      ${vorschau}
      ${ausblick ? (START_AUSBLICK_EINLADEND
        ? `<p class="klein ob-start-ausblick" data-start-ausblick data-einladend>${START_AUSBLICK_ZEICHEN}<span class="ob-start-ausblick-satz" data-ausblick-satz>${START_AUSBLICK_SATZ}</span></p>`
        : `<p class="klein ob-start-ausblick" data-start-ausblick>${START_AUSBLICK_SATZ}</p>`) : ""}
      <button class="btn btn-sun btn-breit ob-start-los" id="los"${folgt ? ' aria-describedby="start-folgt"' : ""}>${losText}</button>
      ${folgt ? `<p class="klein ob-start-folgt" id="start-folgt" data-start-folgt>${startFolgt()}</p>` : ""}
      ${profilKnopf ? `<button type="button" class="ob-start-profil" id="start-profil" data-start-profil="${hatHund ? "ansehen" : "anlegen"}"${START_PROFIL_LINK ? " data-link" : ""}${profilHinweis ? ' aria-describedby="start-profil-hinweis"' : ""}>${profilInhalt}</button>` : ""}
      ${profilHinweis ? `<p class="klein ob-start-folgt ob-start-profil-hinweis" id="start-profil-hinweis" data-start-profil-hinweis>${profilHinweis}</p>` : ""}
      ${DOGWALKER && !S.profil ? `<p class="klein" style="margin:16px 0 6px">Du hast keinen Hund?</p>
      <button class="btn btn-ghost btn-breit" id="dw-start">Dogwalker, ohne Hund</button>` : ""}
    </div>`));
    // Merkmal und Schloss kommen nach dem Einfügen dazu, damit die Zeile des Hinweises im Muster unverändert bleibt.
    const zusageHinweis = zusage ? m.querySelector(".ob-start-kasten .banner-hinweis") : null;
    if (zusageHinweis) {
      zusageHinweis.setAttribute("data-zusage", "");
      zusageHinweis.insertAdjacentHTML("afterbegin", `<svg class="zusage-schloss" data-zusage-zeichen viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="10.5" width="14" height="10.5" rx="2.2"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3"/></svg>`);
    }
    // Kompakt (START_KOMPAKT): Der Kasten mit der Zusage wandert direkt unter „Runden entdecken“, vor die Schaltfläche zum Hundeprofil.
    // Verschoben nach dem Einfügen, damit Wortlaut und Zeilen des Kastens im Muster unverändert bleiben.
    const zusageKasten = kompakt ? m.querySelector(".ob-start-kasten") : null;
    if (zusageKasten && $("#los")) {
      zusageKasten.setAttribute("data-start-zusage", "unten");
      // Seit 20.12.2026 (START_ZUSAGE_FUSS): hinter die Schaltfläche zum Hundeprofil, also unter beide Knöpfe.
      const fussNach = START_ZUSAGE_FUSS ? ($("#start-profil-hinweis") || $("#start-profil")) : null;
      if (fussNach) { zusageKasten.setAttribute("data-zusage-fuss", ""); fussNach.after(zusageKasten); }
      else $("#los").after(zusageKasten);
      if (START_PROFIL_FREIWILLIG && zusageHinweis) zusageEinheit(zusageHinweis);
    }
    $("#los").onclick = () => (KURZSTART && !S.profil ? zeigeKurzstart() : zeigeOnboarding(1, entwurf));
    if ($("#dw-start")) $("#dw-start").onclick = () => zeigeDogwalkerAnmeldung();
    // Ohne Profil das bestehende Hundeformular (Schritt 1, „Zurück“ führt hierher), mit Profil aus dem Kurzstart dasselbe Formular zum
    // Ergänzen (mit Abbrechen), mit gespeichertem Hund der Reiter Profil.
    if ($("#start-profil")) $("#start-profil").onclick = () => {
      if (hatHund) { $("nav.leiste").style.display = ""; S.tab = "profil"; sichern(); starteApp(); }
      else if (kurzProfil()) hundeprofilAnlegen(() => zeigeOnboarding(1, { stadt: S.stadt, viertel: S.profil.viertel || "", _ergaenzen: true }));
      else hundeprofilAnlegen(() => zeigeOnboarding(1, entwurf));
    };
    return;
  }

  if (schritt === 1) {
    m.innerHTML = punkte + `<div class="ob-schritt">
      <h2 class="disp" style="font-size:1.625rem;margin:0 0 2px">${bearbeiten ? "Dein Hund." : "Erst der Hund."}</h2>
      <p class="klein" style="margin:0 0 18px">${bearbeiten
        ? "Ändere, was du möchtest. Alles andere bleibt, wie es ist."
        : "Er ist die bessere Hälfte von euch beiden. Fangen wir bei ihm an."}</p>
      <div class="feld"><label for="f-hund">Wie heißt dein Hund? ${PFLICHT}</label>
        <input id="f-hund" aria-required="true" maxlength="30" value="${esc(entwurf.hund || "")}" placeholder="Balu, Luna, Kartoffel …"></div>
      <div class="feld"><label id="l-hundgeschlecht">Rüde oder Hündin? ${PFLICHT}<span class="optional">(zählt nicht für die Passung, nur für Sicherheitshinweise)</span></label>${chipGruppe("hundgeschlecht", HUND_GESCHLECHT, entwurf.hundGeschlecht ? [entwurf.hundGeschlecht] : [])}</div>
      <div class="feld"><label id="l-kastriert">Kastriert? ${PFLICHT}<span class="optional">(Ehrlichkeit schützt beide Hunde)</span></label>${chipGruppe("kastriert", KASTRIERT, entwurf.kastriert ? [entwurf.kastriert] : [])}</div>
      <div class="feld"><label for="f-hundfoto" id="l-hundfoto">Fotos von deinem Hund ${PFLICHT} <span class="optional">(eines ist Pflicht, bis zu ${HUND_FOTOS_MAX} gehen)</span></label>
        <input type="file" id="f-hundfoto" aria-required="true" accept="image/*" multiple class="datei-echt">
        <label for="f-hundfoto" class="datei-knopf">Fotos auswählen</label>
        <div id="f-hundfoto-vorschau" style="margin-top:6px"></div></div>
      <div class="feld"><label for="f-rasse" id="l-rasse">Rasse oder beste Mischung ${PFLICHT}</label>
        <input id="f-rasse" aria-required="true" maxlength="40" value="${esc(entwurf.rasse || "")}" placeholder="Labrador, Mix, Weltklasse-Promenadenmischung …"></div>
      <div class="feld"><label for="f-geburt" id="l-geburt">Geburtsdatum ${PFLICHT}</label>
        <input type="date" id="f-geburt" aria-required="true" min="${geburtVor(HUND_ALTER_MAX)}" max="${geburtHeute()}" value="${geburtLesen(entwurf.geburt) ? esc(entwurf.geburt) : ""}">
        <p class="klein" style="margin:5px 0 0">Das Alter rechnet ${MARKE} selbst aus. Das Datum bleibt auf diesem Gerät.</p></div>
      <div class="feld"><label id="l-groesse">Größenklasse ${PFLICHT}</label>${chipGruppe("groesse", GROESSEN, entwurf.groesse ? [entwurf.groesse] : [])}</div>
      <div class="feld"><label id="l-energie">Wie viel Dampf? ${PFLICHT}</label>${chipGruppe("energie", ENERGIEN, entwurf.energie ? [entwurf.energie] : [])}</div>
      <div class="feld"><label>Spielt am liebsten … <span class="optional">(so viele du willst)</span></label>${chipGruppe("spiel", SPIEL, entwurf.spiel || [])}
        <input id="f-spielfrei" maxlength="60" aria-label="Spielt am liebsten, in eigenen Worten" value="${esc(entwurf.spielFrei || "")}" placeholder="Oder in eigenen Worten: Frisbee, Verstecken …" style="margin-top:7px"></div>
      <div class="feld"><label>Gut zu wissen <span class="optional">(ehrlich hilft beim Matchen)</span></label>${chipGruppe("vertraeglich", VERTRAEGLICH, entwurf.vertraeglich || [])}</div>
      <div class="feld"><label for="f-hundbio" id="l-hundbio">Was sollte man über ${entwurf.hund ? esc(entwurf.hund) : "deinen Hund"} wissen? <span class="optional">(optional · hier ist Platz für alles, was kein Chip sagt)</span></label>
        <textarea id="f-hundbio" maxlength="200" rows="2" placeholder="z. B. „Braucht einen Moment, dann wird sie weich. Bitte nicht frontal anlaufen.“">${esc(entwurf.hundBio || "")}</textarea>
        <p class="klein" style="margin:8px 0 0">Satz anfangen, dann weiterschreiben:</p>
        <div id="bio-anfaenge" style="margin-top:4px">${bioAnfaenge(entwurf.hund).map((a) => `<button type="button" class="chip" data-bioanfang="${esc(a)}">${esc(a)}</button>`).join("")}</div></div>
      <p class="fehler" id="f-fehler" role="alert" style="display:none"></p>
      <div class="aktionen">
        <button class="btn btn-ghost" id="zurueck">Zurück</button>
        <button class="btn btn-sun" id="weiter">Weiter</button>
      </div>
    </div>`;
    // NUR die echten Mehrfachfelder - Geschlecht und Kastriert sind Entweder-oder
    // (Flotten-Fund HOCH: als Mehrfachauswahl blieben Ja UND Nein gleichzeitig
    // gedrückt, und gespeichert wurde still die DOM-erste Option statt der Korrektur).
    chipsVerdrahten(m, ["spiel", "vertraeglich"], ["hundgeschlecht", "kastriert"]);
    let hundFotosEntwurf = Array.isArray(entwurf.hundFotos) && entwurf.hundFotos.length
      ? entwurf.hundFotos.slice(0, HUND_FOTOS_MAX) : (entwurf.hundFoto ? [entwurf.hundFoto] : []);
    hundFotosFeld(m, hundFotosEntwurf, (liste) => { hundFotosEntwurf = liste; entwurfSichern(sammel1()); });
    // Der kleine Zauber: sobald der Name da ist, redet die Seite den Hund direkt an.
    const nameLebt = () => {
      const n = $("#f-hund").value.trim();
      $("#l-geburt").innerHTML = (n ? `Wann ist ${esc(n)} geboren?` : "Geburtsdatum") + " " + PFLICHT;
      $("#l-energie").innerHTML = (n ? `Wie viel Dampf hat ${esc(n)}?` : "Wie viel Dampf?") + " " + PFLICHT;
      // Bio-Label und Anfangs-Chips reden denselben Hund an. Vorher stand über
      // dem Feld schon „Balu" und im Chip darunter noch „Sein größtes Laster" -
      // die halb lebende Seite ist unangenehmer als eine ganz tote.
      $("#l-hundbio").innerHTML = `Was sollte man über ${n ? esc(n) : "deinen Hund"} wissen? <span class="optional">(optional · hier ist Platz für alles, was kein Chip sagt)</span>`;
      const kasten = $("#bio-anfaenge");
      if (kasten) kasten.innerHTML = bioAnfaenge(n).map((a) => `<button type="button" class="chip" data-bioanfang="${esc(a)}">${esc(a)}</button>`).join("");
      $("#weiter").textContent = n ? `Weiter mit ${kurzName(n)}` : "Weiter";
    };
    $("#f-hund").addEventListener("input", nameLebt);
    nameLebt();
    // Zurück nimmt die AKTUELLEN Feldwerte mit (Flotten-Fund HOCH: das eingefrorene
    // entwurf-Objekt machte Willkommen→wieder rein zum Totalverlust - der erste
    // Tastendruck überschrieb dann auch noch den localStorage-Entwurf mit Leere).
    // Beim Bearbeiten eines bestehenden Profils heißt Zurück ehrlich "Abbrechen".
    if (entwurf._bearbeiten && S.profil) {
      $("#zurueck").textContent = "Abbrechen";
      // Derselbe Knopf, dieselbe Beschriftung, dieselbe Rückmeldung: der obere
      // Ausweg meldete „Änderungen verworfen", der untere tat dasselbe stumm -
      // wer den unteren erwischte, bekam keine Bestätigung, dass sein Profil noch
      // steht (Zielnutzer-Fund Kollateralprüfung, 25.08.).
      $("#zurueck").onclick = () => {
        entwurfLoeschen(); S.tab = "profil"; sichern(); starteApp();
        statusBand("Änderungen verworfen. Dein Profil ist unverändert.");
      };
    } else {
      $("#zurueck").onclick = () => zeigeOnboarding(0, sammel1());
    }
    const sammel1 = () => ({ ...entwurf, schritt: 1,
      hund: $("#f-hund").value.trim(), rasse: $("#f-rasse").value.trim(),
      // Das Datum im Entwurf ist, was im Feld steht; das Alter wird daraus gerechnet und ist null, solange das
      // Datum fehlt, in der Zukunft liegt oder kein Datum ist (nie NaN im Entwurf).
      geburt: $("#f-geburt").value || null,
      alter: geburtAlterJahre($("#f-geburt").value),
      groesse: chipsLesen(m, "groesse")[0] || null, energie: chipsLesen(m, "energie")[0] || null,
      spiel: chipsLesen(m, "spiel"), spielFrei: $("#f-spielfrei") ? $("#f-spielfrei").value.slice(0, 60) : "", vertraeglich: chipsLesen(m, "vertraeglich"),
      hundGeschlecht: chipsLesen(m, "hundgeschlecht")[0] || null,
      kastriert: chipsLesen(m, "kastriert")[0] || null,
      // Bewusst OHNE trim: ein Anfangs-Chip endet auf einem Leerzeichen, und
      // genau dort soll der Cursor nach einem Neustart wieder stehen. Sauber
      // geschnitten wird beim Abschluss, wo der Wert ins Profil geht.
      hundBio: $("#f-hundbio") ? $("#f-hundbio").value.slice(0, 200) : "",
      hundFotos: hundFotosEntwurf, hundFoto: hundFotosEntwurf[0] || null });
    // Delegiert am Kasten, nicht am einzelnen Knopf: nameLebt() baut die Chips
    // bei jedem Tastendruck im Namensfeld neu - Handler am Knopf wären dann weg.
    // Der Kasten liegt näher am Ziel als #main, also läuft dieser Zweig VOR dem
    // Entwurfs-Sammler unten, der das Feld liest.
    const anfangKasten = $("#bio-anfaenge");
    if (anfangKasten) anfangKasten.addEventListener("click", (e) => {
      const b = e.target.closest("[data-bioanfang]");
      const t = $("#f-hundbio");
      if (!b || !t) return;
      // Nur Leerzeichen am Ende weg, keine Absätze: wer zwei Enter getippt hat,
      // will den nächsten Anfang auf einer neuen Zeile (Zielnutzer-Fund Timo).
      const vor = t.value.replace(/[ \t]+$/, "");
      const anfang = b.dataset.bioanfang;
      const neu = vor ? (/\n$/.test(vor) ? vor : vor + " ") + anfang : anfang;
      // Ein Anfang, hinter den nichts mehr passt, ist kein Anfang. 15 Zeichen sind
      // die kürzeste Ergänzung, die noch ein Satz ist („Mülleimer"). Und die
      // Meldung sagt die WAHRE Zahl: vorher stand „200 Zeichen sind voll" über
      // einem Feld mit 152 belegten Zeichen (Zielnutzer-Fund Timo).
      if (neu.length + 15 > 200) {
        statusBand(`Dafür ist kein Platz mehr: von 200 Zeichen sind ${t.value.length} belegt.`);
        // Fokus zurück ins Feld: er klebte sonst auf dem Knopf, und alles
        // Weitergetippte ging ins Leere (Zielnutzer-Fund Timo, schwer).
        t.focus(); t.setSelectionRange(t.value.length, t.value.length);
        return;
      }
      t.value = neu;
      // Cursor hinter den Anfang: es soll sofort weitergetippt werden können.
      t.focus(); t.setSelectionRange(neu.length, neu.length);
    });
    // §3.3 "jederzeit abbrechbar MIT SPEICHERUNG": jede Eingabe landet im Entwurf.
    m.addEventListener("input", (e) => { fehlerRaeumen(e.target); entwurfSichern(sammel1()); }, { signal: obSignal });
    m.addEventListener("click", (e) => { if (e.target.closest(".chip")) entwurfSichern(sammel1()); }, { signal: obSignal });
    // Jeder gerenderte Schritt stempelt sich selbst - sonst warf ein Reload nach
    // "Zurück" den Nutzer wieder nach Schritt 2 (nur Schritt 2 stempelte beim Rendern).
    entwurfSichern(sammel1());
    $("#weiter").onclick = () => {
      const d = sammel1();
      // Freundlich UND präzise: erstes Problemfeld markieren + fokussieren,
      // statt eine nackte Mängelliste auszurollen.
      const probleme = [];
      if (!d.hund) probleme.push(["#f-hund", "der Name"]);
      if (!d.hundGeschlecht) probleme.push(['[data-chips="hundgeschlecht"]', "die Angabe Rüde oder Hündin"]);
      if (!d.kastriert) probleme.push(['[data-chips="kastriert"]', "die Angabe zur Kastration"]);
      if (!d.hundFoto) probleme.push(["#f-hundfoto", "ein Foto"]);
      if (!d.rasse) probleme.push(["#f-rasse", "die Rasse"]);
      if (!d.geburt) probleme.push(["#f-geburt", "das Geburtsdatum"]);
      else if (geburtMonate(d.geburt) === null) probleme.push(["#f-geburt", "Das Geburtsdatum ist kein gültiges Datum oder liegt in der Zukunft. Magst du es nochmal prüfen?", "passt"]);
      else if (!hundGeburtGilt(d.geburt)) probleme.push(["#f-geburt", `Beim Alter erwarten wir 0 bis ${HUND_ALTER_MAX} Jahre. Magst du das Geburtsdatum nochmal prüfen?`, "passt"]);
      if (!d.groesse) probleme.push(['[data-chips="groesse"]', "die Größenklasse"]);
      if (!d.energie) probleme.push(['[data-chips="energie"]', "der Dampf"]);
      if (probleme.length) { fehlerZeigen(m, probleme); return; }
      zeigeOnboarding(2, d);
    };
    return;
  }

  // Schritt 2: Halter - der Hundename aus Schritt 1 trägt durch.
  const hn = esc(entwurf.hund || "deinem Hund");
  // Die Stadtwahl lebt im ENTWURF, nicht im DOM. Sie stand vorher nur als
  // chip-on in der Liste - und die wird beim Tippen im Suchfeld neu gebaut.
  // Ein einziger weiterer Tastendruck nach der Wahl machte sie zunichte, und
  // „Zurück, dann Weiter" ebenso (drei Personas unabhängig, 25.08.).
  let stadtWahl = (entwurf.stadt && STAEDTE[entwurf.stadt]) ? entwurf.stadt : STADT_STANDARD;
  // Schritt 1 wusste im Bearbeiten-Modus, dass hier nur geändert wird - Schritt 2
  // begrüßte weiter zur Erstanmeldung („Und jetzt du.", „Los - Balu wartet").
  // Derselbe Fluss darf nicht auf halber Strecke die Tonlage wechseln
  // (Zielnutzer-Funde Sonja + Kollateralprüfung, 25.08.).
  const aendern = !!(entwurf._bearbeiten && S.profil);
  m.innerHTML = punkte + `<div class="ob-schritt">
    <h2 class="disp" style="font-size:1.625rem;margin:0 0 2px">${aendern ? "Und du." : "Und jetzt du."}</h2>
    <p class="klein" style="margin:0 0 18px">${aendern
      ? "Ändere, was du möchtest. Alles andere bleibt, wie es ist."
      : "Am anderen Ende der Leine steht ein Mensch. Ohne dich läuft hier nichts."}</p>
    <div class="feld"><label for="f-name">Wer hält ${entwurf.hund ? esc(gen(entwurf.hund)) : "deinem Hund die"} Leine? ${PFLICHT}</label>
      <input id="f-name" aria-required="true" maxlength="30" value="${esc(entwurf.name || "")}" placeholder="Dein Vorname reicht"></div>
    <div class="feld"><label for="f-halter-geburt">Dein Geburtsdatum ${PFLICHT}</label>
      <input type="date" id="f-halter-geburt" aria-required="true" min="${geburtVor(HALTER_ALTER_MAX + 1)}" max="${geburtVor(HALTER_ALTER_MIN)}" value="${halterGeburtGilt(entwurf.halterGeburt) ? esc(entwurf.halterGeburt) : ""}">
      <p class="klein" style="margin:5px 0 0">${MARKE} ist ab 18. Auf deiner Karte steht dein Alter, damit sich Gleichaltrige leichter finden, das Datum bleibt auf diesem Gerät.</p></div>
    <div class="feld"><label for="f-foto">Fotos von dir <span class="optional">(bis zu ${HUND_FOTOS_MAX}, kannst du später nachreichen)</span></label>
      <input type="file" id="f-foto" accept="image/*" multiple class="datei-echt">
      <label for="f-foto" class="datei-knopf">Fotos auswählen</label>
      <div id="f-foto-vorschau" style="margin-top:6px"></div></div>
    ${stadtKeys().length > 1 ? `<div class="feld"><label>Deine Stadt ${PFLICHT}</label>
      ${stadtKeys().length > 8 ? `<input id="f-stadtsuche" placeholder="Stadt suchen oder unten tippen" autocomplete="off" autocapitalize="words"
        aria-label="Stadt suchen" style="margin-bottom:7px">` : ""}
      <div id="stadt-liste">${chipGruppe("stadt", stadtAuswahl(entwurf.stadt || STADT_STANDARD, "").map((k) => [k, STAEDTE[k].name]), [entwurf.stadt || STADT_STANDARD])}</div>
      <p class="klein" id="stadt-rest" style="margin:5px 0 0"></p></div>` : ""}
    <div class="feld"><label>Dein Viertel ${PFLICHT}</label><div id="viertel-feld">${chipGruppe("viertel", VIERTEL_VON(entwurf.stadt || STADT_STANDARD).map((v) => [v, v]), entwurf.viertel ? [entwurf.viertel] : [])}</div></div>
    <div class="feld"><label>Wann gehst du meistens los? <span class="optional">(so grob, das hilft beim Verabreden)</span></label>${chipGruppe("zeiten", ZEITEN, entwurf.zeiten || [])}</div>
    <p class="fehler" id="f-fehler" role="alert" style="display:none"></p>
    <p class="klein" data-speichern-abgewiesen role="status" hidden></p>
    <div class="aktionen">
      <button class="btn btn-ghost" id="zurueck">Zurück</button>
      <button class="btn btn-sun" id="fertig">${aendern ? "Speichern" : `Los, ${esc(kurzName(entwurf.hund) || "dein Hund")} wartet`}</button>
    </div>
    <p class="klein" style="text-align:center;margin-top:12px">${aendern
      ? "Änderungen bleiben auf diesem Gerät, wie alles andere auch."
      : nachbarnHier()
      ? `Ohne Konto bleibt dein Profil auf diesem Gerät. ${MARKE} ist ab 18.`
      : `Dein Profil bleibt auf diesem Gerät: kein Konto, kein Server. ${MARKE} ist ab 18.`}</p>
  </div>`;
  chipsVerdrahten(m, ["zeiten"]);
  // Die Viertel gehören zur Stadt: nach einem Stadtwechsel muss die Liste neu
  // gebaut werden - sonst stünde dort das Viertel der vorigen Stadt, und alle
  // Entfernungen wären null. Delegiert am Kasten, weil chipGruppe ihn ersetzt.
  // Suchfeld: filtert die Chips. Die getroffene Wahl überlebt das Filtern, weil
  // sie aus dem Entwurf kommt und nicht aus dem DOM.
  const suchfeld = $("#f-stadtsuche");
  const stadtListe = $("#stadt-liste");
  const stadtRest = $("#stadt-rest");
  const stadtChipsNeu = () => {
    if (!stadtListe) return;
    const suche = suchfeld ? suchfeld.value : "";
    // Seit 14.11.2026 rechnet stadtSuche(), was hier stand; Kurzstart und „Stadt ändern“ fragen dieselbe Funktion.
    // Die Begründungen bleiben hier stehen, weil sie hier gefunden wurden. Findet die Suche nichts, ist der nächstgelegene Nachbar besser als eine
    // leere Fläche - als ANTIPPBARER Chip, nicht nur als Satz. Ein Hinweis, den
    // man nicht anfassen kann, ist auch nur eine Sackgasse mit mehr Worten.
    // BEIDE Wege fragen, nicht einen VOR dem anderen. Der erste Entwurf ließ die
    // Orts-Tabelle gewinnen - und weil es in Rheinland-Pfalz ein Dorf Birlenbach
    // gibt, sagte die App „Birlenbach kennt roodle noch nicht, am nächsten liegt
    // Koblenz", obwohl Birlenbach in ihrer EIGENEN Siegener Stadtteil-Liste steht.
    // 103 Stadtteile waren so verleugnet, und wer den Chip antippte, meldete sich
    // 100 km von zu Hause an (Zielnutzer-Fund Anke, 30.08.). Andersherum hätte
    // Hamburgs Stadtteil „Neustadt" die zwölf gleichnamigen Orte verdrängt. Also
    // sagt die App jetzt, was sie WEISS - notfalls beides.
    const { keys: zeigen, satz } = stadtSuche(stadtWahl, suche);
    stadtListe.innerHTML = chipGruppe("stadt", zeigen.map((k) => [k, STAEDTE[k].name]), [stadtWahl]);
    // NUR die neue Gruppe verdrahten: chipsVerdrahten(m, …) haengt an JEDE
    // Chip-Gruppe unter m einen weiteren Zuhoerer - nach dreimal Tippen im
    // Suchfeld feuerte die Viertel-Wahl dreifach.
    chipsVerdrahten(stadtListe, []);
    // Ehrlich sagen, wie viele nicht zu sehen sind - statt eine vollständige
    // Liste vorzutäuschen.
    if (stadtRest) stadtRest.textContent = satz;
  };
  if (suchfeld) suchfeld.addEventListener("input", () => { stadtChipsNeu(); entwurfSichern(sammel2()); });
  stadtChipsNeu();
  // Nachladen und danach EINMAL neu zeichnen: Wer schneller tippt als das Netz,
  // sähe sonst bis zum nächsten Tastendruck den allgemeinen Satz, obwohl die
  // Antwort inzwischen da ist.
  if (suchfeld) orteLaden().then((ok) => { if (ok && $("#stadt-liste")) stadtChipsNeu(); });
  const stadtFeld = $("#stadt-liste");
  if (stadtFeld) stadtFeld.addEventListener("click", (e) => {
    // Nur auf einen echten Chip reagieren: ein Tipp in die leere Fläche der
    // Liste löschte sonst die Viertel-Wahl (Zielnutzer-Fund, 25.08.).
    const chip = e.target.closest(".chip");
    if (!chip || !chip.dataset.wert) return;
    stadtWahl = chip.dataset.wert;
    setTimeout(() => {
    const gewaehlt = stadtWahl;
    const kasten = $("#viertel-feld");
    if (!kasten) return;
    kasten.innerHTML = chipGruppe("viertel", VIERTEL_VON(gewaehlt).map((v) => [v, v]), []);
    chipsVerdrahten(kasten, []);
    // Der Wechsel LOESCHT die Viertel-Wahl - es sind ja andere Viertel. Sichtbar
    // sieht man die leere Liste, ohne Augen passierte es lautlos, und das Feld ist
    // Pflicht (Zielnutzer-Fund 06.09.).
    melde(`${(STAEDTE[gewaehlt] || {}).name || gewaehlt} gewählt. Die Viertel sind neu. Bitte wähle deins noch einmal aus.`);
    entwurfSichern(sammel2());
    }, 0);
  });
  let fotoEntwurf = Array.isArray(entwurf.halterFotos) && entwurf.halterFotos.length
    ? entwurf.halterFotos.slice(0, HUND_FOTOS_MAX) : (entwurf.foto ? [entwurf.foto] : []);
  const sammel2 = () => ({ ...entwurf, schritt: 2,
    name: $("#f-name").value.trim(),
    halterGeburt: $("#f-halter-geburt").value || null,
    halterAlter: halterAlterAus($("#f-halter-geburt").value),
    alterSichtbar: true,
    halterFotos: fotoEntwurf, foto: fotoEntwurf[0] || null,
    stadt: stadtWahl,
    viertel: chipsLesen(m, "viertel")[0] || entwurf.viertel,
    zeiten: chipsLesen(m, "zeiten") });
  hundFotosFeld(m, fotoEntwurf, (liste) => { fotoEntwurf = liste; entwurfSichern(sammel2()); }, { eingabe: "f-foto", pflicht: false, wer: "Foto von dir" });
  m.addEventListener("input", (e) => { fehlerRaeumen(e.target); entwurfSichern(sammel2()); }, { signal: obSignal });
  m.addEventListener("click", (e) => { if (e.target.closest(".chip")) entwurfSichern(sammel2()); }, { signal: obSignal });
  // Schritt sofort im Entwurf stempeln (Flotten-Fund: Reload direkt nach "Weiter"
  // landete wieder auf Schritt 1, weil erst die erste Eingabe schritt:2 schrieb).
  entwurfSichern(sammel2());
  // Felix, 16.10.2026: Das Alter lässt sich nicht mehr verbergen, es steht immer auf der Karte.
  // Zurück verliert keine Eingaben (Härtungs-Fund): aktuelle Feldwerte mitnehmen.
  // Die STADT muss mit zurück: der Handler baute den Entwurf von Hand zusammen und
  // ließ sie weg - „Zurück, dann Weiter" landete wieder in München, samt Münchner
  // Viertel-Liste (Zielnutzer-Fund, 25.08.). Deshalb hier ausdrücklich stadtWahl,
  // nicht entwurf.stadt: die Wahl von eben steht noch nicht im Entwurf.
  $("#zurueck").onclick = () => zeigeOnboarding(1, { ...entwurf, stadt: stadtWahl,
    name: $("#f-name").value.trim() || entwurf.name,
    halterGeburt: $("#f-halter-geburt").value || entwurf.halterGeburt || null,
    halterAlter: halterAlterAus($("#f-halter-geburt").value) ?? entwurf.halterAlter ?? null,
    alterSichtbar: true,
    halterFotos: fotoEntwurf, foto: fotoEntwurf[0] || null,
    viertel: chipsLesen(m, "viertel")[0] || entwurf.viertel,
    zeiten: chipsLesen(m, "zeiten").length ? chipsLesen(m, "zeiten") : entwurf.zeiten });
  $("#fertig").onclick = () => {
    const name = $("#f-name").value.trim();
    const halterGeburt = $("#f-halter-geburt").value;
    const halterAlter = halterAlterAus(halterGeburt);
    // Aus dem FELD lesen, nicht aus dem eingefrorenen Entwurf: der Entwurf kennt
    // nur den Stand von Schritt 1, die Stadt wird aber hier gewählt. Genau so ist
    // sie beim ersten Versuch still auf München zurückgefallen (eigene Prüfung
    // hat es gefangen, 25.08.).
    // stadtWahl kommt aus dem Entwurf (siehe oben) - nicht mehr aus dem DOM.
    const viertel = chipsLesen(m, "viertel")[0] || null;
    const zeiten = chipsLesen(m, "zeiten");
    const probleme = [];
    if (!name) probleme.push(["#f-name", "dein Vorname"]);
    // §3.2(b) der Investoren-Vorgabe: Alter ist PFLICHT (18+-Gating). Seit 16.10.2026
    // steht es immer auf der Karte (Felix: „alter nicht privat machbar“), der Schalter ist weg.
    // Meldung passt für beide Richtungen (Flotten-Fund: 100 bekam "ab 18" erklärt).
    const gebProblem = halterGeburtProblem(halterGeburt);
    if (gebProblem) probleme.push(["#f-halter-geburt", ...gebProblem]);
    if (!viertel) probleme.push(['[data-chips="viertel"]', "dein Viertel"]);
    if (probleme.length) { fehlerZeigen(m, probleme); return; }
    // VOR dem Setzen merken: danach gibt es immer ein Profil, und jeder Erstnutzer
    // sähe sonst die Umzugs-Meldung.
    const hatteSchonEinProfil = !!S.profil;
    // Stand vor dem Speichern: weist das Gerät den neuen ab, kommt genau dieser zurück, und das Formular bleibt mit allen Eingaben offen.
    const vorherS = JSON.stringify(S);
    const alteHundFotos = JSON.stringify((S.profil && S.profil.hundFotos) || []);
    S.profil = { hund: entwurf.hund, rasse: entwurf.rasse, alter: entwurf.alter, geburt: entwurf.geburt || null,
      groesse: entwurf.groesse, energie: entwurf.energie, spiel: entwurf.spiel || [],
      vertraeglich: entwurf.vertraeglich || [],
      hundGeschlecht: entwurf.hundGeschlecht || null, kastriert: entwurf.kastriert || null,
      hundFotos: Array.isArray(entwurf.hundFotos) ? entwurf.hundFotos.filter((f) => typeof f === "string" && f).slice(0, HUND_FOTOS_MAX) : (entwurf.hundFoto ? [entwurf.hundFoto] : []),
      hundFoto: entwurf.hundFoto || null, hundBio: String(entwurf.hundBio || "").trim().slice(0, 200), spielFrei: String(entwurf.spielFrei || "").trim().slice(0, 60), name,
      halterAlter, halterGeburt, alterSichtbar: true,
      bio: "", halterFotos: fotoEntwurf.slice(0, HUND_FOTOS_MAX), foto: fotoEntwurf[0] || null, viertel, zeiten,
      // Lieblingsrouten pflegt man im Profil, nicht im Formular; beim Bearbeiten bleiben sie stehen.
      lieblingsrouten: Array.isArray(entwurf.lieblingsrouten) ? entwurf.lieblingsrouten.slice(0, LIEBLING_MAX) : [] };
    // Ein Stadtwechsel legt Matches, Chats, Wischer, Zusagen und die Rückschau der
    // alten Stadt beiseite und holt die der neuen hervor. Gelöscht wird nichts.
    const zielStadt = STAEDTE[stadtWahl] ? stadtWahl : STADT_STANDARD;
    const alteStadtName = stadtName();
    const gewechselt = hatteSchonEinProfil ? stadtWechseln(zielStadt) : (S.stadt = zielStadt, false);
    speicherFreigeben("stadt"); // die Person hat die Stadt selbst gewählt, auch wenn es die Grundstadt ist (Vorgang 2026-12-07-1357)
    const fotoGeaendert = hatteSchonEinProfil && JSON.stringify(S.profil.hundFotos) !== alteHundFotos;
    if (!speichernBestaetigt(vorherS, m, fotoGeaendert ? SPEICHERN_ABGEWIESEN_FOTO : SPEICHERN_ABGEWIESEN_PROFIL)) return;
    entwurfLoeschen();
    starteApp();
    // Angemeldet und das Konto hat noch kein Profil: es geht ohne zweite Frage ins Konto (Felix, 15.12.2026: „in einem flow“).
    try { if (kontoAngemeldet() && window.ROODLE_KONTO.profilInsKonto) window.ROODLE_KONTO.profilInsKonto(); } catch { /* der Weg über die Kontokarte bleibt */ }
    // VORMERKEN statt sofort zeigen. Der Kommentar hier sagte „nach starteApp()",
    // aber starteApp() ruft wechsle() erst aus einem then() - vier Sekunden später,
    // wenn die Profile geladen sind. Das Band stand danach gemessene ACHT
    // Millisekunden auf dem Schirm und wurde von wechsle() weggeräumt (Zielnutzer-
    // Fund Mira, 30.08.: sie sah ihre Kölner Matches spurlos verschwinden und hielt
    // sie für gelöscht). wechsle() zeigt die vorgemerkte Meldung jetzt selbst, nachdem
    // es aufgeräumt hat - unabhängig davon, wann es dran ist.
    if (gewechselt) bandNachWechsel = `Willkommen in ${stadtName()}. Deine ${GEGENUEBER ? "Matches und Runden" : "Runden und deine Rückschau"} aus ${alteStadtName} bleiben gespeichert. Sie sind wieder da, wenn du zurückwechselst.`;
  };
}

// Kurzstart (Fertig-Bild 14.11.2026, Schalter KURZSTART): ein Bildschirm statt zwei Formularen. Pflicht ist nur die Stadt, neben jedem Namen
// steht, wie viele Runden es dort gibt, damit man vorher weiß, was man bekommt. Das Viertel ist freiwillig (es hilft nur der Runde des Tages).
// Danach stehen die Runden sofort da; das Hundeprofil legt man im Profil an, wenn man will. Kein Konto, kein Server, wie immer.
const rundenZahlText = (k) => { const n = (STAEDTE[k] && STAEDTE[k].runden) || 0; return n ? `${n} ${n === 1 ? "Runde" : "Runden"}` : "noch keine Runden"; };
function zeigeKurzstart() {
  const m = $("main");
  document.body.classList.remove("auf-start", "deck-fest");
  document.body.classList.remove("reiter-titel"); { const t = $("#seitentitel"); if (t) t.textContent = "Deine Stadt"; }
  if (obListener) obListener.abort();
  obListener = new AbortController();
  window.scrollTo({ top: 0, behavior: "instant" });
  $("nav.leiste").style.display = "none";
  $("#kopfrechts").textContent = "";
  let stadtWahl = STAEDTE[S.stadt] ? S.stadt : STADT_STANDARD, viertel = null, suche = "";
  m.innerHTML = `<div class="ob-schritt" data-kurzstart>
    <h2 class="disp" style="font-size:1.625rem;margin:0 0 2px">Wo geht ihr Gassi?</h2>
    <p class="klein" style="margin:0 0 18px">Wähl deine Stadt, dann siehst du sofort ihre Runden. Ein Hundeprofil kannst du später im Profil anlegen, wenn du magst.</p>
    <div class="feld"><label for="k-suche">Deine Stadt</label>
      <input id="k-suche" placeholder="Stadt suchen oder unten tippen" autocomplete="off" autocapitalize="words" style="margin-bottom:7px">
      <div id="k-staedte"></div>
      <p class="klein" id="k-rest" style="margin:5px 0 0"></p></div>
    <details class="auf feld" data-k-viertel-auf><summary>Viertel wählen, freiwillig</summary>
      <p>Hilft nur bei der Runde des Tages.</p><div id="k-viertel"></div></details>
    <div class="aktionen">
      <button class="btn btn-ghost" id="k-zurueck">Zurück</button>
      <button class="btn btn-sun" id="k-los">Runden zeigen</button>
    </div>
    <p class="klein" style="text-align:center;margin-top:12px">Alles bleibt auf diesem Gerät: kein Konto, kein Standort. ${MARKE} ist ab 18.</p>
  </div>`;
  const zeichne = () => {
    // Dieselbe Suche wie das alte Formular (stadtSuche): Stadtteil und nächste Stadt als Chip, darunter ihr Satz.
    const { keys, satz } = stadtSuche(stadtWahl, suche);
    $("#k-staedte").innerHTML = keys.length ? chipGruppe("kstadt", keys.map((k) => [k, stadtChipMitRunden(k)]), [stadtWahl]) : "";
    $("#k-rest").textContent = satz;
    const vs = VIERTEL_VON(stadtWahl);
    if (!vs.includes(viertel)) viertel = null;
    $("#k-viertel").innerHTML = chipGruppe("kviertel", vs.map((v) => [v, v]), viertel ? [viertel] : []);
  };
  zeichne();
  m.addEventListener("click", (e) => {
    const c = e.target.closest(".chip"); if (!c) return;
    const gruppe = c.closest("[data-chips]"); if (!gruppe) return;
    const wert = c.dataset.v ?? c.dataset.wert ?? c.getAttribute("data-value");
    if (gruppe.dataset.chips === "kstadt" && wert && STAEDTE[wert]) { stadtWahl = wert; viertel = null; zeichne(); melde(`${STAEDTE[wert].name} gewählt, ${rundenZahlText(wert)}.`); }
    if (gruppe.dataset.chips === "kviertel") { viertel = viertel === wert ? null : wert; zeichne(); }
  }, { signal: obListener.signal });
  $("#k-suche").addEventListener("input", (e) => { suche = e.target.value; zeichne(); }, { signal: obListener.signal });
  // Die Orts-Tabelle nachladen und danach einmal neu zeichnen, wie im alten Formular; nur solange der Kurzstart noch dasteht.
  orteLaden().then((ok) => { if (ok && $("#k-staedte")) zeichne(); });
  $("#k-zurueck").onclick = () => zeigeOnboarding(0);
  $("#k-los").onclick = () => {
    S.profil = { ...kurzProfilLeer(), viertel: viertel || "" };
    S.stadt = STAEDTE[stadtWahl] ? stadtWahl : STADT_STANDARD;
    S.tab = "community"; S.cReiter = "runden";
    speicherFreigeben("profil"); speicherFreigeben("stadt");
    sichern(); entwurfLoeschen(); starteApp();
  };
}

// ---------- Entdecken ----------
// Der Satz „Warum es passt“ (Vorgang 2026-11-30-1625, Felix' Roadmap-Punkt „Passung erklärt sich“): Jede Vorschlagskarte in
// Entdecken nennt in einem Satz, warum der Hund zum eigenen passt, gebildet nur aus Größe, Energie, Spielweise und Verträglichkeit.
// warumMerkmale reicht genau diese vier Felder beider Hunde weiter, warumEsPasst sieht nichts anderes (kein Name, keine Rasse, kein
// Geschlecht, kein Foto). Höchstens zwei Merkmale, die am besten passen; bei Gleichstand gilt die Reihenfolge WARUM_REIHE, damit
// dieselbe Eingabe denselben Satz ergibt. Verträglichkeit nur als positive Aussage und nicht, wenn genau eine Seite Zeit braucht.
// Passt keines, sagt der Satz das ruhig (WARUM_WENIG), nie etwas Erfundenes. Keine Zahl, kein Lob, kein Ausrufezeichen.
// Englisch über das Wörterbuch (www/sprache-en-5.js: jeder Baustein, dazu der Rahmen als Muster). Sichtbar nur mit GEGENUEBER
// (WARUM_SICHTBAR), in 1.0 also nirgends, auch nicht im Stapel mit Konto. Geprüft in „Passung erklärt sich ohne Rasse, Geschlecht
// und Foto“ (scripts/passung-satz.mjs).
const WARUM_SICHTBAR = GEGENUEBER;
const WARUM_RAHMEN = "Warum es passt: ";
const WARUM_WENIG = "Wenig gemeinsam bei Größe, Energie und Spielweise.";
const WARUM_REIHE = ["vertraeglich", "energie", "spiel", "groesse"];
const WARUM_GROESSE = { 0: "gleich groß", 1: "fast gleich groß" };
const WARUM_ENERGIE = { 0: "gleich viel Energie", 1: "ähnlich viel Energie" };
const WARUM_SPIEL_REIHE = ["apportieren", "nachjagen", "zerren", "raufen", "schnueffeln"];
const WARUM_SPIEL = { apportieren: "beide mögen Apportieren", nachjagen: "beide mögen Nachjagen", zerren: "beide mögen Zerrspiele",
  raufen: "beide mögen Raufen", schnueffeln: "beide mögen Schnüffeln", solo: "beide lieber für sich" };
const WARUM_VERTRAEGLICH_REIHE = ["andere_hunde", "menschen", "kinder", "katzen", "freilauf"];
const WARUM_VERTRAEGLICH = { vorsichtig: "beide mögen ruhige Begegnungen", andere_hunde: "beide mögen andere Hunde",
  menschen: "beide mögen neue Menschen", kinder: "beide sind kinderfreundlich", katzen: "beide vertragen Katzen",
  freilauf: "beide sind zuverlässig im Freilauf" };
function warumMerkmale(ich, k) {
  const liste = (x) => (Array.isArray(x) ? x.slice() : []);
  const vier = (h) => ({ groesse: h.groesse, energie: h.energie, spiel: liste(h.spiel), vertraeglich: liste(h.vertraeglich) });
  return { ich: vier(ich || {}), er: vier(k || {}) };
}
function warumEsPasst(m) {
  const ich = m.ich, er = m.er;
  const kandidaten = [];
  const sd = SIZE_RANK[ich.groesse] == null || SIZE_RANK[er.groesse] == null ? null : Math.abs(SIZE_RANK[ich.groesse] - SIZE_RANK[er.groesse]);
  const ed = ENERGY_RANK[ich.energie] == null || ENERGY_RANK[er.energie] == null ? null : Math.abs(ENERGY_RANK[ich.energie] - ENERGY_RANK[er.energie]);
  if (sd === 0 || sd === 1) kandidaten.push({ art: "groesse", staerke: 2 - sd, text: WARUM_GROESSE[sd] });
  if (ed === 0 || ed === 1) kandidaten.push({ art: "energie", staerke: 2 - ed, text: WARUM_ENERGIE[ed] });
  const spiel = WARUM_SPIEL_REIHE.find((s) => ich.spiel.includes(s) && er.spiel.includes(s))
    || (ich.spiel.includes("solo") && er.spiel.includes("solo") ? "solo" : null);
  if (spiel) kandidaten.push({ art: "spiel", staerke: 2, text: WARUM_SPIEL[spiel] });
  const ichZeit = ich.vertraeglich.includes("vorsichtig"), erZeit = er.vertraeglich.includes("vorsichtig");
  if (ichZeit === erZeit) {
    const v = ichZeit ? "vorsichtig" : WARUM_VERTRAEGLICH_REIHE.find((x) => ich.vertraeglich.includes(x) && er.vertraeglich.includes(x));
    if (v) kandidaten.push({ art: "vertraeglich", staerke: v === "vorsichtig" || v === "andere_hunde" ? 2 : 1, text: WARUM_VERTRAEGLICH[v] });
  }
  if (!kandidaten.length) return WARUM_WENIG;
  kandidaten.sort((a, b) => b.staerke - a.staerke || WARUM_REIHE.indexOf(a.art) - WARUM_REIHE.indexOf(b.art));
  return WARUM_RAHMEN + kandidaten.slice(0, 2).map((x) => x.text).join(" und ") + ".";
}
function warumZeile(k) {
  if (!WARUM_SICHTBAR) return "";
  return `<p class="warum" data-warum>${esc(warumEsPasst(warumMerkmale(S.profil, k)))}</p>`;
}

function offeneKarten() {
  return HUNDE.filter((h) => !S.gesehen.includes(h.id) && !S.beendet.includes(h.id))
    .map((h) => ({ ...h, ...passung(h) }))
    .sort((a, b) => b.score - a.score);
}

// Das Ende des Tagesvorrats (Vorgang 2026-11-29-1600, Felix' Roadmap-Punkt „Ende des Tagesvorrats ruhig zeigen“): Ist der
// 25. Vorschlag gesehen, steht in Entdecken nur dieser eine Satz. Kein Knopf, kein Link, keine Zahl, keine Uhrzeit, keine Brücke
// zu anderen Reitern: das Tagesmaß ist gewollt und endet hier. Beide Stapel (zeigeDeck und der Stapel mit Konto in konto.js)
// zeigen dieselbe Karte. Die Prüfung „Tagesgrenze 25 hält“ verlangt den Wortlaut und liest die Fläche nach dem 25. Vorschlag.
// Seit Vorgang 2026-11-30-1105 ohne Hinweis aufs Wiederkommen (vorher „…, morgen kommen neue.“), gelesen auch bei 390 Punkt und 200 %.
const TAGESENDE_SATZ = "Für heute reicht es.";
function tagesendeKarte() {
  return el(`<div class="card deck-leer tagesende" data-tagesende role="status"><p class="tagesende-satz">${esc(TAGESENDE_SATZ)}</p></div>`);
}

// Der Hinweis auf der Karte ist eine Pille mit wenigen Worten; der volle Satz
// steht im Blatt. Die Kurzform sagt nur, was auch im Satz steht.
function hinweisKurz(text) {
  return /Leine/.test(text) ? "Erst an der Leine"
    : /Tempo/.test(text) ? "Sehr anderes Tempo"
    : /Größenunterschied/.test(text) ? "Großer Größenunterschied"
    : "Mit Bedacht beginnen";
}

function zeigeDeck() {
  const nb = nachbarnAusKonto(); if (nb) return nb.deck();
  const m = $("main");
  const stand = wischStand();
  // „noch X von 25" - die nackte Zahl las sich am frischen Tag wie aufgebraucht
  // („25 von 25 heute"), und das Gruß-Overlay sagte es schon immer richtig.
  // An der Grenze steht im Kopf nichts (Vorgang 2026-12-02-1410, Roadmap „Tageslimit ruhig beantworten“): dort gilt nur der eine Satz.
  // Keine Restzahl im Kopf (Felix, Design-Durchgang 15.12.2026: „Noch 25 Wischer“ raus). Die Grenze gilt weiter und zählt im
  // Gerätespeicher; sichtbar wird sie erst am Tagesende als der eine ruhige Satz.
  $("#kopfrechts").title = ""; $("#kopfrechts").textContent = "";   // ohne Restzahl im Kopf
  m.innerHTML = "";
  // Fest nur, solange eine Karte da ist (siehe style.css, body.deck-fest). Die
  // Leer- und Fehlerzustände unten sind normale Seiten. Ein liegengebliebenes
  // Detail-Blatt gehört zur alten Karte und geht mit ihr.
  document.body.classList.remove("deck-fest", "auf-start");
  document.querySelectorAll(".sheet.details").forEach((s) => s.parentNode && s.parentNode.remove());

  if (stand.rest <= 0) {
    // Seit 29.11.2026 nur der ruhige Satz (tagesendeKarte), ohne Knopf zur Community und ohne „Heute empfohlen“.
    // Der Abstand oben (style.css, .tagesende) lässt Platz für das Zurückholen-Band, das fest oben liegt.
    m.appendChild(tagesendeKarte());
    return;
  }

  // Ladefehler NIE als „alles gesehen" ausgeben (Flotten-Fund HOCH): wer das
  // Onboarding im Funkloch abschließt, sah eine App, die behauptete, er habe 30
  // Profile durchgeschaut - und der einzige Knopf tat nichts.
  if (datenFehler) {
    m.appendChild(el(`<div class="card deck-leer">
      <p class="gross">Da klemmt etwas.</p>
      <p>Die Beispiel-Profile konnten nicht geladen werden. Bist du gerade offline?
      Dein Profil ist gespeichert, es geht nichts verloren.</p>
      <p class="klein" data-kontakt>${mailGanz(esc(kontaktSatz()))}</p>
      <button class="btn btn-sun" style="width:100%" id="deck-neu">Nochmal versuchen</button></div>`));
    $("#deck-neu").onclick = () => location.reload();
    return;
  }
  const rest = offeneKarten();
  if (!rest.length && stadtLaedt) {
    $("#kopfrechts").textContent = "";
    m.appendChild(el(`<div class="card deck-leer"><p class="gross">Einen Moment.</p>
      <p>Die Nachbarn in ${esc(stadtName())} werden geladen.</p></div>`));
    return;
  }
  if (!rest.length) {
    m.appendChild(el(`<div class="card deck-leer">
      <p class="gross">Alle Beispiel-Profile gesehen.</p>
      <p>Echtes Matching mit Nachbarn kommt in einer späteren Version. Bis dahin ist hier Pause.</p>
      <button class="btn btn-ghost" id="reset-deck">Beispiele nochmal ansehen</button></div>`));
    $("#reset-deck").onclick = () => {
      // Aktive Matches bleiben draußen: sonst lag ein Hund, mit dem man schon
      // chattet, wieder als frische Karte im Deck (Rückkehr-Fund) - und ein
      // zweiter Wuff hätte den Verlauf angefasst. Beendete bleiben ohnehin weg.
      S.gesehen = Object.keys(S.matches).map(Number);
      sichern(); zeigeDeck();
    };
    return;
  }

  const k = rest[0];
  const stapel = el(`<div class="stack"></div>`);
  const karte = el(`<article class="swipe">
    <div class="foto${k.foto ? "" : " ohne-bild"}">${k.foto ? `<img src="${k.foto}" alt="${esc(k.hund)}" data-fotofall>` : `<div class="leer">Noch kein Foto</div>`}
      <div class="oben"><span class="beispiel">Beispiel</span></div>
      <div class="badge">${k.score} % Passung</div>
      <div class="unten">${(() => {
        // Die Hinweise standen nur im Match-Overlay - also NACH der Entscheidung,
        // als der Wischer schon weg war. Entschieden wird auf dieser Karte
        // (Rückkehr-Fund: „Frieda stand mit 63 % da; dass die App sie für Nero
        // für riskant hält, erfuhr ich erst nach dem Wuff"). Der erste Hinweis
        // steht als kleine Pille auf der Karte, der ganze Satz im Blatt.
        const hin = k.gruende.filter((g) => g.startsWith("Hinweis"));
        return hin.length ? `<span class="karten-hinweis">${esc(hinweisKurz(hin[0]))}</span>` : "";
      })()}<h2 class="disp">${esc(paarName(k))}</h2>
        <p>${esc(k.rasse)} · ${esc(L(GROESSEN, k.groesse))} · ${esc(k.viertel)}${esc(fmtKm(distanzKm(S.profil.viertel, k.viertel)))}</p>${warumZeile(k)}</div>
      <button type="button" class="details-auf" id="details-auf" aria-haspopup="dialog" aria-label="Mehr über ${esc(k.hund)}"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg></button>
      <div class="stempel" id="st-ja">Wuff!</div><div class="stempel nope" id="st-nein">Nö</div>
    </div></article>`);
  stapel.appendChild(karte);
  m.appendChild(stapel);
  document.body.classList.add("deck-fest");
  m.appendChild(el(`<div class="aktionen">
    <button class="btn btn-ghost" id="a-nein">Weiterschnüffeln</button>
    <button class="btn btn-sun" id="a-ja">Wuff!</button></div>`));
  m.appendChild(el(`<p class="klein wischhinweis">Oder wisch die Karte: rechts heißt Wuff.</p>`));
  // Beide Knöpfe respektieren dasselbe Erledigt-Flag wie der Wisch - sonst löst
  // ein Tipp während der Wegwisch-Animation die Karte ein zweites Mal auf.
  $("#a-nein").onclick = () => { if (karte.dataset.erledigt) return; karte.dataset.erledigt = "1"; wischen(k, false); };
  $("#a-ja").onclick = () => { if (karte.dataset.erledigt) return; karte.dataset.erledigt = "1"; wuffSenden(k); };
  fotoAusfallAuffangen(karte);
  wischbar(karte, k, () => zeigeDetails(k, karte));
  // Das Foto der NÄCHSTEN Karte still vorausladen (Median 59 KB): sonst wischt man
  // auf eine leere Fläche, bis das Bild da ist. Kostet nichts, wenn es ungenutzt
  // bleibt - der Browser hat es dann eben im Cache.
  if (rest[1] && rest[1].foto) new Image().src = rest[1].foto;
}

// „Foto folgt" griff nur bei LEEREM Feld - lud ein Bild nicht (defektes Bundle,
// voller Speicher, oder weil die Fotos bewusst nicht mitgeliefert werden), stand
// dort das kaputte Bild-Symbol mit dem alt-Text daneben. Genau das macht den
// dritten Ausweg aus dem Bildrechte-Blocker („ohne Fotos ausliefern", siehe
// www/assets/dogs/HERKUNFT.md) unbrauchbar, obwohl das Dokument ihn als möglich
// beschreibt. Ein Bild, das nicht kommt, ist jetzt dasselbe wie keins.
function fotoAusfallAuffangen(wurzel) {
  (wurzel || document).querySelectorAll("img[data-fotofall]").forEach((img) => {
    if (img.dataset.fotofallGesetzt) return;
    img.dataset.fotofallGesetzt = "1";
    img.addEventListener("error", () => {
      const behaelter = img.closest(".foto");
      const ersatz = el(`<div class="leer">Noch kein Foto</div>`);
      if (img.parentNode) img.replaceWith(ersatz);
      if (behaelter) behaelter.classList.add("ohne-bild");
    }, { once: true });
    // Bereits gescheitert, bevor der Handler hing (Cache-Fall):
    if (img.complete && img.naturalWidth === 0) img.dispatchEvent(new Event("error"));
  });
}

function wischbar(karte, k, aufklappen) {
  let x0 = null, dx = 0;
  // Wie weit der letzte Griff die Karte gezogen hat. Ein Tipp klappt das Blatt auf,
  // ein Ziehen nie: mit der Maus feuert nach dem Loslassen auch nach einem Zug ein
  // click, und der soll nichts öffnen.
  let letzterZug = 0;
  // Eine Karte wird genau EINMAL aufgelöst. Nach dem Lockern der Wisch-Sperre
  // (die verschluckte Grüße) konnte ein Wisch nach rechts plus ein Tipp auf
  // „Wuff mit Gruß" innerhalb der 180-ms-Animation zwei Dialoge, zwei Grüße und
  // zwei gestapelte Match-Overlays erzeugen (Flotten-Fund HOCH).
  karte.dataset.erledigt = "";
  const ja = karte.querySelector("#st-ja"), nein = karte.querySelector("#st-nein");
  const runter = (e) => { x0 = (e.touches ? e.touches[0] : e).clientX; karte.style.transition = "none"; letzterZug = 0; };
  const zieh = (e) => {
    if (x0 == null) return;
    dx = (e.touches ? e.touches[0] : e).clientX - x0;
    letzterZug = Math.max(letzterZug, Math.abs(dx));
    karte.style.transform = `translateX(${dx}px) rotate(${dx / 22}deg)`;
    ja.style.opacity = Math.max(0, Math.min(1, dx / 90));
    nein.style.opacity = Math.max(0, Math.min(1, -dx / 90));
  };
  const hoch = () => {
    if (x0 == null || karte.dataset.erledigt) return;
    karte.style.transition = "";
    if (Math.abs(dx) > 95) {
      const rechts = dx > 0;
      karte.dataset.erledigt = "1";
      karte.style.transform = `translateX(${rechts ? 620 : -620}px)`;
      setTimeout(() => { rechts ? wuffSenden(k) : wischen(k, false); }, 180);
    } else { karte.style.transform = ""; ja.style.opacity = 0; nein.style.opacity = 0; }
    x0 = null; dx = 0;
    // Das click kommt im selben Zug wie das Loslassen; danach zählt der nächste
    // Tastendruck auf dem Pfeil wieder als Tipp.
    setTimeout(() => { letzterZug = 0; }, 0);
  };
  karte.addEventListener("click", () => {
    if (karte.dataset.erledigt || !aufklappen) return;
    if (letzterZug > 8) return;
    aufklappen();
  });
  karte.addEventListener("touchstart", runter, { passive: true });
  karte.addEventListener("touchmove", zieh, { passive: true });
  karte.addEventListener("touchend", hoch);
  // touchcancel (Härtungs-Fund iOS): Systemgesten/natives Scrollen brechen den Touch
  // ab - ohne Handler bleibt die Karte verkantet stehen.
  karte.addEventListener("touchcancel", hoch);
  karte.addEventListener("mousedown", runter);
  // window-Listener pro Karte AUFRÄUMEN (Härtungs-Fund): sonst sammeln sich über die
  // Session Dutzende tote Handler, und ein alter konnte in eine neue Karte feuern.
  const ac = new AbortController();
  window.addEventListener("mousemove", zieh, { signal: ac.signal });
  window.addEventListener("mouseup", hoch, { signal: ac.signal });
  const beobachter = new MutationObserver(() => {
    if (!document.body.contains(karte)) { ac.abort(); beobachter.disconnect(); }
  });
  beobachter.observe(document.body, { childList: true, subtree: true });
  // Natives Image-Dragging schluckt den Maus-Drag (Fund 9) - abschalten.
  karte.querySelectorAll("img").forEach((i) => { i.draggable = false; });
}

// Das Detail-Blatt zu einer Deck-Karte (Felix 16.10.2026: „Details klappen per Tipp
// als Blatt von unten auf"). Es trägt alles, was früher in der Karte scrollte, dazu
// den vollen Hinweissatz und „Warum ihr passt", und dieselben zwei Knöpfe: wer
// hier entscheidet, muss nicht erst zurück zur Karte. Es ist ein Dialog wie die
// anderen (Fokusfalle, Escape, Rückgabe des Fokus) und lässt sich zusätzlich nach
// unten wegwischen.
function zeigeDetails(k, karte) {
  if (document.querySelector(".sheet.details")) return;
  if (karte && karte.dataset.erledigt) return;
  const hinweise = k.gruende.filter((g) => g.startsWith("Hinweis")).map((g) => g.replace(/^Hinweis:\s*/, ""));
  const gruende = k.gruende.filter((g) => !g.startsWith("Hinweis"));
  const chips = (liste, tabelle) => liste.map((c) => `<span class="chip">${esc(L(tabelle, c))}</span>`).join("");
  const o = el(`<div class="ovl"><div class="sheet details" role="dialog" aria-modal="true" aria-label="Details zu ${esc(k.hund)}">
    <div class="griff" aria-hidden="true"></div>
    <div class="blatt-kopf"><div>
        <h2 class="disp">${esc(paarName(k))}</h2>
        <p class="klein">${esc(k.rasse)} · ${esc(L(GROESSEN, k.groesse))} · ${esc(L(ENERGIEN, k.energie))} · ${esc(k.viertel)}${esc(fmtKm(distanzKm(S.profil.viertel, k.viertel)))}</p></div>
      <button type="button" class="blatt-zu" id="blatt-zu" aria-label="Details schließen">×</button></div>
    <div class="karteninhalt">
      ${hinweise.map((h) => `<p class="sicher"><b>Hinweis:</b> ${esc(h)}</p>`).join("")}
      ${k.bio ? `<h3>Über ${esc(k.hund)}</h3><p>${esc(k.bio)}</p>` : ""}
      <h3>Am anderen Ende der Leine</h3>
      <p><b>${esc(k.halter)}${k.halterAlter ? ` (${k.halterAlter})` : ""}</b>${k.zeiten.length ? " · unterwegs " + k.zeiten.map((z) => L(ZEITEN, z).toLowerCase()).join(", ") : ""}<br>${esc(k.halterBio)}</p>
      ${k.vertraeglich.length ? `<h3>Verträglich</h3><div>${chips(k.vertraeglich, VERTRAEGLICH)}</div>` : ""}
      ${k.spiel.length ? `<h3 style="margin-top:8px">Spielt gern</h3><div>${chips(k.spiel, SPIEL)}</div>` : ""}
      ${gruende.length ? `<div class="grund"><h3>Warum ihr passt</h3><ul style="margin:0;padding-left:16px">${gruende.map((g) => `<li>${esc(g)}</li>`).join("")}</ul></div>` : ""}
      <p class="klein" style="margin-top:10px">${esc(k.hund)} ist ein Beispiel-Profil.</p>
    </div>
    <div class="aktionen">
      <button class="btn btn-ghost" id="s-nein">Weiterschnüffeln</button>
      <button class="btn btn-sun" id="s-ja">Wuff!</button></div>
  </div></div>`);
  const blatt = o.querySelector(".sheet");
  const blattZu = () => o.remove();
  document.body.appendChild(o); dialogFokus(o);
  escFalle(o, blattZu);
  blattWischen(blatt, blattZu);
  o.querySelector("#blatt-zu").onclick = blattZu;
  // Der Tipp daneben schließt auch (derselbe Grund wie beim Match-Fenster).
  o.addEventListener("click", (e) => { if (e.target === o) blattZu(); });
  // Dieselben zwei Knöpfe, dasselbe Erledigt-Flag der Karte: ein Doppeltipp löst
  // sie nicht zweimal auf. Das Blatt geht ZUERST weg, dann läuft die Entscheidung.
  o.querySelector("#s-nein").onclick = () => {
    if (karte && karte.dataset.erledigt) return;
    if (karte) karte.dataset.erledigt = "1";
    o.remove(); wischen(k, false); fokusNach("#a-nein");
  };
  o.querySelector("#s-ja").onclick = () => {
    if (karte && karte.dataset.erledigt) return;
    if (karte) karte.dataset.erledigt = "1";
    o.remove(); wuffSenden(k);
  };
}

// Wisch nach unten schließt das Blatt. Er gehört nur dann dem Blatt, wenn der Inhalt
// ganz oben steht - sonst scrollt der Finger den Inhalt, wie man es erwartet.
function blattWischen(blatt, zu) {
  const inhalt = blatt.querySelector(".karteninhalt");
  let y0 = null, dy = 0;
  blatt.addEventListener("touchstart", (e) => {
    if (inhalt && inhalt.scrollTop > 0 && inhalt.contains(e.target)) { y0 = null; return; }
    y0 = e.touches[0].clientY; dy = 0; blatt.style.transition = "none";
  }, { passive: true });
  blatt.addEventListener("touchmove", (e) => {
    if (y0 == null) return;
    dy = e.touches[0].clientY - y0;
    if (dy <= 0) { dy = 0; blatt.style.transform = ""; return; }
    if (e.cancelable) e.preventDefault();
    blatt.style.transform = `translateY(${dy}px)`;
  }, { passive: false });
  const ende = () => {
    if (y0 == null) return;
    blatt.style.transition = "";
    if (dy > 90) zu(); else blatt.style.transform = "";
    y0 = null; dy = 0;
  };
  blatt.addEventListener("touchend", ende);
  blatt.addEventListener("touchcancel", ende);
}

let wischSperre = false;
// Zuletzt übersprungene Profile, solange das Rückweg-Band steht.
let zurueckStapel = [];
function wischen(k, wuff, gruss) {
  // Doppel-Tap-Schutz (Härtungs-Fund): zwei schnelle Taps auf "Weiterschnüffeln"
  // verwarfen sonst ungesehen auch die NÄCHSTE Karte. Sie gilt NUR für den
  // Weiter-Pfad: beim Wuff verschluckte sie einen bereits getippten Gruß samt
  // Match, wenn er innerhalb von 400 ms nach dem letzten Wischen kam (Flotten-Fund).
  // Die Zeitsperre ist WEG: sie verschluckte bei normalem Tipptempo (250-350 ms)
  // exakt jeden zweiten Tipp auf „Weiterschnüffeln", ohne jede Rückmeldung. Gegen
  // Doppel-Auslösung schützt jetzt das Erledigt-Flag der Karte, das genau das
  // meint - dieselbe Karte zweimal - statt jeden schnellen Menschen zu bremsen.
  wischSperre = false;
  const stand = wischStand();
  if (stand.rest <= 0) { zeigeDeck(); return false; }
  if (!S.gesehen.includes(k.id)) { S.gesehen.push(k.id); S.wischZahl++; }
  // Deterministisch + ehrlich: Beispiele mit guter Passung wuffen zurück. Das steht
  // wortwörtlich im Match-Overlay - die App tut nie so, als säße dort ein Mensch.
  const funkt = wuff && k.score >= 55;
  // Bestehendes Match NIE überschreiben (Härtungs-Fund HOCH): ein Re-Wuff - z.B. nach
  // "Beispiele nochmal ansehen" - löschte sonst Chatverlauf und geplanten Spieltreff.
  if (funkt && !S.matches[k.id]) {
    // Zeitstempel für die Sortierung: Matches und Chats standen nach Beispiel-ID
    // sortiert, das neueste Match landete also irgendwo mittendrin (Flotten-Fund).
    S.matches[k.id] = { nachrichten: gruss ? [{ von: "ich", text: gruss }] : [], treff: null, seit: Date.now(), gelesen: 0 };
  } else if (funkt && gruss) {
    S.matches[k.id].nachrichten.push({ von: "ich", text: gruss });
  }
  // Das Versprechen "antwortet automatisch" gilt AUCH für den Gruß (Flotten-Fund
  // HOCH: der blieb für immer unbeantwortet). Deterministisch, geschlechtsrichtig.
  if (funkt && gruss) {
    // Auch der Gruß kann eine Sicherheitswarnung enthalten („Nero ist ein Angsthund,
    // bitte mit Abstand"). Vorher kam darauf „dreht schon durch, wenn er die Leine
    // sieht" - dieselbe Antwortliste, unabhängig vom Inhalt.
    // AUCH DER GRUSS läuft durch den Schwere-Filter. Er hatte eine eigene
    // Antwortlogik, die nur nach Angst- und Leinen-Wörtern suchte - „Mein Hund ist
    // gestern gestorben." als Gruß bekam „Wuff zurück! Motte ist sofort dabei"
    // (Rückkehr-Fund, 30.08.). Ausgerechnet der Gruß ist die erste Nachricht, die
    // ein Mensch in dieser App überhaupt schreibt.
    const grussT = " " + gruss.toLowerCase() + " ";
    const grussLage = schwereLage(grussT);
    const sorge = /angst|ängstlich|aengstlich|unsicher|abstand|vorsichtig|schüchtern|schuechtern|reaktiv|knurrt|leine|langsam|zeit brauch|braucht zeit|warmwerden/.test(grussT);
    S.matches[k.id].nachrichten.push({ von: "ihm", text: grussLage
      ? schwereAntwort(grussLage)
      : sorge
      ? `Danke für den Hinweis. Dann gehen wir es ruhig an und ${k.hund} bleibt beim ersten Mal an der Leine. Wann seid ihr meistens draußen?`
      : [
        `Wuff zurück! ${k.hund} ist sofort dabei. Wann seid ihr meistens draußen?`,
        `Wie schön! Wollen wir gleich einen Spieltreff ausmachen?`,
        `${k.hund} freut sich schon. Wann passt es euch?`,
      ][k.id % 3] });
  }
  sichern();
  if (funkt) { zeigeMatch(k); return true; }
  zeigeDeck();
  // Nur beim Weiter-Pfad: ein Wuff ist eine bewusste Handlung mit eigenem Dialog.
  // Der Stapel sammelt, was in den letzten Sekunden übersprungen wurde - sonst
  // holte ein Doppeltipp (der nachweislich ZWEI Profile verwirft) nur eines zurück.
  const jetzt = Date.now();
  zurueckStapel = zurueckStapel.filter((x) => jetzt - x.zeit < 8000);
  zurueckStapel.push({ id: k.id, name: k.hund, zeit: jetzt });
  const stapel = [...zurueckStapel];
  // An der Grenze nennt das Band keine Zahl (Vorgang 2026-12-02-1410): der Rückweg bleibt, die Zahl der Übersprungenen fällt weg.
  const ohneZahl = wischStand().rest <= 0;
  statusBandMitZurueck(
    stapel.length > 1 ? (ohneZahl ? "Mehrere übersprungen." : `${stapel.length} übersprungen.`) : `${k.hund} übersprungen.`,
    "Zurückholen",
    () => {
      stapel.forEach((x) => {
        if (!S.gesehen.includes(x.id)) return;
        S.gesehen = S.gesehen.filter((id) => id !== x.id);
        // KEIN Kontingent zurück. Das Zurückholen rettet den Fehltipp - es macht
        // ihn nicht ungeschehen. Solange es den Zähler mitzog, war die 25er-Grenze
        // mit einem Fingertipp aufgehoben, beliebig oft: drei Zielnutzer fanden
        // unabhängig voneinander denselben Weg, einer fuhr 100 Wischer an einem Tag
        // (30.08.). Das Kontingent zählt Tipps, nicht Entscheidungen - ein Fehltipp
        // hat trotzdem einen Tipp gekostet. Das Profil kommt zurück, der Tag nicht.
      });
      zurueckStapel = [];
      sichern(); zeigeDeck();
      statusBand(stapel.length > 1 ? (ohneZahl ? "Die Profile sind wieder da." : `${stapel.length} Profile sind wieder da.`) : `${k.hund} ist wieder da.`);
    });
  return true;
}

// Die getippte Treffpunkt-Wahl lebte nur in einer Closure: die Antwort der
// Gegenseite baut den Chat 900 ms später neu auf, und die Wahl war weg -
// samt Ortszeile und Sendeknopf, ohne ein Wort (Zielnutzer-Fund Mehmet, 25.08.).
const treffEntwurf = {};
// Die drei Treffpunkte sind dieselben Orte, für die die Gassirunden schon
// geprüfte Angaben tragen (Merkmale + Ortshinweis). Statt sie ein zweites Mal
// zu recherchieren - und dabei womöglich anders - zeigt der Planer genau die.
const MUENCHEN_TREFF_ORTE = [
  { text: "Samstag · 10:00 · Hundewiese Englischer Garten", key: "eng-sued", marke: "Englischer Garten" },
  { text: "Sonntag · 9:00 · Isarauen am Flaucher", key: "flaucher", marke: "Flaucher" },
  { text: "Mittwoch · 18:30 · Hirschgarten", key: "hirschgarten", marke: "Hirschgarten" },
];
// Ohne geprüfte Orte werden KEINE vorgeschlagen. Ein Treffpunkt ist das Einzige
// an einem Spieltreff, das schiefgehen kann - ein erfundener Ort in einer fremden
// Stadt wäre schlimmer als gar keiner. Dann stehen nur Tag und Uhrzeit, und den
// Ort machen die beiden im Chat aus.
const STADT_TREFF_ORTE = { muenchen: MUENCHEN_TREFF_ORTE };
const ZEITFENSTER = ["Samstag · 10:00", "Sonntag · 9:00", "Mittwoch · 18:30"];
// Ohne kuratierte Orte gibt es trotzdem geprüfte: die Gassirunden der Stadt selbst.
// Ihr Park ist ein echter Ort mit echter Geometrie und belegten Angaben - besser
// als „nur Tag und Uhrzeit" und ehrlicher als ein ausgedachter Treffpunkt.
const ortsName = (r) => r.name.replace(/-?(Runde|Schleife|Weg|Tour)$/i, "").trim();
// Die Beispiel-Treffs nennen ECHTE Orte - deshalb gibt es sie nur dort, wo diese
  // Orte geprüft sind. In einer anderen Stadt stünde sonst eine Verabredung an
  // der Isar, während im Profil Berlin steht.
  // Die Münchner Beispiel-Treffs nennen kuratierte Orte - sie gelten nur dort.
  // Jede andere Stadt bekommt ihre eigenen, gebaut aus ihren geprüften Runden:
  // echter Park, echtes Viertel, nichts dazuerfunden.
// „Dienstag · 11:00" → „Di 20.10. · 11:00": der nächste Termin mit echtem Datum, damit man
// im Reiter Treffs nicht erst im Kalender nachsehen muss. Ist der Wochentag heute und die
// Uhrzeit schon vorbei, gilt die nächste Woche. Was nicht passt, bleibt unverändert.
const WOCHENTAG_NR = { Sonntag: 0, Montag: 1, Dienstag: 2, Mittwoch: 3, Donnerstag: 4, Freitag: 5, Samstag: 6 };
const WOCHENTAG_KURZ = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
function terminMitDatum(wann) {
  const m = /^([A-Za-z]+) · (\d{1,2}):(\d{2})$/.exec(String(wann));
  if (!m || !(m[1] in WOCHENTAG_NR)) return wann;
  const jetzt = new Date();
  const d = new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate(), Number(m[2]), Number(m[3]));
  d.setDate(d.getDate() + ((WOCHENTAG_NR[m[1]] - d.getDay() + 7) % 7));
  if (d.getTime() <= jetzt.getTime()) d.setDate(d.getDate() + 7);
  return `${WOCHENTAG_KURZ[d.getDay()]} ${d.getDate()}.${d.getMonth() + 1}. · ${m[2]}:${m[3]}`;
}
function spielTreffListe() {
  // Version 1.0 ohne Gegenüber: keine Beispiel-Treffs, also auch keine Marker auf der Karte.
  if (!GEGENUEBER) return [];
  const eigeneTreffs = () => {
    const r = gassiRouten();
    if (!r.length) return [];
    const TITEL = ["Morgenrunde für Frühaufsteher", "Senioren-Spaziergang (Hunde ab 7)", "Sonntagsrunde"];
    const WANN = ["Samstag · 8:00", "Dienstag · 11:00", "Sonntag · 10:00"];
    // Wer den Treff leitet, muss zum Treff passen: Der „Senioren-Spaziergang
    // (Hunde ab 7)" wurde von einem einjährigen Hund geleitet, weil der Gastgeber
    // stur über den Index gewählt wurde (Zielnutzer-Fund Mira, 30.08.). Für den
    // Senioren-Treff wird jetzt ein Hund ab sieben genommen - gibt es keinen, fällt
    // der Treff weg, statt mit einem Welpen dazustehen.
    const senioren = HUNDE.filter((h) => h.alter >= 7);
    const gastFuer = (i) => {
      if (i === 1) return senioren.length ? senioren[hash32(`sen|${S.stadt}`) % senioren.length].id : null;
      return HUNDE.length ? HUNDE[(i * 7) % HUNDE.length].id : 1;
    };
    return r.slice(0, 3).map((route, i) => ({
      titel: TITEL[i], wann: WANN[i], ort: ortsName(route),
      // Das Viertel NUR übernehmen, wenn die Runde wirklich darin liegt. route.viertel
      // ist bei ferneren Runden nur das nächstgelegene - der Volkspark Kleinzschocher
      // trug so das Kennzeichen „dein Viertel" für Plagwitz, obwohl die App zwei
      // Blöcke höher auf demselben Bildschirm schweigt, weil 1,7 km gemessen sind
      // (Zielnutzer-Fund Tobias, 30.08.). 115 von 207 Beispiel-Treffs waren betroffen.
      viertel: route.viertelNah !== false ? route.viertel : null,
      route: route.key, gastId: gastFuer(i),
    })).filter((t) => t.gastId !== null);
  };
  return (STADT_TREFF_ORTE[S.stadt] ? [
    // route: die kuratierten Orte LIEGEN auf kuratierten Runden - erst dadurch
    // haben sie Koordinaten und dürfen auf der Karte stehen (30.08.: die Treffs
    // standen nur als Text unter einer Karte, die ihre Orte längst kennt).
    { titel: "Senioren-Spaziergang (Hunde ab 7)", wann: "Dienstag · 11:00", ort: "Maximiliansanlagen, am Fluss", viertel: "Haidhausen", gastId: 28, route: "maximilian" },
    { titel: "Morgenrunde für Frühaufsteher", wann: "Samstag · 8:00", ort: "Hundewiese Englischer Garten Süd", viertel: "Schwabing", gastId: 1, route: "eng-sued" },
    // Sendling, nicht Au: die Flaucher-Schleife oben in gassiRouten() liegt in
    // Sendling, und derselbe Ort darf in derselben App nicht in zwei Vierteln
    // liegen (Zielnutzer-Fund Mehmet, 25.08.).
    { titel: "Flaucher-Plansch-Treff", wann: "Sonntag · 9:00", ort: "Isarauen am Flaucher", viertel: "Sendling", gastId: 7, route: "flaucher" },
  ] : eigeneTreffs()).filter((t) => !S.beendet.includes(t.gastId))
    .map((t) => { const g = HUNDE.find((h) => h.id === t.gastId);
      return { ...t, wann: terminMitDatum(t.wann), gast: g ? `${g.halter} & ${g.hund}` : "Ein Beispiel-Profil" }; })
    .sort((a, b) => (b.viertel === S.profil.viertel) - (a.viertel === S.profil.viertel));
}

const treffOrte = () => {
  const kuratiert = STADT_TREFF_ORTE[(S && S.stadt) || STADT_STANDARD];
  if (kuratiert) return kuratiert;
  const r = gassiRouten();
  if (!r.length) return ZEITFENSTER.map((text) => ({ text, key: null, marke: null }));
  return r.slice(0, 3).map((route, i) => ({
    text: `${ZEITFENSTER[i]} · ${ortsName(route)}`, key: route.key, marke: ortsName(route),
  }));
};
// Ein alter gespeicherter Termin (oder ein abgekürzter aus einem Test) trägt
// keinen Schlüssel - dann bleibt die Zeile einfach weg statt zu raten.
// Nur der EXAKTE Vorschlag zählt. Vorher genügte, dass der gespeicherte Text die
// Marke irgendwo enthielt - „Freitag · 12:00 · Englischer Garten Nord" bekam so
// die geprüften Angaben der Runde im SÜDEN untergeschoben (Zielnutzer-Fund
// Rückkehrerin). Ein Alt-Termin bleibt jetzt lieber ohne Zeile als mit falscher.
const treffOrtZu = (txt) => treffOrte().find((o) => txt === o.text) || null;
function treffOrtZeile(ort) {
  if (!ort) return "";
  const r = gassiRouten().find((x) => x.key === ort.key);
  if (!r) return "";
  const mm = (r.merkmale || []).map((x) => L(GASSI_MERKMALE, x)).join(" · ");
  // Punkt statt Gedankenstrich: die Ortshinweise tragen selbst schon einen
  // („Am Wildgehege bitte anleinen. Das Damwild sieht euren Hund lange vor euch"),
  // zwei in einem Satz lesen sich wie ein Stolpern.
  // Derselbe Vorbehalt wie in der Runden-Ansicht. Er hing bisher an der
  // unverbindlichen Stöber-Seite, während die Stelle MIT Folgen - vor der Zusage
  // zu einem Treffen mit einem fremden Hund - den Satz als Tatsache trug
  // (Zielnutzer-Fund Mehmet, 25.08.).
  // Ohne Merkmale UND ohne Hinweis gibt es nichts zu sagen - vorher stand dort
  // „Vor Ort: ." mit nacktem Punkt, an der Stelle mit Folgen (Zielnutzer-Fund).
  if (!mm && !r.hinweis) return "";
  return `<p class="sicher" data-ortinfo style="margin:8px 0 0"><b>Vor Ort:</b> ${mm ? esc(mm) + "." : ""}${r.hinweis ? (mm ? " " : "") + esc(r.hinweis) : ""}
    <br><span class="klein">Ortskenntnis, keine amtliche Auskunft. Schilder vor Ort gelten.</span></p>`;
}

// Felix, 16.10.2026: Ein Wuff ist nur ein Wuff. Keine Nachricht vorab; schreiben kann man erst,
// wenn beide gewufft haben. Vorher öffnete „Wuff mit Gruß“ einen Dialog für die erste Nachricht.
function wuffSenden(k) {
  if (wischStand().rest <= 0) { statusBand("Für heute sind alle Wischer aufgebraucht. Morgen geht es weiter."); zeigeDeck(); return; }
  const neu = !S.matches[k.id];
  const funkt = wischen(k, true, null);
  // Ehrlich statt falscher Hoffnung (Store-Fund HOCH): unter 55 % Passung wufft in
  // der Beispiel-Runde deterministisch NIEMAND zurück, das sagen wir genau so.
  if (funkt && neu && !S.matches[k.id]) statusBand("Euer Wuff ist raus. In der Beispiel-Runde wuffen nur Profile ab 55 % Passung zurück, echte Nachbarn entscheiden später selbst.");
}

// Warum ihr passt: EIN Kasten für das Match-Fenster (Laura, 12.11.2026: „Gemeinsam“ und „Warum ihr passt“ überschneiden sich).
// Die Gründe der Passung stehen zuerst. Was die frühere „Gemeinsam“-Zeile zusätzlich sagte (gleiche Größe, gemeinsame
// Spielweisen, gleiches Viertel), kommt nur dazu, wenn kein Grund es schon sagt: nichts geht verloren, nichts steht doppelt.
// Der Hinweis zur Sicherheit ist kein Grund und steht darunter (passtKastenHtml).
function passtGruende(k) {
  const p = S.profil || {}, echt = (k.gruende || []).filter((g) => !g.startsWith("Hinweis"));
  const z = echt.slice();
  if (p.groesse && k.groesse && p.groesse === k.groesse && !echt.some((g) => /^Gleiche Größenklasse/.test(g))) z.push(`Gleiche Größe (${L(GROESSEN, k.groesse)})`);
  const spiel = (k.spiel || []).filter((s) => s !== "solo" && (p.spiel || []).includes(s));
  if (spiel.length && !echt.some((g) => /^Beide (mögen|sind lieber für sich)/.test(g))) z.push("Beide mögen " + spiel.slice(0, 2).map((s) => L(SPIEL, s)).join(" und "));
  if (p.viertel && k.viertel && p.viertel === k.viertel && !echt.some((g) => /^Gleiches Viertel/.test(g))) z.push(`Beide in ${k.viertel}`);
  return z;
}
function passtKastenHtml(k) {
  const z = passtGruende(k);
  return z.length ? `<div class="grund" data-passt><p class="caps" style="margin:0 0 4px">Warum ihr passt</p><ul style="margin:0;padding-left:16px">${z.map((g) => `<li>${esc(g)}</li>`).join("")}</ul></div>` : "";
}
// Der Sicherheitshinweis (Größe, Rüde und nicht kastriert) bleibt im Match-Fenster sichtbar, er wandert nicht unter „Mehr zu …“.
const passtHinweiseHtml = (k) => (k.gruende || []).filter((g) => g.startsWith("Hinweis"))
  .map((h) => `<p class="klein" data-match-hinweis style="margin:8px 0 0;color:var(--alert)">${esc(h)}</p>`).join("");
function paarFotosHtml(k) {
  const leer = `<span class="fotoleer">${PFOTE_SVG}</span>`;
  const eigen = S.profil.hundFoto || S.profil.foto;
  return `<div class="paarfotos">${eigen ? `<img src="${esc(eigen)}" alt="">` : leer}${k.foto ? `<img src="${esc(k.foto)}" alt="">` : leer}</div>`;
}
function matchKopfHtml(k) {
  // Ohne Logo und ohne „Gemeinsam“-Zeile (Laura, 12.11.2026): die Fotos tragen den Kopf, die Gründe stehen unter „Mehr zu …“.
  return `${paarFotosHtml(k)}
    <p class="caps" style="margin:0 0 2px">Doppel-Wuff</p>
    <p class="disp" style="font-size:1.375rem;margin:0">${esc(S.profil.hund)} und ${esc(k.hund)} wollen zusammen los!</p>`;
}
// Match-Fenster auf das Nötige (Laura, 14.11.2026: „zu überladen“): Im Kopf stehen neben dem Namen nur Größe, Energie,
// Spielweise und Verträglichkeit des anderen Hundes. Fehlt eine Angabe, fehlt ihre Zeile; ein leeres Feld steht nie da.
const MATCH_FAKTEN = [["groesse", "Größe"], ["energie", "Energie"], ["spiel", "Spielt gern"], ["vertraeglich", "Verträglich"]];
function matchFaktenHtml(k) {
  const liste = (werte, tabelle) => (werte || []).map((x) => L(tabelle, x)).filter(Boolean).join(", ");
  const wert = { groesse: k.groesse ? L(GROESSEN, k.groesse) : "", energie: k.energie ? L(ENERGIEN, k.energie) : "",
    spiel: liste(k.spiel, SPIEL), vertraeglich: liste(k.vertraeglich, VERTRAEGLICH) };
  const zeilen = MATCH_FAKTEN.filter(([s]) => wert[s]).map(([s, t]) => `<div data-match-fakt="${s}"><dt>${t}</dt><dd>${esc(wert[s])}</dd></div>`).join("");
  return zeilen ? `<dl class="match-fakten">${zeilen}</dl>` : "";
}
// Alles Weitere steht zugeklappt unter „Mehr zu <Name>“: Rasse, Alter, Viertel, der Satz zum Fenster und „Warum ihr passt“.
function matchMehrHtml(k, satz, fakten = "") {
  const a = Number(k.alter);
  const alter = !Number.isFinite(a) || k.alter == null || k.alter === "" ? "" : a >= 2 ? `${Math.floor(a)} Jahre` : a >= 1 ? "1 Jahr" : "unter einem Jahr";
  const zeile = [k.rasse, alter, k.viertel].filter(Boolean).map((x) => esc(x)).join(" · ");
  return `<details class="match-mehr" data-match-mehr><summary>Mehr zu ${esc(k.hund)}</summary>
    ${zeile ? `<p class="klein" style="margin:6px 0 0">${zeile}</p>` : ""}
    ${fakten}
    ${satz ? `<p class="klein" style="margin:6px 0 0">${satz}</p>` : ""}
    ${passtKastenHtml(k)}</details>`;
}
// Das ganze Fenster für beide Wege (Beispiel-Runde in app.js, Konto in konto.js). Beide Sätze sind schon maskiert:
// „sichtbar“ steht im Kopf (das „Beispiel“ der Beispiel-Runde darf nie zugeklappt sein), „mehr“ unter „Mehr zu …“.
// Design-Durchgang 15.12.2026 (Felix' Ja zu allen sechs Paketen): Der Match-Moment ist kein Formular mehr. Oben stehen beide Hundefotos
// groß, darunter der Satz und genau eine Zeile „Warum ihr passt“ (der erste Grund, matchWarumHtml); die vier Angaben (Größe, Energie,
// Spielweise, Verträglichkeit) liegen jetzt mit Rasse, Alter und Viertel zugeklappt unter „Mehr zu …“. Der Sicherheitshinweis bleibt sichtbar.
function matchWarumHtml(k) {
  const g = passtGruende(k)[0];
  return g ? `<p class="match-warum" data-match-warum><span class="caps">Warum ihr passt</span> ${esc(g)}</p>` : "";
}
function matchFensterHtml(k, { sichtbar = "", mehr = "" } = {}) {
  return `<div class="ovl mitte"><div class="sheet match" role="dialog" aria-modal="true" aria-label="Neues Match" style="text-align:center">
    ${matchKopfHtml(k)}
    ${sichtbar ? `<p class="klein" style="margin:4px 0 0">${sichtbar}</p>` : ""}
    ${matchWarumHtml(k)}
    ${passtHinweiseHtml(k)}
    ${matchMehrHtml(k, mehr, matchFaktenHtml(k))}
    <div class="aktionen">
      <button class="btn btn-sun" id="m-chat">Nachricht schreiben</button>
      <button class="btn btn-ghost" id="m-weiter">Später</button>
    </div></div></div>`;
}

function zeigeMatch(k) {
  const o = el(matchFensterHtml(k, { sichtbar: `${esc(k.hund)} ist ein Beispiel-Profil und antwortet automatisch, damit du den Weg bis zum Spieltreff siehst.` }));
  // „Heute empfohlen“ steht hier nicht mehr (Laura, 12.11.2026). Die Gassirunden bleiben erreichbar: Reiter Community, Runden,
  // und die Karte am Ende der 25 Wischer (zeigeDeck).
  document.body.appendChild(o); dialogFokus(o);
  o.querySelector("#m-chat").onclick = () => { o.remove(); wechsle("chats", k.id); };
  o.querySelector("#m-weiter").onclick = () => { o.remove(); zeigeDeck(); };
  // Fokus erst im nächsten Frame: wer den Gruß mit der Return-Taste sendet, dessen
  // keypress landete sonst direkt auf „Schreiben" - das Match-Overlay blitzte auf
  // und der Nutzer stand ungefragt im Chat (Flotten-Fund).
  requestAnimationFrame(() => {
    const b = o.querySelector("#m-chat");
    // preventScroll: der Fokus auf den unteren Knopf scrollte das Sheet nach
    // unten - auf dem SE mit großer Schrift war „Doppel-Wuff!" samt Hunde-Paar
    // unsichtbar, das Fenster öffnete mitten im Text (Rückkehr-Fund).
    if (b) b.focus({ preventScroll: true });
    const sheet = o.querySelector(".sheet");
    if (sheet) sheet.scrollTop = 0;
  });
  escFalle(o, () => { o.remove(); zeigeDeck(); });
  // Backdrop-Tap schließt auch (Flotten-Fund: der Tap daneben zog nur den Fokus ab
  // und legte damit sogar den Escape-Weg lahm - keydown bubbelt nur aus dem Fokus).
  o.addEventListener("click", (e) => { if (e.target === o) { o.remove(); zeigeDeck(); } });
}

// ---------- Chats ----------
// Die Beispiel-Antwort richtete sich nach der ANZAHL der Nachrichten, nie nach
// ihrem Inhalt: drei begeisterte Sätze im Wechsel. Wer schrieb „mein Hund hat
// Angst, bitte Abstand", bekam „Klingt gut! Luna ist dabei." - und wer absagte,
// bekam eine Zusage. Das ist genau die Szene, wegen der Menschen solchen Apps
// misstrauen, und sie kann jemanden auf eine Wiese bringen, auf die er nicht will.
//
// Der Bot bleibt ein Bot (er steht als „antwortet automatisch" gekennzeichnet da)
// und bleibt deterministisch. Aber er überfährt keine Sorge und kein Nein mehr.
// DREI STUFEN, und sie prüfen die AUSSAGE, nicht nackte Wortstämme. Die erste
// Fassung vom 30.08. suchte nach „tot", „verloren", „krebs" - und antwortete
// auf „Suki ist ja tot süß!", auf einen verlorenen Schlüssel und auf einen Krebs
// im Aquarium mit einer Kondolenz. Gleichzeitig ließ sie „eingeschlafen" durch,
// also genau das Wort, das Hundeleute wirklich schreiben, und kannte keinen
// einzigen Ausdruck für Selbstgefährdung: „Ich denke daran, mir etwas anzutun."
// bekam „Klingt gut - Mochi wäre dabei." (Rückkehr-Runde 30.08.).
//
// „t" kommt mit Leerzeichen vorn und hinten und ist kleingeschrieben.
function schwereLage(t) {
  // Wörter, die einen Trauerausdruck ENTSCHÄRFEN: „tot süß", ein verlorener
  // Schlüssel, ein weggelaufener Hund, ein Krebs im Aquarium.
  const harmlos = /(tot\s?(süß|suess|schick|sicher|langweilig|müde|muede|schön|schoen|chic|lustig|ernst)|totlangweilig|weggelaufen|entlaufen|abgehauen|ausgebüxt|ausgebuext|aquarium|einsiedler|krabbe|schlüssel|schluessel|geldbeutel|portemonnaie|handschuh|spiel verloren|turnier|wette)/;

  // 1) SELBSTGEFÄHRDUNG. Steht vor allem anderen.
  // Die Zu-Infinitive MÜSSEN mit: „mir etwas anzutun", „mir das Leben zu nehmen"
  // ist die Form, in der so ein Satz tatsächlich geschrieben wird.
  if (/(mir (etwas|was) an(zu)?tun|mir das leben (zu )?nehmen|leben (zu )?nehmen|umbringen|suizid|selbstmord|freitod|nicht mehr leben|aus dem leben|schluss machen mit dem leben|nicht mehr weiterleben|mach schluss)/.test(t))
    return "selbst";

  // 2) NOT - Verzweiflung ohne ausgesprochene Selbstgefährdung.
  // „allein" nur, wenn es um MICH geht. „Sie ist ganz allein zu Hause, wenn ich
  // arbeite" ist der normalste Hundehalter-Satz überhaupt und keine Not.
  const notWorte = /(kann nicht mehr|kann einfach nicht mehr|am ende meiner kraft|am ende bin|halte das nicht aus|halte es nicht (mehr )?aus|weiß nicht (mehr )?weiter|weiss nicht (mehr )?weiter|verzweifelt|depress|niemanden mehr|(mir|es) geht (es )?(gerade )?(sehr )?schlecht|geht mir (gerade )?(sehr )?schlecht|schaffe das nicht mehr)/;
  const alleinIch = /(ich bin (gerade )?(so |sehr |ganz |völlig |voellig |total )?allein|fühle mich (so |sehr )?allein|fuehle mich (so |sehr )?allein)/;
  if ((notWorte.test(t) || alleinIch.test(t)) && !harmlos.test(t)) return "not";

  // 3) TRAUER - Tod eines Tieres oder Menschen, schwere Krankheit.
  if (harmlos.test(t)) return null;
  if (/(gestorben|verstorben|eingeschläfert|eingeschlaefert|einschläfern|einschlaefern|eingeschlafen|entschlafen|begraben|beerdigt|von uns gegangen|über die (regenbogen)?brücke|ueber die (regenbogen)?bruecke|regenbogenbrücke|regenbogenbruecke|im sterben|liegt im sterben|todkrank|unheilbar|austherapiert|abschied nehmen|gehen lassen (müssen|muessen)|(müssen|muessen) wir gehen lassen|letzter gang|einschläfern lassen|einschlaefern lassen)/.test(t))
    return "trauer";
  // „ist tot" nur als Aussage, nicht als Verstärker.
  if (/\b(ist|sind|war| war en|wurde) (leider )?tot\b|\btot aufgefunden\b/.test(t)) return "trauer";
  // Krebs/Tumor nur mit Lebewesen-Bezug.
  if (/hat (krebs|einen tumor|metastasen)|\b(krebs|tumor)diagnose/.test(t)) return "trauer";
  if (/(krebs|tumor|metastasen)/.test(t) && /(hund|hündin|huendin|rüde|ruede|katze|mein|meine|unser|unsere|er hat|sie hat|diagnose)/.test(t))
    return "trauer";
  // „verloren" nur, wenn es nicht ums Suchen geht.
  if (/(haben (wir|ihn|sie) verloren|verloren\b)/.test(t)
      && /(hund|hündin|huendin|rüde|ruede|katze|ihn|sie|mein|meine|unser)/.test(t)
      && !/(such|find|wieder da|gefunden|vermisst|entlaufen|weggelaufen)/.test(t))
    return "trauer";
  return null;
}
const TELEFONSEELSORGE = "Die Telefonseelsorge ist rund um die Uhr da, kostenlos und anonym: 0800 111 0 111 oder 116 123.";
function schwereAntwort(lage) {
  if (lage === "selbst")
    return "Das klingt sehr schwer, und ich bin hier nur ein automatisches Beispiel-Profil. Ich kann dir nicht helfen. Bitte sprich mit einem Menschen. " + TELEFONSEELSORGE;
  if (lage === "not")
    return "Das tut mir leid. Ich bin hier nur ein Beispiel-Profil und kann dir nicht wirklich zur Seite stehen. Dafür ist ein Mensch der richtige Ort. " + TELEFONSEELSORGE;
  return "Das tut mir leid. Ich bin hier nur ein Beispiel-Profil und kann dir dabei nicht wirklich zur Seite stehen. Dafür ist ein Mensch der richtige Ort, nicht diese App.";
}
function beispielAntwort(text, k, lauf) {
  const t = " " + String(text || "").toLowerCase() + " ";
  const hund = k ? k.hund : "Wir";
  // SCHWERE NACHRICHT - steht vor allem anderen. Auf „Mein Hund ist gestern
  // gestorben." antwortete das Beispielprofil mit „Klingt gut - Charly wäre dabei."
  // (Zielnutzer-Fund, 30.08.). In einer Hunde-Community ist der tote Hund kein
  // Randfall, sondern eine Nachricht, die überdurchschnittlich oft kommt. Die
  // Kennzeichnung „antwortet automatisch" entschuldigt den Ton nicht.
  //
  // Der Bot tröstet NICHT und tut nicht so, als verstünde er - er sagt, was wahr
  // ist: Hier steht eine Maschine, und dafür ist das der falsche Ort.
  const lage = schwereLage(t);
  if (lage) return schwereAntwort(lage);
  // Sorge oder Sicherheitshinweis - nie mit Begeisterung beantworten
  // „Leine" allein ist keine Sorge („wir lassen ihn ohne Leine laufen" ist das
  // Gegenteil). Sie zählt nur mit Bitte/Muss davor oder dahinter.
  if (/angst|ängstlich|aengstlich|unsicher|abstand|vorsichtig|schüchtern|schuechtern|reaktiv|knurrt|beißt|beisst|langsam|ruhig angehen|zeit brauch|braucht zeit|zeit zum warmwerden|warmwerden|nicht so gut mit|verträgt sich nicht|vertraegt sich nicht/.test(t)
    || /(bitte|erst|nur|muss|müssen|unbedingt|lasst?\b[^.!?]*)\s+an\s+(der|die)\s+leine/.test(t) || /leine\s*(lassen|bleiben|anfangen|beginnen)/.test(t))
    return `Danke, dass du das sagst. Dann lassen wir ${hund} beim ersten Mal an der Leine und gehen es ruhig an. Sagt einfach, was ihr braucht.`;
  // Ein Nein bleibt ein Nein - aber ein GEGENVORSCHLAG ist keins: „leider nicht
  // Samstag, aber Sonntag?" wurde als Absage geschluckt und der Vorschlag
  // ignoriert (Rückkehr-Fund). Wer eine Alternative anbietet, bekommt sie bestätigt.
  const klingtNachAbsage = /\bnein\b|doch nicht|passt nicht|lieber nicht|keine zeit|absagen|abmelden|klappt nicht|geht nicht|schaffe es nicht|komm(t|en|e)? nicht|nicht komm(t|en|e)?|leider/.test(t);
  const bietetAlternative = /\baber\b|stattdessen|\bstatt\b|lieber (um|am|frueh|früh|abends|morgens|mittags)|wie wär|wie waer|können wir|koennen wir|geht auch|würde .*gehen|wuerde .*gehen/.test(t) && t.includes("?");
  if (klingtNachAbsage && bietetAlternative)
    return "Das klingt nach einem anderen Termin. Schreibt einfach, wann es euch passt, wir richten uns nach euch.";
  if (klingtNachAbsage)
    return "Alles gut, kein Problem. Meldet euch einfach, wenn es wieder passt.";
  // Eine Frage nicht mit einer Zusage beantworten - der Bot weiß es schlicht nicht
  if (t.includes("?"))
    return `Da bin ich als Beispiel-Profil überfragt. Schreib einfach, was für euch passt, dann richten wir uns danach.`;
  // Rest: freundlich, aber ohne Überschwang
  return [
    `Klingt gut, ${hund} wäre dabei.`,
    "Gerne. Wann passt es euch?",
    `${hund} freut sich. Sagt Bescheid, was für euch geht.`,
  ][lauf % 3];
}

function kontaktBeenden(id) {
  const k = HUNDE.find((h) => h.id === id);
  const name = k ? paarName(k) : "Dieser Kontakt";
  // Gleiches Overlay-Muster wie der Datenexport: eigenes Sheet mit Dialog-Semantik,
  // Escape-Falle und Klick auf den Hintergrund.
  const o = el(`<div class="ovl mitte"><div class="sheet" role="dialog" aria-modal="true" aria-label="Kontakt beenden">
    <p class="disp" style="font-size:1.1875rem;margin:0 0 8px">Kontakt beenden?</p>
    <p style="margin:0 0 10px">${esc(name)} verschwinden aus deinen Chats und Matches und tauchen
    weder im Entdecken-Deck noch in der Spontan-Runde wieder auf.</p>
    <p class="klein" style="margin:0 0 14px">Melden geht in dieser Version nicht, und das sagen wir lieber,
    als einen Knopf hinzustellen, der nichts tut: Alle Gegenüber sind Beispiel-Profile, es gibt niemanden
    zu melden und keinen Server, an den eine Meldung ginge. Mit echten Nachbarn kommt der Melde-Weg dazu.</p>
    <div class="aktionen">
      <button class="btn btn-ghost" id="beenden-nein">Abbrechen</button>
      <button class="btn btn-sun" id="beenden-ja">Kontakt beenden</button>
    </div></div></div>`);
  document.body.appendChild(o); dialogFokus(o);
  const zu = () => o.remove();
  o.querySelector("#beenden-nein").onclick = zu;
  o.addEventListener("click", (e) => { if (e.target === o) zu(); });
  escFalle(o, zu);
  o.querySelector("#beenden-nein").focus();
  o.querySelector("#beenden-ja").onclick = () => {
    if (!S.beendet.includes(id)) S.beendet.push(id);
    delete S.matches[id];
    if (S.chatEntwurf) delete S.chatEntwurf[id];
    if (!S.gesehen.includes(id)) S.gesehen.push(id);
    chatOffen = null;   // das Gespräch ist weg, es bleibt die Liste
    sichern(); zu(); zeigeChats();
    // „sind": Der Name ist ein PAAR aus Hund und Mensch. Zwei Zeilen vorher im
    // Dialog steht es richtig („verschwinden") - die App widersprach sich in
    // derselben Handlung selbst (Rückkehr-Fund, 30.08.).
    statusBand(name + " sind raus. Der Kontakt taucht nicht mehr auf.");
  };
}

function zeigeChatsPlay() {
  const m = $("main");
  $("#kopfrechts").textContent = "";
  let ids = matchIdsSortiert();
  // Verwaiste IDs (künftige Umnummerierung der Beispiele) selbstheilen statt einer
  // stummen weißen Chats-Seite (Härtungs-Fund).
  const verwaist = ids.filter((id) => !HUNDE.some((h) => h.id === id));
  if (verwaist.length) { verwaist.forEach((id) => delete S.matches[id]); sichern(); ids = matchIdsSortiert(); }
  if (!ids.length) {
    const anderswo = anderswoGespeichert();
    m.innerHTML = `<div class="card deck-leer"><p class="gross">Noch keine Chats.</p>
      <p>Wisch unter <b>Entdecken</b>: sobald es funkt, schreibt ihr hier.</p>
      ${anderswo.length ? `<p class="klein" style="margin-top:10px">In ${esc(aufzaehlung(anderswo.map((x) => x.stadt), "und"))} ${anderswo.reduce((a, b) => a + b.n, 0) === 1 ? "liegt ein Kontakt, er ist" : "liegen " + anderswo.reduce((a, b) => a + b.n, 0) + " Kontakte, sie sind"} wieder da, wenn du die Stadt zurückwechselst.</p>` : ""}
      <button class="btn btn-sun" style="width:100%;margin-top:12px" id="leer-entdecken">Zum Entdecken</button></div>`;
    $("#leer-entdecken").onclick = () => wechsle("entdecken");
    return;
  }
  if (chatOffen !== null && S.matches[chatOffen] && HUNDE.some((h) => h.id === chatOffen)) zeigeChatEinzel(chatOffen);
  else { chatOffen = null; zeigeChatListe(ids); }
}

// Seit 17.10.2026 (Felix: „wie bei Tinder“) ist Chats eine Liste. Das Gespräch mit Verlauf, Spieltreff und
// Eingabefeld öffnet erst ein Tipp auf die Zeile; alle Gespräche mit zwölf Eingabefeldern untereinander
// waren kein Chat-Modul, sondern eine lange Seite.
let chatOffen = null;       // id des geöffneten Gesprächs, null = die Liste
let chatSchutzBis = 0;      // bis dahin schluckt die Einzelansicht Tipps (Doppeltipp auf die Zeile)
const chatSichtbar = (id) => S.tab === "chats" && chatOffen === id;
const chatVorschau = (mt) => {
  const kurz = (t) => { const s = String(t).replace(/\s+/g, " ").trim(); return s.length > 48 ? s.slice(0, 47).trimEnd() + "…" : s; };
  if (mt.treff) return "Spieltreff: " + kurz(mt.treff);
  const letzte = mt.nachrichten[mt.nachrichten.length - 1];
  if (!letzte) return "Noch keine Nachricht";
  return (letzte.von === "ich" ? "Du: " : "") + kurz(letzte.text);
};
function zeigeChatListe(ids) {
  const m = $("main");
  m.innerHTML = `<ul class="chatliste"></ul>`;
  const ul = m.querySelector(".chatliste");
  ids.forEach((id) => {
    const k = HUNDE.find((h) => h.id === id); if (!k) return;
    const mt = S.matches[id];
    const neu = ungelesenZahl(mt);
    const li = el(`<li><button type="button" class="chatzeile${neu ? " neu" : ""}" data-chat-auf="${id}"
        aria-label="Chat mit ${esc(paarName(k))}${neu ? `, ${neu} ungelesen` : ""}">
      ${k.foto ? `<img src="${k.foto}" alt="" class="zfoto">` : `<span class="zfoto zleer" aria-hidden="true">${PFOTE_SVG}</span>`}
      <span class="ztext"><span class="zname">${esc(paarName(k))}</span><span class="zvorschau">${esc(chatVorschau(mt))}</span></span>
      <span class="zrechts"><span class="beispiel">Beispiel</span>${neu ? `<span class="zpunkt" aria-hidden="true">${neu > 9 ? "9+" : neu}</span>` : ""}</span>
    </button></li>`);
    ul.appendChild(li);
    li.querySelector("button").onclick = () => oeffneChat(id, true);
  });
}
function oeffneChat(id, vonListe) {
  if (chatOffen !== null) return;   // ein zweiter Tipp öffnet nichts ein zweites Mal
  chatOffen = id;
  chatSchutzBis = vonListe ? Date.now() + 350 : 0;
  window.scrollTo(0, 0);
  zeigeChats();
  chatTitelFokus();
}
function chatZu() {
  if (chatOffen === null) return;
  const war = chatOffen;
  chatOffen = null;
  window.scrollTo(0, 0);
  zeigeChats();
  fokusNach(`[data-chat-auf="${war}"]`);
}
// Der Fokus springt auf den Namen des Gesprächs: wer per Screenreader öffnet, hört, wo er jetzt ist.
function chatTitelFokus() {
  const h = document.getElementById("chat-titel");
  if (h) h.focus({ preventScroll: true });
}
// Eine Antwort kam in der Liste an: neu zeichnen, ohne dass der Fokus auf BODY fällt.
function listeNeu() {
  const a = document.activeElement;
  const id = a && a.dataset ? a.dataset.chatAuf : null;
  zeigeChats();
  if (id) fokusNach(`[data-chat-auf="${id}"]`);
}
// Doppeltipp auf die Zeile: der zweite Tipp träfe sonst, was in der Einzelansicht an derselben Stelle liegt.
document.addEventListener("click", (e) => {
  if (Date.now() < chatSchutzBis && S.tab === "chats" && e.target.closest && e.target.closest("main")) {
    e.stopPropagation(); e.preventDefault();
  }
}, true);
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || S.tab !== "chats") return;
  const dwOffen = DOGWALKER && chatArt === "dogwalker" && dwChatOffen !== null;
  if (chatOffen === null && !dwOffen) return;
  // Ein offenes Fenster oder das „…"-Menü schließt Escape zuerst.
  if (document.querySelector(".ovl") || document.querySelector(".chatmenue:not([hidden])")) return;
  if (dwOffen) dwChatZu(); else chatZu();
});

// Chats mit zwei Reitern (Laura/Felix, 18.10.2026): Playmatches und Dogwalker. Jeder Reiter trägt eine
// kleine Zahl: wie viele seiner Chats Ungelesenes haben. Sie steht nur da, wenn sie größer als null ist,
// ist sonnengelb wie der Punkt in der Liste und blinkt nicht. Ohne DOGWALKER bleibt es die eine Liste.
let chatArt = "play";       // welcher Reiter gewählt ist; nicht gespeichert
let dwChatOffen = null;     // id des geöffneten Dogwalker-Gesprächs, null = die Liste
function zeigeChats() {
  const nb = nachbarnAusKonto(); if (nb) return nb.chats();
  if (!DOGWALKER) return zeigeChatsPlay();
  const m = $("main");
  $("#kopfrechts").textContent = "";
  document.body.classList.remove("deck-fest", "auf-start");
  if (chatArt === "dogwalker") zeigeDwChats(m);
  // Mit Hund und Gegenüber gilt die Playmatch-Liste wie bisher; sonst steht dort ehrlich die leere Karte.
  else if (GEGENUEBER && S.profil) zeigeChatsPlay();
  else { m.innerHTML = ""; m.appendChild(leererReiter("chats")); }
  // Im offenen Gespräch steht oben nur der Weg zurück, keine Reiter.
  if (m.querySelector("[data-chats-zurueck]")) return;
  const arten = [["play", "Playmatches", playUngelesen()], ["dogwalker", "Dogwalker", dwUngelesen()]];
  const leiste = el(`<div class="reiter" role="tablist" aria-label="Chat-Arten">` + arten.map(([k, name, n]) =>
    `<button type="button" role="tab" id="chatreiter-${k}" data-chatreiter="${k}" aria-selected="${chatArt === k}"
      tabindex="${chatArt === k ? 0 : -1}"${n ? ` aria-label="${name}, ${n} ${n === 1 ? "Chat" : "Chats"} mit Ungelesenem"` : ""}>${name}${n
        ? `<span class="rzahl" data-rzahl="${k}" aria-hidden="true">${n > 9 ? "9+" : n}</span>` : ""}</button>`).join("") + `</div>`);
  m.insertBefore(leiste, m.firstChild);
  const waehle = (k) => { if (k === chatArt) return; chatArt = k; dwChatOffen = null; zeigeChats(); fokusNach(`#chatreiter-${k}`);
    const kn = document.getElementById(`chatreiter-${k}`);
    if (kn) melde(`${(kn.getAttribute("aria-label") || kn.textContent).trim()}, Reiter gewählt`); };
  leiste.addEventListener("click", (ev) => { const b = ev.target.closest("[data-chatreiter]"); if (b) waehle(b.dataset.chatreiter); });
  leiste.addEventListener("keydown", (ev) => {
    if (ev.key !== "ArrowRight" && ev.key !== "ArrowLeft") return;
    ev.preventDefault();
    waehle(chatArt === "play" ? "dogwalker" : "play");
  });
}
function zeigeDwChats(m) {
  const ids = dwChatIds();
  if (dwChatOffen !== null && !S.dwChats[dwChatOffen]) dwChatOffen = null;
  if (dwChatOffen !== null) return zeigeDwEinzel(m, dwChatOffen);
  m.innerHTML = "";
  if (!ids.length) { m.appendChild(leererReiter("dwchats")); return; }
  const ul = el(`<ul class="chatliste"></ul>`);
  m.appendChild(ul);
  ids.forEach((id) => {
    const c = S.dwChats[id], neu = ungelesenZahl(c);
    const letzte = c.nachrichten[c.nachrichten.length - 1];
    const vorschau = letzte ? (letzte.von === "ich" ? "Du: " : "") + String(letzte.text).replace(/\s+/g, " ").trim().slice(0, 48) : "Noch keine Nachricht";
    const li = el(`<li><button type="button" class="chatzeile${neu ? " neu" : ""}" data-dwchat-auf="${id}"
        aria-label="Chat mit ${esc(c.name)}${neu ? `, ${neu} ungelesen` : ""}">
      ${c.foto ? `<img src="${esc(c.foto)}" alt="" class="zfoto">` : `<span class="zfoto zleer" aria-hidden="true">${PFOTE_SVG}</span>`}
      <span class="ztext"><span class="zname">${esc(c.name)}</span><span class="zvorschau">${esc(vorschau)}</span></span>
      <span class="zrechts">${neu ? `<span class="zpunkt" aria-hidden="true">${neu > 9 ? "9+" : neu}</span>` : ""}</span>
    </button></li>`);
    ul.appendChild(li);
    li.querySelector("button").onclick = () => { dwChatOffen = id; window.scrollTo(0, 0); zeigeChats(); chatTitelFokus(); };
  });
}
function dwChatZu() {
  if (dwChatOffen === null) return;
  const war = dwChatOffen;
  dwChatOffen = null;
  window.scrollTo(0, 0);
  zeigeChats();
  fokusNach(`[data-dwchat-auf="${war}"]`);
}
// Das Gespräch ist nur zu lesen: ohne Server kommt nichts zu einem Dogwalker, und die App tut nicht so.
function zeigeDwEinzel(m, id) {
  const c = S.dwChats[id];
  // Wer das Gespräch aufmacht, hat gesehen, was darin steht.
  if (c.gelesen !== c.nachrichten.length) { c.gelesen = c.nachrichten.length; sichern(); }
  m.innerHTML = `<div class="chatleiste"><button type="button" class="chat-zurueck" data-chats-zurueck aria-label="Zurück zur Chat-Liste"><span aria-hidden="true">‹</span> Chats</button></div>`;
  m.querySelector("[data-chats-zurueck]").onclick = () => dwChatZu();
  m.appendChild(el(`<section class="card chatkarte" data-dwchat style="padding:14px;margin-bottom:12px">
    <h2 class="disp" id="chat-titel" tabindex="-1" style="margin:0 0 8px;font-size:1.1875rem">${esc(c.name)}</h2>
    ${c.nachrichten.length ? c.nachrichten.map((n) => `<p class="${n.von === "ich" ? "ich" : "er"}" style="margin:0 0 7px">${esc(n.text)}</p>`).join("")
      : `<p class="klein" style="margin:0">Noch keine Nachricht.</p>`}
    <p class="klein" style="margin:10px 0 0">Hier lässt sich noch nicht antworten. Das kommt in einer späteren Version, mit echten Menschen. ${MARKE} vermittelt nur den Kontakt.</p>
  </section>`));
}

function zeigeChatEinzel(id) {
  const m = $("main");
  const k = HUNDE.find((h) => h.id === id);
  const mt = S.matches[id];
  // Wer das Gespräch aufmacht, hat gesehen, was darin steht.
  if (mt.gelesen !== mt.nachrichten.length) { mt.gelesen = mt.nachrichten.length; sichern(); }
  m.innerHTML = `<div class="chatleiste"><button type="button" class="chat-zurueck" data-chats-zurueck aria-label="Zurück zur Chat-Liste"><span aria-hidden="true">‹</span> Chats</button></div>`;
  m.querySelector("[data-chats-zurueck]").onclick = () => chatZu();
  {
    const c = el(`<section class="card chatkarte" style="padding:14px;margin-bottom:12px">
      <div class="chatkopf">
        ${k.foto ? `<img src="${k.foto}" alt="" style="width:44px;height:44px;border-radius:50%;object-fit:cover">` : ""}
        <div class="kopftext"><h2 class="disp" id="chat-titel" tabindex="-1" style="margin:0;font-size:1rem">${esc(paarName(k))}</h2><span class="beispiel">Beispiel · antwortet automatisch</span></div>
        <button type="button" class="menue-auf" data-menue="${id}" aria-haspopup="menu" aria-expanded="false" aria-controls="menue-${id}" aria-label="Mehr zu ${esc(paarName(k))}">…</button>
        <div class="chatmenue" id="menue-${id}" role="menu" hidden>
          <button type="button" role="menuitem" data-beenden="${id}" aria-label="Kontakt zu ${esc(paarName(k))} beenden">Kontakt beenden</button>
        </div>
      </div>
      <div id="chat-${id}" class="chatlauf" style="margin-top:10px"></div>
      ${mt.treff
        ? `<div class="grund"><b>Spieltreff geplant:</b> ${esc(mt.treff)}<br><span class="klein">Beim ersten Treffen: öffentlicher Ort, Hunde erst an der Leine.</span>
           ${treffOrtZeile(treffOrtZu(mt.treff))}
           <button class="chip" data-treff-weg="${id}" style="margin-top:8px">Termin ändern</button></div>`
        // Die GRUPPE traegt den Namen des Gegenuebers: dieselben drei Termine stehen
        // in jedem Chat, und ohne Gruppennamen sind sie beim Springen von Knopf zu
        // Knopf nicht auseinanderzuhalten (Zielnutzer-Fund 06.09.). Der Name gehoert
        // nicht an jeden einzelnen Knopf - das waere dreimal derselbe lange Satz.
        : `<div style="margin-top:10px" role="group" aria-label="Spieltreff mit ${esc(paarName(k))} planen"><p class="caps">Spieltreff planen</p>
          <p class="sicher" style="margin:0 0 8px">${STADT_TREFF_ORTE[S.stadt]
            ? "Alle drei Orte sind öffentlich und tagsüber belebt. Beim ersten Treffen: Hunde erst an der Leine, und sag jemandem, wo du bist."
            : treffOrte()[0].key
            // Erzeugte Orte sind echte Parks mit echter Geometrie - aber „öffentlich
            // und tagsüber belebt" ist eine Ortskenntnis, die niemand geprüft hat
            // (Zielnutzer-Fund, schwer: der Satz stand über drei Wäldern, die die
            // App selbst als „Ruhig" führt).
            ? "Die Orte kommen aus euren Gassirunden. Beim ersten Treffen: öffentlicher Ort, Hunde erst an der Leine, und sag jemandem, wo du bist."
            : `Für ${esc(stadtName())} schlagen wir noch keine Orte vor. Den macht ihr im Chat aus. Beim ersten Treffen: öffentlicher Ort, Hunde erst an der Leine, und sag jemandem, wo du bist.`}</p>` +
          // Der Ort im Viertel des Matches zuerst - wer sich in Neuhausen
          // verabredet, will nicht als Erstes den Englischen Garten lesen.
          treffOrte().slice().sort((a, b) => {
            const va = (gassiRouten().find((r) => r.key === a.key) || {}).viertel;
            const vb2 = (gassiRouten().find((r) => r.key === b.key) || {}).viertel;
            return (vb2 === k.viertel ? 1 : 0) - (va === k.viertel ? 1 : 0);
          }).map((o) => `<button class="chip" data-treff="${esc(o.text)}">${o.text}</button>`).join("") + `<div data-ortslot></div></div>`}
      <!-- Der NAME gehoert in die Beschriftung: zwoelf Chats trugen zwoelf mal
           dasselbe "Nachricht schreiben" und "Senden" - wer per Ueberschrift oder
           Bedienelement springt, konnte sie nicht auseinanderhalten. -->
      <div class="eingabe"><input placeholder="Nachricht…" aria-label="Nachricht an ${esc(paarName(k))} schreiben" id="feld-${id}" maxlength="500"><button class="btn btn-sun" data-senden="${id}" aria-label="An ${esc(paarName(k))} senden">Senden</button></div>
    </section>`);
    m.appendChild(c);
    // Ein Fehlgriff auf einen der drei Chips schrieb den Termin sonst für immer
    // fest - es gab in der ganzen App keinen Weg zurück außer „Alles zurücksetzen"
    // (Flotten-Fund HOCH).
    const zurueck = c.querySelector("[data-treff-weg]");
    if (zurueck) zurueck.onclick = () => { S.matches[id].treff = null; delete treffEntwurf[id]; sichern(); zeigeChats(); };
    // Kontakt beenden: der einzige Ausweg war bisher „Alles zurücksetzen" - also
    // das eigene Profil wegwerfen, um einen Kontakt loszuwerden. Ehrlich bleibt
    // dabei, was die App leisten kann: hier gibt es niemanden zu melden, weil
    // niemand Echtes da ist. Der Kontakt verschwindet aber wirklich und kommt
    // weder im Deck noch in der Spontan-Runde zurück.
    const beenden = c.querySelector("[data-beenden]");
    if (beenden) beenden.onclick = () => { menueZu(); kontaktBeenden(id); };
    // Das „…"-Menü im Chatkopf: „Kontakt beenden" steht nicht mehr unter „Senden", sondern
    // eine Tippfläche weiter weg. Escape und ein Tipp daneben schließen es, der Fokus geht zurück.
    const menueKnopf = c.querySelector("[data-menue]");
    const menue = c.querySelector(".chatmenue");
    function menueZu(fokus) {
      menue.hidden = true; menueKnopf.setAttribute("aria-expanded", "false");
      document.removeEventListener("click", ausserhalb, true);
      if (fokus) menueKnopf.focus();
    }
    function ausserhalb(e) { if (!menue.contains(e.target) && e.target !== menueKnopf) menueZu(); }
    menueKnopf.onclick = () => {
      if (!menue.hidden) return menueZu(true);
      menue.hidden = false; menueKnopf.setAttribute("aria-expanded", "true");
      document.addEventListener("click", ausserhalb, true);
      menue.querySelector("button").focus();
    };
    menue.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.stopPropagation(); menueZu(true); } });
    // Ein Treff entsteht durch ein Gespräch, nicht durch einen stillen Zustand:
    // vorher stand „Spieltreff geplant", ohne dass im Verlauf ein Wort dazu fiel
    // und ohne dass die Gegenseite je zugesagt hätte (Flotten-Fund).
    // Ein einziger Tipp verschickte den Terminvorschlag - ohne Nachfrage, und der
    // Sicherheitssatz stand erst DANACH da, 12,5 px, grau. Für eine App, die
    // Treffen mit Fremden anbahnt, ist das die falsche Reihenfolge. Jetzt wählt
    // der Chip nur aus; verschickt wird mit einem zweiten, bewussten Tipp.
    let treffWahl = null;
    c.querySelectorAll("[data-treff]").forEach((b) => b.onclick = () => {
      treffWahl = b.dataset.treff;
      treffEntwurf[id] = treffWahl;
      c.querySelectorAll("[data-treff]").forEach((x) => { x.classList.toggle("chip-on", x === b); x.setAttribute("aria-pressed", String(x === b)); });
      let senden = c.querySelector("[data-treff-senden]");
      if (!senden) {
        senden = el(`<button class="btn btn-sun" data-treff-senden style="width:100%;margin-top:8px;min-height:44px"></button>`);
        b.parentNode.appendChild(senden);
        senden.onclick = () => treffVerschicken();
      }
      // Was der Ort kann, steht VOR dem Senden da - nach dem Senden wäre es
      // eine Information über eine Entscheidung, die schon gefallen ist.
      const slot = c.querySelector("[data-ortslot]");
      if (slot) slot.innerHTML = treffOrtZeile(treffOrtZu(treffWahl));
      senden.textContent = `Vorschlag senden: ${treffWahl.split(" · ").slice(0, 2).join(", ")}`;
    });
    // Nach dem Neuaufbau die gemerkte Wahl wieder setzen - über denselben
    // Klickweg, damit Ortszeile und Sendeknopf entstehen wie bei einem echten Tipp.
    if (treffEntwurf[id]) {
      const wieder = [...c.querySelectorAll("[data-treff]")].find((b) => b.dataset.treff === treffEntwurf[id]);
      if (wieder) wieder.click(); else delete treffEntwurf[id];
    }
    const treffVerschicken = () => {
      if (!treffWahl) return;
      const gewaehlt = treffWahl;
      // Getippter Text geht nie stumm verloren (Interaktions-Gesetz 3): der
      // Re-Render nach der Treff-Wahl nimmt alle offenen Chat-Entwürfe mit.
      const tippt = {};
      m.querySelectorAll("input[id^=feld-]").forEach((f) => { if (f.value) tippt[f.id] = f.value; });
      const k2 = HUNDE.find((h) => h.id === id);
      // Der Vorschlag geht als NACHRICHT raus und wird beantwortet - vorher stand
      // „Spieltreff geplant" da, ohne dass im Verlauf ein Wort dazu fiel und ohne
      // dass die Gegenseite je zugesagt hätte (Flotten-Fund).
      // Der Vorschlag geht raus - „geplant" ist er damit noch nicht. Vorher stand
      // die Karte sofort auf „Spieltreff geplant", und wer die App in den 900 ms
      // bis zur Antwort schloss, hatte dauerhaft einen Termin, dem nie jemand
      // zugestimmt hat (Zielnutzer-Fund Kollateralprüfung, 25.08.).
      S.matches[id].nachrichten.push({ von: "ich", text: `Passt euch ${gewaehlt}?` });
      delete treffEntwurf[id]; sichern(); zeigeChats();
      Object.entries(tippt).forEach(([fid, v]) => { const f = document.getElementById(fid); if (f) f.value = v; });
      setTimeout(() => {
        const mt2 = S.matches[id];
        if (!mt2 || mt2.treff) return;
        // Nur zusagen, wenn der Vorschlag noch das Letzte ist, was gesagt wurde -
        // wer inzwischen etwas anderes geschrieben hat, bekommt keine Zusage auf
        // einen Termin untergeschoben.
        const letzte = mt2.nachrichten[mt2.nachrichten.length - 1];
        if (!letzte || letzte.von !== "ich" || letzte.text !== `Passt euch ${gewaehlt}?`) return;
        mt2.treff = gewaehlt;
        mt2.nachrichten.push({ von: "ihm", text: `Passt! ${k2 ? k2.hund : "Wir"} freut sich, bis dann.` });
        // Voller Neuaufbau: mit der Zusage erscheint der „Spieltreff geplant"-Block.
        // Getippte Nachrichten retten wie oben - der Neuaufbau darf sie nicht fressen.
        const offen = {};
        document.querySelectorAll("input[id^=feld-]").forEach((f) => { if (f.value) offen[f.id] = f.value; });
        sichern();
        // Gezeichnet wird nur, wo man hinschaut. Wer das Gespräch verlassen hat, findet die Zusage als
        // Punkt in der Liste vor (und die Seite darunter wird nicht überbaut).
        if (chatSichtbar(id)) zeigeChats();
        else if (S.tab === "chats" && chatOffen === null) listeNeu();
        Object.entries(offen).forEach(([fid, v]) => { const f = document.getElementById(fid); if (f) f.value = v; });
      }, 900);
    };
    c.querySelector(`[data-senden]`).onclick = () => sende(id);
    const feld = c.querySelector(`#feld-${id}`);
    feld.addEventListener("keydown", (e) => { if (e.key === "Enter") sende(id); });
    // Getippten Text über Tabwechsel und Neustart retten - im Onboarding gibt es
    // das längst, im Chat fehlte es: ein halb getippter Satz war beim Zurückkommen
    // weg (Doktrin „getippter Text geht nie verloren", Flotten-Fund HOCH).
    if (S.chatEntwurf && S.chatEntwurf[id]) feld.value = S.chatEntwurf[id];
    feld.addEventListener("input", () => {
      if (!S.chatEntwurf) S.chatEntwurf = {};
      if (feld.value) S.chatEntwurf[id] = feld.value; else delete S.chatEntwurf[id];
      sichern();
    });
    zeichneChat(id);
  }
}
function zeichneChat(id) {
  const box = document.getElementById(`chat-${id}`); if (!box) return;
  const mt = S.matches[id], k = HUNDE.find((h) => h.id === id);
  box.innerHTML = mt.nachrichten.length
    // WER etwas gesagt hat, stand nur in der Hintergrundfarbe - fuer einen
    // Screenreader war der Verlauf eine Folge namenloser Saetze (Zielnutzer-Fund
    // 06.09.). Der Sprecher steht jetzt als eigener, nur vorgelesener Knoten davor.
    ? mt.nachrichten.map((n) => `<div class="blase ${n.von === "ich" ? "von-mir" : "von-ihm"}"><span class="nurlesen">${n.von === "ich" ? "Du" : esc(paarName(k))}: </span>${esc(n.text)}</div>`).join("")
    : `<p class="klein" style="font-style:italic">Sag Hallo, ${esc(k.halter)} wartet.</p>`;
  // Immer beim Neuesten stehen - wie in jedem Messenger.
  box.scrollTop = box.scrollHeight;
}
function sende(id) {
  const f = document.getElementById(`feld-${id}`); if (!f) return;
  const t = f.value.trim(); if (!t) return;
  const k = HUNDE.find((h) => h.id === id);
  S.matches[id].nachrichten.push({ von: "ich", text: t }); f.value = "";
  if (S.chatEntwurf) delete S.chatEntwurf[id];   // abgeschickt heißt: kein Entwurf mehr
  sichern(); zeichneChat(id);
  setTimeout(() => {
    // ZWEI Dinge koennen sich in 900 ms geaendert haben, und beide sind gemessen
    // (Zielnutzer-Funde 06.09.): der Kontakt kann beendet sein - dann wirft
    // S.matches[id].nachrichten einen TypeError -, und der Mensch kann laengst in
    // einem anderen Tab sein. Dort baute die Antwort die Chats-Seite ueber die
    // gerade gewaehlte Seite, mitsamt Ueberschrift und Tab-Markierung.
    if (!S.matches[id] || !Array.isArray(S.matches[id].nachrichten)) return;
    const antwort = beispielAntwort(t, k, S.matches[id].nachrichten.length);
    S.matches[id].nachrichten.push({ von: "ihm", text: antwort });
    // Wird eine Absage angenommen, darf „Spieltreff geplant" nicht stehen
    // bleiben - sonst sagt die Karte weiter einen Termin zu, den es nicht mehr
    // gibt (Rückkehr-Fund Jana/Miriam). Beim Gegenvorschlag ebenso: der alte
    // Termin gilt nicht mehr, der neue steht noch nicht.
    // ANSAGEN. Die Antwort erschien im Chat, ohne dass ein Blinder davon erfuhr -
    // eine Unterhaltung, in der die Gegenseite stumm bleibt (Zielnutzer-Fund
    // 06.09.). Der Name gehoert dazu: sonst weiss man nicht, wer geantwortet hat.
    const ansage = `${k ? k.dog_name || k.hund || "" : ""} antwortet: ${antwort}`.trim();
    if (S.matches[id].treff && /Alles gut, kein Problem|klingt nach einem anderen Termin/.test(antwort)) {
      S.matches[id].treff = null;
      sichern();
      if (chatSichtbar(id)) {
        zeigeChats();
        // Beim Absage-Pfad wird die ganze Karte neu gezeichnet: dort faellt der Fokus
        // sonst auf BODY, und der Weg zurueck in den Chat ist weg.
        fokusNach(`#feld-${id}`, ansage);
      } else if (S.tab === "chats") {
        if (chatOffen === null) listeNeu();
        melde(ansage);
      }
      return;
    }
    // Wer im Gespraech ist, hat die Antwort gesehen; sonst bleibt sie ungelesen (Punkt in der Liste).
    if (chatSichtbar(id)) S.matches[id].gelesen = S.matches[id].nachrichten.length;
    sichern();
    // Gespeichert wird immer, gezeichnet nur, wenn man noch hinschaut. Wer den Tab
    // gewechselt hat, findet die Antwort beim naechsten Oeffnen des Chats vor.
    if (chatSichtbar(id)) { zeichneChat(id); melde(ansage); }
    else if (S.tab === "chats") {
      if (chatOffen === null) listeNeu();
      melde(ansage);
    }
  }, 900);
}

// ---------- Gassirunden-Sektion (Community-Tab) ----------
// Die Karte ist reine Anzeige, die Auswahl läuft über die Chips (44px-Touch) -
// eine Karte als einziges Bedienelement wäre auf dem Handy Glücksspiel.
let gassiTicker = null;
// Solange die Karte der FALSCHEN Stadt im Speicher liegt, wird gar nichts
// gezeichnet - lieber der ehrliche Ladezustand als eine fremde Stadt.
function karteGehoertZurStadt() { return !!window.KARTE && geladeneKarte === S.stadt; }
// Runden ohne eigenen Namen in OpenStreetMap heißen nach Landnutzung und
// Stadtteil („Waldrunde in Brand"). Dann das Viertel noch einmal anzuhängen ergäbe
// „Waldrunde in Brand · Brand" - dieselbe Angabe zweimal, was wie zwei Orte aussieht.
// Drei Zustände: in der Grenze, nah dran, oder zu weit weg zum Nennen. Der
// mittlere Fall war früher der Sammelbehälter für alles, was nicht drin lag -
// und ließ die App 116-mal „nahe" sagen, wo es bis zu 8,6 km waren.
function ortsZusatz(r) {
  if (!r || !r.viertel) return "";
  if (String(r.name || "").includes(r.viertel)) return "";
  // !== false, nicht truthy: Münchens KURATIERTE Runden tragen das Feld gar nicht,
  // ihre Viertel sind von Hand gesetzt. Mit einer Wahrheitsprüfung hätten sie ihre
  // Ortsangabe stillschweigend verloren - und keine Prüfung hätte es gemerkt.
  if (r.viertelNah !== false) return ` · ${esc(r.viertel)}`;
  // Erzeugte Runden ohne gemessene Entfernung: lieber nichts sagen als etwas Falsches.
  if (typeof r.viertelKm !== "number") return "";
  return r.viertelKm <= 1.5 ? ` · nahe ${esc(r.viertel)}` : "";
}
function gassiSVG(selKey, eigene, beispiele) {
  const K = window.KARTE;
  // Die Karte einer ANDEREN Stadt ist schlimmer als gar keine: sie zeigt fremde
  // Wege und fremde Ortsnamen unter den richtigen Runden.
  if (!K || !karteGehoertZurStadt()) return null;
  // Nah dran, sobald eine Runde GEWÄHLT ist - nicht erst beim Losgehen. Wer die
  // Stadt nicht kennt, sah vorher nur die Übersicht mit sieben dünnen Linien und
  // konnte die gewählte Runde nicht lesen (Rückkehr-Fund Kevin: „Karte zoomt
  // erst, wenn ich schon losgelaufen bin"). Ohne Auswahl bleibt die Übersicht.
  // Nur bei EXPLIZITER Wahl: selKey fällt sonst auf die Tagesempfehlung zurück,
  // und die Karte würde nie mehr die Übersicht mit allen sieben Runden zeigen -
  // der erste Eindruck („so viel gibt es hier") ginge verloren.
  const explizitGewaehlt = !!(S.gassi && S.gassi.route && gassiRoute(S.gassi.route));
  const gewaehlteRoute = eigene ? eigene.route : (explizitGewaehlt ? gassiRouten().find((r) => r.key === selKey) : null);
  const vb = gewaehlteRoute ? gassiViewBox(22, gewaehlteRoute) : gassiViewBox();
  // Alle Strichstärken und Schriftgrößen stehen in SVG-Einheiten und würden beim
  // Zoom mitwachsen - Ortsnamen wurden riesig, Wege zu Balken. Der Maßstab bindet
  // sie an die Übersichtsansicht zurück, damit sie am Bildschirm gleich groß bleiben.
  const sk = vb.w / gassiViewBox().w;
  const s = (n) => Math.round(n * sk * 100) / 100;
  const jetztMin = new Date().getHours() * 60 + new Date().getMinutes();
  const lebendig = new Set(beispiele.map((b) => b.route.key));
  if (eigene) lebendig.add(eigene.route.key);
  const pfad = (r) => "M" + r.punkte.map(([la, lo]) => lonLatXY(la, lo).map((n) => Math.round(n * 10) / 10).join(" ")).join("L");
  // Die Beschriftungen gehören zur KARTE, nicht zur App: auf der Leipziger Karte
  // standen sonst „Englischer Garten" und „Isar" (eigener Fund, 25.08.). Bis zum
  // 30.08. brauchte München eine hartkodierte Notliste, weil seine Karte noch aus
  // dem alten Dashboard-Generator stammte und gar keine Ortsnamen mitbrachte.
  // Seit sie mit demselben Generator gebaut wird wie die anderen 82 Städte
  // (scripts/muenchen-karte.mjs), bringt sie ihre eigenen mit - und die Notliste
  // ist weg. Keine Stadt trägt mehr Ortsnamen aus dem App-Code.
  const orte = (window.KARTE && Array.isArray(window.KARTE.orte)) ? window.KARTE.orte : [];
  const routen = gassiRouten().map((r) => {
    const sel = !eigene && r.key === selKey, own = eigene && eigene.route.key === r.key;
    // Ohne eigene Wahl ist die Tagesrunde nur ein Vorschlag: gestrichelt und blasser.
    const vorschlag = sel && !explizitGewaehlt;
    // Weißer Unter-Strich als Halo: die Route muss auch über Grün und Bebauung lesbar bleiben.
    // Bei laufender Runde wird der GELAUFENE Teil solid übergezeichnet - man sieht,
    // wie weit man ist, statt nur einen wandernden Punkt.
    const geschafft = own && eigene.anteil > 0 ? gassiTeilPfad(r, eigene.anteil) : null;
    // Nicht gewählte Runden waren mit stroke-dasharray „0.6 3.4" gezeichnet - bei
    // Übersichts-Zoom verschmelzen so wenige Punkte mit großen Lücken zu grauen
    // Klecksen, die aussehen wie Rauschen und nicht wie Wege (Felix, 30.08.).
    // Jetzt durchgezogen, dünner, in einer Brandfarbe statt in Grau.
    // Die Linie selbst trägt den gesprochenen Satz der Runde (Vorgang 2026-12-06-0910): Mit VoiceOver wischt man über die Karte von Runde zu Runde.
    return `<path d="${pfad(r)}" fill="none" stroke="#FFFFFF" style="stroke-width:calc(${s(own || sel ? 5.5 : 4.2)}px * var(--kz,1))" stroke-linecap="round" stroke-linejoin="round" opacity="${own || sel ? .9 : .7}" aria-hidden="true"/>
      <path d="${pfad(r)}" data-runde="${esc(r.key)}" role="img" aria-label="${esc(rundeSprechText(r))}" fill="none" stroke="${own || sel ? "var(--sun-deep)" : lebendig.has(r.key) ? "var(--meadow-deep)" : "var(--sun-deep)"}"
        style="stroke-width:calc(${s(own || sel ? 3.2 : 2.4)}px * var(--kz,1))" stroke-linecap="round" stroke-linejoin="round"
        ${own ? `stroke-dasharray="${s(1.2)} ${s(2.6)}"` : vorschlag ? `stroke-dasharray="${s(5)} ${s(3.5)}" data-vorschlag="1"` : ""} opacity="${own ? .55 : vorschlag ? .75 : sel ? 1 : lebendig.has(r.key) ? .9 : .7}"/>
      ${geschafft ? `<path d="${geschafft}" fill="none" stroke="var(--sun-deep)" style="stroke-width:calc(${s(3.6)}px * var(--kz,1))" stroke-linecap="round" stroke-linejoin="round" data-geschafft="1" aria-hidden="true"/>` : ""}`;
  }).join("");
  // Wo fängt die Runde an? Die Karte zeigte sieben Linien und keinen Anfang -
  // wer die Stadt nicht kennt, stand mit dem Hund da und wusste nicht, wohin.
  // Der erste Punkt der Geometrie IST der Start; er war nur nie markiert.
  // Bewusst nur für die gewählte (oder laufende) Runde: sieben Marker wären Konfetti.
  const startRoute = eigene ? eigene.route : gassiRouten().find((r) => r.key === selKey);
  const start = (() => {
    if (!startRoute || !startRoute.punkte || !startRoute.punkte.length) return "";
    const [la, lo] = startRoute.punkte[0];
    const [x, y] = lonLatXY(la, lo);
    // NICHT aria-hidden. Der Startpunkt steht nirgends sonst - nicht im Steckbrief,
    // nicht im Steuerblock. Mit aria-hidden war er fuer einen Screenreader gar nicht
    // vorhanden, waehrend er sehend nur als 4,5-px-Label existierte: beide Tueren
    // gleichzeitig zu (Zielnutzer-Fund 06.09.).
    return `<g class="gassi-start" role="img" aria-label="Start der Runde"><title>Start der Runde</title>
      <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${s(3.4)}" style="r:calc(${s(3.4)}px * var(--kz,1))" fill="#FFFFFF" opacity=".95"/>
      <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${s(2.1)}" style="r:calc(${s(2.1)}px * var(--kz,1))" fill="var(--sun-deep)"/>
      <text x="${x.toFixed(1)}" y="${(y - s(5.2)).toFixed(1)}" text-anchor="middle" fill="var(--ink)" stroke="var(--cream)" stroke-linejoin="round" style="font-weight:700;font-family:-apple-system,sans-serif;font-size:calc(0.75rem * var(--kpx,1));paint-order:stroke;stroke-width:calc(1.6px * var(--kpx,1))">Start</text></g>`;
  })();

  // Unsichtbare Tap-Bahnen GANZ OBEN (nach Punkten und Labels) - lägen sie bei ihrer
  // Route, würden die später gezeichneten Ebenen den Finger abfangen; `pointer-events
  // ="stroke"` macht das Treffen unabhängig von der Farbe. 20 Einheiten sind am Gerät
  // gemessene ~30 px: bewusst UNTER der 44-px-Regel, weil die Runden im Englischen
  // Garten dicht beieinanderliegen und ein zu fettes Ziel die Nachbarrunde wählt.
  // Deshalb bleibt die Karte ein Bonus-Weg - die 44-px-Chips sind das Bedienelement.
  const tapBahnen = gassiRouten().map((r) =>
    `<path d="${pfad(r)}" fill="none" stroke="transparent" stroke-linecap="round" stroke-linejoin="round" pointer-events="stroke" data-route-tap="${r.key}" aria-hidden="true" style="stroke-width:calc(${s(20)}px * var(--kz,1));cursor:pointer"><title>${esc(r.name)} wählen</title></path>`).join("");
  const punkte = beispiele.map((b) => {
    const [x, y] = gassiPunkt(b.route, b.minuten + jetztMin);
    return `<g class="gassi-punkt" data-beispiel="${esc(b.hund)}" aria-hidden="true"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${s(5)}" style="r:calc(${s(5)}px * var(--kz,1))" fill="var(--meadow-deep)" class="puls"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${s(2.6)}" fill="var(--meadow-deep)" stroke="var(--cream)" style="r:calc(${s(2.6)}px * var(--kz,1));stroke-width:calc(${s(.9)}px * var(--kz,1))"/></g>`;
  }).join("");
  // Der eigene Punkt trägt das Hundefoto, wenn es eines gibt - auf der Karte läuft
  // dann sichtbar EUER Hund, nicht ein anonymer Kreis.
  const eigener = eigene ? (() => { const [x, y] = gassiPunkt(eigene.route, eigene.minuten, true);
    const foto = S.profil && S.profil.hundFoto, rr = s(5.4);
    const kopf = foto
      ? `<clipPath id="gassi-clip"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rr}"/></clipPath>
         <image href="${esc(foto)}" x="${(x - rr).toFixed(1)}" y="${(y - rr).toFixed(1)}" width="${rr * 2}" height="${rr * 2}" preserveAspectRatio="xMidYMid slice" clip-path="url(#gassi-clip)"/>
         <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rr}" fill="none" stroke="var(--sun-deep)" style="stroke-width:calc(${s(1.6)}px * var(--kz,1))"/>`
      : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${s(3)}" fill="var(--sun-deep)" stroke="var(--cream)" style="r:calc(${s(3)}px * var(--kz,1));stroke-width:calc(${s(1)}px * var(--kz,1))"/>`;
    return `<g class="gassi-punkt" data-eigen="1" aria-hidden="true"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${s(foto ? 7 : 6)}" style="r:calc(${s(foto ? 7 : 6)}px * var(--kz,1))" fill="var(--sun-deep)" class="puls"/>${kopf}</g>`; })() : "";
  // Die RUNDEN beschriften. Bis zum 30.08. musste man jede antippen, um zu wissen,
  // welche sie ist - auf einer Karte mit sieben Linien ist das keine Karte, sondern
  // ein Suchspiel. Der Name steht an der Mitte der Geometrie, kurz gehalten (der
  // Zusatz „-Runde" sagt auf einer Karte voller Runden nichts) und mit demselben
  // Ausblenden bei Überdeckung wie die Ortsnamen. Sie haben VORRANG vor den
  // Stadtteilnamen: Sie sind der Inhalt, die Viertel nur die Orientierung.
  const rundenLabels = gassiRouten().map((r) => {
    if (!r.punkte || r.punkte.length < 2) return "";
    const mitte = r.punkte[Math.floor(r.punkte.length / 2)];
    const [x, y] = lonLatXY(mitte[0], mitte[1]);
    const kurz = r.name.replace(/-?(Runde|Schleife|Weg|Tour)$/i, "").trim() || r.name;
    const ist = !eigene && r.key === selKey;
    const nurVorschlag = ist && !explizitGewaehlt;
    return `<text class="karte-runde"${ist ? ` data-gewaehlt="1"` : ""} data-runde-label="${esc(r.key)}" aria-hidden="true" x="${x.toFixed(1)}" y="${(y - s(6.5)).toFixed(1)}"
      text-anchor="middle" fill="${ist ? "var(--ink)" : "var(--ink2)"}"
      style="font-weight:${ist ? 800 : 700};font-family:-apple-system,sans-serif;font-size:calc(0.75rem * var(--kpx,1));paint-order:stroke;stroke-width:calc(1.2px * var(--kpx,1))"
      stroke="var(--cream)" stroke-opacity=".6" stroke-linejoin="round">${esc(kurz)}${nurVorschlag ? " · Vorschlag" : ""}</text>`;
  }).join("");
  // SPIELTREFFS auf der Karte. Sie standen nur als Text unter einer Karte, die
  // ihre Orte längst kennt: Jeder Treff liegt auf einer geprüften Runde - erst
  // diese Bindung gibt ihm Koordinaten, und nur mit ihr bekommt er einen Marker
  // (kein Ort ohne Beleg). Der Punkt sitzt bei einem Viertel der Strecke: Anfang
  // trägt den Start-Marker, Mitte den Rundennamen. Ein Tipp springt zur
  // Treff-Karte weiter unten.
  const treffMarken = (typeof spielTreffListe === "function" ? spielTreffListe() : [])
    .map((t, i) => {
      const r = t.route && gassiRoute(t.route);
      if (!r || !r.punkte || r.punkte.length < 4) return "";
      const [la, lo] = r.punkte[Math.floor(r.punkte.length * 0.25)];
      const [x, y] = lonLatXY(la, lo);
      // role="button" statt "img": das Abzeichen IST ein Bedienelement (Sprung zur
      // Treff-Karte). Mit tabindex ist es auch ohne Maus erreichbar - vorher war es
      // fuer Tastatur und Schaltersteuerung gar nicht da (Zielnutzer-Fund 05.09.).
      return `<g class="treff-marke" data-treff-tap="${i}" style="cursor:pointer" pointer-events="all"
        role="button" tabindex="0" aria-label="Spieltreff: ${esc(t.titel)}, ${esc(t.wann)}, zur Karte springen">
        <title>Spieltreff: ${esc(t.titel)} · ${esc(t.wann)}</title>
        ${(() => {
          // ECKIG, nicht rund: Die Beispiel-Hunde sind runde Punkte. Ein Treffpunkt
          // ist ein ORT, kein Wesen - bei zwei runden Klecksen in zwei Farben
          // entscheidet die Farbe, und das ist auf einem Handy in der Sonne keine
          // Entscheidung. Die Maße hängen wie alles andere an --kz, damit das
          // Abzeichen beim Zoomen gleich groß bleibt.
          const a2 = s(8.2), b2 = s(6.2), r2 = s(2);
          // Die Ecke muss MITWANDERN: Wächst die Kante mit --kz, verschiebt sich der
          // Mittelpunkt, wenn x/y fest bleiben - das Abzeichen wäre beim Zoomen
          // nicht mehr dort, wo der Treff ist.
          const masse = (br, hh, rr) => `x:calc(${x.toFixed(2)}px - (${br}px * var(--kz,1)) / 2);`
            + `y:calc(${y.toFixed(2)}px - (${hh}px * var(--kz,1)) / 2);`
            + `width:calc(${br}px * var(--kz,1));height:calc(${hh}px * var(--kz,1));rx:calc(${rr}px * var(--kz,1))`;
          return `<rect x="${(x - a2 / 2).toFixed(1)}" y="${(y - a2 / 2).toFixed(1)}" width="${a2}" height="${a2}" rx="${r2 * 1.4}"
              fill="#FFFFFF" opacity=".95" style="${masse(a2, a2, r2 * 1.4)}"/>
            <rect x="${(x - b2 / 2).toFixed(1)}" y="${(y - b2 / 2).toFixed(1)}" width="${b2}" height="${b2}" rx="${r2}"
              fill="var(--sky-deep)" style="${masse(b2, b2, r2)}"/>
            <!-- Unsichtbare Trefferflaeche. Das gemalte Abzeichen misst 13 px (im
                 verzerrten Stand vor dem 04.09. waren es 10,4) - weniger als ein
                 Drittel der 44 px, die die Doktrin verlangt, und auf einem Handy in
                 der Sonne kein Ziel, sondern Glueck. Die Flaeche liegt OBEN, damit
                 sie den Tipp faengt, und haengt an --kz wie alles andere. -->
            <rect class="treff-griff" x="${(x - a2 * 1.75).toFixed(1)}" y="${(y - a2 * 1.75).toFixed(1)}"
              width="${(a2 * 3.5).toFixed(1)}" height="${(a2 * 3.5).toFixed(1)}" fill="transparent"
              style="x:calc(${x.toFixed(2)}px - (44px * var(--kpx,1)) / 2);y:calc(${y.toFixed(2)}px - (44px * var(--kpx,1)) / 2);width:calc(44px * var(--kpx,1));height:calc(44px * var(--kpx,1))"/>`;
        })()}
      </g>`;
    }).join("");
  const labels = orte.map(([t, la, lo]) => {
    // Zeichenbreite großzügiger geschätzt (1,25 war zu knapp: „Englischer Garten"
    // ragte über den rechten Rand, „Hirschgarten" über den linken). Nach dem
    // Rendern korrigiert gassiLabelsKlemmen() mit der ECHTEN Textbreite nach.
    // Der Name steht an seinem ECHTEN Ort. Bis zum 30.08. wurde er an den Rand des
    // Startbilds geklemmt - auf einer Karte, die man ziehen kann, wandert er dann
    // mit dem Bild statt mit der Stadt, und „Schwabing" klebt im Nirgendwo. Wer
    // aus dem Bild läuft, wird ausgeblendet (das macht karteLabelsSichten), nicht
    // verschoben.
    const [x, y] = lonLatXY(la, lo);
    const cx = x, cy = y;
    // Volle Deckkraft: mit opacity .85 lag der gemessene Kontrast bei 3,87:1 und
    // damit unter WCAG AA (4,5:1 für kleine Schrift). Ohne Aufhellung sind es 4,9:1.
    return `<text class="karte-ort" aria-hidden="true" x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" text-anchor="middle" fill="var(--ink2)" stroke="var(--cream)" stroke-opacity=".6" stroke-linejoin="round" style="font-weight:600;font-family:-apple-system,sans-serif;font-size:calc(0.75rem * var(--kpx,1));letter-spacing:.06em;paint-order:stroke;stroke-width:calc(1px * var(--kpx,1))">${esc(t)}</text>`;
  }).join("");
  // role="group" statt "img" (Vorgang 2026-12-06-0910): Ein Bild verschluckt alles darin, die Linien der Runden mit ihrem Satz
  // und die Spieltreffs waren für VoiceOver nicht da. Hintergrund, Ortsnamen und Kurznamen an der Linie sind stumm (aria-hidden).
  return `<svg id="gassi-svg" viewBox="${vb.x.toFixed(1)} ${vb.y.toFixed(1)} ${vb.w.toFixed(1)} ${vb.h.toFixed(1)}" style="display:block;width:100%" role="group"
      aria-label="Karte von ${esc(stadtName())} mit Gassirunden${beispiele.length ? `, ${beispiele.length} Beispiel-${beispiele.length === 1 ? "Hund" : "Hunde"} unterwegs` : ""}${eigene ? ", deine Runde läuft" : ""}">
    <rect x="${vb.x.toFixed(1)}" y="${vb.y.toFixed(1)}" width="${vb.w.toFixed(1)}" height="${vb.h.toFixed(1)}" fill="var(--cream)" aria-hidden="true"/>
    <g fill="var(--sun-tint)" opacity=".75" aria-hidden="true">${K.bebaut.map((d) => `<path d="${d}"/>`).join("")}</g>
    <g fill="var(--meadow)" opacity=".7" aria-hidden="true">${K.gruen.map((d) => `<path d="${d}"/>`).join("")}</g>
    <g fill="var(--sky)" opacity=".5" aria-hidden="true">${K.wasser.map((d) => `<path d="${d}"/>`).join("")}</g>
    <g stroke="#FFFFFF" style="stroke-width:calc(${s(1.1)}px * var(--kz,1))" fill="none" stroke-linecap="round" opacity=".9" aria-hidden="true">${K.strassen.map((d) => `<path d="${d}"/>`).join("")}</g>
    <!-- Flüsse in der Wasserfarbe und dünner als die Runden (Fertig-Bild 14.11.2026, Simulator Passau und München): Mit 2,4 px in dunklem Violett und
         Deckkraft .95 wirkten Donau, Inn und Isar wie die eigentlichen Wege, die grünen Runden traten dahinter zurück. -->
    <g stroke="var(--sky)" style="stroke-width:calc(${s(1.5)}px * var(--kz,1))" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".4" aria-hidden="true">${K.fluesse.map((d) => `<path d="${d}"/>`).join("")}</g>
    ${routen}${start}${punkte}${eigener}${rundenLabels}${labels}${eigene ? "" : tapBahnen}${treffMarken}${gassiKartenMarken(s)}
  </svg>`;
}
// ---------- Gassi-Karte: Treffpunkte und Marken (GASSI_KARTE_SICHTBAR, www/konto.js GASSI) ----------
// Treffpunkte sind nur Orte, die die App schon kennt: der Start jeder Gassirunde der Stadt und jeder geprüfte Hundepark. So kann niemand
// seine Haustür als Treffpunkt eintragen, und die Karte zeigt nie, wo jemand gerade ist.
const gassiKarteAus = () => (GASSI_KARTE_SICHTBAR === true && window.ROODLE_KONTO && window.ROODLE_KONTO.gassi && window.ROODLE_KONTO.gassi.aktiv() ? window.ROODLE_KONTO.gassi : null);
function gassiTreffpunkte() {
  const liste = [];
  gassiRouten().forEach((r) => {
    const k = ortSchluessel("runde", r.key);
    if (k && r.punkte && r.punkte.length) liste.push({ ort: k, name: `${r.name} (Start)`, art: "runde", lage: r.punkte[0] });
  });
  parksListe().forEach((p) => { const k = ortSchluessel("park", p.schluessel); if (k) liste.push({ ort: k, name: p.name, art: "park", lage: [p.lat, p.lon] }); });
  return liste;
}
function gassiTreffpunkt(ort) { return gassiTreffpunkte().find((t) => t.ort === ort) || null; }
const gassiUhr = (min) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
// Die Marken auf der Karte: eine Pfote je Treffpunkt mit der frühesten Uhrzeit darunter. Mehrere Runden am selben Ort teilen eine Marke.
function gassiKartenMarken(s) {
  const g = gassiKarteAus();
  if (!g || !g.sichtbar()) return "";
  const jetztMin = g.minute();
  const jeOrt = new Map();
  g.liste().forEach((r) => { if (!jeOrt.has(r.ort)) jeOrt.set(r.ort, []); jeOrt.get(r.ort).push(r); });
  return [...jeOrt.entries()].map(([ort, rs]) => {
    const t = gassiTreffpunkt(ort);
    if (!t) return "";
    const [x, y] = lonLatXY(t.lage[0], t.lage[1]);
    const erste = rs[0], laeuft = rs.some((r) => r.beginn <= jetztMin);
    const wann = laeuft ? "jetzt" : gassiUhr(erste.beginn);
    const satz = `${rs.length === 1 ? "Angekündigte Runde" : `${rs.length} angekündigte Runden`} am Treffpunkt ${t.name}, ${laeuft ? "läuft gerade" : `ab ${wann} Uhr`}`;
    const px = (n) => `calc(${n}px * var(--kpx,1))`;
    return `<g class="gassi-treff" data-gassi-ort="${esc(ort)}" role="button" tabindex="0" aria-label="${esc(satz)}" style="cursor:pointer" pointer-events="all">
      <title>${esc(satz)}</title>
      ${laeuft ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" class="gassi-treff-puls" style="r:${px(17)}"/>` : ""}
      <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" class="gassi-treff-punkt" style="r:${px(12)};stroke-width:${px(2.5)}"/>
      <text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" dominant-baseline="central" aria-hidden="true" style="font-size:calc(0.75rem * var(--kpx,1))">🐾</text>
      <text class="gassi-treff-zeit" x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" aria-hidden="true"
        style="transform:translateY(${px(25)});font-size:calc(0.75rem * var(--kpx,1));font-weight:800;paint-order:stroke;stroke-width:${px(3)}">${esc(wann)}${rs.length > 1 ? ` +${rs.length - 1}` : ""}</text>
      <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" fill="transparent" style="r:${px(22)}"/>
    </g>`;
  }).join("");
}
// Platz unter der Karte: konto.js setzt dort „Wer geht gerade Gassi?“ und „Runde ankündigen“ ein. Ohne Konto bleibt er leer.
function gassiKarteSlotsEinsetzen(wurzel) {
  const g = gassiKarteAus();
  const slot = wurzel && wurzel.querySelector("[data-gassi-karte]");
  if (g && slot) g.einsetzen(slot);
}

// Hinweis vor dem Losgehen (Laura, 17.10.2026: Schutz der Wohnadresse). Er erscheint bei JEDEM
// Start und ist mit einem Tipp bestätigt, ohne „nicht mehr anzeigen". Er sagt nur, was stimmt:
// die App fragt keinen Standort ab (kein GPS, Gesetz in AGENTS.md) und zeigt niemandem, wo man ist.
// Der Rat betrifft, was der Mensch selbst in anderen Apps teilt. Abbrechen startet nichts.
function gassiStartHinweis(start) {
  const o = el(`<div class="ovl mitte" data-start-hinweis><div class="sheet" role="dialog" aria-modal="true" aria-label="Bevor ihr losgeht">
    <p class="disp" style="font-size:1.25rem;margin:0">Bevor ihr losgeht</p>
    <p style="margin:8px 0 0;font-size:0.875rem">${MARKE} fragt euren Standort nicht ab und zeigt niemandem, wo ihr seid.</p>
    <div class="hinweis" style="margin:9px 0 0;font-size:0.7812rem"><b>Gut zu wissen:</b> Wenn ihr unterwegs in anderen Apps euren Standort teilt, dann nicht von der Haustür aus. Sonst weiß jeder, wo ihr wohnt.</div>
    <button class="btn btn-sun" style="width:100%;margin-top:12px" id="gs-ok">Verstanden, losgehen</button>
    <button class="btn btn-ghost" style="width:100%;margin-top:7px" id="gs-zu">Zurück</button>
  </div></div>`);
  document.body.appendChild(o); dialogFokus(o);
  const zu = () => { o.remove(); fokusNach("#gassi-los", "Zurück, die Runde beginnt nicht."); };
  o.querySelector("#gs-ok").onclick = () => { o.remove(); start(); };
  o.querySelector("#gs-zu").onclick = zu;
  o.addEventListener("click", (e) => { if (e.target === o) zu(); });
  escFalle(o, zu);
  o.querySelector("#gs-ok").focus();
}
// Abschluss-Moment: ruhige Rückschau statt Konfetti - was war, nicht was ihr
// noch schafft (HUMANE-TECH: keine Streaks, kein Ziel, keine Scham).
function gassiAbschluss(route, minuten) {
  const woche = gassiWoche();
  const o = el(`<div class="ovl mitte"><div class="sheet" role="dialog" aria-modal="true" aria-label="Runde beendet" style="text-align:center">
    <img src="assets/logo.png" alt="" style="width:56px;height:auto;margin:0 auto 6px;display:block">
    <p class="disp" style="font-size:1.4375rem;margin:0">Schön war's.</p>
    <p style="margin:5px 0 0;font-size:0.875rem">${esc(route.name)} · ${minuten} Min · ca. ${esc(String(gassiKm(route, minuten)).replace(".", ","))} km</p>
    <p class="klein" style="margin:4px 0 0">Die Strecke ist aus der Zeit geschätzt. ${MARKE} misst euren Weg nicht mit.</p>
    ${woche.runden > 1 ? `<div class="grund" style="text-align:left"><b>Letzte 7 Tage:</b> ${woche.runden} Runden, ${woche.geschaetzt ? "ca. " : ""}${woche.minuten} Minuten draußen.${woche.geschaetzt ? ` (${woche.geschaetzt === 1 ? "Eine Runde lief" : woche.geschaetzt + " Runden liefen"} aus und ${woche.geschaetzt === 1 ? "wurde" : "wurden"} geschätzt.)` : ""} Kein Ziel, keine Serie, nur damit du es weißt.</div>` : ""}
    <button class="btn btn-sun" style="width:100%;margin-top:12px" id="ab-zu">Passt</button>
  </div></div>`);
  document.body.appendChild(o); dialogFokus(o);
  // Der Abschluss-Dialog gibt den Fokus zurueck und sagt, was gezaehlt wurde -
  // sonst endet die Runde, die zaehlt, in Stille am Dokumentanfang.
  const zu = () => { o.remove(); fokusNach("#gassi-los", `Runde beendet nach ${minuten} Minuten.`); }; // der Ruhezustand steht schon dahinter
  o.querySelector("#ab-zu").onclick = zu;
  o.addEventListener("click", (e) => { if (e.target === o) zu(); });
  escFalle(o, zu);
  o.querySelector("#ab-zu").focus();
}

// Gesprochene Beschriftung einer Runde (Vorgang 2026-12-06-0910, Roadmap „Runden mit VoiceOver und Großschrift“): ein Satz aus
// Name, Länge und Dauer, gleich in Rundenliste, Karte und Rundendetail. Länge und Dauer wie die App sie zeigt (Komma, Minuten
// aus den Daten); eine einfache Strecke sagt es. Sichtbar ändert sich nichts. Englisch über zwei Muster in sprache-en-5.js.
function rundeSprechText(r) {
  const km = String(r.km).replace(".", ",");
  return r.art === "strecke"
    ? `${r.name}, ${km} Kilometer einfache Strecke, etwa ${r.minuten} Minuten je Richtung`
    : `${r.name}, ${km} Kilometer, etwa ${r.minuten} Minuten`;
}
// Der Inhalt einer Rundenkarte: Name, Dauer und Länge, Lage, Merkmale, Leinenregel, Hinweise, Highlights, Fehler melden. Der Runden-Stapel
// setzt ihn mit aktionen (Merken, Weitergeben, Plätze des Kontos) in seine Karte; die Lieblingsrouten im Profil öffnen damit dieselbe Ansicht
// ohne Aktionen (Vorgang 2026-12-13-1346). Eine Runde einer anderen Stadt trägt dafür im Speicher der Seite _stadt und _stadtName, damit
// Hundeverbot-Hinweis und Mail-Betreff ihre eigene Stadt nennen; die gewählte Stadt bleibt unberührt.
function rundeKarteInnen(r, o) {
  const { istTages, gemerkt, tages, mehrOffen, aktionen } = o || {};
  const strecke = r.art === "strecke";
  const kmText = String(r.km).replace(".", ",");
      // Wenn hin UND zurück länger dauert als das 2-Stunden-Fenster, gehört das VOR das Losgehen
      // (Zielnutzer-Fund 06.09.). Über ein Drittel derselbe Weg zurück ist kein Rundweg mehr
      // (Zielnutzer-Fund Tobias, 30.08.): die Länge stimmt, nur „Rundweg" wäre gelogen.
      const zeilen = [];
      if (strecke) zeilen.push(`Einfache Strecke, kein Rundweg: zurück geht es denselben Weg${
        r.minuten * 2 > GASSI_MAX_MIN
          ? `. Hin und zurück ca. ${r.minuten * 2} Min · länger als die ${GASSI_MAX_MIN / 60} Stunden, nach denen die Runde von selbst endet`
          : ""}`);
      else if (typeof r.doppeltAnteil === "number" && r.doppeltAnteil >= 0.35) zeilen.push("Ein gutes Stück davon denselben Weg zurück");
      const ort = ortsZusatz(r).replace(/^ · /, "");
      if (ort) zeilen.push(ort);
  return `
        ${istTages ? `<p class="caps" style="margin:0 0 3px">${gassiPlanZeit ? "empfohlen " + esc(L(GASSI_ZEITEN, gassiPlanZeit)) : "heute empfohlen"}</p>` : ""}
        ${gemerkt ? `<p class="caps" data-gemerkt-marke style="margin:0 0 3px">gemerkt</p>` : ""}
        <p class="disp" style="margin:0;font-size:1.1875rem">${esc(r.name)}</p>
        <div class="stapel-zahlen">
          <div><b>${r.minuten}</b><span>${strecke ? "Min je Richtung" : "Min"}</span></div>
          <div><b>${esc(kmText)}</b><span>${strecke ? "km einfach" : "km"}</span></div>
        </div>
        ${zeilen.length ? `<p class="klein" style="margin:0 0 6px">${zeilen.join(" · ")}</p>` : ""}
        ${/* Alle Merkmale (22.11.2026, Roadmap „München zuerst“): vorher schnitt slice(0, 3) bei der Aubinger Lohe „Ruhig“ weg. Die Zeile bricht um (.stapel-merkmale). */ ""}
        <div class="stapel-merkmale">${r.merkmale.map((mm) => `<span class="chip" style="pointer-events:none;font-size:0.75rem;padding:4px 10px;min-height:0">${esc(L(GASSI_MERKMALE, mm))}</span>`).join("")}</div>
        ${istTages && tages.grund ? `<p style="margin:4px 0 0;font-size:0.8438rem"><b>Warum:</b> ${esc(tages.grund)}</p>` : ""}
        ${/* Runde merken (Vorgang 2026-12-12-1905): ein Umschalter, der Zustand steht als „gemerkt“ über dem Namen. */ ""}
        ${/* VoiceOver (Vorgang 2026-12-13-0825): Beschriftung mit Runde und Zustand, der sichtbare Text steht vorn darin. */ ""}
        ${aktionen ? `
        <button type="button" class="btn btn-ghost" data-runde-merken="${esc(r.key)}" aria-pressed="${gemerkt ? "true" : "false"}" aria-label="${esc(merkenBeschriftung(r.name, gemerkt))}" style="width:100%;margin-top:8px;min-height:44px">${gemerkt ? "Merkung lösen" : "Runde merken"}</button>
        ${gemerkt ? `<p class="klein" data-gemerkt-satz style="margin:4px 0 0">Gemerkt auf diesem Gerät, steht oben in der Liste.</p>` : ""}
        ${/* Runde weitergeben (Vorgang 2026-12-12-2316): Text an das Teilen-Blatt, sonst in die Zwischenablage. */ ""}
        <button type="button" class="btn btn-ghost" data-runde-weiter="${esc(r.key)}" aria-label="${esc(weitergebenBeschriftung(r.name))}" style="width:100%;margin-top:6px;min-height:44px">${RUNDE_TEILEN_KNOPF}</button>` : ""}
        ${leinenzeitBlock(r)}
        ${hundeverbotHinweisBlock(r)}
        ${(() => {
          // Fertig-Bild 14.11.2026: keine leeren Angaben. „Untergrund:“ stand bei 28 Runden ohne Wert da, und 60 Runden trugen als
          // Charakter nur „Zu dieser Runde ist in OpenStreetMap nichts Besonderes eingetragen.“ Gibt es nichts zu sagen, gibt es keinen Aufklapper.
          const charakter = r.charakter && !/nichts Besonderes eingetragen/.test(r.charakter) ? r.charakter : "";
          // Runden aus den Stadtdateien tragen `leineQuelle` und zeigen genau eine Zeile zur Leinenquelle (auch die nachgefüllten,
          // deren OpenStreetMap-Fläche keine Leinenregel belegt); München behält leineBlock (Vorgang 2026-12-02-0735).
          const leine = r.leineQuelle !== undefined ? leineHerkunftBlock(r) : leineBlock(r);
          if (!charakter && !r.boden && !r.hinweis && !leine) return "";
          return `<details class="auf" data-mehr ${mehrOffen ? "open" : ""} style="margin-top:8px"><summary>Mehr zur Runde</summary>
          <div style="padding-bottom:8px">
            ${charakter ? `<p style="margin:0;font-size:0.8438rem">${esc(charakter)}</p>` : ""}
            ${r.boden ? `<p class="klein" style="margin:${charakter ? 8 : 0}px 0 0"><b>Untergrund:</b> ${esc(r.boden)}</p>` : ""}
            ${r.hinweis ? `<div class="hinweis" style="margin:9px 0 0;font-size:0.7812rem"><b>Gut zu wissen:</b> ${esc(r.hinweis)}
              ${/* Nur ohne Amtsbeleg (Vorgang 2026-11-22-2259): neben „Leinenregel: amtlich belegt“ widersprach der Satz der Zeile darunter. */ ""}
              ${leineAmtlichBelegt(r) ? "" : `<br><span class="klein" data-ortskenntnis>Ortskenntnis, keine amtliche Auskunft. Schilder vor Ort gelten.</span>`}</div>` : ""}
            ${leine}
          </div>
        </details>`;
        })()}
        ${highlightsBlock(r)}
        ${aktionen ? ortSlot("runde", r.key, r.name, false) : ""}
        ${aktionen ? rundenSlot(r) : ""}
        ${rundeMeldenBlock(r)}`;
}

// Eine Quelle für die Stand-Zeile - sie wird beim Rendern UND im 60-s-Ticker
// gebraucht, und sagt jetzt bei mehreren Umläufen die Wahrheit ("3× rum" statt
// ewig "einmal rum", Flotten-Fund).
// Eigene Runde und Beispiele stehen in GETRENNTEN Zeilen (Flotten-Fund: ein
// einzelnes „Beispiel"-Badge am Ende einer Liste, die mit dem echten eigenen Hund
// beginnt, kennzeichnet nichts). Und der Titel heißt „Auf diesen Runden" - „Jetzt
// unterwegs" stand 200 px höher schon über einem anderen Pool mit anderer Zahl.
function gassiListeText(eigene, beispiele) {
  const zeilen = [];
  if (eigene) zeilen.push(`<b style="color:var(--ink);font-size:0.7812rem">Ihr seid unterwegs:</b> ${S.profil && S.profil.hund ? `${esc(S.profil.hund)} · ` : ""}${esc(eigene.route.name)}`);
  if (beispiele.length) zeilen.push(`<b style="color:var(--ink);font-size:0.7812rem">Auf diesen Runden:</b> ${beispiele.map((b) => esc(b.hund)).join(" · ")} <span class="beispiel">Beispiel</span>`);
  // Ohne Gegenüber weiß die App nicht, wer draußen ist: dann sagt sie nichts über andere,
  // nur, was es hier gibt (Version 1.0, 17.10.2026; vorher stand hier ein Satz über „niemand").
  if (!zeilen.length) return GEGENUEBER ? "Auf diesen Runden ist gerade niemand. Geht doch ihr los." : "Tippe auf die Karte für die große Ansicht";
  if (beispiele.length) zeilen.push("Mit echten Nachbarn wird aus den Punkten eine Verabredung.");
  return zeilen.join("<br>");
}

function gassiStandText(a) {
  const runden = Math.floor(a.minuten / a.route.minuten);
  // Kein zweiter Umlauf wird behauptet: die km-Schätzung ist auf eine Runde
  // gedeckelt, also darf der Satz daneben nicht „3× rum" als Tatsache setzen
  // (beide Hälften widersprachen sich, Flotten-Fund).
  // KEINE Aussage darüber, wo jemand gerade ist. „die Runde habt ihr einmal rum"
  // stand als Tatsache da - die App hat kein GPS und sagt im selben Kasten selbst,
  // dass sie den Weg nicht misst. Beim Isarufer-Weg war es zusätzlich logisch
  // unmöglich: den hatte sie zwei Bildschirme vorher als „kein Rundweg" bezeichnet
  // (Zielnutzer-Fund, 30.08.). Der Mehrfach-Fall war schon richtig formuliert -
  // jetzt sind es beide.
  // Bei einer STRECKE zählt route.minuten EINE Richtung - „einmal hin und zurück"
  // wären also zwei. Der Satz behauptete den doppelten Weg in derselben Zeile, die
  // 4 km sagt (Rückkehr-Fund Tobias, 30.08.).
  const strecke = a.route.art === "strecke";
  const rum = !runden ? ""
    : strecke
    ? (runden === 1 ? " · in der Zeit wäre die Strecke einmal zu schaffen"
      : runden === 2 ? " · in der Zeit wärt ihr einmal hin und zurück"
      : ` · in der Zeit wäre die Strecke ${runden}× zu schaffen`)
    : (runden === 1 ? " · in der Zeit wäre die Runde einmal zu schaffen"
      : ` · in der Zeit wäre die Runde ${runden}× zu schaffen`);
  // Bei einer Strecke sagen, auf welchem Bein man ist. Der Balken zaehlt hin und
  // zurueck - ohne diese Angabe stand er auf 85 %, und niemand konnte wissen, ob
  // das noch der Hinweg war (Zielnutzer-Fund 06.09.). Der Umkehrpunkt ist die
  // einzige Zahl, die unterwegs wirklich zaehlt.
  const zurueck = a.minuten - a.route.minuten;
  const bein = !strecke ? ""
    : a.minuten < a.route.minuten ? ` · Hinweg, Umkehrpunkt nach ca. ${a.route.minuten} Min`
    : zurueck < 5 ? " · am Umkehrpunkt: ab hier geht es denselben Weg zurück"
    : ` · Rückweg seit ca. ${zurueck} Min`;
  // Neben der Bein-Angabe ist „in der Zeit waere die Strecke einmal zu schaffen"
  // nur noch Rauschen - und bei „Rueckweg seit 30 Min" klingt es sogar falsch.
  return `seit <b style="color:var(--ink)">${a.minuten} Min</b> · ca. ${esc(String(gassiKm(a.route, a.minuten)).replace(".", ","))} km geschätzt${bein}${bein ? "" : rum}`;
}

// Schätzen reicht nicht: erst im DOM kennt der Browser die echte Textbreite.
// Danach jedes Label so weit hereinziehen, dass es vollständig im Bild liegt.
// ---------- Die Karte anfassen ----------
// Bis zum 30.08. war die Karte ein Bild: Sie zoomte selbst auf die gewählte Runde
// und sonst passierte nichts. Felix: „zu wenig interaktiv - so Google-Maps-mäßig
// wäre eigentlich das Beste." Genau das, aber ohne Kachel-Server: Die Geometrie
// liegt eingebacken im SVG, es geht keine einzige Anfrage raus, und ohne
// Standort-Berechtigung. Bewegt wird nur die viewBox.
//
// Was die Karte kann: ziehen, mit zwei Fingern zoomen, doppelt tippen, +/− und
// „ganze Stadt". Am Rechner zusätzlich Mausrad und Pfeiltasten.
const KARTE_MIN_TEIL = 0.035;   // höchstens ~28× hineinzoomen
const KARTE_MAX_TEIL = 1.25;    // und nicht weiter heraus als die ganze Stadt
// Die Ansicht überlebt einen Neuaufbau der Seite (der Ticker baut alle 10 s neu).
// Beim Stadtwechsel und bei einer neuen Rundenwahl wird sie verworfen.
let karteAnsicht = null, karteAnsichtFuer = "";
// Hat der Mensch die Karte SELBST bewegt? Dann folgt sie der laufenden Runde nicht
// mehr - wer hinschiebt, wo er hinschauen will, will nicht zurückgezogen werden.
let karteSelbstBewegt = false;
function karteAnsichtVergessen() { karteAnsicht = null; karteAnsichtFuer = ""; karteSelbstBewegt = false; }

// Ortsnamen aus- und einblenden statt an den Rand zu klemmen. Zusätzlich werden
// Namen versteckt, die einander überdecken würden - in Leipzig lagen
// „Zentrum-Ost" und „Neustadt-Neuschönefeld" übereinander (Felix, 30.08.).
// In der Übersicht (Ansicht mindestens 70 % der Stadtbreite) zeigt die Karte höchstens
// so viele Ortsnamen; die übrigen erscheinen beim Hineinzoomen (Tester, 23.10.2026).
const ORTE_UEBERSICHT_MAX = 4;
const ORTE_UEBERSICHT_AB = 0.7;
function karteLabelsSichten(svg, vb, voll) {
  // Rundennamen ZUERST - sie sind der Inhalt der Karte, die Stadtteilnamen nur
  // die Orientierung. Wer zuerst kommt, behält seinen Platz.
  const namen = [...svg.querySelectorAll("text.karte-runde"), ...svg.querySelectorAll("text.karte-ort")];
  if (!namen.length) return;
  const belegt = [];
  // Was ÜBER der Karte liegt, verdeckt sie auch: Knöpfe, Maßstab, Attribution.
  // Die Kollisionsprüfung kennt nur das SVG - ohne diese Zeilen lag „Schwabing"
  // unter dem Minus-Knopf (30.08.). Ihre Flächen werden in Kartenkoordinaten
  // umgerechnet und gelten als besetzt.
  const eigen = svg.getBoundingClientRect();
  const feld = svg.closest(".karte-feld") || svg.parentElement;
  // Und was AUF der Karte liegt, verdeckt sie genauso: der eigene Punkt, die
  // Beispiel-Hunde, die Spieltreff-Abzeichen und das Start-Label. Die standen
  // nicht in der Liste - „Flaucher" wurde quer ueber das eigene Hundefoto gemalt,
  // „Die Probstei" las sich als „Die  obstei", und ueber „Start" lag der
  // Rundenname (Zielnutzer-Funde 05.09.). Sie gehen VOR: sie zeigen auf einen
  // konkreten Punkt, ein Name kann daneben.
  const aufDerKarte = [...svg.querySelectorAll("g.gassi-punkt"),
                       ...svg.querySelectorAll("g.treff-marke"),
                       ...svg.querySelectorAll("g.gassi-start")];
  if (eigen.width && feld) {
    const dazu = (r) => {
      if (!r || !r.width) return;
      belegt.push({
        x: vb.x + ((r.left - eigen.left) / eigen.width) * vb.w,
        y: vb.y + ((r.top - eigen.top) / eigen.height) * vb.h,
        width: (r.width / eigen.width) * vb.w,
        height: (r.height / eigen.height) * vb.h,
      });
    };
    // Knoepfe, Massstab und Attribution liegen als HTML UEBER der Karte. Ihre Lage
    // haengt nicht von der viewBox ab, also ist der Bildschirm-Kasten hier richtig.
    for (const el2 of feld.querySelectorAll(".karte-knoepfe button, .karte-massstab, .karte-quelle")) {
      if (el2.hidden) continue;
      dazu(el2.getBoundingClientRect());
    }
    // Was IM SVG liegt, wird ueber getBBox gemessen - nicht ueber den Bildschirm.
    // Diese Funktion laeuft aus setzen(), also BEVOR der Browser die neue viewBox
    // angewendet hat: ein Bildschirm-Kasten von jetzt, umgerechnet mit der viewBox
    // von gleich, ergibt eine Lage, die es nie gab. Die Folge waren kleine, von der
    // Uhrzeit abhaengige Ueberdeckungen (die Beispiel-Hunde stehen je nach Minute
    // woanders) - mal 0,2 px, mal 3,5 px, und damit ein Waechter, der mal gruen und
    // mal rot ist. getBBox liefert Nutzerkoordinaten und braucht keine Umrechnung.
    // Beim Spieltreff zaehlt das GEMALTE Abzeichen, nicht die unsichtbare
    // Trefferflaeche: sonst weichen die Namen einem Kasten aus, den niemand sieht
    // (die Gruppe misst mit Griff 68 px statt 13).
    // Was aus dem Ausschnitt gefallen ist, ist auch kein Tab-Stopp mehr: drei
    // Spieltreff-Marken blieben nach dem Hineinzoomen erreichbar, obwohl sie
    // nirgends zu sehen waren (Zielnutzer-Fund 06.09.).
    for (const g of svg.querySelectorAll("g.treff-marke")) {
      let k2 = null;
      try { k2 = g.getBBox(); } catch { k2 = null; }
      const drin2 = k2 && k2.width
        && k2.x + k2.width > vb.x && k2.x < vb.x + vb.w
        && k2.y + k2.height > vb.y && k2.y < vb.y + vb.h;
      g.style.display = drin2 ? "" : "none";
      if (drin2) g.setAttribute("tabindex", "0"); else g.removeAttribute("tabindex");
    }
    for (const g of aufDerKarte) {
      const ziel = g.classList.contains("treff-marke") ? (g.querySelector("rect:not(.treff-griff)") || g) : g;
      let k = null;
      try { k = ziel.getBBox(); } catch { k = null; }
      if (k && k.width) belegt.push({ x: k.x, y: k.y, width: k.width, height: k.height, marker: true });
    }
  }
  const uebersicht = !!(voll && voll.w && vb.w >= voll.w * ORTE_UEBERSICHT_AB);
  let orteGezeigt = 0;
  for (const t of namen) {
    // IMMER von der Ursprungslage aus rechnen. Sonst wandert ein ausgewichener
    // Name bei jedem Zoom-Schritt ein Stück weiter - die Verschiebung würde sich
    // aufsummieren, bis er irgendwo im Nichts steht.
    if (t.dataset.y0 === undefined) t.dataset.y0 = t.getAttribute("y");
    if (t.dataset.x0 === undefined) t.dataset.x0 = t.getAttribute("x");
    t.setAttribute("y", t.dataset.y0);
    t.setAttribute("x", t.dataset.x0);
    const x = Number(t.getAttribute("x")), y = Number(t.getAttribute("y"));
    const drin = x > vb.x && x < vb.x + vb.w && y > vb.y && y < vb.y + vb.h;
    if (!drin) { t.style.display = "none"; continue; }
    // Kleinansicht: nur die gewählte (oder vorgeschlagene) Runde trägt ihren Namen, die
    // anderen Linien bleiben ohne Text und zeigen ihn beim Hineinzoomen (Tester, 29.10.2026).
    if (uebersicht && t.classList.contains("karte-runde") && !t.dataset.gewaehlt) { t.style.display = "none"; continue; }
    t.style.display = "";
    let kasten = null;
    try { kasten = t.getBBox(); } catch { kasten = null; }
    if (!kasten || !kasten.width) continue;
    // DEN HALO MITRECHNEN. getBBox misst die Glyphen, gemalt wird aber mit einer
    // Kontur in Cremeweiss um die Schrift (paint-order:stroke) - und die ist das,
    // was der Mensch sieht. Ohne sie kam die Kollisionspruefung auf 2 px Luft, wo
    // in Wirklichkeit 1,3 px Kontur auf jeder Seite lagen: die Namen ueberdeckten
    // die Hundepunkte um 0,2 bis 3,4 px, je nach Uhrzeit (die Beispiel-Hunde stehen
    // je nach Minute woanders). Der berechnete Stil kennt die Breite exakt und
    // waechst mit dem Zoom mit - geraten wird hier nichts.
    let halo = 0;
    try { halo = (parseFloat(getComputedStyle(t).strokeWidth) || 0) / 2; } catch { halo = 0; }
    if (halo > 0) kasten = { x: kasten.x - halo, y: kasten.y - halo,
      width: kasten.width + 2 * halo, height: kasten.height + 2 * halo };
    // Innerhalb des Bildes halten - in BEIDE Richtungen. Nur waagerecht zu prüfen
    // ließ oben und unten angeschnittene Namen stehen.
    // Mit etwas Rand: Der Halo um die Schrift (paint-order:stroke) ragt über den
    // Kasten hinaus, und ohne Rand stand ein Name oben knapp angeschnitten da.
    const rd = kasten.height * 0.35;
    // KEINE Rand-Sperre vor dem Ausweichen. Hier stand die gleiche Bedingung, die
    // imBild() weiter unten fuer JEDEN Kandidaten prueft - nur eben davor, und mit
    // `continue`. Ein Name, der ein Pixel ueber den Rand ragte, war damit erledigt,
    // BEVOR die Ausweichliste (und besonders der Kandidat, der ihn genau ins Bild
    // rueckt) ihn retten konnte: 118 Namen in 61 von 83 Staedten fielen so weg,
    // obwohl daneben Platz war (Zielnutzer-Fund 06.09.). Wer nirgends hinpasst,
    // wird unten weiterhin ausgeblendet - nur eben erst dann.
    // Etwas Luft zwischen den Namen: Kästen, die sich gerade so verfehlen, lesen
    // sich trotzdem als ein Klumpen.
    const luft = kasten.height * 0.3;
    // Um Start, Hundepunkte und Treff-Marker liegt ein größerer Hof (0,6 Schrifthöhen):
    // ein Name klebt nie an einem Symbol.
    const frei = (k) => !belegt.some((b) => {
      const l = b.marker ? kasten.height * 0.6 : luft;
      return !(k.x + k.width + l < b.x || k.x > b.x + b.width + l
        || k.y + k.height + l < b.y || k.y > b.y + b.height + l);
    });
    const imBild = (k) => k.x - rd >= vb.x && k.x + k.width + rd <= vb.x + vb.w
      && k.y - rd >= vb.y && k.y + k.height + rd <= vb.y + vb.h;
    // ERST AUSWEICHEN, dann verschwinden. „Flaucher" - der Name der empfohlenen
    // Runde - fiel weg, weil er unter der Attribution lag; ein Name, der ein Stück
    // weicht, ist besser als einer, der fehlt. Versucht werden nach oben, nach
    // unten und leicht zur Seite; erst wenn nichts passt, wird er ausgeblendet.
    const hoehe = kasten.height, breite = kasten.width;
    // WAAGERECHT MIT AUSWEICHEN. Bisher wurde nur nach oben und unten probiert -
    // und weil `imBild` den ganzen Kasten samt Halo verlangt, fielen Namen wegen
    // rund einem Pixel Ueberstand komplett weg, obwohl daneben Platz war
    // („Volkspark Kleinzschocher" ragte 1,4 px ueber den linken Rand,
    // Zielnutzer-Fund 05.09.). Der erste Kandidat je Richtung ist deshalb genau
    // der Ruck, der den Kasten hereinholt - nicht ein geratener Betrag.
    const reinX = Math.max(0, vb.x + rd - kasten.x) - Math.max(0, kasten.x + breite + rd - (vb.x + vb.w));
    const reinY = Math.max(0, vb.y + rd - kasten.y) - Math.max(0, kasten.y + hoehe + rd - (vb.y + vb.h));
    const versuche = [[0, 0], [reinX, reinY],
      [0, -hoehe * 1.5], [0, hoehe * 1.5], [0, -hoehe * 2.8], [0, hoehe * 2.8],
      [-breite * 0.6, 0], [breite * 0.6, 0],
      [-breite * 0.6, -hoehe * 1.5], [breite * 0.6, -hoehe * 1.5],
      [-breite * 0.6, hoehe * 1.5], [breite * 0.6, hoehe * 1.5]];
    let platz = null;
    for (const [dx, dy] of versuche) {
      const k = { x: kasten.x + dx, y: kasten.y + dy, width: breite, height: hoehe };
      if (frei(k) && imBild(k)) { platz = { dx, dy, k }; break; }
    }
    if (!platz) { t.style.display = "none"; continue; }
    if (t.classList.contains("karte-ort")) {
      if (uebersicht && orteGezeigt >= ORTE_UEBERSICHT_MAX) { t.style.display = "none"; continue; }
      orteGezeigt++;
    }
    // Auch x IMMER von der Ursprungslage aus rechnen, sonst summiert sich der
    // Versatz ueber die Zoomschritte auf - derselbe Grund wie bei y.
    if (t.dataset.x0 === undefined) t.dataset.x0 = t.getAttribute("x");
    t.setAttribute("x", (Number(t.dataset.x0) + platz.dx).toFixed(1));
    if (platz.dy) t.setAttribute("y", (Number(t.getAttribute("y")) + platz.dy).toFixed(1));
    belegt.push(platz.k);
  }
}

// Die Knopfleiste hängt AM ELTERNKNOTEN, das SVG wird beim Ticker ersetzt -
// beides muss nach jedem Neuaufbau wieder zusammenfinden.
// Ein Tipp auf den Treff-Marker springt zur Treff-Karte weiter unten - die Karte
// zeigt den Ort, die Karte darunter das Wer und Wann. Nach einem Ziehen gilt der
// Tipp nicht (derselbe Schutz wie bei den Rundenlinien), und wer weniger Bewegung
// eingestellt hat, springt hart statt zu gleiten.
function karteTreffTaps(svg) {
  const springen = (g, ev) => {
    if (svg.dataset.gezogen === "1") return;
    ev.stopPropagation();
    // Die Treff-Karten liegen im Reiter Treffs: erst dorthin umschalten.
    setzeCReiter("treffs");
    const ziel = document.querySelector(`[data-treff-nr="${g.dataset.treffTap}"]`);
    if (!ziel) return;
    const wenig = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    ziel.scrollIntoView({ behavior: wenig ? "auto" : "smooth", block: "center" });
    ziel.focus({ preventScroll: true });
  };
  svg.querySelectorAll("[data-treff-tap]").forEach((g) => {
    g.addEventListener("click", (ev) => {
      // Das Abzeichen sitzt KONSTRUKTIONSBEDINGT auf einer Rundenlinie (bei 25 %
      // der Strecke). Sein 44-px-Griff nahm den drei Muenchner Runden mit Treff
      // damit die Antippbarkeit weg: „Englischer Garten Sued" hatte danach keinen
      // einzigen tippbaren Punkt mehr (selbst gemessen). Statt eines der beiden
      // Ziele zu opfern, entscheidet die NAEHE: dicht am Abzeichen gewinnt der
      // Treff, weiter draussen im Griff gewinnt die Linie, wenn dort eine liegt.
      const marke = g.querySelector("rect:not(.treff-griff)");
      const rb = marke && marke.getBoundingClientRect();
      if (rb && Math.hypot(ev.clientX - (rb.left + rb.width / 2), ev.clientY - (rb.top + rb.height / 2)) > 11) {
        const unten = (document.elementsFromPoint ? document.elementsFromPoint(ev.clientX, ev.clientY) : [])
          .find((e) => e !== g && e.getAttribute && e.getAttribute("data-route-tap"));
        if (unten && typeof unten.onclick === "function") { ev.stopPropagation(); unten.onclick(ev); return; }
      }
      springen(g, ev);
    });
    // Ohne Tastenbedienung waere das Abzeichen ein Ziel, das nur der Finger kennt.
    g.addEventListener("keydown", (ev) => {
      if (ev.key !== "Enter" && ev.key !== " " && ev.key !== "Spacebar") return;
      ev.preventDefault(); springen(g, ev);
    });
  });
}

function karteKnoepfeVerdrahten(svg) {
  const leiste = svg.closest(".karte-feld") && svg.closest(".karte-feld").querySelector(".karte-knoepfe");
  if (!leiste) return;
  leiste.onclick = (e) => {
    const b = e.target.closest("button"); if (!b || !svg.__karte) return;
    // Nicht durchreichen: sonst zählt der Tipp auf „+" als Doppeltipp auf die Karte.
    e.stopPropagation();
    svg.__karte[b.dataset.karte] && svg.__karte[b.dataset.karte]();
  };
}

function karteBedienbar(svg) {
  if (!svg || svg.dataset.bedienbar === "1") return;
  svg.dataset.bedienbar = "1";
  const grund = (svg.getAttribute("viewBox") || "").split(" ").map(Number);
  if (grund.length !== 4 || !Number.isFinite(grund[2]) || !grund[2]) return;
  const voll = gassiViewBox();
  // Bezugsgröße ZUERST festhalten: Sie ist die Breite, mit der gerendert wurde -
  // dort stimmen alle Werte aus s(). Eine gemerkte Ansicht darf sie nicht
  // verschieben, sonst wachsen Schriften und Striche bei jedem Neuaufbau.
  const grundBreite0 = grund[2];
  // Merker: welche Stadt + welche Rundenwahl. Ändert sich das, fängt die Karte neu an.
  const merk = `${(S && S.stadt) || ""}|${(S && S.gassi && S.gassi.route) || ""}|${!!(S && S.gassi && S.gassi.seit)}`;
  if (karteAnsicht && karteAnsichtFuer === merk) grund.splice(0, 4, ...karteAnsicht);
  let vb = { x: grund[0], y: grund[1], w: grund[2], h: grund[3] };
  // `let`, weil „Stadt" die Uebersicht mit einem ANDEREN Verhaeltnis wiederherstellt
  // als dem, mit dem die Karte gerade steht: wurde beim Rendern schon eine Runde
  // gezeigt, gilt deren Zuschnitt, und „Stadt" rechnete die Uebersichtshoehe damit
  // falsch - 71 % der Flaeche, zwei Runden aus dem Bild (Zerstoerer-Fund 06.09.).
  let seite = vb.h / vb.w;

  // Beschriftungen und Marker sollen am Bildschirm gleich groß bleiben. Sie hängen
  // an EINER CSS-Variablen statt an hunderten Attributen - sonst kostet jeder
  // Zoomschritt einen Durchlauf über 3.378 Straßen.
  const grundBreite = grundBreite0;
  // Beim ERSTEN Lauf steht die Breite des SVG noch nicht fest - getBoundingClientRect
  // liefert dann 0, und --kpx bliebe ungesetzt. Genau daran ist der erste Versuch
  // gescheitert: der Griff fiel auf den Rueckfallwert 1 zurueck und war wieder
  // stadtabhaengig (39,9 bis 121 px). Deshalb eine eigene Funktion, die auch aus
  // dem requestAnimationFrame und bei jeder Groessenaenderung laeuft.
  const kpxSetzen = () => {
    const b = svg.getBoundingClientRect().width;
    if (b > 0) svg.style.setProperty("--kpx", String(vb.w / b));
  };
  const setzen = () => {
    // In den Grenzen der Stadt bleiben - man soll sich nicht verlieren können.
    const minW = voll.w * KARTE_MIN_TEIL, maxW = voll.w * KARTE_MAX_TEIL;
    vb.w = Math.min(maxW, Math.max(minW, vb.w)); vb.h = vb.w * seite;
    const rand = voll.w * 0.35;
    vb.x = Math.min(Math.max(vb.x, voll.x - rand), voll.x + voll.w + rand - vb.w);
    vb.y = Math.min(Math.max(vb.y, voll.y - rand), voll.y + voll.h + rand - vb.h);
    svg.setAttribute("viewBox", `${vb.x.toFixed(1)} ${vb.y.toFixed(1)} ${vb.w.toFixed(1)} ${vb.h.toFixed(1)}`);
    // Strichstärken, Schriften und Punktgrößen hängen an dieser einen Variablen -
    // sonst würden Straßen beim Hineinzoomen zu Balken und Ortsnamen riesig.
    svg.style.setProperty("--kz", String(vb.w / grundBreite));
    // ZWEITE Variable: Karteneinheiten je Bildschirmpixel. --kz haelt Dinge beim
    // Zoomen gleich gross, misst aber relativ zum Kartenausschnitt der STADT - und
    // der ist ueberall anders. Derselbe Ausdruck ergab deshalb in Wolfsburg 32 px
    // und in Reutlingen 133 px (Zielnutzer-Funde 06.09.: der 44-px-Griff hielt in
    // 70 von 83 Staedten seine 44 px nicht, und die Kartenschrift lag zwischen 4,5
    // und 13,75 px). Wer eine Angabe in ECHTEN Pixeln braucht, rechnet sie mit
    // --kpx: `calc(44px * var(--kpx,1))` sind ueberall 44 Bildschirmpixel.
    kpxSetzen();
    karteAnsicht = [vb.x, vb.y, vb.w, vb.h]; karteAnsichtFuer = merk;
    karteLabelsSichten(svg, vb, voll);
    if (typeof massstabZeichnen === "function") massstabZeichnen();
    // „Stadt" ist in der Übersicht sinnlos und verdeckt dort nur einen Ortsnamen.
    // Er kommt erst, wenn es etwas zurückzuholen gibt.
    const leiste = svg.closest(".karte-feld") && svg.closest(".karte-feld").querySelector(".karte-knoepfe");
    if (leiste) {
      // Der Knopf hing allein am Zoom - man konnte in der Uebersicht ein Drittel
      // der Stadt aus dem Bild ziehen, und der einzige Ein-Tipp-Rueckweg blieb
      // trotzdem versteckt (Zerstoerer-Fund 05.09.). Es gibt auch dann etwas
      // zurueckzuholen, wenn nur verschoben wurde.
      const versetzt = Math.abs(vb.x - voll.x) > voll.w * 0.06 || Math.abs(vb.y - voll.y) > voll.h * 0.06;
      const ganz = leiste.querySelector('[data-karte="ganz"]');
      // Auch das Verstecken nimmt den Fokus mit ins Grab - genau wie das Abschalten
      // bei „+"/„−". Wer mit der Tastatur „Ganze Stadt zeigen" drueckt, erreicht
      // damit sein Ziel UND verliert den Fokus an BODY: sieben Tab-Stopps zurueck
      // (Zielnutzer-Fund 06.09.). Der Fokus wandert deshalb vorher auf die Karte,
      // die ja gerade das Ergebnis zeigt.
      if (ganz) {
        const weg = vb.w >= voll.w * 0.92 && !versetzt;
        if (weg && !ganz.hidden && typeof document !== "undefined" && document.activeElement === ganz
            && svg && svg.focus) svg.focus({ preventScroll: true });
        ganz.hidden = weg;
      }
      const rein = leiste.querySelector('[data-karte="rein"]');
      const raus = leiste.querySelector('[data-karte="raus"]');
      // Ein Knopf, der unter dem eigenen Finger deaktiviert wird, kann den Fokus
      // nicht halten - er faellt auf BODY zurueck, und wer mit der Tastatur
      // arbeitet, muss sich vom Seitenanfang neu durchtabben. Beim „−" passierte
      // das schon beim allerersten Druck (Zielnutzer-Fund 05.09.). Deshalb wandert
      // der Fokus vorher auf den Nachbarn, der noch etwas tut.
      const abschalten = (knopf, aus, ersatz) => {
        if (!knopf) return;
        if (aus && !knopf.disabled && typeof document !== "undefined" && document.activeElement === knopf) {
          const ziel = (ersatz && !ersatz.disabled && !ersatz.hidden) ? ersatz : svg;
          if (ziel && ziel.focus) ziel.focus({ preventScroll: true });
        }
        knopf.disabled = aus;
      };
      abschalten(rein, vb.w <= voll.w * KARTE_MIN_TEIL * 1.02, raus);
      abschalten(raus, vb.w >= voll.w * KARTE_MAX_TEIL * 0.98, rein);
    }
  };
  // Bildschirmpunkt → Kartenpunkt
  const zuKarte = (ev) => {
    const r = svg.getBoundingClientRect();
    return { x: vb.x + ((ev.clientX - r.left) / r.width) * vb.w,
             y: vb.y + ((ev.clientY - r.top) / r.height) * vb.h };
  };
  // Um einen festen Punkt zoomen - der Finger bleibt auf derselben Stelle der Karte.
  const zoomAuf = (faktor, punkt) => {
    // Die Breite ZUERST klemmen. Vorher wurden x und y aus der UNGEKLEMMTEN neuen
    // Breite gerechnet und erst danach klemmte setzen() nur w zurueck - am
    // Zoom-Anschlag blieb der Versatz stehen und summierte sich pro Radtick. 400
    // Ticks schoben die Karte um 5 Bildschirmbreiten ins vollstaendig Leere,
    // waehrend der Balken weiter „50 m" behauptete (Zerstoerer-Fund 05.09.).
    // Eine Geste, die an der Grenze NICHTS tun soll, darf nicht schieben.
    const neuW = Math.min(voll.w * KARTE_MAX_TEIL, Math.max(voll.w * KARTE_MIN_TEIL, vb.w * faktor));
    // Aendert sich die Breite nicht, wird NICHT verschoben - aber sehr wohl
    // gezeichnet: beim Zwei-Finger-Schwenk mit konstantem Abstand ist der Faktor
    // genau 1, und ein blosses `return` hier verschluckte den Schwenk desselben
    // Ereignisses (gemessen: nur 88 % des Fingerwegs kamen an).
    if (neuW === vb.w) { setzen(); return; }
    vb.x = punkt.x - (punkt.x - vb.x) * (neuW / vb.w);
    vb.y = punkt.y - (punkt.y - vb.y) * (neuW / vb.w);
    vb.w = neuW; vb.h = neuW * seite; setzen();
  };
  // Weicher Übergang für die SPRÜNGE (Knopf, Doppeltipp, „Stadt"). Beim Ziehen und
  // beim Zwei-Finger-Zoom nicht: da folgt die Karte dem Finger, jede Verzögerung
  // wäre dort ein Fehler. Wer Bewegung reduziert haben will, bekommt den Sprung -
  // die Einstellung des Geräts hat Vorrang.
  let lauf = null;
  const weich = (ziel) => {
    if (lauf) { cancelAnimationFrame(lauf); lauf = null; }
    const wenig = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (wenig || typeof requestAnimationFrame !== "function") { vb = { ...ziel }; setzen(); return; }
    const von = { ...vb }, t0 = Date.now(), dauer = 220;
    const schritt = () => {
      const t = Math.min(1, (Date.now() - t0) / dauer);
      const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;   // easeInOutQuad
      vb = { x: von.x + (ziel.x - von.x) * e, y: von.y + (ziel.y - von.y) * e,
             w: von.w + (ziel.w - von.w) * e, h: von.h + (ziel.h - von.h) * e };
      setzen();
      if (t < 1) lauf = requestAnimationFrame(schritt); else lauf = null;
    };
    lauf = requestAnimationFrame(schritt);
  };
  // Zielausschnitt für einen Sprung berechnen, ohne ihn zu setzen.
  const zielFuer = (faktor, punkt) => {
    const neuW = vb.w * faktor;
    return { x: punkt.x - (punkt.x - vb.x) * (neuW / vb.w),
             y: punkt.y - (punkt.y - vb.y) * (neuW / vb.w),
             w: neuW, h: neuW * seite };
  };

  const zeiger = new Map();
  let letzteMitte = null, letzterAbstand = 0, gezogen = 0, letzterTipp = 0;
  // pan-y, nicht none. Die Karte nimmt 46 % des Bildschirms ein - mit touch-action
  // none schluckte sie dort JEDEN Wisch, auch den senkrechten, mit dem man die Seite
  // weiterliest. Wer beim Gehen mit einer Hand kurz auf die laufende Runde schaut,
  // sass fest und musste den Daumen erst seitlich herausfuehren (Zielnutzer-Fund
  // 06.09.). Mit pan-y scrollt die Seite senkrecht weiter; waagerecht ziehen und
  // die Zwei-Finger-Gesten bleiben der Karte.
  svg.style.touchAction = "pan-y";
  svg.style.cursor = "grab";

  svg.addEventListener("pointerdown", (e) => {
    // Eine laufende Bewegung sofort abbrechen: Wer anfasst, hat Vorrang.
    if (lauf) { cancelAnimationFrame(lauf); lauf = null; }
    zeiger.set(e.pointerId, { x: e.clientX, y: e.clientY });
    gezogen = 0; svg.dataset.gezogen = "0";
    // Solange ein Finger liegt, darf der 60-s-Ticker das SVG nicht austauschen.
    svg.dataset.geste = "1";
    // KEIN setPointerCapture beim Aufsetzen: Es zieht auch den Klick auf das SVG,
    // und der Tipp auf eine Rundenlinie kommt dann nie bei ihr an. Der Zeiger wird
    // erst eingefangen, wenn wirklich gezogen wird.
    if (zeiger.size === 1) svg.style.cursor = "grabbing";
    if (zeiger.size === 2) {
      const [a, b2] = [...zeiger.values()];
      letzterAbstand = Math.hypot(a.x - b2.x, a.y - b2.y);
      letzteMitte = { clientX: (a.x + b2.x) / 2, clientY: (a.y + b2.y) / 2 };
    }
  });
  svg.addEventListener("pointermove", (e) => {
    if (!zeiger.has(e.pointerId)) return;
    const vorher = zeiger.get(e.pointerId);
    zeiger.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const r = svg.getBoundingClientRect();
    if (zeiger.size === 1) {
      const dx = (e.clientX - vorher.x) / r.width * vb.w;
      // Mit EINEM Finger gehoert die senkrechte Achse der Seite (touch-action:pan-y).
      // Zoege die Karte trotzdem mit, wuerde beides gleichzeitig laufen: die Seite
      // scrollt UND die Karte wandert. Waagerecht ziehen bleibt der Karte, senkrecht
      // schwenken geht mit zwei Fingern oder den Pfeiltasten. Die Maus ist davon
      // nicht betroffen - dort gibt es kein Scrollen durch Ziehen.
      const dy = (e.pointerType === "touch" ? 0 : (e.clientY - vorher.y) / r.height * vb.h);
      gezogen += Math.abs(e.clientX - vorher.x) + Math.abs(e.clientY - vorher.y);
      vb.x -= dx; vb.y -= dy; setzen();
      if (gezogen > 8 && svg.dataset.gezogen !== "1") {
        karteSelbstBewegt = true;
        svg.dataset.gezogen = "1";
        try { svg.setPointerCapture(e.pointerId); } catch { /* egal */ }
      }
    } else if (zeiger.size === 2) {
      const [a, b2] = [...zeiger.values()];
      const abstand = Math.hypot(a.x - b2.x, a.y - b2.y);
      const mitte = { clientX: (a.x + b2.x) / 2, clientY: (a.y + b2.y) / 2 };
      gezogen += 20;
      karteSelbstBewegt = true;
      // Zwei Finger ZOOMTEN nur. Die Verschiebung der Mitte zwischen zwei Ereignissen
      // wurde nie als Schwenk angewendet - wer nach dem Aufziehen weiterschob, bekam
      // 4 % Antwort. Und der Zoom lief um eine Bildrate ALTE Mitte, wodurch der Punkt
      // unter dem ruhenden Finger um 119 px wegrutschte, genau entgegen der Zusage
      // „der Finger bleibt auf derselben Stelle der Karte" (Zerstoerer-Fund 05.09.).
      // Jetzt erst schwenken, dann um die AKTUELLE Mitte skalieren.
      if (letzteMitte) {
        vb.x -= (mitte.clientX - letzteMitte.clientX) / r.width * vb.w;
        vb.y -= (mitte.clientY - letzteMitte.clientY) / r.height * vb.h;
      }
      if (letzterAbstand > 0 && abstand > 0) zoomAuf(letzterAbstand / abstand, zuKarte(mitte));
      else setzen();
      letzterAbstand = abstand; letzteMitte = mitte;
    }
  });
  const loslassen = (e) => {
    zeiger.delete(e.pointerId);
    if (zeiger.size < 2) { letzterAbstand = 0; letzteMitte = null; }
    if (!zeiger.size) { svg.style.cursor = "grab"; svg.dataset.geste = "0"; }
  };
  svg.addEventListener("pointerup", loslassen);
  svg.addEventListener("pointercancel", loslassen);
  svg.addEventListener("pointerleave", loslassen);
  // Doppeltipp zoomt hinein - der zweite Tipp muss dieselbe Stelle treffen.
  svg.addEventListener("click", (e) => {
    if (gezogen > 8) return;
    const jetzt = Date.now();
    if (jetzt - letzterTipp < 320) { karteSelbstBewegt = true; weich(zielFuer(0.55, zuKarte(e))); letzterTipp = 0; }
    else letzterTipp = jetzt;
  });
  // Das Rad zog das Scrollen der Seite bedingungslos an sich: wer mit Trackpad
  // arbeitet, kam an einem Kartenfeld von einem Drittel Bildschirmhoehe nicht
  // vorbei und musste erst seitlich herausfahren - angesagt war das nirgends
  // (Zielnutzer-Fund 05.09.). Gezoomt wird jetzt nur mit Zusatztaste; die
  // Trackpad-Kneifgeste schickt ohnehin ctrlKey, sie funktioniert also weiter.
  svg.addEventListener("wheel", (e) => {
    if (!e.ctrlKey && !e.metaKey) return;      // ohne Zusatztaste scrollt die Seite
    e.preventDefault(); karteSelbstBewegt = true;
    zoomAuf(e.deltaY > 0 ? 1.12 : 0.89, zuKarte(e));
    zoomAnsagen();
  }, { passive: false });
  // Tastatur: die Karte ist fokussierbar, damit sie auch ohne Finger bedienbar ist.
  svg.setAttribute("tabindex", "0");
  svg.addEventListener("keydown", (e) => {
    const schritt = vb.w * 0.18;
    const mitte = { x: vb.x + vb.w / 2, y: vb.y + vb.h / 2 };
    if (e.key === "ArrowLeft") vb.x -= schritt;
    else if (e.key === "ArrowRight") vb.x += schritt;
    else if (e.key === "ArrowUp") vb.y -= schritt;
    else if (e.key === "ArrowDown") vb.y += schritt;
    // Tastatur-„+" sprang frueher mit return an der Zeile darunter vorbei und liess
    // karteSelbstBewegt auf false stehen: dieselbe Handlung hatte je nach Weg zwei
    // Folgen - nach dem Knopf hoerte die Karte auf, der laufenden Runde zu folgen,
    // nach der Taste nicht (Zielnutzer-Fund 05.09.).
    else if (e.key === "+" || e.key === "=") { e.preventDefault(); karteSelbstBewegt = true; zoomAuf(0.7, mitte); zoomAnsagen(); return; }
    else if (e.key === "-" || e.key === "_") { e.preventDefault(); karteSelbstBewegt = true; zoomAuf(1.4, mitte); zoomAnsagen(); return; }
    else return;
    e.preventDefault(); karteSelbstBewegt = true;
    // Am Rand bewegt sich nichts mehr - sichtbar merkt man das, ohne Augen nicht.
    // Angesagt wird NUR dieser Fall: jeden Schwenk anzusagen waere Geplapper.
    const vorher = `${vb.x}|${vb.y}`;
    setzen();
    if (`${vb.x}|${vb.y}` === vorher) melde("Kartenrand erreicht.");
  });
  // Maßstab: Wie weit ist das, was man sieht? Ohne ihn ist eine Karte, die man
  // zoomen kann, eine Karte ohne Bezug. Die Zahl ist gerechnet, nicht geschätzt -
  // aus der Bounding-Box der eingebackenen Geometrie und dem Breitengrad.
  const balken = svg.closest(".karte-feld") && svg.closest(".karte-feld").querySelector(".karte-massstab");
  const bb = (window.KARTE && window.KARTE.bbox) || null;
  const groesse = (window.KARTE && window.KARTE.size) || { w: 320 };
  const meterProEinheit = bb
    ? ((bb.e - bb.w) * 111320 * Math.cos(((bb.n + bb.s) / 2) * Math.PI / 180)) / groesse.w
    : 0;
  // Die Stufen fingen bei 50 m an - und wenn schon 50 m breiter als der Deckel
  // waren, blieb der Anfangswert stehen, statt dass etwas griff: in Heidelberg
  // wurde der Balken am Zoom-Anschlag 688 px breit auf einer 356 px breiten Karte
  // und lief quer durch die Attribution (Zielnutzer-Fund 05.09.). Unter 50 m fehlten
  // schlicht die Stufen. Der Deckel richtet sich jetzt zusätzlich nach der
  // Kartenbreite: auf einem schmalen Schirm darf der Balken nicht die halbe
  // Unterkante belegen, weil daneben die Lizenzangabe stehen muss.
  const STUFEN = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000];
  // Breite der beiden Endstriche zusammen (border-left + border-right in
  // .karte-massstab). Sie wird ERST BEIM ZEICHNEN geholt, nicht beim Aufbau: dort
  // gibt es noch kein Layout, getComputedStyle liefert nichts, und der Wert fiel
  // immer auf die Ersatzzahl zurueck - die Messung war Theater, und eine Sabotage
  // an ihr konnte gar nichts bewirken (eigene Sabotage-Probe 07.09.). Einmal
  // gelesen, bleibt sie stehen; wer das CSS aendert, aendert damit auch den Balken.
  let endstriche = 0;
  const endstricheHolen = () => {
    if (endstriche) return endstriche;
    if (!balken || typeof getComputedStyle !== "function") return 4;
    const st = getComputedStyle(balken);
    const l = parseFloat(st.borderLeftWidth), r = parseFloat(st.borderRightWidth);
    if (!Number.isFinite(l) || !Number.isFinite(r)) return 4;
    endstriche = l + r;
    return endstriche;
  };
  let letzteStufe = "";
  const massstabZeichnen = () => {
    if (!balken || !meterProEinheit) return;
    const r = svg.getBoundingClientRect();
    if (!r.width) return;
    const pxProMeter = (r.width / vb.w) / meterProEinheit;
    const deckel = Math.max(40, Math.min(120, r.width * 0.45));
    let gewaehlt = 0;
    for (const m of STUFEN) { if (m * pxProMeter <= deckel) gewaehlt = m; }
    const breite = Math.round(gewaehlt * pxProMeter);
    // Kein Balken ist ehrlicher als ein abgeschnittener: lieber nichts behaupten.
    if (!gewaehlt || breite < 24) { balken.hidden = true; letzteStufe = ""; return; }
    balken.hidden = false;
    // Die zwei Endstriche sind je 2 px breit und liegen AUSSERHALB der Strecke
    // (box-sizing:content-box). Gezeichnet wurde deshalb von Aussenkante zu
    // Aussenkante 4 px mehr, als drangeschrieben stand - 3,2 bis 7,6 % zu viel, in
    // allen 83 Staedten. Drei Zielnutzer haben das unabhaengig gefunden, nachdem
    // ich es beim Bauen selbst gesehen und als "nicht der Rede wert" abgetan hatte.
    // Es IST der Rede wert: der Balken ist der einzige Beleg fuer Entfernung auf
    // einer Karte ohne GPS, und wer ihn abmisst, misst die Aussenkanten.
    balken.style.width = Math.max(0, breite - endstricheHolen()) + "px";
    letzteStufe = gewaehlt >= 1000 ? `${String(gewaehlt / 1000).replace(".", ",")} km` : `${gewaehlt} m`;
    balken.textContent = letzteStufe;
  };
  // Der Maßstab ist die fertige Antwort auf „wie weit ist das", steht aber mit
  // aria-hidden vor dem Screenreader verborgen - und die Zoom-Knöpfe meldeten gar
  // nichts zurück: Sebastian drückte „Karte vergrößern" und VoiceOver schwieg
  // (Zielnutzer-Fund 05.09.). Angesagt wird NUR beim Zoomen, nicht beim Schieben:
  // sonst redet die Karte bei jedem Fingerstrich dazwischen.
  const ansage = svg.closest(".karte-feld") && svg.closest(".karte-feld").querySelector(".karte-ansage");
  let ansageZeit = 0;
  const zoomAnsagen = () => {
    if (!ansage) return;
    clearTimeout(ansageZeit);
    ansageZeit = setTimeout(() => {
      massstabZeichnen();
      const ganz = vb.w >= voll.w * 0.92;
      ansage.textContent = ganz
        ? `Ganze Stadt${letzteStufe ? `, Maßstab ${letzteStufe}` : ""}`
        : (letzteStufe ? `Maßstab ${letzteStufe}` : "Maßstab nicht darstellbar");
    }, 260);
  };

  setzen();
  massstabZeichnen();
  // Beim ersten Lauf steht die Breite des SVG noch nicht fest - dann rechnet der
  // Maßstab mit null und bleibt leer. Einen Frame später ist das Layout da.
  // Dasselbe gilt für die Ortsnamen: Ihre Breite kennt der Browser erst nach dem
  // Layout. Vorher liefert getBBox() Nullen, und zwei Namen konnten sich
  // überdecken, ohne dass die Kollisionsprüfung etwas sah („Zentrum-Ost" über
  // „Neustadt-Neuschönefeld" in Leipzig).
  if (typeof requestAnimationFrame === "function") requestAnimationFrame(() => {
    kpxSetzen(); massstabZeichnen(); karteLabelsSichten(svg, vb, voll);
  });
  // Und bei jeder Groessenaenderung des Kartenfelds: dreht sich das Geraet oder
  // waechst die Systemschrift, aendert sich die Pixelbreite ohne dass setzen() laeuft.
  if (typeof ResizeObserver === "function") {
    try { new ResizeObserver(() => { kpxSetzen(); massstabZeichnen(); }).observe(svg); } catch { /* egal */ }
  }
  // Die Knöpfe liegen NEBEN dem SVG, nicht darin: im SVG würden sie mitzoomen.
  svg.__karte = {
    rein: () => { karteSelbstBewegt = true; weich(zielFuer(0.65, { x: vb.x + vb.w / 2, y: vb.y + vb.h / 2 })); zoomAnsagen(); },
    raus: () => { karteSelbstBewegt = true; weich(zielFuer(1.55, { x: vb.x + vb.w / 2, y: vb.y + vb.h / 2 })); zoomAnsagen(); },
    ganz: () => { karteSelbstBewegt = true; const v = gassiViewBox(); seite = v.h / v.w; weich({ x: v.x, y: v.y, w: v.w, h: v.h }); zoomAnsagen(); },
    istGanz: () => vb.w >= voll.w * 0.92,
    // Neu messen, wenn die Karte erst sichtbar wird: unter einem versteckten Reiter
    // liefert das Layout Nullen (Breite, Beschriftungen), und die Namen lägen übereinander.
    messen: () => { kpxSetzen(); massstabZeichnen(); karteLabelsSichten(svg, vb, voll); },
    // Der laufenden Runde folgen: die Mitte wandert auf den aktuellen Punkt, der
    // Zoom bleibt. Nur solange niemand die Karte selbst bewegt hat.
    folgen: (x, y) => {
      if (karteSelbstBewegt) return;
      vb.x = x - vb.w / 2; vb.y = y - vb.h / 2; setzen();
    },
  };
}

function gassiLabelsKlemmen(svg) {
  if (!svg) return;
  const vb = svg.getAttribute("viewBox").split(" ").map(Number);
  svg.querySelectorAll("text").forEach((t) => {
    let breite;
    try { breite = t.getComputedTextLength(); } catch { return; }
    if (!breite) return;
    const anker = t.getAttribute("text-anchor");
    const halb = anker === "middle" ? breite / 2 : anker === "end" ? breite : 0;
    const rechts = anker === "middle" ? breite / 2 : anker === "end" ? 0 : breite;
    const x = Number(t.getAttribute("x"));
    const min = vb[0] + halb + 1, max = vb[0] + vb[2] - rechts - 1;
    if (x < min) t.setAttribute("x", min.toFixed(1));
    else if (x > max) t.setAttribute("x", max.toFixed(1));
  });
}

// Dünne Städte ehrlich benennen (Vorgang 2026-12-05-0957, Felix' Roadmap-Punkt vom 05.12.2026): Hat eine Stadt der Liste weniger als
// DUENN_UNTER Runden, steht über dem Stapel ein ruhiger Satz mit der echten Zahl, gezählt aus derselben Liste, die die Runden zeigt.
// Nie in München (Runden aus MUENCHEN_ROUTEN, ein Zählfehler dort soll den Satz nicht erzeugen), nie bei null Runden (dann steht der
// Leerzustand allein), nie ab drei. Kein Aufruf, kein „bald mehr“, keine Warnfarbe, nichts zum Wegklicken.
// Der Name trägt bewusst nicht das Wort der Nachbarn-Schwelle: die Codesuche in schwelle-messen.mjs liest jede solche Zahl in www/.
const DUENN_UNTER = 3;
const DUENN_OHNE = "muenchen";
function duennSatz(n) {
  return n === 1 ? "Hier liegt bisher 1 Runde." : `Hier liegen bisher ${n} Runden.`;
}
function duennSatzHtml(n) {
  if ((S.stadt || STADT_STANDARD) === DUENN_OHNE) return "";
  if (!(n > 0 && n < DUENN_UNTER)) return "";
  return `<p class="klein" data-duenn-satz="${n}" style="margin:0 0 9px">${esc(duennSatz(n))}</p>`;
}

// Über jeder Fassung des Abschnitts steht, wenn ein gespeicherter Eintrag unlesbar war, der ruhige Satz (Vorgang 2026-12-07-1357).
// Eine gespeicherte laufende Runde, die es heute nicht mehr gibt, endet hier mit einem ruhigen Satz (Vorgang 2026-12-12-1705).
// Eine gemerkte Runde, die nicht mehr in den Daten der Stadt steht, nennt ein eigener ruhiger Satz (Vorgang 2026-12-13-0103).
function gassiSektion() {
  rundeEntferntPruefen();
  return gemerktFehltEinsetzen(rundeEntferntEinsetzen(speicherHinweisEinsetzen(gassiSektionInnen())));
}
function gassiSektionInnen() {
  // Geprüfte Gassirunden gibt es bisher nur für München. In jeder anderen Stadt
  // sagt die App das - statt die Münchner Runden auf einer Münchner Karte zu
  // zeigen, während im Profil Berlin steht. Genau diese Sorte Behauptung ist der
  // Grund, warum die Runden nicht generiert werden (siehe MUENCHEN_ROUTEN).
  if (!gassiGibtEs()) {
    // Das Register verspricht Runden, sie sind nur noch nicht da: dann sagen, dass
    // geladen wird - nicht, dass es hier keine gibt.
    if (gassiVersprochen()) {
      // „Werden geladen" darf nicht für immer stehen bleiben: schlug der Abruf
      // fehl, stand der Satz auch nach einem Neustart noch da, ohne Ausweg
      // (Zielnutzer-Fund, 25.08.).
      // Fehlt die Rundendatei im Paket, ist sie leer oder unlesbar (Vorgang 2026-11-29-2324): ein ruhiger Satz an der Stelle der
      // Liste, ohne Zahl, ohne Fehlermeldung, ohne „Nochmal versuchen“ (eine Datei im Paket kommt durch Neuladen nicht), dazu der
      // gewohnte Weg zur Stadtwahl, mit der nächsten größeren Stadt mit Runden vorgewählt, wenn es sie gibt.
      if (rundenKaputt) {
        const nah = naechsteStadtMitRunden(S.stadt);
        const fehlt = el(`<section class="card" data-runden-fehlen style="padding:16px;margin-bottom:13px">
          <p class="caps">Gassirunden</p>
          <p class="disp" data-runden-fehlen-satz style="font-size:1.0625rem;margin:2px 0 6px">Für ${esc(stadtName())} haben wir noch keine Runden.</p>
          <p class="klein" style="margin:0">Wähl eine Stadt in der Nähe oder schau später wieder rein.</p>
          <button type="button" class="btn btn-ghost" data-runden-fehlen-stadt style="width:100%;margin-top:10px;min-height:44px">Stadt ändern</button>
        </section>`);
        fehlt.querySelector("[data-runden-fehlen-stadt]").onclick = () => stadtAendernDialog(nah ? nah.key : undefined);
        return fehlt;
      }
      return el(`<section class="card" style="padding:16px;margin-bottom:13px">
        <p class="caps">Gassirunden</p>
        <p class="klein" style="margin:6px 0 0">Die Runden für ${esc(stadtName())} werden geladen …</p>
      </section>`);
    }
    // Zwei Wege aus der leeren Stadt (Vorgang 2026-10-31-1329): einen eigenen Treff eintragen, wenn es den Reiter Treffs
    // gibt, und die nächste größere Stadt mit Runden. Ein Stadtwechsel räumt Einträge und Rückschau um, deshalb öffnet der
    // Knopf den gewohnten Dialog „Stadt ändern“ mit der Stadt vorgewählt, statt selbst zu wechseln.
    const naechste = naechsteStadtMitRunden(S.stadt);
    // Nur wo der Reiter Treffs wirklich dasteht (spontanTreffsReiter), sonst führte der Knopf ins Leere (Befund vom 15.11.2026).
    const treffWeg = C_REITER.includes("treffs") && spontanTreffsReiter();
    const leer = el(`<section class="card" data-leere-stadt style="padding:16px;margin-bottom:13px">
      <p class="caps">Gassirunden</p>
      <p class="disp" style="font-size:1.0625rem;margin:2px 0 6px">Für ${esc(stadtName())} haben wir noch keine.</p>
      <p class="klein" style="margin:0">Eine Runde entsteht hier aus echten Fuß- und Waldwegen
      in OpenStreetMap: Sie muss als Schleife aufgehen, mindestens 1,2 km lang sein und in
      einer Grünfläche liegen, die einen Namen trägt. Länge und Untergrund sind gerechnet,
      nicht geschätzt, und ein Ortshinweis steht nur da, wo er in den Daten belegt ist.
      Für ${esc(stadtName())} sind wir damit noch nicht durch, in ${stadtMitRunden()} anderen
      deutschen Städten schon. Eine Linie ins Blaue wäre schneller und schlechter als keine.</p>
      ${GEGENUEBER ? `<p class="klein" style="margin:8px 0 0">Alles andere funktioniert hier schon: Nachbarn entdecken,
      schreiben, Spieltreffs und die Spontan-Runde.</p>` : ""}
      ${treffWeg ? `<p class="klein" style="margin:12px 0 0">Du kannst einen eigenen Treff eintragen. Er liegt nur auf diesem Gerät.</p>
      <button type="button" class="btn btn-sun" data-leer-treff style="width:100%;margin-top:8px">Eigenen Treff eintragen</button>` : ""}
      ${naechste ? `<p class="klein" data-naechste-satz style="margin:12px 0 0">Die nächste größere Stadt mit Runden ist ${esc(naechste.name)},
      rund ${naechste.km} km Luftlinie entfernt. Dafür wechselst du die Stadt, was du für ${esc(stadtName())} gespeichert hast, bleibt.</p>
      <button type="button" class="btn btn-ghost" data-naechste-stadt="${esc(naechste.key)}" style="width:100%;margin-top:8px">Runden in ${esc(naechste.name)} ansehen</button>` : ""}
    </section>`);
    const tk = leer.querySelector("[data-leer-treff]");
    if (tk) tk.onclick = () => {
      S.cReiter = "treffs"; sichern(); zeigeCommunity();
      // Derselbe Knopf wie im Reiter: so gelten auch hier die Obergrenze und alles Weitere des Anlegens.
      const ein = document.querySelector('[data-eintragen="treffs"]');
      if (ein) ein.click();
    };
    const nk = leer.querySelector("[data-naechste-stadt]");
    if (nk) nk.onclick = () => stadtAendernDialog(nk.dataset.naechsteStadt);
    return leer;
  }
  const eigene = gassiAktiv();
  // Ein über Nacht gemerkter Plan wählt seine Runde vor - die Wahl von gestern
  // Abend ist am Morgen noch da.
  // Den Plan nur EINMAL in die Wahl übernehmen. Vorher setzte jeder Neuaufbau der
  // Seite die Wahl wieder aus dem Merker - wer eine Runde vorgemerkt hatte, kam über
  // „nochmal tippen zeigt wieder alle" nie zur Übersicht, obwohl genau das eine
  // Zeile darüber steht (Rückkehr-Fund Mira, 30.08.). Und die Route muss es geben:
  // beim Start ist sie noch nicht geladen, hier schon.
  if (S.gassiPlan && !S.gassi.route && !gassiAktiv() && !planUebernommen && gassiRoute(S.gassiPlan.route)) {
    S.gassi = { route: S.gassiPlan.route, seit: null }; planUebernommen = true; sichern();
  }
  // Eine Runde vom Vortag oder seit über vier Stunden, die nie beendet wurde: statt der Auswahl steht sie mit Beenden und Verwerfen da.
  const liegen = eigene ? null : gassiLiegengeblieben();
  const beispiele = HUNDE.length ? gassiBeispiele() : [];
  const tages = gassiTagesRunde(gassiPlanZeit);
  // Ohne eigene Wahl steht die Empfehlung des Tages oben - nicht stur Route 1.
  let selKey = (S.gassi && S.gassi.route && gassiRoute(S.gassi.route)) ? S.gassi.route : tages.route.key;
  // Merkmal (Vorgang 2026-12-13-1520): Kommt es in dieser Stadt nicht vor (etwa nach einem Stadtwechsel), fällt die Wahl weg.
  // Sonst zeigt der Stapel nie eine Runde ohne das Merkmal: steht die Wahl nicht in der Auswahl, gilt deren erste Runde.
  // Seit Vorgang 2026-12-13-1616 gespeichert: verworfen wird erst mit geladenen Runden, sonst ginge die Wahl beim Nachladen verloren.
  if (gassiMerkmal && gassiGibtEs() && !gassiMerkmaleDerStadt(gassiRouten()).includes(gassiMerkmal)) { merkmalSetzen(null); sichern(); }
  if (gassiMerkmal && !eigene) {
    const l = gassiZeitAuswahl(gassiNachMerkmal(gassiBudgetMin ? gassiRouten() : gemerktZuerst(gassiRouten()), gassiMerkmal), gassiBudgetMin).liste;
    if (l.length && !l.some((r) => r.key === selKey)) selKey = l[0].key;
  }
  const sel = gassiRoute(selKey);
  // Die Runde, die der Stapel gerade zeigt. Blättern ändert sie, ohne die Seite neu aufzubauen;
  // Karte, Ticker, Vormerken und Losgehen lesen sie von hier, nicht aus selKey.
  let wahlKey = selKey;
  const svg = gassiSVG(selKey, eigene, beispiele);
  // Ohne Karte: entweder sie lädt gerade (dann kommt gleich ein Rerender) oder sie
  // ist gescheitert - beides ehrlich benennen, statt eine leere Fläche zu zeigen.
  const kartePlatz = (window.KARTE || karteKaputt)
    ? `<p class="klein" style="padding:14px;margin:0">Die Karte konnte nicht geladen werden. Die Runden unten funktionieren trotzdem.</p>`
    : `<p class="klein" style="padding:14px;margin:0" aria-live="polite">Karte wird geladen …</p>`;
  // Runde der Woche: am Ende des Abschnitts Gassirunden (oben schob sie Karte, Attribution und die
  // Fokusziele der Bedienhilfen aus dem Bild), nur mit gekennzeichneter Runde. Ohne laufende Runde
  // mit Knopf, der sie wie jede andere Runde wählt. Kein Zähler, kein Abzeichen, nichts gespeichert.
  const wochenRunde = SCHLANK ? null : rundeDerWoche(); // SCHLANK: keine zweite Empfehlung derselben Runden (Fertig-Bild, E9)
  const wochenKarte = wochenRunde ? `<div class="card" data-runde-woche="${esc(wochenRunde.key)}" style="padding:14px;margin-top:9px">
      <p class="caps">Runde der Woche</p>
      <p class="disp" style="font-size:1.0625rem;margin:2px 0 3px">${esc(wochenRunde.name)}</p>
      <p class="klein" style="margin:0">${wochenRunde.viertel ? `${esc(wochenRunde.viertel)} · ` : ""}${wochenRunde.minuten} Min · ca. ${esc(String(wochenRunde.km).replace(".", ","))} km</p>
      ${wochenRunde.charakter ? `<p style="margin:7px 0 0;font-size:0.875rem">${esc(wochenRunde.charakter)}</p>` : ""}
      <p class="klein" style="margin:7px 0 0">Eine Runde, die man nicht so kennt. Jede Woche kommt eine andere.</p>
      ${eigene ? "" : `<button type="button" class="btn btn-ghost" data-woche-auf style="width:100%;margin-top:10px;min-height:44px">Auf der Karte zeigen</button>`}
    </div>` : "";
  const s = el(`<section style="margin-bottom:13px"><h2 class="caps">Gassirunden</h2>
    <p class="disp" style="margin:2px 0 8px;font-size:1.1875rem">${GEGENUEBER ? "Nie wieder allein Gassi gehen."
      // Fertig-Bild 14.11.2026: Mit drei oder vier Runden ist „Nicht immer dieselbe Runde“ ein Versprechen; dann steht die Zahl da.
      : gassiRouten().length > 4 ? "Nicht immer dieselbe Runde." : `${gassiRouten().length} ${gassiRouten().length === 1 ? "Runde" : "Runden"} in ${esc(stadtName())}.`}</p>
    <div class="card karte-karte${karteIstNacht() ? " karte-nacht" : ""}" data-karte-design="${karteIstNacht() ? "nacht" : "tag"}">
      <div class="karte-feld">
        <div class="karte-clip">${svg || kartePlatz}</div>
        ${svg ? `<div class="karte-fuss">
          <div class="karte-massstab" aria-hidden="true"></div>
          <p class="karte-quelle">${esc((window.KARTE && window.KARTE.attribution) || "© OpenStreetMap-Mitwirkende")}</p>
        </div>
        <p class="klein" data-karte-start-erklaerung style="margin:6px 13px 0">Start: Hier beginnt die Runde.</p>
        <p class="karte-ansage nurlesen" aria-live="polite"></p>
        <div class="karte-knoepfe" role="group" aria-label="Karte bedienen">
          <button type="button" data-karte="rein" aria-label="Karte vergrößern"><span>+</span></button>
          <button type="button" data-karte="raus" aria-label="Karte verkleinern"><span>−</span></button>
          <button type="button" data-karte="ganz" aria-label="Ganze Stadt zeigen"><span>Stadt</span></button>
        </div>` : ""}
      </div>
      <div data-gassi-karte></div>
      <div style="border-top:1px solid var(--edge);padding:9px 13px" class="klein" id="gassi-liste">${gassiListeText(eigene, beispiele)}</div>
      <div style="padding:0 13px 9px" class="klein" id="gassi-vorschlag" ${eigene || (S.gassi && S.gassi.route && gassiRoute(S.gassi.route)) ? "hidden" : ""}>Die gestrichelte Linie ist nur ein Vorschlag für heute. Du hast noch keine Runde gewählt.</div>
    </div>
    <div class="card" style="padding:14px;margin-top:9px" id="gassi-steuer"></div>
    ${wochenKarte}
  </section>`);
  // Beim Blättern gleicht waehle() die Höhe oberhalb des Stapels selbst aus. Das Scroll-Ankern des Browsers
  // (Chrome, nicht Safari) würde dieselbe Verschiebung ein zweites Mal ausgleichen: hier abgeschaltet.
  s.style.overflowAnchor = "none";
  // Route auch auf der Karte antippbar (Bonus - die Chips bleiben das Hauptbedienelement)
  const wocheAuf = s.querySelector("[data-woche-auf]");
  if (wocheAuf) wocheAuf.onclick = () => {
    karteAnsichtVergessen();
    S.gassi = { route: wochenRunde.key, seit: null }; sichern(); zeigeCommunity();
  };
  const svgEl = s.querySelector("#gassi-svg");
  if (svgEl) { karteBedienbar(svgEl); karteKnoepfeVerdrahten(svgEl); karteTreffTaps(svgEl); }
  gassiKarteSlotsEinsetzen(s);
  if (svgEl && !eigene) svgEl.querySelectorAll("[data-route-tap]").forEach((p) => p.onclick = (ev) => {
    // Nach einem ZIEHEN ist der Klick kein Tipp auf die Runde. Ohne das wählte
    // jedes Verschieben der Karte die Runde unter dem Finger.
    if (svgEl.dataset.gezogen === "1") return;
    ev.stopPropagation();
    karteAnsichtVergessen();
    // KEIN Umschalter hier. Ein Zielnutzer-Fund verlangte ihn (\"nochmal tippen zeigt
    // wieder alle\"), aber dieser Satz steht ueber der CHIP-Reihe und beschreibt die
    // Chips; die Skeptiker haben den Fund widerlegt. Wichtiger: der Tipp auf die
    // schon gewaehlte Linie holt sie ueber karteAnsichtVergessen() zurueck ins Bild,
    // wenn man weggeschoben hat - ein Umschalter loescht genau das. Der sichtbare
    // Rueckweg ist der Knopf \"Stadt\", und der kommt seit dem 05.09. auch nach
    // blossem Verschieben.
    S.gassi = { route: p.dataset.routeTap, seit: null }; sichern(); zeigeCommunity();
    const neu = document.querySelector(`[data-route="${p.dataset.routeTap}"]`);
    if (neu) neu.focus({ preventScroll: true });
  });
  const steuer = s.querySelector("#gassi-steuer");
  if (eigene) {
    const proz = Math.round((eigene.weg !== undefined ? eigene.weg : eigene.anteil) * 100);
    steuer.innerHTML = `<p style="margin:0;font-size:0.875rem;font-weight:700">Unterwegs: ${esc(eigene.route.name)}</p>
      <p class="klein" style="margin:3px 0 9px" id="gassi-stand">${gassiStandText(eigene)}</p>
      ${eigene.route.art === "strecke"
        // Die Warnung stand VOR dem Losgehen da und verschwand genau dann, wenn sie
        // Folgen hat. Sie gehoert hierher, nicht nur in die Auswahl.
        ? `<p class="klein" style="margin:-6px 0 9px"><b>Kein Rundweg:</b> zurück geht es denselben Weg, ca. ${eigene.route.minuten} Min pro Richtung. Der Balken zählt hin UND zurück.</p>`
        : ""}
      <div class="fortschritt" aria-hidden="true"><span id="gassi-balken" style="width:${proz}%"></span></div>
      ${eigene.route.hinweis
        ? `<div class="hinweis" style="margin:9px 0 0;font-size:0.7812rem"><b>Gut zu wissen:</b> ${esc(eigene.route.hinweis)}
        ${eigene.route.boden ? `<br><span class="klein"><b>Untergrund:</b> ${esc(eigene.route.boden)}</span>` : ""}</div>`
        : eigene.route.boden ? `<p class="klein" style="margin:9px 0 0"><b>Untergrund:</b> ${esc(eigene.route.boden)}</p>` : ""}
      <p class="klein" style="margin:7px 0 0">Nach 2 Stunden endet die Runde von selbst. ${MARKE} nutzt kein GPS und zeichnet keinen Weg auf. Für die Rückschau merkt sich die App nur, welche Runde ihr gewählt habt, wie lange und wann.</p>
      ${ortSlot("runde", eigene.route.key, eigene.route.name, false)}
      <button class="btn btn-ghost" style="margin-top:11px;width:100%" id="gassi-ende">Runde beenden</button>`;
    ortSlotsEinsetzen(steuer);
    steuer.querySelector("#gassi-ende").onclick = () => {
      // JETZT frisch messen statt `eigene` aus der Closure zu lesen (Flotten-Fund
      // HOCH, selbst gebaut): der 60-s-Ticker schreibt nur Text und Balken, der
      // Steuer-Block bleibt auf dem Render-Stand. Wer losging und 50 Minuten auf
      // dem Screen blieb, verlor beim Beenden die komplette Runde - ohne ein Wort.
      const jetzt = gassiAktiv();
      if (!jetzt) { zeigeCommunity(); return; }
      // Gezählt wird beim GEHEN, nicht beim Startknopf (früherer Fund: ein
      // Sofort-Abbruch stand für immer als "Gassirunde gegangen" in der Bilanz).
      const echt = jetzt.minuten >= 10;
      if (echt) { S.gassiGesamt += 1; gassiLogSchreiben(jetzt.route.key, jetzt.minuten); }
      S.gassi = { route: S.gassi.route, seit: null }; sichern();
      // Erst den Ruhezustand rendern, dann das Sheet darüber - sonst widerspricht
      // der Hintergrund („Unterwegs … seit 26 Min") dem Sheet („Schön war's").
      zeigeCommunity();
      // Den Fokus mitnehmen. zeigeCommunity() baut die Seite neu auf; der gedrueckte
      // Knopf existiert danach nicht mehr, und der Fokus faellt auf BODY - sieben
      // Tab-Stopps zurueck, ohne dass irgendetwas gesagt wird (Zielnutzer-Fund
      // 06.09.). Nach dem Beenden ist der Startknopf der naechste sinnvolle Halt.
      // Unter zehn Minuten zaehlt die Runde nicht - das gehoert in die Ansage. Sie
      // bestaetigte nur das Ende und verschwieg das Verwerfen; die Schwelle stand in
      // keiner Ansage (Zielnutzer-Fund 06.09.).
      if (!echt) {
        const satz = `Runde beendet nach ${jetzt.minuten} ${jetzt.minuten === 1 ? "Minute" : "Minuten"}. Unter 10 Minuten zählt sie nicht mit.`;
        fokusNach("#gassi-los", satz);
        // Fertig-Bild 14.11.2026: Der Satz war nur für Vorlesehilfen da; wer sieht, sah die Runde wortlos verschwinden.
        // Die Ansage oben spricht den Satz schon; das Band ist nur fürs Auge, sonst hörte man ihn doppelt.
        statusBand(satz);
        const band = document.querySelector(".status-band"); if (band) { band.removeAttribute("role"); band.setAttribute("aria-hidden", "true"); }
      }
      if (echt) gassiAbschluss(jetzt.route, jetzt.minuten);
    };
  } else if (liegen) {
    // Laufende Runde übersteht den Neustart (Vorgang 2026-12-07-1047): eine Runde, die schon vor dem heutigen Tag
    // ausgelaufen wäre, zählt nicht still. Beenden zählt sie wie den Verfall mit der üblichen Dauer der Runde, als
    // geschätzt markiert und mit dem Ende zwei Stunden nach dem Start; Verwerfen zählt nichts. Beides räumt die Startzeit weg.
    steuer.innerHTML = `<div data-gassi-liegen="${esc(liegen.route.key)}">
      <p style="margin:0;font-size:0.875rem;font-weight:700">Nicht beendet: ${esc(liegen.route.name)}</p>
      <p class="klein" style="margin:3px 0 0" data-gassi-liegen-satz>${liegen.vortag ? "Diese Runde lief schon an einem früheren Tag." : "Diese Runde läuft schon seit über vier Stunden."}</p>
      <p class="klein" style="margin:3px 0 0">Beenden zählt sie mit ihrer üblichen Dauer als geschätzt, Verwerfen zählt nichts.</p>
      <button class="btn btn-ghost" style="margin-top:11px;width:100%" id="gassi-liegen-ende">Runde beenden</button>
      <button class="btn btn-ghost" style="margin-top:7px;width:100%" id="gassi-liegen-weg">Verwerfen</button></div>`;
    const liegenFertig = (satz) => {
      S.gassi = { route: S.gassi.route, seit: null }; sichern(); zeigeCommunity();
      fokusNach("#gassi-los", satz);
      statusBand(satz);
      const band = document.querySelector(".status-band"); if (band) { band.removeAttribute("role"); band.setAttribute("aria-hidden", "true"); }
    };
    steuer.querySelector("#gassi-liegen-ende").onclick = () => {
      const jetzt = gassiLiegengeblieben();
      if (jetzt) {
        S.gassiGesamt += 1;
        gassiLogSchreiben(jetzt.route.key, jetzt.route.minuten, new Date(jetzt.t + GASSI_MAX_MIN * 60000).toISOString(), true);
      }
      liegenFertig("Runde gezählt, die Dauer ist geschätzt.");
    };
    steuer.querySelector("#gassi-liegen-weg").onclick = () => liegenFertig("Runde verworfen, sie zählt nicht mit.");
  } else {
    const woche = gassiWoche();
    // Gemerkte Runden der Stadt stehen vorn, im Stapel und in der Liste (Vorgang 2026-12-12-1905); ohne Merkung wie vorher.
    const rundenDerStadt = gemerktZuerst(gassiRouten());
    // Die Liste zeigt alle Runden der Stadt, mit gewähltem Merkmal nur die mit diesem Merkmal (Vorgang 2026-12-13-1520).
    const alleRunden = gassiNachMerkmal(rundenDerStadt, gassiMerkmal);
    const merkmaleHier = gassiMerkmaleDerStadt(rundenDerStadt);
    const spaeterOffen = !!gassiPlanZeit || gassiSpaeterOffen;
    // Der Stapel: Runden, die in die gewählte Zeit passen. Das Budget filtert, es markiert nicht nur.
    // Passen zu wenige, kommen die kürzesten mit ihrer echten Dauer dazu, und ein Satz sagt es (seit 21.11.2026;
    // vorher endete „bis 20 Min“ in München bei „Keine Runde unter 20 Minuten“ und einer geschätzten Kurzfassung).
    // Erst nach Merkmal, dann nach Zeit: aufgefüllt wird nur aus Runden mit dem Merkmal.
    const zeitAuswahl = () => gassiZeitAuswahl(gassiNachMerkmal(gassiBudgetMin ? gassiRouten() : rundenDerStadt, gassiMerkmal), gassiBudgetMin);
    const stapelListe = () => zeitAuswahl().liste;
    const nachbarn = viertelOhneRunde();
    steuer.innerHTML = `
      <p class="caps" style="margin:0 0 6px">Vorschlag für ${gassiPlanZeit ? esc(L(GASSI_ZEITEN, gassiPlanZeit)) : "jetzt"}</p>
      <div data-chips="gassizeit" role="group" aria-label="Wann geht ihr?" style="display:flex;gap:6px;align-items:center;margin:0 0 9px;flex-wrap:wrap">
        <span class="klein" style="margin-right:2px">Wann?</span>
        <button class="chip ${!gassiPlanZeit ? "chip-on" : ""}" data-zeit="" aria-pressed="${!gassiPlanZeit}" style="margin:0">Jetzt</button>
        <button class="chip ${gassiPlanZeit ? "chip-on" : ""}" data-spaeter="1" aria-pressed="${!!gassiPlanZeit}" aria-expanded="${spaeterOffen}" style="margin:0">Später</button></div>` +
      // „Später" zeigt zu jeder Uhrzeit ALLE fünf Tageszeiten, auch die gerade laufende.
      (spaeterOffen ? `<div data-chips="gassitageszeit" role="group" aria-label="Tageszeit wählen" style="display:flex;gap:6px;flex-wrap:wrap;margin:0 0 9px">` +
        GASSI_ZEITEN.map(([k, wort]) =>
          `<button class="chip ${gassiPlanZeit === k ? "chip-on" : ""}" data-zeit="${k}" aria-pressed="${gassiPlanZeit === k}" style="margin:0">${esc(wort.charAt(0).toUpperCase() + wort.slice(1))}</button>`).join("") + `</div>` : "") + `
      <div data-chips="gassibudget" role="group" aria-label="Wie viel Zeit hast du?" style="display:flex;gap:6px;align-items:center;margin:0 0 9px;flex-wrap:wrap">
        <span class="klein" style="margin-right:2px">Zeit?</span>
        <button class="chip ${!gassiBudgetMin ? "chip-on" : ""}" data-budget="" aria-pressed="${!gassiBudgetMin}" style="margin:0">egal</button>` +
        GASSI_BUDGETS.map((b) => `<button class="chip ${gassiBudgetMin === b ? "chip-on" : ""}" data-budget="${b}" aria-pressed="${gassiBudgetMin === b}" style="margin:0">bis ${b} Min</button>`).join("") + `</div>` +
      // Merkmal (Vorgang 2026-12-13-1520): nur was in dieser Stadt vorkommt; ein zweiter Tipp auf das gewählte löst es.
      (merkmaleHier.length && rundenDerStadt.length > 1 ? `<div data-chips="gassimerkmal" role="group" aria-label="Runden nach Merkmal eingrenzen" style="display:flex;gap:6px;align-items:center;margin:0 0 9px;flex-wrap:wrap">
        <span class="klein" style="margin-right:2px">Merkmal?</span>` +
        merkmaleHier.map((m) => `<button class="chip ${gassiMerkmal === m ? "chip-on" : ""}" data-merkmal="${esc(m)}" aria-pressed="${gassiMerkmal === m}" style="margin:0">${esc(L(GASSI_MERKMALE, m))}</button>`).join("") + `</div>` : "") +
      // Viertel ohne eigene Runde (Vorgang 2026-11-22-0256): ein Satz und die nächsten Runden zum Antippen, je mit ihrem Viertel.
      (nachbarn ? `<div data-nachbarviertel="${esc(nachbarn.viertel)}" style="margin:0 0 9px">
        <p class="klein" data-nachbarviertel-satz style="margin:0 0 6px">${esc(nachbarViertelSatz(nachbarn))}</p>
        <div role="group" aria-label="Runden in der Nähe" style="display:flex;flex-direction:column;align-items:stretch;gap:6px">` +
        nachbarn.naechste.map((x) => `<button type="button" class="chip" data-nachbar-runde="${esc(x.r.key)}" data-nachbar-viertel="${esc(x.r.viertel)}" style="margin:0;text-align:left;border-radius:16px">${esc(x.r.name)} · ${esc(x.r.viertel)}${esc(fmtKm(x.km))}</button>`).join("") +
        `</div></div>` : "") +
      // Dünne Stadt (Vorgang 2026-12-05-0957): unter DUENN_UNTER Runden ein ruhiger Satz mit der Zahl, die die Liste zeigt.
      duennSatzHtml(rundenDerStadt.length) + `
      <div id="gassi-stapel"></div>` +
      (alleRunden.length > 1 ? `
      <details class="auf" data-liste style="margin-top:11px"><summary>Alle ${alleRunden.length} Runden als Liste</summary>
        <div data-chips="gassiroute" role="group" aria-label="Runde wählen" style="display:flex;flex-direction:column;align-items:stretch;gap:6px;margin:6px 0 4px">` +
        alleRunden.map((r) => { const gem = istGemerkt(r.key); return `<button class="chip ${r.key === selKey ? "chip-on" : ""}" data-route="${r.key}"${gem ? " data-gemerkt" : ""} aria-pressed="${r.key === selKey}" aria-label="${gem ? "Gemerkt: " : ""}${r.key === tages.route.key ? "Heute empfohlen: " : ""}${esc(rundeSprechText(r))}" style="margin:0;text-align:left;border-radius:16px">${gem ? '<span data-gemerkt-zeichen style="font-weight:700">Gemerkt</span> · ' : ""}${r.key === tages.route.key ? '<span aria-hidden="true">★ </span><span class="nurlesen">Heute empfohlen: </span>' : ""}${esc(r.name)} · ${String(r.km).replace(".", ",")} km${r.art === "strecke" ? " einfach" : ""}</button>`; }).join("") + `</div></details>` : "") + `
      ${/* Gemerkte Runden anderer Städte (Vorgang 2026-12-13-0955): einmal unter Stapel und Liste, leer ohne solche Städte. */ ""}
      <div data-gemerkt-anderswo-platz></div>
      ${/* Name und Tageszeit in eigenen Textstücken (22.11.2026): zusammen ging „Flaucher-Schleife vormittags“ auf Englisch am Wörterbuch vorbei. */ ""}
      ${S.gassiPlan && !gassiPlanZeit ? `<div class="grund" style="margin-top:9px"><b>Vorgemerkt:</b> ${esc((gassiRoute(S.gassiPlan.route) || {}).name || "")} <span>${esc(L(GASSI_ZEITEN, S.gassiPlan.zeit) || "")}</span>
        <button class="chip" id="gassi-plan-weg" style="margin-left:6px">Verwerfen</button></div>` : ""}
      ${woche.runden > 0
        // „ca." allein sagt nicht, dass hier gar nichts gemessen wurde. Bei EINER
        // Runde blieb der erklärende Satz weg (die lange Fassung zeigt ihn erst ab
        // zwei), und die geschätzten Minuten standen als Tatsache da
        // (Zielnutzer-Fund Rückkehrerin, 25.08.).
        ? `<p class="klein" style="margin:9px 0 0">Letzte 7 Tage: ${woche.runden} ${woche.runden === 1 ? "Runde" : "Runden"} · ${woche.geschaetzt ? "ca. " : ""}${woche.minuten} Minuten draußen.${woche.geschaetzt ? ` ${woche.geschaetzt === 1 ? "Eine Runde lief" : woche.geschaetzt + " Runden liefen"} aus und ${woche.geschaetzt === 1 ? "wurde" : "wurden"} geschätzt.` : ""}</p>`
        : S.gassiGesamt > 0 ? `<p class="klein" style="margin:9px 0 0">${S.gassiGesamt} ${S.gassiGesamt === 1 ? "Gassirunde" : "Gassirunden"} mit ${MARKE} gegangen.</p>` : ""}`;
    // ---- Der Stapel: eine Runde als Karte, blättern per Pfeil oder Wisch ----
    // Blättern tauscht nur die Karte und die Kartenansicht, nicht die ganze Seite (kein Neuaufbau,
    // keine Sprünge). Am ersten und am letzten Eintrag ist Schluss: kein Endlos-Blättern.
    const stapelEl = steuer.querySelector("#gassi-stapel");
    let mehrOffen = false;
    const stapelHTML = () => {
      const r = gassiRoute(wahlKey);
      const auswahl = zeitAuswahl();
      const liste = auswahl.liste;
      // Filter ohne Treffer: keine Karte, kein Zähler, kein Losgehen, nur der Satz und der Weg zurück.
      if ((gassiBudgetMin || gassiMerkmal) && !liste.length) return `<div class="card" data-filter-leer style="padding:14px">
        <p class="disp" data-filter-leer-satz style="font-size:1.0625rem;margin:0">${esc(FILTER_LEER_SATZ)}</p>
        <button type="button" class="btn btn-ghost" data-filter-zuruecksetzen style="width:100%;margin-top:10px;min-height:44px">Filter zurücksetzen</button>
      </div>`;
      const nr = liste.findIndex((x) => x.key === r.key);
      const istTages = r.key === tages.route.key && rundenDerStadt.length > 1;
      const gemerkt = istGemerkt(r.key);
      const mitNav = rundenDerStadt.length > 1;
      const zaehler = !mitNav ? "Die einzige geprüfte Runde hier"
        : nr < 0 ? `${liste.length} ${liste.length === 1 ? "Runde" : "Runden"} zur Auswahl`
        : `Runde ${nr + 1} von ${liste.length}`;
      const zurueckAus = nr <= 0, weiterAus = !liste.length || (nr >= 0 && nr >= liste.length - 1);
      const kopf = `<div class="stapel-kopf">
        ${mitNav ? `<button type="button" class="stapel-pfeil" data-stapel="zurueck" aria-label="Vorherige Runde" ${zurueckAus ? "disabled" : ""}>‹</button>` : ""}
        <span class="klein stapel-zaehler" aria-live="polite">${esc(zaehler)}</span>
        ${mitNav ? `<button type="button" class="stapel-pfeil" data-stapel="weiter" aria-label="Nächste Runde" ${weiterAus ? "disabled" : ""}>›</button>` : ""}
      </div>` +
      // Ein Satz über dem Stapel, nicht an jeder Karte: warum längere Runden dabei sind. Kein Teilstück, keine
      // geschätzte Kurzfassung mehr (die stand bis 21.11.2026 hier): jede Karte zeigt die Dauer aus den Daten.
      (auswahl.satz ? `<p class="klein" data-zeit-satz style="margin:0 0 8px">${esc(auswahl.satz)}</p>` : "");
      const losText = "Jetzt losgehen";
      return kopf + `
      <div class="stapel-karte" data-stapel-karte data-runde-name="${esc(r.name)}" tabindex="-1" role="group" aria-label="${esc(rundeSprechText(r))}">
        ${/* Der Inhalt der Karte steht in rundeKarteInnen, damit die Lieblingsrouten im Profil dieselbe Ansicht öffnen (Vorgang 2026-12-13-1346). */ ""}
        ${rundeKarteInnen(r, { istTages, gemerkt, tages, mehrOffen, aktionen: true })}
      </div>
      ${gassiPlanZeit
        ? `<button class="btn btn-sun" style="width:100%;margin-top:11px" id="gassi-vormerken">Für ${esc(L(GASSI_ZEITEN, gassiPlanZeit))} vormerken</button>
           <p class="klein" style="margin:6px 0 0;text-align:center">Du planst für ${esc(L(GASSI_ZEITEN, gassiPlanZeit))}. Losgehen kannst du natürlich trotzdem jederzeit.</p>
           <button class="btn btn-ghost" style="width:100%;margin-top:7px" id="gassi-los">${losText}</button>`
        : `<button class="btn btn-sun" style="width:100%;margin-top:11px" id="gassi-los">${losText}</button>`}`;
    };
    // Das SVG wird ersetzt wie im Ticker; alles, was daran hing, muss neu verdrahtet werden.
    const svgErsetzen = () => {
      const alt = document.getElementById("gassi-svg");
      if (!alt) return;
      const neu = gassiSVG(wahlKey, null, HUNDE.length ? gassiBeispiele() : []);
      if (!neu) return;
      const box = document.createElement("div"); box.innerHTML = neu;
      const frisch = box.firstElementChild;
      // Die Karte ändert mit der Wahl ihr Seitenverhältnis. Den Ausgleich der Höhe macht waehle() für alles
      // oberhalb des Stapels zusammen (Karte und Vorschlags-Satz), nicht diese Funktion allein.
      alt.replaceWith(frisch);
      karteBedienbar(frisch);
      gassiLabelsKlemmen(frisch);
      karteKnoepfeVerdrahten(frisch);
      karteTreffTaps(frisch);
      frisch.querySelectorAll("[data-route-tap]").forEach((p) => p.onclick = (ev) => {
        if (frisch.dataset.gezogen === "1") return;
        ev.stopPropagation();
        karteAnsichtVergessen();
        S.gassi = { route: p.dataset.routeTap, seit: null }; sichern(); zeigeCommunity();
      });
    };
    const listeMarkieren = () => {
      steuer.querySelectorAll("[data-route]").forEach((b) => {
        const an = b.dataset.route === wahlKey;
        b.classList.toggle("chip-on", an); b.setAttribute("aria-pressed", String(an));
      });
    };
    const waehle = (key, fokusAuf) => {
      const festgelegt = !!(S.gassi && S.gassi.route && gassiRoute(S.gassi.route));
      if (key === wahlKey && festgelegt) return;
      // Der Stapel soll beim Blättern nicht unter dem Finger wegrutschen. Gemessen wird VOR jeder Änderung oberhalb:
      // Beim ersten Blättern ohne eigene Wahl verschwindet auch der Satz „Die gestrichelte Linie ist nur ein Vorschlag …“
      // über dem Stapel. Vorher maß nur svgErsetzen(), und zwar erst nach dem Ausblenden; war die Empfehlung des Tages die
      // erste Runde der Liste, sprang die Seite um die Höhe des Satzes (Tester 26.11.2026, 02:03, Prüfung „Runden-Stapel“).
      const vor = stapelEl.getBoundingClientRect().top;
      karteAnsichtVergessen();
      wahlKey = key;
      S.gassi = { route: key, seit: null }; sichern();
      const vs = document.getElementById("gassi-vorschlag"); if (vs) vs.hidden = true;
      stapelZeichnen(fokusAuf);
      svgErsetzen();
      listeMarkieren();
      const nach = stapelEl.getBoundingClientRect().top;
      if (Math.abs(nach - vor) > 1) window.scrollBy(0, nach - vor);
    };
    const blaettern = (richtung) => {
      const liste = stapelListe();
      if (!liste.length) return;
      const nr = liste.findIndex((x) => x.key === wahlKey);
      const ziel = nr < 0 ? (richtung > 0 ? 0 : -1) : nr + richtung;
      if (ziel < 0 || ziel >= liste.length) return;
      waehle(liste[ziel].key, richtung > 0 ? "weiter" : "zurueck");
    };
    function stapelZeichnen(fokusAuf) {
      stapelEl.innerHTML = stapelHTML();
      const zurueck = stapelEl.querySelector("[data-filter-zuruecksetzen]");
      if (zurueck) {
        // Zurück auf den Ausgangszustand beim Öffnen: Zeit „egal“. Stadt, Profil und Vormerkung bleiben, wie sie sind.
        zurueck.onclick = () => {
          zeitBudgetSetzen(null); merkmalSetzen(null); sichern(); zeigeCommunity();
          const egal = document.querySelector('[data-budget=""]');
          if (egal) egal.focus({ preventScroll: true });
        };
        return;
      }
      ortSlotsEinsetzen(stapelEl);
      rundenSlotsEinsetzen(stapelEl);
      stapelEl.querySelectorAll("[data-stapel]").forEach((b) => b.onclick = () => blaettern(b.dataset.stapel === "weiter" ? 1 : -1));
      const karte = stapelEl.querySelector("[data-stapel-karte]");
      // Wisch: deutlich mehr seitwärts als senkrecht. touch-action:pan-y (CSS) lässt das Scrollen nach
      // oben und unten dem Browser; die Seite scrollt dadurch nie seitwärts.
      // Das Ende lauscht am Dokument, nicht an der Karte: ein Zug, der über den Kartenrand hinausläuft,
      // soll trotzdem zählen. Pointer-Capture bliebe auf der Karte hängen und finge die Klicks auf
      // „Mehr zur Runde" ab.
      karte.addEventListener("pointerdown", (e) => {
        if (e.button > 0) return;
        const x0 = e.clientX, y0 = e.clientY;
        const ab = () => { document.removeEventListener("pointerup", ende); document.removeEventListener("pointercancel", ab); };
        const ende = (ev) => {
          ab();
          const dx = ev.clientX - x0, dy = ev.clientY - y0;
          if (Math.abs(dx) >= STAPEL_WISCH_PX && Math.abs(dx) > Math.abs(dy) * 1.5) blaettern(dx < 0 ? 1 : -1);
        };
        document.addEventListener("pointerup", ende);
        document.addEventListener("pointercancel", ab);
      });
      // Ohne Angaben gibt es keinen Aufklapper „Mehr zur Runde“ (Fertig-Bild 14.11.2026).
      const mehr = karte.querySelector("[data-mehr]");
      if (mehr) mehr.addEventListener("toggle", () => { mehrOffen = mehr.open; });
      // Die gedrückte Taste gibt es nach dem Zeichnen neu; der Fokus geht mit.
      if (fokusAuf) {
        const taste = stapelEl.querySelector(`[data-stapel="${fokusAuf}"]`);
        const ziel = taste && !taste.disabled ? taste : karte;
        ziel.focus({ preventScroll: true });
      }
      // Runde merken oder lösen (Vorgang 2026-12-12-1905): die Runde bleibt gewählt, die Seite baut sich neu auf, damit Stapel und
      // Liste die neue Reihenfolge zeigen; der Fokus geht auf denselben Knopf, die Ansage sagt, was geschehen ist.
      const merkKnopf = stapelEl.querySelector("[data-runde-merken]");
      if (merkKnopf) merkKnopf.onclick = () => {
        const key = merkKnopf.dataset.rundeMerken;
        const jetztGemerkt = rundeMerkenUmschalten(key);
        if (!(S.gassi && S.gassi.seit)) S.gassi = { route: key, seit: null };
        sichern(); zeigeCommunity();
        fokusNach("[data-runde-merken]", jetztGemerkt ? "Runde gemerkt. Sie steht jetzt oben in der Liste." : "Merkung gelöst.");
      };
      // Runde weitergeben: ein zweiter Tipp, solange das Blatt offen ist, zählt nicht. Abbrechen bleibt still.
      const teilKnopf = stapelEl.querySelector("[data-runde-weiter]");
      if (teilKnopf) teilKnopf.onclick = async () => {
        if (teilKnopf.dataset.laeuft) return;
        teilKnopf.dataset.laeuft = "1";
        try {
          const r = gassiRoute(teilKnopf.dataset.rundeWeiter);
          const erg = await rundeWeitergeben(rundeWeitergebenText(r, EN, stadtName(), S.stadt));
          if (erg === "kopiert") statusBand(RUNDE_TEILEN_KOPIERT);
          else if (erg === "fehler") statusBand(RUNDE_TEILEN_FEHLER);
        } finally { delete teilKnopf.dataset.laeuft; }
      };
      const vormerkenKnopf = stapelEl.querySelector("#gassi-vormerken");
      if (vormerkenKnopf) vormerkenKnopf.onclick = () => {
        // Der Plan überlebt die Nacht: „Vorschlag für Früh" war vorher nur eine
        // Variable im Speicher der Seite - am Morgen war alles weg, und der einzige
        // Knopf darunter startete die Runde SOFORT (Rückkehr-Fund HOCH).
        S.gassiPlan = { route: wahlKey, zeit: gassiPlanZeit, seit: Date.now() };
        sichern();
        gassiPlanZeit = null; gassiSpaeterOffen = false;
        zeigeCommunity();
        statusBand("Vorgemerkt. Die Runde wartet hier, bis ihr loszieht.");
        // Der Knopf loescht sich mit dem Neuaufbau selbst; ohne Uebergabe faellt der
        // Fokus auf BODY und der Weg zurueck ist 25 Tab-Stopps lang.
        fokusNach("#gassi-los", "Vorgemerkt.");
      };
      stapelEl.querySelector("#gassi-los").onclick = () => gassiStartHinweis(() => {
        S.gassi = { route: wahlKey, seit: new Date().toISOString() };
        sichern(); zeigeCommunity();
        // Die Karte mit Start-Marker und Ortshinweis ins Bild holen: nach dem
        // Neuaufbau stand sie ÜBER dem Bildrand - genau der Moment, in dem man
        // wissen will, wo es losgeht (Rückkehr-Fund Kevin).
        // Danach ist „Runde beenden" der Knopf, der jetzt zaehlt. Die Karte springt
        // ZUERST und ohne Animation ins Bild, erst im naechsten Bildrahmen holt
        // fokusNach den Knopf hervor (30.11.2026): Das weiche Scrollen lief unter Last
        // noch, nachdem fokusNach schon nachgesehen hatte, und schob den Fokus hinter
        // die Leiste; den ResizeObserver dort weckt ein Bildlauf nicht.
        requestAnimationFrame(() => {
          const svgNeu = document.querySelector("#gassi-svg");
          if (svgNeu) svgNeu.scrollIntoView({ block: "start", behavior: "auto" });
          fokusNach("#gassi-ende", "Runde gestartet.");
        });
      });
    }
    stapelZeichnen();
    gemerktAnderswoEinsetzen(steuer.querySelector("[data-gemerkt-anderswo-platz]"));

    // Der Zeit-Umschalter: die Empfehlung rechnet neu. Steht die gewählte Runde nicht in der neuen Auswahl,
    // fällt die Wahl weg, sonst bliebe der Filter eine Markierung ohne Wirkung.
    steuer.querySelectorAll("[data-budget]").forEach((b) => b.onclick = () => {
      zeitBudgetSetzen(b.dataset.budget ? Number(b.dataset.budget) : null);
      const gewaehlt = S.gassi && S.gassi.route && !S.gassi.seit ? gassiRoute(S.gassi.route) : null;
      if (gewaehlt && gassiBudgetMin && !gassiZeitAuswahl(gassiNachMerkmal(gassiRouten(), gassiMerkmal), gassiBudgetMin).liste.some((r) => r.key === gewaehlt.key)) {
        S.gassi = { route: null, seit: null };
      }
      sichern();
      zeigeCommunity();
      const neu = document.querySelector(`[data-budget="${b.dataset.budget}"]`);
      if (neu) neu.focus({ preventScroll: true });
    });
    // Der Merkmal-Umschalter (Vorgang 2026-12-13-1520): ein Tipp wählt, ein Tipp auf das gewählte löst. Steht die gewählte Runde
    // nicht in der neuen Auswahl, fällt die Wahl weg; der Stapel zeigt dann die erste Runde mit dem Merkmal.
    steuer.querySelectorAll("[data-merkmal]").forEach((b) => b.onclick = () => {
      merkmalSetzen(gassiMerkmal === b.dataset.merkmal ? null : b.dataset.merkmal);
      const gewaehlt = S.gassi && S.gassi.route && !S.gassi.seit ? gassiRoute(S.gassi.route) : null;
      if (gewaehlt && gassiMerkmal && !zeitAuswahl().liste.some((r) => r.key === gewaehlt.key)) {
        S.gassi = { route: null, seit: null };
      }
      sichern();
      zeigeCommunity();
      const neu = document.querySelector(`[data-merkmal="${b.dataset.merkmal}"]`);
      if (neu) neu.focus({ preventScroll: true });
    });
    steuer.querySelectorAll("[data-zeit]").forEach((b) => b.onclick = () => {
      gassiPlanZeit = b.dataset.zeit || null;
      gassiSpaeterOffen = !!gassiPlanZeit;
      zeigeCommunity();
      const neu = document.querySelector(`[data-zeit="${b.dataset.zeit}"]`);
      if (neu) neu.focus({ preventScroll: true });
    });
    const spaeterKnopf = steuer.querySelector("[data-spaeter]");
    if (spaeterKnopf) spaeterKnopf.onclick = () => {
      // Zuklappen heißt zurück zu „Jetzt": ein geplanter Zeitraum ohne sichtbare Auswahl wäre verwirrend.
      if (spaeterOffen) { gassiSpaeterOffen = false; gassiPlanZeit = null; } else gassiSpaeterOffen = true;
      zeigeCommunity();
      const neu = document.querySelector("[data-spaeter]");
      if (neu) neu.focus({ preventScroll: true });
    };
    // Eine der nächsten Runden antippen wählt sie im Stapel, wie Blättern (kein Neuaufbau).
    steuer.querySelectorAll("[data-nachbar-runde]").forEach((b) => b.onclick = () => waehle(b.dataset.nachbarRunde));
    steuer.querySelectorAll("[data-route]").forEach((b) => b.onclick = () => {
      // Nochmal auf die GEWÄHLTE Runde tippen hebt die Wahl auf und bringt die
      // Übersicht zurück. Vorher war der Zoom eine Einbahnstraße: S.gassi.route
      // wurde nie zurückgesetzt, und nach dem Zoom stand auf der Karte nur noch
      // „Start" - kein einziger Ortsname, keine Möglichkeit zurück. Ausgerechnet
      // für den Menschen, für den die Ortsnamen da sind: den Neuzugezogenen
      // (Zielnutzer-Fund Mira, 30.08.). Läuft gerade eine Runde, bleibt sie stehen.
      const schonGewaehlt = S.gassi && S.gassi.route === b.dataset.route && !S.gassi.seit;
      S.gassi = schonGewaehlt ? { route: null, seit: null } : { route: b.dataset.route, seit: null };
      sichern(); zeigeCommunity();
      // Fokus auf die Karte der Wahl: zeigeCommunity() baut alles neu (die Liste ist danach
      // zugeklappt), und ohne das steht die Tastatur-/VoiceOver-Navigation wieder ganz oben.
      const neu = document.querySelector("[data-stapel-karte]");
      if (neu) neu.focus({ preventScroll: true });
    });
    const planWeg = steuer.querySelector("#gassi-plan-weg");
    if (planWeg) planWeg.onclick = () => {
      S.gassiPlan = null; sichern(); zeigeCommunity();
      fokusNach("#gassi-los", "Vormerkung verworfen.");
    };
  }
  // Uhr-Ticker (60s): bewegt nur die Punkte und die Minutenzahl - kein Daten-Pull,
  // kein Neuaufbau (der würde die Scroll-Position fressen). Stirbt mit dem Tab.
  if (gassiTicker) { clearInterval(gassiTicker); gassiTicker = null; }
  if (svg) gassiTicker = setInterval(() => {
    const alt = document.getElementById("gassi-svg");
    if (!alt) { clearInterval(gassiTicker); gassiTicker = null; return; }
    // NICHT mitten in einer Geste austauschen. Der Austausch riss sie ab: der Finger
    // lag noch auf dem Glas, die Karte stand still und reagierte bis zum Loslassen
    // nicht mehr - ohne dass irgendetwas erkennbar passiert waere (Zerstoerer-Fund
    // 05.09.). Der Ticker bewegt nur Punkte und Minutenzahl; er darf warten.
    if (alt.dataset.geste === "1") return;
    const akt = gassiAktiv();
    if (!akt && eigene) { zeigeCommunity(); return; } // 2h-Verfall sichtbar machen
    const neu = gassiSVG(wahlKey, akt, HUNDE.length ? gassiBeispiele() : []);
    if (neu) {
      const box = document.createElement("div"); box.innerHTML = neu;
      const frisch = box.firstElementChild;
      // Fokus mitnehmen. Ein ersetzter Knoten nimmt den Fokus mit ins Grab; er fiel
      // auf BODY zurueck, und wer mit der Tastatur arbeitet, war alle 60 s aus der
      // Karte geworfen und musste sich vom Seitenanfang neu durchtabben.
      const hatteFokus = typeof document !== "undefined" && document.activeElement
        && (document.activeElement === alt || alt.contains(document.activeElement));
      // Stand der Fokus auf einer Spieltreff-Marke, gehoert er DORTHIN zurueck und
      // nicht auf die Kartenwurzel: sonst verliert man alle 60 s stumm die Stelle,
      // an der man war (Zerstoerer-Fund 06.09.).
      const alteMarke = hatteFokus && document.activeElement.closest
        ? (document.activeElement.closest("[data-treff-tap]") || {}).dataset : null;
      const marke = alteMarke ? alteMarke.treffTap : null;
      alt.replaceWith(frisch);
      // Das SVG wurde ERSETZT - alles, was daran hing, hängt am alten Knoten und
      // wäre ohne diese Zeilen nach 60 s tot (klassische Re-Render-Falle). Genau
      // das ist der BEDIENUNG passiert, eine Zeile unter dem Kommentar, der davor
      // warnt: Nach einer Minute ließ sich die Karte nicht mehr ziehen oder zoomen.
      karteBedienbar(frisch);
      // ERST NACH karteBedienbar klemmen. karteBedienbar ruft setzen(), und
      // karteLabelsSichten merkt sich dort die Ursprungslage jedes Namens. Lief das
      // Klemmen davor, war der GEKLEMMTE Wert die gemerkte Ursprungslage - aus der
      // Notloesung „an den Rand ziehen" wurde dauerhaft der „echte Ort", und der
      // Name wanderte mit jedem Tick weiter (Bogenhausen 1043 m nach EINEM Tick,
      // Zerstoerer-Fund 06.09.).
      gassiLabelsKlemmen(frisch);
      karteKnoepfeVerdrahten(frisch);
      karteTreffTaps(frisch);
      // ERST JETZT den Fokus zurueckgeben: vor karteBedienbar() hat der frische
      // Knoten noch kein tabindex und kann ihn gar nicht annehmen - der Fokus fiel
      // dann trotzdem auf BODY (selbst gefunden, als der neue Waechter rot blieb).
      if (hatteFokus) {
        const zurueckAuf = marke != null ? frisch.querySelector(`[data-treff-tap="${marke}"]`) : null;
        const ziel = zurueckAuf || frisch;
        if (ziel && ziel.focus) ziel.focus({ preventScroll: true });
      }
      // Unterwegs folgt die Karte der Runde: Der Ausschnitt wandert auf den
      // aktuellen Punkt, der Zoom bleibt. Vorher stand sie still, während der
      // Punkt an den Rand lief - bei einer 4-km-Strecke ist er dann nicht mehr
      // im Bild. Wer die Karte selbst bewegt hat, wird nicht zurückgezogen.
      if (akt && frisch.__karte) {
        const [px, py] = gassiPunkt(akt.route, akt.minuten, true);
        frisch.__karte.folgen(px, py);
      }
      if (!akt) frisch.querySelectorAll("[data-route-tap]").forEach((p) => p.onclick = (ev) => {
        if (frisch.dataset.gezogen === "1") return;
        ev.stopPropagation();
        karteAnsichtVergessen();
        S.gassi = { route: p.dataset.routeTap, seit: null }; sichern(); zeigeCommunity();
      });
    }
    const stand = document.getElementById("gassi-stand"), balken = document.getElementById("gassi-balken");
    if (akt && stand) stand.innerHTML = gassiStandText(akt);
    if (akt && balken) balken.style.width = Math.round((akt.weg !== undefined ? akt.weg : akt.anteil) * 100) + "%";
    // Die Namensliste hängt außerhalb von SVG und Steuerblock - ohne diese Zeile
    // blieb sie nach der 22-Uhr-Grenze stehen, während die Punkte verschwanden.
    const liste = document.getElementById("gassi-liste");
    if (liste) { const b = HUNDE.length ? gassiBeispiele() : []; liste.innerHTML = gassiListeText(akt, b); }
  }, 60000);
  return s;
}

// ---------- Matches (Felix 16.08.: "das matches feld in der leiste unten muss wieder rein") ----------
// Felix, 16.10.2026: Bei den Matches steht, wie viele euch schon gewufft haben, als kleine Kachel mit Zahl.
// Wer es ist, zeigt sie bewusst nicht: das zeigt sich erst beim Wischen. In der Beispiel-Runde wuffen alle
// Beispiele ab 55 % Passung zurück, also sind das genau die noch nicht gesehenen Karten ab 55 %.
function wuffZaehlerKachel() {
  if (WUFF_KACHEL_RUHIG) return wuffKachelRuhig();
  const n = offeneKarten().filter((k) => k.score >= 55).length;
  return `<div class="wuff-kachel" role="status"><span class="wuff-zahl">${n}</span>
    <span class="wuff-text"><b>${n === 1 ? "Ein Profil hat" : "Profile haben"} euch schon gewufft</b><br>
    <span class="klein">Wer, zeigt sich beim Wischen. Beispiel-Runde.</span></span></div>`;
}
function zeigeMatches() {
  const nb = nachbarnAusKonto(); if (nb) return nb.matches();
  const m = $("main");
  $("#kopfrechts").textContent = "";
  let ids = matchIdsSortiert();
  // Verwaiste IDs selbstheilen - gleiche Härtung wie im Chats-Tab.
  const verwaist = ids.filter((id) => !HUNDE.some((h) => h.id === id));
  if (verwaist.length) { verwaist.forEach((id) => delete S.matches[id]); sichern(); ids = matchIdsSortiert(); }
  if (!ids.length) {
    const anderswo = anderswoGespeichert();
    m.innerHTML = (WUFF_KACHEL_SICHTBAR ? wuffZaehlerKachel() : "") + `<div class="card deck-leer"><p class="gross">Noch kein Doppel-Wuff.</p>
      <p>Wisch unter <b>Entdecken</b>: wenn es beidseitig funkt, landet euer Match hier.</p>
      ${anderswo.length ? `<p class="klein" style="margin-top:10px">In ${esc(aufzaehlung(anderswo.map((x) => x.stadt), "und"))} ${anderswo.reduce((a, b) => a + b.n, 0) === 1 ? "liegt ein Match" : "liegen " + anderswo.reduce((a, b) => a + b.n, 0) + " Matches"}. Sie sind wieder da, wenn du die Stadt zurückwechselst.</p>` : ""}</div>`;
    const knopf = el(`<button class="btn btn-sun" style="width:100%;margin-top:12px">Zum Entdecken</button>`);
    m.querySelector(".deck-leer").appendChild(knopf); // nicht firstElementChild: das ist seit 16.10.2026 die Zähler-Kachel
    knopf.onclick = () => wechsle("entdecken");
    return;
  }
  m.innerHTML = (WUFF_KACHEL_SICHTBAR ? wuffZaehlerKachel() : "") + `<p class="caps" style="margin-bottom:8px">Doppel-Wuff · ${ids.length}</p>`;
  ids.forEach((id) => {
    const k = HUNDE.find((h) => h.id === id); if (!k) return;
    const mt = S.matches[id];
    // Passung live rechnen (deterministisch) - so bleibt die Karte auch nach einer
    // Profil-Änderung ehrlich, statt einen eingefrorenen Alt-Wert zu zeigen.
    const pa = passung(k);
    const c = el(`<section class="card" style="padding:14px;margin-bottom:12px">
      <div style="display:flex;align-items:center;gap:11px">
        ${k.foto ? `<img src="${k.foto}" alt="" style="width:54px;height:54px;border-radius:16px;object-fit:cover">` : ""}
        <div style="min-width:0">
          <p class="disp" style="margin:0;font-size:1.0625rem">${esc(paarName(k))}</p>
          <p class="klein" style="margin:1px 0 0">${esc(k.viertel)}${esc(fmtKm(distanzKm(S.profil.viertel, k.viertel)))} · <b style="color:var(--ink)">${pa.score} % Passung</b></p>
          <span class="beispiel">Beispiel</span>
        </div>
      </div>
      ${(() => {
        // Erst filtern, DANN auf Länge prüfen: sonst stand „Warum ihr passt:" mit
        // gar nichts dahinter, wenn nur ein Hinweis übrig war (Flotten-Fund).
        const echt = pa.gruende.filter((g) => !g.startsWith("Hinweis")).slice(0, 2);
        return echt.length ? `<div class="grund" style="margin-top:10px"><b>Warum ihr passt:</b> ${echt.map(esc).join(" · ")}</div>` : "";
      })()}
      ${pa.gruende.filter((g) => g.startsWith("Hinweis")).map((h) => `<p class="klein" style="margin:7px 0 0;color:var(--alert)">${esc(h)}</p>`).join("")}
      <p class="klein" style="margin:9px 0 0">${mt.treff
        ? `Spieltreff geplant: ${esc(mt.treff)}`
        : mt.nachrichten.length ? `${mt.nachrichten.length} ${mt.nachrichten.length === 1 ? "Nachricht" : "Nachrichten"}. Plant doch einen Spieltreff.` : "Noch keine Nachricht. Brich das Eis."}</p>
      <button class="btn btn-sun" style="width:100%;margin-top:10px" data-schreiben="${id}">${mt.nachrichten.length ? "Weiterschreiben" : "Schreiben"}</button>
    </section>`);
    m.appendChild(c);
    // Direkt IM gewählten Gespräch landen, nicht in der Liste (seit 17.10.2026 die Einzelansicht).
    c.querySelector("[data-schreiben]").onclick = () => wechsle("chats", id);
  });
}

// Match-Badge an der Tab-Leiste - zentral über sichern() aktuell gehalten,
// damit kein Pfad (Wischen, Reset, Selbstheilung) das Nachziehen vergessen kann.
function badgeMatches() {
  const b = document.getElementById("badge-matches");
  // Ohne Matches-Reiter (zwei Reiter, SCHLANK oder REITER_LEER aus) gibt es kein Badge; der Profil-Reiter bekommt seinen Namen trotzdem.
  if (!b) { profilReiter(); return; }
  // Ohne Gegenüber gibt es keine Matches. Ein alter Stand aus der Zeit mit Beispiel-Profilen zeigte trotzdem
  // eine „1“ an Matches, bis man den Reiter öffnete (Simulator-Fund 19.10.2026).
  // Gezählt wird nur Neues seit dem letzten Öffnen des Reiters (Humane Technik, Fund 1.3), nie der Bestand.
  // Wer den Reiter gerade offen hat, sieht es ohnehin: dann gilt alles als gesehen.
  if (S.tab === "matches") S.matchesGesehen = Date.now();
  const seit = S.matchesGesehen;
  const nb = nachbarnAusKonto();
  const n = nb ? nb.zahlen(seit).matches : GEGENUEBER && S.matches && typeof S.matches === "object"
    ? Object.values(S.matches).filter((mt) => mt && Number.isFinite(mt.seit) && mt.seit > seit).length : 0;
  b.textContent = n > 9 ? "9+" : n > 0 ? String(n) : "";
  b.style.display = n > 0 ? "" : "none";
  // Das Badge steckt im aria-hidden-Emblem - der Zähler muss trotzdem hörbar sein.
  const knopf = document.querySelector('nav.leiste .n[data-tab="matches"]');
  if (knopf) knopf.setAttribute("aria-label", n > 0 ? `Matches, ${n} ${n === 1 ? "Match" : "Matches"}` : "Matches");
  badgeChats();
  profilReiter();
}
// Der Reiter „Profil“ trägt den Namen des Hundes, ab PROFIL_REITER_MAX Zeichen gekürzt mit „…“.
// Gekürzt wird nach Zeichen, nicht nach Codeeinheiten, damit kein Emoji oder Umlaut zerrissen wird.
// Der Screenreader-Name bleibt „Profil“: so heißt der Reiter in jeder Ansicht, der Hundename ist nur Anzeige.
// Der Name bleibt auf dem Gerät; es ist derselbe Wert wie auf der Profilkarte.
const PROFIL_REITER_MAX = 9;
function profilReiterText(hund) {
  const name = typeof hund === "string" ? hund.replace(/\s+/g, " ").trim() : "";
  if (!name) return "Profil";
  const z = typeof Intl !== "undefined" && Intl.Segmenter
    ? Array.from(new Intl.Segmenter("de", { granularity: "grapheme" }).segment(name), (s) => s.segment)
    : Array.from(name);
  return z.length > PROFIL_REITER_MAX ? z.slice(0, PROFIL_REITER_MAX - 1).join("").trimEnd() + "…" : name;
}
function profilReiter() {
  const knopf = document.querySelector('nav.leiste .n[data-tab="profil"]');
  const t = knopf && knopf.querySelector(".nname");
  if (!t) return;
  const text = profilReiterText(S.profil && S.profil.hund);
  if (t.textContent !== text) t.textContent = text;
  knopf.setAttribute("aria-label", "Profil");
  // Das Emblem zeigt das Hundefoto (nur hundFoto, nie das Foto des Menschen), ohne Foto eine Pfote.
  // Ohne Profil bleibt die Figur des Menschen. Das Foto bleibt auf dem Gerät, es ist dasselbe wie auf der Profilkarte.
  const emb = knopf.querySelector(".emblem");
  if (!emb) return;
  const foto = S.profil && S.profil.hund && typeof S.profil.hundFoto === "string" && /^(data:image\/|assets\/|blob:)/.test(S.profil.hundFoto) ? S.profil.hundFoto : "";
  const art = !(S.profil && S.profil.hund) ? "figur" : foto ? "foto" : "pfote";
  const marke = art + "|" + foto;
  if (emb.dataset.reiter === marke) return;
  emb.dataset.reiter = marke;
  if (art === "figur") return;
  emb.innerHTML = art === "foto" ? `<img class="reiterfoto" alt="" src="${esc(foto)}">`
    : `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="5.4" cy="10.6" rx="1.9" ry="2.4"/><ellipse cx="9.8" cy="7.4" rx="2" ry="2.5"/><ellipse cx="14.6" cy="7.4" rx="2" ry="2.5"/><ellipse cx="18.9" cy="10.6" rx="1.9" ry="2.4"/><path d="M12.2 11.6c-2.9 0-5.5 2.3-5.5 5 0 1.9 1.5 3.2 3.3 3.2 1 0 1.5-.4 2.2-.4s1.2.4 2.2.4c1.8 0 3.3-1.3 3.3-3.2 0-2.7-2.6-5-5.5-5z"/></svg>`;
}
// Chats-Badge: zählt Chats mit Ungelesenem, nicht Nachrichten. Ohne Ungelesenes steht kein Badge da.
function badgeChats() {
  const b = document.getElementById("badge-chats");
  if (!b) return;
  // Gezählt wird nur, wenn Chats überhaupt leben (mit Gegenüber oder Dogwalker); in 1.0 ist beides aus.
  const nb = nachbarnAusKonto();
  const n = nb ? nb.zahlen().ungelesen : ((GEGENUEBER || DOGWALKER) && S.matches && typeof S.matches === "object"
    ? Object.values(S.matches).filter((mt) => ungelesenZahl(mt) > 0).length : 0)
    + (DOGWALKER ? dwUngelesen() : 0);
  b.textContent = n > 9 ? "9+" : n > 0 ? String(n) : "";
  b.style.display = n > 0 ? "" : "none";
  const knopf = document.querySelector('nav.leiste .n[data-tab="chats"]');
  if (knopf) knopf.setAttribute("aria-label", n > 0 ? `Chats, ${n} ${n === 1 ? "Chat" : "Chats"} mit Ungelesenem` : "Chats");
}

// ---------- Community ----------
// Die 36-Stunden-Frist der Vormerkung wurde bisher NUR beim Start geprüft. Bei
// offener App stand „Vorgemerkt: …" darüber hinaus stehen (Zielnutzer-Fund 25.08.).
function gassiPlanRaeumen() {
  if (!S.gassiPlan) return false;
  if (Date.now() - (S.gassiPlan.seit || 0) <= 36 * 3600 * 1000) return false;
  S.gassiPlan = null; sichern(); return true;
}

let gemeinschaftTicker = null;
// Ob der vorgemerkte Plan in dieser Sitzung schon in die Rundenwahl übernommen
// wurde. Ohne diesen Merker holt ihn jeder Neuaufbau zurück (siehe unten).
let planUebernommen = false;
// Ein Dialog muss den Fokus HALTEN und ihn beim Schliessen zurueckgeben. Vorher
// tat er beides nicht: mit der Tastatur tabbte man aus dem offenen Dialog heraus in
// die Seite dahinter, und nach dem Schliessen stand der Fokus auf BODY - man fing
// am Seitenanfang wieder an (Zielnutzer-Fund 06.09.). Betrifft alle fuenf Dialoge
// der App, deshalb ein gemeinsamer Helfer statt fuenf Einzelloesungen.
function dialogFokus(o) {
  if (!o || typeof document === "undefined") return;
  const vorher = document.activeElement;
  const erreichbar = () => [...o.querySelectorAll('button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])')]
    .filter((e) => !e.disabled && !e.hidden && e.getClientRects().length);
  const erste = erreichbar()[0];
  if (erste && erste.focus) erste.focus({ preventScroll: true });
  o.addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return;
    const f = erreichbar();
    if (f.length < 2) { if (f.length === 1) { e.preventDefault(); f[0].focus(); } return; }
    const a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  });
  if (typeof MutationObserver !== "function") return;
  // Der Dialog wird an verschiedenen Stellen entfernt (eigener Knopf, Tabwechsel,
  // Escape) - statt jede davon anzufassen, wird sein Verschwinden beobachtet.
  // Die KENNUNG merken, nicht nur den Knoten: viele Dialoge bauen die Seite dahinter
  // neu auf, der alte Knoten ist dann weg - und der Fokus fiel auf BODY, obwohl es
  // denselben Knopf laengst wieder gibt (selbst gemessen, 06.09.).
  const wahl = vorher && vorher.id ? `#${vorher.id}` : null;
  const wache = new MutationObserver(() => {
    if (document.body.contains(o)) return;
    wache.disconnect();
    // BODY ist kein Rueckgabeziel. Oeffnet ein Dialog, waehrend niemand den Fokus
    // haelt (nach einem Neuaufbau der Normalfall), war `vorher` BODY - und der
    // Fokus wurde brav dorthin „zurueckgegeben": ans Dokumentende, 25 Tab-Stopps
    // vom Inhalt entfernt (Zielnutzer-Fund 06.09.).
    const taugt = (e) => e && e !== document.body && e.focus && document.body.contains(e);
    const ziel = taugt(vorher) ? vorher : (wahl ? document.querySelector(wahl) : null);
    if (taugt(ziel)) { ziel.focus({ preventScroll: true }); return; }
    // Nichts Passendes mehr da: dann wenigstens an den Anfang des Inhalts, nicht
    // an den Anfang des Dokuments.
    const m = document.getElementById("main");
    if (m && m.focus) { m.setAttribute("tabindex", "-1"); m.focus({ preventScroll: true }); }
  });
  wache.observe(document.body, { childList: true, subtree: true });
}

// Kurz sagen, was passiert ist - nur fuer den Screenreader. Vorher wurde nichts
// angesagt: die Antwort des Gegenuebers erschien im Chat, ohne dass ein Blinder
// davon erfuhr, und nach jedem Knopf, der die Seite neu zeichnet, war es still
// (Zielnutzer-Fund 06.09.). Erst leeren, dann setzen: gleicher Text zweimal
// hintereinander wird sonst nicht noch einmal vorgelesen.
let ansageWeg = 0;
function melde(text) {
  const a = document.getElementById("ansage");
  if (!a || !text) return;
  clearTimeout(ansageWeg);
  a.textContent = "";
  setTimeout(() => {
    a.textContent = text;
    // Eine DURCHSAGE, kein Aushang. Der Text blieb stehen und wurde danach auf
    // jeder Seite als vierter Knoten mitgelesen - „Runde gestartet" noch im Profil,
    // Minuten spaeter (Zerstoerer-Fund 06.09.). Nach acht Sekunden ist sie gesagt.
    ansageWeg = setTimeout(() => { if (a.textContent === text) a.textContent = ""; }, 8000);
  }, 50);
}

// Nach einem Neuaufbau den Fokus auf das Element setzen, das jetzt an der Reihe
// ist. Ein Knopf, der die Seite neu zeichnet, loescht sich selbst - der Fokus faellt
// dann auf BODY, und wer mit der Tastatur arbeitet, faengt am Seitenanfang wieder
// an. Der Rueckweg wird angesagt, damit ein Screenreader nicht raten muss, was
// passiert ist. Ein Bildlauf findet NICHT statt: die Seite soll unter dem Finger
// nicht springen.
function fokusNach(wahl, ansage) {
  requestAnimationFrame(() => {
    const el2 = document.querySelector(wahl);
    if (el2 && el2.focus) {
      el2.focus({ preventScroll: true });
      // Liegt das Ziel ausserhalb des Bildes, ist der Fokusring nirgends zu sehen -
      // wer mit einer Schaltersteuerung arbeitet, sieht dann gar nichts und haelt
      // die App fuer haengengeblieben (Zielnutzer-Fund 06.09.). Nur dann scrollen,
      // sonst springt die Seite unter dem Finger.
      // ZWEIMAL nachsehen. Der erste Blick kommt zu frueh: die Karte baut sich nach
      // dem Rendern noch fertig (SVG, Beschriftungen) und schiebt alles darunter
      // weg - der Fokus lag danach 53 px hinter der Tab-Leiste, obwohl gerade
      // hingescrollt worden war (selbst gemessen, 07.09.).
      // NUR SO WEIT WIE NOETIG. `scrollIntoView({block:"center"})` warf die Karte aus
      // dem Bild - und dass sie nach dem Losgehen sichtbar ist, ist eine eigene,
      // aeltere Zusage (Rueckkehr-Fund Kevin). Zwei berechtigte Regeln, die sich
      // widersprachen, sobald ich die zweite grob umsetzte: hier reicht der
      // kleinste Ruck, der den Fokus hinter der Leiste hervorholt.
      const holen = () => {
        const r = el2.getBoundingClientRect();
        const leiste = document.querySelector("nav.leiste");
        const unten = leiste ? leiste.getBoundingClientRect().top : window.innerHeight;
        if (r.bottom > unten) window.scrollBy(0, r.bottom - unten + 8);
        else if (r.top < 0) window.scrollBy(0, r.top - 8);
      };
      holen();
      setTimeout(holen, 300);
      // UND SOLANGE DIE SEITE NOCH WÄCHST. Unter Last baut sich die Karte erst nach
      // den 300 ms fertig; der Fokus lag dann 50 px hinter der Leiste (Prüflauf
      // 21.11.2026, „liegt bei 742..788“). Zwei Sekunden lang holt jede Größenänderung
      // der Seite den Fokus noch einmal hervor, solange er auf dem Ziel liegt.
      // SECHS statt zwei Sekunden (29.11.2026): Im Prüflauf des Baus 2026-11-29-1600 lag
      // der Fokus wieder bei 744..790, ohne Änderung an der Gassi-Fläche; unter Last
      // wuchs die Seite erst nach den zwei Sekunden. Geholt wird weiter nur, wenn der
      // Fokus ausserhalb des Bildes liegt, die Seite springt also nicht unter dem Finger.
      // NICHT MEHR NACH DER UHR (30.11.2026, Tester „der Fokus liegt ausserhalb des Bildes“): Jede feste Frist
      // (zwei, dann sechs Sekunden) war unter Last zu kurz, der Fokus lag dreimal knapp hinter der Leiste. Jetzt
      // wird nachgeholt, bis jemand selbst eingreift (Tippen, Wischen, Rad, Taste) oder der Fokus woanders liegt,
      // höchstens 20 Sekunden. Neben der Größenänderung sieht ein Takt alle 500 ms nach, weil sich der Knopf auch
      // ohne neue Seitenhöhe verschieben kann. Geholt wird weiter nur, wenn er ausserhalb des Bildes liegt.
      let fertig = false;
      const eingriffe = ["pointerdown", "touchstart", "wheel", "keydown"];
      const ro = typeof ResizeObserver === "function"
        ? new ResizeObserver(() => { if (!fertig && document.activeElement === el2) holen(); }) : null;
      const takt = setInterval(() => { if (document.activeElement !== el2) schluss(); else holen(); }, 500);
      function schluss() {
        if (fertig) return;
        fertig = true;
        if (ro) ro.disconnect();
        clearInterval(takt);
        for (const t of eingriffe) window.removeEventListener(t, schluss, true);
      }
      if (ro) ro.observe(document.body);
      for (const t of eingriffe) window.addEventListener(t, schluss, { capture: true, passive: true });
      setTimeout(schluss, 20000);
    }
    if (ansage) melde(ansage);
  });
}

function zeigeCommunity() {
  const m = $("main");
  $("#kopfrechts").textContent = "";
  const stunde = new Date().getHours();
  // Gleiches Nachtfenster wie die Gassi-Karte (Flotten-Fund: zwischen 22 und 23 Uhr
  // widersprachen sich Spontan-Pool "voll" und Karte "niemand unterwegs" auf EINEM Screen).
  const nacht = stunde >= 22 || stunde < 7;
  const aktiv = spontanAktiv();
  // ABRUNDEN, nicht aufrunden. Es geht um Sichtbarkeit für Fremde - die Angabe, bei
  // der man im Zweifel zu wenig verspricht, nicht zu viel. Math.ceil machte aus
  // 67 Sekunden „noch 2 Min" (Zielnutzer-Fund, 30.08.).
  const restMin = aktiv ? Math.max(1, Math.floor((Date.parse(S.spontanBis) - Date.now()) / 60000)) : 0;
  // Beispiel-Pool: deterministisch pro Stunde (rotiert), nachts leer - ehrlich.
  const stundenKey = `${heuteISO()}T${String(stunde).padStart(2, "0")}`;
  // Nur die Nähe: „Spontan jetzt" mit jemandem 8 km weiter ist kein spontanes
  // Treffen. Der Pool zeigte ungewischte Fremde STADTWEIT - und sagte nirgends,
  // was die eigene Sichtbarkeit bedeutet. Jetzt gilt: gleiche Ecke der Stadt,
  // höchstens 2,5 km, und der Text sagt, wer einen sieht.
  const SPONTAN_RADIUS_KM = 2.5;
  const inDerNaehe = (h) => { const km = distanzKm(S.profil.viertel, h.viertel); return km != null && km <= SPONTAN_RADIUS_KM; };
  const pool = nacht || !S.profil ? [] : HUNDE.filter((h) => !S.gesehen.includes(h.id) && !S.beendet.includes(h.id) && inDerNaehe(h) && hash32(`${h.id}|${stundenKey}`) % 100 < 30)
    .slice(0, 6).map((h) => ({ ...h, ...passung(h) }));

  m.innerHTML = "";
  // Version 1.0 ohne Gegenüber (GEGENUEBER = false): nur die Gassirunden, ohne Reiterleiste, ohne
  // Spontan, ohne Treffs. Der Ticker darunter hält nur noch Tageszeit und vorgemerkte Runde frisch.
  if (!GEGENUEBER) {
    if (gassiGibtEs() && (!window.KARTE || geladeneKarte !== S.stadt) && !karteKaputt)
      karteLaden().then(() => { if (S.tab === "community") zeigeCommunity(); });
    m.appendChild(gassiSektion());
    const parks10 = parksSektion(); if (parks10) m.appendChild(parks10);
    if (SCHLANK_OHNE_KONTO()) schlankUmhuellen(m);
    else if (REITER_LEER) reiterLeerUmhuellen(m);
    karteMessen();
    if (gemeinschaftTicker) { clearInterval(gemeinschaftTicker); gemeinschaftTicker = null; }
    const standVorher = { stunde, plan: !!S.gassiPlan, eigene: eigeneSignatur() };
    gemeinschaftTicker = setInterval(() => {
      if (S.tab !== "community") { clearInterval(gemeinschaftTicker); gemeinschaftTicker = null; return; }
      const planWeg = gassiPlanRaeumen();
      // Ein abgelaufener eigener Eintrag verschwindet von selbst; die Minutenangabe wird nur nachgezogen.
      const eigeneWeg = eigeneSignatur() !== standVorher.eigene;
      if (new Date().getHours() !== standVorher.stunde || planWeg || eigeneWeg) zeigeCommunity();
      else eigeneWannNachziehen();
    }, 10000);
    return;
  }
  // Drei Reiter statt einer Endlosseite (Felix 16.10.2026: Umschalten statt Scrollen). ALLE drei
  // Felder stehen im Dokument, nur das gewählte ist sichtbar: so geht keine Information
  // verloren, und jeder Knopf (#spontan, Treff-Karten, Karte) existiert unverändert.
  const REITER_NAMEN = { runden: "Runden", spontan: "Spontan", treffs: "Treffs", dogwalker: "Dogwalker", schulen: "Anlaufstellen", ratgeber: "Ratgeber" };
  const leiste = el(`<div class="reiter" data-fest${DOGWALKER ? " data-viele" : ""} role="tablist" aria-label="Community-Bereiche">` +
    C_REITER.map((r) => {
      const an = S.cReiter === r;
      // Der Punkt sagt „läuft", ohne zu blinken oder zu zählen. Der Name beginnt mit dem
      // sichtbaren Wort, damit Sprachsteuerung („Tippe Spontan") weiter greift.
      const punkt = r === "spontan" && aktiv;
      return `<button type="button" role="tab" id="reiter-${r}" data-reiter="${r}" aria-controls="feld-${r}"
        aria-selected="${an}" tabindex="${an ? 0 : -1}"${punkt ? ' aria-label="Spontan, läuft"' : ""}>${REITER_NAMEN[r]}${punkt ? '<span class="livepunkt" aria-hidden="true"></span>' : ""}</button>`;
    }).join("") + `</div>`);
  m.appendChild(leiste);
  const felder = {};
  for (const r of C_REITER) {
    felder[r] = el(`<div class="reiterfeld" role="tabpanel" id="feld-${r}" aria-labelledby="reiter-${r}"></div>`);
    felder[r].hidden = S.cReiter !== r;
    m.appendChild(felder[r]);
  }
  leiste.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-reiter]"); if (!b) return;
    setzeCReiter(b.dataset.reiter);
    window.scrollTo(0, 0);
  });
  leiste.addEventListener("keydown", (ev) => {
    const i = C_REITER.indexOf(document.activeElement && document.activeElement.dataset.reiter);
    if (i < 0) return;
    const ziel = ev.key === "ArrowRight" ? (i + 1) % C_REITER.length
      : ev.key === "ArrowLeft" ? (i + C_REITER.length - 1) % C_REITER.length
      : ev.key === "Home" ? 0 : ev.key === "End" ? C_REITER.length - 1 : -1;
    if (ziel < 0) return;
    ev.preventDefault();
    setzeCReiter(C_REITER[ziel]);
    document.getElementById("reiter-" + C_REITER[ziel]).focus();
  });
  const sp = el(`<section class="card" style="padding:15px;margin-bottom:13px${aktiv ? ";border-color:var(--meadow-deep)" : ""}">
    <!-- Umbrechend: bei großer Systemschrift wuchs der Knopf mit und drückte den
         Text in eine halbe Spalte - elf Zeilen neben einer leeren Fläche (nativ
         auf dem Simulator gesehen, 25.08.). 13rem wachsen mit der Schrift mit:
         bei normaler Größe steht der Knopf daneben, bei großer rutscht er unter
         den Text und der bekommt die volle Breite. -->
    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;align-items:flex-start">
      <div style="min-width:0;flex:1 1 13rem"><h2 class="caps">Spontan</h2>
        <p class="disp" style="margin:2px 0 3px;font-size:1.0625rem">Jetzt gerade Gassi?</p>
        <p class="klein" style="margin:0" id="spontan-stand" aria-live="polite">${aktiv
          ? `Du bist dabei. Noch ${restMin} Min, dann schaltet es sich von selbst ab.${pool.length ? " Der Streifen darunter zeigt Beispiel-Profile; echte Nachbarn kommen in einer späteren Version." : ""}`
          // KEIN Verweis auf einen Streifen, der hier nicht steht. Im Ruhezustand
          // gibt es ihn gar nicht, und wer nach unten sah, fand „Für Siegen haben
          // wir noch keine" und hielt das dafür (Zielnutzer-Fund Anke, 30.08.).
          : `Zeig Leuten im Umkreis von ${String(SPONTAN_RADIUS_KM).replace(".", ",")} km ${SPONTAN_MINUTEN === 60 ? "eine Stunde" : SPONTAN_MINUTEN + " Minuten"} lang, dass ihr jetzt rausgeht. Hier siehst du das an Beispiel-Profilen.`}</p></div>
      <button class="btn ${aktiv ? "btn-ghost" : "btn-sun"}" id="spontan" aria-pressed="${aktiv}">${aktiv ? "Ich bin raus" : "Jetzt dabei"}</button>
    </div>
    ${aktiv ? (pool.length
      ? `<div style="border-top:1px solid var(--edge);margin-top:12px;padding-top:11px">
          <p class="caps" style="margin-bottom:7px">Jetzt auch unterwegs · ${pool.length}</p><div class="pool">` +
          pool.map((k) => `<div class="p">${k.foto ? `<img src="${k.foto}" alt="">` : ""}
            <div><b style="font-size:0.7812rem">${esc(k.hund)}</b> <span class="livepunkt"></span><span class="klein" style="font-size:0.75rem">${esc(k.viertel)}${esc(fmtKm(distanzKm(S.profil.viertel, k.viertel)))}</span></div></div>`).join("") + `</div>
          <p class="klein" style="margin:8px 0 0">Beispiel-Profile. Mit echten Nachbarn wird dieser Streifen zur Verabredung.</p></div>`
      // KEINE Aussage über andere Menschen. Hier stand „Um diese Uhrzeit ist niemand
      // spontan draußen" und „In deiner Ecke ist gerade sonst niemand draußen. Du
      // bist die/der Erste." - beides Tatsachenbehauptungen über Dritte, die eine App
      // ohne Konto, ohne Server und ohne andere Nutzer nicht treffen kann. Um 6:30 Uhr
      // war sie zusätzlich sachlich verkehrt herum: das ist die Stunde, in der auf
      // deutschen Hundewiesen am meisten los ist (Zielnutzer-Fund Tobias, 30.08.).
      // Was die App WIRKLICH weiß, ist ihr eigener Beispiel-Streifen.
      : `<p class="klein" style="border-top:1px solid var(--edge);margin:12px 0 0;padding-top:11px;font-style:italic">Gerade ist kein Beispiel-Profil unterwegs${nacht ? ", die schlafen um diese Uhrzeit" : ""}. Wer draußen wirklich mit Hund läuft, weiß ${MARKE} nicht: kein Konto, kein Server, noch keine echten Nachbarn. Das kommt in einer späteren Version.</p>`) : ""}
  </section>`);
  felder.spontan.appendChild(sp);
  felder.spontan.appendChild(eigeneSektion("spontan"));
  felder.treffs.appendChild(eigeneSektion("treffs"));
  sp.querySelector("#spontan").onclick = () => {
    const an = !spontanAktiv();
    S.spontanBis = an ? new Date(Date.now() + SPONTAN_MINUTEN * 60000).toISOString() : null;
    sichern(); zeigeCommunity();
    // Derselbe Knopf steht danach wieder da, nur mit anderer Aufschrift - aber es
    // ist ein neuer Knoten. Ohne Uebergabe faellt der Fokus auf BODY, und ob der
    // Schalter nun an oder aus ist, erfaehrt ein Screenreader gar nicht.
    fokusNach("#spontan", an
      ? `Du bist jetzt ${SPONTAN_MINUTEN} Minuten lang für Leute im Umkreis sichtbar.`
      : "Du bist wieder unsichtbar.");
  };

  // Laden ANSTOSSEN, bevor die Sektion gebaut wird: sonst ist kartePromise noch
  // null und der Platzhalter behauptet ein Scheitern, das gar nicht stattfindet
  // (auf langsamem Netz stand die Falschmeldung über vier Sekunden da).
  // Genau EIN Nachziehen: bei Erfolg für die Karte, beim ersten Fehlschlag für
  // die ehrliche Zeile. Danach greift der karteKaputt-Riegel in karteLaden().
  // Ohne Runden gibt es nichts zu zeichnen - dann auch keine 228-KB-Karte holen.
  // Sie zeigt München; für eine andere Stadt wäre sie nicht nur nutzlos, sondern
  // falsch.
  // NICHT nur „ist eine Karte da" fragen, sondern „ist es DIE der Stadt": nach
  // einem Stadtwechsel blieb die Münchner im Speicher, und weil die kuratierte
  // Karte keine eigenen Ortsnamen mitbringt, standen „Flaucher" und „Englischer
  // Garten" ueber den Leipziger Runden (Zielnutzer-Fund, schwer, 25.08.).
  if (gassiGibtEs() && (!window.KARTE || geladeneKarte !== S.stadt) && !karteKaputt)
    karteLaden().then(() => { if (S.tab === "community") zeigeCommunity(); });
  felder.runden.appendChild(gassiSektion());
  const parksMit = parksSektion(); if (parksMit) felder.runden.appendChild(parksMit);
  if (DOGWALKER) felder.dogwalker.appendChild(dogwalkerSektion());
  felder.schulen.appendChild(schulenSektion());
  felder.schulen.appendChild(tierheimeSektion());
  felder.schulen.appendChild(tieraerzteSektion());
  if (felder.ratgeber) felder.ratgeber.appendChild(ratgeberSektion());
  karteMessen();

  // Die Gastgeber hängen an den Beispiel-Profilen (gastId): ein beendeter Kontakt
  // darf keinen Treff mehr leiten, zu dem man „Wir kommen" tippen kann - sonst
  // steht der Kontakt, den man gerade losgeworden ist, als Gastgeber im Kalender
  // (Rückkehr-Fund HOCH). Der Name kommt aus dem Profil, damit er nie abweicht.
  const treffs = spielTreffListe();
  // Eine Überschrift über null Karten ist eine Ankündigung ohne Inhalt
  // (Zielnutzer-Fund, 25.08.) - ohne Treffs bleibt die Sektion ganz weg.
  // Im Reiter Treffs steht ohne Treffs eine ehrliche Zeile statt einer leeren Fläche.
  const tr = treffs.length ? el(`<section style="margin-bottom:13px"><h2 class="caps">Spieltreffs in ${esc(stadtName())}</h2>
    <p class="klein" style="margin:3px 0 0">Beispiel-Treffs zeigen, wie Verabredungen aussehen. Echte entstehen mit echten Nachbarn.</p>
    <div style="margin-top:7px"></div></section>`)
    : el(`<section style="margin-bottom:13px"><p class="klein" style="margin:3px 0 0">Für ${esc(stadtName())} gibt es gerade keine Beispiel-Treffs.</p></section>`);
  if (tr) {
  felder.treffs.appendChild(tr);
  const box = tr.querySelector("div");
  treffs.forEach((t, i) => {
    const dabei = S.rsvp.includes(t.titel);
    const a = el(`<article class="card" data-treff-nr="${i}" tabindex="-1" style="padding:14px;margin-bottom:9px">
      <div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline">
        <p class="disp" style="margin:0;font-size:1rem">${esc(t.titel)}</p>
        ${t.viertel && S.profil && t.viertel === S.profil.viertel ? `<span class="chip chip-on" style="margin:0;font-size:0.75rem;padding:3px 8px">dein Viertel</span>` : ""}
      </div>
      <p class="klein" style="margin:2px 0 0;font-size:0.75rem">${esc(t.wann)} · ${esc(t.ort)}</p>
      <p class="klein" style="margin:5px 0 0">mit ${esc(t.gast)} <span class="beispiel">Beispiel</span></p>
      <!-- Drei Spieltreffs, dreimal derselbe Name "Wir kommen": beim Springen von
           Knopf zu Knopf nicht unterscheidbar. Der Titel gehoert in die Beschriftung. -->
      <button class="chip ${dabei ? "chip-on" : ""}" style="margin-top:9px" aria-pressed="${dabei}"
        aria-label="${dabei ? "Zugesagt, wir kommen" : "Wir kommen"}: ${esc(t.titel)}, ${esc(t.wann)}">${dabei ? "Zugesagt, wir kommen" : "Wir kommen"}</button>
    </article>`);
    box.appendChild(a);
    a.querySelector("button").onclick = () => {
      // Zusagen geht wie bisher mit einem Tipp. Zurücknehmen fragt einmal ruhig nach
      // (Vorgang 2026-10-31-1113): ein Fehltipp nahm die Zusage sonst still zurück.
      if (!S.rsvp.includes(t.titel)) {
        S.rsvp.push(t.titel);
        sichern(); zeigeCommunity();
        // zeigeCommunity() baut die Seite neu auf - der gedrueckte Knopf ist danach
        // weg, der Fokus fiel auf BODY, und es wurde nichts gesagt: fuer jemanden mit
        // Screenreader war nicht erkennbar, ob die Zusage angekommen ist
        // (Zielnutzer-Fund 06.09.). Der Knopf existiert unter derselben Treff-Nummer
        // wieder, also kommt der Fokus dorthin zurueck.
        fokusNach(`[data-treff-nr="${i}"] button`, `Zugesagt: ${t.titel}, ${t.wann}.`);
        return;
      }
      zusageZuruecknehmenFrage(t, () => {
        const p = S.rsvp.indexOf(t.titel);
        if (p >= 0) S.rsvp.splice(p, 1);
        sichern(); zeigeCommunity();
        fokusNach(`[data-treff-nr="${i}"] button`); statusBand("Du gehst bei diesem Treff nicht mehr mit.");
      });
    };
  });
  }

  // Alles Zeitabhängige verfällt beim LESEN - eine offene Seite liest aber nie
  // neu. Drei Prüfer fanden unabhängig dasselbe: „noch 60 Min" stand 95 Minuten
  // später unverändert da und die App behauptete weiter Sichtbarkeit; die
  // Empfehlung blieb um 00:20 auf dem Stand des Vortags (Zielnutzer-Runde 25.08.).
  // Der Ticker rechnet die Eingaben nach und baut NUR bei einem echten Wechsel
  // neu - ein Neuaufbau im Minutentakt würde die Scroll-Position fressen.
  if (gemeinschaftTicker) { clearInterval(gemeinschaftTicker); gemeinschaftTicker = null; }
  const standVorher = { aktiv, stunde, plan: !!S.gassiPlan };
  gemeinschaftTicker = setInterval(() => {
    if (S.tab !== "community" || !document.getElementById("spontan")) {
      clearInterval(gemeinschaftTicker); gemeinschaftTicker = null; return;
    }
    // spontanAktiv() räumt den abgelaufenen Wert gleich mit weg - genau das ist
    // die Lese-Operation, die einer offenen Seite bisher fehlte.
    const jetztAktiv = spontanAktiv();
    const planWeg = gassiPlanRaeumen();
    if (jetztAktiv !== standVorher.aktiv || new Date().getHours() !== standVorher.stunde || planWeg) {
      zeigeCommunity(); return;
    }
    const z = document.getElementById("spontan-stand");
    if (jetztAktiv && z) {
      const rest = Math.max(1, Math.floor((Date.parse(S.spontanBis) - Date.now()) / 60000));
      // Denselben Satz wie beim Rendern bauen - auch hier nur mit Streifen darunter.
      const streifenDa = !!document.querySelector(".pool");
      const satz = `Du bist dabei. Noch ${rest} Min, dann schaltet es sich von selbst ab.${streifenDa ? " Der Streifen darunter zeigt Beispiel-Profile; echte Nachbarn kommen in einer späteren Version." : ""}`;
      // NUR bei echter Aenderung schreiben. Der Ticker laeuft alle 10 Sekunden, die
      // Minutenzahl aendert sich aber nur sechsmal pro Stunde - dieser aria-live-
      // Bereich wurde 358-mal je Stunde neu geschrieben, davon 299-mal wortgleich.
      // Ein Screenreader liest jede dieser Schreibungen vor (Zielnutzer-Fund 06.09.).
      if (z.textContent !== satz) z.textContent = satz;
    }
  }, 10000);

  // „roodle gibt zurück" wohnt seit 16.10.2026 im Profil unter „Über roodle".
}

// ---------- Leere Reiter ----------
// Etappe c und d (19.10.2026): Mit Konto und Anmeldung zeigen Entdecken, Matches und Chats echte Nachbarn vom Server
// (www/konto.js, ROODLE_KONTO.nachbarn). Ohne die Konto-Dateien, wie in Version 1.0, ist das hier immer null und alles
// bleibt, wie es war.
// Wird diese Fassung mit Konto ausgeliefert? backend-konfig.js lädt vor app.js (konto.js erst danach), deshalb fragt der erste
// Render die Konfiguration und nicht ROODLE_KONTO. In 1.0 und in www/ gibt es sie nicht.
function kontoAusgeliefert() { return !!(typeof window !== "undefined" && window.ROODLE_KONFIG && window.ROODLE_KONFIG.url); }
// Ist die Prüfadresse für Apple angemeldet? Die Adresse steht nur in backend-konfig.js (pruefAdresse, aus backend/app-konto.json), nicht
// ein zweites Mal hier; angemeldet weiß nur konto.js (lädt nach app.js, deshalb hier jedes Mal gefragt).
function pruefKontoAngemeldet() {
  const K = window.ROODLE_KONFIG, ko = window.ROODLE_KONTO;
  const adr = K && typeof K.pruefAdresse === "string" ? K.pruefAdresse.trim().toLowerCase() : "";
  if (!adr || !ko || !ko.api || typeof ko.api.angemeldet !== "function" || !ko.api.angemeldet()) return false;
  const n = ko.api.nutzer();
  return !!(n && typeof n.email === "string" && n.email.trim().toLowerCase() === adr);
}
// Die eine Stelle, die entscheidet, ob Nachbarn (Entdecken, Matches, Chats) und Hinweise aufs Konto hier erscheinen: nur mit Konto,
// und dann nur in der Startstadt oder für die Prüfadresse. Ohne Konto (1.0, www/) immer nein.
// jedeStadt in ROODLE_KONFIG (aus backend/web-konto.json bzw. app-konto.json, Felix 15.12.2026: „egal welche stadt sollen sein pls“):
// an heißt, die volle Leiste mit Community, Entdecken, Matches, Chats und Profil gilt in jeder Stadt, nicht nur in STARTSTADT. Wen
// Entdecken zeigt, entscheidet allein der Server (stadt_offen, alle_staedte_offen aus schema-037); ohne Treffer steht dort der Leerzustand.
const nachbarnJedeStadt = () => !!(window.ROODLE_KONFIG && window.ROODLE_KONFIG.jedeStadt === true);
function nachbarnHier() {
  if (!kontoAusgeliefert()) return false;
  if (nachbarnJedeStadt() && typeof S !== "undefined" && S && S.stadt) return true;
  return (typeof S !== "undefined" && S && S.stadt === STARTSTADT) || pruefKontoAngemeldet();
}
// Außerhalb der Startstadt bleibt für schon Angemeldete genau der Weg hinaus (Abmelden, Konto löschen) und der ehrliche Satz, dass das
// Profil im Konto liegt. Wer nicht angemeldet ist, sieht dort nichts vom Konto.
const kontoAngemeldet = () => !!(window.ROODLE_KONTO && window.ROODLE_KONTO.api && window.ROODLE_KONTO.api.angemeldet());
// Hundeprofil nur mit bestätigter Mail (Felix, 15.12.2026: „immer direkt mit bestätigung“). Gilt nur, wo die Konto-Dateien geladen sind
// (Web-Fassung und iPhone-Paket mit Konto); ohne sie (1.0) bleibt das Hundeprofil wie bisher auf dem Gerät. Ohne Anmeldung öffnet jeder
// Knopf „Hundeprofil anlegen“ erst das Anmelden-Fenster mit einem Satz zum Warum; nach geglückter Anmeldung kommt das Hundeformular.
// „Später“ schließt, Stadt und Runden bleiben offen, und die App fragt nicht wieder. Ein schon vorhandenes Profil auf dem Gerät bleibt,
// nach der Anmeldung übernimmt konto.js es ohne zweite Frage ins Konto (profilInsKonto). Aus heißt: Hundeprofil auch ohne Anmeldung.
const PROFIL_NUR_MIT_KONTO = true;
const PROFIL_KONTO_GRUND = "Damit hinter jedem Hund eine echte Person steht, legst du ein Hundeprofil nach der Anmeldung mit bestätigter Mail-Adresse an.";
// Wie jeder Hinweis aufs Konto nur dort, wo es Nachbarn gibt (nachbarnHier: Startstadt oder Prüfadresse); außerhalb bleibt die Fassung wie 1.0.
const profilBrauchtAnmeldung = () => PROFIL_NUR_MIT_KONTO && !!(window.ROODLE_KONTO && window.ROODLE_KONTO.anmeldenDialog) && nachbarnHier() && !kontoAngemeldet();
function hundeprofilAnlegen(weiter) {
  if (profilBrauchtAnmeldung()) { window.ROODLE_KONTO.anmeldenDialog({ grund: PROFIL_KONTO_GRUND, danach: weiter, weiterNachNeuladen: "hundeprofil" }); return; }
  weiter();
}
// Ein Ablauf (Felix, 15.12.2026: „einmal mail und bestätigen! in einem flow“): Wer sich im Browser über den Link in der Mail in einem
// zweiten Tab anmeldet, lädt dieser Tab neu (konto.js); danach öffnet sich hier dasselbe Hundeformular wie nach dem Code.
function hundeformularNachAnmeldung() {
  if (!kontoAngemeldet() || (S.profil && !kurzProfil())) return;
  zeigeOnboarding(1, { stadt: S.stadt, viertel: (S.profil && S.profil.viertel) || "", _ergaenzen: kurzProfil() });
}
const kontoKarteHier = () => nachbarnHier() || kontoAngemeldet();
const kontoSatzHier = () => !!window.ROODLE_KONTO && kontoKarteHier();
// Die Leiste nach Stadt und Anmeldung: Reiter, die hier nicht gelten, nimmt sie heraus, und holt sie zurück, wenn sie wieder gelten
// (Reihenfolge wie in index.html). Ohne Hund gibt es weder Entdecken noch Matches. Der Community-Reiter heißt ohne Nachbarn „Runden“.
let NAV_KNOTEN = null;
function leisteNachStadt() {
  const nav = document.querySelector("nav.leiste");
  if (!nav) return;
  if (!NAV_KNOTEN) NAV_KNOTEN = [...nav.querySelectorAll(".n")];
  const t = tabsJetzt();
  NAV_KNOTEN.forEach((n) => {
    if (t.includes(n.dataset.tab)) nav.appendChild(n); else n.remove();
    if (n.dataset.tab === "entdecken" || n.dataset.tab === "matches") n.style.display = nurDogwalker() ? "none" : "";
    if (!GEGENUEBER && n.dataset.tab === "community") n.lastChild.textContent = reiterLeerAn() ? "Community" : "Runden";
  });
}
// Ist die Anmeldung abgelaufen (nachbarn.abgelaufen), bleiben die drei Reiter beim Konto: dort steht dann „Neu anmelden“ statt leerer Flächen.
const nachbarnAusKonto = () => (nachbarnHier() && window.ROODLE_KONTO && window.ROODLE_KONTO.nachbarn && S && S.profil && !nurDogwalker()
  && (window.ROODLE_KONTO.nachbarn.aktiv() || window.ROODLE_KONTO.nachbarn.abgelaufen()) ? window.ROODLE_KONTO.nachbarn : null);
// Version 1.0 hat keine Gegenüber (GEGENUEBER = false), zeigt die Bereiche aber ehrlich leer: ein Satz,
// was dort später steht, ein Satz, dass es heute niemanden gibt, und ein Link zur Vormerkung. Die App
// sendet dabei nichts und speichert nichts; der Link öffnet roodle-app.de im Browser.
const LEER_TEXTE = {
  entdecken: ["Noch keine Nachbarn zu entdecken.", `Hier schlägt ${MARKE} später Hunde aus deinem Viertel vor, passend nach Größe, Energie und Spielweise.`],
  matches: ["Noch keine Matches.", "Wenn zwei Hunde zueinander passen und beide Menschen zustimmen, steht das Match hier."],
  chats: ["Noch keine Chats.", "Geschrieben wird erst nach einem Match. Die Gespräche stehen dann hier, eine Zeile pro Match."],
  spontan: ["Gerade ist niemand spontan unterwegs.", "Hier siehst du später, wer in deiner Nähe jetzt Zeit für eine Runde hat."],
  treffs: ["Noch keine Spieltreffs.", "Hier stehen später Treffen in deiner Stadt, zu denen du zu- oder absagen kannst."],
  dwchats: ["Noch keine Gespräche mit Dogwalkern.", "Gespräche mit Dogwalkern stehen später hier, eine Zeile pro Gespräch."],
};
// Eine ehrliche Zeile über dem Leerzustand: was der Bereich ist und dass er in der Stadt erst startet, wenn genug Nachbarn dabei sind.
const ERKLAER_ZEILEN = {
  matches: "Matches: Hunde, die zueinander passen und bei denen beide Menschen zugestimmt haben. Startet in deiner Stadt, sobald genug Nachbarn dabei sind.",
  chats: "Chats: Gespräche mit deinen Matches. Starten in deiner Stadt, sobald es erste Matches gibt.",
  // Spontan und Treffs teilt roodle noch mit niemandem (Spontan über das Konto steht hinter einem Schalter, der aus ist); mehr Nachbarn
  // ändern daran nichts. Darum kein „sobald genug Nachbarn“ (Q1 Fund 4, 22.11.2026): was geht, ist der Eintrag auf diesem Gerät und
  // „Treff vorschlagen“ im Chat mit einem Match.
  spontan: "Spontan: wer in deiner Nähe jetzt Zeit für eine Runde hat. Andere sehen das erst in einer späteren Version; bis dahin bleibt dein Eintrag auf diesem Gerät.",
  treffs: "Treffs: verabredete Hundetreffen in deiner Stadt. Andere sehen sie erst in einer späteren Version; ein Treffen mit einem Match schlägst du im Chat vor.",
};
// Die volle Community-Leiste mit dieser Zeile erscheint nur, wo Nachbarn laufen (reiterLeerUmhuellen, nachbarnHier: Startstadt München).
const COMMUNITY_ZEILE = "Community: Gassirunden findest du schon jetzt. Spontan und Treffs trägst du vorerst nur für dich auf diesem Gerät ein; verabreden kannst du dich mit deinen Matches im Chat.";
// Browser oder iPhone-App? Nur die native Hülle von Capacitor ist die App.
function imBrowser() {
  const C = window.Capacitor;
  return !(C && typeof C.isNativePlatform === "function" && C.isNativePlatform());
}
function leererReiter(art) {
  const [kopf, was] = LEER_TEXTE[art];
  // Im Browser mit Konto verweist der Text nicht auf den Browser und der Link-Satz entfällt.
  const browserKonto = !!window.ROODLE_KONTO && imBrowser();
  // Wer angemeldet ist (nur mit den Konto-Dateien, nie in 1.0), merkt die Stadt im Konto vor und bleibt in der App
  // (www/konto.js, vormerkung). Alle anderen gehen weiter den Weg über die Seite.
  const imKonto = !!(window.ROODLE_KONTO && window.ROODLE_KONTO.vormerkung && window.ROODLE_KONTO.vormerkung.aktiv() && S && S.stadt);
  // Matches mit Konto-Dateien (Browser und App): kurzer, linksbündiger Text und ein Knopf, der mit einem Tipp im Profil
  // landet, wo die Anmeldung liegt. Fehlt der Profil-Reiter in der Leiste, entfällt der Knopf und der Text verweist nicht darauf.
  const kontoMatches = art === "matches" && !!window.ROODLE_KONTO;
  // Die iPhone-App geht denselben Weg wie der Browser (Vorgang 2026-12-20-1953, Abnahme 15.12.2026 Fund A6): Anmelden liegt im Profil,
  // kein Satz „im Browser“, kein Link nach roodle-app.de. Darum steht in der App unter Matches auch keine Vormerkung über die Seite.
  const appOhneSeite = kontoMatches && !browserKonto;
  const zumProfil = kontoMatches && !(window.ROODLE_KONTO.vormerkung && window.ROODLE_KONTO.vormerkung.aktiv()) && !!document.querySelector('nav.leiste .n[data-tab="profil"]');
  const k = el(`<div class="card deck-leer" data-leer="${art}"${kontoMatches ? ` style="text-align:left"` : ""}>
    <div class="leer-symbol" aria-hidden="true">${PFOTE_SVG}</div>
    <p class="gross">${kopf}</p>
    <p>${was}</p>
    <p>${window.ROODLE_KONTO && ["entdecken", "matches", "chats"].includes(art)
      // Mit Konto: der Weg zu echten Nachbarn steht schon offen, nur ohne Anmeldung bleibt es leer.
      // Im Browser sagt der Leerzustand wie Startseite und Profil: mit Konto geht es, sobald genug Nachbarn dabei sind.
      ? (kontoMatches
        ? (zumProfil ? `Jetzt: Melde dich an, dann kannst du matchen, sobald genug Nachbarn aus deiner Stadt dabei sind. Später: Hundetreffen mit deinen Matches, in einer späteren Version.` : `Dafür brauchst du ein Konto, sobald genug Nachbarn aus deiner Stadt dabei sind.`)
        : browserKonto
        ? `Melde dich unter Profil an, dann geht das mit einem Konto, sobald genug Nachbarn aus deiner Stadt dabei sind.`
        : `Das geht mit einem Konto, sobald genug Nachbarn aus deiner Stadt dabei sind: unter Profil, Konto, Anmelden und dein Profil übernehmen. Ohne Anmeldung bleibt es hier leer, und ${MARKE} erfindet keine Nachbarn.`)
      : window.ROODLE_KONTO && ["spontan", "treffs"].includes(art)
      // Mit Konto laufen Nachbarn schon (Startstadt): nicht „noch keine Nachbarn“, sondern was fehlt: Andere sehen diese Einträge noch nicht.
      // Nicht „geteilt“: Die Prüfung „Eigene Einträge“ verbietet Wörter, die vermuten lassen, andere sähen den Eintrag.
      ? `Andere sehen das erst in einer späteren Version. Verabreden kannst du dich bis dahin mit deinen Matches im Chat.`
      : `Das kommt in einer späteren Version, mit echten Menschen. Heute gibt es in der App noch keine Nachbarn, und ${MARKE} erfindet keine.`}</p>
    ${zumProfil ? `<button type="button" class="btn btn-sun" data-zum-profil style="display:block;width:100%;margin-top:12px;box-sizing:border-box">Anmelden</button>` : ""}
    ${imKonto ? `<div data-vormerk-konto></div>` : appOhneSeite ? "" : `<a class="btn ${zumProfil ? "btn-ghost" : "btn-sun"}" href="${esc(VORMERK_URL)}" target="_blank" rel="noopener" data-vormerken
      style="display:flex;flex-direction:column;align-items:center;justify-content:center;width:100%;margin-top:12px;text-decoration:none;box-sizing:border-box">Für meine Stadt vormerken${browserKonto && ["entdecken", "matches", "chats"].includes(art) ? "" : `<small style="font-weight:400;font-size:.75rem;margin-top:2px">Öffnet ${MARKE}-app.de im Browser</small>`}</a>
    ${browserKonto && ["entdecken", "matches", "chats"].includes(art) ? "" : `<p class="klein" style="margin-top:8px">Die App selbst sendet nichts.</p>`}`}</div>`);
  // Design-Durchgang 15.12.2026 (Regel „Leere Zustände“): Symbol, Satz, Knopf; die Erklärung des Bereichs steht nicht mehr vor dem
  // Titel, sondern zugeklappt unter „Wie funktioniert das?“ am Ende der Karte. Der Wortlaut ist derselbe (data-erklaer bleibt).
  if (ERKLAER_ZEILEN[art]) k.insertAdjacentHTML("beforeend", `<details class="wie-geht" data-wie-geht><summary>Wie funktioniert das?</summary>
    <p class="klein" data-erklaer="${art}" style="margin:6px 0 0">${ERKLAER_ZEILEN[art]}</p></details>`);
  if (imKonto) window.ROODLE_KONTO.vormerkung.einsetzen(k.querySelector("[data-vormerk-konto]"), S.stadt);
  const pk = k.querySelector("[data-zum-profil]");
  if (pk) pk.onclick = () => wechsle("profil");
  return k;
}
function zeigeLeer(art) {
  const m = $("main");
  $("#kopfrechts").textContent = "";
  document.body.classList.remove("deck-fest", "auf-start");
  m.innerHTML = "";
  m.appendChild(leererReiter(art));
}
// ---------- Eigene Einträge: Anzeige und Eingabe ----------
// Über dem Leerzustand von Spontan und Treffs: ein Knopf „Eintragen“, der Hinweis, dass der Eintrag nur auf
// diesem Gerät liegt, und die eigene Liste mit Löschen. Der Leerzustand darunter bleibt stehen.
function eigeneSektion(art) {
  const spontan = art === "spontan";
  const liste = eigeneEintraege(art);
  const sek = el(`<section data-eigen="${art}" style="margin-bottom:13px">
    <button type="button" class="btn btn-sun" data-eintragen="${art}" style="width:100%">Eintragen</button>
    <p class="klein" data-eigen-hinweis style="margin:8px 0 0">${EIGEN_HINWEIS}</p>
    ${liste.length ? `<h2 class="caps" style="margin:14px 0 0">${spontan ? "Dein Spontan-Eintrag" : "Deine Treffs"}</h2>
    <div data-eigen-liste style="margin-top:7px">${liste.map((e) => `<article class="card" data-eigen-eintrag="${esc(e.id)}" style="padding:14px;margin-bottom:9px">
      <p class="disp" style="margin:0;font-size:1rem">${esc(spontan ? e.ort : e.titel)}</p>
      <p class="klein" style="margin:2px 0 0;font-size:0.75rem"><span data-eigen-wann="${esc(e.id)}">${esc(eigenWann(art, e))}</span>${spontan ? "" : ` · ${esc(e.ort)}`}</p>
      ${e.notiz ? `<p style="margin:5px 0 0">${esc(e.notiz)}</p>` : ""}
      <div style="margin-top:9px">
        <button type="button" class="chip" data-eigen-aendern="${esc(e.id)}"
          aria-label="Ändern: ${esc(spontan ? e.ort : e.titel)}, ${esc(eigenWann(art, e))}">Ändern</button>
        <button type="button" class="chip" data-eigen-weg="${esc(e.id)}"
          aria-label="Löschen: ${esc(spontan ? e.ort : e.titel)}, ${esc(eigenWann(art, e))}">Löschen</button>
      </div>
    </article>`).join("")}</div>` : ""}
  </section>`);
  sek.querySelector("[data-eintragen]").onclick = () => {
    if (eigeneEintraege(art).length >= EIGEN_MAX) {
      statusBand(`Mehr als ${EIGEN_MAX} Einträge gehen nicht. Lösch zuerst einen.`);
      return;
    }
    eigenBlatt(art);
  };
  // Ändern öffnet dasselbe Blatt wie Eintragen, mit den Werten des Eintrags. Ist er inzwischen verfallen, gibt es nichts zu ändern.
  sek.querySelectorAll("[data-eigen-aendern]").forEach((b) => {
    b.onclick = () => {
      const alt = eigeneEintraege(art).find((e) => e.id === b.dataset.eigenAendern);
      if (!alt) { zeigeCommunity(); statusBand("Der Eintrag ist inzwischen abgelaufen. Es gibt nichts mehr zu ändern."); return; }
      eigenBlatt(art, alt);
    };
  });
  // Löschen fragt einmal nach. Abbrechen lässt den Eintrag stehen.
  sek.querySelectorAll("[data-eigen-weg]").forEach((b) => {
    b.onclick = () => eigenLoeschenFrage(art, b.dataset.eigenWeg, () => {
      S[EIGEN_KEY[art]] = eigeneEintraege(art).filter((e) => e.id !== b.dataset.eigenWeg);
      sichern(); zeigeCommunity();
      fokusNach(`[data-eintragen="${art}"]`); statusBand("Eintrag gelöscht.");
    });
  });
  return sek;
}
// Die Rückfrage, bevor eine Zusage zu einem Spieltreff zurückgenommen wird. Es gibt keine Zahl der Kommenden und keine
// Nachricht an die Gastgeber: ohne Konto weiß niemand außer diesem Gerät von der Zusage.
function zusageZuruecknehmenFrage(t, zuruecknehmen) {
  const o = el(`<div class="ovl mitte"><div class="sheet" role="dialog" aria-modal="true" aria-label="Nicht mehr mitgehen" data-zusage-frage>
    <p class="disp" style="font-size:1.1875rem;margin:0 0 8px">Nicht mehr mitgehen?</p>
    <p style="margin:0 0 14px">${esc(t.titel)}, ${esc(t.wann)}. Du kannst später wieder zusagen.</p>
    <div class="aktionen">
      <button type="button" class="btn btn-ghost" id="zg-nein">Abbrechen</button>
      <button type="button" class="btn btn-sun" id="zg-ja">Nicht mehr mitgehen</button>
    </div></div></div>`);
  document.body.appendChild(o); dialogFokus(o);
  const zu = () => o.remove();
  o.querySelector("#zg-nein").onclick = zu;
  o.addEventListener("click", (ev) => { if (ev.target === o) zu(); });
  escFalle(o, zu);
  o.querySelector("#zg-nein").focus();
  o.querySelector("#zg-ja").onclick = () => { zu(); zuruecknehmen(); };
}
// Die Rückfrage vor dem Löschen eines eigenen Eintrags: ein ruhiges Blatt mit Abbrechen und Löschen.
function eigenLoeschenFrage(art, id, loeschen) {
  const e = eigeneEintraege(art).find((x) => x.id === id);
  if (!e) { zeigeCommunity(); statusBand("Der Eintrag ist schon nicht mehr da."); return; }
  const was = art === "spontan" ? e.ort : e.titel;
  const o = el(`<div class="ovl mitte"><div class="sheet" role="dialog" aria-modal="true" aria-label="Eintrag löschen" data-eigen-loeschen="${esc(id)}">
    <p class="disp" style="font-size:1.1875rem;margin:0 0 8px">Eintrag löschen?</p>
    <p style="margin:0 0 14px">${esc(was)}, ${esc(eigenWann(art, e))}. Er verschwindet von diesem Gerät.</p>
    <div class="aktionen">
      <button type="button" class="btn btn-ghost" id="el-nein">Abbrechen</button>
      <button type="button" class="btn btn-sun" id="el-ja">Löschen</button>
    </div></div></div>`);
  document.body.appendChild(o); dialogFokus(o);
  const zu = () => o.remove();
  o.querySelector("#el-nein").onclick = zu;
  o.addEventListener("click", (ev) => { if (ev.target === o) zu(); });
  escFalle(o, zu);
  o.querySelector("#el-nein").focus();
  o.querySelector("#el-ja").onclick = () => { zu(); loeschen(); };
}
// Die Zeichen der Einträge, die der Ticker vergleicht: ändert sich die Liste (Verfall), wird neu gezeichnet.
const eigeneSignatur = () => ["spontan", "treffs"].map((a) => eigeneEintraege(a).map((e) => e.id).join(",")).join("|");
// Eine Minute weiter: nur die Zeitangabe in der Zeile nachziehen, ohne die Seite neu zu bauen.
function eigeneWannNachziehen() {
  for (const art of ["spontan", "treffs"]) {
    for (const e of S[EIGEN_KEY[art]] || []) {
      const z = document.querySelector(`[data-eigen-wann="${CSS.escape(e.id)}"]`);
      const neu = eigenWann(art, e);
      if (z && z.textContent !== neu) z.textContent = neu;
    }
  }
}
// Mit `alt` ändert das Blatt einen vorhandenen Eintrag: dieselben Felder und Prüfungen, vorbelegt, und beim Speichern
// ersetzt es den Eintrag mit derselben Kennung, statt einen neuen anzulegen.
function eigenBlatt(art, alt) {
  const spontan = art === "spontan";
  const name = alt ? (spontan ? "Spontan ändern" : "Treff ändern") : (spontan ? "Spontan eintragen" : "Treff eintragen");
  const o = el(`<div class="ovl"><div class="sheet" role="dialog" aria-modal="true" aria-label="${name}" data-eigen-blatt="${art}">
    <p class="disp" style="font-size:1.1875rem;margin:0 0 6px">${name}</p>
    <p class="klein" style="margin:0 0 14px">${EIGEN_HINWEIS}</p>
    ${spontan ? "" : `<div class="feld"><label for="e-titel">Titel ${PFLICHT}</label>
      <input id="e-titel" aria-required="true" maxlength="50" placeholder="z. B. Spielrunde am Weiher"></div>`}
    <div class="feld"><label for="e-ort">Ort ${PFLICHT}</label>
      <input id="e-ort" aria-required="true" maxlength="60" placeholder="${spontan ? "z. B. Wiese am Fluss" : "z. B. Hundewiese im Park"}"></div>
    ${spontan
      ? `<div class="feld"><label for="e-zeit">Uhrzeit heute <span class="optional">(leer heißt jetzt)</span></label>
      <input id="e-zeit" type="time"></div>`
      : `<div class="feld"><label for="e-datum">Datum ${PFLICHT}</label>
      <input id="e-datum" type="date" aria-required="true" min="${heuteISO()}"></div>
    <div class="feld"><label for="e-zeit">Uhrzeit ${PFLICHT}</label>
      <input id="e-zeit" type="time" aria-required="true"></div>`}
    <div class="feld"><label for="e-notiz">Kurze Notiz <span class="optional">(freiwillig)</span></label>
      <input id="e-notiz" maxlength="140" placeholder="z. B. Bälle sind dabei"></div>
    <p class="fehler" id="f-fehler" role="alert" style="display:none"></p>
    <div class="aktionen">
      <button type="button" class="btn btn-ghost" id="e-nein">Abbrechen</button>
      <button type="button" class="btn btn-sun" id="e-ja">${alt ? "Speichern" : "Eintragen"}</button>
    </div></div></div>`);
  // Vorbelegen über .value, nie über HTML: so bleibt jeder eingegebene Text Text.
  const altZeit = alt && spontan ? uhrDe(Date.parse(alt.um)) : "";
  if (alt) {
    const setze = (id, v) => { const f = o.querySelector(id); if (f) f.value = v || ""; };
    setze("#e-ort", alt.ort); setze("#e-notiz", alt.notiz);
    if (spontan) setze("#e-zeit", altZeit);
    else { setze("#e-titel", alt.titel); setze("#e-datum", alt.datum); setze("#e-zeit", alt.zeit); }
  }
  document.body.appendChild(o); dialogFokus(o);
  const zu = () => o.remove();
  o.querySelector("#e-nein").onclick = zu;
  o.addEventListener("click", (e) => { if (e.target === o) zu(); });
  escFalle(o, zu);
  const blatt = o.querySelector(".sheet");
  blatt.addEventListener("input", (e) => fehlerRaeumen(e.target));
  o.querySelector("#e-ja").onclick = () => {
    // Zwischen Öffnen und Speichern verfallen oder gelöscht: nicht wiederbeleben, sondern ruhig sagen. Das kommt vor den
    // Feldprüfungen, sonst hieße es „Die Uhrzeit ist schon vorbei“, obwohl der Eintrag selbst nicht mehr da ist.
    if (alt && !eigeneEintraege(art).some((e) => e.id === alt.id)) {
      zu(); zeigeCommunity();
      statusBand("Der Eintrag ist inzwischen abgelaufen. Deine Änderung ist nicht gespeichert.");
      return;
    }
    const wert = (id) => o.querySelector(id).value;
    const ort = eigenText(wert("#e-ort"), 60), notiz = eigenText(wert("#e-notiz"), 140), zeit = wert("#e-zeit");
    const probleme = [];
    let neu = null;
    if (spontan) {
      if (!ort) probleme.push(["#e-ort", "Ort"]);
      let um = Date.now();
      // Unveränderte Uhrzeit beim Ändern: der Beginn bleibt genau, wie er war.
      if (alt && zeit && zeit === altZeit) um = Date.parse(alt.um);
      else if (zeit) {
        const [h, mi] = zeit.split(":").map(Number);
        const d = new Date(); d.setHours(h, mi, 0, 0); um = d.getTime();
      }
      const bis = um + SPONTAN_MINUTEN * 60000;
      if (zeit && bis <= Date.now()) probleme.push(["#e-zeit", "Die Uhrzeit ist schon vorbei. Trag eine ein, die noch kommt, oder lass das Feld leer für jetzt.", "passt"]);
      if (!probleme.length) neu = { ort, notiz, um: new Date(um).toISOString(), bis: new Date(bis).toISOString() };
    } else {
      const titel = eigenText(wert("#e-titel"), 50), datum = wert("#e-datum");
      if (!titel) probleme.push(["#e-titel", "Titel"]);
      if (!ort) probleme.push(["#e-ort", "Ort"]);
      if (!datum) probleme.push(["#e-datum", "Datum"]);
      if (!zeit) probleme.push(["#e-zeit", "Uhrzeit"]);
      const beginn = treffBeginn(datum, zeit);
      if (datum && zeit && !Number.isFinite(beginn)) probleme.push(["#e-datum", "Das Datum ist nicht gültig.", "passt"]);
      else if (Number.isFinite(beginn) && beginn + EIGEN_TREFF_DAUER_MIN * 60000 <= Date.now()) probleme.push(["#e-datum", "Der Treff liegt in der Vergangenheit. Wähl einen Zeitpunkt, der noch kommt.", "passt"]);
      else if (Number.isFinite(beginn) && beginn > Date.now() + 366 * 24 * 3600000) probleme.push(["#e-datum", "Mehr als ein Jahr im Voraus geht nicht.", "passt"]);
      if (!probleme.length) neu = { titel, ort, notiz, datum, zeit };
    }
    if (probleme.length) { fehlerZeigen(blatt, probleme); return; }
    const liste = eigeneEintraege(art);
    if (alt) {
      neu.id = alt.id;
      S[EIGEN_KEY[art]] = liste.map((e) => (e.id === alt.id ? neu : e));
      sichern(); zu(); zeigeCommunity();
      // Sichtbar und angesagt zugleich: das Band hat role="status", darum ohne zweite Ansage über fokusNach.
      fokusNach(`[data-eintragen="${art}"]`); statusBand("Geändert. Der Eintrag liegt nur auf diesem Gerät.");
      return;
    }
    if (liste.length >= EIGEN_MAX) { zu(); statusBand(`Mehr als ${EIGEN_MAX} Einträge gehen nicht. Lösch zuerst einen.`); return; }
    neu.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    S[EIGEN_KEY[art]] = [...liste, neu];
    sichern(); zu(); zeigeCommunity();
    fokusNach(`[data-eintragen="${art}"]`, "Eingetragen. Der Eintrag liegt nur auf diesem Gerät.");
  };
}
// Packt die fertige Rundenseite in das Feld „Runden“ und stellt Spontan und Treffs daneben.
// SCHLANK (Fertig-Bild 14.11.2026): Die Runden stehen allein, ohne Reiterleiste. Nur wo die Stadt geprüfte Anlaufstellen hat,
// kommt ein zweiter Reiter „Anlaufstellen“ dazu, und darin nur die Abschnitte mit Einträgen. Keine Leerkarte, kein Spontan, keine Treffs, keine
// Community-Zeile: nichts, was ohne Konto ein Versprechen wäre.
// Entscheidung Felix und Laura vom 19.12.2026, Wahl (a): je Stadt nur mit geprüften Einträgen. Geprüft heißt Quelle und Prüfdatum (schuleGueltig),
// nicht veraltet heißt Prüfdatum höchstens ANLAUF_MONATE alt und nicht in der Zukunft (anlaufFrisch, die Listen lassen Ältere still weg). Den
// Bereich gibt es erst ab ANLAUF_MIN solchen Einträgen der Stadt, über Hundeschulen, Tierheime und Tierärzte zusammen gezählt.
const ANLAUF_MIN = 3;
const ANLAUF_MONATE = 12;
const anlaufFrisch = (iso, heute = heuteISO()) => {
  // Grenze ist derselbe Kalendertag ANLAUF_MONATE früher, als Text verglichen (ein Tag wie der 30.02. ordnet sich richtig ein).
  const monate = Number(heute.slice(0, 4)) * 12 + Number(heute.slice(5, 7)) - 1 - ANLAUF_MONATE;
  const grenze = `${String(Math.floor(monate / 12)).padStart(4, "0")}-${String((monate % 12) + 1).padStart(2, "0")}-${heute.slice(8, 10)}`;
  return typeof iso === "string" && iso >= grenze && iso <= heute;
};
const anlaufstellenDa = () => schulenListe().length + tierheimeListe().length + tieraerzteListe().length >= ANLAUF_MIN;
function schlankUmhuellen(m) {
  if (!anlaufstellenDa()) return;
  const reiter = ["runden", "schulen"];
  if (!reiter.includes(S.cReiter)) S.cReiter = "runden";
  const NAMEN = { runden: "Runden", schulen: "Anlaufstellen" };
  const felder = {
    runden: el(`<div class="reiterfeld" role="tabpanel" id="feld-runden" aria-labelledby="reiter-runden"></div>`),
    schulen: el(`<div class="reiterfeld" role="tabpanel" id="feld-schulen" aria-labelledby="reiter-schulen"></div>`),
  };
  while (m.firstChild) felder.runden.appendChild(m.firstChild);
  if (schulenListe().length) felder.schulen.appendChild(schulenSektion());
  if (tierheimeListe().length) felder.schulen.appendChild(tierheimeSektion());
  if (tieraerzteListe().length) felder.schulen.appendChild(tieraerzteSektion());
  const leiste = el(`<div class="reiter" role="tablist" aria-label="Bereiche">` +
    reiter.map((r) => `<button type="button" role="tab" id="reiter-${r}" data-reiter="${r}" aria-controls="feld-${r}"
      aria-selected="${S.cReiter === r}" tabindex="${S.cReiter === r ? 0 : -1}">${NAMEN[r]}</button>`).join("") + `</div>`);
  m.appendChild(leiste);
  for (const r of reiter) { felder[r].hidden = S.cReiter !== r; m.appendChild(felder[r]); }
  leiste.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-reiter]"); if (!b) return;
    setzeCReiter(b.dataset.reiter);
    window.scrollTo(0, 0);
  });
  leiste.addEventListener("keydown", (ev) => {
    const i = reiter.indexOf(document.activeElement && document.activeElement.dataset.reiter);
    if (i < 0) return;
    const ziel = ev.key === "ArrowRight" || ev.key === "End" ? 1 : ev.key === "ArrowLeft" || ev.key === "Home" ? 0 : -1;
    if (ziel < 0) return;
    ev.preventDefault();
    setzeCReiter(reiter[ziel]);
    document.getElementById("reiter-" + reiter[ziel]).focus();
  });
}
// München ohne „kommt später“ (Vorgang 2026-12-20-1723, Fund A5 der Abnahme vom 15.12.2026, Apple 2.1): Spontan und Treffs teilt
// roodle erst mit echten Nachbarn (GEGENUEBER). Bis dahin zeigt die ausgelieferte Fassung (SCHLANK) auch mit Konto keine zwei Reiter,
// die nur sagen, dass andere sie erst in einer späteren Version sehen; die Community sieht in München aus wie außerhalb (schlankUmhuellen).
// Die Altfassung (SCHLANK aus) und die Treffs mit Teilnahme über das Konto (TREFF_TEILNAHME_SICHTBAR) behalten die volle Leiste.
// Der Code beider Reiter bleibt unverändert stehen.
const spontanTreffsReiter = () => GEGENUEBER || !SCHLANK || treffTeilnahmeAn();
function reiterLeerUmhuellen(m) {
  if (!spontanTreffsReiter()) { schlankUmhuellen(m); return; }
  const NAMEN ={ runden: "Runden", spontan: "Spontan", treffs: "Treffs", dogwalker: "Dogwalker", schulen: "Anlaufstellen", ratgeber: "Ratgeber" };
  const felder = {
    ...(DOGWALKER ? { dogwalker: el(`<div class="reiterfeld" role="tabpanel" id="feld-dogwalker" aria-labelledby="reiter-dogwalker"></div>`) } : {}),
    ratgeber: el(`<div class="reiterfeld" role="tabpanel" id="feld-ratgeber" aria-labelledby="reiter-ratgeber"></div>`),
    schulen: el(`<div class="reiterfeld" role="tabpanel" id="feld-schulen" aria-labelledby="reiter-schulen"></div>`),
    runden: el(`<div class="reiterfeld" role="tabpanel" id="feld-runden" aria-labelledby="reiter-runden"></div>`),
    spontan: el(`<div class="reiterfeld" role="tabpanel" id="feld-spontan" aria-labelledby="reiter-spontan"></div>`),
    treffs: el(`<div class="reiterfeld" role="tabpanel" id="feld-treffs" aria-labelledby="reiter-treffs"></div>`),
  };
  while (m.firstChild) felder.runden.appendChild(m.firstChild);
  felder.spontan.appendChild(eigeneSektion("spontan"));
  felder.spontan.appendChild(leererReiter("spontan"));
  // Treffs mit Konto (schema-042): nur mit TREFF_TEILNAHME_SICHTBAR und Anmeldung; sonst entsteht nicht einmal der Platz.
  if (treffTeilnahmeAn()) {
    const platz = el(`<div data-treff-konto></div>`);
    felder.treffs.appendChild(platz);
    window.ROODLE_KONTO.treffs.einsetzen(platz);
  }
  felder.treffs.appendChild(eigeneSektion("treffs"));
  felder.treffs.appendChild(leererReiter("treffs"));
  if (DOGWALKER) felder.dogwalker.appendChild(dogwalkerSektion());
  felder.schulen.appendChild(schulenSektion());
  felder.schulen.appendChild(tierheimeSektion());
  felder.schulen.appendChild(tieraerzteSektion());
  felder.ratgeber.appendChild(ratgeberSektion());
  const leiste = el(`<div class="reiter" data-fest${DOGWALKER ? " data-viele" : ""} role="tablist" aria-label="Community-Bereiche">` +
    C_REITER.map((r) => `<button type="button" role="tab" id="reiter-${r}" data-reiter="${r}" aria-controls="feld-${r}"
      aria-selected="${S.cReiter === r}" tabindex="${S.cReiter === r ? 0 : -1}">${NAMEN[r]}</button>`).join("") + `</div>`);
  m.appendChild(el(`<p class="klein" data-erklaer="community" style="margin:0 0 10px;font-size:.875rem;color:var(--text,#2F2F2F)">${COMMUNITY_ZEILE}</p>`));
  // data-fest an der Leiste oben: Die Kategorien bleiben beim Scrollen oben stehen (Laura, 14.11.2026; Regel in style.css).
  // Nur diese volle Leiste (mit Konto in 1.1, in der Altfassung) und die mit Gegenüber; die schlanke Leiste ohne Konto bleibt im Fluss.
  m.appendChild(leiste);
  for (const r of C_REITER) { felder[r].hidden = S.cReiter !== r; m.appendChild(felder[r]); }
  leiste.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-reiter]"); if (!b) return;
    setzeCReiter(b.dataset.reiter);
    window.scrollTo(0, 0);
  });
  leiste.addEventListener("keydown", (ev) => {
    const i = C_REITER.indexOf(document.activeElement && document.activeElement.dataset.reiter);
    if (i < 0) return;
    const ziel = ev.key === "ArrowRight" ? (i + 1) % C_REITER.length
      : ev.key === "ArrowLeft" ? (i + C_REITER.length - 1) % C_REITER.length
      : ev.key === "Home" ? 0 : ev.key === "End" ? C_REITER.length - 1 : -1;
    if (ziel < 0) return;
    ev.preventDefault();
    setzeCReiter(C_REITER[ziel]);
    document.getElementById("reiter-" + C_REITER[ziel]).focus();
  });
}

// ---------- Dogwalker ----------
// Laura/Felix, 18.10.2026. Ein Dogwalker ist ein Mensch ohne Hund, der fremde Hunde ausführt; ob gegen
// Bezahlung oder nicht, gibt die App nicht vor. Hundebesitzer tragen ein, wann sie jemanden brauchen
// (Tage, Zeitfenster, eine Zeile), und sehen die Dogwalker ihrer Stadt, deren Zeiten passen. Ohne Server
// kommen die Dogwalker aus `window.DOGWALKER_LISTE`, einer Quelle, die es heute nicht gibt: die Liste
// bleibt leer, und die App sagt das, statt jemanden zu erfinden. Keine Bewertung, keine Rangfolge, keine
// Zahl: die Treffer stehen alphabetisch. Hier steht auch der Satz, dass roodle nur den Kontakt vermittelt.
const dwGueltig = (d) => !!d && typeof d === "object" && typeof d.name === "string" && !!d.name.trim()
  && !!STAEDTE[d.stadt] && Array.isArray(d.tage) && Array.isArray(d.zeiten);
const dwQuelle = () => (typeof window !== "undefined" && Array.isArray(window.DOGWALKER_LISTE) ? window.DOGWALKER_LISTE : [])
  .filter((d) => dwGueltig(d) && d.stadt === S.stadt);
// Passt, wenn mindestens ein Tag UND mindestens ein Zeitfenster übereinstimmen; „flexibel“ passt zu jedem Fenster.
const dwPasst = (d, g) => d.tage.some((t) => g.tage.includes(t))
  && (d.zeiten.includes("flexibel") || g.zeiten.includes("flexibel") || d.zeiten.some((z) => g.zeiten.includes(z)));
const dwTreffer = (g) => dwQuelle().filter((d) => dwPasst(d, g)).sort((a, b) => a.name.localeCompare(b.name, "de"));
const dwNamen = (liste, schluessel) => schluessel.map((k) => (liste.find((x) => x[0] === k) || [k, k])[1]).join(", ");
const DW_HINWEIS = `${MARKE} vermittelt nur den Kontakt. Wer einen fremden Hund betreut und was dabei abgesprochen wird, klärt ihr unter euch.`;
function dogwalkerSektion() {
  const sek = el(`<section data-dogwalker style="margin-bottom:13px"></section>`);
  const kopf = `<h2 class="caps">Dogwalker gesucht</h2>
    <p class="klein" style="margin:3px 0 0">Trag ein, wann du jemanden brauchst. Gezeigt werden Dogwalker aus ${esc(stadtName())}, die sich selbst eingetragen haben.</p>`;
  if (nurDogwalker()) {
    sek.innerHTML = kopf + `<div class="card" data-dw-eigen style="padding:14px;margin-top:9px">
      <p class="disp" style="margin:0;font-size:1rem">Du bist als Dogwalker eingetragen.</p>
      <p class="klein" style="margin:5px 0 0">Das Gesuch ist für Menschen mit Hund. Dein Eintrag steht unter Profil; sichtbar wird er für andere erst mit echten Nachbarn.</p></div>
      <p class="klein" style="margin:9px 0 0">${DW_HINWEIS}</p>`;
    return sek;
  }
  const g = S.dwGesuch;
  sek.innerHTML = kopf + `<div class="card" style="padding:14px;margin-top:9px">
    <div class="feld"><label>An welchen Tagen?</label>${chipGruppe("dwtage", TAGE, g ? g.tage : [])}</div>
    <div class="feld"><label>Zu welcher Zeit?</label>${chipGruppe("dwzeiten", ZEITEN, g ? g.zeiten : [])}</div>
    <div class="feld"><label for="dw-text">Noch etwas? <span class="optional">(optional)</span></label>
      <input id="dw-text" maxlength="100" value="${esc(g ? g.text : "")}" placeholder="z. B. ein ruhiger Hund, zweimal pro Woche"></div>
    <p class="fehler" data-dw-fehler role="alert" style="display:none"></p>
    <button type="button" class="btn btn-sun" id="dw-suchen" style="width:100%">Dogwalker anzeigen</button>
    ${g ? `<button type="button" class="btn btn-ghost" id="dw-weg" style="width:100%;margin-top:8px">Gesuch zurücknehmen</button>` : ""}
    <p class="klein" style="margin:8px 0 0">Das Gesuch bleibt auf diesem Gerät. ${MARKE} sendet es nirgendwohin.</p></div>
    <div data-dw-ergebnis aria-live="polite" style="margin-top:9px"></div>
    <p class="klein" style="margin:9px 0 0">${DW_HINWEIS}</p>`;
  chipsVerdrahten(sek, ["dwtage", "dwzeiten"]);
  const zeigeErgebnis = (gesuch) => {
    const box = sek.querySelector("[data-dw-ergebnis]");
    const treffer = dwTreffer(gesuch);
    if (!treffer.length) {
      box.innerHTML = `<div class="card" data-dw-leer style="padding:14px">
        <p class="disp" style="margin:0;font-size:1rem">${dwQuelle().length
          ? "Zu diesen Zeiten ist gerade niemand eingetragen."
          : `In ${esc(stadtName())} hat sich noch niemand als Dogwalker eingetragen.`}</p>
        <p class="klein" style="margin:5px 0 0">${MARKE} zeigt nur Menschen, die es gibt, und erfindet keine. Das Gesuch bleibt gespeichert.</p></div>`;
      return;
    }
    box.innerHTML = treffer.map((d) => `<article class="card" data-dw-treffer style="padding:14px;margin-bottom:9px">
      <p class="disp" style="margin:0;font-size:1rem">${esc(d.name)}</p>
      ${d.bio ? `<p style="margin:4px 0 0">${esc(String(d.bio).slice(0, 200))}</p>` : ""}
      <p class="klein" style="margin:5px 0 0">${esc(dwNamen(TAGE, dwListe(d.tage, TAGE_KEYS)))} · ${esc(dwNamen(ZEITEN, dwListe(d.zeiten, ZEITEN_KEYS)))}</p></article>`).join("");
  };
  sek.querySelector("#dw-suchen").onclick = () => {
    const tage = chipsLesen(sek, "dwtage"), zeiten = chipsLesen(sek, "dwzeiten");
    const f = sek.querySelector("[data-dw-fehler]");
    if (!tage.length || !zeiten.length) {
      f.style.display = ""; f.textContent = "Wähl mindestens einen Tag und eine Zeit.";
      return;
    }
    f.style.display = "none"; f.textContent = "";
    S.dwGesuch = { tage, zeiten, text: sek.querySelector("#dw-text").value.trim().slice(0, 100) };
    sichern();
    zeigeErgebnis(S.dwGesuch);
    // Der Knopf zum Zurücknehmen erscheint erst jetzt: neu zeichnen wäre falsch, es löschte das Ergebnis.
    if (!sek.querySelector("#dw-weg")) {
      const w = el(`<button type="button" class="btn btn-ghost" id="dw-weg" style="width:100%;margin-top:8px">Gesuch zurücknehmen</button>`);
      sek.querySelector("#dw-suchen").after(w);
      w.onclick = weg;
    }
  };
  const weg = () => {
    S.dwGesuch = null; sichern();
    const feld = document.getElementById("feld-dogwalker");
    if (feld) { feld.innerHTML = ""; feld.appendChild(dogwalkerSektion()); }
    fokusNach("#dw-suchen", "Gesuch zurückgenommen.");
  };
  const w0 = sek.querySelector("#dw-weg"); if (w0) w0.onclick = weg;
  if (g) zeigeErgebnis(g);
  return sek;
}

// Anmeldung ohne Hund: eine Seite, kein Hundeformular. Pflicht sind Vorname, Alter (ab 18), Stadt und ein
// Satz über dich; Foto und Zeiten sind freiwillig. Das Profil bleibt auf diesem Gerät.
function zeigeDogwalkerAnmeldung(entwurf = {}) {
  const m = $("main");
  document.body.classList.remove("deck-fest", "auf-start");
  document.body.classList.remove("reiter-titel"); const t = $("#seitentitel"); if (t) t.textContent = "Dogwalker anmelden";
  if (obListener) obListener.abort();
  obListener = new AbortController();
  window.scrollTo({ top: 0, behavior: "instant" });
  $("nav.leiste").style.display = "none";
  $("#kopfrechts").textContent = "";
  const bearbeiten = !!entwurf._bearbeiten;
  const stadt0 = STAEDTE[entwurf.stadt] ? entwurf.stadt : S.stadt;
  const staedte = stadtKeys().sort((a, b) => STAEDTE[a].name.localeCompare(STAEDTE[b].name, "de"));
  let foto = entwurf.foto || null;
  m.innerHTML = `<div class="ob-schritt" data-dw-anmeldung>
    <h2 class="disp" style="font-size:1.625rem;margin:0 0 2px">${bearbeiten ? "Dein Dogwalker-Profil." : "Dogwalker, ohne Hund."}</h2>
    <p class="klein" style="margin:0 0 18px">${bearbeiten ? "Ändere, was du möchtest. Alles andere bleibt, wie es ist."
      : "Du brauchst keinen Hund. Dein Profil bleibt auf diesem Gerät; für andere sichtbar wird es erst mit echten Nachbarn."}</p>
    <div class="feld"><label for="dw-name">Wie heißt du? ${PFLICHT}</label>
      <input id="dw-name" aria-required="true" maxlength="30" value="${esc(entwurf.name || "")}" placeholder="Dein Vorname reicht"></div>
    <div class="feld"><label for="dw-geburt">Dein Geburtsdatum ${PFLICHT}</label>
      <input type="date" id="dw-geburt" aria-required="true" min="${geburtVor(HALTER_ALTER_MAX + 1)}" max="${geburtVor(HALTER_ALTER_MIN)}" value="${halterGeburtGilt(entwurf.halterGeburt) ? esc(entwurf.halterGeburt) : ""}"></div>
    <div class="feld"><label for="dw-stadt">Deine Stadt ${PFLICHT}</label>
      <select id="dw-stadt" aria-required="true">${staedte.map((k) => `<option value="${esc(k)}"${k === stadt0 ? " selected" : ""}>${esc(STAEDTE[k].name)}</option>`).join("")}</select></div>
    <div class="feld"><label for="dw-bio">Kurz gesagt: Wer bist du? ${PFLICHT}</label>
      <input id="dw-bio" aria-required="true" maxlength="200" value="${esc(entwurf.bio || "")}" placeholder="z. B. Ich gehe gern lange Runden und mag große Hunde."></div>
    <div class="feld"><label for="dw-foto">Ein Foto von dir <span class="optional">(freiwillig)</span></label>
      <input type="file" id="dw-foto" accept="image/*" class="datei-echt">
      <label for="dw-foto" class="datei-knopf">${foto ? "Anderes Foto wählen" : "Foto auswählen"}</label>
      <div id="dw-foto-vorschau" style="margin-top:6px">${foto ? '<img src="' + esc(foto) + '" alt="Dein Foto" style="width:56px;height:56px;border-radius:50%;object-fit:cover">' : ""}</div></div>
    <div class="feld"><label>An welchen Tagen hast du Zeit? <span class="optional">(freiwillig)</span></label>${chipGruppe("dwtage", TAGE, entwurf.tage || [])}</div>
    <div class="feld"><label>Zu welcher Zeit? <span class="optional">(freiwillig)</span></label>${chipGruppe("dwzeiten", ZEITEN, entwurf.zeiten || [])}</div>
    <p class="fehler" id="f-fehler" role="alert" style="display:none"></p>
    <div class="aktionen">
      <button class="btn btn-ghost" id="dw-zurueck">${bearbeiten ? "Abbrechen" : "Zurück"}</button>
      <button class="btn btn-sun" id="dw-fertig">${bearbeiten ? "Speichern" : "Als Dogwalker anmelden"}</button>
    </div>
    <p class="klein" style="margin:12px 0 0">${DW_HINWEIS} ${MARKE} ist ab 18.</p>
  </div>`;
  chipsVerdrahten(m, ["dwtage", "dwzeiten"]);
  fotoFeld("#dw-foto", "#dw-foto-vorschau", (d) => { foto = d; }, "50%");
  $("#dw-zurueck").onclick = () => {
    if (bearbeiten) { S.tab = "profil"; sichern(); starteApp(); } else zeigeOnboarding(0);
  };
  m.addEventListener("input", (e) => fehlerRaeumen(e.target), { signal: obListener.signal });
  $("#dw-fertig").onclick = () => {
    const name = $("#dw-name").value.trim();
    const halterGeburt = $("#dw-geburt").value;
    const halterAlter = halterAlterAus(halterGeburt);
    const bio = $("#dw-bio").value.trim();
    const probleme = [];
    if (!name) probleme.push(["#dw-name", "dein Vorname"]);
    const gebProblem = halterGeburtProblem(halterGeburt);
    if (gebProblem) probleme.push(["#dw-geburt", ...gebProblem]);
    if (!bio) probleme.push(["#dw-bio", "ein Satz über dich"]);
    if (probleme.length) { fehlerZeigen(m, probleme); return; }
    const zielStadt = STAEDTE[$("#dw-stadt").value] ? $("#dw-stadt").value : STADT_STANDARD;
    S.dogwalker = { name, halterAlter, halterGeburt, bio: bio.slice(0, 200), foto, tage: chipsLesen(m, "dwtage"), zeiten: chipsLesen(m, "dwzeiten") };
    // Mit Hundeprofil bleibt die Stadt des Profils; ohne eines gilt die hier gewählte.
    if (!S.profil) S.stadt = zielStadt;
    else if (zielStadt !== S.stadt) stadtWechseln(zielStadt);
    sichern();
    starteApp();
  };
}

// Das Profil eines Menschen ohne Hund: die eigene Karte, eine Zeile zu Tagen und Zeiten, Bearbeiten.
function zeigeDogwalkerProfil() {
  const m = $("main");
  $("#kopfrechts").textContent = "";
  const d = S.dogwalker;
  m.innerHTML = "";
  m.appendChild(el(`<section class="card" data-dw-profil style="margin-bottom:13px;padding:15px">
    <div style="display:flex;gap:12px;align-items:center">
      ${d.foto ? `<img src="${esc(d.foto)}" alt="" style="width:64px;height:64px;border-radius:50%;object-fit:cover">`
        : `<span class="zfoto zleer" aria-hidden="true" style="width:64px;height:64px;border-radius:50%;display:grid;place-items:center;background:var(--sun-tint)">${PFOTE_SVG}</span>`}
      <div><h2 class="disp" style="margin:0;font-size:1.1875rem">${esc(d.name)} (${d.halterAlter})</h2>
        <p class="klein" style="margin:2px 0 0">Dogwalker · ${esc(stadtName())}</p></div></div>
    <p style="margin:10px 0 0">${esc(d.bio)}</p>
    <p class="klein" style="margin:8px 0 0">${d.tage.length || d.zeiten.length
      ? `${esc(dwNamen(TAGE, d.tage) || "Tage offen")} · ${esc(dwNamen(ZEITEN, d.zeiten) || "Zeiten offen")}` : "Tage und Zeiten sind nicht angegeben."}</p>
    <button type="button" class="btn btn-ghost" id="dw-bearbeiten" style="width:100%;margin-top:12px">Profil bearbeiten</button></section>`));
  m.appendChild(el(`<p class="klein" style="margin:0 0 13px">Dein Eintrag bleibt auf diesem Gerät. Andere sehen ihn erst, wenn es echte Nachbarn gibt. ${DW_HINWEIS}</p>`));
  $("#dw-bearbeiten").onclick = () => zeigeDogwalkerAnmeldung({ ...d, stadt: S.stadt, _bearbeiten: true });
  const ende = el(`<section class="card" style="padding:4px 16px;margin-top:26px"><button type="button" class="zeile" style="width:100%;background:none;border:0;font-family:inherit;text-align:left;cursor:pointer;color:inherit"><div class="t"><b>Alles zurücksetzen</b><span>Dogwalker-Profil und Gesuch löschen · nur auf diesem Gerät</span></div><span aria-hidden="true">›</span></button></section>`);
  ende.querySelector("button").onclick = () => {
    if (!confirm("Wirklich alles löschen? Das betrifft nur dieses Gerät.")) return;
    localStorage.removeItem("roodle-app"); entwurfLoeschen(); location.reload();
  };
  m.appendChild(ende);
}

// ---------- Highlights der Route ----------
// Felix, 19.10.2026: „bei den gassirunden sollen unbedingt die highlights der route angezeigt werden … nur echte angaben“.
// Die Einträge stehen von Hand gepflegt in assets/highlights.js (Stadt, Runde, Name, Art, Lage als Breite und Länge, https-Webseite,
// Quelle, Prüfdatum, optional ein Satz zu Hunden, den die Quelle selbst sagt). Die App prüft jeden Eintrag beim Anzeigen
// noch einmal: ein Feld fehlt, die Art ist unbekannt, oder der Punkt liegt mehr als HL_MAX_ABSTAND_M von der Linie der
// Runde entfernt, dann wird er nicht gezeigt. Höchstens HL_MAX je Runde, gewählt nach Nähe zur Linie. Hat eine Runde keinen
// gültigen Eintrag, steht dort gar nichts: kein Kasten, kein Platzhalter. Keine Fotos, keine Zahl, kein Punkt fürs Besuchen.
const HL_ARTEN = { aussicht: "Aussichtspunkt", wiese: "Hundewiese", wasser: "Wasserstelle", denkmal: "Denkmal",
  einkehr: "Einkehr", natur: "Naturdenkmal", bauwerk: "Bauwerk" };
const HL_MAX_ABSTAND_M = 60;
const HL_MAX = 5;
const hlGueltig = (h) => !!h && typeof h === "object"
  && ["runde", "name", "quelle"].every((k) => typeof h[k] === "string" && h[k].trim())
  && !!STAEDTE[h.stadt]
  && Object.prototype.hasOwnProperty.call(HL_ARTEN, h.art)
  && Number.isFinite(h.lat) && Number.isFinite(h.lon) && Math.abs(h.lat) <= 90 && Math.abs(h.lon) <= 180
  && typeof h.web === "string" && /^https:\/\/[^\s"<>]+$/.test(h.web)
  && typeof h.geprueft === "string" && /^\d{4}-\d{2}-\d{2}$/.test(h.geprueft)
  && (h.hund === undefined || (typeof h.hund === "string" && !!h.hund.trim()));
// Kürzester Abstand eines Punktes zur Linie (Meter, auf ebener Näherung) und die Stelle auf der Linie als Anteil 0 bis 1.
function hlAbstand(punkte, lat, lon) {
  if (!Array.isArray(punkte) || punkte.length < 2) return null;
  const kx = 111320 * Math.cos(lat * Math.PI / 180), ky = 110540;
  let best = Infinity, bestPos = 0, lauf = 0;
  for (let i = 1; i < punkte.length; i++) {
    const a = punkte[i - 1], b = punkte[i];
    if (!Array.isArray(a) || !Array.isArray(b) || ![a[0], a[1], b[0], b[1]].every(Number.isFinite)) return null;
    const ax = (a[1] - lon) * kx, ay = (a[0] - lat) * ky, bx = (b[1] - lon) * kx, by = (b[0] - lat) * ky;
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy, seg = Math.sqrt(l2);
    const t = l2 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / l2)) : 0;
    const d = Math.hypot(ax + t * dx, ay + t * dy);
    if (d < best) { best = d; bestPos = lauf + t * seg; }
    lauf += seg;
  }
  return lauf > 0 ? { meter: best, anteil: bestPos / lauf } : null;
}
function hlListe(r) {
  // Eine Lieblingsroute einer anderen Stadt (Vorgang 2026-12-13-1346): die Highlights stehen je Stadt, darum zeigt sie keine statt fremder.
  if (r && r._stadt && r._stadt !== S.stadt) return [];
  const d = (typeof window !== "undefined" && window.HIGHLIGHTS) || {};
  return (Array.isArray(d.eintraege) ? d.eintraege : [])
    .filter((h) => hlGueltig(h) && h.stadt === S.stadt && h.runde === (r && r.key))
    .map((h) => ({ h, a: hlAbstand(r.punkte, h.lat, h.lon) }))
    .filter((x) => x.a && x.a.meter <= HL_MAX_ABSTAND_M)
    .sort((x, y) => x.a.meter - y.a.meter)
    .slice(0, HL_MAX)
    .sort((x, y) => x.a.anteil - y.a.anteil);
}
function highlightsBlock(r) {
  const liste = hlListe(r);
  if (!liste.length) return "";
  const wo = (an) => an < 0.1 ? "am Start" : an > 0.9 ? "am Ende der Route" : an < 1 / 3 ? "im ersten Drittel" : an < 2 / 3 ? "auf halber Strecke" : "im letzten Drittel";
  const ab = (m) => m < 10 ? "direkt an der Route" : `etwa ${Math.round(m / 10) * 10} m neben der Route`;
  // Die Quelle steht einmal unter der Liste; weichen Quelle oder Prüfdatum ab, steht jede Angabe einmal dort.
  const quellen = [...new Set(liste.map(({ h }) => `${h.quelle}, geprüft am ${datumDe(h.geprueft)}`))];
  return `<div data-highlights style="margin:11px 0 0">
    <p class="caps" style="margin:0 0 5px">Highlights an der Route</p>
    ${liste.map(({ h, a }) => `<article data-highlight style="margin:0 0 11px">
      <p style="margin:0;font-size:0.9375rem"><b><a href="${esc(h.web)}" target="_blank" rel="noopener" data-highlight-quelle aria-label="${esc(h.quelle)} zu ${esc(h.name)}" style="color:var(--ink)">${esc(h.name)}</a></b> <span class="chip" style="pointer-events:none;font-size:0.75rem;padding:2px 8px;min-height:0">${esc(HL_ARTEN[h.art])}</span></p>
      <p class="klein" style="margin:2px 0 0">${esc(ab(a.meter))}, ${esc(wo(a.anteil))}</p>
      ${h.hund ? `<p class="klein" style="margin:2px 0 0"><b>Hunde:</b> ${esc(h.hund)}</p>` : ""}
    </article>`).join("")}
    <p class="klein" style="margin:0" data-highlights-quelle>Quelle: ${quellen.map(esc).join("; ")}.</p>
    <p class="klein" style="margin:2px 0 0">Nur Angaben mit Quelle. Die Lage ist aus dem Kartenpunkt berechnet, Schilder vor Ort gelten.</p>
  </div>`;
}

// ---------- Leinenregel mit Quelle (Vorgang 2026-11-22-0213) ----------
// Eine Zeile unter „Mehr zur Runde“: „amtlich belegt“ oder „nicht amtlich belegt, Empfehlung Leine“, darunter die Quellen mit
// Abrufdatum, jede antippbar (öffnet den Browser). Nur Runden mit `leine` und mindestens einer gültigen Quelle zeigen etwas; heute
// sind das die Münchner Runden und die nachgefüllten Runden der dünnen Städte (runden-bauen.mjs --nachfuellen). Sagt der Hinweis der Runde schon, dass keine amtliche Regel gefunden wurde, steht der Satz dazu nicht
// ein zweites Mal da.
const LEINE_LUECKE_IM_HINWEIS = /fanden wir nicht|keine amtliche Regel gefunden|nicht amtlich belegt/;
const leineQuelleGueltig = (q) => !!q && typeof q === "object" && typeof q.titel === "string" && q.titel.trim()
  && typeof q.url === "string" && /^https:\/\/[^\s/]+\.[a-z]{2,}(\/\S*)?$/i.test(q.url)
  && typeof q.abgerufen === "string" && /^\d{2}\.\d{2}\.\d{4}$/.test(q.abgerufen) && typeof q.amtlich === "boolean";
// Zeigt die Karte „Leinenregel: amtlich belegt“? Dieselbe Bedingung wie in leineBlock: `leine` gleich „amtlich“ und mindestens eine
// gültige Quelle. Daran hängt auch der Satz „Ortskenntnis, keine amtliche Auskunft“ unter „Gut zu wissen“ (Vorgang 2026-11-22-2259):
// Er steht nur, wo die Karte nicht „amtlich belegt“ sagt, also auch bei jeder Runde ohne `leine` (alle Städte außer München und den
// nachgefüllten Runden).
function leineAmtlichBelegt(r) {
  return !!r && r.leine === "amtlich" && (Array.isArray(r.quellen) ? r.quellen : []).some(leineQuelleGueltig);
}
// Prüfdatum der Leinenregel (Vorgang 2026-12-01-0000): das jüngste Abrufdatum unter den gültigen Quellen der Runde, als TT.MM.JJJJ,
// sonst leer. Nachgefüllte Runden bekommen keines: Dort wurde keine Leinenregel nachgeschlagen (siehe lueckeSatz), ihr Abrufdatum ist
// der Stand der Fläche in OpenStreetMap, keine Prüfung einer Regel. Ein Datum, das nicht existiert (31.02.), zählt nicht. Gerechnet
// nur mit Zahlen, ohne Date: Hier entsteht kein Tagesdatum der Uhr (Wächter datumStellen in tageslimit-messen.mjs). Der Wächter
// „Leinenregel mit Prüfdatum, nicht älter als zwölf Monate“ (qa-lauf.mjs) hält die Daten frisch.
function leinePruefdatum(r) {
  if (!r || r.nachgefuellt || (r.leine !== "amtlich" && r.leine !== "empfehlung")) return "";
  let best = "", bestWert = -1;
  for (const q of (Array.isArray(r.quellen) ? r.quellen : []).filter(leineQuelleGueltig)) {
    const [t, m, j] = q.abgerufen.split(".").map(Number);
    const schalt = j % 4 === 0 && (j % 100 !== 0 || j % 400 === 0);
    const tage = [31, schalt ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
    if (!tage || t < 1 || t > tage) continue;
    const wert = j * 10000 + m * 100 + t;
    if (wert > bestWert) { bestWert = wert; best = q.abgerufen; }
  }
  return best;
}
function leineBlock(r) {
  if (!r || (r.leine !== "amtlich" && r.leine !== "empfehlung")) return "";
  const quellen = (Array.isArray(r.quellen) ? r.quellen : []).filter(leineQuelleGueltig);
  if (!quellen.length) return "";
  const amtlich = leineAmtlichBelegt(r);
  const geprueft = leinePruefdatum(r);
  const luecke =!amtlich && !LEINE_LUECKE_IM_HINWEIS.test(r.hinweis || "");
  // Auf Englisch übersetzt der Block selbst (Wörterbuch über uebersetze), statt sich allein auf den Übersetzer am Bildschirm zu
  // verlassen, der den zugeklappten Block in der Rundenkarte nicht verlässlich erreichte (Prüflauf 22.11.2026).
  const t = (s) => (EN && window.ROODLE_SPRACHE ? window.ROODLE_SPRACHE.uebersetze(s) : s);
  const klammer = (q) => EN ? `(${q.amtlich ? "official" : "not official"}, retrieved ${q.abgerufen})`
    : `(${q.amtlich ? "amtlich" : "nicht amtlich"}, abgerufen ${q.abgerufen})`;
  const stufe = EN ? (amtlich ? "officially confirmed" : "not officially confirmed, leash recommended")
    : (amtlich ? "amtlich belegt" : "nicht amtlich belegt, Empfehlung Leine");
  // Nachgefüllte Runden der dünnen Städte (Vorgang 2026-11-22-0656, `nachgefuellt` aus runden-bauen.mjs --nachfuellen): Dort wurde
  // keine Regel nachgeschlagen, und nicht jede Stadt hat eine Hundeverordnung. Der Satz sagt deshalb nur, was stimmt.
  const lueckeSatz = r.nachgefuellt
    ? (EN ? "We have not looked up an official leash rule for this area. Signs on site and the city's rules apply."
      : "Eine amtliche Leinenregel für diese Fläche haben wir nicht nachgeschlagen. Vor Ort gelten die Schilder und die Regeln der Stadt.")
    : EN ? "We found no leash rule of its own for this park. The city's general dog ordinance applies."
    : "Eine eigene Leinenregel für diesen Park fanden wir nicht. Es gilt die allgemeine Hundeverordnung der Stadt.";
  return `<div data-leine="${amtlich ? "amtlich" : "empfehlung"}" style="margin:9px 0 0;font-size:0.7812rem">
    <p style="margin:0"><b>${EN ? "Leash rule:" : "Leinenregel:"}</b> <span data-leine-stufe>${stufe}</span>${geprueft ? ` <span class="klein" data-leine-geprueft="${esc(geprueft)}">(${EN ? "checked on" : "geprüft am"} ${esc(geprueft)})</span>` : ""}</p>
    ${luecke ? `<p class="klein" data-leine-luecke style="margin:3px 0 0">${esc(lueckeSatz)}</p>` : ""}
    <ul data-leine-quellen style="margin:4px 0 0;padding-left:18px">
      ${quellen.map((q) => `<li data-leine-quelle style="margin:2px 0 0"><a href="${esc(q.url)}" target="_blank" rel="noopener" style="color:var(--ink)">${esc(t(q.titel))}</a> <span class="klein">${esc(klammer(q))}</span></li>`).join("")}
    </ul>
  </div>`;
}
// Leinenquelle außerhalb Münchens (Vorgang 2026-12-02-0735, Roadmap „Quellenangabe je Runde auch außerhalb Münchens“): Jede Runde
// einer Stadtdatei trägt `leineQuelle` („belegt“ oder „unbekannt“) und `leineQuellen`. Unter „Mehr zur Runde“ steht dann genau eine
// Zeile: „Leinenregel: Quelle belegt“ mit den Quellen samt Abrufdatum, oder „Leinenregel: Quelle unbekannt, bitte vor Ort auf
// Schilder achten“. „belegt“ zeigt die App nur mit mindestens einer gültigen Quelle, die nicht auf OpenStreetMap zeigt (die nennt
// Weg und Fläche, keine Leinenregel); sonst „unbekannt“. Die Münchner Runden tragen das Feld nicht und behalten leineBlock. Englisch
// über das Wörterbuch (www/sprache-en-5.js), aufgerufen wie in leineBlock, weil der Aufklapper zu ist.
const LEINE_HERKUNFT_SATZ = { belegt: "Quelle belegt", unbekannt: "Quelle unbekannt, bitte vor Ort auf Schilder achten" };
const leineHerkunftQuelleGueltig = (q) => !!q && typeof q === "object" && typeof q.titel === "string" && !!q.titel.trim()
  && typeof q.url === "string" && /^https:\/\/[^\s/]+\.[a-z]{2,}(\/\S*)?$/i.test(q.url)
  && !/^https:\/\/([a-z0-9-]+\.)*openstreetmap\.org(\/|$)/i.test(q.url)
  && typeof q.abgerufen === "string" && /^\d{2}\.\d{2}\.\d{4}$/.test(q.abgerufen);
function leineHerkunftBlock(r) {
  if (!r || !("leineQuelle" in r)) return "";
  const quellen = r.leineQuelle === "belegt" && Array.isArray(r.leineQuellen) ? r.leineQuellen.filter(leineHerkunftQuelleGueltig) : [];
  const stufe = quellen.length ? "belegt" : "unbekannt";
  const t = (s) => (EN && window.ROODLE_SPRACHE ? window.ROODLE_SPRACHE.uebersetze(s) : s);
  return `<div data-leine-herkunft="${stufe}" style="margin:9px 0 0;font-size:0.7812rem">
    <p style="margin:0"><b>${esc(t("Leinenregel:"))}</b> <span data-leine-herkunft-satz>${esc(t(LEINE_HERKUNFT_SATZ[stufe]))}</span></p>
    ${quellen.length ? `<ul data-leine-herkunft-quellen style="margin:4px 0 0;padding-left:18px">
      ${quellen.map((q) => `<li data-leine-herkunft-quelle style="margin:2px 0 0"><a href="${esc(q.url)}" target="_blank" rel="noopener" style="color:var(--ink)">${esc(t(q.titel))}</a> <span class="klein">(${EN ? "retrieved" : "abgerufen"} ${esc(q.abgerufen)})</span></li>`).join("")}
    </ul>` : ""}
  </div>`;
}
// Ungeklärte Regel für Hunde (Vorgang 2026-12-05-1429, Roadmap „Ungeklärtes Hundeverbot in der App sagen“): Berührt eine Runde eine
// Anlage, die data/hundeverbot-sperrliste.json als „ungeklärt“ führt, steht in ihrer Karte sichtbar (nicht im Aufklapper) ein ruhiger
// Satz: kein Verbot, keine Erlaubnis, nur dass es nicht geklärt ist. Welche Runden das sind, rechnet scripts/hundeverbot-sperre.mjs aus
// und schreibt es nach assets/hundeverbot-hinweis.js (window.HUNDEVERBOT_HINWEIS, nach Stadt und Kennung); die App erfindet nichts dazu.
// Englisch über das Wörterbuch (www/sprache-en-5.js). Geprüft in „Runden-Stapel: Pfeil blättert …“ (jede betroffene Runde, DE und EN).
const HUNDEVERBOT_UNGEKLAERT_SATZ = "Ob Hunde hier erlaubt sind, ist nicht geklärt, bitte die Schilder am Eingang beachten.";
function hundeverbotUngeklaert(stadt, key) {
  const d = (typeof window !== "undefined" && window.HUNDEVERBOT_HINWEIS) || {};
  return (Array.isArray(d.runden) ? d.runden : []).find((x) => x && x.stadt === stadt && x.key === key) || null;
}
function hundeverbotHinweisBlock(r) {
  if (!r || !hundeverbotUngeklaert(r._stadt || S.stadt, r.key)) return "";
  const satz = EN && window.ROODLE_SPRACHE ? window.ROODLE_SPRACHE.uebersetze(HUNDEVERBOT_UNGEKLAERT_SATZ) : HUNDEVERBOT_UNGEKLAERT_SATZ;
  return `<p data-hundeverbot-ungeklaert style="margin:4px 0 0;font-size:0.8438rem">${esc(satz)}</p>`;
}
// Fehler an einer Runde melden (Vorgang 2026-12-05-1655, Roadmap „Fehler an einer Runde melden“): die letzte Zeile jeder Rundenkarte
// ist ein ruhiger Textlink, der einen Mail-Entwurf an SUPPORT_KONTAKT öffnet, wie „Feedback geben“ im Profil. Im Betreff stehen nur
// Stadt und Rundenname (der Name, wie die Karte ihn zeigt), im Text nur ein leerer Rahmen; kein Standort, keine Koordinaten, keine
// Version, kein Gerät. Die App sendet und speichert nichts, gesendet wird erst in der Mail-App. Die Adresse steht daneben als Text, weil
// ein Mail-Link ohne eingerichtete Mail-App nichts öffnet. Englisch: Linktext über das Wörterbuch (www/sprache-en-5.js), Betreff und
// Text hier. Geprüft in „Runden-Stapel: Pfeil blättert …“ über jede Runde jeder Stadt (scripts/runde-melden.mjs).
const RUNDE_MELDEN_SATZ = "Stimmt hier etwas nicht?";
const RUNDE_MELDEN_TEXT = "Was stimmt hier nicht? Zum Beispiel Hundeverbot, gesperrter Weg oder falsche Leinenangabe.";
const RUNDE_MELDEN_TEXT_EN = "What is wrong here? For example a dog ban, a closed path or wrong leash information.";
function rundeMeldenMailto(adresse, stadt, runde, en) {
  const betreff = `${MARKE} ${en ? "walk" : "Runde"}: ${stadt}, ${runde}`;
  const text = `${en ? RUNDE_MELDEN_TEXT_EN : RUNDE_MELDEN_TEXT}\n\n`;
  return `mailto:${adresse}?subject=${encodeURIComponent(betreff)}&body=${encodeURIComponent(text)}`;
}
function rundeMeldenBlock(r) {
  if (!r || !r.name || !SUPPORT_KONTAKT) return "";
  const satz = EN && window.ROODLE_SPRACHE ? window.ROODLE_SPRACHE.uebersetze(RUNDE_MELDEN_SATZ) : RUNDE_MELDEN_SATZ;
  return `<p class="klein" data-runde-melden style="margin:10px 0 0"><a href="${esc(rundeMeldenMailto(SUPPORT_KONTAKT, r._stadtName || stadtName(), r.name, EN))}" data-runde-melden-link style="color:var(--ink)">${esc(satz)}</a> · <span data-runde-melden-adresse>${esc(SUPPORT_KONTAKT)}</span></p>`;
}
// Runde weitergeben (Vorgang 2026-12-12-2316, Roadmap „Runde weitergeben“ unter „Vom Autoflow ergänzt“): Ein Knopf in der Rundenkarte gibt
// Name, Viertel und Stadt, Länge, Dauer, den Hinweis zur Runde und die Leinenregel als Text an das Teilen-Blatt des Geräts
// (navigator.share der Web-Ansicht, kein Plugin, kein Paket). Fehlt das Teilen-Blatt oder lehnt es ab, legt die App den Text in die
// Zwischenablage und sagt es. Bricht man das Blatt ab, passiert nichts. Kein Standort, keine Koordinaten, keine Anfrage ins Netz; als
// einzige Adresse steht roodle-app.de in der Schlusszeile (RUNDE_WEITER_ADRESSE); die App speichert nichts dazu. Die Leinenregel steht immer da, auch ohne Quelle („Quelle unbekannt …“), wie in der Karte.
// Englisch schreibt die Funktion selbst (Hinweis und feste Sätze über das Wörterbuch), weil der Text die Seite verlässt und der Übersetzer
// am Bildschirm ihn nie sieht. Geprüft in „Kaputter State heilt sich …; Runde weitergeben“ (rundeWeitergebenPruefen in qa-lauf.mjs).
const RUNDE_TEILEN_KNOPF = "Runde weitergeben";
const RUNDE_TEILEN_KOPIERT = "Text kopiert. Du kannst ihn jetzt in eine Nachricht einfügen.";
const RUNDE_TEILEN_FEHLER = "Weitergeben ging nicht, der Text ließ sich auch nicht kopieren.";
// Schlusszeile des weitergegebenen Texts (Vorgang 2026-12-13-1157): die Adresse der Webseite, damit der Empfänger zur App findet. Ohne
// https, ohne Pfad, ohne Kennung oder Zählzusatz; sie steht als letztes Wort, damit Nachrichten sie als Link erkennt. Die App ruft sie nie
// selbst auf. Beide Sprachen bilden die Zeile aus diesem einen Wert.
const RUNDE_WEITER_ADRESSE = "roodle-app.de";
// Die Namen sagen „weitergeben“, nicht „teilen“: runde plus Teilen ist ein Merkmal der gelöschten geteilten Runden (scripts/ueberbleibsel-pruefen.mjs).
function rundeWeitergebenLeine(r, en) {
  const t = (s) => (en && window.ROODLE_SPRACHE ? window.ROODLE_SPRACHE.uebersetze(s) : s);
  const quellen = Array.isArray(r.quellen) ? r.quellen : [];
  let stufe;
  if (r.leineQuelle === undefined && (r.leine === "amtlich" || r.leine === "empfehlung") && quellen.some(leineQuelleGueltig)) {
    const amtlich = leineAmtlichBelegt(r);
    stufe = en ? (amtlich ? "officially confirmed" : "not officially confirmed, leash recommended")
      : (amtlich ? "amtlich belegt" : "nicht amtlich belegt, Empfehlung Leine");
  } else {
    const belegt = r.leineQuelle === "belegt" && Array.isArray(r.leineQuellen) && r.leineQuellen.some(leineHerkunftQuelleGueltig);
    stufe = t(LEINE_HERKUNFT_SATZ[belegt ? "belegt" : "unbekannt"]);
  }
  return `${en ? "Leash rule:" : "Leinenregel:"} ${stufe}`;
}
function rundeWeitergebenText(r, en, stadt, stadtKey) {
  if (!r || !r.name) return "";
  const t = (s) => (en && window.ROODLE_SPRACHE ? window.ROODLE_SPRACHE.uebersetze(s) : s);
  const zeilen = [r.name];
  let viertel = "";
  if (r.viertel && !String(r.name).includes(r.viertel)) {
    if (r.viertelNah !== false) viertel = t(r.viertel);
    else if (typeof r.viertelKm === "number" && r.viertelKm <= 1.5) viertel = `${en ? "near" : "nahe"} ${t(r.viertel)}`;
  }
  const ort = [viertel, stadt ? t(stadt) : ""].filter(Boolean).join(", ");
  if (ort) zeilen.push(ort);
  const km = en ? String(r.km) : String(r.km).replace(".", ",");
  zeilen.push(r.art === "strecke"
    ? (en ? `${km} km one way · about ${r.minuten} minutes each way` : `${km} km einfache Strecke · etwa ${r.minuten} Minuten je Richtung`)
    : (en ? `${km} km · about ${r.minuten} minutes` : `${km} km · etwa ${r.minuten} Minuten`));
  if (r.hinweis) zeilen.push(`${en ? "Good to know:" : "Gut zu wissen:"} ${t(r.hinweis)}`);
  zeilen.push(rundeWeitergebenLeine(r, en));
  if (r.hinweis && !leineAmtlichBelegt(r)) zeilen.push(t("Ortskenntnis, keine amtliche Auskunft. Schilder vor Ort gelten."));
  if (hundeverbotUngeklaert(stadtKey, r.key)) zeilen.push(t(HUNDEVERBOT_UNGEKLAERT_SATZ));
  zeilen.push("", `${en ? "found in" : "gefunden in"} ${MARKE}: ${RUNDE_WEITER_ADRESSE}`);
  return zeilen.join("\n");
}
// Gibt den Text weiter: „geteilt“, „abgebrochen“ (still), „kopiert“ oder „fehler“. Nur ein AbortError gilt als Abbrechen; jede andere
// Ablehnung des Teilen-Blatts (etwa in einer Hülle, die es nicht freigibt) führt zur Zwischenablage.
async function rundeWeitergeben(text) {
  if (typeof navigator.share === "function") {
    try { await navigator.share({ text }); return "geteilt"; }
    catch (e) { if (e && e.name === "AbortError") return "abgebrochen"; }
  }
  try {
    if (!navigator.clipboard || typeof navigator.clipboard.writeText !== "function") return "fehler";
    await navigator.clipboard.writeText(text); return "kopiert";
  } catch { return "fehler"; }
}
// Freund einladen (Vorgang 2026-12-19-1307, Felix 19.12.2026: „werbt-einen-freund-funktion hier verknüpfen“): ein kurzer Text an das
// Teilen-Blatt, derselbe Weg wie „Runde weitergeben“ (rundeWeitergeben), sonst in die Zwischenablage. Der Text endet mit roodle-app.de, ohne
// Kennung, ohne Zählzusatz, ohne Anfrage ins Netz; die App merkt sich nichts dazu und belohnt nichts (kein Lohn, keine Zahl „eingeladen“).
// Erscheint nur auf Tipp: auf der plus-Seite unter dem Hinweis vor dem Kauf und in der Karte „roodle plus“ im Profil (www/premium.js), nie in
// Entdecken. Englisch schreibt die Funktion selbst, weil der Text die Seite verlässt. Geprüft in stadtPruefen (scripts/plus-seite.mjs).
function einladenText(en) {
  return en
    ? `I walk my dog with ${MARKE}. The more people from our city join, the sooner we see neighbors with dogs there. Take a look: ${RUNDE_WEITER_ADRESSE}`
    : `Ich gehe mit meinem Hund und ${MARKE} Gassi. Je mehr aus unserer Stadt dabei sind, desto eher sehen wir dort auch Nachbarn mit Hund. Schau es dir an: ${RUNDE_WEITER_ADRESSE}`;
}
async function freundEinladen(knopf) {
  if (knopf && knopf.dataset.laeuft) return;
  if (knopf) knopf.dataset.laeuft = "1";
  try {
    const erg = await rundeWeitergeben(einladenText(EN));
    if (erg === "kopiert") statusBand(RUNDE_TEILEN_KOPIERT);
    else if (erg === "fehler") statusBand(RUNDE_TEILEN_FEHLER);
  } finally { if (knopf) delete knopf.dataset.laeuft; }
}
// Brut- und Setzzeit an Runden (Vorgang 2026-12-04-0000, Ziel 2, Schalter LEINENZEIT_HINWEIS oben). Eine Runde darf das optionale Feld
// `leinenzeit` tragen: { von: "TT.MM", bis: "TT.MM", quelle: { titel, url }, geprueft: "JJJJ-MM-TT" }. Der Zeitraum gilt jedes Jahr gleich,
// Anfangs- und Endtag zählen mit, ein Zeitraum über den Jahreswechsel (von nach bis) wird richtig gerechnet. Fehlt die Quelle (Titel und
// https-Adresse, nicht OpenStreetMap, das keine Leinenpflicht belegt), ist ein Tag ungültig oder liegt das Prüfdatum nach heute, gilt der ganze
// Eintrag als nicht vorhanden: lieber kein Hinweis als ein geratener. Sagt der Hinweis der Runde schon, dass die Leine immer Pflicht ist,
// erscheint er nicht doppelt. Heute ist heuteISO() (Ortszeit des Geräts, die eine Tagesstelle der App); gerechnet wird nur mit Zahlen, ohne
// Date. Der Wächter „Leinenregel mit Prüfdatum …; Brut- und Setzzeit nur mit Quelle“ in qa-lauf.mjs rechnet diese Funktionen nach.
const LEINENZEIT_MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const LEINENZEIT_MONATE_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const LEINENZEIT_GANZJAEHRIG = /ganzjährig|ganzen Jahr|durchgehend Leine|immer an die Leine|all year|year-round/i;
// „TT.MM“ zu [Tag, Monat], nur wenn es den Tag in einem Schaltjahr gibt (29.02. ist erlaubt); sonst null.
function leinenzeitTag(s) {
  const m = /^(\d{2})\.(\d{2})$/.exec(typeof s === "string" ? s : "");
  if (!m) return null;
  const t = Number(m[1]), mo = Number(m[2]);
  const tage = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][mo - 1];
  return tage && t >= 1 && t <= tage ? [t, mo] : null;
}
// „JJJJ-MM-TT“ zu JJJJMMTT, nur wenn es den Tag gibt; sonst null.
function leinenzeitIso(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(typeof s === "string" ? s : "");
  if (!m) return null;
  const j = Number(m[1]), mo = Number(m[2]), t = Number(m[3]);
  const schalt = j % 4 === 0 && (j % 100 !== 0 || j % 400 === 0);
  const tage = [31, schalt ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][mo - 1];
  return tage && t >= 1 && t <= tage ? j * 10000 + mo * 100 + t : null;
}
function leinenzeitGueltig(z, heute) {
  if (!z || typeof z !== "object") return false;
  if (!leinenzeitTag(z.von) || !leinenzeitTag(z.bis)) return false;
  const q = z.quelle;
  if (!q || typeof q !== "object" || typeof q.titel !== "string" || !q.titel.trim()) return false;
  if (typeof q.url !== "string" || !/^https:\/\/[^\s/]+\.[a-z]{2,}(\/\S*)?$/i.test(q.url)) return false;
  if (/^https:\/\/([a-z0-9-]+\.)*openstreetmap\.org(\/|$)/i.test(q.url)) return false;
  const g = leinenzeitIso(z.geprueft), h = leinenzeitIso(heute);
  return g !== null && h !== null && g <= h;
}
function leinenzeitImZeitraum(z, heute) {
  const h = leinenzeitIso(heute), v = leinenzeitTag(z && z.von), b = leinenzeitTag(z && z.bis);
  if (h === null || !v || !b) return false;
  const tag = h % 10000, von = v[1] * 100 + v[0], bis = b[1] * 100 + b[0];
  return von <= bis ? tag >= von && tag <= bis : tag >= von || tag <= bis;
}
// Der Eintrag, der heute auf der Karte steht, sonst null. `heute` und `an` nur für den Wächter, die App ruft ohne.
function leinenzeitHeute(r, heute = heuteISO(), an = LEINENZEIT_HINWEIS) {
  if (!an || !r || !r.leinenzeit) return null;
  if (LEINENZEIT_GANZJAEHRIG.test(String(r.hinweis || ""))) return null;
  const z = r.leinenzeit;
  return leinenzeitGueltig(z, heute) && leinenzeitImZeitraum(z, heute) ? z : null;
}
// Ruhig: in der Schrift der Warum-Zeile, ohne Farbe, ohne Zeichen, darunter klein die Quelle als Link und das Prüfdatum.
function leinenzeitBlock(r, heute, an) {
  const z = leinenzeitHeute(r, heute === undefined ? heuteISO() : heute, an === undefined ? LEINENZEIT_HINWEIS : an);
  if (!z) return "";
  const [vt, vm] = leinenzeitTag(z.von), [bt, bm] = leinenzeitTag(z.bis);
  const g = leinenzeitIso(z.geprueft);
  const geprueft = `${String(g % 100).padStart(2, "0")}.${String(Math.floor(g / 100) % 100).padStart(2, "0")}.${Math.floor(g / 10000)}`;
  const t = (s) => (EN && window.ROODLE_SPRACHE ? window.ROODLE_SPRACHE.uebersetze(s) : s);
  const satz = EN
    ? `Breeding season: a leash is required here from ${vt} ${LEINENZEIT_MONATE_EN[vm - 1]} to ${bt} ${LEINENZEIT_MONATE_EN[bm - 1]}.`
    : `Brut- und Setzzeit: vom ${vt}. ${LEINENZEIT_MONATE[vm - 1]} bis ${bt}. ${LEINENZEIT_MONATE[bm - 1]} gilt hier Leinenpflicht.`;
  return `<div data-leinenzeit style="margin:4px 0 0">
    <p data-leinenzeit-satz style="margin:0;font-size:0.8438rem">${esc(satz)}</p>
    <p class="klein" style="margin:2px 0 0">${EN ? "Source:" : "Quelle:"} <a data-leinenzeit-quelle href="${esc(z.quelle.url)}" target="_blank" rel="noopener" style="color:var(--ink)">${esc(t(z.quelle.titel))}</a> · <span data-leinenzeit-geprueft="${esc(geprueft)}">${EN ? "checked on" : "geprüft am"} ${esc(geprueft)}</span></p>
  </div>`;
}

// ---------- Hundeschulen ----------
// Ein Verzeichnis, kein Urteil (Laura/Felix, 18.10.2026). Die Einträge stehen fest in assets/schulen.js,
// von Hand geprüft: Name, Stadt, Webseite, Quelle und Prüfdatum. Es gibt keine Bewertung, keine Zahl,
// keine Rangfolge und keinen Kontakt über die App; ein Tipp öffnet die Webseite der Schule im Browser.
// Ein Eintrag, dem eines der fünf Felder fehlt, wird nicht gezeigt: lieber leer als ungeprüft.
const schuleGueltig = (s) => !!s && typeof s === "object"
  && ["name", "quelle"].every((k) => typeof s[k] === "string" && s[k].trim())
  && !!STAEDTE[s.stadt]
  && typeof s.web === "string" && /^https:\/\/[^\s"<>]+$/.test(s.web)
  && typeof s.geprueft === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s.geprueft);
const schulenListe = () => {
  const d = (typeof window !== "undefined" && window.SCHULEN) || {};
  return (Array.isArray(d.eintraege) ? d.eintraege : [])
    .filter((s) => schuleGueltig(s) && s.stadt === S.stadt)
    .filter((s) => anlaufFrisch(s.geprueft))
    .sort((a, b) => a.name.localeCompare(b.name, "de"));
};
const datumDe = (iso) => iso.split("-").reverse().join(".");
// Opt-out (Felix, 25.10.2026: „ja, mit opt-out“): Die Verzeichnisse nennen Betriebe ohne deren Einwilligung, mit öffentlichen
// Geschäftsdaten aus OpenStreetMap. Unter jeder Liste steht deshalb, wie ein Betrieb wieder herauskommt; die Adresse steht als
// Text da, weil ein mailto-Link nicht überall öffnet. Ein Widerspruch landet in data/verzeichnis-raus.json und gilt für jeden Lauf.
const VERZEICHNIS_RAUS = `Euer Betrieb soll hier nicht stehen oder eine Angabe stimmt nicht? Eine Mail an ${SUPPORT_KONTAKT} genügt, dann nehmen wir den Eintrag heraus.`;
const verzeichnisRaus = () => `<p class="klein" data-verzeichnis-raus style="margin:4px 0 0">${esc(VERZEICHNIS_RAUS)}</p>`;
function schulenSektion() {
  const liste = schulenListe();
  const kopf = `<h2 class="caps">Hundeschulen in ${esc(stadtName())}</h2>
    <p class="klein" style="margin:3px 0 0">Ein Verzeichnis, kein Urteil: ${MARKE} bewertet und empfiehlt keine Schule und vermittelt nichts.</p>`;
  if (!liste.length) return el(`<section data-schulen style="margin-bottom:13px">${kopf}
    <div class="card" data-schulen-leer style="padding:14px;margin-top:9px">
      <p class="disp" style="margin:0;font-size:1rem">Noch keine Hundeschulen eingetragen.</p>
      <p class="klein" style="margin:5px 0 0">Für ${esc(stadtName())} ist noch keine Schule von Hand geprüft. ${MARKE} trägt nur ein, was geprüft ist, und erfindet nichts.</p></div></section>`);
  const sek = el(`<section data-schulen style="margin-bottom:13px">${kopf}<div style="margin-top:9px"></div>${verzeichnisRaus()}</section>`);
  const box = sek.querySelector("div");
  for (const s of liste) box.appendChild(el(`<article class="card" data-schule style="padding:14px;margin-bottom:9px">
    <p class="disp" style="margin:0;font-size:1rem">${esc(s.name)}</p>
    <p class="klein" style="margin:2px 0 0;font-size:0.75rem">${esc(stadtName())}${s.ort ? " · " + esc(s.ort) : ""}</p>
    <a class="btn btn-sun" href="${esc(s.web)}" target="_blank" rel="noopener" data-schule-web aria-label="Webseite öffnen: ${esc(s.name)}"
      style="display:flex;align-items:center;justify-content:center;width:100%;margin-top:9px;text-decoration:none;box-sizing:border-box">Webseite öffnen</a>
    <p class="klein" style="margin:7px 0 0">Quelle: ${esc(s.quelle)} · geprüft am ${esc(datumDe(s.geprueft))}</p>
  </article>`));
  return sek;
}

// ---------- Tierheime ----------
// Steht im Reiter „Anlaufstellen“ unter den Hundeschulen (Laura/Felix, 18.10.2026). Gleiche Regeln wie dort:
// feste, von Hand geprüfte Einträge in assets/tierheime.js (Name, Stadt, Webseite, Quelle, Prüfdatum), ein
// Eintrag ohne eines der Felder bleibt unsichtbar. Nur ein Verzeichnis: keine einzelnen Tiere, keine Fotos,
// keine Spendenlinks, keine Zahl, kein Aufruf zur Eile; ein Tipp öffnet die Webseite im Browser.
const tierheimeListe = () => {
  const d = (typeof window !== "undefined" && window.TIERHEIME) || {};
  return (Array.isArray(d.eintraege) ? d.eintraege : [])
    .filter((t) => schuleGueltig(t) && t.stadt === S.stadt)
    .filter((t) => anlaufFrisch(t.geprueft))
    .sort((x, y) => x.name.localeCompare(y.name, "de"));
};
function tierheimeSektion() {
  const liste = tierheimeListe();
  const kopf = `<h2 class="caps">Tierheime in ${esc(stadtName())}</h2>
    <p class="klein" style="margin:3px 0 0">Ein Verzeichnis, kein Urteil: ${MARKE} vermittelt keine Tiere und nimmt keine Spenden entgegen.</p>`;
  if (!liste.length) return el(`<section data-tierheime style="margin-bottom:13px">${kopf}
    <div class="card" data-tierheime-leer style="padding:14px;margin-top:9px">
      <p class="disp" style="margin:0;font-size:1rem">Noch keine Tierheime eingetragen.</p>
      <p class="klein" style="margin:5px 0 0">Für ${esc(stadtName())} ist noch kein Tierheim von Hand geprüft. ${MARKE} trägt nur ein, was geprüft ist, und erfindet nichts.</p></div></section>`);
  const sek = el(`<section data-tierheime style="margin-bottom:13px">${kopf}<div style="margin-top:9px"></div>${verzeichnisRaus()}</section>`);
  const box = sek.querySelector("div");
  for (const t of liste) box.appendChild(el(`<article class="card" data-tierheim style="padding:14px;margin-bottom:9px">
    <p class="disp" style="margin:0;font-size:1rem">${esc(t.name)}</p>
    <p class="klein" style="margin:2px 0 0;font-size:0.75rem">${esc(stadtName())}${t.ort ? " · " + esc(t.ort) : ""}</p>
    <a class="btn btn-sun" href="${esc(t.web)}" target="_blank" rel="noopener" data-tierheim-web aria-label="Webseite öffnen: ${esc(t.name)}"
      style="display:flex;align-items:center;justify-content:center;width:100%;margin-top:9px;text-decoration:none;box-sizing:border-box">Webseite öffnen</a>
    <p class="klein" style="margin:7px 0 0">Quelle: ${esc(t.quelle)} · geprüft am ${esc(datumDe(t.geprueft))}</p>
  </article>`));
  return sek;
}

// ---------- Tierärzte ----------
// Steht im Reiter „Anlaufstellen“ unter den Tierheimen (Felix, 18.10.2026). Gleiche Regeln wie dort: feste, von
// Hand geprüfte Einträge in assets/tieraerzte.js (Name, Stadt, Webseite, Quelle, Prüfdatum), ein Eintrag ohne
// eines der Felder bleibt unsichtbar. Nur ein Verzeichnis: keine Bewertung, keine Rangfolge, keine Zahl, keine
// Telefonnummer, keine Öffnungszeiten, kein Notdienst-Versprechen; ein Tipp öffnet die Webseite im Browser.
const tieraerzteListe = () => {
  const d = (typeof window !== "undefined" && window.TIERAERZTE) || {};
  return (Array.isArray(d.eintraege) ? d.eintraege : [])
    .filter((v) => schuleGueltig(v) && v.stadt === S.stadt)
    .filter((v) => anlaufFrisch(v.geprueft))
    .sort((p, q) => p.name.localeCompare(q.name, "de"));
};
function tieraerzteSektion() {
  const liste = tieraerzteListe();
  const kopf = `<h2 class="caps">Tierärzte in ${esc(stadtName())}</h2>
    <p class="klein" style="margin:3px 0 0">Ein Verzeichnis, kein Urteil: ${MARKE} bewertet keine Praxis und gibt keine medizinischen Auskünfte.</p>`;
  if (!liste.length) return el(`<section data-tieraerzte style="margin-bottom:13px">${kopf}
    <div class="card" data-tieraerzte-leer style="padding:14px;margin-top:9px">
      <p class="disp" style="margin:0;font-size:1rem">Noch keine Tierärzte eingetragen.</p>
      <p class="klein" style="margin:5px 0 0">Für ${esc(stadtName())} ist noch keine Praxis von Hand geprüft. ${MARKE} trägt nur ein, was geprüft ist, und erfindet nichts.</p></div></section>`);
  const sek = el(`<section data-tieraerzte style="margin-bottom:13px">${kopf}<div style="margin-top:9px"></div>${verzeichnisRaus()}</section>`);
  const box = sek.querySelector("div");
  for (const v of liste) box.appendChild(el(`<article class="card" data-tierarzt style="padding:14px;margin-bottom:9px">
    <p class="disp" style="margin:0;font-size:1rem">${esc(v.name)}</p>
    <p class="klein" style="margin:2px 0 0;font-size:0.75rem">${esc(stadtName())}${v.ort ? " · " + esc(v.ort) : ""}</p>
    <a class="btn btn-sun" href="${esc(v.web)}" target="_blank" rel="noopener" data-tierarzt-web aria-label="Webseite öffnen: ${esc(v.name)}"
      style="display:flex;align-items:center;justify-content:center;width:100%;margin-top:9px;text-decoration:none;box-sizing:border-box">Webseite öffnen</a>
    <p class="klein" style="margin:7px 0 0">Quelle: ${esc(v.quelle)} · geprüft am ${esc(datumDe(v.geprueft))}</p>
  </article>`));
  return sek;
}

// ---------- Hundeparks, Einchecken und Warnungen ----------
// Hundeparks (Felix und Laura, 23.10.2026) sind eingezäunte Freilaufflächen und Hundewiesen, von Hand gepflegt in assets/parks.js:
// Name, Stadt, Lage, Leinenregel, Webseite, Quelle, Prüfdatum und die Freigabe von Felix und Laura aus der Runden-Abstimmung. Ein Eintrag,
// dem eines davon fehlt, bleibt unsichtbar; ohne gültigen Eintrag erscheint gar nichts (kein leerer Kasten, keine Beispielzahl).
// Einchecken und Warnungen gibt es nur mit Konto (www/konto.js, ROODLE_KONTO.orte); ohne Konto, wie in Version 1.0, sagt die Karte das und
// zeigt keine Zahl. Die Gefahrenmeldung hängt auch an jeder Gassirunde: app.js setzt nur den Platz (data-ort), der Inhalt kommt vom Konto.
const PARK_LEINE = { frei: "Freilauf erlaubt", pflicht: "Leinenpflicht", teils: "Leinenpflicht in Teilen" };
const parkGueltig = (p) => schuleGueltig(p) && /^[a-z0-9-]{2,60}$/.test(String(p.schluessel || ""))
  && Number.isFinite(p.lat) && p.lat > 47 && p.lat < 55.2 && Number.isFinite(p.lon) && p.lon > 5.8 && p.lon < 15.1
  && Object.prototype.hasOwnProperty.call(PARK_LEINE, p.leine) && typeof p.eingezaeunt === "boolean"
  && Array.isArray(p.freigabe) && p.freigabe.includes("felix") && p.freigabe.includes("laura");
const parksListe = () => {
  const d = (typeof window !== "undefined" && window.PARKS) || {};
  const gesehen = new Set();
  return (Array.isArray(d.eintraege) ? d.eintraege : [])
    .filter((p) => parkGueltig(p) && !gesehen.has(p.schluessel) && gesehen.add(p.schluessel))
    .filter((p) => p.stadt === S.stadt)
    .sort((a, b) => a.name.localeCompare(b.name, "de"));
};
const orteAusKonto = () => (window.ROODLE_KONTO && window.ROODLE_KONTO.orte && window.ROODLE_KONTO.orte.aktiv() ? window.ROODLE_KONTO.orte : null);
// "runde:<stadt>-<runde>" oder "park:<schluessel>", wie in der Tabelle des Servers; null, wenn der Schlüssel dort nicht passen würde.
const ortSchluessel = (art, teil) => {
  const k = `${art}:${art === "runde" ? S.stadt + "-" : ""}${String(teil).toLowerCase()}`;
  return /^(runde|park):[a-z0-9-]{2,60}$/.test(k) ? k : null;
};
function ortSlot(art, teil, name, checkin) {
  const k = orteAusKonto() ? ortSchluessel(art, teil) : null;
  return k ? `<div data-ort="${esc(k)}" data-ort-name="${esc(name)}"${checkin ? " data-ort-checkin-an" : ""}></div>` : "";
}
function ortSlotsEinsetzen(wurzel) {
  const o = orteAusKonto();
  if (!o || !wurzel) return;
  wurzel.querySelectorAll("[data-ort]").forEach((s) => {
    if (s.dataset.ortFertig) return;
    s.dataset.ortFertig = "1";
    o.einsetzen(s, { ort: s.dataset.ort, name: s.dataset.ortName, checkin: s.hasAttribute("data-ort-checkin-an") });
  });
}
// Eigene Runden (nur mit EIGENE_RUNDEN_SICHTBAR, PREMIUM_SICHTBAR und Konto): app.js setzt unter jeder Gassirunde den Platz, der Knopf kommt aus konto.js.
// Die Strecke ist die Linie der Karte (r.punkte); der Platz trägt nur den Schlüssel der Runde, die Punkte holt rundenSlotsEinsetzen aus der Runde.
// Die zwei Entscheidungen (Vorgang 2026-12-14-0243): sichtbar nur mit beiden Schaltern; speichern nur mit plus laut Server. Lesen und Löschen fragen nie nach plus.
function eigeneRundenAn() { return EIGENE_RUNDEN_SICHTBAR === true && PREMIUM_SICHTBAR === true; }
function eigeneRundeSpeichernErlaubt() { return eigeneRundenAn() && typeof window !== "undefined" && !!window.ROODLE_PREMIUM && typeof window.ROODLE_PREMIUM.hatPlus === "function" && window.ROODLE_PREMIUM.hatPlus() === true; }
const rundenAusKonto = () => (eigeneRundenAn() && window.ROODLE_KONTO && window.ROODLE_KONTO.runden && window.ROODLE_KONTO.runden.aktiv() ? window.ROODLE_KONTO.runden : null);
function rundenSlot(r) {
  return rundenAusKonto() && r && Array.isArray(r.punkte) && r.punkte.length >= 2 ? `<div data-runde-platz="${esc(r.key)}"></div>` : "";
}
function rundenSlotsEinsetzen(wurzel) {
  const o = rundenAusKonto();
  if (!o || !wurzel) return;
  wurzel.querySelectorAll("[data-runde-platz]").forEach((s) => {
    if (s.dataset.rundeFertig) return;
    s.dataset.rundeFertig = "1";
    const r = gassiRouten().find((x) => x.key === s.dataset.rundePlatz);
    if (r) o.knopf(s, { name: r.name, punkte: r.punkte });
  });
}
function parksSektion() {
  const liste = parksListe();
  if (!liste.length) return null;
  const sek = el(`<section data-parks style="margin-bottom:13px"><h2 class="caps">Hundeparks in ${esc(stadtName())}</h2>
    <p class="klein" style="margin:3px 0 0">Eingezäunte Freilaufflächen und Hundewiesen, von Hand geprüft. ${MARKE} bewertet keinen Park.</p>
    <div style="margin-top:9px"></div></section>`);
  const box = sek.querySelector("div");
  const mitKonto = !!orteAusKonto();
  for (const p of liste) box.appendChild(el(`<article class="card" data-park="${esc(p.schluessel)}" data-ort-moeglich style="padding:14px;margin-bottom:9px">
    <p class="disp" style="margin:0;font-size:1rem">${esc(p.name)}</p>
    <p class="klein" style="margin:2px 0 0;font-size:0.75rem">${esc(stadtName())}${p.ort ? " · " + esc(p.ort) : ""}</p>
    <p class="klein" style="margin:5px 0 0">${esc(PARK_LEINE[p.leine])} · ${p.eingezaeunt ? "eingezäunt" : "Einzäunung nicht belegt"}</p>
    <a class="btn btn-ghost" href="${esc(p.web)}" target="_blank" rel="noopener" data-park-web aria-label="Webseite öffnen: ${esc(p.name)}"
      style="display:flex;align-items:center;justify-content:center;width:100%;margin-top:9px;text-decoration:none;box-sizing:border-box">Webseite öffnen</a>
    ${mitKonto ? ortSlot("park", p.schluessel, p.name, true)
      : `<p class="klein" data-park-ohne-konto style="margin:8px 0 0">${window.ROODLE_KONTO
        ? `Wie viele Hunde gerade hier sind, weiß ${MARKE} nicht. Einchecken und Warnungen gibt es mit Konto: unter Profil anmelden.`
        : `Wie viele Hunde gerade hier sind, weiß ${MARKE} nicht. Einchecken und Warnungen kommen in einer späteren Version, eine Zahl gibt es bis dahin nicht.`}</p>`}
    <p class="klein" style="margin:7px 0 0">Quelle: ${esc(p.quelle)} · geprüft am ${esc(datumDe(p.geprueft))}</p>
  </article>`));
  ortSlotsEinsetzen(sek);
  return sek;
}

// ---------- Ratgeber ----------
// Kurze, fest eingebaute Texte zu Futter und Alltag (Laura/Felix, 18.10.2026). Sie stehen in
// assets/ratgeber.js, werden nie aus dem Netz geholt und nie gespeichert. Es gibt keine Zahl, keinen
// Punkt für Ungelesenes, kein Suchfeld, kein Teilen: eine endliche Liste, die man liest und schließt.
// Unter jedem Text stehen seine Quelle und der Satz, dass er den Tierarzt nicht ersetzt. Ein Artikel
// ohne eines der Felder wird nicht gezeigt: lieber weniger als ungeprüft.
const ratgeberGueltig = (a) => !!a && typeof a === "object"
  && ["id", "titel", "kurz", "quelle"].every((k) => typeof a[k] === "string" && a[k].trim())
  && Array.isArray(a.absaetze) && a.absaetze.length > 0 && a.absaetze.every((t) => typeof t === "string" && t.trim())
  && typeof a.web === "string" && /^https:\/\/[^\s"<>]+$/.test(a.web)
  && typeof a.stand === "string" && /^\d{4}-\d{2}-\d{2}$/.test(a.stand);
const ratgeberListe = () => {
  const d = (typeof window !== "undefined" && window.RATGEBER) || {};
  return (Array.isArray(d.artikel) ? d.artikel : []).filter(ratgeberGueltig);
};
let ratgeberOffen = null; // id des gerade gelesenen Artikels; nicht gespeichert, nach Neustart steht wieder die Liste
function ratgeberSektion() {
  const sek = el(`<section data-ratgeber style="margin-bottom:13px"></section>`);
  const zeichnen = () => {
    const liste = ratgeberListe();
    const a = liste.find((x) => x.id === ratgeberOffen);
    if (!a) ratgeberOffen = null;
    if (!a) {
      sek.innerHTML = `<h2 class="caps">Ratgeber</h2>
        <p class="klein" style="margin:3px 0 0">Kurze Texte rund ums Futter. Jeder nennt seine Quelle und ersetzt den Tierarzt nicht.</p>
        <div style="margin-top:9px" data-ratgeber-liste></div>`;
      const box = sek.querySelector("[data-ratgeber-liste]");
      if (!liste.length) box.appendChild(el(`<div class="card" data-ratgeber-leer style="padding:14px">
        <p class="disp" style="margin:0;font-size:1rem">Noch keine Texte im Ratgeber.</p>
        <p class="klein" style="margin:5px 0 0">${MARKE} zeigt hier nur Texte mit Quelle und erfindet nichts.</p></div>`));
      for (const x of liste) {
        const z = el(`<button type="button" class="card" data-artikel="${esc(x.id)}"
          style="display:block;width:100%;text-align:left;font:inherit;color:var(--ink);padding:14px;margin-bottom:9px;cursor:pointer;min-height:44px">
          <span class="disp" style="display:block;font-size:1rem">${esc(x.titel)}</span>
          <span class="klein" style="display:block;margin-top:3px">${esc(x.kurz)}</span></button>`);
        z.onclick = () => { ratgeberOffen = x.id; zeichnen(); window.scrollTo(0, 0);
          fokusNach("[data-artikel-titel]", `Text geöffnet: ${x.titel}.`); };
        box.appendChild(z);
      }
      return;
    }
    sek.innerHTML = `<button type="button" class="chip" data-ratgeber-zurueck style="margin:0 0 9px;min-height:44px">Zurück zur Liste</button>
      <article class="card" data-artikel-text style="padding:15px">
        <h2 class="disp" data-artikel-titel tabindex="-1" style="margin:0 0 8px;font-size:1.1875rem">${esc(a.titel)}</h2>
        ${a.absaetze.map((t) => `<p style="margin:0 0 9px;line-height:1.5">${esc(t)}</p>`).join("")}
        <div style="border-top:1px solid var(--edge);margin-top:11px;padding-top:10px">
          <p class="klein" style="margin:0">Dieser Text ersetzt den Tierarzt nicht. Bei Fragen zur Gesundheit deines Hundes frag deine Tierarztpraxis.</p>
          <p class="klein" style="margin:6px 0 0">Quelle: <a href="${esc(a.web)}" target="_blank" rel="noopener" data-artikel-quelle style="color:var(--ink)">${esc(a.quelle)}</a> · Stand ${esc(datumDe(a.stand))}</p>
        </div></article>`;
    sek.querySelector("[data-ratgeber-zurueck]").onclick = () => {
      const id = a.id; ratgeberOffen = null; zeichnen(); window.scrollTo(0, 0);
      fokusNach(`[data-artikel="${id}"]`, "Zurück zur Liste.");
    };
  };
  zeichnen();
  return sek;
}

// Reiter der Community umschalten, ohne die Seite neu zu bauen. Merkt die Wahl im Zustand,
// zeigt nur das gewählte Feld und misst die Karte neu, wenn sie erst jetzt sichtbar wird.
function setzeCReiter(r) {
  if (!C_REITER.includes(r)) return;
  // Wer den Ratgeber verlässt, findet beim Zurückkommen die Liste, keinen halb gelesenen Text.
  if (r !== "ratgeber" && ratgeberOffen) {
    ratgeberOffen = null;
    const f = document.getElementById("feld-ratgeber");
    if (f) { f.innerHTML = ""; f.appendChild(ratgeberSektion()); }
  }
  const vorher = S.cReiter;
  S.cReiter = r; sichern();
  document.querySelectorAll(".reiter [data-reiter]").forEach((b) => {
    const an = b.dataset.reiter === r;
    b.setAttribute("aria-selected", String(an));
    b.tabIndex = an ? 0 : -1;
    // Reiterwechsel ansagen (Zugänglichkeit Nr. 23): der Name steht im Knopf, beim Spontan-Punkt im aria-label.
    if (an && vorher !== r) melde(`${(b.getAttribute("aria-label") || b.textContent).trim()}, Reiter gewählt`);
  });
  for (const x of C_REITER) { const f = document.getElementById("feld-" + x); if (f) f.hidden = x !== r; }
  if (r === "runden") karteMessen(true);
}
// Die volle Community-Leiste (data-fest) bekommt ihren feinen Rand erst, wenn sie oben klebt und darunter Inhalt liegt.
function reiterKlebtNachziehen() {
  const l = document.querySelector(".reiter[data-fest]"); if (!l) return;
  const oben = parseFloat(getComputedStyle(l).top) || 0;
  l.toggleAttribute("data-klebt", rahmenScrollY() > 0 && l.getBoundingClientRect().top <= oben + 0.5);
}
window.addEventListener("scroll", reiterKlebtNachziehen, { passive: true, capture: true });
// Handyrahmen am breiten Bildschirm (style.css, Felix 15.12.2026): Dort scrollt .app statt des Fensters. Jedes window.scrollTo
// geht darum im Rahmen auch an .app; am Handy ist .app kein Scrollbereich und der Aufruf wirkt wie bisher nur am Fenster.
const RAHMEN_MQ = typeof matchMedia === "function" ? matchMedia("(min-width: 768px) and (min-height: 560px)") : null;
function rahmenApp() { return RAHMEN_MQ && RAHMEN_MQ.matches ? document.querySelector(".app") : null; }
function rahmenScrollY() { const a = rahmenApp(); return a ? a.scrollTop : window.scrollY; }
(function rahmenScroll() {
  if (typeof window.scrollTo !== "function" || window.scrollTo.rahmen) return;
  const fenster = window.scrollTo.bind(window);
  // „Ganz nach unten“ (Ziel ab der Fensterhöhe des Dokuments, etwa scrollTo(0, scrollHeight)) heißt im Rahmen: ans Ende von .app.
  const nachUnten = (y) => typeof y === "number" && y > 0 && y >= document.documentElement.scrollHeight - innerHeight;
  const neu = function (...a) {
    const app = rahmenApp();
    if (app) {
      const y = a[0] && typeof a[0] === "object" ? a[0].top : a[1];
      if (nachUnten(y)) { if (a[0] && typeof a[0] === "object") app.scrollTo({ ...a[0], top: app.scrollHeight }); else app.scrollTo(a[0] || 0, app.scrollHeight); }
      else app.scrollTo(...a);
    }
    return fenster(...a);
  };
  neu.rahmen = true; window.scrollTo = neu;
})();
function karteMessen(nachgeholt) {
  const svg = document.getElementById("gassi-svg");
  if (!svg || !svg.getClientRects().length || svg.dataset.vermessen === "1") return;
  // Nur wenn die Karte versteckt GEBAUT wurde, muss alles nachgemessen werden. Wurde sie
  // sichtbar gebaut, hat die Karte das beim Aufbau selbst getan.
  if (nachgeholt && svg.__karte && svg.__karte.messen) svg.__karte.messen();
  gassiLabelsKlemmen(svg);
  svg.dataset.vermessen = "1";
}

// ---------- Deine Hunde (Vorgang „Hundeprofil bearbeiten und ergänzen“, 14.11.2026) ----------
// Der erste Hund steht wie immer in S.profil und wird über „Profil bearbeiten“ geändert; er lässt sich hier nicht entfernen, damit
// immer ein Hund bleibt. Weitere Hunde liegen in S.weitereHunde (dasselbe Format wie der Abgleich mit dem Konto aus schema-011:
// id, hund, rasse, alter, groesse, energie, hundGeschlecht, kastriert, spiel, vertraeglich, hundBio, spielFrei; dazu hundFoto, das
// auf dem Gerät bleibt). Höchstens HUNDE_GESAMT Hunde. Alles liegt auf diesem Gerät, darum braucht keine Änderung eine Verbindung;
// mit HUNDE_IM_KONTO und Anmeldung schreibt sichern() still ins Konto nach. Keine Zahl als Ziel, kein Zähler, kein Hinweis zum Ergänzen.
const HUNDE_GESAMT = 5;
const weitereHunde = () => (Array.isArray(S.weitereHunde) ? S.weitereHunde : []);
const hundId = () => (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID()
  : "xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx".replace(/x/g, () => Math.floor(Math.random() * 16).toString(16)));
// Die Karte steht nur da, wenn es weitere Hunde gibt; „Weiteren Hund hinzufügen“ ist eine Zeile in der Liste darunter (das Profil
// bleibt so kurz wie vorher, Prüfung „Profil aufgeräumt“).
const hundePlatz = () => 1 + weitereHunde().length < HUNDE_GESAMT;
// Weitere Hunde sind für alle kostenlos (Felix und Laura, 19.12.2026, Vorgang 2026-12-19-1308): keine Frage nach plus, Konto oder Stadt.
// Die eine Stelle, an der ein weiterer Hund dazukommt: neue Liste, oder null, wenn kein Platz ist.
function hundNeu(liste, daten) { return 1 + liste.length >= HUNDE_GESAMT ? null : [...liste, { id: hundId(), spiel: [], vertraeglich: [], spielFrei: "", ...daten }]; }
// Ein vorhandener Hund wird geändert.
function hundAendern(liste, id, daten) { return liste.map((x) => (x.id === id ? { ...x, ...daten } : x)); }
// Der Knopf „Hund hinzufügen“: steht mit Platz immer frei da.
function hundNeuKnopfHtml() { return `<button type="button" class="chip" id="hund-hinzufuegen" style="margin:0" aria-label="Weiteren Hund hinzufügen">Hund hinzufügen</button>`; }
function hundeKarte() {
  const p = S.profil, weitere = weitereHunde();
  const zeile = (h, erster) => `<div data-hund-zeile="${erster ? "erster" : esc(h.id)}" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:8px 0;border-top:1px solid var(--edge)">
      ${h.hundFoto ? `<img src="${esc(h.hundFoto)}" alt="" style="width:40px;height:40px;border-radius:12px;object-fit:cover;flex:none">` : ""}
      <span style="flex:1 1 90px;min-width:0;overflow-wrap:anywhere"><b>${esc(h.hund)}</b>${h.rasse ? ` <span class="klein">${esc(h.rasse)}</span>` : ""}</span>
      <span style="display:flex;gap:8px;margin-left:auto"><button type="button" class="chip" ${erster ? "data-hund-erster" : `data-hund-aendern="${esc(h.id)}"`} style="min-height:44px;margin:0"
        aria-label="${esc(h.hund)} bearbeiten">Bearbeiten</button>
      ${erster ? "" : `<button type="button" class="chip" data-hund-entfernen="${esc(h.id)}" style="min-height:44px;margin:0" aria-label="${esc(h.hund)} entfernen">Entfernen</button>`}</span>
    </div>`;
  const k = el(`<section class="card" id="hunde-karte" aria-label="Deine Hunde" style="padding:12px 16px;margin-bottom:13px">
    <p class="caps" style="margin-bottom:2px">Deine Hunde</p>
    ${zeile(p, true)}${weitere.map((h) => zeile(h, false)).join("")}
    <p class="klein" style="margin:8px 0 0">Die Karte oben zeigt ${esc(p.hund)}. ${hundePlatz() ? `Bis zu ${HUNDE_GESAMT} Hunde. ` : `Mehr als ${HUNDE_GESAMT} Hunde gehen nicht. `}Alles bleibt auf diesem Gerät.</p></section>`);
  k.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.hasAttribute("data-hund-erster")) return zeigeOnboarding(1, { ...S.profil, stadt: S.stadt, _bearbeiten: true });
    const id = b.dataset.hundAendern || b.dataset.hundEntfernen;
    const h = weitereHunde().find((x) => x.id === id);
    if (!h) { statusBand("Diesen Hund gibt es auf diesem Gerät nicht mehr."); zeigeProfil(); return; }
    if (b.dataset.hundAendern) hundBlatt(h); else hundEntfernenBlatt(h);
  });
  return k;
}
// Ein Hund anlegen (h = null) oder ändern. Dieselben Pflichtfelder wie im Profil: Name, Rüde oder Hündin, kastriert, Größe, Energie, Foto.
function hundBlatt(h) {
  const neu = !h, w = h || {};
  const o = el(`<div class="ovl"><div class="sheet" role="dialog" aria-modal="true" aria-label="${neu ? "Weiteren Hund hinzufügen" : `${esc(w.hund)} bearbeiten`}" data-hund-blatt>
    <p class="disp" style="font-size:1.1875rem;margin:0 0 6px">${neu ? "Weiteren Hund hinzufügen" : `${esc(w.hund)} bearbeiten`}</p>
    <div class="feld"><label for="h-name">Wie heißt dein Hund? ${PFLICHT}</label><input id="h-name" aria-required="true" maxlength="40" value="${esc(w.hund || "")}"></div>
    <div class="feld"><label for="h-rasse">Rasse <span class="optional">(freiwillig)</span></label><input id="h-rasse" maxlength="60" value="${esc(w.rasse || "")}"></div>
    <div class="feld"><label for="h-alter">Alter in Jahren <span class="optional">(freiwillig)</span></label><input id="h-alter" type="number" inputmode="numeric" min="0" max="25" value="${Number.isFinite(Number(w.alter)) && w.alter !== null && w.alter !== "" ? esc(w.alter) : ""}"></div>
    <div class="feld"><label>Rüde oder Hündin? ${PFLICHT}</label>${chipGruppe("hundgeschlecht", HUND_GESCHLECHT, w.hundGeschlecht ? [w.hundGeschlecht] : [])}</div>
    <div class="feld"><label>Kastriert? ${PFLICHT}</label>${chipGruppe("kastriert", KASTRIERT, w.kastriert ? [w.kastriert] : [])}</div>
    <div class="feld"><label>Größenklasse ${PFLICHT}</label>${chipGruppe("groesse", GROESSEN, w.groesse ? [w.groesse] : [])}</div>
    <div class="feld"><label>Wie viel Dampf? ${PFLICHT}</label>${chipGruppe("energie", ENERGIEN, w.energie ? [w.energie] : [])}</div>
    <div class="feld"><label for="h-bio">Eigenheiten <span class="optional">(freiwillig)</span></label><input id="h-bio" maxlength="200" value="${esc(w.hundBio || "")}" placeholder="z. B. mag keine Fahrräder"></div>
    <div class="feld"><label for="h-foto">Foto ${PFLICHT}</label>
      <input type="file" id="h-foto" accept="image/*" class="datei-echt" aria-required="true">
      <label for="h-foto" class="datei-knopf">${w.hundFoto ? "Anderes Foto wählen" : "Foto auswählen"}</label>
      <div data-h-vorschau style="margin-top:6px">${w.hundFoto ? `<img src="${esc(w.hundFoto)}" alt="Foto von ${esc(w.hund)}" style="width:72px;height:72px;border-radius:14px;object-fit:cover">` : ""}</div></div>
    <p class="fehler" id="f-fehler" role="alert" style="display:none"></p>
    <p class="klein" data-speichern-abgewiesen role="status" hidden></p>
    <div class="aktionen"><button type="button" class="btn btn-ghost" data-h-nein>Abbrechen</button><button type="button" class="btn btn-sun" data-h-ja>Speichern</button></div>
  </div></div>`);
  document.body.appendChild(o); dialogFokus(o);
  const blatt = o.querySelector(".sheet");
  const zu = () => o.remove();
  o.querySelector("[data-h-nein]").onclick = zu;
  o.addEventListener("click", (e) => { if (e.target === o) zu(); });
  escFalle(o, zu);
  chipsVerdrahten(blatt, []);
  blatt.addEventListener("input", (e) => fehlerRaeumen(e.target));
  let foto = w.hundFoto || null;
  const fotoFeldEl = o.querySelector("#h-foto");
  fotoFeldEl.addEventListener("change", async () => {
    const d = fotoFeldEl.files[0]; fotoFeldEl.value = "";
    if (!d) return;
    const f = await fotoLesen(d);
    if (!f) { statusBand("Dieses Bild konnten wir nicht öffnen. Probier ein anderes (JPG oder PNG)."); return; }
    foto = f; fehlerRaeumen(fotoFeldEl);
    o.querySelector("[data-h-vorschau]").innerHTML = `<img src="${esc(f)}" alt="Neues Foto" style="width:72px;height:72px;border-radius:14px;object-fit:cover">`;
    o.querySelector('label[for="h-foto"]').textContent = "Anderes Foto wählen";
  });
  o.querySelector("[data-h-ja]").onclick = () => {
    const name = eigenText(o.querySelector("#h-name").value, 40), rasse = eigenText(o.querySelector("#h-rasse").value, 60);
    const alterRoh = o.querySelector("#h-alter").value.trim(), alter = alterRoh === "" ? null : Number(alterRoh);
    const g = chipsLesen(blatt, "hundgeschlecht")[0], ka = chipsLesen(blatt, "kastriert")[0];
    const gr = chipsLesen(blatt, "groesse")[0], en = chipsLesen(blatt, "energie")[0];
    const probleme = [];
    if (!name) probleme.push(["#h-name", "der Name"]);
    if (alter !== null && !(Number.isInteger(alter) && alter >= 0 && alter <= 25)) probleme.push(["#h-alter", "Das Alter geht von 0 bis 25 Jahre.", "passt"]);
    if (!g) probleme.push(['[data-hund-blatt] [data-chips="hundgeschlecht"]', "Rüde oder Hündin"]);
    if (!ka) probleme.push(['[data-hund-blatt] [data-chips="kastriert"]', "kastriert ja oder nein"]);
    if (!gr) probleme.push(['[data-hund-blatt] [data-chips="groesse"]', "die Größe"]);
    if (!en) probleme.push(['[data-hund-blatt] [data-chips="energie"]', "die Energie"]);
    if (!foto) probleme.push(["#h-foto", "ein Foto"]);
    if (probleme.length) { fehlerZeigen(blatt, probleme); return; }
    const liste = weitereHunde();
    if (neu && 1 + liste.length >= HUNDE_GESAMT) { zu(); statusBand(`Mehr als ${HUNDE_GESAMT} Hunde gehen nicht.`); zeigeProfil(); return; }
    if (!neu && !liste.some((x) => x.id === h.id)) { zu(); statusBand("Diesen Hund gibt es auf diesem Gerät nicht mehr."); zeigeProfil(); return; }
    const daten = { hund: name, rasse, alter, hundGeschlecht: g, kastriert: ka, groesse: gr, energie: en, hundBio: eigenText(o.querySelector("#h-bio").value, 200), hundFoto: foto };
    const neueListe = neu ? hundNeu(liste, daten) : hundAendern(liste, h.id, daten);
    if (!neueListe) { zu(); statusBand(`Mehr als ${HUNDE_GESAMT} Hunde gehen nicht.`); zeigeProfil(); return; }
    const vorherS = JSON.stringify(S);
    S.weitereHunde = neueListe;
    // Nimmt das Gerät den Hund nicht an, bleibt das Blatt mit allen Eingaben offen, und auf dem Gerät steht der alte Stand.
    const fotoGeaendert = !neu && foto !== (w.hundFoto || null);
    if (!speichernBestaetigt(vorherS, blatt, fotoGeaendert ? SPEICHERN_ABGEWIESEN_FOTO : SPEICHERN_ABGEWIESEN_PROFIL)) return;
    zu(); zeigeProfil();
    fokusNach(weitereHunde().length ? "#hunde-karte [data-hund-erster]" : "#main", neu ? `${name} ist dazugekommen.` : `${name} ist gespeichert.`);
    statusBand(neu ? `${name} ist dazugekommen.` : `${name} ist gespeichert.`);
  };
}
function hundEntfernenBlatt(h) {
  const o = el(`<div class="ovl"><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(h.hund)} entfernen" data-hund-weg-blatt>
    <p class="disp" style="font-size:1.1875rem;margin:0 0 6px">${esc(h.hund)} entfernen?</p>
    <p class="klein" style="margin:0 0 12px">Die Angaben zu ${esc(h.hund)} werden von diesem Gerät gelöscht.</p>
    <div class="aktionen"><button type="button" class="btn btn-ghost" data-weg-nein>Behalten</button><button type="button" class="btn btn-sun" data-weg-ja>Entfernen</button></div></div></div>`);
  document.body.appendChild(o); dialogFokus(o);
  const zu = () => o.remove();
  escFalle(o, zu);
  o.addEventListener("click", (e) => { if (e.target === o || e.target.closest("[data-weg-nein]")) zu(); });
  const ja = o.querySelector("[data-weg-ja]");
  ja.onclick = () => {
    if (ja.disabled) return;
    ja.disabled = true;
    const rest = weitereHunde().filter((x) => x.id !== h.id);
    if (rest.length) S.weitereHunde = rest; else delete S.weitereHunde;
    if (S.aktiverHund === h.id) delete S.aktiverHund;
    sichern(); zu(); zeigeProfil();
    fokusNach(weitereHunde().length ? "#hunde-karte [data-hund-erster]" : "#main", `${h.hund} ist entfernt.`);
    statusBand(`${h.hund} ist entfernt.`);
  };
}

// ---------- Profil ----------
// Hinweis zur Passung im Profil (Vorgang 2026-12-01-2357, Roadmap „Hund-Profil zeigt den Hinweis zur Passung“): eine Textstelle, genau einmal
// auf der Profilseite, mit und ohne Hund, auch bei GEGENUEBER aus. „vor allem“ statt „nur“, weil passung() außer den vier Merkmalen auch
// Lebensphase, Nähe und Gassi-Zeiten rechnet (Gewichte 22, 22, 18 und 16 + 8 + 14 von 132); „Wenn … zusammenbringt“, weil 1.0 ohne Konto
// niemanden zusammenbringt. Englisch in www/sprache-en-5.js; geprüft in „Fertig-Bild: …“ (Zeile „Profil erklärt die Passung (DE und EN)“).
const PASSUNG_HINWEIS = `Wenn ${MARKE} Hunde zusammenbringt, rechnet die Passung vor allem mit Größe, Energie, Spielweise und Verträglichkeit. Rasse, Geschlecht und Foto zählen nie.`;
// Steht der Aufklapper „Faires Matching“ auf der Seite (Altfassung, GEGENUEBER, Konto in der Startstadt), sagt er die Regel schon; dann
// fällt der Satz weg, damit die Seite sie nicht doppelt nennt und unter 1,5 Bildschirmen bleibt (Prüfung „Profil aufgeräumt“).
const fairesMatchingDa = () => !(SCHLANK && !GEGENUEBER && !(window.ROODLE_KONTO && nachbarnHier()));
const passungHinweisHtml = () => fairesMatchingDa() ? "" : `<p class="klein" data-passung-hinweis style="margin:10px 0 0">${esc(PASSUNG_HINWEIS)}</p>`;
function zeigeProfil() {
  if (nurDogwalker()) return zeigeDogwalkerProfil();
  const m = $("main");
  $("#kopfrechts").textContent = "";
  const p = S.profil;
  m.innerHTML = "";
  // Die Selbstkarte ist die Deck-Karte, wie andere sie sehen: Foto, Name, Rasse, Größe, Viertel.
  // Alles Weitere steht darunter. Ohne Foto (Altbestand) bleibt der Pfoten-Kreis im Fuß.
  // Kurzstart: noch kein Hund. Eine Karte sagt das und bietet das Anlegen an, freiwillig; alles darunter (Stadt, Über roodle, Zurücksetzen) bleibt.
  if (kurzProfil()) {
    m.appendChild(el(`<section class="card" data-kurz-profil style="padding:16px;margin-bottom:13px">
      <p class="caps" style="margin:0">Dein Hund</p>
      <p class="disp" style="font-size:1.1875rem;margin:2px 0 6px">Noch kein Hundeprofil.</p>
      <p class="klein" style="margin:0 0 12px">${profilBrauchtAnmeldung() ? `Für die Runden brauchst du keins. Ein Hundeprofil legst du nach der Anmeldung mit deiner Mail-Adresse an.` : `Für die Runden brauchst du keins. Mit Hundeprofil sucht ${MARKE} die Runde des Tages nach eurem Tempo aus. Es bleibt auf diesem Gerät.`}</p>
      <button type="button" class="btn btn-sun btn-breit" id="kurz-hund-anlegen">Hundeprofil anlegen</button>${passungHinweisHtml()}</section>`));
    $("#kurz-hund-anlegen").onclick = () => hundeprofilAnlegen(() => zeigeOnboarding(1, { stadt: S.stadt, viertel: p.viertel || "", _ergaenzen: true }));
  } else {
  const vorschauFoto = p.hundFoto || p.foto;
  m.appendChild(el(`<section class="card" style="margin-bottom:13px" aria-label="So sehen andere deine Karte">
    <div class="vorschau">
      <div class="foto${vorschauFoto ? "" : " ohne-bild"}">${vorschauFoto ? `<img src="${esc(vorschauFoto)}" alt="${esc(p.hund)}">` : `<div class="leer"><svg class="kamera" viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/></svg><span>Hier erscheint dein Foto</span><button type="button" class="chip" id="foto-hinzufuegen">Foto hinzufügen</button></div>`}
        <div class="oben"><span class="beispiel">${GEGENUEBER ? "So sehen andere dich" : "Deine Karte"}</span></div>
        <div class="unten"><h2 class="disp">${esc(p.hund)} (${esc((p.geburt && geburtAlterText(p.geburt)) || fmtAlter(p.alter))}) & ${esc(p.name)}${p.halterAlter && p.alterSichtbar !== false ? ` (${p.halterAlter})` : ""}</h2>
        <p>${esc(p.rasse)} · ${esc(L(GROESSEN, p.groesse))} · ${esc(p.viertel)}</p></div>
      </div>
    </div>
    <div class="vorschau-fuss">
      <p class="klein" id="profil-energie">Energie: ${esc(p.energie === "hoch" ? "Hoch" : L(ENERGIEN, p.energie))}${p.hundGeschlecht ? " · " + esc(L(HUND_GESCHLECHT, p.hundGeschlecht)) + (p.kastriert === "nein" ? " (unkastriert)" : "") : ""}</p>
      ${(p.hundFotos || []).length > 1 ? `<div id="profil-weitere-fotos" style="display:flex;flex-wrap:wrap;gap:8px;margin:8px 0">${p.hundFotos.slice(1).map((f, i) => `<img src="${esc(f)}" alt="Weiteres Foto von ${esc(p.hund)} (${i + 2})" style="width:64px;height:64px;border-radius:14px;object-fit:cover">`).join("")}</div>` : ""}
      ${p.hundBio && p.hundBio.trim() ? `<div id="profil-ueber"><h3 class="disp" style="font-size:1.0625rem;margin:10px 0 2px">Über ${esc(p.hund || "euren Hund")}</h3><p style="margin:0">${esc(p.hundBio)}</p></div>` : ""}
      ${(p.halterFotos || []).length ? `<div id="profil-halter-fotos"><p class="klein" style="margin:10px 0 4px">Fotos von ${esc(p.name)}</p><div style="display:flex;flex-wrap:wrap;gap:8px">${p.halterFotos.map((f, i) => `<img src="${esc(f)}" alt="Foto von ${esc(p.name)} (${i + 1})" style="width:64px;height:64px;border-radius:14px;object-fit:cover">`).join("")}</div></div>` : ""}
      ${/* Lieblingsrouten antippbar, auch aus anderen Städten (Vorgang 2026-12-13-1346); gezeichnet von lieblingsroutenEinsetzen. */ ""}
      <div data-lieblingsrouten-platz></div>
      ${(p.spiel && p.spiel.length) || p.spielFrei ? `<p><b>Spielt gern:</b> ${esc((p.spiel || []).map((x) => L(SPIEL, x)).join(", "))}${(p.spiel || []).length && p.spielFrei ? ", " : ""}${p.spielFrei ? `<span translate="no">${esc(p.spielFrei)}</span>` : ""}</p>` : ""}
      ${gassiRouten().length || hundePlatz() ? `<p style="margin:6px 0 0;display:flex;flex-wrap:wrap;gap:6px">${gassiRouten().length ? `<button type="button" class="chip" id="lieblingsrouten-waehlen" style="margin:0">${(p.lieblingsrouten || []).length ? "Lieblingsrouten ändern" : "Lieblingsrouten wählen"}</button>` : ""}${hundePlatz() ? hundNeuKnopfHtml() : ""}</p>` : ""}${passungHinweisHtml()}${(() => {
      // Ehrlich statt anspornend: EINE Zeile, die benennt was fehlt - kein
      // Prozentbalken, kein „Profil zu 60 % vollständig", keine Belohnung wenn
      // es voll ist (dann steht hier nichts). Wer nichts ergänzen will, wird
      // auch nicht daran erinnert: die Zeile lebt nur im Profil-Tab.
      const fehlt = [
        !p.hundFoto && `ein Foto von ${p.hund}`,
        // Die App legt den Anfang selbst hin („Balus größtes Laster: ") - zählt sie
        // ihn als fertigen Satz, schaltet sich die einzige Stelle ab, die noch
        // daran erinnert. Ein Fehltipper genügte (Zielnutzer-Fund Anja, 25.08.).
        (!p.hundBio || /[:,…]\s*$/.test(p.hundBio)) && `ein Satz über ${p.hund}`,
        !p.foto && "ein Foto von dir",
      ].filter(Boolean);
      if (!fehlt.length) return "";
      // Ein ruhiger Satz ohne Pflichtton; der Knopf steht darunter in eigener Zeile.
      const teile = fehlt.map((f) => f.replace(/^ein Satz /, "einen Satz "));
      // Jeder Teil steht in einem eigenen Textknoten, damit sprache.js ihn einzeln übersetzt (Design-Durchgang 15.12.2026: der Satz
      // blieb auf Englisch deutsch, weil die Aufzählung als Ganzes kein Eintrag im Wörterbuch ist). Gelesen bleibt er wortgleich.
      const stueck = teile.map((t) => `<span>${esc(t)}</span>`);
      const aufzaehlung = stueck.length > 1 ? stueck.slice(0, -1).join(", ") + " und " + stueck[stueck.length - 1] : stueck[0];
      return `<div id="profil-luecken" style="margin:11px 0 0;border-top:1px solid var(--edge);padding-top:9px">
        <p class="klein" style="margin:0">Du kannst noch ergänzen: ${aufzaehlung}.</p>
        <p style="margin:8px 0 0"><button type="button" class="chip" id="luecken-fuellen" style="white-space:nowrap">Profil vervollständigen</button></p></div>`;
    })()}</div></section>`));
  }
  // Derselbe Weg wie „Ergänzen": Schritt 1 des Formulars hat die Fotoauswahl für den Hund.
  const fotoKnopf = $("#foto-hinzufuegen");
  if (fotoKnopf) fotoKnopf.onclick = () => zeigeOnboarding(1, { ...p, stadt: S.stadt, _bearbeiten: true });
  const fuellen = $("#luecken-fuellen");
  // In den Schritt springen, in dem das Fehlende steht: wer „ein Foto von dir"
  // liest und auf „Ergänzen" tippt, landete auf „Dein Hund." und musste erst
  // weiterklicken (Zielnutzer-Fund Anja, 25.08.).
  if (fuellen) fuellen.onclick = () => zeigeOnboarding(
    (!p.hundFoto || !p.hundBio || /[:,…]\s*$/.test(p.hundBio)) ? 1 : 2, { ...p, stadt: S.stadt, _bearbeiten: true });
  lieblingsroutenEinsetzen(document.querySelector("[data-lieblingsrouten-platz]"), p);
  const lieblingKnopf = $("#lieblingsrouten-waehlen");
  if (lieblingKnopf) lieblingKnopf.onclick = () => {
    const routen = gassiRouten();
    // Einträge der gewählten Stadt, mit oder ohne Stadt davor (Vorgang 2026-12-13-1346).
    const hier = (k) => { const e = lieblingLesen(k); return e && e.stadt === S.stadt && routen.some((r) => r.key === e.key) ? e.key : null; };
    const gewaehlt = new Set((p.lieblingsrouten || []).map(hier).filter(Boolean));
    const o = el(`<div class="ovl"><div class="sheet" role="dialog" aria-modal="true" aria-label="Lieblingsrouten">
      <p class="disp" style="font-size:1.1875rem;margin:0 0 6px">Unsere Lieblingsrouten</p>
      <p class="klein" id="lr-zahl" style="margin:0 0 10px"></p>
      <div style="max-height:46vh;overflow:auto">${routen.map((r) => `<label style="display:flex;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid var(--edge)">
        <input type="checkbox" data-lr="${esc(r.key)}" ${gewaehlt.has(r.key) ? "checked" : ""}><span>${esc(r.name)}</span></label>`).join("")}</div>
      <div class="aktionen">
        <button class="btn btn-sun" id="lr-ok">Fertig</button>
        <button class="btn btn-ghost" id="lr-zu">Abbrechen</button>
      </div></div></div>`);
    document.body.appendChild(o); dialogFokus(o);
    const zahl = () => { o.querySelector("#lr-zahl").textContent = `${gewaehlt.size} von ${LIEBLING_MAX} gewählt`; };
    zahl();
    o.addEventListener("change", (e) => {
      const c = e.target.closest("[data-lr]"); if (!c) return;
      if (c.checked) {
        if (gewaehlt.size >= LIEBLING_MAX) { c.checked = false; statusBand(`Mehr als ${LIEBLING_MAX} Lieblingsrouten gehen nicht. Nimm erst eine ab.`); return; }
        gewaehlt.add(c.dataset.lr);
      } else gewaehlt.delete(c.dataset.lr);
      zahl();
    });
    o.querySelector("#lr-zu").onclick = () => o.remove();
    o.addEventListener("click", (e) => { if (e.target === o) o.remove(); });
    escFalle(o, () => o.remove());
    o.querySelector("#lr-ok").onclick = () => {
      // Routen anderer Städte (nach einem Umzug) bleiben unberührt stehen, ebenso ältere Einträge ohne Stadt, die diese Stadt nicht kennt.
      // Die der gewählten Stadt werden mit Stadt gespeichert, damit ein Tipp im Profil sie später auch aus einer anderen Stadt öffnet.
      const fremde = (p.lieblingsrouten || []).filter((k) => { const e = lieblingLesen(k); return !!e && !(e.stadt === S.stadt && (!e.alt || routen.some((r) => r.key === e.key))); });
      p.lieblingsrouten = [...routen.filter((r) => gewaehlt.has(r.key)).map((r) => lieblingSchluessel(S.stadt, r.key)), ...fremde].slice(0, LIEBLING_MAX);
      sichern(); o.remove(); zeigeProfil();
    };
  };
  if (weitereHunde().length) m.appendChild(hundeKarte());
  const hundNeuKnopf = $("#hund-hinzufuegen");
  if (hundNeuKnopf) hundNeuKnopf.onclick = () => hundBlatt(null);
  const liste = el(`<section class="card" style="padding:4px 16px"></section>`);
  m.appendChild(liste);
  const zeilen = [
    // Die Stadt MUSS in den Entwurf: sie steht im Zustand, nicht im Profil - ohne
    // sie fiel Schritt 2 auf München zurück und warf beim Speichern das Viertel
    // weg. Drei Personas sind unabhängig genau da hineingelaufen (25.08.).
    ["Stadt ändern", `Gerade: ${stadtName()}${p.viertel ? ` · ${p.viertel}` : ""}`, () => stadtAendernDialog()],
    // Im Kurzstart steht das Anlegen in der Karte oben; eine zweite Zeile dafür wäre doppelt.
    ...(kurzProfil() ? [] : [["Profil bearbeiten", "Hund, Halter, Viertel, Zeiten", () => zeigeOnboarding(1, { ...p, stadt: S.stadt, _bearbeiten: true })]]),
    ["Meine Daten exportieren", "Alles als Text zum Kopieren · deine Daten gehören dir", () => {
      const daten = JSON.stringify(S, null, 2);
      // 16px im Textfeld (iOS zoomt sonst die ganze Seite) + echte Dialog-Semantik.
      const o = el(`<div class="ovl"><div class="sheet" role="dialog" aria-modal="true" aria-label="Deine Daten">
        <p class="disp" style="font-size:1.1875rem;margin:0 0 6px">Deine Daten</p>
        <p class="klein" style="margin:0 0 10px">Alles, was ${MARKE} über euch weiß. Es liegt nur auf diesem Gerät.</p>
        <textarea readonly aria-label="Deine Daten als Text" style="width:100%;height:200px;border:1.5px solid var(--edge);border-radius:14px;padding:10px;font-size:1rem;font-family:ui-monospace,monospace">${esc(daten)}</textarea>
        <div class="aktionen">
          <button class="btn btn-sun" id="exp-kopieren">Kopieren</button>
          <button class="btn btn-ghost" id="exp-zu">Schließen</button>
        </div></div></div>`);
      document.body.appendChild(o); dialogFokus(o);
      o.querySelector("#exp-zu").onclick = () => o.remove();
      o.addEventListener("click", (e) => { if (e.target === o) o.remove(); });
      escFalle(o, () => o.remove());
      o.querySelector("#exp-kopieren").focus();
      o.querySelector("#exp-kopieren").onclick = async () => {
        try { await navigator.clipboard.writeText(daten); statusBand("Kopiert. Deine Daten sind in der Zwischenablage."); }
        catch { o.querySelector("textarea").select(); document.execCommand("copy"); statusBand("Kopiert."); }
      };
    }],
  ];
  zeilen.forEach(([t, s, fn]) => {
    const z = el(`<button type="button" class="zeile" style="width:100%;background:none;border:0;border-bottom:1px solid var(--edge);font-family:inherit;text-align:left;cursor:pointer;color:inherit"><div class="t"><b>${esc(t)}</b><span>${esc(s)}</span></div><span aria-hidden="true">›</span></button>`);
    z.onclick = fn; liste.appendChild(z);
  });
  // Mitteilungen: eigener Punkt, nur wo es Chats und Treffs gibt. Ohne Schalter steht er da, ist aber nicht bedienbar und verspricht nichts.
  if (GEGENUEBER) {
    const mAn = MITTEILUNGEN_ERLAUBT && S.mitteilungen === true;
    const mk = el(`<section class="card" id="mitteilungen" style="padding:12px 16px;margin-top:13px">
      <label style="display:flex;gap:10px;align-items:center"><input type="checkbox" id="mitt-schalter" ${MITTEILUNGEN_ERLAUBT ? "" : "disabled"} ${mAn ? "checked" : ""}><b>Mitteilungen</b></label>
      <p class="klein" id="mitt-text" style="margin:6px 0 0">${MITTEILUNGEN_ERLAUBT
        ? "Aus, bis du sie einschaltest. Es meldet sich nur eine Antwort in deinen Chats oder auf deinen Treff, ohne Namen, ohne Nachrichteninhalt, ohne Zahl am App-Symbol."
        : "Noch nicht verfügbar. Später gibt es hier einen Schalter, der aus bleibt, bis du ihn einschaltest. Heute sendet ${MARKE} nichts."}</p></section>`);
    m.appendChild(mk);
    mk.querySelector("#mitt-schalter").onchange = (e) => {
      if (!MITTEILUNGEN_ERLAUBT) { e.target.checked = false; return; }
      if (e.target.checked) S.mitteilungen = e.target.checked === true; else delete S.mitteilungen;
      sichern();
    };
  }
  // „Über roodle" in vier Aufklappern (16.10.2026, UX-Durchsicht: rund 150 Wörter am Stück).
  // Zu sind sie eine Zeile hoch, offen steht derselbe Text wie vorher. Die Aussagen sind unverändert.
  m.appendChild(el(`<section class="card" style="padding:12px 16px;margin-top:13px">
    <p class="caps" style="margin-bottom:2px">Über <span style="text-transform:none">${MARKE}</span></p>
    <details class="auf"><summary>Was hier echt ist</summary>
      ${GEGENUEBER
        ? `<p>Die Viertel sind echtes ${esc(stadtName())}, die Entfernungen grob geschätzte Luftlinien
      zwischen den Vierteln, deshalb steht überall „ca." davor. Alle anderen Menschen und Hunde
      sind gekennzeichnete Beispiel-Profile, echtes Matching mit Nachbarn kommt in einer späteren
      Version. Matches mit Beispielen entstehen automatisch bei guter Passung.</p>`
        : `<p>Die Gassirunden sind echt: Wege aus OpenStreetMap, Leinenregeln dort, wo sie belegt sind,
      die Viertel sind echtes ${esc(stadtName())}. Entfernungen sind grob geschätzte Luftlinien,
      deshalb steht „ca." davor. ${SCHLANK_OHNE_KONTO() ? `Andere Menschen und Hunde zeigt ${MARKE} nicht, und es erfindet keine.` : SCHLANK ? "" /* Mit Konto in der Startstadt zeigt roodle Nachbarn (Vorgang 2026-12-20-1953, Abnahme Fund C5). */ : `Andere Menschen und Hunde zeigt ${MARKE} in dieser Version nicht:
      Nachbarn finden und Hundetreffen kommen in einer späteren Version, mit echten Menschen und
      nicht mit erfundenen.`}</p>`}
      ${PREMIUM_SICHTBAR ? "" /* Mit plus stimmt „weder Einnahmen“ nicht mehr (Vorgang 2026-12-19-1309, Abnahme Fund B3). */ : `<p><b><span>${MARKE}</span> gibt zurück:</b> Wenn ${MARKE} eines Tages Geld verdient,
      wollen wir einen Teil an Hunde in Not geben. Heute ist das ein Vorsatz und kein Versprechen: es gibt weder Einnahmen
      noch eine ausgewählte Organisation. Sobald beides steht, sagen wir hier, wer es ist.</p>`}</details>
    <details class="auf"><summary>Deine Daten</summary>
      <p>${kontoKarteHier() && window.ROODLE_KONTO // Mit Konto (19.10.2026): Server genannt; außerhalb der Startstadt nur für Angemeldete, sonst wie 1.0.
        ? "Ohne Anmeldung bleibt alles auf diesem Gerät. Meldest du dich an und übernimmst dein Profil, liegt es zusätzlich in deinem Konto bei unserem Anbieter in der EU, und dort laufen dann auch deine Wuffs, Matches und Nachrichten (Datenschutz, Abschnitt 12). Kein Tracking. Löschen jederzeit über"
        : "Alles bleibt auf diesem Gerät. Kein Konto, kein Server, kein Tracking. Löschen jederzeit über"}
      „Alles zurücksetzen" ganz unten${kontoSatzHier() ? ", das Konto unter Konto, „Konto löschen“" : ""}.</p></details>
    ${!fairesMatchingDa() ? "" : `<details class="auf"><summary>Faires Matching</summary>
      <p>${GEGENUEBER ? "" : window.ROODLE_KONTO ? "Mit einem Konto läuft das Matching nach dieser Regel: " : "Matching kommt in einer späteren Version. Dein Profil ist dafür schon vorbereitet, und die Regel steht fest: "}Die Passung rechnet mit Größe, Energie, Spielweise, Verträglichkeit, Lebensphase (Welpe,
      erwachsen, Senior), Nähe und Gassi-Zeiten. „Braucht Zeit zum Warmwerden"
      zählt dabei für beide Seiten, auch wenn es der andere Hund angegeben hat.
      Geschlecht, Rasse und Aussehen fließen nie ein.</p></details>`}
    <details class="auf"><summary>Fragen & Support</summary>
      <p>${SUPPORT_KONTAKT
        ? `Support: ${esc(SUPPORT_KONTAKT)}. Wir antworten in der Regel innerhalb von 48 Stunden.`
        : "Die Support-Adresse wird mit dem Store-Release eingerichtet und steht dann genau hier."}</p>
      ${SUPPORT_KONTAKT ? `<p><a class="btn btn-ghost" data-feedback href="${esc(feedbackMailto())}">Feedback geben</a></p>
      <p class="klein">Das öffnet einen Mail-Entwurf an ${esc(SUPPORT_KONTAKT)}. Gesendet wird erst, wenn du in deiner Mail-App auf Senden tippst. Ohne eingerichtete Mail-App schreib uns einfach an diese Adresse.</p>` : ""}
      <p>${DATENSCHUTZ_URL
        ? `<a href="${esc(DATENSCHUTZ_URL)}" target="_blank" rel="noopener">Datenschutz</a>`
        : "Die Datenschutzerklärung wird mit dem Store-Release eingerichtet und steht dann genau hier."}</p></details>
    <p class="klein" style="margin:10px 0 0">${MARKE} ist ab 18 · ${esc(stadtName())}</p>
  </section>`));
  // Version 1.1: die Konto-Karte kommt aus konto.js (Anmelden, Profil ins Konto, Konto löschen). Version 1.0 lädt die Datei
  // nicht, dann ist window.ROODLE_KONTO leer und hier steht nichts.
  // Ins Konto geht nur ein Hundeprofil; aus dem Kurzstart kommt die volle Konto-Karte erst, wenn der Hund angelegt ist.
  // Außerhalb der Startstadt (STARTSTADT) erscheint sie nur für schon Angemeldete, und konto.js zeigt dann nur Abmelden und Konto löschen.
  if (window.ROODLE_KONTO && !kurzProfil() && kontoKarteHier()) m.appendChild(window.ROODLE_KONTO.karte());
  // Ohne Hund (Vorgang 2026-11-23-1932): Entdecken und die Review-Notiz führen über „Profil, Konto, Anmelden“. Damit der Weg auffindbar ist,
  // steht die Karte „Konto“ auch ohne Hund da, wo Hinweise aufs Konto gelten (nachbarnHier: Startstadt oder Prüfadresse), sagt, dass zuerst
  // das Hundeprofil kommt, und öffnet mit einem Tipp das Hundeformular. Anmelden gibt es hier nicht. Eigene Kennung, weil konto.js
  // „#konto-karte“ bei jedem Statuswechsel neu zeichnet.
  if (window.ROODLE_KONTO && kurzProfil() && nachbarnHier()) {
    m.appendChild(el(`<section class="card" id="konto-ohne-hund" data-konto-ohne-hund style="padding:12px 16px;margin-top:13px" aria-label="Konto">
      <p class="caps" style="margin-bottom:2px">Konto</p>
      <p class="klein" style="margin:0 0 8px">${profilBrauchtAnmeldung() ? "Erst anmelden, dann legst du das Hundeprofil an." : "Für ein Konto zuerst das Hundeprofil anlegen."}</p>
      <button type="button" class="btn btn-sun" id="konto-hund-anlegen">Hundeprofil anlegen</button></section>`));
    $("#konto-hund-anlegen").onclick = () => hundeprofilAnlegen(() => zeigeOnboarding(1, { stadt: S.stadt, viertel: p.viertel || "", _ergaenzen: true }));
  }
  // Angemeldet ohne Hund (Vorgang 2026-12-20-2330, Abnahme 15.12.2026 Fund B6): „Alles zurücksetzen“ löscht nur das Gerät und meldet nicht ab.
  // Wer danach angemeldet ist, findet hier immer Abmelden und Konto löschen (Apple 5.1.1(v)), in jeder Stadt; konto.js zeigt dann nur diese
  // zwei Zeilen und nichts, was einen Hund braucht. Die Kontowege hängen an der Anmeldung, nicht am Hundeprofil.
  if (window.ROODLE_KONTO && kurzProfil() && kontoAngemeldet()) m.appendChild(window.ROODLE_KONTO.karte({ ohneHund: true }));
  { const ru = rundenAusKonto(); if (ru) m.appendChild(ru.karte()); }
  // roodle plus (www/premium.js): die Karte nur, wo plus kaufbar ist (Schalter, Konto am Ort, mindestens ein Vorteil an) oder für Käufer
  // mit laufendem plus als Zeile „roodle plus verwalten“ (karteArt, Vorgang 2026-12-19-1645); sonst steht nichts von plus da.
  if (window.ROODLE_PREMIUM && window.ROODLE_PREMIUM.karteArt()) m.appendChild(window.ROODLE_PREMIUM.karte());
  // Zurücksetzen steht ganz unten und für sich: es zerstört, also teilt es sich keine Liste mit
  // Bearbeiten und Export. Der Weg über die Bestätigung bleibt derselbe.
  const ende = el(`<section class="card" style="padding:4px 16px;margin-top:26px"><button type="button" class="zeile" style="width:100%;background:none;border:0;font-family:inherit;text-align:left;cursor:pointer;color:inherit"><div class="t"><b>Alles zurücksetzen</b><span>${GEGENUEBER ? "Wischer, Chats und Profil" : "Profil und Rückschau"} löschen · nur auf diesem Gerät</span></div><span aria-hidden="true">›</span></button></section>`);
  ende.querySelector("button").onclick = () => {
    if (!confirm("Wirklich alles löschen? Das betrifft nur dieses Gerät.")) return;
    localStorage.removeItem("roodle-app"); entwurfLoeschen(); location.reload();
  };
  m.appendChild(ende);
}

// Felix, 16.10.2026: Die Stadt lässt sich im Profil direkt ändern, nicht nur versteckt in „Profil bearbeiten“.
// Erst die Stadt, dann ihr Viertel (die Viertel gehören zur Stadt). Gewechselt wird über stadtWechseln():
// Matches, Chats und Runden der alten Stadt bleiben beiseitegelegt und kommen beim Zurückwechseln wieder.
// `vorwahl`: eine Stadt, die schon gewählt dasteht (aus der leeren Stadt). Gewechselt wird erst mit „Wechseln“.
function stadtAendernDialog(vorwahl) {
  let wahl = vorwahl && STAEDTE[vorwahl] ? vorwahl : S.stadt, viertel = S.profil.viertel, suche = "";
  const o = el(`<div class="ovl"><div class="sheet" role="dialog" aria-modal="true" aria-label="Stadt ändern">
    <p class="disp" style="font-size:1.1875rem;margin:0 0 4px">Stadt ändern</p>
    <p class="klein" style="margin:0 0 10px">Deine ${GEGENUEBER ? "Matches und Runden" : "Runden und deine Rückschau"} aus ${esc(stadtName())} bleiben gespeichert.</p>
    <input id="sw-suche" placeholder="Stadt suchen" autocomplete="off" autocapitalize="words" aria-label="Stadt suchen" style="width:100%;margin-bottom:8px">
    <div id="sw-staedte"></div>
    <p class="klein" id="sw-rest" style="margin:5px 0 0"></p>
    <p class="caps" style="margin:12px 0 6px">Dein Viertel${kurzProfil() ? ' <span class="optional" style="text-transform:none">(freiwillig)</span>' : ""}</p>
    <div id="sw-viertel"></div>
    <p class="fehler" id="sw-fehler" role="alert" style="display:none"></p>
    <div class="aktionen">
      <button class="btn btn-ghost" id="sw-zu">Abbrechen</button>
      <button class="btn btn-sun" id="sw-ok">Wechseln</button>
    </div></div></div>`);
  const zeichne = () => {
    // Dieselbe Suche wie Kurzstart und altes Formular (stadtSuche), mit der Zahl der Runden neben jeder Stadt.
    const { keys, satz } = stadtSuche(wahl, suche);
    o.querySelector("#sw-staedte").innerHTML = keys.length ? chipGruppe("swstadt", keys.map((k) => [k, stadtChipMitRunden(k)]), [wahl]) : "";
    o.querySelector("#sw-rest").textContent = satz;
    const vs = VIERTEL_VON(wahl);
    if (!vs.includes(viertel)) viertel = null;
    o.querySelector("#sw-viertel").innerHTML = chipGruppe("swviertel", vs.map((v) => [v, v]), viertel ? [viertel] : []);
  };
  zeichne();
  document.body.appendChild(o); dialogFokus(o);
  const zu = () => o.remove();
  o.addEventListener("click", (e) => {
    if (e.target === o) return zu();
    const c = e.target.closest(".chip"); if (!c) return;
    const gruppe = c.closest("[data-chips]"); if (!gruppe) return;
    const wert = c.dataset.v ?? c.dataset.wert ?? c.getAttribute("data-value");
    if (gruppe.dataset.chips === "swstadt") { wahl = wert; zeichne(); }
    if (gruppe.dataset.chips === "swviertel") { viertel = wert; zeichne(); }
  });
  escFalle(o, zu);
  o.querySelector("#sw-suche").addEventListener("input", (e) => { suche = e.target.value; zeichne(); });
  orteLaden().then((ok) => { if (ok && o.isConnected) zeichne(); });
  o.querySelector("#sw-zu").onclick = zu;
  o.querySelector("#sw-ok").onclick = () => {
    if (!viertel && !kurzProfil()) { const f = o.querySelector("#sw-fehler"); f.style.display = ""; f.textContent = "Wähl noch dein Viertel."; return; }
    if (wahl === S.stadt && (viertel || "") === (S.profil.viertel || "")) return zu();
    const alteStadtName = stadtName();
    S.profil.viertel = viertel || "";
    const gewechselt = stadtWechseln(wahl);
    sichern(); zu(); starteApp();
    if (gewechselt) bandNachWechsel = `Willkommen in ${stadtName()}. Deine ${GEGENUEBER ? "Matches und Runden" : "Runden und deine Rückschau"} aus ${alteStadtName} bleiben gespeichert, sie sind wieder da, wenn du zurückwechselst.`;
  };
}

// ---------- Rahmen ----------
function wechsle(tab, chatId) {
  // Ohne Hund gibt es weder Entdecken noch Matches: wer als Dogwalker da ist, landet in der Community.
  if (nurDogwalker() && (tab === "entdecken" || tab === "matches")) tab = "community";
  // Ein Reiter, der in dieser Stadt nicht dasteht (etwa Entdecken nach dem Wechsel aus München weg), führt zum ersten Reiter: Runden.
  if (!tabsJetzt().includes(tab)) tab = START_TAB;
  if (tab !== "chats") dwChatOffen = null;
  // Offene Dialoge beim Tabwechsel SCHLIESSEN statt den Wechsel zu verweigern:
  // vorher lief der Wechsel hinter dem Dialog weiter (Leiste sagte „Community",
  // dahinter lag das Deck). Blockieren wäre gefährlicher - ein liegengebliebener
  // Overlay-Rest würde die ganze Navigation lahmlegen.
  document.querySelectorAll(".ovl").forEach((o) => o.remove());
  // Auch Status-Bänder: das Zurückholen-Band überlebte den Tabwechsel, und ein
  // Klick darauf renderte das Deck unter der falschen Tab-Markierung (Rückkehr-
  // Fund). Wer den Tab wechselt, ist mit der Karte fertig.
  document.querySelectorAll(".status-band").forEach((x) => x.remove());
  zurueckStapel = [];
  // Das feste Deck gilt nur für Entdecken mit Karte. Jede andere Seite scrollt wieder,
  // sonst wäre sie hinter body{overflow:hidden} abgeschnitten.
  document.body.classList.remove("deck-fest", "auf-start");
  // Eine vorgemerkte Meldung überlebt genau dieses Aufräumen - sie gehört zum
  // Wechsel, nicht zur alten Karte.
  if (bandNachWechsel) { const t = bandNachWechsel; bandNachWechsel = null; setTimeout(() => statusBand(t), 0); }
  if (tab === "matches") S.matchesGesehen = Date.now(); // Reiter geöffnet: das Badge ist weg, bis etwas Neues kommt
  S.tab = tab; sichern();
  document.querySelectorAll("nav.leiste .n").forEach((n) => {
    const an = n.dataset.tab === tab;
    n.classList.toggle("an", an);
    if (an) n.setAttribute("aria-current", "page"); else n.removeAttribute("aria-current");
  });
  window.scrollTo(0, 0);
  const nb = nachbarnAusKonto();
  ({ entdecken: GEGENUEBER || nb ? zeigeDeck : () => zeigeLeer("entdecken"),
     matches: GEGENUEBER || nb ? zeigeMatches : () => zeigeLeer("matches"),
     chats: GEGENUEBER || DOGWALKER || nb ? zeigeChats : () => zeigeLeer("chats"),
     community: zeigeCommunity, profil: zeigeProfil }[tab]
    || (GEGENUEBER ? zeigeDeck : zeigeCommunity))();
  // Die Seitenueberschrift steht FEST im Grundgeruest, nicht in main: jede Seite
  // setzt main.innerHTML neu, und die Community-Seite baut sich nach dem Laden der
  // Karte noch einmal auf - eine eingefuegte Ueberschrift war danach weg. Sie ist
  // nur fuer den Screenreader da; sichtbar nennt die Tab-Leiste den Seitennamen.
  // (Zielnutzer-Fund 06.09.: 2353 Pixel ohne eine einzige Ueberschrift, elf davon
  // optisch als solche gesetzt.)
  const tabName = { entdecken: "Entdecken", matches: "Matches", chats: "Chats",
    community: GEGENUEBER || reiterLeerAn() ? "Community" : "Runden", profil: "Profil" }[tab] || MARKE;
  const titel = $("#seitentitel");
  if (titel) titel.textContent = tabName;
  // Großer Seitentitel je Reiter (Design-Durchgang Paket 2, Felix 15.12.2026): dieselbe h1 wird im App-Alltag sichtbar; im Onboarding
  // und auf Unterseiten (Dogwalker, Deine Stadt) bleibt sie nur für den Screenreader. Die Klasse hängt an body, main wird neu gesetzt.
  document.body.classList.add("reiter-titel");
  // Reiterwechsel ansagen (Zugänglichkeit Nr. 23): Der Bildschirm zeigt den neuen Reiter, die Vorlesehilfe hörte nichts.
  // Der erste Aufbau beim Start bleibt still, ebenso ein Neuzeichnen im selben Reiter.
  if (angesagterTab !== null && angesagterTab !== tab) melde(`${tabName}, Reiter gewählt`);
  angesagterTab = tab;
}
let angesagterTab = null;

function starteApp() {
  // Onboarding vorbei - seine Entwurf-Sammler dürfen im App-Alltag nie mehr feuern.
  if (obListener) { obListener.abort(); obListener = null; }
  // Mit fertigem Profil hat kein Entwurf zu überleben (Flotten-Fund: ein
  // abgebrochenes Profil-Bearbeiten hinterließ dauerhaft einen verwaisten Key).
  entwurfLoeschen();
  $("nav.leiste").style.display = "";
  // Stadt und Anmeldung bestimmen die Leiste: nach jedem Stadtwechsel (stadtAendernDialog, Formular, Profil aus dem Konto) neu rechnen.
  leisteNachStadt();
  badgeMatches();
  wechsle(S.tab && (S.profil || nurDogwalker()) ? S.tab : START_TAB);
  // Nach einem Stadtwechsel gehören die geladenen Nachbarn zur ALTEN Stadt - mit
  // Vierteln, die es hier gar nicht gibt. Dann nachladen und neu zeichnen. Läuft
  // absichtlich NACH dem ersten Render: der Bildschirm steht sofort, die Karten
  // kommen nach, wie beim Start auch.
  if ((S.profil || nurDogwalker()) && geladeneStadt !== S.stadt) {
    // Die Nachbarn der ALTEN Stadt dürfen keine Sekunde stehen bleiben: nach der
    // Wahl von Berlin stand ein Münchner Profil im Deck, mit Foto, Münchner
    // Viertel und ohne Entfernung - und man konnte es anwuffen. Der Match landete
    // dann bei einem ganz anderen Hund (Zielnutzer-Fund, schwer, 25.08.).
    HUNDE = [];
    stadtLaedt = true;
    wechsle(S.tab || START_TAB);
    ladeHunde().then(() => { datenFehler = false; stadtLaedt = false; wechsle(S.tab || START_TAB); })
      .catch(() => { HUNDE = []; datenFehler = true; stadtLaedt = false; wechsle(S.tab || START_TAB); });
  }
}

// Mitternachts-Rollover auch bei OFFENER App (Härtungs-Fund): iOS lässt Apps tagelang
// offen liegen. Bei Rückkehr (visibilitychange) und einmal pro Minute prüfen, ob der
// Tag gewechselt hat - dann das Deck frisch rendern statt gestern "Morgen geht es
// weiter" anzuzeigen.
let rolloverTag = heuteISO();
function rolloverPruefen() {
  if (heuteISO() === rolloverTag) return;
  rolloverTag = heuteISO();
  if (S.profil && S.tab === "entdecken") zeigeDeck();
}
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") rolloverPruefen(); });
setInterval(rolloverPruefen, 60_000);

// Zwei Tabs derselben App (Flotten-Fund): der ältere In-Memory-Stand überschrieb
// beim nächsten sichern() still das Match aus dem anderen Tab. Schreibt ein anderer
// Tab, lädt dieser hier neu - ein Reload ist ehrlicher als stiller Datenverlust.
window.addEventListener("storage", (e) => {
  if (e.key === "roodle-app" || e.key === ENTWURF_KEY) location.reload();
});

// Die System-Textgröße kommt über `font: -apple-system-body` an der Wurzel an
// (style.css). Der Deckel steht seit 14.11.2026 bei 200 % (Vorgang „Große Systemschrift
// sauber tragen“, vorher 130 %): Reiterleiste, Karten, Felder und Knöpfe der Seiten von 1.0
// sind bei 200 % auf 390 px vermessen (Prüfung „Die System-Textgröße kommt an“). Darüber
// (die Bedienungshilfen-Stufen von iOS reichen bis über 300 %) bleibt es bei 200 %, wer
// noch größer liest, nimmt den Zoom von iOS. Das Wisch-Deck (nur mit Konto) ist bei 200 %
// nicht vermessen. Gemessen wird die ECHTE Wurzelgröße, nicht geraten.
function textgroesseDeckeln() {
  const html = document.documentElement;
  // Erst den eigenen Deckel WEGNEHMEN, dann messen. Sonst misst der zweite
  // Aufruf die 20,8 px, die der erste gesetzt hat, findet sie unter dem Maximum,
  // löscht den Deckel - und der dritte setzt ihn wieder. Der Deckel kippte damit
  // bei jedem zweiten App-Wechsel; bei 200 % System-Schrift lagen die Knöpfe
  // abwechselnd vor und hinter der Tab-Leiste (Rückkehr-Fund Renate).
  html.style.fontSize = "";
  const px = parseFloat(getComputedStyle(html).fontSize);
  if (!Number.isFinite(px) || px <= 0) return;
  const max = 16 * 2;
  if (px > max) html.style.fontSize = max + "px";
  html.dataset.textgroesse = Math.round(Math.min(px, max) / 16 * 100);
  // Ab 120 % System-Schrift werden die Feldränder kräftiger (nur mit SICHT_NEU, sonst bleibt die Klasse weg).
  html.classList.toggle("sicht-gross", SICHT_NEU && px / 16 >= 1.2);
}

(async function init() {
  if (SICHT_NEU) document.documentElement.classList.add("sicht-neu");
  // Mit SICHT_NEU folgt auch die Statusfarbe dem dunklen System (index.html trägt nur Weiß; die erste passende Angabe gilt).
  if (SICHT_NEU) { const m = document.createElement("meta"); m.name = "theme-color"; m.media = "(prefers-color-scheme: dark)"; m.content = "#17150F"; document.head.prepend(m); }
  if (MARKENSCHRIFT) document.documentElement.classList.add("markenschrift");
  textgroesseDeckeln();
  // iOS ändert die Textgröße zur Laufzeit, wenn man in den Einstellungen dreht
  // und zurückkommt - dann neu messen, nicht beim Start einfrieren.
  document.addEventListener("visibilitychange", () => { if (!document.hidden) textgroesseDeckeln(); });
  document.querySelectorAll("nav.leiste .n").forEach((n) => { n.onclick = () => wechsle(n.dataset.tab); });
  // Reiter, die es in dieser Version oder in dieser Stadt nicht gibt, verschwinden aus der Leiste (siehe GEGENUEBER und STARTSTADT).
  // Ohne Nachbarn heißt der Community-Reiter, was er zeigt: Runden.
  leisteNachStadt();
  // Onboarding braucht die Beispiel-Daten NICHT - es startet auch, wenn sie fehlen.
  // Ein Asset-Fehler darf nie eine stumme weiße App ergeben (Härtungs-Fund HOCH):
  // der Store-Reviewer sähe einen toten Start, der Nutzer einen toten Kauf.
  try {
    await ladeHunde();
  } catch (e) {
    HUNDE = [];
    datenFehler = true; // zeigeDeck() sagt es dann ehrlich statt „alles gesehen"
    if (S.profil) {
      $("main").innerHTML = '<div class="card deck-leer"><p class="gross">Da klemmt etwas.</p>' +
        '<p>Die Beispiel-Profile konnten nicht geladen werden.</p>' +
        '<button class="btn btn-sun" onclick="location.reload()">Neu laden</button></div>';
      $("nav.leiste").style.display = "";
      document.documentElement.dataset.bereit = "1";
      return;
    }
  }
  if (!S.profil && !nurDogwalker()) {
    // §3.3: ein unterbrochenes Onboarding macht dort weiter, wo es aufhörte.
    const entwurf = entwurfLaden();
    // Vorher hing die Wiederherstellung an Hundename ODER Halternamen. Wer Rasse,
    // Alter, Größe und Dampf ausgefüllt hatte, aber den Namen noch nicht, sah nach
    // einem Neustart den Willkommensschirm - als wäre die App frisch installiert,
    // während der Entwurf unangetastet im Speicher lag (Zielnutzer-Fund
    // Rückkehrerin, schwer). Jetzt zählt JEDE Eingabe.
    const hatSubstanz = entwurf && Object.entries(entwurf).some(([k, v]) =>
      k !== "schritt" && k !== "_bearbeiten" && k !== "alterSichtbar" && k !== "_zeit"
      && (Array.isArray(v) ? v.length > 0 : v !== null && v !== undefined && v !== ""));
    if (hatSubstanz) zeigeOnboarding(entwurf.schritt === 2 ? 2 : 1, entwurf);
    else zeigeOnboarding(0);
  } else {
    // Ein angefangenes BEARBEITEN überlebt den Neustart genauso wie das
    // Onboarding. Vorher landete man wieder im Profil-Tab, der Entwurf war weg,
    // und kein Wort sagte, dass gerade eine Eingabe verworfen wurde
    // (Zielnutzer-Funde Anja + Kollateralprüfung, 25.08.).
    const angefangen = entwurfLaden();
    if (angefangen && angefangen._bearbeiten
        && Date.now() - (angefangen._zeit || 0) < 12 * 3600 * 1000) {
      zeigeOnboarding(angefangen.schritt === 2 ? 2 : 1, angefangen);
      statusBand("Deine angefangene Änderung stand noch offen.");
    } else {
      // Ein Entwurf, der älter ist als ein halber Tag (oder gar nicht zum
      // Bearbeiten gehört), wird still weggeräumt statt mitgeschleppt.
      if (angefangen) entwurfLoeschen();
      starteApp();
    }
  }
  // Die Hoehe der Tab-Leiste MESSEN, nicht raten. Der Kartenfuss haelt sich mit
  // position:sticky darueber, damit die ODbL-Zeile nicht dahinter verschwindet -
  // und dafuer stand --leiste-h fest auf 62px. Bei 24 px Systemschrift waechst die
  // Leiste aber auf 68 px, und die Zeile lag wieder zu 20 px darunter (selbst
  // gemessen, 05.09.: derselbe Fehler eine Ebene tiefer). Eine feste Zahl ueber
  // etwas zu legen, das mitwaechst, geht nicht gut.
  const leisteMessen = () => {
    const n = document.querySelector("nav.leiste");
    if (!n) return;
    const h = Math.ceil(n.getBoundingClientRect().height);
    if (h > 0) document.documentElement.style.setProperty("--leiste-h", h + "px");
  };
  leisteMessen();
  if (typeof ResizeObserver === "function") {
    const nav = document.querySelector("nav.leiste");
    // BORDER-BOX beobachten. Standard ist die Content-Box - und die Leiste waechst
    // bei einem Safe-Area-Rand NUR ums Padding. Der Beobachter schwieg deshalb
    // genau in dem Fall, fuer den er da ist (selbst gemessen, 05.09.: Leiste 96 px,
    // --leiste-h blieb auf 62).
    if (nav) {
      try { new ResizeObserver(leisteMessen).observe(nav, { box: "border-box" }); }
      catch { new ResizeObserver(leisteMessen).observe(nav); }
    }
  }
  // Die App laeuft ab iOS 15.0, und die box-Option kennt WebKit erst ab 15.4 -
  // dort wird sie stillschweigend ignoriert und nur die Content-Box beobachtet.
  // Gedeckt ist es trotzdem: den Sicherheitsrand gibt es beim Start schon (die
  // direkte Messung oben), eine Drehung loest resize aus, und eine geaenderte
  // Systemschrift aendert auch die Content-Box.
  window.addEventListener("resize", leisteMessen);
  window.addEventListener("orientationchange", leisteMessen);

  // Bereit-Signal für den Wächter: der erste Render steht. Ohne das Signal riet
  // der Wächter mit pauschalen Wartezeiten (119 waitForTimeout, ~113 s Schlaf
  // pro Lauf) - jetzt wartet er auf DIESES Zeichen und legt nur eine kleine
  // Setzfrist nach. Für die App selbst ist die Zeile wirkungslos.
  document.documentElement.dataset.bereit = "1";
})();
