#!/usr/bin/env node
// De offline-download van een speler (deel 'spel', zonder de testlevels) nakijken:
//   1. geen enkel gewoon level, geen arena en geen menu vraagt een bestand uit alleenTest (offline-assets.json)
//   2. de service worker telt voor een tester de lijst zonder alleenTest, en voor de designer alles
//   3. (proef op de som) een testlevel vraagt die bestanden wel
//
//   node tools/offline_test.js            allebei de spritesets naast elkaar, ongeveer een minuut
//
// Geluid krijgt een leeg antwoord. Plaatjes zijn echt: met een plaatje van 1 pixel bleef het tekenen in een lus hangen.
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
let chromium;
for (const p of ['playwright', path.join(process.execPath, '../../lib/node_modules/playwright')]){ try { chromium = require(p).chromium; break; } catch (e) { /* volgende */ } }
if (!chromium){ console.error('offline_test: Playwright ontbreekt'); process.exit(2); }

const ROOT = path.dirname(__dirname);
const M = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
const zonderSnij = r => (r.startsWith('snij/') ? r.slice(5).replace(/\.\d+_\d+_\d+_\d+\.png$/, '.png') : r), kaal = r => zonderSnij(r).replace(/^klein\//, '');   // een bijgesneden sprite (snij/) telt als zijn volle plaatje
const isTest = r => M.alleenTest.some(p => kaal(r).startsWith(p));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json' };
let fouten = 0;
const meld = (ok, t) => { if (!ok) fouten++; console.log((ok ? 'ok      ' : 'FOUT    ') + t); };

const server = http.createServer((req, res) => {
  const rel = decodeURIComponent(req.url.split('?')[0]).replace(/^\//, '') || 'index.html', p = path.join(ROOT, rel);
  if (!p.startsWith(ROOT) || !fs.existsSync(p)){ res.writeHead(404); res.end(); return; }
  if (/\.(mp3|wav|webm)$/.test(p)){ res.writeHead(200, { 'Content-Type': 'audio/mpeg' }); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res);
});

async function pagina(browser, beeld, rol, sw){
  const c = await browser.newContext({ viewport: { width: 1280, height: 720 }, serviceWorkers: sw ? 'allow' : 'block' });
  await c.route(u => u.hostname !== '127.0.0.1', r => r.abort());      // niets naar buiten, ook geen testerslog
  await c.addInitScript(([b, r]) => { localStorage.setItem('amir.beeld', b); localStorage.setItem('amir.rol', r); localStorage.setItem('amir.tester', 'offline-test'); }, [beeld, rol]);
  const p = await c.newPage(), gevraagd = new Set();
  p.on('request', r => { const u = new URL(r.url()); if (u.hostname === '127.0.0.1') gevraagd.add(decodeURIComponent(u.pathname.slice(1))); });
  await p.goto(`http://127.0.0.1:${server.address().port}/index.html`, { waitUntil: 'commit' });
  await p.waitForFunction(() => typeof startSandbox === 'function' && typeof MP_RAID_LEVEL !== 'undefined' && typeof BEELD !== 'undefined');
  return { c, p, gevraagd };
}

async function levels(browser, beeld){
  const t0 = Date.now();
  const { c, p, gevraagd } = await pagina(browser, beeld, 'tester', false);
  const fout = () => [...gevraagd].filter(isTest);
  const n = await p.evaluate(async () => {
    const wacht = ms => new Promise(k => setTimeout(k, ms));
    const reeksen = [TUT_LEVELS, OEF_LEVELS, WIJK_LEVELS, KLEI_LEVELS, GLOED_LEVELS, COOPEP_LEVELS, PVP_LEVELS,
      [MP_COOP_LEVEL], [MP_TOREN_LEVEL], [MP_ISHMUL_LEVEL], [MP_KARAVAAN_LEVEL], [MP_HEIST_LEVEL], [MP_ISHMUL_KV_LEVEL], [MP_ARENA_LEVEL], [MP_RAID_LEVEL]];
    let n = 0;
    for (const r of reeksen) for (let i = 0; i < r.length; i++){ setLevel(i, r); n++; await wacht(120); }
    kbOpenen(); await wacht(500);
    return n;
  });
  await p.evaluate(() => { startSandbox(true); const o = sbArenaCfg; o.onst = true; for (const s of SB_ARENA_SOORTEN){ const q = o.per[s.k]; q.aan = true; q.van = q.tot = 1; q.max = 3; q.t = 0; } sbWizSluit(); sbArenaStart(false); });
  await p.waitForTimeout(8000);
  const f = fout();
  meld(n > 30 && gevraagd.size > 1000 && !f.length, `${beeld}: ${n} gewone levels, het Kill Book en de arena vragen niets uit alleenTest (${gevraagd.size} bestanden gezien)` + (f.length ? ': ' + f.slice(0, 5).join(', ') : ''));
  console.log(`        ${beeld}: langs de levels in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  await p.evaluate(async () => { for (const l of [BAB_1, MUR_1, REINA_1, STAD_6, TEST_112]){ setLevel(0, [l]); await new Promise(k => setTimeout(k, 800)); } });
  await p.waitForTimeout(1500);
  const wel = new Set(fout().map(r => M.alleenTest.find(q => kaal(r).startsWith(q))));
  meld(wel.size >= 3, `${beeld}: proef op de som, testlevels vragen ze wel (${[...wel].join(', ')})`);
  await c.close();
}

async function telling(browser, beeld, rol){
  const { c, p } = await pagina(browser, beeld, rol, true);
  await p.waitForFunction(() => /\d+ MB/.test(document.getElementById('offnote').textContent), null, { timeout: 40000 });
  const s = await p.evaluate(b => new Promise(k => {
    navigator.serviceWorker.addEventListener('message', e => { if (e.data.type === 'status' && e.data.deel !== 'arena') k(e.data); });
    document.getElementById('btninstellingen').click();                 // het spel vraagt zelf de telling, met zijn eigen deel
  }), beeld);
  const klein = new Set(M.assets.map(zonderSnij).filter(r => r.startsWith('klein/')).map(kaal));
  const lijst = M.assets.map(zonderSnij).filter(r => (beeld === 'groot' ? !r.startsWith('klein/') : r.startsWith('klein/') || !klein.has(r) || M.grootOok.some(q => r.startsWith(q))) && (rol === 'designer' || !isTest(r)));
  const tekst = await p.evaluate(() => document.getElementById('offnote').textContent);
  meld(s.total === lijst.length && s.deel === (rol === 'designer' ? null : 'spel'), `${beeld}, ${rol}: ${s.total} bestanden, ${(s.bytes / 1048576).toFixed(0)} MB (verwacht ${lijst.length}); "${tekst.slice(0, 60)}..."`);
  await c.close();
}

(async () => {
  await new Promise(k => server.listen(0, '127.0.0.1', k));
  const browser = await chromium.launch();
  const uit = await Promise.allSettled([levels(browser, 'groot'), levels(browser, 'klein'),
    (async () => { for (const r of ['tester', 'designer']) await telling(browser, 'groot', r); await telling(browser, 'klein', 'tester'); })()]);
  for (const u of uit) if (u.status === 'rejected') meld(false, String(u.reason).slice(0, 400));
  await browser.close(); server.close();
  console.log(fouten ? `\n${fouten} FOUT` : '\nOK');
  process.exit(fouten ? 1 : 0);
})();
