/* =====================================================================
   Lädt die Spiel-Skripte, die ohne Oberfläche laufen, in derselben Reihenfolge wie index.html
   (neue Aufgabenmodule kommen dadurch automatisch mit), dann die Testdateien, dann den Lauf.
   Neue Testdatei: unten in TESTDATEIEN eintragen.
   ===================================================================== */
(function () {
  'use strict';
  const TESTDATEIEN = ['engine.test.js', 'module.test.js', 'lernstand.test.js', 'schema.test.js', 'welten.test.js', 'avatar.test.js', 'spiel.test.js'];
  // Ohne Oberfläche nutzbar: Engine, Balance, Grafik (für Aufgabenbilder), Lehrplan, Module, Plus-Rechnungen
  const REIN = /^(kern\/engine|kern\/schema|kern\/balance|daten\/welten\/|grafik\/|daten\/lehrplan|modules\/|kern\/lernprotokoll|kern\/lernstand|kern\/spielzeiten|kern\/training)/;

  const laden = src => new Promise((ok, fehler) => {
    const s = document.createElement('script'); s.src = src;
    s.onload = ok; s.onerror = () => fehler(new Error('Konnte ' + src + ' nicht laden'));
    document.body.appendChild(s);
  });

  // Spielstand des Browsers sichern (die Spieltests benutzen denselben Speicher)
  const GESICHERT = {};
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); GESICHERT[k] = localStorage.getItem(k); }
  window.speicherZuruecksetzen = () => { localStorage.clear(); Object.keys(GESICHERT).forEach(k => localStorage.setItem(k, GESICHERT[k])); };

  (async () => {
    const ausgabe = document.getElementById('ausgabe');
    try {
      const html = await (await fetch('../index.html', { cache: 'no-store' })).text();
      window.SPIEL_HTML = html;
      const quellen = [];
      html.replace(/<script src="([^"]+)"><\/script>/g, (_, src) => { if (REIN.test(src)) quellen.push(src); return _; });
      for (const q of quellen) await laden('../' + q + '?t=' + Date.now());
      for (const t of TESTDATEIEN) await laden(t + '?t=' + Date.now());
      await TEST.ausfuehren(ausgabe);
    } catch (e) {
      ausgabe.innerHTML = '<div class="fehler">Tests konnten nicht starten: ' + (e && e.message || e) + '</div>';
      window.TESTERGEBNIS = { ok: 0, fehler: 1, fehlschlaege: [{ name: 'Start', text: String(e && e.message || e) }] };
    } finally { window.speicherZuruecksetzen(); }
  })();
})();
