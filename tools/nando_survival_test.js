// N'dondo in Survival solo en in de sandbox (NAN_TEMPO, notities/nando.md): dezelfde versie als Test 3. Per map een echt gevecht, het hijgen (dubbel), het gouden
// zwaard, en zijn uitval en sprong langs het hele level, op de grond en op elke galerij: nooit in een ravijn, van een vloer af of door de poort van The Raid.
//   node tools/nando_survival_test.js [map voor de afdrukken] [--kaart=dye,toren,ishmul,raid,sandbox]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), args = process.argv.slice(2), shots = args.find(a => !a.startsWith('--')) || null;
const kaarten = ((args.find(a => a.startsWith('--kaart=')) || '').slice(8) || 'dye,toren,ishmul,raid,sandbox').split(',');
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; }
    const t = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg' }[path.extname(f)] || 'application/octet-stream';
    r.writeHead(200, { 'Content-Type': t }); r.end(d); });
}).listen(0, async () => {
  const browser = await chromium.launch(); let mis = 0;
  for (const K of kaarten){
    const p = await browser.newPage({ viewport: { width: 1280, height: 720 } }), fouten = new Set(); p.setDefaultTimeout(120000);
    const zeg = (ok, t) => { if (!ok) mis++; console.log((ok ? 'goed  ' : 'FOUT  ') + K + ': ' + t); };
    p.on('pageerror', e => fouten.add('fout: ' + e.message)); p.on('response', r => { if (r.status() === 404) fouten.add('404 ' + r.url()); });
    p.on('console', m => { if (m.type() === 'error' && !/ERR_|status of/.test(m.text())) fouten.add(m.text()); });
    await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html'); await p.waitForFunction(() => typeof mpSoloOpen === 'function' && typeof NANDO_LEVELS !== 'undefined'); await p.waitForTimeout(1200);
    if (K === 'sandbox'){ await p.evaluate(() => startSandbox()); await p.waitForFunction(() => sandbox && running && !laadWacht); await p.evaluate(() => document.querySelector('[data-spawn="nando"]').click()); }
    else {
      await p.evaluate(() => mpSoloOpen()); await p.waitForTimeout(600);
      await p.evaluate(K => { pvp.inst.kaart = K; mpStart(); }, K); await p.waitForFunction(() => pvp && pvp.coop && pvp.solo && running && !laadWacht); await p.waitForTimeout(1500);
      await p.evaluate(() => { const C = pvp.coop; C.fase = 'wacht'; C.klok = 1e9; C.rij = []; mpcSpawn({ k: 'nando', hard: false }); });
    }
    await p.waitForFunction(() => reinieren.some(s => s.nando) && nanData && nanKlaar());
    await p.evaluate(() => { godMode = true; window.N = () => reinieren.find(s => s.nando); const s = N(); s.hp = s.maxHp = 99; window.__a = new Set(); window.__t = setInterval(() => { const s = N(); if (s){ __a.add(s.anim + (s.tell > 0 ? '+wacht' : '') + (s.licht ? '*' : '')); const b = Math.floor(performance.now() / 2600); if (b !== window.__b){ window.__b = b; const m = (endWall() + cliffAt().wall) / 2; world = s.x + [3.8, 2.4, 1][b % 3] * reinaA() * (s.x < m ? 1 : -1); ph = vloerBij(world, 0); } } }, 30); });
    zeg(await p.evaluate(() => nanTempoAan() && nanFixAan() === !sandbox && ndoLaadt() && nanF('haal1')[2][1] !== nanData.anims.haal1[2][1]), 'de nieuwe versie staat aan');
    await p.waitForTimeout(16000);
    if (shots){ fs.mkdirSync(shots, { recursive: true }); await p.screenshot({ path: path.join(shots, K + '.png') }); }
    const a = await p.evaluate(() => { clearInterval(__t); return [...__a]; });
    zeg(a.some(q => /^(haal|springw).*wacht/.test(q)) && a.includes('hijg') && !a.some(q => /haal4/.test(q)), 'hij vecht, wacht in de aanloop, hijgt, en geen steek: ' + a.join(' '));
    const r = await p.evaluate(() => { const s = N(), uit = {}, D = 1 / 60; reiPl = reiPl || []; s.vrij = false; s.gezien = true; s.wacht = s.worpT = 1e9; s.inv = 0; s.leeg = s.licht = false; world = s.x + 3 * reinaA() * -Math.sign(s.x - (endWall() + cliffAt().wall) / 2 || 1);
      nanZet(s, 'worpk'); for (let i = 0; i < 300 && !(s.anim === 'hijg' && s.fr > 5); i++) updateNando(s, D, reiPl, reiCl); const h = s.hp; hitNando(s, 'steek'); uit.open = h - s.hp; for (let i = 0; i < 200; i++) updateNando(s, D, reiPl, reiCl); const h2 = s.hp; s.inv = 0; hitNando(s, 'steek'); uit.dicht = h2 - s.hp;
      for (let i = 0; i < 100; i++) updateNando(s, D, reiPl, reiCl); s.lad = 0.999; s.wacht = 0.1; s.base = vloerBij(s.x, s.base); ph = s.base; for (let i = 0; i < 200 && s.anim !== 'worpg'; i++) updateNando(s, D, reiPl, reiCl); uit.goud = s.anim + (s.licht ? '*' : ''); hitstop = 0; nanVlieg = []; return uit; });
    zeg(r.open === 2 && r.dicht === 1 && r.goud === 'worpg*', 'hijgend telt een klap dubbel, daarna enkel, en vol goud gooit hij de lichtworp ' + JSON.stringify(r));
    // langs het hele level, met 60 en met 20 beelden per seconde
    const v = await p.evaluate(() => { const k0 = nanKlink, st0 = nanStof, w0 = world, h0 = ph; nanKlink = () => {}; nanStof = () => {}; const s = N(), A = reinaA(), uit = { proeven: 0, mis: [], ver: 0 }, P = typeof raidPoortBlok === 'function' ? raidPoortBlok() : null;
      const plek = [], ver = sandbox ? 15 * A : Infinity, l = Math.max(w0 - ver, endWall() + 0.6 * A), r = Math.min(w0 + ver, cliffAt().wall - 0.6 * A); for (let x = l; x < r; x += 0.45 * A) plek.push([x, vloerBij(x, 0)]);
      if (level.stad) for (const f of stadVloeren()) if (f.right - f.left > A) for (const x of [f.left + 0.35 * A, f.left + 0.8 * A, (f.left + f.right) / 2, f.right - 0.8 * A, f.right - 0.35 * A]) if (x > l && x < r) plek.push([x, f.topH]);
      if (P) for (let q = 0.5; q < 2.6; q += 0.15) plek.push([Math.max(P.l, P.r) + q * A, 0], [Math.min(P.l, P.r) - q * A, 0]);
      for (const [x, b] of plek){ if (gatOp(x, b)) continue; for (const f of [1, -1]) for (const [a, hp] of [['haal1', 99], ['springw', 99], ['springw', 5], ['haal2x', 99]].concat(nanFixAan() ? [['haal2y', 99]] : [])) for (const D of [1 / 60, 1 / 20]){
        Object.assign(s, { x, base: b, hp, face: f, vrij: true, wacht: 1e9, inv: 0, tell: 0, houd: null, leeg: false, licht: false, st: 'vecht', opT: 0 }); s.base = vloerBij(x, b); const b0 = s.base; world = x + f * 9 * A; ph = s.base; ndoSlaat(s, a); s.houdT = 0.05; let laag = 0; uit.proeven++;
        for (let t = 0; t < 4.5 && /haal|springw/.test(s.anim); t += D){ const x1 = s.x, b1 = s.base; updateNando(s, D, reiPl, reiCl); laag = Math.min(laag, vloerBij(s.x, b1) - b1);
          if (gatOp(s.x, s.base)){ uit.mis.push('ravijn ' + a + ' ' + Math.round(x)); break; } if (P && s.base < CHAR_H * 0.5 && (x1 - (P.l + P.r) / 2) * (s.x - (P.l + P.r) / 2) < 0){ uit.mis.push('poort ' + a + ' ' + Math.round(x) + ' ' + D); break; } }
        if (laag < -0.6 * CHAR_H) uit.mis.push('valt ' + a + ' ' + Math.round(x) + ' h' + Math.round(b0) + ' ' + Math.round(laag)); if (s.x < endWall() || s.x > cliffAt().wall) uit.mis.push('rand ' + a + ' ' + Math.round(x)); uit.ver = Math.max(uit.ver, Math.abs(s.x - x) / A); } }
      nanKlink = k0; nanStof = st0; world = w0; ph = h0; uit.plekken = plek.length; uit.poort = !!P; return uit; });
    zeg(v.proeven > 100 && !v.mis.length && v.ver > 1, v.proeven + ' slagen op ' + v.plekken + ' plekken' + (v.poort ? ', ook bij de poort' : '') + ', hooguit ' + v.ver.toFixed(2) + ' Amir vooruit; mis: ' + v.mis.length + ' ' + v.mis.slice(0, 6).join('; '));
    zeg(!fouten.size, 'geen fouten in de console ' + [...fouten].slice(0, 4).join(' | ')); await p.close();
  }
  await browser.close(); srv.close(); process.exit(mis ? 1 : 0);
});
