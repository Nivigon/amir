// De vuurspuwer tegen de kooiman in City Survival (vsRaak, vsKooiStop), met de echte toetsen: in zijn open moment kost een tik hem
// zijn kooi en doodt de volgende hem, gedekt breekt de zware klap zijn slag af (de tik niet), en vuur gaat door de kooi heen.
// En de hete kooi (KOOI_HEET) en wat de tester-logging van de fakkel telt.
// node tools/vuurkooi_test.js [--deel oud|heet] [--shots map]      Exitcode 1 bij een misser
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.css': 'text/css' };
let mis = 0; const meld = (ok, t) => { if (!ok) mis++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => {
  const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1280, height: 720 } }), url = 'http://127.0.0.1:' + srv.address().port + '/index.html';
  page.on('pageerror', e => meld(false, 'fout in de pagina: ' + e.message));
  page.on('response', r => { if (r.status() === 404) meld(false, '404 ' + r.url()); });
  await page.route(u => !u.href.startsWith('http://127.0.0.1'), r => r.abort());   // nooit een regel naar de echte testlog
  await page.goto(url); await page.waitForFunction(() => typeof mpSoloOpen === 'function');
  await page.evaluate(() => tlogZet(TLOG.rolKey, 'designer')); await page.reload(); await page.waitForFunction(() => typeof mpSoloOpen === 'function'); await page.waitForTimeout(1200);
  await page.evaluate(() => mpSoloOpen()); await page.waitForTimeout(400);
  await page.evaluate(() => mpWijzig(() => { pvp.inst.modus = 'coop'; pvp.inst.kaart = 'raid'; })); await page.click('#mpwpvuur');
  await page.waitForFunction(() => va && va.klaar && vfKan('vlam'), null, { timeout: 60000 }); await page.evaluate(() => mpStart());
  await page.waitForFunction(() => pvp && pvp.coop && running && !laadWacht && vuurAan(), null, { timeout: 120000 }); await page.waitForTimeout(1500);
  const arg = n => { const i = process.argv.indexOf(n); return i > 0 && process.argv[i + 1]; }, shots = arg('--shots'), deel = arg('--deel');   // --deel oud of heet: los van elkaar, twee tegelijk mag; zonder: allebei
  let foto = null;
  if (shots){ await page.evaluate(() => { window.__fotos = true; }); let bezig = false;
    foto = setInterval(async () => { if (bezig) return; bezig = true; try { const n = await page.evaluate(() => window.__foto); if (n){ await page.screenshot({ path: path.join(shots, 'kooi_' + n + '.png') }); await page.evaluate(() => { window.__foto = null; }); } } catch (e){} bezig = false; }, 60); }
  const R = await page.evaluate(async deel => {
    const raf = () => new Promise(requestAnimationFrame), d = (t, key) => window.dispatchEvent(new KeyboardEvent(t, { key, bubbles: true })), A = islotA(), C = pvp.coop, u = {};
    const tot = async (f, s = 4) => { const t = vsKlok, w = performance.now(); while (!f() && vsKlok - t < s && performance.now() - w < 20000){ invuln = 9; await raf(); } return !!f(); };
    const tik = async () => { d('keydown', 'f'); await raf(); d('keyup', 'f'); };
    const stil = o => { o.mpRustTot = performance.now() + 60000; };
    const zet = ver => {
      for (const q of MPC_LIJSTEN) q.l().length = 0; vsReset(); C.fase = 'wacht'; C.klok = 1e9; pvpPlaats(); facing = -1; lives = 3;
      const sp = { k: 'kooiman', hard: false }, o = [].concat(mpcMaak(sp, playerX() - ver * A, -1, ph))[0]; mpcNaMaak(o, sp, null);
      o.x = playerX() - ver * A; o.slagen = 1; o.wakker = o.beurt = true; o.mpRustTot = 0; return o;
    };
    const vrij = () => tot(() => !vsVast() && onGround && !jump && !rol);
    if (deel !== 'heet'){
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
      const w0 = performance.now();   // zijn rust (mpRustTot) loopt op de echte klok, niet op vsKlok
      await tot(() => { if (wat === 'klap' && Math.abs(o.x - playerX()) > A) o.x = playerX() - A; return o.state === 'smash' && (wat === 'tik' || vsKlok - t > 0.2); }); r.weer = +((performance.now() - w0) / 1000).toFixed(2); u['dekt_' + wat] = r;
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
    }
    if (deel !== 'oud'){
    // de hete kooi (KOOI_HEET): in het vuur laat hij los, je rolt erdoor, hij pakt hem weer op, een keer per vuur; een treffer dan kost hem zijn kooi
    const vuur = o => { vsKool.length = 0; vsKoolZet(-1, ph, { van: 0.1, tot: 4, duur: 6.5 }); }, shot = async n => { if (!window.__fotos) return; paused = true; window.__foto = n; while (window.__foto) await new Promise(k => setTimeout(k, 50)); paused = false; };   // het spel staat stil tot de foto er is
    { const o = zet(1.7), uit = u.heet = {}; await vrij(); stil(o); o.hp = o.maxHp = 9; const x0 = o.x; vuur(o); let t = vsKlok;
      await tot(() => o.heet > 0.7); await shot('heet'); await tot(() => o.kooiLos); uit.na = +(vsKlok - t).toFixed(2); uit.kooi = !o.kooiWeg; t = vsKlok; const kx = o.kooiLos && o.kooiLos.x;
      await new Promise(k => setTimeout(k, 500)); await shot('los'); const px = playerX(); facing = -1; d('keydown', 'v'); d('keyup', 'v'); let rolt = 0;
      await tot(() => { if (rol) rolt = 1; return rolt && !rol; }, 2); uit.rol = [rolt, +((px - playerX()) / A).toFixed(2), playerX() < kx]; await shot('erdoor');
      await tot(() => !o.kooiLos, 8); uit.weg = +(vsKlok - t).toFixed(2); uit.staat = o.state; uit.terug = Math.round(Math.abs(o.x - x0)); uit.slagDicht = 0;
      vsKool.forEach(p => { p.t = 0.5; }); o.mpRustTot = performance.now() + 60000; await tot(() => o.kooiLos, 3); uit.weer = !!o.kooiLos;
      vuur(o); o.x = playerX() - 1.5 * A; await tot(() => o.kooiLos, 3); uit.nieuw = !!o.kooiLos; }
    { const o = zet(1.5); await vrij(); stil(o); o.hp = o.maxHp = 9; vuur(o); await tot(() => o.kooiLos); vsKool.length = 0; const x = playerX(); world += o.x + 0.8 * A - x; await tik(); await tot(() => o.kooiWeg, 2); u.heetTik = [!!o.kooiWeg, mpcLeeft(o), !o.kooiLos, kooiWrakken.length]; }
    { const o = zet(1.7); await vrij(); stil(o); o.hp = o.maxHp = 0.6; o._x = 1; vuur(o); await tot(() => !mpcLeeft(o), 6); u.heetDood = [o.state, kooiSetNaam(o), !o.kooiLos]; }
    { const o = zet(1.7); await vrij(); stil(o); o.hp = o.maxHp = 9; vuur(o); await tot(() => o.heet > 0.6); kooiSet(o, 'smash'); o.frame = 6; await tot(() => o.kooiLos || o.impactDone, 3); u.heetSlag = [!!o.kooiLos, !!o.impactDone]; }
    { const o = zet(1.7); await vrij(); stil(o); o.hp = o.maxHp = 9; vuur(o); await tot(() => o.heet > 0.4); vsKool.length = 0; await tot(() => !(o.heet > 0), 2); u.heetKoel = [!!o.kooiLos, o.heet]; }
    }
    // de tester-logging: de fakkel per aanval, de moves en per ronde
    tlogRonde(tlog.potje, true); u.log = { m: tlog.potje.moves, raak: tlog.potje.raak, k: tlog.potje.kills, e: tlog.potje.effect, ro: tlog.potje.ro.l };
    vsStuit.los = 1000; const ft = [1030, 1070, 1400].map(t => vsStuitert({ isTrusted: true, timeStamp: t })); vsStuit.los = -1e9;
    tlogAf('menu'); const rij = tlogRij().pop(); u.ft = [ft.join(), String(rij.fToets).endsWith('30 70')]; u.rij = [rij.wapen, rij.winkelNa != null && /^\d+\/\d+\//.test(rij.drukte) && /kooiman/.test(rij.vijanden), Array.isArray(rij.perRonde) && rij.perRonde.length > 0, JSON.stringify(rij).length];   // de regel zoals hij naar de Sheet gaat
    return u;
  }, deel); clearInterval(foto);
  console.log('     ' + JSON.stringify(R));
  if (deel !== 'heet'){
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
  }
  if (deel !== 'oud'){
  const H = R.heet;
  meld(H.na > 0.7 && H.na < 1.2 && H.kooi, 'heet: na ' + H.na + ' s in het vuur laat hij zijn kooi los');
  meld(H.rol[0] && H.rol[2], 'zolang rol je erdoor (' + H.rol[1] + ' Amir)');
  meld(H.weg > 2 && H.weg < 4 && H.staat === 'duw', 'na ' + H.weg + ' s duwt hij hem weer');
  meld(!H.weer && H.nieuw, 'een keer per vuur, en in een nieuw vuur weer');
  meld(R.heetTik[0] && R.heetTik[1] && R.heetTik[2] && R.heetTik[3] === 1, 'een treffer dan kost hem zijn kooi, niet zijn leven');
  meld(R.heetDood.join() === 'dood,dood_bang,true', 'brandt hij dood zonder kooi in zijn handen, dan speelt dood_bang en valt de kooi om');
  meld(R.heetSlag[0] && !R.heetSlag[1], 'ook in de aanloop van zijn slag laat hij los');
  meld(!R.heetKoel[0] && !R.heetKoel[1], 'uit het vuur koelt de kooi af');
  }
  const G = R.log;
  if (deel !== 'heet')
  meld(G.m.tik > 0 && G.m.klap > 0 && G.m.spuwKlein > 0 && G.m.spuwGroot > 0 && G.raak['fakkel.tik'] > 0 && G.raak['fakkel.klap'] > 0 && G.raak['vuur.klein'] > 0 && G.raak['vuur.groot'] > 0 && !G.raak.vuur && G.k['fakkel.klap'] > 0 && (deel === 'oud' || G.e.kooiHeet > 0), 'de tester-logging telt de fakkel per aanval');
  meld(G.ro.length > 0 && G.ro[0].t > 0 && G.ro[0].m.tik > 0, 'en per ronde');
  meld(R.ft[0] === 'true,false,false' && R.ft[1], 'de log bewaart korte tussentijden van F, een natrillende toets telt niet');
  meld(R.rij[0] === 'fakkel' && R.rij[1] && R.rij[2], 'de regel voor de Sheet heeft perRonde, winkelNa, drukte en vijanden (' + R.rij[3] + ' tekens)');
  console.log(mis ? mis + ' FOUT' : 'alles OK');
  await browser.close(); srv.close(); process.exit(mis ? 1 : 0);
});
