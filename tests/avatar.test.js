/* Tests: Aussehen des Kindes (grafik/avatar.js, grafik/avatar-editor.js) */
(function () {
  'use strict';
  const { gruppe, test, gleich, wahr, falsch } = TEST;
  const X = () => ZZ.aussehen;
  const sauber = (s, wo) => { wahr(/^<svg[\s\S]*<\/svg>$/.test(s), wo + ': kein SVG'); falsch(/undefined|NaN|\[object/.test(s), wo + ': kaputte Werte'); };

  gruppe('Avatar', () => {
    test('jede Frisur, jeder Mund, jeder Haarschmuck wird sauber gezeichnet (Mädchen und Junge)', () => {
      ['maedchen', 'junge'].forEach(typ => {
        X().frisuren.forEach(f => sauber(ZZ.kunst.avatar({ typ, frisur: f }), typ + '/' + f));
        X().MUND.forEach(m => sauber(ZZ.kunst.avatar({ typ, mund: m[0] }), typ + '/' + m[0]));
        X().SCHMUCK.forEach(m => sauber(ZZ.kunst.avatar({ typ, schmuck: m[0], sommersprossen: true }), typ + '/' + m[0]));
      });
    });
    test('alter Avatar ohne neue Felder wird gezeichnet', () => {
      sauber(ZZ.kunst.avatar({ haut: '#f2c9a0', haar: '#6b3e1f', frisur: 'zoepfe', robe: '#4d8bff', hut: 'zauberhut' }), 'alt');
      sauber(ZZ.kunst.avatar({}), 'leer');
      sauber(ZZ.kunst.avatar({ frisur: 'gibtsnicht', mund: 'gibtsnicht', schmuck: 'gibtsnicht' }), 'unbekannt');
    });
    test('Mädchen oder Junge: bei alten Avataren aus der Frisur geschlossen', () => {
      gleich(X().typVon({ frisur: 'lang' }), 'maedchen');
      gleich(X().typVon({ frisur: 'kurz' }), 'junge');
      gleich(X().typVon({ frisur: 'lang', typ: 'junge' }), 'junge', 'Angabe geht vor');
    });
    test('Frisuren: passende zuerst, aber alle für alle wählbar', () => {
      const m = X().frisurenFuer('maedchen'), j = X().frisurenFuer('junge');
      gleich(m.length, X().frisuren.length); gleich(j.length, X().frisuren.length);
      gleich(X().FRISUREN[m[0]].fuer, 'maedchen'); gleich(X().FRISUREN[j[0]].fuer, 'junge');
    });
    test('nur Mädchen haben Wimpern', () => {
      const zaehl = typ => (ZZ.kunst.avatar({ typ }).match(/l(-?2\.4) -2 M/g) || []).length;
      wahr(zaehl('maedchen') === 2 && zaehl('junge') === 0, 'Wimpern: ' + zaehl('maedchen') + '/' + zaehl('junge'));
    });
    test('Editor: Wahl ändert den Avatar, Wechsel zu Mädchen schlägt passende Frisur vor', () => {
      const ziel = document.createElement('div'), a = { frisur: 'kurz', robe: '#ff5d73' };
      let geaendert = 0;
      document.body.appendChild(ziel);
      try {
        ZZ.avatarEditor(ziel, a, { roben: ['#4d8bff', '#ff5d73'], aenderung: () => geaendert++ });
        gleich(a.typ, 'junge'); wahr(ziel.querySelector('.ae-vorschau svg'), 'keine Vorschau');
        const knopf = name => [].filter.call(ziel.querySelectorAll('.ae-wahl'), b => b.getAttribute('aria-label') === name)[0];
        knopf('Ich bin …: ein Mädchen').click();
        gleich(a.typ, 'maedchen'); gleich(X().FRISUREN[a.frisur].fuer, 'maedchen');
        knopf('Mund: Zahnlücke').click(); gleich(a.mund, 'zahnluecke');
        knopf('Sommersprossen: Mit').click(); gleich(a.sommersprossen, true);
        wahr(knopf('Umhang: Umhang'), 'Umhang-Auswahl fehlt');
        gleich(geaendert, 3);
        gleich(ziel.querySelectorAll('.ae-wahl.an').length, ziel.querySelectorAll('.ae-gruppe').length, 'je Gruppe genau eine Wahl markiert');
      } finally { ziel.remove(); }
    });
  });
})();
