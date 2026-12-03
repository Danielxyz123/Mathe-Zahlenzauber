/* =====================================================================
   ZAHLENZAUBER – Bildschirm: Kampf, Aufgaben, Sieg und Niederlage
   ===================================================================== */
(function () {
  'use strict';
  const G = ZZ.spiel, Z = G.zustand, B = ZZ.balance;
  const { MONSTER, GEBIETE, RAENGE } = ZZ.welt;
  const $ = (...a) => G.$(...a);
  const av = (...a) => G.av(...a);
  const el = (...a) => G.el(...a);
  const entwicklungHtml = (...a) => G.entwicklungHtml(...a);
  const esc = (...a) => G.esc(...a);
  const gebiet = (...a) => G.gebiet(...a);
  const heute = (...a) => G.heute(...a);
  const karte = (...a) => G.karte(...a);
  const level = (...a) => G.level(...a);
  const muenzIcon = (...a) => G.muenzIcon(...a);
  const overlay = (...a) => G.overlay(...a);
  const piep = (...a) => G.piep(...a);
  const pruefeAbzeichen = (...a) => G.pruefeAbzeichen(...a);
  const quest = (...a) => G.quest(...a);
  const rang = (...a) => G.rang(...a);
  const schliesseOverlay = (...a) => G.schliesseOverlay(...a);
  const speichern = (...a) => G.speichern(...a);
  const sprechToast = (...a) => G.sprechToast(...a);
  const vorlesen = (...a) => G.vorlesen(...a);
  const zeige = (...a) => G.zeige(...a);
  const TON = G.TON;

  /* ===== Kampf ===== */
  /* extra = { mission } für Sonderkämpfe (kern/training.js). Vor dem Start dürfen Erweiterungen
     abbrechen (Andockpunkt 'kampfVorher': Lernzeit vorbei, Pflicht-Mission …). */
  function starteKampf(g, boss, extra) {
    if (ZZ.ausloesen('kampfVorher', { P: Z.P, g, boss, extra: extra || null, abbrechen: false }).abbrechen) return;
    const gi = GEBIETE.indexOf(g);
    const artId = boss ? g.boss : ZZ.h.wahl(g.monster);
    const K = B.kampf;
    const hp = boss ? K.hpBoss[gi] : K.hpNormal[gi];
    Z.kampf = { tierStart: Z.P.begleiter && Z.P.haustiere[Z.P.begleiter] ? ZZ.tiere.stufe(Z.P.haustiere[Z.P.begleiter].xp) : null, g, boss, artId, art: MONSTER[artId], hp, hpMax: hp, herzen: K.herzen, herzenMax: K.herzen, wut: false, serie: 0, richtig: 0, falsch: 0, aufgabe: null, letzte: null, sperre: false, eingabe: '', mission: extra && extra.mission || null };
    ZZ.ausloesen('kampfStart', { P: Z.P, kampf: Z.kampf, ui: ZZ.ui });
    if (Z.kampf.event) { Z.kampf.hp = Z.kampf.hpMax = K.hpEvent; }
    const art = Z.kampf.art;
    zeige('s-kampf');
    const arena = $('#arena');
    arena.className = 'arena g-' + g.id;
    const ht = Z.P.begleiter && Z.P.haustiere[Z.P.begleiter];
    const begl = ht ? '<div id="begleiter">' + ZZ.tiere.bild(Z.P.begleiter, ht.xp, 'tier begleiter') + '</div>' : '';
    arena.style.backgroundImage = ZZ.kunst.szeneHintergrund(g.id);   // Landschaft als Hintergrund (Safari 15)
    arena.innerHTML =
      '<div class="seite links"><div class="herzen" id="herzen"></div><div class="figur held" id="held">' + ZZ.kunst.avatar(av(Z.P), 'avatar kampf') + begl + '</div></div>' +
      '<div class="seite rechts"><div class="mname">' + (Z.kampf.schillernd ? '<span class="schillermarke">✦</span> ' : '') + art.name + (boss ? ' <span class="bossmarke">Boss</span>' : '') + '</div><div class="hpbalken"><span id="hp"></span></div><div class="hpzahl" id="hpzahl"></div><div class="figur gegner" id="gegner">' + ZZ.kunst.monster(art, 'monster kampf' + (boss ? ' boss' : '') + (Z.kampf.schillernd ? ' schillernd' : '')) + '</div></div>' +
      '<div id="effekte"></div><div class="serie" id="serie"></div>';
    ZZ.ausloesen('arena', { P: Z.P, kampf: Z.kampf, arena, ui: ZZ.ui });
    $('#k-flucht').onclick = () => { Z.kampf = null; karte(); };
    statusZeichnen();
    naechsteAufgabe();
  }

  function statusZeichnen() {
    $('#herzen').innerHTML = Array.from({ length: Z.kampf.herzenMax }, (_, i) => '<svg viewBox="0 0 24 22" class="herz' + (i < Z.kampf.herzen ? '' : ' leer') + '"><path d="M12 21 L3 12 Q-1 7 3 3 Q7 -1 12 4 Q17 -1 21 3 Q25 7 21 12Z"/></svg>').join('');
    $('#hp').style.width = (Z.kampf.hp / Z.kampf.hpMax * 100) + '%';
    $('#hpzahl').textContent = Z.kampf.hp + ' / ' + Z.kampf.hpMax;
    $('#gegner').classList.toggle('wuetend', Z.kampf.wut);
    $('#serie').textContent = Z.kampf.serie >= 2 ? Z.kampf.serie + 'er Serie!' : '';
    $('#serie').classList.toggle('an', Z.kampf.serie >= 2);
  }

  function naechsteAufgabe() {
    const a = ZZ.neueAufgabe(Z.P, Z.kampf.g.bereiche, Z.kampf.letzte);
    const box = $('#aufgabe');
    if (!a) { box.innerHTML = '<p>Für diese Klasse sind keine Module aktiv. Bitte im Elternbereich Module einschalten.</p>'; return; }
    Z.kampf.aufgabe = a; Z.kampf.letzte = a.modul.id; Z.kampf.eingabe = ''; Z.kampf.sperre = false;
    let html = '<div class="aufgabe-kopf"><span class="modulname">' + esc(a.modul.titel) + '</span><span class="kopf-knoepfe"><button class="zu-schwer" id="zu-schwer"' + ((Z.kampf.zuSchwer || 0) >= B.kampf.zuSchwerProKampf ? ' hidden' : '') + '>Zu schwer</button><button class="vorlesen" id="vorlesen" aria-label="Vorlesen"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8q3 4 0 8M18.5 5.5q5 6.5 0 13" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg></button></span></div>';
    if (a.hinweis) html += '<div class="hinweis">' + a.hinweis + '</div>';
    // Lange Textfragen in normaler Schrift, Rechnungen weiter groß
    const reinerText = String(a.frage).replace(/<[^>]+>/g, '');
    const langerText = !/class="(sachtext|fragetext|musterreihe)"/.test(a.frage) && /[a-zäöüß]{3,}/i.test(reinerText) && reinerText.length > 32;
    html += '<div class="frage">' + (langerText ? '<span class="fragetext">' + a.frage + '</span>' : a.frage) + '</div>';
    if (a.bild) html += '<div class="bild">' + a.bild + '</div>';
    if (a.typ === 'auswahl') {
      // Lesefreie Aufgaben mit Bild-Antworten: Bilder untereinander und groß (Kinderfinger, Längen vergleichen)
      const bildAntworten = a.modul.lesefrei && a.optionen.some(o => typeof o === 'object');
      html += '<div class="optionen' + (bildAntworten ? ' bilder' : '') + '">' + a.optionen.map((o, i) => {
        const w = typeof o === 'object' ? o.wert : o, z = typeof o === 'object' ? o.anzeige : esc(o);
        return '<button class="option" data-wert="' + esc(w) + '">' + z + '</button>';
      }).join('') + '</div>';
    } else {
      html += '<div class="antwortfeld"><span id="eingabe" class="eingabe"></span>' + (a.einheit ? '<span class="einheit">' + esc(a.einheit) + '</span>' : '') + '</div>';
      html += '<div class="ziffern">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(z => '<button data-z="' + z + '">' + z + '</button>').join('') +
        (a.komma ? '<button data-z="," class="komma" aria-label="Komma">,</button><button data-z="0">0</button><button data-z="del" class="del" aria-label="Löschen">⌫</button><button data-z="ok" class="ok breit">Zaubern!</button>'
        : '<button data-z="del" class="del" aria-label="Löschen">⌫</button><button data-z="0">0</button><button data-z="ok" class="ok">Zaubern!</button>') + '</div>';
    }
    box.innerHTML = html;
    box.classList.remove('neu'); void box.offsetWidth; box.classList.add('neu');
    // Vorlesen: eigener Sprechtext der Aufgabe (sprich) oder Hinweis + Frage.
    // Klasse 1 (Leseanfänger) automatisch; im Elternbereich einstellbar (profil.vorlesen: auto | immer | nie).
    const sprechtext = a.sprich || ((a.hinweis ? a.hinweis + '. ' : '') + a.frage);  // doppelte Satzzeichen räumt G.sprechbar weg
    $('#vorlesen').onclick = () => vorlesen(sprechtext);
    const auto = Z.P.vorlesen === 'immer' || (Z.P.vorlesen !== 'nie' && Z.P.klasse === 1);
    if (a.vorlesen || a.modul.lesefrei || auto) $('#vorlesen').classList.add('betont');
    if (auto) setTimeout(() => { if (Z.kampf && Z.kampf.aufgabe === a) vorlesen(sprechtext); }, 350);
    $('#zu-schwer').onclick = zuSchwer;
    box.querySelectorAll('.option').forEach(b => b.onclick = () => antworten(b.dataset.wert, b));
    box.querySelectorAll('.ziffern button').forEach(b => b.onclick = () => taste(b.dataset.z));
    eingabeZeigen();
  }
  function eingabeZeigen() { const e = $('#eingabe'); if (e) e.textContent = Z.kampf.eingabe || ' '; }
  function taste(z) {
    if (!Z.kampf || Z.kampf.sperre || !Z.kampf.aufgabe || Z.kampf.aufgabe.typ === 'auswahl') return;
    if (z === 'del') Z.kampf.eingabe = Z.kampf.eingabe.slice(0, -1);
    else if (z === 'ok') { if (Z.kampf.eingabe) antworten(Z.kampf.eingabe); return; }
    else if (z === ',') {                                    // Komma nur bei Aufgaben mit Kommazahlen (z. B. Euro), höchstens eins
      if (!Z.kampf.aufgabe.komma || Z.kampf.eingabe.indexOf(',') >= 0) return;
      Z.kampf.eingabe = (Z.kampf.eingabe || '0') + ',';
    }
    else if (Z.kampf.eingabe.length < 7 && !/,\d\d$/.test(Z.kampf.eingabe)) Z.kampf.eingabe += z;   // 7 Zeichen: bis 1 Million; nach dem Komma höchstens 2 Stellen
    eingabeZeigen();
  }
  document.addEventListener('keydown', e => {
    if (!Z.kampf || $('#s-kampf').hidden || document.querySelector('.overlay')) return;
    if (/^[0-9]$/.test(e.key)) taste(e.key);
    else if (e.key === ',' || e.key === '.') taste(',');
    else if (e.key === 'Backspace') taste('del');
    else if (e.key === 'Enter') taste('ok');
  });

  function antworten(wert, knopf) {
    if (Z.kampf.sperre) return;
    Z.kampf.sperre = true;
    const a = Z.kampf.aufgabe, ok = ZZ.pruefe(a, wert);
    const wechsel = ZZ.bewerte(Z.P, a, ok);
    ZZ.ausloesen('antwort', { P: Z.P, aufgabe: a, richtig: ok, wechsel });   // Lernprotokoll, Training
    quest().geloest++;
    const S = Z.P.statistik, tag = S.tage[heute()] = S.tage[heute()] || { a: 0, r: 0 };
    S.aufgaben++; tag.a++; if (ok) { S.richtig++; tag.r++; }
    const tageListe = Object.keys(S.tage).sort(); while (tageListe.length > 90) delete S.tage[tageListe.shift()];
    if (knopf) knopf.classList.add(ok ? 'richtig' : 'falsch');
    if (ok) {
      Z.kampf.richtig++; Z.kampf.serie++;
      S.besteSerie = Math.max(S.besteSerie, Z.kampf.serie);
      tierWachsen(B.tiere.xpProRichtig, true);
      ZZ.ausloesen('richtig', { P: Z.P, kampf: Z.kampf, ui: ZZ.ui });
      const schaden = Z.kampf.serie > 0 && Z.kampf.serie % B.kampf.superzauberSerie === 0 ? 2 : 1;
      piep(TON.richtig);
      zauberWerfen(schaden > 1);
      setTimeout(() => {
        Z.kampf.hp = Math.max(0, Z.kampf.hp - schaden);
        if (Z.kampf.boss && !Z.kampf.wut && Z.kampf.hp > 0 && Z.kampf.hp <= Z.kampf.hpMax * B.kampf.bossWutAb) { Z.kampf.wut = true; setTimeout(() => sprechblase(Z.kampf.art.name + ' wird wütend!', 'wut'), 300); }
        funken(schaden > 1 ? 22 : 12);
        $('#gegner').classList.add('treffer'); setTimeout(() => $('#gegner') && $('#gegner').classList.remove('treffer'), 450);
        sprechblase(schaden > 1 ? 'Superzauber!' : ZZ.h.wahl(['Super!', 'Richtig!', 'Klasse!', 'Treffer!', 'Stark!']), 'gut');
        if (wechsel === 'hoch') sprechblase('Neue Stufe: ' + a.modul.titel, 'stufe');
        if (Z.kampf.hp > 0) pruefeAbzeichen().forEach(b => sprechToast('Neues Abzeichen: ' + b.name + ' (+' + b.m + ' Münzen)'));
        statusZeichnen(); speichern();
        setTimeout(() => Z.kampf && (Z.kampf.hp <= 0 ? sieg() : naechsteAufgabe()), 750);
      }, 420);
    } else {
      Z.kampf.falsch++; Z.kampf.serie = 0; Z.kampf.herzen--;
      const heil = (Z.kampf.boss ? B.kampf.heilenBoss : B.kampf.heilenNormal) * (Z.kampf.wut ? 2 : 1);
      if (heil > 0 && Z.kampf.hp < Z.kampf.hpMax) { Z.kampf.hp = Math.min(Z.kampf.hpMax, Z.kampf.hp + heil); sprechblase(Z.kampf.art.name + ' heilt sich +' + heil, 'heilen'); }
      piep(TON.falsch);
      $('#gegner').classList.add('angriff'); setTimeout(() => $('#gegner') && $('#gegner').classList.remove('angriff'), 500);
      $('#held').classList.add('getroffen'); setTimeout(() => $('#held') && $('#held').classList.remove('getroffen'), 500);
      statusZeichnen(); speichern();
      const box = $('#aufgabe');
      const ri = el('div', 'loesung', '<b>Fast!</b><span>' + esc(a.erklaerung || ('Richtig ist ' + a.antwort)) + '</span><button class="knopf" id="weiter">Weiter</button>');
      box.appendChild(ri);
      ri.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      $('#weiter').onclick = () => Z.kampf.herzen <= 0 ? niederlage() : naechsteAufgabe();
      $('#weiter').focus();
    }
  }

  /* „Zu schwer“: Lösung zeigen, kein Herz verlieren, eine leichtere Aufgabe kommt.
     Die Aufgabe wird für die Eltern als Rückmeldung gemerkt (Elternbereich → Rückmeldungen). */
  function zuSchwer() {
    if (!Z.kampf || Z.kampf.sperre || !Z.kampf.aufgabe) return;
    Z.kampf.sperre = true;
    Z.kampf.zuSchwer = (Z.kampf.zuSchwer || 0) + 1;
    const a = Z.kampf.aufgabe;
    ZZ.zuSchwer(Z.P, a);
    Z.kampf.serie = 0; statusZeichnen(); speichern();
    const box = $('#aufgabe');
    box.querySelectorAll('.option, .ziffern button, #zu-schwer').forEach(b => { b.disabled = true; });
    const rest = B.kampf.zuSchwerProKampf - Z.kampf.zuSchwer;
    const ri = el('div', 'loesung hilfe', '<b>Kein Problem!</b><span>So geht’s: ' + esc(a.erklaerung || ('Richtig ist ' + a.antwort)) + '</span><small>Danke! Wir haben uns die Aufgabe gemerkt. Jetzt kommt eine leichtere.' + (rest > 0 ? '' : ' (In diesem Kampf kannst du nicht mehr überspringen.)') + '</small><button class="knopf" id="weiter">Weiter</button>');
    box.appendChild(ri);
    ri.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    $('#weiter').onclick = () => naechsteAufgabe();
    $('#weiter').focus();
  }

  /* Begleiter wächst; während des Kampfs sofort neu zeichnen */
  function tierWachsen(n, imKampf) {
    const art = Z.P.begleiter, t = art && Z.P.haustiere[art];
    if (!t) return null;
    const vor = ZZ.tiere.stufe(t.xp);
    t.xp += n;
    const nach = ZZ.tiere.stufe(t.xp);
    if (imKampf && $('#begleiter')) {
      $('#begleiter').innerHTML = ZZ.tiere.bild(art, t.xp, 'tier begleiter' + (nach > vor ? ' entwickelt' : ''));
      if (nach > vor) setTimeout(() => sprechblase(vor === 0 ? ZZ.tiere.TEXT.geschafft(art) : ZZ.tiere.ARTEN[art].namen[nach] + '!', 'stufe'), 500);
    }
    return nach > vor ? { art, vor, nach } : null;
  }

  function zauberWerfen(gross) {
    const fx = $('#effekte'); if (!fx) return;
    const z = el('div', 'zauber' + (gross ? ' gross' : ''));
    z.style.setProperty('--farbe', Z.P.avatar.zauber || '#ffd23f');
    fx.appendChild(z);
    setTimeout(() => z.remove(), 700);
  }
  function funken(n) {
    const fx = $('#effekte'); if (!fx) return;
    const farbe = Z.P.avatar.zauber || '#ffd23f';
    for (let i = 0; i < n; i++) {
      const f = el('i', 'funke');
      const w = Math.random() * Math.PI * 2, d = 40 + Math.random() * 70;
      f.style.setProperty('--dx', Math.cos(w) * d + 'px'); f.style.setProperty('--dy', Math.sin(w) * d + 'px');
      f.style.setProperty('--farbe', i % 3 ? farbe : '#fff');
      f.style.animationDelay = (Math.random() * 80) + 'ms';
      fx.appendChild(f); setTimeout(() => f.remove(), 900);
    }
  }
  function sprechblase(t, art) {
    const fx = $('#effekte'); if (!fx) return;
    const b = el('div', 'blase ' + (art || ''), esc(t));
    fx.appendChild(b); setTimeout(() => b.remove(), 1300);
  }

  function sieg() {
    const k = Z.kampf; Z.kampf = null;
    const st = gebiet(k.g.id);
    st.siege++;
    const BL = B.belohnung;
    let muenzen = (k.boss ? BL.muenzenBoss : BL.muenzenSieg) + (k.falsch === 0 ? BL.bonusOhneFehler : 0);
    const extra = ZZ.ausloesen('sieg', { P: Z.P, kampf: k, bonus: 0, html: [], ui: ZZ.ui });
    muenzen += extra.bonus;
    const xp = k.richtig * BL.xpProRichtig + (k.boss ? BL.xpBoss : 0);
    const lvVor = level(Z.P.xp).l, rangVor = rang(Z.P);
    Z.P.muenzen += muenzen; Z.P.xp += xp;
    Z.P.statistik.siege++; if (k.boss) Z.P.statistik.bosse++; if (k.falsch === 0) Z.P.statistik.perfekt++;
    let neuesTier = false, bossNeu = false;
    if (Z.P.tiere.indexOf(k.artId) < 0) { Z.P.tiere.push(k.artId); neuesTier = true; }
    if (k.boss && !st.boss) { st.boss = true; bossNeu = true; }
    tierWachsen(k.boss ? B.tiere.xpBoss : B.tiere.xpSieg, false);
    const lvNach = level(Z.P.xp).l, rangNach = rang(Z.P);
    const neueAbz = pruefeAbzeichen();
    const tierNach = Z.P.begleiter && Z.P.haustiere[Z.P.begleiter] ? ZZ.tiere.stufe(Z.P.haustiere[Z.P.begleiter].xp) : null;
    speichern(); piep(TON.sieg);
    const gi = GEBIETE.indexOf(k.g);
    let html = '<div class="sieg-bild">' + ZZ.kunst.monster(k.art, 'monster gross' + (k.schillernd ? ' schillernd' : '')) + '</div><h2>Gewonnen!</h2>';
    html += '<div class="belohnung"><span>' + muenzIcon() + '+' + muenzen + '</span><span class="xp">+' + xp + ' Erfahrung</span></div>';
    if (k.falsch === 0) html += '<p class="lob">Ohne Fehler! +' + BL.bonusOhneFehler + ' Bonus-Münzen</p>';
    html += extra.html.join('');
    if (neuesTier) html += '<p class="neu-tier">Neu im Monster-Album: <b>' + k.art.name + '</b></p>';
    if (bossNeu && GEBIETE[gi + 1]) html += '<p class="neu-tier">Neues Gebiet frei: <b>' + GEBIETE[gi + 1].name + '</b>!</p>';
    if (bossNeu && !GEBIETE[gi + 1]) html += '<p class="neu-tier">Du hast alle Gebiete befreit! Du bist ein echter Zahlenzauberer.</p>';
    if (k.tierStart !== null && tierNach > k.tierStart) html += entwicklungHtml(Z.P.begleiter, k.tierStart, tierNach);
    else if (Z.P.begleiter && Z.P.haustiere[Z.P.begleiter]) { const f = ZZ.tiere.fortschritt(Z.P.haustiere[Z.P.begleiter].xp); if (f.st < 6) html += '<p class="tier-info">' + ZZ.tiere.name(Z.P.begleiter, Z.P.haustiere[Z.P.begleiter].xp) + ': noch ' + f.rest + ' bis zur nächsten Stufe</p>'; }
    if (rangNach > rangVor) html += '<div class="rangauf">' + ZZ.kunst.avatar(av(Z.P), 'avatar rangbild') + '<div><b>Neuer Rang: ' + RAENGE[rangNach].name + '</b><span>' + RAENGE[rangNach].neu + '</span></div></div>';
    else if (lvNach > lvVor) html += '<p class="lob">Du bist jetzt Stufe ' + lvNach + '!</p>';
    neueAbz.forEach(b => { html += '<div class="abz-neu">' + ZZ.kunst.medaille(b.farbe, b.z) + '<div><b>Abzeichen: ' + b.name + '</b><span>' + b.text + ' · +' + b.m + ' Münzen</span></div></div>'; });
    html += '<div class="reihe"><button class="knopf" id="nochmal">Nächstes Monster</button><button class="knopf hell" id="zurkarte">Zur Karte</button></div>';
    const o = overlay(html, 'fest');
    o.querySelector('#nochmal').onclick = () => { schliesseOverlay(); starteKampf(k.g, false); };
    o.querySelector('#zurkarte').onclick = () => { schliesseOverlay(); karte(); };
  }

  function niederlage() {
    const k = Z.kampf; Z.kampf = null;
    Z.P.muenzen += B.belohnung.muenzenNiederlage; speichern();
    const tn = Z.P.begleiter && Z.P.haustiere[Z.P.begleiter] ? ZZ.tiere.stufe(Z.P.haustiere[Z.P.begleiter].xp) : null;
    const ent = k.tierStart !== null && tn > k.tierStart ? entwicklungHtml(Z.P.begleiter, k.tierStart, tn) : '';
    const o = overlay('<div class="sieg-bild">' + ZZ.kunst.monster(k.art, 'monster gross huepft') + '</div><h2>' + k.art.name + ' ist weggehüpft</h2><p>Das war knapp. Du hast ' + k.richtig + ' Aufgaben richtig gelöst und bekommst ' + B.belohnung.muenzenNiederlage + ' Münzen fürs Üben.</p>' + ent + '<div class="reihe"><button class="knopf" id="nochmal">Nochmal versuchen</button><button class="knopf hell" id="zurkarte">Zur Karte</button></div>', 'fest');
    o.querySelector('#nochmal').onclick = () => { schliesseOverlay(); starteKampf(k.g, k.boss); };
    o.querySelector('#zurkarte').onclick = () => { schliesseOverlay(); karte(); };
  }


  Object.assign(G, { antworten, eingabeZeigen, funken, naechsteAufgabe, niederlage, sieg, sprechblase, starteKampf, statusZeichnen, taste, tierWachsen, zauberWerfen });
})();
