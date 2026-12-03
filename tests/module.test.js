/* Tests: alle Aufgabenmodule – jede Klasse, jede Stufe, viele Zufallsaufgaben.
   Prüft, was ein Kind sonst als Fehler erlebt: fehlende Antwort, Antwort nicht unter den Knöpfen,
   Antwort mit dem Ziffernfeld nicht eintippbar, „undefined“/„NaN“ im Text. */
(function () {
  'use strict';
  const { gruppe, test, wahr } = TEST;
  const PRO_STUFE = 25;
  const wertVon = o => o && typeof o === 'object' ? o.wert : o;
  const kaputt = /undefined|NaN|\[object Object\]|null/;

  function pruefeAufgabe(m, a, wo) {
    const p = [];
    if (!a || a.frage === undefined || a.frage === null || a.frage === '') p.push('keine Frage');
    if (a.antwort === undefined || a.antwort === null || String(a.antwort) === '') p.push('keine Antwort');
    if (kaputt.test(String(a.frage)) || kaputt.test(String(a.hinweis || ''))) p.push('kaputter Text: ' + a.frage);
    const typ = a.typ || m.typ;
    if (typ === 'auswahl' && a.optionen) {
      const werte = a.optionen.map(wertVon).map(String);
      if (werte.indexOf(String(a.antwort)) < 0) p.push('Antwort ' + a.antwort + ' nicht unter ' + werte.join(' | '));
      if (new Set(werte).size !== werte.length) p.push('doppelte Knöpfe: ' + werte.join(' | '));
      if (!ZZ.pruefe(a, String(a.antwort))) p.push('eigene Antwort wird als falsch gewertet');
    } else {
      // Ziffernfeld: nur Ziffern, Komma nur wenn a.komma
      const t = String(a.antwort);
      if (!(a.komma ? /^\d+([.,]\d+)?$/ : /^\d+$/).test(t)) p.push('Antwort „' + t + '“ ist mit dem Ziffernfeld nicht eintippbar' + (a.komma ? '' : ' (kein Komma)'));
      if (!ZZ.pruefe(a, t)) p.push('eigene Antwort wird als falsch gewertet');
    }
    return p.length ? wo + ': ' + p.join('; ') : null;
  }

  gruppe('Aufgabenmodule (' + PRO_STUFE + ' Aufgaben je Klasse und Stufe)', () => {
    ZZ.module.forEach(m => {
      test(m.id + ' – ' + m.titel, () => {
        const probleme = [];
        m.klassen.forEach(klasse => {
          const P = testProfil(klasse, 4), max = ZZ.maxStufe(m, P);
          for (let stufe = 1; stufe <= max; stufe++) {
            for (let i = 0; i < PRO_STUFE; i++) {
              let a;
              try { a = m.erzeuge(stufe, { klasse, quartal: 4, h: ZZ.h, bild: ZZ.bild }); }
              catch (e) { probleme.push('Kl. ' + klasse + ' St. ' + stufe + ': Ausnahme ' + e.message); break; }
              const f = pruefeAufgabe(m, a || {}, 'Kl. ' + klasse + ' St. ' + stufe);
              if (f) { probleme.push(f); break; }
            }
          }
        });
        wahr(!probleme.length, probleme.slice(0, 4).join('\n'));
      });
    });
  });
})();
