// De muziek van de Water Court (wcMuz) in een venster: de sandboxknop Water Court speelt het nummer via de AudioContext
// (intro, dan de lus van tien maten), de gewone muziek zakt weg en komt terug; daarna de grens van de Water Court zelf
// (wcNu nagebootst): voorbij de guard aan, tussen guard en straat blijft hij, op de straat van Ishmul uit. Meldt OK of FOUT.
// node tools/wcmuz_test.js      (het hele Co-op verloop: node tools/mptest.js --wc --spelers 2)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp',
               '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.css': 'text/css' };
let fouten = 0;
const meld = (ok, t) => { if (!ok) fouten++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => { fouten++; console.log('fout:', e.message); });
  const wacht = ms => p.waitForTimeout(ms);
  const tot = async (f, ms) => { try { await p.waitForFunction(f, null, { timeout: ms }); return true; } catch (e) { return false; } };
  const stand = () => p.evaluate(() => JSON.stringify({ m: +wcMuz.m.toFixed(2), bin: wcMuz.binnen, b: wcMuz.bronnen.length, bg: +bg.volume.toFixed(3), weg: wcMuz.weg, ac: acRuimte && acRuimte.state }));
  await p.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html', { waitUntil: 'domcontentloaded', timeout: 300000 });
  await p.waitForFunction(() => typeof startSandbox === 'function', null, { timeout: 120000 }); await wacht(1500);
  await p.evaluate(() => startSandbox());
  await p.waitForFunction(() => running && !laadWacht, null, { timeout: 300000 });
  await p.evaluate(() => { wantSound = true; started = false; tryPlay(); });
  await wacht(1500);
  meld(await p.evaluate(() => !wcMuz.m && !wcMuz.bronnen.length && bg.volume > 0.2), 'de gewone muziek speelt, geen Water Court ' + await stand());
  await p.evaluate(() => document.querySelector('#sandbox button[data-muziek="watercourt"]').click());
  meld(await tot(() => wcMuz.m === 1 && wcMuz.bronnen.length === 2 && wcMuz.lus && acRuimte.state === 'running', 10000), 'sandbox Water Court: het nummer speelt ' + await stand());
  meld(await p.evaluate(() => Math.abs(wcMuz.lus.duration - (WC_MUZ.lus[1] - WC_MUZ.lus[0])) < 0.002 && wcMuz.buf.duration > 30), 'de lus is ' + await p.evaluate(() => wcMuz.lus.duration.toFixed(3)) + ' s, het nummer ' + await p.evaluate(() => wcMuz.buf.duration.toFixed(2)) + ' s');
  // de naad: geen sprong in de golfvorm tussen het eind van de eerste doorloop en het begin van de lus
  meld(await p.evaluate(() => { const sr = wcMuz.buf.sampleRate, e = Math.round(WC_MUZ.lus[1] * sr), B = wcMuz.buf.getChannelData(0), L = wcMuz.lus.getChannelData(0);
    return Math.abs(L[0] - B[e]) < 0.02 && Math.abs(L[L.length - 1] - B[e - 1]) < 1e-6; }), 'de naad sluit aan (de lus begint waar de eerste doorloop ophoudt)');
  await p.evaluate(() => document.querySelector('#sandbox button[data-muziek="darkafrica"]').click());
  meld(await tot(() => !wcMuz.m && !wcMuz.bronnen.length && bg.volume > 0.2, 5000), 'terug naar Nacht: de Water Court stopt, de gewone muziek is terug ' + await stand());
  // de grens: wcNu nagebootst, Amir op de x van de map
  await p.evaluate(() => { window.__wc = {}; wcNu = () => window.__wc; });
  const zet = x => p.evaluate(x => { world = x; }, x);
  await zet(-800); await wacht(800);
  meld(await p.evaluate(() => !wcMuz.binnen && !wcMuz.m), 'op de straat van Ishmul: geen Water Court ' + await stand());
  await p.evaluate(() => { world = WC.dorpX + 20; });
  meld(await tot(() => wcMuz.binnen && wcMuz.m === 1 && bg.volume < 0.01, 5000), 'voorbij de guard: de muziek van de Water Court ' + await stand());
  await p.evaluate(() => { world = WC.terugX + 30; }); await wacht(700);
  meld(await p.evaluate(() => wcMuz.binnen && wcMuz.m === 1), 'tussen de guard en de straat: blijft ' + await stand());
  await p.evaluate(() => { world = WC.terugX - 30; });
  meld(await tot(() => !wcMuz.binnen && !wcMuz.m && !wcMuz.bronnen.length && bg.volume > 0.2, 5000), 'terug op de straat: de gewone muziek weer ' + await stand());
  await p.evaluate(() => { world = WC.dorpX + 20; }); await wacht(300);
  await p.evaluate(() => { wcNu = () => null; });
  meld(await tot(() => !wcMuz.binnen && !wcMuz.m && !wcMuz.bronnen.length, 5000), 'de Water Court dicht: de muziek ook ' + await stand());
  console.log(fouten ? fouten + ' FOUT' : 'alles OK');
  await b.close(); srv.close(); process.exit(fouten ? 1 : 0);
});
