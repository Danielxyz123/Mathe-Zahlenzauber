/* =====================================================================
   ZAHLENZAUBER – Bild-Baukasten für Aufgaben ohne Lesen (vor allem Klasse 1)
   Gegenstände (Apfel, Stern, Fisch …), Mengen in Fünfergruppen, Froschsprünge,
   Rechendreiecke, Rechenketten, Stifte und gerechtes Teilen.
   Neuer Gegenstand: unten in DINGE eine Zeichenfunktion und in NAMEN Einzahl/Mehrzahl ergänzen.
   Alles im Stil von grafik/bild.js (SVG, ctx.bild.<name>).
   ===================================================================== */
(function (B) {
  'use strict';
  const svg = (w, hgt, inner, maxH, klasse) =>
    '<svg class="aufgabenbild' + (klasse ? ' ' + klasse : '') + '" viewBox="0 0 ' + w + ' ' + hgt + '" style="max-height:' + (maxH || 170) + 'px" xmlns="http://www.w3.org/2000/svg" role="img">' + inner + '</svg>';
  const TINTE = '#2b2350', LINIE = '#4a3f80';
  const txt = (x, y, t, gr, farbe) => '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-family="Fredoka, Nunito, sans-serif" font-weight="600" font-size="' + (gr || 18) + '" fill="' + (farbe || TINTE) + '">' + t + '</text>';

  /* ---------- Gegenstände: jeweils in ein Feld 40 × 40, Mitte (x, y) ---------- */
  const DINGE = {
    apfel: (x, y) => '<path d="M' + x + ' ' + (y - 9) + ' q-14 -8 -16 6 q0 16 16 17 q16 -1 16 -17 q-2 -14 -16 -6z" fill="#ff5d73" stroke="#b8304a" stroke-width="2"/>' +
      '<path d="M' + x + ' ' + (y - 9) + ' q1 -6 4 -9" stroke="#6b3e1f" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M' + (x + 3) + ' ' + (y - 14) + ' q8 -4 10 2 q-6 3 -10 -2z" fill="#3fbf5a"/>' +
      '<ellipse cx="' + (x - 6) + '" cy="' + (y - 2) + '" rx="3" ry="5" fill="#fff" opacity=".5"/>',
    stern: (x, y) => '<polygon points="' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => { const w = (i * 36 - 90) * Math.PI / 180, r = i % 2 ? 7.5 : 17; return (x + r * Math.cos(w)).toFixed(1) + ',' + (y + 1 + r * Math.sin(w)).toFixed(1); }).join(' ') + '" fill="#ffd23f" stroke="#c98a00" stroke-width="2" stroke-linejoin="round"/>',
    ball: (x, y) => '<circle cx="' + x + '" cy="' + y + '" r="15" fill="#4d8bff" stroke="#2556b0" stroke-width="2"/><path d="M' + (x - 15) + ' ' + y + ' q15 -9 30 0 M' + (x - 13) + ' ' + (y + 7) + ' q13 6 26 0" stroke="#fff" stroke-width="3" fill="none"/>',
    fisch: (x, y) => '<path d="M' + (x + 8) + ' ' + y + ' l12 -9 v18z" fill="#ff9a3d" stroke="#c9601a" stroke-width="2" stroke-linejoin="round"/><ellipse cx="' + (x - 3) + '" cy="' + y + '" rx="14" ry="10" fill="#ffb347" stroke="#c9601a" stroke-width="2"/>' +
      '<circle cx="' + (x - 9) + '" cy="' + (y - 2) + '" r="2.4" fill="' + TINTE + '"/>',
    vogel: (x, y) => '<circle cx="' + x + '" cy="' + (y + 2) + '" r="13" fill="#5aa9ff" stroke="#2f6fc0" stroke-width="2"/><circle cx="' + (x + 6) + '" cy="' + (y - 9) + '" r="8" fill="#5aa9ff" stroke="#2f6fc0" stroke-width="2"/>' +
      '<path d="M' + (x + 13) + ' ' + (y - 10) + ' l7 2 l-7 3z" fill="#ffb020"/><circle cx="' + (x + 8) + '" cy="' + (y - 11) + '" r="1.8" fill="' + TINTE + '"/><path d="M' + (x - 9) + ' ' + (y + 1) + ' q8 -6 12 4" stroke="#2f6fc0" stroke-width="2.5" fill="none"/>',
    blume: (x, y) => [0, 72, 144, 216, 288].map(w => { const r = w * Math.PI / 180; return '<circle cx="' + (x + 9 * Math.cos(r)).toFixed(1) + '" cy="' + (y + 9 * Math.sin(r)).toFixed(1) + '" r="7" fill="#ff8fc7" stroke="#d1508f" stroke-width="1.5"/>'; }).join('') +
      '<circle cx="' + x + '" cy="' + y + '" r="6" fill="#ffd23f" stroke="#c98a00" stroke-width="1.5"/>',
    keks: (x, y) => '<circle cx="' + x + '" cy="' + y + '" r="15" fill="#e8b46a" stroke="#a8742c" stroke-width="2"/>' + [[-6, -5], [5, -6], [0, 3], [-7, 7], [7, 6]].map(([a, b]) => '<circle cx="' + (x + a) + '" cy="' + (y + b) + '" r="2.4" fill="#6b3e1f"/>').join(''),
    herz: (x, y) => '<path d="M' + x + ' ' + (y + 14) + ' l-14 -14 q-6 -8 0 -13 q7 -5 14 3 q7 -8 14 -3 q6 5 0 13z" fill="#ff5d73" stroke="#b8304a" stroke-width="2" stroke-linejoin="round"/>'
  };
  const NAMEN = { apfel: ['Apfel', 'Äpfel'], stern: ['Stern', 'Sterne'], ball: ['Ball', 'Bälle'], fisch: ['Fisch', 'Fische'], vogel: ['Vogel', 'Vögel'],
    blume: ['Blume', 'Blumen'], keks: ['Keks', 'Kekse'], herz: ['Herz', 'Herzen'] };
  const dingName = (name, n) => (NAMEN[name] || [name, name])[n === 1 ? 0 : 1];

  /* Platz für n Dinge: Reihen zu höchstens 10, nach je 5 eine Lücke (Fünferbündelung zum schnellen Zählen) */
  function plaetze(n, proReihe) {
    const pr = proReihe || 10, p = [];
    for (let i = 0; i < n; i++) { const sp = i % pr, r = Math.floor(i / pr); p.push([24 + sp * 42 + (sp >= 5 ? 14 : 0), 24 + r * 44]); }
    return { p, w: 24 + (Math.min(n, pr) - 1) * 42 + (Math.min(n, pr) > 5 ? 14 : 0) + 24, h: 24 + (Math.ceil(n / pr) - 1) * 44 + 24 };
  }
  /* Menge: n Dinge, die letzten „weg“ davon durchgestrichen (wegnehmen).
     opt.platzFuer = m: Bildfläche so groß wie für m Dinge – damit Gegenstände in mehreren
     Antwortbildern gleich groß sind (sonst würde 1 Ball riesig, 5 Bälle klein dargestellt). */
  function menge(name, n, opt) {
    const o = opt || {}, zeichne = DINGE[name] || DINGE.apfel, L = plaetze(Math.max(1, n), o.proReihe);
    if (o.platzFuer && o.platzFuer > n) { const R = plaetze(o.platzFuer, o.proReihe); L.w = R.w; L.h = R.h; }
    let s = '';
    L.p.slice(0, n).forEach(([x, y], i) => {
      const weg = o.weg && i >= n - o.weg;
      s += '<g' + (weg ? ' opacity=".4"' : '') + '>' + zeichne(x, y) + '</g>';
      if (weg) s += '<path d="M' + (x - 14) + ' ' + (y - 14) + ' L' + (x + 14) + ' ' + (y + 14) + ' M' + (x + 14) + ' ' + (y - 14) + ' L' + (x - 14) + ' ' + (y + 14) + '" stroke="#e0244a" stroke-width="4" stroke-linecap="round"/>';
    });
    return svg(Math.max(L.w, 48), L.h, s, o.maxH || Math.min(170, 54 + L.h * .9), o.klasse);
  }
  /* Bildrechnung: a Dinge  +  b Dinge  (für Plusaufgaben mit Bildern) */
  function bildPlus(name, a, b) {
    const zeichne = DINGE[name] || DINGE.apfel, L1 = plaetze(a, 5), L2 = plaetze(b, 5);
    let s = '', dx = L1.w + 50;
    L1.p.forEach(([x, y]) => { s += zeichne(x, y); });
    s += txt(L1.w + 25, Math.max(L1.h, L2.h) / 2 + 10, '+', 34, LINIE);
    L2.p.forEach(([x, y]) => { s += zeichne(x + dx, y); });
    return svg(dx + L2.w, Math.max(L1.h, L2.h), s, 150);
  }
  /* Große Zahl (für „Zahl und Menge“) */
  function grosseZahl(n) {
    return svg(120, 110, '<rect x="4" y="4" width="112" height="102" rx="22" fill="#fff6d8" stroke="#e6c35a" stroke-width="3"/>' + txt(60, 78, n, 66, TINTE), 120);
  }

  /* Froschsprünge auf dem Zahlenstrahl: von–bis in Schritten, Frosch bei start, Bögen für die Sprünge.
     spruenge = [+3, -2 …]; zielZeigen = false → am Ende steht „?“ */
  function froschStrahl(von, bis, schritt, start, spruenge, zielZeigen) {
    const n = Math.round((bis - von) / schritt), w = 40 * n + 60, x = v => 30 + (v - von) / schritt * 40, y = 160;
    let s = '<line x1="14" y1="' + y + '" x2="' + (w - 10) + '" y2="' + y + '" stroke="' + LINIE + '" stroke-width="3"/><path d="M' + (w - 10) + ' ' + (y - 7) + ' l10 7 l-10 7" fill="' + LINIE + '"/>';
    for (let i = 0; i <= n; i++) {
      const v = von + i * schritt, gross = n <= 20 || v % (schritt * 5) === 0;
      s += '<line x1="' + x(v) + '" y1="' + (y - (gross ? 9 : 5)) + '" x2="' + x(v) + '" y2="' + (y + (gross ? 9 : 5)) + '" stroke="' + LINIE + '" stroke-width="2"/>';
      if (gross) s += txt(x(v), y + 30, v, n > 20 ? 13 : 16);
    }
    let pos = start;
    spruenge.forEach((sp, i) => {
      // Bögen gestaffelt (zweiter Sprung höher), damit sich die Schilder nicht überdecken
      const a = x(pos), b = x(pos + sp), mitte = (a + b) / 2, hoehe = 44 + i * 34 + Math.min(16, Math.abs(b - a) / 8);
      s += '<path d="M' + a + ' ' + (y - 10) + ' Q' + mitte + ' ' + (y - 10 - hoehe * 2) + ' ' + b + ' ' + (y - 10) + '" fill="none" stroke="' + (sp > 0 ? '#3fae4a' : '#e0743a') + '" stroke-width="3" stroke-dasharray="6 4"/>';
      s += '<path d="M' + b + ' ' + (y - 10) + ' l' + (sp > 0 ? -9 : 9) + ' -6 l0 10z" fill="' + (sp > 0 ? '#3fae4a' : '#e0743a') + '"/>';
      s += '<rect x="' + (mitte - 22) + '" y="' + (y - 10 - hoehe - 26) + '" width="44" height="24" rx="12" fill="#fff" stroke="' + (sp > 0 ? '#3fae4a' : '#e0743a') + '" stroke-width="2"/>' + txt(mitte, y - 10 - hoehe - 9, (sp > 0 ? '+' : '−') + Math.abs(sp), 15, sp > 0 ? '#2a8a3a' : '#b85a24');
      pos += sp;
    });
    // Frosch am Start
    const fx = x(start);
    s += '<g><ellipse cx="' + fx + '" cy="' + (y - 16) + '" rx="14" ry="10" fill="#6cc94f" stroke="#3a8a2e" stroke-width="2"/><circle cx="' + (fx - 6) + '" cy="' + (y - 26) + '" r="5" fill="#fff" stroke="#3a8a2e" stroke-width="1.5"/><circle cx="' + (fx + 6) + '" cy="' + (y - 26) + '" r="5" fill="#fff" stroke="#3a8a2e" stroke-width="1.5"/>' +
      '<circle cx="' + (fx - 6) + '" cy="' + (y - 26) + '" r="2" fill="' + TINTE + '"/><circle cx="' + (fx + 6) + '" cy="' + (y - 26) + '" r="2" fill="' + TINTE + '"/><path d="M' + (fx - 5) + ' ' + (y - 14) + ' q5 4 10 0" stroke="#2a6a24" stroke-width="1.8" fill="none"/></g>';
    if (!zielZeigen) s += '<circle cx="' + x(pos) + '" cy="' + y + '" r="13" fill="#fff3b0" stroke="#c98a00" stroke-width="2.5"/>' + txt(x(pos), y + 6, '?', 17, '#c98a00');
    return svg(w, 200, s, 210);
  }

  /* Rechendreieck: innen drei Zahlen (Ecken), außen je die Summe der beiden Nachbarn.
     innen = [a, b, c], aussen = [a+b, b+c, a+c]; null = „?“ */
  function rechendreieck(innen, aussen) {
    const P = [[150, 40], [60, 190], [240, 190]];                       // Ecken des Dreiecks
    const I = [[150, 92], [100, 168], [200, 168]];                      // innere Felder
    const A = [[78, 108], [150, 222], [222, 108]];                      // äußere Felder: (a+b) links, (b+c) unten, (a+c) rechts
    const feld = (x, y, v, rund) => (rund ? '<circle cx="' + x + '" cy="' + y + '" r="24"' : '<rect x="' + (x - 30) + '" y="' + (y - 20) + '" width="60" height="40" rx="10"') +
      ' fill="' + (v === null ? '#fff3b0' : '#fff') + '" stroke="' + (v === null ? '#c98a00' : LINIE) + '" stroke-width="2.5"/>' + txt(x, y + 7, v === null ? '?' : B.tsd ? B.tsd(v) : v, String(v).length > 3 ? 15 : 20, v === null ? '#c98a00' : TINTE);
    let s = '<polygon points="' + P.map(p => p.join(',')).join(' ') + '" fill="#efe9ff" stroke="' + LINIE + '" stroke-width="3" stroke-linejoin="round"/>';
    s += '<line x1="150" y1="92" x2="100" y2="168" stroke="#c9c3e6" stroke-width="2"/><line x1="100" y1="168" x2="200" y2="168" stroke="#c9c3e6" stroke-width="2"/><line x1="200" y1="168" x2="150" y2="92" stroke="#c9c3e6" stroke-width="2"/>';
    I.forEach(([x, y], i) => { s += feld(x, y, innen[i], true); });
    A.forEach(([x, y], i) => { s += feld(x, y, aussen[i], false); });
    return svg(300, 250, s, 230);
  }

  /* Rechenkette: werte = [Start, …], schritte = ['+3', '−2', …]; null in werte = „?“ */
  function rechenkette(werte, schritte) {
    const bw = 62, gap = 74, w = werte.length * bw + (werte.length - 1) * gap + 8;
    let s = '';
    werte.forEach((v, i) => {
      const x = 4 + i * (bw + gap);
      s += '<rect x="' + x + '" y="34" width="' + bw + '" height="46" rx="12" fill="' + (v === null ? '#fff3b0' : i === 0 ? '#e6f6ff' : '#fff') + '" stroke="' + (v === null ? '#c98a00' : LINIE) + '" stroke-width="2.5"/>';
      // null = gesuchtes Feld („?“), '' = leeres Zwischenfeld zum Selberrechnen
      s += txt(x + bw / 2, 65, v === null ? '?' : v === '' ? '' : (B.tsd ? B.tsd(v) : v), String(v).length > 4 ? 15 : 20, v === null ? '#c98a00' : TINTE);
      if (i < schritte.length) {
        const ax = x + bw + 6, bx = x + bw + gap - 6;
        s += '<path d="M' + ax + ' 57 L' + (bx - 6) + ' 57" stroke="' + LINIE + '" stroke-width="2.5"/><path d="M' + bx + ' 57 l-9 -6 v12z" fill="' + LINIE + '"/>';
        s += '<rect x="' + ((ax + bx) / 2 - 26) + '" y="4" width="52" height="24" rx="12" fill="#efe9ff" stroke="#8e5bea" stroke-width="1.5"/>' + txt((ax + bx) / 2, 22, schritte[i], 15, '#5b3fd0');
      }
    });
    return svg(w, 86, s, 110);
  }

  /* Stift der Länge l (in Kästchen), optional mit Kästchenraster zum Abzählen */
  function stift(l, farbe, raster) {
    const k = 22, w = 14 * k + 16;
    let s = '';
    if (raster) { for (let i = 0; i <= 14; i++) s += '<line x1="' + (8 + i * k) + '" y1="4" x2="' + (8 + i * k) + '" y2="40" stroke="#d9d2ee" stroke-width="1"/>'; s += '<line x1="8" y1="4" x2="' + (8 + 14 * k) + '" y2="4" stroke="#d9d2ee"/><line x1="8" y1="40" x2="' + (8 + 14 * k) + '" y2="40" stroke="#d9d2ee"/>'; }
    const e = 8 + l * k;
    s += '<rect x="8" y="12" width="' + (l * k - 16) + '" height="20" rx="3" fill="' + farbe + '" stroke="' + LINIE + '" stroke-width="2"/>';
    s += '<path d="M' + (e - 16) + ' 12 L' + e + ' 22 L' + (e - 16) + ' 32z" fill="#f6d9a8" stroke="' + LINIE + '" stroke-width="2" stroke-linejoin="round"/><path d="M' + (e - 5) + ' 19 L' + e + ' 22 L' + (e - 5) + ' 25z" fill="' + TINTE + '"/>';
    return svg(w, 44, s, 56);
  }

  /* Gerecht teilen: n Dinge oben, k leere Teller unten */
  function teilen(name, n, k) {
    const zeichne = DINGE[name] || DINGE.keks, L = plaetze(n, 10);
    let s = '';
    L.p.forEach(([x, y]) => { s += zeichne(x, y); });
    const tw = 86, ges = k * tw + (k - 1) * 18, x0 = Math.max(0, (Math.max(L.w, ges) - ges) / 2), ty = L.h + 30;
    for (let i = 0; i < k; i++) {
      const cx = x0 + tw / 2 + i * (tw + 18);
      s += '<ellipse cx="' + cx + '" cy="' + ty + '" rx="' + (tw / 2) + '" ry="16" fill="#fff" stroke="' + LINIE + '" stroke-width="2.5"/><ellipse cx="' + cx + '" cy="' + ty + '" rx="' + (tw / 2 - 12) + '" ry="9" fill="none" stroke="#d9d2ee" stroke-width="2"/>';
    }
    return svg(Math.max(L.w, ges), ty + 20, s, 190);
  }

  Object.assign(B, { menge, bildPlus, grosseZahl, froschStrahl, rechendreieck, rechenkette, stift, teilen, dingName, DINGE });
})(ZZ.bild);
