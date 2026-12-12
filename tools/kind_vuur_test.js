// Het vuurvliegje van het kind (KIND.vuur) in de sandbox: de knop Child op fireflies, de nacht van Clear night eronder, het
// vuurvliegje voor zijn hand, de vuurvliegjes eromheen, en een sprong waarbij hij het vangt (klap, kommetje, loslaten) en
// daarna weer voor zijn hand. Plus de diepe nacht: geen kind (kindBed). Schermafdrukken in de uitmap, en OK of FOUT.
// node tools/kind_vuur_test.js [uitmap]      (standaard /tmp/kind_vuur)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), UIT = process.argv[2] || '/tmp/kind_vuur';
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
  const foto = n => p.screenshot({ path: UIT + '/' + n + '.png' });
  const wacht = ms => p.waitForTimeout(ms);
  await p.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html', { waitUntil: 'domcontentloaded', timeout: 300000 });
  await p.waitForFunction(() => typeof startSandbox === 'function', null, { timeout: 120000 }); await wacht(1500);
  await p.evaluate(() => startSandbox());
  await p.waitForFunction(() => running && !laadWacht, null, { timeout: 300000 });
  await p.evaluate(() => { godMode = true; const h = document.getElementById('hint'); if (h) h.style.display = 'none';
    sbLagen = 'stad_maan'; const k = document.getElementById('sbkind'); k.click(); k.click(); });
  await p.waitForFunction(() => kind && Object.keys(KIND.sets).every(k => kindImgs[k].every(imgReady)), null, { timeout: 120000 }).catch(() => {});
  meld(await p.evaluate(() => document.getElementById('sbkind').textContent === 'Child: fireflies'), 'de knop heet Child: fireflies');
  await p.evaluate(() => { kind.sbPad = { r: world + 1300, l: world + 250 }; kind.x = world + 500; kind.dir = 1; const sb = document.getElementById('sandbox'); if (sb) sb.style.visibility = 'hidden'; });   // rechts van Amir, los van hem
  await wacht(1500);
  meld(await p.evaluate(() => !!(kind.vl && kind.vl.vuur && kind.rond && kind.rond.length === KIND.vuur.rond)), 'een vuurvliegje in plaats van de vlinder, en ' + 6 + ' eromheen');
  await foto('vuur_ren');
  // springen en vangen
  await p.evaluate(() => { kindSpringZak.length = 0; kindVangZak.length = 0; KIND.spring = [1, 1]; KIND.vuur.vang = [1, 1]; kind.dir = -1; kind.x = world + 750; kindDoe('ren', { renT: 0.3 }); });
  await p.waitForFunction(() => kind.act === 'spring', null, { timeout: 20000 }).catch(() => {});
  meld(await p.evaluate(() => kind.act === 'spring' && kind.vang), 'hij springt en vangt het');
  const fases = new Set();
  await p.evaluate(() => { window._f = []; setInterval(() => { if (kind && kind.vl) window._f.push(kind.vl.fase); }, 16); });
  for (const [fr, n] of [[64, 'vuur_klap'], [88, 'vuur_hand'], [108, 'vuur_los']]){
    await p.waitForFunction(f => kind.act !== 'spring' || kind.fr >= f, fr, { timeout: 10000 }).catch(() => {}); await foto(n);
  }
  await p.waitForFunction(() => kind.act === 'ren', null, { timeout: 15000 }).catch(() => {});
  await wacht(600); await foto('vuur_terug');
  const f0 = await p.evaluate(() => [...new Set(window._f)]), f = f0.slice(0, f0.indexOf('voor') + 1);   // tot hij weer voor zijn hand is (daarna mag een nieuwe stop)
  console.log('fases:', f.join(' > '));
  meld(['klap', 'hand', 'los', 'voor'].every(x => f.includes(x)) && !f.includes('weg') && !f.includes('uit'), 'klap, in zijn handen, losgelaten en weer voor zijn hand, zonder weg te vliegen');
  meld(await p.evaluate(() => { const v = kind.vl, A = KIND.vl.hand; return Math.abs(v.dy - A[1]) < 150; }), 'daarna weer voor zijn hand');
  // overdag: de vlinder
  await p.evaluate(() => { const k = document.getElementById('sbkind'); k.click(); k.click(); });
  await wacht(300);
  meld(await p.evaluate(() => !!kind && !kind.vl.vuur && !kind.rond), 'Child: on geeft weer de vlinder');
  // de diepe nacht: buiten de sandbox ligt hij op bed
  meld(await p.evaluate(() => { sandbox = false; level.lagen = 'stad_diepnacht'; level.kind = { pad: { r: world + 9000, l: world + 5000 }, x: world + 7000 }; kind = null; kindStap(0.016); const weg = kind === null; level.lagen = 'stad_maan'; kindStap(0.016); const er = !!kind; delete level.kind; sandbox = true; return weg && er; }), 'diepe nacht: geen kind (op bed), Clear night: wel');
  console.log(fouten ? fouten + ' FOUT' : 'alles OK', '  foto\'s in', UIT);
  await b.close(); srv.close(); process.exit(fouten ? 1 : 0);
});
