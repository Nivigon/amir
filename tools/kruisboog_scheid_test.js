// De kruisboogbandieten uit elkaar (KRB_SCHEID): drie schutters op precies dezelfde plek in de sandbox. Ze moeten
// zichtbaar uit elkaar gaan, allemaal binnen schootsafstand blijven en allemaal schieten, en niet tegelijk blinken.
// Daarna dezelfde groep met Uit elkaar uit: dan blijven ze op elkaar staan (zoals het was).
// node tools/kruisboog_scheid_test.js [map-voor-schermafdrukken]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), shots = process.argv[2];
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
  p.on('response', r => { if (r.status() >= 400){ fouten++; console.log(r.status() + ' ' + r.url()); } });
  await p.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html');
  await p.waitForFunction(() => typeof startSandbox === 'function'); await p.waitForTimeout(1500);
  await p.evaluate(() => startSandbox());
  await p.waitForFunction(() => !laadWacht && running, null, { timeout: 120000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => document.getElementById('sbklap').click());   // het menu weg, zodat de schutters in beeld zijn
  const ronde = async (aan, naam) => {
    return p.evaluate(async ([aan]) => {
      godMode = true; kruisbogen.length = 0; krbPijlen.length = 0; mobScheidAan = aan; sbFromRight = false;   // links: open terrein (rechts staat de muur van de sandbox)
      for (let i = 0; i < 3; i++) sbSpawn('kruisboogbandiet');
      const ks = kruisbogen.slice(), schot = ks.map(() => 0), slotStart = [];
      let tegelijk = 0, ver = 0;
      const t0 = performance.now();
      while (performance.now() - t0 < 9000){
        await new Promise(r => setTimeout(r, 30));
        ks.forEach((k, i) => {
          if (k.state === 'slot' && k.slotT < 0.05 && !k._s){ k._s = 1; slotStart.push(performance.now()); }
          if (k.state !== 'slot') k._s = 0;
          if (k.state === 'na' && !k._n){ k._n = 1; schot[i]++; } if (k.state !== 'na') k._n = 0;
          ver = Math.max(ver, Math.abs(playerX() - k.x));
        });
      }
      slotStart.sort((a, b) => a - b);
      for (let i = 1; i < slotStart.length; i++) if (slotStart[i] - slotStart[i - 1] < 60) tegelijk++;
      const xs = ks.map(k => k.x).sort((a, b) => a - b);
      return { schot, ver: Math.round(ver), tussen: xs.slice(1).map((x, i) => Math.round(x - xs[i])), tegelijk,
               amir: Math.round(KRB_SCHEID * CHAR_H * amirSchaal()) };
    }, [aan]);
  };
  const r1 = await ronde(true);
  if (shots){ fs.mkdirSync(shots, { recursive: true }); await p.screenshot({ path: path.join(shots, 'uit_elkaar_aan.png') }); }
  console.log('aan:', JSON.stringify(r1));
  meld(r1.tussen.every(d => d >= r1.amir * 0.6), 'uit elkaar: ' + r1.tussen.join(', ') + ' px (doel ' + r1.amir + ')');
  meld(r1.schot.every(n => n >= 1), 'alle drie schieten (' + r1.schot.join(', ') + ')');
  meld(r1.ver <= 1300, 'binnen zicht gebleven (verste ' + r1.ver + ' px)');
  meld(r1.tegelijk === 0, 'niet tegelijk geblonken (' + r1.tegelijk + ')');
  const r2 = await ronde(false);
  if (shots) await p.screenshot({ path: path.join(shots, 'uit_elkaar_uit.png') });
  console.log('uit:', JSON.stringify(r2));
  meld(r2.tussen.every(d => d < 5), 'met Uit elkaar uit staan ze op elkaar (' + r2.tussen.join(', ') + ')');
  await b.close(); srv.close();
  console.log(fouten ? fouten + ' FOUT' : 'alles OK');
  process.exit(fouten ? 1 : 0);
});
