// Proefrit voor de opnames van de vuurspuwer (VG): speelt elk geluid precies een keer per aanval, op het goede moment, zonder oude
// zwiep van de stokken (#thrust) of ruis (vsKlank) eroverheen, en zwijgt het als hij geraakt wordt. Met de echte toetsen, in Mwenge 1
// tot en met 6 en in de sandbox (beide kits). node tools/vuurgeluid_test.js [1 tot 6, of sandbox]; zonder deel alles, twee tegelijk
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => {
  const p = decodeURIComponent(q.url.split('?')[0]);
  fs.readFile(path.join(ROOT, p), (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); let mis = 0;
  const rit = async deel => {
    const uit = [], zeg = (ok, naam, wat) => { if (!ok) mis++; uit.push((ok ? 'goed ' : 'MIS  ') + String(deel).padEnd(8) + naam.padEnd(22) + JSON.stringify(wat)); };
    const page = await (await browser.newContext({ viewport: { width: 960, height: 540 } })).newPage(), K = page.keyboard, fouten = new Set(), vuur = [];
    page.on('pageerror', e => fouten.add('fout: ' + e.message));
    page.on('console', m => { if (m.type() === 'error' || /ontbreekt/.test(m.text())) fouten.add('console: ' + m.text()); });
    page.on('response', r => { if (r.status() >= 400 && r.url().includes('127.0.0.1')) fouten.add(r.status() + ' ' + r.url()); });
    page.on('request', r => { if (r.url().includes('/sounds/vuur/')) vuur.push(path.basename(r.url())); });
    await page.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html');
    await page.waitForFunction(() => typeof VUUR_LEVELS !== 'undefined' && typeof startSandbox === 'function'); await page.waitForTimeout(1500);
    if (deel === 'sandbox'){
      await page.evaluate(() => startSandbox()); await page.waitForFunction(() => !laadWacht && running, null, { timeout: 120000 });
      zeg(!vuur.length, 'nog niet geladen', vuur);   // zonder de knop geen geluid van de vuurspuwer
      await page.evaluate(() => { document.getElementById('sbvuur').click(); sandboxEl.style.display = 'none'; });
    } else {
      zeg(!vuur.length, 'nog niet geladen', vuur);
      await page.evaluate(i => { showMenu('menuLab'); document.getElementById('btnVuur').click(); document.getElementById('cardsVuur').children[i].click(); document.getElementById('btnplayVuur').click(); }, deel - 1);
      await page.waitForTimeout(500); await page.evaluate(() => { if (duoKeuzeOpen()) duoKeuzeStart(); if (!running) beginPlay('normal'); }); await page.waitForFunction(() => running && !laadWacht, null, { timeout: 120000 });
    }
    await page.waitForFunction(() => vuurAan() && Object.keys(VG.k).every(n => vgBuf[n] && vgBuf[n] !== 'laadt'), null, { timeout: 60000 });
    zeg(vuur.length === 5, 'geladen', vuur.length);
    // meeluisteren: elk begin van een opname, de zwiep van de stokken, de ruis, en per beeld wanneer iets raakt (op de klok van het geluid)
    await page.evaluate(() => {
      window.L = []; window.V = null; const ac = geluidAc(true); ac.resume();
      const start = AudioBufferSourceNode.prototype.start, naam = b => Object.keys(vgBuf).find(n => vgBuf[n] === b), klank = vsKlank, stop = AudioBufferSourceNode.prototype.stop;
      AudioBufferSourceNode.prototype.start = function(t){ const n = naam(this.buffer); if (n) L.push({ n, t: t || ac.currentTime, toon: this.playbackRate.value, k: vsKlok, nu: ac.currentTime }); return start.apply(this, arguments); };
      AudioBufferSourceNode.prototype.stop = function(t){ if (naam(this.buffer)) L.push({ n: 'demp', t: t - ac.currentTime }); return stop.apply(this, arguments); };
      vsKlank = window.vsKlank = function(v, toon, d){ L.push({ n: 'ruis', toon }); return klank(v, toon, d); };
      const th = document.getElementById('thrust'), pl = th.play; th.play = function(){ L.push({ n: 'thrust' }); return pl.apply(this, arguments); };
      let v = {};
      (function kijk(){                             // de momenten waarop het hoort: het vuur uit zijn mond, de sprong, de treffer
        const nu = { spuw: !!vsBlast && vsBlast.klank, terug: !!vsTerug, klap: !!vsKlap && vsKlap.t >= vsKlap.K.raak ? vsKlap : null, slag: atkFrame >= 0 && (atkStok === 'slag' || atkStok === 'stapslag') && atkFrame >= STOK.actief[atkStok][0] };
        for (const n in nu) if (nu[n] && nu[n] !== v[n]) L.push({ n: '!' + n, t: ac.currentTime, k: vsKlok, na: n === 'spuw' ? vsBlast.t - VS.blast.los : n === 'terug' ? vsTerug.t : n === 'klap' ? vsKlap.t - vsKlap.K.raak : atkAcc / 1000 });
        v = nu; requestAnimationFrame(kijk);
      })();
    });
    const rust = () => page.waitForFunction(() => !vsVast() && !vsLaad && onGround && !jump && !rol && hurt <= 0 && atkFrame < 0 && atkCooldown <= 0, null, { timeout: 15000 });
    const schoon = ver => page.evaluate(ver => {    // geen vijanden, of een die stilstaat op ver Amir
      for (const q of MPC_LIJSTEN) q.l().length = 0;
      vsReset(); invuln = 99; hits = 0; L.length = 0; window.doel = null;
      if (ver){ const x = playerX() + facing * ver * islotA(); sbSpawn('bandiet', -1, x); const o = islotVijanden()[0][1]; o.x = x; o.hp = o.maxHp = 5; o.rust = 99; window.doel = o; }
    }, ver || 0);
    const log = () => page.evaluate(() => L.slice());
    const tel = (l, n) => l.filter(q => q.n === n).length, MS = x => Math.round(x * 1000);
    // de toets omlaag tot het spel t seconden laden telt, zodat een trage computer niet uitmaakt
    const laad = async t => { await K.down('f'); await page.waitForFunction(t => vsLaad && vsLaad.t > t, t, { timeout: 15000 }); await K.up('f'); };
    const blast = async (vol, naam) => {
      await rust(); await schoon(); await laad(vol ? 0.85 : 0.28); await page.waitForFunction(() => L.some(q => q.n === '!spuw')); await rust(); const l = await log(), g = l.find(q => q.n === naam), m = l.find(q => q.n === '!spuw');
      zeg(g && m && tel(l, naam) === 1 && l.filter(q => /^(spuw|terug|fakkel|demp|thrust)/.test(q.n)).length === 1 && !l.some(q => q.n === 'ruis' && q.toon !== 3200) && Math.abs(g.k - (m.k - m.na)) < 0.05 && Math.abs(g.toon / (vol ? 0.9 : 1) - 1) <= 0.0401, naam, g && m ? { keer: tel(l, naam), naVuurMs: MS(g.k - (m.k - m.na)), toon: +g.toon.toFixed(3) } : l);
      return g && g.toon;
    };
    const tonen = [await blast(false, 'spuw_kort'), await blast(false, 'spuw_kort')]; zeg(tonen[0] !== tonen[1], 'afwisseling', tonen.map(t => +(t || 0).toFixed(3)));
    await blast(true, 'spuw_lang');
    // drinken met C: vijf slokken over 2 s, hoeveel er ook bij komt, en stil bij een volle mond
    for (const [mond, keer] of [[0, 5], [4, 5], [5, 0]]){
      await rust(); await schoon(); await page.evaluate(m => { vsMond = m; }, mond); const k0 = await page.evaluate(() => vsKlok); await K.down('c');
      await page.waitForFunction(k => vsKlok - k > VS.drink.duur + 0.4, k0, { timeout: 20000 }); await K.up('c'); const d = await log();
      zeg(tel(d, 'slok') === keer && d.every(q => q.n === 'slok'), 'drinken vanaf ' + mond, d.map(q => q.n));
    }
    // de backjump
    await rust(); await schoon(); await K.press('ArrowUp'); await page.waitForFunction(() => !onGround && jump && jump.phase === 'air'); await K.press('f', { delay: 30 }); await page.waitForFunction(() => L.some(q => q.n === '!terug')); await rust();
    let l = await log(), g = l.find(q => q.n === 'terugsprong'), m = l.find(q => q.n === '!terug');
    zeg(g && tel(l, 'terugsprong') === 1 && !l.some(q => /^(spuw|fakkel|demp|ruis|thrust)/.test(q.n)) && Math.abs(g.k - (m.k - m.na)) < 0.05, 'terugsprong', g ? { keer: tel(l, 'terugsprong'), naAfzetMs: MS(g.k - (m.k - m.na)) } : l);
    // de fakkel: slag 1 en slag 2, mis en raak. De piek van de zwaai tegenover het raakmoment, in speltijd en op de klok van het geluid
    const fakkel = async (naam, ver) => {
      await rust(); await schoon(ver); await K.press('f', { delay: 40 }); await page.waitForFunction(() => L.some(q => q.n === '!klap' || q.n === '!slag'), null, { timeout: 10000 });
      const twee = await page.waitForFunction(() => vaVolg() === 2, null, { timeout: 3000 }).then(() => true, () => false); await K.press('f', { delay: 40 });
      await page.waitForFunction(() => L.filter(q => q.n === '!klap' || q.n === '!slag').length > 1, null, { timeout: 10000 }).catch(() => {});
      const set = await page.evaluate(() => vaNu.set); await rust(); const l = await log(), z = l.filter(q => q.n === 'fakkel_zwaai'), r = l.filter(q => q.n === '!klap' || q.n === '!slag'), hp = await page.evaluate(() => doel && doel.hp);
      const af = z.map((q, i) => r[i] ? MS(q.k + (q.t - q.nu) + 0.14 / q.toon - (r[i].k - r[i].na)) : null);
      zeg(twee && set === 'slag2' && z.length === 2 && r.length === 2 && !l.some(q => /^(thrust|ruis|spuw|terug|demp)/.test(q.n)) && af.every(a => Math.abs(a) < 45) && (!ver || hp < 5), naam, { zwaaien: z.length, klappen: r.length, piekNaTrefferMs: af, tweede: set, hp, anders: l.filter(q => /^(thrust|ruis|spuw|terug|demp)/.test(q.n)).map(q => q.n) });
    };
    const fakkels = async wat => { await fakkel(wat + ' mis'); await fakkel(wat + ' raak', 0.8); };
    await fakkels(await page.evaluate(() => vsFakkel()));
    if (deel === 'sandbox'){ await rust(); await page.evaluate(() => document.getElementById('sbvuurkit').click()); await fakkels(await page.evaluate(() => vsFakkel())); }
    // een treffer tijdens de spuw, en een tijdens de zwaai: het geluid is binnen 0,1 s weg, een keer
    await rust(); await schoon(); await laad(0.28); await page.waitForFunction(() => L.some(q => q.n === 'spuw_kort')); await page.evaluate(() => { hurt = 0.38; }); await page.waitForTimeout(400); l = await log();
    zeg(tel(l, 'demp') === 1 && l.find(q => q.n === 'demp').t < 0.1 && await page.evaluate(() => vgLoopt.size === 0), 'geraakt: gedempt', l.filter(q => q.n === 'demp'));
    // de schuif Sounds: alles hangt aan volMaster
    const schuif = await page.evaluate(() => { const s = document.getElementById('vgel'), op = v => { s.value = v; s.dispatchEvent(new Event('input')); return volMaster.gain.value; }; const a = op(0), b = op(100); return [a, b]; });
    zeg(schuif[0] === 0 && schuif[1] > 0, 'schuif Sounds', schuif);
    // doodgaan: ook dan stil
    await rust(); await schoon(); await laad(0.28); await page.waitForFunction(() => L.some(q => q.n === 'spuw_kort')); await page.evaluate(() => { dead = true; }); await page.waitForTimeout(300); l = await log();
    zeg(tel(l, 'demp') === 1, 'dood: gedempt', l.filter(q => q.n === 'demp'));
    zeg(!fouten.size, 'console', [...fouten]);
    console.log(uit.join('\n')); await page.close();
  };
  const veilig = d => rit(d).catch(e => { mis++; console.log('MIS  ' + d + ' liep vast: ' + e.message.split('\n')[0]); });
  const een = process.argv[2], delen = een ? [een === 'sandbox' ? een : Number(een)] : [1, 2, 3, 4, 5, 6, 'sandbox'];
  for (let i = 0; i < delen.length; i += 2) await Promise.all(delen.slice(i, i + 2).map(veilig));
  console.log(mis ? mis + ' MIS' : 'alles goed'); await browser.close(); srv.close(); process.exit(mis ? 1 : 0);
});
