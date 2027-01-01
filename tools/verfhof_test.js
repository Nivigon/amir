// The Dye Court (Stad 24, VERFHOF): loopt alles af en meet elk beeld of Amir op de looplijn staat: de straat, beide trappen op en af
// (lopen, rennen, springen, kruipen, rollen, slaan), de hof, van de brug springen, via het kistje en de luifel terug omhoog, de
// kamers van Duka en Bibi Shani, de kelder achter het luik, het volk dat rondloopt en een ander venster. Daarna worpen: waar komt de
// speer neer, en is hij weer op te pakken? Fouten in de console en 404's tellen mee. Zie notities/verfhof.md.
//
//   node tools/verfhof_test.js                alles (ruim een minuut)
//   node tools/verfhof_test.js lopen          alleen het lopen, of: links, luifel, kamers, kelder, speer, foto
//   node tools/verfhof_test.js foto <map>     schermbeelden van 1920x1080 bij dag, avond en nacht in <map>
const fs = require('fs'), path = require('path'), http = require('http'), { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..'), deel = process.argv[2] || 'alles', map = process.argv[3] || '.';
const T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
const HOF = -486.4;                                   // de vloer van de hof; de straat is 0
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
    zet: (a, op, kijk) => p.evaluate(([a, op, kijk]) => { world = vhX(a); ph = op === 'brug' ? vhStraatH() : vhGrond(world); vhNeer = op !== 'brug'; vhVg = null; camFloor = ph;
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
    zeg(bereikt && r.af < 2 && r.sprong < 3 && r.cam < 20 && (eind !== 'straat' || Math.abs(r.ph) < 2) && (eind !== 'hof' || r.ph < HOF + 5), naam, r);
  };
  await gang('straat: doorlopen blijft op straat', () => K.down('ArrowLeft'), () => vhA(world) < 15.8, 'straat');
  await g.zet(17.7, 'brug'); await gang('tik omlaag: rechter trap af', async () => { await K.press('ArrowDown', { delay: 60 }); await K.down('ArrowLeft'); }, () => vhA(world) < 13, 'hof');
  await gang('rechter trap op', () => K.down('ArrowRight'), () => vhA(world) > 18, 'straat');
  await g.zet(17.7, 'brug'); await gang('omlaag ingehouden: trap af', async () => { await K.down('ArrowDown'); await K.down('ArrowLeft'); }, () => vhA(world) < 14, 'hof');
  await gang('hof door en linker trap op, rennend', async () => { await K.down('Shift'); await K.down('ArrowLeft'); }, () => vhA(world) < 0.6, 'straat');
  // alleen bij de goot (VERFHOF.goot, x 6,1): ernaast blijft hij op straat, met twee tikken en met omlaag plus springen
  for (const a of [4.2, 5.55, 6.65, 9.2, 12.76, 14.6]){
    await g.zet(a, 'brug'); await p.waitForTimeout(250); await K.press('ArrowDown', { delay: 40 }); await p.waitForTimeout(80); await K.press('ArrowDown', { delay: 40 }); await p.waitForTimeout(700); const h1 = await p.evaluate(() => ph);
    await K.down('ArrowDown'); await p.waitForTimeout(80); await K.press('ArrowUp', { delay: 60 }); await K.up('ArrowDown'); await p.waitForTimeout(1300); const h2 = await p.evaluate(() => ph);
    zeg(Math.abs(h1) < 2 && Math.abs(h2) < 2, 'naast de goot (' + a + ') blijft hij op straat', { h1: Math.round(h1), h2: Math.round(h2) });
  }
  await g.zet(5.2, 'brug'); await p.waitForTimeout(700); const pijl = await p.evaluate(() => vhGootA); await g.zet(9, 'brug'); await p.waitForTimeout(700);
  zeg(pijl === 1 && await p.evaluate(() => vhGootA) === 0, 'de pijl boven de goot: alleen als hij in de buurt is');
  await g.zet(6.4, 'brug'); await gang('omlaag plus springen aan de rand van de goot: van de brug', async () => { await K.down('ArrowDown'); await p.waitForTimeout(80); await K.press('ArrowUp', { delay: 60 }); await K.up('ArrowDown'); }, () => onGround && ph < vhHofH() + 5, 'hof');
  await g.zet(6, 'brug'); await gang('twee keer omlaag in de goot: van de brug', async () => { await K.press('ArrowDown', { delay: 40 }); await p.waitForTimeout(80); await K.press('ArrowDown', { delay: 40 }); }, () => onGround && ph < vhHofH() + 5, 'hof');
  await g.zet(0.7, 'brug'); await gang('linker trap af, rennend', async () => { await K.press('ArrowDown', { delay: 60 }); await K.down('Shift'); await K.down('ArrowRight'); }, () => vhA(world) > 5, 'hof');
  await g.zet(3, 'trap'); await gang('springen, trap op', async () => { await K.down('ArrowLeft'); await p.waitForTimeout(150); await K.press('ArrowUp', { delay: 60 }); }, () => vhA(world) < 0.8, 'straat');
  // pas springen na een stuk lopen: vlak onder de straat haalt zijn sprong de straat nog, en dan staat hij weer boven
  await g.zet(2, 'trap'); await gang('springen, trap af', async () => { await K.down('ArrowRight'); await p.waitForTimeout(300); await K.press('ArrowUp', { delay: 60 }); }, () => vhA(world) > 5, 'hof');
  await g.zet(2.8, 'trap'); await gang('kruipen op de trap', async () => { await K.down('ArrowDown'); await K.down('ArrowRight'); }, () => vhA(world) > 3.6);
  await g.zet(2.4, 'trap', 1); await gang('rollen, trap af', async () => { await K.press('v', { delay: 40 }); await p.waitForTimeout(1000); });
  await g.zet(3.4, 'trap', 1); await gang('steken op de trap', async () => { for (let i = 0; i < 3; i++){ await K.press('f', { delay: 40 }); await p.waitForTimeout(280); } });
  await g.zet(0, 'brug'); await gang('links de hof uit, de straat van The Dye Yard in', () => K.down('ArrowLeft'), () => vhA(world) < -4.6, 'straat');
  await g.zet(20, 'brug'); await gang('de rechterrand, voorbij de stadspoort', () => K.down('ArrowRight'), () => vhA(world) > 22.9, 'straat');
  await p.waitForTimeout(1500); const f0 = await p.evaluate(() => filterTraagTot); await p.waitForTimeout(2000);
  zeg(await p.evaluate(() => filterTraagTot) === f0, 'geen dure filters (slow in F9)');
  await g.zet(3, 'trap'); await p.setViewportSize({ width: 1280, height: 720 }); await p.waitForTimeout(700);
  const v = await p.evaluate(() => ({ a: +vhA(world).toFixed(2), af: +Math.abs(ph - vhGrond(world)).toFixed(1) }));
  zeg(v.a === 3 && v.af < 1, 'een ander venster: zelfde plek op de trap', v);
  await g.stop();
}
// van de hof op het kistje, op de luifel en op de straat; ook met beelden van 50 ms (een traag toestel)
async function luifel(){
  const g = await start(800, 450), { p, K } = g;
  const op = f => p.waitForFunction(f, null, { timeout: 4000, polling: 16 }).then(() => true, () => false);
  const veert = () => stadDoekDip.vh && stadNu() - stadDoekDip.vh.t < 0.5;
  for (const traag of [0, 50]) for (const kant of traag ? ['kistje'] : ['kistje', 'blijven', 'gewoon']){
    await p.evaluate(ms => { if (ms && !window.rem){ window.rem = 1; const f = () => { const t = performance.now(); while (performance.now() - t < ms); requestAnimationFrame(f); }; f(); } }, traag);
    let kist = true, luif = true, poging = 0;
    if (kant === 'kistje') do {                      // met beelden van 50 ms komt een toets soms een beeld te laat: dan nog eens, zoals een speler
      await g.zet(8.3, 'hof', 1); await p.waitForTimeout(300);
      await K.down('ArrowRight'); await p.waitForTimeout(90); await K.press('ArrowUp', { delay: 60 });
      await op(() => vhA(world) > 9.05); await K.up('ArrowRight');
      kist = await op(() => onGround && ph > vhHofH() + 20 && ph < vhHofH() + 200); await p.waitForTimeout(250);
    } while (!kist && traag && ++poging < 3);
    if (kant === 'kistje'){
      await K.press('ArrowUp', { delay: 60 }); await K.down('ArrowRight'); const veer = op(veert); await op(() => vhA(world) > 10.5); await K.up('ArrowRight'); luif = await veer;   // kijken terwijl hij landt: de doek veert maar een halve seconde
    } else { await p.evaluate(() => { world = vhX(10.8); vhNeer = false; ph = -40; camDiep = ph; onGround = false; jump = { phase: 'air', t: 0 }; pvh = -200; }); if (kant === 'gewoon') await p.evaluate(() => { ph = vhLuifelPlat(nowScale()).topH + 6; pvh = -30; }); }
    if (kant !== 'kistje') luif = await op(veert);
    const rust = await op(() => onGround && !jump && Math.abs(ph - vhLuifelPlat(nowScale()).topH) < 3);
    await p.waitForTimeout(500);
    await K.press('ArrowUp', { delay: 60 });
    const boven = await op(() => onGround && Math.abs(ph) < 2);
    zeg(kist && luif && rust && boven, 'luifel, ' + kant + (traag ? ' (traag)' : ''), { kist, luif, rust, boven, ...(poging ? { poging: poging + 1 } : {}), ...await p.evaluate(() => ({ a: +vhA(world).toFixed(2), ph: Math.round(ph) })) });
    await K.up('ArrowRight');
  }
  await g.stop();
}
// de kamers achter de deuren: erin met E, Duka doet zijn mond open in plaats van zijn winkel, en er weer uit op dezelfde plek
async function kamers(){
  const g = await start(800, 450), { p, K } = g;
  const v0 = await p.evaluate(() => [drp, wd, kind].map(q => q && { a: vhA(q.x), h: q.h }));
  for (const [naam, a, op] of [['duka', 8.41, 'hof'], ['shani', 8.383, 'brug']]){
    await g.zet(a, op, -1); await p.waitForTimeout(400); await K.press('e', { delay: 60 });
    const erin = await p.waitForFunction(n => { const b = binnenBij(world); return b && b.kamer && (b.kamer.rechts || {}).hof === n && onGround; }, naam, { timeout: 6000 }).then(() => true, () => false); await p.waitForTimeout(700);
    let praat = true;
    if (naam === 'duka' && erin){ await p.evaluate(() => { world = binnenBij(world).winkel.x + 90; }); await p.waitForTimeout(300);
      praat = await p.evaluate(() => { const e = binnenEBij(); return !!e && e.soort === 'dukaPraat'; }); await K.press('e', { delay: 60 }); await p.waitForTimeout(300);
      praat = praat && await p.evaluate(() => { const el = document.getElementById('winkel'); return !(el && el.classList.contains('on')); }); }
    if (erin) await p.evaluate(() => { world = kivDeur(binnenBij(world)).x; }); await p.waitForTimeout(400); await K.press('e', { delay: 60 });
    const eruit = await p.waitForFunction(() => !binnenBij(world) && onGround, null, { timeout: 6000 }).then(() => true, () => false); await p.waitForTimeout(700);
    const r = await p.evaluate(() => ({ a: +vhA(world).toFixed(2), ph: Math.round(ph) }));
    zeg(erin && praat && eruit && Math.abs(r.a - a) < 0.3 && Math.abs(r.ph - (op === 'hof' ? HOF : 0)) < 3, 'kamer van ' + naam, { erin, praat, eruit, ...r });
  }
  await g.zet(6, 'brug'); await p.waitForTimeout(12000);
  const v1 = await p.evaluate(() => [drp, wd, kind].map(q => q && { a: vhA(q.x), h: q.h }));
  zeg(v1.every((q, i) => q && v0[i] && Math.abs(q.a - v0[i].a) > 0.1 && Math.abs(q.h - (i === 1 ? HOF : 0)) < 3), 'het volk loopt rond, elk op zijn eigen vloer', v1.map(q => q && [+q.a.toFixed(1), Math.round(q.h)]));
  await g.stop();
}
// links van de hof: de kopie van de straat van The Dye Yard, tot de rots in de savanne
async function links(){
  const g = await start(800, 450), { p, K } = g, op = (f, a, t = 6000) => p.waitForFunction(f, a, { timeout: t, polling: 30 }).then(() => true, () => false);
  const nu = () => p.evaluate(() => ({ a: +vhA(world).toFixed(2), ph: Math.round(ph) })), los = async () => { for (const k of ['ArrowLeft', 'ArrowRight', 'ArrowDown', 'Shift']) await K.up(k); };
  await p.evaluate(() => { window.L = []; const f = () => { L.push([vhA(world), ph, camY]); requestAnimationFrame(f); }; f(); });
  await g.zet(0.5, 'brug', -1); await K.down('Shift'); await K.down('ArrowLeft'); await op(() => vhA(world) < -21.1, null, 20000); await p.waitForTimeout(900); await los();
  const r0 = await p.evaluate(() => ({ a: +vhA(world).toFixed(2), ph: Math.round(ph), hoog: Math.max(...L.map(q => Math.abs(q[1]))), cam: Math.max(...L.slice(1).map((q, i) => Math.abs(q[2] - L[i][2]))) }));
  zeg(r0.a < -20.9 && r0.a > -21.4 && r0.hoog < 2 && r0.cam < 20, 'rennend tot aan de rots, op straat', r0);
  // de galerij: boven staan, van huis naar huis lopen, en de trap naar het dak
  const G = await p.evaluate(() => level.stad.gevels.map(q => { const m = stadGevelMaat(q, nowScale()); return [+vhA(m.left).toFixed(2), +vhA(m.right).toFixed(2)]; }));
  await p.evaluate(a => { world = vhX(a); ph = 470; onGround = false; jump = { phase: 'air', t: 0 }; pvh = 0; vhVg = null; }, G[2][0] + 1);
  zeg(await op(() => onGround && Math.abs(ph - 401) < 12), 'landen op de galerij', await nu());
  await K.down('ArrowRight'); const over = await op(a => vhA(world) > a, G[0][1] - 0.7, 9000); await los(); const r1 = await nu(); zeg(over && Math.abs(r1.ph - 401) < 12, 'over de galerij langs de drie huizen', r1);
  await p.waitForTimeout(400);
  const T = await p.evaluate(() => level.stad.trappen.map(t => { const m = stadTrapMaat(t, nowScale()); return { voet: +vhA(m.voetX).toFixed(2), ht: Math.round(m.ht) }; }));
  for (const i of [0, 1]){                           // met E de trap op, en boven weer naar beneden
    await p.evaluate(a => { world = vhX(a); ph = 401; onGround = true; pvh = 0; jump = null; }, T[i].voet); await p.waitForTimeout(400);
    await K.press('e', { delay: 60 }); const dak = await op(h => onGround && Math.abs(ph - h) < 12, T[i].ht, 5000); await op(() => !stadTrapFade); await p.waitForTimeout(150); const r = await nu();
    await K.press('e', { delay: 60 }); const neer = await op(() => onGround && Math.abs(ph - 401) < 12, null, 5000); await p.waitForTimeout(500);
    zeg(dak && neer, 'de trap naar het dak en terug, huis ' + [0, 2][i], { ...r, trap: T[i] });
  }
  // de kooien en een kraam: erop springen en blijven staan
  for (const [naam, a] of [['de lage kooi', -4.2], ['de hoge kooi', -3.4], ['een kraam', G[0][0] + 1.05]]){
    await p.evaluate(a => { world = vhX(a); ph = 330; vhNeer = false; onGround = false; jump = { phase: 'air', t: 0 }; pvh = 0; vhVg = null; }, a);
    const er = await op(() => onGround && ph > 40); await p.waitForTimeout(700); const r = await nu(); zeg(er && r.ph > 40 && Math.abs(r.a - a) < 0.2, 'staan op ' + naam, r);
  }
  await g.zet(-12, 'brug'); await p.waitForTimeout(1200);
  const f0 = await p.evaluate(() => filterTraagTot); await p.waitForTimeout(2000); zeg(await p.evaluate(() => filterTraagTot) === f0, 'links geen dure filters (slow in F9)');
  await g.stop();
}
// de kelder achter het luik (VKELDER): open duwen, erin, de trap af en op, de muren, een praatje, de speer en er weer uit
async function kelder(){
  const g = await start(1000, 562), { p, K } = g, op = (f, a, t = 6000) => p.waitForFunction(f, a, { timeout: t, polling: 30 }).then(() => true, () => false);
  const nu = () => p.evaluate(() => ({ a: +(vhkNu() ? vhkA(world) : vhA(world)).toFixed(2), ph: Math.round(ph) }));
  const e = async () => { await p.waitForTimeout(400); await K.press('e', { delay: 60 }); };
  const zak = await p.evaluate(() => { const n = {}; kivZakken.vhKelder = null; for (let i = 0; i < 8; i++){ vhkBegin(); const k = vhkWie.join('+') || 'niemand'; n[k] = (n[k] || 0) + 1; if (vhkLuik !== vhkWie.length > 0) n.fout = 1; } return n; });
  zeg(Object.keys(zak).length === 4 && Object.values(zak).every(v => v === 2), 'wie er is, uit de knikkerzak', zak);
  await p.evaluate(() => { while (vhkWie.length !== 2) vhkBegin(); vhkLuik = false; }); await g.zet(13.4, 'hof', 1); await e();
  zeg(await op(() => vhkLuik && !vhkNu(), null, 2000), 'E duwt het luik open');
  await e(); const erin = await op(() => vhkNu() && onGround); await op(() => !stadTrapFade); zeg(erin, 'E gaat naar binnen', await nu());
  await p.evaluate(() => { window.L = []; const f = () => { if (vhkNu()) L.push([onGround ? Math.abs(ph - vhkGrond(world)) : 0, camY]); requestAnimationFrame(f); }; f(); });
  await K.down('Shift'); await K.down('ArrowLeft'); await op(() => vhkA(world) < 1.7, null, 12000); await p.waitForTimeout(600); await K.up('ArrowLeft'); const l = await nu();
  await K.down('ArrowRight'); await op(() => vhkA(world) > 13.7, null, 12000); await p.waitForTimeout(600); await K.up('ArrowRight'); await K.up('Shift'); const r = await nu();
  const m = await p.evaluate(() => ({ af: +Math.max(...L.map(q => q[0])).toFixed(1), cam: +Math.max(...L.slice(1).map((q, i) => Math.abs(q[1] - L[i][1]))).toFixed(1) }));
  zeg(l.a > 1.3 && l.a < 1.8 && l.ph === 0 && r.a > 13.6 && r.a < 14.1 && r.ph > 200 && m.af < 2 && m.cam < 3, 'rennend de trap af, tot de muur en de trap weer op', { l, r, ...m });
  for (const [k, a] of [['jeradi', 5.4], ['kivuli', 9.5]]){
    await p.evaluate(a => { world = vhkX(a); ph = 0; vhVg = null; onGround = true; }, a); await e();
    zeg(await op(k => vhkZeg.t > 0 && vhkZeg.wie === k, k, 2000), 'een praatje met ' + k, await p.evaluate(() => vhkZeg.tekst));
  }
  for (const [a, f] of [[3.5, -1], [11.8, 1], [13.2, -1], [7, 1]]){
    await p.evaluate(([a, f]) => { jav = null; jav2 = null; javLost = 0; spear = true; spearFound = true; spearX = null; spearH = null; rugSperen.length = 0; world = vhkX(a); ph = vhkGrond(world); vhVg = null; onGround = true; facing = f; }, [a, f]); await p.waitForTimeout(300);
    await K.down('f'); await p.waitForTimeout(900); await K.up('f'); await op(() => jav && !['vlucht', 'val'].includes(jav.state)); await p.waitForTimeout(400);
    const w = await p.evaluate(() => jav ? { stand: jav.state, a: +vhkA(jav.x).toFixed(2), h: Math.round(jav.h) } : null); if (!w){ zeg(false, 'worp in de kelder vanaf ' + a); continue; }
    await p.evaluate(a => { world = vhkX(Math.max(1.6, Math.min(13.8, a))); ph = vhkGrond(world); vhVg = null; }, w.a); await e(); await p.waitForTimeout(500);
    zeg(w.a > 1.2 && w.a < 14.2 && await p.evaluate(() => spear), 'worp in de kelder vanaf ' + a + ': op te halen', w);
  }
  await p.waitForTimeout(800); const f0 = await p.evaluate(() => filterTraagTot); await p.waitForTimeout(2000); zeg(await p.evaluate(() => filterTraagTot) === f0, 'kelder: geen dure filters (slow in F9)');
  await p.evaluate(() => { world = vhkX(12.6); ph = vhkGrond(world); vhVg = null; }); const a0 = await nu(); await p.setViewportSize({ width: 1280, height: 720 }); await p.waitForTimeout(700); const a1 = await nu();
  zeg(Math.abs(a0.a - a1.a) < 0.02 && await p.evaluate(() => Math.abs(ph - vhkGrond(world)) < 1), 'kelder, een ander venster: zelfde plek', a1);
  await p.evaluate(() => { world = vhkX(13.6); ph = vhkGrond(world); vhVg = null; }); await e(); const uit = await op(() => !vhkNu() && onGround); await op(() => !stadTrapFade); const u = await nu();
  zeg(uit && Math.abs(u.a - 13.3) < 0.3 && Math.abs(u.ph - HOF) < 3, 'bovenaan de trap met E terug in de hof', u);
  await g.stop();
}
async function speer(){
  const g = await start(1000, 562), { p, K } = g;
  for (const [a, op, f] of [[3.9, 'trap', -1], [1.7, 'trap', 1], [9, 'brug', 1], [17.5, 'brug', 1], [6, 'hof', 1], [14.6, 'trap', 1], [-19, 'brug', -1], [-8, 'brug', 1]]){
    await p.evaluate(() => { jav = null; jav2 = null; javLost = 0; spear = true; spearFound = true; spearX = null; spearH = null; rugSperen.length = 0; });
    await g.zet(a, op, f); await p.waitForTimeout(300);
    await K.down('f'); await p.waitForTimeout(900); await K.up('f');
    await p.waitForFunction(() => jav && !['vlucht', 'val'].includes(jav.state), null, { timeout: 6000 }).catch(() => {}); await p.waitForTimeout(400);
    const r = await p.evaluate(() => jav ? { stand: jav.state, x: +vhA(jav.x).toFixed(2), h: Math.round(jav.h) } : null);
    if (!r){ zeg(false, 'worp vanaf ' + a + ' ' + op); continue; }
    await g.zet(Math.max(-21, Math.min(22.9, r.x - f * 0.8)), r.h > -80 ? 'brug' : 'trap'); await K.down(f > 0 ? 'ArrowRight' : 'ArrowLeft');
    await p.waitForFunction(([d, f]) => (vhA(world) - d) * f > -0.12, [r.x, f], { timeout: 4000 }).catch(() => {});
    await K.up('ArrowRight'); await K.up('ArrowLeft'); await p.waitForTimeout(200); await K.press('e', { delay: 50 }); await p.waitForTimeout(500);
    zeg(await p.evaluate(() => spear), 'worp vanaf ' + a + ' ' + op + ': op te halen', r);
  }
  await g.stop();
}
async function foto(){
  const g = await start(1920, 1080), { p } = g;
  for (const [i, licht] of ['dag', 'avond', 'nacht'].entries()) for (const [a, op, naam, kijk] of [[5.6, 'brug', 'straat', 1], [13.9, 'brug', 'tempel', -1], [2.9, 'trap', 'trap', 1], [8.4, 'hof', 'hof', 1]]){
    await p.evaluate(i => vhLichtZet(i), i); await g.zet(a, op, kijk); await p.waitForTimeout(900);
    await p.screenshot({ path: path.join(map, 'verfhof_' + licht + '_' + naam + '.png') });
  }
  for (const [i, licht] of ['dag', 'avond', 'nacht'].entries()) for (const [a, naam] of [[5.6, 'kelder_links'], [12.75, 'kelder_rechts']]){
    await p.evaluate(([i, a]) => { vhLichtZet(i); while (vhkWie.length !== 2) vhkBegin(); world = vhkX(a); ph = vhkGrond(world); vhVg = null; facing = -1; }, [i, a]); await p.waitForTimeout(900);
    await p.screenshot({ path: path.join(map, 'verfhof_' + licht + '_' + naam + '.png') });
  }
  await g.stop();
}
(async () => {
  await Promise.all([deel === 'alles' || deel === 'lopen' ? lopen() : 0, deel === 'alles' || deel === 'links' ? links() : 0, deel === 'alles' || deel === 'luifel' ? luifel() : 0, deel === 'alles' || deel === 'kamers' ? kamers() : 0, deel === 'alles' || deel === 'kelder' ? kelder() : 0, deel === 'alles' || deel === 'speer' ? speer() : 0, deel === 'foto' ? foto() : 0]);
  console.log(mis ? mis + ' fout' : 'alles in orde'); process.exit(mis ? 1 : 0);
})();
