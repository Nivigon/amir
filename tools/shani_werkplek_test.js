// Proefrit voor de werkplek van Bibi Shani (SHANI_WERK, Tom 20-12-2026, opstelling 1): in de sandbox de knop Shani: workbench
// (de spullen naast haar met een raamplank erboven, nog een klik weg), en in Co-op Ishmul haar kamer: de spullen geladen
// met het level, de tafel tussen haar en de paal, het kookpotje voor de deur, en alles wordt echt getekend.
// node tools/shani_werkplek_test.js [map voor de afdrukken]
// Ontbreekt een bestand hier (een gedeeltelijke checkout), dan haalt de server het van GitHub (main).
const { chromium } = require('playwright');
const http = require('http'), https = require('https'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const shots = process.argv[2] || null;
function haal(u, f, cb){
  https.get('https://raw.githubusercontent.com/Nivigon/amir/main' + u.split('/').map(encodeURIComponent).join('/'), r => {
    if (r.statusCode !== 200){ r.resume(); cb(null); return; }
    const ch = []; r.on('data', d => ch.push(d)); r.on('end', () => { const d = Buffer.concat(ch); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, d); cb(d); });
  }).on('error', () => cb(null));
}
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.jpg': 'image/jpeg', '.wav': 'audio/wav', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(ROOT, u);
  const stuur = d => { r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); };
  fs.readFile(f, (e, d) => { if (!e) return stuur(d); haal(u, f, d2 => { if (!d2){ r.writeHead(404); r.end(); return; } stuur(d2); }); });
}).listen(0, async () => {
  const browser = await chromium.launch(fs.existsSync('/usr/bin/google-chrome') ? { executablePath: '/usr/bin/google-chrome' } : {});
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  const fouten = new Set(); let fout = 0;
  page.on('pageerror', e => fouten.add('fout: ' + e.message));
  page.on('response', r => { if (r.status() >= 400 && /karakters\/shani|design\/shani/.test(r.url())) fouten.add(r.status() + ' ' + r.url()); });
  const ok = (naam, waar, info) => { console.log((waar ? 'OK   ' : 'FOUT ') + naam + (info !== undefined ? '  ' + JSON.stringify(info) : '')); if (!waar) fout++; };
  let n = 0;
  const schiet = async naam => { if (shots){ fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, String(n++).padStart(2, '0') + '_' + naam + '.png') }); } };
  const tot = async (f, arg, max = 10000) => { const t = Date.now(); while (Date.now() - t < max){ if (await page.evaluate(f, arg)) return true; await page.waitForTimeout(100); } return false; };
  // telt de beelden waarin de werkplek echt getekend wordt (niet alleen geladen)
  const telTekenen = () => page.evaluate(() => { window._wp = 0;
    if (!window._wpHaak){ window._wpHaak = true; const o = shaniWerkTeken; window.shaniWerkTeken = function(){ if (shaniWerkPlek() && SHANI_WERK.spul.every(s => imgReady(SHANI_WERK.imgs[s.k]))) _wp++; return o.apply(this, arguments); }; } });
  const verborgen = () => page.evaluate(() => { for (const el of document.querySelectorAll('body *')) if (el.tagName !== 'CANVAS' && !el.querySelector('canvas')) el.style.visibility = 'hidden'; });
  await page.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html', { waitUntil: 'domcontentloaded', timeout: 600000 });
  await page.waitForFunction(() => typeof startSandbox === 'function', null, { timeout: 300000 });
  await page.waitForTimeout(1500);
  await page.evaluate(() => { startSandbox(); });
  await page.addStyleTag({ content: '#sandbox{display:none!important}' });
  await page.waitForFunction(() => !laadWacht && running, null, { timeout: 300000 });
  await page.waitForTimeout(500);
  // de sandbox: Shani, dan Shani: workbench
  await page.evaluate(() => document.querySelector('[data-shani="zet"]').click());
  ok('ze staat er', await tot(() => shani.plek === 'sb' && shani.a > 0.9, null, 60000));
  await page.evaluate(() => document.querySelector('[data-shani="werk"]').click());
  ok('de werkplek staat naast haar', await page.evaluate(() => !!shani.sbWerk && !!shaniWerkPlek()));
  ok('alle spullen geladen', await tot(() => SHANI_WERK.spul.every(s => imgReady(SHANI_WERK.imgs[s.k])), null, 30000));
  ok('de raamplank erboven geladen', await tot(() => winkelImgs && winkelKlaar(), null, 30000));
  await telTekenen(); await page.waitForTimeout(500);
  ok('de werkplek wordt getekend', await page.evaluate(() => _wp >= 5), await page.evaluate(() => _wp));
  // eigen klok: de damp en het wiegen bewegen ook als het spel stilstaat; twee beelden na elkaar zijn anders
  await schiet('sandbox');
  await page.evaluate(() => document.querySelector('[data-shani="werk"]').click());
  ok('nog een klik: weg', await page.evaluate(() => !shani.sbWerk && !shaniWerkPlek()));
  // Co-op Ishmul: haar kamer (zoals tools/shani_var_test.js)
  await page.evaluate(() => { mpSoloOpen(); pvp.inst.modus = 'coop'; pvp.inst.kaart = 'ishmul'; mpStart(); });
  await page.waitForFunction(() => running && !laadWacht && level && wcKaart(), null, { timeout: 400000 });
  await page.waitForTimeout(3000);
  await page.evaluate(() => { if (typeof mpcVersieZet === 'function') mpcVersieZet('dag'); if (!wcNu()) wcOpen(false); pvp.coop.wc.in = true;
    for (const l of [bandieten, schildmannen, kooimannen, kruisbogen, zweepmannen, hyenas, reinieren, snakes, scorps, jasusis]) if (l) l.length = 0; shaniHostStap = () => {}; shaniVijand = () => false; shaniZetNu('huis'); });
  ok('thuis', await tot(() => shani.plek === 'huis' && shani.a > 0.9, null, 20000));
  ok('de spullen geladen bij het laden van het level', await page.evaluate(() => !!SHANI_WERK.imgs && SHANI_WERK.spul.every(s => imgReady(SHANI_WERK.imgs[s.k]))));
  await page.evaluate(() => { const d = shaniDeur(); world = d.x; ph = d.h; onGround = true; jump = null; facing = -1; });
  await page.waitForTimeout(300);
  await page.evaluate(() => eDruk());
  ok('binnen in haar kamer', await tot(() => !stadTrapFade && binnenBij(world) && binnenBij(world).shani, null, 10000));
  ok('de werkplek staat in haar kamer, met de raamplank', await page.evaluate(() => { const P = shaniWerkPlek(); return !!(P && P.plank && !P.eigenPlank); }));
  ok('de tafel staat tussen haar en de paal, de pot voor de deur', await page.evaluate(() => { const b = shaniKamer(), P = shaniWerkPlek();
    const paal = b.palen[0].x, t = P.x, pot = P.x + SHANI_WERK.spul.find(s => s.pot).dx; return t > shani.x && t < paal && pot > paal && pot < b.deur; }));
  await page.evaluate(() => { world = shani.x + 2.6 * CHAR_H * nowScale(); facing = -1; });
  await telTekenen(); await page.waitForTimeout(800);
  ok('de werkplek wordt getekend', await page.evaluate(() => _wp >= 5), await page.evaluate(() => _wp));
  await verborgen(); await page.waitForTimeout(300); await schiet('kamer');
  if (fouten.size){ for (const f of fouten) console.log('FOUT ' + f); fout += fouten.size; }
  console.log(fout ? fout + ' fout(en)' : 'alles OK');
  await browser.close(); srv.close(); process.exit(fout ? 1 : 0);
});
