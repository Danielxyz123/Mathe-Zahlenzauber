/* Tests: das ganze Spiel im unsichtbaren Rahmen, mit Fake-Server (kein echter Netzverkehr).
   Prüft Konto-Abgleich, Lernzeit-Sperre, Trainingsmission und Sicherungsdateien. */
(function () {
  'use strict';
  const { gruppe, test, gleich, wahr, falsch, warte } = TEST;
  let rahmen = null, w = null;

  // Läuft im Rahmen vor allen Spiel-Skripten: jeder fetch geht an den Fake, Fehler werden gesammelt
  const FAKE = '<script>(function(){window.__anfragen=[];window.__fehler=[];' +
    'window.addEventListener("error",function(e){window.__fehler.push(String(e.message))});' +
    'window.fetch=function(u,o){window.__anfragen.push({url:String(u),methode:(o&&o.method)||"GET"});' +
    'return Promise.resolve(new Response("[]",{status:200,headers:{"Content-Type":"application/json"}}));};})();<\/script>';

  async function spielLaden() {
    localStorage.clear();                                          // eigener Speicher (Lader stellt danach alles wieder her)
    const basis = location.href.replace(/tests\/.*$/, '');
    const html = SPIEL_HTML.replace(/<head>/i, '<head><base href="' + basis + '">' + FAKE);
    rahmen = document.createElement('iframe'); rahmen.className = 'spielrahmen';
    document.body.appendChild(rahmen);
    await new Promise(ok => { rahmen.onload = ok; rahmen.srcdoc = html; });
    w = rahmen.contentWindow;
    for (let i = 0; i < 50 && !(w.ZZ && w.ZZ.spiel && w.ZZ.spiel.karte); i++) await warte(100);
    const G = w.ZZ.spiel, Z = G.zustand;
    Z.P = G.neuesProfil('Testkind', 2, Z.P && Z.P.avatar); Z.P.quartal = 4;
    Z.D.profile.push(Z.P); Z.D.aktiv = Z.P.id;
    G.karte();
    // angemeldetes Konto vortäuschen (der Fake-Server antwortet auf alles mit [])
    localStorage.setItem('zahlenzauber.konto', JSON.stringify({ url: w.ZZ.server.url, zugang: 'x', erneuern: 'x', ablauf: Date.now() + 36e5, nutzer: { id: 'u1', email: 't@t' } }));
    return { G, Z };
  }
  function plusRegeln(kind) { w.ZZ.spiel.zustand.kampf = null; const c = { nutzer: 'u1', plus: true, kinder: {} }; c.kinder[w.ZZ.spiel.zustand.P.id] = kind || {}; localStorage.setItem('zahlenzauber.regeln', JSON.stringify(c)); }
  const gebiete = () => w.ZZ.welt.GEBIETE;
  const offeneOverlays = () => w.document.querySelectorAll('.overlay, .spielpause').length;
  function aufraeumen() {
    const G = w.ZZ.spiel; localStorage.removeItem('zahlenzauber.regeln');
    w.document.querySelectorAll('.overlay, .spielpause').forEach(x => x.remove());
    G.zustand.kampf = null; G.karte();
  }

  gruppe('Spiel (im Rahmen, mit Fake-Server)', () => {
    test('Spiel startet ohne Fehler', async () => {
      await spielLaden();
      gleich(w.__fehler, [], 'Skriptfehler'); gleich(w.ZZ.fehler, [], 'Modulfehler');
      falsch(w.document.getElementById('s-karte').hidden, 'Karte nicht sichtbar');
    });
    test('kein Aufruf an einen echten Server', () => wahr(w.__anfragen.every(a => a.url.indexOf(w.ZZ.server.url) === 0 || a.url.indexOf('http') !== 0), 'fremde Anfragen: ' + JSON.stringify(w.__anfragen)));
    test('Sicherungsdatei: eigene Sicherung gültig, Unsinn abgelehnt', () => {
      const G = w.ZZ.spiel;
      wahr(G.sicherungPruefen(JSON.stringify(G.sicherungDaten())).ok, 'eigene Sicherung');
      falsch(G.sicherungPruefen('{"profile":5}').ok, 'Unsinn');
      falsch(G.sicherungPruefen('kein json').ok, 'kein JSON');
    });
    test('normaler Kampf: Lebenspunkte laut Balance', () => {
      const G = w.ZZ.spiel, g = gebiete()[0];
      try {
        G.starteKampf(g, false);
        const K = G.zustand.kampf, B = w.ZZ.balance.kampf; wahr(!!K, 'kein Kampf');
        gleich(K.hpMax, K.event ? B.hpEvent : B.hpNormal[0]);       // Event-Monster haben eigene LP
        wahr(!!K.aufgabe, 'keine Aufgabe');
      } finally { aufraeumen(); }
    });

    test('Konto-Abgleich: nur hier geändert → lokal gewinnt', () => {
      const G = w.ZZ.spiel, T = G.konto._test, P = G.zustand.P;
      const basis = JSON.parse(JSON.stringify(P)); T.basisSetzen([basis]);
      const lokal = JSON.parse(JSON.stringify(P)); lokal.xp = 99;
      const e = T.zusammenfuehren([basis], [lokal]);
      gleich(e.map(x => [x.quelle, x.p.xp]), [['lokal', 99]]);
    });
    test('Konto-Abgleich: nur im Konto geändert → Server gewinnt', () => {
      const G = w.ZZ.spiel, T = G.konto._test, P = G.zustand.P;
      const basis = JSON.parse(JSON.stringify(P)); T.basisSetzen([basis]);
      const srv = JSON.parse(JSON.stringify(P)); srv.xp = 77;
      gleich(T.zusammenfuehren([srv], [basis]).map(x => [x.quelle, x.p.xp]), [['server', 77]]);
    });
    test('Konto-Abgleich: beide geändert → mehr Aufgaben gewinnt', () => {
      const G = w.ZZ.spiel, T = G.konto._test, P = G.zustand.P;
      const basis = JSON.parse(JSON.stringify(P)); T.basisSetzen([basis]);
      const lokal = JSON.parse(JSON.stringify(P)), srv = JSON.parse(JSON.stringify(P));
      lokal.statistik.aufgaben = 10; srv.statistik.aufgaben = 30;
      gleich(T.zusammenfuehren([srv], [lokal]).map(x => x.quelle), ['server']);
      srv.statistik.aufgaben = 5;
      gleich(T.zusammenfuehren([srv], [lokal]).map(x => x.quelle), ['lokal']);
    });
    test('Konto-Abgleich: im Konto gelöscht und hier unverändert → entfernt', () => {
      const G = w.ZZ.spiel, T = G.konto._test, P = G.zustand.P;
      const basis = JSON.parse(JSON.stringify(P)); T.basisSetzen([basis]);
      gleich(T.zusammenfuehren([], [basis]), []);
    });
    test('Konto-Abgleich: neues Kind auf dem anderen Gerät kommt dazu', () => {
      const G = w.ZZ.spiel, T = G.konto._test, P = G.zustand.P;
      const basis = JSON.parse(JSON.stringify(P)); T.basisSetzen([basis]);
      const neu = G.neuesProfil('Zweites', 1, P.avatar);
      gleich(T.zusammenfuehren([basis, neu], [basis]).map(x => x.p.id), [P.id, neu.id]);
    });
    test('Konto-Abgleich: andere Schlüssel-Reihenfolge (jsonb) gilt als gleich', () => {
      const G = w.ZZ.spiel, T = G.konto._test, P = G.zustand.P;
      const basis = JSON.parse(JSON.stringify(P)); T.basisSetzen([basis]);
      const umsortiert = {}; Object.keys(basis).reverse().forEach(k => { umsortiert[k] = basis[k]; });
      const lokal = JSON.parse(JSON.stringify(P)); lokal.xp = 55;
      gleich(T.zusammenfuehren([umsortiert], [lokal]).map(x => [x.quelle, x.p.xp]), [['lokal', 55]]);
    });

    test('Lernzeit: Pause der Eltern verhindert den Kampf', () => {
      const G = w.ZZ.spiel; plusRegeln({ gesperrt: true });
      try {
        G.starteKampf(gebiete()[0], false);
        gleich(G.zustand.kampf, null, 'Kampf trotz Sperre');
        wahr(w.document.querySelector('.spielpause'), 'keine Spielpause angezeigt');
      } finally { aufraeumen(); }
    });
    test('Lernzeit: Tageslimit erreicht → gesperrt', () => {
      const G = w.ZZ.spiel, P = G.zustand.P, d = new Date();
      plusRegeln({ limit: 20 });
      const z = {}; z[P.id] = { tag: d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(), min: 20 };
      localStorage.setItem('zahlenzauber.spielzeit', JSON.stringify(z));
      try { G.starteKampf(gebiete()[0], false); gleich(G.zustand.kampf, null); }
      finally { localStorage.removeItem('zahlenzauber.spielzeit'); aufraeumen(); }
    });
    test('ohne Plus keine Sperre', () => {
      const G = w.ZZ.spiel; localStorage.removeItem('zahlenzauber.regeln');
      try { G.zustand.kampf = null; G.starteKampf(gebiete()[0], false); wahr(!!G.zustand.kampf); } finally { aufraeumen(); }
    });

    test('Trainingsmission: Karte zeigt sie, Kampf mit 8 LP nur mit Missionsthemen', () => {
      const G = w.ZZ.spiel, P = G.zustand.P, m = w.ZZ.aktiveModule(P)[2];
      plusRegeln({ training: { auftraege: [{ id: 'a1', modul: m.id, ziel: 99 }] } });
      try {
        G.karte();
        wahr(w.document.getElementById('trainingsmission'), 'keine Missionskarte');
        // mehrmals starten: Zufall (z. B. Event-Monster) darf die Länge nie ändern
        for (let n = 0; n < 20; n++) {
          G.zustand.kampf = null; G.karte(); w.document.getElementById('mission-los').click();
          const K = G.zustand.kampf; wahr(K && K.mission, 'keine Mission gestartet');
          gleich(K.hpMax, w.ZZ.training.KONFIG.missionAufgaben, 'Start ' + n);
        }
        const K = G.zustand.kampf;
        for (let i = 0; i < 10; i++) { gleich(K.aufgabe.modul.id, m.id, 'Aufgabe ' + i); G.naechsteAufgabe(); }
      } finally { aufraeumen(); }
    });
    test('Pflicht-Mission: normaler Kampf erst nach der Mission', () => {
      const G = w.ZZ.spiel, P = G.zustand.P, m = w.ZZ.aktiveModule(P)[2];
      plusRegeln({ training: { pflicht: true, auftraege: [{ id: 'a1', modul: m.id, ziel: 99 }] } });
      try {
        G.starteKampf(gebiete()[0], false);
        gleich(G.zustand.kampf, null, 'Kampf trotz Pflicht');
        wahr(offeneOverlays(), 'kein Hinweis');
      } finally { aufraeumen(); rahmen.remove(); }
    });
  });
})();
