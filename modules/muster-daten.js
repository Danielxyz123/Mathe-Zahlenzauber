/* Bereiche: Muster & Strukturen, Daten & Zufall – Klasse 2 bis 4
   Zahlenfolgen für Profis, Tabellen fortsetzen, Zahlenrätsel,
   Wahrscheinlichkeit, Kombinatorik, Tabellen und Diagramme lesen */
(function () {
  const h = ZZ.h;
  const kl = (ctx, min, max) => Math.min(max, Math.max(min, ctx.klasse || min));
  const tsd = n => ZZ.bild.tsd(n);

  ZZ.modul({
    id: 'folgen-profi', skaliert: true, titel: 'Zahlenfolgen für Profis', klassen: [3, 4], bereich: 'muster', thema: 'Zahlenmuster', typ: 'eingabe', stufen: 3,
    beschreibung: 'Stufe 1 große Sprünge (+25, −50, +250), Stufe 2 Verdoppeln und Halbieren, Stufe 3 Plättchenmuster und wachsende Sprünge',
    erzeuge(stufe, ctx) {
      const k = kl(ctx, 3, 4);
      let folge = [], regel;
      if (stufe === 1) {
        const s = h.wahl(k === 3 ? [25, 50, 100, -25, -50, 15] : [250, 500, 1000, -250, -125, 1500]);
        let n = s < 0 ? Math.abs(s) * h.zufall(6, 12) : Math.abs(s) * h.zufall(0, 6);
        for (let i = 0; i < 5; i++) { folge.push(n); n += s; }
        regel = 'Immer ' + (s > 0 ? '+ ' : '− ') + tsd(Math.abs(s));
      } else if (stufe === 2) {
        if (Math.random() < 0.6) { let n = h.zufall(1, k === 3 ? 6 : 12); for (let i = 0; i < 5; i++) { folge.push(n); n *= 2; } regel = 'Immer verdoppeln'; }
        else { let n = h.wahl([16, 32, 48, 64, 80, 96]) * (k === 4 ? 10 : 1); for (let i = 0; i < 5; i++) { folge.push(n); n /= 2; } regel = 'Immer halbieren'; }
      } else {
        if (Math.random() < 0.5) {
          const st = h.zufall(1, 5); let n = h.zufall(1, 10);
          for (let i = 0; i < 5; i++) { folge.push(n); n += st + i; }
          regel = 'Die Sprünge werden immer um 1 größer: + ' + st + ', + ' + (st + 1) + ', + ' + (st + 2) + ' …';
        } else { const q = h.zufall(1, 3); for (let i = q; i < q + 5; i++) folge.push(i * i); regel = 'Quadratzahlen: ' + q + ' · ' + q + ', ' + (q + 1) + ' · ' + (q + 1) + ' …'; }
      }
      const ant = folge.pop();
      return { frage: folge.map(tsd).join(' , ') + ' , ☐', hinweis: 'Wie geht es weiter?', antwort: ant, erklaerung: regel + '. Die nächste Zahl ist ' + tsd(ant) + '.' };
    }
  });

  ZZ.modul({
    id: 'tabellen-fortsetzen', titel: 'Tabellen fortsetzen', klassen: [3, 4], bereich: 'muster', thema: 'Funktionale Beziehungen', typ: 'eingabe', stufen: 2,
    beschreibung: 'Preise, Rezepte, Wege: Stufe 1 vom Einfachen ausgehend, Stufe 2 über einen Zwischenschritt (Dreisatz)',
    erzeuge(stufe, ctx) {
      const art = h.wahl([
        { kopf: ['Hefte', 'Preis in ct'], f: h.wahl([35, 40, 50, 75, 90]) },
        { kopf: ['Minuten', 'Meter'], f: h.wahl([60, 70, 80, 90]) },
        { kopf: ['Kuchen', 'Eier'], f: h.wahl([3, 4]) },
        { kopf: ['Packungen', 'Stifte'], f: h.wahl([6, 8, 12]) }
      ]);
      const f = art.f;
      let xs;
      if (stufe === 1) xs = [1, 2, 3, h.wahl([5, 6, 10])];
      else { const b = h.wahl([2, 3, 4]); xs = [b, b * 2, h.wahl([b * 3, b * 5]), h.wahl([1, b + 1, b * 2 + 1])]; }
      const ziel = xs[3], ant = ziel * f;
      const zeilen = [[art.kopf[0]].concat(xs.map(String)), [art.kopf[1]].concat(xs.slice(0, 3).map(x => tsd(x * f)).concat(['?']))];
      return { frage: 'Welche Zahl fehlt?', bild: ctx.bild.tabelle(null, zeilen), antwort: ant,
        erklaerung: (stufe === 2 ? 'Für 1 gilt: ' + tsd(xs[0] * f) + ' : ' + xs[0] + ' = ' + f + '. ' : '') + ziel + ' · ' + f + ' = ' + tsd(ant) };
    }
  });

  ZZ.modul({
    id: 'zahlenraetsel', skaliert: true, titel: 'Zahlenrätsel', klassen: [2, 3, 4], bereich: 'muster', thema: 'Umkehroperationen', typ: 'eingabe', stufen: 3,
    beschreibung: 'Ich denke mir eine Zahl … Stufe 1 ein Rechenschritt (plus/minus), Stufe 2 mal/geteilt, Stufe 3 zwei Schritte rückwärts rechnen',
    erzeuge(stufe, ctx) {
      const k = kl(ctx, 2, 4), max = k === 2 ? 50 : k === 3 ? 500 : 5000;
      const x = h.zufall(2, stufe === 1 ? max : k === 2 ? 10 : k === 3 ? 50 : 200);
      let text, erkl;
      if (stufe === 1) {
        const a = h.zufall(2, max / 2);
        if (Math.random() < 0.5) { text = 'Ich rechne plus ' + tsd(a) + '. Dann kommt ' + tsd(x + a) + ' heraus.'; erkl = tsd(x + a) + ' − ' + tsd(a) + ' = ' + tsd(x); }
        else { text = 'Ich rechne minus ' + tsd(a) + '. Dann kommt ' + tsd(x) + ' heraus.'; erkl = tsd(x) + ' + ' + tsd(a) + ' = ' + tsd(x + a); return { frage: '<span class="sachtext">Ich denke mir eine Zahl. ' + text + ' Welche Zahl habe ich mir gedacht?</span>', vorlesen: true, antwort: x + a, erklaerung: 'Rückwärts rechnen: ' + erkl }; }
      } else if (stufe === 2) {
        const f = h.zufall(2, 9);
        if (Math.random() < 0.5) { text = 'Ich rechne sie mal ' + f + '. Dann kommt ' + tsd(x * f) + ' heraus.'; erkl = tsd(x * f) + ' : ' + f + ' = ' + tsd(x); }
        else { text = 'Ich teile sie durch ' + f + '. Dann kommt ' + tsd(x) + ' heraus.'; erkl = tsd(x) + ' · ' + f + ' = ' + tsd(x * f); return { frage: '<span class="sachtext">Ich denke mir eine Zahl. ' + text + ' Welche Zahl habe ich mir gedacht?</span>', vorlesen: true, antwort: x * f, erklaerung: 'Rückwärts rechnen: ' + erkl }; }
      } else {
        const f = h.wahl([2, 3, 4, 5, 10]), a = h.zufall(1, 20), e = x * f + a;
        text = 'Ich ' + (f === 2 ? 'verdopple sie' : 'rechne sie mal ' + f) + ', dann rechne ich plus ' + a + '. Dann kommt ' + tsd(e) + ' heraus.';
        erkl = tsd(e) + ' − ' + a + ' = ' + tsd(x * f) + ', dann ' + tsd(x * f) + ' : ' + f + ' = ' + tsd(x);
      }
      return { frage: '<span class="sachtext">Ich denke mir eine Zahl. ' + text + ' Welche Zahl habe ich mir gedacht?</span>', vorlesen: true, antwort: x, erklaerung: 'Rückwärts rechnen: ' + erkl };
    }
  });

  const KUGELFARBEN = [{ name: 'rot', farbe: '#ff5d73' }, { name: 'blau', farbe: '#4d8bff' }, { name: 'gelb', farbe: '#ffd23f' }, { name: 'grün', farbe: '#7ad15b' }];
  ZZ.modul({
    id: 'wahrscheinlichkeit', titel: 'Wahrscheinlichkeit', klassen: [2, 3, 4], bereich: 'daten', thema: 'Zufall', typ: 'auswahl', stufen: 3,
    beschreibung: 'Stufe 1 sicher, möglich oder unmöglich, Stufe 2 welche Farbe am wahrscheinlichsten ist, Stufe 3 zwei Dosen vergleichen',
    erzeuge(stufe, ctx) {
      const farben = h.mische(KUGELFARBEN);
      if (stufe === 1) {
        const fall = h.wahl(['sicher', 'möglich', 'unmöglich']);
        let kugeln, gefragt;
        if (fall === 'sicher') { kugeln = [{ farbe: farben[0].farbe, n: h.zufall(3, 8) }]; gefragt = farben[0]; }
        else if (fall === 'möglich') { kugeln = [{ farbe: farben[0].farbe, n: h.zufall(1, 5) }, { farbe: farben[1].farbe, n: h.zufall(1, 5) }]; gefragt = h.wahl([farben[0], farben[1]]); }
        else { kugeln = [{ farbe: farben[0].farbe, n: h.zufall(2, 5) }, { farbe: farben[1].farbe, n: h.zufall(2, 5) }]; gefragt = farben[2]; }
        return { frage: '<span class="fragetext">Du ziehst ohne hinzuschauen eine Kugel. Sie ist ' + gefragt.name + '.</span>', hinweis: 'Ist das sicher, möglich oder unmöglich?', bild: ctx.bild.urne(kugeln),
          antwort: fall, optionen: ['sicher', 'möglich', 'unmöglich'],
          erklaerung: fall === 'sicher' ? 'Alle Kugeln sind ' + gefragt.name + ', also ist es sicher.' : fall === 'möglich' ? 'Es gibt ' + gefragt.name + 'e und andere Kugeln, also ist es möglich.' : 'Es gibt keine ' + gefragt.name + 'en Kugeln, also ist es unmöglich.' };
      }
      if (stufe === 2) {
        const n = [h.zufall(1, 7), h.zufall(1, 7), h.zufall(1, 7)];
        const maxN = Math.max(...n); if (n.filter(x => x === maxN).length > 1) return this.erzeuge(stufe, ctx);
        const i = n.indexOf(maxN);
        return { frage: 'Welche Farbe ziehst du am wahrscheinlichsten?', bild: ctx.bild.urne(n.map((x, j) => ({ farbe: farben[j].farbe, n: x }))), antwort: farben[i].name,
          optionen: farben.slice(0, 3).map(f => f.name), erklaerung: 'Von ' + farben[i].name + ' gibt es die meisten Kugeln (' + maxN + ').' };
      }
      // zwei Dosen: Anteil rot vergleichen
      const r1 = h.zufall(1, 5), b1 = h.zufall(1, 5), f = h.wahl([1, 2]);
      let r2 = r1 * f, b2 = b1 * f;
      const art = h.wahl(['gleich', 'A', 'B']);
      if (art === 'A') b2 += h.zufall(1, 3); else if (art === 'B') r2 += h.zufall(1, 3);
      if (r2 + b2 > 15) return this.erzeuge(stufe, ctx);
      const bild = '<div class="nebeneinander">' + ctx.bild.urne([{ farbe: '#ff5d73', n: r1 }, { farbe: '#4d8bff', n: b1 }], 'Dose A') + ctx.bild.urne([{ farbe: '#ff5d73', n: r2 }, { farbe: '#4d8bff', n: b2 }], 'Dose B') + '</div>';
      const ant = art === 'gleich' ? 'gleich' : 'Dose ' + art;
      return { frage: 'Aus welcher Dose ziehst du eher eine rote Kugel?', bild: bild, antwort: ant, optionen: ['Dose A', 'Dose B', 'gleich'],
        erklaerung: 'Dose A: ' + r1 + ' von ' + (r1 + b1) + ' sind rot. Dose B: ' + r2 + ' von ' + (r2 + b2) + ' sind rot. ' + (art === 'gleich' ? 'Der Anteil ist gleich groß.' : 'Bei ' + ant + ' ist der Anteil der roten Kugeln größer.') };
    }
  });

  ZZ.modul({
    id: 'kombinatorik', stufenFuer: { 2: 2 }, titel: 'Wie viele Möglichkeiten?', klassen: [2, 3, 4], bereich: 'daten', thema: 'Kombinatorik', typ: 'eingabe', stufen: 3,
    beschreibung: 'Stufe 1 Kleidung kombinieren, Stufe 2 Zahlen aus Ziffernkarten legen, Stufe 3 Händeschütteln und Reihenfolgen',
    erzeuge(stufe, ctx) {
      const n = h.name();
      if (stufe === 1) {
        const a = h.zufall(2, 4), b = h.zufall(2, 4);
        return { frage: '<span class="sachtext">' + n + ' hat ' + a + ' T-Shirts und ' + b + ' Hosen. Wie viele verschiedene Arten gibt es, sich anzuziehen?</span>', vorlesen: true, antwort: a * b,
          erklaerung: 'Zu jedem T-Shirt passen ' + b + ' Hosen: ' + a + ' · ' + b + ' = ' + a * b };
      }
      if (stufe === 2) {
        const ziffern = h.mische([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, h.zufall(3, 4)).sort();
        const anz = ziffern.length * (ziffern.length - 1);
        return { frage: '<span class="sachtext">Du hast die Ziffernkarten ' + ziffern.join(', ') + '. Wie viele verschiedene zweistellige Zahlen kannst du legen? Jede Karte gibt es nur einmal.</span>', vorlesen: true, antwort: anz,
          erklaerung: 'Für die Zehnerstelle gibt es ' + ziffern.length + ' Möglichkeiten, für die Einerstelle dann noch ' + (ziffern.length - 1) + ': ' + ziffern.length + ' · ' + (ziffern.length - 1) + ' = ' + anz };
      }
      if (Math.random() < 0.5) {
        const k = h.zufall(3, kl(ctx, 2, 4) >= 4 ? 7 : 5), anz = k * (k - 1) / 2;
        return { frage: '<span class="sachtext">' + k + ' Kinder begrüßen sich. Jedes Kind gibt jedem anderen genau einmal die Hand. Wie oft werden Hände geschüttelt?</span>', vorlesen: true, antwort: anz,
          erklaerung: 'Das erste Kind gibt ' + (k - 1) + ' Kindern die Hand, das zweite noch ' + (k - 2) + ' … : ' + Array.from({ length: k - 1 }, (_, i) => k - 1 - i).join(' + ') + ' = ' + anz };
      }
      const k = h.zufall(3, 4), anz = k === 3 ? 6 : 24;
      return { frage: '<span class="sachtext">' + k + ' Kinder stellen sich für ein Foto in eine Reihe. Wie viele verschiedene Reihenfolgen gibt es?</span>', vorlesen: true, antwort: anz,
        erklaerung: k === 3 ? '3 · 2 · 1 = 6' : '4 · 3 · 2 · 1 = 24' };
    }
  });

  ZZ.modul({
    id: 'tabellen-diagramme', skaliert: true, titel: 'Tabellen und Diagramme', klassen: [2, 3, 4], bereich: 'daten', thema: 'Daten lesen', typ: 'eingabe', stufen: 3,
    beschreibung: 'Stufe 1 Werte aus einer Tabelle lesen, Stufe 2 Fahrplan (Fahrzeit), Stufe 3 Säulendiagramm mit Skala vergleichen',
    erzeuge(stufe, ctx) {
      const k = kl(ctx, 2, 4);
      if (stufe === 1) {
        const sport = h.mische(['Fußball', 'Schwimmen', 'Turnen', 'Tanzen', 'Reiten']).slice(0, 4).map(s => [s, h.zufall(2, k === 2 ? 15 : 40)]);
        const frageArt = Math.random() < 0.5, i = h.zufall(0, 3), j = (i + h.zufall(1, 3)) % 4;
        if (frageArt) return { frage: 'Wie viele Kinder mögen ' + sport[i][0] + '?', bild: ctx.bild.tabelle(['Sportart', 'Kinder'], sport), antwort: sport[i][1], erklaerung: 'In der Zeile ' + sport[i][0] + ' steht ' + sport[i][1] + '.' };
        const d = Math.abs(sport[i][1] - sport[j][1]); if (!d) return this.erzeuge(stufe, ctx);
        return { frage: '<span class="fragetext">Wie viele Kinder mehr mögen ' + (sport[i][1] > sport[j][1] ? sport[i][0] + ' als ' + sport[j][0] : sport[j][0] + ' als ' + sport[i][0]) + '?</span>', bild: ctx.bild.tabelle(['Sportart', 'Kinder'], sport), antwort: d,
          erklaerung: Math.max(sport[i][1], sport[j][1]) + ' − ' + Math.min(sport[i][1], sport[j][1]) + ' = ' + d };
      }
      if (stufe === 2) {
        const halte = h.mische(['Bahnhof', 'Schule', 'Rathaus', 'Markt', 'Schwimmbad', 'Zoo']).slice(0, 4);
        let t = h.zufall(7, 15) * 60 + h.zufall(0, 5) * 5; const zeiten = [];
        halte.forEach(() => { zeiten.push(t); t += h.zufall(2, k === 2 ? 4 : 12) * (k === 2 ? 5 : 1); });
        const fmt = m => Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0');
        const a = h.zufall(0, 2), b = h.zufall(a + 1, 3);
        return { frage: '<span class="fragetext">Wie viele Minuten fährt der Bus von ' + halte[a] + ' bis ' + halte[b] + '?</span>', bild: ctx.bild.tabelle(['Haltestelle', 'Abfahrt'], halte.map((x, i) => [x, fmt(zeiten[i])])),
          antwort: zeiten[b] - zeiten[a], einheit: 'min', erklaerung: 'Von ' + fmt(zeiten[a]) + ' bis ' + fmt(zeiten[b]) + ' sind es ' + (zeiten[b] - zeiten[a]) + ' Minuten.' };
      }
      const schritt = k === 4 ? h.wahl([10, 20, 50]) : h.wahl([5, 10]), max = schritt * 10;
      const obst = h.mische([{ name: 'Äpfel', farbe: '#ff5d73' }, { name: 'Birnen', farbe: '#7ad15b' }, { name: 'Bananen', farbe: '#ffd23f' }, { name: 'Kiwis', farbe: '#b07cff' }]);
      obst.forEach(o => { o.wert = h.zufall(1, 10) * schritt; });
      const i = h.zufall(0, 3), j = (i + h.zufall(1, 3)) % 4;
      if (obst[i].wert === obst[j].wert) return this.erzeuge(stufe, ctx);
      const gr = obst[i].wert > obst[j].wert ? obst[i] : obst[j], kl2 = gr === obst[i] ? obst[j] : obst[i];
      return { frage: '<span class="fragetext">Im Laden wurde Obst verkauft. Wie viele ' + gr.name + ' mehr als ' + kl2.name + '?</span>', hinweis: 'Achte auf die Skala: von Linie zu Linie + ' + schritt + '.',
        bild: ctx.bild.saeulenSkala(obst, max, schritt), antwort: gr.wert - kl2.wert, erklaerung: gr.wert + ' − ' + kl2.wert + ' = ' + (gr.wert - kl2.wert) };
    }
  });
})();
