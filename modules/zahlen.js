/* Bereich: Zahlen & Rechnen */
(function () {
  const h = ZZ.h;

  ZZ.modul({
    id: 'plus-10', titel: 'Plus bis 10', klassen: [1], bereich: 'zahlen', thema: 'Addition', typ: 'eingabe', stufen: 3,
    beschreibung: 'Stufe 1 mit Zwanzigerfeld, Stufe 2 ohne Bild, Stufe 3 Platzhalteraufgaben',
    erzeuge(stufe, ctx) {
      const c = h.zufall(stufe === 1 ? 2 : 4, 10), a = h.zufall(0, c), b = c - a;
      if (stufe === 3) return { frage: a + ' + ☐ = ' + c, antwort: b, erklaerung: c + ' − ' + a + ' = ' + b };
      return { frage: a + ' + ' + b + ' = ☐', antwort: c, bild: stufe === 1 ? ctx.bild.zwanzigerfeld(a, b) : null, erklaerung: a + ' + ' + b + ' = ' + c };
    }
  });

  ZZ.modul({
    id: 'minus-10', titel: 'Minus bis 10', klassen: [1], bereich: 'zahlen', thema: 'Subtraktion', typ: 'eingabe', stufen: 3,
    erzeuge(stufe, ctx) {
      const a = h.zufall(3, 10), b = h.zufall(0, a), c = a - b;
      if (stufe === 3) return { frage: a + ' − ☐ = ' + c, antwort: b, erklaerung: a + ' − ' + c + ' = ' + b };
      return { frage: a + ' − ' + b + ' = ☐', antwort: c, bild: stufe === 1 ? ctx.bild.zwanzigerfeld(c, 0) : null, erklaerung: 'Von ' + a + ' nimmst du ' + b + ' weg. Es bleiben ' + c + '.' };
    }
  });

  ZZ.modul({
    id: 'rechnen-20', titel: 'Plus und Minus bis 20', klassen: [1, 2], bereich: 'zahlen', thema: 'Zehnerübergang', typ: 'eingabe', stufen: 3,
    beschreibung: 'Stufe 1 ohne Zehnerübergang, Stufe 2 mit Zehnerübergang, Stufe 3 Platzhalter',
    erzeuge(stufe, ctx) {
      const plus = Math.random() < 0.5;
      let a, b;
      if (stufe === 1) { a = h.zufall(11, 17); b = h.zufall(1, 19 - a); if (!plus) { a = h.zufall(12, 19); b = h.zufall(1, a - 10); } }
      else { a = h.zufall(4, 9); b = h.zufall(11 - a, 9); if (!plus) { a = h.zufall(11, 18); b = h.zufall(a - 9, 9); } }
      const c = plus ? a + b : a - b, op = plus ? ' + ' : ' − ';
      if (stufe === 3) return { frage: a + op + '☐ = ' + c, antwort: b, erklaerung: a + op + b + ' = ' + c };
      let erkl = a + op + b + ' = ' + c;
      if (stufe === 2 && plus) erkl = a + ' + ' + (10 - a) + ' = 10, dann + ' + (b - (10 - a)) + ' = ' + c;
      if (stufe === 2 && !plus) erkl = a + ' − ' + (a - 10) + ' = 10, dann − ' + (b - (a - 10)) + ' = ' + c;
      return { frage: a + op + b + ' = ☐', antwort: c, bild: stufe === 2 && plus ? ctx.bild.zwanzigerfeld(a, b) : null, erklaerung: erkl };
    }
  });

  ZZ.modul({
    id: 'vergleichen', titel: 'Größer, kleiner, gleich', klassen: [1, 2], bereich: 'zahlen', thema: 'Zahlvergleich', typ: 'auswahl', stufen: 3,
    erzeuge(stufe, ctx) {
      let a, b, frage, bild = null;
      const k = ctx.klasse >= 2 ? 2 : 1, max = k === 1 ? (stufe === 1 ? 10 : 20) : (stufe === 1 ? 20 : 100);
      a = h.zufall(1, max); b = Math.random() < 0.2 ? a : h.zufall(1, max);
      frage = a + ' ◯ ' + b;
      let wa = a, wb = b;
      if (stufe === 1) bild = '<div class="nebeneinander">' + ctx.bild.punktreihe(a, '#ff5d73') + ctx.bild.punktreihe(b, '#4d8bff') + '</div>';
      if (stufe === 3 && Math.random() < 0.5) {
        const x = k === 1 ? h.zufall(2, 9) : h.zufall(12, 59), y = k === 1 ? h.zufall(2, 9) : h.zufall(6, 39); wa = x + y; wb = h.zufall(wa - 2, wa + 2);
        frage = x + ' + ' + y + ' ◯ ' + wb;
      }
      const ant = wa < wb ? '<' : wa > wb ? '>' : '=';
      return { frage: frage, antwort: ant, optionen: ['<', '=', '>'], bild: bild, hinweis: 'Welches Zeichen passt in den Kreis?', erklaerung: 'Richtig ist: ' + frage.replace('◯', ant) };
    }
  });

  ZZ.modul({
    id: 'nachbarzahlen', titel: 'Nachbarzahlen', klassen: [1, 2], bereich: 'zahlen', thema: 'Zahlenraum', typ: 'eingabe', stufen: 3,
    erzeuge(stufe, ctx) {
      const max = ctx.klasse >= 2 ? 100 : stufe === 1 ? 10 : 20;
      if (stufe === 3) {
        const n = h.zufall(11, ctx.klasse >= 2 ? 99 : 19); if (n % 10 === 0) return this.erzeuge(stufe, ctx);
        const unten = Math.random() < 0.5;
        const z = unten ? Math.floor(n / 10) * 10 : Math.ceil(n / 10) * 10;
        return { frage: (unten ? 'Welcher Zehner kommt vor ' : 'Welcher Zehner kommt nach ') + n + '?', antwort: z, erklaerung: 'Die Nachbarzehner von ' + n + ' sind ' + Math.floor(n / 10) * 10 + ' und ' + Math.ceil(n / 10) * 10 + '.' };
      }
      const n = h.zufall(2, max - 1), vor = Math.random() < 0.5;
      return { frage: vor ? '☐ , ' + n + ' , ' + (n + 1) : (n - 1) + ' , ' + n + ' , ☐', hinweis: 'Welche Zahl fehlt?', antwort: vor ? n - 1 : n + 1, erklaerung: (n - 1) + ', ' + n + ', ' + (n + 1) };
    }
  });

  ZZ.modul({
    id: 'zehner-einer', titel: 'Zehner und Einer', klassen: [1, 2], bereich: 'zahlen', thema: 'Stellenwert', typ: 'eingabe', stufen: 3,
    erzeuge(stufe, ctx) {
      const z = stufe === 1 || ctx.klasse < 2 ? 1 : h.zufall(1, 9), e = h.zufall(0, 9);   // Klasse 1: Zahlenraum bis 20
      if (stufe === 3) {
        const n = z * 10 + e, frageZ = Math.random() < 0.5;
        return { frage: 'Wie viele ' + (frageZ ? 'Zehner' : 'Einer') + ' hat die Zahl ' + n + '?', antwort: frageZ ? z : e, erklaerung: n + ' = ' + z + ' Zehner und ' + e + ' Einer' };
      }
      return { frage: 'Welche Zahl ist das?', bild: ctx.bild.zehnerEiner(z, e), antwort: z * 10 + e, hinweis: 'Eine Stange sind 10, ein Würfel ist 1.', erklaerung: z + ' Zehner und ' + e + ' Einer sind ' + (z * 10 + e) };
    }
  });

  ZZ.modul({
    id: 'verdoppeln', titel: 'Verdoppeln und Halbieren', klassen: [1, 2], bereich: 'zahlen', thema: 'Verdoppeln', typ: 'eingabe', stufen: 2,
    erzeuge(stufe, ctx) {
      const max = ctx.klasse >= 2 ? (stufe === 1 ? 10 : 50) : (stufe === 1 ? 5 : 10);
      if (Math.random() < 0.5) { const n = h.zufall(1, max); return { frage: 'Das Doppelte von ' + n + '?', antwort: 2 * n, erklaerung: n + ' + ' + n + ' = ' + 2 * n }; }
      const n = h.zufall(1, max); return { frage: 'Die Hälfte von ' + 2 * n + '?', antwort: n, erklaerung: n + ' + ' + n + ' = ' + 2 * n + ', also ist die Hälfte ' + n };
    }
  });

  ZZ.modul({
    id: 'rechnen-100', titel: 'Plus und Minus bis 100', klassen: [2, 3], bereich: 'zahlen', thema: 'Addition/Subtraktion', typ: 'eingabe', stufen: 3,
    beschreibung: 'Stufe 1 ZE ± E ohne Übergang, Stufe 2 ZE ± Z, Stufe 3 ZE ± ZE mit Übergang',
    erzeuge(stufe) {
      const plus = Math.random() < 0.5;
      let a, b;
      if (stufe === 1) {
        if (plus) { a = h.zufall(1, 8) * 10 + h.zufall(0, 7); b = h.zufall(1, 9 - (a % 10)); }
        else { a = h.zufall(2, 9) * 10 + h.zufall(2, 9); b = h.zufall(1, a % 10); }
      } else if (stufe === 2) {
        if (plus) { a = h.zufall(11, 69); b = h.zufall(1, Math.floor((99 - a) / 10)) * 10; }
        else { a = h.zufall(31, 99); b = h.zufall(1, Math.floor(a / 10) - 1) * 10; }
      } else {
        if (plus) { const za = h.zufall(1, 6), ae = h.zufall(2, 9), zb = h.zufall(1, 8 - za), be = h.zufall(10 - ae, 9); a = za * 10 + ae; b = zb * 10 + be; }
        else { const za = h.zufall(3, 9), ae = h.zufall(0, 7), zb = h.zufall(1, za - 2), be = h.zufall(ae + 1, 9); a = za * 10 + ae; b = zb * 10 + be; }
      }
      const c = plus ? a + b : a - b;
      return { frage: a + (plus ? ' + ' : ' − ') + b + ' = ☐', antwort: c, erklaerung: a + (plus ? ' + ' : ' − ') + b + ' = ' + c };
    }
  });

  ZZ.modul({
    id: 'einmaleins', titel: 'Das Einmaleins', klassen: [2, 3], bereich: 'zahlen', thema: 'Multiplikation', typ: 'eingabe', stufen: 3,
    beschreibung: 'Stufe 1 Kernaufgaben (·1, ·2, ·5, ·10), Stufe 2 alle Reihen, Stufe 3 Platzhalter',
    erzeuge(stufe) {
      const reihe = stufe === 1 ? h.wahl([1, 2, 5, 10]) : h.zufall(2, 10), f = h.zufall(stufe === 1 ? 1 : 2, 10);
      if (stufe === 3) return { frage: f + ' · ☐ = ' + f * reihe, antwort: reihe, erklaerung: f + ' · ' + reihe + ' = ' + f * reihe };
      return { frage: f + ' · ' + reihe + ' = ☐', antwort: f * reihe, erklaerung: f + ' mal ' + reihe + ' ist ' + f * reihe };
    }
  });

  ZZ.modul({
    id: 'geteilt', titel: 'Geteilt durch', klassen: [2, 3], bereich: 'zahlen', thema: 'Division', typ: 'eingabe', stufen: 2,
    erzeuge(stufe) {
      const d = stufe === 1 ? h.wahl([2, 5, 10]) : h.zufall(2, 10), q = h.zufall(stufe === 1 ? 1 : 2, 10);
      return { frage: d * q + ' : ' + d + ' = ☐', antwort: q, erklaerung: q + ' · ' + d + ' = ' + d * q + ', also ' + d * q + ' : ' + d + ' = ' + q };
    }
  });

  ZZ.modul({
    id: 'rechnen-1000', titel: 'Rechnen bis 1000', klassen: [3, 4], bereich: 'zahlen', thema: 'Addition/Subtraktion', typ: 'eingabe', stufen: 3,
    erzeuge(stufe) {
      const plus = Math.random() < 0.5;
      let a, b;
      if (stufe === 1) { a = h.zufall(1, 8) * 100; b = h.zufall(1, 9 - a / 100) * 100; if (!plus) { a = h.zufall(3, 9) * 100; b = h.zufall(1, a / 100 - 1) * 100; } }
      else if (stufe === 2) { a = h.zufall(100, 800); b = h.zufall(1, 9) * 10; if (!plus) a += 100; }
      else { a = h.zufall(150, 700); b = h.zufall(120, 999 - a); if (!plus) { a = h.zufall(400, 999); b = h.zufall(110, a - 100); } }
      const c = plus ? a + b : a - b;
      return { frage: a + (plus ? ' + ' : ' − ') + b + ' = ☐', antwort: c, erklaerung: a + (plus ? ' + ' : ' − ') + b + ' = ' + c };
    }
  });
})();
