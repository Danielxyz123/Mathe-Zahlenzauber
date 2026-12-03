/* =====================================================================
   ZAHLENZAUBER – Verwaltung (admin.html, nirgends verlinkt)
   Schutz liegt auf dem Server: alle admin_*-Funktionen prüfen public.admins (supabase/plus.sql).
   Zeigt nur Konten und Kennzahlen – keine Kindernamen, keine Spielinhalte.
   Zweiter Faktor (TOTP, Supabase MFA) ist Pflicht: admin_pruefen verlangt aal2.
   Erstes Öffnen → QR-Code einrichten, danach bei jeder Anmeldung 6-stelliger Code.
   ===================================================================== */
(function () {
  'use strict';
  const { $, esc, rpc, deutsch, sitzung, abmelden, anmeldeFormular } = KS;
  const inhalt = $('#inhalt');
  const D = { konten: [], akt: [], prot: [], filter: '', offen: null, meldung: null };
  const datum = s => s ? new Date(s).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: '2-digit' }) : '–';
  const tageHer = s => s ? Math.floor((Date.now() - new Date(s).getTime()) / 86400000) : null;
  const heute = () => new Date().toISOString().slice(0, 10);

  async function laden() {
    inhalt.innerHTML = '<p class="leise">Wird geladen …</p>';
    try {
      const ich = await rpc('mein_plus');
      if (!ich || !ich.admin) { inhalt.innerHTML = '<div class="karte schmal"><h2>Kein Zugriff</h2><p>Dieses Konto ist nicht als Admin eingetragen.</p></div>'; return; }
      if (KS.stufe() !== 'aal2') return zweiterFaktor();
      const r = await Promise.all([rpc('admin_konten'), rpc('admin_aktivitaet'), rpc('admin_protokoll_lesen')]);
      D.konten = r[0] || []; D.akt = r[1] || []; D.prot = r[2] || [];
      zeichnen();
    } catch (e) {
      if (!sitzung()) return start();
      inhalt.innerHTML = '<div class="karte"><div class="fehler">' + esc(deutsch(e)) + '</div><button class="knopf" id="nochmal">Nochmal</button></div>';
      $('#nochmal').onclick = laden;
    }
  }

  function kennzahlen() {
    const k = D.konten;
    const aktiv7 = k.filter(x => x.aufgaben_7 > 0).length;
    const aktiv30 = k.filter(x => { const t = tageHer(x.letzter_abgleich); return t !== null && t < 30; }).length;
    const z = (w, t) => '<div class="zahl"><b>' + w + '</b><span>' + t + '</span></div>';
    return '<div class="zahlen">' + z(k.length, 'Konten') + z(aktiv7, 'aktiv (7 Tage)') + z(aktiv30, 'Abgleich (30 Tage)') +
      z(k.reduce((s, x) => s + (x.kinder || 0), 0), 'Kinder') + z(k.filter(x => x.plus_aktiv).length, 'Plus aktiv') +
      z(k.reduce((s, x) => s + Number(x.aufgaben_7 || 0), 0), 'Aufgaben (7 Tage)') + '</div>';
  }

  function aktivitaet() {
    const nach = {}; D.akt.forEach(a => { nach[a.tag] = a; });
    const tage = []; let max = 1;
    for (let i = 29; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); const k = d.toISOString().slice(0, 10); const a = nach[k] || { aufgaben: 0, konten: 0 }; tage.push({ k, d, a: Number(a.aufgaben) || 0, n: Number(a.konten) || 0 }); }
    tage.forEach(t => { if (t.a > max) max = t.a; });
    return '<div class="balken" style="gap:3px">' + tage.map(t =>
      '<div class="tag" title="' + t.k + ': ' + t.a + ' Aufgaben, ' + t.n + ' Konten"><div class="saeule" style="height:' + Math.round(90 * t.a / max) + '%"><i style="height:100%;background:#5b4bc4"></i></div>' + (t.d.getDate() === 1 || t.d.getDay() === 1 ? t.d.getDate() + '.' : '') + '</div>').join('') + '</div>' +
      '<p class="leise" style="margin-top:0">Gelöste Aufgaben pro Tag (alle Konten, letzte 30 Tage). Höchstwert: ' + max + '.</p>';
  }

  function kontenTabelle() {
    const f = D.filter.toLowerCase();
    const liste = D.konten.filter(k => !f || String(k.email || '').toLowerCase().indexOf(f) >= 0);
    let h = '<div class="tabelle"><table><thead><tr><th>E-Mail</th><th>angelegt</th><th>zuletzt</th><th>Kinder</th><th>Aufgaben 7 T. / ges.</th><th>Plus</th><th></th></tr></thead><tbody>';
    liste.forEach(k => {
      const plus = k.plus_aktiv ? '<span class="marke plus">bis ' + (k.plus_bis ? datum(k.plus_bis) : 'unbegrenzt') + '</span>'
        : k.plus_bis ? '<span class="marke aus">abgelaufen ' + datum(k.plus_bis) + '</span>' : '–';
      h += '<tr><td>' + esc(k.email) + (k.ist_admin ? ' <span class="marke">Admin</span>' : '') + (k.plus_notiz ? '<br><span class="leise">' + esc(k.plus_notiz) + '</span>' : '') + '</td>' +
        '<td>' + datum(k.angelegt) + '</td><td>' + datum(k.letzter_abgleich || k.letzte_anmeldung) + '</td><td>' + (k.kinder || 0) + '</td>' +
        '<td>' + (k.aufgaben_7 || 0) + ' / ' + (k.aufgaben || 0) + '</td><td>' + plus + '</td>' +
        '<td><button class="knopf hell klein" data-plus="' + esc(k.user_id) + '">Plus …</button></td></tr>';
      if (D.offen === k.user_id) {
        h += '<tr><td colspan="7"><div class="plusbox" style="margin:0"><b>Plus für ' + esc(k.email) + '</b>' +
          '<div class="reihe" style="margin-top:8px"><label style="margin:0">bis (leer = unbegrenzt) <input type="date" id="p-bis" value="' + esc(k.plus_bis || '') + '" min="' + heute() + '"></label>' +
          '<label style="margin:0;flex:1 1 200px">Notiz <input id="p-notiz" value="' + esc(k.plus_notiz || '') + '" placeholder="z. B. Testfamilie"></label></div>' +
          '<div class="reihe" style="margin-top:10px"><button class="knopf hell klein" data-bis="14">14 Tage</button><button class="knopf hell klein" data-bis="31">1 Monat</button><button class="knopf hell klein" data-bis="365">1 Jahr</button></div>' +
          '<div class="reihe" style="margin-top:10px"><button class="knopf gruen" id="p-setzen">Plus speichern</button>' +
          (k.plus_bis || k.plus_aktiv ? '<button class="knopf rot" id="p-ende">Plus beenden</button>' : '') +
          '<button class="knopf hell" id="p-zu">Abbrechen</button></div></div></td></tr>';
      }
    });
    if (!liste.length) h += '<tr><td colspan="7" class="leise">Keine Konten gefunden.</td></tr>';
    return h + '</tbody></table></div>';
  }

  function protokoll() {
    if (!D.prot.length) return '<p class="leise">Noch keine Einträge.</p>';
    return '<div class="tabelle"><table><thead><tr><th>Zeit</th><th>Admin</th><th>Konto</th><th>Aktion</th></tr></thead><tbody>' +
      D.prot.slice(0, 50).map(p => '<tr><td>' + new Date(p.zeit).toLocaleString('de-DE') + '</td><td>' + esc(p.admin_email) + '</td><td>' + esc(p.email) + '</td><td>' +
        (p.aktion === 'plus_setzen' ? 'Plus bis ' + (p.details && p.details.bis ? datum(p.details.bis) : 'unbegrenzt') + (p.details && p.details.notiz ? ' (' + esc(p.details.notiz) + ')' : '') : p.aktion === 'plus_beenden' ? 'Plus beendet' : esc(p.aktion)) + '</td></tr>').join('') +
      '</tbody></table></div>';
  }

  function zeichnen() {
    let h = D.meldung ? '<div class="' + D.meldung.art + '">' + esc(D.meldung.text) + '</div>' : '';
    h += '<div class="karte"><div class="reihe"><h2 style="margin:0;flex:1 1 auto">Überblick</h2><button class="knopf hell klein" id="neu">Aktualisieren</button></div>' + kennzahlen() + aktivitaet() + '</div>';
    h += '<div class="karte"><div class="reihe"><h2 style="margin:0;flex:1 1 auto">Konten</h2><input id="suche" type="search" placeholder="E-Mail suchen" value="' + esc(D.filter) + '"></div>' + kontenTabelle() + '</div>';
    h += '<div class="karte"><h2>Protokoll</h2>' + protokoll() + '</div>';
    inhalt.innerHTML = h;
    $('#neu').onclick = () => { D.meldung = null; laden(); };
    const s = $('#suche');
    s.oninput = () => { D.filter = s.value; const pos = s.selectionStart; zeichnen(); const n = $('#suche'); n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) { /* egal */ } };
    inhalt.querySelectorAll('[data-plus]').forEach(b => { b.onclick = () => { D.offen = D.offen === b.getAttribute('data-plus') ? null : b.getAttribute('data-plus'); zeichnen(); }; });
    if (D.offen) verdrahtePlus();
  }

  function verdrahtePlus() {
    const ziel = D.offen, k = D.konten.filter(x => x.user_id === ziel)[0];
    inhalt.querySelectorAll('[data-bis]').forEach(b => {
      b.onclick = () => { const d = new Date(); d.setDate(d.getDate() + Number(b.getAttribute('data-bis'))); $('#p-bis').value = d.toISOString().slice(0, 10); };
    });
    $('#p-zu').onclick = () => { D.offen = null; zeichnen(); };
    $('#p-setzen').onclick = async () => {
      const bis = $('#p-bis').value || null;
      if (bis && bis < heute()) { D.meldung = { art: 'fehler', text: 'Das Datum liegt in der Vergangenheit.' }; return zeichnen(); }
      try { await rpc('admin_plus_setzen', { ziel, neu_bis: bis, neu_notiz: $('#p-notiz').value.trim() || null }); D.meldung = { art: 'ok', text: 'Plus für ' + k.email + ' gespeichert.' }; D.offen = null; }
      catch (e) { D.meldung = { art: 'fehler', text: deutsch(e) }; }
      laden();
    };
    const ende = $('#p-ende');
    if (ende) ende.onclick = async () => {
      if (!window.confirm('Plus für ' + k.email + ' beenden?')) return;
      try { await rpc('admin_plus_beenden', { ziel }); D.meldung = { art: 'ok', text: 'Plus für ' + k.email + ' beendet.' }; D.offen = null; }
      catch (e) { D.meldung = { art: 'fehler', text: deutsch(e) }; }
      laden();
    };
  }

  /* Zweiter Faktor: einrichten (QR-Code) oder Code abfragen; danach gilt die Sitzung als aal2 */
  async function zweiterFaktor() {
    const nutzer = await KS.auth('user');
    const totp = (nutzer && nutzer.factors || []).filter(f => f.factor_type === 'totp');
    let faktor = totp.filter(f => f.status === 'verified')[0], neu = null;
    if (!faktor) {
      for (const f of totp) await KS.auth('factors/' + encodeURIComponent(f.id), { methode: 'DELETE' }).catch(() => null);   // halb eingerichtete Reste
      neu = await KS.auth('factors', { methode: 'POST', daten: { factor_type: 'totp', friendly_name: 'Zahlenzauber Admin ' + new Date().toISOString().slice(0, 10) } });
      faktor = neu;
    }
    inhalt.innerHTML = '<div class="karte schmal"><h2>' + (neu ? 'Zweiten Faktor einrichten' : 'Bestätigung') + '</h2>' +
      (neu ? '<p>Die Verwaltung ist zusätzlich mit einer Authenticator-App geschützt (z. B. Google Authenticator, Aegis, 1Password). QR-Code scannen und den angezeigten Code eingeben.</p>' +
        '<p style="text-align:center"><img alt="QR-Code" width="200" height="200" src="' + esc(neu.totp && neu.totp.qr_code || '') + '"></p>' +
        '<p class="leise">Kein Scannen möglich? Schlüssel von Hand eingeben: <code style="word-break:break-all">' + esc(neu.totp && neu.totp.secret || '') + '</code></p>'
        : '<p>Bitte den 6-stelligen Code aus Ihrer Authenticator-App eingeben.</p>') +
      '<label>Code<input id="mfa-code" inputmode="numeric" autocomplete="one-time-code" maxlength="6"></label>' +
      '<div class="fehler" id="mfa-fehler" hidden></div><button class="knopf" id="mfa-los">Bestätigen</button></div>';
    const feld = $('#mfa-code'); feld.focus();
    const los = async () => {
      const f = $('#mfa-fehler'), b = $('#mfa-los'); f.hidden = true; b.disabled = true;
      try {
        const id = encodeURIComponent(faktor.id);
        const ch = await KS.auth('factors/' + id + '/challenge', { methode: 'POST', daten: {} });
        KS.sitzungUebernehmen(await KS.auth('factors/' + id + '/verify', { methode: 'POST', daten: { challenge_id: ch.id, code: feld.value.replace(/\s/g, '') } }));
        laden();
      } catch (e) { f.textContent = deutsch(e); f.hidden = false; b.disabled = false; feld.select(); }
    };
    $('#mfa-los').onclick = los;
    feld.onkeydown = e => { if (e.key === 'Enter') los(); };
  }

  function start() {
    const s = sitzung();
    $('#abmelden').hidden = !s;
    $('#wer').textContent = s && s.nutzer ? s.nutzer.email : '';
    if (!KS.aktiv()) { inhalt.innerHTML = '<div class="karte">Kein Server eingerichtet.</div>'; return; }
    if (!s) return anmeldeFormular(inhalt, 'Verwaltung', start);
    laden();
  }
  $('#abmelden').onclick = async () => { await abmelden(); start(); };
  start();
})();
