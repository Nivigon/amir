// De tik en de klap van Torch op N'ondo en Reina terwijl die gewoon vechten, met de echte toetsen in de sandbox, vanaf vier afstanden. Amir is onkwetsbaar.
// Eerst stapte hij in zijn slag door ze heen en miste de helft van de klappen. Reina gaat in haar dunk en dash zelf langs hem, en haar brul duwt hem weg: deed ze dat tijdens de slagen, dan telt een misser niet.
// node tools/vuurslag_elite_test.js [seconden per elite, standaard 30]      Exitcode 1 bij een misser
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), SEC = +process.argv[2] || 30;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.css': 'text/css' };
let mis = 0; const meld = (ok, t) => { if (!ok) mis++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => {
  const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, '127.0.0.1', async () => {
  const url = 'http://127.0.0.1:' + srv.address().port;
  await Promise.all(['nando', 'reina'].map(async kind => {
    const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1280, height: 720 } });   // elk een eigen browser, voor de focus
    page.on('pageerror', e => meld(false, 'fout in de pagina: ' + e.message)); page.on('response', r => { if (r.status() === 404) meld(false, '404 ' + r.url()); });
    await page.route(u => !u.href.startsWith(url), r => r.abort());   // nooit een regel naar de echte testlog
    await page.goto(url + '/index.html'); await page.waitForFunction(() => typeof startSandbox === 'function' && typeof VS !== 'undefined'); await page.waitForTimeout(1000);
    await page.evaluate(() => startSandbox()); await page.waitForTimeout(1500);
    await page.evaluate(() => { document.getElementById('sbvuur').click(); for (let i = 0; i < 6 && !vsBash(); i++) document.getElementById('sbvuurkit').click(); sandboxEl.style.display = 'none'; });
    await page.waitForFunction(() => vuurAan() && !laadWacht, null, { timeout: 60000 });
    const R = await page.evaluate(async ([kind, SEC]) => {
      const raf = () => new Promise(requestAnimationFrame), d = (t, key) => window.dispatchEvent(new KeyboardEvent(t, { key, bubbles: true })), A = islotA(), uit = [], ver = [0.45, 0.7, 0.95, 1.15];
      const tot = async (f, s = 4) => { const t = performance.now(); while (!f() && performance.now() - t < s * 1000){ invuln = 9; await raf(); } return !!f(); };
      const tik = async () => { d('keydown', 'f'); await raf(); d('keyup', 'f'); };
      godMode = true; sbReiVrij = false; sbSpawn(kind, -1); await tot(() => reinieren[0] && !laadWacht && (kind === 'nando' ? nanData : REINA_DATA), 30); await tot(() => false, 1.5);
      const s = reinieren[0], t0 = performance.now(); let n = 0;
      while (performance.now() - t0 < SEC * 1000){
        const v = ver[n++ % 4]; s.hp = s.maxHp = 60; facing = s.x < playerX() ? -1 : 1; world += vsLijfX(s) - facing * v * A - playerX(); await raf();
        const deed = new Set(); for (const slag of [1, 2]){
          const h = s.hp; if (slag === 1) await tik(); if (!await tot(() => vsKlap && vsKlap.slag === slag, 1.2)) break;
          const b = vsKlap; let af = null, nog = slag === 1; while (vsKlap === b){ invuln = 9; deed.add(s.anim); if (nog && b.t > 0.1){ nog = false; await tik(); continue; } if (af === null && b.t >= b.K.raak) af = +((vsLijfX(s) - playerX()) * b.kant / A).toFixed(2); await raf(); }
          uit.push({ slag, v, af, raak: s.hp < h, deed: [...deed] }); if (s.hp >= h) break;
        }
        await tot(() => !vsKlap, 2);
      }
      return uit;
    }, [kind, SEC]);
    await browser.close();
    for (const [slag, naam] of [[1, 'tik'], [2, 'klap']]){ const L = R.filter(r => r.slag === slag), M = L.filter(r => !r.raak), F = M.filter(r => !r.deed.some(a => ['dunk', 'dash', 'brul'].includes(a))); meld(L.length >= 5 && !F.length, kind + ', ' + naam + ': ' + (L.length - M.length) + ' van ' + L.length + ' raak' + (M.length ? '  ' + JSON.stringify(M) : '')); }
  }));
  srv.close(); console.log(mis ? mis + ' fout' : 'alles goed'); process.exit(mis ? 1 : 0);
});
