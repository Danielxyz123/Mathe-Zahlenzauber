/* Welt 6: Korallenriff – eine Datei pro Welt, siehe daten/welten/_basis.js */
ZZ.welt.anmelden({
  id: 'riff', reihe: 60, name: 'Korallenriff', im: 'im Korallenriff', text: 'Messen, Zeit und Daten', bereiche: ['groessen', 'daten'],
  hp: { normal: 10, boss: 19 },
  monster: {
    blubberfisch: { name: 'Blubberfisch', koerper: 'tropfen', farbe: '#ff9a76', augen: 2, extra: 'keine', mund: 'o' },
    seesternchen: { name: 'Seesternchen', koerper: 'blob', farbe: '#ffcf4d', augen: 3, extra: 'antennen', akzent: '#ff6b86', mund: 'grinsen' },
    tintenkraken: { name: 'Tintenkraken', koerper: 'blob', farbe: '#8e5bea', augen: 2, extra: 'antennen', akzent: '#ff8fc7', mund: 'zahn', boss: true }
  },
  szene: {
    himmel: ['#1f8fc9', '#8fe0f2'], licht: '#e9fbff', huegel: ['#3fb3c8', '#f2d59a', '#e3bd72'], ohneWolken: true,
    amHimmel: H => '<path d="M60 0 L110 0 L170 220 L120 220Z M220 0 L250 0 L300 220 L270 220Z" fill="#fff" opacity=".12"/>',   // Lichtstrahlen
    vorne: H => { let s = H.koralle(40, 200, 1, '#ff6b86') + H.koralle(110, 206, .8, '#ffb03c') + H.koralle(330, 202, 1.1, '#b38bff') + H.koralle(380, 208, .7, '#ff6b86'); [[90, 120, 4], [100, 96, 3], [260, 110, 5], [270, 80, 3], [360, 60, 4]].forEach(b => { s += H.blase(b[0], b[1], b[2]); }); return s; }
  }
});
