/* =====================================================================
   ZAHLENZAUBER – Gebiete und Monster der Karte
   ===================================================================== */
ZZ.welt = ZZ.welt || {};
(function (W) {
  W.MONSTER = {
    puenktchen: { name: 'Pünktchen', koerper: 'blob', farbe: '#8fdc6a', augen: 2, extra: 'keine', mund: 'grinsen' },
    huepfling:  { name: 'Hüpfling', koerper: 'rund', farbe: '#ffd96a', augen: 2, extra: 'ohren', mund: 'o' },
    rasenriese: { name: 'Rasenriese', koerper: 'zacken', farbe: '#3f9d5a', augen: 1, extra: 'hoerner', mund: 'zahn', boss: true },
    eckbert:    { name: 'Eckbert', koerper: 'zacken', farbe: '#b07cff', augen: 2, extra: 'keine', mund: 'zahn' },
    moosmops:   { name: 'Moosmops', koerper: 'rund', farbe: '#46c1a8', augen: 3, extra: 'blatt', mund: 'grinsen' },
    kantenkoenig: { name: 'Kantenkönig', koerper: 'zacken', farbe: '#6a4bd1', augen: 3, extra: 'hoerner', mund: 'zahn', boss: true },
    muenzmaus:  { name: 'Münzmaus', koerper: 'rund', farbe: '#f2b84b', augen: 2, extra: 'ohren', mund: 'grinsen' },
    ticktack:   { name: 'Ticktack', koerper: 'tropfen', farbe: '#5aa9ff', augen: 1, extra: 'antennen', akzent: '#ff5d73', mund: 'o' },
    waagenwurm: { name: 'Waagenwurm', koerper: 'blob', farbe: '#e0743a', augen: 3, extra: 'antennen', akzent: '#ffd23f', mund: 'zahn', boss: true },
    nebelchen:  { name: 'Nebelchen', koerper: 'blob', farbe: '#cfe0ff', augen: 2, extra: 'keine', mund: 'o' },
    blitzbert:  { name: 'Blitzbert', koerper: 'zacken', farbe: '#fff06a', augen: 2, extra: 'antennen', akzent: '#4d8bff', mund: 'grinsen' },
    sturmdrache: { name: 'Sturmdrache', koerper: 'tropfen', farbe: '#5b6bd6', augen: 2, extra: 'flammen', akzent: '#7fe3ff', mund: 'zahn', boss: true },
    // Erweiterung Dezember 2026: Welten 5–8
    glitzerling: { name: 'Glitzerling', koerper: 'rund', farbe: '#8fe3ff', augen: 2, extra: 'antennen', akzent: '#e0a8ff', mund: 'grinsen' },
    steinbeisser: { name: 'Steinbeißer', koerper: 'zacken', farbe: '#9a8fb5', augen: 3, extra: 'hoerner', mund: 'zahn' },
    kristallkoloss: { name: 'Kristallkoloss', koerper: 'zacken', farbe: '#4fc3de', augen: 1, extra: 'hoerner', akzent: '#ffffff', mund: 'zahn', boss: true },
    blubberfisch: { name: 'Blubberfisch', koerper: 'tropfen', farbe: '#ff9a76', augen: 2, extra: 'keine', mund: 'o' },
    seesternchen: { name: 'Seesternchen', koerper: 'blob', farbe: '#ffcf4d', augen: 3, extra: 'antennen', akzent: '#ff6b86', mund: 'grinsen' },
    tintenkraken: { name: 'Tintenkraken', koerper: 'blob', farbe: '#8e5bea', augen: 2, extra: 'antennen', akzent: '#ff8fc7', mund: 'zahn', boss: true },
    funkenfloh:  { name: 'Funkenfloh', koerper: 'rund', farbe: '#ff8a3d', augen: 2, extra: 'flammen', akzent: '#ffd23f', mund: 'grinsen' },
    lavalurch:   { name: 'Lavalurch', koerper: 'blob', farbe: '#d9583b', augen: 2, extra: 'hoerner', mund: 'o' },
    magmadrache: { name: 'Magmadrache', koerper: 'tropfen', farbe: '#b8322f', augen: 2, extra: 'flammen', akzent: '#ffb03c', mund: 'zahn', boss: true },
    mondmotte:   { name: 'Mondmotte', koerper: 'rund', farbe: '#c7c2ff', augen: 2, extra: 'ohren', mund: 'o' },
    kometix:     { name: 'Kometix', koerper: 'tropfen', farbe: '#4d6bff', augen: 1, extra: 'antennen', akzent: '#fff06a', mund: 'grinsen' },
    sternenhueter: { name: 'Sternenhüter', koerper: 'zacken', farbe: '#3b2f9a', augen: 3, extra: 'hoerner', akzent: '#ffd23f', mund: 'zahn', boss: true }
  };
  W.GEBIETE = [
    { id: 'wiese', name: 'Zahlenwiese', im: 'in der Zahlenwiese', text: 'Rechnen und Zahlen', bereiche: ['zahlen'], monster: ['puenktchen', 'huepfling'], boss: 'rasenriese' },
    { id: 'wald', name: 'Formenwald', im: 'im Formenwald', text: 'Formen und Muster', bereiche: ['raum', 'muster'], monster: ['eckbert', 'moosmops'], boss: 'kantenkoenig' },
    { id: 'markt', name: 'Marktdorf', im: 'im Marktdorf', text: 'Geld, Uhr und Messen', bereiche: ['groessen', 'daten'], monster: ['muenzmaus', 'ticktack'], boss: 'waagenwurm' },
    { id: 'wolken', name: 'Wolkenburg', im: 'in der Wolkenburg', text: 'Knifflige Sachaufgaben', bereiche: ['sach', 'zahlen'], monster: ['nebelchen', 'blitzbert'], boss: 'sturmdrache' },
    // Welten 5–8: dieselben Lernbereiche neu gemischt, die Monster halten mehr aus (kern/balance.js)
    { id: 'hoehle', name: 'Kristallhöhle', im: 'in der Kristallhöhle', text: 'Muster und Zahlenrätsel', bereiche: ['muster', 'zahlen'], monster: ['glitzerling', 'steinbeisser'], boss: 'kristallkoloss' },
    { id: 'riff', name: 'Korallenriff', im: 'im Korallenriff', text: 'Messen, Zeit und Daten', bereiche: ['groessen', 'daten'], monster: ['blubberfisch', 'seesternchen'], boss: 'tintenkraken' },
    { id: 'vulkan', name: 'Feuerberg', im: 'am Feuerberg', text: 'Rechnen und Formen', bereiche: ['zahlen', 'raum'], monster: ['funkenfloh', 'lavalurch'], boss: 'magmadrache' },
    { id: 'sterne', name: 'Sternenturm', im: 'im Sternenturm', text: 'Alles gemischt – das große Finale', bereiche: ['zahlen', 'raum', 'muster', 'groessen', 'daten', 'sach'], monster: ['mondmotte', 'kometix'], boss: 'sternenhueter' }
  ];
})(ZZ.welt);
