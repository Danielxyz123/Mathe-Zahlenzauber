/* Bereiche: Raum & Form, Muster & Strukturen */
(function () {
  const h = ZZ.h;
  const NAMEN = { kreis: 'Kreis', dreieck: 'Dreieck', quadrat: 'Quadrat', rechteck: 'Rechteck', fuenfeck: 'Fünfeck', sechseck: 'Sechseck' };
  const ECKEN = { dreieck: 3, quadrat: 4, rechteck: 4, fuenfeck: 5, sechseck: 6 };
  const FARBEN = ['#7ad15b', '#ff5d73', '#4d8bff', '#ffd23f', '#b07cff'];

  ZZ.modul({
    id: 'formen', titel: 'Formen erkennen', klassen: [1, 2], bereich: 'raum', thema: 'Ebene Figuren', typ: 'auswahl', stufen: 3,
    beschreibung: 'Stufe 1 Kreis/Dreieck/Viereck, Stufe 2 Quadrat oder Rechteck, Stufe 3 Ecken zählen',
    erzeuge(stufe, ctx) {
      if (stufe === 3) {
        const f = h.wahl(Object.keys(ECKEN));
        return { typ: 'eingabe', frage: 'Wie viele Ecken hat diese Form?', bild: ctx.bild.form(f, h.wahl(FARBEN)), antwort: ECKEN[f], erklaerung: 'Ein ' + NAMEN[f] + ' hat ' + ECKEN[f] + ' Ecken.' };
      }
      const auswahl = stufe === 1 ? ['kreis', 'dreieck', 'quadrat'] : ['quadrat', 'rechteck', 'fuenfeck', 'sechseck'];
      const f = h.wahl(auswahl);
      return { frage: 'Wie heißt diese Form?', bild: ctx.bild.form(f, h.wahl(FARBEN)), antwort: NAMEN[f], optionen: h.mische(auswahl.map(x => NAMEN[x])),
        erklaerung: f === 'quadrat' ? 'Beim Quadrat sind alle Seiten gleich lang.' : f === 'rechteck' ? 'Beim Rechteck sind zwei Seiten länger als die anderen.' : 'Das ist ein ' + NAMEN[f] + '.' };
    }
  });

  ZZ.modul({
    id: 'zahlenfolgen', titel: 'Zahlenfolgen', klassen: [1, 2, 3], bereich: 'muster', thema: 'Zahlenmuster', typ: 'eingabe', stufen: 3,
    beschreibung: 'Stufe 1 +1/+2, Stufe 2 +5/+10/−2, Stufe 3 wechselnde Sprünge',
    erzeuge(stufe, ctx) {
      let folge = [], regel;
      if (stufe < 3) {
        const gross = ctx.klasse >= 2, grenze = gross ? 100 : 20;            // Klasse 1 bleibt bis 20
        const schritt = stufe === 1 ? h.wahl([1, 2]) : h.wahl(gross ? [5, 10, -2, 3, -5] : [2, 5, -1, -2, 3]);
        let start = schritt < 0 ? h.zufall(4 * -schritt, grenze) : h.zufall(0, Math.min(stufe === 1 ? 10 : 30, grenze - 4 * schritt));
        if (schritt === 5 || schritt === 10) start = h.zufall(0, Math.floor((grenze - 4 * schritt) / schritt)) * schritt;
        for (let i = 0; i < 5; i++) folge.push(start + i * schritt);
        regel = (schritt > 0 ? 'Immer + ' : 'Immer − ') + Math.abs(schritt);
      } else {
        const a = h.zufall(2, 5), b = h.zufall(1, a - 1); let n = h.zufall(1, 10);
        for (let i = 0; i < 5; i++) { folge.push(n); n += i % 2 === 0 ? a : -b; }
        regel = 'Abwechselnd + ' + a + ' und − ' + b;
      }
      const ant = folge.pop();
      return { frage: folge.join(' , ') + ' , ☐', hinweis: 'Wie geht es weiter?', antwort: ant, erklaerung: regel + '. Die nächste Zahl ist ' + ant + '.' };
    }
  });

  ZZ.modul({
    id: 'formenmuster', titel: 'Formenmuster fortsetzen', klassen: [1], bereich: 'muster', thema: 'Muster', typ: 'auswahl', stufen: 2,
    erzeuge(stufe, ctx) {
      const alle = h.mische(['kreis', 'dreieck', 'quadrat', 'stern']);
      const muster = stufe === 1 ? [alle[0], alle[1]] : h.wahl([[alle[0], alle[1], alle[2]], [alle[0], alle[0], alle[1]]]);
      const laenge = muster.length * 2 + h.zufall(0, muster.length - 1);
      const reihe = []; for (let i = 0; i < laenge; i++) reihe.push(muster[i % muster.length]);
      const ant = muster[laenge % muster.length];
      return { frage: '<span class="musterreihe">' + reihe.map(ctx.bild.symbol).join('') + '<span class="luecke">?</span></span>', hinweis: 'Was kommt als Nächstes?',
        antwort: ant, optionen: alle.slice(0, 3).concat(alle.slice(0, 3).indexOf(ant) < 0 ? [ant] : []).map(f => ({ wert: f, anzeige: ctx.bild.symbol(f) })),
        erklaerung: 'Das Muster wiederholt sich immer wieder.' };
    }
  });
})();
