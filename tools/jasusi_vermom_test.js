// Test 117 (JAS_BURGER): de spion uit een burger. Kijkt of er 4 van de 6 een spion zijn (de eerste altijd), of een burger niet te raken
// is en niets verraadt, of de schuifrand, de losse doek en de lach komen, of hij daarna raakbaar is, en of een onschuldige blijft staan.
// node tools/jasusi_vermom_test.js [uitmap]          (standaard /tmp/vermom)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), UIT = process.argv[2] || '/tmp/vermom';
fs.mkdirSync(UIT, { recursive: true });
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp',
               '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.css': 'text/css' };
let fouten = 0;
const meld = (ok, t) => { if (!ok) fouten++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => { fouten++; console.log('FOUT pagina:', e.message); });
  p.on('response', r => { if (r.status() === 404) console.log('404:', r.url()); });
  try {
    await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
    await p.waitForFunction(() => typeof setLevel === 'function' && typeof TEST_117 !== 'undefined'); await p.waitForTimeout(800);
    await p.evaluate(() => { TEST_117.tonnen = []; TEST_117.spawns = TEST_117.spawns.filter(q => !q.sloopt).map(q => ({ ...q, x: q.x + 3000 })); setLevel(TEST_LEVELS.indexOf(TEST_117), TEST_LEVELS); duoKeuzeDoor = true; beginPlay('normal'); });
    await p.waitForFunction(() => running && !laadWacht && jasusis.length > 0, null, { timeout: 60000 });
    if (!process.argv[3]){
      await p.evaluate(() => { godMode = true; });
      meld(await p.evaluate(() => jasusis[0].vermom === 'man' && !jasusis[0].vrede), 'de eerste burger is een spion');
      // de knikkerzak: van de vijf anderen zijn het er elke keer drie
      const zak = await p.evaluate(() => { const r = []; for (let k = 0; k < 4; k++){ let n = 0; for (let i = 0; i < 5; i++){ const m = { x: 0 }; jasBurgerZet(m, { vermom: i % 2 ? 'man' : 'vrouw' }); if (!m.vrede) n++; } r.push(n); } jasZakken.burger = []; return r; });
      meld(zak.every(n => n === 3), 'van de vijf anderen zijn er drie een spion (' + zak + ')');
      meld(await p.evaluate(() => jasusis.every(s => !hitJasusi(s) && !jasHpZie(s))), 'vermomd: niet te raken en geen balk');
      const x0 = await p.evaluate(() => jasusis[0].x); await p.waitForTimeout(2500);
      meld(await p.evaluate(x0 => Math.abs(jasusis[0].x - x0) > 40, x0), 'hij wandelt'); await p.screenshot({ path: UIT + '/wandelt.png' });
    }
    // met een derde woord (man of vrouw) en een kant (-1 of 1): alleen de onthulling beeld voor beeld (vast 1/30 s) naar de uitmap
    const reeks = async (soort, kant) => {
      await p.evaluate(([soort, kant]) => { cancelAnimationFrame(lusId); window.requestAnimationFrame = () => 1; window.__k = performance.now(); performance.now = () => window.__k; last = window.__k;
        window.tik = () => { for (let i = 0; i < 2; i++){ window.__k += 1000 / 60; loop(window.__k); } };
        const A = CHAR_H * nowScale(), s = jasusis[0]; s.vermom = soort; s.kl = null; jasusis.length = 0; jasusis.push(s); s.vrede = false; s.x = s.thuis = -3000; s.loopt = false; s.goedT = 99; window.__s = s; window.__w = s.x + kant * 2.9 * A; }, [soort, kant]);
      const uit = [];
      for (let k = 0; k < 90; k++){
        const st = await p.evaluate(k => { const A = CHAR_H * nowScale(); if (k === 12) __w = __s.x + Math.sign(__w - __s.x) * 2.35 * A; world = __w; lives = 99; tik(); hitstop = 0; return [__s.state, __s.set, __s.frame, jasRaakbaar(__s)].join(' '); }, k);
        uit.push(st); await p.screenshot({ path: `${UIT}/${soort}${kant}_${String(k).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 90 });
      }
      console.log(uit.filter((_, i) => i % 6 === 0).join(' | '));
    };
    if (process.argv[3]) await reeks(process.argv[3], Number(process.argv[4] || 1));
    else {
      // gewoon spelen: naar de eerste toe lopen
      await p.evaluate(() => { const s = jasusis[0], A = CHAR_H * nowScale(); window.__s = s; window.__log = []; world = s.x + 3 * A; });
      await p.waitForTimeout(500); meld(await p.evaluate(() => __s.state === 'goed' && __s.face === 1 && !__s.gaat), 'dichtbij blijft hij staan en kijkt hij je aan');
      await p.evaluate(() => { world = __s.x + 2.2 * CHAR_H * nowScale(); }); await p.waitForTimeout(300);
      meld(await p.evaluate(() => __s.state === 'onthul' && __s.set === 'doek' && !jasRaakbaar(__s)), 'nog dichter: hij gooit zijn doek af, en is dan niet te raken');
      await p.waitForFunction(() => __s.set === 'onthul', null, { timeout: 20000 });
      meld(await p.evaluate(() => __s.frame >= 42 && jasRaakbaar(__s) && jasLachGehad.size === 1), 'daarna de gewone onthulling, met de lach, en is hij te raken');
      await p.waitForFunction(() => ['idle', 'ren', 'inzet', 'aanval'].includes(__s.state), null, { timeout: 20000 });
      meld(await p.evaluate(() => hitJasusi(__s) && __s.state === 'dood'), 'een klap dood');
      await p.evaluate(() => { const s = makeJasusi(world - 900, 1, 'vermom'); jasBurgerZet(s, { vermom: 'vrouw', spion: false }); s.base = vloerBij(s.x, 0); jasusis.push(s); window.__o = s; world = s.x + CHAR_H * nowScale(); }); await p.waitForTimeout(2500);
      meld(await p.evaluate(() => __o.state === 'goed'), 'een onschuldige burger blijft een burger'); await p.screenshot({ path: UIT + '/onschuldig.png' });
    }
  } catch (e){ fouten++; console.log('FOUT', e.message); }
  await b.close(); srv.close(); console.log(fouten ? fouten + ' FOUT' : 'alles OK'); process.exit(fouten ? 1 : 0);
});
