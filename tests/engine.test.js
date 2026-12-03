/* Tests: Engine (kern/engine.js) – Antwortprüfung, Stufen, Frustschutz, Lehrplan, Vorrang */
(function () {
  'use strict';
  const { gruppe, test, gleich, wahr, falsch } = TEST;
  // Minimales Kinderprofil, wie es die Engine braucht
  window.testProfil = (klasse, quartal, extra) => Object.assign({ id: 'test' + Math.random().toString(36).slice(2, 7), name: 'Test', klasse, quartal, stand: {}, modulWahl: {}, statistik: { tage: {} } }, extra || {});
  const modul = id => ZZ.module.filter(m => m.id === id)[0];
  const aufgabeVon = (m, stufe, art) => ({ modul: m, stufe, art: art || null, start: Date.now() - 4000 });
  function antworte(P, m, richtig) { const s = ZZ.stand(P, m.id); return ZZ.bewerte(P, aufgabeVon(m, s.stufe), richtig); }

  gruppe('Engine', () => {
    test('alle Module wurden ohne Fehler angemeldet', () => {
      gleich(ZZ.fehler, [], 'abgelehnte Module');
      wahr(ZZ.module.length >= 30, 'nur ' + ZZ.module.length + ' Module geladen');
    });
    test('Modul-IDs sind eindeutig', () => {
      const ids = ZZ.module.map(m => m.id);
      gleich(ids.length, new Set(ids).size);
    });
    test('Antwortprüfung: Zahlen nach Wert, Komma oder Punkt, Text ohne Groß/klein', () => {
      wahr(ZZ.pruefe({ antwort: 2 }, '2'));
      wahr(ZZ.pruefe({ antwort: '2' }, '2,0'));
      wahr(ZZ.pruefe({ antwort: '2,5' }, '2.5'));
      wahr(ZZ.pruefe({ antwort: '5 €' }, '5'));
      wahr(ZZ.pruefe({ antwort: 'Kreis' }, 'kreis'));
      falsch(ZZ.pruefe({ antwort: 12 }, '21'));
      falsch(ZZ.pruefe({ antwort: 3 }, ''));
    });
    test('Einstufung: 2 richtige in Folge → eine Stufe hoch', () => {
      const P = testProfil(1, 4), m = modul('plus-10');
      gleich(ZZ.stand(P, m.id).stufe, 1, 'Start');
      antworte(P, m, true);
      gleich(antworte(P, m, true), 'hoch');
      gleich(ZZ.stand(P, m.id).stufe, 2);
    });
    test('2 Fehler in Folge → eine Stufe runter', () => {
      const P = testProfil(1, 4), m = modul('plus-10');
      const s = ZZ.stand(P, m.id); s.stufe = 3; s.einstufung = false;
      antworte(P, m, false);
      gleich(antworte(P, m, false), 'runter');
      gleich(s.stufe, 2);
    });
    test('nie über die höchste erreichbare Stufe', () => {
      const P = testProfil(1, 4), m = modul('plus-10'), max = ZZ.maxStufe(m, P);
      for (let i = 0; i < 40; i++) antworte(P, m, true);
      gleich(ZZ.stand(P, m.id).stufe, max);
    });
    test('nie unter Stufe 1', () => {
      const P = testProfil(1, 4), m = modul('plus-10');
      for (let i = 0; i < 20; i++) antworte(P, m, false);
      gleich(ZZ.stand(P, m.id).stufe, 1);
    });
    test('Frustschutz: nach 2 Fehlern insgesamt kommt eine sichere Aufgabe', () => {
      const P = testProfil(2, 4), m = modul('plus-10') && ZZ.aktiveModule(P)[0];
      ZZ.bewerte(P, aufgabeVon(m, 1), false); ZZ.bewerte(P, aufgabeVon(m, 1), false);
      gleich(ZZ.neueAufgabe(P, null, null).art, 'sicher');
    });
    test('Lehrplan: Uhr kommt in Klasse 1 erst im 4. Quartal', () => {
      const m = modul('uhr');
      falsch(ZZ.modulAktiv(testProfil(1, 3), m), '3. Quartal');
      wahr(ZZ.modulAktiv(testProfil(1, 4), m), '4. Quartal');
    });
    test('Eltern können Module an- und abschalten', () => {
      const m = modul('uhr');
      wahr(ZZ.modulAktiv(testProfil(1, 1, { modulWahl: { uhr: true } }), m));
      falsch(ZZ.modulAktiv(testProfil(1, 4, { modulWahl: { uhr: false } }), m));
    });
    test('neues Thema: erreichbare Stufe wächst mit dem Quartal', () => {
      const m = ZZ.module.filter(x => x.stufen >= 3 && x.klassen[0] === 1 && !x.stufenFuer && (ZZ.lehrplan[x.id] || {})[1] === undefined)[0];
      wahr(!!m, 'kein passendes Modul');
      wahr(ZZ.maxStufe(m, testProfil(1, 1)) < ZZ.maxStufe(m, testProfil(1, 4)), m.id + ': Q1 ' + ZZ.maxStufe(m, testProfil(1, 1)) + ', Q4 ' + ZZ.maxStufe(m, testProfil(1, 4)));
    });
    test('dasselbe Modul nicht zweimal hintereinander (bei Auswahl)', () => {
      const P = testProfil(2, 4); let letzte = null, doppelt = 0;
      for (let i = 0; i < 150; i++) { const a = ZZ.neueAufgabe(P, null, letzte); if (a.modul.id === letzte) doppelt++; letzte = a.modul.id; }
      gleich(doppelt, 0);
    });
    test('Andockpunkt modulVorrang: Vorgabe wird befolgt und markiert', () => {
      const P = testProfil(2, 4), m = ZZ.aktiveModule(P)[3];
      window.__vorrangTest = { ids: [m.id], anteil: 1, hinweis: 'TEST' };
      try {
        for (let i = 0; i < 10; i++) {
          const a = ZZ.neueAufgabe(P, ['zahlen'], null);
          gleich(a.modul.id, m.id); wahr(a.vorrang); wahr(String(a.hinweis).indexOf('TEST') === 0, 'Hinweis');
        }
      } finally { window.__vorrangTest = null; }
    });
    test('Andockpunkt modulVorrang: nie bei Frust-Aufgaben', () => {
      const P = testProfil(2, 4), m = ZZ.aktiveModule(P)[3];
      window.__vorrangTest = { ids: [m.id], anteil: 1 };
      try {
        ZZ.bewerte(P, aufgabeVon(m, 1), false); ZZ.bewerte(P, aufgabeVon(m, 1), false);
        const a = ZZ.neueAufgabe(P, null, null);
        gleich(a.art, 'sicher'); falsch(a.vorrang);
      } finally { window.__vorrangTest = null; }
    });
  });
  // Vorrang-Test-Haken (einmal anmelden, nur aktiv solange __vorrangTest gesetzt ist)
  ZZ.bei('modulVorrang', ctx => { const v = window.__vorrangTest; if (v) { ctx.ids = v.ids; ctx.anteil = v.anteil; ctx.hinweis = v.hinweis || ''; } });
})();
