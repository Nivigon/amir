// Proefrit voor Bibi Shani, de kruidenvrouw (SHANI), in de sandbox (de knoppen onder Bibi Shani): ze laadt, staat in de
// idle, loopt heen en weer en stopt op een beeld met de voeten bij elkaar, blijft staan als Amir bij haar komt, praat en
// biedt aan (E), blijft naar je gedraaid zolang ze tegen je praat, gaat van de ene clip naar de andere altijd via een rustbeeld (geen sprong), en staat gespiegeld en pratend
// naast een wacht. node tools/shani_test.js [map voor de afdrukken]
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
  const tot = async (f, arg, max = 10000) => { const t = Date.now(); while (Date.now() - t < max){ if (await page.evaluate(f, arg)) return true; await page.waitForTimeout(100); } return false; };
  await page.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html');
  await page.waitForFunction(() => typeof startSandbox === 'function');
  await page.waitForTimeout(1500);
  await page.evaluate(() => startSandbox());
  await page.addStyleTag({ content: '#sandbox{display:none!important}' });
  await page.waitForFunction(() => !laadWacht && running, null, { timeout: 120000 });
  await page.waitForTimeout(500);
  // elke stap: welk beeld er staat, zodat een sprong opvalt (het verschil tussen twee opeenvolgende beelden)
  await page.evaluate(() => {
    window._log = [];
    const oud = shaniStap;
    shaniStap = dt => { oud(dt); if (shani.plek) _log.push({ anim: shani.anim, nr: shaniFrameNr(), flip: shani.flip, xf: shani.xfT > 0, x: shani.x }); };
    window._wissel = [];                             // elke wissel: van welk beeld van welke clip, naar welke
    const ow = shaniWissel;
    shaniWissel = (anim, xf) => { const van = { anim: shani.anim, nr: shaniFrameNr() }; ow(anim, xf); _wissel.push({ van, naar: anim, nr: shaniFrameNr(), xf: !!xf }); };
  });
  await page.evaluate(() => document.querySelector('[data-shani="zet"]').click());
  ok('ze staat er', await tot(() => shani.plek === 'sb' && shani.a > 0.9 && SHANI.frames && Object.values(SHANI.frames).every(F => F.every(im => !im || imgReady(im))), null, 60000));
  ok('naar Amir toe (gespiegeld)', await page.evaluate(() => shani.flip && shani.x < playerX()));
  await page.waitForTimeout(800); await schiet('idle');
  // lopen: heen en weer; Amir weg zodat ze niet stilstaat
  await page.evaluate(() => { world += 600; });
  await page.evaluate(() => document.querySelector('[data-shani="loop"]').click());
  ok('ze loopt', await tot(() => shani.anim === 'loop'));
  const x0 = await page.evaluate(() => shani.x); await page.waitForTimeout(1500);
  const x1 = await page.evaluate(() => shani.x);
  const v = await page.evaluate(() => shaniV());
  ok('ze komt vooruit, op de gemeten pas', Math.abs((x0 - x1) / 1.5 - v) < v * 0.25, { per_s: Math.round((x0 - x1) / 1.5), v: Math.round(v) });
  await schiet('loop');
  ok('aan het eind staat ze even stil, en stopte op een beeld met de voeten bij elkaar', await tot(() => shani.anim === 'idle' && shani.staanT > 0, null, 15000));
  const stop = await page.evaluate(() => { const L = _wissel.filter(w => w.van.anim === 'loop'); return L.length ? L[L.length - 1].van.nr : null; });
  ok('het laatste loopbeeld had de voeten bij elkaar', [4, 8, 11].includes(stop), { stop });
  // Amir komt bij haar: ze blijft staan
  await page.evaluate(() => { world = shani.x + 150; ph = terrainH(world); facing = -1; });
  ok('bij haar: ze staat stil en kijkt naar Amir', await tot(() => shani.anim === 'idle' && shani.flip, null, 6000));
  await page.waitForTimeout(1200);
  const xs = await page.evaluate(() => shani.x); await page.waitForTimeout(800);
  ok('en loopt niet verder', Math.abs(await page.evaluate(() => shani.x) - xs) < 1);
  // E: praten, dan het aanbod
  await page.evaluate(() => { onGround = true; jump = null; eDruk(); });
  ok('E: ze praat', await tot(() => shani.anim === 'praat', null, 5000), await page.evaluate(() => shani.zeg));
  await page.waitForTimeout(1500); await schiet('praat');
  await page.evaluate(() => eDruk());
  ok('nog een E: het aanbod', await tot(() => shani.anim === 'aanbieden', null, 6000), await page.evaluate(() => shani.zeg));
  await page.waitForTimeout(2000); await schiet('aanbod');
  ok('na het aanbod weer de idle', await tot(() => shani.anim === 'idle' && !shani.gesprek, null, 12000));
  // op een vaste plek: praat ze nog tegen je na het gesprek (koop, afscheid, haar riem), dan blijft ze naar je gedraaid,
  // ook aan de kant waar ze anders niet heen kijkt; daarna terug naar haar eigen kant (shaniTegenJou, shaniStemJou)
  await page.evaluate(() => document.querySelector('[data-shani="zet"]').click());
  ok('vaste plek: naar rechts', await tot(() => shani.plek === 'sb' && shani.naar === undefined && shani.a > 0.9 && shani.anim === 'idle' && shani.flip && !shani.gesprek, null, 8000));
  await page.evaluate(() => { world = shani.x - 150; ph = shani.h; onGround = true; jump = null; shaniE(); });
  ok('E van links: ze draait naar Amir', await tot(() => shani.gesprek && !shani.flip, null, 5000));
  await page.evaluate(() => { world = shani.x + 150; });
  ok('Amir loopt om haar heen: ze draait mee', await tot(() => shani.gesprek && shani.flip, null, 5000));
  await page.evaluate(() => { world = shani.x - 150; });
  ok('gesprek voorbij', await tot(() => !shani.gesprek, null, 12000));
  await page.evaluate(() => shaniStemJou('afscheid', true));
  ok('haar afscheid tegen Amir: naar hem gedraaid', await tot(() => !shani.flip && shaniTegenJou(), null, 3000));
  ok('daarna weer haar eigen kant', await tot(() => shani.flip && !shaniTegenJou(), null, 8000));
  // bij een wacht
  await page.evaluate(() => document.querySelector('[data-shani="wacht"]').click());
  ok('bij de wacht: links van hem, gespiegeld naar hem toe', await tot(() => shani.plek === 'poort' && shani.a > 0.9 && shani.flip && shani.x < shaniPoortQ().x, null, 6000));
  await page.evaluate(() => { world = shaniPoortQ().x + 500; });
  ok('ze praat met hem', await tot(() => shani.anim === 'praat', null, 12000));
  await page.waitForTimeout(1500); await schiet('wacht');
  // geen sprong: elke wissel van clip gebeurt vanuit een rustbeeld, of met een crossfade (de loop)
  const sprong = await page.evaluate(() => {
    const uit = [];
    for (const w of _wissel){
      const A = SHANI.anims[w.van.anim];
      const vanRust = w.van.anim === 'loop' ? A.stop.includes(w.van.nr) : A.rust.includes(w.van.nr);
      const naarRust = w.naar === 'loop' ? w.xf : w.nr === SHANI.anims[w.naar].idx[0];
      if (!vanRust || !naarRust) uit.push(w.van.anim + w.van.nr + '>' + w.naar + w.nr);
    }
    return { n: _wissel.length, uit };
  });
  ok('elke wissel vanuit en naar de rusthouding (of de voeten bij elkaar met een crossfade)', sprong.n > 5 && !sprong.uit.length, sprong);
  await page.evaluate(() => document.querySelector('[data-shani="weg"]').click());
  ok('Weg', await page.evaluate(() => !shani.plek));
  ok('geen fouten in de console', !fouten.size, [...fouten]);
  await browser.close(); srv.close();
  process.exit(fout ? 1 : 0);
});
