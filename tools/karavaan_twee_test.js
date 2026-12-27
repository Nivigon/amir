// Konvooien van HEIST.vier (ook met twee karren) in The Heist, solo gestart, 1536 x 864: bij de stop, onderweg en na het
// alarm. Per konvooi een brede plaat per moment (drie schermen naast elkaar geplakt), en een controle in het spel zelf: de
// karren raken elkaar niet, geen mens staat op een trekker, iedereen staat op de straat, beide dissels vallen.
//   node tools/karavaan_twee_test.js [uitmap] [ids, bijvoorbeeld v4a,v4b]      zonder ids: de eerste met de kleine voor en achter
//   node tools/karavaan_twee_test.js map v10a,v10b 9      met negen extra leden, zoals na niveau 10
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), UIT = process.argv[2] || '/tmp/karavaan_twee';
fs.mkdirSync(UIT, { recursive: true });
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1536, height: 864 } });
  let fouten = 0;
  const fout = t => { fouten++; console.log('FOUT ' + t); };
  p.on('pageerror', e => fout('pageerror: ' + e.message));
  await p.addInitScript(() => { try { localStorage.setItem('amir.chromebook', '1'); } catch (e) {} });
  await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html', { waitUntil: 'domcontentloaded', timeout: 300000 });
  await p.waitForFunction(() => typeof mpSoloOpen === 'function' && typeof HEIST !== 'undefined', null, { timeout: 120000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => { mpSoloOpen(); mpWijzig(() => { pvp.inst.modus = 'coop'; pvp.inst.kaart = 'heist'; }); });
  await p.waitForTimeout(500); await p.evaluate(() => mpStart());
  await p.waitForFunction(() => running && !laadWacht && pvp && pvp.coop, null, { timeout: 240000 });
  const ids = process.argv[3] ? process.argv[3].split(',')
    : await p.evaluate(() => [HEIST.vier.find(q => q.kar2 && q.kar2.plek > 0).id, HEIST.vier.find(q => q.kar2 && q.kar2.plek < 0).id]);
  await p.evaluate(() => { godMode = true; window.__cam = null; const oud = stadTrapCamX; stadTrapCamX = () => window.__cam != null ? window.__cam : oud(); kvCamX = () => null; exeAmirWeg = () => true; });
  // drie schermen naast elkaar: de camera langs de stoet, het spel staat er intussen stil bij (dt loopt, de formatie niet)
  const extra = Number(process.argv[4]) || 0;
  await p.evaluate(x => { if (x) heistNiveau = r => ({ d: 10 + x, n: 10, extra: x }); }, extra);
  const plaat = async naam => {
    const st = await p.evaluate(() => ({ m: kvMiddenX(), b: W / viewZoom() })), stukken = [];
    for (const i of [-1, 0, 1]){
      await p.evaluate(x => { window.__cam = x; }, st.m + i * st.b * 0.8);
      await p.waitForTimeout(1100);
      stukken.push((await p.screenshot({ type: 'jpeg', quality: 88 })).toString('base64'));
    }
    const q = await b.newPage({ viewport: { width: 1536 * 2.6 | 0, height: 560 } });
    await q.setContent('<body style="margin:0;background:#000">' + stukken.map((s, i) => '<div style="position:absolute;left:' + i * 1536 * 0.8 + 'px;top:0;width:1536px;height:560px;overflow:hidden"><img style="position:absolute;top:-304px" src="data:image/jpeg;base64,' + s + '"></div>').join('') + '</body>');
    await q.waitForTimeout(300); await q.screenshot({ path: path.join(UIT, naam + (extra ? '_extra' + extra : '') + '.png') }); await q.close();
  };
  for (const id of ids){
    await p.evaluate(id => { window.__cam = null; for (const q of MPC_LIJSTEN) mpcZet(q, []); heistTrek = () => heistPuzzel(id); pvp.coop.fase = 'wacht'; pvp.coop.klok = 0.1; pvp.coop.wc = null; }, id);
    await p.waitForFunction(id => pvp.coop.heist && pvp.coop.heist.id === id && kv && kv.fase === 'wacht', id, { timeout: 20000 });
    await p.evaluate(() => { clearInterval(window.__h); window.__h = setInterval(() => { world = -1100; ph = 771; }, 20); });
    await p.waitForFunction(() => kv.fase === 'rij' && kv.x > kv.stop - 700, null, { timeout: 60000 });
    await p.evaluate(() => { window.__cam = kvMiddenX() + 200; }); await p.waitForTimeout(900);
    await p.screenshot({ path: path.join(UIT, id + '_rijdt.png') });
    await p.waitForFunction(() => kv.fase === 'staat', null, { timeout: 60000 }); await p.waitForTimeout(400);
    const st = await p.evaluate(() => {
      const A = kvAw(), T = kv.twee, P = heistPuzzel(pvp.coop.heist.id), fout = [];
      if (!!T !== !!P.kar2) fout.push('de tweede kar');
      if (kv.leden.length !== heistLeden(P).length + heistExtraVier(P, pvp.coop.heist.extra).length) fout.push('leden ' + kv.leden.length + ' van ' + heistLeden(P).length);
      for (const [n, K] of [['grote', kv], ['kleine', T]]) if (K){
        const px = m => (m.x - K.x) * kv.dir / A;
        if (kv.leden.some(m => !m.kvTrek && px(m) > K.kar.trek[0] - 0.3 && px(m) < K.kar.voor - 0.1)) fout.push('iemand loopt op de trekkers van de ' + n);
      }
      if (T && Math.abs(T.x - kv.x) / A < (T.plek > 0 ? kv.kar.voor - T.kar.achter : T.kar.voor - kv.kar.achter)) fout.push('de karren overlappen');
      if (kv.leden.some(m => m.x < endWall() || m.x > 150)) fout.push('buiten de straat');
      return { kar: kv.karSoort, x: Math.round(kv.x), twee: T && Math.round(T.x), leden: kv.leden.length, van: Math.round(Math.min(...kv.leden.map(m => m.x))), tot: Math.round(Math.max(...kv.leden.map(m => m.x))), fout };
    });
    console.log(id, JSON.stringify(st)); for (const f of st.fout) fout(id + ': ' + f);
    await plaat(id + '_staat');
    await p.evaluate(() => { window.__cam = kvMiddenX(); kvAlarm(); }); await p.waitForTimeout(450);
    await p.screenshot({ path: path.join(UIT, id + '_alarm.png') });
    await p.waitForTimeout(1200);
    const na = await p.evaluate(() => { const uit = []; kvPer(() => uit.push(kv.dissel.plof && kv.zakken.every(z => z.st !== 'op'))); return uit; });
    if (!na.every(Boolean)) fout(id + ': na het alarm liggen dissel en zakken niet op de grond (' + na + ')');
    if (await p.evaluate(() => mpcLevend().n) > 30) fout(id + ': meer dan 30 tegelijk');
  }
  console.log(fouten ? fouten + ' FOUT' : 'OK');
  await b.close(); srv.close(); process.exit(fouten ? 1 : 0);
});
