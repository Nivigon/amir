// Proefrit voor het amulet van Bibi Shani (SHANI_AM) in de sandbox (knoppen Amulet: ... onder Bibi Shani): de reeks loopt
// van rust via het aangeven, praten, bestuderen (de hmmm) en praten naar het ritueel, het amulet vliegt naar Amir en ze
// eindigt in rust; het groen is weg uit de beelden; zonder ritueel (study) vliegt het terug. Elke wissel van clip vanuit een
// rustbeeld of met een crossfade. node tools/shani_amulet_test.js [map voor de afdrukken]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const shots = process.argv[2] || null;
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; }
    const t = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.jpg': 'image/jpeg', '.webp': 'image/webp' }[path.extname(f)] || 'application/octet-stream';
    r.writeHead(200, { 'Content-Type': t }); r.end(d); });
}).listen(0, async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const fouten = new Set(); let fout = 0;
  page.on('pageerror', e => fouten.add('fout: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/status of 404|ERR_TUNNEL|ERR_PROXY|net::ERR/.test(m.text())) fouten.add('console: ' + m.text()); });
  page.on('response', r => { if (r.status() >= 400 && /shani/.test(r.url())) fouten.add(r.status() + ' ' + r.url()); });
  const ok = (naam, waar, info) => { console.log((waar ? 'OK   ' : 'FOUT ') + naam + (info !== undefined ? '  ' + JSON.stringify(info) : '')); if (!waar) fout++; };
  let n = 0;
  const schiet = async naam => { if (shots){ fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, String(n++).padStart(2, '0') + '_' + naam + '.png') }); } };
  const tot = async (f, arg, max = 10000) => { const t = Date.now(); while (Date.now() - t < max){ if (await page.evaluate(f, arg)) return true; await page.waitForTimeout(50); } return false; };
  await page.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html');
  await page.waitForFunction(() => typeof startSandbox === 'function');
  await page.waitForTimeout(1500);
  await page.evaluate(() => startSandbox());
  await page.addStyleTag({ content: '#sandbox{display:none!important}' });
  await page.waitForFunction(() => !laadWacht && running, null, { timeout: 120000 });
  await page.waitForTimeout(500);
  await page.evaluate(() => {
    window._wissel = []; window._stap = [];
    const ow = shaniWissel;
    shaniWissel = (anim, xf) => { const van = { anim: shani.anim, nr: shaniFrameNr() }; ow(anim, xf); _wissel.push({ van, naar: anim, xf: shani.xfT > 0 }); };
    window._wolk = { bezig: 0, vrij: 0 };              // hoe vaak "[E] ..." getekend is, tijdens de reeks en erbuiten
    const op = praatEWolk;
    praatEWolk = (...a) => { _wolk[shani.am ? 'bezig' : 'vrij']++; op(...a); };
    const os = shaniAmStap;
    shaniAmStap = dt => { const v = shani.am && shani.am.stap; os(dt); const w = shani.am && shani.am.stap; if (w !== v) _stap.push(w || 'klaar'); };
  });
  await page.evaluate(() => document.querySelector('[data-shani="zet"]').click());
  ok('ze staat er', await tot(() => shani.plek === 'sb' && shani.a > 0.9, null, 60000));
  await page.evaluate(() => { world = shani.x + 150; ph = terrainH(world); facing = -1; });   // dichtbij genoeg voor E (shaniKanPraten)
  // zonder ritueel: study
  await page.evaluate(() => document.querySelector('[data-shani="am:zwart:slaapt"]').click());
  ok('study: het amulet vliegt naar haar handen', await tot(() => shani.am && shani.am.stap === 'geef' && shani.am.V, null, 20000));
  ok('de beelden zijn er (amulet.json, items, clips)', await page.evaluate(() => shaniAmKlaar()));
  ok('praten met het amulet', await tot(() => shani.am && shani.am.stap === 'praat1' && shani.anim === 'amPraat', null, 6000), await page.evaluate(() => shani.zeg));
  await page.waitForTimeout(800); await schiet('praten');
  ok('bestuderen', await tot(() => shani.anim === 'amStudeer', null, 8000));
  ok('de hmmm in haar wolkje', await tot(() => shani.zeg === 'Hmmm...', null, 8000));
  await schiet('bestuderen');
  // het groen is weg: het beeld van bestuderen heeft geen fel groen meer
  const groen = await page.evaluate(() => { const c = shaniBeeld(shani.anim, shaniFrameNr()); const g = c.getContext ? c.getContext('2d') : null; if (!g) return -1;
    const d = g.getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 0 && d[i + 1] > 150 && d[i + 1] > 1.7 * Math.max(d[i], d[i + 2])) n++; return n; });
  ok('geen groen meer in het beeld', groen === 0, { groen });
  ok('nog niet vol: het vliegt terug en ze staat in rust', await tot(() => !shani.am && shani.anim === 'idle', null, 20000), await page.evaluate(() => _stap));
  // het ritueel, met elke soort een keer de gloed
  await page.evaluate(() => { _stap.length = 0; document.querySelector('[data-shani="am:knock:vol"]').click(); });
  ok('ritueel: de spreuk', await tot(() => shani.anim === 'amRitueel', null, 25000), await page.evaluate(() => shani.zeg));
  await tot(() => shaniFrameNr() >= 26, null, 4000); await schiet('ritueel_gloed');
  ok('op beeld 35 laat ze het los', await tot(() => shani.am && shani.am.los && shani.am.V, null, 4000), await page.evaluate(() => shaniFrameNr()));
  await page.waitForTimeout(350); await schiet('vlucht');
  ok('het landt bij Amir (vang-flits)', await tot(() => shani.am && shani.am.vang.length, null, 3000));
  await schiet('vangst');
  ok('klaar en terug in rust', await tot(() => !shani.am && shani.anim === 'idle', null, 15000), await page.evaluate(() => _stap));
  await page.evaluate(() => document.querySelector('[data-shani="am:schorpioen:vol"]').click());
  await tot(() => shani.anim === 'amRitueel' && shaniFrameNr() >= 28, null, 25000); await schiet('schorpioen');
  ok('schorpioen ook klaar', await tot(() => !shani.am && shani.anim === 'idle', null, 20000));
  // de eerste keer met de slang: de lange tekst, dan bound to, en het vliegt terug
  await page.evaluate(() => { _stap.length = 0; document.querySelector('[data-shani="am:knock:eerst"]').click(); });
  ok('eerste keer: de lange tekst', await tot(() => shani.zeg && shani.zeg.startsWith('A serpent ward'), null, 30000));
  ok('eerste keer: bound to the Moonwind Viper', await tot(() => shani.zeg && shani.zeg.includes('Moonwind Viper. Hunt'), null, 40000));
  ok('eerste keer: terug in rust', await tot(() => !shani.am && shani.anim === 'idle', null, 20000), await page.evaluate(() => _stap));
  // E midden in een lange variatie: ze maakt hem af en dan begint de reeks (22-12-2026: hij gaf het na 3 s stil op)
  for (const v of ['schenk', 'schap']){
    ok(v + ' is geladen', await tot(v => shaniVarLaad(v), v, 60000));
    await tot(() => !shani.am && shani.anim === 'idle' && !shaniVarBezig(), null, 20000);
    await page.evaluate(v => { shaniWissel(v, 0.12); shani.na = v; shaniAmulet('zwart', 'slaapt'); }, v);
    ok('midden in ' + v + ': de reeks begint toch', await tot(() => shani.am && shani.am.stap === 'geef', null, 15000));
    await tot(() => !shani.am && shani.anim === 'idle', null, 30000);
  }
  // het wolkje "[E] Talk": niet tijdens de reeks (E doet dan niets), erna wel weer (23-12-2026)
  await page.evaluate(() => { _wolk.vrij = 0; });
  ok('na de reeks staat "[E] Talk" er weer', await tot(() => _wolk.vrij > 0, null, 15000));
  ok('tijdens de reeks geen "[E] Talk"', await page.evaluate(() => _wolk.bezig === 0), await page.evaluate(() => _wolk));
  // geen sprong: elke wissel vanuit een rustbeeld of met een crossfade
  const sprong = await page.evaluate(() => _wissel.filter(w => { const A = SHANI.anims[w.van.anim]; return !(A.rust || []).includes(w.van.nr) && !(A.stop || []).includes(w.van.nr) && !w.xf; }));
  ok('elke wissel uit rust of met een crossfade', !sprong.length, sprong.slice(0, 4));
  ok('geen fouten', !fouten.size, [...fouten]);
  console.log(fout ? fout + ' FOUT' : 'alles goed');
  await browser.close(); srv.close(); process.exit(fout ? 1 : 0);
});
