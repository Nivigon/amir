// Speelt Reinier: Test 2 (de 3/4-Reinier, rei2) met echte toetsen, Lives aan, met de speer of de stokken, en een paar
// speelstijlen. Meldt per potje de toestanden van Reinier, de treffers (wie, wanneer, in welke toestand) en de levens.
// node tools/rei2_speel.js [--stok] [--stijl raam|gretig|blijf|weg] [--door] [--duur 40] [--video map] [--shots map] [--taai] [--dozen] [--meet]
//   --door: rol door hem heen in plaats van weg; --taai: Amir gaat niet dood; --dozen: de raakvakken; --meet: waar Amir hangt in de greep
//   raam:   ontwijkt de kap met de rol, slaat in het strafvenster een of twee keer en loopt weg voor de greep
//   gretig: blijft voor hem staan en slaat zoveel hij kan (wordt gegrepen)
//   blijf:  staat stil voor hem en doet niets (om de greep te bekijken)
//   weg:    loopt weg na de kap (dan trekt hij de bijl los)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; };
const stok = process.argv.includes('--stok');
const dozen = process.argv.includes('--dozen'), taai = process.argv.includes('--taai');
const stijl = arg('stijl', 'raam'), door = process.argv.includes('--door'), duur = Number(arg('duur', 40)), video = arg('video', null), shots = arg('shots', null);
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; }
    const t = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg' }[path.extname(f)] || 'application/octet-stream';
    r.writeHead(200, { 'Content-Type': t }); r.end(d); });
}).listen(0, async () => {
  const browser = await chromium.launch();
  const ctxOpt = { viewport: { width: 1280, height: 720 } };
  if (video){ fs.mkdirSync(video, { recursive: true }); ctxOpt.recordVideo = { dir: video, size: { width: 1280, height: 720 } }; }
  const context = await browser.newContext(ctxOpt);
  const page = await context.newPage();
  const fouten = new Set();
  page.on('pageerror', e => fouten.add('fout: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') fouten.add('console: ' + m.text()); });
  page.on('response', r => { if (r.status() >= 400) fouten.add(r.status() + ' ' + r.url()); });
  await page.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html');
  await page.waitForFunction(() => typeof setLevel === 'function' && typeof REI_LEVELS !== 'undefined');
  await page.waitForTimeout(1500);
  await page.evaluate(w => { setLevel(1, REI_LEVELS); duoKeuze.wapen = w; duoKeuze.onst = 'leven'; kleiCoopStart(1, 'r'); }, stok ? 'stok' : 'speer');
  await page.waitForFunction(() => running && REI2_DATA && !laadWacht, null, { timeout: 120000 });
  await page.waitForTimeout(1500);
  if (!stok) await page.evaluate(() => { if (!spear){ spear = true; spearFound = true; spearX = null; spearH = null; setSpearLabel(); } });   // de speer in de hand (de proef slaat het oppakken over)
  console.log('speer', await page.evaluate(() => [spear, spearFound]));
  if (dozen) await page.evaluate(() => { showBoxes = true; });
  if (taai) await page.evaluate(() => { godMode = true; });          // --taai: Amir gaat niet dood (om de greep helemaal te zien)
  if (process.argv.includes('--stip')) await page.evaluate(() => { window.__dbgDot = true; });
  await page.evaluate(() => { world = -1500; });                     // de aanloop overslaan: hij verschijnt als je dichtbij komt
  await page.waitForFunction(() => typeof reinieren !== 'undefined' && reinieren.length, null, { timeout: 30000 });
  await page.waitForTimeout(1200);
  // een logboek in de pagina: elke toestand van Reinier en elke treffer
  await page.evaluate(() => {
    window.__log = []; window.__dbg = false; window.__rei2Log = m => window.__log.push(((performance.now() - window.__t0) / 1000).toFixed(2) + ' ' + m); window.__t0 = performance.now();
    const T = () => ((performance.now() - window.__t0) / 1000).toFixed(2);
    const h0 = hitReinier2;
    hitReinier2 = function(s){ const st = s.st + (s.st === 'trek' ? '@' + Math.floor(s.ti) : ''), hp = s.hp, r = h0.apply(this, arguments); if (r) window.__log.push(T() + ' RAAK ' + st + ' hp ' + hp + '->' + s.hp); return r; };
    let vorig = '', levens = lives;
    setInterval(() => {
      const s = reinieren[0]; if (!s) return;
      const st = s.st + (rei2Greep ? ':' + rei2Greep.fase : '') + (s.moe ? ' moe' : '');
      if (st !== vorig){ window.__log.push(T() + ' ' + st + ' gap ' + Math.round(Math.abs(playerX() - s.x) / rei2S())); vorig = st; }
      if (window.__dbg && Math.random() < 0.01) window.__log.push(T() + ' dbg world ' + Math.round(world) + ' rei ' + Math.round(s.x));
      const lijf = Math.round((playerX() - rei2LijfX(s)) / rei2S()); if (window.__minLijf == null || (Math.abs(lijf) < Math.abs(window.__minLijf) && !rol && ph < 60 && !rei2Greep && s.st !== 'dood')) window.__minLijf = lijf;
      if (lives !== levens){ window.__log.push(T() + ' AMIR levens ' + levens + '->' + lives); levens = lives; }
    }, 16);
  });
  const k = page.keyboard;
  let ingedrukt = null;
  const houd = async key => { if (ingedrukt === key) return; if (ingedrukt) await k.up(ingedrukt); ingedrukt = key; if (key) await k.down(key); };
  const tik = async key => { await k.down(key); await page.waitForTimeout(40); await k.up(key); };
  const t0 = Date.now(); let n = 0, laatsteSlag = 0, wegTot = 0, rolGehad = -1, slagen = 0, kaps = 0, vorigSt = '';
  while ((Date.now() - t0) / 1000 < duur){
    const s = await page.evaluate(() => { const s = reinieren[0]; if (!s) return null;
      return { st: s.st, ti: s.ti || 0, t: s.t, gap: (playerX() - rei2WX(s, rei2Voet(s))) / rei2S(), gapA: (playerX() - s.x) / rei2S(), face: s.face, dead, lives, hp: s.hp, kapI: s.st === 'kap' ? Math.floor(s.kapI) : -1, atk: atkFrame,
               greep: rei2Greep ? rei2Greep.fase : null, grijpVan: REI2_DATA.grijpVan, trekFpsNu: s.moe ? REI2.moeTrekFps : REI2.trekFps, moe: !!s.moe, open: rei2Open(s), facing, rol: !!rol, trekBeslist: !!s.trekBeslist }; });
    if (!s || s.st === 'weg' || s.dead) break;
    if (s.st === 'kap' && vorigSt !== 'kap') kaps++;
    vorigSt = s.st;
    const naarHem = s.gap > 0 ? 'ArrowLeft' : 'ArrowRight', wegVan = s.gap > 0 ? 'ArrowRight' : 'ArrowLeft';
    const af = Math.abs(s.gap), afA = Math.abs(s.gapA), nu = Date.now();
    if (shots && n % 3 === 0){ fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, 's' + String(n).padStart(4, '0') + '.png') }); }
    n++;
    if (s.greep){
      if (process.argv.includes('--meet') && shots){ const n = await page.evaluate(() => { const s = reinieren[0]; return REI2_GRIJP[s.gi][2]; });
        if (n != null && !(globalThis.__gezien || (globalThis.__gezien = new Set())).has(n) && n % 3 === 0){ globalThis.__gezien.add(n); fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, 'g' + String(n).padStart(2, '0') + '.png'), clip: { x: 340, y: 230, width: 600, height: 420 } }); } }
      if (process.argv.includes('--meet') && s.greep === 'hang') console.log(JSON.stringify(await page.evaluate(() => { const s = reinieren[0], n = REI2_GRIJP[s.gi][2], p = rei2AmirPlek(s, n);
        return { n, f: s.f, world: Math.round(world), plek: Math.round(p.x), px: Math.round(playerX()), sx: Math.round(s.x), off: Math.round(s.off || 0), face: s.face, g: rei2G().toFixed(3), S: rei2S().toFixed(3), zoom: typeof viewZoom === 'function' ? viewZoom() : null }; })));
      await houd(null); await page.waitForTimeout(30); continue; }
    if (stijl === 'blijf'){ await houd(afA > 520 ? naarHem : null); await page.waitForTimeout(30); continue; }
    if (stijl === 'gretig'){
      await houd(af > 330 ? naarHem : null);
      if (af < 420 && nu - laatsteSlag > 280){ laatsteSlag = nu; await tik('f'); }
      await page.waitForTimeout(30); continue;
    }
    if (stijl === 'weg'){
      if (s.st === 'trek' || nu < wegTot){ if (s.st === 'trek') wegTot = nu + 600; await houd(af < 900 ? wegVan : null); }
      else await houd(afA > 450 ? naarHem : null);
      await page.waitForTimeout(30); continue;
    }
    // raam: de kap ontwijken (rol weg, of met --door door hem heen), dan in het raam sprinten, een of twee slagen,
    // en sprinten of rollen weg voor de greep. Moe: blijven slaan zolang hij niet kapt
    if (s.st === 'kap' && s.kapI >= 24 && rolGehad !== kaps){ rolGehad = kaps; await houd(door ? naarHem : wegVan); await page.waitForTimeout(30); await tik('v'); await page.waitForTimeout(30); continue; }
    const kijkt = (s.facing === 1) === (s.gap > 0);                 // facing 1: Amir kijkt naar links op het scherm
    const raam = s.st === 'trek' || s.st === 'adem' || (s.st === 'grijp' && s.open) || (s.moe && s.st !== 'kap');
    if (raam){
      const over = s.st === 'trek' ? (s.grijpVan - s.ti) / s.trekFpsNu : 9;   // seconden tot de greep
      const max = s.moe || s.st === 'adem' ? 9 : 2;
      if ((over > 0.45 && slagen < max) || s.st === 'adem' || s.trekBeslist){
        if (!kijkt && af < 260){ await houd(naarHem); await page.waitForTimeout(40); await houd(null); }
        if (af > 280){ await k.down('Shift'); await houd(naarHem); }
        else { await k.up('Shift'); await houd(null); if (nu - laatsteSlag > 300){ laatsteSlag = nu; slagen++; await tik('f'); } }
      } else {
        await k.down('Shift'); await houd(af < 700 ? wegVan : null);
        if (af < 420 && over < 0.25 && !s.rol) await tik('v');
      }
      await page.waitForTimeout(30); continue;
    }
    await k.up('Shift');
    slagen = 0;
    await houd(afA > 560 ? naarHem : (afA < 380 ? wegVan : null));
    await page.waitForTimeout(30);
  }
  await houd(null);
  const log = await page.evaluate(() => window.__log);
  if (video) console.log('video: logtijd 0 is', (await page.evaluate(() => window.__t0 / 1000)).toFixed(2), 's in de video');
  const eind = await page.evaluate(() => { const s = reinieren[0]; return s ? { hp: s.hp, st: s.st, lives, dead } : { weg: true, lives, dead }; });
  console.log(log.join('\n'));
  console.log('dichtst bij zijn lijf (spritepixels, niet rollend):', await page.evaluate(() => window.__minLijf));
  console.log('einde', JSON.stringify(eind), (stok ? 'stokken' : 'speer'), stijl);
  console.log(fouten.size ? [...fouten].join('\n') : 'geen fouten in de console');
  await context.close(); await browser.close(); srv.close();
  if (video){ const f = fs.readdirSync(video).filter(x => x.endsWith('.webm')); console.log('video:', f.map(x => path.join(video, x)).join(', ')); }
});
