// Preparing weapons (WAPK): na een koop houdt Amir zijn oude wapen tot het nieuwe klaarstaat, dan een wissel in een keer met het
// kaartje, en de ronde wacht erop. In Co-op solo; met twee spelers: node tools/mptest.js --wapen.
//
//   node tools/wapklaar_test.js [--deel winkel|wacht|vecht|torch|speer|sandbox|vooruit] [--shots map]     Exitcode 1 bij een misser
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.css': 'text/css' };
const arg = n => { const i = process.argv.indexOf(n); return i > 0 && process.argv[i + 1]; }, shots = arg('--shots'), deel = arg('--deel');
let mis = 0; const meld = (ok, t, wat) => { if (!ok) mis++; console.log((ok ? 'OK   ' : 'FOUT ') + t + (ok || wat === undefined ? '' : '  ' + JSON.stringify(wat).slice(0, 600))); };
let dicht = null;                                  // welke bestanden er niet komen: het antwoord blijft uit tot dicht weer leeg is
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]), kaal = u.replace(/\.\d+_\d+_\d+_\d+\.png$/, '.png');   // kaal: een bijgesneden sprite (snij/) telt als zijn volle plaatje
  const go = () => fs.readFile(path.join(ROOT, u), (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(u)] || 'application/octet-stream' }); r.end(d); });
  const kijk = () => dicht && dicht.test(kaal) ? setTimeout(kijk, 100) : go(); kijk();
});
srv.listen(0, async () => {
  if (shots) fs.mkdirSync(shots, { recursive: true });
  const browser = await chromium.launch(), url = 'http://127.0.0.1:' + srv.address().port + '/index.html';
  const open = async (opslag = {}) => {
    const c = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1280, height: 720 } });
    await c.addInitScript(o => { for (const k in o) localStorage.setItem(k, o[k]); }, { 'amir.chromebook': '1', 'amir.rol': 'designer', ...opslag });
    const p = await c.newPage(); p.setDefaultTimeout(200000);
    p.on('pageerror', e => meld(false, 'fout in de pagina: ' + e.message));
    p.on('console', m => { if (/liep vast/.test(m.text())) meld(false, m.text()); });
    await p.route(u => !u.href.startsWith('http://127.0.0.1'), r => r.abort());   // nooit een regel naar de echte testlog
    await p.goto(url, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => typeof mpSoloOpen === 'function' && typeof MPC_WINKEL !== 'undefined');
    await p.evaluate(() => { if (tlogRol() !== 'designer') tlogZet(TLOG.rolKey, 'designer'); pp.bezit = Object.keys(PP.prijs); });
    return p;
  };
  const city = async (p, wapen, outfit, tint) => {
    await p.evaluate(() => mpSoloOpen()); await p.waitForTimeout(400);
    if (wapen === 'vuur') await p.click('#mpwpvuur');
    await p.evaluate(([w, o, t]) => { if (w !== 'vuur'){ pvp.wapen[0] = w; if (w === 'stok') stokLaad(); mpBroekPas(); mpBroekZet(o); } if (t) pvp.huid[0] = t; mpStart(); }, [wapen, outfit, tint]);
  };
  const klaar = p => p.waitForFunction(() => running && !laadWacht && startEl.classList.contains('off'));
  const speel = async (p, n = 14) => { const T = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'KeyF', 'ArrowDown', 'KeyV', 'KeyC']; for (let i = 0; i < n; i++){ const k = T[i % T.length]; await p.keyboard.down(k); await p.waitForTimeout(180); await p.keyboard.up(k); } };
  // elk beeld opschrijven: het kaartje, wat hij in de hand heeft, en welke stok er echt getekend wordt
  const volg = p => p.evaluate(() => { const L = window.__L = [], t0 = performance.now(); let v = t0; const s = n => { L.push({ t: Math.round(n - t0), dt: n - v, f: WAPK.fase, hand: WAPK.hand, in: !!(pvp && pvp.coop && pvp.coop.inWinkel), r: pvp && pvp.coop ? pvp.coop.ronde + pvp.coop.fase : '', b: pvp ? pvp.banner : '', st: stokBank && STOK_AAN && !vuurAan() ? (/stokken[a-z0-9_]*/.exec((stokUitBank('staan', 0) || {}).src) || [''])[0] : '' }); v = n; requestAnimationFrame(s); }; requestAnimationFrame(s); });
  const uit = (p) => p.evaluate(() => ({ L: __L, mis: KLEURMIS.n, wat: KLEURMIS.wat }));
  const koop = (p, k) => p.evaluate(k => { mpcWs().goud = 900; const q = MPC_WINKEL.find(x => x.k === k); mpcWinkelKoop(q); return !!mpKoop()[k]; }, k);
  const inWinkel = async p => { await p.evaluate(() => { godMode = true; mpcWinkelIn(); }); await p.waitForFunction(() => pvp.coop.inWinkel && !stadTrapFade); await p.waitForTimeout(500); };
  const toonbank = async p => { await p.evaluate(() => { window.__plek = world; world = MPC_WINKEL_KAMER.toonbank + 40; onGround = true; jump = null; winkelUIOpen(); }); await p.waitForFunction(() => wkkAan(), null, { timeout: 30000 }); await p.waitForTimeout(800); };   // de echte winkelkamer
  const ready = p => p.evaluate(() => { if (winkelUIAan) winkelUIDicht(); if (window.__plek != null){ world = __plek; __plek = null; } mpcKlaarDruk(true); });
  const foto = async (p, n) => { if (shots) await p.screenshot({ path: path.join(shots, n + '.png') }); };
  // de regels van een nette wissel: nooit beweging voor beweging, een Preparing van minstens WAPK.min en dan pas de nieuwe stok
  const wissel = (r, naam, van, naar) => {
    const L = r.L, i = L.findIndex(x => x.f === 'aan'), v = L.findIndex(x => x.f === 'voor');
    meld(v >= 0 && i > v && L[i].t - L[v].t > 900, naam + ': eerst Preparing weapons, dan Equipped (' + (i > v && v >= 0 ? L[i].t - L[v].t : '?') + ' ms)', { v, i });
    if (van !== undefined) meld(i > 0 && L.slice(0, i - 1).every(x => x.st === van) && L.slice(i + 1).every(x => x.st === naar), naam + ': tot Equipped ' + van + ', daarna in een keer ' + naar, [...new Set(L.map(x => x.f + '/' + x.st))]);
    meld(!r.mis, naam + ': geen frame zonder outfit', r.wat);
    const d = L.slice(2).map(x => x.dt).sort((a, b) => b - a); console.log('     langste beelden: ' + d.slice(0, 3).map(Math.round).join(', ') + ' ms');
  };
  const D = {
    winkel: async () => {
      const p = await open(); await city(p, 'stok', 'firedancer'); await klaar(p); await inWinkel(p); await toonbank(p); await koop(p, 'hout'); await p.waitForTimeout(200); await volg(p);
      const t = await p.evaluate(() => performance.now()); meld(await koop(p, 'klauw'), 'Lion Claw gekocht');
      await p.waitForFunction(() => { const T = wapTeam(); return T.ok[0] === wapStand(); }); console.log('     klaar na ' + Math.round(await p.evaluate(t => performance.now() - t, t)) + ' ms');
      await p.waitForFunction(() => WAPK.fase === 'aan'); await p.waitForTimeout(500); await foto(p, 'winkel_aan');
      meld(await p.evaluate(() => winkelUIAan && pvp.coop.inWinkel && stokSkinNu() === 'klauw'), 'meteen bij de koop Equipped, met de winkel nog open');
      meld((await p.evaluate(() => document.querySelector('#wapkaart b').textContent)) === 'Hardwood sticks + Lion Claw sticks', 'twee dingen gekocht: samen op een kaartje');
      await p.waitForFunction(() => !WAPK.fase); await ready(p); await p.waitForFunction(() => !pvp.coop.inWinkel); await p.waitForTimeout(1500); const na = await uit(p); wissel(na, 'winkel', 'stokken', 'stokken_klauw');
      meld(na.L.filter((x, i, L) => x.f === 'voor' && (!i || L[i - 1].f !== 'voor')).length === 1, 'na Ready komt het kaartje niet nog eens');
      // teruggeven na het kopen: geen kaartje
      await inWinkel(p); await p.evaluate(() => { __L.length = 0; mpKoop().kovu = false; }); await p.evaluate(() => { mpKoop().klauw = false; }); await p.waitForTimeout(600);
      meld(await p.evaluate(() => stokSkinNu() === null && __L.every(x => !x.f)), 'verkocht: meteen de gewone stok, zonder kaartje');
      await koop(p, 'goud'); await p.waitForTimeout(150); await p.evaluate(() => mpcUndo()); await p.waitForTimeout(2500);
      meld(await p.evaluate(() => stokSkinNu() === null && !WAPK.fase && __L.every(x => x.f !== 'aan')), 'gekocht en snel Undo: het kaartje gaat weg, nooit Equipped');
      await toonbank(p); await koop(p, 'goud'); await p.waitForFunction(() => WAPK.fase === 'aan'); if (shots){ await p.evaluate(() => { wkkKan = () => false; wkk.aan = false; winkelUIEl.classList.remove('kamer'); wapKaart(); winkelUIToon(); }); await p.waitForTimeout(300); await foto(p, 'winkel_kaarten'); } await p.evaluate(() => mpcUndo()); await p.waitForTimeout(700);
      meld(await p.evaluate(() => stokSkinNu() === null && !WAPK.fase), 'Undo na Equipped: het kaartje weg en de gewone stok terug'); await p.context().close();
    },
    wacht: async () => {                           // de beelden van de nieuwe stok komen niet binnen
      const p = await open(); await city(p, 'stok', 'firedancer'); await klaar(p); await inWinkel(p); await p.evaluate(() => { mpKoop().hout = true; LAAD_OPNIEUW.hang = 999; WAPK.max = 16; }); await p.waitForTimeout(200); await volg(p);
      dicht = /stokken_goud\/slag/; await koop(p, 'goud'); await ready(p); await p.waitForTimeout(6000);
      const a = await p.evaluate(() => ({ in: pvp.coop.inWinkel, f: WAPK.fase, b: pvp.banner, s: stokSkinNu() })); await foto(p, 'winkel_wacht');
      meld(a.in && a.f === 'voor' && !a.s && /Preparing weapons/.test(a.b), 'nog niet binnen: het vertrek wacht, met de tekst erbij', a);
      dicht = null; await p.waitForFunction(() => WAPK.fase === 'aan'); await p.waitForFunction(() => !pvp.coop.inWinkel); await p.waitForTimeout(1500); wissel(await uit(p), 'wacht', 'stokken', 'stokken_goud');
      // komt het nooit, dan gaat het na WAPK.max toch door
      await inWinkel(p); dicht = /stokken_kovu_goud\/slag/; await p.evaluate(() => { mpKoop().kovu = true; WAPK.max = 5; kovuUitlegGezien = true; }); await ready(p); const t = Date.now();
      await p.waitForFunction(() => !pvp.coop.inWinkel, null, { timeout: 30000 }); const s = (Date.now() - t) / 1000; meld(s > 4 && s < 12, 'komt het nooit binnen, dan gaat het na WAPK.max toch door (' + s.toFixed(1) + ' s)'); dicht = null; await p.context().close();
    },
    vecht: async () => {                           // Kovu midden in een ronde: klein, zonder stilstand
      const p = await open(); await city(p, 'stok', 'dawnbreaker', 'ebony'); await klaar(p); await p.waitForFunction(() => pvp.coop.fase === 'golf'); await p.evaluate(() => { godMode = true; kovuUitlegGezien = true; }); await volg(p);
      const w = await p.evaluate(() => { mpKoop().kovu = true; return pvp.coop.ronde; }); await p.waitForFunction(() => WAPK.fase === 'voor'); await p.waitForTimeout(400); await foto(p, 'vecht_klein');
      meld(await p.evaluate(() => document.getElementById('wapkaart').classList.contains('klein') && !paused), 'midden in de ronde: een klein kaartje, het spel loopt door');
      for (let i = 0; i < 10; i++){ await p.keyboard.press(['KeyF', 'ArrowUp', 'KeyF', 'KeyV'][i % 4]); await p.waitForTimeout(200); }
      await p.waitForFunction(() => WAPK.fase === 'aan'); await p.waitForFunction(() => !WAPK.fase); wissel(await uit(p), 'vecht', 'stokken', 'stokken_kovu1');
      meld(await p.evaluate(w => pvp.coop.ronde === w, w), 'dezelfde ronde'); await p.context().close();
    },
    torch: async () => {
      const p = await open(); await city(p, 'vuur'); await klaar(p); await inWinkel(p); await toonbank(p); await volg(p); await koop(p, 'zwarefakkel'); await koop(p, 'kalgroot');
      await p.waitForFunction(() => wapTeam().ok[0] === wapStand()); console.log('     klaar na ' + (await p.evaluate(() => __L[__L.length - 1].t)) + ' ms, ' + (await p.evaluate(() => va.doek.size)) + ' beelden');
      await p.waitForFunction(() => WAPK.fase === 'aan'); const n = await p.evaluate(() => va.doek.size); meld(await p.evaluate(() => pvp.coop.inWinkel && !pvp.coop.vertrek && vaSpulNu().replace('u', '') === 'z1'), 'meteen bij de koop in de hand, voor Ready');
      await p.waitForTimeout(400); await foto(p, 'torch_aan'); await ready(p); await p.waitForFunction(() => !pvp.coop.inWinkel && !WAPK.fase); await p.waitForTimeout(500);
      const a = await p.evaluate(n => { const v = va.doek.size, kl = vaOutfitNu(); let mist = 0; for (const s in va.data.sets) va.data.sets[s].b.forEach((_, f) => { const x = va.doek.size; vaDoek(s, f, kl, 'z1'); if (va.doek.size > x) mist++; }); return { spul: vaSpulNu().replace('u', ''), mist, v, n }; }, n);
      meld(a.spul === 'z1' && !a.mist, 'daarna de zware fakkel en de grote kalebas, elk beeld stond klaar', a); wissel(await uit(p), 'torch'); await p.context().close();
    },
    speer: async () => {
      const p = await open(); await city(p, 'speer', 'mk3'); await klaar(p); await inWinkel(p); await toonbank(p); await volg(p); await koop(p, 'pathfinder'); await p.waitForFunction(() => WAPK.fase === 'aan'); await p.waitForTimeout(300); await foto(p, 'speer_aan'); await ready(p);
      await p.waitForFunction(() => !pvp.coop.inWinkel && !WAPK.fase); wissel(await uit(p), 'speer'); await p.context().close();
    },
    vooruit: async () => {                         // de stokken alvast in huis (WAPV)
      const p = await open(); await city(p, 'stok', 'firedancer'); await klaar(p); await p.evaluate(() => { godMode = true; });
      await p.waitForFunction(() => WAPV.klaar.size === 3 && !WAPV.rij.length && !WAPV.open);
      meld(await p.evaluate(() => !Object.keys(stokSkinBank).length), 'de stille rij haalt alle drie de stokken op, zonder plaatjes in het geheugen');
      await inWinkel(p); await toonbank(p); const kies = k => p.evaluate(k => { const n = wkkCats(); for (let c = 0; c < n.length; c++){ const i = wkkLijst(n[c].k).findIndex(e => e.q.k === k); if (i >= 0){ wkkKies(c, i); return; } } throw new Error('niet in de winkel: ' + k); }, k);
      await p.evaluate(() => { mpcWs().goud = 0; mpKoop().hout = true; }); await kies('goud'); await p.waitForTimeout(600); meld(await p.evaluate(() => !stokSkinBank.goud), 'geen geld ervoor: niets geladen');
      await p.evaluate(() => { mpcWs().goud = 900; }); await kies('goud'); await p.waitForFunction(() => stokSkinBank.goud); await kies('klauw'); await p.waitForFunction(() => stokSkinBank.klauw && wapKlaar(0, 'stok:klauw'));
      meld(await p.evaluate(() => stokSkinNu() === null && !WAPK.fase), 'bekeken en al gekleurd: nog de gewone stok in de hand, geen kaartje');
      const t = Date.now(); await koop(p, 'klauw'); await p.waitForFunction(() => WAPK.fase === 'aan'); const ms = Date.now() - t; meld(ms < 2000, 'na het bekijken gekocht: Equipped na ' + ms + ' ms');
      await ready(p); await p.waitForFunction(() => !pvp.coop.inWinkel); await p.waitForTimeout(800); await speel(p, 7);
      const r = await p.evaluate(() => ({ st: stokSkinNu(), bank: Object.keys(stokSkinBank), lap: [...broekLapCache.values()].some(C => [...C.n.keys()].some(x => x.startsWith('stokken_goud/'))), mis: KLEURMIS.n }));
      meld(r.st === 'klauw' && r.bank.join() === 'klauw' && !r.lap && !r.mis, 'na de winkel is wat hij niet kocht weer uit het geheugen', r); await p.context().close();
    },
    sandbox: async () => {
      const p = await open(); await p.evaluate(() => startSandbox(false)); await p.waitForFunction(() => running && !laadWacht); await p.waitForTimeout(500); await volg(p);
      meld(await p.evaluate(() => __L.every(x => !x.f)), 'sandbox: geen kaartje bij het begin'); await p.evaluate(() => { document.getElementById('sbstokken').click(); }); await p.waitForTimeout(500);
      for (const [k, naar] of [['klauw', 'stokken_klauw'], ['goud', 'stokken_goud']]){
        const van = await p.evaluate(() => /stokken[a-z0-9_]*/.exec(stokUitBank('staan', 0).src)[0]); await p.evaluate(k => { __L.length = 0; document.querySelector('.sbstok[data-stok=' + k + ']').click(); }, k);
        await p.waitForFunction(() => WAPK.fase === 'voor'); await p.waitForTimeout(400); await foto(p, 'sandbox_' + k); await p.waitForFunction(() => WAPK.fase === 'aan'); await p.waitForFunction(() => !WAPK.fase); wissel(await uit(p), 'sandbox ' + k, van, naar);
      }
      await p.evaluate(() => document.querySelector('.sbstok[data-stok=goud]').click()); await p.waitForTimeout(400); meld(await p.evaluate(() => stokSkinNu() === null && !WAPK.fase), 'sandbox: uit is weer de gewone stok, zonder kaartje'); await p.context().close();
    },
  };
  for (const k in D) if (!deel || deel.split(',').includes(k)){ const t = Date.now(); try { await D[k](); } catch (e){ meld(false, k + ' liep vast: ' + String(e.message).split('\n')[0]); } console.log('     (' + k + ': ' + Math.round((Date.now() - t) / 1000) + ' s)'); }
  await browser.close(); srv.close(); console.log(mis ? mis + ' missers' : 'alles goed'); process.exit(mis ? 1 : 0);
});
