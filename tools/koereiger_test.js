// De koereiger (KOE, notities/koereiger.md): schrikt hij waarvan hij moet schrikken, en wat kost hij?
//   node tools/koereiger_test.js gedrag              de regels, op een eigen klok (een halve minuut)
//   node tools/koereiger_test.js meet ishmul [cb]    ms per beeld en geheugen, met en zonder vogel (ishmul of raid; cb: Chromebook-profiel)
//   node tools/koereiger_test.js film boom|grond map een reeks beelden van het opvliegen, 30 per seconde
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), [,, DEEL = 'gedrag', KAART = 'ishmul', EXTRA] = process.argv;
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
let mis = 0;
const zeg = (goed, wat) => { if (!goed) mis++; console.log((goed ? 'goed  ' : 'MIS   ') + wat); };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ if (/koereiger/.test(f)){ zeg(false, '404 ' + q.url); } r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const b = await chromium.launch({ args: DEEL === 'meet' ? ['--enable-precise-memory-info'] : [] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('pageerror', e => zeg(false, 'fout in de pagina: ' + e.message));
  p.on('console', m => { if (/is not defined|lus hangt|TypeError|ontbreekt: (koereiger|sounds)/.test(m.text())) zeg(false, m.text().slice(0, 200)); });
  if (EXTRA === 'cb') await p.addInitScript(() => localStorage.setItem('amir.chromebook', '1'));
  await p.route(u => !u.href.startsWith('http://127.0.0.1'), r => r.abort());   // zonder netwerk naar buiten wacht het laden anders
  await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html', { waitUntil: 'commit', timeout: 60000 });
  await p.waitForFunction(() => typeof mpSoloOpen === 'function'); await p.waitForTimeout(1200);
  await p.evaluate(() => mpSoloOpen()); await p.waitForTimeout(600);
  await p.evaluate(k => { window.mpcVersieKies = () => 'dag'; pvp.inst.kaart = k; mpStart(); }, DEEL === 'meet' && KAART === 'raid' ? 'raid' : 'ishmul');
  await p.waitForFunction(() => pvp && pvp.coop && running && !laadWacht && koeMeta, null, { timeout: 420000 });
  await p.evaluate(() => { pvp.coop.fase = 'wacht'; pvp.coop.klok = 1e9; godMode = true; mpcVersieZet('dag'); drukteZet('uit'); });
  await p.waitForTimeout(800);
  if (DEEL === 'gedrag') await gedrag(p);
  else if (DEEL === 'meet') await meet(p);
  else await film(p);
  await b.close(); srv.close();
  if (mis) console.log(mis + ' keer mis');
  process.exit(mis ? 1 : 0);
});

async function gedrag(p){
  // alles in een keer in de pagina, zonder de lus: koeStap met een vaste stap van 1/60 s
  const uit = await p.evaluate(() => {
    const sc = nowScale(), A = CHAR_H * sc, L = KOE.plek.ishmul, R = [], zegT = (g, w) => R.push([g, w]);
    window.requestAnimationFrame = () => 0;
    const w0 = { world, ph };
    const zet = (P, dx, hoog) => { koeS = null; const pl = koePlan; koePlan = () => []; world = koeMid(P) + dx * A; ph = terrainH(world) + (hoog || 0); onGround = true;
      amirRenStand = 0; atkFrame = -1; swFrame = -1; koeStap(world, sc, 1 / 60); koePlan = pl; koeS.vogels = [koeNieuw(P, sc)]; koeS.plan = [P]; if (P.loop) koeS.vogels[0].x = koeMid(P); return koeS.vogels[0]; };
    const loop = (n, f) => { for (let i = 0; i < n; i++){ if (f) f(i); koeStap(world, sc, 1 / 60); } };
    const grond = L[5], boom = L[0], dak = L[1];
    let B = zet(grond, 1.2); amirRenStand = 1; loop(120); zegT(B.fase === 'rust', 'grond: lopend erlangs, hij blijft');
    B = zet(grond, 2.5); amirRenStand = 2; loop(2); zegT(B.fase === 'schrik' && B.rechtsNa === false, 'grond: rennend op 2,5 Amir, hij schrikt en vliegt van Amir weg');
    loop(60); zegT(B.fase === 'vlucht', 'na een seconde vliegt hij'); loop(240); zegT(!koeS.vogels.length, 'en daarna is hij weg');
    B = zet(grond, 4); amirRenStand = 2; loop(20); zegT(B.fase === 'rust', 'grond: rennend op 4 Amir, hij blijft');
    B = zet(grond, 2.5); atkFrame = 2; loop(2); zegT(B.fase === 'schrik', 'grond: een slag vlakbij'); atkFrame = -1;
    B = zet(boom, 1); amirRenStand = 2; loop(60); zegT(B.fase === 'rust', 'boom: Amir rent eronderdoor, hij blijft');
    B = zet(boom, 1); atkFrame = 2; loop(2); zegT(B.fase === 'schrik', 'boom: een slag eronder'); atkFrame = -1;
    loop(20); zegT(koeS.veer.length && koeS.blad.length === KOE.blad.n, 'de tak veert en er dwarrelen zes blaadjes'); loop(200); zegT(!koeS.veer.length && !koeS.blad.length, 'en na drie seconden is dat klaar');
    B = zet(dak, 1.2, 760); onGround = true; loop(3); zegT(B.fase === 'schrik', 'dak: Amir op zijn hoogte');
    B = zet(L[4], 0.8); loop(30); zegT(B.fase === 'rust', 'fontein: er gewoon langs lopen mag');
    B = zet(grond, 1.2); loop(3); const v = { x: B.x - 4.5 * A, hp: 1, state: 'loop' }; snakes.push(v); const leeft = drukLeeft(v); loop(12);
    zegT(leeft && B.fase === 'schrik' && B.rechtsNa === true, 'grond: een vijand op 4,5 Amir, hij vliegt de andere kant op'); snakes.splice(snakes.indexOf(v), 1);
    // geschrokken tijdens het eten: zijn voeten mogen niet verspringen
    let erg = 0;
    for (const re of [false, true]) for (const i0 of [3, 17, 25, 33, 41, 50]){
      B = zet(grond, 2); B.set = 'eten'; B.keer = 1; B.i = i0; B.tik = 0; B.rechts = re;
      const [a, b] = KOE.eetStap, st = koeMeta.sets.eten.stap * koeU(sc) * (re ? -1 : 1), voet = B.x + st * Math.max(0, Math.min(1, (i0 - a) / (b - a)));
      koeSchrik(B, 1, sc); erg = Math.max(erg, Math.abs(B.x - voet), Math.abs(B.x + B.voor + st - voet));
    }
    zegT(erg < 0.5, 'schrikken tijdens het eten: de voeten blijven staan (' + erg.toFixed(2) + ' px)');
    // lang eten: hij blijft op zijn stuk
    B = zet(grond, 1); let mi = 1e9, ma = -1e9; loop(60 * 240, () => { mi = Math.min(mi, B.x); ma = Math.max(ma, B.x); });
    zegT(B.fase === 'rust' && mi > grond.loop[0] - 0.3 * A && ma < grond.loop[1] + 0.3 * A, 'vier minuten eten blijft op zijn stuk (' + Math.round(mi) + ' tot ' + Math.round(ma) + ')');
    // de rondes
    for (const k of ['ishmul', 'raid']){
      const lv = level; level = Object.assign({}, lv, { koereiger: k }); let leeg = 0, erg2 = 1e9, max = 0, tel = {}, zelfde = 0, vorig = null;
      for (let i = 0; i < 400; i++){ const u = koePlan(koeS).filter(P => !P.leden); if (!u.length) leeg++; max = Math.max(max, u.length); if (u.length === 2) erg2 = Math.min(erg2, Math.abs(koeMid(u[0]) - koeMid(u[1])));
        for (const P of u) tel[KOE.plek[k].indexOf(P)] = (tel[KOE.plek[k].indexOf(P)] || 0) + 1; if (vorig && u.some(P => vorig.includes(P))) zelfde++; if (u.length) vorig = u; }
      // iets meer dan een op de vier mag: soms ligt elke getrokken plek te dicht bij de raven
      zegT(!zelfde && Math.abs(leeg - 100) < 8 && max === 2 && erg2 > KOE.uitElkaar, k + ': 400 rondes, ' + leeg + ' leeg, hooguit ' + max + ', minstens ' + erg2 + ' px uit elkaar, plekken ' + JSON.stringify(tel) + ', zelfde als vorige ' + zelfde); level = lv;
    }
    // nooit twee in beeld, nooit verschijnen terwijl je kijkt
    koeS = null; world = -2400; let twee = 0, ineens = 0, gezien = 0, vorig = new Set(); const half = W / 2 / viewZoom();
    for (let r = 1; r < 60; r++){ pvp.coop.ronde = r; loop(200, () => { world += (r % 2 ? 1 : -1) * 20; const z = koeS ? koeS.vogels.filter(B => Math.abs(B.x - world) < half) : []; if (z.length > 1) twee++; if (z.length) gezien++;
      for (const B of z) if (!vorig.has(B) && Math.abs(B.x - world) < half - 100 && r > 1) ineens++; vorig = new Set(koeS ? koeS.vogels : []); }); if (world < -4500 || world > 0) world = -2400; }
    zegT(!twee && !ineens && gezien > 0, '59 rondes heen en weer: ' + gezien + ' beelden met een vogel, ' + twee + ' met twee, ' + ineens + ' keer ineens verschenen');
    mpcVersieZet('nacht'); koeStap(world, sc, 1 / 60); const nacht = koeNacht(), nv = koeS.vogels.length; mpcVersieZet('dag'); zegT(nacht && !nv, 'nacht: geen vogel');
    world = w0.world; ph = w0.ph; return R;
  });
  for (const [g, w] of uit) zeg(g, w);
}

async function meet(p){
  // 1. om en om zonder vogel, met een zittende en met het zwaarste geval (negen blokken), de hele lus met een getImageData-flush erna. Het zwaarste: een vogel in een boom
  //    die steeds opvliegt, met veren, blaadjes en een overvlieger erbij.
  // 2. de kosten los: hetzelfde tekenwerk 60 keer achter elkaar op een doek zonder wachtrij, met een flush erna. In de lus zelf kan dat
  //    niet: wie daar als eerste iets tekent betaalt voor de wachtrij van wat ervoor kwam (een rood vierkantje mat ook 18 ms)
  await p.evaluate(() => { world = koeMid(KOE.plek[level.koereiger].find(o => !o.leden)) + 250; ph = 0; });
  await p.waitForTimeout(5000);                        // eerst rust: Automatisch kan nog naar Soepel gaan
  const r = await p.evaluate(async () => {
    const o = koeTeken, ov = koeOverTeken, bt = koeBoomTeken, P = KOE.plek[level.koereiger].find(o => !o.leden), tijd = { zonder: [], zit: [], alles: [] }, soorten = Object.keys(tijd);
    koePlan = () => []; let met = false, alles = false, t0 = 0, arg = null;
    koeTeken = (...a) => { arg = a; if (!met) return; if (!koeS) o(...a); const nu = performance.now();
      if (!koeS.vogels.length && !koeS.blad.length){ koeS.vogels = [koeNieuw(P, nowScale())]; t0 = nu; }
      const B = koeS.vogels[0]; if (B && B.fase === 'rust' && alles && nu - t0 > 700) koeSchrik(B, 1, nowScale()); o(...a); };
    koeOverTeken = () => { if (!alles || !koeS) return; if (!koeS.over) koeS.overT = 0; ov(); };
    koeBoomTeken = (...a) => met && bt(...a);
    const raf = () => new Promise(ok => requestAnimationFrame(ok)), flush = () => ctx.getImageData(0, 0, 1, 1);
    for (let blok = 0; blok < 9; blok++){
      const srt = soorten[(blok + Math.floor(blok / 3)) % 3]; met = srt !== 'zonder'; alles = srt === 'alles'; await raf(); await raf(); const rij = tijd[srt], eind = performance.now() + 3000; let v = performance.now();
      while (performance.now() < eind){ await raf(); flush(); const nu = performance.now(); rij.push(nu - v); v = nu; }
    }
    const med = a => { a = a.slice().sort((x, y) => x - y); return a.length ? a[a.length >> 1].toFixed(1) : '?'; };
    const los = (f, n = 60) => { flush(); const t = performance.now(); for (let i = 0; i < n; i++) f(); flush(); return ((performance.now() - t) / n).toFixed(2) + ' ms'; };
    met = false; const A = CHAR_H * nowScale(), S = koeS, zet = () => { S.vogels = [koeNieuw(P, nowScale())]; S.blad = []; S.veer = []; S.plan = []; return S.vogels[0]; };
    ctx.save(); const z = viewZoom(); ctx.setTransform(cv.width / W * z, 0, 0, cv.height / H * z, 0, 0);
    arg[4] = 0; zet(); const zit = los(() => o(...arg));
    const B = zet(); koeSchrik(B, 1, nowScale()); B.gedaan = 6; B.tik = 13; koeBladeren(S, B, A); const schrik = los(() => o(...arg));
    const im = propImg[P.k], h = A * PROPS[P.k].h, w = im.naturalWidth * h / im.naturalHeight, een = los(() => ctx.drawImage(im, 0, 0, w, h));
    S.veer = [{ t: 0.08, prop: B.P.prop, x: B.x }]; const kx = B.P.prop.koeX, veer = CB_AAN ? 'uit' : los(() => bt(B.P.prop, im, w, h, arg[0], arg[0] + kx - world - w / 2, A)); B.P.prop.koeX = kx;
    if (!S.over){ S.overT = 0; ov(); } const over = los(() => { if (!S.over) S.overT = 0; ov(); }); ctx.restore();
    let mb = 0; for (const im of [...Object.values(koeImgs), koeBladImg, koeOverDoek]) if (im) mb += (im.naturalWidth || im.width) * (im.naturalHeight || im.height) * 4 / 1048576;
    return { 'Chromebook-profiel': CB_AAN, vel: koeImgs.idle.naturalWidth + ' px breed', beelden: soorten.map(k => tijd[k].length + ' ' + k).join(', '),
      'hele beeld (mediaan)': soorten.map(k => k + ' ' + med(tijd[k]) + ' ms').join(', '), 'los: zittende vogel': zit, 'los: schrikkend met blaadjes': schrik,
      'los: de boom gewoon': een, 'los: de boom in stroken': veer, 'los: de overvlieger': over, 'geheugen van de vellen': mb.toFixed(1) + ' MB' };
  });
  for (const k in r) console.log('  ' + k + ': ' + r[k]);
}

async function film(p){
  // KAART is hier boom of grond, EXTRA de uitmap. Echt gespeeld: Amir slaat onder de boom, of sprint op de vogel op de grond af
  const uit = EXTRA || 'koe_film', boom = KAART === 'boom'; fs.mkdirSync(uit, { recursive: true });
  await p.evaluate(boom => {
    const P = KOE.plek.ishmul[boom ? 0 : 5]; koePlan = () => []; world = koeMid(P) + (boom ? -60 : 1500); ph = 0; facing = boom ? -1 : -1; window.__P = P;
  }, boom);
  await p.waitForTimeout(2000);
  await p.evaluate(() => {
    koeS.vogels = [koeNieuw(__P, nowScale())]; koeS.plan = [__P]; koeS.over = null; koeS.overT = 1e9; const B = koeS.vogels[0];
    if (__P.loop){ B.x = koeMid(__P) + 60; B.set = 'eten'; B.keer = 1; B.rechts = false; B.i = 2; B.tik = 0; }
    window.__k = []; window.__i = 0; const kl = koeKlink; koeKlink = (k, v, x) => { __k.push(k + ' ' + __i); kl(k, v, x); };
    let nu = performance.now(), cb = []; performance.now = () => nu; window.requestAnimationFrame = f => { cb.push(f); return cb.length; };
    window.__stap = () => { for (let k = 0; k < 2; k++){ nu += 1000 / 60; const l = cb; cb = []; l.forEach(f => f(nu)); } };
  });
  await p.waitForTimeout(200); await p.addStyleTag({ content: '*{transition:none!important}' });
  for (let i = 0; i < 130; i++){
    if (boom && i === 40) await p.keyboard.down('Space'); if (boom && i === 43) await p.keyboard.up('Space');
    if (!boom && i === 20){ await p.keyboard.down('Shift'); await p.keyboard.down('ArrowLeft'); }
    if (!boom && i === 85){ await p.keyboard.up('ArrowLeft'); await p.keyboard.up('Shift'); }
    await p.evaluate(i => { __i = i; __stap(); }, i);
    await p.screenshot({ path: path.join(uit, 'f' + String(i).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 90 });
  }
  console.log('130 beelden in ' + uit + ', geluid op beeld: ' + (await p.evaluate(() => __k.join(', '))));
}
