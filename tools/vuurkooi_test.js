// De vuurspuwer tegen de kooiman in City Survival (vsRaak, vsKooiStop), met de echte toetsen: in zijn open moment kost een tik hem
// zijn kooi en doodt de volgende hem, gedekt breekt de zware klap zijn slag af (de tik niet), en vuur gaat door de kooi heen.
// node tools/vuurkooi_test.js      Exitcode 1 bij een misser
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.css': 'text/css' };
let mis = 0; const meld = (ok, t) => { if (!ok) mis++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => {
  const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1280, height: 720 } }), url = 'http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html';
  page.on('pageerror', e => meld(false, 'fout in de pagina: ' + e.message));
  page.on('response', r => { if (r.status() === 404) meld(false, '404 ' + r.url()); });
  await page.route(u => !u.href.startsWith('http://127.0.0.1'), r => r.abort());   // nooit een regel naar de echte testlog
  await page.goto(url); await page.waitForFunction(() => typeof mpSoloOpen === 'function');
  await page.evaluate(() => tlogZet(TLOG.rolKey, 'designer')); await page.reload(); await page.waitForFunction(() => typeof mpSoloOpen === 'function'); await page.waitForTimeout(1200);
  await page.evaluate(() => mpSoloOpen()); await page.waitForTimeout(400);
  await page.evaluate(() => mpWijzig(() => { pvp.inst.modus = 'coop'; pvp.inst.kaart = 'raid'; })); await page.click('#mpwpvuur');
  await page.waitForFunction(() => va && va.klaar && vfKan('vlam'), null, { timeout: 60000 }); await page.evaluate(() => mpStart());
  await page.waitForFunction(() => pvp && pvp.coop && running && !laadWacht && vuurAan(), null, { timeout: 120000 }); await page.waitForTimeout(1500);
  const R = await page.evaluate(async () => {
    const raf = () => new Promise(requestAnimationFrame), d = (t, key) => window.dispatchEvent(new KeyboardEvent(t, { key, bubbles: true })), A = islotA(), C = pvp.coop, u = {};
    const tot = async (f, s = 4) => { const t = vsKlok; while (!f() && vsKlok - t < s){ invuln = 9; await raf(); } return !!f(); };
    const tik = async () => { d('keydown', 'f'); await raf(); d('keyup', 'f'); };
    const stil = o => { o.mpRustTot = performance.now() + 60000; };
    const zet = ver => {
      for (const q of MPC_LIJSTEN) q.l().length = 0; vsReset(); C.fase = 'wacht'; C.klok = 1e9; pvpPlaats(); facing = -1; lives = 3;
      const sp = { k: 'kooiman', hard: false }, o = [].concat(mpcMaak(sp, playerX() - ver * A, -1, ph))[0]; mpcNaMaak(o, sp, null);
      o.x = playerX() - ver * A; o.slagen = 1; o.wakker = o.beurt = true; o.mpRustTot = 0; return o;
    };
    const vrij = () => tot(() => !vsVast() && onGround && !jump && !rol);
    // open: tik breekt de kooi, de volgende slag (de klap) of een losse tik doodt hem
    for (const wat of ['klap', 'tik']){
      const o = zet(0.8), k0 = C.kills; await vrij(); kooiSet(o, 'recovery'); stil(o); await tik(); await tot(() => o.kooiWeg);
      const na = { weg: !!o.kooiWeg, leeft: mpcLeeft(o), hp: o.hp };
      if (wat === 'tik'){ await vrij(); await tot(() => vsKlok > vsTikT); await tot(() => !(o.inv > 0)); world += o.x + 0.8 * A - playerX(); facing = -1; }
      await tik(); await tot(() => !mpcLeeft(o)); u['open_' + wat] = { ...na, dood: !mpcLeeft(o), kills: C.kills - k0 };
    }
    // met alleen de klap in zijn open moment
    { const o = zet(0.8); await vrij(); kooiSet(o, 'recovery'); stil(o); vsTikT = vsKlok + 9; await tik(); await tot(() => o.kooiWeg); u.openKlap = [!!o.kooiWeg, mpcLeeft(o)]; }
    // gedekt: de tik breekt niets af, de klap wel; daarna een seconde rust, en dan slaat hij weer
    for (const wat of ['tik', 'klap']){
      const o = zet(0.9); await vrij(); if (wat === 'klap') vsTikT = vsKlok + 9; const h = o.hp;
      stil(o); await tik(); await tot(() => vsKlap && vsKlap.t > vsKlap.K.raak - 0.06); kooiSet(o, 'smash'); o.frame = 8; o.mpRustTot = 0;
      await tot(() => o.hp < h); await raf(); const r = { schade: h - o.hp, staat: o.state, kooi: !o.kooiWeg }; const t = vsKlok;
      await tot(() => { if (wat === 'klap' && Math.abs(o.x - playerX()) > A) o.x = playerX() - A; return o.state === 'smash' && (wat === 'tik' || vsKlok - t > 0.2); }); r.weer = +(vsKlok - t).toFixed(2); u['dekt_' + wat] = r;
    }
    // na de inslag breekt de klap niets meer af
    { const o = zet(0.8); await vrij(); vsTikT = vsKlok + 9; stil(o); await tik(); await tot(() => vsKlap && vsKlap.t > vsKlap.K.raak - 0.06); kooiSet(o, 'smash'); o.frame = KOOI.impact + 1; o.impactDone = true; const h = o.hp;
      await tot(() => o.hp < h || o.kooiWeg); await raf(); u.naInslag = [o.state, h - o.hp]; }
    u.K = { tik: VS.punten.tik.schade, klap: VS.punten.klap.schade, klein: VS.punten.klein.schade, groot: VS.punten.grote.schade };   // de getallen van de kit (Mwenge 10)
    // vuur: klein en groot, schade door de kooi heen; ook in zijn open moment
    for (const wat of ['vuur', 'groot', 'openvuur']){
      const o = zet(2); await vrij(); stil(o); vsLading = vsPunMax(); const h = o.hp;
      d('keydown', 'f'); await tot(() => vsLaad && (wat === 'groot' ? vsLaad.groot : vsLaad.vol)); if (wat === 'openvuur') kooiSet(o, 'recovery'); d('keyup', 'f'); await tot(() => o.hp < h); u[wat] = [h - o.hp, !!o.kooiWeg, mpcLeeft(o)];
    }
    // de stap van de slag: een zweepman vlak voor hem houdt hem tegen, maar niet als hij te hoog of te laag staat voor de fakkel (stokVijandVoor)
    for (const [wat, dh] of [['gelijk', 0], ['dak', 1.3], ['laag', -1.3]]){
      zet(2); kooimannen.length = 0; await vrij(); const sp = { k: 'zweepman', hard: false }, o = [].concat(mpcMaak(sp, playerX() - 0.35 * A, -1, ph))[0]; mpcNaMaak(o, sp, null); stil(o);
      const x = playerX(), ox = x - 0.35 * A, b = ph + dh * CHAR_H, h = o.hp; o.x = ox; o.base = b;
      await tik(); await tot(() => { if (o.hp === h){ o.x = ox; o.base = b; } return vsKlap && vsKlap.t >= vsKlap.K.uit; }); u['stap_' + wat] = [+((x - playerX()) / A).toFixed(2), h - o.hp];
    }
    return u;
  });
  console.log('     ' + JSON.stringify(R));
  for (const w of ['klap', 'tik']){ const q = R['open_' + w]; meld(q.weg && q.leeft && q.dood && q.kills === 1, 'open: een tik kost hem zijn kooi, en de ' + w + ' erna doodt hem'); }
  meld(R.openKlap[0] && R.openKlap[1], 'open: ook de zware klap kost hem alleen zijn kooi');
  meld(R.dekt_tik.schade === R.K.tik && R.dekt_tik.staat === 'smash', 'gedekt: de tik breekt zijn slag niet af');
  meld(R.dekt_klap.schade === R.K.klap && R.dekt_klap.staat === 'duw' && R.dekt_klap.kooi, 'gedekt: de zware klap breekt zijn slag af, met dezelfde schade');
  meld(R.dekt_klap.weer > 0.8 && R.dekt_klap.weer < 1.6, 'na ' + R.dekt_klap.weer + ' s slaat hij weer');
  meld(R.naInslag[0] === 'smash' && R.naInslag[1] === R.K.klap, 'raakt de kooi de grond al, dan breekt de klap niets af');
  meld([R.vuur, R.openvuur].every(v => v.join() === R.K.klein + ',false,true'), 'de kleine spuw doet ' + R.K.klein + ' schade door de kooi heen');
  meld(R.groot.join() === R.K.groot + ',false,true', 'de grote spuw ' + R.K.groot);
  meld(R.stap_gelijk[0] < 0.1 && R.stap_gelijk[1] > 0, 'een zweepman vlak voor hem: geen stap, wel raak');
  meld([R.stap_dak, R.stap_laag].every(v => v[0] > 0.4 && !v[1]), 'een zweepman op een dak of veel lager houdt de stap niet tegen');
  console.log(mis ? mis + ' FOUT' : 'alles OK');
  await browser.close(); srv.close(); process.exit(mis ? 1 : 0);
});
