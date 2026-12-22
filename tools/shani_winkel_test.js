// Proefrit voor de spullen van Bibi Shani (SHANI_WAAR) in de sandbox: de twee kalebassen (alleen zonder vijanden in de buurt,
// niet als je vol bent) en de vier tegengiffen (immuun voor die soort, 3 rondes). node tools/shani_winkel_test.js [map voor afdrukken]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const shots = process.argv[2] || null;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const fouten = new Set();
  page.on('pageerror', e => fouten.add('fout: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') fouten.add('console: ' + m.text()); });
  page.on('response', r => { if (r.status() >= 400) fouten.add(r.status() + ' ' + r.url()); });
  await page.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html');
  await page.waitForFunction(() => typeof startSandbox === 'function');
  await page.waitForTimeout(1500);
  await page.evaluate(() => startSandbox());
  await page.waitForFunction(() => !laadWacht && running, null, { timeout: 120000 });
  await page.waitForTimeout(1500);
  let n = 0, goed = true;
  const schiet = async (naam) => { if (shots){ fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, String(n++).padStart(2, '0') + '_' + naam + '.png') }); } };
  const kijk = (naam, ok, wat) => { console.log((ok ? 'goed ' : 'FOUT ') + naam + (wat != null ? ': ' + JSON.stringify(wat) : '')); if (!ok) goed = false; };
  const leeg = () => page.evaluate(() => { for (const b of bandieten) b.dead = true; bandieten.length = 0; invuln = 0; hurt = 0; });
  const geef = (k, slot) => page.evaluate(([k, slot]) => { document.querySelector('.sbisl[data-isl="' + k + '"]').click(); islotZet(k, slot); }, [k, slot]);

  // 1. de betere kalebas: 2 levens terug
  await leeg();
  await page.evaluate(() => { lives = 1; drawLives(); });
  await geef('kalBeter', 0); await page.keyboard.press('Digit1'); await page.waitForTimeout(200);
  kijk('Better Gourd geeft 2 levens', await page.evaluate(() => lives) === 3, await page.evaluate(() => lives));
  // 2. vol: niet drinken
  await geef('kalBeter', 0); await page.keyboard.press('Digit1'); await page.waitForTimeout(200);
  kijk('Better Gourd blijft in de tas als je vol bent', await page.evaluate(() => islotTas.kalBeter) === 1);
  // 3. een vijand dichtbij: niet drinken
  await page.evaluate(() => { lives = 1; drawLives(); sbFromRight = false; sbSpawn('bandiet', -1, world - W * 0.3); });
  await page.waitForTimeout(300);
  await page.keyboard.press('Digit1'); await page.waitForTimeout(200);
  kijk('Better Gourd niet met een vijand in de buurt', await page.evaluate(() => lives === 1 && islotTas.kalBeter === 1), await page.evaluate(() => ({ lives, tas: islotTas.kalBeter })));
  await schiet('vijand_dichtbij');
  // 4. de veel betere: helemaal vol
  await leeg(); await page.waitForTimeout(200);
  await page.evaluate(() => { lives = 1; drawLives(); islotTas.kalBeter = 0; islot = [null, null, null]; });
  await geef('kalVol', 1); await page.keyboard.press('Digit2'); await page.waitForTimeout(200);
  kijk('Grand Gourd geeft tot 4 levens (met 3 levens: vol)', await page.evaluate(() => lives === shaniVol()), await page.evaluate(() => [lives, shaniVol()]));
  // 5. de tegengiffen
  for (const [k, s] of [['tgSchorpioen', 'schorpioen'], ['tgZwart', 'zwart'], ['tgKnock', 'knock'], ['tgFosfor', 'fosfor']]){
    await geef(k, 0); await page.keyboard.press('Digit1'); await page.waitForTimeout(150);
    kijk(k + ' maakt 3 rondes immuun', await page.evaluate(s => shaniImm[s], s) === 3);
  }
  kijk('vakjes in de buffrij boven de actiebalk', await page.evaluate(() => { const e = document.getElementById('buffrij'); return e.children.length === 4 && getComputedStyle(e).display !== 'none' && e.textContent === '3333'; }));
  await schiet('hud_tegengif');
  // het spuug van de Nightfang en de Moonwind Viper: geen schade, geen terugstoot
  for (const kn of [false, true]){
    const r = await page.evaluate(kn => {
      lives = 3; drawLives(); invuln = 0; knock = 0;
      venom.push({ x: world + 4, h: ph + CHAR_H * 0.5, vx: 0, vh: 0, age: 0, trail: [], knock: kn, van: null });
      return new Promise(res => setTimeout(() => res({ lives, knock: Math.round(knock), afkets: shaniAfketsT > 0 }), 150));
    }, kn);
    kijk((kn ? 'Moonwind' : 'Nightfang') + '-spuug ketst af', r.lives === 3 && r.knock === 0 && r.afkets, r);
  }
  await schiet('afkets');
  // de beet van de Stoneglow: geen schade, niet versteend
  const f = await page.evaluate(() => { lives = 3; drawLives(); amirSteen = 0; fosforBijt({ groep: null }); return { lives, steen: amirSteen }; });
  kijk('Stoneglow-beet doet niets', f.lives === 3 && f.steen === 0, f);
  // zonder tegengif doet het spuug wel schade (de controle)
  const z = await page.evaluate(() => {
    shaniImm.zwart = 0; shaniAfketsT = 0; lives = 3; drawLives(); invuln = 0;
    venom.push({ x: world + 4, h: ph + CHAR_H * 0.5, vx: 0, vh: 0, age: 0, trail: [], knock: false, van: null });
    return new Promise(res => setTimeout(() => res({ geraakt: hurt > 0 || invuln > 0, afkets: shaniAfketsT > 0 }), 150));
  });
  kijk('zonder tegengif raakt het spuug wel', z.geraakt, z);   // in de sandbox kost een treffer geen leven, dus: kijk naar hurt en invuln
  // drie rondes later is het op
  await page.evaluate(() => { for (let i = 0; i < 3; i++) document.getElementById('sbshanironde').click(); });
  kijk('na 3 rondes uitgewerkt', await page.evaluate(() => !shaniImmuun('schorpioen') && !shaniImmuun('fosfor') && document.getElementById('buffrij').classList.contains('weg')));
  // de winkel: verborgen zolang Shani er niet is, zichtbaar als haar winkel open is
  const w = await page.evaluate(() => {
    const q = MPC_WINKEL.filter(q => q.shani);
    const dicht = q.filter(x => shaniWinkelAan()).length;
    return { n: q.length, dicht, prijzen: q.map(x => x.k + ':' + x.prijs) };
  });
  kijk('zes winkelrijen voor Shani', w.n === 6 && w.dicht === 0, w);
  // haar voorraad: twee per bezoek uit een knikkerzak, in drie bezoeken alle zes; een koop per ronde; weg is weg
  const v = await page.evaluate(() => {
    kivZakken.shaniWaar = null; shaniWaar.vullingen = 0; const gezien = [], paren = [];
    for (let i = 0; i < 3; i++){ shaniBezoek(); paren.push(shaniWaar.voorraad.slice()); gezien.push(...shaniWaar.voorraad); }
    return { paren, alle: new Set(gezien).size };
  });
  kijk('twee verschillende per bezoek, in drie bezoeken alle zes', v.paren.every(p => p.length === 2 && p[0] !== p[1]) && v.alle === 6, v);
  // de Grand Gourd (Tom, 20-12-2026): goedkoop tot ronde 3, iets duurder tot ronde 6, daarna 4 per ronde erbij; soms
  // (knikkerzak shaniGeluk) 20% korting; niet zeldzamer dan de rest: in drie bezoeken zie je hem altijd
  const g = await page.evaluate(() => {
    const q = MPC_WINKEL.find(x => x.k === 'kalVol'), beter = MPC_WINKEL.find(x => x.k === 'kalBeter'), oud = pvp, prijs = {};
    shaniWaar.kort = 1;
    try { for (const r of [1, 3, 4, 6, 7, 9, 18]){ pvp = { coop: { ronde: r } }; prijs[r] = mpcWinkelPrijs(q); }
          pvp = { coop: { ronde: 18 } }; prijs.beter = mpcWinkelPrijs(beter);
          const tg = MPC_WINKEL.find(x => x.k === 'tgZwart'); prijs.tg = [1, 6, 7, 18].map(r => { pvp = { coop: { ronde: r } }; return mpcWinkelPrijs(tg); }).join();
          prijs.beters = [1, 6, 7, 18].map(r => { pvp = { coop: { ronde: r } }; return mpcWinkelPrijs(beter); }).join();
          shaniWaar.kort = 0.8; pvp = { coop: { ronde: 3 } }; prijs.geluk3 = mpcWinkelPrijs(q); pvp = { coop: { ronde: 9 } }; prijs.geluk9 = mpcWinkelPrijs(q); pvp = { coop: { ronde: 9 } }; prijs.gelukBeter = mpcWinkelPrijs(beter);
    } finally { pvp = oud; shaniWaar.kort = 1; }
    // geluk: over veel bezoeken met de Grand Gourd een op de vier met korting
    kivZakken.shaniWaar = null; kivZakken.shaniGeluk = null; let met = 0, kort = 0;
    for (let i = 0; i < 60; i++){ shaniBezoek(); if (shaniWaar.voorraad.includes('kalVol')){ met++; if (shaniWaar.kort < 1) kort++; } }
    kivZakken.shaniWaar = null; kivZakken.shaniGeluk = null; shaniWaar.kort = 1;
    return { prijs, met, kort };
  });
  kijk('Grand Gourd: 25 t/m ronde 3, 35 t/m ronde 6, dan 4 per ronde',
    g.prijs[1] === 25 && g.prijs[3] === 25 && g.prijs[4] === 35 && g.prijs[6] === 35 && g.prijs[7] === 39 && g.prijs[9] === 47 && g.prijs[18] === 83 && g.prijs.beter === 24, g);
  kijk('Better Gourd 12 en tegengif 8 t/m ronde 6, dan 1 per ronde', g.prijs.beters === '12,12,13,24' && g.prijs.tg === '8,8,9,20', g);
  kijk('geluk: 20% korting op de Grand Gourd, niet op de rest', g.prijs.geluk3 === 20 && g.prijs.geluk9 === 38 && g.prijs.gelukBeter === 15, g);
  kijk('Grand Gourd in 60 bezoeken 20 keer, waarvan 5 met korting', g.met === 20 && g.kort === 5, g);
  const k = await page.evaluate(() => {
    shaniWaar.mijnUI = true; shaniBezoek();
    const solo = MPC_WINKEL.filter(q => q.shani).map(q => q.k); WK_SOLO_WAAR.push(...solo);   // de sandbox is geen Co-op: de solowinkel kent haar spullen niet
    const [a, b] = shaniWaar.voorraad, qa = MPC_WINKEL.find(q => q.k === a), qb = MPC_WINKEL.find(q => q.k === b);
    const ander = MPC_WINKEL.find(q => q.shani && !shaniWaar.voorraad.includes(q.k));
    const r = { zichtbaar: [wkkZichtbaar(qa), wkkZichtbaar(qb), wkkZichtbaar(ander)], voor: shaniNiet(qa) };
    shaniWaar.koop = true; shaniWegUit(a);                 // zoals mpcWinkelKoop na een koop
    r.weg = wkkZichtbaar(qa); r.tweede = shaniNiet(qb);
    shaniBezoek(true); const kal = MPC_WINKEL.find(q => q.k === 'kalebas');
    r.kalebas = wkkZichtbaar(kal) && shaniWaar.voorraad.length === 3;
    shaniWaar.koop = true; r.kalebasMagNa = shaniNiet(kal);   // de kalebas telt niet mee voor de ene koop
    shaniWegUit('kalebas'); r.kalebasWeg = !wkkZichtbaar(kal) && shaniNiet(kal) === 'Someone was quicker. It is gone.';
    shaniBezoek(false); r.zonderKalebas = !shaniWaar.voorraad.includes('kalebas');
    shaniBezoek(); r.nieuweRonde = shaniWaar.koop;
    shaniWaar.mijnUI = false; WK_SOLO_WAAR.splice(WK_SOLO_WAAR.length - solo.length);
    return r;
  });
  kijk('alleen de twee in de voorraad te zien', k.zichtbaar[0] && k.zichtbaar[1] && !k.zichtbaar[2], k);
  kijk('na een koop is hij weg en mag de tweede niet', !k.weg && k.tweede === 'Shani sells you one thing a round.' && k.nieuweRonde === false, k);
  kijk('zonder Duka een kalebas erbij, een keer, buiten de ene koop', k.kalebas && k.kalebasMagNa === null && k.kalebasWeg && k.zonderKalebas, k);
  console.log(fouten.size ? [...fouten].join('\n') : 'geen fouten in de console');
  console.log(goed && !fouten.size ? 'ALLES GOED' : 'ER IS IETS MIS');
  await browser.close(); srv.close();
});
