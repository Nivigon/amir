// The Arena (ARN_LV, notities/arena-levels.md): Survival solo op de kaart waar elke ronde een arenalevel is.
//   node tools/arenalevel_test.js [uitmap] [--deel kies|start|speer|plek|klim|boog|winkel|eerst]     zonder --deel alles na elkaar in een venster, behalve eerst
// kies: de kracht per ronde en het gekozen level, tegen tools/arena_sim_cli.js. start: het team begint in de arena, Ready, ronde 1.
// plek: elke eenheid op elke plek, en wie boven is blijft boven. klim: de chaser over de richels, over de bres en omlaag.
// speer: een speer over de zijpoort heen valt er net binnen neer en is te pakken, en het gif van een slang boven stopt op de looprand.
// boog: de schutter boven raakt wie bij de bres staat. winkel: na winkelNa rondes de Water Court en terug, en de telling loopt door.
// eerst: met Start with the shop.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const di = process.argv.indexOf('--deel'), DEEL = di > 0 ? process.argv[di + 1] : null, wil = d => !DEEL || DEEL === d;
const ROOT = path.resolve(__dirname, '..'), UIT = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : path.join(os.tmpdir(), 'arenalevel');
fs.mkdirSync(UIT, { recursive: true });
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp',
               '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.css': 'text/css' };
let fouten = 0;
const meld = (ok, t) => { if (!ok) fouten++; console.log((ok ? 'OK   ' : 'FOUT ') + t); return ok; };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => { fouten++; console.log('FOUT pagina:', e.message, (e.stack || '').split('\n')[1]); });
  p.on('response', r => { if (r.status() === 404 && !/favicon/.test(r.url())){ fouten++; console.log('FOUT 404:', r.url()); } });
  const foto = n => p.screenshot({ path: UIT + '/' + n + '.png' }), wacht = ms => p.waitForTimeout(ms);
  const tot = (f, a, ms = 20000) => p.waitForFunction(f, a, { timeout: ms }).then(() => true, () => false);
  await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
  await p.waitForFunction(() => typeof mpSoloOpen === 'function'); await wacht(1500);
  await p.evaluate(() => mpSoloOpen()); await wacht(600);
  await p.evaluate(deel => { mpWijzig(() => { pvp.inst.modus = 'coop'; pvp.inst.kaart = 'arena'; Object.assign(pvp.inst.coop, { pauze: 5, winkelNa: 2, winkelEerst: deel === 'eerst' }); }); }, DEEL);
  await wacht(300); if (wil('start')) await foto('lobby');
  await p.evaluate(() => mpStart());
  await p.waitForFunction(() => pvp && pvp.coop && running && !laadWacht, null, { timeout: 120000 });
  const zet = (q, boven) => p.evaluate(([q, boven]) => { world = arnMaat(nowScale()).wx(q); ph = boven ? arnPlats(nowScale())[0].topH : 0; valVan = ph; pvh = 0; onGround = true; jump = null; }, [q, !!boven]);
  const leeg = () => p.evaluate(() => { for (const q of MPC_LIJSTEN) mpcZet(q, []); if (pvp.coop.arena.eenh) pvp.coop.arena.eenh = []; });

  if (DEEL === 'eerst'){                            // Start with the shop: eerst de Water Court, dan pas de arena
    meld(await tot(() => pvp.coop.wc && pvp.coop.wc.fase === 'open' && pvp.coop.wc.arena && pvp.coop.inWinkel, null, 15000), 'eerst de Water Court, met de arena aan de beurt');
    await wacht(800); await foto('eerst');
    await p.evaluate(() => { world = WC.poortX - 60; ph = terrainH(world); facing = 1; }); await wacht(300); await p.evaluate(() => { eDruk(); eDruk(); });
    meld(await tot(() => !stadTrapFade && arnAan() && pvp.coop.arena && pvp.coop.arena.fase === 'wacht' && pvp.coop.ronde === 0, null, 15000), 'daarna de arena in, nog voor ronde 1');
    console.log(fouten ? fouten + ' FOUTEN' : 'alles OK'); await b.close(); srv.close(); process.exit(fouten ? 1 : 0);
  }
  if (wil('kies')){
    const T = await p.evaluate(() => { const R = Object.assign(mpStandaard().coop, {}), uit = [];
      for (const N of [1, 2, 4]) for (const n of [1, 5, 10, 30, 70]){ const q = arnLvKies(n, N, R, []); uit.push([N, n, +q.doel.toFixed(3), q.lv.id, q.leden.length, +(arnLvKracht(q.lv, arnLvPas(q.lv, N, q.doel), N) / q.doel).toFixed(2)]); } return uit; });
    for (const q of T) console.log('     ' + q[0] + ' spelers, ronde ' + q[1] + ': kracht ' + q[2] + ', level ' + q[3] + ' met ' + q[4] + ' leden (' + q[5] + ' keer)');
    const S = require('./arena_sim.js'), F = require('./arena_formule.json'), r = S.mulberry(3), af = [];
    for (const q of T){ let P = 0; for (let j = 0; j < 4000; j++) for (const u of S.ishRij(q[1], S.PRESET.Normal, r)) P += F.gewicht[u[0]] / 4000; const k = Math.exp(F.a[q[0] - 1] + F.b[q[0] - 1] * Math.log(P)); af.push(Math.abs(q[2] / k - 1)); }
    meld(Math.max(...af) < 0.06, 'de kracht in het spel is die van de tool (hooguit ' + (100 * Math.max(...af)).toFixed(1) + '% ernaast)');
    meld(T.every(q => q[5] > 0.75 && q[5] < 1.35), 'de levels passen op hun ronde');
  }
  if (wil('start')){
    meld(await p.evaluate(() => arnAan() && pvp.coop.fase === 'arena' && pvp.coop.arena.fase === 'wacht' && arnBresNu > 0), 'het team staat in de arena, met een bres (' + await p.evaluate(() => arnBresNu) + ')');
    await wacht(700); await foto('begin');
    await p.evaluate(() => { godMode = true; world = amWx(level.arenaMeester.arena) + 0.9 * CHAR_H * nowScale(); });
    meld(await tot(() => am && am.fase === 'idle'), 'Mfalme Mchanga wacht');
    await p.evaluate(() => { eDruk(); }); await wacht(500); await p.evaluate(() => amKies(1));
    meld(await tot(() => pvp.coop.ronde === 1 && pvp.coop.arena.fase === 'vecht', null, 8000), 'Ready: ronde 1 (' + await p.evaluate(() => pvp.coop.arena.lv && pvp.coop.arena.lv.id + ' ' + JSON.stringify(pvp.coop.arena.rij)) + ')');
    meld(await tot(() => pvp.coop.arena.lijst.length > 0, null, 45000), 'na de toespraak komt de eerste vijand');
    await wacht(1500); await foto('ronde1');
  }
  // vanaf hier zonder toespraak: de ronde loopt, met een eigen rij
  await p.evaluate(() => { godMode = true; const A = pvp.coop.arena; if (!pvp.coop.ronde) arnRondeZend(1); A.rij = []; am.alpha = 0; am.px = arnMeta.poorten.l.deur - 90; amStil(); amFase('vecht'); am.zeg = ''; window.__stap = arnLvStap; arnLvStap = () => {}; });
  await leeg();
  if (wil('speer')){
    for (const [kant, q, dir] of [['rechts', 3600, 1], ['links', 400, -1]]) for (const boven of [false, true]){
      await zet(q, boven);
      const r = await p.evaluate(async dir => {
        losseSperen.length = 0; jav2 = null; javLost = 0; javOver = null; spear = spearFound = false; spearX = spearH = null;
        jav = { x: world, h: ph + CHAR_H, vx: 1500 * dir, vh: 700, dir, state: 'vlucht', sa: 0.5, t: 0, wob: 0, sag: 0, blauw: false };
        for (let i = 0; i < 160 && jav && (jav.state === 'vlucht' || jav.state === 'val'); i++) await new Promise(o => setTimeout(o, 50));
        const m = arnMaat(nowScale()), x = jav ? jav.x : null, uit = { st: jav && jav.state, px: x === null ? null : Math.round((x - m.L) / m.k), h: jav && Math.round(jav.h) };
        if (jav){ world = x; arnKlem(); ph = jav.h; pvh = 0; onGround = true; jump = null; await new Promise(o => setTimeout(o, 60)); uit.pak = !!spearNear(); }
        return uit; }, dir);
      meld(r.st === 'grond' && r.px > 325 && r.px < 3675 && r.pak, 'een speer ' + kant + (boven ? ' vanaf de looprand' : '') + ' uit de arena ligt binnen en is te pakken ' + JSON.stringify(r));
    }
    await zet(2600);                                               // Amir beneden, het gif in beeld maar naast hem
    await wacht(500);
    const g = await p.evaluate(async () => {                       // het gif: van de looprand recht omlaag
      const h = arnPlats(nowScale())[0].topH, m = arnMaat(nowScale()); venom.length = 0; let laag = 1e9;
      const v = { x: m.wx(2850), h: h + 60, vx: 0, vh: -300, age: 0, trail: [], knock: false, van: null }; venom.push(v);
      for (let i = 0; i < 200 && venom.includes(v); i++){ await new Promise(o => requestAnimationFrame(o)); if (venom.includes(v)) laag = Math.min(laag, v.h); }
      return { weg: !venom.includes(v), laag: Math.round(laag), rand: Math.round(h) }; });
    meld(g.weg && g.laag < 1e9 && g.laag >= g.rand - 1, 'het gif van boven stopt op de looprand ' + JSON.stringify(g));
    await p.evaluate(() => { jav = null; spear = spearFound = true; spearX = spearH = null; });
  }
  if (wil('plek')){
    await zet(700);
    const G = [['groen@R zwart@G scorp@R bandiet@H schb_m@BL chaser@BR', 'boven1'], ['knock@R fosfor@G zweep@BR krb@BL elite@BR schb_g@H', 'boven2'], ['hyena@P1 scorp@P2 zwart@P3 kooi@ZL reinier@ZR', 'onder']];
    for (const [t, n] of G){
      await leeg(); if (n === 'onder') await zet(2300); else await zet(n === 'boven1' ? 700 : 2000);
      const L = t.split(' ').map(q => q.split('@'));
      if (n === 'onder'){ await p.evaluate(() => { window.__pi = setInterval(() => { for (const q of ['P1', 'P2', 'P3', 'ZL', 'ZR']) arnPoortKlaar(q); }, 100); });
        meld(await tot(() => ['P1', 'P2', 'P3', 'ZL', 'ZR'].every(q => arnPoortKlaar(q)), null, 6000), 'alle poorten gaan open'); }
      await p.evaluate(L => { window.__u = []; for (const [u, q] of L){ arnLvSpawn(u, q); const e = pvp.coop.arena.eenh; window.__u.push([u, q, e[e.length - 1].leden, []]); }
        clearInterval(window.__ti); window.__ti = setInterval(() => { for (const q of window.__u) for (const o of q[2]) if (mpcLeeft(o)) q[3].push(Math.round(o.base || 0)); }, 50); }, L);
      await wacht(500); await foto('plek_' + n + '_0'); await wacht(2500); await foto('plek_' + n + '_1'); await wacht(4000);
      const u = await p.evaluate(() => { clearInterval(window.__ti); clearInterval(window.__pi); const m = arnMaat(nowScale()); return window.__u.map(q => [q[0], q[1], q[2].length, Math.min(...q[3]), Math.max(...q[3]), q[2].map(o => Math.round((o.x - m.L) / m.k)), q[2].map(o => +(o.alpha != null ? o.alpha : 1).toFixed(2))]); });
      const top = Math.round(await p.evaluate(() => arnPlats(nowScale())[0].topH));
      for (const q of u){ const bv = 'BHRG'.includes(q[1][0]); if (q[0] === 'chaser') continue; meld(bv ? q[3] >= top - 2 && q[4] <= top + 2 : q[4] < 2, q[0] + ' uit ' + q[1] + ' blijft ' + (bv ? 'boven' : 'beneden') + ' (hoogte ' + q[3] + ' tot ' + q[4] + ', plaatpx ' + q[5] + ', alpha ' + q[6] + ')'); }
    }
    await leeg();
  }
  if (wil('klim')){
    const volg = async (naam, spX, plek, doelPx, doelBoven, eis, ms) => {
      await leeg(); await zet(doelPx, doelBoven); await wacht(300);
      await p.evaluate(([spX, plek]) => { arnLvSpawn('chaser', plek); const e = pvp.coop.arena.eenh, c = window.__c = e[e.length - 1].leden[0]; if (spX != null){ c.x = arnMaat(nowScale()).wx(spX); c.base = plek === 'BR' ? c.base : 0; }
        window.__s = []; clearInterval(window.__ti); window.__ti = setInterval(() => { const m = arnMaat(nowScale()); window.__s.push([Math.round((c.x - m.L) / m.k), Math.round((c.base || 0) + (c.air || 0)), c.state]); }, 50); }, [spX, plek]);
      const ok = await tot(eis, null, ms); await wacht(200); await foto('klim_' + naam);
      const s = await p.evaluate(() => { clearInterval(window.__ti); return window.__s.filter((q, i) => i % 6 === 0).map(q => q.join(' ')).slice(-24).join(', '); });
      meld(ok, naam + (ok ? '' : ': ' + s));
    };
    await volg('van de vloer over de richels', 700, 'P1', 3200, true, () => !(window.__c.air > 0) && window.__c.base > 500, 15000);
    await volg('over de bres naar links', 2000, 'BR', 800, true, () => { const m = arnMaat(nowScale()); return !(window.__c.air > 0) && window.__c.base > 500 && window.__c.x < m.wx(1300); }, 9000);
    await volg('van de looprand omlaag', 3000, 'BR', 2200, false, () => !(window.__c.air > 0) && window.__c.base < 1, 9000);
    await leeg();
  }
  if (wil('boog')){
    for (const [plek, doel] of [['H', 950], ['BL', 1950]]){
      await leeg(); await zet(doel); await p.evaluate(q => { arnLvSpawn('krb', q); arnLvSpawn('krb', q); window.__b = 0; window.__r = 0; const k = krbSchiet; if (!window.__ks){ window.__ks = 1; krbSchiet = s => { window.__b++; k(s); }; } window.__h = [];
        clearInterval(window.__ti); window.__ti = setInterval(() => { for (const b of krbPijlen){ const m = arnMaat(nowScale()); if (b.st === 'vast') window.__h.push(Math.round((b.x - m.L) / m.k)); else if (Math.abs(b.x - world) < 60 && b.h < 300) window.__r++; } }, 16); }, plek);
      const ok = await tot(() => window.__b >= 2, null, 16000); await wacht(150); await foto('boog_' + plek); await wacht(1500);
      const s = await p.evaluate(() => { const m = arnMaat(nowScale()); return JSON.stringify({ schoten: window.__b, bijAmir: window.__r, vast: [...new Set(window.__h)], wie: kruisbogen.map(k => [Math.round((k.x - m.L) / m.k), Math.round(k.base), k.state, Math.round(k.hoek || 0)]) }); });
      meld(ok, 'schutters uit ' + plek + ' schieten door de bres op wie op ' + doel + ' staat ' + s);
    }
    await leeg(); await zet(3200); await p.evaluate(() => { window.__b = 0; arnLvSpawn('krb', 'H'); }); await wacht(9000);
    meld(await p.evaluate(() => window.__b === 0), 'ver van de bres schiet hij niet ' + await p.evaluate(() => JSON.stringify(kruisbogen.map(k => [Math.round((k.x - arnMaat(nowScale()).L) / arnMaat(nowScale()).k), k.state])))); await foto('boog_wacht');
    await leeg();
  }
  if (wil('winkel')){
    await zet(1900); await p.evaluate(() => { arnLvStap = window.__stap; const A = pvp.coop.arena; A.rij = []; A.eenh = []; A.r = 1; });
    meld(await tot(() => pvp.coop.arena.fase === 'gewonnen' || pvp.coop.arena.r === 2, null, 5000), 'geen vijand meer: de ronde is gewonnen');
    await wacht(1300); await foto('gewonnen');
    meld(await tot(() => pvp.coop.arena.r === 2 && pvp.coop.arena.fase === 'vecht' && pvp.coop.ronde === 2, null, 12000), 'na de pauze ronde 2 (' + await p.evaluate(() => pvp.coop.arena.lv.id + ' ' + JSON.stringify(pvp.coop.arena.rij)) + ')');
    await foto('ronde2');
    meld(await tot(() => pvp.coop.arena.lijst.length > 0, null, 9000), 'er komt iets binnen');
    await p.evaluate(() => { pvp.coop.arena.rij = []; pvp.coop.arena.eenh = []; for (const q of MPC_LIJSTEN) mpcZet(q, []); });
    meld(await tot(() => pvp.coop.wc && pvp.coop.wc.fase === 'open' && pvp.coop.wc.arena && pvp.coop.inWinkel && !stadTrapFade, null, 20000), 'na twee rondes de Water Court, met de arenapoort aan de beurt');
    await wacht(500); await foto('winkel');
    await p.evaluate(() => { world = WC.poortX - 60; ph = terrainH(world); facing = 1; }); await wacht(300);
    await p.evaluate(() => { eDruk(); }); await wacht(300); await p.evaluate(() => eDruk());
    meld(await tot(() => !stadTrapFade && arnAan() && !pvp.coop.wc && pvp.coop.arena && pvp.coop.arena.fase === 'wacht', null, 15000), 'Ready bij de poort: terug in de arena');
    await wacht(1500); await p.evaluate(() => { world = amWx(level.arenaMeester.arena) + 0.9 * CHAR_H * nowScale(); });
    await tot(() => am && am.fase === 'idle'); await p.evaluate(() => amKies(1));
    meld(await tot(() => pvp.coop.ronde === 3 && pvp.coop.arena.r === 1 && am.fase === 'weg', null, 8000), 'ronde 3 begint meteen, zonder de toespraak');
    meld(await tot(() => pvp.coop.arena.lijst.length > 0, null, 15000), 'en er komen vijanden'); await wacht(1200); await foto('ronde3');
  }
  console.log(fouten ? fouten + ' FOUTEN' : 'alles OK');
  await b.close(); srv.close(); process.exit(fouten ? 1 : 0);
});
