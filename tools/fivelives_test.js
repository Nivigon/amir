// Five Lives (Stad 33 en 38, FL): begint Amir op de takel, brengt die hem beneden, kun je zonder E op elke laag komen, haalt de takel vijanden uit de kuil,
// gooit het open luik je niet de afgrond in, komt uit elke ingang iemand op zijn eigen vloer, klimt de chaser mee, en blijft alles staan met een ander venster?
//
//   node tools/fivelives_test.js               de test, alles na elkaar (anderhalve minuut)
//   node tools/fivelives_test.js deel 1        alleen deel 1 (lagen), 2 (takel en kuil), 3 (ingangen en chaser) 4 (rondes) of 5 (van de galerij af en de doeken): tegelijk te draaien
//   node tools/fivelives_test.js foto <map>    schermbeelden van 1920x1080
//   STAD=33 ervoor test de eerste versie; zonder dat is het Stad 38 (plan 2)
const fs = require('fs'), path = require('path'), http = require('http'), { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..'), N = process.env.STAD || '38', P2 = N === '38', foto = process.argv[2] === 'foto', map = process.argv[3] || '.', d = n => process.argv[2] !== 'deel' || +process.argv[3] === n;
const T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
let mis = 0; const zeg = (ok, naam, uit) => { if (!ok) mis++; console.log((ok ? 'OK    ' : 'FOUT  ') + naam + (uit !== undefined ? '  ' + JSON.stringify(uit) : '')); };
(async () => {
  const s = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(ROOT)){ r.writeHead(403); return r.end(); }
    fs.readFile(p, (e, d) => { if (e){ r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
  await new Promise(o => s.listen(0, '127.0.0.1', o));
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), eigen = 'http://127.0.0.1:' + s.address().port, fout = [];
  const p = await b.newPage({ viewport: foto ? { width: 1920, height: 1080 } : { width: 960, height: 540 } }), K = p.keyboard;
  p.on('pageerror', e => fout.push(e.message)); p.on('response', r => { if (r.status() >= 400 && r.url().startsWith(eigen)) fout.push(r.status() + ' ' + r.url().slice(eigen.length)); });
  await p.goto(eigen + '/index.html'); await p.waitForFunction(() => typeof setLevel === 'function' && typeof STAD_38 !== 'undefined', null, { timeout: 60000 }); await p.waitForTimeout(800);
  await p.evaluate(n => { setLevel(STAD_LEVELS.findIndex(q => q.name.startsWith('Stad ' + n + ':')), STAD_LEVELS); beginPlay('medium'); }, N);
  const vecht = () => ev(() => { level.fiveLives.vechten = true; });
  const tot = (f, ms = 9000, a) => p.waitForFunction(f, a, { timeout: ms }).then(() => true, () => false), ev = (f, a) => p.evaluate(f, a), wacht = ms => p.waitForTimeout(ms);
  const zet = (a, h) => ev(([a, h]) => { world = flX(a); ph = camFloor = h * CHAR_H; pvh = 0; onGround = true; jump = null; camEase = null; camY = flCamY(nowScale(), viewZoom()); }, [a, h]);
  const leeg = () => ev(() => flKnop(null)), plek = () => ev(() => [+flA(world).toFixed(2), +(ph / CHAR_H).toFixed(2), onGround]);
  await tot(() => running && !laadWacht && flStartLv === level, 90000);
  if (foto){
    fs.mkdirSync(map, { recursive: true }); const plaat = n => p.screenshot({ path: path.join(map, n + '.png') });
    await ev(() => { godMode = true; }); await plaat('1_straat'); await tot(() => flT.h < 4); await plaat('2_schacht'); await tot(() => flT.fase === 'vloer'); await plaat('3_beneden');
    for (const [n, a, h] of [['4_links', 1.5, 0], ['5_rechts', 17.0, 0], ['6_galerij', 12.5, 3.12], ['6b_achter_de_kantelen', 14.9, 3.12], ['6c_links_kantelen', 5.3, 3.12], ['6f_kist_met_balen', 5.1, 0.51], ['6g_kisten_rechts', 15.9, 0.51], ['6h_overgang', 7.15, 3.12], ['6i_overgang_rechts', 13.0, 3.12], ['6d_kelderdeur', -1.5, 0], ['6e_rechterrand', 20.2, 0], ['7_dak', 2.2, 1.65]]){ await zet(a, h); await wacht(300); await zet(a, h); await wacht(2200); await plaat(n); }
    await zet(7.9, 0); await ev(() => { flT.rij.push(['bandiet', 'chaser']); }); await tot(() => flT.fase === 'op' && flT.h > -1.5); await plaat('8_kuil'); await tot(() => flT.fase === 'vloer'); await plaat('9_boven_uit_de_kuil');
  } else {
    await ev(() => { godMode = true; });
    if (d(1)){
    zeg(await ev(() => Math.abs(ph - FL.dek * CHAR_H) < 2 && flOpTakel(world, ph)), 'begint op de takel, op straat', await plek());
    let los = 0; await tot(() => flT.fase === 'zak'); for (let i = 0; i < 14; i++){ await wacht(120); los = Math.max(los, await ev(() => onGround ? Math.max(0, Math.abs(ph - Math.max(0, flT.h) * CHAR_H) - Math.abs(flT.dh) * CHAR_H) : flT.h > 0 ? 99 : 0)); }
    zeg(los < 3, 'zakt met de takel mee, zonder los te komen', +los.toFixed(1)); zeg(await tot(() => flT.fase === 'vloer' && ph === 0), 'en staat beneden op de vloer', await plek());
    // de lagen, met een sprong per opstapje
    const klim = async (naam, start, kant, doelen) => { await zet(start, 0); await wacht(150); const uit = []; for (const [h, tx] of doelen){
        for (let n = 0; n < 4 && Math.abs((await plek())[1] - h) > 0.03; n++){ await K.press('ArrowUp'); await wacht(60); const t0 = Date.now(); let neer = null;
          while (Date.now() - t0 < 1500){ const [a, , g] = await plek(), w = Math.abs(a - tx) < 0.12 ? null : a < tx ? 'ArrowRight' : 'ArrowLeft'; if (w !== neer){ if (neer) await K.up(neer); if (w) await K.down(w); neer = w; } if (g && !w && Date.now() - t0 > 500) break; await wacht(16); } if (neer) await K.up(neer); await tot(() => onGround && !jump, 2000); }
        uit.push((await plek())[1]); } zeg(doelen.every(([h], i) => Math.abs(uit[i] - h) < 0.03), naam, uit); };
    await klim('links omhoog zonder E: kist, balen, dak, kist, galerij', 6.6, 0, [[P2 ? 0.51 : 0.52, 5.95], [P2 ? 0.91 : 1.07, 5.1], [1.65, 4.4], [2.35, 3.6], [3.12, 4.9]]);
    await klim('rechts omhoog zonder E: kist, balen, dak, kist, galerij', 14.4, 0, [[P2 ? 0.51 : 0.53, P2 ? 15.1 : 15.0], [P2 ? 0.91 : 1.07, 15.9], [1.65, 16.6], [2.35, P2 ? 16.9 : 17.2], [3.12, P2 ? 15.4 : 15.9]]);
    await zet(12.5, 3.12); const a0 = (await plek())[0]; await p.setViewportSize({ width: 1280, height: 600 }); await wacht(500); const q1 = await plek(); zeg(Math.abs(q1[0] - a0) < 0.05 && Math.abs(q1[1] - 3.12) < 0.02, 'een ander venster: hij blijft op de galerij', q1); await p.setViewportSize({ width: 960, height: 540 }); await wacht(300);
    // een laag venster, zoals dat van Tom: op de galerij blijft zijn hoofd met speer in beeld en de vloer beneden ook
    await p.setViewportSize({ width: 1536, height: 702 }); await wacht(400); await zet(7.5, 3.12); await wacht(1800);
    const beeld = await ev(() => { const A = CHAR_H * nowScale() * viewZoom(), g = H * 0.82 + camY; return [Math.round(g - ph / CHAR_H * A - 1.6 * A), Math.round(H - g)]; }); zeg(beeld[0] > 0 && beeld[1] > 0, 'een laag venster: hoofd en vloer allebei in beeld', beeld);
    zeg(await ev(() => !takelSndAan || ['weg', 'op', 'zak', 'hijs'].includes(flT.fase)), 'staat de takel stil, dan is hij stil');
    await zet(-1, 0); await K.down('ArrowLeft'); await wacht(900); await K.up('ArrowLeft'); zeg(await ev(() => Math.abs(flA(world) - FL.rand[0]) < 0.03), 'de linkerrand houdt hem tegen', await plek());
    for (const a of P2 ? [5.15, 16.1] : []){ await zet(a, 0.51); await wacht(200); const v = await plek(); zeg(v[1] === 0.51, 'op de kist met de balen kun je ook gewoon staan, voor de balen langs', v); }
    await p.setViewportSize({ width: 1536, height: 702 }); await wacht(300); await zet(12.3, 3.12); await wacht(1800); await ev(() => { window.cL = []; window.cI = setInterval(() => cL.push(camY), 30); }); await K.press('ArrowUp'); await wacht(1000);
    const cam = await ev(() => { clearInterval(cI); return Math.round(Math.max(...cL) - Math.min(...cL)); }); zeg(cam < 3, 'springen op de galerij: het beeld blijft staan', cam); await p.setViewportSize({ width: 960, height: 540 }); await wacht(300);
    if (P2){ await zet(19.4, 1.65); await K.down('ArrowRight'); await wacht(1500); await K.up('ArrowRight'); await tot(() => onGround); const v = await plek(); zeg(v[1] === 0 && v[0] > 19.9, 'rechts van het dak valt hij op de vrije straat naast het huis', v); }
    }
    if (d(2)){
    await tot(() => flT.fase === 'onder' || flT.fase === 'vloer', 12000); await wacht(200);
    await ev(() => { level.fiveLives.vechten = false; }); await wacht(250);
    zeg(await ev(() => { flKnop('bandiet'); flKnop('ronde'); return !flRonde && !flVijanden().length && flKnoppen.length === 2; }), 'alleen rondlopen: geen vijanden en geen rondes');
    await tot(() => flT.fase === 'vloer'); // het luik en de kuil
    await zet(7.5, 0); zeg(await tot(() => flT.fase === 'onder', 9000), 'de lege takel zakt de kuil in');
    zeg(await ev(() => flVloer(flX(10)) === 0 && !flT.gat), 'daarna ligt het luik dicht');
    await ev(() => flT.rij.push(['bandiet', 'bandiet'])); await tot(() => flT.gat); zeg(await ev(() => bandieten.length === 2 && bandieten.every(s => s.base < -200)), 'twee bandieten komen uit de kuil', await ev(() => bandieten.map(s => Math.round(s.base))));
    zeg(await tot(() => flT.fase === 'vloer' && bandieten.every(s => Math.abs(s.base) < 2)), 'en staan daarna op de vloer'); zeg(await tot(() => bandieten.some(s => !flInKuil(s.x)), 6000), 'en lopen van de takel af');
    await leeg(); await zet(7.5, 0); await tot(() => flT.fase === 'onder', 9000); await zet(10, 0); await ev(() => flT.rij.push(['bandiet'])); await tot(() => flT.gat); const diep = []; for (let i = 0; i < 16; i++){ diep.push(await ev(() => Math.round(ph))); await wacht(90); }
    zeg(Math.min(...diep) < -40 && await tot(() => ph === 0 && flT.fase === 'vloer') && !(await ev(() => dead)), 'sta je op het luik, dan val je op de takel en kom je weer boven', Math.min(...diep)); await leeg();
    await zet(8, 0); await ev(() => flKnop('boven')); await tot(() => flT.fase === 'vloer', 12000); await zet(10, 0); zeg(await tot(() => flT.fase === 'boven' && Math.abs(ph - FL.dek * CHAR_H) < 3, 12000), 'dezelfde takel brengt hem weer naar de straat', await plek());
    await K.down('ArrowRight'); await wacht(1500); await K.up('ArrowRight'); zeg(Math.abs((await plek())[1] - 6.22) < 0.02, 'en daar loopt hij gewoon over straat', await plek());
    const f0 = await ev(() => filterTraagTot), fps = await ev(() => new Promise(o => { let n = 0; const t0 = performance.now(), f = () => { n++; performance.now() - t0 > 1200 ? o(Math.round(n / 1.2)) : requestAnimationFrame(f); }; f(); })); zeg(await ev(() => filterTraagTot) === f0, 'geen dure filters', fps + ' beelden per seconde hier');
    }
    await vecht(); if (d(3)){
    await tot(() => flT.fase === 'vloer'); // de ingangen
    await zet(8, 0); const uit = await ev(() => Object.keys(FL.in).map(n => { const s = flMaak('bandiet', FL.in[n].a, FL.in[n].h); s.flN = n; return n; })); await wacht(700);
    zeg(await ev(() => bandieten.every(s => s.gjOpL || s.air > 0 || Math.abs(vloerBij(s.x, s.base) - s.base) < 3)), uit.length + ' ingangen, ieder op een vloer', await ev(() => bandieten.map(s => [s.flN, +flA(s.x).toFixed(1), +(s.base / CHAR_H).toFixed(2)].join(' ')))); await leeg();
    await ev(() => flKnop('hyena')); zeg(await tot(() => hyenas.length === 1, 5000), 'de hyena komt uit de kooi'); await leeg();
    for (const [n, a, h, van] of [['op het linkerdak', 2, 1.65, 8], ...(P2 ? [['op het rechterdak', 18.8, 1.65, 14.45]] : []), ['op de linkergalerij', 7.5, 3.12, 8.5], ['op de rechtergalerij', 12.5, 3.12, 12]]){ await zet(a, h); await ev(a => { const s = flMaak('chaser', a, 0); s.hp = 999; }, van);
      zeg(await tot(h => bandieten[0] && Math.abs(bandieten[0].base / CHAR_H - h) < 0.05 && Math.abs(flA(bandieten[0].x) - flA(world)) < 2.2, 16000, h), 'de chaser klimt naar Amir ' + n, await ev(() => bandieten[0] && [+flA(bandieten[0].x).toFixed(1), +(bandieten[0].base / CHAR_H).toFixed(2)])); await leeg(); }
    }
    if (P2 && d(5)){                                 // van de galerij af, de schutter en de doeken (Tom vroeg 1-1-2027 om een verdere analyse)
    await tot(() => flT.fase === 'vloer'); const van = (k, a, h) => ev(([k, a, h]) => { const s = flMaak(k, a, h); s.hp = 999; }, [k, a, h]), b0 = () => ev(() => bandieten[0] && [+flA(bandieten[0].x).toFixed(1), +(bandieten[0].base / CHAR_H).toFixed(2)]);
    for (const [n, a, h, v] of [['de linkergalerij', 7, 0, 5.67], ['de rechtergalerij', 12, 0, 14.6]]){ await zet(a, h); await van('bandiet', v, 3.12); zeg(await tot(() => bandieten[0] && bandieten[0].base < 2 && !(bandieten[0].air > 0), 9000), 'een gewone bandiet komt van ' + n + ' af als Amir beneden is', await b0()); await leeg(); }
    await zet(18.8, 1.65); await van('bandiet', 14.6, 3.12); zeg(await tot(() => bandieten[0] && Math.abs(bandieten[0].base / CHAR_H - 1.65) < 0.02 && flA(bandieten[0].x) > 16.5, 9000), 'en springt naar het rechterdak als Amir daar staat', await b0()); await leeg();
    await zet(18.8, 1.65); await ev(() => { const s = flMaak('kruisboogbandiet', 19.6, 0); s.wijk = true; window.ver = 0; window.vI = setInterval(() => { for (const s of kruisbogen) ver = Math.max(ver, flA(s.x)); }, 40); }); await zet(18.6, 0); await wacht(4000); const ver = await ev(() => { clearInterval(vI); return +ver.toFixed(2); }); zeg(ver < 20.3, 'de schutter wijkt niet verder dan waar Amir kan komen', ver); await leeg();
    for (const [n, a] of [['doekL', 3.6], ['doekR', 17]]){ await zet(a, 2.35); await ev(n => flKomtUit('bandiet', n), n); const eerst = await ev(() => bandieten.length === 0 && flLeven() === 1);
      zeg(eerst && await tot(() => bandieten.length === 1 && Math.abs(bandieten[0].base / CHAR_H - 1.65) < 0.02 && !flDoeken.length, 5000), 'achter het doek vandaan op het dak: ' + n, await b0()); await leeg(); }
    await zet(7.5, 3.12); await van('chaser', 18.7, 1.65); zeg(await tot(() => bandieten[0] && Math.abs(bandieten[0].base / CHAR_H - 3.12) < 0.05 && Math.abs(flA(bandieten[0].x) - flA(world)) < 2.2, 20000), 'een chaser op het rechterdak komt naar Amir op de linkergalerij', await b0()); await leeg();
    zeg(await ev(() => { for (let i = 0; i < 300; i++){ if (FL.in[flIngang('hyena')].h || FL.in[flIngang('kruisboogbandiet')].doek) return false; } return true; }), 'een hyena komt nooit boven uit, een schutter nooit achter een doek');
    }
    if (d(4)){                                       // de rondes, versneld: alles wat er staat gaat steeds weg, tot het op is
    await tot(() => flT.fase === 'vloer'); await zet(13, 0); await ev(() => { FL.tussen = 0.25; FL.rust = 0.4; flKnop('ronde'); window.tel = new Set(); });
    const klaar = await tot(() => { for (const s of flVijanden()) if (!s.flN){ s.flN = 1; s.flT0 = performance.now(); tel.add(s); } for (const q of MPC_LIJSTEN) if (!q.los){ const L = q.l(); for (let i = L.length - 1; i >= 0; i--) if (L[i].flT0 && performance.now() - L[i].flT0 > 900 && !(L[i].base < -2)) L.splice(i, 1); } return !flRonde; }, 60000);
    zeg(klaar, 'alle zes de rondes lopen door', await ev(() => tel.size + ' vijanden')); }
  }
  zeg(!fout.length, 'geen fouten of 404', fout.slice(0, 5)); await b.close(); s.close(); console.log(mis ? mis + ' FOUT' : 'alles goed'); process.exit(mis ? 1 : 0);
})().catch(e => { console.log('FOUT  ' + e.message); process.exit(1); });
