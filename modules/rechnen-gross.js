/* Bereich: Zahlen & Rechnen – Klasse 3 und 4
   Kopfrechnen mit großen Zahlen, Teilen mit Rest, schriftliche Rechenverfahren,
   Überschlag, Rechenregeln, Teiler und Vielfache */
(function () {
  const h = ZZ.h;
  const kl = (ctx, min, max) => Math.min(max, Math.max(min, ctx.klasse || min));
  const tsd = n => ZZ.bild.tsd(n);
  const stellen = n => String(n).length;

  ZZ.modul({
    id: 'malnehmen-gross', skaliert: true, titel: 'Mal und geteilt mit großen Zahlen', klassen: [3, 4], bereich: 'zahlen', thema: 'Multiplikation/Division', typ: 'eingabe', stufen: 3,
    beschreibung: 'Stufe 1 mit Zehnern und Hundertern (6 · 30, 480 : 6), Stufe 2 halbschriftlich (7 · 23, 96 : 4), Stufe 3 größere Zahlen',
    erzeuge(stufe, ctx) {
      const k = kl(ctx, 3, 4), mal = Math.random() < 0.55;
      let a, b;
      if (stufe === 1) {
        a = h.zufall(2, 9); b = h.zufall(2, 9) * (k === 4 ? h.wahl([10, 100, 1000]) : h.wahl([10, 100]));
        if (k === 3 && a * b > 1000) b = b / 10;
      } else if (stufe === 2) {
        a = h.zufall(2, 9); b = h.zufall(11, k === 4 ? 99 : Math.floor(999 / a) > 99 ? 99 : Math.floor(999 / a));
      } else {
        if (k === 3) { a = h.zufall(3, 9); b = h.zufall(101, Math.floor(1000 / a)); }
        else { a = h.wahl([2, 4, 5, 20, 25, 50]); b = h.zufall(12, 400); }
      }
      const c = a * b;
      if (mal) {
        let erkl = a + ' · ' + tsd(b) + ' = ' + tsd(c);
        if (stufe === 2) { const z = Math.floor(b / 10) * 10, e = b % 10; erkl = a + ' · ' + z + ' = ' + a * z + ' und ' + a + ' · ' + e + ' = ' + a * e + ', zusammen ' + c; }
        if (stufe === 1) erkl = a + ' · ' + (b / Math.pow(10, String(b).length - 1)) + ' = ' + a * b / Math.pow(10, String(b).length - 1) + ', dann die Nullen anhängen: ' + tsd(c);
        return { frage: a + ' · ' + tsd(b) + ' = ☐', antwort: c, erklaerung: erkl };
      }
      return { frage: tsd(c) + ' : ' + a + ' = ☐', antwort: b, erklaerung: a + ' · ' + tsd(b) + ' = ' + tsd(c) + ', also ' + tsd(c) + ' : ' + a + ' = ' + tsd(b) };
    }
  });

  ZZ.modul({
    id: 'teilen-rest', titel: 'Teilen mit Rest', klassen: [3, 4], bereich: 'zahlen', thema: 'Division mit Rest', typ: 'eingabe', stufen: 2,
    beschreibung: 'Stufe 1 den Rest finden, Stufe 2 das Ergebnis finden, wenn der Rest bekannt ist',
    erzeuge(stufe) {
      const d = h.zufall(2, 9), q = h.zufall(2, 10), r = h.zufall(1, d - 1), n = d * q + r;
      if (stufe === 1) return { frage: n + ' : ' + d + ' = ' + q + ' Rest ☐', antwort: r, erklaerung: q + ' · ' + d + ' = ' + q * d + ', bis ' + n + ' fehlen noch ' + r + '.' };
      return { frage: n + ' : ' + d + ' = ☐ Rest ' + r, antwort: q, erklaerung: q + ' · ' + d + ' = ' + q * d + ', plus Rest ' + r + ' ergibt ' + n + '.' };
    }
  });

  /* Schriftliche Verfahren: Aufgabe auf Kästchenpapier, Ergebnis eintippen */
  function plusZahlen(k, stufe) {
    const st = k === 3 ? 3 : h.zufall(4, 6);
    const neu = () => h.zufall(Math.pow(10, st - 1), Math.pow(10, st) - 1);
    if (stufe === 1) {          // ohne Übertrag
      const a = String(neu()).split('').map(Number), b = a.map((d, i) => h.zufall(i === 0 ? 0 : 0, 9 - d));
      return [Number(a.join('')), Number(b.join('')) || 1];
    }
    const zahlen = [neu(), neu()]; if (stufe === 3) zahlen.push(h.zufall(Math.pow(10, st - 2), Math.pow(10, st - 1) * 5));
    const s = zahlen.reduce((x, y) => x + y, 0);
    const max = k === 3 ? 1000 : 1000000;
    return s <= max ? zahlen : plusZahlen(k, stufe);
  }
  ZZ.modul({
    id: 'schriftlich-plus', skaliert: true, titel: 'Schriftlich addieren', klassen: [3, 4], bereich: 'zahlen', thema: 'Schriftliche Addition', typ: 'eingabe', stufen: 3,
    beschreibung: 'Klasse 3 bis 1000, Klasse 4 bis 1 000 000. Stufe 1 ohne Übertrag, Stufe 2 mit Übertrag, Stufe 3 drei Zahlen',
    erzeuge(stufe, ctx) {
      const z = plusZahlen(kl(ctx, 3, 4), stufe), s = z.reduce((a, b) => a + b, 0);
      const zeilen = z.map((n, i) => (i === z.length - 1 ? '+ ' : '') + n);
      return { frage: 'Rechne schriftlich.', bild: ctx.bild.schriftlich(zeilen, stellen(s)), antwort: s,
        hinweis: 'Beginne rechts bei den Einern. Übertrag nicht vergessen!', erklaerung: z.map(tsd).join(' + ') + ' = ' + tsd(s) };
    }
  });

  ZZ.modul({
    id: 'schriftlich-minus', skaliert: true, titel: 'Schriftlich subtrahieren', klassen: [3, 4], bereich: 'zahlen', thema: 'Schriftliche Subtraktion', typ: 'eingabe', stufen: 3,
    beschreibung: 'Stufe 1 ohne Übertrag, Stufe 2 mit Übertrag, Stufe 3 mit Nullen in der oberen Zahl (z. B. 1000 − 347)',
    erzeuge(stufe, ctx) {
      const k = kl(ctx, 3, 4), st = k === 3 ? 3 : h.zufall(4, 6);
      let a, b;
      if (stufe === 1) {
        const ad = String(h.zufall(Math.pow(10, st - 1), Math.pow(10, st) - 1)).split('').map(Number);
        const bd = ad.map((d, i) => h.zufall(0, i === 0 ? Math.max(0, d - 1) : d));
        a = Number(ad.join('')); b = Number(bd.join('')) || 1;
      } else if (stufe === 2) {
        a = h.zufall(Math.pow(10, st - 1) * 3, Math.pow(10, st) - 1); b = h.zufall(Math.pow(10, st - 1), a - 1);
      } else {
        a = h.zufall(1, 9) * Math.pow(10, st - 1) + (Math.random() < 0.5 ? 0 : h.zufall(1, 9) * Math.pow(10, st - 2));
        if (k === 3 && Math.random() < 0.4) a = 1000;
        b = h.zufall(Math.pow(10, st - 2) + 1, a - 1);
      }
      const d = a - b;
      return { frage: 'Rechne schriftlich.', bild: ctx.bild.schriftlich([String(a), '− ' + b], stellen(a)), antwort: d,
        hinweis: 'Ergänze von unten nach oben, beginne bei den Einern.', erklaerung: tsd(a) + ' − ' + tsd(b) + ' = ' + tsd(d) + '. Probe: ' + tsd(d) + ' + ' + tsd(b) + ' = ' + tsd(a) };
    }
  });

  ZZ.modul({
    id: 'schriftlich-mal', titel: 'Schriftlich multiplizieren', klassen: [4], bereich: 'zahlen', thema: 'Schriftliche Multiplikation', typ: 'eingabe', stufen: 3,
    beschreibung: 'Stufe 1 dreistellig mal einstellig, Stufe 2 vierstellig mal einstellig, Stufe 3 mal zweistellig',
    erzeuge(stufe, ctx) {
      let a, b;
      if (stufe === 1) { a = h.zufall(102, 999); b = h.zufall(2, 9); }
      else if (stufe === 2) { a = h.zufall(1002, 9999); b = h.zufall(3, 9); }
      else { a = h.zufall(102, 999); b = h.zufall(12, 49); }
      const c = a * b;
      let erkl = tsd(a) + ' · ' + b + ' = ' + tsd(c);
      if (stufe === 3) { const z = Math.floor(b / 10) * 10, e = b % 10; erkl = tsd(a) + ' · ' + z + ' = ' + tsd(a * z) + ' und ' + tsd(a) + ' · ' + e + ' = ' + tsd(a * e) + ', zusammen ' + tsd(c); }
      return { frage: tsd(a) + ' · ' + b + ' = ☐', hinweis: 'Rechne schriftlich, beginne bei den Einern.', antwort: c, erklaerung: erkl };
    }
  });

  ZZ.modul({
    id: 'schriftlich-geteilt', titel: 'Schriftlich dividieren', klassen: [4], bereich: 'zahlen', thema: 'Schriftliche Division', typ: 'eingabe', stufen: 3,
    beschreibung: 'Stufe 1 dreistellig durch einstellig, Stufe 2 vierstellig durch einstellig, Stufe 3 mit Null im Ergebnis',
    erzeuge(stufe) {
      const d = h.zufall(2, 9);
      let q;
      if (stufe === 1) q = h.zufall(Math.ceil(100 / d), Math.floor(999 / d));
      else if (stufe === 2) q = h.zufall(Math.ceil(1000 / d), Math.floor(9999 / d));
      else { const s = String(h.zufall(Math.ceil(1000 / d), Math.floor(9999 / d))).split(''); s[h.zufall(1, s.length - 2)] = '0'; q = Number(s.join('')); if (q * d < 1000) return this.erzeuge(stufe); }
      const n = q * d;
      return { frage: tsd(n) + ' : ' + d + ' = ☐', hinweis: 'Rechne schriftlich, Stelle für Stelle von links.', antwort: q,
        erklaerung: tsd(n) + ' : ' + d + ' = ' + tsd(q) + '. Probe: ' + tsd(q) + ' · ' + d + ' = ' + tsd(n) };
    }
  });

  ZZ.modul({
    id: 'ueberschlag', skaliert: true, titel: 'Überschlagen', klassen: [3, 4], bereich: 'zahlen', thema: 'Überschlag', typ: 'auswahl', stufen: 2,
    beschreibung: 'Ergebnis mit gerundeten Zahlen schätzen. Stufe 1 plus und minus, Stufe 2 auch mal',
    erzeuge(stufe, ctx) {
      const k = kl(ctx, 3, 4), auf = k === 3 ? 100 : 1000, max = k === 3 ? 999 : 99999;
      const r = n => Math.round(n / auf) * auf;
      let a, b, op, ue;
      const art = stufe === 1 ? h.wahl(['+', '−']) : h.wahl(['+', '−', '·']);
      if (art === '·') { a = h.zufall(auf + 1, max / 9); b = h.zufall(2, 9); op = ' · '; ue = r(a) * b; }
      else if (art === '+') { a = h.zufall(auf * 2, max - auf); b = h.zufall(auf, max - a); op = ' + '; ue = r(a) + r(b); }
      else { a = h.zufall(auf * 2, max); b = h.zufall(auf, a - auf); op = ' − '; ue = r(a) - r(b); }
      if (r(a) === 0 || r(b) === 0 || ue <= 0) return this.erzeuge(stufe, ctx);
      const opt = new Set([ue]);
      [ue + auf, ue - auf, ue * 10, ue + 2 * auf].forEach(v => { if (v > 0 && opt.size < 4) opt.add(v); });
      return { frage: tsd(a) + op + tsd(b) + ' ≈ ?', hinweis: 'Runde beide Zahlen auf ' + (auf === 100 ? 'Hunderter' : 'Tausender') + ' und rechne im Kopf.',
        antwort: String(ue), optionen: h.mische(Array.from(opt)).map(v => ({ wert: String(v), anzeige: tsd(v) })),
        erklaerung: 'Gerundet: ' + tsd(art === '·' ? r(a) : r(a)) + op + tsd(art === '·' ? b : r(b)) + ' = ' + tsd(ue) };
    }
  });

  ZZ.modul({
    id: 'rechenregeln', titel: 'Punkt vor Strich und Klammern', klassen: [3, 4], bereich: 'zahlen', thema: 'Rechenregeln', typ: 'eingabe', stufen: 3,
    beschreibung: 'Stufe 1 Punkt vor Strich, Stufe 2 Klammern zuerst, Stufe 3 Platzhalter in Gleichungen',
    erzeuge(stufe) {
      const a = h.zufall(2, 20), b = h.zufall(2, 9), c = h.zufall(2, 9);
      if (stufe === 1) {
        if (Math.random() < 0.5) return { frage: a + ' + ' + b + ' · ' + c + ' = ☐', antwort: a + b * c, erklaerung: 'Erst ' + b + ' · ' + c + ' = ' + b * c + ', dann ' + a + ' + ' + b * c + ' = ' + (a + b * c) };
        const x = b * c + h.zufall(1, 30);
        return { frage: x + ' − ' + b + ' · ' + c + ' = ☐', antwort: x - b * c, erklaerung: 'Erst ' + b + ' · ' + c + ' = ' + b * c + ', dann ' + x + ' − ' + b * c + ' = ' + (x - b * c) };
      }
      if (stufe === 2) {
        const s = h.zufall(2, 6), t = h.zufall(1, 10 - s);
        if (Math.random() < 0.5) return { frage: '(' + s + ' + ' + t + ') · ' + c + ' = ☐', antwort: (s + t) * c, erklaerung: 'Erst die Klammer: ' + s + ' + ' + t + ' = ' + (s + t) + ', dann · ' + c + ' = ' + (s + t) * c };
        const g = h.zufall(12, 30), m = h.zufall(2, g - 2), q = h.zufall(2, 5);
        return { frage: (g * q) + ' : (' + m + ' + ' + (g - m) + ') = ☐', antwort: q, erklaerung: 'Erst die Klammer: ' + m + ' + ' + (g - m) + ' = ' + g + ', dann ' + g * q + ' : ' + g + ' = ' + q };
      }
      const x = h.zufall(2, 10), f = h.zufall(2, 9), add = h.zufall(1, 20), erg = x * f + add;
      if (Math.random() < 0.5) return { frage: '☐ · ' + f + ' + ' + add + ' = ' + erg, antwort: x, erklaerung: erg + ' − ' + add + ' = ' + (erg - add) + ', ' + (erg - add) + ' : ' + f + ' = ' + x };
      const weg = h.zufall(1, x * f - 1);
      return { frage: f + ' · ☐ − ' + weg + ' = ' + (x * f - weg), antwort: x,
        erklaerung: (x * f - weg) + ' + ' + weg + ' = ' + x * f + ', ' + x * f + ' : ' + f + ' = ' + x };
    }
  });

  ZZ.modul({
    id: 'teiler-vielfache', titel: 'Teiler und Vielfache', klassen: [3, 4], bereich: 'zahlen', thema: 'Teilbarkeit', typ: 'auswahl', stufen: 3,
    beschreibung: 'Stufe 1 Zahlen in Einmaleinsreihen finden, Stufe 2 Teiler einer Zahl, Stufe 3 Teilbarkeitsregeln (2, 3, 5, 10)',
    erzeuge(stufe, ctx) {
      if (stufe === 1) {
        const r = h.zufall(3, 9), richtig = r * h.zufall(2, 10);
        const falsch = new Set(); while (falsch.size < 3) { const z = h.zufall(10, 90); if (z % r) falsch.add(z); }
        return { frage: 'Welche Zahl gehört zur ' + r + 'er-Reihe?', antwort: String(richtig), optionen: h.mische([richtig, ...falsch]).map(String),
          erklaerung: richtig + ' = ' + richtig / r + ' · ' + r };
      }
      if (stufe === 2) {
        const n = h.wahl([12, 18, 20, 24, 30, 36, 40, 42, 45, 48, 54, 56, 60, 63, 72]);
        const teiler = [2, 3, 4, 5, 6, 7, 8, 9].filter(t => n % t === 0), nicht = [2, 3, 4, 5, 6, 7, 8, 9].filter(t => n % t);
        if (nicht.length < 3) return this.erzeuge(stufe, ctx);
        const t = h.wahl(teiler);
        return { frage: 'Durch welche Zahl kann man ' + n + ' ohne Rest teilen?', antwort: String(t), optionen: h.mische([t, ...h.mische(nicht).slice(0, 3)]).map(String),
          erklaerung: n + ' : ' + t + ' = ' + n / t };
      }
      const t = h.wahl([2, 3, 5, 10]), regel = { 2: 'Die letzte Ziffer ist gerade.', 3: 'Die Quersumme ist durch 3 teilbar.', 5: 'Die letzte Ziffer ist 0 oder 5.', 10: 'Die letzte Ziffer ist 0.' }[t];
      const richtig = t * h.zufall(Math.ceil(100 / t), Math.floor(999 / t));
      const falsch = new Set(); while (falsch.size < 3) { const z = h.zufall(100, 999); if (z % t) falsch.add(z); }
      const qs = String(richtig).split('').reduce((a, b) => a + Number(b), 0);
      return { frage: 'Welche Zahl ist durch ' + t + ' teilbar?', antwort: String(richtig), optionen: h.mische([richtig, ...falsch]).map(String),
        hinweis: 'Teilbarkeitsregel: ' + regel, erklaerung: richtig + (t === 3 ? ': Quersumme ' + qs + ' ist durch 3 teilbar.' : ' : ' + t + ' = ' + richtig / t) };
    }
  });
})();
