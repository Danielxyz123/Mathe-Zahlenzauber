/* Welt 7: Feuerberg – eine Datei pro Welt, siehe daten/welten/_basis.js */
ZZ.welt.anmelden({
  id: 'vulkan', reihe: 70, name: 'Feuerberg', im: 'am Feuerberg', text: 'Rechnen und Formen', bereiche: ['zahlen', 'raum'],
  hp: { normal: 10, boss: 20 },
  monster: {
    funkenfloh: { name: 'Funkenfloh', koerper: 'rund', farbe: '#ff8a3d', augen: 2, extra: 'flammen', akzent: '#ffd23f', mund: 'grinsen' },
    lavalurch: { name: 'Lavalurch', koerper: 'blob', farbe: '#d9583b', augen: 2, extra: 'hoerner', mund: 'o' },
    magmadrache: { name: 'Magmadrache', koerper: 'tropfen', farbe: '#b8322f', augen: 2, extra: 'flammen', akzent: '#ffb03c', mund: 'zahn', boss: true }
  },
  szene: {
    himmel: ['#ff7a45', '#ffd28a'], licht: '#fff0b0', huegel: ['#8a4a3a', '#6b3529', '#4f251d'],
    oben: H => '<path d="M150 150 L205 62 Q215 54 228 62 L290 150Z" fill="#6b3529"/><path d="M205 62 Q215 54 228 62 L222 80 Q216 90 212 78Z" fill="#ff6a2a"/><path d="M214 70 Q206 100 196 120 M220 72 Q230 104 244 126" stroke="#ff8a3d" stroke-width="4" fill="none" stroke-linecap="round"/>' + H.wolke(216, 40, .9, .45) + H.wolke(236, 22, .7, .35),
    vorne: H => '<path d="M0 214 Q60 206 120 212 T240 208 T400 212" stroke="#ff8a3d" stroke-width="3" fill="none" opacity=".8"/>'
  }
});
