/* Welt 3: Marktdorf – eine Datei pro Welt, siehe daten/welten/_basis.js */
ZZ.welt.anmelden({
  id: 'markt', reihe: 30, name: 'Marktdorf', im: 'im Marktdorf', text: 'Geld, Uhr und Messen', bereiche: ['groessen', 'daten'],
  hp: { normal: 8, boss: 16 },
  monster: {
    muenzmaus: { name: 'Münzmaus', koerper: 'rund', farbe: '#f2b84b', augen: 2, extra: 'ohren', mund: 'grinsen' },
    ticktack: { name: 'Ticktack', koerper: 'tropfen', farbe: '#5aa9ff', augen: 1, extra: 'antennen', akzent: '#ff5d73', mund: 'o' },
    waagenwurm: { name: 'Waagenwurm', koerper: 'blob', farbe: '#e0743a', augen: 3, extra: 'antennen', akzent: '#ffd23f', mund: 'zahn', boss: true }
  },
  szene: {
    himmel: ['#ffb36b', '#ffe6bf'], licht: '#fff2c4', huegel: ['#f2c177', '#dfa055', '#c47f3a'],
    hinten: H => H.haus(60, 140, 1, '#ffe2c2', '#d9583b') + H.haus(130, 132, .8, '#fff1dc', '#5b8cff') + H.haus(290, 136, .9, '#ffe9c9', '#8e5bea')
  }
});
