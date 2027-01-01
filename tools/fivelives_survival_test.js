// Five Lives in Survival solo (MPC_KAARTEN.fivelives, notities/fivelives.md): de lobby, de takel, de put, een paar rondes, de winkel en terug.
//   node tools/fivelives_survival_test.js [deel 1|2|3|4] [foto <map>]
// 1: de start, de put en elke soort vijand. 2: rondes tot en met de winkel en weer terug. 3: negen rondes achter elkaar, versneld. 4: vechten, game over en opnieuw.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), A = process.argv, na = k => A.includes(k) ? A[A.indexOf(k) + 1] : null, deel = +na('deel') || 0, d = n => !deel || deel === n, foto = na('foto');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.jpg': 'image/jpeg' };
let mis = 0; const zeg = (ok, t, u) => { if (!ok) mis++; console.log((ok ? 'OK    ' : 'FOUT  ') + t + (u !== undefined ? '  ' + JSON.stringify(u) : '')); };
(async () => {
  const s = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])), (e, b) => { if (e){ r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(b); }));
  await new Promise(o => s.listen(0, '127.0.0.1', o));
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 640 } }), fout = [], ev = (f, a) => p.evaluate(f, a), wacht = ms => p.waitForTimeout(ms);
  p.on('pageerror', e => fout.push(e.message + ' ' + (e.stack || '').split('\n')[1])); p.on('response', r => { if (r.status() === 404 && !/favicon/.test(r.url())) fout.push(r.url()); });
  const tot = (f, ms = 20000, a) => p.waitForFunction(f, a, { timeout: ms }).then(() => true, () => false), plaat = n => foto ? p.screenshot({ path: path.join(foto, n + '.png') }) : null;
  await p.goto('http://127.0.0.1:' + s.address().port + '/index.html'); await p.waitForFunction(() => typeof mpSoloOpen === 'function'); await wacht(1200);
  await ev(() => mpSoloOpen()); await wacht(400);
  zeg(await ev(() => [...document.querySelectorAll('#mpkaart option')].some(o => o.value === 'fivelives')), 'Five Lives staat in de kaartenlijst van Survival');
  await ev(() => { mpWijzig(() => { pvp.inst.modus = 'coop'; pvp.inst.kaart = 'fivelives'; Object.assign(pvp.inst.coop, { pauze: 3, winkelNa: 2, winkelEerst: false }); }); mpStart(); });
  zeg(await tot(() => pvp && pvp.coop && running && !laadWacht && flT, 90000), 'het potje start'); await ev(() => { godMode = true; });
  zeg(await ev(() => ph > 6 * CHAR_H && pvp.coop.ronde === 0), 'boven in de straat, op de takel', await ev(() => [+flA(world).toFixed(1), +(ph / CHAR_H).toFixed(2)])); await plaat('1_start');
  zeg(await tot(() => ph < 5, 15000) && await ev(() => pvp.coop.ronde === 0), 'de ronde wacht tot hij beneden is');
  const zet = a => ev(a => { world = flX(a); ph = 0; pvh = 0; onGround = true; jump = null; }, a); await zet(7.3);
  const leeg = () => ev(() => { for (const q of MPC_LIJSTEN) q.l().length = 0; flT.rij.length = 0; flDoeken = []; });
  if (d(1)){
    await ev(() => { pvp.coop.fase = 'test'; window.__hs = mpcHostStap; mpcHostStap = () => {}; });
    await tot(() => flT.fase === 'onder', 15000);
    await ev(() => { const C = pvp.coop; C.ronde = 1; C.rij = [{ k: 'bandiet' }, { k: 'chaser' }]; mpcSpawn({ k: 'bandiet' }); });
    const op = await ev(() => flT.rij.length ? flT.rij[0].length : flVijanden().filter(s => s.flOp).length); zeg(op >= 2, 'de eerste van een ronde komt met meer tegelijk uit de put', op);
    zeg(await ev(() => mpcLevend().n >= 2), 'en ze tellen al mee als ze nog beneden zijn', await ev(() => mpcLevend().n));
    zeg(await tot(() => flT.fase === 'vloer' && flVijanden().length >= 2 && flVijanden().every(s => Math.abs(s.base) < 3), 12000), 'ze staan op de vloer'); await plaat('2_put');
    zeg(await tot(() => flVijanden().some(s => !flInKuil(s.x)), 6000), 'en lopen van de takel af'); await leeg();
    await ev(() => { pvp.coop.rij = []; pvp.coop.flPut = 0; mpcSpawn({ k: 'bandiet' }); }); zeg(await ev(() => flT.rij.length === 0), 'een losse vijand komt nooit alleen uit de put'); await leeg();
    for (const k of ['slang', 'scorp', 'hyena', 'bandiet', 'chaser', 'zweepman', 'jasusi', 'kruisboog', 'schildman', 'kooiman', 'reinier', 'nando']){
      await ev(k => { window.T0 = null; pvp.coop.rij = []; pvp.coop.flPut = pvp.coop.ronde; const z = mpcZak; mpcZak = (n, l) => n === 'flput' ? 0 : z(n, l); mpcSpawn({ k, hard: false }); mpcZak = z; }, k);
      const er = await tot(() => flVijanden().length > 0, 6000); await wacht(1500);
      const waar = await ev(() => flVijanden().slice(0, 1).map(s => [+flA(s.x).toFixed(1), +((s.base || 0) / CHAR_H).toFixed(2), s.mpSoort])[0]);
      zeg(er && waar && waar[0] > -4.5 && waar[0] < 22, k, waar); await leeg(); }
    await ev(() => { mpcHostStap = __hs; });
  }
  // wie er staat gaat na een tel dood zoals in het spel (weg uit de lijst), zodat de rondes doorlopen
  const maai = ms => ev(ms => { window.tel = {}; window.put = {}; window.mI = setInterval(() => { const nu = performance.now(); if (flT && flT.fase === 'op'){ const n = flVijanden().filter(s => s.flOp).length; if (n) put[pvp.coop.ronde] = Math.max(put[pvp.coop.ronde] || 0, n); }
    for (const q of MPC_LIJSTEN) if (!q.los){ const L = q.l(); for (let i = L.length - 1; i >= 0; i--){ const s = L[i]; if (!s.tT){ s.tT = nu; tel[pvp.coop.ronde] = (tel[pvp.coop.ronde] || 0) + 1; } else if (nu - s.tT > ms && !(s.base < -2)) L.splice(i, 1); } } }, 60); }, ms);
  if (d(2)){
    await ev(() => { pvp.coop.fase = 'wacht'; pvp.coop.klok = 1; }); await maai(1500);
    zeg(await tot(() => pvp.coop.ronde === 1 && pvp.coop.fase === 'golf', 9000), 'ronde 1 begint'); zeg(await ev(() => tonnen.length > 0), 'met een ton', await ev(() => tonnen.map(t => [+flA(t.x).toFixed(1), +(tonBodem(t) / CHAR_H).toFixed(2)])));
    await wacht(3500); await plaat('3_ronde'); const g0 = await ev(() => pvp.coop.goud);
    zeg(await tot(() => pvp.coop.inWinkel, 90000), 'na ronde 2 naar de winkel', await ev(() => ({ tel, put, goud: pvp.coop.goud }))); zeg(await ev(g => pvp.coop.goud > g, g0), 'een overleefde ronde geeft goud');
    await tot(() => !stadTrapFade, 6000); await wacht(1500); await plaat('4_winkel');
    zeg(await ev(() => !flAan() && !!binnenBij(world)), 'hij staat in de kamer van Duka', await ev(() => Math.round(world)));
    await ev(() => mpcWinkelUit()); zeg(await tot(() => !stadTrapFade && flAan() && Math.abs(ph) < 3, 9000), 'en weer terug in de wijk', await ev(() => [+flA(world).toFixed(1), +(ph / CHAR_H).toFixed(2), flT.fase]));
    await wacht(600); await plaat('5_terug'); zeg(await tot(() => pvp.coop.ronde === 3 && pvp.coop.fase === 'golf', 12000), 'ronde 3 begint'); await ev(() => clearInterval(mI));
  }
  if (d(3)){
    await ev(() => { pvp.regels.coop.winkelNa = 99; pvp.regels.coop.pauze = 0.5; MPC.tussen = 0.3; pvp.coop.fase = 'wacht'; pvp.coop.klok = 0.2; window.r0 = pvp.coop.ronde; }); await maai(700); await zet(7.3);
    const ok = await tot(() => pvp.coop.ronde >= r0 + 9, 80000); zeg(ok, 'negen rondes achter elkaar lopen door', await ev(() => ({ ronde: pvp.coop.ronde, tel, put })));
    zeg(await ev(() => Object.values(put).every(n => n >= 2) && Object.keys(put).length >= 5), 'uit de put komen er altijd twee of meer, in de meeste rondes'); await ev(() => clearInterval(mI));
  }
  if (d(4)){                                       // echt vechten: steken geeft score en goud, en na game over begint Shift+O weer boven op de takel
    await ev(() => { pvp.regels.coop.winkelNa = 99; godMode = false; lives = 3; pvp.coop.ronde = 1; pvp.coop.fase = 'wacht'; pvp.coop.klok = 0.3; }); const t0 = Date.now();
    while (Date.now() - t0 < 45000 && !(await ev(() => dead || pvp.coop.score > 0 && pvp.coop.ronde > 2))){ await ev(() => { const v = flVijanden().filter(mpcLeeft).sort((a, b) => Math.abs(a.x - world) - Math.abs(b.x - world))[0]; if (v){ facing = v.x < world ? -1 : 1; if (!v.schT) v.hp = Math.min(v.hp, 1); } lives = Math.max(lives, 2); }); await p.keyboard.press('Space'); await wacht(330); }
    zeg(await ev(() => pvp.coop.score > 0 && pvp.coop.goud > 0), 'een gevecht geeft score en goud', await ev(() => [pvp.coop.ronde, pvp.coop.score, pvp.coop.goud])); await plaat('6_vecht');
    for (let i = 0; i < 30 && !(await ev(() => dead)); i++){ await ev(() => { lives = 1; invuln = 0; hurtPlayer(true); }); await wacht(300); } zeg(await tot(() => pvp.coop.fase === 'uit', 15000), 'dood is game over'); await wacht(800); await plaat('7_eind');
    await p.keyboard.press('Shift+O'); zeg(await tot(() => pvp.coop && pvp.coop.fase !== 'uit' && running && !laadWacht && ph > 6 * CHAR_H, 15000), 'Shift+O begint opnieuw, boven op de takel', await ev(() => [+(ph / CHAR_H).toFixed(2), flT && flT.fase]));
  }
  zeg(!fout.length, 'geen fouten of 404', fout.slice(0, 5)); await b.close(); s.close(); console.log(mis ? mis + ' FOUT' : 'alles goed'); process.exit(mis ? 1 : 0);
})().catch(e => { console.log('FOUT  ' + e.message); process.exit(1); });
