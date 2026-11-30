/* =====================================================================
   ZAHLENZAUBER – Elternkonto (Supabase): Anmelden und Spielstand abgleichen
   - Freiwillig. Ohne Anmeldung bleibt alles wie bisher im Browser-Speicher.
   - Ein Konto pro Familie (E-Mail + Passwort). Gespeichert wird der ganze Spielstand
     des Geräts (alle Kinder-Profile) als ein Datensatz in public.spielstaende.
   - Abgleich: Jeder Stand hat einen Zeitstempel (Z.D.gespeichertAm). Z.D.abgleichStand merkt,
     bei welchem Stand Gerät und Server zuletzt gleich waren.
       Server neuer, Gerät unverändert → Server übernehmen.
       Gerät neuer, Server unverändert → hochladen.
       Beide geändert → Eltern fragen, welcher Stand bleiben soll.
   - Kein fremdes Paket: direkte Aufrufe der Supabase-Schnittstellen (läuft auch auf Safari 15).
   - Anmeldung liegt getrennt vom Spielstand unter localStorage['zahlenzauber.konto'].
   ===================================================================== */
(function () {
  'use strict';
  const G = ZZ.spiel, Z = G.zustand;
  const S = ZZ.server || {};
  const KEY = 'zahlenzauber.konto';
  const esc = (...a) => G.esc(...a);
  const aktiv = () => !!(S.url && S.schluessel);
  const K = { status: 'abgemeldet', meldung: '', letzter: null };     // abgemeldet | bereit | laeuft | offline | fehler

  /* ---------- Sitzung ---------- */
  function sitzung() { try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); return s && s.url === S.url ? s : null; } catch (e) { return null; } }
  function sitzungSetzen(s) { try { if (s) localStorage.setItem(KEY, JSON.stringify(s)); else localStorage.removeItem(KEY); } catch (e) { /* Speicher gesperrt */ } }
  function ausAntwort(a) {
    return { url: S.url, zugang: a.access_token, erneuern: a.refresh_token, ablauf: Date.now() + (Number(a.expires_in) || 3600) * 1000,
      nutzer: a.user ? { id: a.user.id, email: a.user.email } : null };
  }

  /* ---------- Schnittstelle ---------- */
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
  /* gültiger Zugang (erneuert ihn bei Bedarf) */
  async function zugang() {
    let s = sitzung(); if (!s) return null;
    if (s.ablauf - 60000 > Date.now()) return s.zugang;
    try {
      const a = await anfrage('/auth/v1/token?grant_type=refresh_token', { methode: 'POST', daten: { refresh_token: s.erneuern } });
      s = ausAntwort(a); sitzungSetzen(s); return s.zugang;
    } catch (e) {
      if (!e.offline) { sitzungSetzen(null); K.status = 'abgemeldet'; }
      throw e;
    }
  }
  const nutzerId = () => { const s = sitzung(); return s && s.nutzer && s.nutzer.id; };

  /* Fehlermeldungen der Schnittstelle in verständliches Deutsch */
  function deutsch(e) {
    const m = String(e && e.message || '').toLowerCase(), c = String(e && e.code || '');
    if (e && e.offline) return 'Keine Verbindung zum Internet.';
    if (c === 'invalid_credentials' || m.indexOf('invalid login') >= 0) return 'E-Mail oder Passwort stimmt nicht.';
    if (c === 'email_not_confirmed' || m.indexOf('not confirmed') >= 0) return 'Bitte zuerst die E-Mail bestätigen (Link in der Mail), dann anmelden.';
    if (c === 'user_already_exists' || m.indexOf('already registered') >= 0) return 'Für diese E-Mail gibt es schon ein Konto. Bitte anmelden.';
    if (c === 'weak_password' || m.indexOf('password should') >= 0) return 'Das Passwort ist zu kurz oder zu einfach (mindestens 8 Zeichen).';
    if (c === 'over_email_send_rate_limit' || m.indexOf('rate limit') >= 0) return 'Gerade wurden zu viele E-Mails verschickt. Bitte später noch einmal versuchen.';
    if (m.indexOf('invalid') >= 0 && m.indexOf('email') >= 0) return 'Die E-Mail-Adresse ist ungültig.';
    return 'Das hat nicht geklappt (' + (e && e.message || 'unbekannter Fehler') + ').';
  }
  const zurueckAdresse = () => location.origin + location.pathname;

  /* ---------- Anmelden, Registrieren, Passwort ---------- */
  async function anmelden(email, passwort) {
    const a = await anfrage('/auth/v1/token?grant_type=password', { methode: 'POST', daten: { email, password: passwort } });
    sitzungSetzen(ausAntwort(a)); K.status = 'bereit';
    await abgleichen('anmeldung');
  }
  async function registrieren(email, passwort) {
    const a = await anfrage('/auth/v1/signup?redirect_to=' + encodeURIComponent(zurueckAdresse()), { methode: 'POST', daten: { email, password: passwort } });
    if (a && a.access_token) { sitzungSetzen(ausAntwort(a)); K.status = 'bereit'; await abgleichen('anmeldung'); return 'angemeldet'; }
    return 'bestaetigen';      // Supabase schickt eine Bestätigungs-Mail
  }
  async function passwortVergessen(email) {
    await anfrage('/auth/v1/recover?redirect_to=' + encodeURIComponent(zurueckAdresse()), { methode: 'POST', daten: { email } });
  }
  async function passwortSetzen(neu) {
    await anfrage('/auth/v1/user', { methode: 'PUT', zugang: await zugang(), daten: { password: neu } });
  }
  async function abmelden() {
    try { const z = await zugang(); if (z) await anfrage('/auth/v1/logout', { methode: 'POST', zugang: z }); } catch (e) { /* trotzdem lokal abmelden */ }
    sitzungSetzen(null); K.status = 'abgemeldet'; delete Z.D.abgleichStand; G.speichern();
  }
  async function kontoLoeschen() {
    await anfrage('/rest/v1/rpc/konto_loeschen', { methode: 'POST', zugang: await zugang(), daten: {} });
    sitzungSetzen(null); K.status = 'abgemeldet'; delete Z.D.abgleichStand; G.speichern();
  }

  /* ---------- Abgleich ---------- */
  async function serverLesen() {
    const r = await anfrage('/rest/v1/spielstaende?select=daten,stand&user_id=eq.' + encodeURIComponent(nutzerId()), { zugang: await zugang() });
    return r && r[0] ? r[0] : null;
  }
  async function serverStand() {
    const r = await anfrage('/rest/v1/spielstaende?select=stand&user_id=eq.' + encodeURIComponent(nutzerId()), { zugang: await zugang() });
    return r && r[0] ? Number(r[0].stand) : null;
  }
  async function hochladen() {
    const stand = Z.D.gespeichertAm || Date.now();
    const daten = Object.assign({}, Z.D); delete daten.abgleichStand; delete daten.speicherdatei;
    daten.geraet = geraetId();
    await anfrage('/rest/v1/spielstaende?on_conflict=user_id', { methode: 'POST', zugang: await zugang(),
      kopf: { Prefer: 'resolution=merge-duplicates,return=minimal' }, daten: { user_id: nutzerId(), daten, stand } });
    Z.D.abgleichStand = stand;
    // Während des Hochladens weitergespielt? Dann den neueren Zeitstempel behalten und gleich nachladen
    if ((Z.D.gespeichertAm || 0) > stand) nochmal = true; else Z.D.gespeichertAm = stand;
    ZZ.speichern();
  }
  /* Kennung dieses Geräts: ein Stand, den dieses Gerät selbst hochgeladen hat, ist nie ein Konflikt */
  function geraetId() {
    let id = null;
    try { id = localStorage.getItem('zahlenzauber.geraet'); if (!id) { id = 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); localStorage.setItem('zahlenzauber.geraet', id); } }
    catch (e) { id = id || 'unbekannt'; }
    return id;
  }
  /* Server-Stand übernehmen: geprüft wie eine Sicherungsdatei, dann neu starten */
  let neuLaden = false;
  function uebernehmen(row, still, anlass) {
    const p = G.sicherungPruefen(JSON.stringify(row.daten));
    if (!p.ok) throw new Error('Spielstand auf dem Server ist beschädigt: ' + p.fehler);
    const d = p.daten; d.gespeichertAm = Number(row.stand); d.abgleichStand = Number(row.stand);
    // Welches Kind spielt, gilt nur für dieses Gerät: nach der Anmeldung Kind wählen lassen,
    // sonst das hier aktive Kind behalten (nicht das vom anderen Gerät übernehmen)
    const hier = Z.D.aktiv;
    d.aktiv = anlass !== 'anmeldung' && d.profile.some(x => x.id === hier) ? hier : null;
    neuLaden = true;      // ab jetzt nichts mehr aus dem alten Zustand speichern
    localStorage.setItem(ZZ.KEY, JSON.stringify(d));
    if (!still) G.overlay('<h2>Spielstand geladen</h2><p>Der Spielstand aus dem Elternkonto wird geladen …</p>', 'fest');
    setTimeout(() => location.reload(), still ? 50 : 900);
  }
  /* Kurzbeschreibung je Kind, damit Eltern die Stände unterscheiden können */
  const namen = d => (d && Array.isArray(d.profile) ? d.profile.map(x => esc(x.name) + ': ' + ((x.statistik && x.statistik.aufgaben) || 0) + ' Aufgaben, ' + (x.muenzen || 0) + ' Münzen').join('<br>') : '') || 'keine Kinder';
  const zeit = ms => { const d = new Date(Number(ms)); return isNaN(d) || !ms ? 'unbekannt' : d.toLocaleString('de-DE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); };

  function konfliktFragen(row) {
    return new Promise(fertig => {
      const k = G.overlay('<h2>Welchen Spielstand behalten?</h2><p>Auf diesem Gerät und im Elternkonto gibt es verschiedene Spielstände.</p>' +
        '<div class="konto-wahl"><button class="knopf" id="kw-server"><b>Aus dem Elternkonto</b><small>' + namen(row.daten) + '<br>Stand: ' + esc(zeit(row.stand)) + '</small></button>' +
        '<button class="knopf hell" id="kw-geraet"><b>Von diesem Gerät</b><small>' + namen(Z.D) + '<br>Stand: ' + esc(zeit(Z.D.gespeichertAm)) + '</small></button></div>' +
        '<p class="anleitung">Der andere Stand wird dabei ersetzt. Tipp: Vorher im Elternbereich „Spielstand sichern“.</p>', 'fest');
      k.querySelector('#kw-server').onclick = () => { G.schliesseOverlay(); fertig('server'); };
      k.querySelector('#kw-geraet').onclick = () => { G.schliesseOverlay(); fertig('geraet'); };
    });
  }

  let laeuft = false, nochmal = false, spaeter = false;
  // Aufgeschobene Rückfrage nach dem Kampf auf der Karte stellen
  ZZ.bei('karte', () => { if (spaeter && sitzung()) { spaeter = false; setTimeout(() => abgleichen('manuell'), 300); } });
  async function abgleichen(anlass) {
    if (!aktiv() || !sitzung()) { K.status = 'abgemeldet'; return; }
    if (laeuft) { nochmal = true; return; }
    laeuft = true; K.status = 'laeuft'; zeigeStatus();
    try {
      const basis = Z.D.abgleichStand || 0, lokal = Z.D.gespeichertAm || 0, hatLokal = (Z.D.profile || []).length > 0;
      if (anlass === 'speichern') {
        // schneller Weg: nur den Zeitstempel prüfen, dann hochladen
        const st = await serverStand();
        if (st === null || st <= basis) { if (hatLokal) await hochladen(); }
        else { const row = await serverLesen(); await entscheiden(row, basis, lokal, hatLokal, anlass); }
      } else {
        const row = await serverLesen();
        if (!row) { if (hatLokal) await hochladen(); }
        else await entscheiden(row, basis, lokal, hatLokal, anlass);
      }
      K.status = 'bereit'; K.meldung = ''; K.letzter = Date.now();
    } catch (e) {
      K.status = e.offline ? 'offline' : sitzung() ? 'fehler' : 'abgemeldet'; K.meldung = deutsch(e);
      console.warn('[Zahlenzauber] Abgleich', e);
    }
    laeuft = false; zeigeStatus();
    if (nochmal) { nochmal = false; abgleichen('speichern'); }
  }
  async function entscheiden(row, basis, lokal, hatLokal, anlass) {
    const st = Number(row.stand) || 0;
    if (st === lokal && st === basis) return;                                  // alles gleich
    const serverNeu = st > basis, lokalNeu = lokal > basis;
    if (!hatLokal) return uebernehmen(row, anlass === 'start', anlass);                // Gerät leer → Konto übernehmen
    if (!basis && anlass !== 'anmeldung' && st === lokal) { Z.D.abgleichStand = st; ZZ.speichern(); return; }
    if (serverNeu && !lokalNeu && basis) return uebernehmen(row, anlass === 'start', anlass);
    if (lokalNeu && !serverNeu) return hochladen();
    // beide geändert (oder erste Anmeldung mit Daten auf beiden Seiten)
    if (JSON.stringify(row.daten.profile) === JSON.stringify(Z.D.profile)) { Z.D.abgleichStand = st; Z.D.gespeichertAm = Math.max(st, lokal); ZZ.speichern(); return hochladen(); }
    if (row.daten && row.daten.geraet === geraetId()) return hochladen();     // eigener älterer Stand
    if (Z.kampf) { spaeter = true; return; }                                    // nie mitten in einer Aufgabe fragen
    const wahl = await konfliktFragen(row);
    if (wahl === 'server') return uebernehmen(row, false, anlass);
    Z.D.gespeichertAm = Date.now(); return hochladen();
  }

  /* Nach jedem Speichern im Spiel kurz warten, dann hochladen */
  let timer = null;
  const speichernAlt = G.speichern;
  G.speichern = function () {
    const r = speichernAlt.apply(this, arguments);
    if (aktiv() && sitzung()) { clearTimeout(timer); timer = setTimeout(() => abgleichen('speichern'), 2500); }
    return r;
  };
  window.addEventListener('online', () => { if (aktiv() && sitzung()) abgleichen('speichern'); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && aktiv() && sitzung() && !ZZ.spiel.zustand.kampf) abgleichen('sichtbar'); });

  /* ---------- Rückkehr aus E-Mail-Links (Bestätigung, Passwort zurücksetzen) ---------- */
  async function linkAuswerten() {
    if (!aktiv() || !location.hash || location.hash.indexOf('=') < 0) return false;
    const h = {}; location.hash.slice(1).split('&').forEach(t => { const i = t.indexOf('='); if (i > 0) h[decodeURIComponent(t.slice(0, i))] = decodeURIComponent(t.slice(i + 1).replace(/\+/g, ' ')); });
    if (!h.access_token && !h.error && !h.error_description) return false;
    history.replaceState(null, '', location.pathname + location.search);
    if (h.error || h.error_description) { meldung('Link ungültig', (h.error_description || h.error) + '. Bitte noch einmal versuchen.'); return true; }
    const s = { url: S.url, zugang: h.access_token, erneuern: h.refresh_token, ablauf: Date.now() + (Number(h.expires_in) || 3600) * 1000, nutzer: null };
    sitzungSetzen(s);
    try { const u = await anfrage('/auth/v1/user', { zugang: h.access_token }); s.nutzer = { id: u.id, email: u.email }; sitzungSetzen(s); }
    catch (e) { sitzungSetzen(null); meldung('Anmeldung fehlgeschlagen', deutsch(e)); return true; }
    K.status = 'bereit';
    if (h.type === 'recovery') neuesPasswortDialog();
    else { G.sprechToast('E-Mail bestätigt – du bist angemeldet.'); await abgleichen('anmeldung'); zurKindwahl(); }
    return true;
  }

  /* ---------- Fenster ---------- */
  function meldung(titel, text) {
    const k = G.overlay('<h2>' + esc(titel) + '</h2><p>' + esc(text) + '</p><div class="reihe"><button class="knopf" id="m-ok">OK</button></div>');
    k.querySelector('#m-ok').onclick = G.schliesseOverlay;
  }
  function neuesPasswortDialog() {
    const k = G.overlay('<h2>Neues Passwort</h2><p>Bitte ein neues Passwort für das Elternkonto wählen (mindestens 8 Zeichen).</p>' +
      '<input class="feld" id="np-pw" type="password" autocomplete="new-password" placeholder="Neues Passwort">' +
      '<input class="feld" id="np-pw2" type="password" autocomplete="new-password" placeholder="Neues Passwort wiederholen"><p class="konto-fehler" id="np-f"></p>' +
      '<div class="reihe"><button class="knopf gruen" id="np-ok">Speichern</button></div>', 'fest');
    k.querySelector('#np-ok').onclick = async () => {
      const pw = k.querySelector('#np-pw').value;
      if (pw.length < 8) { k.querySelector('#np-f').textContent = 'Mindestens 8 Zeichen.'; return; }
      if (pw !== k.querySelector('#np-pw2').value) { k.querySelector('#np-f').textContent = 'Die beiden Passwörter sind nicht gleich.'; return; }
      try { await passwortSetzen(pw); G.schliesseOverlay(); G.sprechToast('Neues Passwort gespeichert.'); abgleichen('anmeldung'); }
      catch (e) { k.querySelector('#np-f').textContent = deutsch(e); }
    };
  }
  /* Anmelde-/Registrier-Fenster (Startbildschirm und Elternbereich) */
  function anmeldeDialog(modus) {
    let m = modus || 'anmelden';
    const k = G.overlay('<div id="konto-dlg"></div>', 'fest');
    const box = k.querySelector('#konto-dlg');
    const zeichnen = () => {
      const reg = m === 'registrieren', verg = m === 'vergessen';
      box.innerHTML = '<h2>' + (reg ? 'Elternkonto anlegen' : verg ? 'Passwort vergessen' : 'Mit Elternkonto anmelden') + '</h2>' +
        '<p class="anleitung">' + (reg ? 'Mit einem Elternkonto sind alle Kinder-Profile auf jedem Gerät dabei. Gespeichert werden nur die E-Mail-Adresse und der Spielstand (Spitznamen und Fortschritt).'
          : verg ? 'Wir schicken einen Link, mit dem du ein neues Passwort setzen kannst.' : 'Dann sind alle Kinder-Profile deiner Familie auf diesem Gerät.') + '</p>' +
        '<input class="feld" id="k-mail" type="email" autocomplete="email" inputmode="email" placeholder="E-Mail-Adresse der Eltern">' +
        (verg ? '' : '<input class="feld" id="k-pw" type="password" autocomplete="' + (reg ? 'new-password' : 'current-password') + '" placeholder="Passwort' + (reg ? ' (mindestens 8 Zeichen)' : '') + '">') +
        (reg ? '<input class="feld" id="k-pw2" type="password" autocomplete="new-password" placeholder="Passwort wiederholen">' : '') +
        (reg ? '<label class="konto-ok"><input type="checkbox" id="k-ok"><span>Ich bin erziehungsberechtigt und habe die <a href="datenschutz.html" target="_blank" rel="noopener">Datenschutzerklärung</a> gelesen.</span></label>' : '') +
        '<p class="konto-fehler" id="k-f"></p>' +
        '<div class="reihe"><button class="knopf gruen" id="k-los">' + (reg ? 'Konto anlegen' : verg ? 'Link schicken' : 'Anmelden') + '</button><button class="knopf hell" id="k-ab">Abbrechen</button></div>' +
        '<p class="konto-links">' + (m !== 'anmelden' ? '<a href="#" data-m="anmelden">Ich habe schon ein Konto</a>' : '<a href="#" data-m="registrieren">Neues Elternkonto anlegen</a> · <a href="#" data-m="vergessen">Passwort vergessen?</a>') + '</p>';
      box.querySelectorAll('[data-m]').forEach(a => a.onclick = e => { e.preventDefault(); m = a.dataset.m; zeichnen(); });
      box.querySelector('#k-ab').onclick = G.schliesseOverlay;
      const fehler = t => { box.querySelector('#k-f').textContent = t; };
      box.querySelector('#k-los').onclick = async () => {
        const mail = box.querySelector('#k-mail').value.trim(), pwF = box.querySelector('#k-pw'), pw = pwF ? pwF.value : '';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) return fehler('Bitte eine gültige E-Mail-Adresse eingeben.');
        if (!verg && pw.length < (reg ? 8 : 1)) return fehler(reg ? 'Das Passwort braucht mindestens 8 Zeichen.' : 'Bitte das Passwort eingeben.');
        if (reg && pw !== box.querySelector('#k-pw2').value) return fehler('Die beiden Passwörter sind nicht gleich.');
        if (reg && !box.querySelector('#k-ok').checked) return fehler('Bitte bestätigen, dass du erziehungsberechtigt bist und die Datenschutzerklärung gelesen hast.');
        const knopf = box.querySelector('#k-los'); knopf.disabled = true; fehler('');
        try {
          if (verg) { await passwortVergessen(mail); box.innerHTML = '<h2>E-Mail ist unterwegs</h2><p>Wenn es ein Konto für <b>' + esc(mail) + '</b> gibt, kommt gleich eine E-Mail mit einem Link. Bitte auf diesem Gerät öffnen.</p><div class="reihe"><button class="knopf" id="k-fertig">OK</button></div>'; }
          else if (reg) {
            const r = await registrieren(mail, pw);
            if (r === 'bestaetigen') box.innerHTML = '<h2>Fast geschafft!</h2><p>Wir haben eine E-Mail an <b>' + esc(mail) + '</b> geschickt. Bitte auf den Link darin tippen – am besten auf diesem Gerät. Danach bist du angemeldet.</p><div class="reihe"><button class="knopf" id="k-fertig">OK</button></div>';
            else { G.schliesseOverlay(); G.sprechToast('Elternkonto angelegt – der Spielstand wird jetzt gespeichert.'); }
          } else { await anmelden(mail, pw); if (document.getElementById('konto-dlg')) G.schliesseOverlay(); G.sprechToast('Angemeldet.'); }
          const f = box.querySelector('#k-fertig'); if (f) f.onclick = G.schliesseOverlay;
          if (!f && sitzung()) zurKindwahl(); else aktualisiereAnsichten();
        } catch (e) { knopf.disabled = false; fehler(deutsch(e)); }
      };
    };
    zeichnen();
  }

  /* Status-Text für Elternbereich und Startbildschirm */
  function statusHtml() {
    const s = sitzung();
    if (!s) return '<div class="hinweis-klein">Nicht angemeldet. Der Spielstand liegt nur auf diesem Gerät.</div>';
    const wer = 'Angemeldet als <b>' + esc(s.nutzer && s.nutzer.email || '?') + '</b>';
    if (K.status === 'laeuft') return '<div class="ok">' + wer + ' · wird abgeglichen …</div>';
    if (K.status === 'offline') return '<div class="warn">' + wer + ' · gerade offline – wird abgeglichen, sobald Internet da ist.</div>';
    if (K.status === 'fehler') return '<div class="warn">' + wer + ' · ' + esc(K.meldung) + '</div>';
    return '<div class="ok">' + wer + (K.letzter ? ' · abgeglichen um ' + new Date(K.letzter).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }) : '') + '</div>';
  }
  function zeigeStatus() { const b = document.getElementById('el-konto-status'); if (b) b.innerHTML = statusHtml(); }
  /* Nach der Anmeldung: Kind auswählen lassen (aktives Kind gilt nur für dieses Gerät) */
  function zurKindwahl() {
    if (neuLaden) return;   // Konto-Stand wurde übernommen: Seite lädt neu, dort ist kein Kind aktiv
    Z.D.aktiv = null; Z.P = null; ZZ.speichern();
    if (G.profilWahl) G.profilWahl();
  }
  function aktualisiereAnsichten() {
    if (!document.getElementById('s-eltern').hidden && G.eltern) G.eltern();
    else if (!document.getElementById('s-profile').hidden && G.profilWahl) G.profilWahl();
  }
  /* Elternbereich: Abschnitt füllen (aufgerufen aus bildschirme/eltern.js) */
  function elternAbschnitt() {
    const blatt = document.getElementById('el-konto-blatt'); if (!blatt) return;
    blatt.hidden = !aktiv(); if (!aktiv()) return;
    const an = !!sitzung();
    zeigeStatus();
    document.getElementById('el-konto-an').hidden = an;
    document.getElementById('el-konto-neu').hidden = an;
    ['el-konto-sync', 'el-konto-ab', 'el-konto-loeschen'].forEach(id => { document.getElementById(id).hidden = !an; });
    document.getElementById('el-konto-an').onclick = () => anmeldeDialog('anmelden');
    document.getElementById('el-konto-neu').onclick = () => anmeldeDialog('registrieren');
    document.getElementById('el-konto-sync').onclick = () => abgleichen('manuell');
    document.getElementById('el-konto-ab').onclick = async () => { await abmelden(); G.sprechToast('Abgemeldet. Der Spielstand bleibt auf diesem Gerät.'); G.eltern(); };
    document.getElementById('el-konto-loeschen').onclick = () => {
      const k = G.overlay('<h2>Elternkonto löschen?</h2><p>Das Konto und der Spielstand auf dem Server werden <b>endgültig gelöscht</b>. Auf diesem Gerät bleibt der Spielstand erhalten.</p><div class="reihe"><button class="knopf rot" id="j">Endgültig löschen</button><button class="knopf hell" id="n">Abbrechen</button></div>');
      k.querySelector('#n').onclick = G.schliesseOverlay;
      k.querySelector('#j').onclick = async () => { try { await kontoLoeschen(); G.schliesseOverlay(); G.sprechToast('Elternkonto gelöscht.'); G.eltern(); } catch (e) { G.schliesseOverlay(); meldung('Löschen nicht möglich', deutsch(e)); } };
    };
  }

  G.konto = { aktiv, sitzung, anmeldeDialog, elternAbschnitt, abgleichen, statusHtml };

  /* Beim Start: Rückkehr aus E-Mail-Link auswerten, sonst abgleichen */
  window.addEventListener('load', async () => {
    if (!aktiv()) return;
    const warLink = await linkAuswerten();
    if (!warLink && sitzung()) abgleichen('start');
  });
})();
