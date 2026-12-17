// Speelt de Martine-quest van Test 111 (MT, notities/martine.md) en meet of er iets hapert.
// Als designer (de rol staat in localStorage): Amir loopt naar haar toe, E (het aanbod), E (de cirkel met het leunen),
// de mist, de droom met de geestbandiet, en dan winnen (de geest gaat neer) of sterven (amirSterf). Per stuk de tijd
// tussen twee beelden (gemiddeld en het langste), de beelden boven 50 ms, de filters die de F9-meter 'slow' noemt
// (filterTraagTot), het geheugen van Martine (mtGeheugen) en de mistdeeltjes (mtDruk.k). Daarna het level uit: dan
// moet haar geheugen terug naar nul. Ook de console: fouten en 404's.
// node tools/martine_meet.js [--dood] [--breed 1280 --hoog 720] [--shots map]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const DOOD = process.argv.includes('--dood'), BASIS = process.argv.includes('--basis');   // --basis: dezelfde kelder zonder Martine (geen designer)
const BREED = +arg('--breed', 1280), HOOG = +arg('--hoog', 720), shots = arg('--shots', null);
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; }
    const t = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg' }[path.extname(f)] || 'application/octet-stream';
    r.writeHead(200, { 'Content-Type': t }); r.end(d); });
}).listen(0, async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: BREED, height: HOOG } });
  await page.addInitScript(b => { try { localStorage.setItem('amir.rol', b ? 'tester' : 'designer'); } catch (e) {} }, BASIS);
  const fouten = new Set();
  page.on('pageerror', e => fouten.add('fout: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') fouten.add('console: ' + m.text()); });
  page.on('response', r => { if (r.status() >= 400) fouten.add(r.status() + ' ' + r.url()); });
  await page.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html');
  await page.waitForFunction(() => typeof setLevel === 'function' && typeof TEST_111 !== 'undefined');
  await page.waitForTimeout(1500);
  const shot = async naam => { if (!shots) return; fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, naam + '.png') }); };
  // de lus meten: de tijd tussen twee beelden, per stuk van de quest
  await page.evaluate(() => {
    const oud = loop;
    window.__meet = { stuk: 'laden', st: {}, vorig: 0 };
    window.loop = function(now){
      const M = window.__meet, t0 = performance.now();
      oud(now);
      try { ctx.getImageData(0, 0, 1, 1); } catch (e) {}
      const lus = performance.now() - t0;
      const S = M.st[M.stuk] || (M.st[M.stuk] = { n: 0, som: 0, max: 0, lusMax: 0, boven: 0, slow0: filterTraagTot, k: 1 });
      if (M.vorig){ const d = now - M.vorig; S.n++; S.som += d; S.max = Math.max(S.max, d); if (d > METER.traag) S.boven++; }
      S.lusMax = Math.max(S.lusMax, lus); S.slow = filterTraagTot - S.slow0;
      S.k = Math.min(S.k, typeof mtDruk !== 'undefined' ? mtDruk.k : 1);
      S.mb = typeof mtGeheugen === 'function' ? mtGeheugen() : 0;
      M.vorig = now;
    };
  });
  const stuk = naam => page.evaluate(n => { window.__meet.stuk = n; }, naam);
  const wacht = (f, arg, ms = 60000) => page.waitForFunction(f, arg, { timeout: ms, polling: 50 });
  await page.evaluate(() => { setLevel(0, [TEST_111]); beginPlay('medium'); });
  await wacht(() => running && !laadWacht, null, 120000);
  await stuk('kelder');
  await page.waitForTimeout(1200);
  await shot('1_kelder');
  if (BASIS){                                        // de basislijn: naar dezelfde plek lopen en stilstaan, zonder Martine
    await stuk('basis lopen');
    await page.keyboard.down('ArrowLeft');
    await wacht(() => playerX() < TEST_111.martine.x + 200);
    await page.keyboard.up('ArrowLeft');
    await stuk('basis staan'); await page.waitForTimeout(8000);
    const st = await page.evaluate(() => window.__meet.st);
    for (const k of ['basis lopen', 'basis staan']){ const M = st[k];
      console.log(k + ' (geen Martine): ' + M.n + ' beelden, gem ' + (M.som / M.n).toFixed(1) + ' ms, max ' + M.max.toFixed(1) + ' ms, lus max ' + M.lusMax.toFixed(1) + ' ms, >50 ms: ' + M.boven + ', slow ' + M.slow); }
    await browser.close(); srv.close(); return;
  }
  // naar haar toe lopen (naar links)
  await stuk('binnenkomst');
  // Amir schuift in stilstand soms een stapje terug (ook zonder Martine); voor elke E loopt hij weer bij haar
  const naarHaar = async () => {
    if (await page.evaluate(() => Math.abs(playerX() - mt.x) < MT.bij * mtA() * 0.6)) return;
    await page.keyboard.down('ArrowLeft');
    await wacht(() => mt && Math.abs(playerX() - mt.x) < MT.bij * mtA() * 0.5);
    await page.keyboard.up('ArrowLeft');
  };
  await page.keyboard.down('ArrowLeft');
  await wacht(() => mt && Math.abs(playerX() - mt.x) < MT.bij * mtA() * 0.5);
  await page.keyboard.up('ArrowLeft');
  await wacht(() => mt && mt.fase === 'idle', null, 30000);
  await shot('2_idle');
  await stuk('aanbod');
  await naarHaar(); await page.keyboard.press('e');
  await page.waitForTimeout(2500); await shot('3_aanbod');
  await wacht(() => mt && mt.fase === 'idle', null, 30000);
  await stuk('cirkel');
  await naarHaar(); await page.keyboard.press('e');
  await page.waitForTimeout(1500); await shot('4_cirkel');
  await wacht(() => mt && mt.set && mt.set.startsWith('leunen'), null, 30000);
  await page.waitForTimeout(600); await shot('5_leunen');
  await stuk('mist');
  await wacht(() => mt && mt.fase === 'mist', null, 30000);
  await page.waitForTimeout(1500); await shot('6_mist');
  await stuk('droom');
  await wacht(() => mt && mt.dr && mt.dr.fase === 'vecht', null, 30000);
  await shot('7_droom');
  await stuk('gevecht');
  await page.evaluate(() => { godMode = false; });
  await page.waitForTimeout(2500); await shot('8_gevecht');
  if (DOOD){ await page.evaluate(() => { lives = 0; amirSterf(); }); }
  else await page.evaluate(() => { const g = bandieten.find(s => s.geest); if (g){ g.hp = 1; g.inv = 0; hitBandiet(g); } });
  await stuk(DOOD ? 'dood' : 'oplossen');
  await page.waitForTimeout(900); await shot('9_' + (DOOD ? 'dood' : 'oplossen'));
  await wacht(() => mt && !mt.dr && mt.fase === 'idle', null, 40000);
  await stuk('terug');
  await page.waitForTimeout(1500); await shot('10_terug');
  const eind = await page.evaluate(() => ({ amulet: !!(mt && mt.amulet), dead, lives, geest: bandieten.filter(s => s.geest).length }));
  // het level uit: haar geheugen moet weer vrij
  await stuk('levelwissel');
  await page.evaluate(() => { setLevel(0, [TEST_86]); beginPlay('medium'); });
  await wacht(() => running && !laadWacht, null, 120000);
  await page.waitForTimeout(800);
  const na = await page.evaluate(() => mtGeheugen());
  const M = await page.evaluate(() => window.__meet.st);
  console.log('stuk          beelden  gem ms  max ms  lus max  >50ms  slow  deeltjes  MB');
  for (const k in M){ const S = M[k]; if (k === 'laden') continue;
    console.log(k.padEnd(13) + String(S.n).padStart(8) + (S.som / Math.max(1, S.n)).toFixed(1).padStart(8) + S.max.toFixed(1).padStart(8) +
      S.lusMax.toFixed(1).padStart(9) + String(S.boven).padStart(7) + String(S.slow).padStart(6) + S.k.toFixed(2).padStart(10) + S.mb.toFixed(1).padStart(6)); }
  console.log('eind: amulet ' + eind.amulet + ', dood ' + eind.dead + ', levens ' + eind.lives + ', geesten ' + eind.geest + '; geheugen na het level uit: ' + na.toFixed(1) + ' MB');
  for (const f of [...fouten]) if (f.includes('ERR_TUNNEL') || f.includes('firebase')) fouten.delete(f);
  if (fouten.size) console.log('FOUT', [...fouten].slice(0, 12));
  await browser.close(); srv.close();
});
