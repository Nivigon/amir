#!/usr/bin/env node
'use strict';
// Test 116 (FC_PROEF): speelt de drie vijanden om de beurt. De speler rolt (bandiet, schildbandiet) of springt en bukt (zweepman)
// als de vijand uithaalt, draait om zodra de ring er is, loopt naar hem toe en steekt. Meldt per vijand hoe lang hij open is, wat er
// daarvan over is als de steek begint, en of de draai raakte.
//   node tools/fcproef_test.js [soort 0-2] [map voor schermafbeeldingen]
const path = require('path'), http = require('http'), fs = require('fs');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), wie = Number(process.argv[2] || 0), map = process.argv[3];
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
  await new Promise(k => srv.on('listening', k));
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1000, height: 562 } }), fouten = [];
  p.on('pageerror', e => fouten.push(e.message));
  await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html', { waitUntil: 'load' });
  await p.waitForFunction(() => { try { return typeof TEST_116 === 'object' && !!setLevel && !!pvpAnderNu; } catch (e){ return false; } }, null, { timeout: 30000 });
  await p.evaluate(i => { setLevel(TEST_LEVELS.indexOf(TEST_116), TEST_LEVELS); runReset(); beginPlay('normal'); fcProef.i = i; window.R = { log: [] };
    const toets = (x, d) => dispatchEvent(new KeyboardEvent(d ? 'keydown' : 'keyup', { key: x, code: x.length === 1 ? 'Key' + x.toUpperCase() : x, bubbles: true }));
    const vast = {}, zet = (x, d) => { if (!!vast[x] !== !!d){ vast[x] = d; toets(x, d); } }, los = () => { for (const k in vast) zet(k, false); };
    let rolT = 0, open = null, raak0 = 0, last = -1;
    setInterval(() => { const P = fcProef, e = P.b, T = bavKlok / 1000; if (!e || !running || P.i !== i) return;
      if (P.n !== last){ last = P.n; R.log.push([T.toFixed(1), 'draai raak', P.n]); }
      const d = e.x - world, naar = d < 0 ? 'ArrowLeft' : 'ArrowRight', weg = d < 0 ? 'ArrowRight' : 'ArrowLeft', is = (e.fcOpenTot || 0) > bavKlok;
      if (is && !open){ open = T; R.log.push([T.toFixed(1), 'open', ((e.fcOpenTot - bavKlok) / 1000).toFixed(2) + ' s', e.state + ' ' + e.frame, 'op ' + Math.round(d / nowScale()), 'rug ' + ((d > 0 ? -1 : 1) !== e.face)]); window.R.foto = true; }
      if (!is && open){ R.log.push([T.toFixed(1), 'dicht']); open = null; }
      if (i === 2 && e.state === 'slag' && !is && !(e.knalT >= 0 && e.t > e.knalT + 0.15)){   // de zweep: hoog bukken tot hij voorbij is, laag springen als hij uithaalt
        const van = ZWM_SLAG[e.soort].slagVan; zet('ArrowLeft', false); zet('ArrowRight', false);
        if (e.soort === 'hoog') zet('ArrowDown', e.frame >= van - 6);
        else if (e.frame > van && onGround){ toets(' ', true); setTimeout(() => toets(' ', false), 200); }
        return; }
      zet('ArrowDown', false);
      if (T < rolT || rol || thr || !onGround || atkFrame >= 0) return;
      if (is){ if ((facing === 1 ? 1 : -1) !== Math.sign(d) || !fcOpenDoel()){ zet(weg, false); zet(naar, true); return; }
        los(); if (atkCooldown <= 0){ R.log.push([T.toFixed(1), 'steek', 'nog ' + ((e.fcOpenTot - bavKlok) / 1000).toFixed(2) + ' s', 'op ' + Math.round(d / nowScale())]); toets('f', true); setTimeout(() => toets('f', false), 40); rolT = T + 0.25; } return; }
      const slaat = i === 0 ? e.state === 'slag' && e.frame > 5 && e.frame < 16 : i === 1 ? e.state === 'strike' && e.frame >= 5 && e.frame < 12 : e.state === 'slag' && e.frame >= ZWM_SLAG[e.soort].slagVan - 4 && e.knalT < 0;
      if (slaat){ zet(naar, true); toets('v', true); setTimeout(() => { toets('v', false); zet(naar, false); }, 90); rolT = T + 0.6; return; }
      los(); if (i === 2 && Math.abs(d) > 420 * nowScale()) zet(naar, true);
    }, 16); }, wie);
  const t0 = Date.now(); let n = 0;
  while (Date.now() - t0 < 42000){ await p.waitForTimeout(60);
    if (map && n < 3 && await p.evaluate(() => { const f = R.foto; R.foto = false; return f; })){ fs.mkdirSync(map, { recursive: true }); await p.screenshot({ path: map + '/open' + wie + '_' + n++ + '.png' }); }
    if (await p.evaluate(i => fcProef.i !== i, wie)) break; }
  const r = await p.evaluate(() => [R.log, fcProef.i, lives]);
  for (const l of r[0]) console.log(l.join('  '));
  const ok = r[1] !== wie && !fouten.length;
  console.log(ok ? 'OK: drie keer Full Circle, de volgende komt' : 'FOUT: niet verder gekomen ' + fouten.join(' | '), 'levens', r[2]);
  await b.close(); srv.close(); process.exit(ok ? 0 : 1);
})();
