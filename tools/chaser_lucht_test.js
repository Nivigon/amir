// De chaser die midden in zijn sprong geduwd of verdoofd wordt, in City Survival: hij maakt zijn sprong af, komt op de grond en is te doden.
// Vroeger zette de duw hem op rennen terwijl hij nog in de lucht was; dan viel hij niet meer en was hij niet te raken (BAN_GJ, BAN_OP).
// Eerst de schouderstoot van Torch met de echte toetsen; dan, met het spel op pauze en vaste stapjes van 1/60 s, elke duw op tien momenten
// van de galerijsprong en de klimsprong: de stoot, een tweede stoot, de duw met de speer (DUW) en het mes.
// node tools/chaser_lucht_test.js [--kaart ishmul|dye] [--shots map] [--html bestand]      Standaard Ishmul, met Amir op de brug over de rivier. --html: een andere index.html, om een oude versie na te spelen. Exitcode 1 bij een misser
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.css': 'text/css' };
const arg = n => { const i = process.argv.indexOf(n); return i > 0 && process.argv[i + 1]; }, HTML = arg('--html'), shots = arg('--shots'), KAART = arg('--kaart') || 'ishmul';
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
  await page.evaluate(() => banLaadChaser());
  await page.waitForFunction(() => ['run', 'slag', 'afzet', 'zweef', 'landing', 'opkijk'].every(k => (banVar('as').bank[k] || [0]).every(i => i && i.complete && i.naturalWidth)), null, { timeout: 60000 }); await page.waitForTimeout(1000);
  if (shots) await page.exposeFunction('foto', n => page.screenshot({ path: path.join(shots, 'chaser_' + n + '.png') })); else await page.evaluate(() => { window.foto = async () => {}; });
  const R = await page.evaluate(async () => {
    const raf = () => new Promise(requestAnimationFrame), d = (t, key) => window.dispatchEvent(new KeyboardEvent(t, { key, bubbles: true })), A = islotA(), C = pvp.coop, u = {};
    const tot = async (f, s = 4) => { const t = vsKlok, w = performance.now(); while (!f() && vsKlok - t < s && performance.now() - w < 20000){ invuln = 9; await raf(); } return !!f(); };
    const vrij = () => tot(() => !vsVast() && onGround && !jump && !rol);
    const bij = (x, h) => { world += x - playerX(); if (h !== undefined) ph = h; facing = -1; };
    const leeg = () => { for (const q of MPC_LIJSTEN) q.l().length = 0; vsReset(); C.fase = 'wacht'; C.klok = 1e9; pvpPlaats(); lives = 3; };
    const maak = (x, base) => { const sp = { k: 'chaser', hard: false }, o = [].concat(mpcMaak(sp, x, -1, base))[0]; mpcNaMaak(o, sp, null); o.mpRustTot = performance.now() + 60000; return o; };
    // een chaser die van een galerij springt naar Amir op het midden van de kaart (op Ishmul de brug), of anders vlak naast de galerij; geeft hem terug in de hurk
    const galerij = async () => {
      leeg(); await vrij();
      const sc = nowScale();
      for (const naast of [false, true]) for (const D of mpcKaart().deuren.filter(q => q.verdieping > 0 && !q.balkon)){
        const dm = stadDeurMaat(D, sc), base = dm && stadDeurVloer(D, sc); if (base == null) continue;
        const o = maak(dm.cx, base), ax = naast ? dm.cx + 2.5 * A : mpcKaart().midden; bij(ax, vloerBij(ax, 60)); vsStootN = 9; vsStootKoel = 0;
        if (await tot(() => o.state === 'afzet', 5)) return o;
        bandieten.length = 0;
      }
      return null;
    };
    // de schouderstoot, vanaf zijn landingsplek naar hem toe, zodat zijn schouder raakt als de chaser nog in de lucht is
    const stoot = async o => {
      if (!await tot(() => o.air > 0, 3)) return false;
      const pijl = o.gjDir < 0 ? 'ArrowRight' : 'ArrowLeft'; bij(o.gjX1, o.base); facing = -o.gjDir;
      d('keydown', 'ArrowDown'); d('keydown', pijl); await raf(); d('keydown', 'f'); await raf(); d('keyup', 'f'); const aan = !!vsStoot; d('keyup', pijl); d('keyup', 'ArrowDown'); return aan;
    };
    const dood = async o => { for (let n = 0; mpcLeeft(o) && n < 6; n++){ await vrij(); await tot(() => vsKlok > vsTikT); bij(o.x + 0.8 * A); d('keydown', 'f'); await raf(); d('keyup', 'f'); await tot(() => !mpcLeeft(o), 1); } return !mpcLeeft(o); };
    { const o = await galerij(), r = u.toets = { gevonden: !!o };
      if (o){ r.aan = await stoot(o); r.raak = await tot(() => o.stokStun > 0, 1.2); r.hoog = Math.round(o.air); r.plek = [Math.round(o.x), Math.round(o.base), Math.round(terrainH(o.x))]; const t = vsKlok;
        r.neer = await tot(() => !(o.air > 0), 3); r.na = +(vsKlok - t).toFixed(2); r.stun = o.stokStun > 0; r.staat = o.state; r.air = Math.round(o.air); await foto(r.neer ? 'neer' : 'hangt'); r.dood = await dood(o); } }
    // vaste stapjes: de plek van de galerijsprong, en terug omhoog met de klimsprong
    const o0 = await galerij(); if (!o0) return u;
    await tot(() => o0.air > 0, 3); const boven = { x: o0.gjX0, base: o0.base + o0.air }, onder = { x: o0.gjX1, base: o0.base }, dir = o0.gjDir;
    await vrij(); paused = true; await raf();
    const stap = () => updateBandieten(1 / 60, platsNear(nowScale(), Infinity), cliffAt());
    const spring = soort => {
      bandieten.length = 0; let o;
      if (soort === 'galerij'){ o = maak(boven.x, boven.base); bij(onder.x + dir * 2 * A, onder.base); banGjStart(o, dir); }
      else { o = maak(onder.x, onder.base); bij(boven.x, boven.base); banOpStart(o, { d: -dir, x1: boven.x, f: boven.base }); }
      o.hp = o.maxHp = 3; for (let i = 0; i < 120 && !(o.air > 0); i++) stap(); return o;
    };
    const mesOud = mesWaarde;
    const DUWEN = {
      niets: () => {},
      stoot: o => vsTref('bandieten', o, { st: true, kt: -dir, kn: 850 }),
      stoot2: o => { vsStootStun('bandieten', o, -dir, 850, 2); vsStootStun('bandieten', o, -dir, 850, 2, false, true); },
      wankel: o => vsStootStun('bandieten', o, -dir, 400, 0.5, true),
      duw: o => { comboX = true; duwId++; try { hitBandiet(o); } finally { comboX = false; } },
      mes: o => { mesWaarde = () => ({ koel: 1, duw: 60, stil: 0.4 }); o.afweerTot = 0; try { mesAfweer(o, 'bandiet'); } finally { mesWaarde = mesOud; } }
    };
    const eind = o => [Math.round(o.x), Math.round(o.base), Math.round(o.air)];
    for (const soort of ['galerij', 'klim']) for (const wat in DUWEN){
      const r = (u[soort] || (u[soort] = {}))[wat] = { hangt: 0, mis: 0, n: 0, stun: 0, plek: new Set() };
      let o = spring(soort), duur = 0; while (o.air > 0 && duur < 300){ stap(); duur++; }
      for (let k = 0; k < 10; k++){
        o = spring(soort); for (let i = 0; i < Math.floor(duur * k / 10); i++) stap();
        if (!(o.air > 0)) continue;
        r.n++; DUWEN[wat](o); for (let i = 0; i < 150 && o.air > 0; i++) stap();
        r.plek.add(eind(o).join()); if (o.air > 0) r.hangt++; if (o.stokStun > 0) r.stun++;
        o.inv = 0; for (let i = 0; i < 6 && mpcLeeft(o); i++) vsRaak('bandieten', o, 1, -dir, 0, true);
        if (mpcLeeft(o)) r.mis++;
      }
      r.plek = [...r.plek];
    }
    // op de grond schuift hij nog steeds weg en is hij verdoofd
    { bandieten.length = 0; const o = maak(onder.x, onder.base); stap(); const x = o.x; DUWEN.stoot(o); u.grond = [o.stokStun > 0, o.state, Math.sign(o.knock) === -dir]; for (let i = 0; i < 20; i++) stap(); u.grond.push(Math.round(Math.abs(o.x - x)) > 40); }
    paused = false; return u;
  });
  console.log('     ' + JSON.stringify(R));
  const T = R.toets, J = JSON.stringify;
  meld(T.gevonden && T.aan && T.raak && T.hoog > 0, 'met de toetsen: de schouderstoot raakt de chaser in zijn sprong, ' + T.hoog + ' boven de grond');
  meld(T.neer, 'hij komt neer (na ' + T.na + ' s) in plaats van te blijven hangen'); meld(T.stun, 'en is dan nog verdoofd'); meld(T.dood, 'en de fakkel doodt hem');
  for (const s of ['galerij', 'klim']) for (const w in (R[s] || { niets: 0 })){
    const r = R[s] && R[s][w]; meld(r && r.n >= 9 && !r.hangt && !r.mis && J(r.plek) === J(R[s].niets.plek), s + 'sprong, ' + w + ': ' + (r ? r.n + ' momenten, ' + r.hangt + ' bleven hangen, ' + r.mis + ' niet te doden' : 'niet gespeeld'));
    if (r && w.startsWith('stoot')) meld(r.stun === r.n, '  en verdoofd na het neerkomen');
  }
  meld(J(R.grond) === '[true,"run",true,true]', 'op de grond: de stoot verdooft hem en duwt hem weg');
  console.log(mis ? mis + ' FOUT' : 'alles OK');
  await browser.close(); srv.close(); process.exit(mis ? 1 : 0);
});
