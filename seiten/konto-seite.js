/* =====================================================================
   ZAHLENZAUBER – Anmeldung für die Zusatzseiten (Elternportal, Admin)
   Eigenständig (ohne Spiel). Nutzt dieselbe Anmeldung wie das Spiel:
   localStorage['zahlenzauber.konto'] – gleicher Ursprung = gleiche Sitzung.
   ===================================================================== */
(function () {
  'use strict';
  const S = window.ZZ && ZZ.server || {};
  const KEY = 'zahlenzauber.konto';

  function sitzung() { try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); return s && s.url === S.url ? s : null; } catch (e) { return null; } }
  function sitzungSetzen(s) { try { if (s) localStorage.setItem(KEY, JSON.stringify(s)); else localStorage.removeItem(KEY); } catch (e) { /* Speicher gesperrt */ } }
  function ausAntwort(a) {
    return { url: S.url, zugang: a.access_token, erneuern: a.refresh_token, ablauf: Date.now() + (Number(a.expires_in) || 3600) * 1000,
      nutzer: a.user ? { id: a.user.id, email: a.user.email } : null };
  }
  async function anfrage(pfad, opt) {
    const o = opt || {};
    const kopf = { apikey: S.schluessel, 'Content-Type': 'application/json' };
    if (o.zugang) kopf.Authorization = 'Bearer ' + o.zugang;
    if (o.kopf) Object.keys(o.kopf).forEach(k => { kopf[k] = o.kopf[k]; });
    let antwort;
    try { antwort = await fetch(S.url + pfad, { method: o.methode || 'GET', headers: kopf, body: o.daten !== undefined ? JSON.stringify(o.daten) : undefined }); }
    catch (e) { const f = new Error('offline'); f.offline = true; throw f; }
    const text = await antwort.text();
    let json = null; try { json = text ? JSON.parse(text) : null; } catch (e) { json = null; }
    if (!antwort.ok) {
      const f = new Error((json && (json.msg || json.error_description || json.message || json.error)) || ('Fehler ' + antwort.status));
      f.status = antwort.status; f.code = json && (json.error_code || json.code); throw f;
    }
    return json;
  }
  async function zugang() {
    let s = sitzung(); if (!s) return null;
    if (s.ablauf - 60000 > Date.now()) return s.zugang;
    try {
      const a = await anfrage('/auth/v1/token?grant_type=refresh_token', { methode: 'POST', daten: { refresh_token: s.erneuern } });
      s = ausAntwort(a); sitzungSetzen(s); return s.zugang;
    } catch (e) { if (!e.offline) sitzungSetzen(null); throw e; }
  }
  async function anmelden(email, passwort) {
    sitzungSetzen(ausAntwort(await anfrage('/auth/v1/token?grant_type=password', { methode: 'POST', daten: { email, password: passwort } })));
  }
  async function abmelden() {
    const s = sitzung();
    try { if (s) await anfrage('/auth/v1/logout', { methode: 'POST', zugang: s.zugang }); } catch (e) { /* trotzdem abmelden */ }
    sitzungSetzen(null);
    try { localStorage.removeItem('zahlenzauber.regeln'); } catch (e) { /* egal */ }
  }
  /* REST mit Anmeldung */
  async function rest(pfad, opt) { return anfrage('/rest/v1/' + pfad, Object.assign({}, opt || {}, { zugang: await zugang() })); }
  async function auth(pfad, opt) { return anfrage('/auth/v1/' + pfad, Object.assign({}, opt || {}, { zugang: await zugang() })); }
  function sitzungUebernehmen(a) { sitzungSetzen(ausAntwort(a)); }
  /* Sicherheitsstufe der Anmeldung aus dem Token (nur für die Anzeige; geprüft wird auf dem Server) */
  function stufe() {
    const s = sitzung();
    try { return JSON.parse(atob(s.zugang.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).aal || 'aal1'; } catch (e) { return 'aal1'; }
  }
  async function rpc(name, args) { return anfrage('/rest/v1/rpc/' + name, { methode: 'POST', zugang: await zugang(), daten: args || {} }); }

  function deutsch(e) {
    const m = String(e && e.message || '').toLowerCase(), c = String(e && e.code || '');
    if (e && e.offline) return 'Keine Verbindung zum Internet.';
    if (c === 'invalid_credentials' || m.indexOf('invalid login') >= 0) return 'E-Mail oder Passwort stimmt nicht.';
    if (c === 'email_not_confirmed' || m.indexOf('not confirmed') >= 0) return 'Bitte zuerst die E-Mail bestätigen (Link in der Mail), dann anmelden.';
    if (c === 'mfa_verification_failed' || m.indexOf('invalid totp') >= 0) return 'Der Code stimmt nicht. Bitte den aktuellen Code aus der App eingeben.';
    if (c === '42501' || m.indexOf('kein zugriff') >= 0) return 'Kein Zugriff.';
    if (c === 'PGRST202' || m.indexOf('could not find the function') >= 0) return 'Die Datenbank ist noch nicht eingerichtet (supabase/plus.sql ausführen).';
    return 'Das hat nicht geklappt (' + (e && e.message || 'unbekannter Fehler') + ').';
  }
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = s => document.querySelector(s);

  /* Anmeldeformular in ein Element zeichnen; fertig() nach Erfolg */
  function anmeldeFormular(ziel, titel, fertig) {
    ziel.innerHTML = '<div class="karte schmal"><h2>' + esc(titel) + '</h2>' +
      '<p class="leise">Mit dem Elternkonto aus dem Spiel anmelden.</p>' +
      '<label>E-Mail<input id="an-mail" type="email" autocomplete="username"></label>' +
      '<label>Passwort<input id="an-pw" type="password" autocomplete="current-password"></label>' +
      '<div class="fehler" id="an-fehler" hidden></div>' +
      '<button class="knopf" id="an-los">Anmelden</button>' +
      '<p class="leise">Noch kein Konto oder Passwort vergessen? Im Spiel unter <b>Eltern → Elternkonto</b>.</p></div>';
    const los = async () => {
      const f = $('#an-fehler'); f.hidden = true;
      $('#an-los').disabled = true;
      try { await anmelden($('#an-mail').value.trim(), $('#an-pw').value); fertig(); }
      catch (e) { f.textContent = deutsch(e); f.hidden = false; }
      finally { const b = $('#an-los'); if (b) b.disabled = false; }
    };
    $('#an-los').onclick = los;
    $('#an-pw').onkeydown = e => { if (e.key === 'Enter') los(); };
  }

  window.KS = { S, aktiv: () => !!(S.url && S.schluessel), sitzung, zugang, anmelden, abmelden, rest, rpc, auth, sitzungUebernehmen, stufe, deutsch, esc, $, anmeldeFormular };
})();
