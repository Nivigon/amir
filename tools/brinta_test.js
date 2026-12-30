// Proefrit voor Brinta (BRI, notities/brinta.md): laadt Brinta: Test 1 en rekent de afspraken van Tom na.
//   node tools/brinta_test.js [map voor de afdrukken] [--deel=uitval,slang,zak,vecht,beeld]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), args = process.argv.slice(2);
const shots = args.find(a => !a.startsWith('--')) || null, deel = ((args.find(a => a.startsWith('--deel=')) || '').slice(7) || '').split(',').filter(Boolean);
const wil = k => !deel.length || deel.includes(k);
let mis = 0; const zeg = (ok, t) => { if (!ok) mis++; console.log((ok ? 'goed  ' : 'FOUT  ') + t); };
const srv = http.createServer((q, r) => {
  fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])), (e, d) => { if (e){ r.writeHead(404); r.end(); return; }
    const t = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg' }[path.extname(q.url.split('?')[0])] || 'application/octet-stream';
    r.writeHead(200, { 'Content-Type': t }); r.end(d); });
}).listen(0, async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } }); page.setDefaultTimeout(90000);
  const fouten = new Set();
  page.on('pageerror', e => fouten.add('fout: ' + e.message + ' ' + String(e.stack).split('\n')[1]));
  page.on('console', m => { if (m.type() === 'error' || /ontbreekt/.test(m.text())) fouten.add('console: ' + m.text()); });
  page.on('response', r => { if (r.status() >= 400) fouten.add(r.status() + ' ' + r.url()); });
  await page.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
  await page.waitForFunction(() => typeof setLevel === 'function' && typeof BRINTA_LEVELS !== 'undefined'); await page.waitForTimeout(800);
  await page.evaluate(() => { duoKeuze.wapen = 'speer'; setLevel(0, BRINTA_LEVELS); duoKeuzeDoor = true; beginPlay('normal'); });
  await page.waitForFunction(() => running && !laadWacht); await page.waitForTimeout(300);
  await page.evaluate(() => { world = -1100; lives = 99; });
  await page.waitForFunction(() => reinieren.length && briData && briImgs && Object.values(briImgs).every(imgReady));
  await page.evaluate(() => {
    window.B = () => reinieren.find(s => s.br === 'baas');
    // zet haar stil op zoveel Amir, aan kant k; de slang weg, alles klaar voor een proef. dt loopt met de hand (vast 1/60 s)
    window.stel = (ver, k = 1) => { const s = B(); for (let i = reinieren.length - 1; i >= 0; i--) if (reinieren[i] !== s) reinieren.splice(i, 1);
      Object.assign(s, { x: world + k * ver * reinaA(), face: -k, hp: 99, maxHp: 99, inv: 0, gezien: true, wacht: 0, wankT: 0, bukRust: 0, duwV: 0, zak: 'riem', zakT: 0, zakVol: false, slang: null, slagT: -9, klok: 0, vrij: false, _pauzeZak: null, _hangZak: null }); briZet(s, 'stil');
      lives = 99; invuln = hurt = knock = 0; briTraagT = 0; return s; };
    window.tik = (n = 1) => { running = true; for (let i = 0; i < n; i++){ for (let j = reinieren.length - 1; j >= 0; j--){ updateBri(reinieren[j], 1 / 60, reiPl, reiCl); if (reinieren[j].st === 'weg') reinieren.splice(j, 1); } if (briTraagT > 0) briTraagT -= 1 / 60; } running = false; };
    running = false;     // de echte lus staat stil: wij rekenen zelf
  });
  if (wil('uitval')){
    const r = await page.evaluate(() => { const uit = {}, A = reinaA();
      for (const [naam, ver, duik, hoog] of [['staan', 1.9, 1, 0], ['buk', 1.9, 0.68, 0], ['spring', 1.9, 1, 0.8], ['ver', 2.6, 1, 0], ['dichtbij', 1.0, 1, 0]]){
        const s = stel(ver), h0 = ph, w0 = world; duckShare = duik; ph = h0 + hoog * CHAR_H; s.zakT = 99; const x0 = s.x; s.vrij = false; briSlaat(s, playerX() - s.x); s.hang = 0; let t = 0, raak = null;
        while (s.anim === 'uitval' && t < 4){ const v = lives; world = w0; tik(); t += 1 / 60; if (lives < v && raak === null) raak = t; }
        uit[naam] = { raak: raak && +raak.toFixed(2), naarVoren: +((x0 - s.x) / A).toFixed(2), duur: +t.toFixed(2), eraf: 99 - lives }; duckShare = 1; ph = h0; knock = 0; }
      return uit; });
    console.log('      ', JSON.stringify(r));
    zeg(r.staan.raak > 0.5 && r.staan.eraf === 1, 'de uitval raakt wie blijft staan, na minstens een halve seconde waarschuwing, voor een leven');
    zeg(!r.buk.raak && !r.spring.raak && !r.ver.raak, 'bukken, springen en afstand houden helpen');
    zeg(r.ver.naarVoren > 0.8, 'ze komt echt naar voren: ' + r.ver.naarVoren + ' Amir');
  }
  if (wil('slang')){
    const r = await page.evaluate(() => { const uit = {}, A = reinaA(), h0 = ph, w0 = world;
      const nieuw = ver => { const b = stel(6); b.vrij = true; b.zak = 'grond'; b.zakX = world + 3 * A; const q = makeBriSlang(b, world + ver * A, -1); q.st = 'kruip'; q.koel = 0; b.slang = q; b.klok = 9; reinieren.push(q); return q; };
      let q = nieuw(1.6), t = 0; while (q.st !== 'na' && q.st !== 'plat' && t < 4){ world = w0; tik(); t += 1 / 60; } uit.staan = [q.st, 99 - lives, +t.toFixed(2), +briLoopK()];
      q = nieuw(1.6); while (q.st !== 'sprong') tik(); ph = h0 + 0.8 * CHAR_H; while (q.st === 'sprong') tik(); uit.spring = [q.st, 99 - lives]; ph = h0;
      const hp0 = q.hp; q.inv = 0; briRaak(q, 'steek'); uit.dubbelPlat = hp0 - q.hp;
      q = nieuw(4); tik(30); uit.verWeg = q.st; q.inv = 0; for (let i = 0; i < 4; i++){ q.inv = 0; briRaak(q, 'steek'); } uit.naVier = [q.st, q.baas.zakT, reinieren.includes(q)];
      const b = q.baas; let n = 0; while (reinieren.includes(q) && n++ < 900) tik(); uit.inZak = [b.zakVol, +(n / 60).toFixed(1)]; return uit; });
    console.log('      ', JSON.stringify(r));
    zeg(r.staan[0] === 'na' && r.staan[1] === 1 && r.staan[3] < 1, 'de sprong bijt: een leven en trager lopen'); zeg(r.spring[0] === 'plat' && r.spring[1] === 0, 'eroverheen springen: hij mist en ligt plat');
    zeg(r.dubbelPlat === 2, 'plat telt een klap dubbel'); zeg(r.verWeg === 'kruip', 'ver weg springt hij niet'); zeg(r.naVier[0] === 'terug' && r.naVier[2] && r.inZak[0], 'na vier klappen gaat hij niet dood maar kruipt hij terug in de zak');
  }
  if (wil('zak')){
    const r = await page.evaluate(() => { const uit = {}, A = reinaA(), w0 = world; let s = stel(4), t = 0;
      while (!s.slang && t < 6){ world = w0; tik(); t += 1 / 60; } uit.gooit = [+t.toFixed(2), s.zak]; const q = s.slang; if (!q) return uit;
      world = w0 + 0; lives = 1e6; q.hp = 1; q.inv = 0; if (q.st === 'uit') tik(60); q.inv = 0; briRaak(q, 'steek'); t = 0; const zx = s.zakX; world = zx - 9 * A;   // Amir ver weg: niets in de weg
      while (s.anim !== 'buk' && t < 20){ tik(); t += 1 / 60; } uit.bukt = [+t.toFixed(1), +(Math.abs(s.x - zx) / A).toFixed(2), briOpen(s)];
      const hp = s.hp; s.inv = 0; tik(5); s.inv = 0; briRaak(s, 'steek'); uit.dubbel = hp - s.hp; uit.nogGrond = s.zak; tik(40); t = 0; while (s.zak !== 'riem' && t < 20){ tik(); t += 1 / 60; } uit.opgeraapt = [s.zak, +s.zakT.toFixed(1)];
      t = 0; while (!s.slang && t < 40){ world = s.x + 4 * A * -1; tik(); t += 1 / 60; lives = 99; } uit.weer = [+t.toFixed(1), !!s.slang];
      world = w0; knock = 0; return uit; });
    console.log('      ', JSON.stringify(r));
    zeg(r.gooit && r.gooit[1] === 'grond', 'ze gooit de zak en de slang komt eruit'); zeg(r.bukt && r.bukt[2] && r.dubbel === 2 && r.nogGrond === 'grond', 'ze raapt de zak op, is dan open, en een klap breekt het af');
    zeg(r.opgeraapt && r.opgeraapt[0] === 'riem' && r.weer[1], 'daarna gooit ze hem opnieuw');
  }
  if (wil('vecht')){                               // twee minuten vechten met een Amir die op en neer loopt: slaan ze nooit samen, loopt niets vast
    const r = await page.evaluate(() => { const A = reinaA(), w0 = world; const s = stel(5); let samen = 0, vorige = null, minT = 9, laatst = -9, n = { uitval: 0, sprong: 0, worp: 0, buk: 0, ren: 0, stil: 0 }, oud = '', oq = '', T = 0;
      for (let i = 0; i < 7200; i++){ T += 1 / 60; world = w0 + Math.sin(T * 0.35) * 2.2 * A; lives = 99; invuln = 0; knock = 0; tik(); const q = s.slang, sp = q && q.st === 'sprong';
        if (s.anim === 'uitval' && q && (q.st === 'span' || sp)) samen++;
        if (s.anim !== oud){ n[s.anim]++; if (s.anim === 'uitval'){ if (vorige === 'slang') minT = Math.min(minT, T - laatst); } } if (oud === 'uitval' && s.anim !== oud){ vorige = 'zij'; laatst = T; }
        if (sp && oq !== 'sprong'){ n.sprong++; if (vorige === 'zij') minT = Math.min(minT, T - laatst); } if (oq === 'sprong' && !sp){ vorige = 'slang'; laatst = T; }
        oud = s.anim; oq = q ? q.st : '';
        if (q && i % 240 === 0 && q.st !== 'terug'){ q.inv = 0; briRaak(q, 'steek'); } }
      world = w0; return { samen, minT: +minT.toFixed(2), n, x: +((s.x - w0) / A).toFixed(1) }; });
    console.log('      ', JSON.stringify(r));
    zeg(r.samen === 0 && r.minT >= 0.75, 'zij en haar slang slaan nooit samen (minstens ' + r.minT + ' s ertussen)'); zeg(r.n.uitval > 8 && r.n.sprong > 5 && r.n.worp >= 3 && r.n.buk >= 2, 'ze blijft alles afwisselen');
  }
  if (wil('beeld') && shots){                      // afdrukken op volledig scherm van elk moment
    fs.mkdirSync(shots, { recursive: true });
    const foto = async (naam, zet) => { await page.evaluate(zet); await page.waitForTimeout(140); await page.screenshot({ path: path.join(shots, naam + '.png') }); };
    await page.evaluate(() => { running = true; const u = updateBri; updateBri = (s, dt, p, c) => { if (window.vast) { reiPl = p; reiCl = c; return; } u(s, dt, p, c); }; window.vast = true; world = -1100; godMode = true; });
    await foto('1_staat', () => { stel(1.5); });
    await foto('2_ren', () => { const s = B(); s.x = world + 1.6 * reinaA(); s.anim = 'ren'; s.ren = 5; });
    await foto('3_aanloop', () => { const s = stel(1.5); s.anim = 'uitval'; s.fr = 6; });
    await foto('4_uitval', () => { const s = stel(1.2); s.anim = 'uitval'; s.fr = 12; });
    await foto('5_worp', () => { const s = stel(1.6); briZet(s, 'worp'); s.t = 0.4; });
    await foto('6_zak_vliegt', () => { const s = stel(1.6); briZet(s, 'worp'); briGooi(s, 1.2); s.t = 0.1; s.zakVl.t = 0.25; });
    await foto('7_slang', () => { const s = stel(3.6); s.zak = 'grond'; s.zakX = world + 2.2 * reinaA(); s.slang = makeBriSlang(s, world + 1.5 * reinaA(), -1); s.slang.st = 'kruip'; reinieren.push(s.slang); });
    await foto('8_span', () => { const q = B().slang; q.st = 'span'; q.t = 0.7; });
    await foto('9_sprong', () => { const q = B().slang; q.st = 'sprong'; q.t = 0.15; q.x = world + 0.9 * reinaA(); q.h = 0.3 * CHAR_H; briTraagT = 1; });
    await foto('10_plat', () => { const q = B().slang; q.st = 'plat'; q.t = 0.5; q.h = 0; q.x = world - 1 * reinaA(); });
    await foto('11_buk', () => { const s = stel(1.6); s.zak = 'grond'; s.zakX = s.x - 0.15 * reinaA(); s.zakVol = true; briZet(s, 'buk'); s.t = 0.5; });
    await foto('12_dood', () => { const s = stel(1.6); s.st = 'dood'; s.anim = 'dood'; s.dood = 0.9; });
  }
  zeg(!fouten.size, 'geen fouten in de console, geen 404' + (fouten.size ? ': ' + [...fouten].slice(0, 6).join(' | ') : ''));
  await browser.close(); srv.close(); console.log(mis ? mis + ' keer FOUT' : 'alles goed'); process.exit(mis ? 1 : 0);
});
