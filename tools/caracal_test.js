// De caracal en zijn stadswacht (CAR, Stad 25): meet elk beeld of de ketting vastzit aan de halsband en aan de hand of paal en
// niet uitrekt, of niemand springt of zweeft, en of het gevecht klopt. Met schermafdrukken.
// node tools/caracal_test.js [--deel paal|wacht|vecht|dak|zand|speel] [--uit map]      zonder --deel alle delen naast elkaar
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const arg = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const ROOT = path.resolve(__dirname, '..'), UIT = arg('--uit') || '/tmp/caracal', DELEN = ['paal', 'wacht', 'vecht', 'dak', 'zand', 'speel'];
fs.mkdirSync(UIT, { recursive: true });
if (!arg('--deel')){
  const { spawn } = require('child_process'); let fout = 0;
  (async () => {
    for (let i = 0; i < DELEN.length; i += 3) await Promise.all(DELEN.slice(i, i + 3).map(d => new Promise(ok => {   // drie tegelijk, meer maakt de beelden te traag
      let uit = ''; const k = spawn(process.execPath, [__filename, '--deel', d, '--uit', UIT]);
      k.stdout.on('data', b => uit += b); k.stderr.on('data', b => uit += b); k.on('close', c => { if (c) fout++; console.log('== ' + d + '\n' + uit); ok(); });
    })));
    console.log(fout ? fout + ' delen met fouten' : 'alle delen goed'); process.exit(fout ? 1 : 0);
  })();
} else {
const DEEL = arg('--deel');
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
let fouten = 0; const meld = (ok, t) => { if (!ok) fouten++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => { fouten++; console.log('FOUT pagina:', e.message); });
  p.on('console', m => { if (m.type() === 'error') { fouten++; console.log('FOUT console:', m.text()); } });
  p.on('response', r => { if (r.status() === 404) { fouten++; console.log('FOUT 404:', r.url()); } });
  const foto = n => p.screenshot({ path: UIT + '/' + DEEL + '_' + n + '.png' }), wacht = ms => p.waitForTimeout(ms);
  const tot = async (f, ms = 15000, a) => { try { await p.waitForFunction(f, a, { timeout: ms, polling: 16 }); return true; } catch (e){ return false; } };
  // meten na elke stap van het spel: alles in wacht-px
  const meet = () => p.evaluate(() => {
    window.M = { n: 0, rek: 0, los: 0, sprong: [], zweef: 0, slip: 0, lus: {} }; const oud = updateCaracals, vorig = new Map();
    updateCaracals = function(dt, a, c){
      oud(dt, a, c); if (!CAR_DATA) return; const gs = wvScale(); M.n++;
      for (const s of carLijst){
        const T = s.touw, B = carBol(s, gs), A = carAnker(s, gs), U = gs * CAR.tw, o = vorig.get(s);
        if (T && T.p){
          let l = 0; for (let i = 1; i < T.p.length; i++) l += Math.hypot(T.p[i][0] - T.p[i - 1][0], T.p[i][1] - T.p[i - 1][1]);
          const rek = l * CAR.tw / T.lang; if (rek > M.rek){ M.rek = rek; M.rekBij = s.state + ' ' + s.set + s.frame + ' ' + (s.baas ? s.baas.fase + ' ' + s.baas.set + s.baas.frame : ''); }
          const vl = -(s.base || 0) * nowScale() / U, q = T.p[T.p.length - 1];
          M.los = Math.max(M.los, Math.hypot(T.p[0][0] * U - B[0], (vl - T.p[0][1]) * U - B[1] * gs) / gs, A ? Math.hypot(q[0] * U - A[0], (vl - q[1]) * U - A[1] * gs) / gs : 0);
        }
        // verspringt zijn lijf tussen twee stappen: pas als de oorsprong, de halsband en het beeld allemaal verschuiven (een andere houding telt niet)
        const w = [carOx(s, gs) / gs, B[0] / gs, carOx(s, gs) / gs - s.face * carFr(s).dx * CAR.k]; if (s.set === 'ruk' && A) w.push((B[0] - A[0]) / gs);   // strak aan de ketting volgt hij de hand
        if (o && o.face === s.face){ const d = Math.min(...w.map((q, i) => o.w[i] == null ? 1e9 : Math.abs(q - o.w[i]))); if (d > 35 && !(window.EIGEN && EIGEN--)) M.sprong.push(Math.round(d) + ' ' + o.st + ' > ' + s.state + ' ' + s.set + s.frame + (s.baas ? ' ' + s.baas.fase : '')); }
        vorig.set(s, { face: s.face, w, st: s.state + ' ' + s.set + s.frame });
        if (s.state !== 'val' && Math.abs(s.base - vloerBij(s.x, s.base)) > 2) M.zweef++;
      }
      for (const g of KW_DATA ? kwLijst : []){
        if (g.fase === 'weg') continue; const o = vorig.get(g), v = kwFr(g).voet, O = kwOx(g, gs) / gs, R = kwRing(g, gs), vx = [O, O - g.face * (v[0] + v[1]) / 2, O - g.face * kwFr(g).dx].concat(R ? [R[0] / gs] : []);
        const vd = o ? Math.min(...vx.map((q, i) => o.vx[i] == null ? 1e9 : Math.abs(q - o.vx[i]))) : 0;
        if (o && o.face === g.face && vd > 35) M.sprong.push('wacht ' + Math.round(vd) + ' ' + o.st + ' > ' + g.set + g.frame);
        vorig.set(g, { face: g.face, vx, st: g.set + g.frame });
      }
    };
  });
  const uitslag = async naam => {
    const m = await p.evaluate(() => M); console.log('     ' + naam + ':', m.n, 'stappen, ketting hooguit', (m.rek * 100).toFixed(1) + '%', '(' + m.rekBij + '), uiteinden er', m.los.toFixed(2), 'px naast');
    meld(m.rek < 1.02, naam + ': de ketting rekt niet uit'); meld(m.los < 1, naam + ': de ketting zit vast aan de halsband en aan de hand of paal');
    meld(!m.sprong.length, naam + ': niemand verspringt' + (m.sprong.length ? ': ' + m.sprong.slice(0, 8).join(' | ') : '')); meld(!m.zweef, naam + ': niemand zweeft');
  };
  const start = async () => {
    await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html'); await p.waitForFunction(() => typeof setLevel === 'function' && typeof STAD_25 === 'object'); await wacht(800);
    await p.evaluate(() => { localStorage.removeItem(CAR.sleutel); wantSound = false; setLevel(STAD_LEVELS.indexOf(STAD_25), STAD_LEVELS); beginPlay('medium'); });
    meld(await tot(() => running && !laadWacht && CAR_DATA && KW_DATA, 60000), 'Stad 25 laadt'); await wacht(400); await meet();
  };
  const naar = x => p.evaluate(x => { world = x; camReset(); }, x), A = () => p.evaluate(() => carA());
  try {
    if (DEEL === 'paal'){
      await start(); await foto('start');
      meld(await p.evaluate(() => { const d = document.getElementById('cartune'); return !!d && d.style.display !== 'none' && d.querySelectorAll('input').length === 6; }), 'het paneel Caracal: tune staat er, met zes schuiven');
      await naar(-2200 + 1000); meld(await tot(() => carLijst.some(s => s.aan === 'paal')), 'de caracal staat aan de paal'); await wacht(500); await foto('rust');
      const s = 'carLijst.find(s => s.aan === "paal" || s.paalX === -2200)', a = await A();
      await naar(-2200 + 2.6 * a); meld(await tot(s + '.state === "zie"'), 'hij ziet je'); await wacht(350); await foto('zie'); await tot(s + '.state === "dreig"'); await wacht(500); await foto('dreig');
      const reik = await p.evaluate(() => carPaalReik(wvScale())), l0 = await p.evaluate(() => lives);
      await naar(-2200 + reik + 0.35 * a); meld(await tot(s + '.state === "ruk_in"', 3000), 'te dichtbij: hij springt op');
      for (const f of [3, 6, 8]){ await tot(s + '.set !== "ruk_in" || ' + s + '.frame >= ' + f); await foto('ruk_in' + f); }
      await tot(s + '.state === "ruk"'); await foto('ruk'); await wacht(1500);
      meld(await p.evaluate(l => lives === l, l0), 'net buiten de ketting raakt hij je niet');
      await naar(-2200 + reik - 0.25 * a); meld(await tot(() => invuln > 0, 2500), 'binnen de ketting krabt hij je'); await foto('krab');
      await naar(-2200 - 2.2 * a); await tot(s + '.face === -1 && ' + s + '.state === "dreig" && ' + s + '.set === "dreig"', 6000); await wacht(300); await foto('andere_kant');
      meld(await p.evaluate(() => { const s = carLijst[0]; return s.face === -1 && Math.abs(s.x - carPaalX(s, wvScale(), 1)) < 4; }), 'aan de andere kant van de paal draait hij mee');
      await p.evaluate(() => { godMode = true; carLijst[0].inv = 0; hitCaracal(carLijst[0]); }); await wacht(250); await foto('raak');
      await p.evaluate(() => { carLijst[0].inv = 0; hitCaracal(carLijst[0]); }); await wacht(1500); await foto('dood');
      meld(await tot(() => !carLijst.length && carPalen.length === 1, 6000), 'twee treffers: dood, en de paal blijft staan'); await uitslag('paal');
    }
    if (DEEL === 'wacht'){
      await start(); await p.evaluate(() => { godMode = true; }); const a = await A(); await p.evaluate(() => { window.ZIET = CAR.ziet; CAR.ziet = 0; }); await naar(-4600 + 1.7 * a);
      await p.evaluate(() => { const o = updateKetting; window.OV = null; updateKetting = function(g, dt){ const x = g.x, f = g.face; o(g, dt); const m = wvLijst[wvLijst.length - 1]; if (g.fase === 'weg' && !OV && m) OV = { d: Math.abs(m.x - x), f: m.face === f, set: m.set + m.frame }; }; });
      meld(await tot(() => kwLijst.length > 0), 'de wacht loopt patrouille');
      for (let i = 0; i < 8; i++){ await wacht(1900); await foto('patr' + i); }
      meld(await p.evaluate(() => (kwLijst[0] || {}).fase === 'patr'), 'zien ze je niet, dan lopen ze door');
      await tot(() => kwLijst[0].set === 'loop' && kwLijst[0].face === 1); await p.evaluate(a => { CAR.ziet = ZIET; world = kwLijst[0].x + 3.9 * a; camReset(); }, a);
      meld(await tot(() => (kwLijst[0] || {}).fase === 'zie', 9000), 'dichtbij: ze blijven staan'); await foto('zie');
      await tot(() => (kwLijst[0] || {}).fase === 'ruk'); await foto('ruk0'); await tot(() => (kwLijst[0] || {}).set === 'schrap' && (kwLijst[0] || {}).frame > 6); await foto('ruk_schrap');
      meld(await tot(() => (kwLijst[0] || {}).fase === 'houd'), 'de wacht houdt hem tegen'); await wacht(400); await foto('houd'); await wacht(300); await foto('houd2');
      meld(await tot(() => (kwLijst[0] || {}).fase === 'los'), 'de wacht laat hem los'); await tot(() => (kwLijst[0] || {}).frame >= 7); await foto('los'); await tot(() => carLijst[0].state === 'tell' || carLijst[0].set === 'sluip' || carLijst[0].set === 'loop', 5000); await foto('los_kat');
      await tot(() => (kwLijst[0] || {}).fase === 'trek' && (kwLijst[0] || {}).frame > 20); await foto('trek'); await tot(() => (kwLijst[0] || {}).frame > 40); await foto('trek2');
      await tot(() => !kwLijst.length || (kwLijst[0] || {}).frame === 61, 8000); await foto('trek_laatste');
      meld(await tot(() => wvLijst.length > 0, 8000), 'hij wordt de vechtende wacht'); await foto('vecht_eerste'); const o = await p.evaluate(() => OV); meld(o.d < 1 && o.f, 'op dezelfde plek en met dezelfde kijkrichting (' + o.d.toFixed(2) + ' px, ' + o.set + ')');
      await p.evaluate(a => { world = wvLijst[0].x + 1.6 * a; }, a);
      meld(await tot(() => wvLijst.some(s => s.state === 'steek'), 15000), 'en steekt'); await foto('steek'); await uitslag('wacht');
      // de kat gedood terwijl de wacht hem vasthoudt, en de wacht geraakt op patrouille
      for (const wie of ['kat', 'wacht']){
        await p.evaluate(w => { carLeeg(); wvLijst.length = 0; const g = carSpawn('wacht', world - 900, 1, 0, null); g.zicht = true; g.wachtT = w === 'kat' ? 1 : -60; }, wie);
        await tot(w => kwLijst[0] && (w === 'kat' ? (kwLijst[0] || {}).fase === 'houd' : (kwLijst[0] || {}).set === 'draai' && kwLijst[0].frame >= 15 && kwLijst[0].frame < 24), 20000, wie);
        await p.evaluate(w => { if (w === 'kat'){ const s = carLijst[0]; s.hp = 1; s.inv = 0; hitCaracal(s); } else { kwLijst[0].inv = 0; hitKetting(kwLijst[0]); } }, wie); await wacht(500); await foto('geraakt_' + wie);
        meld(await tot(() => wvLijst.length > 0, 9000), 'de ' + wie + ' geraakt: de wacht laat los en vecht'); if (wie === 'wacht') meld(await p.evaluate(() => wvLijst[0].hp === 2), 'zijn verloren leven telt door');
      }
      await uitslag('wacht na treffers');
    }
    if (DEEL === 'vecht'){
      await start(); const a = await A();
      const zet = () => p.evaluate(a => { carLeeg(); kwLijst.length = 0; carLijst.length = 0; lives = 3; invuln = 0; hurt = 0; knock = 0; dead = false; world = -5600; camReset(); const s = carSpawn(null, world - 3.4 * a, -1, 0, null); s.zicht = true; }, a);
      await p.evaluate(() => { for (const q of level.spawns) q.used = true; }); await zet();
      meld(await tot(() => carLijst[0].state === 'zie'), 'los: hij ziet je'); await tot(() => carLijst[0].set === 'loop' || carLijst[0].set === 'sluip'); await wacht(300); await foto('loop'); meld(await tot(() => carLijst[0].set === 'sluip', 9000), 'hij sluipt naar je toe'); await wacht(300); await foto('sluip');
      meld(await tot(() => carLijst[0].state === 'tell', 9000), 'hij dreigt laag'); await wacht(150); await foto('tell'); const l = await p.evaluate(() => lives);
      await tot(() => carLijst[0].state === 'sprong'); await tot(() => carLijst[0].frame >= 8); await foto('sprong'); meld(await tot(l => lives < l, 1500, l), 'stilstaan: de sprong raakt');
      await tot(() => carLijst[0].state === 'kies', 3000); meld(await p.evaluate(() => carLijst[0].cool > 0.9), 'na een treffer rust hij, zonder open moment');
      // op tijd weg bij de afzet, en gebukt
      for (const wat of ['weg', 'gebukt']){
        await zet(); await tot(() => carLijst[0].state === 'tell', 12000);
        if (wat === 'weg') await tot(() => carLijst[0].state === 'sprong'); else { await p.evaluate(() => { window.DUK = setInterval(() => { duckT = 1; }, 4); }); await p.keyboard.down('ArrowDown'); await tot(() => carLijst[0].state === 'sprong'); }
        const l1 = await p.evaluate(w => { const s = carLijst[0]; window.X0 = s.x; window.V0 = s.ver; return lives; }, wat); if (wat === 'weg') await p.keyboard.down('ArrowRight');   // de echte looptoets, vanaf de afzet
        await tot(() => carLijst[0].frame >= 9); await foto('mis_' + wat); await tot(() => carLijst[0].state === 'open' || carLijst[0].state === 'kies', 4000);
        meld(await p.evaluate(l => lives === l && carLijst[0].state === 'open', l1), 'op tijd ' + wat + ': hij mist en is open'); const f0 = await p.evaluate(() => { const s = carLijst[0]; return s.frame + s.ms / 1000; }); await p.keyboard.up('ArrowRight'); await wacht(400); await foto('open_' + wat);
        const m = await p.evaluate(() => ({ f: carLijst[0].frame + carLijst[0].ms / 1000, d: Math.abs(carLijst[0].x - X0) - CAR.sprongRest * CAR.k * wvScale(), v: V0 })); meld(m.f !== f0, 'zijn open moment beweegt'); meld(Math.abs(m.d - m.v) < 3, 'de sprong is precies zijn vaste afstand (' + (m.d / a).toFixed(2) + ' Amir)');
        await p.evaluate(() => { clearInterval(window.DUK); }); await p.keyboard.up('ArrowDown');
      }
      // de echte speer, en een treffer in de lucht
      await zet(); await p.evaluate(a => { godMode = true; const s = carLijst[0]; s.x = world - 1.1 * a; s.wakker = true; M.sprong.length = 0; window.EIGEN = 1; s.state = 'open'; s.openT = 4000; carZet(s, 'dreig', 0); facing = -1; }, a);
      for (const f of [1, -1]){ await p.evaluate(f => { facing = f; }, f); await p.keyboard.press('Space'); await wacht(700); } meld(await p.evaluate(() => !carLijst[0] || carLijst[0].hp < 2), 'de speer van Amir raakt hem');
      await zet(); await tot(() => carLijst[0].state === 'sprong' && carLijst[0].frame === 8, 12000); await p.evaluate(() => { carLijst[0].inv = 0; hitCaracal(carLijst[0]); }); meld(await p.evaluate(() => carLijst[0].state === 'sprong'), 'in de lucht geraakt: hij landt eerst'); meld(await tot(() => carLijst[0].state === 'raak', 2000), 'en krimpt dan in elkaar'); await wacht(200); await foto('raak');
      await p.evaluate(() => { carLijst[0].inv = 0; hitCaracal(carLijst[0]); }); await wacht(900); await foto('dood'); meld(await tot(() => !carLijst.length, 6000), 'dood en weg'); await uitslag('vecht');
    }
    if (DEEL === 'dak'){
      await start(); const a = await A(); await p.evaluate(() => { godMode = true; for (const q of level.spawns) if (q.aan) q.used = true; }); await naar(-6950 + 1300);
      meld(await tot(() => carLijst.length === 1 && carLijst[0].base > 200), 'de losse caracal loert op de galerij'); await p.evaluate(() => { world = carLijst[0].x + 700; camReset(); }); await wacht(600); await foto('loer');
      await p.evaluate(a => { world = carLijst[0].x + 1.2 * a; }, a); meld(await tot(() => carLijst[0].state === 'val', 6000), 'hij springt naar beneden'); await foto('val0'); await tot(() => carLijst[0].frame >= 4); await foto('val1'); await tot(() => carLijst[0].frame >= 9); await foto('land');
      meld(await p.evaluate(() => carLijst[0].base === 0), 'hij landt op de straat'); meld(await tot(() => ['open', 'kies'].includes(carLijst[0].state), 4000), 'en vecht door'); await wacht(300); await foto('na'); meld(await tot(() => carLijst[0].state === 'sprong', 12000), 'met zijn gewone sprong'); await uitslag('dak');
    }
    if (DEEL === 'zand'){
      await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html'); await p.waitForFunction(() => typeof startSandbox === 'function'); await wacht(800); await p.evaluate(() => { wantSound = false; startSandbox(); }); await tot(() => running && !laadWacht, 60000); await meet();
      for (const k of ['caracal', 'caracal_paal', 'caracal_wacht']){
        await p.evaluate(k => document.querySelector('button[data-spawn="' + k + '"]').click(), k); meld(await tot(() => carLijst.length > 0 && carLijst[0].touw, 20000), 'sandbox: ' + k); await wacht(2500); await foto(k);
        meld(await p.evaluate(() => document.getElementById('cartune').style.display !== 'none'), 'met het paneel'); await p.evaluate(() => document.getElementById('sbclear').click()); meld(await p.evaluate(() => !carLijst.length && !kwLijst.length && !carPalen.length), 'en de knop leeg haalt hem weg');
      }
      await p.evaluate(() => { stopSandbox(); setLevel(TEST_LEVELS.indexOf(TEST_113), TEST_LEVELS); beginPlay('medium'); }); await tot(() => running && !laadWacht && level.name === TEST_113.name, 60000); await wacht(500);
      meld(await p.evaluate(() => !CAR_DATA && !KW_DATA && !Object.keys(carBank).length), 'in Test 113 zijn de beelden van de caracal niet geladen'); await uitslag('sandbox');
    }
    if (DEEL === 'speel'){                          // een simpele speler: loopt naar links, stapt weg bij een dreiging, steekt als hij kan
      await start(); 
      const toets = async (k, aan) => aan ? p.keyboard.down(k) : p.keyboard.up(k); let links = false, rechts = false; const t0 = Date.now(); let foto1 = 0;
      while (Date.now() - t0 < 170000){
        const q = await p.evaluate(() => { const A = carA(), L = [...carLijst.filter(s => carLeeft(s) && s.hp > 0), ...kwLijst.filter(kwLeeft), ...wvLijst.filter(wvLeeft)]; let d = 1e9, w = null; for (const s of L){ const e = (s.x - world) / A; if (Math.abs(e) < Math.abs(d) && (s.base || 0) < 90){ d = e; w = s; } }
          if (lives < 3 && !dead){ window.KWIJT = (window.KWIJT || 0) + 3 - lives; lives = 3; }   // hij is geen goede speler: levens terug, wel tellen
          return { x: world, d, st: w && (w.state || w.fase), wv: !!w && wvLijst.includes(w), uit: won, dead }; });
        if (q.uit || q.dead) break;
        let l = true, r = false; if (Math.abs(q.d) < 1.5){ l = q.d < -1.15; r = false; if (['sprong', 'tell', 'steek'].includes(q.st) && Math.abs(q.d) < 1.45){ l = q.d > 0; r = q.d < 0; } else if (Math.abs(q.d) < 1.45){ const f = q.d < 0 ? -1 : 1; await p.evaluate(f => { facing = f; }, f); await p.keyboard.press('Space'); } }
        if (l !== links){ await toets('ArrowLeft', l); links = l; } if (r !== rechts){ await toets('ArrowRight', r); rechts = r; } await wacht(40);
      }
      const e = await p.evaluate(() => ({ x: Math.round(world), dead, won, kwijt: window.KWIJT || 0, over: carLijst.length + kwLijst.length + wvLijst.length })); await foto('eind'); console.log('     ', JSON.stringify(e), Math.round((Date.now() - t0) / 1000) + ' s');
      meld(!e.dead && e.won, 'het level is uitgespeeld'); await uitslag('speel');
    }
  } catch (e){ fouten++; console.log('FOUT', e.message); }
  console.log(fouten ? fouten + ' fouten' : 'alles goed'); await b.close(); srv.close(); process.exit(fouten ? 1 : 0);
});
}
