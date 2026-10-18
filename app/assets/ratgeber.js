// Ratgeber (Community, Reiter „Ratgeber“). Von Hand gepflegt, nicht erzeugt, nie aus dem Netz nachgeladen.
// Ein Artikel zählt nur mit allen Feldern, sonst zeigt ihn die App nicht:
//   { id: "kurzname", titel: "…", kurz: "ein Satz für die Liste", absaetze: ["…", "…"],
//     quelle: "Name der Quelle", web: "https://…", stand: "JJJJ-MM-TT" }
// Regeln: höchstens 250 Wörter je Artikel, keine Produkt- oder Markenempfehlung, keine Diätberatung für
// kranke Tiere, jede Gesundheitsaussage steht in der genannten Quelle. Ein Gedankenstrich ist verboten.
// Die App hängt unter jeden Text selbst die Quelle und den Satz, dass er den Tierarzt nicht ersetzt.
// Stand 18.10.2026: fünf Entwürfe aus den Stichworten von Laura. Laura liest jeden Text gegen und Felix
// öffnet die Quellen einmal, bevor die Version live geht.
window.RATGEBER = { artikel: [
  { id: "nicht-fressen", titel: "Was Hunde nicht fressen sollten",
    kurz: "Schokolade, Trauben, Zwiebeln und einige mehr.",
    absaetze: [
      "Manches, das für uns harmlos ist, kann Hunden schaden. Schokolade und Kakao enthalten Theobromin, das Hunde schlecht abbauen. Weintrauben und Rosinen können Nierenversagen auslösen, schon in kleinen Mengen.",
      "Zwiebeln und Knoblauch können die roten Blutkörperchen schädigen. Xylit, ein Zuckerersatz in manchem Kaugummi und manchen Backwaren, ist für Hunde giftig. Auch Macadamianüsse gehören nicht in den Napf.",
      "Hat dein Hund etwas davon gefressen, ruf sofort die Tierarztpraxis oder den tierärztlichen Notdienst an. Warte nicht, bis Anzeichen auftreten.",
    ],
    quelle: "ASPCA, People Foods to Avoid Feeding Your Pets",
    web: "https://www.aspca.org/pet-care/animal-poison-control/people-foods-avoid-feeding-your-pets", stand: "2026-10-18" },
  { id: "menge", titel: "Wie viel Futter ist richtig?",
    kurz: "Die Packung ist ein Startwert, dein Hund zeigt den Rest.",
    absaetze: [
      "Die Angabe auf der Futterpackung ist ein Startwert. Wie viel dein Hund wirklich braucht, hängt von Alter, Bewegung und Körperbau ab.",
      "Sieh deinen Hund regelmäßig an und taste ihn ab. Die Rippen sollten sich unter einer dünnen Fettschicht gut fühlen lassen, ohne dass man sie deutlich sieht. Von oben betrachtet sollte hinter den Rippen eine Taille zu erkennen sein.",
      "Wird dein Hund merklich schwerer oder leichter, ändere die Menge in kleinen Schritten und sprich mit deiner Tierarztpraxis.",
    ],
    quelle: "WSAVA Global Nutrition Guidelines",
    web: "https://wsava.org/global-guidelines/global-nutrition-guidelines/", stand: "2026-10-18" },
  { id: "leckerli", titel: "Leckerli zählen mit",
    kurz: "Extras gehören in die Tagesration.",
    absaetze: [
      "Leckerli, Kauartikel und Reste vom Tisch sind Futter. Als Faustregel sollten solche Extras zusammen höchstens ein Zehntel der Tagesenergie ausmachen.",
      "Beim Training helfen kleine Stücke, die in Sekunden gefressen sind. Größere Mengen ziehst du am besten von der Mahlzeit im Napf ab.",
      "Bei kleinen Hunden ist die Tagesration klein, ein Stück Käse fällt dort schnell ins Gewicht.",
    ],
    quelle: "AAHA Nutrition and Weight Management Guidelines for Dogs and Cats",
    web: "https://www.aaha.org/resources/2021-aaha-nutrition-and-weight-management-guidelines-for-dogs-and-cats/", stand: "2026-10-18" },
  { id: "futterwechsel", titel: "Futter wechseln ohne Bauchweh",
    kurz: "Langsam umstellen, über mehrere Tage.",
    absaetze: [
      "Ein plötzlicher Wechsel kann Durchfall oder Erbrechen auslösen. Mische das neue Futter deshalb über mehrere Tage nach und nach unter das alte, mit jedem Tag etwas mehr.",
      "Bleibt der Kot weich oder frisst dein Hund schlecht, geh langsamer vor. Hält es an oder kommt Erbrechen dazu, frag deine Tierarztpraxis.",
    ],
    quelle: "WSAVA Global Nutrition Guidelines",
    web: "https://wsava.org/global-guidelines/global-nutrition-guidelines/", stand: "2026-10-18" },
  { id: "wasser", titel: "Frisches Wasser, zu Hause und unterwegs",
    kurz: "Ein voller Napf und etwas für die Runde.",
    absaetze: [
      "Dein Hund sollte jederzeit frisches Wasser zur Verfügung haben. Wechsle den Napf täglich und wasche ihn aus.",
      "Auf Runden nimm Wasser und einen kleinen Napf mit, vor allem bei Wärme. Pfützen und stehende Gewässer sind keine verlässliche Quelle.",
      "Trinkt dein Hund auffällig viel oder kaum, lass das in der Tierarztpraxis abklären.",
    ],
    quelle: "WSAVA Global Nutrition Guidelines",
    web: "https://wsava.org/global-guidelines/global-nutrition-guidelines/", stand: "2026-10-18" },
] };
