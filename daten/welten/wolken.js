/* Welt 4: Wolkenburg – eine Datei pro Welt, siehe daten/welten/_basis.js */
ZZ.welt.anmelden({
  id: 'wolken', reihe: 40, name: 'Wolkenburg', im: 'in der Wolkenburg', text: 'Knifflige Sachaufgaben', bereiche: ['sach', 'zahlen'],
  hp: { normal: 9, boss: 18 },
  monster: {
    nebelchen: { name: 'Nebelchen', koerper: 'blob', farbe: '#cfe0ff', augen: 2, extra: 'keine', mund: 'o' },
    blitzbert: { name: 'Blitzbert', koerper: 'zacken', farbe: '#fff06a', augen: 2, extra: 'antennen', akzent: '#4d8bff', mund: 'grinsen' },
    sturmdrache: { name: 'Sturmdrache', koerper: 'tropfen', farbe: '#5b6bd6', augen: 2, extra: 'flammen', akzent: '#7fe3ff', mund: 'zahn', boss: true }
  },
  szene: {
    himmel: ['#8e7cff', '#d9d4ff'], licht: '#ffffff', huegel: ['#c9cfff', '#a5b0f5', '#8391e6'],
    oben: H => H.wolke(120, 120, 1.6, .9) + H.wolke(300, 135, 1.8, .9),
    hinten: H => '<g transform="translate(300 118)"><rect x="-26" y="-30" width="52" height="30" fill="#eef0ff"/><rect x="-36" y="-50" width="16" height="50" fill="#f6f7ff"/><rect x="20" y="-50" width="16" height="50" fill="#f6f7ff"/><path d="M-38 -50 L-28 -66 L-18 -50Z M18 -50 L28 -66 L38 -50Z" fill="#8e5bea"/><rect x="-6" y="-16" width="12" height="16" rx="6" fill="#8391e6"/></g>'
  }
});
