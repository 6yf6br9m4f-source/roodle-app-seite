/* roodle Konto-Oberfläche für Version 1.1: Anmelden, Profil ins Konto und zurück, Abmelden, Konto löschen (Apple 5.1.1),
 * Melden und Blockieren (Apple 1.2).
 *
 * Diese Datei ist inaktiv, solange backend-konfig.js leer ist oder fehlt. Version 1.0 lädt sie nicht (index.html).
 * Sie liest den Zustand S und ruft die Funktionen von app.js (sichern, starteApp, statusBand, dialogFokus, escFalle),
 * wie jedes klassische Skript neben app.js es kann. Sie schreibt nichts in den Schlüssel roodle-app, außer wenn die
 * Nutzerin ausdrücklich ihr Profil aus dem Konto holt oder die lokalen Daten beim Löschen mitnehmen lässt.
 *
 * Ehrlich: offline steht da "offline", ein Fehler heißt "nicht gespeichert" oder "nicht gelöscht", und nach einem
 * Fehler bleibt der Dialog offen, damit nichts so aussieht, als wäre es gelungen.
 */
"use strict";
(function () {
  const B = window.ROODLE_BACKEND, K = window.ROODLE_KONFIG;
  if (!B || !K || !K.url || !K.anonKey) return;
  let api;
  try { api = B.erzeuge({ url: K.url, anonKey: K.anonKey }); } catch (e) { return; }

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
  const FEHLERZEILE = `<p class="fehler" id="ko-fehler" role="alert" style="display:none"></p>`;

  // ---------- Konto-Karte im Profil ----------
  function zeichne(k) {
    const nutzer = api.angemeldet() ? api.nutzer() : null;
    const offline = api.status() === "offline";
    k.innerHTML = `<p class="caps" style="margin-bottom:2px">Konto</p>
      ${nutzer
        ? `<p class="klein" style="margin:0 0 6px">Angemeldet als ${esc(nutzer.email)}</p>
           ${offline ? `<p class="klein" role="status" style="margin:0 0 6px">Offline: Änderungen am Konto gehen erst wieder mit Netz.</p>` : ""}
           ${zeile("uebernehmen", "Profil ins Konto übernehmen", "Dein Profil und Hundefoto von diesem Gerät")}
           ${zeile("holen", "Profil aus dem Konto holen", "Ersetzt das Profil auf diesem Gerät")}
           ${zeile("blockierte", "Blockierte", "Wen du blockiert hast, aufheben")}
           ${zeile("abmelden", "Abmelden", "Dein Profil auf diesem Gerät bleibt")}
           ${zeile("loeschen", "Konto löschen", "Profil, Fotos, Matches und Nachrichten endgültig entfernen")}`
        : `<p class="klein" style="margin:0 0 8px">Mit einem Konto bleibt dein Profil erhalten, und du holst es auf ein anderes Gerät. Nachbarn sehen und euch schreiben kommt in einer späteren Version. Ohne Passwort: roodle schickt dir eine Mail mit Link und Code.</p>
           <button type="button" class="btn btn-sun" data-ko="anmelden">Anmelden</button>`}`;
  }
  function neuzeichnen() { const k = document.getElementById("konto-karte"); if (k) zeichne(k); }
  api.beiStatus(neuzeichnen);

  function karte() {
    const k = el(`<section class="card" id="konto-karte" style="padding:12px 16px;margin-top:13px" aria-label="Konto"></section>`);
    zeichne(k);
    k.addEventListener("click", (e) => {
      const b = e.target.closest("[data-ko]"); if (!b) return;
      ({ anmelden: anmeldenDialog, uebernehmen: uebernehmenDialog, holen: holenDialog, blockierte: blockierteDialog,
         abmelden: abmelden, loeschen: loeschenDialog }[b.dataset.ko] || (() => {}))();
    });
    return k;
  }

  // ---------- Anmelden ----------
  function anmeldenDialog() {
    let mail = "";
    const o = blatt("Anmelden", `
      <div id="ko-schritt1">
        <p class="klein" style="margin:0 0 10px">Ohne Passwort: roodle schickt dir eine Mail mit einem Link und einem Code. Beides gilt nur kurz und nur einmal.</p>
        <input id="ko-mail" type="email" autocomplete="email" inputmode="email" autocapitalize="none" placeholder="deine@mail.de" aria-label="E-Mail-Adresse" style="width:100%">
      </div>
      <div id="ko-schritt2" style="display:none">
        <p class="klein" id="ko-gesendet" style="margin:0 0 10px"></p>
        <input id="ko-code" type="text" inputmode="numeric" autocomplete="one-time-code" placeholder="Code aus der Mail" aria-label="Code aus der Mail" style="width:100%">
      </div>
      ${FEHLERZEILE}
      <div class="aktionen"><button type="button" class="btn btn-ghost" id="ko-zu">Abbrechen</button><button type="button" class="btn btn-sun" id="ko-weiter">Link senden</button></div>`);
    const weiter = o.querySelector("#ko-weiter");
    o.querySelector("#ko-zu").onclick = () => o.remove();
    let schritt = 1;
    weiter.onclick = async () => {
      weiter.disabled = true; meldung(o, "");
      try {
        if (schritt === 1) {
          mail = o.querySelector("#ko-mail").value;
          await api.linkAnfordern(mail, istApp ? undefined : location.origin + location.pathname);
          schritt = 2;
          o.querySelector("#ko-schritt1").style.display = "none";
          o.querySelector("#ko-schritt2").style.display = "";
          o.querySelector("#ko-gesendet").textContent = `Wir haben eine Mail an ${mail.trim()} geschickt. ${istApp ? "Gib den Code aus der Mail hier ein." : "Tipp dort auf den Link, oder gib hier den Code ein."}`;
          weiter.textContent = "Anmelden";
          o.querySelector("#ko-code").focus();
        } else {
          const nutzer = await api.codePruefen(mail, o.querySelector("#ko-code").value);
          o.remove(); hinweis(`Angemeldet als ${nutzer.email}.`); neuzeichnen();
          profilAnbieten();
        }
      } catch (e) { meldung(o, fehlerText(e)); }
      weiter.disabled = false;
    };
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
      } catch (e) { meldung(o, "Nicht gespeichert. " + fehlerText(e)); }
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
    neuzeichnen(); hinweis("Abgemeldet. Dein Profil auf diesem Gerät bleibt.");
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
        if (o.querySelector("#ko-lokal").checked) {
          localStorage.removeItem("roodle-app");
          if (typeof entwurfLoeschen === "function") entwurfLoeschen();
          location.reload();
          return;
        }
        o.remove(); neuzeichnen(); hinweis("Dein Konto ist gelöscht.");
      } catch (e) { meldung(o, "Dein Konto wurde nicht gelöscht. " + fehlerText(e)); ja.disabled = false; }
    };
  }

  // ---------- Melden und Blockieren (Apple 1.2) ----------
  const GRUENDE = [["belaestigung", "Belästigung oder Drohung"], ["unangemessen", "Unangemessene Inhalte"],
    ["fake", "Fälschung oder Fake-Profil"], ["gefahr", "Gefahr für Mensch oder Tier"], ["anderes", "Etwas anderes"]];
  // person: { id, name }. danach(): wird nach dem Erfolg gerufen, damit die Ansicht die Person entfernen kann.
  function meldenDialog(person, danach) {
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
        await api.melden(person.id, o.querySelector('input[name="ko-grund"]:checked').value, o.querySelector("#ko-text").value);
        o.remove();
        const o2 = blatt("Danke", `<p class="klein" style="margin:0 0 10px">Die Meldung ist beim roodle-Team angekommen. Willst du ${name} auch blockieren?</p>
          <div class="aktionen"><button type="button" class="btn btn-ghost" id="ko-fertig">Nur melden</button><button type="button" class="btn btn-sun" id="ko-block">Auch blockieren</button></div>`);
        o2.querySelector("#ko-fertig").onclick = () => { o2.remove(); if (danach) danach("gemeldet"); };
        o2.querySelector("#ko-block").onclick = () => { o2.remove(); blockierenDialog(person, danach); };
      } catch (e) { meldung(o, "Nicht gemeldet. " + fehlerText(e)); ja.disabled = false; }
    };
  }
  function blockierenDialog(person, danach) {
    const name = esc(person.name || "diese Person");
    const o = blatt("Blockieren", `
      <p class="klein" style="margin:0 0 10px">${name} sieht dich dann nicht mehr, ihr könnt euch nicht schreiben, und ein Match mit ${name} verschwindet bei euch beiden. Aufheben kannst du das im Profil unter Konto, Blockierte.</p>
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
  async function blockierteDialog() {
    const o = blatt("Blockierte", `<div id="ko-liste"><p class="klein">Einen Moment.</p></div>${FEHLERZEILE}
      <div class="aktionen"><button type="button" class="btn btn-sun" id="ko-zu">Schließen</button></div>`);
    o.querySelector("#ko-zu").onclick = () => o.remove();
    const liste = o.querySelector("#ko-liste");
    const zeigen = async () => {
      const rows = await api.blockierte();
      liste.innerHTML = rows.length
        ? rows.map((r) => `<div style="display:flex;align-items:center;gap:8px;justify-content:space-between;padding:6px 0"><span>${esc(r.name || "Eine Person")}</span><button type="button" class="btn btn-ghost" data-auf="${esc(r.an)}">Aufheben</button></div>`).join("")
        : `<p class="klein">Du hast niemanden blockiert.</p>`;
    };
    liste.addEventListener("click", async (e) => {
      const b = e.target.closest("[data-auf]"); if (!b) return;
      b.disabled = true; meldung(o, "");
      try { await api.blockadeAufheben(b.dataset.auf); await zeigen(); }
      catch (err) { meldung(o, "Nicht aufgehoben. " + fehlerText(err)); b.disabled = false; }
    });
    try { await zeigen(); } catch (e) { liste.innerHTML = ""; meldung(o, fehlerText(e)); }
  }

  // ---------- Rückkehr aus dem Link in der Mail (Web) ----------
  // Die Sitzung steht hinter # in der Adresse. Sie wird sofort aus der Adresszeile genommen und beim Server geprüft.
  if (/[#&](access_token|error_code)=/.test(location.hash)) {
    const adresse = location.href;
    history.replaceState(null, "", location.pathname + location.search);
    api.sitzungAusAdresse(adresse).then((ok) => { if (ok) { hinweis("Angemeldet."); neuzeichnen(); profilAnbieten(); } }, (e) => hinweis(fehlerText(e)));
  }

  window.ROODLE_KONTO = { karte, anmeldenDialog, meldenDialog, blockierenDialog, loeschenDialog, GRUENDE, api };

  // app.js startet ohne echte Wartezeit: sein erster Render kann stehen, bevor diese Datei läuft. Steht das Profil schon
  // ohne Konto-Karte da, wird es einmal neu gezeichnet, damit die Karte erscheint.
  try {
    if (typeof S !== "undefined" && S && S.profil && S.tab === "profil" && !document.getElementById("konto-karte")
        && document.querySelector('nav.leiste .n.an[data-tab="profil"]') && typeof wechsle === "function") wechsle("profil");
  } catch (e) { /* die Karte erscheint dann beim nächsten Besuch des Profils */ }
})();
