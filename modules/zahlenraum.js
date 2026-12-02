/* Bereich: Zahlen & Rechnen – Zahlenraum für alle Klassen
   Die Module richten sich nach der eingestellten Klasse:
   Klasse 1 bis 20, Klasse 2 bis 100, Klasse 3 bis 1000, Klasse 4 bis 1 000 000 */
(function () {
  const h = ZZ.h;
  const kl = (ctx, min, max) => Math.min(max, Math.max(min, ctx.klasse || min));
  const tsd = n => ZZ.bild.tsd(n);

  ZZ.modul({
    id: 'zahlenstrahl', skaliert: true, titel: 'Zahlenstrahl', klassen: [1, 2, 3, 4], bereich: 'zahlen', thema: 'Zahlenraum', typ: 'eingabe', stufen: 3,
    beschreibung: 'Zahlenraum passend zur Klasse. Stufe 1 Pfeil auf beschriftetem Strich, Stufe 2 auf Zwischenstrich, Stufe 3 nur Anfang und Ende beschriftet',
    erzeuge(stufe, ctx) {
      const k = kl(ctx, 1, 4);
      // Ausschnitt [von, Weite]: Klasse 1 und 2 der ganze Zahlenraum, ab Klasse 3 auch vergrößerte Ausschnitte
      let weite, von = 0;
      if (k === 1) weite = 20;
      else if (k === 2) weite = 100;
      else if (k === 3) { weite = h.wahl([1000, 100]); if (weite === 100) von = h.zufall(0, 9) * 100; }
      else { weite = h.wahl([1000000, 100000, 10000]); von = h.zufall(0, 1000000 / weite - 1) * weite; }
      const gross = k === 1 ? 5 : weite / 10, klein = k === 1 ? 1 : weite / 50;
      const bis = von + weite;
      const ziel = stufe === 1 ? von + h.zufall(1, weite / gross - 1) * gross : von + h.zufall(1, weite / klein - 1) * klein;
      if (stufe === 2 && (ziel - von) % gross === 0) return this.erzeuge(stufe, ctx);
      return { frage: 'Welche Zahl zeigt der Pfeil?', bild: ctx.bild.zahlenstrahl(von, bis, klein, gross, ziel, stufe === 3), antwort: ziel,
        hinweis: 'Von Strich zu Strich: + ' + tsd(klein),
        erklaerung: 'Der Pfeil zeigt auf ' + tsd(ziel) + '. Zähle von ' + tsd(Math.floor(ziel / gross) * gross) + ' in ' + tsd(klein) + 'er-Schritten weiter.' };
    }
  });

  ZZ.modul({
    id: 'zahlenmauer', skaliert: true, titel: 'Zahlenmauern', klassen: [1, 2, 3, 4], bereich: 'zahlen', thema: 'Addition/Subtraktion', typ: 'eingabe', stufen: 3,
    beschreibung: 'Zwei Steine ergeben den Stein darüber. Immer nur ein Stein leer, ein Rechenschritt. Stufe 1 Stein oben (plus), Stufe 2 Stein unten (minus), Stufe 3 vierstöckige Mauer',
    erzeuge(stufe, ctx) {
      const k = kl(ctx, 1, 4);
      const max = { 1: 20, 2: 100, 3: 1000, 4: 10000 }[k];
      const basis = stufe === 3 ? 4 : 3;
      const teiler = basis === 3 ? 4 : 8;                            // Spitze ≈ 4·Mitte bzw. 8·Mitte
      const grenze = Math.max(2, Math.floor(max / teiler));
      const rund = k === 4 ? h.wahl([10, 100]) : k === 3 ? h.wahl([1, 10]) : 1;
      const unten = Array.from({ length: basis }, () => Math.max(1, Math.round(h.zufall(1, grenze) / rund) * rund));
      const reihen = [unten];
      while (reihen[reihen.length - 1].length > 1) { const r = reihen[reihen.length - 1]; reihen.push(r.slice(1).map((v, i) => r[i] + v)); }
      const spitze = reihen[reihen.length - 1][0];
      if (spitze > max) return this.erzeuge(stufe, ctx);
      // Genau ein Stein fehlt, alle anderen sind ausgefüllt: immer mit einem einzigen Rechenschritt lösbar.
      // Stufe 1: Stein in einer oberen Reihe (plus), Stufe 2: Stein unten (minus), Stufe 3: vierstöckig, irgendwo
      const ri = stufe === 1 ? h.zufall(1, reihen.length - 1) : stufe === 2 ? 0 : h.zufall(0, reihen.length - 1);
      const i = h.zufall(0, reihen[ri].length - 1);
      const anzeige = reihen.map(r => r.slice());
      anzeige[ri][i] = null;
      const ant = reihen[ri][i];
      let erkl;
      if (ri > 0) erkl = 'Die beiden Steine darunter zusammen: ' + tsd(reihen[ri - 1][i]) + ' + ' + tsd(reihen[ri - 1][i + 1]) + ' = ' + tsd(ant);
      else {
        const j = i < basis - 1 ? i : i - 1;                         // Stein darüber, der den fehlenden enthält
        const nachbar = j === i ? unten[i + 1] : unten[i - 1];
        erkl = 'Stein darüber minus Nachbarstein: ' + tsd(reihen[1][j]) + ' − ' + tsd(nachbar) + ' = ' + tsd(ant);
      }
      return { frage: 'Welche Zahl fehlt?', hinweis: 'Zwei Steine nebeneinander ergeben zusammen den Stein darüber.',
        bild: ctx.bild.zahlenmauer(anzeige), antwort: ant, erklaerung: erkl };
    }
  });

  ZZ.modul({
    id: 'stellenwerte', skaliert: true, titel: 'Stellenwerttafel', klassen: [3, 4], bereich: 'zahlen', thema: 'Stellenwert', typ: 'eingabe', stufen: 3,
    beschreibung: 'Klasse 3 mit H/Z/E (und T), Klasse 4 bis zur Million. Stufe 1 Plättchen lesen, Stufe 2 zerlegen, Stufe 3 mit Nullen und Bündeln',
    erzeuge(stufe, ctx) {
      const k = kl(ctx, 3, 4);
      const alle = ['M', 'HT', 'ZT', 'T', 'H', 'Z', 'E'], namen = { M: 'Millionen', HT: 'Hunderttausender', ZT: 'Zehntausender', T: 'Tausender', H: 'Hunderter', Z: 'Zehner', E: 'Einer' };
      const stellenAnz = k === 3 ? (stufe === 3 ? 4 : 3) : h.zufall(4, 6);
      const stellen = alle.slice(alle.length - stellenAnz);
      const ziffern = stellen.map((s, i) => i === 0 ? h.zufall(1, stufe === 1 ? 6 : 9) : h.zufall(0, stufe === 1 ? 6 : 9));
      if (stufe === 3 && stellenAnz > 2) ziffern[h.zufall(1, stellenAnz - 1)] = 0;
      const zahl = Number(ziffern.join(''));
      if (stufe === 1) return { frage: 'Welche Zahl ist in der Stellentafel gelegt?', bild: ctx.bild.stellentafel(stellen, ziffern), antwort: zahl,
        erklaerung: stellen.map((s, i) => ziffern[i] + ' ' + s).join(', ') + ' ergibt ' + tsd(zahl) };
      if (stufe === 2) {
        if (Math.random() < 0.5) {
          const teile = stellen.map((s, i) => ziffern[i] * Math.pow(10, stellenAnz - 1 - i)).filter(v => v > 0);
          return { frage: teile.map(tsd).join(' + ') + ' = ☐', antwort: zahl, erklaerung: 'Zusammengesetzt ergibt das ' + tsd(zahl) + '.' };
        }
        const i = h.zufall(0, stellenAnz - 1);
        return { frage: tsd(zahl), hinweis: 'Welche Ziffer steht bei den ' + namen[stellen[i]] + 'n?', antwort: ziffern[i],
          erklaerung: 'In ' + tsd(zahl) + ' steht an der Stelle der ' + namen[stellen[i]] + ' die ' + ziffern[i] + '.' };
      }
      // Stufe 3: Zahl aus Angaben mit Lücken oder Nachfolger/Vorgänger über eine Bündelungsgrenze
      if (Math.random() < 0.5) {
        const angaben = stellen.map((s, i) => ziffern[i] ? ziffern[i] + ' ' + s : '').filter(Boolean).join(', ');
        return { frage: '<span class="fragetext">Welche Zahl hat ' + angaben + '?</span>', antwort: zahl,
          erklaerung: 'Wo nichts angegeben ist, steht eine 0: ' + tsd(zahl) };
      }
      const rund = k === 3 ? h.zufall(1, 10) * 100 : Math.pow(10, h.zufall(3, 5)) * h.zufall(1, 9);
      const vor = Math.random() < 0.5;
      return { frage: vor ? 'Welche Zahl kommt vor ' + tsd(rund) + '?' : 'Welche Zahl kommt nach ' + tsd(rund - 1) + '?', antwort: vor ? rund - 1 : rund,
        erklaerung: tsd(rund - 1) + ' und ' + tsd(rund) + ' sind Nachbarzahlen.' };
    }
  });

  ZZ.modul({
    id: 'runden', skaliert: true, titel: 'Runden', klassen: [3, 4], bereich: 'zahlen', thema: 'Runden', typ: 'eingabe', stufen: 3,
    beschreibung: 'Klasse 3 auf Zehner und Hunderter, Klasse 4 auch auf Tausender, Zehntausender und Hunderttausender',
    erzeuge(stufe, ctx) {
      const k = kl(ctx, 3, 4);
      const stufenStellen = k === 3 ? [[10], [10, 100], [100]] : [[100, 1000], [1000, 10000], [10000, 100000]];
      const auf = h.wahl(stufenStellen[stufe - 1]);
      const namen = { 10: 'Zehner', 100: 'Hunderter', 1000: 'Tausender', 10000: 'Zehntausender', 100000: 'Hunderttausender' };
      const max = k === 3 ? 999 : 999999;
      let n = h.zufall(auf + 1, Math.min(max, auf * 100 - 1));
      if (n % auf === 0) n += h.zufall(1, auf - 1);
      if (stufe === 3 && Math.random() < 0.4) n = Math.floor(n / auf) * auf + auf / 2;   // genau in der Mitte: aufrunden
      const r = Math.round(n / auf) * auf;
      const entscheid = Math.floor((n % auf) / (auf / 10));
      return { frage: tsd(n) + ' ≈ ☐', hinweis: 'Runde auf ' + namen[auf] + '.', antwort: r,
        erklaerung: 'Die Ziffer rechts daneben ist ' + entscheid + (entscheid >= 5 ? ', also aufrunden' : ', also abrunden') + ': ' + tsd(n) + ' ≈ ' + tsd(r) };
    }
  });

  ZZ.modul({
    id: 'vergleichen-gross', skaliert: true, titel: 'Große Zahlen vergleichen', klassen: [3, 4], bereich: 'zahlen', thema: 'Zahlvergleich', typ: 'auswahl', stufen: 3,
    beschreibung: 'Stufe 1 verschieden lange Zahlen, Stufe 2 gleich lange Zahlen, Stufe 3 mit Stellenwert-Angaben',
    erzeuge(stufe, ctx) {
      const k = kl(ctx, 3, 4), max = k === 3 ? 1000 : 1000000;
      let a = h.zufall(10, max), b, links = null;
      if (stufe === 1) b = h.zufall(10, max);
      else {
        // gleiche Länge, nur eine Stelle verschieden – oder gleich
        const s = String(a).split(''), i = h.zufall(0, s.length - 1);
        s[i] = String((Number(s[i]) + h.zufall(1, 8)) % 10); if (s[0] === '0') s[0] = '1';
        b = Math.random() < 0.15 ? a : Number(s.join(''));
      }
      if (stufe === 3) {
        const t = Math.floor(a / 1000), hu = Math.floor((a % 1000) / 100), rest = a % 100;
        links = (t ? t + ' T + ' : '') + hu + ' H + ' + rest + ' E';
      }
      const ant = a < b ? '<' : a > b ? '>' : '=';
      const l = links || tsd(a);
      return { frage: l + ' ◯ ' + tsd(b), antwort: ant, optionen: ['<', '=', '>'], hinweis: 'Welches Zeichen passt in den Kreis?',
        erklaerung: (links ? links + ' = ' + tsd(a) + '. ' : '') + 'Vergleiche von der größten Stelle an: ' + tsd(a) + ' ' + ant + ' ' + tsd(b) };
    }
  });
})();
