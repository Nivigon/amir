// Blijft alles binnen een gesloten ruimte (RUIMTE in index.html, "Een gesloten ruimte houdt alles binnen" in notities/kamers.md)?
// Hij vult de effectenlaag (vsTeken) in een keer helemaal met magenta. Wat er dan voorbij de muur nog magenta is, kan een effect daar ooit laten
// zien. Zo hoeft niet elk effect los bekeken te worden. Daarna gooit hij in elke kamer een speer naar beide muren: die blijft binnen en is te pakken.
//   node tools/ruimte_test.js [--deel kamers|speer|geheim|kelder] [--shots map]      Exitcode 1 bij een misser
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), args = process.argv.slice(2), opt = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const deel = opt('--deel'), shots = opt('--shots'), doe = d => !deel || deel === d;
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])), (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': TYPE[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(d); }));
srv.listen(0, '127.0.0.1', async () => {
  const br = await chromium.launch(); let fout = 0; const fouten = new Set();
  const zeg = (goed, naam, info) => { console.log((goed ? 'OK    ' : 'FOUT  ') + naam + (goed || info === undefined ? '' : '  ' + JSON.stringify(info))); if (!goed) fout++; };
  const open = async (naam, wapen) => {
    const p = await br.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', e => fouten.add(e.message.split('\n')[0]));
    await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html'); await p.waitForFunction(() => typeof setLevel === 'function' && typeof STAD_LEVELS !== 'undefined', null, { timeout: 120000 }); await p.waitForTimeout(500);
    await p.evaluate(([naam, w]) => { const L = STAD_LEVELS.find(l => l.name.startsWith(naam + ':')); setLevel(STAD_LEVELS.indexOf(L), STAD_LEVELS); duoKeuze.wapen = w; wapenKeuzeLevel(L); beginPlay('medium'); }, [naam, wapen]);
    await p.waitForFunction(() => running && !laadWacht, null, { timeout: 90000 }); await p.waitForTimeout(900);
    // magenta: alles wat de effectenlaag kan raken. meet: hoeveel magenta staat er links van l en rechts van r (schermpx binnen de zoom)
    await p.evaluate(() => { const o = vsTeken; vsTeken = function(...a){ o(...a); if (window.__m){ ctx.save(); ctx.globalAlpha = 1; ctx.fillStyle = '#ff00ff'; ctx.fillRect(-9000, -9000, 20000, 20000); ctx.restore(); } };
      window.__meet = (l, r, hoog) => { const c = ctx.canvas, z = viewZoom(), k = c.width / W, X = x => Math.round((W / 2 + (x - W / 2) * z) * k), d = ctx.getImageData(0, 0, c.width, c.height).data; let n = 0, in_ = 0;
        for (let y = 0; y < c.height; y += 3) for (let x = 0; x < c.width; x += 3){ const i = (y * c.width + x) * 4; if (d[i] > 40 && d[i + 1] < d[i] * 0.3 && d[i + 2] > d[i] * 0.45){ if (x < X(l) - 3 || x > X(r) + 3) n++; else in_++; } } return { buiten: n, binnen: in_ }; }; });
    return p;
  };
  const foto = async (p, n) => { if (shots){ fs.mkdirSync(shots, { recursive: true }); await p.screenshot({ path: path.join(shots, n + '.png') }); } };
  const zet = (p, id, X) => p.evaluate(([id, X]) => { window.__m = false; stadTrapFade = null; const b = kamerId(id), k = Math.sign(X); world = kamerX(b, k * (kamerRW(b.kamer) - (k < 0 ? 45 : 130))); ph = 0; onGround = true; jump = null; facing = k || -1; kwTrapZet(null); winkelGeheim.achter = k < 0 && !!b.kamer.winkel; dukaRegie = null; }, [id, X]);
  const taken = [];
  if (doe('kamers')) taken.push((async () => {
    const p = await open('Stad 23', 'vuur');
    for (const id of await p.evaluate(() => binnenLijst().filter(b => b.kamer.soort === 'stad').map(b => b.kamer.id))) for (const k of [-1, 1]){
      await zet(p, id, k); await p.waitForTimeout(450); await p.evaluate(() => { window.__m = true; }); await p.waitForTimeout(120);
      const m = await p.evaluate(([id, k]) => { const b = kamerId(id), K = b.kamer, G = kamerG, f = X => W / 2 + (kmX(X, KAMER.SA) - KAMER.VX) * G.k, d = z => z && !z.deur ? 9999 : 0;
        return __meet(f(-kamerRW(K)) - d(K.links), f(kamerRW(K)) + d(K.rechts)); }, [id, k]);
      await foto(p, id + (k < 0 ? '_links' : '_rechts')); zeg(m.buiten === 0 && m.binnen > 500, id + (k < 0 ? ' links' : ' rechts') + ': niets voorbij de muur of de dichte deur', m);
    }
    await p.close();
  })());
  if (doe('speer')) for (const helft of [0, 1, 2]) taken.push((async () => {
    const p = await open('Stad 23', 'speer'); await zet(p, 'huis', -300); await p.waitForTimeout(1500);
    for (const id of (await p.evaluate(() => binnenLijst().map(b => b.kamer.id))).filter((_, i) => i % 3 === helft)) for (const k of [-1, 1]){
      await p.evaluate(async ([id, k]) => { stadTrapFade = null; const b = kamerId(id), K = b.kamer; world = kamerX(b, K.winkel ? K.winkel.r + 120 : k * 60); ph = 0; onGround = true; jump = null; facing = k; kwTrapZet(null); winkelGeheim.achter = false; dukaRegie = null;
        rugSperen.length = 0;   // anders trekt hij na de worp zijn reservespeer
        jav = null; jav2 = null; spearX = spearH = null; spear = spearFound = true; setSpearLabel(); }, [id, k]); await p.waitForTimeout(350);
      for (let i = 0; i < 4; i++){ await p.evaluate(k => { facing = k; }, k); await p.keyboard.down(' '); await p.waitForTimeout(450); await p.keyboard.up(' '); if (await p.waitForFunction(() => jav, null, { timeout: 1200 }).then(() => true, () => false)) break; }   // de eerste keer laden de beelden van de worp nog
      await p.waitForFunction(() => jav && jav.state === 'grond', null, { timeout: 9000, polling: 50 }).catch(() => {});
      const s = await p.evaluate(id => { const b = kamerId(id), K = b.kamer, rw = kamerRW(K) || (K.rechts ? 344 : 375), lw = kamerRW(K) || (K.links ? 344 : 375); return jav ? { staat: jav.state, X: Math.round((jav.x - b.X0) / b._u), l: K.winkel ? K.winkel.r : -lw, r: rw } : { spear, spearFound, spearX, world: Math.round(world), b: b.kamer.id, javLost }; }, id);
      zeg(!!s && s.staat === 'grond' && s.X >= s.l - 1 && s.X <= s.r + 1, id + (k < 0 ? ' links' : ' rechts') + ': een geworpen speer blijft binnen en valt op de vloer', s); await foto(p, 'speer_' + id + (k < 0 ? '_links' : '_rechts'));
    }
    await p.close();
  })());
  if (doe('geheim')) taken.push((async () => {
    const p = await open('Stad 27', 'vuur');
    for (const k of [-1, 1]){
      await p.evaluate(k => { window.__m = false; const S = HAVEN.geheim; hvG = { fase: 'kamer', y0: null }; world = vhX((k < 0 ? S.kamer[0] + 0.5 : S.kamer[1] - 0.5) - HAVEN.nul); ph = hvGVloer(); onGround = true; jump = null; facing = k; }, k); await p.waitForTimeout(900);
      await p.evaluate(() => { window.__m = true; }); await p.waitForTimeout(150);
      const m = await p.evaluate(() => { const S = HAVEN.geheim.kamer, f = a => W / 2 + vhX(a - HAVEN.nul) - (camSwap !== null ? camSwap : world); return { ...__meet(-9999, 9999), kamer: hvGKamer(), l: f(S[0]), r: f(S[1]) }; });
      await foto(p, 'geheim' + (k < 0 ? '_links' : '_rechts')); const w = await p.evaluate(([l, r]) => { const c = ctx.canvas; return { b: (r - l) * viewZoom() * c.width / W, h: (HAVEN.geheim.vloer + RUIMTE.marge - HAVEN.geheim.top) * CHAR_H * nowScale() * viewZoom() * c.width / W }; }, [m.l, m.r]);
      zeg(m.kamer && m.binnen > 500 && m.binnen < w.b * w.h / 9 * 1.03, 'de geheime ruimte in de haven' + (k < 0 ? ' links' : ' rechts') + ': niet meer magenta dan de ruimte groot is', { ...m, max: Math.round(w.b * w.h / 9) });
    }
    // de rand volgt de geschilderde muur, en van buiten zie je niets van wat er binnen op de vloer brandt of ligt (bij de steiger ervoor wel)
    const punt = (a, y) => p.evaluate(([a, y]) => { const c = ctx.canvas, T = window.__T, X = Math.round(T.a * hvGM.x(a) + T.e), Y = Math.round(T.d * hvGM.y(y) + T.f); if (X < 0 || Y < 0 || X >= c.width || Y >= c.height) return 'uit beeld';
      const d = ctx.getImageData(X, Y, 1, 1).data; return d[0] > 40 && d[1] < d[0] * 0.3 && d[2] > d[0] * 0.45; }, [a, y]);
    await p.evaluate(() => { const o = vsTeken; vsTeken = function(...a){ window.__T = ctx.getTransform(); o(...a); }; }); await p.waitForTimeout(200);
    const S = await p.evaluate(() => HAVEN.geheim); let rand = [];
    for (const y of [1.2, 1.7, 2.2]) rand.push(await punt(S.kamer[1] - 0.03, y), await punt(S.kamer[1] - 0.25, y));
    zeg(rand.join() === 'false,true,false,true,false,true', 'de geheime ruimte in de haven: de rand volgt de geschilderde muur', rand);
    await p.evaluate(() => { window.__m = false; hvG = { fase: null, y0: null }; world = vhX(27.6 - HAVEN.nul); ph = camFloor = hvYH(1.9); pvh = 0; onGround = false; jump = null; }); await p.waitForTimeout(1500); await p.evaluate(() => { window.__m = true; }); await p.waitForTimeout(150); await foto(p, 'geheim_buiten');
    const bui = [await punt(29, S.vloer - 0.1), await punt(31, S.vloer - 0.1), await punt(29, 1.6), await punt(28, S.vloer - 0.1)];
    zeg(bui.join() === 'false,false,true,true', 'de geheime ruimte in de haven: van buiten verborgen, op de steiger ervoor niet', bui);
    await p.close();
  })());
  if (doe('kelder')) for (const naam of ['Stad 24', 'Stad 29']) taken.push((async () => {
    const p = await open(naam, 'vuur');
    if (!await p.evaluate(() => !!(level.verfhof && level.verfhof.kelder != null))) zeg(false, naam + ' heeft geen kelder');
    else for (const k of [-1, 1]){
      await p.evaluate(k => { window.__m = false; world = vhkX(k < 0 ? VKELDER.l + 0.5 : 11); ph = 0; onGround = true; jump = null; facing = k; }, k); await p.waitForTimeout(900); await p.evaluate(() => { window.__m = true; }); await p.waitForTimeout(150);
      const m = await p.evaluate(() => { const c = camSwap !== null ? camSwap : window.__cam || world; return { ...__meet(-9999, 9999), in_: vhkNu() }; }); await foto(p, 'kelder_' + naam.slice(-2) + (k < 0 ? '_links' : '_rechts')); zeg(m.in_ && m.binnen > 500, naam + ', de kelder' + (k < 0 ? ' links' : ' rechts') + ' (kijk naar het beeld)', m);
    }
    await p.close();
  })());
  await Promise.all(taken); zeg(!fouten.size, 'geen fouten in de console', [...fouten]);
  await br.close(); srv.close(); process.exitCode = fout ? 1 : 0; setTimeout(() => process.exit(), 200);
});
