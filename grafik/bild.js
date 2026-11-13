/* =====================================================================
   ZAHLENZAUBER – Bilder für Aufgaben (SVG-Bausteine)
   Module können diese über ctx.bild.<name>(...) nutzen.
   ===================================================================== */
ZZ.bild = (function () {
  'use strict';
  const svg = (w, hgt, inner, maxH) =>
    '<svg class="aufgabenbild" viewBox="0 0 ' + w + ' ' + hgt + '" style="max-height:' + (maxH || 170) + 'px" xmlns="http://www.w3.org/2000/svg" role="img">' + inner + '</svg>';

  /* Zwanzigerfeld: a rote + b blaue Plättchen */
  function zwanzigerfeld(a, b) {
    let s = '';
    s += '<rect x="2" y="2" width="416" height="86" rx="10" fill="#fff" stroke="#4a3f80" stroke-width="3"/>';
    s += '<line x1="210" y1="6" x2="210" y2="84" stroke="#4a3f80" stroke-width="3"/>';
    s += '<line x1="6" y1="45" x2="414" y2="45" stroke="#4a3f80" stroke-width="2" opacity=".4"/>';
    for (let i = 0; i < 20; i++) {
      const reihe = Math.floor(i / 10), sp = i % 10;
      const x = 23 + sp * 40 + (sp >= 5 ? 6 : 0), y = 24 + reihe * 42;
      let f = 'none', st = '#c9c3e6';
      if (i < a) { f = '#ff5d73'; st = '#b8304a'; }
      else if (i < a + (b || 0)) { f = '#4d8bff'; st = '#2556b0'; }
      s += '<circle cx="' + x + '" cy="' + y + '" r="15" fill="' + f + '" stroke="' + st + '" stroke-width="2.5"/>';
    }
    return svg(420, 90, s, 110);
  }

  /* Punkte in einer Reihe (für den Zahlenvergleich) */
  function punktreihe(n, farbe) {
    let s = '';
    const pro = 5;
    for (let i = 0; i < n; i++) {
      const x = 16 + (i % pro) * 30 + Math.floor(i / pro) * 0, y = 16 + Math.floor(i / pro) * 30;
      s += '<circle cx="' + x + '" cy="' + y + '" r="11" fill="' + (farbe || '#ff5d73') + '"/>';
    }
    const rows = Math.max(1, Math.ceil(n / pro));
    return svg(160, rows * 30 + 4, s, 100);
  }

  /* Zehnerstangen und Einerwürfel */
  function zehnerEiner(z, e) {
    let s = '', x = 6;
    for (let i = 0; i < z; i++) {
      for (let k = 0; k < 10; k++) s += '<rect x="' + x + '" y="' + (6 + k * 14) + '" width="14" height="14" fill="#4d8bff" stroke="#1f3f8a" stroke-width="1.5"/>';
      x += 22;
    }
    x += 10;
    for (let i = 0; i < e; i++) {
      const sx = x + (i % 3) * 18, sy = 118 - Math.floor(i / 3) * 18;
      s += '<rect x="' + sx + '" y="' + sy + '" width="14" height="14" fill="#ffd23f" stroke="#a07800" stroke-width="1.5"/>';
    }
    const w = x + 3 * 18 + 6;
    return svg(w, 152, s, 150);
  }

  /* Analoge Uhr */
  function uhr(std, min) {
    let s = '<circle cx="80" cy="80" r="74" fill="#fff" stroke="#4a3f80" stroke-width="5"/>';
    for (let i = 0; i < 60; i++) {
      const a = i * 6 * Math.PI / 180, lang = i % 5 === 0;
      const r1 = lang ? 62 : 67, r2 = 71;
      s += '<line x1="' + (80 + r1 * Math.sin(a)) + '" y1="' + (80 - r1 * Math.cos(a)) + '" x2="' + (80 + r2 * Math.sin(a)) + '" y2="' + (80 - r2 * Math.cos(a)) + '" stroke="#4a3f80" stroke-width="' + (lang ? 3 : 1) + '"/>';
    }
    for (let i = 1; i <= 12; i++) {
      const a = i * 30 * Math.PI / 180;
      s += '<text x="' + (80 + 50 * Math.sin(a)) + '" y="' + (80 - 50 * Math.cos(a) + 6) + '" text-anchor="middle" font-size="17" font-weight="700" fill="#2b2350" font-family="Nunito, sans-serif">' + i + '</text>';
    }
    const ah = ((std % 12) + min / 60) * 30 * Math.PI / 180, am = min * 6 * Math.PI / 180;
    s += '<line x1="80" y1="80" x2="' + (80 + 34 * Math.sin(ah)) + '" y2="' + (80 - 34 * Math.cos(ah)) + '" stroke="#2b2350" stroke-width="7" stroke-linecap="round"/>';
    s += '<line x1="80" y1="80" x2="' + (80 + 56 * Math.sin(am)) + '" y2="' + (80 - 56 * Math.cos(am)) + '" stroke="#ff5d73" stroke-width="4" stroke-linecap="round"/>';
    s += '<circle cx="80" cy="80" r="5" fill="#2b2350"/>';
    return svg(160, 160, s, 180);
  }

  /* Münzen und Scheine, Werte in Cent */
  function geld(werte) {
    let s = '', x = 4;
    const hoehe = 70;
    werte.forEach(w => {
      if (w >= 500) {
        const farbe = { 500: '#9aa7b0', 1000: '#e48b8b', 2000: '#7aa6e0', 5000: '#e8b464' }[w] || '#ccc';
        s += '<rect x="' + x + '" y="8" width="96" height="54" rx="5" fill="' + farbe + '" stroke="#4a3f80" stroke-width="2"/>';
        s += '<text x="' + (x + 48) + '" y="44" text-anchor="middle" font-size="22" font-weight="800" fill="#2b2350" font-family="Fredoka, sans-serif">' + (w / 100) + ' €</text>';
        x += 104;
      } else {
        const r = { 1: 15, 2: 17, 5: 19, 10: 18, 20: 21, 50: 23, 100: 22, 200: 25 }[w] || 18;
        const kupfer = w < 10, euro = w >= 100;
        const f = kupfer ? '#d58a52' : '#e9c24a';
        const cx = x + r, cy = 35;
        if (euro) {
          s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + (w === 100 ? '#e9c24a' : '#c9ccd2') + '" stroke="#4a3f80" stroke-width="2"/>';
          s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r - 7) + '" fill="' + (w === 100 ? '#c9ccd2' : '#e9c24a') + '"/>';
        } else {
          s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + f + '" stroke="#4a3f80" stroke-width="2"/>';
        }
        const label = euro ? (w / 100) + '€' : w + 'ct';
        s += '<text x="' + cx + '" y="' + (cy + 5) + '" text-anchor="middle" font-size="' + (r > 19 ? 13 : 11) + '" font-weight="800" fill="#2b2350" font-family="Nunito, sans-serif">' + label + '</text>';
        x += r * 2 + 8;
      }
    });
    return svg(Math.max(x, 60), hoehe, s, 90);
  }

  /* Lineal mit Stab der Länge len (in cm) */
  function lineal(len) {
    const cm = 30;
    let s = '<rect x="10" y="8" width="' + (len * cm) + '" height="22" rx="4" fill="#ff5d73"/>';
    s += '<rect x="4" y="38" width="' + (13 * cm + 12) + '" height="48" rx="4" fill="#ffe7a1" stroke="#a07800" stroke-width="2"/>';
    for (let i = 0; i <= 13 * 10; i++) {
      const x = 10 + i * cm / 10, lang = i % 10 === 0, mitte = i % 5 === 0;
      s += '<line x1="' + x + '" y1="38" x2="' + x + '" y2="' + (38 + (lang ? 18 : mitte ? 12 : 7)) + '" stroke="#4a3f80" stroke-width="' + (lang ? 2 : 1) + '"/>';
      if (lang) s += '<text x="' + x + '" y="78" text-anchor="middle" font-size="13" font-weight="700" fill="#2b2350" font-family="Nunito, sans-serif">' + (i / 10) + '</text>';
    }
    return svg(13 * cm + 20, 90, s, 110);
  }

  /* Geometrische Formen */
  const FORM_PUNKTE = {
    dreieck: [[80, 12], [148, 128], [12, 128]],
    quadrat: [[25, 15], [135, 15], [135, 125], [25, 125]],
    rechteck: [[5, 35], [155, 35], [155, 105], [5, 105]],
    fuenfeck: [0, 1, 2, 3, 4].map(i => [80 + 66 * Math.sin(i * 72 * Math.PI / 180), 74 - 66 * Math.cos(i * 72 * Math.PI / 180)]),
    sechseck: [0, 1, 2, 3, 4, 5].map(i => [80 + 64 * Math.sin(i * 60 * Math.PI / 180), 70 - 64 * Math.cos(i * 60 * Math.PI / 180)])
  };
  function form(name, farbe, klein) {
    const f = farbe || '#7ad15b';
    let s;
    if (name === 'kreis') s = '<circle cx="80" cy="70" r="60" fill="' + f + '" stroke="#2b2350" stroke-width="4"/>';
    else s = '<polygon points="' + FORM_PUNKTE[name].map(p => p.join(',')).join(' ') + '" fill="' + f + '" stroke="#2b2350" stroke-width="4" stroke-linejoin="round"/>';
    return svg(160, 140, s, klein ? 46 : 150);
  }

  /* Strichliste */
  function strichliste(n) {
    let s = '', x = 10;
    for (let g = 0; g < Math.ceil(n / 5); g++) {
      const k = Math.min(5, n - g * 5);
      for (let i = 0; i < Math.min(4, k); i++) s += '<line x1="' + (x + i * 14) + '" y1="10" x2="' + (x + i * 14) + '" y2="70" stroke="#2b2350" stroke-width="5" stroke-linecap="round"/>';
      if (k === 5) s += '<line x1="' + (x - 8) + '" y1="60" x2="' + (x + 50) + '" y2="20" stroke="#ff5d73" stroke-width="5" stroke-linecap="round"/>';
      x += 76;
    }
    return svg(Math.max(x, 80), 80, s, 90);
  }

  /* Säulendiagramm: daten = [{name, wert, farbe}] */
  function saeulen(daten, max) {
    const breite = 60, hoehe = 140;
    let s = '';
    for (let i = 0; i <= max; i += (max > 10 ? 2 : 1)) {
      const y = 150 - i / max * hoehe;
      s += '<line x1="34" y1="' + y + '" x2="' + (40 + daten.length * breite) + '" y2="' + y + '" stroke="#c9c3e6" stroke-width="1"/>';
      s += '<text x="28" y="' + (y + 4) + '" text-anchor="end" font-size="11" fill="#4a3f80" font-family="Nunito, sans-serif">' + i + '</text>';
    }
    daten.forEach((d, i) => {
      const hh = d.wert / max * hoehe, x = 46 + i * breite;
      s += '<rect x="' + x + '" y="' + (150 - hh) + '" width="40" height="' + hh + '" rx="4" fill="' + d.farbe + '"/>';
      s += '<text x="' + (x + 20) + '" y="170" text-anchor="middle" font-size="13" font-weight="700" fill="#2b2350" font-family="Nunito, sans-serif">' + d.name + '</text>';
    });
    return svg(50 + daten.length * breite, 178, s, 200);
  }

  /* Kleine Form für Muster-Reihen */
  function symbol(name) {
    const f = { kreis: '#ff5d73', dreieck: '#4d8bff', quadrat: '#7ad15b', stern: '#ffd23f' }[name];
    let s;
    if (name === 'kreis') s = '<circle cx="20" cy="20" r="16" fill="' + f + '"/>';
    else if (name === 'dreieck') s = '<polygon points="20,3 37,36 3,36" fill="' + f + '"/>';
    else if (name === 'quadrat') s = '<rect x="5" y="5" width="30" height="30" rx="3" fill="' + f + '"/>';
    else s = '<polygon points="20,2 25,15 39,15 28,24 32,38 20,30 8,38 12,24 1,15 15,15" fill="' + f + '"/>';
    return '<svg class="symbol" viewBox="0 0 40 40" width="40" height="40">' + s + '</svg>';
  }

  return { zwanzigerfeld, punktreihe, zehnerEiner, uhr, geld, lineal, form, strichliste, saeulen, symbol };
})();
