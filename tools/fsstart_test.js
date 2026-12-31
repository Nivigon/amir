#!/usr/bin/env node
// Fullscreen bij de start (FS.start): standaard Always (de eerste klik), de oude opgeslagen 'vraag' telt als niets gekozen, en een eigen keuze
// (Never, Ask) blijft staan. Escape als eerste toets doet niets.   node tools/fsstart_test.js      exitcode 1 bij een misser
'use strict';
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
let mis = 0; const meld = (ok, t) => { if (!ok) mis++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': T[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); }).listen(0, async () => {
  const b = await chromium.launch(), url = 'http://127.0.0.1:' + srv.address().port + '/index.html';
  await Promise.all([[null, 'altijd', true], ['vraag', 'altijd', true], ['nooit', 'nooit', false], ['zelfvraag', 'vraag', false]].map(async ([oud, stand, vol]) => {
    const c = await b.newContext({ serviceWorkers: 'block' }), p = await c.newPage();
    await p.addInitScript(o => { Object.defineProperty(navigator, 'webdriver', { get: () => false }); if (o && !sessionStorage.z){ sessionStorage.z = 1; localStorage.setItem('amir.fsstart', o); } }, oud);
    await p.route(u => !u.href.startsWith('http://127.0.0.1'), r => r.abort());
    await p.goto(url, { timeout: 90000 }); await p.waitForFunction(() => typeof fsVraagStap === 'function', null, { timeout: 90000 }); await p.waitForTimeout(800);
    const s = await p.evaluate(() => FS.start); await p.keyboard.press('Escape'); await p.waitForTimeout(300); const esc = await p.evaluate(() => fsAan());
    await p.mouse.click(5, 300); await p.waitForTimeout(900);
    const na = await p.evaluate(() => fsAan());
    meld(s === stand && !esc && na === vol, 'opgeslagen ' + oud + ': stand ' + s + ', na Escape ' + esc + ', na een klik fullscreen ' + na);
    if (oud === null){ await p.evaluate(() => document.querySelector('[data-fsstart="vraag"]').onclick()); await p.reload({ timeout: 90000 }); await p.waitForFunction(() => typeof fsVraagStap === 'function');
      meld(await p.evaluate(() => FS.start) === 'vraag', 'zelf Ask gekozen: na herladen nog steeds Ask'); }
    await c.close();
  }));
  console.log(mis ? mis + ' fout' : 'alles goed'); await b.close(); srv.close(); process.exit(mis ? 1 : 0);
});
