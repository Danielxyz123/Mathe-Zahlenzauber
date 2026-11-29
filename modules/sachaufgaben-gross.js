/* Bereich: Sachaufgaben – Klasse 3 und 4
   Mehrschrittige Aufgaben aus dem Alltag. Neue Geschichten einfach unten anhängen:
   jede Geschichte bekommt (name, klasse) und gibt { text, antwort, rechnung, einheit? } zurück. */
(function () {
  const h = ZZ.h;
  const tsd = n => ZZ.bild.tsd(n);
  const euro = ct => Math.floor(ct / 100) + ',' + String(ct % 100).padStart(2, '0') + ' €';

  const GESCHICHTEN = [
    // Stufe 1: zwei Rechenschritte mit kleinen Zahlen
    { stufe: 1, f: n => { const a = h.zufall(3, 8), p = h.zufall(2, 9) * 10, g = 1000;
      return { text: n + ' kauft ' + a + ' Brezeln zu je ' + p + ' ct und bezahlt mit einem 10-€-Schein. Wie viel Cent Rückgeld bekommt ' + n + '?', antwort: g - a * p, einheit: 'ct', rechnung: a + ' · ' + p + ' ct = ' + a * p + ' ct, 1000 ct − ' + a * p + ' ct = ' + (g - a * p) + ' ct' }; } },
    { stufe: 1, f: n => { const r = h.zufall(3, 6), p = h.zufall(4, 8), fehlt = h.zufall(1, 5);
      return { text: 'In der Turnhalle stehen ' + r + ' Reihen mit je ' + p + ' Stühlen. ' + fehlt + ' Stühle sind kaputt und werden weggeräumt. Wie viele Stühle bleiben?', antwort: r * p - fehlt, rechnung: r + ' · ' + p + ' = ' + r * p + ', ' + r * p + ' − ' + fehlt + ' = ' + (r * p - fehlt) }; } },
    { stufe: 1, f: n => { const s = h.zufall(20, 29), m = h.zufall(2, 4) * 5;
      return { text: 'Die Klasse 3a hat ' + s + ' Kinder. Bei einem Ausflug fährt jede Lehrerin mit höchstens ' + m + ' Kindern. Wie viele Gruppen braucht man mindestens?', antwort: Math.ceil(s / m), rechnung: s + ' : ' + m + ' = ' + Math.floor(s / m) + (s % m ? ' Rest ' + s % m + ', für die restlichen Kinder braucht man noch eine Gruppe: ' + Math.ceil(s / m) : '') }; } },
    // Stufe 2: Zeit, Größen und Geld mit mehreren Schritten
    { stufe: 2, f: n => { const start = h.zufall(14, 16) * 60 + h.wahl([0, 15, 30, 45]), d1 = h.zufall(4, 9) * 5, pause = h.wahl([10, 15, 20]), ende = start + 2 * d1 + pause;
      const z = m => Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0');
      return { text: 'Ein Fußballspiel beginnt um ' + z(start) + ' Uhr. Es gibt zwei Halbzeiten zu je ' + d1 + ' Minuten und ' + pause + ' Minuten Pause dazwischen. Wie viele Minuten vergehen vom Anpfiff bis zum Schlusspfiff?', antwort: 2 * d1 + pause, einheit: 'min', rechnung: d1 + ' + ' + pause + ' + ' + d1 + ' = ' + (2 * d1 + pause) + ' min. Das Spiel endet um ' + z(ende) + ' Uhr.' }; } },
    { stufe: 2, f: n => { const l = h.zufall(3, 9), st = h.wahl([20, 25, 50]), anz = h.zufall(2, Math.floor(l * 100 / st) - 1);
      return { text: n + ' hat ein Seil von ' + l + ' m Länge. ' + n + ' schneidet ' + anz + ' Stücke zu je ' + st + ' cm ab. Wie viele Zentimeter bleiben übrig?', antwort: l * 100 - anz * st, einheit: 'cm', rechnung: l + ' m = ' + l * 100 + ' cm. ' + anz + ' · ' + st + ' cm = ' + anz * st + ' cm. ' + l * 100 + ' − ' + anz * st + ' = ' + (l * 100 - anz * st) + ' cm' }; } },
    { stufe: 2, f: n => { const k = h.zufall(18, 28), p = h.zufall(3, 9) * 100, bus = h.zufall(10, 30) * 10;
      return { text: 'Die ' + k + ' Kinder der Klasse 4b fahren in den Zoo. Der Eintritt kostet ' + p / 100 + ' € pro Kind, der Bus kostet insgesamt ' + bus + ' €. Wie viel Euro kostet der Ausflug zusammen?', antwort: k * p / 100 + bus, einheit: '€', rechnung: k + ' · ' + p / 100 + ' € = ' + k * p / 100 + ' €, plus ' + bus + ' € = ' + (k * p / 100 + bus) + ' €' }; } },
    { stufe: 2, f: n => { const fl = h.wahl([500, 750, 1000, 1500]), anz = h.zufall(2, 6), gl = h.wahl([150, 200, 250]);
      const ges = fl * anz, rest = ges % gl;
      return { text: 'Für das Klassenfest gibt es ' + anz + ' Flaschen Saft mit je ' + fl + ' ml. Wie viele Gläser zu ' + gl + ' ml kann man ganz füllen?', antwort: Math.floor(ges / gl), rechnung: anz + ' · ' + fl + ' ml = ' + tsd(ges) + ' ml. ' + tsd(ges) + ' : ' + gl + ' = ' + Math.floor(ges / gl) + (rest ? ' Rest ' + rest + ' ml' : '') }; } },
    // Stufe 3: größere Zahlen, Klasse 4
    { stufe: 3, f: n => { const s = h.zufall(150, 450), t = h.zufall(5, 7);
      return { text: 'Eine Radfahrerin trainiert für ein Rennen und fährt jede Woche ' + s + ' km. Wie viele Kilometer fährt sie in ' + t + ' Wochen?', antwort: s * t, einheit: 'km', rechnung: s + ' · ' + t + ' = ' + tsd(s * t) + ' km' }; } },
    { stufe: 3, f: n => { const plaetze = h.wahl([1200, 1500, 2400, 3600]), verkauft = h.zufall(Math.floor(plaetze * 0.4 / 10), Math.floor(plaetze * 0.8 / 10)) * 10, morgen = h.zufall(10, Math.floor((plaetze - verkauft) / 10) - 1) * 10;
      return { text: 'Eine Halle hat ' + tsd(plaetze) + ' Plätze. Gestern wurden ' + tsd(verkauft) + ' Karten verkauft, heute ' + tsd(morgen) + '. Wie viele Plätze sind noch frei?', antwort: plaetze - verkauft - morgen, rechnung: tsd(verkauft) + ' + ' + tsd(morgen) + ' = ' + tsd(verkauft + morgen) + ', ' + tsd(plaetze) + ' − ' + tsd(verkauft + morgen) + ' = ' + tsd(plaetze - verkauft - morgen) }; } },
    { stufe: 3, f: n => { const preis = h.zufall(12, 60) * 10, raten = h.wahl([4, 5, 6, 8, 10]), anz = preis * raten;
      return { text: 'Ein Fahrrad kostet ' + anz + ' €. Familie Yilmaz bezahlt es in ' + raten + ' gleich großen Raten. Wie viel Euro kostet eine Rate?', antwort: preis, einheit: '€', rechnung: anz + ' € : ' + raten + ' = ' + preis + ' €' }; } },
    { stufe: 3, f: n => { const kg = h.zufall(3, 9), beutel = h.wahl([250, 500]), p = h.wahl([2, 3, 4]) * 50;
      const b = kg * 1000 / beutel;
      return { text: 'Ein Bauer füllt ' + kg + ' kg Kartoffeln in Beutel zu je ' + beutel + ' g. Jeder Beutel kostet ' + euro(p) + '. Wie viel Euro nimmt er ein, wenn er alle Beutel verkauft?', antwort: euro(b * p).replace(' €', ''), einheit: '€', komma: true, rechnung: kg + ' kg = ' + kg * 1000 + ' g, ' + kg * 1000 + ' : ' + beutel + ' = ' + b + ' Beutel, ' + b + ' · ' + euro(p) + ' = ' + euro(b * p) }; } }
  ];

  ZZ.modul({
    id: 'sachaufgaben-profi', stufenFuer: { 3: 2 }, titel: 'Sachaufgaben für Profis', klassen: [3, 4], bereich: 'sach', thema: 'Mehrschrittige Textaufgaben', typ: 'eingabe', stufen: 3,
    beschreibung: 'Stufe 1 zwei Rechenschritte, Stufe 2 Zeit, Größen und Geld, Stufe 3 große Zahlen. Mit Vorlesen-Knopf.',
    erzeuge(stufe) {
      const g = h.wahl(GESCHICHTEN.filter(x => x.stufe === stufe)).f(h.name());
      return { frage: '<span class="sachtext">' + g.text + '</span>', vorlesen: true, antwort: g.antwort, einheit: g.einheit, komma: g.komma, hinweis: 'Lies genau: Was ist gefragt? Welche Schritte brauchst du?', erklaerung: 'Rechnung: ' + g.rechnung };
    }
  });
})();
