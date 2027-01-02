// De spawnrust van de kooiman en de elites in Survival (MPC.spawnRustElite, kooiVersStap): ze beginnen de eerste tijd geen aanval, door een verse
// kooiman loop, sprint en rol je zo heen zonder schade, terwijl hij zijn kooi van de grond raapt. Met een stilgezette klok, dus los van de snelheid van de machine.
//   node tools/verschijnen_test.js [kooiman|elites]     (zonder woord allebei, samen zo'n drie minuten)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), deel = process.argv[2] || '';
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
// [soort, afstand in Amir, wat Amir doet: '' staat stil, L loopt, S sprint, R loopt en rolt; kant van de vijand: -1 links]
const KOOI = [['kooiman', 0.6, 'S'], ['kooiman', 1, 'S'], ['kooiman', 1.5, 'S'], ['kooiman', 1, 'L'], ['kooiman', 0.9, 'R'], ['kooiman', 1.3, 'R'], ['kooiman', 1.8, 'R'], ['kooiman', 1, '']];
const ELITE = [['reinier', 1, ''], ['reinier', 0.5, ''], ['reinier', 3, ''], ['nando', 1, ''], ['joyembe', 1, ''], ['bandiet+', 1, ''], ['bandiet', 1, '']];
const gevallen = deel === 'kooiman' ? KOOI : deel === 'elites' ? ELITE : KOOI.concat(ELITE);
let fouten = 0;
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 585 } }); p.setDefaultTimeout(150000);
  p.on('pageerror', e => { fouten++; console.log('FOUT in de pagina:', e.message); });
  await p.clock.install();
  await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html'); await p.waitForFunction(() => typeof mpSoloOpen === 'function'); await p.waitForTimeout(1200);
  await p.evaluate(() => mpSoloOpen()); await p.waitForTimeout(600);
  await p.evaluate(() => { pvp.inst.kaart = 'dye'; mpStart(); }); await p.waitForFunction(() => pvp && pvp.coop && pvp.solo && running && !laadWacht); await p.waitForTimeout(1000);
  await p.evaluate(() => { const C = pvp.coop; C.fase = 'wacht'; C.klok = 1e9; C.rij = []; kooiLaad(); kooiBangLaad(); reiLaad(); nanLaadAlles(); joyLaad(); });
  await p.waitForFunction(() => REI_DATA && nanData && nanImgs); await p.waitForTimeout(3000);
  await p.clock.pauseAt(new Date(Date.now() + 60000));
  const rusten = await p.evaluate(() => Object.assign({ bandiet: MPC.spawnRust, 'bandiet+': MPC.spawnRustElite.garde }, MPC.spawnRustElite));
  for (const [k, a, doet] of gevallen){
    await p.evaluate(([k, a]) => {
      for (const l of [bandieten, schildmannen, zweepmannen, kooimannen, jasusis, reinieren, kruisbogen]) l.length = 0;
      const C = pvp.coop; C.fase = 'wacht'; C.klok = 1e9; C.rij = []; dead = false; hp = 99; invuln = 0; knock = 0; hurt = 0; rol = null; rolKoel = 0;
      const T = () => performance.now() / 1000;
      if (!window.__h){ window.__h = hurtPlayer; hurtPlayer = function(){ if (M.raak == null) M.raak = T() - M.t0; }; }
      world = -1223; ph = vloerBij(world, 0);
      const A = CHAR_H * nowScale(), hard = k === 'bandiet+', sp = { k: hard ? 'bandiet' : k, hard }, x = world - a * A;
      const o = mpcMaak(sp, x, -1, terrainH(x)); mpcNaMaak(o, sp, null);
      const s = Array.isArray(o) ? o[0] : o; window.M = { t0: T(), w0: world, A };
      const valt = () => s.nando ? /haal|springw|worp/.test(s.anim) : s.st != null ? s.st === 'aanval' : ['smash', 'slag', 'worp'].includes(s.state);
      clearInterval(window.__iv); window.__iv = setInterval(() => {
        const t = T() - M.t0, d = playerX() - s.x;
        if (M.aanval == null && valt()) M.aanval = t;
        if (d < 0 && M.voorbij == null) M.voorbij = t;
        if (k === 'kooiman' && M.raap == null) M.raap = s.state === 'recovery' ? 1 : 0;
        if (k === 'kooiman' && t < MPC.spawnRustElite.kooiman && kooiOpen(s)) M.open = 1;
        if (k === 'kooiman' && M.klaar == null && s.state !== 'recovery') M.klaar = t;
      }, 8);
    }, [k, a]);
    if (doet) await p.keyboard.down('ArrowLeft');
    if (doet === 'S') await p.keyboard.down('Shift');
    if (doet === 'R'){ await p.clock.runFor(100); await p.keyboard.press('v'); }
    await p.clock.runFor(doet ? 900 : 2600);
    if (doet){ await p.keyboard.up('ArrowLeft'); await p.keyboard.up('Shift'); await p.clock.runFor(1200); }
    const r = await p.evaluate(() => { const q = {}; for (const i of ['aanval', 'raak', 'voorbij', 'raap', 'klaar', 'open']) q[i] = M[i] == null ? null : +M[i].toFixed(2); return q; });
    const rust = rusten[k], goed = (r.aanval == null || r.aanval >= rust - 0.02) && (r.raak == null || r.raak >= rust - 0.02)
      && (k !== 'bandiet' || (r.aanval != null && r.aanval < 0.9)) && (k === 'kooiman' ? (r.raak == null || r.raak > r.aanval + 0.2) && r.raap === 1 && r.open !== 1 && (!doet || (r.voorbij != null && r.voorbij < rust)) : true);
    if (!goed) fouten++;
    console.log((goed ? 'OK   ' : 'FOUT ') + k + ' op ' + a + ' Amir, ' + ({ '': 'stil', L: 'lopen', S: 'sprinten', R: 'rollen' })[doet] + ': ' + JSON.stringify(r));
  }
  await b.close(); srv.close(); process.exit(fouten ? 1 : 0);
});
