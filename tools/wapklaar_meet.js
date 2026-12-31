// Hoe lang duurt Preparing weapons (WAPK) echt? Koopt een stok in de winkel van Co-op (solo) en meet van de koop tot Equipped, op een
// nagebootste lijn. De tijd valt uiteen in het binnenhalen (de frames en de maskers) en de rest: het kleuren in de outfit.
//
//   node tools/wapklaar_meet.js [--lijn vrij,50,20] [--stok klauw] [--vooraf 1] [--kijk 3]     lijn in Mbit/s, met 40 ms vertraging; vooraf 1: eerst de
//   stille rij (WAPV) laten uitlopen, kijk: zoveel s de stok in de winkel bekijken voor de koop
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.css': 'text/css' };
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 && process.argv[i + 1] || d; };
const lijnen = arg('--lijn', 'vrij,50,20').split(','), stok = arg('--stok', 'klauw'), vooraf = +arg('--vooraf', 0), kijk = +arg('--kijk', 0);
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]);
  fs.readFile(path.join(ROOT, u), (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(u)] || 'application/octet-stream', 'Cache-Control': 'max-age=3600' }); r.end(d); }); });
srv.listen(0, async () => {
  const browser = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'] });   // nooit een regel naar de echte testlog; zonder proxy en met elke naam buiten deze machine onvindbaar, niet met p.route: dat zet de cache van de browser uit
  for (const lijn of lijnen){
    const c = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1280, height: 720 } });
    await c.addInitScript(() => { localStorage.setItem('amir.chromebook', '1'); localStorage.setItem('amir.rol', 'designer'); });
    const p = await c.newPage(); p.setDefaultTimeout(120000);
    p.on('pageerror', e => console.log('fout in de pagina: ' + e.message));
    await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html', { waitUntil: 'domcontentloaded' });
    await p.waitForFunction(() => typeof mpSoloOpen === 'function' && typeof MPC_WINKEL !== 'undefined');
    await p.evaluate(() => { pp.bezit = Object.keys(PP.prijs); mpSoloOpen(); }); await p.waitForTimeout(400);
    await p.evaluate(() => { pvp.wapen[0] = 'stok'; stokLaad(); mpBroekPas(); mpBroekZet('firedancer'); mpStart(); });
    await p.waitForFunction(() => running && !laadWacht && startEl.classList.contains('off'));
    // het laden van het level gaat vrij; vanaf hier de lijn van de speler
    const cdp = await c.newCDPSession(p); await cdp.send('Network.enable');
    if (lijn !== 'vrij') await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 40, downloadThroughput: +lijn * 125000, uploadThroughput: 1250000 });
    await p.evaluate(() => { godMode = true; });
    if (vooraf){ const t = Date.now(); await p.waitForFunction(k => WAPV.klaar.has(k) && !WAPV.rij.length && !WAPV.open || WAPV.klaar.size > 1 && WAPV.klaar.has(k), stok); console.log('  de stille rij had ' + stok + ' binnen na ' + Math.round((Date.now() - t) / 1000) + ' s spelen'); }
    else await p.evaluate(() => { wapvKies = () => {}; WAPV.rij.length = 0; });
    await p.evaluate(() => { mpcWinkelIn(); }); await p.waitForFunction(() => pvp.coop.inWinkel && !stadTrapFade); await p.waitForTimeout(500);
    if (kijk){
      await p.evaluate(() => { mpcWs().goud = 900; mpKoop().hout = true; world = MPC_WINKEL_KAMER.toonbank + 40; onGround = true; jump = null; winkelUIOpen(); }); await p.waitForFunction(() => wkkAan());
      await p.evaluate(k => { const n = wkkCats(); for (let c = 0; c < n.length; c++){ const i = wkkLijst(n[c].k).findIndex(e => e.q.k === k); if (i >= 0){ wkkKies(c, i); return; } } throw new Error('niet in de winkel'); }, stok);
      await p.waitForTimeout(kijk * 1000);
    }
    const r = await p.evaluate(async k => {
      mpcWs().goud = 900; mpKoop().hout = true; await new Promise(k => setTimeout(k, 300));
      performance.clearResourceTimings(); performance.setResourceTimingBufferSize(5000);
      const t0 = performance.now(); WAPK.max = 100; mpcWinkelKoop(MPC_WINKEL.find(x => x.k === k));
      let binnen = 0, bij = 0, vorig = t0;
      return new Promise(af => { const s = n => {
        bij = Math.max(bij, n - vorig); vorig = n;
        const B = stokSkinBank[k];
        if (!binnen && B && Object.values(B).flat().every(i => beeldStand(i)) && [...VACHT_BAK.beeld].every(([rel, i]) => !rel.includes('stokken_' + k + '/') || beeldStand(i))) binnen = n - t0;
        if (WAPK.fase === 'aan'){ const R = performance.getEntriesByType('resource').filter(e => e.name.includes('stokken_' + k + '/')); af({ binnen: Math.round(binnen), equipped: Math.round(n - t0), bestanden: R.length, vanNet: R.filter(e => e.transferSize > 0).length, MB: +(R.reduce((a, e) => a + e.encodedBodySize, 0) / 1e6).toFixed(1), langsteBeeld: Math.round(bij) }); }
        else requestAnimationFrame(s); }; requestAnimationFrame(s); });
    }, stok);
    console.log((lijn === 'vrij' ? 'vrije lijn' : lijn + ' Mbit/s') + ': ' + JSON.stringify(r)); await c.close();
  }
  await browser.close(); srv.close();
});
