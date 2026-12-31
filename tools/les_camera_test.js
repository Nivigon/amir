#!/usr/bin/env node
// Blijft Amir in beeld in de lessen met de gids (TUT_1 en TUT_2, mentorCamKlem)? Zet de gids op elke wachtplek en Amir op het begin
// van dat stuk (`terug`), tot ver achter hem, en meet waar Amir en de gids op het scherm staan. Op een laptopvenster en op 16:9.
//   node tools/les_camera_test.js [--shots map]      exitcode 1 bij een misser
'use strict';
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), si = process.argv.indexOf('--shots'), shots = si > 0 ? process.argv[si + 1] : null;
if (shots) fs.mkdirSync(shots, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.css': 'text/css' };
const RAND = 100;                                      // zo ver (in beeldeenheden van de 1244) blijft Amir minstens van de rand: zijn hele lijf en zijn levens
let mis = 0; const meld = (ok, t) => { if (!ok) mis++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); }).listen(0, async () => {
  const b = await chromium.launch();
  await Promise.all([0, 1].map(async les => {
    const page = await b.newPage({ viewport: { width: 1536, height: 702 }, serviceWorkers: 'block' });
    page.on('pageerror', e => meld(false, 'les ' + (les + 1) + ', fout in de pagina: ' + e.message));
    await page.route(u => !u.href.startsWith('http://127.0.0.1'), r => r.abort());
    await page.goto('http://127.0.0.1:' + srv.address().port + '/index.html', { timeout: 120000 });
    await page.waitForFunction(() => typeof TUT_LEVELS !== 'undefined' && typeof beginPlay === 'function', null, { timeout: 120000 }); await page.waitForTimeout(1500);
    await page.evaluate(n => { setLevel(n, TUT_LEVELS); runReset(); beginPlay('normal'); }, les);
    await page.waitForFunction(() => !laadWacht && running && !paused && mentorAan(), null, { timeout: 120000 }); await page.waitForTimeout(800);
    for (const ver of [500, 900, 1150, 1400, 1900]){
      const m = await page.evaluate(async ver => {
        const st = mentor.def.stations, uit = [];
        for (let i = 1; i < st.length - 1; i++){
          const eerder = st.slice(0, i).map(s => s.seg).filter(s => s != null); if (!eerder.length) continue;
          mentor.i = i; mentor.fase = 'wacht'; mentor.seg = -1; mentor.rust = eerder[eerder.length - 1]; mentor.race = null;
          const x = Math.min(0, mentorX() + ver); if (gapBetween(x - 60, x + 60)) continue;
          world = x; ph = terrainH(x); camVoor = 0; camEase = null; camVast = false;
          await new Promise(o => setTimeout(o, 700));
          const cx = camEase !== null ? camEase : world, z = viewZoom();
          uit.push({ i, amir: Math.round(W / 2 + (world - cx) * z), gids: Math.round(W / 2 + (mentorX() - cx) * z) });
        }
        return { W, uit };
      }, ver);
      const fout = m.uit.filter(u => u.amir < RAND || u.amir > m.W - RAND);
      meld(m.uit.length > 0 && !fout.length, 'les ' + (les + 1) + ', Amir ' + ver + ' achter de gids, ' + m.uit.length + ' plekken: Amir verst op ' + Math.max(...m.uit.map(u => u.amir)) + ' van ' + m.W + (fout.length ? ', buiten beeld bij ' + JSON.stringify(fout) : ''));
      if (shots && les === 0 && (ver === 1150 || ver === 1400 || ver === 1900)){
        await page.evaluate(async ver => { mentor.i = 3; mentor.fase = 'wacht'; mentor.seg = -1; mentor.rust = 2; world = mentorX() + ver; ph = terrainH(world); await new Promise(o => setTimeout(o, 2500)); }, ver);
        await page.screenshot({ path: path.join(shots, 'les1_' + ver + '.png') });
      }
    }
    await page.close();
  }));
  console.log(mis ? mis + ' fout' : 'alles goed'); await b.close(); srv.close(); process.exit(mis ? 1 : 0);
});
