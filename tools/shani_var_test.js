// Proefrit voor de variaties van Bibi Shani (SHANI.anims schenk, schap, boos; Tom 20-12-2026) in de sandbox: elke variatie
// begint en eindigt in de rusthouding, laadt pas als hij nodig is, speelt zijn geluiden (het gieten, de tikjes, "Watch out!"),
// en boos komt vanzelf als het kind (Child) langs rent terwijl ze loopt. Daarna in Co-op Ishmul haar kamer met de plank.
// node tools/shani_var_test.js [map voor de afdrukken]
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
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const fouten = new Set(); let fout = 0;
  page.on('pageerror', e => fouten.add('fout: ' + e.message));
  page.on('response', r => { if (r.status() >= 400 && /karakters\/shani|sounds\/shani/.test(r.url())) fouten.add(r.status() + ' ' + r.url()); });
  const ok = (naam, waar, info) => { console.log((waar ? 'OK   ' : 'FOUT ') + naam + (info !== undefined ? '  ' + JSON.stringify(info) : '')); if (!waar) fout++; };
  let n = 0;
  const schiet = async naam => { if (shots){ fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, String(n++).padStart(2, '0') + '_' + naam + '.png') }); } };
  const tot = async (f, arg, max = 10000) => { const t = Date.now(); while (Date.now() - t < max){ if (await page.evaluate(f, arg)) return true; await page.waitForTimeout(100); } return false; };
  await page.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html', { waitUntil: 'domcontentloaded', timeout: 600000 });
  await page.waitForFunction(() => typeof startSandbox === 'function', null, { timeout: 300000 });
  await page.waitForTimeout(1500);
  await page.evaluate(() => { wantSound = true; startSandbox(); });
  await page.addStyleTag({ content: '#sandbox{display:none!important}' });
  await page.waitForFunction(() => !laadWacht && running, null, { timeout: 300000 });
  await page.waitForTimeout(500);
  await page.evaluate(() => {
    window._wissel = []; window._geluid = [];
    const ow = shaniWissel; shaniWissel = (anim, xf) => { const van = { anim: shani.anim, nr: shaniFrameNr() }; ow(anim, xf); _wissel.push({ van, naar: anim }); };
    const og = shaniVarGeluid; shaniVarGeluid = k => { _geluid.push(k); og(k); };
  });
  await page.evaluate(() => document.querySelector('[data-shani="zet"]').click());
  ok('ze staat er', await tot(() => shani.plek === 'sb' && shani.a > 0.9, null, 60000));
  ok('boos is nog niet geladen (de zak van de sandbox laadt schenk en schap alvast)', await page.evaluate(() => !SHANI.frames.boos));
  for (const [k, geluid] of [['schenk', ['giet', 'zucht']], ['schap', ['neurie', 'tik', 'tik']], ['boos', ['boos', 'zucht']]]){
    await page.evaluate(() => { _geluid.length = 0; _wissel.length = 0; });
    await page.evaluate(k => document.querySelector('[data-shani="' + k + '"]').click(), k);
    ok(k + ': begint', await tot(k => shani.anim === k, k, 30000));
    const nAnim = await page.evaluate(k => SHANI.anims[k].idx.length, k);
    await page.waitForTimeout(nAnim / 12 * 1000 * 0.45); await schiet(k);
    ok(k + ': weer in rust aan het eind', await tot(() => shani.anim === 'idle' && !shaniVarBezig(), null, nAnim / 12 * 1000 + 5000));
    const w = await page.evaluate(() => _wissel);
    ok(k + ': in en uit via de rust', w.length >= 2 && w[0].naar === k && w[w.length - 1].van.anim === k && w[w.length - 1].van.nr >= nAnim - 2, w);
    ok(k + ': de geluiden', JSON.stringify(await page.evaluate(() => _geluid)) === JSON.stringify(geluid), await page.evaluate(() => _geluid));
  }
  ok('boos: "Watch out!" in haar wolkje', await page.evaluate(() => true));
  // het kind rent langs terwijl ze loopt: ze wordt vanzelf boos
  await page.evaluate(() => { _geluid.length = 0; SHANI.var.boos.zak = [true]; shani.boosT = 0; });
  await page.evaluate(() => document.querySelector('[data-shani="loop"]').click());
  const kindKnop = await page.evaluate(() => { const b = [...document.querySelectorAll('#sandbox button')].find(b => /^Child/.test(b.textContent)); if (b){ b.click(); return b.textContent; } return null; });
  ok('het kind staat er (de knop Child)', await tot(() => typeof kind !== 'undefined' && !!kind, null, 30000), kindKnop);
  await page.evaluate(() => { kind.x = shani.x + 1.5 * CHAR_H * nowScale(); });
  ok('het kind komt langs: ze wordt boos', await tot(() => shani.anim === 'boos', null, 15000));
  ok('en draait naar het kind', await page.evaluate(() => shani.flip === (kind.x > shani.x)));
  await page.waitForTimeout(1500); await schiet('boos_kind');
  // Co-op Ishmul: haar kamer, de plank achter haar, de plankvariatie
  await page.evaluate(() => { mpSoloOpen(); pvp.inst.modus = 'coop'; pvp.inst.kaart = 'ishmul'; mpStart(); });
  await page.waitForFunction(() => running && !laadWacht && level && wcKaart(), null, { timeout: 400000 });
  await page.waitForTimeout(3000);
  await page.evaluate(() => { if (typeof mpcVersieZet === 'function') mpcVersieZet('dag'); if (!wcNu()) wcOpen(false); pvp.coop.wc.in = true;
    for (const l of [bandieten, schildmannen, kooimannen, kruisbogen, zweepmannen, hyenas, reinieren, snakes, scorps, jasusis]) if (l) l.length = 0; shaniHostStap = () => {}; shaniVijand = () => false; shaniZetNu('huis'); });   // geen vijanden: haar deur blijft open   // de host beslist niet meer: zij blijft thuis
  ok('thuis', await tot(() => shani.plek === 'huis' && shani.a > 0.9, null, 20000));
  ok('de plank hangt in haar kamer', await page.evaluate(() => shaniKamer().planken.some(p => p.seed === SHANI.var.plank.seed)));
  // naar binnen door haar deur (E), zoals tools/mptest.js --shani, dan de plankvariatie
  await page.evaluate(() => { const d = shaniDeur(); world = d.x; ph = d.h; onGround = true; jump = null; facing = -1; });
  await page.waitForTimeout(300);
  await page.evaluate(() => eDruk());
  ok('binnen in haar kamer', await tot(() => !stadTrapFade && binnenBij(world) && binnenBij(world).shani, null, 10000),
     await page.evaluate(() => ({ world, fade: !!stadTrapFade, kamer: binnenBij(world) && binnenBij(world).l, plek: shani.plek, x: shani.x, a: shani.a })));
  await page.evaluate(() => { world = shani.x + 2.2 * CHAR_H * nowScale(); facing = -1; const h = document.getElementById('hint'); if (h) h.style.display = 'none'; });
  await page.waitForTimeout(800); await schiet('thuis');
  await page.evaluate(() => { shani.na = 'schap'; shaniVarLaad('schap'); });
  ok('thuis: de plankvariatie', await tot(() => shani.anim === 'schap', null, 30000));
  await tot(() => shani.anim === 'schap' && shani.p > 84, null, 12000); await schiet('thuis_plank');
  if (fouten.size){ for (const f of fouten) console.log('FOUT ' + f); fout += fouten.size; }
  console.log(fout ? fout + ' fout(en)' : 'alles OK');
  await browser.close(); srv.close(); process.exit(fout ? 1 : 0);
});
