// Proefrit voor de jacht van de Pathfinder (PROOI.over) in de sandbox: een gemarkeerde bandiet sterft, het vaantje vliegt
// naar de dichtstbijzijnde bandiet binnen bereik en die is prooi voor de tijd die nog over was; een bandiet ver weg niet.
// node tools/pathfinder_jacht_test.js [map voor de afdrukken]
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
  page.on('console', m => { if (m.type() === 'error' && !/TUNNEL/.test(m.text())) fouten.add('console: ' + m.text()); });
  const ok = (naam, waar, info) => { console.log((waar ? 'OK   ' : 'FOUT ') + naam + (info !== undefined ? '  ' + JSON.stringify(info) : '')); if (!waar) fout++; };
  let n = 0;
  const schiet = async naam => { if (shots){ fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, String(n++).padStart(2, '0') + '_' + naam + '.png') }); } };
  await page.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html');
  await page.waitForFunction(() => typeof startSandbox === 'function');
  await page.waitForTimeout(1500);
  await page.evaluate(() => startSandbox());
  await page.addStyleTag({ content: '#sandbox{display:none!important}' });
  await page.waitForFunction(() => !laadWacht && running, null, { timeout: 120000 });
  await page.waitForTimeout(1200);
  // drie bandieten: twee dicht bij elkaar, een ver weg
  await page.evaluate(() => {
    pfLaad();
    const w = world;
    for (const dx of [-500, -650, -2200]){ const b = makeBandiet(w + dx, 1); b.state = 'idle'; bandieten.push(b); }
  });
  await page.waitForTimeout(500);
  const [a, b, c] = [0, 1, 2];
  await page.evaluate(() => { const s = bandieten[0]; prooiZet(s); s.prooi.t = 2.2; });
  await page.waitForTimeout(300); await schiet('prooi');
  await page.evaluate(() => { const s = bandieten[0]; s.hp = 0; s.state = 'dying'; vijandDood(false, s); });
  ok('het vaantje vliegt', await page.evaluate(() => prooiVluchten.length === 1 && prooiVluchten[0].doel === bandieten[1]));
  await page.waitForTimeout(150); await schiet('vlucht');
  await page.waitForTimeout(400);
  const r = await page.evaluate(() => ({ b: bandieten[1].prooi && +bandieten[1].prooi.t.toFixed(2), c: !!bandieten[2].prooi }));
  ok('de dichtstbijzijnde is nu prooi, met de tijd die over was', r.b > 0.5 && r.b < 2.2, r);
  ok('de bandiet ver weg niet', !r.c);
  await schiet('nieuwe_prooi');
  // geen buur binnen bereik: niets
  await page.evaluate(() => { const s = bandieten[1]; s.hp = 0; s.state = 'dying'; vijandDood(false, s); });
  ok('zonder buur binnen bereik geen vlucht', await page.evaluate(() => prooiVluchten.length === 0));
  // extra schade: een heel leven
  const hp = await page.evaluate(() => { const s = bandieten[2]; s.hp = 3; prooiZet(s); prooiExtra(s); return s.hp; });
  ok('een treffer op een prooi kost een heel leven extra', hp === 2, hp);
  for (const f of fouten) console.log(f);
  console.log(fout || fouten.size ? 'NIET alles OK' : 'alles OK');
  await browser.close(); srv.close(); process.exit(fout || fouten.size ? 1 : 0);
});
