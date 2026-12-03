/* Welt 1: Zahlenwiese – eine Datei pro Welt, siehe daten/welten/_basis.js */
ZZ.welt.anmelden({
  id: 'wiese', reihe: 10, name: 'Zahlenwiese', im: 'in der Zahlenwiese', text: 'Rechnen und Zahlen', bereiche: ['zahlen'],
  hp: { normal: 6, boss: 12 },
  monster: {
    puenktchen: { name: 'Pünktchen', koerper: 'blob', farbe: '#8fdc6a', augen: 2, extra: 'keine', mund: 'grinsen' },
    huepfling: { name: 'Hüpfling', koerper: 'rund', farbe: '#ffd96a', augen: 2, extra: 'ohren', mund: 'o' },
    rasenriese: { name: 'Rasenriese', koerper: 'zacken', farbe: '#3f9d5a', augen: 1, extra: 'hoerner', mund: 'zahn', boss: true }
  },
  szene: {
    himmel: ['#7fd0ff', '#d9f3ff'], licht: '#fff6b0', huegel: ['#9fe07a', '#6cc653', '#43a843'],
    vorne: H => { let s = ''; ['#ff8fc7', '#ffc93c', '#fff', '#ff6b86', '#b38bff', '#ffc93c', '#fff'].forEach((c, i) => { s += H.blume(30 + i * 55, 186 + (i % 2) * 8, c); }); return s; }
  }
});
