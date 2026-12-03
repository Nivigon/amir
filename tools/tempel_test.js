// Proefrit voor de tempel (TEMPEL) in de sandbox: de knop Tempel zet het plateau met het heiligdom neer, Amir loopt de
// treden op zonder te springen (opstapjes: 28, 56, 84, 112), loopt onder het dak door en staat erop (2,4 Amir), de kalebas op het altaar pak je bovenop het plateau, en de knikkerzak geeft per drie rondes precies een kalebas.
// node tools/tempel_test.js [map voor de afdrukken]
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
  let n = 0;
  const schiet = async naam => { if (shots){ fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, String(n++).padStart(2, '0') + '_' + naam + '.png') }); } };
  await page.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html');
  await page.waitForFunction(() => typeof startSandbox === 'function');
  await page.waitForTimeout(1500);
  await page.evaluate(() => startSandbox());
  await page.addStyleTag({ content: '#sandbox{display:none!important}' });
  await page.waitForFunction(() => !laadWacht && running, null, { timeout: 120000 });
  await page.waitForTimeout(1000);
  // neerzetten
  await page.evaluate(() => document.getElementById('sbtempel').click());
  await page.waitForFunction(() => tempelImgs && imgReady(tempelImgs.plateau) && imgReady(tempelImgs.heilig), null, { timeout: 30000 });
  const tr = await page.evaluate(() => level.terraces.filter(t => t.tp).map(t => ({ l: Math.round(t.l), r: Math.round(t.r), h: t.h })));
  ok('vier loopvlakken: 28, 56, 84, 112', tr.map(t => t.h).join() === '28,56,84,112', tr);
  const q = await page.evaluate(() => level.tempels[0]);
  // de treden oplopen, van rechts
  await page.evaluate(x => { world = x; ph = 0; pvh = 0; }, tr[0].r + 120);
  await page.waitForTimeout(400);
  const spoor = [];
  await page.keyboard.down('ArrowLeft');
  for (let i = 0; i < 40; i++){
    await page.waitForTimeout(60);
    spoor.push(await page.evaluate(() => [Math.round(world), Math.round(ph), Math.round(pvh)]));
    if (spoor[spoor.length - 1][0] < q.x + 60) break;
  }
  await page.keyboard.up('ArrowLeft');
  const hs = [...new Set(spoor.map(s => s[1]))];
  ok('Amir loopt de treden op tot het bovenvlak', Math.max(...hs) === 112, hs);
  ok('zonder sprong (geen opwaartse snelheid)', spoor.every(s => s[2] <= 0), spoor.filter(s => s[2] > 0).length);
  await page.waitForTimeout(500); await schiet('op_het_plateau');
  // onder het dak door: over het hele bovenvlak blijft Amir op 112
  const onder = [];
  await page.keyboard.down('ArrowLeft');
  for (let i = 0; i < 25; i++){ await page.waitForTimeout(60); onder.push(await page.evaluate(() => [Math.round(world), Math.round(ph)])); }
  await page.keyboard.up('ArrowLeft');
  const opTop = onder.filter(([x]) => x > tr[3].l + 30 && x < tr[3].r - 30).map(([, h]) => h);
  ok('onder het dak door, zonder het hoofd te stoten', opTop.length > 5 && opTop.every(h => h === 112), [...new Set(opTop)]);
  // het dak: van boven erop laten vallen, dan staat hij op het dek
  const dak = await page.evaluate(() => { const z = level.zwevers.find(z => z.tp); return { l: Math.round(z.l), r: Math.round(z.r), h: z.h, onder: z.onder }; });
  ok('het dak ligt op 2,4 Amir (596), de onderkant op 540', dak.h === 596 && dak.onder === 540, dak);
  await page.evaluate(d => { world = (d.l + d.r) / 2 + 150; ph = d.h + 150; pvh = 0; }, dak);
  await page.waitForTimeout(1200);
  ok('Amir staat op het dak', await page.evaluate(() => Math.round(ph)) === 596, await page.evaluate(() => Math.round(ph)));
  await schiet('op_het_dak');
  // de kalebas op het altaar
  await page.evaluate(() => { hppotionCarry = 0; hppotionHud(); });
  await page.evaluate(() => { world = level.tempels[0].x + 900; ph = 0; });
  await page.waitForTimeout(300);
  await page.evaluate(() => document.getElementById('sbtempelkal').click());
  const kal = await page.evaluate(() => hppotions.filter(p => p.tempel === 0).map(p => ({ x: Math.round(p.x), h: Math.round(p.h) })));
  const kalH = await page.evaluate(() => Math.round(tempelAltaar(level.tempels[0]).h));
  ok('een kalebas op het altaar', kal.length === 1 && Math.abs(kal[0].h - kalH) < 2, kal);
  // bovenop: wel
  await page.evaluate(k => { world = k.x + 140; ph = 112; pvh = 0; }, kal[0]);
  await page.waitForTimeout(500); await schiet('kalebas_op_altaar');
  await page.evaluate(k => { world = k.x; }, kal[0]);
  await page.waitForTimeout(500);
  ok('bovenop het plateau gepakt', await page.evaluate(() => !hppotions.some(p => p.tempel === 0) && hppotionCarry === 1));
  // de knikkerzak: per drie rondes een kalebas
  const zak = await page.evaluate(() => {
    tempelZak = []; let n = 0;
    for (let r = 0; r < 9; r++){ tempelRonde(); if (hppotions.some(p => p.tempel === 0)){ n++; tempelKalebasWeg(0); } }
    return n;
  });
  ok('knikkerzak: 3 op 9 rondes', zak === 3, zak);
  // een kalebas die er nog ligt: geen tweede, en de zak trekt niet
  const dubbel = await page.evaluate(() => { tempelZak = [true]; tempelKalebasZet(0); tempelRonde(); return { n: hppotions.filter(p => p.tempel === 0).length, zak: tempelZak.length }; });
  ok('geen tweede kalebas, de zak blijft', dubbel.n === 1 && dubbel.zak === 1, dubbel);
  // slangen, schorpioenen en de andere vijanden lopen de treden op (tempelTrede): Amir bovenop, zij van rechts
  for (const k of ['groen', 'scorp', 'fosfor', 'bandiet', 'hyena1']){
    await page.evaluate(() => { snakes.length = 0; scorps.length = 0; bandieten.length = 0; hyenas.length = 0; fosforGroepen.length = 0; fosforSlangen.length = 0; });
    await page.evaluate(() => { world = level.tempels[0].x; ph = 112; pvh = 0; });
    await page.waitForTimeout(300);
    await page.evaluate(([k, x]) => sbSpawn(k, 1, x, 0), [k, tr[0].r + 260]);
    if (k === 'fosfor')                             // de groep kronkelt rond haar plek: leg die op de treden, Amir ver weg
      await page.evaluate(([c, x]) => { world = x; ph = 0; for (const g of fosforGroepen){ g.c = c; g.zag = false; } for (const s of fosforSlangen) s.state = 'rond'; }, [tr[1].r - 40, tr[0].r + 1400]);
    let hoog = 0;
    for (let i = 0; i < 40; i++){
      await page.waitForTimeout(200);
      hoog = Math.max(hoog, await page.evaluate(() => {
        const l = [...snakes, ...scorps, ...bandieten, ...hyenas, ...fosforSlangen];
        return Math.max(0, ...l.map(s => s.base || 0));
      }));
      if (hoog >= 56) break;
    }
    ok(k + ' loopt de treden op', hoog >= 56, hoog);
  }
  await page.evaluate(() => { snakes.length = 0; scorps.length = 0; bandieten.length = 0; hyenas.length = 0; fosforGroepen.length = 0; fosforSlangen.length = 0; ph = 0; world = level.tempels[0].x + 900; });
  // Weg
  await page.evaluate(() => document.getElementById('sbtempelweg').click());
  ok('Weg haalt alles weg', await page.evaluate(() => !level.tempels.length && !level.terraces.some(t => t.tp) && !hppotions.some(p => p.tempel != null)));
  console.log(fouten.size ? [...fouten].join('\n') : 'geen fouten in de console');
  console.log(fout ? fout + ' FOUT' : 'alles OK');
  await browser.close(); srv.close();
});
