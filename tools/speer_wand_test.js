// De speer in de wand van het huis van het dorpshoofd (The Raid, Co-op solo): hij mag nooit onbereikbaar op of achter het
// huis belanden. Gooit van dichtbij en van ver, met en zonder speer op de rug, door een vermomde spion heen, twee achter
// elkaar, en pakt een andere speer terwijl de eigen in de wand zit. Meldt OK of FOUT.
// node tools/speer_wand_test.js
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp',
               '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.css': 'text/css' };
let fouten = 0;
const meld = (ok, t) => { if (!ok) fouten++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => meld(false, 'fout in de pagina: ' + e.message));
  try {
    await p.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html');
    await p.waitForFunction(() => typeof mpSoloOpen === 'function'); await p.waitForTimeout(1500);
    await p.evaluate(() => mpSoloOpen()); await p.waitForTimeout(800);
    await p.evaluate(() => { pvp.inst.kaart = 'raid'; mpStart(); });
    await p.waitForFunction(() => pvp && pvp.coop && running && !laadWacht, null, { timeout: 120000 });
    await p.evaluate(() => { pvp.coop.fase = 'wacht'; pvp.coop.klok = 1e9; godMode = true; });
    const proef = o => p.evaluate(async o => {
      const rust = ms => new Promise(r => setTimeout(r, ms)), hx = raidPoortX(raidHuis());
      const gooi = () => { thr = { frame: THR_LOOSE, t: 0, gone: false, dir: -1 }; looseSpear(); thr = null; };
      thr = null; jav = null; jav2 = null; javLost = 0; losseSperen.length = 0; rugSperen.length = 0; rugTrekT = 0; jasusis.length = 0;
      world = hx + o.afst; ph = 0; facing = -1; await rust(500);
      spear = true; spearFound = true; speerBlauw = false; spearX = null; spearH = null; setSpearLabel();
      for (let i = 0; i < o.rug; i++) rugSperen.push({ blauw: false });
      if (o.spion){ jasLaad(true); const m = makeJasusi(hx + 150, 1, true); m.base = 0; jasusis.push(m); }
      world = hx + o.afst; facing = -1; gooi();
      if (o.twee){ await rust(1200); gooi(); }
      if (o.pak){ await rust(900); losseSperen.push({ x: world, h: 0, zij: 1, soort: 'eigen', blauw: false, wiebel: 0 }); losTrek(); }
      await rust(6500);                              // JAV.muurT en de val
      const l = losseSperen.map(q => ({ x: Math.round(q.x - hx), h: Math.round(q.h) }));
      if (spearX !== null) l.push({ x: Math.round(spearX - hx), h: Math.round(spearH || 0) });
      // ernaast staan en E: is hij te pakken?
      let gepakt = 0; const n = l.length;
      for (let i = 0; i < n; i++){ rugSperen.length = 0; world = hx + l[i].x + 60; ph = 0; await rust(150);
        const los = losseSperen.length, had = spearX !== null; toggleSpear(); if (losseSperen.length < los || (had && spearX === null)) gepakt++; }
      return { l, gepakt };
    }, o);
    for (const [naam, o, n] of [
      ['ver weg, een speer op de rug', { afst: 900, rug: 1 }, 1], ['ver weg, lege rug', { afst: 900, rug: 0 }, 1],
      ['halverwege, een speer op de rug', { afst: 500, rug: 1 }, 1], ['vlakbij, een speer op de rug', { afst: 90, rug: 1 }, 1],
      ['door een vermomde spion heen', { afst: 900, rug: 1, spion: true }, 1], ['twee achter elkaar', { afst: 900, rug: 1, twee: true }, 2],
      ['een andere gepakt terwijl hij in de wand zit', { afst: 900, rug: 0, pak: true }, 1] ]){
      const r = await proef(o);
      meld(r.l.length === n && r.l.every(q => q.x > 0 && q.h < 60) && r.gepakt === n, naam + ': ' + JSON.stringify(r));
    }
  } catch (e){ meld(false, e.message); }
  await b.close(); srv.close(); console.log(fouten ? fouten + ' FOUT' : 'alles goed'); process.exit(fouten ? 1 : 0);
});
