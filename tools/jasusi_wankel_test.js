// Test 117 met de stokken (level.jasFel): zijn steek op jouw blok, dan wankelt hij achterover (set wankel, jasWankel) en staat hij open; zonder
// blok raakt hij gewoon. Stap voor stap, vaste 1/60 s. Met een map erbij komen er beelden: node tools/jasusi_wankel_test.js [map] [--oud]
// node tools/jasusi_wankel_test.js
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.css': 'text/css' };
const MAP = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : null, OUD = process.argv.includes('--oud');
let mis = 0; const meld = (ok, t) => { if (!ok) mis++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])), (e, d) => {
  if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(d); }));
srv.listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), fout = [];
  p.setDefaultTimeout(40000); p.on('pageerror', e => fout.push(e.message)); p.on('response', r => { if (r.status() === 404) fout.push('404 ' + r.url()); });
  try {
    await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
    await p.waitForFunction(() => typeof setLevel === 'function' && typeof TEST_117 !== 'undefined'); await p.waitForTimeout(800);
    await p.evaluate(() => { TEST_117.tonnen = []; TEST_117.spawns = TEST_117.spawns.filter(q => !q.sloopt).map(q => ({ ...q, x: q.x + 3000 })); Object.assign(TEST_117, { stokken: true, geenSpeer: true, wapenKeuze: false }); setLevel(TEST_LEVELS.indexOf(TEST_117), TEST_LEVELS); duoKeuzeDoor = true; beginPlay('normal'); });
    await p.waitForFunction(() => running && !laadWacht && stokAan() && jasusis.length && ['ren', 'inzet', 'aanval', 'herstel2', 'wankel', 'onthul'].every(k => jasBank[k] && jasBank[k].every(q => !q || imgReady(q))));
    if (OUD) await p.evaluate(() => { window.jasWankel = () => {}; });
    const zet = blok => p.evaluate(blok => {
      if (!window.tik){ cancelAnimationFrame(lusId); window.requestAnimationFrame = () => 1; window.__k = performance.now(); performance.now = () => window.__k; last = window.__k;
        window.tik = () => { window.__k += 1000 / 60; world = window.__w; lives = 99; loop(window.__k); }; }
      window.__w = world; keys['c'] = false; for (let i = 0; i < 90; i++) tik();
      const A = window.A = CHAR_H * nowScale(); jasusis.length = 0; const s = window.S = makeJasusi(world - 2.4 * A, -1, false); s.base = 0; s.face = 1; s.state = 'onthul'; s.set = 'onthul'; s.frame = 42; jasusis.push(s);
      window.blok = blok; window.vang0 = stokBlok.vang; }, blok);
    const stap = () => p.evaluate(() => { if (blok) keys['c'] = S.state === 'inzet' || S.state === 'aanval' || (keys['c'] && S.set === 'wankel' && S.frame < 6); tik();
      return { k: S.state + ':' + S.set, f: S.frame, d: Math.abs(playerX() - S.x) / A, v: stokBlok.vang - vang0 }; });
    const rit = async (blok, n, uit) => { await zet(blok); const rij = []; let voor = '';
      for (let i = 0; i < n; i++){ const q = await stap(); if (q.k !== voor){ rij.push([q.k, +(i / 60).toFixed(2), q.f, +q.d.toFixed(2), q.v]); voor = q.k; }
        if (uit && i >= 100) await p.screenshot({ path: path.join(uit, String(i - 100).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 93, clip: { x: 500, y: 270, width: 720, height: 400 } }); }
      console.log(rij.map(q => q.join(' ')).join(' | ')); return rij; };
    if (MAP){ fs.mkdirSync(MAP, { recursive: true }); await p.evaluate(() => { JAS_STEEK.houd = [0.4]; }); await rit(true, 300, MAP); }
    else {
      const r = await rit(true, 420), i = r.findIndex(q => q[0] === 'herstel:wankel'), w = r[i], na = r[i + 1];
      meld(i > 0 && r[i - 1][0] === 'aanval:aanval' && w[4] === 1, 'zijn steek op het blok: hij wankelt meteen');
      meld(na && na[0] === 'idle:idle' && Math.abs(na[1] - w[1] - 1.19) < 0.12, 'het wankelen duurt ' + (na ? (na[1] - w[1]).toFixed(2) : '?') + ' s, daarna de rust');
      meld(na && na[3] > w[3], 'hij gaat achteruit (' + w[3] + ' naar ' + (na && na[3]) + ' Amir)');
      const g = (await rit(false, 300)).map(q => q[0]);
      meld(!g.includes('herstel:wankel') && g.includes('herstel:herstel2'), 'zonder blok het gewone herstel');
      meld(await p.evaluate(() => { const s = S; s.state = 'herstel'; s.set = 'wankel'; s.frame = 5; s.inv = 0; return hitJasusi(s) && s.state === 'dood'; }), 'tijdens het wankelen kun je hem raken');
      meld(!fout.length, 'geen fouten of 404 ' + fout.join(' | '));
    }
  } catch (e){ console.log('FOUT', e.message); mis++; }
  await b.close(); srv.close(); console.log(mis ? mis + ' FOUT' : 'alles OK'); process.exit(mis ? 1 : 0);
});
