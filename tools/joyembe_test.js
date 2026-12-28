// Joyembe (JOY) en de Mystery Mission (MIS) in Joyembe: Test 1: de envelop kopen en openen, het venster met de woorden en de stem, de
// zijmelding, het aanlopen met wachten en raaf, de halve schildklappen, zijn dolken en zijn zwaard, zijn dood, het questlog, de zak en
// het mislukken. node tools/joyembe_test.js [map voor de afdrukken] [--deel missie|gevecht|wacht|mislukt|sjaal|sandbox]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const args = process.argv.slice(2), di = args.indexOf('--deel'), deel = di >= 0 ? args.splice(di, 2)[1] : null;
const ROOT = path.resolve(__dirname, '..'), shots = args[0] || null;
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); })
.listen(0, async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  const fouten = []; p.on('pageerror', e => fouten.push(e.message)); p.on('response', r => { if (r.status() === 404) fouten.push('404 ' + r.url()); });
  let goed = true; const kijk = (ok, w, x) => { if (!ok) goed = false; console.log((ok ? 'OK   ' : 'FOUT ') + w + (x !== undefined ? ' ' + JSON.stringify(x) : '')); };
  const schiet = async n => { if (shots){ fs.mkdirSync(shots, { recursive: true }); await p.screenshot({ path: path.join(shots, 'joy_' + n + '.png') }); } };
  const ev = f => p.evaluate(f), wacht = ms => p.waitForTimeout(ms), tot = (f, ms = 30000) => p.waitForFunction(f, null, { timeout: ms }).then(() => true, () => false);
  const doe = n => !deel || deel === n;
  await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
  await p.waitForFunction(() => typeof sbJoyembe === 'function' && typeof JOY_LEVELS !== 'undefined'); await wacht(1200);
  const start = async () => {
    await ev(() => { if (running) toMenu(); setLevel(0, JOY_LEVELS); runReset(); beginPlay('normal'); });
    await p.waitForFunction(() => running && !laadWacht && !paused, null, { timeout: 120000 }); await wacht(400);
    await ev(() => { window._hp = setInterval(() => { if (!window.sterf && !dead) lives = levensStart(); }, 50); });
  };
  const stap = s => ev(s);
  // open het venster en sla de stem over
  const aannemen = async () => { await ev(() => { misS.fase = 'brief'; buitZet('missie'); misOpen('missie'); misVraag(true); }); await wacht(300); await p.keyboard.press('e'); await wacht(900); await p.keyboard.press('e'); };

  if (doe('missie')){
    await start();
    let r = await ev(() => ({ plek: jer.plek, x: jer.x, goud, n: bandieten.length, menu: [...document.querySelectorAll('.mbvak')].filter(x => x.offsetWidth).length }));
    kijk(r.plek === 'sb' && r.x === -900 && r.goud === 40 && r.n === 0 && r.menu === 3, 'begin: Jeradi staat er, 40 goud, drie knoppen, nog geen Joyembe', r);
    await p.keyboard.press('l'); await wacht(300); await schiet('log_leeg'); kijk(await ev(() => misLogAan && LICHT.aan), 'L: het questlog, de lichtlaag blijft'); await p.keyboard.press('l');
    await ev(() => { world = -900 + 90; ph = 0; }); await wacht(1500); await schiet('jeradi');
    await p.keyboard.press('e'); await wacht(300); await schiet('keuze'); kijk(await ev(() => praatKeusAan && praatKeusOpties.length === 2), 'E: de keuze');
    await p.keyboard.press('1'); await wacht(1800);
    r = await ev(() => ({ goud, fase: misS.fase, tas: invLijst() })); kijk(r.goud === 20 && r.fase === 'brief' && r.tas.includes('missie'), 'gekocht: 20 goud eraf, envelop in de tas', r);
    await schiet('na_koop');
    await p.keyboard.press('i'); await wacht(300); await ev(() => { document.querySelectorAll('#invui .invvak')[0]; invKeus = invLijst().indexOf('missie'); invUIToon(); }); await wacht(300); await schiet('tas');
    await p.click('#invgebruik'); await wacht(500); await schiet('vraag');
    kijk(await ev(() => misS.vraag && !misS.v && invLijst().includes('missie')), 'Open: eerst de vraag, de envelop zit nog in de tas');
    await p.click('#misvr .nee'); await wacht(300); kijk(await ev(() => !misS.vraag && misS.fase === 'brief' && invLijst().includes('missie')), 'Maybe later: hij blijft in de tas');
    await ev(() => misOpen('missie')); await wacht(200); await p.keyboard.press('Escape'); await wacht(200); kijk(await ev(() => !misS.vraag && misS.fase === 'brief' && !paused), 'Escape: ook later, geen pauze');
    await ev(() => misOpen('missie')); await wacht(200); await p.click('#misvr .ja'); await wacht(700); kijk(await ev(() => !invLijst().includes('missie')), 'I accept: de envelop is weg');
    kijk(await ev(() => misVensterAan() && !invUIAan && !paused && misS.fase === 'lezen'), 'Open: de tas dicht, het venster open, het spel loopt');
    await wacht(6500); await schiet('venster_midden');
    r = await ev(() => ({ stem: !!misSnd && !misSnd.paused, t: misS.v.t, klank: misSnd && misSnd.currentTime, licht: misWoorden.filter(w => +w[0].style.opacity > 0.9).length })); kijk(r.t > 5 && r.licht > 2 && r.licht < 36, 'de woorden lichten op met de stem', r);
    await ev(() => { if (misSnd) misSnd.pause(); misS.v.t = 40; misSnd && (misSnd.currentTime = 25.1); }); await wacht(1200); await schiet('venster_eind');
    r = await ev(() => { const k = document.getElementById('misdicht').getBoundingClientRect(); return { l: k.left, t: k.top, b: k.bottom, e: document.elementFromPoint(k.left + k.width / 2, k.top + k.height / 2).id }; });
    kijk(r.e === 'misdicht' && r.b < 1080, 'Close is te klikken', r);
    await p.click('#misdicht'); await wacht(1500); await schiet('melding');
    kijk(await ev(() => misMeldingAan() && !misVensterAan() && misSnd.paused && misS.fase === 'melding'), 'Close: de stem stopt, de zijmelding komt');
    kijk(await ev(() => !bandieten.length), 'nog geen Joyembe');
    await p.keyboard.press('e'); await wacht(250); await schiet('melding_vlucht'); await wacht(600);
    kijk(await ev(() => misS.fase === 'actief' && !misS.m && MENUBALK.find(m => m.k === 'quest').el.classList.contains('nieuw')), '"I understand": naar het boekje, dat gloeit');
    kijk(await tot(() => bandieten.length === 1 && schildmannen.length === 2), 'hij komt met twee wachten');
    await ev(() => { world = -900 + 60; }); await tot(() => Math.abs(bandieten[0].x - playerX()) < 5.4 * joyA());
    await schiet('aanlopen'); r = await ev(() => ({ fase: bandieten[0].joy.fase, raaf: bandieten[0].raaf.fase, st: bandieten[0].state, w: schildmannen.map(s => Math.round((s.x - bandieten[0].x) / joyA() * 100) / 100) }));
    kijk(r.fase === 'loop' && r.raaf === 'zit' && r.st === 'walk' && r.w[0] < -0.8 && r.w[1] > 0.8, 'aanlopen: raaf op de schouder, een wacht aan elke kant', r);
    kijk(await tot(() => bandieten[0].joy.fase === 'vecht'), 'dichtbij: het gevecht'); await wacht(550); await schiet('raaf_op');
    kijk(await ev(() => bandieten[0].raaf.fase === 'op'), 'de raaf vliegt op'); await wacht(300); await schiet('raaf_op2');
    await tot(() => bandieten[0].raaf.fase === 'weg', 9000);
    await ev(() => { for (const s of schildmannen) if (!s.exe){ s.schild = 0; s.metSchild = false; schbSterf(s, 'steek'); } });
    for (let i = 0; i < 8; i++){ await ev(() => { const s = bandieten[0]; s.inv = 0; if (s.state !== 'dood') hitBandiet(s); }); await wacht(500); }
    await schiet('dood');
    r = await ev(() => ({ st: bandieten[0].state, fase: misS.fase, ban: document.querySelector('#misbanner b').textContent })); kijk(r.st === 'dood' && r.fase === 'gelukt' && r.ban === 'Mission complete', 'dood: de missie is gelukt', r);
    kijk(await tot(() => bandieten[0].raaf.fase === 'land', 9000), 'de raaf komt terug'); await wacht(800); await schiet('landen');
    kijk(await tot(() => bandieten[0].raaf.fase === 'lijk', 9000), 'en zit op zijn lijk'); await wacht(300); await schiet('lijk');
    await p.keyboard.press('l'); await wacht(300); await schiet('log_gelukt'); kijk(await ev(() => misLogAan && /Return to Jeradi/.test(document.querySelector('#mislog .x').textContent)), 'questlog: terug naar Jeradi'); await p.keyboard.press('Escape'); await wacht(150);
    kijk(await ev(() => !misLogAan && !paused), 'Escape sluit het questlog, geen pauze');
    await ev(() => { world = -900 + 90; }); await wacht(1500); await schiet('beloning'); await p.keyboard.press('e'); await wacht(1500);
    kijk(await ev(() => misS.fase === 'zak' && invLijst().includes('mzak')), 'E bij Jeradi: de zak in de tas');
    const g = await ev(() => goud); await p.keyboard.press('i'); await wacht(300); await ev(() => { invKeus = invLijst().indexOf('mzak'); invUIToon(); }); await schiet('tas_zak'); await p.click('#invgebruik'); await wacht(900); await schiet('zak_open');
    r = await ev(() => ({ goud, fase: misS.fase, tas: invLijst() })); kijk(r.goud - g >= 25 && r.fase === 'klaar' && !r.tas.includes('mzak'), 'de zak open: goud en misschien meer', { ...r, was: g });
    kijk(await tot(() => won, 9000), 'daarna is het level uit'); await wacht(500); await schiet('uit');
  }
  if (doe('gevecht')){
    await start(); await aannemen(); await tot(() => bandieten.length === 1);
    await ev(() => { schildmannen.length = 0; bandieten[0].joy.wek = true; window._maat = banScale(); window.tel = {}; window._t = setInterval(() => { const s = bandieten[0]; if (s && s.state === 'run' && Math.abs(s.x - playerX()) < 1.4 * joyA() && tel.slag !== window.sl){ window.sl = tel.slag; world = s.x + (world < -2600 ? 1 : world > -900 ? -1 : 1) * 4 * joyA(); } if (s && s.state !== window.st){ window.st = s.state; tel[s.state] = (tel[s.state] || 0) + 1; } }, 20); });
    await wacht(2500); await schiet('gevecht'); await wacht(22000);
    let r = await ev(() => ({ tel, maat: banMaat, hp: bandieten[0].hp, max: bandieten[0].maxHp })); kijk(r.tel.worp > 1 && r.tel.slag > 0 && r.maat === 1, 'hij werpt meer dan eens en slaat ook', r);
    r = await ev(() => { let n = 0; const s = bandieten[0]; while (s.state !== 'dood' && n < 20){ s.inv = 0; hitBandiet(s); n++; } return n; }); kijk(r === 5, 'vijf treffers met de speer', r);
    await tot(() => bandieten[0].klaar); r = await ev(() => { sweepId++; bandieten[0].sweptId = -1; return lijkHeeftFunctie(bandieten[0]); }); kijk(r, 'zijn lijk telt niet mee voor het plafond');
    await ev(() => clearInterval(window._t));
  }
  if (doe('wacht')){
    await start(); await aannemen(); await tot(() => bandieten.length === 1); await ev(() => { bandieten[0].joy.wek = true; });
    let r = await ev(() => { const s = schildmannen[0], uit = []; for (let i = 0; i < 6; i++){ s.inv = 0; s.state = 'loop'; s.frame = 0; s.schild && hitSchildman(s, 'steek'); uit.push([s.schild, s.schildHalf, schbStaat(s)].join('')); } return uit; });
    kijk(r.join() === '310,201,211,102,112,003' || r.join() === '310,201,211,102,112,013', 'zes klappen voor drie standen', r);
    await ev(() => { const s = schildmannen[1]; s.inv = 0; s.state = 'loop'; hitSchildman(s, 'steek'); world = s.x + 1.6 * joyA(); }); await wacht(500); await schiet('wachten');
    r = await ev(() => { const s = schildmannen[0]; return ['lijf', 'schild'].map(k => { const l = (schbLagenLijst(schildmannen[1]) || []).find(q => q.src.includes('/' + k + '/')); const im = l && schbLaagImg(schildmannen[1], l.src); return im ? [im.src.replace(/.*enemies/, ''), im.naturalWidth > 0] : null; }); });
    kijk(/wacht2/.test(r[0][0]) && /leer/.test(r[1][0]) && r[0][1] && r[1][1], 'eigen lijf en leren schild', r);
    r = await ev(() => { bandieten[0].inv = 0; const s = bandieten[0]; let n = 0; while (s.state !== 'dood' && n++ < 9){ s.inv = 0; hitBandiet(s); } return schildmannen.map(q => q.state); }); await wacht(1500);
    kijk(await ev(() => schildmannen.some(s => !s.exe && s.state !== 'weg')), 'de wachten vechten door na zijn dood', r);
    await ev(() => { const s = schildmannen[1]; s.schild = 0; s.metSchild = false; schbSterf(s, 'steek'); }); await wacht(2600); await schiet('wacht_dood');
    await ev(() => { const s = schildmannen[0]; if (!s.exe){ s.schild = 0; s.metSchild = false; exeStart(s, 'steek'); } }); await wacht(1500); await schiet('wacht_exe');
  }
  if (doe('mislukt')){
    await start(); await aannemen(); await wacht(700); await ev(() => { window.sterf = true; clearInterval(window._hp); lives = 0.5; invuln = 0; hurtPlayer(true); }); await wacht(300);
    if (!await ev(() => dead)) await ev(() => { lives = 0; invuln = 0; hurt = 0; hurtPlayer(true); });
    await wacht(900); await schiet('mislukt'); let r = await ev(() => ({ dead, fase: misS.fase, ban: document.querySelector('#misbanner b').textContent })); kijk(r.dead && r.fase === 'mislukt' && r.ban === 'Mission failed', 'dood: Mission failed', r);
    await ev(() => { opnieuw(); }); await tot(() => running && !dead); await wacht(500); r = await ev(() => ({ fase: misS.fase, goud, plek: jer.plek, tas: invLijst(), n: bandieten.length })); kijk(r.fase === 'geen' && r.goud === 40 && r.plek === 'sb' && !r.tas.length && !r.n, 'opnieuw: alles weer van voren af aan', r);
    await ev(() => { window.sterf = false; });
  }
  if (doe('sjaal')){                                  // de sjaal en de ketting in elke animatie: vergroot op zijn hoofd
    await start(); await aannemen(); await tot(() => bandieten.length === 1); await ev(() => { schildmannen.length = 0; });
    const nu = async n => { const v = await ev(() => { const s = bandieten[0], z = viewZoom(); return { x: (W / 2 / z + s.x - world) * z, st: s.state, f: s.frame, ok: !!s.sjaal && s.sjaal.st.every(q => q.every(c => isFinite(c[0]) && isFinite(c[1]))), l: s.sjaal ? Math.max(...s.sjaal.st.map(q => q.slice(1).reduce((m, c, i) => m + Math.hypot(c[0] - q[i][0], c[1] - q[i][1]), 0))) : 0 }; });
      if (shots) await p.screenshot({ path: path.join(shots, 'joy_s_' + n + '.png') }); return v; };
    const set = async (st, fr) => { await p.evaluate(([st, fr]) => { const s = bandieten[0]; s.joy.fase = 'proef'; s.joy.doe = 'slag'; s.raaf.fase = 'vast'; window._zet && clearInterval(window._zet); window._zet = setInterval(() => { const fl = st === 'flinch'; if (s.state !== (fl ? 'run' : st)) banSet(s, fl ? 'run' : st); if (fl){ s.rust = 0.4; s.traag = 0.5; } s.frame = fl ? 0 : fr; s.acc = 0; world = s.x + (st === 'run' ? 4 : 2.2) * joyA(); }, 8); }, [st, fr]); await wacht(700); };
    const uit = [];
    uit.push(await nu('loop'));
    for (const [st, fr] of [['idle', 5], ['walk', 4], ['run', 3], ['slag', 18], ['worp', 40], ['worp', 57], ['flinch', 2], ['look', 5], ['look', 45], ['dood', 6], ['dood', 9], ['dood', 11]]){ await set(st, fr); uit.push(await nu(st + fr)); }
    await ev(() => { clearInterval(window._zet); });
    kijk(uit.every(u => u.ok && u.l < 85), 'de sjaal blijft heel in elke animatie', uit.map(u => u.st + u.f + ':' + Math.round(u.l)).join(' '));
  }
  if (doe('sandbox')){
    await ev(() => { if (running) toMenu(); startSandbox(); }); await tot(() => running && sandbox && !laadWacht, 60000); await wacht(500);
    for (const k of ['zet', 'wek', 'jeradi', 'venster', 'melding', 'gelukt', 'mislukt', 'ander', 'vraag']){ await ev('sbJoyembe("' + k + '")'); await wacht(1200); await schiet('sb_' + k); }
    let r = await ev(() => ({ n: bandieten.filter(s => s.joy).length, w: schildmannen.filter(s => s.lw).length })); kijk(r.n === 1 && r.w === 2, 'sandbox: een Joyembe, twee wachten', r);
    await ev(() => sbJoyembe('weg')); await wacht(200); kijk(await ev(() => !bandieten.some(s => s.joy) && !schildmannen.some(s => s.lw) && !jer.plek), 'Weg ruimt op');
  }
  kijk(await ev(() => filterTraagTot === 0), 'geen trage filters', await ev(() => filterTraagTot));
  kijk(!fouten.length, 'geen fouten en geen 404', fouten.slice(0, 8));
  await b.close(); srv.close(); process.exit(goed ? 0 : 1);
});
