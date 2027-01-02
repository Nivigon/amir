// Five Lives (Survival solo): de camera volgt zoals in Ishmul, en elke vijand loopt eerst het beeld in voor hij aanvalt en blijft daarna binnen (flCamY, flCamKlem, flKlem).
//   node tools/fivelives_beeld_test.js [camera|links|rechts|vlakbij|hoek] [foto <map>]     (zonder woord alles na elkaar, samen zo'n drie minuten)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), V = process.argv.slice(2), deel = V.find(q => ['camera', 'links', 'rechts', 'vlakbij', 'hoek'].includes(q)), foto = V.includes('foto') ? V[V.indexOf('foto') + 1] : null;
const T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.jpg': 'image/jpeg' };
const SOORTEN = ['slang', 'scorp', 'hyena', 'bandiet', 'chaser', 'zweepman', 'jasusi', 'kruisboog', 'schildman', 'kooiman', 'reinier', 'nando'];
let mis = 0; const zeg = (ok, t, u) => { if (!ok) mis++; console.log((ok ? 'OK    ' : 'FOUT  ') + t + (u !== undefined ? '  ' + JSON.stringify(u) : '')); };
(async () => {
  const s = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])), (e, b) => { if (e){ r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(b); }));
  await new Promise(o => s.listen(0, '127.0.0.1', o));
  const b = await chromium.launch(), p = await b.newPage({ viewport: foto ? { width: 1536, height: 702 } : { width: 640, height: 292 } }), ev = (f, a) => p.evaluate(f, a), wacht = ms => p.waitForTimeout(ms);
  p.on('pageerror', e => zeg(false, 'fout in de pagina: ' + e.message)); p.on('response', r => { if (r.status() === 404 && !/favicon/.test(r.url())) zeg(false, '404 ' + r.url()); });
  await p.goto('http://127.0.0.1:' + s.address().port + '/index.html'); await p.waitForFunction(() => typeof mpSoloOpen === 'function'); await wacht(1200);
  await ev(() => mpSoloOpen()); await wacht(400);
  await ev(() => { mpWijzig(() => { pvp.inst.modus = 'coop'; pvp.inst.kaart = 'fivelives'; Object.assign(pvp.inst.coop, { pauze: 3, winkelNa: 9, winkelEerst: false }); }); mpStart(); });
  await p.waitForFunction(() => pvp && pvp.coop && running && !laadWacht && flT, null, { timeout: 90000 }); await ev(() => { godMode = true; mpcHostStap = () => {}; });
  await p.waitForFunction(() => ph < 5, null, { timeout: 20000 });
  const zet = (a, h) => ev(([a, h]) => { world = flX(a); ph = camFloor = h * CHAR_H; pvh = 0; onGround = true; jump = null; }, [a, h]);
  if (!deel || deel === 'camera'){
    for (const [n, a, h] of [['beneden', 7.3, 0], ['dak', 3.8, 1.65], ['galerij', 7.8, 3.12]]){
      await zet(a, h); await wacht(2600);
      const q = await ev(() => { const A = CHAR_H * schoonScale() * viewZoom(); return { voet: (H * 0.82 + camY - ph / CHAR_H * A) / H, boven: (H * 0.82 + camY) / A, h: ph / CHAR_H }; });
      zeg(Math.abs(q.h - h) < 0.05 && (Math.abs(q.voet - 0.82) < 0.01 || Math.abs(q.boven - 5.34) < 0.03), n + ': voeten op 82% zoals in Ishmul, of het beeld tegen het plafond', Object.fromEntries(Object.entries(q).map(([k, v]) => [k, +v.toFixed(3)])));
      if (foto) await p.screenshot({ path: path.join(foto, 'cam_' + n + '.png') }); }
    await zet(1, 0); await p.keyboard.down('ArrowLeft'); await wacht(4500); const l = await ev(() => 0.5 + (world - camEase) * viewZoom() / W); if (foto) await p.screenshot({ path: path.join(foto, 'cam_links.png') }); await p.keyboard.up('ArrowLeft');
    zeg(l > 0.45 && l < 0.65, 'links blijft de camera Amir volgen tot de muur', +l.toFixed(3));
    await zet(17, 0); await p.keyboard.down('ArrowRight'); await wacht(4500); const r = await ev(() => 0.5 + (world - camEase) * viewZoom() / W); await p.keyboard.up('ArrowRight');
    zeg(r > 0.9 && r < 1, 'rechts stopt hij bij de rand, zoals in Ishmul', +r.toFixed(3));
  }
  // de helft met Reinier, de helft met N'dondo: twee elites tegelijk komen er niet (MPC.elitesSamen)
  for (const [n, a, van] of [['links', 5.5, 'links'], ['rechts', 14, 'rechts'], ['vlakbij', -1.5, 'links'], ['hoek', 19.6, 'rechts']]) if (!deel || deel === n){
    const K = SOORTEN.filter(k => k !== (n === 'rechts' ? 'nando' : 'reinier')); await zet(a, 0); await wacht(1500);
    await ev(([L, van]) => {
      for (const q of MPC_LIJSTEN) q.l().length = 0; pvp.coop.ronde = 6; window.P = {}; window.S = {}; const I = FL.in[van], ing = flIngang; flIngang = () => van; const z = mpcZak; mpcZak = (n, l) => n === 'flput' ? 1 : z(n, l); pvp.coop.flPut = 6;
      for (const k of L){ mpcSpawn({ k, hard: false }); P[k] = { t0: performance.now(), in: null, slaat: 0, min: 99, max: -99 }; }
      flIngang = ing; mpcZak = z;
      const valt = s => s.nando ? /haal|springw|worp/.test(s.anim) : s.st === 'aanval' || ['smash', 'slag', 'worp', 'bite', 'slot', 'aanval', 'beet'].includes(s.state);
      clearInterval(window.iv); window.iv = setInterval(() => { for (const k of L) if (!S[k]){ const q = flVijanden().find(s => s.mpSoort === k); if (q) S[k] = q; } for (const k in S){ const s = S[k], q = P[k], x = flA(s.x); if (!s.flIn){ if (valt(s)) q.slaat++; q.x = +x.toFixed(1); q.st = s.anim || s.st || s.state; } else { if (q.in === null) q.in = +((performance.now() - q.t0) / 1000).toFixed(1); q.min = Math.min(q.min, +x.toFixed(2)); q.max = Math.max(q.max, +x.toFixed(2)); } } }, 50);
    }, [K, van]);
    await wacht(24000);
    const R = await ev(() => { clearInterval(iv); return P; });
    for (const k of K){ const q = R[k]; zeg(q && q.in !== null && !q.slaat && q.min >= -2.7 && q.max <= 20.25, n + ', ' + k + ': komt in beeld, valt niet eerder aan en blijft binnen', q); }
  }
  await b.close(); s.close(); console.log(mis ? mis + ' fout' : 'alles goed'); process.exit(mis ? 1 : 0);
})();
