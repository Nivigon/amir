// De speer in het lijf van Reinier 1 (REI.speer, stap 3 in notities/reinier.md): laadt Reinier: Test 1 en speelt de gevallen
// na met een speer die hem net geraakt heeft (zoals javHitEnemy hem achterlaat): van voren en ver (hij trekt hem er zelf uit),
// van voren en dichtbij (hij valt eruit), in zijn rug (razend, dan E vasthouden: 2 schade, de speer terug). Met een map maakt
// het ook afdrukken van de speer in elk frame van elke set, voor en in de rug, om te zien of hij nergens zweeft.
//   node tools/rei_speer_test.js [map]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const shots = process.argv[2] || null;
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; }
    const t = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg' }[path.extname(f)] || 'application/octet-stream';
    r.writeHead(200, { 'Content-Type': t }); r.end(d); });
}).listen(0, async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const fouten = new Set();
  page.on('pageerror', e => fouten.add('fout: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') fouten.add('console: ' + m.text()); });
  page.on('response', r => { if (r.status() >= 400) fouten.add(r.status() + ' ' + r.url()); });
  await page.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html');
  await page.waitForFunction(() => typeof setLevel === 'function' && typeof REI_LEVELS !== 'undefined');
  await page.waitForTimeout(1500);
  await page.evaluate(() => { setLevel(0, REI_LEVELS); beginPlay('medium'); });
  await page.waitForTimeout(2000);
  await page.evaluate(() => { godMode = true; world = -1500; });
  await page.waitForFunction(() => REI_DATA && reinieren.length, null, { timeout: 30000 });
  await page.waitForFunction(() => reinieren[0].adem > 0.5, null, { timeout: 30000 });   // de laadpoort: pas als alles binnen is loopt het level
  let ok = true;
  const check = (naam, waar, info) => { console.log((waar ? 'OK   ' : 'FOUT ') + naam + (info ? '  ' + JSON.stringify(info) : '')); if (!waar) ok = false; };
  // een speer die hem net raakte: Amir op afstand d (+ voor hem, - achter hem), hij kijkt naar Amir of van hem af
  const raak = (d, rug, houd) => page.evaluate(([d, rug, houd]) => {
    const s = reinieren[0];
    s.hp = 14; if (!houd) s.speerIn = null; s.raz = 0; s.traag = 0; s.trek = 0; s.st = 'klaar'; s.t = 0; s.gok = null; s.kwijt = 0; s.roepKoel = 0;
    s.face = 1; world = s.x + d * reiP() * (rug ? -1 : 1);
    spearFound = false; spear = false; setSpearLabel(); jav2 = null; rugSperen.length = 0;
    jav = { x: s.x, h: 150, vx: 0, vh: 0, state: 'val', hit: true, blauw: false, dir: 1, sa: 0, t: 0, wob: 0, sag: 0 };
    s.inv = 0; hitReinier(s, 'worp');
    return { speerIn: s.speerIn && { achter: s.speerIn.achter }, jav: !!jav, hp: s.hp, raz: s.raz, st: s.st, traag: s.traag, roep: s.roep };
  }, [d, rug, houd]);
  const stand = () => page.evaluate(() => { const s = reinieren[0]; return { st: s.st, soort: s.soort, hp: s.hp, speerIn: !!s.speerIn, raz: +(s.raz || 0).toFixed(2), traag: +(s.traag || 0).toFixed(2), los: losseSperen.length, spearFound, rug: rugSperen.length, trek: s.trek }; });

  // 1. van voren en ver: hij blijft staan, kijkt, en trekt hem er zelf uit
  let r = await raak(600, false);
  check('voor, ver: de speer steekt', r.speerIn && !r.speerIn.achter && !r.jav && r.roep > 0, r);
  if (shots){ fs.mkdirSync(shots, { recursive: true }); await page.waitForTimeout(300); await page.screenshot({ path: path.join(shots, 'voor_ver.png') }); }
  const los0 = await page.evaluate(() => losseSperen.length);
  await page.waitForTimeout(3200);
  r = await stand();
  check('voor, ver: hij trekt hem er zelf uit en gooit hem neer', !r.speerIn && r.los === los0 + 1 && r.traag > 0, r);
  // 2. van voren en dichtbij: de speer valt neer (gewone schade)
  r = await raak(150, false);
  check('voor, dichtbij: de speer valt eruit', !r.speerIn && r.jav && r.hp === 13, r);
  // 3. in zijn rug: razend, de draaizwaai als je dichtbij komt
  r = await raak(500, true);
  check('rug: steekt, razend, dubbele schade', r.speerIn && r.speerIn.achter && r.raz > 2.9 && r.hp === 12, r);
  if (shots){ await page.waitForTimeout(200); await page.screenshot({ path: path.join(shots, 'rug_ver.png') }); }
  await page.evaluate(() => { const s = reinieren[0]; world = s.x + s.face * 120 * reiP(); });
  await page.waitForTimeout(150);
  r = await stand();
  check('rug, razend: dichtbij krijg je meteen de draaizwaai', r.st === 'aanval' && r.soort === 'draai', r);
  await page.evaluate(() => { const s = reinieren[0]; world = s.x + 900 * reiP(); });
  await page.waitForFunction(() => !(reinieren[0].raz > 0) && reinieren[0].st !== 'aanval', null, { timeout: 8000 });
  // na de woede: achter hem, E vasthouden
  await page.evaluate(() => { const s = reinieren[0]; s.st = 'klaar'; s.t = 0; s.gok = null; world = reiMidX(s) - s.face * 60 * reiP(); });
  r = await stand();
  const kan = await page.evaluate(() => reiTrekKan(reinieren[0]));
  check('rug, na de woede: E kan achter hem', kan, r);
  await page.keyboard.down('e');
  await page.waitForTimeout(250);
  if (shots) await page.screenshot({ path: path.join(shots, 'rug_trek.png') });
  r = await stand();
  check('rug: hij staat stil terwijl je trekt', r.trek > 0 && r.speerIn, r);
  await page.waitForTimeout(450);
  await page.keyboard.up('e');
  r = await stand();
  check('rug: eruit getrokken, 2 schade, de speer in je hand, trager', !r.speerIn && r.hp === 10 && r.spearFound && r.traag > 3 && r.st === 'wankel', r);
  // 4. E te vroeg los: blijft erin
  await raak(500, true);
  await page.evaluate(() => { const s = reinieren[0]; s.raz = 0; s.moe = 5; s.st = 'klaar'; s.t = 0; s.gok = null; world = reiMidX(s) - s.face * 60 * reiP(); spearFound = true; spear = true; rugSperen.length = 0; RUG_MAX = 1; });
  await page.keyboard.down('e'); await page.waitForTimeout(200); await page.keyboard.up('e'); await page.waitForTimeout(100);
  r = await stand();
  check('rug: E te vroeg los, hij zit er nog in', r.speerIn && !(r.trek > 0), r);
  await page.keyboard.down('e'); await page.waitForTimeout(700); await page.keyboard.up('e');
  r = await stand();
  check('rug: hand vol, de speer gaat op je rug', !r.speerIn && r.rug === 1, r);
  // 5. een tweede speer zet de klok terug, en sterft hij dan valt de speer eruit
  await raak(600, false);
  await page.evaluate(() => { reinieren[0].traag = 1; });
  r = await raak(600, false, true);
  check('een tweede speer: klok terug, valt gewoon', r.traag === 4 && r.jav, r);
  const los1 = await page.evaluate(() => losseSperen.length);
  await page.evaluate(() => { const s = reinieren[0]; s.hp = 1; s.inv = 0; hitReinier(s, 'steek'); });
  r = await stand();
  check('dood: de speer valt eruit', r.st === 'dood' && !r.speerIn && r.los === los1 + 1, r);

  // 6. de soort blijft van wie hij is: een Ardhi's Reach in zijn rug, een gewone speer op je rug. Zonder speerEldersTel
  // maakte ardhiStap van die gewone speer een tweede Ardhi (de Ardhi in Reinier telde niet mee), en zo had je er na het
  // trekken twee en je Shield Piercer niet meer
  const oudA = await page.evaluate(() => { reinieren.length = 0; const s = makeReinier(world - 400, 1); reinieren.push(s);
    window.__a = ardhiAantal; window.__s = spAantal; window.ardhiAantal = () => 1; window.spAantal = () => 1; return true; });
  await raak(500, true);
  await page.evaluate(() => { const s = reinieren[0]; s.speerIn.blauw = 'ardhi'; s.raz = 0; s.moe = 5;
    spearFound = true; spear = true; speerBlauw = 'piercer'; rugSperen.length = 0; RUG_MAX = 2; rugSperen.push({ blauw: false }); });
  await page.waitForTimeout(400);
  const soort = () => page.evaluate(() => ({ hand: spearFound ? speerBlauw : null, rug: rugSperen.map(r => r.blauw), lijf: reinieren[0].speerIn && reinieren[0].speerIn.blauw }));
  r = await soort();
  check('soort: de Ardhi in zijn rug telt mee, de gewone speer blijft gewoon', r.lijf === 'ardhi' && r.hand === 'piercer' && r.rug.length === 1 && r.rug[0] === false, r);
  await page.evaluate(() => { const s = reinieren[0]; s.st = 'klaar'; s.t = 0; s.gok = null; world = reiMidX(s) - s.face * 60 * reiP(); });
  await page.keyboard.down('e'); await page.waitForTimeout(700); await page.keyboard.up('e');
  await page.waitForTimeout(200);
  r = await soort();
  const alle = [r.hand, ...r.rug];
  check('soort: eruit getrokken, een Ardhi, een Piercer en een gewone', !r.lijf && alle.filter(b => b === 'ardhi').length === 1 && alle.filter(b => b === 'piercer').length === 1 && alle.filter(b => !b).length === 1, r);
  // en weggeslagen door zijn draaizwaai (ontwVlucht): ook in de lucht blijft hij een Piercer
  await page.evaluate(() => { rugSperen.length = 0; rugSperen.push({ blauw: false }); spearFound = true; spear = true; speerBlauw = 'piercer'; wapenKwijt(true); });
  await page.waitForTimeout(150);
  r = await soort();
  check('soort: weggeslagen, de gewone speer op je rug blijft gewoon', !r.rug.includes('piercer') && r.hand !== 'piercer', r);
  await page.evaluate(() => { window.ardhiAantal = window.__a; window.spAantal = window.__s; });

  if (shots){
    // de speer in elk frame van elke set: reiFrame vast op een frame, voor en in de rug
    const sets = ['idle', 'loop', 'run', 'stop', 'hit', 'uit', 'feint', 'draai', 'ruk'];
    await page.evaluate(() => { reinieren.length = 0; const s = makeReinier(world - 150, 1); s.vrij = true; reinieren.push(s); window.__fr = null; const oud = reiFrame; window.reiFrame = s2 => window.__fr || oud(s2); godMode = true; });
    for (const st of sets){
      const n = await page.evaluate(st => { const L = REI_DATA[st]; return Object.keys(L).length; }, st);
      const stap = Math.max(1, Math.round(n / 6));
      for (let i = 0; i < n; i += stap){
        for (const achter of [false, true]){
          await page.evaluate(([st, i, achter]) => {
            const s = reinieren[0], L = REI_DATA[st], k = Object.keys(L)[i];
            window.__fr = L[k]; s.st = 'klaar'; s.speerIn = { achter, blauw: false, t: 0, zelf: 99 }; s.traag = 0; s.roep = 0; s.face = -1; s.alpha = 1; s.flash = 0; s.meng = 0;
          }, [st, i, achter]);
          await page.waitForTimeout(60);
          await page.screenshot({ path: path.join(shots, 'f_' + st + '_' + String(i).padStart(2, '0') + (achter ? '_rug' : '_voor') + '.png') });
        }
      }
    }
  }
  console.log(fouten.size ? [...fouten].join('\n') : 'geen fouten in de console');
  console.log(ok ? 'alles OK' : 'er is iets FOUT');
  await browser.close(); srv.close();
});
