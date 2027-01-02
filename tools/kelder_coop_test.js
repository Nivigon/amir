// Wie is waar in The Dye Court (VHB): Survival solo op The Dye Yard (of --toren: The Broken Tower). De verdeling uit de zakken, en elk plan een keer neergezet: wie staat waar,
// klinken de goede regels, kun je kopen terwijl ze praten, spreekt Jeradi in de hof burgers aan, en de poort met de echte winkel van Kivuli.
//
//   node tools/kelder_coop_test.js [deel] [map]    deel: zak, kelder, tafel, fakkel, hof, boven, poort of alles; map: daar komen schermbeelden van 1920x1080 in
const fs = require('fs'), path = require('path'), http = require('http'), { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..'), A = process.argv.slice(2).filter(a => !a.startsWith('--')), deel = A[0] || 'alles', map = A[1], toren = process.argv.includes('--toren');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
let mis = 0; const zeg = (ok, naam, uit) => { if (!ok) mis++; console.log((ok ? 'OK    ' : 'FOUT  ') + naam + (uit !== undefined ? '  ' + JSON.stringify(uit) : '')); };
(async () => {
  const s = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(ROOT)){ r.writeHead(403); return r.end(); }
    fs.readFile(p, (e, d) => { if (e){ r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
  await new Promise(o => s.listen(0, '127.0.0.1', o));
  const b = await chromium.launch(), eigen = 'http://127.0.0.1:' + s.address().port, p = await b.newPage({ viewport: map ? { width: 1920, height: 1080 } : { width: 800, height: 450 } }), fout = [];
  p.on('pageerror', e => fout.push(e.message)); p.on('response', r => { if (r.status() >= 400 && r.url().startsWith(eigen)) fout.push(r.status() + ' ' + r.url().slice(eigen.length)); });
  const tot = (f, a, ms = 20000) => p.waitForFunction(f, a, { timeout: ms }).then(() => true, () => false), schiet = async n => { if (map){ fs.mkdirSync(map, { recursive: true }); await p.screenshot({ path: path.join(map, n + '.png') }); } };
  const doe = d => deel === 'alles' || deel === d;
  await p.goto(eigen + '/index.html'); await p.waitForFunction(() => typeof mpSoloOpen === 'function' && typeof VHB !== 'undefined'); await p.waitForTimeout(1200);
  await p.evaluate(k => { mpSoloOpen(); mpWijzig(() => { pvp.inst.modus = 'coop'; pvp.inst.kaart = k; }); VHB.vast = { j: '', l: '', p: 0 }; Object.assign(pvp.inst.coop, { winkelEerst: true, goud0: 500 }); mpStart(); }, toren ? 'toren' : 'dye');
  zeg(await tot(() => pvp && pvp.coop && running && !laadWacht && pvp.coop.inWinkel && vhb, null, 120000), 'de winkel gaat open, er is een plan'); await p.waitForTimeout(800);
  await p.evaluate(() => { godMode = true;
    window.zet = (a, op) => { stadTrapFade = null; world = op === 'kelder' ? vhkX(a) : vhX(a); ph = camFloor = op === 'hof' ? vhHofH() : op === 'kelder' ? vhkGrond(world) : 0; onGround = true; jump = null; pvh = 0; camEase = null; camVast = true; };
    window.plan = P => { const C = pvp.coop; C.winkelVh = { k: 0, j: '', l: '', w: '', p: 0, r: VHN.rust, ...P }; C.winkelKiv = P.k ? { v: 3, duka: false, voorraad: kivVoorraad(1) } : null; jerZetNu(null); vhkLuik = false; kivKelderStart(C.winkelKiv); vhbIn(C.winkelVh); jer.ctx = ''; window.G = []; };
    window.G = []; const o = vhnSpeel; vhnSpeel = (n, a, v) => { G.push(n); return o(n, a, v); }; });
  if (doe('zak')){
    const r = await p.evaluate(() => { const v = VHB.vast; VHB.vast = null; const C = pvp.coop, R = pvp.regels.coop, uit = {}, n = 1200; C.kivZak = C.jerZak = null; C.jerBezoek = 0; R.kivVaak = 0; R.jerVaak = 0; R.jerVanaf = 1; if (R.kivuli === 0) R.kivuli = 4; let fout = 0, poort = 0;
      for (let i = 0; i < n; i++){ const kv = kivBesluit(), q = vhbBesluit(kv); if (q.p){ poort++; if (q.j === 'kelder' || q.l === 'kelder' || !q.k) fout++; continue; } const k = (q.k ? 'Kivuli ' : '') + (q.j ? 'Jeradi:' + q.j + ' ' : '') + (q.l ? 'Jalusi:' + q.l : ''); uit[k || 'niemand'] = (uit[k || 'niemand'] || 0) + 24 / n; }
      R.kivuli = 0; let uitstand = 0; for (let i = 0; i < 200; i++) if (vhbBesluit(null).p) uitstand++; R.kivuli = 4; VHB.vast = v; for (const k in uit) uit[k] = +uit[k].toFixed(1); return { uit, fout, poort, uitstand }; });
    const U = r.uit, goed = { 'Kivuli Jeradi:kelder Jalusi:kelder': 2, 'Kivuli Jeradi:hof Jalusi:hof': 2, 'Kivuli Jalusi:kelder': 1, 'Kivuli ': 1, 'Jeradi:hof Jalusi:hof': 3, 'Jeradi:hof ': 3, 'Jeradi:kelder Jalusi:kelder': 3, 'Jeradi:kelder ': 3, 'Jalusi:straat': 2, 'Jalusi:winkel': 1, niemand: 3 };
    zeg(Object.keys(goed).every(k => Math.abs((U[k] || 0) - goed[k]) < 0.75) && Object.keys(U).every(k => k in goed), 'de verdeling per 24 bezoeken', U);
    zeg(r.poort >= 20 && r.poort <= 28 && !r.fout && !r.uitstand, 'de poort: een op de 50, alleen als Kivuli er is, nooit met iemand in de kelder', { poort: r.poort, fout: r.fout });
  }
  if (doe('kelder')){
    const tijd = s => p.evaluate(s => { vhb.s = s + VHB.eerst; }, s);
    await p.evaluate(() => { plan({ k: 1, j: 'kelder', l: 'kelder' }); zet(7.6, 'kelder'); });
    zeg(await tot(() => vhnS.jal && vhb.s > 0 && kiv.aan && jer.plek === 'dc'), 'alle drie in de kelder, de klok loopt');
    zeg(await tot(() => kiv.fase === 'rust' && vhnIms && vhnIms.roddel.every(imgReady) && vhnIms.munt.every(imgReady), null, 40000), 'Kivuli staat klaar, de beelden zijn er');
    for (const [n, t] of [['k_kivuli', 9.5], ['k_munt', 10.3], ['k_weg', 21], ['k_jeradi', 35], ['k_bang', 40]]){ await tijd(t); await p.waitForTimeout(map ? 700 : 250); await schiet(n); if (n === 'k_munt') zeg(await p.evaluate(() => !!vhbBeeld('kivuli') && vhnS.naar.kivuli), 'Kivuli doet mee in het gesprek'); if (n === 'k_jeradi') zeg(await tot(() => !!vhbBeeld('jeradi'), null, 12000), 'Jeradi ook'); }
    await p.evaluate(() => { G.length = 0; }); await tijd(0); const S = await p.evaluate(() => { const T = vhnPlan().T; window.snel = setInterval(() => { if (vhb) vhb.s += 0.15; }, 30); return T; });
    zeg(await tot(T => vhb.s > T + 5, S, 60000), 'een hele ronde'); await p.evaluate(() => clearInterval(snel));
    zeg(await p.evaluate(() => G.filter(g => g !== 'rat').length) === 8, 'acht regels', await p.evaluate(() => G));
    await tijd(11); await p.evaluate(() => { world = kiv.x - 90; ph = 0; eDruk(); });
    zeg(await tot(() => kiv.mijnUI && winkelUIAan, null, 4000), 'E bij Kivuli midden in het gesprek: zijn mantel'); await p.waitForTimeout(900); await schiet('k_mantel'); await p.evaluate(() => winkelUIDicht());
    await p.waitForTimeout(700); await p.evaluate(() => { world = jer.x + 80; ph = 0; }); await p.waitForTimeout(300); await p.evaluate(() => eDruk()); zeg(await tot(() => jerWaar.mijnUI && winkelUIAan, null, 8000), 'E bij Jeradi: zijn kistje'); await p.evaluate(() => winkelUIDicht());
    for (const [P, n, naam] of [[{ k: 1, l: 'kelder' }, 4, 'alleen Kivuli en Jalusi'], [{ j: 'kelder', l: 'kelder' }, 4, 'alleen Jeradi en Jalusi']]){
      await p.evaluate(P => { plan(P); zet(7.6, 'kelder'); vhnS.was = null; }, P); await tot(() => vhb.s > 0 && vhnS.in, null, 5000);
      await p.evaluate(() => { G.length = 0; vhb.s = 0; vhnS.t = -1; window.snel = setInterval(() => { if (vhb) vhb.s += 0.15; }, 30); }); await tot(() => vhb.s > vhnPlan().T + 5, null, 60000);
      const g = await p.evaluate(() => { clearInterval(snel); return G.filter(g => g !== 'rat'); }); zeg(g.length === n, naam + ': alleen hun eigen gesprek', g); await schiet('k_' + (P.k ? 'kl' : 'jl')); }
    await p.evaluate(() => { plan({ j: 'kelder' }); zet(9, 'kelder'); }); const x0 = await p.evaluate(() => jer.x); zeg(await tot(() => jer.act === 'wandel', null, 30000), 'Jeradi alleen in de kelder drentelt heen en weer'); await p.waitForTimeout(2500);
    zeg(await p.evaluate(() => vhkA(jer.x) > 4.2 && vhkA(jer.x) < 6.7), 'en blijft bij de vaten', await p.evaluate(() => +vhkA(jer.x).toFixed(2)));
    if (map) for (const u of [1, 2, 0]){ await p.evaluate(u => { if (u === 1){ plan({ k: 1, j: 'kelder', l: 'kelder' }); zet(9.6, 'kelder'); } vhLicht = u; }, u); await p.waitForTimeout(3500); await schiet('licht_' + u); }
  }
  if (doe('tafel')){                                   // Jalusi aan zijn tafel: wat hij doet, en om de andere keer met zijn schaal de trap op en weer terug
    await p.evaluate(() => { plan({ j: 'kelder', l: 'kelder', r: [22, 30, 40] }); zet(10.6, 'kelder'); });
    zeg(await tot(() => vhnS.jal && vhb.s > 0 && vhnIms && Object.keys(VHN.jalusi.sets).every(k => vhnIms[k].every(imgReady)), null, 60000), 'de beelden zijn er');
    const r = await p.evaluate(() => { const A = vhnPlan(false).T, B = vhnPlan(true).T, zien = [new Set(), new Set()], fout = []; let weg = 0, schaal = 0, top = 9, v = null, sprong = 0;
      for (let s = 0; s < 9 + A + 22 + B + 30; s += 0.04){ vhb.s = s; vhb.nu = 0; vhnStap(0); const J = vhnS.jal; if (J.tafel) zien[vhnS.beurt && 1].add(J.set); if (J.set === 'weg') weg += 0.04; else if (!vhnIms[J.set][J.i]) fout.push(J.set + J.i);
        if (J.trap){ top = Math.min(top, J.y); if (J.set === 'loop') schaal++; } if (v) sprong = Math.max(sprong, Math.hypot(J.x - v.x, J.y - v.y)); v = J; }
      return { eerst: [...zien[0]], later: [...zien[1]].sort(), weg: +weg.toFixed(1), schaal, top: +top.toFixed(2), sprong: +sprong.toFixed(3), fout }; });
    zeg(r.eerst.includes('steen') && ['buit', 'keur', 'schik', 'steen'].every(k => r.later.includes(k)), 'hij rommelt om de beurt met zijn spullen', [r.eerst, r.later]);
    zeg(Math.abs(r.weg - 11) < 0.2 && r.schaal > 100 && r.top < 4.3, 'met zijn schaal de trap op, even weg en weer terug', r); zeg(r.sprong < 0.06 && !r.fout.length, 'zonder sprongen, elk beeld bestaat');
    zeg(await p.evaluate(() => { for (let b = 0; b < 4; b++) for (const d of [9, 22, 30, 40]) if (vhnTafel(b, d - 0.01, d)) return false; return true; }), 'hij is altijd klaar voor hij wegloopt');
  }
  if (doe('fakkel')){                                  // de fakkel in de hoek links van de traliedeur (VHN.hoek)
    const E = () => { const e = binnenEBij(playerX()); return e && e.soort; }, hoek = () => level.fakkels.filter(f => f.sinds).length;
    await p.evaluate(() => { plan({ j: 'kelder' }); zet(3.2, 'kelder'); }); await p.waitForTimeout(1500); zeg(await p.evaluate(hoek) === 0 && await p.evaluate(E) !== 'hoekfakkel', 'hij is uit, en van verder weg is er geen E'); await schiet('f_uit');
    await p.evaluate(() => { zet(2.05, 'kelder'); facing = -1; }); await p.waitForTimeout(500); zeg(await p.evaluate(E) === 'hoekfakkel', 'bij de hoek staat de E'); await schiet('f_e');
    await p.evaluate(() => { G = []; eDruk(); }); zeg(await p.evaluate(hoek) === 1 && (await p.evaluate(() => G)).includes('sounds/vuur/spuw_kort'), 'E: hij gaat aan, met geluid'); await schiet('f_klein');
    await p.waitForTimeout(1500); zeg(await p.evaluate(() => vhfK() === 1 && vhnBij(1.8).some(q => q.b === VHN.hoek.licht)) && await p.evaluate(E) !== 'hoekfakkel', 'hij brandt, licht op wie er staat, en de E is weg'); await schiet('f_aan');
    await p.evaluate(() => zet(9, 'hof')); await p.waitForTimeout(800); await p.evaluate(() => zet(4, 'kelder')); await p.waitForTimeout(600); zeg(await p.evaluate(hoek) === 1, 'naar buiten en terug: hij brandt nog'); await schiet('f_terug');
    await p.evaluate(() => plan({ j: 'kelder' })); await p.waitForTimeout(300); zeg(await p.evaluate(hoek) === 0 && await p.evaluate(() => vhnS.hoek) === -1, 'een nieuw bezoek: hij is weer uit');
  }
  if (doe('hof')){
    await p.evaluate(() => { plan({ j: 'hof' }); zet(9, 'hof'); }); zeg(await tot(() => jer.plek === 'vh' && Math.abs(jer.h - vhHofH()) < 2, null, 6000), 'Jeradi beneden in de hof'); await p.evaluate(() => zet(15.2, 'hof'));
    zeg(await tot(() => drp && drp.ben, null, 75000), 'de man met de zak komt naar de hof'); zeg(await p.evaluate(() => !vhkLuik), 'niemand in de kelder: het luik is dicht');
    const wie = new Set(), t0 = Date.now(); while (Date.now() - t0 < 200000 && wie.size < 2){ if (await tot(() => jer.act === 'praat' && jer.set === 'fluister' || jer.act === 'praat' && jer.set === 'rug', null, 40000)){ const k = await p.evaluate(() => jer.klant && jer.klant.k); if (k && !wie.has(k)){ wie.add(k); await p.evaluate(() => zet(vhA(jer.x) + (vhA(jer.x) < 9 ? 2.1 : -2.1), 'hof')); await p.waitForTimeout(900); await schiet('h_' + k); } await p.evaluate(() => zet(15.2, 'hof')); await tot(() => jer.act !== 'praat', null, 25000); } }
    zeg(wie.size === 2, 'Jeradi spreekt de waterdraagster en de man met de zak aan', [...wie]);
    await p.evaluate(() => { plan({ j: 'hof', l: 'hof' }); zet(15.2, 'hof'); }); zeg(await tot(() => jasusis.some(s => s.jal && Math.abs(s.base - vhHofH()) < 2), null, 5000), 'Jalusi loopt ook in de hof');
    zeg(await tot(() => jer.act === 'praat' && jer.klant && jer.klant.k === 'jas', null, 90000), 'Jeradi fluistert met Jalusi'); await p.evaluate(() => zet(vhA(jer.x) + (vhA(jer.x) < 9 ? 2.4 : -2.4), 'hof')); await p.waitForTimeout(1200); await schiet('h_jas');
    await p.evaluate(() => zet(15.2, 'hof')); await tot(() => jer.act !== 'praat', null, 25000); await tot(() => jer.act === 'praat' && jer.klant, null, 60000);   // een vers gesprek
    await p.evaluate(() => zet(vhA(jer.x) + 0.9, 'hof')); zeg(await tot(() => jer.bij && jer.zeg, null, 5000), 'kom je dichtbij, dan stopt hij', await p.evaluate(() => jer.zeg)); await schiet('h_betrapt');
  }
  if (doe('boven')){
    await p.evaluate(() => { plan({ l: 'straat' }); zet(9, 'straat'); }); await p.waitForTimeout(1500);
    zeg(await p.evaluate(() => { const s = jasusis.find(s => s.jal); return s && Math.abs(s.base) < 2 && !vhkLuik && jasusis.filter(s => s.jal).length === 1; }), 'Jalusi op straat, op de brug'); await p.evaluate(() => { const s = jasusis.find(s => s.jal); zet(vhA(s.x) + (vhA(s.x) < 9 ? 1.6 : -1.6), 'straat'); }); await p.waitForTimeout(1500); await schiet('b_straat');
    for (const w of ['duka', 'shani']){ await p.evaluate(w => { plan({ l: 'winkel', w }); stadTrapFade = null; const b = binnenLijst().find(q => q.kamer && q.kamer.id === w + '_kofara'); world = kamerX(b, 120); ph = camFloor = binnenVloer(world, 0); onGround = true; jump = null; camEase = null; camVast = true; }, w); await p.waitForTimeout(2600);
      zeg(await p.evaluate(() => { const s = jasusis.find(s => s.jal); return !!s && binnenBij(s.x) === binnenBij(world) && Math.abs(s.base - ph) < 20; }), 'Jalusi in de winkel van ' + w, await p.evaluate(() => { const s = jasusis.find(s => s.jal); return s && [Math.round(s.x - world), Math.round(s.base - ph)]; })); await schiet('b_' + w); }
  }
  if (doe('poort')){
    await p.evaluate(() => { plan({ k: 1, j: 'hof', p: 1 }); zet(9, 'hof'); }); zeg(await tot(() => vhpKlaar(), null, 40000), 'de beelden van de poort zijn er');
    await p.evaluate(() => zet(11, 'kelder')); zeg(await tot(() => vhnS.poort && vhnS.poort.gezien, null, 5000), 'binnen: het hek zakt'); if (map) for (const n of [1, 2, 3, 4]){ await schiet('p_' + n); await p.waitForTimeout(500); }
    zeg(await tot(() => !vhnBezig('kivuli'), null, 20000), 'Kivuli staat in het donker'); zeg(await p.evaluate(() => vhnS.jal === null && jer.plek === 'vh' && kiv.poort && !vhpMantel()), 'Jeradi en Jalusi zijn er niet');
    await p.evaluate(() => { world = vhkX(VHP.plek + 0.7); ph = 0; eDruk(); }); await p.waitForTimeout(500); zeg(await p.evaluate(() => praatKeusOpties.map(o => o.naam).join()) === 'Ask about the falling gate,Open shop', 'vragen of kopen'); await schiet('p_menu');
    await p.evaluate(() => { praatKeusDicht(); vhpWinkel(); }); zeg(await tot(() => winkelUIAan && kiv.anim === 'jasHold' && kiv.slots.filter(Boolean).length > 2, null, 8000), 'zijn echte winkel, met de voorraad van de host', await p.evaluate(() => kiv.voorraad)); await schiet('p_winkel');
    zeg(await p.evaluate(() => { const n = kiv.voorraad.length; kivSel(kiv.slots.findIndex(k => k && k !== 'kalebas')); const g = pvp.coop.goud; document.getElementById('kmkoop').click(); return kiv.voorraad.length === n - 1 && pvp.coop.goud < g; }), 'iets kopen: van de haak, goud eraf');
    await p.evaluate(() => winkelUIDicht()); zeg(await tot(() => kiv.aan && !vhpMantel(), null, 8000), 'de mantel dicht, en hij blijft staan'); await p.evaluate(() => { world = vhkX(VHP.plek + 0.7); eDruk(); }); await p.waitForTimeout(400); zeg(await p.evaluate(() => praatKeusAan || winkelUIAan), 'je kunt hem weer aanspreken'); await p.evaluate(() => { praatKeusDicht(); if (winkelUIAan) winkelUIDicht(); });
  }
  await p.evaluate(() => { zet(9, 'hof'); kivStart(null); mpcWinkelUit(); }); await p.waitForTimeout(600);
  zeg(await p.evaluate(() => !vhb && !vhnS.poort && !jasusis.some(s => s.jal)), 'de winkel dicht: het plan is weg, Jalusi ook'); zeg(!fout.length, 'geen fouten of 404', fout.slice(0, 5));
  await b.close(); s.close(); console.log(mis ? mis + ' fout' : 'alles goed'); process.exit(mis ? 1 : 0);
})();
