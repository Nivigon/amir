// De waterkelder van The Water Court (Stad 31, WKEL): begint hij onder aan de trap, brengt de houten deur je bij Duka en de trap je naar de straat, kom je
// er weer in, blijft een speer binnen, schuift alles mee met een ander venster, klinkt de waterval alleen hier, en blijft alles snel?
//
//   node tools/waterkelder_test.js               de test (ongeveer een halve minuut)
//   node tools/waterkelder_test.js foto <map>    schermbeelden van 1920x1080
const fs = require('fs'), path = require('path'), http = require('http'), { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..'), foto = process.argv[2] === 'foto', map = process.argv[3] || '.';
const T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
let mis = 0; const zeg = (ok, naam, uit) => { if (!ok) mis++; console.log((ok ? 'OK    ' : 'FOUT  ') + naam + (uit !== undefined ? '  ' + JSON.stringify(uit) : '')); };
(async () => {
  const s = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(ROOT)){ r.writeHead(403); return r.end(); }
    fs.readFile(p, (e, d) => { if (e){ r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
  await new Promise(o => s.listen(0, '127.0.0.1', o));
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), eigen = 'http://127.0.0.1:' + s.address().port, fout = [];
  const p = await b.newPage({ viewport: foto ? { width: 1920, height: 1080 } : { width: 960, height: 540 } }), K = p.keyboard;
  p.on('pageerror', e => fout.push(e.message)); p.on('response', r => { if (r.status() >= 400 && r.url().startsWith(eigen)) fout.push(r.status() + ' ' + r.url().slice(eigen.length)); });
  await p.goto(eigen + '/index.html'); await p.waitForFunction(() => typeof setLevel === 'function' && typeof STAD_31 !== 'undefined', null, { timeout: 60000 }); await p.waitForTimeout(1000);
  const begin = n => p.evaluate(n => { setLevel(STAD_LEVELS.findIndex(q => q.name.startsWith(n + ':')), STAD_LEVELS); beginPlay('medium'); }, n), tot = (f, ms = 9000) => p.waitForFunction(f, null, { timeout: ms }).then(() => true, () => false);
  const zet = a => p.evaluate(a => { world = vhkX(a); ph = camFloor = vhkGrond(world); onGround = true; camEase = null; camVast = true; }, a);
  await begin('Stad 31'); await tot(() => running && !laadWacht && wkelStart === level, 90000); await p.waitForTimeout(500);
  if (foto){ fs.mkdirSync(map, { recursive: true }); for (const [n, a] of [['trap', 12.75], ['deur', 10.1], ['midden', 7.9], ['poort', 3]]){ await zet(a); await p.waitForTimeout(400); await p.screenshot({ path: path.join(map, n + '.png') }); } }
  else {
    zeg(await p.evaluate(() => vhkNu() && Math.abs(vhkA(world) - VKELDER.aankomst) < 0.05 && Math.abs(ph - vhkGrond(world)) < 1), 'begint in de kelder, op de trap');
    await K.down('ArrowLeft'); let traag = 0; for (let i = 0; i < 12; i++){ await p.waitForTimeout(70); traag = Math.max(traag, await p.evaluate(() => onGround ? Math.abs(ph - vhkGrond(world)) : 0)); } await tot(() => vhkA(world) < 11.3); await K.up('ArrowLeft');
    zeg(traag < 4 && await p.evaluate(() => ph === 0), 'loopt de trap af, precies op de lijn', +traag.toFixed(1));
    zeg(await tot(() => wkelKl.lus && wkelKl.lus.g.gain.value > 0.03), 'de waterval klinkt', await p.evaluate(() => wkelKl.lus && +wkelKl.lus.g.gain.value.toFixed(3)));
    await zet(6.7); await p.waitForTimeout(900); const dicht = await p.evaluate(() => wkelKl.lus ? wkelKl.lus.g.gain.value : 0); await zet(1.9); await p.waitForTimeout(900); const ver = await p.evaluate(() => wkelKl.lus ? wkelKl.lus.g.gain.value : 0);
    zeg(dicht > ver * 2, 'dichtbij harder dan bij de poort', [+dicht.toFixed(2), +ver.toFixed(2)]);
    await zet(2.3); await p.waitForTimeout(300); zeg(await p.evaluate(() => { const E = binnenEBij(); return !!E && E.soort === 'hekrammel' && E.verstopt; }), 'bij het hek: geen E in beeld');
    await p.evaluate(() => { window.snd = []; const o = kvoorRammelSnd; for (const a of o){ const q = a.play; a.play = function(){ snd.push('rammel'); return q.call(a); }; } const b = banStemSpeel; banStemSpeel = (k, v) => { if (k === kooiHitSnd) snd.push('ijzer'); return b(k, v); }; });
    await K.press('e'); zeg(await p.evaluate(() => (performance.now() - khekT) / 1000 < KHEK.tril + 0.3 && snd.join() === 'rammel,ijzer' && vhkNu() && !stadTrapFade && !kvoorSlot()), 'maar E laat het rammelen, en verder verandert er niets', await p.evaluate(() => snd));
    await zet(7.9); await p.waitForTimeout(300); for (const k of ['schim', 'licht', 'bat']) await p.click('#kelderleven [data-k=' + k + ']'); await p.waitForTimeout(700);
    zeg(await p.evaluate(() => !!wks.s && wks.s.d === -1 && !!wks.k && !!wks.b), 'de drie knoppen: de schim, het lichtje en de vleermuis komen meteen');
    if (process.env.FOTO_KNOP) await p.screenshot({ path: process.env.FOTO_KNOP });
    await zet(3.28); await p.waitForTimeout(200); zeg(await p.evaluate(() => { const E = binnenEBij(); return vhnS.hoek < 0 && !level.fakkels.some(f => f.vhk) && !!E && E.soort === 'hoekfakkel'; }), 'de fakkel links is uit, met een E'); await K.press('e');
    zeg(await tot(() => vhfK() === 1 && level.fakkels.filter(f => f.vhk).length === 1 && binnenEBij() === null), 'E steekt hem aan, en dan is de E weg'); await zet(1.9);
    await K.down('ArrowLeft'); await p.waitForTimeout(1200); await K.up('ArrowLeft'); zeg(await p.evaluate(() => vhkA(world) >= VKELDER.l), 'de linkermuur houdt hem tegen', await p.evaluate(() => +vhkA(world).toFixed(2)));
    const f0 = await p.evaluate(() => filterTraagTot), fps = await p.evaluate(() => new Promise(o => { let n = 0; const t0 = performance.now(), f = () => { n++; performance.now() - t0 > 1500 ? o(Math.round(n / 1.5)) : requestAnimationFrame(f); }; f(); }));
    zeg(await p.evaluate(() => filterTraagTot) === f0, 'geen dure filters (slow in F9)', fps + ' beelden per seconde hier');
    const a0 = await p.evaluate(() => vhkA(world)); await p.setViewportSize({ width: 1280, height: 600 }); await p.waitForTimeout(600); zeg(Math.abs(await p.evaluate(() => vhkA(world)) - a0) < 0.05 && await p.evaluate(() => vhkNu()), 'een ander venster: hij blijft op zijn plek'); await p.setViewportSize({ width: 960, height: 540 }); await p.waitForTimeout(500);
    await zet(10.66); await p.waitForTimeout(200); zeg(await p.evaluate(() => { const E = binnenEBij(); return !!E && E.soort === 'boog'; }), 'E bij de houten deur'); await K.press('e');
    zeg(await tot(() => { const q = binnenBij(world); return q && q.kamer && q.kamer.id === 'duka_huis'; }), 'de deur brengt hem bij Duka'); await p.waitForTimeout(900);
    zeg(await p.evaluate(() => !wkelKl.lus || wkelKl.lus.g.gain.value < 0.02), 'bij Duka is de waterval stil');
    zeg(await p.evaluate(() => wksKnop.style.display === 'none'), 'buiten de kelder zijn de knoppen weg');
    await p.evaluate(() => { const M = kvoorMaat(nowScale()); if (typeof winkelUIDicht === 'function') winkelUIDicht(); world = M.kx; ph = camFloor = 0; onGround = true; }); await p.waitForTimeout(700);
    if (process.env.FOTO) await p.screenshot({ path: process.env.FOTO });
    zeg(await p.evaluate(() => { const E = binnenEBij(); return !!E && E.soort === 'in' && !E.verstopt; }), 'op straat een E bij de kelder'); await K.press('e');
    zeg(await tot(() => vhkNu()) && await p.evaluate(() => Math.abs(ph - vhkGrond(world)) < 2), 'E brengt hem de trap in'); await p.waitForTimeout(900);
    await K.down('ArrowRight'); await tot(() => vhkA(world) > VKELDER.uit + 0.1); await K.up('ArrowRight'); await p.waitForTimeout(300); await K.press('e');
    zeg(await tot(() => !vhkNu()) && await p.evaluate(() => Math.abs(world - kvoorMaat(nowScale()).kx) < 120), 'boven aan de trap brengt E hem naar de straat');
    await begin('Stad 21'); await tot(() => running && !laadWacht && level.name.startsWith('Stad 21'), 60000); await p.waitForTimeout(500);
    zeg(await p.evaluate(() => !wkelLv() && !vhkNu() && !wkelKl.lus && !kvoorKamer().vhk), 'Stad 21 houdt de oude kamer, en het is er stil');
    zeg(await p.evaluate(() => wksKnop.style.display === 'none'), 'in een ander level zijn de knoppen weg');
  }
  zeg(!fout.length, 'geen fouten of 404', fout.slice(0, 5)); await b.close(); s.close(); console.log(mis ? mis + ' FOUT' : 'alles goed'); process.exit(mis ? 1 : 0);
})().catch(e => { console.log('FOUT  ' + e.message); process.exit(1); });
