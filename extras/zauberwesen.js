/* =====================================================================
   ZAHLENZAUBER – Zauberwesen: sammeln, wachsen lassen, entwickeln
   - Zum Start wählt das Kind eines von drei Wesen (Feuer, Wasser, Pflanze).
   - Das aktive Wesen sammelt Kraft: jede richtige Antwort, jeder Sieg, jeder Boss.
   - Entwicklung: genug Kraft UND genug besiegte Bosse (Werte in balance.js → wesen).
   - Nach Siegen taucht manchmal ein wildes Wesen auf, passend zum Gebiet.
   - Sammelbuch im Tier-Bildschirm: unentdeckte Formen als Schatten.
   Gespeichert im Profil: P.wesen = { id: { xp, form, seit } }, P.wesenAktiv,
   P.wesenEntwicklung (wartet auf Animation), P.wesenBegegnung (wildes Wesen wartet).
   ===================================================================== */
(function () {
  'use strict';
  const B = ZZ.balance.wesen, W = ZZ.welt;
  const linie = id => W.WESEN.find(w => w.id === id);
  const bild = (...a) => ZZ.wesenBild(...a);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function daten(P) { if (!P.wesen || typeof P.wesen !== 'object' || Array.isArray(P.wesen)) P.wesen = {}; return P.wesen; }
  function aktiv(P) { const d = daten(P); return P.wesenAktiv && d[P.wesenAktiv] && linie(P.wesenAktiv) ? P.wesenAktiv : null; }
  const bosse = P => Object.values(P.gebiete || {}).filter(g => g && g.boss).length;
  function naechste(P, id) {
    const w = daten(P)[id]; if (!w || w.form >= 2) return null;
    const ziel = B.entwicklung[w.form];
    return { ziel, xpOk: w.xp >= ziel.xp, bossOk: bosse(P) >= ziel.bosse, fehltXp: Math.max(0, ziel.xp - w.xp), fehltBosse: Math.max(0, ziel.bosse - bosse(P)) };
  }
  function elementHtml(e) { const E = W.ELEMENTE[e]; return E ? '<span class="element" style="background:' + E.farbe + '">' + E.zeichen + ' ' + E.name + '</span>' : ''; }
  function neuesWesen(P, id) { daten(P)[id] = { xp: 0, form: 0, seit: Date.now() }; if (!aktiv(P)) P.wesenAktiv = id; }
  function pruefeEntwicklung(P) {
    const id = aktiv(P); if (!id) return;
    const n = naechste(P, id);
    if (n && n.xpOk && n.bossOk) P.wesenEntwicklung = id;
  }
  function geben(P, menge) {
    const id = aktiv(P); if (!id) return;
    daten(P)[id].xp += menge;
    pruefeEntwicklung(P);
  }
  const anzahl = P => Object.keys(daten(P)).filter(linie).length;
  const entdeckt = P => W.WESEN.reduce((n, l) => n + (daten(P)[l.id] ? daten(P)[l.id].form + 1 : 0), 0);

  /* ---------- Abzeichen ---------- */
  ZZ.abzeichen({ id: 'wesen1', name: 'Wesenfreund', text: 'Bekomme dein erstes Zauberwesen', z: '♥', farbe: '#ff8fc7', m: 10, ok: (S, P) => anzahl(P) >= 1 });
  ZZ.abzeichen({ id: 'wesen-ent', name: 'Verwandlung', text: 'Ein Zauberwesen entwickelt sich', z: '✧', farbe: '#9b6bff', m: 25, ok: (S, P) => Object.values(daten(P)).some(w => w.form >= 1) });
  ZZ.abzeichen({ id: 'wesen5', name: 'Wesen-Sammler', text: 'Sammle 5 Zauberwesen', z: '5', farbe: '#3fae4a', m: 30, ok: (S, P) => anzahl(P) >= 5 });
  ZZ.abzeichen({ id: 'wesen-max', name: 'Meister der Wesen', text: 'Ein Zauberwesen erreicht seine letzte Form', z: '★', farbe: '#ffb820', m: 50, ok: (S, P) => Object.values(daten(P)).some(w => w.form >= 2) });

  /* ---------- Kraft sammeln ---------- */
  ZZ.bei('richtig', ctx => geben(ctx.P, B.xpProRichtig));

  ZZ.bei('sieg', ctx => {
    const P = ctx.P, k = ctx.kampf, id = aktiv(P);
    if (id) {
      geben(P, k.boss ? B.xpBoss : B.xpSieg);
      const l = linie(id), w = daten(P)[id], n = naechste(P, id);
      // Bosse zählen erst nach dem Sieg-Andockpunkt; ein frischer Boss-Sieg zählt hier schon mit
      const bossJetzt = k.boss && !(P.gebiete[k.g.id] || {}).boss ? 1 : 0;
      if (n && n.xpOk && (n.bossOk || n.fehltBosse <= bossJetzt)) ctx.html.push('<p class="ueberraschung">✨ Mit deinem ' + esc(l.namen[w.form]) + ' passiert etwas … Geh zur Karte!</p>');
      else if (n && n.xpOk && w.bossHinweis !== w.form) {
        w.bossHinweis = w.form;
        ctx.html.push('<p class="tier-info">' + esc(l.namen[w.form]) + ' hat genug Kraft! Besiege noch ' + (n.fehltBosse === 1 ? 'einen Boss' : n.fehltBosse + ' Bosse') + ', dann entwickelt es sich.</p>');
      } else if (n) ctx.html.push('<p class="tier-info">' + esc(l.namen[w.form]) + ': noch ' + n.fehltXp + ' Kraft bis zur Entwicklung</p>');
    }
    // Wildes Wesen (erst, wenn das Kind schon eins hat)
    // Wildes Wesen nur als Belohnung für gute Leistung (fehlerfreier Sieg, siehe balance.wesen)
    const leistung = (k.falsch || 0) <= (B.begegnungMaxFehler === undefined ? 99 : B.begegnungMaxFehler);
    if (anzahl(P) && !P.wesenBegegnung && leistung && Math.random() < B.begegnung) {
      const moeglich = W.WESEN.filter(l => !daten(P)[l.id] && l.gebiete.indexOf(k.g.id) >= 0);
      const gew = moeglich.map(l => l.selten ? B.seltenFaktor : 1), summe = gew.reduce((a, b) => a + b, 0);
      let r = Math.random() * summe, wahl = null;
      for (let i = 0; i < moeglich.length && !wahl; i++) { r -= gew[i]; if (r <= 0) wahl = moeglich[i]; }
      if (wahl) { P.wesenBegegnung = wahl.id; ctx.html.push('<p class="ueberraschung">Im Gebüsch raschelt etwas … Schau auf der Karte nach!</p>'); }
    }
  });

  /* Das aktive Wesen kämpft sichtbar mit */
  ZZ.bei('arena', ctx => {
    const id = aktiv(ctx.P), held = ctx.arena.querySelector('#held');
    if (!id || !held) return;
    held.insertAdjacentHTML('beforeend', '<div class="kampf-wesen">' + bild(id, daten(ctx.P)[id].form, 'wesen im-kampf') + '</div>');
  });

  /* ---------- Fenster auf der Karte: Start-Wesen, Entwicklung, Begegnung ---------- */
  ZZ.bei('karte', ctx => {
    const P = ctx.P, ui = ctx.ui;
    setTimeout(() => {
      if (document.querySelector('.overlay') || ZZ.spiel.zustand.P !== P || document.getElementById('s-karte').hidden) return;
      const heute = ZZ.spiel.heute();
      pruefeEntwicklung(P);
      if (P.wesenEntwicklung && daten(P)[P.wesenEntwicklung]) return entwickeln(P, ui);
      if (P.wesenBegegnung && linie(P.wesenBegegnung) && !daten(P)[P.wesenBegegnung]) return begegnung(P, ui);
      // Start-Wesen anbieten: nach dem ersten Sieg, nicht gleichzeitig mit der Tier-Auswahl
      const tierFertig = Object.keys(P.haustiere || {}).length || P.eiSpaeter === heute;
      if (!anzahl(P) && (P.statistik && P.statistik.siege >= 1) && tierFertig && P.wesenSpaeter !== heute) startWahl(P, ui);
    }, 450);
  });

  function startKarten(P) {
    return W.WESEN.filter(l => l.start).map(l => '<button class="wesen-karte" data-wesen="' + l.id + '">' + bild(l.id, 0, 'wesen') + '<span class="iname">' + esc(l.namen[0]) + '</span>' + elementHtml(l.element) + '</button>').join('');
  }
  function waehlen(P, ui, id) {
    neuesWesen(P, id); P.wesenAktiv = id;
    ui.pruefeAbzeichen(); ui.speichern(); ui.piep('kauf');
    const l = linie(id);
    const k = ui.overlay('<div class="sieg-bild">' + bild(id, 0, 'wesen gross-wesen') + '</div><h2>' + esc(l.namen[0]) + ' begleitet dich!</h2><p>' + esc(l.text) + '</p><p>Mit jeder richtigen Antwort sammelt es Kraft. Mit genug Kraft und nach einem Boss-Sieg entwickelt es sich!</p><div class="reihe"><button class="knopf" id="ok">Los geht\'s</button></div>');
    k.querySelector('#ok').onclick = () => { ui.schliesse(); if (!document.getElementById('s-tiere').hidden) ZZ.spiel.tiere(); };
  }
  function startWahl(P, ui) {
    const k = ui.overlay('<h2>Ein Zauberwesen möchte dich begleiten!</h2><p>Such dir eins aus. Es wächst mit jeder richtigen Antwort und kann sich verwandeln.</p><div class="wesen-wahl">' + startKarten(P) + '</div><button class="zurueck dunkel" id="spaeter">Später</button>', 'fest breit');
    k.querySelectorAll('[data-wesen]').forEach(b => b.onclick = () => waehlen(P, ui, b.dataset.wesen));
    k.querySelector('#spaeter').onclick = () => { P.wesenSpaeter = ZZ.spiel.heute(); ui.speichern(); ui.schliesse(); };
  }

  function entwickeln(P, ui) {
    const id = P.wesenEntwicklung; P.wesenEntwicklung = null;
    const w = daten(P)[id], l = linie(id);
    if (!w || w.form >= 2) { ui.speichern(); return; }
    const vor = w.form; w.form++;
    ui.pruefeAbzeichen(); ui.speichern();
    const k = ui.overlay('<h2>Was passiert mit ' + esc(l.namen[vor]) + '?</h2><div class="entwicklung-buehne">' + bild(id, vor, 'wesen alt') + bild(id, w.form, 'wesen neu') + '</div>' +
      '<div class="entwicklung-text"><h2>' + esc(l.namen[vor]) + ' hat sich zu ' + esc(l.namen[w.form]) + ' entwickelt!</h2>' + (w.form < 2 ? '<p>Sammle weiter Kraft für die letzte Form.</p>' : '<p>Das ist seine stärkste Form!</p>') +
      '<div class="reihe"><button class="knopf" id="ok">Super!</button></div></div>', 'fest');
    setTimeout(() => ui.piep('sieg'), 2500);
    k.querySelector('#ok').onclick = () => ui.schliesse();
  }

  function begegnung(P, ui) {
    const id = P.wesenBegegnung, l = linie(id);
    const k = ui.overlay('<div class="sieg-bild">' + bild(id, 0, 'wesen gross-wesen') + '</div><h2>Ein wildes ' + esc(l.namen[0]) + '!</h2>' + elementHtml(l.element) + '<p>' + esc(l.text) + '</p><p>Es schaut dich neugierig an und möchte mitkommen.</p>' +
      '<div class="reihe"><button class="knopf gruen" id="ja">Mitnehmen</button><button class="knopf hell" id="nein">Weiterziehen</button></div>', 'fest');
    k.querySelector('#ja').onclick = () => {
      P.wesenBegegnung = null; neuesWesen(P, id); ui.pruefeAbzeichen(); ui.speichern(); ui.piep('kauf'); ui.schliesse();
      ui.toast(l.namen[0] + ' ist jetzt in deinem Sammelbuch!');
    };
    k.querySelector('#nein').onclick = () => { P.wesenBegegnung = null; ui.speichern(); ui.schliesse(); };
  }

  /* ---------- Abschnitt im Tier-Bildschirm ---------- */
  ZZ.bei('tiere', ctx => {
    const P = ctx.P, ui = ctx.ui, box = document.getElementById('w-inhalt');
    if (!box) return;
    document.getElementById('w-zahl').textContent = entdeckt(P) + ' von ' + W.WESEN.length * 3 + ' entdeckt';
    if (!anzahl(P)) {
      box.innerHTML = '<p class="leer">Such dir dein erstes Zauberwesen aus!</p><div class="wesen-wahl">' + startKarten(P) + '</div>';
      box.querySelectorAll('[data-wesen]').forEach(b => b.onclick = () => waehlen(P, ui, b.dataset.wesen));
      return;
    }
    const id = aktiv(P) || Object.keys(daten(P)).find(linie);
    P.wesenAktiv = id;
    const w = daten(P)[id], l = linie(id), n = naechste(P, id);
    let status, anteil = 1;
    if (!n) status = 'Voll entwickelt!';
    else {
      anteil = Math.min(1, w.xp / n.ziel.xp);
      status = !n.xpOk ? 'Noch ' + n.fehltXp + ' Kraft bis zur nächsten Entwicklung' :
        !n.bossOk ? '<span class="bereit">Genug Kraft! Besiege noch ' + (n.fehltBosse === 1 ? 'einen Boss' : n.fehltBosse + ' Bosse') + '.</span>' : '<span class="bereit">Bereit zur Entwicklung – geh zur Karte!</span>';
    }
    let html = '<div class="wesen-aktiv">' + bild(id, w.form, 'wesen') + '<div><b>' + esc(l.namen[w.form]) + '</b>' + elementHtml(l.element) +
      '<small>Form ' + (w.form + 1) + ' von 3 · kämpft mit dir</small><div class="xpbalken"><span style="width:' + Math.round(anteil * 100) + '%"></span></div><small>' + status + '</small></div></div>';
    const meine = W.WESEN.filter(x => daten(P)[x.id]);
    if (meine.length > 1) html += '<div class="wesen-liste">' + meine.map(x => '<button class="wesen-karte' + (x.id === id ? ' an' : '') + '" data-wesen="' + x.id + '">' + bild(x.id, daten(P)[x.id].form, 'wesen') + '<span class="iname">' + esc(x.namen[daten(P)[x.id].form]) + '</span><small>' + (x.id === id ? 'Kämpft mit dir' : 'Mitnehmen') + '</small></button>').join('') + '</div>';
    html += '<h3 style="margin-top:18px">Sammelbuch</h3><div class="sammelbuch">' + W.WESEN.map(x => [0, 1, 2].map(f => {
      const ok = daten(P)[x.id] && daten(P)[x.id].form >= f;
      return '<div class="sammel-eintrag' + (ok ? '' : ' unbekannt') + '">' + bild(x.id, f, 'wesen', { schatten: !ok }) + '<span>' + (ok ? esc(x.namen[f]) : '???') + '</span></div>';
    }).join('')).join('') + '</div>';
    box.innerHTML = html;
    box.querySelectorAll('.wesen-liste [data-wesen]').forEach(b => b.onclick = () => { P.wesenAktiv = b.dataset.wesen; ui.speichern(); ZZ.spiel.tiere(); });
  });

  ZZ.zauberwesen = { daten, aktiv, naechste, neuesWesen, bosse };
})();
