// Rooktest: laadt het spel een keer in Chromium en speelt elk level uit de testreeksen een paar
// seconden (naar links, sprintend, met levens die terugkomen). Per level meldt hij elke fout uit
// de console, elke pageerror en elk bestand dat niet gevonden wordt (404). Geen speler zoals de
// speelrobot: hij kijkt alleen of een level laadt en draait zonder fouten.
//
//   node tools/rooktest.js                   alle testreeksen
//   node tools/rooktest.js "Stad"            alleen de levels waarvan de naam dit bevat
//   node tools/rooktest.js --duur 12         zoveel seconden per level (standaard 8)
//   node tools/rooktest.js --reeks TEST_LEVELS,STAD_LEVELS
//   node tools/rooktest.js --wapen vuur       met dit wapen uit het keuzescherm: speer (standaard), stok of vuur
//   node tools/rooktest.js --deel 1/3        een derde van de levels, om drie delen naast elkaar te draaien (zo doet tools/test.js het)
//
// Uitkomst: per level OK of FOUT met de meldingen, en onderaan een telling. Exitcode 1 bij een FOUT.

const fs = require('fs'), path = require('path'), http = require('http');
let chromium;
try { ({ chromium } = require('playwright')); }
catch (e){ console.error('rooktest: Playwright ontbreekt (npm i -g playwright)'); process.exit(2); }

const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const duur = Number(opt('--duur', 8));
const reeksen = opt('--reeks', 'TEST_LEVELS,STOK_LEVELS,VUUR_LEVELS,BAB_LEVELS,MUR_LEVELS,REI_LEVELS,REINA_LEVELS,REINA_OUD_LEVELS,NANDO_LEVELS,BRINTA_LEVELS,MFEZI_LEVELS,JOY_LEVELS,STAD_LEVELS').split(',');
const filter = args.find((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--'))) || '';

const WEBP = (() => { try { return new Set(Object.keys(JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/decor_webp.json'), 'utf8')))); } catch (e) { return new Set(); } })();   // png's die alleen nog bron zijn
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png',
                '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.css': 'text/css',
                '.webmanifest': 'application/manifest+json' };
function server(){
  return new Promise(ok => {
    const s = http.createServer((req, res) => {
      const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
      if (!p.startsWith(ROOT)){ res.writeHead(403); res.end(); return; }
      fs.readFile(p, (err, data) => {
        if (err){ res.writeHead(404); res.end(); return; }
        res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' });
        res.end(data);
      });
    });
    s.listen(0, '127.0.0.1', () => ok(s));
  });
}

// meldingen die geen fout van het spel zijn: geen internet in de testomgeving, geen geluid
const RUIS = /fonts\.g|Failed to load resource|\.mp3|AudioContext|play\(\) request|NotAllowedError|peerjs|ERR_TUNNEL|ERR_NAME|net::|docs\.google|script\.google|api\.github/i;

(async () => {
  const srv = await server();
  const url = 'http://127.0.0.1:' + srv.address().port + '/index.html';
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  let nu = [];
  const meld = m => { if (!RUIS.test(m)) nu.push(m); };
  page.on('pageerror', e => meld('fout: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') meld('console: ' + m.text()); });
  page.on('request', r => { const p = decodeURIComponent(new URL(r.url()).pathname).slice(1); if (WEBP.has(p)) meld('vraagt de png terwijl er een webp is (tools/decor_webp.py): ' + p); });
  page.on('response', r => { if (r.status() >= 400) meld(r.status() + ' ' + r.url().replace(/^https?:\/\/[^/]+\//, '')); });

  await page.goto(url, { timeout: 120000 });
  await page.waitForFunction(() => typeof setLevel === 'function' && typeof TEST_LEVELS !== 'undefined', null, { timeout: 120000 });
  await page.waitForTimeout(2000);
  const opstart = nu; nu = [];
  await page.evaluate(w => { duoKeuze.wapen = w; }, opt('--wapen', 'speer'));

  const [deel, delen] = opt('--deel', '1/1').split('/').map(Number);
  const lijst = (await page.evaluate(([reeksen, filter]) => {
    const uit = [];
    for (const r of reeksen){
      let l; try { l = eval(r); } catch (e){ continue; }
      if (!Array.isArray(l)) continue;
      l.forEach((d, i) => { if (d && d.name && d.name.toLowerCase().includes(filter.toLowerCase())) uit.push([r, i, d.name]); });
    }
    return uit;
  }, [reeksen, filter])).filter((_, i) => i % delen === deel - 1);

  if (opstart.length){ console.log('FOUT  bij het laden van de pagina'); for (const m of [...new Set(opstart)]) console.log('      ' + m.slice(0, 300)); }
  let fout = opstart.length ? 1 : 0;
  for (const [r, i, naam] of lijst){
    nu = [];
    try {
      await page.evaluate(([r, i]) => {
        window.__rookLos && window.__rookLos();
        setLevel(i, eval(r));
        beginPlay('medium');
        // naar links sprinten, en levens houden zodat hij doorspeelt
        const tik = setInterval(() => {
          try { keys['ArrowLeft'] = true; keys['Shift'] = true; if (typeof lives !== 'undefined' && lives < 3) lives = 3; } catch (e){}
        }, 100);
        window.__rookLos = () => { clearInterval(tik); try { keys['ArrowLeft'] = false; keys['Shift'] = false; } catch (e){} };
      }, [r, i]);
      await page.waitForTimeout(duur * 1000);
      await page.evaluate(() => window.__rookLos && window.__rookLos());
    } catch (e){
      meld('rooktest: ' + e.message.split('\n')[0]);
    }
    const uniek = [...new Set(nu)];
    if (uniek.length){ fout++; console.log('FOUT  ' + naam); for (const m of uniek.slice(0, 8)) console.log('      ' + m.slice(0, 300)); }
    else console.log('OK    ' + naam);
  }
  console.log('\n' + lijst.length + ' levels, ' + fout + ' met een fout');
  await browser.close(); srv.close();
  process.exit(fout ? 1 : 0);
})();
