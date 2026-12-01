// Proefrit voor de drukte-modus en het lijkenplafond (DRUKTE, LIJK_PLAFOND): de telling en de naloop, sober voor
// vijanden ver weg en bij drukte, de knoppen en de opgeslagen keuze, nooit meer dan 8 lijken in beeld, een lijk met
// een functie (de kruisboog met de speer erin) blijft liggen, en geen fouten of 404's in de console.
// node tools/drukte_test.js [map voor de afdrukken]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const shots = process.argv[2] || null;
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; }
    const t = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg' }[path.extname(f)] || 'application/octet-stream';
    r.writeHead(200, { 'Content-Type': t }); r.end(d); });
}).listen(0, async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const fouten = new Set(); let fout = 0;
  page.on('pageerror', e => fouten.add('fout: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') fouten.add('console: ' + m.text()); });
  page.on('response', r => { if (r.status() >= 400) fouten.add(r.status() + ' ' + r.url()); });
  const ok = (naam, waar, info) => { console.log((waar ? 'OK   ' : 'FOUT ') + naam + (info !== undefined ? '  ' + JSON.stringify(info) : '')); if (!waar) fout++; };
  const schiet = async naam => { if (shots){ fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, naam + '.png') }); } };
  await page.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html');
  await page.waitForFunction(() => typeof setLevel === 'function' && typeof TEST_104 !== 'undefined');
  await page.waitForTimeout(1500);
  // de knop in Settings bewaart de keuze
  const k = await page.evaluate(() => { document.querySelector('#dmode [data-drukte="altijd"]').click();
    const a = localStorage.getItem('amir.drukte'), m = drukteModus;
    document.querySelector('#dmode [data-drukte="auto"]').click();
    return { a, m, na: drukteModus, aan: document.querySelector('#dmode [data-drukte="auto"]').classList.contains('on') }; });
  ok('Settings: Always en Auto, bewaard in localStorage', k.a === 'altijd' && k.m === 'altijd' && k.na === 'auto' && k.aan, k);
  await page.evaluate(() => {
    duoKeuze.kovuNaast = 'hout'; duoKeuzeDoor = true;
    const lv = JSON.parse(JSON.stringify(TEST_104)); lv.bandietGolf = null; lv.tips = []; lv.spawns = [];
    setLevel(0, [lv]); beginPlay('medium'); godMode = true;
  });
  await page.waitForFunction(() => running && !laadWacht, null, { timeout: 120000 });
  await page.waitForTimeout(1000);
  const zet = n => page.evaluate(n => {
    bandieten.length = 0; kruisbogen.length = 0;
    for (let i = 0; i < n; i++){ const dx = (i % 2 ? 1 : -1) * (180 + (i >> 1) * 40);
      const b = makeBandiet(playerX() + dx, dx < 0 ? 1 : -1, false); b.hp = 9999; b.base = 0; b.vrij = true; bandieten.push(b); }
  }, n);
  // twee dichtbij en een ver weg: rustig, alleen de verre sober
  await page.evaluate(() => { bandieten.length = 0;
    for (const dx of [-200, 220, drukVerPx + 300]){ const b = makeBandiet(playerX() + dx, 1, false); b.hp = 9999; b.base = 0; b.vrij = true; bandieten.push(b); } });
  await page.waitForTimeout(400);
  let st = await page.evaluate(() => ({ druk: drukNu, tel: drukTel, sober: drukSoberTel, ver: drukVerPx }));
  ok('rustig: niet druk, alleen de vijand ver weg is sober', !st.druk && st.sober === 1, st);
  await zet(14);
  await page.waitForTimeout(400);
  st = await page.evaluate(() => ({ druk: drukNu, tel: drukTel, sober: drukSoberTel }));
  ok('14 vijanden in beeld: druk, alle bandieten sober', st.druk && st.tel >= 14 && st.sober >= 14, st);
  await schiet('druk');
  await zet(11);
  await page.waitForTimeout(400);
  st = await page.evaluate(() => ({ druk: drukNu, tel: drukTel }));
  ok('11 vijanden: de naloop houdt het druk (geen geflakker)', st.druk, st);
  await zet(4);
  await page.waitForTimeout(1600);
  st = await page.evaluate(() => ({ druk: drukNu, tel: drukTel }));
  ok('4 vijanden, na de naloop: weer rustig', !st.druk, st);
  await page.evaluate(() => drukteZet('uit'));
  await page.waitForTimeout(300);
  st = await page.evaluate(() => ({ sober: drukSoberTel }));
  ok('Uit: niemand sober (het oude beeld)', st.sober === 0, st);
  await page.evaluate(() => drukteZet('auto'));
  // het lijkenplafond: twintig dode bandieten en een dode kruisboog met de speer in zijn borst
  await page.evaluate(() => {
    bandieten.length = 0;
    for (let i = 0; i < 20; i++){ const b = makeBandiet(playerX() + (i % 2 ? 1 : -1) * (120 + i * 30), 1, false); b.base = 0; b.hp = 1; b.inv = 0; bandieten.push(b); hitBandiet(b); }
  });
  await page.waitForTimeout(4000);
  st = await page.evaluate(() => {
    const lig = bandieten.filter(b => b.state === 'dood' && !b.veeg).length;
    const ander = drukLijsten().map(l => l.filter(drukLeeft).length);
    return { lig, totaal: bandieten.length, inBeeld: drukLijkTel, ander };
  });
  ok('twintig lijken: hooguit 8 in beeld, de rest vervaagt', st.inBeeld <= 8 && st.inBeeld >= 6 && st.lig < 20, st);
  await schiet('lijken');
  const kr = await page.evaluate(() => {
    const o = { x: playerX() + 100, state: 'dood', klaar: true, speer: true, base: 0 };
    return lijkHeeftFunctie(o) && !lijkHeeftFunctie({ x: 0, state: 'dood', klaar: true, base: 0 });
  });
  ok('een lijk met de speer erin heeft een functie, een gewoon lijk niet', kr);
  await page.keyboard.press('F9'); await page.waitForTimeout(1300);
  const m = await page.evaluate(() => meterEl && meterEl.textContent);
  ok('de F9-meter toont de drukte', !!m && m.includes('crowd'), m && m.split('\n').find(r => r.startsWith('crowd')));
  await page.keyboard.press('F9');
  for (const f of [...fouten]) if (f.includes('ERR_TUNNEL')) fouten.delete(f);
  ok('geen fouten of 404', fouten.size === 0, [...fouten].slice(0, 8));
  console.log(fout ? fout + ' fout(en)' : 'alles in orde');
  await browser.close(); srv.close();
  process.exit(fout ? 1 : 0);
});
