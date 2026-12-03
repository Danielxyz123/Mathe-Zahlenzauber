/* =====================================================================
   ZAHLENZAUBER – Welten (Gebiete der Karte): Anmeldung
   Jede Welt ist EINE Datei in daten/welten/ und meldet sich mit ZZ.welt.anmelden({...}) an.
   Neue Welt = neue Datei + eine Zeile in index.html (nach den anderen Welten). Sonst nichts.

   ZZ.welt.anmelden({
     id: 'wiese',                 eindeutig, nie mehr ändern (Spielstand hängt daran: P.gebiete[id])
     reihe: 10,                   Reihenfolge auf der Karte (Lücken lassen, z. B. 10, 20 …)
     name, im, text,              „Zahlenwiese“, „in der Zahlenwiese“, Untertitel auf der Karte
     bereiche: ['zahlen'],        Lernbereiche (ZZ.BEREICHE), aus denen die Aufgaben kommen
     hp: { normal: 6, boss: 12 }, Lebenspunkte der Monster (= richtige Antworten bis zum Sieg)
     monster: { id: {...}, … },   2+ Monster und genau ein Boss (boss: true), Aussehen siehe grafik/kunst.js
     wesen: ['knospi'],           optional: Zauberwesen, die hier auftauchen können (daten/wesen.js)
     szene: { himmel: [oben, unten], licht, huegel: [hinten, mitte, vorne], ohneWolken, ohneSonne,
              amHimmel, nachSonne, oben, hinten, vorne }   Deko-Ebenen: H => SVG-Text, H = Zeichenhelfer
   })
   Danach gibt es wie gehabt ZZ.welt.GEBIETE (sortiert) und ZZ.welt.MONSTER.
   Fehlerhafte Welten werden nicht angemeldet, sondern in ZZ.welt.fehler gesammelt (Tests prüfen das).
   ===================================================================== */
ZZ.welt = ZZ.welt || {};
(function (W) {
  'use strict';
  W.MONSTER = W.MONSTER || {};
  W.GEBIETE = W.GEBIETE || [];
  W.fehler = W.fehler || [];
  const PFLICHT = ['id', 'reihe', 'name', 'im', 'text', 'bereiche', 'hp', 'monster', 'szene'];

  function anmelden(def) {
    const wer = 'Welt „' + (def && def.id) + '“';
    const fehlt = PFLICHT.filter(k => !def || def[k] === undefined);
    if (fehlt.length) { W.fehler.push(wer + ': fehlt ' + fehlt.join(', ')); return null; }
    if (W.GEBIETE.some(g => g.id === def.id)) { W.fehler.push(wer + ': id doppelt'); return null; }
    const ids = Object.keys(def.monster), bosse = ids.filter(id => def.monster[id].boss), normale = ids.filter(id => !def.monster[id].boss);
    if (bosse.length !== 1 || normale.length < 1) { W.fehler.push(wer + ': braucht genau einen Boss und mindestens ein Monster'); return null; }
    const doppelt = ids.filter(id => W.MONSTER[id]);
    if (doppelt.length) { W.fehler.push(wer + ': Monster schon vergeben: ' + doppelt.join(', ')); return null; }
    if (!(def.hp.normal > 0 && def.hp.boss > 0)) { W.fehler.push(wer + ': hp.normal und hp.boss müssen Zahlen sein'); return null; }

    ids.forEach(id => { W.MONSTER[id] = def.monster[id]; });
    if (ZZ.kunst && ZZ.kunst.szeneAnmelden) ZZ.kunst.szeneAnmelden(def.id, def.szene);
    // Form wie früher (Spielcode nutzt g.monster als Liste und g.boss als Kennung)
    const g = { id: def.id, reihe: def.reihe, name: def.name, im: def.im, text: def.text, bereiche: def.bereiche.slice(),
      monster: normale, boss: bosse[0], hp: { normal: def.hp.normal, boss: def.hp.boss }, wesen: (def.wesen || []).slice() };
    W.GEBIETE.push(g);
    W.GEBIETE.sort((a, b) => a.reihe - b.reihe);            // in place: andere Dateien halten dieselbe Liste
    return g;
  }

  W.anmelden = anmelden;
  W.gebietVon = id => W.GEBIETE.filter(g => g.id === id)[0] || null;
})(ZZ.welt);
