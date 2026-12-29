// De steek van Jasusi in vijf stukken (JAS_STEEK, regel 23), in Test 108, stap voor stap (vast 1/60 s): hoe lang elk stuk duurt,
// hoe ver hij naar voren schiet, of stilstaan raak is en op tijd achteruit lopen niet, en of een gast in Co-op alle beelden van de stoot ziet.
// node tools/jasusi_steek_test.js [uitmap]     met een uitmap ook beelden, 60 per seconde (Amir blijft staan)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), UIT = process.argv[2] || null;
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.css': 'text/css' };
let mis = 0; const meld = (ok, t) => { if (!ok) mis++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])), (e, d) => {
  if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(d); }));
async function kant(b){
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }), fout = [];
  p.setDefaultTimeout(25000); p.on('pageerror', e => fout.push(e.message));
  await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
  await p.waitForFunction(() => typeof setLevel === 'function' && typeof TEST_108 !== 'undefined'); await p.waitForTimeout(800);
  await p.evaluate(() => { setLevel(TEST_LEVELS.indexOf(TEST_108), TEST_LEVELS); duoKeuzeDoor = true; beginPlay('normal'); });
  await p.waitForFunction(() => running && !laadWacht); await p.waitForTimeout(1500);
  // de lus stil zetten: vanaf nu tikt de test zelf, met een vaste klok
  await p.evaluate(() => { cancelAnimationFrame(lusId); window.requestAnimationFrame = () => 1; window.__k = performance.now(); performance.now = () => window.__k; last = window.__k;
    window.tik = () => { window.__k += 1000 / 60; loop(window.__k); };
    window.stel = (A, set) => { lives = 99; invuln = 0; hurt = 0; knock = 0; hitstop = 0; dead = false; const s = makeJasusi(world - A * reinaA(), -1, false); s.base = 0; s.face = 1; s.gezien = true; s.cool = 0; if (set) s.set = set;
      jasusis.length = 0; jasusis.push(s); return s; }; });
  await p.waitForFunction(() => ['idle', 'ren', 'inzet', 'aanval', 'herstel'].every(k => jasBank[k] && jasBank[k].every(q => !q || imgReady(q))));
  // achteruit: zoveel s na het begin van de aanval loopt Amir weg op zijn loopsnelheid (null: hij blijft staan)
  const speel = achteruit => p.evaluate(achteruit => { const s = stel(3, 'ren'), w0 = world; let t = 0, tA = null, raakT = null; const log = [], v = lives; let w = w0;
    for (let i = 0; i < 60 * 8; i++){ if (tA !== null && achteruit !== null && t - tA >= achteruit) w += reinaAmirV() / 60; world = w; const voor = s.state; tik(); if (hitstop > 0) { if (raakT === null) raakT = t - tA; hitstop = 0; } t += 1 / 60;
      if (voor !== 'aanval' && s.state === 'aanval') tA = t; if (raakT === null && lives < v) raakT = t - tA; if (tA !== null) log.push([s.state, s.frame, s.x / reinaA(), +(t - tA).toFixed(3)]);
      if (s.state === 'idle' && tA !== null) break; }
    world = w0; return { log, raakT, raak: lives < v, ver: Math.abs(w0 - s.x) / reinaA() }; }, achteruit);
  const r = { stil: [], weg: [], fout }; for (let i = 0; i < 3; i++) r.stil.push(await speel(null)); for (let i = 0; i < 3; i++) r.weg.push(await speel(0.25));
  // de vaart van zijn ren: in Test 108 een eigen (level.jasRen), zonder dat veld de gewone (JAS.renPx)
  r.ren = await p.evaluate(() => { const meet = () => { const s = stel(6, 'ren'), w0 = world, x0 = s.x; for (let i = 0; i < 30; i++){ world = w0; tik(); } return Math.abs(s.x - x0) / 0.5; };
    const hier = meet(), v = level.jasRen; level.jasRen = 0; const gewoon = meet(); level.jasRen = v; return { hier, gewoon }; });
  // de gast: elke 3 beelden (20 Hz) komt de stand van de host binnen, zoals mpcStandLees; daartussen loopt jasGastStap
  r.gast = await p.evaluate(() => { const H = stel(3, 'ren'), w0 = world, G = {}, zag = []; let verschil = 0;
    for (let i = 0; i < 400; i++){ world = w0; lives = 99; tik(); hitstop = 0;
      if (i % 3 === 0) for (const k of ['x', 'state', 'set', 'frame', 'acc', 'steekN', 'houd', 'face', 'base']) G[k] = H[k];
      jasusis.length = 0; jasusis.push(G); jasGastStap(1 / 60); jasusis.length = 0; jasusis.push(H);
      if (G.state === 'aanval'){ if (zag[zag.length - 1] !== G.frame) zag.push(G.frame); if (H.state === 'aanval') verschil = Math.max(verschil, Math.abs(JAS_STEEK.reeks.findIndex(q => q[0] === G.frame) - JAS_STEEK.reeks.findIndex(q => q[0] === H.frame))); }
      if (H.state === 'herstel') break; }
    return { zag, verschil }; });
  if (UIT){
    const map = UIT; fs.mkdirSync(map, { recursive: true });
    await p.evaluate(() => { stel(3.4, 'ren'); window.__w = world; jasZakken.houd = [.4]; jasZakken.vloek = [0, 0, 0]; });
    for (let i = 0; i < 230; i++){ await p.evaluate(() => { world = __w; knock = 0; tik(); }); await p.screenshot({ path: path.join(map, String(i).padStart(3, '0') + '.jpg'), type: 'jpeg', quality: 88 }); }
  }
  await p.close(); return r;
}
srv.listen(0, async () => {
  const b = await chromium.launch();
  try {
    const n = await kant(b);
    const duur = (l, f) => (l.filter(q => q[0] === 'aanval' && f(q[1])).length / 60).toFixed(2);
    for (const q of n.stil){ const a = q.log.filter(l => l[0] === 'aanval');
      console.log(`aanloop ${duur(q.log, f => f <= 27)}, versnelling ${duur(q.log, f => f > 27 && f < 75)}, haal ${duur(q.log, f => f >= 75 && f < 122)}, klap ${duur(q.log, f => f === 122)} s; raak na ${q.raakT}; naar voren ${Math.abs(a[a.length - 1][2] - a[0][2]).toFixed(2)} Amir; eind op ${q.ver.toFixed(2)} Amir`); }
    meld(n.stil.every(q => q.raak), 'blijf je staan, dan raakt hij');
    meld(n.weg.every(q => !q.raak), 'loop je een kwart seconde na het begin achteruit, dan mist hij');
    meld(n.stil.every(q => +duur(q.log, f => f <= 27) >= 0.38), 'de aanloop duurt lang genoeg om te lezen');
    meld(n.stil.every(q => q.ver > 0.3), 'hij gaat niet in Amir staan');
    meld(Math.abs(n.ren.hier - 400) < 15 && Math.abs(n.ren.gewoon - 275) < 12, `hij rent hier ${n.ren.hier.toFixed(0)} px/s, elders ${n.ren.gewoon.toFixed(0)}`);
    const stoot = n.gast.zag.filter(f => f > 27);
    meld(stoot.length >= 7, 'gast: hij ziet de stoot beeld voor beeld (' + stoot.join(' ') + ')');
    meld(n.gast.verschil <= 2, 'gast: hooguit twee beelden verschil met de host (' + n.gast.verschil + ')');
    meld(!n.fout.length, 'geen fouten ' + n.fout.join(' | '));
  } catch (e){ mis++; console.log('FOUT ' + e.message); }
  await b.close(); srv.close(); console.log(mis ? mis + ' FOUT' : 'alles OK'); process.exit(mis ? 1 : 0);
});
