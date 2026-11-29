/* =====================================================================
   VORLAGE FÜR EIN NEUES AUFGABENMODUL
   1. Datei kopieren, z. B. nach modules/brueche.js
   2. Felder ausfüllen und erzeuge() schreiben
   3. In index.html eine Zeile <script src="modules/brueche.js"></script> ergänzen
   Fertig: Das Spiel nimmt das Modul automatisch in Karte, Kämpfe,
   Lernstand und Elternbereich auf.
   ===================================================================== */
/*
ZZ.modul({
  id: 'mein-modul',            // eindeutig, nur Kleinbuchstaben und Bindestriche
  titel: 'Mein Modul',         // erscheint im Elternbereich
  klassen: [2, 3],             // für welche Klassen (1–4) das Modul automatisch aktiv ist
  bereich: 'zahlen',           // zahlen | raum | muster | groessen | daten | sach
  thema: 'Addition',           // freies Stichwort für die Übersicht
  typ: 'eingabe',              // eingabe (Zahlenfeld) | auswahl (Knöpfe) – pro Aufgabe überschreibbar
  stufen: 3,                   // Anzahl Schwierigkeitsstufen; die App passt sie automatisch an
  // stufenFuer: { 1: 2 },     // optional: Höchststufe je Klasse (hier Klasse 1 nur bis Stufe 2)
  // lesefrei: true,           // optional: Aufgabe kommt (fast) ohne Lesen aus – Bilder statt Text, immer mit sprich-Text.
                               //           Vorlese-Knopf wird hervorgehoben, Bild-Antworten groß untereinander (Klasse 1!)
  // skaliert: true,           // optional: erzeuge() passt den Zahlenraum selbst an ctx.klasse an,
                               //           dann startet höhere Klassen höchstens eine Stufe höher
  beschreibung: 'Was die Stufen bedeuten',

  // Wird für jede Aufgabe aufgerufen. stufe = 1..stufen
  // ctx.h    = Hilfsfunktionen: zufall(a,b), wahl(liste), mische(liste), zahlOptionen(...), name()
  // ctx.bild = Bildbausteine: zwanzigerfeld, punktreihe, zehnerEiner, uhr, geld, lineal, form, strichliste, saeulen, symbol
  // ctx.klasse = eingestellte Klasse des Kindes
  erzeuge(stufe, ctx) {
    const a = ctx.h.zufall(1, 10), b = ctx.h.zufall(1, 10);
    return {
      frage: a + ' + ' + b + ' = ☐',   // Text oder HTML
      antwort: a + b,                  // Zahl oder Text; wird als Text verglichen
      // optional:
      // typ: 'auswahl', optionen: [12, 13, 14] oder [{ wert: 'x', anzeige: '<svg…>' }],
      // bild: ctx.bild.zwanzigerfeld(a, b),
      // einheit: 'cm',
      // komma: true,                  // Zahlenfeld bekommt eine Komma-Taste; antwort dann z. B. '2,50' (2,5 und 2,50 zählen gleich)
      // hinweis: 'kleiner Tipp über der Aufgabe',
      // vorlesen: true,               // Vorlese-Knopf hervorheben (Sachaufgaben)
      // sprich: 'Wie viele Äpfel siehst du?',   // natürlicher Sprechtext fürs Vorlesen (sonst Hinweis + Frage).
                                       // In Klasse 1 wird automatisch vorgelesen – bei Bildaufgaben immer angeben!
      // Bilder ohne Lesen: ctx.bild.menge('apfel', 7), bildPlus, grosseZahl, froschStrahl, rechendreieck,
      //   rechenkette, stift, teilen (grafik/bild-objekte.js); Bild-Antworten: optionen: [{ wert, anzeige: svg }]
      erklaerung: a + ' + ' + b + ' = ' + (a + b)   // wird nach falscher Antwort gezeigt
    };
  }
});
*/
