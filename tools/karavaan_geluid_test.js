// Het wielgeluid van de kar (KV.wiel, kvWielStap) in Stad 20: een gewone rit tot de stop op de brug, en een rit met
// alarm onderweg. Kijkt of de buffers laden, start en stop op het goede moment komen (ook bij het alarm), de kraken met
// wisselende tussentijd, de overgang naar de brug, het stof rond de wielen, en dat de loop stil is als hij staat.
//   node tools/karavaan_geluid_test.js
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' };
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
  await p.waitForFunction(() => typeof setLevel === 'function' && typeof STAD_LEVELS !== 'undefined', null, { timeout: 120000 });
  await p.waitForTimeout(1000);
  for (const metAlarm of [false, true]){
    await p.evaluate(() => {
      const lv = JSON.parse(JSON.stringify(STAD_20)); lv.karavaan.dak = false;
      const i = STAD_LEVELS.indexOf(STAD_20); STAD_LEVELS[i] = lv; setLevel(i, STAD_LEVELS); STAD_LEVELS[i] = STAD_20;
      wantSound = true; beginPlay('medium');
    });
    await p.waitForFunction(() => !laadWacht && running && kv, null, { timeout: 180000 });
    await p.evaluate(() => {
      godMode = true; const s = document.getElementById('start'); if (s) s.style.display = 'none';
      exeAmirWeg = () => true; kvOpDak = () => true;   // verstopt: de karavaan ziet hem niet (alleen het alarm van de proef) geluidAc(true).resume();
      window.__log = []; window.__stof = 0; window.__wd = window.__wd || wdust.push; wdust.push = function(d){ if (kv && d.zweef === 9) __stof++; return __wd.apply(this, arguments); };
      const sp = window.__sp = window.__sp || kvWielSpeel; kvWielSpeel = (k, v) => { __log.push([+kv.tt.toFixed(2), k, +v.toFixed(2), +kv.v.toFixed(0)]); sp(k, v); };
            // Amir loopt mee met de kar, zodat je hem hoort
      clearInterval(window.__h); window.__h = setInterval(() => { if (kv){ world = kv.x + 700; ph = terrainH(world); } }, 30);
      window.__meet = []; clearInterval(window.__m);
      window.__m = setInterval(() => { if (!kv) return; const L = kvW.loop;
        __meet.push({ t: +kv.tt.toFixed(1), v: Math.round(kv.v), f: kv.fase, mix: +kvW.mix.toFixed(2), brug: kvOpBrug(kv.x),
          zand: L ? +L.g.rol_zand.gain.value.toFixed(3) : null, brugG: L ? +L.g.rol_brug.gain.value.toFixed(3) : null,
          toon: L ? +L.s.rol_zand.playbackRate.value.toFixed(3) : null }); }, 250);
    });
    if (metAlarm){
      await p.waitForFunction(() => kv.fase === 'rij' && kv.afst > 1200, null, { timeout: 60000 });
      await p.evaluate(() => kvAlarm());
    }
    await p.waitForFunction(() => kv.fase === 'staat', null, { timeout: 90000 });
    await p.waitForTimeout(1500);
    const r = await p.evaluate(() => ({ log: __log, meet: __meet, stof: __stof, buf: Object.keys(kvW.buf).sort(), loop: !!kvW.loop, ac: geluidAc().state }));
    console.log(metAlarm ? '--- met alarm' : '--- gewone rit', 'buffers', r.buf.join(','), 'ac', r.ac, 'stofwolkjes', r.stof);
    console.log('geluiden', JSON.stringify(r.log));
    const kort = r.meet.filter((m, i) => i % 4 === 0 || m.mix % 1 !== 0);
    for (const m of kort) console.log(JSON.stringify(m));
    if (r.buf.length !== 8) fout('niet alle buffers geladen: ' + r.buf);
    const n = k => r.log.filter(e => e[1] === k).length;
    if (n('start') !== 1) fout('start ' + n('start') + ' keer');
    if (n('stop') !== 1) fout('stop ' + n('stop') + ' keer');
    if (r.loop) fout('de loop speelt nog terwijl hij staat');
    if (!r.stof) fout('geen stof rond de wielen');
    const kr = r.log.filter(e => /kraak|hobbel/.test(e[1])).map(e => e[0]);
    const tus = kr.slice(1).map((t, i) => +(t - kr[i]).toFixed(2));
    console.log('tussentijden kraken', JSON.stringify(tus));
    if (kr.length < (metAlarm ? 2 : 3)) fout('te weinig kraken: ' + kr.length);
    if (!metAlarm && !r.meet.some(m => m.brug && m.mix === 1 && m.brugG > m.zand)) fout('geen overgang naar de brug te horen');
  }
  console.log(fouten ? fouten + ' FOUT' : 'OK');
  await b.close(); srv.close(); process.exit(fouten ? 1 : 0);
});
