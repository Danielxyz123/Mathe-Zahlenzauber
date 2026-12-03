/* =====================================================================
   ZAHLENZAUBER – Elternportal (eltern.html)
   - Übersicht: pro Kind eine kleine Karte; ein Klick öffnet alles zu diesem Kind (#kind=<id>,
     Browser-Zurück führt wieder zur Übersicht)
   - Kinder des Elternkontos ansehen, Aussehen ändern und löschen
   - Auswertung pro Kind (aus dem Spielstand im Konto)
   - Plus: Spielzeiten, Tageslimit, Sofort-Sperre/-Freigabe (public.eltern_einstellungen)
   Kinder löschen: Profil aus public.spielstaende entfernen (bedingtes Ändern über „stand“) –
   die Geräte übernehmen das beim nächsten Abgleich (Abgleich pro Kind in kern/konto.js).
   ===================================================================== */
(function () {
  'use strict';
  const { $, esc, rest, rpc, deutsch, sitzung, abmelden, anmeldeFormular } = KS;
  const SZ = ZZ.spielzeiten;
  const TAGE_REIHE = [1, 2, 3, 4, 5, 6, 0];
  const LIMITS = [0, 10, 15, 20, 30, 45, 60, 90, 120];
  const WARNUNGEN = [0, 1, 2, 3, 5, 10];
  const MENUES = [0, 1, 2, 3, 5, 10];
  const D = { row: null, plus: null, einst: { kinder: {} }, meldung: null, offen: {}, aussehen: {} };
  const inhalt = $('#inhalt');

  const nid = () => sitzung().nutzer.id;
  const modulName = id => { const m = (ZZ.module || []).filter(x => x.id === id)[0]; return m ? m.titel : id; };
  const tagKey = d => d.toISOString().slice(0, 10);       // wie im Spiel (statistik.tage)
  const datum = s => { const d = new Date(s); return d.toLocaleDateString('de-DE', { day: 'numeric', month: 'numeric', year: 'numeric' }); };

  /* ---------- Laden ---------- */
  async function laden() {
    inhalt.innerHTML = '<p class="leise">Wird geladen …</p>';
    try {
      const r = await rest('spielstaende?select=daten,stand&user_id=eq.' + encodeURIComponent(nid()));
      D.row = r && r[0] || null;
      try { D.plus = await rpc('mein_plus'); } catch (e) { D.plus = { aktiv: false, fehlt: true }; }
      D.einst = { kinder: {} };
      const e = await rest('eltern_einstellungen?select=einstellungen&user_id=eq.' + encodeURIComponent(nid())).catch(() => null);
      if (e && e[0] && e[0].einstellungen) D.einst = e[0].einstellungen;
      D.einst.kinder = D.einst.kinder || {};
      zeichnen();
    } catch (e) {
      if (!sitzung()) return start();
      inhalt.innerHTML = '<div class="karte"><div class="fehler">' + esc(deutsch(e)) + '</div><button class="knopf" id="nochmal">Nochmal</button></div>';
      $('#nochmal').onclick = laden;
    }
  }

  /* ---------- Zeichnen ---------- */
  function zeichnen() {
    const profile = D.row && D.row.daten && D.row.daten.profile || [];
    let h = '';
    if (D.meldung) h += '<div class="' + D.meldung.art + '">' + esc(D.meldung.text) + '</div>';
    h += '<div class="karte"><div class="reihe"><h2 style="margin:0;flex:1 1 auto">Ihr Konto</h2>' + plusMarke() + '</div>' +
      '<p class="leise" style="margin-bottom:0">' + plusText() + '</p>' +
      (D.plus && D.plus.admin ? '<p style="margin-bottom:0"><a href="admin.html">Zur Verwaltung</a></p>' : '') + '</div>';
    if (!profile.length) {
      h += '<div class="karte"><h2>Noch keine Kinder im Konto</h2><p>Kinder werden im Spiel angelegt. Danach im Spiel unter <b>Eltern → Elternkonto</b> anmelden – dann erscheinen sie hier.</p></div>';
    }
    const gewaehlt = profile.filter(p => p.id === gewaehltesKind())[0];
    if (gewaehlt) {
      inhalt.innerHTML = (D.meldung ? '<div class="' + D.meldung.art + '">' + esc(D.meldung.text) + '</div>' : '') +
        '<p class="zurueckzeile"><a href="#" class="zurueck">← Alle Kinder</a></p>' + kindKarte(gewaehlt);
      inhalt.querySelector('.zurueck').onclick = e => { e.preventDefault(); kindOeffnen(null); };
      verdrahten(gewaehlt);
      return;
    }
    if (profile.length) h += '<div class="uebersicht">' + profile.map(kurzKarte).join('') + '</div>';
    h += '<p class="leise">Neue Kinder legen Sie im Spiel an („Neues Kind“). Daten: nur E-Mail-Adresse und Spielstand, keine Werbung, kein Tracking. <a href="datenschutz.html">Datenschutz</a></p>';
    inhalt.innerHTML = h;
    inhalt.querySelectorAll('[data-kind]').forEach(k => {
      k.onclick = () => kindOeffnen(k.getAttribute('data-kind'));
      k.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); k.onclick(); } };
    });
    if (gewaehltesKind() && history.replaceState) history.replaceState(null, '', location.pathname + location.search);   // Kind gibt es nicht mehr
  }
  function plusMarke() { return D.plus && D.plus.aktiv ? '<span class="marke plus">Plus aktiv</span>' : '<span class="marke">Basis</span>'; }
  function plusText() {
    if (D.plus && D.plus.fehlt) return 'Plus ist auf dem Server noch nicht eingerichtet.';
    if (D.plus && D.plus.aktiv) return 'Plus ist freigeschaltet' + (D.plus.bis ? ' bis ' + datum(D.plus.bis) : '') + '. Sie können Spielzeiten festlegen und das Spiel jederzeit sperren oder freigeben.';
    return 'Mit Plus legen Sie Spielzeiten und ein Tageslimit fest und können das Spiel jederzeit sperren. Plus ist gerade in der Testphase und wird für Testfamilien freigeschaltet.';
  }

  /* Kennzahlen eines Kindes (für Übersicht und Detail) */
  function kennzahlen(p) {
    const S = p.statistik || {}, tage = S.tage || {};
    const quote = S.aufgaben ? Math.round(100 * (S.richtig || 0) / S.aufgaben) : null;
    const letzte = Object.keys(tage).filter(k => tage[k] && tage[k].a).sort().pop() || null;
    let a7 = 0, aktivTage = 0, max = 1; const saeulen = [];
    const namen = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
    for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); const t = tage[tagKey(d)] || {}; saeulen.push({ n: i === 0 ? 'Heute' : namen[d.getDay()], a: t.a || 0, r: t.r || 0 }); }
    saeulen.forEach(x => { a7 += x.a; if (x.a) aktivTage++; if (x.a > max) max = x.a; });
    return { S, quote, letzte, a7, aktivTage, max, saeulen };
  }
  const zuletztText = k => k.letzte ? (k.letzte === tagKey(new Date()) ? 'heute' : datum(k.letzte)) : '–';

  function auswertung(p, mitListen) {
    const K = kennzahlen(p), S = K.S, quote = K.quote, a7 = K.a7, aktivTage = K.aktivTage, max = K.max, saeulen = K.saeulen;
    let h = '<div class="zahlen">' +
      '<div class="zahl"><b>' + a7 + '</b><span>Aufgaben in 7 Tagen</span></div>' +
      '<div class="zahl"><b>' + aktivTage + ' / 7</b><span>Tage gespielt</span></div>' +
      '<div class="zahl"><b>' + (S.aufgaben || 0) + '</b><span>Aufgaben insgesamt</span></div>' +
      '<div class="zahl"><b>' + (quote === null ? '–' : quote + ' %') + '</b><span>richtig insgesamt</span></div>' +
      '<div class="zahl"><b>' + zuletztText(K) + '</b><span>zuletzt gespielt</span></div></div>';
    h += '<div class="balken" aria-label="Aufgaben der letzten 7 Tage">' + saeulen.map(s =>
      '<div class="tag"><span class="wert">' + (s.a || '') + '</span><div class="saeule" style="height:' + Math.round(85 * s.a / max) + '%"><i style="height:' + (s.a ? Math.round(100 * s.r / s.a) : 0) + '%"></i></div>' + s.n + '</div>').join('') + '</div>' +
      '<p class="leise" style="margin-top:0">Grün = richtig gelöst.</p>';
    // Module mit genug Aufgaben: Stärken und Übungsbedarf
    if (!mitListen) return h;
    const st = p.stand || {};
    const mods = Object.keys(st).map(id => { const s = st[id] || {}, n = (s.richtig || 0) + (s.falsch || 0); return { id, n, q: n ? s.richtig / n : 0, stufe: s.stufe }; }).filter(m => m.n >= 8);
    if (mods.length) {
      const gut = mods.filter(m => m.q >= 0.75).sort((a, b) => b.q - a.q).slice(0, 4);
      const ueben = mods.filter(m => m.q < 0.75).sort((a, b) => a.q - b.q).slice(0, 4);
      const zeile = m => '<li><span>' + esc(modulName(m.id)) + '</span><span>' + Math.round(100 * m.q) + ' % · Stufe ' + (m.stufe || 1) + '</span></li>';
      h += '<div class="spalten"><div><h3>Läuft gut</h3>' + (gut.length ? '<ul class="liste">' + gut.map(zeile).join('') + '</ul>' : '<p class="leise">Noch nichts sicher – weiter üben.</p>') + '</div>' +
        '<div><h3>Hier lohnt Üben</h3>' + (ueben.length ? '<ul class="liste">' + ueben.map(zeile).join('') + '</ul>' : '<p class="leise">Gerade nichts Auffälliges.</p>') + '</div></div>';
    } else h += '<p class="leise">Sobald mehr Aufgaben gelöst sind, erscheinen hier Stärken und Übungsbedarf.</p>';
    return h;
  }

  function regel(pid) { return (D.einst.kinder[pid] = SZ.vollstaendig(D.einst.kinder[pid])); }   // fehlende Werte = Standard (20 / 5 / 2 Min.)

  function zustandText(r) {
    const sp = SZ.pruefen(r, Date.now(), 0);
    if (r.freiBis && r.freiBis > Date.now()) return '<span class="marke an">Freigegeben bis ' + SZ.uhr(new Date(r.freiBis)) + ' Uhr</span>';
    if (!sp) return '<span class="marke an">Spielen erlaubt</span>' + ' <span class="leise">(' + (r.limit ? r.limit + ' Min. Lernzeit pro Tag' : 'ohne Tageslimit') + ')</span>';
    return '<span class="marke aus">' + esc(sp.titel) + '</span> <span class="leise">' + esc(sp.text) + '</span>';
  }

  function plusBereich(p) {
    if (!(D.plus && D.plus.aktiv)) return '<div class="plusbox"><b>Spielzeiten (Plus)</b><p class="leise" style="margin-bottom:0">' + esc(plusText()) + '</p></div>';
    const r = regel(p.id);
    let h = '<div class="plusbox"><div class="reihe"><b style="flex:1 1 auto">Spielzeiten</b><span id="zu-' + p.id + '">' + zustandText(r) + '</span></div>' +
      '<div class="reihe" style="margin-top:10px">' +
      (r.gesperrt && !(r.freiBis > Date.now())
        ? '<button class="knopf gruen klein" data-a="entsperren">Sperre aufheben</button>'
        : '<button class="knopf rot klein" data-a="sperren">Jetzt sperren</button>') +
      (r.freiBis > Date.now()
        ? '<button class="knopf hell klein" data-a="freiEnde">Freigabe beenden</button>'
        : '<button class="knopf hell klein" data-a="frei30">30 Min. freigeben</button><button class="knopf hell klein" data-a="frei60">1 Std. freigeben</button>') +
      '</div><p class="leise">Wirkt im Spiel innerhalb von etwa 2 Minuten – nie mitten in einem Kampf. Eine Freigabe gilt auch außerhalb der Spielzeiten.</p>';
    if (D.offen[p.id]) {
      h += '<h3>Wochenplan</h3>';
      TAGE_REIHE.forEach(t => {
        const z = (r.zeiten || {})[t];
        const art = z === 'aus' ? 'aus' : z && typeof z === 'object' ? 'zeit' : 'frei';
        h += '<div class="zeitzeile"><span class="tagname">' + SZ.TAGE[t] + '</span>' +
          '<select data-tag="' + t + '" class="z-art"><option value="frei"' + (art === 'frei' ? ' selected' : '') + '>ganzer Tag</option><option value="zeit"' + (art === 'zeit' ? ' selected' : '') + '>von – bis</option><option value="aus"' + (art === 'aus' ? ' selected' : '') + '>spielfrei</option></select>' +
          '<span class="z-fenster" data-tag="' + t + '"' + (art === 'zeit' ? '' : ' hidden') + '><input type="time" class="z-von" value="' + (art === 'zeit' ? esc(z.von) : '14:00') + '"> bis <input type="time" class="z-bis" value="' + (art === 'zeit' ? esc(z.bis) : '18:00') + '"> Uhr</span></div>';
      });
      const wahl = (cls, werte, wert, text) => '<select class="' + cls + '">' + werte.map(l => '<option value="' + l + '"' + (Number(wert) === l ? ' selected' : '') + '>' + text(l) + '</option>').join('') + '</select>';
      h += '<label style="margin-top:14px">Lernzeit pro Tag ' + wahl('z-limit', LIMITS, r.limit, l => l ? l + ' Minuten' : 'kein Limit') + '</label>' +
        '<p class="leise">Zählt pro Gerät. Standard: 20 Minuten.</p>' +
        '<label>Ende ankündigen ' + wahl('z-warnung', WARNUNGEN, r.warnung, l => l ? l + ' Min. vorher' : 'nicht ankündigen') + '</label>' +
        '<p class="leise">Das Kind sieht rechtzeitig „Noch 5 Minuten Lernzeit“. Standard: 5 Minuten vorher.</p>' +
        '<label>Laden, Tiere &amp; Avatar höchstens ' + wahl('z-menue', MENUES, r.menue, l => l ? l + ' Min. am Stück' : 'unbegrenzt') + '</label>' +
        '<p class="leise">Danach kommt ein Hinweis und es geht nur noch ans Rechnen – nach 5 richtigen Aufgaben oder einem Sieg sind die Menüs wieder offen. Standard: 2 Minuten.</p>' +
        '<div class="reihe"><button class="knopf klein" data-a="speichern">Speichern</button><button class="knopf hell klein" data-a="zu">Schließen</button></div>';
    } else h += '<div class="reihe"><button class="knopf hell klein" data-a="auf">Lernzeit &amp; Wochenplan einstellen</button></div>';
    return h + '</div>';
  }

  const plusAktiv = () => !!(D.plus && D.plus.aktiv);
  function plusWerbung() {
    return '<div class="plusbox"><b>Lernstand &amp; gezieltes Üben (Plus)</b><p class="leise" style="margin-bottom:0">Mit Plus sehen Sie, welche Themen aus dem Lehrplan sicher sitzen und wo es hakt, bekommen konkrete Empfehlungen und können Schwächen im Spiel gezielt trainieren lassen.</p></div>';
  }
  function bild(p, a) {
    return ZZ.kunst && ZZ.aussehen ? ZZ.kunst.avatar(Object.assign({}, a || p.avatar || {}), 'avatarbild') : '<div class="kreis">' + esc((p.name || '?').slice(0, 1).toUpperCase()) + '</div>';
  }
  /* Aussehen ändern: Editor in der Karte, gespeichert wird nur auf „Speichern“ */
  function aussehenBereich(p) {
    if (!D.aussehen[p.id]) return '';
    return '<div class="aussehen-bereich"><h3>Aussehen von ' + esc(p.name) + '</h3><div class="aussehen-reihe"><div class="aussehen-vorschau"></div><div class="aussehen-editor"></div></div>' +
      '<div class="reihe"><button class="knopf klein" data-a="aussehenSpeichern">Speichern</button><button class="knopf hell klein" data-a="aussehenZu">Abbrechen</button></div>' +
      '<p class="leise">Das Spiel übernimmt das neue Aussehen beim nächsten Öffnen. Hüte, Brillen und Muster aus dem Laden bleiben.</p></div>';
  }
  /* ---------- Übersicht: kleine Karte pro Kind ---------- */
  function kurzKarte(p) {
    const K = kennzahlen(p);
    let status = '';
    if (plusAktiv()) {
      const sp = SZ.pruefen(regel(p.id), Date.now(), 0), r = regel(p.id);
      status += r.freiBis && r.freiBis > Date.now() ? '<span class="marke an">freigegeben</span>' : sp ? '<span class="marke aus">' + esc(sp.titel) + '</span>' : '<span class="marke an">Spielen erlaubt</span>';
      if (ZZ.lernstand) { try { status += ' <span class="marke">' + esc(ZZ.lernstand.analysieren(p).einschaetzung.titel) + '</span>'; } catch (e) { /* ohne Einschätzung */ } }
    }
    return '<div class="karte kurz" role="button" tabindex="0" data-kind="' + esc(p.id) + '" aria-label="' + esc(p.name) + ': alles ansehen">' +
      '<div class="kindkopf">' + bild(p) + '<div class="kurz-name"><h2>' + esc(p.name) + '</h2><span class="leise">Klasse ' + esc(p.klasse) + '</span></div></div>' +
      '<div class="kurz-zahlen"><div><b>' + K.a7 + '</b><span>Aufgaben (7 Tage)</span></div><div><b>' + K.aktivTage + '/7</b><span>Tage gespielt</span></div><div><b>' + zuletztText(K) + '</b><span>zuletzt</span></div></div>' +
      '<div class="kurz-balken" aria-hidden="true">' + K.saeulen.map(x => '<i style="height:' + Math.max(6, Math.round(100 * x.a / K.max)) + '%"' + (x.a ? '' : ' class="leer"') + '></i>').join('') + '</div>' +
      (status ? '<div class="kurz-status">' + status + '</div>' : '') +
      '<span class="kurz-mehr">Alles ansehen →</span></div>';
  }
  const gewaehltesKind = () => { const m = /^#kind=(.+)$/.exec(location.hash || ''); return m ? decodeURIComponent(m[1]) : null; };
  function kindOeffnen(id) {
    D.meldung = null;
    if (id) location.hash = 'kind=' + encodeURIComponent(id);
    else if (gewaehltesKind()) { if (history.length > 1 && D.perKlick) history.back(); else location.hash = ''; }
    D.perKlick = !!id;
  }
  window.addEventListener('hashchange', () => { if (D.row) { zeichnen(); window.scrollTo(0, 0); } });

  function kindKarte(p) {
    return '<div class="karte" id="kind-' + esc(p.id) + '"><div class="kindkopf">' + bild(p) +
      '<h2>' + esc(p.name) + '</h2><span class="leise">Klasse ' + esc(p.klasse) + '</span>' +
      (D.aussehen[p.id] ? '' : '<button class="knopf hell klein" data-a="aussehen">Aussehen ändern</button>') + '</div>' + aussehenBereich(p) +
      (plusAktiv() ? auswertung(p, false) + KS.lernstand.html(p, regel(p.id)) : auswertung(p, true) + plusWerbung()) + plusBereich(p) +
      '<div class="reihe" style="margin-top:14px;justify-content:flex-end"><button class="knopf hell klein" data-a="loeschen">Kind löschen</button></div></div>';
  }

  /* ---------- Aktionen ---------- */
  function verdrahten(p) {
    const k = document.getElementById('kind-' + p.id); if (!k) return;
    const r = regel(p.id);
    if (plusAktiv() && KS.lernstand) KS.lernstand.verdrahten(k, p, r, () => einstellungenSpeichern(p.name), zeichnen);
    k.querySelectorAll('[data-a]').forEach(b => {
      b.onclick = async () => {
        const a = b.getAttribute('data-a');
        if (a === 'loeschen') return kindLoeschen(p);
        if (a === 'aussehen') { D.aussehen[p.id] = JSON.parse(JSON.stringify(p.avatar || {})); return zeichnen(); }
        if (a === 'aussehenZu') { delete D.aussehen[p.id]; return zeichnen(); }
        if (a === 'aussehenSpeichern') { b.disabled = true; return aussehenSpeichern(p); }
        if (a === 'auf') { D.offen[p.id] = true; return zeichnen(); }
        if (a === 'zu') { D.offen[p.id] = false; return zeichnen(); }
        if (a === 'sperren') { r.gesperrt = true; r.freiBis = 0; }
        if (a === 'entsperren') { r.gesperrt = false; }
        if (a === 'frei30' || a === 'frei60') r.freiBis = Date.now() + (a === 'frei30' ? 30 : 60) * 60000;
        if (a === 'freiEnde') r.freiBis = 0;
        if (a === 'speichern') {
          const zeiten = {}; let fehler = '';
          const ed = k.querySelector('.aussehen-editor');
    if (ed && ZZ.avatarEditor) ZZ.avatarEditor(ed, D.aussehen[p.id], { vorschau: k.querySelector('.aussehen-vorschau'), roben: (p.besitz && p.besitz.robe) || [] });
    k.querySelectorAll('.z-art').forEach(s => {
            const t = s.getAttribute('data-tag');
            if (s.value === 'aus') zeiten[t] = 'aus';
            else if (s.value === 'zeit') {
              const f = k.querySelector('.z-fenster[data-tag="' + t + '"]'), von = f.querySelector('.z-von').value, bis = f.querySelector('.z-bis').value;
              if (!(SZ.minuten(von) < SZ.minuten(bis))) fehler = SZ.TAGE[t] + ': „von“ muss vor „bis“ liegen.';
              zeiten[t] = { von, bis };
            }
          });
          if (fehler) { D.meldung = { art: 'fehler', text: fehler }; return zeichnen(); }
          r.zeiten = zeiten; ['limit', 'warnung', 'menue'].forEach(f => { r[f] = Number(k.querySelector('.z-' + f).value) || 0; });
          D.offen[p.id] = false;
        }
        b.disabled = true;
        await einstellungenSpeichern(p.name);
      };
    });
    const ed = k.querySelector('.aussehen-editor');
    if (ed && ZZ.avatarEditor) ZZ.avatarEditor(ed, D.aussehen[p.id], { vorschau: k.querySelector('.aussehen-vorschau'), roben: (p.besitz && p.besitz.robe) || [] });
    k.querySelectorAll('.z-art').forEach(s => {
      s.onchange = () => { k.querySelector('.z-fenster[data-tag="' + s.getAttribute('data-tag') + '"]').hidden = s.value !== 'zeit'; };
    });
  }

  async function einstellungenSpeichern(name) {
    try {
      // nur Einstellungen für Kinder behalten, die es noch gibt
      const ids = (D.row && D.row.daten && D.row.daten.profile || []).map(p => p.id);
      Object.keys(D.einst.kinder).forEach(id => { if (ids.indexOf(id) < 0) delete D.einst.kinder[id]; });
      await rest('eltern_einstellungen?on_conflict=user_id', { methode: 'POST', kopf: { Prefer: 'resolution=merge-duplicates,return=minimal' },
        daten: { user_id: nid(), einstellungen: D.einst } });
      D.meldung = { art: 'ok', text: 'Gespeichert für ' + name + '.' };
    } catch (e) {
      D.meldung = { art: 'fehler', text: (e && e.status === 403) || /row-level/i.test(e && e.message || '') ? 'Speichern nur mit aktivem Plus möglich.' : deutsch(e) };
      await laden(); return;
    }
    zeichnen();
  }

  /* Spielstand im Konto ändern: lesen, ändern, nur schreiben, wenn sich der Stand nicht inzwischen geändert hat
     (ein Gerät spielt gerade) – sonst bis zu dreimal neu versuchen. aendern(daten) gibt false zurück = abbrechen. */
  async function spielstandAendern(aendern) {
    for (let versuch = 0; versuch < 3; versuch++) {
      const r = await rest('spielstaende?select=daten,stand&user_id=eq.' + encodeURIComponent(nid()));
      const row = r && r[0]; if (!row) return false;
      const d = row.daten;
      if (aendern(d) === false) return false;
      const stand = Math.max(Date.now(), Number(row.stand) + 1); d.gespeichertAm = stand;
      const ok = await rest('spielstaende?user_id=eq.' + encodeURIComponent(nid()) + '&stand=eq.' + row.stand + '&select=stand',
        { methode: 'PATCH', kopf: { Prefer: 'return=representation' }, daten: { daten: d, stand } });
      if (ok && ok.length) return true;
    }
    throw new Error('belegt');
  }

  // Nur das Aussehen übernehmen, Gekauftes aus dem Laden (Hut, Brille, Muster, Zauber) bleibt wie im Spiel
  const AUSSEHEN = ['typ', 'haut', 'haar', 'frisur', 'augen', 'mund', 'sommersprossen', 'schmuck', 'schmuckFarbe', 'robe'];
  async function aussehenSpeichern(p) {
    const neu = D.aussehen[p.id];
    try {
      const ok = await spielstandAendern(d => {
        const x = (d.profile || []).filter(q => q.id === p.id)[0]; if (!x) return false;
        x.avatar = x.avatar || {};
        AUSSEHEN.forEach(k => { if (neu[k] !== undefined) x.avatar[k] = neu[k]; });
        if (x.avatar.robe && (x.besitz && x.besitz.robe || []).indexOf(x.avatar.robe) < 0) delete x.avatar.robe;   // nur eigene Umhänge
      });
      delete D.aussehen[p.id];
      D.meldung = ok ? { art: 'ok', text: 'Neues Aussehen für ' + p.name + ' gespeichert. Das Spiel übernimmt es beim nächsten Öffnen.' } : { art: 'fehler', text: p.name + ' gibt es im Konto nicht mehr.' };
    } catch (e) {
      D.meldung = { art: 'fehler', text: e && e.message === 'belegt' ? 'Der Spielstand wird gerade auf einem Gerät gespielt. Bitte gleich noch einmal versuchen.' : deutsch(e) };
    }
    laden();
  }

  async function kindLoeschen(p) {
    if (!window.confirm(p.name + ' wirklich löschen?\n\nDer ganze Spielstand dieses Kindes wird aus dem Konto entfernt und verschwindet auf allen Geräten beim nächsten Öffnen des Spiels. Das lässt sich nicht rückgängig machen.')) return;
    try {
      const ok = await spielstandAendern(d => { d.profile = (d.profile || []).filter(x => x.id !== p.id); if (d.aktiv === p.id) d.aktiv = null; });
      if (ok) {
        delete D.einst.kinder[p.id];
        if (D.plus && D.plus.aktiv) await rest('eltern_einstellungen?on_conflict=user_id', { methode: 'POST', kopf: { Prefer: 'resolution=merge-duplicates,return=minimal' }, daten: { user_id: nid(), einstellungen: D.einst } }).catch(() => null);
        D.meldung = { art: 'ok', text: p.name + ' wurde gelöscht. Auf den Geräten verschwindet das Profil beim nächsten Abgleich.' };
      }
    } catch (e) { D.meldung = { art: 'fehler', text: e && e.message === 'belegt' ? 'Der Spielstand wird gerade auf einem Gerät gespielt. Bitte gleich noch einmal versuchen.' : deutsch(e) }; }
    laden();
  }

  /* ---------- Start ---------- */
  function start() {
    const s = sitzung();
    $('#abmelden').hidden = !s;
    $('#wer').textContent = s && s.nutzer ? s.nutzer.email : '';
    if (!KS.aktiv()) { inhalt.innerHTML = '<div class="karte"><p>Elternkonten sind in dieser Version nicht eingerichtet.</p></div>'; return; }
    if (!s) return anmeldeFormular(inhalt, 'Elternportal', start);
    laden();
  }
  $('#abmelden').onclick = async () => { await abmelden(); D.meldung = null; start(); };
  // Zustand „gesperrt/frei bis“ jede Minute aktualisieren
  setInterval(() => {
    (D.row && D.row.daten && D.row.daten.profile || []).forEach(p => { const e = document.getElementById('zu-' + p.id); if (e) e.innerHTML = zustandText(regel(p.id)); });
  }, 30000);
  start();
})();
