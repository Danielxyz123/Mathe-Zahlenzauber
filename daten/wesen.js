/* =====================================================================
   ZAHLENZAUBER – Zauberwesen (eigene Sammelwesen mit 3 Formen)
   Jede Linie hat 3 Formen: namen, farben und teile je Form.
   teile: ohren (spitz|lang|rund|fuehler|hoerner|flossen|blatt|federn|keine),
          schwanz (flamme|buschig|fisch|blatt|stachel|feder|keiner),
          extras (fluegel|panzer|stacheln|maehne|kristalle|muschel|krone|flecken|streifen|wolke|funken|schnecke)
   gebiete: wo das Wesen nach einem Sieg auftauchen kann. selten: taucht seltener auf.
   Neues Wesen: einfach unten anhängen – Zeichnung, Sammelbuch und Fundorte passen sich an.
   ===================================================================== */
ZZ.welt = ZZ.welt || {};
(function (W) {
  W.ELEMENTE = {
    feuer:   { name: 'Feuer',   farbe: '#ff6b2c', zeichen: '🔥' },
    wasser:  { name: 'Wasser',  farbe: '#2f8cff', zeichen: '💧' },
    pflanze: { name: 'Pflanze', farbe: '#3fae4a', zeichen: '🍃' },
    blitz:   { name: 'Blitz',   farbe: '#e0a800', zeichen: '⚡' },
    luft:    { name: 'Luft',    farbe: '#5aa9e6', zeichen: '🌀' },
    stein:   { name: 'Stein',   farbe: '#8a7f99', zeichen: '🪨' },
    stern:   { name: 'Stern',   farbe: '#9b6bff', zeichen: '⭐' }
  };

  const T = (ohren, schwanz, extras) => ({ ohren, schwanz, extras: extras || [] });

  W.WESEN = [
    { id: 'fuenkchen', element: 'feuer', start: true, gebiete: ['markt', 'vulkan'],
      namen: ['Fünkchen', 'Flammfuchs', 'Lodernix'],
      text: 'Ein kleiner Feuerfuchs, dessen Schwanz wie eine Kerze flackert.',
      farben: [{ f: '#ff9a4d', b: '#ffe6c4', a: '#ffd23f' }, { f: '#ff7a33', b: '#ffe0b8', a: '#ffd23f' }, { f: '#e8522a', b: '#ffd9a8', a: '#ffe14a' }],
      teile: [T('spitz', 'flamme'), T('spitz', 'flamme', ['flecken']), T('spitz', 'flamme', ['maehne', 'funken'])] },

    { id: 'glimmer', element: 'feuer', gebiete: ['markt', 'wald', 'vulkan'],
      namen: ['Glimmer', 'Glutpanzer', 'Vulkanox'],
      text: 'Trägt warme Glutsteine auf dem Rücken und schnurrt wie ein Ofen.',
      farben: [{ f: '#8d6e66', b: '#ffcf9e', a: '#ff7a33' }, { f: '#76574f', b: '#ffc58a', a: '#ff5a1f' }, { f: '#5a3f3a', b: '#ffb870', a: '#ff4a12' }],
      teile: [T('rund', 'stachel'), T('rund', 'stachel', ['panzer']), T('hoerner', 'stachel', ['panzer', 'funken'])] },

    { id: 'troepfli', element: 'wasser', start: true, gebiete: ['wolken', 'riff'],
      namen: ['Tröpfli', 'Wellmolch', 'Flutdrache'],
      text: 'Ein fröhlicher Wassermolch, der am liebsten in Pfützen springt.',
      farben: [{ f: '#6cc0ff', b: '#e3f6ff', a: '#2f7ee8' }, { f: '#4aa8f5', b: '#dcf2ff', a: '#1f66d1' }, { f: '#2f86e0', b: '#d4eeff', a: '#7fe3ff' }],
      teile: [T('flossen', 'fisch'), T('flossen', 'fisch', ['streifen']), T('hoerner', 'fisch', ['stacheln', 'fluegel'])] },

    { id: 'blubbi', element: 'wasser', gebiete: ['wolken', 'wiese', 'riff'],
      namen: ['Blubbi', 'Perlkrabbe', 'Muschelritter'],
      text: 'Pustet glitzernde Seifenblasen und sammelt Perlen.',
      farben: [{ f: '#ff9fb4', b: '#ffe6ec', a: '#7fd8ff' }, { f: '#ff8099', b: '#ffdbe3', a: '#5cc8ff' }, { f: '#e8607e', b: '#ffd0db', a: '#ffe14a' }],
      teile: [T('fuehler', 'keiner'), T('fuehler', 'keiner', ['muschel']), T('fuehler', 'keiner', ['muschel', 'krone'])] },

    { id: 'knospi', element: 'pflanze', start: true, gebiete: ['wiese'],
      namen: ['Knospi', 'Blätterhase', 'Waldwächter'],
      text: 'Auf seinem Kopf wächst eine Knospe, die bei Sonne aufblüht.',
      farben: [{ f: '#8fdc6a', b: '#f0ffd9', a: '#ff8fc7' }, { f: '#6cc94f', b: '#e8ffd0', a: '#ff6fb4' }, { f: '#4caf50', b: '#e0fbc8', a: '#ffd23f' }],
      teile: [T('blatt', 'blatt'), T('lang', 'blatt', ['flecken']), T('lang', 'blatt', ['maehne', 'krone'])] },

    { id: 'moosling', element: 'pflanze', gebiete: ['wald', 'hoehle'],
      namen: ['Moosling', 'Rankenschnecke', 'Blütenpanzer'],
      text: 'Kriecht gemütlich durch den Wald und lässt Blumen hinter sich wachsen.',
      farben: [{ f: '#cde86a', b: '#fbffe0', a: '#4caf50' }, { f: '#b5dc4a', b: '#f6ffd2', a: '#3a9a40' }, { f: '#9acb3a', b: '#efffc4', a: '#ff8fc7' }],
      teile: [T('fuehler', 'keiner', ['schnecke']), T('fuehler', 'keiner', ['schnecke', 'flecken']), T('fuehler', 'keiner', ['schnecke', 'krone'])] },

    { id: 'bitzel', element: 'blitz', gebiete: ['markt', 'wolken', 'sterne'],
      namen: ['Bitzel', 'Blitzwiesel', 'Donnerwiesel'],
      text: 'Ein flinkes Wiesel, dessen Fell vor Energie knistert.',
      farben: [{ f: '#8c9cff', b: '#ebeeff', a: '#ffe14a' }, { f: '#7183ff', b: '#e3e7ff', a: '#ffd23f' }, { f: '#5a68e8', b: '#dde1ff', a: '#ffe14a' }],
      teile: [T('spitz', 'buschig'), T('spitz', 'buschig', ['streifen']), T('spitz', 'buschig', ['maehne', 'funken'])] },

    { id: 'summsi', element: 'blitz', gebiete: ['wiese', 'markt'],
      namen: ['Summsi', 'Stromhummel', 'Gewitterkönigin'],
      text: 'Summt so schnell, dass kleine Funken um sie herumtanzen.',
      farben: [{ f: '#ffd84a', b: '#fff6c2', a: '#3b2a8a' }, { f: '#ffc93c', b: '#fff1b0', a: '#2b1d6b' }, { f: '#ffb820', b: '#ffeaa0', a: '#7fe3ff' }],
      teile: [T('fuehler', 'stachel', ['fluegel']), T('fuehler', 'stachel', ['fluegel', 'streifen']), T('fuehler', 'stachel', ['fluegel', 'streifen', 'krone'])] },

    { id: 'flaumi', element: 'luft', gebiete: ['wiese', 'wolken'],
      namen: ['Flaumi', 'Wolkenpiep', 'Sturmfalke'],
      text: 'Ein Federknäuel, das sich vom Wind tragen lässt.',
      farben: [{ f: '#bfe6ff', b: '#ffffff', a: '#5b8bd6' }, { f: '#9fd6ff', b: '#ffffff', a: '#3f72c9' }, { f: '#78bdf0', b: '#f4fbff', a: '#ffd23f' }],
      teile: [T('federn', 'feder'), T('federn', 'feder', ['fluegel']), T('federn', 'feder', ['fluegel', 'funken'])] },

    { id: 'wuschel', element: 'luft', gebiete: ['wolken', 'wiese'],
      namen: ['Wuschel', 'Wolkenschaf', 'Gewitterwidder'],
      text: 'Sein Fell ist so weich wie eine Wolke – und manchmal regnet es daraus.',
      farben: [{ f: '#ece8ff', b: '#ffffff', a: '#8e7cff' }, { f: '#ddd6ff', b: '#ffffff', a: '#7563f0' }, { f: '#c9bfff', b: '#f7f5ff', a: '#ffd23f' }],
      teile: [T('rund', 'keiner', ['wolke']), T('hoerner', 'keiner', ['wolke']), T('hoerner', 'keiner', ['wolke', 'funken'])] },

    { id: 'kiesel', element: 'stein', gebiete: ['wald', 'wiese', 'hoehle', 'vulkan'],
      namen: ['Kiesel', 'Felsigel', 'Kristallberg'],
      text: 'Rollt sich bei Gefahr zu einer harten Kugel zusammen.',
      farben: [{ f: '#b3abc4', b: '#ebe7f2', a: '#8a7f99' }, { f: '#9d94b0', b: '#e4dfee', a: '#6e6380' }, { f: '#857b99', b: '#ddd7ea', a: '#7fe3ff' }],
      teile: [T('rund', 'keiner'), T('rund', 'keiner', ['stacheln']), T('rund', 'keiner', ['stacheln', 'kristalle'])] },

    { id: 'sternchen', element: 'stern', selten: true, gebiete: ['wolken', 'sterne'],
      namen: ['Sternchen', 'Mondkatze', 'Kometenlöwe'],
      text: 'Ganz selten! Fällt in klaren Nächten vom Himmel und leuchtet sanft.',
      farben: [{ f: '#fff0b8', b: '#fffbef', a: '#b38bff' }, { f: '#ffe48a', b: '#fff8e0', a: '#9b6bff' }, { f: '#ffd86a', b: '#fff4d6', a: '#7fe3ff' }],
      teile: [T('spitz', 'buschig', ['funken']), T('spitz', 'buschig', ['funken', 'flecken']), T('spitz', 'buschig', ['maehne', 'krone', 'funken'])] }
  ];
  // Welten können eigene Fundorte mitbringen (daten/welten/*.js, wesen: [...])
  (W.GEBIETE || []).forEach(g => (g.wesen || []).forEach(id => {
    const w = W.WESEN.filter(x => x.id === id)[0];
    if (w && w.gebiete.indexOf(g.id) < 0) w.gebiete.push(g.id);
  }));
})(ZZ.welt);
