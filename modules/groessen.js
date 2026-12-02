/* Bereich: Größen & Messen */
(function () {
  const h = ZZ.h;

  ZZ.modul({
    id: 'geld', titel: 'Geld zählen', klassen: [1, 2], bereich: 'groessen', thema: 'Geld', typ: 'eingabe', stufen: 3,
    beschreibung: 'Stufe 1 Euro-Münzen bis 10 €, Stufe 2 mit Scheinen bis 50 €, Stufe 3 Cent bis 100 ct',
    erzeuge(stufe, ctx) {
      let werte = [], einheit = '€';
      if (stufe === 1) { const n = h.zufall(2, 5); for (let i = 0; i < n; i++) werte.push(h.wahl([100, 200])); }
      else if (stufe === 2) {
        const k1 = ctx.klasse < 2, n = h.zufall(2, k1 ? 3 : 4);           // Klasse 1: höchstens 20 €
        for (let i = 0; i < n; i++) werte.push(h.wahl(k1 ? [100, 200, 500, 1000] : [100, 200, 500, 1000, 2000]));
        while (k1 && werte.length > 2 && werte.reduce((a, b) => a + b, 0) > 2000) werte.pop();
      } else {
        einheit = 'ct'; const k1 = ctx.klasse < 2, n = h.zufall(2, 5), grenze = k1 ? 20 : 100;
        for (let i = 0; i < n; i++) werte.push(h.wahl(k1 ? [1, 2, 5, 10] : [1, 2, 5, 10, 20, 50]));
        while (werte.length > 2 && werte.reduce((a, b) => a + b, 0) > grenze) werte.pop();
      }
      werte.sort((a, b) => b - a);
      const summe = werte.reduce((a, b) => a + b, 0);
      const ant = einheit === '€' ? summe / 100 : summe;
      return { frage: 'Wie viel ' + (einheit === '€' ? 'Euro' : 'Cent') + ' sind das?', bild: ctx.bild.geld(werte), antwort: ant, einheit: einheit,
        erklaerung: werte.map(w => einheit === '€' ? w / 100 + ' €' : w + ' ct').join(' + ') + ' = ' + ant + ' ' + einheit };
    }
  });

  ZZ.modul({
    id: 'uhr', titel: 'Uhrzeit lesen', klassen: [1, 2], bereich: 'groessen', thema: 'Zeit', typ: 'auswahl', stufen: 4, stufenFuer: { 1: 2 },
    beschreibung: 'Stufe 1 volle Stunden, Stufe 2 halbe Stunden, Stufe 3 Viertelstunden, Stufe 4 auf 5 Minuten genau (Klasse 2)',
    erzeuge(stufe, ctx) {
      const minuten = stufe === 1 ? [0] : stufe === 2 ? [0, 30] : stufe === 3 ? [0, 15, 30, 45] : [5, 10, 20, 25, 35, 40, 50, 55];
      const std = h.zufall(1, 12), min = h.wahl(minuten);
      const txt = (s, m) => s + ':' + (m < 10 ? '0' : '') + m + ' Uhr';
      const richtig = txt(std, min);
      const opt = new Set([richtig]);
      opt.add(txt(std % 12 + 1, min));
      opt.add(txt(std, (min + 30) % 60));
      if (stufe === 3) opt.add(txt(std, (min + 15) % 60));
      if (stufe === 4) { opt.add(txt(std, (min + 5) % 60)); opt.add(txt(std, 60 - min)); }
      while (opt.size < 4) opt.add(txt(h.zufall(1, 12), h.wahl(minuten)));
      return { frage: 'Wie spät ist es?', bild: ctx.bild.uhr(std, min), antwort: richtig, optionen: h.mische(Array.from(opt).slice(0, 4)),
        hinweis: 'Der kurze Zeiger zeigt die Stunde, der lange die Minuten.', erklaerung: 'Es ist ' + richtig + '.' };
    }
  });

  ZZ.modul({
    id: 'laengen', titel: 'Längen messen', klassen: [2, 3], bereich: 'groessen', thema: 'Längen', typ: 'eingabe', stufen: 3,
    beschreibung: 'Stufe 1 am Lineal messen, Stufe 2 Längen addieren, Stufe 3 m und cm umrechnen',
    erzeuge(stufe, ctx) {
      if (stufe === 1) { const l = h.zufall(2, 12); return { frage: 'Wie lang ist der rote Stab?', bild: ctx.bild.lineal(l), antwort: l, einheit: 'cm', erklaerung: 'Der Stab beginnt bei 0 und endet bei ' + l + '. Er ist ' + l + ' cm lang.' }; }
      if (stufe === 2) { const a = h.zufall(5, 50), b = h.zufall(5, 49); return { frage: a + ' cm + ' + b + ' cm = ☐', antwort: a + b, einheit: 'cm', erklaerung: a + ' + ' + b + ' = ' + (a + b) }; }
      const m = h.zufall(1, 5);
      if (Math.random() < 0.5) return { frage: m + ' m = ☐ cm', antwort: m * 100, einheit: 'cm', erklaerung: '1 m = 100 cm, also ' + m + ' m = ' + m * 100 + ' cm' };
      const cm = h.zufall(1, 9) * 10;
      return { frage: m + ' m + ' + cm + ' cm = ☐ cm', antwort: m * 100 + cm, einheit: 'cm', erklaerung: m * 100 + ' cm + ' + cm + ' cm = ' + (m * 100 + cm) + ' cm' };
    }
  });
})();
