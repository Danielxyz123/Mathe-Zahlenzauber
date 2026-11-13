/* Tierart: Katze (Säugetier: startet im Mutterleib)
   namen = 7 Stufen (Ei/Mutterleib, Baby, Jung, Teen, Erwachsen, Super, Magisch)
   zeichne() malt Stufe 1–6; Stufe 0 (Ei bzw. Mutterleib) kommt aus _basis.js */
(function () {
  const { auge, wange, kopf, stern, schale, dk, hl } = ZZ.tiere.h;

  ZZ.tierArt('katze', {
    kurz: 'Katze', geburt: true, namen: ['Kätzchen im Mutterleib', 'Kätzchen', 'Junge Katze', 'Teen-Katze', 'Erwachsene Katze', 'Super-Katze', 'Magische Sternenkatze'], ei: 'pfoten',
    farben: { f: '#ffa94d', b: '#fff1dc', a: '#d9701a' }, magisch: { f: '#b38bff', b: '#f3eaff', a: '#ffe17a' },

    zeichne(c, st, k) {
      let s = '';
      const schwanz = '<path d="M-18 -8 Q-44 -10 -42 -40 Q-40 -56 -30 -58" stroke="' + c.k + '" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M-18 -8 Q-44 -10 -42 -40 Q-40 -56 -30 -58" stroke="' + c.f + '" stroke-width="8" fill="none" stroke-linecap="round"/>';
      s += schwanz;
      if (st === 6) s += stern(-30, -60, 7, '#ffe17a');
      if (st >= 6) s += '<path d="M-14 -40 Q-36 -62 -46 -52 Q-36 -48 -30 -36Z" fill="#fff" opacity=".85" stroke="#e3d8ff" stroke-width="1.2"/>';
      s += '<path d="M-24 0 Q-30 -40 -4 -52 Q22 -40 16 0Z" fill="url(#' + c.g + ')" stroke="' + c.k + '" stroke-width="1.6"/>';
      s += '<ellipse cx="-4" cy="-22" rx="11" ry="18" fill="' + c.b + '"/>';
      s += '<ellipse cx="-12" cy="-3" rx="8" ry="5" fill="url(#' + c.g + ')" stroke="' + c.k + '" stroke-width="1.4"/><ellipse cx="6" cy="-3" rx="8" ry="5" fill="url(#' + c.g + ')" stroke="' + c.k + '" stroke-width="1.4"/>';
      if (st === 5) s += '<path d="M-16 -46 Q-4 -40 8 -46" stroke="#ff5c7a" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="-4" cy="-41" r="3.5" fill="#ffc93c"/>';
      let h = '<path d="M-20 -74 L-18 -96 L-4 -84Z M12 -84 L24 -96 L24 -72Z" fill="url(#' + c.g + ')" stroke="' + c.k + '" stroke-width="1.6" stroke-linejoin="round"/><path d="M-16 -80 L-15 -91 L-8 -84Z M15 -84 L21 -90 L21 -79Z" fill="#ffb3c6"/>';
      h += '<circle cx="2" cy="-68" r="22" fill="url(#' + c.g + ')" stroke="' + c.k + '" stroke-width="1.6"/>';
      if (st >= 3) h += '<path d="M-4 -88 L-2 -80 M2 -90 L2 -80 M8 -88 L6 -80" stroke="' + c.a + '" stroke-width="2.5" stroke-linecap="round"/>';
      if (st === 6) h += '<path d="M-2 -86 a5 5 0 1 0 6 6 a4 4 0 1 1 -6 -6Z" fill="#ffe17a"/>';
      h += auge(-7, -70, 5.5, st === 6) + auge(11, -70, 5.5, st === 6) + wange(-12, -60) + wange(16, -60);
      h += '<path d="M0 -62 L4 -62 L2 -59.5Z" fill="#ff7d93"/><path d="M2 -59.5 Q-1 -56 -4 -57 M2 -59.5 Q5 -56 8 -57" stroke="' + c.k + '" stroke-width="1.5" fill="none" stroke-linecap="round"/>';
      h += '<path d="M-10 -62 L-24 -64 M-10 -59 L-23 -57 M14 -62 L28 -64 M14 -59 L27 -57" stroke="' + c.k + '" stroke-width="1" opacity=".6"/>';
      if (st === 1) h += '<path d="M14 -86 l-6 -4 v8Z M14 -86 l6 -4 v8Z" fill="#ff8fc7"/><circle cx="14" cy="-86" r="2" fill="#ff5c7a"/>';
      return s + kopf(2, -54, k, h);
    }
  });
})();
