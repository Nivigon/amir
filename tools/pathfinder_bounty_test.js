// Proefrit voor de Bounty van de Pathfinder (PROOI.bounty) in de sandbox: een prooikill geeft een munt die opstijgt en
// bonusgoud, de jackpot (sandboxknop) geeft er 5, een treffer verlengt het merkteken tot hooguit PROOI.max, het vaantje
// wordt goud als nog een treffer genoeg is, een prooi buiten beeld krijgt een pijl aan de rand, en de inventory telt mee.
// node tools/pathfinder_bounty_test.js [map voor de afdrukken]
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
  await page.evaluate(() => {
    pfLaad(); sbPathfinder = true; pfStap(0);
    const w = world;
    for (const dx of [-420, -700, -4000]){ const b = makeBandiet(w + dx, 1); b.state = 'idle'; bandieten.push(b); }
  });
  await page.waitForTimeout(500);
  // een prooikill: de munt en het bonusgoud
  await page.evaluate(() => { const s = bandieten[0]; prooiZet(s); s.prooi.van = null; s.hp = 0; s.state = 'dying'; vijandDood(false, s); });
  let r = await page.evaluate(() => ({ munten: pfMunten.length, st: { ...pfBonusStand() } }));
  ok('een prooikill geeft een munt en bonusgoud', r.munten === 1 && r.st.n === 1 && (r.st.goud === 1 || r.st.goud === 5), r);
  await page.waitForTimeout(250); await schiet('munt');
  // de jackpot
  await page.evaluate(() => { sbPfJackpot = true; const s = bandieten[1]; prooiZet(s); s.hp = 0; s.state = 'dying'; vijandDood(false, s); });
  const voor = r.st.goud;
  r = await page.evaluate(() => ({ st: { ...pfBonusStand() }, m: pfMunten.map(m => m.jack) }));
  ok('de jackpot geeft er 5', r.st.goud === voor + 5 && r.st.jack >= 1 && r.m.includes(true), r);
  await page.waitForTimeout(300); await schiet('jackpot');
  await page.evaluate(() => { sbPfJackpot = false; });
  // de verlenging
  const t = await page.evaluate(() => { const s = bandieten[2]; s.hp = 30; prooiZet(s); const a = s.prooi.t; prooiExtra(s); const b = s.prooi.t;
    for (let i = 0; i < 6; i++) prooiExtra(s); return [a, b, s.prooi.t]; });
  ok('een treffer verlengt het merkteken, tot hooguit PROOI.max', t[1] > t[0] + 0.9 && Math.abs(t[2] - 6) < 1e-6, t);
  // buiten beeld: de pijl aan de rand (de bandiet staat ver links)
  await page.waitForTimeout(300); await schiet('pijl_rand');
  // het gouden vaantje: dichtbij, met nog een treffer te gaan
  await page.evaluate(() => { const b = makeBandiet(world - 380, 1); b.state = 'idle'; bandieten.push(b); b.hp = 2; prooiZet(b); });
  await page.waitForTimeout(400); await schiet('gouden_vaantje');
  // de inventory: het bonusgoud bij de Pathfinder
  await page.evaluate(() => { invUIOpen(); const l = invSperenLijst(); invSpeer = l.findIndex(sp => speerSoortVan(sp.blauw) === 'pathfinder'); invUIToon(); });
  await page.waitForTimeout(200);
  const tekst = await page.evaluate(() => document.getElementById('invpfb').textContent);
  ok('de inventory toont het bonusgoud', /Bounty this game: \d+ gold from 2 kills, [12] jackpots?/.test(tekst), tekst);
  await schiet('inventory');
  await page.evaluate(() => invUIDicht());
  for (const f of fouten) console.log(f);
  console.log(fout || fouten.size ? 'NIET alles OK' : 'alles OK');
  await browser.close(); srv.close(); process.exit(fout || fouten.size ? 1 : 0);
});
