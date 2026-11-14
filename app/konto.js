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
  try { api = B.erzeuge({ url: K.url, anonKey: K.anonKey, pruefAdresse: K.pruefAdresse, fotoPruefung: fotoPruefungAn }); } catch (e) { return; }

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
  const ruhig = (attr) => `<div class="ruhig" role="status" ${attr}><p>Gerade klappt die Verbindung nicht. Versuch es gleich noch einmal. <span data-kontakt>${esc(kontakt())}</span></p><button type="button" class="chip" data-nochmal style="min-height:44px;margin:6px 0 0">Nochmal versuchen</button></div>`;
  const ruhigNochmal = (wurzel, nochmal) => {
    const b = wurzel.querySelector("[data-nochmal]"); if (!b) return;
    b.onclick = () => { if (b.disabled) return; b.disabled = true; nochmal(); };
  };
  const FEHLERZEILE =`<p class="fehler" id="ko-fehler" role="alert" style="display:none"></p>`;

  // ---------- Konto-Karte im Profil ----------
  function zeichne(k) {
    const nutzer = api.angemeldet() ? api.nutzer() : null;
    const offline = api.status() === "offline";
    k.innerHTML = `<p class="caps" style="margin-bottom:2px">Konto</p>
      ${nutzer
        ? `<p class="klein" style="margin:0 0 6px">Angemeldet als ${esc(nutzer.email)}</p>
           ${offline ? `<p class="klein" role="status" style="margin:0 0 6px">Offline: Änderungen am Konto gehen erst wieder mit Netz.</p>` : ""}
           <p class="klein" style="margin:0 0 6px">Entdecken, Matches und Chats laufen jetzt über dein Konto. Andere siehst du dort, sobald dein Profil im Konto liegt und genug Nachbarn aus deiner Stadt dabei sind.</p>
           <p class="klein" data-ko-veraltet role="status" style="margin:0 0 6px" hidden>Dein Profil auf diesem Gerät ist neuer als im Konto. Andere sehen noch den älteren Stand, bis du es neu übernimmst.</p>${fotoPruefungAn() ? `<p class="klein" data-ko-foto-pruefung role="status" style="margin:0 0 6px" hidden>Wird geprüft: Dein neues Foto siehst du schon. Andere sehen es erst, wenn es freigegeben ist.</p>` : ""}
           <div data-ko-pause style="margin:0 0 6px;padding:6px 0 10px;border-bottom:1px solid var(--edge)">
             <label class="klein" style="display:flex;gap:9px;align-items:flex-start;margin:0;cursor:pointer"><input type="checkbox" role="switch" id="ko-pause" disabled style="margin-top:3px;flex:none"><span><b>Für andere unsichtbar</b><br>Eine Pause, ohne das Konto zu löschen: Andere sehen dich dann nicht unter Entdecken. Deine Matches und Chats bleiben, wie sie sind.</span></label>
             <p class="klein" data-ko-pause-satz role="status" style="margin:4px 0 0 27px" hidden></p>
           </div>
           ${zeile("uebernehmen", "Profil ins Konto übernehmen", "Dein Profil und Hundefoto von diesem Gerät")}
           ${zeile("holen", "Profil aus dem Konto holen", "Ersetzt das Profil auf diesem Gerät")}
           ${zeile("blockierte", "Blockiert", "Wen du blockiert hast, wieder freigeben")}
           ${zeile("abmelden", "Abmelden", "Dein Profil auf diesem Gerät bleibt")}
           ${zeile("zugang", "Zugang", "Passwort und E-Mail-Adresse ändern")}
           ${zeile("daten", "Meine Daten herunterladen", "Alles, was im Konto über dich liegt, als lesbare Datei")}
           ${zeile("loeschen", "Konto löschen", "Profil, Fotos, Matches und Nachrichten endgültig entfernen")}`
        : `${api.abgelaufen() ? `<p class="klein" role="status" data-ko-abgelaufen style="margin:0 0 8px">Deine Anmeldung ist abgelaufen. Melde dich neu an, dann geht es weiter, wo du warst.</p>` : ""}
           <p class="klein" style="margin:0 0 8px">Mit einem Konto bleibt dein Profil erhalten, und du holst es auf ein anderes Gerät. Dazu laufen Entdecken, Matches und Chats über das Konto: Sind genug Nachbarn aus deiner Stadt dabei, kannst du anderen Hunden einen Wuff schicken und schreibst nach einem Match. Mit Konto liegen dein Profil, die Daten deines Hundes, Matches und Chats auf dem Server, damit ihr euch finden und schreiben könnt. Deine Gassirunden bleiben auf deinem Gerät. Ohne Passwort: roodle schickt dir eine Mail mit Link und Code.</p>
           <button type="button" class="btn btn-sun" data-ko="anmelden">Anmelden</button>`}`;
    if (nutzer && !offline) veraltetZeigen(k);
    if (nutzer && !offline && fotoPruefungAn()) fotoPruefungZeigen(k);
    if (nutzer) pauseZeigen(k, offline);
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

  function karte() {
    const k = el(`<section class="card" id="konto-karte" style="padding:12px 16px;margin-top:13px" aria-label="Konto"></section>`);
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
  function anmeldenDialog() {
    let mail = "";
    const o = blatt("Anmelden", `
      <div id="ko-schritt1">
        <p class="klein" style="margin:0 0 10px">Ohne Passwort: roodle schickt dir eine Mail mit einem Link und einem Code. Link und Code gelten ${esc(B.ANMELDE_GUELTIG || "kurze Zeit")} und nur einmal.</p>
        <div class="feld" style="margin-bottom:0"><label for="ko-mail">Deine Mail-Adresse</label>
          <input id="ko-mail" type="email" autocomplete="email" inputmode="email" autocapitalize="none" placeholder="deine@mail.de"></div>
        <label class="klein" style="display:flex;gap:9px;align-items:flex-start;margin:12px 0 0;cursor:pointer">
          <input type="checkbox" id="ko-bedingungen" style="margin-top:3px;flex:none">
          <span>Ich bin mindestens 18 und nehme die <button type="button" id="ko-bedingungen-lesen" style="background:none;border:0;padding:0;font:inherit;color:inherit;text-decoration:underline;cursor:pointer">Nutzungsbedingungen</button> an: kein anstößiger Inhalt, keine Belästigung, wer dagegen verstößt, wird gesperrt.</span>
        </label>
      </div>
      <div id="ko-schritt2" style="display:none">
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
      <p class="klein" style="margin:10px 0 0"><button type="button" id="ko-vergessen" style="background:none;border:0;padding:0;font:inherit;color:inherit;text-decoration:underline;cursor:pointer">Passwort vergessen</button></p>
      <div class="aktionen"><button type="button" class="btn btn-ghost" id="ko-zu">Abbrechen</button><button type="button" class="btn btn-sun" id="ko-weiter">Link senden</button></div>`);
    const weiter = o.querySelector("#ko-weiter");
    o.querySelector("#ko-zu").onclick = () => o.remove();
    // Passwort vergessen: immer derselbe Satz, ob die Adresse ein Konto hat oder nicht. Nur ohne Verbindung steht etwas anderes.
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
      weiter.textContent = "Link senden"; feld.focus();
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
            weiter.textContent = "Anmelden"; feld.focus();
            weiter.disabled = false; return;
          }
          await api.linkAnfordern(mail, istApp ? undefined : location.origin + location.pathname);
          schritt = 2;
          o.querySelector("#ko-schritt1").style.display = "none";
          o.querySelector("#ko-schritt2").style.display = "";
          o.querySelector("#ko-gesendet").textContent = `Wir haben eine Mail an ${mail.trim()} geschickt. ${istApp ? "Gib den Code aus der Mail hier ein." : "Tipp dort auf den Link, oder gib hier den Code ein."}`;
          erneutZeile.style.display = ""; erneutSatz.textContent = ""; erneutStarten();
          weiter.textContent = "Anmelden";
          o.querySelector("#ko-code").focus();
        } else {
          const nutzer = pruef ? await api.passwortAnmelden(mail, o.querySelector("#ko-code").value)
            : await api.codePruefen(mail, o.querySelector("#ko-code").value);
          erneutAnhalten(); o.remove(); hinweis(`Angemeldet als ${nutzer.email}.`); neuzeichnen();
          NB.start(); vormerkNeuZeigen(); profilAnbieten(); HUNDE.abgleichen();
        }
      } catch (e) { meldung(o, fehlerText(e)); }
      weiter.disabled = false;
    };
  }
  // Die Nutzungsbedingungen aus www/nutzungsbedingungen.js, als Blatt über dem Anmelden-Dialog.
  function bedingungenBlatt() {
    const b = window.ROODLE_BEDINGUNGEN;
    if (!b || !Array.isArray(b.absaetze)) { hinweis("Die Nutzungsbedingungen fehlen in dieser Fassung."); return; }
    const o = blatt("Nutzungsbedingungen", `<div data-bedingungen style="max-height:60vh;overflow:auto">
      <p class="klein" style="margin:0 0 8px">Stand ${esc(b.stand)}</p>
      ${b.absaetze.map(([t, x]) => `<h3 style="margin:10px 0 3px;font-size:0.9375rem">${esc(t)}</h3><p class="klein" style="margin:0">${esc(x)}</p>`).join("")}
    </div>
    <div class="aktionen"><button type="button" class="btn btn-sun" id="ko-bed-zu">Schließen</button></div>`);
    o.querySelector("#ko-bed-zu").onclick = () => o.remove();
  }
  // Nach dem ersten Anmelden: gibt es noch kein Profil im Konto, aber eines auf dem Gerät, fragt die App, ob es übernommen wird.
  async function profilAnbieten() {
    try {
      if (typeof S === "undefined" || !S.profil) return;
      const r = await api.eigenesProfil();
      if (!r.daten) uebernehmenDialog();
    } catch (e) { /* offline oder Fehler: der Weg bleibt über die Zeile im Profil offen */ }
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

  async function abmelden() {
    await api.abmelden();
    NB.ende(); vormerkNeuZeigen(); neuzeichnen(); hinweis("Abgemeldet. Dein Profil auf diesem Gerät bleibt.");
  }

  // ---------- Zugang: Passwort und E-Mail ändern ----------
  // Zwei getrennte Formulare mit je dem aktuellen Passwort. Fehler und Erfolg stehen am Formular, nicht als Popup. Nach jedem
  // Versuch sind die Passwortfelder leer; die Adresse bleibt stehen. Die neue Adresse gilt erst nach dem Klick auf den Link in der Mail.
  function zugangDialog() {
    const feld = (id, label, art, auto) => `<div class="feld" style="margin-bottom:8px"><label for="${id}">${label}</label>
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
  function loeschenDialog() {
    const o = blatt("Konto löschen", `
      <p class="klein" style="margin:0 0 10px">Das löscht dein Konto bei roodle endgültig: Profil, Fotos, Wuffs, Matches und alle Nachrichten. Andere sehen dich dann nicht mehr. Das lässt sich nicht rückgängig machen.</p>
      <label class="klein" style="display:flex;gap:8px;align-items:flex-start;margin:0 0 10px"><input type="checkbox" id="ko-lokal" style="margin-top:3px"><span>Auch löschen, was auf diesem Gerät gespeichert ist (Profil, Rückschau, Runden). Ohne Haken bleibt es hier.</span></label>
      ${FEHLERZEILE}
      <div class="aktionen"><button type="button" class="btn btn-sun" id="ko-zu">Behalten</button><button type="button" class="btn btn-ghost" id="ko-ja">Konto endgültig löschen</button></div>`);
    o.querySelector("#ko-zu").onclick = () => o.remove();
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
  // person: { id, name }. danach(): wird nach dem Erfolg gerufen, damit die Ansicht die Person entfernen kann.
  // nachricht: { id, text } meldet eine einzelne empfangene Chat-Nachricht (schema-020) statt der Person; dann ohne Blockieren.
  function meldenDialog(person, danach, nachricht) {
    if (nachricht) return nachrichtMeldenDialog(person, nachricht);
    const name = esc(person.name || "diese Person");
    const o = blatt("Melden", `
      <p class="klein" style="margin:0 0 8px">Was ist mit ${name}? Die Meldung sieht nur das roodle-Team, ${name} erfährt nichts davon.</p>
      <div role="radiogroup" aria-label="Grund der Meldung">${GRUENDE.map(([w, t], i) =>
        `<label style="display:flex;gap:8px;align-items:center;padding:6px 0"><input type="radio" name="ko-grund" value="${w}"${i === 0 ? " checked" : ""}><span>${esc(t)}</span></label>`).join("")}</div>
      <textarea id="ko-text" maxlength="1000" placeholder="Was ist passiert? (freiwillig)" aria-label="Was ist passiert, freiwillig" style="width:100%;height:80px;margin-top:6px;font-size:1rem"></textarea>
      ${FEHLERZEILE}
      <div class="aktionen"><button type="button" class="btn btn-ghost" id="ko-zu">Abbrechen</button><button type="button" class="btn btn-sun" id="ko-ja">Melden</button></div>`);
    o.querySelector("#ko-zu").onclick = () => o.remove();
    const ja = o.querySelector("#ko-ja");
    ja.onclick = async () => {
      ja.disabled = true; meldung(o, "");
      try {
        // person.dw: ein Dogwalker-Gespräch (schema-016) hat eigene Tabellen; sonst der Weg der Playmatches.
        await (person.dw ? api.dogwalkerMelden : api.melden)(person.id, o.querySelector('input[name="ko-grund"]:checked').value, o.querySelector("#ko-text").value);
        o.remove();
        const o2 = blatt("Danke", `<p class="klein" style="margin:0 0 10px">Die Meldung ist beim roodle-Team angekommen. Willst du ${name} auch blockieren?</p>
          <div class="aktionen"><button type="button" class="btn btn-ghost" id="ko-fertig">Nur melden</button><button type="button" class="btn btn-sun" id="ko-block">Auch blockieren</button></div>`);
        o2.querySelector("#ko-fertig").onclick = () => { o2.remove(); if (danach) danach("gemeldet"); };
        o2.querySelector("#ko-block").onclick = () => { o2.remove(); blockierenDialog(person, danach); };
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
      <div role="radiogroup" aria-label="Grund der Meldung">${GRUENDE.map(([w, t], i) =>
        `<label style="display:flex;gap:8px;align-items:center;padding:6px 0"><input type="radio" name="ko-grund" value="${w}"${i === 0 ? " checked" : ""}><span>${esc(t)}</span></label>`).join("")}</div>
      <textarea id="ko-text" maxlength="1000" placeholder="Was ist passiert? (freiwillig)" aria-label="Was ist passiert, freiwillig" style="width:100%;height:80px;margin-top:6px;font-size:1rem"></textarea>
      ${FEHLERZEILE}
      <div class="aktionen"><button type="button" class="btn btn-ghost" id="ko-zu">Abbrechen</button><button type="button" class="btn btn-sun" id="ko-ja" data-nm-ja>Melden</button></div>`);
    o.querySelector("#ko-zu").onclick = () => o.remove();
    const ja = o.querySelector("#ko-ja");
    ja.onclick = async () => {
      if (ja.disabled) return;
      ja.disabled = true; meldung(o, "");
      try {
        const r = await api.nachrichtMelden(person.id, nachricht.id, nachricht.text, o.querySelector('input[name="ko-grund"]:checked').value, o.querySelector("#ko-text").value);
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
  function blockierenDialog(person, danach) {
    const name = esc(person.name || "diese Person");
    const o = blatt("Blockieren", `
      <p class="klein" style="margin:0 0 10px">${name} sieht dich dann nicht mehr, ihr könnt euch nicht schreiben, und ein Match mit ${name} verschwindet bei euch beiden. ${person.dw ? "Aufheben lässt sich das in dieser Version noch nicht." : "Aufheben kannst du das im Profil unter Konto, Blockiert."}</p>
      ${FEHLERZEILE}
      <div class="aktionen"><button type="button" class="btn btn-ghost" id="ko-zu">Abbrechen</button><button type="button" class="btn btn-sun" id="ko-ja">Blockieren</button></div>`);
    o.querySelector("#ko-zu").onclick = () => o.remove();
    const ja = o.querySelector("#ko-ja");
    ja.onclick = async () => {
      ja.disabled = true; meldung(o, "");
      try { await (person.dw ? api.dogwalkerBlockieren(person.id) : api.blockieren(person.id, person.name)); o.remove(); hinweis(`${person.name || "Die Person"} ist blockiert.`); if (danach) danach("blockiert"); }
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
  // Offline zeigen Matches und Chats den letzten Stand mit Uhrzeit, Entdecken zeigt dann nichts. Was nicht ankam, steht als
  // „nicht gesendet“ da und geht erst mit einem Tipp auf „Nochmal senden“ hinaus, nie von selbst.
  // Fairness: die Reihenfolge rechnet passung() aus app.js (Größe, Energie, Spiel, Verträglichkeit, Alter, Nähe, Zeiten).
  const NB = (() => {
    const z = { matches: [], matchesStand: null, verlauf: {}, gruesse: {}, wuffs: 0, deck: null, chat: null, ausstehend: {}, live: null, zeichnung: 0 };
    let lokalNr = 0;
    let hinweisChat = null;   // in welchem geöffneten Chat der einmalige Hinweis zum Melden gerade steht (bis zum nächsten Öffnen)
    const main = () => document.querySelector("main");
    const kopf = (t) => { const k = document.getElementById("kopfrechts"); if (k) { k.textContent = t || ""; k.title = ""; } };
    const ich = () => (api.nutzer() || {}).id;
    const aktiv = () => api.angemeldet() && typeof S !== "undefined" && !!S.profil;
    const uhr = (iso) => {
      const d = new Date(iso); if (!Number.isFinite(d.getTime())) return "";
      const hm = d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
      return d.toDateString() === new Date().toDateString() ? `heute ${hm}` : `${d.getDate()}.${d.getMonth() + 1}., ${hm}`;
    };
    const offlineZeile = (stand) => `<p class="klein" role="status" data-nb-offline style="margin:0 0 10px">Offline. Das ist der Stand von ${esc(uhr(stand))}. Neues kommt, sobald wieder Netz da ist.</p>`;
    const knopf = (id, t, art) => `<button type="button" class="btn ${art || "btn-sun"}" id="${id}" style="width:100%;margin-top:12px">${esc(t)}</button>`;
    const karteLeer = (kopfText, text, extra) => el(`<div class="card deck-leer" data-nb-leer><p class="gross">${esc(kopfText)}</p><p>${esc(text)}</p>${extra || ""}</div>`);
    // Ein Profil vom Server im Format, das passung() und paarName() aus app.js kennen. Das Alter des Menschen steht nur da,
    // wenn er es zeigen will; Geschlecht und Kastriert schärfen nur die Hinweise, nie die Zahl (Fairness-Gesetz).
    function nachbar(zeile) {
      const p = B.zeileZuProfil(zeile);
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
    const abgelaufen = () => !!api.abgelaufen() && !api.angemeldet() && typeof S !== "undefined" && !!S.profil;
    function ablaufKarte() {
      const k = karteLeer("Deine Anmeldung ist abgelaufen.", "Melde dich neu an, dann geht es hier weiter. Was du in einem Chat angefangen hast, bleibt auf diesem Gerät.",
        (kontakt() ? `<p class="klein">${esc(kontakt())}</p>` : "") + knopf("nb-neu-anmelden", "Neu anmelden") + knopf("nb-ohne-konto", "Ohne Konto weiter", "btn-ghost"));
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
      Object.entries(z.ausstehend).forEach(([mid, l]) => (l || []).forEach((a) => { const schon = entwurf(mid).trim(); entwurfSetzen(mid, schon ? `${schon} ${a.text}` : a.text); }));
      Object.assign(z, { matches: [], matchesStand: null, verlauf: {}, gruesse: {}, wuffs: 0, deck: null, ausstehend: {}, zeichnung: z.zeichnung + 1 });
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

    async function matchesLaden() {
      const r = await api.matches();
      z.matches = r.daten || []; z.matchesStand = r.offline ? r.stand : null;
      await Promise.all(z.matches.map(async (m) => {
        try { const v = await api.nachrichten(m.id); z.verlauf[m.id] = { liste: v.daten || [], stand: v.offline ? v.stand : null }; }
        catch (e) { if (!z.verlauf[m.id]) z.verlauf[m.id] = { liste: [], stand: null, fehler: true }; }
        // Der Gruß vom Wuff (schema-010): fehlt er oder kommt er nicht an, bleibt der letzte Stand dieser Seite, sonst nichts.
        try { z.gruesse[m.id] = await api.matchGruesse(m.id); } catch (e) { if (!z.gruesse[m.id]) z.gruesse[m.id] = []; }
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
      kopf(`noch ${stand.rest} Wischer`);
      if (stand.rest <= 0) {
        m.innerHTML = "";
        const k = karteLeer("Genug geschnüffelt für heute.", "25 am Tag sind unsere Grenze, echte Treffen schlagen endloses Wischen. Morgen geht es weiter.", knopf("cap-community", "Zur Community"));
        m.appendChild(k); k.querySelector("#cap-community").onclick = () => { S.cReiter = "runden"; wechsle("community"); };
        return;
      }
      if (!z.deck || neuLaden || z.deck.stadt !== S.stadt || !z.deck.liste.length) {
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
          z.deck = { stadt: S.stadt, offen: r.offen, liste: r.profile.map(nachbar).map(mitPassung).sort((a, b) => b.score - a.score) };
        } catch (e) {
          if (nr !== z.zeichnung) return;
          m.innerHTML = ""; m.appendChild(fehlerKarte(e, () => deck(true)));
          return;
        }
      }
      if (nr !== z.zeichnung) return;
      m.innerHTML = "";
      if (!z.deck.offen) {
        kopf("");
        m.appendChild(karteLeer(`${stadtName()} ist noch nicht offen.`, `Nachbarn sehen sich hier erst, wenn genug Menschen aus deiner Stadt dabei sind. Bis dahin sieht niemand dein Profil, und du siehst niemanden. Eine Zahl nennt ${MARKE} bewusst nicht.`));
        return;
      }
      const k = z.deck.liste[0];
      if (!k) {
        kopf("");
        const schon = api.uebersprungen().length;
        const leer = karteLeer(`Gerade niemand Neues in ${stadtName()}.`, `Alle, die ${MARKE} dir zeigen kann, hast du gesehen. Schau später wieder rein.`,
          schon ? knopf("nb-wieder", "Übersprungene nochmal ansehen", "btn-ghost") : "");
        m.appendChild(leer);
        if (schon) leer.querySelector("#nb-wieder").onclick = () => { api.uebersprungenLeeren(); deck(true); };
        return;
      }
      const hin = k.gruende.filter((g) => g.startsWith("Hinweis"));
      const stapel = el(`<div class="stack"></div>`);
      const karte = el(`<article class="swipe" data-nb-karte="${esc(k.id)}">
        <div class="foto ohne-bild">${k.fotoPfad ? `<span data-nb-foto="${esc(k.fotoPfad)}" data-alt="${esc(k.hund)}"></span>` : ""}<div class="leer">${k.fotoPfad ? "Foto lädt" : "Kein Foto"}</div>
          <div class="badge">${k.score} % Passung</div>
          <div class="unten">${hin.length ? `<span class="karten-hinweis">${esc(hinweisKurz(hin[0]))}</span>` : ""}<h2 class="disp">${esc(paarName(k))}</h2>
            <p>${esc(k.rasse)}${k.rasse ? " · " : ""}${esc(L(GROESSEN, k.groesse))} · ${esc(k.viertel)}${esc(fmtKm(distanzKm(S.profil.viertel, k.viertel)))}</p></div>
          <button type="button" class="details-auf" data-nb-details aria-haspopup="dialog" aria-label="Mehr über ${esc(k.hund)}"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg></button>
        </div></article>`);
      stapel.appendChild(karte); m.appendChild(stapel);
      document.body.classList.add("deck-fest");
      m.appendChild(el(`<div class="aktionen"><button class="btn btn-ghost" id="a-nein">Weiterschnüffeln</button><button class="btn btn-sun" id="a-ja">Wuff!</button></div>`));
      m.appendChild(el(`<div class="nb-sicher" style="display:flex;justify-content:center;gap:18px;flex:none;margin-top:6px">
        <button type="button" class="chip" data-nb-melden>Melden</button><button type="button" class="chip" data-nb-blockieren>Blockieren</button></div>`));
      fotoEinsetzen(karte);
      const erledigt = () => { if (karte.dataset.erledigt) return true; karte.dataset.erledigt = "1"; return false; };
      m.querySelector("#a-nein").onclick = () => { if (!erledigt()) weiter(k); };
      m.querySelector("#a-ja").onclick = () => { if (!erledigt()) wuff(k, karte); };
      karte.querySelector("[data-nb-details]").onclick = (e) => { e.stopPropagation(); details(k, karte); };
      const person = { id: k.id, name: k.halter ? `${k.halter} mit ${k.hund}` : k.hund };
      // Wer gemeldet oder blockiert ist, verschwindet aus diesem Stapel.
      const raus = () => { z.deck.liste = z.deck.liste.filter((x) => x.id !== k.id); deck(); };
      m.querySelector("[data-nb-melden]").onclick = () => meldenDialog(person, raus);
      m.querySelector("[data-nb-blockieren]").onclick = () => blockierenDialog(person, raus);
      wischGeste(karte, (rechts) => { if (erledigt()) return; rechts ? wuff(k, karte) : weiter(k); });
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
    function zaehlen() { S.wischZahl++; sichern(); }
    function weiter(k) {
      try { api.ueberspringen(k.id); } catch (e) { /* abgemeldet: dann zählt es nur für diesen Besuch */ }
      z.deck.liste = z.deck.liste.filter((x) => x.id !== k.id);
      zaehlen(); deck();
    }
    // Der Gruß beim Wuff (schema-010, freiwillig, höchstens 140 Zeichen). Das Blatt öffnet nur, wenn die Datenbank die Spalte kennt;
    // sonst geht der Wuff wie bisher sofort hinaus. Es gibt keinen Zwang, keinen Vorschlagstext und keine Zahl in Rot: der Zähler
    // ist eine ruhige Zeile unter dem Feld, und das Feld nimmt nach 140 Zeichen einfach nichts mehr an.
    // Antwort: der Gruß (leer heißt ohne) oder null, wenn jemand abbricht (Knopf, Escape, Tipp daneben).
    function grussDialog(k) {
      return new Promise((fertig) => {
        const max = B.GRUSS_MAX;
        const o = blatt(`Wuff an ${k.hund}`, `
          <p class="klein" style="margin:0 0 8px">Wenn du magst, schick einen kurzen Gruß mit. ${esc(k.halter || "Die andere Seite")} sieht ihn erst, wenn ihr beide gewufft habt. Du kannst auch ohne Gruß wuffen.</p>
          <label class="klein" for="wg-text" style="display:block;margin:0 0 3px">Gruß (freiwillig)</label>
          <textarea id="wg-text" maxlength="${max}" rows="3" style="width:100%;box-sizing:border-box;font:inherit;padding:10px;border-radius:12px;border:1px solid var(--edge)"></textarea>
          <p class="klein" id="wg-zahl" style="margin:3px 0 0;text-align:right">0 von ${max}</p>
          <div class="aktionen"><button type="button" class="btn btn-ghost" id="wg-zu">Abbrechen</button><button type="button" class="btn btn-sun" id="wg-senden">Wuff senden</button></div>`);
        let offen = true;
        const zu = o.remove.bind(o);
        o.remove = () => { zu(); if (offen) { offen = false; fertig(null); } };
        const feld = o.querySelector("#wg-text"), zahl = o.querySelector("#wg-zahl");
        feld.addEventListener("input", () => { zahl.textContent = `${feld.value.length} von ${max}`; });
        o.querySelector("#wg-zu").onclick = () => o.remove();
        o.querySelector("#wg-senden").onclick = () => {
          if (!offen) return;
          const g = B.grussBereinigt(feld.value);   // das Feld hält schon die 140; hier fallen nur Umbrüche und Ränder weg
          offen = false; zu(); fertig(g);
        };
      });
    }
    async function wuff(k, karte, gruss) {
      let g = gruss;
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
        zaehlen();
        if (r.match) { await matchesLaden().catch(() => {}); matchFenster(k, r.match); }
        else { deck(); statusBand(`Euer Wuff an ${k.hund} ist raus. ${k.halter || "Die andere Seite"} entscheidet selbst; wenn es beidseitig ist, steht ihr unter Matches.`); }
      } catch (e) {
        // Nicht gesendet: die Karte bleibt, kein Wischer ist verbraucht, nichts wird später still nachgeschickt.
        if (karte) { karte.dataset.erledigt = ""; karte.style.transform = ""; }
        if (abgelaufen()) return;   // die Meldung mit „Neu anmelden“ steht schon da (ablaufBemerkt)
        if (typeof statusBandMitZurueck === "function") statusBandMitZurueck(`Wuff nicht gesendet. ${fehlerText(e)}`, "Nochmal senden", () => { if (karte && !karte.dataset.erledigt) { karte.dataset.erledigt = "1"; wuff(k, karte, g); } });
        else hinweis(`Wuff nicht gesendet. ${fehlerText(e)}`);
      }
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
        <p class="klein" style="margin-top:10px">Ein echter Mensch aus deiner Stadt. Melden und Blockieren stehen unter der Karte.</p></div>
        <div class="aktionen"><button type="button" class="btn btn-ghost" id="ko-zu">Schließen</button></div>`);
      o.querySelector("#ko-zu").onclick = () => o.remove();
    }
    function matchFenster(k, matchId) {
      const o = el(`<div class="ovl mitte"><div class="sheet" role="dialog" aria-modal="true" aria-label="Neues Match" style="text-align:center">
        ${matchKopfHtml(k)}
        <p class="klein" style="margin:4px 0 0">${esc(k.halter)} hat auch gewufft. Ab jetzt könnt ihr euch schreiben. Beim ersten Treffen: öffentlicher Ort, Hunde erst an der Leine.</p>
        ${passtKastenHtml(k)}
        <div class="aktionen"><button class="btn btn-sun" id="m-chat">Nachricht schreiben</button><button class="btn btn-ghost" id="m-weiter">Später</button></div></div></div>`);
      document.body.appendChild(o); if (typeof dialogFokus === "function") dialogFokus(o);
      const weiterwischen = () => { o.remove(); deck(); };
      o.querySelector("#m-chat").onclick = () => { o.remove(); z.chat = matchId; wechsle("chats"); };
      o.querySelector("#m-weiter").onclick = weiterwischen;
      if (typeof escFalle === "function") escFalle(o, weiterwischen);
      o.addEventListener("click", (e) => { if (e.target === o) weiterwischen(); });
    }

    // ---------- Matches ----------
    async function matches() {
      const m = main(), nr = ++z.zeichnung;
      kopf(""); document.body.classList.remove("deck-fest");
      if (ablaufZeigen(m)) return;
      if (!z.matches.length) m.innerHTML = `<div class="card deck-leer" data-nb-laedt><p class="gross">Einen Moment.</p></div>`;
      try { await matchesLaden(); z.wuffs = z.matchesStand ? z.wuffs : await api.anzahlWuffs().catch(() => z.wuffs); }
      catch (e) { if (nr === z.zeichnung) { m.innerHTML = ""; m.appendChild(fehlerKarte(e, matches)); } return; }
      if (nr !== z.zeichnung) return;
      m.innerHTML = z.matchesStand ? offlineZeile(z.matchesStand) : "";
      // Die Zahl zählt alle, die euch gewufft haben, die Matches mit. Wer es ist, zeigt sie nicht (Felix, 16.10.2026).
      if (!z.matchesStand && window.WUFF_RUHIG) m.insertAdjacentHTML("beforeend", window.WUFF_RUHIG());
      else if (!z.matchesStand && z.wuffs > 0) m.insertAdjacentHTML("beforeend", `<div class="wuff-kachel" role="status"><span class="wuff-zahl">${z.wuffs}</span>
        <span class="wuff-text"><b>${z.wuffs === 1 ? "Ein Mensch hat" : "Menschen haben"} euch gewufft</b><br><span class="klein">Die Matches mitgezählt. Wer noch offen ist, zeigt sich beim Wischen.</span></span></div>`);
      if (!z.matches.length) {
        const k = karteLeer("Noch kein Doppel-Wuff.", "Wisch unter Entdecken. Wenn beide wuffen, landet euer Match hier.", knopf("nb-entdecken", "Zum Entdecken"));
        k.querySelector("#nb-entdecken").onclick = () => wechsle("entdecken");
        m.appendChild(k);
        return;
      }
      m.insertAdjacentHTML("beforeend", `<p class="caps" style="margin-bottom:8px">Doppel-Wuff · ${z.matches.length}</p>`);
      z.matches.forEach((mt) => {
        const k = mitPassung(nachbar(mt.partner));
        const echt = k.gruende.filter((g) => !g.startsWith("Hinweis")).slice(0, 2);
        const n = (z.verlauf[mt.id] && z.verlauf[mt.id].liste.length) || 0;
        const c = el(`<section class="card" data-nb-match="${esc(mt.id)}" style="padding:14px;margin-bottom:12px">
          <div style="display:flex;align-items:center;gap:11px">
            <span ${k.fotoPfad ? `data-nb-foto="${esc(k.fotoPfad)}" ` : ""}data-stil="width:54px;height:54px;border-radius:16px;object-fit:cover;flex:none" style="width:54px;height:54px;border-radius:16px;flex:none;display:grid;place-items:center;background:var(--sun-tint)" aria-hidden="true">${PFOTE_SVG}</span>
            <div style="min-width:0"><p class="disp" style="margin:0;font-size:1.0625rem">${esc(paarName(k))}</p>
              <p class="klein" style="margin:1px 0 0">${esc(k.viertel)}${esc(fmtKm(distanzKm(S.profil.viertel, k.viertel)))} · <b style="color:var(--ink)">${k.score} % Passung</b></p></div></div>
          ${echt.length ? `<div class="grund" style="margin-top:10px"><b>Warum ihr passt:</b> ${echt.map(esc).join(" · ")}</div>` : ""}
          ${k.gruende.filter((g) => g.startsWith("Hinweis")).map((h) => `<p class="klein" style="margin:7px 0 0;color:var(--alert)">${esc(h)}</p>`).join("")}
          ${grussListe(mt.id).filter((x) => x.von !== ich()).map((x) => `<p data-nb-gruss style="margin:9px 0 0;font-size:0.875rem"><span class="klein">Gruß von ${esc(k.halter)}: </span>${esc(x.gruss)}</p>`).join("")}
          <p class="klein" style="margin:9px 0 0">${n ? `${n} ${n === 1 ? "Nachricht" : "Nachrichten"}.` : "Noch keine Nachricht. Brich das Eis."}</p>
          <button class="btn btn-sun" style="width:100%;margin-top:10px" data-nb-schreiben>${n ? "Weiterschreiben" : "Schreiben"}</button></section>`);
        c.querySelector("[data-nb-schreiben]").onclick = () => { z.chat = mt.id; wechsle("chats"); };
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
      if (z.chat && z.matches.some((x) => x.id === z.chat)) return chatEinzel(z.chat);
      z.chat = null;
      m.innerHTML = z.matchesStand ? offlineZeile(z.matchesStand) : "";
      if (!z.matches.length) {
        const k = karteLeer("Noch keine Chats.", "Geschrieben wird erst nach einem Match. Wisch unter Entdecken, sobald es beidseitig funkt, schreibt ihr hier.", knopf("leer-entdecken", "Zum Entdecken"));
        k.querySelector("#leer-entdecken").onclick = () => wechsle("entdecken");
        m.appendChild(k);
        return;
      }
      const ul = el(`<ul class="chatliste"></ul>`); m.appendChild(ul);
      const letzte = (mt) => { const l = (z.verlauf[mt.id] && z.verlauf[mt.id].liste) || []; return l.length ? l[l.length - 1].erstellt : mt.erstellt; };
      [...z.matches].sort((a, b) => (letzte(a) < letzte(b) ? 1 : -1)).forEach((mt) => {
        const k = nachbar(mt.partner), neu = ungelesen(mt.id);
        const l = (z.verlauf[mt.id] && z.verlauf[mt.id].liste) || [];
        const vorschau = l.length ? (l[l.length - 1].von === ich() ? "Du: " : "") + kurz(l[l.length - 1].text) : "Noch keine Nachricht";
        const li = el(`<li><button type="button" class="chatzeile${neu ? " neu" : ""}" data-chat-auf="${esc(mt.id)}" aria-label="Chat mit ${esc(paarName(k))}${neu ? `, ${neu} ungelesen` : ""}">
          ${k.fotoPfad ? `<span data-nb-foto="${esc(k.fotoPfad)}" data-klasse="zfoto" class="zfoto zleer" aria-hidden="true">${PFOTE_SVG}</span>` : `<span class="zfoto zleer" aria-hidden="true">${PFOTE_SVG}</span>`}
          <span class="ztext"><span class="zname">${esc(paarName(k))}</span><span class="zvorschau">${esc(vorschau)}</span></span>
          <span class="zrechts">${neu ? `<span class="zpunkt" aria-hidden="true">${neu > 9 ? "9+" : neu}</span>` : ""}</span></button></li>`);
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
      if (v.liste.length && !v.stand) { api.gelesenSetzen(mid, v.liste[v.liste.length - 1].erstellt); badges(); }
      m.innerHTML = `<div class="chatleiste"><button type="button" class="chat-zurueck" data-chats-zurueck aria-label="Zurück zur Chat-Liste"><span aria-hidden="true">‹</span> Chats</button></div>`;
      m.querySelector("[data-chats-zurueck]").onclick = () => { z.chat = null; window.scrollTo(0, 0); chats(); };
      const c = el(`<section class="card chatkarte" data-nb-chat="${esc(mid)}" style="padding:14px;margin-bottom:12px">
        <div class="chatkopf">
          <span ${k.fotoPfad ? `data-nb-foto="${esc(k.fotoPfad)}" ` : ""}data-stil="width:44px;height:44px;border-radius:50%;object-fit:cover;flex:none" style="width:44px;height:44px;border-radius:50%;flex:none;display:grid;place-items:center;background:var(--sun-tint)" aria-hidden="true">${PFOTE_SVG}</span>
          <div class="kopftext"><h2 class="disp" id="chat-titel" tabindex="-1" style="margin:0;font-size:1rem">${esc(name)}</h2></div>
          <button type="button" class="menue-auf" data-menue aria-haspopup="menu" aria-expanded="false" aria-controls="nb-menue" aria-label="Mehr zu ${esc(name)}">…</button>
          <div class="chatmenue" id="nb-menue" role="menu" hidden>
            <button type="button" role="menuitem" data-nb-treff>Treff vorschlagen</button>
            <button type="button" role="menuitem" data-nb-melden>Melden</button>
            <button type="button" role="menuitem" data-nb-nachricht-melden>Nachricht melden</button>
            <button type="button" role="menuitem" data-nb-blockieren>Blockieren</button>
            ${beendenAn() ? `<button type="button" role="menuitem" data-nb-beenden hidden>Match beenden</button>` : ""}
          </div>
        </div>
        ${stand ? offlineZeile(stand) : ""}
        <div id="nb-lauf" class="chatlauf" style="margin-top:10px"></div>
        <div data-nb-hinweis-platz></div>
        <p class="klein" style="margin:8px 0 0">Beim ersten Treffen: öffentlicher Ort, Hunde erst an der Leine, und sag jemandem, wo du bist.</p>
        <div class="eingabe"><input placeholder="Nachricht…" aria-label="Nachricht an ${esc(name)} schreiben" id="nb-feld" maxlength="2000"><button class="btn btn-sun" id="nb-senden" aria-label="An ${esc(name)} senden">Senden</button></div>
      </section>`);
      m.appendChild(c); fotoEinsetzen(c);
      hinweisChat = null;
      laufZeichnen(mid);
      const feld = c.querySelector("#nb-feld");
      // Eine angefangene Nachricht steht wieder im Feld, auch nach einer abgelaufenen Anmeldung oder einem Neuladen.
      feld.value = entwurf(mid);
      feld.addEventListener("input", () => entwurfSetzen(mid, feld.value));
      c.querySelector("#nb-senden").onclick = () => { const t = feld.value.trim(); if (!t) return; feld.value = ""; entwurfSetzen(mid, ""); senden(mid, t); };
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
      c.querySelector("[data-nb-melden]").onclick = () => { menueZu(); meldenDialog(person, danach); };
      c.querySelector("[data-nb-nachricht-melden]").onclick = () => { menueZu(); nachrichtWahl(mid, person); };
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
    // ---------- Einzelne Nachricht melden (schema-020) ----------
    // Nur empfangene Nachrichten: lang drücken (oder Rechtsklick) öffnet „Nachricht melden“, für Tastatur und Bildschirmleser steht derselbe
    // Weg im „…“-Menü (Liste der empfangenen Nachrichten). Eigene Nachrichten tragen keinen dieser Wege.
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
    const grussZeilen = (mid, k) => grussListe(mid).map((x) => `<p data-nb-gruss style="margin:0 0 8px;padding:9px 12px;border-radius:14px;background:var(--sun-tint);font-size:0.875rem"><span class="klein" style="display:block">${x.von === ich() ? "Dein Gruß" : `Gruß von ${esc(k.halter)}`}</span>${esc(x.gruss)}</p>`).join("");
    function laufZeichnen(mid) {
      const box = document.getElementById("nb-lauf"); if (!box) return;
      const mt = z.matches.find((x) => x.id === mid); if (!mt) return;
      const k = nachbar(mt.partner), l = (z.verlauf[mid] && z.verlauf[mid].liste) || [], aus = z.ausstehend[mid] || [];
      box.innerHTML = grussZeilen(mid, k) + (l.map((n) => n.von === ich()
        ? `<div class="blase von-mir"><span class="nurlesen">Du: </span>${esc(n.text)}</div>`
        : `<div class="blase von-ihm" data-nb-nachricht="${esc(n.id)}" style="-webkit-touch-callout:none;-webkit-user-select:none;user-select:none"><span class="nurlesen">${esc(k.halter)}: </span>${esc(n.text)}</div>`).join("")
        + aus.map((a) => `<div class="blase von-mir" data-nb-aus="${a.nr}" style="opacity:${a.status === "sendet" ? ".6" : "1"}"><span class="nurlesen">Du: </span>${esc(a.text)}</div>
          ${a.status === "nicht" ? `<div data-nb-aus-zeile="${a.nr}" style="text-align:right;margin:-2px 0 10px">
            <p class="klein" role="status" style="margin:0 0 6px;color:var(--alert)">Nicht gesendet. ${esc(a.grund)}</p>
            <button type="button" class="chip" style="white-space:nowrap" data-nb-nochmal="${a.nr}">Nochmal senden</button> <button type="button" class="chip" style="white-space:nowrap" data-nb-weg="${a.nr}">Verwerfen</button></div>` : ""}`).join("")
        || `<p class="klein" style="font-style:italic">Sag Hallo. ${esc(k.halter)} sieht deine Nachricht, sobald sie online ist.</p>`);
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
          platz.innerHTML = `<p class="klein" data-nb-melden-hinweis style="margin:8px 0 0">Eine empfangene Nachricht kannst du lang drücken oder über das Menü oben melden.</p>`;
          if (!S.meldenHinweisGesehen) { S.meldenHinweisGesehen = true; if (typeof sichern === "function") sichern(); }
          hinweisChat = mid;
        } else platz.innerHTML = "";
      }
      box.scrollTop = box.scrollHeight;
    }
    // Eine Nachricht geht genau dann hinaus, wenn jemand auf Senden oder „Nochmal senden“ tippt. Scheitert es, bleibt sie
    // als „nicht gesendet“ stehen, nur in diesem Fenster; nichts wird gespeichert und später still nachgeschickt.
    async function senden(mid, text, alt) {
      const a = alt || { nr: ++lokalNr, text };
      a.status = "sendet"; a.grund = "";
      if (!alt) (z.ausstehend[mid] = z.ausstehend[mid] || []).push(a);
      laufZeichnen(mid);
      try {
        const n = await api.senden(mid, text);
        z.ausstehend[mid] = (z.ausstehend[mid] || []).filter((x) => x !== a);
        const v = z.verlauf[mid] = z.verlauf[mid] || { liste: [], stand: null };
        if (n && !v.liste.some((x) => x.id === n.id)) v.liste.push(n);
        v.stand = null;
        if (n) api.gelesenSetzen(mid, n.erstellt);
      } catch (e) {
        // Abgelaufen: die Nachricht ging nicht hinaus und wird wieder ein Entwurf, der nach dem Neuanmelden im Feld steht.
        // Meist hat ablaufBemerkt sie schon übernommen; dann steht sie nicht mehr in z.ausstehend und wird nicht doppelt gemerkt.
        if (abgelaufen()) {
          if ((z.ausstehend[mid] || []).includes(a)) {
            z.ausstehend[mid] = z.ausstehend[mid].filter((x) => x !== a);
            const schon = entwurf(mid).trim();
            entwurfSetzen(mid, schon ? `${schon} ${text}` : text);
          }
          return;
        }
        a.status = "nicht";
        a.grund = e instanceof B.BackendFehler && e.art === "offline" ? "Keine Verbindung." : fehlerText(e);
        if (typeof melde === "function") melde("Nicht gesendet.");
      }
      if (z.chat === mid && S.tab === "chats") laufZeichnen(mid);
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
      o.querySelector("#tv-senden").onclick = () => {
        const ort = selOrt && selOrt.value ? selOrt.value : ortBereinigt(frei.value);
        if (!ort) return meldung(o, "Bitte nenne einen Ort.");
        const jetzt = new Date(), tag = tage[Number(selTag.value)], zeit = vorschlagZeiten(tag, jetzt).find((x) => String(x.wert) === selZeit.value);
        if (!zeit) return meldung(o, "Diese Zeit ist schon vorbei. Wähle eine spätere.");
        o.remove(); senden(mid, vorschlagText(tag, zeit, ort));
      };
    }

    // ---------- Echtzeit ----------
    // Eine Verbindung, solange jemand angemeldet ist. Neue Nachrichten und Matches kommen ohne Neuladen; nach einem Abbruch
    // holt die Ansicht den Verlauf neu, sobald die Verbindung wieder steht.
    let warWeg = false;
    function liveStarten() {
      if (z.live || !aktiv()) return;
      try { z.live = api.live(beiLive); } catch (e) { z.live = null; }
    }
    function liveStoppen() { if (z.live) { z.live.schliessen(); z.live = null; } }
    function beiLive(e) {
      if (e.art === "status") {
        if (!e.online) { warWeg = true; return; }
        if (warWeg) { warWeg = false; neuZeigen(); }
        return;
      }
      if (e.art === "nachricht") {
        const n = e.nachricht, v = z.verlauf[n.match_id];
        if (!v) { neuZeigen(); return; }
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
          if (S.tab === "matches" || (S.tab === "chats" && !z.chat)) neuZeigen();
        }, () => {});
      }
    }
    function neuZeigen() {
      if (!aktiv()) return;
      if (S.tab === "matches") matches();
      else if (S.tab === "chats") chats();
      else if (S.tab === "entdecken") deck(true);
      else matchesLaden().catch(() => {});
    }
    // Nach dem Anmelden: Verbindung auf, Zahlen holen; die geöffnete Seite zeigt ab jetzt Serverdaten.
    function start() {
      if (!aktiv()) return;
      liveStarten();
      matchesLaden().catch(() => badges());
      if (["entdecken", "matches", "chats"].includes(S.tab) && typeof wechsle === "function") wechsle(S.tab);
    }
    // Nach dem Abmelden oder Löschen: Verbindung zu, alles aus dem Speicher dieser Seite weg, die Reiter wieder leer.
    function ende() {
      liveStoppen();
      try { localStorage.removeItem(ENTWURF_KEY); } catch (x) { /* ohne Speicher gibt es auch keinen Entwurf */ }
      Object.assign(z, { matches: [], matchesStand: null, verlauf: {}, gruesse: {}, wuffs: 0, deck: null, chat: null, ausstehend: {}, zeichnung: z.zeichnung + 1 });
      badges();
      if (typeof S !== "undefined" && ["entdecken", "matches", "chats"].includes(S.tab) && typeof wechsle === "function") wechsle(S.tab);
    }
    // Von außen (Reiterwechsel, nach dem Übernehmen) wird immer frisch gefragt: Entdecken zeigt nie einen alten Stand.
    return { aktiv, abgelaufen, ablaufBemerkt, deck: () => deck(true), matches, chats, zahlen, start, ende };
  })();
  api.beiAblauf(() => { NB.ablaufBemerkt(); neuzeichnen(); });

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
    api.sitzungAusAdresse(adresse).then((ok) => { if (ok) { hinweis("Angemeldet."); neuzeichnen(); NB.start(); vormerkNeuZeigen(); profilAnbieten(); HUNDE.abgleichen(); } }, (e) => hinweis(fehlerText(e)));
  }

  // ---------- Hunde-Chat (Felix, 21.10.2026: „chatbot“) ----------
  // Im Ratgeber, nur mit Konto. app.js setzt den Platz (data-hunde-chat), hier kommt das Feld hinein. Die letzte Frage und Antwort
  // liegen nur im Speicher dieser Seite: nach Neustart ist das Feld leer. Kein Verlauf, kein Zähler, keine Erinnerung.
  const CHAT = (function () {
    let letzte = null;
    const aktiv = () => api.angemeldet();
    function einsetzen(ort, optionen) {
      const oeffne = optionen && optionen.oeffneText;
      let laeuft = false, fehler = "";
      const zeichnen = () => {
        if (!api.angemeldet()) {
          ort.innerHTML = `<p class="klein" data-chat-anmelden style="margin:0">Fragen zu den Texten stellen geht mit Konto. Anmelden kannst du im Profil.</p>`;
          return;
        }
        const e = letzte && letzte.ergebnis;
        ort.innerHTML = `<form data-chat-form style="margin:0">
            <label for="chat-frage" class="klein" style="display:block;margin-bottom:5px">Frag ${esc(typeof MARKE !== "undefined" ? MARKE : "roodle")} zu Futter und Alltag</label>
            <textarea id="chat-frage" data-chat-frage maxlength="300" rows="2" style="width:100%;box-sizing:border-box;font:inherit;padding:10px;border-radius:12px;border:1px solid var(--edge)">${esc(letzte ? letzte.frage : "")}</textarea>
            <button type="submit" class="btn btn-sun" data-chat-senden ${laeuft ? "disabled" : ""} style="width:100%;margin-top:8px">${laeuft ? "Fragt …" : "Fragen"}</button>
          </form>`
          + (fehler ? `<p class="fehler" role="alert" data-chat-fehler style="margin:8px 0 0">${esc(fehler)}</p>` : "")
          + (e ? `<div class="card" data-chat-antwort data-chat-art="${esc(e.art)}" role="status" style="padding:14px;margin-top:10px">
              <p style="margin:0;line-height:1.5">${esc(e.antwort)}</p>
              ${e.quellen.length ? `<p class="klein" style="margin:8px 0 0">Aus den Texten: ${e.quellen.map((q) => `<button type="button" class="chip" data-chat-text="${esc(q.id)}" style="min-height:44px">${esc(q.titel)}</button>`).join(" ")}</p>
              <p class="klein" style="margin:6px 0 0">Quelle: ${e.quellen.map((q) => `<a href="${esc(q.web)}" target="_blank" rel="noopener" data-chat-quelle style="color:var(--ink)">${esc(q.quelle)}</a>`).join(", ")}</p>` : ""}
              <p class="klein" style="margin:8px 0 0">${e.art === "antwort" ? "Formuliert von einer KI, nur aus den geprüften Texten. " : ""}Das ersetzt den Tierarzt nicht.</p>
            </div>` : "")
          + `<p class="klein" style="margin:8px 0 0">Deine Frage geht ohne Angaben zu dir an Anthropic, damit die Antwort entsteht, und wird nicht gespeichert. ${typeof PREMIUM_SICHTBAR !== "undefined" && PREMIUM_SICHTBAR ? "Fünf Fragen am Tag, mit roodle plus zwanzig." : "Höchstens fünf Fragen am Tag."}</p>`;
      };
      zeichnen();
      ort.onclick = (ev) => {
        const t = ev.target.closest("[data-chat-text]");
        if (t && typeof oeffne === "function") oeffne(t.getAttribute("data-chat-text"));
      };
      ort.onsubmit = async (ev) => {
        ev.preventDefault();
        if (laeuft) return;
        const feld = ort.querySelector("[data-chat-frage]");
        const frage = feld ? feld.value : "";
        laeuft = true; fehler = ""; letzte = { frage, ergebnis: null }; zeichnen();
        try { letzte.ergebnis = await api.hundeChat(frage); }
        catch (err) { fehler = err && err.art === "ungueltig" ? err.message : "Keine Antwort. " + fehlerText(err); }
        laeuft = false; zeichnen();
        const ziel = ort.querySelector(fehler ? "[data-chat-fehler]" : "[data-chat-antwort]");
        if (ziel) { ziel.setAttribute("tabindex", "-1"); ziel.focus({ preventScroll: true }); }
      };
    }
    return { aktiv, einsetzen };
  })();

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
  const ORTE = (() => {
    const aktiv = () => api.angemeldet();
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

  // ---------- Dogwalker mit Konto (schema-016) ----------
  // Nur mit DOGWALKER_KONTO_SICHTBAR in app.js (heute aus), einer Anmeldung und dem Dogwalker-Bereich der Community. Das Profil kommt von diesem
  // Gerät (Name, Alter, Stadt, ein Satz, Tage, Zeiten, Foto) und geht erst mit einem Tipp ins Konto. Menschen mit Hundeprofil sehen Dogwalker aus
  // ihrer Stadt und wuffen; ein Gespräch entsteht erst, wenn der Dogwalker zurückwufft. Keine Beispielprofile, keine Bewertung, kein Zähler.
  // Fehlt die Datei auf dem Server (404), sagt die Fläche ruhig, dass es noch nicht geht, und der lokale Weg bleibt, wie er ist.
  const DWK = (() => {
    const aktiv = () => typeof DOGWALKER_KONTO_SICHTBAR !== "undefined" && DOGWALKER_KONTO_SICHTBAR === true && api.angemeldet();
    const marke = typeof MARKE !== "undefined" ? MARKE : "roodle";
    const namenZu = (liste, schluessel) => schluessel.map((k) => (liste.find((x) => x[0] === k) || [k, k])[1]).join(", ");
    const stadt = () => (typeof stadtName === "function" ? stadtName() : "deiner Stadt");
    const zeigeFoto = (wurzel) => wurzel.querySelectorAll("[data-dwk-foto]").forEach((ort) => {
      const pfad = ort.dataset.dwkFoto; if (!pfad) return;
      api.fotoLaden(pfad).then((d) => { if (ort.isConnected) ort.innerHTML = `<img src="${esc(d)}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:50%">`; }).catch(() => {});
    });
    const rund = (pfad) => `<span data-dwk-foto="${esc(pfad || "")}" style="flex:none;width:44px;height:44px;border-radius:50%;background:var(--edge);display:inline-block"></span>`;

    function einsetzen(slot) {
      const hatHund = typeof S !== "undefined" && !!S.profil;
      const lokal = typeof S !== "undefined" ? S.dogwalker : null;
      const lauf = { funktion: null, mein: null, liste: [], anfragen: [], fehler: "", status: "", laeuft: false };
      slot.setAttribute("data-dwk", "");
      const zeichnen = () => {
        let h = `<h2 class="caps" style="margin:0 0 4px">Dogwalker, mit Konto</h2>`;
        if (lauf.funktion === false) {
          h += `<p class="klein" data-dwk-nicht style="margin:0">Das geht noch nicht. Es schaltet sich frei, sobald die Datenbank dafür vorbereitet ist.</p>`;
        } else if (lauf.funktion === null) {
          h += `<p class="klein" style="margin:0">Wird geladen …</p>`;
        } else {
          if (lokal) {
            h += `<div class="card" data-dwk-profil style="padding:12px;margin:0 0 8px"><p style="margin:0;font-size:0.9375rem"><b>Dein Dogwalker-Profil im Konto</b></p>
              <p class="klein" style="margin:3px 0 0">${lauf.mein
                ? `Gespeichert: ${esc(lauf.mein.name)}, ${esc(lauf.mein.bio)}. Menschen mit Hund aus ${esc(stadt())} sehen Name, Foto, Satz und Zeiten, nie deine Adresse.`
                : `Noch nicht im Konto. Mit dem Tipp unten sehen Menschen mit Hund aus ${esc(stadt())} Name, Foto, Satz und Zeiten.`}</p>
              <button type="button" class="btn btn-sun" data-dwk-speichern style="width:100%;margin-top:8px;min-height:44px" ${lauf.laeuft ? "disabled" : ""}>${lauf.mein ? "Mit dem Gerät abgleichen" : "Ins Konto übernehmen"}</button>
              ${lauf.mein ? `<button type="button" class="btn btn-ghost" data-dwk-loeschen style="width:100%;margin-top:8px;min-height:44px" ${lauf.laeuft ? "disabled" : ""}>Aus dem Konto entfernen</button>` : ""}</div>`;
          } else if (!hatHund) {
            h += `<p class="klein" style="margin:0 0 8px">Leg unter Profil ein Dogwalker-Profil an, dann kannst du es ins Konto übernehmen.</p>`;
          }
          if (lauf.mein && lauf.anfragen.length) {
            h += `<p class="caps" style="margin:10px 0 3px">Diese Menschen möchten dich kennenlernen</p>`;
            for (const a of lauf.anfragen) {
              h += `<div class="card" data-dwk-anfrage style="padding:12px;margin:0 0 8px;display:flex;gap:10px;align-items:center">${rund(a.foto)}
                <span style="flex:1;min-width:0"><b>${esc(a.name)}</b>${a.hund ? ` mit ${esc(a.hund)}` : ""}</span>
                <button type="button" class="btn btn-sun" data-dwk-zurueck="${esc(a.von)}" style="min-height:44px" ${lauf.laeuft ? "disabled" : ""}>Zurückwuffen</button></div>`;
            }
          }
          if (hatHund) {
            h += `<p class="caps" style="margin:10px 0 3px">Dogwalker in ${esc(stadt())}</p>`;
            if (!lauf.liste.length) h += `<p class="klein" data-dwk-leer style="margin:0">In ${esc(stadt())} hat sich noch niemand als Dogwalker eingetragen. ${esc(marke)} zeigt nur Menschen, die es gibt, und erfindet keine.</p>`;
            for (const d of lauf.liste) {
              h += `<article class="card" data-dwk-treffer style="padding:12px;margin:0 0 8px"><div style="display:flex;gap:10px;align-items:center">${rund(d.foto)}
                <span style="flex:1;min-width:0"><b>${esc(d.name)}</b></span></div>
                <p style="margin:6px 0 0">${esc(d.bio)}</p>
                <p class="klein" style="margin:5px 0 0">${esc(namenZu(TAGE, d.tage))}${d.tage.length && d.zeiten.length ? " · " : ""}${esc(namenZu(ZEITEN, d.zeiten))}</p>
                ${d.gewufft ? `<p class="klein" style="margin:6px 0 0">Gewufft. Ein Gespräch entsteht, wenn ${esc(d.name)} zurückwufft.</p>`
                  : `<button type="button" class="btn btn-sun" data-dwk-wuff="${esc(d.id)}" style="width:100%;margin-top:8px;min-height:44px" ${lauf.laeuft ? "disabled" : ""}>Wuff</button>`}</article>`;
            }
          }
          h += `<p class="klein" style="margin:9px 0 0">${esc(typeof DW_HINWEIS === "string" ? DW_HINWEIS : `${marke} vermittelt nur den Kontakt.`)}</p>`;
        }
        if (lauf.fehler) h += `<p class="fehler" role="alert" data-dwk-fehler style="margin:8px 0 0">${esc(lauf.fehler)}</p>`;
        if (lauf.status) h += `<p class="klein" role="status" data-dwk-status style="margin:8px 0 0">${esc(lauf.status)}</p>`;
        slot.innerHTML = h;
        zeigeFoto(slot);
      };
      async function laden() {
        try {
          const m = await api.dogwalkerMein();
          if (!m.funktion) { lauf.funktion = false; zeichnen(); return; }
          lauf.funktion = true; lauf.mein = m.profil;
          const [l, a] = await Promise.all([hatHund ? api.dogwalkerListe() : { liste: [] }, m.profil ? api.dogwalkerAnfragen() : { liste: [] }]);
          lauf.liste = l.liste; lauf.anfragen = a.liste;
        } catch (e) { lauf.fehler = fehlerText(e); if (lauf.funktion === null) lauf.funktion = true; }
        zeichnen();
      }
      const ausfuehren = async (f, text) => {
        if (lauf.laeuft) return;
        lauf.laeuft = true; lauf.fehler = ""; lauf.status = ""; zeichnen();
        try { await f(); lauf.status = text; } catch (e) { lauf.fehler = fehlerText(e); }
        lauf.laeuft = false;
        await laden();
        if (lauf.status && !lauf.fehler) hinweis(lauf.status);
      };
      slot.addEventListener("click", (ev) => {
        const t = ev.target.closest("button"); if (!t || t.disabled) return;
        if (t.hasAttribute("data-dwk-speichern") && lokal) {
          ausfuehren(() => api.dogwalkerSpeichern({ name: lokal.name, alter: lokal.halterAlter, stadt: S.stadt, bio: lokal.bio, tage: lokal.tage, zeiten: lokal.zeiten, foto: lokal.foto }),
            "Im Konto gespeichert. Menschen mit Hund aus deiner Stadt sehen dein Profil.");
        } else if (t.hasAttribute("data-dwk-loeschen")) {
          ausfuehren(() => api.dogwalkerLoeschen(), "Aus dem Konto entfernt. Auf diesem Gerät bleibt dein Profil.");
        } else if (t.hasAttribute("data-dwk-wuff")) {
          ausfuehren(() => api.dogwalkerWuffen(t.getAttribute("data-dwk-wuff")), "Gewufft.");
        } else if (t.hasAttribute("data-dwk-zurueck")) {
          ausfuehren(() => api.dogwalkerWuffen(t.getAttribute("data-dwk-zurueck")), "Zurückgewufft. Ihr könnt euch jetzt unter Chats schreiben.");
        }
      });
      zeichnen(); laden();
    }

    // Die Gespräche unter Chats, Reiter Dogwalker: eine Liste, dann das einzelne Gespräch mit Senden, Melden und Blockieren.
    // Eigener Zähler für Ungelesenes gibt es hier nicht; das Gespräch wird beim Öffnen und nach dem Senden neu gelesen.
    let offen = null;
    function chats(m) {
      m.innerHTML = `<p class="klein" style="margin:0">Wird geladen …</p>`;
      const nochDa = () => m.isConnected;
      const liste = async () => {
        offen = null;
        let r;
        try { r = await api.dogwalkerMatches(); } catch (e) { if (nochDa()) { m.innerHTML = ruhig("data-dwk-ladefehler"); ruhigNochmal(m, () => { m.innerHTML = `<p class="klein" style="margin:0">Wird geladen …</p>`; liste(); }); } return; }
        if (!nochDa()) return;
        if (!r.funktion) { m.innerHTML = `<div class="card" data-dwk-chat-nicht style="padding:14px"><p class="klein" style="margin:0">Das geht noch nicht. Es schaltet sich frei, sobald die Datenbank dafür vorbereitet ist.</p></div>`; return; }
        if (!r.liste.length) { m.innerHTML = `<div class="card" data-dwk-chat-leer style="padding:14px"><p class="disp" style="margin:0;font-size:1rem">Noch kein Gespräch.</p><p class="klein" style="margin:5px 0 0">Ein Gespräch entsteht, wenn sich ein Mensch mit Hund und ein Dogwalker gegenseitig gewufft haben.</p></div>`; return; }
        m.innerHTML = `<ul class="chatliste" data-dwk-chatliste>${r.liste.map((c) => `<li><button type="button" class="chatzeile" data-dwk-auf="${esc(c.id)}" aria-label="Chat mit ${esc(c.name)}">
          ${rund(c.foto)}<span class="ztext"><span class="zname">${esc(c.name)}</span><span class="zvorschau">${c.rolle === "dogwalker" && c.hund ? `mit ${esc(c.hund)}` : c.rolle === "halter" ? "Dogwalker" : ""}</span></span></button></li>`).join("")}</ul>`;
        zeigeFoto(m);
        m.querySelectorAll("[data-dwk-auf]").forEach((b) => { b.onclick = () => einzel(r.liste.find((c) => c.id === b.dataset.dwkAuf)); });
      };
      async function einzel(c) {
        if (!c) return;
        offen = c.id;
        const zeichneNachrichten = async () => {
          let n = [];
          try { n = await api.dogwalkerNachrichten(c.id); } catch (e) { hinweis(fehlerText(e)); }
          const ort = m.querySelector("[data-dwk-lauf]"); if (!ort) return;
          ort.innerHTML = n.length ? n.map((x) => `<p class="${x.von === "ich" ? "ich" : "er"}" style="margin:0 0 7px">${esc(x.text)}</p>`).join("") : `<p class="klein" style="margin:0">Noch keine Nachricht. Schreib gern zuerst.</p>`;
        };
        m.innerHTML = `<div class="chatleiste"><button type="button" class="chat-zurueck" data-chats-zurueck aria-label="Zurück zur Chat-Liste"><span aria-hidden="true">‹</span> Chats</button></div>
          <section class="card chatkarte" data-dwk-chat style="padding:14px;margin-bottom:12px">
            <h2 class="disp" id="chat-titel" tabindex="-1" style="margin:0 0 8px;font-size:1.1875rem">${esc(c.name)}</h2>
            <div data-dwk-lauf class="chatlauf"></div>
            <form data-dwk-form style="margin-top:10px"><label class="klein" for="dwk-text" style="display:block;margin:0 0 3px">Nachricht</label>
              <textarea id="dwk-text" maxlength="2000" style="width:100%;height:70px;font-size:1rem;box-sizing:border-box"></textarea>
              <button type="submit" class="btn btn-sun" style="width:100%;margin-top:8px;min-height:44px">Senden</button></form>
            <div class="aktionen" style="margin-top:10px"><button type="button" class="btn btn-ghost" data-dwk-melden>Melden</button><button type="button" class="btn btn-ghost" data-dwk-blockieren>Blockieren</button></div>
            <p class="klein" style="margin:10px 0 0">${esc(typeof DW_HINWEIS === "string" ? DW_HINWEIS : `${marke} vermittelt nur den Kontakt.`)}</p>
          </section>`;
        const person = { id: c.partner, name: c.name, dw: true };
        m.querySelector("[data-chats-zurueck]").onclick = () => liste();
        const danach = () => liste();
        m.querySelector("[data-dwk-melden]").onclick = () => meldenDialog(person, danach);
        m.querySelector("[data-dwk-blockieren]").onclick = () => blockierenDialog(person, danach);
        m.querySelector("[data-dwk-form]").addEventListener("submit", async (ev) => {
          ev.preventDefault();
          const feld = m.querySelector("#dwk-text"), knopf = ev.target.querySelector("button");
          const t = feld.value.trim(); if (!t) return;
          knopf.disabled = true;
          try { await api.dogwalkerSenden(c.id, t); feld.value = ""; } catch (e) { hinweis("Nicht gesendet. " + fehlerText(e)); }
          knopf.disabled = false;
          await zeichneNachrichten();
        });
        await zeichneNachrichten();
      }
      liste();
    }
    return { aktiv, einsetzen, chats };
  })();

  // ---------- Spontan und Treffs über das Konto (schema-015) ----------
  // Nur mit SPONTAN_KONTO_SICHTBAR in app.js (heute aus) und einer Anmeldung. Ein Eintrag ist eine Gassirunde der eigenen Stadt und ein Zeitfenster
  // heute: kein Standort, kein Freitext, keine Live-Anwesenheit. Sichtbar nur für Matches, gültig höchstens bis Mitternacht, jederzeit zurückzunehmen.
  // Kein Zähler, keine Hinweise an andere, kein Aufruf zum Mitmachen. Fehlt die Datei auf dem Server (404), sagt die Fläche ruhig, dass es noch nicht geht.
  const SPONTAN = (() => {
    const aktiv = () => typeof SPONTAN_KONTO_SICHTBAR !== "undefined" && SPONTAN_KONTO_SICHTBAR === true && api.angemeldet();
    const zwei = (n) => String(n).padStart(2, "0");
    const uhr = (min) => `${zwei(Math.floor(min / 60))}:${zwei(min % 60)}`;
    // Die Gassirunden der eigenen Stadt mit dem Schlüssel, den der Server kennt (wie ortSchluessel in app.js).
    function runden() {
      const liste = typeof gassiRouten === "function" ? gassiRouten() : [];
      const aus = [];
      for (const r of liste) {
        const k = typeof ortSchluessel === "function" ? ortSchluessel("runde", r.key) : null;
        if (k && !aus.some((x) => x.schluessel === k)) aus.push({ schluessel: k, name: String((typeof ortsName === "function" ? ortsName(r) : r.name) || "").trim() || r.name });
      }
      return aus.sort((x, y) => x.name.localeCompare(y.name, "de"));
    }
    function einsetzen(slot, art) {
      if (art !== "spontan" && art !== "treff") return;
      const spontan = art === "spontan";
      const lauf = { mein: null, andere: [], namen: new Map(), funktion: null, fehler: "", status: "", laeuft: false };
      const orte = runden();
      const nameZu = (schluessel) => (orte.find((o) => o.schluessel === schluessel) || {}).name || "";
      slot.setAttribute("data-spontan-konto", art);
      const zeichnen = () => {
        let h = `<h2 class="caps" style="margin:0 0 4px">${spontan ? "Spontan, mit Konto" : "Treffs, mit Konto"}</h2>`;
        if (lauf.funktion === false) {
          h += `<p class="klein" data-spontan-nicht style="margin:0">Das geht noch nicht. Es schaltet sich frei, sobald die Datenbank dafür vorbereitet ist.</p>`;
        } else {
          h += `<p class="klein" style="margin:0 0 8px">${spontan ? "Sag deinen Matches, wo ihr euch gleich treffen könnt." : "Sag deinen Matches, wo ihr euch heute treffen könnt."} Nur deine Matches sehen den Eintrag. Er nennt eine Gassirunde und ein Zeitfenster, keinen Standort, und gilt höchstens bis Mitternacht. Du kannst ihn jederzeit zurücknehmen.</p>`;
          if (lauf.funktion === null) h += `<p class="klein" style="margin:0">Wird geladen …</p>`;
          else {
            if (lauf.mein) {
              h += `<div class="card" data-spontan-mein style="padding:12px;margin:0 0 8px"><p style="margin:0;font-size:0.9375rem"><b>${esc(nameZu(lauf.mein.ort) || "Eine Runde in deiner Stadt")}</b></p>
                <p class="klein" style="margin:3px 0 0">Von ${uhr(lauf.mein.beginn)} bis ${uhr(lauf.mein.ende)} Uhr. Nur deine Matches sehen das.</p>
                <button type="button" class="btn btn-ghost" data-spontan-zurueck style="width:100%;margin-top:8px;min-height:44px" ${lauf.laeuft ? "disabled" : ""}>Zurücknehmen</button></div>`;
            } else if (!orte.length) {
              h += `<p class="klein" data-spontan-keine-runde style="margin:0 0 8px">Für deine Stadt gibt es noch keine Gassirunden, die du eintragen kannst.</p>`;
            } else {
              h += `<form data-spontan-form style="margin:0 0 8px">
                <label class="klein" for="sp-ort-${art}" style="display:block;margin:0 0 3px">Gassirunde</label>
                <select id="sp-ort-${art}" data-spontan-ort style="width:100%;font:inherit;padding:10px;border-radius:12px;border:1px solid var(--edge);box-sizing:border-box">${orte.map((o) => `<option value="${esc(o.schluessel)}">${esc(o.name)}</option>`).join("")}</select>
                <label class="klein" for="sp-von-${art}" style="display:block;margin:8px 0 3px">Von</label>
                <select id="sp-von-${art}" data-spontan-von style="width:100%;font:inherit;padding:10px;border-radius:12px;border:1px solid var(--edge);box-sizing:border-box"></select>
                <label class="klein" for="sp-bis-${art}" style="display:block;margin:8px 0 3px">Bis</label>
                <select id="sp-bis-${art}" data-spontan-bis style="width:100%;font:inherit;padding:10px;border-radius:12px;border:1px solid var(--edge);box-sizing:border-box"></select>
                <button type="submit" class="btn btn-sun" data-spontan-senden style="width:100%;margin-top:10px;min-height:44px" ${lauf.laeuft ? "disabled" : ""}>Eintragen</button></form>`;
            }
            h += `<p class="caps" style="margin:10px 0 3px">Von deinen Matches</p>`;
            const sicht = lauf.andere.filter((e) => e.art === art && nameZu(e.ort));
            if (!sicht.length) h += `<p class="klein" data-spontan-leer style="margin:0">Heute hat niemand aus deinen Matches etwas eingetragen.</p>`;
            for (const e of sicht) {
              h += `<div class="card" data-spontan-eintrag style="padding:12px;margin:0 0 8px"><p style="margin:0;font-size:0.9375rem"><b>${esc(lauf.namen.get(e.von) || "Ein Match")}</b>: ${esc(nameZu(e.ort))}</p>
                <p class="klein" style="margin:3px 0 0">Von ${uhr(e.beginn)} bis ${uhr(e.ende)} Uhr. Zusagen oder absagen musst du nicht. Magst du hin, schlag im Chat einen Treff vor.</p></div>`;
            }
          }
        }
        if (lauf.ladefehler) h += ruhig("data-spontan-ladefehler");
        if (lauf.fehler) h += `<p class="fehler" role="alert" data-spontan-fehler style="margin:8px 0 0">${esc(lauf.fehler)}</p>`;
        if (lauf.status) h += `<p class="klein" role="status" data-spontan-status style="margin:8px 0 0">${esc(lauf.status)}</p>`;
        slot.innerHTML = h;
        ruhigNochmal(slot, () => laden());
        zeitenFuellen();
      };
      // Beginn: jetzt und die folgenden Viertelstunden; Ende: nach dem Beginn, bis 23:59 Uhr.
      function zeitenFuellen() {
        const von = slot.querySelector("[data-spontan-von]"), bis = slot.querySelector("[data-spontan-bis]");
        if (!von || !bis) return;
        const jetzt = B.berlinJetzt(Date.now()).minute;
        const viertel = [];
        for (let m = Math.ceil((jetzt + 1) / 15) * 15; m <= 23 * 60 + 30; m += 15) viertel.push(m);
        const beginne = [jetzt, ...viertel.filter((m) => m > jetzt)];
        von.innerHTML = beginne.map((m, i) => `<option value="${m}">${i === 0 ? `Jetzt (${uhr(m)})` : uhr(m)}</option>`).join("");
        if (!spontan && beginne.length > 1) von.value = String(beginne[1]);
        const endenFuellen = () => {
          const b = Number(von.value);
          const enden = [];
          for (let m = Math.floor(b / 15) * 15 + 15; m <= 23 * 60 + 45; m += 15) if (m > b) enden.push(m);
          enden.push(1439);
          const unter = enden.find((m) => m >= b + 60) || enden[enden.length - 1];
          bis.innerHTML = enden.map((m) => `<option value="${m}">${m === 1439 ? "23:59" : uhr(m)}</option>`).join("");
          bis.value = String(unter);
        };
        von.onchange = endenFuellen; endenFuellen();
      }
      async function laden() {
        try {
          const [m, a, ms] = await Promise.all([api.spontanMeine(), api.spontanLesen(), api.matches().catch(() => ({ daten: [] }))]);
          if (!m.funktion || !a.funktion) { lauf.funktion = false; lauf.mein = null; lauf.andere = []; }
          else {
            lauf.funktion = true; lauf.mein = m.liste.find((e) => e.art === art) || null; lauf.andere = a.liste;
            lauf.namen = new Map(((ms && ms.daten) || []).filter((x) => x.partner).map((x) => [x.partner.id, [x.partner.name, x.partner.hund].filter(Boolean).join(" & ")]));
          }
          lauf.ladefehler = false;
        } catch (e) { lauf.ladefehler = true; if (lauf.funktion === null) lauf.funktion = true; }
        zeichnen();
      }
      const ausfuehren = async (f, text) => {
        if (lauf.laeuft) return;
        lauf.laeuft = true; lauf.fehler = ""; lauf.status = ""; zeichnen();
        try { await f(); lauf.status = text; } catch (e) { lauf.fehler = fehlerText(e); }
        lauf.laeuft = false;
        await laden();
        if (lauf.status && !lauf.fehler) hinweis(lauf.status);
      };
      slot.addEventListener("submit", (ev) => {
        const f = ev.target.closest("[data-spontan-form]"); if (!f) return;
        ev.preventDefault();
        const ort = f.querySelector("[data-spontan-ort]").value, von = Number(f.querySelector("[data-spontan-von]").value), bis = Number(f.querySelector("[data-spontan-bis]").value);
        ausfuehren(() => api.spontanSetzen(art, ort, von, bis), "Eingetragen. Nur deine Matches sehen das.");
      });
      slot.addEventListener("click", (ev) => {
        const t = ev.target.closest("[data-spontan-zurueck]"); if (!t || t.disabled) return;
        ausfuehren(() => api.spontanZurueck(art), "Zurückgenommen.");
      });
      zeichnen(); laden();
    }
    return { aktiv, einsetzen };
  })();

  // ---------- Eigene Gassirunden (schema-013, dritter roodle-plus-Vorteil) ----------
  // Nur mit EIGENE_RUNDEN_SICHTBAR in app.js (heute aus) und einer Anmeldung. Gespeichert werden Name und Strecke einer Runde, die die Karte
  // schon kennt: kein Standort, kein Verlauf, kein Zähler, keine Erinnerung, kein Teilen. Speichern darf nur, wer roodle plus hat (der Server
  // prüft es mit hat_plus()); Ansehen und Löschen bleiben immer möglich. Fehlt die Tabelle, verschwindet beides still.
  const RUNDEN = (() => {
    const aktiv = () => typeof EIGENE_RUNDEN_SICHTBAR !== "undefined" && EIGENE_RUNDEN_SICHTBAR === true && api.angemeldet();
    const marke = typeof MARKE !== "undefined" ? MARKE : "roodle";
    const plusAktiv = async () => {
      const P = window.ROODLE_PREMIUM;
      if (!P || typeof P.status !== "function") return false;
      try { if (typeof P.aktualisieren === "function") await P.aktualisieren(); } catch (e) { /* bleibt beim letzten Stand */ }
      return !!P.status().aktiv;
    };
    const EINLADUNG = `Eigene Runden zu speichern gehört zu ${marke} plus. Mehr dazu findest du im Profil.`;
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
      return `<svg data-runde-svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Strecke der Runde" style="width:100%;height:auto;background:var(--cream,#FFF6E1);border-radius:12px">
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
      let stand = null, plus = false, fehler = "", ladefehler = false;
      const zeichnen = () => {
        let h = `<p class="caps" style="margin-bottom:2px">Meine Runden</p>`;
        if (!stand && ladefehler) h += ruhig("data-runden-ladefehler");
        else if (!stand) h += `<p class="klein" style="margin:0">Wird geladen …</p>`;
        else {
          h += `<p class="klein" style="margin:0 0 6px">Runden, die du selbst gespeichert hast: nur Name und Strecke, nur für dich sichtbar. ${esc(marke)} speichert keinen Standort und keinen Verlauf.</p>`;
          if (!stand.liste.length) h += `<p class="klein" data-runden-leer style="margin:0">${plus ? "Noch keine Runde gespeichert. In der Community findest du an jeder Gassirunde den Knopf „Runde speichern“." : esc(EINLADUNG)}</p>`;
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
          const [r, p] = await Promise.all([api.runden(), plusAktiv()]);
          if (!r.tabelle) { k.hidden = true; k.innerHTML = ""; return; }
          stand = r; plus = p; fehler = ""; ladefehler = false;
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
    function knopf(slot, runde) {
      slot.innerHTML = `<div style="margin-top:9px"><button type="button" class="btn btn-ghost" data-runde-speichern style="width:100%;min-height:44px">Runde speichern</button>
        <p class="klein" role="status" data-runde-status style="margin:6px 0 0" hidden></p></div>`;
      const status = slot.querySelector("[data-runde-status]");
      const sagen = (t) => { status.textContent = t; status.hidden = !t; };
      slot.querySelector("[data-runde-speichern]").onclick = async (ev) => {
        const b = ev.currentTarget; b.disabled = true; sagen("");
        const hat = await plusAktiv();
        b.disabled = false;
        if (!hat) { sagen(EINLADUNG); return; }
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
          try { await api.rundeSpeichern(o.querySelector("#ru-name").value, runde.punkte); o.remove(); sagen("Gespeichert. Du findest die Runde im Profil unter „Meine Runden“."); hinweis("Runde gespeichert."); }
          catch (e) { fehl(fehlerText(e)); ok.disabled = false; }
        };
      };
    }
    return { aktiv, karte, knopf };
  })();

  // ---------- Runden aufzeichnen, freigeben, bewerten; Einkehrorte (schema-014, Felix und Laura, Vorgang vom 22.10.2026) ----------
  // Nur mit AUFZEICHNEN_SICHTBAR in app.js (heute aus) und einer Anmeldung. Aufzeichnen heißt: Start, Pause, Beenden bei geöffneter App.
  // Der Standort wird an genau einer Stelle gelesen (STANDORT), nur während die Aufzeichnung läuft, nie im Hintergrund; verlässt die App den
  // Vordergrund, pausiert sie. Die Aufnahme liegt in S.aufnahmen auf dem Gerät. Zum Server geht sie nur über "Freigeben" (api.rundeTeilen,
  // genau ein Aufruf in dieser Datei), und dort fallen die ersten und letzten 200 Meter weg. Bewerten: Sterne und ein Satz, ein Durchschnitt
  // erst ab drei Bewertungen. Einkehrorte: Name, Art, Hinweis und ein Punkt der Strecke. Alles Fremde lässt sich melden, der Urheber sperren.
  // Kein Zähler, keine Serie, keine Rangliste, keine Erinnerung. Fehlt schema-014 auf dem Server, verschwindet der Abschnitt.
  const AUFZ = (() => {
    const aktiv = () => typeof AUFZEICHNEN_SICHTBAR !== "undefined" && AUFZEICHNEN_SICHTBAR === true && api.angemeldet();
    const marke = typeof MARKE !== "undefined" ? MARKE : "roodle";
    const ARTEN = { biergarten: "Biergarten", cafe: "Café", hundewasser: "Hundewasser", kiosk: "Kiosk", restaurant: "Restaurant", sonstiges: "Sonstiges" };
    const p2 = (n) => String(n).padStart(2, "0");
    const kmText = (m) => `${(Math.round(m / 100) / 10).toLocaleString("de-DE")} km`;
    const tagKurz = (iso) => { const d = new Date(iso); return `${p2(d.getDate())}.${p2(d.getMonth() + 1)}.`; };
    const stadtAnzeige = (k) => (typeof STAEDTE !== "undefined" && STAEDTE[k] && STAEDTE[k].name) || "deiner Stadt";
    const neueKennung = () => "a" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

    // Der einzige Ort in der App, an dem der Standort gelesen wird. An ist er nur zwischen an() und aus().
    const STANDORT = (() => {
      let wid = null, an = false;
      return {
        an(bei, fehl) {
          if (an) return true;
          const g = typeof navigator !== "undefined" && navigator.geolocation;
          if (!g) return false;
          wid = g.watchPosition(bei, fehl, { enableHighAccuracy: true, maximumAge: 0, timeout: 30000 });
          an = true; return true;
        },
        aus() { if (!an) return; try { navigator.geolocation.clearWatch(wid); } catch (e) { /* schon weg */ } wid = null; an = false; },
        laeuft: () => an,
      };
    })();

    // ----- Die laufende Aufnahme (nur im Arbeitsspeicher, bis sie gespeichert wird) -----
    let lauf = null, uhr = null;
    const sekunden = () => (lauf ? Math.floor((lauf.ms + (lauf.seit ? Date.now() - lauf.seit : 0)) / 1000) : 0);
    const lageText = () => `${Math.floor(sekunden() / 60)}:${p2(sekunden() % 60)} Min · ${kmText(lauf ? B.laengeM(B.aufnahmeBereinigen(lauf.roh)) : 0)}${lauf && lauf.seit && lauf.fehlt ? " · noch kein Standort" : ""}`;
    function uhrStellen() {
      const soll = !!lauf && !!lauf.seit;
      if (soll && !uhr) uhr = setInterval(() => { const z = document.querySelector("[data-aufz-zeit]"); if (z) z.textContent = lageText(); }, 1000);
      if (!soll && uhr) { clearInterval(uhr); uhr = null; }
    }
    function kartenNeu() { const k = document.getElementById("aufz-karte"); if (k) zeichneKarte(k); }
    function position(pos) {
      if (!lauf || !lauf.seit || !pos || !pos.coords) return;
      lauf.roh.push({ lat: pos.coords.latitude, lon: pos.coords.longitude, genau: pos.coords.accuracy, t: pos.timestamp });
      lauf.fehlt = false;
      if (lauf.roh.length >= 4000) lauf.roh = B.aufnahmeBereinigen(lauf.roh).map(([lat, lon]) => ({ lat, lon }));
    }
    function anhalten() {
      STANDORT.aus();
      if (lauf && lauf.seit) { lauf.ms += Date.now() - lauf.seit; lauf.seit = null; }
    }
    function standortFehler(e) {
      if (!lauf) return;
      if (e && e.code === 1) {
        anhalten(); uhrStellen();
        lauf.hinweis = "Der Standort ist für die App nicht erlaubt. Das änderst du in den iPhone-Einstellungen unter Datenschutz, Ortungsdienste.";
        kartenNeu();
      } else lauf.fehlt = true;
    }
    function los() {
      if (lauf && lauf.fertig) return;
      const neu = !lauf;
      if (neu) lauf = { roh: [], ms: 0, seit: null, hinweis: "", fehlt: false, fertig: null, start: new Date().toISOString() };
      if (!STANDORT.an(position, standortFehler)) {
        if (neu) lauf = null;
        hinweis("Dieses Gerät kann den Standort nicht lesen."); kartenNeu(); return;
      }
      lauf.seit = Date.now(); lauf.hinweis = ""; uhrStellen(); kartenNeu();
    }
    function pausieren(grund) {
      if (!lauf || !lauf.seit) return;
      anhalten(); lauf.hinweis = grund || ""; uhrStellen(); kartenNeu();
    }
    // Läuft die App nicht mehr im Vordergrund, endet das Lesen des Standorts sofort.
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") pausieren("Pausiert, weil die App im Hintergrund war. Tippe auf Weiter, wenn es weitergeht."); });
    function beenden() {
      if (!lauf) return;
      anhalten(); uhrStellen();
      const punkte = B.vereinfachen(B.aufnahmeBereinigen(lauf.roh), 4);
      if (punkte.length < 2 || B.laengeM(punkte) < 100) { lauf = null; hinweis("Zu wenig Strecke aufgezeichnet. Nichts wurde gespeichert."); kartenNeu(); return; }
      lauf.fertig = { punkte, minuten: Math.max(1, Math.round(lauf.ms / 60000)) };
      lauf.roh = [];
      kartenNeu(); speichernBlatt();
    }
    function speichernBlatt() {
      if (!lauf || !lauf.fertig) return;
      const d = new Date(lauf.start);
      const o = blatt("Runde speichern", `<div class="feld" style="margin-bottom:0"><label for="au-name">Name der Runde</label>
        <input id="au-name" type="text" maxlength="${B.RUNDE_NAME_MAX}" value="Runde vom ${p2(d.getDate())}.${p2(d.getMonth() + 1)}."></div>
        <p class="klein" style="margin:8px 0 0">${esc(kmText(B.laengeM(lauf.fertig.punkte)))} in ${lauf.fertig.minuten} Min. Die Runde bleibt auf diesem Gerät, bis du sie freigibst.</p>
        ${FEHLERZEILE}
        <div class="aktionen"><button type="button" class="btn btn-ghost" data-au-weg>Verwerfen</button><button type="button" class="btn btn-sun" data-au-ok>Speichern</button></div>`);
      o.querySelector("[data-au-weg]").onclick = () => { lauf = null; o.remove(); kartenNeu(); };
      o.querySelector("[data-au-ok]").onclick = () => {
        const name = o.querySelector("#au-name").value.replace(/\s+/g, " ").trim().slice(0, B.RUNDE_NAME_MAX);
        if (!name) { meldung(o, "Bitte gib der Runde einen Namen."); return; }
        const liste = Array.isArray(S.aufnahmen) ? S.aufnahmen : [];
        if (liste.length >= 30) { meldung(o, "Auf diesem Gerät liegen schon 30 Aufnahmen. Lösche erst eine."); return; }
        S.aufnahmen = [{ id: neueKennung(), name, am: lauf.start, minuten: lauf.fertig.minuten, punkte: lauf.fertig.punkte, stadt: S.stadt }, ...liste];
        sichern(); lauf = null; o.remove(); hinweis("Runde gespeichert. Sie liegt nur auf diesem Gerät."); kartenNeu();
      };
    }

    // ----- Die Karte als einfache Zeichnung der Strecke, mit Einkehrorten -----
    function abbilder(punkte, extra) {
      const W = 300, H = 220, rand = 16, alle = punkte.concat(extra);
      const la = alle.map((p) => p[0]), lo = alle.map((p) => p[1]);
      const minLa = Math.min(...la), maxLa = Math.max(...la), minLo = Math.min(...lo), maxLo = Math.max(...lo);
      const f = Math.cos(((minLa + maxLa) / 2) * Math.PI / 180);
      const bx = Math.max((maxLo - minLo) * f, 1e-9), by = Math.max(maxLa - minLa, 1e-9);
      const s = Math.min((W - 2 * rand) / bx, (H - 2 * rand) / by);
      const ox = (W - bx * s) / 2, oy = (H - by * s) / 2;
      return { W, H, xy: (p) => [Math.round((ox + (p[1] - minLo) * f * s) * 10) / 10, Math.round((oy + (maxLa - p[0]) * s) * 10) / 10] };
    }
    // marken: [{ id, name, lat, lon }], wahl: [Breite, Länge] oder null (die gewählte Stelle für einen neuen Einkehrort)
    function kartenSvg(punkte, marken, wahl) {
      const abb = abbilder(punkte, marken.map((m) => [m.lat, m.lon]));
      const xy = punkte.map(abb.xy);
      const m = marken.map((k) => { const q = abb.xy([k.lat, k.lon]); return `<rect data-einkehr-marke="${esc(k.id)}" x="${q[0] - 5}" y="${q[1] - 5}" width="10" height="10" rx="2" fill="#231F77"><title>${esc(k.name)}</title></rect>`; }).join("");
      const w = wahl ? (() => { const q = abb.xy(wahl); return `<circle data-einkehr-wahl cx="${q[0]}" cy="${q[1]}" r="9" fill="none" stroke="#231F77" stroke-width="3"/>`; })() : "";
      const html = `<svg data-aufz-svg viewBox="0 0 ${abb.W} ${abb.H}" role="img" aria-label="Strecke der Runde" style="width:100%;height:auto;background:var(--cream,#FFF6E1);border-radius:12px;touch-action:manipulation">
        <polyline points="${xy.map((q) => q.join(",")).join(" ")}" fill="none" stroke="#1B8D5E" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="${xy[0][0]}" cy="${xy[0][1]}" r="5" fill="#1B8D5E"/>${m}${w}</svg>`;
      return { html, abb };
    }
    function naechsterPunkt(abb, punkte, svgEl, cx, cy) {
      const rc = svgEl.getBoundingClientRect(), x = (cx - rc.left) / (rc.width || 1) * abb.W, y = (cy - rc.top) / (rc.height || 1) * abb.H;
      let best = 0, bd = Infinity;
      punkte.forEach((p, i) => { const q = abb.xy(p), d = (q[0] - x) ** 2 + (q[1] - y) ** 2; if (d < bd) { bd = d; best = i; } });
      return best;
    }

    // ----- Die Karte im Profil: aufzeichnen und die eigenen Aufnahmen -----
    function zeichneKarte(k) {
      const liste = typeof S !== "undefined" && Array.isArray(S.aufnahmen) ? S.aufnahmen : [];
      let h = `<p class="caps" style="margin-bottom:2px">Runden aufzeichnen</p>`;
      if (!lauf) {
        h += `<p class="klein" style="margin:0 0 8px">Zeichne eine Gassirunde auf, während du sie gehst. ${esc(marke)} liest den Standort nur, solange die Aufzeichnung läuft und die App offen ist, nie im Hintergrund. Die Aufnahme bleibt auf diesem Gerät, bis du sie freigibst. Beim Freigeben fehlen die ersten und letzten ${B.KUERZEN_M} Meter.</p>
          <button type="button" class="btn btn-sun" data-aufz-start style="width:100%;min-height:44px">Aufzeichnung starten</button>`;
      } else if (lauf.fertig) {
        h += `<p class="klein" style="margin:0 0 8px">Die Aufnahme ist beendet (${esc(kmText(B.laengeM(lauf.fertig.punkte)))}). Speichere sie oder verwirf sie.</p>
          <div class="aktionen"><button type="button" class="btn btn-ghost" data-aufz-verwerfen>Verwerfen</button><button type="button" class="btn btn-sun" data-aufz-speichern>Speichern</button></div>`;
      } else {
        h += `<p style="margin:0;font-size:0.9375rem"><b>${lauf.seit ? "Aufzeichnung läuft" : "Pausiert"}</b></p>
          <p class="klein" data-aufz-zeit style="margin:2px 0 8px">${esc(lageText())}</p>
          ${lauf.hinweis ? `<p class="klein" role="status" data-aufz-hinweis style="margin:0 0 8px">${esc(lauf.hinweis)}</p>` : ""}
          <div class="aktionen">${lauf.seit
            ? `<button type="button" class="btn btn-ghost" data-aufz-pause>Pause</button>`
            : `<button type="button" class="btn btn-ghost" data-aufz-weiter>Weiter</button>`}
            <button type="button" class="btn btn-sun" data-aufz-ende>Beenden</button></div>`;
      }
      if (liste.length) {
        h += `<div data-aufz-liste style="margin-top:12px"><p class="caps" style="margin-bottom:2px">Meine Aufnahmen</p>`;
        for (const r of liste) {
          h += `<div data-aufnahme="${esc(r.id)}" style="padding:8px 0;border-top:1px solid var(--edge)">
            <b style="overflow-wrap:anywhere">${esc(r.name)}</b>
            <p class="klein" style="margin:2px 0 6px">${esc(kmText(B.laengeM(r.punkte)))} · ${Number(r.minuten) || 1} Min · ${esc(tagKurz(r.am))} · ${r.geteilt ? "freigegeben" : "nur auf diesem Gerät"}</p>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" class="chip" data-aufnahme-ansehen="${esc(r.id)}" style="min-height:44px;margin:0">Ansehen</button>
              ${r.geteilt
                ? `<button type="button" class="chip" data-aufnahme-zurueck="${esc(r.id)}" style="min-height:44px;margin:0">Freigabe zurückziehen</button>`
                : `<button type="button" class="chip" data-aufnahme-freigeben="${esc(r.id)}" style="min-height:44px;margin:0">Freigeben</button>`}
              <button type="button" class="chip" data-aufnahme-loeschen="${esc(r.id)}" style="min-height:44px;margin:0">Löschen</button></div></div>`;
        }
        h += `</div>`;
      }
      k.innerHTML = h;
    }
    function ansehenBlatt(r) {
      const o = blatt(r.name, `<div data-aufnahme-blatt>${kartenSvg(r.punkte, [], null).html}
        <p class="klein" style="margin:8px 0 0">${esc(kmText(B.laengeM(r.punkte)))}. Der Punkt ist der Start. Das ist deine Aufnahme mit echtem Start und Ende, sie liegt nur auf diesem Gerät.</p>
        <div class="aktionen"><button type="button" class="btn btn-ghost" data-au-zu>Schließen</button></div></div>`);
      o.querySelector("[data-au-zu]").onclick = () => o.remove();
    }
    function freigebenBlatt(r) {
      const kurz = B.freigabeKuerzen(r.punkte);
      const stadt = r.stadt || S.stadt;
      const innen = kurz.punkte
        ? `<div class="feld" style="margin-bottom:0"><label for="au-fname">Name der Runde</label>
            <input id="au-fname" type="text" maxlength="${B.RUNDE_NAME_MAX}" value="${esc(String(r.name).slice(0, B.RUNDE_NAME_MAX))}"></div>
          <div style="margin-top:8px">${kartenSvg(kurz.punkte, [], null).html}</div>
          <p class="klein" style="margin:8px 0 0">So sehen andere in ${esc(stadtAnzeige(stadt))} die Strecke. Die ersten und letzten ${B.KUERZEN_M} Meter fehlen: Dein echter Start und dein echtes Ende verlassen dein iPhone nicht. Dazu gehören nur der Name und diese Strecke, ohne dich, ohne Hund, ohne Uhrzeit. Andere können die Runde bewerten und Einkehrorte eintragen. Du kannst die Freigabe jederzeit zurückziehen.</p>
          ${FEHLERZEILE}
          <div class="aktionen"><button type="button" class="btn btn-ghost" data-au-zu>Abbrechen</button><button type="button" class="btn btn-sun" data-au-ok>Freigeben</button></div>`
        : `<p class="klein" style="margin:0 0 8px">Diese Runde ist zu kurz zum Teilen: Nach dem Kürzen von je ${B.KUERZEN_M} Metern an Anfang und Ende bleiben weniger als ${B.TEILEN_MIN_M} Meter übrig.</p>
          <div class="aktionen"><button type="button" class="btn btn-sun" data-au-zu>Schließen</button></div>`;
      const o = blatt("Runde freigeben", innen);
      o.querySelector("[data-au-zu]").onclick = () => o.remove();
      const ok = o.querySelector("[data-au-ok]");
      if (!ok) return;
      ok.onclick = async () => {
        ok.disabled = true; meldung(o, "");
        try {
          const kennung = await api.rundeTeilen(stadt, o.querySelector("#au-fname").value, r.punkte);
          r.geteilt = kennung; sichern();
          o.remove(); hinweis("Runde freigegeben."); kartenNeu();
        } catch (e) { meldung(o, "Nicht freigegeben. " + fehlerText(e)); ok.disabled = false; }
      };
    }
    async function zurueckziehen(r) {
      try { await api.rundeZurueckziehen(r.geteilt); delete r.geteilt; sichern(); hinweis("Freigabe zurückgezogen. Die Runde liegt nur noch auf diesem Gerät."); }
      catch (e) { hinweis("Nicht zurückgezogen. " + fehlerText(e)); return false; }
      kartenNeu(); return true;
    }
    function karte() {
      const k = el(`<section class="card" id="aufz-karte" data-aufz-karte style="padding:12px 16px;margin-top:13px" aria-label="Runden aufzeichnen"></section>`);
      zeichneKarte(k); uhrStellen();
      k.addEventListener("click", async (ev) => {
        const t = ev.target.closest("button"); if (!t || t.disabled) return;
        if (t.hasAttribute("data-aufz-start") || t.hasAttribute("data-aufz-weiter")) return los();
        if (t.hasAttribute("data-aufz-pause")) return pausieren("");
        if (t.hasAttribute("data-aufz-ende")) return beenden();
        if (t.hasAttribute("data-aufz-speichern")) return speichernBlatt();
        if (t.hasAttribute("data-aufz-verwerfen")) { lauf = null; return kartenNeu(); }
        const id = t.getAttribute("data-aufnahme-ansehen") || t.getAttribute("data-aufnahme-freigeben") || t.getAttribute("data-aufnahme-zurueck") || t.getAttribute("data-aufnahme-loeschen");
        const r = id && Array.isArray(S.aufnahmen) && S.aufnahmen.find((x) => x.id === id);
        if (!r) return;
        if (t.hasAttribute("data-aufnahme-ansehen")) return ansehenBlatt(r);
        if (t.hasAttribute("data-aufnahme-freigeben")) return freigebenBlatt(r);
        if (t.hasAttribute("data-aufnahme-zurueck")) { t.disabled = true; await zurueckziehen(r); return; }
        if (typeof confirm === "function" && !confirm(`Die Aufnahme „${r.name}“ von diesem Gerät löschen?${r.geteilt ? " Die Freigabe wird dabei zurückgezogen." : ""}`)) return;
        t.disabled = true;
        if (r.geteilt && !(await zurueckziehen(r))) return;
        S.aufnahmen = S.aufnahmen.filter((x) => x.id !== r.id);
        if (!S.aufnahmen.length) delete S.aufnahmen;
        sichern(); hinweis("Aufnahme gelöscht."); kartenNeu();
      });
      return k;
    }

    // ----- Melden und Sperren fremder Beiträge -----
    function meldenBlatt(art, iid, wasIstDas, danach) {
      const o = blatt("Melden", `
        <p class="klein" style="margin:0 0 8px">Was ist mit ${esc(wasIstDas)}? Die Meldung sieht nur das ${esc(marke)}-Team, die Person erfährt nichts davon. Der Beitrag ist für dich sofort weg.</p>
        <div role="radiogroup" aria-label="Grund der Meldung">${GRUENDE.map(([w, t], i) =>
          `<label style="display:flex;gap:8px;align-items:center;padding:6px 0"><input type="radio" name="au-grund" value="${w}"${i === 0 ? " checked" : ""}><span>${esc(t)}</span></label>`).join("")}</div>
        <textarea id="au-mtext" maxlength="1000" placeholder="Was ist passiert? (freiwillig)" aria-label="Was ist passiert, freiwillig" style="width:100%;height:80px;margin-top:6px;font-size:1rem"></textarea>
        <label class="klein" style="display:flex;gap:9px;align-items:flex-start;margin:10px 0 0;cursor:pointer"><input type="checkbox" id="au-sperren" style="margin-top:3px;flex:none"><span>Auch die Person sperren, die das eingetragen hat. Ihr seht dann nichts mehr voneinander: keine Runden, Bewertungen, Einkehrorte und keine Chats.</span></label>
        ${FEHLERZEILE}
        <div class="aktionen"><button type="button" class="btn btn-ghost" data-au-zu>Abbrechen</button><button type="button" class="btn btn-sun" data-au-ok>Melden</button></div>`);
      o.querySelector("[data-au-zu]").onclick = () => o.remove();
      const ok = o.querySelector("[data-au-ok]");
      ok.onclick = async () => {
        ok.disabled = true; meldung(o, "");
        try {
          await api.inhaltMelden(art, iid, o.querySelector('input[name="au-grund"]:checked').value, o.querySelector("#au-mtext").value);
        } catch (e) { meldung(o, "Nicht gemeldet. " + fehlerText(e)); ok.disabled = false; return; }
        let satz = "Gemeldet. Der Beitrag ist für dich weg.";
        if (o.querySelector("#au-sperren").checked) {
          try { satz = (await api.autorSperren(art, iid)) ? "Gemeldet und gesperrt. Aufheben kannst du das im Profil unter Konto, Blockiert." : "Gemeldet. Die Person ließ sich nicht sperren."; }
          catch (e) { satz = "Gemeldet, aber nicht gesperrt. " + fehlerText(e); }
        }
        o.remove(); hinweis(satz); if (danach) danach();
      };
    }

    // ----- Der Abschnitt in der Community, unter Runden -----
    const bewertungsText = (r) => (r.durchschnitt !== null
      ? `${r.durchschnitt.toFixed(1).replace(".", ",")} von 5 Sternen · ${r.anzahl} Bewertungen`
      : r.anzahl ? "Noch wenig bewertet" : "Noch nicht bewertet");
    function sektion(stadt, anzeige) {
      const sek = el(`<section data-geteilte style="margin-bottom:13px" hidden><h2 class="caps">Runden von Nachbarn in ${esc(anzeige)}</h2>
        <p class="klein" style="margin:3px 0 0">Von Nutzern aufgezeichnet und freigegeben, von ${esc(marke)} nicht geprüft. Schilder vor Ort gelten. Ein Durchschnitt der Sterne erscheint erst ab ${B.BEWERTUNG_MIN} Bewertungen.</p>
        <div data-geteilte-liste style="margin-top:9px"><p class="klein">Wird geladen …</p></div></section>`);
      const box = sek.querySelector("[data-geteilte-liste]");
      const offen = new Set();
      async function laden() {
        let r;
        try { r = await api.geteilteRunden(stadt); }
        catch (e) { sek.hidden = false; box.innerHTML = ruhig("data-geteilte-fehler"); ruhigNochmal(box, () => { box.innerHTML = `<p class="klein">Wird geladen …</p>`; laden(); }); return; }
        if (!r.funktion) { sek.hidden = true; box.innerHTML = ""; return; }
        sek.hidden = false;
        box.innerHTML = "";
        if (!r.liste.length) { box.appendChild(el(`<div class="card" data-geteilte-leer style="padding:14px"><p class="disp" style="margin:0;font-size:1rem">Noch keine Runden von Nachbarn.</p>
          <p class="klein" style="margin:5px 0 0">Wer eine Runde aufzeichnet und freigibt, erscheint hier. ${esc(marke)} erfindet keine.</p></div>`)); return; }
        for (const x of r.liste) box.appendChild(rundenKarte(x, offen, laden));
      }
      laden();
      return sek;
    }
    function rundenKarte(r, offen, neuLaden) {
      const c = el(`<article class="card" data-geteilte-runde="${esc(r.id)}" style="padding:14px;margin-bottom:9px">
        <p class="disp" style="margin:0;font-size:1rem">${esc(r.name)}</p>
        <p class="klein" style="margin:2px 0 0;font-size:0.75rem">${esc(kmText(B.laengeM(r.punkte)))} · freigegeben am ${esc(tagKurz(r.angelegt))}${r.meine ? " · deine Runde" : ""}</p>
        <p class="klein" data-bewertung style="margin:4px 0 0">${esc(bewertungsText(r))}</p>
        <details class="auf" data-geteilte-mehr ${offen.has(r.id) ? "open" : ""} style="margin-top:8px"><summary>Strecke, Bewertungen und Einkehr</summary><div data-geteilte-inhalt style="padding:6px 0 4px"></div></details>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:7px">${r.meine
          ? `<button type="button" class="chip" data-geteilte-zurueck style="min-height:44px;margin:0">Freigabe zurückziehen</button>`
          : `<button type="button" class="chip" data-geteilte-melden style="min-height:44px;margin:0">Runde melden</button>`}</div>
      </article>`);
      const mehr = c.querySelector("[data-geteilte-mehr]"), inh = c.querySelector("[data-geteilte-inhalt]");
      let eink = null, bew = null, fehler = "", formular = false, wahl = null, sterne = r.meineSterne || 0, laeuft = false, abb = null;
      const entwurf = { name: "", art: "biergarten", hinweis: "", satz: "" };
      const zeichnen = () => {
        const marken = (eink || []).map((k) => ({ id: k.id, name: k.name, lat: k.lat, lon: k.lon }));
        const kt = kartenSvg(r.punkte, marken, formular && wahl !== null ? r.punkte[wahl] : null);
        abb = kt.abb;
        let h = kt.html + `<p class="caps" style="margin:12px 0 3px">Einkehr an der Strecke</p>
          <p class="klein" style="margin:0 0 6px">Von Nutzern eingetragen, nicht geprüft. Ob Hunde willkommen sind, steht im Hinweis des Nutzers.</p>`;
        if (!eink) h += `<p class="klein">Wird geladen …</p>`;
        else if (!eink.length) h += `<p class="klein" data-einkehr-leer>Noch kein Einkehrort eingetragen.</p>`;
        else for (const k of eink) {
          h += `<div data-einkehr="${esc(k.id)}" style="padding:6px 0;border-top:1px solid var(--edge)">
            <b>${esc(k.name)}</b> · ${esc(ARTEN[k.art] || "Sonstiges")}${k.hinweis ? `<br><span class="klein">${esc(k.hinweis)}</span>` : ""}
            <div style="margin-top:4px">${k.meine
              ? `<button type="button" class="chip" data-einkehr-weg="${esc(k.id)}" style="min-height:44px;margin:0">Entfernen</button>`
              : `<button type="button" class="chip" data-einkehr-melden="${esc(k.id)}" style="min-height:44px;margin:0">Melden</button>`}</div></div>`;
        }
        if (formular) {
          h += `<form data-einkehr-form style="margin-top:8px">
            <input data-einkehr-name type="text" maxlength="${B.EINKEHR_NAME_MAX}" placeholder="Name des Ortes" aria-label="Name des Ortes" value="${esc(entwurf.name)}"
              style="width:100%;box-sizing:border-box;min-height:44px;font:inherit;border-radius:12px;border:1px solid var(--edge);padding:0 10px">
            <select data-einkehr-art aria-label="Art des Ortes" style="width:100%;box-sizing:border-box;min-height:44px;font:inherit;border-radius:12px;border:1px solid var(--edge);padding:0 8px;margin-top:6px">
              ${B.EINKEHR_ARTEN.map((a) => `<option value="${a}"${entwurf.art === a ? " selected" : ""}>${esc(ARTEN[a])}</option>`).join("")}</select>
            <input data-einkehr-hinweis type="text" maxlength="${B.EINKEHR_HINWEIS_MAX}" placeholder="Hinweis, zum Beispiel: Hunde willkommen im Garten" aria-label="Hinweis" value="${esc(entwurf.hinweis)}"
              style="width:100%;box-sizing:border-box;min-height:44px;font:inherit;border-radius:12px;border:1px solid var(--edge);padding:0 10px;margin-top:6px">
            <p class="klein" data-einkehr-stelle style="margin:6px 0 0">${wahl === null ? "Tippe oben auf der Karte auf die Stelle der Strecke, an der der Ort liegt." : "Stelle gewählt. Tippe woanders hin, um sie zu ändern."}</p>
            <div style="display:flex;gap:8px;margin-top:8px"><button type="submit" class="btn btn-sun" data-einkehr-senden style="min-height:44px" ${laeuft ? "disabled" : ""}>Eintragen</button>
              <button type="button" class="btn btn-ghost" data-einkehr-abbrechen style="min-height:44px">Abbrechen</button></div></form>`;
        } else if (eink && eink.filter((k) => k.meine).length < B.EINKEHR_MAX) h += `<button type="button" class="btn btn-ghost" data-einkehr-neu style="width:100%;margin-top:8px;min-height:44px">Einkehrort eintragen</button>`;
        h += `<p class="caps" style="margin:14px 0 3px">Bewertungen</p>`;
        if (r.meine) h += `<p class="klein" data-bewertung-eigene>Das ist deine Runde. Bewerten können sie nur andere.</p>`;
        else {
          h += `<div data-bewerten><div role="group" aria-label="Sterne" style="display:flex;gap:6px;flex-wrap:wrap">${[1, 2, 3, 4, 5].map((n) =>
            `<button type="button" class="chip ${sterne === n ? "chip-on" : ""}" data-sterne="${n}" aria-pressed="${sterne === n}" aria-label="${n} ${n === 1 ? "Stern" : "Sterne"}" style="min-height:44px;margin:0">${n} ${n === 1 ? "Stern" : "Sterne"}</button>`).join("")}</div>
            <textarea data-bewertung-satz maxlength="${B.SATZ_MAX}" rows="2" placeholder="Ein Satz dazu (freiwillig)" aria-label="Ein Satz zur Runde, freiwillig"
              style="width:100%;box-sizing:border-box;font:inherit;padding:10px;border-radius:12px;border:1px solid var(--edge);margin-top:6px">${esc(entwurf.satz)}</textarea>
            <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap"><button type="button" class="btn btn-sun" data-bewertung-senden style="min-height:44px" ${laeuft ? "disabled" : ""}>${r.meineSterne ? "Bewertung ändern" : "Bewerten"}</button>
              ${r.meineSterne ? `<button type="button" class="btn btn-ghost" data-bewertung-weg style="min-height:44px">Meine Bewertung zurückziehen</button>` : ""}</div></div>`;
        }
        if (bew && bew.length) {
          for (const b of bew) h += `<div data-bew="${esc(b.id)}" style="padding:6px 0;border-top:1px solid var(--edge)"><b>${b.sterne} von 5 Sternen</b>${b.meine ? " · deine Bewertung" : ""}<br>${esc(b.satz)}
            ${b.meine ? "" : `<div style="margin-top:4px"><button type="button" class="chip" data-bew-melden="${esc(b.id)}" style="min-height:44px;margin:0">Melden</button></div>`}</div>`;
        }
        if (fehler) h += `<p class="fehler" role="alert" data-geteilte-fehler style="margin:8px 0 0">${esc(fehler)}</p>`;
        inh.innerHTML = h;
      };
      async function laden() {
        try { [eink, bew] = await Promise.all([api.einkehrLesen(r.id), api.bewertungen(r.id)]); fehler = ""; }
        catch (e) { eink = eink || []; bew = bew || []; fehler = fehlerText(e); }
        zeichnen();
      }
      mehr.addEventListener("toggle", () => {
        if (mehr.open) { offen.add(r.id); if (!eink) { zeichnen(); laden(); } } else offen.delete(r.id);
      });
      if (mehr.open) { zeichnen(); laden(); }
      const tun = async (f, ok) => {
        if (laeuft) return false;
        laeuft = true; fehler = ""; zeichnen();
        try { await f(); laeuft = false; if (ok) hinweis(ok); return true; }
        catch (e) { laeuft = false; fehler = fehlerText(e); zeichnen(); return false; }
      };
      inh.addEventListener("input", (ev) => {
        if (ev.target.closest("[data-einkehr-name]")) entwurf.name = ev.target.value;
        else if (ev.target.closest("[data-einkehr-hinweis]")) entwurf.hinweis = ev.target.value;
        else if (ev.target.closest("[data-bewertung-satz]")) entwurf.satz = ev.target.value;
      });
      inh.addEventListener("change", (ev) => { if (ev.target.closest("[data-einkehr-art]")) entwurf.art = ev.target.value; });
      inh.addEventListener("click", async (ev) => {
        const svgEl = ev.target.closest("[data-aufz-svg]");
        if (svgEl) { if (formular && abb) { wahl = naechsterPunkt(abb, r.punkte, svgEl, ev.clientX, ev.clientY); zeichnen(); } return; }
        const t = ev.target.closest("button"); if (!t || t.disabled) return;
        if (t.hasAttribute("data-sterne")) { sterne = Number(t.getAttribute("data-sterne")); zeichnen(); }
        else if (t.hasAttribute("data-bewertung-senden")) {
          if (!sterne) { fehler = "Bitte wähl 1 bis 5 Sterne."; zeichnen(); return; }
          if (await tun(() => api.bewerten(r.id, sterne, entwurf.satz), "Bewertung gespeichert.")) neuLaden();
        } else if (t.hasAttribute("data-bewertung-weg")) {
          if (await tun(() => api.bewertungZurueckziehen(r.id), "Bewertung zurückgezogen.")) neuLaden();
        } else if (t.hasAttribute("data-einkehr-neu")) { formular = true; wahl = null; fehler = ""; zeichnen(); }
        else if (t.hasAttribute("data-einkehr-abbrechen")) { formular = false; fehler = ""; zeichnen(); }
        else if (t.hasAttribute("data-einkehr-weg")) { if (await tun(() => api.einkehrZurueckziehen(t.getAttribute("data-einkehr-weg")), "Einkehrort entfernt.")) laden(); }
        else if (t.hasAttribute("data-einkehr-melden")) meldenBlatt("einkehr", t.getAttribute("data-einkehr-melden"), "diesem Einkehrort", laden);
        else if (t.hasAttribute("data-bew-melden")) meldenBlatt("bewertung", t.getAttribute("data-bew-melden"), "dieser Bewertung", neuLaden);
      });
      inh.addEventListener("submit", async (ev) => {
        const f = ev.target.closest("[data-einkehr-form]"); if (!f) return;
        ev.preventDefault();
        if (wahl === null) { fehler = "Bitte tippe auf der Karte auf die Stelle der Strecke."; zeichnen(); return; }
        const p = r.punkte[wahl];
        if (await tun(() => api.einkehrEintragen(r.id, entwurf.name, entwurf.art, entwurf.hinweis, p[0], p[1]), "Einkehrort eingetragen.")) {
          formular = false; wahl = null; entwurf.name = ""; entwurf.hinweis = ""; laden();
        }
      });
      c.querySelector("[data-geteilte-melden]")?.addEventListener("click", () => meldenBlatt("runde", r.id, "dieser Runde", neuLaden));
      const zu = c.querySelector("[data-geteilte-zurueck]");
      if (zu) zu.addEventListener("click", async () => {
        if (typeof confirm === "function" && !confirm(`Die Freigabe von „${r.name}“ zurückziehen? Bewertungen und Einkehrorte dazu verschwinden.`)) return;
        zu.disabled = true;
        try { await api.rundeZurueckziehen(r.id); if (Array.isArray(S.aufnahmen)) { const a = S.aufnahmen.find((x) => x.geteilt === r.id); if (a) { delete a.geteilt; sichern(); } } hinweis("Freigabe zurückgezogen."); neuLaden(); }
        catch (e) { zu.disabled = false; hinweis("Nicht zurückgezogen. " + fehlerText(e)); }
      });
      return c;
    }
    return { aktiv, karte, sektion };
  })();

  window.ROODLE_KONTO = { uhr: UHR, karte, anmeldenDialog, meldenDialog, blockierenDialog, loeschenDialog, GRUENDE, api, nachbarn: NB, vormerkung: VORM, hundeChat: CHAT, hunde: HUNDE, orte: ORTE, spontan: SPONTAN, dogwalker: DWK, runden: RUNDEN, aufzeichnen: AUFZ };

  // app.js startet ohne echte Wartezeit: sein erster Render kann stehen, bevor diese Datei läuft. Steht das Profil schon
  // ohne Konto-Karte da, wird es einmal neu gezeichnet, damit die Karte erscheint.
  try {
    if (typeof S !== "undefined" && S && S.profil && S.tab === "profil" && !document.getElementById("konto-karte")
        && document.querySelector('nav.leiste .n.an[data-tab="profil"]') && typeof wechsle === "function") wechsle("profil");
  } catch (e) { /* die Karte erscheint dann beim nächsten Besuch des Profils */ }
  // Dasselbe für Entdecken, Matches und Chats: wer schon angemeldet ist, sieht dort ab jetzt die Serverdaten; wer nicht
  // angemeldet ist, sieht den leeren Reiter neu, jetzt mit dem Satz, dass es mit einem Konto schon geht.
  try {
    if (NB.aktiv()) { NB.start(); HUNDE.abgleichen(); }
    else if (typeof S !== "undefined" && S && ["entdecken", "matches", "chats"].includes(S.tab) && document.querySelector("main [data-leer]")
      && typeof wechsle === "function") wechsle(S.tab);
  } catch (e) { /* dann beim nächsten Reiterwechsel */ }
  // Und die Community: Wer angemeldet ist, bekommt dort den Vormerk-Knopf im Konto statt des Links zur Seite.
  vormerkNeuZeigen();
})();
