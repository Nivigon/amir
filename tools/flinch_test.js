// Proefrit voor de flinch van Amir (FLINCH, notities/flinch.md): Mkuki met de speer en met lege handen, Bhubesi met elke
// stok. Kijkt of hij begint bij een klap, afloopt, opnieuw begint bij een tweede klap, meteen afbreekt bij elke toets, wegblijft
// in de lucht en gebukt, of de besturing even snel terugkomt als zonder flinch, en of alles laadt (geen 404).
// node tools/flinch_test.js [map voor de afdrukken]      (ongeveer een minuut; speer en stokken naast elkaar)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const shots = process.argv[2] || null;
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
let fout = 0;
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const browser = await chromium.launch();
  await Promise.all([proef(browser, false), proef(browser, true)]);
  await browser.close(); srv.close();
  console.log(fout ? fout + ' FOUT' : 'alles goed'); process.exit(fout ? 1 : 0);
});

async function proef(browser, st){
  const wie = st ? 'stokken' : 'speer', page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: shots ? 2 : 1 });
  const fouten = new Set();
  page.on('pageerror', e => fouten.add('fout: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') fouten.add('console: ' + m.text()); });
  page.on('response', r => { if (r.status() >= 400) fouten.add(r.status() + ' ' + r.url()); });
  const ok = (naam, waar, info) => { console.log((waar ? 'OK   ' : 'FOUT ') + wie + ': ' + naam + (info !== undefined ? '  ' + JSON.stringify(info) : '')); if (!waar) fout++; };
  const schiet = async naam => {
    if (!shots) return;
    fs.mkdirSync(shots, { recursive: true });
    const b = await page.evaluate(() => { const r = cv.getBoundingClientRect(), z = viewZoom(), g = H * 0.82 + camY + touchLift();
      return { x: r.left + W / 2 + (window.VPX - W / 2) * z, gy: r.top + g + (window.VPY - g) * z, h: CHAR_H * nowScale() * z }; });
    const c = { x: Math.max(0, b.x - b.h * 1.3), y: Math.max(0, b.gy - b.h * 1.45), width: b.h * 2.6, height: b.h * 1.65 };
    await page.screenshot({ path: path.join(shots, wie + '_' + naam + '.png'), clip: c });
  };
  await page.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
  await page.waitForFunction(() => typeof setLevel === 'function' && typeof REI_1 !== 'undefined');
  await page.evaluate(st => {
    duoKeuzeDoor = true;
    const lv = JSON.parse(JSON.stringify(REI_1)); lv.spawns = []; lv.tips = []; lv.wapenKeuze = false; lv.speerInHand = true;
    if (st){ lv.stokken = true; lv.geenSpeer = true; }
    setLevel(0, [lv]); beginPlay('medium');
  }, st);
  await page.waitForFunction(st => running && !laadWacht && (!st || stokAan()), st, { timeout: 120000 });
  await page.waitForFunction(st => st ? stokBank.flinch.every(imgReady) : flinchImgs && [...flinchImgs.sp, ...flinchImgs.ns].every(imgReady), st, { timeout: 60000 });
  await page.waitForTimeout(500);
  const wacht = ms => page.waitForTimeout(ms);
  // een opname per getekend beeld: welk frame, en welk beeld er echt getekend werd
  await page.evaluate(() => {
    window.OPN = null;
    const lus = () => { if (window.OPN) OPN.push([Math.round(performance.now()), flinchNuF, +hurt.toFixed(2), Math.round(world)]); requestAnimationFrame(lus); };
    lus();
  });
  await page.evaluate(() => { const w0 = wardkVang; wardkVang = (...a) => { VPX = a[6]; VPY = a[7]; return w0(...a); }; });   // waar hij getekend wordt
  await wacht(1200);
  const klap = () => page.evaluate(() => { invuln = 0; lives = 5; hurtPlayer(false); return hurt; });
  const rust = () => page.evaluate(() => { for (const k in keys) keys[k] = false; hurt = 0; knock = 0; invuln = 0; lives = 5; dead = false; flinchWis(); });
  const nu = () => page.evaluate(() => flinchNuF);

  await schiet('staan');
  await page.evaluate(() => { window.OPN = []; }); const h = await klap(); await wacht(1400);
  let o = await page.evaluate(() => { const r = OPN; window.OPN = null; return r; });
  let rij = [...new Set(o.map(a => a[1]))].filter(f => f >= 0);
  ok('een klap: het krimpen en overeind, op volgorde', h > 0 && rij.length >= 7 && rij.every((f, i) => !i || f > rij[i - 1]) && rij.includes(4), rij);
  ok('zolang hurt loopt niet verder dan het diepste frame', o.every(a => a[2] <= 0.02 || a[1] <= 4));
  ok('daarna weer de gewone houding', (await nu()) === -1);
  // tweede klap tijdens het overeind komen
  await rust(); await klap(); await page.waitForFunction(() => flinchNuF >= 6, null, { timeout: 5000, polling: 'raf' }).catch(() => {});
  await page.evaluate(() => { window.OPN = []; }); await klap(); await wacht(120);
  o = await page.evaluate(() => { const r = OPN; window.OPN = null; return r; });
  ok('een tweede klap begint opnieuw', o.some(a => a[1] >= 0 && a[1] <= 2), [...new Set(o.map(a => a[1]))]);
  // elke toets breekt het overeind komen af
  const toetsen = { lopen: 'keys["ArrowLeft"] = keys["a"] = true', slaan: 'startAttack()', springen: 'startJump()', rollen: 'rolStart()', ...(st ? { blokken: 'keys["c"] = true' } : { werpen: 'thrPress()' }) };
  for (const naam in toetsen){
    await rust(); await wacht(250); await klap();
    await page.waitForFunction(() => flinchNuF >= 5, null, { timeout: 5000, polling: 'raf' }).catch(() => {});
    const r = await page.evaluate(async doe => {
      const voor = flinchNuF; let f = ''; try { (0, eval)(doe); } catch (e){ f = e.message; }
      for (let i = 0; i < 4; i++) await new Promise(k => requestAnimationFrame(k));
      return { voor, na: flinchNuF, f };
    }, toetsen[naam]);
    ok(naam + ' breekt het overeind komen af', r.voor >= 5 && r.na === -1 && !r.f, r);
    await rust(); await wacht(naam === 'springen' || naam === 'rollen' || naam === 'werpen' ? 1300 : 500);
    if (naam === 'werpen') await page.evaluate(() => { thr = null; jav = null; if (!spear) { spear = true; setSpearLabel(); } });
  }
  // in de lucht en gebukt: geen flinch
  await rust(); await page.evaluate(() => startJump()); await wacht(200); await klap(); await wacht(80);
  ok('in de lucht geen flinch', (await nu()) === -1, await page.evaluate(() => Math.round(ph))); await wacht(900);
  // geraakt tijdens een slag: de slag stopt en de flinch begint
  await rust(); await page.evaluate(() => startAttack()); await wacht(90); await klap(); await wacht(100);
  ok('geraakt tijdens een slag: de flinch', (await nu()) >= 0, await nu()); await wacht(900);
  await rust(); await page.evaluate(() => { keys['ArrowLeft'] = keys['a'] = true; }); await wacht(300); await klap(); await wacht(150);
  ok('geraakt tijdens het rennen: de flinch', (await nu()) >= 0, await nu());
  await wacht(400); ok('en daarna rent hij meteen door', (await nu()) === -1); await rust(); await wacht(400);
  if (!st){
    await page.evaluate(() => { spear = false; jav = null; setSpearLabel(); }); await wacht(150);
    await schiet('leeg_staan'); await klap(); await wacht(200);
    ok('met lege handen de set zonder speer', await page.evaluate(() => flinchNuF >= 0 && flinchSet() === 'ns')); await rust();
    await page.evaluate(() => { spear = true; setSpearLabel(); }); await wacht(200);
  }
  // stilgezet per frame, voor de afdrukken: links en rechts, met een reserve op de rug, en elke stok
  if (shots){
    await page.evaluate(() => { window.MS0 = FLINCH.ms.slice(); FLINCH.ms.fill(1e7); });
    const zet = f => page.evaluate(f => { hurt = 0; flinchT = 1e7 * f + 1; }, f);
    for (let f = 0; f < 11; f++){ await zet(f); await wacht(90); await schiet('f' + String(f).padStart(2, '0')); }
    await page.evaluate(() => { facing = 1; }); await zet(4); await wacht(120); await schiet('rechts_f04'); await page.evaluate(() => { flinchT = -1; }); await wacht(120); await schiet('rechts_staan');
    await page.evaluate(() => { facing = -1; });
    await page.evaluate(() => { flinchHurt = hurt = 0.375; flinchT = 1e7 * 4 + 1; window.HH = setInterval(() => { hurt = flinchHurt = 0.2; }, 1); }); await wacht(120); await schiet('rood_f04');
    await page.evaluate(() => { clearInterval(HH); hurt = flinchHurt = 0; });
    if (st) for (const s of ['klauw', 'goud', 'ardhi', 'kovu1', 'kovu_goud']){
      await page.evaluate(s => { stokSkinLaad(s); window.stokSkinNu0 = window.stokSkinNu0 || stokSkinNu; stokSkinNu = () => s; }, s).catch(e => ok('stok ' + s, false, e.message));
      await page.waitForFunction(s => stokSkinBank[s] && stokSkinBank[s].flinch.every(imgReady), s, { timeout: 30000 }).catch(() => ok('stok ' + s + ' laadt', false));
      await wacht(600); await zet(0); await wacht(150); await schiet(s + '_f00'); await zet(4); await wacht(150); await schiet(s + '_f04');
    }
    else {
      await page.evaluate(() => { window.rugAan0 = rugAan; rugAan = () => true; rugSperen.length = 0; rugSperen.push({ blauw: false }, { blauw: true }); });
      for (const f of [0, 2, 4, 7, 10]){ await zet(f); await wacht(120); await schiet('rug_f' + String(f).padStart(2, '0')); }
      await page.evaluate(() => { flinchT = -1; }); await wacht(120); await schiet('rug_staan');
    }
    // de outfits en het amulet (de tas): elk ander frame een andere outfit
    const F = [0, 2, 4, 6, 8, 10], O = st ? ['icewarder', 'dawnbreaker', 'firedancer', 'mosscleaver', 'showstopper', 'firemane'] : ['mk1', 'mk2', 'mk3', 'mk4', 'mk5', 'mk6'];
    if (st) await page.evaluate(() => { stokSkinNu = window.stokSkinNu0; }); else await page.evaluate(() => { rugAan = window.rugAan0; });
    await page.evaluate(() => { wardNu = () => ({ s: 'slang', b: null, n: 0, w: false }); amuletKlaar(stokAan() ? 'stok' : 'mk', null); });
    for (let i = 0; i < 6; i++){ await page.evaluate(id => { broekNu = () => broekKleurVan(id); }, O[i]); await zet(F[i]); await wacht(700); await schiet('outfit_' + O[i]); }
    await page.evaluate(() => { flinchT = -1; }); await wacht(300); await schiet('outfit_staan');
    await page.evaluate(() => { FLINCH.ms = MS0; flinchWis(); });
  }
  ok('geen fouten of 404', !fouten.size, [...fouten].slice(0, 6));
  await page.close();
}
