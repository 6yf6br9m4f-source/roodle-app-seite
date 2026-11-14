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
  // Spontan und Treffs (schema-015, hinter SPONTAN_KONTO_SICHTBAR in app.js): nur eine Gassirunde der eigenen Stadt und ein Zeitfenster heute.
  const SPONTAN_ARTEN = ["spontan", "treff"];
  const SPONTAN_ORT = /^runde:[a-z0-9-]{2,60}$/;
  // Dogwalker mit Konto (schema-016, hinter DOGWALKER_KONTO_SICHTBAR in app.js): Grenzen wie in der Tabelle dw_profil.
  const DW_NAME_MAX = 30, DW_BIO_MAX = 200;
  const DW_TAGE = ["mo", "di", "mi", "do", "fr", "sa", "so"];
  const DW_ZEITEN = ["frueh", "vormittag", "mittag", "nachmittag", "abend", "flexibel"];
  // Heutiger Tag (JJJJ-MM-TT) und Minute seit Mitternacht in Deutschland, wie der Server sie rechnet.
  function berlinJetzt(ms) {
    const t = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
    return { tag: `${t.year}-${t.month}-${t.day}`, minute: Number(t.hour) * 60 + Number(t.minute) };
  }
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

  // ---------- Gassirunden aufzeichnen, freigeben, bewerten; Einkehrorte (schema-014, hinter AUFZEICHNEN_SICHTBAR in app.js) ----------
  // Grenzen wie in backend/schema-014-geteilte-runden.sql; eine Prüfung vergleicht sie.
  const BEWERTUNG_MIN = 3, SATZ_MAX = 280, GETEILTE_MAX = 20, EINKEHR_NAME_MAX = 60, EINKEHR_HINWEIS_MAX = 140, EINKEHR_MAX = 5;
  const EINKEHR_ARTEN = ["biergarten", "cafe", "hundewasser", "kiosk", "restaurant", "sonstiges"];
  // Beim Freigeben fallen Anfang und Ende der Strecke weg: Alles, was weniger als 200 Meter (Luftlinie) vom echten Start oder vom echten Ende
  // liegt. Der Puffer von 10 Metern deckt das Runden auf fünf Nachkommastellen ab. Bleibt weniger als 300 Meter übrig, wird nicht geteilt.
  const KUERZEN_M = 200, KUERZEN_PUFFER_M = 10, TEILEN_MIN_M = 300;
  // Aufnahme: Messpunkte mit Genauigkeit über 40 Meter und Sprünge über 12 Meter pro Sekunde (schneller läuft kein Hund mit) zählen nicht.
  const AUFNAHME_GENAU_M = 40, AUFNAHME_TEMPO_MS = 12, AUFNAHME_SCHRITT_M = 5, AUFNAHME_ROH_MAX = 6000;
  const abstandM = (p, q) => {
    const rad = Math.PI / 180, dLa = (q[0] - p[0]) * rad, dLo = (q[1] - p[1]) * rad;
    const x = Math.sin(dLa / 2) ** 2 + Math.cos(p[0] * rad) * Math.cos(q[0] * rad) * Math.sin(dLo / 2) ** 2;
    return 2 * 6371000 * Math.asin(Math.min(1, Math.sqrt(x)));
  };
  const laengeM = (p) => { let s = 0; for (let i = 1; i < p.length; i++) s += abstandM(p[i - 1], p[i]); return s; };
  // Rohe Messpunkte { lat, lon, genau, t } zu einer Strecke [[Breite, Länge], …]. Unbrauchbares fällt weg, Anfang und Ende bleiben.
  function aufnahmeBereinigen(roh) {
    const aus = []; let letzteZeit = null;
    for (const m of (Array.isArray(roh) ? roh : []).slice(-AUFNAHME_ROH_MAX)) {
      if (!m || !Number.isFinite(m.lat) || !Number.isFinite(m.lon) || Math.abs(m.lat) > 90 || Math.abs(m.lon) > 180) continue;
      if (Number.isFinite(m.genau) && m.genau > AUFNAHME_GENAU_M) continue;
      const p = [m.lat, m.lon];
      if (aus.length) {
        const d = abstandM(aus[aus.length - 1], p), dt = Number.isFinite(m.t) && letzteZeit !== null ? (m.t - letzteZeit) / 1000 : null;
        if (d < AUFNAHME_SCHRITT_M) continue;
        if (dt !== null && (dt <= 0 || d / dt > AUFNAHME_TEMPO_MS)) continue;
      }
      aus.push(p); letzteZeit = Number.isFinite(m.t) ? m.t : null;
    }
    return aus;
  }
  // Douglas-Peucker ohne Rekursion: Punkte, die weniger als toleranzM von der Verbindung ihrer Nachbarn abweichen, fallen weg.
  function vereinfachen(p, toleranzM = 4) {
    if (!Array.isArray(p) || p.length < 3) return Array.isArray(p) ? p.slice() : [];
    const f = Math.cos(p[0][0] * Math.PI / 180), m = 111320;
    const xy = p.map((q) => [q[1] * f * m, q[0] * m]);
    const behalten = new Uint8Array(p.length); behalten[0] = behalten[p.length - 1] = 1;
    const stapel = [[0, p.length - 1]];
    while (stapel.length) {
      const [a, b] = stapel.pop();
      let maxD = -1, maxI = -1;
      const [ax, ay] = xy[a], [bx, by] = xy[b], dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
      for (let i = a + 1; i < b; i++) {
        const t = l2 ? Math.max(0, Math.min(1, ((xy[i][0] - ax) * dx + (xy[i][1] - ay) * dy) / l2)) : 0;
        const d = Math.hypot(xy[i][0] - (ax + t * dx), xy[i][1] - (ay + t * dy));
        if (d > maxD) { maxD = d; maxI = i; }
      }
      if (maxI >= 0 && maxD > toleranzM) { behalten[maxI] = 1; stapel.push([a, maxI], [maxI, b]); }
    }
    return p.filter((_, i) => behalten[i]);
  }
  // Das Kürzen vor dem Freigeben. Gibt { punkte } oder { grund } zurück ("zu_kurz"), nie eine Strecke mit echtem Start oder Ende.
  // Geschnitten wird genau auf der Strecke, bei KUERZEN_M plus Puffer Luftlinie vom echten Start und vom echten Ende, auch wenn dort kein
  // Wegpunkt liegt (eine vereinfachte Gerade hat nur zwei Punkte).
  function freigabeKuerzen(p) {
    if (!Array.isArray(p) || p.length < 2) return { grund: "zu_kurz" };
    const start = p[0], ende = p[p.length - 1], grenze = KUERZEN_M + KUERZEN_PUFFER_M;
    let a = 0, b = p.length - 1;
    while (a < p.length && abstandM(p[a], start) < grenze) a++;
    while (b >= 0 && abstandM(p[b], ende) < grenze) b--;
    if (a >= p.length || b < 0 || a > b + 1) return { grund: "zu_kurz" };
    const punktAn = (von, nach, t) => [von[0] + (nach[0] - von[0]) * t, von[1] + (nach[1] - von[1]) * t];
    // Der Bruchteil t auf von→nach, an dem der Abstand zu "mitte" die Grenze kreuzt (von und nach liegen auf verschiedenen Seiten).
    const kreuz = (von, nach, mitte) => {
      const innen = abstandM(von, mitte) < grenze;
      let lo = 0, hi = 1;
      for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if ((abstandM(punktAn(von, nach, m), mitte) < grenze) === innen) lo = m; else hi = m; }
      return (lo + hi) / 2;
    };
    let rest;
    if (a <= b) rest = [punktAn(p[a - 1], p[a], kreuz(p[a - 1], p[a], start)), ...p.slice(a, b + 1), punktAn(p[b], p[b + 1], kreuz(p[b], p[b + 1], ende))];
    else {
      // Beide Schnitte liegen auf demselben Stück zwischen p[b] und p[b + 1].
      const ts = kreuz(p[b], p[b + 1], start), te = kreuz(p[b], p[b + 1], ende);
      if (!(ts < te)) return { grund: "zu_kurz" };
      rest = [punktAn(p[b], p[b + 1], ts), punktAn(p[b], p[b + 1], te)];
    }
    if (rest.length < 2 || laengeM(rest) < TEILEN_MIN_M) return { grund: "zu_kurz" };
    return { punkte: rest };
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

  // Die Spalten von weitere_hunde (schema-011), die die App liest.
  const HUND_SPALTEN = ["id", "name", "rasse", "alter_jahre", "groesse", "energie", "geschlecht", "kastriert", "spiel", "vertraeglich",
    "bio", "spiel_frei", "aktiv", "geaendert"];

  class BackendFehler extends Error {
    // art: offline, abgemeldet, abgelehnt, ungueltig, zu_oft, server, nicht_konfiguriert
    constructor(art, text, status) { super(text); this.name = "BackendFehler"; this.art = art; this.status = status || 0; }
  }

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
      hund_alter: Number.isFinite(hundAlter) ? Math.min(30, Math.max(0, Math.round(hundAlter))) : null,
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
      alter_jahre: Number.isFinite(a) ? Math.min(30, Math.max(0, Math.round(a))) : null,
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
          && s.nutzer && UUID.test(s.nutzer.id)) return { access: s.access, refresh: s.refresh, ablauf: s.ablauf, nutzer: { id: s.nutzer.id, email: String(s.nutzer.email || "") } };
      } catch { /* kaputter Eintrag zählt als keine Sitzung */ }
      return null;
    }
    function sitzungSetzen(s) {
      sitzung = s;
      if (speicher) { if (s) speicher.setItem(SITZUNG_KEY, JSON.stringify(s)); else speicher.removeItem(SITZUNG_KEY); }
      abgelaufen = null;
      if (speicher) speicher.removeItem(ABLAUF_KEY);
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
      let r;
      try { r = await holen(url + pfad + q, { method: methode, headers: k, body }); }
      catch { statusSetzen("offline"); throw new BackendFehler("offline", "Keine Verbindung."); }
      statusSetzen("online");
      if (a.antwort === "bytes" && r.ok) return { status: r.status, ok: true, daten: new Uint8Array(await r.arrayBuffer()) };
      return { status: r.status, ok: r.ok, daten: await jsonSicher(r) };
    }
    function fehlerAus(r) {
      const d = r.daten || {};
      const meldung = String(d.message || d.msg || d.error_description || d.error || "Das hat nicht geklappt.").slice(0, 200);
      if (r.status === 401) return new BackendFehler("abgemeldet", "Bitte melde dich neu an.", 401);
      if (r.status === 403) return new BackendFehler("abgelehnt", "Das ist nicht erlaubt.", 403);
      if (r.status === 429) return new BackendFehler("zu_oft", "Zu viele Versuche, bitte warte kurz.", 429);
      if (r.status === 400 || r.status === 404 || r.status === 409 || r.status === 422) return new BackendFehler("ungueltig", meldung, r.status);
      return new BackendFehler("server", "Der Server hat gerade ein Problem.", r.status);
    }
    let erneuernLaeuft = null;
    function erneuern() {
      if (!sitzung) return Promise.reject(new BackendFehler("abgemeldet", "Bitte melde dich an.", 401));
      if (erneuernLaeuft) return erneuernLaeuft;
      erneuernLaeuft = (async () => {
        try {
          const r = await roh("POST", "/auth/v1/token", { query: { grant_type: "refresh_token" }, body: { refresh_token: sitzung.refresh }, token: anonKey });
          if (!r.ok) {
            if (r.status === 400 || r.status === 401) { ablaufen(); throw new BackendFehler("abgemeldet", "Bitte melde dich neu an.", 401); }
            throw fehlerAus(r);
          }
          sitzungSetzen(sitzungAus(r.daten));
          tokenHoerer.forEach((f) => { try { f(sitzung.access); } catch { /* egal */ } });
        } finally { erneuernLaeuft = null; }
      })();
      return erneuernLaeuft;
    }
    const tokenHoerer = new Set();
    function sitzungAus(d) {
      const nutzer = d && d.user;
      if (!d || typeof d.access_token !== "string" || typeof d.refresh_token !== "string" || !nutzer || !UUID.test(nutzer.id))
        throw new BackendFehler("server", "Die Antwort des Servers war unvollständig.");
      return { access: d.access_token, refresh: d.refresh_token, ablauf: jetzt() + (Number(d.expires_in) || 3600) * 1000, nutzer: { id: nutzer.id, email: String(nutzer.email || "") } };
    }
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

    // ---------- Anmeldung ----------
    const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;
    async function linkAnfordern(email, rueckkehr) {
      const adresse = text(email, 254).toLowerCase();
      if (!EMAIL.test(adresse)) throw new BackendFehler("ungueltig", "Das sieht nicht nach einer E-Mail-Adresse aus.");
      const r = await roh("POST", "/auth/v1/otp", { query: rueckkehr ? { redirect_to: rueckkehr } : undefined, body: { email: adresse, create_user: true }, token: anonKey });
      if (!r.ok) throw fehlerAus(r);
      return true;
    }
    // Der Code aus derselben Mail (sechs Ziffern): der Weg für die iPhone-App, die keinen Link der Webseite öffnen kann.
    async function codePruefen(email, code) {
      const adresse = text(email, 254).toLowerCase();
      const ziffern = String(code || "").replace(/\s/g, "");
      if (!EMAIL.test(adresse) || !/^\d{6,8}$/.test(ziffern)) throw new BackendFehler("ungueltig", "Der Code besteht aus den Ziffern aus der Mail.");
      const r = await roh("POST", "/auth/v1/verify", { body: { type: "email", email: adresse, token: ziffern }, token: anonKey });
      if (!r.ok) throw r.status === 429 ? fehlerAus(r) : new BackendFehler("ungueltig", "Der Code stimmt nicht oder ist abgelaufen. Fordere einen neuen an.", r.status);
      sitzungSetzen(sitzungAus(r.daten));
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
      if (!r.ok) throw r.status === 429 ? fehlerAus(r) : new BackendFehler("ungueltig", "Das Passwort stimmt nicht.", r.status);
      sitzungSetzen(sitzungAus(r.daten));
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
      if (p.get("error") || p.get("error_code")) throw new BackendFehler("ungueltig", `Der Link ist abgelaufen oder schon benutzt. Er gilt ${ANMELDE_GUELTIG} und nur einmal. Fordere einen neuen an.`);
      const access = p.get("access_token"), refresh = p.get("refresh_token");
      if (!access || !refresh) return false;
      const r = await roh("GET", "/auth/v1/user", { token: access });
      if (!r.ok) throw new BackendFehler("ungueltig", `Der Link ist abgelaufen oder schon benutzt. Er gilt ${ANMELDE_GUELTIG} und nur einmal. Fordere einen neuen an.`, r.status);
      sitzungSetzen(sitzungAus({ access_token: access, refresh_token: refresh, expires_in: p.get("expires_in"), user: r.daten }));
      return true;
    }
    async function abmelden() {
      livesSchliessen();
      if (sitzung) { try { await roh("POST", "/auth/v1/logout", {}); } catch { /* offline abmelden geht trotzdem: lokal ist es sofort getan */ } }
      zwischenLeeren(); fotoMerker.clear();
      sitzungSetzen(null);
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
      const d = bytesAusDataUrl(dataUrl);
      if (!d) throw new BackendFehler("ungueltig", "Das Foto ist kein Bild in einer erlaubten Größe.");
      if (fotoPruefungAn()) {
        const pfad = `${id}/${name.replace(/\.jpg$/, "")}-${fingerabdruck(d.bytes)}.jpg`;
        if (!FOTO_PFAD.test(pfad)) throw new BackendFehler("ungueltig", "Der Name des Fotos ist nicht erlaubt.");
        try { await anfrage("POST", "/storage/v1/object/fotos/" + pfad, { bytes: d.bytes, typ: d.typ }); }
        catch (e) { if (!(e instanceof BackendFehler && (e.status === 409 || (e.status === 400 && /exists|duplicate/i.test(e.message))))) throw e; }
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
      // Erst beide Fotos, dann die Zeile: Die Zeile zeigt nie auf ein Foto, das nicht oben liegt. Scheitert ein Schritt, kommen überschriebene
      // Fotos zurück (ohne Fotoprüfung, siehe altesFoto). Gelingt das nicht (die Verbindung riss mittendrin), trägt der Fehler fotoSchonNeu.
      const zurueck = fotoPruefungAn() ? null : [];
      try {
        z.hund_foto = p.hundFoto ? await fotoHochladen(p.hundFoto, "hund.jpg", zurueck) : null;
        z.foto = p.foto ? await fotoHochladen(p.foto, "mensch.jpg", zurueck) : null;
        const rows = await rest("POST", "profile", { query: { on_conflict: "id" }, body: z, kopf: { Prefer: "resolution=merge-duplicates,return=representation" } });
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
        const rows = await rest("GET", "profile", { query: { id: "eq." + id, select: PROFIL_SPALTEN.join(",") } });
        return Array.isArray(rows) && rows[0] ? rows[0] : null;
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
      const rows = await rest("PATCH", "profile", { query: { id: "eq." + id }, body: { pausiert: an }, kopf: { Prefer: "return=representation" } });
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

    // ---------- Entdecken und Wuff ----------
    async function entdecken(stadt) {
      const id = ich();
      if (!(await stadtOffen(stadt))) return { offen: false, profile: [] };
      const [meine, matches] = await Promise.all([
        rest("GET", "wuff", { query: { von: "eq." + id, select: "an" } }),
        rest("GET", "match", { query: { select: "a,b" } }),
      ]);
      const schon = new Set([id]);
      (meine || []).forEach((w) => schon.add(uuidOk(w.an)));
      (matches || []).forEach((m) => { schon.add(uuidOk(m.a)); schon.add(uuidOk(m.b)); });
      uebersprungen().forEach((x) => schon.add(x));
      const query = { stadt: "eq." + stadt, sichtbar: "eq.true", select: PROFIL_SPALTEN.join(","), order: "erstellt.desc", limit: String(MAX_ENTDECKEN) };
      query.id = "not.in.(" + [...schon].join(",") + ")";
      const profile = await rest("GET", "profile", { query });
      return { offen: true, profile: Array.isArray(profile) ? profile.slice(0, MAX_ENTDECKEN) : [] };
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
        const ps = await rest("GET", "profile", { query: { id: "in.(" + andere.map(uuidOk).join(",") + ")", select: PROFIL_SPALTEN.join(",") } });
        const nachId = new Map((ps || []).map((p) => [p.id, p]));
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
    async function senden(matchId, nachricht) {
      const id = ich(); uuidOk(matchId);
      const t = String(nachricht == null ? "" : nachricht).trim();
      if (!t) throw new BackendFehler("ungueltig", "Die Nachricht ist leer.");
      if (t.length > 2000) throw new BackendFehler("ungueltig", "Die Nachricht ist zu lang (höchstens 2000 Zeichen).");
      const rows = await rest("POST", "nachricht", { body: { match_id: matchId, von: id, text: t }, kopf: { Prefer: "return=representation" } });
      zwischenLeeren("nachrichten:" + matchId);
      return Array.isArray(rows) ? rows[0] : rows;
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
    function live(bei) {
      if (!WS) throw new BackendFehler("nicht_konfiguriert", "Kein WebSocket in dieser Umgebung.");
      ich();
      const thema = "realtime:roodle";
      let ws = null, zu = false, versuch = 0, herz = null, timer = null, nr = 0;
      const schicken = (m) => { try { ws.send(JSON.stringify(m)); } catch { /* Verbindung weg: onclose kümmert sich */ } };
      const tokenNeu = (t) => schicken({ topic: thema, event: "access_token", payload: { access_token: t }, ref: String(++nr) });
      function wiederVersuchen() {
        versuch++;
        timer = zeit.setTimeout(verbinden, Math.min(30000, 1000 * 2 ** Math.min(versuch, 5)));
      }
      function verbinden() {
        if (zu || !sitzung) return;
        try { ws = new WS(url.replace(/^http/, "ws") + "/realtime/v1/websocket?apikey=" + encodeURIComponent(anonKey) + "&vsn=1.0.0"); }
        catch { wiederVersuchen(); return; }
        ws.onopen = () => {
          versuch = 0;
          schicken({ topic: thema, event: "phx_join", ref: String(++nr), payload: {
            config: { broadcast: { ack: false, self: false }, presence: { key: "" }, postgres_changes: [
              { event: "INSERT", schema: "public", table: "nachricht" }, { event: "INSERT", schema: "public", table: "match" }] },
            access_token: sitzung.access } });
          herz = zeit.setInterval(() => schicken({ topic: "phoenix", event: "heartbeat", payload: {}, ref: String(++nr) }), 25000);
        };
        ws.onmessage = (e) => {
          let m; try { m = JSON.parse(e.data); } catch { return; }
          if (m.event === "phx_reply" && m.topic === thema) bei({ art: "status", online: !!(m.payload && m.payload.status === "ok") });
          if (m.event === "postgres_changes" && m.payload && m.payload.data && m.payload.data.type === "INSERT" && m.payload.data.record) {
            const d = m.payload.data;
            if (d.table === "nachricht") bei({ art: "nachricht", nachricht: d.record });
            if (d.table === "match") bei({ art: "match", match: d.record });
          }
        };
        ws.onclose = () => {
          if (herz) { zeit.clearInterval(herz); herz = null; }
          if (zu) return;
          bei({ art: "status", online: false });
          wiederVersuchen();
        };
        ws.onerror = () => { /* onclose folgt */ };
      }
      tokenHoerer.add(tokenNeu);
      const handle = { schliessen() {
        zu = true; tokenHoerer.delete(tokenNeu); lives.delete(handle);
        if (timer) zeit.clearTimeout(timer);
        if (herz) zeit.clearInterval(herz);
        try { if (ws) ws.close(); } catch { /* schon zu */ }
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
    const ortOk = (ort) => {
      if (!ORT_SCHLUESSEL.test(String(ort))) throw new BackendFehler("ungueltig", "Das ist kein Ort der App.");
      return String(ort);
    };
    async function ortZahl(ort) {
      ich(); ortOk(ort);
      const r = await rpc("ort_zahl", { p_ort: ort });
      const z = Array.isArray(r) ? r[0] : r;
      const ok = (v) => Number.isInteger(v) && v >= 0 && v <= 100000;
      if (!z || !ok(z.da) || !ok(z.unterwegs)) throw new BackendFehler("server", "Die Antwort des Servers war unvollständig.");
      return { da: z.da, unterwegs: z.unterwegs };
    }
    async function einchecken(ort, art, hunde) {
      ich(); ortOk(ort);
      if (!CHECKIN_ARTEN.includes(art)) throw new BackendFehler("ungueltig", "Bitte wähl, ob du da bist oder unterwegs.");
      if (!Number.isInteger(hunde) || hunde < 1 || hunde > CHECKIN_HUNDE_MAX) throw new BackendFehler("ungueltig", `Bitte gib 1 bis ${CHECKIN_HUNDE_MAX} Hunde an.`);
      const bis = await rpc("ort_einchecken", { p_ort: ort, p_art: art, p_hunde: hunde });
      return { ort, art, hunde, bis: typeof bis === "string" && Number.isFinite(Date.parse(bis)) ? bis : null };
    }
    async function auschecken() { ich(); await rpc("ort_auschecken"); return true; }
    // Der eigene, noch laufende Eintrag oder null.
    async function meinCheckin() {
      ich();
      const r = await rpc("ort_mein_checkin");
      const z = Array.isArray(r) ? r[0] : null;
      if (!z || !ORT_SCHLUESSEL.test(String(z.ort)) || !CHECKIN_ARTEN.includes(z.art) || !Number.isInteger(z.hunde) || !Number.isFinite(Date.parse(z.bis)) || Date.parse(z.bis) <= jetzt()) return null;
      return { ort: z.ort, art: z.art, hunde: z.hunde, bis: z.bis };
    }
    async function gefahren(ort) {
      ich(); ortOk(ort);
      const r = await rpc("gefahren_lesen", { p_ort: ort });
      return (Array.isArray(r) ? r : []).filter((g) => gefahrGueltig(g, jetzt())).map((g) => ({
        id: g.id, art: g.art, stelle: text(g.stelle, GEFAHR_STELLE_MAX), text: text(g.text, GEFAHR_TEXT_MAX),
        erstellt: g.erstellt, bis: g.bis, weg: Number(g.weg) || 0, falsch: Number(g.falsch) || 0, meine: g.meine === true,
        meinHinweis: g.mein_hinweis === "weg" || g.mein_hinweis === "falsch" ? g.mein_hinweis : null,
      }));
    }
    async function gefahrMelden(ort, art, stelle, freitext) {
      ich(); ortOk(ort);
      if (!GEFAHR_ARTEN.includes(art)) throw new BackendFehler("ungueltig", "Bitte wähl eine Art.");
      const s = text(stelle, 1000).replace(/\s+/g, " "), t = text(freitext, 1000).replace(/\s+/g, " ");
      if (s.length > GEFAHR_STELLE_MAX) throw new BackendFehler("ungueltig", `Die Stelle darf höchstens ${GEFAHR_STELLE_MAX} Zeichen haben.`);
      if (t.length > GEFAHR_TEXT_MAX) throw new BackendFehler("ungueltig", `Der Text darf höchstens ${GEFAHR_TEXT_MAX} Zeichen haben.`);
      const id = await rpc("gefahr_melden", { p_ort: ort, p_art: art, p_stelle: s, p_text: t });
      if (!UUID.test(String(id))) throw new BackendFehler("server", "Die Antwort des Servers war unvollständig.");
      return id;
    }
    async function gefahrHinweis(id, art) {
      ich(); uuidOk(id);
      if (art !== "weg" && art !== "falsch") throw new BackendFehler("ungueltig", "Bitte wähl einen Hinweis.");
      await rpc("gefahr_hinweis_setzen", { p_id: id, p_art: art });
      return true;
    }
    async function gefahrZurueckziehen(id) { ich(); uuidOk(id); await rpc("gefahr_zurueckziehen", { p_id: id }); return true; }

    // ---------- Eigene Gassirunden (schema-013) ----------
    // Fehlt die Tabelle, antwortet die Datenbank beim Lesen mit 404 oder 400; dann ist tabelle false und die App zeigt nichts davon.
    // Gespeichert wird nur Name und Strecke. Dass nur plus anlegen darf, entscheidet der Server (403); die App sagt es dann ehrlich.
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
        if (e instanceof BackendFehler && e.status === 403) throw new BackendFehler("abgelehnt", `Speichern geht nur mit ${typeof MARKE !== "undefined" ? MARKE : "roodle"} plus und bis zu ${RUNDEN_MAX} Runden.`, 403);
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

    // ---------- Geteilte Runden, Bewertungen, Einkehrorte (schema-014) ----------
    // Alles läuft über Funktionen des Servers; keine liefert die Kennung eines Kontos. Fehlt die Datei auf dem Server (Antwort 404),
    // ist funktion false und die App zeigt nichts davon. Eine unfreigegebene Aufnahme erreicht diese Datei nie: nur rundeTeilen sendet
    // eine Strecke, und sie kürzt Anfang und Ende selbst, bevor etwas hinausgeht.
    const nichtDa = (e) => e instanceof BackendFehler && e.status === 404;
    const sternOk = (n) => Number.isInteger(n) && n >= 1 && n <= 5;
    const nameBereinigt = (n, max, leer) => {
      const t = text(String(n == null ? "" : n).replace(/\s+/g, " "), 1000);
      if (!t) throw new BackendFehler("ungueltig", leer);
      if (t.length > max) throw new BackendFehler("ungueltig", `Höchstens ${max} Zeichen.`);
      return t;
    };
    async function geteilteRunden(stadt) {
      ich(); stadtOk(stadt);
      let r;
      try { r = await rpc("runden_lesen", { p_stadt: stadt }); }
      catch (e) { if (nichtDa(e)) return { funktion: false, liste: [] }; throw e; }
      const liste = (Array.isArray(r) ? r : []).filter((z) => z && UUID.test(String(z.id))).map((z) => {
        const anzahl = Number.isInteger(z.anzahl) && z.anzahl >= 0 ? z.anzahl : 0, schnitt = Number(z.durchschnitt);
        return { id: z.id, name: text(z.name, RUNDE_NAME_MAX), punkte: runde5(z.punkte), angelegt: z.angelegt, meine: z.meine === true, anzahl,
          // Der Durchschnitt zählt erst ab BEWERTUNG_MIN Bewertungen, auch wenn der Server früher einen schickt.
          durchschnitt: anzahl >= BEWERTUNG_MIN && Number.isFinite(schnitt) && schnitt >= 1 && schnitt <= 5 ? schnitt : null,
          meineSterne: sternOk(z.meine_sterne) ? z.meine_sterne : null };
      }).filter((z) => z.name && z.punkte);
      return { funktion: true, liste };
    }
    // rohePunkte ist die Aufnahme mit echtem Start und Ende. Hinaus geht nur die gekürzte, gerundete Strecke.
    async function rundeTeilen(stadt, name, rohePunkte) {
      ich(); stadtOk(stadt);
      const n = nameBereinigt(name, RUNDE_NAME_MAX, "Bitte gib der Runde einen Namen.");
      const k = freigabeKuerzen(rohePunkte);
      if (!k.punkte) throw new BackendFehler("ungueltig", `Diese Runde ist zu kurz zum Teilen: Nach dem Kürzen von je ${KUERZEN_M} Metern an Anfang und Ende bleibt zu wenig Strecke.`);
      const p = runde5(k.punkte);
      if (!p) throw new BackendFehler("ungueltig", "Diese Runde hat keine gültige Strecke.");
      const id = await rpc("runde_teilen", { p_stadt: stadt, p_name: n, p_punkte: p });
      if (!UUID.test(String(id))) throw new BackendFehler("server", "Die Antwort des Servers war unvollständig.");
      return id;
    }
    async function rundeZurueckziehen(rid) { ich(); uuidOk(rid); await rpc("runde_zurueckziehen", { p_id: rid }); return true; }
    async function bewerten(rid, sterne, satz) {
      ich(); uuidOk(rid);
      if (!sternOk(sterne)) throw new BackendFehler("ungueltig", "Bitte wähl 1 bis 5 Sterne.");
      const s = text(String(satz == null ? "" : satz).replace(/\s+/g, " "), 1000);
      if (s.length > SATZ_MAX) throw new BackendFehler("ungueltig", `Der Satz darf höchstens ${SATZ_MAX} Zeichen haben.`);
      await rpc("runde_bewerten", { p_runde: rid, p_sterne: sterne, p_satz: s });
      return true;
    }
    async function bewertungZurueckziehen(rid) { ich(); uuidOk(rid); await rpc("bewertung_zurueckziehen", { p_runde: rid }); return true; }
    async function bewertungen(rid) {
      ich(); uuidOk(rid);
      const r = await rpc("bewertungen_lesen", { p_runde: rid });
      return (Array.isArray(r) ? r : []).filter((z) => z && UUID.test(String(z.id)) && sternOk(z.sterne))
        .map((z) => ({ id: z.id, sterne: z.sterne, satz: text(z.satz, SATZ_MAX), geaendert: z.geaendert, meine: z.meine === true })).filter((z) => z.satz);
    }
    async function einkehrEintragen(rid, name, art, hinweis, lat, lon) {
      ich(); uuidOk(rid);
      const n = nameBereinigt(name, EINKEHR_NAME_MAX, "Bitte gib dem Ort einen Namen.");
      if (!EINKEHR_ARTEN.includes(art)) throw new BackendFehler("ungueltig", "Bitte wähl eine Art.");
      const h = text(String(hinweis == null ? "" : hinweis).replace(/\s+/g, " "), 1000);
      if (h.length > EINKEHR_HINWEIS_MAX) throw new BackendFehler("ungueltig", `Der Hinweis darf höchstens ${EINKEHR_HINWEIS_MAX} Zeichen haben.`);
      if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) throw new BackendFehler("ungueltig", "Bitte wähl den Ort auf der Strecke.");
      const id = await rpc("einkehr_eintragen", { p_runde: rid, p_name: n, p_art: art, p_hinweis: h, p_lat: Math.round(lat * 1e5) / 1e5, p_lon: Math.round(lon * 1e5) / 1e5 });
      if (!UUID.test(String(id))) throw new BackendFehler("server", "Die Antwort des Servers war unvollständig.");
      return id;
    }
    async function einkehrZurueckziehen(eid) { ich(); uuidOk(eid); await rpc("einkehr_zurueckziehen", { p_id: eid }); return true; }
    async function einkehrLesen(rid) {
      ich(); uuidOk(rid);
      const r = await rpc("einkehr_lesen", { p_runde: rid });
      return (Array.isArray(r) ? r : []).filter((z) => z && UUID.test(String(z.id)) && EINKEHR_ARTEN.includes(z.art) && Number.isFinite(Number(z.lat)) && Number.isFinite(Number(z.lon))
        && Math.abs(Number(z.lat)) <= 90 && Math.abs(Number(z.lon)) <= 180)
        .map((z) => ({ id: z.id, name: text(z.name, EINKEHR_NAME_MAX), art: z.art, hinweis: text(z.hinweis, EINKEHR_HINWEIS_MAX), lat: Number(z.lat), lon: Number(z.lon), meine: z.meine === true }))
        .filter((z) => z.name);
    }
    // Fremde Beiträge melden und ihren Urheber sperren (Apple 1.2). Der Beitrag verschwindet für den Melder sofort; die Kennung des
    // Urhebers kennt die App nie, der Server legt die Blockade selbst an.
    const INHALT_ARTEN = ["runde", "bewertung", "einkehr"];
    async function inhaltMelden(art, iid, grund, freitext) {
      ich(); uuidOk(iid);
      if (!INHALT_ARTEN.includes(art)) throw new BackendFehler("ungueltig", "Das lässt sich nicht melden.");
      if (!MELDEGRUENDE.includes(grund)) throw new BackendFehler("ungueltig", "Bitte wähl einen Grund.");
      await rpc("inhalt_melden", { p_art: art, p_id: iid, p_grund: grund, p_text: text(freitext, 1000) });
      return true;
    }
    async function autorSperren(art, iid) {
      ich(); uuidOk(iid);
      if (!INHALT_ARTEN.includes(art)) throw new BackendFehler("ungueltig", "Das lässt sich nicht sperren.");
      const ok = await rpc("inhalt_autor_sperren", { p_art: art, p_id: iid });
      zwischenLeeren("matches");
      return ok === true;
    }

    // ---------- Spontan und Treffs (schema-015, hinter SPONTAN_KONTO_SICHTBAR in app.js) ----------
    // Ein Eintrag ist eine Gassirunde der eigenen Stadt, eine Art und ein Zeitfenster am heutigen Tag (Minuten seit Mitternacht, Zeit
    // Deutschland). Gelesen wird über Funktionen des Servers; was er liefert, prüft die App trotzdem: nur heutiger Tag, nur nicht abgelaufen.
    // Fehlt die Datei auf dem Server (Antwort 404), ist funktion false, und die App sagt ehrlich, dass es noch nicht geht.
    const spontanArtOk = (art) => { if (!SPONTAN_ARTEN.includes(art)) throw new BackendFehler("ungueltig", "Bitte wähl Spontan oder Treff."); return art; };
    const spontanZeit = () => berlinJetzt(jetzt());
    const spontanZeile = (z, jetztB) => !!z && SPONTAN_ARTEN.includes(z.art) && SPONTAN_ORT.test(String(z.ort)) && z.tag === jetztB.tag
      && Number.isInteger(z.beginn) && Number.isInteger(z.ende) && z.beginn >= 0 && z.ende <= 1439 && z.beginn < z.ende && z.ende > jetztB.minute;
    async function spontanMeine() {
      ich();
      try {
        const r = await rpc("spontan_meine");
        const jb = spontanZeit();
        return { funktion: true, liste: (Array.isArray(r) ? r : []).filter((z) => spontanZeile(z, jb)).map((z) => ({ art: z.art, ort: z.ort, beginn: z.beginn, ende: z.ende })) };
      } catch (e) { if (nichtDa(e)) return { funktion: false, liste: [] }; throw e; }
    }
    async function spontanLesen() {
      ich();
      try {
        const r = await rpc("spontan_lesen");
        const jb = spontanZeit();
        return { funktion: true, liste: (Array.isArray(r) ? r : []).filter((z) => spontanZeile(z, jb) && UUID.test(String(z && z.von)))
          .map((z) => ({ von: z.von, art: z.art, ort: z.ort, beginn: z.beginn, ende: z.ende })) };
      } catch (e) { if (nichtDa(e)) return { funktion: false, liste: [] }; throw e; }
    }
    // Beginn und Ende als Minuten seit Mitternacht; das Ende liegt nach dem Beginn und noch heute, und noch nicht hinter uns.
    async function spontanSetzen(art, ort, beginn, ende) {
      ich(); spontanArtOk(art);
      if (!SPONTAN_ORT.test(String(ort))) throw new BackendFehler("ungueltig", "Bitte wähl eine Gassirunde aus deiner Stadt.");
      if (!Number.isInteger(beginn) || !Number.isInteger(ende) || beginn < 0 || ende > 1439 || beginn >= ende) throw new BackendFehler("ungueltig", "Das Zeitfenster passt nicht: Es muss heute enden, nach dem Beginn.");
      if (ende <= spontanZeit().minute) throw new BackendFehler("ungueltig", "Das Zeitfenster ist schon vorbei.");
      try { await rpc("spontan_setzen", { p_art: art, p_ort: ort, p_beginn: beginn, p_ende: ende }); }
      catch (e) { if (nichtDa(e)) throw new BackendFehler("ungueltig", "Das geht noch nicht.", 404); throw e; }
      return true;
    }
    async function spontanZurueck(art) {
      ich(); spontanArtOk(art);
      try { await rpc("spontan_zurueck", { p_art: art }); }
      catch (e) { if (nichtDa(e)) throw new BackendFehler("ungueltig", "Das geht noch nicht.", 404); throw e; }
      return true;
    }

    // ---------- Dogwalker mit Konto (schema-016, hinter DOGWALKER_KONTO_SICHTBAR in app.js) ----------
    // Ein Dogwalker-Profil hat Name, Alter, Stadt, einen Satz, Tage, Zeiten und ein freiwilliges Foto, keinen Hund. Die Liste liefert der Server nur
    // Menschen mit Hundeprofil und nur aus deren Stadt; was er liefert, prüft die App trotzdem. Fehlt die Datei auf dem Server (Antwort 404),
    // ist funktion false, und die App verhält sich wie ohne Konto.
    const dwListeOk = (v, erlaubt) => (Array.isArray(v) ? erlaubt.filter((w) => v.includes(w)) : []);
    const dwZeile = (z) => !!z && typeof z.name === "string" && z.name.trim().length > 0 && z.name.length <= DW_NAME_MAX
      && typeof z.bio === "string" && z.bio.length <= DW_BIO_MAX && (z.foto == null || FOTO_PFAD.test(String(z.foto)));
    const dwKlar = (z) => ({ name: text(z.name, DW_NAME_MAX), bio: text(z.bio, DW_BIO_MAX), tage: dwListeOk(z.tage, DW_TAGE), zeiten: dwListeOk(z.zeiten, DW_ZEITEN), foto: z.foto || null });
    async function dogwalkerMein() {
      ich();
      try {
        const r = await rpc("dogwalker_meins");
        const z = Array.isArray(r) ? r[0] : null;
        if (!z || !dwZeile(z) || !STADT_SCHLUESSEL.test(String(z.stadt))) return { funktion: true, profil: null };
        return { funktion: true, profil: { ...dwKlar(z), stadt: z.stadt, alter: z.alter_jahre } };
      } catch (e) { if (nichtDa(e)) return { funktion: false, profil: null }; throw e; }
    }
    async function dogwalkerSpeichern(p) {
      ich();
      const name = text(p && p.name, DW_NAME_MAX), bio = text(p && p.bio, DW_BIO_MAX);
      const alter = Number(p && p.alter);
      if (!name) throw new BackendFehler("ungueltig", "Es fehlt noch: dein Vorname.");
      if (!bio) throw new BackendFehler("ungueltig", "Es fehlt noch: ein Satz über dich.");
      if (!Number.isInteger(alter) || alter < 18 || alter > 99) throw new BackendFehler("ungueltig", "Dogwalker sind mindestens 18.");
      if (!STADT_SCHLUESSEL.test(String(p && p.stadt))) throw new BackendFehler("ungueltig", "Bitte wähl eine Stadt.");
      const foto = p.foto ? await fotoHochladen(p.foto, "dogwalker.jpg") : null;
      try {
        await rpc("dogwalker_setzen", { p_name: name, p_alter: alter, p_stadt: p.stadt, p_bio: bio, p_tage: dwListeOk(p.tage, DW_TAGE), p_zeiten: dwListeOk(p.zeiten, DW_ZEITEN), p_foto: foto });
      } catch (e) { if (nichtDa(e)) throw new BackendFehler("ungueltig", "Das geht noch nicht.", 404); throw e; }
      return true;
    }
    async function dogwalkerLoeschen() {
      ich();
      try { await rpc("dogwalker_loeschen"); }
      catch (e) { if (nichtDa(e)) throw new BackendFehler("ungueltig", "Das geht noch nicht.", 404); throw e; }
      return true;
    }
    async function dogwalkerListe() {
      ich();
      try {
        const r = await rpc("dogwalker_liste");
        return { funktion: true, liste: (Array.isArray(r) ? r : []).filter((z) => dwZeile(z) && UUID.test(String(z.id))).slice(0, 50)
          .map((z) => ({ id: z.id, ...dwKlar(z), gewufft: z.gewufft === true })) };
      } catch (e) { if (nichtDa(e)) return { funktion: false, liste: [] }; throw e; }
    }
    async function dogwalkerAnfragen() {
      ich();
      try {
        const r = await rpc("dogwalker_anfragen");
        return { funktion: true, liste: (Array.isArray(r) ? r : []).filter((z) => UUID.test(String(z && z.von)))
          .map((z) => ({ von: z.von, name: text(z.name, 40), hund: text(z.hund, 40), foto: z.foto && FOTO_PFAD.test(String(z.foto)) ? z.foto : null })) };
      } catch (e) { if (nichtDa(e)) return { funktion: false, liste: [] }; throw e; }
    }
    async function dogwalkerWuffen(an) {
      ich(); uuidOk(an);
      try { await rpc("dogwalker_wuffen", { p_an: an }); }
      catch (e) { if (nichtDa(e)) throw new BackendFehler("ungueltig", "Das geht noch nicht.", 404); throw e; }
      return true;
    }
    async function dogwalkerMatches() {
      ich();
      try {
        const r = await rpc("dogwalker_matches");
        return { funktion: true, liste: (Array.isArray(r) ? r : []).filter((z) => UUID.test(String(z && z.id)) && UUID.test(String(z && z.partner)))
          .map((z) => ({ id: z.id, partner: z.partner, name: text(z.name, 40), hund: text(z.hund, 40), foto: z.foto && FOTO_PFAD.test(String(z.foto)) ? z.foto : null, rolle: z.rolle === "dogwalker" ? "dogwalker" : "halter", erstellt: z.erstellt })) };
      } catch (e) { if (nichtDa(e)) return { funktion: false, liste: [] }; throw e; }
    }
    async function dogwalkerNachrichten(matchId) {
      const id = ich(); uuidOk(matchId);
      const r = await rpc("dogwalker_nachrichten", { p_match: matchId });
      return (Array.isArray(r) ? r : []).filter((z) => UUID.test(String(z && z.id)) && typeof z.text === "string")
        .map((z) => ({ id: z.id, von: z.von === id ? "ich" : "er", text: text(z.text, 2000), erstellt: z.erstellt }));
    }
    async function dogwalkerSenden(matchId, nachricht) {
      ich(); uuidOk(matchId);
      const t = String(nachricht == null ? "" : nachricht).trim();
      if (!t) throw new BackendFehler("ungueltig", "Die Nachricht ist leer.");
      if (t.length > 2000) throw new BackendFehler("ungueltig", "Höchstens 2000 Zeichen.");
      await rpc("dogwalker_senden", { p_match: matchId, p_text: t });
      return true;
    }
    async function dogwalkerMelden(ueber, grund, freitext) {
      const id = ich(); uuidOk(ueber);
      if (ueber === id) throw new BackendFehler("ungueltig", "Du kannst dich nicht selbst melden.");
      if (!MELDEGRUENDE.includes(grund)) throw new BackendFehler("ungueltig", "Bitte wähl einen Grund.");
      await rpc("dogwalker_melden", { p_ueber: ueber, p_grund: grund, p_text: text(freitext, 1000) });
      return true;
    }
    async function dogwalkerBlockieren(ueber) {
      const id = ich(); uuidOk(ueber);
      if (ueber === id) throw new BackendFehler("ungueltig", "Du kannst dich nicht selbst blockieren.");
      await rpc("dogwalker_blockieren", { p_ueber: ueber });
      return true;
    }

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
        if (!(e instanceof BackendFehler && e.art === "ungueltig" && e.status === 400 && /nachricht_(id|text)/.test(e.message))) throw e;
      }
      const mitAbschrift = text(`${frei ? frei + "\n\n" : ""}Gemeldete Nachricht: ${text(abschrift, 2000)}`, 1000);
      await rest("POST", "meldung", { body: { von: id, ueber, grund, text: mitAbschrift }, kopf: { Prefer: "return=minimal" } });
      return { bezug: false, schon: false };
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

    // ---------- Hunde-Chat (21.10.2026) ----------
    // Die Antwort kommt von der Server-Funktion hunde-chat (backend/functions/hunde-chat). Gesendet wird nur die Frage; wer fragt, weiß der
    // Server aus der Anmeldung. Quellen nimmt die App nur mit https-Adresse an, höchstens drei. Nichts davon wird gespeichert.
    const CHAT_ARTEN = ["antwort", "kein-text", "notfall", "nur-texte", "zu_oft"];
    async function hundeChat(frage) {
      ich();
      const f = String(frage == null ? "" : frage).replace(/\s+/g, " ").trim();
      if (f.length < 3) throw new BackendFehler("ungueltig", "Die Frage ist zu kurz.");
      if (f.length > 300) throw new BackendFehler("ungueltig", "Höchstens 300 Zeichen.");
      if (sitzung && sitzung.ablauf - jetzt() < 60000) await erneuern();
      let r = await roh("POST", "/functions/v1/hunde-chat", { body: { frage: f } });
      if (r.status === 401 && sitzung) { await erneuern(); r = await roh("POST", "/functions/v1/hunde-chat", { body: { frage: f } }); }
      const d = r.daten || {};
      if ((r.ok || r.status === 429) && CHAT_ARTEN.includes(d.art)) {
        const quellen = (Array.isArray(d.quellen) ? d.quellen : []).filter((q) => q && /^https:\/\/[^\s"<>]+$/.test(String(q.web)))
          .slice(0, 3).map((q) => ({ id: text(q.id, 60), titel: text(q.titel, 120), quelle: text(q.quelle, 160), web: String(q.web) }));
        return { art: d.art, antwort: text(d.antwort, 1200), quellen };
      }
      throw fehlerAus(r);
    }

    // ---------- roodle plus (Etappe 2, 21.10.2026) ----------
    // Meldet einen Kauf an die Server-Funktion kauf-pruefen. Gesendet wird nur die Kennung der Transaktion; was sie bedeutet, fragt der Server
    // selbst bei Apple. Antwort: art "plus" (mit gueltig_bis) oder "keine" (mit Grund).
    async function kaufPruefen(kennung) {
      ich();
      const k = String(kennung == null ? "" : kennung);
      if (!/^\d{1,32}$/.test(k)) throw new BackendFehler("ungueltig", "Keine gültige Kennung.");
      const d = await anfrage("POST", "/functions/v1/kauf-pruefen", { body: { kennung: k } });
      return { art: d && d.art === "plus" ? "plus" : "keine", gueltigBis: d && d.gueltig_bis ? String(d.gueltig_bis) : null, text: text(d && d.text, 200) };
    }

    return {
      konfiguriert: true,
      angemeldet: () => !!sitzung,
      nutzer: () => (sitzung ? { ...sitzung.nutzer } : null),
      status: () => verbindung,
      beiStatus(f) { hoerer.add(f); return () => hoerer.delete(f); },
      abgelaufen: () => (abgelaufen ? { ...abgelaufen } : null),
      beiAblauf(f) { ablaufHoerer.add(f); return () => ablaufHoerer.delete(f); },
      // „Ohne Konto weiter“: die Meldung verschwindet, die Reiter sind wieder leer wie ohne Anmeldung.
      ablaufVergessen() { abgelaufen = null; if (speicher) speicher.removeItem(ABLAUF_KEY); },
      linkAnfordern, codePruefen, passwortVergessen, istPruefAdresse, passwortAnmelden, passwortAendern, emailAendern, sitzungAusAdresse, abmelden,
      profilSpeichern, eigenesProfil, pauseLesen, pauseSetzen, hundeLesen, hundeAbgleichen, hundeHochschreiben, stadtOffen, fotoLaden, fotoWartet,
      entdecken, wuffen, grussMoeglich, matchGruesse, wuffZurueckholen, anzahlWuffs, ueberspringen, uebersprungen, uebersprungenLeeren,
      matches, nachrichten, senden, matchBeendenMoeglich, matchBeenden, live, gelesenSetzen, gelesenBis,
      vormerkungen, vormerken, vormerkungZuruecknehmen,
      runden, rundeSpeichern, rundeLoeschen,
      geteilteRunden, rundeTeilen, rundeZurueckziehen, bewerten, bewertungZurueckziehen, bewertungen,
      einkehrEintragen, einkehrZurueckziehen, einkehrLesen, inhaltMelden, autorSperren,
      spontanMeine, spontanLesen, spontanSetzen, spontanZurueck,
      dogwalkerMein, dogwalkerSpeichern, dogwalkerLoeschen, dogwalkerListe, dogwalkerAnfragen, dogwalkerWuffen,
      dogwalkerMatches, dogwalkerNachrichten, dogwalkerSenden, dogwalkerMelden, dogwalkerBlockieren,
      ortZahl, einchecken, auschecken, meinCheckin, gefahren, gefahrMelden, gefahrHinweis, gefahrZurueckziehen,
      melden, nachrichtMelden, blockieren, blockadeAufheben, blockierte, kontoLoeschen, meineDaten, hundeChat, kaufPruefen,
    };
  }

  // Wie lange Link und Code aus der Anmelde-Mail gelten. Das legt Supabase fest (Authentication, Sign In / Providers, Email,
  // "Email OTP Expiration", Standard 3600 Sekunden), nicht dieser Code: wer dort etwas anderes einstellt, ändert diese Zeile mit.
  const ANMELDE_GUELTIG = "1 Stunde";

  const api = { erzeuge, BackendFehler, ANMELDE_GUELTIG, profilZuZeile, profilAbweichung, profilProbleme, zeileZuProfil, schluesselErlaubt, urlErlaubt,
    hundeAbgleich, hundZuZeile, HUNDE_MAX, HUND_SPALTEN, RUNDE_NAME_MAX, RUNDE_PUNKTE_MAX, RUNDEN_MAX, runde5,
    BEWERTUNG_MIN, SATZ_MAX, GETEILTE_MAX, EINKEHR_NAME_MAX, EINKEHR_HINWEIS_MAX, EINKEHR_MAX, EINKEHR_ARTEN, KUERZEN_M, TEILEN_MIN_M,
    abstandM, laengeM, aufnahmeBereinigen, vereinfachen, freigabeKuerzen,
    SPONTAN_ARTEN, SPONTAN_ORT, berlinJetzt, DW_NAME_MAX, DW_BIO_MAX, DW_TAGE, DW_ZEITEN,
    ORT_SCHLUESSEL, CHECKIN_ARTEN, CHECKIN_HUNDE_MAX, GEFAHR_ARTEN, GEFAHR_TAGE, GEFAHR_STELLE_MAX, GEFAHR_TEXT_MAX, gefahrGueltig,
    MELDEGRUENDE, STADT_SCHLUESSEL, PROFIL_SPALTEN, ERLAUBT, GRUSS_MAX, grussBereinigt, SITZUNG_KEY, ZWISCHEN_KEY, ABLAUF_KEY, MAX_ENTDECKEN };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else wurzel.ROODLE_BACKEND = api;
})(typeof window !== "undefined" ? window : globalThis);
