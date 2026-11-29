/* =====================================================================
   ZAHLENZAUBER – Sicherung: Spielstand als Datei exportieren und importieren
   Die Datei enthält ALLE Profile des Geräts:
     { app: 'zahlenzauber', format: 1, exportiert: '2026-11-13T…', daten: { profile: […], aktiv, … } }
   Beim Import wird der Spielstand des Geräts vollständig ersetzt (ein einziger
   Speicherschlüssel, daher bleibt nichts Altes zurück) und die Seite neu geladen.
   ===================================================================== */
(function () {
  'use strict';
  const G = ZZ.spiel, Z = G.zustand;
  const FORMAT = 1;
  const MAX_BYTES = 5 * 1024 * 1024;
  const esc = (...a) => G.esc(...a);

  const istObjekt = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const istIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const datum = iso => { const d = new Date(iso); return isNaN(d) ? 'unbekannt' : d.toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' }); };

  /* ---------- Export ---------- */
  /* Der Zeitpunkt der Sicherung steht auch in den Daten selbst: Nach dem Laden der Datei zeigt
     der Elternbereich dann korrekt an, von wann der Stand ist. */
  function exportDaten(stempel) {
    const zeit = stempel || new Date().toISOString();
    return { app: 'zahlenzauber', format: FORMAT, exportiert: zeit, daten: Object.assign({}, Z.D, { letzteSicherung: zeit }) };
  }

  async function exportieren() {
    const stempel = new Date().toISOString();
    const json = JSON.stringify(exportDaten(stempel), null, 1);
    const name = 'zahlenzauber-spielstand-' + new Date().toISOString().slice(0, 10) + '.json';
    let weg = 'download';
    // iPhone/iPad: <a download> zeigt JSON oft nur als Text an – dort das Teilen-Menü nutzen ("In Dateien sichern").
    // Auf Android/Computer bleibt es beim normalen Download, weil das Teilen-Menü dort oft kein "Speichern" anbietet.
    if (istIOS() && navigator.canShare) {
      const datei = new File([json], name, { type: 'application/json' });
      if (navigator.canShare({ files: [datei] })) {
        try { await navigator.share({ files: [datei], title: 'Zahlenzauber-Spielstand' }); weg = 'teilen'; }
        catch (e) { if (e && e.name === 'AbortError') return null; }
      }
    }
    if (weg === 'download') {
      // octet-stream: manche Browser zeigen JSON sonst an, statt es zu speichern
      const url = URL.createObjectURL(new Blob([json], { type: 'application/octet-stream' }));
      const a = document.createElement('a');
      a.href = url; a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    }
    Z.D.letzteSicherung = stempel;
    G.speichern();
    dauerhaftAnfragen();
    return weg;
  }

  /* ---------- Prüfen und Bereinigen ---------- */
  /* Gibt ein bereinigtes Profil zurück oder einen Fehlertext. Fehlende Felder bekommen
     Standardwerte, damit das Spiel mit der Datei sicher starten kann. */
  function pruefeProfil(p, i) {
    const wo = 'Profil ' + (i + 1);
    if (!istObjekt(p)) return wo + ' ist beschädigt.';
    if (typeof p.id !== 'string' || !p.id) return wo + ' hat keine Kennung.';
    if (typeof p.name !== 'string' || !p.name.trim()) return wo + ' hat keinen Namen.';
    const zahl = (v, std) => typeof v === 'number' && isFinite(v) && v >= 0 ? v : std;
    const liste = (v, std) => Array.isArray(v) ? v.filter(x => typeof x === 'string') : std;
    const b = istObjekt(p.besitz) ? p.besitz : {};
    const q = istObjekt(p.quest) ? p.quest : {};
    const sauber = Object.assign({}, p, {
      name: p.name.trim().slice(0, 16),
      klasse: [1, 2, 3, 4].indexOf(p.klasse) >= 0 ? p.klasse : 1,
      avatar: istObjekt(p.avatar) ? p.avatar : {},
      muenzen: zahl(p.muenzen, 0),
      xp: zahl(p.xp, 0),
      besitz: Object.assign({}, b, {
        hut: liste(b.hut, ['zauberhut', 'muetze', 'keiner']),
        robe: liste(b.robe, ['#4d8bff', '#ff5d73']),
        zauber: liste(b.zauber, ['#ffd23f'])
      }),
      tiere: Array.isArray(p.tiere) ? p.tiere : [],
      gebiete: istObjekt(p.gebiete) ? p.gebiete : {},
      quest: { datum: typeof q.datum === 'string' ? q.datum : '', geloest: zahl(q.geloest, 0), abgeholt: !!q.abgeholt },
      stand: istObjekt(p.stand) ? p.stand : {},
      modulWahl: istObjekt(p.modulWahl) ? p.modulWahl : {}
    });
    ['statistik', 'haustiere', 'futter'].forEach(k => { if (!istObjekt(sauber[k])) delete sauber[k]; });
    if (!Array.isArray(sauber.abzeichen)) delete sauber.abzeichen;
    if (typeof sauber.begleiter !== 'string') sauber.begleiter = null;
    return G.migriere(sauber);
  }

  /* text = Dateiinhalt. Ergebnis: { ok: true, daten, exportiert } oder { ok: false, fehler } */
  function pruefeDatei(text) {
    let obj;
    try { obj = JSON.parse(text); } catch (e) { return { ok: false, fehler: 'Die Datei ist kein Zahlenzauber-Spielstand (kein gültiges Format).' }; }
    let daten, exportiert = null;
    if (istObjekt(obj) && obj.app === 'zahlenzauber') {
      if (typeof obj.format !== 'number' || obj.format > FORMAT) return { ok: false, fehler: 'Dieser Spielstand stammt aus einer neueren Version von Zahlenzauber. Bitte zuerst das Spiel aktualisieren.' };
      daten = obj.daten; exportiert = obj.exportiert;
    } else if (istObjekt(obj) && Array.isArray(obj.profile)) {
      daten = obj;                         // roher Spielstand (z. B. von Hand aus dem Browser kopiert)
    } else return { ok: false, fehler: 'Die Datei ist kein Zahlenzauber-Spielstand.' };
    if (!istObjekt(daten) || !Array.isArray(daten.profile)) return { ok: false, fehler: 'In der Datei fehlen die Profile.' };
    if (!daten.profile.length) return { ok: false, fehler: 'Die Datei enthält keine Profile.' };
    const profile = [];
    for (let i = 0; i < daten.profile.length; i++) {
      const r = pruefeProfil(daten.profile[i], i);
      if (typeof r === 'string') return { ok: false, fehler: r };
      profile.push(r);
    }
    const ids = profile.map(p => p.id);
    if (new Set(ids).size !== ids.length) return { ok: false, fehler: 'In der Datei kommt ein Profil doppelt vor.' };
    const sauber = Object.assign({}, daten, { profile, aktiv: ids.indexOf(daten.aktiv) >= 0 ? daten.aktiv : null });
    return { ok: true, daten: sauber, exportiert };
  }

  /* ---------- Import ---------- */
  function importDialog() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';   // nur MIME-Typ blendet .json auf manchen Android-Geräten aus
    input.onchange = () => {
      const datei = input.files && input.files[0];
      if (!datei) return;
      if (datei.size > MAX_BYTES) return meldung('Datei zu groß', 'Ein Spielstand ist normalerweise nur wenige Kilobyte groß. Bitte die richtige Datei wählen.');
      const r = new FileReader();
      r.onload = () => { const p = pruefeDatei(String(r.result)); if (p.ok) bestaetigen(p); else meldung('Laden nicht möglich', p.fehler); };
      r.onerror = () => meldung('Laden nicht möglich', 'Die Datei konnte nicht gelesen werden.');
      r.readAsText(datei);
    };
    input.click();
  }

  function meldung(titel, text) {
    const k = G.overlay('<h2>' + esc(titel) + '</h2><p>' + esc(text) + '</p><div class="reihe"><button class="knopf" id="m-ok">OK</button></div>');
    k.querySelector('#m-ok').onclick = G.schliesseOverlay;
  }

  function bestaetigen(p, handle) {
    const namen = p.daten.profile.map(x => esc(x.name) + ' (Klasse ' + x.klasse + ')').join(', ');
    const jetzt = Z.D.profile.length;
    const k = G.overlay('<h2>Spielstand laden?</h2>' +
      '<p>In der Datei' + (p.exportiert ? ' vom ' + esc(datum(p.exportiert)) : '') + ': <b>' + namen + '</b></p>' +
      (jetzt ? '<p class="warnung">Die ' + (jetzt === 1 ? 'Daten von ' + esc(Z.D.profile[0].name) : jetzt + ' Profile') + ' auf diesem Gerät werden dabei vollständig ersetzt. Tipp: Vorher den aktuellen Stand sichern.</p>' : '') +
      '<div class="reihe">' + (jetzt ? '<button class="knopf hell" id="i-sichern">Erst sichern</button>' : '') +
      '<button class="knopf gruen" id="i-ja">Ja, laden</button><button class="knopf hell" id="i-nein">Abbrechen</button></div>', 'fest');
    if (jetzt) k.querySelector('#i-sichern').onclick = async () => { const w = await exportieren(); if (w) G.sprechToast('Aktueller Stand gesichert.'); };
    k.querySelector('#i-nein').onclick = G.schliesseOverlay;
    k.querySelector('#i-ja').onclick = async () => {
      if (handle) {                        // Speicherdatei: Schreibrecht holen (braucht diesen Klick) und merken
        const r = await handle.requestPermission({ mode: 'readwrite' }).catch(() => 'denied');
        if (r === 'granted') await verbinden(handle);
      }
      p.daten.gespeichertAm = Date.now();  // geladener Stand ist ab jetzt der neueste
      try { localStorage.setItem(ZZ.KEY, JSON.stringify(p.daten)); }
      catch (e) { meldung('Laden nicht möglich', 'Der Spielstand konnte auf diesem Gerät nicht gespeichert werden (Speicher voll oder gesperrt, z. B. im privaten Fenster).'); return; }
      G.overlay('<h2>Spielstand geladen!</h2><p>Das Spiel startet neu …</p>', 'fest');
      setTimeout(() => location.reload(), 900);
    };
  }

  /* ---------- Dauerhafter Speicher ---------- */
  /* Bittet den Browser, die Daten nicht bei Platzmangel aufzuräumen. Nur aus dem Elternbereich
     bzw. beim Sichern aufgerufen, weil Firefox dafür eine Rückfrage zeigen kann. */
  function dauerhaftAnfragen() {
    try { if (navigator.storage && navigator.storage.persist) return navigator.storage.persist().catch(() => false); } catch (e) { /* nicht verfügbar */ }
    return Promise.resolve(false);
  }
  function istDauerhaft() {
    try { if (navigator.storage && navigator.storage.persisted) return navigator.storage.persisted().catch(() => null); } catch (e) { /* nicht verfügbar */ }
    return Promise.resolve(null);
  }

  /* ---------- Speicherdatei: automatisch in eine Datei speichern ----------
     Chrome und Edge am Computer können eine Datei dauerhaft beschreiben (File System Access API).
     Einmal angelegt, landet jeder Spielstand dort. Eine neue Version des Spiels öffnet
     dieselbe Datei („Speicherdatei öffnen“) und spielt genau dort weiter.
     Schutz vor Überschreiben: Vor jedem Schreiben wird die Datei gelesen. Ist sie neuer als der
     Stand im Browser (z. B. weil eine andere Version weitergespielt hat), wird sie geladen statt überschrieben.
     Der Dateizugriff wird in IndexedDB gemerkt; nach dem Neuladen fragt der Browser beim ersten Tippen
     einmal nach der Erlaubnis. */
  const kannDatei = () => typeof window.showSaveFilePicker === 'function' && typeof window.showOpenFilePicker === 'function' && !!window.indexedDB;
  const DATEITYP = [{ description: 'Zahlenzauber-Spielstand', accept: { 'application/json': ['.json'] } }];
  function idb() {
    return new Promise((ok, nein) => {
      const r = indexedDB.open('zahlenzauber', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('kv');
      r.onsuccess = () => ok(r.result); r.onerror = () => nein(r.error);
    });
  }
  async function idbHole(k) { const db = await idb(); return new Promise(ok => { const q = db.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => ok(q.result || null); q.onerror = () => ok(null); }); }
  async function idbSetze(k, v) { const db = await idb(); return new Promise(ok => { const t = db.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = () => ok(true); t.onerror = () => ok(false); }); }

  const D = { handle: null, status: 'aus', fehler: '' };     // status: aus | erlaubnis | bereit | fehler
  let timer = null, laeuft = false, nochmal = false;

  function schreibeBald(ms) {
    if (!D.handle || D.status !== 'bereit') return;
    clearTimeout(timer); timer = setTimeout(schreiben, ms === undefined ? 700 : ms);
  }
  async function schreiben() {
    if (!D.handle || D.status !== 'bereit') return;
    if (laeuft) { nochmal = true; return; }
    laeuft = true;
    try {
      const f = await D.handle.getFile();
      if (f.size) {
        const p = pruefeDatei(await f.text());
        if (p.ok && (p.daten.gespeichertAm || 0) > (Z.D.gespeichertAm || 0)) { laeuft = false; return neuererStand(p); }
      }
      const stempel = new Date().toISOString();
      Z.D.letzteSicherung = stempel; Z.D.speicherdatei = D.handle.name;
      const w = await D.handle.createWritable();
      await w.write(JSON.stringify(exportDaten(stempel), null, 1));
      await w.close();
      ZZ.speichern();
      D.status = 'bereit'; D.fehler = '';
    } catch (e) {
      console.warn('[Zahlenzauber] Speicherdatei', e);
      D.status = e && e.name === 'NotAllowedError' ? 'erlaubnis' : 'fehler'; D.fehler = e && e.message || '';
    }
    laeuft = false;
    if (nochmal) { nochmal = false; schreibeBald(0); }
  }
  /* In der Datei steht ein neuerer Stand: den übernehmen und neu starten */
  function neuererStand(p) {
    D.status = 'aus';
    try { localStorage.setItem(ZZ.KEY, JSON.stringify(p.daten)); } catch (e) { return; }
    G.overlay('<h2>Spielstand geladen</h2><p>In der Speicherdatei war ein neuerer Spielstand. Das Spiel startet damit neu …</p>', 'fest');
    setTimeout(() => location.reload(), 1200);
  }
  async function erlauben() {
    if (!D.handle) return false;
    try {
      const r = await D.handle.requestPermission({ mode: 'readwrite' });
      D.status = r === 'granted' ? 'bereit' : 'erlaubnis';
    } catch (e) { D.status = 'erlaubnis'; }
    if (D.status === 'bereit') schreibeBald(0);
    return D.status === 'bereit';
  }
  async function verbinden(handle) {
    D.handle = handle;
    try { await idbSetze('speicherdatei', handle); } catch (e) { console.warn('[Zahlenzauber] Speicherdatei nicht gemerkt', e); }
    Z.D.speicherdatei = handle.name;
  }
  /* Neue Speicherdatei anlegen (Elternbereich) */
  async function dateiAnlegen() {
    if (!kannDatei()) return false;
    let handle;
    try { handle = await window.showSaveFilePicker({ suggestedName: 'zahlenzauber-spielstand.json', types: DATEITYP }); }
    catch (e) { return false; }
    await verbinden(handle);
    D.status = 'bereit';
    Z.D.gespeichertAm = Date.now();       // der aktuelle Stand gewinnt gegen eine evtl. überschriebene alte Datei
    G.speichern();
    await schreiben();
    dauerhaftAnfragen();
    return D.status === 'bereit';
  }
  /* Vorhandene Speicherdatei öffnen: laden und ab jetzt dorthin speichern (Startbildschirm, Elternbereich) */
  async function dateiOeffnen() {
    if (!kannDatei()) return importDialog();
    let handle;
    try { [handle] = await window.showOpenFilePicker({ types: DATEITYP, multiple: false }); }
    catch (e) { return; }
    let text;
    try { text = await (await handle.getFile()).text(); } catch (e) { return meldung('Laden nicht möglich', 'Die Datei konnte nicht gelesen werden.'); }
    if (!text.trim()) {                     // leere Datei: als neue Speicherdatei verwenden
      if (!(await handle.requestPermission({ mode: 'readwrite' }).catch(() => 'denied') === 'granted')) return;
      await verbinden(handle); D.status = 'bereit'; Z.D.gespeichertAm = Date.now(); G.speichern(); await schreiben();
      return G.sprechToast('Speicherdatei verbunden.');
    }
    const p = pruefeDatei(text);
    if (!p.ok) return meldung('Laden nicht möglich', p.fehler);
    bestaetigen(p, handle);
  }

  /* Jedes Speichern im Spiel bekommt einen Zeitstempel und landet kurz danach auch in der Speicherdatei */
  const speichernAlt = G.speichern;
  G.speichern = function () {
    Z.D.gespeichertAm = Date.now();
    const r = speichernAlt.apply(this, arguments);
    schreibeBald();
    return r;
  };

  /* Beim Start: gemerkte Speicherdatei wieder verbinden */
  (async function dateiStart() {
    if (!kannDatei()) return;
    try { D.handle = await idbHole('speicherdatei'); } catch (e) { D.handle = null; }
    if (!D.handle) return;
    let p = 'prompt';
    try { p = await D.handle.queryPermission({ mode: 'readwrite' }); } catch (e) { /* alter Browser */ }
    if (p === 'granted') { D.status = 'bereit'; schreibeBald(0); return; }
    D.status = 'erlaubnis';
    // Der Browser fragt nur nach einem Tippen: beim ersten Tippen irgendwo einmal nachfragen
    const beimTippen = () => { document.removeEventListener('pointerdown', beimTippen, true); erlauben(); };
    document.addEventListener('pointerdown', beimTippen, true);
  })();

  /* Läuft das Spiel als installierte App (vom Home-Bildschirm)? */
  const istApp = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  const istHandy = () => istIOS() || /Android/i.test(navigator.userAgent);
  G.istApp = istApp; G.istHandy = istHandy; G.istIOS = istIOS;

  Object.assign(G, { speicherdatei: { kann: kannDatei, get status() { return D.status; }, get name() { return D.handle ? D.handle.name : null; }, anlegen: dateiAnlegen, oeffnen: dateiOeffnen, erlauben } });

  Object.assign(G, { sicherungExportieren: exportieren, sicherungImportieren: importDialog, sicherungPruefen: pruefeDatei, sicherungDaten: exportDaten,
    speicherDauerhaftAnfragen: dauerhaftAnfragen, speicherIstDauerhaft: istDauerhaft, sicherungsDatum: datum });
})();
