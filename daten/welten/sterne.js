/* Welt 8: Sternenturm – eine Datei pro Welt, siehe daten/welten/_basis.js */
ZZ.welt.anmelden({
  id: 'sterne', reihe: 80, name: 'Sternenturm', im: 'im Sternenturm', text: 'Alles gemischt – das große Finale', bereiche: ['zahlen', 'raum', 'muster', 'groessen', 'daten', 'sach'],
  hp: { normal: 11, boss: 22 },
  monster: {
    mondmotte: { name: 'Mondmotte', koerper: 'rund', farbe: '#c7c2ff', augen: 2, extra: 'ohren', mund: 'o' },
    kometix: { name: 'Kometix', koerper: 'tropfen', farbe: '#4d6bff', augen: 1, extra: 'antennen', akzent: '#fff06a', mund: 'grinsen' },
    sternenhueter: { name: 'Sternenhüter', koerper: 'zacken', farbe: '#3b2f9a', augen: 3, extra: 'hoerner', akzent: '#ffd23f', mund: 'zahn', boss: true }
  },
  szene: {
    himmel: ['#17124a', '#4b3a9a'], licht: '#fff8d0', huegel: ['#3a2f7a', '#2c2366', '#211a4f'], ohneWolken: true,
    amHimmel: H => { let s = ''; for (let i = 0; i < 26; i++) s += H.stern((i * 73) % 400, 8 + (i * 37) % 120, .8 + (i % 3) * .4, .5 + (i % 4) * .15); return s; },
    nachSonne: H => '<circle cx="328" cy="42" r="17" fill="#17124a" opacity=".85"/>',   // Mondsichel
    hinten: H => '<g transform="translate(90 150)"><rect x="-14" y="-90" width="28" height="90" fill="#5b4bc4"/><path d="M-20 -90 L0 -122 L20 -90Z" fill="#ffd23f"/><rect x="-5" y="-70" width="10" height="14" rx="5" fill="#fff3a6"/><rect x="-5" y="-38" width="10" height="14" rx="5" fill="#fff3a6"/><path d="M-18 0 V-8 H18 V0Z" fill="#4337a0"/></g>'
  }
});
