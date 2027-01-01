// Proefrit voor de Mfezi met de takel uit het zijraam (MFE_OP, Mfezi: Test 4, notities/mfezi-elite.md). Speelt de opkomst in de echte lus.
//   node tools/mfezi_op_test.js [map voor de afdrukken]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), shots = process.argv[2] || null, T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
let mis = 0; const zeg = (ok, t) => { if (!ok) mis++; console.log((ok ? 'goed  ' : 'FOUT  ') + t); };
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])), (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': T[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(d); })).listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1920, height: 1080 } }), fouten = new Set(); p.setDefaultTimeout(30000);
  p.on('pageerror', e => fouten.add('fout: ' + e.message + ' ' + String(e.stack).split('\n')[1])); p.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) fouten.add(r.status() + ' ' + r.url()); });
  await p.route('**/script.google.com/**', r => r.abort());
  await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html'); await p.waitForFunction(() => typeof MFEZI_LEVELS !== 'undefined'); await p.waitForTimeout(400);
  await p.evaluate(() => {
    duoKeuze.wapen = 'speer'; window.__raf = window.requestAnimationFrame; window.__nu = performance.now.bind(performance);
    const P = CanvasRenderingContext2D.prototype, K = ['drawImage', 'fill', 'stroke', 'fillRect', 'fillText', 'strokeText'], O = K.map(k => P[k]);
    window.stil = v => K.forEach((k, i) => P[k] = v ? function(...a){ if (this.canvas.width < 1900) return O[i].apply(this, a); } : O[i]);   // zonder tekenen gaat de lus veel sneller
    window.pVast = () => { cancelAnimationFrame(lusId); window.requestAnimationFrame = () => 1; window.__k = performance.now(); performance.now = () => window.__k; last = window.__k; window.S = reinieren[0]; godMode = true; stil(true); };
    window.pLos = () => { stil(false); if (!window.__k) return;   // de echte lus weer aan, want laden loopt daarop; de klok loopt door vanaf waar de test was
      const af = window.__k - window.__nu(); performance.now = () => window.__nu() + af; window.requestAnimationFrame = f => window.__raf.call(window, () => f(performance.now())); last = performance.now(); lusId = 0; lusVraag(); };
    window.tik = (n = 1) => { for (let i = 0; i < n; i++){ window.__k += 1000 / 60; loop(window.__k); } };
    window.pTot = (f, max = 900) => { for (let i = 0; i < max; i++){ tik(); if (f()) return true; } return false; };
  });
  const begin = async op => { await p.evaluate(op => { pLos(); MFE.zet.op = op; setLevel(MFEZI_LEVELS.findIndex(l => l.mfeOp), MFEZI_LEVELS); duoKeuzeDoor = true; beginPlay('normal'); }, op);
    await p.waitForFunction(() => running && !laadWacht); await p.evaluate(() => { world = -900; }); await p.waitForFunction(() => reinieren.length && mfeData && mfeImgs && !laadJsonOpen && Array.isArray(mfeImgs.op));
    await p.waitForFunction(() => !reinieren[0].op || mfeOpLaad()); await p.evaluate(() => pVast()); };
  const foto = async n => { if (!shots) return; await p.evaluate(() => { stil(false); tik(); }); await p.screenshot({ path: path.join(shots, n + '.jpg'), type: 'jpeg', quality: 90 }); await p.evaluate(() => stil(true)); };
  await begin(1);
  zeg(await p.evaluate(() => !!S.op && !!mfeImgs.takel && !mfeImgs.dreig), 'ze wacht bij het raam, haar beelden zijn geladen'); await foto('rol_hangt');
  await p.keyboard.down('ArrowLeft'); const uit = await p.evaluate(() => pTot(() => S.doe === 'takel', 1600)); await p.keyboard.up('ArrowLeft');
  zeg(uit, 'ze komt als Amir dichtbij is, ' + await p.evaluate(() => (Math.abs(world - S.x) / reinaA()).toFixed(1)) + ' Amir van de muur');
  const a = await p.evaluate(() => { const a = mfeData.anims.takel; return { n: a.n, slip: a.slip, land: a.land, sis: a.sis, af: a.af }; });
  for (const [n, naam] of [[8, 'gluurt'], [a.slip - 10, 'kronkelt'], [a.land - 3, 'valt'], [a.land + 2, 'landt'], [a.sis - 20, 'rug'], [a.sis + 4, 'sist'], [a.af + 1, 'schiet_eraf'], [a.n - 8, 'op_straat']]){
    await p.evaluate(n => pTot(() => !S.op || S.op.fr >= n), n); await foto('takel_' + naam);
    if (naam === 'valt') zeg(await p.evaluate(() => { const h = S.hp; mfeRaak(S, 'worp', 1); return S.hp === h && S.st !== 'vecht'; }), 'aan de takel is ze niet te raken');
    if (naam === 'sist') zeg(await p.evaluate(() => mfeDrup.length > 0), 'bij het sissen vliegt er gif');
  }
  zeg(await p.evaluate(() => S.st === 'vecht' && !!S.op), 'eenmaal eraf is ze te raken');
  const sprong = await p.evaluate(() => { pTot(() => S.op.fr >= mfeData.anims.takel.n - 1); const x = S.x; pTot(() => !S.op); return Math.abs(S.x - x) / reinaA(); }); zeg(sprong < 0.03, 'geen sprong naar het gevecht (' + sprong.toFixed(3) + ' Amir)'); await foto('takel_straat');
  zeg(await p.evaluate(() => pTot(() => S.doe === 'spuw')), 'daarna spuwt ze'); zeg(await p.evaluate(() => !mfeImgs.takel && mfePlas.length > 0), 'de beelden van de takel zijn weer vrij, en haar gif ligt op straat');
  zeg(await p.evaluate(() => pTot(() => !Object.keys(mfeRolNa).length, 600)), 'de takel hijst de rol weer op'); await foto('rol_terug');
  await begin(1); await p.keyboard.down('ArrowLeft'); await p.evaluate(() => pTot(() => S.doe === 'takel', 1600)); await p.keyboard.up('ArrowLeft'); await begin(1); await p.keyboard.down('ArrowLeft');
  zeg(await p.evaluate(() => pTot(() => S.doe === 'takel', 1600) && !!mfeImgs.takel), 'opnieuw beginnen terwijl ze eraan hangt gaat goed'); await p.keyboard.up('ArrowLeft');
  await begin(2); zeg(await p.evaluate(() => !S.op && !S.geenPot), 'stand 2: uit de kruik');
  zeg(await p.evaluate(() => { MFE.zet.op = 0; mfeOpZak.rij = null; return [1, 2, 3, 4].map(() => makeMfeziElite(-2050, 1).op ? 'raam' : 'kruik').join() === 'raam,kruik,raam,kruik'; }), 'stand 0: om de beurt uit het raam en uit de kruik');
  zeg(!fouten.size, 'geen fouten of ontbrekende bestanden ' + [...fouten].join(' | '));
  console.log(mis ? mis + ' fout' : 'alles goed'); await b.close(); srv.close(); process.exit(mis ? 1 : 0);
});
