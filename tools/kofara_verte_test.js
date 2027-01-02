#!/usr/bin/env node
// Lege stukken in de achtergrond van Kofara (VHA): een effen vlak nevel dat je tussen de verte en de huizen ervoor ziet, zoals de blauwe
// balk onder de moskee (Tom, 1-1-2027). De test kleurt dat vlak fel paars, zet Amir op de hele straat op elke hoogte waar hij kan komen
// (straat, galerij, dak, en een sprong vanaf elk) en telt wat er van te zien is. Exitcode 1 bij een gat.
//
//   node tools/kofara_verte_test.js                        groot Kofara (dye), 1536x702
//   node tools/kofara_verte_test.js --kaart toren          klein Kofara
//   node tools/kofara_verte_test.js --stad24               Stad 24, met de hof erbij
//   node tools/kofara_verte_test.js --scherm 1280x800 --stap 120 --foto <map>
//   node tools/kofara_verte_test.js --vlak straat          het vlak op de grond tussen de huizen; --vlak stad --kaart ishmul voor een andere stad (alleen om te kijken)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i < 0 ? d : process.argv[i + 1]; };
const ROOT = path.resolve(__dirname, '..'), [B, H] = arg('--scherm', '1536x702').split('x').map(Number), stap = +arg('--stap', 120), foto = arg('--foto', '');
if (foto) fs.mkdirSync(foto, { recursive: true });
const T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
const PAARS = "'rgb(255,0,255)'", VLAKKEN = {                     // welk vlak fel paars wordt: [wat er staat, wat ervoor in de plaats komt]
  verte: ['kl([198, 210, 230], 0), kl([205, 178, 150], 1)', PAARS + ', ' + PAARS],        // onder de verte, in vhAchter
  straat: ['kl([208, 192, 176], 0.4), kl([190, 158, 128], 1)', PAARS + ', ' + PAARS],      // de grond tussen de voorste huizen, in vhAchter
  stad: ['ctx.fillStyle = neveltekst;\n  const nevelL', 'ctx.fillStyle = ' + PAARS + ';\n  const nevelL'] };   // de andere steden (stadAchterTeken)
const [VLAK, NIEUW] = VLAKKEN[arg('--vlak', 'verte')];
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e){ r.writeHead(404); return r.end(); }
    if (p.endsWith('index.html')){ d = d.toString(); if (d.split(VLAK).length !== 2){ console.log('FOUT  het vlak staat niet meer zo in index.html'); process.exit(1); } d = d.replace(VLAK, NIEUW); }
    r.writeHead(200, { 'Content-Type': T[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); }).listen(0, '127.0.0.1', async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: B, height: H } }); let fout = 0;
  p.on('pageerror', e => { fout++; console.log('FOUT  ' + e.message); });
  await p.route(u => !u.href.startsWith('http://127.0.0.1'), r => r.abort());   // nooit een regel naar de echte testlog
  await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html', { timeout: 120000 });
  await p.waitForFunction(() => typeof mpSoloOpen === 'function' && typeof STAD_LEVELS !== 'undefined', null, { timeout: 120000 }); await p.waitForTimeout(1500);
  const s24 = process.argv.includes('--stad24');
  if (s24) await p.evaluate(() => { setLevel(STAD_LEVELS.indexOf(STAD_24), STAD_LEVELS); beginPlay('medium'); });
  else { await p.evaluate(() => mpSoloOpen()); await p.waitForTimeout(500);
    await p.evaluate(k => { mpWijzig(() => { pvp.inst.modus = 'coop'; pvp.inst.kaart = k; }); mpStart(); }, arg('--kaart', 'dye')); }
  await p.waitForFunction(() => running && !laadWacht, null, { timeout: 120000 }); await p.waitForTimeout(1500);
  const r = await p.evaluate(async ([s24, stap]) => {
    if (pvp && pvp.coop){ pvp.coop.fase = 'wacht'; pvp.coop.klok = 1e9; }
    level.lagen = 'stad_dag'; let plek = null; const beeld = () => new Promise(o => requestAnimationFrame(o));
    setInterval(() => { lives = 3; level.lagen = 'stad_dag'; for (const q of MPC_LIJSTEN) q.l().length = 0; if (plek){ [world, ph] = plek; camFloor = ph; pvh = 0; onGround = true; jump = null; vhCamZet = true; } }, 4);
    const van = s24 ? vhX(-21) : endWall() + 60, tot = s24 ? vhX(22.5) : cliffAt().wall - 60, uit = [], lo = Math.min(van, tot), hi = Math.max(van, tot);
    let n = 0;
    for (const h of [0, 250, 401, 600, 730, 771, 950, 1100]) for (let x = lo; x <= hi; x += stap){
      plek = [x, h]; for (let i = 0; i < 4; i++) await beeld();
      const c = ctx.canvas, w = c.width, d = ctx.getImageData(0, 0, w, c.height).data; let t = 0, x0 = 1e9, x1 = 0, y0 = 1e9, y1 = 0;
      for (let i = 0; i < d.length; i += 4) if (d[i] > 190 && d[i + 1] < 70 && d[i + 2] > 190){ t++; const q = i / 4, px = q % w, py = q / w | 0; x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); }
      n++; if (t) uit.push({ x: Math.round(x), h, t, vak: [x0, y0, x1, y1], ver: !vhAan() ? null : +((vhA(x) + ((x0 + x1) / 2 - W / 2) / (CHAR_H * nowScale() * viewZoom()))).toFixed(2), cam: Math.round(camY) });
    }
    window.zetPlek = q => { plek = q; }; return { n, lo: Math.round(lo), hi: Math.round(hi), uit };
  }, [s24, stap]);
  for (const q of r.uit) console.log('FOUT  ' + JSON.stringify(q));
  if (foto) for (const q of [...r.uit].sort((a, b) => b.t - a.t).slice(0, 5)){ await p.evaluate(q => zetPlek(q), [q.x, q.h]); await p.waitForTimeout(300); await p.screenshot({ path: path.join(foto, `gat_${q.x}_${q.h}.png`) }); }
  console.log(`${r.uit.length || fout ? 'FOUT ' : 'OK   '} ${r.n} standen van ${r.lo} tot ${r.hi}, ${r.uit.length} met een gat`);
  await b.close(); srv.close(); process.exit(r.uit.length || fout ? 1 : 0);
});
