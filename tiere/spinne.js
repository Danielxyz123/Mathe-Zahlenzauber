/* Tierart: Spinne
   namen = 7 Stufen (Ei/Mutterleib, Baby, Jung, Teen, Erwachsen, Super, Magisch)
   zeichne() malt Stufe 1–6; Stufe 0 (Ei bzw. Mutterleib) kommt aus _basis.js */
(function () {
  const { auge, wange, kopf, stern, schale, dk, hl } = ZZ.tiere.h;

  ZZ.tierArt('spinne', {
    kurz: 'Spinne', namen: ['Spinnen-Ei', 'Baby-Spinne', 'Junge Spinne', 'Teen-Spinne', 'Erwachsene Spinne', 'Super-Spinne', 'Magische Kristallspinne'], ei: 'netz',
    farben: { f: '#8e5bea', b: '#c9b3ff', a: '#ffc93c' }, super: { f: '#3b3a66', b: '#6d6aa8', a: '#ff5c7a' }, magisch: { f: '#4fd3ff', b: '#d9f7ff', a: '#ffffff' },

    zeichne(c, st, k) {
      let s = '';
      const bein = (x2, y2, mx, my) => '<path d="M0 -30 Q' + mx + ' ' + my + ' ' + x2 + ' ' + y2 + '" stroke="' + dk(c.f, .7) + '" stroke-width="5" fill="none" stroke-linecap="round"/>';
      [[-54, 0, -40, -58], [-40, 0, -26, -52], [42, 0, 30, -56], [56, 0, 44, -60]].forEach(b => { s += bein(...b); });
      s += '<ellipse cx="-14" cy="-40" rx="27" ry="24" fill="url(#' + c.g + ')" stroke="' + c.k + '" stroke-width="1.6"/>';
      if (st >= 2) s += '<path d="M-14 -60 L-6 -48 L-14 -40 L-22 -48Z M-14 -38 L-8 -30 L-14 -24 L-20 -30Z" fill="' + c.a + '"' + (st === 6 ? ' class="leuchten"' : '') + '/>';
      if (st === 6) s += '<ellipse cx="-22" cy="-52" rx="8" ry="5" fill="#fff" opacity=".6" transform="rotate(-30 -22 -52)"/>';
      [[-30, 0, -14, -40], [-16, 0, -6, -36], [26, 0, 18, -38], [36, 0, 30, -42]].forEach(b => { s += '<path d="M8 -28 Q' + b[2] + ' ' + b[3] + ' ' + b[0] + ' ' + b[1] + '" stroke="' + dk(c.f, .78) + '" stroke-width="5" fill="none" stroke-linecap="round"/>'; });
      let h = '<circle cx="18" cy="-36" r="17" fill="url(#' + c.g + ')" stroke="' + c.k + '" stroke-width="1.6"/>';
      h += auge(12, -40, 5.5, st === 6) + auge(25, -40, 5.5, st === 6);
      if (st >= 3) h += '<circle cx="14" cy="-50" r="2.2" fill="#2b2350"/><circle cx="23" cy="-50" r="2.2" fill="#2b2350"/>';
      h += wange(10, -30) + wange(28, -30);
      h += '<path d="M14 -27 Q18.5 -23 23 -27" stroke="' + c.k + '" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
      if (st >= 4) h += '<path d="M15 -24 l1 4 l2 -3 M22 -24 l-1 4 l-2 -3" stroke="#fff" stroke-width="1.4" fill="none"/>';
      if (st === 5) h += '<path d="M8 -50 L10 -60 L15 -53 L18 -62 L21 -53 L26 -60 L28 -50Z" fill="#ffc93c"/>';
      if (st === 1) h += schale(18, -50);
      return s + kopf(18, -30, k, h);
    }
  });
})();
