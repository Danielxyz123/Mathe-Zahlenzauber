/* =====================================================================
   ZAHLENZAUBER – Plus: Spielzeiten der Eltern
   Teil 1 (ZZ.spielzeiten.pruefen) ist eigenständig und wird auch vom Elternportal genutzt.
   Teil 2 setzt die Regeln im Spiel um – nur mit Elternkonto UND aktivem Plus:
   - Regeln kommen aus public.eltern_einstellungen, gemerkt in localStorage['zahlenzauber.regeln']
     (offline gilt der letzte bekannte Stand).
   - Nie mitten im Kampf sperren: geprüft wird auf der Karte und vor jedem Kampf.
   - Tageslimit zählt die Spielminuten pro Kind auf diesem Gerät (localStorage['zahlenzauber.spielzeit']).
   Regel eines Kindes: { zeiten: { "0".."6": "aus" | {von:"14:00", bis:"18:00"} }, limit: Minuten Lernzeit pro Tag (0 = keins),
                        warnung: Minuten vorher ankündigen (0 = aus), menue: Minuten am Stück in Laden/Tieren/Avatar (0 = frei),
                        gesperrt: bool, freiBis: ms }  – fehlender Wochentag = ganzer Tag frei.
   Fehlende Werte = STANDARD (mit Plus gilt also auch ohne Einstellung: 20 Min. Lernzeit, Ankündigung 5 Min. vorher, Menüs 2 Min.).
   ===================================================================== */
(function () {
  'use strict';
  const TAGE = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
  const minuten = t => { const m = /^(\d{1,2}):(\d{2})$/.exec(t || ''); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };
  const uhr = d => String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');

  /* Nächster Zeitpunkt (Text), ab dem wieder gespielt werden darf – höchstens 7 Tage voraus */
  function naechsteFreigabe(r, jetzt) {
    for (let i = 0; i <= 7; i++) {
      const d = new Date(jetzt); d.setDate(d.getDate() + i);
      const z = (r.zeiten || {})[d.getDay()];
      if (z === 'aus') continue;
      let ab = 0;
      if (z && typeof z === 'object') { ab = minuten(z.von); if (ab === null) continue; }
      const nm = jetzt.getHours() * 60 + jetzt.getMinutes();
      if (i === 0 && ab <= nm) continue;
      const wann = i === 0 ? 'heute' : i === 1 ? 'morgen' : 'am ' + TAGE[d.getDay()];
      return wann + (ab ? ' ab ' + z.von + ' Uhr' : '');
    }
    return null;
  }

  const STANDARD = { zeiten: {}, limit: 20, warnung: 5, menue: 2, gesperrt: false, freiBis: 0 };
  function vollstaendig(r) {
    const v = Object.assign({}, STANDARD, r || {});
    ['limit', 'warnung', 'menue'].forEach(k => { v[k] = Number(v[k]); if (!(v[k] >= 0)) v[k] = STANDARD[k]; });
    return v;
  }

  /* Wie viele Minuten bleiben noch, bis gesperrt wird? null = kein Ende absehbar */
  function rest(r, jetztMs, minutenHeute) {
    if (!r || pruefen(r, jetztMs, minutenHeute)) return null;
    const jetzt = new Date(jetztMs || Date.now());
    if (r.freiBis && r.freiBis > jetzt.getTime()) return Math.ceil((r.freiBis - jetzt.getTime()) / 60000);
    let m = null;
    const z = (r.zeiten || {})[jetzt.getDay()];
    if (z && typeof z === 'object' && minuten(z.bis) !== null) m = minuten(z.bis) - (jetzt.getHours() * 60 + jetzt.getMinutes());
    else if (!z) m = 24 * 60 - (jetzt.getHours() * 60 + jetzt.getMinutes());   // ganzer Tag: Ende um Mitternacht zählt nicht
    if (r.limit > 0) { const l = r.limit - (minutenHeute || 0); m = m === null ? l : Math.min(m, l); }
    if (!r.limit && z === undefined) return null;
    return m;
  }

  /* null = Spielen erlaubt, sonst { grund, titel, text } */
  function pruefen(r, jetztMs, minutenHeute) {
    if (!r) return null;
    const jetzt = new Date(jetztMs || Date.now());
    if (r.freiBis && r.freiBis > jetzt.getTime()) return null;           // spontan freigegeben
    if (r.gesperrt) return { grund: 'gesperrt', titel: 'Spielpause', text: 'Deine Eltern haben gerade eine Pause eingelegt.' };
    const z = (r.zeiten || {})[jetzt.getDay()];
    const nm = jetzt.getHours() * 60 + jetzt.getMinutes();
    if (z === 'aus') {
      const n = naechsteFreigabe(r, jetzt);
      return { grund: 'tag', titel: 'Heute ist spielfrei', text: n ? 'Weiter geht es ' + n + '.' : '' };
    }
    if (z && typeof z === 'object') {
      const von = minuten(z.von), bis = minuten(z.bis);
      if (von !== null && bis !== null && (nm < von || nm >= bis)) {
        const n = naechsteFreigabe(r, jetzt);
        return { grund: 'zeit', titel: 'Gerade keine Lernzeit', text: 'Heute ist Lernzeit von ' + z.von + ' bis ' + z.bis + ' Uhr.' + (n && nm < von ? '' : n ? ' Weiter geht es ' + n + '.' : '') };
      }
    }
    if (r.limit > 0 && (minutenHeute || 0) >= r.limit) {
      const morgen = new Date(jetzt); morgen.setDate(morgen.getDate() + 1); morgen.setHours(0, 0, 0, 0);
      const n = naechsteFreigabe(r, new Date(morgen.getTime() - 60000));
      return { grund: 'limit', titel: 'Für heute ist Schluss', text: 'Die Lernzeit für heute (' + r.limit + ' Minuten) ist geschafft. Super!' + (n ? ' Weiter geht es ' + n + '.' : '') };
    }
    return null;
  }
  window.ZZ = window.ZZ || {};
  ZZ.spielzeiten = { TAGE, STANDARD, vollstaendig, pruefen, rest, uhr, minuten };

  /* ===================== Teil 2: im Spiel ===================== */
  if (!ZZ.spiel || !ZZ.bei) return;
  const G = ZZ.spiel, Z = G.zustand;
  const REGELN = 'zahlenzauber.regeln', ZEIT = 'zahlenzauber.spielzeit';
  const heute = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };

  function cacheLesen() {
    try {
      const c = JSON.parse(localStorage.getItem(REGELN) || 'null');
      const s = G.konto && G.konto.sitzung();
      return c && s && s.nutzer && c.nutzer === s.nutzer.id ? c : null;    // nur für das angemeldete Konto
    } catch (e) { return null; }
  }
  function cacheSetzen(c) { try { if (c) localStorage.setItem(REGELN, JSON.stringify(c)); else localStorage.removeItem(REGELN); } catch (e) { /* egal */ } }
  function regelFuer(p) {
    const c = cacheLesen();
    if (!c || !c.plus || !p) return null;
    if (c.plusBis && c.plusBis < new Date().toISOString().slice(0, 10)) return null;   // Plus abgelaufen
    return vollstaendig((c.kinder || {})[p.id]);      // mit Plus gelten immer Regeln (sonst Standard)
  }
  function zeitLesen() { try { return JSON.parse(localStorage.getItem(ZEIT) || '{}') || {}; } catch (e) { return {}; } }
  function minutenHeute(p) { const z = zeitLesen()[p.id]; return z && z.tag === heute() ? z.min : 0; }
  function minuteZaehlen(p) {
    const alle = zeitLesen(), z = alle[p.id] && alle[p.id].tag === heute() ? alle[p.id] : { tag: heute(), min: 0 };
    z.min++; alle[p.id] = z;
    Object.keys(alle).forEach(k => { if (alle[k].tag !== heute()) delete alle[k]; });
    try { localStorage.setItem(ZEIT, JSON.stringify(alle)); } catch (e) { /* egal */ }
  }
  function sperre(p) { const r = regelFuer(p); return r ? pruefen(r, Date.now(), minutenHeute(p)) : null; }

  /* Regeln vom Server holen */
  let holtGerade = false;
  async function holen() {
    if (holtGerade || !G.konto || !G.konto.aktiv() || !G.konto.sitzung()) return;
    holtGerade = true;
    try {
      const s = G.konto.sitzung(), z = await G.konto.zugang();
      if (!z) return;
      const plus = await G.konto.anfrage('/rest/v1/rpc/mein_plus', { methode: 'POST', zugang: z, daten: {} });
      let kinder = {};
      if (plus && plus.aktiv) {
        const r = await G.konto.anfrage('/rest/v1/eltern_einstellungen?select=einstellungen&user_id=eq.' + encodeURIComponent(s.nutzer.id), { zugang: z });
        kinder = (r && r[0] && r[0].einstellungen && r[0].einstellungen.kinder) || {};
      }
      cacheSetzen({ nutzer: s.nutzer.id, plus: !!(plus && plus.aktiv), plusBis: plus && plus.bis || null, kinder, geholt: Date.now() });
      if (ruhigGenug()) pruefenUndZeigen();
    } catch (e) {
      if (e && e.code === 'PGRST202') cacheSetzen(null);      // Datenbank ohne Plus-Teil: keine Regeln
    } finally { holtGerade = false; }
  }

  /* Sperrbildschirm */
  const sichtbar = id => { const e = document.getElementById(id); return !!e && !e.hidden; };
  const ruhigGenug = () => !Z.kampf && !!Z.P && !sichtbar('s-eltern') && !sichtbar('s-profile') && !sichtbar('s-erstellen');
  // Eigene Ebene (keine .overlay): andere Fenster (Tierwahl, Belohnungen) schließen sie nicht
  let ebene = null;
  const zeigt = () => !!(ebene && ebene.parentNode);
  function entfernen() { if (ebene && ebene.parentNode) ebene.parentNode.removeChild(ebene); ebene = null; }
  function pruefenUndZeigen() {
    const sp = sperre(Z.P);
    if (!sp) { entfernen(); return false; }
    const html = '<div class="overlay-karte"><div class="pause-mond">🌙</div><h2>' + G.esc(sp.titel) + '</h2><p>' + G.esc(sp.text) + '</p>' +
      '<p class="leise">Dein Fortschritt ist gespeichert.</p>' +
      '<div class="reihe"><button class="knopf hell" id="pause-wechsel">Anderes Kind</button><button class="knopf hell" id="pause-eltern">Eltern</button></div></div>';
    if (zeigt() && ebene.getAttribute('data-text') === sp.titel + sp.text) return true;
    entfernen();
    ebene = document.createElement('div'); ebene.className = 'spielpause'; ebene.setAttribute('data-text', sp.titel + sp.text);
    ebene.innerHTML = html; document.body.appendChild(ebene);
    ebene.querySelector('#pause-wechsel').onclick = () => { entfernen(); G.schliesseOverlay(); G.profilWahl(); };
    ebene.querySelector('#pause-eltern').onclick = () => { entfernen(); G.elternTor(); };
    return true;
  }

  // Vor jedem Kampf und auf der Karte prüfen
  ZZ.bei('karte', () => { setTimeout(() => { if (ruhigGenug()) pruefenUndZeigen(); ankuendigen(); }, 50); });
  ZZ.bei('kampfStart', () => entfernen());
  G.spielzeitSperre = () => pruefenUndZeigen();
  ZZ.bei('kampfVorher', ctx => { if (!ctx.abbrechen && pruefenUndZeigen()) ctx.abbrechen = true; });

  /* ---------- Ankündigung: „Noch 5 Minuten“ (einmal pro Kind, Tag und Ende) ---------- */
  function hinweis(text, sek) {
    const alt = document.querySelector('.toast.spielzeit-hinweis'); if (alt) alt.remove();
    const x = G.el('div', 'toast spielzeit-hinweis', G.esc(text)); document.body.appendChild(x);
    setTimeout(() => x.remove(), (sek || 6) * 1000);
  }
  function ankuendigen() {
    const p = Z.P, r = regelFuer(p);
    if (!r || !r.warnung || document.hidden || zeigt()) return;
    const m = rest(r, Date.now(), minutenHeute(p));
    if (m === null || m <= 0 || m > r.warnung) return;
    const schluessel = 'zz.angekuendigt.' + p.id + '.' + heute() + '.' + (r.freiBis > Date.now() ? r.freiBis : r.limit + '/' + JSON.stringify((r.zeiten || {})[new Date().getDay()] || ''));
    try { if (sessionStorage.getItem(schluessel)) return; sessionStorage.setItem(schluessel, '1'); } catch (e) { /* egal */ }
    hinweis('⏰ Noch ' + (m === 1 ? '1 Minute' : m + ' Minuten') + ' Lernzeit – dann ist Pause.', 7);
  }

  /* ---------- Zu lange in den Avatar-Menüs: dann nur noch Rechnen ---------- */
  const MENUES = ['s-ausruestung', 's-tiere', 's-erstellen'];
  const M = { sek: 0, gesperrt: false, richtig: 0 };
  // „Erschaffe deinen Zauberer“ (neues Kind) zählt nicht, nur „Zauberer bearbeiten“
  const neuesKind = () => { const t = document.getElementById('e-titel'); return sichtbar('s-erstellen') && !!t && t.textContent.indexOf('bearbeiten') < 0; };
  const imMenue = () => !!Z.P && MENUES.some(sichtbar) && !neuesKind();
  function menueGesperrt() { const r = regelFuer(Z.P); return !!(r && r.menue > 0 && M.gesperrt); }
  function menueHinweis() {
    hinweis('🧮 Genug verkleidet! Jetzt wird gerechnet. Nach 5 richtigen Aufgaben sind Laden und Tiere wieder offen.', 7);
  }
  setInterval(() => {
    const r = regelFuer(Z.P);
    if (!r || !r.menue || document.hidden || !imMenue()) return;
    M.sek += 5;
    if (M.sek >= r.menue * 60 && !M.gesperrt) { M.gesperrt = true; M.richtig = 0; G.schliesseOverlay(); G.karte(); menueHinweis(); }
  }, 5000);
  ZZ.bei('richtig', () => { if (M.gesperrt && ++M.richtig >= 5) { M.gesperrt = false; M.sek = 0; } });
  ZZ.bei('sieg', () => { M.gesperrt = false; M.sek = 0; });
  ZZ.bei('kampfStart', () => { if (!M.gesperrt) M.sek = 0; });       // Rechnen setzt die Menüzeit zurück
  // Eingänge zu den Menüs sperren (Neues Kind anlegen bleibt erlaubt)
  window.addEventListener('load', () => {
    ['ausruestung', 'tiere', 'erstellen'].forEach(n => {
      const alt = G[n]; if (typeof alt !== 'function') return;
      G[n] = function (x) {
        if (menueGesperrt() && !(n === 'erstellen' && !x)) { menueHinweis(); if (!sichtbar('s-karte')) G.karte(); return; }
        return alt.apply(this, arguments);
      };
    });
  });

  // Minuten zählen (nur sichtbar und im Spiel) und Regeln regelmäßig neu holen
  let tick = 0;
  setInterval(() => {
    tick++;
    if (!document.hidden && Z.P && !zeigt() && !sichtbar('s-eltern') && !sichtbar('s-profile') && regelFuer(Z.P)) minuteZaehlen(Z.P);
    if (tick % 2 === 0 && !document.hidden) holen();
    if (ruhigGenug()) pruefenUndZeigen();
    ankuendigen();
  }, 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) holen(); });
  setTimeout(holen, 1500);
  G.spielzeiten = { holen, sperre, minutenHeute, cacheSetzen, regelFuer, menue: M };
})();
