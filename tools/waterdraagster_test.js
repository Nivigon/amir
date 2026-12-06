// De waterdraagster in The Raid (WD): uit een deur komen, wandelen met de kruik voorin het dorp, schrikken bij een vijand op
// in het dorp (de kruik breekt, de scherven blijven liggen), een huis in rennen, terugkomen als het rustig is, en binnen blijven
// als de poort kapot is. Maakt schermafdrukken (ook naast de dorpeling met de zak, om de lengte te vergelijken) en meldt OK of FOUT.
// node tools/waterdraagster_test.js [uitmap] [--url http://127.0.0.1:8000/]      (standaard /tmp/wd en een eigen server)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), args = process.argv.slice(2);
const URL_ = args.includes('--url') ? args[args.indexOf('--url') + 1] : null;
const UIT = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--url') || '/tmp/wd';
fs.mkdirSync(UIT, { recursive: true });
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
  p.on('response', r => { if (r.status() === 404 && /waterdraagster/.test(r.url())) { fouten++; console.log('404:', r.url()); } });
  const foto = n => p.screenshot({ path: UIT + '/' + n + '.png' });
  const wacht = ms => p.waitForTimeout(ms);
  const d = () => p.evaluate(() => wd && { x: Math.round(wd.x), act: wd.act, anim: wd.anim, fr: wd.fr, mode: wd.mode, a: +wd.a.toFixed(2), sch: wdScherf && Math.round(wdScherf.x) });
  await p.goto((URL_ || 'http://127.0.0.1:' + srv.address().port + '/') + 'amir-king-of-africa.html', { waitUntil: 'domcontentloaded', timeout: 300000 });
  await p.waitForFunction(() => typeof mpSoloOpen === 'function', null, { timeout: 120000 }); await wacht(1500);
  await p.evaluate(() => mpSoloOpen()); await wacht(800);
  await p.evaluate(() => { pvp.inst.kaart = 'raid'; mpStart(); });
  await p.waitForFunction(() => pvp && pvp.coop && running && !laadWacht, null, { timeout: 300000 });
  await p.evaluate(() => { pvp.coop.fase = 'wacht'; pvp.coop.klok = 1e9; godMode = true; const h = document.getElementById('hint'); if (h) h.style.display = 'none'; });
  // Amir volgt haar (rechts van haar, zodat ze in beeld is)
  await p.evaluate(() => { setInterval(() => { if (wd && !window._vast){ world = wd.x + 300; ph = terrainH(world); } }, 30); });
  await p.waitForFunction(() => wd && WD && Object.keys(WD.sets).every(k => wdImgs[k].every(imgReady)) && imgReady(wdImgs.scherven), null, { timeout: 120000 }).catch(() => {});
  meld(await p.evaluate(() => !!wd && Object.keys(WD.sets).every(k => wdImgs[k].every(imgReady))), 'de waterdraagster staat in The Raid, alle frames geladen');
  await p.waitForFunction(() => wd.act === 'uit', null, { timeout: 20000 }).catch(() => {});
  let s = await d(); meld(s.act === 'uit', 'ze komt uit een deur (' + s.x + ')');
  meld(await p.evaluate(() => wdDeuren().some(q => Math.abs(q.x - wd.x) < 2)), 'op de plek van een deur');
  await wacht(250); await foto('uit');
  // wandelen
  const xs = new Set(), acts = new Set();
  for (let i = 0; i < 16; i++){ s = await d(); xs.add(Math.round(s.x / 100)); acts.add(s.act); if (i === 4) await foto('wandel'); await wacht(900); }
  meld(xs.size > 2 && acts.has('loop'), 'ze wandelt (' + [...acts].join(', ') + ')');
  meld(await p.evaluate(() => wd.x <= WD.pad.r + 5 && wd.x >= WD.pad.l - 5), 'binnen het pad voorin het dorp');
  // naast de dorpeling met de zak: even groot? (de hoogte van haar figuur op het scherm tegen die van hem)
  const len = await p.evaluate(() => {
    const maat = (ims, fr) => { const im = ims[fr], c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
      const a = x.getImageData(0, 0, c.width, c.height).data; let t = 1e9, o = 0; for (let y = 0; y < c.height; y++) for (let X = 0; X < c.width; X++) if (a[(y * c.width + X) * 4 + 3] > 100){ if (y < t) t = y; if (y > o) o = y; } return o - t; };
    const k1 = WD.tall / WD.fig, k2 = DRP.tall / DRP.fig;
    return { zij: +(maat(wdImgs.idle, 0) * k1).toFixed(3), hij: +(maat(drpImgs.stil, 0) * k2).toFixed(3) };
  });
  meld(len.zij > 0.9 * len.hij && len.zij < len.hij, 'zij is iets kleiner dan de dorpeling (' + len.zij + ' tegen ' + len.hij + ' Amir)');
  await p.evaluate(() => { window._vast = true; drp.x = wd.x - 260; drp.flip = false; drpDoe('stil', { wacht: 20 }); wdDoe('stil', { wacht: 20 }); world = wd.x + 120; ph = terrainH(world); });
  await wacht(600); await foto('naast_dorpeling'); await p.evaluate(() => { window._vast = false; });
  // gevaar: een vijand op de wal
  await p.evaluate(() => { wd.x = -8400; wdDoe('loop', { doel: -7600 }); });
  await wacht(1200);
  await p.evaluate(() => {
    const oud = raidKnikker; raidKnikker = pl => pl[0];
    try { mpcSpawn({ k: 'chaser' }); } finally { raidKnikker = oud; }
    const o = bandieten[bandieten.length - 1];
    window._b = o; o.x = wd.x + 3 * CHAR_H * nowScale(); o.base = 0; o.frozen = true; window._bx = o.x; window._bh = o.base;   // in het dorp, dichtbij (DRP.zie)
  });
  const vast = setInterval(() => p.evaluate(() => { if (window._b && window._bx != null){ window._b.x = window._bx; window._b.base = window._bh; } }).catch(() => {}), 50);
  await wacht(300); s = await d();
  meld(s.act === 'schrik' && !(await p.evaluate(() => wd.flip)), 'een vijand dichtbij in het dorp: ze schrikt (' + s.act + ')');
  for (const [t, n] of [[700, 'schrik_1'], [900, 'schrik_2'], [700, 'schrik_3'], [800, 'schrik_4']]){ await wacht(t); await foto(n); }
  await p.waitForFunction(() => wd.act === 'vlucht', null, { timeout: 8000 }).catch(() => {});
  s = await d(); meld(s.act === 'vlucht' && s.sch != null, 'ze vlucht, de scherven liggen op ' + s.sch);
  await wacht(700); await foto('over'); await wacht(1500); await foto('ren');
  const deur = await p.evaluate(() => wd.doel);
  await p.waitForFunction(() => wd.act === 'in' || wd.act === 'binnen', null, { timeout: 30000 }).catch(() => {});
  s = await d(); meld(/in|binnen/.test(s.act) && Math.abs(s.x - deur) < 3, 'ze rent de deur in op ' + deur);
  await wacht(150); await foto('in');
  await p.waitForFunction(() => wd.act === 'binnen', null, { timeout: 5000 }).catch(() => {});
  meld((await d()).act === 'binnen', 'ze is binnen');
  await wacht(6000); meld((await d()).act === 'binnen', 'zolang de vijand er staat blijft ze binnen');
  // rustig: ze komt terug, met een nieuwe kruik
  await p.evaluate(() => { window._bx = null; const i = bandieten.indexOf(_b); if (i >= 0) bandieten.splice(i, 1); window._b = null; });
  await p.waitForFunction(() => wd.act === 'uit', null, { timeout: 15000 }).catch(() => {});
  s = await d(); meld(s.act === 'uit' && s.anim === 'idle', 'rustig: ze komt weer naar buiten met een kruik (' + s.x + ')');
  await wacht(2000); await p.evaluate(() => { world = wdScherf.x + 200; window._vast = true; }); await wacht(300); await foto('scherven'); await p.evaluate(() => { window._vast = false; });
  // de poort kapot: ze gaat naar binnen en blijft daar
  await p.evaluate(() => raidPoortZet(0));
  await p.waitForFunction(() => wd.act === 'binnen', null, { timeout: 60000 }).catch(() => {});
  await wacht(7000);
  meld((await d()).act === 'binnen', 'de poort kapot: ze is binnen en blijft binnen');
  clearInterval(vast);
  console.log(fouten ? fouten + ' FOUT' : 'alles OK');
  await b.close(); srv.close(); process.exit(fouten ? 1 : 0);
});
