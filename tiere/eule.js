/* Tierart: Eule
   namen = 7 Stufen (Ei/Mutterleib, Baby, Jung, Teen, Erwachsen, Super, Magisch)
   zeichne() malt Stufe 1–6; Stufe 0 (Ei bzw. Mutterleib) kommt aus _basis.js */
(function () {
  const { auge, wange, kopf, stern, schale, dk, hl } = ZZ.tiere.h;

  ZZ.tierArt('eule', {
    kurz: 'Eule', namen: ['Eulen-Ei', 'Eulenküken', 'Junge Eule', 'Teen-Eule', 'Erwachsene Eule', 'Super-Eule', 'Magische Nachteule'], ei: 'federn',
    farben: { f: '#a5754a', b: '#f3dfc2', a: '#ff9f2e' }, magisch: { f: '#2d3270', b: '#5b6bd6', a: '#ffe17a' },

    zeichne(c, st, k) {
      let s = '';
      s += '<path d="M-8 0 l-4 4 M-8 0 l0 5 M-8 0 l4 4 M8 0 l-4 4 M8 0 l0 5 M8 0 l4 4" stroke="#ff9f2e" stroke-width="2.5" stroke-linecap="round"/>';
      s += '<ellipse cx="-25" cy="-34" rx="9" ry="21" fill="' + dk(c.f, .85) + '" stroke="' + c.k + '" stroke-width="1.4" transform="rotate(12 -25 -34)"/><ellipse cx="25" cy="-34" rx="9" ry="21" fill="' + dk(c.f, .85) + '" stroke="' + c.k + '" stroke-width="1.4" transform="rotate(-12 25 -34)"/>';
      if (st >= 5) s += '<path d="M-30 -18 l-3 6 M-26 -16 l-2 6 M30 -18 l3 6 M26 -16 l2 6" stroke="' + c.a + '" stroke-width="3" stroke-linecap="round"/>';
      s += '<ellipse cx="0" cy="-36" rx="25" ry="33" fill="url(#' + c.g + ')" stroke="' + c.k + '" stroke-width="1.6"/>';
      s += '<ellipse cx="0" cy="-26" rx="16" ry="20" fill="' + c.b + '"/>';
      [[-6, -32], [6, -32], [0, -24], [-6, -16], [6, -16]].forEach(([x, y]) => { s += st === 6 ? stern(x, y, 2.6, c.a) : '<path d="M' + (x - 3) + ' ' + y + ' L' + x + ' ' + (y + 3) + ' L' + (x + 3) + ' ' + y + '" stroke="' + dk(c.b, .7) + '" stroke-width="1.4" fill="none"/>'; });
      let h = '';
      if (st >= 2) h += '<path d="M-20 -60 L-18 -78 L-8 -64Z M20 -60 L18 -78 L8 -64Z" fill="url(#' + c.g + ')" stroke="' + c.k + '" stroke-width="1.4" stroke-linejoin="round"/>';
      h += '<circle cx="-10" cy="-52" r="11" fill="' + hl(c.f, .55) + '"/><circle cx="10" cy="-52" r="11" fill="' + hl(c.f, .55) + '"/>';
      if (st >= 4) h += '<circle cx="-10" cy="-52" r="11" fill="none" stroke="' + c.a + '" stroke-width="2"/><circle cx="10" cy="-52" r="11" fill="none" stroke="' + c.a + '" stroke-width="2"/>';
      h += auge(-10, -52, 7, st === 6) + auge(10, -52, 7, st === 6);
      h += '<path d="M-3 -44 L3 -44 L0 -38Z" fill="#ff9f2e"/>';
      if (st === 1) h += schale(0, -66);
      if (st === 6) h += '<path d="M14 -74 a6 6 0 1 0 8 8 a5 5 0 1 1 -8 -8Z" fill="#ffe17a"/>';
      return s + kopf(0, -44, k, h);
    }
  });
})();
