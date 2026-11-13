/* Event: Blätterwirbel (Herbst) – Vorlage für weitere Events */
(function () {
  const blatt = (x, y, r, w, c) => '<path transform="translate(' + x + ' ' + y + ') rotate(' + w + ') scale(' + r + ')" d="M0 -10 Q8 -6 7 2 Q4 8 0 10 Q-4 8 -7 2 Q-8 -6 0 -10Z" fill="' + c + '"/><path transform="translate(' + x + ' ' + y + ') rotate(' + w + ') scale(' + r + ')" d="M0 -8 L0 9" stroke="rgba(0,0,0,.25)" stroke-width="1"/>';

  ZZ.item({ kategorie: 'hut', id: 'blaetterkrone', name: 'Blätterkrone', herkunft: 'Blätterwirbel',
    zeichne: () => [[34, 42, -40, '#ff9a3d'], [44, 34, -20, '#e8552e'], [56, 30, 0, '#ffc93c'], [68, 31, 15, '#ff9a3d'], [79, 36, 35, '#c9461f'], [87, 44, 55, '#ffc93c']].map(([x, y, w, c]) => blatt(x, y, 1, w, c)).join('') + '<path d="M30 46 Q60 36 90 46" stroke="#8a5a2b" stroke-width="2.5" fill="none"/>' });
  ZZ.item({ kategorie: 'muster', id: 'blaetter', name: 'Herbstblätter', herkunft: 'Blätterwirbel',
    zeichne: () => [[44, 108, .6, 20, '#ffc93c'], [70, 118, .7, -30, '#ff9a3d'], [52, 136, .7, 60, '#e8552e'], [78, 142, .6, 10, '#ffc93c'], [40, 128, .5, -50, '#ff9a3d']].map(a => blatt(...a)).join('') });

  ZZ.event({
    id: 'herbst', titel: 'Blätterwirbel', von: '10-15', bis: '11-30', farbe: '#e8772e', wetter: 'blaetter',
    text: 'Der Herbstwind hat freche Blättermonster gebracht! Sammle Herbstblätter für tolle Belohnungen.',
    waehrung: { name: 'Herbstblätter', einzahl: 'Herbstblatt', icon: '<svg class="w-icon" viewBox="0 0 20 20"><path d="M10 1 Q18 5 16 12 Q13 18 10 19 Q7 18 4 12 Q2 5 10 1Z" fill="#ff9a3d"/><path d="M10 3 L10 18" stroke="#b5561c" stroke-width="1.2"/></svg>' },
    monster: {
      blaetterwicht: { name: 'Blätterwicht', koerper: 'blob', farbe: '#ff9a3d', augen: 2, extra: 'blatt', mund: 'grinsen' },
      kastanio: { name: 'Kastanio', koerper: 'rund', farbe: '#a0612e', augen: 2, extra: 'antennen', akzent: '#7ad15b', mund: 'o' }
    },
    belohnungen: [
      { ab: 20, typ: 'muenzen', wert: 25 },
      { ab: 60, typ: 'item', kategorie: 'hut', id: 'blaetterkrone' },
      { ab: 120, typ: 'item', kategorie: 'muster', id: 'blaetter' },
      { ab: 200, typ: 'muenzen', wert: 80 }
    ]
  });
})();
