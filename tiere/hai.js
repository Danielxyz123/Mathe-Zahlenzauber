/* Tierart: Hai
   namen = 7 Stufen (Ei/Mutterleib, Baby, Jung, Teen, Erwachsen, Super, Magisch)
   zeichne() malt Stufe 1–6; Stufe 0 (Ei bzw. Mutterleib) kommt aus _basis.js */
(function () {
  const { auge, wange, kopf, stern, schale, dk, hl } = ZZ.tiere.h;

  ZZ.tierArt('hai', {
    kurz: 'Hai', namen: ['Hai-Ei', 'Baby-Hai', 'Junger Hai', 'Teen-Hai', 'Erwachsener Hai', 'Super-Hai', 'Magischer Kristallhai'], ei: 'wellen',
    farben: { f: '#6b9bd1', b: '#eef6ff', a: '#3f6aa8' }, magisch: { f: '#3fe0d0', b: '#e6fffb', a: '#b38bff' },

    zeichne(c, st, k) {
      let s = '<g class="schwimmen" transform="translate(0 -14)">';
      s += '<path d="M-46 -38 L-66 -60 L-58 -38 L-66 -16Z" fill="url(#' + c.g + ')" stroke="' + c.k + '" stroke-width="1.6" stroke-linejoin="round"/>';
      s += '<path d="M-6 -54 L6 -' + (st >= 3 ? 80 : 72) + ' L16 -52Z" fill="' + (st >= 5 ? c.a : 'url(#' + c.g + ')') + '" stroke="' + c.k + '" stroke-width="1.6" stroke-linejoin="round"' + (st === 6 ? ' opacity=".85" class="leuchten"' : '') + '/>';
      s += '<path d="M-50 -38 Q-20 -62 30 -50 Q50 -44 54 -36 Q44 -24 22 -22 Q-20 -18 -50 -38Z" fill="url(#' + c.g + ')" stroke="' + c.k + '" stroke-width="1.6"/>';
      s += '<path d="M-40 -32 Q-10 -20 22 -24 Q44 -26 52 -34 Q40 -26 22 -24" fill="' + c.b + '" stroke="none"/><path d="M-44 -34 Q-10 -18 24 -22 Q44 -24 53 -35 L52 -33 Q44 -22 22 -21 Q-20 -18 -46 -35Z" fill="' + c.b + '"/>';
      s += '<path d="M2 -26 L-8 -10 L12 -24Z" fill="' + (st >= 5 ? c.a : dk(c.f, .85)) + '" stroke="' + c.k + '" stroke-width="1.4"' + (st === 6 ? ' opacity=".85"' : '') + '/>';
      s += '<path d="M18 -42 Q16 -36 18 -30 M13 -42 Q11 -36 13 -30" stroke="' + c.k + '" stroke-width="1.3" fill="none" opacity=".6"/>';
      s += auge(34, -42, 5, st === 6) + wange(38, -32);
      s += '<path d="M36 -29 Q44 -26 50 -31" stroke="' + c.k + '" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
      if (st >= 3) s += '<path d="M39 -28.5 l1.5 3 l1.5 -3 M44 -28.5 l1.5 3 l1.5 -3" stroke="#fff" stroke-width="1.4" fill="#fff"/>';
      if (st === 1) s += schale(2, -54);
      if (st >= 5) s += '<circle cx="60" cy="-48" r="3" fill="none" stroke="#fff" stroke-width="1.2" opacity=".8"/><circle cx="66" cy="-58" r="2" fill="none" stroke="#fff" stroke-width="1.2" opacity=".7"/>';
      s += '</g>';
      return s;
    }
  });
})();
