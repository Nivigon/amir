// De dood van de gewone hyena (HY.dood): in de sandbox een hyena neerzetten en raken. Hij speelt de smak uit de ren
// beeld voor beeld af en blijft als lijk liggen (geen vervagen); een witte hyena (winter) valt om zoals vroeger.
// Maakt schermafdrukken en meldt OK of FOUT.
// node tools/hyena_dood_test.js [uitmap]      (standaard /tmp/hyena_dood)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const UIT = process.argv[2] || '/tmp/hyena_dood';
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
  p.on('pageerror', e => { fouten++; console.log('fout:', e.message); });
  p.on('response', r => { if (r.status() === 404 && /hyena/.test(r.url())) { fouten++; console.log('404:', r.url()); } });
  const foto = n => p.screenshot({ path: UIT + '/' + n + '.png' });
  const wacht = ms => p.waitForTimeout(ms);
  await p.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html', { waitUntil: 'domcontentloaded', timeout: 300000 });
  await p.waitForFunction(() => typeof startSandbox === 'function', null, { timeout: 120000 }); await wacht(1500);
  await p.evaluate(() => startSandbox());
  await p.waitForFunction(() => running && !laadWacht, null, { timeout: 300000 });
  await p.evaluate(() => { godMode = true; const h = document.getElementById('hint'); if (h) h.style.display = 'none'; const sb = document.getElementById('sandbox'); if (sb) sb.style.display = 'none'; hyLoad(); });
  await p.waitForFunction(() => hyImg.dood && hyImg.dood.every(imgReady), null, { timeout: 60000 }).catch(() => {});
  meld(await p.evaluate(() => hyImg.dood.length === HY.dood.n && hyImg.dood.every(imgReady)), 'alle ' + 'doodbeelden geladen');
  // een hyena vlak voor Amir, stil (vrij), dan raken
  const zet = skin => p.evaluate(sk => { hyenas.length = 0; const h = makeHyena(world + 520, 1, { laughed: true, lachT: Infinity });
    h.state = 'dreigen'; h.vrij = true; if (sk) h.skin = sk; hyenas.push(h); window._h = h; }, skin);
  await zet(null); await wacht(400); await foto('0_staat');
  await p.evaluate(() => hitHyena(window._h));
  const beelden = [];
  for (let i = 0; i < 6; i++){ await wacht(180); beelden.push(await p.evaluate(() => HY.dood.n && Math.floor(window._h.doodT * HY.dood.fps))); await foto('1_dood_' + i); }
  meld(await p.evaluate(() => window._h.doodNieuw === true), 'de gewone hyena krijgt de nieuwe dood');
  meld(beelden.every((v, i) => i === 0 || v >= beelden[i - 1]), 'de beelden lopen op (' + beelden.join(', ') + ')');
  await wacht(3000); await foto('2_lijk');
  meld(await p.evaluate(() => window._h.state === 'dood' && window._h.alpha === 1 && hyenas.includes(window._h)), 'na 4 s ligt het lijk er nog, zonder te vervagen');
  meld(await p.evaluate(() => hyFrameImg(window._h) === hyImg.dood[HY.dood.n - 1]), 'het lijk is het laatste beeld');
  // gestorven halverwege een opstapje (of op een lift): het lijk zakt naar zijn vloer en blijft niet hangen
  await zet(null); await wacht(300);
  await p.evaluate(() => { hitHyena(window._h); window._vloer = vloerBij(window._h.x, window._h.base || 0); window._h.base = window._vloer + 20; });
  await wacht(400);
  meld(await p.evaluate(() => Math.abs(window._h.base - window._vloer) < 1), 'een lijk boven de vloer zakt erop');
  // de witte hyena heeft geen eigen doodset: die valt om zoals vroeger
  await p.evaluate(() => hyLoadSkin('wit'));
  await p.waitForFunction(() => hySkins.wit && hySkins.wit.dreigen.every(imgReady), null, { timeout: 60000 }).catch(() => {});
  await zet('wit'); await wacht(300);
  await p.evaluate(() => hitHyena(window._h)); await wacht(250); await foto('3_wit');
  meld(await p.evaluate(() => window._h.doodNieuw === false), 'de witte hyena valt om zoals vroeger');
  await wacht(1200);
  meld(await p.evaluate(() => window._h.state === 'gone' || !hyenas.includes(window._h)), 'en vervaagt dan');
  // de hyena van de karavaan: de dood met het tuig om
  await p.evaluate(() => hyLoadSkin('tuig'));
  await p.waitForFunction(() => hySkins.tuig && hySkins.tuig.dood && hySkins.tuig.dood.every(imgReady), null, { timeout: 60000 }).catch(() => {});
  await zet('tuig'); await wacht(300);
  await p.evaluate(() => { window._sfx = []; const o = hyPlay; hyPlay = x => { window._sfx.push(x.src); o(x); }; hitHyena(window._h); });
  await wacht(300); await foto('4_tuig'); await wacht(1500); await foto('5_tuig_lijk');
  meld(await p.evaluate(() => window._h.doodNieuw === true && hyFrameImg(window._h) === hySkins.tuig.dood[HY.dood.n - 1]), 'de hyena van de karavaan sterft met het tuig om');
  meld(await p.evaluate(() => window._sfx.includes('sounds/hyena_dood.mp3')), 'de doodsjank klinkt');
  console.log(fouten ? fouten + ' FOUT' : 'alles OK', '-> ' + UIT);
  await b.close(); srv.close(); process.exit(fouten ? 1 : 0);
});
