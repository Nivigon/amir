// De waterkelder in Ishmul zelf (Survival solo, WKEL en KVOOR): blijft de ingang geheim (geen E in beeld, een foute E rammelt en zet hem op slot, met het
// teken kom je er wel in), brengt de houten deur je bij Duka en de trap je naar de straat, volgt het licht de map, en is de fakkel elk bezoek weer uit?
// Samen (de plek van een ander, zijn fakkel): node tools/mptest.js --wc --deel kelder --spelers 2
//
//   node tools/waterkelder_coop_test.js [map]    map: daar komen schermbeelden van 1920x1080 in
const fs = require('fs'), path = require('path'), http = require('http'), { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..'), map = process.argv[2];
const T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
let mis = 0; const zeg = (ok, naam, uit) => { if (!ok) mis++; console.log((ok ? 'OK    ' : 'FOUT  ') + naam + (uit !== undefined ? '  ' + JSON.stringify(uit) : '')); };
(async () => {
  const s = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(ROOT)){ r.writeHead(403); return r.end(); }
    fs.readFile(p, (e, d) => { if (e){ r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
  await new Promise(o => s.listen(0, '127.0.0.1', o));
  const b = await chromium.launch(), eigen = 'http://127.0.0.1:' + s.address().port, fout = [], p = await b.newPage({ viewport: map ? { width: 1920, height: 1080 } : { width: 800, height: 450 } }), K = p.keyboard;
  p.on('pageerror', e => fout.push(e.message)); p.on('response', r => { if (r.status() >= 400 && r.url().startsWith(eigen)) fout.push(r.status() + ' ' + r.url().slice(eigen.length)); });
  const tot = (f, ms = 9000) => p.waitForFunction(f, null, { timeout: ms }).then(() => true, () => false), schiet = async n => { if (map){ fs.mkdirSync(map, { recursive: true }); await p.screenshot({ path: path.join(map, n + '.png') }); } };
  await p.goto(eigen + '/index.html'); await p.waitForFunction(() => typeof mpSoloOpen === 'function' && typeof WKEL !== 'undefined', null, { timeout: 60000 }); await p.waitForTimeout(1200);
  await p.evaluate(() => { mpSoloOpen(); mpWijzig(() => { pvp.inst.modus = 'coop'; pvp.inst.kaart = 'ishmul'; }); Object.assign(pvp.inst.coop, { winkelEerst: true, goud0: 500 }); mpStart(); });
  zeg(await tot(() => pvp && pvp.coop && running && !laadWacht && pvp.coop.inWinkel && !!wcNu(), 120000), 'de Water Court gaat open'); await p.waitForTimeout(800);
  await p.evaluate(() => { godMode = true;
    window.straat = () => { stadTrapFade = null; const M = kvoorMaat(nowScale()); world = M.kx; ph = camFloor = terrainH(M.kx); onGround = true; jump = null; pvh = 0; camEase = null; camVast = true; };
    window.zet = a => { stadTrapFade = null; world = vhkX(a); ph = camFloor = vhkGrond(world); onGround = true; jump = null; pvh = 0; camEase = null; camVast = true; }; });
  zeg(await p.evaluate(() => wkelLv() && kvoorKamer().vhk && !kvoorDesigner()), 'achter de kelder ligt de waterkelder, en dit is geen designer');
  // dicht: geen E in beeld, een foute E rammelt en zet hem op slot, ook als het teken er daarna is
  await p.evaluate(() => { pvp.coop.kt = false; localStorage.removeItem(KVOOR_SLOT); straat(); }); await p.waitForTimeout(400);
  zeg(await p.evaluate(() => { const E = binnenEBij(); return !!E && E.soort === 'rammel' && E.verstopt; }), 'zonder teken: dicht, en geen E in beeld'); await schiet('straat'); await K.press('e'); await p.waitForTimeout(300);
  zeg(await p.evaluate(() => { const op = kvoorSlot(); pvp.coop.kt = true; const E = binnenEBij(); return op && !vhkNu() && E.soort === 'rammel'; }), 'een foute E: op slot, ook als het teken er later is');
  // met het teken: erin, nog steeds zonder E in beeld
  await p.evaluate(() => localStorage.removeItem(KVOOR_SLOT)); zeg(await p.evaluate(() => { const E = binnenEBij(); return E.soort === 'in' && E.verstopt; }), 'met het teken: open, en nog steeds geen E in beeld'); await K.press('e');
  zeg(await tot(() => vhkNu() && !stadTrapFade) && await p.evaluate(() => Math.abs(ph - vhkGrond(world)) < 2), 'E brengt hem op de trap van de waterkelder'); await p.waitForTimeout(900);
  await K.down('ArrowLeft'); await tot(() => vhkA(world) < 11.2); await K.up('ArrowLeft'); await p.waitForTimeout(300); zeg(await p.evaluate(() => vhkNu() && ph === 0 && !dead), 'hij loopt de trap af');
  zeg(await p.evaluate(() => !document.getElementById('kelderleven')), 'de testknoppen zijn er niet');
  // het licht van de map
  for (const [v, i] of [['dag', 0], ['avond', 1], ['nacht', 2], ['maan', 2]]){
    await p.evaluate(v => mpcVersieZet(v), v); await p.waitForTimeout(300); zeg(await p.evaluate(() => vhnUurI()) === i, 'licht ' + v);
    if (map) for (const [n, a] of [['trap', 11.9], ['midden', 7.9]]){ await p.evaluate(a => zet(a), a); await p.waitForTimeout(900); await schiet(v + '_' + n); }
  }
  // de fakkel, en een nieuw bezoek
  await p.evaluate(() => zet(3.28)); await p.waitForTimeout(300); zeg(await p.evaluate(() => binnenEBij().soort) === 'hoekfakkel', 'bij de fakkel staat een E'); await K.press('e'); zeg(await tot(() => vhfK() === 1), 'hij brandt'); await schiet('fakkel');
  // de houten deur en de trap
  await p.evaluate(() => zet(10.66)); await p.waitForTimeout(300); await K.press('e'); zeg(await tot(() => { const q = binnenBij(world); return !!q && !!q.kamer && q.kamer.id.startsWith('duka'); }), 'de houten deur brengt hem bij Duka', await p.evaluate(() => { const q = binnenBij(world); return q && q.kamer && q.kamer.id; }));
  await p.waitForTimeout(900); await schiet('duka'); await p.evaluate(() => { if (winkelUIAan) winkelUIDicht(); zet(VKELDER.uit + 0.15); }); await p.waitForTimeout(500); await schiet('uit'); await K.press('e');
  zeg(await tot(() => !vhkNu() && !stadTrapFade) && await p.evaluate(() => Math.abs(world - kvoorMaat(nowScale()).kx) < 120), 'boven aan de trap brengt E hem naar de straat');
  zeg(await p.evaluate(() => { wcDicht(); const dicht = !kvoorOpen(); wcOpen(false); return dicht && vhnS.hoek === -1 && !level.fakkels.some(f => f.vhk); }), 'een nieuw bezoek: de kelder is weer dicht en de fakkel uit');
  zeg(!fout.length, 'geen fouten of 404', fout.slice(0, 5)); await b.close(); s.close(); console.log(mis ? mis + ' FOUT' : 'alles goed'); process.exit(mis ? 1 : 0);
})().catch(e => { console.log('FOUT  ' + e.message); process.exit(1); });
