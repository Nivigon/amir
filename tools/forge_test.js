// De Forge torch in Mwenge 15 (VS.punten.forge): inademen, schade, de lange vlam en zijn geluid, wie geraakt is slaat niet, en de spuw na een rake klap.
// node tools/forge_test.js [map voor de afdrukken, of -] [deel 1 tot 6]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), shots = process.argv[2] && process.argv[2] !== '-' ? process.argv[2] : null;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => {
  const p = decodeURIComponent(q.url.split('?')[0]);
  fs.readFile(path.join(ROOT, p), (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  if (shots) fs.mkdirSync(shots, { recursive: true });
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), fouten = new Set(); let mis = 0;
  const meld = (ok, wat, bij) => { console.log((ok ? 'ok   ' : 'MIS  ') + wat + (bij === undefined ? '' : '  ' + JSON.stringify(bij))); if (!ok) mis++; };
  const open = async () => {
    const page = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
    page.on('pageerror', e => fouten.add('fout: ' + e.message)); page.on('response', r => { if (r.status() >= 400) fouten.add(r.status() + ' ' + r.url()); });
    await page.goto('http://127.0.0.1:' + srv.address().port + '/index.html', { timeout: 90000 }); await page.waitForFunction(() => typeof VUUR_LEVELS !== 'undefined', null, { timeout: 90000 }); await page.waitForTimeout(1500);
    await page.evaluate(() => { showMenu('menuLab'); document.getElementById('btnVuur').click(); document.getElementById('cardsVuur').children[VUUR_LEVELS.indexOf(VUUR_15)].click(); document.getElementById('btnplayVuur').click(); });
    await page.waitForTimeout(500); page.keuze = await page.evaluate(() => { const o = duoKeuzeOpen(), z = ['dkvuurforge', 'dkvuurdirect', 'dkvuursterk'].map(i => document.getElementById(i).offsetParent !== null); if (o) duoKeuzeStart(); if (!running) beginPlay('normal'); return [o, ...z]; });
    await page.waitForFunction(() => running && !laadWacht && vuurAan() && Object.keys(VG.k).every(n => vgBuf[n] && vgBuf[n] !== 'laadt'), null, { timeout: 90000 });
    await page.evaluate(() => {
      window.FT = { A: islotA(), raf: () => new Promise(requestAnimationFrame), d: (t, key) => window.dispatchEvent(new KeyboardEvent(t, { key, bubbles: true })) };
      FT.tot = async (f, m = 6) => { const t = vsKlok; while (!f() && vsKlok - t < m) await FT.raf(); return !!f(); };
      FT.wacht = async s => { const t = vsKlok; while (vsKlok - t < s) await FT.raf(); };
      FT.tik = async () => { FT.d('keydown', 'f'); await FT.raf(); FT.d('keyup', 'f'); };
      FT.klaar = async () => { FT.d('keyup', 'f'); await FT.tot(() => !vsVast() && onGround && !jump && !rol && hurt <= 0); for (const q of MPC_LIJSTEN) q.l().length = 0; vsReset(); lives = 5; world = 0; facing = -1; duckT = 0; invuln = 0; await FT.raf(); await FT.raf(); };
      FT.zet = (k, d, hp = 9, rust = 99) => { sbSpawn(k, -1, playerX() - d * FT.A); const o = islotVijanden().at(-1)[1]; o.x = playerX() - d * FT.A; o.hp = o.maxHp = hp; if ('rust' in o) o.rust = rust; return o; };
    });
    return page;
  };
  const rit = [async () => {                       // de getallen, het geluid en de keuze
    const page = await open(); meld(page.keuze.join() === 'true,true,true,false', 'het keuzescherm toont alleen zijn eigen twee schakelaars', page.keuze);
    const u = await page.evaluate(async () => {
      const uit = {}, { zet, klaar, tot, raf, d, tik, wacht } = FT, start = AudioBufferSourceNode.prototype.start; let duur = 0;
      AudioBufferSourceNode.prototype.start = function(){ if (this.buffer.duration > 0.7 && this.buffer.duration < 3) duur = this.buffer.duration / this.playbackRate.value; return start.apply(this, arguments); };
      for (const forge of ['aan', 'uit']) for (const groot of [false, true]){
        duoKeuze.vuurForge = forge; await klaar(); invuln = 99; const L = [zet('bandiet', 0.6), zet('bandiet', 1.5), zet('bandiet', 2.6)]; duur = 0; d('keydown', 'f'); await tot(() => vsLaad); const t = vsKlok;
        await tot(() => vsLaad && (groot ? vsLaad.groot : vsLaad.vol)); const adem = +(vsKlok - t).toFixed(2), p = vsPuntenNu(); d('keyup', 'f'); await tot(() => vsBlast); const t1 = vsKlok; await tot(() => !vsBlast); 
        uit[forge + (groot ? ' groot' : ' klein')] = { adem, punten: +(p - vsPuntenNu()).toFixed(1), schade: L.map(o => 9 - o.hp), blast: +(vsKlok - t1).toFixed(2), geluid: +duur.toFixed(2) };
      }
      // wie er pas laat in loopt: 0,4 s na het begin van de vlam. De vlam van de gewone fakkel is dan weg
      for (const forge of ['aan', 'uit']){ duoKeuze.vuurForge = forge; await klaar(); invuln = 99; vsPuntBlast({ groot: true }); await tot(() => vsBlast.t > 0.44); const o = zet('bandiet', 1.5); await tot(() => !vsBlast); uit['laat ' + forge] = 9 - o.hp; }
      duoKeuze.vuurForge = duoKeuze.vuurDirect = 'aan'; return uit;
    });
    console.log(JSON.stringify(u, null, 1)); const a = u['aan klein'], b = u['aan groot'], c = u['uit klein'], e = u['uit groot'], bij = (x, y) => Math.abs(x - y) < 0.06;
    meld(bij(a.adem, 0.45) && bij(b.adem, 0.9) && bij(c.adem, 0.6) && bij(e.adem, 1.2), 'inademen 0,45 en 0,9 s; uit 0,6 en 1,2 s');
    meld(a.schade.join() === '1,0,0' && b.schade.join() === '2,2,2' && c.schade.join() === '1,0,0' && e.schade.join() === '2,2,2', 'schade 1 en 2, net als de gewone fakkel');
    meld(bij(b.blast, 0.78) && bij(e.blast, 0.52) && bij(a.blast, 0.52), 'alleen de grote vlam is langer'); meld(b.geluid - e.geluid > 0.2, 'en zijn geluid ook', [b.geluid, e.geluid]);
    meld(u['laat aan'] === 2, 'wie laat in de lange vlam loopt is ook raak', [u['laat aan'], u['laat uit']]);
  }, ...[['bandiet', 'schildman'], ['hyena1', 'kooiman'], ['zweepman', 'kruisboogbandiet']].map(soorten => async () => {   // midden in zijn aanval geraakt: geen klap op Amir zolang de spuw duurt. Voor 0,08 s is het vuur nog niet uit zijn mond: die klap was hem voor
    const page = await open(), u = await page.evaluate(async soorten => {
      const { A, zet, klaar, tot, raf } = FT, uit = [];
      for (const k of soorten) for (const groot of [true, false]) for (const ver of [0.6, 1.2, 2.2]){
        await klaar(); const o = zet(k, 1.5, 9, 0); if (k === 'hyena1'){ o.wacht = 0; hyStorm(o); } const rust = ['run', 'loop', 'walk', 'drag', 'duw', 'idle'], s0 = o.state; if (k !== 'hyena1') await tot(() => !rust.includes(o.state) && o.state !== s0 && (o.frame || 0) >= 3 || hurt > 0, 4);
        if (hurt > 0){ await tot(() => hurt <= 0); invuln = 0; } o.x = playerX() - ver * A; const st = o.state + ':' + Math.round(o.frame || 0), x0 = o.x, w0 = world; lives = 5; invuln = 0; vsPuntBlast({ groot }); const b = vsBlast, t0 = vsKlok; let au = null, weg = 0;
        while (vsKlok - t0 < 1.6 && au === null){ if (hurt > 0) au = +(vsKlok - t0).toFixed(2); weg = Math.max(weg, (x0 - o.x) / A); await raf(); }
        uit.push({ k, groot, ver, st, raak: b.geraakt.has(o), au, weg: +weg.toFixed(1) });
      }
      return uit;
    }, soorten);
    for (const q of u) meld(q.au === null || q.au < 0.08 || q.au > (q.groot ? 0.78 : 0.52), `${q.k} ${q.groot ? 'groot' : 'klein'} op ${q.ver}`, q);
  }), async () => {                                // de spuw na de klap, met de echte toets
    const page = await open(), K = page.keyboard;
    const reeks = async (vast, meer = () => {}, hp = 3) => {
      await page.evaluate(async hp => { await FT.klaar(); invuln = 99; window.o = FT.zet('bandiet', 0.8, hp); }, hp); await page.evaluate(meer);
      await K.press('f', { delay: 40 }); await page.waitForFunction(() => vsKlap && vsKlap.t > 0.2); await K.down('f'); if (!vast){ await page.waitForTimeout(60); await K.up('f'); }
      const r = await page.evaluate(async () => { await FT.tot(() => vsKlap && vsKlap.slag === 2); const t = vsKlok, p = vsPuntenNu(); const spuwt = await FT.tot(() => vsBlast, 1.3), t1 = vsKlok; if (window.foto) await FT.tot(() => vsBlast.t > 0.14); return { spuwt, na: +(t1 - t).toFixed(2), punten: +(p - vsPuntenNu()).toFixed(1) }; });
      if (vast === 'foto' && shots) await page.screenshot({ path: path.join(shots, 'na_de_klap.png') });
      Object.assign(r, await page.evaluate(async () => { await FT.tot(() => !vsVast()); return { dood: !mpcLeeft(o), hp: o.hp }; })); await K.up('f'); return r;
    };
    let r = await reeks('foto'); meld(r.spuwt && r.dood && r.punten > 0.9, 'tik, klap, F vast: de spuw komt erachteraan en de bandiet is dood', r);
    r = await reeks(false); meld(!r.spuwt && !r.dood, 'F los: geen spuw', r);
    r = await reeks(true, () => { vsLading = 0; }); meld(!r.spuwt, 'zonder vuurpunt: geen spuw', r);
    r = await reeks(true, () => { o.x -= 5 * FT.A; }); meld(!r.spuwt, 'een klap die mist: geen spuw', r);
    r = await reeks(true, () => { duoKeuze.vuurDirect = 'uit'; }); meld(!r.spuwt, 'met de schakelaar uit: geen spuw', r); await page.evaluate(() => { duoKeuze.vuurDirect = 'aan'; });
    if (shots) for (const [n, t] of [['vlam_vroeg', 0.2], ['vlam_laat', 0.52], ['vlam_na', 0.72]]){ await page.evaluate(async t => { await FT.klaar(); invuln = 99; for (const v of [0.6, 1.5, 2.4]) FT.zet('bandiet', v); vsPuntBlast({ groot: true }); await FT.tot(() => vsBlast.t > t); }, t); await page.screenshot({ path: path.join(shots, n + '.png') }); }
  }, async () => {                                 // de aambeeldslag: gloeien, meteen de zware klap, omvallen, schild en kooi
    const page = await open(), foto = async n => { if (shots) await page.screenshot({ path: path.join(shots, n + '.png') }); };
    const zet = (rij, groot, uit) => page.evaluate(async ([rij, groot, uit]) => {
      duoKeuze.vuurForge = uit ? 'uit' : 'aan'; await FT.klaar(); invuln = 99; window.L = rij.map(([k, v, hp]) => FT.zet(k, v, hp)); vsPuntBlast({ groot }); await FT.tot(() => !vsBlast); return L.map(o => +(o.gloei || 0).toFixed(1));
    }, [rij, groot, uit]);
    const slag = () => page.evaluate(async () => { invuln = 99; const g = vsGloeiVoor(-1), x = L.map(o => o.x); await FT.tik(); await FT.tot(() => vsKlap); const slag = vsKlap && vsKlap.slag; await FT.tot(() => vsKlap && vsKlap.geraakt.size || !vsKlap); const raak = !!vsKlap; window.X0 = x; return { doel: L.indexOf(g), slag, raak }; });
    let g = await zet([['bandiet', 0.9, 3], ['bandiet', 1.7, 9], ['bandiet', 2.4, 9]], false); meld(g[0] > 3 && !g[1] && !g[2], 'kleine spuw: alleen de voorste gloeit', g); await foto('gloeit_klein');
    let r = await slag(); await foto('klap_0'); await page.evaluate(() => FT.wacht(0.12)); await foto('klap_1'); await page.evaluate(() => FT.wacht(0.2)); await foto('klap_2');
    let e = await page.evaluate(async () => { const om = L.map(o => !!o.om); await FT.wacht(0.3); return { om, dood: L.map(o => !mpcLeeft(o)), weg: L.map((o, i) => +((X0[i] - o.x) / FT.A).toFixed(2)), hp: L.map(o => o.hp) }; }); await foto('klap_3');
    meld(r.slag === 2 && r.raak && e.dood[0] && e.weg[0] > 0.8, 'een tik op F is meteen de zware klap: hij vliegt weg en is dood', { ...r, ...e }); meld(e.om[1] && e.om[2] && !e.dood[1], 'wie achter hem staat valt om en leeft nog', e.om);
    await page.evaluate(() => FT.wacht(0.62)); await foto('klap_op'); e = await page.evaluate(async () => { await FT.wacht(0.8); return L.map(o => [!!o.om, o.state, o.air || 0]); }); meld(!e[1][0] && !e[2][0] && e[1][2] === 0, 'en staat daarna weer op', e);
    g = await zet([['bandiet', 0.7, 9], ['bandiet', 1.0, 9], ['bandiet', 1.3, 9]], true); meld(g.every(v => v > 3), 'grote spuw: iedereen gloeit', g); await foto('gloeit_groot');
    r = []; for (let i = 0; i < 3; i++){ r.push(await slag()); await page.evaluate(async () => { await FT.tot(() => !vsVast()); await FT.wacht(0.1); for (const o of L) if (o.gloei > 0) o.x = playerX() - 0.9 * FT.A; }); }
    meld(r.every(q => q.slag === 2 && q.raak) && new Set(r.map(q => q.doel)).size === 3, 'drie keer F: drie aambeeldslagen op drie vijanden', r);
    for (const groot of [false, true]){ g = await zet([['schildman', 0.8, 9]], groot); await foto('gloeit_schild'); const s0 = await page.evaluate(() => L[0].schild); await page.evaluate(() => { L[0].x = playerX() - 0.9 * FT.A; }); r = await slag(); await foto('klap_schild'); e = await page.evaluate(() => L[0].schild); meld(g[0] > 3 && s0 > 0 && e === 0, 'een gloeiend schild breekt in een klap', [s0, e, r]); }
    await page.evaluate(async () => { kooiBangLaad(); const oud = FT.zet; FT.zet = (k, ...r) => { const o = oud(k, ...r); if (k === 'kooiman') kooiKapotZet(o); return o; }; await FT.wacht(1.5); }); g = await zet([['kooiman', 1.0, 9], ['bandiet', 1.8, 9]], false); await page.evaluate(() => FT.wacht(0.45)); await foto('gloeit_kooi'); await page.evaluate(() => { L[0].x = playerX() - 0.9 * FT.A; }); r = await slag(); await foto('klap_kooi'); e = await page.evaluate(() => [L[0].kapot, L[0].kooiWeg]); meld(g[0] > 3 && e[1], 'een gloeiende kooi ook', [e, r]);
    g = await zet([['bandiet', 0.9, 9]], false); e = await page.evaluate(async () => { await FT.wacht(4.2); return [L[0].gloei, vsGloeit.length]; }); meld(!e[0] && !e[1], 'na vier seconden koelt hij af', e);
    g = await zet([['bandiet', 0.9, 9]], false, true); r = await slag(); meld(!g[0] && r.slag === 1, 'met de schakelaar uit: geen gloed, gewoon de tik', [g, r]);
  }];
  const deel = +process.argv[3] || 0, rij = deel ? [rit[deel - 1]] : rit.slice();   // drie vensters tegelijk: met vijf haalt een kleine machine het laden niet op tijd
  await Promise.all([0, 1, 2].map(async () => { while (rij.length) await rij.shift()().catch(e => meld(false, 'de rit brak af: ' + e.message)); }));
  meld(!fouten.size, 'geen fouten in de console ' + [...fouten].join(' | '));
  await browser.close(); srv.close(); process.exit(mis ? 1 : 0);
});
