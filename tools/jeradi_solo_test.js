// Jeradi (JER) in de lobby en in Co-op solo: de knoppen Visitors in het blok Shop met de regels van wie je aanklikt, de keuzes die
// bewaard blijven, de knikkerzak (4 van de 6 bezoeken, en From shop), en alleen spelend kopen op The Dye Yard. Met Off is hij er
// nooit en verkoopt Duka het gif weer. Een stokspeler ziet een leeg kistje. node tools/jeradi_solo_test.js [map voor de afdrukken]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), shots = process.argv[2] || null;
const TYPE = {'.html':'text/html','.js':'text/javascript','.png':'image/png','.json':'application/json','.webp':'image/webp','.jpg':'image/jpeg','.mp3':'audio/mpeg','.ogg':'audio/ogg','.wav':'audio/wav'};
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); })
.listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  const fouten = []; p.on('pageerror', e => fouten.push(e.message)); p.on('response', r => { if (r.status() === 404) fouten.push('404 ' + r.url()); });
  let goed = true; const kijk = (ok, w, x) => { if (!ok) goed = false; console.log((ok ? 'OK   ' : 'FOUT ') + w + (x !== undefined ? ' ' + JSON.stringify(x) : '')); };
  const schiet = async n => { if (shots){ fs.mkdirSync(shots, { recursive: true }); await p.screenshot({ path: path.join(shots, 'solo_' + n + '.png') }); } };
  await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
  await p.waitForFunction(() => typeof mpSoloOpen === 'function'); await p.waitForTimeout(1500);
  await p.evaluate(() => mpSoloOpen()); await p.waitForTimeout(800);
  await p.evaluate(() => mpWijzig(() => { pvp.inst.kaart = 'dye'; })); await p.waitForTimeout(200);
  await p.evaluate(() => { mpBlokOpen = 'winkel'; mpLobbyToon(); }); await p.waitForTimeout(300);
  const rijen = () => p.evaluate(() => { const k = document.querySelector('.mpbezoek'); return k && { knoppen: [...k.querySelectorAll('button')].map(x => x.textContent + (x.classList.contains('on') ? '*' : '')), tekst: k.nextElementSibling.textContent }; });
  let r = await rijen(); kijk(r && r.knoppen.join() === 'Kivuli*,Jeradi' && /Kivuli/.test(r.tekst) && !/Jeradi comes/.test(r.tekst), 'lobby: Visitors, eerst Kivuli', r);
  await p.evaluate(() => [...document.querySelectorAll('.mpbezoek button')].find(x => x.textContent === 'Jeradi').click()); await p.waitForTimeout(200);
  r = await rijen(); kijk(r.knoppen.join() === 'Kivuli,Jeradi*' && /Jeradi comes/.test(r.tekst) && /From shop/.test(r.tekst) && !/Kivuli comes/.test(r.tekst), 'een klik op Jeradi: zijn twee regels', r);
  await p.evaluate(() => document.querySelector('.mpbezoek').scrollIntoView({ block: 'center' })); await p.waitForTimeout(200); await schiet('lobby');
  r = await p.evaluate(() => { const uit = {}; pvp.inst.kaart = 'karavaan'; mpLobbyToon(); uit.kar = [...document.querySelectorAll('.mpbezoek button')].map(x => x.textContent); pvp.inst.kaart = 'dye'; mpLobbyToon(); return uit; });
  kijk(r.kar.join() === 'Kivuli', 'The Caravan: geen knop Jeradi', r);
  await p.evaluate(() => { VHB.vast = { j: 'kelder', l: 'kelder' }; Object.assign(pvp.inst.coop, { winkelEerst: true, goud0: 200, kivuli: 0, jerVaak: 2 }); mpStart(); });
  await p.waitForFunction(() => pvp && pvp.coop && running && !laadWacht, null, { timeout: 120000 });
  await p.waitForFunction(() => jer.plek === 'dc' && jer.a > 0.9, null, { timeout: 30000 }).catch(() => {});
  kijk(await p.evaluate(() => pvp.solo && jer.plek === 'dc' && jerGifHier()), 'solo: Jeradi staat in de kelder van The Dye Court');
  await schiet('binnen');
  await p.evaluate(() => { world = jer.x + 420; ph = vhkGrond(world); });   // de kelder in, nog niet bij hem
  await p.waitForTimeout(1500); kijk(await p.evaluate(() => jer.plek === 'dc' && Math.abs(jer.x - vhkX(vhkPlek('jeradi'))) < 2), 'hij staat stil op zijn plek (hij wacht op Jalusi, VHB)');
  await p.evaluate(() => { world = jer.x + 80; ph = binnenVloer(world, 0); onGround = true; jump = null; }); await p.waitForTimeout(400);
  await p.evaluate(() => eDruk());
  kijk(await p.waitForFunction(() => jerWaar.mijnUI && winkelUIAan, null, { timeout: 9000 }).then(() => true, () => false), 'E: zijn kistje');
  await p.waitForTimeout(500); await schiet('kistje');
  r = await p.evaluate(() => { const g = pvp.coop.goud, n = gifCarry; document.getElementById('kmkoop').click(); return [g - pvp.coop.goud, gifCarry - n]; });
  kijk(r[0] === 25 && r[1] === 1, 'een gif voor 25', r);
  r = await p.evaluate(() => { winkelUIDicht(); const o = mpcWinkelVoorMij; mpcWinkelVoorMij = q => q.k !== 'gif' && o(q); jerKistOpen(); const uit = { slots: jerWaar.slots.filter(Boolean).length, zeg: jer.zeg, naam: document.getElementById('kmnaam').textContent }; mpcWinkelVoorMij = o; return uit; });
  await p.waitForTimeout(400); await schiet('leeg');
  kijk(r.slots === 0 && r.zeg === 'Nothing for you. Not yet.' && r.naam === 'Empty', 'een stokspeler: een leeg kistje', r);
  r = await p.evaluate(() => { winkelUIDicht(); const R = pvp.regels.coop, C = pvp.coop, tel = (v, van, n) => { R.jerVaak = v; R.jerVanaf = van; C.jerZak = null; C.jerBezoek = 0; let s = ''; for (let i = 0; i < n; i++) s += jerBesluit() ? 1 : 0; return s; };
    const uit = { a: tel(0, 1, 12), b: tel(1, 1, 8), c: tel(2, 3, 5), d: tel(3, 1, 4) }; R.jerVaak = 3; uit.duka = wkkZichtbaar(MPC_WINKEL.find(q => q.k === 'gif')); return uit; });
  const n1 = s => [...s].filter(c => c === '1').length;
  kijk(n1(r.a.slice(0, 6)) === 4 && n1(r.a) === 8 && n1(r.b) === 4 && r.c === '00111' && r.d === '0000' && r.duka, 'de knikkerzak, From shop en Off (Duka verkoopt het dan weer)', r);
  kijk(!fouten.length, 'geen fouten en geen 404', fouten.slice(0, 5));
  await b.close(); srv.close(); process.exit(goed ? 0 : 1);
});
