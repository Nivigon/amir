// De winkelkamer buiten Co-op (wkSolo): in een level met een winkel (Stad 18) en in de sandbox (Winkel onder Stad) opent E
// bij de toonbank de winkelkamer, niet meer het oude scherm. Kopen, Undo, verkopen en sluiten, met het goud van het level.
// node tools/winkel_solo_test.js [map voor de afdrukken]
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
  page.on('console', m => { if (m.type() === 'error' && !/status of 404|ERR_TUNNEL|ERR_PROXY|net::ERR/.test(m.text())) fouten.add('console: ' + m.text()); });
  page.on('response', r => { if (r.status() >= 400) fouten.add(r.status() + ' ' + r.url()); });
  const ok = (naam, waar, info) => { console.log((waar ? 'OK   ' : 'FOUT ') + naam + (info !== undefined ? '  ' + JSON.stringify(info) : '')); if (!waar) fout++; };
  let n = 0;
  const schiet = async naam => { if (shots){ fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, String(n++).padStart(2, '0') + '_' + naam + '.png') }); } };
  await page.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
  await page.waitForFunction(() => typeof beginPlay === 'function');
  await page.waitForTimeout(1500);

  // naar de toonbank van de eerste winkel in dit level, en E
  const naarToonbank = async () => {
    await page.evaluate(() => { const b = level.binnen.find(b => b.winkel); world = b.winkel.x + 300; ph = 0; facing = -1; camVorig = null; });
    await page.waitForFunction(() => winkelKlaar(), null, { timeout: 120000 });
    await page.waitForTimeout(600);
    await page.evaluate(() => { const b = level.binnen.find(b => b.winkel); world = b.winkel.x + 60; ph = 0; });
    await page.waitForTimeout(200);
    return page.evaluate(() => { const a = binnenEBij(); if (a && a.soort === 'winkel') binnenE(); return a && a.soort; });
  };

  // 1. Stad 18, een level met goud
  await page.evaluate(() => { const i = STAD_LEVELS.findIndex(l => /Shop Court/.test(l.name)); setLevel(i, STAD_LEVELS); beginPlay('medium'); });
  await page.waitForFunction(() => !laadWacht && running, null, { timeout: 120000 });
  await page.waitForTimeout(500);
  await page.evaluate(() => { if (duoKeuzeOpen()) duoKeuzeStart(); });
  await page.evaluate(() => { goud = 60; goudHud(); });
  const E = await naarToonbank();
  ok('E bij de toonbank is de winkel', E === 'winkel', E);
  await page.waitForTimeout(400);
  const st = await page.evaluate(() => ({ kamer: wkkAan(), solo: mpcWs() === wkSolo, oudWeg: !document.getElementById('wkkalebas'),
    cats: wkkCats().map(c => c.k), lijst: wkkCats().flatMap(c => wkkLijst(c.k).map(e => e.q.k)), goud: document.getElementById('wkkgoud').textContent, paused }));
  ok('de winkelkamer, met de winkelstaat voor een speler', st.kamer && st.solo && st.oudWeg, st);
  ok('alleen de kalebas, de speer en het gif', st.lijst.slice().sort().join() === 'gif,kalebas,speer', st.lijst);
  ok('het goud van het level in de kamer', st.goud === '60', st.goud);
  await schiet('stad18_open');
  // de kalebas kopen: in je tas, 5 goud eraf
  const koop = await page.evaluate(() => {
    const ci = wkkCats().findIndex(c => c.k === 'supplies'); wkkKies(ci, wkkLijst('supplies').findIndex(e => e.q.k === 'kalebas'));
    const v = { hp: hppotionCarry, goud, lives }; wkkKoop(); return { voor: v, na: { hp: hppotionCarry, goud, lives }, bericht: document.getElementById('wkkbericht').textContent };
  });
  ok('een kalebas gekocht: in de tas, ' + 'GOUD.kalebas eraf', koop.na.hp === koop.voor.hp + 1 && koop.na.goud === koop.voor.goud - 5 && koop.na.lives === koop.voor.lives, koop);
  await schiet('stad18_koop');
  const undo = await page.evaluate(() => { const v = { hp: hppotionCarry, goud }; mpcUndo(); return { voor: v, na: { hp: hppotionCarry, goud } }; });
  ok('Undo: de kalebas terug, het goud terug', undo.na.hp === undo.voor.hp - 1 && undo.na.goud === undo.voor.goud + 5, undo);
  const gif = await page.evaluate(() => { const ci = wkkCats().findIndex(c => c.k === 'supplies'); wkkKies(ci, wkkLijst('supplies').findIndex(e => e.q.k === 'gif'));
    const v = { gif: gifCarry, goud }; wkkKoop(); return { voor: v, na: { gif: gifCarry, goud } }; });
  ok('het gif gekocht voor GOUD.gif', gif.na.gif === gif.voor.gif + 1 && gif.na.goud === gif.voor.goud - 40, gif);
  const vk = await page.evaluate(() => { const vkKies = k => { for (const b of document.querySelectorAll('#invui .vkgoed')){ b.click(); if (invVk.nu && invVk.nu.q.k === k) return true; } return false; };
    document.getElementById('wkkverkoop').click(); const L = mpcVerkoopLijst().map(q => q.k), open = invUIAan && vkKies('gif');
    const v = { gif: gifCarry, goud }; document.getElementById('invgebruik').click(); const na = { gif: gifCarry, goud }; invUIDicht(); return { L, open, terug: winkelUIAan && !invUIAan, voor: v, na }; });
  ok('verkopen vanuit de tas: het gif voor 40% terug, en weer in de winkel', vk.open && vk.terug && vk.na.gif === vk.voor.gif - 1 && vk.na.goud === vk.voor.goud + 16, vk);
  // de speer: een gekochte heeft een geel vaantje en is te verkopen, je eigen reservespeer niet
  const sp = await page.evaluate(() => {
    rugSperen.length = 0; rugErbij(false); setSpearLabel();
    const eigen = mpcVerkoopNiet(MPC_WINKEL.find(q => q.k === 'speer'));
    rugSperen.length = 0; setSpearLabel();
    const ci = wkkCats().findIndex(c => c.k === 'spears'); wkkKies(ci, 0); wkkKoop();
    const geel = rugSperen.filter(r => r.blauw === 'geel').length, g0 = goud;
    mpcVerkoop(MPC_WINKEL.find(q => q.k === 'speer'));
    return { eigen, geel, winst: goud - g0, rug: rugSperen.length };
  });
  ok('speer: eigen niet te verkopen, gekochte (geel) wel voor 6', !!sp.eigen && sp.geel === 1 && sp.winst === 6 && sp.rug === 0, sp);
  const dicht = await page.evaluate(() => { winkelUIDicht(); return { open: winkelUIAan, ws: mpcWs(), paused }; });
  ok('dicht: geen winkelstaat meer', !dicht.open && dicht.ws === null && !dicht.paused, dicht);

  // 2. de sandbox: zonder goud is alles gratis
  await page.evaluate(() => { toMenu(); startSandbox(); });
  await page.addStyleTag({ content: '#sandbox{display:none!important}' });
  await page.waitForFunction(() => !laadWacht && running, null, { timeout: 120000 });
  await page.waitForTimeout(600);
  await page.evaluate(() => document.getElementById('sbwinkelkamer').click());
  await page.waitForTimeout(300);
  const E2 = await naarToonbank();
  ok('sandbox: E bij de toonbank is de winkel', E2 === 'winkel', E2);
  await page.waitForTimeout(300);
  const sb = await page.evaluate(() => { const ci = wkkCats().findIndex(c => c.k === 'spears'); wkkKies(ci, 0);
    rugSperen.length = 0; setSpearLabel(); const v = { r: rugSperen.length, goud }; const a = wkkAan(), p = mpcWinkelPrijs(MPC_WINKEL.find(q => q.k === 'speer')); wkkKoop(); return { a, p, voor: v, na: { r: rugSperen.length, goud } }; });
  ok('sandbox: de winkelkamer, een speer gratis', sb.a && sb.p === 0 && sb.na.r === sb.voor.r + 1 && sb.na.goud === sb.voor.goud, sb);
  await schiet('sandbox');
  await page.evaluate(() => winkelUIDicht());

  for (const f of fouten) console.log('  ' + f);
  ok('geen fouten in de console', !fouten.size);
  console.log(fout ? fout + ' FOUT' : 'alles OK');
  await browser.close(); srv.close(); process.exit(fout ? 1 : 0);
});
