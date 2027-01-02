// De kamers vooraf klaar (KMV in index.html, "De kamers vooraf klaar" in notities/kamers.md): in solo Co-op staat alles wat de winkels tekenen klaar
// voor je binnenkomt, er wordt binnen niets meer gemaakt, en het eerste beeld bij Duka hapert niet, ook niet als de browser zijn plaatjes vergeten is.
//   node tools/kamer_klaar_test.js [--kaart dye|ishmul|raid]      Exitcode 1 bij een misser
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), args = process.argv.slice(2), i = args.indexOf('--kaart'), kaart = i >= 0 ? args[i + 1] : 'dye';
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])), (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': TYPE[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(d || ''); }));
srv.listen(0, '127.0.0.1', async () => {
  const br = await chromium.launch(), p = await br.newPage({ viewport: { width: 1536, height: 702 } }); let fout = 0;
  const zeg = (goed, naam, info) => { console.log((goed ? 'OK    ' : 'FOUT  ') + naam + (info === undefined ? '' : '  ' + JSON.stringify(info))); if (!goed) fout++; };
  p.on('pageerror', e => zeg(false, 'fout in de pagina: ' + e.message));
  await p.addInitScript(() => Object.defineProperty(navigator, 'deviceMemory', { get: () => 4 }));   // zoals op de computer van Tom (DOEK_CPU)
  await p.route(u => !u.href.startsWith('http://127.0.0.1'), r => r.abort());   // nooit een regel naar de echte testlog
  const open = () => p.waitForFunction(() => typeof mpSoloOpen === 'function', null, { timeout: 120000 });
  await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html', { waitUntil: 'domcontentloaded' }); await open(); await p.evaluate(() => tlogZet(TLOG.rolKey, 'designer'));
  await p.reload({ waitUntil: 'domcontentloaded' }); await open(); await p.waitForTimeout(1200);
  await p.evaluate(() => mpSoloOpen()); await p.waitForTimeout(400); await p.evaluate(k => mpWijzig(() => { pvp.inst.modus = 'coop'; pvp.inst.kaart = k; }), kaart); await p.evaluate(() => mpStart());
  await p.waitForFunction(() => pvp && pvp.coop && running && !laadWacht, null, { timeout: 180000 }); await p.evaluate(() => { setInterval(() => { invuln = 99; }, 200); });
  const klaar = await p.waitForFunction(() => KMV.level === level && KMV.doeken.length && !KMV.rij.length, null, { timeout: 30000 }).then(() => true, () => false);
  zeg(klaar, 'alles staat klaar voor de eerste winkel', await p.evaluate(() => ({ nog: KMV.rij.length, doeken: KMV.doeken.length, mb: Math.round(KMV.doeken.reduce((a, c) => a + lagMaat(c), 0)) })));
  for (const ronde of [3, 6]){
    await p.evaluate(() => {                         // genoeg andere plaatjes tekenen dat de browser die van de winkel vergeet
      const c = document.createElement('canvas'); c.width = c.height = 32; const q = c.getContext('2d', { willReadFrequently: true }); let mb = 0;
      for (const w of LAGM.platen){ const im = w.deref(); if (!im || !im.complete || !im.naturalWidth || /kamer/.test(im.src)) continue; q.drawImage(im, 0, 0, 32, 32); q.getImageData(0, 0, 1, 1); if ((mb += lagMaat(im)) > 500) break; }
    });
    await p.evaluate(r => { pvp.coop.ronde = r; pvp.coop.fase = 'naarWinkel'; pvp.coop.klok = 0.1; }, ronde); await p.waitForTimeout(3500);
    for (const wie of ['winkel', 'shani']){
      const u = await p.evaluate(async wie => {
        const tel = () => [...KMV.verzamel.map(n => kamerImgs[n] && kamerImgs[n]._kmv ? kamerImgs[n]._kmv.size : 0), Object.keys(kmvPlaten).length].reduce((a, b) => a + b), b = level.binnen.find(b => b.kamer && b[wie]), n0 = tel(), rauw = new Set(), d0 = ctx.drawImage;
        ctx.drawImage = function(im){ if (im instanceof HTMLImageElement && /design\/kamer\//.test(im.src)) rauw.add(im.src.split('/').pop()); return d0.apply(this, arguments); };
        world = b.r - 300; ph = 0; onGround = true; camVorig = null; const fr = []; let l = performance.now(), in_ = 0;
        for (let i = 0; i < 4; i++){ await new Promise(o => requestAnimationFrame(o)); const t = performance.now(); fr.push(Math.round(t - l)); l = t; if (binnenBij(world) === b) in_++; }
        ctx.drawImage = d0; return { fr, in_, nieuw: tel() - n0, rauw: [...rauw] };
      }, wie);
      zeg(u.in_ > 0 && u.nieuw === 0 && !u.rauw.length, 'na ronde ' + ronde + ', ' + wie + ': binnen wordt niets meer gemaakt en niets uit een plaatje getekend', u);
      zeg(Math.max(...u.fr) < 250, 'na ronde ' + ronde + ', ' + wie + ': het eerste beeld hapert niet (onder 250 ms zonder videokaart)', u.fr);
      await p.evaluate(() => { stadTrapFade = null; world = -900; ph = 0; onGround = true; }); await p.waitForTimeout(500);
    }
    await p.evaluate(() => mpcWinkelUit()); await p.waitForTimeout(1200);
  }
  await br.close(); srv.close(); process.exitCode = fout ? 1 : 0; setTimeout(() => process.exit(), 200);
});
