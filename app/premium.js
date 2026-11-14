/* roodle plus (Felix, 21.10.2026: „mit premium möglichkeit“). Kauf über Apple, nur in der iPhone-App.
 *
 * Der Kauf läuft über das native Plugin „RoodleKauf“ (ios/App/App/RoodleKauf.swift, StoreKit 2). In der Web-Fassung und ohne Plugin
 * gibt es hier nichts: karte() liefert null, und app.js zeigt nichts. In app.js steht der Schalter PREMIUM_SICHTBAR.
 *
 * Grundsätze:
 * - Ehrlichkeit vor Wirkung: Auf der Seite steht nur, was plus heute wirklich bringt (VORTEILE mit gebaut: true). Steht dort nichts
 *   Gebautes, zeigt die App plus gar nicht an.
 * - Keine Suchtmechanik und kein Druck (HUMANE-TECHNIK-PRUEFUNG-1.1.md): kein Countdown, kein „nur heute“, kein durchgestrichener Preis,
 *   nichts vorausgewählt, keine Erinnerung. plus erscheint nur im Profil, wenn man es selbst öffnet.
 * - Apple (Richtlinie 3.1.2): Preis und Zeitraum aus StoreKit, Text zur automatischen Verlängerung, Links zu Nutzungsbedingungen und
 *   Datenschutz, „Käufe wiederherstellen“ und „Abo verwalten“.
 * - Gespeichert wird nichts. Ob plus aktiv ist, fragt die App bei StoreKit (currentEntitlements).
 */
"use strict";
(function (wurzel) {
  const PRODUKTE = ["com.felixgrams.roodle.plus.monat", "com.felixgrams.roodle.plus.jahr"];
  const NAME = "roodle plus";
  // Apples Standard-Lizenzvertrag (gilt in App Store Connect, store/APP-MIT-KONTO.md).
  const EULA_URL = "https://www.apple.com/legal/internet-services/itunes/dev/stdeula/";
  // Was plus bringt. Nur, was in dieser Version wirklich da ist, erscheint: gebaut ist true oder eine Frage an den Stand der App.
  // Der Chat-Vorteil gilt nur, wenn der Chat eingeschaltet ist; die Käufe prüft der Server (kauf-pruefen, schema-008).
  const chatAn = () => typeof HUNDE_CHAT_SICHTBAR !== "undefined" && HUNDE_CHAT_SICHTBAR === true && typeof RATGEBER_SICHTBAR !== "undefined" && RATGEBER_SICHTBAR === true;
  // Der Runden-Vorteil gilt nur, wenn EIGENE_RUNDEN_SICHTBAR an ist (und damit schema-013 eingespielt sein muss).
  const rundenAn = () => typeof EIGENE_RUNDEN_SICHTBAR !== "undefined" && EIGENE_RUNDEN_SICHTBAR === true;
  const VORTEILE = [
    { id: "chat", text: "20 Fragen am Tag im Hunde-Chat statt 5", gebaut: chatAn },
    { id: "runden", text: "Eigene Gassirunden im Konto speichern", gebaut: rundenAn },
  ];
  // Empfehlung zur Entscheidung 16 (ENTSCHEIDUNGEN-v1.1.md). Nur Anzeigetext, kein Preis: Abgerechnet wird, was Apple aus der Abo-Gruppe
  // in App Store Connect liefert (die Kaufknöpfe zeigen diesen Preis). Nach der Entscheidung müssen beide Stellen gleich gesetzt werden.
  const EMPFEHLUNG = { monat: "2,99 €", jahr: "24,99 €" };
  const empfehlungText = () => `Vorgesehen: ${EMPFEHLUNG.monat} im Monat oder ${EMPFEHLUNG.jahr} im Jahr, jederzeit kündbar. Maßgeblich ist der Preis, den Apple beim Kauf nennt.`;
  const ZEITRAUM ={ monat: "im Monat", jahr: "im Jahr", woche: "in der Woche" };

  // ---------- rein, ohne Gerät ----------
  // Aktiv ist plus, wenn eine geprüfte Transaktion eines plus-Produkts nicht widerrufen und nicht abgelaufen ist.
  function plusAus(berechtigungen, jetzt) {
    const t = jetzt instanceof Date ? jetzt.getTime() : Date.now();
    const gueltig = (Array.isArray(berechtigungen) ? berechtigungen : []).filter((b) => b && PRODUKTE.includes(b.produkt) && !b.widerrufen
      && (!b.bis || (Date.parse(b.bis) > t)));
    if (!gueltig.length) return { aktiv: false, bis: null, produkt: null };
    // Gilt eine ohne Ablauf, ist sie die längste; sonst die mit dem spätesten Ablauf.
    const ende = (b) => (b.bis ? Date.parse(b.bis) : Infinity);
    const spaet = gueltig.reduce((a, b) => (ende(b) > ende(a) ? b : a));
    return { aktiv: true, bis: spaet.bis || null, produkt: spaet.produkt };
  }
  const angebotsText = (p) => `${p.preis} ${ZEITRAUM[p.zeitraum] || ""}`.trim();
  const gebauteVorteile = () => VORTEILE.filter((v) => (typeof v.gebaut === "function" ? v.gebaut() : v.gebaut === true));
  // Die Produkte in fester Reihenfolge (Monat, dann Jahr), nur die bekannten, nur mit Preis.
  const ordne = (liste) => PRODUKTE.map((id) => (Array.isArray(liste) ? liste : []).find((p) => p && p.id === id && p.preis)).filter(Boolean);

  // ---------- Gerät ----------
  let K = null;
  function plugin() {
    const C = wurzel.Capacitor;
    if (!C || typeof C.isNativePlatform !== "function" || !C.isNativePlatform() || typeof C.registerPlugin !== "function") return null;
    if (!K) K = C.registerPlugin("RoodleKauf");
    return K;
  }
  const verfuegbar = () => !!plugin() && gebauteVorteile().length > 0;

  let zustand = { aktiv: false, bis: null, produkt: null, geladen: false };
  // Mit Konto meldet die App jeden Kauf einmal je Sitzung an den Server (kauf-pruefen), damit dort plus gilt (etwa 20 Chat-Fragen).
  // Ohne Konto, offline oder bei einem Fehler bleibt plus auf dem Gerät gültig; beim nächsten Öffnen wird es noch einmal versucht.
  const gemeldet = new Set();
  function anServerMelden(liste) {
    const K = wurzel.ROODLE_KONTO && wurzel.ROODLE_KONTO.api;
    if (!K || typeof K.kaufPruefen !== "function" || !K.angemeldet()) return;
    for (const b of liste) {
      if (!b || !PRODUKTE.includes(b.produkt) || !/^\d{1,32}$/.test(String(b.id)) || gemeldet.has(String(b.id))) continue;
      gemeldet.add(String(b.id));
      K.kaufPruefen(String(b.id)).catch(() => gemeldet.delete(String(b.id)));
    }
  }
  async function aktualisieren() {
    const k = plugin(); if (!k) return zustand;
    try {
      const r = await k.berechtigungen();
      const liste = (r && r.berechtigungen) || [];
      zustand = { ...plusAus(liste, new Date()), geladen: true };
      anServerMelden(liste);
    } catch (e) { zustand = { ...zustand, geladen: true }; }
    return zustand;
  }

  // ---------- Oberfläche ----------
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const el = (h) => { const d = document.createElement("div"); d.innerHTML = h.trim(); return d.firstElementChild; };
  const hinweis = (t) => { if (typeof statusBand === "function") statusBand(t); };
  const datum = (iso) => { const d = new Date(iso); return isNaN(d) ? "" : d.toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric" }); };

  function zeichneKarte(k) {
    k.innerHTML = zustand.aktiv
      ? `<p class="caps" style="margin-bottom:2px">${NAME}</p>
         <p class="klein" data-plus-aktiv style="margin:0 0 8px">${NAME} ist aktiv${zustand.bis ? `, verlängert sich am ${esc(datum(zustand.bis))}, wenn du nicht kündigst` : ""}. Danke, dass du ${esc(typeof MARKE !== "undefined" ? MARKE : "roodle")} mitträgst.</p>
         <button type="button" class="chip" data-plus="verwalten" style="min-height:44px">Abo verwalten</button>`
      : `<p class="caps" style="margin-bottom:2px">${NAME}</p>
         <p class="klein" style="margin:0 0 8px">${esc(gebauteVorteile().map((v) => v.text).join(" · "))}</p>
         <button type="button" class="chip" data-plus="ansehen" style="min-height:44px">Ansehen</button>`;
  }
  function karte() {
    if (!verfuegbar()) return null;
    const k = el(`<section class="card" id="plus-karte" style="padding:12px 16px;margin-top:13px" aria-label="${NAME}"></section>`);
    zeichneKarte(k);
    aktualisieren().then(() => zeichneKarte(k));
    k.addEventListener("click", (e) => {
      const b = e.target.closest("[data-plus]"); if (!b) return;
      if (b.dataset.plus === "ansehen") blatt(() => zeichneKarte(k));
      if (b.dataset.plus === "verwalten") plugin().aboVerwalten().catch(() => hinweis("Die Abo-Verwaltung ließ sich nicht öffnen."));
    });
    return k;
  }

  function blatt(fertig) {
    const o = el(`<div class="ovl"><div class="sheet" role="dialog" aria-modal="true" aria-label="${NAME}">
      <p class="disp" style="font-size:1.1875rem;margin:0 0 6px">${NAME}</p>
      <ul data-plus-vorteile style="margin:0 0 10px;padding-left:18px">${gebauteVorteile().map((v) => `<li style="margin:3px 0">${esc(v.text)}</li>`).join("")}</ul>
      <p class="klein" data-plus-empfehlung style="margin:0 0 6px">${esc(empfehlungText())}</p>
      <div data-plus-angebote><p class="klein" role="status">Die Angebote werden geladen.</p></div>
      <p class="fehler" data-plus-fehler role="alert" style="display:none"></p>
      <p class="klein" data-plus-recht style="margin:10px 0 0">Bezahlt wird über deine Apple-ID. Das Abo verlängert sich automatisch um denselben Zeitraum, wenn du es nicht spätestens 24 Stunden vor Ablauf kündigst. Kündigen kannst du jederzeit in den Einstellungen deiner Apple-ID oder hier unter „Abo verwalten“.</p>
      <p class="klein" style="margin:6px 0 0"><a href="${EULA_URL}" target="_blank" rel="noopener" data-plus-eula style="color:var(--ink)">Nutzungsbedingungen (EULA)</a> · ${typeof DATENSCHUTZ_URL !== "undefined" && DATENSCHUTZ_URL ? `<a href="${esc(DATENSCHUTZ_URL)}" target="_blank" rel="noopener" data-plus-datenschutz style="color:var(--ink)">Datenschutz</a>` : ""}</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
        <button type="button" class="chip" data-plus-wiederherstellen style="min-height:44px">Käufe wiederherstellen</button>
        <button type="button" class="chip" data-plus-schliessen style="min-height:44px">Schließen</button>
      </div></div></div>`);
    document.body.appendChild(o);
    const zu = () => { o.remove(); fertig && fertig(); };
    if (typeof dialogFokus === "function") dialogFokus(o);
    if (typeof escFalle === "function") escFalle(o, zu);
    o.addEventListener("click", (e) => { if (e.target === o) zu(); });
    const fehler = (t) => { const f = o.querySelector("[data-plus-fehler]"); f.textContent = t || ""; f.style.display = t ? "" : "none"; };
    let laeuft = false;
    const k = plugin();
    const angebote = o.querySelector("[data-plus-angebote]");
    k.produkte({ ids: PRODUKTE }).then((r) => {
      const liste = ordne(r && r.produkte);
      angebote.innerHTML = liste.length
        ? liste.map((p) => `<button type="button" class="btn btn-sun" data-plus-kaufen="${esc(p.id)}" style="width:100%;margin-top:8px">${esc(angebotsText(p))}</button>`).join("")
        : `<p class="klein" data-plus-keine>Gerade gibt es kein Angebot. Versuch es später noch einmal.</p>`;
    }, () => { angebote.innerHTML = `<p class="klein" data-plus-keine>Die Angebote ließen sich nicht laden. Prüf die Verbindung und öffne die Seite neu. ${typeof kontaktSatz === "function" ? esc(kontaktSatz()) : ""}</p>`; });
    o.addEventListener("click", async (e) => {
      const b = e.target.closest("[data-plus-kaufen],[data-plus-wiederherstellen],[data-plus-schliessen]");
      if (!b || laeuft) return;
      if (b.hasAttribute("data-plus-schliessen")) return zu();
      laeuft = true; b.disabled = true; fehler("");
      try {
        if (b.hasAttribute("data-plus-wiederherstellen")) {
          await k.wiederherstellen();
          await aktualisieren();
          hinweis(zustand.aktiv ? `${NAME} ist wiederhergestellt.` : "Kein Kauf zum Wiederherstellen gefunden.");
          if (zustand.aktiv) return zu();
        } else {
          const konto = wurzel.ROODLE_KONTO && wurzel.ROODLE_KONTO.api && wurzel.ROODLE_KONTO.api.angemeldet() ? wurzel.ROODLE_KONTO.api.nutzer().id : undefined;
          const r = await k.kaufen({ id: b.getAttribute("data-plus-kaufen"), konto });
          if (r && r.status === "gekauft") { await aktualisieren(); hinweis(`${NAME} ist aktiv. Danke.`); return zu(); }
          if (r && r.status === "ausstehend") fehler("Der Kauf wartet noch auf eine Bestätigung, etwa durch die Familienfreigabe. Du musst nichts weiter tun.");
          else if (r && r.status === "abgebrochen") fehler("");
          else fehler("Der Kauf ließ sich nicht bestätigen. Es wurde nichts berechnet, das Apple nicht bestätigt hat.");
        }
      } catch (err) {
        fehler(b.hasAttribute("data-plus-wiederherstellen") ? "Wiederherstellen ging gerade nicht." : "Der Kauf ging nicht durch.");
      }
      laeuft = false; b.disabled = false;
    });
    return o;
  }

  // Ändert sich ein Kauf außerhalb der App (Verlängerung, Kündigung, Familienfreigabe), liest die Karte ihn neu.
  try { const k = plugin(); if (k && k.addListener) k.addListener("geaendert", () => aktualisieren().then(() => { const c = document.getElementById("plus-karte"); if (c) zeichneKarte(c); })); } catch (e) { /* ohne Plugin nichts */ }

  const api = { PRODUKTE, VORTEILE, EMPFEHLUNG, empfehlungText, NAME, EULA_URL, plusAus, anServerMelden, angebotsText, ordne, gebauteVorteile, verfuegbar, aktualisieren, karte, blatt, status: () => ({ ...zustand }) };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else wurzel.ROODLE_PREMIUM = api;
})(typeof window !== "undefined" ? window : globalThis);
