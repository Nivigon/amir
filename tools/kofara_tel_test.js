// Groot Kofara op een nagebootste telefoon (Stad 26, telLicht): tikt zich door het menu (Test Lab, City tests, Play), telt wat er
// geladen wordt, loopt met de joystick naar de rotswand en terug naar de hof, en kijkt of de bewoners echt weg zijn.
//   node tools/kofara_tel_test.js [--shots map]          (ruim een minuut)
const fs = require('fs'), path = require('path'), http = require('http'), { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..'), arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
const shots = arg('--shots', null); let mis = 0, n = 0, mb = 0;
const zeg = (ok, naam, uit) => { if (!ok) mis++; console.log((ok ? 'OK    ' : 'FOUT  ') + naam + (uit !== undefined ? '  ' + JSON.stringify(uit) : '')); };
(async () => {
  const s = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])), (e, d) => { if (e){ r.writeHead(404); return r.end(); }
    n++; mb += d.length / 1e6; r.writeHead(200, { 'Content-Type': T[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(d); }));
  await new Promise(o => s.listen(0, '127.0.0.1', o));
  const url = 'http://127.0.0.1:' + s.address().port, b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 852, height: 393 }, screen: { width: 852, height: 393 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  const p = await c.newPage(), fout = [];
  p.on('pageerror', e => fout.push(e.message)); p.on('response', r => { if (r.status() >= 400 && r.url().startsWith(url)) fout.push(r.status() + ' ' + r.url()); });
  await p.route(u => !u.href.startsWith(url), r => r.abort());   // nooit een regel naar de echte testlog
  const foto = async k => { if (shots){ fs.mkdirSync(shots, { recursive: true }); await p.screenshot({ path: path.join(shots, k + '.png'), scale: 'css' }); } };
  await p.goto(url + '/index.html'); await p.waitForFunction(() => typeof setLevel === 'function' && typeof STAD_26 === 'object'); await p.waitForTimeout(6000);   // het menu haalt eerst Amir binnen
  zeg(await p.evaluate(() => TEL_LICHT), 'het toestel telt als telefoon'); await foto('0_menu');
  await p.evaluate(() => showMenu('menuLab')); n = 0; mb = 0; await p.tap('#btnStad'); await p.tap('#stadKnoppen [data-plek=Kofara]'); await p.tap('.mapjes [data-plek="Kofara Streets"]'); await p.waitForTimeout(800); await foto('1_keuze');
  zeg(await p.evaluate(() => level.name === STAD_26.name), 'City tests zet groot Kofara klaar');
  await p.tap('#btnplayStad'); await p.waitForTimeout(800); await foto('2_na_play');
  zeg(await p.evaluate(() => startEl.classList.contains('off') && !document.getElementById('duokeuze').classList.contains('on')), 'Play begint meteen, zonder keuzescherm');
  const t0 = Date.now(); await p.waitForFunction(() => running && !laadWacht && vhStartLv === level, null, { timeout: 60000 });
  zeg(n < 800, 'geladen sinds de tik op City tests', { s: (Date.now() - t0) / 1000, bestanden: n, mb: +mb.toFixed(1) });
  zeg(await p.evaluate(() => DPR === 1 && telLichtNu), 'het beeld staat in de lichte stand');
  zeg(await p.evaluate(() => !level.binnen.length && !level.stadswachten.length && !(level.stad.volk || []).length && !level.kind && !level.stadLopers && MPC_LIJSTEN.reduce((k, q) => k + q.l().length, 0) === 0), 'geen bewoners, wachten, kamers of vijanden');
  await p.waitForTimeout(800); await foto('3_start');
  const cdp = await c.newCDPSession(p), duim = (type, x) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: 300, id: 1 }] });
  const loop = async (kant, wat, ms) => { await duim('touchStart', 170); await duim('touchMove', 170 + 70 * kant); const ok = await p.waitForFunction(wat, null, { timeout: ms, polling: 50 }).then(() => true, () => false); await duim('touchEnd'); return ok; };
  const nu = () => p.evaluate(() => +vhA(world).toFixed(1));
  zeg(await loop(-1, () => vhA(world) < -29, 40000), 'loopt met de joystick naar de rotswand', await nu()); await foto('4_links');
  zeg(await loop(1, () => vhA(world) > 9, 60000), 'loopt terug, de hof op', await nu()); await foto('5_hof');
  zeg(!fout.length, 'geen fouten of 404', fout.slice(0, 6));
  await b.close(); s.close(); console.log(mis ? mis + ' fout' : 'alles goed'); process.exit(mis ? 1 : 0);
})();
