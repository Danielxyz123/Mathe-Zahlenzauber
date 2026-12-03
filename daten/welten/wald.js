/* Welt 2: Formenwald – eine Datei pro Welt, siehe daten/welten/_basis.js */
ZZ.welt.anmelden({
  id: 'wald', reihe: 20, name: 'Formenwald', im: 'im Formenwald', text: 'Formen und Muster', bereiche: ['raum', 'muster'],
  hp: { normal: 7, boss: 14 },
  monster: {
    eckbert: { name: 'Eckbert', koerper: 'zacken', farbe: '#b07cff', augen: 2, extra: 'keine', mund: 'zahn' },
    moosmops: { name: 'Moosmops', koerper: 'rund', farbe: '#46c1a8', augen: 3, extra: 'blatt', mund: 'grinsen' },
    kantenkoenig: { name: 'Kantenkönig', koerper: 'zacken', farbe: '#6a4bd1', augen: 3, extra: 'hoerner', mund: 'zahn', boss: true }
  },
  szene: {
    himmel: ['#7cc9b0', '#d6f2e4'], licht: '#e9ffd9', huegel: ['#5fb37a', '#3d9460', '#2a7449'],
    hinten: H => { let s = ''; for (let i = 0; i < 9; i++) s += H.baum(20 + i * 46, 140 - (i % 3) * 6, .8 + (i % 2) * .2, i % 2 ? '#2f8a55' : '#3a9a62'); return s; },
    vorne: H => '<g transform="translate(60 196)"><rect x="-3" y="-8" width="6" height="8" fill="#fff4dc"/><ellipse cx="0" cy="-9" rx="10" ry="6" fill="#ff5c7a"/><circle cx="-3" cy="-11" r="1.6" fill="#fff"/><circle cx="4" cy="-9" r="1.3" fill="#fff"/></g>'
  }
});
