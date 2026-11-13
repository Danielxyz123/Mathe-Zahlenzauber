/* Tierart: Pferd (Säugetier: startet im Mutterleib)
   namen = 7 Stufen (Ei/Mutterleib, Baby, Jung, Teen, Erwachsen, Super, Magisch)
   zeichne() malt Stufe 1–6; Stufe 0 (Ei bzw. Mutterleib) kommt aus _basis.js */
(function () {
  const { auge, wange, kopf, stern, schale, dk, hl } = ZZ.tiere.h;

  ZZ.tierArt('pferd', {
    kurz: 'Pferd', geburt: true, namen: ['Fohlen im Mutterleib', 'Fohlen', 'Junges Pferd', 'Teen-Pferd', 'Erwachsenes Pferd', 'Super-Pegasus', 'Magisches Einhorn'], ei: 'streifen',
    farben: { f: '#c98b5a', b: '#efd2b0', a: '#6b3e1f' }, super: { f: '#f4f1ff', b: '#ffffff', a: '#ffc93c' }, magisch: { f: '#fff4fb', b: '#ffffff', a: '#ff8fc7' },

    zeichne(c, st, k) {
      let s = '';
      const maehne = st === 6 ? 'url(#' + c.rb + ')' : c.a;
      if (st >= 5) s += '<g transform="translate(-6 -60)"><path d="M0 0 Q-10 -36 -40 -42 Q-34 -32 -38 -26 Q-26 -26 -30 -16 Q-18 -18 -18 -6 Q-10 -8 -4 2Z" fill="#fff" stroke="#d9d0f2" stroke-width="1.5"/><path d="M-6 -4 Q-14 -22 -32 -34 M-6 -4 Q-16 -14 -26 -18" stroke="#d9d0f2" stroke-width="1.2" fill="none"/>' + (st === 6 ? stern(-24, -26, 3.5, '#ffc93c') : '<path d="M-36 -40 Q-30 -34 -36 -27" stroke="#ffc93c" stroke-width="2" fill="none"/>') + '</g>';
      s += '<path d="M-34 -56 Q-52 -46 -46 -18 Q-40 -34 -32 -46Z" fill="' + maehne + '"/>';
      [[-28, .82], [12, .82]].forEach(([x, f]) => { s += '<rect x="' + x + '" y="-46" width="7" height="46" rx="3.5" fill="' + dk(c.f, f) + '"/><rect x="' + x + '" y="-5" width="7" height="5" rx="2" fill="' + (st >= 5 ? '#ffc93c' : '#5a3d2a') + '"/>'; });
      s += '<ellipse cx="-4" cy="-50" rx="32" ry="17" fill="url(#' + c.g + ')" stroke="' + c.k + '" stroke-width="1.6"/>';
      [[-18], [20]].forEach(([x]) => { s += '<rect x="' + x + '" y="-44" width="7.5" height="44" rx="3.7" fill="url(#' + c.g + ')" stroke="' + c.k + '" stroke-width="1.4"/><rect x="' + x + '" y="-5" width="7.5" height="5" rx="2" fill="' + (st >= 5 ? '#ffc93c' : '#5a3d2a') + '"/>'; });
      s += '<path d="M12 -58 L28 -90 L42 -84 L26 -50Z" fill="url(#' + c.g + ')" stroke="' + c.k + '" stroke-width="1.6" stroke-linejoin="round"/>';
      let h = '<ellipse cx="40" cy="-86" rx="17" ry="11" fill="url(#' + c.g + ')" stroke="' + c.k + '" stroke-width="1.6" transform="rotate(28 40 -86)"/>';
      h += '<ellipse cx="51" cy="-79" rx="7" ry="6" fill="' + dk(c.b, .92) + '"/><circle cx="53" cy="-80" r="1.3" fill="' + c.k + '"/>';
      h += '<path d="M30 -96 L28 -108 L37 -99Z" fill="url(#' + c.g + ')" stroke="' + c.k + '" stroke-width="1.4" stroke-linejoin="round"/>';
      h += auge(38, -90, 4.8, st === 6) + wange(44, -82);
      h += '<path d="M26 -96 Q18 -88 22 -74 Q14 -70 18 -60 Q10 -60 12 -52 Q22 -60 26 -72 Q30 -84 34 -94Z" fill="' + maehne + '"/>';
      if (st >= 3) h += '<path d="M30 -100 Q36 -104 40 -100 Q34 -98 32 -94Z" fill="' + maehne + '"/>';
      if (st === 6) h += '<path class="leuchten" d="M42 -98 L50 -118 L46 -96Z" fill="#ffe17a" stroke="#f2a900" stroke-width="1"/><path d="M43.5 -102 L48 -104 M45 -108 L48.5 -109" stroke="#f2a900" stroke-width="1"/>';
      if (st === 1) h += '<path d="M36 -100 l-6 -4 v8Z M36 -100 l6 -4 v8Z" fill="#ff8fc7"/><circle cx="36" cy="-100" r="2" fill="#ff5c7a"/>';
      return s + kopf(34, -80, k, h);
    }
  });
})();
