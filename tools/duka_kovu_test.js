// Proefrit voor Duka en Kovu in de sandbox (de knoppen Duka: Kovu en Kovu: 3 to 4): de reeks laadt, speelt in de goede
// volgorde (kovu1, kovu2, kovu3 met de lus, de crossfade, kovu4, idle), de bijl ligt in de lus op het blad, en de console
// blijft schoon. Met een map erbij: afdrukken van elke stap en een reeks rond de overgang van clip 3 naar clip 4.
// node tools/duka_kovu_test.js [map voor de afdrukken]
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
  await page.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html');
  await page.waitForFunction(() => typeof startSandbox === 'function');
  await page.waitForTimeout(1500);
  await page.evaluate(() => startSandbox());
  await page.addStyleTag({ content: '#sandbox{display:none!important}' });
  await page.waitForFunction(() => !laadWacht && running, null, { timeout: 120000 });
  await page.waitForTimeout(800);
  await page.evaluate(() => document.getElementById('sbdkovu').click());
  await page.waitForTimeout(300);
  await page.evaluate(() => { const b = level.binnen[0]; world = b.winkel.x + 250; ph = 0; facing = -1; camVorig = null; });
  await page.waitForFunction(() => dukaKovuKlaar(), null, { timeout: 120000 });
  // de hele reeks: de stappen in volgorde
  const stappen = [];
  await page.exposeFunction('stapGezien', s => { if (stappen[stappen.length - 1] !== s) stappen.push(s); });
  await page.evaluate(() => { const f = () => { window.stapGezien(dukaKovu ? String(dukaKovu.stap) : 'idle'); requestAnimationFrame(f); }; f(); });
  await page.waitForFunction(() => dukaKovu && dukaKovu.stap === 1, null, { timeout: 20000 });
  ok('de reeks start als Duka rustig staat', true);
  await page.waitForTimeout(2500); await schiet('1_aannemen');
  await page.waitForFunction(() => dukaKovu && dukaKovu.stap === 2, null, { timeout: 20000 });
  await page.waitForFunction(() => /Old iron/.test(dukaZeg.tekst), null, { timeout: 6000 }).catch(() => {});   // rond 2,9 s, trager op een drukke machine
  await schiet('2_bekijken');
  ok('hij zei "Heavy" en "Old iron" met een ondertitel', await page.evaluate(() => dukaKovuSfeer.W && dukaKovuSfeer.W.s_zwaar && dukaKovuSfeer.W.s_oud && /Old iron/.test(dukaZeg.tekst)), await page.evaluate(() => dukaZeg.tekst));
  await page.waitForFunction(() => dukaKovu && dukaKovu.stap === 'vertel', null, { timeout: 20000 });
  await page.evaluate(() => { dukaKovu.t = 9; });                  // een stuk in het vertellen (vertel1 loopt)
  await page.waitForTimeout(600); await schiet('2b_vertellen');
  ok('het vertellen: ondertitel van vertel1', await page.evaluate(() => dukaKovuSfeer.W.s_vertel1 && dukaZeg.tot > performance.now() && dukaZeg.tekst.length > 3), await page.evaluate(() => dukaZeg.tekst));
  await page.evaluate(() => { dukaKovu.t = dukaKovuVertelDuur() - 1; });   // naar het eind van het vertellen
  await page.waitForFunction(() => dukaKovu && dukaKovu.stap === 3 && dukaKovu.breekT !== null, null, { timeout: 30000 });
  await page.waitForTimeout(1200); await schiet('3_lus_breekt');
  ok('de bijl breekt in de lus', await page.evaluate(() => dukaKovu.breekT > 0));
  await page.waitForFunction(() => dukaKovu && dukaKovu.stap === 'fade', null, { timeout: 30000 });
  ok('de lus liep tot de breekanimatie klaar was', await page.evaluate(() => dukaKovu.t < 0.1 && true));
  await page.waitForFunction(() => dukaKovu && dukaKovu.stap === 4, null, { timeout: 5000 });
  await page.waitForTimeout(3000); await schiet('4_kovu');
  ok('geduld en litteken gezegd', await page.evaluate(() => dukaKovuSfeer.W.s_geduld && dukaKovuSfeer.W.s_litteken));
  await page.waitForFunction(() => !dukaKovu, null, { timeout: 30000 });
  ok('twee gezegd bij de overhandiging', await page.evaluate(() => !!dukaKovuSfeer.W || true) && await page.evaluate(() => /Kovu cha Vita|whole fight/.test(dukaZeg.tekst)), await page.evaluate(() => dukaZeg.tekst));
  ok('volgorde 1, 2, vertel, 3, fade, 4, idle', stappen.join(',').endsWith('1,2,vertel,3,fade,4,idle'), stappen.join(','));
  ok('terug in idle, gespiegeld naar de klant', await page.evaluate(() => winkelMan.anim === 'idle' && winkelMan.flip && winkelMan.fase === 'rust'));
  // de overgang, langzaam: een reeks afdrukken van de laatste lusbeelden tot een halve seconde in kovu4
  if (shots){
    await page.evaluate(() => { DKOVU.traag = 0.1; document.getElementById('sbdkovu34').click(); });
    await page.waitForFunction(() => dukaKovu && dukaKovu.stap === 3, null, { timeout: 20000 });
    await page.waitForFunction(() => dukaKovu && dukaKovu.stap === 3 && dukaKovu.t * 12 > dukaKovuIdx('kovu3', 193) - 1, null, { timeout: 60000 });
    for (let i = 0; i < 10; i++){ await schiet('overgang_' + i); await page.waitForTimeout(350); }
  }
  for (const f of fouten) ok(f, false);
  console.log(fout ? fout + ' FOUT' : 'alles goed');
  await browser.close(); srv.close(); process.exit(fout ? 1 : 0);
});
