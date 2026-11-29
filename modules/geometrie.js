/* Bereich: Raum & Form – Klasse 1 bis 4
   Lagebeziehungen, Körper, Symmetrie, Würfelgebäude, Fläche und Umfang,
   Würfelnetze, Planquadrate */
(function () {
  const h = ZZ.h;
  const FARBEN = ['#7ad15b', '#ff8f6b', '#4d8bff', '#ffd23f', '#b07cff', '#46c1a8'];
  const SYMBOLNAMEN = { kreis: 'Kreis', dreieck: 'Dreieck', quadrat: 'Quadrat', stern: 'Stern' };
  const symOpt = (namen, bild) => namen.map(n => ({ wert: n, anzeige: bild.symbol(n) }));

  ZZ.modul({
    id: 'lagebeziehungen', titel: 'Links, rechts, oben, unten', klassen: [1], bereich: 'raum', thema: 'Lagebeziehungen', typ: 'auswahl', stufen: 2,
    beschreibung: 'Stufe 1 in einer Reihe (links, rechts, zwischen), Stufe 2 im Gitter (oben, unten)',
    erzeuge(stufe, ctx) {
      const namen = h.mische(Object.keys(SYMBOLNAMEN));
      if (stufe === 1) {
        const art = h.wahl(['rechts', 'links', 'zwischen', 'ganz']);
        let frage, ant;
        if (art === 'rechts') { const i = h.zufall(0, 2); ant = namen[i + 1]; frage = 'Was liegt direkt rechts neben dem ' + SYMBOLNAMEN[namen[i]] + '?'; }
        else if (art === 'links') { const i = h.zufall(1, 3); ant = namen[i - 1]; frage = 'Was liegt direkt links neben dem ' + SYMBOLNAMEN[namen[i]] + '?'; }
        else if (art === 'zwischen') { const i = h.zufall(0, 1); ant = namen[i + 1]; frage = 'Was liegt zwischen ' + SYMBOLNAMEN[namen[i]] + ' und ' + SYMBOLNAMEN[namen[i + 2]] + '?'; }
        else { const l = Math.random() < 0.5; ant = l ? namen[0] : namen[3]; frage = 'Was liegt ganz ' + (l ? 'links' : 'rechts') + '?'; }
        return { frage: '<span class="musterreihe">' + namen.map(ctx.bild.symbol).join('') + '</span>', hinweis: frage, antwort: ant, optionen: symOpt(h.mische(namen), ctx.bild),
          erklaerung: 'Richtig ist: ' + SYMBOLNAMEN[ant] + '. Tipp: Bei der linken Hand bilden Daumen und Zeigefinger ein L.' };
      }
      // 2 × 2 Gitter
      const pos = { '0,0': namen[0], '1,0': namen[1], '0,1': namen[2], '1,1': namen[3] };
      const marken = {}; Object.keys(pos).forEach(k => { marken[k] = ctx.bild.symbolInnen(pos[k]); });
      const art = h.wahl(['ueber', 'unter', 'ecke']);
      let frage, ant;
      if (art === 'ueber') { const x = h.zufall(0, 1); ant = pos[x + ',0']; frage = 'Was liegt über dem ' + SYMBOLNAMEN[pos[x + ',1']] + '?'; }
      else if (art === 'unter') { const x = h.zufall(0, 1); ant = pos[x + ',1']; frage = 'Was liegt unter dem ' + SYMBOLNAMEN[pos[x + ',0']] + '?'; }
      else { const x = h.zufall(0, 1), y = h.zufall(0, 1); ant = pos[x + ',' + y]; frage = 'Was liegt ' + (y ? 'unten' : 'oben') + ' ' + (x ? 'rechts' : 'links') + '?'; }
      return { frage: 'Schau genau hin!', hinweis: frage, bild: ctx.bild.kaestchen(2, 2, {}, { marken: marken, maxH: 130 }), antwort: ant,
        optionen: symOpt(h.mische(namen), ctx.bild), erklaerung: 'Richtig ist: ' + SYMBOLNAMEN[ant] + '.' };
    }
  });

  const KOERPER = { wuerfel: 'Würfel', quader: 'Quader', kugel: 'Kugel', zylinder: 'Zylinder', kegel: 'Kegel', pyramide: 'Pyramide' };
  const EKF = { wuerfel: [8, 12, 6], quader: [8, 12, 6], pyramide: [5, 8, 5] };
  ZZ.modul({
    id: 'koerper', stufenFuer: { 1: 2 }, titel: 'Geometrische Körper', klassen: [1, 2, 3, 4], bereich: 'raum', thema: 'Körper', typ: 'auswahl', stufen: 3,
    beschreibung: 'Stufe 1 Würfel, Quader, Kugel, Zylinder benennen, Stufe 2 auch Kegel und Pyramide, Stufe 3 Ecken, Kanten und Flächen zählen',
    erzeuge(stufe, ctx) {
      if (stufe === 3) {
        const k = h.wahl(Object.keys(EKF)), arten = ctx.klasse >= 3 ? ['Ecken', 'Kanten', 'Flächen'] : ['Ecken', 'Flächen'], a = h.wahl(arten);
        const wert = EKF[k][['Ecken', 'Kanten', 'Flächen'].indexOf(a)];
        return { typ: 'eingabe', frage: 'Wie viele ' + a + ' hat ' + (k === 'pyramide' ? 'diese Pyramide' : 'dieser ' + KOERPER[k]) + '?', bild: ctx.bild.koerper(k, h.wahl(FARBEN)), antwort: wert,
          hinweis: a === 'Kanten' ? 'Kanten sind die Linien, an denen zwei Flächen zusammenstoßen.' : a === 'Ecken' ? 'Denk auch an die Ecken, die man hinten nicht sieht.' : 'Denk auch an die Flächen hinten und unten.',
          erklaerung: (k === 'pyramide' ? 'Eine Pyramide mit viereckiger Grundfläche' : 'Ein ' + KOERPER[k]) + ' hat ' + EKF[k][0] + ' Ecken, ' + EKF[k][1] + ' Kanten und ' + EKF[k][2] + ' Flächen.' };
      }
      const auswahl = stufe === 1 ? ['wuerfel', 'quader', 'kugel', 'zylinder'] : Object.keys(KOERPER);
      const k = h.wahl(auswahl);
      const opt = h.mische([k, ...h.mische(auswahl.filter(x => x !== k)).slice(0, 3)]);
      const tipps = { wuerfel: 'Beim Würfel sind alle Flächen gleich große Quadrate.', quader: 'Der Quader hat rechteckige Flächen.', kugel: 'Die Kugel ist überall rund und rollt in alle Richtungen.',
        zylinder: 'Der Zylinder hat zwei runde Flächen und kann rollen.', kegel: 'Der Kegel hat eine runde Fläche und eine Spitze.', pyramide: 'Die Pyramide hat eine Grundfläche und Dreiecke, die sich in der Spitze treffen.' };
      return { frage: 'Wie heißt dieser Körper?', bild: ctx.bild.koerper(k, h.wahl(FARBEN)), antwort: KOERPER[k], optionen: opt.map(x => KOERPER[x]), erklaerung: tipps[k] };
    }
  });

  /* Zufallsmuster auf einem Gitter, symmetrisch zur senkrechten Mitte */
  function symmetrischesMuster(sp, ze, farbe) {
    const z = {}, halb = sp / 2;
    for (let y = 0; y < ze; y++) for (let x = 0; x < halb; x++) if (Math.random() < 0.45) { z[x + ',' + y] = farbe; z[(sp - 1 - x) + ',' + y] = farbe; }
    if (Object.keys(z).length < 4) return symmetrischesMuster(sp, ze, farbe);
    return z;
  }
  ZZ.modul({
    id: 'symmetrie', titel: 'Achsensymmetrie', klassen: [2, 3, 4], bereich: 'raum', thema: 'Symmetrie', typ: 'auswahl', stufen: 2,
    beschreibung: 'Stufe 1 symmetrische Figur erkennen, Stufe 2 Figur an der Spiegelachse ergänzen',
    erzeuge(stufe, ctx) {
      const sp = 6, ze = 4, farbe = h.wahl(FARBEN);
      if (stufe === 1) {
        const sym = symmetrischesMuster(sp, ze, farbe);
        const kaputt = () => {
          const z = Object.assign({}, symmetrischesMuster(sp, ze, farbe));
          // eine Zelle nur auf einer Seite ändern
          const x = h.zufall(0, 2), y = h.zufall(0, ze - 1), k = x + ',' + y;
          if (z[k]) delete z[k]; else z[k] = farbe;
          return z;
        };
        const muster = h.mische([{ z: sym, ok: true }, { z: kaputt() }, { z: kaputt() }]);
        const opt = muster.map((m, i) => ({ wert: String.fromCharCode(65 + i), anzeige: ctx.bild.kaestchen(sp, ze, m.z, { maxH: 80 }) }));
        const r = String.fromCharCode(65 + muster.findIndex(m => m.ok));
        return { frage: 'Welche Figur ist achsensymmetrisch?', hinweis: 'Stell dir einen Spiegel in der Mitte vor.', antwort: r, optionen: opt,
          erklaerung: 'Bei der symmetrischen Figur ist die rechte Hälfte das Spiegelbild der linken.' };
      }
      const voll = symmetrischesMuster(sp, ze, farbe), halb = {};
      Object.keys(voll).forEach(k => { if (Number(k.split(',')[0]) < sp / 2) halb[k] = voll[k]; });
      const n = Object.keys(voll).length;
      return { typ: 'eingabe', frage: 'Wie viele Kästchen sind gefärbt, wenn du die Figur spiegelst?', hinweis: 'Ergänze im Kopf die andere Seite der roten Spiegelachse.',
        bild: ctx.bild.kaestchen(sp, ze, halb, { achse: sp / 2 }), antwort: n,
        erklaerung: 'Links sind ' + n / 2 + ' Kästchen, rechts kommen gespiegelt noch einmal ' + n / 2 + ' dazu: ' + n };
    }
  });

  ZZ.modul({
    id: 'wuerfelgebaeude', titel: 'Würfelgebäude', klassen: [2, 3, 4], bereich: 'raum', thema: 'Räumliches Denken', typ: 'eingabe', stufen: 3,
    beschreibung: 'Würfel zählen. Stufe 1 eine Reihe, Stufe 2 zwei Reihen, Stufe 3 größere Gebäude',
    erzeuge(stufe, ctx) {
      const R = stufe === 1 ? 1 : 2, C = stufe === 3 ? 3 : 2 + (stufe === 1 ? 1 : 0), max = stufe === 3 ? 4 : 3;
      // nach vorne und nach rechts nicht höher, damit kein Turm versteckt ist
      const hoehen = [];
      for (let r = 0; r < R; r++) {
        hoehen.push([]);
        for (let c = 0; c < C; c++) {
          const grenze = Math.min(r ? hoehen[r - 1][c] : max, c ? hoehen[r][c - 1] : max);
          hoehen[r].push(r === 0 && c === 0 ? h.zufall(2, max) : h.zufall(Math.max(1, grenze - 2), grenze));
        }
      }
      const n = hoehen.flat().reduce((a, b) => a + b, 0);
      if (n < 3) return this.erzeuge(stufe, ctx);
      return { frage: 'Aus wie vielen Würfeln ist das Gebäude gebaut?', hinweis: 'Unter jedem Würfel steht ein Würfel – nichts schwebt.', bild: ctx.bild.wuerfelgebaeude(hoehen), antwort: n,
        erklaerung: 'Zähle Turm für Turm: ' + hoehen.flat().join(' + ') + ' = ' + n };
    }
  });

  ZZ.modul({
    id: 'flaeche-umfang', titel: 'Fläche und Umfang', klassen: [3, 4], bereich: 'raum', thema: 'Flächeninhalt/Umfang', typ: 'eingabe', stufen: 3,
    beschreibung: 'Stufe 1 Kästchen zählen (Fläche), Stufe 2 Umfang von Rechtecken, Stufe 3 zusammengesetzte Figuren und Rechnen mit cm²',
    erzeuge(stufe, ctx) {
      const farbe = h.wahl(FARBEN), b = h.zufall(2, 7), hh = h.zufall(2, 4);
      const rechteck = (x0, y0, w, he) => { const z = {}; for (let x = 0; x < w; x++) for (let y = 0; y < he; y++) z[(x0 + x) + ',' + (y0 + y)] = farbe; return z; };
      if (stufe === 1) return { frage: 'Wie viele Kästchen ist die Fläche groß?', bild: ctx.bild.kaestchen(b + 2, hh + 2, rechteck(1, 1, b, hh)), antwort: b * hh, einheit: 'Kästchen',
        erklaerung: hh + ' Reihen mit je ' + b + ' Kästchen: ' + hh + ' · ' + b + ' = ' + b * hh };
      if (stufe === 2) return { frage: 'Wie lang ist der Umfang?', hinweis: 'Eine Kästchenseite ist 1 cm lang. Fahre einmal um die Figur herum.', bild: ctx.bild.kaestchen(b + 2, hh + 2, rechteck(1, 1, b, hh)),
        antwort: 2 * (b + hh), einheit: 'cm', erklaerung: b + ' + ' + hh + ' + ' + b + ' + ' + hh + ' = ' + 2 * (b + hh) + ' cm' };
      if (ctx.klasse >= 4 && Math.random() < 0.4) {
        const l = h.zufall(3, 12), w = h.zufall(2, 9);
        return { frage: '<span class="fragetext">Ein Rechteck ist ' + l + ' cm lang und ' + w + ' cm breit. Wie groß ist sein Flächeninhalt?</span>', antwort: l * w, einheit: 'cm²',
          erklaerung: 'Länge mal Breite: ' + l + ' · ' + w + ' = ' + l * w + ' cm²' };
      }
      // L-Form: Rechteck ohne Ecke
      const B = h.zufall(4, 7), H = h.zufall(3, 4), cb = h.zufall(1, B - 2), ch = h.zufall(1, H - 1);
      const z = rechteck(1, 1, B, H);
      for (let x = 0; x < cb; x++) for (let y = 0; y < ch; y++) delete z[(1 + B - 1 - x) + ',' + (1 + y)];
      const flaeche = B * H - cb * ch;
      if (Math.random() < 0.5) return { frage: 'Wie viele Kästchen ist die Fläche groß?', bild: ctx.bild.kaestchen(B + 2, H + 2, z), antwort: flaeche, einheit: 'Kästchen',
        erklaerung: 'Ganzes Rechteck ' + B + ' · ' + H + ' = ' + B * H + ', minus die fehlende Ecke ' + cb * ch + ': ' + flaeche };
      return { frage: 'Wie lang ist der Umfang?', hinweis: 'Eine Kästchenseite ist 1 cm lang.', bild: ctx.bild.kaestchen(B + 2, H + 2, z), antwort: 2 * (B + H), einheit: 'cm',
        erklaerung: 'Zähle alle Randstücke: ' + 2 * (B + H) + ' cm. Die Ecke ändert den Umfang hier nicht.' };
    }
  });

  /* Würfelnetze: die 11 echten Netze und einige Fälle, die keine sind */
  const NETZE = [
    ...[0, 1, 2, 3].flatMap(a => [0, 1, 2, 3].map(b => [[0, 1], [1, 1], [2, 1], [3, 1], [a, 0], [b, 2]])),   // 1-4-1
    ...[1, 2, 3].map(b => [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [b, 2]]),                                // 2-3-1
    [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]],                                                        // 2-2-2
    [[0, 0], [1, 0], [2, 0], [2, 1], [3, 1], [4, 1]]                                                         // 3-3
  ];
  const KEINE_NETZE = [
    [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]],
    [[0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [1, 0]],
    [[0, 1], [1, 1], [2, 1], [3, 1], [0, 0], [2, 0]],
    [[0, 1], [1, 1], [2, 1], [3, 1], [1, 0], [2, 0]],
    [[0, 0], [1, 0], [2, 0], [1, 1], [2, 1], [3, 1]],
    [[0, 0], [0, 1], [0, 2], [0, 3], [1, 3], [2, 3]]
  ];
  function drehe(zellen) {
    let z = zellen.map(p => p.slice());
    for (let i = h.zufall(0, 3); i > 0; i--) z = z.map(([x, y]) => [-y, x]);
    if (Math.random() < 0.5) z = z.map(([x, y]) => [-x, y]);
    const mx = Math.min(...z.map(p => p[0])), my = Math.min(...z.map(p => p[1]));
    return z.map(([x, y]) => [x - mx, y - my]);
  }
  function netzBild(zellen, bild, maxH) {
    const z = drehe(zellen), sp = Math.max(...z.map(p => p[0])) + 1, ze = Math.max(...z.map(p => p[1])) + 1, f = {};
    z.forEach(([x, y]) => { f[x + ',' + y] = '#ffd23f'; });
    return bild.kaestchen(sp, ze, f, { maxH: maxH, nurZellen: true });
  }
  ZZ.modul({
    id: 'wuerfelnetze', titel: 'Würfelnetze', klassen: [3, 4], bereich: 'raum', thema: 'Räumliches Denken', typ: 'auswahl', stufen: 2,
    beschreibung: 'Stufe 1 entscheiden, ob ein Netz einen Würfel ergibt, Stufe 2 das richtige Netz aus drei auswählen',
    erzeuge(stufe, ctx) {
      if (stufe === 1) {
        const ok = Math.random() < 0.5, netz = ok ? h.wahl(NETZE) : h.wahl(KEINE_NETZE);
        return { frage: 'Kann man aus diesem Netz einen Würfel falten?', bild: netzBild(netz, ctx.bild, 160), antwort: ok ? 'Ja' : 'Nein', optionen: ['Ja', 'Nein'],
          erklaerung: ok ? 'Ja: Beim Falten bekommt jede der 6 Würfelflächen genau ein Quadrat.' : 'Nein: Beim Falten liegen zwei Quadrate übereinander, und eine Würfelfläche bleibt offen.' };
      }
      const falsch = h.mische(KEINE_NETZE).slice(0, 2);
      const liste = h.mische([{ z: h.wahl(NETZE), ok: true }, { z: falsch[0] }, { z: falsch[1] }]);
      const r = String.fromCharCode(65 + liste.findIndex(x => x.ok));
      return { frage: 'Aus welchem Netz kann man einen Würfel falten?', antwort: r,
        optionen: liste.map((x, i) => ({ wert: String.fromCharCode(65 + i), anzeige: netzBild(x.z, ctx.bild, 90) })),
        erklaerung: 'Ein Würfelnetz hat 6 Quadrate, und beim Falten darf sich nichts überlappen. Nie 4 Quadrate in einem 2×2-Block!' };
    }
  });

  ZZ.modul({
    id: 'planquadrate', titel: 'Planquadrate und Wege', klassen: [3, 4], bereich: 'raum', thema: 'Orientierung', typ: 'auswahl', stufen: 2,
    beschreibung: 'Stufe 1 Feld ablesen (z. B. C4), Stufe 2 Wegbeschreibung folgen',
    erzeuge(stufe, ctx) {
      const n = 5, feld = (x, y) => String.fromCharCode(65 + x) + (y + 1);
      const x = h.zufall(0, n - 1), y = h.zufall(0, n - 1);
      const andere = (rx, ry) => { const s = new Set([feld(rx, ry), feld(ry, rx)]); while (s.size < 4) s.add(feld(h.zufall(0, n - 1), h.zufall(0, n - 1))); return h.mische(Array.from(s)); };
      if (stufe === 1) {
        const marken = {}; marken[x + ',' + y] = ctx.bild.symbolInnen('stern');
        return { frage: 'In welchem Feld liegt der Stern?', hinweis: 'Erst der Buchstabe (oben), dann die Zahl (links).', bild: ctx.bild.kaestchen(n, n, {}, { koordinaten: true, marken: marken }),
          antwort: feld(x, y), optionen: andere(x, y), erklaerung: 'Der Stern liegt in Spalte ' + String.fromCharCode(65 + x) + ' und Zeile ' + (y + 1) + ': ' + feld(x, y) };
      }
      const dx = h.zufall(-x, n - 1 - x), dy = h.zufall(-y, n - 1 - y);
      if (dx === 0 && dy === 0) return this.erzeuge(stufe, ctx);
      const tx = x + dx, ty = y + dy;
      const teile = [];
      if (dx) teile.push(Math.abs(dx) + ' ' + (Math.abs(dx) === 1 ? 'Feld' : 'Felder') + ' nach ' + (dx > 0 ? 'rechts' : 'links'));
      if (dy) teile.push(Math.abs(dy) + ' ' + (Math.abs(dy) === 1 ? 'Feld' : 'Felder') + ' nach ' + (dy > 0 ? 'unten' : 'oben'));
      const marken = {}; marken[x + ',' + y] = ctx.bild.symbolInnen('kreis');
      return { frage: '<span class="fragetext">Start beim Kreis. Gehe ' + teile.join(' und ') + '. Wo bist du?</span>', bild: ctx.bild.kaestchen(n, n, {}, { koordinaten: true, marken: marken }),
        antwort: feld(tx, ty), optionen: andere(tx, ty), erklaerung: 'Vom Feld ' + feld(x, y) + ' kommst du nach ' + feld(tx, ty) + '.' };
    }
  });
})();
