/* Bereiche: Daten & Zufall, Sachaufgaben */
(function () {
  const h = ZZ.h;

  ZZ.modul({
    id: 'strichliste', titel: 'Strichlisten lesen', klassen: [1, 2], bereich: 'daten', thema: 'Strichliste', typ: 'eingabe', stufen: 2,
    erzeuge(stufe, ctx) {
      const n = h.zufall(stufe === 1 ? 2 : 6, stufe === 1 ? 9 : ctx.klasse < 2 ? 20 : 23);
      return { frage: 'Wie viele Striche sind das?', bild: ctx.bild.strichliste(n), antwort: n, hinweis: 'Ein Bündel sind 5 Striche.', erklaerung: Math.floor(n / 5) + ' Bündel zu 5 und ' + (n % 5) + ' einzelne: ' + n };
    }
  });

  ZZ.modul({
    id: 'diagramm', titel: 'Diagramme lesen', klassen: [2, 3], bereich: 'daten', thema: 'Säulendiagramm', typ: 'eingabe', stufen: 2,
    erzeuge(stufe, ctx) {
      const tiere = h.mische([{ name: 'Hund', farbe: '#e8a33d' }, { name: 'Katze', farbe: '#b07cff' }, { name: 'Hase', farbe: '#7ad15b' }, { name: 'Fisch', farbe: '#4d8bff' }]).slice(0, 3);
      tiere.forEach(t => { t.wert = h.zufall(1, 10); });
      if (stufe === 1) {
        const t = h.wahl(tiere);
        return { frage: 'Lieblingstiere der Klasse 2b: Wie viele Kinder mögen ' + (t.name === 'Fisch' ? 'Fische' : t.name === 'Katze' ? 'Katzen' : t.name === 'Hase' ? 'Hasen' : 'Hunde') + ' am liebsten?', bild: ctx.bild.saeulen(tiere, 10), antwort: t.wert, erklaerung: 'Die Säule geht bis ' + t.wert + '.' };
      }
      const s = tiere.reduce((a, t) => a + t.wert, 0);
      return { frage: 'Wie viele Kinder wurden insgesamt gefragt?', bild: ctx.bild.saeulen(tiere, 10), antwort: s, erklaerung: tiere.map(t => t.wert).join(' + ') + ' = ' + s };
    }
  });

  /* Sachaufgaben: Vorlagen mit Platzhaltern. Neue Geschichten einfach unten anhängen. */
  const GESCHICHTEN = [
    { stufe: 1, op: '+', text: (n, a, b) => n + ' hat ' + a + ' Murmeln. ' + n + ' bekommt ' + b + ' dazu. Wie viele Murmeln hat ' + n + ' jetzt?' },
    { stufe: 1, op: '-', text: (n, a, b) => 'Auf dem Baum sitzen ' + a + ' Vögel. ' + b + ' fliegen weg. Wie viele sitzen noch dort?' },
    { stufe: 1, op: '+', text: (n, a, b) => 'Im Bus sitzen ' + a + ' Kinder. An der Haltestelle steigen ' + b + ' ein. Wie viele Kinder sind jetzt im Bus?' },
    { stufe: 2, op: '-', text: (n, a, b) => n + ' hat ' + a + ' €. Ein Buch kostet ' + b + ' €. Wie viel Geld bleibt übrig?' },
    { stufe: 2, op: '+', text: (n, a, b) => 'In der Pause spielen ' + a + ' Kinder Fußball und ' + b + ' Kinder fangen. Wie viele Kinder spielen insgesamt?' },
    { stufe: 2, op: '-', text: (n, a, b) => 'Ein Buch hat ' + a + ' Seiten. ' + n + ' hat schon ' + b + ' Seiten gelesen. Wie viele Seiten fehlen noch?' },
    { stufe: 3, op: '*', text: (n, a, b) => 'In einer Packung sind ' + b + ' Eier. ' + n + ' kauft ' + a + ' Packungen. Wie viele Eier sind das?' },
    { stufe: 3, op: '*', text: (n, a, b) => 'Ein Tisch hat ' + b + ' Beine. Wie viele Beine haben ' + a + ' Tische?' },
    { stufe: 3, op: ':', text: (n, a, b) => n + ' verteilt ' + a * b + ' Bonbons gerecht an ' + a + ' Kinder. Wie viele bekommt jedes Kind?' }
  ];

  ZZ.modul({
    id: 'sachaufgaben', stufenFuer: { 1: 2 }, titel: 'Sachaufgaben', klassen: [1, 2, 3], bereich: 'sach', thema: 'Textaufgaben', typ: 'eingabe', stufen: 3,
    beschreibung: 'Stufe 1 bis 10, Stufe 2 bis 100, Stufe 3 mal und geteilt. Mit Vorlesen-Knopf.',
    erzeuge(stufe, ctx) {
      const g = h.wahl(GESCHICHTEN.filter(x => x.stufe === stufe));
      const n = h.name();
      let a, b, ant;
      // Mindestens 2, damit die Texte grammatisch passen ("1 fliegen weg", "1 Kinder" vermeiden)
      if (g.op === '+') { const max = stufe === 1 ? 10 : ctx.klasse === 1 ? 20 : 100; a = h.zufall(2, max - 2); b = h.zufall(2, max - a); ant = a + b; }
      else if (g.op === '-') { const max = stufe === 1 ? 10 : ctx.klasse === 1 ? 20 : 100; a = h.zufall(4, max); b = h.zufall(2, a - 1); ant = a - b; }
      else if (g.op === '*') { a = h.zufall(2, 6); b = g.text(0, 0, 4).indexOf('Beine') >= 0 ? 4 : h.wahl([6, 10]); ant = a * b; }
      else { a = h.zufall(2, 5); b = h.zufall(2, 6); ant = b; }
      const opz = { '+': ' + ', '-': ' − ', '*': ' · ', ':': ' : ' }[g.op];
      const rechnung = g.op === ':' ? (a * b) + opz + a + ' = ' + ant : a + opz + b + ' = ' + ant;
      return { frage: '<span class="sachtext">' + g.text(n, a, b) + '</span>', vorlesen: true, antwort: ant, erklaerung: 'Rechnung: ' + rechnung };
    }
  });
})();
