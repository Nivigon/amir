// De landing van de schildbandiet (schbLand): mist zijn speer Amir, dan blijft Amir staan, ook midden in zijn eigen steek;
// raakt hij, dan vliegt Amir terug. Vaste tijdstap, Amir op verschillende afstanden. node tools/schild_landing_test.js
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
let mis = 0; const meld = (ok, t) => { if (!ok) mis++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); fs.readFile(path.join(ROOT, u), (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': TYPE[path.extname(u)] || 'application/octet-stream' }); r.end(d); }); }).listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => meld(false, 'pagina: ' + e.message));
  try {
    await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
    await p.waitForFunction(() => typeof setLevel === 'function' && typeof TEST_74 !== 'undefined');
    await p.evaluate(() => {
      const lv = JSON.parse(JSON.stringify(TEST_74));
      for (const k of ['stokken', 'geenSpeer', 'sneak', 'stokKeuze', 'onstKeuze', 'grondklap']) delete lv[k];
      Object.assign(lv, { wapenKeuze: false, speerInHand: true, tips: [], spawns: [{ x: -900, k: 'schildman' }] });
      setLevel(0, [lv]); beginPlay('medium');
    });
    await p.waitForFunction(() => running && !laadWacht && schildmannen.length && shoveKlaar(), null, { timeout: 90000 });
    const R = await p.evaluate(() => {
      cancelAnimationFrame(lusId); window.requestAnimationFrame = () => 1; let K = performance.now(); performance.now = () => K; last = K;
      spear = spearFound = true; const s = schildmannen[0], A = CHAR_H * nowScale(), uit = [];
      for (const d of [0.62, 1.3, 1.6, 1.9]) for (const steek of [false, true]){
        lives = 5; invuln = 0; hurt = 0; knock = 0; atkFrame = -1; atkCooldown = 0; facing = -1;
        const x0 = world; Object.assign(s, { state: 'strike', frame: 15, acc: 0, geraaktAmir: false, landed: false, af: null, face: 1, inv: 0, schild: 3, base: ph, x: x0 - d * A, leapVan: x0 - d * A - 200, leapDoel: x0 - d * A });
        if (steek) startAttack();
        const l0 = lives; for (let i = 0; i < 40; i++){ K += 1000 / 60; loop(K); }
        uit.push({ d, steek, geland: s.landed, geraakt: lives < l0, weg: +(Math.abs(world - x0) / A).toFixed(2) }); world = x0;
      }
      return uit;
    });
    for (const q of R) meld(q.geland && q.geraakt === (q.d < 1) && (q.geraakt ? q.weg > 0.3 : q.weg < 0.02),
      `${q.d} Amir${q.steek ? ', in een steek' : ''}: ${q.geraakt ? 'geraakt' : 'mis'}, Amir schuift ${q.weg} Amir`);
  } catch (e){ meld(false, e.message); }
  await b.close(); srv.close(); console.log(mis ? mis + ' FOUT' : 'alles OK'); process.exit(mis ? 1 : 0);
});
