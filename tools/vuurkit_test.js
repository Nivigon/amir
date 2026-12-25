// Proefrit voor de kit "ontwerp" van de vuurspuwer (VS) in de sandbox: verkolen, terugrollen, de versterkte klap, de zware
// fakkel en de fontein, met de echte toetsen. Wacht op de toestand van het spel en niet op de klok, dus ook goed op een trage
// computer. node tools/vuurkit_test.js [map voor de afdrukken]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), shots = process.argv[2] || null;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => {
  fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])), (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const browser = await chromium.launch(), fouten = new Set(); let mis = 0, n = 0;
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage(), K = page.keyboard;
  page.on('pageerror', e => fouten.add('fout: ' + e.message));
  page.on('response', r => { if (r.status() >= 400 && r.url().includes('127.0.0.1')) fouten.add(r.status() + ' ' + r.url()); });
  await page.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
  await page.waitForFunction(() => typeof startSandbox === 'function'); await page.waitForTimeout(1500);
  await page.evaluate(() => startSandbox());
  await page.waitForFunction(() => !laadWacht && running, null, { timeout: 120000 }); await page.waitForTimeout(1000);
  await page.evaluate(() => { document.getElementById('sbvuur').click(); document.getElementById('sbvuurkit').click(); sandboxEl.style.display = 'none'; });
  await page.waitForFunction(() => ['blok', 'stapslag', 'draaislag', 'springen', 'slag'].every(s => stokBank[s].every(imgReady))); await page.waitForTimeout(400);
  // wacht tot iets waar is (in het spel gekeken, elk beeld) en maak daar een afdruk van
  const tot = async (naam, voorw) => {
    const r = await page.evaluate(([v, foto]) => new Promise(ok => { const f = new Function('return (' + v + ')'), t0 = performance.now();
      const kijk = () => { const raak = f(); if (raak || performance.now() - t0 > 15000) ok([!!raak, foto ? cv.toDataURL('image/jpeg', 0.85) : null]); else requestAnimationFrame(kijk); }; kijk(); }), [voorw, !!shots]);
    if (shots){ fs.mkdirSync(shots, { recursive: true }); fs.writeFileSync(path.join(shots, String(n++).padStart(2, '0') + '_' + naam + '.jpg'), Buffer.from(r[1].split(',')[1], 'base64')); }
    if (!r[0]){ mis++; console.log('MIS (nooit gebeurd)  ' + naam); }
    return r[0];
  };
  const eis = (naam, ok, wat) => { if (!ok) mis++; console.log((ok ? 'goed ' : 'MIS  ') + naam.padEnd(16) + JSON.stringify(wat)); };
  // schoon veld met stilstaande vijanden op deze afstanden (in Amir, plus is voor hem)
  const zet = (lijst, mond = 5, soort = 'bandiet') => page.evaluate(([lijst, mond, soort]) => {
    for (const q of MPC_LIJSTEN) q.l().length = 0;
    vsReset(); vsMond = mond; world = 0; facing = -1; invuln = 0; atkCooldown = 0; hits = 0; rolKoel = 0; vsVuur.length = 0;
    window.d = [];
    for (const v of lijst){ const voor = new Set(islotVijanden().map(q => q[1])); sbSpawn(soort, -1, -v * islotA()); const o = islotVijanden().map(q => q[1]).find(q => !voor.has(q)); o.x = -v * islotA(); o.hp = o.maxHp = 5; o.rust = 99; d.push(o); }
  }, [lijst, mond, soort]);
  const stand = () => page.evaluate(() => ({ mond: +vsMond.toFixed(2), hp: d.map(o => +o.hp.toFixed(2)), waar: d.map(o => +(-o.x / islotA()).toFixed(2)), amir: +(-world / islotA()).toFixed(2), brandt: vsBrandt.length, muren: vsMuren.length }));
  const rust = () => tot('rust', '!vsVast() && !rol && onGround && !jump && hurt <= 0');

  // 1. de zware fakkel
  await zet([-0.8]); await page.evaluate(() => { facing = 1; });   // naar rechts: links ligt een kei waar een vijand niet over schuift
  await K.press('f', { delay: 30 }); await tot('fakkel_op', 'vsKlap && vsKlap.t > 0.2'); await tot('fakkel_raak', 'd[0].hp < 5'); await rust(); await page.waitForTimeout(500);
  let s = await stand(); eis('zware fakkel', s.hp[0] === 4.25 && s.amir - s.waar[0] > 1 && s.brandt === 0 && s.mond > 4.9, s);
  // 2. de backjump verkoolt de grond, geen muur
  await zet([1.3]); await K.press('ArrowUp'); await tot('in_de_lucht', '!onGround && jump && jump.phase === "air"'); await K.press('f');
  await tot('wegspringen', 'vsTerug && vsTerug.t > 0.12'); await tot('verkoold', 'vsKool.filter(p => p.t > 0.3).length > 6 && onGround'); 
  s = await stand(); const traag = await page.evaluate(() => { const p = vsKool[4]; return [mobTraagK({ x: p.x, base: p.h }), mobTraagK({ x: p.x + 9999, base: 0 })]; });
  eis('verkolen', s.muren === 0 && traag[0] === 0.5 && traag[1] === 1 && s.brandt === 1 && s.hp[0] < 5, { ...s, traag });
  // zonder nabranden: in het vuur gaat er leven af, eruit niet meer
  // na 0,6 s eruit: de tikken vallen op 0,3 en 1,0 s, en het vuur telt nog 0,15 s na
  s = await page.evaluate(async () => { const raf = () => new Promise(requestAnimationFrame), wacht = async t => { const t0 = vsKlok; while (vsKlok - t0 < t) await raf(); }; const p = vsKool[4], o = d[0]; const h0 = o.hp; for (let t0 = vsKlok; vsKlok - t0 < 0.6;){ o.x = p.x; await raf(); } const h1 = o.hp; o.x = p.x - 5 * islotA(); await wacht(0.3); const h2 = o.hp, b = vsBrandt.length; await wacht(1); return { h0, h1, h2, h3: o.hp, b }; });
  eis('uit het vuur', s.h1 < s.h0 && s.h3 === s.h1 && s.b === 0, s);
  // 3. terugrollen door dat vuur en dan F: de versterkte klap, rondom
  await rust(); await page.evaluate(() => { rolKoel = 0; for (const o of d) o.x = 99999; });
  await K.press('v', { delay: 30 }); const gel = await tot('terugrollen', 'vsGloed > 0');
  await tot('geladen', '!rol'); s = await stand(); eis('geladen', gel, s);
  await page.evaluate(() => { for (const o of d) MPC_LIJSTEN.forEach(q => { const i = q.l().indexOf(o); if (i >= 0) q.l().splice(i, 1); }); vsBrandt.length = 0; vsKool.length = 0; d = [];
    for (const v of [1.2, -1.2, 2.6]){ const voor = new Set(islotVijanden().map(q => q[1])), x = playerX() + facing * v * islotA(); sbSpawn('bandiet', -1, x); const o = islotVijanden().map(q => q[1]).find(q => !voor.has(q)); o.x = x; o.hp = o.maxHp = 5; o.rust = 99; d.push(o); } invuln = 9; });
  await K.press('f', { delay: 30 }); await tot('klap_a', 'vsKlap && vsKlap.t > 0.13'); await tot('klap_b', 'vsKlap && vsKlap.t > 0.24'); await tot('klap_c', '!vsKlap');
  s = await stand(); eis('klap rondom', s.hp[0] < 4 && s.hp[1] < 4 && s.hp[2] > 4 && await page.evaluate(() => vsGloed) === 0, s);
  // 4. de fontein: vlak bij hem veilig, op middenafstand raak naar beide kanten
  await zet([0.6, 1.8, -1.8, 3.6]); await page.evaluate(() => { invuln = 9; }); await K.down('c'); await K.press('f', { delay: 30 });
  await tot('slok', 'vsFontein && vsFontein.t > 0.3'); await tot('zuil', 'vsFontein && vsFontein.klank && vsFontein.t > 0.75'); await tot('regen', 'vsRegen && vsRegen.t > 0.25');
  const direct = await page.evaluate(() => d.map(o => o.hp)); await K.up('c'); await rust(); eis('fontein', direct[0] === 5 && direct[1] <= 4 && direct[2] <= 4 && direct[3] === 5, direct);
  await zet([], 1); await K.down('c'); await K.press('f', { delay: 30 }); eis('fontein te leeg', await page.evaluate(() => !vsFontein), await stand()); await K.up('c');
  // een treffer tijdens de slok breekt hem af, en de drank blijft
  await zet([]); await K.down('c'); await K.press('f', { delay: 30 }); await tot('slok2', 'vsFontein && vsFontein.t > 0.2'); await page.evaluate(() => { hurt = 0.4; }); await tot('afgebroken', '!vsFontein'); await K.up('c'); s = await stand(); eis('onderbroken', s.mond === 5, s);
  // 5. vanzelf bijvullen, ook met een vijand dichtbij: eerst langzaam, dan snel
  await rust(); await zet([2], 0); await page.evaluate(() => { invuln = 99; vsStap(1); window.a = vsMond; vsStilT = 5; vsStap(1); window.b = vsMond - a; }); s = await page.evaluate(() => [a, b]); eis('bijvullen', Math.abs(s[0] - 1 / 12) < 0.05 && Math.abs(s[1] - 1 / 3) < 0.05, s);
  // 6. kort en lang spuwen blijven; en elke soort vijand overleeft de code
  await zet([1.8]); await page.evaluate(() => { invuln = 9; }); await K.down('f'); await tot('laden', 'vsLaad && vsLaad.t > 0.3'); await K.up('f'); await tot('spuwen', 'd[0].hp < 5'); await rust();
  // de spuw raakt alleen de voorste: kort 0,75, vol 2; de rest houdt alles (de vlammen springen alleen over op wie er vlak bij staat)
  for (const [naam, laad, verwacht] of [['kort', 0.3, 4.25], ['vol', 0.9, 3]]){
    await rust(); await zet([1.4, 2.1, 2.9]); await page.evaluate(() => { invuln = 9; vsBrandt.length = 0; }); await K.down('f'); await page.waitForFunction(t => vsLaad && vsLaad.t > t, laad); await K.up('f');
    await tot('voorste_' + naam, 'd[0].hp < 5'); const hp = await page.evaluate(() => d.map(o => o.hp)); await rust(); const na = await page.evaluate(() => d.slice(1).map(o => o.hp));
    eis('voorste ' + naam, hp[0] === verwacht && na.every(h => h === 5), { hp, na });
  }
  for (const soort of ['scorp', 'hyena1', 'kooiman', 'zweepman', 'kruisboogbandiet', 'schildman']){
    const r = await (async () => { await zet([0.8, 1.8], 5, soort); return page.evaluate(() => { vsKoolZet(-1, 0); for (const k of ['zwaar', 'sterk']){ vsKlapStart(k); for (let i = 0; i < 45; i++) vsStap(1 / 60); } vsFonteinStart(); vsMond = 5; if (!vsFontein) vsFonteinStart(); for (let i = 0; i < 130; i++) vsStap(1 / 60); return d.map(o => +(o.hp || 0).toFixed(2)); }); })();
    await page.waitForTimeout(200); console.log('     ' + soort.padEnd(18) + JSON.stringify(r));
  }
  // 7. terug naar de proef: de muur is er weer
  await page.evaluate(() => { document.getElementById('sbvuurkit').click(); }); await rust(); await zet([1.0], 5);
  const elf = await page.evaluate(async () => {     // de derde stand: Mwenge 11, met de drie upgrades als losse knoppen
    const raf = () => new Promise(requestAnimationFrame), k = (t, key) => window.dispatchEvent(new KeyboardEvent(t, { key, bubbles: true })), tot = async f => { const t = vsKlok; while (!f() && vsKlok - t < 5) await raf(); return !!f(); };
    const uit = [sbVuurKit, vsPunten(), vsStootN, vsUp('momentum'), vsUp('bowling'), vsUp('harden')];
    for (const n of ['momentum', 'bowling', 'harden']){ document.getElementById('sbvuur' + n).click(); uit.push(vsUp(n)); } document.getElementById('sbvuurbowling').click(); uit.push(vsUp('bowling'));
    vsStootN = 1; vsStootKoel = 9; facing = -1; k('keydown', 'ArrowDown'); await raf(); await raf(); k('keydown', 'ArrowLeft'); await raf(); k('keydown', 'f'); await raf(); k('keyup', 'f'); await raf(); uit.push(!!vsStoot); k('keyup', 'ArrowLeft'); k('keyup', 'ArrowDown'); uit.push(await tot(() => vsHard > 0), BALK.find(b => b.id === 'vuurstoot').staat().tel); await tot(() => vsHard <= 0); return uit; });
  eis('mwenge11', JSON.stringify(elf) === '["schouders",true,2,false,false,false,true,true,true,false,true,true,0]', elf);
  const twaalf = await page.evaluate(() => {        // de vierde stand: Mwenge 12, met Mega en Momentum als losse knoppen, standaard aan
    document.getElementById('sbvuurkit').click(); const uit = [sbVuurKit, vsPunten(), vsSchouders(), vsMega(), vsVaartAan()], duw = [vsDuw()]; document.getElementById('sbvuurduw').click(); duw.push(vsDuw()); document.getElementById('sbvuurduw').click(); duw.push(vsDuw());
    document.getElementById('sbvuurmega').click(); uit.push(vsMega(), vsVaartAan()); document.getElementById('sbvuurvaart').click(); uit.push(vsVaartAan()); document.getElementById('sbvuurmega').click(); document.getElementById('sbvuurvaart').click(); uit.push(vsMega(), vsVaartAan());
    document.getElementById('sbvuurkit').click(); uit.push(sbVuurKit, vsMega()); document.getElementById('sbvuurmega').click(); uit.push(sbVuurKit, vsMega(), ...duw); return uit; });
  eis('mwenge12', JSON.stringify(twaalf) === '["scorched",true,false,true,true,false,true,false,true,true,"bash",false,"scorched",true,true,false,true]', twaalf);
  const dertien = await page.evaluate(() => {      // de vijfde stand: Mwenge 13, met de drie schouderupgrades als losse knoppen, standaard aan
    const kan = () => ['sterk', 'beide', 'vaart'].map(vsBashUp); document.getElementById('sbvuurkit').click(); const uit = [sbVuurKit, vsPunten(), ...kan(), vsStootN];
    for (const n of ['sterk', 'beide', 'vaart']) document.getElementById('sbvuur13' + n).click(); uit.push(...kan()); for (const n of ['sterk', 'beide', 'vaart']) document.getElementById('sbvuur13' + n).click(); uit.push(...kan()); return uit; });
  eis('mwenge13', JSON.stringify(dertien) === '["bash",true,true,true,true,2,false,false,false,true,true,true]', dertien);
  await page.evaluate(() => document.getElementById('sbvuurkit').click()); await rust(); await zet([]);
  await K.press('ArrowUp'); await tot('lucht2', '!onGround && jump && jump.phase === "air"'); await K.press('f'); await tot('muur', 'vsMuren.length === 1');
  const terug = await page.evaluate(() => [sbVuurKit, sbVuurFakkel, sbVuurFontein, vsKool.length]); eis('terug', terug[0] === 'proef' && terug[1] === 'snel' && !terug[2] && terug[3] === 0, terug);
  console.log(fouten.size ? [...fouten].join('\n') : 'geen fouten in de console'); console.log(mis ? mis + ' MIS' : 'alles goed');
  await browser.close(); srv.close(); process.exit(mis || fouten.size ? 1 : 0);
});
