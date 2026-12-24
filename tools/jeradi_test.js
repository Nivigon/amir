// Proefrit voor Jeradi, die het gif verkoopt (JER), in de sandbox (de knoppen onder Jeradi): hij laadt, wandelt en komt precies uit
// waar hij heen wilde, fluistert tegen een dadelverkoper zonder een korte lus, kijkt op als Amir komt (...Yes?), opent met E zijn
// kistje en gaat daarna verder, en de rug-variant. Bij elke wissel van beeld kijkt de test of hij bestaat in de kaart van de clips
// (geen sprong), en draai en rug staan nooit gespiegeld. node tools/jeradi_test.js [map voor de afdrukken]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const shots = process.argv[2] || null;
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; }
    const t = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.jpg': 'image/jpeg', '.webp': 'image/webp' }[path.extname(f)] || 'application/octet-stream';
    r.writeHead(200, { 'Content-Type': t }); r.end(d); });
}).listen(0, async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: shots ? { width: 1920, height: 1080 } : { width: 1280, height: 720 } });
  const fouten = new Set(); let fout = 0;
  page.on('pageerror', e => fouten.add('fout: ' + e.message));
  page.on('response', r => { if (r.status() >= 400) fouten.add(r.status() + ' ' + r.url()); });
  const ok = (naam, waar, info) => { console.log((waar ? 'OK   ' : 'FOUT ') + naam + (info !== undefined ? '  ' + JSON.stringify(info) : '')); if (!waar) fout++; };
  let n = 0;
  const schiet = async naam => { if (shots){ fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, String(n++).padStart(2, '0') + '_' + naam + '.png') }); } };
  const tot = async (f, arg, max = 10000) => { const t = Date.now(); while (Date.now() - t < max){ if (await page.evaluate(f, arg)) return true; await page.waitForTimeout(60); } return false; };
  const klik = w => page.evaluate(w => document.querySelector('[data-jeradi="' + w + '"]').click(), w);
  await page.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html');
  await page.waitForFunction(() => typeof startSandbox === 'function');
  await page.waitForTimeout(1500);
  await page.evaluate(() => startSandbox());
  await page.addStyleTag({ content: '#sandbox{display:none!important}' });
  await page.waitForFunction(() => !laadWacht && running, null, { timeout: 120000 });
  await page.waitForTimeout(500);
  await page.evaluate(() => {
    window._snd = []; const _play = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function(){ if (this.src.includes('sounds/jeradi/')) _snd.push(this.src.split('/').pop().slice(0, -4)); return _play.call(this); };
    wantSound = true;
    window._j = [];                                  // elk beeld dat hij laat zien
    const oud = jerVolgend; jerVolgend = () => { const van = [jer.set, jer.fr], v = oud(); if (v) _j.push({ van, naar: v.slice(), recht: JER.sets[v[0]].recht, flip: jer.flip, x: jer.x }); return v; };
  });
  await klik('zet');
  ok('hij staat er, naar Amir toe', await tot(() => jer.plek === 'sb' && jer.a > 0.9 && JER.frames.idle.every(im => imgReady(im)) && jer.flip, null, 60000));
  await page.waitForTimeout(700); await schiet('idle');
  // wandelen, met Amir ver weg
  await page.evaluate(() => { world += 900; }); await klik('loop');
  ok('hij wandelt', await tot(() => jer.set === 'loop'));
  const plan = await page.evaluate(() => ({ x: jer.x, doel: jer.loop.doel, f: +jer.loop.f.toFixed(2) }));
  await page.waitForTimeout(700); await schiet('loop');
  ok('en komt precies uit waar hij heen wilde', await tot(d => jer.set === 'idle' && Math.abs(jer.x - d) < 3, plan.doel, 30000), Object.assign(plan, { x1: await page.evaluate(() => Math.round(jer.x)) }));
  await klik('zet'); await page.evaluate(() => { world += 1300; });
  // fluisteren
  await klik('fluister');
  ok('hij loopt naar de dadelverkoper en fluistert', await tot(() => jer.set === 'fluister', null, 40000), await page.evaluate(() => ({ x: Math.round(jer.x), klant: Math.round(jer.sbKlant.x), flip: jer.flip })));
  await page.waitForTimeout(1200); await page.evaluate(() => { window._w = world; world = jer.x + 2.2 * jerA(); }); await page.waitForTimeout(900); await schiet('fluister');
  await page.evaluate(() => { jer.praatT = 16; window._f0 = _j.length; }); await page.waitForTimeout(12000);
  const stukken = await page.evaluate(() => _j.slice(_f0).filter(q => q.van[0] === 'fluister' && [3, 24, 29].includes(q.van[1])).map(q => q.van[1] + '>' + q.naar[1]).join(' '));
  ok('het fluisteren wisselt af (knikken, dichtbij, overeind)', /3>4/.test(stukken) && /29>28|29>30/.test(stukken), stukken);
  // betrapt
  await page.evaluate(() => { jer.praatT = 12; world = jer.x + 1.2 * jerA(); ph = terrainH(world); facing = -1; onGround = true; jump = null; });
  ok('Amir komt dichtbij: hij kijkt op, "...Yes?"', await tot(() => jer.set === 'blik' && jer.fr === 11 && jer.zeg === '...Yes?', null, 8000));
  await page.waitForTimeout(300); await schiet('betrapt');
  await page.waitForTimeout(1500); ok('en wacht', await page.evaluate(() => jer.set === 'blik' && jer.fr === 11));
  await page.evaluate(() => { world = jer.x + 140; });
  await tot(() => jer.zegT <= 0, null, 5000); await page.waitForTimeout(300);
  ok('het wolkje [E] Trade', await page.evaluate(() => praatDoel() === 'jeradi')); await schiet('trade');
  await page.evaluate(() => eDruk());
  ok('E: eerst naar rust, dan zijn kistje', await tot(() => winkelUIAan && jerWaar.mijnUI && jer.set === 'idle' && jer.flip, null, 8000), await page.evaluate(() => jer.zeg));
  await page.waitForTimeout(500); await schiet('kistje');
  const voor = await page.evaluate(() => { window._g = gifCarry; document.querySelector('#kmhaken .km-haak').click(); document.getElementById('kmkoop').click(); return { gif: gifCarry - _g, zeg: jer.zeg }; });
  ok('een gif gekocht', voor.gif === 1, voor);
  await page.evaluate(() => { for (let i = 0; i < 4; i++) document.getElementById('kmkoop').click(); });
  ok('vol: Enough for one day.', await page.evaluate(() => jer.zeg === 'Enough for one day.' || jer.zeg === 'Not enough. I can wait.'), await page.evaluate(() => ({ zeg: jer.zeg, gif: gifCarry, niet: document.getElementById('kmniet').textContent })));
  await page.evaluate(() => winkelUIDicht());
  ok('dicht: het afscheid', await tot(() => jer.zeg === 'Go. We will see you.' && !jerWaar.mijnUI, null, 2000));
  await page.waitForTimeout(400); await page.evaluate(() => { world = jer.x + 1400; });
  ok('Amir weg: hij fluistert verder', await tot(() => jer.set === 'fluister', null, 12000));
  // de rug-variant
  await page.evaluate(() => { world -= 1500; }); await klik('zet'); await page.evaluate(() => { world -= 1500; }); await klik('rug');
  ok('hij loopt erlangs en fluistert met zijn rug naar ons', await tot(() => jer.set === 'rug', null, 40000), await page.evaluate(() => ({ x: Math.round(jer.x), klant: Math.round(jer.sbKlant.x) })));
  await page.evaluate(() => { world = jer.x + 2.2 * jerA(); }); await page.waitForTimeout(900); await schiet('rug');
  await page.evaluate(() => { world = jer.x + 140; });
  ok('betrapt van achteren: hij draait terug en kijkt Amir aan', await tot(() => jer.set === 'idle' && jer.flip, null, 10000)); await page.waitForTimeout(300); await schiet('rug_terug');
  // geen sprong: elke wissel tussen twee clips is er een die in de kaart staat
  const mis = await page.evaluate(() => { const uit = []; for (const q of _j){ const [a, i] = q.van, [b, j] = q.naar; if (q.recht && !q.flip) uit.push('gespiegeld ' + b);
    if (a === b){ const n = JER.sets[a].n, d = Math.abs(i - j); if (d > 1 && d !== n - 1) uit.push(a + i + '>' + j); continue; }
    const kan = { 'idle>start': j === 0, 'start>idle': i <= 3 && j === 0, 'start>loop': i === 11 && j === 0, 'loop>stop': i === 7 && j === 0, 'stop>idle': i === 24, 'idle>in': j === 0, 'in>idle': i === 0,
      'in>fluister': i === 24 && j === 36, 'fluister>in': i === 36 && j === 24, 'fluister>blik': i === 36 && j === 0, 'blik>fluister': i === 0 && j === 36, 'idle>draai': j === 0, 'draai>idle': i === 0, 'draai>rug': i === 42 && j === 5, 'rug>draai': (i === 5 || i === 6) && j === 42 };
    if (!kan[a + '>' + b]) uit.push(a + i + '>' + b + j); } return uit; });
  ok('nergens een sprong tussen de beelden', !mis.length, mis.slice(0, 8));
  const snd = await page.evaluate(() => _snd), fl = snd.filter(n => n.startsWith('fluister')).map(n => +n.slice(9));
  ok('zijn stem: het gefluister op volgorde, betrapt, kistje, koop, genoeg en afscheid', fl.length > 2 && fl.every((n, i) => !i || n === fl[i - 1] % 7 + 1) && ['betrapt_kort', 'aanbod_', 'koop_', 'genoeg', 'afscheid'].every(q => snd.some(n => n.startsWith(q))), snd);
  ok('kijkt hij op, dan breekt het gefluister af', await page.evaluate(() => !(jerPraatNu() && jerStemNu._fluister)));
  await klik('weg'); ok('weg', await page.evaluate(() => !jer.plek && !jasusis.some(s => s.jerSb)));
  for (const f of fouten){ console.log('FOUT ' + f); fout++; }
  console.log(fout ? fout + ' fout' : 'alles goed');
  await browser.close(); srv.close(); process.exit(fout ? 1 : 0);
});
