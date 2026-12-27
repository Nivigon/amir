// GPU-crashtest: bootst na wat een Chromebook met 4 GB overkomt als het geheugen van de videochip volloopt. Laadt een
// level in Chromium (met een venster via xvfb, anders is er geen aparte grafische kant), laat de grafische kant van de
// browser crashen (Browser.crashGpuProcess) en maakt een schermafdruk ervoor en erna. Alles wat na de crash ontbreekt
// stond in een doek op de chip dat niet opnieuw getekend wordt (zie DOEK_CPU in de HTML).
//
//   xvfb-run -a node tools/gpu_crash_test.js                  Ishmul (Stad 17), Chromebook-profiel aan
//   xvfb-run -a node tools/gpu_crash_test.js STAD_20 --uit    een ander level, profiel uit
//   xvfb-run -a node tools/gpu_crash_test.js --shots map      waar de schermafdrukken heen gaan (standaard gpu_crash in de tijdelijke map)
//
//   xvfb-run -a node tools/gpu_crash_test.js MP_RAID_LEVEL --uit --herlaad   de melding na de crash (chipWeg), erop klikken, en
//                                                             nog een crash: die mag niets meer wissen (na2.png)
//
// Uitkomst: voor.png en na.png in de map; de twee moeten (op beweging na) hetzelfde laten zien.

const fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const level = args.find((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1] === '--shots')) || 'STAD_17';
const cb = args.includes('--uit') ? '0' : '1';
const map = path.resolve(opt('--shots', path.join(require('os').tmpdir(), 'gpu_crash')));
fs.mkdirSync(map, { recursive: true });

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png',
                '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => {
  const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  if (!p.startsWith(ROOT)){ r.writeHead(403); r.end(); return; }
  fs.readFile(p, (e, d) => { if (e){ r.writeHead(404); r.end(); return; }
    r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, '127.0.0.1', async () => {
  const browser = await chromium.launch({ headless: false, args: ['--ignore-gpu-blocklist', '--use-gl=angle', '--use-angle=swiftshader'] });
  const cx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const pg = await cx.newPage();
  pg.on('pageerror', e => console.log('fout:', e.message));
  pg.on('console', m => { if (/tekenvlak/.test(m.text())) console.log('console:', m.text()); });
  await pg.addInitScript(v => localStorage.setItem('amir.chromebook', v), cb);
  await pg.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
  await pg.waitForFunction(() => typeof setLevel === 'function' && typeof STAD_LEVELS !== 'undefined', null, { timeout: 120000 });
  await pg.waitForTimeout(2000);
  const speel = async () => {
    await pg.evaluate(n => { const lv = eval(n); setLevel(0, [lv]); beginPlay('medium'); }, level);
    for (let i = 0; i < 90; i++){ await pg.waitForTimeout(2000); if (!(await pg.evaluate(() => laadWacht))) break; }
    await pg.waitForTimeout(12000);                // het laadscherm blijft minstens LAAD.min staan
  };
  await speel();
  console.log('profiel', await pg.evaluate(() => ({ CB_AAN, DOEK_CPU, BEELD })));
  await pg.screenshot({ path: path.join(map, 'voor.png') });
  const cdp = await browser.newBrowserCDPSession();
  await cdp.send('Browser.crashGpuProcess');
  console.log('grafische kant gecrasht');
  await pg.waitForTimeout(6000);
  await pg.screenshot({ path: path.join(map, 'na.png') });
  if (args.includes('--herlaad')){
    const eis = (ok, wat) => { console.log((ok ? 'ok   ' : 'FOUT ') + wat); if (!ok) process.exitCode = 1; };
    const kijk = () => pg.evaluate(() => ({ cpu: DOEK_CPU, knop: document.getElementById('beeldweg').classList.contains('on'),
      tekst: document.getElementById('beeldweg').textContent, log: beeldWachtVast }));
    let s = await kijk();
    eis(!s.cpu && s.knop, 'na de eerste crash staat de melding er: ' + s.tekst);
    eis(/gebakken beeld weg/.test(s.log), 'de tester-log krijgt het mee: ' + s.log);
    await Promise.all([pg.waitForNavigation(), pg.click('#beeldweg')]);
    await pg.waitForFunction(() => typeof setLevel === 'function' && typeof STAD_LEVELS !== 'undefined', null, { timeout: 120000 });
    await pg.waitForTimeout(2000);
    await speel();
    await pg.screenshot({ path: path.join(map, 'voor2.png') });
    await cdp.send('Browser.crashGpuProcess');
    await pg.waitForTimeout(6000);
    await pg.screenshot({ path: path.join(map, 'na2.png') });
    s = await kijk();
    eis(s.cpu && !s.knop, 'na het herladen staan de doeken in het werkgeheugen, en een tweede crash geeft geen melding');
    eis(/doeken bewaard/.test(s.log), 'de tester-log: ' + s.log);
  }
  console.log('schermafdrukken in', map);
  await browser.close(); srv.close();
});
