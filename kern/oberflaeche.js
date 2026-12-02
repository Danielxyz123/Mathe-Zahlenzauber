/* =====================================================================
   ZAHLENZAUBER – Oberfläche: Hilfsfunktionen, Fenster, Ton, Vorlesen, Kopfzeile
   ===================================================================== */
(function () {
  'use strict';
  const G = ZZ.spiel, Z = G.zustand, B = ZZ.balance;
  const av = (...a) => G.av(...a);
  const level = (...a) => G.level(...a);
  const profilWahl = (...a) => G.profilWahl(...a);

  const $ = s => document.querySelector(s);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- Ton ---------- */
  let ctxA = null;
  function piep(folge) {
    if (!Z.ton) return;
    try {
      ctxA = ctxA || new (window.AudioContext || window.webkitAudioContext)();
      let t = ctxA.currentTime;
      folge.forEach(([f, d, typ]) => {
        const o = ctxA.createOscillator(), g = ctxA.createGain();
        o.type = typ || 'triangle'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        o.connect(g); g.connect(ctxA.destination); o.start(t); o.stop(t + d + 0.02); t += d * 0.8;
      });
    } catch (e) { /* kein Ton */ }
  }
  const TON = { richtig: [[660, .12], [880, .18]], falsch: [[220, .25, 'sawtooth']], sieg: [[523, .12], [659, .12], [784, .12], [1046, .3]], kauf: [[880, .08], [1320, .15]] };

  /* ---------- Vorlesen ---------- */
  /* Abkürzungen und Zeichen so umschreiben, wie man sie einem Kind vorliest
     (sonst buchstabiert die Sprachausgabe „Te“, „Ha“, „Ce-Te“ oder liest Zeichen gar nicht). */
  const STELLEN = { ZT: 'Zehntausender', HT: 'Hunderttausender', T: 'Tausender', H: 'Hunderter', Z: 'Zehner', E: 'Einer' };
  const EINHEIT = { km: 'Kilometer', cm: 'Zentimeter', mm: 'Millimeter', m: 'Meter', kg: 'Kilogramm', g: 'Gramm', ml: 'Milliliter', l: 'Liter',
    ct: 'Cent', '€': 'Euro', min: 'Minuten', h: 'Stunden', s: 'Sekunden', t: 'Tonnen' };
  function sprechbar(t) {
    return t
      .replace(/z\. ?B\./g, 'zum Beispiel')
      .replace(/-€-/g, '-Euro-')
      .replace(/(\d+),(\d\d) ?€/g, (m, e, c) => e + ' Euro' + (+c ? ' ' + (+c) + ' Cent' : ''))
      .replace(/☐/g, ' wie viel ').replace(/≈/g, ' ungefähr ').replace(/◯/g, ' … ')
      .replace(/−/g, ' minus ').replace(/·/g, ' mal ').replace(/ : /g, ' geteilt durch ').replace(/\+/g, ' plus ').replace(/=/g, ' gleich ')
      .replace(/\s+/g, ' ')
      .replace(/(\d) ?(ZT|HT|T|H|Z|E)(?![\wÄÖÜäöüß-])/g, (m, z, e) => z + ' ' + STELLEN[e])
      .replace(/(\d|wie viel) ?(km|cm|mm|kg|ml|ct|min|m|g|l|h|s|t|€)(?![\wÄÖÜäöüß-])/g, (m, z, e) => z + ' ' + (z === '1' && e === 'h' ? 'Stunde' : z === '1' && e === 'min' ? 'Minute' : EINHEIT[e]))
      .replace(/([.!?:])\s*\./g, '$1')
      .replace(/\s+/g, ' ').trim();
  }
  function vorlesen(html) {
    try {
      const d = el('div', '', html); const t = sprechbar(d.textContent);
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(t); u.lang = 'de-DE'; u.rate = 0.9;
      speechSynthesis.speak(u);
    } catch (e) { /* nicht verfügbar */ }
  }

  /* ---------- Bildschirme ---------- */
  function zeige(id) {
    document.querySelectorAll('.screen').forEach(s => { s.hidden = s.id !== id; });
    const navZiel = { 's-karte': 'karte', 's-buch': 'buch', 's-ausruestung': 'ausruestung', 's-tiere': 'tiere', 's-eltern': 'eltern' }[id];
    $('#nav').hidden = !navZiel;
    document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('an', b.dataset.nav === navZiel));
    window.scrollTo(0, 0);
  }
  function overlay(html, cls) {
    schliesseOverlay();
    const o = el('div', 'overlay ' + (cls || ''));
    const k = el('div', 'overlay-karte', html);
    o.appendChild(k);
    o.addEventListener('click', e => { if (e.target === o && !o.classList.contains('fest')) schliesseOverlay(); });
    document.body.appendChild(o);
    return k;
  }
  function schliesseOverlay() { document.querySelectorAll('.overlay').forEach(o => o.remove()); }

  function kopfzeile(ziel) {
    const lv = level(Z.P.xp);
    const k = $(ziel || '#kopf');
    k.innerHTML =
      '<button class="kopf-avatar" aria-label="Profil wechseln">' + ZZ.kunst.avatar(av(Z.P), 'avatar mini') + '</button>' +
      '<div class="kopf-info"><div class="kopf-name">' + esc(Z.P.name) + ' <span class="stufe">Stufe ' + lv.l + '</span></div>' +
      '<div class="xpbalken"><span style="width:' + Math.round(lv.rest / lv.noetig * 100) + '%"></span></div></div>' +
      '<div class="muenzen" aria-label="Münzen">' + muenzIcon() + '<b>' + Z.P.muenzen + '</b></div>';
    k.querySelector('.kopf-avatar').onclick = profilWahl;
  }
  function muenzIcon(g) { return ZZ.kunst.muenze(g); }

  function truheSvg() { return '<svg viewBox="0 0 120 100" width="140"><rect x="14" y="44" width="92" height="50" rx="6" fill="#b5651d" stroke="#23203a" stroke-width="4"/><path d="M14 46 Q14 14 60 14 Q106 14 106 46Z" fill="#d9822b" stroke="#23203a" stroke-width="4"/><rect x="52" y="38" width="16" height="20" rx="3" fill="#ffd23f" stroke="#23203a" stroke-width="3"/><g fill="#ffd23f"><circle cx="30" cy="10" r="4"/><circle cx="92" cy="6" r="3"/><circle cx="60" cy="2" r="3"/></g></svg>'; }

  function sprechToast(t) {
    const x = el('div', 'toast', esc(t)); document.body.appendChild(x); setTimeout(() => x.remove(), 1800);
  }


  function entwicklungHtml(art, vor, nach) {
    const A = ZZ.tiere.ARTEN[art];
    return '<div class="entwicklung"><div class="ent-bilder">' + ZZ.tiere.bild(art, 0, 'tier ent-alt', vor) + '<span class="pfeil">➜</span>' + ZZ.tiere.bild(art, ZZ.tiere.STUFEN_XP[nach], 'tier ent-neu', nach) + '</div><b>' + (vor === 0 ? ZZ.tiere.TEXT.geschafftSatz(art) : 'Dein Tier hat sich entwickelt!') + '</b><span>' + A.namen[vor] + ' wird zu <b>' + A.namen[nach] + '</b></span></div>';
  }

  Object.assign(G, { $, TON, el, entwicklungHtml, esc, kopfzeile, muenzIcon, overlay, piep, schliesseOverlay, sprechbar, sprechToast, truheSvg, vorlesen, zeige });
})();
