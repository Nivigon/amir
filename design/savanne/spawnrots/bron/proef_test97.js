// Stijlproef van de spawnrots in Test 97 (alleen in de browser, de HTML blijft onaangeroerd).
// Zet de rots als KOPJE-soort (de rots is achtergrond) met zijn twee richels als loopvlak, naast het kopje van Test 97
// en een hut, en maakt schermafdrukken met Amir voor elke opening en op elke richel, en met de kei dicht en weg.
// node design/savanne/spawnrots/bron/proef_test97.js   (schrijft proef_*.jpg in deze map)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const HIER = __dirname, ROOT = path.resolve(HIER, '../../../..');
const M = JSON.parse(fs.readFileSync(path.join(HIER, 'maten.json'), 'utf8'));   // de maten uit de README, in px van de plaat

const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; }
    r.writeHead(200, {'Content-Type': {'.html':'text/html','.js':'text/javascript','.png':'image/png','.json':'application/json','.webp':'image/webp','.jpg':'image/jpeg','.mp3':'audio/mpeg','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream'}); r.end(d); }); })
.listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const fouten = new Set();
  p.on('pageerror', e => fouten.add('fout: ' + e.message));
  p.on('response', r => { if (r.status() >= 400) fouten.add(r.status() + ' ' + r.url()); });
  await p.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html');
  await p.waitForFunction(() => typeof setLevel === 'function' && typeof TEST_LEVELS !== 'undefined');
  await p.waitForTimeout(1500);
  await p.evaluate(() => { const i = TEST_LEVELS.findIndex(d => d.name === 'Test 97: Stijlproef'); setLevel(i, TEST_LEVELS); beginPlay('medium'); });
  await p.waitForFunction(() => typeof running !== 'undefined' && running && !laadWacht, null, { timeout: 120000 });
  await p.waitForTimeout(1500);
  const X = -7200;                                    // midden van de rots in de wereld
  await p.evaluate(([X, M]) => {
    const k = CHAR_H / M.amir;                        // wereld per px van de plaat
    KOPJE.soort.spawnrots = { src: 'design/savanne/spawnrots/spawnrots.png', w: M.w, h: M.h, grond: M.grond, k };
    level.kopjes.push({ x: X, soort: 'spawnrots', richels: [] });
    const wx = px => X + (px - M.w / 2) * k, hh = py => (M.grond - py) * k;
    window.__sp = { wx, hh, k };
    for (const r of [M.boven, M.rechts])
      level.zwevers = (level.zwevers || []).concat([{ l: wx(r.l), r: wx(r.r), h: hh(r.loop), onder: hh(r.loop) - 30, look: 'geen', kopje: true }]);
    // ruimte maken: het decor tussen het kopje en de hutten weg, een hut rechts van de rots
    level.props = level.props.filter(q => !(q.x < -5500 && q.x > -8000));
    level.loopPutten = [];
    const reg = (naam, src, h, sink) => { const im = new Image(); im.src = src; propImg[naam] = im;
      im.onload = () => { PROPS[naam] = { src, h, sink, placeOnly: true, lui: true, r: im.naturalWidth / im.naturalHeight, naam }; }; };
    reg('sp_kei', 'design/savanne/spawnrots/kei.png', M.kei.h / M.amir, M.kei.zak / M.kei.h);
    reg('sp_gruis', 'design/savanne/spawnrots/kei_gruis.png', M.gruis.h / M.amir, 0.12);
    level.props.push({ x: -6150, kind: 'hut_rond', scale: 1, flip: false, far: false, y: 0 });
    level.camera = false; level.view = 0.5;
    for (const s of ['#hint', '#lives', '#hudrij', '#actiebalk', '#pausebtn', '#stijlproef', '#tipbox']) document.querySelectorAll(s).forEach(e => e.style.display = 'none');
  }, [X, M]);
  await p.waitForTimeout(1500);
  const zet = async (px, py, kei, gruis, naam, f) => {
    await p.evaluate(([px, py, kei, gruis, f, M]) => {
      const S = window.__sp;
      level.props = level.props.filter(q => q.kind !== 'sp_kei' && q.kind !== 'sp_gruis');
      if (kei) level.props.push({ x: S.wx(M.kei.x), kind: 'sp_kei', scale: 1, flip: false, far: false, y: 0 });
      if (gruis) level.props.push({ x: S.wx(M.kei.x), kind: 'sp_gruis', scale: 1, flip: false, far: false, y: 0 });
      world = S.wx(px); ph = py == null ? 0 : S.hh(py); pvh = 0; onGround = true; facing = f; fell = false;
    }, [px, py, kei, gruis, f, M]);
    await p.waitForTimeout(700);
    await p.screenshot({ path: path.join(HIER, 'proef_' + naam + '.jpg'), type: 'jpeg', quality: 90 });
    console.log('proef_' + naam + '.jpg');
  };
  const lo = M.links, ro = M.rechts_open;
  await zet((lo.l + lo.r) / 2, null, false, false, 'open_links', -1);
  await zet((ro.l + ro.r) / 2, null, false, false, 'open_rechts', 1);
  await zet((M.rechts.l + M.rechts.r) / 2, M.rechts.loop, false, false, 'richel_rechts', 1);
  await zet((M.boven_open.l + M.boven_open.r) / 2, M.boven.loop, false, false, 'open_boven', -1);
  await zet(M.boven.l + 90, M.boven.loop, false, false, 'richel_boven', -1);
  await zet(M.kei.x + 330, null, true, false, 'kei_dicht', -1);
  await zet(M.kei.x + 330, null, false, true, 'kei_weg', -1);
  console.log([...fouten].join('\n') || 'geen fouten');
  await b.close(); srv.close();
});
