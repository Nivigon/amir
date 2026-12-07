// Jasusi, de spion: de inzet (uit de ren de aanval in) en het herstel (na de steek terug naar de idle) in het echte spel.
// Speelt de sandbox met een actieve spion op afstand, volgt zijn stand, set, frame en x, en maakt een reeks schermafdrukken
// rond de naden (ren naar inzet, inzet naar aanval, aanval naar herstel, herstel naar idle). Meldt OK of FOUT.
// node tools/jasusi_naad_test.js [uitmap]          (standaard /tmp/jasusi_naad)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), UIT = process.argv[2] || '/tmp/jasusi_naad';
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
  const fout = [];
  p.on('pageerror', e => { fout.push(e.message); console.log('fout:', e.message); });
  p.on('response', r => { if (r.status() === 404) console.log('404:', r.url()); });
  const url = 'http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html';
  try {
    await p.goto(url);
    await p.waitForFunction(() => typeof startSandbox === 'function'); await p.waitForTimeout(1200);
    await p.evaluate(() => { startSandbox(); godMode = true; });
    await p.waitForFunction(() => running && !laadWacht, null, { timeout: 60000 });
    await p.evaluate(() => { sbFromRight = false; sbSpawn('jasusi', -1, world - 1000); });
    // de stand per beeld bijhouden, in de pagina zelf (een schermafdruk is te traag voor elk beeld)
    await p.evaluate(() => {
      window.__log = [];
      const o = updateJasusis;
      updateJasusis = function(dt, pl, cl){ o(dt, pl, cl); const s = jasusis[0]; if (s) __log.push([s.state, s.set, s.frame, Math.round(s.x), +(s.vloei || 0).toFixed(3), performance.now()]); };
    });
    // schermafdrukken: zodra de stand wisselt, en om de paar beelden in de inzet en het herstel
    let vorig = '', n = 0, t0 = Date.now();
    while (Date.now() - t0 < 9000 && n < 70){
      const st = await p.evaluate(() => { const s = jasusis[0]; return s ? s.state + ':' + s.set + ':' + s.frame : ''; });
      const [state] = st.split(':');
      if (state !== vorig.split(':')[0] || state === 'inzet' || state === 'herstel'){
        await p.screenshot({ path: `${UIT}/${String(n).padStart(3, '0')}_${st.replace(/:/g, '_')}.png` }); n++;
      }
      vorig = st;
      if (await p.evaluate(() => jasusis[0] && jasusis[0].state === 'idle' && __log.some(l => l[0] === 'herstel'))) break;
    }
    const log = await p.evaluate(() => __log);
    fs.writeFileSync(UIT + '/log.json', JSON.stringify(log));
    const standen = [...new Set(log.map(l => l[0]))];
    console.log('standen: ' + standen.join(' > '));
    meld(log.some(l => l[0] === 'inzet'), 'uit de ren gaat hij de inzet in');
    const i0 = log.findIndex(l => l[0] === 'inzet'), voor = log[i0 - 1];
    meld(voor && voor[1] === 'ren', 'de inzet komt uit de ren (' + (voor && voor[1]) + ')');
    const na = log.find((l, i) => i > i0 && l[0] === 'aanval');
    meld(na && na[2] >= 12 && na[2] < 28, 'na de inzet de aanval vanaf frame 12 (' + (na && na[2]) + ')');
    const inz = log.filter(l => l[0] === 'inzet');
    const reis = Math.abs(inz[inz.length - 1][3] - inz[0][3]);
    const gs = await p.evaluate(() => jasScale());
    meld(Math.abs(reis - 64 * gs) < 6 + 20 * gs, `hij reist in de inzet ${reis} px (verwacht ${Math.round(64 * gs)})`);
    meld(log.some(l => l[0] === 'herstel'), 'na de steek het herstel');
    const h = log.filter(l => l[0] === 'herstel');
    meld(h.length && h[h.length - 1][2] >= 70, 'het herstel speelt uit (tot frame ' + (h.length && h[h.length - 1][2]) + ')');
    meld(!log.some(l => l[0] === 'aanval' && l[2] > 124), 'de achterstevoren afgespeelde terugweg (aanval 125 tot 213) speelt niet meer');
    const hDuur = h.length ? (h[h.length - 1][5] - h[0][5]) / 1000 : 0, iDuur = inz.length ? (inz[inz.length - 1][5] - inz[0][5]) / 1000 : 0;
    console.log(`duur: inzet ${iDuur.toFixed(2)} s, herstel ${hDuur.toFixed(2)} s`);
    const xs = h.map(l => l[3]);
    meld(xs.length && Math.max(...xs) === Math.min(...xs), 'het herstel staat op zijn plek');
    meld(!fout.length, 'geen fouten in de console');
  } catch (e){ fouten++; console.log('FOUT', e.message); }
  await b.close(); srv.close();
  console.log(fouten ? fouten + ' FOUT' : 'alles OK');
  process.exit(fouten ? 1 : 0);
});
