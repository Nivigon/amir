// De vuurspuwer (Mwenge 10) in City Survival, met de echte lobby en de echte toetsen: de knop Torch voor iedereen, in Survival
// en de Co-op episodes en niet in het Duel, zijn outfits, de kit in het spel, een ton, de winkel, Ketemba Clay, doodgaan en geen highscore.
// node tools/vuurcity_test.js [map voor de afdrukken] [kaart, standaard raid] [deel]      Exitcode 1 bij een misser
// deel: kit, soorten, hoogte, stoot of rondes (de lobby zit in elk deel), hooguit twee tegelijk (geheugen); zonder deel alles
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), shots = process.argv[2] || null, KAART = process.argv[3] || 'raid', DEEL = process.argv[4] || 'alles';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.css': 'text/css' };
let mis = 0; const meld = (ok, t) => { if (!ok) mis++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => {
  const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  if (shots) fs.mkdirSync(shots, { recursive: true });
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1280, height: 720 } }), url = 'http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html';
  page.on('pageerror', e => meld(false, 'fout in de pagina: ' + e.message));
  page.on('response', r => { if (r.status() === 404) meld(false, '404 ' + r.url()); });
  await page.route(u => !u.href.startsWith('http://127.0.0.1'), r => r.abort());   // nooit een regel naar de echte testlog
  const foto = n => shots ? page.screenshot({ path: path.join(shots, n + '.png') }) : null;
  const ziet = () => page.evaluate(() => getComputedStyle(document.getElementById('mpwpvuur')).display !== 'none');
  const open = async rol => {
    await page.goto(url); await page.waitForFunction(() => typeof mpSoloOpen === 'function');
    await page.evaluate(rol => { tlogZet(TLOG.rolKey, rol); if (rol === 'tester') tlogZet(TLOG.naamKey, 'proef'); }, rol);
    await page.reload(); await page.waitForFunction(() => typeof mpSoloOpen === 'function'); await page.waitForTimeout(1200);
    await page.evaluate(() => mpSoloOpen()); await page.waitForTimeout(400);
  };
  // ---- de lobby ----
  await open('tester'); await page.evaluate(() => mpWijzig(() => { pvp.inst.modus = 'coop'; }));
  meld(await ziet() && !await page.evaluate(() => mpVuur()), 'ook een tester ziet Torch, en begint met zijn gewone wapen');
  await open('designer'); await page.evaluate(() => mpWijzig(() => { pvp.inst.modus = 'coop'; }));
  meld(await ziet(), 'de designer ziet Torch'); await page.click('#mpwpvuur');
  await page.waitForFunction(() => va && va.klaar && vfKan('vlam'), null, { timeout: 60000 }); await page.waitForTimeout(400); await foto('lobby');
  meld(await page.evaluate(() => ['mpbrlinks', 'mpbrrechts'].every(i => getComputedStyle(document.getElementById(i)).display !== 'none') && ['mphuid', 'pprij'].every(i => getComputedStyle(document.getElementById(i)).display === 'none')), 'wel de pijltjes voor zijn outfit, geen huidtint of Wardrobe');
  // ---- de outfits (VUUR_OUTFIT): rondklikken, elk een andere kleur broek naast de lobby, bewaard, en apart van de stokken ----
  const broekPx = () => page.evaluate(() => { const c = document.getElementById('mpbrcv'); return [...c.getContext('2d').getImageData(Math.round(c.width * 0.5), Math.round(c.height * 0.72), 1, 1).data].join(); });
  const O = []; for (let i = 0; i < 8; i++){ await page.waitForTimeout(150); O.push([await page.textContent('#mpbrnaam'), await broekPx()]); await foto('lobby_' + (i + 1)); if (i < 7) await page.click('#mpbrrechts'); }
  console.log('     ' + JSON.stringify(O));
  meld(O[0][0] === 'Baobab Smoke' && new Set(O.map(o => o[0])).size === 7 && O[7][0] === O[0][0], 'zeven outfits, en dan weer de eerste');
  meld(new Set(O.map(o => o[1])).size >= 7, 'elke outfit heeft zijn eigen kleur in de lobby');
  for (let i = 0; i < 2; i++) await page.click('#mpbrrechts');
  await page.click('#mpwpstok'); const S1 = await page.textContent('#mpbrnaam'); await page.click('#mpwpvuur');
  meld(!O.some(o => o[0] === S1) && await page.textContent('#mpbrnaam') === 'White Blaze' && await page.evaluate(() => localStorage.getItem('amir.vuuroutfit') === 'vu4' && !/^vu/.test(localStorage.getItem('amir.mpvacht') || '')), 'de stokken houden hun eigen outfit, en Torch onthoudt White Blaze');
  await page.evaluate(() => localStorage.removeItem('amir.mpwapen'));
  meld(await page.evaluate(() => mpVuur() && mpWapenEigen() === 'speer'), 'gekozen, en het gewone wapen blijft bewaard');
  await page.evaluate(() => mpWijzig(() => { pvp.inst.modus = 'ep'; pvp.inst.kaart = MP_KAARTEN.ep[0].id; }));
  meld(await ziet() && await page.evaluate(() => mpVuur()), 'ook in de Co-op episode');
  await page.evaluate(() => mpWijzig(() => { pvp.inst.modus = 'duel'; }));
  meld(!await ziet() && await page.evaluate(() => !mpVuur() && pvp.wapen[0] === 'speer'), 'in het Duel: terug op de speer');
  await page.evaluate(k => mpWijzig(() => { pvp.inst.modus = 'coop'; pvp.inst.kaart = k; }), KAART);
  meld(await page.evaluate(() => mpVuur()), 'terug in Survival: weer de vuurspuwer');
  // ---- het spel ----
  await page.evaluate(() => mpStart());
  await page.waitForFunction(() => pvp && pvp.coop && running && !laadWacht && vuurAan(), null, { timeout: 120000 }); await page.waitForTimeout(1500);
  meld(await page.evaluate(() => vsAan() && vsPunten() && vsLading === 2 && vlNieuw() && !gkAan() && !spear && DSV.ooit), 'de kit van Mwenge 10, zonder grondklap en speer');
  meld(await page.evaluate(() => vaOutfitNu().id === 'vu4' && tlogInfo().outfit === 'White Blaze' && [...va.doek.keys()].every(k => k.startsWith('vu4|'))), 'in het spel in White Blaze, ook in de testlog');
  if (DEEL === 'alles' || DEEL === 'kit'){
  const G = await page.evaluate(async () => {
    const raf = () => new Promise(requestAnimationFrame), d = (t, key) => window.dispatchEvent(new KeyboardEvent(t, { key, bubbles: true })), A = islotA(), u = {};
    const tot = async (f, s = 6) => { const t = vsKlok; while (!f() && vsKlok - t < s) await raf(); return !!f(); }, wacht = async s => { const t = vsKlok; while (vsKlok - t < s) await raf(); };
    const tik = async () => { d('keydown', 'f'); await raf(); d('keyup', 'f'); }, rust = () => tot(() => !vsVast() && onGround && !jump && !rol);
    const leeg = () => { for (const q of MPC_LIJSTEN) q.l().length = 0; }, C = pvp.coop;
    C.fase = 'wacht'; C.klok = 1e9; leeg();
    const zet = (hp, ver = 0.75) => { leeg(); sbSpawn('bandiet', 1, playerX() - ver * A); const o = bandieten[0]; o.x = playerX() - ver * A; o.base = ph; o.hp = o.maxHp = hp; o.rust = 99; o.mpSoort = 'bandiet'; return o; };
    facing = -1; invuln = 999;
    let o = zet(9); await rust(); await tik(); await tot(() => o.hp < 9); u.tik = 9 - o.hp;
    await tik(); await tot(() => o.hp < 8.25); u.klap = +(8.25 - o.hp).toFixed(2); await rust(); await wacht(1);
    islotKleiT = 60; o = zet(9); await tik(); await tot(() => o.hp < 9); u.klei = 9 - o.hp; islotKleiT = 0; await rust(); await wacht(1);
    vsLading = 1; o = zet(9, 1.5); d('keydown', 'f'); await tot(() => vsLaad && vsLaad.vol); d('keyup', 'f'); await tot(() => o.hp < 9); u.vuur = 9 - o.hp; await rust();
    d('keydown', 'c'); await raf(); d('keyup', 'c'); u.slok = await tot(() => vsLading >= 1) && vsDrinkKoel > 19; vsDrinkKoel = 0;
    leeg(); vsLading = 1; d('keydown', 'ArrowUp'); await raf(); d('keyup', 'ArrowUp'); await tot(() => !onGround && jump && jump.phase === 'air'); await tik(); u.kool = await tot(() => vsKool.length > 0 && vsKool.some(p => p.t >= 0)); await rust();
    facing = -1; const k0 = C.kills, g0 = C.goud; o = zet(0.4); await wacht(0.3); await tik(); await tot(() => C.kills > k0); u.kill = C.kills - k0; u.goud = C.goud > g0; u.mij = o.mkP === 0; await rust(); await wacht(1);
    const t = mpcTonZet({ id: 9999, ...mpcKaart().tonplek.find(p => !p.dak && !p.zwever && p.x != null) });
    { leeg(); world = t.x + 0.6 * A; ph = tonBodem(t); facing = -1; await wacht(0.3); for (let i = 0; i < 5 && !t.weg; i++){ await rust(); world = t.x + 0.6 * A; facing = -1; await tik(); await tot(() => vsKlap, 1); await rust(); } u.ton = t.weg; }
    u.waar = MPC_WINKEL.filter(mpcWinkelVoorMij).map(q => q.k); u.bijl = buitStokMij() || buitStokIemand();
    return u;
  });
  console.log('     ' + JSON.stringify(G));
  meld(G.tik === 0.75 && G.klap === 1.75, 'de tik doet 0,75 en de klap 1,75'); meld(G.klei === 1.5, 'Ketemba Clay verdubbelt zijn klap');
  meld(G.vuur === 1 && G.slok && G.kool, 'klein vuur spuwen (1 schade), drinken en de terugsprong met verkoolde grond');
  meld(G.kill === 1 && G.goud && G.mij, 'een kill telt en geeft goud'); meld(G.ton === true, 'de fakkel breekt een ton');
  meld(['kalebas', 'leven', 'amulet', 'bones'].every(k => G.waar.includes(k)) && !['speer', 'hout', 'klauw', 'gk', 'gif', 'pathfinder'].some(k => G.waar.includes(k)) && !G.bijl, 'de winkel zonder wapenkaarten, en geen bijl uit een kist');
  await foto('spel');
  }
  if (DEEL === 'alles' || DEEL === 'soorten'){
  // ---- elke soort uit de lobby: gaat hij dood aan de fakkel en het vuur, en telt dat als kill ----
  const V = await page.evaluate(async () => {
    const raf = () => new Promise(requestAnimationFrame), d = (t, key) => window.dispatchEvent(new KeyboardEvent(t, { key, bubbles: true })), A = islotA(), C = pvp.coop, uit = {};
    for (const q of MP_SOORTEN){
      if (q.k === 'reinier') continue;
      for (const l of MPC_LIJSTEN) l.l().length = 0; vsReset(); C.fase = 'wacht'; C.klok = 1e9; pvpPlaats(); facing = -1;
      let o; try { o = [].concat(mpcMaak({ k: q.k, hard: false }, playerX() - 0.7 * A, -1, ph))[0]; mpcNaMaak(o, { k: q.k, hard: false }, null); } catch (e){ uit[q.k] = 'spawn: ' + e.message; continue; }
      const k0 = C.kills, t0 = vsKlok, n = 1; let i = 0; await raf();
      while (C.kills - k0 < n && vsKlok - t0 < 20){
        invuln = 9; lives = 3; await raf();
        if (!vsVast() && onGround && i-- <= 0){ world = o.x + 0.7 * A; ph = vloerBij(world, (o.base || 0) + 5); facing = -1; d('keydown', 'f'); await raf(); d('keyup', 'f'); i = 4; }
      }
      uit[q.k] = C.kills - k0 >= n ? +(vsKlok - t0).toFixed(1) : 'leeft nog: ' + o.hp;
    }
    return uit;
  });
  console.log('     ' + JSON.stringify(V)); meld(Object.values(V).every(x => typeof x === 'number'), 'elke soort gaat dood aan de fakkel (seconden)');
  const J = await page.evaluate(async () => {      // een spion: vermomd gaat de fakkel door hem heen, onthuld gaat hij dood
    const raf = () => new Promise(requestAnimationFrame), A = islotA(), slag = async () => { vsReset(); facing = -1; vsKlapStart('zwaar'); while (vsKlap){ invuln = 9; await raf(); } };
    for (const l of MPC_LIJSTEN) l.l().length = 0; pvpPlaats();
    const echt = jasRaakbaar, m = makeJasusi(playerX() - 0.7 * A, -1, false); m.base = ph; m.mpSoort = 'jasusi'; jasusis.push(m);
    jasRaakbaar = () => false; m.x = playerX() - 0.7 * A; await slag(); const vermomd = m.hp > 0 && !m.knock;
    jasRaakbaar = () => true; for (let i = 0; i < 4 && m.hp > 0; i++){ m.x = playerX() - 0.7 * A; await slag(); } jasRaakbaar = echt;
    return { vermomd, dood: m.hp <= 0 };
  });
  meld(J.vermomd && J.dood, 'een spion: vermomd gaat de fakkel erdoorheen, onthuld gaat hij dood');
  }
  if (DEEL === 'alles' || DEEL === 'hoogte'){
  // ---- een tik: het kleine spul is in een keer dood (de hyena niet), en hij raakt wie een trede hoger of lager staat ----
  const H = await page.evaluate(async () => {
    const raf = () => new Promise(requestAnimationFrame), A = islotA(), C = pvp.coop, uit = { soort: {}, trede: {} };
    C.fase = 'wacht'; C.klok = 1e9;
    const tik = async (o, h) => { const hp0 = o.hp; vsReset(); facing = -1; vsKlapStart('zwaar'); while (vsKlap && vsKlap.t < vsKlap.K.uit && o.hp === hp0 && mpcLeeft(o)){ invuln = 9; o.x = playerX() - 0.7 * A; o.base = ph + h * CHAR_H; await raf(); } const r = !mpcLeeft(o) ? 'dood' : +(hp0 - o.hp).toFixed(2); vsKlap = null; return r; };
    const leeg = () => { for (const l of MPC_LIJSTEN) l.l().length = 0; };
    for (const [n, sp] of [['groen', { k: 'slang' }], ['zwart', { k: 'slang', hard: true, vorm: 'zwart' }], ['knock', { k: 'slang', hard: true, vorm: 'knock' }], ['fosfor', { k: 'slang', hard: true, vorm: 'fosfor' }], ['scorp', { k: 'scorp' }], ['hyena', { k: 'hyena' }]]){
      leeg(); const L = [].concat(mpcMaak(sp, playerX() - 0.7 * A, -1, ph)), o = L[0]; mpcNaMaak(L, sp, null); for (const q of L.slice(1)) q.x -= 9 * A;
      if (n === 'scorp'){ o.hp = o.maxHp = 1; o.hpBalk = true; }   // met een health-balk telde de halve schade van de tik
      uit.soort[n] = await tik(o, 0);
    }
    for (const h of [-1.2, -0.9, -0.7, 0, 0.7, 0.85, 1.1]){ leeg(); sbSpawn('bandiet', 1, playerX() - 0.7 * A); const o = bandieten[0]; o.hp = o.maxHp = 9; o.rust = 99; o.mpSoort = 'bandiet'; uit.trede[h] = await tik(o, h); }
    leeg(); return uit;
  });
  console.log('     ' + JSON.stringify(H));
  meld(['groen', 'zwart', 'knock', 'fosfor', 'scorp'].every(k => H.soort[k] === 'dood') && H.soort.hyena === 0.75, 'een tik doodt slangen en schorpioenen, de hyena niet');
  meld([-0.9, -0.7, 0, 0.7, 0.85].every(h => H.trede[h] === 0.75) && !H.trede[-1.2] && !H.trede[1.1], 'de fakkel raakt een bandiet een trede hoger of lager');
  }
  if (DEEL === 'alles' || DEEL === 'stoot'){
  // ---- de schouderstoot: met de echte toetsen, op elke soort: gestund en geen schade, en daarna weer los. Een vermomde spion merkt er niets van ----
  const Z = await page.evaluate(async () => {
    const raf = () => new Promise(requestAnimationFrame), d = (t, key) => window.dispatchEvent(new KeyboardEvent(t, { key, bubbles: true })), A = islotA(), C = pvp.coop, uit = {};
    const wacht = async s => { const t = vsKlok; while (vsKlok - t < s){ invuln = 9; await raf(); } };
    const stoot = async () => { d('keydown', 'ArrowDown'); await wacht(0.1); d('keydown', 'ArrowLeft'); await raf(); d('keydown', 'f'); await raf(); d('keyup', 'f'); const aan = !!vsStoot; d('keyup', 'ArrowLeft'); d('keyup', 'ArrowDown'); return aan; };
    const plek = () => { for (const l of MPC_LIJSTEN) l.l().length = 0; vsReset(); C.fase = 'wacht'; C.klok = 1e9; pvpPlaats(); facing = -1; };
    for (const q of MP_SOORTEN){
      if (q.k === 'reinier') continue;
      plek(); await wacht(0.2); const o = [].concat(mpcMaak({ k: q.k, hard: false }, playerX() - 0.9 * A, -1, ph))[0]; mpcNaMaak(o, { k: q.k, hard: false }, null); o.x = playerX() - (q.k === 'hyena' ? 0.5 : 0.9) * A;   // de hyena deinst terug terwijl hij dreigt
      const h = o.hp, aan = await stoot(); let raak = false; const t = vsKlok; while (vsKlok - t < 1.2 && !raak){ invuln = 9; await raf(); raak = o.stokStun > 0; }
      await wacht(2.4); uit[q.k] = [aan, raak, h - o.hp, o.stokStun > 0];
    }
    plek(); await wacht(0.2); const echt = jasRaakbaar, m = makeJasusi(playerX() - 0.9 * A, -1, false); m.base = ph; m.mpSoort = 'jasusi'; jasusis.push(m); jasRaakbaar = () => false;
    const aan = await stoot(); await wacht(1); uit.vermomd = [aan, m.stokStun > 0]; jasRaakbaar = echt; plek();
    return uit;
  });
  console.log('     ' + JSON.stringify(Z)); { const { vermomd, ...S } = Z;
    meld(Object.values(S).every(x => JSON.stringify(x) === '[true,true,0,false]'), 'de schouderstoot stunt elke soort, zonder schade, en het gaat over'); meld(vermomd[0] && !vermomd[1], 'de schouderstoot laat een vermomde spion met rust'); }
  }
  if (DEEL === 'alles' || DEEL === 'rondes'){
  // ---- echte rondes: de vijanden uit de lobby, en een simpele speler die op de dichtstbijzijnde af loopt en slaat ----
  const R = await page.evaluate(async () => {
    const raf = () => new Promise(requestAnimationFrame), d = (t, key) => window.dispatchEvent(new KeyboardEvent(t, { key, bubbles: true })), C = pvp.coop, A = islotA(), k0 = C.kills, soorten = {};
    for (const q of MPC_LIJSTEN) q.l().length = 0;
    pvpPlaats(); ph = vloerBij(playerX(), 9999) > 0 ? ph : 0; C.fase = 'wacht'; C.klok = 0.5; const t0 = performance.now(), n0 = C.ronde; let F = 0, weg = null, n = 0;
    while (performance.now() - t0 < 75000 && C.ronde < 3){
      invuln = 9; lives = Math.max(lives, 3); await raf(); n++;
      const v = islotVijanden().filter(([, o]) => Math.abs((o.base || 0) - ph) < CHAR_H).sort((a, b) => Math.abs(a[1].x - playerX()) - Math.abs(b[1].x - playerX()))[0];
      for (const [k] of islotVijanden()) soorten[k] = 1;
      const kant = v ? v[1].x < playerX() ? 'ArrowLeft' : 'ArrowRight' : null, dicht = v && Math.abs(v[1].x - playerX()) < 0.8 * A;
      const wil = kant && !dicht ? kant : null; if (weg !== wil){ if (weg) d('keyup', weg); if (wil) d('keydown', wil); weg = wil; }
      if (dicht && !vsVast()){ facing = kant === 'ArrowLeft' ? -1 : 1; if (F <= 0){ d('keydown', 'f'); await raf(); d('keyup', 'f'); F = 6; } } F--;
    }
    if (weg) d('keyup', weg);
    return { kills: C.kills - k0, ronde: C.ronde, van: n0, fase: C.fase, soorten: Object.keys(soorten), fps: Math.round(n * 1000 / (performance.now() - t0)) };
  });
  console.log('     ' + JSON.stringify(R)); meld(R.kills >= 1 && R.ronde >= 2, 'echte rondes lopen door: vijanden dood en de volgende ronde begint'); await foto('ronde');
  // ---- dood ----
  await page.evaluate(() => { localStorage.removeItem(mpcEindSleutel()); pvp.coop.score = 5000; godMode = false; invuln = 0; hurt = 0; lives = 1; hurtPlayer(true); });
  await page.waitForFunction(() => document.getElementById('mpeind').classList.contains('on'), null, { timeout: 60000 }); await page.waitForTimeout(500); await foto('einde');
  const E = await page.evaluate(() => ({ best: localStorage.getItem(mpcEindSleutel()), tekst: document.getElementById('mpeind').textContent, team: tlogCoop().team }));
  meld(!E.best && E.team === '' && /do not count/.test(E.tekst), 'game over zonder highscore');
  await page.evaluate(() => mpCoopOpnieuw()); await page.waitForFunction(() => pvp.coop.fase !== 'uit' && running && !laadWacht && !dead && vuurAan(), null, { timeout: 60000 });
  meld(await page.evaluate(() => vsPunten()), 'opnieuw spelen: nog steeds de vuurspuwer');
  await page.evaluate(() => mpNaarLobby(true)); await page.waitForTimeout(500);
  await page.click('#mpwpstok'); meld(await page.evaluate(() => !mpVuur() && mpStokken() && !document.getElementById('start').classList.contains('vuur')), 'in de lobby terug naar Sticks');
  await page.evaluate(() => mpStart()); await page.waitForFunction(() => pvp && pvp.coop && running && !laadWacht, null, { timeout: 120000 });
  meld(await page.evaluate(() => !vsAan() && stokAan() && gkAan()), 'met de stokken is er niets veranderd');
  }
  await browser.close(); srv.close(); console.log(mis ? mis + ' misser(s)' : 'alles goed'); process.exit(mis ? 1 : 0);
});
