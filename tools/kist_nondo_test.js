// De kist van N'dondo naast die van Reinier (Co-op solo op Ishmul, 1920x1080): eigen plaatjes, eigen maat, allebei op de grond,
// open met het buitvenster, geen 404. Meldt OK of FOUT, met foto's.
// node tools/kist_nondo_test.js [uitmap]          (standaard /tmp/kist_nondo)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), UIT = process.argv[2] || '/tmp/kist_nondo';
fs.mkdirSync(UIT, { recursive: true });
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp',
               '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.css': 'text/css' };
let fouten = 0;
const meld = (ok, t) => { if (!ok) fouten++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('pageerror', e => { fouten++; console.log('fout:', e.message); });
  p.on('response', r => { if (r.status() === 404 && /kist/.test(r.url())){ fouten++; console.log('404:', r.url()); } });
  const foto = n => p.screenshot({ path: UIT + '/' + n + '.png' }), wacht = ms => p.waitForTimeout(ms);
  await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
  await p.waitForFunction(() => typeof mpSoloOpen === 'function'); await wacht(1500);
  await p.evaluate(() => mpSoloOpen()); await wacht(800);
  await p.evaluate(() => { pvp.inst.kaart = 'ishmul'; mpStart(); });
  await p.waitForFunction(() => pvp && pvp.coop && running && !laadWacht, null, { timeout: 180000 });
  await p.evaluate(() => {
    godMode = true; pvp.coop.klok = 999; const h = document.getElementById('hint'); if (h) h.style.display = 'none';
    buitVijandenLeven = () => false; kisten = [];
    const zet = (dx, wie) => buitKistZet({ x: world + dx, h: terrainH(world + dx), loot: buitRol(wie), direct: true }, false);
    zet(-75, 'nando'); zet(-330, '');
  });
  await p.waitForFunction(() => imgReady(KIST.nando.img) && imgReady(KIST.nando.openImg) && imgReady(KIST.baas.img), null, { timeout: 20000 });
  await wacht(1200); await foto('1_dicht');
  meld(await p.evaluate(() => kistSoort(kisten[0]) === KIST.nando && kistSoort(kisten[1]) === KIST.baas), 'N\'dondo en Reinier hebben elk hun eigen kist');
  meld(await p.evaluate(() => kistBij() === kisten[0]), 'Amir staat bij de kist van N\'dondo');
  await p.evaluate(() => kistE()); await wacht(900);
  meld(await p.evaluate(() => kisten[0].open && !!buitUI), 'hij gaat open, met het buitvenster');
  await foto('2_open');
  console.log(fouten ? fouten + ' FOUT' : 'alles OK');
  await b.close(); srv.close(); process.exit(fouten ? 1 : 0);
});
