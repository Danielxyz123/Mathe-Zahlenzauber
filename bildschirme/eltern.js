/* =====================================================================
   ZAHLENZAUBER – Bildschirm: Elternbereich
   ===================================================================== */
(function () {
  'use strict';
  const G = ZZ.spiel, Z = G.zustand, B = ZZ.balance;
  const $ = (...a) => G.$(...a);
  const el = (...a) => G.el(...a);
  const esc = (...a) => G.esc(...a);
  const overlay = (...a) => G.overlay(...a);
  const profilWahl = (...a) => G.profilWahl(...a);
  const schliesseOverlay = (...a) => G.schliesseOverlay(...a);
  const speichern = (...a) => G.speichern(...a);
  const zeige = (...a) => G.zeige(...a);

  /* ===== Eltern ===== */
  function elternTor() {
    const a = ZZ.h.zufall(12, 19), b = ZZ.h.zufall(3, 9);
    const k = overlay('<h2>Elternbereich</h2><p>Bitte lösen, um fortzufahren:</p><p class="torfrage">' + a + ' · ' + b + ' = ?</p><input id="tor" class="feld" inputmode="numeric" autocomplete="off" aria-label="Ergebnis"><div class="reihe"><button class="knopf" id="tor-ok">Öffnen</button><button class="knopf hell" id="tor-ab">Abbrechen</button></div>');
    const f = k.querySelector('#tor'); f.focus();
    const pr = () => { if (parseInt(f.value, 10) === a * b) { schliesseOverlay(); eltern(); } else { f.value = ''; f.classList.add('wackeln'); setTimeout(() => f.classList.remove('wackeln'), 500); } };
    k.querySelector('#tor-ok').onclick = pr;
    f.addEventListener('keydown', e => { if (e.key === 'Enter') pr(); });
    k.querySelector('#tor-ab').onclick = schliesseOverlay;
  }

  function eltern() {
    zeige('s-eltern');
    $('#el-name').textContent = Z.P.name;
    // Aussehen ändern (gemeinsamer Editor aus grafik/avatar-editor.js)
    const ab = $('#el-aussehen');
    ab.innerHTML = ZZ.kunst.avatar(G.av(Z.P), 'avatar mini') + '<button class="knopf hell" id="el-aussehen-los">Aussehen ändern</button>';
    $('#el-aussehen-los').onclick = () => aussehenAendern(Z.P, eltern);
    const kl = $('#el-klasse'); kl.innerHTML = '';
    [1, 2, 3, 4].forEach(k => {
      const b = el('button', 'wahl breit' + (Z.P.klasse === k ? ' an' : ''), 'Klasse ' + k);
      b.onclick = () => { Z.P.klasse = k; speichern(); eltern(); };
      kl.appendChild(b);
    });
    // Quartal: leer = automatisch nach Datum
    const qw = $('#el-quartal'); qw.innerHTML = '';
    [null, 1, 2, 3, 4].forEach(q => {
      const b = el('button', 'wahl' + ((Z.P.quartal || null) === q ? ' an' : ''), q ? q + '. Quartal' : 'Automatisch');
      b.onclick = () => { Z.P.quartal = q; speichern(); eltern(); };
      qw.appendChild(b);
    });
    // Vorlesen: auto (Klasse 1 an) | immer | nie
    const vw = $('#el-vorlesen'); vw.innerHTML = '';
    [['auto', 'Automatisch' + (Z.P.klasse === 1 ? ' (an)' : ' (aus)')], ['immer', 'Immer'], ['nie', 'Nie']].forEach(([wert, text]) => {
      const b = el('button', 'wahl' + ((Z.P.vorlesen || 'auto') === wert ? ' an' : ''), text);
      b.onclick = () => { Z.P.vorlesen = wert; speichern(); eltern(); };
      vw.appendChild(b);
    });
    const mo = new Date().getMonth();
    $('#el-quartal-info').textContent = 'Gerade aktiv: ' + ZZ.quartal(Z.P) + '. Quartal' + (Z.P.quartal ? ' (fest eingestellt)' : ' (nach Datum)') +
      '. Neue Themen kommen im Lauf des Schuljahres dazu und werden schrittweise schwerer.' + (mo === 7 || mo === 8 ? ' Neues Schuljahr? Bitte oben die Klasse anpassen.' : '');
    // Zusammenfassung
    let r = 0, f = 0;
    Object.values(Z.P.stand || {}).forEach(s => { r += s.richtig; f += s.falsch; });
    $('#el-summe').innerHTML = '<div><b>' + (r + f) + '</b><span>Aufgaben gelöst</span></div><div><b>' + (r + f ? Math.round(r / (r + f) * 100) : 0) + ' %</b><span>richtig</span></div><div><b>' + ZZ.aktiveModule(Z.P).length + '</b><span>Module aktiv</span></div><div><b>' + ZZ.module.length + '</b><span>Module gesamt</span></div>';
    // Module nach Bereich
    const c = $('#el-module'); c.innerHTML = '';
    Object.keys(ZZ.BEREICHE).forEach(bk => {
      const ms = ZZ.module.filter(m => m.bereich === bk);
      if (!ms.length) return;
      const sek = el('section', 'modulgruppe', '<h3>' + ZZ.BEREICHE[bk].name + '</h3>');
      const tab = el('div', 'tabelle');
      tab.innerHTML = '<table><thead><tr><th>Aktiv</th><th>Modul</th><th>Klassen</th><th>Typ</th><th>Stufe</th><th>Richtig</th></tr></thead><tbody></tbody></table>';
      const tb = tab.querySelector('tbody');
      ms.forEach(m => {
        const s = (Z.P.stand || {})[m.id];
        const n = s ? s.richtig + s.falsch : 0;
        const q = n ? Math.round(s.richtig / n * 100) : null;
        const auto = m.klassen.indexOf(Z.P.klasse) >= 0;
        const ov = (Z.P.modulWahl || {})[m.id];
        const tr = el('tr', '', '<td><input type="checkbox" id="mod-' + m.id + '"' + (ZZ.modulAktiv(Z.P, m) ? ' checked' : '') + ' aria-label="' + esc(m.titel) + ' aktiv"></td>' +
          '<td><b>' + esc(m.titel) + '</b>' + (m.lesefrei ? ' <span class="lesefrei-marke" title="wird vorgelesen, fast ohne Text">🔊 ohne Lesen</span>' : '') + '<small>' + esc(m.thema) + (m.beschreibung ? ' · ' + esc(m.beschreibung) : '') + (ov !== undefined ? ' · <em>manuell ' + (ov ? 'an' : 'aus') + '</em>' : '') + '</small></td>' +
          '<td>' + m.klassen.join(', ') + '</td><td>' + (m.typ === 'auswahl' ? 'Auswahl' : 'Eingabe') + '</td><td class="zahl">' + (s ? s.stufe : ZZ.startStufe(m, Z.P)) + ' / ' + ZZ.maxStufe(m, Z.P) + '</td>' +
          '<td class="zahl">' + (q === null ? '–' : '<span class="quote ' + (q >= 80 ? 'gut' : q >= 60 ? 'mittel' : 'schwach') + '">' + q + ' %</span> <small>(' + n + ')</small>') + (s && s.zuSchwer ? '<small title="als zu schwer markiert">⚑ ' + s.zuSchwer + '× zu schwer</small>' : '') + '</td>');
        tr.querySelector('input').onchange = e => {
          Z.P.modulWahl = Z.P.modulWahl || {};
          if (e.target.checked === auto) delete Z.P.modulWahl[m.id]; else Z.P.modulWahl[m.id] = e.target.checked;
          speichern(); eltern();
        };
        tb.appendChild(tr);
      });
      sek.appendChild(tab); c.appendChild(sek);
    });
    $('#el-fehler').innerHTML = ZZ.fehler.length ? '<b>Diese Module konnten nicht geladen werden:</b><br>' + ZZ.fehler.map(esc).join('<br>') : '';
    $('#el-fehler').hidden = !ZZ.fehler.length;
    const ew = $('#el-event'); ew.innerHTML = '';
    [['', 'Automatisch nach Datum']].concat(ZZ.events.map(e => [e.id, e.titel]), [['aus', 'Keine Events']]).forEach(([id, name]) => {
      const b = el('button', 'wahl breit' + ((Z.D.eventTest || '') === id ? ' an' : ''), esc(name));
      b.onclick = () => { if (id) Z.D.eventTest = id; else delete Z.D.eventTest; speichern(); eltern(); };
      ew.appendChild(b);
    });
    const akt = ZZ.aktivesEvent();
    $('#el-event-info').textContent = akt ? 'Gerade aktiv: ' + akt.titel : 'Gerade ist kein Event aktiv.';
    // Spielstand sichern
    sicherungsStatus();
    G.speicherDauerhaftAnfragen().then(sicherungsStatus);   // Eltern sind da: Browser um dauerhaften Speicher bitten
    $('#el-export').onclick = async () => { const w = await G.sicherungExportieren(); if (w) { G.sprechToast(w === 'teilen' ? 'Im Menü „In Dateien sichern“ wählen.' : 'Spielstand wurde heruntergeladen.'); sicherungsStatus(); } };
    $('#el-import').onclick = () => G.sicherungImportieren();
    if (G.konto) G.konto.elternAbschnitt();
    rueckmeldungen();
    dateiStatus();
    $('#el-datei-neu').onclick = async () => { if (await G.speicherdatei.anlegen()) G.sprechToast('Speicherdatei angelegt. Ab jetzt wird automatisch gespeichert.'); dateiStatus(); sicherungsStatus(); };
    $('#el-datei-oeffnen').onclick = () => G.speicherdatei.oeffnen();
    $('#el-datei-erlauben').onclick = async () => { await G.speicherdatei.erlauben(); dateiStatus(); };
    $('#el-ton').textContent = Z.ton ? 'Ton: an' : 'Ton: aus';
    $('#el-ton').onclick = () => { Z.ton = !Z.ton; Z.D.ton = Z.ton; speichern(); eltern(); };
    $('#el-reset').onclick = () => {
      const k = overlay('<h2>Lernstand zurücksetzen?</h2><p>Stufen und Statistik aller Module von ' + esc(Z.P.name) + ' werden gelöscht. Münzen, Tiere und Ausrüstung bleiben.</p><div class="reihe"><button class="knopf rot" id="j">Zurücksetzen</button><button class="knopf hell" id="n">Abbrechen</button></div>');
      k.querySelector('#j').onclick = () => { Z.P.stand = {}; speichern(); schliesseOverlay(); eltern(); };
      k.querySelector('#n').onclick = schliesseOverlay;
    };
    $('#el-loeschen').onclick = () => {
      const k = overlay('<h2>' + esc(Z.P.name) + ' löschen?</h2><p>Das ganze Profil mit allen Fortschritten wird entfernt.</p><div class="reihe"><button class="knopf rot" id="j">Löschen</button><button class="knopf hell" id="n">Abbrechen</button></div>');
      k.querySelector('#j').onclick = () => { Z.D.profile = Z.D.profile.filter(p => p !== Z.P); Z.P = null; Z.D.aktiv = null; speichern(); schliesseOverlay(); profilWahl(); };
      k.querySelector('#n').onclick = schliesseOverlay;
    };
  }


  /* Aussehen eines Kindes ändern: Kopie bearbeiten, erst bei „Speichern“ übernehmen */
  function aussehenAendern(p, danach) {
    const a = JSON.parse(JSON.stringify(p.avatar || {}));
    const k = overlay('<h2>Aussehen von ' + esc(p.name) + '</h2><div class="ae-ziel"></div>' +
      '<div class="reihe"><button class="knopf gruen" id="ae-ok">Speichern</button><button class="knopf hell" id="ae-ab">Abbrechen</button></div>', 'fest breit');
    ZZ.avatarEditor(k.querySelector('.ae-ziel'), a, { extra: { rang: G.rang(p) }, roben: p.besitz.robe });
    k.querySelector('#ae-ab').onclick = schliesseOverlay;
    k.querySelector('#ae-ok').onclick = () => { p.avatar = a; speichern(); schliesseOverlay(); if (danach) danach(); };
  }

  /* „Zu schwer“-Rückmeldungen anzeigen und per E-Mail verschicken (ohne Namen des Kindes) */
  const datumKurz = iso => { const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' }); };
  function rueckmeldungen() {
    const liste = Array.isArray(Z.P.feedback) ? Z.P.feedback : [];
    const box = $('#el-feedback');
    if (!liste.length) box.innerHTML = '<div class="sicherung-status"><div class="hinweis-klein">Noch keine Aufgabe als „Zu schwer“ markiert.</div></div>';
    else {
      // nach Modul zusammenfassen, neueste zuerst
      const gruppen = {};
      liste.slice().reverse().forEach(f => { (gruppen[f.titel] = gruppen[f.titel] || []).push(f); });
      box.innerHTML = '<div class="feedback-liste">' + Object.keys(gruppen).sort((a, b) => gruppen[b].length - gruppen[a].length).map(t =>
        '<details><summary><b>' + esc(t) + '</b> <span class="quote schwach">' + gruppen[t].length + '×</span></summary><ul>' +
        gruppen[t].slice(0, 8).map(f => '<li><small>' + datumKurz(f.zeit) + ' · Stufe ' + f.stufe + '</small> ' + esc(f.frage || '(Bildaufgabe)') + (f.antwort ? ' <em>→ ' + esc(f.antwort) + '</em>' : '') + '</li>').join('') + '</ul></details>').join('') + '</div>';
    }
    $('#el-feedback-leeren').hidden = !liste.length;
    $('#el-feedback-leeren').onclick = () => {
      const k = overlay('<h2>Liste leeren?</h2><p>Die gemerkten „Zu schwer“-Aufgaben von ' + esc(Z.P.name) + ' werden gelöscht.</p><div class="reihe"><button class="knopf rot" id="j">Leeren</button><button class="knopf hell" id="n">Abbrechen</button></div>');
      k.querySelector('#j').onclick = () => { Z.P.feedback = []; speichern(); schliesseOverlay(); rueckmeldungen(); };
      k.querySelector('#n').onclick = schliesseOverlay;
    };
    $('#el-feedback-senden').onclick = () => {
      const notiz = $('#el-feedback-text').value.trim();
      if (!liste.length && !notiz) { G.sprechToast('Bitte zuerst eine Anmerkung schreiben.'); return; }
      const q = Z.P.quartal ? ', ' + Z.P.quartal + '. Quartal' : '';
      let text = 'Rückmeldung zu Zahlenzauber\nKind: Klasse ' + Z.P.klasse + q + '\n';
      if (notiz) text += '\nAnmerkung:\n' + notiz + '\n';
      if (liste.length) {
        text += '\n„Zu schwer“ markiert (' + liste.length + '):\n';
        const zeilen = liste.slice().reverse().map(f => '- ' + f.titel + ' (Stufe ' + f.stufe + (f.quartal ? ', Q' + f.quartal : '') + ', ' + datumKurz(f.zeit) + '): ' + (f.frage || 'Bildaufgabe') + (f.antwort ? ' → ' + f.antwort : ''));
        let n = 0;
        for (const z of zeilen) { if (text.length + z.length > 1700) break; text += z + '\n'; n++; }
        if (n < zeilen.length) text += '… und ' + (zeilen.length - n) + ' weitere\n';
      }
      text += '\nVersion: ' + (document.lastModified || '') + ' · ' + navigator.userAgent.replace(/\s*\(.*?\)\s*/g, ' ').slice(0, 80);
      const K = ZZ.kontakt || {};
      location.href = 'mailto:' + encodeURIComponent(K.feedbackAdresse || '') + '?subject=' + encodeURIComponent(K.betreff || 'Rückmeldung zu Zahlenzauber') + '&body=' + encodeURIComponent(text);
    };
  }

  /* Zeigt, ob und wohin automatisch gespeichert wird */
  function dateiStatus() {
    const box = $('#el-datei-status'), S = G.speicherdatei;
    if (!box) return;
    const kann = S.kann(), st = S.status;
    // Handy/Tablet: Als App auf dem Home-Bildschirm bleibt der Spielstand dauerhaft (iPhone räumt sonst nach Tagen ohne Nutzung auf)
    if (G.istHandy()) {
      $('#el-datei-text').textContent = 'Der Spielstand wird automatisch auf diesem Gerät gespeichert. Neue Versionen kommen automatisch über die Web-Adresse, der Spielstand bleibt dabei erhalten.';
      box.innerHTML = G.istApp() ? '<div class="ok">Läuft als App vom Home-Bildschirm: Der Spielstand bleibt dauerhaft, auch bei neuen Versionen.</div>'
        : '<div class="warn">Tipp: Das Spiel zum Home-Bildschirm hinzufügen, dann bleibt der Spielstand sicher. ' +
          (G.istIOS() ? 'In Safari unten auf <b>Teilen</b> tippen, dann <b>Zum Home-Bildschirm</b>.' : 'In Chrome oben rechts auf <b>⋮</b> tippen, dann <b>App installieren</b> bzw. <b>Zum Startbildschirm hinzufügen</b>.') + '</div>';
      ['#el-datei-neu', '#el-datei-oeffnen', '#el-datei-erlauben'].forEach(s => { $(s).hidden = true; });
      return;
    }
    $('#el-datei-neu').hidden = !kann;
    $('#el-datei-oeffnen').hidden = !kann;
    $('#el-datei-erlauben').hidden = !(kann && st === 'erlaubnis');
    if (!kann) { box.innerHTML = '<div class="hinweis-klein">Automatisches Speichern in eine Datei geht in Chrome oder Edge am Computer. Hier bitte unten regelmäßig „Spielstand sichern“ nutzen.</div>'; return; }
    const name = S.name ? '<b>' + esc(S.name) + '</b>' : '';
    box.innerHTML = st === 'bereit' ? '<div class="ok">Speichert automatisch in ' + name + '.</div>'
      : st === 'erlaubnis' ? '<div class="warn">Speicherdatei ' + name + ' ist verbunden, der Browser braucht noch die Erlaubnis zum Speichern.</div>'
      : st === 'fehler' ? '<div class="warn">In die Speicherdatei ' + name + ' konnte nicht geschrieben werden. Bitte neu anlegen oder öffnen.</div>'
      : '<div class="hinweis-klein">Noch keine Speicherdatei. Tipp: einmal anlegen, dann geht bei neuen Versionen nichts verloren.</div>';
  }

  /* Zeigt, wann zuletzt gesichert wurde und ob der Browser die Daten dauerhaft aufbewahrt */
  async function sicherungsStatus() {
    const box = $('#el-sicherung-status');
    if (!box) return;
    const zuletzt = Z.D.letzteSicherung;
    const tage = zuletzt ? Math.floor((Date.now() - new Date(zuletzt)) / 864e5) : null;
    const dauerhaft = await G.speicherIstDauerhaft();
    box.innerHTML =
      '<div class="' + (tage === null || tage > 30 ? 'warn' : 'ok') + '">' + (zuletzt ? 'Zuletzt gesichert: ' + esc(G.sicherungsDatum(zuletzt)) + (tage > 30 ? ' – Zeit für eine neue Sicherung!' : '') : 'Noch nie gesichert.') + '</div>' +
      (dauerhaft === null ? '' : '<div class="' + (dauerhaft ? 'ok' : 'hinweis-klein') + '">' + (dauerhaft ? 'Der Browser bewahrt die Daten dauerhaft auf.' : 'Der Browser darf die Daten bei Platzmangel löschen – regelmäßig sichern.') + '</div>');
    $('#el-speicherfehler').hidden = !ZZ.speicherFehler;
  }

  Object.assign(G, { aussehenAendern, eltern, elternTor });
})();
