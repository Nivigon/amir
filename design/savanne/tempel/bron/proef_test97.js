// Stijlproef van de tempel in Test 97: een kopie van het level met het plateau en het heiligdom (bron/proef_plateau_tempel.png),
// de dorpsmuur (design/savanne/wal/wal_heel.png, branch claude/savanne-muur-tent) en de drie hutten, en Amir op de grond,
// op een trede en op het plateau. Onzichtbare loopvlakken (zwevers, look geen) op de maten uit de README, zodat Amir er
// echt op staat. Het level zelf verandert niet.
// node design/savanne/tempel/bron/proef_test97.js   (vanuit de map van de repo; de wal moet op schijf staan)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../../../..');
const UIT = __dirname;
const A = 259;                                    // px per Amir in de platen
// Let op: in de breedte is een wereld-eenheid een schermpixel, in de hoogte een sprite-eenheid (CHAR_H = 251 per Amir).
// Een plaat-px is in de breedte dus CHAR_H * nowScale() / 259 wereld-eenheden, in de hoogte 251 / 259.
let K = 1;                                        // wordt gemeten
const KH = 251 / A;
// het plateau (zie README): 1716 breed, looplijn y 146; treden x-banden en looplijnen
const PL = { w: 1716, banden: [[4, 1712], [116, 1600], [228, 1488], [340, 1376]], rise: 29 };
const PX = -7300;                                 // midden van het plateau in de wereld
const WX = -5750;                                 // midden van de wal
const wx = px => Math.round(PX + (px - PL.w / 2) * K);
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; }
    const t = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg' }[path.extname(f)] || 'application/octet-stream';
    r.writeHead(200, { 'Content-Type': t }); r.end(d); });
}).listen(0, async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
  const fouten = new Set();
  page.on('pageerror', e => fouten.add('fout: ' + e.message));
  page.on('response', r => { if (r.status() >= 400) fouten.add(r.status() + ' ' + r.url()); });
  await page.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html');
  await page.waitForFunction(() => typeof setLevel === 'function' && typeof TEST_97 !== 'undefined');
  await page.waitForTimeout(1500);
  // eerst de schaal en de stap terug van het decor (PROP_ACHTER) meten in het gewone level
  await page.evaluate(() => { const lv = JSON.parse(JSON.stringify(TEST_97)); lv.tips = []; setLevel(0, [lv]); beginPlay('medium'); });
  await page.waitForFunction(() => running && !laadWacht, null, { timeout: 90000 });
  await page.waitForTimeout(500);
  const maat = await page.evaluate(() => ({ s: nowScale() }));
  K = 251 * maat.s / A;
  // de loopvlakken: per trede de stukken die je ziet (links en rechts van de hogere trede), het bovenvlak heel
  const zw = [];
  PL.banden.forEach(([l, r], i) => {
    const h = Math.round(PL.rise * (i + 1) * KH);
    if (i < 3){ const [l2, r2] = PL.banden[i + 1]; zw.push({ r: wx(l2), l: wx(l), h, onder: 0, look: 'geen' }, { r: wx(r), l: wx(r2), h, onder: 0, look: 'geen' }); }
    else zw.push({ r: wx(r), l: wx(l), h, onder: 0, look: 'geen' });
  });
  await page.evaluate(({ zw, PX, WX }) => {
    // plat: geen stap terug van de grondrand (PROP_ACHTER), zodat de looplijn van de plaat op die van het spel ligt
    PROPS.proef_tempel = { src: 'design/savanne/tempel/bron/proef_plateau_tempel.png', h: 685 / 259, sink: (685 - 631) / 685, placeOnly: true, plat: true, naam: 'Tempel' };
    PROPS.proef_wal = { src: 'design/savanne/wal/wal_heel.png', h: 745 / 259, sink: (745 - 669) / 745, placeOnly: true, plat: true, naam: 'Wal' };
    const lv = JSON.parse(JSON.stringify(TEST_97));
    lv.tips = []; lv.loopPutten = []; lv.kopjes = [];
    lv.props = [ {x: -4180, k: 'hut_rond'}, {x: -4620, k: 'hut_koepel_groot'}, {x: -5130, k: 'hut_koepel_hoog'},
                 {x: WX, k: 'proef_wal'}, {x: PX, k: 'proef_tempel'} ];
    lv.zwevers = zw;
    setLevel(0, [lv]); beginPlay('medium');
  }, { zw, PX, WX });
  await page.waitForFunction(() => running && !laadWacht, null, { timeout: 90000 });
  await page.waitForTimeout(400);
  console.log('schaal', maat.s.toFixed(3), 'plaat-px naar wereld-x', K.toFixed(3));
  await page.evaluate(() => { const p = document.getElementById('stijlproef'); if (p) p.style.display = 'none';
    for (const e of document.querySelectorAll('div')) if (e.children.length === 0 && /Pijltjes om te rennen/.test(e.textContent)) e.style.display = 'none'; });
  const zet = async (x, h, naam) => {
    await page.evaluate(({ x, h }) => { world = x; ph = h; pvh = 0; }, { x, h });
    await page.waitForTimeout(1800);
    const st = await page.evaluate(() => ({ world: Math.round(world), ph: Math.round(ph) }));
    await page.screenshot({ path: path.join(UIT, naam), quality: 88 });
    return naam + ' ' + JSON.stringify(st);
  };
  const log = [];
  log.push(await zet(wx(60), 60, 'proef_trede.jpg'));            // op de eerste trede
  log.push(await zet(wx(180), 90, 'proef_trede2.jpg'));          // op de tweede trede
  log.push(await zet(wx(700), 160, 'proef_plateau.jpg'));        // op het plateau, voor het heiligdom
  log.push(await zet(-6450, 0, 'proef_overzicht.jpg'));          // tussen de wal en het plateau, op de grond
  log.push(await zet(-5000, 0, 'proef_hutten.jpg'));             // de hutten en de wal
  console.log(log.join('\n'));
  console.log('verwacht ph: treden', [1, 2, 3, 4].map(i => Math.round(29 * i * KH)).join(', '));
  console.log(fouten.size ? [...fouten].join('\n') : 'geen fouten in de console');
  await browser.close(); srv.close();
});
