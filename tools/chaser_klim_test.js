// De chaser die in de straten achter Amir aan klimt (BAN_OP, stadDunBij): over de tafel en het dak van een kraam naar de galerij, en weer eraf.
// Het spel staat op pauze en de chaser loopt in vaste stapjes van 1/60 s, dus elke proef duurt een oogwenk.
//   node tools/chaser_klim_test.js [uitmap]      Exitcode 1 bij een misser
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), UIT = process.argv[2];
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
let mis = 0; const meld = (ok, t, i) => { if (!ok) mis++; console.log((ok ? 'OK   ' : 'FOUT ') + t + (i === undefined ? '' : '  ' + JSON.stringify(i))); };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(e ? '' : d); }); }).listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1366, height: 768 } });
  p.on('pageerror', e => meld(false, 'fout in de pagina: ' + e.message)); p.on('response', r => { if (r.status() === 404) meld(false, '404 ' + r.url()); });
  await p.route('**/script.google.com/**', r => r.abort());
  await p.addInitScript(() => { localStorage['amir.tester'] = 'proef'; localStorage['amir.rol'] = 'tester'; });
  await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html', { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => typeof wijkBegin === 'function' && document.readyState === 'complete');
  await p.evaluate(() => { wijkS = wijkNieuw(2); wijkBegin(2, true); });
  await p.waitForFunction(() => { const k = document.getElementById('laadstart'); return laadWacht && k.classList.contains('klaar') && !k.disabled; }, null, { timeout: 120000 });
  await p.evaluate(() => document.getElementById('laadstart').click()); await p.waitForFunction(() => running && !laadWacht, null, { timeout: 60000 });
  await p.evaluate(() => banLaadChaser()); await p.waitForTimeout(800);
  const R = await p.evaluate(() => {
    paused = true; const uit = {};
    // van (x, h) naar Amir op (ax, ah): waar komt hij, en hoeveel stapjes duurt het tot hij uithaalt op zijn hoogte
    const proef = (naam, van, amir, sec = 9, soort = 'as') => {
      for (const l of [bandieten, scorps, snakes, hyenas, zweepmannen]) l.length = 0;
      world = amir[0]; ph = amir[1]; onGround = true; const o = makeBandiet(van[0], -1, false, false, true, false, false, null, soort); o.base = van[1]; bandieten.push(o);
      const t0 = performance.now(); let n = 0, slag = -1, sprongen = 0, was = false, look = 0;
      for (; n < sec * 60 && slag < 0; n++){
        invuln = 9; updateBandieten(1 / 60, platsNear(nowScale(), Infinity), cliffAt());
        const lucht = o.air > 0; if (lucht && !was) sprongen++; was = lucht; if (o.state === 'look') look++;
        if (o.state === 'slag') slag = n;
      }
      uit[naam] = { x: Math.round(o.x), base: Math.round(o.base || 0), s: +(n / 60).toFixed(1), slag: slag >= 0, sprongen, look, staat: o.state, ms: +((performance.now() - t0) / n).toFixed(2) };
    };
    proef('straat naar riet', [-2300, 0], [-1450, 265]);
    proef('straat naar galerij', [-900, 0], [-2300, 401], 12);
    proef('straat naar galerij, andere kant', [-3200, 0], [-2300, 401], 12);
    proef('straat naar doek', [-3200, 0], [-3700, 267]);
    proef('straat naar galerij, het verre eind', [-2600, 0], [-2850, 401], 14);
    proef('tafel naar straat', [-1500, 94], [-900, 0]);
    proef('riet naar straat', [-1500, 265], [-700, 0]);
    proef('galerij naar riet', [-1900, 401], [-1400, 265]);
    proef('riet naar doek', [-1500, 265], [-3700, 267], 12);
    proef('gewone bandiet blijft beneden', [-2300, 0], [-1450, 265], 5, null);
    proef('straat naar tafel', [-900, 0], [-1500, 94]);
    proef('onbereikbaar dak', [-1700, 0], [-2700, 771], 6);
    return uit;
  });
  const boven = (n, h, l = h) => meld(R[n].slag && R[n].base > l - 40 && R[n].base < h + 40, n + ': hij haalt uit op zijn hoogte', R[n]);
  // op een kraamdak staan is laag genoeg om er ook vanaf de tafel bij te komen (banKanBij)
  boven('straat naar riet', 265, 94); boven('straat naar galerij', 401); boven('straat naar galerij, andere kant', 401); boven('straat naar doek', 267, 71); boven('straat naar galerij, het verre eind', 401);
  boven('tafel naar straat', 0); boven('riet naar straat', 0); boven('galerij naar riet', 265, 94); boven('riet naar doek', 267, 71); boven('straat naar tafel', 0);
  meld(R['gewone bandiet blijft beneden'].base === 0, 'een gewone bandiet blijft beneden', R['gewone bandiet blijft beneden']);
  meld(R['onbereikbaar dak'].sprongen <= 2, 'een dak zonder weg: hij springt niet heen en weer', R['onbereikbaar dak']);
  if (UIT){ fs.mkdirSync(UIT, { recursive: true });
    await p.evaluate(() => { for (const l of [bandieten, scorps, snakes, hyenas, zweepmannen]) l.length = 0; world = -1750; ph = 401; pvh = 0; const o = makeBandiet(-1150, -1, false, false, true, false, false, null, 'as'); bandieten.push(o); paused = false; });
    for (let i = 0; i < 8; i++){ await p.evaluate(() => { invuln = 9; }); await p.waitForTimeout(300); await p.screenshot({ path: path.join(UIT, 'klim_' + i + '.png') }); } }
  console.log(mis ? mis + ' FOUT' : 'alles OK'); await b.close(); srv.close(); process.exit(mis ? 1 : 0);
});
