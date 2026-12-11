const { chromium } = require('playwright');
// Gebruik (vanuit de repo): [WISSEL=STAD_17] [W=1920 H=1080] KOP=99 AX=182 [TALL=1.38] BEELDMAP=<map met het png> node tools/stadswacht_scene_coop.js <png> <x1,x2,..>
// Speelt Co-op solo Ishmul zoals een speler, zet het ontwerp als stadswacht neer zonder vijanden en maakt per x een schermafdruk (coop_ of coop17_<naam>_<x>.png in BEELDMAP).
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const beeld = process.argv[2], plekken = (process.argv[3] || '0').split(',').map(Number);
const W = Number(process.env.W || 1920), H = Number(process.env.H || 1080);
const srv = http.createServer((q, r) => {
  let u = decodeURIComponent(q.url.split('?')[0]);
  const f = u.startsWith('/w_') ? path.join(process.env.BEELDMAP || process.cwd(), u.slice(3)) : path.join(ROOT, u);
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200); r.end(d); });
}).listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } });
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html', { waitUntil: 'domcontentloaded', timeout: 300000 });
  await p.waitForFunction(() => typeof mpSoloOpen === 'function', null, { timeout: 120000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => { mpSoloOpen(); pvp.inst.modus = 'coop'; pvp.inst.kaart = 'ishmul'; mpStart(); });
  await p.waitForFunction(() => running && !laadWacht, null, { timeout: 180000 }).catch(() => console.log('niet klaar'));
  await p.waitForTimeout(3000);
  if (process.env.WISSEL) {
    await p.evaluate((nm) => { const lv = JSON.parse(JSON.stringify(eval(nm))); lv.spawns = []; level = readLevel(JSON.stringify(mpWapenLevel(lv))); laadLevel(level); }, process.env.WISSEL);
    await p.waitForFunction(() => !laadWacht, null, { timeout: 120000 }).catch(() => console.log('laad niet klaar'));
    await p.waitForTimeout(3000);
  }
  console.log(await p.evaluate(() => JSON.stringify({ name: level.name, world, coop: !!(pvp && pvp.coop), zoom: camZoomNu })));
  await p.evaluate(async ({beeld, K, AX, T}) => {
    const im = new Image(); im.src = '/w_' + beeld; await im.decode();
    const A = CHAR_H * nowScale();
    WACHT.tall = T; WACHT.licht = true;
    Object.assign(WACHT, { w: im.width, h: im.height, ground: im.height - 2, fig: im.height - 2 - K, ax: AX });
    WACHT.sets.wacht = { n: 1, lus: true, ms: [1000] };
    wachtImgs.wacht = [im]; wachtImgs.praat = [im];
    window.__A = A;
  }, { beeld, K: Number(process.env.KOP || 75), AX: Number(process.env.AX || 150), T: Number(process.env.TALL || 1.38) });
  for (const pl of plekken){
    await p.evaluate((pl) => {
      // Amir lopend neerzetten op pl (wereld-x), de wacht 1,6 Amir links van hem; geen vijanden
      const A = window.__A;
      world = pl; ph = terrainH(world);
      level.stadswachten = [{ x: Math.round(pl - 1.6 * A), houding: 'wacht', praat: false }];
      wachtBouw();
      for (const l of [snakes, scorps, panthers, hyenas, bandieten, schildmannen, kooimannen, kruisbogen, fosforSlangen, zweepmannen]) l.length = 0;
    }, pl);
    await p.waitForTimeout(2500);
    await p.screenshot({ path: path.join(process.env.BEELDMAP || process.cwd(), 'coop' + (process.env.WISSEL ? '17' : '') + '_' + beeld.replace('.png','') + '_' + pl + '.png') });
  }
  await b.close(); srv.close();
});
