// Past alles op het doek van de winkelkamer? Kiest in Co-op solo elk ding en elke upgrade, met de speer en met de
// stokken, zonder en met alle upgrades gekocht, en kijkt of de upgraderegels heel in beeld staan en of de uitleg past.
// node tools/winkel_doek_test.js [map voor de afdrukken]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const shots = process.argv[2] || null;
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; }
    r.writeHead(200, { 'Content-Type': { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' }[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); })
.listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  let fout = 0;
  p.on('pageerror', e => { console.log('FOUT ', e.message); fout++; });
  await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
  await p.waitForFunction(() => typeof mpSoloOpen === 'function'); await p.waitForTimeout(1500);
  await p.evaluate(() => mpSoloOpen()); await p.waitForTimeout(1500);
  await p.evaluate(() => { pvp.inst.coop.winkelEerst = true; pvp.inst.coop.goud0 = 900; mpStart(); });
  await p.waitForFunction(() => pvp && pvp.coop && running && !laadWacht, null, { timeout: 120000 });
  await p.waitForTimeout(2000);
  await p.evaluate(() => { if (!pvp.coop.inWinkel) mpcWinkelIn(); });
  await p.waitForTimeout(4000);
  await p.evaluate(() => { wkkKan = () => true; winkelUIOpen(); });   // Amir hoeft er niet voor de toonbank te staan await p.waitForTimeout(800);
  await p.evaluate(() => document.fonts.ready);
  if (!await p.evaluate(() => wkkAan())){ console.log('FOUT  de winkelkamer ging niet open'); process.exit(1); }
  for (const stok of [false, true]) for (const vol of [false, true]){
    const uit = await p.evaluate(([stok, vol]) => {
      stokAan = () => stok;
      const K = pvp.coop.koop;
      for (const q of MPC_WINKEL) if (wkkOuder(q) || wkkUpgrades(q).length){ if (vol) K[q.k] = q.k === 'pathfinder' || q.k === 'ardhireach' ? 1 : true; else delete K[q.k]; }
      const r = [], D = document.querySelector('.wkk-in');
      const meet = naam => {
        const d = D.getBoundingClientRect(), u = document.getElementById('wkkuitleg');
        const weg = [...document.querySelectorAll('#wkkups button, #wkkprijs, #wkknaam')].filter(e => { const c = e.getBoundingClientRect(); return c.height && (c.bottom > d.bottom + 1 || c.top < d.top - 1); }).length;
        r.push({ naam, weg, over: D.scrollHeight - D.clientHeight, rol: u.scrollHeight - u.clientHeight, letter: parseFloat(getComputedStyle(u).fontSize) });
      };
      wkkCats().forEach((c, ci) => wkkLijst(c.k).forEach((e, i) => { wkkKies(ci, i); meet(e.q.naam);
        for (const up of wkkUpgrades(e.q)){ wkkKies(ci, i, up); meet(e.q.naam + ' > ' + up.naam); } }));
      return r;
    }, [stok, vol]);
    for (const m of uit){ const slecht = m.weg || m.over > 1 || m.rol > 1; if (slecht) fout++;
      console.log((slecht ? 'FOUT  ' : 'OK    ') + (stok ? 'stokken' : 'speer') + (vol ? ' vol  ' : ' leeg ') + m.naam + '  ' + JSON.stringify([m.weg, m.over, m.rol, m.letter])); }
    if (shots && !stok){ fs.mkdirSync(shots, { recursive: true });
      await p.evaluate(() => { const ci = wkkCats().findIndex(c => c.k === 'spears'); wkkKies(ci, wkkLijst('spears').findIndex(e => e.q.k === 'pathfinder')); });
      await p.waitForTimeout(400); await p.screenshot({ path: path.join(shots, 'pathfinder_' + (vol ? 'vol' : 'leeg') + '.png') }); }
  }
  console.log(fout ? fout + ' fout' : 'alles past'); await b.close(); srv.close(); process.exit(fout ? 1 : 0);
});
