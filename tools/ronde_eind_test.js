// Vijf dingen uit de testlog (31-12-2026) in Co-op solo op groot Kofara (dye):
//   rest     de laatste drie vijanden komen naar je toe als niemand ze ziet (MPC_REST), elke soort, van ver en van een plek waar ze niet weg kunnen
//   kooiman  alleen de eerste twee bandieten van een kooiman geven goud (KOOI_BANG.goudBan)
//   zaad     een geplante Impundulu Seed op een dak ligt achter de kartels, met een pijltje erboven (zhPlantWijs)
//   flex     een teamgenoot houdt zijn laatste beeld tot het nieuwe er is (pvpStand), en de flex wordt vooraf geladen
//   dood     dood in Co-op mag de tas open: verplaatsen wel, gebruiken niet (invDood)
//   node tools/ronde_eind_test.js [map voor de afdrukken] [--deel rest|kooiman|zaad|flex|dood]      exitcode 1 bij een misser
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), arg = process.argv[2], shots = arg && !arg.startsWith('--') ? arg : null; if (shots) fs.mkdirSync(shots, { recursive: true });
const di = process.argv.indexOf('--deel'), DEEL = di > 0 ? process.argv[di + 1] : null, doe = d => !DEEL || DEEL === d;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
let mis = 0; const meld = (ok, t, i) => { if (!ok) mis++; console.log((ok ? 'OK   ' : 'FOUT ') + t + (i !== undefined ? '  ' + JSON.stringify(i) : '')); };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); }).listen(0, async () => {
  const b = await chromium.launch(), page = await b.newPage({ viewport: { width: 1280, height: 720 }, serviceWorkers: 'block' });
  page.on('pageerror', e => meld(false, 'fout in de pagina: ' + e.message)); page.setDefaultTimeout(200000);
  await page.route(u => !u.href.startsWith('http://127.0.0.1'), r => r.abort());
  await page.goto('http://127.0.0.1:' + srv.address().port + '/index.html', { timeout: 120000 }); await page.waitForFunction(() => typeof mpSoloOpen === 'function'); await page.waitForTimeout(1000);
  await page.evaluate(() => mpSoloOpen()); await page.waitForTimeout(400);
  await page.evaluate(() => { mpWijzig(() => { pvp.inst.modus = 'coop'; pvp.inst.kaart = 'dye'; }); mpStart(); });
  await page.waitForFunction(() => pvp && pvp.coop && running && !laadWacht);
  await page.evaluate(() => { godMode = true; pvp.coop.fase = 'wacht'; pvp.coop.klok = 1e9; }); await page.waitForTimeout(1500);
  if (doe('rest')) for (const k of ['slang', 'scorp', 'hyena', 'bandiet', 'zweepman', 'kooiman', 'kruisboog', 'schildman']){
    // ver weg, en de slang al op patrouille omdat hij ons kwijt is; op tempo 2 zodat het vlot gaat
    const u = await page.evaluate(async k => {
      const C = pvp.coop; for (const q of MPC_LIJSTEN) q.l().length = 0; C.rij = []; C.fase = 'golf'; C.ronde = 1; C.spawnKlok = 9;
      const m = (endWall() + cliffAt().wall) / 2, l = endWall() + 400; world = m; ph = vloerBij(m, 0);
      const o = [].concat(mpcMaak({ k, hard: false }, l, 1, terrainH(l)))[0]; mpcNaMaak(o, { k, hard: false }, null);
      if (k === 'slang'){ o.gezien = true; startPatrouille(o); }
      const x0 = Math.round(o.x), t0 = C.t; let kom = 0, zag = null, haal = 0, vx = o.x; gameTempo = 2;
      while (C.t - t0 < 60 && zag == null){ await new Promise(r => requestAnimationFrame(r)); if (o.mpKom) kom = kom || +(C.t - t0).toFixed(1);
        if (Math.abs(o.x - vx) > 300) haal++; vx = o.x; if (mpcRestZiet(mpcRestSpelers(), o.x, o.base)) zag = +(C.t - t0).toFixed(1); }
      gameTempo = 1; C.fase = 'wacht'; C.klok = 1e9; return { x0, amir: Math.round(world), kom, verzet: haal, inBeeld: zag, st: o.state || o.st }; }, k);
    meld(u.inBeeld != null && !u.verzet, k + ' ver weg komt in beeld', u);
  }
  if (doe('rest')){                                   // en wie niet weg kan: na nog eens MPC_REST.haal s staat hij net buiten beeld, nooit in beeld
    const u = await page.evaluate(async () => { const C = pvp.coop; for (const q of MPC_LIJSTEN) q.l().length = 0; C.rij = []; C.fase = 'golf'; C.ronde = 1; const l = endWall() + 400; world = (endWall() + cliffAt().wall) / 2; ph = vloerBij(world, 0);
      const o = mpcMaak({ k: 'slang', hard: false }, l, 1, terrainH(l)); mpcNaMaak(o, { k: 'slang' }, null); const t0 = C.t; let w = null, zag = null, vx = l; gameTempo = 2;
      while (C.t - t0 < 40 && zag == null){ if (w == null) o.x = l; await new Promise(r => requestAnimationFrame(r)); if (w == null && Math.abs(o.x - l) > 200) w = { t: +(C.t - t0).toFixed(1), buiten: !mpcRestZiet(mpcRestSpelers(), o.x, o.base) }; if (w && mpcRestZiet(mpcRestSpelers(), o.x, o.base)) zag = +(C.t - t0).toFixed(1); }
      gameTempo = 1; C.fase = 'wacht'; C.klok = 1e9; return { verzet: w, inBeeld: zag }; });
    meld(u.verzet && u.verzet.buiten && u.inBeeld != null, 'een slang die vast zit wordt gehaald, buiten beeld', u);
  }
  if (doe('kooiman')){
    const u = await page.evaluate(async () => { const C = pvp.coop; for (const q of MPC_LIJSTEN) q.l().length = 0; C.fase = 'golf'; C.rij = [{ k: 'slang' }]; C.spawnKlok = 1e9;
      const uit = []; for (let man = 0; man < 2; man++){ const s = { x: world - 300, mijnBan: [] };
        for (let i = 0; i < 4; i++){ s.mijnBan = []; kooiFluitRoep(s, 1); const o = bandieten[bandieten.length - 1]; await new Promise(r => setTimeout(r, 120)); const g = C.goud, n = C.score; o.hp = 0; o.state = 'dood'; await new Promise(r => setTimeout(r, 200)); uit.push([C.goud > g || C.goudRest > 0 && C.score > n ? 1 : 0, C.score > n ? 1 : 0]); } }
      C.fase = 'wacht'; C.klok = 1e9; C.rij = []; bandieten.length = 0; return uit.map(q => q.join('')).join(' '); });
    meld(u === '11 11 00 00 11 11 00 00', 'per kooiman geven de eerste twee goud en punten, daarna niets', u);
  }
  if (doe('zaad')){
    const u = await page.evaluate(async () => { const sc = nowScale(), M = stadKanteelMaten(sc); let best = null;
      for (const m of M.maten){ const h = stadVoet(m) + stadGevelH(m.hoog); for (let x = m.left + 120; x < m.right - 120; x += 40) if (M.op(m, x, h) && (!best || Math.abs(x - world) < Math.abs(best.x - world))) best = { x, h }; }
      if (!best) return null; world = best.x + 330; ph = vloerBij(world, best.h); zhLaad(true); zhPlant = { x: best.x, h: best.h }; zhCarry = 1; window.__w = 0; const o = zhPlantWijs; zhPlantWijs = function(...a){ window.__w++; return o(...a); };
      await new Promise(r => setTimeout(r, 1500)); return { best, w: window.__w }; });
    meld(u && u.w > 5, 'een zaad op een dak: achter de kartels, met een pijltje', u);
    if (shots) await page.screenshot({ path: path.join(shots, 'zaad_dak.png') });
    const v = await page.evaluate(async () => { zhPlant = { x: Math.round(world), h: 0 }; window.__w = 0; await new Promise(r => setTimeout(r, 400)); const w = window.__w; zhPlant = null; zhCarry = 0; return w; });
    meld(v === 0, 'op straat geen pijltje', v);
  }
  if (doe('dood')){                                  // dood in Co-op: de tas mag open, het spel loopt door, verplaatsen mag en gebruiken niet
    const u = await page.evaluate(async () => { const R = () => new Promise(r => setTimeout(r, 250)), C = pvp.coop, T = k => document.querySelector('#invgebruik'); pvp.solo = false; hppotionCarry = 2; gifCarry = 1; C.fase = 'golf'; C.rij = [{ k: 'slang' }]; C.spawnKlok = 1e9;
      dead = true; const t = C.t; invUIOpen(); await R(); const u = { open: invUIAan, pauze: paused, loopt: C.t > t };
      invKeus = invLijst().indexOf('gif'); invUIToon(); T().click(); u.gif = gifCarry; u.zin = document.getElementById('invuitleg').textContent; u.vak = invKoppel('gif', 0) !== undefined || true; u.slot = islot[0];
      invKeus = invLijst().indexOf('kalebas'); invUIToon(); T().click(); u.kalebas = hppotionCarry; window.__u = u; return u; });
    if (shots) await page.screenshot({ path: path.join(shots, 'dood_tas.png') });
    const v = await page.evaluate(async () => { dead = false; await new Promise(r => setTimeout(r, 300)); const v = { dicht: !invUIAan, pauze: paused }; invUIOpen(); v.levend = paused; invUIDicht(); v.weer = paused; pvp.solo = true; pvp.coop.fase = 'wacht'; pvp.coop.klok = 1e9; return v; });
    meld(u.open && !u.pauze && u.loopt, 'dood: de tas gaat open en het spel loopt door', u); meld(u.gif === 1 && u.kalebas === 2 && /down/.test(u.zin), 'gebruiken mag niet, met uitleg', u.zin); meld(u.slot === 'gif', 'verplaatsen naar een snelvak mag wel', u.slot);
    meld(v.dicht && !v.pauze && v.levend && !v.weer, 'terug in leven gaat de tas dicht, en daarna werkt hij als altijd', v);
  }
  if (doe('flex')){
    await page.route('**/idle/flex/**', async r => { await new Promise(o => setTimeout(o, 700)); r.continue(); });
    const u = await page.evaluate(async () => { const C = pvp; const A = AMIR; pvp.anders[1] = { g: { im: A + 'idle/flex/flex_05.png', dw: 500, dh: 500, dx: -250, dy: -500, fl: 0, d: 0, x: world, h: 0 } };
      const eerst = pvpStand(1, pvp.anders[1].g).im;              // nog nooit een beeld gehad: gewoon zijn eigen stand
      const oud = Object.values(pvp.beelden).length; const src = [...document.images].length;
      const g0 = { im: Object.keys(pvp.beelden).find(k => imgReady(pvp.beelden[k])) || null }; let im = g0.im; if (!im){ im = A + 'beweging/idle_00.png'; }
      return { eerst, im, oud, src }; });
    const v = await page.evaluate(async () => { const kl = 'karakters/amir/flinch/flinch_00.png'; const im = new Image(); im.src = AMIR + 'flinch/flinch_00.png'; await im.decode().catch(() => {}); pvp.beelden = {}; pvpFlinchGedaan.clear();
      const g = pvp.anders[1].g; g.im = AMIR + 'flinch/flinch_00.png'; for (let i = 0; i < 100 && !pvpBeeld(g.im); i++) await new Promise(r => setTimeout(r, 20)); g.dw = 111; pvpStand(1, g);
      const flex = Object.keys(pvp.beelden).filter(k => k.includes('/flex/')).length;
      const n = { ...g, im: AMIR + 'idle/flex/flex_09.png', dw: 222 }; const a = pvpStand(1, n); let t = 0; while (!pvpBeeld(n.im) && t < 200){ t++; await new Promise(r => setTimeout(r, 25)); } const c = pvpStand(1, n); delete pvp.anders[1];
      return { flex, vast: a.im === g.im && a.dw === 111, wacht: t, dan: c.im === n.im && c.dw === 222 }; });
    meld(v.flex === 45 && v.vast && v.wacht > 0 && v.dan, 'flex vooraf geladen, en tot hij er is blijft het vorige beeld met zijn eigen maten', v);
  }
  console.log(mis ? mis + ' fout' : 'alles goed'); await b.close(); srv.close(); process.exit(mis ? 1 : 0);
});
