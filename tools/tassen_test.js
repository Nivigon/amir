// Proef voor de tassen (TASSEN, notities/tassen.md) in de sandbox: elke tas via de sandboxrij Tas, het tasscherm (I) als
// raster (4 breed, bij 10 plekken 5), het vak van de tas bij de uitrusting (INV_UITRUST, klik toont de uitleg), de omzetting van een oude K.tas, en de winkel
// buiten een echt potje: de volgende tas, kopen op volgorde, Undo, en het Hunter's Pack niet te koop.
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
  await page.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html');
  await page.waitForFunction(() => typeof startSandbox === 'function');
  await page.waitForTimeout(1500);
  await page.evaluate(() => startSandbox());
  await page.addStyleTag({ content: '#sandbox{display:none!important}' });   // de knoppen uit beeld voor de afdrukken
  await page.waitForFunction(() => !laadWacht && running, null, { timeout: 120000 });
  await page.waitForTimeout(1000);

  // 1. elke tas: plekken, kolommen, het plaatje in de kop
  const verwacht = [[2, 2], [4, 4], [6, 4], [8, 4], [10, 5]];
  for (let n = 0; n < 5; n++){
    const st = await page.evaluate(n => {
      if (invUIAan) invUIDicht();
      document.querySelector('.sbtas[data-tas="' + n + '"]').click();
      hppotionCarry = 0; gifCarry = 0; document.getElementById('sbtasvol').click();
      invUIOpen();
      const v = document.getElementById('invvakken'), vak = document.querySelector('#invuitrust .invuit'), im = vak.querySelector('img');
      vak.click();
      return { max: invMax(), vakken: v.children.length, kol: getComputedStyle(v).gridTemplateColumns.split(' ').length,
               beeld: im ? im.getAttribute('src') : null, vak: vak.textContent, info: document.getElementById('invnaam').textContent,
               tel: document.getElementById('invtel').textContent, vol: invVol() };
    }, n);
    ok('tas ' + n + ': ' + verwacht[n][0] + ' plekken, ' + verwacht[n][1] + ' breed',
       st.max === verwacht[n][0] && st.vakken === st.max && st.info === (n ? st.vak && st.info : 'No bag') && st.kol === verwacht[n][1] && st.vol && (n === 0 ? !st.beeld : /items\/tassen\//.test(st.beeld)), st);
    await page.waitForTimeout(400);
    await schiet('tas_' + verwacht[n][0]);
  }
  await page.evaluate(() => invUIDicht());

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
    wkSolo.aan = false; wkSolo.inWinkel = false; mpcLaatste = null;
    return { uit, na, undoTekst, terug, hunter };
  });
  ok('op volgorde: Cloth Bundle 15, Ochre Pouch 50, Trader\'s Sack 100',
     w.uit.map(u => u.naam + ':' + u.prijs).join() === "Cloth Bundle:15,Ochre Pouch:50,Trader's Sack:100" && w.uit.every(u => !u.niet), w.uit);
  ok('na drie: 8 plekken, uitverkocht', w.na.tas === 3 && w.na.max === 8 && w.na.heb, w.na);
  ok('Undo: terug naar de Ochre Pouch', w.undoTekst === "Trader's Sack" && w.terug.tas === 2 && w.terug.max === 6, { u: w.undoTekst, t: w.terug });
  ok("Hunter's Pack: 10 plekken, niet te koop", w.hunter.max === 10 && /biggest bag there is/.test(w.hunter.niet), w.hunter);

  // 4. het Hunter's Pack gevonden: in de tas (telt geen plek), Equip maakt er 10 plekken van
  const eq = await page.evaluate(() => {
    document.querySelector('.sbtas[data-tas="2"]').click(); hppotionCarry = 0; gifCarry = 0;
    document.getElementById('sbtasvind').click();
    invUIOpen(); const l = invLijst(), i = l.indexOf('tas');
    const voor = { lijst: l.join(), gebruikt: invGebruikt(), max: invMax() };
    document.querySelectorAll('#invvakken .invvak')[i].click();
    const knop = document.getElementById('invgebruik').textContent;
    document.getElementById('invgebruik').click();
    const na = { max: invMax(), heb: buitHeb('tas'), kan: tasKanVinden(), uit: document.getElementById('invuitleg').textContent };
    const vakken = [...document.querySelectorAll('#invuitrust .invuit')].map(b => b.textContent);
    invUIDicht();
    return { voor, knop, na, vakken };
  });
  ok('gevonden: in de tas zonder plek, knop Equip', eq.voor.lijst === 'tas' && eq.voor.gebruikt === 0 && eq.knop === 'Equip', eq);
  ok("Equip: Hunter's Pack, 10 plekken, niets meer te vinden", eq.na.max === 10 && !eq.na.heb && !eq.na.kan, eq.na);
  ok('uitrusting: de tas en het amuletvak', eq.vakken.length === 2 && eq.vakken[1] === 'Amulet', eq.vakken);

  // 5. op de grond: E pakt het, wie het al heeft laat het liggen
  const gr = await page.evaluate(() => {
    document.querySelector('.sbtas[data-tas="1"]').click();
    losTassen.length = 0; losTasLeg(Math.round(world), Math.round(ph));
    const e1 = losTasE(), na1 = { heb: buitHeb('tas'), grond: losTassen.length };
    losTasLeg(Math.round(world), Math.round(ph));
    const e2 = losTasE(), na2 = { grond: losTassen.length };
    buitZet('tas', false); losTassen.length = 0;
    return { e1, na1, e2, na2 };
  });
  ok('E pakt het pack van de grond', gr.e1 && gr.na1.heb && gr.na1.grond === 0, gr);
  ok('heb je er al een, dan blijft het liggen', gr.e2 && gr.na2.grond === 1, gr);
  await page.evaluate(() => { buitZet('tas', false); document.querySelector('.sbtas[data-tas="2"]').click(); losTasLeg(Math.round(world) + 60, Math.round(ph)); });
  await page.waitForTimeout(700); await schiet('pack_op_grond');
  await page.evaluate(() => { losTassen.length = 0; });

  // 6. de baaskist: een vak voor het pack, de knikkerzakken 1 op 15, 2 op 15 en 1 op 250
  const kist = await page.evaluate(() => {
    const inh = buitInhoud({ item: 'bones', kalebas: 1, tas: 1 }).map(x => x.s);
    buitZakken = {}; let b = 0, k = 0, m = 0;
    for (let i = 0; i < 15; i++) b += buitKans('tasBaas', TASDROP.baas) ? 1 : 0;
    for (let i = 0; i < 15; i++) k += buitKans('tasKar0', TASDROP.kar) ? 1 : 0;
    for (let i = 0; i < 250; i++) m += buitKans('tasMens', TASDROP.mens) ? 1 : 0;
    return { inh, b, k, m, icoon: buitIcoon({ s: 'tas' }), naam: buitNaam({ s: 'tas' }) };
  });
  ok('baaskist: een vak met het pack', kist.inh.includes('tas') && /hunters_pack/.test(kist.icoon) && kist.naam === "Hunter's Pack", kist);
  ok('knikkerzakken: 1 op 15, 2 op 15, 1 op 250', kist.b === 1 && kist.k === 2 && kist.m === 1, kist);

  const f = [...fouten];
  ok('geen fouten en geen 404 in de console', !f.length, f);
  await browser.close(); srv.close();
  console.log(fout ? fout + ' FOUT' : 'alles goed'); process.exit(fout ? 1 : 0);
});
