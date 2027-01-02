// Op een dak staat iedereen achter de kartels (stadKanteelVoor; Tom, 2-1-2027): staat elke soort die over de lijn gaat (MPC_LIJSTEN) en elke
// vijandlijst in stadKanteelLijsten, en tekent het spel voor elk van hen de muur nog eens over zijn voeten? Ook: geen schaduw op de muur.
//
//   node tools/kanteel_test.js [map]        map: daar komt een schermbeeld van 1536x702 in
const fs = require('fs'), path = require('path'), http = require('http'), { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..'), map = process.argv[2];
const T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
let mis = 0; const zeg = (ok, naam, uit) => { if (!ok) mis++; console.log((ok ? 'OK    ' : 'FOUT  ') + naam + (uit !== undefined ? '  ' + JSON.stringify(uit) : '')); };
(async () => {
  const s = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': T[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
  await new Promise(o => s.listen(0, '127.0.0.1', o));
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1536, height: 702 } }), fout = []; p.on('pageerror', e => fout.push(e.message));
  await p.goto('http://127.0.0.1:' + s.address().port + '/index.html'); await p.waitForFunction(() => typeof mpSoloOpen === 'function' && typeof JAS_COOP !== 'undefined'); await p.waitForTimeout(800);
  await p.evaluate(() => { mpSoloOpen(); pvp.inst.modus = 'coop'; pvp.inst.kaart = 'dye'; for (const q of MP_SOORTEN) pvp.inst.coop.vij[q.k] = ['jasusi', 'bandiet', 'reinier'].includes(q.k) ? 'aan' : 'uit'; mpStart(); });
  await p.waitForFunction(() => running && !laadWacht && pvp && pvp.coop && pvp.coop.ronde >= 1 && ['sluip', 'idle'].every(k => jasBank[k] && jasBank[k].every(q => !q || imgReady(q))), null, { timeout: 100000 });
  await p.evaluate(() => { wvLaad(); });
  await p.waitForTimeout(3000);
  const r = await p.evaluate(() => {
    cancelAnimationFrame(lusId); window.requestAnimationFrame = () => 1; window.K = performance.now(); performance.now = () => K; last = K; godMode = true; mpcSpawn = () => {};
    const L = stadKanteelLijsten(), alle = { snakes, scorps, panthers, hyenas, bandieten, schildmannen, zweepmannen, kooimannen, kruisbogen, fosforSlangen, reinieren, jasusis, wvLijst, kwLijst, carLijst };
    const mist = Object.keys(alle).filter(k => !L.includes(alle[k])), d = mpcTonPlekken().filter(d => d.dak > 700)[0], q = stadDakPlek(d.x, d.dak), h = q.h, x = Math.round((q.p.left + q.p.right) / 2), br = (q.p.right - q.p.left) * 0.42;
    for (const k in alle) alle[k].length = 0; for (const t of tonnen) t.weg = true;
    const maak = [['jasusis', () => makeJasusi(x - 0.45 * br, 1, false)], ['bandieten', () => makeBandiet(x + 0.45 * br, 1)], ['reinieren', () => makeReinier2(x + br, 1)], ['wvLijst', () => makeWachtv(x - br, 1)]];
    const uit = {}, clips = []; const zetAmir = () => { world = x; ph = camFloor = h; onGround = true; jump = null; pvh = 0; camEase = null; camVast = true; lives = 99; };
    for (let i = 0; i < 20; i++){ zetAmir(); K += 33; loop(K); }
    for (const [n, f] of maak){ const o = f(); o.base = h; o.vrij = true; alle[n].push(o); window['proef_' + n] = o; }
    const zet = () => { for (const [n] of maak){ const o = window['proef_' + n]; o.base = h; o.alpha = 1; if (!alle[n].includes(o)) alle[n].push(o); } };
    for (let i = 0; i < 3; i++){ zetAmir(); zet(); K += 1; loop(K); }
    // welke stroken tekent stadKanteelVoor over: de vakken in zijn clip
    const re = ctx.rect, sk = stadKanteelVoor; let aan = false; ctx.rect = function(a, c, w, g){ if (aan) clips.push([a, a + w]); return re.call(ctx, a, c, w, g); };
    let cx0 = 0; stadKanteelVoor = function(g, s, cx){ aan = true; const n = clips.length; sk(g, s, cx); aan = false; if (clips.length > n) cx0 = cx - world; };
    zetAmir(); zet(); K += 1; loop(K); ctx.rect = re; stadKanteelVoor = sk;
    for (const [n] of maak){ const o = window['proef_' + n], X = cx0 + o.x; uit[n] = { hoogte: Math.round(o.base - h), strook: clips.some(c => c[0] < X - 20 && c[1] > X + 20), schaduwWeg: stadAchterKanteel(o.x, o.base) }; }
    return { mist, uit };
  });
  zeg(!r.mist.length, 'elke vijandlijst staat in stadKanteelLijsten', r.mist);
  for (const k in r.uit) zeg(r.uit[k].strook && r.uit[k].schaduwWeg && !r.uit[k].hoogte, k + ': achter de kartels, zonder schaduw op de muur', r.uit[k]);
  if (map){ fs.mkdirSync(map, { recursive: true }); await p.screenshot({ path: path.join(map, 'kanteel.png') }); }
  zeg(!fout.length, 'geen fouten', fout.slice(0, 4)); await b.close(); s.close(); console.log(mis ? mis + ' FOUT' : 'alles OK'); process.exit(mis ? 1 : 0);
})();
