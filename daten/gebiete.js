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
    sturmdrache: { name: 'Sturmdrache', koerper: 'tropfen', farbe: '#5b6bd6', augen: 2, extra: 'flammen', akzent: '#7fe3ff', mund: 'zahn', boss: true }
  };
  W.GEBIETE = [
    { id: 'wiese', name: 'Zahlenwiese', im: 'in der Zahlenwiese', text: 'Rechnen und Zahlen', bereiche: ['zahlen'], monster: ['puenktchen', 'huepfling'], boss: 'rasenriese' },
    { id: 'wald', name: 'Formenwald', im: 'im Formenwald', text: 'Formen und Muster', bereiche: ['raum', 'muster'], monster: ['eckbert', 'moosmops'], boss: 'kantenkoenig' },
    { id: 'markt', name: 'Marktdorf', im: 'im Marktdorf', text: 'Geld, Uhr und Messen', bereiche: ['groessen', 'daten'], monster: ['muenzmaus', 'ticktack'], boss: 'waagenwurm' },
    { id: 'wolken', name: 'Wolkenburg', im: 'in der Wolkenburg', text: 'Knifflige Sachaufgaben', bereiche: ['sach', 'zahlen'], monster: ['nebelchen', 'blitzbert'], boss: 'sturmdrache' }
  ];
})(ZZ.welt);
