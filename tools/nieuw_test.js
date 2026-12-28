// Proef voor "nieuw in de tas" (NIEUW, notities/tassen.md) in de sandbox: een gevonden amulet en Hunter's Pack vliegen naar de
// tasknop in de menubalk, de knop licht op (met !) tot je de tas opent, het vak in de tas tot je het aanklikt; aandoen ruimt op.
// node tools/nieuw_test.js [map voor de afdrukken]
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
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: shots ? 2 : 1 });
  const fouten = new Set(); let fout = 0;
  page.on('pageerror', e => fouten.add('fout: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/ERR_TUNNEL|ERR_PROXY|net::ERR/.test(m.text())) fouten.add('console: ' + m.text()); });
  page.on('response', r => { if (r.status() >= 400) fouten.add(r.status() + ' ' + r.url()); });
  const ok = (naam, waar, info) => { console.log((waar ? 'OK   ' : 'FOUT ') + naam + (info !== undefined ? '  ' + JSON.stringify(info) : '')); if (!waar) fout++; };
  const schiet = async naam => { if (shots){ fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, naam + '.png') }); } };
  await page.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
  await page.waitForFunction(() => typeof startSandbox === 'function');
  await page.waitForTimeout(1500);
  await page.evaluate(() => startSandbox());
  await page.addStyleTag({ content: '#sandbox{display:none!important}' });
  await page.waitForFunction(() => !laadWacht && running, null, { timeout: 120000 });
  await page.waitForTimeout(1000);
  const knop = () => page.evaluate(() => { const b = document.querySelector('#menubalk .mbvak:last-child'); return { nieuw: b.classList.contains('nieuw'), pop: b.classList.contains('pop') }; });

  // 1. niets gevonden: de knop is gewoon
  ok('zonder vondst geen gloed', !(await knop()).nieuw);

  // 2. een amulet gevonden: het vliegt, komt aan, de knop licht op
  await page.evaluate(() => { wardZet(null); wardGevonden('slang', ''); });
  await page.waitForTimeout(350);
  ok('het amulet vliegt, de knop nog niet aan', await page.evaluate(() => nieuwVliegers.length === 1 && document.querySelector('#nieuwlaag img') !== null) && !(await knop()).nieuw);
  await schiet('nieuw_1_vlucht');
  await page.waitForTimeout(1200);
  const k2 = await knop();
  ok('aangekomen: de knop licht op, met sprongetje', k2.nieuw && k2.pop && await page.evaluate(() => nieuwVliegers.length === 0), k2);
  await schiet('nieuw_2_knop');

  // 3. het Hunter's Pack erbij, dan de tas open: de knop dooft, beide vakken gloeien
  await page.evaluate(() => { document.querySelector('.sbtas[data-tas="1"]').click(); tasGevonden('', 4); });
  await page.waitForTimeout(1600);
  const k3 = await page.evaluate(() => { invUIOpen(); return { vakken: document.querySelectorAll('#invvakken .invvak.nieuw').length, knop: document.querySelector('#menubalk .mbvak:last-child').classList.contains('nieuw') }; });
  await page.waitForTimeout(100);
  const k3b = await knop();
  ok('tas open: twee vakken gloeien, de knop dooft', k3.vakken === 2 && !k3b.nieuw, { ...k3, na: k3b });
  await schiet('nieuw_3_tas');

  // 4. het amulet aanklikken: dat vak dooft, het pack niet
  const k4 = await page.evaluate(() => {
    const v = [...document.querySelectorAll('#invvakken .invvak')].find(b => b.getAttribute('aria-label') !== "Hunter's Pack" && b.classList.contains('nieuw')); v.click();
    return { nog: [...document.querySelectorAll('#invvakken .invvak.nieuw')].map(b => b.getAttribute('aria-label')), ward: wardTas().some(st => nieuwIs(wardDing(st))), tas: nieuwIs('tas') };
  });
  ok('aanklikken is bekijken', !k4.ward && k4.tas && k4.nog.length === 1 && k4.nog[0] === "Hunter's Pack", k4);

  // 5. het pack aandoen (Equip) zonder het te bekijken: niet meer nieuw; dicht en de knop blijft uit
  const k5 = await page.evaluate(() => { tasEquip(4); invUIToon(); invUIDicht(); return { tas: nieuwIs('tas'), licht: nieuwTasLicht() }; });
  ok('aandoen ruimt op', !k5.tas && !k5.licht, k5);

  // 6. weer iets vinden na het openen: de knop licht opnieuw op
  await page.evaluate(() => { wardZet(null); wardGevonden('schorpioen', ''); });
  await page.waitForTimeout(1600);
  ok('een nieuwe vondst: de knop weer aan', (await knop()).nieuw);

  for (const f of fouten) console.log(f);
  console.log(fout || fouten.size ? 'FOUT: ' + (fout + fouten.size) : 'alles goed');
  await browser.close(); srv.close(); process.exit(fout || fouten.size ? 1 : 0);
});
