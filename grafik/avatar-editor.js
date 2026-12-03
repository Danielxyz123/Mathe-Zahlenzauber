/* =====================================================================
   ZAHLENZAUBER – Avatar-Editor (Aussehen des Kindes)
   Eine Oberfläche für alle Stellen: Kind erstellen/bearbeiten im Spiel, Elternbereich im Spiel,
   Elternportal (eltern.html). Bringt sein eigenes kleines CSS mit (Klassen ae-…).

   ZZ.avatarEditor(ziel, a, opt)   ziel = Element, a = Avatar-Objekt (wird direkt geändert)
     opt.roben     Liste erlaubter Umhangfarben (weglassen = keine Umhang-Auswahl)
     opt.extra     Werte nur für die Vorschau (z. B. { rang, hut, brille })
     opt.vorschau  Element für die große Vorschau (weglassen = eigene oben im Editor)
     opt.aenderung(a)  wird nach jeder Änderung aufgerufen
   Auswahl-Listen kommen aus grafik/avatar.js (ZZ.aussehen).
   ===================================================================== */
(function () {
  'use strict';
  const CSS = '.ae-gruppe{margin:0 0 14px}.ae-titel{display:block;font-weight:800;margin:0 0 6px;font-size:.95rem}' +
    '.ae-wahlen{display:flex;flex-wrap:wrap;gap:7px}' +
    '.ae-wahl{font:inherit;cursor:pointer;border:3px solid transparent;border-radius:14px;background:#f1eefb;padding:0;min-width:42px;min-height:42px;-webkit-tap-highlight-color:transparent}' +
    '.ae-wahl.an{border-color:#8e5bea;box-shadow:0 0 0 2px #fff inset}' +
    '.ae-farbe{width:42px;height:42px;border-radius:50%;box-shadow:inset 0 -3px 0 rgba(0,0,0,.15)}' +
    '.ae-bild{width:80px;height:78px;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;font-size:.7rem;font-weight:700;color:#4a4270;padding:2px 2px 3px;overflow:hidden;line-height:1.1;text-align:center}' +
    '.ae-bild svg{width:60px;height:52px;display:block;flex:0 0 auto}' +
    '.ae-gross{width:auto;height:auto;padding:6px 14px 6px 6px;flex-direction:row;gap:8px;font-size:.95rem}' +
    '.ae-gross svg{width:56px;height:56px}' +
    '.ae-vorschau svg{width:170px;height:auto;display:block;margin:0 auto 10px}';
  let cssDa = false;
  function cssEinfuegen() {
    if (cssDa || !document.head) return; cssDa = true;
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  }
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  // Nur der Kopf (für die kleinen Auswahlbilder)
  function kopf(a) {
    return ZZ.kunst.avatar(Object.assign({}, a, { hut: 'keiner', rang: 0, nurKopf: true }), 'ae-kopf').replace('viewBox="0 0 120 165"', 'viewBox="14 6 92 92"');
  }

  function avatarEditor(ziel, a, opt) {
    opt = opt || {};
    cssEinfuegen();
    const X = ZZ.aussehen;
    Object.keys(X.STANDARD).forEach(k => { if (a[k] === undefined) a[k] = k === 'typ' ? X.typVon(a) : X.STANDARD[k]; });

    function zeichnen() {
      const typ = a.typ;
      const gruppen = [
        { titel: 'Ich bin …', key: 'typ', art: 'gross', werte: [['maedchen', 'ein Mädchen'], ['junge', 'ein Junge']],
          bild: v => kopf(Object.assign({}, a, { typ: v, frisur: X.FRISUREN[a.frisur].fuer === v || X.FRISUREN[a.frisur].fuer === 'beide' ? a.frisur : X.frisurenFuer(v)[0] })) },
        { titel: 'Hautfarbe', key: 'haut', art: 'farbe', werte: X.HAUT.map(c => [c, 'Hautton']) },
        { titel: 'Frisur', key: 'frisur', art: 'bild', werte: X.frisurenFuer(typ).map(id => [id, X.FRISUREN[id].name]), bild: v => kopf(Object.assign({}, a, { frisur: v })) },
        { titel: 'Haarfarbe', key: 'haar', art: 'farbe', werte: X.HAAR },
        { titel: 'Augenfarbe', key: 'augen', art: 'farbe', werte: X.AUGEN },
        { titel: 'Mund', key: 'mund', art: 'bild', werte: X.MUND, bild: v => kopf(Object.assign({}, a, { mund: v })) },
        { titel: 'Sommersprossen', key: 'sommersprossen', art: 'bild', werte: [[false, 'Ohne'], [true, 'Mit']], bild: v => kopf(Object.assign({}, a, { sommersprossen: v })) },
        { titel: 'Haarschmuck', key: 'schmuck', art: 'bild', werte: X.SCHMUCK, bild: v => kopf(Object.assign({}, a, { schmuck: v })) },
        { titel: 'Farbe für Schleifen und Bänder', key: 'schmuckFarbe', art: 'farbe', werte: X.SCHMUCKFARBE.map(c => [c, 'Farbe']) }
      ];
      if (opt.roben && opt.roben.length) gruppen.push({ titel: 'Umhang', key: 'robe', art: 'farbe', werte: opt.roben.map(c => [c, 'Umhang']) });

      let h = opt.vorschau ? '' : '<div class="ae-vorschau"></div>';
      gruppen.forEach((g, gi) => {
        h += '<div class="ae-gruppe"><span class="ae-titel">' + esc(g.titel) + '</span><div class="ae-wahlen">';
        g.werte.forEach((w, wi) => {
          const v = Array.isArray(w) ? w[0] : w, name = Array.isArray(w) ? w[1] : String(w), an = a[g.key] === v;
          const cls = 'ae-wahl' + (g.art === 'farbe' ? ' ae-farbe' : ' ae-bild') + (g.art === 'gross' ? ' ae-gross' : '') + (an ? ' an' : '');
          h += '<button type="button" class="' + cls + '" data-g="' + gi + '" data-w="' + wi + '" aria-label="' + esc(g.titel + ': ' + name) + '" aria-pressed="' + an + '"' +
            (g.art === 'farbe' ? ' style="background:' + esc(v) + '"' : '') + '>' + (g.bild ? g.bild(v) : '') + (g.art !== 'farbe' ? '<span>' + esc(name) + '</span>' : '') + '</button>';
        });
        h += '</div></div>';
      });
      ziel.innerHTML = h;
      ziel.querySelectorAll('.ae-wahl').forEach(b => {
        b.onclick = () => {
          const g = gruppen[+b.getAttribute('data-g')], w = g.werte[+b.getAttribute('data-w')];
          const v = Array.isArray(w) ? w[0] : w;
          a[g.key] = v;
          // Wechsel Mädchen/Junge: passende Frisur vorschlagen, wenn die bisherige typisch für das andere ist
          if (g.key === 'typ') { const f = X.FRISUREN[a.frisur]; if (!f || (f.fuer !== v && f.fuer !== 'beide')) a.frisur = X.frisurenFuer(v)[0]; }
          zeichnen();
          if (opt.aenderung) opt.aenderung(a);
        };
      });
      vorschau();
    }
    function vorschau() {
      const v = opt.vorschau || ziel.querySelector('.ae-vorschau');
      if (v) v.innerHTML = ZZ.kunst.avatar(Object.assign({ hut: 'zauberhut', robe: '#4d8bff', zauber: '#ffd23f' }, a, opt.extra || {}), 'avatar gross');
    }
    zeichnen();
    return { neuZeichnen: zeichnen };
  }

  window.ZZ = window.ZZ || {};
  ZZ.avatarEditor = avatarEditor;
})();
