// De Verfhof (Stad 24, VERFHOF): loopt alles af en meet elk beeld of Amir op de looplijn staat: de straat, beide trappen op en af
// (lopen, rennen, springen, kruipen, rollen, slaan), de hof, van de brug springen en een ander venster. Daarna worpen: waar komt de
// speer neer, en is hij weer op te pakken? Fouten in de console en 404's tellen mee. Zie notities/verfhof.md.
//
//   node tools/verfhof_test.js                alles (ruim een minuut)
//   node tools/verfhof_test.js lopen          alleen het lopen, of: speer, luifel, foto
//   node tools/verfhof_test.js foto <map>     schermbeelden van 1920x1080 bij dag, avond en nacht in <map>
const fs = require('fs'), path = require('path'), http = require('http'), { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..'), deel = process.argv[2] || 'alles', map = process.argv[3] || '.';
const T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
let mis = 0;
const zeg = (ok, naam, uit) => { if (!ok) mis++; console.log((ok ? 'OK    ' : 'FOUT  ') + naam + (uit ? '  ' + JSON.stringify(uit) : '')); };
async function start(w, h){
  const s = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
    if (!p.startsWith(ROOT)){ r.writeHead(403); return r.end(); }
    fs.readFile(p, (e, d) => { if (e){ r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
  await new Promise(o => s.listen(0, '127.0.0.1', o));
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: w, height: h } }), fout = [], eigen = 'http://127.0.0.1:' + s.address().port;
  p.on('pageerror', e => fout.push(e.message));
  p.on('response', r => { if (r.status() >= 400 && r.url().startsWith(eigen)) fout.push(r.status() + ' ' + r.url().slice(eigen.length)); });
  await p.goto(eigen + '/index.html');
  await p.waitForFunction(() => typeof setLevel === 'function' && typeof STAD_LEVELS !== 'undefined', null, { timeout: 120000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => { setLevel(STAD_LEVELS.indexOf(STAD_24), STAD_LEVELS); beginPlay('medium'); });
  await p.waitForFunction(() => running && !laadWacht && vhStartLv === level, null, { timeout: 90000 }); await p.waitForTimeout(600);
  return { p, K: p.keyboard, fout, stop: async () => { zeg(!fout.length, 'geen fouten of 404', fout.slice(0, 5)); await b.close(); s.close(); },
    // op plek a (Amir vanaf links), op de brug of op de grond eronder (trap, hof)
    zet: (a, op, kijk) => p.evaluate(([a, op, kijk]) => { world = vhX(a); ph = op === 'brug' ? vhStraatH() : op === 'luifel' ? vhLuifel(nowScale()).topH : vhGrond(world); vhNeer = op !== 'brug'; vhVg = null; camFloor = ph;
      onGround = true; pvh = 0; jump = null; camEase = null; camVast = true; vhCamZet = true; if (kijk) facing = kijk; }, [a, op, kijk]) };
}
async function lopen(){
  const g = await start(800, 450), { p, K } = g;
  await p.evaluate(() => { window.L = []; const f = () => { L.push({ a: vhA(world), ph, g: vhGrond(world), og: onGround, cam: camY, t: performance.now() }); requestAnimationFrame(f); }; f(); });
  const gang = async (naam, doe, klaar, eind) => {
    await p.evaluate(() => { L.length = 0; }); await doe();
    let bereikt = true;
    if (klaar) await p.waitForFunction(klaar, null, { timeout: 9000, polling: 40 }).catch(() => { bereikt = false; });
    for (const k of ['ArrowLeft', 'ArrowRight', 'ArrowDown', 'Shift']) await K.up(k);
    await p.waitForTimeout(450);
    const r = await p.evaluate(() => {
      const S = vhStraatH(); let af = 0, sprong = 0, cam = 0;
      for (let i = 1; i < L.length; i++){ const b = L[i - 1], c = L[i];
        if (c.og) af = Math.max(af, Math.min(Math.abs(c.ph - c.g), Math.abs(c.ph - S)));                  // zweeft hij, of zakt hij erin
        if (c.og && b.og) sprong = Math.max(sprong, Math.abs(c.ph - b.ph) - Math.abs(c.g - b.g));          // een schok in de hoogte
        cam = Math.max(cam, Math.abs(c.cam - b.cam) / Math.max(8, c.t - b.t) * 16.7); }
      return { af: +af.toFixed(1), sprong: +sprong.toFixed(1), cam: +cam.toFixed(1), a: +vhA(world).toFixed(2), ph: +ph.toFixed(1), beelden: L.length }; });
    zeg(bereikt && r.af < 2 && r.sprong < 3 && r.cam < 20 && (eind !== 'straat' || Math.abs(r.ph - 486.4) < 2) && (eind !== 'hof' || r.ph < 5), naam, r);
  };
  await gang('straat: doorlopen blijft op straat', () => K.down('ArrowLeft'), () => vhA(world) < 15.8, 'straat');
  await g.zet(17.7, 'brug'); await gang('tik omlaag: rechter trap af', async () => { await K.press('ArrowDown', { delay: 60 }); await K.down('ArrowLeft'); }, () => vhA(world) < 13, 'hof');
  await gang('rechter trap op', () => K.down('ArrowRight'), () => vhA(world) > 18, 'straat');
  await g.zet(17.7, 'brug'); await gang('omlaag ingehouden: trap af', async () => { await K.down('ArrowDown'); await K.down('ArrowLeft'); }, () => vhA(world) < 14, 'hof');
  await gang('hof door en linker trap op, rennend', async () => { await K.down('Shift'); await K.down('ArrowLeft'); }, () => vhA(world) < 0.6, 'straat');
  await g.zet(6, 'brug'); await gang('twee keer omlaag: van de brug', async () => { await K.press('ArrowDown', { delay: 40 }); await p.waitForTimeout(80); await K.press('ArrowDown', { delay: 40 }); }, () => onGround && ph < 5, 'hof');
  await g.zet(0.7, 'brug'); await gang('linker trap af, rennend', async () => { await K.press('ArrowDown', { delay: 60 }); await K.down('Shift'); await K.down('ArrowRight'); }, () => vhA(world) > 5, 'hof');
  await g.zet(3, 'trap'); await gang('springen, trap op', async () => { await K.down('ArrowLeft'); await p.waitForTimeout(150); await K.press('ArrowUp', { delay: 60 }); }, () => vhA(world) < 0.8, 'straat');
  await g.zet(2, 'trap'); await gang('springen, trap af', async () => { await K.down('ArrowRight'); await p.waitForTimeout(100); await K.press('ArrowUp', { delay: 60 }); }, () => vhA(world) > 5, 'hof');
  await g.zet(2.8, 'trap'); await gang('kruipen op de trap', async () => { await K.down('ArrowDown'); await K.down('ArrowRight'); }, () => vhA(world) > 3.6);
  await g.zet(2.4, 'trap', 1); await gang('rollen, trap af', async () => { await K.press('v', { delay: 40 }); await p.waitForTimeout(1000); });
  await g.zet(3.4, 'trap', 1); await gang('steken op de trap', async () => { for (let i = 0; i < 3; i++){ await K.press('f', { delay: 40 }); await p.waitForTimeout(280); } });
  await g.zet(0, 'brug'); await gang('de linkerrand', () => K.down('ArrowLeft'), () => vhA(world) < -3.5, 'straat');
  await p.waitForTimeout(1500); const f0 = await p.evaluate(() => filterTraagTot); await p.waitForTimeout(2000);
  zeg(await p.evaluate(() => filterTraagTot) === f0, 'geen dure filters (slow in F9)');
  await g.zet(3, 'trap'); await p.setViewportSize({ width: 1280, height: 720 }); await p.waitForTimeout(700);
  const v = await p.evaluate(() => ({ a: +vhA(world).toFixed(2), af: +Math.abs(ph - vhGrond(world)).toFixed(1) }));
  zeg(v.a === 3 && v.af < 1, 'een ander venster: zelfde plek op de trap', v);
  await g.stop();
}
async function speer(){
  const g = await start(1000, 562), { p, K } = g;
  for (const [a, op, f] of [[3.9, 'trap', -1], [1.7, 'trap', 1], [9, 'brug', 1], [17.5, 'brug', 1], [6, 'hof', 1], [14.6, 'trap', 1], [7.6, 'hof', 1], [8.2, 'hof', 1], [10.7, 'luifel', -1]]){
    await p.evaluate(() => { jav = null; jav2 = null; javLost = 0; spear = true; spearFound = true; spearX = null; spearH = null; rugSperen.length = 0; });
    await g.zet(a, op, f); await p.waitForTimeout(300);
    await K.down('f'); await p.waitForTimeout(900); await K.up('f');
    await p.waitForFunction(() => jav && !['vlucht', 'val'].includes(jav.state), null, { timeout: 6000 }).catch(() => {}); await p.waitForTimeout(400);
    const r = await p.evaluate(() => jav ? { stand: jav.state, x: +vhA(jav.x).toFixed(2), h: Math.round(jav.h) } : null);
    if (!r){ zeg(false, 'worp vanaf ' + a + ' ' + op); continue; }
    await g.zet(Math.max(-3.4, Math.min(21.8, r.x - f * 0.8)), r.h > 400 ? 'brug' : 'trap'); await K.down(f > 0 ? 'ArrowRight' : 'ArrowLeft');
    await p.waitForFunction(([d, f]) => (vhA(world) - d) * f > -0.12, [r.x, f], { timeout: 4000 }).catch(() => {});
    await K.up('ArrowRight'); await K.up('ArrowLeft'); await p.waitForTimeout(200); await K.press('e', { delay: 50 }); await p.waitForTimeout(500);
    zeg(await p.evaluate(() => spear), 'worp vanaf ' + a + ' ' + op + ': op te halen', r);
  }
  await g.stop();
}
// de kist en de luifel midden in de hof: van de vloer op de kist, op de doek, en van de doek op de straat; en omlaag door de doek
async function luifel(){
  const g = await start(800, 450), { p, K } = g;
  const op = (h, ms) => p.waitForFunction(h => onGround && Math.abs(ph - h) < 3, h, { timeout: ms || 4000, polling: 15 }).then(() => true, () => false);
  const H = await p.evaluate(() => { const v = vhPlats(nowScale()); return { brug: v[0].topH, krat: v[1].topH, doek: v[2].topH, sprong: jumpV() * jumpV() / (2 * gravity()) }; });
  zeg(H.krat < H.sprong && H.doek - H.krat < H.sprong && H.brug - H.doek < H.sprong, 'elke trede is met een sprong te halen', H);
  await g.zet(8.6, 'hof', 1); await p.waitForTimeout(300);
  await K.down('ArrowRight'); await K.press('ArrowUp', { delay: 60 }); await p.waitForFunction(() => vhA(world) > 9.2, null, { polling: 15 }); await K.up('ArrowRight');
  zeg(await op(H.krat), 'van de vloer op de kist', await p.evaluate(() => ({ a: vhA(world), ph })));
  await p.waitForTimeout(350);
  await K.down('ArrowRight'); await K.press('ArrowUp', { delay: 60 }); await p.waitForFunction(() => vhA(world) > 10.45, null, { polling: 15, timeout: 4000 }).catch(() => {}); await K.up('ArrowRight');
  zeg(await op(H.doek), 'van de kist op de luifel', await p.evaluate(() => ({ a: vhA(world), ph })));
  await p.waitForTimeout(700);
  await K.press('ArrowUp', { delay: 60 });
  zeg(await op(H.brug), 'van de luifel op de straat', await p.evaluate(() => ({ a: vhA(world), ph })));
  await p.waitForTimeout(500);
  await K.press('ArrowDown', { delay: 40 }); await p.waitForTimeout(80); await K.press('ArrowDown', { delay: 40 });
  zeg(await op(H.doek), 'van de straat door de brug op de luifel', await p.evaluate(() => ({ a: vhA(world), ph })));
  await p.waitForTimeout(900);
  await K.press('ArrowDown', { delay: 40 }); await p.waitForTimeout(80); await K.press('ArrowDown', { delay: 40 });
  zeg(await op(0), 'omlaag door de luifel naar de vloer', await p.evaluate(() => ({ a: vhA(world), ph })));
  await g.zet(8.2, 'hof', 1);                        // lopen en rennen gaat er gewoon voorlangs
  await K.down('ArrowRight'); const langs = await p.waitForFunction(() => vhA(world) > 12, null, { timeout: 9000 }).then(() => true, () => false); await K.up('ArrowRight');
  zeg(langs && await p.evaluate(() => ph < 2), 'onder de luifel door lopen');
  await g.stop();
}
async function foto(){
  const g = await start(1920, 1080), { p } = g;
  for (const [i, licht] of ['dag', 'avond', 'nacht'].entries()) for (const [a, op, naam, kijk] of [[5.6, 'brug', 'straat', 1], [13.9, 'brug', 'tempel', -1], [2.9, 'trap', 'trap', 1], [8.4, 'hof', 'hof', 1], [10.7, 'luifel', 'luifel', 1]]){
    await p.evaluate(i => vhLichtZet(i), i); await g.zet(a, op, kijk); await p.waitForTimeout(900);
    await p.screenshot({ path: path.join(map, 'verfhof_' + licht + '_' + naam + '.png') });
  }
  await g.stop();
}
(async () => {
  await Promise.all([deel === 'alles' || deel === 'lopen' ? lopen() : 0, deel === 'alles' || deel === 'speer' ? speer() : 0, deel === 'alles' || deel === 'luifel' ? luifel() : 0, deel === 'foto' ? foto() : 0]);
  console.log(mis ? mis + ' fout' : 'alles in orde'); process.exit(mis ? 1 : 0);
})();
