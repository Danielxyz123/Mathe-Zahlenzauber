/* Tests: Welten (daten/welten/*.js) – Anmeldung, Monster, Lebenspunkte, Landschaften */
(function () {
  'use strict';
  const { gruppe, test, gleich, wahr, falsch } = TEST;
  const W = ZZ.welt;

  gruppe('Welten', () => {
    test('alle Welten ohne Fehler angemeldet', () => { gleich(W.fehler, []); wahr(W.GEBIETE.length >= 8, 'nur ' + W.GEBIETE.length); });
    test('Reihenfolge eindeutig und sortiert', () => {
      const r = W.GEBIETE.map(g => g.reihe);
      gleich(r.slice().sort((a, b) => a - b), r); gleich(new Set(r).size, r.length, 'doppelte reihe');
    });
    test('jede Welt: Monster und Boss vorhanden, Bereiche gültig', () => {
      W.GEBIETE.forEach(g => {
        wahr(g.monster.length >= 1 && g.monster.every(id => W.MONSTER[id] && !W.MONSTER[id].boss), g.id + ': Monster');
        wahr(W.MONSTER[g.boss] && W.MONSTER[g.boss].boss, g.id + ': Boss');
        wahr(g.bereiche.length && g.bereiche.every(b => ZZ.BEREICHE[b]), g.id + ': Bereiche ' + g.bereiche);
      });
    });
    test('Lebenspunkte steigen mit der Reihenfolge, Boss stärker als normale Monster', () => {
      W.GEBIETE.forEach((g, i) => {
        wahr(g.hp.boss > g.hp.normal, g.id + ': Boss nicht stärker');
        if (i) { const v = W.GEBIETE[i - 1]; wahr(g.hp.normal >= v.hp.normal && g.hp.boss >= v.hp.boss, g.id + ' leichter als ' + v.id); }
      });
    });
    test('für jede Klasse gibt es in jeder Welt passende Aufgaben', () => {
      [1, 2, 3, 4].forEach(k => W.GEBIETE.forEach(g => {
        const P = testProfil(k, 4);
        wahr(ZZ.aktiveModule(P, g.bereiche).some(m => g.bereiche.indexOf(m.bereich) >= 0), 'Klasse ' + k + ' ' + g.id);
      }));
    });
    test('Landschaft jeder Welt wird gezeichnet', () => {
      W.GEBIETE.forEach(g => {
        const s = ZZ.kunst.szene(g.id);
        wahr(/^<svg[\s\S]*<\/svg>$/.test(s), g.id + ': kein SVG'); falsch(/undefined|NaN/.test(s), g.id + ': kaputte Werte');
        wahr(s !== ZZ.kunst.szene('gibtsnicht') || g.id === 'wiese', g.id + ': eigene Landschaft fehlt');
      });
    });
    test('fehlerhafte Welt wird abgelehnt statt das Spiel zu stören', () => {
      const vorher = W.GEBIETE.length, f = W.fehler.length;
      W.anmelden({ id: 'kaputt', reihe: 999, name: 'x', im: 'x', text: 'x', bereiche: ['zahlen'], hp: { normal: 1, boss: 2 }, monster: { a: { name: 'A' } }, szene: {} });
      W.anmelden({ id: 'wiese', reihe: 1 });
      gleich(W.GEBIETE.length, vorher); gleich(W.fehler.length, f + 2);
      W.fehler.length = f;
    });
  });
})();
