/* =====================================================================
   ZAHLENZAUBER – Abzeichen
   ===================================================================== */
ZZ.welt = ZZ.welt || {};
(function (W) {
  const GEBIETE = W.GEBIETE;
  const tageInFolge = S => ZZ.spiel.tageInFolge(S);
  const meister = (P, mo) => ZZ.spiel.meister(P, mo);

  /* Abzeichen: geben einmalig Münzen */
  W.ABZEICHEN = [
    { id: 'a10', name: 'Erste Schritte', text: 'Löse 10 Aufgaben', z: '10', farbe: '#5b8cff', m: 5, ok: S => S.aufgaben >= 10 },
    { id: 'a100', name: 'Fleißig', text: 'Löse 100 Aufgaben', z: '100', farbe: '#5b8cff', m: 20, ok: S => S.aufgaben >= 100 },
    { id: 'a500', name: 'Rechenmeister', text: 'Löse 500 Aufgaben', z: '500', farbe: '#3a5fd9', m: 50, ok: S => S.aufgaben >= 500 },
    { id: 'a1000', name: 'Zahlenlegende', text: 'Löse 1000 Aufgaben', z: '1000', farbe: '#2a43a8', m: 100, ok: S => S.aufgaben >= 1000 },
    { id: 's10', name: 'Heiße Serie', text: '10 richtige Antworten hintereinander', z: '10', farbe: '#ff8a3d', m: 15, ok: S => S.besteSerie >= 10 },
    { id: 's25', name: 'Unaufhaltsam', text: '25 richtige Antworten hintereinander', z: '25', farbe: '#ff5c7a', m: 40, ok: S => S.besteSerie >= 25 },
    { id: 'p1', name: 'Blitzsauber', text: 'Gewinne einen Kampf ohne Fehler', z: '✓', farbe: '#34c77b', m: 10, ok: S => S.perfekt >= 1 },
    { id: 'p10', name: 'Fehlerfrei-Profi', text: 'Gewinne 10 Kämpfe ohne Fehler', z: '10', farbe: '#22a462', m: 40, ok: S => S.perfekt >= 10 },
    { id: 'm10', name: 'Monsterjäger', text: 'Besiege 10 Monster', z: '10', farbe: '#8e5bea', m: 15, ok: S => S.siege >= 10 },
    { id: 'm50', name: 'Monsterprofi', text: 'Besiege 50 Monster', z: '50', farbe: '#6a3fd0', m: 50, ok: S => S.siege >= 50 },
    { id: 'b1', name: 'Bossbezwinger', text: 'Besiege deinen ersten Boss', z: 'B', farbe: '#ff5c7a', m: 20, ok: S => S.bosse >= 1 },
    { id: 'b4', name: 'Befreier', text: 'Befreie die ersten vier Gebiete', z: '4', farbe: '#e93d5f', m: 80, ok: (S, P) => GEBIETE.slice(0, 4).every(g => (P.gebiete[g.id] || {}).boss) },
    { id: 'b8', name: 'Sternenmeister', text: 'Befreie alle ' + GEBIETE.length + ' Gebiete', z: String(GEBIETE.length), farbe: '#3b2f9a', m: 150, ok: (S, P) => GEBIETE.every(g => (P.gebiete[g.id] || {}).boss) },
    { id: 't5', name: 'Monsterforscher', text: '5 Monster im Album', z: '5', farbe: '#1fb5b0', m: 20, ok: (S, P) => P.tiere.length >= 5 },
    { id: 't12', name: 'Monsterkenner', text: '12 Monster im Album', z: '12', farbe: '#148c88', m: 80, ok: (S, P) => P.tiere.length >= 12 },
    { id: 'tAlle', name: 'Monsterlexikon', text: 'Alle ' + Object.keys(W.MONSTER).length + ' Monster der Welten im Album', z: '★', farbe: '#0f6b68', m: 150, ok: (S, P) => Object.keys(W.MONSTER).every(id => P.tiere.indexOf(id) >= 0) },
    { id: 'e1', name: 'Willkommen, Baby!', text: 'Ein Ei schlüpft oder ein Tierbaby wird geboren', z: '1', farbe: '#ff9a3d', m: 10, ok: (S, P) => Object.values(P.haustiere).some(t => ZZ.tiere.stufe(t.xp) >= 1) },
    { id: 'e3', name: 'Tierfamilie', text: 'Habe 3 verschiedene Tiere', z: '3', farbe: '#ff8a3d', m: 30, ok: (S, P) => Object.keys(P.haustiere).length >= 3 },
    { id: 'e4', name: 'Großgezogen', text: 'Ein Tier wird erwachsen', z: 'E', farbe: '#e36a1f', m: 40, ok: (S, P) => Object.values(P.haustiere).some(t => ZZ.tiere.stufe(t.xp) >= 4) },
    { id: 'e6', name: 'Magischer Freund', text: 'Ein Tier wird magisch', z: '★', farbe: '#b38bff', m: 100, ok: (S, P) => Object.values(P.haustiere).some(t => ZZ.tiere.stufe(t.xp) >= 6) },
    { id: 'd3', name: 'Dranbleiber', text: 'Spiele an 3 Tagen hintereinander', z: '3', farbe: '#f2a900', m: 20, ok: S => tageInFolge(S) >= 3 },
    { id: 'd7', name: 'Wochenheld', text: 'Spiele an 7 Tagen hintereinander', z: '7', farbe: '#c98a00', m: 60, ok: S => tageInFolge(S) >= 7 }
  ];
  Object.keys(ZZ.BEREICHE).forEach(b => W.ABZEICHEN.push({
    id: 'meister-' + b, name: 'Meister: ' + ZZ.BEREICHE[b].kurz, text: 'Höchste Stufe in einem Modul aus „' + ZZ.BEREICHE[b].name + '“ mit 80 % richtig',
    z: '★', farbe: '#8e5bea', m: 30, ok: (S, P) => ZZ.module.some(mo => mo.bereich === b && meister(P, mo))
  }));

})(ZZ.welt);
