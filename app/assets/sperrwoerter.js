/* roodle: feste Sperrliste für Texte von Nutzern (Vorgang 2026-12-19-1240, Roadmap roodle, Abnahme vom 15.12.2026, Fund A2).
 *
 * Apple verlangt bei Inhalten von Nutzern neben Melden und Blockieren einen Filter. Diese Liste ist vor der Prüfung festgelegt, ohne
 * KI und ohne Netz. Drei Gruppen: Beleidigungen, sexuelle Begriffe, Tierverkauf; deutsch und englisch, weil die App der Gerätesprache folgt.
 *
 * Verglichen wird Wort für Wort, nie als Teilstück (textErlaubt in www/backend.js, text_erlaubt in backend/schema-033-wortfilter.sql):
 * klein geschrieben, ä, ö, ü und ß ausgeschrieben (ae, oe, ue, ss), alles außer Buchstaben a bis z und Ziffern trennt Wörter. Ein Eintrag
 * aus mehreren Wörtern ist eine Wortfolge („welpen abzugeben“). „Schwanzwedeln“ oder „Scunthorpe“ gehen also durch.
 *
 * Bewusst nicht in der Liste, weil sie in einer Hunde-App harmlos sind: Bastard und bitch (Mischling, Hündin), Schwanz (Rute), dick
 * (deutsch für beleibt), Idiot und Penner (oft liebevoll über den eigenen Hund), Penis und Vagina (Fragen an die Tierärztin), Schutzgebühr
 * (Tierheime). Grenzen: Wer Buchstaben trennt („f i c k“) oder ersetzt („f1ck“), kommt durch; dafür bleiben Melden und Blockieren.
 *
 * Geändert wird die Liste nur bewusst, mit eigenem Commit. Danach einmal `node scripts/schema-buendeln.mjs`: Es schreibt dieselbe Liste in
 * backend/schema-033-wortfilter.sql und das Bündel. Eine Prüfung („Wortfilter“ unter „Backend: Melden, Blockieren und Konto löschen“) wird
 * rot, sobald beide sich unterscheiden. Ein Eintrag je Zeile.
 */
"use strict";
(function (wurzel) {
  const LISTE = {
    beleidigung: [
      "arschloch",
      "arschlöcher",
      "wichser",
      "hurensohn",
      "hurensöhne",
      "fotze",
      "missgeburt",
      "mistgeburt",
      "spast",
      "spasti",
      "spacko",
      "schlampe",
      "hure",
      "nutte",
      "drecksau",
      "drecksack",
      "vollidiot",
      "vollpfosten",
      "schwuchtel",
      "kanake",
      "kanaken",
      "neger",
      "fick dich",
      "verpiss dich",
      "dumme sau",
      "asshole",
      "arsehole",
      "motherfucker",
      "fuck you",
      "son of a bitch",
      "cunt",
      "dickhead",
      "retard",
      "faggot",
      "nigger",
      "nigga",
      "whore",
      "slut",
      "wanker",
    ],
    sexuell: [
      "ficken",
      "fick",
      "fickt",
      "gefickt",
      "bumsen",
      "sex",
      "sexdate",
      "sextreffen",
      "porno",
      "pornos",
      "titten",
      "wichsen",
      "dildo",
      "nacktbilder",
      "nacktfotos",
      "blowjob",
      "onlyfans",
      "porn",
      "nudes",
      "horny",
      "handjob",
      "sexting",
      "dick pic",
    ],
    tierverkauf: [
      "verkaufe",
      "zu verkaufen",
      "abzugeben",
      "welpenverkauf",
      "deckrüde",
      "deckrüden",
      "decktaxe",
      "deckakt",
      "decken lassen",
      "vhb",
      "festpreis",
      "for sale",
      "selling puppies",
      "stud service",
      "stud dog",
      "rehoming fee",
    ],
  };
  if (typeof module !== "undefined" && module.exports) module.exports = LISTE;
  else wurzel.ROODLE_SPERRWOERTER = LISTE;
})(typeof window !== "undefined" ? window : globalThis);
