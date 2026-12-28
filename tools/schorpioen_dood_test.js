// De dood van de schorpioen (SCP_DOOD) in de sandbox: lopend, dreigend en midden in zijn charge geraakt, van links en van
// rechts, met de grondklap, zonder doodbeelden en met te veel lijken. Maakt schermafdrukken en meldt OK of FOUT.
//   node tools/schorpioen_dood_test.js [uitmap]      (standaard /tmp/schorpioen_dood; exitcode 1 bij een misser)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const UIT = process.argv[2] || '/tmp/schorpioen_dood';
fs.mkdirSync(UIT, { recursive: true });
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp',
               '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.css': 'text/css' };
let fouten = 0;
const meld = (ok, t) => { if (!ok) fouten++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => meld(false, 'fout in de pagina: ' + e.message));
  p.on('response', r => { if (r.status() === 404 && /schorpioen/.test(r.url())) meld(false, '404: ' + r.url()); });
  await p.route(u => !u.href.startsWith('http://127.0.0.1'), r => r.abort());   // nooit een regel naar de echte testlog
  const foto = n => p.screenshot({ path: UIT + '/' + n + '.png' }), wacht = ms => p.waitForTimeout(ms);
  await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html', { waitUntil: 'domcontentloaded', timeout: 300000 });
  await p.waitForFunction(() => typeof startSandbox === 'function', null, { timeout: 120000 }); await wacht(1500);
  await p.evaluate(() => startSandbox());
  await p.waitForFunction(() => running && !laadWacht, null, { timeout: 300000 });
  await p.evaluate(() => { godMode = true; for (const id of ['hint', 'sandbox']){ const e = document.getElementById(id); if (e) e.style.display = 'none'; }
    // elk beeld van de dood langs de klok van het spel, los van hoe snel deze machine tekent
    window.T = { stof: 0 }; const st = scpStof; scpStof = (...a) => { T.stof += a[2]; st(...a); };
    const u = updateScorp; updateScorp = function(s, dt, ...a){ if (s.gast) return; if (T.lucht && s === T.s) s.gkH = 60; u.call(this, s, dt, ...a);
      if (s === T.s && s.state === 'dying'){ T.i.push(scpDoodBeeld(s.doodT || 0)); T.mir.push(scpMir(s)); } }; });
  await p.waitForFunction(() => scpDoodKlaar(), null, { timeout: 60000 }).catch(() => {});
  meld(await p.evaluate(() => scpDoodKlaar() && scp.dood.length === SCP_DOOD.duur.length), 'alle doodbeelden geladen');
  const zet = (dx, side, state) => p.evaluate(([dx, side, state]) => { scorps.length = 0; const s = makeScorp(world + dx, side); s.base = vloerBij(s.x, 0);
    s.cool = 99; if (state !== 'walk'){ s.state = state; s.fade = 1; s.t = 0; } s.mirL = scpMir(s); scorps.push(s); T.s = s; T.i = []; T.mir = []; T.stof = 0; T.m0 = s.mirL; }, [dx, side, state]);
  const klap = () => p.evaluate(() => { const s = T.s; T.m0 = scpMir(s); s.state = 'dying'; s.flash = 0.25; s.vx = s.x < playerX() ? -420 : 420; });
  const uit = () => p.waitForFunction(() => T.s.doodT >= 0.64 && T.s._sd && !T.s._sd.drup.length, null, { timeout: 30000 });
  for (const [naam, dx, side, st] of [['lopend, rechts van Amir', 380, 1, 'walk'], ['lopend, links van Amir', -380, -1, 'walk'], ['dreigend', -380, -1, 'stance'], ['in zijn charge', 380, 1, 'charge']]){
    await zet(dx, side, st); await wacht(120); await klap(); await uit();
    const r = await p.evaluate(() => ({ i: [...new Set(T.i)], op: T.i.every((v, k) => !k || v >= T.i[k - 1]), mir: T.mir.every(m => m === T.m0), stof: T.stof, spat: T.s._sd.spat.length, leeft: mpcLeeft(T.s), hp: T.s.hp }));
    meld(r.op && r.i.at(-1) === 11, naam + ': de beelden lopen op tot het laatste (' + r.i.join(' ') + ')');
    meld(r.mir, naam + ': hij draait niet om als hij sterft');
    meld(r.stof === 20 && r.spat >= 14, naam + ': stof (' + r.stof + ') en bloedspatjes (' + r.spat + ')');
    meld(!r.leeft && r.hp === 0, naam + ': niemand telt hem nog als levend');
    await foto('lijk_' + st + '_' + (side > 0 ? 'rechts' : 'links'));
  }
  const x0 = await p.evaluate(() => T.s.x); await wacht(5000);
  meld(await p.evaluate(x => scorps.includes(T.s) && T.s.alpha === 1 && Math.abs(T.s.x - x) < 2 && scpImg(T.s) === scp.dood[11], x0), 'na 5 s ligt hij er nog, op zijn plek en zonder te vervagen');
  // de echte weg: de speer van Amir
  await p.evaluate(() => { spear = true; spearFound = true; }); await zet(-190, -1, 'walk');
  const kills = await p.evaluate(() => { facing = T.s.x < playerX() ? -1 : 1; T.h = hits; startAttack(); return hits; });
  await p.waitForFunction(() => T.s.state === 'dying', null, { timeout: 5000 }).catch(() => {});
  meld(await p.evaluate(h => hits === h + 1 && T.s.state === 'dying', kills), 'een echte steek doodt hem en telt een keer');
  await wacht(1500); await p.evaluate(() => startAttack()); await wacht(900);
  meld(await p.evaluate(h => hits === h + 1, kills), 'een steek in het lijk telt niet nog eens');
  // opgewipt door de grondklap: de plof wacht op de landing
  await zet(380, 1, 'walk'); await p.evaluate(() => { T.lucht = true; }); await klap(); await wacht(1500);
  meld(await p.evaluate(() => scpDoodBeeld(T.s.doodT) === SCP_DOOD.plof - 1 && T.stof === 0), 'opgewipt door de grondklap: in de lucht ploft hij nog niet');
  await p.evaluate(() => { T.lucht = false; T.s.gkH = 0; }); await uit();
  meld(await p.evaluate(() => T.stof === 20), 'en na de landing wel, met zijn stof');
  // een gast in Co-op: geen update, alleen de velden van de host twintig keer per seconde; stof en bloed rekent hij zelf
  await zet(380, 1, 'walk');
  await p.evaluate(() => { T.gast = { x: T.s.x, base: T.s.base, state: 'walk', gast: true };
    T.lijn = setInterval(() => { for (const k of Object.keys(T.s)) if (mpcVeld(k) && k !== 'x'){ const w = mpcWaarde(T.s[k]); if (w !== undefined) T.gast[k] = w; } }, 50); scorps.push(T.gast); });
  await klap(); await uit(); await wacht(1500);
  meld(await p.evaluate(() => { clearInterval(T.lijn); return T.stof === 40 && T.gast._sd.spat.length >= 14 && scpImg(T.gast) === scp.dood[11] && scpMir(T.gast) === scpMir(T.s) && !mpcLeeft(T.gast); }), 'een gast in Co-op ziet dezelfde dood, met zijn eigen stof en bloed');
  // te veel lijken: het gewone plafond ruimt op
  await p.evaluate(() => { scorps.length = 0; for (let i = 0; i < 11; i++){ const s = makeScorp(world - 500 + i * 100, 1); s.base = vloerBij(s.x, 0); s.state = 'dying'; scorps.push(s); } });
  await wacht(2000);
  meld(await p.evaluate(() => scorps.length === LIJK_PLAFOND.max), 'het lijkenplafond ruimt de oudste op');
  // geen doodbeelden: de oude dood, hij vervaagt
  await p.evaluate(() => { T.oud = scp.dood; scp.dood = []; }); await zet(380, 1, 'walk'); await klap();
  await p.waitForFunction(() => !scorps.includes(T.s), null, { timeout: 15000 }).catch(() => {});
  meld(await p.evaluate(() => !scorps.includes(T.s)), 'zonder doodbeelden vervaagt hij zoals vroeger');
  await p.evaluate(() => { scp.dood = T.oud; scorps.length = 0; });
  // de sandboxknop
  await p.evaluate(() => document.getElementById('sbscpdood').click()); await wacht(1500);
  meld(await p.evaluate(() => scorps.length === 1 && scorps[0].doodT >= 0.64), 'de sandboxknop Schorpioen: dood');
  console.log(fouten ? fouten + ' FOUT' : 'alles OK', '-> ' + UIT);
  await b.close(); srv.close(); process.exit(fouten ? 1 : 0);
});
