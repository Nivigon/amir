// De tas tijdens de auto-run (invLoop): Amir rent door terwijl je in je tas werkt, springen kan, en stopt de auto-run,
// dan staat het spel stil zoals altijd bij een open tas.
// node tools/tas_autorun_test.js [map voor de afdrukken]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const shots = process.argv[2] || null;
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; }
    const t = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.jpg': 'image/jpeg' }[path.extname(f)] || 'application/octet-stream';
    r.writeHead(200, { 'Content-Type': t }); r.end(d); });
}).listen(0, async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const fouten = new Set(); let fout = 0;
  page.on('pageerror', e => fouten.add('fout: ' + e.message));
  const ok = (naam, waar, info) => { console.log((waar ? 'OK   ' : 'FOUT ') + naam + (info !== undefined ? '  ' + JSON.stringify(info) : '')); if (!waar) fout++; };
  await page.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html');
  await page.waitForFunction(() => typeof startSandbox === 'function');
  await page.waitForTimeout(1000);
  await page.evaluate(() => startSandbox());
  await page.waitForFunction(() => !laadWacht && running, null, { timeout: 120000 });
  await page.waitForTimeout(500);
  await page.addStyleTag({ content: '#sandbox{display:none!important}' });   // het paneel staat over de tas
  const stand = () => page.evaluate(() => ({ x: Math.round(world), open: invUIAan, loop: invLoop, ren: autoRen, stil: paused, shift: !!keys.Shift, kal: hppotionCarry, gif: gifCarry, lucht: !!jump || !onGround }));
  const toets = async k => { await page.keyboard.press(k); await page.waitForTimeout(80); };
  const dicht = () => page.evaluate(() => { invUIDicht(); autoRenUit(); hurt = 0; });
  const loopt = async () => { const a = await stand(); await page.waitForTimeout(500); const b = await stand(); return Math.abs(b.x - a.x); };
  await page.evaluate(() => { hppotionCarry = 0; gifCarry = 1; lives = 2; invHud(); });

  await toets('i'); let s = await stand();
  ok('zonder auto-run staat het spel stil', s.open && s.stil && !s.loop && await loopt() === 0, s);
  await toets('i'); s = await stand();
  ok('dicht: het spel loopt weer', !s.open && !s.stil, s);

  await toets('n'); await toets('i'); s = await stand(); let d = await loopt();
  ok('met auto-run: de tas open en Amir rent door', s.open && s.loop && !s.stil && d > 50, { ...s, d });
  if (shots) await page.screenshot({ path: path.join(shots, 'tas_autorun.png') });
  await page.click('#invvakken .invvak >> nth=0');                       // het gif
  await page.evaluate(() => { hppotionCarry = 1; hppotionHud(); });       // onderweg een kalebas opgeraapt: die staat vooraan
  s = await page.evaluate(() => ({ soort: invLijst()[invKeus], vakken: document.querySelectorAll('#invvakken .invvak:not(.leeg)').length }));
  ok('iets opgeraapt: de keuze blijft het gif', s.soort === 'gif' && s.vakken === 2, s);
  await page.click('#invgebruik'); s = await stand();
  ok('het gif gesmeerd, hij rent nog', s.gif === 0 && s.kal === 1 && s.loop && await loopt() > 50, s);
  await page.click('#invvakken .invvak >> nth=0'); await page.click('#invgebruik'); s = await stand();
  ok('de kalebas gedronken, hij rent nog', s.kal === 0 && s.loop && await loopt() > 50, s);
  await page.keyboard.press('ArrowUp');
  const sprong = await page.waitForFunction(() => jump || !onGround, null, { timeout: 1000 }).then(() => true, () => false);
  s = await stand(); ok('springen met de tas open', sprong && s.open && s.loop, s);
  await page.waitForTimeout(1500);
  await toets('i'); s = await stand();
  ok('tas dicht: de auto-run loopt door', !s.open && s.ren !== 0 && !s.stil && await loopt() > 50, s);

  await toets('i'); await toets('n'); s = await stand();
  ok('N met de tas open: hij stopt, het spel staat stil', s.open && s.ren === 0 && s.stil && await loopt() === 0, s);
  await dicht();
  await toets('Shift+N'); await toets('i'); s = await stand();
  ok('sprintend: de sprint blijft', s.loop && s.shift, s);
  await page.evaluate(() => { hurt = 0.4; }); await page.waitForTimeout(150); s = await stand();
  ok('een treffer: de auto-run stopt, het spel staat stil', s.open && s.ren === 0 && s.stil, s);
  await dicht();
  await toets('n'); await toets('i'); await page.evaluate(() => pauseGame()); await page.waitForTimeout(100); s = await stand();
  ok('het pauzemenu: de tas dicht, de pauze blijft', !s.open && s.stil, s);
  await page.evaluate(() => { resumeGame(); autoRenUit(); });
  await toets('n'); await toets('i'); await page.evaluate(() => { dead = true; }); await page.waitForTimeout(100); s = await stand();
  ok('dood: de tas dicht', !s.open && !s.stil && s.ren === 0, s);

  for (const f of fouten) console.log(f);
  console.log(fout || fouten.size ? 'NIET GOED' : 'ALLES GOED');
  await browser.close(); srv.close(); process.exit(fout || fouten.size ? 1 : 0);
});
