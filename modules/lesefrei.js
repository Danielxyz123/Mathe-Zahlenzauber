/* =====================================================================
   ZAHLENZAUBER – Aufgaben fast ohne Lesen (vor allem Klasse 1)
   Jede Aufgabe zeigt vor allem Bilder und hat einen Sprechtext (sprich), der in
   Klasse 1 automatisch vorgelesen wird. Auf dem Bildschirm steht höchstens eine kurze Frage.
   lesefrei: true markiert solche Module (Vorlese-Knopf hervorgehoben, Elternbereich).
   Bilder kommen aus grafik/bild-objekte.js (ctx.bild.menge, froschStrahl, rechendreieck …).
   ===================================================================== */
(function () {
  'use strict';
  const h = ZZ.h;
  const kl = (ctx, min, max) => Math.min(max, Math.max(min, ctx.klasse || min));
  const tsd = n => ZZ.bild.tsd(n);
  const DINGE = () => Object.keys(ZZ.bild.DINGE);
  const name = (d, n) => ZZ.bild.dingName(d, n);
  /* Zählhilfe für die Erklärung: „5, 10 und noch 3 sind 13“ */
  function zaehlweise(n) {
    if (n < 6) return 'Es sind ' + n + '.';
    const f = Math.floor(n / 5), rest = n % 5, schritte = Array.from({ length: f }, (_, i) => (i + 1) * 5).join(', ');
    return 'Zähle in Fünferschritten: ' + schritte + (rest ? ' und noch ' + rest + ' sind ' + n : '') + '.';
  }

  /* ---------- Zählen ---------- */
  ZZ.modul({
    id: 'zaehlen', titel: 'Zählen', klassen: [1], bereich: 'zahlen', thema: 'Mengen zählen', typ: 'eingabe', stufen: 3, lesefrei: true,
    beschreibung: 'Gegenstände zählen. Stufe 1 bis 6, Stufe 2 bis 10, Stufe 3 bis 20 – immer in Fünfergruppen angeordnet',
    erzeuge(stufe, ctx) {
      const d = h.wahl(DINGE()), n = stufe === 1 ? h.zufall(2, 6) : stufe === 2 ? h.zufall(5, 10) : h.zufall(11, 20);
      return { frage: 'Wie viele?', bild: ctx.bild.menge(d, n), antwort: n,
        sprich: 'Wie viele ' + name(d, 2) + ' siehst du?', erklaerung: zaehlweise(n) };
    }
  });

  /* ---------- Wo sind mehr? ---------- */
  ZZ.modul({
    id: 'mehr-weniger', titel: 'Wo sind mehr?', klassen: [1], bereich: 'zahlen', thema: 'Mengen vergleichen', typ: 'auswahl', stufen: 3, lesefrei: true,
    beschreibung: 'Zwei Bilder vergleichen und auf das mit mehr (oder weniger) tippen. Stufe 1 großer Unterschied, Stufe 2 knapp, Stufe 3 bis 20',
    erzeuge(stufe, ctx) {
      const d = h.wahl(DINGE());
      let a, b;
      if (stufe === 1) { a = h.zufall(1, 3); b = a + h.zufall(2, 4); }
      else if (stufe === 2) { a = h.zufall(3, 8); b = a + h.zufall(1, 2); }
      else { a = h.zufall(8, 17); b = a + h.zufall(1, 3); }
      if (Math.random() < 0.5) { const t = a; a = b; b = t; }
      const mehr = stufe === 1 || Math.random() < 0.6;
      const richtig = mehr ? (a > b ? 'links' : 'rechts') : (a < b ? 'links' : 'rechts');
      const groesser = Math.max(a, b), bild = n => ctx.bild.menge(d, n, { maxH: 120, proReihe: 5, platzFuer: groesser });   // gleiche Größe in beiden Bildern
      return { frage: mehr ? 'Wo sind mehr?' : 'Wo sind weniger?', antwort: richtig,
        optionen: [{ wert: 'links', anzeige: bild(a) }, { wert: 'rechts', anzeige: bild(b) }],
        sprich: (mehr ? 'Wo sind mehr ' : 'Wo sind weniger ') + name(d, 2) + '? Tippe auf das Bild.',
        erklaerung: 'Links sind ' + a + ', rechts sind ' + b + '. ' + Math.max(a, b) + ' ist mehr als ' + Math.min(a, b) + '.' };
    }
  });

  /* ---------- Zahl und Menge ---------- */
  ZZ.modul({
    id: 'zahl-menge', titel: 'Zahl und Menge', klassen: [1], bereich: 'zahlen', thema: 'Zahlen und Mengen zuordnen', typ: 'auswahl', stufen: 3, lesefrei: true,
    beschreibung: 'Zur Zahl das passende Bild finden – oder zum Bild die passende Zahl. Stufe 1 bis 5, Stufe 2 bis 10, Stufe 3 bis 20',
    erzeuge(stufe, ctx) {
      const max = stufe === 1 ? 5 : stufe === 2 ? 10 : 20, min = stufe === 3 ? 6 : 1;
      const n = h.zufall(min, max), d = h.wahl(DINGE());
      const andere = h.zahlOptionen(n, 3, Math.max(1, min - 2), max + 2, stufe === 1 ? 2 : 3);
      if (Math.random() < 0.5) {
        // Zahl zeigen, Bild wählen
        return { frage: 'Welches Bild passt?', bild: ctx.bild.grosseZahl(n), antwort: String(n),
          optionen: andere.map(z => ({ wert: String(z), anzeige: ctx.bild.menge(d, z, { maxH: 100, proReihe: 5, platzFuer: Math.max.apply(null, andere) }) })),
          sprich: 'Wo sind genau ' + n + ' ' + name(d, n) + '? Tippe auf das Bild.', erklaerung: 'Auf dem richtigen Bild sind ' + n + ' ' + name(d, n) + '. ' + zaehlweise(n) };
      }
      // Bild zeigen, Zahl wählen
      return { frage: 'Welche Zahl passt?', bild: ctx.bild.menge(d, n), antwort: String(n), optionen: andere.map(String),
        sprich: 'Wie viele ' + name(d, 2) + ' sind das? Tippe auf die Zahl.', erklaerung: zaehlweise(n) };
    }
  });

  /* ---------- Rechnen mit Bildern ---------- */
  ZZ.modul({
    id: 'bild-rechnen', titel: 'Rechnen mit Bildern', klassen: [1], bereich: 'zahlen', thema: 'Plus und Minus mit Bildern', typ: 'eingabe', stufen: 3, lesefrei: true,
    beschreibung: 'Stufe 1 dazutun (bis 10), Stufe 2 wegnehmen (durchgestrichen), Stufe 3 bis 20 mit Rechnung darunter',
    erzeuge(stufe, ctx) {
      const d = h.wahl(DINGE());
      if (stufe === 2) {
        const n = h.zufall(4, 10), w = h.zufall(1, n - 1);
        return { frage: n + ' − ' + w + ' = ☐', bild: ctx.bild.menge(d, n, { weg: w }), antwort: n - w,
          sprich: 'Da sind ' + n + ' ' + name(d, n) + '. ' + w + (w === 1 ? ' wird' : ' werden') + ' weggenommen. Wie viele bleiben übrig?',
          erklaerung: n + ' weniger ' + w + ' sind ' + (n - w) + '. Zähle die Bilder ohne Kreuz.' };
      }
      const a = stufe === 1 ? h.zufall(1, 6) : h.zufall(6, 10), b = stufe === 1 ? h.zufall(1, 10 - a) : h.zufall(3, 20 - a);
      return { frage: stufe === 3 ? a + ' + ' + b + ' = ☐' : 'Wie viele zusammen?', bild: ctx.bild.bildPlus(d, a, b), antwort: a + b,
        sprich: a + ' ' + name(d, a) + ' und ' + b + ' ' + name(d, b) + '. Wie viele sind es zusammen?',
        erklaerung: a + ' + ' + b + ' = ' + (a + b) + '. Zähle erst links, dann rechts weiter.' };
    }
  });

  /* ---------- Länger oder kürzer ---------- */
  const STIFTFARBEN = ['#ff5d73', '#4d8bff', '#3fae4a', '#ffb020', '#8e5bea'];
  ZZ.modul({
    id: 'laengen-vergleich', titel: 'Länger oder kürzer', klassen: [1], bereich: 'groessen', thema: 'Längen vergleichen', typ: 'auswahl', stufen: 3, lesefrei: true,
    beschreibung: 'Den längsten oder kürzesten Stift finden. Stufe 1 deutlicher Unterschied, Stufe 2 knapp, Stufe 3 Kästchen abzählen',
    erzeuge(stufe, ctx) {
      if (stufe === 3) {
        const l = h.zufall(3, 13);
        return { typ: 'eingabe', frage: 'Wie viele Kästchen lang?', bild: ctx.bild.stift(l, h.wahl(STIFTFARBEN), true), antwort: l,
          sprich: 'Wie viele Kästchen ist der Stift lang? Zähle die Kästchen.', erklaerung: 'Der Stift reicht über ' + l + ' Kästchen.' };
      }
      const basis = h.zufall(4, 7), abstand = stufe === 1 ? 3 : 1;
      const laengen = h.mische([basis, basis + abstand, basis + 2 * abstand]);
      const farben = h.mische(STIFTFARBEN).slice(0, 3), lang = Math.random() < 0.5;
      const ziel = lang ? Math.max.apply(null, laengen) : Math.min.apply(null, laengen);
      return { frage: lang ? 'Welcher ist am längsten?' : 'Welcher ist am kürzesten?', antwort: String(laengen.indexOf(ziel)),
        optionen: laengen.map((l, i) => ({ wert: String(i), anzeige: ctx.bild.stift(l, farben[i], false) })),
        sprich: 'Welcher Stift ist am ' + (lang ? 'längsten' : 'kürzesten') + '? Tippe auf den Stift.',
        erklaerung: 'Lege die Stifte in Gedanken nebeneinander: Der ' + (lang ? 'längste' : 'kürzeste') + ' ragt am ' + (lang ? 'weitesten' : 'wenigsten') + ' heraus.' };
    }
  });

  /* ---------- Froschsprünge (Zahlenstrahl) ---------- */
  ZZ.modul({
    id: 'frosch', skaliert: true, titel: 'Froschsprünge', klassen: [1, 2], bereich: 'zahlen', thema: 'Rechnen am Zahlenstrahl', typ: 'eingabe', stufen: 3, lesefrei: true,
    beschreibung: 'Wo landet der Frosch? Stufe 1 ein Sprung vorwärts, Stufe 2 auch rückwärts, Stufe 3 zwei Sprünge. Klasse 2 bis 100',
    erzeuge(stufe, ctx) {
      const k = kl(ctx, 1, 2);
      let von, bis, schritt, start, spruenge;
      if (k === 1) {
        von = 0; bis = stufe === 1 ? 10 : 20; schritt = 1;
        start = h.zufall(stufe === 1 ? 0 : 2, bis - 3);
        // Sprungweiten begrenzt, damit der gezeigte Ausschnitt klein und gut lesbar bleibt
        spruenge = stufe === 1 ? [h.zufall(1, bis - start)] : stufe === 2 ? [Math.random() < 0.5 ? h.zufall(1, Math.min(9, bis - start)) : -h.zufall(1, Math.min(9, start))] : null;
        if (stufe === 3) { const a = h.zufall(1, Math.min(5, bis - start - 1)); const b = -h.zufall(1, Math.min(6, start + a)); spruenge = [a, b]; }
      } else if (stufe < 3) {
        von = 0; bis = 100; schritt = 10; start = h.zufall(0, 7) * 10;
        spruenge = stufe === 1 ? [h.zufall(1, (100 - start) / 10) * 10] : [Math.random() < 0.5 && start < 100 ? h.zufall(1, (100 - start) / 10) * 10 : -h.zufall(1, Math.max(1, start / 10)) * 10];
        if (start + spruenge[0] < 0) spruenge = [h.zufall(1, (100 - start) / 10) * 10];
      } else {
        von = h.zufall(0, 8) * 10; bis = von + 20; schritt = 1; start = h.zufall(von + 2, bis - 6);
        const a = h.zufall(2, Math.min(5, bis - start - 1)), b = -h.zufall(1, Math.min(6, start + a - von)); spruenge = [a, b];
      }
      // Nur den Ausschnitt zeigen, in dem gesprungen wird (höchstens 12 Schritte breit) – sonst werden die Zahlen auf dem Handy winzig
      if (schritt === 1 && bis - von > 12) {
        let p = start; const orte = [start]; spruenge.forEach(x => { p += x; orte.push(p); });
        const lo = Math.min.apply(null, orte), hi = Math.max.apply(null, orte);
        if (hi - lo <= 11) { const unten = von; von = Math.max(unten, lo - 1); bis = von + 12; if (bis > unten + 20) { bis = unten + 20; von = bis - 12; } }
      }
      const ziel = spruenge.reduce((s, x) => s + x, start);
      const wort = x => (x > 0 ? x + ' vorwärts' : -x + ' zurück');
      return { frage: start + spruenge.map(x => (x > 0 ? ' + ' : ' − ') + Math.abs(x)).join('') + ' = ☐', bild: ctx.bild.froschStrahl(von, bis, schritt, start, spruenge, false), antwort: ziel,
        sprich: 'Der Frosch sitzt auf der ' + start + '. Er springt ' + spruenge.map(wort).join(', dann ') + '. Wo landet er?',
        erklaerung: 'Von ' + start + ' aus ' + spruenge.map(wort).join(', dann ') + ': Der Frosch landet auf der ' + ziel + '.' };
    }
  });

  /* ---------- Gerecht teilen ---------- */
  ZZ.modul({
    id: 'teilen-bild', titel: 'Gerecht teilen', klassen: [1, 2], bereich: 'zahlen', thema: 'Verteilen', typ: 'eingabe', stufen: 3, stufenFuer: { 1: 2 }, lesefrei: true,
    beschreibung: 'Kekse gerecht auf Teller verteilen. Stufe 1 auf 2 Teller, Stufe 2 auf 3 oder 4, Stufe 3 bis 5 Teller (Klasse 2)',
    erzeuge(stufe, ctx) {
      const k = stufe === 1 ? 2 : stufe === 2 ? h.zufall(3, 4) : h.zufall(3, 5), q = h.zufall(1, stufe === 1 ? 5 : stufe === 2 ? 4 : 6), n = k * q;
      return { frage: 'Wie viele auf jeden Teller?', bild: ctx.bild.teilen('keks', n, k), antwort: q,
        sprich: 'Verteile die ' + n + ' Kekse gerecht auf ' + k + ' Teller. Wie viele Kekse kommen auf jeden Teller?',
        erklaerung: 'Lege reihum auf jeden Teller einen Keks, bis keiner übrig ist: Jeder Teller bekommt ' + q + '. (' + k + ' · ' + q + ' = ' + n + ')' };
    }
  });

  /* ---------- Rechendreiecke ---------- */
  ZZ.modul({
    id: 'rechendreieck', skaliert: true, titel: 'Rechendreiecke', klassen: [1, 2, 3], bereich: 'zahlen', thema: 'Addition/Subtraktion', typ: 'eingabe', stufen: 3, lesefrei: true,
    beschreibung: 'Zwei innere Zahlen ergeben zusammen die Zahl außen dazwischen. Immer nur ein Feld leer. Stufe 1 außen (plus), Stufe 2 innen (minus), Stufe 3 größere Zahlen',
    erzeuge(stufe, ctx) {
      const k = kl(ctx, 1, 3);
      const max = { 1: [5, 10, 10], 2: [20, 40, 50], 3: [100, 300, 500] }[k][stufe - 1], rund = k === 3 ? 10 : 1;
      const zahl = () => Math.max(1, Math.round(h.zufall(1, max) / rund) * rund);
      const innen = [zahl(), zahl(), zahl()], aussen = [innen[0] + innen[1], innen[1] + innen[2], innen[0] + innen[2]];
      if (k === 1 && Math.max.apply(null, aussen) > 20) return this.erzeuge(stufe, ctx);
      const zeigI = innen.slice(), zeigA = aussen.slice();
      let ant, erkl;
      if (stufe === 1 || (stufe === 3 && Math.random() < 0.5)) {
        const i = h.zufall(0, 2); zeigA[i] = null; ant = aussen[i];
        const [p, q] = [[0, 1], [1, 2], [0, 2]][i];
        erkl = tsd(innen[p]) + ' + ' + tsd(innen[q]) + ' = ' + tsd(ant);
      } else {
        const i = h.zufall(0, 2); zeigI[i] = null; ant = innen[i];
        // passendes äußeres Feld mit bekanntem Nachbarn
        const wahl = [[0, 1, 0], [0, 2, 2], [1, 0, 0], [1, 2, 1], [2, 1, 1], [2, 0, 2]].filter(x => x[0] === i)[0];   // [fehlend, Nachbar, äußeres Feld]
        erkl = tsd(aussen[wahl[2]]) + ' − ' + tsd(innen[wahl[1]]) + ' = ' + tsd(ant);
      }
      return { frage: 'Welche Zahl fehlt?', hinweis: 'Zwei Zahlen innen ergeben zusammen die Zahl außen.', bild: ctx.bild.rechendreieck(zeigI, zeigA), antwort: ant,
        sprich: 'Im Rechendreieck ergeben zwei Zahlen innen zusammen die Zahl außen dazwischen. Welche Zahl fehlt?', erklaerung: erkl };
    }
  });

  /* ---------- Rechenketten ---------- */
  ZZ.modul({
    id: 'rechenkette', skaliert: true, titel: 'Rechenketten', klassen: [1, 2, 3, 4], bereich: 'zahlen', thema: 'Rechnen in Schritten', typ: 'eingabe', stufen: 3, lesefrei: true,
    beschreibung: 'Von Kästchen zu Kästchen rechnen. Stufe 1 ein Schritt, Stufe 2 zwei Schritte, Stufe 3 drei Schritte. Zahlenraum passend zur Klasse, ab Klasse 2 auch mal und geteilt',
    erzeuge(stufe, ctx) {
      const k = kl(ctx, 1, 4);
      const max = { 1: 20, 2: 100, 3: 1000, 4: 10000 }[k];
      const groesse = { 1: [1, 9], 2: [2, 30], 3: [10, 300], 4: [100, 3000] }[k];
      const rund = k === 3 ? 10 : k === 4 ? 100 : 1;
      let wert = Math.round(h.zufall(1, max / 2) / rund) * rund || rund;
      const werte = [wert], schritte = [], anzahl = stufe;
      for (let i = 0; i < anzahl; i++) {
        let op, z, neu;
        for (let v = 0; v < 30; v++) {
          op = k >= 2 && stufe === 3 && Math.random() < 0.35 ? h.wahl(['·', ':']) : h.wahl(['+', '−']);
          if (op === '·') { z = h.wahl(k === 2 ? [2, 3, 5] : [2, 3, 4, 5, 10]); neu = wert * z; }
          else if (op === ':') { z = h.wahl([2, 3, 4, 5, 10]); neu = wert % z === 0 ? wert / z : -1; }
          else { z = Math.max(rund, Math.round(h.zufall(groesse[0], groesse[1]) / rund) * rund); neu = op === '+' ? wert + z : wert - z; }
          if (neu >= 0 && neu <= max) break;
          neu = -1;
        }
        if (neu < 0) { op = '+'; z = 0; neu = wert; }
        if (z === 0) return this.erzeuge(stufe, ctx);
        schritte.push(op + ' ' + tsd(z)); werte.push(neu); wert = neu;
      }
      const ant = werte[werte.length - 1];
      // Zwischenergebnisse als leere Kästchen: das Kind rechnet Schritt für Schritt
      const zeig = werte.map((w, i) => i === 0 ? w : i === werte.length - 1 ? null : '');
      return { frage: 'Welche Zahl kommt am Ende heraus?', bild: ctx.bild.rechenkette(zeig, schritte.map(s => s.replace('−', '−'))), antwort: ant,
        sprich: 'Rechne von Kästchen zu Kästchen. Du startest bei ' + werte[0] + '. ' + schritte.map(s => s.replace('+', 'plus').replace('−', 'minus').replace('·', 'mal').replace(':', 'geteilt durch')).join(', dann ') + '. Welche Zahl kommt am Ende heraus?',
        erklaerung: werte.map(tsd).join(' → ') };
    }
  });
})();
