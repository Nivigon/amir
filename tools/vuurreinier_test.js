// De tik en de klap van de vuurspuwer op Reinier (vsLijf, VS.reinier), met de echte toetsen in City Survival: F en meteen nog een F,
// vanaf verschillende afstanden, aan beide kanten en met elk van zijn drie antwoorden (REI.gok). Telt hoe vaak de klap na een rake tik
// ook raakt, en kijkt of de klap niet te ver reikt, ook bij een bandiet (1,2 Amir, de tik 1,05). node tools/vuurreinier_test.js      Exitcode 1 bij een misser
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.css': 'text/css' };
let mis = 0; const meld = (ok, t) => { if (!ok) mis++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => {
  const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1280, height: 720 } }), url = 'http://127.0.0.1:' + srv.address().port + '/index.html';
  page.on('pageerror', e => meld(false, 'fout in de pagina: ' + e.message));
  page.on('response', r => { if (r.status() === 404) meld(false, '404 ' + r.url()); });
  await page.route(u => !u.href.startsWith('http://127.0.0.1'), r => r.abort());   // nooit een regel naar de echte testlog
  await page.goto(url); await page.waitForFunction(() => typeof mpSoloOpen === 'function');
  await page.evaluate(() => tlogZet(TLOG.rolKey, 'designer')); await page.reload(); await page.waitForFunction(() => typeof mpSoloOpen === 'function'); await page.waitForTimeout(1200);
  await page.evaluate(() => mpSoloOpen()); await page.waitForTimeout(400);
  await page.evaluate(() => mpWijzig(() => { pvp.inst.modus = 'coop'; pvp.inst.kaart = 'raid'; })); await page.click('#mpwpvuur');
  await page.waitForFunction(() => va && va.klaar && vfKan('vlam'), null, { timeout: 60000 }); await page.evaluate(() => mpStart());
  await page.waitForFunction(() => pvp && pvp.coop && running && !laadWacht && vuurAan(), null, { timeout: 120000 }); await page.waitForTimeout(1500);
  await page.evaluate(() => reiLaad()); await page.waitForFunction(() => REI_DATA, null, { timeout: 30000 });
  const R = await page.evaluate(async () => {
    const raf = () => new Promise(requestAnimationFrame), d = (t, key) => window.dispatchEvent(new KeyboardEvent(t, { key, bubbles: true })), A = islotA(), C = pvp.coop, uit = []; let echt = false;
    const tot = async (f, s = 4) => { const t = vsKlok; while (!f() && vsKlok - t < s){ if (!echt) invuln = 9; await raf(); } return !!f(); };
    const tik = async () => { d('keydown', 'f'); await raf(); d('keyup', 'f'); };
    const lijf = s => (reiMidX(s) - playerX()) * facing / A;
    for (const kant of [-1, 1]) for (const ver of [0.4, 0.7, 0.95]) for (const gok of ['snel', 'midden', 'traag', 'los']){   // los: alleen de klap, op een Reinier die stilstaat
      for (const q of MPC_LIJSTEN) q.l().length = 0; vsReset(); C.fase = 'wacht'; C.klok = 1e9; pvpPlaats(); facing = kant; lives = 3;
      await tot(() => !vsVast() && onGround && !jump && !rol);
      const sp = { k: 'reinier' }, s = [].concat(mpcMaak(sp, playerX() + kant * ver * A, -kant, ph))[0]; mpcNaMaak(s, sp, null);
      s.st = 'klaar'; s.t = -9; s.klaarF = REI_DATA.uitR; s.face = -kant; s.hp = s.maxHp = 40; s.vrij = gok === 'los'; s.gokZak = [gok, gok, gok];
      s.x += playerX() + kant * ver * A - reiMidX(s);   // zijn lijf op die afstand
      if (gok === 'los') vsTikT = vsKlok + 9;
      const h = s.hp, r = { kant, ver, gok }; facing = kant;
      await tik(); await tot(() => vsKlap); if (gok !== 'los') await tot(() => s.hp < h || vsKlap && vsKlap.t > 0.45, 1); r.tik = gok === 'los' || s.hp < h; const h1 = s.hp;
      if (gok !== 'los'){ await tik(); await tot(() => vsKlap && vsKlap.slag === 2, 1.5); }
      await tot(() => vsKlap && vsKlap.t >= VS.klap.zwaar.raak - 0.01, 1.5);
      r.staat = s.st + (s.seq && s.st === 'aanval' ? ':' + s.seq[s.si].slice(0, 2) : ''); r.anker = +((s.x - playerX()) * facing / A).toFixed(2); r.lijf = +lijf(s).toFixed(2);
      await tot(() => s.hp < h1 || !vsKlap, 1); r.klap = s.hp < h1; uit.push(r); await tot(() => !vsKlap, 2);
    }
    // te ver weg: stilstaand op 2,5 Amir mag de klap niet raken
    for (const q of MPC_LIJSTEN) q.l().length = 0; vsReset(); pvpPlaats(); facing = -1; await tot(() => !vsVast() && onGround);
    const s = [].concat(mpcMaak({ k: 'reinier' }, playerX() - 2.5 * A, 1, ph))[0]; mpcNaMaak(s, { k: 'reinier' }, null); s.vrij = true; s.x += playerX() - 2.5 * A - reiMidX(s); const h = s.hp;
    vsTikT = vsKlok + 9; await tik(); await tot(() => vsKlap); await tot(() => !vsKlap, 2);
    // zonder onkwetsbaar: haalt de klap het voor hij terugslaat? Alleen gemeten, geen eis (de gok is een ontwerpkeuze, REI.gok)
    const gokken = {}, ver2 = s.hp < h;
    for (const gok of ['snel', 'midden', 'traag']){
      for (const q of MPC_LIJSTEN) q.l().length = 0; echt = false; vsReset(); pvpPlaats(); facing = -1; lives = 3; hurt = 0; dazed = null; await tot(() => hurt <= 0 && !dazed && !vsVast() && onGround); await tot(() => false, 0.5);
      const s = [].concat(mpcMaak({ k: 'reinier' }, playerX() - 0.7 * A, 1, ph))[0]; mpcNaMaak(s, { k: 'reinier' }, null); s.st = 'klaar'; s.t = -9; s.klaarF = REI_DATA.uitR; s.face = 1; s.hp = s.maxHp = 40; s.gokZak = [gok];
      s.x += playerX() - 0.7 * A - reiMidX(s); invuln = 0; echt = true; const h = s.hp;
      await tik(); await tot(() => s.hp < h, 1); const h1 = s.hp; await tik(); await tot(() => s.hp < h1 || hurt > 0, 2); gokken[gok] = { tik: h1 < h, klap: s.hp < h1, amirGeraakt: hurt > 0 };
    }
    // het bereik bij een gewone vijand: op het moment van de treffer staat een bandiet precies zo ver weg
    const bandiet = {}; echt = false;
    for (const [n, ver] of [['tik', 1.0], ['tik', 1.15], ['klap', 1.15], ['klap', 1.3]]){
      for (const q of MPC_LIJSTEN) q.l().length = 0; vsReset(); pvpPlaats(); facing = -1; hurt = 0; dazed = null; await tot(() => !vsVast() && onGround);
      const sp = { k: 'bandiet' }, o = [].concat(mpcMaak(sp, playerX() - 3 * A, 1, ph))[0]; mpcNaMaak(o, sp, null); const h = o.hp;
      if (n === 'klap') vsTikT = vsKlok + 9; await tik(); await tot(() => vsKlap);
      await tot(() => { o.x = playerX() - ver * A; o.mpRustTot = performance.now() + 9e3; o.inv = 0; return o.hp < h || !vsKlap; }, 2); bandiet[n + ' op ' + ver] = o.hp < h;
    }
    return { uit, bandiet, gokken, ver: ver2, half: REI.lijfHalf * reiP() / A };
  });
  console.log('halve breedte van zijn lijf: ' + R.half.toFixed(2) + ' Amir');
  for (const r of R.uit) meld(r.tik && r.klap, `kant ${r.kant}, ${r.ver} Amir, ${r.gok}: tik ${r.tik ? 'raak' : 'mis'}, klap ${r.klap ? 'raak' : 'mis'}; bij de klap ${r.staat}, anker ${r.anker}, lijf ${r.lijf}`);
  meld(!R.ver, 'op 2,5 Amir raakt de klap hem niet');
  for (const [n, wil] of [['tik op 1', true], ['tik op 1.15', false], ['klap op 1.15', true], ['klap op 1.3', false]]) meld(R.bandiet[n] === wil, 'bandiet, ' + n + ' Amir: ' + (R.bandiet[n] ? 'raak' : 'mis'));
  console.log('als hij wel echt terugslaat: ' + JSON.stringify(R.gokken));
  await browser.close(); srv.close(); console.log(mis ? mis + ' fout' : 'alles goed'); process.exit(mis ? 1 : 0);
});
