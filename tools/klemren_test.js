#!/usr/bin/env node
'use strict';
// De klem-ren van Mkuki (REN_KLEM, notities/ren.md): waar hij aan is (niet in de sandbox en de testlevels van voor 27-12-2026),
// of elk frame met elke speersoort, elke outfit en het amulet te tekenen is, en of de lus in een echt level loopt.
//
//   node tools/klemren_test.js [map]       standaard /tmp/klemren; schrijft soorten.png, spel_<n>.png en test.png
const fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('playwright');
const ROOT = path.dirname(__dirname), UIT = process.argv[2] || '/tmp/klemren';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
const wacht = ms => new Promise(ok => setTimeout(ok, ms));
async function tot(page, f, max = 60000){ const t = Date.now(); while (Date.now() - t < max){ if (await page.evaluate(f).catch(() => false)) return true; await wacht(200); } return false; }
(async () => {
  fs.mkdirSync(UIT, { recursive: true });
  const mis404 = [];
  const s = http.createServer((req, res) => {
    const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
    fs.readFile(p, (e, d) => { if (e){ mis404.push(req.url); res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); res.end(d); });
  });
  await new Promise(ok => s.listen(0, '127.0.0.1', ok));
  const b = await chromium.launch(), page = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  const fouten = []; page.on('pageerror', e => fouten.push(e.message));
  await page.goto('http://127.0.0.1:' + s.address().port + '/index.html');
  await wacht(2000);
  // waar hij aan is: elke testreeks van voor die dag niet, de rest wel
  const waar = await page.evaluate(() => {
    const kijk = L => L.map(l => renKlemMag(readLevel(JSON.stringify(l)))).filter(Boolean).length + '/' + L.length;
    return { test: kijk(TEST_LEVELS), stok: kijk(STOK_LEVELS), regenwoud: kijk(RW_LEVELS), stad: kijk(STAD_LEVELS), bab: kijk(BAB_LEVELS), mur: kijk(MUR_LEVELS), rei: kijk(REI_LEVELS), reina: kijk(REINA_LEVELS),
             klei: kijk(KLEI_LEVELS), gloed: kijk(GLOED_LEVELS), wijk: kijk(WIJK_LEVELS), tut: kijk(TUT_LEVELS), coop: kijk(COOPEP_LEVELS),
             nieuwTestlevel: renKlemMag(Object.assign(readLevel(JSON.stringify(TEST_LEVELS[0])), { name: 'Een nieuw testlevel' })) };
  });
  console.log('aan in:', JSON.stringify(waar));
  const goed = ['test', 'stok', 'regenwoud', 'stad', 'bab', 'mur', 'rei', 'reina'].every(k => waar[k].startsWith('0/')) && ['klei', 'gloed', 'wijk', 'coop'].every(k => { const [a, c] = waar[k].split('/'); return a === c; }) && waar.nieuwTestlevel;
  // elk frame, elke soort, elke outfit
  await page.evaluate(() => { skinZet(null); skinLijstLaad('mkuki'); mkSkinVoorladen(); pfLaad(); });
  await tot(page, () => SKIN.lijst.mkuki && SKIN.lijst.mkuki.size > 100 && MK_LOS.data);
  const plaat = await page.evaluate(async () => {
    const haal = (n, k) => nums(n).map(i => { const im = new Image(); im.src = 'karakters/amir/beweging/run/klem/' + k + '_' + String(i).padStart(2, '0') + '.png'; return im; });
    const ims = haal(16, 'klem'), leeg = haal(12, 'leeg');
    const soorten = [null, 'blauw', 'pathfinder', 'piercer', 'ardhi']; let mis = 1;
    for (let n = 0; n < 80 && mis; n++){
      mis = 0;
      for (const kl of MK_OUTFIT.lijst) for (const so of soorten) for (const im of ims){ const mk = imgReady(im) && mkSkinVan(im, 'mkuki'); if (!mk || !mkLosBeeld(mk, im._skinRel, kl, { s: so, w: .6 }, document.createElement('canvas'))) mis++; }
      for (const kl of MK_OUTFIT.lijst) for (const im of leeg){ const mk = imgReady(im) && mkSkinVan(im, 'mkuki'); if (!mk || !mkLosBeeld(mk, im._skinRel, kl, null, document.createElement('canvas'))) mis++; }
      await new Promise(r => setTimeout(r, 400));
    }
    const cw = 330, ch = 300, cv = document.createElement('canvas'); cv.width = cw * 6; cv.height = ch * (soorten.length + 2); const g = cv.getContext('2d'); g.fillStyle = '#e8b57a'; g.fillRect(0, 0, cv.width, cv.height);
    soorten.forEach((so, j) => MK_OUTFIT.lijst.forEach((kl, i) => { const im = ims[(j * 6 + i * 3) % 16], c = mkLosBeeld(mkSkinVan(im, 'mkuki'), im._skinRel, kl, { s: so, w: .8, g: j === 1 ? 1 : 0 }, document.createElement('canvas')); if (c) g.drawImage(c, i * cw - 130, j * ch); }));
    for (let i = 0; i < 12; i++){ const im = leeg[i], c = mkLosBeeld(mkSkinVan(im, 'mkuki'), im._skinRel, MK_OUTFIT.lijst[i % 6], null, document.createElement('canvas')); if (c) g.drawImage(c, (i % 6) * cw - 130, (soorten.length + (i > 5 ? 1 : 0)) * ch); }
    return { mis, url: cv.toDataURL('image/png') };
  });
  fs.writeFileSync(path.join(UIT, 'soorten.png'), Buffer.from(plaat.url.split(',')[1], 'base64'));
  console.log('frames die niet te tekenen zijn:', plaat.mis);
  // in het spel: een level van The Clay City met de speer, en een oud testlevel
  const speel = async (naam, start) => {
    await page.evaluate(start);
    await tot(page, () => running && !laadWacht, 90000); await wacht(1500);
    const beeld = await page.evaluate(() => ({ klem: renKlemAan, n: sets.sp.run.length, speer: spear }));
    await page.keyboard.down('ArrowLeft'); const fr = new Set();
    for (let i = 0; i < 40; i++){ fr.add(await page.evaluate(() => frame)); if (naam === 'spel' && i % 10 === 5) await page.screenshot({ path: path.join(UIT, 'spel_' + (i - 5) / 10 + '.png') }); await wacht(35); }
    if (naam !== 'spel') await page.screenshot({ path: path.join(UIT, naam + '.png') });
    await page.keyboard.up('ArrowLeft'); await wacht(300);
    if (naam === 'spel'){
      await page.screenshot({ path: path.join(UIT, 'spel_stil.png') });
      // zonder speer: dezelfde kant op, een eigen lus van twaalf
      await page.evaluate(() => { spear = false; }); await page.keyboard.down('ArrowLeft'); const lf = new Set();
      for (let i = 0; i < 40; i++){ lf.add(await page.evaluate(() => { spear = false; return frame; })); if (i % 10 === 5) await page.screenshot({ path: path.join(UIT, 'leeg_' + (i - 5) / 10 + '.png') }); await wacht(35); }
      beeld.leeg = await page.evaluate(() => sets.ns.run === REN_KLEM.img.ns) && lf.size; await page.keyboard.up('ArrowLeft');
    }
    beeld.gezien = Math.max(...fr) + 1; console.log(naam + ':', JSON.stringify(beeld)); return beeld;
  };
  const A = await speel('spel', () => { document.getElementById('btnKlei').onclick(); duoKeuze.wapen = 'speer'; kleiCoopStart(0); });
  await page.evaluate(() => { try { kleiCoopStop(); } catch (e){} }); await wacht(800);
  const B = await speel('test', () => { setLevel(1, TEST_LEVELS); beginPlay('medium'); });
  // met de stokken en de fakkel blijft de looplus zoals hij was
  const C = await page.evaluate(() => { const o = [stokAan, vuurAan], was = renKlemAan; renKlemAan = true; renKlemLaad(); const uit = [];
    for (const w of ['stok', 'vuur']){ stokAan = () => w === 'stok'; vuurAan = () => w === 'vuur'; uit.push(renKlemNs()); } stokAan = o[0]; vuurAan = o[1]; renKlemAan = was; return uit; });
  console.log('stokken en fakkel:', JSON.stringify(C));
  const mk = mis404.filter(u => /klem|_ren\.png/.test(u));
  const ok = goed && !plaat.mis && A.klem && A.gezien > 12 && A.leeg > 8 && C.every(x => x === false) && !B.klem && !fouten.length && !mk.length;
  console.log(mk.length ? '404: ' + mk.join(' ') : 'geen 404 van de ren', fouten.length ? '\nfouten:\n  ' + fouten.join('\n  ') : '\ngeen fouten'); console.log(ok ? 'GOED' : 'FOUT');
  await b.close(); s.close(); process.exit(ok ? 0 : 1);
})();
