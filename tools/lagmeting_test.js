// De lagmeting in de tester-logging (LAGM): een vastloper krijgt mee wat er toen gebeurde (onze code of niet, plaatjes, doeken), en
// elke ronde zijn fps, rekentijd en geheugen. Co-op alleen op Kofara, met het Chromebook-profiel aan.
// node tools/lagmeting_test.js [uit.jsonl]      uit.jsonl: de regel bewaren, voor python3 tools/logkijk.py uit.jsonl --lag      Exitcode 1 bij een misser
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.css': 'text/css' };
let mis = 0; const meld = (ok, t) => { if (!ok) mis++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => {
  const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', e => meld(false, 'fout in de pagina: ' + e.message));
  await page.route(u => !u.href.startsWith('http://127.0.0.1'), r => r.abort());   // nooit een regel naar de echte testlog
  await page.goto('http://127.0.0.1:' + srv.address().port + '/index.html'); await page.waitForFunction(() => typeof mpSoloOpen === 'function');
  await page.evaluate(() => { tlogZet(TLOG.rolKey, 'designer'); cbZet(true); }); await page.reload(); await page.waitForFunction(() => typeof mpSoloOpen === 'function'); await page.waitForTimeout(1200);
  await page.evaluate(() => mpSoloOpen()); await page.waitForTimeout(400);
  await page.evaluate(() => mpWijzig(() => { pvp.inst.modus = 'coop'; pvp.inst.kaart = 'dye'; })); await page.evaluate(() => mpStart());
  await page.waitForFunction(() => pvp && pvp.coop && running && !laadWacht && tlog.potje, null, { timeout: 180000 }); await page.waitForTimeout(3000);
  const rij = await page.evaluate(async () => {
    const wacht = ms => new Promise(o => setTimeout(o, ms));
    // een vastloper van onze code, met een nieuw doek en een plaatje erin
    const im = new Image(); im.src = 'design/winkel_ui/doek.webp?lagproef'; await wacht(600);
    requestAnimationFrame(function lagProef(){ const c = window.__c = document.createElement('canvas'); c.width = c.height = 1024; c.getContext('2d'); const t = performance.now(); while (performance.now() - t < 900); });
    await wacht(2500); pvp.coop.ronde++; await wacht(3000);   // en een ronde verder
    invuln = 99; tlogAf('menu'); return tlogRij().pop();
  });
  if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(rij) + '\n');
  const l = (rij.stil && rij.stil.l || []).find(q => q.dk), R = rij.perRonde || [];
  console.log(JSON.stringify(rij.stil)); console.log(JSON.stringify(R));
  meld(l && l.ms >= 850 && l.br && l.br[1] >= 850, 'de vastloper staat er met de browsertijd en onze code');
  meld(l && +(/\/ (\d+) MB/.exec(l.dk) || [])[1] >= 4, 'met het nieuwe doek van 4 MB');
  meld(l && /doek\.webp/.test(l.pl || ''), 'en het plaatje dat net binnenkwam');
  meld(l && !('op' in l), 'zonder het interne tijdstip');
  meld(R.length >= 2 && R.every(q => q.fps && q.fps[0] > 0 && q.mb && q.mb[0] > 0 && q.mb[1] > 0 && q.mb[2] > 0), 'elke ronde heeft fps en geheugen');
  console.log(mis ? mis + ' fout' : 'alles goed'); await browser.close(); srv.close(); process.exit(mis ? 1 : 0);
});
