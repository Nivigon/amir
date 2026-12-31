// De deur aan de binnenkant: loopt de kamers van Kofara, The Raid en Stad 24 langs (winkels met diepte, WINKEL_KAMERS) en kijkt of E bij elke deur naar buiten brengt en of de deur dan opengaat.
// node tools/binnendeur_test.js [map met schermbeelden]      Exitcode 1 bij een misser
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), shots = process.argv[2]; if (shots) fs.mkdirSync(shots, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
let mis = 0; const meld = (ok, t) => { if (!ok) mis++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])), (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': TYPES[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(e ? '' : d); })).listen(0, async () => {
  const b = await chromium.launch(), url = 'http://127.0.0.1:' + srv.address().port;
  for (const kaart of ['dye', 'raid', 'stad24']){
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.setDefaultTimeout(300000);
    p.on('pageerror', e => meld(false, kaart + ': ' + e.message)); p.on('response', r => { if (r.status() === 404) meld(false, '404 ' + r.url()); });
    await p.route(u => !u.href.startsWith(url), r => r.abort());   // nooit een regel naar de echte testlog
    await p.goto(url + '/index.html'); await p.waitForFunction(() => typeof mpSoloOpen === 'function'); await p.waitForTimeout(1200);
    if (kaart === 'stad24') await p.evaluate(() => { const i = STAD_LEVELS.findIndex(l => (l.binnen || []).some(q => q.kamer && (q.kamer.rechts || {}).hof)); setLevel(i, STAD_LEVELS); beginPlay(); });
    else { await p.evaluate(k => { mpSoloOpen(); mpWijzig(() => { pvp.inst.modus = 'coop'; pvp.inst.kaart = k; }); mpStart(); }, kaart); await p.waitForFunction(() => pvp && pvp.coop); }
    await p.waitForFunction(() => running && !laadWacht && binnenImgs !== undefined); await p.waitForTimeout(1500);
    const kamers = await p.evaluate(() => { setInterval(() => { invuln = 9; lives = 3; if (pvp && pvp.coop) for (const q of MPC_LIJSTEN) q.l().length = 0; }, 30);
      return level.binnen.map((q, i) => ({ i, x: q.kamer && q.kamer.rechts ? kivDeur(q).x : NaN, wie: q.shani ? 'Bibi Shani' : 'Duka' })).filter(q => Number.isFinite(q.x)); });
    meld(kamers.length === 2, kaart + ': ' + kamers.length + ' kamers met een uitgang');
    for (const k of kamers){
      const n = await p.evaluate(async k => { const wacht = s => new Promise(o => setTimeout(o, s * 1000));
        if (k.wie === 'Bibi Shani'){ shaniHostStap = () => {}; shaniVijand = () => false; if (pvp){ shaniZetNu('huis'); for (let i = 0; i < 30 && !shaniHuisOpen(); i++) await wacht(0.3); } }
        world = k.x - 70; ph = 0; await wacht(1.5); const e = binnenEBij(); return e && e.soort === 'uit' && kwNu.deur > 0.8 ? 1 : 0; }, k);
      meld(n > 0, kaart + ', ' + k.wie + ': E bij de deur is naar buiten, en de deur staat open');
      if (shots) await p.screenshot({ path: path.join(shots, kaart + '_' + k.wie.split(' ').pop() + '.png') });
    }
    await p.close();
  }
  await b.close(); srv.close(); process.exit(mis ? 1 : 0);
});
