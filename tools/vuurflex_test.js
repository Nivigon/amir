// De flex van de vuurspuwer en zijn fakkel die aan en uit gaat (vaFlex, vaVuur), in het echte spel op een vaste klok.
//   node tools/vuurflex_test.js [map voor de afdrukken] [--rechts] [--film]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), arg = process.argv.slice(2), shots = arg.find(a => !a.startsWith('--')) || require('os').tmpdir() + '/vuurflex';
const RECHTS = arg.includes('--rechts'), FILM = arg.includes('--film'), LEVEL = +(arg.find(a => a.startsWith('--level=')) || '--level=13').slice(8);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => {
  const p = decodeURIComponent(q.url.split('?')[0]);
  fs.readFile(path.join(ROOT, p), (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  fs.mkdirSync(shots, { recursive: true }); if (FILM) fs.mkdirSync(path.join(shots, 'film'), { recursive: true });
  const browser = await chromium.launch(), fouten = new Set();
  const page = await (await browser.newContext({ viewport: { width: 1920, height: 1080 } })).newPage();
  page.on('pageerror', e => fouten.add('fout: ' + e.message + (e.stack || '').split('\n').slice(0, 4).join(' | ')));
  page.on('console', m => { if (m.type() === 'error' && !m.text().includes('net::ERR_')) fouten.add('console: ' + m.text()); });
  page.on('response', r => { if (r.status() >= 400) fouten.add(r.status() + ' ' + r.url()); });
  await page.addInitScript(() => {                 // de vaste klok: na __vast loopt het spel alleen nog op __stap
    const raf = requestAnimationFrame.bind(window), nu = performance.now.bind(performance); let rij = [], vast = false, t = 0;
    performance.now = () => vast ? t : nu();
    window.requestAnimationFrame = f => { if (vast){ rij.push(f); return rij.length; } return raf(x => { if (vast) rij.push(f); else f(x); }); };
    window.__vast = () => { t = nu(); vast = true; };
    window.__stap = n => { for (let i = 0; i < n; i++){ t += 1000 / 60; const r = rij; rij = []; for (const f of r) f(t); } };
  });
  await page.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
  await page.waitForFunction(() => typeof VUUR_LEVELS !== 'undefined'); await page.waitForTimeout(1500);
  await page.evaluate(i => { showMenu('menuLab'); document.getElementById('btnVuur').click(); document.getElementById('cardsVuur').children[i].click(); document.getElementById('btnplayVuur').click(); }, LEVEL - 1);
  await page.waitForTimeout(500); await page.evaluate(() => { if (!running) beginPlay('normal'); });
  await page.waitForFunction(() => running && !laadWacht && vuurAan(), null, { timeout: 180000 });
  await page.waitForTimeout(800); const start = page.getByText('Start level', { exact: true }); if (await start.count() && await start.first().isVisible()) await start.first().click();   // het keuzescherm voor het level
  await page.waitForTimeout(500); await page.evaluate(() => __vast()); await page.waitForTimeout(100);
  const K = page.keyboard; let film = 0, fout = 0;
  const ok = (w, tekst, extra) => { if (!w) fout++; console.log((w ? 'OK   ' : 'FOUT ') + tekst + (extra === undefined ? '' : '  (' + extra + ')')); };
  const stand = () => page.evaluate(() => ({ aan: vaVuur.aan, set: vaNu.set, f: vaNu.f, flex: vaFlex, maat: +vaVlamMaat().toFixed(2), beeld: vaBeeld && vaBeeld._vaNaam, geluid: [...vgLoopt].map(q => q.n), knetter: torchVuur(), x: world, vv: vaZend().vv[0], kalm: +vaKalmT.toFixed(2), rust: +vaVuur.rust.toFixed(1), vijand: islotVijanden().length }));
  const foto = naam => page.screenshot({ path: path.join(shots, (RECHTS ? 'r_' : '') + naam + '.png') });
  let leeg = true;                                 // geen vijanden: het level stuurt anders steeds een nieuwe
  const stap = async n => { for (let i = 0; i < n; i++){ await page.evaluate(leeg => { if (leeg) for (const q of MPC_LIJSTEN) q.l().length = 0; __stap(1); }, leeg); if (FILM && film++ % 2 === 0) await page.screenshot({ type: 'jpeg', quality: 88, path: path.join(shots, 'film', String(film >> 1).padStart(5, '0') + '.jpg') }); } };
  const schoon = ver => { leeg = !ver; return page.evaluate(([ver, r]) => {
    for (const q of MPC_LIJSTEN) q.l().length = 0; vsReset(); vaReset(); level.spawns = []; world = -3000; facing = r ? 1 : -1; invuln = 99; invulnStil = 99; lives = 5; hits = 0; const k = r ? 1 : -1;
    if (ver){ sbSpawn('bandiet', k, world + k * ver * islotA()); const o = islotVijanden()[0][1]; o.x = world + k * ver * islotA(); o.hp = o.maxHp = 9; o.rust = 99; }
  }, [ver, RECHTS]); };
  const emote = async () => { await K.press('y'); await stap(2); await K.press('1'); await stap(1); };
  await page.evaluate(() => { wantSound = true; });

  await schoon(); await stap(30); let s = await stand();
  ok(!s.aan && s.maat === 0 && s.knetter === 0 && s.vv === 0, 'hij begint met de fakkel uit, zonder vlam en zonder geknetter');
  ok(/^vuur\|rust\|\d+\|u/.test(s.beeld), 'met een koude kop', s.beeld); await foto('uit');
  const x0 = s.x; await emote(); s = await stand();
  ok(s.set === 'flex' && s.flex >= 0, 'Y en dan 1: de flex'); await stap(2); s = await stand(); ok(s.geluid.includes('flex'), 'met zijn geluid');
  await stap(56); await foto('flex_omhoog'); s = await stand(); ok(!s.aan && s.maat === 0, 'omhoog en stil: nog uit', 't ' + s.flex.toFixed(2));
  await stap(56); s = await stand(); ok(!s.aan, 'vlak voor de klap nog uit', 't ' + s.flex.toFixed(2)); await foto('flex_zwaai');
  await stap(8); s = await stand(); ok(s.aan && s.maat > 0, 'op de klap vat hij vlam', 't ' + s.flex.toFixed(2) + ', maat ' + s.maat); await foto('flex_aan');
  await stap(4); await foto('flex_aan2'); await stap(8); await foto('flex_aan3'); await stap(50); s = await stand(); await foto('flex_na');
  ok(!s.beeld.includes('|u') && s.set === 'flex' && s.knetter > 0, 'en hij brandt en knettert', s.beeld);
  await stap(120); s = await stand(); ok(s.flex < 0 && s.set === 'rust' && s.aan, 'daarna staat hij weer gewoon, met vuur', JSON.stringify(s)); await foto('na');
  ok(Math.abs(s.x - x0) < 1, 'hij is niet van zijn plek');
  await stap(60 * 12); s = await stand(); ok(!s.aan && s.maat === 0, 'na 12 s zonder gevecht gaat hij uit', JSON.stringify(s));

  const co = await page.evaluate(() => {           // wat een teamgenoot met deze stand doet, zonder tweede venster
    const V = vaVan('vuur|flex|40|zu2'), W0 = vaVan('vuur|rust|3|u'), uit = vaVlamVan(W0, { vv: [0, 0, 1.05] }), c = vaDoek(V.set, V.f, VUUR_OUTFIT.lijst[2], V.zwaar), n = vlPloffen.length;
    vsPlofVan({ x: playerX(), h: 40, k: 1, fx: 1 }); return { z: V.zwaar, u: W0.zwaar, q: uit.q, b: c._vaNaam, plof: vlPloffen.length - n, gewoon: vaVan('vuur|rust|3').zwaar }; });
  ok(co.z === 'zu2' && co.u === 'u' && co.q === 0 && co.b === 'vuur|flex|40|zu2' && co.plof === 1 && co.gewoon === '', 'een teamgenoot leest de stand goed', JSON.stringify(co));

  await schoon(); await stap(30); await emote(); await stap(40); await K.down('ArrowLeft'); await stap(3); s = await stand(); await foto('lopen');
  ok(s.flex < 0 && !s.aan && s.set === 'ren' && !s.geluid.includes('flex'), 'lopen breekt de flex af, met het geluid', s.set); await stap(20); await foto('ren'); await K.up('ArrowLeft'); await stap(10);
  await emote(); await stap(40); await K.press('f'); await stap(6); s = await stand(); ok(s.flex < 0 && s.aan, 'slaan ook, en dan is de fakkel meteen aan', s.set);

  await schoon(3); await stap(4); s = await stand(); ok(s.aan && s.maat > 0, 'een vijand dichtbij: hij gaat vanzelf aan', 'maat ' + s.maat); await stap(40); await foto('gevecht');
  await emote(); await stap(20); s = await stand(); ok(s.set === 'flex' && !s.aan, 'flexen met een vijand erbij: hij dooft eerst'); await stap(140); s = await stand(); ok(s.aan, 'en gaat aan op de klap');
  await schoon(); await stap(10); await K.press('ArrowUp'); await stap(10); await K.press('y'); await K.press('1'); await stap(2); s = await stand(); ok(s.flex < 0, 'in de lucht geen flex');
  await stap(60); await K.down('ArrowDown'); await stap(30); await foto('laag'); await K.up('ArrowDown'); await stap(30); await K.press('v'); await stap(20); await foto('rol'); await stap(60);
  await page.evaluate(() => amirSterf()); await stap(30); s = await stand(); ok(s.maat === 0 || !s.aan, 'dood met een koude fakkel geeft geen vlam', JSON.stringify(s));
  console.log(fouten.size ? [...fouten].join('\n') : 'geen fouten in de console'); console.log(fout ? fout + ' FOUT' : 'alles goed');
  await browser.close(); srv.close(); process.exit(fouten.size || fout ? 1 : 0);
});
