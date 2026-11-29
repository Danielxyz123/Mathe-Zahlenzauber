/* =====================================================================
   ZAHLENZAUBER – Lehrplan: Ab welchem Quartal kommt ein Thema dran?
   Das Schuljahr hat 4 Quartale: 1. Aug–Okt, 2. Nov–Jan, 3. Feb–Apr, 4. Mai–Jul.
   Eintrag 'modul-id': { klasse: abQuartal } – das Modul ist in dieser Klasse erst ab diesem
   Quartal automatisch aktiv. Fehlt ein Eintrag, ist das Modul ab dem 1. Quartal dabei.
   Grobe Orientierung an den gängigen Schulbüchern; die Reihenfolge variiert je Bundesland.
   Zusätzlich wächst bei neuen Themen der Klasse die höchste Stufe mit dem Quartal (kern/engine.js).
   Eltern können jedes Modul im Elternbereich trotzdem an- oder abschalten.
   ===================================================================== */
ZZ.lehrplan = {
  // Klasse 1: erst Mengen und Zahlen bis 10, dann Plus/Minus, ab dem 3. Quartal bis 20, Geld und Uhr
  // (zaehlen, mehr-weniger, zahl-menge, bild-rechnen, laengen-vergleich sind ab dem 1. Quartal dabei)
  'frosch': { 1: 2 }, 'rechenkette': { 1: 2 }, 'teilen-bild': { 1: 3 }, 'rechendreieck': { 1: 3 },
  'minus-10': { 1: 2 }, 'nachbarzahlen': { 1: 2 }, 'aufgabenfamilie': { 1: 2 }, 'zahlenfolgen': { 1: 2 },
  'sachaufgaben': { 1: 2 }, 'zahlenmauer': { 1: 2 },
  'rechnen-20': { 1: 3 }, 'zehner-einer': { 1: 3 }, 'verdoppeln': { 1: 3 }, 'geld': { 1: 3 },
  'zahlenstrahl': { 1: 3 }, 'kalender': { 1: 3 }, 'koerper': { 1: 3 },
  'uhr': { 1: 4 },

  // Klasse 2: Zahlenraum bis 100, dann Einmaleins, später Geteilt, Zeit und Daten
  'einmaleins': { 2: 2 }, 'laengen': { 2: 2 }, 'gerade-ungerade': { 2: 2 }, 'geld-rechnen': { 2: 2 },
  'wuerfelgebaeude': { 2: 2 }, 'zahlenraetsel': { 2: 2 },
  'geteilt': { 2: 3 }, 'zeitspannen': { 2: 3 }, 'groessen-schaetzen': { 2: 3 }, 'symmetrie': { 2: 3 },
  'tabellen-diagramme': { 2: 3 }, 'diagramm': { 2: 3 },
  'wahrscheinlichkeit': { 2: 4 }, 'kombinatorik': { 2: 4 },

  // Klasse 3: Zahlenraum bis 1000, dann schriftlich addieren, später subtrahieren und Größen
  'runden': { 3: 2 }, 'malnehmen-gross': { 3: 2 }, 'teilen-rest': { 3: 2 }, 'schriftlich-plus': { 3: 2 },
  'gewichte': { 3: 2 }, 'laengen-umrechnen': { 3: 2 }, 'planquadrate': { 3: 2 }, 'folgen-profi': { 3: 2 },
  'sachaufgaben-profi': { 3: 2 },
  'schriftlich-minus': { 3: 3 }, 'ueberschlag': { 3: 3 }, 'rechenregeln': { 3: 3 }, 'hohlmasse': { 3: 3 },
  'flaeche-umfang': { 3: 3 }, 'wuerfelnetze': { 3: 3 }, 'tabellen-fortsetzen': { 3: 3 },
  'teiler-vielfache': { 3: 4 },

  // Klasse 4: Zahlenraum bis zur Million, dann schriftlich multiplizieren, später dividieren
  'schriftlich-mal': { 4: 2 },
  'schriftlich-geteilt': { 4: 3 }
};
