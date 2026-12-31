// De brandende bandiet (BRB, de finisher van Mwenge) in Mwenge 16: elke soort bandiet, van beide kanten, met toetsen rammen, de pauze, een groep, opnieuw beginnen, Joyembe en het einde.
// node tools/brandbandiet_test.js [map voor de afdrukken, of -] [deel 1 tot 3]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), shots = process.argv[2] && process.argv[2] !== '-' ? process.argv[2] : null, deel = +process.argv[3] || 0;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => {
  const p = decodeURIComponent(q.url.split('?')[0]);
  fs.readFile(path.join(ROOT, p), (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  if (shots) fs.mkdirSync(shots, { recursive: true });
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), fouten = new Set(); let mis = 0;
  const meld = (ok, wat, bij) => { console.log((ok ? 'ok   ' : 'MIS  ') + wat + (bij === undefined ? '' : '  ' + JSON.stringify(bij))); if (!ok) mis++; };
  const open = async () => {
    const page = await (await browser.newContext({ viewport: { width: 1280, height: 720 }, serviceWorkers: 'block' })).newPage();
    page.on('pageerror', e => fouten.add('fout: ' + e.message)); page.on('response', r => { if (r.status() >= 400) fouten.add(r.status() + ' ' + r.url()); });
    await page.goto('http://127.0.0.1:' + srv.address().port + '/index.html', { timeout: 90000 }); await page.waitForFunction(() => typeof VUUR_LEVELS !== 'undefined', null, { timeout: 90000 }); await page.waitForTimeout(1500);
    await page.evaluate(() => { showMenu('menuLab'); document.getElementById('btnVuur').click(); document.getElementById('cardsVuur').children[VUUR_LEVELS.indexOf(VUUR_16)].click(); document.getElementById('btnplayVuur').click(); });
    await page.waitForTimeout(500); await page.evaluate(() => { if (duoKeuzeOpen()) duoKeuzeStart(); if (!running) beginPlay('normal'); });
    await page.waitForFunction(() => running && !laadWacht && vuurAan() && fin && fin.J, null, { timeout: 90000 });
    await page.evaluate(() => {
      window.BT = { A: islotA(), raf: () => new Promise(requestAnimationFrame), d: (t, key) => window.dispatchEvent(new KeyboardEvent(t, { key, bubbles: true })), ms: n => new Promise(r => setTimeout(r, n)) };
      BT.tot = async (f, n = 600) => { for (let i = 0; i < n && !f(); i++) await BT.raf(); return !!f(); };
      // de eerste van L krijgt de klap: hij heeft een half leven en staat stil
      BT.slag = async (soort, kant, rest = []) => {
        const { A, raf, tot, d } = BT; await tot(() => !vsVast() && onGround && !finR && hurt <= 0);
        for (const q of MPC_LIJSTEN) q.l().length = 0; level.spawns = []; world = -1000; facing = kant; invuln = 0; lives = 5;
        const maak = (x, v) => { const m = makeBandiet(x, kant, false, false, false, false, false, null, v); m.base = terrainH(m.x); bandieten.push(m); return m; };
        let s; if (soort === 'joyembe'){ joyLaad(); await tot(() => !sbLaadBezig()); joyKom(playerX() + kant * .8 * A, 1); schildmannen.length = 0; s = bandieten.at(-1); } else s = maak(playerX() + kant * .8 * A, soort === 'elite' ? true : soort === 'as' ? 'as' : undefined);
        const L = [s, ...rest.map(r => maak(playerX() + kant * r * A))]; await tot(() => finVel(finSoort(s)));
        L.forEach((m, i) => { m.x = playerX() + kant * [.8, ...rest][i] * A; }); s.hp = .5; s.rust = 99; s.sneakVast = true;
        d('keydown', 'f'); await raf(); d('keyup', 'f'); await tot(() => finR, 150); s.sneakVast = false; return L;
      };
    });
    return page;
  };
  const rit = [async () => {                       // elke soort, van beide kanten, terwijl de speler op alles drukt
    const page = await open();
    for (const [soort, kant, versie] of [['gewoon', -1, 'snel'], ['as', 1, 'lang'], ['elite', -1, 'lang'], ['joyembe', 1, 'snel']]){
      const u = await page.evaluate(async ([soort, kant, versie]) => {
        const { raf, d, slag } = BT, stand = finVersie, toets = versie === 'snel' ? '1' : '2'; if (stand !== versie){ d('keydown', toets); d('keyup', toets); } const [s] = await slag(soort, kant), h = hits, K = ['f', 'Control', ' ', 'ArrowLeft', 'c', 'q'], o = { start: !!finR, soort: finR && finR.soort, stand, v: fin.v, duur: +(fin.J.tijd.EIND - fin.J.tijd.TR).toFixed(1), geluid: fin.snd.src.split('/').pop() }; let vroeg = false, i = 0; const t0 = performance.now();
        while (finR && performance.now() - t0 < 15000){ for (const k of K) d(i % 2 ? 'keydown' : 'keyup', k); i++; if (s.state === 'dood' || hits !== h) vroeg = true; await raf(); }
        for (const k of K) d('keyup', k); return { ...o, vroeg, na: s.state, tel: hits - h, sec: +((performance.now() - t0) / 1000).toFixed(1) };
      }, [soort, kant, versie]);
      meld(u.start && u.soort === soort && !u.vroeg && u.na === 'dood' && u.tel === 1 && u.v === versie && u.duur === (versie === 'snel' ? 3.4 : 8.4) && u.sec > u.duur - .3 && u.geluid === (versie === 'snel' ? 'brandbandiet_snel.mp3' : 'brandbandiet_proef.mp3') && (soort !== 'gewoon' || u.stand === 'snel'), soort + ' (' + versie + ')' + ' van ' + (kant < 0 ? 'links' : 'rechts') + ': pas dood als de film klaar is', u);
      if (shots) await page.screenshot({ path: `${shots}/${soort}.jpg`, type: 'jpeg' });
    }
  }, async () => {                                 // een groep: de anderen staan stil en Amir kan niet geraakt worden; de pauze houdt alles vast
    const page = await open(), u = await page.evaluate(async () => {
      const { d, ms, slag, tot } = BT, L = await slag('gewoon', 1, [1.5, -1.2]), o = { start: !!finR }, x = L.slice(1).map(m => m.x); await ms(1000); o.schuif = L.slice(1).map((m, i) => Math.round(m.x - x[i]));
      d('keydown', 'Escape'); d('keyup', 'Escape'); await ms(100); const t = finR.t; await ms(600); o.pauze = paused && finR.t === t; d('keydown', 'Escape'); d('keyup', 'Escape'); await ms(500); o.verder = finR.t > t;
      await tot(() => !finR); o.levens = lives; await ms(900); o.na = L.map(m => m.state === 'dood'); await tot(() => !bandieten.includes(L[0]), 200); o.as = !bandieten.includes(L[0]) && L.slice(1).every(m => bandieten.includes(m));
      // een lijk houdt de versie waarin hij stierf, ook als daarna de andere loopt
      const [a] = await slag('gewoon', 1); await tot(() => !finR); d('keydown', '2'); d('keyup', '2'); finKies(finVersie); await ms(700); o.lijk = [a.fin && a.fin.v, fin.v, bandieten.includes(a)]; await tot(() => !bandieten.includes(a), 400); o.weg = !bandieten.includes(a); return o;
    });
    meld(u.start && u.schuif.join() === '0,0' && u.levens === 5, 'een groep: de anderen wachten en Amir blijft heel', u); meld(u.pauze && u.verder, 'de pauze houdt de film vast'); meld(u.na.join() === 'true,false,false', 'daarna gaat het gevecht verder', u.na); meld(u.as, 'hij valt tot as uiteen en is dan weg, de anderen niet'); meld(u.lijk.join() === 'snel,lang,true' && u.weg, 'een lijk houdt zijn eigen versie', u.lijk);
  }, async () => {                                 // opnieuw beginnen tijdens de film, Joyembe die komt, en het einde
    const page = await open(), u = await page.evaluate(async () => {
      const { ms, slag, tot } = BT, o = {}; await slag('gewoon', -1); o.start = !!finR; await ms(500); restart(); await ms(600); o.her = [!!finR, running, !!vsKlap];
      world = -9320; await tot(() => bandieten.some(s => s.joy)); o.joy = [bandieten.filter(s => s.joy).length, schildmannen.length]; world = -11105; await tot(() => won, 200); o.einde = won; return o;
    });
    meld(u.start && u.her.join() === 'false,true,false', 'opnieuw beginnen tijdens de film', u.her); meld(u.joy.join() === '1,0', 'Joyembe komt alleen, zonder wachten', u.joy); meld(u.einde, 'het level heeft een einde');
  }];
  try { await Promise.all(rit.filter((_, i) => !deel || deel === i + 1).map(f => f())); } catch (e){ meld(false, e.message.slice(0, 300)); }
  meld(!fouten.size, 'geen fouten in de console', [...fouten].slice(0, 6)); await browser.close(); srv.close(); process.exit(mis ? 1 : 0);
});
