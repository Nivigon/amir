// De reeks Mwenge (VUUR_LEVELS): opent hem via het Test Lab, speelt elk level kort vanaf zijn kaart en kijkt of de
// goede versie van de vuurspuwer aanstaat. node tools/vuurlevels_test.js [map voor de afdrukken] [level 1 tot 13]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), shots = process.argv[2] || null;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => {
  const p = decodeURIComponent(q.url.split('?')[0]);
  fs.readFile(path.join(ROOT, p), (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  if (shots) fs.mkdirSync(shots, { recursive: true });
  const browser = await chromium.launch(), fouten = new Set(); let mis = 0;
  const rit = async (i, deel = 0) => {   // deel: level 11 loopt in drie vensters naast elkaar (0: de charges, de tang en de afdrukken, 1: de stoot, 2: de upgrades); level 12 in drie (0: Mega en de afdrukken, 1: Momentum, 2: de schouderduw)
    const page = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
    page.on('pageerror', e => fouten.add('fout: ' + e.message));
    page.on('response', r => { if (r.status() >= 400) fouten.add(r.status() + ' ' + r.url()); });
    await page.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
    await page.waitForFunction(() => typeof VUUR_LEVELS !== 'undefined'); await page.waitForTimeout(1500);
    await page.evaluate(i => { showMenu('menuLab'); document.getElementById('btnVuur').click(); document.getElementById('cardsVuur').children[i].click(); }, i);
    if (shots && i === 0){ await page.waitForTimeout(400); await page.screenshot({ path: path.join(shots, 'menu.png') }); }
    await page.evaluate(() => document.getElementById('btnplayVuur').click());
    await page.waitForTimeout(500); if (shots) await page.screenshot({ path: path.join(shots, 'na_play_' + (i + 1) + '.png') });
    await page.evaluate(() => { if (duoKeuzeOpen()) duoKeuzeStart(); if (!running) beginPlay('normal'); });
    await page.waitForFunction(() => running && !laadWacht && imgReady(stokBank.rennen[5]), null, { timeout: 60000 }); await page.waitForTimeout(800);
    const K = page.keyboard;
    await K.down('Shift'); await K.down('ArrowLeft'); await page.waitForTimeout(200); await K.down('f'); await page.waitForTimeout(600);
    if (shots) await page.screenshot({ path: path.join(shots, 'level_' + (i + 1) + '.png') });
    const r = await page.evaluate(() => ({ naam: level.name, aan: vsAan(), soort: vsSoort(), rol: vsRolMag(), ontwerp: vsOntwerp(), fakkel: vsFakkel(), embers: vsEmbers.length, plassen: vsPlassen.length, contact: vsPlassen.some(p => p.contact), sandbox }));
    await K.up('f'); await K.up('ArrowLeft'); await K.up('Shift');
    const mis0 = mis;
    r.draai = await page.evaluate(async () => {    // in elk level: na slag 1 het andere pijltje, en slag 2 gaat die kant op en raakt wie daar staat
      const raf = () => new Promise(requestAnimationFrame), d = (t, key) => window.dispatchEvent(new KeyboardEvent(t, { key, bubbles: true })), A = islotA(), uit = [];
      const tot = async f => { const t = vsKlok; while (!f() && vsKlok - t < 5) await raf(); return !!f(); }, tik = async () => { d('keydown', 'f'); await raf(); d('keyup', 'f'); };
      const lijsten = MPC_LIJSTEN.map(q => [q.l(), [...q.l()]]), w0 = world;
      for (const hoe of ['samen', 'erna']){        // het pijltje tegelijk met F, of pas als de tweede slag al begonnen is
        await tot(() => !vsVast() && atkFrame < 0 && onGround && !jump && !rol); { const t = vsKlok; while (vsKlok - t < 1) await raf(); }
        for (const q of MPC_LIJSTEN) q.l().length = 0; invuln = 99; facing = -1; await tik();
        await tot(() => vsKlap ? vsKlap.t > 0.36 : atkFrame >= (atkStok === 'stapslag' ? STOK.stapslag.buf : STOK.buf)); sbSpawn('bandiet', 1, playerX() + 0.75 * A); const o = islotVijanden()[0][1]; o.x = playerX() + 0.75 * A; o.hp = o.maxHp = 9; o.rust = 99;
        const een = vsKlap; if (hoe === 'samen') d('keydown', 'ArrowRight'); await tik(); if (hoe === 'erna'){ await tot(() => een ? vsKlap && vsKlap !== een : atkFrame >= 0 && atkFrame < 4); d('keydown', 'ArrowRight'); }
        await tot(() => facing === 1); await raf(); d('keyup', 'ArrowRight'); const raak = await tot(() => o.hp < 9); uit.push(facing === 1 && raak);
      }
      await tot(() => !vsVast() && atkFrame < 0); for (const [l, k] of lijsten){ l.length = 0; l.push(...k); } world = w0; facing = -1; vsReset(); return uit;
    });
    if (!r.draai.every(Boolean)) mis++;
    if (i === 5){                                  // de keuze aan het begin: de rol door vuur geeft de klap rondom, of een slok en met F vast meteen de Blast
      for (const w of ['klap', 'slok']){
        const u = await page.evaluate(async w => {
          const raf = () => new Promise(requestAnimationFrame), d = (t, key) => window.dispatchEvent(new KeyboardEvent(t, { key, bubbles: true })), tot = async f => { const t = vsKlok; while (!f() && vsKlok - t < 4) await raf(); return !!f(); };
          duoKeuze.vuurRol = w; vsReset(); invuln = 99; for (const [, o] of islotVijanden()) o.x -= 90000; await tot(() => onGround && !jump && !rol && !vsVast()); rolKoel = 0;
          vsKoolZet(facing === 1 ? 1 : -1, ph); vsMond = 1; await tot(() => vsKool.some(p => p.t >= 0)); d('keydown', 'v'); await raf(); d('keyup', 'v'); const rolt = await tot(() => rol);
          d('keydown', 'f'); await tot(() => !rol); const na = { mond: +vsMond.toFixed(2), gloed: vsGloed > 0 }; const laadt = await tot(() => vsLaad || w === 'klap'); await tot(() => w === 'klap' || vsLaad && vsLaad.t > 0.3); d('keyup', 'f');
          if (w === 'klap'){ await raf(); d('keydown', 'f'); await raf(); d('keyup', 'f'); }
          const komt = await tot(() => w === 'klap' ? vsKlap && vsKlap.K === VS.klap.sterk : vsBlast); await tot(() => !vsVast()); for (const [, o] of islotVijanden()) o.x += 90000;
          return { rolt, ...na, laadt, komt };
        }, w);
        r['rol_' + w] = u; if (!u.rolt || !u.komt || !u.laadt || (w === 'slok' ? u.gloed || u.mond < 1.9 || u.mond > 2.3 : !u.gloed || u.mond > 1.3)) mis++;
      }
      await page.evaluate(() => { duoKeuze.vuurRol = 'klap'; });
    }
    if (i === 5){                                  // slaan in de ren: de klap breekt het rennen af (zoals met de stokken), hij gaat precies zo ver als staand, en rent daarna verder
      const u = await page.evaluate(async () => {
        const raf = () => new Promise(requestAnimationFrame), d = (t, key) => window.dispatchEvent(new KeyboardEvent(t, { key, bubbles: true })), A = islotA(), uit = {};
        const tot = async f => { const t = vsKlok; while (!f() && vsKlok - t < 5) await raf(); return !!f(); }, wacht = async t => { const t0 = vsKlok; while (vsKlok - t0 < t) await raf(); }, tik = async () => { d('keydown', 'f'); await raf(); d('keyup', 'f'); };
        invuln = 999; for (const q of MPC_LIJSTEN) q.l().length = 0;
        const klap = async () => { const x = world, sets = []; while (vsKlap){ const n = vsKlap.slag + ':' + vaNu.set; if (vsKlap.t > 0.1 && !sets.includes(n)) sets.push(n); await raf(); } return { ver: +((x - world) / A).toFixed(2), sets: sets.join(' ') }; };
        for (const hoe of ['staand', 'lopend', 'sprint']){
          await tot(() => !vsVast() && onGround && !jump); world = 0; d('keydown', 'ArrowLeft'); await wacht(0.1); if (hoe === 'staand') d('keyup', 'ArrowLeft'); if (hoe === 'sprint') d('keydown', 'Shift'); await wacht(1);
          await tik(); await tot(() => vsKlap); const een = await klap(); await wacht(0.6); const weer = vaNu.set === 'ren'; await wacht(0.5);
          await tik(); await tot(() => vsKlap); const x1 = world; await tot(() => vsKlap && vsKlap.t > 0.4); await tik(); await tot(() => !vsKlap || vsKlap.slag === 2); const twee = await klap(); twee.ver = +((x1 - world) / A).toFixed(2);
          uit[hoe] = { een, twee, weer }; d('keyup', 'ArrowLeft'); d('keyup', 'Shift'); await wacht(0.3);
        }
        await tot(() => !vsVast()); world = 0; await wacht(0.2); for (const q of MPC_LIJSTEN) q.l().length = 0; sbSpawn('bandiet', -1, playerX() - 3 * A); const o = islotVijanden()[0][1]; o.x = playerX() - 3 * A; o.hp = o.maxHp = 5; o.rust = 99;   // en hij raakt wie voor hem staat
        d('keydown', 'Shift'); d('keydown', 'ArrowLeft'); await tot(() => playerX() - o.x < 1.4 * A); await tik(); await tot(() => vsKlap); await tot(() => !vsKlap); d('keyup', 'ArrowLeft'); d('keyup', 'Shift'); uit.hp = o.hp;
        return uit;
      });
      r.renslag = u; const S = u.staand;
      for (const q of [u.lopend, u.sprint]) if (Math.abs(q.een.ver - S.een.ver) > 0.08 || Math.abs(q.twee.ver - S.twee.ver) > 0.08 || !q.weer || q.een.sets !== S.een.sets) mis++;
      if (u.hp !== 4.25) mis++;
      if (shots){ await K.down('Shift'); await K.down('ArrowLeft'); await page.waitForTimeout(400); await K.press('f', { delay: 40 }); await page.waitForFunction(() => vsKlap && vsKlap.t > 0.34); await page.screenshot({ path: path.join(shots, 'level_6_sprint.png') }); await K.up('ArrowLeft'); await K.up('Shift'); }
    }
    if (i === 8){                                  // tik en klap: schade, wie er geraakt wordt, openen met de klap na een misser, inademen, en vuur na de rol (ook achteruit)
      const u = await page.evaluate(async () => {
        const raf = () => new Promise(requestAnimationFrame), d = (t, key) => window.dispatchEvent(new KeyboardEvent(t, { key, bubbles: true })), A = islotA(), uit = {};
        const tot = async f => { const t = vsKlok; while (!f() && vsKlok - t < 5) await raf(); return !!f(); }, tik = async k => { d('keydown', k); await raf(); d('keyup', k); }, wacht = async s => { const t = vsKlok; while (vsKlok - t < s) await raf(); };
        const zet = (ver, hp = 9) => { sbSpawn('bandiet', -1, playerX() - ver * A); const o = islotVijanden().at(-1)[1]; o.x = playerX() - ver * A; o.hp = o.maxHp = hp; o.rust = 99; return o; }, weg = L => L.map(o => 9 - o.hp);
        const klaar = async () => { await tot(() => !vsVast() && onGround && !jump && !rol && hurt <= 0); for (const q of MPC_LIJSTEN) q.l().length = 0; vsReset(); world = 0; facing = -1; rolKoel = 0; invuln = 999; await raf(); await raf(); };
        await klaar(); let L = [0.7, 0.75, 0.8, 0.85].map(v => zet(v)); await tik('f'); await tot(() => vsKlap); let t = vsKlok; await tot(() => L[0].hp < 9); uit.tikT = +(vsKlok - t).toFixed(2); await tot(() => !vsKlap); uit.tik = weg(L);
        await wacht(0.4); await tik('f'); await tot(() => vsKlap); t = vsKlok; await tot(() => L[0].hp < 8.5); uit.klapT = +(vsKlok - t).toFixed(2); await tot(() => !vsKlap); uit.klap = weg(L);
        await klaar(); await tik('f'); await tot(() => vsKlap); await tot(() => !vsKlap); await wacht(0.3); L = [zet(0.8)]; await tik('f'); await tot(() => vsKlap); await tot(() => !vsKlap); uit.open = weg(L)[0];
        await klaar(); await tik('f'); await tot(() => vsKlap); await tot(() => !vsKlap); await wacht(1); L = [zet(0.8)]; await tik('f'); await tot(() => vsKlap); await tot(() => !vsKlap); uit.telaat = weg(L)[0];
        await klaar(); const o = zet(0.7, 3); o.rust = 0; t = vsKlok; uit.slagen = 0; while (mpcLeeft(o) && vsKlok - t < 9){ const v = vsKlap; await tik('f'); await tot(() => vsKlap && vsKlap !== v); uit.slagen++; await tot(() => !vsKlap || vsKlap.t > 0.36); } uit.bandiet = +(vsKlok - t).toFixed(2);
        await klaar(); L = [zet(1.5)]; d('keydown', 'f'); await tot(() => vsLaad && vsLaad.t > 0.4); d('keyup', 'f'); await raf(); uit.tevroeg = [!vsBlast && !vsKlap, vsLading]; d('keydown', 'f'); await tot(() => vsLaad && vsLaad.vol); uit.wacht = !vsBlast; d('keyup', 'f'); await raf(); await tot(() => !vsBlast); uit.vuur = weg(L)[0];
        for (const hoe of ['vast', 'terug', 'later']){ await klaar(); vsLading = 0; world = 1.5 * A; vsKoolZet(-1, ph); const x0 = playerX(); await tot(() => vsKool.length && vsKool.every(p => p.t > 0)); await tik('v'); await tot(() => rol); if (hoe !== 'later') d('keydown', 'f'); await tot(() => !rol);
          vsKool.length = 0; const voor = zet(1.5), achter = zet(-1.5); if (hoe === 'terug') d('keydown', 'ArrowRight'); if (hoe === 'later'){ await wacht(1); await tik('f'); } const blast = await tot(() => vsBlast); d('keyup', 'ArrowRight'); await tot(() => !vsBlast); d('keyup', 'f'); uit['rol_' + hoe] = [blast, ...weg([voor, achter]), vsLading < 0.5, vsGloed <= 0]; }
        // drinken: ook met een leeg vuur, een treffer kost geen afkoeling, een slok 12 s, en vuur spuwen zet hem niet vast
        await klaar(); vsLading = 0; await tik('c'); await tot(() => vsDrinkT > 0.3); hurt = 0.2; await tot(() => vsDrinkT <= 0); uit.drink = [vsDrinkKoel, vsVol]; hurt = 0;
        await klaar(); vsLading = 0; await tik('c'); await tot(() => vsVol); uit.drink.push(vsVol, Math.round(vsDrinkKoel)); vsLading = 1; await tot(() => !vsVast()); d('keydown', 'f'); await tot(() => vsLaad && vsLaad.vol); d('keyup', 'f'); await tot(() => vsBlast); uit.drink.push(vsBlast && vsBlast.B === VS.een.groot); await tot(() => !vsBlast);
        await tik('c'); await wacht(0.2); uit.drink.push(vsDrinkT > 0); vsDrinkKoel = 0.1; await wacht(0.3); await tik('c'); uit.drink.push(await tot(() => vsDrinkT > 0));
        await klaar(); d('keydown', 'f'); await tot(() => vsLaad && vsLaad.vol); d('keyup', 'f'); await tot(() => vsBlast); uit.drink.push(vsDrinkKoel);
        // de fontein: niet zonder slok of zonder vuur; anders 2 schade aan beide kanten, niet vlakbij, en C vast laten drinkt daarna niet
        uit.fontein = []; for (const [vol, l] of [[false, 1], [true, 0.2], [true, 1]]){ await klaar(); if (!vol) vsDrinkKoel = 5; vsVol = vol; vsLading = l; L = [zet(0.5), zet(1.8), zet(-1.8), zet(3.4)]; d('keydown', 'c'); await raf(); await tik('f'); await raf(); const aan = !!vsFontein; if (aan){ await tot(() => !vsFontein); await wacht(0.8); } d('keyup', 'c'); uit.fontein.push([aan, ...weg(L), vsVol, vsLading < 0.5, vsDrinkT > 0]); await tot(() => !vsVast()); }
        await klaar(); vsVol = true; d('keydown', 'c'); await raf(); await tik('f'); await tot(() => vsFontein && vsFontein.t > 0.2); hurt = 0.2; await tot(() => !vsFontein); d('keyup', 'c'); uit.fontein.push([vsVol, vsLading]); hurt = 0;
        // de schouderstoot: omlaag, een kant op en F. De voorste en wie er vlak achter staat gestund, geen schade; wie verder staat niet. In de afkoeling de gewone klap
        const stoot = async key => { d('keydown', 'ArrowDown'); await wacht(0.1); d('keydown', key); await raf(); await tik('f'); await raf(); const aan = !!vsStoot; d('keyup', key); d('keyup', 'ArrowDown'); return aan; }, set = (k, ver) => { sbSpawn(k, -1, playerX() - ver * A); const o = islotVijanden().at(-1)[1]; o.x = playerX() - ver * A; o.rust = 9; return o; };
        uit.stoot = []; await klaar(); vsStootKoel = 0; L = [zet(1.0), zet(1.7), zet(3.6)]; const x0 = L.map(o => o.x), w0 = world; t = vsKlok;
        uit.stoot.push(await stoot('ArrowLeft'), await tot(() => L[0].stokStun > 0)); uit.stootT = +(vsKlok - t - 0.1).toFixed(2); uit.stoot.push(...L.map(o => o.stokStun > 1.8), ...weg(L)); const t1 = vsKlok; await tot(() => !vsStoot); uit.stoot.push(vsStootKoel > 6, vsKlap === null);
        uit.stoot.push(await stoot('ArrowLeft'), !!vsKlap); await tot(() => !L[0].stokStun); uit.stunT = +(vsKlok - t1).toFixed(1); uit.duw = L.map((o, i) => +((x0[i] - o.x) / A).toFixed(1)); uit.reis = +((w0 - world) / A).toFixed(2);
        for (const k of ['schildman', 'hyena', 'kruisboogbandiet']){ await klaar(); vsStootKoel = 0; const o = set(k, 1.0), h = o.hp, x1 = o.x; await stoot('ArrowLeft'); const raak = await tot(() => o.stokStun > 0); await wacht(1.5); const staat = o.stokStun > 0; await wacht(0.8); uit['stoot_' + k] = [raak, staat, o.stokStun > 0, h - o.hp, +((x1 - o.x) / A).toFixed(1)]; }
        await klaar(); vsStootKoel = 0; facing = -1; await stoot('ArrowRight'); await tot(() => !vsStoot); uit.rechts = [facing === 1, world > 0.8 * A];
        vsReset(); return uit;
      });
      r.negen = u; const J = JSON.stringify;
      if (J(u.tik) !== '[0.5,0,0,0]' || J(u.klap) !== '[2,0.5,0.5,0]' || u.tikT > 0.42 || u.klapT < 0.45 || u.open !== 1.5 || u.telaat !== 0.5 || u.slagen !== 4 || J(u.tevroeg) !== '[true,1]' || !u.wacht || u.vuur !== 2 || J(u.rol_vast) !== '[true,2,0,true,true]' || J(u.rol_terug) !== '[true,0,2,true,true]' || J(u.rol_later) !== '[true,2,0,true,true]' || J(u.drink) !== '[0,false,true,12,true,false,true,0]' || J(u.fontein) !== '[[false,0,0,0,0,false,false,false],[false,0,0,0,0,true,true,false],[true,0,2,2,0,false,true,false],[true,1]]') mis++;
      if (J(u.stoot) !== '[true,true,true,true,false,0,0,0,true,true,false,true]' || u.stunT < 1.7 || u.stunT > 2.3 || !['schildman', 'hyena', 'kruisboogbandiet'].every(k => J(u['stoot_' + k].slice(0, 4)) === '[true,true,false,0]') || J(u.rechts) !== '[true,true]') mis++;
      if (shots) for (const [n, w] of [['laag', 0.05], ['af', 0.27], ['raak', 0.47], ['land', 0.7], ['door', 0.95]]){
        await page.evaluate(() => { for (const q of MPC_LIJSTEN) q.l().length = 0; vsReset(); world = 0; facing = -1; hurt = 0; invuln = 99; const A = islotA(); for (const v of [1.3, 1.9]){ sbSpawn('bandiet', -1, playerX() - v * A); const o = islotVijanden().at(-1)[1]; o.x = playerX() - v * A; o.rust = 9; o.face = 1; } });
        await page.waitForTimeout(150); await K.down('ArrowDown'); await K.down('ArrowLeft'); await K.press('f'); await page.waitForFunction(w => vsStoot && vsStoot.t >= w, w, { polling: 'raf' }); await page.screenshot({ path: path.join(shots, 'stoot_' + n + '.png') }); await K.up('ArrowLeft'); await K.up('ArrowDown'); await page.waitForTimeout(1300);
      }
      if (shots){ await page.evaluate(() => { for (const q of MPC_LIJSTEN) q.l().length = 0; vsReset(); vsLading = 0.4; vsDrinkKoel = 9; }); await page.waitForTimeout(200); await page.screenshot({ path: path.join(shots, 'negen_drinkkoel.png') }); }
    }
    if (i === 9){                                  // de basiskit: vuurpunten, tik en klap, de rol door vuur met zijn drie keuzes, het schild, projectielen, drinken
      const u = await page.evaluate(async () => {
        const raf = () => new Promise(requestAnimationFrame), d = (t, key) => window.dispatchEvent(new KeyboardEvent(t, { key, bubbles: true })), A = islotA(), uit = {};
        const tot = async (f, max = 6) => { const t = vsKlok; while (!f() && vsKlok - t < max) await raf(); return !!f(); }, tik = async k => { d('keydown', k); await raf(); d('keyup', k); }, wacht = async s => { const t = vsKlok; while (vsKlok - t < s) await raf(); };
        const set = (k, ver, hp = 9) => { sbSpawn(k, -1, playerX() - ver * A); const o = islotVijanden().at(-1)[1]; o.x = playerX() - ver * A; if (k === 'bandiet') o.hp = o.maxHp = hp; o.rust = 99; if (k === 'schildman'){ o.stil = 99; o.cool = 99; } return o; }, zet = (ver, hp) => set('bandiet', ver, hp), weg = L => L.map(o => 9 - o.hp);
        const klaar = async () => { await tot(() => !vsVast() && onGround && !jump && !rol && hurt <= 0); for (const q of MPC_LIJSTEN) q.l().length = 0; venom.length = krbPijlen.length = banDolken.length = 0; vsReset(); world = 0; facing = -1; rolKoel = 0; invuln = 999; await raf(); await raf(); };
        const combo = async () => { await tik('f'); await tot(() => vsKlap); await tik('f'); await tot(() => vsKlap && vsKlap.slag === 2); await tot(() => !vsKlap); };
        { await klaar(); const t0 = vsKlok; await combo(); uit.comboT = +(vsKlok - t0).toFixed(2); await wacht(1.3); }
        // tik en klap: tijden, schade en wie er geraakt wordt
        await klaar(); let L = [0.7, 0.75, 0.8, 0.85].map(v => zet(v)), t = vsKlok; await tik('f'); await tot(() => L[0].hp < 9); uit.tikT = +(vsKlok - t).toFixed(2); uit.tik = weg(L); await tik('f'); await tot(() => vsKlap && vsKlap.slag === 2); t = vsKlok; await tot(() => L[0].hp < 8.25); uit.klapT = +(vsKlok - t).toFixed(2); await tot(() => !vsKlap); uit.klap = weg(L); uit.laadtNiet = vsLading === 2;
        // een bandiet die terugvecht: hoeveel slagen, en raakt hij Amir tussen tik en klap
        await klaar(); let o = zet(0.7, 3); o.rust = 0; t = vsKlok; uit.slagen = 0; let g = 0; while (mpcLeeft(o) && vsKlok - t < 12){ const v = vsKlap; if (o.hp < 1) await tot(() => !vsKlap && Math.abs(o.x - playerX()) < A);   /* na de klap vliegt hij weg: wachten tot hij er weer is */ await tik('f'); await tot(() => vsKlap && vsKlap !== v); uit.slagen++; await tot(() => { if (o.state === 'slag' && o.hp < 3 && o.hp > 1) g++; return !vsKlap || vsKlap.t > 0.36; }); } uit.bandiet = +(vsKlok - t).toFixed(2); uit.slaatTerug = g > 0;
        // klein en groot spuwen, en te weinig punten
        const spuw = async (vast, l) => { await klaar(); vsLading = l; const L = [zet(0.8), zet(1.6), zet(2.6)]; d('keydown', 'f'); await tot(() => vsLaad && vsLaad.t > vast); d('keyup', 'f'); await raf(); const aan = !!vsBlast; await tot(() => !vsBlast); return [aan, ...weg(L), +vsLading.toFixed(1)]; };
        uit.klein = await spuw(0.7, 2); uit.groot = await spuw(1.25, 2); uit.een = await spuw(1.4, 1); uit.vroeg = await spuw(0.4, 2);
        // slagen rond een rol: [begonnen in de rol, erna]. n: zo vaak F voor de rol, na: dan F in de rol (deel van de rol), vast: en vasthouden
        const rondRol = async (n, na, vast) => {
          await klaar(); await tik('f'); await tot(() => vsKlap); if (n > 1) await tik('f'); if (n > 2){ await tot(() => vsKlap && vsKlap.slag === 2 && vsKlap.t >= vsKlap.K.raak); await tik('f'); }
          await tot(() => vsKlap && vsKlap.slag === (n > 2 ? 2 : 1) && vsKlap.t >= vsKlap.K.uit); await tik('v'); await tot(() => rol, 1); let v = vsKlap, in_ = 0, erna = 0; if (v) in_ = 9;
          if (na >= 0){ await tot(() => !rol || rol.t >= rolDuur() * na); if (vast) d('keydown', 'f'); else await tik('f'); }
          while (rol){ if (vsKlap && vsKlap !== v){ v = vsKlap; in_++; } await raf(); } const t = vsKlok; while (vsKlok - t < 0.6){ if (vsKlap && vsKlap !== v){ v = vsKlap; erna++; } if (vast && vsLaad && vsLaad.t > 0.3) erna = 'adem'; await raf(); }
          if (vast) d('keyup', 'f'); return [in_, erna]; };
        uit.rondRol = [await rondRol(1, -1), await rondRol(2, -1), await rondRol(3, -1), await rondRol(1, 0.1), await rondRol(1, 0.65), await rondRol(1, 0.1, true)];
        { await klaar(); await tik('f'); await tot(() => vsKlap); await tik('f'); await tot(() => vsKlap && vsKlap.slag === 2); await tik('f'); const v = vsKlap; await tot(() => vsKlap !== v); await wacht(0.2); uit.teveel = !!vsKlap; }
        // de rol door eigen vuur, en dan slaan, spuwen of stoten; een vuur telt een keer
        const door = async (l, tijdens) => { await klaar(); vsLading = l; world = 1.5 * A; vsKoolZet(-1, ph); await tot(() => vsKool.every(p => p.t > 0)); await tik('v'); await tot(() => rol); if (tijdens) await tijdens(); await tot(() => !rol); };
        await door(0); uit.gloed = [vsGloed > 2, vsPuntenNu() < 0.2]; rolKoel = 0; vsGloed = 0; d('keydown', 'ArrowRight'); await tik('v'); await tot(() => rol); d('keyup', 'ArrowRight'); await tot(() => !rol); uit.gloed.push(vsGloed <= 0);
        await door(0); vsKool.length = 0; L = [zet(0.7), zet(0.75), zet(0.8)]; await combo(); uit.empSlaan = [...weg(L), vsEmp, vsGloed <= 0]; await combo(); uit.empSlaan.push(9 - L[0].hp > 4 ? 'meer' : 'ver weg');
        await door(0); vsKool.length = 0; const li = zet(0.7), re = zet(-0.7); await tik('f'); await tot(() => vsKlap && vsKlap.t > 0.3); d('keydown', 'ArrowRight'); await tik('f'); await tot(() => vsKlap && vsKlap.slag === 2); d('keyup', 'ArrowRight'); await tot(() => !vsKlap); uit.tweeKanten = weg([li, re]);
        await door(1, async () => { d('keydown', 'f'); }); vsKool.length = 0; L = [zet(0.8), zet(1.6), zet(2.6)]; await tot(() => vsBlast, 1); d('keyup', 'f'); await raf(); await tot(() => !vsBlast); uit.empSpuw = [...weg(L), +vsLading.toFixed(1), vsGloed <= 0];
        await door(0); vsKool.length = 0; L = [zet(0.9), zet(1.5)]; let x0 = L.map(o => o.x); d('keydown', 'ArrowDown'); await wacht(0.1); d('keydown', 'ArrowLeft'); await raf(); await tik('f'); d('keyup', 'ArrowLeft'); d('keyup', 'ArrowDown'); await tot(() => L[0].stokStun > 0); await wacht(1.9); uit.empStoot = [...weg(L), ...L.map((o, i) => +((x0[i] - o.x) / A).toFixed(1))];
        await klaar(); L = [zet(0.9), zet(1.5)]; x0 = L.map(o => o.x); d('keydown', 'ArrowDown'); await wacht(0.1); d('keydown', 'ArrowLeft'); await raf(); await tik('f'); d('keyup', 'ArrowLeft'); d('keyup', 'ArrowDown'); await tot(() => L[0].stokStun > 0); await wacht(1.5); uit.stoot = [...weg(L), ...L.map((o, i) => +((x0[i] - o.x) / A).toFixed(1))];
        // het schild: tik een, klap twee, en de derde slag doodt; een seconde vuur kost een stuk, dan is een combo genoeg; en niet meer dan een stuk per vuur
        await klaar(); o = set('schildman', 0.7); await tik('f'); await tot(() => o.schild < 3); uit.schild = [o.schild]; await tik('f'); await tot(() => vsKlap && vsKlap.slag === 2); await tot(() => !vsKlap); uit.schild.push(o.schild, mpcLeeft(o)); o.x = playerX() - 0.7 * A; await tik('f'); await tot(() => vsKlap); await tot(() => !vsKlap); uit.schild.push(!mpcLeeft(o));
        await klaar(); o = set('schildman', 1.0); vsKoolZet(-1, ph); const plek = o.x; t = vsKlok; await tot(() => { o.x = plek; return o.schild < 3; }); uit.vuurSchild = [+(vsKlok - t).toFixed(1)]; await tot(() => { o.x = plek; return !vsKool.length; }); uit.vuurSchild.push(o.schild); o.state = 'loop'; o.frame = 0; o.x = playerX() - 0.7 * A; await combo(); uit.vuurSchild.push(!mpcLeeft(o));
        // projectielen in de straal
        await klaar(); d('keydown', 'f'); await tot(() => vsLaad && vsLaad.vol); d('keyup', 'f'); await tot(() => vsBlast && vsBlast.klank); const mk = v => ({ x: playerX() - v * A, h: ph + 0.6 * CHAR_H, vx: 0, vh: 0, t: 0, px: 0, ph: 0, van: null, st: 'vlieg' }); const n0 = vsVuur.length; krbPijlen.push(mk(1.2)); banDolken.push(mk(1.4)); venom.push({ ...mk(1), knock: 1, frame: 0 }); await wacht(0.35); uit.verbrand = [krbPijlen.length, banDolken.length, venom.length]; krbPijlen.length = banDolken.length = venom.length = 0;
        // drinken en opladen
        await klaar(); vsLading = 0; await tik('c'); await tot(() => vsDrinkT > 0); await tot(() => vsDrinkT <= 0); uit.drink = [Math.floor(vsLading), Math.round(vsDrinkKoel)]; await tik('c'); await wacht(0.2); uit.drink.push(vsDrinkT > 0); const l0 = vsLading; await wacht(1.5); uit.drink.push(+(1 / ((vsLading - l0) / 1.5)).toFixed(0)); await klaar(); await tik('c'); await wacht(0.2); uit.drink.push(vsDrinkT > 0);
        vsReset(); vsExtra = 1; vsNeem(2); uit.extra = [vsExtra, vsLading];
        const sprong = async l => { await klaar(); vsLading = l; d('keydown', 'ArrowUp'); await tot(() => !onGround && jump && jump.phase === 'air'); d('keyup', 'ArrowUp'); await tik('f'); await raf(); const n = vsKool.length; await tot(() => onGround && !jump && !vsVast()); return [n > 3, +vsLading.toFixed(1)]; };
        uit.sprong = [...await sprong(2), (await sprong(0.5))[0]];
        vsReset(); return uit;
      });
      r.tien = u; const J = JSON.stringify, wil = { tik: [0.75, 0, 0, 0], klap: [2.5, 0.5, 0.5, 0], laadtNiet: true, slagen: 3, slaatTerug: false, klein: [true, 1, 0, 0, 1.1], groot: [true, 2, 2, 2, 0], een: [true, 1, 0, 0, 0.1], vroeg: [false, 0, 0, 0, 2], gloed: [true, true, true], tweeKanten: [1, 3], verbrand: [0, 0, 0], extra: [0, 1], schild: [2, 0, true, true], drink: [1, 20, false, 15, false] };
      for (const k in wil) if (J(u[k]) !== J(wil[k]) && !(typeof wil[k][4] === 'number' && J(u[k].slice(0, 4)) === J(wil[k].slice(0, 4)) && Math.abs(u[k][4] - wil[k][4]) < 0.15)){ mis++; console.log('MIS tien.' + k, J(u[k]), 'verwacht', J(wil[k])); }
      const eis = (n, ok) => { if (!ok){ mis++; console.log('MIS tien.' + n, J(u[n])); } };
      // een toets die nastuitert geeft een slag, twee echte drukken geven er twee. Echte toetsen (vsStuitert telt alleen die), met de tussentijd vast in e.timeStamp
      u.stuiter = [];
      for (const na of [15, 90]){
        await page.evaluate(() => { for (const q of MPC_LIJSTEN) q.l().length = 0; vsReset(); invuln = 999; window._slagen = 0; if (!window._stuitTel){ window._stuitTel = vsKlapStart; vsKlapStart = (...a) => { window._slagen++; return window._stuitTel(...a); }; }
          if (!window._stuitOor){ window._stuitOor = 1; addEventListener('keydown', e => { if (e.key === 'f' && window._na) Object.defineProperty(e, 'timeStamp', { value: vsStuit.los + window._na }); }, true); } });
        await page.evaluate(() => { window._na = 0; }); await K.press('f'); await page.evaluate(n => { window._na = n; }, na); await K.press('f'); await page.waitForTimeout(2600);
        u.stuiter.push(await page.evaluate(() => { window._na = 0; return window._slagen; }));
      }
      eis('stuiter', J(u.stuiter) === '[1,2]');
      eis('rondRol', J(u.rondRol) === '[[0,0],[0,0],[0,0],[0,0],[0,1],[0,"adem"]]'); eis('teveel', !u.teveel); eis('comboT', u.comboT > 1.6 && u.comboT < 1.95); eis('tikT', u.tikT > 0.34 && u.tikT < 0.5); eis('klapT', u.klapT > 0.53 && u.klapT < 0.7); eis('empSlaan', J(u.empSlaan.slice(0, 5)) === '[4,1,1,0,true]'); eis('empSpuw', J(u.empSpuw.slice(0, 3)) === '[2,2,2]' && u.empSpuw[3] < 0.3 && u.empSpuw[4]);
      eis('empStoot', u.empStoot[0] === 0.5 && u.empStoot[1] === 0.5 && u.empStoot[3] > u.stoot[3] + 0.5); eis('stoot', u.stoot[0] === 0 && u.stoot[1] === 0 && u.stoot[2] > u.stoot[3] + 0.5); eis('vuurSchild', u.vuurSchild[0] > 0.8 && u.vuurSchild[0] < 1.6 && u.vuurSchild[1] === 2 && u.vuurSchild[2]); eis('sprong', u.sprong[0] && u.sprong[1] > 0.9 && u.sprong[1] < 1.3 && !u.sprong[2]);
      if (shots) for (const [n, l, e, g, max] of [['vol', 2, 0, 0], ['half', 1.4, 0, 0], ['leeg', 0.3, 0, 0], ['drie', 2.5, 0, 0, 3], ['extra', 2, 1, 0], ['gloed', 1, 0, 2.5]]){
        await page.evaluate(([l, e, g, max]) => { for (const q of MPC_LIJSTEN) q.l().length = 0; hurt = 0; level.vuur.max = max; vsReset(); world = 0; vsLading = l; vsExtra = e; vsGloed = g; }, [l, e, g, max]); await page.waitForTimeout(200); await page.screenshot({ path: path.join(shots, 'tien_' + n + '.png') }); await page.evaluate(() => { delete level.vuur.max; });
      }
    }
    if (i === 7){                                  // een vuurlading: de fakkel doet 1 en laadt, de blast raakt iedereen, een slok maakt hem groot, een treffer kost alleen de slok
      const u = await page.evaluate(async () => {
        const raf = () => new Promise(requestAnimationFrame), d = (t, key) => window.dispatchEvent(new KeyboardEvent(t, { key, bubbles: true })), A = islotA(), uit = {};
        const tot = async f => { const t = vsKlok; while (!f() && vsKlok - t < 5) await raf(); return !!f(); }, tik = async k => { d('keydown', k); await raf(); d('keyup', k); };
        const zet = (ver, hp = 9) => { sbSpawn('bandiet', -1, playerX() - ver * A); const o = islotVijanden().at(-1)[1]; o.x = playerX() - ver * A; o.hp = o.maxHp = hp; o.rust = 99; return o; };
        const klaar = async () => { await tot(() => !vsVast() && onGround && !jump && !rol && hurt <= 0); for (const q of MPC_LIJSTEN) q.l().length = 0; vsReset(); world = 0; facing = -1; rolKoel = 0; invuln = 999; await raf(); await raf(); };
        await klaar(); { const t = vsKlok; while (vsKlok - t < 1) await raf(); } vsLading = 0; let a = zet(0.8), b = zet(0.95); await tik('f'); await tot(() => vsKlap && vsKlap.t > 0.4); uit.slag1 = [9 - a.hp, 9 - b.hp]; uit.laadt = vsLading > 0.15 && vsLading < 0.35; await tik('f'); await tot(() => vsKlap && vsKlap.slag === 2 && vsKlap.t > 0.41); uit.slag2 = [9 - a.hp, 9 - b.hp];
        await klaar(); a = zet(0.7, 3); a.rust = 0; const t0 = vsKlok; while (mpcLeeft(a) && vsKlok - t0 < 8){ await tik('f'); await tot(() => vsKlap && vsKlap.t > 0.36 || !vsKlap); await raf(); } uit.bandiet = +(vsKlok - t0).toFixed(2);
        const spuw = async vol => { await klaar(); if (vol){ await tik('c'); uit.drinkt = await tot(() => vsDrinkT > 0); await tot(() => vsDrinkT <= 0); uit.vol = vsVol; } const L = [zet(0.7), zet(1.8), zet(2.7), zet(3.6)]; d('keydown', 'f'); await tot(() => vsBlast); await tot(() => !vsBlast); d('keyup', 'f'); return [...L.map(o => 9 - o.hp), vsLading < 0.2, vsVol]; };
        uit.spuw = await spuw(false); uit.groot = await spuw(true);
        d('keydown', 'f'); await tot(() => vsLaad); await tot(() => !vsLaad); uit.leeg = !vsBlast; d('keyup', 'f');   // de lading is op: geen tweede blast
        await klaar(); await tik('c'); await tot(() => vsDrinkT > 0.3); hurt = 0.2; await tot(() => vsDrinkT <= 0); uit.geraakt = [vsVol, vsLading]; hurt = 0;
        const sprong = async vol => { await klaar(); vsVol = vol; d('keydown', 'ArrowUp'); await tot(() => !onGround && jump && jump.phase === 'air'); d('keyup', 'ArrowUp'); await tik('f'); await tot(() => vsKool.length && onGround && !jump && !vsVast()); const p = vsKool.at(-1), r = [+((vsKool[0].x - p.x) / A).toFixed(1), p.duur, vsLading < 0.3], eind = p.x; facing = -1; await tik('v'); await tot(() => rol); await tot(() => !rol); r.push(+((eind - playerX()) / A).toFixed(1), vsGloed > 0); return r; };
        uit.sprong = await sprong(false); uit.grotesprong = await sprong(true);
        vsReset(); return uit;
      });
      r.acht = u; const J = JSON.stringify;
      if (J(u.slag1) !== '[1,0]' || !u.laadt || J(u.slag2) !== '[2,1]' || J(u.spuw) !== '[2,2,2,0,true,false]' || J(u.groot) !== '[3,3,3,3,true,false]' || !u.drinkt || !u.vol || !u.leeg || J(u.geraakt) !== '[false,1]' || u.bandiet > 4 || !u.sprong[2] || !u.sprong[4] || !u.grotesprong[4] || u.sprong[3] < 0.3 || u.grotesprong[3] < 0.3 || u.grotesprong[0] < u.sprong[0] + 0.7) mis++;
      if (shots){ for (const [naam, l, v] of [['laadt', 0.3, false], ['klaar', 1, false], ['vol', 1, true]]){ await page.evaluate(([l, v]) => { vsLading = l; vsVol = v; }, [l, v]); await page.waitForTimeout(150); await page.screenshot({ path: path.join(shots, 'acht_' + naam + '.png') }); }
        await page.evaluate(() => { vsLading = 1; vsVol = true; }); await K.down('f'); await page.waitForFunction(() => vsBlast && vsBlast.t > 0.25); await page.screenshot({ path: path.join(shots, 'acht_blast.png') }); await K.up('f'); }
    }
    if (i === 6){                                  // de korte Blast: 1 schade op elke afstand, en hij wankelt; de rol gaat door het hele vuur, langs wie erin staat
      const u = await page.evaluate(async () => {
        const raf = () => new Promise(requestAnimationFrame), d = (t, key) => window.dispatchEvent(new KeyboardEvent(t, { key, bubbles: true })), A = islotA(), uit = { spuw: [] };
        const tot = async f => { const t = vsKlok; while (!f() && vsKlok - t < 5) await raf(); return !!f(); }, leeg = () => { for (const q of MPC_LIJSTEN) q.l().length = 0; };
        const zet = ver => { sbSpawn('bandiet', -1, playerX() - ver * A); const o = islotVijanden().at(-1)[1]; o.x = playerX() - ver * A; o.hp = o.maxHp = 5; o.rust = 0; return o; };
        const klaar = () => tot(() => !vsVast() && !vsKlap && onGround && !jump && !rol);
        invuln = 999;
        for (const ver of [0.6, 1.2, 1.9]){ await klaar(); leeg(); world = 0; facing = -1; vsMond = 5; await raf(); d('keydown', 'f'); await tot(() => vsLaad && vsLaad.t > 0.3); const o = zet(ver); d('keyup', 'f'); await tot(() => o.hp < 5); uit.spuw.push([5 - o.hp, o.rust > 0.6]); await tot(() => !vsVast()); }
        await klaar(); leeg(); world = 0; facing = -1; rolKoel = 0; vsMond = 5; await raf();
        d('keydown', 'ArrowUp'); await tot(() => !onGround && jump && jump.phase === 'air'); d('keyup', 'ArrowUp'); d('keydown', 'f'); await raf(); d('keyup', 'f'); await tot(() => vsKool.some(p => p.t > 0.3)); await klaar();
        const eind = vsKool[vsKool.length - 1].x, o = zet(0); o.x = vsKool[3].x; o.rust = 99; facing = -1; uit.van = +(playerX() / A).toFixed(2); d('keydown', 'v'); await raf(); d('keyup', 'v'); uit.rolt = await tot(() => rol); await tot(() => !rol);
        uit.naar = +(playerX() / A).toFixed(2); uit.voorbij = +((eind - playerX()) / A).toFixed(2); uit.vijand = +((o.x - playerX()) / A).toFixed(2); uit.gloed = vsGloed > 0; uit.gewond = hurt > 0;
        leeg(); vsKool.length = 0; rolKoel = 0; await raf(); const x = world; d('keydown', 'v'); await raf(); d('keyup', 'v'); await tot(() => rol); await tot(() => !rol); uit.gewoon = Math.round(x - world);
        return uit;
      });
      r.zeven = u; if (!u.spuw.every(q => q[0] === 1 && q[1]) || !u.rolt || u.voorbij < 0.3 || u.voorbij > 1 || u.vijand < 0.3 || !u.gloed || u.gewond || Math.abs(u.gewoon - 340) > 12) mis++;
    }
    if (i === 4){                                  // de backjump verkoolt de grond, en de fontein komt
      const tot = f => page.waitForFunction(f, null, { timeout: 15000 }).then(() => true, () => false);
      await page.evaluate(() => { vsMond = 5; invuln = 99; }); await page.waitForTimeout(500); await K.press('ArrowUp'); await tot(() => !onGround && jump && jump.phase === 'air'); await K.press('f');
      r.kool = await tot(() => vsKool.length > 3 && !vsMuren.length); if (shots) await page.screenshot({ path: path.join(shots, 'level_5_kool.png') });
      await tot(() => onGround && !jump && !vsVast()); await page.evaluate(() => { vsMond = 5; }); await K.down('c'); await K.press('f', { delay: 30 }); r.fontein = await tot(() => !!vsFontein); await K.up('c');
      if (!r.kool || !r.fontein) mis++;
    }
    if (i === 10){                                 // de schouderstoot als core: charges en laden, links-rechts, niet opnieuw verdoven, en elke upgrade uit en aan
      r.keuze = await page.evaluate(() => {         // de keuze bij Play: alle drie standaard uit, los te zetten, en hij komt terug na opnieuw (Shift+O)
        const uit = [vsUp('momentum'), vsUp('bowling'), vsUp('harden')]; window.dispatchEvent(new KeyboardEvent('keydown', { key: 'O', shiftKey: true, bubbles: true })); const open = duoKeuzeOpen(), rijen = [...duoKeuzeEl.querySelectorAll('.dkrij')].filter(q => q.style.display !== 'none').length;
        document.querySelector('#dkvuurbowl button[data-w=aan]').click(); duoKeuzeStart(); const los = [vsUp('momentum'), vsUp('bowling'), vsUp('harden')]; duoKeuze.vuurBowling = 'uit'; return [...uit, open, rijen, ...los]; });
      await page.waitForFunction(() => running && !laadWacht); await page.waitForTimeout(600);
      const u = await page.evaluate(async deel => {
        const raf = () => new Promise(requestAnimationFrame), d = (t, key) => window.dispatchEvent(new KeyboardEvent(t, { key, bubbles: true })), A = islotA(), uit = {}, S = VS.schouders;
        const tot = async (f, max = 6) => { const t = vsKlok; while (!f() && vsKlok - t < max) await raf(); return !!f(); }, tik = async k => { d('keydown', k); await raf(); d('keyup', k); }, wacht = async s => { const t = vsKlok; while (vsKlok - t < s) await raf(); };
        const set = (k, ver, hp = 9) => { sbSpawn(k, -1, playerX() - ver * A); const o = islotVijanden().at(-1)[1]; o.x = playerX() - ver * A; if (k === 'bandiet') o.hp = o.maxHp = hp; o.rust = 99; if (k === 'schildman'){ o.stil = 99; o.cool = 99; } return o; }, zet = (ver, hp) => set('bandiet', ver, hp), weg = L => L.map(o => 9 - o.hp), rond = n => +(+n).toFixed(2);
        const up = (...aan) => { for (const n in VS_UP) duoKeuze[VS_UP[n]] = aan.includes(n) ? 'aan' : 'uit'; };
        const klaar = async (...aan) => { d('keyup', 'ArrowDown'); d('keyup', 'ArrowLeft'); d('keyup', 'ArrowRight'); await tot(() => !vsVast() && onGround && !jump && !rol && hurt <= 0); for (const q of MPC_LIJSTEN) q.l().length = 0; vsReset(); up(...aan); world = 0; facing = -1; rolKoel = 0; invuln = 999; invulnStil = 999; await raf(); await raf(); };
        const stoot = async (kant = 'ArrowLeft') => { d('keydown', 'ArrowDown'); await wacht(0.08); d('keydown', kant); await raf(); const v = vsStoot; await tik('f'); await raf(); const aan = !!vsStoot && vsStoot !== v; d('keyup', kant); d('keyup', 'ArrowDown'); return aan; }, los = () => tot(() => !vsStoot);
        const combo = async () => { await tik('f'); await tot(() => vsKlap); await tik('f'); await tot(() => vsKlap && vsKlap.slag === 2); await tot(() => !vsKlap); };
        // charges: twee op zak, de derde kan niet, en ze laden een voor een
        let t = 0, L, x0;
        if (deel === 0){
        await klaar(); uit.charges = [vsStootN, await stoot()]; t = vsKlok; await los(); uit.charges.push(vsStootN, await stoot()); await los(); uit.charges.push(vsStootN, await stoot());
        await tot(() => vsStootN === 1, 12); uit.laadT = [rond(vsKlok - t)]; uit.charges.push(vsStootN); await tot(() => vsStootN === 2, 12); uit.laadT.push(rond(vsKlok - t)); await wacht(0.2); uit.charges.push(vsStootN, vsStootKoel);
        }
        if (deel === 1){
        // de basis: de voorste 1,5 s verdoofd en verder weg, wie erachter staat wankelt maar even; geen schade
        await klaar(); L = [zet(1.0), zet(1.6)]; x0 = L.map(o => o.x); L.forEach(o => o.rust = 9); await stoot(); await tot(() => L[0].stokStun > 0); t = vsKlok; uit.basis = [L[1].stokStun > 0, rond(L[1].rust)]; await tot(() => !(L[0].stokStun > 0)); uit.stunT = rond(vsKlok - t); uit.basis.push(...weg(L)); uit.duw = L.map((o, i) => rond((x0[i] - o.x) / A));
        await klaar(); L = [zet(1.0), zet(1.6)]; L[1].rust = 0.5; await stoot(); await tot(() => L[0].stokStun > 0); { const t = vsKlok; await tot(() => L[1].rust <= 0); uit.wankel = rond(vsKlok - t); }   // de hapering van de klap telt voor hem mee
        // niet opnieuw verdoven: de tweede stoot duwt hem, maar zijn stun loopt gewoon af
        for (const k of ['bandiet', 'schildman', 'hyena', 'kruisboogbandiet']){ await klaar(); const o = set(k, 1.0), hp = o.hp; if (k !== 'bandiet') o.rust = 9; await stoot(); await tot(() => o.stokStun > 0); t = vsKlok; await tot(() => vsKlok - t > 0.45); vsStoot = null; o.x = playerX() - 0.9 * A; o.knock = o.knockV = o.shoveV = 0; const x1 = o.x; await stoot(); await tot(() => vsStoot && vsStoot.raak); const bij = o.stokStun; await wacht(0.25); const ver = (x1 - o.x) / A; await tot(() => !(o.stokStun > 0)); uit['niet_' + k] = [rond(vsKlok - t), rond(bij), rond(ver), hp - o.hp]; }
        // links-rechts: de andere kant op begint de tweede al na het rammen, dezelfde kant op pas na los
        for (const kant of ['ArrowRight', 'ArrowLeft']){ await klaar(); await stoot(); const een = vsStoot; t = vsKlok - vsStoot.t; d('keydown', 'ArrowDown'); d('keydown', kant); while (vsStoot === een || !vsStoot){ if (vsKlok - t > 3) break; await tik('f'); if (vsKlap){ break; } } uit['na_' + kant] = [rond(vsKlok - t), vsStoot && vsStoot !== een ? vsStoot.kant : 0, vsStootN]; }
        { await klaar(); L = [zet(1.0), zet(-0.4)]; await stoot(); await tot(() => vsStoot.raak); await stoot('ArrowRight'); await tot(() => vsStoot && vsStoot.kant === 1); await tot(() => L[1].stokStun > 0, 1.5); uit.beide = [L[0].stokStun > 0, L[1].stokStun > 0, vsStootN]; }
        // na de rol door vuur: de hele rij vliegt en brandt, en het kost een charge
        await klaar(); world = 1.5 * A; vsKoolZet(-1, ph); await tot(() => vsKool.every(p => p.t > 0)); await tik('v'); await tot(() => rol); await tot(() => !rol); vsKool.length = 0; L = [zet(0.9), zet(1.5)]; x0 = L.map(o => o.x); await stoot(); await tot(() => L[0].stokStun > 0); await wacht(1.9); uit.emp = [...weg(L), vsStootN, ...L.map((o, i) => rond((x0[i] - o.x) / A))];
        }
        if (deel === 2){
        // Momentum: uit, aan, twee vijanden in een klap, alleen de tik, een klap in de lucht, en een charge die ervan vol raakt
        const mom = async (up, n, doe = combo) => { await klaar(...up); for (let i = 0; i < n; i++) zet(0.7 + i * 0.05); vsStootN = 0; vsStootKoel = 8; const t = vsKlok; await doe(); return rond(8 - vsStootKoel - (vsKlok - t)); };
        const tikken = async () => { await tik('f'); await tot(() => vsKlap); await tot(() => !vsKlap); };
        uit.momentum = [await mom([], 1), await mom(['momentum'], 1), await mom(['momentum'], 3), await mom(['momentum'], 1, tikken), await mom(['momentum'], 0)]; uit.momentum.push(vsStootN);
        await klaar('momentum'); zet(0.7); vsStootN = 0; vsStootKoel = 2.2; await combo(); uit.vol = [vsStootN, vsStootKoel > 8 && vsStootKoel <= 10];
        // Bowling: de voorste ramt er hooguit drie, een keer per stoot
        const bowl = async (...up) => { await klaar(...up); const L = [1.0, 2.0, 2.25, 2.5, 2.7].map(v => zet(v)), x0 = L[0].x; L.slice(1).forEach(o => o.rust = 9); await stoot(); await tot(() => L[0].stokStun > 0); await wacht(0.9); return [weg(L), L.map(o => o.stokStun > 0), rond((x0 - L[0].x) / A)]; };
        uit.bowlUit = await bowl(); uit.bowlAan = await bowl('bowling');
        // Harden: alleen na de laatste charge, een seconde vanaf los, en ook echt onaantastbaar
        const hard = async (n, ...up) => { await klaar(...up); vsStootN = n; vsStootKoel = n < 2 ? 9 : 0; await stoot(); invuln = invulnStil = 0; await los(); await raf(); const t = vsKlok, aan = vsHard > 0; await wacht(0.3); const l0 = lives; hurtPlayer(true, 1); const heel = lives === l0 && hurt <= 0; let duur = 0; if (aan){ await tot(() => vsHard <= 0); duur = rond(vsKlok - t); } if (hurt > 0){ hurt = 0; knock = 0; } lives = l0; return [aan, heel, duur]; };
        uit.hard = [await hard(1), await hard(2, 'harden'), await hard(1, 'harden')];
        await klaar('harden'); vsStootN = 1; vsStootKoel = 9; await stoot(); invuln = invulnStil = 0; await los(); await raf(); zet(0.7); await tik('f'); uit.hardSlaan = [await tot(() => vsKlap, 0.3), vsHard > 0.5, invuln > 0];
        // alle drie samen
        await klaar('momentum', 'bowling', 'harden'); vsStootN = 1; vsStootKoel = 6; L = [zet(1.0), zet(1.9)]; L[1].rust = 9; await stoot(); await tot(() => L[0].stokStun > 0); await los(); await raf(); uit.samen = [L[1].hp, vsHard > 0]; const k0 = vsStootKoel, t2 = vsKlok; L[0].x = playerX() - 0.7 * A; await combo(); uit.samen.push(rond(k0 - vsStootKoel - (vsKlok - t2)));
        }
        // het vak op de balk
        await klaar(); const vak = () => { const v = BALK.find(b => b.id === 'vuurstoot'), q = v.staat(); return [q.zien, q.tel, q.klaar, rond(q.p), Math.ceil(q.sec), v.el.querySelector('u').textContent]; };
        await raf(); uit.vak = [vak()]; vsStootN = 1; vsStootKoel = 5; await raf(); await raf(); uit.vak.push(vak()); vsStootN = 0; vsStootKoel = 7.5; await raf(); await raf(); uit.vak.push(vak());
        await klaar(); return uit;
      }, deel);
      r.elf = u; const J = JSON.stringify, eis = (n, doe) => { if (r[n] === undefined && u[n] === undefined) return; if (!doe()){ mis++; console.log('MIS elf.' + n, J(u[n] === undefined ? r[n] : u[n])); } }, bij = (a, b, m = 0.12) => Math.abs(a - b) <= m;
      eis('keuze', () => J(r.keuze) === '[false,false,false,true,4,false,true,false]');
      eis('charges', () => J(u.charges) === '[2,true,1,true,0,false,1,2,0]'); eis('laadT', () => bij(u.laadT[0], 10, 0.3) && bij(u.laadT[1], 20, 0.4)); eis('basis', () => !u.basis[0] && u.basis[2] === 0 && u.basis[3] === 0); eis('stunT', () => bij(u.stunT, 1.5)); eis('duw', () => u.duw[0] > u.duw[1] + 0.3 && u.duw[1] > 0.1); eis('wankel', () => u.wankel > 0.4 && u.wankel < 0.65);
      for (const k of ['bandiet', 'schildman', 'hyena', 'kruisboogbandiet']) eis('niet_' + k, () => bij(u['niet_' + k][0], 1.5, 0.15) && u['niet_' + k][1] > 0.1 && (k === 'hyena' || u['niet_' + k][2] > 0.2) && u['niet_' + k][3] === 0);
      eis('na_ArrowRight', () => bij(u.na_ArrowRight[0], 0.66, 0.08) && u.na_ArrowRight[1] === 1 && u.na_ArrowRight[2] === 0); eis('na_ArrowLeft', () => bij(u.na_ArrowLeft[0], 1.03, 0.1) && u.na_ArrowLeft[1] === -1); eis('beide', () => u.beide[1] && u.beide[2] === 0);
      eis('emp', () => u.emp[0] === 0.5 && u.emp[1] === 0.5 && u.emp[2] === 1 && u.emp[4] > 0.8); eis('momentum', () => [0, 1, 1, 0, 0].every((w, n) => bij(u.momentum[n], w, 0.06)) && u.momentum[5] === 0); eis('vol', () => J(u.vol) === '[1,true]');
      eis('bowlUit', () => J(u.bowlUit[0]) === '[0,0,0,0,0]'); eis('bowlAan', () => J(u.bowlAan[0]) === '[0,0.5,0.5,0.5,0]' && J(u.bowlAan[1]) === J(u.bowlUit[1]) && u.bowlAan[2] > u.bowlUit[2]);
      eis('hard', () => !u.hard[0][0] && !u.hard[0][1] && !u.hard[1][0] && !u.hard[1][1] && u.hard[2][0] && u.hard[2][1] && bij(u.hard[2][2], 1)); eis('hardSlaan', () => J(u.hardSlaan) === '[true,true,true]'); eis('samen', () => u.samen[0] === 8.5 && u.samen[1] && bij(u.samen[2], 1, 0.06));
      eis('vak', () => J(u.vak.map(q => [q[0], q[1], q[2], q[4], q[5]])) === '[[true,2,true,0,"2"],[true,1,false,0,"1"],[true,0,false,8,"0"]]' && [1, 0.5, 0.25].every((w, n) => bij(u.vak[n][3], w, 0.03)));
      if (deel === 0){
      // de tang: loop erheen, blijf staan zodra ze er zijn, en meet wanneer de eerste van elke kant bij hem is
      r.tang = await page.evaluate(async () => {
        const raf = () => new Promise(requestAnimationFrame), d = (t, key) => window.dispatchEvent(new KeyboardEvent(t, { key, bubbles: true })), A = islotA();
        for (const q of MPC_LIJSTEN) q.l().length = 0; for (const s of level.spawns) s.used = s.x > -11000; vsReset(); world = -9800; d('keydown', 'ArrowLeft'); let t = vsKlok; while (bandieten.length < 4 && vsKlok - t < 5) await raf(); d('keyup', 'ArrowLeft');
        const n = bandieten.length, zij = bandieten.map(b => Math.sign(b.x - playerX())), waar = Math.round(world), bij = {}; t = vsKlok; while ((!bij.l || !bij.r) && vsKlok - t < 9){ invuln = 1; for (const b of bandieten){ const k = b.x < playerX() ? 'l' : 'r'; if (!bij[k] && Math.abs(b.x - playerX()) < 1.2 * A) bij[k] = +(vsKlok - t).toFixed(2); } await raf(); }
        return { n, links: zij.filter(z => z < 0).length, waar, ...bij }; });
      if (r.tang.n !== 4 || r.tang.links !== 2 || !(Math.abs(r.tang.l - r.tang.r) < 0.6)){ mis++; console.log('MIS elf.tang', J(r.tang)); }
      if (shots) await page.screenshot({ path: path.join(shots, 'elf_tang.png') });
      const beeld = async (naam, wacht, n, ups, doe) => {
        await page.evaluate(([n, ups]) => { for (const q of MPC_LIJSTEN) q.l().length = 0; for (const s of level.spawns) s.used = true; vsReset(); for (const k in VS_UP) duoKeuze[VS_UP[k]] = ups.includes(k) ? 'aan' : 'uit'; world = -500; facing = -1; hurt = 0; invuln = 0; lives = 5; vsStootN = n; vsStootKoel = n < 2 ? 6 : 0; const A = islotA(); for (const v of [1.1, 1.7, 2.6]){ sbSpawn('bandiet', -1, playerX() - v * A); const o = islotVijanden().at(-1)[1]; o.x = playerX() - v * A; o.rust = 9; o.face = 1; } }, [n, ups]);
        await page.waitForTimeout(250); await K.down('ArrowDown'); await K.down('ArrowLeft'); await K.press('f'); await page.waitForFunction(wacht, null, { polling: 'raf' }); await K.up('ArrowLeft'); await K.up('ArrowDown'); await page.evaluate(() => { paused = true; }); await page.screenshot({ path: path.join(shots, 'elf_' + naam + '.png') }); await page.evaluate(() => { paused = false; }); await page.waitForTimeout(1500);
      };
      if (shots){
        await beeld('stoot_raak', 'vsStoot && vsStoot.raak && vsStoot.t > 0.5', 2, []); await beeld('stoot_na', 'vsStoot && vsStoot.t > 0.9', 2, []); await beeld('bowling', 'vsBowls.length && vsBowls[0].geraakt.size > 2', 2, ['bowling']);
        await beeld('harden_begin', 'vsHard > 0 && vsHard < 0.88', 1, ['harden']); await beeld('harden_half', 'vsHard > 0 && vsHard < 0.5', 1, ['harden']); await beeld('harden_eind', 'vsHard > 0 && vsHard < 0.2', 1, ['harden']);
        for (const [n, k] of [[2, 0], [1, 4], [0, 7]]){ await page.evaluate(([n, k]) => { vsStootN = n; vsStootKoel = k; }, [n, k]); await page.waitForTimeout(80); await page.locator('#actiebalk').screenshot({ path: path.join(shots, 'elf_balk_' + n + '.png') }); }
      }
      }
    }
    if (i === 11){                                 // Mwenge 12: Mega scorched (deel 0), Momentum (deel 1) en de schouderduw (deel 2), elk aan en uit
      r.keuze = await page.evaluate(() => {         // de keuze bij Play: standaard allebei aan, los te zetten, en hij komt terug na opnieuw (Shift+O)
        const aan = [vsMega(), vsVaartAan(), vsDuw()]; window.dispatchEvent(new KeyboardEvent('keydown', { key: 'O', shiftKey: true, bubbles: true })); const open = duoKeuzeOpen(), rijen = [...duoKeuzeEl.querySelectorAll('.dkrij')].filter(q => q.style.display !== 'none').length;
        document.querySelector('#dkvuurmega button[data-w=uit]').click(); duoKeuzeStart(); const los = [vsMega(), vsVaartAan(), vsDuw()]; duoKeuze.vuurMega = 'aan'; return [...aan, open, rijen, ...los, vsSchouders(), vsStootN === undefined]; });
      await page.waitForFunction(() => running && !laadWacht); await page.waitForTimeout(600);
      const u = await page.evaluate(async deel => {
        const raf = () => new Promise(requestAnimationFrame), d = (t, key) => window.dispatchEvent(new KeyboardEvent(t, { key, bubbles: true })), A = islotA(), uit = {}, rond = n => +(+n).toFixed(2);
        const tot = async (f, max = 6) => { const t = vsKlok; while (!f() && vsKlok - t < max) await raf(); return !!f(); }, tik = async k => { d('keydown', k); await raf(); d('keyup', k); }, wacht = async s => { const t = vsKlok; while (vsKlok - t < s) await raf(); };
        const zet = (ver, hp = 9, rust = 99) => { sbSpawn('bandiet', -1, playerX() - ver * A); const o = islotVijanden().at(-1)[1]; o.x = playerX() - ver * A; o.hp = o.maxHp = hp; o.rust = rust; return o; }, weg = L => L.map(o => rond(9 - o.hp));
        const klaar = async (mega = true, vaart = true, duw = true) => { d('keyup', 'ArrowDown'); duoKeuze.vuurDuw = duw ? 'aan' : 'uit'; for (const k of ['ArrowUp', 'ArrowLeft', 'ArrowRight', 'f']) d('keyup', k); await tot(() => !vsVast() && onGround && !jump && !rol && hurt <= 0); for (const q of MPC_LIJSTEN) q.l().length = 0; for (const s of level.spawns) s.used = true; vsReset(); duoKeuze.vuurMega = mega ? 'aan' : 'uit'; duoKeuze.vuurVaart = vaart ? 'aan' : 'uit'; world = 0; facing = -1; rolKoel = 0; invuln = 999; invulnStil = 999; await raf(); await raf(); };
        if (deel === 0){
          const sprong = async () => { const n = vsKool.length; d('keydown', 'ArrowUp'); await tot(() => !onGround && jump && jump.phase === 'air'); d('keyup', 'ArrowUp'); await tik('f'); await raf(); const aan = !!vsTerug; await tot(() => onGround && !jump && !vsVast()); return [aan, vsKool.length - n]; };
          const maat = L => L.length ? rond((Math.max(...L.map(p => p.x)) - Math.min(...L.map(p => p.x))) / A) : 0, rand = L => rond((Math.max(...L.map(p => p.x + p.R * 1.1)) - Math.min(...L.map(p => p.x - p.R * 1.1))) / A);
          // backjump, erdoorheen rollen, omdraaien en weer een backjump: over het oude vuur heen. l: zoveel vuurpunten aan het begin
          const rij = async (l, mega) => { await klaar(mega); vsLading = l; facing = -1; await sprong(); const oud = vsKool[0].vuur, gewoon = vsKool.slice(); await tot(() => vsKool.every(p => p.t > 0)); facing = -1; rolKoel = 0; await tik('v'); await tot(() => rol); await tot(() => !rol);
            const gloed = rond(vsGloed), t0 = vsKlok; facing = 1; const [aan, n] = await sprong(); return { oud, gewoon, gloed, aan, n, t0, nieuw: vsKool.filter(p => p.vuur !== oud) }; };
          // 1. mega aan, twee punten: lengte, duur, de versterking is op, het oude vuur is weg waar mega ligt
          let q = await rij(2, true), M = q.nieuw;
          uit.gewoon = [maat(q.gewoon), rand(q.gewoon), q.gewoon[0].duur]; uit.mega = [maat(M), rand(M), M[0].duur, !!M[0].vuur.mega, M[0].vuur.op, q.aan, q.gloed > 2, vsGloed, rond(vsLading)];
          { const l = Math.min(...M.map(p => p.x - p.R)), rr = Math.max(...M.map(p => p.x + p.R)); uit.stapel = [vsKool.filter(p => p.vuur === q.oud && p.x > l && p.x < rr).length, vsKool.filter(p => p.vuur === q.oud).length]; }
          await tot(() => vsKool.some(p => p.vuur.mega && p.t > 0.2)); uit.slow0 = filterTraagTot;
          // 2. schade per tik en het tempo: een bandiet die midden in mega staat, op de plek waar het oude vuur lag
          { const mid = M[4].x, o = zet(0); o.x = mid; const hp = [], t = vsKlok; let h = o.hp; while (vsKlok - t < 2.4){ if (o.hp < h){ hp.push([rond(h - o.hp), rond(vsKlok - t)]); h = o.hp; } await raf(); } uit.megaTik = hp; uit.megaTraag = vsPlasTraagK(o); for (const q of MPC_LIJSTEN) q.l().length = 0; }
          // 3. erdoorheen rollen: helemaal, en geen nieuwe versterking
          { await tot(() => !vsVast() && onGround && !jump); const eind = Math.max(...M.map(p => p.x)); facing = 1; rolKoel = 0; d('keydown', 'ArrowRight'); await tik('v'); const rolt = await tot(() => rol, 1); d('keyup', 'ArrowRight'); await tot(() => !rol); uit.megaRol = [rolt, rond((playerX() - eind) / A), vsGloed, M[0].vuur.op]; }
          await tot(() => !vsKool.some(p => p.vuur.mega), 9); uit.megaDuur = rond(vsKlok - q.t0); uit.slow = filterTraagTot - uit.slow0;
          // 4. zonder tweede vuurpunt: geen sprong, geen vuur, en de versterking blijft
          q = await rij(1, true); uit.geenPunt = [q.aan, q.n, vsGloed > 0, q.nieuw.length, rond(vsLading)];
          // 5. mega uit: de tweede backjump is een gewone, de versterking blijft staan (zoals in Mwenge 10) en het oude vuur blijft liggen
          q = await rij(2, false); uit.megaUit = [q.aan, maat(q.nieuw), q.nieuw[0].duur, !!q.nieuw[0].vuur.mega, q.nieuw[0].vuur.op, vsGloed > 0, vsKool.filter(p => p.vuur === q.oud).length === q.gewoon.length];
          { const o = zet(0); o.x = q.nieuw[3].x; const hp = [], t = vsKlok; let h = o.hp; while (vsKlok - t < 2.4){ if (o.hp < h){ hp.push([rond(h - o.hp), rond(vsKlok - t)]); h = o.hp; } await raf(); } uit.gewoonTik = hp; }
          // 6. een bandiet die er helemaal doorheen loopt: hoe lang is hij bezig en wat kost het hem
          const loop = async mega => { let L; if (mega){ const q = await rij(2, true); L = q.nieuw; } else { await klaar(false); facing = 1; await sprong(); L = vsKool.slice(); }
            const r0 = Math.max(...L.map(p => p.x)), l0 = Math.min(...L.map(p => p.x)), o = zet(0, 9, 0); o.x = r0 + 0.5 * A; o.face = -1; const z0 = ZICHT_AAN; ZICHT_AAN = false; let tin = 0, tuit = 0; const t = vsKlok, in_ = () => L.some(p => vsKool.includes(p) && p.t >= 0 && vsPlasOp(p, o));
            while (vsKlok - t < 12 && !(tin && !in_() && o.x < l0)){ invuln = 999; if (in_()){ if (!tin) tin = vsKlok; tuit = vsKlok; } if (tin && !vsKool.some(p => L.includes(p))) break; await raf(); }
            const door = o.x < l0, tijd = rond(tuit - tin); await wacht(0.9); ZICHT_AAN = z0; return { door, tijd, schade: rond(9 - o.hp), afstand: rond((playerX() - l0) / -A) }; };
          uit.loopGewoon = await loop(false); uit.loopMega = await loop(true);
        }
        if (deel === 1){
          const slag = async o => { const h = o.hp, v = vsKlap; await tik('f'); await tot(() => vsKlap && vsKlap !== v); const b = vsKlap, snel = !!b.vaart; await tot(() => o.hp < h || vsKlap !== b, 2); return [rond(b.w), snel, o.hp < h]; };
          const combo = async o => { const t = vsKlok, a = await slag(o), b = await slag(o); await tot(() => !vsKlap); return { tik: a[0], klap: b[0], heel: rond(vsKlok - t), snel: [a[1], b[1]], raak: [a[2], b[2]], klaar: rond(vsVaart) }; };
          const bij = o => { o.x = playerX() - 0.7 * A; o.knock = o.knockV = o.shoveV = 0; };
          // 1. zonder en met: de eerste combo is gewoon en zet het klaar, de tweede is 20% sneller, de derde niet nog sneller
          for (const aan of [false, true]){ await klaar(true, aan); const o = zet(0.7, 40), L = []; for (let n = 0; n < 3; n++){ bij(o); L.push(await combo(o)); } uit[aan ? 'met' : 'zonder'] = L; uit[aan ? 'metSchade' : 'zonderSchade'] = rond(40 - o.hp); }
          // 2. het staat 3 s klaar vanaf de treffer van de klap
          { await klaar(); const o = zet(0.7, 40); const v = await combo(o); const rest = vsVaart; await tot(() => vsVaart <= 0, 5); uit.duur = [rond(VS.vaart.duur - v.klaar), rond(rest), rond(vsVaart)]; bij(o); const c = await combo(o); uit.naDuur = c.snel; }
          // 3. weg na een misser: de tik in de lucht, of de klap in de lucht
          { await klaar(); const o = zet(0.7, 40); await combo(o); const voor = vsVaart > 0; o.x = playerX() - 9 * A; await tik('f'); await tot(() => vsKlap); const snel = !!vsKlap.vaart; await tot(() => !vsKlap); uit.misTik = [voor, snel, vsVaart, vsVaartCombo]; }
          { await klaar(); const o = zet(0.7, 40); await combo(o); bij(o); await slag(o); o.x = playerX() - 9 * A; await tik('f'); await tot(() => vsKlap && vsKlap.slag === 2); const snel = !!vsKlap.vaart; await tot(() => !vsKlap); uit.misKlap = [snel, vsVaart, vsVaartCombo]; }
          // 4. weg na een treffer op Amir
          { await klaar(); const o = zet(0.7, 40); await combo(o); const voor = vsVaart > 0, l0 = lives; invuln = invulnStil = 0; hurtPlayer(true, 1); await raf(); await raf(); uit.geraakt = [voor, lives < l0, vsVaart]; lives = l0; hurt = 0; knock = 0; invuln = 999; }
          // 5. een rol laat het staan; een klap op een schild telt als raak
          { await klaar(); const o = zet(0.7, 40); await combo(o); o.x = playerX() - 9 * A; rolKoel = 0; await tik('v'); await tot(() => rol); await tot(() => !rol); uit.naRol = vsVaart > 0; }
          { await klaar(); sbSpawn('schildman', -1, playerX() - 0.8 * A); const o = islotVijanden().at(-1)[1]; o.x = playerX() - 0.8 * A; o.rust = 99; o.stil = 99; o.cool = 99; await tik('f'); await tot(() => vsKlap); await tik('f'); await tot(() => vsKlap && vsKlap.slag === 2); await tot(() => !vsKlap); uit.schild = vsVaart > 0; }
          // 6. de vlam op de fakkel en de toon van de uithaal; de versterking na de rol gaat voor
          { await klaar(); const o = zet(0.7, 40); const m0 = rond(vsVlamPunt()); await combo(o); await wacht(0.3); uit.vlam = [m0, rond(vsVlamPunt()), vsVaartToon()]; vsGloed = 2; uit.vlam.push(vsVaartToon(), vsVlamPunt() > 1.45); vsGloed = 0;
            bij(o); await tik('f'); await tot(() => vsKlap); uit.haal = [rond(vsKlap.K.haal[1] / VS.punten.tik.haal[1]), VS.punten.tik.tijd[3][0], rond(vsKlap.K.tijd[3][0])]; await tot(() => !vsKlap); }
          // 7. alleen de slagen: lopen, spuwen en de stoot blijven even snel
          uit.rest = [VS.punten.tik.tijd[5][0], VS.punten.klap.tijd[5][0], VS.punten.groot, VS.ritme.stoot.los];
        }
        if (deel === 2){
          const stoot = async () => { d('keydown', 'ArrowDown'); await wacht(0.08); d('keydown', 'ArrowLeft'); await raf(); await tik('f'); await raf(); const aan = !!vsStoot; d('keyup', 'ArrowLeft'); d('keyup', 'ArrowDown'); return aan; };
          // vier bandieten: de voorste op 1,0 Amir, dan op 1,5 en 2,0 en een op 3,4 (buiten het bereik, en te ver achter de vorige voor de oude rij)
          const proef = async (duw, emp) => { await klaar(true, true, duw); if (emp){ world = 1.5 * A; vsKoolZet(-1, ph); await tot(() => vsKool.every(p => p.t > 0)); await tik('v'); await tot(() => rol); await tot(() => !rol); vsKool.length = 0; }
            const L = [1.0, 1.5, 2.0, 3.4].map(v => zet(v)), x0 = L.map(o => o.x), w0 = world; L.forEach(o => o.rust = 9); const aan = await stoot(), t = vsKlok; await tot(() => L[0].stokStun > 0, 2); const tk = vsKlok, stun = L.map(o => rond(o.stokStun || 0)), ver = L.map(() => 0), meet = () => { L.forEach((o, i) => ver[i] = Math.max(ver[i], rond((x0[i] - o.x) / A))); return false; }; await tot(() => meet() || !vsStoot); const duur = rond(vsKlok - t), reis = rond((w0 - world) / A);
            await tot(() => meet() || !(L[0].stokStun > 0)); const stunT = rond(vsKlok - tk); await wacht(emp ? 1.2 : 0.3); return { aan, stun, stunT, duur, reis, ver, schade: weg(L), koel: rond(vsStootKoel), gloed: vsGloed }; };
          uit.duwUit = await proef(false); uit.duwAan = await proef(true); uit.duwUitEmp = await proef(false, true); uit.duwAanEmp = await proef(true, true);
          // mis: niemand binnen de sprong, dan gebeurt er niets met wie verder staat
          { await klaar(); const o = zet(2.6); o.rust = 9; await stoot(); await tot(() => !vsStoot); uit.duwMis = [o.stokStun > 0, weg([o])[0]]; }
        }
        await klaar(); return uit;
      }, deel);
      r.twaalf = u; const J = JSON.stringify, eis = (n, doe) => { if (r[n] === undefined && u[n] === undefined) return; if (!doe()){ mis++; console.log('MIS twaalf.' + n, J(u[n] === undefined ? r[n] : u[n])); } }, bij = (a, b, m = 0.05) => Math.abs(a - b) <= m;
      eis('keuze', () => J(r.keuze) === '[true,true,true,true,4,false,true,true,false,false]');
      // Mega: 3,4 Amir lang (gewoon 2,0 van hart tot hart), 6,5 s, 0,5 per tik om de 0,7 s, tempo 50%
      eis('gewoon', () => bij(u.gewoon[0], 1.96) && u.gewoon[2] === 4.5); eis('mega', () => bij(u.mega[0], 3.36) && J(u.mega.slice(2, 8)) === '[6.5,true,true,true,true,0]' && u.mega[8] < 0.3);
      eis('stapel', () => u.stapel[0] === 0); eis('megaTik', () => u.megaTik.length === 3 && u.megaTik.every(q => q[0] === 0.5) && bij(u.megaTik[1][1] - u.megaTik[0][1], 0.7, 0.06) && u.megaTraag === 0.5);
      eis('megaRol', () => u.megaRol[0] && u.megaRol[1] > 0.3 && u.megaRol[2] === 0 && u.megaRol[3] === true); eis('megaDuur', () => bij(u.megaDuur, 6.5 + 0.3, 0.45)); eis('slow', () => u.slow === 0);
      eis('geenPunt', () => J(u.geenPunt.slice(0, 4)) === '[false,0,true,0]' && u.geenPunt[4] < 0.3); eis('megaUit', () => u.megaUit[0] && bij(u.megaUit[1], 1.96) && J(u.megaUit.slice(2)) === '[4.5,false,false,true,true]'); eis('gewoonTik', () => u.gewoonTik.length >= 3 && u.gewoonTik.every(q => q[0] === 0.25));
      eis('loopGewoon', () => u.loopGewoon.door && u.loopGewoon.schade > 0); eis('loopMega', () => u.loopMega.door && u.loopMega.tijd > u.loopGewoon.tijd + 0.5 && u.loopMega.schade >= 1 && u.loopMega.schade <= 2.5);
      // Momentum: 0,4 en 0,6 s worden 0,32 en 0,48 s, de combo 1,75 wordt 1,4 s; nooit sneller; 3 s klaar
      eis('zonder', () => u.zonder.every(c => bij(c.tik, 0.4) && bij(c.klap, 0.6) && !c.snel[0] && !c.snel[1] && c.klaar === 0));
      eis('met', () => bij(u.met[0].tik, 0.4) && bij(u.met[0].klap, 0.6) && !u.met[0].snel[0] && u.met[0].klaar > 2.4 && [1, 2].every(n => bij(u.met[n].tik, 0.32) && bij(u.met[n].klap, 0.48) && u.met[n].snel[0] && u.met[n].snel[1]) && bij(u.met[2].tik, u.met[1].tik, 0.03) && bij(u.met[2].heel, u.met[1].heel, 0.1) && u.met[1].heel < u.met[0].heel - 0.25 && u.metSchade === u.zonderSchade);
      eis('duur', () => bij(u.duur[0], 0.45, 0.08) && u.duur[2] === 0); eis('naDuur', () => J(u.naDuur) === '[false,false]');
      eis('misTik', () => J(u.misTik) === '[true,true,0,false]'); eis('misKlap', () => J(u.misKlap) === '[true,0,false]'); eis('geraakt', () => J(u.geraakt) === '[true,true,0]'); eis('naRol', () => u.naRol === true); eis('schild', () => u.schild === true);
      // de schouderduw: uit is de stoot van Mwenge 10 (de rij, 2 s, de voorste het verst); aan gaat iedereen binnen 2 Amir mee, even ver en 1,5 s, en Amir duwt 0,4 Amir verder door
      eis('duwUit', () => u.duwUit.aan && u.duwUit.stun.slice(0, 3).every(v => v > 1.8) && u.duwUit.stun[3] === 0 && bij(u.duwUit.stunT, 2, 0.2) && u.duwUit.ver[0] > u.duwUit.ver[1] + 0.5 && J(u.duwUit.schade) === '[0,0,0,0]');
      eis('duwAan', () => u.duwAan.aan && u.duwAan.stun.slice(0, 3).every(v => v > 1.3 && v <= 1.5) && u.duwAan.stun[3] === 0 && bij(u.duwAan.stunT, 1.5, 0.2) && Math.abs(u.duwAan.ver[0] - u.duwAan.ver[2]) < 0.25 && u.duwAan.ver[0] > u.duwUit.ver[0] && u.duwAan.ver[3] === 0 && J(u.duwAan.schade) === '[0,0,0,0]'
        && u.duwAan.reis > u.duwUit.reis + 0.35 && u.duwAan.duur > u.duwUit.duur + 0.1 && u.duwAan.koel > 4);
      eis('duwUitEmp', () => J(u.duwUitEmp.schade) === '[0.5,0.5,0.5,0]' && u.duwUitEmp.gloed === 0); eis('duwAanEmp', () => J(u.duwAanEmp.schade) === '[0.5,0.5,0.5,0]' && u.duwAanEmp.ver[0] > u.duwAan.ver[0] + 0.3 && u.duwAanEmp.ver[2] > u.duwAan.ver[2] + 0.3 && u.duwAanEmp.gloed === 0);
      eis('duwMis', () => J(u.duwMis) === '[false,0]');
      eis('vlam', () => u.vlam[1] > u.vlam[0] * 1.1 && u.vlam[2] && !u.vlam[3] && u.vlam[4]); eis('haal', () => u.haal[0] === 1.3 && u.haal[1] === 0.4 && u.haal[2] === 0.32); eis('rest', () => J(u.rest) === '[0.7,1.05,1.2,1]');
      if (deel === 0 && shots){                    // gewone en mega verkoolde grond naast elkaar, en de fakkel met en zonder Momentum
        const stil = async naam => { await page.evaluate(() => { paused = true; }); await page.screenshot({ path: path.join(shots, 'twaalf_' + naam + '.png') }); await page.evaluate(() => { paused = false; }); };
        await page.evaluate(() => { for (const q of MPC_LIJSTEN) q.l().length = 0; vsReset(); world = -400; facing = -1; invuln = 999; const A = islotA(); vsKoolZet(-1, ph); const x = world; world += 0.6 * A; vsKoolZet(1, ph, { tot: VS.mega.tot, duur: VS.mega.duur }, true); world = x + 0.3 * A; });
        for (const [naam, t] of [['grond_vroeg', 350], ['grond', 1500], ['grond_laat', 2300]]){ await page.waitForTimeout(t === 350 ? 350 : t - (naam === 'grond' ? 350 : 1500)); await stil(naam); }
        await page.waitForTimeout(4500);
        // de echte volgorde: backjump, rol, backjump; een afdruk op het moment van leggen
        await page.evaluate(() => { vsReset(); world = -400; facing = -1; rolKoel = 0; }); await K.press('ArrowUp'); await page.waitForFunction(() => !onGround && jump && jump.phase === 'air'); await K.press('f'); await page.waitForFunction(() => onGround && !jump && !vsVast() && vsKool.every(p => p.t > 0)); await K.press('v'); await page.waitForFunction(() => rol); await page.waitForFunction(() => !rol);
        await stil('versterkt'); await page.evaluate(() => { facing = 1; }); await K.down('ArrowRight'); await K.press('ArrowUp'); await page.waitForFunction(() => !onGround && jump && jump.phase === 'air'); await K.up('ArrowRight'); await K.press('f'); await page.waitForFunction(() => vsTerug && vsTerug.t > 0.12, null, { polling: 'raf' }); await stil('mega_leggen'); await page.waitForFunction(() => onGround && !jump && !vsVast()); await page.waitForTimeout(500); await stil('mega_ligt');
        // de fakkel: gewoon, met Momentum klaar, en versterkt na de rol
        await page.evaluate(() => { for (const q of MPC_LIJSTEN) q.l().length = 0; vsReset(); world = -400; facing = -1; }); await page.waitForTimeout(700); await stil('fakkel_gewoon');
        await page.evaluate(() => { vsVaart = 3; }); await page.waitForTimeout(500); await page.evaluate(() => { vsVaart = 3; }); await stil('fakkel_momentum');
        await K.down('ArrowLeft'); await page.waitForTimeout(500); await page.evaluate(() => { vsVaart = 3; }); await stil('fakkel_momentum_loopt'); await page.evaluate(() => { vsVaart = 0; }); await page.waitForTimeout(400); await stil('fakkel_gewoon_loopt'); await K.up('ArrowLeft');
        await page.evaluate(() => { vsVaart = 0; vsGloed = 2.5; }); await page.waitForTimeout(400); await page.evaluate(() => { vsGloed = 2.5; }); await stil('fakkel_versterkt'); await page.evaluate(() => { vsGloed = 0; });
      }
    }
    if (i === 12){                                 // Mwenge 13: Strong shoulders, Both shoulders, Momentum, en het inademen in de vuurblokjes
      r.keuze = await page.evaluate(() => {
        const aan = ['sterk', 'beide', 'vaart'].map(vsBashUp); window.dispatchEvent(new KeyboardEvent('keydown', { key: 'O', shiftKey: true, bubbles: true })); const open = duoKeuzeOpen(), rijen = [...duoKeuzeEl.querySelectorAll('.dkrij')].filter(q => q.style.display !== 'none').length, licht = duoKeuzeEl.querySelectorAll('#dkvuursterk .on, #dkvuurbeide .on, #dkvuurbashvaart .on').length;
        document.querySelector('#dkvuursterk button[data-w=uit]').click(); duoKeuzeStart(); const los = ['sterk', 'beide', 'vaart'].map(vsBashUp); duoKeuze.vuurSterk = 'aan'; return [...aan, open, rijen, ...los, licht]; });
      await page.waitForFunction(() => running && !laadWacht); await page.waitForTimeout(600);
      const u = await page.evaluate(async () => {
        const raf = () => new Promise(requestAnimationFrame), d = (t, key) => window.dispatchEvent(new KeyboardEvent(t, { key, bubbles: true })), A = islotA(), uit = {}, rond = n => +(+n).toFixed(2);
        const tot = async (f, max = 6) => { const t = vsKlok; while (!f() && vsKlok - t < max) await raf(); return !!f(); }, tik = async k => { d('keydown', k); await raf(); d('keyup', k); }, wacht = async s => { const t = vsKlok; while (vsKlok - t < s) await raf(); };
        const zet = (ver, soort = 'bandiet') => { sbSpawn(soort, -1, playerX() - ver * A); const o = islotVijanden().at(-1)[1]; o.x = playerX() - ver * A; o.hp = o.maxHp = 40; o.rust = 99; return o; };
        const klaar = async (sterk = true, beide = true, vaart = true) => { for (const k of ['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'f']) d('keyup', k); await tot(() => !vsVast() && onGround && !jump && !rol && hurt <= 0); for (const q of MPC_LIJSTEN) q.l().length = 0; for (const s of level.spawns) s.used = true;
          duoKeuze.vuurSterk = sterk ? 'aan' : 'uit'; duoKeuze.vuurBeide = beide ? 'aan' : 'uit'; duoKeuze.vuurBashVaart = vaart ? 'aan' : 'uit'; vsReset(); world = 0; facing = -1; rolKoel = 0; invuln = invulnStil = 999; await raf(); await raf(); };
        const stoot = async (kant = 'ArrowLeft') => { d('keydown', 'ArrowDown'); await wacht(0.08); d('keydown', kant); await raf(); await tik('f'); await raf(); const aan = !!vsStoot; d('keyup', kant); d('keyup', 'ArrowDown'); return aan; };
        // vier bandieten op 1,0, 1,5, 2,0 en 3,4 Amir. vuur: een strook van a tot b Amir voor hem; emp: na de rol door vuur
        const proef = async (sterk, vuur, emp) => { await klaar(sterk); const L = [1.0, 1.5, 2.0, 3.4].map(v => zet(v)), x0 = L.map(o => o.x); if (vuur){ vsKoolZet(-1, ph, { van: vuur[0], tot: vuur[1], duur: 9 }); await tot(() => vsKool.every(p => p.t > 0)); } if (emp) vsGloed = 2;
          const aan = await stoot(), t = vsKlok; await tot(() => L[0].stokStun > 0, 2); const raak = rond(vsKlok - t), wp = world, stun = L.map(o => rond(o.stokStun || 0)); await tot(() => !vsStoot); const duur = rond(vsKlok - t); await wacht(0.7);
          const pl = L.map(o => o.x), in_ = o => vsKool.some(p => vsPlasOp(p, o)); return { aan, raak, duur, stun, ver: L.map((o, i) => rond((x0[i] - o.x) / A)), kluit: rond((pl[0] - pl[2]) / A), inVuur: L.slice(0, 3).map(in_), klaar: vsVaart > 0, koel: rond(vsStootKoel) }; };
        uit.uit = await proef(false); uit.sterk = await proef(true); uit.vuur = await proef(true, [1.6, 3.8]); uit.emp = await proef(true, [1.6, 3.8], true); uit.dicht = await proef(true, [0.6, 2.8], true);
        // zes binnen het bereik: precies 4 mee (VS.bash.sterk.aantal), de verste twee staan er nog en zijn niet verdoofd; zonder Strong shoulders geen grens nodig
        { await klaar(); const L = [0.8, 1, 1.2, 1.4, 1.6, 1.8].map(v => zet(v)), x0 = L.map(o => o.x); await stoot(); await tot(() => L[0].stokStun > 0, 2); const stun = L.map(o => o.stokStun > 0); await tot(() => !vsStoot); await wacht(0.5); uit.zes = { stun, ver: L.map((o, i) => rond((x0[i] - o.x) / A)) }; }
        // de echte volgorde: backjump, vijanden komen, stoot, rol erdoorheen, stoot terug
        { await klaar(); d('keydown', 'ArrowUp'); await tot(() => !onGround && jump && jump.phase === 'air'); d('keyup', 'ArrowUp'); await tik('f'); await tot(() => onGround && !jump && !vsVast()); const t = vsKlok; const L = [0.9, 1.2, 1.5].map(v => zet(v)); const in_ = o => vsKool.some(p => vsPlasOp(p, o));
          const a = await stoot(); await tot(() => !vsStoot); await wacht(0.25); const een = L.map(in_); facing = -1; rolKoel = 0; d('keydown', 'ArrowLeft'); await tik('v'); const rolt = await tot(() => rol); d('keyup', 'ArrowLeft'); await tot(() => !rol); const gloed = vsGloed > 0, voorbij = L.map(o => rond((o.x - playerX()) / A)); const b = await stoot('ArrowRight'); await tot(() => !vsStoot); await wacht(0.25);
          uit.kring = { a, een, rolt, gloed, voorbij, b, twee: L.map(in_), tijd: rond(vsKlok - t), vuurRest: vsKool.length ? rond(vsKool[0].duur - vsKool[0].t) : 0, n: vsStootN }; }
        // het vuur laait op (VS.bash.laai): precies een tik extra voor wie in het vuur belandt. Het gewone branden staat zolang uit. Buiten het vuur niets, en een schild houdt het tegen
        { const B = VS.brand.begin; VS.brand.begin = 99; for (const [n, sterk, vuur, soort] of [['laai', true, [1.6, 3.8]], ['laaiBasis', false, [1.6, 3.8]], ['laaiNaast', true, null], ['laaiSchild', true, [1.6, 3.8], 'schildman']]){ await klaar(sterk); const o = zet(1, soort); o.hp = o.maxHp = 40; if (vuur){ vsKoolZet(-1, ph, { van: vuur[0], tot: vuur[1], duur: 9 }); await tot(() => vsKool.every(p => p.t > 0)); }
          await stoot(); await tot(() => o.stokStun > 0, 2); const v0 = vsLaaien.length; await tot(() => !vsLaaien.length, 3); const a = rond(40 - o.hp); await wacht(0.4); uit[n] = [v0, a, rond(40 - o.hp), vsKool.some(p => vsPlasOp(p, o))]; } VS.brand.begin = B; }
        // de charges: twee, een voor een 8 s; en zonder de upgrade een met 8 s
        { await klaar(); uit.charges = [vsStootN]; await stoot(); await tot(() => !vsStoot); const t = vsKlok; await stoot(); uit.charges.push(vsStootN); await tot(() => vsStootN === 1, 10); await tot(() => vsStootN === 2, 10); uit.charges.push(rond(vsKlok - t)); await klaar(true, false); await stoot(); await tot(() => !vsStoot); uit.charges.push(await stoot(), rond(vsStootKoel)); d('keyup', 'f'); }
        // Momentum: na een rake stoot loopt de combo snel, na een misser niet, en niet als hij uit staat
        const icoon = () => { const q = document.querySelector('#buffrij [data-naam=Momentum]'); return q ? q.textContent || 'leeg' : null; };
        for (const [n, aan, ver] of [['mom', true, 0.9], ['momUit', false, 0.9], ['momMis', true, 6]]){ await klaar(true, true, aan); zet(ver); await stoot(); await tot(() => !vsStoot); const over = rond(vsVaart); await raf(); await raf(); const vak = icoon(); await tik('f'); await tot(() => vsKlap); uit[n] = [over, !!vsKlap.vaart, vak]; await tot(() => !vsKlap); }
        // het vakje van Momentum: telt af en gaat weg als de tijd om is, na een treffer op Amir, na een misser en na een reset; in de snelle combo blijft het staan
        { const vers = async s => { await klaar(); vsVaartZet(s); await raf(); await raf(); }, V = uit.vakje = {}; await vers(1.5); V.telt = [icoon()]; await wacht(0.8); V.telt.push(icoon()); await wacht(0.9); V.telt.push(icoon());
          await vers(5); hurt = 0.2; await raf(); await raf(); await raf(); V.raak = icoon(); hurt = 0; await vers(5); vsReset(); await raf(); await raf(); V.reset = icoon();
          await vers(5); await tik('f'); await tot(() => vsKlap); await tot(() => !vsKlap); await raf(); await raf(); V.mis = icoon();
          await vers(0.3); zet(0.8); await tik('f'); await tot(() => vsKlap && vsVaart <= 0, 3); await raf(); await raf(); V.combo = [!!vsKlap, icoon()]; }
        // de spuw: te vroeg los is niets, na 0,6 s klein, na 1,2 s groot; met een punt blijft het klein; hij gaat nooit vanzelf af
        for (const [n, l, s] of [['vroeg', 2, 0.4], ['klein', 2, 0.8], ['groot', 2, 1.4], ['een', 1, 1.6], ['lang', 2, 4]]){ await klaar(); vsLading = l; d('keydown', 'f'); await wacht(s); const vast = !!vsLaad; d('keyup', 'f'); await raf(); uit['spuw_' + n] = [vast, vsBlast ? vsBlast.B.groot ? 'groot' : 'klein' : 'niets']; await tot(() => !vsVast()); }
        uit.slow = filterTraagTot; await klaar(); return uit;
      });
      r.dertien = u; const J = JSON.stringify, bij = (a, b, m = 0.05) => Math.abs(a - b) <= m, eis = (n, ok) => { if (!ok){ mis++; console.log('MIS dertien.' + n, J(u[n] === undefined ? r[n] : u[n])); } };
      eis('keuze', J(r.keuze) === '[true,true,true,true,4,false,true,true,3]');
      eis('uit', u.uit.aan && u.uit.ver[0] > u.uit.ver[1] + 0.5 && u.uit.duur < 0.85); eis('sterk', u.sterk.kluit < 0.6 && u.sterk.ver[0] > u.sterk.ver[2] + 0.5 && u.sterk.ver[3] === 0 && u.sterk.stun[2] > 1.3 && u.sterk.duur < 0.95);
      for (const n of ['vuur', 'emp', 'dicht']) eis(n, u[n].inVuur.every(Boolean)); eis('emp', u.emp.stun[0] > 1.8);
      eis('zes', J(u.zes.stun) === '[true,true,true,true,false,false]' && u.zes.ver[3] > 0.3 && Math.abs(u.zes.ver[4]) < 0.05 && Math.abs(u.zes.ver[5]) < 0.05);
      eis('kring', u.kring.a && u.kring.b && u.kring.een.every(Boolean) && u.kring.twee.every(Boolean) && u.kring.gloed && u.kring.vuurRest > 1.5 && u.kring.n === 0);
      eis('laai', J(u.laai) === '[1,0.25,0.25,true]'); eis('laaiBasis', J(u.laaiBasis) === '[1,0.25,0.25,true]'); eis('laaiNaast', J(u.laaiNaast) === '[1,0,0,false]'); eis('laaiSchild', J(u.laaiSchild) === '[1,0,0,true]');
      eis('charges', u.charges[0] === 2 && u.charges[1] === 0 && u.charges[2] > 14 && u.charges[2] < 16.5 && u.charges[3] === false && u.charges[4] > 6);
      eis('mom', u.mom[1] && u.mom[0] > 4 && u.mom[2] === '5'); eis('momUit', !u.momUit[1] && u.momUit[2] === null); eis('momMis', !u.momMis[1] && u.momMis[2] === null);
      eis('vakje', J(u.vakje) === '{"telt":["2","1",null],"raak":null,"reset":null,"mis":null,"combo":[true,"leeg"]}');
      for (const [n, w] of [['vroeg', 'niets'], ['klein', 'klein'], ['groot', 'groot'], ['een', 'klein'], ['lang', 'groot']]) eis('spuw_' + n, J(u['spuw_' + n]) === J([true, w]));
      if (shots){ await page.evaluate(() => { vsReset(); world = -400; vsVaartZet(5); }); await page.hover('#buffrij [data-naam=Momentum]'); await page.waitForTimeout(1300); if (!await page.evaluate(() => getComputedStyle(document.querySelector('#buffrij [data-naam=Momentum]'), '::after').content.includes('faster'))){ mis++; console.log('MIS dertien.uitleg'); } await page.screenshot({ path: path.join(shots, 'dertien_momentum.png') }); }
      // de gevechten: komt de kruisboog echt in je rug?
      r.rug = await page.evaluate(async () => { const uit = []; for (const x of [-8000, -13800]){ for (const q of MPC_LIJSTEN) q.l().length = 0; for (const s of level.spawns) s.used = s.x !== x; for (const s of level.spawns) s.armed = false; world = x + 900; invuln = 999; const t = vsKlok; while (vsKlok - t < 1) await new Promise(requestAnimationFrame); uit.push([islotVijanden().length, kruisbogen.map(o => o.x > playerX())]); } for (const q of MPC_LIJSTEN) q.l().length = 0; return uit; });
      if (J(r.rug) !== '[[4,[true]],[6,[true]]]'){ mis++; console.log('MIS dertien.rug', J(r.rug)); }
      if (shots) for (const [naam, l, t] of [['adem_klein', 2, 0.45], ['adem_groot_loopt', 2, 0.95], ['adem_groot', 2, 1.35], ['adem_een', 1, 0.95]]){
        await page.evaluate(l => { vsReset(); world = -400; facing = -1; invuln = 0; invulnStil = 0; vsLading = l; }, l); await page.waitForTimeout(300); await K.down('f'); await page.waitForFunction(t => vsLaad && vsLaad.t > t, t, { polling: 'raf' }); await page.evaluate(() => { paused = true; }); await page.screenshot({ path: path.join(shots, 'dertien_' + naam + '.png') }); await page.evaluate(() => { paused = false; }); await K.up('f'); await page.waitForFunction(() => !vsVast());
      }
    }
    const e = [['embers', false], ['drank', false], ['contact', false], ['contact', true], ['contact', true], ['geen', true], ['geen', true], ['geen', true], ['geen', true], ['geen', true], ['geen', true], ['geen', true], ['geen', true]][i];
    const ok = mis === mis0 && r.aan && r.ontwerp === (i >= 4) && r.fakkel === (i >= 4 ? 'zwaar' : 'snel') && !r.sandbox && r.soort === e[0] && r.rol === e[1] && (i >= 5 ? !r.plassen && !r.embers : i ? r.plassen > 1 && r.contact === (i > 1) : r.embers > 1);
    if (!ok) mis++; console.log(ok ? 'OK  ' : 'MIS ', JSON.stringify(r)); await page.close();
  };
  const een = Number(process.argv[3]);              // alleen dit level (1 tot 13), anders alle dertien
  const elf = () => Promise.all([0, 1, 2].map(q => rit(10, q))), twaalf = () => Promise.all([0, 1, 2].map(q => rit(11, q)));
  if (een === 11) await elf(); else if (een === 12) await twaalf(); else if (een) await rit(een - 1); else { await Promise.all([0, 1].map(rit)); await Promise.all([2, 3].map(rit)); await Promise.all([4, 5].map(rit)); await Promise.all([6, 7].map(rit)); await rit(8); await rit(9); await elf(); await twaalf(); await rit(12); }
  console.log(fouten.size ? [...fouten].join('\n') : 'geen fouten'); await browser.close(); srv.close(); process.exit(mis || fouten.size ? 1 : 0);
});
