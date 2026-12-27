// Proefrit voor de elite speer Golden Opportunity (GS) in Test 114: de klok loopt vol, een steek haalt er seconden af, de worp is
// een geestspeer die door drie bandieten gaat (de vierde blijft heel) en je eigen speer blijft in je hand, een schild houdt hem tegen,
// zonder vol goud gooi je gewoon je speer weg en hij houdt zijn soort, de rol-worp werkt ook, en geen fouten of 404's.
// node tools/gouden_test.js [map voor de afdrukken]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), shots = process.argv[2] || null;
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; }
    const t = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg' }[path.extname(f)] || 'application/octet-stream';
    r.writeHead(200, { 'Content-Type': t }); r.end(d); });
}).listen(0, async () => {
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const fouten = new Set(); let fout = 0;
  page.on('pageerror', e => fouten.add('fout: ' + e.message + (e.stack || '').split('\n')[1]));
  page.on('response', r => { if (r.status() >= 400) fouten.add(r.status() + ' ' + r.url()); });
  const ok = (naam, waar, info) => { console.log((waar ? 'OK   ' : 'FOUT ') + naam + (info !== undefined ? '  ' + JSON.stringify(info) : '')); if (!waar) fout++; };
  const schiet = async naam => { if (shots){ fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, naam + '.png') }); } };
  const tot = (f, a, ms = 20000) => page.waitForFunction(f, a, { timeout: ms, polling: 16 }).then(() => true, () => false);
  await page.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
  await page.waitForFunction(() => typeof setLevel === 'function' && typeof TEST_114 !== 'undefined'); await page.waitForTimeout(1200);
  await page.evaluate(() => { const lv = JSON.parse(JSON.stringify(TEST_114)); lv.bandietGolf.van = 9999; lv.tips = []; setLevel(0, [lv]); beginPlay('medium'); });
  ok('Test 114 laadt', await tot(() => running && !laadWacht && gsImg && imgReady(gsImg) && MK_LOS.data, null, 120000));
  await page.waitForTimeout(800);
  ok('de elite speer zit in je hand, en de klok loopt', await page.evaluate(() => gsInHand() && !gs.vol && gs.over < GS.eerst && gs.over > 0), await page.evaluate(() => ({ b: speerBlauw, over: gs.over })));
  await schiet('1_laadt');
  // een steek op een bandiet: de klok springt GS.zet.eraf vooruit
  const zet = (dxs, extra) => page.evaluate(([dxs, extra]) => { bandieten.length = 0; schildmannen.length = 0; godMode = true;
    for (const dx of dxs){ const b = makeBandiet(playerX() + dx, 1, false); b.base = 0; b.rust = 99; b.hp = b.maxhp = 3; if (extra) Object.assign(b, extra); bandieten.push(b); } }, [dxs, extra]);
  await page.evaluate(() => { facing = -1; });
  await zet([-170]); await page.evaluate(() => { gs.over = 10; gs.vol = false; });
  await page.evaluate(() => startAttack());
  const st = await tot(() => bandieten[0].hp < 3); await page.waitForTimeout(90); await schiet('2_steek');
  const over = await page.evaluate(() => gs.over); ok('een steek haalt 2 s van de klok', st && over < 8.05 && over > 6.5, over);
  // vol: de flits, het goud
  await page.evaluate(() => { gs.over = 0.05; bandieten.length = 0; }); ok('de klok loopt vol', await tot(() => gs.vol)); await page.waitForTimeout(130); await schiet('3_vol_flits');
  await page.waitForTimeout(1200); await schiet('4_vol_stil');
  await page.keyboard.down('ArrowLeft'); await page.waitForTimeout(500); await schiet('5_vol_rent'); await page.keyboard.up('ArrowLeft'); await page.waitForTimeout(300);
  // de worp: vier op een rij
  await zet([-420, -560, -700, -840]); await page.evaluate(() => { for (const b of bandieten) b.hp = 3; facing = -1; thrPress(); });
  await page.waitForTimeout(500); await schiet('6_mikken');
  const nDoel = await page.evaluate(() => gsDoelen().length);
  await page.evaluate(() => { window.__g = 0; thrRelease(); });
  const weg = await tot(() => gsGeesten.length > 0, null, 5000); await schiet('7_geest_a'); await tot(() => gsGeesten[0] && gsGeesten[0].raak.length >= 2, null, 3000); await schiet('8_geest_b');
  await tot(() => gsGeesten[0] && gsGeesten[0].los > 0.25, null, 3000); await schiet('9_geest_lost_op');
  await tot(() => !gsGeesten.length, null, 5000);
  const na = await page.evaluate(() => ({ hp: bandieten.map(b => b.hp), spear, blauw: speerBlauw, jav: !!jav, vol: gs.vol, over: +gs.over.toFixed(1), thr: !!thr }));
  ok('drie doelen gemerkt, drie geraakt voor 2, de vierde heel', weg && nDoel === 3 && na.hp.join() === '1,1,1,3', na);
  ok('je eigen speer blijft in je hand en de klok begint opnieuw', na.spear && na.blauw === 'gouden' && !na.jav && !na.vol && na.over > 10 && !na.thr);
  // een schild houdt hem tegen
  const sch = await page.evaluate(() => { bandieten.length = 0; const s = makeSchildman(playerX() - 420, 1); s.base = 0; s.rust = 99; schildmannen.push(s); const b = makeBandiet(playerX() - 600, 1, false); b.base = 0; b.rust = 99; b.hp = 3; bandieten.push(b);
    facing = -1; gs.vol = true; thr = { kant: -1 }; const n = [s.schild, s.hp]; gsWerp(false); return n; });
  await tot(() => !gsGeesten.length, null, 6000); const s2 = await page.evaluate(() => [schildmannen[0].schild, schildmannen[0].hp, bandieten[0].hp]);
  ok('een schild vangt hem op, wie erachter staat blijft heel', s2[1] === sch[1] && s2[2] === 3, [sch, s2]);
  // uit de rol: ook de geest, en hij houdt zijn speer
  await page.evaluate(() => { schildmannen.length = bandieten.length = 0; gs.vol = true; rol = { kant: -1 }; rolWorpStart(); });
  ok('de rol-worp geeft ook de geest', await tot(() => gsGeesten.length > 0, null, 4000) && await page.evaluate(() => gsInHand() && !jav)); await tot(() => !gsGeesten.length && !rolW, null, 6000);
  // niet vol: een gewone worp, hij ligt er als elite speer en telt niet dubbel
  await page.evaluate(() => { schildmannen.length = bandieten.length = 0; gs.vol = false; gs.over = 9; facing = -1; thrPress(); }); await page.waitForTimeout(400); await page.evaluate(() => thrRelease());
  ok('niet vol: de speer gaat zelf', await tot(() => jav && jav.blauw === 'gouden', null, 4000)); await tot(() => jav && jav.state !== 'vlucht', null, 6000); await page.waitForTimeout(500);
  ok('en blijft de enige elite speer', await page.evaluate(() => gsTel() === 1 && !gsInHand())); await page.evaluate(() => { const l = jav || losseSperen.find(q => q.blauw === 'gouden'); world = (l ? l.x : world) + 200; }); await page.waitForTimeout(500); await schiet('10_ligt');
  // de rij van drie
  await page.evaluate(() => { setLevel(0, [TEST_114]); beginPlay('medium'); }); await tot(() => running && !laadWacht && golf, null, 60000);
  await page.evaluate(() => { godMode = true; golf.t = 0.1; }); ok('de bandieten komen met drie achter elkaar', await tot(() => bandieten.length === 3, null, 5000));
  await page.waitForTimeout(2500); await schiet('11_rij');
  const beeld = stand => page.evaluate(st => { golf.t = 999; bandieten.length = 0; gs.vol = st === 'vol'; gs.over = 9; if (st === 'gewoon') gsAan = () => false; let n = 0; const t0 = performance.now();
    return new Promise(r => { const f = () => { n++; performance.now() - t0 < 1200 ? requestAnimationFrame(f) : r(Math.round(n / 1.2)); }; f(); }); }, stand);
  console.log('     beelden per seconde zonder grafische kaart: laadt', await beeld('laadt'), 'vol', await beeld('vol'), 'gewone speer', await beeld('gewoon'));
  ok('geen fouten of 404', !fouten.size, [...fouten].slice(0, 6));
  await browser.close(); srv.close(); process.exit(fout ? 1 : 0);
});
