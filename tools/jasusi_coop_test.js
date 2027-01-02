// De spion in Survival solo (JAS_COOP), op elke map met een vaste tijdstap: op elke tonplek duikt hij op de vloer van de ton op, sluipt hij
// erheen en sloopt hij hem; daarna komt hij bij een speler op een ander niveau en steekt. node tools/jasusi_coop_test.js [map] [uitmap]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), KAART = process.argv[2] || 'ishmul', UIT = process.argv[3];
if (UIT) fs.mkdirSync(UIT, { recursive: true });
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.css': 'text/css' };
let mis = 0; const meld = (ok, t) => { if (!ok) mis++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])), (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': TYPE[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(d); })).listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => meld(false, 'pagina: ' + e.message));
  try {
    await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
    await p.waitForFunction(() => typeof mpSoloOpen === 'function' && typeof JAS_COOP !== 'undefined'); await p.waitForTimeout(800);
    await p.evaluate(k => { mpSoloOpen(); pvp.inst.modus = 'coop'; pvp.inst.kaart = k; for (const q of MP_SOORTEN) pvp.inst.coop.vij[q.k] = q.k === 'jasusi' ? 'aan' : 'uit'; mpStart(); }, KAART);
    await p.waitForFunction(() => running && !laadWacht && pvp && pvp.coop && pvp.coop.ronde >= 1 && ['sluip', 'friemel', 'ren', 'idle'].every(k => jasBank[k] && jasBank[k].every(q => !q || imgReady(q))), null, { timeout: 100000 });
    const r = await p.evaluate(() => {
      cancelAnimationFrame(lusId); window.requestAnimationFrame = () => 1; window.__k = performance.now(); performance.now = () => window.__k; last = window.__k; godMode = true;
      window.__di = ctx.drawImage; ctx.drawImage = () => {};      // zonder plaatjes tekenen loopt de proef veel sneller
      window.__zet = mpcSpawn; mpcSpawn = () => {};              // alleen de proef zet iemand neer
      window.tik = () => { window.__k += 1000 / 30; if (window.__w){ world = __w.x; ph = __w.h; } lives = 99; pvp.coop.rij = [{ k: 'jasusi' }]; pvp.coop.volgT = pvp.coop.tussenT = 99; for (const t of tonnen) if (t !== window.__t) t.weg = true; if (jasusis.length > 1) jasusis.splice(1); loop(window.__k); };
      const A = CHAR_H * nowScale(), rij = [], L = endWall() + 300, R = cliffAt().wall - 300;
      for (const d of mpcTonPlekken()){
        jasusis.length = 0; for (const t of tonnen) t.weg = true; const t = window.__t = mpcTonZet({ id: ++pvp.coop.tonId, ...d }); const x = Math.abs(t.x - L) > Math.abs(t.x - R) ? L : R; window.__w = { x, h: vloerBij(x, 0) };
        __zet({ k: 'jasusi' }); const s = jasusis[0], v0 = s && Math.abs(s.x - t.x) / A; let n = 0, sabo = null; for (; n < (d.dak === 264 ? 5 : 330) && !t.weg && s && jasLeeft(s); n++){ tik(); if (sabo == null && s.state === 'sabo') sabo = n; }
        rij.push([d.x != null ? d.x : 'kraam', d.dak || 0, v0 && +v0.toFixed(1), sabo && +(sabo / 30).toFixed(1), t.weg ? +(n / 30).toFixed(1) : s ? s.state + ' ' + Math.round(s.base) + ' s' + Math.round(s.x) + ' speler ' + Math.round(world) + ' wil ' + __w.x + ' R ' + R + ' L ' + L : 'geen']);
      }
      window.__t = null; return rij; });
    console.log(r.map(q => q.join(' ')).join(' | '));
    const goed = r.filter(q => typeof q[4] === 'number' && q[3] != null);
    meld(goed.length === r.filter(q => q[1] !== 264).length, goed.length + ' van de ' + r.length + ' tonnen gesloopt (een ton op een kraam slaat hij over)');
    const boven = await p.evaluate(() => { const l = []; for (const d of mpcTonPlekken().filter(d => d.dak && d.dak !== 264)){ const o = tonOp(d); window.__w = { x: o.x, h: vloerBij(o.x, o.vloer.h + 60) };
      const s = jasusis[0] || (__zet({ k: 'jasusi' }), jasusis[0]); const S = o.vloer; jasusis.length = 0; const j = makeJasusi(cliffAt().wall - 900, -1, false); Object.assign(j, { base: vloerBij(cliffAt().wall - 900, 0), duikt: true }); jasusis.push(j);
      let op = null, st = null; for (let n = 0; n < 420 && st == null; n++){ tik(); if (op == null && Math.abs(j.base - __w.h) < 30 && j.state !== 'duik') op = +(n / 30).toFixed(1); if (op != null && j.state === 'aanval') st = +(n / 30).toFixed(1); } l.push([d.x, d.dak, op, st]); } return l; });
    console.log(boven.map(q => q.join(' ')).join(' | ')); meld(boven.every(q => q[2] != null && q[3] != null), 'staat de speler boven (niet op een kraam, daar is geen plek), dan duikt hij daar op en steekt hij');
    // in beeld gooit hij zijn doek af (jasCoopOp), buiten beeld niet
    await p.waitForFunction(() => ['doek', 'doekweg', 'onthul'].every(k => jasBank[k] && jasBank[k].every(q => !q || imgReady(q))), null, { timeout: 30000 });
    const doek = await p.evaluate(() => { const x = (endWall() + cliffAt().wall) / 2; window.__w = { x, h: vloerBij(x, 0) }; world = x; ph = __w.h; jasusis.length = 0; const J = d => { const s = makeJasusi(x + d, 1, false); s.base = __w.h; jasCoopOp(s); return s; };
      const ver = J(W / viewZoom() * 1.2).state, s = J(-CHAR_H * nowScale() * 3), begin = [s.state, s.set, jasRaakbaar(s)]; jasusis.push(s); let n = 0, los = null; for (; n < 120 && s.state === 'onthul'; n++){ tik(); if (los == null && s.doekT != null) los = +(n / 30).toFixed(1); } return { ver, begin, los, klaar: +(n / 30).toFixed(1) }; });
    meld(doek.ver === 'idle' && doek.begin.join() === 'onthul,doek,false' && doek.los > 0.9 && doek.klaar < 3, 'duikt hij in beeld op, dan gooit hij zijn doek af; buiten beeld niet ' + JSON.stringify(doek));
    await p.evaluate(() => { ctx.drawImage = __di; tik(); });
    if (UIT) await p.screenshot({ path: path.join(UIT, KAART + '.png') });
  } catch (e){ meld(false, e.message); }
  await b.close(); srv.close(); console.log(mis ? mis + ' FOUT' : 'alles OK'); process.exit(mis ? 1 : 0);
});
