// Meet wat veel vijanden tegelijk kosten, met de drukte-modus (DRUKTE) uit, auto en altijd.
// Test 104 zonder bandietgolf, godMode aan, en dan 0, 10, 20 en 40 vijanden om Amir heen (bandieten met veel hp,
// of een mengsel met schildbandieten en goudaapjes), plus een rij lijken. Per meting de gemiddelde tijd per beeld
// (de afstand tussen twee beelden) en de tijd in de lus zelf (loop, met een flush van het doek erachter, zodat het
// tekenen meetelt).
// node tools/drukte_meet.js [--mix] [--lijken] [--duur 3] [--breed 1280 --hoog 720] [--shots map]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const MIX = process.argv.includes('--mix'), LIJKEN = process.argv.includes('--lijken');
const DUUR = +arg('--duur', 3), BREED = +arg('--breed', 1280), HOOG = +arg('--hoog', 720), shots = arg('--shots', null);
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; }
    const t = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg' }[path.extname(f)] || 'application/octet-stream';
    r.writeHead(200, { 'Content-Type': t }); r.end(d); });
}).listen(0, async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: BREED, height: HOOG } });
  const fouten = new Set();
  page.on('pageerror', e => fouten.add('fout: ' + e.message));
  page.on('response', r => { if (r.status() >= 400) fouten.add(r.status() + ' ' + r.url()); });
  await page.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html');
  await page.waitForFunction(() => typeof setLevel === 'function' && typeof TEST_104 !== 'undefined');
  await page.waitForTimeout(1500);
  await page.evaluate(() => {
    duoKeuze.kovuNaast = 'hout'; duoKeuzeDoor = true;
    const lv = JSON.parse(JSON.stringify(TEST_104)); lv.bandietGolf = null; lv.tips = []; lv.spawns = [];
    setLevel(0, [lv]); beginPlay('medium');
  });
  await page.waitForFunction(() => running && !laadWacht, null, { timeout: 120000 });
  await page.waitForTimeout(1500);
  // de lus meten: de tijd in loop, met een flush van het doek (een pixel lezen wacht tot alles getekend is)
  await page.evaluate(() => {
    godMode = true;
    const oud = loop;
    window.__meet = { n: 0, som: 0, aan: false, vorig: 0, tus: 0, tusN: 0 };
    window.loop = function(now){
      const M = window.__meet, t0 = performance.now();
      oud(now);
      if (!M.aan) return;
      try { ctx.getImageData(0, 0, 1, 1); } catch (e) {}
      M.som += performance.now() - t0; M.n++;
      if (M.vorig){ M.tus += now - M.vorig; M.tusN++; } M.vorig = now;
    };
  });
  const zet = (n, modus) => page.evaluate(([n, modus, mix, lijken]) => {
    if (typeof drukteZet === 'function') drukteZet(modus);   // voor de drukte-modus er was: alleen het oude beeld
    bandieten.length = 0; schildmannen.length = 0; goudapen = [];
    const px = playerX();
    for (let i = 0; i < n; i++){
      const dx = (i % 2 ? 1 : -1) * (180 + (i >> 1) * 55);
      const soort = mix ? i % 3 : 0;
      if (soort === 1){ const s = makeSchildman(px + dx, dx < 0 ? 1 : -1, 'normaal'); s.hp = 9999; s.base = 0; schildmannen.push(s); }
      else if (soort === 2){ gaapSpawn(px + dx, dx < 0 ? 1 : -1); const m = goudapen[goudapen.length - 1]; if (m){ m.hp = 9999; } }
      else { const b = makeBandiet(px + dx, dx < 0 ? 1 : -1, false); b.hp = 9999; b.base = 0; bandieten.push(b); }
    }
    if (lijken) for (let i = 0; i < 20; i++){
      const b = makeBandiet(px + (i % 2 ? 1 : -1) * (120 + i * 40), 1, false); b.base = 0; b.hp = 1; b.inv = 0; bandieten.push(b); hitBandiet(b);
    }
  }, [n, modus, MIX, LIJKEN]);
  const meet = async () => {
    await page.waitForTimeout(800);
    await page.evaluate(() => { Object.assign(window.__meet, { n: 0, som: 0, aan: true, vorig: 0, tus: 0, tusN: 0 }); });
    await page.waitForTimeout(DUUR * 1000);
    return page.evaluate(() => { const M = window.__meet; M.aan = false;
      return { lus: M.som / Math.max(1, M.n), beeld: M.tus / Math.max(1, M.tusN), druk: typeof drukNu !== 'undefined' ? drukNu : null,
        sober: typeof drukSoberTel !== 'undefined' ? drukSoberTel : 0, lijk: typeof drukLijkTel !== 'undefined' ? drukLijkTel : 0 }; });
  };
  await zet(20, 'uit'); await meet();                  // opwarmen: de eerste meting na het laden is te traag
  const rijen = [];
  for (const n of [0, 10, 20, 40]){
    const r = { n };
    for (const modus of ['uit', 'auto', 'altijd']){
      await zet(n, modus);
      const m = await meet();
      r[modus] = m;
      if (shots && (n === 20 || n === 40)){ fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, n + '_' + modus + '.png') }); }
    }
    rijen.push(r);
    console.log(String(n).padStart(3) + ' vijanden' + (LIJKEN ? ' + lijken' : '') + '   ' +
      ['uit', 'auto', 'altijd'].map(k => k + ': ' + r[k].lus.toFixed(1) + ' ms lus, ' + r[k].beeld.toFixed(1) + ' ms beeld' +
        (k === 'uit' ? '' : ' (sober ' + r[k].sober + ', lijken ' + r[k].lijk + ')')).join('   '));
  }
  for (const f of [...fouten]) if (f.includes('ERR_TUNNEL')) fouten.delete(f);
  if (fouten.size) console.log('FOUT', [...fouten].slice(0, 8));
  await browser.close(); srv.close();
});
