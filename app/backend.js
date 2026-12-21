/* roodle Backend-Anbindung für Version 1.1 (Felix, 18.10.2026: „jo supabase klingt gut“).
 *
 * Version 1.0 lädt diese Datei NICHT: index.html verweist nicht auf sie, und eine Prüfung hält das fest. Erst die
 * 1.1-Auslieferung nimmt backend-konfig.js, backend.js und konto.js in index.html auf (backend/BAUPLAN-1.1.md).
 *
 * Kein Fremdpaket. Die Datei spricht Supabase über zwei Browser-Funktionen: fetch (Anmeldung, Datenbank, Fotos) und
 * WebSocket (neue Nachrichten ohne Neuladen). Alles, was von außen kommt, wird hineingereicht (fetch, WebSocket, Speicher,
 * Uhr), damit die Prüfung gegen eine Attrappe des Servers läuft und kein Test das echte Netz berührt.
 *
 * Grundsätze:
 * - Nur Project URL und öffentlicher Schlüssel (anon oder publishable). Ein geheimer Schlüssel (service_role, sb_secret_)
 *   wird abgelehnt, bevor irgendetwas gesendet wird.
 * - Ehrlich offline: Lesen von Matches, Chats und eigenem Profil zeigt den letzten Stand MIT Zeitstempel und dem Vermerk
 *   offline. Entdecken wird nie aus dem Speicher gezeigt. Schreiben wird nie still in eine Warteschlange gelegt: es
 *   wirft den Fehler "offline", die Oberfläche zeigt „nicht gesendet“ und bietet erneutes Senden an.
 * - Fairness: Geschlecht, Rasse und Aussehen sind Profilangaben und fließen nirgends in eine Auswahl ein. Die Auswahl
 *   hier filtert nur nach Stadt und danach, wen man schon gewufft hat.
 * - Humane Technik: höchstens 25 Profile je Abruf (das Tageslimit der App), keine Lesebestätigung, keine Zähler.
 */
"use strict";
(function (wurzel) {
  const SITZUNG_KEY = "roodle-sitzung";
  const ZWISCHEN_KEY = "roodle-zwischen";
  // Nur die Kennung des Kontos, dessen Anmeldung abgelaufen ist (kein Token, keine Adresse). Weg mit dem nächsten Anmelden oder Abmelden.
  const ABLAUF_KEY = "roodle-abgelaufen";
  const MAX_ENTDECKEN = 25;
  // Frist jeder Anfrage (Vorgang 2026-12-20-1951): Antwortet das Netz nicht, bricht die App nach dieser Zeit ab und meldet „offline“
  // mit NETZ_FRIST_SATZ, statt zu hängen. Fotos hoch und herunter bekommen mehr Zeit. Nichts wird von selbst wiederholt.
  const NETZ_FRIST_MS = 15000;
  const FOTO_FRIST_MS = 60000;
  const NETZ_FRIST_SATZ = "Das Netz antwortet gerade nicht. Versuch es gleich noch einmal.";
  // Echtzeit erholt sich selbst (Vorgang 2026-12-20-2330, Fund F1 der Abnahme vom 15.12.2026): ein Lebenszeichen je ECHTZEIT_HERZ_MS;
  // bleibt die Antwort auf ECHTZEIT_OHNE_ANTWORT Lebenszeichen hintereinander aus, gilt die Verbindung als tot und wird neu aufgebaut.
  // Weitere Anläufe warten länger (1, 2, 4, 8, 16 Sekunden), höchstens ECHTZEIT_ANLAUF_MAX_MS. Still: kein Hinweis, kein Zähler.
  const ECHTZEIT_HERZ_MS = 25000;
  const ECHTZEIT_ANLAUF_MS = 1000;
  const ECHTZEIT_ANLAUF_MAX_MS = 30000;
  const ECHTZEIT_OHNE_ANTWORT = 2;
  const MELDEGRUENDE = ["belaestigung", "unangemessen", "fake", "gefahr", "anderes"];
  // Der Schlüssel einer Stadt, wie in www/assets/staedte.js und in der Tabelle stadt_vormerkung (schema-004).
  const STADT_SCHLUESSEL = /^[a-z0-9-]{2,60}$/;
  const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
  // Orte, an denen man einchecken oder eine Gefahr melden kann (schema-012): "runde:<schluessel>" oder "park:<schluessel>".
  const ORT_SCHLUESSEL = /^(runde|park):[a-z0-9-]{2,60}$/;
  const CHECKIN_ARTEN = ["da", "unterwegs"];
  const CHECKIN_HUNDE_MAX = 5;
  const GEFAHR_ARTEN = ["giftkoeder", "scherben", "weidetiere_wild", "blaualgen", "sonstiges"];
  const GEFAHR_TAGE = 14, GEFAHR_STELLE_MAX = 60, GEFAHR_TEXT_MAX = 140;
  // Eigene Gassirunden (schema-013, hinter EIGENE_RUNDEN_SICHTBAR in app.js): nur Name und Strecke, Grenzen wie in der Tabelle.
  const RUNDE_NAME_MAX = 60, RUNDE_PUNKTE_MAX = 400, RUNDEN_MAX = 30;
  // Die Strecke als Liste von [Breite, Länge]: nur endliche Zahlen im Erdbereich, auf fünf Nachkommastellen gerundet (etwa ein
  // Meter), bei mehr als RUNDE_PUNKTE_MAX gleichmäßig ausgedünnt (Anfang und Ende bleiben). Weniger als zwei Punkte sind keine Strecke.
  // Gibt null zurück, wenn etwas nicht passt, nie eine halbe Strecke.
  function runde5(punkte) {
    if (!Array.isArray(punkte) || punkte.length < 2) return null;
    const ok = punkte.every((p) => Array.isArray(p) && p.length >= 2 && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) <= 90 && Math.abs(p[1]) <= 180);
    if (!ok) return null;
    let l = punkte;
    if (l.length > RUNDE_PUNKTE_MAX) l = Array.from({ length: RUNDE_PUNKTE_MAX }, (_, i) => punkte[Math.round(i * (punkte.length - 1) / (RUNDE_PUNKTE_MAX - 1))]);
    return l.map((p) => [Math.round(p[0] * 1e5) / 1e5, Math.round(p[1] * 1e5) / 1e5]);
  }

  const FOTO_PFAD =/^[0-9a-f-]{36}\/[A-Za-z0-9._-]{1,80}$/;
  // Dieselben Listen wie in app.js und im Schema (check-Bedingungen in backend/schema.sql).
  const ERLAUBT = {
    groesse: ["klein", "mittel", "gross", "sehr_gross"],
    energie: ["niedrig", "mittel", "hoch"],
    geschlecht: ["ruede", "huendin"],
    kastriert: ["ja", "nein"],
    zeiten: ["frueh", "vormittag", "mittag", "nachmittag", "abend", "flexibel"],
    spiel: ["apportieren", "nachjagen", "zerren", "raufen", "schnueffeln", "solo"],
    vertraeglich: ["andere_hunde", "kinder", "katzen", "menschen", "freilauf", "vorsichtig", "aehnliche_groesse"],
  };
  // Die Spalten, die die App liest. Eine Prüfung vergleicht diese Listen mit schema.sql und schema-002.
  const PROFIL_SPALTEN = ["id", "vorname", "alter_jahre", "stadt", "viertel", "ueber_mich", "zeiten", "hund_name", "hund_rasse",
    "hund_alter", "hund_groesse", "hund_energie", "hund_geschlecht", "hund_kastriert", "hund_spiel", "hund_vertraeglich",
    "hund_foto", "foto", "sichtbar", "erstellt", "geaendert", "hund_bio", "spiel_frei", "alter_sichtbar"];
  // Mit schema-032 („Alter nicht zeigen“ auch in der Datenbank) dürfen Angemeldete alter_jahre nicht mehr lesen. Dann fragt die App
  // alter_oeffentlich (leer, wenn das Alter verborgen ist) und legt den Wert wieder unter alter_jahre ab; das eigene Alter kommt aus mein_alter().
  const PROFIL_SPALTEN_OEFFENTLICH = PROFIL_SPALTEN.map((s) => (s === "alter_jahre" ? "alter_oeffentlich" : s));
  function alterAusOeffentlich(z) {
    if (!z || typeof z !== "object" || !("alter_oeffentlich" in z)) return z;
    const { alter_oeffentlich: a, ...rest } = z;
    return { ...rest, alter_jahre: Number.isFinite(a) ? a : null };
  }

  // Die Spalten von weitere_hunde (schema-011), die die App liest.
  const HUND_SPALTEN = ["id", "name", "rasse", "alter_jahre", "groesse", "energie", "geschlecht", "kastriert", "spiel", "vertraeglich",
    "bio", "spiel_frei", "aktiv", "geaendert"];

  class BackendFehler extends Error {
    // art: offline, abgemeldet, abgelehnt, ungueltig, zu_oft, server, nicht_konfiguriert, aus (Funktion in dieser Fassung ausgeschaltet),
    // gesperrt (das Konto ist nach einer Meldung gesperrt, schema-021; Neu anmelden hilft nicht)
    constructor(art, text, status) { super(text); this.name = "BackendFehler"; this.art = art; this.status = status || 0; }
  }

  // Lehnt der Server etwas ab, zeigt die App nur eigene Sätze, nie den Wortlaut des Servers (Vorgang 2026-12-21-0728). fehlerAus wählt nach
  // Status und Fehlercode einen Namen, der Satz dazu steht hier, die englische Fassung in sprache-en-4.js. Am Fehler bleiben Status, code und
  // merkmale (nur Namen aus FEHLER_MERKMALE), der Wortlaut nicht. Wer hier einen Satz ergänzt, übersetzt ihn; scripts/fehlersaetze.test.mjs prüft es.
  const FEHLER_SAETZE = {
    neu_anmelden: "Bitte melde dich neu an.",
    verboten: "Das ist nicht erlaubt.",
    zu_oft: "Zu viele Versuche, bitte warte kurz.",
    mail: "Diese E-Mail-Adresse nimmt der Server nicht an. Prüfe sie bitte.",
    angabe: "Diese Angabe passt nicht. Prüfe sie und versuch es noch einmal.",
    schon: "Das gibt es schon.",
    weg: "Das gibt es nicht mehr.",
    fehlt: "Das geht noch nicht.",
    server: "Der Server hat gerade ein Problem.",
    unbekannt: "Das hat nicht geklappt. Versuch es noch einmal.",
    fuenf_meldungen: "Mehr als fünf Meldungen in 24 Stunden gehen nicht.",
    viele_meldungen: "So viele Meldungen auf einmal gehen nicht.",
    profil_zuerst: "Dafür braucht es zuerst dein Profil im Konto.",
    zeitpunkt: "Diese Zeit passt nicht. Wähl bitte eine andere.",
  };
  const FEHLER_CODES = new Map([
    ["validation_failed", "mail"], ["email_address_invalid", "mail"], ["email_address_not_authorized", "mail"],
    ["22023", "angabe"], ["22P02", "angabe"], ["22001", "angabe"], ["23502", "angabe"], ["23514", "angabe"],
    ["23505", "schon"], ["email_exists", "schon"], ["user_already_exists", "schon"],
    ["23503", "weg"], ["not_found", "weg"],
    ["PGRST202", "fehlt"], ["PGRST204", "fehlt"], ["PGRST205", "fehlt"], ["42P01", "fehlt"], ["42703", "fehlt"], ["42883", "fehlt"], ["NOT_FOUND", "fehlt"],
  ]);
  // Unsere eigenen Datenbank-Funktionen melden mehrere Gründe unter demselben Code (P0001, 22023). Erkannt wird nur der genaue Wortlaut aus
  // den Schema-Dateien 012, 031, 038 und 042; gezeigt wird auch dann der Satz oben.
  const FEHLER_GRUENDE = new Map([
    ["Höchstens fünf Meldungen in 24 Stunden.", "fuenf_meldungen"], ["Zu viele Meldungen an einem Tag.", "viele_meldungen"],
    ["Zuerst ein Profil im Konto anlegen.", "profil_zuerst"],
    ["Das Zeitfenster passt nicht zu heute.", "zeitpunkt"], ["Der Zeitpunkt passt nicht.", "zeitpunkt"],
  ]);
  // Woran die App am Wortlaut etwas erkennen muss (fehlende Spalte, vorhandene Datei, Tagesgrenze der Treffs): nur ob es zutrifft, bleibt am Fehler.
  const FEHLER_MERKMALE = [["verweigert", /permission denied/i], ["alter-spalte", /alter_oeffentlich/], ["schon-da", /exists|duplicate/i],
    ["treff-grenze", /roodle_treff_grenze/], ["nachricht-spalte", /nachricht_(id|text)/]];
  const hatMerkmal = (e, name) => e instanceof BackendFehler && Array.isArray(e.merkmale) && e.merkmale.includes(name);

  function rolleAusSchluessel(k) {
    const t = String(k || "").split(".");
    if (t.length !== 3) return null;
    try { return JSON.parse(atob(t[1].replace(/-/g, "+").replace(/_/g, "/"))).role || null; } catch { return null; }
  }
  // Nur ein öffentlicher Schlüssel geht durch. Alles andere, auch Unbekanntes, wird abgelehnt.
  function schluesselErlaubt(k) {
    const s = String(k || "");
    if (!s || s.startsWith("sb_secret_")) return false;
    if (s.startsWith("sb_publishable_")) return true;
    return rolleAusSchluessel(s) === "anon";
  }
  function urlErlaubt(u) {
    try {
      const x = new URL(String(u));
      const lokal = x.hostname === "127.0.0.1" || x.hostname === "localhost";
      return x.protocol === "https:" || (x.protocol === "http:" && lokal);
    } catch { return false; }
  }

  const text = (v, n) => String(v == null ? "" : v).trim().slice(0, n);
  // Eine Gefahrenmeldung vom Server gilt nur mit Kennung, bekannter Art, Datum und Ablaufdatum (höchstens 14 Tage nach dem Anlegen),
  // das noch nicht verstrichen ist, und nicht von drei Konten als "weg" oder "falsch" gemeldet. Alles andere zeigt die App nicht,
  // auch wenn der Server es schickt (ein Fehler dort darf keine alte Warnung stehen lassen).
  function gefahrGueltig(g, jetztMs) {
    if (!g || typeof g !== "object" || !UUID.test(String(g.id)) || !GEFAHR_ARTEN.includes(g.art)) return false;
    const von = Date.parse(g.erstellt), bis = Date.parse(g.bis);
    if (!Number.isFinite(von) || !Number.isFinite(bis)) return false;
    if (bis <= jetztMs || bis - von > GEFAHR_TAGE * 86400000 + 1000 || von > jetztMs + 60000) return false;
    return !((Number(g.weg) || 0) >= 3 || (Number(g.falsch) || 0) >= 3);
  }
  const liste =(v, erlaubt) => (Array.isArray(v) ? v : []).filter((x) => erlaubt.includes(x));
  // Der Gruß beim Wuff (schema-010): freiwillig, höchstens 140 Zeichen, eine Zeile. Zeilenumbrüche und Steuerzeichen werden zu
  // Leerzeichen, die Ränder fallen weg; leer heißt kein Gruß. Zu lang wird abgewiesen, nie still gekürzt.
  const GRUSS_MAX = 140;
  function grussBereinigt(g) {
    const t = String(g == null ? "" : g).replace(/[\x00-\x1f\x7f]+/g, " ").replace(/\s+/g, " ").trim();   // \s fängt auch U+2028 und U+2029
    /*  Zeilentrenner, von \s oben abgedeckt:   */
    if (t.length > GRUSS_MAX) throw new BackendFehler("ungueltig", `Der Gruß ist zu lang (höchstens ${GRUSS_MAX} Zeichen).`);
    return t;
  }

  // ---------- Treffs mit Konto (schema-042, Vorgang 2026-12-19-1311) ----------
  // Dieselben Längen wie das Blatt auf dem Gerät (eigenBlatt in app.js) und die Prüfungen in backend/schema-042-treff-teilnahme.sql.
  const TREFF_TITEL_MAX = 50, TREFF_ORT_MAX = 60, TREFF_TEXT_MAX = 140;
  const TREFF_STAENDE = ["kommt", "spaeter", "abgesagt"];
  const TREFF_ANLEGEN_GRENZE_SATZ = "Mehr offene Treffs gehen nicht. Lösch zuerst einen.";
  const TREFF_NACHRICHT_GRENZE_SATZ = "Bei diesem Treff hast du schon genug geschrieben. Mehr Nachrichten gehen hier nicht.";

  // ---------- Wortfilter (Vorgang 2026-12-19-1240, Abnahme vom 15.12.2026, Fund A2) ----------
  // Eine feste Liste in www/assets/sperrwoerter.js (Beleidigungen, sexuelle Begriffe, Tierverkauf), keine KI, kein Netz. Geprüft werden
  // Profiltexte, Gruß und Nachricht, bevor etwas hinausgeht; trifft ein Wort, geht nichts an den Server, und die Oberfläche zeigt
  // WORTFILTER_SATZ. Verglichen wird Wort für Wort und als Wortfolge, nie als Teilstück: klein, ä, ö, ü, ß ausgeschrieben, alles außer
  // a bis z und Ziffern trennt. Dieselbe Regel prüft die Datenbank (text_erlaubt in backend/schema-033-wortfilter.sql); deren Ablehnung
  // (Meldung „roodle_wortfilter“) bildet fehlerAus auf denselben Satz ab. Fehlt die Liste, geht kein Text hinaus.
  const WORTFILTER_SATZ = "Dieser Text enthält ein Wort, das roodle nicht erlaubt. Bitte formuliere ihn anders.";
  const WORTFILTER_GRUPPEN = ["beleidigung", "sexuell", "tierverkauf"];
  const WORTFILTER_MELDUNG = "roodle_wortfilter";
  // Die Spalten von profile, die ein Mensch frei tippt; dieselben prüft der Auslöser wortfilter_profil in schema-033.
  const PROFIL_TEXTE = ["vorname", "ueber_mich", "hund_name", "hund_rasse", "hund_bio", "spiel_frei"];
  function wortfilterNorm(t) {
    return " " + String(t == null ? "" : t).normalize("NFC").toLowerCase()
      .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
      .replace(/[^a-z0-9]+/g, " ").trim() + " ";
  }
  let sperrGeladen = null;
  function sperrListe() {
    if (sperrGeladen) return sperrGeladen;
    let roh = wurzel.ROODLE_SPERRWOERTER || null;
    if (!roh && typeof require === "function" && typeof __dirname === "string") { try { roh = require(__dirname + "/assets/sperrwoerter.js"); } catch { roh = null; } }
    if (!roh || typeof roh !== "object") return null;
    sperrGeladen = WORTFILTER_GRUPPEN.map((g) => [g, (Array.isArray(roh[g]) ? roh[g] : []).map(wortfilterNorm).filter((w) => w.trim())]);
    return sperrGeladen;
  }
  // { ok, gruppe }: ok heißt, kein Wort der Liste steht im Text. Das getroffene Wort gibt die Funktion nie heraus.
  function textErlaubt(text) {
    const l = sperrListe();
    if (!l) return { ok: false, gruppe: null, ohneListe: true };
    const t = wortfilterNorm(text);
    for (const [g, woerter] of l) if (woerter.some((w) => t.includes(w))) return { ok: false, gruppe: g };
    return { ok: true, gruppe: null };
  }
  function textePruefen(texte) {
    for (const x of texte) {
      const r = textErlaubt(x);
      if (r.ok) continue;
      if (r.ohneListe) throw new BackendFehler("nicht_konfiguriert", "Die Wortliste fehlt, darum geht der Text nicht hinaus.");
      throw new BackendFehler("wortfilter", WORTFILTER_SATZ);
    }
  }

  // App-Profil (S.profil in app.js) zu einer Zeile der Tabelle profile.
  function profilZuZeile(p, stadt, id, stand) {
    const hundAlter = Number(p && p.alter);
    return {
      id,
      vorname: text(p.name, 40),
      alter_jahre: Math.round(Number(p.halterAlter)),
      stadt: String(stadt || ""),
      viertel: text(p.viertel, 60),
      ueber_mich: text(p.bio, 500),
      zeiten: liste(p.zeiten, ERLAUBT.zeiten),
      hund_name: text(p.hund, 40),
      hund_rasse: text(p.rasse, 60),
      // Ganze Jahre abgerundet wie im eigenen Profil („4 Jahre“ bei 4 Jahren 8 Monaten, Q1 Fund 5); ein Welpe unter einem Jahr wird 0,
      // und die Karte zeigt 0 als „unter 1“ (fmtAlter in app.js).
      hund_alter: Number.isFinite(hundAlter) ? Math.min(30, Math.max(0, Math.floor(hundAlter))) : null,
      hund_groesse: p.groesse,
      hund_energie: p.energie,
      hund_geschlecht: p.hundGeschlecht,
      hund_kastriert: p.kastriert,
      hund_spiel: liste(p.spiel, ERLAUBT.spiel),
      hund_vertraeglich: liste(p.vertraeglich, ERLAUBT.vertraeglich),
      hund_bio: text(p.hundBio, 200),
      spiel_frei: text(p.spielFrei, 60),
      alter_sichtbar: p.alterSichtbar !== false,
      sichtbar: true,
      geaendert: stand,
    };
  }
  // Weicht das Profil auf dem Gerät von der Zeile im Konto ab? Verglichen wird, was profilZuZeile sendet, ohne Kennung,
  // Zeitstempel und Fotos (die liegen im Konto als Pfad, auf dem Gerät als Bild). Leer heißt: gleich. Sonst die Spalten.
  function profilAbweichung(p, stadt, zeile) {
    if (!p || !zeile) return [];
    const z = profilZuZeile(p, stadt, null, null);
    const norm = (v) => (Array.isArray(v) ? JSON.stringify([...v].sort()) : v === undefined || v === "" ? null : v);
    return Object.keys(z).filter((k) => !["id", "geaendert", "sichtbar"].includes(k) && norm(z[k]) !== norm(zeile[k]));
  }
  // Was fehlt, damit die Zeile die Regeln der Datenbank erfüllt. Leer heißt: kann gesendet werden.
  function profilProbleme(z) {
    const f = [];
    if (!z.vorname) f.push("dein Vorname");
    if (!(z.alter_jahre >= 18 && z.alter_jahre <= 99)) f.push("dein Alter (ab 18)");
    if (!/^[a-z0-9-]{2,60}$/.test(z.stadt)) f.push("deine Stadt");
    if (!z.viertel) f.push("dein Viertel");
    if (!z.hund_name) f.push("der Name deines Hundes");
    if (!ERLAUBT.groesse.includes(z.hund_groesse)) f.push("die Größe deines Hundes");
    if (!ERLAUBT.energie.includes(z.hund_energie)) f.push("die Energie deines Hundes");
    if (!ERLAUBT.geschlecht.includes(z.hund_geschlecht)) f.push("Rüde oder Hündin");
    if (!ERLAUBT.kastriert.includes(z.hund_kastriert)) f.push("kastriert oder nicht");
    return f;
  }
  // Zeile der Tabelle zurück ins Format der App. Die Fotos sind Pfade im Speicher; die Oberfläche lädt sie nach.
  function zeileZuProfil(z) {
    return {
      hund: z.hund_name, rasse: z.hund_rasse || "", alter: z.hund_alter, groesse: z.hund_groesse, energie: z.hund_energie,
      spiel: z.hund_spiel || [], vertraeglich: z.hund_vertraeglich || [], hundGeschlecht: z.hund_geschlecht,
      kastriert: z.hund_kastriert, hundFoto: null, hundBio: z.hund_bio || "", spielFrei: z.spiel_frei || "",
      name: z.vorname, halterAlter: z.alter_jahre, alterSichtbar: z.alter_sichtbar !== false, bio: z.ueber_mich || "",
      foto: null, viertel: z.viertel, zeiten: z.zeiten || [],
      _fotoPfade: { hund: z.hund_foto || null, mensch: z.foto || null }, _stadt: z.stadt,
    };
  }

  // ---------- Weitere Hunde im Konto (schema-011, hinter HUNDE_IM_KONTO in app.js) ----------
  // Ein Hund auf dem Gerät hat die Felder des Profils (hund, rasse, alter, groesse, energie, hundGeschlecht, kastriert, spiel,
  // vertraeglich, hundBio, spielFrei) und eine Kennung id. Das Foto bleibt auf dem Gerät.
  const HUNDE_MAX = 10;
  function uuidNeu() {
    if (wurzel.crypto && typeof wurzel.crypto.randomUUID === "function") return wurzel.crypto.randomUUID();
    const h = () => Math.floor(Math.random() * 16).toString(16);
    return "xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx".replace(/x/g, h);
  }
  function hundZuZeile(h, konto, aktiv, stand) {
    const a = Number(h && h.alter);
    return {
      id: h.id, konto_id: konto, name: text(h.hund, 40), rasse: text(h.rasse, 60),
      alter_jahre: Number.isFinite(a) ? Math.min(30, Math.max(0, Math.floor(a))) : null,   // abgerundet wie hund_alter
      groesse: h.groesse, energie: h.energie, geschlecht: h.hundGeschlecht, kastriert: h.kastriert,
      spiel: liste(h.spiel, ERLAUBT.spiel), vertraeglich: liste(h.vertraeglich, ERLAUBT.vertraeglich),
      bio: text(h.hundBio, 200), spiel_frei: text(h.spielFrei, 60), aktiv: aktiv === true, geaendert: stand,
    };
  }
  function zeileZuHund(z) {
    return { id: z.id, hund: z.name, rasse: z.rasse || "", alter: z.alter_jahre, groesse: z.groesse, energie: z.energie,
      hundGeschlecht: z.geschlecht, kastriert: z.kastriert, spiel: z.spiel || [], vertraeglich: z.vertraeglich || [],
      hundBio: z.bio || "", spielFrei: z.spiel_frei || "" };
  }
  // Was fehlt, damit der Hund die Regeln der Datenbank erfüllt. Leer heißt: kann hochgeladen werden.
  function hundProbleme(z) {
    const f = [];
    if (!z.name) f.push("name");
    if (!ERLAUBT.groesse.includes(z.groesse)) f.push("groesse");
    if (!ERLAUBT.energie.includes(z.energie)) f.push("energie");
    if (!ERLAUBT.geschlecht.includes(z.geschlecht)) f.push("geschlecht");
    if (!ERLAUBT.kastriert.includes(z.kastriert)) f.push("kastriert");
    return f;
  }
  const hundFinger = (h) => [text(h.hund != null ? h.hund : h.name, 40).toLowerCase(), text(h.rasse, 60).toLowerCase(), h.hundGeschlecht || h.geschlecht || ""].join("|");
  // Der Abgleich beim Anmelden. geraet: Hunde auf dem Gerät, aktivGeraet: Kennung des aktiven Hundes oder null (der erste Hund),
  // konto: Zeilen aus weitere_hunde. Bei Streit um denselben Hund gewinnt der Stand im Konto; nichts wird gelöscht; derselbe Hund
  // (gleiche Kennung, sonst gleicher Name, gleiche Rasse und gleiches Geschlecht) entsteht nie zweimal.
  // Antwort: liste (so liegt es danach auf dem Gerät), hochladen (nur auf dem Gerät, gültig, im Rahmen von HUNDE_MAX), aktiv
  // (Kennung oder null), aktivSchreiben (der aktive Hund kommt vom Gerät und muss ins Konto).
  function hundeAbgleich(geraet, aktivGeraet, konto) {
    const g = (Array.isArray(geraet) ? geraet : []).filter((h) => h && typeof h === "object");
    const k = (Array.isArray(konto) ? konto : []).filter((z) => z && UUID.test(String(z.id)));
    const zuordnung = new Map();      // Kennung auf dem Gerät -> Zeile im Konto
    const vergeben = new Set();
    for (const h of g) { const z = k.find((x) => x.id === h.id && !vergeben.has(x.id)); if (z) { zuordnung.set(h, z); vergeben.add(z.id); } }
    for (const h of g) {
      if (zuordnung.has(h)) continue;
      const z = k.find((x) => !vergeben.has(x.id) && hundFinger(x) === hundFinger(h));
      if (z) { zuordnung.set(h, z); vergeben.add(z.id); }
    }
    const liste2 = [], hochladen = [];
    const kennungen = new Set(k.map((z) => z.id));
    const belegt = new Set(kennungen);
    for (const h of g) {
      const z = zuordnung.get(h);
      if (z) { liste2.push({ ...h, ...zeileZuHund(z) }); continue; }
      const id = UUID.test(String(h.id)) && !belegt.has(h.id) ? h.id : uuidNeu();
      belegt.add(id);
      const mit = { ...h, id };
      liste2.push(mit);
      if (!hundProbleme(hundZuZeile(mit, null, false, null)).length) hochladen.push(mit);
    }
    for (const z of k) if (!vergeben.has(z.id)) liste2.push(zeileZuHund(z));
    // Mehr als HUNDE_MAX nimmt der Server nicht an: der Überschuss bleibt auf dem Gerät und wird nicht hochgeladen.
    const platz = Math.max(0, HUNDE_MAX - k.length);
    const hoch = hochladen.slice(0, platz);
    const imKonto = k.find((z) => z.aktiv === true);
    let aktiv = null, aktivSchreiben = false;
    if (imKonto) aktiv = imKonto.id;
    else if (aktivGeraet) {
      const alt = g.find((h) => h.id === aktivGeraet);
      const neu = alt ? liste2[g.indexOf(alt)] : null;
      if (neu) { aktiv = neu.id; aktivSchreiben = hoch.includes(neu) || kennungen.has(neu.id); }
    }
    return { liste: liste2, hochladen: hoch, aktiv, aktivSchreiben };
  }

  function bytesAusDataUrl(d) {
    const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(d || ""));
    if (!m) return null;
    const roh = atob(m[2]);
    if (roh.length > 6 * 1024 * 1024) return null;
    const b = new Uint8Array(roh.length);
    for (let i = 0; i < roh.length; i++) b[i] = roh.charCodeAt(i);
    return { bytes: b, typ: m[1] };
  }
  // Fotos ohne Aufnahmeort (Vorgang 2026-12-05-0829, gebaut 05.12.2026): Bevor ein Foto ins Konto geht, fallen alle eingebetteten Angaben weg,
  // die Ort, Zeit oder Gerät verraten können: Exif (GPS, Aufnahmezeit, Hersteller, Modell, Vorschaubild), XMP, Kommentare, Farbprofile und die
  // übrigen Zusatzblöcke im JPEG, Text-, Zeit- und eXIf-Blöcke im PNG, EXIF und XMP im WebP. Die App zeichnet jedes Foto schon beim Wählen neu
  // (fotoLesen in app.js), dabei fällt all das ohnehin weg; dies ist die zweite Stelle, direkt vor dem Speicher, für jeden anderen Weg. Bleiben
  // darf im JPEG nur die Drehangabe (2 bis 8) als eigener kleiner Block ohne jede weitere Angabe, damit ein ungezeichnetes Foto richtig herum
  // steht. Ein sauberes Foto bleibt Byte für Byte gleich. Lässt sich die Datei nicht lesen, geht sie nicht hinaus. Geprüft in „Hundefotos: bis
  // zu 5 in einem Zug …“ (Zeile „Fotos ohne Ortsangaben“, Lesung in scripts/foto-ortsdaten.mjs).
  const be16 = (b, i, le) => (le ? b[i] | (b[i + 1] << 8) : (b[i] << 8) | b[i + 1]);
  const be32 = (b, i, le) => (le ? (b[i] | (b[i + 1] << 8) | (b[i + 2] << 16)) + b[i + 3] * 16777216 : b[i] * 16777216 + ((b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3]));
  function teileVerbinden(teile) {
    let n = 0; for (const t of teile) n += t.length;
    const aus = new Uint8Array(n); let i = 0;
    for (const t of teile) { aus.set(t, i); i += t.length; }
    return aus;
  }
  function drehungAusTiff(b, t, ende) {
    if (t + 8 > ende) return 1;
    const le = b[t] === 0x49 && b[t + 1] === 0x49;
    if (!le && !(b[t] === 0x4d && b[t + 1] === 0x4d)) return 1;
    const ifd = t + be32(b, t + 4, le);
    if (ifd + 2 > ende) return 1;
    const n = be16(b, ifd, le);
    for (let k = 0; k < n; k++) {
      const e = ifd + 2 + k * 12;
      if (e + 12 > ende) return 1;
      if (be16(b, e, le) === 0x0112) { const w = be16(b, e + 8, le); return w >= 1 && w <= 8 ? w : 1; }
    }
    return 1;
  }
  const nurDrehung = (o) => Uint8Array.from([0xff, 0xe1, 0x00, 0x22, 0x45, 0x78, 0x69, 0x66, 0x00, 0x00, 0x4d, 0x4d, 0x00, 0x2a, 0x00, 0x00, 0x00, 0x08,
    0x00, 0x01, 0x01, 0x12, 0x00, 0x03, 0x00, 0x00, 0x00, 0x01, 0x00, o, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00]);
  function jpegOhneAngaben(b) {
    if (b.length < 4 || b[0] !== 0xff || b[1] !== 0xd8) return null;
    const teile = [b.subarray(0, 2)];
    let i = 2, gedreht = false;
    while (i < b.length) {
      if (b[i] !== 0xff) return null;
      let m = i + 1;
      while (m < b.length && b[m] === 0xff) m++;
      if (m >= b.length) return null;
      const typ = b[m];
      if (typ === 0xd9 || typ === 0xda) { teile.push(b.subarray(m - 1)); return teileVerbinden(teile); }
      if ((typ >= 0xd0 && typ <= 0xd7) || typ === 0x01) { teile.push(b.subarray(m - 1, m + 1)); i = m + 1; continue; }
      if (m + 3 > b.length) return null;
      const lang = (b[m + 1] << 8) | b[m + 2], d = m + 3, ende = m + 1 + lang;
      if (lang < 2 || ende > b.length) return null;
      if (typ === 0xe1) {
        const exif = ende - d >= 6 && b[d] === 0x45 && b[d + 1] === 0x78 && b[d + 2] === 0x69 && b[d + 3] === 0x66 && b[d + 4] === 0 && b[d + 5] === 0;
        const o = exif ? drehungAusTiff(b, d + 6, ende) : 1;
        if (o > 1 && !gedreht) { teile.push(nurDrehung(o)); gedreht = true; }
      } else if (typ === 0xe0) {
        if (ende - d >= 5 && b[d] === 0x4a && b[d + 1] === 0x46 && b[d + 2] === 0x49 && b[d + 3] === 0x46 && b[d + 4] === 0) teile.push(b.subarray(m - 1, ende));
      } else if (typ === 0xe2) {
        // Das Farbprofil (ICC_PROFILE) bleibt: es beschreibt die Farben, nicht Ort, Zeit oder Aufnahme, und der Browser schreibt es beim Neuzeichnen selbst.
        if (ende - d >= 12 && String.fromCharCode(...b.subarray(d, d + 12)) === "ICC_PROFILE\0") teile.push(b.subarray(m - 1, ende));
      } else if (typ === 0xee || !((typ >= 0xe3 && typ <= 0xef) || typ === 0xfe)) teile.push(b.subarray(m - 1, ende));
      i = ende;
    }
    return null;
  }
  const PNG_KOPF = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  const PNG_RAUS = ["eXIf", "tEXt", "zTXt", "iTXt", "tIME"];
  function pngOhneAngaben(b) {
    if (b.length < 8 || PNG_KOPF.some((x, k) => b[k] !== x)) return null;
    const teile = [b.subarray(0, 8)];
    let i = 8;
    while (i + 12 <= b.length) {
      const lang = be32(b, i, false), ende = i + 12 + lang;
      if (ende > b.length) return null;
      const name = String.fromCharCode(b[i + 4], b[i + 5], b[i + 6], b[i + 7]);
      if (!PNG_RAUS.includes(name)) teile.push(b.subarray(i, ende));
      if (name === "IEND") return teileVerbinden(teile);
      i = ende;
    }
    return null;
  }
  function webpOhneAngaben(b) {
    const vier = (i) => String.fromCharCode(b[i], b[i + 1], b[i + 2], b[i + 3]);
    if (b.length < 12 || vier(0) !== "RIFF" || vier(8) !== "WEBP") return null;
    const kopf = b.slice(0, 12), teile = [kopf];
    let i = 12, n = 12;
    while (i + 8 <= b.length) {
      const name = vier(i), lang = be32(b, i + 4, true), voll = i + 8 + lang;
      if (voll > b.length) return null;
      const ende = Math.min(voll + (lang % 2), b.length);
      if (name !== "EXIF" && name !== "XMP ") {
        const stueck = b.slice(i, ende);
        if (name === "VP8X" && lang >= 1) stueck[8] &= ~0x0c;
        teile.push(stueck); n += stueck.length;
      }
      i = ende;
    }
    if (i !== b.length) return null;
    const g = n - 8;
    kopf[4] = g & 255; kopf[5] = (g >> 8) & 255; kopf[6] = (g >> 16) & 255; kopf[7] = (g >>> 24) & 255;
    return teileVerbinden(teile);
  }
  function fotoOhneMetadaten(d) {
    if (!d) return null;
    const bytes = d.typ === "image/jpeg" ? jpegOhneAngaben(d.bytes) : d.typ === "image/png" ? pngOhneAngaben(d.bytes) : d.typ === "image/webp" ? webpOhneAngaben(d.bytes) : null;
    return bytes ? { bytes, typ: d.typ } : null;
  }
  // Ein Fingerabdruck des Inhalts für den Namen eines Fotos (16 Zeichen, zweimal FNV-1a). Kein Schutz: den gibt der Stand der Datei
  // in der Datenbank (schema-019). Er sorgt nur dafür, dass ein unverändertes Foto denselben und ein neues einen neuen Namen trägt.
  function fingerabdruck(bytes) {
    let a = 0x811c9dc5, b = 0x01000193 ^ bytes.length;
    for (let i = 0; i < bytes.length; i++) { a = Math.imul(a ^ bytes[i], 0x01000193) >>> 0; b = Math.imul(b ^ bytes[bytes.length - 1 - i], 0x01000193) >>> 0; }
    return a.toString(16).padStart(8, "0") + b.toString(16).padStart(8, "0");
  }
  function dataUrlAusBytes(bytes, typ) {
    let s = "";
    for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
    return `data:${typ};base64,${btoa(s)}`;
  }

  function erzeuge(opt) {
    const o = opt || {};
    if (!urlErlaubt(o.url)) throw new BackendFehler("nicht_konfiguriert", "Die Adresse des Servers fehlt oder ist nicht https.");
    if (!schluesselErlaubt(o.anonKey)) throw new BackendFehler("nicht_konfiguriert", "Der Schlüssel ist kein öffentlicher Schlüssel.");
    const url = new URL(o.url).origin;
    const anonKey = o.anonKey;
    // Prüfzugang für Apple (Weg A, backend/REVIEW-ZUGANG-1.1.md): genau eine Adresse darf sich mit Passwort anmelden. Sie steht
    // öffentlich in der Konfiguration; das Passwort setzt Felix in Supabase und steht nie im Repo und nie im Bundle.
    const pruefAdresse = typeof o.pruefAdresse === "string" && /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/.test(o.pruefAdresse.trim().toLowerCase())
      ? o.pruefAdresse.trim().toLowerCase() : null;
    const holen = o.fetch || (typeof fetch === "function" ? fetch.bind(wurzel) : null);
    const WS = o.WebSocket || (typeof WebSocket === "function" ? WebSocket : null);
    const speicher = o.speicher || (typeof localStorage !== "undefined" ? localStorage : null);
    const jetzt = o.jetzt || (() => Date.now());
    const zeit = o.zeit || { setTimeout: (f, t) => setTimeout(f, t), clearTimeout: (x) => clearTimeout(x), setInterval: (f, t) => setInterval(f, t), clearInterval: (x) => clearInterval(x) };
    // Die Frist läuft auf der echten Uhr der Seite, nicht auf `zeit` (das Prüfungen für die Echtzeit anhalten). Prüfungen dürfen sie
    // über o.fristen verkürzen, nie abschalten: ein Wert, der keine positive Zahl ist, heißt die feste Frist.
    const fristMs = (w, fest) => (Number.isFinite(Number(w)) && Number(w) > 0 ? Number(w) : fest);
    const fristen = { netz: fristMs(o.fristen && o.fristen.netz, NETZ_FRIST_MS), foto: fristMs(o.fristen && o.fristen.foto, FOTO_FRIST_MS),
      herz: fristMs(o.fristen && o.fristen.herz, ECHTZEIT_HERZ_MS), anlauf: fristMs(o.fristen && o.fristen.anlauf, ECHTZEIT_ANLAUF_MS) };

    // ---------- Status ----------
    let verbindung = "ungeprueft";
    const hoerer = new Set();
    function statusSetzen(neu) {
      if (neu === verbindung) return;
      verbindung = neu;
      hoerer.forEach((f) => { try { f(neu); } catch { /* ein Zuhörer darf den Rest nicht stoppen */ } });
    }

    // ---------- Sitzung ----------
    let sitzung = null;
    function sitzungLesen() {
      try {
        const s = JSON.parse(speicher ? speicher.getItem(SITZUNG_KEY) : null);
        if (s && typeof s.access === "string" && typeof s.refresh === "string" && Number.isFinite(s.ablauf)
          && s.nutzer && UUID.test(s.nutzer.id)) return { access: s.access, refresh: s.refresh, ablauf: s.ablauf, nutzer: { id: s.nutzer.id, email: String(s.nutzer.email || "") }, art: s.art === "passwort" ? "passwort" : "code" };
      } catch { /* kaputter Eintrag zählt als keine Sitzung */ }
      return null;
    }
    function sitzungSetzen(s) {
      sitzung = s;
      if (speicher) { if (s) speicher.setItem(SITZUNG_KEY, JSON.stringify(s)); else speicher.removeItem(SITZUNG_KEY); }
      abgelaufen = null; gesperrt = false;
      if (speicher) speicher.removeItem(ABLAUF_KEY);
    }
    // Gesperrt heißt: Supabase lehnt die Anmeldung oder ihr Erneuern ab, weil das Konto nach einer Meldung gesperrt ist (schema-021,
    // moderation_sperren setzt auth.users.banned_until; Supabase antwortet dann mit dem Fehlercode user_banned). Das ist kein Ablauf:
    // Neu anmelden hilft nicht. Die Anmeldung (Token) und der Zwischenstand gehen weg, sonst nichts; was die App auf dem Gerät hat
    // (roodle-app mit Profil, Hund und Runden), fasst diese Datei nie an. Gemerkt wird die Sperre nur bis zum Neuladen, in keinem
    // Speicher (kein neuer Eintrag auf dem Gerät); der nächste Versuch sagt es wieder.
    let gesperrt = false;
    const SPERR_TEXT = "Dein Konto ist nach einer Meldung gesperrt.";
    function sperreErkannt(r) {
      if (!r || r.ok || r.status < 400 || r.status >= 500) return false;
      const d = r.daten || {};
      if (d.error_code === "user_banned" || d.code === "user_banned" || d.error === "user_banned") return true;
      return /\buser is banned\b/i.test(String(d.msg || d.message || d.error_description || ""));
    }
    function sperren(status) {
      sitzungSetzen(null); zwischenLeeren();
      gesperrt = true;
      ablaufHoerer.forEach((f) => { try { f(); } catch { /* ein Zuhörer darf den Rest nicht stoppen */ } });
      return new BackendFehler("gesperrt", SPERR_TEXT, status || 400);
    }
    // Abgelaufen heißt: der Server hat das Erneuern der Anmeldung abgelehnt (400 oder 401 auf das Refresh-Token). Kein Netz und
    // ein Serverfehler (5xx) zählen nie dazu, dann bleibt die Sitzung, wie sie ist. Die Oberfläche zeigt dann „Neu anmelden“
    // statt leerer Reiter; gemerkt wird nur die Kennung des Kontos, damit ein angefangener Entwurf nur zu ihm zurückkehrt.
    let abgelaufen = null;
    const ablaufHoerer = new Set();
    function ablaufLesen() {
      try { const x = JSON.parse(speicher ? speicher.getItem(ABLAUF_KEY) : null); if (x && UUID.test(x.nutzer)) return { nutzer: x.nutzer }; } catch { /* kaputt zählt als nicht abgelaufen */ }
      return null;
    }
    function ablaufen() {
      const wer = sitzung ? sitzung.nutzer.id : abgelaufen && abgelaufen.nutzer;
      sitzungSetzen(null); zwischenLeeren();
      if (!wer) return;
      abgelaufen = { nutzer: wer };
      if (speicher) { try { speicher.setItem(ABLAUF_KEY, JSON.stringify(abgelaufen)); } catch { /* ohne Speicher gilt es bis zum Neuladen */ } }
      ablaufHoerer.forEach((f) => { try { f(); } catch { /* ein Zuhörer darf den Rest nicht stoppen */ } });
    }
    sitzung = sitzungLesen();
    abgelaufen = sitzung ? null : ablaufLesen();

    // ---------- Zwischenspeicher (nur für den Offline-Fall, nur drei Arten von Daten) ----------
    function zwischenLesen() {
      try {
        const z = JSON.parse(speicher ? speicher.getItem(ZWISCHEN_KEY) : null);
        if (z && sitzung && z.nutzer === sitzung.nutzer.id && z.eintraege && typeof z.eintraege === "object") return z;
      } catch { /* leer */ }
      return { nutzer: sitzung ? sitzung.nutzer.id : null, eintraege: {} };
    }
    function zwischenSchreiben(schluessel, daten) {
      if (!speicher || !sitzung) return;
      const z = zwischenLesen();
      z.eintraege[schluessel] = { zeit: new Date(jetzt()).toISOString(), daten };
      try { speicher.setItem(ZWISCHEN_KEY, JSON.stringify(z)); } catch { /* Speicher voll: dann eben ohne Zwischenstand */ }
    }
    function zwischenLeeren(schluessel) {
      if (!speicher) return;
      if (!schluessel) return speicher.removeItem(ZWISCHEN_KEY);
      const z = zwischenLesen(); delete z.eintraege[schluessel];
      speicher.setItem(ZWISCHEN_KEY, JSON.stringify(z));
    }
    // Was nur die Oberfläche dieses Geräts braucht, im selben Zwischenspeicher (gehört genau einem Menschen, weg beim
    // Abmelden): wen man in Entdecken übersprungen hat und bis wann ein Chat gelesen ist. Beides verlässt das Gerät nie;
    // der Server erfährt weder ein „Nö“ noch, ob eine Nachricht gelesen wurde (keine Lesebestätigung).
    const MAX_UEBERSPRUNGEN = 150;   // so viele Kennungen passen sicher in die Adresse der Anfrage; ältere kommen wieder
    const merkLesen = (k, leer) => { const e = zwischenLesen().eintraege[k]; return (e && e.daten) || leer; };
    async function mitStand(schluessel, hole) {
      try {
        const daten = await hole();
        zwischenSchreiben(schluessel, daten);
        return { daten, offline: false, stand: null };
      } catch (e) {
        if (e instanceof BackendFehler && e.art === "offline") {
          const c = zwischenLesen().eintraege[schluessel];
          if (c) return { daten: c.daten, offline: true, stand: c.zeit };
        }
        throw e;
      }
    }

    // ---------- Anfragen ----------
    async function jsonSicher(r) {
      const t = await r.text();
      if (!t) return null;
      try { return JSON.parse(t); } catch { return null; }
    }
    async function roh(methode, pfad, a) {
      if (!holen) throw new BackendFehler("nicht_konfiguriert", "Kein Netzzugang in dieser Umgebung.");
      const k = { apikey: anonKey, Authorization: "Bearer " + (a.token || (sitzung && sitzung.access) || anonKey) };
      let body;
      if (a.bytes) { body = a.bytes; k["Content-Type"] = a.typ || "application/octet-stream"; }
      else if (a.body !== undefined) { body = JSON.stringify(a.body); k["Content-Type"] = "application/json"; }
      Object.assign(k, a.kopf || {});
      const q = a.query ? "?" + new URLSearchParams(a.query).toString() : "";
      const abbruch = typeof AbortController === "function" ? new AbortController() : null;
      const lauf = (async () => {
        let r;
        try { r = await holen(url + pfad + q, { method: methode, headers: k, body, signal: abbruch ? abbruch.signal : undefined }); }
        catch { statusSetzen("offline"); throw new BackendFehler("offline", "Keine Verbindung."); }
        statusSetzen("online");
        if (a.antwort === "bytes" && r.ok) return { status: r.status, ok: true, daten: new Uint8Array(await r.arrayBuffer()) };
        return { status: r.status, ok: r.ok, daten: await jsonSicher(r) };
      })();
      return mitFrist(lauf, a.bytes || a.antwort === "bytes" ? fristen.foto : fristen.netz, abbruch);
    }
    // Die Frist umfasst die ganze Anfrage samt Lesen der Antwort. Läuft sie ab, wird die Anfrage abgebrochen (signal) und dieselbe Art
    // „offline“ geworfen wie ohne Verbindung: die Oberfläche zeigt dann den letzten Stand, „nicht gesendet“ oder lässt den Text stehen.
    function mitFrist(lauf, ms, abbruch) {
      if (typeof setTimeout !== "function") return lauf;   // nur in Prüfkästen ohne Uhr; Browser und iPhone haben immer eine
      let uhr = null;
      const frist = new Promise((_, nein) => {
        uhr = setTimeout(() => {
          try { if (abbruch) abbruch.abort(); } catch { /* egal */ }
          statusSetzen("offline");
          nein(new BackendFehler("offline", NETZ_FRIST_SATZ));
        }, ms);
      });
      lauf.catch(() => { /* ein Fehler nach Ablauf der Frist bleibt still */ });
      return Promise.race([lauf, frist]).finally(() => clearTimeout(uhr));
    }
    // Aus einer Ablehnung wird ein eigener Satz (FEHLER_SAETZE), nie der Wortlaut des Servers. Eine leere oder unlesbare Antwort zählt nach Status.
    function fehlerAus(r) {
      const d = r.daten && typeof r.daten === "object" ? r.daten : {};
      const wortlaut = String(d.message || d.msg || d.error_description || d.error || "").slice(0, 200);
      const roher = String(d.error_code || (typeof d.code === "string" ? d.code : ""));
      const code = /^[A-Za-z0-9_]{1,40}$/.test(roher) ? roher : "";
      const merkmale = FEHLER_MERKMALE.filter(([, muster]) => muster.test(wortlaut)).map(([name]) => name);
      const mache = (art, name) => Object.assign(new BackendFehler(art, FEHLER_SAETZE[name], r.status), { code, merkmale });
      const grund = FEHLER_GRUENDE.get(wortlaut);
      if (r.status === 401) return mache("abgemeldet", "neu_anmelden");
      if (r.status === 403) return mache("abgelehnt", grund || "verboten");
      if (r.status === 429) return mache("zu_oft", "zu_oft");
      // Der Wortfilter der Datenbank (schema-033): derselbe ruhige Satz wie vor dem Senden.
      if (wortlaut === WORTFILTER_MELDUNG) return new BackendFehler("wortfilter", WORTFILTER_SATZ, r.status);
      if (r.status >= 500) return mache("server", "server");
      const art = r.status === 400 || r.status === 404 || r.status === 409 || r.status === 422 ? "ungueltig" : "server";
      return mache(art, grund || FEHLER_CODES.get(code) || (r.status === 404 ? "weg" : r.status === 409 ? "schon" : "unbekannt"));
    }
    let erneuernLaeuft = null;
    function erneuern() {
      if (!sitzung) return Promise.reject(new BackendFehler("abgemeldet", "Bitte melde dich an.", 401));
      if (erneuernLaeuft) return erneuernLaeuft;
      erneuernLaeuft = (async () => {
        try {
          const r = await roh("POST", "/auth/v1/token", { query: { grant_type: "refresh_token" }, body: { refresh_token: sitzung.refresh }, token: anonKey });
          if (!r.ok) {
            if (sperreErkannt(r)) throw sperren(r.status);
            if (r.status === 400 || r.status === 401) { ablaufen(); throw new BackendFehler("abgemeldet", "Bitte melde dich neu an.", 401); }
            throw fehlerAus(r);
          }
          sitzungSetzen(sitzungAus(r.daten, sitzung.art));
          tokenHoerer.forEach((f) => { try { f(sitzung.access); } catch { /* egal */ } });
        } finally { erneuernLaeuft = null; }
      })();
      return erneuernLaeuft;
    }
    const tokenHoerer = new Set();
    // art sagt, wie sich die Sitzung angemeldet hat: "passwort" (heute nur das Prüfkonto) oder "code" (Code oder Link aus der Mail).
    // Sie bleibt beim Erneuern und beim Neuladen erhalten. Nur mit "passwort" zeigt die Oberfläche „Passwort vergessen“ und „Zugang“.
    function sitzungAus(d, art) {
      const nutzer = d && d.user;
      if (!d || typeof d.access_token !== "string" || typeof d.refresh_token !== "string" || !nutzer || !UUID.test(nutzer.id))
        throw new BackendFehler("server", "Die Antwort des Servers war unvollständig.");
      return { access: d.access_token, refresh: d.refresh_token, ablauf: jetzt() + (Number(d.expires_in) || 3600) * 1000, nutzer: { id: nutzer.id, email: String(nutzer.email || "") },
        art: art === "passwort" ? "passwort" : "code" };
    }
    const mitPasswort = () => !!sitzung && sitzung.art === "passwort";
    async function anfrage(methode, pfad, a) {
      const opt = a || {};
      if (sitzung && sitzung.ablauf - jetzt() < 60000) await erneuern();
      let r = await roh(methode, pfad, opt);
      if (r.status === 401 && sitzung) { await erneuern(); r = await roh(methode, pfad, opt); }
      if (r.ok) return r.daten;
      throw fehlerAus(r);
    }
    const ich = () => {
      if (!sitzung) throw new BackendFehler("abgemeldet", "Bitte melde dich an.", 401);
      return sitzung.nutzer.id;
    };
    const rest = (methode, tabelle, a) => anfrage(methode, "/rest/v1/" + tabelle, a);
    const rpc = (name, body) => anfrage("POST", "/rest/v1/rpc/" + name, { body: body || {} });
    const uuidOk = (id) => { if (!UUID.test(String(id))) throw new BackendFehler("ungueltig", "Diese Angabe ist keine gültige Kennung."); return String(id); };

    // schema-032 („Alter nicht zeigen“ auch in der Datenbank). Zuerst fragt die App wie bisher mit alter_jahre. Verweigert die Datenbank das
    // Lesen (403 mit „permission denied“), ist die Datei eingespielt, und dieselbe Anfrage geht über alter_oeffentlich noch einmal hinaus. Kennt
    // die Datenbank alter_oeffentlich nicht (400), gilt sie wieder als nicht eingespielt. Scheitert auch der zweite Versuch an derselben Frage,
    // bleibt alles beim alten Stand und der erste Fehler gilt. Gemerkt nur im Speicher dieser Seite, nie auf dem Gerät.
    let alterGeschuetzt = false;
    const alterVerweigert = (e) => e instanceof BackendFehler && e.status === 403 && hatMerkmal(e, "verweigert");
    const alterSpalteFehlt = (e) => e instanceof BackendFehler && e.status === 400 && hatMerkmal(e, "alter-spalte");
    const alterWechsel = (geschuetzt, e) => (geschuetzt ? alterSpalteFehlt(e) : alterVerweigert(e));
    async function mitAlter(los) {
      const vorher = alterGeschuetzt;
      try { return await los(vorher); }
      catch (e) {
        if (!alterWechsel(vorher, e)) throw e;
        alterGeschuetzt = !vorher;
        try { return await los(alterGeschuetzt); }
        catch (e2) { if (alterWechsel(alterGeschuetzt, e2)) { alterGeschuetzt = vorher; throw e; } throw e2; }
      }
    }
    const profilSpalten = (geschuetzt) => (geschuetzt ? PROFIL_SPALTEN_OEFFENTLICH : PROFIL_SPALTEN).join(",");

    // ---------- Anmeldung ----------
    const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;
    async function linkAnfordern(email, rueckkehr) {
      const adresse = text(email, 254).toLowerCase();
      if (!EMAIL.test(adresse)) throw new BackendFehler("ungueltig", "Das sieht nicht nach einer E-Mail-Adresse aus.");
      const r = await roh("POST", "/auth/v1/otp", { query: rueckkehr ? { redirect_to: rueckkehr } : undefined, body: { email: adresse, create_user: true }, token: anonKey });
      if (sperreErkannt(r)) throw sperren(r.status);
      if (!r.ok) throw fehlerAus(r);
      return true;
    }
    // Der Code aus derselben Mail (sechs Ziffern): der Weg für die iPhone-App, die keinen Link der Webseite öffnen kann.
    async function codePruefen(email, code) {
      const adresse = text(email, 254).toLowerCase();
      const ziffern = String(code || "").replace(/\s/g, "");
      if (!EMAIL.test(adresse) || !/^\d{6,8}$/.test(ziffern)) throw new BackendFehler("ungueltig", "Der Code besteht aus den Ziffern aus der Mail.");
      const r = await roh("POST", "/auth/v1/verify", { body: { type: "email", email: adresse, token: ziffern }, token: anonKey });
      if (sperreErkannt(r)) throw sperren(r.status);
      if (!r.ok) throw r.status === 429 ? fehlerAus(r) : new BackendFehler("ungueltig", "Der Code stimmt nicht oder ist abgelaufen. Fordere einen neuen an.", r.status);
      sitzungSetzen(sitzungAus(r.daten, "code"));
      return sitzung.nutzer;
    }
    // Passwort vergessen: löst bei Supabase die Rücksetz-Mail aus. Die Antwort hängt nie davon ab, ob die Adresse ein Konto hat
    // (Supabase antwortet auch für unbekannte Adressen gleich; jede andere Antwort außer „zu oft“ zählt hier als gesendet).
    // Nur ohne Verbindung und bei „zu oft“ gibt es eine eigene Meldung, beide hängen nicht an der Adresse.
    async function passwortVergessen(email, rueckkehr) {
      const adresse = text(email, 254).toLowerCase();
      if (!EMAIL.test(adresse)) throw new BackendFehler("ungueltig", "Trag oben deine E-Mail-Adresse ein.");
      const r = await roh("POST", "/auth/v1/recover", { query: rueckkehr ? { redirect_to: rueckkehr } : undefined, body: { email: adresse }, token: anonKey });
      if (r.status === 429) throw fehlerAus(r);
      return true;
    }
    const istPruefAdresse = (email) => !!pruefAdresse && text(email, 254).toLowerCase() === pruefAdresse;
    async function passwortAnmelden(email, passwort) {
      if (!istPruefAdresse(email)) throw new BackendFehler("ungueltig", "Mit Passwort meldet sich nur das Prüfkonto an. Alle anderen bekommen einen Code per Mail.");
      const pw = String(passwort || "");
      if (pw.length < 8 || pw.length > 200) throw new BackendFehler("ungueltig", "Das Passwort stimmt nicht.");
      const r = await roh("POST", "/auth/v1/token", { query: { grant_type: "password" }, body: { email: pruefAdresse, password: pw }, token: anonKey });
      if (sperreErkannt(r)) throw sperren(r.status);
      if (!r.ok) throw r.status === 429 ? fehlerAus(r) : new BackendFehler("ungueltig", "Das Passwort stimmt nicht.", r.status);
      sitzungSetzen(sitzungAus(r.daten, "passwort"));
      return sitzung.nutzer;
    }
    // ---------- Zugang pflegen: Passwort und E-Mail ändern (Konto pflegen) ----------
    // Beides verlangt das aktuelle Passwort: Die App meldet sich damit noch einmal mit der bekannten Adresse an (Supabase prüft es),
    // und nur wenn das klappt, geht die Änderung hinaus (PUT /auth/v1/user). Die zweite Sitzung aus der Prüfung wird verworfen,
    // die laufende bleibt. Kein Passwort steht in einer Meldung, im Speicher oder im Zwischenstand. Wer sich per Code anmeldet,
    // hat kein Passwort und kommt hier nicht weiter (ehrlich: die Prüfung sagt dann, dass das Passwort nicht stimmt).
    // Das Prüfkonto für Apple lässt sich hier nicht ändern, sonst käme die Prüferin nicht mehr hinein.
    async function aktuellesPasswortPruefen(aktuell) {
      const id = ich();
      const mail = sitzung.nutzer.email;
      if (istPruefAdresse(mail)) throw new BackendFehler("ungueltig", "Das Prüfkonto lässt sich hier nicht ändern.");
      const pw = String(aktuell || "");
      if (!pw) throw new BackendFehler("ungueltig", "Trag dein aktuelles Passwort ein.");
      if (pw.length > 200) throw new BackendFehler("ungueltig", "Das aktuelle Passwort stimmt nicht.");
      const r = await roh("POST", "/auth/v1/token", { query: { grant_type: "password" }, body: { email: mail, password: pw }, token: anonKey });
      if (!r.ok) throw r.status === 429 ? fehlerAus(r) : r.status >= 500 ? new BackendFehler("server", "Der Server hat gerade ein Problem.", r.status)
        : new BackendFehler("ungueltig", "Das aktuelle Passwort stimmt nicht.", r.status);
      if (!r.daten || !r.daten.user || r.daten.user.id !== id) throw new BackendFehler("server", "Die Antwort des Servers war unvollständig.");
      return pw;
    }
    async function zugangSenden(body, query) {
      try { return await anfrage("PUT", "/auth/v1/user", { body, query }); }
      catch (e) {
        if (e instanceof BackendFehler && e.status === 422) throw new BackendFehler("ungueltig", body.password !== undefined
          ? "Dieses Passwort nimmt der Server nicht an. Nimm ein längeres, das du sonst nicht benutzt." : "Diese Adresse nimmt der Server nicht an.", 422);
        throw e;
      }
    }
    async function passwortAendern(aktuell, neu, neuNochmal) {
      ich();
      const n = String(neu || "");
      if (n.length < 8) throw new BackendFehler("ungueltig", "Das neue Passwort braucht mindestens 8 Zeichen.");
      if (n.length > 200) throw new BackendFehler("ungueltig", "Das neue Passwort darf höchstens 200 Zeichen haben.");
      if (n !== String(neuNochmal || "")) throw new BackendFehler("ungueltig", "Die beiden neuen Passwörter sind nicht gleich.");
      if (n === String(aktuell || "")) throw new BackendFehler("ungueltig", "Das neue Passwort muss sich vom aktuellen unterscheiden.");
      await aktuellesPasswortPruefen(aktuell);
      await zugangSenden({ password: n });
      return true;
    }
    // Antwort: { ausstehend: true, adresse } solange die neue Adresse nicht bestätigt ist. Die angezeigte Adresse (sitzung.nutzer)
    // bleibt die alte, bis der Server die neue als gültig meldet; sie wechselt beim nächsten Erneuern der Sitzung von selbst.
    async function emailAendern(aktuell, neueMail, rueckkehr) {
      ich();
      const adresse = text(neueMail, 254).toLowerCase();
      if (!EMAIL.test(adresse)) throw new BackendFehler("ungueltig", "Das sieht nicht nach einer E-Mail-Adresse aus.");
      if (adresse === sitzung.nutzer.email.toLowerCase()) throw new BackendFehler("ungueltig", "Das ist schon deine Adresse.");
      await aktuellesPasswortPruefen(aktuell);
      const d = await zugangSenden({ email: adresse }, rueckkehr ? { redirect_to: rueckkehr } : undefined);
      if (d && typeof d.email === "string" && d.email.toLowerCase() === adresse && !d.new_email) {
        sitzungSetzen({ ...sitzung, nutzer: { ...sitzung.nutzer, email: adresse } });
        return { ausstehend: false, adresse };
      }
      return { ausstehend: true, adresse };
    }
    // Rückkehr aus dem Link: die Adresse trägt hinter # die Sitzung. Sie wird nicht geglaubt, sondern beim Server geprüft.
    async function sitzungAusAdresse(adresse) {
      const s = String(adresse || "");
      const i = s.indexOf("#");
      if (i < 0) return false;
      const p = new URLSearchParams(s.slice(i + 1));
      if (p.get("error_code") === "user_banned") throw sperren(403);
      if (p.get("error") || p.get("error_code")) throw new BackendFehler("ungueltig", `Der Link ist abgelaufen oder schon benutzt. Er gilt ${ANMELDE_GUELTIG} und nur einmal. Fordere einen neuen an.`);
      const access = p.get("access_token"), refresh = p.get("refresh_token");
      if (!access || !refresh) return false;
      const r = await roh("GET", "/auth/v1/user", { token: access });
      if (!r.ok) throw new BackendFehler("ungueltig", `Der Link ist abgelaufen oder schon benutzt. Er gilt ${ANMELDE_GUELTIG} und nur einmal. Fordere einen neuen an.`, r.status);
      sitzungSetzen(sitzungAus({ access_token: access, refresh_token: refresh, expires_in: p.get("expires_in"), user: r.daten }, "code"));
      return true;
    }
    // Abmelden wirkt sofort auf dem Gerät (Vorgang 2026-12-20-1951): erst Anmeldung, Zwischenstand und gemerkte Fotos weg, dann geht die
    // Abmeldung mit dem alten Token still an den Server, ohne dass jemand darauf wartet. Ein hängendes Netz hält das Abmelden nie auf.
    async function abmelden() {
      livesSchliessen();
      const altesToken = sitzung ? sitzung.access : null;
      zwischenLeeren(); fotoMerker.clear();
      sitzungSetzen(null);
      if (altesToken) roh("POST", "/auth/v1/logout", { token: altesToken }).catch(() => { /* still: auf dem Gerät ist es schon getan */ });
    }

    // ---------- Fotos ----------
    const fotoMerker = new Map();
    // Fotoprüfung (schema-019, hinter FOTO_PRUEFUNG in app.js). Aus: wie bisher ein fester Name, überschrieben. An: der Name trägt einen
    // Fingerabdruck des Inhalts (hund-<16 Zeichen>.jpg) und wird nie überschrieben. Ein unverändertes Foto liegt schon unter seinem Namen;
    // der Server antwortet dann „gibt es schon“, und es wartet nicht von Neuem. Ein neues Foto wartet, bis es freigegeben ist.
    const fotoPruefungAn = () => (typeof o.fotoPruefung === "function" ? o.fotoPruefung() === true : o.fotoPruefung === true);
    // Ohne Fotoprüfung überschreibt das Hochladen einen festen Namen. Scheitert danach ein Schritt (das zweite Foto, die Profilzeile), läge im
    // Konto schon das neue Foto neben dem alten Stand. Deshalb merkt sich `zurueck` vor dem Überschreiben den alten Inhalt, und profilSpeichern
    // legt ihn bei einem Fehler wieder hin (Vorgang „Foto-Upload mit ruhiger Rückmeldung“, 14.11.2026). Gab es keine alte Datei, zeigt keine
    // Profilzeile auf den Namen, und es bleibt nichts zu tun. Mit Fotoprüfung wird nie überschrieben, dort bleibt alles, wie es war.
    async function altesFoto(pfad) {
      if (sitzung && sitzung.ablauf - jetzt() < 60000) await erneuern();
      const r = await roh("GET", "/storage/v1/object/authenticated/fotos/" + pfad, { antwort: "bytes" });
      if (r.ok) return r.daten;
      if (r.status === 400 || r.status === 404) return null;
      throw fehlerAus(r);
    }
    async function fotosZuruecklegen(zurueck) {
      let alles = true;
      for (const { pfad, alt } of zurueck.slice().reverse()) {
        if (!alt) continue;
        const typ = alt[0] === 0x89 ? "image/png" : alt[0] === 0x52 ? "image/webp" : "image/jpeg";
        try { await anfrage("POST", "/storage/v1/object/fotos/" + pfad, { bytes: alt, typ, kopf: { "x-upsert": "true" } }); fotoMerker.delete(pfad); }
        catch { alles = false; }
      }
      return alles;
    }
    async function fotoHochladen(dataUrl, name, zurueck) {
      const id = ich();
      const d = fotoOhneMetadaten(bytesAusDataUrl(dataUrl));
      if (!d) throw new BackendFehler("ungueltig", "Das Foto ist kein Bild in einer erlaubten Größe.");
      if (fotoPruefungAn()) {
        const pfad = `${id}/${name.replace(/\.jpg$/, "")}-${fingerabdruck(d.bytes)}.jpg`;
        if (!FOTO_PFAD.test(pfad)) throw new BackendFehler("ungueltig", "Der Name des Fotos ist nicht erlaubt.");
        try { await anfrage("POST", "/storage/v1/object/fotos/" + pfad, { bytes: d.bytes, typ: d.typ }); }
        catch (e) { if (!(e instanceof BackendFehler && (e.status === 409 || (e.status === 400 && hatMerkmal(e, "schon-da"))))) throw e; }
        return pfad;
      }
      const pfad = `${id}/${name}`;
      if (!FOTO_PFAD.test(pfad)) throw new BackendFehler("ungueltig", "Der Name des Fotos ist nicht erlaubt.");
      const alt = zurueck ? await altesFoto(pfad) : null;
      await anfrage("POST", "/storage/v1/object/fotos/" + pfad, { bytes: d.bytes, typ: d.typ, kopf: { "x-upsert": "true" } });
      fotoMerker.delete(pfad);
      if (zurueck) zurueck.push({ pfad, alt });
      return pfad;
    }
    // Welche dieser eigenen Fotopfade warten noch auf die Freigabe? Ohne Schalter fragt die App nicht. Fehlt schema-019 (404), wartet nichts.
    async function fotoWartet(pfade) {
      const id = ich();
      const eigene = (Array.isArray(pfade) ? pfade : []).filter((p) => FOTO_PFAD.test(String(p || "")) && String(p).split("/")[0] === id);
      if (!fotoPruefungAn() || !eigene.length) return [];
      let rows;
      try { rows = await rpc("foto_wartend"); }
      catch (e) { if (e instanceof BackendFehler && e.status === 404) return []; throw e; }
      const wartend = new Set((Array.isArray(rows) ? rows : []).map((z) => (z && typeof z === "object" ? z.foto_wartend : z)));
      return eigene.filter((p) => wartend.has(p));
    }
    // Gemeldete Fotos (schema-036): welche eigenen Fotos sind nach einer Meldung für andere ausgeblendet? Nur der Server weiß es; fehlt die
    // Datei (404), ist nichts ausgeblendet. Andere bekommen ein ausgeblendetes Foto vom Speicher nicht und sehen den Platzhalter.
    async function fotoAusgeblendet() {
      const id = ich();
      let rows;
      try { rows = await rpc("meine_fotos_ausgeblendet"); }
      catch (e) { if (e instanceof BackendFehler && e.status === 404) return []; throw e; }
      return (Array.isArray(rows) ? rows : []).map((z) => (z && typeof z === "object" ? z.meine_fotos_ausgeblendet : z))
        .filter((p) => FOTO_PFAD.test(String(p || "")) && String(p).split("/")[0] === id);
    }
    async function fotoLaden(pfad) {
      if (!FOTO_PFAD.test(String(pfad || ""))) throw new BackendFehler("ungueltig", "Das ist kein Fotopfad.");
      if (fotoMerker.has(pfad)) return fotoMerker.get(pfad);
      if (sitzung && sitzung.ablauf - jetzt() < 60000) await erneuern();
      const r = await roh("GET", "/storage/v1/object/authenticated/fotos/" + pfad, { antwort: "bytes" });
      if (!r.ok) throw fehlerAus(r);
      const bytes = r.daten;
      const typ = bytes[0] === 0x89 ? "image/png" : bytes[0] === 0x52 ? "image/webp" : "image/jpeg";
      const d = dataUrlAusBytes(bytes, typ);
      fotoMerker.set(pfad, d);
      return d;
    }

    // ---------- Profil ----------
    async function profilSpeichern(p, stadt) {
      const id = ich();
      const z = profilZuZeile(p, stadt, id, new Date(jetzt()).toISOString());
      const fehlt = profilProbleme(z);
      if (fehlt.length) throw new BackendFehler("ungueltig", "Es fehlt noch: " + fehlt.join(", ") + ".");
      textePruefen(PROFIL_TEXTE.map((s) => z[s]));   // Wortfilter: vor den Fotos, damit bei einem Treffer gar nichts hinausgeht
      // Erst beide Fotos, dann die Zeile: Die Zeile zeigt nie auf ein Foto, das nicht oben liegt. Scheitert ein Schritt, kommen überschriebene
      // Fotos zurück (ohne Fotoprüfung, siehe altesFoto). Gelingt das nicht (die Verbindung riss mittendrin), trägt der Fehler fotoSchonNeu.
      const zurueck = fotoPruefungAn() ? null : [];
      try {
        z.hund_foto = p.hundFoto ? await fotoHochladen(p.hundFoto, "hund.jpg", zurueck) : null;
        z.foto = p.foto ? await fotoHochladen(p.foto, "mensch.jpg", zurueck) : null;
        // Mit schema-032 kein Upsert: Postgres verlangt für „on conflict do update set alter_jahre = excluded.alter_jahre“ das Leserecht auf
        // alter_jahre. Darum erst ändern (Antwort nur mit id), und gibt es noch keine Zeile, anlegen; zurück kommt dann, was gesendet wurde.
        const rows = await mitAlter((g) => (g
          ? rest("PATCH", "profile", { query: { id: "eq." + id, select: "id" }, body: z, kopf: { Prefer: "return=representation" } })
            .then((da) => (Array.isArray(da) && da.length ? null : rest("POST", "profile", { body: z, kopf: { Prefer: "return=minimal" } })))
            .then(() => [{ ...z }])
          : rest("POST", "profile", { query: { on_conflict: "id" }, body: z, kopf: { Prefer: "resolution=merge-duplicates,return=representation" } })));
        zwischenLeeren("profil");
        return Array.isArray(rows) ? rows[0] : rows;
      } catch (e) {
        if (zurueck && zurueck.length && !(await fotosZuruecklegen(zurueck)) && e && typeof e === "object") e.fotoSchonNeu = true;
        throw e;
      }
    }
    function eigenesProfil() {
      const id = ich();
      return mitStand("profil", async () => {
        const { rows, g } = await mitAlter((g) => rest("GET", "profile", { query: { id: "eq." + id, select: profilSpalten(g) } }).then((rows) => ({ rows, g })));
        if (!Array.isArray(rows) || !rows[0]) return null;
        if (!g) return rows[0];
        // Das eigene Alter liest nur mein_alter() (schema-032); antwortet es nicht mit einer Zahl, bleibt das sichtbare Alter.
        const zeile = alterAusOeffentlich(rows[0]);
        const a = await rpc("mein_alter");
        return Number.isFinite(a) ? { ...zeile, alter_jahre: a } : zeile;
      });
    }
    // Profil pausieren („Für andere unsichtbar“, schema-009). Die Spalte pausiert gibt es erst, wenn Felix die Datei eingespielt hat;
    // bis dahin antwortet die Datenbank beim Lesen mit 400. Dann ist spalte false und die Oberfläche lässt den Schalter aus.
    // Absichtlich nicht in PROFIL_SPALTEN: Entdecken, Matches und Chats lesen die Spalte nie, und ohne sie darf nichts brechen.
    // Antwort: { spalte, profil, pausiert }; profil false heißt, im Konto liegt noch kein Profil.
    async function pauseLesen() {
      const id = ich();
      try {
        const rows = await rest("GET", "profile", { query: { id: "eq." + id, select: "pausiert" } });
        const z = Array.isArray(rows) ? rows[0] : null;
        return { spalte: true, profil: !!z, pausiert: !!z && z.pausiert === true };
      } catch (e) {
        if (e instanceof BackendFehler && e.art === "ungueltig" && e.status === 400) return { spalte: false, profil: false, pausiert: false };
        throw e;
      }
    }
    // Setzt die Pause am eigenen Profil und gibt zurück, was der Server bestätigt hat. Berührt Matches und Chats nicht.
    async function pauseSetzen(an) {
      const id = ich();
      if (typeof an !== "boolean") throw new BackendFehler("ungueltig", "Die Pause ist an oder aus.");
      const rows = await rest("PATCH", "profile", { query: { id: "eq." + id, select: "pausiert" }, body: { pausiert: an }, kopf: { Prefer: "return=representation" } });
      const z = Array.isArray(rows) ? rows[0] : null;
      if (!z) throw new BackendFehler("ungueltig", "Dein Profil liegt noch nicht im Konto.");
      return z.pausiert === true;
    }
    // Weitere Hunde (schema-011). Fehlt die Tabelle, antwortet die Datenbank beim Lesen mit 404 oder 400; dann ist tabelle false und
    // die App arbeitet still mit den Hunden vom Gerät weiter. Alles andere (offline, abgemeldet, Serverfehler) wird geworfen.
    async function hundeLesen() {
      const id = ich();
      try {
        const rows = await rest("GET", "weitere_hunde", { query: { konto_id: "eq." + id, select: HUND_SPALTEN.join(",") } });
        return { tabelle: true, zeilen: Array.isArray(rows) ? rows : [] };
      } catch (e) {
        if (e instanceof BackendFehler && e.art === "ungueltig" && (e.status === 400 || e.status === 404)) return { tabelle: false, zeilen: [] };
        throw e;
      }
    }
    async function hundSchreiben(h) {
      const id = ich();
      const z = hundZuZeile(h, id, false, new Date(jetzt()).toISOString());
      if (!UUID.test(String(z.id)) || hundProbleme(z).length) throw new BackendFehler("ungueltig", "Dieser Hund ist unvollständig.");
      delete z.aktiv;   // ein Upsert fasst den aktiven Hund nicht an; das tut nur hundAktivSetzen
      await rest("POST", "weitere_hunde", { query: { on_conflict: "id" }, body: z, kopf: { Prefer: "resolution=merge-duplicates,return=minimal" } });
    }
    // Der aktive Hund: erst bei allen aus, dann bei dem einen an (null heißt: der erste Hund aus profile). Höchstens einer je Konto.
    async function hundAktivSetzen(kennung) {
      const id = ich();
      await rest("PATCH", "weitere_hunde", { query: { konto_id: "eq." + id }, body: { aktiv: false }, kopf: { Prefer: "return=minimal" } });
      if (kennung) {
        if (!UUID.test(String(kennung))) throw new BackendFehler("ungueltig", "Das ist keine Hundekennung.");
        await rest("PATCH", "weitere_hunde", { query: { id: "eq." + kennung, konto_id: "eq." + id }, body: { aktiv: true }, kopf: { Prefer: "return=minimal" } });
      }
    }
    // Abgleich beim Anmelden: Konto lesen, mit dem Gerät abgleichen (Konto gewinnt, nichts wird gelöscht), Fehlendes hochladen.
    // Antwort: { tabelle, liste, aktiv }; tabelle false heißt, es gab nichts zu tun und das Gerät bleibt, wie es ist.
    async function hundeAbgleichen(geraet, aktivGeraet) {
      const l = await hundeLesen();
      if (!l.tabelle) return { tabelle: false, liste: null, aktiv: null };
      const r = hundeAbgleich(geraet, aktivGeraet, l.zeilen);
      for (const h of r.hochladen) await hundSchreiben(h);
      if (r.aktivSchreiben) await hundAktivSetzen(r.aktiv);
      return { tabelle: true, liste: r.liste, aktiv: r.aktiv };
    }
    // Eine Änderung auf dem Gerät nach dem Abgleich: Hier gilt das Gerät, weil der Mensch es gerade so gewollt hat. Gelöscht wird
    // im Konto nichts. Ungültige Hunde und der Überschuss über HUNDE_MAX bleiben auf dem Gerät.
    async function hundeHochschreiben(geraet, aktivGeraet) {
      const l = await hundeLesen();
      if (!l.tabelle) return { tabelle: false };
      const imKonto = new Set(l.zeilen.map((z) => z.id));
      let frei = Math.max(0, HUNDE_MAX - imKonto.size);
      for (const h of Array.isArray(geraet) ? geraet : []) {
        if (!h || !UUID.test(String(h.id))) continue;
        if (!imKonto.has(h.id)) { if (!frei) continue; frei--; }
        if (hundProbleme(hundZuZeile(h, null, false, null)).length) continue;
        await hundSchreiben(h);
        imKonto.add(h.id);
      }
      const ziel = aktivGeraet && imKonto.has(aktivGeraet) ? aktivGeraet : null;
      const vorher = (l.zeilen.find((z) => z.aktiv === true) || {}).id || null;
      if (ziel !== vorher) await hundAktivSetzen(ziel);
      return { tabelle: true };
    }
    async function stadtOffen(stadt) {
      ich();
      return (await rpc("stadt_offen", { s: String(stadt) })) === true;
    }
    // Der Stand der eigenen Stadt unter der Schwelle (schema-023, nur hinter SCHWELLE_STAND in konto.js): wie viele Profile dort sind und ab
    // wie vielen sie öffnet, beides vom Server. Nur stimmige ganze Zahlen für genau diese Stadt und unter der Grenze, sonst null; dann zeigt
    // die App den Satz ohne Zahl. Die App zählt nie selbst und schätzt nie.
    async function stadtStand(stadt) {
      ich();
      const r = await rpc("stadt_stand", {});
      if (!r || typeof r !== "object" || r.stadt !== String(stadt)) return null;
      const n = r.profile, grenze = r.schwelle;
      if (!Number.isInteger(n) || !Number.isInteger(grenze) || grenze < 1 || n < 0 || n >= grenze) return null;
      return { profile: n, grenze };
    }

    // Alle Städte offen (schema-037, Schalter alle_staedte in der Datenbank)? Nur ja oder nein vom Server; fehlt die Funktion oder antwortet er
    // nicht, gilt nein, und Entdecken bleibt bei der eigenen Stadt. Gemerkt für nochSichtbar, das sonst die Stadt mitfiltert.
    let alleStaedte = false;
    async function alleStaedteOffen() {
      try { alleStaedte = (await rpc("alle_staedte_offen", {})) === true; } catch (e) { alleStaedte = false; }
      return alleStaedte;
    }

    // ---------- Entdecken und Wuff ----------
    // Der Stapel kommt aus entdecken_stapel() (schema-034): Wuffs, laufende Matches, das eigene Profil und die Stadt rechnet der Server,
    // die App schickt nur die Übersprungenen (sie liegen allein auf dem Gerät) im Rumpf mit, höchstens STAPEL_UEBERSPRUNGEN_MAX. So bleibt
    // die Anfrage kurz, gleich wie viele Wuffs ein Konto hat. Danach holt die App die höchstens 25 Profile über ihre Kennungen.
    // Fehlt die Funktion (404, die Datei ist noch nicht eingespielt), geht derselbe Aufruf den alten Weg mit der Liste in der Adresse,
    // gedeckelt auf AUSSCHLUSS_MAX Kennungen (so viele wie MAX_UEBERSPRUNGEN, die sicher in die Adresse passen; zuerst Matches, dann die
    // jüngsten Übersprungenen, dann Wuffs): Ältere Wuffs und Übersprungene können dort wieder auftauchen, Entdecken bleibt nie leer.
    const STAPEL_UEBERSPRUNGEN_MAX = 200;
    const AUSSCHLUSS_MAX = 150;
    async function entdecken(stadt) {
      const id = ich();
      if (!(await stadtOffen(stadt))) return { offen: false, profile: [] };
      const alle = await alleStaedteOffen();
      const ueber = uebersprungen().slice(-STAPEL_UEBERSPRUNGEN_MAX);
      let reihe = null;
      try { reihe = await rpc("entdecken_stapel", { p_uebersprungen: ueber, p_anzahl: MAX_ENTDECKEN }); }
      catch (e) { if (!(e instanceof BackendFehler && e.status === 404)) throw e; }
      if (reihe !== null) {
        const ids = [...new Set((Array.isArray(reihe) ? reihe : []).map((r) => String(r && typeof r === "object" ? r.id : r)))]
          .filter((x) => UUID.test(x) && x !== id).slice(0, MAX_ENTDECKEN);
        if (!ids.length) return { offen: true, profile: [], serverEnde: await vorschlagHeute() };
        const anfrage1 = { id: "in.(" + ids.join(",") + ")", sichtbar: "eq.true" };
        if (!alle) anfrage1.stadt = "eq." + stadt;
        const ps = await mitAlter((g) => rest("GET", "profile", { query: { ...anfrage1, select: profilSpalten(g) } }));
        const nachId = new Map((Array.isArray(ps) ? ps : []).map((p) => [p.id, alterAusOeffentlich(p)]));
        // Die Reihenfolge des Servers bleibt (neueste zuerst); was der Zeilenschutz inzwischen verbirgt, fällt still weg.
        return { offen: true, profile: ids.map((k) => nachId.get(k)).filter(Boolean) };
      }
      const [meine, matches] = await Promise.all([
        rest("GET", "wuff", { query: { von: "eq." + id, select: "an" } }),
        rest("GET", "match", { query: { select: "a,b" } }),
      ]);
      const schon = new Set([id]);
      (matches || []).forEach((m) => { schon.add(uuidOk(m.a)); schon.add(uuidOk(m.b)); });
      ueber.slice().reverse().forEach((x) => schon.add(x));
      (meine || []).forEach((w) => schon.add(uuidOk(w.an)));
      // Mit alle_staedte_offen fragt Entdecken ohne Stadt; welche Profile kommen, entscheidet allein der Zeilenschutz (profil_lesen).
      const query = { sichtbar: "eq.true", select: PROFIL_SPALTEN.join(","), order: "erstellt.desc", limit: String(MAX_ENTDECKEN) };
      if (!alle) query.stadt = "eq." + stadt;
      query.id = "not.in.(" + [...schon].slice(0, AUSSCHLUSS_MAX).join(",") + ")";
      const profile = await mitAlter((g) => rest("GET", "profile", { query: { ...query, select: profilSpalten(g) } }));
      return { offen: true, profile: Array.isArray(profile) ? profile.slice(0, MAX_ENTDECKEN).map(alterAusOeffentlich) : [] };
    }
    // Zählt der Server die Vorschläge des Tages (schema-041, Entscheidung vom 19.12.2026), liefert entdecken_stapel an der Grenze nur noch, was
    // heute schon gezeigt war. Ist der Stapel dann leer, fragt die App einmal nach, ob das die Grenze ist (nur ja oder nein, keine Zahl), damit
    // sie den Satz am Tagesende zeigt statt „alle gezeigt“. Fehlt die Funktion (404) oder antwortet der Server nicht, gilt nein, und die
    // Grenze bleibt die des Geräts wie bisher.
    async function vorschlagHeute() {
      try { return (await rpc("vorschlag_heute", {})) === true; } catch (e) { return false; }
    }
    // Ist ein schon geladener Nachbar noch zu sehen? Pausiert (schema-009), gesperrt (schema-021) oder gelöscht heißt: der Zeilenschutz
    // liefert die Zeile nicht mehr aus, die Antwort ist leer. Nur eine leere Liste heißt nein; jeder Fehler (ohne Netz, Serverfehler) wirft,
    // dann zeigt der Stapel die Karte wie bisher (Vorgang 2026-12-15-1520). Gefragt wird nur die Kennung, nichts sonst.
    async function nochSichtbar(an, stadt) {
      ich(); uuidOk(an);
      const r = await rest("GET", "profile", { query: Object.assign({ id: "eq." + an }, alleStaedte ? {} : { stadt: "eq." + String(stadt) }, { sichtbar: "eq.true", select: "id", limit: "1" }) });
      if (!Array.isArray(r)) throw new BackendFehler("server", "Die Antwort des Servers war unvollständig.");
      return r.length > 0;
    }
    // Gibt es die Spalte gruss? Bis Felix schema-010 einspielt, antwortet die Datenbank beim Lesen mit 400; dann geht der Wuff ohne Gruß.
    // Nur ein Ja wird gemerkt, ein Nein wird beim nächsten Wuff neu erfragt (die Datei kann zwischendurch eingespielt werden).
    let grussDa = false;
    async function grussMoeglich() {
      const id = ich();
      if (grussDa) return true;
      try { await rest("GET", "wuff", { query: { von: "eq." + id, select: "gruss", limit: "1" } }); grussDa = true; return true; }
      catch (e) { if (e instanceof BackendFehler && e.art === "ungueltig" && e.status === 400) return false; throw e; }
    }
    // Ein Wuff trägt keine Nachricht, höchstens einen kurzen Gruß, den das Gegenüber erst im Match sieht. Ergebnis: ob daraus ein
    // Match wurde und ob der Gruß mitging. Ein zweiter Wuff an denselben Menschen ist harmlos (der erste Gruß bleibt).
    async function wuffen(an, gruss) {
      const id = ich(); uuidOk(an);
      const g = grussBereinigt(gruss);
      if (g) textePruefen([g]);   // Wortfilter: vor jeder Anfrage, auch vor der Frage nach der Spalte gruss
      const body = { von: id, an };
      if (g && (await grussMoeglich())) body.gruss = g;
      let wiederholt = false;
      const senden1 = () => rest("POST", "wuff", { body, kopf: { Prefer: "return=minimal" } });
      try {
        try { await senden1(); }
        catch (e) {
          // Die Spalte war eben noch da und ist es nicht mehr: derselbe Wuff ohne Gruß.
          if (body.gruss && e instanceof BackendFehler && e.art === "ungueltig" && e.status === 400) { delete body.gruss; grussDa = false; await senden1(); }
          else throw e;
        }
      }
      catch (e) { if (e instanceof BackendFehler && e.status === 409) wiederholt = true; else throw e; }
      const [a, b] = [id, an].sort();
      const m = await rest("GET", "match", { query: { a: "eq." + a, b: "eq." + b, select: "id" } });
      return { match: Array.isArray(m) && m[0] ? m[0].id : null, wiederholt, gruss: !!body.gruss };
    }
    // Die Grüße eines Matches, beider Seiten, als Text. Ohne schema-010 oder ohne Gruß leer; der Server gibt sie nur an die zwei im Match.
    async function matchGruesse(matchId) {
      ich(); uuidOk(matchId);
      try {
        const rows = await rpc("match_gruesse", { m: matchId });
        return (Array.isArray(rows) ? rows : []).filter((r) => UUID.test(String(r && r.von)))
          .map((r) => ({ von: r.von, gruss: text(r.gruss, GRUSS_MAX) })).filter((r) => r.gruss);
      } catch (e) {
        if (e instanceof BackendFehler && e.art === "ungueltig") return [];
        throw e;
      }
    }
    // „Weiterschnüffeln“: nur dieses Gerät merkt es sich, damit das Profil beim nächsten Laden nicht gleich wiederkommt.
    function ueberspringen(an) {
      ich(); uuidOk(an);
      const l = uebersprungen().filter((x) => x !== an);
      l.push(an);
      zwischenSchreiben("uebersprungen", l.slice(-MAX_UEBERSPRUNGEN));
      return true;
    }
    const uebersprungen = () => (sitzung ? merkLesen("uebersprungen", []).filter((x) => UUID.test(String(x))) : []);
    function uebersprungenLeeren() { ich(); zwischenLeeren("uebersprungen"); return true; }
    async function wuffZurueckholen(an) {
      const id = ich(); uuidOk(an);
      await rest("DELETE", "wuff", { query: { von: "eq." + id, an: "eq." + an } });
      return true;
    }
    async function anzahlWuffs() {
      ich();
      const n = await rpc("anzahl_wuffs_an_mich");
      return Number.isFinite(n) ? n : 0;
    }

    // ---------- Matches und Chats ----------
    function matches() {
      const id = ich();
      return mitStand("matches", async () => {
        const ms = await rest("GET", "match", { query: { select: "id,a,b,erstellt", order: "erstellt.desc", limit: "200" } });
        if (!Array.isArray(ms) || !ms.length) return [];
        const andere = ms.map((m) => (m.a === id ? m.b : m.a));
        const ids = "in.(" + andere.map(uuidOk).join(",") + ")";
        const ps = await mitAlter((g) => rest("GET", "profile", { query: { id: ids, select: profilSpalten(g) } }));
        const nachId = new Map((ps || []).map((p) => [p.id, alterAusOeffentlich(p)]));
        // Ein Match, dessen Gegenüber man nicht sehen darf (blockiert, Stadt nicht offen), erscheint nicht.
        return ms.map((m) => ({ id: m.id, erstellt: m.erstellt, partner: nachId.get(m.a === id ? m.b : m.a) || null })).filter((m) => m.partner);
      });
    }
    function nachrichten(matchId) {
      uuidOk(matchId); ich();
      return mitStand("nachrichten:" + matchId, async () => {
        const rows = await rest("GET", "nachricht", { query: { match_id: "eq." + matchId, select: "id,match_id,von,text,erstellt", order: "erstellt.desc", limit: "200" } });
        return (Array.isArray(rows) ? rows : []).slice().reverse();
      });
    }
    // `kennung` (Vorgang 2026-12-15-1831): eine feste Kennung je Nachricht, die beim Wiederholen gleich bleibt. Sie ist die id der
    // Zeile; ging die Nachricht beim ersten Versuch schon hinaus und nur die Antwort verloren, lehnt die Datenbank die zweite Zeile mit
    // 409 ab (Primärschlüssel), und das gilt als gesendet. So kommt eine Nachricht genau einmal an. Ohne Kennung wie bisher.
    async function senden(matchId, nachricht, kennung) {
      const id = ich(); uuidOk(matchId);
      const t = String(nachricht == null ? "" : nachricht).trim();
      if (!t) throw new BackendFehler("ungueltig", "Die Nachricht ist leer.");
      if (t.length > 2000) throw new BackendFehler("ungueltig", "Die Nachricht ist zu lang (höchstens 2000 Zeichen).");
      textePruefen([t]);   // Wortfilter: ein Treffer geht nicht hinaus
      const body = { match_id: matchId, von: id, text: t };
      if (kennung != null) body.id = uuidOk(kennung);
      let rows;
      try { rows = await rest("POST", "nachricht", { body, kopf: { Prefer: "return=representation" } }); }
      catch (e) {
        // 409 mit 23503 heißt: das Match gibt es nicht mehr (Fremdschlüssel), nicht „schon gesendet“.
        if (!(kennung != null && e instanceof BackendFehler && e.status === 409 && e.code !== "23503")) throw e;
        zwischenLeeren("nachrichten:" + matchId);
        const da = await rest("GET", "nachricht", { query: { id: "eq." + body.id, select: "id,match_id,von,text,erstellt" } }).catch(() => null);
        const z = Array.isArray(da) ? da[0] : null;
        if (z && z.von === id && z.match_id === matchId) return z;
        if (z) throw e;   // die Kennung gehört einer fremden Zeile: nicht als gesendet zählen
        if (Array.isArray(da) && e.code !== "23505") throw e;   // ein anderer Konflikt, und die Zeile gibt es nicht: nicht gesendet
        return { id: body.id, match_id: matchId, von: id, text: t, erstellt: new Date().toISOString() };
      }
      zwischenLeeren("nachrichten:" + matchId);
      return Array.isArray(rows) ? rows[0] : rows;
    }
    const nachrichtKennung = () => uuidNeu();
    // Besteht der Chat noch? Gefragt nur, wenn der Server eine Nachricht abgelehnt hat (Vorgang 2026-12-21-0728): Match und Gegenüber müssen
    // beide lesbar sein. Fehlt eines, sagt die App nur, dass der Chat beendet ist, nie warum (blockiert, gelöscht, gesperrt oder Match beendet).
    // Bevor sie das sagt, erneuert sie die Anmeldung: Ist das eigene Konto gesperrt, wirft das „gesperrt“, und es gilt der Satz zur Sperre.
    // Ohne Verbindung wirft jede der drei Anfragen, dann weiß die App es nicht.
    async function chatBesteht(matchId, an) {
      ich(); uuidOk(matchId); uuidOk(an);
      const da = async (tabelle, id) => {
        const r = await rest("GET", tabelle, { query: { id: "eq." + id, select: "id", limit: "1" } });
        if (!Array.isArray(r)) throw new BackendFehler("server", "Die Antwort des Servers war unvollständig.");
        return r.length > 0;
      };
      if (await da("match", matchId) && await da("profile", an)) return true;
      await erneuern();
      zwischenLeeren("matches"); zwischenLeeren("nachrichten:" + matchId);
      return false;
    }
    // Match beenden (schema-018): Gibt es die Spalte beendet? Bis Felix die Datei einspielt, antwortet die Datenbank beim Lesen mit 400;
    // dann bleibt der Eintrag im Chatmenü weg. Nur ein Ja wird gemerkt, ein Nein beim nächsten Öffnen neu erfragt.
    let beendenDa = false;
    async function matchBeendenMoeglich() {
      ich();
      if (beendenDa) return true;
      try { await rest("GET", "match", { query: { select: "beendet", limit: "1" } }); beendenDa = true; return true; }
      catch (e) { if (e instanceof BackendFehler && e.status === 400) return false; throw e; }
    }
    // Das Match endet für beide: Chat und Match verschwinden bei beiden, niemand wird blockiert, gelöscht wird nichts. Ein zweiter
    // Aufruf (doppeltes Tippen, die andere Seite zugleich) ist harmlos. Ohne Verbindung wirft es „offline“, und das Match bleibt.
    async function matchBeenden(matchId) {
      ich(); uuidOk(matchId);
      let r;
      try { r = await rpc("match_beenden", { m: matchId }); }
      catch (e) { if (nichtDa(e)) { beendenDa = false; throw new BackendFehler("ungueltig", "Das geht noch nicht.", 404); } throw e; }
      if (r !== true) throw new BackendFehler("abgelehnt", "Dieses Match gibt es hier nicht.", 403);
      zwischenLeeren("matches"); zwischenLeeren("nachrichten:" + matchId);
      return true;
    }
    // Bis zu welchem Zeitpunkt ein Chat gelesen ist (für den Punkt in der Liste). Nur auf diesem Gerät.
    function gelesenSetzen(matchId, zeit) {
      ich(); uuidOk(matchId);
      const t = String(zeit || "");
      if (!Number.isFinite(Date.parse(t))) return false;
      const g = gelesenBis();
      if (g[matchId] && g[matchId] >= t) return false;
      g[matchId] = t;
      zwischenSchreiben("gelesen", g);
      return true;
    }
    const gelesenBis = () => (sitzung ? { ...merkLesen("gelesen", {}) } : {});

    // ---------- Neue Nachrichten und Matches live ----------
    const lives = new Set();
    function livesSchliessen() { [...lives].forEach((l) => l.schliessen()); }
    // Erholung (Vorgang 2026-12-20-2330): Vor jedem Verbinden ist die Anmeldung frisch. Lehnt der Server sie ab (Antwort auf den Beitritt
    // mit Fehler, phx_error, phx_close oder eine Systemmeldung mit Fehler, so meldet Supabase ein abgelaufenes Token), wird sie vor dem
    // nächsten Anlauf erneuert. Scheitert das Erneuern endgültig, gilt der ruhige Weg für abgelaufene Anmeldungen (ablaufen), und es wird
    // nicht weiter verbunden. Ohne Netz geht es mit wachsender Pause weiter; kommt das Netz zurück (Ereignis „online“), sofort.
    function live(bei) {
      if (!WS) throw new BackendFehler("nicht_konfiguriert", "Kein WebSocket in dieser Umgebung.");
      ich();
      const thema = "realtime:roodle";
      let ws = null, zu = false, versuch = 0, herz = null, timer = null, nr = 0, joinRef = null, frischNoetig = false, unterwegs = false;
      const herzOffen = new Set();   // Lebenszeichen ohne Antwort
      const schicken = (m) => { try { ws.send(JSON.stringify(m)); } catch { /* Verbindung weg: der Abbau kümmert sich */ } };
      const tokenNeu = (t) => { if (ws) schicken({ topic: thema, event: "access_token", payload: { access_token: t }, ref: String(++nr) }); };
      const anlaufWarten = (n) => Math.min(fristen.anlauf * (ECHTZEIT_ANLAUF_MAX_MS / ECHTZEIT_ANLAUF_MS), fristen.anlauf * 2 ** Math.min(n - 1, 5));
      function wiederVersuchen() {
        if (zu || timer || unterwegs || !sitzung) return;
        versuch++;
        timer = zeit.setTimeout(verbinden, anlaufWarten(versuch));
      }
      // Die alte Verbindung wird ganz gelöst (kein Ereignis von ihr zählt mehr), dann geht es mit einem neuen Anlauf weiter.
      function abbauen(anmeldungAbgelehnt) {
        if (herz) { zeit.clearInterval(herz); herz = null; }
        herzOffen.clear();
        const alt = ws; ws = null; joinRef = null;
        if (alt) { alt.onopen = alt.onmessage = alt.onerror = alt.onclose = null; try { alt.close(); } catch { /* schon zu */ } }
        if (anmeldungAbgelehnt) frischNoetig = true;
        if (zu) return;
        bei({ art: "status", online: false });
        wiederVersuchen();
      }
      function lebenszeichen() {
        if (herzOffen.size >= ECHTZEIT_OHNE_ANTWORT) { abbauen(false); return; }
        const ref = String(++nr);
        herzOffen.add(ref);
        schicken({ topic: "phoenix", event: "heartbeat", payload: {}, ref });
      }
      async function anmeldungFrisch() {
        if (frischNoetig || sitzung.ablauf - jetzt() < 60000) await erneuern();
        frischNoetig = false;
      }
      async function verbinden() {
        timer = null;
        if (zu || !sitzung || unterwegs || ws) return;
        unterwegs = true;
        try { await anmeldungFrisch(); }
        catch { unterwegs = false; if (!zu && sitzung) wiederVersuchen(); return; }
        unterwegs = false;
        if (zu || !sitzung || ws) return;
        let diese;
        try { diese = new WS(url.replace(/^http/, "ws") + "/realtime/v1/websocket?apikey=" + encodeURIComponent(anonKey) + "&vsn=1.0.0"); }
        catch { wiederVersuchen(); return; }
        ws = diese;
        diese.onopen = () => {
          if (ws !== diese) return;
          joinRef = String(++nr);
          schicken({ topic: thema, event: "phx_join", ref: joinRef, payload: {
            config: { broadcast: { ack: false, self: false }, presence: { key: "" }, postgres_changes: [
              { event: "INSERT", schema: "public", table: "nachricht" }, { event: "INSERT", schema: "public", table: "match" }] },
            access_token: sitzung ? sitzung.access : "" } });
          herz = zeit.setInterval(lebenszeichen, fristen.herz);
        };
        diese.onmessage = (e) => {
          if (ws !== diese) return;
          let m; try { m = JSON.parse(e.data); } catch { return; }
          if (m.topic === "phoenix" && m.event === "phx_reply") { if (herzOffen.has(String(m.ref))) herzOffen.clear(); return; }
          if (m.topic !== thema) return;
          if (m.event === "phx_reply" && joinRef && String(m.ref) === joinRef) {
            if (m.payload && m.payload.status === "ok") { versuch = 0; bei({ art: "status", online: true }); }
            else abbauen(true);
            return;
          }
          if (m.event === "phx_error" || m.event === "phx_close" || (m.event === "system" && m.payload && m.payload.status === "error")) { abbauen(true); return; }
          if (m.event === "postgres_changes" && m.payload && m.payload.data && m.payload.data.type === "INSERT" && m.payload.data.record) {
            const d = m.payload.data;
            if (d.table === "nachricht") bei({ art: "nachricht", nachricht: d.record });
            if (d.table === "match") bei({ art: "match", match: d.record });
          }
        };
        diese.onclose = () => { if (ws === diese) abbauen(false); };
        diese.onerror = () => { /* onclose folgt */ };
      }
      // Kommt das Netz zurück, wartet ein geplanter Anlauf nicht bis zu seiner Zeit.
      const netzZurueck = () => { if (zu || !timer) return; zeit.clearTimeout(timer); timer = null; versuch = 0; verbinden(); };
      const netzOrt = typeof wurzel.addEventListener === "function" ? wurzel : null;
      if (netzOrt) netzOrt.addEventListener("online", netzZurueck);
      tokenHoerer.add(tokenNeu);
      const handle = { schliessen() {
        zu = true; tokenHoerer.delete(tokenNeu); lives.delete(handle);
        if (netzOrt) netzOrt.removeEventListener("online", netzZurueck);
        if (timer) { zeit.clearTimeout(timer); timer = null; }
        if (herz) { zeit.clearInterval(herz); herz = null; }
        const alt = ws; ws = null;
        try { if (alt) alt.close(); } catch { /* schon zu */ }
      } };
      lives.add(handle);
      verbinden();
      return handle;
    }

    // ---------- Stadt vormerken (Felix, 19.10.2026) ----------
    // Wer angemeldet ist, merkt seine Stadt im Konto vor: eine Zeile je Konto und Stadt in stadt_vormerkung, sonst nichts.
    // Gezeigt wird nur, was der Server bestätigt hat: kein Zwischenspeicher, keine Warteschlange. Scheitert es, wirft die
    // Funktion, und die Oberfläche sagt „nicht gespeichert“. Die Zahl je Stadt liest nur die Werkstatt mit dem geheimen
    // Schlüssel (scripts/warteliste-zaehlen.mjs); die App kennt dafür keine Funktion.
    const stadtOk = (stadt) => {
      if (!STADT_SCHLUESSEL.test(String(stadt))) throw new BackendFehler("ungueltig", "Das ist keine Stadt der App.");
      return String(stadt);
    };
    // Die Städte, die dieses Konto vorgemerkt hat.
    async function vormerkungen() {
      ich();
      const rows = await rest("GET", "stadt_vormerkung", { query: { select: "stadt" } });
      return (Array.isArray(rows) ? rows : []).map((r) => r.stadt).filter((s) => STADT_SCHLUESSEL.test(String(s)));
    }
    // Ein zweiter Tipp ist harmlos: der Server hat die Zeile schon (409), und es bleibt bei einer.
    async function vormerken(stadt) {
      const id = ich(); stadtOk(stadt);
      try { await rest("POST", "stadt_vormerkung", { body: { konto_id: id, stadt }, kopf: { Prefer: "return=minimal" } }); }
      catch (e) { if (!(e instanceof BackendFehler && e.status === 409)) throw e; }
      return true;
    }
    async function vormerkungZuruecknehmen(stadt) {
      const id = ich(); stadtOk(stadt);
      await rest("DELETE", "stadt_vormerkung", { query: { konto_id: "eq." + id, stadt: "eq." + stadt } });
      return true;
    }

    // ---------- Orte: Einchecken und Gefahrenmeldungen (schema-012, 25.10.2026) ----------
    // Alles läuft über Funktionen des Servers. Die Zahl an einem Ort sind nur zwei Zahlen (Hunde da, Hunde unterwegs), nie ein Name.
    // Eine Antwort, die nicht nach Zahlen aussieht, wird nicht zu "0": die App zeigt dann keine Zahl, statt eine zu behaupten.
    // Ausgeschaltet (Fertig-Bild 14.11.2026): Ohne Stadtschwelle und ohne Moderation gibt es keine Gefahrenmeldungen und kein Einchecken.
    // Nur wer beim Erzeugen orte: true (oder eine Funktion, die true liefert) mitgibt, liest oder schreibt hier etwas; konto.js gibt dafür
    // seinen Schalter GEFAHR_UND_EINCHECKEN weiter. Aus wirft jede Funktion, bevor eine Anfrage hinausgeht.
    const orteAn = () => (typeof o.orte === "function" ? o.orte() === true : o.orte === true);
    const orteOffen = () => { if (!orteAn()) throw new BackendFehler("aus", "Einchecken und Warnungen sind in dieser Fassung ausgeschaltet."); };
    const ortOk = (ort) => {
      if (!ORT_SCHLUESSEL.test(String(ort))) throw new BackendFehler("ungueltig", "Das ist kein Ort der App.");
      return String(ort);
    };
    async function ortZahl(ort) {
      orteOffen(); ich(); ortOk(ort);
      const r = await rpc("ort_zahl", { p_ort: ort });
      const z = Array.isArray(r) ? r[0] : r;
      const ok = (v) => Number.isInteger(v) && v >= 0 && v <= 100000;
      if (!z || !ok(z.da) || !ok(z.unterwegs)) throw new BackendFehler("server", "Die Antwort des Servers war unvollständig.");
      return { da: z.da, unterwegs: z.unterwegs };
    }
    async function einchecken(ort, art, hunde) {
      orteOffen(); ich(); ortOk(ort);
      if (!CHECKIN_ARTEN.includes(art)) throw new BackendFehler("ungueltig", "Bitte wähl, ob du da bist oder unterwegs.");
      if (!Number.isInteger(hunde) || hunde < 1 || hunde > CHECKIN_HUNDE_MAX) throw new BackendFehler("ungueltig", `Bitte gib 1 bis ${CHECKIN_HUNDE_MAX} Hunde an.`);
      const bis = await rpc("ort_einchecken", { p_ort: ort, p_art: art, p_hunde: hunde });
      return { ort, art, hunde, bis: typeof bis === "string" && Number.isFinite(Date.parse(bis)) ? bis : null };
    }
    async function auschecken() { orteOffen(); ich(); await rpc("ort_auschecken"); return true; }
    // Der eigene, noch laufende Eintrag oder null.
    async function meinCheckin() {
      orteOffen(); ich();
      const r = await rpc("ort_mein_checkin");
      const z = Array.isArray(r) ? r[0] : null;
      if (!z || !ORT_SCHLUESSEL.test(String(z.ort)) || !CHECKIN_ARTEN.includes(z.art) || !Number.isInteger(z.hunde) || !Number.isFinite(Date.parse(z.bis)) || Date.parse(z.bis) <= jetzt()) return null;
      return { ort: z.ort, art: z.art, hunde: z.hunde, bis: z.bis };
    }
    async function gefahren(ort) {
      orteOffen(); ich(); ortOk(ort);
      const r = await rpc("gefahren_lesen", { p_ort: ort });
      return (Array.isArray(r) ? r : []).filter((g) => gefahrGueltig(g, jetzt())).map((g) => ({
        id: g.id, art: g.art, stelle: text(g.stelle, GEFAHR_STELLE_MAX), text: text(g.text, GEFAHR_TEXT_MAX),
        erstellt: g.erstellt, bis: g.bis, weg: Number(g.weg) || 0, falsch: Number(g.falsch) || 0, meine: g.meine === true,
        meinHinweis: g.mein_hinweis === "weg" || g.mein_hinweis === "falsch" ? g.mein_hinweis : null,
      }));
    }
    async function gefahrMelden(ort, art, stelle, freitext) {
      orteOffen(); ich(); ortOk(ort);
      if (!GEFAHR_ARTEN.includes(art)) throw new BackendFehler("ungueltig", "Bitte wähl eine Art.");
      const s = text(stelle, 1000).replace(/\s+/g, " "), t = text(freitext, 1000).replace(/\s+/g, " ");
      if (s.length > GEFAHR_STELLE_MAX) throw new BackendFehler("ungueltig", `Die Stelle darf höchstens ${GEFAHR_STELLE_MAX} Zeichen haben.`);
      if (t.length > GEFAHR_TEXT_MAX) throw new BackendFehler("ungueltig", `Der Text darf höchstens ${GEFAHR_TEXT_MAX} Zeichen haben.`);
      const id = await rpc("gefahr_melden", { p_ort: ort, p_art: art, p_stelle: s, p_text: t });
      if (!UUID.test(String(id))) throw new BackendFehler("server", "Die Antwort des Servers war unvollständig.");
      return id;
    }
    async function gefahrHinweis(id, art) {
      orteOffen(); ich(); uuidOk(id);
      if (art !== "weg" && art !== "falsch") throw new BackendFehler("ungueltig", "Bitte wähl einen Hinweis.");
      await rpc("gefahr_hinweis_setzen", { p_id: id, p_art: art });
      return true;
    }
    async function gefahrZurueckziehen(id) { orteOffen(); ich(); uuidOk(id); await rpc("gefahr_zurueckziehen", { p_id: id }); return true; }

    // ---------- Gassi-Karte: angekündigte Runden an Treffpunkten (schema-038, 15.12.2026) ----------
    // Ein Treffpunkt ist ein Ort der App (Start einer Gassirunde oder Hundepark), nie eine Adresse oder ein Standort. Sichtbar für Konten
    // derselben Stadt; ohne Konto nur die Zahl je Stadt. Fehlt die Datei auf dem Server (404), heißt das tabelle false, nicht „keine Runden“.
    const GASSI_FENSTER_MAX = 240;
    const minuteOk = (n) => Number.isInteger(n) && n >= 0 && n <= 1439;
    const fehltAufServer = (e) => e instanceof BackendFehler && e.art === "ungueltig" && e.status === 404;
    async function gassiLesen() {
      ich();
      let r;
      try { r = await rpc("gassi_lesen"); }
      catch (e) { if (fehltAufServer(e)) return { tabelle: false, liste: [] }; throw e; }
      const jetztMin = berlinMinute();
      const liste = (Array.isArray(r) ? r : []).filter((z) => z && UUID.test(String(z.id)) && ORT_SCHLUESSEL.test(String(z.ort))
        && minuteOk(z.beginn) && minuteOk(z.ende) && z.beginn < z.ende && z.ende > jetztMin)
        .map((z) => ({ id: z.id, ort: z.ort, beginn: z.beginn, ende: z.ende, hund: text(z.hund, 40), dabei: Number.isInteger(z.dabei) && z.dabei >= 0 ? z.dabei : 0,
          ichDabei: z.ich_dabei === true, meine: z.meine === true }));
      return { tabelle: true, liste };
    }
    async function gassiAnkuendigen(ort, beginn, ende) {
      ich(); ortOk(ort);
      if (!minuteOk(beginn) || !minuteOk(ende) || beginn >= ende || ende - beginn > GASSI_FENSTER_MAX) throw new BackendFehler("ungueltig", "Bitte wähl eine Uhrzeit heute, höchstens vier Stunden.");
      return (await rpc("gassi_ankuendigen", { p_ort: ort, p_beginn: beginn, p_ende: ende })) === true;
    }
    async function gassiAbsagen() { ich(); await rpc("gassi_absagen"); return true; }
    async function gassiDazu(id, ja) { ich(); uuidOk(id); return (await rpc("gassi_dazu", { p_id: id, p_ja: ja === true })) === true; }
    async function gassiMelden(id, grund) {
      ich(); uuidOk(id);
      if (!["belaestigung", "unangemessen", "fake", "gefahr", "anderes"].includes(grund)) throw new BackendFehler("ungueltig", "Bitte wähl einen Grund.");
      return (await rpc("gassi_melden", { p_id: id, p_grund: grund })) === true;
    }
    async function gassiSperren(id) { ich(); uuidOk(id); return (await rpc("gassi_sperren", { p_id: id })) === true; }
    // Ohne Anmeldung: nur eine Zahl. null heißt „keine Zahl“ (Datei fehlt oder Antwort unbrauchbar), nie 0.
    async function gassiAnzahl(stadt) {
      stadtOk(stadt);
      try { const n = await rpc("gassi_anzahl", { p_stadt: stadt }); return Number.isInteger(n) && n >= 0 && n <= 100000 ? n : null; }
      catch (e) { if (fehltAufServer(e)) return null; throw e; }
    }
    // ---------- Treffs: sehen, wer kommt (schema-042, Entscheidung vom 19.12.2026, Wahl (a), Vorgang 2026-12-19-1311) ----------
    // Ein Treff mit Konto liegt am Server. Wer ihn angelegt oder zugesagt hat, sieht die Hunde der Teilnehmenden und ihre kurzen Nachrichten;
    // alle anderen derselben Stadt sehen nur Titel, Ort, Zeit und Notiz. Das entscheiden die Funktionen in schema-042, nicht diese Datei.
    // Fehlt die Datei auf dem Server (404), heißt das tabelle false, nicht „keine Treffs“. Texte gehen erst nach dem Wortfilter hinaus.
    const TAG_ISO = /^\d{4}-\d{2}-\d{2}$/;
    const treffText = (t) => String(t == null ? "" : t).replace(/[\x00-\x1f\x7f]+/g, " ").replace(/\s+/g, " ").trim();
    const treffGrenze = (e, anlegen) => (hatMerkmal(e, "treff-grenze") ? new BackendFehler("grenze", anlegen ? TREFF_ANLEGEN_GRENZE_SATZ : TREFF_NACHRICHT_GRENZE_SATZ, e.status) : e);
    async function treffLesen() {
      ich();
      let r;
      try { r = await rpc("treff_lesen"); }
      catch (e) { if (fehltAufServer(e)) return { tabelle: false, liste: [] }; throw e; }
      const liste = (Array.isArray(r) ? r : []).filter((z) => z && UUID.test(String(z.id)) && TAG_ISO.test(String(z.tag)) && minuteOk(z.zeit) && text(z.titel, TREFF_TITEL_MAX) && text(z.ort, TREFF_ORT_MAX))
        .map((z) => ({ id: z.id, titel: text(z.titel, TREFF_TITEL_MAX), ort: text(z.ort, TREFF_ORT_MAX), notiz: text(z.notiz, TREFF_TEXT_MAX), tag: String(z.tag), zeit: z.zeit,
          stand: ["gastgeber", "kommt", "spaeter"].includes(z.mein_stand) ? z.mein_stand : null }));
      return { tabelle: true, liste };
    }
    async function treffAnlegen(t) {
      ich();
      const titel = treffText(t && t.titel), ort = treffText(t && t.ort), notiz = treffText(t && t.notiz);
      if (!titel || titel.length > TREFF_TITEL_MAX) throw new BackendFehler("ungueltig", `Bitte gib dem Treff einen Titel (höchstens ${TREFF_TITEL_MAX} Zeichen).`);
      if (!ort || ort.length > TREFF_ORT_MAX) throw new BackendFehler("ungueltig", `Bitte gib einen Ort an (höchstens ${TREFF_ORT_MAX} Zeichen).`);
      if (notiz.length > TREFF_TEXT_MAX) throw new BackendFehler("ungueltig", `Die Notiz darf höchstens ${TREFF_TEXT_MAX} Zeichen haben.`);
      if (!TAG_ISO.test(String(t && t.tag)) || !minuteOk(t && t.zeit)) throw new BackendFehler("ungueltig", "Bitte wähl Datum und Uhrzeit.");
      textePruefen([titel, ort, notiz]);   // Wortfilter: ein Treffer geht nicht hinaus
      let neu;
      try { neu = await rpc("treff_anlegen", { p_titel: titel, p_ort: ort, p_notiz: notiz, p_tag: t.tag, p_zeit: t.zeit }); }
      catch (e) { throw treffGrenze(e, true); }
      if (!UUID.test(String(neu))) throw new BackendFehler("server", "Die Antwort des Servers war unvollständig.");
      return neu;
    }
    async function treffLoeschen(id) { ich(); uuidOk(id); return (await rpc("treff_loeschen", { p_id: id })) === true; }
    // stand: „kommt“, „spaeter“ (Ich komme später) oder „abgesagt“ (Ich sage ab). Antwort false: der Treff ist nicht mehr da oder nicht sichtbar.
    async function treffZusage(id, stand) {
      ich(); uuidOk(id);
      if (!TREFF_STAENDE.includes(stand)) throw new BackendFehler("ungueltig", "Das geht nicht.");
      try { return (await rpc("treff_zusage_setzen", { p_id: id, p_stand: stand })) === true; }
      catch (e) { throw treffGrenze(e, false); }
    }
    // Wer kommt: je Konto der Hund, ohne Vorname des Menschen. Leer, wenn das eigene Konto nicht teilnimmt.
    async function treffTeilnehmende(id) {
      ich(); uuidOk(id);
      const r = await rpc("treff_teilnehmende", { p_id: id });
      return (Array.isArray(r) ? r : []).filter((z) => z && UUID.test(String(z.konto)) && text(z.hund, 40) && ["gastgeber", "kommt", "spaeter"].includes(z.rolle))
        .map((z) => ({ konto: z.konto, rolle: z.rolle, ich: z.ich === true, hund: text(z.hund, 40),
          jahre: Number.isInteger(z.hund_jahre) && z.hund_jahre >= 0 && z.hund_jahre <= 30 ? z.hund_jahre : null,
          groesse: ERLAUBT.groesse.includes(z.groesse) ? z.groesse : null, geschlecht: ERLAUBT.geschlecht.includes(z.geschlecht) ? z.geschlecht : null,
          spiel: liste(z.spiel, ERLAUBT.spiel), foto: FOTO_PFAD.test(String(z.foto || "")) ? z.foto : null }));
    }
    async function treffNachrichten(id) {
      ich(); uuidOk(id);
      const r = await rpc("treff_nachrichten", { p_id: id });
      return (Array.isArray(r) ? r : []).filter((z) => z && UUID.test(String(z.id)) && ["text", "spaeter", "absage"].includes(z.art) && UUID.test(String(z.von)))
        .map((z) => ({ id: z.id, art: z.art, text: text(z.inhalt, TREFF_TEXT_MAX), zeit: z.angelegt, von: z.von, ich: z.ich === true, hund: text(z.hund, 40) }));
    }
    async function treffSchreiben(id, nachricht) {
      ich(); uuidOk(id);
      const t = treffText(nachricht);
      if (!t) throw new BackendFehler("ungueltig", "Die Nachricht ist leer.");
      if (t.length > TREFF_TEXT_MAX) throw new BackendFehler("ungueltig", `Die Nachricht darf höchstens ${TREFF_TEXT_MAX} Zeichen haben.`);
      textePruefen([t]);   // Wortfilter der Treff-Nachricht: ein Treffer geht nicht hinaus
      let neu;
      try { neu = await rpc("treff_schreiben", { p_id: id, p_text: t }); }
      catch (e) { throw treffGrenze(e, false); }
      if (!UUID.test(String(neu))) throw new BackendFehler("server", "Die Antwort des Servers war unvollständig.");
      return neu;
    }
    async function treffNachrichtMelden(id, grund) {
      ich(); uuidOk(id);
      if (!MELDEGRUENDE.includes(grund)) throw new BackendFehler("ungueltig", "Bitte wähl einen Grund.");
      return (await rpc("treff_nachricht_melden", { p_id: id, p_grund: grund })) === true;
    }

    // Minute des Tages in Deutschland, wie der Server sie rechnet (gassi_minute).
    function berlinMinute() {
      const t = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(jetzt()));
      const h = Number(t.find((p) => p.type === "hour").value), m = Number(t.find((p) => p.type === "minute").value);
      return h * 60 + m;
    }

    // ---------- Eigene Gassirunden (schema-013) ----------
    // Fehlt die Tabelle, antwortet die Datenbank beim Lesen mit 404 oder 400; dann ist tabelle false und die App zeigt nichts davon.
    // Gespeichert wird nur Name und Strecke. Ob ein Konto anlegen darf, entscheidet der Server (403); die App sagt es dann ehrlich.
    async function runden() {
      const id = ich();
      try {
        const rows = await rest("GET", "eigene_runden", { query: { konto_id: "eq." + id, select: "id,name,punkte,angelegt", order: "angelegt.asc" } });
        const liste = (Array.isArray(rows) ? rows : []).filter((z) => z && UUID.test(String(z.id))).map((z) => ({ id: z.id, name: text(z.name, RUNDE_NAME_MAX), punkte: runde5(z.punkte), angelegt: z.angelegt }))
          .filter((z) => z.name && z.punkte);
        return { tabelle: true, liste };
      } catch (e) {
        if (e instanceof BackendFehler && e.art === "ungueltig" && (e.status === 400 || e.status === 404)) return { tabelle: false, liste: [] };
        throw e;
      }
    }
    async function rundeSpeichern(name, punkte) {
      const id = ich();
      const n = text(String(name == null ? "" : name).replace(/\s+/g, " "), RUNDE_NAME_MAX), p = runde5(punkte);
      if (!n) throw new BackendFehler("ungueltig", "Bitte gib der Runde einen Namen.");
      if (!p) throw new BackendFehler("ungueltig", "Diese Runde hat keine gültige Strecke.");
      try { await rest("POST", "eigene_runden", { body: { konto_id: id, name: n, punkte: p }, kopf: { Prefer: "return=minimal" } }); }
      catch (e) {
        if (e instanceof BackendFehler && e.status === 403) throw new BackendFehler("abgelehnt", `Speichern ist für dieses Konto nicht freigeschaltet, oder es sind schon ${RUNDEN_MAX} Runden gespeichert.`, 403);
        if (e instanceof BackendFehler && e.status === 404) throw new BackendFehler("ungueltig", "Das Speichern ist noch nicht verfügbar.", 404);
        throw e;
      }
      return true;
    }
    async function rundeLoeschen(rid) {
      const id = ich(); uuidOk(rid);
      await rest("DELETE", "eigene_runden", { query: { id: "eq." + rid, konto_id: "eq." + id } });
      return true;
    }

    // Fehlt eine Funktion oder Tabelle auf dem Server, antwortet er mit 404.
    const nichtDa = (e) => e instanceof BackendFehler && e.status === 404;

    // ---------- Melden, Blockieren, Konto löschen (Apple 1.2 und 5.1.1) ----------
    async function melden(ueber, grund, freitext) {
      const id = ich(); uuidOk(ueber);
      if (ueber === id) throw new BackendFehler("ungueltig", "Du kannst dich nicht selbst melden.");
      if (!MELDEGRUENDE.includes(grund)) throw new BackendFehler("ungueltig", "Bitte wähl einen Grund.");
      await rest("POST", "meldung", { body: { von: id, ueber, grund, text: text(freitext, 1000) }, kopf: { Prefer: "return=minimal" } });
      return true;
    }
    // Eine einzelne empfangene Chat-Nachricht melden (schema-020). Die Person wird nicht blockiert, das Match bleibt. Gesendet wird nur die
    // Kennung der Nachricht; die Abschrift nimmt die Datenbank selbst und prüft, dass die Nachricht aus einem Match der meldenden Person stammt
    // und von der gemeldeten geschrieben ist (sonst 403). Antwort: { bezug, schon }.
    //   schon: diese Nachricht hat die Person schon gemeldet (409 am Eindeutigkeits-Index); es entsteht keine zweite Meldung.
    //   bezug false: die Datenbank kennt die Spalten noch nicht (400, die Spalte fehlt). Dann geht eine Meldung über die Person hinaus, und die
    //   Abschrift aus dem Gerät steht im Freitext, damit die Meldung prüfbar bleibt.
    async function nachrichtMelden(ueber, nachrichtId, abschrift, grund, freitext) {
      const id = ich(); uuidOk(ueber); uuidOk(nachrichtId);
      if (ueber === id) throw new BackendFehler("ungueltig", "Eigene Nachrichten lassen sich nicht melden.");
      if (!MELDEGRUENDE.includes(grund)) throw new BackendFehler("ungueltig", "Bitte wähl einen Grund.");
      const frei = text(freitext, 1000);
      try {
        await rest("POST", "meldung", { body: { von: id, ueber, grund, text: frei, nachricht_id: nachrichtId }, kopf: { Prefer: "return=minimal" } });
        return { bezug: true, schon: false };
      } catch (e) {
        if (e instanceof BackendFehler && e.status === 409) return { bezug: true, schon: true };
        if (!(e instanceof BackendFehler && e.art === "ungueltig" && e.status === 400 && hatMerkmal(e, "nachricht-spalte"))) throw e;
      }
      const mitAbschrift = text(`${frei ? frei + "\n\n" : ""}Gemeldete Nachricht: ${text(abschrift, 2000)}`, 1000);
      await rest("POST", "meldung", { body: { von: id, ueber, grund, text: mitAbschrift }, kopf: { Prefer: "return=minimal" } });
      return { bezug: false, schon: false };
    }
    // Den Gruß zum Wuff melden, von der Match-Karte aus (Vorgang 2026-12-20-1951). Eine eigene Spalte gibt es nicht und kommt nicht dazu: Die
    // Meldung geht über die Person, und der Gruß steht wörtlich als Abschrift vorn im Freitext hinter „Gemeldeter Gruß:“ (der Auslöser aus
    // schema-020 lässt eine Meldung ohne Nachrichtenkennung zu). Vorn, damit ein langer Freitext beim Kürzen nie die Abschrift abschneidet.
    // Ob dieser Gruß schon gemeldet ist, merkt sich nur dieses Gerät im Zwischenspeicher (weg beim Abmelden), denn Meldungen liest über die
    // App niemand. Antwort: { schon }. Den eigenen Gruß meldet man nicht.
    const grussSchluessel = (matchId, ueber) => matchId + ":" + ueber;
    async function grussMelden(ueber, matchId, gruss, grund, freitext) {
      const id = ich(); uuidOk(ueber); uuidOk(matchId);
      if (ueber === id) throw new BackendFehler("ungueltig", "Den eigenen Gruß kannst du nicht melden.");
      if (!MELDEGRUENDE.includes(grund)) throw new BackendFehler("ungueltig", "Bitte wähl einen Grund.");
      const abschrift = text(gruss, GRUSS_MAX);
      if (!abschrift) throw new BackendFehler("ungueltig", "Hier gibt es keinen Gruß zu melden.");
      const e0 = zwischenLesen().eintraege.grussGemeldet, schon = (e0 && Array.isArray(e0.daten)) ? e0.daten : [];
      const s = grussSchluessel(matchId, ueber);
      if (schon.includes(s)) return { schon: true };
      const frei = text(freitext, 1000);
      const grussText = text(`Gemeldeter Gruß: ${abschrift}${frei ? "\n\n" + frei : ""}`, 1000);
      await rest("POST", "meldung", { body: { von: id, ueber, grund, text: grussText }, kopf: { Prefer: "return=minimal" } });
      zwischenSchreiben("grussGemeldet", [...schon, s].slice(-200));
      return { schon: false };
    }
    // Wer blockiert ist, ist für einen selbst unsichtbar (so will es der Zeilenschutz): den Namen für die Liste „Blockierte“
    // merkt sich nur dieses Gerät, im Zwischenspeicher, und er verschwindet beim Abmelden.
    const namenLesen = () => { const e = zwischenLesen().eintraege.blockiertNamen; return (e && e.daten) || {}; };
    async function blockieren(ueber, anzeigename) {
      const id = ich(); uuidOk(ueber);
      if (ueber === id) throw new BackendFehler("ungueltig", "Du kannst dich nicht selbst blockieren.");
      try { await rest("POST", "blockiert", { body: { von: id, an: ueber }, kopf: { Prefer: "return=minimal" } }); }
      catch (e) { if (!(e instanceof BackendFehler && e.status === 409)) throw e; }
      if (anzeigename) { const n = namenLesen(); n[ueber] = text(anzeigename, 40); zwischenSchreiben("blockiertNamen", n); }
      zwischenLeeren("matches");
      return true;
    }
    async function blockadeAufheben(ueber) {
      const id = ich(); uuidOk(ueber);
      await rest("DELETE", "blockiert", { query: { von: "eq." + id, an: "eq." + ueber } });
      const n = namenLesen(); delete n[ueber]; zwischenSchreiben("blockiertNamen", n);
      zwischenLeeren("matches");
      return true;
    }
    async function blockierte() {
      ich();
      const rows = await rest("GET", "blockiert", { query: { select: "an,erstellt", order: "erstellt.desc" } });
      const n = namenLesen();
      return (Array.isArray(rows) ? rows : []).map((r) => ({ an: r.an, erstellt: r.erstellt, name: n[r.an] || null }));
    }
    // Erst die Fotos (das Schema darf den Speicher nicht anfassen), dann das Konto. Scheitert das Konto, bleibt die Sitzung.
    // Was lokal auf dem Gerät liegt, fasst diese Funktion nicht an: das entscheidet die Oberfläche mit einer eigenen Frage.
    async function kontoLoeschen() {
      const id = ich();
      livesSchliessen();
      const dateien = await anfrage("POST", "/storage/v1/object/list/fotos", { body: { prefix: id, limit: 100, offset: 0 } });
      const namen = (Array.isArray(dateien) ? dateien : []).map((f) => `${id}/${f.name}`).filter((p) => FOTO_PFAD.test(p));
      if (namen.length) await anfrage("DELETE", "/storage/v1/object/fotos", { body: { prefixes: namen } });
      await rpc("konto_loeschen");
      zwischenLeeren(); fotoMerker.clear();
      sitzungSetzen(null);
      return true;
    }

    // Meine Daten herunterladen (schema-017): das Dokument kommt fertig vom Server, die App legt nichts dazu und speichert nichts.
    // Fehlt die Datei auf dem Server (404), sagt sie ehrlich, dass es noch nicht geht.
    async function meineDaten() {
      ich();
      let d;
      try { d = await rpc("meine_daten"); }
      catch (e) { if (nichtDa(e)) throw new BackendFehler("ungueltig", "Das geht noch nicht.", 404); throw e; }
      if (!d || typeof d !== "object" || Array.isArray(d)) throw new BackendFehler("ungueltig", "Die Daten sind nicht lesbar angekommen.");
      return d;
    }

    // roodle plus (schema-008, backend/functions/kauf-pruefen; Vorgang 2026-12-13-1725). kaufPruefen schickt nur die von Apple signierte
    // Transaktion; das Konto kennt der Server aus der Anmeldung. Die Antwort ist eines von fünf Wörtern, alles andere gilt als Fehler.
    // hatPlus fragt hat_plus(): nur ein echtes true heißt ja. Beides schreibt nichts in den Speicher des Geräts, auch nicht in den
    // Zwischenstand, damit ohne Verbindung nie eine frühere Antwort gilt.
    async function kaufPruefen(jws) {
      ich();
      if (typeof jws !== "string" || jws.length > PLUS_JWS_MAX || !/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(jws))
        throw new BackendFehler("ungueltig", "Der Kauf ist nicht lesbar.");
      const d = await anfrage("POST", "/functions/v1/kauf-pruefen", { body: { jws } });
      const e = d && d.ergebnis;
      if (!PLUS_ERGEBNISSE.includes(e)) throw new BackendFehler("server", "Die Antwort des Servers war unvollständig.");
      return e;
    }
    async function hatPlus() {
      ich();
      return (await rpc("hat_plus")) === true;
    }

    return {
      konfiguriert: true,
      angemeldet: () => !!sitzung,
      mitPasswort,
      orteAn,
      nutzer: () => (sitzung ? { ...sitzung.nutzer } : null),
      status: () => verbindung,
      beiStatus(f) { hoerer.add(f); return () => hoerer.delete(f); },
      abgelaufen: () => (abgelaufen ? { ...abgelaufen } : null),
      // Gesperrt (schema-021): nur bis zum Neuladen gemerkt, nie im Speicher. Die Zuhörer von beiAblauf hören auch die Sperre.
      gesperrt: () => gesperrt,
      beiAblauf(f) { ablaufHoerer.add(f); return () => ablaufHoerer.delete(f); },
      // „Ohne Konto weiter“: die Meldung verschwindet, die Reiter sind wieder leer wie ohne Anmeldung.
      ablaufVergessen() { abgelaufen = null; gesperrt = false; if (speicher) speicher.removeItem(ABLAUF_KEY); },
      linkAnfordern, codePruefen, passwortVergessen, istPruefAdresse, passwortAnmelden, passwortAendern, emailAendern, sitzungAusAdresse, abmelden,
      profilSpeichern, eigenesProfil, pauseLesen, pauseSetzen, hundeLesen, hundeAbgleichen, hundeHochschreiben, stadtOffen, alleStaedteOffen, stadtStand, fotoLaden, fotoWartet, fotoAusgeblendet,
      entdecken, nochSichtbar, wuffen, grussMoeglich, matchGruesse, wuffZurueckholen, anzahlWuffs, ueberspringen, uebersprungen, uebersprungenLeeren,
      matches, nachrichten, senden, nachrichtKennung, chatBesteht, matchBeendenMoeglich, matchBeenden, live, gelesenSetzen, gelesenBis,
      vormerkungen, vormerken, vormerkungZuruecknehmen,
      runden, rundeSpeichern, rundeLoeschen,
      ortZahl, einchecken, auschecken, meinCheckin, gefahren, gefahrMelden, gefahrHinweis, gefahrZurueckziehen,
      gassiLesen, gassiAnkuendigen, gassiAbsagen, gassiDazu, gassiMelden, gassiSperren, gassiAnzahl, berlinMinute,
      treffLesen, treffAnlegen, treffLoeschen, treffZusage, treffTeilnehmende, treffNachrichten, treffSchreiben, treffNachrichtMelden,
      melden, nachrichtMelden, grussMelden, blockieren, blockadeAufheben, blockierte, kontoLoeschen, meineDaten,
      kaufPruefen, hatPlus,
    };
  }

  // Wie lange Link und Code aus der Anmelde-Mail gelten. Das legt Supabase fest (Authentication, Sign In / Providers, Email,
  // "Email OTP Expiration", Standard 3600 Sekunden), nicht dieser Code: wer dort etwas anderes einstellt, ändert diese Zeile mit.
  const ANMELDE_GUELTIG = "1 Stunde";
  // roodle plus: die fünf Antworten von kauf-pruefen (gleich ERGEBNISSE in backend/functions/kauf-pruefen/regeln.mjs) und die Länge einer JWS.
  // anderes-konto (Vorgang 2026-12-20-0808): der Kauf trägt die Kennung eines anderen roodle-Kontos; dieselbe Ablehnung wie abgelehnt, nur benannt.
  const PLUS_ERGEBNISSE = ["bestaetigt", "abgelehnt", "abgelaufen", "erstattet", "anderes-konto"];
  const PLUS_JWS_MAX = 20000;

  const api = { erzeuge, BackendFehler, ANMELDE_GUELTIG, profilZuZeile, profilAbweichung, profilProbleme, zeileZuProfil, schluesselErlaubt, urlErlaubt,
    hundeAbgleich, hundZuZeile, HUNDE_MAX, HUND_SPALTEN, RUNDE_NAME_MAX, RUNDE_PUNKTE_MAX, RUNDEN_MAX, runde5,
    ORT_SCHLUESSEL, CHECKIN_ARTEN, CHECKIN_HUNDE_MAX, GEFAHR_ARTEN, GEFAHR_TAGE, GEFAHR_STELLE_MAX, GEFAHR_TEXT_MAX, gefahrGueltig,
    MELDEGRUENDE, STADT_SCHLUESSEL, PROFIL_SPALTEN, ERLAUBT, GRUSS_MAX, grussBereinigt, SITZUNG_KEY, ZWISCHEN_KEY, ABLAUF_KEY, MAX_ENTDECKEN, PLUS_ERGEBNISSE,
    textErlaubt, wortfilterNorm, WORTFILTER_SATZ, WORTFILTER_GRUPPEN, WORTFILTER_MELDUNG, PROFIL_TEXTE,
    TREFF_TITEL_MAX, TREFF_ORT_MAX, TREFF_TEXT_MAX, TREFF_STAENDE, TREFF_ANLEGEN_GRENZE_SATZ, TREFF_NACHRICHT_GRENZE_SATZ,
    NETZ_FRIST_MS, FOTO_FRIST_MS, NETZ_FRIST_SATZ, ECHTZEIT_HERZ_MS, ECHTZEIT_ANLAUF_MS, ECHTZEIT_ANLAUF_MAX_MS, ECHTZEIT_OHNE_ANTWORT };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else wurzel.ROODLE_BACKEND = api;
})(typeof window !== "undefined" ? window : globalThis);
