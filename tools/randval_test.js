// Van een galerij geslagen (FC_VAL) op Ishmul: welke duw slaat een bandiet of schildbandiet eraf, een halve schade en een kreet bij het neerkomen, een stand van
// het schild, een kill op zijn laatste halve leven, en niets bij een tik of de eigen sprong van de chaser. Met het spel op pauze en vaste stapjes van 1/60 s.
// Ook het vuurgeluid van Torch (torchVuur) en zijn schakelaar onder Settings.
// node tools/randval_test.js [--kaart ishmul|dye] [--html bestand]      Exitcode 1 bij een misser. Online: tools/mptest.js --vuur host,gast
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.css': 'text/css' };
const arg = n => { const i = process.argv.indexOf(n); return i > 0 && process.argv[i + 1]; }, HTML = arg('--html'), KAART = arg('--kaart') || 'ishmul';
let mis = 0; const meld = (ok, t) => { if (!ok) mis++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => {
  let p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (HTML && p.endsWith('/index.html')) p = path.resolve(HTML);
  fs.readFile(p, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 960, height: 540 } }), url = 'http://127.0.0.1:' + srv.address().port + '/index.html';
  page.on('pageerror', e => meld(false, 'fout in de pagina: ' + e.message));
  page.on('response', r => { if (r.status() === 404) meld(false, '404 ' + r.url()); });
  await page.route(u => !u.href.startsWith('http://127.0.0.1'), r => r.abort());   // nooit een regel naar de echte testlog
  await page.goto(url); await page.waitForFunction(() => typeof mpSoloOpen === 'function');
  await page.evaluate(() => tlogZet(TLOG.rolKey, 'designer')); await page.reload(); await page.waitForFunction(() => typeof mpSoloOpen === 'function'); await page.waitForTimeout(1200);
  await page.evaluate(() => mpSoloOpen()); await page.waitForTimeout(400);
  await page.evaluate(k => mpWijzig(() => { pvp.inst.modus = 'coop'; pvp.inst.kaart = k; }), KAART); await page.click('#mpwpvuur');
  await page.waitForFunction(() => va && va.klaar && vfKan('vlam'), null, { timeout: 60000 }); await page.evaluate(() => mpStart());
  await page.waitForFunction(() => pvp && pvp.coop && running && !laadWacht && vuurAan(), null, { timeout: 300000 });
  await page.waitForTimeout(1000);
  const R = await page.evaluate(async () => {
    const u = {}, raf = () => new Promise(requestAnimationFrame), A = islotA(), C = pvp.coop;
    // het geluid: mijn eigen fakkel, uit en weer aan, dood, en een teamgenoot dichtbij, verder weg en buiten bereik
    const T = FAKKEL.geluid.torch, g = u.geluid = { zelf: torchVuur() }, knop = w => document.querySelector('[data-torchgel=' + w + ']').click();
    knop('uit'); g.uit = [torchVuur(), localStorage.getItem('amir.torchgeluid')]; knop('aan'); g.aan = torchVuur();
    { const echt = [vsAan, pvpAnderen, mpVuurVan], oud = pvp.anders; vsAan = () => false; pvpAnderen = () => [7]; mpVuurVan = p => p === 7; g.ander = [];
      for (const [d, dood] of [[0, 0], [T.bereik / 2, 0], [T.bereik * 2, 0], [0, 1]]){ pvp.anders = { 7: { g: { x: playerX() + d, d: dood } } }; g.ander.push(+torchVuur().toFixed(2)); }
      [vsAan, pvpAnderen, mpVuurVan] = echt; pvp.anders = oud; }
    C.fase = 'wacht'; C.klok = 1e9; const w = performance.now(); while (performance.now() - w < 2500) await raf(); g.vol = +fakkelVol.toFixed(2); g.snd = wantSound;
    // een galerij met een veilige landing
    paused = true; await raf();
    const plats = platsNear(nowScale(), Infinity), cliff = cliffAt(), halfL = BAN_LIJF.half * banScale(); let P = null, kant = 0;
    for (const p of stadVloeren()) for (const k of [-1, 1]) if (!P){ const x = (k < 0 ? p.left : p.right) - k * (halfL + 60); if (p.right - p.left > 4 * halfL && vloerBij(x, p.topH) === p.topH && fcValLanding({ x, base: p.topH }, k, halfL, plats, cliff)){ P = p; kant = k; } }
    u.plek = P && [Math.round(P.left), Math.round(P.right), Math.round(P.topH), kant]; if (!P) return u;
    let kreet = []; const echtKreet = kooiPijn; kooiPijn = (t, v) => { kreet.push([t, v > 0]); };
    const proef = (k, wat, zet = {}, af = 60) => {
      bandieten.length = schildmannen.length = 0; vsReset(); kreet = [];
      const x = (kant < 0 ? P.left : P.right) - kant * (halfL + af), sp = { k: k === 'bandieten' ? 'bandiet' : k, hard: false };
      const lijst = k === 'schildmannen' ? schildmannen : bandieten;
      if (k === 'schildmannen') sbSpawn('schildman', -kant, x, P.topH); else { const o = [].concat(mpcMaak(sp, x, -kant, P.topH))[0]; mpcNaMaak(o, sp, null); }
      const o = lijst[lijst.length - 1]; o.x = x; o.base = P.topH; o.air = 0; o.dropping = false; o.introKind = null; o.mpRustTot = performance.now() + 60000; if (k !== 'schildmannen') o.hp = o.maxHp = 3; Object.assign(o, zet);
      world += x - kant * 0.8 * A - playerX(); ph = P.topH; invuln = 99;
      const stap = () => { updateBandieten(1 / 60, plats, cliff); updateSchildmannen(1 / 60, plats, cliff); fcValKlapStap(); gkNaTreffer(1 / 60); };
      for (let i = 0; i < 2; i++) stap(); o.x = x; o.rust = 9;
      wat(o, k); let voor = null, viel = false;
      for (let i = 0; i < 400 && !(voor && voor.n && i > 200); i++){ if (o.valX1 != null){ viel = true; voor = [o.hp, o.schild]; } stap(); if (viel && o.valX1 == null && voor.n === undefined) voor.n = [o.hp, o.schild]; }
      if (viel && !voor.n) return { viel, hangt: [Math.round(o.air), Math.round(o.x), Math.round(o.valX1), o.state, o.valT], kreet };
      return { viel, schade: viel ? +(voor[0] - voor.n[0]).toFixed(2) : 0, schild: viel && voor[1] !== undefined ? voor[1] - voor.n[1] : 0, kreet, leeft: mpcLeeft(o), op: Math.round(o.base) === Math.round(P.topH) };
    };
    const stoot = (o, k) => vsTref(k, o, { st: true, kt: kant, kn: 1150, du: 2 }), klap = (o, k) => vsTref(k, o, { pt: true, s: 1, kt: kant, kn: 1150, dr: true }), tik = (o, k) => vsTref(k, o, { pt: true, tik: true, s: 0.5, kt: kant, kn: 1150, dr: true });
    const slam = o => { o.gkVan = o.x - kant * 50; o.gkKlaar = false; o.gkOnder = true; };
    const draai = f => { const echt = comboTerugNu; comboTerugNu = () => true; try { f(); } finally { comboTerugNu = echt; } };
    u.stoot = proef('bandieten', stoot); u.klap = proef('bandieten', klap); u.tik = proef('bandieten', tik); u.slam = proef('bandieten', slam); u.stun = proef('bandieten', o => { o.knock = kant * 400; stokRandDuw(o); });
    u.ver = proef('bandieten', stoot, {}, 320); u.draai = proef('bandieten', o => draai(() => { hitBandiet(o); o.knock = kant * 1150; })); u.na = proef('bandieten', o => { o.stokStun = 2; o.knock = kant * 400; stokRandDuw(o, true); }); u.draaiSchild = proef('schildmannen', o => draai(() => hitSchildman(o, 'steek'))); u.klapSchild = proef('schildmannen', klap); u.slamSchild = proef('schildmannen', o => { o.state = 'flinch'; o.frame = SCHB.flinchVan; o.acc = 0; o.knockV = kant * SCHB.flinchDuw; slam(o); });
    u.laatste = proef('bandieten', stoot, { hp: 0.5 }); u.schild = proef('schildmannen', stoot); u.schildLaatste = proef('schildmannen', stoot, { schild: 1 }); u.kaal = proef('schildmannen', stoot, { schild: 0, metSchild: false });
    // de eigen sprong van de chaser
    { bandieten.length = 0; kreet = []; const sp = { k: 'chaser', hard: false }, x = (kant < 0 ? P.left : P.right) - kant * (halfL + 60), o = [].concat(mpcMaak(sp, x, -kant, P.topH))[0]; mpcNaMaak(o, sp, null); const hp = o.hp; world += x + kant * 3 * A - playerX(); ph = vloerBij(playerX(), 60); banGjStart(o, kant); let lucht = false;
      for (let i = 0; i < 200; i++){ updateBandieten(1 / 60, plats, cliff); fcValKlapStap(); lucht = lucht || o.air > 0; } u.chaser = [lucht, hp - o.hp, kreet.length]; }
    kooiPijn = echtKreet; paused = false; return u;
  });
  const J = JSON.stringify; for (const k in R) console.log('     ' + k + ' ' + J(R[k]));
  const G = R.geluid; meld(G.zelf === 0.33 && G.aan === 0.33 && J(G.uit) === '[0,"uit"]', 'het vuurgeluid van je eigen fakkel, en de schakelaar'); meld(J(G.ander) === '[0.6,0.3,0,0]', 'een teamgenoot: harder dichtbij, stil ver weg en als hij dood is'); meld(!G.snd || Math.abs(G.vol - 0.33) < 0.03, 'het loopt ook echt mee zonder wandfakkels');
  meld(!!R.plek, 'een galerij met een veilige landing');
  if (R.plek){
    for (const k of ['stoot', 'stun']) meld(R[k].viel && R[k].schade === 0.5 && J(R[k].kreet) === '[[1,true]]' && R[k].leeft, 'bandiet, ' + k + ': valt, een halve schade en een kreet');
    for (const k of ['tik', 'klap', 'slam', 'draai', 'na']) meld(!R[k].viel && R[k].op && !R[k].kreet.length, 'bandiet, ' + k + ': blijft boven staan'); meld(R.laatste.viel && !R.laatste.leeft && !R.laatste.kreet.length, 'zijn laatste halve leven: hij is dood, zonder tweede kreet');
    meld(!R.ver.viel, 'te ver van de rand (320): hij blijft boven'); meld(!R.slamSchild.viel && !R.klapSchild.viel && !R.draaiSchild.viel, 'schildbandiet, slam, klap en draaislag: blijft boven');
    meld(R.schild.viel && R.schild.schild === 1 && R.schild.schade === 0 && J(R.schild.kreet) === '[[0.93,true]]', 'schildbandiet: een stand van zijn schild en een kreet'); meld(R.schildLaatste.schild === 1 && R.schildLaatste.leeft, 'zijn laatste stand: het schild breekt, hij leeft nog'); meld(R.kaal.viel && R.kaal.schade === 0.5 && R.kaal.leeft, 'zonder schild: een halve schade');
    meld(R.chaser[0] && R.chaser[1] === 0 && !R.chaser[2], 'de eigen sprong van de chaser kost niets');
  }
  console.log(mis ? mis + ' FOUT' : 'alles OK');
  await browser.close(); srv.close(); process.exit(mis ? 1 : 0);
});
