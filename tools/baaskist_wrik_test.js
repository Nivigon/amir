// De baaskist van Reinier open wrikken (Co-op solo op The Raid): leven er nog vijanden, dan gaat hij open met E vasthouden
// (KIST.baas.wrik s); loslaten of een treffer breekt het af. Zonder vijanden een gewone E. Meldt OK of FOUT, met foto's.
// node tools/baaskist_wrik_test.js [uitmap]          (standaard /tmp/baaskist_wrik)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), UIT = process.argv[2] || '/tmp/baaskist_wrik';
fs.mkdirSync(UIT, { recursive: true });
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp',
               '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.css': 'text/css' };
let fouten = 0;
const meld = (ok, t) => { if (!ok) fouten++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => { fouten++; console.log('fout:', e.message); });
  p.on('response', r => { if (r.status() === 404) console.log('404:', r.url()); });
  const foto = n => p.screenshot({ path: UIT + '/' + n + '.png' });
  const wacht = ms => p.waitForTimeout(ms);
  await p.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html');
  await p.waitForFunction(() => typeof mpSoloOpen === 'function'); await wacht(1500);
  await p.evaluate(() => mpSoloOpen()); await wacht(800);
  await p.evaluate(() => { pvp.inst.kaart = 'raid'; mpStart(); });
  await p.waitForFunction(() => pvp && pvp.coop && running && !laadWacht, null, { timeout: 120000 });
  // wachten tot de eerste ronde vijanden heeft
  await p.evaluate(() => { godMode = true; pvp.coop.klok = 0.1; const h = document.getElementById('hint'); if (h) h.style.display = 'none'; });
  await p.waitForFunction(() => mpcLevend().n > 0, null, { timeout: 30000 });
  const zet = () => p.evaluate(() => { kisten = []; buitKistZet({ x: world - 60, h: terrainH(world - 60), loot: buitRol(), direct: true }, false); });
  await zet(); await wacht(900);
  meld(await p.evaluate(() => buitVijandenLeven() && !!kistBij()), 'er leven vijanden en Amir staat bij de kist');
  // kort drukken: niet open
  await p.keyboard.press('e'); await wacht(600);
  meld(await p.evaluate(() => !kisten[0].open && !kistWrik), 'kort drukken: hij blijft dicht');
  // vasthouden: open na KIST.baas.wrik
  await p.keyboard.down('e'); await wacht(1000); await foto('1_wrikt');
  meld(await p.evaluate(() => !!kistWrik && kistWrik.t > 0.6 && !kisten[0].open), 'vasthouden: hij wordt open gewrikt');
  // een treffer breekt het af
  await p.evaluate(() => { godMode = false; invuln = 0; hurtPlayer(true); godMode = true; });
  meld(await p.evaluate(() => !kistWrik && !kisten[0].open), 'een treffer breekt het af');
  await p.keyboard.up('e'); await wacht(300);
  await wacht(800); await p.evaluate(() => { invuln = 0; world = kisten[0].x + 60; ph = terrainH(world); });   // de klap duwde hem weg
  await p.keyboard.down('e'); await wacht(2600); await foto('2_open');
  await p.keyboard.up('e'); await wacht(300);
  meld(await p.evaluate(() => kisten[0].open && !!buitUI), 'na 2 s vasthouden is hij open, met het buitvenster (vijanden leven nog: ' + await p.evaluate(() => mpcLevend().n) + ')');
  // zonder vijanden: gewone E
  await p.evaluate(() => { buitUIDicht(); });
  await zet(); await wacht(900);
  await p.evaluate(() => { window.__echt = buitVijandenLeven; buitVijandenLeven = () => false; });
  await p.keyboard.press('e'); await wacht(500);
  meld(await p.evaluate(() => kisten[0].open), 'zonder vijanden: een keer E is genoeg');
  console.log(fouten ? fouten + ' FOUT' : 'alles OK');
  await b.close(); srv.close(); process.exit(fouten ? 1 : 0);
});
