/* Bereich: Zahlen & Rechnen – Grundlagen Klasse 1 und 2
   Mengen erfassen, Zahlen zerlegen, Aufgabenfamilien, gerade/ungerade */
(function () {
  const h = ZZ.h;

  ZZ.modul({
    id: 'mengen-blitz', titel: 'Mengen auf einen Blick', klassen: [1], bereich: 'zahlen', thema: 'Mengen erfassen', typ: 'eingabe', stufen: 3,
    beschreibung: 'Stufe 1 ein Würfelbild, Stufe 2 zwei Würfel zusammen, Stufe 3 Zwanzigerfeld mit Fünferbündelung',
    erzeuge(stufe, ctx) {
      if (stufe === 1) { const n = h.zufall(1, 6); return { frage: 'Wie viele Punkte siehst du?', bild: ctx.bild.wuerfel(n), antwort: n, erklaerung: 'Das Würfelbild zeigt ' + n + '.' }; }
      if (stufe === 2) { const a = h.zufall(1, 6), b = h.zufall(1, 6); return { frage: 'Wie viele Punkte sind es zusammen?', bild: ctx.bild.wuerfel([a, b]), antwort: a + b, erklaerung: a + ' + ' + b + ' = ' + (a + b) }; }
      const n = h.zufall(6, 20);
      return { frage: 'Wie viele rote Plättchen?', hinweis: 'Tipp: Eine volle Reihe sind 10, eine halbe 5.', bild: ctx.bild.zwanzigerfeld(n, 0), antwort: n,
        erklaerung: n >= 10 ? '10 in der oberen Reihe und ' + (n - 10) + ' unten: ' + n : '5 und ' + (n - 5) + ' sind ' + n };
    }
  });

  ZZ.modul({
    id: 'zahlzerlegung', titel: 'Zahlen zerlegen', klassen: [1], bereich: 'zahlen', thema: 'Zahlzerlegung', typ: 'eingabe', stufen: 3,
    beschreibung: 'Zahlenhäuser. Stufe 1 bis 6, Stufe 2 bis 10 (verliebte Zahlen), Stufe 3 bis 20',
    erzeuge(stufe, ctx) {
      const dach = stufe === 1 ? h.zufall(3, 6) : stufe === 2 ? h.wahl([7, 8, 9, 10, 10]) : h.zufall(11, 20);
      // drei verschiedene Zerlegungen, eine mit Lücke
      const teile = h.mische(Array.from({ length: dach + 1 }, (_, i) => i).filter(i => stufe < 3 || i >= dach - 10)).slice(0, 3);
      const luecke = h.zufall(0, teile.length - 1), seite = h.zufall(0, 1);
      const zeilen = teile.map((a, i) => {
        const z = [a, dach - a];
        if (i === luecke) z[seite] = null;
        return z;
      });
      const bekannt = zeilen[luecke][1 - seite], ant = dach - bekannt;
      return { frage: 'Welche Zahl fehlt im Zahlenhaus?', bild: ctx.bild.zahlenhaus(dach, zeilen), antwort: ant,
        hinweis: dach === 10 ? 'Verliebte Zahlen: zusammen 10' : 'Beide Zahlen zusammen ergeben die Zahl im Dach.',
        erklaerung: bekannt + ' + ' + ant + ' = ' + dach };
    }
  });

  ZZ.modul({
    id: 'aufgabenfamilie', stufenFuer: { 1: 2 }, titel: 'Tausch- und Umkehraufgaben', klassen: [1, 2], bereich: 'zahlen', thema: 'Rechengesetze', typ: 'auswahl', stufen: 3,
    beschreibung: 'Stufe 1 Tauschaufgabe, Stufe 2 Umkehraufgabe (plus/minus), Stufe 3 Mal und Geteilt',
    erzeuge(stufe) {
      if (stufe === 1) {
        const a = h.zufall(1, 9), b = h.zufall(1, 10 - a); if (a === b) return this.erzeuge(stufe);
        const r = b + ' + ' + a;
        return { frage: a + ' + ' + b + ' = ' + (a + b), hinweis: 'Welche ist die Tauschaufgabe?', antwort: r,
          optionen: h.mische([r, (a + b) + ' − ' + a, a + ' + ' + (a + b)]), erklaerung: 'Bei der Tauschaufgabe tauschen die Zahlen den Platz: ' + r + ' = ' + (a + b) };
      }
      if (stufe === 2) {
        const a = h.zufall(3, 15), b = h.zufall(2, 20 - a), c = a + b;
        const r = c + ' − ' + b;
        return { frage: a + ' + ' + b + ' = ' + c, hinweis: 'Welche Minusaufgabe gehört dazu?', antwort: r + ' = ' + a,
          optionen: h.mische([r + ' = ' + a, c + ' − ' + a + ' = ' + (b + 1), b + ' − ' + a + ' = ' + c]).filter((x, i, l) => l.indexOf(x) === i),
          erklaerung: 'Die Umkehraufgabe rechnet zurück: ' + c + ' − ' + b + ' = ' + a };
      }
      const a = h.zufall(2, 10), b = h.zufall(2, 10); if (a === b) return this.erzeuge(stufe);
      const c = a * b;
      return { frage: a + ' · ' + b + ' = ' + c, hinweis: 'Welche Geteiltaufgabe gehört dazu?', antwort: c + ' : ' + b + ' = ' + a,
        optionen: h.mische([c + ' : ' + b + ' = ' + a, c + ' : ' + a + ' = ' + (b + 1), b + ' : ' + a + ' = ' + c]),
        erklaerung: a + ' · ' + b + ' = ' + c + ', also ' + c + ' : ' + b + ' = ' + a };
    }
  });

  ZZ.modul({
    id: 'gerade-ungerade', titel: 'Gerade und ungerade Zahlen', klassen: [2], bereich: 'zahlen', thema: 'Zahleigenschaften', typ: 'auswahl', stufen: 2,
    beschreibung: 'Stufe 1 mit Plättchen-Paaren bis 20, Stufe 2 Zahlen bis 100',
    erzeuge(stufe, ctx) {
      const n = h.zufall(1, stufe === 1 ? 20 : 100), g = n % 2 === 0;
      return { frage: 'Ist ' + n + ' gerade oder ungerade?', bild: stufe === 1 ? ctx.bild.zwanzigerfeld(n, 0) : null, antwort: g ? 'gerade' : 'ungerade', optionen: ['gerade', 'ungerade'],
        erklaerung: g ? n + ' kann man in zwei gleiche Hälften teilen: ' + n / 2 + ' + ' + n / 2 + '. Gerade Zahlen enden auf 0, 2, 4, 6 oder 8.' : 'Bei ' + n + ' bleibt beim Teilen in zwei Hälften eins übrig. Ungerade Zahlen enden auf 1, 3, 5, 7 oder 9.' };
    }
  });
})();
