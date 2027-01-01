// Proefrit voor de Mfezi uit een luik en van een dak (MFE_OP, Mfezi: Test 4, notities/mfezi-elite.md). Speelt beide opkomsten in de echte lus.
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
    await p.waitForFunction(() => !reinieren[0].op || mfeOpLaad(reinieren[0].op.soort)); await p.evaluate(() => pVast()); };
  const foto = async n => { if (!shots) return; await p.evaluate(() => { stil(false); tik(); }); await p.screenshot({ path: path.join(shots, n + '.jpg'), type: 'jpeg', quality: 90 }); await p.evaluate(() => stil(true)); };
  for (const [op, naam] of [[1, 'luik'], [2, 'dak']]){
    await begin(op);
    if (op === 1) zeg(await p.evaluate(() => !!mfeImgs.luik && !mfeImgs.dak && !mfeImgs.dreig), 'alleen de beelden van deze opkomst zijn geladen');
    await p.keyboard.down('ArrowLeft'); const uit = await p.evaluate(() => pTot(() => S.op && S.doe !== 'opwacht', 1600)); await p.keyboard.up('ArrowLeft');
    zeg(uit, naam + ': ze komt als Amir dichtbij is, ' + await p.evaluate(() => (Math.abs(world - S.x) / reinaA()).toFixed(1)) + ' Amir van de muur');
    if (op === 2){ await p.evaluate(() => pTot(() => S.op.fr >= 12)); await foto('dak_dreigt'); zeg(await p.evaluate(() => S.doe === 'dakdreig' && pTot(() => S.doe === 'klim')), 'dak: eerst dreigen, dan naar beneden'); }
    await p.evaluate(() => pTot(() => S.op.fr >= 30)); await foto(naam + '_muur');
    zeg(await p.evaluate(() => { const h = S.hp; mfeRaak(S, 'worp', 1); return S.hp === h && S.st !== 'vecht'; }), naam + ': op de muur is ze niet te raken');
    zeg(await p.evaluate(() => pTot(() => S.st === 'vecht') && !!S.op), naam + ': op straat is ze te raken');
    const sprong = await p.evaluate(() => { pTot(() => S.op.fr >= mfeData.anims[S.op.soort].n - 1); const x = S.x; pTot(() => !S.op); return Math.abs(S.x - x) / reinaA(); }); zeg(sprong < 0.03, naam + ': geen sprong naar het gevecht (' + sprong.toFixed(3) + ' Amir)'); await foto(naam + '_straat');
    zeg(await p.evaluate(() => pTot(() => S.doe === 'spuw')), naam + ': daarna spuwt ze');
    zeg(await p.evaluate(() => ['luik', 'dak', 'dakachter', 'dreig'].every(k => !mfeImgs[k])), naam + ': de beelden van de opkomst zijn weer vrij');
  }
  await begin(1); await p.keyboard.down('ArrowLeft'); await p.evaluate(() => pTot(() => S.doe === 'klim', 1600)); await p.keyboard.up('ArrowLeft'); await begin(1); await p.keyboard.down('ArrowLeft');
  zeg(await p.evaluate(() => pTot(() => S.doe === 'klim', 1600) && !!mfeImgs.luik), 'opnieuw beginnen terwijl ze klimt gaat goed'); await p.keyboard.up('ArrowLeft');
  await begin(3); zeg(await p.evaluate(() => !S.op && !S.geenPot), 'stand 3: gewoon uit de kruik');
  zeg(await p.evaluate(() => { MFE.zet.op = 0; mfeOpZak.rij = null; return [1, 2, 3, 4].map(() => makeMfeziElite(-2050, 1).op.soort).join() === 'luik,dak,luik,dak'; }), 'stand 0: om de beurt uit het luik en van het dak');
  zeg(!fouten.size, 'geen fouten of ontbrekende bestanden ' + [...fouten].join(' | '));
  console.log(mis ? mis + ' fout' : 'alles goed'); await b.close(); srv.close(); process.exit(mis ? 1 : 0);
});
