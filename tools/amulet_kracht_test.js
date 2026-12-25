// Proefrit voor de krachten van het wakkere amulet (WARDK) in de sandbox: het ankerpunt op zijn borst per frame, de
// Moonwind (de aanvaller vliegt weg, de klap telt), de Stoneglow (de aanvaller versteent, de klap telt niet, een treffer
// breekt het steen), de Nightfang (een tik gif en dan klaar), de geeststaart (een klap), de kans uit de knikkerzak, en een
// elite (nooit de laatste klap). node tools/amulet_kracht_test.js [map voor de afdrukken]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), shots = process.argv[2] || null;
const srv = http.createServer((q, r) => {
  fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])), (e, d) => { if (e){ r.writeHead(404); r.end(); return; }
    const t = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.jpg': 'image/jpeg' }[path.extname(q.url.split('?')[0])] || 'application/octet-stream';
    r.writeHead(200, { 'Content-Type': t }); r.end(d); });
}).listen(0, async () => {
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const fouten = new Set(); let fout = 0;
  page.on('pageerror', e => fouten.add('fout: ' + e.message + ' ' + String(e.stack).split('\n')[1]));
  page.on('response', r => { if (r.status() >= 400 && /borst|martine|schorpioen|kivuli/.test(r.url())) fouten.add(r.status() + ' ' + r.url()); });
  const ok = (naam, waar, info) => { console.log((waar ? 'OK   ' : 'FOUT ') + naam + (info !== undefined ? '  ' + JSON.stringify(info) : '')); if (!waar) fout++; };
  await page.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
  await page.waitForFunction(() => typeof startSandbox === 'function'); await page.waitForTimeout(1000);
  await page.evaluate(() => startSandbox());
  await page.addStyleTag({ content: '#sandbox{display:none!important}' });
  await page.waitForFunction(() => !laadWacht && running, null, { timeout: 120000 });
  await page.evaluate(() => { banLaad(); wardkLaad(); });
  await page.waitForFunction(() => wardkBorsten && wardkBeeld.every(imgReady) && banFrameImg({ state: 'run', frame: 0 }) && imgReady(banFrameImg({ state: 'run', frame: 0 })), null, { timeout: 60000 });
  // een bandiet naast Amir, met het amulet van deze soort wakker; hij staat stil (rust)
  const zet = (soort, o = {}) => page.evaluate(([soort, o]) => {
    for (const q of MPC_LIJSTEN) if (!q.los) q.l().length = 0;
    wardkReset(); gifVijanden.length = 0; buitZakken = {};
    const s = soort === 'schorpioen' ? 'schorpioen' : 'slang';
    wardZet(Object.assign(wardNieuw(s), { b: soort, n: 7, w: true, aan: true }));
    const b = makeBandiet(playerX() + (o.kant || 1) * 1.1 * islotA(), o.kant || 1); b.base = ph; b.hp = b.maxHp = o.hp || 3; b.rust = 9; b.elite = !!o.elite; b.gegooid = true; b.dolkUit = false;
    bandieten.push(b); window.doelwit = b; invuln = 0; jump = null;
  }, [soort, o]);
  const kracht = () => page.evaluate(() => wardkStart(wardkSoort(), 'bandieten', doelwit));
  const schiet = async (naam, ts) => { if (!shots) return; fs.mkdirSync(shots, { recursive: true });
    for (const t of ts){ await page.waitForFunction(t => !wardkFx.length || wardkFx[0].t >= t, t, { polling: 'raf' }); await page.screenshot({ path: path.join(shots, naam + '_' + t + '.png'), clip: { x: 340, y: 200, width: 600, height: 500 } }); } };

  const uv = await page.evaluate(() => ['stokken_kovu_goud/slag/slag_08', 'beweging/run/nieuw/ren_ns_12', 'aanval/combo/combo_05'].map(f => wardkBorstUV('klein/karakters/amir/' + f + '.png')));
  ok('de borst is gemeten per frame, ook in klein/ en voor een andere stok', uv.every(p => p && p[0] > 0.2 && p[0] < 0.8 && p[1] > 0.15 && p[1] < 0.8), uv);

  await zet('knock');
  let r = await page.evaluate(() => { const x0 = doelwit.x; let n = 0; for (let i = 0; i < 20; i++){ invuln = 0; wardkFx.length = 0; if (wardkGeraakt(false)) n = -99; else if (wardkFx.length) n++; } wardkFx.length = 1; return { n, x0 }; });
  ok('Moonwind: 4 van de 20 treffers (1 op 5), de klap gaat door', r.n === 4 || r.n === 3, r.n);
  await zet('knock'); const x0 = await page.evaluate(() => doelwit.x); await kracht(); await schiet('knock', [0.05, 0.18, 0.35]); await page.waitForTimeout(1200);
  const ver = await page.evaluate(x0 => (doelwit.x - x0) / islotA(), x0);
  ok('Moonwind: de vijand vliegt weg van Amir', ver > 0.8, +ver.toFixed(2));

  await zet('fosfor');
  r = await page.evaluate(() => { let n = 0; for (let i = 0; i < 16; i++){ wardkFx.length = 0; if (wardkGeraakt(false)) n++; } const ruw = n; return ruw; });
  ok('Stoneglow: 2 van de 16 treffers (1 op 8) gaan niet door', r === 2, r);
  await zet('fosfor'); await kracht(); await page.waitForFunction(() => doelwit.wkSteen > 0, null, { timeout: 3000 });
  const f0 = await page.evaluate(() => [doelwit.frame, doelwit.x]); await page.waitForTimeout(150);
  if (shots) await page.screenshot({ path: path.join(shots, 'fosfor_steen.png'), clip: { x: 340, y: 200, width: 600, height: 500 } });
  const f1 = await page.evaluate(() => [doelwit.frame, doelwit.x, doelwit.wkSteen]);
  ok('Stoneglow: hij staat stil als steen', f1[2] > 0 && f1[0] === f0[0] && Math.abs(f1[1] - f0[1]) < 3, [f0, f1]);
  await page.evaluate(() => { doelwit.inv = 0; hitBandiet(doelwit); });
  await page.waitForTimeout(150);
  ok('een treffer breekt het steen, met brokken', await page.evaluate(() => !doelwit.wkSteen && wardkBrok.length > 0));
  await zet('fosfor'); await kracht();
  ok('en anders is het vanzelf voorbij', await page.waitForFunction(() => wardkFx.length === 0 && !doelwit.wkSteen, null, { timeout: 8000 }).then(() => true, () => false));

  await zet('zwart'); await kracht(); await schiet('zwart', [0.06, 0.2, 0.34, 0.55, 0.8, 1.2]);
  await page.waitForFunction(() => doelwit.hp < 3, null, { timeout: 8000 }).catch(() => {}); await page.waitForTimeout(3600);
  r = await page.evaluate(() => ({ hp: doelwit.hp, gif: !!doelwit.gif })); ok('Nightfang: een tik gif en dan klaar', r.hp === 2 && !r.gif, r);

  await zet('schorpioen'); await kracht(); await schiet('staart', [0.02, 0.08, 0.14, 0.2, 0.3, 0.4]);
  await page.waitForFunction(() => !wardkFx.length, null, { timeout: 5000 });
  ok('Scorpion: de staart steekt een keer', await page.evaluate(() => doelwit.hp) === 2, await page.evaluate(() => doelwit.hp));
  // de inslag: de groene flits, het gevoel en de steek, en daarna is alles weer weg
  await zet('schorpioen'); await page.evaluate(() => { window.steken = 0; const oud = banStemSpeel; window.banStemSpeel = (k, v) => { if (k === wardkSteekSnd) steken++; return oud(k, v); }; hitstop = 0; });
  await kracht(); await page.waitForFunction(() => wardkFx[0] && wardkFx[0].raak, null, { polling: 'raf', timeout: 5000 });
  r = await page.evaluate(() => ({ tref: wardkFx[0].tref, groen: doelwit._wkGroen > 0, steken, geluid: wantSound }));
  ok('Scorpion: de inslag geeft de groene flits en een steek', r.tref && r.groen && r.steken === (r.geluid ? 1 : 0), r);
  ok('en de groene flits en de staart zijn daarna weg', await page.waitForFunction(() => !wardkFx.length && !(doelwit._wkGroen > 0), null, { timeout: 5000 }).then(() => true, () => false));
  await zet('schorpioen', { kant: -1 }); await kracht(); await schiet('staart_links', [0.1, 0.25]);

  await zet('schorpioen', { elite: true, hp: 1 }); await kracht(); await page.waitForTimeout(1500);
  r = await page.evaluate(() => { const een = doelwit.hp; wardkHalf(doelwit); return [een, doelwit.hp]; });
  ok('een elite: een half leven, nooit de laatste klap', r[0] === 0.5 && r[1] === 0.5, r);

  await zet('schorpioen'); await page.evaluate(() => { wardkKlok = 0.3; });
  ok('in gevecht komt hij vanzelf', await page.waitForFunction(() => wardkFx.length === 1 && wardkKlok >= 19, null, { timeout: 5000 }).then(() => true, () => false));
  await page.evaluate(() => { wardNu().aan = false; wardkFx.length = 0; wardkKlok = 0; }); await page.waitForTimeout(400);
  ok('zonder het amulet in het vak gebeurt er niets', await page.evaluate(() => !wardkFx.length && !wardkGeraakt(false)));
  ok('de knoppen in de sandbox', await page.evaluate(() => { document.querySelector('.sbwardk[data-wardk="zwart"]').click(); return wardkSoort() === 'zwart' && wardkFx.length === 1 && /spits something black/.test(wardUitleg(wardNu())); }));
  ok('geen fouten', !fouten.size, [...fouten]);
  await browser.close(); srv.close(); process.exit(fout ? 1 : 0);
});
