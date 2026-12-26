// Een basis voor de vuurspuwer (regel 22): Torch speelt in Campaign en de Co-op episodes dezelfde kit als in Survival. Legt Survival naast The Clay City en The Ember Road:
// het veld vuur, de vuurpunten, de kalebas, wat er te koop is en je outfit; koopt dan alles en kijkt of het meegaat naar het volgende level,
// en of Momentum met zijn vakje en zijn woord verschijnt. Reinier houdt de oude slok.
// node tools/vuurbasis_test.js [map met schermbeelden]      Exitcode 1 bij een misser
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..'), map = process.argv[2];
if (map) fs.mkdirSync(map, { recursive: true });
const T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
let mis = 0; const meld = (ok, t, wat) => { if (!ok) mis++; console.log((ok ? 'OK    ' : 'FOUT  ') + t + (wat === undefined ? '' : '  ' + JSON.stringify(wat))); };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e){ r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); }).listen(0, '127.0.0.1', async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: map ? 2 : 1 }), eigen = 'http://127.0.0.1:' + srv.address().port;
  p.setDefaultTimeout(180000);
  p.on('pageerror', e => meld(false, 'fout in de pagina: ' + e.message)); p.on('response', r => { if (r.status() === 404) meld(false, '404 ' + r.url()); });
  await p.route(u => !u.href.startsWith(eigen), r => r.abort());   // nooit een regel naar de echte testlog
  await p.goto(eigen + '/index.html'); await p.waitForFunction(() => typeof kleiCoopStart === 'function' && typeof VUUR_BASIS !== 'undefined'); await p.waitForTimeout(1000);
  await p.evaluate(() => { tlogZet(TLOG.rolKey, 'designer'); });
  const outfit = await p.evaluate(() => { const o = MP_VUUR.slice(1).find(o => ppHeeft(o.id)) || MP_VUUR[0]; localStorage.setItem('amir.vuuroutfit', o.id); return o.id; });
  const klaar = ep => p.waitForFunction(ep => pvp && pvp.coop && !!pvp.coop.ep === ep && running && !laadWacht && vuurAan(), ep).then(() => p.waitForTimeout(500));
  const meet = () => p.evaluate(() => ({ vuur: JSON.stringify(level.vuur), max: vsPunMax(), vol: vsLading, kal: kalAan(), n: kal.n, koop: MPC_WINKEL.filter(q => q.vuur && mpcWinkelVoorMij(q)).map(q => q.k).join(), outfit: vaOutfitNu().id }));
  await p.evaluate(() => mpSoloOpen()); await p.waitForTimeout(400); await p.evaluate(() => mpWijzig(() => { pvp.inst.modus = 'coop'; pvp.inst.kaart = 'dye'; })); await p.click('#mpwpvuur');
  await p.waitForFunction(() => va && va.klaar); await p.evaluate(() => mpStart()); await klaar(false);
  const S = await meet(); meld(S.kal && S.n === 5 && S.max === 2 && S.outfit === outfit, 'Survival: de basis', S);
  const start = (i, r) => p.evaluate(([i, r]) => { duoKeuze.wapen = duoKeuze.wapenGloed = 'vuur'; kleiCoopStart(i, r); }, [i, r]).then(() => klaar(true));
  for (const [r, naam] of [['c', 'The Clay City'], ['e', 'The Ember Road']]){
    await start(0, r); const E = await meet(); meld(JSON.stringify(E) === JSON.stringify(S), naam + ': precies gelijk aan Survival', JSON.stringify(E) === JSON.stringify(S) ? undefined : E);
    // drinken: vijf slokken zonder wachttijd, dan leeg
    const D = await p.evaluate(async () => { const raf = () => new Promise(requestAnimationFrame), uit = [], d = (t) => document.dispatchEvent(new KeyboardEvent(t, { key: 'c', code: 'KeyC', bubbles: true }));
      for (const q of level.spawns) q.used = true; for (const q of MPC_LIJSTEN) q.l().length = 0; godMode = true;
      for (let i = 0; i < 6; i++){ vsLading = 0; d('keydown'); await raf(); await raf(); d('keyup'); await raf(); while (vsDrinkT > 0) await raf(); await raf(); uit.push(kal.n); } return uit; });
    meld(D.join() === '4,3,2,1,0,0', naam + ': vijf slokken achter elkaar, dan leeg', D);
    // alles kopen, dan het volgende level (bij The Ember Road eerst het marktplein)
    const K = await p.evaluate(() => { pvp.coop.goud = 900; return ['stootsterk', 'stootbeide', 'stootvaart', 'zwarefakkel', 'vuurdrank', 'kalgroot', 'kalpunt', 'dauw'].filter(k => { const g = pvp.coop.goud; mpcWinkelKoop(MPC_WINKEL.find(q => q.k === k)); return pvp.coop.goud === g; }); });
    meld(!K.length, naam + ': alles van Torch is te koop', K);
    await p.evaluate(() => { window._lv = level; mpEpVolgende(); }); await p.waitForFunction(() => level !== _lv && running && !laadWacht && vuurAan());
    if (r === 'e'){ await p.waitForFunction(() => marktNu()); await p.waitForTimeout(800); await p.evaluate(() => { window._lv = level; mpEpVolgende(); }); await p.waitForFunction(() => level !== _lv && !marktNu() && running && !laadWacht && vuurAan()); }
    await p.waitForTimeout(500);
    const N = await p.evaluate(() => ({ i: pvp.coop.ep.i, n: kal.n, max: vsPunMax(), vol: vsLading, dauw: islot.includes('dauw'), op: kalDauwKlaar(), sterk: vsBashUp('sterk'), beide: vsBashUp('beide'), vaart: vsVaartAan(), zwaar: vsZwaar(), bron: kalBron.length }));
    meld(N.i === 1 && N.n === 8 && N.max === 3 && N.vol === 3 && N.op && (r === 'e' || N.dauw) && N.sterk && N.beide && N.vaart && N.zwaar && !N.bron, naam + ': in level 2 alles mee, en de kalebas vol', N);
    const M = await p.evaluate(async () => { const raf = () => new Promise(requestAnimationFrame); godMode = true; vsVaartZet(3); for (let i = 0; i < 6; i++) await raf(); return [buffs.has('vaart'), (vsStatus() || [])[0], !!document.querySelector('#buffrij [data-naam="Momentum"]')]; });
    meld(M[0] && M[1] === 'MOMENTUM' && M[2], naam + ': Momentum met zijn vakje en zijn woord', M); if (map) await p.screenshot({ path: path.join(map, 'momentum_' + r + '.png') });
  }
  await p.evaluate(() => { pvpStop(); }); await p.waitForTimeout(300);
  await start(0, 'r'); const R = await meet(); meld(!R.kal && R.max === 2, 'Reinier (Elite test): de oude slok met wachttijd', R);
  await p.evaluate(() => { kleiCoopStop(); }); await p.waitForTimeout(400);
  const L = await p.evaluate(() => { const v = VUUR_BASIS === VUUR_13.vuur; return [v, typeof wapenKeuzeLevel]; }); meld(!L[0], 'de basis staat los van het testlevel Mwenge 13');
  await b.close(); srv.close(); console.log(mis ? mis + ' missers' : 'alles goed'); process.exit(mis ? 1 : 0);
});
