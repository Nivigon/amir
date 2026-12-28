// De schouderstoot van Torch (Mwenge 13) op elites en bazen, met de echte toetsen in de sandbox: een treffer van 1, geen verdoving, geen duw, Amir stopt
// ervoor, en een bandiet ernaast vliegt en is wel verdoofd. Met en zonder Strong shoulders; ook Momentum na een rake stoot, en Mwenge 10 blijft zoals hij was.
// node tools/vuurstoot_elite_test.js      Exitcode 1 bij een misser
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.css': 'text/css' };
let mis = 0; const meld = (ok, t, w) => { if (!ok) mis++; console.log((ok ? 'OK   ' : 'FOUT ') + t + (w === undefined ? '' : '  ' + JSON.stringify(w))); };
const srv = http.createServer((q, r) => {
  const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, '127.0.0.1', async () => {
  const url = 'http://127.0.0.1:' + srv.address().port;
  const deel = async soorten => {
    const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    page.on('pageerror', e => meld(false, 'fout in de pagina: ' + e.message)); page.on('response', r => { if (r.status() === 404) meld(false, '404 ' + r.url()); });
    await page.route(u => !u.href.startsWith(url), r => r.abort());   // nooit een regel naar de echte testlog
    await page.goto(url + '/index.html'); await page.waitForFunction(() => typeof startSandbox === 'function' && typeof VS !== 'undefined'); await page.waitForTimeout(1000);
    await page.evaluate(() => startSandbox()); await page.waitForTimeout(1500);
    await page.evaluate(() => { document.getElementById('sbvuur').click(); for (let i = 0; i < 6 && !vsBash(); i++) document.getElementById('sbvuurkit').click(); sandboxEl.style.display = 'none'; });
    await page.waitForFunction(() => vuurAan() && !laadWacht && !paused, null, { timeout: 60000 });
    const uit = await page.evaluate(async soorten => {
      const raf = () => new Promise(requestAnimationFrame), d = (t, key) => window.dispatchEvent(new KeyboardEvent(t, { key, bubbles: true })), A = islotA(), uit = [];
      const tot = async (f, s = 4) => { const t = performance.now(); while (!f() && performance.now() - t < s * 1000){ invuln = 9; await raf(); } return !!f(); };
      const vind = () => reinieren[0] || brutus || murg || panthers[0];
      for (const [kind, sterk, kit] of soorten){
        for (const q of MPC_LIJSTEN) q.l().length = 0; panthers.length = 0; brutus = null; murg = null; sbVuur13.sterk = sterk; sbVuurKit = kit || 'bash'; vsReset(); hurt = 0; facing = -1; sbReiVrij = true;
        await tot(() => !vsVast() && onGround);
        sbSpawn(kind, -1); await tot(vind, 5); await tot(() => (!reinieren.length || REI_DATA || REINA_DATA || nanData) && (!brutus || bruData), 15); const o = vind(), elite = reinieren.includes(o); await tot(() => !laadWacht, 20); await tot(() => false, 0.8);
        let ban = null; if (elite){ ban = makeBandiet(playerX() - 0.9 * A, 1); ban.base = ph; ban.vrij = true; bandieten.push(ban); }
        const kreng = () => { o.x += playerX() - 0.8 * A - (elite ? vsLijfX(o) : o.x); if (kind === 'panter'){ panSet(o, 'rest'); o.engaged = true; } if (ban) ban.x = playerX() - 0.9 * A; };
        if (kind === 'murg_charge') murcSet(o, 'brul', 'brul'); o.inv = 0; kreng(); vsVaartWeg();
        const h = o.hp, r = { kind, sterk, kit, h, wacht: laadWacht || paused || undefined };
        d('keydown', 'ArrowDown'); d('keydown', 'ArrowLeft'); await raf(); await raf(); d('keydown', 'f'); await raf(); d('keyup', 'f'); await tot(() => vsStoot, 1); r.start = !!vsStoot; const st = vsStoot;
        await tot(() => { if (vsStoot && vsStoot.t < VS.ritme.stoot.van) kreng(); return !vsStoot || o.hp < h; }, 2); const x1 = o.x, h1 = o.hp; r.raakT = st && +st.t.toFixed(2); r.stop = !!(st && st.stop); r.vaart = vsVaart > 0;
        const w0 = playerX(); r.ban = ban && [ban.hp, ban.maxHp || ban.hp, +(ban.stokStun || 0).toFixed(1)];
        d('keyup', 'ArrowLeft'); d('keyup', 'ArrowDown'); await tot(() => !vsStoot, 2);
        r.schade = h - o.hp; r.stun = o.stokStun || 0; r.knock = o.knock || 0; r.door = +((w0 - playerX()) / A).toFixed(2); r.stuns = vsStuns.some(q => q.o === o); uit.push(r);
      }
      return uit;
    }, soorten);
    await browser.close();   // elk deel een eigen browser: in een gedeelde pakt de ene pagina de focus en wist de andere zijn toetsen
    for (const r of uit){
      const n = r.kind + (r.kit ? ' (Mwenge 10)' : r.sterk ? ', strong' : '');
      if (r.kit){ meld(r.start && r.schade === 0 && !r.vaart, n + ': de oude stoot doet niets met een elite', r); continue; }
      meld(r.start && r.schade === 1 && r.stop && r.vaart, n + ': een treffer van 1, hij stopt ervoor en Momentum staat klaar', r);
      meld(!r.stun && !r.knock && !r.stuns && r.door < 0.1, n + ': geen verdoving, geen duw, en Amir loopt niet door hem heen');
      if (r.ban) meld(r.ban[2] > 0 && r.ban[0] === r.ban[1], n + ': de bandiet ernaast is verdoofd, zonder schade', r.ban);
    }
  };
  await Promise.all([[['reinier', true], ['reinier', false], ['nando', true], ['nando', false]], [['reina', true], ['reina', false], ['nando', true, 'scorched']], [['brutus', true], ['murg_charge', true], ['murg', false], ['panter', true]]].map(deel));
  srv.close(); console.log(mis ? mis + ' fout' : 'alles goed'); process.exit(mis ? 1 : 0);
});
