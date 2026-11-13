/* Tierart: Hund (Säugetier: startet im Mutterleib)
   namen = 7 Stufen (Ei/Mutterleib, Baby, Jung, Teen, Erwachsen, Super, Magisch)
   zeichne() malt Stufe 1–6; Stufe 0 (Ei bzw. Mutterleib) kommt aus _basis.js */
(function () {
  const { auge, wange, kopf, stern, schale, dk, hl } = ZZ.tiere.h;

  ZZ.tierArt('hund', {
    kurz: 'Hund', geburt: true, namen: ['Welpe im Mutterleib', 'Welpe', 'Junger Hund', 'Teen-Hund', 'Erwachsener Hund', 'Super-Hund', 'Magischer Mondwolf'], ei: 'flecken',
    farben: { f: '#c9935e', b: '#fff1dc', a: '#7a4a2a' }, magisch: { f: '#a9bce3', b: '#eef3ff', a: '#5b6bd6' },

    zeichne(c, st, k) {
      let s = '';
      if (st === 5) s += '<path d="M-14 -50 Q-34 -30 -30 -2 L18 -2 Q20 -30 6 -50Z" fill="#ff5c7a" stroke="#b8264a" stroke-width="1.4"/>';
      s += '<path class="wedeln" d="M-20 -12 Q-40 -18 -38 -40" stroke="' + c.k + '" stroke-width="10" fill="none" stroke-linecap="round"/><path class="wedeln" d="M-20 -12 Q-40 -18 -38 -40" stroke="' + c.f + '" stroke-width="7" fill="none" stroke-linecap="round"/>';
      s += '<path d="M-24 0 Q-30 -42 -4 -52 Q22 -42 16 0Z" fill="url(#' + c.g + ')" stroke="' + c.k + '" stroke-width="1.6"/>';
      s += '<ellipse cx="-4" cy="-22" rx="11" ry="18" fill="' + c.b + '"/>';
      s += '<ellipse cx="-12" cy="-3" rx="8" ry="5" fill="url(#' + c.g + ')" stroke="' + c.k + '" stroke-width="1.4"/><ellipse cx="6" cy="-3" rx="8" ry="5" fill="url(#' + c.g + ')" stroke="' + c.k + '" stroke-width="1.4"/>';
      s += '<path d="M-16 -47 Q-4 -41 8 -47" stroke="' + (st >= 5 ? '#ffc93c' : '#5b8cff') + '" stroke-width="4" fill="none" stroke-linecap="round"/>';
      if (st >= 2) s += '<circle cx="-4" cy="-42" r="3.2" fill="#ffc93c"/>';
      let h = '';
      if (st === 6) h += '<path d="M-20 -76 L-16 -100 L-4 -86Z M10 -86 L22 -100 L24 -76Z" fill="url(#' + c.g + ')" stroke="' + c.k + '" stroke-width="1.6" stroke-linejoin="round"/><path d="M-16 -82 L-14 -94 L-8 -86Z M13 -86 L20 -94 L21 -80Z" fill="' + hl(c.a, .5) + '"/>';
      else h += '<ellipse cx="-19" cy="-70" rx="8" ry="15" fill="' + c.a + '" transform="rotate(18 -19 -70)"/><ellipse cx="23" cy="-70" rx="8" ry="15" fill="' + c.a + '" transform="rotate(-18 23 -70)"/>';
      h += '<circle cx="2" cy="-68" r="21" fill="url(#' + c.g + ')" stroke="' + c.k + '" stroke-width="1.6"/>';
      if (st >= 2 && st < 6) h += '<ellipse cx="11" cy="-72" rx="8" ry="7" fill="' + c.a + '" opacity=".75"/>';
      if (st === 6) h += '<path d="M-2 -88 a5 5 0 1 0 6 6 a4 4 0 1 1 -6 -6Z" fill="#ffe17a"/>';
      h += '<ellipse cx="2" cy="-58" rx="11" ry="8" fill="' + c.b + '"/>';
      h += auge(-6, -72, 5, st === 6) + auge(10, -72, 5, st === 6) + wange(-12, -60) + wange(16, -60);
      h += '<ellipse cx="2" cy="-62" rx="4" ry="3" fill="#2b2350"/><path d="M2 -59 L2 -56 M-3 -55 Q2 -52 7 -55" stroke="#2b2350" stroke-width="1.5" fill="none" stroke-linecap="round"/>';
      if (st >= 1) h += '<path d="M0 -55 Q2 -48 4 -55Z" fill="#ff7d93"/>';
            return s + kopf(2, -54, k, h);
    }
  });
})();
