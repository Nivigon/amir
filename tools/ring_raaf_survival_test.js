// Het vinkje van de designer in Survival solo voor de Ring of Ravens (beginRaaf, mpcBeginRaaf).   node tools/ring_raaf_survival_test.js [uitmap] [--wapen speer|stok|vuur]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), args = process.argv.slice(2), wi = args.indexOf('--wapen'), EEN = wi >= 0 ? args.splice(wi, 2)[1] : null, UIT = args[0];
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
let mis = 0; const meld = (ok, t, i) => { if (!ok) mis++; console.log((ok ? 'OK   ' : 'FOUT ') + t + (i === undefined ? '' : '  ' + JSON.stringify(i))); };
if (UIT) fs.mkdirSync(UIT, { recursive: true });
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(e ? '' : d); }); }).listen(0, async () => {
  const b = await chromium.launch();
  const rit = async (rol, aan, wapen, ijzer) => {
    const naam = rol + ' ' + wapen + (aan ? '' : ' zonder vinkje') + (ijzer ? ' met Iron Ring' : ''), c = await b.newContext({ viewport: { width: 1280, height: 720 } }), p = await c.newPage();
    const foto = async n => { if (UIT) await p.screenshot({ path: path.join(UIT, wapen + '_' + n + '.png') }); };
    p.on('pageerror', e => meld(false, naam + ', fout in de pagina: ' + e.message)); p.on('response', r => { if (r.status() === 404) meld(false, '404 ' + r.url()); });
    await p.route('**/script.google.com/**', r => r.abort());
    await p.addInitScript(r => localStorage.setItem('amir.rol', r), rol);
    await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html', { waitUntil: 'domcontentloaded' });
    await p.waitForFunction(() => typeof mpSoloOpen === 'function' && document.readyState === 'complete', null, { timeout: 90000 }); await p.waitForTimeout(800);
    const vink = await p.evaluate(([aan, wapen, ijzer]) => { mpSoloOpen(); mpWapenZet(wapen); mpBlokOpen = 'winkel'; mpLobbyToon(); pvp.inst.coop.beginRing = ijzer;
      const zoek = () => [...document.querySelectorAll('#mplobby label.mprij')].find(q => /Ring of Ravens/.test(q.textContent)), l = zoek(); if (!l) return null;
      const i = l.querySelector('input'); if (i.checked !== aan) i.click(); zoek().scrollIntoView({ block: 'center' }); return pvp.inst.coop.beginRaaf; }, [aan, wapen, ijzer]);
    meld(rol === 'designer' ? vink === aan : vink === null, naam + ': het vinkje in de lobby', vink); if (vink) await foto('lobby');
    if (rol === 'tester') await p.evaluate(() => { pvp.inst.coop.beginRaaf = true; });   // ook met een bewaard vinkje krijgt een tester niets
    await p.evaluate(() => mpStart());
    const wacht = async () => { await p.waitForFunction(() => pvp && pvp.coop && running && !laadWacht, null, { timeout: 90000 }); await p.waitForTimeout(800); };
    await wacht(); const krijgt = rol === 'designer' && aan;
    let r = await p.evaluate(() => ({ om: ringOm('raaf'), aan: rosaAan(), ijzer: ringOm('ijzer'), ooit: DSV.ooit }));
    meld(krijgt ? r.om && r.aan && r.ooit && r.ijzer === ijzer : !r.om && !r.aan, naam + ': de ring om bij de start', r);
    if (krijgt){
      await foto('start');
      r = await p.evaluate(async () => { const rr = rosaRaak, raak = window.__raak = []; rosaRaak = (k, o) => { const h = o.hp; rr(k, o); raak.push([o.mpSoort || k, +h.toFixed(2), +(h - o.hp).toFixed(2), mpcLeeft(o)]); };   // elke klap: wie, health, eraf, leeft nog
        for (const q of MPC_LIJSTEN) q.l().length = 0; rosaJ.duiken = 0; const A = islotA(), o = makeBandiet(world - 3 * A, -1); o.base = terrainH(o.x); o.vrij = true; o.zWacht = false; o.hp = o.maxHp = 9; bandieten.push(o); window.__o = o; const f = new Set();
        for (let t = performance.now(); performance.now() - t < 25000 && !rosaJ.duiken;){ invuln = invulnStil = 9; await new Promise(r => requestAnimationFrame(r)); f.add(rosaJ.fase); } return { fases: [...f], duiken: rosaJ.duiken, raak }; });
      await foto('jacht'); meld(r.duiken === 1 && r.raak[0][2] === 0.35, naam + ': ze jaagt mee en haar duik raakt', r);
      r = await p.evaluate(async () => { ringAf(ringStand().aan.indexOf('raaf')); const weg = !rosaAan(); ringOmdoen('raaf'); return { weg, om: ringOm('raaf') && rosaAan() }; }); meld(r.weg && r.om, naam + ': af en weer om', r);
      await p.evaluate(() => mpCoopOpnieuw()); await p.waitForTimeout(300); await wacht(); meld(await p.evaluate(() => ringOm('raaf') && rosaAan()), naam + ': ook na opnieuw starten');
      if (wapen === 'speer'){                       // een echte vijand van ronde 1 gaat dood aan haar duik, en daarna de winkel in en uit
        r = await p.evaluate(async () => { const C = pvp.coop, raak = window.__raak; raak.length = 0; let s0 = C.score;
          for (let t = performance.now(); performance.now() - t < 40000 && !(raak.length && C.score > s0);){ invuln = invulnStil = 9; await new Promise(r => requestAnimationFrame(r));
            if (!raak.length) s0 = C.score; for (const q of MPC_LIJSTEN) for (const o of q.l()) if (o.mpSoort && o.hp > 0.3){ o.hp = 0.3; const d = o.x - playerX(); if (Math.abs(d) > 500) o.x = playerX() + Math.sign(d) * 500; } }   // dichtbij: een schorpioen is anders te lang onderweg
          return { raak, score: C.score - s0, fase: [C.fase, rosaJ.fase], er: raak.length ? undefined : vsVijanden().map(([k, o]) => [k, o.hp, Math.round(o.x - playerX()), rosaGemerkt(o), o.state]) }; });
        meld(r.raak.length && !r.raak[0][3] && r.score > 0, naam + ': een vijand die ze doodt telt mee', r);
        r = await p.evaluate(async () => { const C = pvp.coop, tik = () => new Promise(r => requestAnimationFrame(r)); for (const q of MPC_LIJSTEN) q.l().length = 0; C.fase = 'naarWinkel'; C.klok = 0.1; const u = { in: false, los: 0 };
          for (let t = performance.now(); performance.now() - t < 20000 && !C.inWinkel;) await tik();
          u.in = C.inWinkel; for (let t = performance.now(); performance.now() - t < 9000;){ await tik(); if (performance.now() - t > 7000 && rosaJ.fase !== 'zit') u.los++; } u.aan = rosaAan(); return u; });
        await foto('winkel'); meld(r.in && r.aan && !r.los, naam + ': in de winkel zit ze op je schouder', r);
      }
    }
    await c.close();
  };
  const L = [['designer', true, 'speer', false], ['designer', true, 'stok', true], ['designer', true, 'vuur', false], ['designer', false, 'speer', false], ['tester', true, 'speer', false]];
  for (const q of L) if (!EEN || q[2] === EEN) await rit(...q);
  console.log(mis ? mis + ' FOUT' : 'alles goed'); await b.close(); srv.close(); process.exit(mis ? 1 : 0);
});
