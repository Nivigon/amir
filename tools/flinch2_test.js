// Proefrit voor de flinch van de vuurspuwer (set flinch in vuur.json, vaKies) en van de bandiet (BAN_FLINCH). Notitie: notities/flinch.md.
// node tools/flinch2_test.js [map voor de afdrukken]      loopt op een vaste klok (elk beeld 1/60 s), ongeveer een minuut
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), shots = process.argv[2] || null; if (shots) fs.mkdirSync(shots, { recursive: true });
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
let fout = 0;
const ok = (naam, waar, info) => { console.log((waar ? 'OK   ' : 'FOUT ') + naam + (info !== undefined ? '  ' + JSON.stringify(info) : '')); if (!waar) fout++; };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1920, height: 1080 } }), fouten = new Set();
  page.on('pageerror', e => fouten.add('fout: ' + e.message + ' ' + (e.stack || '').split('\n')[1])); page.on('response', r => { if (r.status() >= 400) fouten.add(r.status() + ' ' + r.url()); });
  await page.addInitScript(() => {
    const raf = requestAnimationFrame.bind(window), nu = performance.now.bind(performance); let rij = [], vast = false, t = 0;
    performance.now = () => vast ? t : nu();
    window.requestAnimationFrame = f => { if (vast){ rij.push(f); return rij.length; } return raf(x => { if (vast) rij.push(f); else f(x); }); };
    window.__vast = () => { t = nu(); vast = true; };
    window.__stap = n => { for (let i = 0; i < n; i++){ t += 1000 / 60; const r = rij; rij = []; for (const f of r) f(t); } };
  });
  await page.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
  await page.waitForFunction(() => typeof VUUR_LEVELS !== 'undefined'); await page.waitForTimeout(1500);
  await page.evaluate(() => { duoKeuzeDoor = true; const lv = JSON.parse(JSON.stringify(REI_1)); lv.spawns = []; lv.tips = []; lv.wapenKeuze = false; lv.speerInHand = true; lv.vuur = { ...VUUR_13.vuur, basis: true }; lv.stokken = true; lv.geenSpeer = true;
    setLevel(0, [lv]); beginPlay('normal'); });
  await page.waitForFunction(() => running && !laadWacht && vuurAan(), null, { timeout: 180000 }); 
  await page.evaluate(() => { for (const v of [undefined, true, 'as', 'duin']) banLaad(v); });   // na het laden: het laadscherm ruimt op wat het level niet vraagt
  await page.waitForFunction(() => [undefined, true, 'as', 'duin'].every(v => { const b = banVar(v).bank; return b.flinch && b.flinch.every(imgReady) && b.run.every(imgReady); }), null, { timeout: 60000 }); await page.waitForTimeout(500);
  await page.evaluate(() => __vast()); await page.waitForTimeout(100);
  const K = page.keyboard, stap = n => page.evaluate(n => __stap(n), n), foto = naam => shots ? page.screenshot({ path: path.join(shots, naam + '.png') }) : null;
  const schoon = async () => { for (const k of ['ArrowLeft', 'ArrowDown', 'ArrowUp', 'f', 'v', 'c']) await K.up(k); await page.evaluate(() => { for (const q of MPC_LIJSTEN) q.l().length = 0; vsReset(); level.spawns = []; world = -3000; facing = -1; hurt = 0; knock = 0; invuln = 0; lives = 5; dead = false; }); await stap(60); };
  const klap = () => page.evaluate(() => { invuln = 0; lives = 5; hurtPlayer(false); });
  const nu = () => page.evaluate(() => vaNu.set === 'flinch' ? vaNu.f : -1);
  const film = async (n, elk) => { const r = []; for (let i = 0; i < n; i++){ await stap(1); r.push(await nu()); if (elk) await elk(i); } return r; };

  // ---- de vuurspuwer
  await schoon(); await foto('vuur_staan'); await klap();
  let r = await film(60, async i => { if ([1, 4, 6, 9, 16, 25, 29, 33, 38].includes(i)) await foto('vuur_' + String(i).padStart(2, '0')); });
  const reeks = r.filter((f, i) => f !== r[i - 1]);
  ok('vuur: alle elf beelden in de goede volgorde, en dan klaar', JSON.stringify(reeks.filter(f => f >= 0)) === '[0,1,2,3,4,5,6,7,8,9,10]' && r[59] === -1, reeks);
  ok('vuur: zolang hurt loopt niet voorbij het diepste beeld', r.slice(0, 22).every(f => f <= 4), r.slice(0, 24));
  await schoon(); await klap(); await stap(20); await klap(); await stap(2); ok('vuur: een tweede klap begint opnieuw', (await nu()) <= 1, await nu());
  for (const [naam, toets, n] of [['lopen', 'ArrowLeft', 3], ['slaan', 'f', 14], ['bukken', 'ArrowDown', 3], ['springen', 'ArrowUp', 3], ['rollen', 'v', 3]]){
    await schoon(); await klap(); await stap(26); const voor = await nu(); await K.down(toets); await stap(n); const na = await nu(); ok('vuur: ' + naam + ' breekt het overeind komen af', voor >= 5 && na === -1, [voor, na, await page.evaluate(() => vaNu.set)]); await K.up(toets);
  }
  await schoon(); await K.down('ArrowUp'); await stap(12); await klap(); await stap(3); ok('vuur: niet in de lucht', (await nu()) === -1); await K.up('ArrowUp'); await stap(60);

  // ---- de bandiet, in vier kleuren
  for (const [naam, z] of [['gewoon', {}], ['elite', { elite: true }], ['duin', { duin: true }], ['as', { chaser: true }]]) for (const lang of [false, true]){
    await schoon();
    await page.evaluate(z => { invuln = 99; sbSpawn('bandiet', -1, world - 1.6 * islotA()); const o = bandieten[0]; Object.assign(o, z); o.x = world - 1.6 * islotA(); o.hp = o.maxHp = 9; o.base = ph; o.gegooid = true; }, z);
    await stap(2);
    await page.evaluate(lang => { const o = bandieten[0]; banSet(o, 'run'); o.inv = 0; o.stokStun = 0; const oud = comboTerugNu; if (lang) comboTerugNu = () => true; hitBandiet(o); comboTerugNu = oud; }, lang);
    const f = []; let klaar = null;
    for (let i = 0; i < 110; i++){ await stap(1); const [q, rust, set] = await page.evaluate(() => { const o = bandieten[0]; return o ? [banFlinchF(o), o.rust, banTekenSet(o)] : [-2, 0]; }); f.push(q); if (klaar === null && q === -1) klaar = [i, rust];
      if (naam === 'gewoon' && (lang ? [2, 6, 20, 58, 62, 66] : [1, 5, 8, 11]).includes(i)) await foto('ban_' + (lang ? 'lang' : 'kort') + '_' + String(i).padStart(2, '0')); if (naam !== 'gewoon' && lang && i === 20) await foto('ban_' + naam); }
    const R = f.filter((q, i) => q >= 0 && q !== f[i - 1]);
    ok('bandiet ' + naam + (lang ? ', de terugslag: helemaal dubbel' : ', gewone treffer: een korte schok'), JSON.stringify(R) === (lang ? '[0,1,2,3,4,5,6,7,8]' : '[0,6,7,8]') && klaar && klaar[1] < 0.03, [R, klaar]);
  }
  ok('geen fouten en geen 404', !fouten.size, [...fouten]);
  await browser.close(); srv.close(); console.log(fout ? fout + ' FOUT' : 'alles goed'); process.exit(fout ? 1 : 0);
});
