// De kar breekt de grondklap (KV.klap, kvKarGolf, kvKarKlap) in Test 110: met de stokken een grondklap naar de kar toe.
// Kijkt of de golf ophoudt aan de rand van de bak, wie hij raakt (de elite ervoor wel, de bandiet naast de bak en de
// schildman aan de andere kant niet), of de kar een klein stukje schuift en uitrolt, het geluid (hobbel en een kraak),
// het stof omhoog, en of de wiebelende zak en kooi pas door de klap vallen (niet bij het alarm). Daarna een klap van
// naast de kar weg (die rolt gewoon), en een screenshot van het moment van de klap in de kladmap (KARSLAG_SHOT=pad).
//   node tools/karslag_test.js
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.webp': 'image/webp' };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  let fouten = 0; const fout = t => { fouten++; console.log('FOUT:', t); };
  p.on('pageerror', e => fout('pageerror ' + e.message));
  p.on('response', r => { if (r.status() === 404) fout('404 ' + r.url()); });
  await p.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html', { waitUntil: 'domcontentloaded', timeout: 300000 });
  await p.waitForFunction(() => typeof setLevel === 'function' && typeof TEST_110 !== 'undefined', null, { timeout: 120000 });
  await p.waitForTimeout(1000);
  await p.evaluate(() => {
    setLevel(TEST_LEVELS.indexOf(TEST_110), TEST_LEVELS);
    duoKeuze.wapen = 'stok'; wapenKeuzeLevel(level); duoKeuzeDoor = true;
    wantSound = true; beginPlay('medium');
  });
  await p.waitForFunction(() => !laadWacht && running && kv && kv.fase === 'staat' && kv.leden.length, null, { timeout: 180000 });
  await p.waitForTimeout(800);
  const start = await p.evaluate(() => {
    godMode = true; const s = document.getElementById('start'); if (s) s.style.display = 'none';
    window.__log = []; const sp = kvWielSpeel; kvWielSpeel = (k, v) => { __log.push(k); sp(k, v); };
    return { stokken: !!level.stokken, gk: !!level.grondklap, alarm: kv.alarm, x: kv.x, world, aw: kvAw(), span: kvKarSpan(null),
             zakken: kv.zakken.map(z => z.st + (z.wankel ? '*' : '')), kooi: kv.kooitjes.map(k => k.st + (k.wankel ? '*' : '')) };
  });
  console.log('start', JSON.stringify(start));
  if (!start.stokken || !start.gk) fout('geen stokken of grondklap');
  if (start.alarm) fout('alarm bij de start: de escort zag Amir');
  // de klap: Amir springt achter de elite en slaat naar rechts, naar de kar toe
  await p.evaluate(() => {
    const A = kvAw();
    world = kv.x - 3.9 * A; facing = 1; ph = vloerBij(world, 0) + 60; onGround = false; pvh = 0;
    window.__hp = Object.fromEntries(kv.leden.map((m, i) => [i, m.hp]));
    window.__x0 = kv.x;
    gkKoelT = 0; gkStart();
  });
  await p.waitForFunction(() => kv.wip > 0, null, { timeout: 5000 }).catch(() => fout('de golf raakte de kar niet'));
  await p.waitForTimeout(250);
  if (process.env.KARSLAG_SHOT) await p.screenshot({ path: process.env.KARSLAG_SHOT });
  await p.waitForTimeout(1800);
  const na = await p.evaluate(() => ({
    alarm: kv.alarm, dx: +((kv.x - __x0) / kvAw()).toFixed(3), duw: kv.duw,
    geraakt: kv.leden.map((m, i) => [m.kind || (m.trekkend ? 'hy' : m.constructor && m.constructor.name) || i, +(m.x / kvAw() - kv.x / kvAw()).toFixed(2), __hp[i], m.hp]),
    zakken: kv.zakken.map(z => z.st + (z.wankel ? '*' : '')), kooi: kv.kooitjes.map(k => k.st + (k.wankel ? '*' : '') + k.n),
    log: __log, schorp: scorps.length, slangen: snakes.length }));
  console.log('na de klap', JSON.stringify(na));
  if (!na.alarm) fout('geen alarm na de klap');
  if (!(na.dx > 0.08 && na.dx < 0.3)) fout('de kar schoof niet een klein stukje: ' + na.dx);
  if (na.duw) fout('de kar rolt nog');
  if (!na.log.includes('hobbel') || !na.log.some(k => /kraak/.test(k))) fout('geen hobbel en kraak: ' + na.log);
  const geraakt = na.geraakt.filter(g => g[2] !== g[3]);
  for (const g of na.geraakt) if (g[1] > -2.6 && g[2] !== g[3]) fout('geraakt achter de rand van de kar: ' + JSON.stringify(g));
  if (!geraakt.length) fout('niemand voor de kar geraakt');
  if (!na.zakken.some(z => z.endsWith('*') && z !== 'op*')) fout('de wiebelende zak viel niet');
  if (!na.kooi.some(k => k.includes('*') && !k.startsWith('op'))) fout('de wiebelende kooi ging niet open');
  // een klap van naast de kar weg (naar links): rolt gewoon, de kar doet niets
  const tweede = await p.evaluate(async () => {
    const A = kvAw(), S = kvKarSpan(null);
    world = S[0] + 0.5 * A; facing = -1; ph = vloerBij(world, 0) + 60; onGround = false; pvh = 0;
    kv.wip = 0; const x0 = kv.x; gkKoelT = 0; gkReset(); gkStart();
    await new Promise(r => setTimeout(r, 1500));
    return { wip: kv.wip, dx: kv.x - x0, golven: gkFx.golven.map(g => g.kar) };
  });
  console.log('van de kar weg', JSON.stringify(tweede));
  if (tweede.dx !== 0) fout('de kar schoof bij een klap van hem weg');
  console.log(fouten ? fouten + ' FOUT' : 'OK');
  await b.close(); srv.close(); process.exit(fouten ? 1 : 0);
});
