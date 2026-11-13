/* =====================================================================
   ZAHLENZAUBER – Weitere Bildbausteine für Aufgaben (Klasse 1–4)
   Ergänzt ZZ.bild. Module nutzen sie über ctx.bild.<name>(...).
   ===================================================================== */
(function (B) {
  'use strict';
  const TINTE = '#2b2350', LINIE = '#4a3f80', FONT = 'Nunito, sans-serif', DISPLAY = 'Fredoka, sans-serif';
  const svg = (w, hgt, inner, maxH) =>
    '<svg class="aufgabenbild" viewBox="0 0 ' + w + ' ' + hgt + '" style="max-height:' + (maxH || 170) + 'px" xmlns="http://www.w3.org/2000/svg" role="img">' + inner + '</svg>';
  const txt = (x, y, t, gr, farbe, anker, schrift) =>
    '<text x="' + x + '" y="' + y + '" text-anchor="' + (anker || 'middle') + '" font-size="' + (gr || 14) + '" font-weight="800" fill="' + (farbe || TINTE) + '" font-family="' + (schrift || FONT) + '">' + t + '</text>';
  const tsd = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');   // 12 345 mit schmalem Abstand

  /* Würfelbild 1–6 */
  const AUGEN = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]] };
  function wuerfelSeite(n, x, farbe) {
    let s = '<rect x="' + (x + 4) + '" y="4" width="92" height="92" rx="16" fill="' + (farbe || '#fff') + '" stroke="' + LINIE + '" stroke-width="4"/>';
    AUGEN[n].forEach(p => { s += '<circle cx="' + (x + 24 + p[0] * 26) + '" cy="' + (24 + p[1] * 26) + '" r="9" fill="' + TINTE + '"/>'; });
    return s;
  }
  function wuerfel(werte) {
    const w = [].concat(werte);
    return svg(w.length * 110, 100, w.map((n, i) => wuerfelSeite(n, i * 110, i % 2 ? '#fff6d6' : '#fff')).join(''), 110);
  }

  /* Zahlenhaus: Dach mit Zahl, darunter Zerlegungen [[a,b],…]; null = Lücke */
  function zahlenhaus(dach, zeilen) {
    const w = 200, zh = 40, h = 70 + zeilen.length * zh;
    let s = '<polygon points="10,62 100,6 190,62" fill="#ff8f6b" stroke="' + LINIE + '" stroke-width="3" stroke-linejoin="round"/>';
    s += txt(100, 50, dach, 26, '#fff', 'middle', DISPLAY);
    zeilen.forEach((z, i) => {
      const y = 64 + i * zh;
      [0, 1].forEach(k => {
        const leer = z[k] === null;
        s += '<rect x="' + (20 + k * 80) + '" y="' + y + '" width="80" height="' + zh + '" fill="' + (leer ? '#fff3b0' : '#fff') + '" stroke="' + LINIE + '" stroke-width="3"/>';
        s += txt(60 + k * 80, y + 28, leer ? '?' : z[k], 22, leer ? '#c98a00' : TINTE, 'middle', DISPLAY);
      });
    });
    return svg(w, h + 4, s, 70 + zeilen.length * 44);
  }

  /* Zahlenstrahl von..bis, Striche alle 'klein', Beschriftung alle 'gross' (oder nur an den Enden), Pfeil bei 'pfeil' */
  function zahlenstrahl(von, bis, klein, gross, pfeil, nurEnden) {
    const x0 = 24, breite = 432, X = v => x0 + (v - von) / (bis - von) * breite;
    let s = '<line x1="' + (x0 - 10) + '" y1="60" x2="' + (x0 + breite + 14) + '" y2="60" stroke="' + LINIE + '" stroke-width="3"/>';
    s += '<polygon points="' + (x0 + breite + 20) + ',60 ' + (x0 + breite + 10) + ',54 ' + (x0 + breite + 10) + ',66" fill="' + LINIE + '"/>';
    const n = Math.round((bis - von) / klein);
    for (let i = 0; i <= n; i++) {
      const v = von + i * klein, istGross = Math.abs((v - von) % gross) < 1e-9, x = X(v);
      const mitte = !istGross && gross / klein >= 10 && Math.abs((v - von) % (gross / 2)) < 1e-9;
      s += '<line x1="' + x + '" y1="' + (istGross ? 48 : mitte ? 52 : 55) + '" x2="' + x + '" y2="' + (istGross ? 72 : mitte ? 68 : 65) + '" stroke="' + LINIE + '" stroke-width="' + (istGross ? 3 : 1.5) + '"/>';
      if (istGross && (!nurEnden || i === 0 || i === n)) s += txt(x, 92, tsd(v), bis >= 100000 ? 10 : 13);
    }
    if (pfeil !== undefined && pfeil !== null) {
      const x = X(pfeil);
      s += '<path d="M' + x + ' 44 L' + (x - 9) + ' 26 L' + (x + 9) + ' 26 Z" fill="#ff5d73"/>';
      s += txt(x, 20, '?', 18, '#ff5d73', 'middle', DISPLAY);
    }
    return svg(x0 + breite + 26, 100, s, 120);
  }

  /* Zahlenmauer: reihen[0] = unterste Reihe … letzte = Spitze; null = Lücke */
  function zahlenmauer(reihen) {
    const k = reihen[0].length, bw = 84, bh = 40, w = k * bw + 8, h = reihen.length * bh + 8;
    let s = '';
    reihen.forEach((r, ri) => r.forEach((v, i) => {
      const x = 4 + ri * bw / 2 + i * bw, y = h - 4 - (ri + 1) * bh, leer = v === null;
      s += '<rect x="' + x + '" y="' + y + '" width="' + bw + '" height="' + bh + '" fill="' + (leer ? '#fff3b0' : '#f7c9a6') + '" stroke="' + LINIE + '" stroke-width="3"/>';
      s += txt(x + bw / 2, y + 27, leer ? '?' : tsd(v), String(v).length > 4 ? 15 : 20, leer ? '#c98a00' : TINTE, 'middle', DISPLAY);
    }));
    return svg(w, h, s, 60 + reihen.length * 38);
  }

  /* Stellenwerttafel mit Plättchen: stellen = ['T','H','Z','E'], anzahl = [3,0,4,7] */
  function stellentafel(stellen, anzahl) {
    const sw = 72, w = stellen.length * sw + 8, h = 140;
    let s = '';
    stellen.forEach((st, i) => {
      const x = 4 + i * sw;
      s += '<rect x="' + x + '" y="4" width="' + sw + '" height="30" fill="#e3dcff" stroke="' + LINIE + '" stroke-width="2.5"/>';
      s += txt(x + sw / 2, 25, st, 16, TINTE, 'middle', DISPLAY);
      s += '<rect x="' + x + '" y="34" width="' + sw + '" height="' + (h - 38) + '" fill="#fff" stroke="' + LINIE + '" stroke-width="2.5"/>';
      for (let p = 0; p < anzahl[i]; p++) {
        const px = x + 16 + (p % 3) * 20, py = 52 + Math.floor(p / 3) * 26;
        s += '<circle cx="' + px + '" cy="' + py + '" r="8" fill="#4d8bff" stroke="#1f3f8a" stroke-width="1.5"/>';
      }
    });
    return svg(w, h, s, 150);
  }

  /* Schriftliches Rechnen auf Kästchenpapier. zeilen = ['347', '+ 285'] → mit Strich und leerer Ergebniszeile */
  function schriftlich(zeilen, stellenErgebnis) {
    const c = 34, spalten = Math.max(stellenErgebnis + 1, ...zeilen.map(z => z.replace(/\s/g, '').length)) + 1;
    const w = spalten * c + 8, h = (zeilen.length + 1) * c + 16;
    let s = '<rect x="4" y="4" width="' + (w - 8) + '" height="' + (h - 8) + '" fill="#fff"/>';
    for (let i = 0; i <= spalten; i++) s += '<line x1="' + (4 + i * c) + '" y1="4" x2="' + (4 + i * c) + '" y2="' + (h - 4) + '" stroke="#cfe0ff" stroke-width="1"/>';
    for (let j = 0; j <= zeilen.length + 1; j++) s += '<line x1="4" y1="' + (4 + j * c) + '" x2="' + (w - 4) + '" y2="' + (4 + j * c) + '" stroke="#cfe0ff" stroke-width="1"/>';
    zeilen.forEach((z, j) => {
      const op = /^[+−·]/.test(z) ? z[0] : '', ziffern = z.replace(/^[+−·]\s*/, '').replace(/\s/g, '');
      if (op) s += txt(4 + c / 2, 4 + j * c + 25, op, 22, '#ff5d73', 'middle', DISPLAY);
      ziffern.split('').reverse().forEach((d, k) => { s += txt(4 + (spalten - 1 - k) * c + c / 2, 4 + j * c + 25, d, 22, TINTE, 'middle', DISPLAY); });
    });
    const yl = 4 + zeilen.length * c;
    s += '<line x1="' + (4 + c * 0.6) + '" y1="' + yl + '" x2="' + (w - 6) + '" y2="' + yl + '" stroke="' + TINTE + '" stroke-width="3"/>';
    for (let k = 0; k < stellenErgebnis; k++) s += txt(4 + (spalten - 1 - k) * c + c / 2, yl + 25, '?', 18, '#c9c3e6', 'middle', DISPLAY);
    return svg(w, h, s, Math.min(220, h + 30));
  }

  /* Kästchengitter: zellen = { 'x,y': farbe }, opt = { achse: x (senkrechte Spiegelachse), koordinaten: true, marken: {'x,y': svgSymbol} } */
  function kaestchen(sp, ze, zellen, opt) {
    opt = opt || {};
    const c = 30, rand = opt.koordinaten ? 26 : 4, w = sp * c + rand + 4, h = ze * c + rand + 4;
    let s = '';
    Object.keys(zellen || {}).forEach(k => {
      const [x, y] = k.split(',').map(Number);
      s += '<rect x="' + (rand + x * c) + '" y="' + (rand + y * c) + '" width="' + c + '" height="' + c + '" fill="' + zellen[k] + '"' + (opt.nurZellen ? ' stroke="' + TINTE + '" stroke-width="2"' : '') + '/>';
    });
    if (opt.nurZellen) return svg(w, h, s, opt.maxH || 200);   // z. B. Würfelnetze: nur die Quadrate, kein Gitter
    for (let i = 0; i <= sp; i++) s += '<line x1="' + (rand + i * c) + '" y1="' + rand + '" x2="' + (rand + i * c) + '" y2="' + (rand + ze * c) + '" stroke="#b9b0e0" stroke-width="1.2"/>';
    for (let j = 0; j <= ze; j++) s += '<line x1="' + rand + '" y1="' + (rand + j * c) + '" x2="' + (rand + sp * c) + '" y2="' + (rand + j * c) + '" stroke="#b9b0e0" stroke-width="1.2"/>';
    if (opt.koordinaten) {
      for (let i = 0; i < sp; i++) s += txt(rand + i * c + c / 2, 18, String.fromCharCode(65 + i), 14);
      for (let j = 0; j < ze; j++) s += txt(13, rand + j * c + c / 2 + 5, j + 1, 14);
    }
    Object.keys(opt.marken || {}).forEach(k => {
      const [x, y] = k.split(',').map(Number);
      s += '<g transform="translate(' + (rand + x * c + 3) + ',' + (rand + y * c + 3) + ') scale(0.6)">' + opt.marken[k] + '</g>';
    });
    if (opt.achse !== undefined) s += '<line x1="' + (rand + opt.achse * c) + '" y1="' + (rand - 4) + '" x2="' + (rand + opt.achse * c) + '" y2="' + (rand + ze * c + 4) + '" stroke="#ff5d73" stroke-width="3" stroke-dasharray="7 5"/>';
    return svg(w, h, s, opt.maxH || 200);
  }
  /* Innere Form eines Symbols (ohne <svg>), für Marken im Gitter: 40×40 */
  function symbolInnen(name) { return B.symbol(name).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, ''); }

  /* Geometrische Körper */
  function koerper(name, farbe) {
    const f = farbe || '#7ad15b', st = 'stroke="' + TINTE + '" stroke-width="3" stroke-linejoin="round"';
    const hell = 'fill-opacity=".75"', dunkel = 'fill-opacity=".5"';
    let s = '';
    if (name === 'wuerfel' || name === 'quader') {
      const b = name === 'wuerfel' ? 80 : 110, hh = name === 'wuerfel' ? 80 : 60, t = 34, x = 20, y = 20 + t;
      s += '<rect x="' + x + '" y="' + y + '" width="' + b + '" height="' + hh + '" fill="' + f + '" ' + st + '/>';
      s += '<polygon points="' + x + ',' + y + ' ' + (x + t) + ',' + (y - t) + ' ' + (x + b + t) + ',' + (y - t) + ' ' + (x + b) + ',' + y + '" fill="' + f + '" ' + hell + ' ' + st + '/>';
      s += '<polygon points="' + (x + b) + ',' + y + ' ' + (x + b + t) + ',' + (y - t) + ' ' + (x + b + t) + ',' + (y + hh - t) + ' ' + (x + b) + ',' + (y + hh) + '" fill="' + f + '" ' + dunkel + ' ' + st + '/>';
    } else if (name === 'kugel') {
      s += '<circle cx="90" cy="80" r="62" fill="' + f + '" ' + st + '/>';
      s += '<ellipse cx="90" cy="80" rx="62" ry="18" fill="none" stroke="' + TINTE + '" stroke-width="2" stroke-dasharray="6 5" opacity=".5"/>';
      s += '<ellipse cx="68" cy="56" rx="16" ry="10" fill="#fff" opacity=".55"/>';
    } else if (name === 'zylinder') {
      s += '<path d="M40 40 L40 124 A50 16 0 0 0 140 124 L140 40" fill="' + f + '" ' + st + '/>';
      s += '<ellipse cx="90" cy="40" rx="50" ry="16" fill="' + f + '" ' + hell + ' ' + st + '/>';
    } else if (name === 'kegel') {
      s += '<path d="M90 14 L40 124 A50 16 0 0 0 140 124 Z" fill="' + f + '" ' + st + '/>';
      s += '<path d="M40 124 A50 16 0 0 1 140 124" fill="none" stroke="' + TINTE + '" stroke-width="2" stroke-dasharray="6 5" opacity=".5"/>';
    } else if (name === 'pyramide') {
      s += '<polygon points="30,118 120,118 90,14" fill="' + f + '" ' + st + '/>';
      s += '<polygon points="120,118 150,92 90,14" fill="' + f + '" ' + dunkel + ' ' + st + '/>';
      s += '<polyline points="30,118 60,92 150,92" fill="none" stroke="' + TINTE + '" stroke-width="2" stroke-dasharray="6 5" opacity=".5"/>';
      s += '<line x1="60" y1="92" x2="90" y2="14" stroke="' + TINTE + '" stroke-width="2" stroke-dasharray="6 5" opacity=".5"/>';
    }
    return svg(180, 150, s, 150);
  }

  /* Würfelgebäude (isometrisch). hoehen[r][c]: r = Reihe nach vorne, c = Spalte nach rechts */
  function wuerfelgebaeude(hoehen) {
    const a = 26, cx = a * 0.866, cy = a * 0.5;
    const R = hoehen.length, C = hoehen[0].length, maxH = Math.max(...hoehen.flat());
    const ox = R * cx + 10, oy = maxH * a + 10;
    const P = (r, c, z) => [ox + (c - r) * cx, oy + (c + r) * cy - z * a];
    const pts = arr => arr.map(p => p.join(',')).join(' ');
    let s = '';
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) for (let z = 0; z < hoehen[r][c]; z++) {
      const top = [P(r, c, z + 1), P(r, c + 1, z + 1), P(r + 1, c + 1, z + 1), P(r + 1, c, z + 1)];
      const links = [P(r + 1, c, z + 1), P(r + 1, c + 1, z + 1), P(r + 1, c + 1, z), P(r + 1, c, z)];
      const rechts = [P(r, c + 1, z + 1), P(r + 1, c + 1, z + 1), P(r + 1, c + 1, z), P(r, c + 1, z)];
      const st = ' stroke="' + TINTE + '" stroke-width="2" stroke-linejoin="round"';
      s += '<polygon points="' + pts(links) + '" fill="#4d8bff"' + st + '/>';
      s += '<polygon points="' + pts(rechts) + '" fill="#2f63d6"' + st + '/>';
      s += '<polygon points="' + pts(top) + '" fill="#9cc0ff"' + st + '/>';
    }
    const w = (R + C) * cx + 20, h = (R + C) * cy + maxH * a + 20;
    return svg(w, h, s, 190);
  }

  /* Dose mit Kugeln: kugeln = [{farbe, n}] */
  function urne(kugeln, beschriftung) {
    const alle = []; kugeln.forEach(k => { for (let i = 0; i < k.n; i++) alle.push(k.farbe); });
    let s = '<path d="M20 30 L20 128 Q20 140 32 140 L128 140 Q140 140 140 128 L140 30" fill="#f5f2ff" stroke="' + LINIE + '" stroke-width="4"/>';
    s += '<rect x="12" y="20" width="136" height="14" rx="6" fill="#c9c3e6" stroke="' + LINIE + '" stroke-width="3"/>';
    alle.forEach((f, i) => {
      const x = 40 + (i % 5) * 20 + (Math.floor(i / 5) % 2) * 10, y = 124 - Math.floor(i / 5) * 19;
      s += '<circle cx="' + x + '" cy="' + y + '" r="9" fill="' + f + '" stroke="' + TINTE + '" stroke-width="1.5"/>';
    });
    if (beschriftung) s += txt(80, 165, beschriftung, 16, TINTE, 'middle', DISPLAY);
    return svg(160, beschriftung ? 172 : 146, s, 150);
  }

  /* Messbecher mit Füllstand (ml) */
  function messbecher(ml, max, schritt) {
    const top = 20, unten = 170, H = unten - top, Y = v => unten - v / max * H;
    let s = '<rect x="40" y="' + Y(ml) + '" width="80" height="' + (unten - Y(ml)) + '" fill="#7fc8ff" opacity=".8"/>';
    s += '<path d="M40 14 L40 ' + unten + ' Q40 176 46 176 L114 176 Q120 176 120 ' + unten + ' L120 14" fill="none" stroke="' + LINIE + '" stroke-width="4"/>';
    for (let v = schritt; v <= max; v += schritt) {
      const gross = v % (schritt * 2) === 0 || max / schritt <= 5;
      s += '<line x1="120" y1="' + Y(v) + '" x2="' + (gross ? 104 : 110) + '" y2="' + Y(v) + '" stroke="' + TINTE + '" stroke-width="2"/>';
      if (gross) s += txt(128, Y(v) + 5, v + ' ml', 12, TINTE, 'start');
    }
    return svg(190, 184, s, 190);
  }

  /* Säulendiagramm mit Skala: daten = [{name, wert, farbe}], max, schritt */
  function saeulenSkala(daten, max, schritt) {
    const breite = 64, hoehe = 150;
    let s = '';
    for (let i = 0; i <= max; i += schritt) {
      const y = 160 - i / max * hoehe;
      s += '<line x1="40" y1="' + y + '" x2="' + (46 + daten.length * breite) + '" y2="' + y + '" stroke="#c9c3e6" stroke-width="1"/>';
      s += txt(34, y + 4, i, 11, LINIE, 'end');
    }
    daten.forEach((d, i) => {
      const hh = d.wert / max * hoehe, x = 52 + i * breite;
      s += '<rect x="' + x + '" y="' + (160 - hh) + '" width="42" height="' + hh + '" rx="4" fill="' + d.farbe + '"/>';
      s += txt(x + 21, 180, d.name, 12);
    });
    return svg(56 + daten.length * breite, 188, s, 210);
  }

  /* Einfache Tabelle (HTML) */
  function tabelle(kopf, zeilen) {
    const zelle = (t, tag) => '<' + tag + '>' + t + '</' + tag + '>';
    return '<table class="zz-tabelle">' + (kopf ? '<thead><tr>' + kopf.map(k => zelle(k, 'th')).join('') + '</tr></thead>' : '') +
      '<tbody>' + zeilen.map(z => '<tr>' + z.map((t, i) => zelle(t, i === 0 && !kopf ? 'th' : 'td')).join('') + '</tr>').join('') + '</tbody></table>';
  }

  Object.assign(B, { wuerfel, zahlenhaus, zahlenstrahl, zahlenmauer, stellentafel, schriftlich, kaestchen, symbolInnen, koerper, wuerfelgebaeude, urne, messbecher, saeulenSkala, tabelle, tsd });
})(ZZ.bild);
