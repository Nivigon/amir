// De vuurspuwer (de kit van Mwenge 13) in City Survival, met de echte lobby en de echte toetsen: de knop Torch voor iedereen, in Survival
// en de Co-op episodes en niet in het Duel, zijn outfits, de kit in het spel, een ton, de winkel, Ketemba Clay, doodgaan en geen highscore.
// node tools/vuurcity_test.js [map voor de afdrukken] [kaart, standaard raid] [deel]      Exitcode 1 bij een misser
// deel: kit, soorten, hoogte, stoot, winkel (de upgrades van de stoot en de Impundulu Seed), trap (het vuur op de opstapjes van Ishmul, altijd die kaart) of rondes (de lobby zit in elk deel), hooguit twee tegelijk (geheugen); zonder deel alles
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), shots = process.argv[2] || null, DEEL = process.argv[4] || 'alles', KAART = DEEL === 'trap' ? 'ishmul' : process.argv[3] || 'raid';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.css': 'text/css' };
let mis = 0; const meld = (ok, t) => { if (!ok) mis++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => {
  const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  if (shots) fs.mkdirSync(shots, { recursive: true });
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1280, height: 720 } }), url = 'http://127.0.0.1:' + srv.address().port + '/index.html';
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
  meld(await page.evaluate(() => ['mpbrlinks', 'mpbrrechts'].every(i => getComputedStyle(document.getElementById(i)).display !== 'none') && getComputedStyle(document.getElementById('mphuid')).display === 'none' && getComputedStyle(document.getElementById('pprij')).display !== 'none'), 'wel de pijltjes voor zijn outfit en de shop, geen huidtint');
  // ---- de outfits (VUUR_OUTFIT): rondklikken, elk een andere kleur broek naast de lobby, bewaard, en apart van de stokken ----
  const broekPx = () => page.evaluate(() => { const c = document.getElementById('mpbrcv'); return [...c.getContext('2d').getImageData(Math.round(c.width * 0.5), Math.round(c.height * 0.72), 1, 1).data].join(); });
  const O = []; for (let i = 0; i < 9; i++){ await page.waitForTimeout(150); O.push([await page.textContent('#mpbrnaam'), await broekPx()]); await foto('lobby_' + (i + 1)); if (i < 8) await page.click('#mpbrrechts'); }
  console.log('     ' + JSON.stringify(O));
  meld(O[0][0] === 'Baobab Smoke' && new Set(O.map(o => o[0])).size === 8 && O[8][0] === O[0][0], 'acht outfits, en dan weer de eerste');
  meld(new Set(O.map(o => o[1])).size >= 8, 'elke outfit heeft zijn eigen kleur in de lobby');
  for (let i = 0; i < 3; i++) await page.click('#mpbrrechts');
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
  meld(await page.evaluate(() => vsAan() && vsPunten() && vsBash() && vsLading === 2 && vlNieuw() && !gkAan() && !spear && !DSV.ooit), 'de kit van Mwenge 13, zonder grondklap en speer, en het potje telt mee');
  meld(await page.evaluate(() => vaOutfitNu().id === 'vu4' && tlogInfo().outfit === 'White Blaze' && [...va.doek.keys()].every(k => k.startsWith('vu4|'))), 'in het spel in White Blaze, ook in de testlog');
  if (DEEL === 'trap' || DEEL === 'alles' && KAART === 'ishmul'){
  // ---- het vuur van de backjump op een trap (OPSTAP): even breed als op de vlakke grond, elke plek op zijn eigen trede ----
  await page.evaluate(() => {
    const raf = () => new Promise(requestAnimationFrame), d = (t, key) => window.dispatchEvent(new KeyboardEvent(t, { key, bubbles: true })), A = islotA(), C = pvp.coop;
    const tot = async (f, s = 6) => { const t = performance.now(); while (!f() && performance.now() - t < s * 5000){ invuln = 9; lives = 3; await raf(); } return !!f(); };
    const leeg = () => { for (const q of MPC_LIJSTEN) q.l().length = 0; C.fase = 'wacht'; C.klok = 1e9; };
    const sta = async (x, kant) => { leeg(); await tot(() => !vsVast() && !rol && onGround); vsReset(); rolKoel = 0; world = x; ph = terrainH(x); facing = kant; for (let i = 0; i < 5; i++) await raf(); };
    const rond = v => +v.toFixed(2);
    // het vuur opgemeten: de breedte (van de plekken, de getekende vlammen en waar een vijand trager loopt), en wat niet op zijn trede ligt
    const meet = (x0, kant) => { const L = vsKool, S = L.filter(p => p.strook).map(p => [p.x + p.strook.dx - p.strook.b / 2, p.x + p.strook.dx + p.strook.b / 2, p.h]); let traag = 0;
      for (let e = -0.5; e < 4; e += 0.02){ const x = x0 + kant * e * A; if (mobTraagK({ x, base: terrainH(x) }) < 1) traag += 0.02; }
      let naast = 0, gat = 0; const l = Math.min(...S.map(q => q[0])), r = Math.max(...S.map(q => q[1]));
      for (const [a, b, h] of S) for (let x = a + 3; x < b - 3; x += 5) if (Math.abs(terrainH(x) - h) > 2) naast++;
      for (let x = l + 3; x < r - 3; x += 5) if (!S.some(q => x > q[0] - 2 && x < q[1] + 2 && Math.abs(terrainH(x) - q[2]) < 2)) gat++;
      return { breed: L.length ? rond((Math.max(...L.map(p => p.x)) - Math.min(...L.map(p => p.x))) / A) : 0, vlam: S.length ? rond((r - l) / A) : 0, traag: rond(traag), los: L.filter(p => Math.abs(p.h - terrainH(p.x)) > 2).length, naast, gat, h: [...new Set(L.map(p => Math.round(p.h)))] }; };
    const sprong = async (x, kant) => { await sta(x, kant); const x0 = playerX(); vsLading = vsPunMax(); d('keydown', 'ArrowUp'); await raf(); d('keyup', 'ArrowUp'); await tot(() => !onGround && jump && jump.phase === 'air'); facing = kant; d('keydown', 'f'); await raf(); d('keyup', 'f'); await tot(() => vsKool.length); await tot(() => vsKool.every(p => p.t > 0.25)); return x0; };
    const man = (soort, x) => { const sp = { k: soort, hard: false }, o = [].concat(mpcMaak(sp, x, 1, terrainH(x)))[0]; mpcNaMaak(o, sp, null); o.x = x; o.base = terrainH(x); o.hp = o.maxHp = 9; if ('rust' in o) o.rust = 99; o.mpRustTot = performance.now() + 1e6; return o; };
    window.T = { raf, d, A, C, tot, leeg, sta, rond, meet, sprong, man };
  });
  const T = {}; for (const [n, x, kant] of [['vlak', -3000, -1], ['af', -640, -1], ['op', -1000, 1], ['deels', -780, -1]]){
    T[n] = await page.evaluate(async ([x, kant]) => { const x0 = await window.T.sprong(x, kant); paused = true; return window.T.meet(x0, kant); }, [x, kant]); await foto('trap_' + n); await page.evaluate(() => { paused = false; });
  }
  Object.assign(T, await page.evaluate(async () => {
    const { raf, d, A, C, tot, sta, rond, meet, sprong, man } = window.T, u = {};
    // op elke trede een vijand in het vuur: hij brandt en is trager; ernaast niet
    { await sta(-640, -1); vsKoolZet(-1, ph); const L = [-700, -785, -865, -925, -1400].map(x => man('bandiet', x)), X = L.map(o => o.x), t0 = vsKlok;
      await tot(() => { L.forEach((o, i) => { o.x = X[i]; o.knock = 0; }); return vsKlok - t0 > 1.2; }); u.trager = L.map(o => mobTraagK({ x: o.x, base: o.base }) < 1); u.schade = L.map(o => o.hp < 9); u.treden = L.map(o => Math.round(terrainH(o.x))); }
    // de rol: van onder aan de trap door zijn eigen vuur omhoog, er helemaal doorheen, en dan staat de versterking klaar
    // elke rol verliest op een trap wat afstand (hij is sneller dan Amir een trede op glijdt), en meer als het beeld hapert: hier dus zonder glijden
    { const glijV = OPSTAP.v; OPSTAP.v = 1e6; const x0 = await sprong(-1000, 1); await tot(() => onGround && !vsVast()); const x1 = Math.max(...vsKool.map(p => p.x + p.R)), ver = vsRolVer(1); u.rolVer = rond((playerX() + ver - x1) / A); facing = 1; rolKoel = 0; u.rolVan = [Math.round(playerX()), Math.round(ph)]; u.rolt = await tot(() => { if (!rol){ facing = 1; d('keydown', 'v'); d('keyup', 'v'); } return !!rol; }, 2); if (!rol) u.rolNiet = [rolKoel, hurt, !!jump, onGround, fell, atkFrame, swFrame, swRecover, !!thr, glij, waterDepthAt(world, ph), vsRolWacht(), schijnLigt(), amirVast()]; u.rolGloed = await tot(() => vsGloed > 0, 2); await tot(() => !rol); OPSTAP.v = glijV; u.rolUit = rond((playerX() - x1) / A); u.rolH = Math.round(ph); }
    // de schouderstoot: onderaan de trap ziet hij het vuur dat bovenaan ligt
    { await sta(-940, 1); vsKoolZet(1, ph, { van: 1.3, tot: 3.3, duur: 6 }); const L = vsKool.map(p => (p.x - playerX()) / A), R = vsBashDuw([{ d: 0.5 }], 1)[0]; u.duw = [rond((R.nx - playerX()) / A), rond(Math.min(...L)), rond(Math.max(...L)), VS.bash.sterk.doel, Math.min(...vsKool.map(p => p.h)) - ph]; }
    // de kooiman op de middelste trede: zijn hete kooi laat hij los
    { await sta(-640, -1); vsKoolZet(-1, ph, { duur: 6.5 }); const o = man('kooiman', -785); o.slagen = 1; o.wakker = true; const x = o.x; u.kooi = await tot(() => { o.x = x; return !!o.kooiLos; }, 4); u.kooiH = Math.round(o.base); }
    // Co-op: wat er verstuurd wordt geeft bij een ander hetzelfde vuur
    { await sta(-640, -1); const echt = pvpZend, echtMij = mpCoopAan; let m = null; pvpZend = q => { if (q.t === 'vk') m = JSON.parse(JSON.stringify(q)); return echt(q); }; vsKoolZet(-1, ph); pvpZend = echt; const zie = () => vsKool.map(p => [Math.round(p.x), Math.round(p.h), p.strook && [Math.round(p.x + p.strook.dx), Math.round(p.strook.b)]]), a = zie(); vsKool.length = 0; if (m) vsKoolVan({ ...m, p: 1 }); const b = zie();
      u.samen = [!!m, a.length === b.length && a.every((q, i) => Math.abs(q[0] - b[i][0]) < 2 && q[1] === b[i][1] && !q[2] === !b[i][2] && (!q[2] || Math.abs(q[2][0] - b[i][2][0]) < 4 && Math.abs(q[2][1] - b[i][2][1]) < 4)), new Set(b.map(q => q[1])).size]; }
    // mega ruimt je oudere vuur op elke trede op
    { await sta(-640, -1); vsKoolZet(-1, ph); const oud = vsKool.map(p => p.vuur)[0]; vsKoolZet(-1, ph, { tot: VS.mega.tot, duur: VS.mega.duur }, true); u.mega = [vsKool.filter(p => p.vuur === oud).length, meet(-640, -1).los]; }
    // de grenzen blijven: een hoge trede en een ravijn houden het tegen
    { await sta(-3000, -1); const t = { r: -3000 - A, l: -3000 - 3 * A, h: 90, look: 'straat' }; level.terraces.push(t); vsKoolZet(-1, ph); u.muur = meet(-3000, -1).breed; level.terraces.pop(); vsKool.length = 0;
      const echt = gatOp; gatOp = (x, h) => x < -3000 - A && x > -3000 - 1.6 * A ? {} : echt(x, h); vsKoolZet(-1, ph); u.ravijn = meet(-3000, -1).breed; gatOp = echt; vsKool.length = 0; }
    return u;
  }));
  console.log('     ' + JSON.stringify(T)); const V0 = T.vlak;
  for (const n of ['af', 'op', 'deels']){ const q = T[n];
    meld(['breed', 'vlam', 'traag'].every(k => Math.abs(q[k] - V0[k]) < 0.15 * V0[k]), 'trap ' + n + ': even breed als vlak (' + [q.breed, q.vlam, q.traag] + ' om ' + [V0.breed, V0.vlam, V0.traag] + ' Amir)');
    meld(q.h.length >= (n === 'deels' ? 2 : 3) && !q.los && !q.naast && !q.gat, 'trap ' + n + ': elke vlam op zijn eigen trede (' + q.h + '), niet in de lucht en zonder gat'); }
  meld(T.trager.join() === 'true,true,true,true,false' && T.schade.join() === T.trager.join() && new Set(T.treden).size === 4, 'op elke trede brandt een vijand en is hij trager, ernaast niet');
  meld(T.rolGloed && T.rolVer > 0 && T.rolUit > 0.3, 'de rol gaat de trap op door het hele vuur en geeft de versterking');
  meld(T.duw[4] > 40 && T.duw[0] >= T.duw[1] && T.duw[0] <= T.duw[2], 'de schouderstoot vindt het vuur hoger op de trap');
  meld(T.kooi && T.kooiH === 56, 'de kooiman laat op de trap zijn hete kooi los');
  meld(T.samen[0] && T.samen[1] && T.samen[2] === 4, 'een teamgenoot krijgt hetzelfde vuur, op dezelfde treden');
  meld(T.mega[0] === 0 && T.mega[1] === 0, 'mega ruimt het oude vuur op elke trede op');
  meld([T.muur, T.ravijn].every(v => v > 0.4 && v < 1.01), 'een hoge trede en een ravijn houden het vuur nog steeds tegen');
  // ---- waar het vuur landt (vsLand): van hoger verder voor hem en even lang, eerst bij de inslag, en op de stenen brug op het dek ----
  const land = (x, kant, op) => page.evaluate(async ([x, kant, op]) => {
    const { raf, A, tot, leeg, rond } = window.T; leeg(); await tot(() => !vsVast() && !rol && !vsTerug); vsReset(); vsKool.length = 0;
    world = x; ph = 330; facing = kant; pvh = 0; onGround = false; jump = { phase: 'air', t: 0 }; await tot(() => onGround); const steun = ph;
    leeg(); vsLading = vsPunMax(); facing = kant; world = x; ph = steun + op * A; pvh = 0; onGround = false; jump = { phase: 'air', t: 0 };
    const x0 = playerX(), raak = vsLand(steun).raak; vsBackjump();
    const d = vsKool.map(p => (p.x - x0) * kant / A), t = vsKool.map(p => p.t), eerst = d[t.indexOf(Math.max(...t))], op0 = vsKool.map(p => p.t < 0).every(Boolean);
    const h = vsKool.map(p => Math.round(p.h)), dek = boogPlats(), los = vsKool.filter(p => { const q = dek.find(q => p.x >= q.left && p.x <= q.right); return q && Math.abs(q.topH - p.h) > 2; }).length;
    await tot(() => vsKool.every(p => p.t > 0.2)); paused = true;
    return { steun: Math.round(steun), van: rond(Math.min(...d)), tot: rond(Math.max(...d)), raak: rond(raak), eerst: rond(eerst), wacht: rond(-Math.max(...t)), op0, h, los };
  }, [x, kant, op]);
  const foto2 = async n => { await foto(n); await page.evaluate(() => { paused = false; }); };
  const laag = await land(-2000, -1, 0.5); await foto2('land_laag'); const hoog = await land(-2000, -1, 1.6); await foto2('land_hoog');
  await page.evaluate(() => wcOpen(false)); const brug = await land(2330, -1, 0.9); await foto2('land_brug');
  console.log('     ' + JSON.stringify({ laag, hoog, brug }));
  meld(laag.van === 0.1 && hoog.van > laag.van + 0.25 && Math.abs((hoog.tot - hoog.van) - (laag.tot - laag.van)) < 0.05, 'van hoger landt het vuur verder voor hem, en even lang');
  meld([laag, hoog, brug].every(q => q.op0 && Math.abs(q.eerst - q.raak) < 0.2) && hoog.wacht > laag.wacht, 'het begint waar de straal de grond raakt, van hoger iets later');
  meld(brug.steun > 180 && brug.h.length > 5 && brug.h.every(h => h >= 140) && Math.max(...brug.h) > 190 && !brug.los, 'op de stenen brug ligt het op het dek en niet eronder (' + brug.h + ')');
  }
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
    d('keydown', 'c'); await raf(); d('keyup', 'c'); u.slok = await tot(() => vsLading >= 1) && kal.n === 3 && vsDrinkKoel === 0; kal.n = 4;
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
  meld(['kalebas', 'leven', 'amulet', 'bones', 'stoot', 'phoenix'].every(k => G.waar.includes(k)) && !['speer', 'hout', 'klauw', 'gk', 'gif', 'pathfinder', 'zilverhart', 'bennu'].some(k => G.waar.includes(k)) && !G.bijl, 'de winkel zonder wapenkaarten, en geen bijl uit een kist');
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
  if (DEEL === 'alles' || DEEL === 'winkel'){
  // ---- de kit van Mwenge 13 uit de winkel (reeks stoot): zonder aankoop een stoot, geen kluitje en geen Momentum; dan elke upgrade los en alle drie ----
  const W = await page.evaluate(async () => {
    const raf = () => new Promise(requestAnimationFrame), d = (t, key) => window.dispatchEvent(new KeyboardEvent(t, { key, bubbles: true })), A = islotA(), C = pvp.coop, uit = {}, rond = n => +(+n).toFixed(2);
    const wacht = async s => { const t = vsKlok; while (vsKlok - t < s){ invuln = 9; await raf(); } }, tot = async (f, s = 4) => { const t = vsKlok; while (!f() && vsKlok - t < s){ invuln = 9; await raf(); } return !!f(); };
    const Q = k => MPC_WINKEL.find(q => q.k === k), K3 = ['stootsterk', 'stootbeide', 'stootvaart'], koop = k => { const g = C.goud; mpcWinkelKoop(Q(k)); return g - C.goud; };
    const plek = async () => { for (const l of MPC_LIJSTEN) l.l().length = 0; for (const k of ['ArrowDown', 'ArrowLeft', 'f']) d('keyup', k); await tot(() => !vsVast() && onGround); vsReset(); C.fase = 'wacht'; C.klok = 1e9; pvpPlaats(); facing = -1; await wacht(0.2); };
    const zet = ver => { sbSpawn('bandiet', 1, playerX() - ver * A); const o = bandieten.at(-1); o.x = playerX() - ver * A; o.base = ph; o.hp = o.maxHp = 40; o.rust = 99; o.mpSoort = 'bandiet'; return o; };
    const stoot = async () => { d('keydown', 'ArrowDown'); await wacht(0.08); d('keydown', 'ArrowLeft'); await raf(); d('keydown', 'f'); await raf(); d('keyup', 'f'); const aan = !!vsStoot; d('keyup', 'ArrowLeft'); d('keyup', 'ArrowDown'); return aan; };
    // zes bandieten op 0,8 tot 1,8 Amir: wie is er gestund, en hoe breed ligt de rij erna; dan meteen nog een stoot, en de combo erna
    const proef = async () => { await plek(); const L = [0.8, 1, 1.2, 1.4, 1.6, 1.8].map(zet), x0 = L.map(o => o.x), n0 = vsStootN, aan = await stoot(); await tot(() => L[0].stokStun > 0, 2); const stun = L.map(o => rond(o.stokStun || 0)); await tot(() => !vsStoot); const vaart = vsVaart > 0; await raf(); await raf(); const icoon = buffs.has('vaart'); await wacht(0.6);
      const ver = L.map((o, i) => rond((x0[i] - o.x) / A)), mee = L.filter((o, i) => stun[i] > 0).map(o => o.x), kluit = rond((Math.max(...mee) - Math.min(...mee)) / A); const twee = await stoot(); return { aan, n0, stun, ver, kluit, vaart, icoon, twee }; };
    C.goud = 999; C.inWinkel = true; uit.vuur = level.vuur.bash && VS.bash.vuur; uit.kaarten = MPC_WINKEL.filter(q => q.vuur).map(q => q.k); uit.basis = mpcWinkelHeb(Q('stoot')); uit.geen = await proef();
    for (const k of K3){ C.koop[k] = false; const p = koop(k), n = vsStootN; uit[k] = { p, n, ...await proef() }; delete C.koop[k]; koop(k); const g = C.goud; mpcUndo(); uit[k].undo = [C.goud - g, !!C.koop[k]]; }
    vsStootN = 0; vsStootKoel = 5; uit.vol = [koop('stootbeide'), vsStootN, vsStootKoel];   // twee volle stoten, ook midden in het laden
    uit.rij = [koop('stootvaart'), koop('stootsterk'), koop('stootsterk')]; uit.alle = await proef(); uit.verkoop = K3.concat('stoot').some(k => mpcVerkoopbaar(Q(k))); uit.lijst = mpcVerkoopLijst().map(q => q.k).filter(k => /^stoot/.test(k));
    // het vuur van de backjump, 6,5 s, en de stoot die ze erin zet
    { await plek(); d('keydown', 'ArrowUp'); await tot(() => !onGround && jump && jump.phase === 'air'); d('keyup', 'ArrowUp'); d('keydown', 'f'); await raf(); d('keyup', 'f'); await tot(() => onGround && !jump && !vsVast()); uit.duur = vsKool.length && rond(vsKool[0].duur); const L = [0.9, 1.2, 1.5, 1.8].map(zet); await stoot(); await tot(() => !vsStoot); await wacht(0.7); uit.inVuur = L.map(o => vsKool.some(p => vsPlasOp(p, o))); }
    // speer en stokken zien niets nieuws, het Duel ook niet
    const N = MPC_WINKEL.filter(q => q.vuur), w0 = pvp.wapen[pvp.mij]; uit.anders = {}; const echt = [mpVuur, stokAan];
    mpVuur = () => false; for (const s of [false, true]){ stokAan = () => s; uit.anders[s ? 'stok' : 'speer'] = N.filter(mpcWinkelVoorMij).length; uit.anders['zilver' + s] = mpcWinkelVoorMij(Q('zilverhart')); } [mpVuur, stokAan] = echt;
    pvp.dw = true; uit.anders.duel = N.filter(mpcWinkelVoorMij).length; pvp.dw = false; uit.zilver = mpcWinkelVoorMij(Q('zilverhart')) || mpcWinkelVoorMij(Q('bennu')); C.inWinkel = false; await plek(); return uit;
  });
  console.log('     ' + JSON.stringify(W)); const J = JSON.stringify, tel = q => q.stun.filter(s => s > 0).length;
  meld(W.vuur === 6.5 && W.duur === 6.5, 'de verkoolde grond ligt 6,5 s, zonder aankoop'); meld(W.basis === true && J(W.kaarten) === '["zwarefakkel","iluvatar","vuurdrank","kalgroot","kalpunt","dauw","stoot","stootsterk","stootbeide","stootvaart","phoenix"]', 'Shoulder slam is Owned, en de kaarten voor Torch');
  meld(W.geen.aan && !W.geen.twee && !W.geen.vaart && !W.geen.icoon && W.geen.ver[0] > W.geen.ver[1] + 0.4 && tel(W.geen) === 4 && W.geen.ver.slice(4).every(v => Math.abs(v) < 0.05), 'zonder aankoop: een stoot, geen kluitje, geen Momentum, en 4 van de zes gaan mee');
  meld(tel(W.stootsterk) === 4 && W.stootsterk.stun.slice(4).every(s => !s) && W.stootsterk.ver.slice(4).every(v => Math.abs(v) < 0.05) && W.stootsterk.stun[0] > 1.3 && W.stootsterk.stun[0] <= 1.5 && W.stootsterk.kluit < 0.6 && !W.stootsterk.twee && !W.stootsterk.vaart, 'alleen Strong shoulders: precies de 4 dichtstbijzijnde van de zes op een kluitje, de rest staat er nog');
  meld(W.stootbeide.n === 2 && W.stootbeide.n0 === 2 && W.stootbeide.twee && !W.stootbeide.vaart && W.stootbeide.ver[0] > W.stootbeide.ver[1] + 0.4, 'alleen Both shoulders: meteen twee stoten, geen kluitje');
  meld(W.stootvaart.vaart && W.stootvaart.icoon && !W.stootvaart.twee && W.stootvaart.ver[0] > W.stootvaart.ver[1] + 0.4, 'alleen Momentum: de snelle combo na een rake stoot, met het vakje in de buffrij');
  meld(tel(W.alle) === 4 && W.alle.kluit < 0.6 && W.alle.twee && W.alle.vaart, 'alle drie samen'); meld(W.inVuur.every(Boolean), 'de stoot zet ze in zijn vuur');
  meld(['stootsterk', 'stootbeide', 'stootvaart'].every(k => W[k].p === 40 && J(W[k].undo) === '[40,false]'), 'de eerste is 40, welke je ook kiest, en Undo geeft hem terug');
  meld(J(W.vol) === '[40,2,0]' && J(W.rij) === '[50,60,0]', '40, 50 en 60 in de volgorde waarin je koopt, en Both shoulders is meteen vol'); meld(!W.verkoop && !W.lijst.length, 'niet terug te verkopen');
  meld(W.anders.speer === 0 && W.anders.stok === 0 && W.anders.duel === 0 && W.anders.zilvertrue && !W.anders.zilverfalse && !W.zilver, 'speer, stokken en het Duel zien niets nieuws, en Torch geen Silver Pride of veren');
  // ---- Heavy Iron Torch: de tik 1, de klap 2,5, een gewone bandiet in een combo, en de fakkel in zijn eigen kleuren ----
  const Z = await page.evaluate(async () => {
    const raf = () => new Promise(requestAnimationFrame), d = (t, key) => window.dispatchEvent(new KeyboardEvent(t, { key, bubbles: true })), A = islotA(), C = pvp.coop, u = {}, Q = MPC_WINKEL.find(q => q.k === 'zwarefakkel');
    const tot = async (f, s = 6) => { const t = vsKlok; while (!f() && vsKlok - t < s){ invuln = 9; await raf(); } return !!f(); }, tik = async () => { d('keydown', 'f'); await raf(); d('keyup', 'f'); };
    const combo = async hp => { for (const l of MPC_LIJSTEN) l.l().length = 0; await tot(() => !vsVast() && onGround); vsReset(); C.fase = 'wacht'; C.klok = 1e9; pvpPlaats(); facing = -1; const t = vsKlok; await tot(() => vsKlok - t > 0.3);
      sbSpawn('bandiet', 1, playerX() - 0.75 * A); const o = bandieten.at(-1); o.x = playerX() - 0.75 * A; o.base = ph; o.hp = o.maxHp = hp; o.rust = 99; o.mpSoort = 'bandiet';
      await tik(); await tot(() => o.hp < hp, 2); const na = o.hp; await tik(); await tot(() => o.hp < na || !mpcLeeft(o), 2); const uit = [+(hp - na).toFixed(2), +(na - o.hp).toFixed(2), !mpcLeeft(o)]; await tot(() => !vsVast()); return uit; };
    // de klap op drie op een rij: wat krijgen de twee naast de voorste
    const rij = async () => { for (const l of MPC_LIJSTEN) l.l().length = 0; await tot(() => !vsVast() && onGround); vsReset(); pvpPlaats(); facing = -1; const t = vsKlok; await tot(() => vsKlok - t > 0.3); const L = [];
      for (const v of [0.6, 0.75, 0.9]){ sbSpawn('bandiet', 1, playerX() - v * A); const o = bandieten.at(-1); o.x = playerX() - v * A; o.base = ph; o.hp = o.maxHp = 9; o.rust = 99; o.mpSoort = 'bandiet'; L.push(o); }
      vsTikT = vsKlok + 9; await tik(); await tot(() => L.filter(o => o.hp < 9).length > 2, 2); await tot(() => !vsVast()); return L.map(o => +(9 - o.hp).toFixed(2)).sort((p, q) => q - p); };
    const kleur = () => { const J = va.data, c = vaDoek('rust', 0), e = J.sets.rust.b[0], g = c.getContext('2d', { willReadFrequently: true }), p = g.getImageData(0, 0, c.width, c.height).data; let staal = 0, oranje = 0; for (let i = 0; i < p.length; i += 4) if (p[i + 3] > 200){ if (p[i + 2] > p[i] + 6 && p[i + 2] < 110) staal++; if (p[i] > 220 && p[i + 1] > 120 && p[i + 1] < 170 && p[i + 2] < 60) oranje++; } return [staal, oranje, c._vaNaam]; };
    C.goud = 200; C.koop.zwarefakkel = false; const y0 = vsIjzerSnd.beurt; u.voor = await combo(9); u.ijzer = [vsIjzerSnd.beurt - y0]; u.rij0 = await rij(); u.kleur0 = kleur(); C.inWinkel = true; mpcWinkelKoop(Q); u.prijs = 200 - C.goud; u.nog = mpcWinkelNiet(Q); mpcUndo(); u.undo = [C.goud, vsZwaar()]; mpcWinkelKoop(Q); C.inWinkel = false;
    const y1 = vsIjzerSnd.beurt; u.na = await combo(9); u.ijzer.push(vsIjzerSnd.beurt - y1); u.rij1 = await rij();
    const K0 = [], speel = [[vsInslagSnd, 'inslag'], [banDoodSnd, 'kreet'], [vsIjzerSnd, 'ijzer']].flatMap(([s, n]) => s.pool.map(a => { const p = a.play; a.play = function(){ K0.push([n, performance.now(), a.volume, a.playbackRate]); return p.apply(a, arguments); }; return () => { a.play = p; }; }));
    u.drie = await combo(3); await tot(() => K0.some(q => q[0] === 'kreet'), 2); for (const f of speel) f(); u.klank = K0.map(q => [q[0], Math.round(q[1] - K0[1][1]), q[2]]);   // de klap heeft zijn eigen inslag, en de doodskreet wacht erop (VS_IJZER.kreet)
    u.kleur1 = kleur(); const n = Object.values(va.data.sets).reduce((a, S) => a + S.b.length, 0), w0 = performance.now(); while ([...va.doek.keys()].filter(k => k.endsWith('|z')).length < n && performance.now() - w0 < 30000) await raf(); u.warm = [...va.doek.keys()].filter(k => k.endsWith('|z')).length === n;
    u.verkoop = mpcVerkoopbaar(Q); C.inWinkel = true; const g = C.goud; mpcVerkoop(Q); const v0 = performance.now(); while (kleur()[2].endsWith('|z') && performance.now() - v0 < 10000) await raf();   // tot de gewone beelden klaarstaan houdt hij de zware nog even vast (WAPK)
    u.terug = [C.goud - g, vsZwaar(), kleur()[2]]; C.goud = 200; mpcWinkelKoop(Q); C.inWinkel = false; for (const l of MPC_LIJSTEN) l.l().length = 0; return u;
  });
  console.log('     ' + JSON.stringify(Z));
  meld(J(Z.klank.map(q => q[0])) === '["ijzer","ijzer","inslag","kreet"]' && Z.klank[0][2] < Z.klank[1][2] && Z.klank[3][1] >= 190, 'de tik licht, de klap met een eigen inslag, en de doodskreet erna');
  meld(J(Z.voor) === '[0.75,1.75,false]' && J(Z.na) === '[1,2.5,false]' && Z.drie[2], 'Heavy Iron Torch: 1 en 2,5 in plaats van 0,75 en 1,75, en een bandiet met 3 levens valt in een combo');
  meld(J(Z.rij0) === '[1.75,0.5,0.5]' && J(Z.rij1) === '[2.5,1,1]', 'Heavy Iron Torch: de klap doet 1 op de twee ernaast, de gewone fakkel 0,5');
  meld(Z.prijs === 40 && Z.nog && J(Z.undo) === '[200,false]', 'Heavy Iron Torch kost 40, een keer, en Undo werkt'); meld(Z.verkoop && Z.terug[0] > 0 && !Z.terug[1] && !Z.terug[2].endsWith('|z'), 'Heavy Iron Torch is te verkopen, en dan heeft hij zijn gewone fakkel terug');
  meld(!Z.kleur0[2].endsWith('|z') && Z.kleur1[2].endsWith('|z') && Z.kleur1[0] > Z.kleur0[0] + 20 && J(Z.ijzer) === '[0,2]', 'de fakkel is een korf van blauwzwart staal, en alleen hij klinkt als ijzer, een keer per slag'); meld(Z.warm, 'alle beelden met de zware fakkel staan klaar na de koop');
  await page.evaluate(() => { facing = -1; }); await page.waitForTimeout(500); await foto('zwarefakkel');
  // ---- een nieuwe ronde houdt de upgrades, een refresh ook (MP_TERUG) ----
  const N1 = await page.evaluate(() => { const C = pvp.coop; mpcRonde(C.ronde + 1); return [C.koop.stootsterk, C.koop.stootbeide, C.koop.stootvaart, vsBashUp('sterk') && vsBashUp('beide') && vsBashUp('vaart')]; }); meld(N1.every(Boolean), 'een nieuwe ronde houdt ze');
  // ---- Impundulu Seed (ZH in vuur en goud), solo: kopen, doodgaan, terugkomen, en 50, 80, 110 ----
  await page.evaluate(() => { const C = pvp.coop; for (const l of MPC_LIJSTEN) l.l().length = 0; C.fase = 'wacht'; C.klok = 1e9; C.goud = 999; pvpPlaats(); });
  for (const [i, prijs] of [50, 80, 110].entries()){
    const P = await page.evaluate(() => { const C = pvp.coop, q = MPC_WINKEL.find(q => q.k === 'phoenix'), g = C.goud; mpcWinkelKoop(q); const p = g - C.goud, nog = mpcWinkelNiet(q), g1 = C.goud; C.inWinkel = true; mpcUndo(); C.inWinkel = false; const undo = C.goud - g1, weg = zhCarry; mpcWinkelKoop(q); return { p, nog, undo, weg, heb: zhCarry, balk: [...document.querySelectorAll('img')].filter(m => m.offsetParent && /zaad_icoon/.test(m.src)).length }; });
    await page.waitForTimeout(500); const balk = await page.evaluate(() => [...document.querySelectorAll('img')].filter(m => m.offsetParent).map(m => m.src.split('/').pop()).filter(s => /zaad_icoon|hart_icoon/.test(s)).join());
    meld(P.p === prijs && P.undo === prijs && P.weg === 0 && P.heb === 1 && P.nog, 'Impundulu Seed ' + (i + 1) + ': ' + P.p + ' goud, Undo, een tegelijk (' + P.nog + ')'); meld(balk === 'zaad_icoon.png', 'zijn icoon in de balk (' + balk + ')');
    // planten met G, weglopen en doodgaan: hij staat op bij het zaad, niet waar hij viel, en wie daar staat wordt weggeduwd
    await page.evaluate(() => { const C = pvp.coop; godMode = true; world = window.__x0 = window.__x0 ?? world; C.spawnKlok = 1e9; C.rij = [{ k: 'bandiet' }]; C.fase = 'golf'; }); await page.waitForTimeout(400);
    if (!i){ meld(await page.evaluate(() => /Plant your Impundulu Seed/.test(zhMeldEl.textContent) && zhMeldEl.classList.contains('toon') && zhPlantMis() && !reviveZelfKan()), 'de ronde begint: de herinnering, en ongeplant brengt hij je niet terug'); await foto('phoenix_herinnering'); }
    await page.keyboard.press('g'); await page.waitForFunction(() => zhPlant && zhNeerT <= 0, null, { timeout: 5000 });
    meld(await page.evaluate(() => zhCarry === 1 && reviveZelfKan()), 'G plant het zaad');
    if (!i){
      await page.waitForTimeout(400); await foto('phoenix_geplant');
      await page.evaluate(() => { pvp.coop.fase = 'wacht'; pvp.coop.klok = 1e9; }); await page.waitForTimeout(300);
      meld(await page.evaluate(() => !zhPlant && zhCarry === 1 && /back in your bag/.test(zhMeldEl.textContent)), 'de ronde is voorbij: het zaad zit weer in de tas');
      await page.evaluate(() => { pvp.coop.fase = 'golf'; }); await page.waitForTimeout(300); await page.keyboard.press('g'); await page.waitForFunction(() => zhPlant && zhNeerT <= 0, null, { timeout: 5000 });
      await page.keyboard.press('g'); await page.waitForFunction(() => !zhPlant && zhNeerT <= 0, null, { timeout: 5000 }); meld(await page.evaluate(() => zhCarry === 1), 'naast het zaad pakt G het weer op');
      await page.keyboard.press('g'); await page.waitForFunction(() => zhPlant && zhNeerT <= 0, null, { timeout: 5000 });
    }
    await page.evaluate(() => { window.__zaad = zhPlant.x; world += 330; window.__lijk = world; }); await page.waitForTimeout(300);
    await page.evaluate(() => { window.__op = null; window.__was = false; clearInterval(window.__opT); window.__opT = setInterval(() => { window.__was = window.__was || dead; if (!dead && window.__was && !window.__op) window.__op = [zhCarry, invuln > 2, pvp.coop.fase, lives, Math.abs(world - window.__zaad) < 2, zhPlant]; }, 8); godMode = false; invuln = 0; hurt = 0; lives = 1; hurtPlayer(true); });
    await page.waitForFunction(() => zhLijst.length && zhLijst[0].vuur === true && zhZaadImg && zhZaadImg.complete && zhZaadImg.naturalWidth && impVleugel && impVleugel.naturalWidth, null, { timeout: 30000 });
    meld(await page.evaluate(() => dead && zhLijst[0].x === window.__zaad && !!zhLijst[0].van && Math.abs(zhLijst[0].van.x - world) < 2), 'hij klopt waar hij geplant is, het lijk ligt verderop');
    if (!i) await page.evaluate(() => { bandieten.length = 0; mpcSpawn({ k: 'bandiet' }); const b = bandieten[0]; window.__ban = b; b.x = window.__zaad + 60; b.base = 0; window.__duw = 0; const L = () => { if (zhLijst[0] && !zhLijst[0].op){ b.x = window.__zaad + 60; b.knock = 0; } else window.__duw = Math.max(window.__duw, b.x - window.__zaad); if (window.__duw < 2000) requestAnimationFrame(L); }; L(); });
    for (const [n, t] of [['as', 0.6], ['vonken', 1.6], ['inslag', 0], ['vuurzuil', 0.45], ['vleugels', 0.9]]) if (shots && !i){ await page.waitForFunction(([n, t]) => zhLijst[0] && zhLijst[0].t >= (n === 'as' || n === 'vonken' ? t : zhUitT(zhLijst[0]) + t), [n, t], { polling: 'raf', timeout: 20000 }); await page.evaluate(() => { paused = true; }); await page.waitForTimeout(150); await foto('phoenix_' + n); await page.evaluate(() => { paused = false; }); }
    await page.waitForFunction(() => window.__op, null, { timeout: 30000 }); meld(await page.evaluate(() => JSON.stringify(window.__op)) === '[0,true,"golf",1,true,null]', 'en hij staat weer op bij het zaad, onkwetsbaar, het zaad is op (' + await page.evaluate(() => JSON.stringify(window.__op)) + ')');
    if (!i){ await page.waitForTimeout(1200); const D = await page.evaluate(() => [window.__duw, CHAR_H * nowScale()]); meld(D[0] > 60 + D[1], 'de vuurstoot duwt de bandiet weg (' + D.map(Math.round) + ')'); await page.evaluate(() => { window.__duw = 1e9; bandieten.length = 0; }); }
    await page.waitForFunction(() => !zhLijst.length && zhOntwaakT <= 0, null, { timeout: 30000 });
  }
  // een teamgenoot wekken (nagespeeld met een schijnspeler): G laat hem bidden, hij staat stil en is onkwetsbaar, en zijn licht gaat naar het zaad
  const R = await page.evaluate(async () => {
    const A = pvpAnderen, Z = pvpZend, uit = [], wacht = f => new Promise(k => { const t0 = Date.now(), L = () => f() || Date.now() - t0 > 20000 ? k() : requestAnimationFrame(L); L(); });
    zhCarry = 1; godMode = false; invuln = 0; pvp.anders.zz = { g: { x: world + 260, h: ph, f: 0, d: 1, l: 0, dw: 0, dh: 0, dx: 0, dy: 0 } }; pvpAnderen = () => ['zz']; pvpZend = m => uit.push(m); zhPlant = { x: Math.round(world + 500), h: Math.round(ph) };
    const x0 = world, l0 = lives; zhGebruik(); if (!zhLijst.length) return { fout: { dead, won, running, paused, onGround, jump: !!jump, fell: !!fell, hurt, atkFrame, vast: amirVast(), zhNeerT, voor: zhDodeVoor(), carry: zhCarry, vs: [!!vsBlast, !!vsKlap, !!vsStoot, !!vsFontein, !!vsTerug], zd: mpVuur() } }; await wacht(() => zhBid && zhBid.t > 0.6); keys['ArrowLeft'] = true; hurtPlayer(true); await wacht(() => zhBid && zhBid.t > 1.5); const M = { set: vaNu.set, stil: Math.abs(world - x0) < 1, heel: lives === l0, licht: !!impDoor(zhLijst[0]), zh: uit.filter(m => m.t === 'zh')[0], carry: zhCarry }; keys['ArrowLeft'] = false;
    await wacht(() => !zhBid); M.vrij = !zhBid && !amirVast(); await wacht(() => !zhLijst.length); pvpAnderen = A; pvpZend = Z; delete pvp.anders.zz; godMode = true; return M; });
  meld(R.set === 'bid' && R.stil && R.heel && R.licht && R.carry === 0 && R.zh && R.zh.voor === 'zz' && R.zh.d === 1 && R.vrij, 'een teamgenoot wekken: hij bidt, staat stil, is onkwetsbaar en is daarna weer vrij ' + JSON.stringify(R));
  await page.evaluate(() => { pvp.coop.fase = 'wacht'; pvp.coop.klok = 1e9; });
  meld(await page.evaluate(() => mpcWinkelNiet(MPC_WINKEL.find(q => q.k === 'phoenix')) === 'Sold out: you have them all.'), 'na drie is hij uitverkocht');
  // ---- de winkelkamer zelf ----
  await page.evaluate(() => { const C = pvp.coop; for (const l of MPC_LIJSTEN) l.l().length = 0; for (const k of ['stootsterk', 'stootbeide', 'stootvaart', 'phoenix', 'zwarefakkel']) delete C.koop[k]; C.goud = 160; mpcWinkelIn(false); }); await page.waitForFunction(() => pvp.coop.inWinkel && winkelKlaar(), null, { timeout: 60000 }); await page.waitForTimeout(3500);
  await page.evaluate(() => { world = MPC_WINKEL_KAMER.toonbank + 40; onGround = true; jump = null; winkelUIOpen(); }); await page.waitForFunction(() => wkkAan(), null, { timeout: 30000 }); await page.waitForTimeout(1200);
  const kamer = await page.evaluate(() => wkkCats().map(c => c.k + ':' + wkkLijst(c.k).map(e => e.q.k).join('+'))); console.log('     ' + kamer.join(' ')); meld(kamer.some(c => /^torch:/.test(c) && ['zwarefakkel', 'iluvatar', 'vuurdrank'].every(k => c.includes(k))) && kamer.some(c => /^upgrades:.*stoot/.test(c)) && kamer.some(c => /^team:.*phoenix/.test(c)), 'het bordje Torch met de twee fakkels en de kalebas, Shoulder slam bij Upgrades, en Impundulu Seed bij Team');
  await page.evaluate(() => wkkKies(wkkCats().findIndex(c => c.k === 'torch'), 0)); await page.waitForTimeout(700); await foto('winkel_torch');
  await page.evaluate(() => { wkkKies(wkkCats().findIndex(c => c.k === 'upgrades'), wkkLijst('upgrades').findIndex(e => e.q.k === 'stoot'), MPC_WINKEL.find(q => q.k === 'stootsterk')); }); await page.waitForTimeout(400); await foto('winkel_strong'); await page.evaluate(() => wkkKoop()); await page.waitForTimeout(400); await foto('winkel_gekocht'); await page.evaluate(() => { const c = wkkCats().findIndex(c => c.k === 'torch'); wkkKies(c, wkkLijst('torch').findIndex(e => e.q.k === 'zwarefakkel')); }); await page.waitForTimeout(500); await foto('winkel_zwaar');
  meld(await page.evaluate(() => pvp.coop.koop.stootsterk === true && pvp.coop.goud === 120 && vsBashUp('sterk')), 'gekocht in de kamer');
  await page.evaluate(() => { const c = wkkCats().findIndex(c => c.k === 'team'); wkkKies(c, wkkLijst('team').findIndex(e => e.q.k === 'phoenix')); }); await page.waitForTimeout(700); await foto('winkel_phoenix');
  await page.evaluate(() => { winkelUIDicht(); mpcWinkelUit(); }); await page.waitForTimeout(1500);
  // ---- een nieuw potje: alles weg ----
  await page.evaluate(() => { zhCarry = 0; bnCarry = 0; godMode = false; invuln = 0; hurt = 0; lives = 1; hurtPlayer(true); }); await page.waitForFunction(() => document.getElementById('mpeind').classList.contains('on'), null, { timeout: 60000 });
  await page.evaluate(() => mpCoopOpnieuw()); await page.waitForFunction(() => pvp.coop.fase !== 'uit' && running && !laadWacht && !dead && vuurAan(), null, { timeout: 60000 });
  meld(await page.evaluate(() => !['sterk', 'beide', 'vaart'].some(vsBashUp) && !['stootsterk', 'stootbeide', 'stootvaart', 'phoenix', 'zwarefakkel'].some(k => pvp.coop.koop[k]) && !vsCharges()), 'een nieuw potje begint zonder upgrades');
  meld(await page.evaluate(() => filterTraagTot === 0), 'geen trage filters');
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
  const E = await page.evaluate(() => ({ best: localStorage.getItem(mpcEindSleutel()), tekst: document.getElementById('mpeind').textContent, team: tlogCoop().team, wapens: tlogCoop().wapens, naam: hsNaam({ team: 'Zola', wapen: 'mwenge' }) }));
  meld(+E.best >= 5000 && !!E.team && E.wapens === 'mwenge' && E.naam === 'Zola (Torch)' && !/do not count/.test(E.tekst), 'game over: Torch telt mee voor de highscore ' + JSON.stringify(E));
  await page.evaluate(() => mpCoopOpnieuw()); await page.waitForFunction(() => pvp.coop.fase !== 'uit' && running && !laadWacht && !dead && vuurAan(), null, { timeout: 60000 });
  meld(await page.evaluate(() => vsPunten()), 'opnieuw spelen: nog steeds de vuurspuwer');
  await page.evaluate(() => mpNaarLobby(true)); await page.waitForTimeout(500);
  await page.click('#mpwpstok'); meld(await page.evaluate(() => !mpVuur() && mpStokken() && !document.getElementById('start').classList.contains('vuur')), 'in de lobby terug naar Sticks');
  await page.evaluate(() => mpStart()); await page.waitForFunction(() => pvp && pvp.coop && running && !laadWacht, null, { timeout: 120000 });
  meld(await page.evaluate(() => !vsAan() && stokAan() && gkAan()), 'met de stokken is er niets veranderd');
  }
  await browser.close(); srv.close(); console.log(mis ? mis + ' misser(s)' : 'alles goed'); process.exit(mis ? 1 : 0);
});
