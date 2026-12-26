// Bibi Shani in Co-op solo (Single Player, Survival): verkoopt ze ook als je alleen speelt? node tools/shani_solo_test.js [dye|raid|ishmul]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), KAART = process.argv[2] || 'dye';
const TYPE = {'.html':'text/html','.js':'text/javascript','.png':'image/png','.json':'application/json','.webp':'image/webp','.jpg':'image/jpeg','.mp3':'audio/mpeg','.ogg':'audio/ogg','.wav':'audio/wav'};
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); })
.listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const fouten = []; p.on('pageerror', e => fouten.push(e.message));
  let goed = true; const kijk = (ok, w, x) => { if (!ok) goed = false; console.log((ok ? 'OK   ' : 'FOUT ') + w + (x !== undefined ? ' ' + JSON.stringify(x) : '')); };
  await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
  await p.waitForFunction(() => typeof mpSoloOpen === 'function'); await p.waitForTimeout(1500);
  await p.evaluate(() => mpSoloOpen()); await p.waitForTimeout(800);
  await p.evaluate((K) => { pvp.inst.kaart = K; Object.assign(pvp.inst.coop, { winkelEerst: true, goud0: 200, kivVaak: 0 }); mpStart(); }, KAART);
  await p.waitForFunction(() => pvp && pvp.coop && running && !laadWacht, null, { timeout: 120000 });
  await p.waitForTimeout(2500);
  const s = await p.evaluate(() => ({ solo: !!pvp.solo, kaart: shaniKaart(), plek: shani.plek, verkoopt: shaniVerkoopt(), voorraad: shaniWaar.voorraad.slice() }));
  kijk(s.solo, 'Co-op solo', s);
  kijk(!!s.kaart, 'Shani hoort op deze map (shaniKaart)', s.kaart);
  // ze staat niet altijd op deze plek (knikkerzak): zet haar neer en tel een bezoek
  const r = await p.evaluate((KAART_PLEK) => {
    if (!shani.plek || shani.plek === 'sb'){ shaniZetNu(KAART_PLEK); }
    if (!shaniWaar.voorraad.length) shaniBezoek(false);
    const open = shaniRiemOpen();
    const k = shaniWaar.voorraad[0], g0 = typeof goud !== 'undefined' ? goud : null;
    const zicht = MPC_WINKEL.filter(q => q.shani && wkkZichtbaar(q)).map(q => q.k);
    mpcWinkelKoop(MPC_WINKEL.find(q => q.k === k));
    const tas = islotTas[k] || 0;
    const tweede = shaniWaar.voorraad.length ? shaniNiet(MPC_WINKEL.find(q => q.k === shaniWaar.voorraad[0])) : null;
    winkelUIDicht();
    return { plek: shani.plek, verkoopt: shaniVerkoopt(), open, k, zicht, tas, weg: !shaniWaar.voorraad.includes(k), tweede, dicht: !shaniWaar.mijnUI };
  }, KAART === 'ishmul' ? 'poort' : KAART === 'dye' ? 'huis' : 'duka');
  kijk(r.verkoopt, 'ze verkoopt (shaniVerkoopt)', r.plek);
  kijk(r.open, 'haar riem gaat open');
  kijk(r.zicht.length >= 2, 'twee spullen te zien', r.zicht);
  kijk(r.tas > 0 && r.weg, 'kopen: in de tas en weg aan de riem', { k: r.k, tas: r.tas });
  kijk(!!r.tweede, 'een tweede koop deze ronde mag niet', r.tweede);
  kijk(r.dicht, 'de riem gaat dicht');
  kijk(!fouten.length, 'geen fouten in de pagina', fouten);
  console.log(goed ? 'ALLES GOED' : 'NIET GOED');
  await b.close(); srv.close();
});
