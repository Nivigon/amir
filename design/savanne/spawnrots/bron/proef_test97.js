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
  const X = -6700;                                    // midden van de rots in de wereld
  await p.evaluate(([X, M]) => {
    const k = CHAR_H / M.amir;                        // wereld per px van de plaat
    KOPJE.soort.spawnrots = { src: 'design/savanne/spawnrots/spawnrots.png', w: M.w, h: M.h, grond: M.grond, k };
    // de achtergrond (een grotere rotsformatie) eerst, dan de rots erop
    const A = M.achtergrond;
    KOPJE.soort.sp_achter = { src: 'design/savanne/spawnrots/achtergrond.png', w: A.w, h: A.h, grond: A.grond, k };
    level.kopjes.push({ x: X + (A.dx + A.w / 2 - M.w / 2) * k, soort: 'sp_achter', richels: [] });
    level.kopjes.push({ x: X, soort: 'spawnrots', richels: [] });
    const wx = px => X + (px - M.w / 2) * k, hh = py => (M.grond - py) * k;
    window.__sp = { wx, hh, k };
    for (const r of [M.boven, M.rechts])
      level.zwevers = (level.zwevers || []).concat([{ l: wx(r.l), r: wx(r.r), h: hh(r.loop), onder: hh(r.loop) - 30, look: 'geen', kopje: true }]);
    // ruimte maken: het decor tussen het kopje en de hutten weg, een hut rechts van de rots
    level.props = level.props.filter(q => !(q.x < -4600 && q.x > -8000));
    level.loopPutten = [];
    const reg = (naam, src, h, sink) => { const im = new Image(); im.src = src; propImg[naam] = im;
      im.onload = () => { PROPS[naam] = { src, h, sink, placeOnly: true, lui: true, r: im.naturalWidth / im.naturalHeight, naam }; }; };
    // de trede net als de rots als KOPJE-soort (midden op x, voor de rots getekend)
    KOPJE.soort.sp_trede = { src: 'design/savanne/spawnrots/trede.png', w: M.trede.w, h: M.trede.h, grond: M.trede.grond, k };
    level.kopjes.push({ x: wx(M.trede.x), soort: 'sp_trede', richels: [] });
    // de trede is achtergrond: op de grond loop je er gewoon voorlangs, en de bovenkant draagt alleen van bovenaf, zoals een
    // kei (een plat in platsNear). Een zwever zou hier niet werken: met zijn onderkant zo laag duwt die Amir eronder in een buk.
    const tredePlat = { x: wx(M.trede.x), left: wx(M.trede.l), right: wx(M.trede.r), base: 0, topH: (M.trede.grond - M.trede.loop) * k, wPx: 0, hPx: 0, thin: true };   // thin: geen wand (blockByPlatforms), je loopt erdoor
    // optie: links twee treden (gespiegeld), van de grond naar het plateau
    const tredenL = [M.treden_links.hoog, M.treden_links.laag].map(t => {
      level.kopjes.push({ x: wx(t.x), soort: 'sp_trede', s: t.s, f: true, richels: [] });
      const half = (M.trede.blad[1] - M.trede.blad[0]) / 2 * t.s * k;
      return { x: wx(t.x), left: wx(t.x) - half, right: wx(t.x) + half, base: 0, topH: (M.trede.grond - M.trede.loop) * t.s * k, wPx: 0, hPx: 0, thin: true };
    });
    const platsOud = platsNear;
    platsNear = function(){ const uit = platsOud.apply(this, arguments); uit.push(tredePlat); for (const t of tredenL) uit.push(t); return uit; };
    KOPJE.soort.sp_kei = { src: 'design/savanne/spawnrots/kei.png', w: 414, h: M.kei.h, grond: M.kei.h - M.kei.zak, k };
    KOPJE.soort.sp_gruis = { src: 'design/savanne/spawnrots/kei_gruis.png', w: 259, h: M.gruis.h, grond: Math.round(M.gruis.h * 0.88), k };
    // achter de vloerlaag: de rots, de achtergrond, de treden, de kei en het gruis tekenen voor de grond (in sceneGrond), zodat
    // de rand van de grond over hun voet valt en de kei echt in de grond zit. De richels (zwevers) blijven waar ze zijn.
    const ACHTER = new Set(['sp_achter', 'spawnrots', 'sp_trede', 'sp_kei', 'sp_gruis']);
    const kopOud = kopjesTeken, grondOud = sceneGrond;
    let laatst = null;
    kopjesTeken = function(g, sc, cx){ laatst = [sc, cx, g, ctx.getTransform()]; const L = level.kopjes;
      level.kopjes = L.filter(q => !ACHTER.has(q.soort)); try { kopOud(g, sc, cx); } finally { level.kopjes = L; } };
    sceneGrond = function(g){
      if (laatst){ const L = level.kopjes; level.kopjes = L.filter(q => ACHTER.has(q.soort));
        ctx.save(); ctx.setTransform(laatst[3]);   // de transform van de terrassen (de zoom), niet die van de achtergrond
        try { kopOud(laatst[2], laatst[0], laatst[1]); } finally { level.kopjes = L; ctx.restore(); } }
      return grondOud.apply(this, arguments);
    };
    level.props.push({ x: -4950, kind: 'hut_rond', scale: 1, flip: false, far: false, y: 0 });
    level.camera = false; level.view = 0.5;
    level.savGrond = true; sgBodem();   // The Raid ligt op de kleigrond van de savanne
    const bodemOud = bodemPic; bodemPic = function(){ const b = sgBodem(); return b || bodemOud(); };   // ook in deze stadsproef
    for (const s of ['#hint', '#lives', '#hudrij', '#actiebalk', '#pausebtn', '#stijlproef', '#tipbox']) document.querySelectorAll(s).forEach(e => e.style.display = 'none');
  }, [X, M]);
  await p.waitForTimeout(1500);
  const zet = async (px, py, kei, gruis, naam, f) => {
    await p.evaluate(([px, py, kei, gruis, f, M]) => {
      const S = window.__sp;
      level.kopjes = level.kopjes.filter(q => q.soort !== 'sp_kei' && q.soort !== 'sp_gruis');
      if (kei) level.kopjes.push({ x: S.wx(M.kei.x), soort: 'sp_kei', richels: [] });
      if (gruis) level.kopjes.push({ x: S.wx(M.kei.x), soort: 'sp_gruis', richels: [] });
      world = S.wx(px); ph = py == null ? 0 : S.hh(py); pvh = 0; onGround = true; facing = f; fell = false;
    }, [px, py, kei, gruis, f, M]);
    await p.waitForTimeout(2500);   // de camera loopt na een verplaatsing even achter: wacht tot hij stilstaat
    await p.screenshot({ path: path.join(HIER, 'proef_' + naam + '.jpg'), type: 'jpeg', quality: 90 });
    console.log('proef_' + naam + '.jpg');
  };
  const lo = M.links, ro = M.rechts_open;
  await zet((lo.l + lo.r) / 2, null, false, false, 'open_links', -1);
  await zet((ro.l + ro.r) / 2, null, false, false, 'open_rechts', 1);
  await zet((M.rechts.l + M.rechts.r) / 2, M.rechts.loop, false, false, 'richel_rechts', 1);
  await zet((M.boven_open.l + M.boven_open.r) / 2, M.boven.loop, false, false, 'open_boven', -1);
  await zet(M.boven.l + 90, M.boven.loop, false, false, 'richel_boven', -1);
  await zet(M.trede.x, null, false, false, 'trede_voorlangs', -1);   // op de grond, voor de trede langs
  // op de trede: van boven laten vallen, zodat de botsing zelf bepaalt waar hij landt
  await p.evaluate(([px, M]) => { const S = window.__sp; world = S.wx(px); ph = S.hh(M.grond - 300); pvh = 0; onGround = false; facing = -1; }, [M.trede.x, M]);
  await p.waitForTimeout(1500);
  await p.screenshot({ path: path.join(HIER, 'proef_trede_op.jpg'), type: 'jpeg', quality: 90 });
  console.log('proef_trede_op.jpg, geland op', await p.evaluate(() => Math.round(ph)));
  // optie links: op beide treden geland
  for (const [t, naam] of [[M.treden_links.laag, 'links_laag'], [M.treden_links.hoog, 'links_hoog']]){
    await p.evaluate(([px, M]) => { const S = window.__sp; world = S.wx(px); ph = S.hh(M.grond - 520); pvh = 0; onGround = false; facing = 1; }, [t.x, M]);
    await p.waitForTimeout(2500);
    await p.screenshot({ path: path.join(HIER, 'proef_trede_' + naam + '.jpg'), type: 'jpeg', quality: 90 });
    console.log('proef_trede_' + naam + '.jpg, geland op', await p.evaluate(() => Math.round(ph)));
  }
  await zet(M.kei.x + 330, null, true, false, 'kei_dicht', -1);
  await zet(M.kei.x + 330, null, false, true, 'kei_weg', -1);
  console.log([...fouten].join('\n') || 'geen fouten');
  await b.close(); srv.close();
});
