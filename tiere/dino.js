/* Tierart: Dino
   namen = 7 Stufen (Ei/Mutterleib, Baby, Jung, Teen, Erwachsen, Super, Magisch)
   zeichne() malt Stufe 1–6; Stufe 0 (Ei bzw. Mutterleib) kommt aus _basis.js */
(function () {
  const { auge, wange, kopf, stern, schale, dk, hl } = ZZ.tiere.h;

  ZZ.tierArt('dino', {
    kurz: 'Dino', namen: ['Dino-Ei', 'Baby-Dino', 'Junger Dino', 'Teen-Dino', 'Erwachsener Dino', 'Super-Dino', 'Magischer Dino'], ei: 'punkte',
    farben: { f: '#6fd06b', b: '#eaf8b8', a: '#ff9a3d' }, magisch: { f: '#7b5cff', b: '#c9f1ff', a: '#7fe3ff' },

    zeichne(c, st, k) {
      let s = '<path d="M-20 -40 Q-54 -40 -64 -18 Q-46 -28 -16 -22Z" fill="url(#' + c.g + ')" stroke="' + c.k + '" stroke-width="1.6"/>';
      s += '<ellipse cx="-14" cy="-9" rx="10" ry="12" fill="' + dk(c.f, .82) + '"/>';
      s += '<ellipse cx="-4" cy="-38" rx="28" ry="26" fill="url(#' + c.g + ')" stroke="' + c.k + '" stroke-width="1.6"/>';
      s += '<ellipse cx="4" cy="-30" rx="15" ry="18" fill="' + c.b + '"/>';
      s += '<ellipse cx="8" cy="-9" rx="10" ry="12" fill="url(#' + c.g + ')" stroke="' + c.k + '" stroke-width="1.6"/><path d="M10 -1 l3 -3 l3 3" stroke="#fff" stroke-width="1.5" fill="none"/>';
      s += '<ellipse cx="20" cy="-36" rx="7" ry="3.5" fill="url(#' + c.g + ')" stroke="' + c.k + '" stroke-width="1.2" transform="rotate(30 20 -36)"/>';
      const n = [0, 0, 2, 3, 4, 4, 5][st];
      const zack = [[-26, -54], [-15, -62], [-3, -65], [-34, -44], [-40, -34]].slice(0, n);
      zack.forEach(([x, y]) => { s += '<path d="M' + (x - 5) + ' ' + (y + 3) + ' L' + x + ' ' + (y - 9) + ' L' + (x + 5) + ' ' + (y + 3) + 'Z" fill="' + c.a + '"' + (st === 6 ? ' class="leuchten"' : '') + '/>'; });
      let h = '<ellipse cx="22" cy="-70" rx="23" ry="19" fill="url(#' + c.g + ')" stroke="' + c.k + '" stroke-width="1.6"/>';
      h += '<ellipse cx="38" cy="-63" rx="13" ry="9.5" fill="url(#' + c.g + ')" stroke="' + c.k + '" stroke-width="1.6"/>';
      h += '<circle cx="46" cy="-66" r="1.4" fill="' + c.k + '"/>';
      h += auge(24, -75, 6, st === 6) + wange(30, -62);
      h += '<path d="M30 -58 Q40 -54 48 -59" stroke="' + c.k + '" stroke-width="2" fill="none" stroke-linecap="round"/>';
      if (st >= 4) h += '<path d="M33 -57 l2 3 l2 -3 M40 -56 l2 3 l2 -3" stroke="#fff" stroke-width="1.6" fill="#fff"/>';
      if (st === 1) h += schale(18, -86);
      if (st === 6) h += stern(16, -92, 5, c.a);
      return s + kopf(22, -60, k, h);
    }
  });
})();
