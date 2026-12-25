// Een slapend amulet bij Kivuli (WARD.kiv, wardKivTrek; zie notities/amulet.md) in Co-op solo: hoe vaak hij komt en hoe vaak hij
// er een bij zich heeft, dan de mantel met het amulet, te weinig goud, kopen, en een tweede mag ook. Meldt OK of FOUT, met foto's.
// node tools/kivuli_ward_test.js [uitmap]          (standaard /tmp/kivuli_ward)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), UIT = process.argv[2] || '/tmp/kivuli_ward';
fs.mkdirSync(UIT, { recursive: true });
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp',
               '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.css': 'text/css' };
let fouten = 0;
const meld = (ok, t) => { if (!ok) fouten++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => { fouten++; console.log('fout:', e.message); });
  p.on('response', r => { if (r.status() === 404) console.log('404:', r.url()); });
  const wacht = ms => p.waitForTimeout(ms);
  await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
  await p.waitForFunction(() => typeof mpSoloOpen === 'function'); await wacht(1500);
  await p.evaluate(() => mpSoloOpen()); await wacht(800);
  await p.evaluate(() => { Object.assign(pvp.inst.coop, { winkelEerst: true, goud0: 100, kivuli: 1, kivVaak: 1, kivDuka: 2 }); mpStart(); });
  await p.waitForFunction(() => pvp && pvp.coop && running && !laadWacht && pvp.coop.inWinkel, null, { timeout: 120000 });
  // de kansen: 2 op 8 winkels, en per volle zak van 20 bezoeken precies een amulet, in de plaats van een gewoon ding
  const t = await p.evaluate(() => {
    const C = pvp.coop, R = pvp.regels.coop, isW = k => /^ward_/.test(k); let komt = 0, w = 0, goed = true;
    R.kivVaak = 0; C.kivZak = null; for (let i = 0; i < 8; i++) if (kivBesluit()) komt++;
    R.kivVaak = 1; kivZakken.ward = null;
    for (let i = 0; i < 20; i++){ C.wardRonde = null; const v = kivBesluit().voorraad, n = v.filter(isW).length; w += n; if (n > 1 || v[0] !== 'kalebas' || v.length < 3 || v.length > 5) goed = false; }
    C.wardRonde = tasRondeSleutel(); kivZakken.ward = [true]; const dicht = !kivBesluit().voorraad.some(isW) && kivZakken.ward.length === 1;
    C.wardRonde = null; return { komt, w, goed, dicht }; });
  meld(t.komt === 2, 'hij komt bij 2 van de 8 winkels (' + t.komt + ')');
  meld(t.w === 1 && t.goed, 'bij 1 van de 20 bezoeken een amulet, de voorraad blijft 3 tot 5 dingen (' + t.w + ')');
  meld(t.dicht, 'viel er deze ronde al een, dan heeft hij er geen');
  // een bezoek met het amulet
  const kv = await p.evaluate(() => { kivZakken.ward = [true]; buitZakken.wardSoort = ['slang']; const kv = kivBesluit(); kivStart(kv); return kv; });
  meld(kv.voorraad.includes('ward_slang'), 'de slapende Serpent Ward hangt in zijn mantel (' + kv.voorraad + ')');
  await p.waitForFunction(() => kiv.fase === 'rust', null, { timeout: 60000 });
  await p.evaluate(() => { world = kiv.x + 130; facing = -1; }); await wacht(300);
  await p.evaluate(() => binnenE()); await wacht(1500);
  await p.evaluate(() => kivSel(kiv.slots.indexOf('ward_slang'))); await wacht(500);
  await p.screenshot({ path: UIT + '/1_mantel.png' });
  const m = await p.evaluate(() => ({ naam: document.getElementById('kmnaam').textContent, niet: document.getElementById('kmniet').textContent, zeg: kiv.zeg, img: document.getElementById('kmgroot').naturalWidth }));
  meld(m.naam === 'Dormant Serpent Ward' && /Not enough gold/.test(m.niet) && m.img > 0 && /amulet/.test(m.zeg), 'de mantel: naam, plaatje, zijn zin, en met 100 goud te weinig (' + JSON.stringify(m) + ')');
  const gl = await p.evaluate(() => { const uit = {}; for (const b of document.getElementById('kmhaken').children) uit[kiv.slots[+b.dataset.i]] = /77, 163, 255/.test(getComputedStyle(b.querySelector('img')).filter);
    kivSel(kiv.slots.indexOf('kalebas')); uit.naam = document.getElementById('kmnaam').className; return uit; }); await wacht(500);
  await p.screenshot({ path: UIT + '/1b_gloed.png' }); await p.evaluate(() => kivSel(kiv.slots.indexOf('ward_slang')));
  meld(gl.ward_slang && !gl.kalebas && !gl.naam && Object.values(gl).filter(v => v === true).length === 1, 'alleen het amulet heeft de blauwe gloed van rare (' + JSON.stringify(gl) + ')');
  await p.evaluate(() => { wkkKoop(); }); await wacht(200);
  meld(await p.evaluate(() => !wardAlle().length && pvp.coop.goud === 100), 'met te weinig goud koop je niets');
  await p.evaluate(() => { pvp.coop.goud = 150; wkkKoop(); }); await wacht(500);
  await p.screenshot({ path: UIT + '/2_gekocht.png' });
  const k = await p.evaluate(() => ({ st: wardTas()[0], goud: pvp.coop.goud, weg: !kiv.voorraad.includes('ward_slang'), een: islotKivKoop, los: Object.keys(islotTas).filter(x => /^ward/.test(x)).length,
    verkoop: mpcVerkoopLijst().filter(q => q.ward).map(q => mpcVerkoopPrijs(q)).join(), tas: invLijst().some(x => /^ward_/.test(x)) }));
  meld(k.st && k.st.s === 'slang' && !k.st.w && k.goud === 30 && k.weg && k.een && !k.los && k.verkoop === '1' && k.tas, 'gekocht voor 120: slapend in de tas (weer te verkopen voor 1), van de haak, zijn ene ding (' + JSON.stringify(k) + ')');
  const n = await p.evaluate(() => { islotKivKoop = false; pvp.coop.goud = 500; const q = MPC_WINKEL.find(q => q.ward === 'schorpioen');
    const niet = mpcWinkelNiet(q); hppotionCarry += invMax() - invGebruikt(); const vol = mpcWinkelNiet(q); pvp.coop.wardRonde = null; kivZakken.ward = [true]; return { niet, vol, solo: kivBesluit().voorraad.some(k => /^ward_/.test(k)) }; });
  meld(!n.niet && n.vol === 'Your bag is full.' && n.solo, 'een tweede mag ook, niet met een volle tas, en solo kan hij er weer een hebben (' + JSON.stringify(n) + ')');
  console.log(fouten ? fouten + ' FOUT' : 'alles goed');
  await b.close(); srv.close(); process.exit(fouten ? 1 : 0);
});
