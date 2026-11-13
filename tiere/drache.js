/* Tierart: Drache
   namen = 7 Stufen (Ei/Mutterleib, Baby, Jung, Teen, Erwachsen, Super, Magisch)
   zeichne() malt Stufe 1–6; Stufe 0 (Ei bzw. Mutterleib) kommt aus _basis.js */
(function () {
  const { auge, wange, kopf, stern, schale, dk, hl } = ZZ.tiere.h;

  ZZ.tierArt('drache', {
    kurz: 'Drache', namen: ['Drachen-Ei', 'Baby-Drache', 'Junger Drache', 'Teen-Drache', 'Erwachsener Drache', 'Super-Drache', 'Magischer Sternendrache'], ei: 'zacken',
    farben: { f: '#ff6b4a', b: '#ffe0a3', a: '#ffc93c' }, magisch: { f: '#3d4bd6', b: '#c9d7ff', a: '#7fe3ff' },

    zeichne(c, st, k) {
      let s = '';
      if (st >= 2) {
        const w = [0, 0, .5, .7, .9, 1.05, 1.15][st];
        s += '<g transform="translate(-6 -50) scale(' + w + ')"><path d="M0 0 Q-20 -46 -46 -40 Q-36 -30 -40 -20 Q-28 -24 -30 -10 Q-18 -14 -16 0Z" fill="' + c.a + '" stroke="' + dk(c.a, .7) + '" stroke-width="1.5" opacity=".95"/><path d="M0 0 L-38 -36 M0 0 L-34 -18 M0 0 L-24 -8" stroke="' + dk(c.a, .7) + '" stroke-width="1.2"/>' + (st === 6 ? stern(-30, -28, 4, '#fff') + stern(-18, -12, 3, '#fff') : '') + '</g>';
      }
      s += '<path d="M-20 -36 Q-50 -34 -60 -14 Q-44 -24 -16 -20Z" fill="url(#' + c.g + ')" stroke="' + c.k + '" stroke-width="1.6"/><path d="M-60 -14 l-8 -8 l2 10 l10 0Z" fill="' + c.a + '"/>';
      s += '<ellipse cx="-14" cy="-9" rx="9" ry="11" fill="' + dk(c.f, .82) + '"/>';
      s += '<ellipse cx="-4" cy="-36" rx="25" ry="25" fill="url(#' + c.g + ')" stroke="' + c.k + '" stroke-width="1.6"/>';
      s += '<ellipse cx="4" cy="-30" rx="13" ry="18" fill="' + c.b + '"/>' + [-40, -32, -24].map(y => '<path d="M-6 ' + y + ' Q4 ' + (y + 3) + ' 14 ' + y + '" stroke="' + dk(c.b, .8) + '" stroke-width="1.2" fill="none"/>').join('');
      s += '<ellipse cx="8" cy="-9" rx="9" ry="11" fill="url(#' + c.g + ')" stroke="' + c.k + '" stroke-width="1.6"/>';
      let h = '';
      if (st >= 3) h += '<path d="M10 -84 Q4 -100 -4 -102 Q4 -92 4 -82Z M22 -86 Q22 -102 14 -106 Q18 -96 16 -84Z" fill="#fff4dc" stroke="#d8c79f" stroke-width="1.2"/>';
      h += '<ellipse cx="20" cy="-68" rx="21" ry="18" fill="url(#' + c.g + ')" stroke="' + c.k + '" stroke-width="1.6"/>';
      h += '<ellipse cx="35" cy="-62" rx="12" ry="9" fill="url(#' + c.g + ')" stroke="' + c.k + '" stroke-width="1.6"/><circle cx="42" cy="-65" r="1.4" fill="' + c.k + '"/><circle cx="37" cy="-66" r="1.4" fill="' + c.k + '"/>';
      h += auge(22, -73, 6, st === 6) + wange(28, -60);
      h += '<path d="M28 -57 Q36 -53 44 -58" stroke="' + c.k + '" stroke-width="2" fill="none" stroke-linecap="round"/>';
      if (st >= 5) h += '<path class="flamme" d="M47 -60 Q60 -66 66 -58 Q60 -60 58 -54 Q54 -58 47 -57Z" fill="' + (st === 6 ? '#7fe3ff' : '#ffb13d') + '"/>';
      if (st === 1) h += schale(16, -84);
      return s + kopf(20, -58, k, h);
    }
  });
})();
