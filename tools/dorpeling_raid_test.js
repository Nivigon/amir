// De dorpeling met de zak in The Raid (DRP): wandelen, de zak neerzetten en ophalen, de verte in kijken op de kijkplekken,
// weglopen als er een vijand op de wal staat, doorlopen tot het eind als er een binnen is, terugkomen als het weer rustig
// is, en weg als de poort kapot is. Maakt schermafdrukken en meldt OK of FOUT.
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
  await wacht(1500);
  meld(await p.evaluate(() => !!drp && DRP.sets && Object.keys(DRP.sets).every(k => drpImgs[k].every(imgReady)) && imgReady(drpImgs.zak)), 'de dorpeling staat in The Raid, alle frames geladen');
  // wandelen
  const xs = new Set(), acts = new Set();
  for (let i = 0; i < 20; i++){ const s = await d(); xs.add(Math.round(s.x / 100)); acts.add(s.act); if (i === 6) await foto('wandel'); await wacht(1000); }
  meld(xs.size > 2 || acts.size > 2, 'hij wandelt (' + [...acts].join(', ') + ')');
  meld(await p.evaluate(() => drp.x <= DRP.pad.r + 5 && drp.x >= DRP.pad.l - 5), 'binnen het pad van het dorp');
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
  // gevaar: een bandiet op de wal
  await p.evaluate(() => { drp.x = -7600; drpDoe('stil', { wacht: 3 }); });
  await p.evaluate(() => {
    const oud = raidKnikker; raidKnikker = pl => pl[0];
    try { mpcSpawn({ k: 'chaser' }); } finally { raidKnikker = oud; }
    const o = bandieten[bandieten.length - 1], w = raidWal(), S = RAID.stuk.wal, lr = raidLR(w, S, 0, S.w, nowScale());
    window._b = o; window._wl = lr; o.x = (lr.l + lr.r) / 2; o.base = CHAR_H * 1.6; o.frozen = true;
  });
  const vast = setInterval(() => p.evaluate(() => { if (window._b && window._bx != null){ window._b.x = window._bx; window._b.base = window._bh; } }).catch(() => {}), 50);
  await p.evaluate(() => { window._bx = _b.x; window._bh = _b.base; });
  await wacht(1500);
  let s = await d(); meld(s.mode === 'wijk' && s.act === 'loop', 'een vijand op de wal: hij loopt weg (' + s.mode + ', ' + s.act + ')');
  await p.waitForFunction(() => drp.act === 'stil' && Math.abs(drp.x - DRP.veilig) < 10, null, { timeout: 60000 }).catch(() => {});
  s = await d(); meld(s.act === 'stil' && s.mode === 'wijk', 'hij wacht bij veilig (' + s.x + ')');
  // binnen de muur
  await p.evaluate(() => { window._bx = _wl.l - 300; window._bh = 0; });
  await wacht(1000); s = await d();
  meld(s.mode === 'vlucht', 'een vijand binnen: hij loopt door tot het eind (' + s.mode + ')');
  await p.waitForFunction(() => drp.mode === 'weg', null, { timeout: 80000 }).catch(() => {});
  meld((await d()).mode === 'weg', 'aan het eind is hij weg');
  // weer rustig: de vijand weg
  await p.evaluate(() => { window._bx = null; const i = bandieten.indexOf(_b); if (i >= 0) bandieten.splice(i, 1); window._b = null; });
  await wacht(1500); s = await d();
  meld(s.mode === 'terug' && s.a >= 0, 'niemand meer: hij komt terug (' + s.mode + ')');
  await p.waitForFunction(() => drp.mode === 'rust', null, { timeout: 80000 }).catch(() => {});
  meld((await d()).mode === 'rust', 'terug in het dorp');
  // de poort kapot: weg, en hij blijft weg
  await p.evaluate(() => raidPoortZet(0));
  await p.waitForFunction(() => drp.mode === 'weg', null, { timeout: 80000 }).catch(() => {});
  await wacht(2000);
  meld((await d()).mode === 'weg', 'de poort kapot: hij is weg en blijft weg');
  clearInterval(vast);
  console.log(fouten ? fouten + ' FOUT' : 'alles OK');
  await b.close(); srv.close(); process.exit(fouten ? 1 : 0);
});
