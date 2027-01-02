// Proef voor de tassen (TASSEN, notities/tassen.md) in de sandbox: elke tas via de sandboxrij Tas, het tasscherm (I) als
// raster (Cloth Bundle 4 breed, Ochre Pouch 3, Trader's Sack 5, Hunter's Pack 5 en Caravan Pack 4, TASSEN[..].ui.breed), het vak van de tas bij de uitrusting (INV_UITRUST, klik toont de uitleg), de omzetting van een oude K.tas, en de winkel
// buiten een echt potje: de volgende tas, kopen op volgorde, Undo, en het Hunter's Pack en Caravan Pack: niet te koop, vinden, Equip, op de grond, de kansen.
// node tools/tassen_test.js [map voor de afdrukken]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const shots = process.argv[2] || null;
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; }
    const t = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.jpg': 'image/jpeg', '.webp': 'image/webp' }[path.extname(f)] || 'application/octet-stream';
    r.writeHead(200, { 'Content-Type': t }); r.end(d); });
}).listen(0, async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: shots ? 2 : 1 });
  const fouten = new Set(); let fout = 0;
  page.on('pageerror', e => fouten.add('fout: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/ERR_TUNNEL|ERR_PROXY|net::ERR/.test(m.text())) fouten.add('console: ' + m.text()); });
  page.on('response', r => { if (r.status() >= 400) fouten.add(r.status() + ' ' + r.url()); });
  const ok = (naam, waar, info) => { console.log((waar ? 'OK   ' : 'FOUT ') + naam + (info !== undefined ? '  ' + JSON.stringify(info) : '')); if (!waar) fout++; };
  const schiet = async naam => { if (shots){ fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, naam + '.png') }); } };
  await page.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
  await page.waitForFunction(() => typeof startSandbox === 'function');
  await page.waitForTimeout(1500);
  await page.evaluate(() => startSandbox());
  await page.addStyleTag({ content: '#sandbox{display:none!important}' });   // de knoppen uit beeld voor de afdrukken
  await page.waitForFunction(() => !laadWacht && running, null, { timeout: 120000 });
  await page.waitForTimeout(1000);

  // 1. elke tas: plekken, kolommen, het plaatje in de kop
  const verwacht = [[4, 4], [6, 3], [8, 4], [10, 5], [12, 4], [14, 5]];
  for (let n = 0; n < 6; n++){
    const st = await page.evaluate(n => {
      if (invUIAan) invUIDicht();
      document.querySelector('.sbtas[data-tas="' + n + '"]').click();
      hppotionCarry = 0; gifCarry = 0; document.getElementById('sbtasvol').click();
      invUIOpen();
      const v = document.getElementById('invvakken'), vak = document.querySelector('#invuitrust .invuit'), im = vak.querySelector('img');
      vak.click();
      return { max: invMax(), vakken: v.children.length, kol: +v.style.getPropertyValue('--kol'), laag: document.getElementById('invlaag').getAttribute('src'),
               beeld: im ? im.getAttribute('src') : null, vak: vak.textContent, info: document.getElementById('invnaam').textContent,
               tel: document.getElementById('invtel').textContent, vol: invVol(),
               basis: document.getElementById('invbasis').getAttribute('src'), voor: document.getElementById('invtas').classList.contains('voor'), zeld: document.getElementById('invnaam').className };
    }, n);
    ok('tas ' + n + ': ' + verwacht[n][0] + ' plekken, ' + verwacht[n][1] + ' breed',
       st.max === verwacht[n][0] && st.vakken === st.max && st.info === (n ? st.vak && st.info : 'No bag') && st.kol === verwacht[n][1] && st.vol && (n === 0 ? !st.beeld : /items\/tassen\//.test(st.beeld))
       && (n === 0 ? !st.laag : /design\/tas_ui\/laag_/.test(st.laag))
       && /basis_caravan_pack/.test(st.basis) === (n === 5) && st.voor === (n === 5) && st.zeld === ['', '', '', '', 'zeld-uncommon', 'zeld-rare'][n], st);
    await page.waitForTimeout(400);
    await schiet('tas_' + verwacht[n][0]);
  }
  await page.evaluate(() => invUIDicht());

  // 1b. de itemvakjes 1, 2 en 3 (ISLOT_TOETS): koppelen met de toets, nog eens is leeg, Put in quick slot, alles vol, slepen,
  // de balk, en een vakje dat op raakt blijft grijs met 0 staan
  await page.evaluate(() => { document.querySelector('.sbtas[data-tas="4"]').click(); hppotionCarry = 1; gifCarry = 1; islotTas = { bones: 2, fangs: 1, ants: 1 }; islot = [null, null, null];
    invUIOpen(); document.querySelectorAll('#invvakken .invvak')[invLijst().indexOf('isl_bones')].click(); });
  await page.keyboard.press('Digit2');
  const k1 = await page.evaluate(() => ({ slots: islot.join(), qs: document.querySelectorAll('#invqs .invq').length, kort: document.getElementById('invkort').textContent }));
  await page.keyboard.press('Digit2');
  const k2 = await page.evaluate(() => islot.join());
  ok('toets 2 zet het gekozen ding in vakje 2, nog eens maakt het leeg', k1.slots === ',bones,' && k1.qs === 3 && /quick slot 2/.test(k1.kort) && k2 === ',,', { k1, k2 });
  const k3 = await page.evaluate(() => {
    document.getElementById('invslot').click(); const een = islot.join();
    document.querySelectorAll('#invvakken .invvak')[invLijst().indexOf('gif')].click(); document.getElementById('invslot').click();
    document.querySelectorAll('#invvakken .invvak')[invLijst().indexOf('isl_fangs')].click(); document.getElementById('invslot').click();
    document.querySelectorAll('#invvakken .invvak')[invLijst().indexOf('isl_ants')].click(); document.getElementById('invslot').click();
    const kiezen = document.getElementById('invqs').classList.contains('kiezen');
    document.querySelectorAll('#invqs .invq')[1].click();
    return { een, kiezen, na: islot.join(), uit: !document.getElementById('invqs').classList.contains('kiezen') };
  });
  ok('Put in quick slot: het eerste lege vakje; alles vol: de rij licht op en je kiest', k3.een === 'bones,,' && k3.kiezen && k3.na === 'bones,ants,fangs' && k3.uit, k3);
  const k4 = await page.evaluate(() => {
    const dt = new DataTransfer(); dt.setData('text/plain', 'gif');
    document.querySelectorAll('#invqs .invq')[0].dispatchEvent(new DragEvent('drop', { dataTransfer: dt, bubbles: true, cancelable: true }));
    const sleep = islot.join();
    document.querySelectorAll('#invqs .invq')[2].click(); const klik = islot.join();
    invUIDicht(); balkHud();
    const balk = ['islot0', 'islot1', 'islot2'].map(id => { const v = BALK.find(b => b.id === id); return v.el.querySelector('kbd').textContent; }).join();
    islotTas.ants = 1; islot[1] = 'ants'; islotToets(1); balkHud(); const v1 = BALK.find(b => b.id === 'islot1');
    return { sleep, klik, balk, op: islot[1], zie: v1.el.classList.contains('on'), dim: v1.el.classList.contains('dim'), tel: v1.el.querySelector('u').textContent };
  });
  ok('slepen naar vakje 1, klik op een vol vakje maakt het leeg', k4.sleep === 'gif,ants,fangs' && k4.klik === 'gif,ants,', k4);
  ok('de balk: vakjes 1, 2 en 3; op blijft grijs met 0 staan', k4.balk === '1,2,3' && k4.op === 'ants' && k4.zie && k4.dim && k4.tel === '0', k4);
  await page.evaluate(() => { islotTas = {}; islot = [null, null, null]; gifCarry = 0; });

  // 2. een oude K.tas (plekken gekocht) wordt de kleinste tas waar alles in past
  const oud = await page.evaluate(() => [0, 1, 2, 3, 4, 5, 6].map(n => tasVanOud(n)));
  ok('oude K.tas omgezet', oud.join() === '0,1,1,2,2,3,3', oud);

  // 3. de winkel (de winkelstaat van een speler, met een eigen koop): de volgende tas, op volgorde, Undo, geen Hunter's Pack
  const w = await page.evaluate(() => {
    document.querySelector('.sbtas[data-tas="0"]').click(); hppotionCarry = 0; gifCarry = 0;
    wkSolo.aan = true; wkSolo.inWinkel = true; wkSolo.koop = { tas: 0 }; goud = 500; const q = MPC_WINKEL.find(w => w.k === 'tas'), uit = [];
    for (let i = 0; i < 3; i++){ uit.push({ naam: q.naam, prijs: q.prijs, niet: mpcWinkelNiet(q), beeld: wkkBeeldSrc(q) }); mpcWinkelKoop(q); }
    const na = { tas: wkSolo.koop.tas, max: invMax(), heb: mpcWinkelHeb(q), niet: mpcWinkelNiet(q), naam: q.naam, goud };
    const undoTekst = mpcLaatste && mpcLaatste.q.naam;
    mpcUndo(); const terug = { tas: wkSolo.koop.tas, max: invMax(), goud };
    wkSolo.koop.tas = 4; const hunter = { max: invMax(), niet: mpcWinkelNiet(q), naam: q.naam };
    wkSolo.koop.tas = 5; const caravan = { max: invMax(), niet: mpcWinkelNiet(q) };
    wkSolo.aan = false; wkSolo.inWinkel = false; mpcLaatste = null;
    return { uit, na, undoTekst, terug, hunter, caravan };
  });
  ok('op volgorde: Cloth Bundle 15, Ochre Pouch 50, Trader\'s Sack 100',
     w.uit.map(u => u.naam + ':' + u.prijs).join() === "Cloth Bundle:15,Ochre Pouch:50,Trader's Sack:100" && w.uit.every(u => !u.niet), w.uit);
  ok('na drie: 10 plekken, uitverkocht', w.na.tas === 3 && w.na.max === 10 && w.na.heb, w.na);
  ok('Undo: terug naar de Ochre Pouch', w.undoTekst === "Trader's Sack" && w.terug.tas === 2 && w.terug.max === 8, { u: w.undoTekst, t: w.terug });
  ok("Hunter's Pack: 12 plekken, niet te koop", w.hunter.max === 12 && /found, not bought/.test(w.hunter.niet), w.hunter);
  ok('Caravan Pack: 14 plekken, de grootste', w.caravan.max === 14 && /biggest bag there is/.test(w.caravan.niet), w.caravan);

  // 4. het Hunter's Pack gevonden: in de tas (telt geen plek), Equip maakt er 12 plekken van
  const eq = await page.evaluate(() => {
    document.querySelector('.sbtas[data-tas="2"]').click(); hppotionCarry = 0; gifCarry = 0;
    document.querySelector('.sbtasvind[data-tas="4"]').click();
    invUIOpen(); const l = invLijst(), i = l.indexOf('tas');
    const voor = { lijst: l.join(), gebruikt: invGebruikt(), max: invMax() };
    document.querySelectorAll('#invvakken .invvak')[i].click();
    const knop = document.getElementById('invgebruik').textContent;
    document.getElementById('invgebruik').click();
    const na = { max: invMax(), heb: buitHeb('tas'), kan: tasKanVinden(4), groter: tasKanVinden(5), uit: document.getElementById('invuitleg').textContent };
    const vakken = [...document.querySelectorAll('#inveq [data-k]')].map(b => b.dataset.k);
    invUIDicht();
    return { voor, knop, na, vakken };
  });
  ok('gevonden: in de tas zonder plek, knop Swap (je draagt al een kleinere)', eq.voor.lijst === 'tas' && eq.voor.gebruikt === 0 && eq.knop === 'Swap', eq);
  ok("Equip: Hunter's Pack, 12 plekken, alleen het Caravan Pack nog te vinden", eq.na.max === 12 && !eq.na.heb && !eq.na.kan && eq.na.groter, eq.na);
  ok('het draagscherm: de tas, de Necklace, twee ringen en twee trinkets', ['tas', 'amulet', 'ring0', 'ring1', 'trk0', 'trk1'].every(k => eq.vakken.includes(k)), eq.vakken);

  // 4b. met het Hunter's Pack om het Caravan Pack: 14 plekken, en alleen gespeeld verdwijnt het Hunter's Pack zonder drop (tasOudWeg)
  const cp = await page.evaluate(() => {
    losTassen.length = 0; document.querySelector('.sbtasvind[data-tas="5"]').click();
    invUIOpen(); const l = invLijst(); document.querySelectorAll('#invvakken .invvak')[l.indexOf('tas5')].click();
    const zeld = document.getElementById('invnaam').className, naam = document.getElementById('invnaam').textContent;
    document.getElementById('invgebruik').click();
    const na = { max: invMax(), heb: buitHeb('tas5'), grond: losTassen.map(t => t.d), uit: document.getElementById('invuitleg').textContent };
    invUIDicht();
    losTasNeer({ tas: 4 }); const niet = losTasNiet(losTassen[0]), nog = tasKanVinden(5) || tasKanVinden(4);
    // een kleinere in de tas (gevonden voor je de grotere omdeed): geen Equip, wel Drop
    buitZet('tas'); const knop = INV_DING.tas.knop, equip = tasEquip(4); invDingWeg('tas'); const drop = losTassen.length;
    losTassen.length = 0; return { l: l.join(), zeld, naam, na, niet, nog, knop, equip, drop, heb: buitHeb('tas') };
  });
  ok("Equip Caravan Pack: 14 plekken, het Hunter's Pack is weg en er ligt niets", cp.l === 'tas5' && cp.naam === 'Caravan Pack' && cp.zeld === 'zeld-rare' && cp.na.max === 14 && !cp.na.heb
     && !cp.na.grond.length && /holds 14 things/.test(cp.na.uit), cp);
  ok('met de grotere om: de kleinere blijft liggen, geen Equip, wel Drop', /bigger bag/.test(cp.niet) && !cp.nog && !cp.knop && !cp.equip && cp.drop === 2 && !cp.heb, cp);

  // 5. op de grond: E pakt het, wie het al heeft laat het liggen
  const gr = await page.evaluate(() => {
    document.querySelector('.sbtas[data-tas="1"]').click();
    losTassen.length = 0; losTasLeg(Math.round(world), Math.round(ph), { tas: 4 });
    const e1 = losTasE(), na1 = { heb: buitHeb('tas'), grond: losTassen.length };
    losTasLeg(Math.round(world), Math.round(ph), { tas: 4 });
    const e2 = losTasE(), na2 = { grond: losTassen.length };
    buitZet('tas', false); losTassen.length = 0;
    return { e1, na1, e2, na2 };
  });
  ok('E pakt het pack van de grond', gr.e1 && gr.na1.heb && gr.na1.grond === 0, gr);
  ok('heb je er al een, dan blijft het liggen', gr.e2 && gr.na2.grond === 1, gr);
  await page.evaluate(() => { buitZet('tas', false); document.querySelector('.sbtas[data-tas="2"]').click(); losTasLeg(Math.round(world) + 60, Math.round(ph), { tas: 4 }); losTasLeg(Math.round(world) + 200, Math.round(ph), { tas: 5 }); });
  await page.waitForTimeout(700); await schiet('pack_op_grond');
  await page.evaluate(() => { losTassen.length = 0; });

  // 6. de baaskist: een vak voor de tas, en de knikkerzakken van beide tassen
  const kist = await page.evaluate(() => {
    const inh = buitInhoud({ item: 'bones', kalebas: 1, tas: 5 }).map(x => x.s);
    buitZakken = {}; const tel = (zak, n, bron, keer) => { let t = 0; for (let i = 0; i < keer; i++) t += buitKans(tasZak(zak, n), TASDROP[n][bron]) ? 1 : 0; return t; };
    const zak = [tel('tasBaas', 4, 'baas', 40), tel('tasKar0', 4, 'kar', 20), tel('tasMens', 4, 'mens', 666), tel('tasBaas', 5, 'baas', 160), tel('tasKar0', 5, 'kar', 80), tel('tasMens', 5, 'mens', 2666)];
    return { inh, zak, icoon: [4, 5].map(v => buitIcoon({ s: 'tas', v })), naam: [4, 5].map(v => buitNaam({ s: 'tas', v })) };
  });
  ok('baaskist: een vak met het pack', kist.inh.includes('tas') && /hunters_pack/.test(kist.icoon[0]) && /caravan_pack/.test(kist.icoon[1]) && kist.naam.join() === "Hunter's Pack,Caravan Pack", kist);
  ok('knikkerzakken: 1 op 40, 1 op 20, 1 op 666; Caravan Pack 1 op 160, 1 op 80, 1 op 2666', kist.zak.join() === '1,1,1,1,1,1', kist);

  // 7. auto-run (#invui.loop): de laag van elke tas blijft binnen beeld
  const lp = await page.evaluate(async () => {
    const uit = []; hppotionCarry = 0; invUIOpen(); invUIEl.classList.add('loop');
    for (let n = 1; n < 6; n++){ tasLos = n; invUIToon(); const l = document.getElementById('invlaag'); await l.decode(); uit.push(Math.round(l.getBoundingClientRect().top)); }
    return uit;
  });
  await schiet('tas_12_autorun');
  await page.evaluate(() => { invUIEl.classList.remove('loop'); invUIDicht(); });
  ok('auto-run: elke laag binnen beeld', lp.every(t => t >= 0), lp);

  const f = [...fouten];
  ok('geen fouten en geen 404 in de console', !f.length, f);
  await browser.close(); srv.close();
  console.log(fout ? fout + ' FOUT' : 'alles goed'); process.exit(fout ? 1 : 0);
});
