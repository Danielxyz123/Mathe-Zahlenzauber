/* =====================================================================
   ZAHLENZAUBER – kleiner Testrahmen (ohne fremde Pakete, läuft im Browser)
   gruppe('Name', () => { test('macht X', async () => { gleich(a, b); }); });
   Ergebnis steht danach in window.TESTERGEBNIS = { ok, fehler, dauer, fehlschlaege: [...] }
   (für automatische Läufe, z. B. im Browser-Pane per JavaScript abfragen).
   ===================================================================== */
(function () {
  'use strict';
  const faelle = [];
  let aktuelleGruppe = '';

  function gruppe(name, fn) { const alt = aktuelleGruppe; aktuelleGruppe = name; fn(); aktuelleGruppe = alt; }
  function test(name, fn) { faelle.push({ gruppe: aktuelleGruppe, name, fn }); }

  class Fehlschlag extends Error {}
  const zeig = x => { try { return JSON.stringify(x); } catch (e) { return String(x); } };
  // Vergleich mit sortierten Schlüsseln (Reihenfolge in Objekten egal)
  function kanon(x) {
    if (Array.isArray(x)) return '[' + x.map(kanon).join(',') + ']';
    if (x && typeof x === 'object') return '{' + Object.keys(x).sort().map(k => JSON.stringify(k) + ':' + kanon(x[k])).join(',') + '}';
    return JSON.stringify(x);
  }
  function gleich(ist, soll, was) { if (kanon(ist) !== kanon(soll)) throw new Fehlschlag((was ? was + ': ' : '') + 'erwartet ' + zeig(soll) + ', bekommen ' + zeig(ist)); }
  function wahr(x, was) { if (!x) throw new Fehlschlag(was || 'Bedingung nicht erfüllt'); }
  function falsch(x, was) { if (x) throw new Fehlschlag(was || 'Bedingung sollte nicht zutreffen'); }
  function enthaelt(liste, x, was) { if (!liste || liste.indexOf(x) < 0) throw new Fehlschlag((was ? was + ': ' : '') + zeig(x) + ' fehlt in ' + zeig(liste)); }
  const warte = ms => new Promise(r => setTimeout(r, ms));

  async function ausfuehren(ziel) {
    const start = Date.now(), fehlschlaege = [];
    let ok = 0, gruppeVorher = null, html = '';
    const ausgabe = ziel || document.body;
    for (const f of faelle) {
      if (f.gruppe !== gruppeVorher) { html += '<h2>' + f.gruppe + '</h2>'; gruppeVorher = f.gruppe; }
      try { await f.fn(); ok++; html += '<div class="ok">✓ ' + f.name + '</div>'; }
      catch (e) {
        const text = e instanceof Fehlschlag ? e.message : 'Ausnahme: ' + (e && e.stack || e);
        fehlschlaege.push({ gruppe: f.gruppe, name: f.name, text });
        html += '<div class="fehler">✗ ' + f.name + '<pre>' + String(text).replace(/</g, '&lt;') + '</pre></div>';
      }
      ausgabe.innerHTML = html;
    }
    const erg = { ok, fehler: fehlschlaege.length, dauer: Date.now() - start, fehlschlaege };
    ausgabe.insertAdjacentHTML('afterbegin', '<div class="summe ' + (erg.fehler ? 'rot' : 'gruen') + '">' + ok + ' bestanden, ' + erg.fehler + ' fehlgeschlagen (' + erg.dauer + ' ms)</div>');
    window.TESTERGEBNIS = erg;
    return erg;
  }

  window.TEST = { gruppe, test, gleich, wahr, falsch, enthaelt, warte, ausfuehren, faelle };
})();
