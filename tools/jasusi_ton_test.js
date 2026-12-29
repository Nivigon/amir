// Test 117 (sloopt, JAS_TON): de spion duikt op, sluipt naar de dichtste ton, friemelt eraan tot hij uit elkaar valt (de inhoud is weg, geen
// melding), doet de volgende, en valt daarna Amir aan. Staat Amir dichtbij of breekt hij de ton zelf, dan laat hij los. Geen tonnen: meteen aanvallen.
// node tools/jasusi_ton_test.js [uitmap]          met uitmap ook beelden, 30 per s (voor een filmpje)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), UIT = process.argv[2];
if (UIT) fs.mkdirSync(UIT, { recursive: true });
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.css': 'text/css' };
let mis = 0; const meld = (ok, t) => { if (!ok) mis++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])), (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': TYPE[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(d); })).listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => meld(false, 'pagina: ' + e.message));
  try {
    await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
    await p.waitForFunction(() => typeof setLevel === 'function' && typeof TEST_117 !== 'undefined'); await p.waitForTimeout(800);
    await p.evaluate(() => { setLevel(TEST_LEVELS.indexOf(TEST_117), TEST_LEVELS); duoKeuzeDoor = true; beginPlay('normal'); });
    await p.waitForFunction(() => running && !laadWacht && ['sluip', 'friemel', 'ren', 'idle'].every(k => jasBank[k] && jasBank[k].every(q => !q || imgReady(q))), null, { timeout: 90000 });
    await p.evaluate(() => {
      cancelAnimationFrame(lusId); window.requestAnimationFrame = () => 1; window.__k = performance.now(); performance.now = () => window.__k; last = window.__k; godMode = true;
      window.__h = []; const f = flashHint; flashHint = (t, d) => { __h.push(t); return f(t, d); };
      window.__w = -1250; window.tik = () => { for (let i = 0; i < 2; i++){ window.__k += 1000 / 60; if (__w != null) world = __w; lives = 99; loop(window.__k); } };
    });
    const loop = async (n, klaar) => { const rij = []; let voor = '';
      for (let i = 0; i < n; i++){
        const st = await p.evaluate(() => { tik(); const s = jasusis.find(q => jasLeeft(q)); return s ? { k: s.state + ':' + s.set, x: Math.round(s.x), d: +(Math.abs(playerX() - s.x) / (CHAR_H * nowScale())).toFixed(2), a: s.alpha, t: tonnen.filter(t => !t.weg).length } : { k: 'geen', t: tonnen.filter(t => !t.weg).length }; });
        if (st.k + st.t !== voor){ rij.push([st.k, st.t, +(i / 30).toFixed(1), st.x, st.d]); voor = st.k + st.t; }
        if (UIT) await p.screenshot({ path: path.join(UIT, String(tel++).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 92 });
        if (klaar && klaar(st)) break;
      } return rij; };
    let tel = 0;
    const r = await loop(900, st => st.k === 'aanval:aanval' ); console.log(r.map(q => q.join(' ')).join(' | '));
    if (UIT) await loop(40);
    const n = r.map(q => q[0]);
    meld(n.includes('idle:sluip') && n.indexOf('idle:sluip') < n.indexOf('sabo:friemel'), 'hij sluipt naar de ton en friemelt eraan');
    meld(r.filter(q => q[0] === 'sabo:friemel').length === 2 && r[r.length - 1][1] === 0, 'hij sloopt ze allebei, na elkaar');
    meld(n.lastIndexOf('idle:ren') > n.lastIndexOf('sabo:friemel') && n.includes('aanval:aanval'), 'geen ton meer: hij valt Amir aan');
    meld(await p.evaluate(() => !hppotions.some(h => h.x > -2400) && !__h.some(t => /spy|barrel|sabot/i.test(t) && !/^Test level/.test(t))), 'de kalebas uit de ton is weg, en er is geen melding');
    const los = await p.evaluate(() => {
      const A = CHAR_H * nowScale(), zet = () => { jasusis.length = 0; tonnen.forEach(t => { t.weg = false; t.stand = 0; }); const s = makeJasusi(-2050, -1, false); s.sloopt = true; jasusis.push(s); return s; }, uit = {};
      let s = zet(); __w = -600; for (let i = 0; i < 600 && s.state !== 'sabo'; i++) tik(); uit.sabo = s.state;
      __w = s.x + 1.2 * A; for (let i = 0; i < 12; i++) tik(); uit.bij = s.state + ':' + s.set;
      s = zet(); __w = -600; for (let i = 0; i < 600 && s.state !== 'sabo'; i++) tik(); const t = s.mpTon; tonBreek(t, 1, false); for (let i = 0; i < 6; i++) tik(); uit.volgende = s.mpTon && s.mpTon !== t && s.set;
      s = zet(); tonnen.forEach(t => t.weg = true); __w = s.x + 3 * A; for (let i = 0; i < 6; i++) tik(); uit.geen = s.set;
      return uit; });
    console.log(JSON.stringify(los));
    meld(los.sabo === 'sabo' && !/sabo|sluip/.test(los.bij), 'kom je dichtbij, dan laat hij de ton los en vecht hij');
    meld(los.volgende === 'sluip', 'is zijn ton al kapot, dan gaat hij naar de volgende');
    meld(los.geen === 'ren', 'zijn er geen tonnen, dan valt hij meteen aan');
  } catch (e){ meld(false, e.message); }
  await b.close(); srv.close(); console.log(mis ? mis + ' FOUT' : 'alles OK'); process.exit(mis ? 1 : 0);
});
