/* =====================================================================
   ZAHLENZAUBER – Laden: Artikel, Preise, Aussehen
   ===================================================================== */
ZZ.welt = ZZ.welt || {};
(function (W) {
  W.SHOP = {
    hut: [
      { id: 'zauberhut', name: 'Zauberhut', preis: 0 }, { id: 'muetze', name: 'Bommelmütze', preis: 0 }, { id: 'keiner', name: 'Ohne', preis: 0 },
      { id: 'blumen', name: 'Blumenkranz', preis: 20 }, { id: 'pirat', name: 'Piratenhut', preis: 30 }, { id: 'hasen', name: 'Hasenohren', preis: 35 }, { id: 'helm', name: 'Ritterhelm', preis: 40 },
      { id: 'magierhut', name: 'Magierhut', preis: 50, rang: 3 }, { id: 'krone', name: 'Krone', preis: 60 }, { id: 'sternenkrone', name: 'Sternenkrone', preis: 100, rang: 5 }
    ],
    brille: [
      { id: 'keine', name: 'Ohne', preis: 0 }, { id: 'rund', name: 'Runde Brille', preis: 15 }, { id: 'sonne', name: 'Sonnenbrille', preis: 25 },
      { id: 'herz', name: 'Herzbrille', preis: 30 }, { id: 'stern', name: 'Sternbrille', preis: 40, rang: 2 }
    ],
    muster: [
      { id: 'keins', name: 'Einfarbig', preis: 0 }, { id: 'punkte', name: 'Punkte', preis: 20 }, { id: 'sterne', name: 'Sterne', preis: 35 },
      { id: 'blitze', name: 'Blitze', preis: 35 }, { id: 'galaxie', name: 'Galaxie', preis: 70, rang: 4 }
    ],
    robe: [
      { id: '#4d8bff', name: 'Blau', preis: 0 }, { id: '#ff5d73', name: 'Rot', preis: 0 }, { id: '#3fae6a', name: 'Grün', preis: 15 },
      { id: '#8e5bea', name: 'Lila', preis: 15 }, { id: '#ff8fc7', name: 'Rosa', preis: 15 }, { id: '#1fb5b0', name: 'Türkis', preis: 20 }, { id: '#2b2b3a', name: 'Nachtschwarz', preis: 25 }, { id: '#e3a92b', name: 'Gold', preis: 40 }
    ],
    zauber: [
      { id: '#ffd23f', name: 'Funken', preis: 0 }, { id: '#ff7a2f', name: 'Feuer', preis: 20 }, { id: '#7fe3ff', name: 'Eis', preis: 20 },
      { id: '#ff8fc7', name: 'Blüten', preis: 25 }, { id: '#b6ff3f', name: 'Blitz', preis: 30 }, { id: '#ffffff', name: 'Sternenlicht', preis: 50, rang: 3 }
    ]
  };
  W.HAUT = ['#f9dcc4', '#f2c9a0', '#d9a066', '#a8714a', '#6e4428'];
  W.HAAR = ['#2b1d14', '#6b3e1f', '#c8772e', '#f2d16b', '#d94b2b', '#8e5bea'];
  W.FRISUR = [['kurz', 'Kurz'], ['lang', 'Lang'], ['zoepfe', 'Zöpfe'], ['locken', 'Locken']];

  W.STANDARD = { brille: 'keine', muster: 'keins' };
})(ZZ.welt);
