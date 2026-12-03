/* =====================================================================
   ZAHLENZAUBER – Elternportal: Intelligente Auswertung und „Gezielt üben“ (Plus)
   Nur Anzeige. Die Rechnung steckt in kern/lernstand.js, die Trainings-Einstellung
   in kern/training.js (ZZ.training.einstellung). Gespeichert wird über das Portal
   (eltern_einstellungen.kinder[id].training).
   KS.lernstand.html(p, regel)              → HTML-Abschnitt
   KS.lernstand.verdrahten(karte, p, regel, speichern)   speichern(text) = Einstellungen sichern
   ===================================================================== */
(function () {
  'use strict';
  const esc = KS.esc;
  const pct = q => q === null || q === undefined ? '–' : Math.round(100 * q) + ' %';
  const FARBE = { sicher: '#2fa36b', gut: '#7cc576', aufbau: '#8fb8ff', ueben: '#ffb03c', schwer: '#d9435b', wenig: '#c9c3e6', offen: '#e4e0f2' };
  const EINSCHAETZUNG = { voraus: 'ok', imPlan: 'ok', aufholen: 'hinweis', wenigDaten: 'hinweis' };
  const offen = {};       // aufgeklappte Details je Kind

  function zuletzt(t) { return t === null ? '–' : t === 0 ? 'heute' : t === 1 ? 'gestern' : 'vor ' + t + ' Tagen'; }

  function lehrplanBalken(L) {
    if (!L.gesamt) return '';
    const teile = [['sicher', L.sicher, 'sitzt sicher'], ['gut', L.gut, 'läuft gut'], ['aufbau', L.aufbau, 'im Aufbau'], ['ueben', L.ueben, 'braucht Übung'], ['offen', L.offen, 'noch kaum geübt']];
    return '<h3>Lehrplan Klasse ' + esc(L.klasse) + (L.quartal ? ', ' + L.quartal + '. Quartal' : '') + ': ' + L.gesamt + ' Themen sind dran</h3>' +
      '<div class="stapel">' + teile.filter(t => t[1]).map(t => '<span style="flex:' + t[1] + ';background:' + FARBE[t[0]] + '" title="' + t[2] + ': ' + t[1] + '"></span>').join('') + '</div>' +
      '<div class="legende">' + teile.map(t => '<span><i style="background:' + FARBE[t[0]] + '"></i>' + t[1] + ' ' + t[2] + '</span>').join('') + '</div>';
  }

  function bereicheHtml(B) {
    const mit = B.filter(b => b.quote !== null);
    if (!mit.length) return '';
    return '<h3>Nach Bereichen</h3><p class="leise" style="margin:0 0 4px">Anteil der jetzt erreichbaren Stufen</p><ul class="liste bereiche">' + mit.map(b =>
      '<li><span>' + esc(b.name) + '</span><span class="minibalken"><i style="width:' + Math.round(100 * b.quote) + '%;background:' + FARBE[b.status] + '"></i></span><span>' + pct(b.quote) + '</span></li>').join('') + '</ul>';
  }

  function trendsHtml(A) {
    if (!A.trends.length) return '';
    const besser = A.trends.filter(x => x.trend.delta > 0).slice(0, 4), schlechter = A.trends.filter(x => x.trend.delta < 0).reverse().slice(0, 3);
    return '<h3>Entwicklung (letzte 2 Wochen)</h3><ul class="liste">' + besser.concat(schlechter).map(x =>
      '<li><span>' + (x.trend.delta > 0 ? '📈 ' : '📉 ') + esc(x.titel) + '</span><span>' + (x.trend.art === 'stufe' ? 'Stufe ' + x.trend.stufeVorher + ' → ' + x.trend.stufeNachher : pct(x.trend.vorher) + ' → ' + pct(x.trend.nachher)) + '</span></li>').join('') + '</ul>';
  }

  function detailsHtml(A, pid) {
    if (!offen[pid]) return '<button class="linkknopf" data-l="details">Alle Themen im Detail anzeigen</button>';
    const ORDNUNG = ['schwer', 'ueben', 'aufbau', 'offen', 'wenig', 'gut', 'sicher'];      // Handlungsbedarf zuerst
    const zeilen = A.module.slice().sort((a, b) => ORDNUNG.indexOf(a.status) - ORDNUNG.indexOf(b.status) || (b.faellig - a.faellig) || a.titel.localeCompare(b.titel));
    return '<button class="linkknopf" data-l="details">Details ausblenden</button><div class="tabelle"><table><thead><tr><th>Thema</th><th>Stand</th><th>richtig (akt. Stufe)</th><th>Stufe</th><th>Aufgaben</th><th>zuletzt</th></tr></thead><tbody>' +
      zeilen.map(x => '<tr><td>' + esc(x.titel) + (x.faellig ? '' : ' <span class="leise">(Zusatz)</span>') + '</td><td><span class="punkt" style="background:' + FARBE[x.status] + '"></span>' + esc(x.statusName) + '</td><td>' + pct(x.quote) + '</td><td>' + (x.stufe ? x.stufe + ' / ' + x.maxStufe : '–') + '</td><td>' + x.n + '</td><td>' + zuletzt(x.zuletztTage) + '</td></tr>').join('') +
      '</tbody></table></div>';
  }

  /* Schwächen mit Knopf „Trainieren lassen“ */
  function schwaechenHtml(A, t) {
    if (!A.schwaechen.length) return '';
    const laeuft = id => t.auftraege.some(a => a.modul === id);
    return '<h3>Hier hakt es</h3><ul class="liste">' + A.schwaechen.slice(0, 5).map(x =>
      '<li><span>' + esc(x.titel) + ' <span class="leise">· ' + esc(x.statusName) + ', Stufe ' + x.stufe + ' von ' + x.maxStufe + '</span></span>' +
      (laeuft(x.id) ? '<span class="marke an">wird trainiert</span>' : '<button class="knopf klein" data-l="trainieren" data-modul="' + esc(x.id) + '">🎯 Trainieren lassen</button>') + '</li>').join('') + '</ul>';
  }

  function trainingHtml(p, A, regel) {
    const T = ZZ.training, t = T.einstellung(regel);
    const tage7 = (() => { let n = 0; for (let i = 0; i < 7; i++) n += T.missionenAm(p, new Date(Date.now() - i * 864e5).toISOString().slice(0, 10)); return n; })();
    let h = '<div class="training"><div class="reihe"><b style="flex:1 1 auto">🎯 Trainingsmissionen</b><span class="leise">' + tage7 + ' Mission' + (tage7 === 1 ? '' : 'en') + ' in 7 Tagen</span></div>' +
      '<p class="leise">Ihr Kind sieht auf der Karte eine Trainingsmission: ein kurzer Kampf (' + T.KONFIG.missionAufgaben + ' Aufgaben) nur mit diesen Themen, mit Extra-Belohnung. Ist ein Ziel erreicht, endet das Training dafür von selbst.</p>';
    if (t.auftraege.length) {
      h += '<ul class="liste">' + t.auftraege.map(a => {
        const f = T.fortschritt(p, a);
        return '<li><span>' + esc(T.titel(a.modul)) + ' <span class="leise">· Ziel Stufe ' + f.ziel + '</span></span>' +
          (f.erreicht ? '<span class="marke an">Ziel erreicht ✓' + (f.erreichtAm ? ' ' + new Date(f.erreichtAm).toLocaleDateString('de-DE') : '') + '</span>'
            : '<span class="minibalken"><i style="width:' + Math.round(100 * f.anteil) + '%;background:#5b8cff"></i></span>') +
          '<button class="linkknopf" data-l="entfernen" data-id="' + esc(a.id) + '" title="Entfernen">✕</button></li>';
      }).join('') + '</ul>';
    } else h += '<p>' + (t.auto ? (A.trainingVorschlag.length ? 'Kein eigener Auftrag – die Automatik übt gerade: <b>' + esc(A.trainingVorschlag.slice(0, T.KONFIG.autoThemen).map(T.titel).join(', ')) + '</b>.' : 'Kein Auftrag und gerade keine Schwächen – keine Mission nötig.') : 'Noch kein Auftrag.') + '</p>';
    const waehlbar = A.module.filter(x => x.n > 0 || x.faellig).filter(x => !t.auftraege.some(a => a.modul === x.id)).sort((a, b) => a.titel.localeCompare(b.titel));
    if (t.auftraege.filter(a => !T.fortschritt(p, a).erreicht).length < T.KONFIG.maxAuftraege && waehlbar.length) {
      h += '<div class="reihe" style="margin-top:8px"><select class="t-neu"><option value="">Thema hinzufügen …</option>' + waehlbar.map(x => '<option value="' + esc(x.id) + '">' + esc(x.titel) + ' (' + esc(x.statusName) + ')</option>').join('') + '</select><button class="knopf hell klein" data-l="hinzufuegen">Hinzufügen</button></div>';
    }
    h += '<label class="haken" style="margin-top:12px"><input type="checkbox" class="t-auto"' + (t.auto ? ' checked' : '') + '> Ohne Auftrag automatisch die größten Schwächen üben</label>' +
      '<label class="haken"><input type="checkbox" class="t-pflicht"' + (t.pflicht ? ' checked' : '') + '> Jeden Tag zuerst eine Mission, dann freies Spiel</label>' +
      '<label class="haken"><input type="checkbox" class="t-beimischen"' + (t.beimischen ? ' checked' : '') + '> Auch in normalen Kämpfen ab und zu eine Trainingsaufgabe (' + T.KONFIG.beimischen[1] + ' %, nie beim Boss)</label>';
    return h + '</div>';
  }

  function html(p, regel) {
    if (!ZZ.lernstand) return '';
    const A = ZZ.lernstand.analysieren(p);
    const E = A.einschaetzung;
    return '<div class="lernstand"><h3 style="margin-top:6px">Lernstand</h3>' +
      '<div class="' + EINSCHAETZUNG[E.stufe] + '"><b>' + esc(E.titel) + '.</b> ' + esc(E.text) + '</div>' +
      lehrplanBalken(A.lehrplan) +
      (A.empfehlungen.length ? '<h3>Empfehlungen</h3><ul class="empfehlungen">' + A.empfehlungen.filter(e => e.art !== 'schwaechen').map(e => '<li class="e-' + e.art + '">' + esc(e.text) + '</li>').join('') + '</ul>' : '') +
      '<div class="spalten"><div>' + bereicheHtml(A.bereiche) + '</div><div>' + trendsHtml(A) + '</div></div>' +
      schwaechenHtml(A, ZZ.training.einstellung(regel)) + detailsHtml(A, p.id) + trainingHtml(p, A, regel) + '</div>';
  }

  function verdrahten(karte, p, regel, speichern, neuZeichnen) {
    const T = ZZ.training;
    const aendern = (fn, text) => { const t = T.einstellung(regel); fn(t); regel.training = t; speichern(text); };
    const neu = id => ({ id: 'a' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), modul: id, ziel: T.zielFuer(p, id), erstellt: Date.now() });
    karte.querySelectorAll('[data-l]').forEach(b => {
      const art = b.getAttribute('data-l');
      if (art === 'details') b.onclick = () => { offen[p.id] = !offen[p.id]; neuZeichnen(); };
      if (art === 'trainieren') b.onclick = () => { b.disabled = true; aendern(t => { t.auftraege.push(neu(b.getAttribute('data-modul'))); }); };
      if (art === 'entfernen') b.onclick = () => aendern(t => { t.auftraege = t.auftraege.filter(a => a.id !== b.getAttribute('data-id')); });
      if (art === 'hinzufuegen') b.onclick = () => { const id = karte.querySelector('.t-neu').value; if (id) aendern(t => { t.auftraege.push(neu(id)); }); };
    });
    [['t-auto', 'auto', v => v], ['t-pflicht', 'pflicht', v => v], ['t-beimischen', 'beimischen', v => v ? T.KONFIG.beimischen[1] : 0]].forEach(x => {
      const c = karte.querySelector('.' + x[0]);
      if (c) c.onchange = () => aendern(t => { t[x[1]] = x[2](c.checked); });
    });
  }

  KS.lernstand = { html, verdrahten };
})();
