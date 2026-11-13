/* Event: Winterzauber (1. Dezember bis 6. Januar) */
(function () {
  const flocke = (x, y, r) => '<g transform="translate(' + x + ' ' + y + ') scale(' + r + ')" stroke="#fff" stroke-width="1.6" stroke-linecap="round">' +
    [0, 60, 120].map(w => '<line x1="0" y1="-6" x2="0" y2="6" transform="rotate(' + w + ')"/>').join('') + '</g>';

  ZZ.item({ kategorie: 'hut', id: 'rentier', name: 'Rentiergeweih', herkunft: 'Winterzauber',
    zeichne: () => '<g stroke="#8a5a2b" stroke-width="4" stroke-linecap="round" fill="none"><path d="M44 40 Q38 24 30 14 M38 28 L28 26 M34 20 L36 10"/><path d="M76 40 Q82 24 90 14 M82 28 L92 26 M86 20 L84 10"/></g>' +
      '<path d="M34 44 Q60 34 86 44" stroke="#c9302c" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="60" cy="69" r="4" fill="#ff3b3b"/><circle cx="58.8" cy="67.8" r="1.3" fill="#fff" opacity=".7"/>' });
  ZZ.item({ kategorie: 'muster', id: 'flocken', name: 'Schneeflocken', herkunft: 'Winterzauber',
    zeichne: () => [[44, 108, 1], [70, 116, 1.2], [52, 134, 1], [78, 140, .9], [62, 100, .8], [38, 146, .8]].map(a => flocke(...a)).join('') });

  ZZ.event({
    id: 'winter', titel: 'Winterzauber', von: '12-01', bis: '01-06', farbe: '#4a8be0', wetter: 'schnee',
    text: 'Es schneit im Zauberland! Schneemonster sind unterwegs. Sammle Schneeflocken für winterliche Belohnungen.',
    waehrung: { name: 'Schneeflocken', einzahl: 'Schneeflocke', icon: '<svg class="w-icon" viewBox="0 0 20 20"><g stroke="#7fc8ff" stroke-width="2" stroke-linecap="round"><line x1="10" y1="2" x2="10" y2="18"/><line x1="3" y1="6" x2="17" y2="14"/><line x1="3" y1="14" x2="17" y2="6"/></g></svg>' },
    monster: {
      schneemaennchen: { name: 'Schneemännchen', koerper: 'rund', farbe: '#eef4ff', augen: 2, extra: 'keine', mund: 'grinsen' },
      eiswicht: { name: 'Eiswicht', koerper: 'zacken', farbe: '#8fd8ff', augen: 3, extra: 'antennen', akzent: '#ffffff', mund: 'zahn' }
    },
    belohnungen: [
      { ab: 25, typ: 'muenzen', wert: 30 },
      { ab: 75, typ: 'item', kategorie: 'hut', id: 'rentier' },
      { ab: 150, typ: 'item', kategorie: 'muster', id: 'flocken' },
      { ab: 250, typ: 'muenzen', wert: 100 }
    ]
  });
})();
