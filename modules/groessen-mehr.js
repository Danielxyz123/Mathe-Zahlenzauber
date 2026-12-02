/* Bereich: Größen & Messen – Klasse 2 bis 4
   Zeitspannen, Rechnen mit Geld, Gewichte, Hohlmaße, Längen umrechnen,
   Größen schätzen, Kalender */
(function () {
  const h = ZZ.h;
  const kl = (ctx, min, max) => Math.min(max, Math.max(min, ctx.klasse || min));
  const tsd = n => ZZ.bild.tsd(n);
  const uhrzeit = min => Math.floor(min / 60) % 24 + ':' + String(min % 60).padStart(2, '0') + ' Uhr';
  const euro = ct => Math.floor(ct / 100) + ',' + String(ct % 100).padStart(2, '0') + ' €';
  const euroZahl = ct => Math.floor(ct / 100) + ',' + String(ct % 100).padStart(2, '0');   // Antwort mit Komma, z. B. 2,50

  ZZ.modul({
    id: 'zeitspannen', skaliert: true, titel: 'Zeitspannen und Zeit umrechnen', klassen: [2, 3, 4], bereich: 'groessen', thema: 'Zeit', typ: 'eingabe', stufen: 3,
    beschreibung: 'Stufe 1 Minuten innerhalb einer Stunde, Stufe 2 über die volle Stunde, Stufe 3 Einheiten umrechnen (h, min, s, Tage)',
    erzeuge(stufe, ctx) {
      const k = kl(ctx, 2, 4), schritt = k === 2 ? 5 : 1;
      if (stufe === 1) {
        const std = h.zufall(7, 17), a = h.zufall(0, 8) * 5, dauer = h.zufall(2, Math.floor((60 - a) / 5) - 1) * 5;
        if (Math.random() < 0.5) return { frage: '<span class="fragetext">Von ' + uhrzeit(std * 60 + a) + ' bis ' + uhrzeit(std * 60 + a + dauer) + '. Wie viele Minuten sind das?</span>', antwort: dauer, einheit: 'min',
          erklaerung: 'Von ' + a + ' bis ' + (a + dauer) + ' Minuten sind es ' + dauer + ' Minuten.' };
        const start = std * 60 + a;
        const opt = h.mische([uhrzeit(start + dauer), uhrzeit(start + dauer + 10), uhrzeit(start + dauer + 60), uhrzeit(start + dauer - 5)]);
        return { typ: 'auswahl', frage: '<span class="fragetext">Es ist ' + uhrzeit(start) + '. Wie spät ist es in ' + dauer + ' Minuten?</span>', antwort: uhrzeit(start + dauer), optionen: opt,
          erklaerung: uhrzeit(start) + ' + ' + dauer + ' min = ' + uhrzeit(start + dauer) };
      }
      if (stufe === 2) {
        const start = h.zufall(7, 16) * 60 + h.zufall(6, 11) * 5 + (schritt === 1 ? h.zufall(0, 4) : 0);
        const dauer = h.zufall(3, k === 2 ? 11 : 20) * 5 + (schritt === 1 ? h.zufall(0, 4) : 0);
        const ende = start + dauer;
        const bisVoll = 60 - start % 60;
        return { frage: '<span class="fragetext">Der Film beginnt um ' + uhrzeit(start) + ' und endet um ' + uhrzeit(ende) + '. Wie viele Minuten dauert er?</span>', antwort: dauer, einheit: 'min',
          erklaerung: dauer > bisVoll ? 'Bis zur vollen Stunde ' + bisVoll + ' min, dann noch ' + (dauer - bisVoll) + ' min: zusammen ' + dauer + ' min.' : 'Es sind ' + dauer + ' min.' };
      }
      const aufgaben = [
        () => { const s = h.zufall(1, 3), m = h.zufall(1, 11) * 5; return { frage: s + ' h + ' + m + ' min = ☐ min', antwort: s * 60 + m, einheit: 'min', erklaerung: '1 h = 60 min, also ' + s * 60 + ' + ' + m + ' = ' + (s * 60 + m) }; },
        () => { const s = h.zufall(2, 5); return { frage: s + ' h = ☐ min', antwort: s * 60, einheit: 'min', erklaerung: s + ' · 60 = ' + s * 60 }; },
        () => { const w = h.zufall(2, 6); return { frage: w + ' Wochen = ☐ Tage', antwort: w * 7, einheit: 'Tage', erklaerung: '1 Woche hat 7 Tage: ' + w + ' · 7 = ' + w * 7 }; }
      ];
      if (k === 4) aufgaben.push(
        () => { const m = h.zufall(2, 9); return { frage: m + ' min = ☐ s', antwort: m * 60, einheit: 's', erklaerung: '1 min = 60 s, also ' + m + ' · 60 = ' + m * 60 }; },
        () => { const t = h.zufall(2, 5); return { frage: t + ' Tage = ☐ h', antwort: t * 24, einheit: 'h', erklaerung: '1 Tag hat 24 Stunden: ' + t + ' · 24 = ' + t * 24 }; },
        () => { const m = h.zufall(1, 4), s = h.zufall(1, 11) * 5; return { frage: m + ' min ' + s + ' s = ☐ s', antwort: m * 60 + s, einheit: 's', erklaerung: m * 60 + ' s + ' + s + ' s = ' + (m * 60 + s) + ' s' }; }
      );
      return h.wahl(aufgaben)();
    }
  });

  ZZ.modul({
    id: 'geld-rechnen', skaliert: true, titel: 'Rechnen mit Geld', klassen: [2, 3, 4], bereich: 'groessen', thema: 'Geld', typ: 'eingabe', stufen: 3,
    beschreibung: 'Stufe 1 Euro und Cent umrechnen, Stufe 2 Rückgeld, Stufe 3 Einkauf mit mehreren Artikeln (Antwort in Euro mit Komma)',
    erzeuge(stufe, ctx) {
      const k = kl(ctx, 2, 4);
      if (stufe === 1) {
        const e = h.zufall(1, 9), c = h.zufall(1, 19) * 5;
        if (Math.random() < 0.5) return { frage: e + ' € + ' + c + ' ct = ☐ ct', antwort: e * 100 + c, einheit: 'ct', erklaerung: '1 € = 100 ct, also ' + e * 100 + ' ct + ' + c + ' ct = ' + (e * 100 + c) + ' ct' };
        return { frage: euro(e * 100 + c) + ' = ☐ ct', antwort: e * 100 + c, einheit: 'ct', erklaerung: 'Vor dem Komma stehen die Euro, dahinter die Cent: ' + e + ' € und ' + c + ' ct = ' + (e * 100 + c) + ' ct' };
      }
      if (stufe === 2) {
        const schein = k === 2 ? h.wahl([500, 1000]) : h.wahl([1000, 2000, 5000]);
        const step = k === 2 ? 50 : 10, preis = h.zufall(Math.ceil(100 / step), schein / step - 1) * step;
        const rueck = schein - preis;
        return { frage: '<span class="fragetext">Ein Spiel kostet ' + euro(preis) + '. Du bezahlst mit ' + schein / 100 + ' €. Wie viel Rückgeld bekommst du?</span>', antwort: euroZahl(rueck), einheit: '€', komma: true,
          hinweis: 'Gib den Betrag in Euro an, z. B. 2,50.', erklaerung: schein / 100 + ' € − ' + euro(preis) + ' = ' + euro(rueck) };
      }
      const waren = h.mische([['Hefte', 'Heft'], ['Stifte', 'Stift'], ['Brötchen', 'Brötchen'], ['Äpfel', 'Apfel'], ['Kugeln Eis', 'Kugel Eis']]);
      const [mehr, eins] = waren[0], n = h.zufall(2, k === 2 ? 4 : 8), preis = h.zufall(k === 2 ? 2 : 3, k === 2 ? 9 : 30) * (k === 2 ? 10 : 5);
      return { frage: '<span class="fragetext">1 ' + eins + ' kostet ' + euro(preis) + '. Wie viel kosten ' + n + ' ' + mehr + '?</span>', antwort: euroZahl(n * preis), einheit: '€', komma: true,
        hinweis: 'Gib den Preis in Euro an, z. B. 2,50.', erklaerung: n + ' · ' + euro(preis) + ' = ' + n + ' · ' + preis + ' ct = ' + n * preis + ' ct = ' + euro(n * preis) };
    }
  });

  ZZ.modul({
    id: 'gewichte', skaliert: true, titel: 'Gewichte: g, kg und t', klassen: [3, 4], bereich: 'groessen', thema: 'Gewichte', typ: 'eingabe', stufen: 3,
    beschreibung: 'Stufe 1 kg in g, Stufe 2 gemischte Angaben (2 kg 500 g), Stufe 3 Tonnen und Gewichte zusammenrechnen',
    erzeuge(stufe, ctx) {
      const k = kl(ctx, 3, 4);
      if (stufe === 1) { const kg = h.zufall(1, 9); return { frage: kg + ' kg = ☐ g', antwort: kg * 1000, einheit: 'g', erklaerung: '1 kg = 1000 g, also ' + kg + ' kg = ' + tsd(kg * 1000) + ' g' }; }
      if (stufe === 2) {
        const kg = h.zufall(1, 9), g = h.zufall(1, 19) * 50;
        if (Math.random() < 0.5) return { frage: kg + ' kg + ' + g + ' g = ☐ g', antwort: kg * 1000 + g, einheit: 'g', erklaerung: tsd(kg * 1000) + ' g + ' + g + ' g = ' + tsd(kg * 1000 + g) + ' g' };
        const gesamt = kg * 1000 + g;
        return { frage: tsd(gesamt) + ' g = ' + kg + ' kg ☐ g', antwort: g, einheit: 'g', erklaerung: tsd(gesamt) + ' g = ' + kg + ' kg und ' + g + ' g' };
      }
      if (k === 4 && Math.random() < 0.5) { const t = h.zufall(2, 9); return { frage: t + ' t = ☐ kg', antwort: t * 1000, einheit: 'kg', erklaerung: '1 t = 1000 kg, also ' + t + ' t = ' + tsd(t * 1000) + ' kg' }; }
      const a = h.zufall(2, 9) * 50, b = h.zufall(2, 9) * 50, c = h.zufall(1, 4) * 250;
      const s = a + b + c, rest = 2000 - s;
      if (rest > 0 && Math.random() < 0.5) return { frage: '<span class="fragetext">In der Tasche sind ' + a + ' g Käse, ' + b + ' g Wurst und ' + c + ' g Butter. Wie viel fehlt noch bis 2 kg?</span>', antwort: rest, einheit: 'g',
        erklaerung: a + ' + ' + b + ' + ' + c + ' = ' + s + ' g. 2000 g − ' + s + ' g = ' + rest + ' g' };
      return { frage: '<span class="fragetext">' + a + ' g + ' + b + ' g + ' + c + ' g = ☐ g</span>', antwort: s, einheit: 'g', erklaerung: a + ' + ' + b + ' + ' + c + ' = ' + s };
    }
  });

  ZZ.modul({
    id: 'hohlmasse', titel: 'Hohlmaße: Liter und Milliliter', klassen: [3, 4], bereich: 'groessen', thema: 'Hohlmaße', typ: 'eingabe', stufen: 3,
    beschreibung: 'Stufe 1 Messbecher ablesen, Stufe 2 l in ml umrechnen, Stufe 3 Umfüllen und Teilen',
    erzeuge(stufe, ctx) {
      if (stufe === 1) {
        const max = h.wahl([500, 1000]), schritt = max === 500 ? 50 : 100, ml = h.zufall(1, max / schritt) * schritt;
        return { frage: 'Wie viel Wasser ist im Messbecher?', bild: ctx.bild.messbecher(ml, max, schritt), antwort: ml, einheit: 'ml', erklaerung: 'Das Wasser steht bei ' + ml + ' ml.' };
      }
      if (stufe === 2) {
        const l = h.zufall(1, 9);
        if (Math.random() < 0.5) return { frage: l + ' l = ☐ ml', antwort: l * 1000, einheit: 'ml', erklaerung: '1 l = 1000 ml' };
        const ml = h.wahl([250, 500, 750]);
        return { frage: l + ' l + ' + ml + ' ml = ☐ ml', antwort: l * 1000 + ml, einheit: 'ml', erklaerung: tsd(l * 1000) + ' ml + ' + ml + ' ml = ' + tsd(l * 1000 + ml) + ' ml' };
      }
      const glas = h.wahl([100, 125, 200, 250, 500]), liter = h.zufall(1, 3);
      return { frage: '<span class="fragetext">Wie viele Gläser zu je ' + glas + ' ml kannst du mit ' + liter + ' l Saft füllen?</span>', antwort: liter * 1000 / glas,
        erklaerung: liter + ' l = ' + tsd(liter * 1000) + ' ml. ' + tsd(liter * 1000) + ' : ' + glas + ' = ' + liter * 1000 / glas };
    }
  });

  ZZ.modul({
    id: 'laengen-umrechnen', skaliert: true, titel: 'Längen: mm, cm, m und km', klassen: [3, 4], bereich: 'groessen', thema: 'Längen', typ: 'eingabe', stufen: 3,
    beschreibung: 'Stufe 1 cm in mm und m in cm, Stufe 2 km in m, Stufe 3 gemischte Angaben und Wege zusammenrechnen',
    erzeuge(stufe, ctx) {
      const k = kl(ctx, 3, 4);
      if (stufe === 1) {
        if (Math.random() < 0.5) { const cm = h.zufall(2, 15); return { frage: cm + ' cm = ☐ mm', antwort: cm * 10, einheit: 'mm', erklaerung: '1 cm = 10 mm, also ' + cm + ' cm = ' + cm * 10 + ' mm' }; }
        const cm = h.zufall(3, 9) * 10 + h.zufall(0, 9), mm = h.zufall(1, 9);
        return { frage: cm + ' cm + ' + mm + ' mm = ☐ mm', antwort: cm * 10 + mm, einheit: 'mm', erklaerung: cm * 10 + ' mm + ' + mm + ' mm = ' + (cm * 10 + mm) + ' mm' };
      }
      if (stufe === 2) {
        const km = h.zufall(1, 9);
        if (Math.random() < 0.5) return { frage: km + ' km = ☐ m', antwort: km * 1000, einheit: 'm', erklaerung: '1 km = 1000 m' };
        const m = h.zufall(1, 19) * 50;
        return { frage: km + ' km + ' + m + ' m = ☐ m', antwort: km * 1000 + m, einheit: 'm', erklaerung: tsd(km * 1000) + ' m + ' + m + ' m = ' + tsd(km * 1000 + m) + ' m' };
      }
      const a = h.zufall(2, 9) * 100 + (k === 4 ? h.zufall(0, 9) * 10 : 0), b = h.zufall(2, 9) * 100, ziel = 1000 * (k === 4 ? h.zufall(2, 3) : 2);
      if (a + b < ziel) return { frage: '<span class="fragetext">Lina läuft ' + a + ' m zum Bäcker und ' + b + ' m zur Schule. Wie viele Meter fehlen noch bis ' + ziel / 1000 + ' km?</span>', antwort: ziel - a - b, einheit: 'm',
        erklaerung: a + ' m + ' + b + ' m = ' + (a + b) + ' m. ' + tsd(ziel) + ' m − ' + (a + b) + ' m = ' + (ziel - a - b) + ' m' };
      return { frage: '<span class="fragetext">Ein Weg ist ' + a + ' m lang, ein zweiter ' + b + ' m. Wie lang sind beide zusammen?</span>', antwort: a + b, einheit: 'm', erklaerung: a + ' + ' + b + ' = ' + (a + b) };
    }
  });

  /* Größenvorstellung: [Frage, richtige Angabe, falsche Angaben] */
  const SCHAETZEN = [
    ['Wie lang ist ein Bleistift?', '15 cm', ['15 mm', '15 m', '150 cm']],
    ['Wie hoch ist eine Zimmertür?', '2 m', ['2 cm', '20 m', '2 km']],
    ['Wie lang ist ein Fußballfeld?', '100 m', ['100 cm', '10 m', '100 km']],
    ['Wie dick ist eine 1-€-Münze?', '2 mm', ['2 cm', '2 m', '20 cm']],
    ['Wie weit fährt ein Auto in einer Stunde auf der Autobahn?', '120 km', ['120 m', '12 km', '1200 km']],
    ['Wie schwer ist eine Tafel Schokolade?', '100 g', ['100 kg', '1 kg', '10 g']],
    ['Wie schwer ist ein Kind in der 3. Klasse?', '30 kg', ['30 g', '3 kg', '300 kg']],
    ['Wie schwer ist ein Auto?', '1 t', ['1 kg', '10 kg', '100 g']],
    ['Wie schwer ist ein Apfel?', '150 g', ['150 kg', '15 kg', '1 g']],
    ['Wie viel passt in eine Badewanne?', '150 l', ['150 ml', '15 ml', '1500 l']],
    ['Wie viel passt in ein Trinkglas?', '200 ml', ['200 l', '2 l', '20 l']],
    ['Wie viel passt in einen Eimer?', '10 l', ['10 ml', '100 l', '1 ml']],
    ['Wie lange dauert eine Schulstunde?', '45 min', ['45 s', '45 h', '4 h']],
    ['Wie lange putzt du deine Zähne?', '3 min', ['3 h', '3 s', '30 min']],
    ['Wie lange dauern die Sommerferien?', '6 Wochen', ['6 Tage', '6 Monate', '6 Stunden']]
  ];
  ZZ.modul({
    id: 'groessen-schaetzen', titel: 'Größen schätzen', klassen: [2, 3, 4], bereich: 'groessen', thema: 'Größenvorstellung', typ: 'auswahl', stufen: 1,
    beschreibung: 'Passende Längen, Gewichte, Hohlmaße und Zeitspannen aus dem Alltag wählen',
    erzeuge(stufe, ctx) {
      const [f, r, falsch] = h.wahl(SCHAETZEN.filter(x => ctx.klasse >= 3 || !/ t$| l$| ml$/.test(x[1])));
      return { frage: '<span class="fragetext">' + f + '</span>', hinweis: 'Was passt am besten?', antwort: r, optionen: h.mische([r, ...falsch.slice(0, 3)]),
        erklaerung: 'Ungefähr ' + r + '.' };
    }
  });

  const TAGE = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
  const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  const MONATSTAGE = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  ZZ.modul({
    id: 'kalender', stufenFuer: { 1: 2 }, titel: 'Kalender: Tage, Wochen, Monate', klassen: [1, 2, 3], bereich: 'groessen', thema: 'Zeit', typ: 'auswahl', stufen: 3,
    beschreibung: 'Stufe 1 Wochentage, Stufe 2 Monate, Stufe 3 Tage zählen und Daten berechnen',
    erzeuge(stufe) {
      if (stufe === 1) {
        const i = h.zufall(0, 6), n = h.zufall(1, 3), vor = Math.random() < 0.4;
        const ziel = TAGE[(i + (vor ? -n : n) + 7) % 7];
        return { frage: '<span class="fragetext">Heute ist ' + TAGE[i] + '. Welcher Tag ist ' + (n === 1 ? (vor ? 'gestern' : 'morgen') : n === 2 ? (vor ? 'vorgestern' : 'übermorgen') : 'in ' + n + ' Tagen') + '?</span>',
          antwort: ziel, optionen: h.mische([ziel, ...h.mische(TAGE.filter(t => t !== ziel)).slice(0, 3)]), erklaerung: 'Die Woche: ' + TAGE.join(', ') + '.' };
      }
      if (stufe === 2) {
        const i = h.zufall(0, 11), n = h.zufall(1, 4), ziel = MONATE[(i + n) % 12];
        return { frage: '<span class="fragetext">Welcher Monat kommt ' + (n === 1 ? 'nach dem ' + MONATE[i] : n + ' Monate nach dem ' + MONATE[i]) + '?</span>',
          antwort: ziel, optionen: h.mische([ziel, ...h.mische(MONATE.filter(t => t !== ziel)).slice(0, 3)]), erklaerung: 'Nach ' + MONATE[i] + ' kommen ' + MONATE.slice(i + 1).concat(MONATE).slice(0, n).join(', ') + '.' };
      }
      if (Math.random() < 0.5) {
        const m = h.zufall(0, 11), r = String(MONATSTAGE[m]);
        return { frage: 'Wie viele Tage hat der ' + MONATE[m] + '?', hinweis: 'Kein Schaltjahr', antwort: r, optionen: ['28', '30', '31'],
          erklaerung: 'Der ' + MONATE[m] + ' hat ' + r + ' Tage. Tipp: Zähle an den Fingerknöcheln ab.' };
      }
      const plus = h.wahl([7, 14, 3, 5, 10]), m = h.zufall(0, 11), tag = h.zufall(1, MONATSTAGE[m] - plus - 1);
      const ziel = tag + plus + '. ' + MONATE[m];
      return { frage: '<span class="fragetext">Heute ist der ' + tag + '. ' + MONATE[m] + '. Welches Datum ist in ' + (plus === 7 ? 'einer Woche' : plus === 14 ? 'zwei Wochen' : plus + ' Tagen') + '?</span>',
        antwort: ziel, optionen: h.mische([ziel, (tag + plus + 1) + '. ' + MONATE[m], (tag + plus - 1) + '. ' + MONATE[m], tag + '. ' + MONATE[(m + 1) % 12]]),
        erklaerung: tag + ' + ' + plus + ' = ' + (tag + plus) + ', also der ' + ziel + '.' };
    }
  });
})();
