#!/usr/bin/env node
// De vraag na een traag potje (TRAAG, #traagvraag): voert de meting beeldtijden in plaats van echt een minuut te spelen.
//   node tools/traag_test.js [--shots map]      exitcode 1 bij een misser
'use strict';
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const si = process.argv.indexOf('--shots'), shots = si > 0 ? process.argv[si + 1] : null; if (shots) fs.mkdirSync(shots, { recursive: true });
let mis = 0; const meld = (ok, t) => { if (!ok) mis++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': T[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); }).listen(0, async () => {
  const b = await chromium.launch(), url = 'http://127.0.0.1:' + srv.address().port + '/index.html';
  const open = async (opslag) => {
    const c = await b.newContext({ serviceWorkers: 'block', viewport: { width: 1536, height: 702 } }), p = await c.newPage();
    p.on('pageerror', e => meld(false, 'fout in de pagina: ' + e.message));
    await p.addInitScript(o => { if (!sessionStorage.z){ sessionStorage.z = 1; for (const k in o) localStorage.setItem(k, o[k]); } }, Object.assign({ 'amir.rol': 'designer', 'amir.chromebook': '0' }, opslag));
    await p.route(u => !u.href.startsWith('http://127.0.0.1'), r => r.abort());
    await p.goto(url, { timeout: 90000 }); await klaar(p); return p;
  };
  const klaar = async p => { await p.waitForFunction(() => typeof traagVraagStap === 'function' && document.getElementById('menuMain').classList.contains('on'), null, { timeout: 90000 }); await p.evaluate(() => { TRAAG.aan = true; }); };
  // zoveel seconden spelen met deze beeldtijd (ms); terug: staat de vraag dan in beeld in het menu
  const speel = (p, stukken) => p.evaluate(async st => { traagLeeg(); running = true; paused = false;
    for (const [s, ms] of st) for (let t = 0; t < s * 1000; t += ms) traagMeet(ms);
    const tijdens = traagVraagStap(); running = false; await new Promise(r => setTimeout(r, 500)); return [tijdens, document.getElementById('traagvraag').classList.contains('on')]; }, stukken);
  await Promise.all([(async () => {
    const p = await open({});
    for (const [naam, st, hoort] of [['snel, 60 fps', [[90, 16.7]], false], ['45 fps', [[90, 22]], false], ['traag maar kort', [[40, 40]], false], ['een kwart traag', [[80, 17], [25, 45]], false],
      ['ander tabblad', [[90, 1500]], false], ['25 fps, ruim een minuut', [[80, 40]], true]]){
      const [t, m] = await speel(p, st); meld(!t && m === hoort, naam + ': vraag in het menu ' + m); }
    if (shots) await p.screenshot({ path: path.join(shots, 'vraag.png') });
    meld(await p.evaluate(() => { const uit = []; for (const t of ['en', 'nl']){ document.querySelector('#roltaal [data-taal="' + t + '"]').click(); const k = document.getElementById('traagvraag').getBoundingClientRect(); for (const b of document.querySelectorAll('#traagvraag button')){ const r = b.getBoundingClientRect(); if (r.left < k.left + 8 || r.right > k.right - 8) uit.push(t + ' ' + b.textContent); } } return uit.join(); }) === '', 'de knoppen passen in het kaartje, Engels en Nederlands'); if (shots) await p.screenshot({ path: path.join(shots, 'vraag_nl.png') });
    await p.click('#traagnee'); await p.waitForTimeout(300); const n = await speel(p, [[80, 40]]);
    meld(!n[1] && !(await p.evaluate(() => CB_AAN)), 'na Nee: niet nog eens, en het profiel blijft uit');
    if (shots){ await p.evaluate(() => { document.querySelector('#roltaal [data-taal="en"]').click(); showMenu('menuRol'); }); await p.waitForTimeout(500); await p.screenshot({ path: path.join(shots, 'welkom.png') }); }
  })(), (async () => {
    const p = await open({}); await speel(p, [[80, 40]]); await Promise.all([p.waitForNavigation({ timeout: 90000 }), p.click('#traagja')]); await klaar(p);
    meld(await p.evaluate(() => CB_AAN), 'na Ja: herladen met het profiel aan'); const n = await speel(p, [[80, 60]]); meld(!n[1], 'met het profiel al aan: geen vraag');
    if (shots) { await p.evaluate(() => { let e = document.getElementById('cbmode'); while (e && !/^menu/.test(e.id)) e = e.parentElement; showMenu(e.id); document.getElementById('cbmode').scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(500); await p.screenshot({ path: path.join(shots, 'settings.png') }); }
  })()]);
  console.log(mis ? mis + ' fout' : 'alles goed'); await b.close(); srv.close(); process.exit(mis ? 1 : 0);
});
