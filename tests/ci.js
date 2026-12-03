/* =====================================================================
   Testlauf ohne Fenster (für GitHub Actions oder lokal mit Node):
     npm install && npx playwright install chromium && npm test
   Startet einen kleinen Webserver für den Projektordner, öffnet /tests/ in Chromium,
   wartet auf window.TESTERGEBNIS und meldet Fehlschläge. Exit-Code 1 bei Fehlern.
   ===================================================================== */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const WURZEL = path.resolve(__dirname, '..');
const PORT = Number(process.env.PORT) || 8765;
const TYPEN = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json',
  '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.woff2': 'font/woff2' };

function serverStarten() {
  const server = http.createServer((req, res) => {
    let pfad = decodeURIComponent(req.url.split('?')[0]);
    if (pfad.endsWith('/')) pfad += 'index.html';
    const datei = path.join(WURZEL, pfad);
    if (!datei.startsWith(WURZEL)) { res.writeHead(403); res.end(); return; }
    fs.readFile(datei, (fehler, inhalt) => {
      if (fehler) { res.writeHead(404); res.end('nicht gefunden'); return; }
      res.writeHead(200, { 'Content-Type': TYPEN[path.extname(datei)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      res.end(inhalt);
    });
  });
  return new Promise(ok => server.listen(PORT, () => ok(server)));
}

(async () => {
  const server = await serverStarten();
  const browser = await chromium.launch();
  let exitCode = 1;
  try {
    const seite = await browser.newPage();
    const fremd = [];
    // Sicherheitsnetz: nichts darf das Internet erreichen (der Spieltest benutzt einen Fake-Server)
    await seite.route('**/*', route => {
      const u = new URL(route.request().url());
      if (u.hostname === 'localhost' || u.protocol === 'data:' || u.protocol === 'blob:' || u.protocol === 'about:') return route.continue();
      fremd.push(u.href); return route.abort();
    });
    seite.on('pageerror', e => console.log('Seitenfehler:', e.message));
    await seite.goto('http://localhost:' + PORT + '/tests/');
    await seite.waitForFunction(() => window.TESTERGEBNIS, null, { timeout: 120000 });
    const erg = await seite.evaluate(() => window.TESTERGEBNIS);
    erg.fehlschlaege.forEach(f => console.log('✗ ' + f.gruppe + ' › ' + f.name + '\n  ' + String(f.text).split('\n').join('\n  ')));
    // Schriften (Google Fonts) werden blockiert – das ist gewollt und kein Fehler
    const unerwartet = fremd.filter(u => !/fonts\.(googleapis|gstatic)\.com/.test(u));
    if (unerwartet.length) console.log('Blockierte Anfragen ins Internet:\n  ' + unerwartet.join('\n  '));
    console.log('\n' + erg.ok + ' bestanden, ' + erg.fehler + ' fehlgeschlagen (' + erg.dauer + ' ms)');
    exitCode = erg.fehler || unerwartet.length ? 1 : 0;
  } catch (e) {
    console.error('Testlauf abgebrochen:', e && e.message || e);
  } finally {
    await browser.close();
    server.close();
    process.exit(exitCode);
  }
})();
