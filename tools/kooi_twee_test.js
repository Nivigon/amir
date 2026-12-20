// Twee standaard-kooimannen achter elkaar (de kooi breekt): de kooi van de achterste mag een treffer op de voorste niet
// afvangen (kooiAfvang). In de sandbox, zonder schildbreker (brekerNu uit), godMode aan, de achterste steeds eerst in de
// lijst (de slechtste volgorde). Amir steekt zodra een kooiman openligt. Daarna het uitlokken: de eerste in zijn herstel,
// Amir steekt en loopt terug; de tweede mag hem niet raken en niet door de eerste heen naar voren springen
// (kooiScheidPaar). Meldt OK of FOUT.   node tools/kooi_twee_test.js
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
  p.on('pageerror', e => { fouten++; console.log('fout:', e.message); });
  const wacht = ms => p.waitForTimeout(ms);
  await p.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html', { waitUntil: 'domcontentloaded', timeout: 300000 });
  await p.waitForFunction(() => typeof startSandbox === 'function', null, { timeout: 120000 }); await wacht(1500);
  await p.evaluate(() => startSandbox());
  await p.waitForFunction(() => running && !laadWacht, null, { timeout: 300000 });
  await p.evaluate(() => { godMode = true; spear = true; brekerNu = () => false; const h = document.getElementById('hint'); if (h) h.style.display = 'none';
    const sb = document.getElementById('sandbox'); if (sb) sb.style.display = 'none';
    sbSpawn('kooiman_kapot', 1, world + W * 0.42); sbSpawn('kooiman_kapot', 1, world + W * 0.42 + KOOI_SCHEID * kooiScale()); });
  await p.waitForFunction(() => kooimannen.length === 2 && kooimannen.every(k => k.wakker !== false), null, { timeout: 60000 }).catch(() => {});
  // Amir slaat elke keer dat een kooiman openligt
  await p.evaluate(() => {
    window._ivs = [setInterval(() => {
      if (dead) return;
      kooimannen.sort((a, b) => Math.abs(b.x - playerX()) - Math.abs(a.x - playerX()));   // de slechtste volgorde: de achterste eerst
      const open = kooimannen.slice().reverse().find(k => k.state !== 'dood' && kooiRaakbaar(k) && Math.abs(k.x - playerX()) < 600);
      if (open && atkFrame < 0){
        const kant = Math.sign(open.x - playerX()) || 1;
        world = open.x - kant * 230 * kooiScale(); facing = kant > 0 ? 1 : -1;   // op steekafstand, naar hem toe
        startAttack();
      }
    }, 60)];
  });
  let vorig = '';
  for (let i = 0; i < 90; i++){
    await wacht(500);
    const st = await p.evaluate(() => kooimannen.map(k => k.state + (k.kooiWeg ? '/zonder' : '/kooi') + '@' + Math.round(k.x - playerX())).join('  '));
    if (st !== vorig){ console.log((i / 2).toFixed(1) + 's  ' + st); vorig = st; }
    if (await p.evaluate(() => kooimannen.every(k => k.state === 'dood'))) break;
  }
  meld(await p.evaluate(() => kooimannen.every(k => k.kooiWeg)), 'beide kooien gebroken');
  meld(await p.evaluate(() => kooimannen.every(k => k.state === 'dood')), 'beide kooimannen dood');
  // het uitlokken: de eerste ligt open, Amir steekt en loopt meteen terug
  const r = await p.evaluate(() => new Promise(klaar => {
    for (const id of window._ivs || []) clearInterval(id);
    kooimannen.length = 0; bandieten.length = 0; lives = 99; invuln = 0;
    sbSpawn('kooiman_kapot', 1, world + 300); sbSpawn('kooiman_kapot', 1, world + 300 + KOOI_SCHEID * kooiScale());
    const [v, a] = kooimannen.slice().sort((x, y) => x.x - y.x);
    v.wakker = a.wakker = true; kooiSet(v, 'recovery'); kooiSet(a, 'duw'); a.x = v.x + KOOI_SCHEID * kooiScale();
    world = v.x - 110; facing = 1; ph = terrainH(world);
    const uit = { geraakt: false, sprong: 0 };
    const oh = hurtPlayer; hurtPlayer = (x, y) => { if (invuln <= 0 && a.state === 'smash') uit.geraakt = true; oh(x, y); };
    let gestoken = false; const spoor = []; const t0 = performance.now();
    const iv = setInterval(() => {
      if (!gestoken && atkFrame < 0){ startAttack(); gestoken = atkFrame >= 0; uit.bij = [dead, atkFrame, spear, hurt.toFixed?.(2), v.state, Math.round(v.x - world), invuln.toFixed(2), typeof stokKwijt !== 'undefined' && stokKwijt].join(','); }
      if (gestoken && atkFrame < 0 && v.kooiWeg) keys['ArrowLeft'] = true;
      const tn = performance.now(); spoor.push([tn, a.x]);   // de grootste stap naar Amir toe in een halve seconde
      while (spoor.length && spoor[0][0] < tn - 500) spoor.shift();
      uit.sprong = Math.max(uit.sprong, spoor[0][1] - a.x);
      if (tn - t0 > 6000){ clearInterval(iv); keys['ArrowLeft'] = false; hurtPlayer = oh; uit.kooi = v.kooiWeg; klaar(uit); }
    }, 16);
  }));
  if (!r.kooi) console.log('bij de steek:', r.bij);
  meld(r.kooi, 'uitlokken: de kooi van de eerste breekt in zijn herstel');
  meld(!r.geraakt, 'uitlokken: steken en teruglopen, de tweede raakt je niet');
  meld(r.sprong < 170, 'de tweede springt niet ineens naar voren (grootste stap in 0,5 s: ' + Math.round(r.sprong) + ')');
  console.log(fouten ? fouten + ' FOUT' : 'alles OK');
  await b.close(); srv.close(); process.exit(fouten ? 1 : 0);
});
