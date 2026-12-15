/* roodle - Sprachwechsel Deutsch/Englisch (22.10.2026, Laura und Felix: „die Option eines Sprachwechsels auf Englisch“).
 *
 * Deutsch ist die Quellsprache und bleibt der Standard. Die App schreibt ihre Texte weiter auf Deutsch; ist Englisch gewählt,
 * übersetzt diese Datei, was auf den Bildschirm kommt: Textknoten und die Attribute placeholder, aria-label, title und alt,
 * dazu den Seitentitel und die Meldungen von confirm, alert und prompt. Das Wörterbuch steht in sprache-en-*.js
 * (window.ROODLE_EN_TEILE): `exakt` für feste Sätze, `muster` für Sätze mit Lücken ({0}, {1}; {n0} für eine Zahl, deren Dezimal-
 * komma zum Punkt wird). Was das Wörterbuch nicht kennt, bleibt wie es ist: Eigennamen, Städte, Straßen und alles, was Menschen
 * selbst eingeben, werden nicht angefasst. Rechtstexte (Datenschutz, Anbieter, Nutzungsbedingungen) stehen nicht im Wörterbuch
 * und bleiben deutsch, bis eine geprüfte englische Fassung freigegeben ist.
 *
 * Ohne Englisch tut diese Datei nichts außer dem Schalter: Das Wörterbuch wird dann nicht einmal gebaut.
 * Der Wechsel lädt die Seite neu (kein Zustand, der halb übersetzt zurückbleibt).
 * Gespeichert wird die Wahl in der App im Stand (S.sprache im Schlüssel roodle-app, gesetzt von app.js über
 * ROODLE_SPRACHE.speichern), auf der Landingpage im eigenen Schlüssel roodle-sprache (<html data-sprache-speicher="eigen">).
 * Die App unter derselben Adresse nimmt diesen Schlüssel als Vorgabe, solange sie selbst noch keine Wahl kennt.
 * Eine Kopie dieser Datei liegt in site/sprache.js; eine Prüfung hält beide gleich.
 */
(function () {
  "use strict";
  var W = window, D = document;
  var EIGEN = D.documentElement.getAttribute("data-sprache-speicher") === "eigen";

  function gespeichert() {
    try {
      var eigen = W.localStorage.getItem("roodle-sprache");
      if (EIGEN) return eigen;
      // Ein unlesbarer Stand der App nimmt der Wahl der Landingpage nicht die Sprache (Vorgang 2026-12-07-1357).
      var s = null;
      try { s = JSON.parse(W.localStorage.getItem("roodle-app") || "null"); } catch (e2) { s = null; }
      var w = s && typeof s === "object" ? s.sprache : null;
      return w === "en" || w === "de" ? w : eigen;
    } catch (e) { return null; }
  }
  var LANG = gespeichert() === "en" ? "en" : "de";

  var API = W.ROODLE_SPRACHE = { lang: LANG, speichern: null, uebersetze: function (s) { return s; }, eintraege: null };

  function speichernRoh(l) {
    try { W.localStorage.setItem("roodle-sprache", l); } catch (e) { /* voll oder gesperrt */ }
  }
  function wahl(l) {
    if (l !== "en") l = "de";
    if (l === LANG) return;
    try { if (typeof API.speichern === "function") API.speichern(l); else speichernRoh(l); } catch (e) { /* egal */ }
    W.location.reload();
  }
  API.wahl = wahl;

  function schalter() {
    var gr = D.getElementById("sprachwahl");
    if (!gr) return;
    var knoepfe = gr.querySelectorAll("[data-sprache]");
    for (var i = 0; i < knoepfe.length; i++) {
      (function (b) {
        b.setAttribute("aria-pressed", b.getAttribute("data-sprache") === LANG ? "true" : "false");
        b.onclick = function () { wahl(b.getAttribute("data-sprache")); };
      })(knoepfe[i]);
    }
  }
  schalter();
  if (LANG !== "en") return;

  D.documentElement.lang = "en";

  // ---------- Wörterbuch ----------
  var EXAKT = Object.create(null), MUSTER = [], REGELN = [];
  function huelle(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  // Leerraum zusammenziehen und Anführungszeichen vereinheitlichen („…“, “…”, "…" sind für den Abgleich dasselbe)
  function norm(s) { return s.replace(/\s+/g, " ").replace(/[„“”‟]/g, '"').replace(/[‚‘’‛]/g, "'").trim(); }
  function kompiliere(de, en) {
    var teile = de.split(/(\{n?\d\})/), re = "^", lit = "", namen = [];
    for (var i = 0; i < teile.length; i++) {
      var t = teile[i];
      if (/^\{n?\d\}$/.test(t)) {
        var zahl = t.charAt(1) === "n";
        namen.push([t.replace(/\D/g, ""), zahl]);
        re += zahl ? "(\\d+(?:[.,]\\d+)?)" : "(.+?)";
      } else { re += huelle(t); if (t.length > lit.length) lit = t; }
    }
    return { re: new RegExp(re + "$"), lit: lit, namen: namen, en: en, laenge: de.length };
  }
  // Seit 22.10.2026 schreibt die App kein „ - “ mehr als Satzverbinder, sondern Punkt, Doppelpunkt, Komma oder Mittelpunkt.
  // Das Wörterbuch trägt die alten Schlüssel noch; jeder Schlüssel mit „ - “ gilt deshalb auch in den vier neuen Schreibweisen.
  function neuSchreibweisen(de) {
    if (de.indexOf(" - ") < 0) return [];
    var tl = de.split(" - ");
    var satz = tl.map(function (t, i) { return i ? t.charAt(0).toUpperCase() + t.slice(1) : t; }).join(". ");
    return [tl.join(": "), tl.join(", "), tl.join(" · "), satz];
  }
  var teile = W.ROODLE_EN_TEILE || [];
  for (var ti = 0; ti < teile.length; ti++) {
    var ex = teile[ti].exakt || {}, mu = teile[ti].muster || [];
    if (teile[ti].regeln) REGELN = REGELN.concat(teile[ti].regeln);
    for (var k in ex) if (Object.prototype.hasOwnProperty.call(ex, k)) {
      var nk = norm(k), nv = neuSchreibweisen(nk);
      EXAKT[nk] = ex[k];
      for (var vi = 0; vi < nv.length; vi++) if (EXAKT[nv[vi]] === undefined) EXAKT[nv[vi]] = ex[k];
    }
    for (var mi = 0; mi < mu.length; mi++) {
      try {
        var nm = norm(mu[mi][0]), alle = [nm].concat(neuSchreibweisen(nm));
        for (var ai = 0; ai < alle.length; ai++) MUSTER.push(kompiliere(alle[ai], mu[mi][1]));
      } catch (e) { /* ein kaputtes Muster fällt der Prüfung auf */ }
    }
  }
  MUSTER.sort(function (a, b) { return b.lit.length - a.lit.length || b.laenge - a.laenge; });
  API.eintraege = { exakt: EXAKT, muster: MUSTER.length };

  var KUERZEL = /\b(ca|bzw|ggf|inkl|Nr|St|Dr|z|B)\. /g, SATZGRENZE = /[.!?] +[A-ZÄÖÜ"(]/;
  var WOCHENTAGE = { "Mo": "Mon", "Di": "Tue", "Mi": "Wed", "Do": "Thu", "Fr": "Fri", "Sa": "Sat", "So": "Sun" };

  function muster(m) {
    for (var i = 0; i < MUSTER.length; i++) {
      var p = MUSTER[i];
      if (p.lit && m.indexOf(p.lit) < 0) continue;
      var r = p.re.exec(m);
      if (!r) continue;
      var werte = {}, quer = false;
      for (var k = 0; k < p.namen.length; k++) {
        var n = p.namen[k], v = r[k + 1];
        // Eine Lücke darf keine Satzgrenze überspringen: „{0}." würde sonst mehrere Sätze auf einmal schlucken
        if (SATZGRENZE.test(v.replace(KUERZEL, "$1.\u0002"))) { quer = true; break; }
        werte[n[0]] = n[1] ? v.replace(",", ".") : kern(v);
      }
      if (quer) continue;
      return p.en.replace(/\{n?(\d)\}/g, function (_, d) { return werte[d] !== undefined ? werte[d] : ""; });
    }
    return null;
  }
  // Ein Stück Text ohne führende und folgende Leerzeichen. Gibt das Stück unverändert zurück, wenn nichts passt.
  function kern(m) {
    if (EXAKT[m] !== undefined) return EXAKT[m];
    var mu = muster(m);
    if (mu !== null) return mu;
    // Regeln für Texte, die die Daten aus Bausteinen zusammensetzen (z. B. die Rundenbeschreibungen): [RegExp, function (treffer, kern)].
    for (var ri = 0; ri < REGELN.length; ri++) {
      var rt = REGELN[ri][0].exec(m);
      if (rt) { var rr = REGELN[ri][1](rt, kern); if (typeof rr === "string") return rr; }
    }
    var wt = /^(Mo|Di|Mi|Do|Fr|Sa|So)\.,/.exec(m);
    if (wt) return WOCHENTAGE[wt[1]] + ", " + kern(m.slice(wt[0].length).trim());
    // Eine Dezimalzahl allein: Komma wird Punkt (2,5 -> 2.5)
    if (/^\d+,\d+$/.test(m)) return m.replace(",", ".");
    // Ein Trennpunkt am Anfang gehört nicht zum Text dahinter
    if (m.indexOf("· ") === 0) { var rest = kern(m.slice(2)); return rest === m.slice(2) ? m : "· " + rest; }
    if (m.indexOf(" · ") > -1) {
      var teile2 = m.split(" · "), geaendert = false;
      for (var i = 0; i < teile2.length; i++) { var t = kern(teile2[i]); if (t !== teile2[i]) { teile2[i] = t; geaendert = true; } }
      if (geaendert) return teile2.join(" · ");
    }
    if (/[.!?] /.test(m)) {
      // Kürzel wie „ca. 45" sind keine Satzgrenze: vor dem Teilen schützen, danach zurückholen
      // Nur teilen, wenn wirklich mehr als ein Satz entsteht: „zurück ca. 140 Min" bleibt nach dem Schutz ein Stück, und kern()
      // auf dasselbe Stück lief bis zum Stapelüberlauf (22.11.2026, Isarufer-Weg). Der Fehler brach die Übersetzung aller übrigen
      // Änderungen desselben Durchgangs ab, die Kartenbeschriftung blieb deutsch.
      var saetze = m.replace(KUERZEL, "$1.\u0002").replace(/([.!?]) +/g, "$1\u0001").split("\u0001"), neu = false;
      if (saetze.length < 2) return m;
      for (var j = 0; j < saetze.length; j++) {
        var satz = saetze[j].replace(/\u0002/g, " "), s = kern(satz);
        if (s !== satz) neu = true;
        saetze[j] = s;
      }
      if (neu) return saetze.join(" ");
    }
    return m;
  }
  function ue(s) {
    if (typeof s !== "string" || !s) return s;
    var m = norm(s);
    if (!m) return s;
    var r = kern(m);
    if (r === m) return s;
    return /^\s/.test(s) ? " " + r + (/\s$/.test(s) ? " " : "") : r + (/\s$/.test(s) ? " " : "");
  }
  API.uebersetze = ue;

  // ---------- Bildschirm ----------
  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, NOSCRIPT: 1, CODE: 1 };
  var ATTR = ["placeholder", "aria-label", "title", "alt"];
  var gesetzt = new WeakMap(), attrGesetzt = new WeakMap();

  function knoten(n) {
    var p = n.parentNode;
    if (!p || SKIP[p.nodeName]) return;
    if (p.closest && p.closest('[translate="no"]')) return;
    var alt = n.data;
    if (gesetzt.get(n) === alt) return;
    var neu = ue(alt);
    if (neu !== alt) { gesetzt.set(n, neu); n.data = neu; }
  }
  function attribute(e) {
    if (e.nodeType !== 1 || (e.closest && e.closest('[translate="no"]'))) return;
    for (var i = 0; i < ATTR.length; i++) {
      var a = ATTR[i];
      if (!e.hasAttribute(a)) continue;
      var w = e.getAttribute(a), g = attrGesetzt.get(e);
      if (g && g[a] === w) continue;
      var neu = ue(w);
      if (neu !== w) {
        if (!g) { g = {}; attrGesetzt.set(e, g); }
        g[a] = neu;
        e.setAttribute(a, neu);
      }
    }
  }
  function durchlaufe(wurzel) {
    if (wurzel.nodeType === 3) return knoten(wurzel);
    if (wurzel.nodeType !== 1) return;
    attribute(wurzel);
    var gang = D.createTreeWalker(wurzel, 5), n;
    while ((n = gang.nextNode())) { if (n.nodeType === 3) knoten(n); else attribute(n); }
  }

  var mo = new MutationObserver(function (liste) {
    // Jede Änderung für sich: ein Fehler an einer Stelle lässt die übrigen nicht unübersetzt stehen.
    for (var i = 0; i < liste.length; i++) {
      var r = liste[i];
      try {
        if (r.type === "childList") { for (var j = 0; j < r.addedNodes.length; j++) durchlaufe(r.addedNodes[j]); }
        else if (r.type === "characterData") knoten(r.target);
        else if (r.type === "attributes") attribute(r.target);
      } catch (e) { /* die Stelle bleibt deutsch, die Prüfung „Englisch für München“ findet sie */ }
    }
  });
  mo.observe(D.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR });
  if (D.title) D.title = ue(D.title);
  var beschreibung = D.querySelectorAll('meta[name="description"], meta[property="og:title"], meta[property="og:description"]');
  for (var bi = 0; bi < beschreibung.length; bi++) beschreibung[bi].setAttribute("content", ue(beschreibung[bi].getAttribute("content") || ""));
  durchlaufe(D.documentElement);

  // Rückfragen des Systems (confirm, alert, prompt) laufen nicht über den Bildschirm.
  ["confirm", "alert", "prompt"].forEach(function (name) {
    var orig = W[name];
    if (typeof orig !== "function") return;
    W[name] = function (nachricht) { arguments[0] = ue(String(nachricht == null ? "" : nachricht)); return orig.apply(W, arguments); };
  });
})();
