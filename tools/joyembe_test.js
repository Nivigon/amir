// Joyembe (JOY) en de Mystery Mission (MIS) in Joyembe: Test 1: de envelop kopen en openen, het venster met de woorden en de stem, de
// zijmelding, het aanlopen met wachten en raaf, de halve schildklappen, zijn dolken en zijn zwaard, zijn dood, het questlog, de zak en
// het mislukken. node tools/joyembe_test.js [map voor de afdrukken] [--deel missie|gevecht|wacht|mislukt|sjaal|muur|fc|jaag|ring|zit|keuze|sandbox|survival|ronde|beloning] [--klein]
// --klein: een venster van 960x540 en een leeg plaatje voor alle figuren die niet bij de missie horen: veel sneller op een trage machine
// (voor survival, ronde en beloning; de afdrukken maak je zonder)
// Alleen in Survival op Kofara: survival (de zak met enveloppen, de planning, het kistje, openen), ronde (de ronde waarin hij komt, zonder
// elite, met minder anderen, zijn levens; de ronde wacht op hem; zijn dood) en beloning (Jeradi komt zeker, de zak). Ze kunnen naast elkaar. Samen: node tools/mptest.js --missie --spelers 2
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const args = process.argv.slice(2), ki = args.indexOf('--klein'), klein = ki >= 0 && !!args.splice(ki, 1), di = args.indexOf('--deel'), deel = di >= 0 ? args.splice(di, 2)[1] : null;
const wi = args.indexOf('--wapen'), wapen = wi >= 0 ? args.splice(wi, 2)[1] : null;   // --wapen speer|stok|vuur: bij deel keuze alleen dat wapen
const ROOT = path.resolve(__dirname, '..'), shots = args[0] || null;
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
const LEEG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAQAAABpN6lAAAAAN0lEQVR42u3BMQEAAADCoPVPbQwfoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAtwGAgAABfY2TzQAAAABJRU5ErkJggg==', 'base64');   // 128x128, leeg. Alleen voor figuren: een achtergrond van de verkeerde maat laat drawLayer eindeloos tegelen
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  if (klein && /\.(png|webp|jpg)$/.test(f) && /\/(karakters|enemies)\//.test(f) && !/bandiet_joyembe|raaf|missie|gerard1/.test(f)){ const er = fs.existsSync(f); r.writeHead(er ? 200 : 404, { 'Content-Type': 'image/png' }); r.end(er ? LEEG : ''); return; }
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); })
.listen(0, async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ serviceWorkers: klein ? 'block' : 'allow', viewport: klein ? { width: 960, height: 540 } : { width: 1920, height: 1080 } });
  const fouten = []; p.on('pageerror', e => fouten.push(e.message)); p.on('console', m => { if (m.type() === 'error' && /Error/.test(m.text())) fouten.push(m.text().slice(0, 200)); });   // de spellus vangt zijn eigen fouten
  p.on('response', r => { if (r.status() === 404) fouten.push('404 ' + r.url()); });
  let goed = true; const kijk = (ok, w, x) => { if (!ok) goed = false; console.log((ok ? 'OK   ' : 'FOUT ') + w + (x !== undefined ? ' ' + JSON.stringify(x) : '')); };
  const schiet = async n => { if (shots){ fs.mkdirSync(shots, { recursive: true }); await p.screenshot({ path: path.join(shots, 'joy_' + n + '.png') }); } };
  const ev = (f, a) => p.evaluate(f, a), wacht = ms => p.waitForTimeout(ms), tot = (f, ms = 30000) => p.waitForFunction(f, null, { timeout: ms }).then(() => true, () => false);
  const doe = n => !deel || deel === n;
  await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html', { waitUntil: 'commit' });   // niet op alle geluiden wachten: dat scheelt op een trage machine tientallen seconden
  await p.waitForFunction(() => document.readyState !== 'loading' && typeof sbJoyembe === 'function' && typeof JOY_LEVELS !== 'undefined', null, { timeout: 90000 }); await wacht(1200);
  const start = async () => {
    await ev(() => { if (running) toMenu(); setLevel(0, JOY_LEVELS); runReset(); beginPlay('normal'); });
    await p.waitForFunction(() => running && !laadWacht && !paused, null, { timeout: 120000 }); await wacht(400);
    await ev(() => { window._hp = setInterval(() => { if (!window.sterf && !dead) lives = levensStart(); }, 50); });
  };
  const stap = s => ev(s);
  // open het venster en sla de stem over
  const aannemen = async () => { await ev(() => { misS.fase = 'brief'; buitZet('missie'); misOpen('missie'); misVraag(true); }); await wacht(300); await p.keyboard.press('Enter'); await wacht(900); await p.keyboard.press('Enter'); };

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
    kijk(await ev(() => skipHintAan), 'de balk Enter, Skip staat in beeld');
    await wacht(6500); await schiet('venster_midden');
    await p.setViewportSize({ width: 1440, height: 1080 }); await wacht(500); await schiet('venster_smal'); await p.setViewportSize({ width: 1920, height: 1080 }); await wacht(400);
    r = await ev(() => ({ stem: !!misSnd && !misSnd.paused, t: misS.v.t, klank: misSnd && misSnd.currentTime, licht: misWoorden.filter(w => +w[0].style.opacity > 0.9).length })); kijk(r.t > 5 && r.licht > 2 && r.licht < 36, 'de woorden lichten op met de stem', r);
    await ev(() => { if (misSnd) misSnd.pause(); misS.v.t = 40; misSnd && (misSnd.currentTime = 25.1); }); await wacht(1200); await schiet('venster_eind'); kijk(await ev(() => /box is for you alone/.test(misEl.querySelector('#misps').textContent) && +misEl.querySelector('#misps').style.opacity === 1), 'de P.S. over het kistje staat onder de beschrijving');
    r = await ev(() => { const k = document.getElementById('misdicht').getBoundingClientRect(); return { l: k.left, t: k.top, b: k.bottom, e: document.elementFromPoint(k.left + k.width / 2, k.top + k.height / 2).id }; });
    kijk(r.e === 'misdicht' && r.b < 1080, 'Close is te klikken', r);
    await p.click('#misdicht'); await wacht(1500); await schiet('melding');
    kijk(await ev(() => misMeldingAan() && !misVensterAan() && misSnd.paused && misS.fase === 'melding'), 'Close: de stem stopt, de zijmelding komt'); kijk(await ev(() => !skipHintAan), 'en de balk Skip is weg');
    kijk(await ev(() => !bandieten.length), 'nog geen Joyembe');
    await p.keyboard.press('Enter'); await wacht(250); await schiet('melding_vlucht'); await wacht(600);
    kijk(await ev(() => misS.fase === 'actief' && !misS.m && MENUBALK.find(m => m.k === 'quest').el.classList.contains('nieuw')), '"I understand": naar het boekje, dat gloeit');
    kijk(await tot(() => bandieten.length === 1 && schildmannen.length === 2), 'hij komt met twee wachten');
    await ev(() => { world = -900 + 60; }); await tot(() => Math.abs(bandieten[0].x - playerX()) < 5.4 * joyA());
    await schiet('aanlopen'); r = await ev(() => ({ fase: bandieten[0].joy.fase, raaf: bandieten[0].rosa.fase, st: bandieten[0].state, w: schildmannen.map(s => Math.round((s.x - bandieten[0].x) / joyA() * 100) / 100) }));
    kijk(r.fase === 'loop' && r.raaf === 'zit' && r.st === 'walk' && r.w[0] < -0.8 && r.w[1] > 0.8, 'aanlopen: raaf op de schouder, een wacht aan elke kant', r);
    kijk(await tot(() => bandieten[0].joy.fase === 'vecht'), 'dichtbij: het gevecht'); await wacht(550); await schiet('raaf_op');
    kijk(await ev(() => bandieten[0].rosa.fase === 'op'), 'de raaf vliegt op'); await wacht(300); await schiet('raaf_op2');
    await tot(() => bandieten[0].rosa.fase === 'weg', 9000);
    await ev(() => { for (const s of schildmannen) if (!s.exe){ s.schild = 0; s.metSchild = false; schbSterf(s, 'steek'); } });
    for (let i = 0; i < 8; i++){ await ev(() => { const s = bandieten[0]; s.inv = 0; if (s.state !== 'dood') hitBandiet(s); }); await wacht(500); }
    await schiet('dood');
    r = await ev(() => ({ st: bandieten[0].state, fase: misS.fase, ban: document.querySelector('#misbanner b').textContent })); kijk(r.st === 'dood' && r.fase === 'hoofd' && r.ban === 'Joyembe is dead', 'dood: nu zijn hoofd halen', r);
    kijk(await tot(() => bandieten[0].rosa.fase === 'land', 9000), 'de raaf komt terug'); await wacht(800); await schiet('landen');
    kijk(await tot(() => bandieten[0].rosa.fase === 'lijk', 9000), 'en zit op zijn lijk'); await wacht(300); await schiet('lijk');
    // het kistje (KIST.joy): ernaast, voor zijn lijk, met een volle tas krijg je het hoofd niet
    await p.keyboard.press('l'); await wacht(300); await schiet('log_hoofd'); kijk(await ev(() => /the box Jeradi gave you/.test(document.querySelector('#mislog .x').textContent)), 'questlog: haal zijn hoofd'); await p.keyboard.press('Escape');
    await ev(() => { world = -900 + 90; }); await wacht(300); await ev(() => misJerE()); kijk(await ev(() => misS.fase === 'hoofd' && !invLijst().includes('mzak')), 'zonder hoofd geeft Jeradi de zak niet');
    await ev(() => { world = kisten[0].x + 60; ph = kisten[0].h; facing = -1; }); await wacht(900); await schiet('kistje_dicht');
    r = await ev(() => ({ n: kisten.length, naam: buitKistNaam(kisten[0]), soort: kistSoort(kisten[0]) === KIST.joy, bij: kistBij() === kisten[0], beeld: imgReady(KIST.joy.img) && imgReady(KIST.joy.openImg) }));
    kijk(r.n === 1 && r.soort && r.bij && r.beeld, 'zijn kistje staat er', r);
    await ev(() => { window._kal = hppotionCarry; hppotionCarry += invMax() - invGebruikt(); }); await p.keyboard.press('e'); await wacht(900); await schiet('kistje_open');
    kijk(await ev(() => kisten[0].open && buitUI === kisten[0] && document.querySelectorAll('#kistvakken .kistvak').length === 1), 'E: open, met een vak');
    await p.click('#kistvakken .kistvak'); await wacht(300); await schiet('kistje_vol');
    kijk(await ev(() => misS.fase === 'hoofd' && !invLijst().includes('hoofd') && !kisten[0].inhoud[0].weg && /Bag full/.test(document.querySelector('#kistvakken small').textContent)), 'volle tas: Bag full, het hoofd blijft liggen');
    await ev(() => { hppotionCarry = invMax() - 1; }); await p.click('#kistvakken .kistvak'); await wacht(500); await schiet('kistje_gepakt');
    r = await ev(() => ({ fase: misS.fase, tas: invLijst(), max: invMax(), vast: invVast('hoofd') })); kijk(r.fase === 'gelukt' && r.tas.includes('hoofd') && r.tas.length === r.max && r.vast, 'een plek vrij: het hoofd in de tas', r);
    await ev(() => { hppotionCarry = _kal; }); await wacht(3600); kijk(await ev(() => kisten[0].weg), 'leeg: het kistje verdwijnt');
    await p.keyboard.press('i'); await wacht(300); await ev(() => { invKeus = invLijst().indexOf('hoofd'); invUIToon(); }); await wacht(300); await schiet('tas_hoofd'); await p.keyboard.press('i'); await wacht(300);
    await p.keyboard.press('l'); await wacht(300); await schiet('log_gelukt'); kijk(await ev(() => misLogAan && /Return to Jeradi/.test(document.querySelector('#mislog .x').textContent)), 'questlog: terug naar Jeradi'); await p.keyboard.press('Escape'); await wacht(150);
    kijk(await ev(() => !misLogAan && !paused), 'Escape sluit het questlog, geen pauze');
    await ev(() => { world = -900 + 90; }); await wacht(1500); await schiet('beloning'); await p.keyboard.press('e'); await wacht(1500);
    kijk(await ev(() => misS.fase === 'zak' && invLijst().includes('mzak') && !invLijst().includes('hoofd')), 'E bij Jeradi: het hoofd ingeleverd, de zak in de tas');
    const g = await ev(() => goud); await p.keyboard.press('i'); await wacht(300); await ev(() => { invKeus = invLijst().indexOf('mzak'); invUIToon(); }); await schiet('tas_zak'); await p.click('#invgebruik'); await wacht(900); await schiet('zak_open'); kijk(await ev(() => buitUI && buitUI.zak && document.querySelectorAll('#kistvakken .kistvak').length >= 1), 'het venster van de zak, met vakjes'); await p.keyboard.press('Enter'); await wacht(900); kijk(await ev(() => !buitUI), 'Enter pakt alles, het venster sluit');
    r = await ev(() => ({ goud, fase: misS.fase, tas: invLijst() })); kijk(r.goud - g >= 25 && r.fase === 'klaar' && !r.tas.includes('mzak'), 'de zak open: goud en misschien meer', { ...r, was: g });
    kijk(await tot(() => won, 9000), 'daarna is het level uit'); await wacht(500); await schiet('uit');
  }
  if (doe('gevecht')){
    await start(); await aannemen(); await tot(() => bandieten.length === 1);
    await ev(() => { schildmannen.length = 0; bandieten[0].joy.wek = true; window._maat = banScale(); window.tel = {}; window._t = setInterval(() => { const s = bandieten[0]; if (s && s.state === 'run' && Math.abs(s.x - playerX()) < 1.4 * joyA() && tel.slag !== window.sl){ window.sl = tel.slag; world = s.x + (world < -2600 ? 1 : world > -900 ? -1 : 1) * 4 * joyA(); } if (s && s.state !== window.st){ window.st = s.state; tel[s.state] = (tel[s.state] || 0) + 1; } }, 20); });
    await wacht(2500); await schiet('gevecht'); await wacht(22000);
    let r = await ev(() => ({ tel, maat: banMaat, hp: bandieten[0].hp, max: bandieten[0].maxHp })); kijk(r.tel.worp > 1 && r.tel.slag > 0 && r.maat === 1, 'hij werpt meer dan eens en slaat ook', r);
    r = await ev(() => { let n = 0; const s = bandieten[0]; while (s.state !== 'dood' && n < 20){ s.inv = 0; hitBandiet(s); n++; } return n; }); kijk(r === 6, 'zes treffers met de speer', r);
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
  // Joyembe: Test 2 (JOY.muur): Amir staat stil op een vaste afstand, dichtbij, erachter, en gooit; wat doen de drie
  if (doe('muur')){
    const begin = async () => { await ev(() => { if (running) toMenu(); setLevel(1, JOY_LEVELS); runReset(); beginPlay('normal'); }); await p.waitForFunction(() => running && !laadWacht && !paused, null, { timeout: 120000 });
      await ev(() => { godMode = true; }); await tot(() => bandieten.some(s => s.joy), 15000); };
    await begin(); let r = await ev(() => [bandieten[0].hp, schildmannen.length, bandieten[0].muur]); kijk(r.join() === '7,2,true', 'de groep komt vanzelf, Joyembe met 7 levens', r);
    // op afstand: hem aan de praat houden op 4,5 Amir; de wachten blijven bij hem en hij werpt
    await ev(() => { window.midden = () => { const h = bandieten[0], d = -2900 - h.x; for (const s of [h, ...schildmannen]) s.x += d; }; midden(); bandieten[0].joy.wek = true; window.m = { worp: 0, max: 0, vecht: 0, st: '', voor: 0, n: 0, slag: 0 }; window._m = setInterval(() => { const h = bandieten[0], A = joyA(); if (Math.abs(h.x + 2900) > 500) midden(); world = h.x + banWorpRange() * 0.9; m.d = +((playerX() - h.x) / A).toFixed(2); if (h.state !== m.st){ m.st = h.state; if (m.st === 'worp') m.worp++; if (m.st === 'slag') m.slag++; }
      const w = schildmannen.map(s => (s.x - h.x) / A); m.n++; m.max = Math.max(m.max, ...w.map(Math.abs)); if (Math.max(...w) > 0.6 && Math.min(...w) < -0.4) m.voor++; if (schildmannen.some(s => s.state === 'strike')) m.vecht++; m.w = w.map(q => +q.toFixed(2)); }, 50); });
    await wacht(3000); await ev(() => { Object.assign(m, { worp: 0, max: 0, vecht: 0, voor: 0, n: 0, slag: 0 }); }); await wacht(12000); await schiet('muur_ver'); r = await ev(() => { clearInterval(_m); return m; });
    kijk(r.worp >= 2 && !r.slag && r.max < 1.5 && !r.vecht && r.voor / r.n > 0.9, 'op afstand: ze blijven voor en achter hem staan, hij werpt en slaat niet (12 s)', r);
    // een speer van ver: op het schild van de voorste
    r = await ev(() => { midden(); window._hp = bandieten[0].hp; });
    await ev(() => { const h = bandieten[0]; world = h.x + 3.6 * joyA(); facing = -1; window.half = 0; spearFound = true; spear = true; spearX = null; setSpearLabel(); window._v = setInterval(() => { for (const s of schildmannen) window.half = (window.half || 0) + (s.schildHalf || s.schild < 3 ? 1 : 0); }, 50); });
    await ev(() => thrPress()); await wacht(500); await ev(() => thrRelease()); await wacht(1500); await schiet('muur_worp');
    r = await ev(() => { clearInterval(_v); return { half: window.half, hp: bandieten[0].hp, was: _hp, w: schildmannen.map(s => [s.schild, s.schildHalf]), jav: !!jav, spear, spearX }; }); kijk(r.half > 0 && r.hp === r.was, 'een speer van ver komt op het schild, niet op Joyembe', r);
    // dichtbij: de voorste valt aan; weg: hij gaat terug
    await ev(() => { midden(); const h = bandieten[0]; world = h.x + 2.2 * joyA(); window.a = 0; window._v = setInterval(() => { if (schildmannen.some(s => s.state === 'strike')) a++; }, 50); }); await wacht(3500); await schiet('muur_dichtbij');
    kijk(await ev(() => { clearInterval(_v); return a; }) > 0, 'dichtbij: een wacht valt aan');
    await ev(() => { window._t0 = performance.now(); window._m = setInterval(() => { world = bandieten[0].x + 3.5 * joyA(); }, 50); });
    await tot(() => performance.now() - _t0 > 500 && schildmannen.every(s => s.state === 'loop' && Math.abs(s.x - bandieten[0].x) < 1.2 * joyA()), 8000);
    r = await ev(() => schildmannen.map(s => +((s.x - bandieten[0].x) / joyA()).toFixed(2)).sort((a, b) => a - b)); kijk(r[1] > 0.6 && r[1] < 1.3 && r[0] < -0.4 && r[0] > -1.2, 'weg: ze lopen terug naar hun plek', r);
    // aan de andere kant: de achterste is de voorste
    await ev(() => { clearInterval(_m); midden(); window._w = schildmannen.map(s => s.x > bandieten[0].x); window._m = setInterval(() => { world = bandieten[0].x - 4.5 * joyA(); }, 50); }); await wacht(2500); await schiet('muur_andere');
    r = await ev(() => { clearInterval(_m); return [_w.join(), schildmannen.map(s => s.x > bandieten[0].x).join(), schildmannen.every(s => s.face === -1)]; }); kijk(r[0] === r[1] && r[2], 'aan de andere kant: ieder houdt zijn plek, schilden naar je toe', r);
    // allebei dood: hij vecht zelf; alle drie dood: het level uit (hier zonder ring: valt die wel, dan wacht het level tot je hem omdoet, zie deel ring)
    await ev(() => { joyRingZak.length = 0; joyRingZak.push(false); for (const s of schildmannen){ s.schild = 0; s.metSchild = false; schbSterf(s, 'steek'); } window.sl = 0; world = bandieten[0].x + 3 * joyA(); window._v = setInterval(() => { if (bandieten[0] && bandieten[0].state === 'slag') sl++; }, 50); });
    kijk(await tot(() => sl > 0, 30000), 'zonder wachten komt hij zelf slaan'); await ev(() => { clearInterval(_v); const s = bandieten[0]; let n = 0; while (s.state !== 'dood' && n++ < 12){ s.inv = 0; hitBandiet(s); } });
    kijk(await tot(() => won, 25000), 'alle drie dood: de raaf landt en het level is uit'); await ev(() => { godMode = false; });
  }
  // zijn raaf jaagt (JOY.rosaJaag): opvliegen, duiken, raken, uit de lucht geslagen worden, terugkomen, vaker duiken en op zijn lijk landen
  // de Ring of Ravens als drop: niet (Rosa vliegt weg), wel (oppakken, om, naar zijn schouder), meejagen, en weer af
  if (doe('ring')) for (const valt of [false, true]){
    await ev(() => { if (running) toMenu(); setLevel(1, JOY_LEVELS); runReset(); beginPlay('normal'); }); await p.waitForFunction(() => running && !laadWacht && !paused, null, { timeout: 60000 });
    await tot(() => bandieten.some(s => s.joy && s.rosa), 15000);
    await ev(valt => { godMode = true; joyRingZak.length = 0; joyRingZak.push(valt); schildmannen.length = 0; const s = window.jb = bandieten.find(s => s.joy); s.x = playerX() - 700; let n = 0; while (s.state !== 'dood' && n++ < 12){ s.inv = 0; hitBandiet(s); } }, valt);
    await tot(() => jb.ring, 25000); await wacht(300); await schiet(valt ? 'ring_ligt' : 'ring_niet');
    if (!valt){ kijk(await ev(() => jb.ring === 'niet' && !losTassen.length && raafHeen.length === 1 && !jb.rosa), 'geen drop: Rosa vliegt weg'); kijk(await tot(() => won, 15000), 'en het level is klaar'); continue; }
    kijk(await ev(() => jb.ring === 'ligt' && losTassen.length === 1 && jb.rosa && jb.rosa.fase === 'lijk'), 'wel een drop: de ring ligt er, Rosa blijft zitten');
    await ev(() => { world += losTassen[0].x - playerX(); }); await wacht(400); await p.keyboard.press('e'); await wacht(300); kijk(await ev(() => invLijst().includes('ring_raaf') && !ringOm('raaf') && !won), 'E: de ring zit in de tas');
    await p.keyboard.press('i'); await wacht(300); await ev(() => { invKeus = invLijst().indexOf('ring_raaf'); invUIToon(); }); await p.click('#invgebruik'); await wacht(200); await schiet('ring_om');
    kijk(await ev(() => ringStand().aan[0] === 'raaf' && !invLijst().includes('ring_raaf') && document.querySelectorAll('#invuitrust .invuit').length === 4 && !jb.rosa), 'Equip: in het eerste van twee ringvakken'); await p.keyboard.press('i');
    kijk(await tot(() => rosaJ.fase === 'zit' && rosaSpeerNu && rosaSpeerNu.set === 'zit', 12000), 'ze vliegt naar zijn schouder'); await schiet('ring_schouder');
    for (const metSpeer of [true, false]){             // rennen: in elk beeld een plek op zijn schouder, anders springt ze elke pas omhoog
      await ev(m => { level.joyRing = null; level.joyMuur = false; spear = m; window.RN = { n: 0, los: [] }; const oud = window._vang || (window._vang = rosaSpeerVang); rosaSpeerVang = function(img){ oud.apply(this, arguments); const b = /run\/.+\/([^/]+)\.png/.exec(pvpBron(img) || ''); if (b && rosaSpeerNu){ RN.n++; RN[b[1]] = 1; if (rosaSpeerNu.set !== 'zit' && !RN.los.includes(b[1])) RN.los.push(b[1]); } }; }, metSpeer);
      await p.keyboard.down('ArrowRight'); await wacht(3500); await schiet('ring_rennen_' + (metSpeer ? 'met' : 'zonder')); await p.keyboard.up('ArrowRight');
      const r = await ev(() => { rosaSpeerVang = window._vang; return { n: RN.n, beelden: Object.keys(RN).length - 2, los: RN.los }; }); kijk(r.beelden > 5 && !r.los.length, 'rennen ' + (metSpeer ? 'met' : 'zonder') + ' speer: ze blijft in elk beeld zitten', r);
    }
    await ev(() => { spear = true; });
    await ev(() => { level.joyRing = null; level.joyMuur = false; const b = window.bt = makeBandiet(playerX() - 450, -1, false, false, false, false, false, null, null); b.base = 0; zichtZet(b, null); b.zWacht = false; bandieten.push(b); });
    kijk(await tot(() => ['aanloop', 'duik'].includes(rosaJ.fase), 15000), 'ze jaagt mee'); kijk(await tot(() => rosaJ.duiken > 0, 6000), 'en haar duik raakt', await ev(() => window.bt && [bt.hp, bt.maxHp])); await ev(() => { bandieten.length = 0; }); kijk(await tot(() => rosaJ.fase === 'zit', 15000), 'daarna landt ze weer');
    kijk(await ev(() => { const k = ringAf(0); return k === 'raaf' && raafHeen.length === 1 && !rosaAan() && invLijst().includes('ring_raaf'); }), 'Take off: terug in de tas, en ze vliegt weg');
    await ev(() => ringOmdoen('raaf')); kijk(await tot(() => rosaJ.fase === 'zit', 12000), 'opnieuw om: ze komt aanvliegen');
  }
  // Rosa op zijn schouder in elke beweging, per wapen: in een aanval, rol of worp mag ze los boven hem vliegen, verder zit ze in elk beeld
  if (doe('zit')) for (const w of ['speer', 'stok', 'vuur'].filter(k => !wapen || k === wapen)){
    await ev(() => { if (running) toMenu(); duoKeuze.kit = {}; setLevel(1, JOY_LEVELS); runReset(); startKeuze(() => beginPlay('normal')); }); await p.click('#dkwapen button[data-w=' + w + ']'); await p.click('#dkstart');
    await p.waitForFunction(() => running && !laadWacht && !paused, null, { timeout: 120000 });
    await ev(() => { level.joyMuur = false; level.joyRing = null; rosaLaad(); ringKrijg('raaf'); ringOmdoen('raaf'); });
    await tot(() => rosaJ.fase === 'zit' && rosaPlekNu(), 30000);
    await ev(() => { window.RZ = {}; const oud = rosaStap; rosaStap = function(dt){ const N = rosaPlekNu(), m = vuurAan() ? vaNu.set : /karakters\/amir\/(?:mkuki_spel\/)?(.+)\/([^/]+?)\.png/.exec(window.RZb || ''), k = vuurAan() ? m : m && m[1]; if (k){ const q = RZ[k] || (RZ[k] = { zit: 0, los: [] }); if (N && N.e && (vuurAan() || N.set === 'zit')) q.zit++; else { const n = vuurAan() ? vaNu.f : m[2]; if (!q.los.includes(n)) q.los.push(n); } } oud(dt); };
      const vang = rosaSpeerVang; rosaSpeerVang = function(img){ window.RZb = pvpBron(img) || ''; vang.apply(this, arguments); }; });
    const houd = async (k, ms) => { for (const q of [].concat(k)) await p.keyboard.down(q); await wacht(ms); for (const q of [].concat(k)) await p.keyboard.up(q); await wacht(250); };
    await wacht(1500); await houd('ArrowLeft', 1500); await houd('ArrowRight', 1500); await houd('ArrowDown', 900); await houd(['ArrowDown', 'ArrowLeft'], 1800); await houd('ArrowUp', 900); await houd(['ArrowUp', 'ArrowRight'], 900);
    await ev(() => { hurtPlayer(true, 0.5); }); await wacht(1200);
    if (w === 'speer'){ await ev(() => mkFlex()); await wacht(2600); await schiet('zit_flex'); await wacht(4500); await ev(() => { spear = false; }); await houd('ArrowLeft', 1500); await houd('ArrowDown', 700); await ev(() => { spear = true; }); }
    const r = await ev(() => RZ), MAG = /aanval|rol|worp|slag|draai(slag|terug)|laag|blok|grondklap/, mis = Object.keys(r).filter(k => r[k].los.length && !MAG.test(k));
    kijk(!mis.length && Object.keys(r).length > 4, w + ': Rosa zit in elk beeld buiten een aanval, rol of worp', mis.length ? mis.map(k => [k, r[k].los]) : Object.keys(r).map(k => k + ' ' + r[k].zit).join(', '));
  }
  if (doe('fc')){                                     // Full Circle op een wacht: hij slaat mis, Amir steekt en dat wordt de draai
    await ev(() => { if (running) toMenu(); setLevel(1, JOY_LEVELS); runReset(); beginPlay('normal'); }); await p.waitForFunction(() => running && !laadWacht && !paused, null, { timeout: 120000 });
    await tot(() => schildmannen.length === 2, 15000); kijk(await ev(() => fcModus() === 'basis' && COMBO.aan && !fcRingAan()), 'Full Circle staat aan, zonder de gouden ring');
    await ev(() => { const h = bandieten[0], d = -2900 - h.x; for (const s of [h, ...schildmannen]) s.x += d; h.joy.wek = true; h.rosa.koel = 1e9; godMode = true; spearFound = true; spear = true; spearX = null; world = h.x + 2.2 * joyA(); window.F = { open: 0, draai: 0, raak: 0, ver: [], weg: 0 }; window.wie = null;
      window._m = setInterval(() => { const h = bandieten[0]; h.joy.t = 9; h.rosa.koel = 9; const o = schildmannen.find(s => (s.fcOpenTot || 0) > bavKlok);
        if (o && wie !== o){ wie = o; F.open++; F.ver.push(+((o.x - world) / joyA()).toFixed(2)); F.was = [o.schild, !!o.schildHalf]; F.klaar = false; }
        if (o && !F.klaar && !rol && onGround && atkFrame < 0){ facing = o.x > world ? 1 : -1; if (fcOpenDoel()){ atkCooldown = 0; startAttack(); F.klaar = true; F.over = Math.round(o.fcOpenTot - bavKlok); if (atkCombo) F.draai++; } }
        const t = schildmannen.find(s => s.state === 'strike' && s.frame >= 5 && s.frame < 12); if (t && !rol && performance.now() - (F.rolT || 0) > 900){ F.rolT = performance.now(); const n = t.x < world ? 'ArrowLeft' : 'ArrowRight', toets = (x, d) => dispatchEvent(new KeyboardEvent(d ? 'keydown' : 'keyup', { key: x, code: x.length === 1 ? 'Key' + x.toUpperCase() : x, bubbles: true })); toets(n, true); toets('v', true); setTimeout(() => { toets('v', false); toets(n, false); }, 90); F.rol = (F.rol || 0) + 1; }
        if (wie && (wie.schild !== F.was[0] || !!wie.schildHalf !== F.was[1])){ F.raak++; F.nu = [wie.schild, !!wie.schildHalf]; wie = null; }
        if (!o && !rol && atkFrame < 0 && !schildmannen.some(s => s.state === 'strike' || s.state === 'flinch')) world = h.x + 2.2 * joyA(); }, 16); });
    await tot(() => F.raak >= 2, 45000); let r = await ev(() => { clearInterval(_m); return F; }); kijk(r.draai >= 2 && r.raak >= 2, 'een wacht die mis slaat staat open: de steek wordt de draai en raakt', r);
    await ev(() => { godMode = false; });
  }
  // het keuzescherm (kitKeuze): elk wapen met de spullen van Duka, met echte klikken en toetsen. kies: wat je aanklikt; heb: wat er dan aan staat
  if (doe('keuze')) for (const [w, kies, heb] of [
    ['speer', '', ''], ['speer', 'pfmerk piercer ardhiroots ardhibloom kracht rond opp amulet amulet leven', 'amulet ardhibloom ardhireach ardhiroots kracht leven opp pathfinder pfmerk piercer rond slot'],
    ['stok', 'klauw', 'hout klauw'], ['stok', 'klauw goud slam', 'goud hout slam'], ['stok', 'ardhi wijd schok', 'ardhi hout schok wijd'],
    ['vuur', 'zwarefakkel', 'zwarefakkel'], ['vuur', 'zwarefakkel iluvatar kalpunt stootsterk stootbeide stootvaart', 'iluvatar kalpunt stootbeide stootsterk stootvaart']].filter(k => !wapen || k[0] === wapen)){
    await ev(() => { if (running) toMenu(); duoKeuze.kit = {}; setLevel(1, JOY_LEVELS); runReset(); startKeuze(() => beginPlay('normal')); });
    await p.click('#dkwapen button[data-w=' + w + ']'); for (const k of kies.split(' ').filter(Boolean)) await p.click('#dkkit button[data-w=' + k + ']');
    const naam = w + ' met ' + (kies || 'niets') + ': '; if (heb.length > 20) await schiet('keuze_scherm_' + w); await p.click('#dkstart');
    await p.waitForFunction(() => running && !laadWacht && !paused, null, { timeout: 120000 }); await wacht(500);
    let r = await ev(() => Object.keys(mpKoop()).sort().join(' ')); kijk(r === heb, naam + 'dat heb je, met wat ervoor nodig is en zonder wat niet samen kan', r === heb ? undefined : r);
    r = await ev(() => { godMode = true; return { speer: spear && spearFound, stok: stokAan(), vuur: vuurAan(), fc: fcModus(), gk: gkAan(), stoot: vsStootMag(), hout: stokHoutNu(), skin: stokSkinVol(), sp: [speerBlauw, ...rugSperen.map(q => q.blauw)].map(String).sort().join(), breker: brekerNu(), levens: lives, gris: grisGrisKans(), slam: [gkZwaarNu(), gkSchokNu(), gkMaxNu()].join(), zwaar: vsZwaar(), ilu: ilvAan(), punt: vuurAan() ? vsPunMax() : 0, stoten: vsStootN, op: vuurAan() && ['sterk', 'beide', 'vaart'].map(vsBashUp).join() }; });
    const wil = { speer: w === 'speer', stok: w !== 'speer', vuur: w === 'vuur', gk: w === 'stok', stoot: w === 'vuur' }, W = kies.split(' ');
    Object.assign(wil, w === 'speer' ? kies ? { fc: 'kracht_rond', sp: 'ardhi,pathfinder,piercer', levens: 4, gris: 0.2 } : { fc: 'basis', sp: 'false,false', levens: 3, gris: 0 }
      : w === 'stok' ? W.includes('goud') ? { hout: 3, skin: 'goud', breker: true, slam: 'true,false,3' } : W.includes('ardhi') ? { hout: 4, skin: 'ardhi', slam: 'false,true,Infinity' } : { hout: 2, skin: 'klauw', slam: 'false,false,2' }
      : W.includes('iluvatar') ? { zwaar: false, ilu: true, punt: 3, op: 'true,true,true', stoten: 2 } : { zwaar: true, ilu: false, punt: 2, op: 'false,false,false' });
    const mis = Object.keys(wil).filter(k => wil[k] !== r[k]); kijk(!mis.length, naam + 'het werkt in het spel', mis.map(k => [k, r[k], 'moet', wil[k]]));
    await tot(() => bandieten.some(s => s.joy && s.rosa), 15000);   // hem slaan met echte toetsen tot hij dood is
    await ev(() => { joyRingZak.length = 0; joyRingZak.push(true); schildmannen.length = 0; const s = window.jb = bandieten.find(s => s.joy); s.joy.wek = true; s.x = -2900; window.stap = new Set(); window._m = setInterval(() => { if (s.state === 'dood') return; if (window.hpv !== s.hp && window.hpv > s.hp) stap.add(+(hpv - s.hp).toFixed(2)); window.hpv = s.hp; world = s.x + 0.85 * joyA(); facing = -1; }, 16); });
    let n = 0; for (; n < 60 && await ev(() => jb.state !== 'dood'); n++){ await p.keyboard.press('f', { delay: 40 }); await wacht(300); if (n === 3) await schiet('keuze_' + w + '_' + (W[W.length - 1] || 'niets')); }
    kijk(await ev(() => { clearInterval(_m); return jb.state === 'dood'; }), naam + 'Joyembe gaat dood van gewone slagen', await ev(n => [n, [...stap]], n));
    if (/kalpunt|wijd|leven/.test(kies)){                 // de ring en Rosa, een keer per wapen
      kijk(await tot(() => jb.ring === 'ligt' && losTassen.length === 1, 25000), naam + 'de ring valt'); await ev(() => { world += losTassen[0].x - playerX(); }); await wacht(400); await p.keyboard.press('e'); await wacht(300);
      await ev(() => ringOmdoen('raaf')); kijk(await tot(() => rosaJ.fase === 'zit', 12000), naam + 'de ring om: Rosa komt op zijn schouder'); await wacht(300); await schiet('keuze_ring_' + w); }
    await ev(() => { godMode = false; });
  }
  if (doe('jaag')){
    await ev(() => { if (running) toMenu(); setLevel(1, JOY_LEVELS); runReset(); beginPlay('normal'); }); await p.waitForFunction(() => running && !laadWacht && !paused, null, { timeout: 120000 });
    await tot(() => bandieten.some(s => s.joy), 15000);
    await ev(() => { const h = bandieten[0]; h.joy.wek = true; schildmannen.length = 0; const d = -2900 - h.x; h.x += d; window.R = h.rosa; window.st = new Set(); window.fout = 0; window.vast = 4;
      window._m = setInterval(() => { st.add(R.jaag ? 'j_' + R.fase : R.fase); if (h.state !== 'dood'){ world = h.x + vast * joyA(); h.joy.t = 9; if (h.state === 'slag') h.state = 'idle'; } if (joyRosaDuikt(h) && (h.state === 'worp')) fout++; }, 16); });
    kijk(await tot(() => R.jaag && R.fase === 'hang', 25000), 'hij vliegt op, en hangt met een kras boven Amir'); await schiet('jaag_hang'); const l0 = await ev(() => { invuln = 0; godMode = false; lives = 3; return lives; });
    await tot(() => R.fase === 'klim', 5000); let r = await ev(() => lives); kijk(r === l0 - 0.5, 'wie blijft staan verliest een half leven', [l0, r]);
    await tot(() => R.fase === 'hang', 25000); await ev(() => { invuln = 0; window.l1 = lives; }); await tot(() => R.fase === 'duik', 3000); await ev(() => { vast += 1.2; }); await tot(() => R.fase === 'klim', 5000);
    r = await ev(() => [l1, lives]); kijk(r[0] === r[1], 'wie na het hangen weg is, wordt niet geraakt', r);
    const terug = () => ev(() => { R.fase = 'cirkel'; R.t = 1; R.koel = 0.5; R.los = 0; R.hp = 3; R.inv = 0; });   // alleen voor de test: haar levens weer vol
    r = await ev(async () => { const n0 = R.geraakt || 0; let sloeg = 0; const t0 = performance.now(); spear = true; spearX = null; invuln = 0;   // een echte steek, in zijn duik
      while ((R.geraakt || 0) === n0 && performance.now() - t0 < 40000){ bandieten[0].zWacht = false; facing = R.x > playerX() ? 1 : -1; if (R.fase === 'duik' && R.t > 0.08 && atkFrame < 0){ atkCooldown = 0; startAttack(); sloeg++; } await new Promise(q => setTimeout(q, 10)); }
      return [(R.geraakt || 0) - n0, sloeg, R.fase]; }); kijk(r[0] === 1, 'een gewone steek in zijn duik raakt hem', r); kijk(await ev(() => R.hp === 2) && await tot(() => R.fase === 'cirkel', 8000), 'een leven eraf, en ze vecht door', await ev(() => [R.hp, R.fase])); kijk(await tot(() => Math.abs(R.maat / R.maat0 - 1.1) < 0.001, 1000), 'in de lucht een tiende groter dan op zijn schouder'); await terug();
    r = await ev(async () => { const n = R.geraakt || 0; let live = 0, naast = 0; const t0 = performance.now(); swFrame = -1; atkCooldown = 0; startSweep();   // de lage zwaai, met Rosa vlak voor hem
      while (performance.now() - t0 < 1500){ R.fase = 'duik'; R.t = 0; R.x = playerX() + (facing === 1 ? 0.5 : -0.5) * joyA(); R.h = 0.6 * joyA(); if (swFrame >= SWEEP_FROM && swFrame <= SWEEP_TO) live++; await new Promise(q => setTimeout(q, 10)); }
      return [(R.geraakt || 0) - n, live]; }); kijk(r[0] === 0 && r[1] > 3, 'de lage zwaai raakt hem niet, ook niet vlak voor Amir', r); await terug();
    for (const [naam, doe] of [['het vuur', 'vsKegel({ x0: playerX(), kant: 1, h0: ph, geraakt: new Set() }, 2, VS.blast.vol || VS.blast, 1)'], ['de fakkel', 'joyRosaVeeg(playerX(), 1, 0.3, 1.2, ph)']]){
      r = await ev(doe => { const n = R.geraakt || 0; R.fase = 'cirkel'; R.x = playerX() + 0.6 * joyA(); R.h = 1.1 * joyA(); (0, eval)(doe); return [(R.geraakt || 0) - n, R.fase]; }, doe); kijk(r[0] === 1, naam + ' raakt hem', r); await terug(); }
    await ev(() => { bandieten[0].hp = 3; }); r = await ev(() => { const l = []; for (let i = 0; i < 8; i++) l.push(joyRosaJaagKoel(bandieten[0])); return l; }); kijk(Math.max(...r) <= 5, 'met de helft van zijn levens duikt hij vaker', r);
    await tot(() => R.fase === 'cirkel', 5000); await ev(() => { R.hp = 2; R.inv = 0; joyRosaGeraakt(bandieten[0]); }); await wacht(60); await schiet('jaag_raak'); kijk(await tot(() => R.fase === 'boom', 8000), 'uit de lucht geslagen: hij vliegt naar een dode boom en gaat zitten'); await wacht(300); await schiet('jaag_boom');
    r = await ev(() => { const P = level.props.filter(p => JOY.rosaPlek[p.kind]).map(p => Math.abs(p.x - R.x) / joyA()); R.t = 60; return Math.min(...P); }); kijk(r < 1.1, 'hij zit op een plek van die boom', r); await wacht(1200); kijk(await ev(() => R.fase === 'boom'), 'de rest van het gevecht blijft hij daar');
    r = await ev(async () => { const s = bandieten[0], A = joyA(); joyRosaGeraakt(s); const uit = { hp: R.hp }, slaap = ms => new Promise(q => setTimeout(q, ms));   // haar laatste leven: niets raakt haar
      const x0 = R.x, h0 = R.h; jav = { x: R.x + 1.2 * A, h: R.h / nowScale(), vx: -500, vh: 0, dir: -1, state: 'vlucht', sa: Math.PI, t: 0 }; await slaap(120); uit.hop = R.fase; let top = 0; for (let i = 0; i < 40; i++){ top = Math.max(top, R.h); await slaap(20); } jav = null; uit.op = +((top - h0) / A).toFixed(2);
      for (let i = 0; i < 150 && R.fase !== 'boom'; i++) await slaap(20); uit.terug = [R.fase, Math.round(R.x - x0), Math.round(R.h - h0)];
      clearInterval(_m); window._m = setInterval(() => { s.joy.t = 9; if (s.state === 'slag') s.state = 'idle'; }, 16); await slaap(500); world = R.x + 0.5 * A; await slaap(150); uit.weg = R.fase; for (let i = 0; i < 300 && !(R.fase === 'boom' || R.fase === 'weg' && R.t > 1); i++) await slaap(20); uit.elders = [R.fase, +(Math.abs(R.x - playerX()) / A).toFixed(1)]; uit.na = R.hp; return uit; });
    kijk(r.hp === 1 && r.hop === 'hop' && r.op > 0.8 && r.terug.join() === 'boom,0,0' && r.na === 1, 'laatste leven: een speer ontwijkt ze omhoog en ze landt weer op dezelfde tak', r); kijk(r.elders[1] > 1.7, 'komt Amir eronder staan, dan zit ze even later ergens anders', r); await schiet('jaag_elders');
    await ev(() => { clearInterval(_m); const h = bandieten[0]; window._m = setInterval(() => { st.add('j_' + R.fase); if (h.state !== 'dood'){ world = h.x + vast * joyA(); h.joy.t = 9; if (h.state === 'slag') h.state = 'idle'; } }, 16); }); await wacht(300); await terug();
    await ev(() => { window.pr = level.props; level.props = []; R.hp = 2; R.inv = 0; R.fase = 'cirkel'; joyRosaGeraakt(bandieten[0]); }); kijk(await tot(() => R.fase === 'weg', 4000), 'zonder boom in beeld vliegt hij het beeld uit'); await ev(() => { level.props = pr; });
    await ev(() => { const s = bandieten[0]; let n = 0; godMode = true; while (s.state !== 'dood' && n++ < 12){ s.inv = 0; hitBandiet(s); } }); kijk(await tot(() => R.fase === 'lijk', 25000), 'Joyembe dood: hij landt op hem', await ev(() => [...st])); await schiet('jaag_lijk'); kijk(await ev(() => { const n = R.geraakt; joyRosaVeeg(R.x, 1, 9, 9, 0); joyRosaGeraakt(bandieten[0]); return R.geraakt === n; }), 'en dan is ze niet meer te raken');
    kijk(await ev(() => { clearInterval(_m); return !fout; }), 'Joyembe werpt niet terwijl zijn raaf duikt'); await ev(() => { godMode = false; });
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
    const set = async (st, fr) => { await p.evaluate(([st, fr]) => { const s = bandieten[0]; s.joy.fase = 'proef'; s.joy.doe = 'slag'; s.rosa.fase = 'vast'; window._zet && clearInterval(window._zet); window._zet = setInterval(() => { const fl = st === 'flinch'; if (s.state !== (fl ? 'run' : st)) banSet(s, fl ? 'run' : st); if (fl){ s.rust = 0.4; s.traag = 0.5; } s.frame = fl ? 0 : fr; s.acc = 0; world = s.x + (st === 'run' ? 4 : 2.2) * joyA(); }, 8); }, [st, fr]); await wacht(700); };
    const uit = [];
    uit.push(await nu('loop'));
    for (const [st, fr] of [['idle', 5], ['walk', 4], ['run', 3], ['slag', 18], ['worp', 40], ['worp', 57], ['flinch', 2], ['look', 5], ['look', 45], ['dood', 6], ['dood', 9], ['dood', 11]]){ await set(st, fr); uit.push(await nu(st + fr)); }
    await ev(() => { clearInterval(window._zet); });
    kijk(uit.every(u => u.ok && u.l < 85), 'de sjaal blijft heel in elke animatie', uit.map(u => u.st + u.f + ':' + Math.round(u.l)).join(' '));
  }
  if (doe('sandbox')){
    await ev(() => { if (running) toMenu(); startSandbox(); }); await tot(() => running && sandbox && !laadWacht, 60000); await wacht(500);
    for (const k of ['zet', 'wek', 'jeradi', 'venster', 'melding', 'gelukt', 'mislukt', 'ander', 'hulp', 'hulpklaar', 'hulpeigen', 'vraag']){ await ev('sbJoyembe("' + k + '")'); await wacht(1200); await schiet('sb_' + k); }
    let r = await ev(() => ({ n: bandieten.filter(s => s.joy).length, w: schildmannen.filter(s => s.lw).length })); kijk(r.n === 1 && r.w === 2, 'sandbox: een Joyembe, twee wachten', r);
    await ev(() => sbJoyembe('weg')); await wacht(200); kijk(await ev(() => !bandieten.some(s => s.joy) && !schildmannen.some(s => s.lw) && !jer.plek), 'Weg ruimt op');
  }
  const solo = async () => {
    await ev(() => { if (running) toMenu(); mpSoloOpen(); }); await wacht(600);
    await ev(() => { mpWijzig(() => { pvp.inst.kaart = 'dye'; }); Object.assign(pvp.inst.coop, { winkelEerst: false, goud0: 200, kivuli: 0, jerVaak: 0, winkelNa: 3 }); pvp.inst.coop.vij.reinier = 'aan'; mpStart(); });
    await p.waitForFunction(() => pvp && pvp.coop && running && !laadWacht, null, { timeout: 120000 });
    await ev(() => { godMode = true; pvp.coop.fase = 'proef'; });
  };
  const winkel = async n => { await ev(() => { VHB.vast = { j: 'kelder', l: '', p: 0 }; });   // Jeradi altijd in de kelder, niet soms in de hof (VHB)
    await p.evaluate(n => { const C = pvp.coop; C.ronde = n; C.rij = []; for (const q of MPC_LIJSTEN) mpcZet(q, []); C.fase = 'naarWinkel'; C.klok = 0; }, n); await tot(() => pvp.coop.inWinkel, 20000); };
  const bijJer = async () => { await tot(() => jer.plek === 'dc' && jer.a > 0.9); await ev(() => { stadTrapFade = null; world = jer.x + 80; ph = binnenVloer(world, 0); onGround = true; jump = null; }); await wacht(900); };
  if (doe('survival')){
    await solo();
    kijk(await ev(() => misS.fase === 'geen' && misAan() && !misTest()), 'Survival: geen missie, geen testlevel');
    let r = await ev(() => { const C = pvp.coop, tel = (ronde, stok) => { const o = stokAan; if (stok) stokAan = () => true; C.zakken = {}; let n = 0; for (let i = 0; i < 6; i++){ misS.bod = null; C.ronde = ronde; n += misTeKoop() ? 1 : 0; } stokAan = o; misS.bod = null; return n; };
      return [tel(3), tel(5), tel(6), tel(6, true)]; });
    kijk(r.join() === '0,3,3,4', 'de zak: niet voor de winkel van ronde 6, dan 3 van 6, met de stokken 4', r);
    r = await ev(() => { const C = pvp.coop, R = pvp.regels.coop, kan = v => { R.missieZeker = v; C.zakken = { misEnvelop: [false] }; C.jerZak = [false]; C.ronde = 3; misS.bod = null; return [jerBesluit(), misTeKoop()].join(); }, aan = kan(true), uit = kan(false);
      C.misVast = true; const op = kan(true); C.misVast = false; R.missieZeker = false; C.zakken = {}; C.jerZak = null; C.jerBezoek = 0; misS.bod = null; return [aan, uit, op]; });
    kijk(r.join('|') === 'true,true|false,false|false,false', 'het vinkje van de designer: zeker vanaf de eerste winkel, een keer per potje', r);
    r = await ev(() => { const C = pvp.coop, uit = {}; for (const [ronde, fase, klok] of [[6, 'winkel', 0], [7, 'golf', 0], [8, 'wacht', 3], [9, 'winkel', 0], [2, 'winkel', 0]]){ C.ronde = ronde; C.fase = fase; C.klok = klok; const S = new Set(); for (let i = 0; i < 60; i++) S.add(misPlan(C)); uit[ronde + fase] = [...S].sort((a, b) => a - b).join(); }
      return uit; });
    kijk(r['6winkel'] === '7,8,9' && r['7golf'] === '8,9' && r['8wacht'] === '10,11,12' && r['9winkel'] === '10,11,12' && r['2winkel'] === '6', 'hij komt voor de volgende winkel', r);
    kijk(await ev(() => [6, 8, 9, 12, 15, 30].map(misHp).join()) === '6,6,7,8,9,9', 'zijn levens groeien mee, hooguit 9');
    await ev(() => { pvp.coop.zakken = { misEnvelop: [true] }; pvp.coop.jerZak = [true]; misS.bod = null; }); await winkel(6); await bijJer();
    await ev(() => eDruk()); await tot(() => jerWaar.mijnUI && winkelUIAan, 9000); await wacht(500); await ev(() => kivSel(4)); await wacht(300); await schiet('kistje');
    r = await ev(() => { const g = pvp.coop.goud; document.getElementById('kmkoop').click(); return { goud: g - pvp.coop.goud, fase: misS.fase, tas: invLijst().includes('missie'), slot: jerWaar.slots[4], vast: invVast('missie') }; });
    kijk(r.goud === 20 && r.fase === 'brief' && r.tas && !r.slot && r.vast, 'de envelop uit zijn kistje: 20 goud, weg van het lapje, niet te laten vallen', r);
    await ev(() => { winkelUIDicht(); misOpen('missie'); misVraag(true); }); await wacht(900); await schiet('winkel_venster');
    r = await ev(() => pvp.coop.mis.map(M => [M.p, M.n, M.st])); kijk(r.length === 1 && r[0][0] === 0 && r[0][1] >= 7 && r[0][1] <= 9, 'I accept: de host heeft een ronde gekozen', r);
    // E gaat een deur door en laat het voorlezen met rust (Tom, 1-1-2027); alleen Enter, Escape of Close slaat het over
    r = await ev(() => { const b = binnenBij(world), van = playerX(); for (let x = b.l; x <= b.r; x += 10){ const E = vhkE(x, binnenVloer(x, 0)); if (E && E.soort === 'uit'){ world = x; ph = binnenVloer(x, 0); onGround = true; return [Math.round(van), x]; } } return null; }); await wacht(300);
    await p.keyboard.press('e'); kijk(await tot(() => !binnenBij(playerX()) && !stadTrapFade, 6000) && !!r, 'E: de kelder uit terwijl Jeradi voorleest', r); await wacht(400);
    r = await ev(() => ({ open: misVensterAan(), stem: !!misSnd && !misSnd.paused, fase: misS.fase })); kijk(r.open && r.stem && r.fase === 'lezen', 'het venster en zijn stem lopen door', r); await schiet('door_de_deur');
    await p.keyboard.press('Enter'); await tot(() => misMeldingAan() && !misVensterAan() && misS.m.t > 0.4); await p.keyboard.press('Enter'); kijk(await tot(() => misS.fase === 'actief' && !bandieten.some(s => s.joy), 5000), 'melding weg: nog geen Joyembe');
  }
  if (doe('ronde')){
    await solo(); await ev(() => { const C = pvp.coop; C.ronde = 6; C.fase = 'wacht'; C.klok = 99; misS.fase = 'actief'; misNeemVan(0); }); await wacht(300);
    // zijn ronde: vast op 7, met Reinier aan (die blijft dan weg) en zonder spelers die iets doen
    r = await ev(() => { const C = pvp.coop; C.mis[0].n = 7; C.eliteZak = { reinier: [true, true, true] }; const oud = mpcRondeTal(7, pvp.regels.coop, mpcTrekKaart()); C.klok = 0.05; window._oud = oud; const o = mpcRonde; mpcRonde = n => { const L = o(n); window._rij = L.map(q => q.k); mpcRonde = o; return L; }; });
    await tot(() => pvp.coop.ronde === 7 && pvp.coop.fase === 'golf');
    r = await ev(() => ({ rij: window._rij, oud: window._oud, zak: pvp.coop.eliteZak.reinier.length })); kijk(r.rij.filter(k => k === 'joyembe').length === 1 && !r.rij.includes('reinier') && r.rij.length >= Math.max(1, r.oud - 5) && r.rij.length <= Math.max(1, r.oud - 5) + 3 && r.zak === 3, 'zijn ronde: hij telt voor vijf, geen elite, de elitezak blijft zoals hij was', r);
    await ev(() => { const C = pvp.coop; C.rij = C.rij.filter(q => q.k === 'joyembe'); C.spawnKlok = 0; }); await tot(() => bandieten.some(s => s.joy));
    r = await ev(() => { const s = bandieten.find(s => s.joy), A = joyA(); return { hp: s.hp, w: schildmannen.filter(m => m.lw).map(m => [m.mpSoort, +((m.x - s.x) / A).toFixed(2)]), soort: s.mpSoort, l: Math.round(s.x - endWall()), r: Math.round(cliffAt().wall - s.x), A: Math.round(A), ver: +(Math.abs(s.x - world) / A).toFixed(1), n: mpcLevend().n }; });
    kijk(r.hp === 6 && r.soort === 'joyembe' && r.w.length === 2 && r.w.every(w => w[0] === 'schildman') && r.l > r.A && r.r > r.A && r.ver > 5, 'hij komt van de verste rand, met twee wachten', r);
    await tot(() => { const s = bandieten.find(s => s.joy); return Math.abs(s.x - world) < 5 * joyA(); }, 60000); await schiet('survival_komt'); await tot(() => bandieten.find(s => s.joy).joy.fase === 'vecht', 20000);
    await ev(() => { for (const q of MPC_LIJSTEN) if (!q.los) mpcZet(q, q.l().filter(o => o.joy)); }); await wacht(1500); kijk(await ev(() => pvp.coop.fase === 'golf' && !pvp.coop.rij.length), 'de ronde eindigt niet zolang hij leeft');
    await ev(() => { const s = bandieten.find(s => s.joy); let n = 0; while (s.state !== 'dood' && n++ < 12){ s.inv = 0; mpcTrefStempel(s, 0); hitBandiet(s); } }); await wacht(600); await schiet('survival_klaar');
    r = await ev(() => ({ fase: misS.fase, st: pvp.coop.mis[0].st, ban: document.querySelector('#misbanner b').textContent })); kijk(r.fase === 'hoofd' && r.st === 'gelukt' && r.ban === 'Joyembe is dead', 'zijn dood: nog zijn hoofd pakken', r);
    // het kistje met zijn hoofd: dicht bij zijn lijk, op de grond, met E open, en het hoofd in de tas
    r = await ev(() => { const k = kisten.find(k => k.loot && k.loot.joy), s = bandieten.find(s => s.joy); return { n: kisten.filter(k => k.loot && k.loot.joy).length, ver: +(Math.abs(k.x - s.x) / joyA()).toFixed(2), h: Math.round(k.h - vloerBij(k.x, k.h + 1)), p: k.loot.p, haal: misHaalKan(), wacht: buitNietLeeg() }; });
    kijk(r.n === 1 && r.ver < 3 && r.h === 0 && r.p === 0 && !r.haal && r.wacht, 'het kistje staat bij zijn lijk op de grond; zonder hoofd geen beloning', r);
    await ev(() => { bandieten.find(s => s.joy).lig = 0; for (const q of MPC_LIJSTEN) if (!q.los) mpcZet(q, q.l().filter(o => o.joy)); const k = kisten.find(k => k.loot && k.loot.joy); world = k.x; ph = k.h; onGround = true; jump = null; }); await tot(() => kistBij() && kistBij().loot, 8000); await schiet('survival_kistje');
    r = await ev(() => { const o = invMax; invMax = () => invGebruikt(); eDruk(); const k = buitUI; if (!k) return null; buitPak(k, 0); const uit = [k.inhoud[0].weg, misS.fase]; invMax = o; return uit; }); await wacht(300); await schiet('survival_hoofd');
    kijk(r && !r[0] && r[1] === 'hoofd', 'volle tas: het hoofd blijft in het kistje', r);
    r = await ev(() => { buitPak(buitUI, 0); return { fase: misS.fase, tas: invLijst().includes('hoofd'), haal: misHaalKan(), ban: document.querySelector('#misbanner b').textContent }; });
    kijk(r.fase === 'gelukt' && r.tas && r.haal && r.ban === 'Mission complete', 'het hoofd in de tas: Mission complete', r);
    kijk(await tot(() => pvp.coop.fase === 'wacht', 15000), 'nu eindigt de ronde wel');
    kijk(await tot(() => { const s = bandieten.find(s => s.joy); return s && ['neer', 'lijk'].includes(s.rosa.fase); }, 20000), 'de raaf komt nog op zijn lijk');
    kijk(await tot(() => !bandieten.some(s => s.joy), 40000), 'daarna is zijn lijk weg');
  }
  if (doe('beloning')){
    await solo(); await ev(() => { pvp.coop.ronde = 7; misS.fase = 'actief'; misNeemVan(0); const M = pvp.coop.mis[0]; M.st = 'er'; misJoyDood({ mis: 0, mkDoor: 0, x: world, base: ph }); });
    await ev(() => { pvp.coop.jerZak = [false, false]; buitZakken.misWard = Array(20).fill(false); }); await winkel(9);   // het zeldzame amulet hier niet: dat heeft zijn eigen controle
    r = await ev(() => pvp.coop.jerZak.length); await bijJer(); kijk(r === 2, 'Jeradi komt zeker, zonder knikker');
    r = await ev(() => { const k = kisten.find(k => k.loot && k.loot.joy); k.open = k.gegeven = true; pvp.coop.restWeg = false; buitRestStap(); const uit = [misHaalKan(), !!k.mpLeeg, misKistjeStaat()]; mpcKistPak(k.id, 0, 0); return uit.concat(invLijst().includes('hoofd'), misHaalKan()); });
    kijk(r.join() === 'false,false,true,true,true', 'zonder hoofd niets te halen, en het blijft liggen als iedereen in de winkel is', r);
    await ev(() => { stadTrapFade = null; }); await schiet('reward'); r = await ev(() => { const uit = [praatDoel(), misHaalKan()]; eDruk(); return uit; }); await wacht(300); kijk(r[0] === 'jeradi' && r[1] && await ev(() => misS.fase === 'zak' && !jerWaar.mijnUI && !misJerMoet() && invLijst().includes('mzak') && !invLijst().includes('hoofd')), 'E: de zak, niet zijn kistje', r);
    r = await ev(() => { const g = pvp.coop.goud, t = { ...islotTas }, L = []; misOpen('mzak'); window._vak = [...document.querySelectorAll('#kistvakken .kistvak b')].map(b => b.textContent).join() + '|' + document.querySelector('#kistui strong').textContent + '|' + document.getElementById('kistgoud').textContent; buitPakAlles(buitUI); buitUIDicht(); for (const k in islotTas) if ((islotTas[k] || 0) > (t[k] || 0)) L.push(k); return { goud: pvp.coop.goud - g, L, tas: buitHeb('tas'), groot: L.some(k => ISLOT.basis[k]), vak: window._vak, fase: misS.fase }; });
    kijk((r.goud === 60 || r.goud === 100) && r.groot && (r.L.length === 2 || r.tas), 'de zak: 60 goud, een groot ding en een extra', r); await wacht(400); await schiet('zak_open');
    r = await ev(() => { const tel = { goud: {}, extra: 0 }; const uit = []; buitZakken.misExtra = []; for (let i = 0; i < 6; i++){ const g = pvp.coop.goud; islotTas = {}; buitZet('tas', false); mpKoop().tas = 0; misZakOpen(); buitUIDicht(); uit.push([pvp.coop.goud - g, Object.keys(islotTas).filter(k => k === 'kalVol').length, buitHeb('tas') ? 1 : 0]); } return uit; });
    kijk(r.every(q => q[0] === 60) && r.filter(q => q[1]).length === 3 && r.filter(q => q[2]).length === 1, 'zes zakken: 3 Grand Gourd en 1 Hunter\u0027s Pack', r);
    r = await ev(() => { const f = misS.fase; misS.fase = 'geen'; misS.hulp = [{ i: 9, p: 0, naam: '<img src=x>', st: 'mislukt', waarom: '<b id="kwaad">' }]; misLogWissel(); return f; }); await wacht(400);
    kijk(await ev(() => !document.querySelector('#mislog .x img, #kwaad') && document.querySelector('#mislog .x').textContent.includes('<b id')), 'een naam met opmaak blijft tekst'); await p.evaluate(f => { misS.hulp = []; misS.fase = f; misLogDicht(); }, r);
    r = await ev(() => { hppotionCarry = 99; islotTas = {}; buitZet('tas', true); buitZakken.misExtra = ['tas']; const g = pvp.coop.goud, n = losTassen.length; misZakOpen(); buitUIDicht(); hppotionCarry = 0; return [pvp.coop.goud - g, losTassen.length - n, losTassen[losTassen.length - 1].d.ding]; });
    kijk(r[0] === 100 && r[1] === 1 && r[2].startsWith('isl_'), 'tas vol en al een Pack: 40 goud erbij, het ding ligt op de grond', r);
    kijk(await ev(() => { misS.bod = null; pvp.coop.zakken = { misEnvelop: [true] }; return !misTeKoop(); }), 'geen tweede envelop in hetzelfde potje');
    r = await ev(() => { islotTas = {}; wardZet(null); buitZakken.misWard = [true]; buitZakken.misExtra = ['gourd']; const g = pvp.coop.goud; misZakOpen(); buitUIDicht(); const w = wardAlle(); const uit = [pvp.coop.goud - g, w.length, w[0] && !w[0].b, Object.keys(islotTas).filter(k => islotTas[k]).join(), document.getElementById('hint') && document.getElementById('hint').textContent]; wardZet(null); return uit; });
    kijk(r[0] === 60 && r[1] === 1 && r[2] && r[3] === 'kalVol', 'heel soms een slapend amulet in plaats van het grote ding', r);
    r = await ev(() => { buitZakken.misWard = []; let n = 0; for (let i = 0; i < 50; i++) n += buitKans('misWard', MIS.zak.ward) ? 1 : 0; return n; }); kijk(r === 1, 'het amulet: 1 op 50', r);
    // het venster: volle tas schudt, sluiten geeft de rest, een refresh met een open zak, en een nieuw begin geeft niets
    r = await ev(() => { islotTas = {}; hppotionCarry = 99; buitZakken.misExtra = ['gourd']; misZakOpen(); const n = losTassen.length; buitPakAlles(buitUI); const uit = [buitUI.inhoud.filter(x => x.weg).length, losTassen.length - n]; hppotionCarry = 0;
      buitPak(buitUI, 0); uit.push(buitUI.inhoud.filter(x => x.weg).length); const st = JSON.parse(JSON.stringify(misBewaar())); buitUI.inhoud = []; buitUIDicht(); islotTas = {}; misHerstel(st, []); uit.push(buitUI.inhoud.map(x => x.k).join()); buitUIDicht(); uit.push(Object.keys(islotTas).filter(k => islotTas[k]).join()); return uit; });
    kijk(r.join('|') === '0|0|1|kalVol|kalVol', 'venster: vol pakt niets, een vak per klik, terug na een refresh, sluiten geeft de rest', r);
    await ev(() => { islotTas = {}; misZakOpen(); }); await wacht(700); await schiet('zak_venster');
    // een andere kaart: The Heist, daar komt hij bij het alarm
    r = await ev(() => { const lv = heistHostStap.toString(); return lv.includes('misRonde') && lv.includes('mpcSpawn(C.rij.shift())'); }); kijk(r, 'The Heist: de haak staat erin');
    await ev(() => { mpCoopOpnieuw(); }); await wacht(500); await tot(() => running && !laadWacht); kijk(await ev(() => misS.fase === 'geen' && !misS.gehad && !pvp.coop.mis), 'opnieuw: de missie is weg');
  }
  kijk(await ev(() => filterTraagTot === 0), 'geen trage filters', await ev(() => filterTraagTot));
  kijk(!fouten.length, 'geen fouten en geen 404', fouten.slice(0, 8));
  await b.close(); srv.close(); process.exit(goed ? 0 : 1);
});
