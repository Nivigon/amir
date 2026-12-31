// Proefrit voor de Mfezi als elite (MFE, notities/mfezi-elite.md): laadt Mfezi: Test 1 en rekent de afspraken met Tom na.
//   node tools/mfezi_elite_test.js [map voor de afdrukken] [--deel=gevecht,plas,ontwijk,worp,echt,vuur,beeld]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), args = process.argv.slice(2);
const shots = args.find(a => !a.startsWith('--')) || null, deel = ((args.find(a => a.startsWith('--deel=')) || '').slice(7) || '').split(',').filter(Boolean), wil = k => !deel.length || deel.includes(k);
let mis = 0; const zeg = (ok, t) => { if (!ok) mis++; console.log((ok ? 'goed  ' : 'FOUT  ') + t); };
const srv = http.createServer((q, r) => {
  fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])), (e, d) => { if (e){ r.writeHead(404); r.end(); return; }
    const t = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg' }[path.extname(q.url.split('?')[0])] || 'application/octet-stream';
    r.writeHead(200, { 'Content-Type': t }); r.end(d); });
}).listen(0, async () => {
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1920, height: 1080 } }); page.setDefaultTimeout(60000);
  const fouten = new Set();
  page.on('pageerror', e => fouten.add('fout: ' + e.message + ' ' + String(e.stack).split('\n')[1]));
  page.on('console', m => { if (m.type() === 'error' || /ontbreekt/.test(m.text())) fouten.add('console: ' + m.text()); });
  page.on('response', r => { if (r.status() >= 400) fouten.add(r.status() + ' ' + r.url()); });
  await page.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
  await page.waitForFunction(() => typeof setLevel === 'function' && typeof MFEZI_LEVELS !== 'undefined'); await page.waitForTimeout(500);
  await page.evaluate(() => { duoKeuze.wapen = 'speer'; setLevel(0, MFEZI_LEVELS); duoKeuzeDoor = true; beginPlay('normal'); });
  await page.waitForFunction(() => running && !laadWacht); await page.evaluate(() => { world = -1000; lives = 99; });
  await page.waitForFunction(() => reinieren.length && mfeData && mfeImgs && !laadJsonOpen && Object.keys(mfeData.anims).every(k => Array.isArray(mfeImgs[k]) && mfeImgs[k].length === mfeData.anims[k].n));
  await page.evaluate(() => {
    window.M = () => reinieren.find(s => s.br === 'mfezi'); window.eerste = M();
    window.tik = (n = 1) => { for (let i = 0; i < n; i++){ running = true; for (const k of ['invuln', 'knock']) k === 'invuln' ? invuln = Math.max(0, invuln - 1 / 60) : knock = 0; const s = M(); if (!s) break; updateBri(s, 1 / 60, reiPl, reiCl); if (s.st === 'weg') reinieren.splice(reinieren.indexOf(s), 1); } running = false; };
    window.tot = (f, max = 20) => { let t = 0; while (!f() && t < max){ tik(); t += 1 / 60; } return +t.toFixed(2); };
    window.sla = () => { const s = M(); s.inv = 0; const h = s.hp; briRaak(s, 'steek'); return +(h - s.hp).toFixed(2); };
    window.nieuw = (waar = -1250) => { reinieren.length = 0; mfeLeeg(); world = waar; ph = terrainH(waar); lives = 99; invuln = 0; won = dead = false; const s = makeMfeziElite(-2050, -1); s.base = 0; reinieren.push(s); return s; };
    running = false;
  });
  if (wil('gevecht')){
    const r = await page.evaluate(() => { const uit = { fasen: [], duos: [], plek: [] }, A = reinaA(); let s = nieuw(); invuln = 1e9;
      uit.voorRaak = s.st; uit.potTijd = tot(() => s.st === 'vecht'); uit.aanval = tot(() => mfeDrup.some(d => d.groot)); let n = 0;
      for (let o = 1; o <= 3; o++){ uit.duos.push(s.duo && s.duo.join('+'));
        const raak = [sla(), sla(), s.hp - s.grens]; if (o < 3){ sla(); uit.fasen.push([o, ...raak, s.doe, s.st, s.hp]); const gx = s.x; uit.plek.push([tot(() => s.doe === 'op'), Math.abs((s.gatX - world) / A).toFixed(1), Math.abs((s.gatX - gx) / A).toFixed(1)]); uit.plek.push([tot(() => s.doe === 'jaag'), Math.abs((s.x - world) / A).toFixed(1)]); tot(() => s.duo && s.nr === 1 && s.los); }
        else { sla(); uit.eind = [s.doe, s.hp]; uit.weg = tot(() => !M()); uit.won = won; } }
      return uit; });
    console.log('      ', JSON.stringify(r));
    zeg(r.voorRaak === 'vlucht' && r.potTijd < 4, 'in de kruik is ze niet te raken, na ' + r.potTijd + ' s wel');
    zeg(r.fasen.every(f => f[1] === 1 && f[4] === 'duik' && f[5] === 'vlucht') && r.fasen[0][6] === 6 && r.fasen[1][6] === 3, 'na drie treffers vlucht ze de grond in, twee keer');
    zeg(r.eind[0] === 'sis' && r.eind[1] === 0 && r.won, 'de negende treffer: ze sist, verdwijnt en het level is gehaald');
  }
  if (wil('plas')){
    const r = await page.evaluate(() => { const uit = {}, A = reinaA(); MFE.zet.pauze = 1; const s = nieuw(); invuln = 1e9; s.vrij = false;
      let n = 0, duos = new Set(), snel = new Set(), max = 0; const p0 = mfeSpuug; for (let i = 0; i < 60 * 45; i++){ const voor = s.doe; tik(); if (s.doe === 'spuw' && voor !== 'spuw'){ n++; duos.add(s.duo.join('+')); } max = Math.max(max, mfePlas.filter(p => p.t < MFE.zet.plasT - MFE.plas.weg).length); }
      uit.spuwt = n; uit.duos = [...duos]; uit.max = max;
      mfeLeeg(); mfePlasLeg(world, 0); s.doe = 'niets'; invuln = 0; lives = 99; tik(10); uit.vroeg = 99 - lives; tik(20); uit.half = 99 - lives; ph = 0.8 * CHAR_H; invuln = 0; tik(5); uit.sprong = 99 - lives - uit.half; ph = 0; invuln = 0; tik(3); uit.weer = 99 - lives; tik(Math.ceil(MFE.zet.plasT * 60)); invuln = 0; const l = lives; tik(20); uit.droog = l - lives; return uit; });
    console.log('      ', JSON.stringify(r));
    zeg(r.duos.length === 4 && r.spuwt >= 6, 'ze spuwt telkens twee keer, in vier combinaties (' + r.spuwt + ' keer in 45 s)'); zeg(r.max <= 3 && r.max >= 2, 'hooguit drie plassen tegelijk');
    zeg(r.vroeg === 0 && r.half === 0.5 && r.weer === 1, 'een plas kost een half leven, niet meteen als hij valt'); zeg(r.sprong === 0 && r.droog === 0, 'eroverheen springen kan, en opgedroogd bijt hij niet');
  }
  if (wil('ontwijk')){
    const r = await page.evaluate(() => { const uit = {}, A = reinaA(); for (const soort of ['laag', 'hoog']) for (const [naam, ver] of [['dichtbij', 1.5], ['ver', 3]]) for (const wat of ['staan', 'spring', 'weg']){
        const s = nieuw(); s.st = 'vecht'; s.doe = 'spuw'; s.x = world - ver * A; s.face = 1; s.duo = [soort, soort === 'laag' ? 'hoog' : 'laag']; s.nr = 0; s.gezien = true; mfeZet(s, soort); invuln = 0; let t = 0, l = lives;
        tot(() => mfeDrup.some(d => d.groot)); s.doe = 'niets'; const w = world; while (mfeDrup.some(d => d.groot) && t < 3){ if (wat === 'spring') ph = CHAR_H * Math.max(0, 1.05 * Math.sin(Math.PI * Math.min(1, t / 0.7))); if (wat === 'weg') world += 1.2 * A / 60; tik(); t += 1 / 60; } uit[soort + ' ' + naam + ' ' + wat] = [l - lives, +t.toFixed(2)]; ph = 0; } return uit; });
    console.log('      ', JSON.stringify(r));
    zeg(Object.keys(r).filter(k => /staan/.test(k)).every(k => r[k][0] === 1), 'wie blijft staan wordt geraakt (een leven)'); zeg(r['laag ver spring'][0] === 0, 'over het lage gif spring je heen'); zeg(r['hoog ver weg'][0] === 0 && r['hoog dichtbij weg'][0] === 0, 'voor het hoge gif loop je weg');
  }
  if (wil('worp')){                                   // de vaste worp van het spel, van verschillende afstanden
    const r = await page.evaluate(() => { const A = reinaA(), s = nieuw(), uit = []; s.st = 'vecht'; s.doe = 'rust'; s.anim = 'sta'; s.fr = 0; s.face = 1; const L = mfeLijf(s, nowScale()); uit.push(['vak in Amir', +(L.half * 2 / A).toFixed(2), +(L.h / A).toFixed(2), +(L.dx / A).toFixed(2)]); return uit; });
    console.log('      ', JSON.stringify(r)); zeg(r[0][1] > 0.4 && r[0][2] > 0.85, 'haar raakvlak is hoog genoeg voor een worp van ver');
  }
  if (wil('echt')){                                   // met de echte toetsen in de echte lus: raken een steek en een worp van ver haar
    for (const [wat, ver] of [['steek', 1.0], ['worp', 2.2], ['worp', 3.4], ['worp', 4.6]]){
      await page.evaluate(v => { const s = nieuw(); s.st = 'vecht'; s.doe = 'niets'; s.gezien = true; mfeZet(s, 'sta'); s.x = world - v * reinaA(); s.face = 1; facing = -1; invuln = 1e9; jav = null; spear = spearFound = true; thr = null; atkFrame = -1; window.baan = []; running = true; window.klokje = setInterval(() => { if (jav && jav.state === 'vlucht') baan.push([+(Math.abs(jav.x - s.x) / reinaA()).toFixed(1), +(jav.h / CHAR_H).toFixed(2)]); }, 15); }, ver);
      await page.waitForFunction(() => onGround && atkFrame < 0 && canThrow()); await page.waitForTimeout(150); const t0 = await page.evaluate(() => thrPressT); await page.keyboard.down('f'); if (wat === 'steek') await page.waitForTimeout(30); else await page.waitForFunction(t => thrPressT !== t && bavKlok - thrPressT > THR_TAP * 1000 + 40, t0);   // op speltijd: korter is een steek, langer een boog
      await page.keyboard.up('f'); await page.waitForFunction(() => M().hp < M().maxHp || jav && jav.state !== 'vlucht', null, { timeout: 4000 }).catch(() => {});
      const r = await page.evaluate(() => { const s = M(), h = s ? s.maxHp - s.hp : -1; running = false; clearInterval(klokje); return [h, JSON.stringify(baan.slice(-4)), facing, spear, jav && jav.state]; }); zeg(r[0] > 0, wat + ' op ' + ver + ' Amir raakt haar (' + r.join(' ') + ')');
    }
  }
  if (wil('vuur')){                                   // Torch, in de echte lus: een spuw en de backjump verbranden het gif in de lucht, en dan valt er geen plas
    await page.evaluate(() => { duoKeuze.wapen = 'vuur'; setLevel(0, MFEZI_LEVELS); duoKeuzeDoor = true; beginPlay('normal'); }); await page.waitForFunction(() => running && !laadWacht && !laadJsonOpen);
    await page.waitForTimeout(1500);                  // de bescherming van het begin voorbij
    for (const [wat, soort] of [['niets', 'laag'], ['niets', 'hoog'], ['spuw', 'laag'], ['spuw', 'hoog'], ['backjump', 'laag'], ['backjump', 'hoog']]){
      await page.evaluate(() => { const s = nieuw(); s.st = 'vlucht'; s.doe = 'niets'; s.gezien = true; mfeZet(s, 'sta'); s.duo = ['laag', 'hoog']; s.nr = 0; s.x = world - 2.6 * reinaA(); s.face = 1; facing = -1; jump = null; pvh = 0; hurt = 0; vsTerug = vsBlast = vsLaad = null; vsLading = 4; running = true; });
      await page.waitForTimeout(100); if (wat === 'backjump'){ await page.keyboard.press('ArrowUp', { delay: 60 }); await page.waitForFunction(() => !onGround && ph > 0.25 * CHAR_H); }
      await page.evaluate(([wat, soort]) => { invuln = 0; window.l0 = lives; if (soort === 'laag' && wat === 'spuw') vsPuntBlast({ groot: true }); mfeSpuug(M(), soort); }, [wat, soort]);
      if (wat === 'backjump' && soort === 'laag' || wat !== 'niets' && soort === 'hoog'){ if (soort === 'hoog') await page.waitForFunction(() => { const d = mfeDrup.find(d => d.groot); return !d || d.vh < 0 && Math.abs(d.x - playerX()) < 1.5 * reinaA() && d.h < 1.45; }); await page.evaluate(w => w === 'spuw' ? vsPuntBlast({ groot: true }) : vsBackjump(), wat); }
      await page.waitForFunction(() => !mfeDrup.some(d => d.groot), null, { timeout: 5000 }).catch(() => {}); await page.waitForTimeout(150);
      const r = await page.evaluate(() => { const q = [l0 - lives, mfePlas.length, mfeDrup.length]; running = false; return q; });
      zeg(wat === 'niets' ? r[0] > 0 || r[1] > 0 : !r[0] && !r[1] && !r[2], (wat === 'niets' ? 'zonder vuur is het gif raak of een plas' : wat + ' verbrandt het gif (' + soort + '): geen schade, geen plas') + ' (' + r.join(' ') + ')');
    }
  }
  if (shots && wil('beeld')){
    fs.mkdirSync(shots, { recursive: true });
    const foto = async (n, f) => { await page.evaluate(f); await page.evaluate(() => { running = true; const u = updateReinieren; window._u = u; updateReinieren = () => {}; }); await page.waitForTimeout(250); await page.screenshot({ path: path.join(shots, n + '.jpg'), type: 'jpeg', quality: 80 }); await page.evaluate(() => { updateReinieren = window._u; running = false; }); };
    await foto('0_kruik', () => { nieuw(-1250); }); await foto('1_dreig', () => { invuln = 1e9; tot(() => M().fr >= 21); }); await foto('2_eruit', () => tot(() => M().fr >= 33)); await foto('3_jaag', () => tot(() => M().doe === 'jaag' && M().klok > 0.2));
    await foto('4_spuwt', () => tot(() => mfeDrup.some(d => d.groot && d.t > 0.1))); await foto('5_plas', () => { tot(() => mfePlas.length > 1); tik(40); }); await foto('6_duik', () => { M().doe = 'rust'; sla(); sla(); sla(); tot(() => M().fr >= 10); });
    await foto('7_bol', () => tot(() => M().doe === 'bol' && M().klok > 0.4)); await foto('8_op', () => tot(() => M().doe === 'op' && M().fr > 8)); await foto('9_kruipt', () => tot(() => M().doe === 'op' && M().fr > 24));
  }
  zeg(!fouten.size, 'geen fouten in de console of 404' + (fouten.size ? ': ' + [...fouten].slice(0, 5).join(' | ') : ''));
  await browser.close(); srv.close(); console.log(mis ? mis + ' FOUT' : 'alles goed'); process.exit(mis ? 1 : 0);
});
