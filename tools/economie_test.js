// De economie van Co-op (notities/economie.md), in een potje Survival solo: de kist van Reinier met en zonder ding van
// Kivuli, het ritueel van Bibi Shani voor goud (te weinig, Not now, betaald), de kist op de kar en de velden in de log.
// node tools/economie_test.js [uitmap]          (standaard /tmp/economie)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), UIT = process.argv[2] || '/tmp/economie';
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
  const foto = n => p.screenshot({ path: UIT + '/' + n + '.png' });
  const wacht = ms => p.waitForTimeout(ms);
  await p.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html');
  await p.waitForFunction(() => typeof mpSoloOpen === 'function'); await wacht(1500);
  await p.evaluate(() => mpSoloOpen()); await wacht(800);
  await p.evaluate(() => { pvp.inst.kaart = 'raid'; mpStart(); });
  await p.waitForFunction(() => pvp && pvp.coop && running && !laadWacht, null, { timeout: 120000 });

  const tot = async (f, a, ms = 20000) => { try { await p.waitForFunction(f, a, { timeout: ms }); return true; } catch (e) { return false; } };
  await p.evaluate(() => { godMode = true; const C = pvp.coop; C.fase = 'winkel'; C.rij = []; for (const L of [...straatVijanden(), reinieren]) L.length = 0; });
  // de kist zonder ding: goud, venster, alles pakken, weg
  for (const item of [null, 'bones']){
    const g0 = await p.evaluate(item => { islotTas = {}; hppotionCarry = 0; kisten = []; const L = Object.assign(buitRol(), { item, ward: 0, tas: 0, bijl: false, brief: 0, kalebas: item ? 1 : 2 }); buitKistZet({ x: world - 60, h: terrainH(world - 60), loot: L, direct: true }, false); return pvp.coop.goud; }, item);
    await wacht(700);
    await p.evaluate(() => { world = kisten[0].x + 60; ph = terrainH(world); kistE(); });
    meld(await tot(() => kisten[0] && kisten[0].open && !!buitUI, null, 8000), 'kist (' + item + ') open ' + await p.evaluate(() => JSON.stringify({ leven: buitVijandenLeven(), bij: !!kistBij(), k: kisten[0] && { o: kisten[0].open, v: kisten[0].verschijn, w: kisten[0].weg, mw: kisten[0].mpWacht } })));
    await foto('eco_kist_' + item);
    await p.evaluate(() => { if (buitUI) buitPakAlles(buitUI); });
    meld(await tot(([g, it]) => pvp.coop.goud === g + Math.round(15 * MP_SOLO.goudFactor) && hppotionCarry === (it ? 1 : 2) && !!Object.keys(islotTas).length === !!it, [g0, item], 8000), 'kist (' + item + '): 15 goud en de inhoud');
    meld(await tot(() => !kisten.length || kisten[0].weg, null, 12000), 'kist (' + item + '): leeg en weg');
  }
  // het ritueel: Shani naast Amir
  await p.evaluate(() => { kisten = []; wardZet(null); wardGevonden('slang', ''); wardEquip(); const s = wardNu(); s.b = 'knock'; s.n = wardDoel(s); wardZet(s); });
  await p.evaluate(() => { shaniKanPraten = () => true; shani.plek = shani.plek || 'dorp'; });
  const ui = () => p.evaluate(() => ({ t: praatKeusAan && document.querySelector('#praatkeus strong').textContent, k: [...document.querySelectorAll('#praatkeusvakken b')].map(b => b.textContent).join('/'), g: pvp.coop.goud, am: !!shani.am, w: wardNu().w }));
  await p.evaluate(() => { pvp.coop.goud = 39; wardShaniE(); }); let u = await ui(); await foto('eco_ritueel');
  meld(/40 gold/.test(u.t) && u.k === 'Wake it (40 gold)/Not now', 'de vraag: ' + JSON.stringify(u));
  await p.evaluate(() => praatKies(0)); u = await ui(); meld(!u.t && !u.am && u.g === 39 && !u.w, 'te weinig goud: geen ritueel ' + JSON.stringify(u));
  await p.evaluate(() => { pvp.coop.goud = 45; wardShaniE(); praatKies(1); }); u = await ui(); meld(!u.am && u.g === 45, 'Not now: niets betaald');
  await p.evaluate(() => { wardShaniE(); praatKies(0); }); u = await ui(); meld(u.am && u.g === 45, 'ritueel begonnen, nog niet betaald');
  await p.evaluate(() => { if (shani.am) shaniAmSpring(); }); u = await ui(); meld(u.w && u.g === 5 && !u.am, 'wakker en betaald ' + JSON.stringify(u));
  const st = await p.evaluate(() => ({ uit: wardUitleg(Object.assign(wardNieuw('slang'), { b: 'knock', n: 2 })), log: tlogCoop(), h: [1, 10, 40].map(HEIST.kist.goud).join() }));
  meld(/who asks 40 gold/.test(st.uit), st.uit); meld(st.h === '6,24,24', 'Heist-kist ' + st.h); meld(st.log.startgoud === 0 && st.log.reinier === false && st.log.karavanen === 0, 'log ' + JSON.stringify(st.log));
  console.log(fouten ? fouten + ' FOUT' : 'ALLES GOED'); await b.close(); srv.close(); process.exit(fouten ? 1 : 0);
});
