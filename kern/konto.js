/* =====================================================================
   ZAHLENZAUBER – Elternkonto (Supabase): Anmelden und Spielstand abgleichen
   - Freiwillig. Ohne Anmeldung bleibt alles wie bisher im Browser-Speicher.
   - Ein Konto pro Familie (E-Mail + Passwort). Gespeichert wird der ganze Spielstand
     des Geräts (alle Kinder-Profile) als ein Datensatz in public.spielstaende.
   - Abgleich pro Kind (siehe Abschnitt „Abgleich“): Z.D.abgleichStand = Server-Stand beim letzten
     Abgleich, localStorage['zahlenzauber.abgleichBasis'] = Profile beim letzten Abgleich.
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
    if (G.spielzeiten) G.spielzeiten.holen();      // Plus-Spielzeiten des Kontos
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
    sitzungSetzen(null); K.status = 'abgemeldet'; delete Z.D.abgleichStand; basisSetzen(null); G.speichern();
  }
  async function kontoLoeschen() {
    await anfrage('/rest/v1/rpc/konto_loeschen', { methode: 'POST', zugang: await zugang(), daten: {} });
    sitzungSetzen(null); K.status = 'abgemeldet'; delete Z.D.abgleichStand; basisSetzen(null); G.speichern();
  }

  /* ---------- Abgleich ----------
     Zusammenführen pro Kind (Profil), nicht den ganzen Stand ersetzen: Spielen zwei Kinder
     gleichzeitig auf zwei Geräten, behält jedes Gerät die Änderungen des anderen Kindes.
     Grundlage ist der zuletzt abgeglichene Stand jedes Profils (localStorage['zahlenzauber.abgleichBasis']):
       nur hier geändert → hier behalten, nur im Konto geändert → aus dem Konto übernehmen,
       auf beiden geändert (dasselbe Kind auf zwei Geräten) → Stand mit mehr Aufgaben behalten.
     Eltern werden nicht mehr gefragt; mitten im Kampf oder bei offenem Fenster wird das aktive
     Kind hier nie ausgetauscht (dann später, sobald die Karte erscheint). */
  const BASIS = 'zahlenzauber.abgleichBasis';
  async function serverLesen() {
    const r = await anfrage('/rest/v1/spielstaende?select=daten,stand&user_id=eq.' + encodeURIComponent(nutzerId()), { zugang: await zugang() });
    return r && r[0] ? r[0] : null;
  }
  async function serverStand() {
    const r = await anfrage('/rest/v1/spielstaende?select=stand&user_id=eq.' + encodeURIComponent(nutzerId()), { zugang: await zugang() });
    return r && r[0] ? Number(r[0].stand) : null;
  }
  /* Hochladen nur, wenn der Server-Stand noch der erwartete ist (vorher = null: noch kein Datensatz).
     Hat ein anderes Gerät inzwischen gespeichert, wird nichts überschrieben: Ergebnis false → neu abgleichen. */
  async function hochladen(daten, stand, vorher) {
    const z = await zugang();
    if (vorher === null) {
      try { await anfrage('/rest/v1/spielstaende', { methode: 'POST', zugang: z, kopf: { Prefer: 'return=minimal' }, daten: { user_id: nutzerId(), daten, stand } }); }
      catch (e) { if (e.status === 409) return false; throw e; }
      return true;
    }
    const r = await anfrage('/rest/v1/spielstaende?user_id=eq.' + encodeURIComponent(nutzerId()) + '&stand=eq.' + vorher + '&select=stand',
      { methode: 'PATCH', zugang: z, kopf: { Prefer: 'return=representation' }, daten: { daten, stand } });
    return !!(r && r.length);
  }
  /* Kennung dieses Geräts (nur zur Information im Datensatz) */
  function geraetId() {
    let id = null;
    try { id = localStorage.getItem('zahlenzauber.geraet'); if (!id) { id = 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); localStorage.setItem('zahlenzauber.geraet', id); } }
    catch (e) { id = id || 'unbekannt'; }
    return id;
  }
  /* Vergleichbare Form: Schlüssel sortiert (die Datenbank ordnet JSON-Schlüssel um) */
  function kanon(x) {
    if (Array.isArray(x)) return '[' + x.map(v => v === undefined ? 'null' : kanon(v)).join(',') + ']';
    if (x && typeof x === 'object') return '{' + Object.keys(x).sort().filter(k => x[k] !== undefined && typeof x[k] !== 'function').map(k => JSON.stringify(k) + ':' + kanon(x[k])).join(',') + '}';
    return JSON.stringify(x === undefined ? null : x);
  }
  /* Profile wie eine Sicherungsdatei prüfen/ergänzen, damit beide Seiten gleich aussehen */
  function normiert(profile) {
    if (!Array.isArray(profile) || !profile.length) return [];
    const p = G.sicherungPruefen(JSON.stringify({ profile }));
    return p.ok ? p.daten.profile : profile.filter(x => x && typeof x.id === 'string');
  }
  function basisLesen() {
    try { const b = JSON.parse(localStorage.getItem(BASIS) || 'null'); return b && b.nutzer === nutzerId() && b.profile ? b.profile : null; }
    catch (e) { return null; }
  }
  function basisSetzen(profile) {
    try {
      if (!profile) { localStorage.removeItem(BASIS); return; }
      const m = {}; normiert(profile).forEach(p => { m[p.id] = kanon(p); });
      localStorage.setItem(BASIS, JSON.stringify({ nutzer: nutzerId(), profile: m }));
    } catch (e) { /* Speicher voll: dann gilt beim nächsten Mal „mehr Aufgaben gewinnt“ */ }
  }
  const aufgabenVon = p => ((p.statistik && p.statistik.aufgaben) || 0) * 1e6 + (p.xp || 0);
  /* Wurde hier seit dem letzten Abgleich etwas geändert? */
  function lokalGeaendert() {
    const b = basisLesen(); if (!b) return true;
    const lok = normiert(Z.D.profile || []);
    if (lok.length !== Object.keys(b).length) return true;
    return lok.some(p => b[p.id] !== kanon(p));
  }
  /* Felder, die Eltern im Portal ändern (eltern.html): Hat nur eine Seite sie seit dem letzten Abgleich
     geändert, gilt diese Änderung – auch wenn sonst der andere Stand gewinnt (Kind hat weitergespielt). */
  const ELTERN_FELDER = ['avatar'];
  function elternFelderUebernehmen(sieger, lokal, server, basisKanon) {
    let bp = null; try { bp = basisKanon ? JSON.parse(basisKanon) : null; } catch (e) { bp = null; }
    if (!bp) return;
    ELTERN_FELDER.forEach(f => {
      const kb = kanon(bp[f]), kl = kanon(lokal[f]), ks = kanon(server[f]);
      const neu = kl === kb && ks !== kb ? server[f] : ks === kb && kl !== kb ? lokal[f] : undefined;
      if (neu !== undefined && kanon(sieger.p[f]) !== kanon(neu)) sieger.p[f] = JSON.parse(JSON.stringify(neu));   // in place: Z.P bleibt dasselbe Objekt
    });
  }
  /* Drei-Wege-Zusammenführung pro Profil. Ergebnis: Liste mit Einträgen { p, quelle: 'lokal'|'server' } */
  function zusammenfuehren(server, lokalRoh) {
    const basis = basisLesen();
    const lokN = normiert(lokalRoh), srv = normiert(server);
    const lok = {}; lokalRoh.forEach((p, i) => { lok[p.id] = { roh: p, k: kanon(lokN[i] || p) }; });
    const sv = {}; srv.forEach(p => { sv[p.id] = { p, k: kanon(p) }; });
    const ids = lokalRoh.map(p => p.id); srv.forEach(p => { if (ids.indexOf(p.id) < 0) ids.push(p.id); });
    const erg = [];
    ids.forEach(id => {
      const l = lok[id], s = sv[id], b = basis ? basis[id] : undefined;
      if (l && s) {
        if (l.k === s.k || s.k === b) erg.push({ p: l.roh, quelle: 'lokal' });          // gleich oder nur hier geändert
        else if (l.k === b) erg.push({ p: s.p, quelle: 'server' });                     // nur im Konto geändert
        else {                                                                           // auf beiden Seiten geändert
          const sieger = aufgabenVon(s.p) > aufgabenVon(l.roh) ? { p: s.p, quelle: 'server' } : { p: l.roh, quelle: 'lokal' };
          elternFelderUebernehmen(sieger, l.roh, s.p, b);
          erg.push(sieger);
        }
      } else if (l) { if (b === undefined || l.k !== b) erg.push({ p: l.roh, quelle: 'lokal' }); }   // sonst: auf anderem Gerät gelöscht
      else if (b === undefined || s.k !== b) erg.push({ p: s.p, quelle: 'server' });                  // sonst: hier gelöscht
    });
    return erg;
  }
  /* Server-Stand ganz übernehmen (Gerät leer): geprüft wie eine Sicherungsdatei, dann neu starten */
  let neuLaden = false;
  function uebernehmen(row, still, anlass) {
    const p = G.sicherungPruefen(JSON.stringify(row.daten));
    if (!p.ok) throw new Error('Spielstand auf dem Server ist beschädigt: ' + p.fehler);
    const d = p.daten; d.gespeichertAm = Number(row.stand); d.abgleichStand = Number(row.stand);
    // Welches Kind spielt, gilt nur für dieses Gerät: nach der Anmeldung Kind wählen lassen
    const hier = Z.D.aktiv;
    d.aktiv = anlass !== 'anmeldung' && d.profile.some(x => x.id === hier) ? hier : null;
    neuLaden = true;      // ab jetzt nichts mehr aus dem alten Zustand speichern
    localStorage.setItem(ZZ.KEY, JSON.stringify(d));
    basisSetzen(d.profile);
    if (!still) G.overlay('<h2>Spielstand geladen</h2><p>Der Spielstand aus dem Elternkonto wird geladen …</p>', 'fest');
    setTimeout(() => location.reload(), still ? 50 : 900);
  }
  /* Aktives Kind nur austauschen, wenn gerade nichts läuft: Karte oder Kinderauswahl, kein Kampf, kein Fenster */
  const sichtbar = id => { const e = document.getElementById(id); return !!e && !e.hidden; };
  const ruhig = () => !Z.kampf && !document.querySelector('.overlay') && (sichtbar('s-karte') || sichtbar('s-profile'));

  let laeuft = false, nochmal = false, spaeter = false;
  // Aufgeschobenen Abgleich auf der Karte nachholen
  ZZ.bei('karte', () => { if (spaeter && sitzung()) { spaeter = false; setTimeout(() => abgleichen('manuell'), 300); } });
  async function abgleichen(anlass) {
    if (!aktiv() || !sitzung()) { K.status = 'abgemeldet'; return; }
    if (laeuft) { nochmal = true; return; }
    laeuft = true; K.status = 'laeuft'; zeigeStatus();
    try {
      if (anlass === 'anmeldung') { basisSetzen(null); delete Z.D.abgleichStand; }   // anderes Konto möglich: nichts als gelöscht werten
      const basis = Z.D.abgleichStand || 0, hatLokal = (Z.D.profile || []).length > 0;
      let fertig = false;
      if (anlass === 'speichern' && basis && basisLesen()) {
        // schneller Weg: Server unverändert → nur hochladen, wenn hier etwas neu ist
        const st = await serverStand();
        if (st === basis) { if (lokalGeaendert()) fertig = await eigenesHochladen(st); else fertig = true; }
      }
      if (!fertig) {
        const row = await serverLesen();
        if (!row) { if (hatLokal) await eigenesHochladen(null); }
        else if (!hatLokal) uebernehmen(row, anlass === 'start', anlass);
        else await zusammen(row, anlass);
      }
      K.status = 'bereit'; K.meldung = ''; K.letzter = Date.now();
    } catch (e) {
      K.status = e.offline ? 'offline' : sitzung() ? 'fehler' : 'abgemeldet'; K.meldung = deutsch(e);
      console.warn('[Zahlenzauber] Abgleich', e);
    }
    laeuft = false; zeigeStatus();
    if (nochmal && !neuLaden) { nochmal = false; abgleichen('voll'); }
  }
  /* Aktuellen Gerätestand hochladen (vorher = erwarteter Server-Stand). false = Server hat sich geändert */
  async function eigenesHochladen(vorher) {
    const stand = Math.max(Date.now(), (vorher || 0) + 1);
    // Kopie jetzt ziehen: während des Hochladens kann weitergespielt werden
    const daten = JSON.parse(JSON.stringify(Object.assign({}, Z.D, { geraet: geraetId() })));
    delete daten.abgleichStand; delete daten.speicherdatei; delete daten.aktiv;
    const ok = await hochladen(daten, stand, vorher);
    if (!ok) { nochmal = true; return true; }
    Z.D.abgleichStand = stand; basisSetzen(daten.profile); ZZ.speichern();
    return true;
  }
  async function zusammen(row, anlass) {
    const st = Number(row.stand) || 0;
    const server = (row.daten && row.daten.profile) || [];
    const vorher = kanon(normiert(Z.D.profile || []));          // vor dem Zusammenführen (es ändert Eltern-Felder in place)
    const erg = zusammenfuehren(server, Z.D.profile || []);
    const neu = erg.map(e => e.p);
    // Muss das gerade gespielte Kind ausgetauscht oder entfernt werden? Nur wenn es ruhig ist.
    const P = Z.P, eintrag = P ? erg.filter(e => e.p.id === P.id)[0] : null;
    const aktivWechselt = !!P && (!eintrag || eintrag.quelle === 'server');
    if (aktivWechselt && !ruhig()) { spaeter = true; return; }
    // lokal anwenden (synchron, damit keine Änderung dazwischen verloren geht)
    Z.D.profile = neu;
    if (aktivWechselt) { Z.P = eintrag ? eintrag.p : null; Z.D.aktiv = Z.P ? Z.P.id : null; }
    const lokalAnders = kanon(normiert(neu)) !== vorher;
    if (lokalAnders) ZZ.speichern();
    // hochladen, wenn das Ergebnis vom Server-Stand abweicht
    const serverGleich = kanon(normiert(neu)) === kanon(normiert(server));
    if (serverGleich) { Z.D.abgleichStand = st; basisSetzen(neu); ZZ.speichern(); }
    else await eigenesHochladen(st);
    if (lokalAnders) neuZeichnen(aktivWechselt, anlass);
  }
  /* Nach einer Übernahme die sichtbare Ansicht auffrischen */
  function neuZeichnen(aktivWechselt, anlass) {
    if (anlass === 'anmeldung') return;                 // danach kommt ohnehin die Kinderauswahl
    if (aktivWechselt && !Z.P) { if (G.profilWahl) G.profilWahl(); return; }
    if (aktivWechselt && sichtbar('s-karte') && G.karte) { G.karte(); return; }
    aktualisiereAnsichten();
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
    ['el-konto-sync', 'el-konto-ab', 'el-konto-loeschen', 'el-konto-portal'].forEach(id => { document.getElementById(id).hidden = !an; });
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

  G.konto = { aktiv, sitzung, zugang, anfrage, anmeldeDialog, elternAbschnitt, abgleichen, statusHtml,
    _test: { zusammenfuehren, basisSetzen } };      // nur für tests/spiel.test.js

  /* Beim Start: Rückkehr aus E-Mail-Link auswerten, sonst abgleichen */
  window.addEventListener('load', async () => {
    if (!aktiv()) return;
    const warLink = await linkAuswerten();
    if (!warLink && sitzung()) abgleichen('start');
  });
})();
