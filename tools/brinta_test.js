// Proefrit voor Brinta (BRI, notities/brinta.md): laadt Brinta: Test 1 en rekent de afspraken van Tom na.
//   node tools/brinta_test.js [map voor de afdrukken] [--deel=uitval,slang,zak,vecht,beeld]
//   node tools/brinta_test.js [map] --drie [--deel=tempo,...]      Brinta: Test 3: de delen van Test 2 op haar nieuwe tempo, en 'tempo' meet de vijf stukken na
//   node tools/brinta_test.js [map] --twee [--deel=brand,smijt,druk,gooi,slangen,storm,blok,vecht,beeld]      hetzelfde voor Brinta: Test 2
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), args = process.argv.slice(2);
const shots = args.find(a => !a.startsWith('--')) || null, deel = ((args.find(a => a.startsWith('--deel=')) || '').slice(7) || '').split(',').filter(Boolean);
const drie = args.includes('--drie'), twee = drie || args.includes('--twee'), wilZelf = k => !deel.length || deel.includes(k), wil = k => !twee && wilZelf(k), wil2 = k => twee && wilZelf(k);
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
  await page.evaluate(nr => { duoKeuze.wapen = 'speer'; setLevel(nr, BRINTA_LEVELS); duoKeuzeDoor = true; beginPlay('normal'); }, drie ? 2 : twee ? 1 : 0);
  await page.waitForFunction(() => running && !laadWacht); await page.waitForTimeout(300);
  await page.evaluate(() => { world = -1100; lives = 99; });
  await page.waitForFunction(() => reinieren.length && briData && briImgs && Object.values(briImgs).every(imgReady) && (!briTwee() || briImgs2 && Object.values(briImgs2).every(imgReady) && imgReady(briZak2Img)));
  await page.evaluate(() => {
    window.B = () => reinieren.find(s => s.br === 'baas');
    // zet haar stil op zoveel Amir, aan kant k; de slang weg, alles klaar voor een proef. dt loopt met de hand (vast 1/60 s)
    window.stel = (ver, k = 1) => { const s = B(); for (let i = reinieren.length - 1; i >= 0; i--) if (reinieren[i] !== s) reinieren.splice(i, 1);
      Object.assign(s, { x: world + k * ver * reinaA(), face: -k, hp: 99, maxHp: 99, inv: 0, gezien: true, wacht: 0, wankT: 0, bukRust: 0, duwV: 0, zak: 'riem', zakT: 0, zakVol: false, slang: null, slagT: -9, klok: 0, vrij: false, _pauzeZak: null, _hangZak: null, _planZak: null, _schijnZak: null, plan: 'uitval', jaag: false, jaagt: false, schijn: false, mis: false, zakken: 2, zakWijk: BRI.zakWijk, zakOud: null, rek: 1 }); briBrand = null; briZet(s, 'stil');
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
  if (wil2('brand')){
    const r = await page.evaluate(() => { const uit = {}, A = reinaA(), w0 = world;
      for (const [naam, druk] of [['niets', 0], ['rammen', 6]]){
        const s = stel(1.9); s.zakT = 99; onGround = true; jump = null; briSlaat(s, playerX() - s.x); s.hang = 0; let t = 0, n = 0; while (s.anim !== 'brand' && t < 3){ world = w0; tik(); t += 1 / 60; }
        const begin = 99 - lives; t = 0; let gat = 0; while (s.anim === 'brand' && t < 4){ if (++n % 6 === 0 && n / 6 <= druk) startAttack(); tik(); t += 1 / 60; if (t > 0.2) gat = Math.max(gat, Math.abs((s.x - world) / A)); if (!amirVast() && s.anim === 'brand') uit.fout = 'niet vast'; }
        uit[naam] = { begin, eraf: +(99 - lives).toFixed(2), duur: +t.toFixed(2), gat: +gat.toFixed(2), daarna: s.anim, los: !briBrandVast() }; world = w0; }
      const s = stel(1.9); s.zakT = 99; const h0 = ph; onGround = false; ph = h0 + 0.2 * CHAR_H; briSlaat(s, playerX() - s.x); s.hang = 0; for (let i = 0; i < 100; i++){ world = w0; tik(); } uit.inDeLucht = [99 - lives, briBrandVast()]; ph = h0; onGround = true; knock = 0; return uit; });
    console.log('      ', JSON.stringify(r));
    zeg(r.niets.begin === 0.25 && r.niets.eraf === 1 && Math.abs(r.niets.duur - 1.2) < 0.06, 'vastbranden: 1,2 s en samen een leven'); zeg(r.rammen.duur < 0.8 && r.rammen.eraf < 0.8 && r.rammen.los, 'rammen: eerder los en minder schade');
    zeg(!r.fout && r.niets.gat < 1.5 && r.niets.daarna === 'smijt', 'hij staat vast bij het merk en wordt daarna gesmeten'); zeg(r.inDeLucht[0] === 1 && !r.inDeLucht[1], 'in de lucht geraakt: een gewone klap');
  }
  if (wil2('smijt')){                              // na het branden: gesmeten naar de andere kant, liggen, op
    const r = await page.evaluate(() => { const uit = {}, A = reinaA(), w0 = world, z0 = BRI.zet.smijt;
      for (const [naam, k, aan, druk] of [['links', 1, 1, 0], ['rechts', -1, 1, 0], ['uit', 1, 0, 0], ['rammen', 1, 1, 6]]){
        BRI.zet.smijt = aan; world = w0; const s = stel(1.9, k); s.zakT = 99; onGround = true; jump = null; briSlaat(s, playerX() - s.x); s.hang = 0; let t = 0; while (s.anim !== 'brand' && t < 3){ world = w0; tik(); t += 1 / 60; }
        t = 0; let n = 0; while (s.anim === 'brand' && t < 4){ if (++n % 6 === 0 && n / 6 <= druk) startAttack(); tik(); t += 1 / 60; }
        const was = s.anim, x0 = s.x; let d = 0, sprong = 0, w = world, lig = false; while (briBrandVast() && d < 4){ tik(); d += 1 / 60; sprong = Math.max(sprong, Math.abs(world - w) / A); w = world; lig = lig || briLigK() === 1; if (!amirVast() && briBrand) uit.fout = 'niet vast'; }
        const kant = (world - x0) * -k / A, ver = Math.abs(world - s.x) / A; let na = 0; while (s.anim !== 'stil' && na < 3){ tik(); na += 1 / 60; }
        uit[naam] = { was, eraf: +(99 - lives).toFixed(2), d: +d.toFixed(2), ver: +kant.toFixed(2), sprong: +sprong.toFixed(2), lig, vrij: !amirVast(), invuln: +invuln.toFixed(1), kijkt: s.face === Math.sign(world - s.x), wacht: +s.wacht.toFixed(1) }; }
      BRI.zet.smijt = z0; world = w0; return uit; });
    console.log('      ', JSON.stringify(r));
    for (const k of ['links', 'rechts']) zeg(r[k].was === 'smijt' && r[k].eraf === 1 && r[k].ver < -2.5 && r[k].lig && r[k].vrij && r[k].kijkt && r[k].sprong < 0.5 && r[k].d < 1.5, 'gesmeten naar de andere kant (' + k + '): hij ligt even, komt los en zij kijkt hem weer aan');
    zeg(!r.fout && r.uit.was === 'los' && r.rammen.was === 'los', 'smijten uit, of hard genoeg gerukt: gewoon los');
  }
  if (wil2('druk')){                               // na de stormloop: achterover, vastgepind, los
    const r = await page.evaluate(() => { const uit = {}, A = reinaA(), w0 = world, z0 = BRI.zet.druk;
      for (const [naam, k, aan, druk, levens] of [['links', 1, 1, 0], ['rechts', -1, 1, 0], ['uit', 1, 0, 0], ['rammen', 1, 1, 9], ['dood', 1, 1, 0, 1.4]]){
        BRI.zet.druk = aan; world = w0; const s = stel(2.6, k); s.zakT = 99; onGround = true; jump = null; if (levens) lives = levens; const l0 = lives; s.weg = 0; briStart(s, 'stormLoop'); let t = 0; while (!briBrand && s.anim !== 'stormNa' && t < 3){ tik(); t += 1 / 60; }
        const vast = briBrandVast(); let d = 0, n = 0, sprong = 0, w = world, lig = false, ijzer = 9; while (briBrand && !dead && d < 5){ if (briBrand.t >= 0 && ++n % 6 === 0 && n / 6 <= druk) startAttack(); tik(); d += 1 / 60; sprong = Math.max(sprong, Math.abs(world - w) / A); w = world; lig = lig || briLigK() === 1; if (briBrand && briBrand.t > 0.2 && briBrand.uit < 0) ijzer = Math.abs((world - s.x) * s.face / A - briB('k_144').mx); if (briBrand && !amirVast()) uit.fout = 'niet vast'; }
        uit[naam] = { vast, eraf: +(l0 - lives).toFixed(2), d: +d.toFixed(2), sprong: +sprong.toFixed(2), lig, ijzer: +ijzer.toFixed(2), dood: dead, plat: !!neer && neer.i > 0, invuln: +invuln.toFixed(1) };
        if (dead){ dead = false; neer = null; lives = 99; deadEl.classList.remove('on'); }
        let na = 0; while (s.anim !== 'stil' && na < 4){ tik(); na += 1 / 60; } uit[naam].na = +na.toFixed(1); }
      BRI.zet.druk = z0; world = w0; return uit; });
    console.log('      ', JSON.stringify(r));
    for (const k of ['links', 'rechts']) zeg(r[k].vast && r[k].eraf === 2 && r[k].lig && r[k].ijzer < 0.25 && r[k].sprong < 0.2 && r[k].d < 3 && r[k].na < 2, 'neergedrukt na de stormloop (' + k + '): samen twee levens, het ijzer op hem, hij komt weer los');
    zeg(!r.fout && !r.uit.vast && r.uit.eraf === 2, 'neerdrukken uit: een gewone klap van twee levens'); zeg(r.rammen.d < r.links.d - 0.3 && r.rammen.eraf < 2, 'rammen: eerder los en minder schade'); zeg(r.dood.dood && r.dood.plat, 'gaat hij dood onder het ijzer, dan blijft hij liggen');
  }
  if (drie && wilZelf('tempo')){                   // regel 23: gemeten in het spel, niet uit de tabel
    const r = await page.evaluate(() => { const uit = {}, A = reinaA(), w0 = world;
      const meet = (naam, start, ver, klaar) => { const s = stel(ver); s.zakT = 99; start(s); let t = 0, stil = 0, langst = 0, oud = '', eerste = null, laatste = null; const x0 = s.x;
        while (t < 6 && !klaar(s)){ world = w0; invuln = 9; tik(); t += 1 / 60; const k = briBeeldNu(s)[0]; stil = k === oud ? stil + 1 : 1; oud = k; if (eerste === null) langst = Math.max(langst, stil); if (briPunt(s) || (naam === 'worp' && s.los)){ if (eerste === null) eerste = t; laatste = t; } }
        uit[naam] = { raakNa: eerste && +eerste.toFixed(2), stil: +(langst / 60).toFixed(2), klapTot: laatste && +laatste.toFixed(2), duur: +t.toFixed(2), voor: +(Math.abs(s.x - x0) / A).toFixed(2) }; world = w0; };
      for (const [n, h] of [['stoot', 0], ['stootLang', 0.22]]) meet(n, s => { briSlaat(s, playerX() - s.x); s.hang = h; s.schijn = false; }, 1.9, s => s.anim !== 'uitval');
      meet('worp', s => briStart(s, 'worp'), 3, s => s.anim !== 'worp'); meet('stormTell', s => briStart(s, 'stormTell'), 5, s => s.anim !== 'stormTell'); meet('stormStoot', s => { s.raak = true; briStart(s, 'stormStoot'); }, 1.7, s => s.anim !== 'stormStoot');
      { const s = stel(6); s.zakT = 99; briSlaat(s, playerX() - s.x); s.hang = 0; s.schijn = false; const x0 = s.x; let t = 0, top = 0, terug = 0; while (s.anim === 'uitval' && t < 4){ world = w0; tik(); t += 1 / 60; const v = (x0 - s.x) / A; if (s.fr > briStoot()) terug = Math.max(terug, top - v); top = Math.max(top, v); } uit.stap = { voor: +top.toFixed(2), terug: +terug.toFixed(3), stil: s.anim }; }
      const z = BRI.zet.sneller; BRI.zet.sneller = 25; meet('stoot25', s => { briSlaat(s, playerX() - s.x); s.hang = 0; s.schijn = false; }, 1.9, s => s.anim !== 'uitval'); BRI.zet.sneller = z; return uit; });
    console.log('      ', JSON.stringify(r));
    zeg(r.stoot.stil >= 0.3 && r.stootLang.stil <= 0.58 && r.stoot.raakNa >= 0.6, 'de stoot: 0,3 tot 0,55 s stil hangen, raak na ' + r.stoot.raakNa + ' tot ' + r.stootLang.raakNa + ' s'); zeg(Math.abs(r.stoot.duur - 2.5) < 0.1 && r.stoot.klapTot - r.stoot.raakNa < 0.25, 'hele stoot met doorstap en overgang ' + r.stoot.duur + ' s');
    zeg(r.stap.voor > 1.6 && r.stap.terug < 0.02 && r.stap.stil === 'stil', 'ze komt ' + r.stap.voor + ' Amir vooruit en stapt na de klap nooit terug (' + r.stap.terug + ')');
    zeg(Math.abs(r.worp.raakNa - 0.92) < 0.07, 'de zak los na ' + r.worp.raakNa + ' s'); zeg(Math.abs(r.stormTell.duur - 0.9) < 0.05 && r.stormTell.stil > 0.45, 'de storm waarschuwt ' + r.stormTell.duur + ' s'); zeg(Math.abs(r.stoot25.duur * 1.25 - r.stoot.duur) < 0.06, 'de schuif: 25% sneller');
  }
  if (drie && wilZelf('lopen')){                   // een minuut met een Amir die heen en weer loopt: geen sprintjes van een paar beelden, niet heen en weer draaien, altijd met een pas starten en stoppen
    const r = await page.evaluate(() => { const A = reinaA(), w0 = world, s = stel(4), L = { ren: 1, aanzet: 1, rem: 1, sluip: 1 }; let sluip = 0, ren = 0, kort = 9, n = 0, duur = 0, draai = 0, hard = 0, aanval = 0, face = 0, oud = s.anim;
      for (let i = 0; i < 3600; i++){ const t = i / 60; world = w0 + (Math.sin(t * 0.5) * 2 + Math.sin(t * 1.7) * 0.5) * A; lives = 99; invuln = 9; knock = 0; briBrand = null; tik();
        if (L[s.anim]){ if (L[oud] && s.face !== face) draai++; duur += 1 / 60; } else if (L[oud]){ n++; if (oud !== 'sluip' || s.anim === 'stil') kort = Math.min(kort, duur); duur = 0; }   // uit het sluipen mag ze meteen toeslaan
        if (s.anim === 'sluip') sluip++; else if (s.anim === 'ren') ren++;
        if ((s.anim === 'ren' && !L[oud]) || (oud === 'ren' && !L[s.anim])) hard++; if (s.anim !== oud && (s.anim === 'uitval' || s.anim === 'stormTell')) aanval++; face = s.face; oud = s.anim; }
      world = w0; return { n, kort: +kort.toFixed(2), draai, hard, aanval, sluip: Math.round(sluip / 60), ren: Math.round(ren / 60) }; });
    console.log('      ', JSON.stringify(r));
    zeg(r.sluip > r.ren, 'dichtbij sluipt ze: ' + r.sluip + ' s, en ' + r.ren + ' s sprinten');
    zeg(r.n > 2 && r.kort > 0.25 && !r.draai && !r.hard, 'lopen: het kortste stuk ' + r.kort + ' s, geen gedraai, altijd een pas om te starten en te stoppen'); zeg(r.aanval >= 7, 'en ze valt nog even vaak aan: ' + r.aanval + ' keer in een minuut');
  }
  if (wil2('gooi')){
    const r = await page.evaluate(() => { const uit = {}, A = reinaA(), h0 = ph, w0 = world;
      for (const [naam, ver, doe] of [['staan', 3, () => {}], ['ver', 6.5, () => {}], ['gebukt', 3, () => { duckShare = 0.68; }], ['spring', 3, s => { ph = s.zak === 'vlucht' ? h0 + 0.7 * CHAR_H : h0; }], ['weg', 3, s => { if (s.zak === 'vlucht') world -= 5.5 * A / 60 * 1.5; }]]){
        const s = stel(ver); let t = 0, los = null; while (s.zak !== 'grond' && t < 6){ world = naam === 'weg' ? world : w0; doe(s); tik(); t += 1 / 60; if (s.zak === 'vlucht' && los === null) los = t; }
        uit[naam] = { los: los && +los.toFixed(2), vlucht: +(t - los).toFixed(2), eraf: 99 - lives, slang: !!s.slang, ligt: +((world - s.zakX) / A).toFixed(2) }; ph = h0; duckShare = 1; world = w0; knock = 0; }
      const s = stel(3); while (s.anim !== 'worp') tik(); tik(20); s.inv = 0; const hp = s.hp; briRaak(s, 'steek'); uit.onderbroken = [hp - s.hp, s.zak]; const waar = s.x; tik(60); uit.naast = +(Math.abs(s.zakX - waar) / A).toFixed(2);
      world = w0; return uit; });
    console.log('      ', JSON.stringify(r));
    zeg(r.staan.eraf === 1 && r.ver.eraf === 1 && r.staan.los > 0.9, 'de zak raakt wie blijft staan, na ruim een seconde waarschuwing'); zeg(r.spring.eraf === 0 && r.gebukt.eraf === 0, 'eroverheen springen of bukken helpt'); zeg(r.ver.vlucht < 0.95, 'hij gaat hard: 6,5 Amir in ' + r.ver.vlucht + ' s'); zeg(r.staan.slang && r.spring.slang, 'altijd komt de slang eruit');
    zeg(r.onderbroken[0] === 2 && r.naast < 0.3, 'een klap tijdens het uithalen telt dubbel en de zak valt bij haar');
  }
  if (wil2('slangen')){                            // twee zakken, op is op; de slangen kunnen dood (Tom, 31-12-2026)
    const r = await page.evaluate(() => { const uit = {}, A = reinaA(), w0 = world, T = f => { let t = 0; while (!f() && t < 25){ world = w0; lives = 99; invuln = 0; hurt = knock = 0; briBrand = null; tik(); t += 1 / 60; } return +t.toFixed(1); };
      uit.levens = [makeBrinta(0, 1).hp, makeBriSlang(B(), 0, 1).hp];
      const s = stel(4); uit.een = [T(() => s.zak === 'grond'), s.zakken, briSlangen(s).length]; const q = briSlangen(s)[0];
      let w = 0; T(() => s.anim !== 'worp'); T(() => { if (s.anim === 'worp') w++; return (uit.n = (uit.n || 0) + 1) > 900; }); uit.boven = [w, s.zakken]; delete uit.n;      // boven de helft: geen tweede worp
      s.hp = 40; uit.twee = [T(() => briSlangen(s).length === 2), s.zakken, s.zakOud !== null];
      let samen = 0, vol = 0; T(() => { const S = briSlangen(s), n = S.filter(k => k.st === 'span' || k.st === 'sprong').length; if (n > 1 || (n && (BRI_SLAAT.has(s.anim) || s.anim === 'worp'))) samen++; if (S.length === 2 && Math.abs(S[0].x - S[1].x) < 0.25 * A && !S.some(k => k.st !== 'kruip')) vol++; return (uit.n = (uit.n || 0) + 1) > 1400; }); delete uit.n; uit.samen = samen; uit.opElkaar = +(vol / 60).toFixed(1);
      let slagen = 0; q.st = 'kruip'; q.hp = q.maxHp; while (q.st !== 'sterf' && slagen < 9){ q.inv = 0; if (q.st === 'plat') q.st = 'kruip'; briRaak(q, 'steek'); slagen++; } uit.slagen = slagen; uit.over = briSlangen(s).length;
      const t0 = T(() => !reinieren.includes(q)); uit.lijk = t0; uit.duelVoor = briDuel(s); const q2 = briSlangen(s)[0]; q2.hp = 0.5; q2.inv = 0; briRaak(q2, 'steek'); uit.duel = briDuel(s);
      const n = { storm: 0, worp: 0 }; let oud = ''; T(() => { if (s.anim !== oud){ if (s.anim === 'stormTell') n.storm++; if (s.anim === 'worp') n.worp++; oud = s.anim; } return (uit.k = (uit.k || 0) + 1) > 1400; }); delete uit.k; uit.duelN = n;
      const b = stel(1.2); b.zakken = 1; b.hp = 40; let ver = 0; uit.dicht = [T(() => { ver = Math.max(ver, Math.abs(b.x - world) / A); return b.anim === 'worp'; }), +ver.toFixed(1)]; world = w0; briBrand = null; return uit; });
    console.log('      ', JSON.stringify(r));
    zeg(r.levens[0] === 14 && r.levens[1] === 3, 'zij heeft 14 levens, elke slang 3'); zeg(r.een[1] === 1 && r.een[2] === 1 && r.boven[0] === 0 && r.boven[1] === 1, 'de eerste zak vroeg, en boven de helft geen tweede');
    zeg(r.twee[0] < 8 && r.twee[1] === 0 && r.twee[2], 'op de helft gooit ze de tweede: twee slangen tegelijk'); zeg(r.samen === 0, 'zij en de twee slangen slaan nooit samen'); zeg(r.opElkaar < 2, 'de slangen zitten niet op elkaar (' + r.opElkaar + ' s)');
    zeg(r.slagen === 3 && r.over === 1 && r.lijk > 3, 'een slang gaat dood na 3 klappen, blijft even liggen en komt niet terug'); zeg(!r.duelVoor && r.duel && r.duelN.storm >= 2 && r.duelN.worp === 0, 'na beide slangen: een duel met meer stormen, zonder zakken'); zeg(r.dicht[0] < 4 && r.dicht[1] > 1.4, 'van dichtbij stapt ze eerst weg om te gooien');
  }
  if (wil2('storm')){
    const r = await page.evaluate(() => { const uit = {}, A = reinaA(), h0 = ph, w0 = world;
      for (const [naam, rol0] of [['staan', 0], ['rol', 1]]){
        const s = stel(4); s.zakT = 99; s.plan = 'storm'; let t = 0, begin = null, open = 0; while (t < 8){ world = w0; if (rol0) invuln = s.anim === 'stormStoot' ? 0.1 : 0; const v = s.anim; tik(); t += 1 / 60; if (s.anim === 'stormLoop' && begin === null) begin = t; if (briOpen(s)) open += 1 / 60; if (v === 'stormNa' && s.anim !== v) break; }
        uit[naam] = { tell: +begin.toFixed(2), eraf: 99 - lives, voorbij: +((world - s.x) / A).toFixed(2), open: +open.toFixed(2), duur: +t.toFixed(2) }; }
      const s = stel(4); s.zakT = 99; s.zak = 'grond'; s.zakX = world; const q = makeBriSlang(s, world + 1.8 * A, -1); q.st = 'kruip'; q.koel = 99; s.slang = q; reinieren.push(q); s.plan = 'storm'; let t = 0, plat = 0; while (t < 5){ world = w0; tik(); t += 1 / 60; if (q.st === 'plat') plat += 1 / 60; } uit.eigenSlang = +plat.toFixed(2);
      const b = stel(2); b.zakT = 99; b.plan = 'storm'; b.wijkT = 1.3; t = 0; let ver = 0; while (b.anim !== 'stormTell' && t < 4){ world = w0; tik(); t += 1 / 60; ver = Math.max(ver, Math.abs(b.x - world) / A); } uit.afstand = [b.anim, +ver.toFixed(2), +t.toFixed(2)];
      const c = stel(1.9); c.zakT = 99; briSlaat(c, playerX() - c.x); c.schijn = true; c.hang = 0; t = 0; let raak = null; while (c.anim === 'uitval' && t < 4){ world = w0; tik(); t += 1 / 60; } uit.schijn = +t.toFixed(2);
      const j = stel(2.8); j.zakT = 99; j.jaag = true; t = 0; while (!(99 - lives) && t < 3){ world = w0; tik(); t += 1 / 60; } uit.landplek = [99 - lives, +t.toFixed(2)]; world = w0; briBrand = null; return uit; });
    console.log('      ', JSON.stringify(r));
    zeg(r.staan.eraf === 2 && r.staan.tell > 0.6, 'de storm raakt wie blijft staan: 2 levens, na een waarschuwing'); zeg(!r.rol.eraf && r.rol.open > 1.3, 'ontwijk je hem, dan hijgt ze en is ze open'); zeg(r.eigenSlang > 1.8, 'ze loopt haar eigen slang omver');
    zeg(r.afstand[0] === 'stormTell' && r.afstand[1] > 2.9, 'van dichtbij neemt ze eerst afstand'); zeg(r.schijn > (drie ? 1.2 : 1.0), 'de schijnaanval duurt langer dan een gewone'); zeg(r.landplek[0] > 0, 'de stoot naar je landplek haalt 2,8 Amir');
  }
  if (wil2('blok')){                               // met de stokken: de stormloop breekt het blok, de gewone stoot niet
    await page.evaluate(() => stokLaad());
    const r = await page.evaluate(() => { const uit = {}, w0 = world, was = STOK_AAN, f0 = facing; STOK_AAN = true;
      const zet = () => { stokReset(); stokBlok.f = STOK.blokOp; stokBlok.vast = true; };
      for (const [naam, plan, kijk] of [['storm', 'storm', 1], ['rug', 'storm', -1], ['stoot', 'uitval', 1]]){
        stokReset(); const s = stel(plan === 'storm' ? 4 : 1.9); s.zakT = 99; s.plan = plan; if (plan === 'uitval') briSlaat(s, playerX() - s.x); let t = 0, open = 0, gebroken = false, vang = stokBlok.vang;
        while (t < 7){ world = w0; facing = kijk; if (!gebroken && stokBlok.breuk <= 0 && stokBlok.vang === vang) zet(); if (briBrandVast()) break; tik(); t += 1 / 60; if (stokBlok.breuk > 0) gebroken = true; if (briOpen(s)) open += 1 / 60; if (s.anim === 'stormNa' || (plan === 'uitval' && s.anim === 'stil')) break; }
        uit[naam] = { eraf: 99 - lives, gebroken, koel: +stokBlok.koel.toFixed(1), geblokt: stokBlok.vang - vang, open: +open.toFixed(1), brand: briBrandVast() }; briBrand = null; }
      zet(); facing = 1; stokBlokBreek(false); keys.c = true; let k = 0; while (k < 9 && stokBlok.koel > 0){ hurt = knock = 0; stokBlokStap(1 / 60); k += 1 / 60; } uit.weer = +k.toFixed(1); uit.nogVast = stokBlok.vast; keys.c = false; stokBlokStap(1 / 60); keys.c = true; for (let i = 0; i < 40; i++) stokBlokStap(1 / 60); uit.weerOp = stokBlokOp(); keys.c = false; for (let i = 0; i < 40; i++) stokBlokStap(1 / 60); uit.gewoon = +stokBlok.koel.toFixed(1) > 1 && stokBlokKoel() === STOK.blokKoel;
      stokReset(); STOK_AAN = was; facing = f0; world = w0; return uit; });
    console.log('      ', JSON.stringify(r));
    zeg(r.storm.eraf === 0 && r.storm.gebroken && r.storm.koel > 5 && r.storm.open === 0, 'de stormloop breekt het blok: geen schade, 6 s afkoeling, en zij is niet open'); zeg(r.rug.eraf === 1 && r.rug.brand && !r.rug.gebroken, 'met je rug naar haar toe: gewoon geraakt en neergedrukt');
    zeg(r.stoot.eraf === 0 && r.stoot.geblokt === 1 && !r.stoot.gebroken && !r.stoot.brand, 'de gewone stoot kun je blijven blokken'); zeg(Math.abs(r.weer - 6) < 0.2 && r.weerOp && r.gewoon, 'na 6 s kan het weer, en daarna geldt de gewone afkoeling');
    if (shots){ fs.mkdirSync(shots, { recursive: true });
      for (const breuk of [0, 6]){                  // het spel loopt even echt, anders staat de actiebalk er niet
        await page.evaluate(b => { stokReset(); STOK_AAN = true; stel(8).wacht = 9; stokBlok.breuk = b; stokBlok.koel = b ? 5.4 : 1.9; running = true; }, breuk); await page.waitForTimeout(900);
        await page.screenshot({ path: path.join(shots, breuk ? 'balk_gebroken.png' : 'balk_gewoon.png') }); await page.evaluate(() => { running = false; }); }
      await page.evaluate(() => { stokReset(); STOK_AAN = false; }); }
  }
  if (wil2('vecht')){
    const r = await page.evaluate(() => { const A = reinaA(), w0 = world; const s = stel(5); s.hp = s.maxHp = 99; let samen = 0, n = {}, oud = '', T = 0, lang = 0, maxLang = 0, wie = '';
      for (let i = 0; i < 10800; i++){ T += 1 / 60; if (!briBrandVast()) world = w0 + Math.sin(T * 0.35) * 2.2 * A; lives = 99; if (!briBrandVast()){ invuln = 0; hurt = 0; } knock = 0; tik(); const q = briSlangen(s)[0];
        if (briBezigSlang(s) && BRI_SLAAT.has(s.anim)) samen++;
        if (s.anim !== oud){ n[s.anim] = (n[s.anim] || 0) + 1; lang = 0; } lang++; if (lang > maxLang){ maxLang = lang; wie = s.anim; } oud = s.anim;
        if (i === 5400) s.hp = 40;
        if (q && i % 240 === 0){ q.inv = 0; briRaak(q, 'steek'); } }
      world = w0; return { samen, n, langst: [wie, +(maxLang / 60).toFixed(1)] }; });
    console.log('      ', JSON.stringify(r));
    zeg(r.samen === 0, 'zij en haar slang slaan nooit samen'); zeg(['uitval', 'brand', 'stormLoop'].every(k => r.n[k] >= 2) && r.n.worp === 2 && r.langst[1] < 7, 'ze blijft alles afwisselen en loopt niet vast');
  }
  if (wil2('beeld') && shots){
    fs.mkdirSync(shots, { recursive: true });
    const foto = async (naam, zet) => { await page.evaluate(zet); await page.waitForTimeout(140); await page.screenshot({ path: path.join(shots, naam + '.png') }); };
    await page.evaluate(() => { running = true; const u = updateBri; updateBri = (s, dt, p, c) => { if (window.vast) { reiPl = p; reiCl = c; return; } u(s, dt, p, c); }; window.vast = true; world = -1100; godMode = true;
      window.op = (s, a, k) => { briStart(s, a); s.fr = Math.max(0, briAn(briData2)[a].findIndex(f => f[0] === k)); }; });
    await foto('1_worp_uithalen', () => { op(stel(2.6), 'worp', 'w_78'); });
    await foto('2_zak_vliegt', () => { const s = stel(2.6); op(s, 'worp', 'w_105'); briGooi2(s); s.zakVl.t = 0.2; });
    await foto('3_vastbranden', () => { const s = stel(1.09); op(s, 'brand', 'n_45'); briBrand = { s, t: 0.8, eraf: 0, tik: 4 }; });
    await foto('6_storm_teken', () => { op(stel(3), 'stormTell', 'r_74'); });
    await foto('7_storm', () => { op(stel(2), 'stormLoop', 'b_35'); });
    await foto('8_storm_stoot', () => { op(stel(1.1), 'stormStoot', 'r_95'); });
    await foto('9_hijgt', () => { const s = stel(1.6); op(s, 'stormNa', 's_12'); s.mis = true; });
  }
  zeg(!fouten.size, 'geen fouten in de console, geen 404' + (fouten.size ? ': ' + [...fouten].slice(0, 6).join(' | ') : ''));
  await browser.close(); srv.close(); console.log(mis ? mis + ' keer FOUT' : 'alles goed'); process.exit(mis ? 1 : 0);
});
