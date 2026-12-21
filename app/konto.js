/* roodle Konto-Oberfläche für Version 1.1: Anmelden, Profil ins Konto und zurück, Abmelden, Konto löschen (Apple 5.1.1),
 * Melden und Blockieren (Apple 1.2), seit 19.10.2026 auch Entdecken, Matches und Chats mit Serverdaten (Etappe c und d).
 *
 * Diese Datei ist inaktiv, solange backend-konfig.js leer ist oder fehlt. Version 1.0 lädt sie nicht (index.html).
 * Sie liest den Zustand S und ruft die Funktionen von app.js (sichern, starteApp, statusBand, dialogFokus, escFalle,
 * passung, wechsle), wie jedes klassische Skript neben app.js es kann. In den Schlüssel roodle-app schreibt sie nur den
 * Tageszähler der Wischer (dieselbe Grenze von 25 wie in 1.0) und die Marke meldenHinweisGesehen (der einmalige Hinweis, dass man eine
 * empfangene Chat-Nachricht melden kann, ist gelesen), sonst nur, wenn die Nutzerin ausdrücklich ihr Profil aus
 * dem Konto holt oder die lokalen Daten beim Löschen mitnehmen lässt. Eine angefangene Chat-Nachricht liegt je Chat im eigenen
 * Schlüssel roodle-chat-entwurf, damit sie eine abgelaufene Anmeldung übersteht; weg nach dem Senden, beim Leeren des Feldes und beim Abmelden.
 *
 * Ehrlich: offline steht da "offline", ein Fehler heißt "nicht gespeichert" oder "nicht gelöscht", und nach einem
 * Fehler bleibt der Dialog offen, damit nichts so aussieht, als wäre es gelungen.
 */
"use strict";
(function () {
  const B = window.ROODLE_BACKEND, K = window.ROODLE_KONFIG;
  if (!B || !K || !K.url || !K.anonKey) return;
  let api;
  // Fotoprüfung (schema-019): nur mit FOTO_PRUEFUNG in app.js. Aus lädt backend.js Fotos wie bisher hoch und fragt nie nach dem Stand.
  const fotoPruefungAn = () => typeof FOTO_PRUEFUNG !== "undefined" && FOTO_PRUEFUNG === true;
  // Gefahrenmeldungen und Einchecken an Runden und Parks (schema-012). Aus (Fertig-Bild 14.11.2026): Ohne Stadtschwelle und ohne Moderation
  // erscheint davon nichts, und backend.js liest und schreibt nichts davon. Der Code bleibt; ob er gelöscht wird, entscheidet Felix (E3).
  const GEFAHR_UND_EINCHECKEN = false;
  const orteAn = () => GEFAHR_UND_EINCHECKEN === true;
  try { api = B.erzeuge({ url: K.url, anonKey: K.anonKey, pruefAdresse: K.pruefAdresse, orte: orteAn, fotoPruefung: fotoPruefungAn }); } catch (e) { return; }

  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const el = (h) => { const d = document.createElement("div"); d.innerHTML = h.trim(); return d.firstElementChild; };
  const hinweis = (t) => { if (typeof statusBand === "function") statusBand(t); };
  const istApp = !/^https?:$/.test(location.protocol);
  const fehlerText = (e) => {
    if (e instanceof B.BackendFehler) return e.art === "offline" ? "Gerade keine Verbindung. Es wurde nichts geändert." : e.message;
    return "Das hat nicht geklappt.";
  };

  // ---------- Bausteine ----------
  function blatt(titel, innen) {
    const o = el(`<div class="ovl"><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(titel)}">
      <p class="disp" style="font-size:1.1875rem;margin:0 0 6px">${esc(titel)}</p>${innen}</div></div>`);
    document.body.appendChild(o);
    if (typeof dialogFokus === "function") dialogFokus(o);
    if (typeof escFalle === "function") escFalle(o, () => o.remove());
    o.addEventListener("click", (e) => { if (e.target === o) o.remove(); });
    return o;
  }
  const meldung = (o, t) => { const f = o.querySelector("#ko-fehler"); if (f) { f.textContent = t; f.style.display = t ? "" : "none"; } };
  const zeile = (aktion, t, s) => `<button type="button" class="zeile" data-ko="${aktion}" style="width:100%;background:none;border:0;border-bottom:1px solid var(--edge);font-family:inherit;text-align:left;cursor:pointer;color:inherit"><div class="t"><b>${esc(t)}</b><span>${esc(s)}</span></div><span aria-hidden="true">›</span></button>`;
  // Eine ruhige Meldung für Laden, das nicht geklappt hat: Du-Ansprache, Textfarbe, keine Zahl, ein Knopf, der dieselbe Aufgabe noch einmal fährt.
  // `ruhigNochmal` hängt den Knopf an `wurzel`; ein zweiter Tipp während des Ladens zählt nicht (der Knopf ist dann aus).
  const kontakt = () => (typeof kontaktSatz === "function" ? kontaktSatz() : "");
  const ruhig = (attr) => `<div class="ruhig" role="status" ${attr}><p>Gerade klappt die Verbindung nicht. Versuch es gleich noch einmal. <span data-kontakt>${typeof mailGanz === "function" ? mailGanz(esc(kontakt())) : esc(kontakt())}</span></p><button type="button" class="chip" data-nochmal style="min-height:44px;margin:6px 0 0">Nochmal versuchen</button></div>`;
  const ruhigNochmal = (wurzel, nochmal) => {
    const b = wurzel.querySelector("[data-nochmal]"); if (!b) return;
    b.onclick = () => { if (b.disabled) return; b.disabled = true; nochmal(); };
  };
  const FEHLERZEILE =`<p class="fehler" id="ko-fehler" role="alert" style="display:none"></p>`;
  // Gesperrtes Konto (schema-021, Vorgang 2026-11-21-1402): derselbe ruhige Satz, wo immer die Sperre auffällt (Anmelden, Konto-Karte,
  // Entdecken, Matches, Chats). Textfarbe, kein Alarm, keine Zahl, kein „Neu anmelden“ (das hilft nicht); die Adresse ist ein Mail-Link.
  // Was auf dem Gerät liegt (Profil, Hund, Runden), bleibt; diese Datei fasst es bei einer Sperre nicht an.
  // Datenauskunft (Vorgang 2026-12-06-0011): Die Sperre verhindert auch die Anmeldung, „Meine Daten herunterladen“ ist dann nicht erreichbar.
  // Darum nennt der Satz die Auskunft über dieselbe Adresse, als eigener Textknoten (Übersetzung in sprache-en-4.js); die App sendet nichts.
  // Wie die Anfrage beantwortet wird, steht in backend/MODERATION.md.
  const SPERR_ADRESSE = () => (typeof SUPPORT_KONTAKT === "string" && SUPPORT_KONTAKT) || "hello@roodle-app.de";
  // Löschen und Auskunft für ein gesperrtes Konto gehen per Mail (Felix, 19.12.2026, Vorgang 2026-12-19-1309): Die Sperre verhindert die
  // Anmeldung, darum nennt der Satz beides und die Frist wie die Datenschutzseite; der Link füllt Adresse und Betreff vor, senden tut die Person.
  const SPERR_BETREFF = "Gesperrtes Konto: Widerspruch, Löschen oder Auskunft";
  const sperrSatz = (stil) => `<p class="klein" data-gesperrt-satz style="${stil == null ? "margin:0 0 8px" : stil}">Dein Konto ist nach einer Meldung gesperrt. Deine Runden und dein Profil auf diesem Gerät bleiben. Wenn du widersprechen möchtest, schreib an <a href="mailto:${esc(SPERR_ADRESSE())}?subject=${encodeURIComponent(SPERR_BETREFF)}">${esc(SPERR_ADRESSE())}</a>. <span data-gesperrt-auskunft>Dein Konto löschen lassen oder eine Auskunft über deine gespeicherten Daten bekommen kannst du ebenfalls über diese Adresse, geschrieben von der Adresse deines Kontos. Wir erledigen beides binnen 30 Tagen.</span></p>`;

  // ---------- Startstadt (Vorgang 2026-11-21-1605) ----------
  // Nachbarn und jeder Hinweis aufs Konto nur in der Startstadt und für die Prüfadresse; die Regel steht einmal in app.js (nachbarnHier).
  // Fehlt sie (ältere app.js), gilt das Konto überall wie bisher. Nach An- und Abmelden rechnet app.js die Leiste neu (leisteNachStadt).
  const hier = () => typeof nachbarnHier !== "function" || nachbarnHier();
  const leisteNeu = () => { try { if (typeof leisteNachStadt === "function") leisteNachStadt(); } catch (e) { /* die Leiste rechnet beim nächsten Start neu */ } };

  // ---------- Konto-Karte im Profil ----------
  // Eigene Tagesgrenze (Vorgang 2026-11-30-1359): drei gleichrangige Knöpfe, ohne Lob und ohne Warnung für eine Stufe. Die Wahl liegt nur auf
  // dem Gerät (tagesGrenzeSetzen in app.js); diese Datei schickt sie nirgends hin. Die Obergrenze hält tagesGrenze in app.js.
  // Die oberste Stufe ist die feste Grenze TAGES_WISCHER aus app.js, keine eigene Zahl (Vorgang 2026-12-02-0508); gelesen erst beim Zeichnen,
  // wenn app.js geladen ist (dieselbe Bedingung wie grenzeHtml).
  // Über den Knöpfen erklärt ein ruhiger Satz die Grenze (Vorgang 2026-12-05-1116): die Zahl aus TAGES_WISCHER, kein Zähler, kein Rest,
  // kein Tippziel. Der Block liest den Zählerstand nicht; „Tagesgrenze 25 hält“ liest ihn vor dem ersten und nach dem 25. Vorschlag.
  const grenzStufen = () => [TAGES_WISCHER, 10, 5];
  const grenzeHtml = () => typeof tagesGrenzeSetzen !== "function" ? "" : `<div data-ko-tagesgrenze role="group" aria-labelledby="ko-grenze-titel" style="margin:0 0 6px;padding:6px 0 10px;border-bottom:1px solid var(--edge)">
             <p class="klein" id="ko-grenze-titel" style="margin:0"><b>Vorschläge am Tag</b></p>
             <p class="klein" data-limit-erklaert style="margin:2px 0 0">roodle zeigt dir höchstens ${TAGES_WISCHER} Vorschläge am Tag, damit die Suche kurz bleibt und mehr Zeit für deinen Hund draußen bleibt.</p>
             <p class="klein" style="margin:2px 0 6px">Wie viele Hunde du unter Entdecken am Tag siehst. Die Wahl bleibt auf diesem Gerät.</p>
             <div style="display:flex;gap:8px;flex-wrap:wrap">${grenzStufen().map((n) => `<button type="button" class="chip" data-tagesgrenze="${n}" aria-pressed="false" style="min-height:44px;min-width:56px;margin:0">${n}</button>`).join("")}</div>
           </div>`;
  function zeichne(k) {
    const nutzer = api.angemeldet() ? api.nutzer() : null;
    const offline = api.status() === "offline";
    // Außerhalb der Startstadt: wer angemeldet ist, behält nur den Weg hinaus (Abmelden, Konto löschen; Apple 5.1.1(v)), ohne Überschrift
    // und ohne Satz zu Nachbarn. Wer nicht angemeldet ist, sieht keine Karte (app.js hängt sie dann gar nicht erst an).
    // Angemeldet ohne Hundeprofil (Vorgang 2026-12-20-2330, Abnahme 15.12.2026 Fund B6): etwa nach „Alles zurücksetzen“, das nicht abmeldet.
    // Dann zeigt die Karte genau denselben Weg hinaus wie außerhalb der Startstadt (Abmelden, Konto löschen), keinen Knopf, der einen Hund
    // braucht (Profil ins Konto, Pause, Tagesgrenze). app.js setzt dafür data-ohne-hund; den Hinweis, zuerst den Hund anzulegen, zeigt app.js.
    if (!hier() || k.dataset.ohneHund === "1") {
      k.style.display = nutzer ? "" : "none";
      k.innerHTML = nutzer ? `${zeile("abmelden", "Abmelden", "Dein Profil auf diesem Gerät bleibt")}
           ${zeile("loeschen", "Konto löschen", "Profil, Fotos, Matches und Nachrichten endgültig entfernen")}` : "";
      return;
    }
    k.style.display = "";
    k.innerHTML = `<p class="caps" style="margin-bottom:2px">Konto</p>
      ${nutzer
        ? `<p class="klein" style="margin:0 0 6px">Angemeldet als ${esc(nutzer.email)}</p>
           ${offline ? `<p class="klein" role="status" style="margin:0 0 6px">Offline: Änderungen am Konto gehen erst wieder mit Netz.</p>` : ""}
           <p class="klein" style="margin:0 0 6px">Entdecken, Matches und Chats laufen jetzt über dein Konto. Andere siehst du dort, sobald dein Profil im Konto liegt und genug Nachbarn aus deiner Stadt dabei sind.</p>
           <p class="klein" data-ko-veraltet role="status" style="margin:0 0 6px" hidden>Dein Profil auf diesem Gerät ist neuer als im Konto. Andere sehen noch den älteren Stand, bis du es neu übernimmst.</p>
           <p class="klein" data-ko-foto-ausgeblendet role="status" style="margin:0 0 6px" hidden>Ein Foto deines Profils ist nach einer Meldung für andere ausgeblendet, bis wir es angesehen haben. Du siehst es weiter, und bis dahin gilt das auch für ein neues Foto.</p>${fotoPruefungAn() ? `<p class="klein" data-ko-foto-pruefung role="status" style="margin:0 0 6px" hidden>Wird geprüft: Dein neues Foto siehst du schon. Andere sehen es erst, wenn es freigegeben ist.</p>` : ""}
           <div data-ko-pause style="margin:0 0 6px;padding:6px 0 10px;border-bottom:1px solid var(--edge)">
             <label class="klein" style="display:flex;gap:9px;align-items:flex-start;margin:0;cursor:pointer"><input type="checkbox" role="switch" id="ko-pause" disabled style="margin-top:3px;flex:none"><span><b>Für andere unsichtbar</b><br>Eine Pause, ohne das Konto zu löschen: Andere sehen dich dann nicht unter Entdecken. Deine Matches und Chats bleiben, wie sie sind.</span></label>
             <p class="klein" data-ko-pause-satz role="status" style="margin:4px 0 0 27px" hidden></p>
           </div>
           ${grenzeHtml()}
           ${zeile("uebernehmen", "Profil ins Konto übernehmen", "Dein Profil und Hundefoto von diesem Gerät")}
           ${zeile("holen", "Profil aus dem Konto holen", "Ersetzt das Profil auf diesem Gerät")}
           ${zeile("blockierte", "Blockiert", "Wen du blockiert hast, wieder freigeben")}
           ${zeile("abmelden", "Abmelden", "Dein Profil auf diesem Gerät bleibt")}
           ${zeile("zugang", "Zugang", "Passwort und E-Mail-Adresse ändern")}
           ${zeile("daten", "Meine Daten herunterladen", "Alles, was im Konto über dich liegt, als lesbare Datei")}
           ${zeile("loeschen", "Konto löschen", "Profil, Fotos, Matches und Nachrichten endgültig entfernen")}`
        : `${api.gesperrt() ? `<div role="status" data-ko-gesperrt>${sperrSatz()}</div>` : api.abgelaufen() ? `<p class="klein" role="status" data-ko-abgelaufen style="margin:0 0 8px">Deine Anmeldung ist abgelaufen. Melde dich neu an, dann geht es weiter, wo du warst.</p>` : ""}
           <p class="klein" style="margin:0 0 8px">Mit einem Konto bleibt dein Profil erhalten, und du holst es auf ein anderes Gerät. Dazu laufen Entdecken, Matches und Chats über das Konto: Sind genug Nachbarn aus deiner Stadt dabei, kannst du anderen Hunden einen Wuff schicken und schreibst nach einem Match. Mit Konto liegen dein Profil, die Daten deines Hundes, Matches und Chats auf dem Server, damit ihr euch finden und schreiben könnt. Deine Gassirunden bleiben auf deinem Gerät. Ohne Passwort: roodle schickt dir eine Mail mit Link und Code.</p>
           <button type="button" class="btn btn-sun" data-ko="anmelden">Anmelden</button>`}`;
    // „Zugang“ (Passwort und Adresse ändern) nur für eine Sitzung, die sich mit Passwort angemeldet hat (heute nur das Prüfkonto).
    // Wer sich per Code aus der Mail anmeldet, hat kein Passwort; ein Knopf dafür würde etwas versprechen, das nicht geht.
    // Für die Prüfadresse für Apple entfällt die Zeile auch (Vorgang 2026-12-20-2330, Abnahme 15.12.2026 Fund B1): Das Prüfkonto lässt sich
    // nicht ändern (backend.js weist es ab), die Zeile würde also immer scheitern. Erkannt über istPruefAdresse aus backend.js, keine zweite Liste.
    const pruefkonto = !!(nutzer && typeof api.istPruefAdresse === "function" && api.istPruefAdresse(nutzer.email));
    if (nutzer && (!api.mitPasswort() || pruefkonto)) { const z = k.querySelector('[data-ko="zugang"]'); if (z) z.remove(); }
    if (nutzer && !offline) veraltetZeigen(k);
    if (nutzer && !offline && fotoPruefungAn()) fotoPruefungZeigen(k);
    if (nutzer && !offline) fotoAusgeblendetZeigen(k);
    if (nutzer) pauseZeigen(k, offline);
    if (nutzer) grenzeZeigen(k);
  }
  // Eigene Tagesgrenze: die Knöpfe zeigen die gelesene Grenze, ein Tipp legt die Wahl auf dem Gerät ab.
  function grenzeZeigen(k) {
    const knoepfe = [...k.querySelectorAll("[data-tagesgrenze]")];
    if (!knoepfe.length || typeof tagesGrenze !== "function") return;
    // Mit plus ohne Tagesgrenze (Vorgang 2026-12-13-1729) sagt der Block das ehrlich: der oberste Knopf heißt „Ohne Grenze“ und ist gewählt,
    // solange keine kleinere Zahl gewählt ist, und der Satz darüber nennt keine 25. Ohne plus bleibt alles wie vorher.
    const ohneGrenze = typeof plusOhneGrenze === "function" && plusOhneGrenze();
    if (ohneGrenze) {
      const satz = k.querySelector("[data-limit-erklaert]");
      if (satz) satz.textContent = PLUS_GRENZE_SATZ;
      knoepfe[0].textContent = "Ohne Grenze";
    }
    const zeigen = () => {
      const g = tagesGrenze();
      for (const b of knoepfe) { const an = Number(b.dataset.tagesgrenze) === g || (b === knoepfe[0] && !Number.isFinite(g)); b.setAttribute("aria-pressed", an ? "true" : "false"); b.classList.toggle("chip-on", an); }
    };
    zeigen();
    for (const b of knoepfe) b.addEventListener("click", () => { tagesGrenzeSetzen(Number(b.dataset.tagesgrenze)); zeigen(); });
  }
  // „Wird geprüft“, solange ein Foto des Profils im Konto auf die Freigabe wartet. Gefragt wird nur der Server; ein Fehler zeigt nichts.
  async function fotoPruefungZeigen(k) {
    const satz = k.querySelector("[data-ko-foto-pruefung]");
    if (!satz) return;
    try {
      const r = await api.eigenesProfil();
      if (r.offline || !r.daten) { satz.hidden = true; return; }
      const wartend = await api.fotoWartet([r.daten.hund_foto, r.daten.foto]);
      if (k.contains(satz)) satz.hidden = !wartend.length;
    } catch (e) { satz.hidden = true; }
  }
  // Gemeldete Fotos (schema-036, Vorgang 2026-12-19-1307): Nach einer Meldung sehen andere die Fotos des Profils nicht mehr, bis die Moderation
  // sie freigibt oder löscht. Die Besitzerin sieht sie weiter, dazu dieser ruhige Satz. Gefragt wird nur der Server; ein Fehler zeigt nichts.
  async function fotoAusgeblendetZeigen(k) {
    const satz = k.querySelector("[data-ko-foto-ausgeblendet]");
    if (!satz || typeof api.fotoAusgeblendet !== "function") return;
    try {
      const aus = await api.fotoAusgeblendet();
      if (k.contains(satz)) satz.hidden = !aus.length;
    } catch (e) { satz.hidden = true; }
  }
  // Der Schalter „Für andere unsichtbar“. Aus (nicht bedienbar) bleibt er, solange die Datenbank die Spalte nicht kennt
  // (schema-009 nicht eingespielt), im Konto noch kein Profil liegt oder keine Verbindung besteht, und der Satz darunter sagt warum.
  // Angezeigt wird nur, was der Server bestätigt hat; ein Fehler stellt den Schalter zurück.
  async function pauseZeigen(k, offline) {
    const schalter = k.querySelector("#ko-pause"), satz = k.querySelector("[data-ko-pause-satz]");
    if (!schalter || !satz) return;
    const sagen = (t) => { satz.textContent = t; satz.hidden = !t; };
    const stand = (pausiert) => {
      schalter.checked = pausiert; schalter.disabled = false;
      sagen(pausiert ? "Pausiert: Andere sehen dich unter Entdecken nicht. Du selbst siehst Entdecken weiter." : "");
    };
    if (offline) { sagen("Gerade keine Verbindung. Die Pause lässt sich erst mit Netz ändern."); return; }
    try {
      const r = await api.pauseLesen();
      if (!k.contains(schalter)) return;
      if (!r.spalte) { sagen("Diese Funktion schaltet sich frei, sobald die Datenbank vorbereitet ist."); return; }
      if (!r.profil) { sagen("Zuerst dein Profil ins Konto übernehmen, dann kannst du pausieren."); return; }
      stand(r.pausiert);
    } catch (e) { if (k.contains(schalter)) sagen("Der Stand der Pause lässt sich gerade nicht laden."); return; }
    schalter.addEventListener("change", async () => {
      const wunsch = schalter.checked;
      schalter.disabled = true;
      try { stand(await api.pauseSetzen(wunsch)); }
      catch (e) { stand(!wunsch); sagen("Nicht gespeichert. " + fehlerText(e)); }
    });
  }
  // Hat sich das Profil auf dem Gerät seit dem Übernehmen geändert? Dann sagt die Karte es, statt still einen alten Stand
  // stehen zu lassen. Nichts wird von selbst gesendet: übernommen wird nur über die Zeile darunter. Offline und ohne Profil
  // im Konto schweigt der Satz, denn dann lässt sich nichts vergleichen.
  async function veraltetZeigen(k) {
    const satz = k.querySelector("[data-ko-veraltet]");
    if (!satz || typeof S === "undefined" || !S.profil) return;
    try {
      const r = await api.eigenesProfil();
      satz.hidden = !(!r.offline && r.daten && B.profilAbweichung(S.profil, S.stadt, r.daten).length);
    } catch (e) { satz.hidden = true; }
  }
  function neuzeichnen() { const k = document.getElementById("konto-karte"); if (k) zeichne(k); }
  api.beiStatus(neuzeichnen);

  function karte(opts) {
    const k = el(`<section class="card" id="konto-karte" style="padding:12px 16px;margin-top:13px" aria-label="Konto"></section>`);
    if (opts && opts.ohneHund) k.dataset.ohneHund = "1";
    zeichne(k);
    k.addEventListener("click", (e) => {
      const b = e.target.closest("[data-ko]"); if (!b) return;
      ({ anmelden: anmeldenDialog, uebernehmen: uebernehmenDialog, holen: holenDialog, blockierte: blockierteDialog,
         abmelden: abmelden, zugang: zugangDialog, daten: datenHerunterladen, loeschen: loeschenDialog }[b.dataset.ko] || (() => {}))();
    });
    return k;
  }

  // ---------- Anmelden ----------
  // Die Uhr der Oberfläche. Prüfungen stellen UHR.jetzt vor (ROODLE_KONTO.uhr), damit die Wartezeit für „Mail erneut senden“ ohne Warten prüfbar ist.
  const UHR = { jetzt: () => Date.now() };
  // „Mail erneut senden“ in Schritt 2: sichtbar, aber erst nach ERNEUT_SEK Sekunden bedienbar. Die Restzeit steht ruhig in Zehnerschritten da und wird
  // nie angesagt; angesagt (role="status") wird nur, dass es jetzt geht, und die Antwort auf einen Tipp. Ohne Verbindung beginnt die Wartezeit nicht
  // von vorn und der Knopf bleibt bedienbar. Nichts davon für den Prüfzugang (Passwort).
  const ERNEUT_SEK = 60;
  // Hundeprofil nur mit bestätigter Mail (Felix, 15.12.2026: „immer direkt mit bestätigung“): `opts.grund` steht als erster Satz über dem
  // Formular, `opts.danach` läuft nach geglückter Anmeldung (dann öffnet app.js das Hundeformular). „Später“ schließt ohne Folgen und ohne
  // spätere Erinnerung; Stadt und Runden gehen weiter ohne Konto. Wer im Browser den Link in der Mail nimmt, meldet sich in einem zweiten Tab an;
  // dieser Tab lädt dann neu und öffnet das Hundeformular selbst (`weiterNachNeuladen`, Merker in sessionStorage).
  const WEITER_KEY = "roodle-weiter-nach-anmeldung";
  function anmeldenDialog(opts) {
    opts = opts && typeof opts === "object" && !(opts instanceof Event) ? opts : {};
    let mail = "";
    const o = blatt("Anmelden", `
      ${opts.grund ? `<p class="klein" data-ko-grund style="margin:0 0 8px">${esc(opts.grund)}</p>` : ""}
      <div id="ko-schritt1">
        <ol class="klein" data-ko-ablauf style="margin:0 0 10px;padding-left:20px"><li>Mail-Adresse eingeben</li><li>Code aus der Mail hier eintippen</li><li>Fertig, du bist angemeldet</li></ol>
        <p class="klein" style="margin:0 0 10px">Kein Passwort. Link und Code gelten ${esc(B.ANMELDE_GUELTIG || "kurze Zeit")} und nur einmal.</p>
        <div class="feld" style="margin-bottom:0"><label for="ko-mail">Deine Mail-Adresse</label>
          <input id="ko-mail" type="email" autocomplete="email" inputmode="email" autocapitalize="none" placeholder="deine@mail.de"></div>
        <label class="klein" style="display:flex;gap:9px;align-items:flex-start;margin:12px 0 0;cursor:pointer">
          <input type="checkbox" id="ko-bedingungen" style="margin-top:3px;flex:none">
          <span>Ich bin mindestens 18 und nehme die <button type="button" id="ko-bedingungen-lesen" style="background:none;border:0;padding:0;font:inherit;color:inherit;text-decoration:underline;cursor:pointer">Nutzungsbedingungen</button> an: kein anstößiger Inhalt, keine Belästigung, wer dagegen verstößt, wird gesperrt.</span>
        </label>
      </div>
      <div id="ko-schritt2" style="display:none">
        <p data-ko-unterwegs role="status" style="margin:0 0 4px;font-weight:700;font-size:1.0625rem">Code ist unterwegs</p>
        <p class="klein" id="ko-gesendet" style="margin:0 0 10px"></p>
        <div class="feld" style="margin-bottom:0"><label for="ko-code" id="ko-code-label">Code aus der Mail</label>
          <input id="ko-code" type="text" inputmode="numeric" autocomplete="one-time-code" placeholder="123456"></div>
        <div id="ko-erneut-zeile" style="display:none;margin:12px 0 0">
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="chip" id="ko-erneut" disabled style="min-height:44px;margin:0">Mail erneut senden</button>
            <button type="button" class="chip" id="ko-adresse" style="min-height:44px;margin:0">Adresse ändern</button>
          </div>
          <p class="klein" id="ko-erneut-rest" style="margin:6px 0 0"></p>
          <p class="klein" id="ko-erneut-satz" role="status" style="margin:6px 0 0"></p>
        </div>
      </div>
      ${FEHLERZEILE}
      <p class="klein" id="ko-vergessen-satz" role="status" style="display:none;margin:8px 0 0"></p>
      <p class="klein" id="ko-vergessen-zeile" hidden style="margin:10px 0 0"><button type="button" id="ko-vergessen" style="background:none;border:0;padding:0;font:inherit;color:inherit;text-decoration:underline;cursor:pointer">Passwort vergessen</button></p>
      <div class="aktionen"><button type="button" class="btn btn-ghost" id="ko-zu" data-ko-spaeter>Später</button><button type="button" class="btn btn-sun" id="ko-weiter">Code senden</button></div>
      <p class="klein" data-ko-spaeter-satz style="margin:8px 0 0">Umsehen geht ohne Konto: Stadt wählen und Runden ansehen. Anmelden kannst du dich jederzeit unter Profil.</p>`);
    const weiter = o.querySelector("#ko-weiter");
    // Ein Ablauf auch über den Link (Felix, 15.12.2026: „einmal mail und bestätigen! in einem flow“): Meldet sich ein zweiter Tab über den
    // Link an, lädt dieser Tab neu (Zuhörer unten) und macht mit `weiterNachNeuladen` dort weiter, wo der Code weitergemacht hätte.
    const merken = (an) => { try { if (an && opts.weiterNachNeuladen) sessionStorage.setItem(WEITER_KEY, opts.weiterNachNeuladen); else sessionStorage.removeItem(WEITER_KEY); } catch (e) { /* ohne Speicher tippt man noch einmal */ } };
    merken(true);
    o.querySelector("#ko-zu").onclick = () => { merken(false); o.remove(); };
    // Passwort vergessen: immer derselbe Satz, ob die Adresse ein Konto hat oder nicht. Nur ohne Verbindung steht etwas anderes.
    // Sichtbar nur im Passwort-Schritt (heute nur das Prüfkonto); wer sich per Code anmeldet, hat kein Passwort, das er vergessen könnte.
    const vergessen = o.querySelector("#ko-vergessen"), satz = o.querySelector("#ko-vergessen-satz");
    vergessen.onclick = async () => {
      vergessen.disabled = true; meldung(o, ""); satz.style.display = "none";
      try {
        await api.passwortVergessen(o.querySelector("#ko-mail").value, istApp ? undefined : location.origin + location.pathname);
        satz.textContent = "Falls zu dieser Adresse ein Konto besteht, ist eine Mail unterwegs.";
        satz.style.display = "";
      } catch (e) { meldung(o, fehlerText(e)); }
      vergessen.disabled = false;
    };
    o.querySelector("#ko-bedingungen-lesen").onclick = (e) => { e.preventDefault(); bedingungenBlatt(); };
    let schritt = 1, pruef = false;
    const erneut = o.querySelector("#ko-erneut"), erneutZeile = o.querySelector("#ko-erneut-zeile");
    const erneutRest = o.querySelector("#ko-erneut-rest"), erneutSatz = o.querySelector("#ko-erneut-satz");
    let erneutSeit = 0, erneutUhr = null, erneutLaeuft = false;
    const erneutAnhalten = () => { if (erneutUhr) { clearInterval(erneutUhr); erneutUhr = null; } };
    const erneutStellen = () => {
      if (!o.isConnected) return erneutAnhalten();
      const rest = Math.max(0, ERNEUT_SEK - Math.floor((UHR.jetzt() - erneutSeit) / 1000));
      if (rest > 0) {
        erneut.disabled = true;
        const etwa = `Erneut senden geht in etwa ${Math.ceil(rest / 10) * 10} Sekunden.`;
        if (erneutRest.textContent !== etwa) erneutRest.textContent = etwa;
        return;
      }
      erneutAnhalten();
      erneutRest.textContent = "";
      if (!erneutLaeuft) erneut.disabled = false;
      erneutSatz.textContent = "Du kannst die Mail jetzt noch einmal anfordern.";
    };
    const erneutStarten = () => { erneutAnhalten(); erneutSeit = UHR.jetzt(); erneutStellen(); erneutUhr = setInterval(erneutStellen, 1000); };
    erneut.onclick = async () => {
      if (erneut.disabled || erneutLaeuft) return;
      erneutLaeuft = true; erneut.disabled = true; erneutSatz.textContent = ""; meldung(o, "");
      try {
        await api.linkAnfordern(mail, istApp ? undefined : location.origin + location.pathname);
        erneutLaeuft = false;
        erneutStarten();
        erneutSatz.textContent = "Wir haben dir die Mail noch einmal geschickt.";
      } catch (e) {
        erneutLaeuft = false;
        if (e instanceof B.BackendFehler && e.art === "zu_oft") { erneutStarten(); erneutSatz.textContent = "Gerade gingen zu viele Mails hinaus. Versuch es nach der Wartezeit noch einmal."; }
        else { erneut.disabled = false; erneutSatz.textContent = e instanceof B.BackendFehler && e.art === "offline" ? "Gerade keine Verbindung. Versuch es gleich noch einmal." : "Die Mail ging nicht noch einmal hinaus. " + fehlerText(e); }
      }
    };
    // Adresse ändern: zurück zu Schritt 1 mit der bisherigen Adresse im Feld, die Bedingungen bleiben angehakt; von dort geht es normal weiter.
    o.querySelector("#ko-adresse").onclick = () => {
      erneutAnhalten(); erneutLaeuft = false;
      schritt = 1; meldung(o, "");
      o.querySelector("#ko-schritt2").style.display = "none"; erneutZeile.style.display = "none";
      o.querySelector("#ko-schritt1").style.display = "";
      o.querySelector("#ko-code").value = ""; erneutSatz.textContent = ""; erneutRest.textContent = "";
      const feld = o.querySelector("#ko-mail"); feld.value = mail.trim();
      weiter.textContent = "Code senden"; feld.focus();
    };
    weiter.onclick = async () => {
      weiter.disabled = true; meldung(o, "");
      try {
        if (schritt === 1) {
          mail = o.querySelector("#ko-mail").value;
          // Ohne angenommene Nutzungsbedingungen geht keine Mail raus (Apple 1.2). Fehlen sie im Paket, meldet sich niemand an.
          if (!window.ROODLE_BEDINGUNGEN) { meldung(o, "Die Nutzungsbedingungen fehlen in dieser Fassung. Anmelden geht deshalb gerade nicht."); weiter.disabled = false; return; }
          if (!o.querySelector("#ko-bedingungen").checked) { meldung(o, "Bitte bestätige erst, dass du mindestens 18 bist und die Nutzungsbedingungen annimmst."); weiter.disabled = false; return; }
          pruef = api.istPruefAdresse(mail);
          if (pruef) {
            // Prüfzugang für Apple: keine Mail, sondern das Passwort, das in der Review-Notiz steht.
            schritt = 2;
            o.querySelector("#ko-schritt1").style.display = "none";
            o.querySelector("#ko-schritt2").style.display = "";
            o.querySelector("#ko-gesendet").textContent = "Prüfzugang: Gib das Passwort aus der Review-Notiz ein.";
            const feld = o.querySelector("#ko-code");
            feld.type = "password"; feld.inputMode = "text"; feld.autocomplete = "current-password";
            feld.placeholder = ""; o.querySelector("#ko-code-label").textContent = "Passwort";
            o.querySelector("#ko-vergessen-zeile").hidden = false;
            weiter.textContent = "Anmelden"; feld.focus();
            weiter.disabled = false; return;
          }
          await api.linkAnfordern(mail, istApp ? undefined : location.origin + location.pathname);
          schritt = 2;
          o.querySelector("#ko-schritt1").style.display = "none";
          o.querySelector("#ko-schritt2").style.display = "";
          o.querySelector("#ko-gesendet").textContent = `Wir haben eine Mail an ${mail.trim()} geschickt. Gib den Code aus der Mail hier ein, dann bist du angemeldet.${istApp ? "" : " Der Link in der Mail geht auch, dieses Fenster macht dann von selbst weiter."}`;
          erneutZeile.style.display = ""; erneutSatz.textContent = ""; erneutStarten();
          weiter.textContent = "Anmelden";
          o.querySelector("#ko-code").focus();
        } else {
          const nutzer = pruef ? await api.passwortAnmelden(mail, o.querySelector("#ko-code").value)
            : await api.codePruefen(mail, o.querySelector("#ko-code").value);
          erneutAnhalten(); merken(false); o.remove(); hinweis(`Angemeldet als ${nutzer.email}.`); neuzeichnen();
          NB.start(); vormerkNeuZeigen(); profilAnbieten(); HUNDE.abgleichen(); plusNeu("anmeldung");
          if (typeof opts.danach === "function") { try { opts.danach(); } catch (e) { /* das Formular bleibt über das Profil erreichbar */ } }
        }
      } catch (e) {
        if (e instanceof B.BackendFehler && e.art === "gesperrt") { erneutAnhalten(); gesperrtImDialog(o); return; }
        meldung(o, fehlerText(e));
      }
      weiter.disabled = false;
    };
  }
  // Die Sperre im Anmelden-Fenster: statt einer roten Fehlerzeile der ruhige Satz, und nur noch „Schließen“. Kein zweiter Versuch, kein Code-Feld.
  function gesperrtImDialog(o) {
    meldung(o, "");
    ["#ko-schritt1", "#ko-schritt2", "#ko-vergessen-zeile", "#ko-vergessen-satz", "#ko-weiter"].forEach((s) => { const x = o.querySelector(s); if (x) x.style.display = "none"; });
    const vergessen = o.querySelector("#ko-vergessen-zeile"); if (vergessen) vergessen.hidden = true;
    const akt = o.querySelector(".aktionen");
    if (akt && !o.querySelector("[data-ko-gesperrt]")) akt.insertAdjacentHTML("beforebegin", `<div role="status" data-ko-gesperrt>${sperrSatz("margin:0 0 4px")}</div>`);
    const zu = o.querySelector("#ko-zu"); if (zu) { zu.textContent = "Schließen"; zu.focus(); }
  }
  // Die Nutzungsbedingungen aus www/nutzungsbedingungen.js, als Blatt über dem Anmelden-Dialog.
  function bedingungenBlatt() {
    const b = window.ROODLE_BEDINGUNGEN;
    if (!b || !Array.isArray(b.absaetze)) { hinweis("Die Nutzungsbedingungen fehlen in dieser Fassung."); return; }
    const o = blatt("Nutzungsbedingungen", `<div data-bedingungen style="max-height:60vh;overflow:auto">
      <p class="klein" style="margin:0 0 8px">Stand ${esc(b.stand)}</p>
      ${(typeof b.absaetzeJetzt === "function" ? b.absaetzeJetzt(typeof PREMIUM_SICHTBAR !== "undefined" && PREMIUM_SICHTBAR === true) : b.absaetze).map(([t, x]) => `<h3 style="margin:10px 0 3px;font-size:0.9375rem">${esc(t)}</h3><p class="klein" style="margin:0">${esc(x)}</p>`).join("")}
    </div>
    <div class="aktionen"><button type="button" class="btn btn-sun" id="ko-bed-zu">Schließen</button></div>`);
    o.querySelector("#ko-bed-zu").onclick = () => o.remove();
  }
  // Nach dem ersten Anmelden: gibt es noch kein Profil im Konto, aber eines auf dem Gerät, fragt die App, ob es übernommen wird.
  async function profilAnbieten() {
    try {
      if (typeof S === "undefined" || !S.profil || S.profil.kurz === true) return;
      const r = await api.eigenesProfil();
      if (!r.daten) uebernehmenDialog();
    } catch (e) { /* offline oder Fehler: der Weg bleibt über die Zeile im Profil offen */ }
  }

  // Nach dem Hundeformular, angemeldet: Das Profil geht ohne zweite Frage ins Konto, denn dafür hat man sich gerade angemeldet
  // (Felix, 15.12.2026: „in einem flow“). Hat das Konto schon ein Profil, bleibt alles, wie es ist. Klappt das Speichern nicht,
  // kommt das bekannte Blatt mit Grund und „Nochmal versuchen“.
  async function profilInsKonto() {
    try {
      if (typeof S === "undefined" || !S.profil || S.profil.kurz === true || !api.angemeldet()) return;
      const r = await api.eigenesProfil();
      if (r.daten) return;
      const profil = S.profil, stadt = S.stadt;
      await api.profilSpeichern(profil, stadt);
      const offen = await api.stadtOffen(stadt);
      hinweis(offen ? "Dein Hundeprofil liegt jetzt im Konto." : "Dein Hundeprofil liegt jetzt im Konto. Andere sehen es, sobald genug Nachbarn in deiner Stadt dabei sind.");
      neuzeichnen();
    } catch (e) { try { uebernehmenDialog(); } catch (x) { /* der Weg über die Kontokarte bleibt */ } }
  }

  // ---------- Profil ins Konto und zurück ----------
  function uebernehmenDialog() {
    if (typeof S === "undefined" || !S.profil) { hinweis("Auf diesem Gerät gibt es noch kein Profil."); return; }
    const o = blatt("Profil ins Konto übernehmen", `
      <p class="klein" style="margin:0 0 10px">Dein Profil und das Foto deines Hundes werden im Konto gespeichert, damit du sie auf anderen Geräten wiederfindest. Sehen können sie andere Nachbarn erst, wenn deine Stadt offen ist. Auf diesem Gerät bleibt alles, wie es ist.</p>
      ${FEHLERZEILE}
      <div class="aktionen"><button type="button" class="btn btn-ghost" id="ko-zu">Nicht jetzt</button><button type="button" class="btn btn-sun" id="ko-ja">Übernehmen</button></div>`);
    o.querySelector("#ko-zu").onclick = () => o.remove();
    const ja = o.querySelector("#ko-ja");
    ja.onclick = async () => {
      ja.disabled = true; meldung(o, "");
      try {
        await api.profilSpeichern(S.profil, S.stadt);
        const offen = await api.stadtOffen(S.stadt);
        o.remove();
        hinweis(offen ? "Dein Profil liegt jetzt im Konto." : "Dein Profil liegt jetzt im Konto. Deine Stadt ist noch nicht offen: andere sehen dich erst, wenn genug Nachbarn dabei sind.");
        neuzeichnen();
        if (S.tab === "entdecken" && NB.aktiv()) NB.deck();
      } catch (e) {
        // Ein ruhiger Satz mit Grund, was im Konto und was auf dem Gerät gilt, und derselbe Knopf heißt „Nochmal versuchen“.
        // Das Gerät ändert profilSpeichern nie; im Konto bleibt der bisherige Stand, außer überschriebene Fotos kamen nicht zurück (fotoSchonNeu).
        const grund = e instanceof B.BackendFehler && e.art === "offline" ? "Gerade keine Verbindung." : fehlerText(e);
        const konto = e && e.fotoSchonNeu ? "Im Konto liegt vielleicht schon das neue Foto, alles andere ist der bisherige Stand." : "Im Konto bleibt der bisherige Stand.";
        meldung(o, `Nicht gespeichert. ${grund} ${konto} Auf diesem Gerät bleibt alles, wie es ist.`);
        if (e instanceof B.BackendFehler && (e.art === "offline" || e.art === "server")) ja.textContent = "Nochmal versuchen";
      }
      ja.disabled = false;
    };
  }
  function holenDialog() {
    const o = blatt("Profil aus dem Konto holen", `
      <p class="klein" style="margin:0 0 10px">Das Profil im Konto ersetzt das Profil auf diesem Gerät. Deine Runden und die Rückschau bleiben.</p>
      ${FEHLERZEILE}
      <div class="aktionen"><button type="button" class="btn btn-ghost" id="ko-zu">Abbrechen</button><button type="button" class="btn btn-sun" id="ko-ja">Holen</button></div>`);
    o.querySelector("#ko-zu").onclick = () => o.remove();
    const ja = o.querySelector("#ko-ja");
    ja.onclick = async () => {
      ja.disabled = true; meldung(o, "");
      try {
        const r = await api.eigenesProfil();
        // Ein alter Stand aus dem Zwischenspeicher ersetzt nie das Profil auf dem Gerät.
        if (r.offline) throw new B.BackendFehler("offline", "Gerade keine Verbindung.");
        if (!r.daten) { meldung(o, "Im Konto liegt noch kein Profil."); ja.disabled = false; return; }
        const p = B.zeileZuProfil(r.daten);
        const pfade = p._fotoPfade, stadt = p._stadt;
        delete p._fotoPfade; delete p._stadt;
        if (pfade.hund) p.hundFoto = await api.fotoLaden(pfade.hund);
        if (pfade.mensch) p.foto = await api.fotoLaden(pfade.mensch);
        const hatteProfil = !!S.profil;
        S.profil = p;
        const ziel = STAEDTE[stadt] ? stadt : S.stadt;
        if (hatteProfil) stadtWechseln(ziel); else S.stadt = ziel;
        sichern(); entwurfLoeschen(); o.remove(); starteApp();
        hinweis("Dein Profil aus dem Konto ist da.");
      } catch (e) { meldung(o, "Nicht geholt. " + fehlerText(e)); ja.disabled = false; }
    };
  }

  // plus gilt sofort nach der Anmeldung (Vorgang 2026-12-19-2250): Nach jeder erfolgreichen Anmeldung fragt www/premium.js den Stand von
  // plus beim Server neu, an der Sperre von fünf Minuten vorbei; beim Abmelden, Löschen und Ablauf gilt sofort kein plus. Ohne premium.js
  // oder ohne Schalter tut es nichts.
  function plusNeu(grund) {
    try { const P = window.ROODLE_PREMIUM; if (P && typeof P.plusAuffrischen === "function") P.plusAuffrischen(grund); } catch (e) { /* plus gilt dann nach dem nächsten Anlass */ }
  }

  async function abmelden() {
    await api.abmelden();
    NB.ende(); vormerkNeuZeigen(); neuzeichnen(); hinweis("Abgemeldet. Dein Profil auf diesem Gerät bleibt.");
  }

  // ---------- Zugang: Passwort und E-Mail ändern ----------
  // Zwei getrennte Formulare mit je dem aktuellen Passwort. Fehler und Erfolg stehen am Formular, nicht als Popup. Nach jedem
  // Versuch sind die Passwortfelder leer; die Adresse bleibt stehen. Die neue Adresse gilt erst nach dem Klick auf den Link in der Mail.
  function zugangDialog() {
    if (!api.mitPasswort() || (typeof api.istPruefAdresse === "function" && api.istPruefAdresse((api.nutzer() || {}).email))) return;
    const feld =(id, label, art, auto) => `<div class="feld" style="margin-bottom:8px"><label for="${id}">${label}</label>
      <input id="${id}" type="${art}" autocomplete="${auto}"${art === "email" ? ' inputmode="email" autocapitalize="none"' : ""}></div>`;
    const o = blatt("Zugang", `
      <p class="klein" style="margin:0 0 10px">Beides geht nur mit deinem aktuellen Passwort. Meldest du dich per Code aus der Mail an, hast du kein Passwort, und die Änderung geht hier nicht.</p>
      <form data-zg="passwort" novalidate style="margin:0 0 14px">
        <p class="caps" style="margin:0 0 4px">Passwort ändern</p>
        ${feld("zg-p-alt", "Aktuelles Passwort", "password", "current-password")}
        ${feld("zg-p-neu", "Neues Passwort (mindestens 8 Zeichen)", "password", "new-password")}
        ${feld("zg-p-neu2", "Neues Passwort noch einmal", "password", "new-password")}
        <p class="fehler" data-zg-fehler role="alert" style="display:none"></p>
        <p class="klein" data-zg-ok role="status" style="display:none"></p>
        <button type="submit" class="btn btn-sun">Passwort ändern</button>
      </form>
      <form data-zg="email" novalidate style="margin:0 0 6px;padding-top:12px;border-top:1px solid var(--edge)">
        <p class="caps" style="margin:0 0 4px">E-Mail-Adresse ändern</p>
        <p class="klein" style="margin:0 0 6px">Jetzt: ${esc((api.nutzer() || {}).email || "")}</p>
        ${feld("zg-m-alt", "Aktuelles Passwort", "password", "current-password")}
        ${feld("zg-m-neu", "Neue E-Mail-Adresse", "email", "email")}
        <p class="fehler" data-zg-fehler role="alert" style="display:none"></p>
        <p class="klein" data-zg-ok role="status" style="display:none"></p>
        <button type="submit" class="btn btn-sun">Adresse ändern</button>
      </form>
      <div class="aktionen"><button type="button" class="btn btn-ghost" id="ko-zu">Schließen</button></div>`);
    o.querySelector("#ko-zu").onclick = () => o.remove();
    const text = (e) => (e instanceof B.BackendFehler && e.art === "offline"
      ? "Gerade keine Verbindung, bitte später noch einmal versuchen. Es wurde nichts geändert." : fehlerText(e));
    const verdrahten = (name, tun) => {
      const form = o.querySelector(`[data-zg="${name}"]`);
      const fehler = form.querySelector("[data-zg-fehler]"), ok = form.querySelector("[data-zg-ok]");
      const knopf = form.querySelector("button[type=submit]");
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (knopf.disabled) return;
        knopf.disabled = true; fehler.style.display = "none"; ok.style.display = "none";
        try { ok.textContent = await tun(form); ok.style.display = ""; }
        catch (x) { fehler.textContent = text(x); fehler.style.display = ""; }
        form.querySelectorAll("input[type=password]").forEach((i) => { i.value = ""; });
        knopf.disabled = false;
      });
    };
    verdrahten("passwort", async (f) => {
      await api.passwortAendern(f.querySelector("#zg-p-alt").value, f.querySelector("#zg-p-neu").value, f.querySelector("#zg-p-neu2").value);
      return "Dein Passwort ist geändert. Ab jetzt gilt das neue.";
    });
    verdrahten("email", async (f) => {
      const r = await api.emailAendern(f.querySelector("#zg-m-alt").value, f.querySelector("#zg-m-neu").value, istApp ? undefined : location.origin + location.pathname);
      if (!r.ausstehend) { neuzeichnen(); return "Deine Adresse ist geändert."; }
      f.querySelector("#zg-m-neu").value = "";
      return `Wir haben einen Link an ${r.adresse} geschickt. Bis du ihn öffnest, gilt weiter die alte Adresse. Falls auch an die alte Adresse eine Bestätigung geht, brauchst du beide Links.`;
    });
  }

  // ---------- Meine Daten herunterladen (DSGVO Art. 15 und 20) ----------
  // Das Dokument stellt der Server aus (schema-017) und enthält nur Eigenes; hier wird es nur als Datei angeboten: im Teilen-Blatt,
  // wo es eines gibt (iPhone-App), sonst als Download. Nichts davon bleibt in der App gespeichert.
  async function datenHerunterladen() {
    let doc;
    try { doc = await api.meineDaten(); }
    catch (e) { hinweis("Die Daten kommen gerade nicht. " + fehlerText(e)); return; }
    const tag = new Date().toISOString().slice(0, 10);
    const name = `roodle-meine-daten-${tag}.json`;
    const inhalt = JSON.stringify(doc, null, 2);
    try {
      const datei = typeof File === "function" ? new File([inhalt], name, { type: "application/json" }) : null;
      if (datei && navigator.canShare && navigator.canShare({ files: [datei] })) {
        await navigator.share({ files: [datei], title: "Meine Daten bei roodle" });
        return;
      }
    } catch (e) { if (e && e.name === "AbortError") return; /* sonst weiter mit dem Download */ }
    const url = URL.createObjectURL(new Blob([inhalt], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url; a.download = name; a.hidden = true;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    hinweis("Deine Daten sind als Datei heruntergeladen.");
  }

  // ---------- Konto löschen ----------
  // Abo-Hinweis (Vorgang 2026-12-14-0304): Nur mit PREMIUM_SICHTBAR gibt es den Platz und die Frage an premium.js. Der Dialog öffnet sofort;
  // sagt der Server ja (oder ist er stumm und sagte zuletzt ja), steht danach der Satz zum Abo bei Apple und „Abo verwalten“ darin. Das
  // Löschen bleibt die ganze Zeit möglich und läuft wie ohne Hinweis.
  function loeschenDialog() {
    const plusAn = typeof PREMIUM_SICHTBAR !== "undefined" && PREMIUM_SICHTBAR === true;
    const o = blatt("Konto löschen", `
      <p class="klein" style="margin:0 0 10px">Das löscht dein Konto bei roodle endgültig: Profil, Fotos, Wuffs, Matches und alle Nachrichten. Andere sehen dich dann nicht mehr. Das lässt sich nicht rückgängig machen.</p>
      ${plusAn ? "<div data-abo-platz></div>" : ""}
      <label class="klein" style="display:flex;gap:8px;align-items:flex-start;margin:0 0 10px"><input type="checkbox" id="ko-lokal" style="margin-top:3px"><span>Auch löschen, was auf diesem Gerät gespeichert ist (Profil, Rückschau, Runden). Ohne Haken bleibt es hier.</span></label>
      ${FEHLERZEILE}
      <div class="aktionen"><button type="button" class="btn btn-sun" id="ko-zu">Behalten</button><button type="button" class="btn btn-ghost btn-gefahr" id="ko-ja">Konto endgültig löschen</button></div>`);
    o.querySelector("#ko-zu").onclick = () => o.remove();
    const P = window.ROODLE_PREMIUM;
    if (plusAn && P && typeof P.loeschHinweis === "function") {
      Promise.resolve().then(() => P.loeschHinweis()).then((zeigen) => {
        const platz = o.querySelector("[data-abo-platz]");
        if (zeigen !== true || !platz || !o.isConnected) return;
        platz.innerHTML = `<p class="klein" data-abo-hinweis role="status" style="margin:0 0 8px">${esc(P.aboLoeschenSatz())}</p>
          <button type="button" class="btn btn-ghost" data-abo-verwalten style="margin:0 0 10px">Abo verwalten</button>`;
        platz.querySelector("[data-abo-verwalten]").onclick = () => P.aboVerwalten();
      }).catch(() => { /* ohne Antwort kein Hinweis, das Löschen bleibt */ });
    }
    const ja = o.querySelector("#ko-ja");
    ja.onclick = async () => {
      ja.disabled = true; meldung(o, "");
      try {
        await api.kontoLoeschen();
        NB.ende();
        if (o.querySelector("#ko-lokal").checked) {
          localStorage.removeItem("roodle-app");
          if (typeof entwurfLoeschen === "function") entwurfLoeschen();
          location.reload();
          return;
        }
        o.remove(); vormerkNeuZeigen(); neuzeichnen(); hinweis("Dein Konto ist gelöscht.");
      } catch (e) { meldung(o, "Dein Konto wurde nicht gelöscht. " + fehlerText(e)); ja.disabled = false; }
    };
  }

  // ---------- Melden und Blockieren (Apple 1.2) ----------
  const GRUENDE = [["belaestigung", "Belästigung oder Drohung"], ["unangemessen", "Unangemessene Inhalte"],
    ["fake", "Fälschung oder Fake-Profil"], ["gefahr", "Gefahr für Mensch oder Tier"], ["anderes", "Etwas anderes"]];
  // Kein Grund ist vorausgewählt (Q1 Fund 2, 22.11.2026): Eine Meldung braucht eine bewusste Wahl. Wer ohne Wahl auf „Melden“ tippt,
  // liest einen Satz in der Fehlerzeile, und es geht nichts hinaus.
  const GRUND_FEHLT = "Bitte wähle erst einen Grund.";
  const gewaehlterGrund = (o) => { const r = o.querySelector('input[name="ko-grund"]:checked'); return r ? r.value : ""; };
  // person: { id, name }. danach(): wird nach dem Erfolg gerufen, damit die Ansicht die Person entfernen kann.
  // nachricht: { id, text } meldet eine einzelne empfangene Chat-Nachricht (schema-020) statt der Person; dann ohne Blockieren.
  function meldenDialog(person, danach, nachricht) {
    if (nachricht) return nachrichtMeldenDialog(person, nachricht);
    const name = esc(person.name || "diese Person");
    const o = blatt("Melden", `
      <p class="klein" style="margin:0 0 8px">Was ist mit ${name}? Die Meldung sieht nur das roodle-Team, ${name} erfährt nichts davon.</p>
      <div role="radiogroup" aria-label="Grund der Meldung">${GRUENDE.map(([w, t]) =>
        `<label style="display:flex;gap:8px;align-items:center;padding:6px 0"><input type="radio" name="ko-grund" value="${w}"><span>${esc(t)}</span></label>`).join("")}</div>
      <textarea id="ko-text" maxlength="1000" placeholder="Was ist passiert? (freiwillig)" aria-label="Was ist passiert, freiwillig" style="width:100%;height:80px;margin-top:6px;font-size:1rem"></textarea>
      ${FEHLERZEILE}
      <div class="aktionen"><button type="button" class="btn btn-ghost" id="ko-zu">Abbrechen</button><button type="button" class="btn btn-sun" id="ko-ja">Melden</button></div>`);
    o.querySelector("#ko-zu").onclick = () => o.remove();
    const ja = o.querySelector("#ko-ja");
    ja.onclick = async () => {
      const grund = gewaehlterGrund(o);
      if (!grund) { meldung(o, GRUND_FEHLT); return; }
      ja.disabled = true; meldung(o, "");
      try {
        await api.melden(person.id, grund, o.querySelector("#ko-text").value);
        o.remove();
        meldenDanke(person, danach);
      } catch (e) { meldung(o, "Nicht gemeldet. " + fehlerText(e)); ja.disabled = false; }
    };
  }
  // Eine einzelne Nachricht melden: dieselbe Grundliste, die Nachricht steht als Zitat darüber. Die Person wird nicht blockiert, das Match
  // bleibt, und die Bestätigung ist ein Satz. Ohne Verbindung bleibt das Blatt mit dem gewählten Grund offen, und derselbe Knopf heißt
  // „Nochmal versuchen“; ein zweiter Tipp während des Sendens zählt nicht. Eine schon gemeldete Nachricht sagt es ruhig.
  const NACHRICHT_DANKE = "Danke, wir schauen uns die Nachricht an.";
  function nachrichtMeldenDialog(person, nachricht) {
    const name = esc(person.name || "diese Person");
    const o = blatt("Nachricht melden", `
      <p class="klein" style="margin:0 0 8px">Was ist mit dieser Nachricht? Die Meldung sieht nur das roodle-Team, ${name} erfährt nichts davon und wird nicht blockiert.</p>
      <blockquote data-nm-zitat style="margin:0 0 8px;padding:8px 12px;border-left:3px solid var(--edge);font-size:0.875rem;word-break:break-word">${esc(nachricht.text)}</blockquote>
      <div role="radiogroup" aria-label="Grund der Meldung">${GRUENDE.map(([w, t]) =>
        `<label style="display:flex;gap:8px;align-items:center;padding:6px 0"><input type="radio" name="ko-grund" value="${w}"><span>${esc(t)}</span></label>`).join("")}</div>
      <textarea id="ko-text" maxlength="1000" placeholder="Was ist passiert? (freiwillig)" aria-label="Was ist passiert, freiwillig" style="width:100%;height:80px;margin-top:6px;font-size:1rem"></textarea>
      ${FEHLERZEILE}
      <div class="aktionen"><button type="button" class="btn btn-ghost" id="ko-zu">Abbrechen</button><button type="button" class="btn btn-sun" id="ko-ja" data-nm-ja>Melden</button></div>`);
    o.querySelector("#ko-zu").onclick = () => o.remove();
    const ja = o.querySelector("#ko-ja");
    ja.onclick = async () => {
      if (ja.disabled) return;
      const grund = gewaehlterGrund(o);
      if (!grund) { meldung(o, GRUND_FEHLT); return; }
      ja.disabled = true; meldung(o, "");
      try {
        const r = await api.nachrichtMelden(person.id, nachricht.id, nachricht.text, grund, o.querySelector("#ko-text").value);
        o.remove();
        if (r.schon) hinweis("Diese Nachricht hast du schon gemeldet. Wir schauen sie uns an.");
        else if (!r.bezug) hinweis("Danke, wir schauen uns das an. Die Meldung ging vorerst ohne Bezug auf die einzelne Nachricht an uns.");
        else hinweis(NACHRICHT_DANKE);
      } catch (e) {
        const offline = e instanceof B.BackendFehler && e.art === "offline";
        const abgelehnt = e instanceof B.BackendFehler && e.art === "abgelehnt";
        meldung(o, offline ? "Gerade keine Verbindung. Die Nachricht ist noch nicht gemeldet." : abgelehnt ? "Diese Nachricht lässt sich nicht melden." : "Nicht gemeldet. " + fehlerText(e));
        ja.textContent = "Nochmal versuchen"; ja.disabled = false;
      }
    };
  }
  // Die Person von der Match-Karte aus melden und dabei ihren Gruß zum Wuff mitschicken (Vorgang 2026-12-20-1951). Dieselbe Grundliste und
  // dieselbe Bestätigung wie an der Profilkarte; der Gruß steht als Zitat im Blatt und geht wörtlich als Abschrift mit (grussMelden in
  // backend.js). Ohne Verbindung bleibt das Blatt mit dem gewählten Grund offen, derselbe Knopf heißt „Nochmal versuchen“; ein zweiter Tipp
  // während des Sendens zählt nicht. Ein schon gemeldeter Gruß sagt es ruhig. gruss: { matchId, text }.
  const GRUSS_SCHON = "Diesen Gruß hast du schon gemeldet.";
  function grussMeldenDialog(person, danach, gruss) {
    const name = esc(person.name || "diese Person");
    const o = blatt("Melden", `
      <p class="klein" style="margin:0 0 8px">Was ist mit ${name}? Die Meldung sieht nur das roodle-Team, ${name} erfährt nichts davon.</p>
      <p class="klein" style="margin:0 0 4px">Der Gruß geht als Abschrift mit:</p>
      <blockquote data-gm-zitat style="margin:0 0 8px;padding:8px 12px;border-left:3px solid var(--edge);font-size:0.875rem;word-break:break-word">${esc(gruss.text)}</blockquote>
      <div role="radiogroup" aria-label="Grund der Meldung">${GRUENDE.map(([w, t]) =>
        `<label style="display:flex;gap:8px;align-items:center;padding:6px 0"><input type="radio" name="ko-grund" value="${w}"><span>${esc(t)}</span></label>`).join("")}</div>
      <textarea id="ko-text" maxlength="1000" placeholder="Was ist passiert? (freiwillig)" aria-label="Was ist passiert, freiwillig" style="width:100%;height:80px;margin-top:6px;font-size:1rem"></textarea>
      ${FEHLERZEILE}
      <div class="aktionen"><button type="button" class="btn btn-ghost" id="ko-zu">Abbrechen</button><button type="button" class="btn btn-sun" id="ko-ja" data-gm-ja>Melden</button></div>`);
    o.querySelector("#ko-zu").onclick = () => o.remove();
    const ja = o.querySelector("#ko-ja");
    ja.onclick = async () => {
      if (ja.disabled) return;
      const grund = gewaehlterGrund(o);
      if (!grund) { meldung(o, GRUND_FEHLT); return; }
      ja.disabled = true; meldung(o, "");
      try {
        const r = await api.grussMelden(person.id, gruss.matchId, gruss.text, grund, o.querySelector("#ko-text").value);
        o.remove();
        if (r.schon) { hinweis(GRUSS_SCHON); return; }
        meldenDanke(person, danach);
      } catch (e) {
        const offline = e instanceof B.BackendFehler && e.art === "offline";
        meldung(o, offline ? "Gerade keine Verbindung. Der Gruß ist noch nicht gemeldet." : "Nicht gemeldet. " + fehlerText(e));
        ja.textContent = "Nochmal versuchen"; ja.disabled = false;
      }
    };
  }
  // Die Bestätigung nach dem Melden einer Person, an der Profilkarte, im Chat und an der Match-Karte. Die Frist steht dort, wo man meldet
  // (Q1 Fund 7), im Wortlaut der Datenschutzseite (store/datenschutz.html, Melden).
  function meldenDanke(person, danach) {
    const name = esc(person.name || "diese Person");
    const o2 = blatt("Danke", `<p class="klein" data-melden-frist style="margin:0 0 10px">Die Meldung ist beim roodle-Team angekommen. Wir sehen jede Meldung innerhalb von 72 Stunden an, auch am Wochenende. Willst du ${name} auch blockieren?</p>
      <div class="aktionen"><button type="button" class="btn btn-ghost" id="ko-fertig">Nur melden</button><button type="button" class="btn btn-sun" id="ko-block">Auch blockieren</button></div>`);
    o2.querySelector("#ko-fertig").onclick = () => { o2.remove(); if (danach) danach("gemeldet"); };
    o2.querySelector("#ko-block").onclick = () => { o2.remove(); blockierenDialog(person, danach); };
  }
  function blockierenDialog(person, danach) {
    const name = esc(person.name || "diese Person");
    const o = blatt("Blockieren", `
      <p class="klein" style="margin:0 0 10px">${name} sieht dich dann nicht mehr, ihr könnt euch nicht schreiben, und ein Match mit ${name} verschwindet bei euch beiden. Aufheben kannst du das im Profil unter Konto, Blockiert.</p>
      ${FEHLERZEILE}
      <div class="aktionen"><button type="button" class="btn btn-ghost" id="ko-zu">Abbrechen</button><button type="button" class="btn btn-sun" id="ko-ja">Blockieren</button></div>`);
    o.querySelector("#ko-zu").onclick = () => o.remove();
    const ja = o.querySelector("#ko-ja");
    ja.onclick = async () => {
      ja.disabled = true; meldung(o, "");
      try { await api.blockieren(person.id, person.name); o.remove(); hinweis(`${person.name || "Die Person"} ist blockiert.`); if (danach) danach("blockiert"); }
      catch (e) { meldung(o, "Nicht blockiert. " + fehlerText(e)); ja.disabled = false; }
    };
  }
  // Die Liste „Blockiert“ im Profil: jede blockierte Person mit „Blockierung aufheben“, sofort und ohne Rückfrage (man kann erneut blockieren).
  // Ohne Verbindung bleibt die Liste, wie sie ist, und eine ruhige Meldung sagt es. Die blockierte Person erfährt von nichts.
  const BLOCK_OFFLINE = "Gerade keine Verbindung, bitte später noch einmal versuchen.";
  const blockFehler = (e) => (e instanceof B.BackendFehler && e.art === "offline" ? BLOCK_OFFLINE : fehlerText(e));
  async function blockierteDialog() {
    const o = blatt("Blockiert", `<div id="ko-liste"><p class="klein">Einen Moment.</p></div>${FEHLERZEILE}
      <div class="aktionen"><button type="button" class="btn btn-sun" id="ko-zu">Schließen</button></div>`);
    o.querySelector("#ko-zu").onclick = () => o.remove();
    const liste = o.querySelector("#ko-liste");
    let beschaeftigt = false;
    const zeigen = async () => {
      const rows = await api.blockierte();
      liste.innerHTML = rows.length
        ? rows.map((r) => `<div style="display:flex;align-items:center;gap:8px;justify-content:space-between;padding:6px 0"><span>${esc(r.name || "Blockierte Person")}</span><button type="button" class="btn btn-ghost" data-auf="${esc(r.an)}" aria-label="Blockierung aufheben: ${esc(r.name || "Blockierte Person")}">Blockierung aufheben</button></div>`).join("")
        : `<p class="klein">Du hast niemanden blockiert.</p>`;
    };
    liste.addEventListener("click", async (e) => {
      const b = e.target.closest("[data-auf]"); if (!b || beschaeftigt) return;
      beschaeftigt = true; b.disabled = true; meldung(o, "");
      try { await api.blockadeAufheben(b.dataset.auf); await zeigen(); hinweis("Blockierung aufgehoben."); meldung(o, ""); }
      catch (err) { meldung(o, "Nicht aufgehoben. " + blockFehler(err)); b.disabled = false; }
      beschaeftigt = false;
    });
    try { await zeigen(); } catch (e) { liste.innerHTML = ""; meldung(o, blockFehler(e)); }
  }

  // ---------- Nachbarn aus dem Konto: Entdecken, Matches, Chats (Etappe c und d, 19.10.2026) ----------
  // app.js ruft das aus zeigeDeck, zeigeMatches und zeigeChats auf, aber nur, wenn jemand angemeldet ist und auf dem Gerät
  // ein Hundeprofil hat (nachbarnAusKonto in app.js). Sonst bleiben die Reiter leer wie in Version 1.0.
  // Ehrlich: jedes Profil, jedes Match und jede Nachricht kommt vom Server, nichts trägt „Beispiel“, nichts ist erfunden.
  // Offline zeigen Matches und Chats den letzten Stand mit Uhrzeit, Entdecken zeigt dann nichts. Eine Chat-Nachricht, die nicht ankam,
  // bleibt im Eingabefeld mit einem ruhigen Satz darunter und geht erst mit einem neuen Tipp auf Senden hinaus, nie von selbst (feldSenden).
  // Fairness: die Reihenfolge rechnet passung() aus app.js (Größe, Energie, Spiel, Verträglichkeit, Alter, Nähe, Zeiten).
  const NB = (() => {
    const z = { matches: [], matchesStand: null, verlauf: {}, gruesse: {}, wuffs: 0, deck: null, chat: null, ausstehend: {}, feld: {}, beendet: null, live: null, zeichnung: 0 };
    let lokalNr = 0;
    let hinweisChat = null;   // in welchem geöffneten Chat der einmalige Hinweis zum Melden gerade steht (bis zum nächsten Öffnen)
    const main = () => document.querySelector("main");
    const kopf = (t) => { const k = document.getElementById("kopfrechts"); if (k) { k.textContent = t || ""; k.title = ""; } };
    const ich = () => (api.nutzer() || {}).id;
    const aktiv = () => api.angemeldet() && typeof S !== "undefined" && !!S.profil && hier();
    const uhr = (iso) => {
      const d = new Date(iso); if (!Number.isFinite(d.getTime())) return "";
      const hm = d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
      return d.toDateString() === new Date().toDateString() ? `heute ${hm}` : `${d.getDate()}.${d.getMonth() + 1}., ${hm}`;
    };
    const offlineZeile = (stand) => `<p class="klein" role="status" data-nb-offline style="margin:0 0 10px">Offline. Das ist der Stand von ${esc(uhr(stand))}. Neues kommt, sobald wieder Netz da ist.</p>`;
    const knopf = (id, t, art) => `<button type="button" class="btn ${art || "btn-sun"}" id="${id}" style="width:100%;margin-top:12px">${esc(t)}</button>`;
    const karteLeer = (kopfText, text, extra) => el(`<div class="card deck-leer" data-nb-leer><p class="gross">${esc(kopfText)}</p>${text ? `<p>${typeof mailGanz === "function" ? mailGanz(esc(text)) : esc(text)}</p>` : ""}${extra || ""}</div>`);
    // Entdecken unter der Schwelle (Vorgang 2026-12-02-1512, Felix' Roadmap-Punkt „Entdecken ohne Profile ehrlich beantworten“): genau dieser
    // eine Satz und der Weg zu den Runden, kein Mensch, keine Zahl, kein Lockruf zum Wiederkommen, kein Kartenstapel. Gemessen in
    // scripts/schwelle-messen.mjs. Wortlaut seit Vorgang 2026-12-15-0923 (Roadmap roodle, „Nachbarn-Ansicht bei weniger als 50 Profilen
    // ehrlich leer“): „wir melden uns nicht“ heißt, roodle schickt dazu keine Mitteilung.
    const UNTER_SCHWELLE_SATZ = "In deiner Stadt sind noch nicht genug Nachbarn dabei, wir melden uns nicht.";
    // Der echte Stand unter der Schwelle (Vorgang 2026-12-05-1211, Roadmap roodle „Stadt unter der Schwelle sagt, wie viele Profile fehlen“):
    // Mit dem Schalter an nennt derselbe Leerzustand die Zahl der Profile der Stadt und die Grenze, beide aus der Datenbank (stadt_stand,
    // schema-023), „n von 50 Profilen“. Kein Mensch, kein Einladen, kein „nur noch“. Aus (Stand seit 02.12.2026: keine Zahl im Leerzustand)
    // bleibt der Satz oben; fehlt die Antwort oder passt sie nicht, ebenso. Umlegen nur auf Felix' Wort. Gemessen in scripts/schwelle-messen.mjs.
    const SCHWELLE_STAND = false;
    // Das Ende des Stapels, wenn alle Nachbarn der Stadt gezeigt sind (Vorgang 2026-12-15-1339).
    const STAPEL_ENDE_SATZ = "Du hast alle Nachbarn in deiner Stadt gesehen.";
    const standSatz = (st) => `Hier sind noch nicht genug Nachbarn: ${st.profile} von ${st.grenze} Profilen.`;
    const STAND_DANACH = "Bis dahin findest du die Runden.";
    // Ein Profil vom Server im Format, das passung() und paarName() aus app.js kennen. Das Alter des Menschen steht nur da,
    // wenn er es zeigen will; Geschlecht und Kastriert schärfen nur die Hinweise, nie die Zahl (Fairness-Gesetz).
    // Aus einer anderen Stadt (alle Städte offen, schema-037): das Viertel trägt den Namen der Stadt, damit niemand „Mitte“ in Kiel für
    // „Mitte“ in Jena hält; die Entfernung entfällt dann, weil das Viertel in der eigenen Stadt nicht vorkommt.
    function nachbar(zeile) {
      const p = B.zeileZuProfil(zeile);
      const fremd = zeile.stadt && typeof S !== "undefined" && S && zeile.stadt !== S.stadt;
      if (fremd) p.viertel = `${p.viertel}, ${(typeof STAEDTE !== "undefined" && STAEDTE[zeile.stadt] && STAEDTE[zeile.stadt].name) || zeile.stadt}`;
      return { ...p, id: zeile.id, halter: p.name, halterAlter: p.alterSichtbar ? p.halterAlter : null, halterBio: p.bio,
        geschlecht: p.hundGeschlecht, kastriert: p.kastriert === "nein" ? 0 : 1, fotoPfad: p._fotoPfade.hund, foto: null };
    }
    const mitPassung = (k) => ({ ...k, ...passung(k) });
    // Fotos liegen im geschützten Speicher; sie werden nachgeladen und erst dann eingesetzt.
    function fotoEinsetzen(wurzel) {
      wurzel.querySelectorAll("[data-nb-foto]").forEach((ort) => {
        const pfad = ort.dataset.nbFoto; if (!pfad) return;
        api.fotoLaden(pfad).then((d) => {
          if (!ort.isConnected) return;
          const img = document.createElement("img"); img.src = d; img.alt = ort.dataset.alt || ""; img.draggable = false;
          if (ort.dataset.klasse) img.className = ort.dataset.klasse;
          if (ort.dataset.stil) img.setAttribute("style", ort.dataset.stil);
          ort.replaceWith(img);
          const f = img.closest(".foto");
          if (f) { f.classList.remove("ohne-bild"); const l = f.querySelector(".leer"); if (l) l.remove(); }
        }, () => {
          // Ohne Foto bleibt der Platzhalter stehen; „lädt“ wäre dann gelogen.
          const l = ort.closest(".foto") && ort.closest(".foto").querySelector(".leer"); if (l) l.textContent = "Kein Foto";
        });
      });
    }
    // ---------- Abgelaufene Anmeldung ----------
    // Hat der Server das Erneuern der Anmeldung abgelehnt (backend.js, ablaufen), stehen in Entdecken, Matches und Chats statt leerer
    // Flächen ein Satz und „Neu anmelden“. Kein Netz bleibt „Gerade keine Verbindung.“, ein Serverfehler bleibt „Da klemmt etwas.“
    // Eine Sperre (schema-021) läuft denselben Weg, zeigt aber eine eigene Karte: den Satz mit der Adresse, ohne „Neu anmelden“.
    const gesperrt = () => !!api.gesperrt() && !api.angemeldet() && typeof S !== "undefined" && !!S.profil;
    const abgelaufen = () => (!!api.abgelaufen() || !!api.gesperrt()) && !api.angemeldet() && typeof S !== "undefined" && !!S.profil;
    function sperrKarte() {
      const k = el(`<div class="card deck-leer" data-nb-leer data-nb-gesperrt role="status"><p class="gross">Konto gesperrt.</p>${sperrSatz("")}${knopf("nb-ohne-konto", "Ohne Konto weiter", "btn-ghost")}</div>`);
      k.querySelector("#nb-ohne-konto").onclick = () => { api.ablaufVergessen(); ende(); neuzeichnen(); };
      return k;
    }
    function ablaufKarte() {
      if (gesperrt()) return sperrKarte();
      const k = karteLeer("Deine Anmeldung ist abgelaufen.", "Melde dich neu an, dann geht es hier weiter. Was du in einem Chat angefangen hast, bleibt auf diesem Gerät.",
        (kontakt() ? `<p class="klein">${typeof mailGanz === "function" ? mailGanz(esc(kontakt())) : esc(kontakt())}</p>` : "") + knopf("nb-neu-anmelden", "Neu anmelden") + knopf("nb-ohne-konto", "Ohne Konto weiter", "btn-ghost"));
      k.setAttribute("role", "status"); k.setAttribute("data-nb-abgelaufen", "");
      k.querySelector("#nb-neu-anmelden").onclick = () => anmeldenDialog();
      k.querySelector("#nb-ohne-konto").onclick = () => { api.ablaufVergessen(); ende(); neuzeichnen(); };
      return k;
    }
    // Zeigt die Meldung im Reiter, wenn die Anmeldung abgelaufen ist; true heißt: erledigt, nichts weiter laden.
    function ablaufZeigen(m) {
      if (!abgelaufen()) return false;
      kopf(""); document.body.classList.remove("deck-fest");
      m.innerHTML = ""; m.appendChild(ablaufKarte());
      return true;
    }
    // Läuft die Anmeldung mitten in der Arbeit ab (Echtzeit, Laden, Senden), zeigt der offene Reiter sofort die Meldung.
    // Der alte Stand dieser Seite geht weg (nach dem Neuanmelden lädt alles frisch); nur der offene Chat bleibt gemerkt. Was noch
    // ausstand (wird gesendet, nicht gesendet), wird Entwurf seines Chats, damit nichts Getipptes verloren geht.
    function ablaufBemerkt() {
      liveStoppen();
      Object.entries(z.ausstehend).forEach(([mid, l]) => (l || []).forEach((a) => { const schon = entwurf(mid).trim(); if (a.ausFeld && schon.includes(a.text)) return; entwurfSetzen(mid, schon ? `${schon} ${a.text}` : a.text); }));
      Object.assign(z, { matches: [], matchesStand: null, verlauf: {}, gruesse: {}, wuffs: 0, deck: null, ausstehend: {}, beendet: null, zeichnung: z.zeichnung + 1 });
      badges();
      if (typeof S === "undefined" || !["entdecken", "matches", "chats"].includes(S.tab)) return;
      const m = main(); if (m) ablaufZeigen(m);
    }

    // ---------- Entwurf je Chat ----------
    // Was im Feld steht, liegt nur auf diesem Gerät, und nur für das Konto, das es getippt hat (Kennung, auch nach dem Ablauf).
    const ENTWURF_KEY = "roodle-chat-entwurf";
    const wer = () => ich() || (api.abgelaufen() || {}).nutzer || null;
    function entwurfLesen() {
      try { const e = JSON.parse(localStorage.getItem(ENTWURF_KEY)); if (e && typeof e.nutzer === "string" && e.chats && typeof e.chats === "object") return e; } catch (x) { /* kaputt zählt als leer */ }
      return null;
    }
    function entwurf(mid) { const e = entwurfLesen(); return e && e.nutzer === wer() ? String(e.chats[mid] || "").slice(0, 2000) : ""; }
    function entwurfSetzen(mid, t) {
      const w = wer(); if (!w) return;
      let e = entwurfLesen(); if (!e || e.nutzer !== w) e = { nutzer: w, chats: {} };
      const s = String(t == null ? "" : t).slice(0, 2000);
      if (s.trim()) e.chats[mid] = s; else delete e.chats[mid];
      try { if (Object.keys(e.chats).length) localStorage.setItem(ENTWURF_KEY, JSON.stringify(e)); else localStorage.removeItem(ENTWURF_KEY); } catch (x) { /* Speicher voll: dann nur im Feld */ }
    }

    const fehlerKarte = (e, nochmal) => {
      if (abgelaufen()) return ablaufKarte();
      const offline = e instanceof B.BackendFehler && e.art === "offline";
      const k = karteLeer(offline ? "Gerade keine Verbindung." : "Da klemmt etwas.",
        offline ? `Ohne Netz zeigt ${MARKE} hier nichts, auch keinen alten Stand. Es geht nichts verloren. ${kontakt()}` : `${fehlerText(e)} ${kontakt()}`, knopf("nb-nochmal", "Nochmal versuchen"));
      k.querySelector("#nb-nochmal").onclick = nochmal;
      return k;
    };
    const ungelesen = (mid) => {
      const g = api.gelesenBis()[mid] || "";
      return ((z.verlauf[mid] && z.verlauf[mid].liste) || []).filter((n) => n.von !== ich() && n.erstellt > g).length;
    };
    // Matches: nur die, die nach `seit` (ms, letztes Öffnen des Reiters) entstanden sind; ohne `seit` alle.
    const neuSeit = (m, seit) => !Number.isFinite(seit) || Date.parse(m.erstellt) > seit;
    const zahlen = (seit) => ({ matches: aktiv() ? z.matches.filter((m) => neuSeit(m, seit)).length : 0, ungelesen: aktiv() ? z.matches.filter((m) => ungelesen(m.id) > 0).length : 0 });
    const badges = () => { try { if (typeof badgeMatches === "function") badgeMatches(); } catch (e) { /* Leiste noch nicht da */ } };

    // Der geladene Verlauf und was diese Seite schon zeigt, je Kennung einmal: Eine Nachricht, die während des Ladens live ankam oder
    // gerade gesendet wurde, fehlt in der Antwort noch und darf nicht wieder verschwinden. `vor` sind die Kennungen vor dem Laden (die
    // zählen nur, wenn der Server sie noch nennt); ohne Netz ist es null, dann bleibt alles, was schon da war.
    function verlaufZusammen(neu, mid, vor) {
      const da = (z.verlauf[mid] && z.verlauf[mid].liste) || [];
      const dazu = da.filter((n) => !(vor && vor.has(n.id)) && !neu.some((x) => x.id === n.id));
      return dazu.length ? [...neu, ...dazu].sort((x, y) => Date.parse(x.erstellt) - Date.parse(y.erstellt)) : neu;
    }
    async function matchesLaden() {
      // Meldet sich jemand während des Ladens ab, kommt nichts mehr in den Speicher dieser Seite.
      const fuer = ich(), gewechselt = () => ich() !== fuer;
      const r = await api.matches();
      if (gewechselt()) return z.matches;
      z.matches = r.daten || []; z.matchesStand = r.offline ? r.stand : null;
      await Promise.all(z.matches.map(async (m) => {
        const vor = new Set(((z.verlauf[m.id] && z.verlauf[m.id].liste) || []).map((n) => n.id));
        try { const v = await api.nachrichten(m.id); if (gewechselt()) return; z.verlauf[m.id] = { liste: verlaufZusammen(v.daten || [], m.id, v.offline ? null : vor), stand: v.offline ? v.stand : null }; }
        catch (e) { if (gewechselt()) return; if (!z.verlauf[m.id]) z.verlauf[m.id] = { liste: [], stand: null, fehler: true }; }
        // Der Gruß vom Wuff (schema-010): fehlt er oder kommt er nicht an, bleibt der letzte Stand dieser Seite, sonst nichts.
        let g = null;
        try { g = await api.matchGruesse(m.id); } catch (e) { /* unten: der letzte Stand bleibt */ }
        if (gewechselt()) return;
        if (g) z.gruesse[m.id] = g; else if (!z.gruesse[m.id]) z.gruesse[m.id] = [];
      }));
      badges();
      return z.matches;
    }

    // ---------- Entdecken ----------
    async function deck(neuLaden) {
      const m = main(), nr = ++z.zeichnung;
      document.body.classList.remove("deck-fest");
      if (ablaufZeigen(m)) return;
      const stand = wischStand();
      // An der Grenze steht im Kopf nichts, wie ohne Konto (zeigeDeck in app.js, Vorgang 2026-12-02-1410).
      kopf("");   // keine Restzahl im Kopf (Felix, Design-Durchgang 15.12.2026); stand bleibt für die Grenze darunter
      if (stand.rest <= 0) {
        // Dieselbe ruhige Karte wie ohne Konto (tagesendeKarte in app.js): ein Satz, kein Knopf, keine Zahl.
        m.innerHTML = "";
        m.appendChild(tagesendeKarte());
        return;
      }
      let frisch = false;
      if (!z.deck || neuLaden || z.deck.stadt !== S.stadt || !z.deck.liste.length) {
        frisch = true;
        m.innerHTML = `<div class="card deck-leer" data-nb-laedt><p class="gross">Einen Moment.</p><p>${MARKE} fragt nach Nachbarn in ${esc(stadtName())}.</p></div>`;
        try {
          const eigen = await api.eigenesProfil();
          if (nr !== z.zeichnung) return;
          if (!eigen.offline && !eigen.daten) {
            m.innerHTML = "";
            const k = karteLeer("Erst dein Profil ins Konto.", "Andere sehen dich erst, wenn dein Profil im Konto liegt. Es bleibt dabei auch auf diesem Gerät.", knopf("nb-uebernehmen", "Profil ins Konto übernehmen"));
            k.querySelector("#nb-uebernehmen").onclick = uebernehmenDialog;
            m.appendChild(k);
            return;
          }
          // Die Stadt auf dem Gerät gewechselt, das Konto aber nicht: dort sehen dich noch die Nachbarn der alten Stadt.
          if (eigen.daten && eigen.daten.stadt !== S.stadt) {
            const alt = (typeof STAEDTE === "object" && STAEDTE[eigen.daten.stadt] && STAEDTE[eigen.daten.stadt].name) || eigen.daten.stadt;
            m.innerHTML = "";
            const k = karteLeer(`Dein Profil im Konto steht noch in ${alt}.`, `Nachbarn in ${stadtName()} sehen dich erst, wenn du dein Profil neu ins Konto übernimmst. Bis dahin zeigt ${MARKE} dir hier niemanden.`, knopf("nb-uebernehmen", "Profil neu übernehmen"));
            k.querySelector("#nb-uebernehmen").onclick = uebernehmenDialog;
            m.appendChild(k);
            return;
          }
          const r = await api.entdecken(S.stadt);
          if (nr !== z.zeichnung) return;
          // Nur zu und nur mit Schalter: der Stand vom Server. Jeder Fehler heißt „keine Zahl“, nie eine geschätzte.
          let stadtZahl = null;
          if (!r.offen && SCHWELLE_STAND) { try { stadtZahl = await api.stadtStand(S.stadt); } catch (e) { stadtZahl = null; } }
          if (nr !== z.zeichnung) return;
          z.deck = { stadt: S.stadt, offen: r.offen, stadtZahl, serverEnde: r.serverEnde === true, liste: r.profile.map(nachbar).map(mitPassung).sort((a, b) => b.score - a.score) };
        } catch (e) {
          if (nr !== z.zeichnung) return;
          m.innerHTML = ""; m.appendChild(fehlerKarte(e, () => deck(true)));
          return;
        }
      }
      if (nr !== z.zeichnung) return;
      // Verschwundene Profile (Vorgang 2026-12-15-1520, Roadmap roodle „Nachbarn-Stapel ohne Gespenster“): Der Stapel liegt nach dem Laden im
      // Speicher dieser Seite. Wer seither pausiert (schema-009), gesperrt (schema-021) oder gelöscht wurde, kommt nicht mehr: vor jeder Karte
      // aus dem gehaltenen Stapel fragt die App, ob der Nachbar noch zu sehen ist, und überspringt ihn sonst still, ohne Zählen und ohne Hinweis.
      // Ohne Netz oder bei einem Fehler zeigt sie die Karte wie bisher, statt den Stapel anzuhalten. Gemessen in scripts/schwelle-messen.mjs.
      if (z.deck.offen && !frisch) {
        let weg = false;
        while (z.deck.liste.length) {
          let da = true;
          // Höchstens drei Sekunden warten: ein langsames Netz hält den Stapel nicht an, die Karte kommt dann wie bisher.
          try { da = await Promise.race([api.nochSichtbar(z.deck.liste[0].id, z.deck.stadt), new Promise((ok) => setTimeout(() => ok(true), 3000))]); } catch (e) { da = true; }
          if (nr !== z.zeichnung) return;
          if (da) break;
          z.deck.liste.shift(); weg = true;
        }
        if (weg && !z.deck.liste.length) { deck(true); return; }
      }
      m.innerHTML = "";
      if (!z.deck.offen) {
        kopf("");
        const st = SCHWELLE_STAND ? z.deck.stadtZahl : null;
        const leer = st ? karteLeer(standSatz(st), STAND_DANACH, knopf("nb-runden", "Zu den Runden", "btn-ghost"))
          : karteLeer(UNTER_SCHWELLE_SATZ, "", knopf("nb-runden", "Zu den Runden", "btn-ghost"));
        if (st) leer.dataset.nbStand = "";
        leer.dataset.nbSchwelle = "";
        leer.querySelector("#nb-runden").onclick = () => { S.cReiter = "runden"; wechsle("community"); };
        m.appendChild(leer);
        return;
      }
      const k = z.deck.liste[0];
      if (!k) {
        // Der Server zählt die Vorschläge des Tages (schema-041): Sagt er, dass das Konto heute an der Grenze steht, steht hier dieselbe ruhige
        // Karte wie an der Grenze des Geräts, auch wenn das Gerät weniger gezählt hat (neu geladen, Speicher geleert, Uhr verstellt).
        if (z.deck.serverEnde) { kopf(""); m.appendChild(tagesendeKarte()); return; }
        kopf("");
        // Alle Nachbarn der Stadt sind gezeigt (Vorgang 2026-12-15-1339, Roadmap roodle „Ende des Nachbarn-Stapels prüfbar halten“): ein
        // ruhiger Satz, kein Knopf, keine Zahl, kein Lockruf. Nichts wird wiederholt, mit und ohne Tagesgrenze, auch nicht über einen Knopf
        // für Übersprungene (Felix, 13.12.2026: „nichts wird wiederholt“). Gemessen in scripts/schwelle-messen.mjs, Zeile „Stapel-Ende“.
        const leer = karteLeer(STAPEL_ENDE_SATZ, "", "");
        leer.dataset.nbEnde = "";
        // Ein ruhiges Symbol über dem Satz (Design-Durchgang 15.12.2026); kein Knopf, kein Text dazu, die Messung „Stapel-Ende“ bleibt gleich.
        if (typeof PFOTE_SVG === "string") leer.insertAdjacentHTML("afterbegin", `<div class="leer-symbol" aria-hidden="true">${PFOTE_SVG}</div>`);
        m.appendChild(leer);
        return;
      }
      const hin = k.gruende.filter((g) => g.startsWith("Hinweis"));
      const stapel = el(`<div class="stack"></div>`);
      const karte = el(`<article class="swipe" data-nb-karte="${esc(k.id)}">
        <div class="foto ohne-bild">${k.fotoPfad ? `<span data-nb-foto="${esc(k.fotoPfad)}" data-alt="${esc(k.hund)}"></span>` : ""}<div class="leer">${k.fotoPfad ? "Foto lädt" : "Kein Foto"}</div>
          <button type="button" class="badge" data-nb-passung aria-label="${k.score} % Passung, woraus der Wert besteht">${k.score} % Passung</button>
          <div class="unten">${hin.length ? `<span class="karten-hinweis">${esc(hinweisKurz(hin[0]))}</span>` : ""}<h2 class="disp">${esc(paarName(k))}</h2>
            <p>${esc(k.rasse)}${k.rasse ? " · " : ""}${esc(L(GROESSEN, k.groesse))} · ${esc(k.viertel)}${esc(fmtKm(distanzKm(S.profil.viertel, k.viertel)))}</p>${warumZeile(k)}</div>
          <button type="button" class="menue-auf karte-menue-auf" data-menue aria-haspopup="menu" aria-expanded="false" aria-controls="nb-karte-menue" aria-label="Mehr zu ${esc(k.hund)}">…</button>
          <div class="chatmenue karte-menue" id="nb-karte-menue" role="menu" hidden>
            <button type="button" role="menuitem" data-nb-melden>Melden</button>
            <button type="button" role="menuitem" data-nb-blockieren data-karte>Blockieren</button>
          </div>
          <button type="button" class="details-auf" data-nb-details aria-haspopup="dialog" aria-label="Mehr über ${esc(k.hund)}"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg></button>
        </div></article>`);
      stapel.appendChild(karte); m.appendChild(stapel);
      document.body.classList.add("deck-fest");
      m.appendChild(el(`<div class="aktionen"><button class="btn btn-ghost" id="a-nein">Weiterschnüffeln</button><button class="btn btn-sun" id="a-ja">Wuff!</button></div>`));
      // Melden und Blockieren wohnen im „…“-Menü oben links auf der Karte (Design-Durchgang Paket 3, Felix 15.12.2026), wie im Chat;
      // unter der Karte bleiben nur „Weiterschnüffeln“ und „Wuff!“. Das Menü liegt in der Karte, Wischen fängt auf Knöpfen nicht an.
      fotoEinsetzen(karte);
      const erledigt = () => { if (karte.dataset.erledigt) return true; karte.dataset.erledigt = "1"; return false; };
      m.querySelector("#a-nein").onclick = () => { if (!erledigt()) weiter(k, karte); };
      m.querySelector("#a-ja").onclick = () => { if (!erledigt()) wuff(k, karte); };
      karte.querySelector("[data-nb-details]").onclick = (e) => { e.stopPropagation(); details(k, karte); };
      karte.querySelector("[data-nb-passung]").onclick = (e) => { e.stopPropagation(); details(k, karte); };
      const person = { id: k.id, name: k.halter ? `${k.halter} mit ${k.hund}` : k.hund };
      // Wer gemeldet oder blockiert ist, verschwindet aus diesem Stapel.
      const raus = () => { z.deck.liste = z.deck.liste.filter((x) => x.id !== k.id); deck(); };
      const menueKnopf = karte.querySelector("[data-menue]"), menue = karte.querySelector(".karte-menue");
      const ausserhalb = (e) => { if (!menue.contains(e.target) && e.target !== menueKnopf) menueZu(); };
      function menueZu(fokus) { menue.hidden = true; menueKnopf.setAttribute("aria-expanded", "false"); document.removeEventListener("click", ausserhalb, true); if (fokus) menueKnopf.focus(); }
      menueKnopf.onclick = (e) => {
        e.stopPropagation();
        if (!menue.hidden) return menueZu(true);
        menue.hidden = false; menueKnopf.setAttribute("aria-expanded", "true");
        document.addEventListener("click", ausserhalb, true);
        menue.querySelector("button").focus();
      };
      menue.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.stopPropagation(); menueZu(true); } });
      menue.addEventListener("pointerdown", (e) => e.stopPropagation());
      karte.querySelector("[data-nb-melden]").onclick = (e) => { e.stopPropagation(); menueZu(); meldenDialog(person, raus); };
      karte.querySelector("[data-nb-blockieren]").onclick = (e) => { e.stopPropagation(); menueZu(); blockierenDialog(person, raus); };
      wischGeste(karte, (rechts) => { if (erledigt()) return; rechts ? wuff(k, karte) : weiter(k, karte); });
    }
    // Wischen wie in 1.0: rechts heißt Wuff. Die Knöpfe tun dasselbe; ein Tipp öffnet die Details.
    function wischGeste(karte, fertig) {
      let x0 = null, dx = 0;
      karte.style.touchAction = "none";   // sonst nimmt der Browser den waagrechten Zug als Bildlauf und bricht ab
      karte.addEventListener("pointerdown", (e) => {
        if (e.target.closest("button")) return;
        x0 = e.clientX; dx = 0; karte.style.transition = "none";
        try { karte.setPointerCapture(e.pointerId); } catch (f) { /* ohne Fang geht es auch, nur nicht über den Rand */ }
      });
      karte.addEventListener("pointermove", (e) => { if (x0 == null) return; dx = e.clientX - x0; karte.style.transform = `translateX(${dx}px) rotate(${dx / 22}deg)`; });
      const los = () => {
        if (x0 == null) return;
        karte.style.transition = ""; x0 = null;
        if (Math.abs(dx) > 95) { karte.style.transform = `translateX(${dx > 0 ? 620 : -620}px)`; const r = dx > 0; setTimeout(() => fertig(r), 180); }
        else { karte.style.transform = ""; if (Math.abs(dx) < 8) karte.querySelector("[data-nb-details]").click(); }
        dx = 0;
      };
      karte.addEventListener("pointerup", los); karte.addEventListener("pointercancel", los);
    }
    // Die Tagesgrenze im Stapel mit Konto (Vorgang 2026-12-12-1359): erst die Grenze fragen, dann zählen, und jede Karte nur einmal.
    // Ein Wuff, der noch unterwegs ist, und ein Tipp auf „weiter“ dürfen den Zähler so nicht über die Grenze heben. Gemerkt wird nur im
    // Speicher dieser Seite; ist der Zähler auf 0 (neuer Tag), beginnt die Liste von vorn.
    // Netzabbruch im Stapel (Vorgang 2026-12-15-1610, Roadmap roodle „Nachbarn-Stapel ohne Netz“): Ein Wisch zählt erst, wenn der Server
    // ihn bestätigt hat. „Weiterschnüffeln“ merkt sich das Gerät allein, darum fragt die App vorher kurz beim Server nach (nochSichtbar zur
    // Karte, höchstens NETZ_FRIST_MS); der Wuff wartet ohnehin auf die Antwort. Scheitert es am Netz, nimmt die App den Wisch zurück: die Karte
    // steht wieder an ihrem Platz, der Zähler und die gemerkten Übersprungenen bleiben, und unter der Karte steht ein ruhiger Satz ohne Zahl.
    // Der nächste Wisch, der durchgeht, zeichnet den Stapel neu und nimmt den Satz mit. Andere Fehler (abgemeldet) gehen den Weg wie bisher.
    // Gemessen in scripts/schwelle-messen.mjs, Zeile „Stapel ohne Netz“.
    const STAPEL_OHNE_NETZ_SATZ = "Gerade keine Verbindung. Die Karte wartet, gezählt wurde nichts.";
    const NETZ_FRIST_MS = 8000;
    const netzWeg = (e) => !!e && e.art === "offline";
    function mitFrist(p, ms) {
      let t = null;
      const frist = new Promise((ok, nein) => { t = setTimeout(() => nein({ art: "offline" }), ms); });
      return Promise.race([p, frist]).finally(() => clearTimeout(t));
    }
    async function netzDa(k) {
      try { await mitFrist(api.nochSichtbar(k.id, z.deck ? z.deck.stadt : S.stadt), NETZ_FRIST_MS); return true; }
      catch (e) { return !netzWeg(e); }
    }
    function ohneNetzZurueck(karte) {
      if (!karte) return;
      karte.dataset.erledigt = ""; karte.style.transform = "";
      const m = main();
      if (!m || !karte.isConnected || m.querySelector("[data-nb-ohne-netz]")) return;
      const s = el(`<p class="klein" role="status" data-nb-ohne-netz style="flex:none;margin:8px 0 0;text-align:center">${esc(STAPEL_OHNE_NETZ_SATZ)}</p>`);
      const ort = karte.closest(".stack") || karte;
      ort.after(s);
      // Kehrt das Netz zurück und das Gerät merkt es, geht der Satz; die Karte bleibt, bis jemand wischt.
      window.addEventListener("online", () => s.remove(), { once: true });
    }
    const gezaehlt = new Set();
    function zaehlen(id) {
      if (!wischStand().benutzt) gezaehlt.clear();
      if (wischStand().rest <= 0 || gezaehlt.has(id)) return false;
      gezaehlt.add(id); S.wischZahl++; sichern(); return true;
    }
    async function weiter(k, karte) {
      if (wischStand().rest <= 0) { deck(); return; }
      if (!(await netzDa(k))) { ohneNetzZurueck(karte); return; }
      if (wischStand().rest <= 0) { deck(); return; }   // während der Nachfrage kam ein Wuff an die Grenze
      try { api.ueberspringen(k.id); } catch (e) { /* abgemeldet: dann zählt es nur für diesen Besuch */ }
      z.deck.liste = z.deck.liste.filter((x) => x.id !== k.id);
      zaehlen(k.id); deck();
    }
    // Der Gruß beim Wuff (schema-010, freiwillig, höchstens 140 Zeichen). Das Blatt öffnet nur, wenn die Datenbank die Spalte kennt;
    // sonst geht der Wuff wie bisher sofort hinaus. Es gibt keinen Zwang, kein vorausgefülltes Feld und keine Zahl in Rot: der Zähler
    // ist eine ruhige Zeile unter dem Feld, und das Feld nimmt nach 140 Zeichen einfach nichts mehr an.
    // Antwort: der Gruß (leer heißt ohne) oder null, wenn jemand abbricht (Knopf, Escape, Tipp daneben).
    // Satzanfänge zum Antippen (Design-Durchgang 15.12.2026, Felix' Ja): bis zu drei Vorschläge aus dem Profil des anderen Hundes
    // (Spielweise, Viertel, Kennenlernen). Ein Tipp legt den Satz ins Feld, ändern oder löschen geht wie immer; gesendet wird nur, was
    // im Feld steht. Keine Pflicht, kein Vorausfüllen.
    function grussAnfaenge(k) {
      const eigen = (S.profil && S.profil.hund) || "";
      const spiel = (k.spiel || []).find((x) => x && x !== "solo");
      const satz = [];
      if (spiel && eigen && typeof L === "function") satz.push(`Spielt ${k.hund} gern ${L(SPIEL, spiel)}? ${eigen} auch!`);
      if (k.viertel) satz.push(`Gehst du auch oft in ${k.viertel} spazieren?`);
      if (eigen) satz.push(`Hallo! ${eigen} würde ${k.hund} gern kennenlernen.`);
      return satz.filter((t) => t.length <= B.GRUSS_MAX).slice(0, 3);
    }
    function grussDialog(k) {
      return new Promise((fertig) => {
        const max = B.GRUSS_MAX;
        const o = blatt(`Wuff an ${k.hund}`, `
          <p class="klein" style="margin:0 0 8px">Wenn du magst, schick einen kurzen Gruß mit. ${esc(k.halter || "Die andere Seite")} sieht ihn erst, wenn ihr beide gewufft habt. Du kannst auch ohne Gruß wuffen.</p>
          ${grussAnfaenge(k).length ? `<div class="gruss-anfaenge" data-gruss-anfaenge>${grussAnfaenge(k).map((t) => `<button type="button" class="chip">${esc(t)}</button>`).join("")}</div>` : ""}
          <label class="klein" for="wg-text" style="display:block;margin:0 0 3px">Gruß (freiwillig)</label>
          <textarea id="wg-text" maxlength="${max}" rows="3" style="width:100%;box-sizing:border-box;font:inherit;padding:10px;border-radius:12px;border:1px solid var(--edge)"></textarea>
          <p class="klein" id="wg-zahl" style="margin:3px 0 0;text-align:right">0 von ${max}</p>
          <p class="klein" id="wg-fehler" role="status" data-wortfilter style="margin:6px 0 0;display:none"></p>
          <div class="aktionen"><button type="button" class="btn btn-ghost" id="wg-zu">Abbrechen</button><button type="button" class="btn btn-sun" id="wg-senden">Wuff senden</button></div>`);
        let offen = true;
        const zu = o.remove.bind(o);
        o.remove = () => { zu(); if (offen) { offen = false; fertig(null); } };
        const feld = o.querySelector("#wg-text"), zahl = o.querySelector("#wg-zahl");
        feld.addEventListener("input", () => { zahl.textContent = `${feld.value.length} von ${max}`; });
        // Der Satz kommt aus dem sichtbaren Text des Knopfs, also in der Sprache, die gerade dasteht.
        o.querySelectorAll("[data-gruss-anfaenge] .chip").forEach((c) => { c.onclick = () => {
          feld.value = c.textContent.trim().slice(0, max); feld.dispatchEvent(new Event("input")); feld.focus();
        }; });
        o.querySelector("#wg-zu").onclick = () => o.remove();
        o.querySelector("#wg-senden").onclick = () => {
          if (!offen) return;
          const g = B.grussBereinigt(feld.value);   // das Feld hält schon die 140; hier fallen nur Umbrüche und Ränder weg
          // Wortfilter (www/assets/sperrwoerter.js): Das Blatt bleibt offen, der Gruß steht weiter im Feld, nichts geht hinaus.
          if (g && !B.textErlaubt(g).ok) { const fe = o.querySelector("#wg-fehler"); fe.textContent = B.WORTFILTER_SATZ; fe.style.display = ""; feld.focus(); return; }
          offen = false; zu(); fertig(g);
        };
      });
    }
    async function wuff(k, karte, gruss) {
      let g = gruss;
      if (wischStand().rest <= 0) { deck(); return; }   // an der Grenze geht kein Wuff mehr hinaus und nichts wird gezählt
      try {
        if (g === undefined && await api.grussMoeglich()) {
          g = await grussDialog(k);
          if (g === null) {   // abgebrochen: die Karte kehrt zurück, nichts ist gesendet, kein Wischer verbraucht
            if (karte) { karte.dataset.erledigt = ""; karte.style.transform = ""; }
            return;
          }
        }
        const r = await api.wuffen(k.id, g || "");
        z.deck.liste = z.deck.liste.filter((x) => x.id !== k.id);
        zaehlen(k.id);
        if (r.match) { await matchesLaden().catch(() => {}); matchFenster(k, r.match); }
        else { deck(); statusBand(`Euer Wuff an ${k.hund} ist raus. ${k.halter || "Die andere Seite"} entscheidet selbst; wenn es beidseitig ist, steht ihr unter Matches.`); }
      } catch (e) {
        // Nicht gesendet: die Karte bleibt, kein Wischer ist verbraucht, nichts wird später still nachgeschickt.
        if (karte) { karte.dataset.erledigt = ""; karte.style.transform = ""; }
        if (abgelaufen()) return;   // die Meldung mit „Neu anmelden“ steht schon da (ablaufBemerkt)
        // Wortfilter: derselbe Gruß ginge wieder nicht durch, darum ohne „Nochmal senden“.
        if (e instanceof B.BackendFehler && e.art === "wortfilter") { hinweis(`Wuff nicht gesendet. ${fehlerText(e)}`); return; }
        if (netzWeg(e)) ohneNetzZurueck(karte);   // der ruhige Satz unter der Karte, dazu das Band mit „Nochmal senden“
        if (typeof statusBandMitZurueck === "function") statusBandMitZurueck(`Wuff nicht gesendet. ${fehlerText(e)}`, "Nochmal senden", () => { if (karte && !karte.dataset.erledigt) { karte.dataset.erledigt = "1"; wuff(k, karte, g); } });
        else hinweis(`Wuff nicht gesendet. ${fehlerText(e)}`);
      }
    }
    // Woraus der Prozentwert besteht (Felix 15.12.2026): je Merkmal Punkte von Höchstpunkten aus passung() in app.js, feste Regel ohne KI.
    function passungTeileHtml(k) {
      if (!Array.isArray(k.teile) || !k.teile.length) return "";
      const summe = k.teile.reduce((a, t) => a + t.max, 0);
      return `<div data-passung-teile><h3 style="margin-top:8px">So entstehen ${esc(String(k.score))} %</h3><ul class="klein" style="margin:0;padding-left:16px">${k.teile.map((t) =>
        `<li>${esc(t.name)}: ${esc(String(t.punkte))} von ${esc(String(t.max))}</li>`).join("")}</ul><p class="klein" style="margin:4px 0 0">Zusammen von ${esc(String(summe))} Punkten, als Prozent gerundet. Rasse, Geschlecht und Foto zählen nie.</p></div>`;
    }
    function details(k, karte) {
      if (karte && karte.dataset.erledigt) return;
      const hinweise = k.gruende.filter((g) => g.startsWith("Hinweis")).map((g) => g.replace(/^Hinweis:\s*/, ""));
      const gruende = k.gruende.filter((g) => !g.startsWith("Hinweis"));
      const chips = (liste, tabelle) => liste.map((c) => `<span class="chip">${esc(L(tabelle, c))}</span>`).join("");
      const o = blatt(paarName(k), `<div class="karteninhalt">
        <p class="klein">${esc(k.rasse)}${k.rasse ? " · " : ""}${esc(L(GROESSEN, k.groesse))} · ${esc(L(ENERGIEN, k.energie))} · ${esc(k.viertel)}${esc(fmtKm(distanzKm(S.profil.viertel, k.viertel)))}</p>
        ${hinweise.map((h) => `<p class="sicher"><b>Hinweis:</b> ${esc(h)}</p>`).join("")}
        ${k.hundBio ? `<h3>Über ${esc(k.hund)}</h3><p>${esc(k.hundBio)}</p>` : ""}
        <h3>Am anderen Ende der Leine</h3>
        <p><b>${esc(k.halter)}${k.halterAlter ? ` (${k.halterAlter})` : ""}</b>${k.zeiten.length ? " · unterwegs " + k.zeiten.map((x) => L(ZEITEN, x).toLowerCase()).join(", ") : ""}${k.halterBio ? `<br>${esc(k.halterBio)}` : ""}</p>
        ${k.vertraeglich.length ? `<h3>Verträglich</h3><div>${chips(k.vertraeglich, VERTRAEGLICH)}</div>` : ""}
        ${k.spiel.length ? `<h3 style="margin-top:8px">Spielt gern</h3><div>${chips(k.spiel, SPIEL)}</div>` : ""}
        ${gruende.length ? `<div class="grund"><h3>Warum ihr passt</h3><ul style="margin:0;padding-left:16px">${gruende.map((g) => `<li>${esc(g)}</li>`).join("")}</ul></div>` : ""}
        ${passungTeileHtml(k)}
        <p class="klein" style="margin-top:10px">Ein echter Mensch, der sich selbst angemeldet hat. Melden und Blockieren stehen im Menü „…“ auf der Karte.</p></div>
        <div class="aktionen"><button type="button" class="btn btn-ghost" id="ko-zu">Schließen</button></div>`);
      o.querySelector("#ko-zu").onclick = () => o.remove();
    }
    function matchFenster(k, matchId) {
      // Auf das Nötige (Laura, 14.11.2026): Kopf mit Name, Größe, Energie, Spielweise, Verträglichkeit und zwei Knöpfen; der Rest unter „Mehr zu …“.
      const o = el(matchFensterHtml(k, { mehr: `${esc(k.halter)} hat auch gewufft. Ab jetzt könnt ihr euch schreiben. Beim ersten Treffen: öffentlicher Ort, Hunde erst an der Leine.` }));
      document.body.appendChild(o); if (typeof dialogFokus === "function") dialogFokus(o);
      const weiterwischen = () => { o.remove(); deck(); };
      o.querySelector("#m-chat").onclick = () => { o.remove(); z.chat = matchId; wechsle("chats"); };
      o.querySelector("#m-weiter").onclick = weiterwischen;
      if (typeof escFalle === "function") escFalle(o, weiterwischen);
      o.addEventListener("click", (e) => { if (e.target === o) weiterwischen(); });
    }

    // ---------- Matches ----------
    // Melden und Blockieren an der Match-Karte (Vorgang 2026-12-20-1951): derselbe Weg wie an der Profilkarte, im „…“-Menü oben rechts.
    // Hat die Person einen Gruß zum Wuff geschickt (nie der eigene), geht er beim Melden als Abschrift mit (grussMeldenDialog); sonst ist
    // es die gewöhnliche Meldung über die Person. Nach dem Blockieren ist die Karte sofort weg, nach dem Melden bleibt das Match.
    const matchMenueHtml = (mid, i, name) => `<button type="button" class="menue-auf" data-menue data-mk-menue aria-haspopup="menu" aria-expanded="false" aria-controls="nb-mk-menue-${i}" aria-label="Mehr zu ${esc(name)}" style="position:absolute;right:6px;top:6px">…</button>
          <div class="chatmenue" id="nb-mk-menue-${i}" role="menu" hidden>
            <button type="button" role="menuitem" data-mk-melden>Melden</button>
            <button type="button" role="menuitem" data-mk-blockieren>Blockieren</button>
          </div>`;
    function matchMenueVerbinden(c, mt) {
      const person = chatPerson(mt);
      const knopf = c.querySelector("[data-mk-menue]"), menue = c.querySelector(".chatmenue");
      const ausserhalb = (e) => { if (!menue.contains(e.target) && e.target !== knopf) zu(); };
      function zu(fokus) { menue.hidden = true; knopf.setAttribute("aria-expanded", "false"); document.removeEventListener("click", ausserhalb, true); if (fokus) knopf.focus(); }
      knopf.onclick = () => {
        if (!menue.hidden) return zu(true);
        menue.hidden = false; knopf.setAttribute("aria-expanded", "true");
        document.addEventListener("click", ausserhalb, true);
        menue.querySelector("button").focus();
      };
      menue.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.stopPropagation(); zu(true); } });
      const danach = (was) => {
        if (was !== "blockiert") return;
        z.matches = z.matches.filter((x) => x.id !== mt.id); delete z.verlauf[mt.id]; delete z.gruesse[mt.id];
        if (z.chat === mt.id) z.chat = null;
        c.remove(); badges();
        if (S.tab === "matches") matches();
      };
      c.querySelector("[data-mk-melden]").onclick = () => {
        zu();
        const g = grussListe(mt.id).find((x) => x.von !== ich());
        if (g) grussMeldenDialog(person, danach, { matchId: mt.id, text: g.gruss });
        else meldenDialog(person, danach);
      };
      c.querySelector("[data-mk-blockieren]").onclick = () => { zu(); blockierenDialog(person, danach); };
    }
    async function matches() {
      const m = main(), nr = ++z.zeichnung;
      kopf(""); document.body.classList.remove("deck-fest");
      if (ablaufZeigen(m)) return;
      if (!z.matches.length) m.innerHTML = `<div class="card deck-leer" data-nb-laedt><p class="gross">Einen Moment.</p></div>`;
      try { await matchesLaden(); z.wuffs = z.matchesStand ? z.wuffs : await api.anzahlWuffs().catch(() => z.wuffs); }
      catch (e) { if (nr === z.zeichnung) { m.innerHTML = ""; m.appendChild(fehlerKarte(e, matches)); } return; }
      if (nr !== z.zeichnung) return;
      matchesZeichnen(m);
    }
    function matchesZeichnen(m) {
      m.innerHTML = z.matchesStand ? offlineZeile(z.matchesStand) : "";
      // Die Zahl zählt alle, die euch gewufft haben, die Matches mit. Wer es ist, zeigt sie nicht (Felix, 16.10.2026).
      const kachel = window.WUFF_KACHEL_SICHTBAR !== false;   // Felix, 15.12.2026: der Wuff-Kasten kommt raus
      if (kachel && !z.matchesStand && window.WUFF_RUHIG) m.insertAdjacentHTML("beforeend", window.WUFF_RUHIG());
      else if (kachel && !z.matchesStand && z.wuffs > 0) m.insertAdjacentHTML("beforeend", `<div class="wuff-kachel" role="status"><span class="wuff-zahl">${z.wuffs}</span>
        <span class="wuff-text"><b>${z.wuffs === 1 ? "Ein Mensch hat" : "Menschen haben"} euch gewufft</b><br><span class="klein">Die Matches mitgezählt. Wer noch offen ist, zeigt sich beim Wischen.</span></span></div>`);
      if (!z.matches.length) {
        const k = karteLeer("Noch kein Doppel-Wuff.", "Wisch unter Entdecken. Wenn beide wuffen, landet euer Match hier.", knopf("nb-entdecken", "Zum Entdecken"));
        k.querySelector("#nb-entdecken").onclick = () => wechsle("entdecken");
        m.appendChild(k);
        return;
      }
      m.insertAdjacentHTML("beforeend", `<p class="caps" style="margin-bottom:8px">Doppel-Wuff · ${z.matches.length}</p>`);
      z.matches.forEach((mt, i) => {
        const k = mitPassung(nachbar(mt.partner));
        const echt = k.gruende.filter((g) => !g.startsWith("Hinweis")).slice(0, 2);
        const n = (z.verlauf[mt.id] && z.verlauf[mt.id].liste.length) || 0;
        const c = el(`<section class="card" data-nb-match="${esc(mt.id)}" style="padding:14px;margin-bottom:12px;position:relative">
          ${matchMenueHtml(mt.id, i, paarName(k))}
          <div style="display:flex;align-items:center;gap:11px;padding-right:40px">
            <span ${k.fotoPfad ? `data-nb-foto="${esc(k.fotoPfad)}" ` : ""}data-stil="width:54px;height:54px;border-radius:16px;object-fit:cover;flex:none" style="width:54px;height:54px;border-radius:16px;flex:none;display:grid;place-items:center;background:var(--sun-tint)" aria-hidden="true">${PFOTE_SVG}</span>
            <div style="min-width:0"><p class="disp" style="margin:0;font-size:1.0625rem">${esc(paarName(k))}</p>
              <p class="klein" style="margin:1px 0 0">${esc(k.viertel)}${esc(fmtKm(distanzKm(S.profil.viertel, k.viertel)))} · <b style="color:var(--ink)">${k.score} % Passung</b></p></div></div>
          ${echt.length ? `<div class="grund" style="margin-top:10px"><b>Warum ihr passt:</b> ${echt.map(esc).join(" · ")}</div>` : ""}
          ${k.gruende.filter((g) => g.startsWith("Hinweis")).map((h) => `<p class="klein" style="margin:7px 0 0;color:var(--alert)">${esc(h)}</p>`).join("")}
          ${grussListe(mt.id).filter((x) => x.von !== ich()).map((x) => `<p data-nb-gruss style="margin:9px 0 0;font-size:0.875rem"><span class="klein">Gruß von ${esc(k.halter)}: </span>${esc(x.gruss)}</p>`).join("")}
          <p class="klein" style="margin:9px 0 0">${n ? `${n} ${n === 1 ? "Nachricht" : "Nachrichten"}.` : "Noch keine Nachricht. Brich das Eis."}</p>
          <button class="btn btn-sun" style="width:100%;margin-top:10px" data-nb-schreiben>${n ? "Weiterschreiben" : "Schreiben"}</button></section>`);
        c.querySelector("[data-nb-schreiben]").onclick = () => { z.chat = mt.id; wechsle("chats"); };
        matchMenueVerbinden(c, mt);
        m.appendChild(c); fotoEinsetzen(c);
      });
    }

    // ---------- Chats ----------
    const kurz = (t) => { const s = String(t).replace(/\s+/g, " ").trim(); return s.length > 48 ? s.slice(0, 47).trimEnd() + "…" : s; };
    async function chats(chatId) {
      if (chatId) z.chat = chatId;
      const m = main(), nr = ++z.zeichnung;
      kopf(""); document.body.classList.remove("deck-fest");
      if (ablaufZeigen(m)) return;
      if (!z.matches.length) m.innerHTML = `<div class="card deck-leer" data-nb-laedt><p class="gross">Einen Moment.</p></div>`;
      try { await matchesLaden(); }
      catch (e) { if (nr === z.zeichnung) { m.innerHTML = ""; m.appendChild(fehlerKarte(e, () => chats())); } return; }
      if (nr !== z.zeichnung) return;
      chatsZeichnen(m);
    }
    function chatsZeichnen(m) {
      if (z.chat && z.matches.some((x) => x.id === z.chat)) return chatEinzel(z.chat);
      z.chat = null;
      m.innerHTML = z.matchesStand ? offlineZeile(z.matchesStand) : "";
      if (!z.matches.length) {
        const k = karteLeer("Noch keine Chats.", "Geschrieben wird erst nach einem Match. Wisch unter Entdecken, sobald es beidseitig funkt, schreibt ihr hier.", knopf("leer-entdecken", "Zum Entdecken"));
        k.querySelector("#leer-entdecken").onclick = () => wechsle("entdecken");
        m.appendChild(k);
        return;
      }
      m.appendChild(el(`<h2 class="disp chatliste-titel">Chats</h2>`));
      const ul = el(`<ul class="chatliste"></ul>`); m.appendChild(ul);
      const letzte = (mt) => { const l = (z.verlauf[mt.id] && z.verlauf[mt.id].liste) || []; return l.length ? l[l.length - 1].erstellt : mt.erstellt; };
      [...z.matches].sort((a, b) => (letzte(a) < letzte(b) ? 1 : -1)).forEach((mt) => {
        const k = nachbar(mt.partner), neu = ungelesen(mt.id);
        const l = (z.verlauf[mt.id] && z.verlauf[mt.id].liste) || [];
        const vorschau = l.length ? (l[l.length - 1].von === ich() ? "Du: " : "") + kurz(l[l.length - 1].text) : "Noch keine Nachricht";
        const li = el(`<li><button type="button" class="chatzeile${neu ? " neu" : ""}" data-chat-auf="${esc(mt.id)}" aria-label="Chat mit ${esc(paarName(k))}${neu ? `, ${neu} ungelesen` : ""}">
          ${k.fotoPfad ? `<span data-nb-foto="${esc(k.fotoPfad)}" data-klasse="zfoto" class="zfoto zleer" aria-hidden="true">${PFOTE_SVG}</span>` : `<span class="zfoto zleer" aria-hidden="true">${PFOTE_SVG}</span>`}
          <span class="ztext"><span class="zname">${esc(paarName(k))}</span><span class="zvorschau">${esc(vorschau)}</span></span>
          <span class="zrechts">${l.length ? `<span class="zzeit">${esc(listenZeit(l[l.length - 1].erstellt))}</span>` : ""}${neu ? `<span class="zpunkt" aria-hidden="true">${neu > 9 ? "9+" : neu}</span>` : ""}</span></button></li>`);
        li.querySelector("button").onclick = () => { z.chat = mt.id; window.scrollTo(0, 0); chats(); };
        ul.appendChild(li); fotoEinsetzen(li);
      });
    }
    // ---------- Match beenden (Roadmap, schema-018) ----------
    // Ein leiser Weg aus einem Match: Chat und Match verschwinden bei beiden, niemand wird blockiert, die andere Seite bekommt keine
    // Nachricht. Mit Rückfrage; ohne Verbindung bleibt das Match, und derselbe Knopf heißt „Nochmal versuchen“. Ein Tipp während des
    // Sendens zählt nicht (der Knopf ist dann aus).
    const beendenAn = () => typeof MATCH_BEENDEN_SICHTBAR !== "undefined" && MATCH_BEENDEN_SICHTBAR === true && api.angemeldet();
    function matchBeendenDialog(mid, name, danach) {
      const o = blatt("Match beenden?", `
        <p class="klein" style="margin:0 0 10px">Der Chat mit ${esc(name)} verschwindet bei euch beiden. Du blockierst niemanden.</p>
        ${FEHLERZEILE}
        <div class="aktionen"><button type="button" class="btn btn-ghost" id="ko-zu">Abbrechen</button><button type="button" class="btn btn-sun" id="ko-ja" data-nb-beenden-ja>Match beenden</button></div>`);
      o.querySelector("#ko-zu").onclick = () => o.remove();
      const ja = o.querySelector("#ko-ja");
      ja.onclick = async () => {
        if (ja.disabled) return;
        ja.disabled = true; meldung(o, "");
        try { await api.matchBeenden(mid); o.remove(); hinweis("Match beendet."); danach(); }
        catch (e) { meldung(o, "Nicht beendet. " + fehlerText(e)); ja.textContent = "Nochmal versuchen"; ja.disabled = false; }
      };
    }
    function chatEinzel(mid) {
      const m = main(), mt = z.matches.find((x) => x.id === mid), k = nachbar(mt.partner), name = paarName(k);
      const v = z.verlauf[mid] || { liste: [], stand: null }, stand = v.stand || z.matchesStand;
      z.beendet = null;
      if (v.liste.length && !v.stand) { api.gelesenSetzen(mid, v.liste[v.liste.length - 1].erstellt); badges(); }
      // Neu gestaltet (Felix, 15.12.2026: „die chat ansicht bitte neu machen“): volle Höhe, Kopf mit Zurück, Foto und Namen (antippbar zum
      // Profil), Treff sichtbar über dem Feld, Feld fest unten. Melden und Blockieren bleiben im „…“-Menü (Apple 1.2), Melden ist EIN Eintrag.
      m.innerHTML = "";
      const c = el(`<section class="chatansicht" data-nb-chat="${esc(mid)}">
        <div class="chatkopf">
          <button type="button" class="chat-zurueck" data-chats-zurueck aria-label="Zurück zur Chat-Liste"><span aria-hidden="true">‹</span></button>
          <button type="button" class="chatperson" data-nb-profil aria-label="Profil ansehen">
            <span ${k.fotoPfad ? `data-nb-foto="${esc(k.fotoPfad)}" ` : ""}data-stil="width:40px;height:40px;border-radius:50%;object-fit:cover;flex:none" style="width:40px;height:40px;border-radius:50%;flex:none;display:grid;place-items:center;background:var(--sun-tint)" aria-hidden="true">${PFOTE_SVG}</span>
            <span class="kopftext"><h2 class="disp" id="chat-titel" tabindex="-1">${esc(name)}</h2><span class="klein">Profil ansehen</span></span>
          </button>
          <button type="button" class="menue-auf" data-menue aria-haspopup="menu" aria-expanded="false" aria-controls="nb-menue" aria-label="Mehr zu ${esc(name)}">…</button>
          <div class="chatmenue" id="nb-menue" role="menu" hidden>
            <button type="button" role="menuitem" data-nb-melden>Melden</button>
            <button type="button" role="menuitem" data-nb-blockieren>Blockieren</button>
            ${beendenAn() ? `<button type="button" role="menuitem" data-nb-beenden hidden>Match beenden</button>` : ""}
          </div>
        </div>
        ${stand ? offlineZeile(stand) : ""}
        <div id="nb-lauf" class="chatlauf"></div>
        <div class="chatfuss">
          <div data-nb-hinweis-platz></div>
          <div class="chatfuss-zeile"><button type="button" class="chip treff-chip" data-nb-treff><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>Treff vorschlagen</button></div>
          <div class="eingabe"><input placeholder="Nachricht…" aria-label="Nachricht an ${esc(name)} schreiben" id="nb-feld" maxlength="2000" enterkeyhint="send" autocomplete="off"><button class="btn btn-sun" id="nb-senden" aria-label="An ${esc(name)} senden">Senden</button></div>
          <div data-nb-senden-platz></div>
        </div>
      </section>`);
      c.querySelector("[data-chats-zurueck]").onclick = () => { z.chat = null; window.scrollTo(0, 0); chats(); };
      c.querySelector("[data-nb-profil]").onclick = () => details(k);
      m.appendChild(c); fotoEinsetzen(c); chatHoehe(c);
      hinweisChat = null;
      laufZeichnen(mid);
      const feld = c.querySelector("#nb-feld");
      // Eine angefangene Nachricht steht wieder im Feld, auch nach einer abgelaufenen Anmeldung oder einem Neuladen.
      feld.value = entwurf(mid);
      feld.addEventListener("input", () => { entwurfSetzen(mid, feld.value); if (!feld.value.trim() && z.feld[mid] && !z.feld[mid].laeuft) { delete z.feld[mid]; feldZeichnen(mid); } });
      // Der Text bleibt im Feld, bis der Server die Nachricht bestätigt (Vorgang 2026-12-15-1831); siehe feldSenden.
      c.querySelector("#nb-senden").onclick = () => { const t = feld.value.trim(); if (!t) return; feldSenden(mid, t); };
      feldZeichnen(mid);
      feld.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); c.querySelector("#nb-senden").click(); } });
      // Melden und Blockieren im „…“-Menü (Apple 1.2). Nach dem Blockieren ist das Match für beide weg.
      const person = chatPerson(mt);
      const menueKnopf = c.querySelector("[data-menue]"), menue = c.querySelector(".chatmenue");
      const ausserhalb = (e) => { if (!menue.contains(e.target) && e.target !== menueKnopf) menueZu(); };
      function menueZu(fokus) { menue.hidden = true; menueKnopf.setAttribute("aria-expanded", "false"); document.removeEventListener("click", ausserhalb, true); if (fokus) menueKnopf.focus(); }
      menueKnopf.onclick = () => {
        if (!menue.hidden) return menueZu(true);
        menue.hidden = false; menueKnopf.setAttribute("aria-expanded", "true");
        document.addEventListener("click", ausserhalb, true);
        menue.querySelector("button").focus();
      };
      menue.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.stopPropagation(); menueZu(true); } });
      const danach = (was) => {
        if (was !== "blockiert" && was !== "beendet") return;
        z.matches = z.matches.filter((x) => x.id !== mid); delete z.verlauf[mid]; delete z.gruesse[mid]; z.chat = null;
        badges(); if (S.tab === "chats") chats();
      };
      c.querySelector("[data-nb-treff]").onclick = () => { menueZu(); treffDialog(mid, name); };
      // Ein Eintrag „Melden“ (Felix, 15.12.2026): das Blatt fragt, ob die Person oder eine einzelne Nachricht gemeldet wird.
      c.querySelector("[data-nb-melden]").onclick = () => { menueZu(); meldenWahl(mid, person, danach); };
      c.querySelector("[data-nb-blockieren]").onclick = () => { menueZu(); blockierenDialog(person, danach); };
      // Match beenden (schema-018): nur mit Schalter und nur, wenn die Datenbank die Spalte kennt; sonst bleibt der Eintrag verborgen.
      const beenden = c.querySelector("[data-nb-beenden]");
      if (beenden) {
        beenden.onclick = () => { menueZu(); matchBeendenDialog(mid, name, () => danach("beendet")); };
        api.matchBeendenMoeglich().then((ja) => { if (ja) beenden.hidden = false; }).catch(() => { /* ohne Netz bleibt er verborgen */ });
      }
      // Escape führt zurück zur Liste, wie in 1.0; ein offenes Fenster oder Menü schließt Escape zuerst.
      const ac = new AbortController();
      document.addEventListener("keydown", (e) => {
        if (!c.isConnected) return ac.abort();
        if (e.key !== "Escape" || document.querySelector(".ovl") || !menue.hidden) return;
        ac.abort(); z.chat = null; chats();
      }, { signal: ac.signal });
      const h = document.getElementById("chat-titel"); if (h) h.focus({ preventScroll: true });
    }
    // Der offene Chat nach dem Nachholen (Vorgang 2026-12-21-0302): Nur der Verlauf und die Zeile „Offline …“ werden erneuert. Kopf, Menü
    // und Eingabefeld bleiben dieselben Elemente, damit Text, Fokus und Tastatur bleiben. Wer unten steht, sieht das Neue; wer weiter
    // oben liest, bleibt an seiner Stelle. Gelesen ist es nach derselben Regel wie eine live angekommene Nachricht.
    function chatNachziehen(c, mid) {
      const box = c.querySelector("#nb-lauf"), v = z.verlauf[mid] || { liste: [], stand: null }, stand = v.stand || z.matchesStand;
      if (!box) return;
      const oben = box.scrollTop, unten = box.scrollHeight - oben - box.clientHeight < 60;
      const alt = c.querySelector("[data-nb-offline]"), neu = stand ? el(offlineZeile(stand)) : null;
      if (alt && (!neu || neu.textContent !== alt.textContent)) alt.remove();
      if (neu && !c.querySelector("[data-nb-offline]")) box.before(neu);
      laufZeichnen(mid);
      if (!unten) box.scrollTop = oben;
      if (v.liste.length && !v.stand) { api.gelesenSetzen(mid, v.liste[v.liste.length - 1].erstellt); badges(); }
    }
    // ---------- Einzelne Nachricht melden (schema-020) ----------
    // Nur empfangene Nachrichten: lang drücken (oder Rechtsklick) öffnet „Nachricht melden“, für Tastatur und Bildschirmleser steht derselbe
    // Weg im „…“-Menü (Liste der empfangenen Nachrichten). Eigene Nachrichten tragen keinen dieser Wege.
    function meldenWahl(mid, person, danach) {
      const o = blatt("Melden", `<p class="klein" style="margin:0 0 10px">Was möchtest du melden?</p>
        <div class="meldewahl">
          <button type="button" class="zeile" data-nb-person-melden><span>Die Person melden</span><span aria-hidden="true">›</span></button>
          <button type="button" class="zeile" data-nb-nachricht-melden><span>Eine Nachricht melden</span><span aria-hidden="true">›</span></button>
        </div>
        <div class="aktionen"><button type="button" class="btn btn-ghost" id="ko-zu">Abbrechen</button></div>`);
      o.querySelector("#ko-zu").onclick = () => o.remove();
      o.querySelector("[data-nb-person-melden]").onclick = () => { o.remove(); meldenDialog(person, danach); };
      o.querySelector("[data-nb-nachricht-melden]").onclick = () => { o.remove(); nachrichtWahl(mid, person); };
    }
    // Der Chat füllt den Schirm bis über die Tab-Leiste; geht die Tastatur auf (visualViewport wird kleiner), bis über die Tastatur.
    function chatHoehe(c) {
      const vv = window.visualViewport;
      const passen = () => {
        if (!c.isConnected) { window.removeEventListener("resize", passen); if (vv) vv.removeEventListener("resize", passen); return; }
        const h = vv ? vv.height : window.innerHeight, oben = c.getBoundingClientRect().top + window.scrollY;
        const tastatur = vv && window.innerHeight - vv.height > 120;
        const leiste = document.querySelector("nav.leiste"), unten = tastatur ? 0 : (leiste ? leiste.getBoundingClientRect().height : 0);
        c.style.height = Math.max(300, Math.round(h - oben - unten)) + "px";
        if (tastatur) { window.scrollTo(0, oben - 4); const box = document.getElementById("nb-lauf"); if (box) box.scrollTop = box.scrollHeight; }
      };
      passen(); requestAnimationFrame(passen);
      window.addEventListener("resize", passen); if (vv) vv.addEventListener("resize", passen);
    }
    const chatPerson = (mt) => { const k = nachbar(mt.partner); return { id: mt.partner.id, name: k.halter ? `${k.halter} mit ${k.hund}` : k.hund }; };
    const LANG_MS = 550;
    function langDruecken(el, tun) {
      let t = null, x0 = 0, y0 = 0;
      const weg = () => { if (t) { clearTimeout(t); t = null; } };
      el.addEventListener("pointerdown", (e) => { if (e.button > 0) return; weg(); x0 = e.clientX; y0 = e.clientY; t = setTimeout(() => { t = null; tun(); }, LANG_MS); });
      el.addEventListener("pointermove", (e) => { if (Math.abs(e.clientX - x0) > 10 || Math.abs(e.clientY - y0) > 10) weg(); });
      ["pointerup", "pointercancel", "pointerleave"].forEach((ev) => el.addEventListener(ev, weg));
      el.addEventListener("contextmenu", (e) => { e.preventDefault(); weg(); tun(); });
    }
    function nachrichtAktion(person, n) {
      if (document.querySelector(".ovl")) return;   // schon ein Blatt offen (etwa lang drücken und Rechtsklick zugleich)
      const o = blatt("Nachricht", `<blockquote style="margin:0 0 10px;padding:8px 12px;border-left:3px solid var(--edge);font-size:0.875rem;word-break:break-word">${esc(n.text)}</blockquote>
        <div class="aktionen"><button type="button" class="btn btn-ghost" id="ko-zu">Abbrechen</button><button type="button" class="btn btn-sun" data-nm-aktion>Nachricht melden</button></div>`);
      o.querySelector("#ko-zu").onclick = () => o.remove();
      o.querySelector("[data-nm-aktion]").onclick = () => { o.remove(); meldenDialog(person, null, { id: n.id, text: n.text }); };
    }
    function nachrichtWahl(mid, person) {
      const l = ((z.verlauf[mid] && z.verlauf[mid].liste) || []).filter((n) => n.von !== ich()).slice(-20).reverse();
      const o = blatt("Nachricht melden", l.length
        ? `<p class="klein" style="margin:0 0 8px">Welche Nachricht willst du melden?</p><div data-nm-liste>${l.map((n) =>
          `<button type="button" class="zeile" data-nm-wahl="${esc(n.id)}" style="width:100%;background:none;border:0;border-bottom:1px solid var(--edge);font-family:inherit;text-align:left;cursor:pointer;color:inherit;min-height:44px"><span>${esc(kurz(n.text))}</span></button>`).join("")}</div>
          <div class="aktionen"><button type="button" class="btn btn-ghost" id="ko-zu">Abbrechen</button></div>`
        : `<p class="klein" style="margin:0 0 10px">Hier gibt es noch keine Nachricht von ${esc(person.name || "der Person")}.</p><div class="aktionen"><button type="button" class="btn btn-sun" id="ko-zu">Schließen</button></div>`);
      o.querySelector("#ko-zu").onclick = () => o.remove();
      o.querySelectorAll("[data-nm-wahl]").forEach((b) => b.onclick = () => {
        const n = l.find((x) => String(x.id) === b.dataset.nmWahl); o.remove();
        if (n) meldenDialog(person, null, { id: n.id, text: n.text });
      });
    }
    // Der Gruß vom Wuff steht als erste Zeile im Gespräch, ruhig gesetzt, als Text (nie Markup), ohne Zähler, Rot oder Aufforderung.
    // Zuerst der des anderen, dann der eigene. Ohne Gruß (oder ohne schema-010) steht da nichts.
    const grussListe = (mid) => (z.gruesse[mid] || []).slice().sort((x, y) => (x.von === ich()) - (y.von === ich()));
    // Der Anfang des Gesprächs (neu 15.12.2026): eine ruhige Karte mit Foto, „Ihr habt euch beide gewufft“, den Grüßen als Aufhänger und
    // einem zuklappbaren Satz zum sicheren Treffen. Kein Zähler, keine Frist, keine Aufforderung.
    const grussZeilen = (mid, k) => grussListe(mid).map((x) => `<p data-nb-gruss class="gruss${x.von === ich() ? " gruss-mir" : ""}"><span class="klein">${x.von === ich() ? "Dein Gruß" : `Gruß von ${esc(k.halter)}`}</span>${esc(x.gruss)}</p>`).join("");
    const chatAnfang = (mid, k) => `<div class="chatanfang">
        <span ${k.fotoPfad ? `data-nb-foto="${esc(k.fotoPfad)}" ` : ""}data-stil="width:64px;height:64px;border-radius:50%;object-fit:cover" style="width:64px;height:64px;border-radius:50%;display:grid;place-items:center;background:var(--sun-tint);margin:0 auto" aria-hidden="true">${PFOTE_SVG}</span>
        <p class="anfang-titel">Ihr habt euch beide gewufft.</p>
        ${grussZeilen(mid, k)}
        <details class="sicher-tipp"><summary><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l8 3v6c0 5-3.4 9.4-8 11-4.6-1.6-8-6-8-11V5z"/></svg>Sicher treffen</summary><p>Beim ersten Treffen: öffentlicher Ort, Hunde erst an der Leine, und sag jemandem, wo du bist.</p></details>
      </div>`;
    const listenZeit = (iso) => { const t = tagDe(iso); return t === "Heute" ? zeitDe(iso) : t; };
    const p2c = (n) => String(n).padStart(2, "0");
    const zeitDe = (iso) => { const d = new Date(iso); return isNaN(d) ? "" : `${p2c(d.getHours())}:${p2c(d.getMinutes())}`; };
    const tagDe = (iso) => {
      const d = new Date(iso); if (isNaN(d)) return "";
      const k = d.toDateString(), heute = new Date(), gestern = new Date(heute.getTime() - 864e5);
      return k === heute.toDateString() ? "Heute" : k === gestern.toDateString() ? "Gestern" : d.toLocaleDateString("de-DE");
    };
    // Eine Nachricht mit Zeit: die Zeit steht unter der letzten Blase einer Folge desselben Absenders (innerhalb von fünf Minuten).
    function blasenHtml(l, k) {
      let tagVor = "";
      return l.map((n, i) => {
        const tag = tagDe(n.erstellt), nach = l[i + 1];
        const trenner = tag && tag !== tagVor ? `<p class="chattag">${tag}</p>` : ""; tagVor = tag || tagVor;
        const letzte = !nach || nach.von !== n.von || (Date.parse(nach.erstellt) - Date.parse(n.erstellt)) > 300000 || tagDe(nach.erstellt) !== tag;
        const zeit = letzte && zeitDe(n.erstellt) ? `<span class="blasenzeit">${zeitDe(n.erstellt)}</span>` : "";
        return trenner + (n.von === ich()
          ? `<div class="blase von-mir${letzte ? " ende" : ""}"><span class="nurlesen">Du: </span>${esc(n.text)}${zeit}</div>`
          : `<div class="blase von-ihm${letzte ? " ende" : ""}" data-nb-nachricht="${esc(n.id)}" style="-webkit-touch-callout:none;-webkit-user-select:none;user-select:none"><span class="nurlesen">${esc(k.halter)}: </span>${esc(n.text)}${zeit}</div>`);
      }).join("");
    }
    function laufZeichnen(mid) {
      const box = document.getElementById("nb-lauf"); if (!box) return;
      const mt = z.matches.find((x) => x.id === mid); if (!mt) return;
      const k = nachbar(mt.partner), l = (z.verlauf[mid] && z.verlauf[mid].liste) || [];
      // Kam eine Nachricht schon über das Nachholen, während ihr Senden noch auf die Antwort wartet, steht sie nur einmal da.
      const aus = (z.ausstehend[mid] || []).filter((a) => !(a.kennung && l.some((n) => n.id === a.kennung)));
      box.innerHTML = chatAnfang(mid, k) + blasenHtml(l, k)
        + aus.map((a) => `<div class="blase von-mir ende" data-nb-aus="${a.nr}" style="opacity:${a.status === "sendet" ? ".6" : "1"}"><span class="nurlesen">Du: </span>${esc(a.text)}</div>
          ${a.status === "nicht" ? `<div data-nb-aus-zeile="${a.nr}" style="text-align:right;margin:-2px 0 10px">
            <p class="klein" role="status" style="margin:0 0 6px;color:var(--alert)">Nicht gesendet. ${esc(a.grund)}</p>
            <button type="button" class="chip" style="white-space:nowrap" data-nb-nochmal="${a.nr}">Nochmal senden</button> <button type="button" class="chip" style="white-space:nowrap" data-nb-weg="${a.nr}">Verwerfen</button></div>` : ""}`).join("")
        + (l.length || aus.length || (z.beendet && z.beendet.mid === mid) ? "" : `<p class="klein chatleer">Sag Hallo. ${esc(k.halter)} sieht deine Nachricht, sobald sie online ist.</p>`);
      fotoEinsetzen(box);
      box.querySelectorAll("[data-nb-nochmal]").forEach((b) => b.onclick = () => {
        const a = (z.ausstehend[mid] || []).find((x) => String(x.nr) === b.dataset.nbNochmal); if (a) senden(mid, a.text, a);
      });
      box.querySelectorAll("[data-nb-weg]").forEach((b) => b.onclick = () => {
        z.ausstehend[mid] = (z.ausstehend[mid] || []).filter((x) => String(x.nr) !== b.dataset.nbWeg); laufZeichnen(mid);
      });
      const person = chatPerson(mt);
      box.querySelectorAll("[data-nb-nachricht]").forEach((b) => langDruecken(b, () => {
        const n = l.find((x) => String(x.id) === b.dataset.nbNachricht && x.von !== ich()); if (n) nachrichtAktion(person, n);
      }));
      // Einmaliger Hinweis, sobald im Chat eine empfangene Nachricht steht: er bleibt, solange dieser Chat offen ist, und kommt danach nie
      // wieder (gemerkt im Gerät wie die anderen Hinweise, S.meldenHinweisGesehen).
      const platz = document.querySelector("[data-nb-hinweis-platz]");
      if (platz) {
        if (l.some((n) => n.von !== ich()) && (!S.meldenHinweisGesehen || hinweisChat === mid)) {
          platz.innerHTML = `<p class="klein tipp" data-nb-melden-hinweis>Tipp: Eine Nachricht lang drücken, um sie zu melden.</p>`;
          if (!S.meldenHinweisGesehen) { S.meldenHinweisGesehen = true; if (typeof sichern === "function") sichern(); }
          hinweisChat = mid;
        } else platz.innerHTML = "";
      }
      box.scrollTop = box.scrollHeight;
    }
    // Eine Nachricht geht genau dann hinaus, wenn jemand auf Senden oder „Nochmal senden“ tippt. Scheitert es, bleibt sie
    // als „nicht gesendet“ stehen, nur in diesem Fenster; nichts wird gespeichert und später still nachgeschickt.
    // `blattOffen` (nur der Treff-Vorschlag): Ist das Blatt beim Scheitern noch offen, übernimmt es den Fehler selbst, und im Chat
    // bleibt keine Zeile „nicht gesendet“ zurück. Die Antwort sagt, wie es ausging ({ ok }, { grund } oder { abgelaufen }).
    // `kennung` und `ausFeld` (nur feldSenden): die feste Kennung der Nachricht, und der Text steht noch im Feld (und damit schon im
    // Entwurf), darum wird er bei einer abgelaufenen Anmeldung nicht ein zweites Mal an den Entwurf gehängt.
    async function senden(mid, text, alt, blattOffen, kennung, ausFeld) {
      const a = alt || { nr: ++lokalNr, text, kennung, ausFeld: !!ausFeld };
      a.status = "sendet"; a.grund = "";
      if (!alt) (z.ausstehend[mid] = z.ausstehend[mid] || []).push(a);
      laufZeichnen(mid);
      try {
        const n = await api.senden(mid, text, kennung);
        z.ausstehend[mid] = (z.ausstehend[mid] || []).filter((x) => x !== a);
        const v = z.verlauf[mid] = z.verlauf[mid] || { liste: [], stand: null };
        if (n && !v.liste.some((x) => x.id === n.id)) v.liste.push(n);
        v.stand = null;
        if (n) api.gelesenSetzen(mid, n.erstellt);
        if (z.chat === mid && S.tab === "chats") laufZeichnen(mid);
        return { ok: true };
      } catch (e) {
        // Der Server lehnt die Nachricht ab: einmal nachsehen, ob es den Chat noch gibt. Ist das eigene Konto gesperrt, merkt es diese
        // Nachfrage, und unten gilt derselbe Weg wie bei einer abgelaufenen Anmeldung (mit dem Satz zur Sperre).
        if (await chatIstBeendet(mid, e)) { chatBeenden(mid, text); return { ok: false, beendet: true }; }
        // Abgelaufen: die Nachricht ging nicht hinaus und wird wieder ein Entwurf, der nach dem Neuanmelden im Feld steht.
        // Meist hat ablaufBemerkt sie schon übernommen; dann steht sie nicht mehr in z.ausstehend und wird nicht doppelt gemerkt.
        if (abgelaufen()) {
          if ((z.ausstehend[mid] || []).includes(a)) {
            z.ausstehend[mid] = z.ausstehend[mid].filter((x) => x !== a);
            const schon = entwurf(mid).trim();
            if (!(a.ausFeld && schon.includes(text))) entwurfSetzen(mid, schon ? `${schon} ${text}` : text);
          }
          return { ok: false, abgelaufen: true };
        }
        const grund = e instanceof B.BackendFehler && e.art === "offline" ? "Keine Verbindung." : fehlerText(e);
        if (blattOffen && blattOffen()) {
          z.ausstehend[mid] = (z.ausstehend[mid] || []).filter((x) => x !== a);
          if (z.chat === mid && S.tab === "chats") laufZeichnen(mid);
          return { ok: false, grund };
        }
        a.status = "nicht"; a.grund = grund;
        if (typeof melde === "function") melde("Nicht gesendet.");
        if (z.chat === mid && S.tab === "chats") laufZeichnen(mid);
        return { ok: false, grund };
      }
    }
    // ---------- Beendeter Chat (Vorgang 2026-12-21-0728) ----------
    // Gibt es das Match oder das Gegenüber nicht mehr, hilft kein erneutes Senden. Der Chat sagt dann immer denselben Satz, nie warum: ob
    // jemand blockiert, gelöscht oder das Match beendet hat, verrät roodle nicht. Nur ein klares Nein zählt; ohne Netz bleibt es bei „Nicht gesendet“.
    const CHAT_BEENDET_SATZ = "Dieser Chat ist beendet.";
    async function chatIstBeendet(mid, e) {
      if (!(e instanceof B.BackendFehler) || e.status < 400 || e.status >= 500 || ["wortfilter", "zu_oft", "abgemeldet", "gesperrt"].includes(e.art)) return false;
      const mt = z.matches.find((x) => x.id === mid);
      if (!mt) return aktiv() && !z.matchesStand;   // der Server hat die Liste inzwischen ohne dieses Match geliefert
      try { return (await api.chatBesteht(mid, mt.partner.id)) === false; } catch (x) { return false; }
    }
    // Eingabefeld und „Nochmal senden“ fallen weg. Der Verlauf und was nicht hinausging bleiben lesbar und kopierbar, bis man den Chat verlässt.
    function chatBeenden(mid, text) {
      const c = z.chat === mid && S.tab === "chats" ? document.querySelector("[data-nb-chat]") : null, offen = !!c && c.dataset.nbChat === mid;
      const feld = offen ? c.querySelector("#nb-feld") : null;
      const texte = [...(z.beendet && z.beendet.mid === mid ? z.beendet.texte : []), ...(z.ausstehend[mid] || []).map((a) => a.text), text, feld ? feld.value : ""];
      delete z.ausstehend[mid]; delete z.feld[mid];
      if (!offen) { hinweis(CHAT_BEENDET_SATZ); return; }
      z.beendet = { mid, texte: [...new Set(texte.map((t) => String(t || "").trim()).filter(Boolean))] };
      const fuss = c.querySelector(".chatfuss"), fokus = fuss.contains(document.activeElement) || document.activeElement === document.body;
      fuss.innerHTML = `<p role="status" tabindex="-1" data-nb-beendet-satz style="margin:4px 4px 6px">${CHAT_BEENDET_SATZ}</p>
        ${z.beendet.texte.length ? `<p class="klein" style="margin:0 4px 2px">Nicht gesendet.</p>
        <div translate="no" data-nb-beendet-text style="margin:0 4px;max-height:30vh;overflow:auto;white-space:pre-wrap;word-break:break-word;-webkit-user-select:text;user-select:text">${z.beendet.texte.map(esc).join("\n\n")}</div>` : ""}`;
      c.querySelectorAll("[data-nb-aus], [data-nb-aus-zeile]").forEach((x) => x.remove());   // auch wenn das Match schon aus der Liste ist
      laufZeichnen(mid);
      if (fokus) fuss.querySelector("[data-nb-beendet-satz]").focus({ preventScroll: true });
      if (typeof melde === "function") melde(CHAT_BEENDET_SATZ);
    }
    // ---------- Senden aus dem Eingabefeld (Vorgang 2026-12-15-1831, Roadmap roodle „Chat-Nachricht ohne Netz“) ----------
    // Der Text bleibt im Feld, bis der Server die Nachricht bestätigt. Scheitert es, steht darunter ein ruhiger Satz mit dem Grund,
    // im Chat erscheint nichts, und ein neuer Tipp auf Senden schickt sie. Gesendet wird nur auf einen Tipp, nie von selbst.
    // Genau einmal, doppelt gesichert: Während ein Versuch läuft, ist der Knopf gesperrt, und jede Nachricht trägt eine feste
    // Kennung (ihre id in der Datenbank), die beim Wiederholen desselben Texts gleich bleibt; kam der erste Versuch an und ging nur
    // die Antwort verloren, speichert der Server keine zweite Zeile (backend.js, senden). Nur im Speicher der Seite, je Chat.
    function feldZeichnen(mid) {
      if (z.chat !== mid) return;
      const c = document.querySelector("[data-nb-chat]"); if (!c || c.dataset.nbChat !== mid) return;
      const f = z.feld[mid], knopf = c.querySelector("#nb-senden"), platz = c.querySelector("[data-nb-senden-platz]");
      const laeuft = !!(f && f.laeuft);
      if (knopf) { knopf.disabled = laeuft; if (laeuft) knopf.setAttribute("aria-busy", "true"); else knopf.removeAttribute("aria-busy"); }
      if (!platz) return;
      const satz = f && !laeuft && f.grund;
      if (!satz) { platz.innerHTML = ""; return; }
      if (platz.dataset.grund === f.grund && platz.firstChild) return;   // derselbe Satz steht schon (nicht erneut ansagen)
      platz.dataset.grund = f.grund;
      platz.innerHTML = `<p class="klein" role="status" data-nb-nicht-gesendet style="margin:6px 0 0"><span>Nicht gesendet.</span> <span data-nb-grund>${esc(f.grund)}</span> <span>Dein Text bleibt stehen.</span></p>`;
    }
    async function feldSenden(mid, t) {
      const alt = z.feld[mid];
      if (alt && alt.laeuft) return;   // ein zweiter Tipp während des Sendens zählt nicht
      const f = z.feld[mid] = alt && alt.text === t ? alt : { text: t, kennung: api.nachrichtKennung(), grund: "" };
      f.laeuft = true; f.grund = "";
      const platz = document.querySelector("[data-nb-senden-platz]"); if (platz) delete platz.dataset.grund;
      feldZeichnen(mid);
      const r = await senden(mid, t, null, () => true, f.kennung, true);
      f.laeuft = false;
      if (z.feld[mid] !== f) return;   // abgemeldet oder ein anderer Weg hat aufgeräumt
      if (r.ok) {
        delete z.feld[mid];
        const fe = z.chat === mid ? document.getElementById("nb-feld") : null;
        if (fe && fe.value.trim() === t) fe.value = "";
        if (entwurf(mid).trim() === t) entwurfSetzen(mid, "");
      } else if (!r.abgelaufen) f.grund = r.grund;
      feldZeichnen(mid);
    }

    // ---------- Treff vorschlagen (Roadmap, 24.10.2026) ----------
    // Ort aus den Gassirunden der eigenen Stadt (oder frei getippt), Tag aus den nächsten 14, Uhrzeit in Viertelstunden. Der Vorschlag
    // ist eine normale Nachricht in Prosa über denselben Sendeweg wie jede andere: kein eigener Typ, keine Zusage, keine Erinnerung,
    // keine neue Tabelle. Das Gegenüber antwortet im Chat wie sonst.
    const WOCHENTAGE = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
    const zwei = (n) => String(n).padStart(2, "0");
    function vorschlagOrte() {
      const runden = typeof gassiRouten === "function" ? gassiRouten() : [];
      const namen = [];
      runden.forEach((r) => {
        const n = String((typeof ortsName === "function" ? ortsName(r) : r.name) || "").trim();
        if (n && !namen.includes(n)) namen.push(n);
      });
      return namen.sort((x, y) => x.localeCompare(y, "de"));
    }
    function vorschlagTage(jetzt) {
      const tage = [];
      for (let i = 0; i < 14; i++) {
        const d = new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate() + i);
        tage.push({ i, text: `${WOCHENTAGE[d.getDay()]}, ${d.getDate()}.${d.getMonth() + 1}.`, d });
      }
      return tage;
    }
    // Zeiten eines Tags, 6:00 bis 22:45 Uhr; heute nur, was noch vor uns liegt.
    function vorschlagZeiten(tag, jetzt) {
      const z = [];
      for (let m = 6 * 60; m < 23 * 60; m += 15) {
        const t = new Date(tag.d.getFullYear(), tag.d.getMonth(), tag.d.getDate(), 0, m);
        if (t.getTime() > jetzt.getTime()) z.push({ wert: m, text: `${zwei(Math.floor(m / 60))}:${zwei(m % 60)}`, t });
      }
      return z;
    }
    const ortBereinigt = (t) => String(t || "").replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);
    const vorschlagText = (tag, zeit, ort) => `Treff am ${tag.text}, um ${zeit.text} Uhr: ${ort}`;
    function treffDialog(mid, name) {
      const orte = vorschlagOrte();
      const stadt = typeof stadtName === "function" ? stadtName() : "deiner Stadt";
      const o = blatt("Treff vorschlagen", `
        <p class="klein" style="margin:0 0 8px">Der Vorschlag geht als normale Nachricht an ${esc(name)}. ${esc(name)} antwortet im Chat, ohne Zusage und ohne Erinnerung.</p>
        ${orte.length
          ? `<label class="klein" for="tv-ort" style="display:block;margin:6px 0 3px">Ort</label>
             <select id="tv-ort" style="width:100%;font:inherit;padding:10px;border-radius:12px;border:1px solid var(--edge);box-sizing:border-box">${orte.map((n) => `<option value="${esc(n)}">${esc(n)}</option>`).join("")}<option value="">Anderer Ort …</option></select>`
          : `<p class="klein" data-tv-keine style="margin:0 0 6px">Für ${esc(stadt)} haben wir noch keine Orte. Schreib den Ort selbst.</p>`}
        <input id="tv-frei" maxlength="60" placeholder="Ort" aria-label="Ort des Treffs" ${orte.length ? "hidden " : ""}style="width:100%;font:inherit;padding:10px;border-radius:12px;border:1px solid var(--edge);box-sizing:border-box;margin-top:6px">
        <label class="klein" for="tv-tag" style="display:block;margin:8px 0 3px">Tag</label>
        <select id="tv-tag" style="width:100%;font:inherit;padding:10px;border-radius:12px;border:1px solid var(--edge);box-sizing:border-box"></select>
        <label class="klein" for="tv-zeit" style="display:block;margin:8px 0 3px">Uhrzeit</label>
        <select id="tv-zeit" style="width:100%;font:inherit;padding:10px;border-radius:12px;border:1px solid var(--edge);box-sizing:border-box"></select>
        <p class="klein" style="margin:8px 0 0">Beim ersten Treffen: öffentlicher Ort, Hunde erst an der Leine, und sag jemandem, wo du bist.</p>
        ${FEHLERZEILE}
        <div class="aktionen"><button type="button" class="btn btn-ghost" id="ko-zu">Abbrechen</button><button type="button" class="btn btn-sun" id="tv-senden">Vorschlag senden</button></div>`);
      const jetzt0 = new Date(), tage = vorschlagTage(jetzt0).filter((t) => vorschlagZeiten(t, jetzt0).length);
      const selTag = o.querySelector("#tv-tag"), selZeit = o.querySelector("#tv-zeit"), selOrt = o.querySelector("#tv-ort"), frei = o.querySelector("#tv-frei");
      selTag.innerHTML = tage.map((t, n) => `<option value="${n}">${esc(t.text)}</option>`).join("");
      const zeitenFuellen = () => {
        const z = vorschlagZeiten(tage[Number(selTag.value)], new Date());
        selZeit.innerHTML = z.map((x) => `<option value="${x.wert}">${esc(x.text)}</option>`).join("");
        const zehn = z.find((x) => x.wert >= 10 * 60); if (zehn) selZeit.value = String(zehn.wert);
      };
      selTag.onchange = zeitenFuellen; zeitenFuellen();
      if (selOrt) selOrt.onchange = () => { frei.hidden = selOrt.value !== ""; if (!frei.hidden) frei.focus(); };
      o.querySelector("#ko-zu").onclick = () => o.remove();
      // Das Blatt schließt, sobald der Server den Vorschlag bestätigt hat (Laura, 14.11.2026: der Kasten blieb nach dem Senden stehen);
      // die Nachricht im Chat ist die Bestätigung, ein eigenes Band kommt nicht dazu. Scheitert das Senden, bleibt das Blatt mit dem Grund
      // und der Wahl offen, und derselbe Knopf heißt „Nochmal versuchen“. Ein Tipp während des Sendens zählt nicht (der Knopf ist dann aus).
      // Wer das Blatt während des Sendens schließt, findet einen Fehlschlag als „nicht gesendet“ im Chat wie bei jeder Nachricht.
      const knopf = o.querySelector("#tv-senden");
      knopf.onclick = async () => {
        if (knopf.disabled) return;
        const ort = selOrt && selOrt.value ? selOrt.value : ortBereinigt(frei.value);
        if (!ort) return meldung(o, "Bitte nenne einen Ort.");
        const jetzt = new Date(), tag = tage[Number(selTag.value)], zeit = vorschlagZeiten(tag, jetzt).find((x) => String(x.wert) === selZeit.value);
        if (!zeit) return meldung(o, "Diese Zeit ist schon vorbei. Wähle eine spätere.");
        knopf.disabled = true; meldung(o, "");
        const r = await senden(mid, vorschlagText(tag, zeit, ort), null, () => o.isConnected);
        if (r.beendet) { o.remove(); return; }   // der Vorschlag steht als nicht gesendeter Text im beendeten Chat
        if (r.ok || r.abgelaufen) {
          o.remove();
          // Zurück in den Chat: auf den Knopf „…“, von dem aus das Blatt kam (das Nachrichtenfeld würde am iPhone die Tastatur öffnen).
          setTimeout(() => { const mk = document.querySelector("[data-nb-chat] [data-menue]"); if (mk) mk.focus({ preventScroll: true }); }, 0);
          return;
        }
        if (!o.isConnected) return;
        meldung(o, "Nicht gesendet. " + r.grund);
        knopf.textContent = "Nochmal versuchen"; knopf.disabled = false;
      };
    }

    // ---------- Echtzeit ----------
    // Eine Verbindung, solange jemand angemeldet ist. Neue Nachrichten und Matches kommen ohne Neuladen; nach einem Abbruch
    // und bei der Rückkehr in die App holt `nachholen` (unten), was inzwischen kam.
    let warWeg = false;
    function liveStarten() {
      if (z.live || !aktiv()) return;
      try { z.live = api.live(beiLive); } catch (e) { z.live = null; }
    }
    function liveStoppen() { if (z.live) { z.live.schliessen(); z.live = null; } }
    function beiLive(e) {
      if (e.art === "status") {
        if (!e.online) { warWeg = true; return; }
        if (warWeg) { warWeg = false; nachholen(true); }
        return;
      }
      if (e.art === "nachricht") {
        const n = e.nachricht, v = z.verlauf[n.match_id];
        if (!v) { nachholen(true); return; }
        if (!v.liste.some((x) => x.id === n.id)) v.liste.push(n);
        const mt = z.matches.find((x) => x.id === n.match_id);
        if (n.von !== ich() && mt && typeof melde === "function") melde(`${nachbar(mt.partner).halter} schreibt: ${kurz(n.text)}`);
        if (S.tab === "chats" && z.chat === n.match_id) { api.gelesenSetzen(n.match_id, n.erstellt); laufZeichnen(n.match_id); }
        else if (S.tab === "chats" && !z.chat) chats();
        badges();
      }
      if (e.art === "match") {
        matchesLaden().then(() => {
          const mt = z.matches.find((x) => x.id === e.match.id);
          if (mt) hinweis(`Neues Match mit ${nachbar(mt.partner).hund}. Ihr könnt euch jetzt schreiben.`);
          if (!aktiv()) return;
          if (S.tab === "matches") matches();
          else if (S.tab === "chats" && !z.chat) chats();
        }, () => {});
      }
    }
    // ---------- Verpasstes nachholen (Vorgang 2026-12-21-0302, Fund F2 der Abnahme vom 15.12.2026) ----------
    // iOS friert die Verbindung ein, sobald roodle im Hintergrund ist. Bei der Rückkehr und nach einem Abbruch lädt die App Matches, Zähler
    // und Verläufe einmal neu, still und ohne das Eingabefeld anzufassen. Es läuft höchstens ein Nachholen zur selben Zeit: Kommen mehrere
    // Anlässe einer Rückkehr zusammen, zählt das laufende. Steht währenddessen die Verbindung neu, oder war die App zwischendurch wieder
    // im Hintergrund, folgt genau ein weiteres, sonst fehlte, was nach dem Lesen kam. Scheitert es, bleibt der letzte Stand stehen.
    let holt = false, nochEinmal = false, mitVerbindung = false, warVerborgen = false;
    async function nachholen(verbindung) {
      if (!aktiv()) return;
      if (verbindung) mitVerbindung = true;
      if (holt) { if (verbindung || warVerborgen) nochEinmal = true; warVerborgen = false; return; }
      holt = true; warVerborgen = false;
      try {
        do {
          nochEinmal = false;
          const neu = mitVerbindung; mitVerbindung = false;
          try { await matchesLaden(); if (aktiv()) nachgeholtZeigen(neu); }
          catch (e) { /* der letzte Stand bleibt; eine abgelaufene Anmeldung meldet ablaufBemerkt */ }
        } while (nochEinmal && aktiv());
      } finally { holt = false; }
    }
    // Entdecken und der Stapel bleiben, wie sie sind; nur eine Fehlerkarte lädt nach, sobald die Verbindung wieder steht.
    function nachgeholtZeigen(verbindung) {
      const m = main(); if (!m) return;
      if (S.tab === "chats") {
        const c = m.querySelector("[data-nb-chat]");
        if (c && z.beendet && z.beendet.mid === z.chat) return;   // der beendete Chat bleibt lesbar, bis man ihn verlässt
        if (c && c.dataset.nbChat === z.chat && z.matches.some((x) => x.id === z.chat)) return chatNachziehen(c, z.chat);
        z.zeichnung++; chatsZeichnen(m);   // ein noch laufendes Öffnen zeichnet danach nicht ein zweites Mal
      } else if (S.tab === "matches") { z.zeichnung++; matchesZeichnen(m); }
      else if (S.tab === "entdecken" && verbindung && m.querySelector("#nb-nochmal")) deck(true);
    }
    // Zurück im Vordergrund. Eine geschlossene Verbindung startet sofort neu, statt auf den nächsten Anlauf zu warten; wirkt sie offen und
    // ist nur eingefroren, bringt das Nachholen den Stand, und die Lebenszeichen in backend.js bauen sie danach neu auf.
    function wiederDa() {
      if (!aktiv() || (holt && !warVerborgen)) return;
      if (warWeg) liveStoppen();
      liveStarten();
      nachholen(false);
    }
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") wiederDa(); else warVerborgen = true; });
    window.addEventListener("pageshow", (e) => { if (e.persisted) wiederDa(); });
    // Nach dem Anmelden: Verbindung auf, Zahlen holen; die geöffnete Seite zeigt ab jetzt Serverdaten.
    function start() {
      leisteNeu(); // die Prüfadresse bekommt die Reiter auch außerhalb der Startstadt
      if (!aktiv()) return;
      liveStarten();
      matchesLaden().catch(() => badges());
      if (["entdecken", "matches", "chats"].includes(S.tab) && typeof wechsle === "function") wechsle(S.tab);
    }
    // Nach dem Abmelden oder Löschen: Verbindung zu, alles aus dem Speicher dieser Seite weg, die Reiter wieder leer.
    function ende() {
      liveStoppen();
      plusNeu("abmeldung"); // abgemeldet oder gelöscht: das nächste Konto erbt kein plus (Vorgang 2026-12-19-2250)
      leisteNeu(); // nach dem Abmelden der Prüfadresse außerhalb der Startstadt wieder nur Runden und Profil
      try { localStorage.removeItem(ENTWURF_KEY); } catch (x) { /* ohne Speicher gibt es auch keinen Entwurf */ }
      Object.assign(z, { matches: [], matchesStand: null, verlauf: {}, gruesse: {}, wuffs: 0, deck: null, chat: null, ausstehend: {}, feld: {}, beendet: null, zeichnung: z.zeichnung + 1 });
      badges();
      if (typeof S !== "undefined" && ["entdecken", "matches", "chats"].includes(S.tab) && typeof wechsle === "function") wechsle(S.tab);
    }
    // Von außen (Reiterwechsel, nach dem Übernehmen) wird immer frisch gefragt: Entdecken zeigt nie einen alten Stand.
    // plusGeaendert (Vorgang 2026-12-19-2250): Hat sich der Stand von plus geändert, zeichnet Entdecken neu, ohne den Stapel neu zu laden;
    // an der Grenze und mit plus kommen so die Karten zurück, ohne dass jemand die App neu startet.
    const plusGeaendert = () => { if (typeof S !== "undefined" && S && S.tab === "entdecken" && aktiv()) deck(); };
    return { aktiv, abgelaufen, ablaufBemerkt, deck: () => deck(true), matches, chats, zahlen, start, ende, plusGeaendert };
  })();
  api.beiAblauf(() => { NB.ablaufBemerkt(); plusNeu("abmeldung"); neuzeichnen(); });

  // ---------- Stadt vormerken (Felix, 19.10.2026) ----------
  // In den leeren Reitern steht für Abgemeldete der Link zur Seite (app.js, leererReiter). Wer angemeldet ist, bleibt in der
  // App: ein Tipp legt im Konto genau eine Zeile für die Stadt an, ein zweiter Tipp nimmt nichts doppelt, „Zurücknehmen“
  // löscht sie wieder. Der Knopf sagt „Vorgemerkt“ erst, wenn der Server es bestätigt hat, auch nach einem Neuladen. Ohne
  // Netz oder bei einem Fehler steht „Nicht gespeichert“, und es wird nichts später still nachgeschickt. Kein Zähler.
  const VORM = (() => {
    const aktiv = () => api.angemeldet();
    const stadtName = (k) => (typeof STAEDTE === "object" && STAEDTE && STAEDTE[k] && STAEDTE[k].name) || k;
    function einsetzen(ort, stadt) {
      const name = esc(stadtName(stadt));
      const stil = "display:flex;align-items:center;justify-content:center;width:100%;margin-top:12px;box-sizing:border-box";
      let vorgemerkt = false, laeuft = false, fehler = "";
      const zeichnen = () => {
        ort.dataset.vormerkZustand = vorgemerkt ? "vorgemerkt" : "offen";
        ort.innerHTML = (vorgemerkt
          ? `<button type="button" class="btn btn-ghost" data-vormerk-knopf disabled style="${stil}">Vorgemerkt</button>
             <p class="klein" role="status" style="margin:8px 0 0">Dein Konto hat ${name} vorgemerkt. Gespeichert ist nur das, sonst nichts.</p>
             <button type="button" class="chip" data-vormerk-zurueck style="margin-top:8px">Zurücknehmen</button>`
          : `<button type="button" class="btn btn-sun" data-vormerk-knopf style="${stil}">Für meine Stadt vormerken</button>
             <p class="klein" style="margin:8px 0 0">Dein Konto merkt sich ${name}, sonst nichts. Du bleibst in der App und kannst es jederzeit zurücknehmen.</p>`)
          + (fehler ? `<p class="fehler" role="alert" data-vormerk-fehler style="margin:8px 0 0">${esc(fehler)}</p>` : "");
      };
      zeichnen();
      // Spontan und Treffs stehen beide im Dokument: was der Server für die Stadt bestätigt hat, zeigen beide Knöpfe.
      ort._vormerkStadt = stadt;
      ort._vormerkSetzen = (v) => { vorgemerkt = v; fehler = ""; zeichnen(); };
      ort.onclick = async (e) => {
        const b = e.target.closest("[data-vormerk-knopf],[data-vormerk-zurueck]");
        if (!b || b.disabled || laeuft) return;
        const zurueck = b.hasAttribute("data-vormerk-zurueck");
        laeuft = true; b.disabled = true; fehler = "";
        try {
          if (zurueck) await api.vormerkungZuruecknehmen(stadt); else await api.vormerken(stadt);
          vorgemerkt = !zurueck;
          document.querySelectorAll("[data-vormerk-konto]").forEach((o) => { if (o !== ort && o._vormerkStadt === stadt && o._vormerkSetzen) o._vormerkSetzen(vorgemerkt); });
          hinweis(zurueck ? "Vormerkung zurückgenommen." : `Vorgemerkt: ${stadtName(stadt)}.`);
        } catch (err) { fehler = (zurueck ? "Nicht zurückgenommen. " : "Nicht gespeichert. ") + fehlerText(err); }
        laeuft = false; zeichnen();
        const fokus = ort.querySelector(vorgemerkt ? "[data-vormerk-zurueck]" : "[data-vormerk-knopf]");
        if (fokus) fokus.focus({ preventScroll: true });
      };
      // Was der Server schon hat, zeigt der Knopf erst, wenn er es bestätigt: bis dahin (und offline) steht „vormerken“.
      api.vormerkungen().then((liste) => { if (liste.includes(stadt) && !laeuft) { vorgemerkt = true; zeichnen(); } }, () => { /* offline: der Knopf bleibt auf „vormerken“ */ });
    }
    return { aktiv, einsetzen };
  })();
  // Wer sich anmeldet oder abmeldet, während die Community offen ist, sieht den passenden Weg sofort (Knopf im Konto oder
  // Link zur Seite), nicht erst nach dem nächsten Reiterwechsel.
  function vormerkNeuZeigen() {
    try {
      if (typeof S === "undefined" || !S || S.tab !== "community" || typeof wechsle !== "function") return;
      const knopf = !!document.querySelector("main [data-vormerk-konto]"), link = !!document.querySelector("main [data-vormerken]");
      // Dasselbe für die Plätze unter Runden und Parks (Einchecken, Warnungen): nur mit Anmeldung vorhanden.
      const plaetze = !!document.querySelector("main [data-ort]"), plaetzeMoeglich = !!document.querySelector("main [data-stapel-karte], main [data-ort-moeglich]");
      if ((api.angemeldet() && (link || (plaetzeMoeglich && !plaetze))) || (!api.angemeldet() && (knopf || plaetze))) wechsle("community");
    } catch (e) { /* dann beim nächsten Reiterwechsel */ }
  }

  // ---------- Rückkehr aus dem Link in der Mail (Web) ----------
  // Die Sitzung steht hinter # in der Adresse. Sie wird sofort aus der Adresszeile genommen und beim Server geprüft.
  if (/[#&](access_token|error_code)=/.test(location.hash)) {
    const adresse = location.href;
    history.replaceState(null, "", location.pathname + location.search);
    api.sitzungAusAdresse(adresse).then((ok) => { if (ok) { hinweis("Angemeldet."); neuzeichnen(); NB.start(); vormerkNeuZeigen(); profilAnbieten(); HUNDE.abgleichen(); plusNeu("anmeldung"); } }, (e) => hinweis(fehlerText(e)));
  }

  // ---------- Weitere Hunde im Konto (schema-011) ----------
  // Nur mit HUNDE_IM_KONTO in app.js (heute aus) und einer Anmeldung. Beim Anmelden und beim Start gleicht abgleichen() die Hunde auf
  // dem Gerät (S.weitereHunde, S.aktiverHund) mit dem Konto ab: Bei Streit gilt das Konto, nichts wird gelöscht, nichts entsteht
  // doppelt. Danach schreibt geaendert() Änderungen vom Gerät ins Konto. Fehlt die Tabelle, ist keine Verbindung da oder geht
  // etwas schief, bleibt alles still und das Gerät, wie es ist: kein Hinweis, kein Zähler, keine Aufforderung.
  const HUNDE = (() => {
    let gleich = null, laeuft = false, nochmal = false, timer = null;
    const an = () => typeof HUNDE_IM_KONTO !== "undefined" && HUNDE_IM_KONTO === true && typeof S !== "undefined" && api.angemeldet();
    const stand = () => JSON.stringify([S.weitereHunde || [], S.aktiverHund || null]);
    async function abgleichen() {
      if (!an()) return false;
      if (laeuft) return false;
      laeuft = true;
      try {
        const r = await api.hundeAbgleichen(S.weitereHunde || [], S.aktiverHund || null);
        if (!r.tabelle) return false;
        if (r.liste.length) S.weitereHunde = r.liste; else delete S.weitereHunde;
        if (r.aktiv) S.aktiverHund = r.aktiv; else delete S.aktiverHund;
        gleich = stand();
        sichern();
        return true;
      } catch (e) { return false; }
      finally { laeuft = false; }
    }
    // Von sichern() in app.js gerufen, also bei jeder Speicherung. Nur ein geänderter Stand geht, kurz gesammelt, hinaus.
    function geaendert() {
      if (!an() || gleich === null || stand() === gleich) return;
      if (timer) return;
      timer = setTimeout(async () => {
        timer = null;
        if (!an() || laeuft) { nochmal = true; return; }
        const jetzt = stand();
        laeuft = true;
        try { const r = await api.hundeHochschreiben(S.weitereHunde || [], S.aktiverHund || null); if (r.tabelle) gleich = jetzt; }
        catch (e) { /* bleibt auf dem Gerät, der nächste Abgleich holt es nach */ }
        finally { laeuft = false; if (nochmal) { nochmal = false; geaendert(); } }
      }, 1500);
    }
    return { abgleichen, geaendert };
  })();

  // ---------- Orte: Einchecken und Gefahrenmeldungen (schema-012, Felix und Laura, 23.10.2026) ----------
  // Unter jeder Gassirunde und jedem Hundepark (app.js setzt den Platz, hier kommt der Inhalt hinein), nur mit Konto. Der Park zeigt,
  // wie viele Hunde gerade eingecheckt oder unterwegs dorthin sind: zwei Zahlen vom Server, keine Namen, kein Standort. Ist der
  // Server nicht erreichbar, steht da, dass die Zahl fehlt, nie eine 0. Ein Check-in ist ein bewusster Tipp, läuft von selbst ab
  // (3 Stunden, unterwegs 60 Minuten) und hat keine Erinnerung, keine Serie, keine Liste der Stammgäste. Warnungen stammen von
  // Nutzern, sind als nicht geprüft gekennzeichnet, tragen ihr Datum und laufen nach 14 Tagen ab; andere tippen "nicht mehr da"
  // oder "stimmt nicht". Fehlen die Funktionen auf dem Server (schema-012 nicht eingespielt), verschwindet der Platz ganz.
  // Seit 14.11.2026 hinter GEFAHR_UND_EINCHECKEN (oben, aus): aus liefert aktiv() false, app.js setzt dann keinen Platz, und nichts wird gelesen.
  const ORTE = (() => {
    const aktiv = () => orteAn() && api.angemeldet();
    const marke = typeof MARKE !== "undefined" ? MARKE : "roodle";
    const ARTEN = [["giftkoeder", "Giftköder"], ["scherben", "Scherben oder Glas"], ["weidetiere_wild", "Weidetiere oder Wild"], ["blaualgen", "Blaualgen im Gewässer"], ["sonstiges", "Sonstiges"]];
    const artName = (k) => (ARTEN.find((x) => x[0] === k) || [k, "Gefahr"])[1];
    const p2 = (n) => String(n).padStart(2, "0");
    const tagDe = (iso) => { const d = new Date(iso); return `${p2(d.getDate())}.${p2(d.getMonth() + 1)}.${d.getFullYear()}`; };
    const uhrDe = (iso) => { const d = new Date(iso); return `${p2(d.getHours())}:${p2(d.getMinutes())}`; };
    const hundeWort = (n) => `${n} ${n === 1 ? "Hund" : "Hunde"}`;
    function einsetzen(slot, o) {
      const ort = o.ort, mitCheckin = o.checkin === true;
      let zahl = null, mein = null, liste = null, formular = false, meldeFehler = "", aktion = "", laeuft = false, geladen = false, hunde = 1;
      slot.innerHTML = `<details class="auf" data-ort-details style="margin-top:9px"><summary>${mitCheckin ? "Einchecken und Warnungen" : "Warnungen und Gefahr melden"}</summary><div data-ort-inhalt style="padding:6px 0 8px"></div></details>`;
      const det = slot.firstElementChild, inh = det.querySelector("[data-ort-inhalt]");
      const zeichnen = () => {
        let h = "";
        if (mitCheckin) {
          h += `<div data-ort-checkin>`;
          h += zahl === "fehler" ? `<p class="klein" data-ort-zahl style="margin:0">Die Zahl der Hunde ist gerade nicht erreichbar.</p>`
            : zahl ? `<p data-ort-zahl style="margin:0;font-size:0.9375rem"><b>${zahl.da + zahl.unterwegs === 0 ? "Gerade ist niemand eingecheckt." : `Gerade eingecheckt: ${hundeWort(zahl.da)} da, ${hundeWort(zahl.unterwegs)} unterwegs hierher.`}</b></p>`
            : `<p class="klein" data-ort-zahl style="margin:0">Wird geladen …</p>`;
          if (mein && mein.ort === o.ort) {
            h += `<p class="klein" data-ort-mein style="margin:6px 0 0">Du bist eingecheckt: ${hundeWort(mein.hunde)}, ${mein.art === "da" ? "da" : "unterwegs hierher"}, bis ${uhrDe(mein.bis)} Uhr.</p>
              <button type="button" class="btn btn-ghost" data-ort-aus style="width:100%;margin-top:8px;min-height:44px" ${laeuft ? "disabled" : ""}>Auschecken</button>`;
          } else {
            h += `<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:9px">
                <select data-ort-hunde aria-label="Wie viele Hunde sind dabei?" style="min-height:44px;font:inherit;border-radius:12px;border:1px solid var(--edge);padding:0 8px">
                  ${Array.from({ length: B.CHECKIN_HUNDE_MAX }, (_, i) => `<option value="${i + 1}" ${hunde === i + 1 ? "selected" : ""}>${hundeWort(i + 1)}</option>`).join("")}</select>
                <button type="button" class="btn btn-sun" data-ort-ein="da" style="min-height:44px" ${laeuft ? "disabled" : ""}>Wir sind da</button>
                <button type="button" class="btn btn-ghost" data-ort-ein="unterwegs" style="min-height:44px" ${laeuft ? "disabled" : ""}>Wir sind unterwegs hierher</button></div>`
              + (mein ? `<p class="klein" style="margin:6px 0 0">Du bist gerade an einem anderen Ort eingecheckt. Ein neuer Check-in ersetzt den alten.</p>` : "");
          }
          h += `<p class="klein" style="margin:8px 0 0">Gezählt werden nur Hunde von Menschen mit ${esc(marke)}-Konto, die sich selbst eingecheckt haben. Der Eintrag endet von selbst: nach 3 Stunden, bei unterwegs nach 60 Minuten. ${esc(marke)} nutzt kein GPS und zeigt keine Namen.</p></div>`;
        }
        h += `<div data-ort-gefahren${mitCheckin ? ' style="margin-top:14px"' : ""}><p class="caps" style="margin:0 0 3px">Warnungen</p>
          <p class="klein" style="margin:0 0 7px">Von Nutzern gemeldet, von ${esc(marke)} nicht geprüft. Schilder vor Ort gelten. Jede Meldung läuft nach ${B.GEFAHR_TAGE} Tagen ab.</p>`;
        if (liste === "fehler") h += `<p class="klein" data-ort-warnungen-fehler style="margin:0">Die Warnungen sind gerade nicht erreichbar.</p>`;
        else if (!liste) h += `<p class="klein" style="margin:0">Wird geladen …</p>`;
        else if (!liste.length) h += `<p class="klein" data-ort-keine style="margin:0">Keine Warnung gemeldet.</p>`;
        else for (const g of liste) {
          h += `<div class="card" data-gefahr="${esc(g.id)}" data-gefahr-art="${esc(g.art)}" style="padding:11px;margin:0 0 8px">
            <p style="margin:0;font-size:0.9375rem"><b>${esc(artName(g.art))}</b>${g.stelle ? ` · ${esc(g.stelle)}` : ""}</p>
            ${g.text ? `<p style="margin:3px 0 0;font-size:0.875rem">${esc(g.text)}</p>` : ""}
            <p class="klein" style="margin:4px 0 0;font-size:0.75rem">Gemeldet am ${tagDe(g.erstellt)}, sichtbar bis ${tagDe(g.bis)}. Hinweis eines Nutzers, nicht geprüft.</p>
            ${g.art === "giftkoeder" ? `<p class="klein" style="margin:4px 0 0;font-size:0.75rem">Bei Verdacht auf Giftköder: Tierarztpraxis oder Notdienst anrufen und die Polizei informieren.</p>` : ""}
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:7px">${g.meine
              ? `<button type="button" class="chip" data-gefahr-zurueck="${esc(g.id)}" style="min-height:44px;margin:0">Meine Meldung zurückziehen</button>`
              : `<button type="button" class="chip ${g.meinHinweis === "weg" ? "chip-on" : ""}" data-gefahr-hinweis="weg" data-id="${esc(g.id)}" aria-pressed="${g.meinHinweis === "weg"}" style="min-height:44px;margin:0">Nicht mehr da</button>
                 <button type="button" class="chip ${g.meinHinweis === "falsch" ? "chip-on" : ""}" data-gefahr-hinweis="falsch" data-id="${esc(g.id)}" aria-pressed="${g.meinHinweis === "falsch"}" style="min-height:44px;margin:0">Stimmt nicht</button>`}</div></div>`;
        }
        if (formular) {
          h += `<form data-gefahr-form style="margin-top:8px">
            <select data-gefahr-art-wahl aria-label="Art der Gefahr" style="width:100%;box-sizing:border-box;min-height:44px;font:inherit;border-radius:12px;border:1px solid var(--edge);padding:0 8px">
              ${ARTEN.map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join("")}</select>
            <input data-gefahr-stelle type="text" maxlength="${B.GEFAHR_STELLE_MAX}" placeholder="Wo genau? (zum Beispiel: am Spielplatz)" aria-label="Wo genau"
              style="width:100%;box-sizing:border-box;min-height:44px;font:inherit;border-radius:12px;border:1px solid var(--edge);padding:0 10px;margin-top:6px">
            <textarea data-gefahr-text maxlength="${B.GEFAHR_TEXT_MAX}" rows="2" placeholder="Kurz, was du gesehen hast (freiwillig)" aria-label="Was hast du gesehen"
              style="width:100%;box-sizing:border-box;font:inherit;padding:10px;border-radius:12px;border:1px solid var(--edge);margin-top:6px"></textarea>
            <p class="klein" style="margin:5px 0 0">Schreib nur, was du selbst gesehen hast, ohne Namen von Menschen. Die Meldung ist ${B.GEFAHR_TAGE} Tage sichtbar, mit Datum.</p>
            <div style="display:flex;gap:8px;margin-top:8px"><button type="submit" class="btn btn-sun" data-gefahr-senden style="min-height:44px" ${laeuft ? "disabled" : ""}>Melden</button>
              <button type="button" class="btn btn-ghost" data-gefahr-abbrechen style="min-height:44px">Abbrechen</button></div></form>`;
        } else h += `<button type="button" class="btn btn-ghost" data-gefahr-melden style="width:100%;margin-top:6px;min-height:44px">Gefahr melden</button>`;
        if (meldeFehler) h += `<p class="fehler" role="alert" data-ort-fehler style="margin:8px 0 0">${esc(meldeFehler)}</p>`;
        if (aktion) h += `<p class="klein" role="status" data-ort-status style="margin:8px 0 0">${esc(aktion)}</p>`;
        inh.innerHTML = h + `</div>`;
      };
      // Fehlt eine Funktion auf dem Server (404), ist schema-012 nicht eingespielt: dann gibt es hier nichts zu zeigen.
      const nichtDa = (e) => e && e.status === 404;
      async function laden() {
        let weg = false;
        const sicher = async (f) => { try { return await f(); } catch (e) { if (nichtDa(e)) weg = true; return "fehler"; } };
        const [z, m, l] = await Promise.all([mitCheckin ? sicher(() => api.ortZahl(ort)) : null, mitCheckin ? sicher(() => api.meinCheckin()) : null, sicher(() => api.gefahren(ort))]);
        if (weg) { slot.hidden = true; slot.innerHTML = ""; return; }
        zahl = z; mein = m === "fehler" ? null : m; liste = l;
        zeichnen();
      }
      zeichnen();
      det.addEventListener("toggle", () => { if (det.open && !geladen) { geladen = true; laden(); } });
      const nachher = async (f, text) => {
        if (laeuft) return;
        laeuft = true; meldeFehler = ""; aktion = ""; zeichnen();
        try { await f(); aktion = text; } catch (e) { meldeFehler = fehlerText(e); }
        laeuft = false;
        await laden();
        if (text && !meldeFehler) hinweis(text);
        // Die gedrückte Taste gibt es nach dem Zeichnen nicht mehr: der Fokus geht zur Antwort, damit ein Screenreader sie liest.
        const antwort = inh.querySelector("[data-ort-fehler],[data-ort-status]");
        if (antwort) { antwort.setAttribute("tabindex", "-1"); antwort.focus({ preventScroll: true }); }
      };
      inh.addEventListener("change", (ev) => { const s = ev.target.closest("[data-ort-hunde]"); if (s) hunde = Number(s.value) || 1; });
      inh.addEventListener("click", (ev) => {
        const t = ev.target.closest("button"); if (!t || t.disabled) return;
        if (t.hasAttribute("data-ort-ein")) {
          const art = t.getAttribute("data-ort-ein"), n = Number((inh.querySelector("[data-ort-hunde]") || {}).value) || hunde;
          hunde = n;
          nachher(() => api.einchecken(ort, art, n), art === "da" ? `Eingecheckt: ${hundeWort(n)} da.` : `Eingecheckt: ${hundeWort(n)} unterwegs hierher.`);
        } else if (t.hasAttribute("data-ort-aus")) nachher(() => api.auschecken(), "Ausgecheckt.");
        else if (t.hasAttribute("data-gefahr-melden")) { formular = true; meldeFehler = ""; aktion = ""; zeichnen(); const f = inh.querySelector("[data-gefahr-art-wahl]"); if (f) f.focus({ preventScroll: true }); }
        else if (t.hasAttribute("data-gefahr-abbrechen")) { formular = false; meldeFehler = ""; zeichnen(); }
        else if (t.hasAttribute("data-gefahr-hinweis")) nachher(() => api.gefahrHinweis(t.getAttribute("data-id"), t.getAttribute("data-gefahr-hinweis")), "Danke für den Hinweis.");
        else if (t.hasAttribute("data-gefahr-zurueck")) nachher(() => api.gefahrZurueckziehen(t.getAttribute("data-gefahr-zurueck")), "Meldung zurückgezogen.");
      });
      inh.addEventListener("submit", (ev) => {
        const f = ev.target.closest("[data-gefahr-form]"); if (!f) return;
        ev.preventDefault();
        const art = f.querySelector("[data-gefahr-art-wahl]").value, stelle = f.querySelector("[data-gefahr-stelle]").value, freitext = f.querySelector("[data-gefahr-text]").value;
        formular = false;
        nachher(() => api.gefahrMelden(ort, art, stelle, freitext), "Gemeldet. Danke.").then(() => { if (meldeFehler) { formular = true; zeichnen(); } });
      });
    }
    return { aktiv, einsetzen };
  })();

  // ---------- Gassi-Karte: wer geht gerade Gassi, dazukommen, ankündigen (schema-038, Felix 15.12.2026) ----------
  // Nur mit GASSI_KARTE_SICHTBAR in app.js und in der Startstadt (hier()). Gezeigt werden angekündigte Runden an Treffpunkten, die die App
  // schon kennt (Start einer Gassirunde, Hundepark), mit Uhrzeit und dem Namen des Hundes, nie ein Standort, nie wer genau dazukommt.
  // Ohne Anmeldung nur die Zahl der heute angekündigten Runden. Fehlt schema-038 auf dem Server, sagt die Fläche ruhig, dass es noch nicht geht.
  const GASSI = (() => {
    const aktiv = () => typeof GASSI_KARTE_SICHTBAR !== "undefined" && GASSI_KARTE_SICHTBAR === true && hier();
    const neu = () => { try { if (typeof zeigeCommunity === "function") zeigeCommunity(); } catch (e) { /* nächster Aufbau zeigt es */ } };
    const treff = (ort) => (typeof gassiTreffpunkt === "function" ? gassiTreffpunkt(ort) : null);
    const uhr = (m) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
    let zeigen = false, stand = null, geladen = 0, laedt = false, fehler = "", anzahl, anzahlFuer = "";
    const angemeldet = () => api.angemeldet();
    const minute = () => api.berlinMinute();
    const liste = () => (stand && stand.tabelle ? stand.liste : []);
    const sichtbar = () => zeigen && angemeldet() && !!stand && stand.tabelle;
    async function laden() {
      if (laedt) return;
      laedt = true; fehler = "";
      try { stand = await api.gassiLesen(); geladen = Date.now(); }
      catch (e) { fehler = fehlerText(e); }
      laedt = false; neu();
    }
    async function zahlLaden() {
      const stadt = typeof S !== "undefined" ? S.stadt : "";
      anzahlFuer = stadt; anzahl = undefined;
      try { anzahl = await api.gassiAnzahl(stadt); } catch (e) { anzahl = null; }
      neu();
    }
    const zeitText = (r, jetzt) => (r.beginn <= jetzt ? `läuft gerade, bis ${uhr(r.ende)} Uhr` : `heute ${uhr(r.beginn)} bis ${uhr(r.ende)} Uhr`);
    const ortName = (ort) => { const t = treff(ort); return t ? t.name : "Treffpunkt"; };
    // Jedes Stück in einem eigenen Textknoten, damit sprache.js es einzeln übersetzt (Muster in sprache-en-5.js).
    const dabeiText = (n) => `${n} ${n === 1 ? "kommt" : "kommen"} dazu`;
    const stuecke = (...t) => t.filter(Boolean).map((x) => `<span>${esc(x)}</span>`).join("<span> · </span>");
    function einsetzen(slot) {
      if (!aktiv()) { slot.innerHTML = ""; return; }
      const stadtName = typeof S !== "undefined" && typeof STAEDTE !== "undefined" && STAEDTE[S.stadt] ? STAEDTE[S.stadt].name : "deiner Stadt";
      if (!angemeldet()) {
        const satz = anzahl === undefined || anzahlFuer !== (typeof S !== "undefined" ? S.stadt : "") ? ""
          : anzahl === null ? `<p class="klein" data-gassi-satz style="margin:0">Mit Konto siehst du, wo und wann heute jemand Gassi geht, und kannst dazukommen.</p>`
          : `<p class="klein" data-gassi-satz style="margin:0"><span>${anzahl === 0 ? `Heute ist in ${esc(stadtName)} keine Runde angekündigt.` : `Heute ${anzahl === 1 ? "ist" : "sind"} in ${esc(stadtName)} ${anzahl} ${anzahl === 1 ? "Runde" : "Runden"} angekündigt.`}</span> <span>Treffpunkt und Uhrzeit siehst du mit Konto.</span></p>`;
        slot.innerHTML = `<div class="gassi-leiste" data-gassi-leiste="ohne-konto">
          <button type="button" class="btn btn-sun" data-gassi-wer>Wer geht gerade Gassi?</button>${satz}
          ${satz ? `<button type="button" class="btn btn-ghost" data-gassi-anmelden>Anmelden</button>` : ""}</div>`;
        slot.querySelector("[data-gassi-wer]").onclick = () => zahlLaden();
        const an = slot.querySelector("[data-gassi-anmelden]"); if (an) an.onclick = () => anmeldenDialog();
        return;
      }
      if (zeigen && !laedt && Date.now() - geladen > 60000) laden();
      const jetzt = minute();
      const meine = liste().find((r) => r.meine);
      let innen = "";
      if (zeigen) {
        if (laedt && !stand) innen = `<p class="klein" aria-live="polite" style="margin:0">Runden werden geladen …</p>`;
        else if (fehler) innen = `<p class="klein" role="status" style="margin:0">Gerade klappt die Verbindung nicht. Versuch es gleich noch einmal.</p>`;
        else if (stand && !stand.tabelle) innen = `<p class="klein" data-gassi-noch-nicht style="margin:0">Die Gassi-Karte ist gerade nicht erreichbar.</p>`;
        else if (stand) {
          const andere = liste().filter((r) => !r.meine);
          innen = andere.length
            ? `<p class="caps" style="margin:0">Heute in ${esc(stadtName)}</p><div data-gassi-liste>${andere.map((r) => `<button type="button" class="gassi-zeile" data-gassi-id="${esc(r.id)}" style="width:100%;background:none;border:0;border-bottom:1px solid var(--edge);font:inherit;text-align:left;cursor:pointer;color:inherit">
                <span aria-hidden="true">🐾</span><span style="flex:1"><b>${esc(ortName(r.ort))}</b><br><span class="klein">${stuecke(zeitText(r, jetzt), `mit ${r.hund || "Hund"}`, r.dabei ? dabeiText(r.dabei) : "", r.ichDabei ? "du kommst dazu" : "")}</span></span></button>`).join("")}</div>`
            : `<p class="klein" data-gassi-leer style="margin:0">Gerade ist keine Runde angekündigt. Kündige deine an, dann sehen andere, wo und wann sie dazukommen können.</p>`;
        }
      }
      slot.innerHTML = `<div class="gassi-leiste" data-gassi-leiste="konto">
        <button type="button" class="btn ${zeigen ? "btn-ghost" : "btn-sun"}" data-gassi-wer aria-pressed="${zeigen}">${zeigen ? "Runden ausblenden" : "Wer geht gerade Gassi?"}</button>
        ${innen}
        ${meine ? `<div class="hinweis" data-gassi-meine style="margin:0;font-size:0.8125rem"><b>Deine Runde</b><br>${stuecke(ortName(meine.ort), zeitText(meine, jetzt), meine.dabei ? dabeiText(meine.dabei) : "")}
            <button type="button" class="btn btn-ghost" data-gassi-absagen style="width:100%;margin-top:8px;min-height:44px">Runde absagen</button></div>`
          : `<button type="button" class="btn btn-ghost" data-gassi-ankuendigen>Runde ankündigen</button>`}
        <p class="klein" style="margin:0">Angezeigt werden angekündigte Runden an Treffpunkten, nie wo jemand gerade ist.</p></div>`;
      slot.querySelector("[data-gassi-wer]").onclick = () => { zeigen = !zeigen; if (zeigen) laden(); else neu(); };
      slot.querySelectorAll("[data-gassi-id]").forEach((b) => { b.onclick = () => { const r = liste().find((x) => x.id === b.dataset.gassiId); if (r) runde(r); }; });
      const ank = slot.querySelector("[data-gassi-ankuendigen]"); if (ank) ank.onclick = () => ankuendigen();
      const ab = slot.querySelector("[data-gassi-absagen]");
      if (ab) ab.onclick = async () => {
        ab.disabled = true;
        try { await api.gassiAbsagen(); await laden(); hinweis("Deine Runde ist abgesagt."); }
        catch (e) { ab.disabled = false; hinweis("Nicht abgesagt. " + fehlerText(e)); }
      };
    }
    // Ein Treffpunkt auf der Karte kann mehrere Runden tragen: dann zuerst die Auswahl, sonst direkt die Runde.
    function amOrt(ort) {
      const rs = liste().filter((r) => r.ort === ort);
      if (rs.length === 1) return runde(rs[0]);
      if (!rs.length) return;
      const jetzt = minute();
      const o = blatt(ortName(ort), `<div data-gassi-ort-blatt>${rs.map((r) => `<button type="button" class="gassi-zeile" data-gassi-id="${esc(r.id)}" style="width:100%;background:none;border:0;border-bottom:1px solid var(--edge);font:inherit;text-align:left;cursor:pointer;color:inherit">
        <span style="flex:1"><b>${r.meine ? "Deine Runde" : `mit ${esc(r.hund || "Hund")}`}</b><br><span class="klein">${esc(zeitText(r, jetzt))}</span></span></button>`).join("")}
        <div class="aktionen"><button type="button" class="btn btn-ghost" data-gassi-zu>Schließen</button></div></div>`);
      o.querySelector("[data-gassi-zu]").onclick = () => o.remove();
      o.querySelectorAll("[data-gassi-id]").forEach((b) => { b.onclick = () => { o.remove(); const r = rs.find((x) => x.id === b.dataset.gassiId); if (r) runde(r); }; });
    }
    function runde(r) {
      const jetzt = minute();
      const o = blatt(ortName(r.ort), `<div data-gassi-runde-blatt>
        <p style="margin:0 0 4px">${r.meine ? "Deine angekündigte Runde" : `Mit ${esc(r.hund || "Hund")}`}</p>
        <p class="klein" style="margin:0 0 8px">${stuecke(zeitText(r, jetzt), r.dabei ? dabeiText(r.dabei) : "")}</p>
        <p class="klein" style="margin:0 0 10px">Treffpunkt und Uhrzeit sehen alle mit Konto in deiner Stadt. Wer dazukommt, steht nur als Zahl da, ohne Namen. Niemand sieht, wo du gerade bist.</p>
        ${FEHLERZEILE}
        ${r.meine ? "" : `<button type="button" class="btn ${r.ichDabei ? "btn-ghost" : "btn-sun"}" data-gassi-dazu style="width:100%;min-height:44px">${r.ichDabei ? "Doch nicht dazukommen" : "Dazukommen"}</button>
        <div class="aktionen" style="margin-top:6px"><button type="button" class="btn btn-ghost" data-gassi-melden>Melden</button><button type="button" class="btn btn-ghost" data-gassi-sperren>Blockieren</button></div>`}
        <div class="aktionen"><button type="button" class="btn btn-ghost" data-gassi-zu>Schließen</button></div></div>`);
      o.querySelector("[data-gassi-zu]").onclick = () => o.remove();
      const dazu = o.querySelector("[data-gassi-dazu]");
      if (dazu) dazu.onclick = async () => {
        dazu.disabled = true; meldung(o, "");
        try {
          const ok = await api.gassiDazu(r.id, !r.ichDabei);
          if (!ok) { meldung(o, "Diese Runde gibt es nicht mehr."); await laden(); return; }
          o.remove(); hinweis(r.ichDabei ? "Du kommst nicht mehr dazu." : "Du kommst dazu. Treffpunkt und Uhrzeit stehen auf der Karte."); await laden();
        } catch (e) { dazu.disabled = false; meldung(o, "Nicht gespeichert. " + fehlerText(e)); }
      };
      const mel = o.querySelector("[data-gassi-melden]"); if (mel) mel.onclick = () => { o.remove(); melden(r); };
      const sp = o.querySelector("[data-gassi-sperren]");
      if (sp) sp.onclick = async () => {
        sp.disabled = true; meldung(o, "");
        try { await api.gassiSperren(r.id); o.remove(); hinweis("Blockiert. Ihr seht euch und eure Runden nicht mehr."); await laden(); }
        catch (e) { sp.disabled = false; meldung(o, "Nicht blockiert. " + fehlerText(e)); }
      };
    }
    function melden(r) {
      const o = blatt("Runde melden", `<p class="klein" style="margin:0 0 8px">Was stimmt mit dieser Runde nicht? Die Meldung sieht nur das roodle-Team. Die Runden dieser Person siehst du danach nicht mehr.</p>
        <div role="radiogroup" aria-label="Grund der Meldung">${GRUENDE.map(([w, t]) => `<label style="display:flex;gap:8px;align-items:center;padding:6px 0"><input type="radio" name="ko-grund" value="${w}"><span>${esc(t)}</span></label>`).join("")}</div>
        ${FEHLERZEILE}
        <div class="aktionen"><button type="button" class="btn btn-ghost" id="ko-zu">Abbrechen</button><button type="button" class="btn btn-sun" id="ko-ja">Melden</button></div>`);
      o.querySelector("#ko-zu").onclick = () => o.remove();
      const ja = o.querySelector("#ko-ja");
      ja.onclick = async () => {
        const grund = gewaehlterGrund(o);
        if (!grund) { meldung(o, GRUND_FEHLT); return; }
        ja.disabled = true; meldung(o, "");
        try { await api.gassiMelden(r.id, grund); o.remove(); hinweis("Danke. Wir sehen jede Meldung innerhalb von 72 Stunden an, auch am Wochenende."); await laden(); }
        catch (e) { ja.disabled = false; meldung(o, "Nicht gemeldet. " + fehlerText(e)); }
      };
    }
    const STARTS = [[0, "jetzt"], [15, "in 15 Min"], [30, "in 30 Min"], [60, "in 1 Std"], [120, "in 2 Std"]];
    const DAUERN = [[30, "30 Min"], [45, "45 Min"], [60, "1 Std"], [90, "1,5 Std"]];
    function ankuendigen() {
      const punkte = typeof gassiTreffpunkte === "function" ? gassiTreffpunkte() : [];
      let start = 15, dauer = 45;
      const wahl = (name, paare, an) => `<div class="gassi-wahl" role="group" aria-label="${name}">${paare.map(([w, t]) => `<button type="button" class="chip" data-${name === "Beginn" ? "start" : "dauer"}="${w}" aria-pressed="${w === an}">${t}</button>`).join("")}</div>`;
      const o = blatt("Runde ankündigen", `<div data-gassi-ankuendigen-blatt>
        <label class="klein" for="gassi-treffpunkt" style="display:block;margin:0 0 4px">Treffpunkt</label>
        <select id="gassi-treffpunkt" style="width:100%;min-height:44px;font-size:1rem">${punkte.map((t) => `<option value="${esc(t.ort)}">${esc(t.name)}</option>`).join("")}</select>
        <p class="klein" style="margin:6px 0 10px">Treffpunkte sind die Starts der Gassirunden und die Hundeparks deiner Stadt, nie eine Adresse.</p>
        <p class="klein" style="margin:0">Beginn</p>${wahl("Beginn", STARTS, start)}
        <p class="klein" style="margin:0">Dauer</p>${wahl("Dauer", DAUERN, dauer)}
        <p class="klein" style="margin:0 0 10px">Alle mit Konto in deiner Stadt sehen Treffpunkt, Uhrzeit und den Namen deines Hundes, bis die Runde vorbei ist. Absagen geht jederzeit.</p>
        ${FEHLERZEILE}
        <div class="aktionen"><button type="button" class="btn btn-ghost" id="ko-zu">Abbrechen</button><button type="button" class="btn btn-sun" id="ko-ja">Ankündigen</button></div></div>`);
      o.querySelector("#ko-zu").onclick = () => o.remove();
      o.querySelectorAll("[data-start]").forEach((b) => { b.onclick = () => { start = Number(b.dataset.start); o.querySelectorAll("[data-start]").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); }; });
      o.querySelectorAll("[data-dauer]").forEach((b) => { b.onclick = () => { dauer = Number(b.dataset.dauer); o.querySelectorAll("[data-dauer]").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); }; });
      const ja = o.querySelector("#ko-ja");
      if (!punkte.length) { meldung(o, "In dieser Stadt kennt die App noch keinen Treffpunkt."); ja.disabled = true; }
      ja.onclick = async () => {
        const ort = o.querySelector("#gassi-treffpunkt").value;
        const beginn = minute() + start, ende = beginn + dauer;
        if (ende > 1439) { meldung(o, "So spät geht es heute nicht mehr. Wähl einen früheren Beginn oder eine kürzere Runde."); return; }
        ja.disabled = true; meldung(o, "");
        try {
          const ok = await api.gassiAnkuendigen(ort, beginn, ende);
          if (!ok) { meldung(o, "Nicht angekündigt. Dein Konto kann gerade nichts anlegen."); ja.disabled = false; return; }
          o.remove(); zeigen = true; hinweis(`Angekündigt: ${ortName(ort)}, ab ${uhr(beginn)} Uhr.`); await laden();
        } catch (e) {
          ja.disabled = false;
          meldung(o, e instanceof B.BackendFehler && e.status === 404 ? "Die Gassi-Karte ist gerade nicht erreichbar." : "Nicht angekündigt. " + fehlerText(e));
        }
      };
    }
    // Ein Tipp auf eine Pfote der Karte (die Karte wird alle paar Sekunden neu gezeichnet, darum am Dokument).
    const pfote = (ev) => {
      const g = ev.target && ev.target.closest ? ev.target.closest(".gassi-treff") : null;
      if (!g || !aktiv()) return;
      const svg = g.closest("svg");
      if (svg && svg.dataset.gezogen === "1") return;
      if (ev.type === "keydown" && ev.key !== "Enter" && ev.key !== " ") return;
      ev.preventDefault(); ev.stopPropagation();
      amOrt(g.dataset.gassiOrt);
    };
    document.addEventListener("click", pfote, true);
    document.addEventListener("keydown", pfote, true);
    return { aktiv, sichtbar, liste, minute, einsetzen, laden, ankuendigen };
  })();

  // ---------- Eigene Gassirunden (schema-013) ----------
  // Nur mit EIGENE_RUNDEN_SICHTBAR in app.js (heute aus) und einer Anmeldung. Gespeichert werden Name und Strecke einer Runde, die die Karte
  // schon kennt: kein Standort, kein Verlauf, kein Zähler, keine Erinnerung, kein Teilen. Ob ein Konto speichern darf, entscheidet allein der
  // Server (schema-013); lehnt er ab, sagt das Blatt es. Ansehen und Löschen bleiben immer möglich. Fehlt die Tabelle, verschwindet beides still.
  // Seit 14.12.2026 (Vorgang 2026-12-14-0243) ein Vorteil von roodle plus: sichtbar nur mit EIGENE_RUNDEN_SICHTBAR und PREMIUM_SICHTBAR
  // (eigeneRundenAn in app.js), speichern nur mit plus laut Server (eigeneRundeSpeichernErlaubt in app.js, hatPlus in premium.js). Die eine
  // Stelle, die speichert, ist speichern(); sie fragt plus vor jeder Anfrage. Ohne plus bleibt der Knopf sichtbar, ist gesperrt und nennt den
  // Satz; „Meine Runden“ zeigt vorhandene Runden mit Ansehen und Löschen weiter, auch nach dem Ende von plus.
  const RUNDEN = (() => {
    const aktiv = () => typeof eigeneRundenAn === "function" && eigeneRundenAn() && api.angemeldet();
    const darf = () => typeof eigeneRundeSpeichernErlaubt === "function" && eigeneRundeSpeichernErlaubt() === true;
    const marke = typeof MARKE !== "undefined" ? MARKE : "roodle";
    const PLUS_SATZ = `Eigene Gassirunden zu speichern gehört zu ${marke} plus. Runden, die du schon gespeichert hast, kannst du weiter ansehen und löschen.`;
    // Die eine Stelle, die eine Runde ins Konto schreibt. Ohne plus laut Server geht keine Anfrage hinaus.
    async function speichern(name, punkte) {
      if (!darf()) { const e = new Error(PLUS_SATZ); e.art = "plus"; throw e; }
      return api.rundeSpeichern(name, punkte);
    }
    // Länge nach Haversine, nur zur Anzeige im Blatt.
    const km = (p) => {
      let s = 0; const R = 6371, rad = Math.PI / 180;
      for (let i = 1; i < p.length; i++) {
        const dLa = (p[i][0] - p[i - 1][0]) * rad, dLo = (p[i][1] - p[i - 1][1]) * rad;
        const x = Math.sin(dLa / 2) ** 2 + Math.cos(p[i - 1][0] * rad) * Math.cos(p[i][0] * rad) * Math.sin(dLo / 2) ** 2;
        s += 2 * R * Math.asin(Math.min(1, Math.sqrt(x)));
      }
      return s;
    };
    function svg(punkte) {
      const W = 300, H = 220, rand = 14;
      const la = punkte.map((p) => p[0]), lo = punkte.map((p) => p[1]);
      const minLa = Math.min(...la), maxLa = Math.max(...la), minLo = Math.min(...lo), maxLo = Math.max(...lo);
      const f = Math.cos(((minLa + maxLa) / 2) * Math.PI / 180);
      const bx = Math.max((maxLo - minLo) * f, 1e-9), by = Math.max(maxLa - minLa, 1e-9);
      const s = Math.min((W - 2 * rand) / bx, (H - 2 * rand) / by);
      const ox = (W - bx * s) / 2, oy = (H - by * s) / 2;
      const xy = punkte.map((p) => [ox + (p[1] - minLo) * f * s, oy + (maxLa - p[0]) * s].map((n) => Math.round(n * 10) / 10));
      return `<svg data-runde-svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Strecke der Runde" style="width:100%;height:auto;background:var(--cream,#FFFFFF);border-radius:12px">
        <polyline points="${xy.map((q) => q.join(",")).join(" ")}" fill="none" stroke="#1B8D5E" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="${xy[0][0]}" cy="${xy[0][1]}" r="5" fill="#231F77"/></svg>`;
    }
    function ansehen(r) {
      const o = blatt(r.name, `<div data-runde-blatt>${svg(r.punkte)}
        <p class="klein" style="margin:8px 0 0">Etwa ${(Math.round(km(r.punkte) * 10) / 10).toLocaleString("de-DE")} km. Der Punkt ist der Start. Das ist nur die gespeicherte Strecke, kein Standort.</p>
        <div class="aktionen"><button type="button" class="btn btn-ghost" data-runde-zu>Schließen</button></div></div>`);
      o.querySelector("[data-runde-zu]").onclick = () => o.remove();
    }
    // Die Karte „Meine Runden“ im Profil.
    function karte() {
      const k = el(`<section class="card" id="runden-karte" data-runden style="padding:12px 16px;margin-top:13px" aria-label="Meine Runden"></section>`);
      let stand = null, fehler = "", ladefehler = false;
      const zeichnen = () => {
        let h = `<p class="caps" style="margin-bottom:2px">Meine Runden</p>`;
        if (!stand && ladefehler) h += ruhig("data-runden-ladefehler");
        else if (!stand) h += `<p class="klein" style="margin:0">Wird geladen …</p>`;
        else {
          h += `<p class="klein" style="margin:0 0 6px">Runden, die du selbst gespeichert hast: nur Name und Strecke, nur für dich sichtbar. ${esc(marke)} speichert keinen Standort und keinen Verlauf.</p>`;
          if (!stand.liste.length) h += `<p class="klein" data-runden-leer style="margin:0">Noch keine Runde gespeichert. In der Community findest du an jeder Gassirunde den Knopf „Runde speichern“.</p>`;
          for (const r of stand.liste) {
            h += `<div data-runde="${esc(r.id)}" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:8px 0;border-top:1px solid var(--edge)">
              <b style="flex:1 1 140px;min-width:0;overflow-wrap:anywhere">${esc(r.name)}</b>
              <button type="button" class="chip" data-runde-ansehen="${esc(r.id)}" style="min-height:44px;margin:0">Ansehen</button>
              <button type="button" class="chip" data-runde-loeschen="${esc(r.id)}" style="min-height:44px;margin:0">Löschen</button></div>`;
          }
        }
        if (fehler) h += `<p class="fehler" role="alert" data-runden-fehler style="margin:8px 0 0">${esc(fehler)}</p>`;
        k.innerHTML = h;
        if (!stand && ladefehler) ruhigNochmal(k, () => { ladefehler = false; zeichnen(); laden(); });
      };
      async function laden() {
        try {
          const r = await api.runden();
          if (!r.tabelle) { k.hidden = true; k.innerHTML = ""; return; }
          stand = r; fehler = ""; ladefehler = false;
        } catch (e) { if (!stand) ladefehler = true; else fehler = fehlerText(e); }
        zeichnen();
      }
      zeichnen(); laden();
      k.addEventListener("click", async (ev) => {
        const t = ev.target.closest("button"); if (!t || t.disabled) return;
        const a = t.getAttribute("data-runde-ansehen"), l = t.getAttribute("data-runde-loeschen");
        const r = stand && stand.liste.find((x) => x.id === (a || l));
        if (!r) return;
        if (a) return ansehen(r);
        if (typeof confirm === "function" && !confirm(`Die Runde „${r.name}“ aus deinem Konto löschen?`)) return;
        t.disabled = true;
        try { await api.rundeLoeschen(r.id); hinweis("Runde gelöscht."); } catch (e) { fehler = fehlerText(e); zeichnen(); return; }
        laden();
      });
      return k;
    }
    // Der Knopf „Runde speichern“ an einer Gassirunde (app.js setzt den Platz und gibt Name und Strecke mit).
    // Ohne plus: derselbe Knopf, gesperrt, mit dem Satz und dem Weg zur plus-Seite. Mit plus: frei.
    function knopfHtml() {
      if (darf()) return `<div style="margin-top:9px"><button type="button" class="btn btn-ghost" data-runde-speichern style="width:100%;min-height:44px">Runde speichern</button>
        <p class="klein" role="status" data-runde-status style="margin:6px 0 0" hidden></p></div>`;
      return `<div style="margin-top:9px"><button type="button" class="btn btn-ghost" data-runde-speichern data-runde-gesperrt aria-disabled="true" aria-describedby="runde-plus-satz" aria-label="Runde speichern, gehört zu ${esc(marke)} plus" style="width:100%;min-height:44px">Runde speichern</button>
        <p class="klein" id="runde-plus-satz" data-runde-plus style="margin:6px 0 0">${esc(PLUS_SATZ)}</p>
        <p style="margin:6px 0 0"><button type="button" class="chip" data-runde-plus-oeffnen style="margin:0">${esc(marke)} plus ansehen</button></p>
        <p class="klein" role="status" data-runde-status style="margin:6px 0 0" hidden></p></div>`;
    }
    function knopf(slot, runde) {
      slot.innerHTML = knopfHtml();
      const status = slot.querySelector("[data-runde-status]");
      const sagen = (t) => { status.textContent = t; status.hidden = !t; };
      const plusOeffnen = slot.querySelector("[data-runde-plus-oeffnen]");
      if (plusOeffnen) plusOeffnen.onclick = () => { if (window.ROODLE_PREMIUM) window.ROODLE_PREMIUM.seiteOeffnen(); };
      // Hat der Server noch nicht geantwortet, einmal fragen und danach neu zeichnen (ohne Antwort bleibt der Knopf gesperrt).
      const P = window.ROODLE_PREMIUM;
      if (!darf() && P && typeof P.serverStand === "function" && P.serverStand() === "ungeprueft" && !slot.dataset.plusGefragt) {
        slot.dataset.plusGefragt = "1";
        Promise.resolve(P.serverFragen()).then(() => { if (darf() && slot.isConnected !== false) knopf(slot, runde); }, () => {});
      }
      slot.querySelector("[data-runde-speichern]").onclick = () => {
        sagen("");
        if (!darf()) { sagen(PLUS_SATZ); return; }
        const o = blatt("Runde speichern", `<div class="feld" style="margin-bottom:0"><label for="ru-name">Name der Runde</label>
          <input id="ru-name" type="text" maxlength="${B.RUNDE_NAME_MAX}" value="${esc(String(runde.name || "").slice(0, B.RUNDE_NAME_MAX))}"></div>
          <p class="klein" style="margin:8px 0 0">Gespeichert werden nur der Name und die Strecke dieser Runde, nur für dich sichtbar.</p>
          <p class="fehler" id="ru-fehler" role="alert" style="display:none"></p>
          <div class="aktionen"><button type="button" class="btn btn-ghost" data-ru-zu>Abbrechen</button><button type="button" class="btn btn-sun" data-ru-ok>Speichern</button></div>`);
        const fehl = (t) => { const f = o.querySelector("#ru-fehler"); f.textContent = t; f.style.display = t ? "" : "none"; };
        o.querySelector("[data-ru-zu]").onclick = () => o.remove();
        const ok = o.querySelector("[data-ru-ok]");
        ok.onclick = async () => {
          ok.disabled = true; fehl("");
          try { await speichern(o.querySelector("#ru-name").value, runde.punkte); o.remove(); sagen("Gespeichert. Du findest die Runde im Profil unter „Meine Runden“."); hinweis("Runde gespeichert."); }
          catch (e) { fehl(e && e.art === "plus" ? PLUS_SATZ : fehlerText(e)); ok.disabled = false; }
        };
      };
    }
    return { aktiv, darf, speichern, karte, knopf, knopfHtml, PLUS_SATZ };
  })();

  // ---------- Treffs: sehen, wer kommt (schema-042, Entscheidung vom 19.12.2026, Wahl (a), Vorgang 2026-12-19-1311) ----------
  // Nur mit TREFF_TEILNAHME_SICHTBAR in app.js und einer Anmeldung; aus fragt diese Datei nichts. Wer einen Treff angelegt oder zugesagt hat,
  // sieht die Hunde der Teilnehmenden und ihre kurzen Nachrichten. Wer (noch) nicht zugesagt hat, sieht nur Titel, Ort und Zeit; was er sieht,
  // entscheidet der Server. Keine Zahl der Kommenden, kein Hinweis an andere, keine Mitteilung. Fehlt schema-042, steht ein ruhiger Satz da.
  const TREFFS = (() => {
    const aktiv = () => typeof TREFF_TEILNAHME_SICHTBAR !== "undefined" && TREFF_TEILNAHME_SICHTBAR === true && api.angemeldet();
    const HINWEIS = "Diese Treffs sehen alle mit Konto in deiner Stadt. Wer kommt und was geschrieben wird, sehen nur die, die dabei sind.";
    const FEHLT = "Zusagen zu Treffs gehen noch nicht. Deine Treffs auf diesem Gerät bleiben, wie sie sind.";
    const lab = (liste, w) => { const z = (Array.isArray(liste) ? liste : []).find((x) => x[0] === w); return z ? z[1] : ""; };
    // Der Tag kommt als JJJJ-MM-TT vom Server und wird nur umgestellt, kein eigenes Datum (keine neue Datumsstelle in www/).
    const wann = (t) => {
      const [j, m, d] = String(t.tag).split("-");
      return `${d}.${m}.${j} um ${String(Math.floor(t.zeit / 60)).padStart(2, "0")}:${String(t.zeit % 60).padStart(2, "0")} Uhr`;
    };
    const hundZeile = (h) => [h.jahre === null ? "" : h.jahre === 0 ? "unter 1 Jahr" : h.jahre === 1 ? "1 Jahr" : `${h.jahre} Jahre`,
      typeof GROESSEN !== "undefined" ? lab(GROESSEN, h.groesse) : "", typeof HUND_GESCHLECHT !== "undefined" ? lab(HUND_GESCHLECHT, h.geschlecht) : "",
      ...(typeof SPIEL !== "undefined" ? h.spiel.map((s) => lab(SPIEL, s)) : [])].filter(Boolean).join(" · ");
    const nachrichtText = (n) => (n.art === "spaeter" ? `${n.hund || "Jemand"} kommt später.` : n.art === "absage" ? `${n.hund || "Jemand"} sagt ab.` : n.text);

    // Eine Treff-Nachricht melden: dieselben Gründe wie überall, die Nachricht als Zitat. Niemand wird blockiert.
    function nachrichtMelden(n, danach) {
      const o = blatt("Nachricht melden", `
        <p class="klein" style="margin:0 0 8px">Was ist mit dieser Nachricht? Die Meldung sieht nur das roodle-Team, niemand sonst erfährt davon.</p>
        <blockquote data-tk-zitat style="margin:0 0 8px;padding:8px 12px;border-left:3px solid var(--edge);font-size:0.875rem;word-break:break-word">${esc(nachrichtText(n))}</blockquote>
        <div role="radiogroup" aria-label="Grund der Meldung">${GRUENDE.map(([w, t]) =>
          `<label style="display:flex;gap:8px;align-items:center;padding:6px 0"><input type="radio" name="ko-grund" value="${w}"><span>${esc(t)}</span></label>`).join("")}</div>
        ${FEHLERZEILE}
        <div class="aktionen"><button type="button" class="btn btn-ghost" id="ko-zu">Abbrechen</button><button type="button" class="btn btn-sun" id="ko-ja" data-tk-melden-ja>Melden</button></div>`);
      o.querySelector("#ko-zu").onclick = () => o.remove();
      const ja = o.querySelector("#ko-ja");
      ja.onclick = async () => {
        if (ja.disabled) return;
        const grund = gewaehlterGrund(o);
        if (!grund) { meldung(o, GRUND_FEHLT); return; }
        ja.disabled = true; meldung(o, "");
        try {
          const ok = await api.treffNachrichtMelden(n.id, grund);
          o.remove();
          hinweis(ok ? "Danke, wir schauen uns die Nachricht an. Wir sehen jede Meldung innerhalb von 72 Stunden an." : "Diese Nachricht lässt sich nicht mehr melden.");
          if (danach) danach();
        } catch (e) { meldung(o, "Nicht gemeldet. " + fehlerText(e)); ja.textContent = "Nochmal versuchen"; ja.disabled = false; }
      };
    }

    function anlegenDialog(danach) {
      const heute = typeof heuteISO === "function" ? heuteISO() : "";
      const o = blatt("Treff anlegen", `<p class="klein" style="margin:0 0 12px">${esc(HINWEIS)}</p>
        <div class="feld"><label for="tk-titel">Titel</label><input id="tk-titel" maxlength="${B.TREFF_TITEL_MAX}" placeholder="z. B. Spielrunde am Weiher"></div>
        <div class="feld"><label for="tk-ort">Ort</label><input id="tk-ort" maxlength="${B.TREFF_ORT_MAX}" placeholder="z. B. Hundewiese im Park"></div>
        <div class="feld"><label for="tk-datum">Datum</label><input id="tk-datum" type="date" min="${esc(heute)}"></div>
        <div class="feld"><label for="tk-zeit">Uhrzeit</label><input id="tk-zeit" type="time"></div>
        <div class="feld"><label for="tk-notiz">Kurze Notiz <span class="optional">(freiwillig)</span></label><input id="tk-notiz" maxlength="${B.TREFF_TEXT_MAX}" placeholder="z. B. Bälle sind dabei"></div>
        ${FEHLERZEILE}
        <div class="aktionen"><button type="button" class="btn btn-ghost" id="ko-zu">Abbrechen</button><button type="button" class="btn btn-sun" id="ko-ja" data-tk-anlegen-ja>Anlegen</button></div>`);
      o.querySelector("#ko-zu").onclick = () => o.remove();
      const ja = o.querySelector("#ko-ja");
      ja.onclick = async () => {
        if (ja.disabled) return;
        const wert = (s) => o.querySelector(s).value;
        const [h, m] = String(wert("#tk-zeit") || "").split(":").map(Number);
        ja.disabled = true; meldung(o, "");
        try {
          await api.treffAnlegen({ titel: wert("#tk-titel"), ort: wert("#tk-ort"), notiz: wert("#tk-notiz"), tag: wert("#tk-datum"), zeit: Number.isInteger(h) && Number.isInteger(m) ? h * 60 + m : null });
          o.remove(); hinweis("Treff angelegt."); danach();
        } catch (e) { meldung(o, "Nicht angelegt. " + fehlerText(e)); ja.disabled = false; }
      };
    }

    function einsetzen(platz) {
      let stand = null, fehler = "", ladefehler = false, offenId = null, detail = null, laeuft = false;
      const zeichnen = () => {
        let h = `<section class="card" data-tk style="padding:14px;margin-bottom:13px" aria-label="Treffs mit Konto"><p class="caps" style="margin:0 0 4px">Treffs mit Konto</p>`;
        if (!stand && ladefehler) h += ruhig("data-tk-ladefehler");
        else if (!stand) h += `<p class="klein" style="margin:0">Wird geladen …</p>`;
        else if (!stand.tabelle) h += `<p class="klein" data-tk-fehlt style="margin:0">${esc(FEHLT)}</p>`;
        else {
          h += `<p class="klein" data-tk-hinweis style="margin:0 0 8px">${esc(HINWEIS)}</p>
            <button type="button" class="btn btn-sun" data-tk-anlegen style="width:100%">Treff anlegen</button>`;
          for (const t of stand.liste) {
            const dabei = !!t.stand;
            h += `<article class="card" data-tk-treff="${esc(t.id)}" style="padding:12px;margin:10px 0 0">
              <p class="disp" style="margin:0;font-size:1rem">${esc(t.titel)}</p>
              <p class="klein" style="margin:2px 0 0">${esc(wann(t))} · ${esc(t.ort)}</p>
              ${t.notiz ? `<p style="margin:5px 0 0">${esc(t.notiz)}</p>` : ""}
              ${t.stand === "spaeter" ? `<p class="klein" style="margin:5px 0 0">Du kommst später.</p>` : t.stand === "kommt" ? `<p class="klein" style="margin:5px 0 0">Du kommst.</p>` : t.stand === "gastgeber" ? `<p class="klein" style="margin:5px 0 0">Dein Treff.</p>` : ""}
              <div style="margin-top:9px;display:flex;flex-wrap:wrap;gap:6px">
                ${!dabei ? `<button type="button" class="chip" data-tk-kommt="${esc(t.id)}" style="min-height:44px;margin:0">Ich komme</button>` : ""}
                ${dabei ? `<button type="button" class="chip" data-tk-auf="${esc(t.id)}" aria-expanded="${offenId === t.id}" style="min-height:44px;margin:0">Wer kommt</button>` : ""}
                ${t.stand === "kommt" ? `<button type="button" class="chip" data-tk-spaeter="${esc(t.id)}" style="min-height:44px;margin:0">Ich komme später</button>` : ""}
                ${t.stand === "kommt" || t.stand === "spaeter" ? `<button type="button" class="chip" data-tk-absage="${esc(t.id)}" style="min-height:44px;margin:0">Ich sage ab</button>` : ""}
                ${t.stand === "gastgeber" ? `<button type="button" class="chip" data-tk-loeschen="${esc(t.id)}" style="min-height:44px;margin:0">Löschen</button>` : ""}
              </div>
              ${offenId === t.id && detail ? detailHtml(t) : ""}
            </article>`;
          }
        }
        if (fehler) h += `<p class="fehler" role="alert" data-tk-fehler style="margin:8px 0 0">${esc(fehler)}</p>`;
        platz.innerHTML = h + `</section>`;
        if (!stand && ladefehler) ruhigNochmal(platz, () => { ladefehler = false; zeichnen(); laden(); });
        platz.querySelectorAll("img[data-tk-foto]").forEach((img) => {
          api.fotoLaden(img.dataset.tkFoto).then((d) => { img.src = d; img.hidden = false; }, () => { /* ohne Foto bleibt der Name */ });
        });
      };
      const detailHtml = () => {
        const wer = detail.kommen.map((k) => `<div data-tk-hund="${esc(k.konto)}" style="display:flex;gap:10px;align-items:center;padding:8px 0;border-top:1px solid var(--edge)">
            ${k.foto ? `<img data-tk-foto="${esc(k.foto)}" alt="Foto von ${esc(k.hund)}" hidden style="width:48px;height:48px;border-radius:50%;object-fit:cover">` : ""}
            <div style="flex:1;min-width:0"><b>${esc(k.hund)}</b>${k.rolle === "gastgeber" ? ` <span class="klein">hat eingeladen</span>` : k.rolle === "spaeter" ? ` <span class="klein">kommt später</span>` : ""}
              <p class="klein" style="margin:2px 0 0">${esc(hundZeile(k))}</p></div>
            ${k.ich ? "" : `<button type="button" class="chip" data-tk-person-melden="${esc(k.konto)}" style="min-height:44px;margin:0">Melden</button>
              <button type="button" class="chip" data-tk-person-blockieren="${esc(k.konto)}" style="min-height:44px;margin:0">Blockieren</button>`}</div>`).join("");
        const nachr = detail.nachrichten.map((n) => `<div data-tk-nachricht="${esc(n.id)}" style="display:flex;gap:8px;align-items:flex-start;padding:6px 0">
            <p style="margin:0;flex:1;min-width:0;overflow-wrap:anywhere">${n.art === "text" ? `<b>${esc(n.ich ? "Du" : n.hund || "Jemand")}:</b> ` : ""}${esc(nachrichtText(n))}</p>
            ${n.ich ? "" : `<button type="button" class="chip" data-tk-nachricht-melden="${esc(n.id)}" style="min-height:44px;margin:0">Melden</button>`}</div>`).join("");
        return `<div data-tk-wer style="margin-top:10px"><p class="caps" style="margin:0 0 4px">Wer kommt</p>${wer || `<p class="klein" style="margin:0">Noch niemand außer dir.</p>`}</div>
          <div data-tk-nachrichten style="margin-top:10px"><p class="caps" style="margin:0 0 4px">Nachrichten</p>${nachr || `<p class="klein" style="margin:0">Noch keine Nachricht.</p>`}
            <div class="feld" style="margin:8px 0 0"><label for="tk-text">Kurze Nachricht</label><input id="tk-text" data-tk-text maxlength="${B.TREFF_TEXT_MAX}" placeholder="z. B. Wir sind etwas später da"></div>
            <button type="button" class="btn btn-ghost" data-tk-senden style="width:100%;margin-top:6px">Senden</button>
            <p class="klein" style="margin:6px 0 0">Höchstens ${B.TREFF_TEXT_MAX} Zeichen. Nachrichten lassen sich melden.</p></div>`;
      };
      async function laden() {
        try { stand = await api.treffLesen(); ladefehler = false; }
        catch (e) { if (!stand) ladefehler = true; else fehler = fehlerText(e); }
        if (offenId && stand && stand.tabelle && !stand.liste.some((t) => t.id === offenId && t.stand)) { offenId = null; detail = null; }
        if (offenId) await detailLaden(offenId);
        zeichnen();
      }
      async function detailLaden(id) {
        try { detail = { kommen: await api.treffTeilnehmende(id), nachrichten: await api.treffNachrichten(id) }; }
        catch (e) { detail = null; offenId = null; fehler = fehlerText(e); }
      }
      const tun = async (f, satz) => {
        if (laeuft) return;
        laeuft = true; fehler = "";
        try { await f(); if (satz) hinweis(satz); } catch (e) { fehler = fehlerText(e); }
        laeuft = false;
        await laden();
      };
      platz.addEventListener("click", async (ev) => {
        const b = ev.target.closest("button"); if (!b || b.disabled || laeuft) return;
        const d = b.dataset;
        if ("tkAnlegen" in d) return anlegenDialog(() => laden());
        if (d.tkKommt) return tun(() => api.treffZusage(d.tkKommt, "kommt"), "Du kommst. Jetzt siehst du, wer noch kommt.");
        if (d.tkSpaeter) return tun(() => api.treffZusage(d.tkSpaeter, "spaeter"), "Die anderen sehen, dass du später kommst.");
        if (d.tkAbsage) return tun(async () => { await api.treffZusage(d.tkAbsage, "abgesagt"); if (offenId === d.tkAbsage) { offenId = null; detail = null; } }, "Abgesagt. Die anderen sehen, dass du nicht kommst.");
        if (d.tkLoeschen) {
          if (typeof confirm === "function" && !confirm("Diesen Treff löschen? Zusagen und Nachrichten gehen mit.")) return;
          return tun(() => api.treffLoeschen(d.tkLoeschen), "Treff gelöscht.");
        }
        if (d.tkAuf) {
          if (offenId === d.tkAuf) { offenId = null; detail = null; zeichnen(); return; }
          offenId = d.tkAuf; await detailLaden(offenId); zeichnen(); return;
        }
        if ("tkSenden" in d) {
          const feld = platz.querySelector("[data-tk-text]"), text = feld ? feld.value : "";
          return tun(() => api.treffSchreiben(offenId, text), "Gesendet.");
        }
        const person = detail && detail.kommen.find((k) => k.konto === (d.tkPersonMelden || d.tkPersonBlockieren));
        if (person && d.tkPersonMelden) return meldenDialog({ id: person.konto, name: person.hund }, () => laden());
        if (person && d.tkPersonBlockieren) return blockierenDialog({ id: person.konto, name: person.hund }, () => laden());
        const n = detail && detail.nachrichten.find((x) => x.id === d.tkNachrichtMelden);
        if (n) return nachrichtMelden(n, () => laden());
      });
      zeichnen(); laden();
    }
    return { aktiv, einsetzen, HINWEIS, FEHLT };
  })();

  // Anmeldung in einem anderen Tab (Link aus der Mail): dieser Tab lädt neu und ist dann angemeldet.
  window.addEventListener("storage", (e) => { if (e.key === B.SITZUNG_KEY && e.newValue && !api.angemeldet()) location.reload(); });
  // Nach dem Neuladen: weiter, wo der Code weitergemacht hätte (heute nur das Hundeformular).
  try {
    const w = sessionStorage.getItem(WEITER_KEY);
    if (w && api.angemeldet()) {
      sessionStorage.removeItem(WEITER_KEY);
      if (w === "hundeprofil" && typeof hundeformularNachAnmeldung === "function") setTimeout(() => { try { hundeformularNachAnmeldung(); } catch (e) { /* Knopf im Profil bleibt */ } }, 0);
    }
  } catch (e) { /* ohne Speicher tippt man noch einmal */ }
  window.ROODLE_KONTO = { uhr: UHR, karte, anmeldenDialog, profilInsKonto, meldenDialog, blockierenDialog, loeschenDialog, GRUENDE, api, nachbarn: NB, vormerkung: VORM, hunde: HUNDE, orte: ORTE, runden: RUNDEN, gassi: GASSI, treffs: TREFFS };

  // app.js startet ohne echte Wartezeit: sein erster Render kann stehen, bevor diese Datei läuft. Steht das Profil schon
  // ohne Konto-Karte da, wird es einmal neu gezeichnet, damit die Karte erscheint.
  try {
    if (typeof S !== "undefined" && S && S.profil && S.tab === "profil" && !document.getElementById("konto-karte")
        && document.querySelector('nav.leiste .n.an[data-tab="profil"]') && typeof wechsle === "function") wechsle("profil");
  } catch (e) { /* die Karte erscheint dann beim nächsten Besuch des Profils */ }
  // Dasselbe für Entdecken, Matches und Chats: wer schon angemeldet ist, sieht dort ab jetzt die Serverdaten; wer nicht
  // angemeldet ist, sieht den leeren Reiter neu, jetzt mit dem Satz, dass es mit einem Konto schon geht.
  // Die Leiste beim Start einmal mit Anmeldung rechnen: app.js kannte sie beim ersten Render noch nicht (Prüfadresse außerhalb der Startstadt).
  leisteNeu();
  try {
    if (NB.aktiv()) { NB.start(); HUNDE.abgleichen(); }
    else if (typeof S !== "undefined" && S && ["entdecken", "matches", "chats"].includes(S.tab) && document.querySelector("main [data-leer]")
      && typeof wechsle === "function") wechsle(S.tab);
  } catch (e) { /* dann beim nächsten Reiterwechsel */ }
  // Und die Community: Wer angemeldet ist, bekommt dort den Vormerk-Knopf im Konto statt des Links zur Seite.
  vormerkNeuZeigen();
})();
