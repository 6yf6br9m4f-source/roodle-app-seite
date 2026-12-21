/* roodle plus, ausgeschaltet zurückgeholt am 13.12.2026 (Roadmap roodle, Etappe 2, erste Karte; Vorgang 2026-12-13-1658).
 *
 * Die Seite zum Abo und der Weg zur Kauf-Brücke (ios/App/App/RoodleKauf.swift, StoreKit 2). Alles hängt am Schalter PREMIUM_SICHTBAR in
 * app.js: Nur wenn er an ist, setzt das Profil die Karte „roodle plus“ ein (zeigeProfil), und nur von dort öffnet die Seite. Beim Laden tut
 * diese Datei nichts außer window.ROODLE_PREMIUM anzulegen; die Brücke wird erst gerufen, wenn die Seite offen ist.
 *
 * Was die Seite zeigt (Apples Pflichtangaben für ein Abo): je Produkt Name, Preis und Zeitraum so, wie StoreKit sie liefert, den Satz zur
 * automatischen Verlängerung, Links zu Apples Standard-Lizenzvertrag und zum Datenschutz, „Käufe wiederherstellen“ und „Abo verwalten“.
 * Liefert StoreKit nichts (Browser, kein Netz), steht dort ein ehrlicher Satz und darunter der vorgesehene Preis aus EMPFEHLUNG, ausdrücklich
 * nicht verbindlich (seit 13.12.2026, Vorgang 2026-12-13-1712); kaufen lässt sich dann nichts. Was plus enthält, sagen die eingeschalteten
 * Vorteile. Seit 20.12.2026 (Vorgang 2026-12-19-1645) erscheinen Karte und Seite nur, wo plusKaufbar() ja sagt: Schalter an, Konto am Ort
 * (nachbarnHier in app.js) und mindestens ein Vorteil an; ein Abo ohne Vorteil bietet die App nicht mehr an. Käufer mit laufendem plus behalten
 * in jeder Lage die Zeile „roodle plus verwalten“ (nurVerwalten).
 *
 * plus nur auf Wort des Servers (seit 13.12.2026, Vorgang 2026-12-13-1725, dritte Karte der Etappe): Ob plus gilt, sagt allein hatPlus(),
 * und hatPlus() sagt nur ja, wenn der Server (hat_plus() aus schema-008) für genau das angemeldete Konto ja gesagt hat. Die Antwort liegt nur
 * im Arbeitsspeicher dieser Seite (server), nie im Speicher des Geräts; abgemeldet oder mit einem anderen Konto gilt sie nicht mehr. Ohne
 * Verbindung gilt plus als nicht bestätigt, eine frühere Antwort gibt es dann nicht. Ein Kauf geht so: Die Brücke kauft mit der Kennung des
 * Kontos (appAccountToken) und gibt die signierte Transaktion zurück, diese Datei meldet sie über backend.js an die Server-Funktion
 * kauf-pruefen und fragt danach hat_plus(); erst wenn der Server bestätigt, beendet die Brücke den Kauf („abschliessen“). Wiederherstellen
 * meldet jeden aktiven Kauf ebenso. Ohne Anmeldung bietet die Seite keinen Kauf an. Jeder künftige Vorteil fragt nur hatPlus().
 * Seit 14.12.2026 (Vorgang 2026-12-14-0833): Scheitert die Meldung beim Kauf am Netz, meldet nachmelden() den gültigen Kauf dieses Kontos
 * beim nächsten Start mit Anmeldung und beim Öffnen der Seite erneut, solange der Server zu plus nicht ja sagt.
 * Seit 14.12.2026 (Vorgang 2026-12-14-1137): Ein wartender Kauf (Kaufanfrage) sagt auf der Seite, dass noch nichts freigeschaltet ist, ein
 * Abbruch bleibt still, ein Fehlschlag nennt einen kurzen Satz mit „Nochmal versuchen“ (kaufHtml).
 * Seit 14.12.2026 (Vorgang 2026-12-14-2324): „Käufe wiederherstellen“ nennt jedes Ergebnis mit einem eigenen Satz unter den Knöpfen
 * (wiederHtml): plus gilt, kein Abo gefunden, Server nicht erreichbar, abgebrochen.
 * Seit 15.12.2026 (Vorgang 2026-12-15-0346): Liefert Apple keine Produkte oder scheitert das Laden (auch nach PRODUKTE_FRIST_MS ohne
 * Antwort), steht der ruhige Satz mit „Nochmal versuchen“ da, es gibt keinen Kaufknopf, und kaufVorgang kauft nur ein geladenes Produkt.
 *
 * Seit 15.12.2026 (Vorgang 2026-12-15-1827): Auch Käufe, die die Brücke von sich aus meldet (Ereignis „neuerKauf“), schließt nur neuerKauf()
 * ab, und nur nach dem Ja des Servers; sonst bleiben sie bei Apple offen.
 * Seit 20.12.2026 (Vorgang 2026-12-19-2250): plusAuffrischen fragt den Stand auch nach jeder Anmeldung, bei Rückkehr in den Vordergrund und
 * bei wiederkehrendem Netz (die zwei letzten höchstens einmal je fünf Minuten) und zeichnet nach einer Änderung neu.
 * Seit 20.12.2026 (Vorgang 2026-12-20-0808): Gehört ein Abo zu einem anderen roodle-Konto (Antwort „anderes-konto“), sagen Kauf und
 * Wiederherstellen das mit eigenem Satz; der Hinweis beim Konto löschen sagt, dass ein neues Konto das Abo nicht übernehmen kann, und
 * erscheint auch, wenn nur das iPhone ein laufendes Abo dieses Kontos kennt.
 * Seit 21.12.2026 (Vorgang 2026-12-21-0603): Nach einem Tipp wartet die Seite insgesamt höchstens SERVER_WARTE_MS auf den Server, auch wenn
 * mehrere Anfragen hintereinander hängen; dann sind die Knöpfe wieder frei. Eine spätere Antwort zählt still (mitWartezeit, spaet).
 *
 * Nie: ein ablaufender Zeitgeber, ein durchgestrichener Preis, Prozente als Lockmittel, Wörter, die zur Eile drängen. Eine Prüfung liest die
 * Seite in beiden Sprachen und wird rot, sobald so etwas dasteht (scripts/plus-seite.mjs, in der Prüfung „Gelöschte Funktionen …“).
 *
 * Alles steckt in einer Funktion, damit kein Name mit app.js zusammenstößt; Namen aus app.js (MARKE, el, esc, …) werden erst beim Aufruf gelesen.
 */
(function () {
  "use strict";
  // Die zwei Produkte, gleich denen in ios/App/roodle-plus.storekit (die Prüfung hält beide gleich).
  var PLUS_PRODUKTE = ["com.felixgrams.roodle.plus.monat", "com.felixgrams.roodle.plus.jahr"];
  // Die festgelegten Preise (Felix, 13.12.2026), gezeigt nur, wenn StoreKit nichts liefert, und dann als vorgesehen, nicht verbindlich.
  // Dieselben Beträge stehen in ios/App/roodle-plus.storekit und backend/PREMIUM.md; die Prüfung „Preise von plus gleich“ hält alle drei gleich.
  var EMPFEHLUNG = { "com.felixgrams.roodle.plus.monat": "2,99 €", "com.felixgrams.roodle.plus.jahr": "24,99 €" };
  // Apples Standard-Lizenzvertrag (in App Store Connect bleibt er gesetzt, siehe AGENTS.md); öffnet erst auf Tipp im Browser.
  var NUTZUNG_URL = "https://apple.com/legal/internet-services/itunes/dev/stdeula/";
  var ZEITRAUM_EINS = { tag: "pro Tag", woche: "pro Woche", monat: "pro Monat", jahr: "pro Jahr" };
  var ZEITRAUM_VIELE = { tag: "Tage", woche: "Wochen", monat: "Monate", jahr: "Jahre" };

  // produkteFall (Vorgang 2026-12-15-0346): laedt, geladen, leer oder fehler, siehe produkteHolen.
  var stand = { produkte: null, produkteFall: "laedt", produkteLaeuft: null, laedt: false, beschaeftigt: false, wiederLaeuft: false };
  // So lange wartet die Seite auf die Produkte von Apple; danach gilt das Laden als gescheitert (eine hängende Brücke hält die Seite nie fest).
  var PRODUKTE_FRIST_MS = 15000;
  // So lange sperrt das Warten auf den Server die Knöpfe nach einem Tipp, für alle Anfragen zusammen (Anmeldung erneuern, Kauf prüfen, plus
  // fragen). Die Zeit im Fenster von Apple zählt nicht mit.
  var SERVER_WARTE_MS = 15000;
  var LEER_SATZ = "Preis und Zeitraum kommen aus dem App Store. Gerade lassen sie sich nicht laden, darum kannst du hier nichts kaufen.";
  // Die Antwort des Servers, nur im Arbeitsspeicher. stand: ungeprueft, ja, nein, offline, fehler, abgemeldet.
  // nr: die Nummer der Frage, zu der die Antwort gehört; eine ältere, verspätete Antwort ersetzt nie ein neueres Ja oder Nein (ueberholt).
  var server = { konto: null, plus: false, stand: "ungeprueft", nr: 0 };
  var frage = 0;
  // Die letzte Antwort, die der Server wirklich gegeben hat (ja oder nein), nur im Arbeitsspeicher. Sie gilt für nichts außer dem Hinweis
  // beim Konto löschen: Ist der Server dort stumm, erinnert der Dialog lieber einmal zu viel an ein Abo, das er zuletzt bestätigt hat.
  var zuletzt = { konto: null, plus: false };

  function an() { return typeof PREMIUM_SICHTBAR !== "undefined" && PREMIUM_SICHTBAR === true; }
  // Der erste Vorteil, „Vorschläge ohne Tagesgrenze“ (Vorgang 2026-12-13-1729), steht nur auf Karte und Seite, wenn sein eigener Schalter
  // PLUS_OHNE_TAGESGRENZE in app.js an ist. Ob er für jemanden gilt, entscheidet tagesGrenze() in app.js mit hatPlus() von hier.
  function ohneGrenzeAn() { return an() && typeof PLUS_OHNE_TAGESGRENZE !== "undefined" && PLUS_OHNE_TAGESGRENZE === true; }
  // Weitere Hunde im Profil sind kein Vorteil von plus: Sie sind für alle kostenlos (Felix und Laura, 19.12.2026, Vorgang 2026-12-19-1308).
  // Der zweite Vorteil, „eigene Gassirunden speichern“ (Vorgang 2026-12-14-0243), steht nur auf Karte und Seite, wenn sein eigener Schalter
  // EIGENE_RUNDEN_SICHTBAR in app.js an ist. Ob er für jemanden gilt, entscheidet eigeneRundeSpeichernErlaubt() in app.js mit hatPlus() von hier.
  function rundenAn() { return an() && typeof EIGENE_RUNDEN_SICHTBAR !== "undefined" && EIGENE_RUNDEN_SICHTBAR === true; }
  function rundenSatz() {
    return rundenAn() ? "Mit " + MARKE + " plus speicherst du eigene Gassirunden in deinem Konto, nur Name und Strecke. Runden, die du schon gespeichert hast, kannst du auch ohne plus ansehen und löschen." : "";
  }
  var KARTE_RUNDEN_DAZU = " Dazu speicherst du eigene Gassirunden in deinem Konto.";
  // Die Tabelle der Vorteile (Vorgang 2026-12-14-0420). Jeder Vorteil trägt seinen Schalter (an) und ob er Nachbarn braucht. Auf der Seite
  // steht nur, was eingeschaltet ist; ein Vorteil, der Nachbarn braucht, sagt bei geschlossener oder unbekannter Stadt, dass er erst dann wirkt.
  // Ein neuer Vorteil trägt sich hier mit einer Zeile ein und bekommt seinen Satz in inhaltSatz und karteSatz.
  var VORTEILE = [
    { schluessel: "grenze", titel: "Vorschläge ohne Tagesgrenze", an: ohneGrenzeAn, nachbarn: true },
    { schluessel: "runden", titel: "Eigene Gassirunden speichern", an: rundenAn, nachbarn: false },
  ];
  function vorteileAn() { return VORTEILE.filter(function (v) { return v.an() === true; }); }
  // Ohne eingeschalteten Vorteil gibt es weder Karte noch Seite (plusKaufbar), darum auch keinen Satz dafür.
  function inhaltSatz() {
    if (!vorteileAn().length) return "";
    if (ohneGrenzeAn()) return MARKE + " plus hebt die Tagesgrenze unter Entdecken auf: Du siehst alle Hunde deiner Stadt, die " + MARKE + " dir zeigen kann, und keinen doppelt. Wählst du im Profil eine kleinere Zahl, gilt deine Wahl.";
    return rundenSatz();
  }
  function karteSatz() {
    var dazu = rundenAn() ? KARTE_RUNDEN_DAZU : "";
    if (ohneGrenzeAn()) return "Ein Abo über den App Store. Mit ihm entfällt die Tagesgrenze unter Entdecken." + dazu;
    if (rundenAn()) return "Ein Abo über den App Store. Mit ihm speicherst du eigene Gassirunden in deinem Konto.";
    return "";
  }

  // ---------- plus nur mit Konto und Vorteil (Vorgang 2026-12-19-1645, Funde F6 und F7 der Abnahme vom 15.12.2026) ----------
  // plus erscheint nur, wo man es kaufen kann und wo es etwas bringt: Schalter an, ein Konto am Ort (dieselbe Stelle, an der die Anmeldung
  // hängt: nachbarnHier in app.js) und mindestens ein eingeschalteter Vorteil aus VORTEILE. Profilkarte, Seite und Kaufweg fragen nur diese
  // eine Funktion. Ausnahme für Käufer: Sagt der Server, dass plus läuft, bleibt in jeder Lage der Weg zu „Abo verwalten“ und „Käufe
  // wiederherstellen“ offen (nurVerwalten), ohne Kaufknopf und ohne Vorteile. Kein Gerätewert schaltet etwas davon frei.
  function kontoHier() { return typeof nachbarnHier === "function" && nachbarnHier() === true; }
  function plusKaufbar() { return an() && kontoHier() && vorteileAn().length > 0; }
  function nurVerwalten() { return an() && !plusKaufbar() && hatPlus(); }
  // Was das Profil zeigt: "kauf" (die Karte mit Vorteil und Kauf), "verwalten" (nur der Weg zum laufenden Abo) oder null (nichts von plus).
  function karteArt() { return plusKaufbar() ? "kauf" : nurVerwalten() ? "verwalten" : null; }
  // Wie die offene Seite gezeichnet wird; gesetzt beim Öffnen.
  var modus = "kauf";

  // Die Brücke zu Apple, nur mit Schalter. Im Browser gibt es sie nicht, dann null.
  function bruecke() {
    if (!an()) return null;
    var C = window.Capacitor;
    if (!C) return null;
    return (C.Plugins && C.Plugins.RoodleKauf) || (typeof C.isNativePlatform === "function" && C.isNativePlatform() && typeof C.registerPlugin === "function" ? window.Capacitor.registerPlugin("RoodleKauf") : null) || null;
  }

  // Das angemeldete Konto (www/konto.js mit www/backend.js), oder null. In Version 1.0 sind beide nicht geladen.
  function konto() {
    var K = window.ROODLE_KONTO, api = K && K.api;
    if (!api || typeof api.angemeldet !== "function" || !api.angemeldet() || typeof api.hatPlus !== "function" || typeof api.kaufPruefen !== "function") return null;
    var n = api.nutzer();
    return n && n.id ? { api: api, id: n.id } : null;
  }

  function merken(id, plus, wie, nr) { server = { konto: id, plus: plus === true, stand: wie, nr: nr === undefined ? frage : nr }; }
  function fehlerArt(e) { return e && e.art === "offline" ? "offline" : "fehler"; }
  function kontoIst(id) { var k = konto(); return !!k && k.id === id; }
  // Zählt die Antwort auf Frage nr nicht mehr? Ja, wenn inzwischen niemand oder ein anderes Konto angemeldet ist oder der Server auf eine
  // neuere Frage schon ja oder nein gesagt hat.
  function ueberholt(id, nr) {
    return !kontoIst(id) || (server.konto === id && server.nr > nr && (server.stand === "ja" || server.stand === "nein"));
  }

  // ---------- Höchstens SERVER_WARTE_MS auf den Server warten (Vorgang 2026-12-21-0603, Fund F6 der Abnahme vom 15.12.2026) ----------
  // Jede Anfrage in backend.js hat ihre eigene Frist, mehrere hintereinander hielten die Knöpfe aber länger fest. mitWartezeit liefert
  // { fertig: true, wert } oder nach Ablauf { fertig: false }; p läuft danach weiter, damit eine verspätete Antwort noch zählen kann.
  function mitWartezeit(p) {
    if (typeof setTimeout !== "function") return p.then(function (w) { return { fertig: true, wert: w }; });
    var uhr = null;
    var ende = new Promise(function (ja) {
      uhr = setTimeout(function () { ja({ fertig: false, wert: null }); }, SERVER_WARTE_MS);
    });
    var weg = function () { if (typeof clearTimeout === "function") clearTimeout(uhr); };
    return Promise.race([p.then(function (w) { return { fertig: true, wert: w }; }), ende])
      .then(function (r) { weg(); return r; }, function (e) { weg(); throw e; });
  }
  // Die Wartezeit ist um: Der Server gilt als nicht erreichbar, außer er hat auf diese oder eine neuere Frage schon geantwortet.
  function wartezeitUm(id, nr) { if (!ueberholt(id, nr - 1)) merken(id, false, "offline"); }
  // Nach einer verspäteten Antwort still neu zeichnen; gilt plus jetzt, auch die übrige App.
  function spaetZeichnen() { if (hatPlus()) plusNeuZeichnenLassen(); else zeichnen(); }
  // Zählt jeden Tipp auf Kaufen und Wiederherstellen und jedes Öffnen der Seite: Ein verspätetes Ergebnis überschreibt nie ein neueres.
  var tipp = 0;
  // Jeder Kauf wird höchstens einmal abgeschlossen, auch wenn eine verspätete Antwort, das Nachmelden und der Zuhörer zusammentreffen.
  // Scheitert das Abschließen, darf der nächste Anlass es erneut versuchen.
  var abschluesse = {};
  function abschliessenEinmal(k, transaktion) {
    var t = String(transaktion || "");
    if (!abschluesse[t]) {
      abschluesse[t] = Promise.resolve().then(function () { return k.abschliessen({ transaktion: t }); })
        .catch(function (e) { delete abschluesse[t]; throw e; });
    }
    return abschluesse[t];
  }

  // Die eine Stelle, an der gefragt wird, ob plus gilt: nur die Antwort des Servers für genau dieses Konto.
  function hatPlus() {
    var k = konto();
    if (!k) { if (server.konto !== null) merken(null, false, "abgemeldet"); return false; }
    if (server.konto !== k.id) { merken(null, false, "ungeprueft"); return false; }
    return server.plus === true;
  }

  // Fragt hat_plus() und merkt die Antwort. Liefert den Stand. behalten (nur bei Rückkehr in den Vordergrund und wiederkehrendem Netz,
  // plusAuffrischen): Scheitert die Frage, bleibt die letzte Antwort, die der Server für genau dieses Konto gegeben hat; sonst gilt plus ohne
  // Verbindung als nicht bestätigt.
  function serverFragen(behalten) {
    var k = konto();
    if (!k) { merken(null, false, "abgemeldet"); return Promise.resolve("abgemeldet"); }
    var nr = ++frage;
    return Promise.resolve()
      .then(function () { return k.api.hatPlus(); })
      .then(function (ja) {
        if (ueberholt(k.id, nr)) return;
        merken(k.id, ja === true, ja === true ? "ja" : "nein", nr); zuletzt = { konto: k.id, plus: ja === true };
      }, function (e) {
        if (behalten === true && server.konto === k.id && (server.stand === "ja" || server.stand === "nein")) return;
        if (ueberholt(k.id, nr)) return;
        merken(k.id, false, fehlerArt(e));
      })
      .then(function () { return kontoIst(k.id) ? server.stand : "abgemeldet"; });
  }

  // ---------- plus gilt sofort nach der Anmeldung (Vorgang 2026-12-19-2250, Funde F9 und F11 der Abnahme vom 15.12.2026) ----------
  // Vorher fragte die App hat_plus() nur beim Start mit Kauf-Brücke und auf der plus-Seite: Wer zahlt und sich neu anmeldet, sah „Für heute genug“,
  // bis er die App neu startete. plusAuffrischen ist die eine Stelle, die den Stand neu fragt: beim Start mit Anmeldung, auf der Seite und
  // nach jeder Anmeldung (www/konto.js, plusNeu) immer; bei Rückkehr in den Vordergrund und wiederkehrendem Netz höchstens einmal je
  // AUFFRISCHEN_SPERRE_MS und Konto. Die Sperre hängt an einem Zeitgeber der Oberfläche, nicht an einem Zeitpunkt; eine Anmeldung bricht sie
  // immer. Zwei Anlässe zugleich teilen sich eine Anfrage. Beim Abmelden (plusNeu("abmeldung")) gilt sofort kein plus, die Sperre fällt weg.
  // Ändert die Antwort den Stand, zeichnen die offene Seite und app.js (plusNeuZeichnen) neu; sonst nichts. Ob plus gilt, sagt weiter nur
  // hatPlus(), also nur der Server; kein Gerätewert schaltet etwas frei.
  var AUFFRISCHEN_SPERRE_MS = 5 * 60 * 1000;
  var IMMER_FRAGEN = { start: true, seite: true, anmeldung: true };
  var auffrischung = { laeuft: null, laeuftKonto: null, gesperrt: null, uhr: null };
  function sperreLoesen() {
    if (auffrischung.uhr !== null && typeof clearTimeout === "function") clearTimeout(auffrischung.uhr);
    auffrischung.uhr = null; auffrischung.gesperrt = null;
  }
  function sperreSetzen(id) {
    sperreLoesen();
    // Ohne Zeitgeber gibt es keine Sperre: dann fragt jeder Anlass (lieber eine Anfrage zu viel als ein verschlucktes plus).
    if (typeof setTimeout !== "function") return;
    auffrischung.gesperrt = id;
    auffrischung.uhr = setTimeout(function () { auffrischung.uhr = null; auffrischung.gesperrt = null; }, AUFFRISCHEN_SPERRE_MS);
  }
  function plusNeuZeichnenLassen() {
    if (offen) { try { zeichnen(); } catch (e) { /* die Seite zeichnet beim nächsten Tipp */ } }
    if (typeof plusNeuZeichnen === "function") { try { plusNeuZeichnen(); } catch (e) { /* dann beim nächsten Reiterwechsel */ } }
  }
  function plusAuffrischen(grund) {
    if (!an()) return Promise.resolve("aus");
    var vorher = server.plus === true;
    var k = konto();
    if (!k) {
      sperreLoesen();
      merken(null, false, "abgemeldet");
      if (vorher) plusNeuZeichnenLassen();
      return Promise.resolve("abgemeldet");
    }
    var immer = IMMER_FRAGEN[grund] === true;
    if (auffrischung.laeuft && auffrischung.laeuftKonto === k.id) return auffrischung.laeuft;
    if (!immer && auffrischung.gesperrt === k.id) return Promise.resolve("gesperrt");
    sperreSetzen(k.id);
    var p = serverFragen(!immer)
      .then(function (s) { return s !== "ja" && (grund === "anmeldung" || grund === "start") ? nachmelden(s) : s; })
      .catch(function () { return "fehler"; })
      .then(function () {
        if (auffrischung.laeuft === p) { auffrischung.laeuft = null; auffrischung.laeuftKonto = null; }
        var jetzt = konto();
        if (jetzt && jetzt.id === k.id && (server.konto === k.id && server.plus === true) !== vorher) plusNeuZeichnenLassen();
        return server.stand;
      });
    auffrischung.laeuft = p; auffrischung.laeuftKonto = k.id;
    return p;
  }

  // ---------- Stand der Stadt vor dem Kaufknopf (Vorgang 2026-12-14-0420, Roadmap roodle „Vom Autoflow ergänzt“) ----------
  // Ob in der Stadt schon Nachbarn zu sehen sind, sagt nur der Server (stadt_offen, dieselbe Frage wie Entdecken). Die Antwort liegt nur im
  // Arbeitsspeicher, je Konto und Stadt; jedes Öffnen der Seite fragt neu. Drei Stände: offen (der Server sagt ja), zu (er sagt nein) und
  // unbekannt (nicht angemeldet, keine Verbindung, Fehler, noch keine Antwort). Unbekannt gilt nie als offen. Die Stadt ist die aus dem Profil
  // (S.stadt), sonst die Startstadt. Die App rechnet keine Schwelle und nennt keine Zahl.
  // zahl: { profile, grenze } aus stadtStand (schema-023) nur bei „zu“, sonst null; dann steht der Hinweis vor dem Kauf ohne Zahl.
  var stadt = { konto: null, schluessel: null, wert: "unbekannt", zahl: null };
  function stadtSchluessel() {
    if (typeof S !== "undefined" && S && typeof S.stadt === "string" && S.stadt) return S.stadt;
    return typeof STARTSTADT === "string" && STARTSTADT ? STARTSTADT : "muenchen";
  }
  function stadtNameVon(key) {
    try { var d = typeof stadtDaten === "function" ? stadtDaten(key) : null; return d && typeof d.name === "string" ? d.name : ""; } catch (e) { return ""; }
  }
  function stadtWert() {
    var k = konto();
    if (!k || stadt.konto !== k.id || stadt.schluessel !== stadtSchluessel()) return "unbekannt";
    return stadt.wert === "offen" || stadt.wert === "zu" ? stadt.wert : "unbekannt";
  }
  function stadtFragen() {
    var k = konto(), key = stadtSchluessel();
    if (!k || typeof k.api.stadtOffen !== "function") { stadt = { konto: null, schluessel: null, wert: "unbekannt", zahl: null }; return Promise.resolve("unbekannt"); }
    return Promise.resolve()
      .then(function () { return k.api.stadtOffen(key); })
      .then(function (ja) { return ja === true ? "offen" : ja === false ? "zu" : "unbekannt"; }, function () { return "unbekannt"; })
      .then(function (w) {
        // Bei geschlossener Stadt die Zahl der Profile, dieselbe wie in Entdecken (stadtStand); fehlt sie, steht der Hinweis ohne Zahl.
        if (w !== "zu" || typeof k.api.stadtStand !== "function") return { w: w, zahl: null };
        return Promise.resolve().then(function () { return k.api.stadtStand(key); })
          .then(function (z) { return { w: w, zahl: zahlGueltig(z) ? z : null }; }, function () { return { w: w, zahl: null }; });
      })
      .then(function (r) { stadt = { konto: k.id, schluessel: key, wert: r.w, zahl: r.zahl }; return r.w; });
  }
  function zahlGueltig(z) {
    return !!z && Number.isInteger(z.profile) && Number.isInteger(z.grenze) && z.grenze > 0 && z.profile >= 0 && z.profile < z.grenze;
  }
  // ---------- Hinweis vor dem Kauf und Freund einladen (Vorgang 2026-12-19-1307, Felix 19.12.2026: Kauf immer, „aber ein hinweis davor, dass
  // noch wenig nutzer im eigenen gebiet sind“, Einladen „hier verknüpfen“) ----------
  // Bei geschlossener Stadt und freiem Kauf steht direkt über „Abonnieren“ ein ruhiger Satz: wie viele Profile in der Stadt sind (nur die Zahl
  // vom Server, sonst ohne Zahl) und dass plus trotzdem kaufbar ist. Kein Hemmnis, kein Druck. Darunter „Freund einladen“ (freundEinladen in
  // app.js): ein Text mit roodle-app.de an das Teilen-Blatt, ohne Kennung, ohne Zähler, ohne Lohn.
  function kaufHinweisSatz() {
    if (stadtWert() !== "zu") return "";
    var name = stadtNameVon(stadtSchluessel()), wo = name ? "In " + name : "In deiner Stadt", z = stadt.zahl;
    var erst = z ? wo + " sind bisher " + z.profile + " von " + z.grenze + " Profilen angemeldet." : wo + " sind bisher wenige Profile angemeldet.";
    return erst + " Du kannst " + MARKE + " plus trotzdem schon abonnieren; was Nachbarn braucht, wirkt erst, wenn die Stadt offen ist.";
  }
  function einladenKnopfHtml() {
    return typeof freundEinladen === "function" ? '<button type="button" class="chip" data-plus-einladen style="min-height:44px;margin:0 0 10px">Freund einladen</button>' : "";
  }
  function stadtSatz(w) {
    if (w === "offen") return "";
    if (w === "zu") {
      var name = stadtNameVon(stadtSchluessel());
      return name ? "In " + name + " sind noch keine Nachbarn zu sehen. Sie erscheinen, sobald genug Hunde in deiner Stadt dabei sind."
        : "In deiner Stadt sind noch keine Nachbarn zu sehen. Sie erscheinen, sobald genug Hunde dabei sind.";
    }
    return "Ob in deiner Stadt schon Nachbarn zu sehen sind, wissen wir gerade nicht.";
  }
  var WIRKT_SPAETER = ": wirkt, sobald Nachbarn zu sehen sind.";
  var KAUF_SPAETER_SATZ = "Kaufen geht, sobald deine Stadt offen ist.";
  // Das Kaufverbot bis zur Öffnung (Empfehlung, Felix entscheidet): nur mit PLUS_KAUF_ERST_BEI_OFFENER_STADT in app.js. Dann gibt es den Kaufknopf
  // nur bei offener Stadt; „Käufe wiederherstellen“ und „Abo verwalten“ bleiben in jedem Stand.
  function kaufVerbotAn() { return an() && typeof PLUS_KAUF_ERST_BEI_OFFENER_STADT !== "undefined" && PLUS_KAUF_ERST_BEI_OFFENER_STADT === true; }
  function kaufGesperrt() { return kaufVerbotAn() && stadtWert() !== "offen"; }
  function standHtml() {
    var w = stadtWert(), satz = stadtSatz(w), h = "";
    if (satz) h += '<p class="klein" data-plus-stadt-satz role="status" style="margin:0 0 10px">' + esc(satz) + "</p>";
    if (w !== "offen") vorteileAn().forEach(function (v) {
      if (v.nachbarn) h += '<p class="klein" data-plus-wirkt="' + esc(v.schluessel) + '" style="margin:0 0 10px">' + esc(v.titel + WIRKT_SPAETER) + "</p>";
    });
    if (kaufGesperrt()) h += '<p class="klein" data-plus-kauf-spaeter style="margin:0 0 10px">' + esc(KAUF_SPAETER_SATZ) + "</p>";
    else if (konto() && kaufHinweisSatz()) h += '<p class="klein" data-plus-kauf-hinweis style="margin:0 0 10px">' + esc(kaufHinweisSatz()) + "</p>" + einladenKnopfHtml();
    return '<div data-plus-stadt="' + w + '">' + h + "</div>";
  }

  // Meldet signierte Transaktionen nacheinander an kauf-pruefen und fragt danach hat_plus(). Liefert { ergebnisse, stand }; ergebnisse
  // sind die Wörter des Servers (bestaetigt, abgelehnt, abgelaufen, erstattet, anderes-konto) oder offline und fehler.
  function melden(jwsListe) {
    var k = konto();
    if (!k) { merken(null, false, "abgemeldet"); return Promise.resolve({ ergebnisse: [], stand: "abgemeldet" }); }
    var ergebnisse = [], nr = ++frage;
    return jwsListe.reduce(function (p, jws) {
      // Wechselt das Konto beim Warten, geht kein weiterer Kauf unter dem neuen Konto hinaus.
      return p.then(function () { if (!kontoIst(k.id)) throw new Error("konto"); return k.api.kaufPruefen(jws); }).then(function (e) { ergebnisse.push(e); }, function (e) { ergebnisse.push(fehlerArt(e)); });
    }, Promise.resolve()).then(function () {
      var gestoert = ergebnisse.filter(function (e) { return e === "offline" || e === "fehler"; })[0];
      // Ohne Verbindung gilt plus als nicht bestätigt, auch wenn der Server früher ja gesagt hat.
      // Eine verspätete Störung nimmt einem neueren Ja aber nichts weg.
      if (gestoert) { if (!ueberholt(k.id, nr)) merken(k.id, false, gestoert); return { ergebnisse: ergebnisse, stand: gestoert }; }
      if (!kontoIst(k.id)) return { ergebnisse: ergebnisse, stand: "abgemeldet" };
      return serverFragen().then(function (s) { return { ergebnisse: ergebnisse, stand: s }; });
    });
  }
  // Dasselbe nach einem Tipp, höchstens SERVER_WARTE_MS lang. Nach Ablauf heißt das Ergebnis offline und trägt unter spaet das Versprechen,
  // das weiterläuft.
  function meldenMitWartezeit(jwsListe) {
    var c = konto(), p = melden(jwsListe), nr = frage;
    return mitWartezeit(p).then(function (r) {
      if (r.fertig) return r.wert;
      if (c) wartezeitUm(c.id, nr);
      return { ergebnisse: ["offline"], stand: "offline", spaet: p };
    });
  }

  // Abo eines anderen Kontos (Vorgang 2026-12-20-0808, Fund F10 der Abnahme vom 15.12.2026): Der Server sagt „anderes-konto“, wenn der
  // Kauf die Kennung eines anderen roodle-Kontos trägt. Dieselbe Ablehnung wie vorher, nur benannt; welches Konto, sagt niemand.
  function anderesKontoSatz() { return "Dieses Abo gehört zu einem anderen " + MARKE + "-Konto. Melde dich mit diesem Konto an oder kündige es in der Abo-Verwaltung."; }
  function nichtAktivSatz(e) {
    if (e === "anderes-konto") return anderesKontoSatz();
    if (e === "offline") return "Der Server ist gerade nicht erreichbar, darum ist der Kauf noch nicht bestätigt. Er bleibt bei Apple erhalten. Tippe später auf „Käufe wiederherstellen“.";
    if (e === "fehler") return "Der Server konnte den Kauf gerade nicht prüfen. Tippe später auf „Käufe wiederherstellen“.";
    if (e === "abgelaufen") return "Das Abo ist abgelaufen. " + MARKE + " plus ist nicht aktiv.";
    if (e === "erstattet") return "Der Kauf wurde erstattet. " + MARKE + " plus ist nicht aktiv.";
    return "Der Kauf ließ sich nicht bestätigen. " + MARKE + " plus ist nicht aktiv.";
  }
  var ANMELDEN_SATZ = "Zum Abonnieren melde dich zuerst an. Der Server prüft deinen Kauf dann bei Apple und ordnet ihn deinem Konto zu.";
  var ANMELDEN_WIEDER = "Zum Wiederherstellen melde dich zuerst an.";

  function zeitraumText(p) {
    var anzahl = Number(p.anzahl) || 0;
    if (!ZEITRAUM_EINS[p.einheit] || anzahl < 1) return "";
    return anzahl === 1 ? ZEITRAUM_EINS[p.einheit] : "alle " + anzahl + " " + ZEITRAUM_VIELE[p.einheit];
  }

  // Nur, was StoreKit vollständig liefert: bekannte Kennung, Preis als Text, Zeitraum. Reihenfolge wie PLUS_PRODUKTE.
  function gueltig(liste) {
    if (!Array.isArray(liste)) return [];
    return PLUS_PRODUKTE.map(function (id) { return liste.find(function (p) { return p && p.id === id; }); })
      .filter(function (p) { return p && typeof p.preis === "string" && p.preis.trim() && zeitraumText(p); });
  }

  function produktHtml(p) {
    var knopf = konto() && plusKaufbar() && !kaufGesperrt() ?'<button type="button" class="btn btn-sun" data-plus-kaufen="' + esc(p.id) + '"' + (hatPlus() ? " disabled" : "") + ">Abonnieren</button>" : "";
    return '<div class="zeile" data-plus-produkt="' + esc(p.id) + '" style="align-items:center;gap:10px">'
      + '<div class="t"><b data-plus-name>' + esc(p.titel || (MARKE + " plus")) + "</b>"
      + '<span><span data-plus-preis>' + esc(p.preis) + '</span> <span data-plus-zeitraum>' + esc(zeitraumText(p)) + "</span></span></div>"
      + knopf + "</div>";
  }

  // ---------- plus-Seite ohne Produkte von Apple (Vorgang 2026-12-15-0346, Roadmap roodle „Vom Autoflow ergänzt“) ----------
  // Vier Fälle beim Laden der Produkte: laedt (noch keine Antwort), geladen (mindestens ein bekanntes Produkt mit Preis und Zeitraum), leer (die
  // Brücke antwortet, aber ohne brauchbares Produkt) und fehler (die Brücke wirft, antwortet nicht innerhalb von PRODUKTE_FRIST_MS oder fehlt
  // ganz, etwa im Browser). Leer und Fehler zeigen denselben ruhigen Satz und „Nochmal versuchen“, das nur die Produkte neu lädt; einen
  // Kaufknopf gibt es dann nicht, und auch der Kaufweg selbst kauft nur ein geladenes Produkt (kaufVorgang). „Käufe wiederherstellen“, „Abo
  // verwalten“ und die Pflichtangaben stehen in jedem Fall.
  function produkteFall() {
    if (stand.produkte === null) return "laedt";
    if (gueltig(stand.produkte).length) return "geladen";
    return stand.produkteFall === "fehler" ? "fehler" : "leer";
  }
  function produktGeladen(id) { return gueltig(stand.produkte).some(function (p) { return p.id === id; }); }
  // Holt die Produkte von der Brücke, mit Frist. Liefert den Fall.
  function produkteHolen() {
    var k = bruecke();
    stand.produkte = null; stand.produkteFall = "laedt";
    if (!k || typeof k.produkte !== "function") { stand.produkte = []; stand.produkteFall = "fehler"; return Promise.resolve("fehler"); }
    var uhr = null;
    var frist = new Promise(function (_, nein) {
      if (typeof setTimeout === "function") uhr = setTimeout(function () { nein(new Error("frist")); }, PRODUKTE_FRIST_MS);
    });
    return Promise.race([Promise.resolve().then(function () { return k.produkte({ ids: PLUS_PRODUKTE.slice() }); }), frist])
      .then(function (a) {
        var liste = a && Array.isArray(a.produkte) ? a.produkte : [];
        stand.produkte = liste; stand.produkteFall = gueltig(liste).length ? "geladen" : "leer";
      }, function () { stand.produkte = []; stand.produkteFall = "fehler"; })
      .then(function () { if (uhr !== null && typeof clearTimeout === "function") clearTimeout(uhr); return produkteFall(); });
  }
  // „Nochmal versuchen“: nur die Produkte neu laden, ein zweiter Tipp während des Ladens hängt sich an denselben Versuch.
  function produkteNeu() {
    if (stand.produkteLaeuft) return stand.produkteLaeuft;
    stand.produkteLaeuft = produkteHolen().then(function (w) { stand.produkteLaeuft = null; return w; });
    return stand.produkteLaeuft;
  }

  function produkteHtml() {
    var fall = produkteFall();
    if (fall === "laedt") return '<p class="klein" data-plus-laedt style="margin:0">Preise werden aus dem App Store geladen.</p>';
    if (fall !== "geladen") return '<p class="klein" data-plus-leer role="status" style="margin:0">' + esc(LEER_SATZ) + "</p>"
      + '<p class="klein" data-plus-empfehlung style="margin:6px 0 0">Vorgesehen sind ' + esc(EMPFEHLUNG["com.felixgrams.roodle.plus.monat"]) + " pro Monat und "
      + esc(EMPFEHLUNG["com.felixgrams.roodle.plus.jahr"]) + " pro Jahr. Verbindlich ist der Preis im App Store.</p>"
      + '<button type="button" class="chip" data-plus-produkte-nochmal style="min-height:44px;margin:8px 0 0">Nochmal versuchen</button>';
    return gueltig(stand.produkte).map(produktHtml).join("") + (konto() ? "" : '<p class="klein" data-plus-anmelden style="margin:8px 0 0">' + esc(ANMELDEN_SATZ) + "</p>");
  }

  // Was der Server zuletzt sagte, wenn er nicht erreichbar war. Ruhig, ohne Zahl, mit einem Knopf, der noch einmal fragt.
  function serverHtml() {
    if (!konto() || (server.stand !== "offline" && server.stand !== "fehler")) return "";
    var satz = server.stand === "offline" ? "Der Server ist gerade nicht erreichbar. " + MARKE + " plus gilt erst, wenn er deinen Kauf bestätigt hat."
      : "Der Server konnte gerade nicht antworten. " + MARKE + " plus gilt erst, wenn er deinen Kauf bestätigt hat.";
    return '<p class="klein" data-plus-server role="status" style="margin:0 0 10px">' + esc(satz) + "</p>"
      + '<button type="button" class="chip" data-plus-pruefen style="min-height:44px;margin:0 0 10px">Nochmal prüfen</button>';
  }

  function seiteHtml() {
    // Nur verwalten (Käufer, wo plus sonst nicht erscheint): kein Inhalt, kein Kauf, kein Stand der Stadt, keine Preise; die Pflichtangaben,
    // „Käufe wiederherstellen“ und „Abo verwalten“ bleiben.
    var kauf = modus !== "verwalten";
    return '<div class="ovl" data-plus-seite' + (kauf ? "" : " data-plus-nur-verwalten") + '><div class="sheet" role="dialog" aria-modal="true" aria-label="' + esc(MARKE) + ' plus">'
      + '<p class="disp" style="font-size:1.1875rem;margin:0 0 6px"><span style="text-transform:none">' + esc(MARKE) + "</span> plus</p>"
      + (kauf ? '<p class="klein" data-plus-inhalt' + (vorteileAn().length ? " data-plus-vorteil" : "") + (!ohneGrenzeAn() && rundenAn() ? " data-plus-runden" : "") + ' style="margin:0 0 10px">' + esc(inhaltSatz()) + "</p>" : "")
      // Der Satz zu den eigenen Runden steht als eigener Satz da, sobald der Vorteil ohne Tagesgrenze den ersten Absatz trägt.
      + (kauf && ohneGrenzeAn() && rundenAn() ? '<p class="klein" data-plus-runden style="margin:0 0 10px">' + esc(rundenSatz()) + "</p>" : "")
      + (hatPlus() ? '<p data-plus-aktiv style="margin:0 0 10px"><b>' + esc(MARKE) + " plus ist aktiv.</b></p>" : "")
      + serverHtml()
      // Ein wartender oder gescheiterter Kauf steht über allem, was gekauft werden kann; ein wartender sieht nie aus wie ein gekaufter.
      + (kauf ? kaufHtml() : "")
      // Der Stand der Stadt steht direkt über den Kaufknöpfen, nie darunter und nie eingeklappt.
      + (kauf ? standHtml() : "")
      + (kauf ? '<div data-plus-produkte data-plus-produkte-fall="' + produkteFall() + '">' + produkteHtml() + "</div>" : "")
      + '<p class="klein" data-plus-verlaengerung style="margin:12px 0 0">Das Abo verlängert sich automatisch um denselben Zeitraum zum angezeigten Preis, wenn du es nicht spätestens 24 Stunden vor Ende des Zeitraums kündigst. Bezahlt wird über dein Apple-Konto. Kündigen kannst du in den Einstellungen deines Apple-Kontos oder hier über „Abo verwalten“.</p>'
      + '<p class="klein" style="margin:8px 0 0"><a href="' + esc(NUTZUNG_URL) + '" target="_blank" rel="noopener" data-plus-nutzung>Nutzungsbedingungen (Apples Standard-Lizenzvertrag)</a> · '
      + (DATENSCHUTZ_URL ? '<a href="' + esc(DATENSCHUTZ_URL) + '" target="_blank" rel="noopener" data-plus-datenschutz>Datenschutz</a>' : '<span data-plus-datenschutz>Datenschutz</span>') + "</p>"
      + '<div class="aktionen">'
      + '<button type="button" class="btn btn-ghost" data-plus-wiederherstellen>Käufe wiederherstellen</button>'
      + '<button type="button" class="btn btn-ghost" data-plus-verwalten>Abo verwalten</button>'
      + '<button type="button" class="btn btn-ghost" data-plus-zu>Schließen</button>'
      + "</div>"
      // Das Ergebnis von „Käufe wiederherstellen“ steht direkt unter den Knöpfen (wiederHtml).
      + wiederHtml()
      + "</div></div>";
  }

  var offen = null;
  function zeichnen() {
    if (!offen) return;
    var neu = el(seiteHtml());
    // Nur der Inhalt wechselt, das Blatt bleibt (Fokus und Lage).
    offen.querySelector(".sheet").innerHTML = neu.querySelector(".sheet").innerHTML;
    verdrahten();
  }

  function ohneBruecke() { statusBand("Das geht nur in der App auf dem iPhone."); }

  // Lädt Preise (nur mit Brücke), fragt hat_plus() (nur angemeldet) und den Stand der Stadt, dann zeichnet es neu. Liefert ein Promise.
  function laden() {
    if (stand.laedt) return stand.laedt;
    stand.laedt = Promise.resolve()
      // Nur verwalten braucht keine Preise.
      .then(function () { return modus === "verwalten" ? null : produkteNeu(); })
      // Sagt der Server nicht ja, meldet die Seite einen gültigen, unbestätigten Kauf dieses Kontos erneut (nachmelden).
      .then(function () { return Promise.all([konto() ? serverFragen().then(function (s) { return s === "ja" ? s : nachmelden(s); }) : null, stadtFragen()]); })
      .catch(function () { /* die Seite bleibt mit dem, was sie hat */ })
      .then(function () { stand.laedt = false; zeichnen(); });
    return stand.laedt;
  }

  // ---------- Wartender, abgebrochener und gescheiterter Kauf (Vorgang 2026-12-14-1137, Roadmap roodle „Vom Autoflow ergänzt“) ----------
  // Apple antwortet auf einen Kauf mit gekauft, wartend (etwa eine Kaufanfrage in der Familienfreigabe), abgebrochen oder gescheitert. Nur
  // „gekauft“ geht an den Server; plus gilt weiter allein auf sein Ja (hatPlus). Wartend: Die Seite sagt, dass noch nichts freigeschaltet ist,
  // der Kaufknopf bleibt. Abgebrochen: still zurück zum Angebot, kein Fehler, kein Hinweis. Gescheitert (auch eine Ablehnung der Brücke oder
  // ein unbekanntes Ergebnis): ein kurzer Satz ohne Einzelheiten von Apple und „Nochmal versuchen“. Der Stand liegt nur im Arbeitsspeicher, je
  // Konto, und gilt nicht mehr, sobald der Server plus bestätigt.
  // Als Funktionen, weil MARKE aus app.js erst nach dieser Datei geladen wird.
  function wartendSatz() { return "Deine Kaufanfrage wartet noch auf eine Bestätigung, etwa durch die Familienfreigabe. " + MARKE + " plus ist noch nicht freigeschaltet, das geschieht erst, wenn der Kauf bestätigt ist und der Server ihn geprüft hat."; }
  function gescheitertSatz() { return "Der Kauf hat nicht geklappt. " + MARKE + " plus ist nicht freigeschaltet. Du kannst es noch einmal versuchen."; }
  var kaufStand = { konto: null, art: null, produkt: null };
  function kaufMerken(art, id) { var c = konto(); kaufStand = { konto: c && art ? c.id : null, art: art || null, produkt: art ? id || null : null }; }
  // Der gezeigte Stand: wartend, gescheitert oder null. Mit plus vom Server und für ein anderes Konto gilt er nicht.
  function kaufArt() {
    var c = konto();
    if (!c || kaufStand.konto !== c.id || hatPlus()) return null;
    return kaufStand.art === "wartend" || kaufStand.art === "gescheitert" ? kaufStand.art : null;
  }
  // Ordnet die Antwort der Brücke einem der vier Fälle zu. Alles, was nicht eindeutig gekauft, wartend oder abgebrochen ist, gilt als gescheitert.
  function ergebnisArt(a) {
    var e = a && a.ergebnis;
    if (e === "gekauft" && typeof a.jws === "string" && a.jws) return "gekauft";
    if (e === "ausstehend" || e === "wartend") return "wartend";
    if (e === "abgebrochen") return "abgebrochen";
    return "gescheitert";
  }
  function kaufHtml() {
    var art = kaufArt();
    if (art === "wartend") return '<p class="klein" data-plus-kauf="wartend" role="status" style="margin:0 0 10px">' + esc(wartendSatz()) + "</p>";
    if (art === "gescheitert") return '<p class="klein" data-plus-kauf="gescheitert" role="status" style="margin:0 0 10px">' + esc(gescheitertSatz()) + "</p>"
      + '<button type="button" class="chip" data-plus-nochmal="' + esc(kaufStand.produkt || PLUS_PRODUKTE[0]) + '" style="min-height:44px;margin:0 0 10px">Nochmal versuchen</button>';
    return "";
  }

  // Ein Kauf: mit der Kennung des Kontos kaufen, dem Server melden, erst nach seiner Bestätigung abschließen.
  function kaufVorgang(k, id) {
    // Wo plus nicht kaufbar ist (kein Konto am Ort, kein Vorteil an), kauft auch der direkte Weg nichts: kein zweiter Eingang.
    if (!plusKaufbar()) return Promise.resolve();
    var c = konto();
    if (!c) { statusBand(ANMELDEN_SATZ); return Promise.resolve(); }
    if (kaufGesperrt()) { statusBand(KAUF_SPAETER_SATZ); return Promise.resolve(); }
    // Ohne geladenes Produkt kein Kauf ins Leere, auch nicht über einen direkten Aufruf (Vorgang 2026-12-15-0346).
    if (!produktGeladen(id)) { statusBand(LEER_SATZ); return Promise.resolve(); }
    tipp++;
    return Promise.resolve()
      .then(function () { return k.kaufen({ id: id, konto: c.id }); })
      // Lehnt die Brücke ab (Netz, StoreKit), ist das ein gescheiterter Kauf, kein Absturz der Seite.
      .then(function (a) { return a; }, function () { return { ergebnis: "gescheitert" }; })
      .then(function (a) {
        var art = ergebnisArt(a);
        if (art === "gekauft") {
          kaufMerken(null);
          return meldenMitWartezeit([a.jws]).then(function (r) {
            // Kommt das Ja erst nach der Wartezeit, gilt plus still, und der Kauf wird dann abgeschlossen. Bleibt es aus, ist er bei Apple
            // weiter offen, und das Nachmelden holt ihn.
            if (r.spaet) r.spaet.then(function (s) {
              if (!kontoIst(c.id)) return;
              spaetZeichnen();
              if (s.ergebnisse[0] === "bestaetigt" && hatPlus()) return abschliessenEinmal(k, a.transaktion);
            }).catch(function () { /* StoreKit liefert ihn dann erneut */ });
            // Inzwischen abgemeldet oder ein anderes Konto: kein Satz zu einem Kauf, der nicht zu ihm gehört.
            if (!kontoIst(c.id)) return;
            var wort = r.ergebnisse[0];
            if (wort === "bestaetigt" && hatPlus()) {
              return abschliessenEinmal(k, a.transaktion).catch(function () { /* StoreKit liefert ihn dann erneut */ })
                .then(function () { statusBand(MARKE + " plus ist aktiv. Danke."); });
            }
            statusBand(nichtAktivSatz(wort === "bestaetigt" ? r.stand : wort));
          });
        }
        if (art === "wartend") { kaufMerken("wartend", id); statusBand(wartendSatz()); return; }
        // Abgebrochen: still. Eine frühere Kaufanfrage, die noch wartet, bleibt dabei stehen; ein früherer Fehlschlag nicht.
        if (art === "abgebrochen") { if (kaufArt() !== "wartend") kaufMerken(null); return; }
        kaufMerken("gescheitert", id);
        statusBand(gescheitertSatz());
      });
  }

  // ---------- Wiederherstellen sagt jedes Ergebnis (Vorgang 2026-12-14-2324, Roadmap roodle „Vom Autoflow ergänzt“) ----------
  // Nach „Käufe wiederherstellen“ steht genau einer von vier Sätzen direkt unter den Knöpfen, bis erneut getippt oder die Seite geschlossen
  // wird: plus gilt (nur auf das Ja des Servers), bei Apple kein Abo gefunden (auch ein abgelaufenes, erstattetes oder abgelehntes; der Grund
  // steht dann als zweiter Satz darunter), Server nicht erreichbar (auch wenn Apple ein Abo kennt, der Server es aber nicht bestätigt hat) und
  // abgebrochen (Abbruch im Dialog von Apple, ein Fehler von StoreKit oder eine unlesbare Antwort der Brücke; nie „kein Abo“). Derselbe Satz
  // kommt als Band, damit ein Bildschirmleser ihn hört. Nur im Arbeitsspeicher, je Konto. Während Apple antwortet, ist der Knopf gesperrt.
  function wiederSatz(fall) {
    if (fall === "plus") return MARKE + " plus ist wiederhergestellt und gilt für dein Konto.";
    if (fall === "kein-abo") return "Bei Apple haben wir für diese Apple-ID kein gültiges Abo von " + MARKE + " plus gefunden. " + MARKE + " plus ist nicht aktiv.";
    if (fall === "server") return "Der Server ist gerade nicht erreichbar oder antwortet nicht. Dein Kauf bleibt bei Apple erhalten. Versuch es später noch einmal.";
    if (fall === "abgebrochen") return "Wiederherstellen abgebrochen. Es hat sich nichts geändert.";
    if (fall === "anderes-konto") return anderesKontoSatz();
    return "";
  }
  var wieder = { konto: null, fall: null, grund: null };
  function wiederMerken(fall, grund) {
    var c = konto();
    wieder = { konto: c && fall ? c.id : null, fall: fall || null, grund: fall && grund ? grund : null };
    if (fall) statusBand(wieder.grund || wiederSatz(fall));
  }
  // Der gezeigte Fall oder null: nur für dieses Konto, und „plus gilt“ nur, solange der Server ja sagt.
  function wiederFall() {
    var c = konto();
    if (!c || wieder.konto !== c.id || !wieder.fall) return null;
    if (wieder.fall === "plus" && !hatPlus()) return null;
    // Hat der Server inzwischen doch ja gesagt, ist „nicht erreichbar“ überholt.
    if (wieder.fall === "server" && hatPlus()) return null;
    return wieder.fall;
  }
  // Solange Apple antwortet, ist „Käufe wiederherstellen“ gesperrt, auch wenn die Seite zwischendurch neu gezeichnet wird (verdrahten).
  function wiederKnopfSperren() {
    var wb = offen && stand.wiederLaeuft ? offen.querySelector("[data-plus-wiederherstellen]") : null;
    if (wb) { wb.disabled = true; wb.setAttribute("aria-busy", "true"); }
  }
  function wiederHtml() {
    var fall = wiederFall();
    if (!fall) return "";
    return '<p class="klein" data-plus-wieder="' + fall + '" role="status" aria-live="polite" style="margin:10px 0 0">' + esc(wiederSatz(fall)) + "</p>"
      + (fall === "kein-abo" && wieder.grund ? '<p class="klein" data-plus-wieder-grund style="margin:4px 0 0">' + esc(wieder.grund) + "</p>" : "");
  }

  // Wiederherstellen: jeden aktiven Kauf, den StoreKit kennt, dem Server melden; ob plus gilt, sagt danach nur hat_plus().
  function wiederherstellVorgang(k) {
    var c = konto();
    if (!c) { statusBand(ANMELDEN_WIEDER); return Promise.resolve(); }
    var meiner = ++tipp;
    wiederMerken(null);
    stand.wiederLaeuft = true;
    // Nicht neu zeichnen (das nähme den Fokus): den Knopf sperren und den alten Satz wegnehmen.
    wiederKnopfSperren();
    if (offen) offen.querySelectorAll("[data-plus-wieder], [data-plus-wieder-grund]").forEach(function (n) { n.remove(); });
    return Promise.resolve()
      .then(function () { return k.wiederherstellen(); })
      // Lehnt die Brücke ab (Abbruch im Dialog von Apple, Fehler von StoreKit), ist nichts passiert: abgebrochen, nie „kein Abo“.
      .then(function (a) { return a; }, function () { return { ergebnis: "abgebrochen" }; })
      .then(function (a) {
        if (!a || !Array.isArray(a.aktiv)) { wiederMerken("abgebrochen"); return; }
        var liste = a.aktiv
          .filter(function (x) { return x && PLUS_PRODUKTE.indexOf(x.id) >= 0 && typeof x.jws === "string"; })
          .map(function (x) { return x.jws; });
        return meldenMitWartezeit(liste).then(function (r) {
          // Ein Ja nach der Wartezeit ersetzt den Satz still, außer es wurde seither neu getippt oder die Seite neu geöffnet.
          if (r.spaet) r.spaet.then(function () {
            if (!kontoIst(c.id)) return;
            if (meiner === tipp && hatPlus()) wieder = { konto: c.id, fall: "plus", grund: null };
            spaetZeichnen();
          }).catch(function () { /* die Seite bleibt mit dem, was sie hat */ });
          if (!kontoIst(c.id)) return;
          if (hatPlus()) { wiederMerken("plus"); return; }
          if (!liste.length) { wiederMerken("kein-abo"); return; }
          if (r.stand === "offline" || r.stand === "fehler") { wiederMerken("server"); return; }
          // Ein gültiges Abo dieses Kontos geht vor (hatPlus oben), das Abo eines anderen Kontos vor „kein gültiges Abo“.
          if (r.ergebnisse.indexOf("anderes-konto") >= 0) { wiederMerken("anderes-konto"); return; }
          var wort = r.ergebnisse.filter(function (x) { return x !== "bestaetigt"; })[0];
          // Alles bestätigt, aber der Server sagt nicht ja: dann hat er den Kauf nicht wirklich geprüft.
          if (!wort) { wiederMerken("server"); return; }
          wiederMerken("kein-abo", nichtAktivSatz(wort));
        });
      })
      .then(function () { stand.wiederLaeuft = false; }, function (e) { stand.wiederLaeuft = false; throw e; });
  }

  // ---------- Bezahlten Kauf selbst nachmelden (Vorgang 2026-12-14-0833, Roadmap roodle „Vom Autoflow ergänzt“) ----------
  // Scheitert die Meldung direkt nach dem Kauf (kein Netz, Server stumm), bleibt der Kauf bei Apple gültig und offen. Beim Start mit Anmeldung
  // und beim Öffnen der Seite fragt diese Stelle darum: Sagt der Server zu plus nicht ja, holt sie von der Brücke die gültigen Abos des Geräts
  // (berechtigungen, nur die mit der Kennung dieses Kontos als appAccountToken) und meldet sie erneut an kauf-pruefen. Ob plus gilt, sagt danach
  // nur hat_plus(); erst nach dem Ja schließt die Brücke den Kauf ab. Kein Wert im Gerätespeicher, kein Hinweis, keine Schleife: je Anlass ein
  // Versuch, ein zweiter Anlass während des Versuchs hängt sich an denselben.
  var nachmeldung = null;
  function gleichesKonto(a, b) { return typeof a === "string" && typeof b === "string" && a.toLowerCase() === b.toLowerCase(); }
  function nachmelden(gefragt) {
    if (!an()) return Promise.resolve("aus");
    if (nachmeldung) return nachmeldung;
    var k = bruecke(), c = konto();
    if (!k || !c || typeof k.berechtigungen !== "function") return Promise.resolve("nichts");
    nachmeldung = Promise.resolve(typeof gefragt === "string" ? gefragt : serverFragen())
      .then(function (s) {
        if (s === "ja" || s === "abgemeldet") return s;
        return Promise.resolve(k.berechtigungen({ konto: c.id })).then(function (a) {
          var jetzt = konto();
          if (!jetzt || jetzt.id !== c.id) return "abgemeldet";
          var liste = (a && Array.isArray(a.aktiv) ? a.aktiv : []).filter(function (x) {
            return x && PLUS_PRODUKTE.indexOf(x.id) >= 0 && typeof x.jws === "string" && gleichesKonto(x.konto, c.id);
          });
          if (!liste.length) return s;
          return melden(liste.map(function (x) { return x.jws; })).then(function (r) {
            if (!hatPlus()) return r.stand;
            return liste.reduce(function (p, x, i) {
              if (r.ergebnisse[i] !== "bestaetigt" || !x.transaktion) return p;
              return p.then(function () { return abschliessenEinmal(k, x.transaktion); }).catch(function () { /* StoreKit liefert ihn dann erneut */ });
            }, Promise.resolve()).then(function () { return "nachgemeldet"; });
          });
        });
      })
      .catch(function () { return "fehler"; })
      .then(function (w) { nachmeldung = null; return w; });
    return nachmeldung;
  }

  // ---------- Zuhörer schließt erst nach Ja ab (Vorgang 2026-12-15-1827, Roadmap roodle „Vom Autoflow ergänzt“) ----------
  // Die Brücke beendet einen Kauf, den Apple außerhalb eines Kaufs auf dieser Seite meldet (Verlängerung, bestätigte Kaufanfrage, Kauf auf
  // einem anderen Gerät, unbeendeter Kauf beim Start), nicht mehr selbst, sondern gibt ihn als Ereignis „neuerKauf“ hierher. Diese Stelle
  // meldet ihn an kauf-pruefen, und nur wenn der Server bestätigt und hat_plus() danach ja sagt, ruft sie „abschliessen“. Sonst bleibt der
  // Kauf bei Apple offen: kein Netz, Server stumm, abgelehnt, ein Kauf eines anderen Kontos oder niemand angemeldet. StoreKit liefert ihn
  // dann beim nächsten Start wieder, und das Nachmelden holt ihn ebenfalls. Kein Hinweis, kein Gerätespeicher; derselbe Kauf zweimal
  // zugleich hängt sich an denselben Versuch.
  var neueKaeufe = {};
  function neuerKauf(x) {
    if (!an()) return Promise.resolve("aus");
    var k = bruecke(), c = konto();
    if (!k || !c || typeof k.abschliessen !== "function") return Promise.resolve("offen");
    if (!x || PLUS_PRODUKTE.indexOf(x.id) < 0 || typeof x.jws !== "string" || !x.jws || !x.transaktion || !gleichesKonto(x.konto, c.id)) return Promise.resolve("offen");
    var schluessel = String(x.transaktion);
    if (neueKaeufe[schluessel]) return neueKaeufe[schluessel];
    neueKaeufe[schluessel] = melden([x.jws])
      .then(function (r) {
        var jetzt = konto();
        if (r.ergebnisse[0] !== "bestaetigt" || !jetzt || jetzt.id !== c.id || !hatPlus()) return "offen";
        return abschliessenEinmal(k, schluessel).then(function () { return "abgeschlossen"; }, function () { return "offen"; });
      })
      .catch(function () { return "offen"; })
      .then(function (w) { delete neueKaeufe[schluessel]; zeichnen(); return w; });
    return neueKaeufe[schluessel];
  }
  // Meldet die Seite einmal bei der Brücke als Zuhörer an; erst mit Schalter (der steht in app.js, das nach dieser Datei lädt, darum auch
  // beim Ereignis „load“). Eine Brücke ohne addListener (Browser) heißt: kein Zuhörer, die Käufe bleiben bei Apple offen.
  var zuhoererDa = false;
  function zuhoererAnmelden() {
    if (zuhoererDa || !an()) return;
    var k = bruecke();
    if (!k || typeof k.addListener !== "function") return;
    zuhoererDa = true;
    try {
      Promise.resolve(k.addListener("neuerKauf", function (x) { return neuerKauf(x); })).catch(function () { zuhoererDa = false; });
    } catch (e) { zuhoererDa = false; }
  }

  // Ein Tipp zur Zeit: ein zweiter Tipp, solange Apple antwortet, zählt nicht.
  function einmal(fn) {
    return function () {
      if (stand.beschaeftigt) return;
      var k = bruecke();
      if (!k) { ohneBruecke(); return; }
      stand.beschaeftigt = true;
      var self = this;
      Promise.resolve().then(function () { return fn.call(self, k); })
        .catch(function () { statusBand("Das hat nicht geklappt. Versuch es später noch einmal."); })
        .then(function () { stand.beschaeftigt = false; zeichnen(); });
    };
  }

  function verdrahten() {
    if (!offen) return;
    var schliessen = function () { if (offen) { offen.remove(); offen = null; } };
    offen.querySelector("[data-plus-zu]").onclick = schliessen;
    offen.querySelectorAll("[data-plus-kaufen]").forEach(function (b) {
      b.onclick = einmal(function (k) { return kaufVorgang(k, b.getAttribute("data-plus-kaufen")); });
    });
    var nochmal = offen.querySelector("[data-plus-nochmal]");
    if (nochmal) nochmal.onclick = einmal(function (k) { return kaufVorgang(k, nochmal.getAttribute("data-plus-nochmal")); });
    offen.querySelector("[data-plus-wiederherstellen]").onclick = einmal(function (k) { return wiederherstellVorgang(k); });
    wiederKnopfSperren();
    offen.querySelector("[data-plus-verwalten]").onclick = einmal(function (k) { return k.verwalten(); });
    var neuLaden = offen.querySelector("[data-plus-produkte-nochmal]");
    if (neuLaden) neuLaden.onclick = function () {
      if (stand.laedt || stand.produkteLaeuft) return;
      var p = produkteNeu();
      zeichnen();
      p.then(function () {
        zeichnen();
        // Der Fokus bleibt in der Nähe: auf dem ersten Kaufknopf oder wieder auf „Nochmal versuchen“.
        var ziel = offen && (offen.querySelector("[data-plus-kaufen]") || offen.querySelector("[data-plus-produkte-nochmal]"));
        if (ziel && typeof ziel.focus === "function") ziel.focus();
      });
    };
    var einladen = offen.querySelector("[data-plus-einladen]");
    if (einladen) einladen.onclick = function () { freundEinladen(einladen); };
    var pruefen = offen.querySelector("[data-plus-pruefen]");
    if (pruefen) pruefen.onclick = function () {
      if (stand.beschaeftigt) return;
      stand.beschaeftigt = true;
      // Auch dieser Knopf sperrt die übrigen höchstens SERVER_WARTE_MS.
      var c = konto(), p = Promise.all([serverFragen(), stadtFragen()]), nr = frage;
      mitWartezeit(p).then(function (r) {
        if (!r.fertig) { if (c) wartezeitUm(c.id, nr); p.then(spaetZeichnen).catch(function () { /* die Seite bleibt */ }); }
      }).catch(function () { /* die Seite bleibt mit dem, was sie hat */ })
        .then(function () { stand.beschaeftigt = false; zeichnen(); });
    };
  }

  function seiteOeffnen() {
    if (offen) return;
    // Jeder Weg zur Seite (Profil, ein alter Verweis, ein direkter Aufruf) fragt dieselbe Antwort wie die Karte.
    var art = karteArt();
    if (!art) return;
    modus = art;
    // Jedes Öffnen fragt den Stand der Stadt neu; bis zur Antwort heißt er unbekannt.
    stadt = { konto: null, schluessel: null, wert: "unbekannt", zahl: null };
    // Das Ergebnis eines früheren Wiederherstellens gilt nur, solange die Seite offen war.
    wieder = { konto: null, fall: null, grund: null };
    tipp++;
    offen = el(seiteHtml());
    document.body.appendChild(offen);
    if (typeof dialogFokus === "function") dialogFokus(offen);
    offen.addEventListener("click", function (e) { if (e.target === offen) { offen.remove(); offen = null; } });
    if (typeof escFalle === "function") escFalle(offen, function () { if (offen) { offen.remove(); offen = null; } });
    verdrahten();
    laden();
  }

  // Die Karte im Profil. zeigeProfil ruft sie nur, wenn karteArt() etwas sagt. Für Käufer, wo plus sonst nicht erscheint, eine schlichte
  // Zeile ohne Vorteile und ohne Kauf, die zu „Abo verwalten“ und „Käufe wiederherstellen“ führt.
  function karte() {
    if (karteArt() === "verwalten") {
      var v = el('<section class="card" id="plus-karte" data-plus-karte data-plus-verwalten-karte style="padding:12px 16px;margin-top:13px" aria-label="' + esc(MARKE) + ' plus">'
        + '<button type="button" class="btn btn-ghost" id="plus-oeffnen">' + esc(MARKE) + " plus verwalten</button></section>");
      v.querySelector("#plus-oeffnen").onclick = seiteOeffnen;
      return v;
    }
    var k = el('<section class="card" id="plus-karte" data-plus-karte style="padding:12px 16px;margin-top:13px" aria-label="' + esc(MARKE) + ' plus">'
      + '<p class="caps" style="margin-bottom:2px"><span style="text-transform:none">' + esc(MARKE) + "</span> plus</p>"
      + '<p class="klein" style="margin:0 0 8px">' + esc(karteSatz()) + "</p>"
      + '<button type="button" class="btn btn-ghost" id="plus-oeffnen">' + esc(MARKE) + " plus ansehen</button>"
      // Freund einladen als ruhige Zeile im Profil (Vorgang 2026-12-19-1307): derselbe Weg wie auf der plus-Seite, nur auf Tipp.
      + (typeof freundEinladen === "function" ? '<button type="button" class="chip" data-plus-einladen id="plus-einladen" style="min-height:44px;margin:8px 0 0">Freund einladen</button>' : "")
      + "</section>");
    k.querySelector("#plus-oeffnen").onclick = seiteOeffnen;
    var ein = k.querySelector("#plus-einladen");
    if (ein) ein.onclick = function () { freundEinladen(ein); };
    return k;
  }

  // ---------- Abo-Hinweis beim Konto löschen (Vorgang 2026-12-14-0304, Roadmap „Vom Autoflow ergänzt“) ----------
  // Wer laut Server plus hat und sein Konto löscht, liest vorher, dass das Abo bei Apple weiterläuft, und kommt mit einem Tipp zu „Abo
  // verwalten“ (derselbe Weg wie auf der Seite). Das Löschen hängt nie davon ab. Ohne Schalter fragt loeschHinweis weder Server noch Brücke.
  // Seit 20.12.2026 (Vorgang 2026-12-20-0808, Fund F11): Der Satz sagt auch, dass ein neues Konto das laufende Abo nicht übernehmen kann.
  function aboLoeschenSatz() {
    return "Dein " + MARKE + " plus läuft über Apple weiter, auch wenn du dein Konto löschst. Ein neues Konto kann dieses Abo nicht übernehmen. Kündigen kannst du es in der Abo-Verwaltung von Apple.";
  }
  // Ob die Brücke auf dem iPhone ein laufendes Abo genau dieses Kontos kennt (berechtigungen, nur Käufe mit seiner Kennung). Ohne Brücke
  // (Browser) oder bei einem Fehler nein: dann bleibt es bei der Antwort des Servers.
  function geraetKenntAbo(k) {
    var b = bruecke();
    if (!b || typeof b.berechtigungen !== "function") return Promise.resolve(false);
    return Promise.resolve()
      .then(function () { return b.berechtigungen({ konto: k.id }); })
      .then(function (a) {
        var liste = a && Array.isArray(a.aktiv) ? a.aktiv : [];
        return liste.some(function (x) { return x && PLUS_PRODUKTE.indexOf(x.id) >= 0 && typeof x.jws === "string" && x.jws && gleichesKonto(x.konto, k.id); });
      }, function () { return false; });
  }
  // Liefert true, wenn der Dialog den Hinweis zeigen soll: der Server sagt jetzt ja, oder er ist stumm und hat zuletzt für dieses Konto ja gesagt,
  // oder (seit 20.12.2026) das iPhone kennt ein laufendes Abo dieses Kontos, auch wenn der Server nein sagt.
  function loeschHinweis() {
    if (!an()) return Promise.resolve(false);
    var k = konto();
    if (!k) return Promise.resolve(false);
    return serverFragen().then(function (s) {
      if (s === "ja") return true;
      if ((s === "offline" || s === "fehler") && zuletzt.konto === k.id && zuletzt.plus === true) return true;
      return geraetKenntAbo(k);
    });
  }
  var aboVerwalten = einmal(function (k) { return k.verwalten(); });

  // Beim Start mit Anmeldung hat_plus() fragen und, wenn der Server nicht ja sagt, einen gültigen Kauf nachmelden; nur mit Schalter.
  // Dazu hört die Seite auf neue Käufe der Brücke (zuhoererAnmelden), damit kein Kauf ohne Ja des Servers abgeschlossen wird.
  // Seit 20.12.2026 (Vorgang 2026-12-19-2250) fragt der Start über plusAuffrischen auch im Browser, nicht nur mit Brücke (nachmelden folgt
  // dort, wenn der Server nicht ja sagt).
  zuhoererAnmelden();
  if (typeof window.addEventListener === "function") window.addEventListener("load", function () { zuhoererAnmelden(); appZuhoererAnmelden(); if (an() && konto()) plusAuffrischen("start"); });
  // Rückkehr in den Vordergrund und wiederkehrendes Netz: höchstens einmal je AUFFRISCHEN_SPERRE_MS (plusAuffrischen). Ohne Schalter und ohne
  // Anmeldung geht keine Anfrage hinaus.
  if (typeof document !== "undefined" && document && typeof document.addEventListener === "function") {
    document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") plusAuffrischen("vordergrund"); });
  }
  if (typeof window.addEventListener === "function") window.addEventListener("online", function () { plusAuffrischen("netz"); });
  // In der iPhone-App meldet Capacitor die Rückkehr zusätzlich über das Plugin App, falls es im Paket ist; sonst genügt visibilitychange.
  var appDa = false;
  function appZuhoererAnmelden() {
    if (appDa || !an()) return;
    var C = window.Capacitor, A = C && C.Plugins && C.Plugins.App;
    if (!A || typeof A.addListener !== "function") return;
    appDa = true;
    try {
      Promise.resolve(A.addListener("appStateChange", function (s) { if (s && s.isActive === true) plusAuffrischen("vordergrund"); })).catch(function () { appDa = false; });
    } catch (e) { appDa = false; }
  }

  window.ROODLE_PREMIUM = {
    karte: karte, seiteOeffnen: seiteOeffnen, produkte: PLUS_PRODUKTE.slice(),
    // Ob plus hier kaufbar ist und was das Profil zeigt (Vorgang 2026-12-19-1645): zeigeProfil fragt karteArt, die Prüfung beide.
    plusKaufbar: plusKaufbar, karteArt: karteArt, seiteOffen: function () { return !!offen; },
    hatPlus: hatPlus, serverFragen: serverFragen, serverStand: function () { return server.stand; },
    // plus neu fragen (Vorgang 2026-12-19-2250): www/konto.js ruft es nach jeder Anmeldung und beim Abmelden (plusNeu), die Prüfung
    // „plus gilt sofort nach der Anmeldung“ wartet über auffrischungLaeuft auf die Antwort eines Ereignisses.
    plusAuffrischen: plusAuffrischen, auffrischungLaeuft: function () { return auffrischung.laeuft || Promise.resolve(server.stand); },
    // Derselbe Weg wie beim Start mit Anmeldung (für die Prüfung „Nachmelden“).
    nachmelden: function () { return nachmelden(); },
    // Derselbe Weg wie der Zuhörer auf das Ereignis „neuerKauf“ der Brücke (für die Prüfung „Zuhörer schließt erst nach Ja ab“).
    neuerKauf: function (x) { return neuerKauf(x); },
    // Die Sätze zum Vorteil, wie Karte und Seite sie zeigen (für die Prüfung „Plus ohne Tagesgrenze“).
    inhaltSatz: inhaltSatz, karteSatz: karteSatz, rundenSatz: rundenSatz,
    // Der Hinweis beim Konto löschen (www/konto.js, loeschenDialog) und der Weg zu Apples Abo-Verwaltung, derselbe wie der Knopf der Seite.
    loeschHinweis: loeschHinweis, aboLoeschenSatz: aboLoeschenSatz, aboVerwalten: aboVerwalten, anderesKontoSatz: anderesKontoSatz,
    // Stand der Stadt vor dem Kaufknopf (für die Prüfung „Stand der Stadt auf der plus-Seite“): fragen, ablesen, die Seite als Text.
    stadtFragen: stadtFragen, stadtStand: stadtWert, laden: laden, seiteHtml: seiteHtml, kaufHinweisSatz: kaufHinweisSatz,
    // Die Produkte von Apple (für die Prüfung „plus-Seite ohne Produkte von Apple“): der Fall (laedt, geladen, leer, fehler), derselbe Weg
    // wie „Nochmal versuchen“ und der Satz ohne Produkte.
    produkteFall: produkteFall, produkteLaden: function () { return produkteNeu(); }, leerSatz: function () { return LEER_SATZ; },
    // Dieselben Wege wie die Knöpfe Abonnieren und Käufe wiederherstellen, ohne den Schutz gegen Doppeltippen (für die Prüfung).
    kaufen: function (id) { var k = bruecke(); return k ? kaufVorgang(k, id) : Promise.resolve(); },
    // Der Stand nach dem letzten Kauf (wartend, gescheitert oder null) und die zwei Sätze dazu (für die Prüfung „Wartender Kauf“).
    kaufStand: kaufArt, wartendSatz: wartendSatz, gescheitertSatz: gescheitertSatz,
    wiederherstellen: function () { var k = bruecke(); return k ? wiederherstellVorgang(k) : Promise.resolve(); },
    // Das Ergebnis von „Käufe wiederherstellen“ (plus, kein-abo, server, abgebrochen oder null), seine Sätze und ob Apple noch antwortet
    // (für die Prüfung „Wiederherstellen sagt jedes Ergebnis“).
    wiederFall: wiederFall, wiederSatz: wiederSatz, wiederLaeuft: function () { return stand.wiederLaeuft === true; },
  };
})();
