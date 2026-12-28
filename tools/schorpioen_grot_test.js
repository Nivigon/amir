// Een schorpioen uit de grot van The Broken Tower loopt naar buiten en blijft niet in de rots staan draaien (scpBlocked).
// Vier keer: Amir in zicht of ver weg, en de schorpioen begint naar rechts of naar links. Ruim een halve minuut.
//   node tools/schorpioen_grot_test.js        exitcode 1 bij een misser
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.css': 'text/css' };
let mis = 0; const meld = (ok, t) => { if (!ok) mis++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); }).listen(0, async () => {
  const b = await chromium.launch(), page = await b.newPage({ viewport: { width: 1536, height: 702 } });
  page.on('pageerror', e => meld(false, 'fout in de pagina: ' + e.message));
  await page.route(u => !u.href.startsWith('http://127.0.0.1'), r => r.abort());   // nooit een regel naar de echte testlog
  await page.goto('http://127.0.0.1:' + srv.address().port + '/index.html', { timeout: 120000 }); await page.waitForFunction(() => typeof mpSoloOpen === 'function'); await page.waitForTimeout(1500);
  await page.evaluate(() => mpSoloOpen()); await page.waitForTimeout(500);
  await page.evaluate(() => { mpWijzig(() => { pvp.inst.modus = 'coop'; pvp.inst.kaart = 'toren'; }); mpStart(); });
  await page.waitForFunction(() => pvp && pvp.coop && running && !laadWacht, null, { timeout: 300000 });
  await page.evaluate(() => { hurtPlayer = () => {}; pvp.coop.fase = 'wacht'; pvp.coop.klok = 1e9; window.T = {};
    const orig = updateScorp; updateScorp = function(s, dt, ...a){ const m = scpMir(s), n = s.state; orig.call(this, s, dt, ...a);   // speltijd en omdraaien tellen, per update
      if (s === T.s){ T.t += dt; if (n === 'walk' && s.state === 'walk' && scpMir(s) !== m) T.om++; } };
    setInterval(() => { lives = 3; if (T.x != null){ world = T.x; ph = 0; pvh = 0; onGround = true; jump = null; } }, 16); });
  for (const [naam, ver, side] of [['Amir in zicht, naar rechts', 700, -1], ['Amir in zicht, naar links', 700, 1], ['Amir ver weg, naar rechts', 1500, -1], ['Amir ver weg, naar links', 1500, 1]]){
    await page.evaluate(([ver, side]) => { for (const q of MPC_LIJSTEN) q.l().length = 0;
      T.x = null; world = T.x = endWall() + ver; const s = makeScorp(mpcHolX('grot'), side); s.base = 0; T.x0 = s.x; T.t = 0; T.om = 0; T.s = s; scorps.push(s); mpcHolOpen('grot'); }, [ver, side]);
    await page.waitForFunction(() => T.t > 9, null, { timeout: 90000 });
    const r = await page.evaluate(() => ({ begin: Math.round(T.x0 - endWall()), nu: Math.round(T.s.x - endWall()), om: T.om, stand: T.s.state }));
    meld(r.nu > 80 && r.om <= 4, naam + ': ' + JSON.stringify(r));
  }
  console.log(mis ? mis + ' fout' : 'alles goed'); await b.close(); srv.close(); process.exit(mis ? 1 : 0);
});
