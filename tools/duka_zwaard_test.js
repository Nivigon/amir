// Proefrit voor Duka en Brother's Blade in de sandbox (de knop Duka: Golden Opportunity, DZWAARD): de reeks speelt zonder het
// vertellen, de regel van Duka klinkt met ondertitels en is uit voor het breken, het goud loopt vol, en de console blijft
// schoon. Met een map erbij: afdrukken van elke stap.
// node tools/duka_zwaard_test.js [map voor de afdrukken]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const shots = process.argv[2] || null;
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; }
    const t = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.jpg': 'image/jpeg', '.webp': 'image/webp' }[path.extname(f)] || 'application/octet-stream';
    r.writeHead(200, { 'Content-Type': t }); r.end(d); });
}).listen(0, async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const fouten = new Set(); let fout = 0;
  page.on('pageerror', e => fouten.add('fout: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/status of 404|ERR_TUNNEL|ERR_PROXY|net::ERR/.test(m.text())) fouten.add('console: ' + m.text()); });
  page.on('response', r => { if (r.status() >= 400 && !/sounds\/duka\/(klap|gaap)|\/klein\//.test(r.url())) fouten.add(r.status() + ' ' + r.url()); });
  const ok = (naam, waar, info) => { console.log((waar ? 'OK   ' : 'FOUT ') + naam + (info !== undefined ? '  ' + JSON.stringify(info) : '')); if (!waar) fout++; };
  let n = 0;
  const schiet = async naam => { if (shots){ fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, String(n++).padStart(2, '0') + '_' + naam + '.png') }); } };
  await page.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
  await page.waitForFunction(() => typeof startSandbox === 'function');
  await page.waitForTimeout(1500);
  await page.evaluate(() => startSandbox());
  await page.addStyleTag({ content: '#sandbox{display:none!important}' });
  await page.waitForFunction(() => !laadWacht && running, null, { timeout: 120000 });
  await page.waitForTimeout(800);
  await page.evaluate(() => document.getElementById('sbdzwaard').click());
  await page.waitForTimeout(300);
  await page.evaluate(() => { const b = level.binnen[0]; world = b.winkel.x + 250; ph = 0; facing = -1; camVorig = null; });
  await page.waitForFunction(() => dukaKovuKlaar(), null, { timeout: 120000 });
  const stap = (wat, ms = 30000) => page.waitForFunction(wat, null, { timeout: ms, polling: 'raf' });
  const stappen = [], zinnen = [];
  await page.exposeFunction('gezien', (s, z) => { if (stappen[stappen.length - 1] !== s) stappen.push(s); if (z && !zinnen.includes(z)) zinnen.push(z); });
  await page.evaluate(() => { const f = () => { window.gezien(dukaKovu ? String(dukaKovu.stap) : 'idle', dukaZeg.tot > performance.now() ? dukaZeg.tekst : ''); requestAnimationFrame(f); }; f(); });
  await stap(() => dukaKovu && dukaKovu.stap === 1 && dukaKovu.t > 3); await schiet('1_aannemen');
  await stap(() => dukaKovu.stap === 2 && dukaKovu.t > 1.5); await schiet('2_bekijken');
  await stap(() => dukaKovu.stap === 3 && dukaKovu.breekT !== null && dukaKovu.breekT >= DZWAARD.scheur);
  ok('Duka is uitgepraat als het zwaard breekt', await page.evaluate(() => !dukaKovuZin.k || performance.now() / 1000 - dukaKovuZin.t0 > 8.5));
  for (const [t, naam] of [[0.3, 'scheur'], [0.65, 'breekt'], [1.4, 'los'], [3.0, 'schacht'], [4.2, 'vast'], [6.0, 'goud']]){
    await page.waitForFunction(t => dukaKovu && dukaKovu.breekT >= t, t, { timeout: 30000, polling: 'raf' }); await schiet('3_' + naam); }
  await stap(() => dukaKovu.stap === 4 && dukaKovu.t > 1); await schiet('4_optillen');
  await stap(() => dukaKovu.stap === 4 && dukaKovu.t > 4); await schiet('4_speer');
  await stap(() => dukaKovuVlucht && dukaKovuVlucht.t > 0.25); await schiet('5_vlucht');
  await stap(() => dukaKovuVangst.length); await schiet('5_vangst');
  await stap(() => !dukaKovu);
  await page.waitForTimeout(200);
  ok('volgorde 1, 2, 3, fade, 4, idle', stappen.join(',').endsWith('1,2,3,fade,4,idle'), stappen.join(','));
  ok('de vier zinnen van Brother\'s Blade, en niets over Kovu', zinnen.length === 4 && /Brother/.test(zinnen[0]) && /break it/.test(zinnen[3]), zinnen);
  for (const f of fouten) ok(f, false);
  console.log(fout ? fout + ' FOUT' : 'alles goed');
  await browser.close(); srv.close(); process.exit(fout ? 1 : 0);
});
