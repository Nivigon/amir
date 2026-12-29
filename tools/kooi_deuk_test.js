// De speer op de gedekte kooi (KOOI_DEUK): echte steken, de lage zwaai en een worp in de sandbox, zonder schildbreker. De
// kooi breekt pas bij de derde treffer, een aanval telt een keer, en de stokken tellen niet. Daarna de duur van zijn open
// moment (de hold van de smash plus het herstel). Meldt OK of FOUT.   node tools/kooi_deuk_test.js
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp',
               '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.css': 'text/css' };
let fouten = 0;
const meld = (ok, t) => { if (!ok) fouten++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => { fouten++; console.log('fout:', e.message); });
  const wacht = ms => p.waitForTimeout(ms);
  await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html', { waitUntil: 'domcontentloaded', timeout: 300000 });
  await p.waitForFunction(() => typeof startSandbox === 'function', null, { timeout: 120000 }); await wacht(1500);
  await p.evaluate(() => startSandbox());
  await p.waitForFunction(() => running && !laadWacht, null, { timeout: 300000 });
  const r = await p.evaluate(async () => {
    godMode = true; spear = true; speerBlauw = false; brekerNu = () => false;
    const rust = ms => new Promise(k => setTimeout(k, ms));
    const tot = async (f, ms) => { const t0 = performance.now(); while (performance.now() - t0 < ms){ if (f()) return true; await rust(16); } return false; };
    let k = null, vast = true;
    // hij duwt, maar komt niet dichterbij en slaat niet: elke tik terug in duw, op vaste afstand van Amir
    const iv = setInterval(() => { if (k && vast && !k.kooiWeg){ if (k.state !== 'duw') kooiSet(k, 'duw'); k.x = world + 400 * kooiScale() + 120; k.mpRustTot = performance.now() + 500; facing = 1; } }, 8);
    const vers = () => { kooimannen.length = 0; bandieten.length = 0; sbSpawn('kooiman_kapot', 1, world + 330); k = kooimannen[0]; k.wakker = true; };
    const stand = () => (k.deuk || 0) + (k.kooiWeg ? '/weg' : '');
    const balk = []; { const q = kooiBalk; kooiBalk = function(sx, y, s){ const n = kooiBalkAan(s) ? kooiBalkVol(s) : 'geen'; if (s === k && balk[balk.length - 1] !== n) balk.push(n); return q.apply(this, arguments); }; }
    const uit = { steek: [], zwaai: [], worp: [], stok: [] };
    vers(); k.hpBalk = true; await rust(300);
    uit.info = [];
    for (let i = 0; i < 3; i++){
      await tot(() => atkFrame < 0, 3000); await rust(600);
      await tot(() => { if (atkFrame < 0) startAttack(); return atkFrame >= 0; }, 3000);   // pas verder als de steek echt loopt (de rust ertussen)
      let raak = 0, combo = 0, gap = 0; await tot(() => { if (atkFrame >= 0){ gap = Math.round(k.x - playerX()); if (atkCombo) combo = 1; if (swingUsed) raak = 1; } return atkFrame < 0; }, 4000);
      uit.steek.push(stand()); uit.info.push([raak, combo, gap].join('/'));
    }
    await rust(100); uit.balk = balk.join();
    vers(); await rust(300);
    for (let i = 0; i < 3; i++){ swLading = 3; startSweep(); await rust(1300); uit.zwaai.push(stand()); }
    vers(); await rust(300);
    for (let i = 0; i < 3; i++){
      spear = true; spearFound = true; jav = { x: world + 60, h: ph + 90, vx: 1500, vh: 0, dir: 1, sa: 0, state: 'vlucht', t: 0, wob: 0, sag: 0, kantel: 0, los: 0, blauw: false };
      await rust(700); jav = null; losseSperen.length = 0; uit.worp.push(stand());
    }
    vers(); await rust(300); STOK_AAN = true; stokLaad(); await rust(1500);
    uit.stokAan = stokAan(); for (let i = 0; i < 3; i++) kooiDeuk(k); uit.stok.push(stand());
    STOK_AAN = false; vast = false;
    // zijn open moment, in speltijd (de dt die hij zelf krijgt)
    vers(); k.mpRustTot = 0; kooiSet(k, 'smash'); let open = 0, was = false, klaar = false;
    const ok = updateKooiman; updateKooiman = function(s, dt){ if (s === k){ if (kooiOpen(s)){ open += dt; was = true; } else if (was) klaar = true; if (klaar) was = false; } return ok.apply(this, arguments); };
    await tot(() => klaar, 12000); updateKooiman = ok; clearInterval(iv); uit.open = open;
    // de drukte (KOOI_DRUKTE): drie bandieten (stil) om Amir heen, dan twee, dan een
    vers(); k.mpRustTot = 0; const ub = updateBandieten; updateBandieten = () => {}; k.x = world + 700;
    const gaps = async ms => { let min = 1e9, slag = false; const t0 = performance.now(); while (performance.now() - t0 < ms){ min = Math.min(min, Math.abs(k.x - playerX())); slag = slag || k.state === 'smash'; await rust(16); } return { min: Math.round(min), eind: Math.round(Math.abs(k.x - playerX())), slag }; };
    for (const d of [-200, -300, 250]) bandieten.push(makeBandiet(world + d, 1, false, false, false, false, false, null, null));
    uit.houd = Math.round(KOOI_DUEL.slagBereik * kooiScale() + KOOI_DRUKTE.extra * CHAR_H * nowScale());
    uit.druk3 = await gaps(5000); k.x = world + 300; uit.terug = await gaps(6000);
    bandieten.pop(); uit.druk2 = await gaps(2500); bandieten.pop(); uit.druk1 = await gaps(5000); updateBandieten = ub;
    return uit;
  });
  console.log(JSON.stringify(r));
  for (const w of ['steek', 'zwaai', 'worp']) meld(r[w].join() === '1,2,3/weg', w + ': een treffer telt een keer, de derde breekt de kooi (' + r[w].join(' ') + ')');
  meld(r.balk === '3,2,1,geen', 'de kooibalk telt mee af (' + r.balk + ')');
  meld(r.stokAan && r.stok[0] === '0', 'de stokken tellen niet');
  meld(r.open > 1.3 && r.open < 1.6, 'zijn open moment duurt ' + r.open.toFixed(2) + ' s');
  meld(!r.druk3.slag && Math.abs(r.druk3.eind - r.houd) < 40, 'drie vijanden om je heen: hij wacht op ' + r.druk3.eind + ' px en slaat niet');
  meld(!r.terug.slag && r.terug.eind > r.houd - 40, 'staat hij dan dichtbij, dan schuift hij terug naar ' + r.terug.eind + ' px');
  meld(!r.druk2.slag, 'met twee over wacht hij nog');
  meld(r.druk1.slag, 'met een over komt hij en slaat hij');
  console.log(fouten ? fouten + ' FOUT' : 'alles OK');
  await b.close(); srv.close(); process.exit(fouten ? 1 : 0);
});
