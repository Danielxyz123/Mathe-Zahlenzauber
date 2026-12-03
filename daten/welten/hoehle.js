/* Welt 5: Kristallhöhle – eine Datei pro Welt, siehe daten/welten/_basis.js */
ZZ.welt.anmelden({
  id: 'hoehle', reihe: 50, name: 'Kristallhöhle', im: 'in der Kristallhöhle', text: 'Muster und Zahlenrätsel', bereiche: ['muster', 'zahlen'],
  hp: { normal: 9, boss: 18 },
  monster: {
    glitzerling: { name: 'Glitzerling', koerper: 'rund', farbe: '#8fe3ff', augen: 2, extra: 'antennen', akzent: '#e0a8ff', mund: 'grinsen' },
    steinbeisser: { name: 'Steinbeißer', koerper: 'zacken', farbe: '#9a8fb5', augen: 3, extra: 'hoerner', mund: 'zahn' },
    kristallkoloss: { name: 'Kristallkoloss', koerper: 'zacken', farbe: '#4fc3de', augen: 1, extra: 'hoerner', akzent: '#ffffff', mund: 'zahn', boss: true }
  },
  szene: {
    himmel: ['#2a2156', '#5b4a9e'], licht: '#bfe9ff', huegel: ['#4a3d82', '#3a2f6b', '#2b2352'], ohneWolken: true, ohneSonne: true,
    oben: H => '<path d="M0 0 H400 V18 L380 40 L366 16 L340 52 L320 18 L290 34 L262 14 L240 46 L214 16 L188 30 L160 12 L134 48 L110 16 L84 36 L60 14 L36 42 L18 16 L0 30Z" fill="#1d1640"/>',   // Tropfsteine
    hinten: H => H.kristall(70, 150, 1, '#7fe3ff') + H.kristall(300, 146, 1.2, '#e0a8ff') + H.kristall(350, 152, .8, '#7fe3ff'),
    vorne: H => H.kristall(170, 200, .7, '#ff9de0') + H.kristall(250, 204, .6, '#7fe3ff')
  }
});
