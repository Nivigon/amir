// De dichte hof staat stil (DICHT in index.html, "Wat dicht is staat stil" in notities/multiplayer.md): in solo Co-op maakt alles achter de dichte grens
// geen geluid, staan de figuren stil en wordt er niets van getekend, terwijl het beeld op straat precies gelijk blijft. Vlak voor het opengaan lopen ze weer
// (nog zonder geluid) en staan de platen klaar; open is alles zoals altijd, en na het dichtgaan staat het weer stil.
//   node tools/dichte_hof_test.js [--kaart dye|ishmul]      Exitcode 1 bij een misser
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), args = process.argv.slice(2), i = args.indexOf('--kaart'), kaart = i >= 0 ? args[i + 1] : 'dye';
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])), (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': TYPE[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(e ? '' : d); }));
srv.listen(0, '127.0.0.1', async () => {
  const br = await chromium.launch(), p = await br.newPage({ viewport: { width: 1536, height: 702 } }); let fout = 0;
  const zeg = (goed, naam, info) => { console.log((goed ? 'OK    ' : 'FOUT  ') + naam + (info === undefined ? '' : '  ' + JSON.stringify(info))); if (!goed) fout++; };
  p.on('pageerror', e => zeg(false, 'fout in de pagina: ' + e.message));
  await p.route(u => !u.href.startsWith('http://127.0.0.1'), r => r.abort());   // nooit een regel naar de echte testlog
  await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html', { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => typeof mpSoloOpen === 'function', null, { timeout: 120000 }); await p.waitForTimeout(1200);
  await p.evaluate(k => { mpSoloOpen(); pvp.inst.kaart = k; mpStart(); }, kaart);
  await p.waitForFunction(() => pvp && pvp.coop && running && !laadWacht, null, { timeout: 180000 });
  await p.evaluate(() => {
    setInterval(() => { invuln = 99; }, 200); window.T = { lach: 0, water: [] };
    kindLachSnd.play = () => { T.lach++; return Promise.resolve(); };
    const w = waterGeluid; waterGeluid = (d, hz) => { T.water.push(d); if (T.water.length > 20) T.water.shift(); w(d, hz); };
    T.foto = () => [Math.round(kind.x), kind.act, kind.fr, drp && Math.round(drp.x), drp && drp.fr, wd && Math.round(wd.x), wd && wd.fr].join(' ');
    T.grens = cliffAt().wall; T.sta = x => { world = x; ph = terrainH(x); onGround = true; };
    T.lachBij = () => { const k = kind.x, x = world; T.lach = 0; T.sta(T.grens - 100); kind.x = T.grens + 200; kindLach(); kind.x = k; T.sta(x); return T.lach; };   // vlak achter de grens: het hardst
  });
  await p.waitForTimeout(800);
  const a = await p.evaluate(() => T.foto()); await p.waitForTimeout(1500); const b = await p.evaluate(() => T.foto());
  zeg(a === b, 'dicht: het kind en de lopers staan stil', [a, b]);
  zeg(await p.evaluate(() => T.lachBij()) === 0, 'dicht: het kind is niet te horen, ook niet vlak achter de grens');
  const hof = await p.evaluate(() => waterenLijst().some(o => o.x > T.grens));
  if (hof){
    const v = await p.evaluate(() => { const L = waterenLijst().filter(o => o.x > T.grens), q = waterenLijst; waterenLijst = () => L; waterStap(0.001); const d = T.water[T.water.length - 1]; waterenLijst = q; return d; });
    zeg(v === 0, 'dicht: het water in de hof is niet te horen', v);
  }
  // een bevroren beeld twee keer: met de ruime rand van vroeger en met de nieuwe
  for (const dx of [-60, -700]){
    await p.evaluate(d => T.sta(T.grens + d), dx); await p.waitForTimeout(1800);
    const r = await p.evaluate(async () => {
      const pn = performance.now.bind(performance), vast = pn(), mr = Math.random, nr = zichtR, raf = window.requestAnimationFrame; let lus = null, n = 0;
      await new Promise(k => { window.requestAnimationFrame = f => { lus = f; k(); return 0; }; }); performance.now = () => vast; Math.random = () => 0.5;
      const od = ctx.drawImage; ctx.drawImage = function(){ n++; return od.apply(this, arguments); };
      const beeld = f => { zichtR = f; n = 0; lus(vast); const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(cv, 0, 0); return [n, g.getImageData(0, 0, c.width, c.height).data]; };
      const ruim = () => W / viewZoom() + W; beeld(ruim); beeld(ruim); const A = beeld(ruim), B = beeld(nr); let ver = 0;
      for (let i = 0; i < A[1].length; i += 4) if (Math.abs(A[1][i] - B[1][i]) + Math.abs(A[1][i + 1] - B[1][i + 1]) + Math.abs(A[1][i + 2] - B[1][i + 2]) > 2) ver++;
      ctx.drawImage = od; performance.now = pn; Math.random = mr; window.requestAnimationFrame = raf; zichtR = nr; raf(lus); return { ver, ruim: A[0], nu: B[0] };
    });
    zeg(r.ver === 0 && r.nu < r.ruim, 'dicht: het beeld op ' + dx + ' is gelijk, met minder tekenwerk', r);
  }
  await p.evaluate(() => { pvp.coop.ronde = 3; pvp.coop.fase = 'naarWinkel'; pvp.coop.klok = 4; }); await p.waitForTimeout(400);
  const c = await p.evaluate(() => T.foto()); await p.waitForTimeout(1500);
  const d = await p.evaluate(() => ({ f: T.foto(), lach: T.lachBij(), fase: pvp.coop.fase, beurt: HKL.beurt, klaar: HKL.klaar }));
  zeg(d.fase === 'naarWinkel' && d.f !== c && d.lach === 0 && d.klaar > 0, 'bijna open: ze lopen weer, zonder geluid, en de plaatjes worden klaargezet', d);
  await p.waitForFunction(() => wcNu(), null, { timeout: 15000 }); await p.evaluate(() => { stadTrapFade = null; });
  const e = await p.evaluate(() => { const x = kind.x; T.lach = 0; T.sta(x - 100); kindLach(); return { lach: T.lach, grens: dichtGrens() }; });
  zeg(e.lach === 1 && e.grens === null, 'open: het kind is te horen en niets is meer dicht', e);
  await p.evaluate(() => { T.sta(T.grens - 900); wcDicht(); mpcWinkelUit(); }); await p.waitForTimeout(2500);
  const f = await p.evaluate(() => T.foto()); await p.waitForTimeout(1200); const g = await p.evaluate(() => ({ f: T.foto(), lach: T.lachBij(), fase: pvp.coop.fase }));
  zeg(g.f === f && g.lach === 0, 'weer dicht: alles staat weer stil en zwijgt', [f, g]);
  await br.close(); srv.close(); process.exitCode = fout ? 1 : 0; setTimeout(() => process.exit(), 200);
});
