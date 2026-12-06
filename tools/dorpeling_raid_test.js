// De dorpeling met de zak in The Raid (DRP): uit een deur komen bij de start, wandelen, de zak neerzetten en ophalen, de
// verte in kijken op de kijkplekken; schrikken en naar de deur van het dorpshoofd rennen als er een vijand dichtbij is (met
// en zonder zak), binnen blijven zolang er een in het dorp is, weer uit een deur komen als het rustig is, en binnen blijven
// als de poort kapot is. Maakt schermafdrukken en meldt OK of FOUT.
// node tools/dorpeling_raid_test.js [uitmap]          (standaard /tmp/drp)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), UIT = process.argv[2] || '/tmp/drp';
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
  p.on('response', r => { if (r.status() === 404) console.log('404:', r.url()); });
  const foto = n => p.screenshot({ path: UIT + '/' + n + '.png' });
  const wacht = ms => p.waitForTimeout(ms);
  const d = () => p.evaluate(() => drp && { x: Math.round(drp.x), act: drp.act, anim: drp.anim, mode: drp.mode, zak: drp.zak && Math.round(drp.zak.x), a: drp.a });
  await p.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html');
  await p.waitForFunction(() => typeof mpSoloOpen === 'function'); await wacht(1500);
  await p.evaluate(() => mpSoloOpen()); await wacht(800);
  await p.evaluate(() => { pvp.inst.kaart = 'raid'; mpStart(); });
  await p.waitForFunction(() => pvp && pvp.coop && running && !laadWacht, null, { timeout: 120000 });
  await p.evaluate(() => { pvp.coop.fase = 'wacht'; pvp.coop.klok = 1e9; godMode = true; const h = document.getElementById('hint'); if (h) h.style.display = 'none'; });
  // Amir volgt hem, zodat hij in beeld is
  await p.evaluate(() => { setInterval(() => { if (drp && !window._vast){ world = drp.x + 260; ph = terrainH(world); } }, 30); });
  meld(await p.evaluate(() => !!drp), 'de dorpeling is er');
  await p.waitForFunction(() => drp && drp.mode !== 'binnen', null, { timeout: 20000 }).catch(() => {});
  meld(await p.evaluate(() => drp.mode === 'uit' || drp.mode === 'rust'), 'hij komt uit een deur (' + (await d()).x + ')');
  await wacht(1500);
  meld(await p.evaluate(() => !!drp && DRP.sets && Object.keys(DRP.sets).every(k => drpImgs[k].every(imgReady)) && imgReady(drpImgs.zak)), 'de dorpeling staat in The Raid, alle frames geladen');
  // wandelen
  const xs = new Set(), acts = new Set();
  for (let i = 0; i < 20; i++){ const s = await d(); xs.add(Math.round(s.x / 100)); acts.add(s.act); if (i === 6) await foto('wandel'); await wacht(1000); }
  meld(xs.size > 2 || acts.size > 2, 'hij wandelt (' + [...acts].join(', ') + ')');
  meld(await p.evaluate(() => (drp.x <= DRP.pad.r + 5 && drp.x >= DRP.pad.l - 5) || (drp.act === 'loop' && drp.doel <= DRP.pad.r && drp.doel >= DRP.pad.l)),
       'binnen het pad van het dorp, of op weg erheen (' + (await d()).x + ')');
  // de zak neer en weer op
  await p.evaluate(() => { drp.x = -8000; drp.zak = null; drp.mode = 'rust'; drp.naKijk = false; drpDoe('neer'); });   // een zak die al lag eerst weg
  await wacht(2600); await foto('neer');
  await p.waitForFunction(() => drp.zak && drp.act !== 'neer', null, { timeout: 10000 });
  meld(true, 'de zak ligt op de grond');
  await wacht(1500); await foto('weg_van_zak');
  meld(await p.evaluate(() => drp.act === 'loop' && drp.anim.startsWith('loopz')), 'hij loopt weg zonder zak');
  await p.waitForFunction(() => drp.act === 'op', null, { timeout: 40000 }).catch(() => {});
  meld(await p.evaluate(() => drp.act === 'op' && Math.abs(drp.x - drpOpPlek()) < 3 && !drp.flip === !drp.zak.flip), 'hij haalt zijn zak op, van de goede kant');
  await wacht(1800); await foto('op');
  await p.waitForFunction(() => !drp.zak, null, { timeout: 10000 }).catch(() => {});
  meld(await p.evaluate(() => !drp.zak), 'de zak is weer in zijn hand');
  // de verte in kijken op elke kijkplek, de camera op hem
  for (const [i, x] of (await p.evaluate(() => DRP.kijk)).entries()){
    await p.evaluate(x => { window._vast = true; drp.x = x; drp.flip = false; drpDoe('draai'); world = x + 40; ph = terrainH(world); facing = -1; }, x);
    await wacht(4200); await foto('kijk_' + i);
    meld(await p.evaluate(() => drp.anim === 'draai'), 'kijkplek ' + x + ': hij tuurt de verte in');
  }
  await p.evaluate(() => { window._vast = false; });
  // gevaar: een bandiet in het dorp, dichtbij (de vijand staat vast, hij volgt de bandiet niet)
  await p.evaluate(() => { drp.x = -8400; drp.zak = null; drp.mode = 'rust'; drpDoe('stil', { wacht: 30 }); });
  await p.evaluate(() => {
    const oud = raidKnikker; raidKnikker = pl => pl[0];
    try { mpcSpawn({ k: 'chaser' }); } finally { raidKnikker = oud; }
    const o = bandieten[bandieten.length - 1], w = raidWal(), S = RAID.stuk.wal, lr = raidLR(w, S, 0, S.w, nowScale());
    window._b = o; window._wl = lr; o.frozen = true;
  });
  const vast = setInterval(() => p.evaluate(() => { if (window._b && window._bx != null){ window._b.x = window._bx; window._b.base = window._bh; } }).catch(() => {}), 50);
  // eerst ver weg in het dorp (buiten DRP.zie): hij blijft
  await p.evaluate(() => { window._bx = drp.x + (DRP.zie + 2) * CHAR_H * nowScale(); window._bh = 0; if (window._bx > _wl.l) window._bx = _wl.l - 20; });
  await wacht(1200); let s = await d();
  meld(s.mode === 'rust', 'een vijand verder weg in het dorp: hij blijft (' + s.mode + ', ' + Math.round(await p.evaluate(() => (_bx - drp.x) / CHAR_H / nowScale())) + ' Amir)');
  // dichtbij: schrikken, met zak (en zijn gasp)
  await p.evaluate(() => { window._gasp = 0; const oud = drpGasp; drpGasp = () => { _gasp++; oud(); }; });
  await p.evaluate(() => { window._bx = drp.x + 3 * CHAR_H * nowScale(); });
  await wacht(400); s = await d();
  meld(s.act === 'schrik' && s.anim === 'schrik' && s.mode === 'vlucht', 'dichtbij: hij schrikt, met zak (' + s.act + ', ' + s.anim + ')');
  meld(await p.evaluate(() => _gasp === 1 && drpGaspSnd && !drpGaspSnd._weg && drpGaspSnd.readyState >= 2), 'zijn gasp speelt, een keer (' + await p.evaluate(() => _gasp) + ')');
  await wacht(500); await foto('schrik_zak');
  await p.waitForFunction(() => drp.anim === 'ren', null, { timeout: 15000 }).catch(() => {});
  await wacht(300); await foto('ren_zak');
  meld((await d()).anim === 'ren', 'hij rent met zijn zak');
  await p.waitForFunction(() => drp.mode === 'binnen', null, { timeout: 60000 }).catch(() => {});
  s = await d();
  meld(s.mode === 'binnen' && Math.abs(s.x - await p.evaluate(() => drpHuisDeur())) < 3, 'hij is naar binnen bij de deur van het dorpshoofd (' + s.x + ')');
  // zolang er een in het dorp is blijft hij binnen
  await wacht(1000 * 10);
  meld((await d()).mode === 'binnen', 'een vijand in het dorp: hij blijft binnen');
  // rustig: de vijand weg, na DRP.rust s uit een deur
  await p.evaluate(() => { window._bx = null; const i = bandieten.indexOf(_b); if (i >= 0) bandieten.splice(i, 1); window._b = null; });
  await p.waitForFunction(() => drp.mode !== 'binnen', null, { timeout: 20000 }).catch(() => {});
  s = await d();
  const deuren = await p.evaluate(() => drpDeuren().map(Math.round));
  meld(s.mode !== 'binnen' && deuren.some(x => Math.abs(x - s.x) < 3), 'rustig: hij komt uit een deur (' + s.x + ', deuren ' + deuren.join(' ') + ')');
  await wacht(300); await foto('uit_deur');
  // zonder zak: de zak ligt, hij schrikt zonder zak en de zak blijft liggen
  await p.evaluate(() => { drp.x = -8600; drp.zak = { x: -8500, flip: false }; drp.zakWeg = 3; drp.mode = 'rust'; drpDoe('stil', { wacht: 30 });
    mpcSpawn({ k: 'chaser' }); const o = bandieten[bandieten.length - 1]; window._b = o; o.frozen = true; window._bh = 0; window._bx = drp.x - 3 * CHAR_H * nowScale(); });
  await wacht(400); s = await d();
  meld(s.anim === 'schrikz', 'zonder zak: hij schrikt zonder zak (' + s.anim + ')');
  await p.waitForFunction(() => drp.anim === 'renz', null, { timeout: 15000 }).catch(() => {});
  await wacht(300); await foto('ren_zonder_zak');
  meld((await d()).anim === 'renz' && (await d()).zak === -8500, 'hij rent zonder zak, de zak blijft liggen');
  await p.evaluate(() => { window._bx = null; const i = bandieten.indexOf(_b); if (i >= 0) bandieten.splice(i, 1); window._b = null; });
  await p.waitForFunction(() => drp.mode === 'binnen', null, { timeout: 60000 }).catch(() => {});
  // de poort kapot: hij blijft binnen
  await p.evaluate(() => raidPoortZet(0));
  await wacht(1000 * 12);
  meld((await d()).mode === 'binnen', 'de poort kapot: hij blijft binnen');
  clearInterval(vast);
  console.log(fouten ? fouten + ' FOUT' : 'alles OK');
  await b.close(); srv.close(); process.exit(fouten ? 1 : 0);
});
