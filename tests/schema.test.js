/* Tests: Spielstand-Schema (kern/schema.js) – alte Stände werden sicher auf den aktuellen Aufbau gebracht.
   Neue Version im Schema → hier einen echten alten Stand als Beispiel ergänzen. */
(function () {
  'use strict';
  const { gruppe, test, gleich, wahr } = TEST;
  const S = ZZ.schema;
  const kopie = x => JSON.parse(JSON.stringify(x));

  // So sah ein Profil vor Einführung des Schemas aus (Version 1, Herbst 2026): ohne version, brille, muster, futter …
  const V1 = { id: 'palt', name: 'Mia', klasse: 2, avatar: { haut: '#f2c9a0' }, muenzen: 140, xp: 900,
    besitz: { hut: ['zauberhut', 'muetze', 'keiner', 'krone'], robe: ['#4d8bff'], zauber: ['#ffd23f'] },
    tiere: ['puenktchen'], begleiter: 'dino', gebiete: { wiese: { siege: 5, boss: true } },
    quest: { datum: '2026-10-01', geloest: 3, abgeholt: false }, stand: { 'plus-10': { stufe: 3, richtig: 20, falsch: 4 } }, modulWahl: {},
    statistik: { aufgaben: 24, richtig: 20 }, wesen: { knospi: { form: 1 } } };

  gruppe('Spielstand-Schema', () => {
    test('Version 1 → aktuell: alles ergänzt, nichts verloren', () => {
      const p = S.aktualisieren(kopie(V1));
      gleich(S.pruefen(p), []);
      gleich(p.version, S.VERSION);
      gleich([p.muenzen, p.xp, p.besitz.hut.length, p.stand['plus-10'].stufe, p.gebiete.wiese.boss], [140, 900, 4, 3, true]);
      gleich(p.besitz.brille, ['keine']); gleich(p.statistik.aufgaben, 24); gleich(p.statistik.siege, 0);
      gleich(p.wesen, { knospi: { form: 1 } }, 'Feld einer Erweiterung');
      gleich(p.begleiter, null, 'Begleiter ohne Haustier');
    });
    test('zweimal aktualisieren ändert nichts mehr', () => {
      const a = S.aktualisieren(kopie(V1)), b = S.aktualisieren(kopie(a));
      gleich(b, a);
    });
    test('kaputte Felder werden ersetzt, Name/Kennung nicht erfunden', () => {
      const p = S.aktualisieren(Object.assign(kopie(V1), { muenzen: -5, tiere: 'x', gebiete: null, statistik: 3 }));
      gleich([p.muenzen, p.tiere, p.gebiete, p.statistik.aufgaben], [0, [], {}, 0]);
      gleich(S.pruefen({ id: 'x', name: '  ' }).indexOf('name ist leer') >= 0, true);
    });
    test('Stand aus einer neueren App-Version wird nicht zurückgebaut', () => {
      const neu = Object.assign(kopie(V1), { version: S.VERSION + 5, zukunft: { a: 1 } });
      const p = S.aktualisieren(neu);
      gleich(p.version, S.VERSION + 5); gleich(p.zukunft, { a: 1 });
    });
    test('Schritte lückenlos bis zur aktuellen Version', () => {
      gleich(S.SCHRITTE.map(s => s.zu), Array.from({ length: S.VERSION - 1 }, (_, i) => i + 2));
      S.SCHRITTE.forEach(s => wahr(s.text && typeof s.fn === 'function', 'Schritt ' + s.zu));
    });
    test('Erweiterung kann kein vorhandenes Feld überschreiben', () => {
      let fehler = null; try { S.feld('muenzen', { typ: 'zahl' }); } catch (e) { fehler = e; }
      wahr(fehler, 'kein Fehler');
    });
  });
})();
