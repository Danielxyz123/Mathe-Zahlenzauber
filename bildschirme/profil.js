/* =====================================================================
   ZAHLENZAUBER – Bildschirm: Profilwahl und Avatar erstellen
   ===================================================================== */
(function () {
  'use strict';
  const G = ZZ.spiel, Z = G.zustand, B = ZZ.balance;
  const { SHOP, HAUT, HAAR, FRISUR, STANDARD } = ZZ.welt;
  const $ = (...a) => G.$(...a);
  const av = (...a) => G.av(...a);
  const el = (...a) => G.el(...a);
  const esc = (...a) => G.esc(...a);
  const karte = (...a) => G.karte(...a);
  const level = (...a) => G.level(...a);
  const neuesProfil = (...a) => G.neuesProfil(...a);
  const rang = (...a) => G.rang(...a);
  const speichern = (...a) => G.speichern(...a);
  const zeige = (...a) => G.zeige(...a);

  /* ===== Profile ===== */
  function profilWahl() {
    zeige('s-profile');
    const liste = $('#profilliste'); liste.innerHTML = '';
    Z.D.profile.forEach(p => {
      const b = el('button', 'profilkarte', ZZ.kunst.avatar(av(p), 'avatar mini') + '<span class="pname">' + esc(p.name) + '</span><span class="pinfo">Klasse ' + p.klasse + ' · ' + ZZ.quartal(p) + '. Quartal</span>');
      b.onclick = () => { Z.P = p; Z.D.aktiv = p.id; speichern(); karte(); };
      liste.appendChild(b);
    });
    const neu = el('button', 'profilkarte neu', '<span class="plus">+</span><span class="pname">Neues Kind</span><span class="pinfo">Zauberer erschaffen</span>');
    neu.onclick = () => erstellen(null);
    liste.appendChild(neu);
    $('#p-import').onclick = () => G.sicherungImportieren();
    // Neue Version ohne Profile: Speicherdatei öffnen ist der schnellste Weg zum alten Stand
    const pd = $('#p-datei');
    pd.hidden = !(G.speicherdatei && G.speicherdatei.kann() && !Z.D.profile.length);
    pd.onclick = () => G.speicherdatei.oeffnen();
    // Elternkonto: auf neuen Geräten anmelden, um die Kinder-Profile der Familie zu holen
    const pk = $('#p-konto');
    pk.hidden = !(G.konto && G.konto.aktiv() && !G.konto.sitzung());
    pk.onclick = () => G.konto.anmeldeDialog('anmelden');
  }

  /* ===== Avatar erstellen / bearbeiten ===== */
  function erstellen(profil) {
    zeige('s-erstellen');
    const a = Object.assign({ haut: HAUT[1], haar: HAAR[1], frisur: 'kurz', robe: '#4d8bff', hut: 'zauberhut', zauber: '#ffd23f' }, profil ? profil.avatar : {});
    // Neues Profil: keine Klasse vorauswählen, das Kind (oder die Eltern) muss bewusst wählen
    let klasse = profil ? profil.klasse : null;
    $('#e-titel').textContent = profil ? 'Zauberer bearbeiten' : 'Erschaffe deinen Zauberer';
    $('#e-name').value = profil ? profil.name : '';
    const vorschau = () => { $('#e-vorschau').innerHTML = ZZ.kunst.avatar(Object.assign({}, STANDARD, a, { rang: profil ? rang(profil) : 0 }), 'avatar gross'); };
    const reihe = (ziel, werte, key, farbe) => {
      const c = $(ziel); c.innerHTML = '';
      werte.forEach(w => {
        const v = Array.isArray(w) ? w[0] : w;
        const b = el('button', 'wahl' + (farbe ? ' farbe' : '') + (a[key] === v ? ' an' : ''), farbe ? '' : esc(w[1]));
        if (farbe) b.style.background = v;
        b.setAttribute('aria-label', Array.isArray(w) ? w[1] : v);
        b.onclick = () => { a[key] = v; reihe(ziel, werte, key, farbe); vorschau(); };
        c.appendChild(b);
      });
    };
    reihe('#e-haut', HAUT, 'haut', true);
    reihe('#e-haar', HAAR, 'haar', true);
    reihe('#e-frisur', FRISUR, 'frisur', false);
    reihe('#e-robe', SHOP.robe.filter(r => r.preis === 0 || (profil && profil.besitz.robe.indexOf(r.id) >= 0)).map(r => r.id), 'robe', true);
    const kl = $('#e-klasse'); kl.innerHTML = '';
    [1, 2, 3, 4].forEach(k => {
      const b = el('button', 'wahl breit' + (k === klasse ? ' an' : ''), 'Klasse ' + k);
      b.onclick = () => { klasse = k; kl.querySelectorAll('.wahl').forEach((x, i) => x.classList.toggle('an', i + 1 === k)); kl.parentNode.classList.remove('fehlt'); };
      kl.appendChild(b);
    });
    kl.parentNode.classList.remove('fehlt');
    // Quartal: leer = automatisch nach Datum
    let quartal = profil ? (profil.quartal || null) : null;
    const qw = $('#e-quartal');
    const quartale = () => { qw.innerHTML = ''; [null, 1, 2, 3, 4].forEach(q => {
      const b = el('button', 'wahl' + (q === quartal ? ' an' : ''), q ? q + '. Quartal' : 'Automatisch (jetzt ' + ZZ.quartalNachDatum() + '.)');
      b.onclick = () => { quartal = q; quartale(); };
      qw.appendChild(b);
    }); };
    quartale();
    vorschau();
    const wackel = e => { e.classList.add('wackeln'); setTimeout(() => e.classList.remove('wackeln'), 500); };
    $('#e-fertig').onclick = () => {
      const name = $('#e-name').value.trim();
      if (!name) { $('#e-name').focus(); wackel($('#e-name')); return; }
      if (!klasse) { kl.parentNode.classList.add('fehlt'); wackel(kl); kl.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
      if (profil) { profil.name = name; profil.avatar = a; profil.klasse = klasse; profil.quartal = quartal; Z.P = profil; }
      else { Z.P = neuesProfil(name, klasse, a); Z.P.quartal = quartal; Z.D.profile.push(Z.P); }
      Z.D.aktiv = Z.P.id; speichern(); karte();
    };
    $('#e-zurueck').onclick = () => profil ? karte() : profilWahl();
  }


  Object.assign(G, { erstellen, profilWahl });
})();
